/**
 * Shared native <ha-adaptive-dialog> settings popups powered by genuine embedded
 * Home Assistant `type: "entities"` cards (`loadSharedCardHelpers().createCardElement`).
 *
 * Features:
 * - 100 % native Home Assistant controls (<ha-switch>, Material 3 <ha-select>, 24h
 *   <ha-time-input>, native number rows, live state updates, and native validation toasts).
 * - Clean 2-tab layout (Area/Zone | Dynamic Lighting) when both integrations apply.
 * - Live conditional sections: illuminance thresholds hide under Always dark / Follow sun
 *   and time window pickers appear only when Active schedule is set to Time window.
 * - Live `hass` synchronization across all open popups via `syncOpenIntegrationPopups(hass)`.
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./card_styles.js";
import {
  bindNativeDialogClose,
  configureAdaptiveDialog,
  detectNativeDialogTag,
  escapeHtml,
  kelvinToRgb,
  loadSharedCardHelpers,
  navigateToDashboardPath,
  stripAreaPrefix,
  triggerHaptic,
} from "./ui_helpers.js";

const ACTIVE_POPUP_SYNCERS = new Set();

/**
 * Registers a `syncHass(nextHass)` callback for an open popup and returns an unregister handle.
 *
 * @param {Function} syncFn - Callback receiving the latest `hass` object.
 * @returns {Function} Cleanup function removing the callback on dialog close.
 */
export function registerOpenPopupSyncer(syncFn) {
  if (typeof syncFn !== "function") {
    return () => {};
  }
  ACTIVE_POPUP_SYNCERS.add(syncFn);
  return () => {
    ACTIVE_POPUP_SYNCERS.delete(syncFn);
  };
}

/**
 * Pushes a fresh `hass` snapshot to all currently open settings and aggregate-sensor popups.
 *
 * @param {Object} hass - Latest Home Assistant state object.
 */
export function syncOpenIntegrationPopups(hass) {
  if (!hass || ACTIVE_POPUP_SYNCERS.size === 0) {
    return;
  }
  for (const syncFn of ACTIVE_POPUP_SYNCERS) {
    try {
      syncFn(hass);
    } catch {
      // Never let a popup sync error interrupt card rendering.
    }
  }
}

const TRANSLATIONS = {
  en: {
    "label.inherited_all": "All inherited",
    "label.custom_count": "{count} custom",
    "action.reset_inherited": "Reset to inherited defaults",
    "action.reset_overrides": "Reset manual overrides",
    "action.open_ha_integration": "Open in Home Assistant",
    "section.controls": "Controls",
    "section.presence_turn_off": "Presence & turn-off",
    "section.darkness_illuminance": "Darkness & illuminance",
    "section.sleep_schedule": "Sleep & schedule",
    "section.dynamic_lighting": "Dynamic Lighting",
    "status.occupied": "Occupied",
    "status.clear": "Clear",
    "status.dark": "Dark",
    "status.bright": "Bright",
    "scope.house": "House defaults",
    "scope.zone": "Zone",
    "scope.area": "Area",
    "tab.area": "Area",
    "tab.zone": "Zone",
    "tab.house": "House",
    "tab.dynamic_lighting": "Dynamic Lighting",
    "empty.no_config": "No configurable entities available.",
    "dl.sleep": "Sleep mode",
    "dl.enabled": "Dynamic lighting",
  },
  da: {
    "label.inherited_all": "Alle arvede",
    "label.custom_count": "{count} tilpasset",
    "action.reset_inherited": "Nulstil til arvede standarder",
    "action.reset_overrides": "Nulstil manuelle overstyringer",
    "action.open_ha_integration": "Åbn i Home Assistant",
    "section.controls": "Styring",
    "section.presence_turn_off": "Tilstedeværelse & slukning",
    "section.darkness_illuminance": "Mørke & lysniveau",
    "section.sleep_schedule": "Nattilstand & tidsplan",
    "section.dynamic_lighting": "Dynamic Lighting",
    "status.occupied": "Tilstede",
    "status.clear": "Fri",
    "status.dark": "Mørkt",
    "status.bright": "Lyst",
    "scope.house": "Husets standarder",
    "scope.zone": "Zone",
    "scope.area": "Område",
    "tab.area": "Område",
    "tab.zone": "Zone",
    "tab.house": "Hus",
    "tab.dynamic_lighting": "Dynamic Lighting",
    "empty.no_config": "Ingen konfigurerbare entiteter fundet.",
    "dl.sleep": "Nattilstand",
    "dl.enabled": "Dynamic Lighting",
  },
};

