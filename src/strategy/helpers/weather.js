/**
 * Shared generic weather location, user-tracking, alert discovery, and handoff utilities.
 *
 * Design principles:
 * - 100% generic & registry-driven (zero hardcoded personal entity IDs, names, or regions).
 * - Resolves the logged-in user's dynamic weather entity via hass.user.id -> person.* -> tracked_entity.
 * - Pairs weather alerts to locations by:
 *   1. Explicit location config (alert_entities)
 *   2. Shared Home Assistant device_id (preferring rich binary_sensor over enum level sensor)
 *   3. Standalone alert integration fallback (MeteoAlarm, DMI, DWD, NWS, CAP attributes)
 * - Deduplicates concurrent warnings across overlapping regions (e.g. dynamic user at Home).
 */

const ALERT_LEVEL_RANK = {
  none: 1,
  yellow: 2,
  orange: 3,
  red: 4,
};

export const VEHICLE_BRAND_TOKENS = [
  "tesla",
  "tesla_fleet",
  "renault",
  "volvo",
  "bmw",
  "vw",
  "audi",
  "ford",
  "kia",
  "hyundai",
];

export const OUTDOOR_FLOOR_ICONS = new Set([
  "mdi:tree",
  "mdi:tree-outline",
  "mdi:pine-tree",
  "mdi:grass",
  "mdi:flower",
  "mdi:flower-outline",
  "mdi:sprout",
  "mdi:fence",
  "mdi:sun-wireless",
  "mdi:weather-sunny",
]);

const KNOWN_ALERT_PLATFORMS = new Set([
  "meteoalarm",
  "dynamic_weather",
  "dmi",
  "dwd_weather_warnings",
  "nws_alerts",
  "weatheralerts",
  "meteo_france",
  "smhi",
  "bom",
  "environment_canada",
]);

const INACTIVE_SENSOR_STATES = new Set([
  "",
  "0",
  "none",
  "off",
  "no",
  "clear",
  "cleared",
  "expired",
  "ok",
  "normal",
  "green",
  "unavailable",
  "unknown",
]);

const METEOALARM_TYPE_CODE_MAP = {
  1: "wind",
  2: "snow-ice",
  3: "thunderstorm",
  4: "fog",
  5: "high-temperature",
  6: "low-temperature",
  7: "coastal-event",
  8: "forest-fire",
  9: "avalanches",
  10: "rain",
  11: "flood",
  12: "rain-flood",
  13: "flood",
};

const ALERT_TYPE_ICONS = {
  wind: "mdi:weather-windy",
  "snow-ice": "mdi:weather-snowy-heavy",
  thunderstorm: "mdi:weather-lightning-rainy",
  fog: "mdi:weather-fog",
  "high-temperature": "mdi:thermometer-alert",
  "low-temperature": "mdi:snowflake-alert",
  "coastal-event": "mdi:waves-arrow-up",
  "forest-fire": "mdi:fire-alert",
  avalanches: "mdi:landslide",
  rain: "mdi:weather-pouring",
  flood: "mdi:waves-arrow-up",
  "rain-flood": "mdi:weather-pouring",
};

const ALERT_LEVEL_COLORS = {
  yellow: {
    fg: "#f9a825",
    bg: "rgba(249, 168, 37, 0.16)",
    border: "rgba(249, 168, 37, 0.42)",
    launcherColor: "amber",
  },
  orange: {
    fg: "var(--warning-color, #ff9800)",
    bg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",
    border: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",
    launcherColor: "orange",
  },
  red: {
    fg: "var(--error-color, #f44336)",
    bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",
    border: "rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",
    launcherColor: "red",
  },
};

const HANDOFF_STORAGE_KEY = "__mjWeatherLocationHandoff";

/**
 * Stores a short-lived location handoff so Home alert tiles and the #weather popup
 * can open the target location cleanly without persisting stale selections forever.
 *
 * @param {string} entityId - Target weather entity ID.
 * @param {Object} [options] - Handoff constraints.
 * @param {"any"|"full"|"compact"} [options.targetMode="any"] - Allowed consuming card mode.
 * @param {number} [options.ttlMs=5000] - Expiration window in milliseconds.
 */
export function setWeatherLocationHandoff(entityId, options = {}) {
  if (!entityId || typeof window === "undefined") {
    return;
  }
  const targetMode = options.targetMode || "any";
  const ttlMs = Number(options.ttlMs || 5000);
  window[HANDOFF_STORAGE_KEY] = {
    entityId,
    targetMode,
    expiresAt: Date.now() + Math.max(500, ttlMs),
  };
}

/**
 * Updates expiration on an existing handoff for a specific targetMode (e.g. when closing #weather).
 *
 * @param {"any"|"full"|"compact"} targetMode - Mode filter.
 * @param {number} [ttlMs=1500] - Remaining TTL in milliseconds.
 */
export function expireWeatherLocationHandoffSoon(targetMode = "full", ttlMs = 1500) {
  if (typeof window === "undefined") {
    return;
  }
  const existing = window[HANDOFF_STORAGE_KEY];
  if (!existing || existing.targetMode !== targetMode) {
    return;
  }
  existing.expiresAt = Math.min(existing.expiresAt, Date.now() + Math.max(250, ttlMs));
}

/**
 * Consumes a matching, unexpired location handoff if present.
 *
 * @param {"full"|"compact"} cardMode - Current card display mode.
 * @returns {string|null} Weather entity ID or null.
 */
export function consumeWeatherLocationHandoff(cardMode = "full") {
  if (typeof window === "undefined") {
    return null;
  }
  const pending = window[HANDOFF_STORAGE_KEY];
  if (!pending) {
    return null;
  }
  if (Date.now() > Number(pending.expiresAt || 0)) {
    delete window[HANDOFF_STORAGE_KEY];
    return null;
  }
  if (pending.targetMode !== "any" && pending.targetMode !== cardMode) {
    return null;
  }
  delete window[HANDOFF_STORAGE_KEY];
  return pending.entityId || null;
}

/**
 * Walks parent_device_id chains in Home Assistant's device registry.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null} deviceId - Starting device ID.
 * @returns {Array<Object>} Device registry entries from child to root.
 */
export function getWeatherDeviceChain(hass, deviceId) {
  const chain = [];
  const visited = new Set();
  let currentId = deviceId || null;
  while (currentId && !visited.has(currentId)) {
    visited.add(currentId);
    const deviceEntry = hass?.devices?.[currentId];
    if (!deviceEntry) {
      break;
    }
    chain.push(deviceEntry);
    currentId = deviceEntry.parent_device_id || deviceEntry.via_device_id_parent || null;
  }
  return chain;
}

/**
 * Checks whether an entity is visible according to Home Assistant registries and user exclusions.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @param {Set<string>} excludedEntities - Excluded entity IDs.
 * @param {Set<string>} excludedLabels - Excluded label IDs.
 * @returns {boolean} True when visible.
 */
function isEntityAllowed(hass, entityId, excludedEntities, excludedLabels) {
  if (!entityId || !hass?.states?.[entityId] || excludedEntities.has(entityId)) {
    return false;
  }
  const entityEntry = hass.entities?.[entityId];
  if (
    entityEntry &&
    (entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null)
  ) {
    return false;
  }
  const deviceChain = getWeatherDeviceChain(hass, entityEntry?.device_id);
  if (deviceChain.some((device) => device.disabled_by != null)) {
    return false;
  }
  const allLabels = [
    ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
    ...deviceChain.flatMap((device) => (Array.isArray(device.labels) ? device.labels : [])),
  ];
  if (allLabels.some((labelId) => excludedLabels.has(labelId))) {
    return false;
  }
  return true;
}

/**
 * Resolves the currently logged-in Home Assistant user's person.* entity ID.
 *
 * @param {Object} hass - Home Assistant state object.
 * @returns {string|null} Matching person entity ID or null.
 */
export function resolveCurrentUserPersonId(hass) {
  const userId = hass?.user?.id;
  if (!userId || !hass?.states) {
    return null;
  }
  for (const [entityId, stateObject] of Object.entries(hass.states)) {
    if (!entityId.startsWith("person.")) {
      continue;
    }
    if (stateObject?.attributes?.user_id === userId) {
      return entityId;
    }
  }
  return null;
}

/**
 * Normalizes a warning level string or numeric rank into "yellow" | "orange" | "red" | "none".
 *
 * @param {string|number|null} rawLevel - Raw level value from entity state or attribute.
 * @returns {"none"|"yellow"|"orange"|"red"} Normalized level key.
 */
