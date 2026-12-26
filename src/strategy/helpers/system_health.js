/**
 * Shared system health filter configuration, unavailable cooldown, expected-unavailable,
 * and unavailable-only exclusion helpers.
 *
 * Keeps build-time strategy summaries and all live runtime cards (MJ System health,
 * MJ Nav tile, MJ Navbar, MJ Quick launcher, and MJ Devices) 100% consistent when
 * evaluating unavailable entities.
 */

import { KNOWN_ENERGY_PRICE_PLATFORMS, hasPriceSeriesAttributes } from "./energy.js";

export const DEFAULT_UNAVAILABLE_MIN_MINUTES = 15;
export const DEFAULT_IGNORE_UNAVAILABLE_LABEL = "ignore_unavailable";

const TOMORROW_PRICE_TOKEN_RE =
  /(?:^|[\s_.-])(tomorrow|next[\s_-]?day|i[\s_-]?morgen|imorgen|morgendag\w*|morgenens)(?:$|[\s_.-])/i;

function resolveRootDeviceIdFromMap(devices, startDeviceId) {
  if (!startDeviceId || !devices) {
    return null;
  }
  const visited = new Set();
  let currentId = startDeviceId;
  let lastValidId = startDeviceId;
  let depth = 0;
  while (currentId && !visited.has(currentId) && depth < 6) {
    visited.add(currentId);
    const deviceEntry = devices[currentId];
    if (!deviceEntry) {
      break;
    }
    lastValidId = deviceEntry.id || currentId;
    currentId = deviceEntry.parent_device_id || null;
    depth += 1;
  }
  return lastValidId;
}

/**
 * Resolves the configured unavailable cooldown duration in milliseconds.
 *
 * @param {Object} [config={}] - Card, route, or strategy system configuration.
 * @returns {number} Cooldown duration in milliseconds (0 disables cooldown).
 */
export function resolveUnavailableMinMs(config = {}) {
  const rawMinutes = config?.unavailable_min_minutes;
  if (rawMinutes === undefined || rawMinutes === null || rawMinutes === "") {
    return DEFAULT_UNAVAILABLE_MIN_MINUTES * 60 * 1000;
  }
  const parsedMinutes = Number(rawMinutes);
  if (!Number.isFinite(parsedMinutes) || parsedMinutes <= 0) {
    return 0;
  }
  return Math.round(parsedMinutes * 60 * 1000);
}

/**
 * Evaluates whether an unavailable entity has exceeded the configured cooldown window.
 *
 * @param {Object|null} stateObject - Home Assistant state object for the entity.
 * @param {number} minUnavailableMs - Required unavailable duration in ms (0 means immediate).
 * @param {number} [nowMs=Date.now()] - Current epoch timestamp in ms.
 * @returns {{ isEligible: boolean, expiresAtMs: number|null }} Eligibility and next expiry timestamp.
 */
export function evaluateUnavailableCooldown(stateObject, minUnavailableMs, nowMs = Date.now()) {
  if (!minUnavailableMs || minUnavailableMs <= 0) {
    return { isEligible: true, expiresAtMs: null };
  }

  const rawChanged = stateObject?.last_changed;
  if (!rawChanged) {
    return { isEligible: true, expiresAtMs: null };
  }

  const changedMs = Date.parse(rawChanged);
  if (Number.isNaN(changedMs)) {
    return { isEligible: true, expiresAtMs: null };
  }

  const expiresAtMs = changedMs + minUnavailableMs;
  if (nowMs >= expiresAtMs) {
    return { isEligible: true, expiresAtMs: null };
  }

  return { isEligible: false, expiresAtMs };
}

/**
 * Builds the standardized system health filter configuration passed to live cards.
 *
 * @param {Object} options - Merged strategy options.
 * @param {Object|null} [vehicleDiscovery=null] - Optional result from discoverVehicles().
 * @returns {Object} Standardized filter configuration for live system health cards.
 */