function tr(key, language = "en", params = {}) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  let value = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    value = value.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  }
  return value;
}

/**
 * Returns true when a Dynamic Areas `darkness_mode` value evaluates lux thresholds.
 *
 * @param {string} modeValue - Raw select state of `darkness_mode`.
 * @returns {boolean}
 */
export function isDarknessModeUsingLuxSensor(modeValue) {
  const mode = String(modeValue || "sensor_fallback_dark");
  return mode !== "always_dark" && mode !== "follow_sun";
}

function resolveCleanEntityLabel(stateObj, entityId, scopePrefix = "") {
  const rawLabel = stateObj?.attributes?.friendly_name || entityId;
  if (!scopePrefix) {
    return rawLabel;
  }
  const stripped = stripAreaPrefix(rawLabel, scopePrefix);
  return stripped || rawLabel;
}

/**
 * Builds a clean native Home Assistant `type: "entities"` card configuration with
 * redundant scope/profile prefixes stripped from entity row labels.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string|{entityId: string, customLabel?: string}>} entityItems - Target entities.
 * @param {Object} [options] - Formatting options.
 * @returns {Object|null} Native entities card config or null when empty.
 */
export function buildEntitiesCardConfig(
  hass,
  entityItems = [],
  { scopePrefix = "", title = "", showHeaderToggle = false } = {}
) {
  const entities = [];
  for (const item of entityItems) {
    if (!item) {
      continue;
    }
    const entityId = typeof item === "string" ? item : item.entityId;
    if (!entityId || !hass?.states?.[entityId]) {
      continue;
    }
    const customLabel = typeof item === "object" ? item.customLabel : "";
    const stateObj = hass.states[entityId];
    const name = customLabel || resolveCleanEntityLabel(stateObj, entityId, scopePrefix);
    entities.push({
      entity: entityId,
      name,
    });
  }

  if (entities.length === 0) {
    return null;
  }

  const config = {
    type: "entities",
    show_header_toggle: showHeaderToggle,
    state_color: true,
    entities,
  };
  if (title) {
    config.title = title;
  }
  return config;
}

/**
 * Counts how many Dynamic Areas CONFIG entities on a non-house scope override the inherited default.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} scope - Discovered Dynamic Areas scope descriptor.
 * @returns {{ customCount: number, totalCount: number }}
 */
export function countCustomConfigEntities(hass, scope) {
  if (!scope || scope.scopeType === "house") {
    return { customCount: 0, totalCount: 0 };
  }
  let customCount = 0;
  let totalCount = 0;
  for (const item of scope.configEntities || []) {
    const entityId = typeof item === "string" ? item : item?.entityId;
    const st = entityId ? hass?.states?.[entityId] : null;
    if (!st || typeof st.attributes?.is_inherited !== "boolean") {
      continue;
    }
    totalCount += 1;
    if (st.attributes.is_inherited === false) {
      customCount += 1;
    }
  }
  return { customCount, totalCount };
}

/**
 * Builds the grouped, conditionally filtered Dynamic Areas entity sections for a scope popup.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} scope - Discovered Dynamic Areas scope descriptor.
 * @param {string} [language="en"] - Resolved UI language.
 * @returns {{ sections: Array<Object>, showLuxRows: boolean, showTimeRows: boolean, customCount: number, totalCount: number }}
 */