export function normalizeAlertLevel(rawLevel) {
  if (rawLevel === null || rawLevel === undefined) {
    return "none";
  }
  const text = String(rawLevel).trim().toLowerCase();
  if (!text || INACTIVE_SENSOR_STATES.has(text)) {
    return "none";
  }
  if (
    /\b(red|rød|extreme)\b/.test(text) ||
    /^4(?:\b|;)/.test(text)
  ) {
    return "red";
  }
  if (
    /\b(orange|severe)\b/.test(text) ||
    /^3(?:\b|;)/.test(text)
  ) {
    return "orange";
  }
  if (
    /\b(yellow|gul|moderate|minor|advisory)\b/.test(text) ||
    /^2(?:\b|;)/.test(text)
  ) {
    return "yellow";
  }
  return "yellow";
}

/**
 * Returns numeric severity rank (1=none, 2=yellow, 3=orange, 4=red).
 *
 * @param {string} level - Normalized level key.
 * @returns {number} Severity rank.
 */
export function getAlertLevelRank(level) {
  return ALERT_LEVEL_RANK[normalizeAlertLevel(level)] || 1;
}

/**
 * Returns visual styling tokens for a normalized warning level.
 *
 * @param {string} level - Normalized level key.
 * @returns {{ fg: string, bg: string, border: string, launcherColor: string }} Color palette.
 */
export function getAlertLevelStyle(level) {
  const normalized = normalizeAlertLevel(level);
  return ALERT_LEVEL_COLORS[normalized] || ALERT_LEVEL_COLORS.yellow;
}

/**
 * Normalizes CAP / MeteoAlarm awareness type string or code into a canonical type key.
 *
 * @param {string|number|null} rawType - Raw awareness type value.
 * @returns {string} Canonical type key or empty string.
 */
export function normalizeAlertType(rawType) {
  if (rawType === null || rawType === undefined) {
    return "";
  }
  const text = String(rawType).trim().toLowerCase();
  if (!text) {
    return "";
  }
  const leadingNumberMatch = text.match(/^(\d{1,2})\b/);
  if (leadingNumberMatch) {
    const code = Number(leadingNumberMatch[1]);
    if (METEOALARM_TYPE_CODE_MAP[code]) {
      return METEOALARM_TYPE_CODE_MAP[code];
    }
  }
  if (text.includes("thunder") || text.includes("lightning") || text.includes("torden")) {
    return "thunderstorm";
  }
  if (
    text.includes("snow") ||
    text.includes("sleet") ||
    text.includes("sne") ||
    text.includes("isglat") ||
    text.includes("isslag") ||
    /(?:^|[\s_-])(ice|is)(?:$|[\s_-])/.test(text)
  ) {
    return "snow-ice";
  }
  if (text.includes("wind") || text.includes("gale") || text.includes("storm") || text.includes("blæst") || text.includes("vind")) {
    return "wind";
  }
  if (text.includes("fog") || text.includes("tåge")) {
    return "fog";
  }
  if (text.includes("high-temp") || text.includes("high temp") || text.includes("heat") || text.includes("varme") || text.includes("hede")) {
    return "high-temperature";
  }
  if (text.includes("low-temp") || text.includes("low temp") || text.includes("cold") || text.includes("frost") || text.includes("kulde")) {
    return "low-temperature";
  }
  if (text.includes("coastal") || text.includes("surge") || text.includes("forhøjet vandstand")) {
    return "coastal-event";
  }
  if (text.includes("flood") || text.includes("oversvøm")) {
    return "flood";
  }
  if (text.includes("fire") || text.includes("brand")) {
    return "forest-fire";
  }
  if (text.includes("avalanche") || text.includes("lavine")) {
    return "avalanches";
  }
  if (text.includes("rain") || text.includes("regn") || text.includes("skybrud") || text.includes("nedbør")) {
    return "rain";
  }
  return "";
}

/**
 * Selects a Material Design Icon for a warning based on awareness type and severity level.
 *
 * @param {string} alertType - Raw or normalized awareness type.
 * @param {string} level - Normalized alert level.
 * @returns {string} Material Design Icon identifier.
 */
export function getAlertIcon(alertType, level = "yellow") {
  const normalizedType = normalizeAlertType(alertType);
  if (normalizedType && ALERT_TYPE_ICONS[normalizedType]) {
    return ALERT_TYPE_ICONS[normalizedType];
  }
  const normalizedLevel = normalizeAlertLevel(level);
  if (normalizedLevel === "red") {
    return "mdi:alert-octagon";
  }
  if (normalizedLevel === "orange") {
    return "mdi:alert";
  }
  return "mdi:weather-cloudy-alert";
}

/**
 * Checks whether an entity represents a weather alert sensor or binary_sensor.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @param {Set<string>} weatherDeviceIds - Device IDs belonging to discovered weather.* entities.
 * @param {Set<string>} explicitAlertEntityIds - Explicitly configured alert entity IDs.
 * @param {string} vehicleLabel - Lowercase vehicle label to exclude.
 * @returns {boolean} True if entity is a weather alert entity.
 */
function isWeatherAlertCandidate(
  hass,
  entityId,
  weatherDeviceIds,
  explicitAlertEntityIds,
  vehicleLabel
) {
  if (!entityId.startsWith("binary_sensor.") && !entityId.startsWith("sensor.")) {
    return false;
  }
  if (explicitAlertEntityIds.has(entityId)) {
    return true;
  }
  const stateObject = hass?.states?.[entityId];
  if (!stateObject) {
    return false;
  }
  const entityEntry = hass.entities?.[entityId];
  const deviceChain = getWeatherDeviceChain(hass, entityEntry?.device_id);
  const allLabels = [
    ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
    ...deviceChain.flatMap((device) => (Array.isArray(device.labels) ? device.labels : [])),
  ];
  if (allLabels.some((labelId) => String(labelId).toLowerCase() === vehicleLabel)) {
    return false;
  }

  const platformLower = String(entityEntry?.platform || "").toLowerCase();
  const idLower = entityId.toLowerCase();
  const idSlugTokens = new Set(idLower.split(/[._-]+/).filter(Boolean));
  if (
    VEHICLE_BRAND_TOKENS.some(
      (brand) => platformLower === brand || platformLower.startsWith(`${brand}_`) || idSlugTokens.has(brand)
    )
  ) {
    return false;
  }

  const attrs = stateObject.attributes || {};
  const deviceClass = String(attrs.device_class || "").toLowerCase();
  const translationKey = String(entityEntry?.translation_key || "").toLowerCase();
  const hasCapAttributes =
    Array.isArray(attrs.warnings) ||
    attrs.awareness_level != null ||
    attrs.highest_level != null ||
    (attrs.headline != null && (attrs.severity != null || attrs.expires != null || attrs.onset != null));
  const hasAlertKeyword =
    translationKey.includes("warning") ||
    translationKey.includes("alert") ||
    idLower.includes("warning") ||
    idLower.includes("alert") ||
    idLower.includes("varsel") ||
    idLower.includes("advarsel");

  // 1. Same device as a weather.* entity.
  const entityDeviceId = entityEntry?.device_id || null;
  if (entityDeviceId && weatherDeviceIds.has(entityDeviceId)) {
    if (entityId.startsWith("binary_sensor.")) {
      return deviceClass === "safety" || hasCapAttributes || hasAlertKeyword;
    }
    return hasCapAttributes || hasAlertKeyword;
  }

  // 2. Standalone MeteoAlarm binary sensors (often named after region without "alert" in entity_id).
  if (platformLower === "meteoalarm" && entityId.startsWith("binary_sensor.")) {
    return true;
  }

  // 3. Known weather alert platforms or CAP-compliant entities.
  if (KNOWN_ALERT_PLATFORMS.has(platformLower)) {
    return deviceClass === "safety" || hasCapAttributes || hasAlertKeyword;
  }

  if (hasCapAttributes) {
    return true;
  }

  // 4. Generic weather + alert keyword fallback.
  if (
    (idLower.includes("weather") || idLower.includes("vejr") || platformLower.includes("weather")) &&
    hasAlertKeyword
  ) {
    return true;
  }

  return false;
}

/**
 * Collects device IDs that own any `weather.*` entity in Home Assistant.
 *
 * @param {Object} hass - Home Assistant state object.
 * @returns {Set<string>} Set of weather device IDs.
 */
export function collectWeatherDeviceIdSet(hass) {
  const weatherDeviceIds = new Set();
  for (const entityId of Object.keys(hass?.states || {})) {
    if (!entityId.startsWith("weather.")) {
      continue;
    }
    const deviceId = hass.entities?.[entityId]?.device_id;
    if (deviceId) {
      weatherDeviceIds.add(deviceId);
    }
  }
  return weatherDeviceIds;
}

