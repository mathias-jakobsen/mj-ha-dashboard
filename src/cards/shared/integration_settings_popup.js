/**
 * Shared native <ha-adaptive-dialog> settings popups and reusable CONFIG entity controls
 * for Dynamic Areas scopes, Dynamic Lighting profiles, and companion custom integrations.
 *
 * Features:
 * - Hybrid numeric controls: native HA sliders for narrow % / Kelvin ranges, and native
 *   "- / numeric input / +" steppers for wide or precise values (seconds, lux, DKK/kWh).
 * - Translated select option labels via `hass.formatEntityState(...)` (never raw snake_case).
 * - Clean scope-prefix stripping and conditional visibility (hiding lux thresholds under
 *   Always dark / Follow sun and hiding time pickers when schedule mode is not Time window).
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import {
  bindAxisLockedSlider,
  bindNativeDialogClose,
  configureAdaptiveDialog,
  detectNativeDialogTag,
  escapeHtml,
  kelvinToRgb,
  navigateToDashboardPath,
  stripAreaPrefix,
  triggerHaptic,
} from "./ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "label.inherited": "Inherited",
    "label.custom": "Custom",
    "action.reset_inherited": "Reset to inherited defaults",
    "action.open_ha_integration": "Open in Home Assistant",
    "section.controls": "Controls",
    "section.presence_turn_off": "Presence & turn-off",
    "section.darkness_illuminance": "Darkness & illuminance",
    "section.sleep_schedule": "Sleep & schedule",
    "section.dynamic_areas": "Dynamic Areas settings",
    "section.dynamic_lighting": "Dynamic Lighting",
    "status.occupied": "Occupied",
    "status.clear": "Clear",
    "status.dark": "Dark",
    "status.bright": "Bright",
    "zone.controls_areas": "Zone controls {areas}",
    "zone.controlled_by": "Controlled by zone {zone} ({areas})",
    "zone.controlled_by_short": "Controlled by zone {zone}",
    "scope.house": "House defaults",
    "scope.zone": "Zone",
    "scope.area": "Area",
    "empty.no_config": "No configurable entities available.",
    "aria.decrease": "Decrease",
    "aria.increase": "Increase",
    "dl.sleep": "Sleep mode",
    "dl.enabled": "Dynamic lighting",
  },
  da: {
    "label.inherited": "Arvet",
    "label.custom": "Tilpasset",
    "action.reset_inherited": "Nulstil til arvede standarder",
    "action.open_ha_integration": "Åbn i Home Assistant",
    "section.controls": "Styring",
    "section.presence_turn_off": "Tilstedeværelse & slukning",
    "section.darkness_illuminance": "Mørke & lysniveau",
    "section.sleep_schedule": "Nattilstand & tidsplan",
    "section.dynamic_areas": "Indstillinger for Dynamic Areas",
    "section.dynamic_lighting": "Dynamic Lighting",
    "status.occupied": "Tilstede",
    "status.clear": "Fri",
    "status.dark": "Mørkt",
    "status.bright": "Lyst",
    "zone.controls_areas": "Zonen styrer {areas}",
    "zone.controlled_by": "Styres af zonen {zone} ({areas})",
    "zone.controlled_by_short": "Styres af zonen {zone}",
    "scope.house": "Husets standarder",
    "scope.zone": "Zone",
    "scope.area": "Område",
    "empty.no_config": "Ingen konfigurerbare entiteter fundet.",
    "aria.decrease": "Mindsk",
    "aria.increase": "Øg",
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
 * Formats a select option using Home Assistant's native entity-state formatter when available,
 * falling back to clean Sentence case text so raw snake_case keys are never displayed.
 */