export function buildScopeDynamicAreasSections(hass, scope, language = "en") {
  const byKey = new Map();
  for (const item of scope?.configEntities || []) {
    if (item?.translationKey) {
      byKey.set(item.translationKey, item);
    }
  }

  const darknessEntity = byKey.get("darkness_mode") || byKey.get("no_lux_behavior");
  const currentDarknessMode = darknessEntity
    ? hass?.states?.[darknessEntity.entityId]?.state || "sensor_fallback_dark"
    : "sensor_fallback_dark";
  const showLuxRows = isDarknessModeUsingLuxSensor(currentDarknessMode);

  const scheduleEntity = byKey.get("schedule_mode");
  const currentScheduleMode = scheduleEntity
    ? hass?.states?.[scheduleEntity.entityId]?.state || "always"
    : "always";
  const showTimeRows = currentScheduleMode === "time_window";

  const sections = [];

  const controlEntities = [scope?.autoLightingSwitch, scope?.presenceHoldSwitch].filter(
    (eid) => eid && hass?.states?.[eid]
  );
  if (controlEntities.length > 0) {
    sections.push({
      key: "controls",
      title: tr("section.controls", language),
      entities: controlEntities,
    });
  }

  const presenceEntities = ["clear_delay", "turn_off_scope", "block_if_any_light_on"]
    .map((k) => byKey.get(k))
    .filter((item) => item && hass?.states?.[item.entityId]);
  if (presenceEntities.length > 0) {
    sections.push({
      key: "presence",
      title: tr("section.presence_turn_off", language),
      entities: presenceEntities,
    });
  }

  const darknessEntities = [];
  if (darknessEntity && hass?.states?.[darknessEntity.entityId]) {
    darknessEntities.push(darknessEntity);
  }
  if (showLuxRows) {
    for (const key of ["dark_threshold_low", "dark_threshold_high", "bright_delay"]) {
      const item = byKey.get(key);
      if (item && hass?.states?.[item.entityId]) {
        darknessEntities.push(item);
      }
    }
  }
  if (darknessEntities.length > 0) {
    sections.push({
      key: "darkness",
      title: tr("section.darkness_illuminance", language),
      entities: darknessEntities,
    });
  }

  const sleepScheduleEntities = [];
  for (const key of ["sleep_behavior", "schedule_mode"]) {
    const item = byKey.get(key);
    if (item && hass?.states?.[item.entityId]) {
      sleepScheduleEntities.push(item);
    }
  }
  if (showTimeRows) {
    for (const key of ["active_after", "active_before"]) {
      const item = byKey.get(key);
      if (item && hass?.states?.[item.entityId]) {
        sleepScheduleEntities.push(item);
      }
    }
  }
  if (sleepScheduleEntities.length > 0) {
    sections.push({
      key: "schedule",
      title: tr("section.sleep_schedule", language),
      entities: sleepScheduleEntities,
    });
  }

  const { customCount, totalCount } = countCustomConfigEntities(hass, scope);
  return {
    sections,
    showLuxRows,
    showTimeRows,
    customCount,
    totalCount,
  };
}

/**
 * Mounts a genuine Home Assistant `type: "entities"` card inside `container` and returns
 * a live handle supporting `updateHass(nextHass)`, `updateConfig(nextConfig, nextHass)`,
 * and `destroy()`.
 *
 * @param {HTMLElement} container - Target mount slot element.
 * @param {Object} initialHass - Initial Home Assistant state object.
 * @param {Object|null} initialConfig - Entities card config from `buildEntitiesCardConfig`.
 * @returns {{ updateHass: Function, updateConfig: Function, destroy: Function }}
 */
export function mountNativeEntitiesCard(container, initialHass, initialConfig) {
  let destroyed = false;
  let currentHass = initialHass;
  let currentConfig = initialConfig;
  let currentSig = initialConfig ? JSON.stringify(initialConfig) : "";
  let cardEl = null;
  let helpersRef = null;

  const renderIntoContainer = () => {
    if (destroyed || !container) {
      return;
    }
    if (!currentConfig) {
      container.innerHTML = "";
      cardEl = null;
      return;
    }
    if (!helpersRef || typeof helpersRef.createCardElement !== "function") {
      return;
    }
    try {
      const nextCard = helpersRef.createCardElement(currentConfig);
      nextCard.hass = currentHass;
      container.innerHTML = "";
      container.appendChild(nextCard);
      cardEl = nextCard;
    } catch {
      container.innerHTML = "";
      cardEl = null;
    }
  };

  void loadSharedCardHelpers().then((helpers) => {
    if (destroyed) {
      return;
    }
    helpersRef = helpers;
    renderIntoContainer();
  });

  return {
    updateHass(nextHass) {
      if (destroyed || !nextHass) {
        return;
      }
      currentHass = nextHass;
      if (cardEl) {
        cardEl.hass = nextHass;
      }
    },
    updateConfig(nextConfig, nextHass = currentHass) {
      if (destroyed) {
        return;
      }
      currentHass = nextHass;
      const nextSig = nextConfig ? JSON.stringify(nextConfig) : "";
      if (nextSig === currentSig) {
        if (cardEl && nextHass) {
          cardEl.hass = nextHass;
        }
        return;
      }
      currentConfig = nextConfig;
      currentSig = nextSig;
      if (cardEl && nextConfig && typeof cardEl.setConfig === "function") {
        try {
          cardEl.setConfig(nextConfig);
          cardEl.hass = currentHass;
          return;
        } catch {
          // Fall back to fresh mount if HA card rejects live setConfig
        }
      }
      renderIntoContainer();
    },
    destroy() {
      destroyed = true;
      cardEl = null;
      if (container) {
        container.innerHTML = "";
      }
    },
  };
}