/**
 * Returns true when an entity is a weather warning / weather alert sensor or binary_sensor
 * (e.g. Dynamic Weather, MeteoAlarm, DMI, DWD, NWS, CAP-attributed, or sibling of a `weather.*` device)
 * so home security and safety discovery never mixes meteorological warnings into house security.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID to test.
 * @param {Object} [options={}] - Merged strategy options.
 * @param {Set<string>|null} [cachedWeatherDeviceIds=null] - Optional precomputed weather device IDs.
 * @returns {boolean}
 */
export function isWeatherAlertEntity(hass, entityId, options = {}, cachedWeatherDeviceIds = null) {
  const weatherDeviceIds = cachedWeatherDeviceIds || collectWeatherDeviceIdSet(hass);
  const explicitAlertIds = new Set();
  const locations = Array.isArray(options?.weather?.locations) ? options.weather.locations : [];
  for (const locationEntry of locations) {
    if (Array.isArray(locationEntry?.alert_entities)) {
      locationEntry.alert_entities.forEach((id) => explicitAlertIds.add(id));
    }
  }
  const vehicleLabel = String(options?.vehicles?.label || "vehicle").trim().toLowerCase();
  return isWeatherAlertCandidate(hass, entityId, weatherDeviceIds, explicitAlertIds, vehicleLabel);
}

function resolveAlertLanguage(hass, preferredLanguage = null) {
  const documentLanguage =
    typeof document !== "undefined" ? document.documentElement?.lang : "";
  const rawLanguage =
    preferredLanguage ||
    hass?.locale?.language ||
    hass?.language ||
    documentLanguage ||
    "en";
  return String(rawLanguage).split("-")[0].toLowerCase();
}

function pickLocalizedWarningFields(entry, userLanguage) {
  const translations =
    entry?.translations && typeof entry.translations === "object"
      ? entry.translations
      : null;
  if (!translations || !userLanguage) {
    return null;
  }
  if (translations[userLanguage] && typeof translations[userLanguage] === "object") {
    return translations[userLanguage];
  }
  for (const [langKey, langValue] of Object.entries(translations)) {
    if (
      langValue &&
      typeof langValue === "object" &&
      String(langKey).split("-")[0].toLowerCase() === userLanguage
    ) {
      return langValue;
    }
  }
  return null;
}

/**
 * Extracts normalized active warning objects from a single alert entity.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} alertEntityId - Alert entity ID.
 * @param {Object} [locationMeta={}] - Owning weather location metadata.
 * @returns {Array<Object>} Active normalized warnings sorted by severity descending.
 */
export function extractActiveWarningsFromEntity(hass, alertEntityId, locationMeta = {}) {
  const stateObject = hass?.states?.[alertEntityId];
  if (!stateObject) {
    return [];
  }
  const currentState = String(stateObject.state ?? "").trim();
  const stateLower = currentState.toLowerCase();
  if (!currentState || stateLower === "unavailable" || stateLower === "unknown") {
    return [];
  }

  const isBinary = alertEntityId.startsWith("binary_sensor.");
  const isActive = isBinary
    ? stateLower === "on"
    : !INACTIVE_SENSOR_STATES.has(stateLower);
  if (!isActive) {
    return [];
  }

  const attrs = stateObject.attributes || {};
  const regionCode = String(attrs.region_code || locationMeta.regionCode || "").trim();
  const regionName = String(
    attrs.region_name || attrs.areaDesc || locationMeta.regionName || ""
  ).trim();
  const locationEntityId = locationMeta.entityId || "";
  const locationName = locationMeta.name || "";
  const userLanguage = resolveAlertLanguage(hass, locationMeta.language);

  // Format 1: Rich warnings array (e.g. dynamic_weather).
  if (Array.isArray(attrs.warnings) && attrs.warnings.length > 0) {
    const parsedWarnings = attrs.warnings
      .filter((entry) => entry && typeof entry === "object")
      .map((entry, index) => {
        const localized = pickLocalizedWarningFields(entry, userLanguage);
        const level = normalizeAlertLevel(entry.level || entry.severity || attrs.highest_level);
        const levelRank = Number(entry.level_rank) || getAlertLevelRank(level);
        const headline = String(
          localized?.headline ||
            entry.headline ||
            localized?.event ||
            entry.event ||
            attrs.headline ||
            attrs.friendly_name ||
            alertEntityId
        ).trim();
        const eventName = String(localized?.event || entry.event || headline).trim();
        const normalizedType = normalizeAlertType(entry.type || eventName || headline);
        const dedupeId =
          entry.id ||
          `${regionCode || regionName || alertEntityId}:${entry.event || eventName || headline}:${entry.onset || index}`;
        return {
          id: String(dedupeId),
          entityId: alertEntityId,
          locationEntityId,
          locationName,
          regionCode,
          regionName,
          level: level === "none" ? "yellow" : level,
          levelRank: Math.max(2, levelRank),
          type: normalizedType,
          headline,
          event: eventName,
          description: String(localized?.description || entry.description || "").trim(),
          impacts: String(localized?.impacts || entry.impacts || "").trim(),
          instruction: String(localized?.instruction || entry.instruction || "").trim(),
          onset: entry.onset || null,
          expires: entry.expires || null,
        };
      });
    parsedWarnings.sort((a, b) => b.levelRank - a.levelRank);
    return parsedWarnings;
  }

  // Format 2: Official MeteoAlarm / CAP single-warning attributes or generic alert sensor.
  const rawLevel =
    attrs.awareness_level ??
    attrs.highest_level ??
    attrs.severity ??
    (isBinary ? "yellow" : currentState);
  const level = normalizeAlertLevel(rawLevel);
  const effectiveLevel = level === "none" ? "yellow" : level;
  const headline = String(
    attrs.headline || attrs.event || attrs.friendly_name || alertEntityId
  ).trim();
  const eventName = String(attrs.event || headline).trim();
  const normalizedType = normalizeAlertType(attrs.awareness_type || eventName || headline);
  const description = String(
    attrs.description || (!isBinary && currentState !== headline ? currentState : "")
  ).trim();

  return [
    {
      id: String(
        attrs.identifier ||
          `${regionCode || regionName || alertEntityId}:${eventName || headline}:${attrs.onset || attrs.effective || ""}`
      ),
      entityId: alertEntityId,
      locationEntityId,
      locationName,
      regionCode,
      regionName,
      level: effectiveLevel,
      levelRank: Math.max(2, getAlertLevelRank(effectiveLevel)),
      type: normalizedType,
      headline,
      event: eventName,
      description,
      impacts: String(attrs.impacts || "").trim(),
      instruction: String(attrs.instruction || "").trim(),
      onset: attrs.onset || attrs.effective || null,
      expires: attrs.expires || null,
    },
  ];
}

function parseValidCoordinate(rawValue, minValue, maxValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") {
    return null;
  }
  const numericValue = Number(rawValue);
  if (!Number.isFinite(numericValue) || numericValue < minValue || numericValue > maxValue) {
    return null;
  }
  return numericValue;
}

function normalizeTimeZone(rawTimeZone) {
  if (typeof rawTimeZone !== "string") {
    return null;
  }
  const trimmed = rawTimeZone.trim();
  if (!trimmed) {
    return null;
  }
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: trimmed });
    return trimmed;
  } catch {
    return null;
  }
}

function extractCoordinatesFromAttributes(attributes) {
  const latitude = parseValidCoordinate(attributes?.latitude, -90, 90);
  const longitude = parseValidCoordinate(attributes?.longitude, -180, 180);
  if (latitude === null || longitude === null) {
    return { latitude: null, longitude: null };
  }
  return { latitude, longitude };
}

/**
 * Normalizes optional config.locations entries into uniform objects.
 *
 * @param {Array<string|Object>} rawLocations - Raw location entries from config/options.
 * @returns {Array<Object>} Normalized location config descriptors.
 */
function normalizeConfiguredLocations(rawLocations) {
  if (!Array.isArray(rawLocations)) {
    return [];
  }
  const normalized = [];
  for (const item of rawLocations) {
    if (typeof item === "string" && item.trim()) {
      normalized.push({ entity: item.trim() });
    } else if (item && typeof item === "object" && typeof item.entity === "string" && item.entity.trim()) {
      const alertEntities = [];
      if (typeof item.alert_entity === "string" && item.alert_entity.trim()) {
        alertEntities.push(item.alert_entity.trim());
      }
      if (Array.isArray(item.alert_entities)) {
        for (const alertId of item.alert_entities) {
          if (typeof alertId === "string" && alertId.trim()) {
            alertEntities.push(alertId.trim());
          }
        }
      }
      const explicitCoordinates = extractCoordinatesFromAttributes(item);
      normalized.push({
        entity: item.entity.trim(),
        name: typeof item.name === "string" && item.name.trim() ? item.name.trim() : null,
        person: typeof item.person === "string" && item.person.trim() ? item.person.trim() : null,
        isHome: item.is_home === true,
        includeOutdoorSensors:
          item.include_outdoor_sensors === undefined ? null : Boolean(item.include_outdoor_sensors),
        latitude: explicitCoordinates.latitude,
        longitude: explicitCoordinates.longitude,
        timezone: normalizeTimeZone(item.timezone || item.time_zone),
        refreshEntity:
          typeof item.refresh_entity === "string" && item.refresh_entity.trim()
            ? item.refresh_entity.trim()
            : null,
        radarEntity:
          typeof item.radar_entity === "string" && item.radar_entity.trim()
            ? item.radar_entity.trim()
            : null,
        alertEntities,
      });
    }
  }
  return normalized;
}

