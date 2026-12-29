/**
 * Entity capability guards based on Home Assistant standard supported_features bitmasks and attributes.
 */

const BRIGHTNESS_COLOR_MODES = new Set([
  "brightness",
  "color_temp",
  "hs",
  "rgb",
  "rgbw",
  "rgbww",
  "xy",
]);

const COVER_FEATURE_OPEN = 1;
const COVER_FEATURE_CLOSE = 2;
const COVER_FEATURE_SET_POSITION = 4;

const MEDIA_FEATURE_PAUSE = 1;
const MEDIA_FEATURE_VOLUME_SET = 4;
const MEDIA_FEATURE_PLAY = 16384;

const CLIMATE_FEATURE_TARGET_TEMPERATURE = 1;
const CLIMATE_FEATURE_TARGET_HUMIDITY = 4;
const FAN_FEATURE_SET_SPEED = 1;

/**
 * Returns live state object for an entity, or null when missing.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {Object|null} State object or null.
 */
export function getEntityState(hass, entityId) {
  return hass?.states?.[entityId] || null;
}

export function supportsLightColorTemp(hass, entityId) {
  const attributes = getEntityState(hass, entityId)?.attributes;
  if (!attributes) {
    return false;
  }
  if (Array.isArray(attributes.supported_color_modes)) {
    return attributes.supported_color_modes.includes("color_temp");
  }
  return attributes.color_temp_kelvin !== undefined;
}

/**
 * Checks whether a climate entity supports target humidity control (HA 2026.9+).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Climate entity ID.
 * @returns {boolean} True when TARGET_HUMIDITY is supported.
 */
export function supportsClimateTargetHumidity(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & CLIMATE_FEATURE_TARGET_HUMIDITY) !== 0;
}

/**
 * Checks whether a light entity supports brightness control.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Light entity ID.
 * @returns {boolean} True when brightness is supported.
 */
export function supportsLightBrightness(hass, entityId) {
  const attributes = getEntityState(hass, entityId)?.attributes;
  if (!attributes) {
    return false;
  }

  if (Array.isArray(attributes.supported_color_modes)) {
    return attributes.supported_color_modes.some((mode) => BRIGHTNESS_COLOR_MODES.has(mode));
  }

  return attributes.brightness !== undefined;
}

/**
 * Groups light entities into dimmable (2-row slider tiles) first and on/off-only
 * (1-row compact tiles) second while preserving the input order within each group.
 * Prevents ragged CSS Grid holes when mixing tall and short light tiles.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} lightEntityIds - Ordered light entity IDs.
 * @returns {Array<string>} Grouped light entity IDs.
 */
export function groupLightsByBrightnessSupport(hass, lightEntityIds) {
  if (!Array.isArray(lightEntityIds) || lightEntityIds.length <= 1) {
    return Array.isArray(lightEntityIds) ? [...lightEntityIds] : [];
  }
  const dimmable = [];
  const onOffOnly = [];
  for (const entityId of lightEntityIds) {
    if (supportsLightBrightness(hass, entityId)) {
      dimmable.push(entityId);
    } else {
      onOffOnly.push(entityId);
    }
  }
  return [...dimmable, ...onOffOnly];
}

/**
 * Checks whether a cover entity supports position slider control.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Cover entity ID.
 * @returns {boolean} True when SET_POSITION is supported.
 */
export function supportsCoverPosition(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & COVER_FEATURE_SET_POSITION) !== 0;
}

/**
 * Checks whether a cover entity supports open/close commands.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Cover entity ID.
 * @returns {boolean} True when open or close is supported.
 */
export function supportsCoverOpenClose(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & (COVER_FEATURE_OPEN | COVER_FEATURE_CLOSE)) !== 0;
}

/**
 * Checks whether a media_player entity supports volume slider control.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Media player entity ID.
 * @returns {boolean} True when VOLUME_SET is supported.
 */
export function supportsMediaVolume(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & MEDIA_FEATURE_VOLUME_SET) !== 0;
}

/**
 * Checks whether a media_player entity supports play/pause commands.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Media player entity ID.
 * @returns {boolean} True when PLAY or PAUSE is supported.
 */
export function supportsMediaPlayback(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & (MEDIA_FEATURE_PAUSE | MEDIA_FEATURE_PLAY)) !== 0;
}

/**
 * Checks whether a climate entity supports target temperature control.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Climate entity ID.
 * @returns {boolean} True when TARGET_TEMPERATURE is supported.
 */
export function supportsClimateTargetTemperature(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & CLIMATE_FEATURE_TARGET_TEMPERATURE) !== 0;
}

/**
 * Checks whether a fan entity exposes preset modes.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Fan entity ID.
 * @returns {boolean} True when preset_modes is non-empty.
 */
export function supportsFanPresetModes(hass, entityId) {
  const presetModes = getEntityState(hass, entityId)?.attributes?.preset_modes;
  return Array.isArray(presetModes) && presetModes.length > 0;
}

/**
 * Checks whether a fan entity supports speed percentage control.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Fan entity ID.
 * @returns {boolean} True when SET_SPEED is supported.
 */
export function supportsFanSpeed(hass, entityId) {
  const supportedFeatures = Number(getEntityState(hass, entityId)?.attributes?.supported_features || 0);
  return (supportedFeatures & FAN_FEATURE_SET_SPEED) !== 0;
}
