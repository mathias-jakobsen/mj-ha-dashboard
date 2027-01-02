/**
 * Per-device customization store and streamlined native <ha-adaptive-dialog> ("+ Add" sheet)
 * for Home ("Right now" + "Header chips") and More ("Explore") Bento layouts.
 *
 * Persistence hierarchy (highest wins):
 * 1. Device-local user preference in localStorage (`mj_home_bento_prefs_v1`)
 * 2. Strategy YAML options (`options.home.right_now` / `options.home.badges` / `options.more`)
 * 3. Zero-config defaults ("bento", all discovered default items visible, auto-balanced sizing)
 *
 * Reordering, Bento tile resizing, hiding, layout switching, and reset happen directly on-page
 * via `bento_editor.js` Edit Mode; this module owns the preference store, catalog metadata,
 * hash triggers (`#customize-right-now` / `#customize-explore`), and the focused "+ Add" sheet.
 */

import {
  DIALOG_CONTENT_PADDING,
  HA_FONT_FAMILY,
  getDialogHeaderActionCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./card_styles.js";
import {
  recordEditSessionSnapshot,
  registerEditPrefsBridge,
  toggleEditModeScope,
  updateEditSessionContext,
} from "./bento_editor.js";
import { normalizeBentoPackingMode, normalizeBentoSize } from "./bento_widgets.js";
import {
  buildCustomEntityKey,
  normalizeCustomEntityList,
  normalizeCustomEntityRecord,
} from "./custom_entities.js";
import { acquireModalOverlayLock } from "./dialog_host.js";
import { getCustomEntityPickerCss, mountCustomEntityPicker } from "./custom_entity_picker.js";
import {
  BENTO_PREFS_EVENT_NAME,
  readEffectiveBentoPrefs,
  writeEffectiveBentoPrefs,
} from "./dashboard_prefs_sync.js";
import {
  bindNativeDialogClose,
  blurDeepActiveElementIfPointer,
  configureAdaptiveDialog,
  consumeHistoryEntryWithBack,
  escapeHtml,
  resolveCardLanguage,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./ui_helpers.js";

export { BENTO_PREFS_EVENT_NAME };
export const CUSTOMIZE_RIGHT_NOW_HASH = "#customize-right-now";
export const CUSTOMIZE_TOP_CHIPS_HASH = "#customize-top-chips";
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
  { kind: "heating", icon: "mdi:fire", color: "red", category: "live" },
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
  { id: "todo", icon: "mdi:checkbox-marked-outline", color: "primary" },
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
  { id: "heating", icon: "mdi:fire", color: "red", yamlKey: "show_heating", category: "live", defaultHidden: true },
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
  "right_now_packing",
  "right_now_order",
  "right_now_hidden",
  "right_now_tile_sizes",
  "right_now_custom_entities",
  "show_quick_scenes",
];

const HOME_BADGES_PREF_KEYS = [
  "home_badges_order",
  "home_badges_hidden",
  "home_badges_custom_entities",
];

const EXPLORE_PREF_KEYS = [
  "explore_style",
  "explore_packing",
  "explore_order",
  "explore_hidden",
  "explore_tile_sizes",
];

const TRANSLATIONS = {
  en: {
    "dialog.add_right_now_title": "Add to Right now",
    "dialog.add_badges_title": "Add top chip",
    "dialog.add_explore_title": "Add to Explore",
    "dialog.edit_entity_title": "Edit custom entity",
    "dialog.tab_builtin": "Built-in",
    "dialog.tab_custom": "Custom entity",
    "dialog.add_tiles_hint": "Tap any hidden or optional tile to add it to Right now.",
    "dialog.add_badges_hint": "Tap any hidden or optional chip to show it at the top of Home.",
    "dialog.add_explore_hint": "Tap any hidden tile to add it back to Explore.",
    "dialog.all_tiles_visible": "All available tiles are already on your layout.",
    "dialog.all_badges_visible": "All available top chips are already visible.",
    "dialog.add_action": "Add",
    "dialog.cat_status": "Status & overview",
    "dialog.cat_live": "Live activity",
    "dialog.cat_alerts": "Alerts, weather & vehicles",
    "dialog.done": "Done",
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
    "explore.todo": "To-do",
    "explore.security": "Security",
    "explore.sensors": "Sensors",
    "explore.automations": "Automations",
    "explore.media": "Media",
    "explore.energy": "Energy",
    "explore.vehicles": "Vehicles",
  },
  da: {
    "dialog.add_right_now_title": "Tilføj til Lige nu",
    "dialog.add_badges_title": "Tilføj top-chip",
    "dialog.add_explore_title": "Tilføj til Udforsk",
    "dialog.edit_entity_title": "Redigér egen entitet",
    "dialog.tab_builtin": "Indbygget",
    "dialog.tab_custom": "Egen entitet",
    "dialog.add_tiles_hint": "Tryk på en skjult eller valgfri flise for at tilføje den til Lige nu.",
    "dialog.add_badges_hint": "Tryk på en skjult eller valgfri chip for at vise den øverst på forsiden.",
    "dialog.add_explore_hint": "Tryk på en skjult flise for at tilføje den til Udforsk igen.",
    "dialog.all_tiles_visible": "Alle tilgængelige fliser er allerede vist i dit layout.",
    "dialog.all_badges_visible": "Alle tilgængelige top-chips er allerede synlige.",
    "dialog.add_action": "Tilføj",
    "dialog.cat_status": "Status & overblik",
    "dialog.cat_live": "Aktivt lige nu",
    "dialog.cat_alerts": "Varsler, vejr & biler",
    "dialog.done": "Færdig",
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
    "explore.todo": "Opgaver",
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

/**
 * Looks up catalog metadata (icon, color, localized label) for a Right now tile kind.
 *
 * @param {string} kind - Dynamic tile kind identifier.
 * @param {string} [language="en"] - Resolved UI language.
 * @returns {{ kind: string, icon: string, color: string, label: string }|null}
 */
export function resolveRightNowCatalogEntry(kind, language = "en") {
  const entry = RIGHT_NOW_CATALOG.find((item) => item.kind === kind);
  if (!entry) {
    return null;
  }
  return {
    ...entry,
    label: translate(`kind.${entry.kind}`, language),
  };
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
 * Safely reads effective Bento preferences from the active storage scope (user-synced or device-local).
 *
 * @returns {Object} Stored preference overrides (or empty object).
 */
export function readBentoPrefs() {
  return readEffectiveBentoPrefs();
}

/**
 * Persists effective Bento preferences (synced to HA user account or device-local),
 * records an Undo step when Edit Mode is active, and notifies all mounted cards live.
 *
 * @param {Object} nextPrefs - Preferences object to store.
 */
export function writeBentoPrefs(nextPrefs) {
  const safeObj =
    nextPrefs && typeof nextPrefs === "object" && !Array.isArray(nextPrefs) ? nextPrefs : {};
  const previousPrefs = readBentoPrefs();
  recordEditSessionSnapshot(previousPrefs, safeObj);
  writeEffectiveBentoPrefs(safeObj, { hass: lastKnownCustomizerContext.hass || null });
}

registerEditPrefsBridge({
  readPrefs: readBentoPrefs,
  writePrefs: writeBentoPrefs,
});

/**
 * Clears Bento overrides for a specific scope ("right_now", "badges", "explore", or "all").
 *
 * @param {string} [scope="all"] - Scope to reset.
 */
export function resetBentoPrefs(scope = "all") {
  if (scope === "all") {
    writeBentoPrefs({});
    return;
  }
  const current = { ...readBentoPrefs() };
  const keysToDelete =
    scope === "explore"
      ? EXPLORE_PREF_KEYS
      : scope === "badges"
        ? HOME_BADGES_PREF_KEYS
        : RIGHT_NOW_PREF_KEYS;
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

  const yamlPacking = normalizeBentoPackingMode(yamlConfig?.packing, "smart");
  const effectivePacking = stored.right_now_packing
    ? normalizeBentoPackingMode(stored.right_now_packing, yamlPacking)
    : yamlPacking;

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
  const customEntities = normalizeCustomEntityList(stored.right_now_custom_entities);

  return {
    style: effectiveStyle,
    mobileStyle: effectiveMobileStyle,
    packing: effectivePacking,
    order: effectiveOrder,
    hiddenItems: effectiveHidden,
    tileSizes: effectiveTileSizes,
    customEntities,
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

  const yamlPacking = normalizeBentoPackingMode(yamlConfig?.explore_packing, "smart");
  const explorePacking = stored.explore_packing
    ? normalizeBentoPackingMode(stored.explore_packing, yamlPacking)
    : yamlPacking;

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
    explorePacking,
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

  const hasDeviceOverrides = HOME_BADGES_PREF_KEYS.some((key) => stored[key] !== undefined);
  const customEntities = normalizeCustomEntityList(stored.home_badges_custom_entities);

  return {
    order,
    hiddenIds,
    customEntities,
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
 * Updates the live context used by the streamlined "+ Add" sheet.
 *
 * @param {Object} contextPatch - Partial context update.
 */
export function registerRightNowCustomizerContext(contextPatch = {}) {
  if (contextPatch.hass) lastKnownCustomizerContext.hass = contextPatch.hass;
  if (contextPatch.language) lastKnownCustomizerContext.language = contextPatch.language;
  updateEditSessionContext({
    hass: lastKnownCustomizerContext.hass,
    language: lastKnownCustomizerContext.language,
  });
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
    window.location?.hash === CUSTOMIZE_TOP_CHIPS_HASH ||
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
 * Opens a dedicated, single-purpose native `<ha-adaptive-dialog>` "+ Add" sheet for restoring
 * hidden or optional tiles ("right_now", "explore") or header chips ("badges") with one tap.
 *
 * @param {Object} [options={}] - Dialog options ({ mode, initialTab, hass, language, yamlRightNow, yamlExplore, yamlBadges, availableKinds, availableExploreRoutes, availableBadges }).
 */
export function openAddItemsDialog(options = {}) {
  if (typeof document === "undefined") {
    return;
  }
  if (activeDialogState) {
    return;
  }

  const mode =
    options.mode === "explore"
      ? "explore"
      : options.mode === "badges" || options.initialTab === "badges"
        ? "badges"
        : "right_now";
  const isExploreMode = mode === "explore";
  const isBadgesMode = mode === "badges";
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

  const dialogTag = customElements.get("ha-adaptive-dialog")
    ? "ha-adaptive-dialog"
    : customElements.get("ha-dialog")
      ? "ha-dialog"
      : null;

  if (!dialogTag) {
    clearCustomizerHashIfPresent();
    return;
  }

  const editCustomEntityId = String(options.editCustomEntityId || "").trim();
  const supportsCustomEntities = !isExploreMode;
  const dialogTitleKey = editCustomEntityId
    ? "dialog.edit_entity_title"
    : isExploreMode
      ? "dialog.add_explore_title"
      : isBadgesMode
        ? "dialog.add_badges_title"
        : "dialog.add_right_now_title";
  const dialogTitle = translate(dialogTitleKey, language);
  const dialogElement = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogElement, { tagName: dialogTag, allowModeChange: false });
  dialogElement.hass = hass;
  dialogElement.headerTitle = dialogTitle;
  dialogElement.setAttribute("header-title", dialogTitle);
  dialogElement.style.setProperty("--ha-dialog-max-width", "540px");
  dialogElement.style.setProperty("--dialog-content-padding", "0");

  // Header action slot (Done) matching native popup header actions.
  const headerActionsHost = document.createElement("div");
  headerActionsHost.setAttribute("slot", "headerActionItems");
  const headerActionsShadow = headerActionsHost.attachShadow({ mode: "open" });

  const hostElement = document.createElement("div");
  hostElement.style.display = "block";
  hostElement.style.contain = "layout style";
  const shadow = hostElement.attachShadow({ mode: "open" });

  dialogElement.appendChild(headerActionsHost);
  dialogElement.appendChild(hostElement);

  const releaseModalOverlayLock = acquireModalOverlayLock("right_now_customizer");
  let isClosing = false;
  let cleanupTimer = null;
  let didPushHistory = false;
  let activePickerCleanup = null;
  const customPickerState = {};
  let isShellMounted = false;
  let activeTab =
    !supportsCustomEntities
      ? "builtin"
      : editCustomEntityId || options.initialTab === "custom"
        ? "custom"
        : null;

  const finalizeRemoval = () => {
    if (typeof activePickerCleanup === "function") {
      activePickerCleanup();
      activePickerCleanup = null;
    }
    if (cleanupTimer !== null) {
      window.clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    window.removeEventListener("popstate", onPopState, true);
    window.removeEventListener("location-changed", onLocationChanged);
    if (didPushHistory && window.history.state?.mjRightNowAddSheet) {
      didPushHistory = false;
      consumeHistoryEntryWithBack();
    }
    if (dialogElement.parentNode) {
      dialogElement.parentNode.removeChild(dialogElement);
    }
    releaseModalOverlayLock();
    if (activeDialogState?.dialogElement === dialogElement) {
      activeDialogState = null;
    }
    clearCustomizerHashIfPresent();
    blurDeepActiveElementIfPointer();
  };

  const closeDialog = (fromPopState = false) => {
    if (isClosing) {
      return;
    }
    isClosing = true;
    try {
      dialogElement.open = false;
    } catch {
      // Ignore closed state errors.
    }
    if (!fromPopState && didPushHistory && window.history.state?.mjRightNowAddSheet) {
      didPushHistory = false;
      consumeHistoryEntryWithBack();
    }
    cleanupTimer = window.setTimeout(finalizeRemoval, 360);
  };

  const onPopState = (popEvent) => {
    if (!isClosing && didPushHistory && !window.history.state?.mjRightNowAddSheet) {
      didPushHistory = false;
      if (typeof popEvent?.stopImmediatePropagation === "function") {
        popEvent.stopImmediatePropagation();
      }
      closeDialog(true);
    }
  };

  const onLocationChanged = () => {
    if (!isClosing) {
      closeDialog(true);
    }
  };

  const doneLabel = translate("dialog.done", language);
  headerActionsShadow.innerHTML = `
    <style>
      :host {
        display: inline-flex;
        align-items: center;
        ${getMotionTokensCss()}
      }
      ${getDialogHeaderActionCss()}
      .dialog-header-actions {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding-right: 12px;
      }
    </style>
    <div class="dialog-header-actions">
      <button
        type="button"
        class="header-text-btn"
        id="hdr-done-btn"
        aria-label="${escapeHtml(doneLabel)}"
      >
        <ha-ripple></ha-ripple>
        <span>${escapeHtml(doneLabel)}</span>
      </button>
    </div>
  `;
  headerActionsShadow.getElementById("hdr-done-btn")?.addEventListener("click", () => {
    triggerHaptic("selection");
    closeDialog();
  });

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
    const badgeCategoryById = new Map(
      HOME_BADGES_CATALOG.map((entry) => [entry.id, entry.category || "status"])
    );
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

  const renderAddRowHtml = (entry) => `
    <button
      type="button"
      class="add-item-row"
      data-add-key="${escapeHtml(entry.key)}"
      aria-label="${escapeHtml(`${translate("dialog.add_action", language)}: ${entry.label}`)}"
    >
      <ha-ripple></ha-ripple>
      <span class="row-icon" style="${getCustomizerBadgeStyle(entry.color)}">
        <ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon>
      </span>
      <span class="row-label">${escapeHtml(entry.label)}</span>
      <span class="row-add-pill">
        <ha-icon icon="mdi:plus"></ha-icon>
        <span>${escapeHtml(translate("dialog.add_action", language))}</span>
      </span>
    </button>
  `;

  const renderDialogBody = ({ animatePanel = false } = {}) => {
    if (typeof activePickerCleanup === "function") {
      activePickerCleanup();
      activePickerCleanup = null;
    }

    const stored = readBentoPrefs();
    const rightNowPrefs = resolveEffectiveRightNowPrefs(yamlRightNow, stored);
    const explorePrefs = resolveEffectiveExplorePrefs(yamlExplore, stored);
    const badgesPrefs = resolveEffectiveHomeBadgesPrefs(yamlBadges, stored);

    const activeOrder = isExploreMode
      ? explorePrefs.exploreOrder
      : isBadgesMode
        ? badgesPrefs.order
        : rightNowPrefs.order;
    const activeHidden = isExploreMode
      ? explorePrefs.exploreHidden
      : isBadgesMode
        ? badgesPrefs.hiddenIds
        : rightNowPrefs.hiddenItems;

    const orderedCatalog = isBadgesMode
      ? resolveBadgesCatalog(activeOrder)
      : resolveItemsCatalog(activeOrder);
    const hiddenItems = orderedCatalog.filter((entry) => activeHidden.has(entry.key));

    if (activeTab === null) {
      activeTab = supportsCustomEntities && hiddenItems.length === 0 ? "custom" : "builtin";
    }

    const showTabStrip = supportsCustomEntities && !editCustomEntityId;
    const customListKey = isBadgesMode ? "home_badges_custom_entities" : "right_now_custom_entities";
    const orderKey = isBadgesMode ? "home_badges_order" : "right_now_order";

    let listHtml = "";
    if (hiddenItems.length === 0) {
      const emptyKey = isBadgesMode ? "dialog.all_badges_visible" : "dialog.all_tiles_visible";
      listHtml = `
        <div class="empty-state">
          <ha-icon icon="mdi:check-circle-outline"></ha-icon>
          <span>${escapeHtml(translate(emptyKey, language))}</span>
        </div>
      `;
    } else if (!isExploreMode) {
      for (const categoryKey of RIGHT_NOW_CATEGORIES) {
        const categoryEntries = hiddenItems.filter((entry) => entry.category === categoryKey);
        if (categoryEntries.length === 0) continue;
        listHtml += `
          <div class="cat-group">
            <span class="cat-label">${escapeHtml(translate(`dialog.cat_${categoryKey}`, language))}</span>
            <div class="items-list">${categoryEntries.map(renderAddRowHtml).join("")}</div>
          </div>
        `;
      }
    } else {
      listHtml = `<div class="items-list">${hiddenItems.map(renderAddRowHtml).join("")}</div>`;
    }

    const hintKey = isExploreMode
      ? "dialog.add_explore_hint"
      : isBadgesMode
        ? "dialog.add_badges_hint"
        : "dialog.add_tiles_hint";

    if (!isShellMounted) {
      shadow.innerHTML = `
        <style>
          :host {
            display: block;
            ${getMotionTokensCss()}
            font-family: ${HA_FONT_FAMILY};
            color: var(--primary-text-color);
          }
          .sheet-body {
            display: flex;
            flex-direction: column;
            gap: 14px;
            padding: ${DIALOG_CONTENT_PADDING};
            box-sizing: border-box;
          }
          .sheet-body.is-tabbed {
            height: min(620px, calc(100dvh - 180px));
            padding-bottom: 0;
          }
          @media (max-width: 599px) {
            .sheet-body.is-tabbed {
              height: min(72dvh, 580px);
            }
          }
          ${getSegmentedTabsCss(".sheet-tabs", ".sheet-tab-btn")}
          .sheet-tabs {
            grid-template-columns: 1fr 1fr;
            flex-shrink: 0;
          }
          .sheet-tab-btn {
            height: 34px;
            font-size: 13px;
            --mdc-icon-size: 16px;
          }
          .sheet-tab-count {
            font-size: 11px;
            padding: 1px 6px;
            border-radius: 999px;
            background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
            color: var(--primary-color, #03a9f4);
            font-variant-numeric: tabular-nums;
          }
          .sheet-tab-count[hidden] {
            display: none;
          }
          .sheet-panel-slot {
            display: flex;
            flex-direction: column;
            gap: 14px;
            min-height: 0;
          }
          .sheet-body.is-tabbed .sheet-panel-slot {
            flex: 1 1 auto;
            overflow-y: auto;
            overscroll-behavior: contain;
            padding-bottom: 20px;
            scrollbar-width: thin;
          }
          @keyframes mjSheetPanelIn {
            from {
              opacity: 0;
              transform: translateY(4px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .sheet-panel-content {
            display: flex;
            flex-direction: column;
            gap: 14px;
          }
          .sheet-panel-content.is-entering {
            animation: mjSheetPanelIn 160ms var(--mj-ease-decelerate, cubic-bezier(0.2, 0.85, 0.25, 1));
          }
          .sheet-hint {
            font-size: 13px;
            line-height: 1.4;
            color: var(--secondary-text-color);
            margin: 0;
          }
          .cat-group {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
          .cat-label {
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.01em;
            color: var(--secondary-text-color);
            padding-left: 2px;
          }
          .items-list {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
          .add-item-row {
            position: relative;
            overflow: hidden;
            appearance: none;
            width: 100%;
            display: flex;
            align-items: center;
            gap: 12px;
            min-height: 54px;
            padding: 6px 10px;
            box-sizing: border-box;
            border-radius: 14px;
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
            border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
            color: var(--primary-text-color);
            font-family: inherit;
            text-align: left;
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
            transition: transform 90ms ease;
          }
          ${getNativeRippleSurfaceCss(".add-item-row", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
          .add-item-row:active {
            transform: scale(0.985);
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
          .row-add-pill {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            height: 28px;
            padding: 0 10px 0 8px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
            line-height: 1;
            background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
            color: var(--primary-color, #03a9f4);
            --mdc-icon-size: 15px;
            flex-shrink: 0;
          }
          .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 28px 16px;
            border-radius: 14px;
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.035);
            color: var(--secondary-text-color);
            font-size: 13px;
            text-align: center;
            --mdc-icon-size: 28px;
          }
          .empty-state ha-icon {
            color: var(--success-color, #4caf50);
            opacity: 0.85;
          }
          ${getCustomEntityPickerCss()}
          ${getReducedMotionCss()}
        </style>
        <div class="sheet-body ${showTabStrip ? "is-tabbed" : ""}">
          ${
            showTabStrip
              ? `
                <div class="sheet-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    class="sheet-tab-btn"
                    aria-selected="false"
                    data-sheet-tab="builtin"
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:view-grid-plus-outline"></ha-icon>
                    <span>${escapeHtml(translate("dialog.tab_builtin", language))}</span>
                    <span class="sheet-tab-count" data-sheet-builtin-count hidden></span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    class="sheet-tab-btn"
                    aria-selected="false"
                    data-sheet-tab="custom"
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:magnify-plus-outline"></ha-icon>
                    <span>${escapeHtml(translate("dialog.tab_custom", language))}</span>
                  </button>
                </div>
              `
              : ""
          }
          <div class="sheet-panel-slot" data-sheet-panel-slot></div>
        </div>
      `;
      isShellMounted = true;

      shadow.querySelectorAll("[data-sheet-tab]").forEach((tabBtn) => {
        tabBtn.addEventListener("click", () => {
          const nextTab = tabBtn.getAttribute("data-sheet-tab");
          if (!nextTab || nextTab === activeTab) return;
          triggerHaptic("selection");
          activeTab = nextTab;
          renderDialogBody({ animatePanel: true });
        });
      });
    }

    const builtinCountEl = shadow.querySelector("[data-sheet-builtin-count]");
    if (builtinCountEl) {
      if (hiddenItems.length > 0) {
        builtinCountEl.textContent = String(hiddenItems.length);
        builtinCountEl.hidden = false;
      } else {
        builtinCountEl.textContent = "";
        builtinCountEl.hidden = true;
      }
    }

    const sheetTabsTrack = shadow.querySelector(".sheet-tabs");
    if (sheetTabsTrack) {
      sheetTabsTrack.querySelectorAll("[data-sheet-tab]").forEach((btn) => {
        const isMatch = btn.getAttribute("data-sheet-tab") === activeTab;
        btn.classList.toggle("active", isMatch);
        btn.setAttribute("aria-selected", isMatch ? "true" : "false");
      });
      const activeSheetTabBtn = sheetTabsTrack.querySelector(".sheet-tab-btn.active");
      if (activeSheetTabBtn) {
        const didSync = syncSegmentedTabIndicator(sheetTabsTrack, activeSheetTabBtn, {
          animate: animatePanel,
        });
        if (!didSync && typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(() => {
            if (sheetTabsTrack.isConnected) {
              const liveActiveBtn = sheetTabsTrack.querySelector(".sheet-tab-btn.active");
              if (liveActiveBtn) {
                syncSegmentedTabIndicator(sheetTabsTrack, liveActiveBtn, { animate: false });
              }
            }
          });
        }
      }
    }

    const panelSlot = shadow.querySelector("[data-sheet-panel-slot]");
    if (!panelSlot) {
      return;
    }
    if (animatePanel) {
      panelSlot.scrollTop = 0;
    }
    const enteringClass = animatePanel ? "is-entering" : "";
    panelSlot.innerHTML =
      activeTab === "custom"
        ? `<div class="sheet-panel-content ${enteringClass}" id="custom-picker-slot"></div>`
        : `<div class="sheet-panel-content ${enteringClass}"><p class="sheet-hint">${escapeHtml(translate(hintKey, language))}</p>${listHtml}</div>`;

    if (activeTab === "custom") {
      const pickerSlot = shadow.getElementById("custom-picker-slot");
      activePickerCleanup = mountCustomEntityPicker({
        container: pickerSlot,
        hostElement,
        hass,
        language,
        mode,
        initialEditEntityId: editCustomEntityId,
        persistedState: customPickerState,
        getExistingRecords: () => normalizeCustomEntityList(readBentoPrefs()[customListKey]),
        getInitialTileSize: (entityId) => {
          if (isBadgesMode) {
            return "auto";
          }
          const customKey = buildCustomEntityKey(entityId);
          return (customKey && readBentoPrefs().right_now_tile_sizes?.[customKey]) || "auto";
        },
        onSaveRecord: (draftRecord, selectedTileSize = "auto") => {
          const clean = normalizeCustomEntityRecord(draftRecord);
          if (!clean) return;
          const current = readBentoPrefs();
          const currentList = normalizeCustomEntityList(current[customListKey]);
          const existingIdx = currentList.findIndex((item) => item.entity_id === clean.entity_id);
          const nextList = [...currentList];
          if (existingIdx >= 0) {
            nextList[existingIdx] = clean;
          } else {
            nextList.push(clean);
          }
          const nextPrefs = { ...current, [customListKey]: nextList };
          const customKey = buildCustomEntityKey(clean.entity_id);
          if (Array.isArray(current[orderKey]) && !current[orderKey].includes(customKey)) {
            nextPrefs[orderKey] = [...current[orderKey], customKey];
          }
          if (!isBadgesMode && customKey) {
            const nextSizes = { ...(current.right_now_tile_sizes || {}) };
            if (["1x1", "2x1", "1x2", "2x2"].includes(selectedTileSize)) {
              nextSizes[customKey] = selectedTileSize;
            } else {
              delete nextSizes[customKey];
            }
            nextPrefs.right_now_tile_sizes = nextSizes;
          }
          writeBentoPrefs(nextPrefs);
          if (editCustomEntityId) {
            closeDialog();
          }
        },
        onRemoveRecord: (entityIdToRemove) => {
          const current = readBentoPrefs();
          const currentList = normalizeCustomEntityList(current[customListKey]);
          const nextList = currentList.filter((item) => item.entity_id !== entityIdToRemove);
          const customKey = buildCustomEntityKey(entityIdToRemove);
          const nextPrefs = { ...current, [customListKey]: nextList };
          if (Array.isArray(current[orderKey])) {
            nextPrefs[orderKey] = current[orderKey].filter((k) => k !== customKey);
          }
          if (!isBadgesMode && current.right_now_tile_sizes?.[customKey]) {
            const nextSizes = { ...current.right_now_tile_sizes };
            delete nextSizes[customKey];
            nextPrefs.right_now_tile_sizes = nextSizes;
          }
          writeBentoPrefs(nextPrefs);
          if (editCustomEntityId) {
            closeDialog();
          }
        },
      });
      return;
    }

    const hiddenKey = isExploreMode
      ? "explore_hidden"
      : isBadgesMode
        ? "home_badges_hidden"
        : "right_now_hidden";

    shadow.querySelectorAll("[data-add-key]").forEach((addButton) => {
      addButton.addEventListener("click", () => {
        const itemKey = addButton.getAttribute("data-add-key");
        if (!itemKey) return;
        triggerHaptic("selection");
        const nextHiddenSet = new Set(activeHidden);
        nextHiddenSet.delete(itemKey);
        writeBentoPrefs({ ...readBentoPrefs(), [hiddenKey]: Array.from(nextHiddenSet) });
        renderDialogBody();
      });
    });
  };

  bindNativeDialogClose(dialogElement, finalizeRemoval, { tagName: dialogTag });

  renderDialogBody();
  document.body.appendChild(dialogElement);

  try {
    window.history.pushState({ mjRightNowAddSheet: true }, "");
    didPushHistory = true;
  } catch {
    didPushHistory = false;
  }
  window.addEventListener("popstate", onPopState, true);
  window.addEventListener("location-changed", onLocationChanged);

  activeDialogState = { dialogElement, closeDialog };
  window.requestAnimationFrame(() => {
    try {
      dialogElement.open = true;
    } catch {
      // Ignore if element disconnected early.
    }
  });
}

/**
 * Installs a single idempotent hashchange listener so navigating to `#customize-right-now`
 * or `#customize-explore` toggles visual on-page Edit Mode cleanly.
 */
export function installRightNowCustomizerHashListener() {
  if (typeof window === "undefined" || isHashListenerInstalled) {
    return;
  }
  isHashListenerInstalled = true;
  const checkHash = () => {
    const hash = window.location?.hash;
    if (hash === CUSTOMIZE_RIGHT_NOW_HASH) {
      clearCustomizerHashIfPresent();
      triggerHaptic("selection");
      toggleEditModeScope("home_right_now");
    } else if (hash === CUSTOMIZE_TOP_CHIPS_HASH) {
      clearCustomizerHashIfPresent();
      triggerHaptic("selection");
      toggleEditModeScope("home_chips");
    } else if (hash === CUSTOMIZE_EXPLORE_HASH) {
      clearCustomizerHashIfPresent();
      triggerHaptic("selection");
      toggleEditModeScope("explore");
    }
  };
  window.addEventListener("hashchange", checkHash);
  window.addEventListener("location-changed", checkHash);
}
