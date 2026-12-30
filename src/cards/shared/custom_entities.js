/**
 * Pure custom-entity schema, domain-smart state/action helpers, active-rule evaluation,
 * and feature-rich Home Assistant entity search/filter indexing.
 *
 * Shared across Home header chips (`mj-home-badges-card`), Right now Bento tiles
 * (`mj-quick-launcher-card`), and the "+ Add" custom entity picker (`custom_entity_picker.js`).
 */

import { getDeviceHierarchy, resolveEntityDisplayName } from "./ui_helpers.js";

export const CUSTOM_ENTITY_KEY_PREFIX = "custom:";

export const CUSTOM_ENTITY_COLORS = [
  "primary",
  "blue",
  "teal",
  "green",
  "amber",
  "orange",
  "red",
  "purple",
  "neutral",
];

export const CUSTOM_ENTITY_COLOR_TOKENS = {
  primary: {
    fg: "var(--primary-color, #03a9f4)",
    bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",
  },
  blue: {
    fg: "var(--info-color, #2196f3)",
    bg: "rgba(var(--rgb-info-color, 33, 150, 243), 0.16)",
  },
  teal: {
    fg: "var(--teal-color, #26a69a)",
    bg: "rgba(var(--rgb-teal-color, 38, 166, 154), 0.16)",
  },
  green: {
    fg: "var(--success-color, #4caf50)",
    bg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",
  },
  amber: {
    fg: "var(--amber-color, #ffc107)",
    bg: "rgba(var(--rgb-amber-color, 255, 193, 7), 0.18)",
  },
  orange: {
    fg: "var(--warning-color, #ff9800)",
    bg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",
  },
  red: {
    fg: "var(--error-color, #f44336)",
    bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",
  },
  purple: {
    fg: "var(--purple-color, #9c27b0)",
    bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",
  },
  neutral: {
    fg: "var(--secondary-text-color)",
    bg: "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12)",
  },
};

export const DOMAIN_GROUPS = [
  { id: "all", icon: "mdi:apps", domains: null },
  { id: "sensor", icon: "mdi:gauge", domains: ["sensor"] },
  { id: "binary_sensor", icon: "mdi:radiobox-marked", domains: ["binary_sensor"] },
  { id: "switch", icon: "mdi:toggle-switch-outline", domains: ["switch"] },
  { id: "light", icon: "mdi:lightbulb-outline", domains: ["light"] },
  {
    id: "automation_scene",
    icon: "mdi:play-circle-outline",
    domains: ["scene", "script", "button", "input_button", "automation"],
  },
  {
    id: "helper",
    icon: "mdi:tune-variant",
    domains: [
      "input_boolean",
      "input_select",
      "input_number",
      "input_text",
      "input_datetime",
      "counter",
      "timer",
      "select",
      "number",
    ],
  },
  {
    id: "climate_fan",
    icon: "mdi:thermometer",
    domains: ["climate", "fan", "humidifier", "water_heater"],
  },
  { id: "cover_lock", icon: "mdi:door-closed", domains: ["cover", "lock", "valve"] },
  { id: "media", icon: "mdi:speaker", domains: ["media_player", "remote", "camera"] },
  { id: "other", icon: "mdi:dots-horizontal", domains: [] },
];

const KNOWN_GROUPED_DOMAINS = new Set(
  DOMAIN_GROUPS.flatMap((group) => (Array.isArray(group.domains) ? group.domains : []))
);

const TOGGLEABLE_DOMAINS = new Set(["switch", "light", "input_boolean", "fan", "humidifier"]);
const RUNNABLE_DOMAINS = new Set(["scene", "script", "button", "input_button"]);

const ACTIVE_STATES = new Set([
  "on",
  "open",
  "opening",
  "unlocked",
  "unlocking",
  "playing",
  "buffering",
  "cleaning",
  "mowing",
  "returning",
  "heating",
  "cooling",
  "drying",
  "heat_cool",
  "fan_only",
  "running",
  "active",
  "home",
  "detected",
  "triggered",
  "alarming",
  "armed_away",
  "armed_home",
  "armed_night",
  "armed_vacation",
  "pending",
]);

const PASSIVE_STATES = new Set([
  "",
  "off",
  "idle",
  "none",
  "standby",
  "closed",
  "closing",
  "locked",
  "locking",
  "paused",
  "docked",
  "ok",
  "normal",
  "clear",
  "not_home",
  "away",
  "disarmed",
  "false",
  "0",
  "unknown",
  "unavailable",
]);

const DEFAULT_DOMAIN_ICONS = {
  light: "mdi:lightbulb-outline",
  switch: "mdi:toggle-switch-outline",
  input_boolean: "mdi:toggle-switch-outline",
  sensor: "mdi:eye-outline",
  binary_sensor: "mdi:radiobox-marked",
  climate: "mdi:thermostat",
  fan: "mdi:fan",
  humidifier: "mdi:air-humidifier",
  water_heater: "mdi:water-boiler",
  cover: "mdi:window-shutter",
  lock: "mdi:lock-outline",
  valve: "mdi:pipe-valve",
  scene: "mdi:palette-outline",
  script: "mdi:script-text-play-outline",
  button: "mdi:gesture-tap-button",
  input_button: "mdi:gesture-tap-button",
  automation: "mdi:robot-outline",
  input_select: "mdi:format-list-bulleted",
  select: "mdi:format-list-bulleted",
  input_number: "mdi:ray-vertex",
  number: "mdi:ray-vertex",
  input_text: "mdi:form-textbox",
  input_datetime: "mdi:calendar-clock",
  counter: "mdi:counter",
  timer: "mdi:timer-outline",
  media_player: "mdi:speaker",
  remote: "mdi:remote",
  camera: "mdi:cctv",
  vacuum: "mdi:robot-vacuum",
  lawn_mower: "mdi:robot-mower",
  person: "mdi:account",
  device_tracker: "mdi:map-marker-radius-outline",
  weather: "mdi:weather-partly-cloudy",
  calendar: "mdi:calendar-outline",
  todo: "mdi:checkbox-marked-outline",
  alarm_control_panel: "mdi:shield-home-outline",
  update: "mdi:package-up",
};

