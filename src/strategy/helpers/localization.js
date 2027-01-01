/**
 * Generic, per-language display name localization and override helper for MJ Home Dashboard.
 * Allows users with English entity/area/floor names in Home Assistant to localize display names
 * per active user language via `options.localization` without renaming entities in Home Assistant.
 *
 * Supported configuration styles (can be freely combined):
 * 1. Language-grouped blocks (recommended when configuring multiple overrides for a language):
 *    `localization: { translate_common_terms: true, da: { floors: {...}, areas: {...}, entities: {...}, terms: {...} } }`
 * 2. Per-entry language maps:
 *    `localization: { areas: { pantry: { da: "Spisekammer", en: "Pantry" } } }`
 * 3. Plain strings on top-level buckets (intentional global override across all languages).
 *
 * When no override is configured for the active language, falls back cleanly to the original
 * Home Assistant registry/state name.
 */

const COMMON_TERMS_DA = {
  // Common binary_sensor & sensor labels
  motion: "Bevægelse",
  occupancy: "Tilstedeværelse",
  presence: "Tilstedeværelse",
  "pir detection": "PIR-detektion",
  temperature: "Temperatur",
  humidity: "Luftfugtighed",
  illuminance: "Lysniveau",
  battery: "Batteri",
  "battery level": "Batteriniveau",
  door: "Dør",
  window: "Vindue",
  "garage door": "Garageport",
  vibration: "Vibration",
  smoke: "Røg",
  moisture: "Fugt",
  water: "Vand",
  leak: "Lækage",
  connectivity: "Forbindelse",
  problem: "Problem",
  safety: "Sikkerhed",
  tamper: "Sabotage",
  sound: "Lyd",
  power: "Effekt",
  energy: "Energi",
  voltage: "Spænding",
  current: "Strøm",
  pressure: "Lufttryk",
  "air quality": "Luftkvalitet",

  // Common devices & controls
  thermostat: "Termostat",
  speaker: "Højttaler",
  soundbar: "Soundbar",
  "ceiling lights": "Loftslys",
  "ceiling light": "Loftslys",
  "cabinet lights": "Skabslys",
  "cabinet light": "Skabslys",
  spotlights: "Spots",
  spotlight: "Spot",
  "table lamp": "Bordlampe",
  "floor lamp": "Gulvlampe",
  "wall lamp": "Væglampe",
  "bedside lamp": "Sengelampe",
  mirror: "Spejl",
  blinds: "Gardiner",
  "roller blind": "Rullegardin",
  curtains: "Gardiner",
  fan: "Ventilator",
  "air purifier": "Luftrenser",
  lock: "Lås",
  camera: "Kamera",

  // Common floors & architectural areas
  "ground floor": "Stueetage",
  "first floor": "1. sal",
  "second floor": "2. sal",
  basement: "Kælder",
  attic: "Loft",
  outside: "Udendørs",
  outdoors: "Udendørs",
  "living room": "Stue",
  kitchen: "Køkken",
  bedroom: "Soveværelse",
  bathroom: "Badeværelse",
  toilet: "Toilet",
  entrance: "Entré",
  hallway: "Gang",
  office: "Kontor",
  wardrobe: "Garderobe",
  "walk-in closet": "Garderobe",
  "utility room": "Bryggers",
  "laundry room": "Vaskerum",
  pantry: "Spisekammer",
  "dining room": "Spisestue",
  garage: "Garage",
  driveway: "Indkørsel",
  "back yard": "Baghave",
  backyard: "Baghave",
  "front yard": "Forhave",
  garden: "Have",
  terrace: "Terrasse",
  patio: "Terrasse",
  balcony: "Altan",
  staircase: "Trappe",
  stairs: "Trappe",
  "guest room": "Gæsteværelse",
  "kids room": "Børneværelse",
  "child room": "Børneværelse",
};

const BUILTIN_TERM_DICTS = {
  da: COMMON_TERMS_DA,
};

const RESERVED_LOCALIZATION_KEYS = new Set([
  "translate_common_terms",
  "floors",
  "areas",
  "entities",
  "devices",
  "terms",
]);

function normalizeLang(language) {
  return String(language || "en").split("-")[0].trim().toLowerCase() || "en";
}

function getLocalizationConfig(optionsOrConfig) {
  if (!optionsOrConfig || typeof optionsOrConfig !== "object") {
    return null;
  }
  if (optionsOrConfig.localization && typeof optionsOrConfig.localization === "object") {
    return optionsOrConfig.localization;
  }
  const keys = Object.keys(optionsOrConfig);
  if (
    keys.some((k) => RESERVED_LOCALIZATION_KEYS.has(k)) ||
    keys.some((k) => k.length === 2 && optionsOrConfig[k] && typeof optionsOrConfig[k] === "object")
  ) {
    return optionsOrConfig;
  }
  return null;
}

