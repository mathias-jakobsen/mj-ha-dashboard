/**
 * Generic, opt-in display name localization and override helper for MJ Home Dashboard.
 * Allows users with English entity/area/floor names in Home Assistant to localize display names
 * cleanly in the dashboard via `options.localization` without renaming entities in Home Assistant.
 *
 * Resolution order:
 * 1. Explicit ID override (`localization.floors[id]`, `areas[id]`, `entities[id]`, `devices[id]`)
 * 2. User-provided `localization.terms` exact/segment overrides
 * 3. Optional built-in common HA vocabulary dictionary (`localization.translate_common_terms: true`)
 * 4. Original registry/state name untouched.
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

function getLocalizationConfig(optionsOrConfig) {
  if (!optionsOrConfig || typeof optionsOrConfig !== "object") {
    return null;
  }
  if (optionsOrConfig.localization && typeof optionsOrConfig.localization === "object") {
    return optionsOrConfig.localization;
  }
  if (
    "translate_common_terms" in optionsOrConfig ||
    "floors" in optionsOrConfig ||
    "areas" in optionsOrConfig ||
    "entities" in optionsOrConfig ||
    "terms" in optionsOrConfig
  ) {
    return optionsOrConfig;
  }
  return null;
}

function lookupCaseInsensitive(mapObject, rawText) {
  if (!mapObject || typeof mapObject !== "object" || !rawText) {
    return null;
  }
  if (Object.prototype.hasOwnProperty.call(mapObject, rawText)) {
    return mapObject[rawText];
  }
  const lowerTarget = String(rawText).trim().toLowerCase();
  for (const [key, value] of Object.entries(mapObject)) {
    if (String(key).trim().toLowerCase() === lowerTarget && typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

/**
 * Translates a single term or dot-separated composite label (e.g. "Living room · Vibration")
 * using user `terms` overrides and optional built-in common HA terms for the active language.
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

  const normalizedLang = String(language || "en").split("-")[0].toLowerCase();
  const builtinDict = loc.translate_common_terms === true ? BUILTIN_TERM_DICTS[normalizedLang] : null;
  const userTerms = loc.terms && typeof loc.terms === "object" ? loc.terms : null;

  const translateSingle = (segment) => {
    const trimmed = String(segment || "").trim();
    if (!trimmed) {
      return "";
    }
    const fromUser = lookupCaseInsensitive(userTerms, trimmed);
    if (fromUser) {
      return fromUser;
    }
    if (builtinDict) {
      const fromBuiltin = builtinDict[trimmed.toLowerCase()];
      if (fromBuiltin) {
        return fromBuiltin;
      }
    }
    return trimmed;
  };

  // Try full string first.
  const directMatch = translateSingle(text);
  if (directMatch !== text) {
    return directMatch;
  }

  // Handle "Area · Label" composite titles cleanly.
  if (text.includes(" · ")) {
    const parts = text.split(" · ").map((part) => translateSingle(part));
    return parts.join(" · ");
  }

  return text;
}

export function localizeFloorName(floorEntry, optionsOrConfig, language = "en") {
  if (!floorEntry) {
    return "";
  }
  const loc = getLocalizationConfig(optionsOrConfig);
  const floorId = floorEntry.floor_id;
  if (loc?.floors && floorId && typeof loc.floors[floorId] === "string" && loc.floors[floorId].trim()) {
    return loc.floors[floorId].trim();
  }
  return localizeTerm(floorEntry.name || floorId || "", loc, language);
}

export function localizeAreaName(areaEntry, optionsOrConfig, language = "en") {
  if (!areaEntry) {
    return "";
  }
  const loc = getLocalizationConfig(optionsOrConfig);
  const areaId = areaEntry.area_id;
  if (loc?.areas && areaId && typeof loc.areas[areaId] === "string" && loc.areas[areaId].trim()) {
    return loc.areas[areaId].trim();
  }
  return localizeTerm(areaEntry.name || areaId || "", loc, language);
}

export function localizeEntityName(entityId, rawName, optionsOrConfig, language = "en") {
  const loc = getLocalizationConfig(optionsOrConfig);
  if (loc?.entities && entityId && typeof loc.entities[entityId] === "string" && loc.entities[entityId].trim()) {
    return loc.entities[entityId].trim();
  }
  return localizeTerm(rawName, loc, language);
}

export function localizeDeviceName(deviceId, rawName, optionsOrConfig, language = "en") {
  const loc = getLocalizationConfig(optionsOrConfig);
  if (loc?.devices && deviceId && typeof loc.devices[deviceId] === "string" && loc.devices[deviceId].trim()) {
    return loc.devices[deviceId].trim();
  }
  return localizeTerm(rawName, loc, language);
}

/**
 * Extracts a compact serializable localization payload to pass into first-party custom cards.
 */
export function pickCardLocalizationConfig(options) {
  const loc = options?.localization;
  if (!loc || typeof loc !== "object") {
    return undefined;
  }
  const hasOverrides =
    loc.translate_common_terms === true ||
    Object.keys(loc.floors || {}).length > 0 ||
    Object.keys(loc.areas || {}).length > 0 ||
    Object.keys(loc.entities || {}).length > 0 ||
    Object.keys(loc.devices || {}).length > 0 ||
    Object.keys(loc.terms || {}).length > 0;
  return hasOverrides ? loc : undefined;
}