const SENSOR_DEVICE_CLASS_ICONS = {
  temperature: "mdi:thermometer",
  humidity: "mdi:water-percent",
  battery: "mdi:battery",
  power: "mdi:flash",
  energy: "mdi:lightning-bolt",
  voltage: "mdi:sine-wave",
  current: "mdi:current-ac",
  illuminance: "mdi:brightness-6",
  moisture: "mdi:water-alert-outline",
  pressure: "mdi:gauge",
  atmospheric_pressure: "mdi:gauge",
  carbon_dioxide: "mdi:molecule-co2",
  pm25: "mdi:air-filter",
  pm10: "mdi:air-filter",
  monetary: "mdi:cash",
  duration: "mdi:timer-outline",
  timestamp: "mdi:clock-outline",
  distance: "mdi:map-marker-distance",
  speed: "mdi:speedometer",
  gas: "mdi:meter-gas-outline",
  water: "mdi:water",
};

const BINARY_SENSOR_DEVICE_CLASS_ICONS = {
  motion: "mdi:motion-sensor",
  occupancy: "mdi:home-account",
  presence: "mdi:home-account",
  door: "mdi:door-closed",
  window: "mdi:window-closed-variant",
  garage_door: "mdi:garage",
  opening: "mdi:door-open",
  lock: "mdi:lock-outline",
  moisture: "mdi:water-alert-outline",
  smoke: "mdi:smoke-detector-variant",
  gas: "mdi:alert-circle-outline",
  safety: "mdi:shield-alert-outline",
  problem: "mdi:alert-circle-outline",
  connectivity: "mdi:wifi",
  plug: "mdi:power-plug-outline",
  battery: "mdi:battery-alert-variant-outline",
  battery_charging: "mdi:battery-charging",
  running: "mdi:play-circle-outline",
  vibration: "mdi:vibrate",
  sound: "mdi:volume-high",
  light: "mdi:brightness-5",
  heat: "mdi:fire",
  cold: "mdi:snowflake",
};

const STATE_LABELS = {
  en: {
    on: "On",
    off: "Off",
    open: "Open",
    opening: "Opening",
    closed: "Closed",
    closing: "Closing",
    locked: "Locked",
    locking: "Locking",
    unlocked: "Unlocked",
    unlocking: "Unlocking",
    home: "Home",
    not_home: "Away",
    away: "Away",
    playing: "Playing",
    paused: "Paused",
    idle: "Idle",
    standby: "Standby",
    cleaning: "Cleaning",
    mowing: "Mowing",
    returning: "Returning",
    docked: "Docked",
    heating: "Heating",
    cooling: "Cooling",
    drying: "Drying",
    running: "Running",
    active: "Active",
    detected: "Detected",
    clear: "Clear",
    unavailable: "Unavailable",
    unknown: "Unknown",
    missing: "Entity not found",
  },
  da: {
    on: "Til",
    off: "Fra",
    open: "Åben",
    opening: "Åbner",
    closed: "Lukket",
    closing: "Lukker",
    locked: "Låst",
    locking: "Låser",
    unlocked: "Ulåst",
    unlocking: "Låser op",
    home: "Hjemme",
    not_home: "Ude",
    away: "Ude",
    playing: "Afspiller",
    paused: "Sat på pause",
    idle: "Inaktiv",
    standby: "Standby",
    cleaning: "Rengør",
    mowing: "Slår græs",
    returning: "Vender tilbage",
    docked: "I dock",
    heating: "Opvarmer",
    cooling: "Køler",
    drying: "Tørrer",
    running: "Kører",
    active: "Aktiv",
    detected: "Registreret",
    clear: "Klar",
    unavailable: "Utilgængelig",
    unknown: "Ukendt",
    missing: "Entitet ikke fundet",
  },
};

const VALID_OPERATORS = new Set(["smart", "equals", "not_equals", "above", "below"]);
const VALID_ACTIONS = new Set(["smart", "more_info", "toggle", "run"]);

export function buildCustomEntityKey(entityId) {
  const normalized = String(entityId || "").trim();
  return normalized ? `${CUSTOM_ENTITY_KEY_PREFIX}${normalized}` : "";
}

export function isCustomEntityKey(key) {
  return (
    typeof key === "string" &&
    key.startsWith(CUSTOM_ENTITY_KEY_PREFIX) &&
    key.length > CUSTOM_ENTITY_KEY_PREFIX.length
  );
}

export function extractCustomEntityId(key) {
  return isCustomEntityKey(key) ? key.slice(CUSTOM_ENTITY_KEY_PREFIX.length) : "";
}

export function getEntityDomain(entityId) {
  const normalized = String(entityId || "").trim();
  const dotIdx = normalized.indexOf(".");
  return dotIdx > 0 ? normalized.slice(0, dotIdx).toLowerCase() : "";
}

export function getDomainGroupForDomain(domain) {
  const normalized = String(domain || "").toLowerCase();
  if (!KNOWN_GROUPED_DOMAINS.has(normalized)) {
    return "other";
  }
  for (const group of DOMAIN_GROUPS) {
    if (Array.isArray(group.domains) && group.domains.includes(normalized)) {
      return group.id;
    }
  }
  return "other";
}

