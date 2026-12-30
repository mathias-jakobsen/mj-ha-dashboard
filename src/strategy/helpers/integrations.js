/**
 * Generic, optional custom-integration discovery and ecosystem contract helpers.
 *
 * All custom integrations remain 100% optional:
 * - Auto-discovered from Home Assistant registries (`platform`, `translation_key`,
 *   `entity_category`, `device_id`) and standardized state attributes.
 * - Can be opted out via YAML (`options.integrations.<domain>: false`) or live UI
 *   toggles persisted in `dashboard_prefs_sync.js` (`integrations_overrides`).
 * - Admin-gated settings visibility (`options.integrations.settings_visibility`) keeps
 *   the everyday interface calm for non-technical household members.
 */

import { readEffectiveCardPref, writeEffectiveCardPref } from "../../cards/shared/dashboard_prefs_sync.js";

export const INTEGRATIONS_PREF_KEY = "integrations_overrides";

/**
 * Reads live UI integration enable/disable overrides from synced dashboard preferences.
 *
 * @returns {Record<string, boolean>} Map of domain -> enabled override.
 */
export function readIntegrationUiOverrides() {
  const raw = readEffectiveCardPref(INTEGRATIONS_PREF_KEY, {});
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}

/**
 * Persists a UI enable/disable toggle for a custom integration domain.
 *
 * @param {string} domain - Integration domain (e.g. "dynamic_areas").
 * @param {boolean|null} enabled - Explicit true/false override, or null to reset to auto.
 * @param {Object|null} [hass=null] - Home Assistant instance for user-data sync.
 */
export function setIntegrationUiOverride(domain, enabled, hass = null) {
  if (!domain) {
    return;
  }
  const current = { ...readIntegrationUiOverrides() };
  if (enabled === null || enabled === undefined) {
    delete current[domain];
  } else {
    current[domain] = Boolean(enabled);
  }
  writeEffectiveCardPref(INTEGRATIONS_PREF_KEY, current, { hass });
}

/**
 * Returns true if a custom integration domain is allowed to enhance the dashboard.
 * YAML `false` strictly disables; otherwise synced UI toggle applies; defaults to auto (true).
 *
 * @param {string} domain - Integration domain.
 * @param {Object} [options={}] - Strategy options.
 * @returns {boolean} True when enabled.
 */
export function isIntegrationEnabled(domain, options = {}) {
  const yamlSetting = options?.integrations?.[domain];
  if (yamlSetting === false || yamlSetting === "disabled" || yamlSetting === "off") {
    return false;
  }
  const uiOverrides = readIntegrationUiOverrides();
  if (Object.prototype.hasOwnProperty.call(uiOverrides, domain)) {
    return Boolean(uiOverrides[domain]);
  }
  return true;
}

/**
 * Returns true when the current Home Assistant user is allowed to see CONFIG settings popups
 * and the unified Integrations & settings view.
 *
 * Default policy: `"admin"` (admins only, keeping everyday surfaces calm for parents/guests).
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} [options={}] - Strategy options or card config.
 * @returns {boolean} True when settings UI should be visible.
 */
export function canViewIntegrationSettings(hass, options = {}) {
  const visibility = String(
    options?.integrations?.settings_visibility ??
      options?.settings_visibility ??
      "admin"
  )
    .trim()
    .toLowerCase();

  if (visibility === "hidden" || visibility === "none" || visibility === "false") {
    return false;
  }
  if (visibility === "all" || visibility === "everyone") {
    return true;
  }
  // Default: "admin"
  if (!hass?.user) {
    return false;
  }
  return Boolean(hass.user.is_admin);
}

/**
 * Returns true if entityId is a Dynamic Areas synthetic smart light group.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string} entityId - Light entity ID.
 * @returns {boolean}
 */
export function isDynamicAreasLightGroup(hass, entityId) {
  if (!entityId || !String(entityId).startsWith("light.")) {
    return false;
  }
  const regEntry = hass?.entities?.[entityId];
  if (regEntry?.platform === "dynamic_areas") {
    return true;
  }
  return Boolean(hass?.states?.[entityId]?.attributes?.is_dynamic_areas_group);
}

/**
 * Returns true when entityId is a roll-up Dynamic Areas aggregate sensor
 * (house, floor, or zone) rather than a single-area aggregate.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string} entityId - Sensor entity ID.
 * @returns {boolean}
 */