export function buildSystemHealthFilterConfig(options, vehicleDiscovery = null) {
  const vehicleOptions = options?.vehicles || {};
  const vehicleItems = Array.isArray(vehicleOptions.items) ? vehicleOptions.items : [];

  const vehicleDeviceIds = new Set();
  const vehicleDeviceNames = new Set();
  const vehicleEntities = new Set();

  if (vehicleDiscovery?.vehicleDeviceIdSet) {
    for (const deviceId of vehicleDiscovery.vehicleDeviceIdSet) {
      if (typeof deviceId === "string" && deviceId.trim()) {
        vehicleDeviceIds.add(deviceId.trim());
      }
    }
  }

  for (const vehicleItem of vehicleItems) {
    if (typeof vehicleItem?.device_id === "string" && vehicleItem.device_id.trim()) {
      vehicleDeviceIds.add(vehicleItem.device_id.trim());
    }
    if (typeof vehicleItem?.device_name === "string" && vehicleItem.device_name.trim()) {
      vehicleDeviceNames.add(vehicleItem.device_name.trim());
    }
    for (const overrideEntityId of Object.values(vehicleItem?.entities || {})) {
      if (typeof overrideEntityId === "string" && overrideEntityId.includes(".")) {
        vehicleEntities.add(overrideEntityId);
      }
    }
  }

  const rawVehicleLabel = vehicleOptions.label;
  const resolvedVehicleLabel =
    rawVehicleLabel === null || rawVehicleLabel === ""
      ? ""
      : String(rawVehicleLabel || "vehicle").trim();

  const rawIgnoreUnavailableLabel = options?.system?.ignore_unavailable_label;
  const resolvedIgnoreUnavailableLabel =
    rawIgnoreUnavailableLabel === null || rawIgnoreUnavailableLabel === ""
      ? ""
      : String(rawIgnoreUnavailableLabel || DEFAULT_IGNORE_UNAVAILABLE_LABEL).trim();

  const rawUnavailableMinutes = options?.system?.unavailable_min_minutes;
  const resolvedUnavailableMinutes =
    rawUnavailableMinutes === undefined || rawUnavailableMinutes === null || rawUnavailableMinutes === ""
      ? DEFAULT_UNAVAILABLE_MIN_MINUTES
      : Math.max(0, Number(rawUnavailableMinutes) || 0);

  return {
    low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
    show_updates: options?.system?.show_updates !== false,
    show_unavailable: options?.system?.show_unavailable !== false,
    unavailable_min_minutes: resolvedUnavailableMinutes,
    ignore_vehicle_unavailable: options?.system?.ignore_vehicle_unavailable !== false,
    ignore_expected_unavailable: options?.system?.ignore_expected_unavailable !== false,
    ignore_unavailable_label: resolvedIgnoreUnavailableLabel,
    unavailable_excluded_entities: options?.system?.unavailable_excluded_entities || [],
    unavailable_excluded_devices: options?.system?.unavailable_excluded_devices || [],
    unavailable_excluded_labels: options?.system?.unavailable_excluded_labels || [],
    vehicle_label: resolvedVehicleLabel,
    vehicle_device_ids: Array.from(vehicleDeviceIds),
    vehicle_device_names: Array.from(vehicleDeviceNames),
    vehicle_entities: Array.from(vehicleEntities),
    excluded_entities: options?.exclusions?.entities || [],
    excluded_devices: options?.exclusions?.devices || [],
    excluded_areas: options?.exclusions?.areas || [],
    excluded_labels: options?.exclusions?.labels || [],
  };
}

/**
 * Extracts only the unavailable-filtering subset of config for MJ Devices card instances.
 *
 * @param {Object} options - Merged strategy options.
 * @param {Object|null} [vehicleDiscovery=null] - Optional result from discoverVehicles().
 * @returns {Object} Unavailable filter properties for custom:mj-devices-card.
 */
export function buildDeviceCardUnavailableConfig(options, vehicleDiscovery = null) {
  const fullConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  return {
    unavailable_min_minutes: fullConfig.unavailable_min_minutes,
    ignore_vehicle_unavailable: fullConfig.ignore_vehicle_unavailable,
    ignore_expected_unavailable: fullConfig.ignore_expected_unavailable,
    ignore_unavailable_label: fullConfig.ignore_unavailable_label,
    unavailable_excluded_entities: fullConfig.unavailable_excluded_entities,
    unavailable_excluded_devices: fullConfig.unavailable_excluded_devices,
    unavailable_excluded_labels: fullConfig.unavailable_excluded_labels,
    vehicle_label: fullConfig.vehicle_label,
    vehicle_device_ids: fullConfig.vehicle_device_ids,
    vehicle_device_names: fullConfig.vehicle_device_names,
    vehicle_entities: fullConfig.vehicle_entities,
  };
}

