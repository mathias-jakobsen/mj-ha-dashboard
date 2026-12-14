/**
 * Home Assistant registry discovery, visibility filtering, area/floor grouping, and sorting helpers.
 */

import { discoverEnergyPriceSetup } from "./energy.js";
import {
  buildSystemHealthFilterConfig,
  createUnavailableFilterContext,
  evaluateUnavailableCooldown,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "./system_health.js";
import { resolveUserDefaultWeatherEntity } from "./weather.js";

const ALERT_BINARY_DEVICE_CLASSES = new Set([
  "door",
  "window",
  "garage_door",
  "opening",
  "moisture",
  "smoke",
  "gas",
  "carbon_monoxide",
  "tamper",
  "problem",
]);

const SAFETY_MOTION_DEVICE_CLASSES = new Set([
  "motion",
  "occupancy",
  "presence",
  "moisture",
  "smoke",
  "gas",
  "carbon_monoxide",
  "tamper",
  "vibration",
  "sound",
  "problem",
]);

const DOOR_WINDOW_DEVICE_CLASSES = new Set([
  "door",
  "window",
  "garage_door",
  "opening",
]);

/**
 * Normalizes a string or array into a lowercase Set for fast lookups.
 *
 * @param {Array<string>} values - Input string array.
 * @returns {Set<string>} Set of normalized strings.
 */
function toLookupSet(values) {
  if (!Array.isArray(values)) {
    return new Set();
  }
  return new Set(values.map((value) => String(value)));
}

/**
 * Safely returns the domain prefix of an entity ID.
 *
 * @param {string} entityId - Home Assistant entity ID.
 * @returns {string} Domain name (e.g. "light").
 */
export function getEntityDomain(entityId) {
  return String(entityId || "").split(".")[0];
}

/**
 * Returns the frontend entity registry entry for an entity ID.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {Object|null} Registry entry or null.
 */
export function getEntityRegistryEntry(hass, entityId) {
  return hass?.entities?.[entityId] || null;
}

/**
 * Returns the frontend device registry entry for a device ID.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} deviceId - Device ID.
 * @returns {Object|null} Device entry or null.
 */
export function getDeviceRegistryEntry(hass, deviceId) {
  return deviceId ? hass?.devices?.[deviceId] || null : null;
}

/**
 * Walks a device and its parent_device_id chain (HA 2026.9+ sub-devices / child devices).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null} deviceId - Starting device ID.
 * @returns {Array<Object>} Device chain from child to root parent.
 */
export function getDeviceHierarchyChain(hass, deviceId) {
  const chain = [];
  const seen = new Set();
  let currentId = deviceId || null;
  let depth = 0;
  while (currentId && !seen.has(currentId) && depth < 6) {
    seen.add(currentId);
    const entry = getDeviceRegistryEntry(hass, currentId);
    if (!entry) {
      break;
    }
    chain.push(entry);
    currentId = entry.parent_device_id || null;
    depth += 1;
  }
  return chain;
}

/**
 * Resolves the effective area_id of a device, inheriting from parent_device_id when unset.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null} deviceId - Device ID.
 * @returns {string|null} Area ID or null.
 */
export function resolveDeviceAreaId(hass, deviceId) {
  for (const deviceEntry of getDeviceHierarchyChain(hass, deviceId)) {
    if (deviceEntry.area_id) {
      return deviceEntry.area_id;
    }
  }
  return null;
}

/**
 * Returns true if the device or any ancestor in its parent_device_id chain is disabled.
 */
export function isDeviceDisabled(hass, deviceId) {
  return getDeviceHierarchyChain(hass, deviceId).some((entry) => entry.disabled_by != null);
}

/**
 * Returns true if entityEntry belongs directly to deviceId or any of its child sub-devices.
 */
export function isEntityOnDeviceTree(hass, entityEntry, targetDeviceId) {
  const entityDeviceId = entityEntry?.device_id;
  if (!entityDeviceId || !targetDeviceId) {
    return false;
  }
  if (entityDeviceId === targetDeviceId) {
    return true;
  }
  return getDeviceHierarchyChain(hass, entityDeviceId).some((entry) => entry.id === targetDeviceId);
}

/**
 * Returns true if the device or any ancestor in its parent_device_id chain is in excludedDevices.
 */
export function isDeviceExcluded(hass, deviceId, excludedDevices) {
  if (!excludedDevices || excludedDevices.size === 0 || !deviceId) {
    return false;
  }
  if (excludedDevices.has(deviceId)) {
    return true;
  }
  return getDeviceHierarchyChain(hass, deviceId).some((entry) => excludedDevices.has(entry.id));
}

/**
 * Collects all labels attached to a device and its parent_device_id ancestors.
 */
export function getDeviceInheritedLabels(hass, deviceId) {
  const labels = [];
  for (const deviceEntry of getDeviceHierarchyChain(hass, deviceId)) {
    if (Array.isArray(deviceEntry.labels)) {
      labels.push(...deviceEntry.labels);
    }
  }
  return labels;
}

/**
 * Resolves the area_id of an entity (entity area -> device area -> parent_device_id area).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {string|null} Area ID or null.
 */
export function resolveEntityAreaId(hass, entityId) {
  const entityEntry = getEntityRegistryEntry(hass, entityId);
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  return resolveDeviceAreaId(hass, entityEntry?.device_id);
}

/**
 * Collects all labels attached to an entity, optionally including device (and parent_device_id) and area labels.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @param {boolean} [includeInherited=false] - Whether to include device and area labels.
 * @returns {Set<string>} Set of label IDs.
 */
export function getEntityLabels(hass, entityId, includeInherited = false) {
  const labelSet = new Set();
  const entityEntry = getEntityRegistryEntry(hass, entityId);

  if (Array.isArray(entityEntry?.labels)) {
    entityEntry.labels.forEach((labelId) => labelSet.add(labelId));
  }

  if (includeInherited) {
    for (const labelId of getDeviceInheritedLabels(hass, entityEntry?.device_id)) {
      labelSet.add(labelId);
    }

    const areaId = resolveEntityAreaId(hass, entityId);
    const areaEntry = areaId ? hass?.areas?.[areaId] : null;
    if (Array.isArray(areaEntry?.labels)) {
      areaEntry.labels.forEach((labelId) => labelSet.add(labelId));
    }
  }

  return labelSet;
}

/**
 * Resolves a human-friendly display name for an entity.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {string} Friendly name or entity ID fallback.
 */
export function getEntityFriendlyName(hass, entityId) {
  return hass?.states?.[entityId]?.attributes?.friendly_name || entityId;
}

/**
 * Resolves a human-friendly display name for a device.
 *
 * @param {Object} deviceEntry - Home Assistant device registry object.
 * @returns {string} User name, default name, or fallback ID.
 */
export function getDeviceDisplayName(deviceEntry) {
  return deviceEntry?.name_by_user || deviceEntry?.name || deviceEntry?.id || "Device";
}

const ROOM_GRAPH_SENSOR_DEVICE_CLASSES = new Set([
  "temperature",
  "humidity",
  "illuminance",
  "power",
  "energy",
  "carbon_dioxide",
  "pm25",
  "aqi",
]);

const ROOM_STATUS_BINARY_DEVICE_CLASSES = new Set([
  "motion",
  "occupancy",
  "presence",
  "door",
  "window",
  "garage_door",
  "opening",
  "moisture",
  "smoke",
  "carbon_monoxide",
  "gas",
  "tamper",
]);

/**
 * Checks whether a sensor is a key environmental/energy sensor suitable for a room trend-graph tile.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {boolean} True when entity should render with a footer trend-graph tile.
 */
export function isRoomGraphSensor(hass, entityId) {
  if (getEntityDomain(entityId) !== "sensor") {
    return false;
  }
  const deviceClass = hass?.states?.[entityId]?.attributes?.device_class;
  return ROOM_GRAPH_SENSOR_DEVICE_CLASSES.has(deviceClass);
}

/**
 * Checks whether a binary_sensor is a human-relevant room status sensor (motion, door, window, safety).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {boolean} True when binary_sensor belongs on the room overview.
 */
export function isRoomStatusBinarySensor(hass, entityId) {
  if (getEntityDomain(entityId) !== "binary_sensor") {
    return false;
  }
  const deviceClass = hass?.states?.[entityId]?.attributes?.device_class;
  return ROOM_STATUS_BINARY_DEVICE_CLASSES.has(deviceClass);
}

/**
 * Resolves a diagnostic connectivity or node_status entity attached to a device, if any.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} deviceId - Target Home Assistant device ID.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {string|null} Connectivity/status entity ID or null.
 */
export function resolveDeviceStatusEntity(hass, deviceId, options = {}) {
  if (!deviceId || !hass?.entities || !hass?.states) {
    return null;
  }

  for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
    if (!isEntityOnDeviceTree(hass, entityEntry, deviceId)) {
      continue;
    }
    if (
      isEntityHidden(hass, entityId, options, {
        allowDiagnostic: true,
        ignoreAreaExclusions: true,
      })
    ) {
      continue;
    }

    const domain = getEntityDomain(entityId);
    const deviceClass = hass.states[entityId]?.attributes?.device_class;
    const lowerId = entityId.toLowerCase();

    if (
      (domain === "binary_sensor" &&
        (deviceClass === "connectivity" || lowerId.endsWith("_online"))) ||
      (domain === "sensor" && lowerId.endsWith("_node_status"))
    ) {
      return entityId;
    }
  }

  return null;
}