export function isRollupDynamicAreasAggregate(hass, entityId) {
  if (!entityId || !String(entityId).startsWith("sensor.")) {
    return false;
  }
  const regEntry = hass?.entities?.[entityId];
  const attrs = hass?.states?.[entityId]?.attributes;
  const isDynamicAreas =
    regEntry?.platform === "dynamic_areas" || Boolean(attrs?.is_dynamic_areas_aggregate);
  if (!isDynamicAreas) {
    return false;
  }
  const scopeType = String(attrs?.scope_type || "").toLowerCase();
  if (scopeType && scopeType !== "area") {
    return true;
  }
  const devModel = regEntry?.device_id
    ? String(hass?.devices?.[regEntry.device_id]?.model || "").toLowerCase()
    : "";
  return devModel === "house" || devModel === "floor" || devModel === "zone";
}

/**
 * Resolves the effective Home Assistant area_id for a sensor, including Dynamic Areas
 * single-area aggregate sensors (which intentionally omit device area_id to avoid HA 2026.12
 * duplicate area name prefixes and expose `scope_type: "area"` + `scope_id` instead).
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string} entityId - Entity ID.
 * @returns {string|null}
 */
export function resolveSensorEffectiveAreaId(hass, entityId) {
  if (!hass || !entityId) {
    return null;
  }
  const regEntry = hass.entities?.[entityId];
  if (regEntry?.area_id) {
    return regEntry.area_id;
  }
  let currentDeviceId = regEntry?.device_id || null;
  const visited = new Set();
  while (currentDeviceId && !visited.has(currentDeviceId) && visited.size < 6) {
    visited.add(currentDeviceId);
    const device = hass.devices?.[currentDeviceId];
    if (!device) {
      break;
    }
    if (device.area_id) {
      return device.area_id;
    }
    currentDeviceId = device.parent_device_id || null;
  }
  const attrs = hass.states?.[entityId]?.attributes;
  const isDynamicAreas =
    regEntry?.platform === "dynamic_areas" ||
    Boolean(attrs?.is_dynamic_areas_aggregate) ||
    Boolean(attrs?.is_dynamic_areas_group);
  if (isDynamicAreas && attrs?.scope_type === "area" && attrs?.scope_id) {
    return String(attrs.scope_id);
  }
  return null;
}

/**
 * Returns metadata when a sensor entity is an aggregate sensor (works generically for both
 * Dynamic Areas aggregates and Home Assistant Core min_max / group sensors).
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string} entityId - Sensor entity ID.
 * @returns {Object|null} Aggregate descriptor or null.
 */
export function getAggregateSensorInfo(hass, entityId) {
  const idStr = String(entityId || "");
  const isSensor = idStr.startsWith("sensor.");
  const isBinarySensor = idStr.startsWith("binary_sensor.");
  if (!isSensor && !isBinarySensor) {
    return null;
  }
  const domainPrefix = isSensor ? "sensor." : "binary_sensor.";
  const stateObj = hass?.states?.[entityId];
  const attrs = stateObj?.attributes;
  if (!attrs) {
    return null;
  }
  const rawSources = attrs.entity_id;
  const sourceEntityIds = Array.isArray(rawSources)
    ? rawSources.filter(
        (id) =>
          typeof id === "string" &&
          id.startsWith(domainPrefix) &&
          id !== entityId
      )
    : [];

  const regEntry = hass?.entities?.[entityId];
  const isDynamicAreas =
    regEntry?.platform === "dynamic_areas" || Boolean(attrs.is_dynamic_areas_aggregate);
  const isCoreAggregate = regEntry?.platform === "min_max" || regEntry?.platform === "group";

  if (!isDynamicAreas && !isCoreAggregate && sourceEntityIds.length === 0) {
    return null;
  }
  if (sourceEntityIds.length === 0) {
    return null;
  }

  return {
    entityId,
    sourceEntityIds,
    isDynamicAreas,
    method: attrs.aggregation_method || (isCoreAggregate ? "aggregate" : null),
    minValue: attrs.min_value ?? null,
    maxValue: attrs.max_value ?? null,
    sourceCount: Number.isFinite(Number(attrs.source_count))
      ? Number(attrs.source_count)
      : sourceEntityIds.length,
    scopeType: attrs.scope_type || null,
    scopeId: attrs.scope_id || null,
    deviceClass: attrs.device_class || null,
  };
}