/**
 * Precomputes fast lookup sets for matching vehicle entities and device chains.
 *
 * @param {Object} [config={}] - Card or route filter configuration.
 * @returns {Object} Precomputed vehicle matcher object.
 */
export function createVehicleUnavailableMatcher(config = {}) {
  const shouldIgnoreVehicleUnavailable = config?.ignore_vehicle_unavailable !== false;
  const rawVehicleLabel =
    config?.vehicle_label !== undefined ? config.vehicle_label : "vehicle";
  const normalizedVehicleLabel = String(rawVehicleLabel || "").trim().toLowerCase();

  const vehicleDeviceIds = new Set(
    (Array.isArray(config?.vehicle_device_ids) ? config.vehicle_device_ids : [])
      .map((deviceId) => String(deviceId || "").trim())
      .filter(Boolean)
  );
  const vehicleDeviceNames = new Set(
    (Array.isArray(config?.vehicle_device_names) ? config.vehicle_device_names : [])
      .map((deviceName) => String(deviceName || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const vehicleEntities = new Set(
    (Array.isArray(config?.vehicle_entities) ? config.vehicle_entities : [])
      .map((entityId) => String(entityId || "").trim())
      .filter(Boolean)
  );

  return {
    shouldIgnoreVehicleUnavailable,
    normalizedVehicleLabel,
    vehicleDeviceIds,
    vehicleDeviceNames,
    vehicleEntities,
  };
}

/**
 * Returns true if any device in the parent_device_id chain belongs to a discovered vehicle.
 *
 * @param {Array<Object>} deviceChain - Device and ancestor entries from hass.devices.
 * @param {Object} matcher - Precomputed matcher from createVehicleUnavailableMatcher().
 * @returns {boolean} True when the device chain matches a vehicle and filtering is enabled.
 */
export function isVehicleDeviceChain(deviceChain, matcher) {
  if (!matcher?.shouldIgnoreVehicleUnavailable || !Array.isArray(deviceChain)) {
    return false;
  }

  for (const deviceEntry of deviceChain) {
    if (!deviceEntry) {
      continue;
    }
    if (deviceEntry.id && matcher.vehicleDeviceIds.has(deviceEntry.id)) {
      return true;
    }
    if (matcher.vehicleDeviceNames.size > 0) {
      const rawName = String(deviceEntry.name || "").trim().toLowerCase();
      const userName = String(deviceEntry.name_by_user || "").trim().toLowerCase();
      if (
        (rawName && matcher.vehicleDeviceNames.has(rawName)) ||
        (userName && matcher.vehicleDeviceNames.has(userName))
      ) {
        return true;
      }
    }
    if (matcher.normalizedVehicleLabel && Array.isArray(deviceEntry.labels)) {
      for (const labelId of deviceEntry.labels) {
        if (String(labelId || "").trim().toLowerCase() === matcher.normalizedVehicleLabel) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Returns true if an unavailable entity should be ignored because it belongs to a vehicle.
 *
 * @param {string} entityId - Entity ID being evaluated.
 * @param {Object|null} entityEntry - Registry entry from hass.entities.
 * @param {Array<Object>} deviceChain - Device and ancestor entries from hass.devices.
 * @param {Object} matcher - Precomputed matcher from createVehicleUnavailableMatcher().
 * @returns {boolean} True when unavailable state on this entity should be ignored.
 */
export function isVehicleEntityForUnavailable(entityId, entityEntry, deviceChain, matcher) {
  if (!matcher?.shouldIgnoreVehicleUnavailable) {
    return false;
  }

  if (entityId && matcher.vehicleEntities.has(entityId)) {
    return true;
  }

  if (matcher.normalizedVehicleLabel && Array.isArray(entityEntry?.labels)) {
    for (const labelId of entityEntry.labels) {
      if (String(labelId || "").trim().toLowerCase() === matcher.normalizedVehicleLabel) {
        return true;
      }
    }
  }

  return isVehicleDeviceChain(deviceChain, matcher);
}

/**
 * Precomputes the full unavailable-suppression context (vehicles, tomorrow energy prices,
 * and unavailable-only entity/device/label exclusions) once per scan.
 *
 * @param {Object|null} hass - Home Assistant state object.
 * @param {Object} [config={}] - Card, route, or strategy filter configuration.
 * @returns {Object} Precomputed unavailable filter context.
 */
export function createUnavailableFilterContext(hass, config = {}) {
  const vehicleMatcher = createVehicleUnavailableMatcher(config);
  const shouldIgnoreExpectedUnavailable = config?.ignore_expected_unavailable !== false;

  const unavailableExcludedEntities = new Set(
    (Array.isArray(config?.unavailable_excluded_entities)
      ? config.unavailable_excluded_entities
      : []
    )
      .map((entityId) => String(entityId || "").trim())
      .filter(Boolean)
  );

  const unavailableExcludedDevices = new Set(
    (Array.isArray(config?.unavailable_excluded_devices)
      ? config.unavailable_excluded_devices
      : []
    )
      .map((deviceId) => String(deviceId || "").trim())
      .filter(Boolean)
  );

  const unavailableExcludedLabels = new Set(
    (Array.isArray(config?.unavailable_excluded_labels) ? config.unavailable_excluded_labels : [])
      .map((labelId) => String(labelId || "").trim().toLowerCase())
      .filter(Boolean)
  );

  const rawIgnoreLabel =
    config?.ignore_unavailable_label !== undefined
      ? config.ignore_unavailable_label
      : DEFAULT_IGNORE_UNAVAILABLE_LABEL;
  const normalizedIgnoreLabel = String(rawIgnoreLabel || "").trim().toLowerCase();
  if (normalizedIgnoreLabel) {
    unavailableExcludedLabels.add(normalizedIgnoreLabel);
  }

  // Discover electricity price root device IDs dynamically so tomorrow-price sensors
  // from any spot-price integration are recognized generically.
  const energyPriceRootDeviceIds = new Set();
  if (shouldIgnoreExpectedUnavailable && hass?.states) {
    const entities = hass.entities || {};
    const devices = hass.devices || {};
    for (const [candidateId, candidateState] of Object.entries(hass.states)) {
      if (!candidateId.startsWith("sensor.")) {
        continue;
      }
      const candidateEntry = entities[candidateId];
      const deviceId = candidateEntry?.device_id;
      if (!deviceId) {
        continue;
      }
      const platformLower = String(candidateEntry?.platform || "").toLowerCase();
      if (
        KNOWN_ENERGY_PRICE_PLATFORMS.has(platformLower) ||
        hasPriceSeriesAttributes(candidateState)
      ) {
        const rootDeviceId = resolveRootDeviceIdFromMap(devices, deviceId);
        if (rootDeviceId) {
          energyPriceRootDeviceIds.add(rootDeviceId);
        }
      }
    }
  }

  return {
    vehicleMatcher,
    shouldIgnoreExpectedUnavailable,
    unavailableExcludedEntities,
    unavailableExcludedDevices,
    unavailableExcludedLabels,
    energyPriceRootDeviceIds,
  };
}

/**
 * Checks whether an entity is a tomorrow/next-day electricity price sensor whose
 * unavailable state before daily spot-price publication (~13:00 CET) is expected.
 *
 * @param {string} entityId - Entity ID.
 * @param {Object|null} entityEntry - Registry entry from hass.entities.
 * @param {Object|null} stateObject - State object from hass.states.
 * @param {Array<Object>} deviceChain - Device and ancestor entries.
 * @param {Object} context - Precomputed context from createUnavailableFilterContext().
 * @returns {boolean} True when the entity is an expected-unavailable tomorrow price sensor.
 */
function isExpectedUnavailableTomorrowPriceSensor(
  entityId,
  entityEntry,
  stateObject,
  deviceChain,
  context
) {
  if (!context?.shouldIgnoreExpectedUnavailable) {
    return false;
  }
  if (!entityId || (!entityId.startsWith("sensor.") && !entityId.startsWith("binary_sensor."))) {
    return false;
  }

  const attributes = stateObject?.attributes || {};
  const translationKey = String(entityEntry?.translation_key || "");
  const friendlyName = String(attributes.friendly_name || "");
  const semanticText = `${translationKey} ${entityId} ${friendlyName}`;
  if (!TOMORROW_PRICE_TOKEN_RE.test(semanticText)) {
    return false;
  }

  const platformLower = String(entityEntry?.platform || "").toLowerCase();
  if (KNOWN_ENERGY_PRICE_PLATFORMS.has(platformLower)) {
    return true;
  }

  if (
    context.energyPriceRootDeviceIds.size > 0 &&
    Array.isArray(deviceChain) &&
    deviceChain.some((deviceEntry) => deviceEntry?.id && context.energyPriceRootDeviceIds.has(deviceEntry.id))
  ) {
    return true;
  }

  const unitLower = String(attributes.unit_of_measurement || "").toLowerCase();
  if (unitLower.includes("/kwh") || unitLower.includes("/mwh")) {
    return true;
  }

  return false;
}

/**
 * Returns true if an unavailable entity should be ignored across System health views
 * (unavailable-only exclusions, vehicle entities, or expected tomorrow-price sensors).
 *
 * @param {string} entityId - Entity ID being evaluated.
 * @param {Object|null} entityEntry - Registry entry from hass.entities.
 * @param {Object|null} stateObject - State object from hass.states.
 * @param {Array<Object>} deviceChain - Device and ancestor entries from hass.devices.
 * @param {Object} context - Precomputed context from createUnavailableFilterContext().
 * @returns {boolean} True when this entity's unavailable state should be suppressed.
 */
export function shouldIgnoreUnavailableEntity(
  entityId,
  entityEntry,
  stateObject,
  deviceChain,
  context
) {
  if (!context) {
    return false;
  }

  if (entityId && context.unavailableExcludedEntities.has(entityId)) {
    return true;
  }

  if (
    context.unavailableExcludedDevices.size > 0 &&
    Array.isArray(deviceChain) &&
    deviceChain.some((deviceEntry) => deviceEntry?.id && context.unavailableExcludedDevices.has(deviceEntry.id))
  ) {
    return true;
  }

  if (context.unavailableExcludedLabels.size > 0) {
    const allLabels = [
      ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
      ...(Array.isArray(deviceChain)
        ? deviceChain.flatMap((deviceEntry) =>
            Array.isArray(deviceEntry?.labels) ? deviceEntry.labels : []
          )
        : []),
    ];
    for (const labelId of allLabels) {
      if (context.unavailableExcludedLabels.has(String(labelId || "").trim().toLowerCase())) {
        return true;
      }
    }
  }

  if (isVehicleEntityForUnavailable(entityId, entityEntry, deviceChain, context.vehicleMatcher)) {
    return true;
  }

  return isExpectedUnavailableTomorrowPriceSensor(
    entityId,
    entityEntry,
    stateObject,
    deviceChain,
    context
  );
}

/**
 * Counts unavailable entities grouped by device_id so a single offline device exposing
 * multiple entities counts as 1 unavailable item (matching Needs attention device grouping),
 * while standalone entities without a device_id each count as 1.
 *
 * @param {Object|null} hass - Home Assistant state object.
 * @param {Array<string>} entityIds - Eligible unavailable entity IDs.
 * @returns {number} Device-grouped unavailable count.
 */
export function countGroupedUnavailableItems(hass, entityIds) {
  const seenDeviceIds = new Set();
  let count = 0;
  for (const entityId of entityIds || []) {
    if (!entityId) {
      continue;
    }
    const deviceId = hass?.entities?.[entityId]?.device_id;
    if (deviceId) {
      if (!seenDeviceIds.has(deviceId)) {
        seenDeviceIds.add(deviceId);
        count += 1;
      }
    } else {
      count += 1;
    }
  }
  return count;
}