/**
 * Picks a meaningful MDI icon for a device based on its visible entities.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} deviceId - Device ID.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {string} Material Design Icon string.
 */
export function resolveDeviceIcon(hass, deviceId, options = {}) {
  const domainIconPriority = [
    ["light", "mdi:lightbulb-outline"],
    ["climate", "mdi:thermostat"],
    ["cover", "mdi:blinds-horizontal"],
    ["fan", "mdi:air-purifier"],
    ["media_player", "mdi:speaker"],
    ["camera", "mdi:cctv"],
    ["lock", "mdi:lock-outline"],
    ["siren", "mdi:bullhorn-outline"],
    ["switch", "mdi:toggle-switch-outline"],
    ["binary_sensor", "mdi:motion-sensor"],
    ["sensor", "mdi:gauge"],
    ["button", "mdi:gesture-tap-button"],
    ["update", "mdi:package-up"],
  ];

  const deviceDomains = new Set();
  for (const [entityId, entityEntry] of Object.entries(hass?.entities || {})) {
    if (!isEntityOnDeviceTree(hass, entityEntry, deviceId)) {
      continue;
    }
    if (
      isEntityHidden(hass, entityId, options, {
        allowDiagnostic: true,
        allowConfig: true,
        ignoreAreaExclusions: true,
      })
    ) {
      continue;
    }
    deviceDomains.add(getEntityDomain(entityId));
  }

  for (const [domain, icon] of domainIconPriority) {
    if (deviceDomains.has(domain)) {
      return icon;
    }
  }

  return "mdi:devices";
}