/**
 * Collapses underlying source sensors visually behind their aggregate sensor without hiding
 * any entity in Home Assistant's entity registry.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Array<string>} sensorEntityIds - Candidate sensor entity IDs.
 * @param {{ collapsed?: boolean }} [opts={}] - Collapse behavior flag.
 * @returns {{ visibleEntityIds: Array<string>, aggregateInfoById: Map<string, Object>, collapsedSourceIds: Set<string> }}
 */
export function collapseAggregateSensors(hass, sensorEntityIds, { collapsed = true } = {}) {
  const aggregateInfoById = new Map();
  const collapsedSourceIds = new Set();

  if (!Array.isArray(sensorEntityIds) || sensorEntityIds.length === 0) {
    return { visibleEntityIds: [], aggregateInfoById, collapsedSourceIds };
  }

  const candidateSet = new Set(sensorEntityIds);
  for (const entityId of sensorEntityIds) {
    const info = getAggregateSensorInfo(hass, entityId);
    if (!info) {
      continue;
    }
    // Only collapse when at least one source exists (even if single-source aggregate is present)
    aggregateInfoById.set(entityId, info);
    if (collapsed) {
      for (const sourceId of info.sourceEntityIds) {
        if (candidateSet.has(sourceId)) {
          collapsedSourceIds.add(sourceId);
        }
      }
    }
  }

  const visibleEntityIds = collapsed
    ? sensorEntityIds.filter((entityId) => !collapsedSourceIds.has(entityId))
    : [...sensorEntityIds];

  return { visibleEntityIds, aggregateInfoById, collapsedSourceIds };
}

const PLATFORM_REGISTRY_INDEX_CACHE = new WeakMap();
const DYNAMIC_AREAS_BUNDLE_CACHE = new WeakMap();

function getPlatformRegistryIndex(entitiesMap) {
  if (!entitiesMap || typeof entitiesMap !== "object") {
    return null;
  }
  const entityCount = Object.keys(entitiesMap).length;
  const cached = PLATFORM_REGISTRY_INDEX_CACHE.get(entitiesMap);
  if (cached && cached.entityCount === entityCount) {
    return cached.indexByPlatform;
  }
  const indexByPlatform = new Map();
  for (const [entityId, regEntry] of Object.entries(entitiesMap)) {
    const platformName = regEntry?.platform;
    if (!platformName) {
      continue;
    }
    if (regEntry.disabled_by != null || regEntry.hidden === true || regEntry.hidden_by != null) {
      continue;
    }
    let bucket = indexByPlatform.get(platformName);
    if (!bucket) {
      bucket = [];
      indexByPlatform.set(platformName, bucket);
    }
    bucket.push({ entityId, regEntry });
  }
  PLATFORM_REGISTRY_INDEX_CACHE.set(entitiesMap, { entityCount, indexByPlatform });
  return indexByPlatform;
}

function getActiveRegistryEntriesForPlatform(hass, platformName) {
  const entitiesMap = hass?.entities;
  const statesMap = hass?.states;
  if (!entitiesMap || !statesMap) {
    return [];
  }
  const indexByPlatform = getPlatformRegistryIndex(entitiesMap);
  const candidates = indexByPlatform?.get(platformName);
  if (!candidates || candidates.length === 0) {
    return [];
  }
  const results = [];
  for (const candidate of candidates) {
    const stateObj = statesMap[candidate.entityId];
    if (stateObj) {
      results.push({ entityId: candidate.entityId, regEntry: candidate.regEntry, stateObj });
    }
  }
  return results;
}

/**
 * Discovers Dynamic Areas scopes (house, floors, zones, areas), smart light groups,
 * aggregate sensors, occupancy/dark binary sensors, everyday switches, and CONFIG entities.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} [options={}] - Strategy options.
 * @returns {Object} Structured Dynamic Areas bundle.
 */