export function isToggleableDomain(domain) {
  return TOGGLEABLE_DOMAINS.has(String(domain || "").toLowerCase());
}

export function isRunnableDomain(domain) {
  return RUNNABLE_DOMAINS.has(String(domain || "").toLowerCase());
}

/**
 * Normalizes a persisted custom entity record into a strict, collision-free object.
 *
 * @param {Object} rawRecord - Raw stored record.
 * @returns {Object|null} Normalized record or null if invalid.
 */
export function normalizeCustomEntityRecord(rawRecord) {
  if (!rawRecord || typeof rawRecord !== "object") {
    return null;
  }
  const entityId = String(rawRecord.entity_id || rawRecord.entity || "").trim();
  if (!entityId || !entityId.includes(".")) {
    return null;
  }
  const color = CUSTOM_ENTITY_COLORS.includes(rawRecord.color) ? rawRecord.color : "primary";
  const visibility = rawRecord.visibility === "when_active" ? "when_active" : "always";
  const ruleOperator = VALID_OPERATORS.has(rawRecord.rule_operator)
    ? rawRecord.rule_operator
    : "smart";
  const ruleValue =
    rawRecord.rule_value !== undefined && rawRecord.rule_value !== null
      ? String(rawRecord.rule_value).trim()
      : "";
  const tapAction = VALID_ACTIONS.has(rawRecord.tap_action) ? rawRecord.tap_action : "smart";
  const icon = String(rawRecord.icon || "").trim();
  const name = String(rawRecord.name || "").trim();

  return {
    entity_id: entityId,
    name,
    icon,
    color,
    visibility,
    rule_operator: ruleOperator,
    rule_value: ruleValue,
    tap_action: tapAction,
  };
}

/**
 * Normalizes and deduplicates an array of stored custom entity records by `entity_id`.
 *
 * @param {Array<Object>} rawList - Raw list from preferences.
 * @returns {Array<Object>} Clean deduplicated list.
 */
export function normalizeCustomEntityList(rawList) {
  if (!Array.isArray(rawList)) {
    return [];
  }
  const seen = new Set();
  const normalizedList = [];
  for (const rawItem of rawList) {
    const clean = normalizeCustomEntityRecord(rawItem);
    if (!clean || seen.has(clean.entity_id)) {
      continue;
    }
    seen.add(clean.entity_id);
    normalizedList.push(clean);
  }
  return normalizedList;
}

/**
 * Resolves the best default MDI icon for any Home Assistant entity.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @param {string} [overrideIcon=""] - Optional explicit icon override.
 * @returns {string} MDI icon string.
 */
export function resolveCustomEntityIcon(hass, entityId, overrideIcon = "") {
  const explicit = String(overrideIcon || "").trim();
  if (explicit) {
    return explicit;
  }
  const stateObj = hass?.states?.[entityId];
  const entry = hass?.entities?.[entityId];
  if (stateObj?.attributes?.icon) {
    return String(stateObj.attributes.icon);
  }
  if (entry?.icon) {
    return String(entry.icon);
  }
  const domain = getEntityDomain(entityId);
  const deviceClass = String(
    stateObj?.attributes?.device_class || entry?.device_class || entry?.original_device_class || ""
  ).toLowerCase();
  if (domain === "sensor" && SENSOR_DEVICE_CLASS_ICONS[deviceClass]) {
    return SENSOR_DEVICE_CLASS_ICONS[deviceClass];
  }
  if (domain === "binary_sensor" && BINARY_SENSOR_DEVICE_CLASS_ICONS[deviceClass]) {
    return BINARY_SENSOR_DEVICE_CLASS_ICONS[deviceClass];
  }
  return DEFAULT_DOMAIN_ICONS[domain] || "mdi:tag-outline";
}

/**
 * Resolves the area ID for an entity by walking its `parent_device_id` hierarchy.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {string} Area ID or empty string.
 */
export function resolveCustomEntityAreaId(hass, entityId) {
  const entityEntry = hass?.entities?.[entityId];
  if (!entityEntry) {
    return "";
  }
  if (entityEntry.area_id) {
    return String(entityEntry.area_id);
  }
  if (entityEntry.device_id) {
    const chain = getDeviceHierarchy(hass, entityEntry.device_id);
    for (const deviceEntry of chain) {
      if (deviceEntry?.area_id) {
        return String(deviceEntry.area_id);
      }
    }
  }
  return "";
}

/**
 * Formats an entity's live state concisely in the active dashboard language.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @param {string} [language="en"] - Resolved language code ("en" or "da").
 * @returns {string} Human-readable state text.
 */