/**
 * Resolves a single override value:
 * - Plain string: applies globally.
 * - Object keyed by language code (e.g. `{ da: "Stue", en: "Living room" }`): returns only the
 *   matching language's value, or null when not defined for the active language.
 */
function resolveLocalizedValue(rawValue, normalizedLang) {
  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();
    return trimmed || null;
  }
  if (rawValue && typeof rawValue === "object" && !Array.isArray(rawValue)) {
    for (const [langKey, langVal] of Object.entries(rawValue)) {
      if (normalizeLang(langKey) === normalizedLang && typeof langVal === "string" && langVal.trim()) {
        return langVal.trim();
      }
    }
  }
  return null;
}

function resolveBucketOverride(loc, bucketName, id, normalizedLang) {
  if (!loc || !id) {
    return null;
  }
  // Priority 1: Language-grouped block (`localization.<lang>.<bucket>[id]`)
  const langBlock = loc[normalizedLang];
  if (langBlock && typeof langBlock === "object" && langBlock[bucketName]) {
    const langSpecificVal = resolveLocalizedValue(langBlock[bucketName][id], normalizedLang);
    if (langSpecificVal) {
      return langSpecificVal;
    }
  }
  // Priority 2: Top-level bucket (`localization.<bucket>[id]` as `{ da: "...", en: "..." }` or global string)
  if (loc[bucketName] && typeof loc[bucketName] === "object") {
    const bucketVal = resolveLocalizedValue(loc[bucketName][id], normalizedLang);
    if (bucketVal) {
      return bucketVal;
    }
  }
  return null;
}

function lookupTermCaseInsensitive(mapObject, rawText, normalizedLang) {
  if (!mapObject || typeof mapObject !== "object" || !rawText) {
    return null;
  }
  if (Object.prototype.hasOwnProperty.call(mapObject, rawText)) {
    const direct = resolveLocalizedValue(mapObject[rawText], normalizedLang);
    if (direct) {
      return direct;
    }
  }
  const lowerTarget = String(rawText).trim().toLowerCase();
  for (const [key, value] of Object.entries(mapObject)) {
    if (String(key).trim().toLowerCase() === lowerTarget) {
      const resolved = resolveLocalizedValue(value, normalizedLang);
      if (resolved) {
        return resolved;
      }
    }
  }
  return null;
}

/**
 * Translates a single term or dot-separated composite label (e.g. "Living room · Vibration")
 * using language-scoped `terms`, per-entry localized `terms`, and optional built-in HA terms.
 */
export function localizeTerm(rawName, optionsOrConfig, language = "en") {
  const text = String(rawName || "").trim();
  if (!text) {
    return "";
  }
  const loc = getLocalizationConfig(optionsOrConfig);
  if (!loc) {
    return text;
  }

  const normalizedLang = normalizeLang(language);
  const langTerms =
    loc[normalizedLang] && typeof loc[normalizedLang] === "object" ? loc[normalizedLang].terms : null;
  const topTerms = loc.terms && typeof loc.terms === "object" ? loc.terms : null;
  const builtinDict = loc.translate_common_terms === true ? BUILTIN_TERM_DICTS[normalizedLang] : null;

  const translateSingle = (segment) => {
    const trimmed = String(segment || "").trim();
    if (!trimmed) {
      return "";
    }
    const fromLangTerms = lookupTermCaseInsensitive(langTerms, trimmed, normalizedLang);
    if (fromLangTerms) {
      return fromLangTerms;
    }
    const fromTopTerms = lookupTermCaseInsensitive(topTerms, trimmed, normalizedLang);
    if (fromTopTerms) {
      return fromTopTerms;
    }
    if (builtinDict) {
      const fromBuiltin = builtinDict[trimmed.toLowerCase()];
      if (fromBuiltin) {
        return fromBuiltin;
      }
    }
    return trimmed;
  };

  const directMatch = translateSingle(text);
  if (directMatch !== text) {
    return directMatch;
  }

  if (text.includes(" · ")) {
    return text
      .split(" · ")
      .map((part) => translateSingle(part))
      .join(" · ");
  }

  return text;
}

