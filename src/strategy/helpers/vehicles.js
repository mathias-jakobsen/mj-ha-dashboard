/**
 * Generic vehicle device discovery and semantic entity classification.
 * Zero hardcoded car brands or entity IDs: discovers vehicles from HA device labels or YAML options.vehicles.items.
 */

import {
  getDeviceDisplayName,
  getDeviceHierarchyChain,
  getEntityDomain,
  getEntityFriendlyName,
  isDeviceDisabled,
  isEntityHidden,
} from "./registries.js";

/**
 * Converts a display name into a URL-safe slug.
 *
 * @param {string} rawText - Input display name.
 * @returns {string} Lowercase underscore slug.
 */
function slugifyName(rawText) {
  return String(rawText || "vehicle")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "vehicle";
}

/**
 * Resolves a device registry entry matching a configured vehicle item (by device_id or device_name).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} vehicleItem - Configured item from options.vehicles.items.
 * @returns {Object|null} Matching device registry entry or null.
 */
function findConfiguredVehicleDevice(hass, vehicleItem) {
  if (!vehicleItem) {
    return null;
  }

  if (vehicleItem.device_id && hass?.devices?.[vehicleItem.device_id]) {
    return hass.devices[vehicleItem.device_id];
  }

  if (vehicleItem.device_name) {
    const targetName = String(vehicleItem.device_name).trim().toLowerCase();
    for (const deviceEntry of Object.values(hass?.devices || {})) {
      const displayName = getDeviceDisplayName(deviceEntry).trim().toLowerCase();
      const rawName = String(deviceEntry?.name || "").trim().toLowerCase();
      if (displayName === targetName || rawName === targetName) {
        return deviceEntry;
      }
    }
  }

  return null;
}

/**
 * Classifies a vehicle device's visible entities into semantic dashboard groups.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} entityIds - Visible entity IDs attached to the vehicle device.
 * @param {Object} [entityOverrides={}] - Optional YAML overrides for key slots.
 * @returns {Object} Classified entity groups for overview and subview rendering.
 */