export function discoverDynamicAreas(hass, options = {}) {
  const enabled = isIntegrationEnabled("dynamic_areas", options);
  const rawEntries = getActiveRegistryEntriesForPlatform(hass, "dynamic_areas");
  const detected = rawEntries.length > 0;

  const entitiesMap = hass?.entities;
  const cacheSubKey = `${enabled ? 1 : 0}:${rawEntries.length}`;
  if (entitiesMap && typeof entitiesMap === "object") {
    const entityCache = DYNAMIC_AREAS_BUNDLE_CACHE.get(entitiesMap);
    const cached = entityCache?.get(cacheSubKey);
    if (
      cached &&
      cached.devicesRef === hass?.devices &&
      cached.areasRef === hass?.areas
    ) {
      return cached.bundle;
    }
  }

  const emptyResult = {
    detected,
    enabled: enabled && detected,
    houseLightEntity: null,
    scopesByDeviceId: new Map(),
    scopesByKey: new Map(),
    areaScopeByAreaId: new Map(),
    zoneScopeByAreaId: new Map(),
    floorScopeByFloorId: new Map(),
    houseScope: null,
    allScopes: [],
  };

  if (!detected || !enabled) {
    if (entitiesMap && typeof entitiesMap === "object") {
      let entityCache = DYNAMIC_AREAS_BUNDLE_CACHE.get(entitiesMap);
      if (!entityCache) {
        entityCache = new Map();
        DYNAMIC_AREAS_BUNDLE_CACHE.set(entitiesMap, entityCache);
      }
      entityCache.set(cacheSubKey, {
        devicesRef: hass?.devices,
        areasRef: hass?.areas,
        bundle: emptyResult,
      });
    }
    return emptyResult;
  }

  const byDeviceId = new Map();
  for (const item of rawEntries) {
    const deviceId = item.regEntry.device_id || "dynamic_areas_default";
    if (!byDeviceId.has(deviceId)) {
      const deviceEntry = hass?.devices?.[deviceId];
      byDeviceId.set(deviceId, {
        deviceId,
        name: deviceEntry?.name_by_user || deviceEntry?.name || "Dynamic Areas",
        model: String(deviceEntry?.model || "").toLowerCase(),
        areaId: deviceEntry?.area_id || null,
        scopeType: null,
        scopeId: null,
        scopeKey: null,
        memberAreaIds: [],
        memberAreaNames: [],
        lights: {},
        temperatureSensor: null,
        humiditySensor: null,
        illuminanceSensor: null,
        occupiedSensor: null,
        darkSensor: null,
        autoLightingSwitch: null,
        presenceHoldSwitch: null,
        configEntities: [],
        resetButton: null,
        allEntityIds: [],
      });
    }
    const bucket = byDeviceId.get(deviceId);
    const { entityId, regEntry, stateObj } = item;
    const attrs = stateObj.attributes || {};
    const domain = entityId.split(".")[0];
    const translationKey = String(regEntry.translation_key || "").toLowerCase();

    bucket.allEntityIds.push(entityId);
    if (!bucket.scopeType && (attrs.group_scope || attrs.scope_type)) {
      bucket.scopeType = String(attrs.group_scope || attrs.scope_type);
    }
    if (!bucket.scopeId && attrs.scope_id) {
      bucket.scopeId = String(attrs.scope_id);
    }

    if (regEntry.entity_category === "config") {
      if (domain === "button" && translationKey === "reset_to_inherited") {
        bucket.resetButton = entityId;
      } else {
        bucket.configEntities.push({
          entityId,
          domain,
          translationKey,
        });
      }
    } else if (domain === "light") {
      const role = String(attrs.group_role || translationKey || "all");
      bucket.lights[role] = entityId;
      if (bucket.scopeType === "house" && role === "all") {
        emptyResult.houseLightEntity = entityId;
      }
    } else if (domain === "sensor") {
      const dc = String(attrs.device_class || translationKey);
      if (dc === "temperature") bucket.temperatureSensor = entityId;
      else if (dc === "humidity") bucket.humiditySensor = entityId;
      else if (dc === "illuminance") bucket.illuminanceSensor = entityId;
    } else if (domain === "binary_sensor") {
      if (translationKey === "occupied" || attrs.device_class === "occupancy") {
        bucket.occupiedSensor = entityId;
      } else if (translationKey === "dark" || entityId.endsWith("_dark")) {
        bucket.darkSensor = entityId;
      }
    } else if (domain === "switch") {
      if (translationKey === "auto_lighting" || entityId.includes("automatic_lighting")) {
        bucket.autoLightingSwitch = entityId;
      } else if (translationKey === "presence_hold" || entityId.includes("keep_lights_on")) {
        bucket.presenceHoldSwitch = entityId;
      }
    }
  }

  // Finalize scopeType, scopeKey, and cross-index by house/floor/zone/area
  const CONFIG_ORDER = [
    "darkness_mode",
    "dark_threshold_low",
    "dark_threshold_high",
    "bright_delay",
    "clear_delay",
    "turn_off_scope",
    "sleep_behavior",
    "schedule_mode",
    "active_after",
    "active_before",
    "block_if_any_light_on",
    "no_lux_behavior",
  ];
  const SCOPE_SORT = { house: 0, floor: 1, zone: 2, area: 3 };

  for (const bucket of byDeviceId.values()) {
    if (!bucket.scopeType) {
      if (["house", "floor", "zone", "area"].includes(bucket.model)) {
        bucket.scopeType = bucket.model;
      } else if (bucket.areaId) {
        bucket.scopeType = "area";
      } else {
        bucket.scopeType = "area";
      }
    }
    if (!bucket.scopeId) {
      if (bucket.scopeType === "house") bucket.scopeId = "house";
      else if (bucket.areaId) bucket.scopeId = bucket.areaId;
      else bucket.scopeId = bucket.deviceId;
    }
    bucket.scopeKey =
      bucket.scopeType === "house" ? "house" : `${bucket.scopeType}:${bucket.scopeId}`;

    bucket.configEntities.sort((a, b) => {
      const idxA = CONFIG_ORDER.indexOf(a.translationKey);
      const idxB = CONFIG_ORDER.indexOf(b.translationKey);
      const rankA = idxA === -1 ? 99 : idxA;
      const rankB = idxB === -1 ? 99 : idxB;
      return rankA - rankB || a.entityId.localeCompare(b.entityId);
    });

    emptyResult.scopesByDeviceId.set(bucket.deviceId, bucket);
    emptyResult.scopesByKey.set(bucket.scopeKey, bucket);
    if (bucket.scopeType === "house") {
      emptyResult.houseScope = bucket;
      if (!emptyResult.houseLightEntity && bucket.lights.all) {
        emptyResult.houseLightEntity = bucket.lights.all;
      }
    } else if (bucket.scopeType === "floor") {
      emptyResult.floorScopeByFloorId.set(bucket.scopeId, bucket);
    } else if (bucket.scopeType === "area") {
      emptyResult.areaScopeByAreaId.set(bucket.scopeId, bucket);
      if (bucket.areaId && bucket.areaId !== bucket.scopeId) {
        emptyResult.areaScopeByAreaId.set(bucket.areaId, bucket);
      }
    }
  }

  // Match custom zones to their member areas using the lights/sensors inside each zone
  for (const bucket of byDeviceId.values()) {
    if (bucket.scopeType !== "zone") {
      continue;
    }
    const memberEntitySources = [
      bucket.lights.all,
      bucket.occupiedSensor,
      bucket.temperatureSensor,
      bucket.illuminanceSensor,
    ].filter(Boolean);
    const memberAreaSet = new Set();
    for (const sourceGroupId of memberEntitySources) {
      const members = hass?.states?.[sourceGroupId]?.attributes?.entity_id || [];
      if (!Array.isArray(members)) {
        continue;
      }
      for (const memberId of members) {
        const reg = hass?.entities?.[memberId];
        const dev = reg?.device_id ? hass?.devices?.[reg.device_id] : null;
        const memberAreaId = reg?.area_id || dev?.area_id || null;
        if (memberAreaId) {
          memberAreaSet.add(memberAreaId);
          if (!emptyResult.zoneScopeByAreaId.has(memberAreaId)) {
            emptyResult.zoneScopeByAreaId.set(memberAreaId, bucket);
          }
        }
      }
    }
    bucket.memberAreaIds = Array.from(memberAreaSet);
    bucket.memberAreaNames = bucket.memberAreaIds
      .map((aid) => hass?.areas?.[aid]?.name || aid)
      .sort((a, b) => a.localeCompare(b));
  }

  emptyResult.allScopes = Array.from(byDeviceId.values()).sort((a, b) => {
    const typeDiff = (SCOPE_SORT[a.scopeType] ?? 9) - (SCOPE_SORT[b.scopeType] ?? 9);
    if (typeDiff !== 0) {
      return typeDiff;
    }
    return a.name.localeCompare(b.name);
  });

  if (entitiesMap && typeof entitiesMap === "object") {
    let entityCache = DYNAMIC_AREAS_BUNDLE_CACHE.get(entitiesMap);
    if (!entityCache) {
      entityCache = new Map();
      DYNAMIC_AREAS_BUNDLE_CACHE.set(entitiesMap, entityCache);
    }
    entityCache.set(cacheSubKey, {
      devicesRef: hass?.devices,
      areasRef: hass?.areas,
      bundle: emptyResult,
    });
  }

  return emptyResult;
}

