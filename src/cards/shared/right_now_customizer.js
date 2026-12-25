/**
 * Per-device customization store and native <ha-adaptive-dialog> for Home ("Right now")
 * and More ("Explore") Bento layouts, tile visibility, ordering, and per-tile sizes.
 *
 * Persistence hierarchy (highest wins):
 * 1. Device-local user preference in localStorage (`mj_home_bento_prefs_v1`)
 * 2. Strategy YAML options (`options.home.right_now` / `options.more`)
 * 3. Zero-config defaults ("bento", all discovered items visible, auto-balanced sizing)
 */

import {
  HA_FONT_FAMILY,
  getDialogHeaderActionCss,
  getDropdownTriggerCss,
  getIconButtonCss,
  getMotionTokensCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./card_styles.js";
import { BENTO_VALID_SIZES, normalizeBentoSize } from "./bento_widgets.js";
import {
  bindNativeDialogClose,
  configureAdaptiveDialog,
  escapeHtml,
  openTopLayerDropdownMenu,
  resolveCardLanguage,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./ui_helpers.js";

export const BENTO_PREFS_STORAGE_KEY = "mj_home_bento_prefs_v1";
export const BENTO_PREFS_EVENT_NAME = "mj-home-bento-prefs-changed";
export const CUSTOMIZE_RIGHT_NOW_HASH = "#customize-right-now";
export const CUSTOMIZE_EXPLORE_HASH = "#customize-explore";

const CUSTOMIZER_COLOR_TOKENS = {
  primary: {
    bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",
    fg: "var(--primary-color, #03a9f4)",
  },
  amber: {
    bg: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",
    fg: "var(--state-light-active-color, #ffc107)",
  },
  green: {
    bg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",
    fg: "var(--success-color, #4caf50)",
  },
  orange: {
    bg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",
    fg: "var(--warning-color, #ff9800)",
  },
  red: {
    bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",
    fg: "var(--error-color, #f44336)",
  },
  blue: {
    bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",
    fg: "var(--info-color, #03a9f4)",
  },
  purple: {
    bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",
    fg: "var(--purple-color, #ab47bc)",
  },
  teal: {
    bg: "rgba(38, 166, 154, 0.18)",
    fg: "#26a69a",
  },
  indigo: {
    bg: "rgba(63, 81, 181, 0.16)",
    fg: "var(--indigo-color, #5c6bc0)",
  },
};

function getCustomizerBadgeStyle(colorName) {
  const token = CUSTOMIZER_COLOR_TOKENS[colorName] || CUSTOMIZER_COLOR_TOKENS.primary;
  return `background: ${token.bg}; color: ${token.fg};`;
}

export const RIGHT_NOW_CATALOG = [
  { kind: "active_lights", icon: "mdi:lightbulb-on-outline", color: "amber", category: "status" },
  { kind: "active_media", icon: "mdi:speaker-play", color: "green", category: "live" },
  { kind: "energy_price", icon: "mdi:flash-outline", color: "amber", category: "status" },
  { kind: "calendar", icon: "mdi:calendar-clock", color: "purple", category: "status" },
  { kind: "indoor_climate", icon: "mdi:home-thermometer-outline", color: "teal", category: "status" },
  { kind: "security_status", icon: "mdi:shield-home-outline", color: "green", category: "status" },
  { kind: "weather_now", icon: "mdi:weather-partly-cloudy", color: "blue", category: "status", defaultHidden: true },
  { kind: "todo_list", icon: "mdi:checkbox-marked-outline", color: "primary", category: "status", defaultHidden: true },
  { kind: "rain_now", icon: "mdi:weather-rainy", color: "blue", category: "alerts" },
  { kind: "vehicles_attention", icon: "mdi:car-electric-outline", color: "blue", category: "alerts" },
  { kind: "vehicle_preheat", icon: "mdi:car-defrost-front", color: "blue", category: "alerts" },
  { kind: "heating", icon: "mdi:thermostat", color: "orange", category: "live" },
  { kind: "covers", icon: "mdi:blinds", color: "blue", category: "live", defaultHidden: true },
  { kind: "cameras", icon: "mdi:cctv", color: "indigo", category: "live", defaultHidden: true },
  { kind: "weather_alerts", icon: "mdi:weather-lightning-rainy", color: "orange", category: "alerts" },
  { kind: "alerts", icon: "mdi:shield-alert-outline", color: "red", category: "alerts" },
  { kind: "indoor_air", icon: "mdi:air-filter", color: "teal", category: "alerts" },
  { kind: "active_appliances", icon: "mdi:robot-vacuum", color: "green", category: "live" },
  { kind: "system_attention", icon: "mdi:heart-pulse", color: "red", category: "alerts" },
];

export const RIGHT_NOW_CATEGORIES = ["status", "live", "alerts"];

export const RIGHT_NOW_DEFAULT_HIDDEN_KINDS = RIGHT_NOW_CATALOG.filter(
  (entry) => entry.defaultHidden === true
).map((entry) => entry.kind);

export const EXPLORE_CATALOG = [
  { id: "weather", icon: "mdi:weather-partly-cloudy", color: "blue" },
  { id: "lights", icon: "mdi:lightbulb-group-outline", color: "amber" },
  { id: "climate", icon: "mdi:thermostat", color: "red" },
  { id: "calendar", icon: "mdi:calendar-month-outline", color: "purple" },
  { id: "security", icon: "mdi:shield-home-outline", color: "blue" },
  { id: "sensors", icon: "mdi:chart-box-outline", color: "teal" },
  { id: "automations", icon: "mdi:robot-outline", color: "primary" },
  { id: "media", icon: "mdi:speaker-multiple", color: "green" },
  { id: "energy", icon: "mdi:flash-outline", color: "amber" },
  { id: "vehicles", icon: "mdi:car-electric-outline", color: "blue" },
];

export const HOME_BADGES_CATALOG = [
  { id: "persons", icon: "mdi:account-group-outline", color: "green", yamlKey: "show_persons", category: "status" },
  { id: "weather", icon: "mdi:weather-partly-cloudy", color: "blue", yamlKey: "show_weather", category: "status" },
  { id: "alarm", icon: "mdi:shield-home-outline", color: "red", yamlKey: "show_alarm", category: "status" },
  { id: "house_mode", icon: "mdi:home-switch-outline", color: "purple", yamlKey: "show_house_mode", category: "status" },
  { id: "rain", icon: "mdi:weather-rainy", color: "blue", yamlKey: "show_rain", category: "alerts" },
  { id: "lights", icon: "mdi:lightbulb-on-outline", color: "amber", yamlKey: "show_lights", category: "status", defaultHidden: true },
  { id: "energy_price", icon: "mdi:flash-outline", color: "amber", yamlKey: "show_energy_price", category: "status", defaultHidden: true },
  { id: "indoor_climate", icon: "mdi:home-thermometer-outline", color: "teal", yamlKey: "show_indoor_climate", category: "status", defaultHidden: true },
  { id: "security", icon: "mdi:shield-check-outline", color: "green", yamlKey: "show_security", category: "status", defaultHidden: true },
  { id: "calendar", icon: "mdi:calendar-clock", color: "purple", yamlKey: "show_calendar", category: "status", defaultHidden: true },
  { id: "todo", icon: "mdi:checkbox-marked-outline", color: "primary", yamlKey: "show_todo", category: "status", defaultHidden: true },
  { id: "sun", icon: "mdi:weather-sunset", color: "orange", yamlKey: "show_sun", category: "status", defaultHidden: true },
  { id: "media", icon: "mdi:speaker-play", color: "green", yamlKey: "show_media", category: "live", defaultHidden: true },
  { id: "heating", icon: "mdi:fire", color: "orange", yamlKey: "show_heating", category: "live", defaultHidden: true },
  { id: "covers", icon: "mdi:blinds", color: "blue", yamlKey: "show_covers", category: "live", defaultHidden: true },
  { id: "cameras", icon: "mdi:cctv", color: "indigo", yamlKey: "show_cameras", category: "live", defaultHidden: true },
  { id: "appliances", icon: "mdi:robot-vacuum", color: "teal", yamlKey: "show_appliances", category: "live", defaultHidden: true },
  { id: "vehicles", icon: "mdi:car-electric-outline", color: "blue", yamlKey: "show_vehicles", category: "alerts", defaultHidden: true },
  { id: "system", icon: "mdi:heart-pulse", color: "red", yamlKey: "show_system", category: "alerts", defaultHidden: true },
];

export const HOME_BADGES_DEFAULT_HIDDEN_IDS = HOME_BADGES_CATALOG.filter(
  (entry) => entry.defaultHidden === true
).map((entry) => entry.id);

const RIGHT_NOW_PREF_KEYS = [
  "right_now_style",
  "right_now_order",
  "right_now_hidden",
  "right_now_tile_sizes",
  "show_quick_scenes",
  "home_badges_order",
  "home_badges_hidden",
];

const EXPLORE_PREF_KEYS = [
  "explore_style",
  "explore_order",
  "explore_hidden",
  "explore_tile_sizes",
];

const TRANSLATIONS = {
  en: {
    "dialog.right_now_title": "Customize Home",
    "dialog.explore_title": "Customize Explore",
    "dialog.tab_right_now": "Right now",
    "dialog.tab_header_chips": "Header chips",
    "dialog.subtitle": "Saved on this device. Overrides dashboard defaults.",
    "dialog.badges_visible": "Visible chips",
    "dialog.badges_hidden": "Hidden & optional chips",
    "dialog.badges_hint": "Reorder or hide chips shown in the Home header bar.",
    "dialog.badges_hidden_hint": "Enable any chip to show it at the top of Home.",
    "badge.persons": "Persons",
    "badge.weather": "Weather",
    "badge.alarm": "Alarm",
    "badge.house_mode": "House mode",
    "badge.rain": "Rain & warnings",
    "badge.lights": "Lights",
    "badge.energy_price": "Electricity price",
    "badge.indoor_climate": "Indoor climate",
    "badge.security": "Security & access",
    "badge.calendar": "Calendar",
    "badge.todo": "To-do list",
    "badge.sun": "Sun (sunrise & sunset)",
    "badge.media": "Media",
    "badge.heating": "Heating",
    "badge.covers": "Blinds",
    "badge.cameras": "Cameras",
    "badge.appliances": "Active appliances",
    "badge.vehicles": "Vehicles",
    "badge.system": "System health",
    "dialog.style_label": "Layout style",
    "dialog.style_bento": "Bento",
    "dialog.style_compact": "Compact",
    "dialog.quick_scenes": "Show quick scenes row",
    "dialog.right_now_tiles": "Visible tiles",
    "dialog.explore_tiles": "Visible tiles",
    "dialog.hidden_tiles": "Hidden & optional tiles",
    "dialog.hidden_hint": "Enable any tile to add it to your layout above.",
    "dialog.tiles_hint": "Reorder, resize, or hide active tiles.",
    "dialog.cat_status": "Status & overview",
    "dialog.cat_live": "Live activity",
    "dialog.cat_alerts": "Alerts, weather & vehicles",
    "dialog.reset": "Reset to defaults",
    "dialog.done": "Done",
    "dialog.move_up": "Move up",
    "dialog.move_down": "Move down",
    "dialog.size_label": "Tile size",
    "size.auto": "Auto",
    "size.1x1": "1x1",
    "size.2x1": "2x1",
    "size.1x2": "1x2",
    "size.2x2": "2x2",
    "kind.active_lights": "Lights",
    "kind.active_media": "Media",
    "kind.energy_price": "Electricity price",
    "kind.calendar": "Calendar",
    "kind.indoor_climate": "Indoor climate",
    "kind.security_status": "Security & access",
    "kind.weather_now": "Weather",
    "kind.todo_list": "To-do list",
    "kind.rain_now": "Rain & precipitation",
    "kind.vehicles_attention": "Vehicles",
    "kind.vehicle_preheat": "Preheat vehicle",
    "kind.heating": "Heating",
    "kind.covers": "Blinds",
    "kind.cameras": "Cameras",
    "kind.weather_alerts": "Weather warnings",
    "kind.alerts": "Security alerts",
    "kind.indoor_air": "Indoor air quality",
    "kind.active_appliances": "Active appliances",
    "kind.system_attention": "System health",
    "explore.weather": "Weather",
    "explore.lights": "Lights",
    "explore.climate": "Climate",
    "explore.calendar": "Calendar",
    "explore.security": "Security",
    "explore.sensors": "Sensors",
    "explore.automations": "Automations",
    "explore.media": "Media",
    "explore.energy": "Energy",
    "explore.vehicles": "Vehicles",
  },
  da: {
    "dialog.right_now_title": "Tilpas forside",
    "dialog.explore_title": "Tilpas Udforsk",
    "dialog.tab_right_now": "Lige nu",
    "dialog.tab_header_chips": "Top-chips",
    "dialog.subtitle": "Gemmes på denne enhed og tilsidesætter standardopsætningen.",
    "dialog.badges_visible": "Synlige top-chips",
    "dialog.badges_hidden": "Skjulte & valgfrie top-chips",
    "dialog.badges_hint": "Skift rækkefølge eller skjul chips øverst på forsiden.",
    "dialog.badges_hidden_hint": "Slå en chip til for at vise den øverst på forsiden.",
    "badge.persons": "Personer",
    "badge.weather": "Vejr",
    "badge.alarm": "Alarm",
    "badge.house_mode": "Hus-tilstand",
    "badge.rain": "Regn & varsler",
    "badge.lights": "Lys",
    "badge.energy_price": "Elpris",
    "badge.indoor_climate": "Indeklima",
    "badge.security": "Sikkerhed & adgang",
    "badge.calendar": "Kalender",
    "badge.todo": "Opgaveliste",
    "badge.sun": "Sol (opgang & nedgang)",
    "badge.media": "Medier",
    "badge.heating": "Varme",
    "badge.covers": "Gardiner",
    "badge.cameras": "Kameraer",
    "badge.appliances": "Aktive apparater",
    "badge.vehicles": "Biler",
    "badge.system": "Systemstatus",
    "dialog.style_label": "Layout-stil",
    "dialog.style_bento": "Bento",
    "dialog.style_compact": "Kompakt",
    "dialog.quick_scenes": "Vis hurtig-scener nederst",
    "dialog.right_now_tiles": "Synlige fliser",
    "dialog.explore_tiles": "Synlige fliser",
    "dialog.hidden_tiles": "Skjulte & valgfrie fliser",
    "dialog.hidden_hint": "Slå en flise til for at tilføje den til listen ovenfor.",
    "dialog.tiles_hint": "Skift rækkefølge, vælg Bento-størrelse eller skjul fliser.",
    "dialog.cat_status": "Status & overblik",
    "dialog.cat_live": "Aktivt lige nu",
    "dialog.cat_alerts": "Varsler, vejr & biler",
    "dialog.reset": "Nulstil til standard",
    "dialog.done": "Færdig",
    "dialog.move_up": "Flyt op",
    "dialog.move_down": "Flyt ned",
    "dialog.size_label": "Flisestørrelse",
    "size.auto": "Auto",
    "size.1x1": "1x1",
    "size.2x1": "2x1",
    "size.1x2": "1x2",
    "size.2x2": "2x2",
    "kind.active_lights": "Lys",
    "kind.active_media": "Medier",
    "kind.energy_price": "Elpris",
    "kind.calendar": "Kalender",
    "kind.indoor_climate": "Indeklima",
    "kind.security_status": "Sikkerhed & adgang",
    "kind.weather_now": "Vejr",
    "kind.todo_list": "Opgaveliste",
    "kind.rain_now": "Regn & nedbør",
    "kind.vehicles_attention": "Biler",
    "kind.vehicle_preheat": "Forvarm bil",
    "kind.heating": "Varme",
    "kind.covers": "Gardiner",
    "kind.cameras": "Kameraer",
    "kind.weather_alerts": "Vejrvarsler",
    "kind.alerts": "Sikkerhedsadvarsler",
    "kind.indoor_air": "Luftkvalitet",
    "kind.active_appliances": "Aktive apparater",
    "kind.system_attention": "Systemstatus",
    "explore.weather": "Vejr",
    "explore.lights": "Lys",
    "explore.climate": "Klima",
    "explore.calendar": "Kalender",
    "explore.security": "Sikkerhed",
    "explore.sensors": "Sensorer",
    "explore.automations": "Automatiseringer",
    "explore.media": "Medier",
    "explore.energy": "Energi",
    "explore.vehicles": "Biler",
  },
};

function translate(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

function normalizeStyle(rawStyle, fallback = "bento") {
  const value = String(rawStyle || "").trim().toLowerCase();
  if (value === "bento" || value === "compact") {
    return value;
  }
  return fallback;
}

function normalizeStringArray(rawList) {
  if (!Array.isArray(rawList)) {
    return [];
  }
  const seen = new Set();
  const normalized = [];
  for (const entry of rawList) {
    const text = String(entry || "").trim();
    if (text && !seen.has(text)) {
      seen.add(text);
      normalized.push(text);
    }
  }
  return normalized;
}

function normalizeTileSizeMap(rawMap) {
  if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) {
    return {};
  }
  const normalized = {};
  for (const [kind, sizeVal] of Object.entries(rawMap)) {
    const cleanedKey = String(kind || "").trim();
    const cleanedSize = normalizeBentoSize(sizeVal);
    if (cleanedKey && cleanedSize !== "auto") {
      normalized[cleanedKey] = cleanedSize;
    }
  }
  return normalized;
}

function mergeTileSizeOverrides(yamlMap, storedMap) {
  const merged = normalizeTileSizeMap(yamlMap);
  if (storedMap && typeof storedMap === "object" && !Array.isArray(storedMap)) {
    for (const [key, sizeVal] of Object.entries(storedMap)) {
      const cleanedKey = String(key || "").trim();
      const cleanedSize = normalizeBentoSize(sizeVal);
      if (!cleanedKey) continue;
      if (cleanedSize === "auto") {
        delete merged[cleanedKey];
      } else {
        merged[cleanedKey] = cleanedSize;
      }
    }
  }
  return merged;
}

/**
 * Safely reads device-local Bento preferences from localStorage.
 *
 * @returns {Object} Stored preference overrides (or empty object).
 */
export function readBentoPrefs() {
  try {
    const raw = window.localStorage?.getItem(BENTO_PREFS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Persists device-local Bento preferences and notifies all mounted cards live.
 *
 * @param {Object} nextPrefs - Preferences object to store.
 */
export function writeBentoPrefs(nextPrefs) {
  try {
    const safeObj =
      nextPrefs && typeof nextPrefs === "object" && !Array.isArray(nextPrefs) ? nextPrefs : {};
    if (Object.keys(safeObj).length === 0) {
      window.localStorage?.removeItem(BENTO_PREFS_STORAGE_KEY);
    } else {
      window.localStorage?.setItem(BENTO_PREFS_STORAGE_KEY, JSON.stringify(safeObj));
    }
  } catch {
    // Ignore storage quota or private-mode errors.
  }
  try {
    window.dispatchEvent(new CustomEvent(BENTO_PREFS_EVENT_NAME));
  } catch {
    // Ignore non-browser test environments.
  }
}

/**
 * Clears device-local Bento overrides for a specific scope ("right_now", "explore", or "all").
 *
 * @param {string} [scope="all"] - Scope to reset.
 */
export function resetBentoPrefs(scope = "all") {
  if (scope === "all") {
    writeBentoPrefs({});
    return;
  }
  const current = { ...readBentoPrefs() };
  const keysToDelete = scope === "explore" ? EXPLORE_PREF_KEYS : RIGHT_NOW_PREF_KEYS;
  for (const key of keysToDelete) {
    delete current[key];
  }
  writeBentoPrefs(current);
}

/**
 * Merges device-local overrides over YAML Right now options and zero-config defaults.
 *
 * @param {Object} [yamlConfig={}] - Card/strategy Right now config.
 * @param {Object} [overrideStoredPrefs=null] - Optional pre-read prefs (for tests).
 * @returns {Object} Effective Right now preferences.
 */
export function resolveEffectiveRightNowPrefs(yamlConfig = {}, overrideStoredPrefs = null) {
  const stored = overrideStoredPrefs ?? readBentoPrefs();
  const yamlStyle = normalizeStyle(yamlConfig?.bento_style || yamlConfig?.style, "bento");
  const yamlMobileStyle = normalizeStyle(yamlConfig?.mobile_style, yamlStyle);
  const effectiveStyle = stored.right_now_style
    ? normalizeStyle(stored.right_now_style, yamlStyle)
    : yamlStyle;
  const effectiveMobileStyle = stored.right_now_style
    ? effectiveStyle
    : yamlMobileStyle;

  const yamlOrder = normalizeStringArray(yamlConfig?.item_order || yamlConfig?.order);
  const effectiveOrder = Array.isArray(stored.right_now_order)
    ? normalizeStringArray(stored.right_now_order)
    : yamlOrder;

  const yamlHidden = normalizeStringArray(yamlConfig?.hidden_items);
  let effectiveHidden;
  if (Array.isArray(stored.right_now_hidden)) {
    effectiveHidden = new Set(normalizeStringArray(stored.right_now_hidden));
  } else {
    const yamlOrderSet = new Set(yamlOrder);
    const defaultOptInHidden = RIGHT_NOW_DEFAULT_HIDDEN_KINDS.filter(
      (kind) => !yamlOrderSet.has(kind)
    );
    effectiveHidden = new Set([...defaultOptInHidden, ...yamlHidden]);
  }

  const effectiveTileSizes = mergeTileSizeOverrides(
    yamlConfig?.tile_sizes,
    stored.right_now_tile_sizes
  );

  const yamlShowQuickScenes = yamlConfig?.show_quick_scenes !== false;
  const showQuickScenes =
    typeof stored.show_quick_scenes === "boolean"
      ? stored.show_quick_scenes
      : yamlShowQuickScenes;

  const hasDeviceOverrides = RIGHT_NOW_PREF_KEYS.some((key) => stored[key] !== undefined);

  return {
    style: effectiveStyle,
    mobileStyle: effectiveMobileStyle,
    order: effectiveOrder,
    hiddenItems: effectiveHidden,
    tileSizes: effectiveTileSizes,
    showQuickScenes,
    hasDeviceOverrides,
  };
}

/**
 * Merges device-local overrides over YAML More -> Explore options and defaults.
 *
 * @param {Object} [yamlConfig={}] - Card/strategy Explore config.
 * @param {Object} [overrideStoredPrefs=null] - Optional pre-read prefs (for tests).
 * @returns {Object} Effective Explore preferences.
 */
export function resolveEffectiveExplorePrefs(yamlConfig = {}, overrideStoredPrefs = null) {
  const stored = overrideStoredPrefs ?? readBentoPrefs();
  const yamlStyle = normalizeStyle(yamlConfig?.explore_style, "bento");
  const exploreStyle = stored.explore_style
    ? normalizeStyle(stored.explore_style, yamlStyle)
    : yamlStyle;

  const yamlOrder = normalizeStringArray(yamlConfig?.explore_order);
  const exploreOrder = Array.isArray(stored.explore_order)
    ? normalizeStringArray(stored.explore_order)
    : yamlOrder;

  const yamlHidden = normalizeStringArray(yamlConfig?.explore_hidden);
  const exploreHidden = new Set(
    Array.isArray(stored.explore_hidden)
      ? normalizeStringArray(stored.explore_hidden)
      : yamlHidden
  );

  const exploreTileSizes = mergeTileSizeOverrides(
    yamlConfig?.explore_tile_sizes,
    stored.explore_tile_sizes
  );

  const hasDeviceOverrides = EXPLORE_PREF_KEYS.some((key) => stored[key] !== undefined);

  return {
    exploreStyle,
    exploreOrder,
    exploreHidden,
    exploreTileSizes,
    hasDeviceOverrides,
  };
}

/**
 * Merges device-local overrides over YAML Home header badge options and zero-config defaults.
 *
 * @param {Object} [yamlBadges={}] - Strategy `options.home.badges` config.
 * @param {Object} [overrideStoredPrefs=null] - Optional pre-read prefs (for tests).
 * @returns {{ order: Array<string>, hiddenIds: Set<string>, hasDeviceOverrides: boolean }} Effective header chip preferences.
 */
export function resolveEffectiveHomeBadgesPrefs(yamlBadges = {}, overrideStoredPrefs = null) {
  const stored = overrideStoredPrefs ?? readBentoPrefs();
  const yamlOrder = normalizeStringArray(yamlBadges?.order);
  const order = Array.isArray(stored.home_badges_order)
    ? normalizeStringArray(stored.home_badges_order)
    : yamlOrder;

  let hiddenIds;
  if (Array.isArray(stored.home_badges_hidden)) {
    hiddenIds = new Set(normalizeStringArray(stored.home_badges_hidden));
  } else {
    hiddenIds = new Set();
    for (const entry of HOME_BADGES_CATALOG) {
      const yamlFlag = yamlBadges?.[entry.yamlKey];
      if (entry.defaultHidden) {
        if (yamlFlag !== true && !yamlOrder.includes(entry.id)) {
          hiddenIds.add(entry.id);
        }
      } else if (yamlFlag === false) {
        hiddenIds.add(entry.id);
      }
    }
  }

  const hasDeviceOverrides =
    stored.home_badges_order !== undefined || stored.home_badges_hidden !== undefined;

  return {
    order,
    hiddenIds,
    hasDeviceOverrides,
  };
}

/**
 * Orders an array of items according to an explicit preferred key order, keeping unlisted items
 * in their original relative order afterward.
 *
 * @param {Array<Object>} items - Items to sort.
 * @param {Array<string>} preferredOrder - Ordered list of keys.
 * @param {Function} getKey - Callback extracting the ordering key from each item.
 * @returns {Array<Object>} Ordered copy of items.
 */
export function applyPreferredItemOrder(items, preferredOrder, getKey) {
  if (!Array.isArray(items) || items.length <= 1 || !Array.isArray(preferredOrder) || preferredOrder.length === 0) {
    return Array.isArray(items) ? [...items] : [];
  }
  const rankMap = new Map();
  preferredOrder.forEach((key, index) => {
    if (!rankMap.has(key)) {
      rankMap.set(key, index);
    }
  });
  return items
    .map((item, originalIndex) => ({
      item,
      originalIndex,
      rank: rankMap.has(getKey(item)) ? rankMap.get(getKey(item)) : Number.MAX_SAFE_INTEGER,
    }))
    .sort((a, b) => a.rank - b.rank || a.originalIndex - b.originalIndex)
    .map((entry) => entry.item);
}

let activeDialogState = null;
let lastKnownCustomizerContext = {
  hass: null,
  language: "en",
  yamlRightNow: {},
  yamlExplore: {},
  yamlBadges: {},
  availableKinds: null,
  availableExploreRoutes: null,
  availableBadges: null,
};
let isHashListenerInstalled = false;

/**
 * Updates the live context used when #customize-right-now or #customize-explore is triggered via hash.
 *
 * @param {Object} contextPatch - Partial context update.
 */
export function registerRightNowCustomizerContext(contextPatch = {}) {
  if (contextPatch.hass) lastKnownCustomizerContext.hass = contextPatch.hass;
  if (contextPatch.language) lastKnownCustomizerContext.language = contextPatch.language;
  if (contextPatch.yamlRightNow) lastKnownCustomizerContext.yamlRightNow = contextPatch.yamlRightNow;
  if (contextPatch.yamlExplore) lastKnownCustomizerContext.yamlExplore = contextPatch.yamlExplore;
  if (contextPatch.yamlBadges) lastKnownCustomizerContext.yamlBadges = contextPatch.yamlBadges;
  if (Array.isArray(contextPatch.availableKinds) && contextPatch.availableKinds.length > 0) {
    lastKnownCustomizerContext.availableKinds = contextPatch.availableKinds;
  }
  if (Array.isArray(contextPatch.availableExploreRoutes) && contextPatch.availableExploreRoutes.length > 0) {
    lastKnownCustomizerContext.availableExploreRoutes = contextPatch.availableExploreRoutes;
  }
  if (Array.isArray(contextPatch.availableBadges) && contextPatch.availableBadges.length > 0) {
    lastKnownCustomizerContext.availableBadges = contextPatch.availableBadges;
  }
}

function clearCustomizerHashIfPresent() {
  if (typeof window === "undefined") {
    return;
  }
  if (
    window.location?.hash === CUSTOMIZE_RIGHT_NOW_HASH ||
    window.location?.hash === CUSTOMIZE_EXPLORE_HASH
  ) {
    try {
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    } catch {
      // Ignore restricted history APIs.
    }
  }
}

/**
 * Opens the native <ha-adaptive-dialog> for customizing either Right now ("right_now")
 * or More -> Explore ("explore") independently on this device.
 *
 * @param {Object} [options={}] - Dialog options ({ mode, hass, language, yamlRightNow, yamlExplore, availableKinds, availableExploreRoutes }).
 */
export function openRightNowCustomizerDialog(options = {}) {
  if (typeof document === "undefined") {
    return;
  }
  if (activeDialogState) {
    return;
  }

  const mode = options.mode === "explore" ? "explore" : "right_now";
  const isExploreMode = mode === "explore";
  const hass = options.hass || lastKnownCustomizerContext.hass;
  const language =
    options.language ||
    (hass ? resolveCardLanguage({}, hass) : lastKnownCustomizerContext.language || "en");
  const yamlRightNow = options.yamlRightNow || lastKnownCustomizerContext.yamlRightNow || {};
  const yamlExplore = options.yamlExplore || lastKnownCustomizerContext.yamlExplore || {};
  const yamlBadges = options.yamlBadges || lastKnownCustomizerContext.yamlBadges || {};
  const availableKinds =
    Array.isArray(options.availableKinds) && options.availableKinds.length > 0
      ? options.availableKinds
      : lastKnownCustomizerContext.availableKinds;
  const availableExploreRoutes =
    Array.isArray(options.availableExploreRoutes) && options.availableExploreRoutes.length > 0
      ? options.availableExploreRoutes
      : lastKnownCustomizerContext.availableExploreRoutes;
  const availableBadges =
    Array.isArray(options.availableBadges) && options.availableBadges.length > 0
      ? options.availableBadges
      : lastKnownCustomizerContext.availableBadges;
  let activeHomeTab = options.initialTab === "badges" ? "badges" : "right_now";

  const dialogTag = customElements.get("ha-adaptive-dialog")
    ? "ha-adaptive-dialog"
    : customElements.get("ha-dialog")
      ? "ha-dialog"
      : null;

  if (!dialogTag) {
    clearCustomizerHashIfPresent();
    return;
  }

  const dialogTitle = translate(
    isExploreMode ? "dialog.explore_title" : "dialog.right_now_title",
    language
  );
  const dialogEl = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogEl, { tagName: dialogTag, allowModeChange: true });
  dialogEl.hass = hass;
  dialogEl.headerTitle = dialogTitle;
  dialogEl.setAttribute("header-title", dialogTitle);
  dialogEl.style.setProperty("--ha-dialog-max-width", "540px");
  dialogEl.style.setProperty("--dialog-content-padding", "0");

  // Header action slot (Reset + Done) with isolated native shadow styles.
  const headerActionsHost = document.createElement("div");
  headerActionsHost.setAttribute("slot", "headerActionItems");
  const headerActionsShadow = headerActionsHost.attachShadow({ mode: "open" });

  const hostEl = document.createElement("div");
  hostEl.style.display = "block";
  const shadow = hostEl.attachShadow({ mode: "open" });

  // Dedicated slotted dropdown host inside the dialog so native modal inert never blocks clicks.
  const dropdownPortal = document.createElement("div");
  dropdownPortal.className = "mj-customizer-dropdown-portal";

  dialogEl.appendChild(headerActionsHost);
  dialogEl.appendChild(hostEl);
  dialogEl.appendChild(dropdownPortal);

  let activeDropdownClose = null;
  const closeActiveDropdown = () => {
    if (typeof activeDropdownClose === "function") {
      const closeFn = activeDropdownClose;
      activeDropdownClose = null;
      closeFn();
    }
  };

  let isClosing = false;
  let cleanupTimer = null;
  let didPushHistory = false;

  const finalizeRemoval = () => {
    closeActiveDropdown();
    if (cleanupTimer !== null) {
      window.clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    window.removeEventListener("popstate", onPopState);
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
    if (activeDialogState?.dialogEl === dialogEl) {
      activeDialogState = null;
    }
    clearCustomizerHashIfPresent();
  };

  const closeDialog = (fromPopState = false) => {
    if (isClosing) {
      return;
    }
    isClosing = true;
    closeActiveDropdown();
    try {
      dialogEl.open = false;
    } catch {
      // Ignore closed state errors.
    }
    if (!fromPopState && didPushHistory && window.history.state?.mjRightNowCustomizer) {
      try {
        window.history.back();
      } catch {
        // Ignore restricted history APIs.
      }
    }
    cleanupTimer = window.setTimeout(finalizeRemoval, 360);
  };

  const onPopState = () => {
    if (!isClosing) {
      closeDialog(true);
    }
  };

  const renderHeaderActions = (hasOverrides) => {
    const resetLabel = translate("dialog.reset", language);
    const doneLabel = translate("dialog.done", language);
    headerActionsShadow.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          align-items: center;
          ${getMotionTokensCss()}
        }
        ${getDialogHeaderActionCss()}
        .header-icon-btn.is-done {
          color: var(--primary-color, #03a9f4);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
        }
        .header-icon-btn:disabled {
          opacity: 0.34;
          pointer-events: none;
        }
      </style>
      <div class="dialog-header-actions">
        <button
          type="button"
          class="header-icon-btn"
          id="hdr-reset-btn"
          title="${escapeHtml(resetLabel)}"
          aria-label="${escapeHtml(resetLabel)}"
          ${hasOverrides ? "" : "disabled"}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:restore"></ha-icon>
        </button>
        <button
          type="button"
          class="header-icon-btn is-done"
          id="hdr-done-btn"
          title="${escapeHtml(doneLabel)}"
          aria-label="${escapeHtml(doneLabel)}"
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:check"></ha-icon>
        </button>
      </div>
    `;

    headerActionsShadow.getElementById("hdr-reset-btn")?.addEventListener("click", () => {
      triggerHaptic("medium");
      resetBentoPrefs(mode);
      renderDialogBody();
    });
    headerActionsShadow.getElementById("hdr-done-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      closeDialog();
    });
  };

  const resolveItemsCatalog = (effectiveOrder) => {
    if (isExploreMode) {
      const exploreColorById = new Map(EXPLORE_CATALOG.map((entry) => [entry.id, entry.color]));
      const baseCatalog =
        Array.isArray(availableExploreRoutes) && availableExploreRoutes.length > 0
          ? availableExploreRoutes.map((route) => ({
              key: route.id,
              icon: route.icon || "mdi:compass-outline",
              color: route.color || exploreColorById.get(route.id) || "primary",
              label: route.title || translate(`explore.${route.id}`, language),
            }))
          : EXPLORE_CATALOG.map((entry) => ({
              key: entry.id,
              icon: entry.icon,
              color: entry.color || "primary",
              label: translate(`explore.${entry.id}`, language),
            }));
      return applyPreferredItemOrder(baseCatalog, effectiveOrder, (entry) => entry.key);
    }

    const filtered =
      Array.isArray(availableKinds) && availableKinds.length > 0
        ? RIGHT_NOW_CATALOG.filter((entry) => availableKinds.includes(entry.kind))
        : RIGHT_NOW_CATALOG;
    const baseList = (filtered.length > 0 ? filtered : RIGHT_NOW_CATALOG).map((entry) => ({
      key: entry.kind,
      icon: entry.icon,
      color: entry.color || "primary",
      category: entry.category || "status",
      label: translate(`kind.${entry.kind}`, language),
    }));
    return applyPreferredItemOrder(baseList, effectiveOrder, (entry) => entry.key);
  };

  const resolveBadgesCatalog = (effectiveOrder) => {
    const badgeColorById = new Map(HOME_BADGES_CATALOG.map((entry) => [entry.id, entry.color]));
    const badgeIconById = new Map(HOME_BADGES_CATALOG.map((entry) => [entry.id, entry.icon]));
    const badgeCategoryById = new Map(HOME_BADGES_CATALOG.map((entry) => [entry.id, entry.category || "status"]));
    const baseList =
      Array.isArray(availableBadges) && availableBadges.length > 0
        ? availableBadges.map((entry) => ({
            key: entry.id,
            icon: entry.icon || badgeIconById.get(entry.id) || "mdi:tag-outline",
            color: entry.color || badgeColorById.get(entry.id) || "primary",
            category: entry.category || badgeCategoryById.get(entry.id) || "status",
            label: entry.label || translate(`badge.${entry.id}`, language),
          }))
        : HOME_BADGES_CATALOG.map((entry) => ({
            key: entry.id,
            icon: entry.icon,
            color: entry.color,
            category: entry.category || "status",
            label: translate(`badge.${entry.id}`, language),
          }));
    return applyPreferredItemOrder(baseList, effectiveOrder, (entry) => entry.key);
  };

  const renderDialogBody = (prevTabRect = null, prevHomeTabRect = null) => {
    closeActiveDropdown();
    const stored = readBentoPrefs();
    const rightNowPrefs = resolveEffectiveRightNowPrefs(yamlRightNow, stored);
    const explorePrefs = resolveEffectiveExplorePrefs(yamlExplore, stored);
    const badgesPrefs = resolveEffectiveHomeBadgesPrefs(yamlBadges, stored);
    const isBadgesTab = !isExploreMode && activeHomeTab === "badges";

    const activeStyle = isExploreMode ? explorePrefs.exploreStyle : rightNowPrefs.style;
    const activeOrder = isExploreMode
      ? explorePrefs.exploreOrder
      : isBadgesTab
        ? badgesPrefs.order
        : rightNowPrefs.order;
    const activeHidden = isExploreMode
      ? explorePrefs.exploreHidden
      : isBadgesTab
        ? badgesPrefs.hiddenIds
        : rightNowPrefs.hiddenItems;
    const activeTileSizes = isExploreMode ? explorePrefs.exploreTileSizes : rightNowPrefs.tileSizes;
    const hasOverrides = isExploreMode
      ? explorePrefs.hasDeviceOverrides
      : rightNowPrefs.hasDeviceOverrides || badgesPrefs.hasDeviceOverrides;

    renderHeaderActions(hasOverrides);

    const orderedCatalog = isBadgesTab
      ? resolveBadgesCatalog(activeOrder)
      : resolveItemsCatalog(activeOrder);
    const showSizePicker = !isBadgesTab && activeStyle === "bento";
    const visibleItems = orderedCatalog.filter((entry) => !activeHidden.has(entry.key));
    const hiddenItems = orderedCatalog.filter((entry) => activeHidden.has(entry.key));

    const visibleRowsHtml = visibleItems
      .map((entry, index) => {
        const currentSize = activeTileSizes[entry.key] || "auto";
        const isFirst = index === 0;
        const isLast = index === visibleItems.length - 1;
        const sizeTriggerHtml = showSizePicker
          ? `
            <button
              type="button"
              class="size-trigger"
              data-size-key="${escapeHtml(entry.key)}"
              aria-haspopup="listbox"
              aria-expanded="false"
              aria-label="${escapeHtml(translate("dialog.size_label", language))}"
            >
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translate(`size.${currentSize}`, language))}</span>
              <ha-icon class="dd-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
          `
          : "";

        return `
          <div class="tile-pref-row" data-key-row="${escapeHtml(entry.key)}">
            <span class="row-icon" style="${getCustomizerBadgeStyle(entry.color)}"><ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon></span>
            <span class="row-label">${escapeHtml(entry.label)}</span>
            <div class="row-controls">
              ${sizeTriggerHtml}
              <button
                type="button"
                class="order-btn"
                data-move-key="${escapeHtml(entry.key)}"
                data-move-dir="-1"
                ${isFirst ? "disabled" : ""}
                aria-label="${escapeHtml(translate("dialog.move_up", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:chevron-up"></ha-icon>
              </button>
              <button
                type="button"
                class="order-btn"
                data-move-key="${escapeHtml(entry.key)}"
                data-move-dir="1"
                ${isLast ? "disabled" : ""}
                aria-label="${escapeHtml(translate("dialog.move_down", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:chevron-down"></ha-icon>
              </button>
              <button
                type="button"
                class="toggle-switch is-on"
                role="switch"
                aria-checked="true"
                data-toggle-key="${escapeHtml(entry.key)}"
                aria-label="${escapeHtml(entry.label)}"
              >
                <span class="toggle-thumb"></span>
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    let hiddenSectionHtml = "";
    if (hiddenItems.length > 0) {
      let hiddenGroupsHtml = "";
      if (!isExploreMode) {
        for (const catKey of RIGHT_NOW_CATEGORIES) {
          const catEntries = hiddenItems.filter((entry) => entry.category === catKey);
          if (catEntries.length === 0) continue;
          const catRows = catEntries
            .map(
              (entry) => `
                <div class="tile-pref-row is-hidden" data-key-row="${escapeHtml(entry.key)}">
                  <span class="row-icon" style="${getCustomizerBadgeStyle(entry.color)}"><ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon></span>
                  <span class="row-label">${escapeHtml(entry.label)}</span>
                  <div class="row-controls">
                    <button
                      type="button"
                      class="toggle-switch"
                      role="switch"
                      aria-checked="false"
                      data-toggle-key="${escapeHtml(entry.key)}"
                      aria-label="${escapeHtml(entry.label)}"
                    >
                      <span class="toggle-thumb"></span>
                    </button>
                  </div>
                </div>
              `
            )
            .join("");
          hiddenGroupsHtml += `
            <div class="cat-group">
              <span class="cat-label">${escapeHtml(translate(`dialog.cat_${catKey}`, language))}</span>
              <div class="tiles-list">${catRows}</div>
            </div>
          `;
        }
      } else {
        const hiddenRows = hiddenItems
          .map(
            (entry) => `
              <div class="tile-pref-row is-hidden" data-key-row="${escapeHtml(entry.key)}">
                <span class="row-icon" style="${getCustomizerBadgeStyle(entry.color)}"><ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon></span>
                <span class="row-label">${escapeHtml(entry.label)}</span>
                <div class="row-controls">
                  <button
                    type="button"
                    class="toggle-switch"
                    role="switch"
                    aria-checked="false"
                    data-toggle-key="${escapeHtml(entry.key)}"
                    aria-label="${escapeHtml(entry.label)}"
                  >
                    <span class="toggle-thumb"></span>
                  </button>
                </div>
              </div>
            `
          )
          .join("");
        hiddenGroupsHtml = `<div class="tiles-list">${hiddenRows}</div>`;
      }
      hiddenSectionHtml = `
        <div class="section-head">
          <span class="section-title">${escapeHtml(translate(isBadgesTab ? "dialog.badges_hidden" : "dialog.hidden_tiles", language))}</span>
          <span class="section-hint">${escapeHtml(translate(isBadgesTab ? "dialog.badges_hidden_hint" : "dialog.hidden_hint", language))}</span>
        </div>
        ${hiddenGroupsHtml}
      `;
    }

    const quickScenesRowHtml =
      !isExploreMode && !isBadgesTab
        ? `
        <div class="setting-row">
          <span class="setting-row-left">
            <ha-icon icon="mdi:palette-outline"></ha-icon>
            <span>${escapeHtml(translate("dialog.quick_scenes", language))}</span>
          </span>
          <button
            type="button"
            class="toggle-switch ${rightNowPrefs.showQuickScenes ? "is-on" : ""}"
            role="switch"
            aria-checked="${rightNowPrefs.showQuickScenes ? "true" : "false"}"
            id="toggle-quick-scenes"
            aria-label="${escapeHtml(translate("dialog.quick_scenes", language))}"
          >
            <span class="toggle-thumb"></span>
          </button>
        </div>
      `
      : "";

    shadow.innerHTML = `
      <style>
        :host {
          display: block;
          ${getMotionTokensCss()}
          font-family: ${HA_FONT_FAMILY};
          color: var(--primary-text-color);
        }
        .customizer-body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 4px 16px 20px;
          box-sizing: border-box;
        }
        .customizer-subtitle {
          font-size: 12.5px;
          line-height: 1.35;
          color: var(--secondary-text-color);
          margin: 0;
        }
        .control-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .control-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        ${getSegmentedTabsCss(".seg-track", ".seg-btn")}
        .setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 52px;
          padding: 8px 12px;
          box-sizing: border-box;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .setting-row-left {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 14px;
          font-weight: 500;
          --mdc-icon-size: 20px;
        }
        .setting-row-left ha-icon {
          color: var(--primary-color, #03a9f4);
        }
        .section-head {
          display: flex;
          flex-direction: column;
          gap: 2px;
          margin-top: 2px;
        }
        .section-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .section-hint {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .cat-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .cat-label {
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: var(--secondary-text-color);
          padding-left: 2px;
        }
        .tiles-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .tile-pref-row {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 54px;
          padding: 6px 10px;
          box-sizing: border-box;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          transition: opacity 140ms ease, background-color 140ms ease;
        }
        .tile-pref-row.is-hidden {
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025);
          opacity: 0.72;
        }
        .row-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 19px;
        }
        .row-label {
          flex: 1 1 auto;
          min-width: 0;
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .row-controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        ${getDropdownTriggerCss(".size-trigger", { height: "34px", fontSize: "12px" })}
        ${getIconButtonCss(".order-btn", { size: "34px", iconSize: "18px" })}
        .order-btn {
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
        }
        .order-btn:disabled {
          opacity: 0.32;
          cursor: default;
          pointer-events: none;
        }
        .toggle-switch {
          appearance: none;
          border: none;
          width: 44px;
          height: 26px;
          border-radius: 999px;
          padding: 3px;
          margin-left: 2px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.28);
          display: inline-flex;
          align-items: center;
          cursor: pointer;
          transition: background-color 160ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .toggle-switch.is-on {
          background: var(--primary-color, #03a9f4);
        }
        .toggle-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
          transition: transform 160ms var(--mj-ease-standard, ease);
        }
        .toggle-switch.is-on .toggle-thumb {
          transform: translateX(18px);
        }
        ${getReducedMotionCss()}
      </style>
      <div class="customizer-body">
        <p class="customizer-subtitle">${escapeHtml(translate("dialog.subtitle", language))}</p>

        ${
          !isExploreMode
            ? `
              <div class="seg-track" id="seg-home-section" role="tablist">
                <div class="mj-tab-indicator"></div>
                <button type="button" class="seg-btn ${!isBadgesTab ? "active" : ""}" data-home-tab="right_now">
                  <ha-ripple></ha-ripple>
                  <span>${escapeHtml(translate("dialog.tab_right_now", language))}</span>
                </button>
                <button type="button" class="seg-btn ${isBadgesTab ? "active" : ""}" data-home-tab="badges">
                  <ha-ripple></ha-ripple>
                  <span>${escapeHtml(translate("dialog.tab_header_chips", language))}</span>
                </button>
              </div>
            `
            : ""
        }

        ${
          !isBadgesTab
            ? `
              <div class="control-group">
                <span class="control-label">${escapeHtml(translate("dialog.style_label", language))}</span>
                <div class="seg-track" id="seg-style" role="tablist">
                  <div class="mj-tab-indicator"></div>
                  <button type="button" class="seg-btn ${activeStyle === "bento" ? "active" : ""}" data-layout-style="bento">
                    <ha-ripple></ha-ripple>
                    <span>${escapeHtml(translate("dialog.style_bento", language))}</span>
                  </button>
                  <button type="button" class="seg-btn ${activeStyle === "compact" ? "active" : ""}" data-layout-style="compact">
                    <ha-ripple></ha-ripple>
                    <span>${escapeHtml(translate("dialog.style_compact", language))}</span>
                  </button>
                </div>
              </div>
            `
            : ""
        }

        ${quickScenesRowHtml}

        <div class="section-head">
          <span class="section-title">${escapeHtml(translate(isBadgesTab ? "dialog.badges_visible" : isExploreMode ? "dialog.explore_tiles" : "dialog.right_now_tiles", language))}</span>
          <span class="section-hint">${escapeHtml(translate(isBadgesTab ? "dialog.badges_hint" : "dialog.tiles_hint", language))}</span>
        </div>

        ${visibleRowsHtml ? `<div class="tiles-list">${visibleRowsHtml}</div>` : ""}

        ${hiddenSectionHtml}
      </div>
    `;

    const homeTabTrack = shadow.getElementById("seg-home-section");
    const activeHomeTabBtn = homeTabTrack?.querySelector(".seg-btn.active");
    if (homeTabTrack && activeHomeTabBtn) {
      syncSegmentedTabIndicator(homeTabTrack, activeHomeTabBtn, {
        animate: Boolean(prevHomeTabRect),
        fromRect: prevHomeTabRect,
      });
    }

    const segTrack = shadow.getElementById("seg-style");
    const activeSegBtn = segTrack?.querySelector(".seg-btn.active");
    if (segTrack && activeSegBtn) {
      syncSegmentedTabIndicator(segTrack, activeSegBtn, {
        animate: Boolean(prevTabRect),
        fromRect: prevTabRect,
      });
    }

    const styleKey = isExploreMode ? "explore_style" : "right_now_style";
    const orderKey = isExploreMode
      ? "explore_order"
      : isBadgesTab
        ? "home_badges_order"
        : "right_now_order";
    const hiddenKey = isExploreMode
      ? "explore_hidden"
      : isBadgesTab
        ? "home_badges_hidden"
        : "right_now_hidden";
    const sizesKey = isExploreMode ? "explore_tile_sizes" : "right_now_tile_sizes";

    shadow.querySelectorAll("[data-home-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTab = btn.getAttribute("data-home-tab");
        if (!nextTab || nextTab === activeHomeTab) return;
        const prevBtn = shadow.querySelector("#seg-home-section .seg-btn.active");
        const capturedRect = prevBtn
          ? { left: prevBtn.offsetLeft, width: prevBtn.offsetWidth }
          : null;
        triggerHaptic("selection");
        activeHomeTab = nextTab;
        renderDialogBody(null, capturedRect);
      });
    });

    shadow.querySelectorAll("[data-layout-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextStyle = btn.getAttribute("data-layout-style");
        if (!nextStyle || nextStyle === activeStyle) return;
        const prevBtn = shadow.querySelector("#seg-style .seg-btn.active");
        const capturedRect = prevBtn
          ? { left: prevBtn.offsetLeft, width: prevBtn.offsetWidth }
          : null;
        triggerHaptic("selection");
        writeBentoPrefs({ ...readBentoPrefs(), [styleKey]: nextStyle });
        renderDialogBody(capturedRect);
      });
    });

    shadow.getElementById("toggle-quick-scenes")?.addEventListener("click", () => {
      triggerHaptic("selection");
      const current = resolveEffectiveRightNowPrefs(yamlRightNow);
      writeBentoPrefs({ ...readBentoPrefs(), show_quick_scenes: !current.showQuickScenes });
      renderDialogBody();
    });

    shadow.querySelectorAll("[data-toggle-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const itemKey = btn.getAttribute("data-toggle-key");
        if (!itemKey) return;
        triggerHaptic("selection");
        const hiddenSet = new Set(activeHidden);
        if (hiddenSet.has(itemKey)) {
          hiddenSet.delete(itemKey);
        } else {
          hiddenSet.add(itemKey);
        }
        writeBentoPrefs({ ...readBentoPrefs(), [hiddenKey]: Array.from(hiddenSet) });
        renderDialogBody();
      });
    });

    shadow.querySelectorAll("[data-move-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const itemKey = btn.getAttribute("data-move-key");
        const direction = Number(btn.getAttribute("data-move-dir") || 0);
        if (!itemKey || !direction) return;
        const visibleKeys = visibleItems.map((entry) => entry.key);
        const hiddenKeys = hiddenItems.map((entry) => entry.key);
        const currentIdx = visibleKeys.indexOf(itemKey);
        const targetIdx = currentIdx + direction;
        if (currentIdx < 0 || targetIdx < 0 || targetIdx >= visibleKeys.length) {
          return;
        }
        triggerHaptic("selection");
        const swappedVisible = [...visibleKeys];
        [swappedVisible[currentIdx], swappedVisible[targetIdx]] = [
          swappedVisible[targetIdx],
          swappedVisible[currentIdx],
        ];
        writeBentoPrefs({
          ...readBentoPrefs(),
          [orderKey]: [...swappedVisible, ...hiddenKeys],
        });
        renderDialogBody();
      });
    });

    shadow.querySelectorAll("[data-size-key]").forEach((triggerBtn) => {
      triggerBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const itemKey = triggerBtn.getAttribute("data-size-key");
        if (!itemKey) return;
        triggerHaptic("selection");
        const currentSize = activeTileSizes[itemKey] || "auto";
        closeActiveDropdown();
        activeDropdownClose = openTopLayerDropdownMenu({
          hostElement: hostEl,
          mountContainer: dropdownPortal,
          triggerElement: triggerBtn,
          selectedValue: currentSize,
          align: "right",
          minWidth: 136,
          maxWidth: 168,
          ariaLabel: translate("dialog.size_label", language),
          items: BENTO_VALID_SIZES.map((sizeOption) => ({
            value: sizeOption,
            label: translate(`size.${sizeOption}`, language),
          })),
          onSelect: (selectedValue) => {
            activeDropdownClose = null;
            const prev = readBentoPrefs();
            const nextSizes = {
              ...(prev[sizesKey] && typeof prev[sizesKey] === "object" ? prev[sizesKey] : {}),
              [itemKey]: selectedValue,
            };
            writeBentoPrefs({ ...prev, [sizesKey]: nextSizes });
            renderDialogBody();
          },
          onClose: () => {
            activeDropdownClose = null;
          },
        });
      });
    });
  };

  bindNativeDialogClose(dialogEl, finalizeRemoval, { tagName: dialogTag });

  // Dismiss any floating size dropdown when dragging bottom sheet or tapping outside.
  dialogEl.addEventListener("touchmove", closeActiveDropdown, { passive: true });
  dialogEl.addEventListener("pointerdown", (pointerEvent) => {
    if (activeDropdownClose && !dropdownPortal.contains(pointerEvent.target)) {
      closeActiveDropdown();
    }
  });

  renderDialogBody();
  document.body.appendChild(dialogEl);

  const expectedHash = isExploreMode ? CUSTOMIZE_EXPLORE_HASH : CUSTOMIZE_RIGHT_NOW_HASH;
  if (window.location?.hash !== expectedHash) {
    try {
      window.history.pushState({ mjRightNowCustomizer: true }, "");
      didPushHistory = true;
    } catch {
      didPushHistory = false;
    }
  }
  window.addEventListener("popstate", onPopState);

  activeDialogState = { dialogEl, closeDialog };
  window.requestAnimationFrame(() => {
    try {
      dialogEl.open = true;
    } catch {
      // Ignore if element disconnected early.
    }
  });
}

/**
 * Installs a single idempotent hashchange listener so navigating to `#customize-right-now`
 * or `#customize-explore` opens the respective native customization dialog.
 */
export function installRightNowCustomizerHashListener() {
  if (typeof window === "undefined" || isHashListenerInstalled) {
    return;
  }
  isHashListenerInstalled = true;
  const checkHash = () => {
    const hash = window.location?.hash;
    if (hash === CUSTOMIZE_RIGHT_NOW_HASH) {
      openRightNowCustomizerDialog({ mode: "right_now" });
    } else if (hash === CUSTOMIZE_EXPLORE_HASH) {
      openRightNowCustomizerDialog({ mode: "explore" });
    }
  };
  window.addEventListener("hashchange", checkHash);
  window.addEventListener("location-changed", checkHash);
}