function classifyVehicleEntities(hass, entityIds, entityOverrides = {}) {
  const slots = {
    battery: entityOverrides.battery || null,
    range: entityOverrides.range || null,
    location: entityOverrides.location || null,
    plug: entityOverrides.plug || null,
    charging: entityOverrides.charging || null,
    climate: entityOverrides.climate || null,
    primaryLock: entityOverrides.lock || null,
    chargePower: null,
    chargeTimeRemaining: null,
    chargeState: null,
    chargeLimitMin: entityOverrides.charge_limit_min || null,
    chargeLimitMax: entityOverrides.charge_limit || null,
    chargeStartButton: null,
    chargeStopButton: null,
    primaryChargeSwitch: null,
    defrostSwitch: null,
    trunkCover: null,
    frunkCover: null,
    timeToArrival: null,
    distanceToArrival: null,
    batteryTemperature: null,
    insideTemperature: null,
    outsideTemperature: null,
    hvacBinary: null,
    statusBinary: null,
    batterySectionEntities: [],
    chargingSwitches: [],
    chargingNumbers: [],
    chargingSensors: [],
    chargingButtons: [],
    chargingCoversAndLocks: [],
    climateControls: [],
    securityLocks: [],
    securityCovers: [],
    securityDoorsAndWindows: [],
    remoteButtons: [],
    otherControls: [],
  };

  for (const entityId of entityIds) {
    const domain = getEntityDomain(entityId);
    const stateObject = hass?.states?.[entityId];
    const deviceClass = String(stateObject?.attributes?.device_class || "").toLowerCase();
    const lowerId = entityId.toLowerCase();
    const lowerName = getEntityFriendlyName(hass, entityId).toLowerCase();
    const searchText = `${lowerId} ${lowerName}`;

    // Primary overview slots (auto-matched when not overridden).
    if (domain === "device_tracker") {
      if (
        !entityOverrides.location &&
        (!slots.location ||
          (lowerId.includes("location") && !slots.location.toLowerCase().includes("location")))
      ) {
        slots.location = entityId;
      }
      continue;
    }

    if (domain === "climate" && !slots.climate) {
      slots.climate = entityId;
      continue;
    }

    if (domain === "sensor" && deviceClass === "battery" && !slots.battery) {
      slots.battery = entityId;
      continue;
    }

    if (
      domain === "sensor" &&
      !slots.range &&
      (deviceClass === "distance" || searchText.includes("autonomy") || searchText.includes("range")) &&
      !searchText.includes("mileage") &&
      !searchText.includes("odometer")
    ) {
      slots.range = entityId;
      continue;
    }

    if (
      !slots.plug &&
      ((domain === "binary_sensor" &&
        (deviceClass === "plug" ||
          searchText.includes("plug") ||
          searchText.includes("charge_cable") ||
          searchText.includes("cable_connected") ||
          searchText.includes("charger_connected"))) ||
        (domain === "sensor" &&
          (searchText.includes("plug_state") ||
            searchText.includes("plug_status") ||
            searchText.includes("cable_status") ||
            searchText.includes("connector_status") ||
            searchText.includes("charger_connection"))))
    ) {
      slots.plug = entityId;
      continue;
    }

    if (
      !slots.charging &&
      ((domain === "binary_sensor" &&
        (deviceClass === "battery_charging" || searchText.includes("charging"))) ||
        (domain === "sensor" &&
          (lowerId.endsWith("_charging") ||
            lowerId.endsWith("_charging_state") ||
            lowerId.endsWith("_charge_state") ||
            lowerId.endsWith("_charging_status"))))
    ) {
      slots.charging = entityId;
      continue;
    }

    // Subview specialized badges and sections.
    if (domain === "sensor" && searchText.includes("battery_temp") && !slots.batteryTemperature) {
      slots.batteryTemperature = entityId;
      continue;
    }

    if (domain === "sensor" && searchText.includes("inside_temp") && !slots.insideTemperature) {
      slots.insideTemperature = entityId;
      continue;
    }

    if (domain === "sensor" && searchText.includes("outside_temp") && !slots.outsideTemperature) {
      slots.outsideTemperature = entityId;
      continue;
    }

    if (domain === "binary_sensor" && searchText.includes("hvac") && !slots.hvacBinary) {
      slots.hvacBinary = entityId;
      continue;
    }

    if (
      domain === "binary_sensor" &&
      (lowerId.endsWith("_status") || lowerId.endsWith("_online")) &&
      !slots.statusBinary
    ) {
      slots.statusBinary = entityId;
      continue;
    }

    if (
      domain === "sensor" &&
      (searchText.includes("charging_power") || searchText.includes("charger_power")) &&
      !slots.chargePower
    ) {
      slots.chargePower = entityId;
      continue;
    }

    if (
      domain === "sensor" &&
      (searchText.includes("remaining_time") || searchText.includes("time_to_full")) &&
      !slots.chargeTimeRemaining
    ) {
      slots.chargeTimeRemaining = entityId;
      continue;
    }

    if (domain === "sensor" && searchText.includes("charge_state") && !slots.chargeState) {
      slots.chargeState = entityId;
      continue;
    }

    if (
      domain === "sensor" &&
      (searchText.includes("time_to_arrival") || searchText.includes("arrival_time")) &&
      !slots.timeToArrival
    ) {
      slots.timeToArrival = entityId;
      continue;
    }

    if (
      domain === "sensor" &&
      (searchText.includes("distance_to_arrival") || searchText.includes("arrival_distance")) &&
      !slots.distanceToArrival
    ) {
      slots.distanceToArrival = entityId;
      continue;
    }

    // Group remaining entities cleanly by semantic function.
    if (domain === "lock") {
      if (searchText.includes("charge") || searchText.includes("cable")) {
        slots.chargingCoversAndLocks.push(entityId);
      } else {
        if (!slots.primaryLock) {
          slots.primaryLock = entityId;
        }
        slots.securityLocks.push(entityId);
      }
      continue;
    }

    if (domain === "cover") {
      if (searchText.includes("charge_port")) {
        slots.chargingCoversAndLocks.push(entityId);
      } else {
        slots.securityCovers.push(entityId);
      }
      continue;
    }

    if (domain === "binary_sensor") {
      if (
        searchText.includes("door") ||
        searchText.includes("window") ||
        deviceClass === "door" ||
        deviceClass === "window"
      ) {
        slots.securityDoorsAndWindows.push(entityId);
      } else if (searchText.includes("user_present") || searchText.includes("presence")) {
        slots.securityLocks.push(entityId);
      }
      continue;
    }

    if (domain === "number") {
      if (searchText.includes("charge") || searchText.includes("soc")) {
        slots.chargingNumbers.push(entityId);
        const unit = String(stateObject?.attributes?.unit_of_measurement || "").trim().toLowerCase();
        const isCurrentOrAmpLimit =
          unit === "a" ||
          unit === "amp" ||
          unit === "amps" ||
          /\b(current|amp|amps|amperage)\b/.test(searchText);
        if (!isCurrentOrAmpLimit) {
          if (
            !slots.chargeLimitMin &&
            (searchText.includes("minimum_charge") ||
              searchText.includes("min_charge") ||
              searchText.includes("minimum charge") ||
              searchText.includes("charge_min") ||
              searchText.includes("min_soc") ||
              searchText.includes("minimum_soc"))
          ) {
            slots.chargeLimitMin = entityId;
          } else if (
            !slots.chargeLimitMax &&
            (searchText.includes("target_charge") ||
              searchText.includes("charge_limit") ||
              searchText.includes("maximum_charge") ||
              searchText.includes("max_charge") ||
              searchText.includes("target charge") ||
              searchText.includes("charge limit") ||
              searchText.includes("charge_target") ||
              searchText.includes("max_soc") ||
              searchText.includes("target_soc"))
          ) {
            slots.chargeLimitMax = entityId;
          }
        }
      } else {
        slots.otherControls.push(entityId);
      }
      continue;
    }

    if (domain === "switch") {
      if (searchText.includes("charge")) {
        slots.chargingSwitches.push(entityId);
        const isNonPrimaryChargeSwitch = /(schedule|port|reduced|slow|limit|flap|door|heater|mode)/i.test(
          searchText
        );
        if (
          !slots.primaryChargeSwitch &&
          !isNonPrimaryChargeSwitch &&
          /(?:_charge$|_charging$|start_charg|charging_switch|\bcharge\b|\bcharging\b)/i.test(
            searchText
          )
        ) {
          slots.primaryChargeSwitch = entityId;
        }
      } else if (
        searchText.includes("defrost") ||
        searchText.includes("climate") ||
        searchText.includes("heater") ||
        searchText.includes("hvac")
      ) {
        slots.climateControls.push(entityId);
        if (!slots.defrostSwitch && searchText.includes("defrost")) {
          slots.defrostSwitch = entityId;
        }
      } else if (searchText.includes("sentry") || searchText.includes("valet")) {
        slots.securityLocks.push(entityId);
      } else {
        slots.otherControls.push(entityId);
      }
      continue;
    }

    if (domain === "select") {
      const isChargeLimitSelect =
        (searchText.includes("charge") || searchText.includes("soc")) &&
        (searchText.includes("limit") || searchText.includes("target") || searchText.includes("soc"));
      if (isChargeLimitSelect) {
        slots.chargingNumbers.push(entityId);
        if (!slots.chargeLimitMax && !/(min_charge|minimum_charge|min_soc)/i.test(searchText)) {
          slots.chargeLimitMax = entityId;
        } else if (!slots.chargeLimitMin && /(min_charge|minimum_charge|min_soc)/i.test(searchText)) {
          slots.chargeLimitMin = entityId;
        }
      } else if (
        searchText.includes("seat") ||
        searchText.includes("steering") ||
        searchText.includes("cabin") ||
        searchText.includes("climate")
      ) {
        slots.climateControls.push(entityId);
      } else {
        slots.otherControls.push(entityId);
      }
      continue;
    }

    if (domain === "button") {
      if (searchText.includes("charge")) {
        slots.chargingButtons.push(entityId);
        if (!slots.chargeStopButton && /(stop|pause|cancel|abort)/i.test(searchText)) {
          slots.chargeStopButton = entityId;
        } else if (!slots.chargeStartButton && /(start|resume|begin|charge)/i.test(searchText)) {
          slots.chargeStartButton = entityId;
        }
      } else if (searchText.includes("air_conditioner") || searchText.includes("climate") || searchText.includes("hvac")) {
        slots.climateControls.push(entityId);
      } else {
        slots.remoteButtons.push(entityId);
      }
      continue;
    }

    if (domain === "sensor") {
      if (
        searchText.includes("mileage") ||
        searchText.includes("odometer") ||
        searchText.includes("available_energy") ||
        searchText.includes("battery")
      ) {
        slots.batterySectionEntities.push(entityId);
      } else if (searchText.includes("charg")) {
        slots.chargingSensors.push(entityId);
      }
    }
  }

  // Resolve best rear trunk vs frunk cover without relying on alphabetical sorting.
  for (const coverId of slots.securityCovers) {
    const lowerCover = coverId.toLowerCase();
    if (!slots.frunkCover && (lowerCover.includes("frunk") || lowerCover.includes("front_trunk"))) {
      slots.frunkCover = coverId;
    } else if (
      !slots.trunkCover &&
      (lowerCover.includes("rear_trunk") ||
        lowerCover.includes("trunk") ||
        lowerCover.includes("boot") ||
        lowerCover.includes("tailgate"))
    ) {
      slots.trunkCover = coverId;
    }
  }

  return slots;
}