const DESTRUCTIVE_BUTTON_PATTERN = /\b(restart|reboot|reset|identify|siren|clear|delete|factory|erase)\b/i;
const REFRESH_BUTTON_PATTERN = /\b(refresh|update|force_update|reload|sync|opdater|genindlaes|genindlæs)\b/i;
const WEATHER_RADAR_PATTERN =
  /(weather_radar|rain_radar|precip_radar|nedboer|nedbør|buienradar|rainviewer|dmi_radar|met_radar|radar|satellite_weather)/i;

/**
 * Checks whether a sibling button.* entity on a weather device is a manual refresh button
 * (e.g. Dynamic Weather's manual refresh button entity) while excluding destructive buttons.
 */
export function isWeatherRefreshButtonCandidate(hass, entityId, entityEntry = null) {
  if (!entityId || !entityId.startsWith("button.") || !hass?.states?.[entityId]) {
    return false;
  }
  const entry = entityEntry || hass?.entities?.[entityId];
  const stateObj = hass.states[entityId];
  const haystack = [
    entry?.translation_key || "",
    entityId.split(".")[1] || "",
    stateObj?.attributes?.friendly_name || "",
  ]
    .join(" ")
    .replaceAll("_", " ")
    .toLowerCase();
  if (DESTRUCTIVE_BUTTON_PATTERN.test(haystack)) {
    return false;
  }
  return REFRESH_BUTTON_PATTERN.test(haystack);
}

/**
 * Identifies whether a camera.* or image.* entity is a weather/rain radar feed
 * so it can be used by the Weather view and excluded from Security cameras.
 */
export function isWeatherRadarCameraEntity(hass, entityId, weatherDeviceIdSet = null) {
  if (!entityId || (!entityId.startsWith("camera.") && !entityId.startsWith("image."))) {
    return false;
  }
  const entry = hass?.entities?.[entityId];
  const platformLower = String(entry?.platform || "").toLowerCase();
  if (
    platformLower === "dynamic_weather" ||
    platformLower === "dmi" ||
    platformLower === "buienradar" ||
    platformLower === "rainviewer" ||
    platformLower === "bom" ||
    platformLower === "nws"
  ) {
    return true;
  }
  if (weatherDeviceIdSet && entry?.device_id && weatherDeviceIdSet.has(entry.device_id)) {
    return true;
  }
  const stateObj = hass?.states?.[entityId];
  const haystack = `${entityId} ${stateObj?.attributes?.friendly_name || ""}`.toLowerCase();
  return WEATHER_RADAR_PATTERN.test(haystack);
}

/**
 * Builds a coordinate-locked interactive Windy rain forecast or live radar embed URL (zero API key required).
 * - mode "rain" (default): forward-looking precipitation forecast (ECMWF) hour-by-hour.
 * - mode "radar": live observed Doppler rain radar.
 */
export function buildWindyRadarEmbedUrl(latitude, longitude, mode = "rain") {
  const latNum = Number(latitude);
  const lonNum = Number(longitude);
  if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
    return "";
  }
  const latStr = latNum.toFixed(3);
  const lonStr = lonNum.toFixed(3);
  const isRadarMode = mode === "radar";
  const params = new URLSearchParams({
    lat: latStr,
    lon: lonStr,
    detailLat: latStr,
    detailLon: lonStr,
    width: "650",
    height: "420",
    zoom: "8",
    level: "surface",
    overlay: isRadarMode ? "radar" : "rain",
    product: isRadarMode ? "radar" : "ecmwf",
    menu: "",
    message: "true",
    marker: "true",
    calendar: "now",
    pressure: "",
    type: "map",
    location: "coordinates",
    detail: "",
    metricWind: "default",
    metricTemp: "default",
    ...(isRadarMode ? { radarRange: "-1" } : {}),
  });
  return `https://embed.windy.com/embed2.html?${params.toString()}`;
}

/**
 * Computes a clean, user-friendly geographic subtitle (zone and/or region) for a location.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} location - Location metadata object.
 * @returns {string} Subtitle string (may be empty).
 */
export function resolveLocationContextLabel(hass, location) {
  if (!location) {
    return "";
  }
  const parts = [];
  const personId = location.trackedPersonId;
  if (personId && hass?.states?.[personId]) {
    const rawPersonState = String(hass.states[personId].state || "").trim();
    if (
      rawPersonState &&
      !["not_home", "unknown", "unavailable"].includes(rawPersonState.toLowerCase())
    ) {
      let zoneLabel = rawPersonState;
      if (rawPersonState.toLowerCase() === "home") {
        zoneLabel = hass.states["zone.home"]?.attributes?.friendly_name || rawPersonState;
      }
      if (zoneLabel && zoneLabel.toLowerCase() !== String(location.name || "").toLowerCase()) {
        parts.push(zoneLabel);
      }
    }
  }
  const regionName = String(location.regionName || "").trim();
  const regionNameLower = regionName.toLowerCase();
  if (
    regionName &&
    !["outside_denmark", "unknown", "unavailable", "none"].includes(regionNameLower) &&
    !parts.some((part) => part.toLowerCase() === regionNameLower) &&
    regionNameLower !== String(location.name || "").toLowerCase()
  ) {
    parts.push(regionName);
  }
  return parts.join(" · ");
}

/**
 * Discovers, classifies, orders, and alert-pairs all weather locations relevant to the active user.
 *
 * Ordering:
 * 1. Current user's dynamic weather location (if available)
 * 2. Home / primary static weather location
 * 3. Remaining static weather locations
 * Other household members' dynamic person-tracked weather devices are automatically hidden
 * unless explicitly included via config.locations without a different `person:` binding.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [config={}] - Weather card or strategy config.
 * @returns {{
 *   locations: Array<Object>,
 *   defaultLocation: Object|null,
 *   userDynamicLocation: Object|null,
 *   homeLocation: Object|null,
 *   currentUserPersonId: string|null,
 * }} Resolved location model with paired alert entity IDs and active warnings.
 */