function getSharedPopupActionCss() {
  return `
    .dlg-footer {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 2px;
    }
    .dlg-action-btn {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .dlg-action-btn ha-icon {
      --mdc-icon-size: 18px;
      color: var(--secondary-text-color);
    }
    .dlg-sec {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .dlg-sec-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 4px;
    }
    .dlg-sec-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
      letter-spacing: 0.01em;
    }
    .dlg-sec-meta {
      margin-left: auto;
      font-size: 12px;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .dlg-card-slot {
      display: block;
    }
    .dlg-card-slot:empty {
      display: none;
    }
    .dlg-empty {
      font-size: 13px;
      color: var(--secondary-text-color);
      padding: 8px 4px;
    }
  `;
}

function buildStatusStripHtml(hass, scope, customCount, totalCount, language) {
  const pills = [];
  const occState = scope.occupiedSensor ? hass.states?.[scope.occupiedSensor]?.state : null;
  const darkState = scope.darkSensor ? hass.states?.[scope.darkSensor]?.state : null;
  const luxState = scope.illuminanceSensor ? hass.states?.[scope.illuminanceSensor] : null;

  if (occState !== null && occState !== undefined) {
    const isOcc = occState === "on";
    pills.push(
      `<span class="status-pill ${isOcc ? "occ" : ""}"><ha-icon icon="mdi:motion-sensor"></ha-icon><span>${escapeHtml(
        tr(isOcc ? "status.occupied" : "status.clear", language)
      )}</span></span>`
    );
  }
  if (darkState !== null && darkState !== undefined) {
    const isDark = darkState === "on";
    pills.push(
      `<span class="status-pill ${isDark ? "dark" : ""}"><ha-icon icon="${
        isDark ? "mdi:weather-night" : "mdi:weather-sunny"
      }"></ha-icon><span>${escapeHtml(
        tr(isDark ? "status.dark" : "status.bright", language)
      )}</span></span>`
    );
  }
  if (luxState && luxState.state !== "unknown" && luxState.state !== "unavailable") {
    const unit = luxState.attributes?.unit_of_measurement || "lx";
    pills.push(
      `<span class="status-pill"><ha-icon icon="mdi:brightness-6"></ha-icon><span>${escapeHtml(
        `${luxState.state} ${unit}`
      )}</span></span>`
    );
  }
  if (scope.scopeType !== "house" && totalCount > 0) {
    pills.push(
      `<span class="status-pill ${customCount > 0 ? "custom" : ""}"><ha-icon icon="${
        customCount > 0 ? "mdi:tune-variant" : "mdi:source-branch"
      }"></ha-icon><span>${escapeHtml(
        customCount > 0
          ? tr("label.custom_count", language, { count: customCount })
          : tr("label.inherited_all", language)
      )}</span></span>`
    );
  }
  return pills.join("");
}

/**
 * Opens the unified native Home Assistant Room / Zone / House settings popup with:
 * - Clean non-duplicated header subtitle (House defaults / Zone · Member areas / Area)
 * - Compact live status & inheritance summary pills
 * - 2-tab segmented view (Area/Zone | Dynamic Lighting) when both apply
 * - Genuine embedded Home Assistant `type: "entities"` cards with live conditional sections
 */