/**
 * Discovers vehicles from HA device labels and/or options.vehicles.items and builds an exclusion set.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {{ vehicles: Array<Object>, vehicleEntityIdSet: Set<string>, vehicleDeviceIdSet: Set<string> }}
 */
export function discoverVehicles(hass, options) {
  const vehicleOptions = options?.vehicles || {};
  const vehicleLabel = vehicleOptions.label || null;
  const configuredItems = Array.isArray(vehicleOptions.items) ? vehicleOptions.items : [];

  const excludedDeviceSet = new Set(options?.exclusions?.devices || []);
  const excludedLabelSet = new Set(options?.exclusions?.labels || []);
  const usedSlugs = new Set();
  const makeUniqueSlug = (rawSlug) => {
    const baseSlug = slugifyName(rawSlug);
    if (!usedSlugs.has(baseSlug)) {
      usedSlugs.add(baseSlug);
      return baseSlug;
    }
    let suffix = 2;
    while (usedSlugs.has(`${baseSlug}_${suffix}`)) {
      suffix += 1;
    }
    const uniqueSlug = `${baseSlug}_${suffix}`;
    usedSlugs.add(uniqueSlug);
    return uniqueSlug;
  };

  const matchedVehiclesByDeviceId = new Map();
  const orderedVehicles = [];

  // 1. Match explicitly configured vehicle items first (preserves user ordering and icon/slug preferences).
  for (const configuredItem of configuredItems) {
    const matchedDevice = findConfiguredVehicleDevice(hass, configuredItem);
    const deviceId = matchedDevice?.id || configuredItem.device_id || null;
    if (deviceId && (excludedDeviceSet.has(deviceId) || isDeviceDisabled(hass, deviceId))) {
      continue;
    }
    const displayName =
      configuredItem.name ||
      (matchedDevice ? getDeviceDisplayName(matchedDevice) : configuredItem.device_name) ||
      "Vehicle";

    const vehicleRecord = {
      slug: makeUniqueSlug(configuredItem.slug || displayName),
      name: displayName,
      icon: configuredItem.icon || "mdi:car-electric",
      deviceId,
      deviceEntry: matchedDevice,
      entityOverrides: configuredItem.entities || {},
    };

    if (deviceId) {
      matchedVehiclesByDeviceId.set(deviceId, vehicleRecord);
    }
    orderedVehicles.push(vehicleRecord);
  }

  // 2. Discover additional devices tagged with options.vehicles.label (zero-config sharing).
  if (vehicleLabel) {
    for (const deviceEntry of Object.values(hass?.devices || {})) {
      if (!deviceEntry || isDeviceDisabled(hass, deviceEntry.id) || excludedDeviceSet.has(deviceEntry.id)) {
        continue;
      }
      if (
        excludedLabelSet.size > 0 &&
        Array.isArray(deviceEntry.labels) &&
        deviceEntry.labels.some((labelId) => excludedLabelSet.has(labelId))
      ) {
        continue;
      }
      if (Array.isArray(deviceEntry.labels) && deviceEntry.labels.includes(vehicleLabel)) {
        if (!matchedVehiclesByDeviceId.has(deviceEntry.id)) {
          const displayName = getDeviceDisplayName(deviceEntry);
          const discoveredRecord = {
            slug: makeUniqueSlug(displayName),
            name: displayName,
            icon: "mdi:car-electric",
            deviceId: deviceEntry.id,
            deviceEntry,
            entityOverrides: {},
          };
          matchedVehiclesByDeviceId.set(deviceEntry.id, discoveredRecord);
          orderedVehicles.push(discoveredRecord);
        }
      }
    }
  }

  // 3. Collect ALL entity IDs belonging to matched vehicle devices (including sub-devices via parent_device_id)
  // so house domains never mix vehicle entities into rooms or house summaries.
  const vehicleDeviceIdSet = new Set(
    orderedVehicles.map((vehicleRecord) => vehicleRecord.deviceId).filter(Boolean)
  );
  const vehicleEntityIdSet = new Set();
  const entitiesByDeviceId = new Map();

  for (const [entityId, entityEntry] of Object.entries(hass?.entities || {})) {
    if (!entityEntry?.device_id) {
      continue;
    }
    const deviceChain = getDeviceHierarchyChain(hass, entityEntry.device_id);
    const matchedVehicleDevice = deviceChain.find((deviceNode) =>
      vehicleDeviceIdSet.has(deviceNode.id)
    );
    const parentDeviceId = matchedVehicleDevice?.id || null;
    if (!parentDeviceId) {
      continue;
    }

    vehicleEntityIdSet.add(entityId);

    // Allow diagnostic vehicle entities (location, battery, telemetry) and config charge-limit controls
    // (e.g. Renault minimum_charge_level / target_charge_level, select charge limits) while strictly excluding hidden/disabled entities.
    const isChargeConfigControl =
      (entityId.startsWith("number.") || entityId.startsWith("select.")) &&
      /(charge|limit|target|soc)/i.test(entityId);
    if (
      !isEntityHidden(hass, entityId, options, {
        allowDiagnostic: true,
        allowConfig: isChargeConfigControl,
        ignoreAreaExclusions: true,
      })
    ) {
      if (!entitiesByDeviceId.has(parentDeviceId)) {
        entitiesByDeviceId.set(parentDeviceId, []);
      }
      entitiesByDeviceId.get(parentDeviceId).push(entityId);
    }
  }

  // Include explicit override entity IDs in the vehicle exclusion set as well.
  const vehicles = orderedVehicles.map((vehicleRecord) => {
    const deviceEntities = vehicleRecord.deviceId
      ? entitiesByDeviceId.get(vehicleRecord.deviceId) || []
      : [];

    for (const overrideEntityId of Object.values(vehicleRecord.entityOverrides || {})) {
      if (typeof overrideEntityId === "string" && overrideEntityId.includes(".")) {
        vehicleEntityIdSet.add(overrideEntityId);
      }
    }

    const sortedEntities = [...deviceEntities].sort((entityIdA, entityIdB) =>
      getEntityFriendlyName(hass, entityIdA).localeCompare(getEntityFriendlyName(hass, entityIdB))
    );

    return {
      ...vehicleRecord,
      entityIds: sortedEntities,
      slots: classifyVehicleEntities(hass, sortedEntities, vehicleRecord.entityOverrides),
    };
  });

  return {
    vehicles,
    vehicleEntityIdSet,
    vehicleDeviceIdSet,
  };
}