export function discoverWeatherLocations(hass, config = {}) {
  if (!hass?.states) {
    return {
      locations: [],
      defaultLocation: null,
      userDynamicLocation: null,
      homeLocation: null,
      currentUserPersonId: null,
    };
  }

  const excludedEntities = new Set(config?.excluded_entities || config?.exclusions?.entities || []);
  const excludedLabels = new Set(config?.excluded_labels || config?.exclusions?.labels || []);
  const vehicleLabel = String(
    config?.vehicle_label || config?.vehicles?.label || "vehicle"
  ).toLowerCase();
  const configuredHomeEntity =
    config?.home_weather_entity || config?.weather?.entity || config?.entity || null;
  const configuredLocations = normalizeConfiguredLocations(
    config?.locations || config?.weather?.locations || []
  );
  const currentUserPersonId = resolveCurrentUserPersonId(hass);

  // Gather all visible weather.* entities in HA so we also know all weather device_ids.
  const allVisibleWeatherIds = Object.keys(hass.states)
    .filter(
      (entityId) =>
        entityId.startsWith("weather.") &&
        isEntityAllowed(hass, entityId, excludedEntities, excludedLabels)
    )
    .sort((idA, idB) => {
      const nameA = hass.states[idA]?.attributes?.friendly_name || idA;
      const nameB = hass.states[idB]?.attributes?.friendly_name || idB;
      return String(nameA).localeCompare(String(nameB));
    });

  const configuredMap = new Map(configuredLocations.map((entry) => [entry.entity, entry]));
  const explicitAlertEntityIds = new Set(
    configuredLocations.flatMap((entry) => entry.alertEntities || [])
  );

  // Build candidate weather entity list.
  let candidateEntityIds = [];
  if (configuredLocations.length > 0) {
    for (const entry of configuredLocations) {
      if (!isEntityAllowed(hass, entry.entity, excludedEntities, excludedLabels)) {
        continue;
      }
      if (entry.person && currentUserPersonId && entry.person !== currentUserPersonId) {
        continue;
      }
      if (entry.person && !currentUserPersonId) {
        continue;
      }
      candidateEntityIds.push(entry.entity);
    }
    // Still surface the current user's auto-discovered dynamic weather first if not explicitly excluded.
    if (currentUserPersonId) {
      for (const weatherId of allVisibleWeatherIds) {
        if (candidateEntityIds.includes(weatherId)) {
          continue;
        }
        const attrs = hass.states[weatherId]?.attributes || {};
        if (attrs.tracked_entity === currentUserPersonId) {
          candidateEntityIds.unshift(weatherId);
        }
      }
    }
  } else {
    candidateEntityIds = [...allVisibleWeatherIds];
  }

  // Classify each candidate location.
  const rawLocations = [];
  for (const entityId of candidateEntityIds) {
    const stateObject = hass.states[entityId];
    if (!stateObject) {
      continue;
    }
    const attrs = stateObject.attributes || {};
    const entityEntry = hass.entities?.[entityId];
    const configEntry = configuredMap.get(entityId) || null;
    const trackingMode = String(attrs.tracking_mode || "").toLowerCase();
    const trackedEntity = typeof attrs.tracked_entity === "string" ? attrs.tracked_entity : null;
    const trackedPersonId =
      configEntry?.person ||
      (trackedEntity && trackedEntity.startsWith("person.") ? trackedEntity : null);
    const isDynamic =
      trackingMode === "dynamic" || Boolean(trackedPersonId);
    const isCurrentUserDynamic = Boolean(
      isDynamic && currentUserPersonId && trackedPersonId === currentUserPersonId
    );
    const isOtherPersonDynamic = Boolean(
      isDynamic && trackedPersonId && trackedPersonId !== currentUserPersonId
    );

    // Hide other household members' dynamic devices unless explicitly configured without a mismatched person binding.
    if (isOtherPersonDynamic && !configEntry) {
      continue;
    }

    const friendlyName = String(attrs.friendly_name || entityId).trim();
    const regionCode = String(attrs.region_code || "").trim();
    const regionName = String(attrs.region_name || "").trim();
    const configCoords =
      configEntry?.latitude != null && configEntry?.longitude != null
        ? { latitude: configEntry.latitude, longitude: configEntry.longitude }
        : { latitude: null, longitude: null };
    const weatherCoords = extractCoordinatesFromAttributes(attrs);
    const personCoords = trackedPersonId
      ? extractCoordinatesFromAttributes(hass.states?.[trackedPersonId]?.attributes)
      : { latitude: null, longitude: null };
    const trackedEntityCoords = trackedEntity
      ? extractCoordinatesFromAttributes(hass.states?.[trackedEntity]?.attributes)
      : { latitude: null, longitude: null };
    const resolvedCoords =
      configCoords.latitude !== null
        ? configCoords
        : weatherCoords.latitude !== null
          ? weatherCoords
          : personCoords.latitude !== null
            ? personCoords
            : trackedEntityCoords;
    const timezone =
      configEntry?.timezone ||
      normalizeTimeZone(attrs.timezone || attrs.time_zone) ||
      null;

    rawLocations.push({
      entityId,
      deviceId: entityEntry?.device_id || null,
      configName: configEntry?.name || null,
      name: configEntry?.name || friendlyName,
      friendlyName,
      isDynamic,
      isCurrentUserDynamic,
      trackedEntity,
      trackedPersonId,
      isConfiguredHome: Boolean(configEntry?.isHome),
      includeOutdoorSensors: configEntry ? configEntry.includeOutdoorSensors : null,
      explicitAlertEntities: (configEntry?.alertEntities || []).filter((alertId) =>
        isEntityAllowed(hass, alertId, excludedEntities, excludedLabels)
      ),
      regionCode,
      regionName,
      latitude: resolvedCoords.latitude,
      longitude: resolvedCoords.longitude,
      timezone,
      uvEntityId: null,
      refreshButtonEntityId:
        configEntry?.refreshEntity &&
        isEntityAllowed(hass, configEntry.refreshEntity, excludedEntities, excludedLabels)
          ? configEntry.refreshEntity
          : null,
      radarEntityId:
        configEntry?.radarEntity &&
        isEntityAllowed(hass, configEntry.radarEntity, excludedEntities, excludedLabels)
          ? configEntry.radarEntity
          : null,
      alertEntityIds: [],
      activeAlerts: [],
      highestAlertLevel: "none",
      highestAlertRank: 1,
    });
  }

  // Determine which location is the Home (static) location.
  let homeLocation =
    rawLocations.find((loc) => loc.isConfiguredHome) ||
    rawLocations.find(
      (loc) => configuredHomeEntity && loc.entityId === configuredHomeEntity && !loc.isDynamic
    ) ||
    rawLocations.find((loc) => loc.trackedEntity === "zone.home") ||
    rawLocations.find(
      (loc) =>
        !loc.isDynamic &&
        (loc.entityId.toLowerCase().includes("home") ||
          loc.entityId.toLowerCase().includes("hjem") ||
          loc.name.toLowerCase() === "home" ||
          loc.name.toLowerCase() === "hjem")
    ) ||
    rawLocations.find((loc) => !loc.isDynamic) ||
    rawLocations[0] ||
    null;

  const homeConfigCoords = extractCoordinatesFromAttributes(hass.config);
  const homeZoneCoords = extractCoordinatesFromAttributes(hass.states?.["zone.home"]?.attributes);
  const fallbackHomeCoords =
    homeConfigCoords.latitude !== null ? homeConfigCoords : homeZoneCoords;
  const homeTimeZone = normalizeTimeZone(hass.config?.time_zone);

  for (const loc of rawLocations) {
    loc.isHome = Boolean(homeLocation && loc.entityId === homeLocation.entityId);
    if (loc.isHome) {
      if (loc.latitude === null || loc.longitude === null) {
        loc.latitude = fallbackHomeCoords.latitude;
        loc.longitude = fallbackHomeCoords.longitude;
      }
      if (!loc.timezone) {
        loc.timezone = homeTimeZone;
      }
    }
    if (loc.includeOutdoorSensors === null) {
      // Home static location always gets outdoor sensors; dynamic user also gets them while at home.
      const isUserAtHome =
        loc.isCurrentUserDynamic &&
        loc.trackedPersonId &&
        String(hass.states?.[loc.trackedPersonId]?.state || "").toLowerCase() === "home";
      loc.includeOutdoorSensors = loc.isHome || Boolean(isUserAtHome);
    }
  }

  // Order locations: current user dynamic first, then Home static, then remaining locations (preserve explicit order if configured).
  if (configuredLocations.length === 0) {
    rawLocations.sort((locA, locB) => {
      const rankA = locA.isCurrentUserDynamic ? 0 : locA.isHome ? 1 : 2;
      const rankB = locB.isCurrentUserDynamic ? 0 : locB.isHome ? 1 : 2;
      if (rankA !== rankB) {
        return rankA - rankB;
      }
      return locA.name.localeCompare(locB.name);
    });
  }

  // Collect all weather device IDs across ALL visible weather entities (including other people's devices)
  // so another person's dynamic alert sensor does not get misclassified as a standalone Home alert!
  const allWeatherDeviceIds = new Set();
  for (const weatherId of allVisibleWeatherIds) {
    const devId = hass.entities?.[weatherId]?.device_id;
    if (devId) {
      allWeatherDeviceIds.add(devId);
    }
  }

  // Discover all visible weather alert entities in HA.
  const allAlertCandidates = [];
  for (const entityId of Object.keys(hass.states)) {
    if (!isEntityAllowed(hass, entityId, excludedEntities, excludedLabels)) {
      continue;
    }
    if (
      isWeatherAlertCandidate(
        hass,
        entityId,
        allWeatherDeviceIds,
        explicitAlertEntityIds,
        vehicleLabel
      )
    ) {
      allAlertCandidates.push({
        entityId,
        deviceId: hass.entities?.[entityId]?.device_id || null,
        isBinary: entityId.startsWith("binary_sensor."),
      });
    }
  }

  const claimedAlertIds = new Set();

  // Pass 1: Explicit per-location alert_entities.
  for (const loc of rawLocations) {
    for (const alertId of loc.explicitAlertEntities) {
      if (!loc.alertEntityIds.includes(alertId)) {
        loc.alertEntityIds.push(alertId);
      }
      claimedAlertIds.add(alertId);
    }
  }

  // Pass 2: Same-device pairing (prefer binary_sensor over enum warning-level sensor on the same device).
  const locationByDeviceId = new Map();
  for (const loc of rawLocations) {
    if (loc.deviceId && !locationByDeviceId.has(loc.deviceId)) {
      locationByDeviceId.set(loc.deviceId, loc);
    }
  }

  // Pair sibling UV index sensor, manual refresh button, and radar camera/image on the same weather device.
  if (locationByDeviceId.size > 0 && hass.entities) {
    for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
      if (!entityEntry?.device_id) {
        continue;
      }
      const ownerLocation = locationByDeviceId.get(entityEntry.device_id);
      if (!ownerLocation) {
        continue;
      }
      if (!isEntityAllowed(hass, entityId, excludedEntities, excludedLabels)) {
        continue;
      }

      if (entityId.startsWith("sensor.") && !ownerLocation.uvEntityId) {
        const stateObj = hass.states?.[entityId];
        const translationKeyLower = String(entityEntry.translation_key || "").toLowerCase();
        const idLower = entityId.toLowerCase();
        const unitLower = String(stateObj?.attributes?.unit_of_measurement || "").toLowerCase();
        const isUvSensor =
          translationKeyLower === "uv_index" ||
          idLower.endsWith("_uv_index") ||
          idLower.includes("uv_index") ||
          unitLower === "uv index";
        if (isUvSensor) {
          ownerLocation.uvEntityId = entityId;
        }
        continue;
      }

      if (entityId.startsWith("button.") && !ownerLocation.refreshButtonEntityId) {
        if (isWeatherRefreshButtonCandidate(hass, entityId, entityEntry)) {
          ownerLocation.refreshButtonEntityId = entityId;
        }
        continue;
      }

      if (
        (entityId.startsWith("camera.") || entityId.startsWith("image.")) &&
        !ownerLocation.radarEntityId
      ) {
        ownerLocation.radarEntityId = entityId;
      }
    }
  }

  // Fallback radar entity: explicit top-level radar_entity or standalone weather radar camera/image.
  const explicitGlobalRadar =
    typeof config?.radar_entity === "string" &&
    config.radar_entity.trim() &&
    isEntityAllowed(hass, config.radar_entity.trim(), excludedEntities, excludedLabels)
      ? config.radar_entity.trim()
      : null;
  const standaloneRadarEntityId =
    explicitGlobalRadar ||
    Object.keys(hass.states || {}).find(
      (entityId) =>
        (entityId.startsWith("camera.") || entityId.startsWith("image.")) &&
        isEntityAllowed(hass, entityId, excludedEntities, excludedLabels) &&
        isWeatherRadarCameraEntity(hass, entityId, allWeatherDeviceIds)
    ) ||
    null;

  if (standaloneRadarEntityId) {
    for (const loc of rawLocations) {
      if (!loc.radarEntityId) {
        loc.radarEntityId = standaloneRadarEntityId;
      }
    }
  }
  const alertsByDeviceId = new Map();
  for (const candidate of allAlertCandidates) {
    if (!candidate.deviceId) {
      continue;
    }
    if (!alertsByDeviceId.has(candidate.deviceId)) {
      alertsByDeviceId.set(candidate.deviceId, []);
    }
    alertsByDeviceId.get(candidate.deviceId).push(candidate);
  }

  for (const [deviceId, deviceAlerts] of alertsByDeviceId.entries()) {
    const ownerLocation = locationByDeviceId.get(deviceId);
    // Mark alerts belonging to hidden weather devices (e.g. another person's dynamic device) as claimed so they never leak to Home.
    if (!ownerLocation) {
      if (allWeatherDeviceIds.has(deviceId)) {
        for (const candidate of deviceAlerts) {
          claimedAlertIds.add(candidate.entityId);
        }
      }
      continue;
    }

    const binaryAlerts = deviceAlerts.filter((item) => item.isBinary);
    const chosenAlerts = binaryAlerts.length > 0 ? binaryAlerts : deviceAlerts;
    for (const candidate of chosenAlerts) {
      if (!ownerLocation.alertEntityIds.includes(candidate.entityId)) {
        ownerLocation.alertEntityIds.push(candidate.entityId);
      }
    }
    for (const candidate of deviceAlerts) {
      claimedAlertIds.add(candidate.entityId);
    }
  }

  // Pass 3: Unclaimed standalone alert sensors (e.g. official MeteoAlarm paired with Met.no).
  const standaloneAlerts = allAlertCandidates.filter(
    (candidate) => !claimedAlertIds.has(candidate.entityId)
  );
  for (const candidate of standaloneAlerts) {
    const stateObj = hass.states[candidate.entityId];
    const haystack = [
      candidate.entityId,
      stateObj?.attributes?.friendly_name || "",
      stateObj?.attributes?.areaDesc || "",
      stateObj?.attributes?.region_name || "",
    ]
      .join(" ")
      .toLowerCase();

    const matchedLocations = rawLocations.filter((loc) => {
      const tokens = [loc.name, loc.regionName]
        .map((token) => String(token || "").trim().toLowerCase())
        .filter((token) => token.length >= 3);
      return tokens.some((token) => haystack.includes(token));
    });

    const targetLocation =
      matchedLocations.length === 1 ? matchedLocations[0] : homeLocation || rawLocations[0];
    if (targetLocation && !targetLocation.alertEntityIds.includes(candidate.entityId)) {
      targetLocation.alertEntityIds.push(candidate.entityId);
    }
  }

  // Evaluate live active alerts per location.
  const preferredLanguage = config?.language || null;
  for (const loc of rawLocations) {
    const warnings = [];
    const seenIds = new Set();
    const locationMeta = preferredLanguage ? { ...loc, language: preferredLanguage } : loc;
    for (const alertEntityId of loc.alertEntityIds) {
      const extracted = extractActiveWarningsFromEntity(hass, alertEntityId, locationMeta);
      for (const warning of extracted) {
        if (!seenIds.has(warning.id)) {
          seenIds.add(warning.id);
          warnings.push(warning);
        }
      }
    }
    warnings.sort((a, b) => b.levelRank - a.levelRank);
    loc.activeAlerts = warnings;
    if (warnings.length > 0) {
      loc.highestAlertLevel = warnings[0].level;
      loc.highestAlertRank = warnings[0].levelRank;
    }
  }

  const userDynamicLocation = rawLocations.find((loc) => loc.isCurrentUserDynamic) || null;
  const defaultLocation = userDynamicLocation || homeLocation || rawLocations[0] || null;

  return {
    locations: rawLocations,
    defaultLocation,
    userDynamicLocation,
    homeLocation,
    currentUserPersonId,
  };
}