export function formatSelectOptionLabel(hass, stateObj, rawOption) {
  const optionStr = String(rawOption ?? "");
  if (!optionStr) {
    return "";
  }
  if (typeof hass?.formatEntityState === "function" && stateObj) {
    try {
      const formatted = hass.formatEntityState(stateObj, optionStr);
      if (formatted && formatted !== optionStr) {
        return formatted;
      }
    } catch {
      // Fall through to Sentence case fallback
    }
  }
  const cleaned = optionStr.replace(/_/g, " ").trim();
  if (!cleaned) {
    return optionStr;
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Determines whether a number.* entity should use a native slider (narrow % or Kelvin ranges)
 * or a native "- / numeric input / +" stepper (wide or precise values like seconds, lux, DKK/kWh).
 */
export function shouldUseSliderForNumber(stateObj) {
  const unit = String(stateObj?.attributes?.unit_of_measurement || "").trim();
  const min = Number(stateObj?.attributes?.min ?? 0);
  const max = Number(stateObj?.attributes?.max ?? 100);
  const span = max - min;
  if (unit === "%" && span > 0 && span <= 100) {
    return true;
  }
  if (unit === "K" && span > 0 && span <= 6000) {
    return true;
  }
  return false;
}

function resolveCleanEntityLabel(stateObj, entityId, scopePrefix = "") {
  const rawLabel = stateObj?.attributes?.friendly_name || entityId;
  if (!scopePrefix) {
    return rawLabel;
  }
  const stripped = stripAreaPrefix(rawLabel, scopePrefix);
  return stripped || rawLabel;
}

export function renderConfigEntityRowHtml(
  hass,
  entityItem,
  language = "en",
  { scopePrefix = "", hideInheritancePill = false, customLabel = "" } = {}
) {
  const entityId = typeof entityItem === "string" ? entityItem : entityItem?.entityId;
  if (!entityId || !hass?.states?.[entityId]) {
    return "";
  }
  const st = hass.states[entityId];
  const domain = entityId.split(".")[0];
  const translationKey =
    (typeof entityItem === "object" && entityItem?.translationKey) ||
    hass?.entities?.[entityId]?.translation_key ||
    "";
  const label = customLabel || resolveCleanEntityLabel(st, entityId, scopePrefix);
  const isInherited = st.attributes?.is_inherited;
  const inheritPill =
    !hideInheritancePill && typeof isInherited === "boolean"
      ? `<span class="cfg-pill ${isInherited ? "inherited" : "custom"}">${escapeHtml(
          tr(isInherited ? "label.inherited" : "label.custom", language)
        )}</span>`
      : "";

  if (domain === "number") {
    const val = Number(st.state);
    const min = Number(st.attributes?.min ?? 0);
    const max = Number(st.attributes?.max ?? 100);
    const step = Number(st.attributes?.step ?? 1) || 1;
    const unit = st.attributes?.unit_of_measurement || "";
    const safeVal = Number.isFinite(val) ? val : min;
    const displayVal = Number.isFinite(val) ? `${val}${unit ? ` ${unit}` : ""}` : "--";

    if (shouldUseSliderForNumber(st)) {
      return `
        <div class="cfg-row cfg-number cfg-number-slider" data-entity-id="${escapeHtml(entityId)}" data-min="${min}" data-max="${max}" data-step="${step}" data-unit="${escapeHtml(unit)}">
          <div class="cfg-head">
            <span class="cfg-label">${escapeHtml(label)}</span>
            <span class="cfg-meta">${inheritPill}<span class="cfg-val">${escapeHtml(displayVal)}</span></span>
          </div>
          ${renderNativeSliderHtml({ value: safeVal, min, max, ariaLabel: label })}
        </div>
      `;
    }

    return `
      <div class="cfg-row cfg-inline cfg-number-stepper" data-entity-id="${escapeHtml(entityId)}" data-min="${min}" data-max="${max}" data-step="${step}" data-unit="${escapeHtml(unit)}">
        <div class="cfg-head-inline">
          <span class="cfg-label">${escapeHtml(label)}</span>
          ${inheritPill}
        </div>
        <div class="cfg-stepper">
          <button type="button" class="cfg-step-btn" data-step-dir="-1" aria-label="${escapeHtml(tr("aria.decrease", language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:minus"></ha-icon>
          </button>
          <div class="cfg-step-input-wrap">
            <input
              type="number"
              class="cfg-step-input"
              value="${escapeHtml(String(safeVal))}"
              min="${min}"
              max="${max}"
              step="${step}"
              aria-label="${escapeHtml(label)}"
            />
            ${unit ? `<span class="cfg-step-unit">${escapeHtml(unit)}</span>` : ""}
          </div>
          <button type="button" class="cfg-step-btn" data-step-dir="1" aria-label="${escapeHtml(tr("aria.increase", language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:plus"></ha-icon>
          </button>
        </div>
      </div>
    `;
  }

  if (domain === "select") {
    const options = Array.isArray(st.attributes?.options) ? st.attributes.options : [];
    const current = String(st.state || "");
    const optionsHtml = options
      .map((opt) => {
        const displayOpt = formatSelectOptionLabel(hass, st, opt);
        return `<option value="${escapeHtml(opt)}" ${opt === current ? "selected" : ""}>${escapeHtml(displayOpt)}</option>`;
      })
      .join("");
    return `
      <div class="cfg-row cfg-inline">
        <div class="cfg-head-inline">
          <span class="cfg-label">${escapeHtml(label)}</span>
          ${inheritPill}
        </div>
        <div class="cfg-select-wrap">
          <select class="cfg-select" data-select-entity="${escapeHtml(entityId)}" data-tkey="${escapeHtml(translationKey)}" aria-label="${escapeHtml(label)}">
            ${optionsHtml}
          </select>
          <ha-icon class="cfg-select-chevron" icon="mdi:chevron-down"></ha-icon>
        </div>
      </div>
    `;
  }

  if (domain === "time") {
    const rawTime = String(st.state || "").slice(0, 5);
    return `
      <div class="cfg-row cfg-inline">
        <span class="cfg-label">${escapeHtml(label)}</span>
        <input type="time" lang="da-DK" step="60" class="cfg-time" data-time-entity="${escapeHtml(entityId)}" value="${escapeHtml(rawTime)}" aria-label="${escapeHtml(label)}" />
      </div>
    `;
  }

  if (domain === "switch") {
    const isOn = st.state === "on";
    return `
      <div class="cfg-row cfg-inline">
        <span class="cfg-label">${escapeHtml(label)}</span>
        <button type="button" class="cfg-toggle ${isOn ? "on" : ""}" data-switch-entity="${escapeHtml(entityId)}" aria-pressed="${isOn ? "true" : "false"}">
          <span class="cfg-toggle-knob"></span>
        </button>
      </div>
    `;
  }

  if (domain === "button") {
    return `
      <button type="button" class="cfg-action-btn" data-button-entity="${escapeHtml(entityId)}">
        <ha-ripple></ha-ripple>
        <ha-icon icon="${escapeHtml(st.attributes?.icon || "mdi:gesture-tap-button")}"></ha-icon>
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }

  return "";
}

function roundToStep(value, min, max, step) {
  const safeStep = step > 0 ? step : 1;
  const clamped = Math.max(min, Math.min(max, value));
  const snapped = min + Math.round((clamped - min) / safeStep) * safeStep;
  const bounded = Math.max(min, Math.min(max, snapped));
  return Math.round(bounded * 10000) / 10000;
}

export function bindConfigEntityControls(root, hass, { onSelectChange = null } = {}) {
  if (!root || !hass) {
    return;
  }

  // 1. Sliders (narrow % and Kelvin ranges)
  root.querySelectorAll(".cfg-number-slider").forEach((row) => {
    const entityId = row.getAttribute("data-entity-id");
    const min = Number(row.getAttribute("data-min") || 0);
    const max = Number(row.getAttribute("data-max") || 100);
    const step = Number(row.getAttribute("data-step") || 1);
    const unit = row.getAttribute("data-unit") || "";
    const track = row.querySelector(".mj-slider-track");
    const fill = row.querySelector(".mj-slider-fill");
    const valEl = row.querySelector(".cfg-val");
    if (!entityId || !track) {
      return;
    }
    bindAxisLockedSlider(track, {
      onMove(ratio) {
        const rounded = roundToStep(min + ratio * (max - min), min, max, step);
        const pct = max > min ? Math.max(0, Math.min(100, ((rounded - min) / (max - min)) * 100)) : 0;
        if (fill) {
          fill.style.width = `${pct}%`;
        }
        if (valEl) {
          valEl.textContent = unit ? `${rounded} ${unit}` : String(rounded);
        }
      },
      onCommit(ratio) {
        const rounded = roundToStep(min + ratio * (max - min), min, max, step);
        triggerHaptic("selection");
        hass.callService?.("number", "set_value", { entity_id: entityId, value: rounded });
      },
    });
  });

  // 2. Steppers (- / input / +)
  root.querySelectorAll(".cfg-number-stepper").forEach((row) => {
    const entityId = row.getAttribute("data-entity-id");
    const min = Number(row.getAttribute("data-min") || 0);
    const max = Number(row.getAttribute("data-max") || 100);
    const step = Number(row.getAttribute("data-step") || 1);
    const inputEl = row.querySelector(".cfg-step-input");
    if (!entityId || !inputEl) {
      return;
    }

    const commitValue = (nextRaw) => {
      const parsed = Number(nextRaw);
      if (!Number.isFinite(parsed)) {
        return;
      }
      const rounded = roundToStep(parsed, min, max, step);
      inputEl.value = String(rounded);
      triggerHaptic("selection");
      hass.callService?.("number", "set_value", { entity_id: entityId, value: rounded });
    };

    row.querySelectorAll(".cfg-step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = Number(btn.getAttribute("data-step-dir") || 0);
        const current = Number(inputEl.value);
        const base = Number.isFinite(current) ? current : min;
        commitValue(base + dir * step);
      });
    });

    inputEl.addEventListener("change", () => {
      commitValue(inputEl.value);
    });
  });

  // 3. Selects
  root.querySelectorAll("[data-select-entity]").forEach((selectEl) => {
    selectEl.addEventListener("change", () => {
      const entityId = selectEl.getAttribute("data-select-entity");
      const tKey = selectEl.getAttribute("data-tkey") || "";
      if (!entityId) return;
      triggerHaptic("selection");
      hass.callService?.("select", "select_option", {
        entity_id: entityId,
        option: selectEl.value,
      });
      if (typeof onSelectChange === "function") {
        onSelectChange({ entityId, translationKey: tKey, value: selectEl.value });
      }
    });
  });

  // 4. Time inputs
  root.querySelectorAll("[data-time-entity]").forEach((timeEl) => {
    timeEl.addEventListener("change", () => {
      const entityId = timeEl.getAttribute("data-time-entity");
      if (!entityId || !timeEl.value) return;
      const formatted = timeEl.value.length === 5 ? `${timeEl.value}:00` : timeEl.value;
      triggerHaptic("selection");
      hass.callService?.("time", "set_value", { entity_id: entityId, time: formatted });
    });
  });

  // 5. Switches
  root.querySelectorAll("[data-switch-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entityId = btn.getAttribute("data-switch-entity");
      if (!entityId) return;
      const currentlyOn = btn.classList.contains("on");
      btn.classList.toggle("on", !currentlyOn);
      btn.setAttribute("aria-pressed", String(!currentlyOn));
      triggerHaptic("selection");
      hass.callService?.("switch", currentlyOn ? "turn_off" : "turn_on", {
        entity_id: entityId,
      });
    });
  });

  // 6. Buttons
  root.querySelectorAll("[data-button-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entityId = btn.getAttribute("data-button-entity");
      if (!entityId) return;
      triggerHaptic("light");
      hass.callService?.("button", "press", { entity_id: entityId });
    });
  });
}

export function getConfigControlsCss() {
  return `
    .cfg-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .cfg-row {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    }
    .cfg-number-slider .mj-slider-track {
      width: 100%;
      flex: none;
    }
    .cfg-inline {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 36px;
    }
    .cfg-head, .cfg-head-inline {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .cfg-head-inline {
      justify-content: flex-start;
      min-width: 0;
      flex: 1;
    }
    .cfg-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--primary-text-color);
      line-height: 1.3;
    }
    .cfg-meta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .cfg-val {
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--primary-text-color);
    }
    .cfg-pill {
      font-size: 10px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(127, 127, 127, 0.14);
      color: var(--secondary-text-color);
      flex-shrink: 0;
    }
    .cfg-pill.custom {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      color: var(--primary-color);
    }
    .cfg-stepper {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .cfg-step-btn {
      position: relative;
      overflow: hidden;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.22));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
    }
    .cfg-step-btn ha-icon {
      --mdc-icon-size: 16px;
    }
    .cfg-step-input-wrap {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: 32px;
      padding: 0 8px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.24));
      background: var(--ha-card-background, var(--card-background-color));
    }
    .cfg-step-input {
      width: 54px;
      border: none;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      text-align: right;
      outline: none;
      -moz-appearance: textfield;
    }
    .cfg-step-input::-webkit-outer-spin-button,
    .cfg-step-input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    .cfg-step-unit {
      font-size: 12px;
      color: var(--secondary-text-color);
      user-select: none;
    }
    .cfg-select-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
      max-width: 58%;
    }
    .cfg-select {
      appearance: none;
      -webkit-appearance: none;
      width: 100%;
      min-width: 120px;
      height: 34px;
      padding: 0 28px 0 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.24));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
      text-overflow: ellipsis;
    }
    .cfg-select-chevron {
      position: absolute;
      right: 6px;
      pointer-events: none;
      color: var(--secondary-text-color);
      --mdc-icon-size: 18px;
    }
    .cfg-time {
      height: 34px;
      padding: 0 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.24));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }
    .cfg-toggle {
      position: relative;
      width: 44px;
      height: 26px;
      border-radius: 999px;
      border: none;
      background: rgba(127, 127, 127, 0.35);
      cursor: pointer;
      transition: background 180ms ease;
      flex-shrink: 0;
      padding: 0;
    }
    .cfg-toggle.on {
      background: var(--primary-color);
    }
    .cfg-toggle-knob {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #fff;
      transition: transform 180ms ease;
    }
    .cfg-toggle.on .cfg-toggle-knob {
      transform: translateX(18px);
    }
    .cfg-action-btn {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.22));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .cfg-action-btn ha-icon {
      --mdc-icon-size: 18px;
    }
    .cfg-cond-hidden {
      display: none !important;
    }
  `;
}

function isDarknessModeUsingLuxSensor(modeValue) {
  const mode = String(modeValue || "sensor_fallback_dark");
  return mode !== "always_dark" && mode !== "follow_sun";
}

/**
 * Opens the unified Room / Zone / House settings popup with:
 * - Live occupancy/darkness status & zone membership banner
 * - Everyday Automatic lighting & Keep lights on toggles
 * - Grouped, conditionally shown Dynamic Areas CONFIG sections
 * - Optional Dynamic Lighting profile controls when matching profiles cover the room/zone
 */
export function openScopeSettingsPopup({
  hostElement,
  hass,
  scope,
  areaName = "",
  isControlledByZone = false,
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

  const isHouse = scope.scopeType === "house";
  const isZone = scope.scopeType === "zone";
  const scopePrefix = scope.name || "";
  const memberAreasList = Array.isArray(scope.memberAreaNames) && scope.memberAreaNames.length > 0
    ? scope.memberAreaNames.join(", ")
    : "";

  const title = scope.name || areaName || "Dynamic Areas";
  const subtitle = isHouse
    ? tr("scope.house", language)
    : isZone
      ? `${tr("scope.zone", language)}${memberAreasList ? ` · ${memberAreasList}` : ""}`
      : tr("scope.area", language);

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
  dialogEl.hass = hass;

  const wrapper = document.createElement("div");
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const byKey = new Map();
  for (const item of scope.configEntities || []) {
    byKey.set(item.translationKey, item);
  }

  const darknessEntity = byKey.get("darkness_mode") || byKey.get("no_lux_behavior");
  const currentDarknessMode = darknessEntity
    ? hass.states?.[darknessEntity.entityId]?.state || "sensor_fallback_dark"
    : "sensor_fallback_dark";
  const showLuxRows = isDarknessModeUsingLuxSensor(currentDarknessMode);

  const scheduleEntity = byKey.get("schedule_mode");
  const currentScheduleMode = scheduleEntity
    ? hass.states?.[scheduleEntity.entityId]?.state || "always"
    : "always";
  const showTimeRows = currentScheduleMode === "time_window";

  const rowOpts = { scopePrefix, hideInheritancePill: isHouse };

  // Zone banner (when opened from a member room or on a Zone)
  let bannerHtml = "";
  if (isControlledByZone && isZone) {
    const bannerText = memberAreasList
      ? tr("zone.controlled_by", language, { zone: scope.name, areas: memberAreasList })
      : tr("zone.controlled_by_short", language, { zone: scope.name });
    bannerHtml = `<div class="info-banner"><ha-icon icon="mdi:floor-plan"></ha-icon><span>${escapeHtml(bannerText)}</span></div>`;
  } else if (isZone && memberAreasList) {
    bannerHtml = `<div class="info-banner"><ha-icon icon="mdi:floor-plan"></ha-icon><span>${escapeHtml(tr("zone.controls_areas", language, { areas: memberAreasList }))}</span></div>`;
  }

  // Live status pills
  const occState = scope.occupiedSensor ? hass.states?.[scope.occupiedSensor]?.state : null;
  const darkState = scope.darkSensor ? hass.states?.[scope.darkSensor]?.state : null;
  const luxState = scope.illuminanceSensor ? hass.states?.[scope.illuminanceSensor] : null;
  const statusPills = [];
  if (occState !== null && occState !== undefined) {
    const isOcc = occState === "on";
    statusPills.push(
      `<span class="status-pill ${isOcc ? "occ" : ""}"><ha-icon icon="mdi:motion-sensor"></ha-icon><span>${escapeHtml(tr(isOcc ? "status.occupied" : "status.clear", language))}</span></span>`
    );
  }
  if (darkState !== null && darkState !== undefined) {
    const isDark = darkState === "on";
    statusPills.push(
      `<span class="status-pill ${isDark ? "dark" : ""}"><ha-icon icon="${isDark ? "mdi:weather-night" : "mdi:weather-sunny"}"></ha-icon><span>${escapeHtml(tr(isDark ? "status.dark" : "status.bright", language))}</span></span>`
    );
  }
  if (luxState && luxState.state !== "unknown" && luxState.state !== "unavailable") {
    const unit = luxState.attributes?.unit_of_measurement || "lx";
    statusPills.push(
      `<span class="status-pill"><ha-icon icon="mdi:brightness-6"></ha-icon><span>${escapeHtml(`${luxState.state} ${unit}`)}</span></span>`
    );
  }
  const statusStripHtml = statusPills.length > 0 ? `<div class="status-strip">${statusPills.join("")}</div>` : "";

  // Everyday controller switches
  const controlSwitches = [scope.autoLightingSwitch, scope.presenceHoldSwitch]
    .filter(Boolean)
    .map((eid) => renderConfigEntityRowHtml(hass, eid, language, rowOpts))
    .filter(Boolean)
    .join("");

  // Grouped Dynamic Areas CONFIG sections
  const presenceRows = ["clear_delay", "turn_off_scope", "block_if_any_light_on"]
    .map((k) => byKey.get(k))
    .filter(Boolean)
    .map((item) => renderConfigEntityRowHtml(hass, item, language, rowOpts))
    .join("");

  const darknessPrimaryRow = darknessEntity
    ? renderConfigEntityRowHtml(hass, darknessEntity, language, rowOpts)
    : "";
  const darknessLuxRows = ["dark_threshold_low", "dark_threshold_high", "bright_delay"]
    .map((k) => byKey.get(k))
    .filter(Boolean)
    .map((item) => renderConfigEntityRowHtml(hass, item, language, rowOpts))
    .join("");

  const sleepPrimaryRows = ["sleep_behavior", "schedule_mode"]
    .map((k) => byKey.get(k))
    .filter(Boolean)
    .map((item) => renderConfigEntityRowHtml(hass, item, language, rowOpts))
    .join("");
  const timeWindowRows = ["active_after", "active_before"]
    .map((k) => byKey.get(k))
    .filter(Boolean)
    .map((item) => renderConfigEntityRowHtml(hass, item, language, rowOpts))
    .join("");

  // Optional Dynamic Lighting profiles section
  const dlSectionsHtml = (dynamicLightingProfiles || [])
    .filter((profile) => profile && (profile.configEntities?.length > 0 || profile.enabledSwitch))
    .map((profile) => {
      const dlPrefix = profile.name || "";
      const kelvinRaw = profile.colorTempSensor
        ? Number(hass.states?.[profile.colorTempSensor]?.state)
        : NaN;
      const brightnessRaw = profile.brightnessSensor
        ? Number(hass.states?.[profile.brightnessSensor]?.state)
        : NaN;
      const rgb = Number.isFinite(kelvinRaw) ? kelvinToRgb(kelvinRaw) : [255, 200, 130];
      const dotColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      const summary = [
        Number.isFinite(kelvinRaw) ? `${Math.round(kelvinRaw)} K` : "",
        Number.isFinite(brightnessRaw) ? `${Math.round(brightnessRaw)}%` : "",
      ]
        .filter(Boolean)
        .join(" · ");

      const dlRows = [
        profile.enabledSwitch
          ? renderConfigEntityRowHtml(hass, profile.enabledSwitch, language, {
              customLabel: tr("dl.enabled", language),
            })
          : "",
        profile.sleepModeSwitch
          ? renderConfigEntityRowHtml(hass, profile.sleepModeSwitch, language, {
              customLabel: tr("dl.sleep", language),
            })
          : "",
        ...(profile.configEntities || []).map((item) =>
          renderConfigEntityRowHtml(hass, item, language, {
            scopePrefix: dlPrefix,
            hideInheritancePill: true,
          })
        ),
        profile.resetOverridesButton
          ? renderConfigEntityRowHtml(hass, profile.resetOverridesButton, language, {
              scopePrefix: dlPrefix,
            })
          : "",
      ]
        .filter(Boolean)
        .join("");

      return `
        <div class="dlg-section">
          <div class="dlg-sec-head">
            <span class="kelvin-dot" style="background:${dotColor};"></span>
            <span class="dlg-sec-title">${escapeHtml(profile.name)} · ${escapeHtml(tr("section.dynamic_lighting", language))}</span>
            ${summary ? `<span class="dlg-sec-meta">${escapeHtml(summary)}</span>` : ""}
          </div>
          <div class="cfg-list">${dlRows}</div>
        </div>
      `;
    })
    .join("");

  const resetHtml =
    !isHouse && scope.resetButton
      ? renderConfigEntityRowHtml(hass, scope.resetButton, language, { scopePrefix })
      : "";

  const haLinkHtml = `
    <button type="button" class="cfg-action-btn" data-open-domain="dynamic_areas">
      <ha-ripple></ha-ripple>
      <ha-icon icon="mdi:home-assistant"></ha-icon>
      <span>${escapeHtml(tr("action.open_ha_integration", language))}</span>
    </button>
  `;

  shadow.innerHTML = `
    <style>
      :host { display: block; ${getMotionTokensCss()} }
      ${getNativeRippleSurfaceCss(".cfg-action-btn, .cfg-step-btn")}
      ${getNativeSliderCss()}
      ${getConfigControlsCss()}
      ${getReducedMotionCss()}
      .dlg-body { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 8px; }
      .info-banner {
        display: flex; align-items: center; gap: 10px; padding: 10px 12px;
        border-radius: 12px; font-size: 12px; font-weight: 500;
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
        color: var(--primary-text-color);
      }
      .info-banner ha-icon { --mdc-icon-size: 18px; color: var(--primary-color); flex-shrink: 0; }
      .status-strip { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .status-pill {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 500;
        background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
        color: var(--secondary-text-color);
      }
      .status-pill.occ { background: rgba(var(--rgb-green-color, 67, 160, 71), 0.16); color: var(--green-color, #2e7d32); }
      .status-pill.dark { background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.16); color: var(--indigo-color, var(--primary-color)); }
      .status-pill ha-icon { --mdc-icon-size: 14px; }
      .dlg-section { display: flex; flex-direction: column; gap: 8px; }
      .dlg-sec-head { display: flex; align-items: center; gap: 8px; margin: 0 2px; }
      .dlg-sec-title { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); }
      .dlg-sec-meta { margin-left: auto; font-size: 12px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
      .kelvin-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
      .cond-group { display: flex; flex-direction: column; gap: 8px; }
      .dlg-footer { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
    </style>
    <div class="dlg-body">
      ${bannerHtml}
      ${statusStripHtml}
      ${
        controlSwitches
          ? `<div class="dlg-section"><div class="dlg-sec-head"><span class="dlg-sec-title">${escapeHtml(tr("section.controls", language))}</span></div><div class="cfg-list">${controlSwitches}</div></div>`
          : ""
      }
      ${
        presenceRows
          ? `<div class="dlg-section"><div class="dlg-sec-head"><span class="dlg-sec-title">${escapeHtml(tr("section.presence_turn_off", language))}</span></div><div class="cfg-list">${presenceRows}</div></div>`
          : ""
      }
      ${
        darknessPrimaryRow || darknessLuxRows
          ? `<div class="dlg-section">
              <div class="dlg-sec-head"><span class="dlg-sec-title">${escapeHtml(tr("section.darkness_illuminance", language))}</span></div>
              <div class="cfg-list">
                ${darknessPrimaryRow}
                ${darknessLuxRows ? `<div class="cond-group ${showLuxRows ? "" : "cfg-cond-hidden"}" data-cond-group="lux">${darknessLuxRows}</div>` : ""}
              </div>
            </div>`
          : ""
      }
      ${
        sleepPrimaryRows || timeWindowRows
          ? `<div class="dlg-section">
              <div class="dlg-sec-head"><span class="dlg-sec-title">${escapeHtml(tr("section.sleep_schedule", language))}</span></div>
              <div class="cfg-list">
                ${sleepPrimaryRows}
                ${timeWindowRows ? `<div class="cond-group ${showTimeRows ? "" : "cfg-cond-hidden"}" data-cond-group="time_window">${timeWindowRows}</div>` : ""}
              </div>
            </div>`
          : ""
      }
      ${dlSectionsHtml}
      <div class="dlg-footer">
        ${resetHtml}
        ${haLinkHtml}
      </div>
    </div>
  `;

  bindConfigEntityControls(shadow, hass, {
    onSelectChange({ translationKey, value }) {
      if (translationKey === "darkness_mode") {
        const luxGroup = shadow.querySelector('[data-cond-group="lux"]');
        if (luxGroup) {
          luxGroup.classList.toggle("cfg-cond-hidden", !isDarknessModeUsingLuxSensor(value));
        }
      } else if (translationKey === "schedule_mode") {
        const timeGroup = shadow.querySelector('[data-cond-group="time_window"]');
        if (timeGroup) {
          timeGroup.classList.toggle("cfg-cond-hidden", value !== "time_window");
        }
      }
    },
  });

  shadow.querySelectorAll?.("[data-open-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const domain = btn.getAttribute("data-open-domain");
      if (domain) {
        triggerHaptic("light");
        dialogEl.open = false;
        navigateToDashboardPath(hostElement, `/config/integrations/integration/${domain}`);
      }
    });
  });

  dialogEl.appendChild(wrapper);
  const cleanup = () => {
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });
  (document.body || hostElement).appendChild(dialogEl);
  dialogEl.open = true;

  return {
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}

/**
 * Opens a generic adaptive settings dialog containing one or more sections of live CONFIG entities
 * (used for Dynamic Lighting profiles and companion integrations).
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
  dialogEl.hass = hass;

  const wrapper = document.createElement("div");
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const sectionsHtml = sections
    .map((sec) => {
      const prefix = sec.scopePrefix ?? title ?? "";
      const hidePill = Boolean(sec.hideInheritancePill);
      const rowsHtml = (sec.entities || [])
        .map((item) =>
          renderConfigEntityRowHtml(hass, item, language, {
            scopePrefix: prefix,
            hideInheritancePill: hidePill,
          })
        )
        .filter(Boolean)
        .join("");
      const resetHtml = sec.resetButton
        ? renderConfigEntityRowHtml(hass, sec.resetButton, language, { scopePrefix: prefix })
        : "";
      const haLinkHtml = sec.domain
        ? `
          <button type="button" class="cfg-action-btn" data-open-domain="${escapeHtml(sec.domain)}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:home-assistant"></ha-icon>
            <span>${escapeHtml(tr("action.open_ha_integration", language))}</span>
          </button>
        `
        : "";
      return `
        <div class="dlg-section">
          ${sec.title ? `<div class="dlg-sec-title">${escapeHtml(sec.title)}</div>` : ""}
          <div class="cfg-list">
            ${rowsHtml || `<div class="cfg-empty">${escapeHtml(tr("empty.no_config", language))}</div>`}
            ${resetHtml}
            ${haLinkHtml}
          </div>
        </div>
      `;
    })
    .join("");

  shadow.innerHTML = `
    <style>
      :host { display: block; ${getMotionTokensCss()} }
      ${getNativeRippleSurfaceCss(".cfg-action-btn, .cfg-step-btn")}
      ${getNativeSliderCss()}
      ${getConfigControlsCss()}
      ${getReducedMotionCss()}
      .dlg-body { display: flex; flex-direction: column; gap: 18px; padding: 4px 0 8px; }
      .dlg-sec-title { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); margin: 0 2px 8px; }
      .cfg-empty { font-size: 13px; color: var(--secondary-text-color); padding: 8px 4px; }
    </style>
    <div class="dlg-body">${sectionsHtml}</div>
  `;

  bindConfigEntityControls(shadow, hass);
  shadow.querySelectorAll?.("[data-open-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const domain = btn.getAttribute("data-open-domain");
      if (domain) {
        triggerHaptic("light");
        dialogEl.open = false;
        navigateToDashboardPath(hostElement, `/config/integrations/integration/${domain}`);
      }
    });
  });

  dialogEl.appendChild(wrapper);
  const cleanup = () => {
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });
  (document.body || hostElement).appendChild(dialogEl);
  dialogEl.open = true;

  return {
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}