export function formatCustomEntityState(hass, entityId, language = "en") {
  const lang = String(language || "en").toLowerCase().startsWith("da") ? "da" : "en";
  const stateDict = STATE_LABELS[lang] || STATE_LABELS.en;
  const stateObj = hass?.states?.[entityId];
  if (!stateObj) {
    return stateDict.missing;
  }
  const rawState = String(stateObj.state ?? "").trim();
  const lowerState = rawState.toLowerCase();
  if (lowerState === "unavailable" || lowerState === "unknown") {
    return stateDict[lowerState] || rawState;
  }

  const domain = getEntityDomain(entityId);
  const unit = String(stateObj.attributes?.unit_of_measurement || "").trim();

  if (domain === "binary_sensor") {
    const deviceClass = String(stateObj.attributes?.device_class || "").toLowerCase();
    if (["door", "window", "garage_door", "opening"].includes(deviceClass)) {
      return lowerState === "on" ? stateDict.open : stateDict.closed;
    }
    if (deviceClass === "lock") {
      return lowerState === "on" ? stateDict.unlocked : stateDict.locked;
    }
    if (["motion", "occupancy", "presence", "moisture", "smoke", "gas", "sound", "vibration"].includes(deviceClass)) {
      return lowerState === "on" ? stateDict.detected : stateDict.clear;
    }
  }

  if (domain === "climate" && stateObj.attributes?.current_temperature !== undefined) {
    const tempUnit = hass?.config?.unit_system?.temperature || "°C";
    const tempVal = stateObj.attributes.current_temperature;
    const hvacState = stateDict[lowerState] || rawState;
    return `${tempVal}${tempUnit} · ${hvacState}`;
  }

  if (domain === "light" && lowerState === "on" && typeof stateObj.attributes?.brightness === "number") {
    const pct = Math.max(1, Math.min(100, Math.round((stateObj.attributes.brightness / 255) * 100)));
    return `${pct}%`;
  }

  if (domain === "cover" && typeof stateObj.attributes?.current_position === "number") {
    const pos = Math.round(stateObj.attributes.current_position);
    if (pos > 0 && pos < 100) {
      return `${pos}%`;
    }
  }

  if (unit) {
    const numeric = Number(rawState);
    const formattedNumber = Number.isFinite(numeric)
      ? Math.abs(numeric) >= 100
        ? String(Math.round(numeric))
        : String(Math.round(numeric * 10) / 10)
      : rawState;
    return unit === "%" || unit.startsWith("°")
      ? `${formattedNumber}${unit}`
      : `${formattedNumber} ${unit}`;
  }

  if (stateDict[lowerState]) {
    return stateDict[lowerState];
  }

  return rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1) : "";
}

/**
 * Evaluates whether a custom entity is currently considered "active" under its rule.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} record - Normalized custom entity record.
 * @returns {boolean} True when the entity is currently active.
 */
export function evaluateCustomEntityActive(hass, record) {
  if (!record?.entity_id) {
    return false;
  }
  const stateObj = hass?.states?.[record.entity_id];
  if (!stateObj) {
    return false;
  }
  const rawState = String(stateObj.state ?? "").trim();
  const lowerState = rawState.toLowerCase();
  if (!rawState || lowerState === "unavailable" || lowerState === "unknown") {
    return false;
  }

  const operator = record.rule_operator || "smart";
  const targetRaw = String(record.rule_value ?? "").trim();

  if (operator === "equals") {
    return targetRaw !== "" && lowerState === targetRaw.toLowerCase();
  }
  if (operator === "not_equals") {
    return targetRaw !== "" && lowerState !== targetRaw.toLowerCase();
  }
  if (operator === "above" || operator === "below") {
    const currentNum = Number(rawState);
    const targetNum = Number(targetRaw);
    if (!Number.isFinite(currentNum) || !Number.isFinite(targetNum)) {
      return false;
    }
    return operator === "above" ? currentNum > targetNum : currentNum < targetNum;
  }

  // Smart automatic detection by domain and state.
  const domain = getEntityDomain(record.entity_id);
  if (domain === "climate") {
    const hvacAction = String(stateObj.attributes?.hvac_action || "").toLowerCase();
    if (hvacAction) {
      return !["off", "idle"].includes(hvacAction);
    }
    return lowerState !== "off";
  }
  if (domain === "lock") {
    return lowerState === "unlocked" || lowerState === "unlocking" || lowerState === "jammed";
  }
  if (domain === "cover") {
    return lowerState === "open" || lowerState === "opening";
  }
  if (ACTIVE_STATES.has(lowerState)) {
    return true;
  }
  if (PASSIVE_STATES.has(lowerState)) {
    return false;
  }

  const numericValue = Number(rawState);
  if (Number.isFinite(numericValue)) {
    return numericValue > 0;
  }

  return true;
}

/**
 * Resolves the effective tap action descriptor for a custom entity.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} record - Normalized custom entity record.
 * @returns {{ kind: "toggle"|"run"|"more_info", serviceDomain?: string, serviceName?: string }}
 */
export function resolveCustomEntityAction(hass, record) {
  const entityId = record?.entity_id || "";
  const domain = getEntityDomain(entityId);
  const requested = record?.tap_action || "smart";

  if (requested === "more_info") {
    return { kind: "more_info" };
  }
  if (requested === "toggle" || (requested === "smart" && isToggleableDomain(domain))) {
    if (isToggleableDomain(domain)) {
      return { kind: "toggle", serviceDomain: domain, serviceName: "toggle" };
    }
    return { kind: "more_info" };
  }
  if (requested === "run" || (requested === "smart" && isRunnableDomain(domain))) {
    if (domain === "button" || domain === "input_button") {
      return { kind: "run", serviceDomain: domain, serviceName: "press" };
    }
    if (domain === "scene" || domain === "script") {
      return { kind: "run", serviceDomain: domain, serviceName: "turn_on" };
    }
    return { kind: "more_info" };
  }
  return { kind: "more_info" };
}

const LIGHT_COLOR_MODES_DIMMABLE = new Set(["brightness", "color_temp", "hs", "xy", "rgb", "rgbw", "rgbww"]);
const FAN_FEATURE_SET_SPEED = 1;
const COVER_FEATURE_OPEN = 1;
const COVER_FEATURE_CLOSE = 2;
const COVER_FEATURE_STOP = 8;
const CLIMATE_FEATURE_TARGET_TEMP = 1;
const MEDIA_FEATURE_PAUSE = 1;
const MEDIA_FEATURE_PLAY = 16384;
const PROGRESS_ONLY_SENSOR_CLASSES = new Set(["battery"]);
const ALERT_BINARY_SENSOR_CLASSES = new Set([
  "motion",
  "occupancy",
  "presence",
  "door",
  "window",
  "garage_door",
  "opening",
  "lock",
  "moisture",
  "smoke",
  "gas",
  "safety",
  "problem",
  "tamper",
  "vibration",
  "sound",
  "heat",
  "cold",
]);