/**
 * Resolves the primary weather entity for the currently logged-in user
 * (dynamic user weather if available, otherwise Home / first static weather).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {string|null} Weather entity ID or null.
 */
export function resolveUserDefaultWeatherEntity(hass, options = {}) {
  const { defaultLocation } = discoverWeatherLocations(hass, options);
  return defaultLocation?.entityId || null;
}

/**
 * Resolves the static Home weather entity (used for house-level features like vehicle preheat).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {string|null} Static Home weather entity ID or null.
 */
export function resolveHomeStaticWeatherEntity(hass, options = {}) {
  const { homeLocation, defaultLocation } = discoverWeatherLocations(hass, options);
  return homeLocation?.entityId || defaultLocation?.entityId || null;
}

/**
 * Collects deduplicated active weather warnings relevant to the Home view:
 * current user's dynamic location (if any) + Home static location, filtered by min level.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [config={}] - Config including optional home_alert_min_level.
 * @returns {{
 *   warnings: Array<Object>,
 *   highestLevel: "none"|"yellow"|"orange"|"red",
 *   highestRank: number,
 *   targetLocationEntityId: string|null,
 *   targetLocationName: string,
 * }} Deduplicated Home weather alert summary.
 */
export function collectHomeRelevantWeatherAlerts(hass, config = {}) {
  const minLevel = normalizeAlertLevel(
    config?.home_alert_min_level || config?.weather?.home_alert_min_level || "yellow"
  );
  const minRank = Math.max(2, getAlertLevelRank(minLevel));

  const { userDynamicLocation, homeLocation } = discoverWeatherLocations(hass, config);
  const scopeLocations = [];
  if (userDynamicLocation) {
    scopeLocations.push(userDynamicLocation);
  }
  if (
    homeLocation &&
    (!userDynamicLocation || homeLocation.entityId !== userDynamicLocation.entityId)
  ) {
    scopeLocations.push(homeLocation);
  }

  const deduped = [];
  const seenKeys = new Set();

  for (const loc of scopeLocations) {
    for (const warning of loc.activeAlerts || []) {
      if (warning.levelRank < minRank) {
        continue;
      }
      const dedupeKey =
        warning.id ||
        `${warning.regionCode || warning.regionName}:${warning.event || warning.headline}`;
      if (seenKeys.has(dedupeKey)) {
        continue;
      }
      seenKeys.add(dedupeKey);
      deduped.push({
        ...warning,
        isCurrentUserLocation: loc.isCurrentUserDynamic,
        isHomeLocation: loc.isHome,
      });
    }
  }

  deduped.sort((a, b) => {
    if (b.levelRank !== a.levelRank) {
      return b.levelRank - a.levelRank;
    }
    if (a.isCurrentUserLocation !== b.isCurrentUserLocation) {
      return a.isCurrentUserLocation ? -1 : 1;
    }
    return String(a.onset || "").localeCompare(String(b.onset || ""));
  });

  const topWarning = deduped[0] || null;
  return {
    warnings: deduped,
    highestLevel: topWarning ? topWarning.level : "none",
    highestRank: topWarning ? topWarning.levelRank : 1,
    targetLocationEntityId: topWarning ? topWarning.locationEntityId : null,
    targetLocationName: topWarning
      ? topWarning.regionName || topWarning.locationName || ""
      : "",
  };
}