const CHARGING_ACTIVE_STATES = new Set([
  "on",
  "charging",
  "charge_in_progress",
  "starting",
  "fast_charging",
  "slow_charging",
]);

const PLUGGED_IN_STATES = new Set([
  "on",
  "true",
  "plugged",
  "plugged_in",
  "plugged_locked",
  "plugged_unlocked",
  "connected",
  "connected_no_power",
  "charging",
  "charge_in_progress",
  "waiting_for_a_planned_charge",
  "waiting_for_current_charge",
  "charge_ended",
  "complete",
  "stopped",
  "nopower",
  "no_power",
]);

const UNPLUGGED_STATES = new Set([
  "off",
  "false",
  "unplugged",
  "disconnected",
  "not_connected",
  "not_plugged",
]);

const NON_ZONE_TRACKER_STATES = new Set(["not_home", "away", "unknown", "unavailable", ""]);

/**
 * Evaluates unified tri-state plug and charging status across EV brands
 * (Tesla, Renault, VAG, Kia/Hyundai, generic binary_sensor & enum sensor integrations).
 *
 * @returns {{ isCharging: boolean, isPluggedIn: boolean, plugStatus: "plugged" | "unplugged" | "unknown" }}
 */
export function resolveVehiclePlugAndChargeState(
  hass,
  { plugEntityId = null, chargingEntityId = null, isEntityAvailable = null } = {}
) {
  const canRead = (entityId) => {
    if (!entityId || !hass?.states?.[entityId]) {
      return false;
    }
    return typeof isEntityAvailable === "function" ? Boolean(isEntityAvailable(entityId)) : true;
  };

  const chargingState = canRead(chargingEntityId)
    ? String(hass.states[chargingEntityId]?.state || "").trim().toLowerCase()
    : "";
  const plugState = canRead(plugEntityId)
    ? String(hass.states[plugEntityId]?.state || "").trim().toLowerCase()
    : "";

  const isCharging = CHARGING_ACTIVE_STATES.has(chargingState);
  if (isCharging) {
    return { isCharging: true, isPluggedIn: true, plugStatus: "plugged" };
  }

  if (plugState && !["unknown", "unavailable"].includes(plugState)) {
    if (PLUGGED_IN_STATES.has(plugState)) {
      return { isCharging: false, isPluggedIn: true, plugStatus: "plugged" };
    }
    if (UNPLUGGED_STATES.has(plugState)) {
      return { isCharging: false, isPluggedIn: false, plugStatus: "unplugged" };
    }
  }

  if (chargingState && !["unknown", "unavailable"].includes(chargingState)) {
    if (UNPLUGGED_STATES.has(chargingState) && !plugEntityId) {
      return { isCharging: false, isPluggedIn: false, plugStatus: "unplugged" };
    }
    if (
      !plugEntityId &&
      [
        "stopped",
        "complete",
        "nopower",
        "no_power",
        "charge_ended",
        "waiting_for_a_planned_charge",
        "waiting_for_current_charge",
      ].includes(chargingState)
    ) {
      return { isCharging: false, isPluggedIn: true, plugStatus: "plugged" };
    }
  }

  return { isCharging: false, isPluggedIn: false, plugStatus: "unknown" };
}

