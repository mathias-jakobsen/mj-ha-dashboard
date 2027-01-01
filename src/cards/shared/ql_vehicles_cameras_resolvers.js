/**
 * Vehicles & cameras Right now resolvers: cameras, vehicles_attention, vehicle_preheat.
 */

import {
  clearAttentionPrefix,
  registerActiveAttention,
} from "../../strategy/helpers/attention_seen.js";
import { localizeAreaName } from "../../strategy/helpers/localization.js";
import {
  evaluateVehicleClimateZoneEligibility,
  formatVehicleTemperature,
  getVehiclePreheatTriggeredMs,
  isAnyResidentHomeOrNearVehicle,
  isVehiclePreheatActive,
  readSavedVehiclePreheatTemp,
  resolveVehiclePlugAndChargeState,
  resolveVehiclePreheatCapabilities,
} from "../../strategy/helpers/vehicles.js";
import {
  getDeviceHierarchy as getDeviceChainForId,
  isTimestampWithinMinutes,
  resolveEntityDisplayName,
} from "./ui_helpers.js";
import {
  formatShortTime,
  isQuickLauncherEntityVisible,
  resolveEntityAreaWithParents,
} from "./ql_resolver_utils.js";

export function resolveVehiclesCamerasQuickLauncherItem(host, rawItem, language, excludedSet, translate) {
  const isEntityVisible = isQuickLauncherEntityVisible;
  const hass = host._hass;
  const kind = rawItem.kind;

  if (kind === "cameras") {
    const cameraIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (cameraIds.length === 0) {
      registerActiveAttention("cameras", "", host._attentionSourceId);
      return null;
    }
    const detectionIds = (rawItem.detection_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const activeDetectionIds = detectionIds.filter(
      (entityId) => hass.states[entityId]?.state === "on"
    );
    const activeDetectionDevices = new Set(
      activeDetectionIds.map((id) => hass.entities?.[id]?.device_id).filter(Boolean)
    );
    const hasDetection = activeDetectionIds.length > 0;
    const detectionFingerprint = hasDetection ? activeDetectionIds.slice().sort().join(",") : "";
    registerActiveAttention("cameras", detectionFingerprint, host._attentionSourceId);
    const resolvedNavPath =
      rawItem.navigation_path !== undefined ? rawItem.navigation_path : "#cameras";
    const resolvedHoldPath =
      rawItem.hold_navigation_path !== undefined ? rawItem.hold_navigation_path : "security";
    let cameraSubtitle = translate("live.cameras_count", language, { count: cameraIds.length });
    if (hasDetection) {
      if (activeDetectionIds.length === 1) {
        const singleDetectId = activeDetectionIds[0];
        const detectEntry = hass.entities?.[singleDetectId];
        const detectAreaId = resolveEntityAreaWithParents(hass, detectEntry);
        const detectAreaName =
          detectAreaId && hass.areas?.[detectAreaId]?.name ? hass.areas[detectAreaId].name : "";
        const detectLabel =
          detectAreaName || resolveEntityDisplayName(hass, singleDetectId, "", { preferDeviceName: true });
        cameraSubtitle = detectLabel
          ? `${translate("live.camera_activity", language)} · ${detectLabel}`
          : translate("live.camera_activity", language);
      } else {
        cameraSubtitle = translate("live.camera_activity", language);
      }
    }
    const cameraCards = cameraIds
      .map((camId) => {
        const camState = hass.states?.[camId];
        const camEntry = hass.entities?.[camId];
        const camAreaId = resolveEntityAreaWithParents(hass, camEntry);
        const camAreaName = camAreaId ? hass.areas?.[camAreaId]?.name || "" : "";
        const hasCamActivity = Boolean(
          camEntry?.device_id && activeDetectionDevices.has(camEntry.device_id)
        );
        const stateStr = String(camState?.state || "").toLowerCase();
        const isOnline = stateStr !== "" && stateStr !== "unavailable" && stateStr !== "unknown";
        return {
          entityId: camId,
          name:
            camAreaName ||
            resolveEntityDisplayName(hass, camId, "", { preferDeviceName: true }) ||
            camId,
          pictureUrl: isOnline ? camState?.attributes?.entity_picture || "" : "",
          hasActivity: hasCamActivity,
          isOnline,
        };
      })
      .sort(
        (a, b) =>
          (b.hasActivity ? 1 : 0) - (a.hasActivity ? 1 : 0) ||
          (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0)
      );
    const onlineCamCount = cameraCards.filter((cam) => cam.isOnline).length;
    if (!hasDetection) {
      if (onlineCamCount === 0) {
        cameraSubtitle = translate("live.cameras_offline", language);
      } else if (onlineCamCount < cameraCards.length) {
        cameraSubtitle = translate("live.cameras_online_ratio", language, {
          online: onlineCamCount,
          total: cameraCards.length,
        });
      } else {
        cameraSubtitle = translate("live.cameras_count", language, { count: onlineCamCount });
      }
    }

    return {
      name: rawItem.name || translate("live.cameras", language),
      subtitle: cameraSubtitle,
      icon: "mdi:cctv",
      color: hasDetection ? "red" : "indigo",
      isActive: hasDetection,
      defaultBentoSize: hasDetection ? "2x2" : "1x2",
      bentoWidget: {
        type: "cameras",
        hasActivity: hasDetection,
        activityLabel: translate("live.camera_activity", language),
        cameras: cameraCards.slice(0, 2),
      },
      attentionKey: hasDetection ? "cameras" : "",
      attentionFingerprint: detectionFingerprint,
      tapAction: resolvedNavPath
        ? {
            type: "navigate",
            navigationPath: resolvedNavPath,
          }
        : undefined,
      holdAction: resolvedHoldPath
        ? {
            type: "navigate",
            navigationPath: resolvedHoldPath,
          }
        : undefined,
    };
  }

  if (kind === "vehicles_attention") {
    const vehicleSpecs = Array.isArray(rawItem.vehicles) ? rawItem.vehicles : [];
    const defaultLowBattery = Number(rawItem.low_battery_threshold ?? 35);
    const minClimateZoneMinutes = Math.max(0, Number(rawItem.climate_min_zone_minutes ?? 10));
    const minClimateZoneMs = minClimateZoneMinutes * 60 * 1000;
    const priceLevelValue = rawItem.price_level_entity
      ? String(hass.states[rawItem.price_level_entity]?.state || "").toLowerCase()
      : "";
    const isInCheapestWindow = Boolean(
      rawItem.in_cheapest_window_entity &&
        hass.states[rawItem.in_cheapest_window_entity]?.state === "on"
    );
    const isCheapPowerNow = priceLevelValue === "low" || isInCheapestWindow;
    const nowMs = Date.now();
    const maxEtaHorizonMs = 6 * 60 * 60 * 1000;
    const attentionMatches = [];
    let soonestClimateZoneExpiryMs = 0;

    for (const vehicleSpec of vehicleSpecs) {
      const chargingId = vehicleSpec.charging;
      const climateId = vehicleSpec.climate;
      const lockId = vehicleSpec.lock;
      const openSensors = vehicleSpec.doors_windows || [];
      const locationId = vehicleSpec.location;
      const plugId = vehicleSpec.plug;
      const batteryId = vehicleSpec.battery;
      const minChargeLimitId = vehicleSpec.charge_limit_min;
      const etaId = vehicleSpec.time_to_arrival;
      const distanceId = vehicleSpec.distance_to_arrival;

      const { isCharging, isPluggedIn } = resolveVehiclePlugAndChargeState(hass, {
        plugEntityId: plugId,
        chargingEntityId: chargingId,
        isEntityAvailable: (entityId) => isEntityVisible(hass, entityId, excludedSet),
      });
      const isRawClimateOn =
        climateId &&
        isEntityVisible(hass, climateId, excludedSet) &&
        !["off", "unavailable", "unknown"].includes(hass.states[climateId]?.state);
      let isClimateOn = false;
      if (isRawClimateOn) {
        const climateZoneEligibility = evaluateVehicleClimateZoneEligibility(
          hass,
          locationId && isEntityVisible(hass, locationId, excludedSet) ? locationId : null,
          minClimateZoneMs,
          nowMs
        );
        if (climateZoneEligibility.isEligible) {
          isClimateOn = true;
        } else if (
          climateZoneEligibility.expiresAtMs > 0 &&
          (soonestClimateZoneExpiryMs === 0 ||
            climateZoneEligibility.expiresAtMs < soonestClimateZoneExpiryMs)
        ) {
          soonestClimateZoneExpiryMs = climateZoneEligibility.expiresAtMs;
        }
      }
      const isUnlocked =
        lockId &&
        isEntityVisible(hass, lockId, excludedSet) &&
        hass.states[lockId]?.state === "unlocked";
      const hasOpenDoorOrWindow = openSensors.some(
        (sensorId) =>
          isEntityVisible(hass, sensorId, excludedSet) && hass.states[sensorId]?.state === "on"
      );

      const locationState =
        locationId && hass.states[locationId] ? String(hass.states[locationId].state) : null;
      const isHome = locationState === null || locationState === "home";

      let etaLabel = null;
      if (!isHome && etaId && isEntityVisible(hass, etaId, excludedSet)) {
        const etaRaw = hass.states[etaId]?.state;
        if (etaRaw && !["unknown", "unavailable", "none", ""].includes(String(etaRaw).toLowerCase())) {
          const etaMs = new Date(etaRaw).getTime();
          if (!Number.isNaN(etaMs) && etaMs > nowMs && etaMs - nowMs <= maxEtaHorizonMs) {
            const etaTimeText = formatShortTime(etaRaw);
            let distText = "";
            if (distanceId && isEntityVisible(hass, distanceId, excludedSet)) {
              const distVal = Number(hass.states[distanceId]?.state);
              const distUnit = hass.states[distanceId]?.attributes?.unit_of_measurement || "km";
              if (!Number.isNaN(distVal) && distVal > 0) {
                distText = `${Math.round(distVal)} ${distUnit}`;
              }
            }
            etaLabel = distText
              ? translate("live.vehicle_eta_distance", language, {
                  time: etaTimeText,
                  distance: distText,
                })
              : translate("live.vehicle_eta", language, { time: etaTimeText });
          }
        }
      }

      let lowBatteryLevel = null;
      if (isHome && !isPluggedIn && batteryId && isEntityVisible(hass, batteryId, excludedSet)) {
        const parsedBattery = Number(hass.states[batteryId]?.state);
        const minTargetVal =
          minChargeLimitId && hass.states[minChargeLimitId]
            ? Number(hass.states[minChargeLimitId].state)
            : NaN;
        const effectiveThreshold = !Number.isNaN(minTargetVal)
          ? Math.max(defaultLowBattery, minTargetVal)
          : defaultLowBattery;
        if (!Number.isNaN(parsedBattery) && parsedBattery > 0 && parsedBattery < effectiveThreshold) {
          lowBatteryLevel = Math.round(parsedBattery);
        }
      }

      if (hasOpenDoorOrWindow) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "open",
          reason: translate("live.vehicle_open", language),
          color: "red",
          lockId: null,
        });
      } else if (isUnlocked) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "unlocked",
          reason: translate("live.vehicle_unlocked", language),
          color: "orange",
          lockId,
        });
      } else if (isCharging) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "charging",
          reason: translate("live.vehicle_charging", language),
          color: "green",
          lockId: null,
        });
      } else if (isClimateOn) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "climate",
          reason: translate("live.vehicle_climate_on", language),
          color: "blue",
          lockId: null,
        });
      } else if (etaLabel) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "eta",
          reason: etaLabel,
          color: "indigo",
          lockId: null,
        });
      } else if (lowBatteryLevel !== null) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "low_battery",
          reason: translate(
            isCheapPowerNow ? "live.vehicle_plug_in_cheap" : "live.vehicle_plug_in",
            language,
            { level: lowBatteryLevel }
          ),
          color: isCheapPowerNow ? "green" : "amber",
          lockId: null,
        });
      }
    }

    host._syncVehicleClimateExpiryTimer(soonestClimateZoneExpiryMs);

    if (attentionMatches.length === 0) {
      registerActiveAttention("vehicles_attention", "", host._attentionSourceId);
      return null;
    }

    const urgentVehicleTokens = attentionMatches
      .filter((entry) => entry.color === "red" || entry.color === "orange")
      .map((entry) => `${entry.vehicleSpec.slug}:${entry.color}:${entry.reason}`)
      .sort();
    const vehicleAttentionFingerprint = urgentVehicleTokens.join("|");
    registerActiveAttention(
      "vehicles_attention",
      vehicleAttentionFingerprint,
      host._attentionSourceId
    );

    const firstMatch = attentionMatches[0];
    const isSingle = attentionMatches.length === 1;
    let vehicleBentoWidget = null;
    let vehicleBentoSize = "2x1";

    if (isSingle) {
      const spec = firstMatch.vehicleSpec;
      const rawBattery =
        spec.battery && isEntityVisible(hass, spec.battery, excludedSet)
          ? Number(hass.states[spec.battery]?.state)
          : Number.NaN;
      const rawLimitMax =
        spec.charge_limit_max && hass.states?.[spec.charge_limit_max]
          ? Number(hass.states[spec.charge_limit_max]?.state)
          : Number.NaN;
      const isChargingMatch = firstMatch.reasonType === "charging";
      const isEtaMatch = firstMatch.reasonType === "eta";
      const isLowBatteryMatch = firstMatch.reasonType === "low_battery";

      if (Number.isFinite(rawBattery) && (isChargingMatch || isEtaMatch)) {
        const telemetryParts = [];
        if (isChargingMatch && spec.charge_power && hass.states?.[spec.charge_power]) {
          const pwrVal = Number(hass.states[spec.charge_power]?.state);
          const pwrUnit = hass.states[spec.charge_power]?.attributes?.unit_of_measurement || "kW";
          if (Number.isFinite(pwrVal) && pwrVal > 0) {
            telemetryParts.push(`${pwrVal.toFixed(1)} ${pwrUnit}`);
          }
        }
        if (isChargingMatch && spec.charge_time && hass.states?.[spec.charge_time]) {
          const ctRaw = String(hass.states[spec.charge_time]?.state || "").trim();
          if (ctRaw && !["unknown", "unavailable", "0", "none"].includes(ctRaw.toLowerCase())) {
            const ctUnit = hass.states[spec.charge_time]?.attributes?.unit_of_measurement || "";
            telemetryParts.push(ctUnit ? `${ctRaw} ${ctUnit}` : ctRaw);
          }
        }
        if (spec.range && hass.states?.[spec.range]) {
          const rngVal = Number(hass.states[spec.range]?.state);
          const rngUnit = hass.states[spec.range]?.attributes?.unit_of_measurement || "km";
          if (Number.isFinite(rngVal) && rngVal > 0) {
            telemetryParts.push(`${Math.round(rngVal)} ${rngUnit}`);
          }
        }
        vehicleBentoSize = "2x2";
        vehicleBentoWidget = {
          type: "vehicle_active",
          batteryPercent: Math.round(rawBattery),
          targetPercent: Number.isFinite(rawLimitMax) ? Math.round(rawLimitMax) : null,
          isCharging: isChargingMatch,
          lockEntityId: firstMatch.lockId || null,
          rightText: telemetryParts.slice(0, 2).join(" · "),
        };
      } else if (firstMatch.lockId || Number.isFinite(rawBattery)) {
        if (isLowBatteryMatch && Number.isFinite(rawBattery)) {
          vehicleBentoSize = "1x2";
        }
        vehicleBentoWidget = {
          type: "vehicle_active",
          batteryPercent: Number.isFinite(rawBattery) ? Math.round(rawBattery) : null,
          targetPercent: Number.isFinite(rawLimitMax) ? Math.round(rawLimitMax) : null,
          isCharging: isChargingMatch,
          lockEntityId: firstMatch.lockId || null,
          rightText: "",
        };
      }
    } else {
      vehicleBentoSize = "1x2";
      const vehicleRows = attentionMatches.slice(0, 3).map((entry) => {
        const entrySpec = entry.vehicleSpec;
        const rawEntryBattery =
          entrySpec.battery && isEntityVisible(hass, entrySpec.battery, excludedSet)
            ? Number(hass.states[entrySpec.battery]?.state)
            : Number.NaN;
        const isChargingEntry = entry.reason === translate("live.vehicle_charging", language);
        const shortStatus =
          isChargingEntry && Number.isFinite(rawEntryBattery)
            ? `${Math.round(rawEntryBattery)}%`
            : entry.reason;
        const rowTone =
          entry.color === "red"
            ? "red"
            : entry.color === "orange"
              ? "orange"
              : entry.color === "green"
                ? "green"
                : "blue";
        return {
          icon: entrySpec.icon || "mdi:car-electric",
          label: entrySpec.name,
          count: shortStatus,
          tone: rowTone,
        };
      });
      vehicleBentoWidget = {
        type: "vehicle_multi",
        rows: vehicleRows,
      };
    }

    return {
      name: isSingle
        ? firstMatch.vehicleSpec.name
        : translate("live.vehicles_attention_count", language, {
            count: attentionMatches.length,
          }),
      subtitle: isSingle
        ? firstMatch.reason
        : attentionMatches.map((entry) => entry.reason).join(" · "),
      icon: firstMatch.vehicleSpec.icon || "mdi:car-electric",
      color: firstMatch.color,
      isActive: true,
      defaultBentoSize: vehicleBentoSize,
      bentoWidget: vehicleBentoWidget,
      attentionKey: vehicleAttentionFingerprint ? "vehicles_attention" : "",
      attentionFingerprint: vehicleAttentionFingerprint,
      tapAction: {
        type: "navigate",
        navigationPath: isSingle ? `vehicle_${firstMatch.vehicleSpec.slug}` : "vehicles",
      },
      holdAction:
        isSingle && firstMatch.lockId
          ? {
              type: "service",
              performAction: "lock.lock",
              target: { entity_id: firstMatch.lockId },
            }
          : undefined,
    };
  }

  if (kind === "vehicle_preheat") {
    const weatherId = rawItem.weather_entity;
    const threshold = Number(rawItem.temp_threshold ?? 5);
    const weatherState = weatherId ? hass.states[weatherId] : null;
    const outdoorTemp = Number(weatherState?.attributes?.temperature);
    if (!weatherState || Number.isNaN(outdoorTemp) || outdoorTemp >= threshold) {
      return null;
    }

    // Contextual relevance: only show on Home during morning departure window OR within N minutes before a timed calendar event.
    const parseMinutes = (hhmm, fallbackMinutes) => {
      const match = String(hhmm || "").match(/^(\d{1,2}):(\d{2})$/);
      if (!match) {
        return fallbackMinutes;
      }
      return Number(match[1]) * 60 + Number(match[2]);
    };
    const nowDate = new Date();
    const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
    const morningStartMin = parseMinutes(rawItem.morning_start, 5 * 60 + 30);
    const morningEndMin = parseMinutes(rawItem.morning_end, 9 * 60 + 30);
    const isMorningWindow = nowMinutes >= morningStartMin && nowMinutes <= morningEndMin;

    const calendarWindowMs = Number(rawItem.calendar_window_minutes ?? 90) * 60 * 1000;
    const calendarIds = (rawItem.calendar_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const nowMs = nowDate.getTime();
    let upcomingEventTimeLabel = null;
    let soonestUpcomingMs = Infinity;

    for (const calendarId of calendarIds) {
      const calState = hass.states[calendarId];
      if (!calState || calState.attributes?.all_day === true) {
        continue;
      }
      const startTimeRaw = String(calState.attributes?.start_time || "");
      if (!startTimeRaw || startTimeRaw.length <= 10) {
        continue;
      }
      const parsedStartMs = new Date(startTimeRaw).getTime();
      if (
        !Number.isNaN(parsedStartMs) &&
        parsedStartMs >= nowMs &&
        parsedStartMs - nowMs <= calendarWindowMs &&
        parsedStartMs < soonestUpcomingMs
      ) {
        soonestUpcomingMs = parsedStartMs;
        const startDate = new Date(parsedStartMs);
        upcomingEventTimeLabel = `${String(startDate.getHours()).padStart(2, "0")}:${String(
          startDate.getMinutes()
        ).padStart(2, "0")}`;
      }
    }

    if (!isMorningWindow && !upcomingEventTimeLabel) {
      return null;
    }

    const cooldownMinutes = Number(rawItem.preheat_cooldown_minutes ?? 15);
    const vehicleSpecs = Array.isArray(rawItem.vehicles) ? rawItem.vehicles : [];
    const eligibleVehicleEntries = [];
    for (const vehicleSpec of vehicleSpecs) {
      const visibleClimate =
        vehicleSpec.climate && isEntityVisible(hass, vehicleSpec.climate, excludedSet)
          ? vehicleSpec.climate
          : null;
      const visibleButton =
        vehicleSpec.preheat_button && isEntityVisible(hass, vehicleSpec.preheat_button, excludedSet)
          ? vehicleSpec.preheat_button
          : null;
      const visibleHvac =
        vehicleSpec.hvac_binary && isEntityVisible(hass, vehicleSpec.hvac_binary, excludedSet)
          ? vehicleSpec.hvac_binary
          : null;
      const capabilities = resolveVehiclePreheatCapabilities(hass, {
        deviceId: vehicleSpec.device_id || null,
        climateEntityId: visibleClimate,
        preheatButtonEntityId: visibleButton,
        hvacEntityId: visibleHvac,
      });
      if (!capabilities.canPreheat) {
        continue;
      }
      const vehicleKey =
        capabilities.deviceId ||
        visibleClimate ||
        visibleButton ||
        visibleHvac ||
        vehicleSpec.slug ||
        vehicleSpec.name;
      // Skip vehicles that are already preheating (active climate, active HVAC, or active button/service cooldown).
      if (
        isVehiclePreheatActive({
          climateStateObj: visibleClimate ? hass.states[visibleClimate] : null,
          hvacStateObj: visibleHvac ? hass.states[visibleHvac] : null,
          preheatButtonStateObj: visibleButton ? hass.states[visibleButton] : null,
          lastTriggeredMs: getVehiclePreheatTriggeredMs(vehicleKey),
          cooldownMinutes,
        })
      ) {
        continue;
      }
      const locationState =
        vehicleSpec.location && hass.states[vehicleSpec.location]
          ? String(hass.states[vehicleSpec.location].state || "").trim().toLowerCase()
          : "home";
      if (vehicleSpec.location && hass.states[vehicleSpec.location] && locationState !== "home") {
        continue;
      }
      if (!isAnyResidentHomeOrNearVehicle(hass, locationState, excludedSet)) {
        continue;
      }
      eligibleVehicleEntries.push({
        spec: vehicleSpec,
        capabilities,
        vehicleKey,
      });
    }

    if (eligibleVehicleEntries.length === 0) {
      return null;
    }

    const tempUnit = weatherState.attributes?.temperature_unit || "°C";
    const tempText = `${Number(outdoorTemp.toFixed(1))} ${tempUnit}`;

    let tapAction;
    let singleTempWidgetFields = {};
    if (eligibleVehicleEntries.length === 1) {
      const onlyEntry = eligibleVehicleEntries[0];
      const { spec: onlyVehicle, capabilities, vehicleKey } = onlyEntry;
      const savedTemp = capabilities.supportsTemperature
        ? readSavedVehiclePreheatTemp(
            vehicleKey,
            capabilities.minTemp,
            capabilities.maxTemp,
            capabilities.step
          )
        : null;
      const targetTemp = capabilities.supportsTemperature
        ? savedTemp ?? capabilities.defaultTemp
        : null;
      tapAction = {
        type: "vehicle_preheat",
        vehicleName: onlyVehicle.name,
        vehicleKey,
        capabilities,
        temperature: targetTemp,
      };
      singleTempWidgetFields = {
        supportsTemperature: capabilities.supportsTemperature,
        targetTemp,
        targetTempText:
          targetTemp !== null ? formatVehicleTemperature(targetTemp, capabilities.unit) : "",
        tempUnit: capabilities.unit,
        minTemp: capabilities.minTemp,
        maxTemp: capabilities.maxTemp,
        step: capabilities.step,
        vehicleKey,
      };
    } else {
      tapAction = {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#vehicle-preheat",
      };
    }

    return {
      name:
        eligibleVehicleEntries.length === 1
          ? `${translate("live.preheat_vehicle", language)} · ${eligibleVehicleEntries[0].spec.name}`
          : translate("live.preheat_vehicle", language),
      subtitle: upcomingEventTimeLabel
        ? translate("live.preheat_before_event", language, {
            temp: tempText,
            time: upcomingEventTimeLabel,
          })
        : translate("live.preheat_outside", language, { temp: tempText }),
      icon: "mdi:car-defrost-front",
      color: "blue",
      isActive: true,
      defaultBentoSize: eligibleVehicleEntries.length === 1 ? "2x1" : "1x1",
      bentoWidget: {
        type: "vehicle_preheat",
        preheatSlug:
          eligibleVehicleEntries.length === 1
            ? eligibleVehicleEntries[0].spec.slug || "single"
            : "",
        preheatAction: eligibleVehicleEntries.length === 1 ? tapAction : null,
        ...singleTempWidgetFields,
      },
      tapAction,
      holdAction: {
        type: "navigate",
        navigationPath: "vehicles",
      },
    };
  }


  return undefined;
}