/**
 * Resolves the Dynamic Areas bundle for a specific HA area, including its own smart light
 * group and aggregate sensors plus its effective lighting controller (area or owning Zone).
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} options - Strategy options.
 * @param {string} areaId - Home Assistant area ID.
 * @returns {Object|null}
 */
export function resolveAreaDynamicAreasBundle(hass, options, areaId) {
  if (!areaId) {
    return null;
  }
  const da = discoverDynamicAreas(hass, options);
  if (!da.enabled) {
    return null;
  }
  const areaScope = da.areaScopeByAreaId.get(areaId) || null;
  const zoneScope = da.zoneScopeByAreaId.get(areaId) || null;
  const controllerScope =
    zoneScope && (zoneScope.autoLightingSwitch || zoneScope.presenceHoldSwitch || zoneScope.configEntities.length > 0)
      ? zoneScope
      : areaScope;

  if (!areaScope && !controllerScope) {
    return null;
  }

  return {
    areaScope,
    zoneScope,
    controllerScope,
    isControlledByZone: Boolean(zoneScope && controllerScope === zoneScope),
    smartLightEntity: areaScope?.lights?.all || null,
    temperatureSensor: areaScope?.temperatureSensor || null,
    humiditySensor: areaScope?.humiditySensor || null,
    illuminanceSensor: areaScope?.illuminanceSensor || controllerScope?.illuminanceSensor || null,
    darkSensor: controllerScope?.darkSensor || areaScope?.darkSensor || null,
    occupiedSensor: controllerScope?.occupiedSensor || areaScope?.occupiedSensor || null,
  };
}