/**
 * Auto-detects rich Bento visualization and inline control capabilities for a custom entity
 * strictly from Home Assistant's live state, domain, `device_class`, `state_class`,
 * `supported_features`, and attributes (zero manual configuration required).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} record - Normalized custom entity record.
 * @param {string} [language="en"] - Resolved language ("en" or "da").
 * @returns {Object} Structured capability metadata for `bento_renderers.js` & `mj-quick-launcher-card.js`.
 */
export function resolveCustomEntityCapabilities(hass, record, language = "en") {
  const entityId = record?.entity_id || "";
  const stateObj = hass?.states?.[entityId];
  const domain = getEntityDomain(entityId);
  if (!stateObj) {
    return { kind: "standard", domain, wantsHistory: false };
  }

  const attrs = stateObj.attributes || {};
  const rawState = String(stateObj.state ?? "").trim();
  const lowerState = rawState.toLowerCase();
  const deviceClass = String(
    attrs.device_class || hass?.entities?.[entityId]?.device_class || ""
  ).toLowerCase();
  const stateClass = String(attrs.state_class || "").toLowerCase();
  const unit = String(attrs.unit_of_measurement || "").trim();
  const supportedFeatures = Number(attrs.supported_features || 0);
  const isDa = String(language || "en").toLowerCase().startsWith("da");

  // 1. Numeric sensors -> trend graph sparkline or percentage/battery progress bar.
  if (domain === "sensor") {
    const numericValue = Number(rawState);
    const isNumeric = rawState !== "" && Number.isFinite(numericValue);
    if (isNumeric) {
      const isPercent = unit === "%" && numericValue >= 0 && numericValue <= 100;
      if (PROGRESS_ONLY_SENSOR_CLASSES.has(deviceClass) && isPercent) {
        return {
          kind: "sensor_progress",
          domain,
          deviceClass,
          unit,
          numericValue,
          progressPercent: Math.round(numericValue),
          wantsHistory: false,
        };
      }
      if (stateClass || unit) {
        return {
          kind: "sensor_trend",
          domain,
          deviceClass,
          stateClass,
          unit,
          numericValue,
          progressPercent: isPercent ? Math.round(numericValue) : null,
          wantsHistory: true,
        };
      }
    }
    return { kind: "standard", domain, deviceClass, wantsHistory: false };
  }

  // 2. Dimmable lights -> brightness % bar + 2x2 brightness slider.
  if (domain === "light") {
    const colorModes = Array.isArray(attrs.supported_color_modes) ? attrs.supported_color_modes : [];
    const supportsBrightness =
      colorModes.some((mode) => LIGHT_COLOR_MODES_DIMMABLE.has(String(mode).toLowerCase())) ||
      typeof attrs.brightness === "number";
    const brightnessPct =
      lowerState === "on" && typeof attrs.brightness === "number"
        ? Math.max(1, Math.min(100, Math.round((attrs.brightness / 255) * 100)))
        : lowerState === "on"
          ? 100
          : 0;
    if (supportsBrightness) {
      return {
        kind: "light_dimmable",
        domain,
        isOn: lowerState === "on",
        sliderMin: 1,
        sliderMax: 100,
        sliderStep: 1,
        sliderValue: brightnessPct,
        sliderUnit: "%",
        sliderService: "light.turn_on",
        sliderAttr: "brightness_pct",
        wantsHistory: false,
      };
    }
    return { kind: "standard", domain, wantsHistory: false };
  }

  // 3. Fans with speed percentage -> speed slider on 2x2 + toggle.
  if (domain === "fan") {
    const supportsSpeed =
      (supportedFeatures & FAN_FEATURE_SET_SPEED) !== 0 || typeof attrs.percentage === "number";
    if (supportsSpeed) {
      const percentage =
        lowerState === "on" && typeof attrs.percentage === "number"
          ? Math.max(0, Math.min(100, Math.round(attrs.percentage)))
          : 0;
      return {
        kind: "fan_speed",
        domain,
        isOn: lowerState === "on",
        sliderMin: 0,
        sliderMax: 100,
        sliderStep: Math.max(1, Number(attrs.percentage_step || 5)),
        sliderValue: percentage,
        sliderUnit: "%",
        sliderService: "fan.set_percentage",
        sliderAttr: "percentage",
        wantsHistory: false,
      };
    }
    return { kind: "standard", domain, wantsHistory: false };
  }

  // 4. Humidifiers / dehumidifiers -> target humidity slider on 2x2 + toggle.
  if (domain === "humidifier") {
    const minHum = Number.isFinite(Number(attrs.min_humidity)) ? Number(attrs.min_humidity) : 30;
    const maxHum = Number.isFinite(Number(attrs.max_humidity)) ? Number(attrs.max_humidity) : 80;
    const targetHum = Number.isFinite(Number(attrs.humidity)) ? Number(attrs.humidity) : minHum;
    const currentHum = Number.isFinite(Number(attrs.current_humidity))
      ? Math.round(Number(attrs.current_humidity))
      : null;
    return {
      kind: "humidifier",
      domain,
      deviceClass,
      isOn: lowerState === "on",
      currentHumidity: currentHum,
      sliderMin: minHum,
      sliderMax: maxHum,
      sliderStep: 1,
      sliderValue: Math.max(minHum, Math.min(maxHum, Math.round(targetHum))),
      sliderUnit: "%",
      sliderService: "humidifier.set_humidity",
      sliderAttr: "humidity",
      wantsHistory: false,
    };
  }

  // 5. Climate -> target temperature +/- step controls + heating flame indicator.
  if (domain === "climate") {
    const tempUnit = hass?.config?.unit_system?.temperature || "°C";
    const supportsTargetTemp =
      (supportedFeatures & CLIMATE_FEATURE_TARGET_TEMP) !== 0 ||
      typeof attrs.temperature === "number";
    const targetTemp = Number.isFinite(Number(attrs.temperature)) ? Number(attrs.temperature) : null;
    const currentTemp = Number.isFinite(Number(attrs.current_temperature))
      ? Number(attrs.current_temperature)
      : null;
    const minTemp = Number.isFinite(Number(attrs.min_temp)) ? Number(attrs.min_temp) : 5;
    const maxTemp = Number.isFinite(Number(attrs.max_temp)) ? Number(attrs.max_temp) : 30;
    const tempStep = Number.isFinite(Number(attrs.target_temp_step))
      ? Number(attrs.target_temp_step)
      : 0.5;
    const hvacAction = String(attrs.hvac_action || "").toLowerCase();
    return {
      kind: "climate",
      domain,
      isHeating: hvacAction === "heating",
      hvacAction,
      supportsTargetTemp: Boolean(supportsTargetTemp && targetTemp !== null),
      targetTemp,
      currentTemp,
      minTemp,
      maxTemp,
      step: tempStep,
      unit: tempUnit,
      wantsHistory: false,
    };
  }

  // 6. Covers -> open / close / stop buttons + position progress bar.
  if (domain === "cover") {
    const canOpen = (supportedFeatures & COVER_FEATURE_OPEN) !== 0 || supportedFeatures === 0;
    const canClose = (supportedFeatures & COVER_FEATURE_CLOSE) !== 0 || supportedFeatures === 0;
    const canStop =
      (supportedFeatures & COVER_FEATURE_STOP) !== 0 &&
      (lowerState === "opening" || lowerState === "closing");
    const position =
      typeof attrs.current_position === "number"
        ? Math.max(0, Math.min(100, Math.round(attrs.current_position)))
        : null;
    return {
      kind: "cover",
      domain,
      canOpen,
      canClose,
      canStop,
      position,
      wantsHistory: false,
    };
  }

  // 7. Locks -> direct Lock / Unlock action button.
  if (domain === "lock") {
    const isLocked = lowerState === "locked";
    return {
      kind: "lock",
      domain,
      isLocked,
      isJammed: lowerState === "jammed",
      lockActionName: isLocked ? "unlock" : "lock",
      lockActionLabel: isLocked ? (isDa ? "Lås op" : "Unlock") : isDa ? "Lås" : "Lock",
      lockActionIcon: isLocked ? "mdi:lock-open-variant-outline" : "mdi:lock-outline",
      wantsHistory: false,
    };
  }

  // 8. Numbers / input_numbers -> +/- step controls & 2x2 native slider.
  if (domain === "number" || domain === "input_number") {
    const numericVal = Number(rawState);
    const min = Number.isFinite(Number(attrs.min)) ? Number(attrs.min) : 0;
    const max = Number.isFinite(Number(attrs.max)) ? Number(attrs.max) : 100;
    const step = Number.isFinite(Number(attrs.step)) && Number(attrs.step) > 0 ? Number(attrs.step) : 1;
    if (Number.isFinite(numericVal) && max > min) {
      return {
        kind: "number",
        domain,
        sliderMin: min,
        sliderMax: max,
        sliderStep: step,
        sliderValue: numericVal,
        sliderUnit: unit,
        sliderService: `${domain}.set_value`,
        sliderAttr: "value",
        wantsHistory: false,
      };
    }
    return { kind: "standard", domain, wantsHistory: false };
  }

  // 9. Selects / input_selects -> clickable option chips on 2x2.
  if (domain === "select" || domain === "input_select") {
    const optionsList = Array.isArray(attrs.options)
      ? attrs.options.map((opt) => String(opt)).filter(Boolean)
      : [];
    if (optionsList.length > 0) {
      return {
        kind: "select",
        domain,
        options: optionsList,
        currentOption: rawState,
        wantsHistory: false,
      };
    }
    return { kind: "standard", domain, wantsHistory: false };
  }

  // 10. Media players -> artwork + play/pause toggle.
  if (domain === "media_player") {
    const isPlaying = lowerState === "playing";
    const canPlayPause =
      (supportedFeatures & MEDIA_FEATURE_PAUSE) !== 0 ||
      (supportedFeatures & MEDIA_FEATURE_PLAY) !== 0;
    const pictureUrl = String(attrs.entity_picture_local || attrs.entity_picture || "").trim();
    const mediaTitle = String(attrs.media_title || attrs.app_name || attrs.source || "").trim();
    const mediaArtist = String(attrs.media_artist || attrs.media_series_title || "").trim();
    return {
      kind: "media_player",
      domain,
      isPlaying,
      isPaused: lowerState === "paused",
      canPlayPause,
      pictureUrl: pictureUrl && pictureUrl.toLowerCase() !== "none" ? pictureUrl : "",
      mediaTitle,
      mediaArtist,
      wantsHistory: false,
    };
  }

  // 11. Binary sensors -> active alert dot + semantic pill.
  if (domain === "binary_sensor" && ALERT_BINARY_SENSOR_CLASSES.has(deviceClass)) {
    return {
      kind: "binary_alert",
      domain,
      deviceClass,
      isTriggered: lowerState === "on",
      wantsHistory: false,
    };
  }

  return { kind: "standard", domain, deviceClass, wantsHistory: false };
}