// ============================================================================
// Shared lightweight weather forecast cache for Home ("Right now") & More ("Explore")
// ============================================================================

const WEATHER_TILE_FORECAST_CACHE = new Map();
const WEATHER_TILE_FORECAST_IN_FLIGHT = new Map();
const WEATHER_TILE_FORECAST_TTL_MS = 10 * 60 * 1000;
const WEATHER_FORECAST_CACHE_MAX_ENTRIES = 24;

export function getSharedWeatherForecastEntry(entityId, cacheKey = null) {
  if (cacheKey && WEATHER_TILE_FORECAST_CACHE.has(cacheKey)) {
    return WEATHER_TILE_FORECAST_CACHE.get(cacheKey);
  }
  if (entityId && WEATHER_TILE_FORECAST_CACHE.has(entityId)) {
    return WEATHER_TILE_FORECAST_CACHE.get(entityId);
  }
  return null;
}

export function setSharedWeatherForecastEntry(entityId, entry, cacheKey = null) {
  if (!entry || typeof entry !== "object") {
    return;
  }
  const normalized = {
    hourly: Array.isArray(entry.hourly) ? entry.hourly : [],
    daily: Array.isArray(entry.daily) ? entry.daily : [],
    fetchedAtMs: Number(entry.fetchedAtMs ?? entry.fetchedAt ?? Date.now()),
    entityLastUpdated: String(entry.entityLastUpdated || ""),
  };
  const keysToStore = Array.from(new Set([entityId, cacheKey].filter(Boolean)));
  for (const key of keysToStore) {
    if (
      WEATHER_TILE_FORECAST_CACHE.size >= WEATHER_FORECAST_CACHE_MAX_ENTRIES &&
      !WEATHER_TILE_FORECAST_CACHE.has(key)
    ) {
      const oldestKey = WEATHER_TILE_FORECAST_CACHE.keys().next().value;
      if (oldestKey !== undefined) {
        WEATHER_TILE_FORECAST_CACHE.delete(oldestKey);
      }
    }
    WEATHER_TILE_FORECAST_CACHE.set(key, normalized);
  }
}

export function deleteSharedWeatherForecastEntry(entityId, cacheKey = null) {
  if (entityId) {
    WEATHER_TILE_FORECAST_CACHE.delete(entityId);
  }
  if (cacheKey) {
    WEATHER_TILE_FORECAST_CACHE.delete(cacheKey);
  }
}