export function openScopeSettingsPopup({
  hostElement,
  hass,
  scope,
  areaName = "",
  dynamicLightingProfiles = [],
  language = "en",
} = {}) {
  if (!hostElement || !hass || !scope) {
    return null;
  }
  const dialogTag = detectNativeDialogTag({ allowLegacyDialog: true });
  if (!dialogTag) {
    return null;
  }

  let currentHass = hass;
  const isHouse = scope.scopeType === "house";
  const isZone = scope.scopeType === "zone";
  const scopePrefix = scope.name || "";
  const memberAreasList =
    Array.isArray(scope.memberAreaNames) && scope.memberAreaNames.length > 0
      ? scope.memberAreaNames.join(", ")
      : "";

  const title = scope.name || areaName || "Dynamic Areas";
  const subtitle = isHouse
    ? tr("scope.house", language)
    : isZone
      ? `${tr("scope.zone", language)}${memberAreasList ? ` · ${memberAreasList}` : ""}`
      : tr("scope.area", language);

  const validDlProfiles = (dynamicLightingProfiles || []).filter(
    (profile) => profile && (profile.configEntities?.length > 0 || profile.enabledSwitch)
  );
  const initialPlan = buildScopeDynamicAreasSections(currentHass, scope, language);
  const hasDynamicAreas = initialPlan.sections.length > 0;
  const hasDynamicLighting = validDlProfiles.length > 0;
  const showTabs = hasDynamicAreas && hasDynamicLighting;

  const primaryTabLabel = isHouse
    ? tr("tab.house", language)
    : isZone
      ? tr("tab.zone", language)
      : tr("tab.area", language);
  const primaryTabIcon = isHouse
    ? "mdi:home"
    : isZone
      ? "mdi:floor-plan"
      : "mdi:home-outline";

  const dialogEl = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogEl, { tagName: dialogTag });
  dialogEl.setAttribute("width", "medium");
  dialogEl.setAttribute("flexcontent", "");
  dialogEl.setAttribute("header-title", title);
  dialogEl.headerTitle = title;
  dialogEl.setAttribute("header-subtitle", subtitle);
  dialogEl.headerSubtitle = subtitle;
  dialogEl.setAttribute("header-subtitle-position", "above");
  dialogEl.headerSubtitlePosition = "above";
  dialogEl.hass = currentHass;

  const wrapper = document.createElement("div");
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const scopeSectionsMarkup = initialPlan.sections
    .map(
      (sec) => `
        <div class="dlg-sec" data-da-section="${escapeHtml(sec.key)}">
          <div class="dlg-sec-head"><span class="dlg-sec-title">${escapeHtml(sec.title)}</span></div>
          <div class="dlg-card-slot" data-da-slot="${escapeHtml(sec.key)}"></div>
        </div>
      `
    )
    .join("");

  const dlProfilesMarkup = validDlProfiles
    .map((profile, idx) => {
      const kelvinRaw = profile.colorTempSensor
        ? Number(currentHass.states?.[profile.colorTempSensor]?.state)
        : NaN;
      const brightnessRaw = profile.brightnessSensor
        ? Number(currentHass.states?.[profile.brightnessSensor]?.state)
        : NaN;
      const rgb = Number.isFinite(kelvinRaw) ? kelvinToRgb(kelvinRaw) : [255, 200, 130];
      const dotColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      const summary = [
        Number.isFinite(kelvinRaw) ? `${Math.round(kelvinRaw)} K` : "",
        Number.isFinite(brightnessRaw) ? `${Math.round(brightnessRaw)}%` : "",
      ]
        .filter(Boolean)
        .join(" · ");

      return `
        <div class="dlg-sec" data-dl-idx="${idx}">
          <div class="dlg-sec-head">
            <span class="kelvin-dot" data-dl-dot="${idx}" style="background:${dotColor};"></span>
            <span class="dlg-sec-title">${escapeHtml(profile.name)}</span>
            <span class="dlg-sec-meta" data-dl-meta="${idx}">${escapeHtml(summary)}</span>
          </div>
          <div class="dlg-card-slot" data-dl-slot="${idx}"></div>
          ${
            profile.resetOverridesButton && currentHass.states?.[profile.resetOverridesButton]
              ? `
                <button type="button" class="dlg-action-btn" data-press-button="${escapeHtml(profile.resetOverridesButton)}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:restore"></ha-icon>
                  <span>${escapeHtml(tr("action.reset_overrides", language))}</span>
                </button>
              `
              : ""
          }
        </div>
      `;
    })
    .join("");

  const statusHtml = buildStatusStripHtml(
    currentHass,
    scope,
    initialPlan.customCount,
    initialPlan.totalCount,
    language
  );

  shadow.innerHTML = `
    <style>
      :host { display: block; ${getMotionTokensCss()} }
      ${getNativeRippleSurfaceCss(".dlg-action-btn")}
      ${getSegmentedTabsCss(".mj-tabs", ".mj-tab")}
      ${getSharedPopupActionCss()}
      ${getReducedMotionCss()}
      .dlg-body { display: flex; flex-direction: column; gap: 14px; padding: 4px 0 8px; }
      .status-strip { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .status-strip:empty { display: none; }
      .status-pill {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 500;
        background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
        color: var(--secondary-text-color);
      }
      .status-pill.occ { background: rgba(var(--rgb-green-color, 67, 160, 71), 0.16); color: var(--green-color, #2e7d32); }
      .status-pill.dark { background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.16); color: var(--indigo-color, var(--primary-color)); }
      .status-pill.custom { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15); color: var(--primary-color); }
      .status-pill ha-icon { --mdc-icon-size: 14px; }
      .tab-panel { display: flex; flex-direction: column; gap: 14px; }
      .tab-panel[hidden] { display: none !important; }
      .kelvin-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    </style>
    <div class="dlg-body">
      ${
        showTabs
          ? `
            <div class="mj-tabs" role="tablist">
              <button type="button" class="mj-tab active" role="tab" aria-selected="true" data-popup-tab="scope">
                <ha-ripple></ha-ripple>
                <ha-icon icon="${escapeHtml(primaryTabIcon)}"></ha-icon>
                <span>${escapeHtml(primaryTabLabel)}</span>
              </button>
              <button type="button" class="mj-tab" role="tab" aria-selected="false" data-popup-tab="dl">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:sun-clock-outline"></ha-icon>
                <span>${escapeHtml(tr("tab.dynamic_lighting", language))}</span>
              </button>
            </div>
          `
          : ""
      }
      ${
        hasDynamicAreas
          ? `
            <div class="tab-panel" data-panel="scope">
              <div class="status-strip" data-status-strip="1">${statusHtml}</div>
              ${scopeSectionsMarkup}
              <div class="dlg-footer">
                ${
                  !isHouse && scope.resetButton && currentHass.states?.[scope.resetButton]
                    ? `
                      <button type="button" class="dlg-action-btn" data-press-button="${escapeHtml(scope.resetButton)}">
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:restore"></ha-icon>
                        <span>${escapeHtml(tr("action.reset_inherited", language))}</span>
                      </button>
                    `
                    : ""
                }
                <button type="button" class="dlg-action-btn" data-open-domain="dynamic_areas">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:home-assistant"></ha-icon>
                  <span>${escapeHtml(tr("action.open_ha_integration", language))}</span>
                </button>
              </div>
            </div>
          `
          : ""
      }
      ${
        hasDynamicLighting
          ? `
            <div class="tab-panel" data-panel="dl" ${showTabs ? "hidden" : ""}>
              ${dlProfilesMarkup}
              <div class="dlg-footer">
                <button type="button" class="dlg-action-btn" data-open-domain="dynamic_lighting">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:home-assistant"></ha-icon>
                  <span>${escapeHtml(tr("action.open_ha_integration", language))}</span>
                </button>
              </div>
            </div>
          `
          : ""
      }
    </div>
  `;

  // Mount native Home Assistant `entities` cards for every Dynamic Areas section
  const daCardHandles = new Map();
  for (const sec of initialPlan.sections) {
    const slot = shadow.querySelector(`[data-da-slot="${sec.key}"]`);
    if (!slot) {
      continue;
    }
    const cfg = buildEntitiesCardConfig(currentHass, sec.entities, { scopePrefix });
    daCardHandles.set(sec.key, mountNativeEntitiesCard(slot, currentHass, cfg));
  }

  // Mount native Home Assistant `entities` cards for each matching Dynamic Lighting profile
  const dlCardHandles = [];
  validDlProfiles.forEach((profile, idx) => {
    const slot = shadow.querySelector(`[data-dl-slot="${idx}"]`);
    if (!slot) {
      return;
    }
    const dlItems = [
      profile.enabledSwitch
        ? { entityId: profile.enabledSwitch, customLabel: tr("dl.enabled", language) }
        : null,
      profile.sleepModeSwitch
        ? { entityId: profile.sleepModeSwitch, customLabel: tr("dl.sleep", language) }
        : null,
      ...(profile.configEntities || []),
    ].filter(Boolean);
    const cfg = buildEntitiesCardConfig(currentHass, dlItems, {
      scopePrefix: profile.name || "",
    });
    dlCardHandles.push({
      idx,
      profile,
      handle: mountNativeEntitiesCard(slot, currentHass, cfg),
    });
  });

  // Bind 2-tab switcher
  shadow.querySelectorAll("[data-popup-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-popup-tab");
      if (!targetTab) {
        return;
      }
      triggerHaptic("light");
      shadow.querySelectorAll("[data-popup-tab]").forEach((tabEl) => {
        const isActive = tabEl.getAttribute("data-popup-tab") === targetTab;
        tabEl.classList.toggle("active", isActive);
        tabEl.setAttribute("aria-selected", isActive ? "true" : "false");
      });
      shadow.querySelectorAll("[data-panel]").forEach((panelEl) => {
        panelEl.hidden = panelEl.getAttribute("data-panel") !== targetTab;
      });
    });
  });

  // Bind native action buttons (reset + open in Home Assistant)
  shadow.querySelectorAll("[data-press-button]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entityId = btn.getAttribute("data-press-button");
      if (!entityId) {
        return;
      }
      triggerHaptic("light");
      currentHass.callService?.("button", "press", { entity_id: entityId });
    });
  });

  shadow.querySelectorAll("[data-open-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const domain = btn.getAttribute("data-open-domain");
      if (domain) {
        triggerHaptic("light");
        dialogEl.open = false;
        navigateToDashboardPath(hostElement, `/config/integrations/integration/${domain}`);
      }
    });
  });

  // Live `hass` sync: updates all mounted native cards, conditional sections, and status pills
  const syncHass = (nextHass) => {
    if (!nextHass || !dialogEl.isConnected) {
      return;
    }
    currentHass = nextHass;
    dialogEl.hass = nextHass;

    const nextPlan = buildScopeDynamicAreasSections(nextHass, scope, language);
    const nextByKey = new Map(nextPlan.sections.map((s) => [s.key, s]));
    for (const [key, handle] of daCardHandles.entries()) {
      const nextSec = nextByKey.get(key);
      const nextCfg = nextSec
        ? buildEntitiesCardConfig(nextHass, nextSec.entities, { scopePrefix })
        : null;
      handle.updateConfig(nextCfg, nextHass);
    }

    const stripEl = shadow.querySelector('[data-status-strip="1"]');
    if (stripEl) {
      const nextStatusHtml = buildStatusStripHtml(
        nextHass,
        scope,
        nextPlan.customCount,
        nextPlan.totalCount,
        language
      );
      if (stripEl.innerHTML !== nextStatusHtml) {
        stripEl.innerHTML = nextStatusHtml;
      }
    }

    for (const entry of dlCardHandles) {
      entry.handle.updateHass(nextHass);
      const kelvinRaw = entry.profile.colorTempSensor
        ? Number(nextHass.states?.[entry.profile.colorTempSensor]?.state)
        : NaN;
      const brightnessRaw = entry.profile.brightnessSensor
        ? Number(nextHass.states?.[entry.profile.brightnessSensor]?.state)
        : NaN;
      const dotEl = shadow.querySelector(`[data-dl-dot="${entry.idx}"]`);
      if (dotEl && Number.isFinite(kelvinRaw)) {
        const rgb = kelvinToRgb(kelvinRaw);
        dotEl.style.background = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      }
      const metaEl = shadow.querySelector(`[data-dl-meta="${entry.idx}"]`);
      if (metaEl) {
        const summary = [
          Number.isFinite(kelvinRaw) ? `${Math.round(kelvinRaw)} K` : "",
          Number.isFinite(brightnessRaw) ? `${Math.round(brightnessRaw)}%` : "",
        ]
          .filter(Boolean)
          .join(" · ");
        if (metaEl.textContent !== summary) {
          metaEl.textContent = summary;
        }
      }
    }
  };

  const unregisterSync = registerOpenPopupSyncer(syncHass);

  dialogEl.appendChild(wrapper);
  const cleanup = () => {
    unregisterSync();
    for (const handle of daCardHandles.values()) {
      handle.destroy();
    }
    for (const entry of dlCardHandles) {
      entry.handle.destroy();
    }
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });
  (document.body || hostElement).appendChild(dialogEl);
  dialogEl.open = true;

  return {
    syncHass,
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}