/**
 * Collects the most informative non-hidden entities belonging to a device for compact device tiles.
 * Excludes entity IDs already shown as inline badges on the device heading to prevent duplication.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} deviceId - Target device ID.
 * @param {Object} [options={}] - Merged strategy options.
 * @param {Object} [selectionOptions={}] - Optional excludeEntityIds Set and maxCount.
 * @returns {Array<string>} Prioritized entity IDs for compact tiles.
 */
export function getDeviceKeyEntities(hass, deviceId, options = {}, selectionOptions = {}) {
  const { excludeEntityIds = new Set(), maxCount = 4 } = selectionOptions;
  if (!deviceId || !hass?.entities || !hass?.states) {
    return [];
  }

  const domainWeight = {
    light: 1,
    climate: 2,
    cover: 3,
    fan: 4,
    media_player: 5,
    camera: 6,
    lock: 7,
    siren: 8,
    switch: 9,
    binary_sensor: 10,
    sensor: 11,
    select: 12,
    number: 13,
    button: 14,
    update: 15,
  };

  const candidates = [];
  for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
    if (!isEntityOnDeviceTree(hass, entityEntry, deviceId) || excludeEntityIds.has(entityId)) {
      continue;
    }
    if (
      isEntityHidden(hass, entityId, options, {
        allowDiagnostic: true,
        allowConfig: true,
        ignoreAreaExclusions: true,
      })
    ) {
      continue;
    }

    const domain = getEntityDomain(entityId);
    const deviceClass = hass.states[entityId]?.attributes?.device_class;
    // Skip redundant low-battery binary sensor when numeric battery badge is already shown.
    if (domain === "binary_sensor" && deviceClass === "battery" && excludeEntityIds.size > 0) {
      continue;
    }

    const categoryPenalty =
      entityEntry?.entity_category === "diagnostic"
        ? 20
        : entityEntry?.entity_category === "config"
          ? 25
          : 0;
    const score = (domainWeight[domain] ?? 30) + categoryPenalty;

    candidates.push({ entityId, score });
  }

  return candidates
    .sort((itemA, itemB) => {
      if (itemA.score !== itemB.score) {
        return itemA.score - itemB.score;
      }
      return getEntityFriendlyName(hass, itemA.entityId).localeCompare(
        getEntityFriendlyName(hass, itemB.entityId)
      );
    })
    .slice(0, maxCount)
    .map((item) => item.entityId);
}

/**
 * Resolves the primary battery sensor (or binary_sensor fallback) attached to a device, if any.
 * Diagnostic battery entities are allowed while hidden/disabled entities remain excluded.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} deviceId - Target Home Assistant device ID.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {string|null} Battery entity ID or null when device has no battery entity.
 */
