/**
 * Per-device customization store and native <ha-adaptive-dialog> for Home ("Right now")
 * and More ("Explore") Bento layouts, tile visibility, ordering, and sizes.
 *
 * Persistence hierarchy (highest wins):
 * 1. Device-local user preference in localStorage (`mj_home_bento_prefs_v1`)
 * 2. Strategy YAML options (`options.home.right_now` / `options.more`)
 * 3. Zero-config defaults ("bento", all discovered items visible, auto-balanced sizing)
 */

import {
  HA_FONT_FAMILY,
  getDropdownTriggerCss,
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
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

export const RIGHT_NOW_CATALOG = [
  { kind: "active_lights", icon: "mdi:lightbulb-on-outline", supportsBentoSize: true },
  { kind: "active_media", icon: "mdi:speaker-play", supportsBentoSize: true },
  { kind: "energy_price", icon: "mdi:flash-outline", supportsBentoSize: true },
  { kind: "calendar", icon: "mdi:calendar-clock", supportsBentoSize: true },
  { kind: "vehicles_attention", icon: "mdi:car-electric-outline", supportsBentoSize: true },
  { kind: "vehicle_preheat", icon: "mdi:car-defrost-front", supportsBentoSize: false },
  { kind: "heating", icon: "mdi:thermostat", supportsBentoSize: false },
  { kind: "covers", icon: "mdi:blinds", supportsBentoSize: false },
  { kind: "cameras", icon: "mdi:cctv", supportsBentoSize: false },
  { kind: "weather_alerts", icon: "mdi:weather-lightning-rainy", supportsBentoSize: false },
  { kind: "alerts", icon: "mdi:shield-alert-outline", supportsBentoSize: false },
  { kind: "indoor_air", icon: "mdi:air-filter", supportsBentoSize: false },
  { kind: "active_appliances", icon: "mdi:robot-vacuum", supportsBentoSize: false },
  { kind: "system_attention", icon: "mdi:heart-pulse", supportsBentoSize: false },
];

const TRANSLATIONS = {
  en: {
    "dialog.title": "Customize Right now",
    "dialog.subtitle": "Saved on this device. Overrides dashboard defaults.",
    "dialog.right_now_style": "Right now style",
    "dialog.explore_style": "Explore style",
    "dialog.style_bento": "Bento",
    "dialog.style_compact": "Compact",
    "dialog.quick_scenes": "Show quick scenes row",
    "dialog.tiles_section": "Right now tiles",
    "dialog.tiles_hint": "Toggle, reorder, or pick a fixed Bento size.",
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
    "kind.vehicles_attention": "Vehicles",
    "kind.vehicle_preheat": "Preheat vehicle",
    "kind.heating": "Heating",
    "kind.covers": "Blinds",
    "kind.cameras": "Cameras",
    "kind.weather_alerts": "Weather warnings",
    "kind.alerts": "Security alerts",
    "kind.indoor_air": "Indoor air",
    "kind.active_appliances": "Active appliances",
    "kind.system_attention": "System health",
  },
  da: {
    "dialog.title": "Tilpas Lige nu",
    "dialog.subtitle": "Gemmes på denne enhed og tilsidesætter standardopsætningen.",
    "dialog.right_now_style": "Stil for Lige nu",
    "dialog.explore_style": "Stil for Udforsk",
    "dialog.style_bento": "Bento",
    "dialog.style_compact": "Kompakt",
    "dialog.quick_scenes": "Vis hurtig-scener nederst",
    "dialog.tiles_section": "Fliser i Lige nu",
    "dialog.tiles_hint": "Vis/skjul, skift rækkefølge eller vælg fast Bento-størrelse.",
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
    "kind.vehicles_attention": "Biler",
    "kind.vehicle_preheat": "Forvarm bil",
    "kind.heating": "Varme",
    "kind.covers": "Gardiner",
    "kind.cameras": "Kameraer",
    "kind.weather_alerts": "Vejrvarsler",
    "kind.alerts": "Sikkerhedsadvarsler",
    "kind.indoor_air": "Indeklima",
    "kind.active_appliances": "Aktive apparater",
    "kind.system_attention": "Systemstatus",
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
 * Clears all device-local Bento overrides, restoring YAML/default configuration.
 */
export function resetBentoPrefs() {
  writeBentoPrefs({});
}

/**
 * Merges device-local overrides over YAML Right now options and zero-config defaults.
 *
 * @param {Object} [yamlConfig={}] - Card/strategy Right now config.
 * @param {Object} [overrideStoredPrefs=null] - Optional pre-read prefs (for tests).
 * @returns {{
 *   style: string,
 *   mobileStyle: string,
 *   order: Array<string>,
 *   hiddenItems: Set<string>,
 *   tileSizes: Object<string, string>,
 *   showQuickScenes: boolean,
 *   hasDeviceOverrides: boolean
 * }} Effective Right now preferences.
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
  const effectiveHidden = new Set(
    Array.isArray(stored.right_now_hidden)
      ? normalizeStringArray(stored.right_now_hidden)
      : yamlHidden
  );

  const yamlTileSizes = normalizeTileSizeMap(yamlConfig?.tile_sizes);
  const storedTileSizes =
    stored.right_now_tile_sizes && typeof stored.right_now_tile_sizes === "object"
      ? stored.right_now_tile_sizes
      : {};
  const effectiveTileSizes = { ...yamlTileSizes };
  for (const [kind, sizeVal] of Object.entries(storedTileSizes)) {
    const normalized = normalizeBentoSize(sizeVal);
    if (normalized === "auto") {
      delete effectiveTileSizes[kind];
    } else {
      effectiveTileSizes[kind] = normalized;
    }
  }

  const yamlShowQuickScenes = yamlConfig?.show_quick_scenes !== false;
  const showQuickScenes =
    typeof stored.show_quick_scenes === "boolean"
      ? stored.show_quick_scenes
      : yamlShowQuickScenes;

  const hasDeviceOverrides = Object.keys(stored).length > 0;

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
 * @returns {{
 *   exploreStyle: string,
 *   exploreOrder: Array<string>,
 *   exploreHidden: Set<string>,
 *   exploreTileSizes: Object<string, string>
 * }} Effective Explore preferences.
 */
export function resolveEffectiveExplorePrefs(yamlConfig = {}, overrideStoredPrefs = null) {
  const stored = overrideStoredPrefs ?? readBentoPrefs();
  const yamlStyle = normalizeStyle(yamlConfig?.explore_style, "bento");
  const exploreStyle = stored.explore_style
    ? normalizeStyle(stored.explore_style, yamlStyle)
    : yamlStyle;
  const exploreOrder = normalizeStringArray(yamlConfig?.explore_order);
  const exploreHidden = new Set(normalizeStringArray(yamlConfig?.explore_hidden));
  const exploreTileSizes = normalizeTileSizeMap(yamlConfig?.explore_tile_sizes);

  return {
    exploreStyle,
    exploreOrder,
    exploreHidden,
    exploreTileSizes,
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
  availableKinds: null,
};
let isHashListenerInstalled = false;

/**
 * Updates the live context used when #customize-right-now is triggered via URL hash.
 *
 * @param {Object} contextPatch - Partial context update.
 */
export function registerRightNowCustomizerContext(contextPatch = {}) {
  if (contextPatch.hass) lastKnownCustomizerContext.hass = contextPatch.hass;
  if (contextPatch.language) lastKnownCustomizerContext.language = contextPatch.language;
  if (contextPatch.yamlRightNow) lastKnownCustomizerContext.yamlRightNow = contextPatch.yamlRightNow;
  if (contextPatch.yamlExplore) lastKnownCustomizerContext.yamlExplore = contextPatch.yamlExplore;
  if (Array.isArray(contextPatch.availableKinds) && contextPatch.availableKinds.length > 0) {
    lastKnownCustomizerContext.availableKinds = contextPatch.availableKinds;
  }
}

function clearCustomizerHashIfPresent() {
  if (typeof window === "undefined") {
    return;
  }
  if (window.location?.hash === CUSTOMIZE_RIGHT_NOW_HASH) {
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
 * Opens the native <ha-adaptive-dialog> for customizing Right now and Explore on this device.
 *
 * @param {Object} [options={}] - Dialog options ({ hass, language, yamlRightNow, yamlExplore, availableKinds }).
 */
export function openRightNowCustomizerDialog(options = {}) {
  if (typeof document === "undefined") {
    return;
  }
  if (activeDialogState) {
    return;
  }

  const hass = options.hass || lastKnownCustomizerContext.hass;
  const language =
    options.language ||
    (hass ? resolveCardLanguage({}, hass) : lastKnownCustomizerContext.language || "en");
  const yamlRightNow = options.yamlRightNow || lastKnownCustomizerContext.yamlRightNow || {};
  const yamlExplore = options.yamlExplore || lastKnownCustomizerContext.yamlExplore || {};
  const availableKinds =
    Array.isArray(options.availableKinds) && options.availableKinds.length > 0
      ? options.availableKinds
      : lastKnownCustomizerContext.availableKinds;

  const dialogTag = customElements.get("ha-adaptive-dialog")
    ? "ha-adaptive-dialog"
    : customElements.get("ha-dialog")
      ? "ha-dialog"
      : null;

  if (!dialogTag) {
    clearCustomizerHashIfPresent();
    return;
  }

  const dialogEl = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogEl, { tagName: dialogTag, allowModeChange: true });
  dialogEl.hass = hass;
  dialogEl.headerTitle = translate("dialog.title", language);
  dialogEl.style.setProperty("--ha-dialog-max-width", "540px");
  dialogEl.style.setProperty("--dialog-content-padding", "0");

  const hostEl = document.createElement("div");
  hostEl.style.display = "block";
  const shadow = hostEl.attachShadow({ mode: "open" });

  // Dedicated slotted dropdown host inside the dialog so native modal inert never blocks clicks.
  const dropdownPortal = document.createElement("div");
  dropdownPortal.className = "mj-customizer-dropdown-portal";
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

  const resolveCatalogForDialog = (effectiveOrder) => {
    const filtered =
      Array.isArray(availableKinds) && availableKinds.length > 0
        ? RIGHT_NOW_CATALOG.filter((entry) => availableKinds.includes(entry.kind))
        : RIGHT_NOW_CATALOG;
    const baseList = filtered.length > 0 ? filtered : RIGHT_NOW_CATALOG;
    return applyPreferredItemOrder(baseList, effectiveOrder, (entry) => entry.kind);
  };

  const renderDialogBody = () => {
    closeActiveDropdown();
    const stored = readBentoPrefs();
    const rightNowPrefs = resolveEffectiveRightNowPrefs(yamlRightNow, stored);
    const explorePrefs = resolveEffectiveExplorePrefs(yamlExplore, stored);
    const orderedCatalog = resolveCatalogForDialog(rightNowPrefs.order);

    const rowsHtml = orderedCatalog
      .map((entry, index) => {
        const isVisible = !rightNowPrefs.hiddenItems.has(entry.kind);
        const currentSize = rightNowPrefs.tileSizes[entry.kind] || "auto";
        const isFirst = index === 0;
        const isLast = index === orderedCatalog.length - 1;
        const sizeTriggerHtml = entry.supportsBentoSize
          ? `
            <button
              type="button"
              class="size-trigger"
              data-size-kind="${escapeHtml(entry.kind)}"
              aria-label="${escapeHtml(translate("dialog.size_label", language))}"
            >
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translate(`size.${currentSize}`, language))}</span>
              <ha-icon icon="mdi:chevron-down"></ha-icon>
            </button>
          `
          : "";

        return `
          <div class="tile-pref-row ${isVisible ? "" : "is-hidden"}" data-kind-row="${escapeHtml(entry.kind)}">
            <span class="row-icon"><ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon></span>
            <span class="row-label">${escapeHtml(translate(`kind.${entry.kind}`, language))}</span>
            <div class="row-controls">
              ${sizeTriggerHtml}
              <button
                type="button"
                class="order-btn"
                data-move-kind="${escapeHtml(entry.kind)}"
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
                data-move-kind="${escapeHtml(entry.kind)}"
                data-move-dir="1"
                ${isLast ? "disabled" : ""}
                aria-label="${escapeHtml(translate("dialog.move_down", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:chevron-down"></ha-icon>
              </button>
              <button
                type="button"
                class="toggle-switch ${isVisible ? "is-on" : ""}"
                role="switch"
                aria-checked="${isVisible ? "true" : "false"}"
                data-toggle-kind="${escapeHtml(entry.kind)}"
                aria-label="${escapeHtml(translate(`kind.${entry.kind}`, language))}"
              >
                <span class="toggle-thumb"></span>
              </button>
            </div>
          </div>
        `;
      })
      .join("");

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
        .style-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        @media (max-width: 440px) {
          .style-grid {
            grid-template-columns: 1fr;
          }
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
        ${getSegmentedTabsCss({
          trackSelector: ".seg-track",
          buttonSelector: ".seg-btn",
          indicatorSelector: ".seg-indicator",
        })}
        .setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05);
        }
        .setting-row-left {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13.5px;
          font-weight: 500;
          --mdc-icon-size: 19px;
        }
        .setting-row-left ha-icon {
          color: var(--primary-color, #03a9f4);
        }
        .section-head {
          display: flex;
          flex-direction: column;
          gap: 2px;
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
        .tiles-list {
          display: flex;
          flex-direction: column;
          border-radius: 12px;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          overflow: hidden;
        }
        .tile-pref-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          background: var(--ha-card-background, var(--card-background-color));
          transition: opacity 140ms ease;
        }
        .tile-pref-row:last-child {
          border-bottom: none;
        }
        .tile-pref-row.is-hidden {
          opacity: 0.56;
        }
        .row-icon {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 17px;
        }
        .row-label {
          flex: 1 1 auto;
          min-width: 0;
          font-size: 13.5px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .row-controls {
          display: flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        ${getDropdownTriggerCss(".size-trigger", { height: "28px", fontSize: "11.5px" })}
        ${getIconButtonCss(".order-btn", { size: "28px", iconSize: "17px" })}
        .order-btn:disabled {
          opacity: 0.3;
          cursor: default;
          pointer-events: none;
        }
        .toggle-switch {
          appearance: none;
          border: none;
          width: 40px;
          height: 24px;
          border-radius: 999px;
          padding: 2px;
          margin-left: 4px;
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
          transform: translateX(16px);
        }
        .footer-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 2px;
        }
        .footer-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          height: 36px;
          padding: 0 14px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
        }
        .footer-btn.secondary {
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.26));
          background: transparent;
          color: var(--secondary-text-color);
        }
        .footer-btn.primary {
          border: none;
          background: var(--primary-color, #03a9f4);
          color: var(--text-primary-color, #ffffff);
          margin-left: auto;
        }
        ${getNativeRippleSurfaceCss(".footer-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getReducedMotionCss()}
      </style>
      <div class="customizer-body">
        <p class="customizer-subtitle">${escapeHtml(translate("dialog.subtitle", language))}</p>

        <div class="style-grid">
          <div class="control-group">
            <span class="control-label">${escapeHtml(translate("dialog.right_now_style", language))}</span>
            <div class="seg-track" id="seg-right-now" role="tablist">
              <div class="seg-indicator"></div>
              <button type="button" class="seg-btn ${rightNowPrefs.style === "bento" ? "active" : ""}" data-rn-style="bento">
                <ha-ripple></ha-ripple>
                <span>${escapeHtml(translate("dialog.style_bento", language))}</span>
              </button>
              <button type="button" class="seg-btn ${rightNowPrefs.style === "compact" ? "active" : ""}" data-rn-style="compact">
                <ha-ripple></ha-ripple>
                <span>${escapeHtml(translate("dialog.style_compact", language))}</span>
              </button>
            </div>
          </div>

          <div class="control-group">
            <span class="control-label">${escapeHtml(translate("dialog.explore_style", language))}</span>
            <div class="seg-track" id="seg-explore" role="tablist">
              <div class="seg-indicator"></div>
              <button type="button" class="seg-btn ${explorePrefs.exploreStyle === "bento" ? "active" : ""}" data-ex-style="bento">
                <ha-ripple></ha-ripple>
                <span>${escapeHtml(translate("dialog.style_bento", language))}</span>
              </button>
              <button type="button" class="seg-btn ${explorePrefs.exploreStyle === "compact" ? "active" : ""}" data-ex-style="compact">
                <ha-ripple></ha-ripple>
                <span>${escapeHtml(translate("dialog.style_compact", language))}</span>
              </button>
            </div>
          </div>
        </div>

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

        <div class="section-head">
          <span class="section-title">${escapeHtml(translate("dialog.tiles_section", language))}</span>
          <span class="section-hint">${escapeHtml(translate("dialog.tiles_hint", language))}</span>
        </div>

        <div class="tiles-list">${rowsHtml}</div>

        <div class="footer-actions">
          ${
            rightNowPrefs.hasDeviceOverrides
              ? `<button type="button" class="footer-btn secondary" id="btn-reset-prefs"><ha-ripple></ha-ripple><ha-icon icon="mdi:restore"></ha-icon><span>${escapeHtml(translate("dialog.reset", language))}</span></button>`
              : ""
          }
          <button type="button" class="footer-btn primary" id="btn-done-prefs">
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translate("dialog.done", language))}</span>
          </button>
        </div>
      </div>
    `;

    const segRn = shadow.getElementById("seg-right-now");
    const segEx = shadow.getElementById("seg-explore");
    if (segRn) syncSegmentedTabIndicator(segRn, ".seg-btn.active", ".seg-indicator", { animate: false });
    if (segEx) syncSegmentedTabIndicator(segEx, ".seg-btn.active", ".seg-indicator", { animate: false });

    shadow.querySelectorAll("[data-rn-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextStyle = btn.getAttribute("data-rn-style");
        if (!nextStyle) return;
        triggerHaptic("selection");
        const next = { ...readBentoPrefs(), right_now_style: nextStyle };
        writeBentoPrefs(next);
        renderDialogBody();
      });
    });

    shadow.querySelectorAll("[data-ex-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextStyle = btn.getAttribute("data-ex-style");
        if (!nextStyle) return;
        triggerHaptic("selection");
        const next = { ...readBentoPrefs(), explore_style: nextStyle };
        writeBentoPrefs(next);
        renderDialogBody();
      });
    });

    shadow.getElementById("toggle-quick-scenes")?.addEventListener("click", () => {
      triggerHaptic("selection");
      const current = resolveEffectiveRightNowPrefs(yamlRightNow);
      const next = { ...readBentoPrefs(), show_quick_scenes: !current.showQuickScenes };
      writeBentoPrefs(next);
      renderDialogBody();
    });

    shadow.querySelectorAll("[data-toggle-kind]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.getAttribute("data-toggle-kind");
        if (!kind) return;
        triggerHaptic("selection");
        const current = resolveEffectiveRightNowPrefs(yamlRightNow);
        const hiddenSet = new Set(current.hiddenItems);
        if (hiddenSet.has(kind)) {
          hiddenSet.delete(kind);
        } else {
          hiddenSet.add(kind);
        }
        const next = { ...readBentoPrefs(), right_now_hidden: Array.from(hiddenSet) };
        writeBentoPrefs(next);
        renderDialogBody();
      });
    });

    shadow.querySelectorAll("[data-move-kind]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.getAttribute("data-move-kind");
        const direction = Number(btn.getAttribute("data-move-dir") || 0);
        if (!kind || !direction) return;
        const currentOrder = orderedCatalog.map((entry) => entry.kind);
        const currentIdx = currentOrder.indexOf(kind);
        const targetIdx = currentIdx + direction;
        if (currentIdx < 0 || targetIdx < 0 || targetIdx >= currentOrder.length) {
          return;
        }
        triggerHaptic("selection");
        const swapped = [...currentOrder];
        [swapped[currentIdx], swapped[targetIdx]] = [swapped[targetIdx], swapped[currentIdx]];
        const next = { ...readBentoPrefs(), right_now_order: swapped };
        writeBentoPrefs(next);
        renderDialogBody();
      });
    });

    shadow.querySelectorAll("[data-size-kind]").forEach((triggerBtn) => {
      triggerBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const kind = triggerBtn.getAttribute("data-size-kind");
        if (!kind) return;
        triggerHaptic("selection");
        const current = resolveEffectiveRightNowPrefs(yamlRightNow);
        const currentSize = current.tileSizes[kind] || "auto";
        closeActiveDropdown();
        activeDropdownClose = openTopLayerDropdownMenu({
          anchorEl: triggerBtn,
          portalContainer: dropdownPortal,
          align: "right",
          items: BENTO_VALID_SIZES.map((sizeOption) => ({
            id: sizeOption,
            label: translate(`size.${sizeOption}`, language),
            selected: sizeOption === currentSize,
          })),
          onSelect: (selectedId) => {
            activeDropdownClose = null;
            const prev = readBentoPrefs();
            const nextSizes = {
              ...(prev.right_now_tile_sizes && typeof prev.right_now_tile_sizes === "object"
                ? prev.right_now_tile_sizes
                : {}),
              [kind]: selectedId,
            };
            writeBentoPrefs({ ...prev, right_now_tile_sizes: nextSizes });
            renderDialogBody();
          },
          onClose: () => {
            activeDropdownClose = null;
          },
        });
      });
    });

    shadow.getElementById("btn-reset-prefs")?.addEventListener("click", () => {
      triggerHaptic("medium");
      resetBentoPrefs();
      renderDialogBody();
    });

    shadow.getElementById("btn-done-prefs")?.addEventListener("click", () => {
      triggerHaptic("selection");
      closeDialog();
    });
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

  if (window.location?.hash !== CUSTOMIZE_RIGHT_NOW_HASH) {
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
 * opens the native customization dialog from Home or More.
 */
export function installRightNowCustomizerHashListener() {
  if (typeof window === "undefined" || isHashListenerInstalled) {
    return;
  }
  isHashListenerInstalled = true;
  const checkHash = () => {
    if (window.location?.hash === CUSTOMIZE_RIGHT_NOW_HASH) {
      openRightNowCustomizerDialog();
    }
  };
  window.addEventListener("hashchange", checkHash);
  window.addEventListener("location-changed", checkHash);
}
