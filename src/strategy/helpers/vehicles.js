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
    chargeLimitMin: null,
    chargeLimitMax: null,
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
      domain === "binary_sensor" &&
      !slots.plug &&
      (deviceClass === "plug" || searchText.includes("plug") || searchText.includes("charge_cable"))
    ) {
      slots.plug = entityId;
      continue;
    }

    if (
      !slots.charging &&
      ((domain === "binary_sensor" &&
        (deviceClass === "battery_charging" || searchText.includes("charging"))) ||
        (domain === "sensor" && lowerId.endsWith("_charging")))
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
        if (
          !slots.chargeLimitMin &&
          (searchText.includes("minimum_charge") ||
            searchText.includes("min_charge") ||
            searchText.includes("minimum charge") ||
            searchText.includes("charge_min"))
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
            searchText.includes("charge_target"))
        ) {
          slots.chargeLimitMax = entityId;
        }
      } else {
        slots.otherControls.push(entityId);
      }
      continue;
    }

    if (domain === "switch") {
      if (searchText.includes("charge")) {
        slots.chargingSwitches.push(entityId);
      } else if (
        searchText.includes("defrost") ||
        searchText.includes("climate") ||
        searchText.includes("heater") ||
        searchText.includes("hvac")
      ) {
        slots.climateControls.push(entityId);
      } else if (searchText.includes("sentry") || searchText.includes("valet")) {
        slots.securityLocks.push(entityId);
      } else {
        slots.otherControls.push(entityId);
      }
      continue;
    }

    if (domain === "select") {
      if (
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

    // Allow diagnostic vehicle entities (location, battery, telemetry) and config charge-limit numbers
    // (e.g. Renault minimum_charge_level / target_charge_level) while strictly excluding hidden/disabled entities.
    const isChargeConfigNumber =
      entityId.startsWith("number.") && /(charge|limit|target|soc)/i.test(entityId);
    if (
      !isEntityHidden(hass, entityId, options, {
        allowDiagnostic: true,
        allowConfig: isChargeConfigNumber,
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
