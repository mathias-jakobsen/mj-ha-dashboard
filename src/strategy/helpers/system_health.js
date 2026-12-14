/**
 * Shared system health filter configuration and vehicle-unavailable matching helpers.
 *
 * Keeps build-time strategy summaries and all live runtime cards (MJ System health,
 * MJ Nav tile, MJ Navbar, MJ Quick launcher, and MJ Devices) 100% consistent when
 * ignoring transient or conditional unavailable entities on vehicle devices.
 */

export const DEFAULT_UNAVAILABLE_MIN_MINUTES = 15;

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