/**
 * Resolves suggested defaults when the user first picks an entity in the UI.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID.
 * @returns {Object} Pre-filled custom entity draft.
 */
export function resolveCustomEntityDefaults(hass, entityId) {
  const domain = getEntityDomain(entityId);
  const areaId = resolveCustomEntityAreaId(hass, entityId);
  const areaName = areaId && hass?.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
  const displayName = resolveEntityDisplayName(hass, entityId, areaName) || entityId;
  const icon = resolveCustomEntityIcon(hass, entityId);
  let color = "primary";
  if (domain === "light") color = "amber";
  else if (domain === "switch" || domain === "input_boolean") color = "green";
  else if (domain === "climate" || domain === "water_heater") color = "orange";
  else if (domain === "fan" || domain === "humidifier") color = "teal";
  else if (domain === "binary_sensor" || domain === "lock") color = "blue";
  else if (domain === "scene" || domain === "script") color = "purple";
  else if (domain === "media_player") color = "green";

  return {
    entity_id: entityId,
    name: displayName,
    icon,
    color,
    visibility: "always",
    rule_operator: "smart",
    rule_value: "",
    tap_action: "smart",
  };
}

/**
 * Builds and filters the searchable Home Assistant entity catalog with multi-token scoring,
 * domain groups, floor/area filtering, label filtering, hidden/diagnostic quality toggle,
 * and already-added indicators.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [filters={}] - Active query and facet filters.
 * @param {Object} [options={}] - Additional options (`existingEntityIds`, `language`).
 * @returns {{ items: Array<Object>, totalCount: number, facets: Object }}
 */