const WEATHER_CONDITION_ICONS = {
  "clear-night": "mdi:weather-night",
  cloudy: "mdi:weather-cloudy",
  exceptional: "mdi:alert-circle-outline",
  fog: "mdi:weather-fog",
  hail: "mdi:weather-hail",
  lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy",
  partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring",
  rainy: "mdi:weather-rainy",
  snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy",
  sunny: "mdi:weather-sunny",
  windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

export const WEATHER_CONDITION_LABELS = {
  en: {
    "clear-night": "Clear night",
    cloudy: "Cloudy",
    exceptional: "Exceptional",
    fog: "Fog",
    hail: "Hail",
    lightning: "Lightning",
    "lightning-rainy": "Thunderstorm",
    partlycloudy: "Partly cloudy",
    pouring: "Heavy rain",
    rainy: "Rainy",
    snowy: "Snowy",
    "snowy-rainy": "Sleet",
    sunny: "Sunny",
    windy: "Windy",
    "windy-variant": "Windy & cloudy",
  },
  da: {
    "clear-night": "Klar nat",
    cloudy: "Overskyet",
    exceptional: "Usædvanligt",
    fog: "Tåge",
    hail: "Hagl",
    lightning: "Lyn",
    "lightning-rainy": "Tordenvejr",
    partlycloudy: "Delvist skyet",
    pouring: "Skybrud",
    rainy: "Regn",
    snowy: "Sne",
    "snowy-rainy": "Slud",
    sunny: "Solskin",
    windy: "Blæsende",
    "windy-variant": "Blæsende & skyet",
  },
};

/**
 * Translates a Home Assistant weather condition string into localized Sentence case.
 *
 * @param {string} condition - Weather condition token (e.g. `"partlycloudy"`).
 * @param {string} [language="en"] - Active dashboard language (`"en"` or `"da"`).
 * @returns {string} Localized label or capitalized fallback.
 */
export function translateWeatherCondition(condition, language = "en") {
  const token = String(condition || "").trim().toLowerCase();
  if (!token) {
    return "";
  }
  const dict = WEATHER_CONDITION_LABELS[language] || WEATHER_CONDITION_LABELS.en;
  if (dict[token]) {
    return dict[token];
  }
  if (WEATHER_CONDITION_LABELS.en[token]) {
    return WEATHER_CONDITION_LABELS.en[token];
  }
  return token.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

const PRECIPITATION_CONDITIONS = new Set([
  "rainy",
  "pouring",
  "lightning-rainy",
  "snowy",
  "snowy-rainy",
  "hail",
]);

const SNOW_CONDITIONS = new Set(["snowy", "snowy-rainy", "hail"]);

/**
 * Resolves the Material Design Icon for a Home Assistant weather condition string.
 *
 * @param {string} condition - Weather condition token.
 * @returns {string} MDI icon name.
 */
export function resolveWeatherConditionIcon(condition) {
  return WEATHER_CONDITION_ICONS[String(condition || "").toLowerCase()] || "mdi:weather-partly-cloudy";
}

function formatHourShort(dateMs) {
  const d = new Date(dateMs);
  return `${String(d.getHours()).padStart(2, "0")}:00`;
}

function isForecastSlotWet(slot) {
  if (!slot || typeof slot !== "object") {
    return false;
  }
  const cond = String(slot.condition || "").toLowerCase();
  if (PRECIPITATION_CONDITIONS.has(cond)) {
    return true;
  }
  const mm = Number(slot.precipitation);
  if (Number.isFinite(mm) && mm >= 0.15) {
    return true;
  }
  const prob = Number(slot.precipitation_probability);
  return Number.isFinite(prob) && prob >= 55 && Number.isFinite(mm) && mm > 0;
}

/**
 * Ensures lightweight hourly + daily forecasts are cached for a `weather.*` entity
 * via Home Assistant's `weather.get_forecasts` WebSocket service.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `weather.*` entity ID.
 * @param {Object} [options={}] - Cache options ({ ttlMs, onUpdate }).
 */
export function ensureWeatherForecastsCached(hass, entityId, options = {}) {
  if (!hass || typeof hass.callWS !== "function" || !entityId) {
    return;
  }
  const stateObj = hass.states?.[entityId];
  if (!stateObj || stateObj.state === "unavailable" || stateObj.state === "unknown") {
    return;
  }
  const ttlMs = Math.max(60000, Number(options.ttlMs ?? WEATHER_TILE_FORECAST_TTL_MS));
  const nowMs = Date.now();
  const cached = WEATHER_TILE_FORECAST_CACHE.get(entityId);
  if (cached && nowMs - cached.fetchedAtMs < ttlMs) {
    return;
  }

  let pending = WEATHER_TILE_FORECAST_IN_FLIGHT.get(entityId);
  if (pending) {
    if (typeof options.onUpdate === "function") {
      pending.listeners.add(options.onUpdate);
    }
    return;
  }

  const listeners = new Set();
  if (typeof options.onUpdate === "function") {
    listeners.add(options.onUpdate);
  }
  pending = { listeners };
  WEATHER_TILE_FORECAST_IN_FLIGHT.set(entityId, pending);

  const supportedFeatures = Number(stateObj?.attributes?.supported_features || 0);
  const supportsDaily = supportedFeatures === 0 || (supportedFeatures & 1) !== 0;
  const supportsHourly = supportedFeatures === 0 || (supportedFeatures & 2) !== 0;
  const supportsTwiceDaily = (supportedFeatures & 4) !== 0;

  const fetchOne = async (forecastType) => {
    try {
      const wsResult = await hass.callWS({
        type: "call_service",
        domain: "weather",
        service: "get_forecasts",
        service_data: { type: forecastType },
        target: { entity_id: entityId },
        return_response: true,
      });
      const responseObj = wsResult?.response ?? wsResult;
      const list = responseObj?.[entityId]?.forecast;
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  };

  Promise.all([
    supportsHourly ? fetchOne("hourly") : Promise.resolve([]),
    supportsDaily
      ? fetchOne("daily")
      : supportsTwiceDaily
        ? fetchOne("twice_daily")
        : Promise.resolve([]),
  ])
    .then(([hourly, daily]) => {
      const hasData = hourly.length > 0 || daily.length > 0;
      const retryCooldownMs = 10000;
      WEATHER_TILE_FORECAST_CACHE.set(entityId, {
        // Never poison the 10-minute cache on transient empty/offline WS responses.
        fetchedAtMs: hasData ? Date.now() : Date.now() - ttlMs + retryCooldownMs,
        hourly,
        daily,
      });
    })
    .catch(() => {
      const retryCooldownMs = 10000;
      WEATHER_TILE_FORECAST_CACHE.set(entityId, {
        fetchedAtMs: Date.now() - ttlMs + retryCooldownMs,
        hourly: [],
        daily: [],
      });
    })
    .finally(() => {
      const completed = WEATHER_TILE_FORECAST_IN_FLIGHT.get(entityId);
      WEATHER_TILE_FORECAST_IN_FLIGHT.delete(entityId);
      if (completed) {
        for (const callback of completed.listeners) {
          try {
            callback();
          } catch {
            // Ignore disconnected callbacks.
          }
        }
      }
    });
}

/**
 * Clears the lightweight tile weather forecast cache (used by unit tests).
 */
export function clearWeatherForecastCache() {
  WEATHER_TILE_FORECAST_CACHE.clear();
  WEATHER_TILE_FORECAST_IN_FLIGHT.clear();
}

/**
 * Resolves compact 4-hour forecast slots, today's High/Low range, and live/upcoming rain status
 * for Bento Weather & Rain tiles across Home and Explore.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `weather.*` entity ID.
 * @param {Object} [options={}] - Options ({ maxHours, nowMs, overrideCache }).
 * @returns {{
 *   hourlySlots: Array<{ timeLabel: string, icon: string, tempText: string, precipText: string, isWet: boolean }>,
 *   highTemp: number|null,
 *   lowTemp: number|null,
 *   precipUnit: string,
 *   rainSummary: {
 *     isRainingNow: boolean,
 *     isRainSoon: boolean,
 *     isSnow: boolean,
 *     precipMm: number|null,
 *     precipProb: number|null,
 *     startsAtTime: string,
 *     endsAtTime: string,
 *     wetHours: Array<{ timeLabel: string, icon: string, tempText: string, precipText: string, isWet: boolean }>
 *   }
 * }} Structured forecast summary.
 */
export function resolveWeatherTileForecast(hass, entityId, options = {}) {
  const stateObj = entityId ? hass?.states?.[entityId] : null;
  const cached = options.overrideCache ?? WEATHER_TILE_FORECAST_CACHE.get(entityId) ?? null;
  const maxHours = Math.max(2, Math.min(6, Number(options.maxHours ?? 4)));
  const nowMs = Number(options.nowMs ?? Date.now());
  const precipUnit = stateObj?.attributes?.precipitation_unit || "mm";

  const rawHourly = Array.isArray(cached?.hourly)
    ? cached.hourly
    : Array.isArray(stateObj?.attributes?.forecast)
      ? stateObj.attributes.forecast
      : [];
  const rawDaily = Array.isArray(cached?.daily) ? cached.daily : [];

  const parsedHourly = rawHourly
    .map((entry) => {
      const startMs = new Date(entry?.datetime).getTime();
      if (Number.isNaN(startMs)) return null;
      return { ...entry, startMs };
    })
    .filter(Boolean)
    .sort((a, b) => a.startMs - b.startMs);

  // Include slots from the current hour forward (up to 45m grace for the active hour slot).
  const upcomingHourly = parsedHourly.filter((slot) => slot.startMs >= nowMs - 45 * 60 * 1000);
  const toSlotView = (slot) => {
    const tVal = Number(slot.temperature);
    const mmVal = Number(slot.precipitation);
    const probVal = Number(slot.precipitation_probability);
    let precipText = "";
    if (Number.isFinite(mmVal) && mmVal >= 0.1) {
      precipText = `${mmVal < 1 ? mmVal.toFixed(1) : Math.round(mmVal * 10) / 10} ${precipUnit}`;
    } else if (Number.isFinite(probVal) && probVal >= 25) {
      precipText = `${Math.round(probVal)}%`;
    }
    return {
      timeLabel: formatHourShort(slot.startMs),
      icon: resolveWeatherConditionIcon(slot.condition),
      tempText: Number.isFinite(tVal) ? `${Math.round(tVal)}°` : "",
      precipText,
      isWet: isForecastSlotWet(slot),
    };
  };

  const hourlySlots = upcomingHourly.slice(0, maxHours).map(toSlotView);

  // Resolve today's High / Low temperature from daily[0] or 24h hourly window.
  let highTemp = null;
  let lowTemp = null;
  if (rawDaily.length > 0) {
    const todayEntry = rawDaily[0];
    const h = Number(todayEntry?.temperature);
    const l = Number(todayEntry?.templow);
    if (Number.isFinite(h)) highTemp = Math.round(h);
    if (Number.isFinite(l)) lowTemp = Math.round(l);
  }
  if ((highTemp === null || lowTemp === null) && upcomingHourly.length >= 2) {
    const next24 = upcomingHourly
      .slice(0, 24)
      .map((s) => Number(s.temperature))
      .filter(Number.isFinite);
    if (next24.length >= 2) {
      if (highTemp === null) highTemp = Math.round(Math.max(...next24));
      if (lowTemp === null) lowTemp = Math.round(Math.min(...next24));
    }
  }

  // Evaluate live + next-2-hour rain/snow status.
  const currentCond = String(stateObj?.state || "").toLowerCase();
  const currentPrecip = Number(stateObj?.attributes?.precipitation);
  const firstUpcoming = upcomingHourly[0] || null;
  const firstIsNow = firstUpcoming && Math.abs(firstUpcoming.startMs - nowMs) <= 45 * 60 * 1000;

  const isRainingNow =
    PRECIPITATION_CONDITIONS.has(currentCond) ||
    (Number.isFinite(currentPrecip) && currentPrecip >= 0.15) ||
    Boolean(firstIsNow && isForecastSlotWet(firstUpcoming));

  const nearWindowSlots = upcomingHourly.filter(
    (slot) => slot.startMs > nowMs - 45 * 60 * 1000 && slot.startMs <= nowMs + 2.5 * 3600000
  );
  const firstWetSlot = nearWindowSlots.find((slot) => isForecastSlotWet(slot)) || null;
  const isRainSoon = !isRainingNow && Boolean(firstWetSlot);

  const isSnow =
    SNOW_CONDITIONS.has(currentCond) ||
    Boolean(firstWetSlot && SNOW_CONDITIONS.has(String(firstWetSlot.condition || "").toLowerCase()));

  let precipMm = Number.isFinite(currentPrecip) && currentPrecip > 0 ? currentPrecip : null;
  let precipProb = null;
  if (firstWetSlot) {
    const mm = Number(firstWetSlot.precipitation);
    const prob = Number(firstWetSlot.precipitation_probability);
    if (precipMm === null && Number.isFinite(mm) && mm > 0) precipMm = mm;
    if (Number.isFinite(prob) && prob > 0) precipProb = Math.round(prob);
  }

  const startsAtTime = isRainSoon && firstWetSlot ? formatHourShort(firstWetSlot.startMs) : "";
  let endsAtTime = "";
  if (isRainingNow && upcomingHourly.length >= 2) {
    const dryIndex = upcomingHourly.findIndex(
      (slot, idx) => idx > 0 && slot.startMs > nowMs && !isForecastSlotWet(slot)
    );
    if (dryIndex > 0) {
      endsAtTime = formatHourShort(upcomingHourly[dryIndex].startMs);
    }
  }

  return {
    hourlySlots,
    highTemp,
    lowTemp,
    precipUnit,
    rainSummary: {
      isRainingNow,
      isRainSoon,
      isSnow,
      precipMm,
      precipProb,
      startsAtTime,
      endsAtTime,
      wetHours: upcomingHourly.slice(0, 4).map(toSlotView),
    },
  };
}