/**
 * Evaluates whether a vehicle's active climate should be surfaced on Home overview:
 * - When a device_tracker location entity exists, the vehicle must be inside a defined zone
 *   (not "not_home" / "away" / "unknown" / "unavailable") for at least `minZoneMs` without
 *   changing zone, preventing active climate while driving from surfacing on Home overview.
 * - Immediately returns `isEligible: false` when the vehicle leaves or changes zone.
 * - Returns `expiresAtMs` when inside a defined zone but still within the dwell cooldown,
 *   so the caller can schedule a one-shot wake timer.
 */
export function evaluateVehicleClimateZoneEligibility(
  hass,
  locationEntityId,
  minZoneMs = 10 * 60 * 1000,
  nowMs = Date.now()
) {
  const requiredDwellMs = Math.max(0, Number(minZoneMs) || 0);
  if (requiredDwellMs <= 0 || !locationEntityId) {
    return { isEligible: true, expiresAtMs: 0 };
  }

  const locationStateObj = hass?.states?.[locationEntityId];
  if (!locationStateObj) {
    return { isEligible: true, expiresAtMs: 0 };
  }

  const normalizedZone = String(locationStateObj.state || "").trim().toLowerCase();
  if (NON_ZONE_TRACKER_STATES.has(normalizedZone)) {
    return { isEligible: false, expiresAtMs: 0 };
  }

  const rawChanged = locationStateObj.last_changed || locationStateObj.last_updated;
  const lastChangedMs = rawChanged ? Date.parse(rawChanged) : NaN;
  if (!Number.isFinite(lastChangedMs)) {
    return { isEligible: true, expiresAtMs: 0 };
  }

  const dwellMs = nowMs - lastChangedMs;
  if (dwellMs >= requiredDwellMs) {
    return { isEligible: true, expiresAtMs: 0 };
  }

  return { isEligible: false, expiresAtMs: lastChangedMs + requiredDwellMs };
}

/**
 * Resolves whether a vehicle is currently preheating/preconditioning:
 * - Active `climate.*` entity state (`!= off / unavailable / unknown`).
 * - Active HVAC binary sensor (`state === "on"`).
 * - Recent `preheat_button` press within `cooldownMinutes`, EXCEPT when `hvacStateObj` is
 *   explicitly `"off"` / `"idle"` / `"stopped"` with a `last_changed` timestamp strictly
 *   newer than the button press (confirming the preheat cycle has already stopped).
 *
 * @param {Object} params - Vehicle preheat state inputs.
 * @returns {boolean} True while preheating is active or awaiting initial telemetry.
 */
const VEHICLE_PREHEAT_TEMP_STORAGE_KEY = "mj_vehicle_preheat_temp_v1";
const vehiclePreheatTriggeredMsByKey = new Map();

const PLATFORM_PREHEAT_SERVICE_RE =
  /^(?:ac_start|start_ac|start_climate|start_preheat|start_preconditioning|climate_start|preheat_start|air_conditioning_start)$/i;
const PLATFORM_PREHEAT_LOOSE_RE = /(?:ac_start|start_ac|start_climate|preheat|precondition)/i;
const TEMP_FIELD_PRIORITY = [
  "temperature",
  "target_temperature",
  "climate_temperature",
  "temp",
];

function clampAndSnapTemperature(value, minTemp, maxTemp, step) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return null;
  }
  const safeMin = Number.isFinite(minTemp) ? minTemp : 16;
  const safeMax = Number.isFinite(maxTemp) ? maxTemp : 26;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 0.5;
  const clamped = Math.max(safeMin, Math.min(safeMax, numeric));
  const snapped = safeMin + Math.round((clamped - safeMin) / safeStep) * safeStep;
  const bounded = Math.max(safeMin, Math.min(safeMax, snapped));
  return Math.round(bounded * 10) / 10;
}

/**
 * Formats a vehicle target temperature cleanly (e.g. `21 °C` or `21.5 °C`).
 */
export function formatVehicleTemperature(value, unit = "°C") {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return "";
  }
  const rounded = Math.round(numeric * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return unit ? `${text} ${unit}` : text;
}

/**
 * Reads the user's last selected preheat target temperature for a vehicle from localStorage.
 */
export function readSavedVehiclePreheatTemp(vehicleKey, minTemp = 15, maxTemp = 28, step = 0.5) {
  if (!vehicleKey || typeof window === "undefined" || !window.localStorage) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(VEHICLE_PREHEAT_TEMP_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    const stored = Number(parsed[String(vehicleKey)]);
    if (!Number.isFinite(stored)) {
      return null;
    }
    return clampAndSnapTemperature(stored, minTemp, maxTemp, step);
  } catch {
    return null;
  }
}