/**
 * Discovers Dynamic Lighting profiles, live circadian sensors, override diagnostics,
 * and live CONFIG entities.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} [options={}] - Strategy options.
 * @returns {Object} Structured Dynamic Lighting bundle.
 */
export function discoverDynamicLighting(hass, options = {}) {
  const enabled = isIntegrationEnabled("dynamic_lighting", options);
  const rawEntries = getActiveRegistryEntriesForPlatform(hass, "dynamic_lighting");
  const detected = rawEntries.length > 0;

  if (!detected || !enabled) {
    return {
      detected,
      enabled: enabled && detected,
      profiles: [],
      dynamicScenes: [],
    };
  }

  const SCENE_ONLY_KEYS = new Set([
    "scene_active",
    "stop_scene",
    "animation_mode",
    "direction",
    "step_interval_seconds",
    "transition_seconds",
    "brightness_variation",
    "hue_variation",
    "saturation_variation",
    "kelvin_variation",
  ]);

  const byDeviceId = new Map();
  for (const { entityId, regEntry, stateObj } of rawEntries) {
    const deviceId = regEntry.device_id || "dynamic_lighting_default";
    const deviceEntry = hass?.devices?.[deviceId];
    const domain = entityId.split(".")[0];
    const tKey = String(regEntry.translation_key || "").toLowerCase();

    if (!byDeviceId.has(deviceId)) {
      const isSceneDevice =
        String(deviceEntry?.model || "").toLowerCase() === "dynamic scene" ||
        SCENE_ONLY_KEYS.has(tKey);
      byDeviceId.set(deviceId, {
        deviceId,
        viaDeviceId: deviceEntry?.via_device_id || null,
        isDynamicScene: isSceneDevice,
        name: deviceEntry?.name_by_user || deviceEntry?.name || "Dynamic Lighting",
        enabledSwitch: null,
        adaptBrightnessSwitch: null,
        adaptColorSwitch: null,
        sleepModeSwitch: null,
        colorTempSensor: null,
        brightnessSensor: null,
        circadianProgressSensor: null,
        manualOverridesSensor: null,
        pausedBinarySensor: null,
        activeBinarySensor: null,
        applyNowButton: null,
        resetOverridesButton: null,
        stopSceneButton: null,
        configEntities: [],
        managedLights: [],
        dynamicScenes: [],
      });
    }
    const bucket = byDeviceId.get(deviceId);
    if (SCENE_ONLY_KEYS.has(tKey)) {
      bucket.isDynamicScene = true;
    }

    if (domain === "switch") {
      if (tKey === "adapt_brightness") bucket.adaptBrightnessSwitch = entityId;
      else if (tKey === "adapt_color") bucket.adaptColorSwitch = entityId;
      else if (tKey === "sleep_mode") bucket.sleepModeSwitch = entityId;
      else if (!bucket.enabledSwitch) bucket.enabledSwitch = entityId;
    } else if (domain === "sensor") {
      if (tKey === "color_temperature") bucket.colorTempSensor = entityId;
      else if (tKey === "brightness") bucket.brightnessSensor = entityId;
      else if (tKey === "circadian_progress") bucket.circadianProgressSensor = entityId;
      else if (tKey === "manual_overrides") {
        bucket.manualOverridesSensor = entityId;
        const managed = stateObj?.attributes?.managed_lights;
        if (Array.isArray(managed)) {
          bucket.managedLights = managed.filter((id) => typeof id === "string");
        }
      }
    } else if (domain === "binary_sensor") {
      if (tKey === "paused") bucket.pausedBinarySensor = entityId;
      else if (tKey === "scene_active") bucket.activeBinarySensor = entityId;
    } else if (domain === "button") {
      if (tKey === "apply_now") bucket.applyNowButton = entityId;
      else if (tKey === "reset_manual_overrides") bucket.resetOverridesButton = entityId;
      else if (tKey === "stop_scene") bucket.stopSceneButton = entityId;
    } else if (regEntry.entity_category === "config") {
      bucket.configEntities.push({
        entityId,
        domain,
        translationKey: tKey,
      });
    }
  }

  const DL_CONFIG_ORDER = [
    "calculation_mode",
    "curve_shape",
    "min_kelvin",
    "max_kelvin",
    "min_brightness_pct",
    "max_brightness_pct",
    "sleep_kelvin",
    "sleep_brightness_pct",
    "turn_on_transition_seconds",
    "adaptation_transition_seconds",
    "time_morning_start",
    "time_peak_start",
    "time_peak_end",
    "time_evening_end",
    "winter_hold_until",
  ];

  const SCENE_CONFIG_ORDER = [
    "animation_mode",
    "direction",
    "step_interval_seconds",
    "transition_seconds",
    "brightness_variation",
    "hue_variation",
    "saturation_variation",
    "kelvin_variation",
  ];

  const allBuckets = Array.from(byDeviceId.values());
  const profiles = allBuckets
    .filter((bucket) => !bucket.isDynamicScene)
    .map((profile) => {
      profile.configEntities.sort((a, b) => {
        const rankA = DL_CONFIG_ORDER.indexOf(a.translationKey);
        const rankB = DL_CONFIG_ORDER.indexOf(b.translationKey);
        return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB) || a.entityId.localeCompare(b.entityId);
      });
      return profile;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const profileByDeviceId = new Map(profiles.map((p) => [p.deviceId, p]));
  const dynamicScenes = allBuckets
    .filter((bucket) => bucket.isDynamicScene)
    .map((sceneBucket) => {
      sceneBucket.configEntities.sort((a, b) => {
        const rankA = SCENE_CONFIG_ORDER.indexOf(a.translationKey);
        const rankB = SCENE_CONFIG_ORDER.indexOf(b.translationKey);
        return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB) || a.entityId.localeCompare(b.entityId);
      });
      const parent = sceneBucket.viaDeviceId
        ? profileByDeviceId.get(sceneBucket.viaDeviceId)
        : profiles[0] || null;
      if (parent) {
        parent.dynamicScenes.push(sceneBucket);
      }
      return sceneBucket;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    detected: true,
    enabled: true,
    profiles,
    dynamicScenes,
  };
}

/**
 * Finds Dynamic Lighting profiles covering one or more concrete lights in an area.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} options - Strategy options.
 * @param {Array<string>} areaLightEntityIds - Light entities in the area.
 * @returns {Array<Object>} Matching Dynamic Lighting profiles.
 */
export function findDynamicLightingProfilesForLights(hass, options, areaLightEntityIds) {
  const dl = discoverDynamicLighting(hass, options);
  if (!dl.enabled || dl.profiles.length === 0) {
    return [];
  }
  const lightSet = new Set(areaLightEntityIds || []);
  if (lightSet.size === 0) {
    return [];
  }
  return dl.profiles.filter((profile) => {
    if (!Array.isArray(profile.managedLights) || profile.managedLights.length === 0) {
      return false;
    }
    return profile.managedLights.some((eid) => lightSet.has(eid));
  });
}

/**
 * Discovers Logic Group Matrix hub and per-wall-controller overlay / LED sync entities.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} [options={}] - Strategy options.
 * @returns {Object}
 */
export function discoverLogicGroupMatrix(hass, options = {}) {
  const enabled = isIntegrationEnabled("logic_group_matrix", options);
  const rawEntries = getActiveRegistryEntriesForPlatform(hass, "logic_group_matrix");
  const detected = rawEntries.length > 0;
  const byDeviceId = new Map();
  let activeOverlaysSensor = null;

  if (detected && enabled) {
    for (const { entityId, regEntry } of rawEntries) {
      const domain = entityId.split(".")[0];
      const tKey = String(regEntry.translation_key || "").toLowerCase();
      if (domain === "sensor" && tKey === "active_overlays") {
        activeOverlaysSensor = entityId;
        continue;
      }
      if (!regEntry.device_id) {
        continue;
      }
      if (!byDeviceId.has(regEntry.device_id)) {
        byDeviceId.set(regEntry.device_id, {
          deviceId: regEntry.device_id,
          overlayActiveBinarySensor: null,
          syncLedsButton: null,
        });
      }
      const entry = byDeviceId.get(regEntry.device_id);
      if (domain === "binary_sensor" && tKey === "overlay_active") {
        entry.overlayActiveBinarySensor = entityId;
      } else if (domain === "button" && tKey === "sync_leds") {
        entry.syncLedsButton = entityId;
      }
    }
  }

  return {
    detected,
    enabled: enabled && detected,
    activeOverlaysSensor,
    byDeviceId,
  };
}

/**
 * Discovers Tesla Public Key Server diagnostic status entity for System health monitoring.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} [options={}] - Strategy options.
 * @returns {Object}
 */
export function discoverTeslaPublicKey(hass, options = {}) {
  const enabled = isIntegrationEnabled("tesla_public_key", options);
  const rawEntries = getActiveRegistryEntriesForPlatform(hass, "tesla_public_key");
  const detected = rawEntries.length > 0;
  let serverStatusEntity = null;
  let keyFingerprintEntity = null;

  if (detected && enabled) {
    for (const { entityId, regEntry } of rawEntries) {
      const tKey = String(regEntry.translation_key || "").toLowerCase();
      if (entityId.startsWith("binary_sensor.") && tKey === "server_status") {
        serverStatusEntity = entityId;
      } else if (entityId.startsWith("sensor.") && tKey === "key_fingerprint") {
        keyFingerprintEntity = entityId;
      }
    }
  }

  return {
    detected,
    enabled: enabled && detected,
    serverStatusEntity,
    keyFingerprintEntity,
  };
}

/**
 * Discovers all supported MJ ecosystem integrations currently installed in Home Assistant.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} [options={}] - Strategy options.
 * @returns {Object} Summary across all supported integration domains.
 */
export function discoverEcosystemIntegrations(hass, options = {}) {
  const dynamicAreas = discoverDynamicAreas(hass, options);
  const dynamicLighting = discoverDynamicLighting(hass, options);
  const logicGroupMatrix = discoverLogicGroupMatrix(hass, options);
  const teslaPublicKey = discoverTeslaPublicKey(hass, options);

  const energyEntries = getActiveRegistryEntriesForPlatform(hass, "danish_energy_prices");
  const weatherEntries = getActiveRegistryEntriesForPlatform(hass, "dynamic_weather");

  const danishEnergyPrices = {
    detected: energyEntries.length > 0,
    enabled: energyEntries.length > 0 && isIntegrationEnabled("danish_energy_prices", options),
    thresholdEntities: energyEntries
      .filter((e) => e.entityId.startsWith("number.") && e.regEntry.entity_category === "config")
      .map((e) => e.entityId),
  };

  const dynamicWeather = {
    detected: weatherEntries.length > 0,
    enabled: weatherEntries.length > 0 && isIntegrationEnabled("dynamic_weather", options),
    weatherEntities: weatherEntries
      .filter((e) => e.entityId.startsWith("weather."))
      .map((e) => e.entityId),
    refreshButtons: weatherEntries
      .filter((e) => e.entityId.startsWith("button."))
      .map((e) => e.entityId),
  };

  const detectedCount = [
    dynamicAreas.detected,
    dynamicLighting.detected,
    danishEnergyPrices.detected,
    dynamicWeather.detected,
    logicGroupMatrix.detected,
    teslaPublicKey.detected,
  ].filter(Boolean).length;

  return {
    detectedCount,
    dynamicAreas,
    dynamicLighting,
    danishEnergyPrices,
    dynamicWeather,
    logicGroupMatrix,
    teslaPublicKey,
  };
}
