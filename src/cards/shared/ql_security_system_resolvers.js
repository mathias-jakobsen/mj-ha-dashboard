/**
 * Security, indoor air, appliances & system health Right now resolvers: security_status,
 * security_perimeter, security_presence, security_outdoor, indoor_air, active_appliances,
 * system_attention, and alerts.
 */

import {
  clearAttentionPrefix,
  registerActiveAttention,
} from "../../strategy/helpers/attention_seen.js";
import {
  buildSystemAttentionFingerprint,
  evaluateSystemAttentionSnapshot,
  isHassAdminUser,
} from "../../strategy/helpers/system_health.js";
import { localizeAreaName } from "../../strategy/helpers/localization.js";
import {
  getDeviceHierarchy as getDeviceChainForId,
  isRotatableFanIcon,
  resolveEntityDisplayName,
} from "./ui_helpers.js";
import {
  isQuickLauncherEntityVisible,
  resolveEntityAreaWithParents,
  resolveRightNowSensorTileTitle,
} from "./ql_resolver_utils.js";

export function resolveSecuritySystemQuickLauncherItem(host, rawItem, language, excludedSet, translate) {
  const isEntityVisible = isQuickLauncherEntityVisible;
  const hass = host._hass;
  const kind = rawItem.kind;

  if (kind === "security_status") {
    const lockIds = (rawItem.locks || []).filter((id) => isEntityVisible(hass, id, excludedSet));
    const doorIds = (rawItem.doors_windows || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const alarmIds = (rawItem.alarms || []).filter((id) => isEntityVisible(hass, id, excludedSet));
    const alertIds = (rawItem.alerts || []).filter((id) => isEntityVisible(hass, id, excludedSet));
    const extraIds = (rawItem.extra_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const cameraIds = (rawItem.cameras || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    if (
      lockIds.length === 0 &&
      doorIds.length === 0 &&
      alarmIds.length === 0 &&
      alertIds.length === 0 &&
      extraIds.length === 0
    ) {
      return null;
    }
    const activeAlerts = alertIds.filter((id) => hass.states[id]?.state === "on");
    const openDoors = [...doorIds, ...extraIds].filter((id) =>
      ["on", "open"].includes(String(hass.states[id]?.state || "").toLowerCase())
    );
    const unlockedLocks = lockIds.filter((id) => hass.states[id]?.state === "unlocked");
    const openTotal = openDoors.length + unlockedLocks.length;

    let subtitle = translate("live.security_secure", language);
    let color = "green";
    let icon = "mdi:shield-check-outline";
    let isActive = false;

    if (activeAlerts.length > 0) {
      subtitle =
        activeAlerts.length === 1
          ? translate("live.security_alert_one", language)
          : translate("live.security_alert_many", language, { count: activeAlerts.length });
      color = "red";
      icon = "mdi:shield-alert";
      isActive = true;
    } else if (openTotal > 0) {
      subtitle =
        openTotal === 1
          ? translate("live.security_open_one", language)
          : translate("live.security_open_many", language, { count: openTotal });
      color = "orange";
      icon = "mdi:door-open";
      isActive = true;
    }

    const openNames = [...unlockedLocks, ...openDoors]
      .slice(0, 2)
      .map((id) => {
        const areaId = resolveEntityAreaWithParents(hass, hass.entities?.[id]);
        const areaName = areaId ? hass.areas?.[areaId]?.name || "" : "";
        return areaName || resolveEntityDisplayName(hass, id, "");
      })
      .filter(Boolean);

    const chips = [];
    if (lockIds.length > 0) {
      chips.push({
        icon: unlockedLocks.length > 0 ? "mdi:lock-open-outline" : "mdi:lock-outline",
        label:
          unlockedLocks.length > 0
            ? translate("live.security_unlocked", language, { count: unlockedLocks.length })
            : translate("live.security_locked", language),
        tone: unlockedLocks.length > 0 ? "orange" : "green",
      });
    }
    if (doorIds.length > 0) {
      chips.push({
        icon: openDoors.length > 0 ? "mdi:door-open" : "mdi:door-closed",
        label:
          openDoors.length > 0
            ? openDoors.length === 1
              ? translate("live.security_open_one", language)
              : translate("live.security_open_many", language, { count: openDoors.length })
            : translate("live.perimeter_clear", language),
        tone: openDoors.length > 0 ? "orange" : "",
      });
    }
    if (cameraIds.length > 0) {
      chips.push({
        icon: "mdi:cctv",
        label: translate("live.security_cameras_short", language, { count: cameraIds.length }),
      });
    }

    const securityAlertFingerprint =
      activeAlerts.length > 0 ? [...activeAlerts].sort().join(",") : "";
    registerActiveAttention("security_status", securityAlertFingerprint, host._attentionSourceId);

    return {
      name: rawItem.name || translate("live.security_status", language),
      subtitle,
      icon,
      color,
      isActive,
      defaultBentoSize: activeAlerts.length > 0 ? "2x2" : openTotal > 0 ? "2x1" : "1x1",
      attentionKey: securityAlertFingerprint ? "security_status" : "",
      attentionFingerprint: securityAlertFingerprint,
      bentoWidget: {
        type: "security_status",
        detailText: openNames.join(", ") || translate("live.security_status", language),
        chips,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "security",
      },
      holdAction: rawItem.hold_navigation_path
        ? {
            type: "navigate",
            navigationPath: rawItem.hold_navigation_path,
          }
        : undefined,
    };
  }


  if (kind === "security_perimeter") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const openIds = candidateIds.filter((entityId) => {
      const stateValue = hass.states[entityId]?.state;
      return stateValue === "on" || stateValue === "unlocked" || stateValue === "open";
    });
    const hasOpen = openIds.length > 0;
    return {
      name: rawItem.name || translate("live.perimeter", language),
      subtitle: hasOpen
        ? translate("live.perimeter_open", language, { count: openIds.length })
        : translate("live.perimeter_clear", language),
      icon: hasOpen ? "mdi:shield-alert" : "mdi:shield-check",
      color: hasOpen ? "red" : "green",
      isActive: hasOpen,
      tapAction: rawItem.navigation_path
        ? { type: "navigate", navigationPath: rawItem.navigation_path }
        : openIds.length === 1
          ? { type: "more-info", entityId: openIds[0] }
          : undefined,
    };
  }

  if (kind === "security_presence") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
    const hasActive = activeIds.length > 0;
    return {
      name: rawItem.name || translate("live.presence", language),
      subtitle: hasActive
        ? translate("live.presence_active", language, { count: activeIds.length })
        : translate("live.presence_quiet", language),
      icon: hasActive ? "mdi:motion-sensor" : "mdi:motion-sensor-off",
      color: hasActive ? "amber" : "neutral",
      isActive: hasActive,
      tapAction: rawItem.navigation_path
        ? { type: "navigate", navigationPath: rawItem.navigation_path }
        : activeIds.length === 1
          ? { type: "more-info", entityId: activeIds[0] }
          : undefined,
    };
  }

  if (kind === "security_outdoor") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
    const hasActive = activeIds.length > 0;
    return {
      name: rawItem.name || translate("live.outdoor_activity", language),
      subtitle: hasActive
        ? translate("live.presence_active", language, { count: activeIds.length })
        : translate("live.presence_quiet", language),
      icon: hasActive ? "mdi:motion-sensor" : "mdi:cctv",
      color: hasActive ? "amber" : "neutral",
      isActive: hasActive,
      tapAction: rawItem.navigation_path
        ? { type: "navigate", navigationPath: rawItem.navigation_path }
        : activeIds.length === 1
          ? { type: "more-info", entityId: activeIds[0] }
          : undefined,
    };
  }

  if (kind === "indoor_air") {
    const sensorIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (sensorIds.length === 0) {
      return null;
    }

    const pm25Threshold = Number(rawItem.pm25_threshold ?? 25);
    const co2Threshold = Number(rawItem.co2_threshold ?? 1000);
    const humidityThreshold = Number(rawItem.humidity_threshold ?? 72);
    const fanIds = (rawItem.fan_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );

    let worstIssue = null;
    for (const sensorId of sensorIds) {
      const stateObject = hass.states[sensorId];
      const numericValue = Number(stateObject?.state);
      if (Number.isNaN(numericValue)) {
        continue;
      }
      const deviceClass = String(stateObject.attributes?.device_class || "").toLowerCase();
      let severity = 0;
      let subtitle = "";
      let icon = "mdi:air-filter";
      let color = "orange";

      if (deviceClass === "pm25" && numericValue >= pm25Threshold) {
        severity = 3 + numericValue / pm25Threshold;
        subtitle = translate("live.high_pm25", language, { value: Math.round(numericValue) });
        icon = "mdi:air-filter";
        color = numericValue >= pm25Threshold * 2 ? "red" : "orange";
      } else if (deviceClass === "carbon_dioxide" && numericValue >= co2Threshold) {
        severity = 3 + numericValue / co2Threshold;
        subtitle = translate("live.high_co2", language, { value: Math.round(numericValue) });
        icon = "mdi:molecule-co2";
        color = numericValue >= co2Threshold * 1.5 ? "red" : "orange";
      } else if (deviceClass === "aqi" && numericValue >= 100) {
        severity = 3 + numericValue / 100;
        subtitle = translate("live.high_aqi", language, { value: Math.round(numericValue) });
        icon = "mdi:air-filter";
        color = numericValue >= 150 ? "red" : "orange";
      } else if (deviceClass === "humidity" && numericValue >= humidityThreshold) {
        severity = 1 + numericValue / humidityThreshold;
        subtitle = translate("live.high_humidity", language, { value: Math.round(numericValue) });
        icon = "mdi:water-percent-alert";
        color = numericValue >= humidityThreshold + 10 ? "orange" : "blue";
      }

      if (severity > 0 && (!worstIssue || severity > worstIssue.severity)) {
        const { areaId, title } = resolveRightNowSensorTileTitle(
          hass,
          sensorId,
          deviceClass,
          translate("live.indoor_air", language),
          language,
          host?._config || null
        );
        worstIssue = {
          sensorId,
          areaId,
          name: title,
          subtitle,
          icon,
          color,
          severity,
        };
      }
    }

    if (!worstIssue) {
      registerActiveAttention("indoor_air", "", host._attentionSourceId);
      clearAttentionPrefix("indoor_air:");
      return null;
    }

    const isUrgentIndoorAir = worstIssue.color === "red" || worstIssue.color === "orange";
    const indoorAirFingerprint = isUrgentIndoorAir
      ? `${worstIssue.sensorId}:${worstIssue.color}`
      : "";
    const indoorAirKey = worstIssue.areaId ? `indoor_air:${worstIssue.areaId}` : "indoor_air";
    registerActiveAttention("indoor_air", indoorAirFingerprint, host._attentionSourceId);
    clearAttentionPrefix("indoor_air:", isUrgentIndoorAir && worstIssue.areaId ? indoorAirKey : "");
    if (worstIssue.areaId) {
      registerActiveAttention(indoorAirKey, indoorAirFingerprint, host._attentionSourceId);
    }

    // If the affected room has an inactive air purifier/fan, long-press starts it directly.
    let matchingOffFanId = null;
    if (worstIssue.areaId) {
      matchingOffFanId =
        fanIds.find((fanId) => {
          const fanArea = resolveEntityAreaWithParents(hass, hass.entities?.[fanId]);
          return fanArea === worstIssue.areaId && hass.states[fanId]?.state === "off";
        }) || null;
    }

    return {
      name: worstIssue.name,
      subtitle: worstIssue.subtitle,
      icon: worstIssue.icon,
      color: worstIssue.color,
      isActive: true,
      defaultBentoSize: matchingOffFanId ? "2x1" : "1x1",
      bentoWidget: {
        type: "indoor_air",
        fanEntityId: matchingOffFanId,
      },
      attentionKey: isUrgentIndoorAir ? indoorAirKey : "",
      attentionFingerprint: indoorAirFingerprint,
      tapAction: worstIssue.areaId
        ? { type: "navigate", navigationPath: `room_${worstIssue.areaId}` }
        : { type: "more-info", entityId: worstIssue.sensorId },
      holdAction: matchingOffFanId
        ? {
            type: "service",
            performAction: "fan.turn_on",
            target: { entity_id: matchingOffFanId },
            toastMessage: translate("toast.turned_on", language, {
              name: hass.states[matchingOffFanId]?.attributes?.friendly_name || matchingOffFanId,
            }),
          }
        : { type: "more-info", entityId: worstIssue.sensorId },
    };
  }

  if (kind === "active_appliances") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }

    const activeEntries = [];
    for (const entityId of candidateIds) {
      const domain = entityId.split(".")[0];
      const stateObject = hass.states[entityId];
      const stateValue = String(stateObject?.state || "").toLowerCase();
      const isActive =
        ((domain === "fan" || domain === "humidifier") && stateValue === "on") ||
        (domain === "vacuum" && ["cleaning", "returning"].includes(stateValue)) ||
        (domain === "lawn_mower" && ["mowing", "returning"].includes(stateValue));
      if (!isActive) {
        continue;
      }
      const entityEntry = hass.entities?.[entityId];
      const areaId = resolveEntityAreaWithParents(hass, entityEntry);
      const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      let statusKey = "live.appliance_running";
      if (stateValue === "cleaning") statusKey = "live.appliance_cleaning";
      else if (stateValue === "mowing") statusKey = "live.appliance_mowing";
      else if (stateValue === "returning") statusKey = "live.appliance_returning";

      let defaultIcon = "mdi:air-purifier";
      if (domain === "vacuum") defaultIcon = "mdi:robot-vacuum";
      else if (domain === "lawn_mower") defaultIcon = "mdi:robot-mower";
      else if (domain === "humidifier") defaultIcon = "mdi:air-humidifier";

      const statusLabel = translate(statusKey, language);
      activeEntries.push({
        entityId,
        domain,
        areaId,
        areaName,
        name: resolveEntityDisplayName(hass, entityId, areaName, { preferDeviceName: true }),
        icon: stateObject.attributes?.icon || entityEntry?.icon || defaultIcon,
        subtitle: areaName ? `${statusLabel} · ${areaName}` : statusLabel,
      });
    }

    if (activeEntries.length === 0) {
      return null;
    }

    const primary = activeEntries[0];
    const isSingle = activeEntries.length === 1;
    let holdAction;
    if (isSingle) {
      const stopAction =
        primary.domain === "fan"
          ? "fan.turn_off"
          : primary.domain === "humidifier"
            ? "humidifier.turn_off"
            : primary.domain === "vacuum"
              ? "vacuum.return_to_base"
              : "lawn_mower.dock";
      holdAction = {
        type: "service",
        performAction: stopAction,
        target: { entity_id: primary.entityId },
        toastMessage: translate("toast.turned_off", language, { name: primary.name }),
      };
    }

    return {
      name: isSingle ? primary.name : translate("live.appliances", language),
      subtitle: isSingle
        ? primary.subtitle
        : translate("live.appliances_active_count", language, { count: activeEntries.length }),
      icon: primary.icon,
      color: "teal",
      isActive: true,
      defaultBentoSize: isSingle ? "2x1" : "1x1",
      bentoWidget: {
        type: "active_appliances",
        isFan: primary.domain === "fan" || primary.domain === "humidifier",
        canSpinIcon:
          (primary.domain === "fan" || primary.domain === "humidifier") &&
          isRotatableFanIcon(primary.icon),
        stopEntityId: isSingle ? primary.entityId : "",
        stopDomain: isSingle ? primary.domain : "",
        stopIcon:
          primary.domain === "fan" || primary.domain === "humidifier"
            ? "mdi:power"
            : "mdi:home-import-outline",
        stopLabel:
          primary.domain === "fan" || primary.domain === "humidifier"
            ? translate("live.action_stop", language)
            : translate("live.action_dock", language),
      },
      tapAction:
        isSingle && primary.areaId
          ? { type: "navigate", navigationPath: `room_${primary.areaId}` }
          : isSingle
            ? { type: "more-info", entityId: primary.entityId }
            : { type: "navigate", navigationPath: "climate" },
      holdAction,
    };
  }

  if (kind === "system_attention") {
    const mergedSystemConfig = {
      ...rawItem,
      excluded_entities: Array.from(excludedSet),
    };
    const snapshot = evaluateSystemAttentionSnapshot(hass, mergedSystemConfig);
    const lowBatteryItems = snapshot.lowBatteryEntries.map((entry) => ({
      entityId: entry.entityId,
      level: entry.level,
      displayName: resolveEntityDisplayName(hass, entry.entityId, entry.areaName, {
        stripBatterySuffix: true,
        preferDeviceName: true,
      }),
      areaName: entry.areaName,
    }));
    const lowestBatteryPercent = snapshot.lowestBatteryPercent;
    const updateItems = snapshot.updateEntries.map((entry) => ({
      entityId: entry.entityId,
      displayName: resolveEntityDisplayName(hass, entry.entityId, entry.areaName),
      areaName: entry.areaName,
    }));
    const unavailableItems = snapshot.unavailableEntries.map((entry) => ({
      entityId: entry.entityId,
      displayName: resolveEntityDisplayName(hass, entry.entityId, entry.areaName, {
        preferDeviceName: true,
      }),
      areaName: entry.areaName,
    }));
    const lowBatteryCount = snapshot.lowBatteryCount;
    const updatesCount = snapshot.pendingUpdatesCount;
    const unavailableCount = snapshot.unavailableCount;
    const soonestUnavailableExpiryMs = snapshot.soonestUnavailableExpiryMs;
    const hasBackupError = snapshot.hasBackupError;

    host._syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);

    const activeCategories =
      (lowBatteryCount > 0 ? 1 : 0) +
      (updatesCount > 0 ? 1 : 0) +
      (unavailableCount > 0 ? 1 : 0) +
      (hasBackupError ? 1 : 0);

    if (activeCategories === 0) {
      registerActiveAttention("system_attention", "", host._attentionSourceId);
      return null;
    }

    const hasUrgentSystemIssue =
      lowBatteryCount > 0 || hasBackupError || unavailableCount > 0;
    const systemAttentionFingerprint = buildSystemAttentionFingerprint(snapshot);
    registerActiveAttention(
      "system_attention",
      systemAttentionFingerprint,
      host._attentionSourceId
    );

    if (activeCategories === 1) {
      if (lowBatteryCount > 0) {
        if (lowBatteryCount === 1) {
          const singleBattery = lowBatteryItems[0];
          const levelText =
            singleBattery.level !== null
              ? translate("live.low_battery_single", language, { level: singleBattery.level })
              : translate("live.low_battery", language);
          return {
            name: singleBattery.displayName || translate("live.low_battery", language),
            subtitle: singleBattery.areaName
              ? `${levelText} · ${singleBattery.areaName}`
              : `${translate("live.low_battery", language)} · ${levelText}`,
            icon: "mdi:battery-alert",
            color: "red",
            isActive: true,
            defaultBentoSize: "1x1",
            attentionKey: "system_attention",
            attentionFingerprint: systemAttentionFingerprint,
            tapAction: {
              type: "navigate_batteries",
              navigationPath: "system_batteries",
              filter: "low",
            },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.low_battery", language),
          subtitle: translate("live.low_battery_multi", language, {
            count: lowBatteryCount,
            level: lowestBatteryPercent,
          }),
          icon: "mdi:battery-alert",
          color: "red",
          isActive: true,
          defaultBentoSize: "1x1",
          attentionKey: "system_attention",
          attentionFingerprint: systemAttentionFingerprint,
          tapAction: {
            type: "navigate_batteries",
            navigationPath: "system_batteries",
            filter: "low",
          },
          holdAction: { type: "navigate", navigationPath: "more" },
        };
      }
      if (updatesCount > 0) {
        if (updatesCount === 1) {
          const singleUpdate = updateItems[0];
          return {
            name: singleUpdate.displayName || translate("live.updates", language),
            subtitle: translate("live.update_ready_single", language),
            icon: "mdi:update",
            color: "blue",
            isActive: true,
            defaultBentoSize: "1x1",
            tapAction: { type: "navigate", navigationPath: "#system-updates" },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.updates", language),
          subtitle: translate("live.updates_ready", language, { count: updatesCount }),
          icon: "mdi:update",
          color: "blue",
          isActive: true,
          defaultBentoSize: "1x1",
          tapAction: { type: "navigate", navigationPath: "#system-updates" },
          holdAction: { type: "navigate", navigationPath: "more" },
        };
      }
      if (unavailableCount > 0) {
        if (unavailableCount === 1) {
          const singleUnavailable = unavailableItems[0];
          const offlineLabel = translate("live.offline_single", language);
          return {
            name: singleUnavailable.displayName || translate("live.unavailable", language),
            subtitle: singleUnavailable.areaName
              ? `${offlineLabel} · ${singleUnavailable.areaName}`
              : offlineLabel,
            icon: "mdi:cloud-off-outline",
            color: "orange",
            isActive: true,
            defaultBentoSize: "1x1",
            attentionKey: "system_attention",
            attentionFingerprint: systemAttentionFingerprint,
            tapAction: { type: "navigate", navigationPath: "#system-unavailable" },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.unavailable", language),
          subtitle: translate("live.unavailable_count", language, { count: unavailableCount }),
          icon: "mdi:cloud-off-outline",
          color: "orange",
          isActive: true,
          defaultBentoSize: "1x1",
          attentionKey: "system_attention",
          attentionFingerprint: systemAttentionFingerprint,
          tapAction: { type: "navigate", navigationPath: "#system-unavailable" },
          holdAction: { type: "navigate", navigationPath: "more" },
        };
      }
      return {
        name: translate("live.backup_issue", language),
        subtitle: translate("live.backup_error", language),
        icon: "mdi:cloud-alert-outline",
        color: "red",
        isActive: true,
        defaultBentoSize: "1x1",
        attentionKey: "system_attention",
        attentionFingerprint: systemAttentionFingerprint,
        tapAction: isHassAdminUser(hass)
          ? { type: "navigate", navigationPath: "/config/backup" }
          : { type: "navigate", navigationPath: rawItem.navigation_path || "#system-attention" },
      };
    }

    const summaryParts = [];
    if (lowBatteryCount > 0) {
      summaryParts.push(translate("live.low_battery_summary", language, { count: lowBatteryCount }));
    }
    if (unavailableCount > 0) {
      summaryParts.push(translate("live.unavailable_count", language, { count: unavailableCount }));
    }
    if (updatesCount > 0) {
      summaryParts.push(translate("live.updates_summary", language, { count: updatesCount }));
    }
    if (hasBackupError) {
      summaryParts.push(translate("live.backup_issue", language));
    }
    const totalIssues =
      lowBatteryCount + updatesCount + unavailableCount + (hasBackupError ? 1 : 0);

    const systemChips = [];
    if (lowBatteryCount > 0) {
      systemChips.push({
        icon: "mdi:battery-alert",
        label: translate("live.low_battery_summary", language, { count: lowBatteryCount }),
        tone: "red",
      });
    }
    if (unavailableCount > 0) {
      systemChips.push({
        icon: "mdi:cloud-off-outline",
        label: translate("live.unavailable_count", language, { count: unavailableCount }),
        tone: "orange",
      });
    }
    if (updatesCount > 0) {
      systemChips.push({
        icon: "mdi:update",
        label: translate("live.updates_summary", language, { count: updatesCount }),
        tone: "blue",
      });
    }
    if (hasBackupError) {
      systemChips.push({
        icon: "mdi:cloud-alert-outline",
        label: translate("live.backup_issue", language),
        tone: "red",
      });
    }

    const systemIssueRows = [];
    if (lowBatteryCount > 0) {
      systemIssueRows.push({
        icon: "mdi:battery-alert",
        label: translate("live.low_battery", language),
        count: String(lowBatteryCount),
        tone: "red",
      });
    }
    if (unavailableCount > 0) {
      systemIssueRows.push({
        icon: "mdi:cloud-off-outline",
        label: translate("live.unavailable", language),
        count: String(unavailableCount),
        tone: "orange",
      });
    }
    if (updatesCount > 0) {
      systemIssueRows.push({
        icon: "mdi:update",
        label: translate("live.updates", language),
        count: String(updatesCount),
        tone: "blue",
      });
    }
    if (hasBackupError) {
      systemIssueRows.push({
        icon: "mdi:cloud-alert-outline",
        label: translate("live.backup_issue", language),
        count: "!",
        tone: "red",
      });
    }

    return {
      name: translate("live.system", language),
      subtitle:
        summaryParts.length > 0
          ? summaryParts.slice(0, 2).join(" · ")
          : translate("live.system_attention_count", language, { count: totalIssues }),
      icon: "mdi:alert-circle-outline",
      color: lowBatteryCount > 0 || hasBackupError ? "red" : "orange",
      isActive: true,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "system_attention",
        badgeText: String(totalIssues),
        badgeTone: lowBatteryCount > 0 || hasBackupError ? "red" : "orange",
        issueRows: systemIssueRows,
        chips: systemChips,
      },
      attentionKey: hasUrgentSystemIssue ? "system_attention" : "",
      attentionFingerprint: systemAttentionFingerprint,
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#system-attention",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "system",
      },
    };
  }

  if (kind === "alerts") {
    const alertIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const activeAlerts = alertIds.filter((entityId) => hass.states[entityId]?.state === "on");
    if (activeAlerts.length === 0) {
      registerActiveAttention("alerts", "", host._attentionSourceId);
      return null;
    }
    const alertsFingerprint = activeAlerts.slice().sort().join(",");
    registerActiveAttention("alerts", alertsFingerprint, host._attentionSourceId);
    const singleAlert = activeAlerts.length === 1 ? activeAlerts[0] : null;
    let alertName = translate("live.alert", language);
    let alertSubtitle = translate("live.alerts_count", language, { count: activeAlerts.length });
    if (singleAlert) {
      const entityEntry = hass.entities?.[singleAlert];
      const deviceChain = getDeviceChainForId(hass, entityEntry?.device_id);
      const areaId =
        entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
      const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      alertName = resolveEntityDisplayName(hass, singleAlert, areaName) || translate("live.alert", language);
      if (areaName) {
        alertSubtitle = areaName;
      }
    }
    const alertChips = activeAlerts.slice(0, 3).map((aid) => {
      const entry = hass.entities?.[aid];
      const aidArea = resolveEntityAreaWithParents(hass, entry);
      const aidAreaName = aidArea ? hass.areas?.[aidArea]?.name || "" : "";
      return {
        icon: "mdi:alert-circle-outline",
        label: resolveEntityDisplayName(hass, aid, aidAreaName) || aid,
        tone: "red",
      };
    });
    const alertIssueRows = activeAlerts.slice(0, 3).map((aid) => {
      const entry = hass.entities?.[aid];
      const aidArea = resolveEntityAreaWithParents(hass, entry);
      const aidAreaName = aidArea ? hass.areas?.[aidArea]?.name || "" : "";
      return {
        icon: "mdi:alert-circle-outline",
        label: resolveEntityDisplayName(hass, aid, aidAreaName) || aid,
        count: aidAreaName || "",
        tone: "red",
      };
    });
    return {
      name: alertName,
      subtitle: alertSubtitle,
      icon: "mdi:alert-circle",
      color: "red",
      isActive: true,
      defaultBentoSize: activeAlerts.length >= 2 ? "2x2" : "2x1",
      bentoWidget: {
        type: "alerts",
        issueRows: alertIssueRows,
        chips: alertChips,
      },
      attentionKey: "alerts",
      attentionFingerprint: alertsFingerprint,
      tapAction:
        rawItem.navigation_path && String(rawItem.navigation_path).startsWith("#")
          ? { type: "navigate", navigationPath: rawItem.navigation_path }
          : singleAlert
            ? { type: "more-info", entityId: singleAlert }
            : { type: "navigate", navigationPath: rawItem.navigation_path || "security" },
      holdAction: rawItem.hold_navigation_path
        ? { type: "navigate", navigationPath: rawItem.hold_navigation_path }
        : undefined,
    };
  }


  return undefined;
}