/**
 * Opens a generic native Home Assistant adaptive settings dialog containing one or more
 * embedded `type: "entities"` cards (used for Dynamic Lighting profiles and companion integrations).
 */
export function openIntegrationSettingsPopup({
  hostElement,
  hass,
  title,
  subtitle = "",
  sections = [],
  language = "en",
} = {}) {
  if (!hostElement || !hass) {
    return null;
  }
  const dialogTag = detectNativeDialogTag({ allowLegacyDialog: true });
  if (!dialogTag) {
    return null;
  }

  let currentHass = hass;
  const dialogEl = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogEl, { tagName: dialogTag });
  dialogEl.setAttribute("width", "medium");
  dialogEl.setAttribute("flexcontent", "");
  dialogEl.setAttribute("header-title", title);
  dialogEl.headerTitle = title;
  if (subtitle) {
    dialogEl.setAttribute("header-subtitle", subtitle);
    dialogEl.headerSubtitle = subtitle;
    dialogEl.setAttribute("header-subtitle-position", "above");
    dialogEl.headerSubtitlePosition = "above";
  }
  dialogEl.hass = currentHass;

  const wrapper = document.createElement("div");
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const sectionsHtml = sections
    .map((sec, idx) => {
      const hasEntities = Array.isArray(sec.entities) && sec.entities.length > 0;
      const resetLabel =
        sec.resetLabel ||
        (sec.domain === "dynamic_lighting"
          ? tr("action.reset_overrides", language)
          : tr("action.reset_inherited", language));
      return `
        <div class="dlg-sec">
          ${
            sec.title
              ? `<div class="dlg-sec-head"><span class="dlg-sec-title">${escapeHtml(sec.title)}</span></div>`
              : ""
          }
          ${
            hasEntities
              ? `<div class="dlg-card-slot" data-sec-slot="${idx}"></div>`
              : `<div class="dlg-empty">${escapeHtml(tr("empty.no_config", language))}</div>`
          }
          <div class="dlg-footer">
            ${
              sec.resetButton && currentHass.states?.[sec.resetButton]
                ? `
                  <button type="button" class="dlg-action-btn" data-press-button="${escapeHtml(sec.resetButton)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${escapeHtml(resetLabel)}</span>
                  </button>
                `
                : ""
            }
            ${
              sec.domain
                ? `
                  <button type="button" class="dlg-action-btn" data-open-domain="${escapeHtml(sec.domain)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:home-assistant"></ha-icon>
                    <span>${escapeHtml(tr("action.open_ha_integration", language))}</span>
                  </button>
                `
                : ""
            }
          </div>
        </div>
      `;
    })
    .join("");

  shadow.innerHTML = `
    <style>
      :host { display: block; ${getMotionTokensCss()} }
      ${getNativeRippleSurfaceCss(".dlg-action-btn")}
      ${getSharedPopupActionCss()}
      ${getReducedMotionCss()}
      .dlg-body { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 8px; }
    </style>
    <div class="dlg-body">${sectionsHtml}</div>
  `;

  const cardHandles = [];
  sections.forEach((sec, idx) => {
    const slot = shadow.querySelector(`[data-sec-slot="${idx}"]`);
    if (!slot) {
      return;
    }
    const prefix = sec.scopePrefix ?? title ?? "";
    const cfg = buildEntitiesCardConfig(currentHass, sec.entities || [], {
      scopePrefix: prefix,
    });
    cardHandles.push(mountNativeEntitiesCard(slot, currentHass, cfg));
  });

  shadow.querySelectorAll("[data-press-button]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entityId = btn.getAttribute("data-press-button");
      if (!entityId) {
        return;
      }
      triggerHaptic("light");
      currentHass.callService?.("button", "press", { entity_id: entityId });
    });
  });

  shadow.querySelectorAll("[data-open-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const domain = btn.getAttribute("data-open-domain");
      if (domain) {
        triggerHaptic("light");
        dialogEl.open = false;
        navigateToDashboardPath(hostElement, `/config/integrations/integration/${domain}`);
      }
    });
  });

  const syncHass = (nextHass) => {
    if (!nextHass || !dialogEl.isConnected) {
      return;
    }
    currentHass = nextHass;
    dialogEl.hass = nextHass;
    for (const handle of cardHandles) {
      handle.updateHass(nextHass);
    }
  };

  const unregisterSync = registerOpenPopupSyncer(syncHass);

  dialogEl.appendChild(wrapper);
  const cleanup = () => {
    unregisterSync();
    for (const handle of cardHandles) {
      handle.destroy();
    }
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });
  (document.body || hostElement).appendChild(dialogEl);
  dialogEl.open = true;

  return {
    syncHass,
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}