export function localizeFloorName(floorEntry, optionsOrConfig, language = "en") {
  if (!floorEntry) {
    return "";
  }
  const loc = getLocalizationConfig(optionsOrConfig);
  const normalizedLang = normalizeLang(language);
  const override = resolveBucketOverride(loc, "floors", floorEntry.floor_id, normalizedLang);
  if (override) {
    return override;
  }
  return localizeTerm(floorEntry.name || floorEntry.floor_id || "", loc, normalizedLang);
}

export function localizeAreaName(areaEntry, optionsOrConfig, language = "en") {
  if (!areaEntry) {
    return "";
  }
  const loc = getLocalizationConfig(optionsOrConfig);
  const normalizedLang = normalizeLang(language);
  const override = resolveBucketOverride(loc, "areas", areaEntry.area_id, normalizedLang);
  if (override) {
    return override;
  }
  return localizeTerm(areaEntry.name || areaEntry.area_id || "", loc, normalizedLang);
}

export function hasExplicitEntityLocalizationOverride(entityId, optionsOrConfig, language = "en") {
  const loc = getLocalizationConfig(optionsOrConfig);
  const normalizedLang = normalizeLang(language);
  return Boolean(resolveBucketOverride(loc, "entities", entityId, normalizedLang));
}

export function localizeEntityName(entityId, rawName, optionsOrConfig, language = "en") {
  const loc = getLocalizationConfig(optionsOrConfig);
  const normalizedLang = normalizeLang(language);
  const override = resolveBucketOverride(loc, "entities", entityId, normalizedLang);
  if (override) {
    return override;
  }
  return localizeTerm(rawName, loc, normalizedLang);
}

export function localizeDeviceName(deviceId, rawName, optionsOrConfig, language = "en") {
  const loc = getLocalizationConfig(optionsOrConfig);
  const normalizedLang = normalizeLang(language);
  const override = resolveBucketOverride(loc, "devices", deviceId, normalizedLang);
  if (override) {
    return override;
  }
  return localizeTerm(rawName, loc, normalizedLang);
}

const COMMON_SENSOR_LABEL_DA = {
  temperature: "Temperatur",
  humidity: "Luftfugtighed",
  "relative humidity": "Luftfugtighed",
  illuminance: "Lysstyrke",
  brightness: "Lysstyrke",
  "light level": "Lysniveau",
  occupied: "Tilstedeværelse",
  occupancy: "Tilstedeværelse",
  presence: "Tilstedeværelse",
  motion: "Bevægelse",
  dark: "Mørkt",
  darkness: "Mørke",
  power: "Effekt",
  energy: "Energi",
  battery: "Batteri",
  "battery level": "Batteriniveau",
  "carbon dioxide": "CO2",
  "air quality": "Luftkvalitet",
  pressure: "Lufttryk",
  moisture: "Fugt",
  door: "Dør",
  window: "Vindue",
  contact: "Kontakt",
  smoke: "Røg",
  water: "Vand",
  leak: "Lækage",
  voltage: "Spænding",
  current: "Strøm",
  signal: "Signal",
  "signal strength": "Signalstyrke",
  "link quality": "Forbindelseskvalitet",
};

/**
 * Translates common English Home Assistant / Dynamic Areas sensor names to natural Danish
 * when rendering in Danish locale (leaves custom or already-localized names untouched).
 *
 * @param {string} rawLabel - Prefix-stripped sensor label.
 * @param {string} [language="en"] - Active UI language.
 * @returns {string} Localized sensor label.
 */
export function localizeCommonSensorLabel(rawLabel, language = "en") {
  const trimmed = String(rawLabel || "").trim();
  if (!trimmed || normalizeLang(language) !== "da") {
    return trimmed;
  }
  const direct = COMMON_SENSOR_LABEL_DA[trimmed.toLowerCase()];
  return direct || trimmed;
}

/**
 * Extracts a compact serializable localization payload to pass into first-party custom cards.
 */
export function pickCardLocalizationConfig(options) {
  const loc = options?.localization;
  if (!loc || typeof loc !== "object") {
    return undefined;
  }
  const hasTopLevelOverrides =
    loc.translate_common_terms === true ||
    Object.keys(loc.floors || {}).length > 0 ||
    Object.keys(loc.areas || {}).length > 0 ||
    Object.keys(loc.entities || {}).length > 0 ||
    Object.keys(loc.devices || {}).length > 0 ||
    Object.keys(loc.terms || {}).length > 0;
  if (hasTopLevelOverrides) {
    return loc;
  }
  for (const [key, value] of Object.entries(loc)) {
    if (
      !RESERVED_LOCALIZATION_KEYS.has(key) &&
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length > 0
    ) {
      return loc;
    }
  }
  return undefined;
}