export function queryCustomEntityCandidates(hass, filters = {}, options = {}) {
  const states = hass?.states || {};
  const entityRegistry = hass?.entities || {};
  const areas = hass?.areas || {};
  const floors = hass?.floors || {};
  const labelsRegistry = hass?.labels || {};
  const language = options.language || "en";
  const existingSet =
    options.existingEntityIds instanceof Set
      ? options.existingEntityIds
      : new Set(Array.isArray(options.existingEntityIds) ? options.existingEntityIds : []);

  const includeHiddenOrDiagnostic = Boolean(filters.includeHiddenOrDiagnostic);
  const activeDomainGroup = String(filters.domainGroup || "all");
  const activeAreaFilter = String(filters.areaId || "all");
  const activeLabelFilter = String(filters.labelId || "all");
  const rawQuery = String(filters.query || "").trim().toLowerCase();
  const queryTokens = rawQuery ? rawQuery.split(/\s+/).filter(Boolean) : [];

  const allQualityFiltered = [];
  const domainCounts = new Map([["all", 0]]);
  const areaCounts = new Map();
  const labelCounts = new Map();

  for (const [entityId, stateObj] of Object.entries(states)) {
    if (!stateObj || !entityId.includes(".")) {
      continue;
    }
    const domain = getEntityDomain(entityId);
    // Exclude non-entity system domains that are never useful as dashboard chips/tiles.
    if (domain === "zone" || domain === "persistent_notification" || domain === "conversation") {
      continue;
    }

    const entityEntry = entityRegistry[entityId] || null;
    const rawState = String(stateObj.state ?? "").trim();
    const lowerState = rawState.toLowerCase();
    const isUnavailable = lowerState === "unavailable" || lowerState === "unknown";
    const isHidden = Boolean(entityEntry?.hidden_by != null || entityEntry?.hidden === true);
    const isDisabled = Boolean(entityEntry?.disabled_by != null);
    const isDiagnosticOrConfig =
      entityEntry?.entity_category === "diagnostic" || entityEntry?.entity_category === "config";
    const isAlreadyAdded = existingSet.has(entityId);

    if (
      !includeHiddenOrDiagnostic &&
      !isAlreadyAdded &&
      (isDisabled || isHidden || isDiagnosticOrConfig || isUnavailable)
    ) {
      continue;
    }

    const deviceChain = entityEntry?.device_id
      ? getDeviceHierarchy(hass, entityEntry.device_id)
      : [];
    const primaryDevice = deviceChain[0] || null;
    const deviceName = String(primaryDevice?.name_by_user || primaryDevice?.name || "").trim();

    let areaId = entityEntry?.area_id ? String(entityEntry.area_id) : "";
    if (!areaId) {
      for (const deviceEntry of deviceChain) {
        if (deviceEntry?.area_id) {
          areaId = String(deviceEntry.area_id);
          break;
        }
      }
    }
    const areaEntry = areaId ? areas[areaId] || null : null;
    const areaName = String(areaEntry?.name || "").trim();
    const floorId = areaEntry?.floor_id ? String(areaEntry.floor_id) : "";
    const floorName = floorId && floors[floorId]?.name ? String(floors[floorId].name).trim() : "";

    const labelIdSet = new Set();
    if (Array.isArray(entityEntry?.labels)) {
      for (const lbl of entityEntry.labels) {
        if (lbl) labelIdSet.add(String(lbl));
      }
    }
    for (const deviceEntry of deviceChain) {
      if (Array.isArray(deviceEntry?.labels)) {
        for (const lbl of deviceEntry.labels) {
          if (lbl) labelIdSet.add(String(lbl));
        }
      }
    }
    const labelIds = Array.from(labelIdSet);
    const labelNames = labelIds
      .map((lblId) => String(labelsRegistry[lblId]?.name || lblId).trim())
      .filter(Boolean);

    const friendlyName =
      String(stateObj.attributes?.friendly_name || "").trim() ||
      resolveEntityDisplayName(hass, entityId, "") ||
      entityId;
    const stateDisplay = formatCustomEntityState(hass, entityId, language);
    const domainGroup = getDomainGroupForDomain(domain);
    const icon = resolveCustomEntityIcon(hass, entityId);

    const candidate = {
      entityId,
      domain,
      domainGroup,
      friendlyName,
      areaId,
      areaName,
      floorId,
      floorName,
      deviceName,
      labelIds,
      labelNames,
      stateRaw: rawState,
      stateDisplay,
      icon,
      isUnavailable,
      isHiddenOrDiagnostic: isHidden || isDisabled || isDiagnosticOrConfig,
      isAlreadyAdded,
      _lowerName: friendlyName.toLowerCase(),
      _lowerId: entityId.toLowerCase(),
      _searchHaystack: `${friendlyName} ${entityId} ${areaName} ${floorName} ${deviceName} ${labelNames.join(" ")} ${rawState} ${stateDisplay}`.toLowerCase(),
    };

    allQualityFiltered.push(candidate);
    domainCounts.set("all", (domainCounts.get("all") || 0) + 1);
    domainCounts.set(domainGroup, (domainCounts.get(domainGroup) || 0) + 1);
    if (areaId) {
      areaCounts.set(areaId, (areaCounts.get(areaId) || 0) + 1);
    } else {
      areaCounts.set("__unassigned__", (areaCounts.get("__unassigned__") || 0) + 1);
    }
    for (const lblId of labelIds) {
      labelCounts.set(lblId, (labelCounts.get(lblId) || 0) + 1);
    }
  }

  const matched = [];
  for (const candidate of allQualityFiltered) {
    if (activeDomainGroup !== "all" && candidate.domainGroup !== activeDomainGroup) {
      continue;
    }
    if (activeAreaFilter !== "all") {
      if (activeAreaFilter === "unassigned") {
        if (candidate.areaId) continue;
      } else if (activeAreaFilter.startsWith("floor:")) {
        const targetFloorId = activeAreaFilter.slice("floor:".length);
        if (candidate.floorId !== targetFloorId) continue;
      } else if (candidate.areaId !== activeAreaFilter) {
        continue;
      }
    }
    if (activeLabelFilter !== "all" && !candidate.labelIds.includes(activeLabelFilter)) {
      continue;
    }

    let score = 0;
    if (queryTokens.length > 0) {
      let allTokensMatch = true;
      for (const token of queryTokens) {
        if (!candidate._searchHaystack.includes(token)) {
          allTokensMatch = false;
          break;
        }
      }
      if (!allTokensMatch) {
        continue;
      }
      if (candidate._lowerName === rawQuery) score += 120;
      else if (candidate._lowerName.startsWith(rawQuery)) score += 90;
      else if (candidate._lowerName.includes(rawQuery)) score += 60;
      else if (candidate._lowerId.includes(rawQuery)) score += 40;
      else score += 20;
    }
    if (candidate.isAlreadyAdded) {
      score += 5;
    }
    matched.push({ candidate, score });
  }

  matched.sort((entryA, entryB) => {
    if (entryB.score !== entryA.score) {
      return entryB.score - entryA.score;
    }
    return entryA.candidate.friendlyName.localeCompare(entryB.candidate.friendlyName);
  });

  // Build ordered facet metadata for UI controls.
  const domainFacets = DOMAIN_GROUPS.filter(
    (group) => group.id === "all" || (domainCounts.get(group.id) || 0) > 0
  ).map((group) => ({
    id: group.id,
    icon: group.icon,
    count: domainCounts.get(group.id) || 0,
  }));

  const floorList = Object.values(floors).sort(
    (a, b) => (a.level ?? 0) - (b.level ?? 0) || String(a.name || "").localeCompare(String(b.name || ""))
  );
  const areaFacets = [];
  const usedAreas = new Set();
  for (const floor of floorList) {
    const floorAreas = Object.values(areas)
      .filter((area) => area.floor_id === floor.floor_id && (areaCounts.get(area.area_id) || 0) > 0)
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    if (floorAreas.length > 0) {
      const floorTotal = floorAreas.reduce((sum, area) => sum + (areaCounts.get(area.area_id) || 0), 0);
      areaFacets.push({
        id: `floor:${floor.floor_id}`,
        label: floor.name || floor.floor_id,
        icon: floor.icon || "mdi:layers-outline",
        count: floorTotal,
        isFloor: true,
      });
      for (const area of floorAreas) {
        usedAreas.add(area.area_id);
        areaFacets.push({
          id: area.area_id,
          label: area.name || area.area_id,
          icon: area.icon || "mdi:home-outline",
          count: areaCounts.get(area.area_id) || 0,
          isFloor: false,
        });
      }
    }
  }
  const unassignedFloorAreas = Object.values(areas)
    .filter((area) => !usedAreas.has(area.area_id) && (areaCounts.get(area.area_id) || 0) > 0)
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  for (const area of unassignedFloorAreas) {
    areaFacets.push({
      id: area.area_id,
      label: area.name || area.area_id,
      icon: area.icon || "mdi:home-outline",
      count: areaCounts.get(area.area_id) || 0,
      isFloor: false,
    });
  }
  if ((areaCounts.get("__unassigned__") || 0) > 0) {
    areaFacets.push({
      id: "unassigned",
      label: "",
      icon: "mdi:help-circle-outline",
      count: areaCounts.get("__unassigned__") || 0,
      isUnassigned: true,
    });
  }

  const labelFacets = Array.from(labelCounts.entries())
    .map(([labelId, count]) => ({
      id: labelId,
      label: String(labelsRegistry[labelId]?.name || labelId),
      icon: labelsRegistry[labelId]?.icon || "mdi:label-outline",
      count,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return {
    items: matched.map((entry) => entry.candidate),
    totalCount: matched.length,
    facets: {
      domains: domainFacets,
      areas: areaFacets,
      labels: labelFacets,
    },
  };
}
