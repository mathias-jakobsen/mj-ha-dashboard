/**
 * Shared entity visibility, area resolution, and formatting utilities
 * for Right now quick-launcher domain resolvers.
 */

import { resolveSensorEffectiveAreaId } from "../../strategy/helpers/integrations.js";
import { localizeAreaName } from "../../strategy/helpers/localization.js";
import { getDeviceHierarchy as getDeviceChainForId } from "./ui_helpers.js";

export function resolveEntityAreaWithParents(hass, entityEntry, entityId = "") {
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  const chain = getDeviceChainForId(hass, entityEntry?.device_id);
  const deviceAreaId = chain.find((dev) => dev.area_id)?.area_id || null;
  if (deviceAreaId) {
    return deviceAreaId;
  }
  return entityId ? resolveSensorEffectiveAreaId(hass, entityId) : null;
}

const METRIC_SUFFIX_PATTERNS_BY_CLASS = {
  humidity:
    /[\s·\-–—:]*(?:relative\s+humidity|humidity|luftfugtighed|fugtighed|fugt)(?:\s+sensor)?$/i,
  carbon_dioxide:
    /[\s·\-–—:]*(?:carbon\s+dioxide|kuldioxid|co2)(?:\s+sensor)?$/i,
  pm25: /[\s·\-–—:]*(?:pm\s*2\.?5|particulate(?:\s+matter)?|finpartikler)(?:\s+sensor)?$/i,
  aqi: /[\s·\-–—:]*(?:air\s+quality(?:\s+index)?|luftkvalitet|aqi)(?:\s+sensor)?$/i,
  temperature: /[\s·\-–—:]*(?:temperature|temperatur|temp\.?)(?:\s+sensor)?$/i,
};

/**
 * Strips redundant metric suffixes from a sensor's friendly name when the tile subtitle
 * already displays that metric (e.g. `"Bathroom Humidity"` + `"76% humidity"` -> `"Bathroom"`).
 *
 * @param {string} rawName - Original sensor friendly name.
 * @param {string} [deviceClass=""] - Home Assistant sensor `device_class`.
 * @returns {string} Cleaned title without redundant metric wording.
 */
export function stripRedundantMetricSuffix(rawName, deviceClass = "") {
  const trimmed = String(rawName || "").trim();
  if (!trimmed) {
    return "";
  }
  const pattern = METRIC_SUFFIX_PATTERNS_BY_CLASS[String(deviceClass || "").toLowerCase()];
  if (!pattern) {
    return trimmed;
  }
  const cleaned = trimmed.replace(pattern, "").trim();
  return cleaned.length >= 2 ? cleaned : trimmed;
}

/**
 * Resolves a clean, non-redundant tile title and effective area ID for sensor-driven
 * Right now Bento tiles (such as high humidity or CO2 alerts) — working identically both
 * with Dynamic Areas aggregate sensors (`scope_type: "area"` + `scope_id`) and standard
 * standalone Home Assistant sensors.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string} sensorId - Sensor entity ID.
 * @param {string} deviceClass - Sensor `device_class`.
 * @param {string} fallbackTitle - Localized generic fallback title.
 * @param {string} [language="en"] - Active UI language.
 * @returns {{ areaId: string|null, title: string }}
 */
export function resolveRightNowSensorTileTitle(
  hass,
  sensorId,
  deviceClass,
  fallbackTitle,
  language = "en",
  optionsOrConfig = null
) {
  const entityEntry = hass?.entities?.[sensorId];
  const areaId = resolveEntityAreaWithParents(hass, entityEntry, sensorId);
  const areaEntry = areaId ? hass?.areas?.[areaId] : null;
  if (areaEntry?.name) {
    const localized =
      localizeAreaName(areaEntry, optionsOrConfig || {}, language) || areaEntry.name;
    return { areaId, title: String(localized).trim() };
  }
  const rawFriendly = String(hass?.states?.[sensorId]?.attributes?.friendly_name || "").trim();
  const stripped = stripRedundantMetricSuffix(rawFriendly, deviceClass);
  return { areaId: areaId || null, title: stripped || fallbackTitle };
}

export function isQuickLauncherEntityVisible(hass, entityId, excludedSet) {
  if (!entityId || excludedSet.has(entityId)) {
    return false;
  }
  if (!hass?.states?.[entityId]) {
    return false;
  }
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry) {
    if (
      entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null
    ) {
      return false;
    }
    if (entityEntry.device_id) {
      const chain = getDeviceChainForId(hass, entityEntry.device_id);
      if (chain.some((dev) => dev.disabled_by != null)) {
        return false;
      }
    }
  }
  return true;
}

export function formatPriceValue(rawState, unit) {
  const numericValue = Number(rawState);
  if (Number.isNaN(numericValue)) {
    return String(rawState ?? "");
  }
  const formatted = numericValue.toFixed(2);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatShortTime(isoDateString) {
  if (!isoDateString) {
    return "";
  }
  const parsed = new Date(isoDateString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}