export function resolveDeviceBatteryEntity(hass, deviceId, options = {}) {
  if (!deviceId || !hass?.entities || !hass?.states) {
    return null;
  }

  let binaryBatteryFallback = null;

  for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
    if (!isEntityOnDeviceTree(hass, entityEntry, deviceId)) {
      continue;
    }
    if (
      isEntityHidden(hass, entityId, options, {
        allowDiagnostic: true,
        ignoreAreaExclusions: true,
      })
    ) {
      continue;
    }

    const domain = getEntityDomain(entityId);
    const deviceClass = hass.states[entityId]?.attributes?.device_class;
    if (deviceClass !== "battery") {
      continue;
    }

    if (domain === "sensor") {
      return entityId;
    }
    if (domain === "binary_sensor" && !binaryBatteryFallback) {
      binaryBatteryFallback = entityId;
    }
  }

  return binaryBatteryFallback;
}

/**
 * Checks whether an entity should be hidden or excluded from a given view context.
 * Strictly hides hidden and disabled entities everywhere; excludes diagnostic/config unless allowDiagnostic is true.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @param {Object} options - Merged strategy options.
 * @param {Object} [filterOptions={}] - Contextual filter flags.
 * @returns {boolean} True when entity must be excluded.
 */
export function isEntityHidden(hass, entityId, options, filterOptions = {}) {
  const {
    allowDiagnostic = false,
    allowConfig = false,
    excludedVehicleEntitySet = null,
    ignoreAreaExclusions = false,
  } = filterOptions;

  if (!entityId || !hass?.states?.[entityId]) {
    return true;
  }

  const entityEntry = getEntityRegistryEntry(hass, entityId);

  // Strictly respect Home Assistant hidden and disabled flags everywhere (including parent_device_id).
  if (entityEntry?.hidden === true || entityEntry?.hidden_by != null) {
    return true;
  }
  if (entityEntry?.disabled_by != null || isDeviceDisabled(hass, entityEntry?.device_id)) {
    return true;
  }

  // Respect entity_category filtering.
  const entityCategory = entityEntry?.entity_category;
  if (entityCategory === "diagnostic" && !allowDiagnostic) {
    return true;
  }
  if (entityCategory === "config" && !allowConfig) {
    return true;
  }

  // Exclude vehicle entities from house domain views when requested.
  if (excludedVehicleEntitySet && excludedVehicleEntitySet.has(entityId)) {
    return true;
  }

  // Respect user exclusions from YAML options.
  const exclusions = options?.exclusions || {};
  const excludedEntities = toLookupSet(exclusions.entities);
  if (excludedEntities.has(entityId)) {
    return true;
  }

  const excludedDevices = toLookupSet(exclusions.devices);
  if (isDeviceExcluded(hass, entityEntry?.device_id, excludedDevices)) {
    return true;
  }

  if (!ignoreAreaExclusions) {
    const areaId = resolveEntityAreaId(hass, entityId);
    const excludedAreas = toLookupSet(exclusions.areas);
    if (areaId && excludedAreas.has(areaId)) {
      return true;
    }

    const floorId = areaId ? hass?.areas?.[areaId]?.floor_id : null;
    const excludedFloors = toLookupSet(exclusions.floors);
    if (floorId && excludedFloors.has(floorId)) {
      return true;
    }
  }

  const excludedLabels = toLookupSet(exclusions.labels);
  if (excludedLabels.size > 0) {
    const entityLabels = getEntityLabels(hass, entityId, true);
    for (const labelId of excludedLabels) {
      if (entityLabels.has(labelId)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Resolves a meaningful MDI floor icon from floor.icon or its numeric level when unset.
 *
 * @param {Object} floorEntry - Home Assistant floor registry object.
 * @returns {string} Material Design Icon string.
 */
export function resolveFloorIcon(floorEntry) {
  if (floorEntry?.icon) {
    return floorEntry.icon;
  }

  const level = floorEntry?.level;
  if (level === null || level === undefined) {
    return "mdi:home-floor-a";
  }

  const numericLevel = Number(level);
  if (Number.isNaN(numericLevel)) {
    return "mdi:home-floor-a";
  }
  if (numericLevel === -1) {
    return "mdi:home-floor-negative-1";
  }
  if (numericLevel < -1) {
    return "mdi:home-floor-b";
  }
  if (numericLevel >= 0 && numericLevel <= 3) {
    return `mdi:home-floor-${numericLevel}`;
  }
  return "mdi:home-floor-a";
}

/**
 * Returns floors preserving Home Assistant's exact configured registry order,
 * applying options.rooms.floor_order only when explicitly provided.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {Array<Object>} Ordered floor objects.
 */
export function getFloors(hass, options) {
  const excludedFloors = toLookupSet(options?.exclusions?.floors);
  const customOrder = Array.isArray(options?.rooms?.floor_order) ? options.rooms.floor_order : [];

  const floors = Object.values(hass?.floors || {}).filter(
    (floorEntry) => floorEntry && !excludedFloors.has(floorEntry.floor_id)
  );

  if (customOrder.length === 0) {
    return floors;
  }

  return [...floors].sort((floorA, floorB) => {
    const customIndexA = customOrder.indexOf(floorA.floor_id);
    const customIndexB = customOrder.indexOf(floorB.floor_id);
    if (customIndexA === -1 && customIndexB === -1) return 0;
    if (customIndexA === -1) return 1;
    if (customIndexB === -1) return -1;
    return customIndexA - customIndexB;
  });
}

/**
 * Returns visible non-excluded areas preserving Home Assistant's exact configured registry order.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {Array<Object>} Ordered area objects.
 */
export function getAreas(hass, options) {
  const excludedAreas = toLookupSet(options?.exclusions?.areas);
  const excludedFloors = toLookupSet(options?.exclusions?.floors);
  const excludedLabels = toLookupSet(options?.exclusions?.labels);

  return Object.values(hass?.areas || {}).filter((areaEntry) => {
    if (!areaEntry || excludedAreas.has(areaEntry.area_id)) {
      return false;
    }
    if (areaEntry.floor_id && excludedFloors.has(areaEntry.floor_id)) {
      return false;
    }
    if (excludedLabels.size > 0 && Array.isArray(areaEntry.labels)) {
      if (areaEntry.labels.some((labelId) => excludedLabels.has(labelId))) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Groups an entity list hierarchically by Home Assistant's Floor -> Area registry order,
 * with clean fallbacks for areas without a floor and entities without an area.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} entityIds - Entity IDs to group.
 * @param {Object} options - Merged strategy options.
 * @returns {{ floorSections: Array<{ floor: Object, areaGroups: Array<{ area: Object, entities: Array<string> }> }>, unassignedAreaGroups: Array<{ area: Object, entities: Array<string> }>, unassignedEntities: Array<string> }}
 */
export function groupEntitiesByFloorAndArea(hass, entityIds, options) {
  const { floorGroups, unassignedAreas } = getAreasByFloor(hass, options);
  const validAreaIds = new Set();
  for (const floorGroup of floorGroups) {
    for (const areaEntry of floorGroup.areas) {
      validAreaIds.add(areaEntry.area_id);
    }
  }
  for (const areaEntry of unassignedAreas) {
    validAreaIds.add(areaEntry.area_id);
  }

  const entitiesByAreaId = new Map();
  const unassignedEntities = [];

  for (const entityId of entityIds) {
    const areaId = resolveEntityAreaId(hass, entityId);
    if (areaId && validAreaIds.has(areaId)) {
      if (!entitiesByAreaId.has(areaId)) {
        entitiesByAreaId.set(areaId, []);
      }
      entitiesByAreaId.get(areaId).push(entityId);
    } else {
      unassignedEntities.push(entityId);
    }
  }

  const floorSections = floorGroups
    .map((floorGroup) => ({
      floor: floorGroup.floor,
      areaGroups: floorGroup.areas
        .map((areaEntry) => ({
          area: areaEntry,
          entities: entitiesByAreaId.get(areaEntry.area_id) || [],
        }))
        .filter((areaGroup) => areaGroup.entities.length > 0),
    }))
    .filter((floorSection) => floorSection.areaGroups.length > 0);

  const unassignedAreaGroups = unassignedAreas
    .map((areaEntry) => ({
      area: areaEntry,
      entities: entitiesByAreaId.get(areaEntry.area_id) || [],
    }))
    .filter((areaGroup) => areaGroup.entities.length > 0);

  return { floorSections, unassignedAreaGroups, unassignedEntities };
}

/**
 * Groups visible areas by floor, collecting areas without a floor into unassignedAreas as a fallback.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {{ floorGroups: Array<{ floor: Object, areas: Array<Object> }>, unassignedAreas: Array<Object> }}
 */
export function getAreasByFloor(hass, options) {
  const floors = getFloors(hass, options);
  const areas = getAreas(hass, options);
  const floorIdSet = new Set(floors.map((floorEntry) => floorEntry.floor_id));

  const floorGroups = floors
    .map((floorEntry) => ({
      floor: floorEntry,
      areas: areas.filter((areaEntry) => areaEntry.floor_id === floorEntry.floor_id),
    }))
    .filter((group) => group.areas.length > 0);

  const unassignedAreas = areas.filter(
    (areaEntry) => !areaEntry.floor_id || !floorIdSet.has(areaEntry.floor_id)
  );

  return { floorGroups, unassignedAreas };
}

/**
 * Returns visible entity IDs belonging to a specific domain, sorted alphabetically by friendly name.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} domain - Target entity domain.
 * @param {Object} options - Merged strategy options.
 * @param {Object} [filterOptions={}] - Additional filter flags.
 * @returns {Array<string>} Sorted entity IDs.
 */
export function getEntitiesByDomain(hass, domain, options, filterOptions = {}) {
  return Object.keys(hass?.states || {})
    .filter(
      (entityId) =>
        getEntityDomain(entityId) === domain &&
        !isEntityHidden(hass, entityId, options, filterOptions)
    )
    .sort((entityIdA, entityIdB) =>
      getEntityFriendlyName(hass, entityIdA).localeCompare(getEntityFriendlyName(hass, entityIdB))
    );
}

/**
 * Returns all visible entities assigned to a specific area (directly or via parent device).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} areaId - Target area ID.
 * @param {Object} options - Merged strategy options.
 * @param {Object} [filterOptions={}] - Additional filter flags.
 * @returns {Array<string>} Sorted entity IDs.
 */
export function getAreaEntities(hass, areaId, options, filterOptions = {}) {
  return Object.keys(hass?.states || {})
    .filter(
      (entityId) =>
        resolveEntityAreaId(hass, entityId) === areaId &&
        !isEntityHidden(hass, entityId, options, filterOptions)
    )
    .sort((entityIdA, entityIdB) =>
      getEntityFriendlyName(hass, entityIdA).localeCompare(getEntityFriendlyName(hass, entityIdB))
    );
}

/**
 * Returns active (non-disabled, non-excluded) devices assigned to a given area.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} areaId - Target area ID (or null for unassigned devices).
 * @param {Object} options - Merged strategy options.
 * @returns {Array<Object>} Sorted device entries.
 */
function isCollapsedChildDevice(hass, deviceEntry) {
  if (!deviceEntry?.parent_device_id) {
    return false;
  }
  const parentAreaId = resolveDeviceAreaId(hass, deviceEntry.parent_device_id);
  return !deviceEntry.area_id || deviceEntry.area_id === parentAreaId;
}

export function getDevicesByArea(hass, areaId, options) {
  const excludedDevices = toLookupSet(options?.exclusions?.devices);
  const excludedLabels = toLookupSet(options?.exclusions?.labels);

  return Object.values(hass?.devices || {})
    .filter((deviceEntry) => {
      if (!deviceEntry || isDeviceDisabled(hass, deviceEntry.id)) {
        return false;
      }
      if (isCollapsedChildDevice(hass, deviceEntry)) {
        return false;
      }
      if (isDeviceExcluded(hass, deviceEntry.id, excludedDevices)) {
        return false;
      }
      if (excludedLabels.size > 0) {
        const labels = getDeviceInheritedLabels(hass, deviceEntry.id);
        if (labels.some((labelId) => excludedLabels.has(labelId))) {
          return false;
        }
      }
      const deviceAreaId = resolveDeviceAreaId(hass, deviceEntry.id);
      return deviceAreaId === areaId;
    })
    .sort((deviceA, deviceB) =>
      getDeviceDisplayName(deviceA).localeCompare(getDeviceDisplayName(deviceB))
    );
}

/**
 * Returns all active non-excluded devices across Home Assistant.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {Array<Object>} Sorted device entries.
 */
export function getAllActiveDevices(hass, options) {
  const excludedDevices = toLookupSet(options?.exclusions?.devices);
  const excludedLabels = toLookupSet(options?.exclusions?.labels);
  const excludedAreas = toLookupSet(options?.exclusions?.areas);
  const excludedFloors = toLookupSet(options?.exclusions?.floors);

  return Object.values(hass?.devices || {})
    .filter((deviceEntry) => {
      if (!deviceEntry || isDeviceDisabled(hass, deviceEntry.id)) {
        return false;
      }
      if (isCollapsedChildDevice(hass, deviceEntry)) {
        return false;
      }
      if (isDeviceExcluded(hass, deviceEntry.id, excludedDevices)) {
        return false;
      }
      if (excludedAreas.size > 0 || excludedFloors.size > 0) {
        const deviceAreaId = resolveDeviceAreaId(hass, deviceEntry.id);
        if (deviceAreaId) {
          if (excludedAreas.has(deviceAreaId)) {
            return false;
          }
          const areaFloorId = hass?.areas?.[deviceAreaId]?.floor_id;
          if (areaFloorId && excludedFloors.has(areaFloorId)) {
            return false;
          }
        }
      }
      if (excludedLabels.size > 0) {
        const labels = getDeviceInheritedLabels(hass, deviceEntry.id);
        if (labels.some((labelId) => excludedLabels.has(labelId))) {
          return false;
        }
      }
      return true;
    })
    .sort((deviceA, deviceB) =>
      getDeviceDisplayName(deviceA).localeCompare(getDeviceDisplayName(deviceB))
    );
}

/**
 * Sorts light entities using configured priority_labels (e.g. main_lights -> accent_lights -> other -> night_lights).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} lightEntityIds - Light entity IDs to sort.
 * @param {Array<string>} [priorityLabels=[]] - Ordered list of label IDs.
 * @returns {Array<string>} Sorted light entity IDs.
 */
export function sortLightEntitiesByPriority(hass, lightEntityIds, priorityLabels = []) {
  const normalizedPriority = Array.isArray(priorityLabels) ? priorityLabels : [];
  const defaultRank = normalizedPriority.length;

  const getRank = (entityId) => {
    const labelSet = getEntityLabels(hass, entityId, false);
    for (let labelIndex = 0; labelIndex < normalizedPriority.length; labelIndex += 1) {
      if (labelSet.has(normalizedPriority[labelIndex])) {
        return labelIndex;
      }
    }
    return defaultRank;
  };

  return [...lightEntityIds].sort((entityIdA, entityIdB) => {
    const rankDifference = getRank(entityIdA) - getRank(entityIdB);
    if (rankDifference !== 0) {
      return rankDifference;
    }
    return getEntityFriendlyName(hass, entityIdA).localeCompare(
      getEntityFriendlyName(hass, entityIdB)
    );
  });
}

/**
 * Resolves the primary weather entity for the active user
 * (user's dynamic weather if available, otherwise configured Home weather or first static weather).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {string|null} Weather entity ID or null.
 */
export function resolveWeatherEntity(hass, options) {
  const resolved = resolveUserDefaultWeatherEntity(hass, options);
  if (resolved) {
    return resolved;
  }
  const configuredWeather = options?.weather?.entity;
  if (configuredWeather && hass?.states?.[configuredWeather]) {
    return configuredWeather;
  }
  const discoveredWeatherEntities = getEntitiesByDomain(hass, "weather", options);
  return discoveredWeatherEntities[0] || null;
}

/**
 * Returns visible person.* entities.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {Array<string>} Person entity IDs.
 */
export function getPersonEntities(hass, options) {
  return getEntitiesByDomain(hass, "person", options);
}

/**
 * Returns visible house light entities, excluding configured master all_lights_entity and vehicle lights.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {Array<string>} House light entity IDs.
 */
export function getHouseLightEntities(hass, options, excludedVehicleEntitySet = null) {
  const masterLightEntity = options?.lighting?.all_lights_entity || null;
  const lightEntities = getEntitiesByDomain(hass, "light", options, {
    excludedVehicleEntitySet,
  }).filter((entityId) => entityId !== masterLightEntity);

  return sortLightEntitiesByPriority(hass, lightEntities, options?.lighting?.priority_labels);
}

/**
 * Returns visible house media_player entities (excluding vehicle media players).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {Array<string>} House media_player entity IDs.
 */
export function getHouseMediaEntities(hass, options, excludedVehicleEntitySet = null) {
  return getEntitiesByDomain(hass, "media_player", options, {
    excludedVehicleEntitySet,
  });
}

/**
 * Returns house binary_sensor entities that represent doors, windows, or safety alerts.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {Array<string>} Alert binary_sensor entity IDs.
 */
export function getHouseAlertEntities(hass, options, excludedVehicleEntitySet = null) {
  return getEntitiesByDomain(hass, "binary_sensor", options, {
    excludedVehicleEntitySet,
  }).filter((entityId) => {
    const deviceClass = hass?.states?.[entityId]?.attributes?.device_class;
    return ALERT_BINARY_DEVICE_CLASSES.has(deviceClass);
  });
}

/**
 * Returns house door and window binary_sensor entities.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {Array<string>} Door/window binary_sensor entity IDs.
 */
export function getHouseDoorWindowEntities(hass, options, excludedVehicleEntitySet = null) {
  return getEntitiesByDomain(hass, "binary_sensor", options, {
    excludedVehicleEntitySet,
  }).filter((entityId) => {
    const deviceClass = hass?.states?.[entityId]?.attributes?.device_class;
    return DOOR_WINDOW_DEVICE_CLASSES.has(deviceClass);
  });
}

/**
 * Returns house safety and motion binary_sensor entities.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {Array<string>} Safety/motion binary_sensor entity IDs.
 */
export function getHouseSafetyMotionEntities(hass, options, excludedVehicleEntitySet = null) {
  return getEntitiesByDomain(hass, "binary_sensor", options, {
    excludedVehicleEntitySet,
  }).filter((entityId) => {
    const deviceClass = hass?.states?.[entityId]?.attributes?.device_class;
    return SAFETY_MOTION_DEVICE_CLASSES.has(deviceClass);
  });
}

/**
 * Collects system maintenance entities (diagnostic allowed, hidden/disabled strictly excluded).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @returns {{ batteryEntities: Array<string>, lowBatteryEntities: Array<string>, pendingUpdateEntities: Array<string>, allUpdateEntities: Array<string>, unavailableEntities: Array<string> }}
 */
export function getSystemMaintenanceCollections(hass, options, vehicleDiscovery = null) {
  const lowBatteryThreshold = Number(options?.system?.low_battery_threshold ?? 20);
  const healthFilterConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const unavailableContext = createUnavailableFilterContext(hass, healthFilterConfig);
  const minUnavailableMs = resolveUnavailableMinMs(healthFilterConfig);
  const nowMs = Date.now();
  const allStateIds = Object.keys(hass?.states || {});

  const batteryEntities = [];
  const lowBatteryEntities = [];
  const allUpdateEntities = [];
  const pendingUpdateEntities = [];
  const unavailableEntities = [];

  for (const entityId of allStateIds) {
    if (isEntityHidden(hass, entityId, options, { allowDiagnostic: true })) {
      continue;
    }

    const domain = getEntityDomain(entityId);
    const stateObject = hass.states[entityId];
    const currentState = stateObject?.state;
    const deviceClass = stateObject?.attributes?.device_class;

    if (currentState === "unavailable") {
      const entityEntry = hass?.entities?.[entityId] || null;
      const deviceChain = getDeviceHierarchyChain(hass, entityEntry?.device_id);
      if (
        !shouldIgnoreUnavailableEntity(
          entityId,
          entityEntry,
          stateObject,
          deviceChain,
          unavailableContext
        ) &&
        evaluateUnavailableCooldown(stateObject, minUnavailableMs, nowMs).isEligible
      ) {
        unavailableEntities.push(entityId);
      }
    }

    if (domain === "sensor" && deviceClass === "battery") {
      batteryEntities.push(entityId);
      const trimmedState = String(currentState ?? "").trim();
      const numericBattery = trimmedState !== "" ? Number(trimmedState) : Number.NaN;
      if (!Number.isNaN(numericBattery) && numericBattery <= lowBatteryThreshold) {
        lowBatteryEntities.push(entityId);
      }
    }

    if (domain === "binary_sensor" && deviceClass === "battery") {
      batteryEntities.push(entityId);
      if (currentState === "on") {
        lowBatteryEntities.push(entityId);
      }
    }

    if (domain === "update") {
      allUpdateEntities.push(entityId);
      if (currentState === "on") {
        pendingUpdateEntities.push(entityId);
      }
    }
  }

  const sortByName = (list) =>
    list.sort((entityIdA, entityIdB) =>
      getEntityFriendlyName(hass, entityIdA).localeCompare(getEntityFriendlyName(hass, entityIdB))
    );

  return {
    batteryEntities: sortByName(batteryEntities),
    lowBatteryEntities: sortByName(lowBatteryEntities),
    allUpdateEntities: sortByName(allUpdateEntities),
    pendingUpdateEntities: sortByName(pendingUpdateEntities),
    unavailableEntities: sortByName(unavailableEntities),
  };
}

const ENERGY_SENSOR_DEVICE_CLASSES = new Set([
  "power",
  "energy",
  "apparent_power",
  "reactive_power",
  "current",
  "voltage",
]);

/**
 * Returns visible non-diagnostic house power/energy sensor entity IDs (excluding vehicles).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {Array<string>} Power and energy sensor entity IDs.
 */
export function getHouseEnergySensors(hass, options, excludedVehicleEntitySet = null) {
  return getEntitiesByDomain(hass, "sensor", options, {
    excludedVehicleEntitySet,
  }).filter((entityId) => {
    const deviceClass = hass?.states?.[entityId]?.attributes?.device_class;
    return ENERGY_SENSOR_DEVICE_CLASSES.has(deviceClass);
  });
}

/**
 * Determines whether the Energy navigation route should be shown:
 * true when an explicit energy price entity exists OR when visible house power/energy sensors exist.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Set<string>} [excludedVehicleEntitySet=null] - Vehicle entity IDs to exclude.
 * @returns {boolean} True when Energy view has content to display.
 */
export function hasEnergyView(hass, options, excludedVehicleEntitySet = null) {
  const energySetup = discoverEnergyPriceSetup(hass, options);
  if (energySetup.priceEntity) {
    return true;
  }
  return getHouseEnergySensors(hass, options, excludedVehicleEntitySet).length > 0;
}