/**
 * Persists the user's chosen preheat target temperature for a vehicle in localStorage.
 */
export function writeSavedVehiclePreheatTemp(vehicleKey, temperature) {
  const numeric = Number(temperature);
  if (!vehicleKey || !Number.isFinite(numeric) || typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    const raw = window.localStorage.getItem(VEHICLE_PREHEAT_TEMP_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const nextMap = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    nextMap[String(vehicleKey)] = Math.round(numeric * 10) / 10;
    window.localStorage.setItem(VEHICLE_PREHEAT_TEMP_STORAGE_KEY, JSON.stringify(nextMap));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

/**
 * Records an optimistic preheat trigger timestamp (in-memory) for service-based preheat calls
 * (such as `renault.ac_start`) that do not update a button entity's state immediately.
 */
const VEHICLE_PREHEAT_MAX_AGE_MS = 60 * 60 * 1000;

export function recordVehiclePreheatTriggered(vehicleKey, nowMs = Date.now()) {
  if (!vehicleKey) {
    return;
  }
  const timestamp = Number(nowMs) || Date.now();
  vehiclePreheatTriggeredMsByKey.set(String(vehicleKey), timestamp);
  if (vehiclePreheatTriggeredMsByKey.size > 32) {
    for (const [key, recordedMs] of vehiclePreheatTriggeredMsByKey.entries()) {
      if (timestamp - recordedMs > VEHICLE_PREHEAT_MAX_AGE_MS) {
        vehiclePreheatTriggeredMsByKey.delete(key);
      }
    }
  }
}

/**
 * Returns the last optimistic preheat trigger timestamp for a vehicle (or 0).
 */
export function getVehiclePreheatTriggeredMs(vehicleKey) {
  if (!vehicleKey) {
    return 0;
  }
  return vehiclePreheatTriggeredMsByKey.get(String(vehicleKey)) || 0;
}

/**
 * Discovers how a vehicle supports preheating and whether target temperature selection is supported
 * via either a standard `climate.*` entity or a platform-level integration service (e.g. `renault.ac_start`)
 * discovered dynamically from `hass.services`. Zero hardcoded brand names or entity IDs.
 */
export function resolveVehiclePreheatCapabilities(
  hass,
  {
    deviceId = null,
    climateEntityId = null,
    preheatButtonEntityId = null,
    hvacEntityId = null,
  } = {}
) {
  const tempUnit = hass?.config?.unit_system?.temperature || "°C";
  const resolvedDeviceId =
    deviceId ||
    hass?.entities?.[climateEntityId]?.device_id ||
    hass?.entities?.[preheatButtonEntityId]?.device_id ||
    hass?.entities?.[hvacEntityId]?.device_id ||
    null;

  // 1. Standard Home Assistant `climate.*` entity.
  if (climateEntityId && hass?.states?.[climateEntityId]) {
    const attrs = hass.states[climateEntityId].attributes || {};
    const features = Number(attrs.supported_features || 0);
    const hasTempFeature =
      (features & 1) !== 0 ||
      Number.isFinite(Number(attrs.temperature)) ||
      (Number.isFinite(Number(attrs.min_temp)) && Number.isFinite(Number(attrs.max_temp)));
    const minTemp = Number.isFinite(Number(attrs.min_temp)) ? Number(attrs.min_temp) : 16;
    const maxTemp = Number.isFinite(Number(attrs.max_temp)) ? Number(attrs.max_temp) : 28;
    const step =
      Number.isFinite(Number(attrs.target_temp_step)) && Number(attrs.target_temp_step) > 0
        ? Number(attrs.target_temp_step)
        : 0.5;
    const rawCurrentTemp = Number(attrs.temperature);
    const fallbackDefault = tempUnit === "°F" ? 70 : 21;
    const defaultTemp =
      clampAndSnapTemperature(
        Number.isFinite(rawCurrentTemp) ? rawCurrentTemp : fallbackDefault,
        minTemp,
        maxTemp,
        step
      ) ?? fallbackDefault;

    return {
      canPreheat: true,
      supportsTemperature: hasTempFeature,
      mode: "climate",
      minTemp,
      maxTemp,
      step,
      defaultTemp,
      unit: tempUnit,
      platformDomain: hass?.entities?.[climateEntityId]?.platform || "climate",
      serviceName: "turn_on",
      deviceId: resolvedDeviceId,
      targetMode: "target_entity",
      tempFieldName: "temperature",
      climateEntityId,
      preheatButtonEntityId: preheatButtonEntityId || null,
      hvacEntityId: hvacEntityId || null,
    };
  }

  // 2. Dynamically discovered platform AC/preheat start service accepting target temperature.
  const platformCandidates = new Set();
  for (const entityId of [preheatButtonEntityId, hvacEntityId]) {
    const plat = entityId ? hass?.entities?.[entityId]?.platform : null;
    if (plat) {
      platformCandidates.add(String(plat).trim().toLowerCase());
    }
  }
  if (resolvedDeviceId && hass?.devices?.[resolvedDeviceId]) {
    const identifiers = hass.devices[resolvedDeviceId].identifiers;
    if (Array.isArray(identifiers)) {
      for (const pair of identifiers) {
        if (Array.isArray(pair) && pair[0]) {
          platformCandidates.add(String(pair[0]).trim().toLowerCase());
        }
      }
    }
  }

  for (const platformDomain of platformCandidates) {
    const domainServices = hass?.services?.[platformDomain];
    if (!domainServices || typeof domainServices !== "object") {
      continue;
    }
    const serviceEntries = Object.entries(domainServices).sort(([nameA], [nameB]) => {
      const aExact = PLATFORM_PREHEAT_SERVICE_RE.test(nameA) ? 0 : 1;
      const bExact = PLATFORM_PREHEAT_SERVICE_RE.test(nameB) ? 0 : 1;
      return aExact - bExact;
    });

    for (const [serviceName, serviceDef] of serviceEntries) {
      if (!PLATFORM_PREHEAT_SERVICE_RE.test(serviceName) && !PLATFORM_PREHEAT_LOOSE_RE.test(serviceName)) {
        continue;
      }
      const fields = serviceDef?.fields && typeof serviceDef.fields === "object" ? serviceDef.fields : {};
      const tempFieldName =
        TEMP_FIELD_PRIORITY.find((key) => Object.prototype.hasOwnProperty.call(fields, key)) ||
        Object.keys(fields).find((key) => /temp/i.test(key)) ||
        null;
      if (!tempFieldName) {
        continue;
      }

      let targetMode = null;
      if (Object.prototype.hasOwnProperty.call(fields, "vehicle") && resolvedDeviceId) {
        targetMode = "field_vehicle";
      } else if (Object.prototype.hasOwnProperty.call(fields, "device_id") && resolvedDeviceId) {
        targetMode = "field_device_id";
      } else if (serviceDef?.target?.device && resolvedDeviceId) {
        targetMode = "target_device";
      } else if (serviceDef?.target?.entity && (preheatButtonEntityId || hvacEntityId)) {
        targetMode = "target_entity";
      }
      if (!targetMode) {
        continue;
      }

      const tempFieldDef = fields[tempFieldName] || {};
      const numberSelector = tempFieldDef.selector?.number || {};
      const minTemp = Number.isFinite(Number(numberSelector.min)) ? Number(numberSelector.min) : 15;
      const maxTemp = Number.isFinite(Number(numberSelector.max)) ? Number(numberSelector.max) : 25;
      const step =
        Number.isFinite(Number(numberSelector.step)) && Number(numberSelector.step) > 0
          ? Number(numberSelector.step)
          : 0.5;
      const unit = String(numberSelector.unit_of_measurement || tempUnit || "°C");
      const rawDefault = Number(tempFieldDef.default);
      const fallbackDefault = unit === "°F" ? 70 : 21;
      const defaultTemp =
        clampAndSnapTemperature(
          Number.isFinite(rawDefault) ? rawDefault : fallbackDefault,
          minTemp,
          maxTemp,
          step
        ) ?? fallbackDefault;

      return {
        canPreheat: true,
        supportsTemperature: true,
        mode: "platform_service",
        minTemp,
        maxTemp,
        step,
        defaultTemp,
        unit,
        platformDomain,
        serviceName,
        deviceId: resolvedDeviceId,
        targetMode,
        tempFieldName,
        climateEntityId: null,
        preheatButtonEntityId: preheatButtonEntityId || null,
        hvacEntityId: hvacEntityId || null,
      };
    }
  }

  // 3. Fallback plain preheat button entity (no target temperature support).
  if (preheatButtonEntityId && hass?.states?.[preheatButtonEntityId]) {
    return {
      canPreheat: true,
      supportsTemperature: false,
      mode: "button",
      minTemp: 16,
      maxTemp: 26,
      step: 0.5,
      defaultTemp: 21,
      unit: tempUnit,
      platformDomain: "button",
      serviceName: "press",
      deviceId: resolvedDeviceId,
      targetMode: "target_entity",
      tempFieldName: null,
      climateEntityId: null,
      preheatButtonEntityId,
      hvacEntityId: hvacEntityId || null,
    };
  }

  return {
    canPreheat: false,
    supportsTemperature: false,
    mode: "none",
    minTemp: 16,
    maxTemp: 26,
    step: 0.5,
    defaultTemp: 21,
    unit: tempUnit,
    platformDomain: null,
    serviceName: null,
    deviceId: resolvedDeviceId,
    targetMode: null,
    tempFieldName: null,
    climateEntityId: null,
    preheatButtonEntityId: null,
    hvacEntityId: hvacEntityId || null,
  };
}

/**
 * Executes vehicle preheating using resolved capabilities and an optional target temperature.
 */
export async function executeVehiclePreheat(
  hass,
  capabilities,
  { temperature = null, vehicleKey = "" } = {}
) {
  if (!hass || !capabilities?.canPreheat) {
    return false;
  }

  const snappedTemp =
    temperature !== null && temperature !== undefined && capabilities.supportsTemperature
      ? clampAndSnapTemperature(
          temperature,
          capabilities.minTemp,
          capabilities.maxTemp,
          capabilities.step
        )
      : null;

  if (capabilities.mode === "climate" && capabilities.climateEntityId) {
    const currentState = String(hass.states?.[capabilities.climateEntityId]?.state || "").toLowerCase();
    if (currentState === "off" || !currentState) {
      await hass.callService("climate", "turn_on", {
        entity_id: capabilities.climateEntityId,
      });
    }
    if (snappedTemp !== null) {
      await hass.callService("climate", "set_temperature", {
        entity_id: capabilities.climateEntityId,
        temperature: snappedTemp,
      });
    }
    if (vehicleKey && snappedTemp !== null) {
      writeSavedVehiclePreheatTemp(vehicleKey, snappedTemp);
    }
    return true;
  }

  if (capabilities.mode === "platform_service" && capabilities.platformDomain && capabilities.serviceName) {
    const resolvedTemp = snappedTemp ?? capabilities.defaultTemp;
    const tempField = capabilities.tempFieldName || "temperature";
    if (snappedTemp === null && capabilities.preheatButtonEntityId && hass.states?.[capabilities.preheatButtonEntityId]) {
      await hass.callService("button", "press", {
        entity_id: capabilities.preheatButtonEntityId,
      });
    } else if (capabilities.targetMode === "field_vehicle" && capabilities.deviceId) {
      await hass.callService(capabilities.platformDomain, capabilities.serviceName, {
        vehicle: capabilities.deviceId,
        [tempField]: resolvedTemp,
      });
    } else if (capabilities.targetMode === "field_device_id" && capabilities.deviceId) {
      await hass.callService(capabilities.platformDomain, capabilities.serviceName, {
        device_id: capabilities.deviceId,
        [tempField]: resolvedTemp,
      });
    } else if (capabilities.targetMode === "target_device" && capabilities.deviceId) {
      await hass.callService(
        capabilities.platformDomain,
        capabilities.serviceName,
        { [tempField]: resolvedTemp },
        { device_id: capabilities.deviceId }
      );
    } else if (capabilities.targetMode === "target_entity") {
      const targetEntity = capabilities.preheatButtonEntityId || capabilities.hvacEntityId;
      await hass.callService(
        capabilities.platformDomain,
        capabilities.serviceName,
        { [tempField]: resolvedTemp },
        targetEntity ? { entity_id: targetEntity } : undefined
      );
    } else {
      return false;
    }

    if (vehicleKey) {
      recordVehiclePreheatTriggered(vehicleKey);
      if (snappedTemp !== null) {
        writeSavedVehiclePreheatTemp(vehicleKey, snappedTemp);
      }
    }
    return true;
  }

  if (capabilities.mode === "button" && capabilities.preheatButtonEntityId) {
    await hass.callService("button", "press", {
      entity_id: capabilities.preheatButtonEntityId,
    });
    if (vehicleKey) {
      recordVehiclePreheatTriggered(vehicleKey);
    }
    return true;
  }

  return false;
}

export function isVehiclePreheatActive({
  climateStateObj = null,
  hvacStateObj = null,
  preheatButtonStateObj = null,
  lastTriggeredMs = 0,
  cooldownMinutes = 15,
  nowMs = Date.now(),
} = {}) {
  const climateState = String(climateStateObj?.state || "").trim().toLowerCase();
  if (climateState && !["off", "unavailable", "unknown"].includes(climateState)) {
    return true;
  }

  const hvacState = String(hvacStateObj?.state || "").trim().toLowerCase();
  if (hvacState === "on" || hvacState === "active" || hvacState === "running") {
    return true;
  }

  const buttonRaw = String(preheatButtonStateObj?.state || "").trim();
  const parsedButtonMs =
    buttonRaw && buttonRaw !== "unknown" && buttonRaw !== "unavailable"
      ? Date.parse(buttonRaw)
      : NaN;
  const triggerMs = Math.max(
    Number.isFinite(parsedButtonMs) ? parsedButtonMs : 0,
    Number.isFinite(Number(lastTriggeredMs)) ? Number(lastTriggeredMs) : 0
  );
  const cooldownMs = Math.max(0, Number(cooldownMinutes) || 0) * 60 * 1000;
  if (triggerMs <= 0 || cooldownMs <= 0) {
    return false;
  }

  const elapsedMs = nowMs - triggerMs;
  if (elapsedMs < 0 || elapsedMs > cooldownMs) {
    return false;
  }

  if (hvacState === "off" || hvacState === "idle" || hvacState === "stopped") {
    const hvacChangedRaw = hvacStateObj?.last_changed || hvacStateObj?.last_updated;
    const hvacChangedMs = hvacChangedRaw ? Date.parse(hvacChangedRaw) : NaN;
    if (Number.isFinite(hvacChangedMs) && hvacChangedMs > triggerMs) {
      return false;
    }
  }

  return true;
}

/**
 * Returns true when at least one visible resident (`person.*`) is at home or in the same
 * defined zone as the vehicle. When no visible `person.*` entities exist in the installation,
 * returns `true` so generic installations without person tracking remain unaffected.
 *
 * @param {Object|null} hass - Home Assistant state object.
 * @param {string} [vehicleLocationState="home"] - Vehicle tracker state (e.g. `"home"`).
 * @param {Set<string>} [excludedSet] - Optional excluded entity IDs.
 * @returns {boolean} True when a resident is home or near the vehicle.
 */
export function isAnyResidentHomeOrNearVehicle(
  hass,
  vehicleLocationState = "home",
  excludedSet = null
) {
  const states = hass?.states;
  if (!states || typeof states !== "object") {
    return true;
  }

  const normalizedVehicleZone = String(vehicleLocationState || "").trim().toLowerCase();
  const isVehicleInNamedZone =
    Boolean(normalizedVehicleZone) && !NON_ZONE_TRACKER_STATES.has(normalizedVehicleZone);

  let visiblePersonCount = 0;
  for (const [entityId, stateObject] of Object.entries(states)) {
    if (!entityId.startsWith("person.") || !stateObject) {
      continue;
    }
    if (excludedSet && excludedSet.has(entityId)) {
      continue;
    }
    const entityEntry = hass.entities?.[entityId];
    if (
      entityEntry &&
      (entityEntry.hidden === true ||
        entityEntry.hidden_by != null ||
        entityEntry.disabled_by != null)
    ) {
      continue;
    }
    const personState = String(stateObject.state || "").trim().toLowerCase();
    if (!personState || personState === "unknown" || personState === "unavailable") {
      continue;
    }
    visiblePersonCount += 1;
    if (personState === "home" || (isVehicleInNamedZone && personState === normalizedVehicleZone)) {
      return true;
    }
  }

  return visiblePersonCount === 0;
}
