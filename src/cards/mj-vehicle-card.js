/**
 * MJ Vehicle Card (v16)
 * Native Home Assistant EV & vehicle summary card with:
 * - Visual battery bar with smooth persistent-DOM fill transitions, charge-limit tick(s),
 *   rounded range, and live status pills (Unlocked safety alert prioritized above Charging).
 * - Direct charge-limit preset menu (Top-Layer popover) for both number.* and select.* limits,
 *   accessible directly from the card even while actively charging.
 * - Dynamic capability-aware quick buttons (hides Charge when reliably unplugged, surfaces Wake
 *   when asleep, supports separate Start/Stop charge buttons, Defrost, Trunk, and Frunk).
 * - Optional detail telemetry chip strip (inside/outside temp, mileage, doors/windows status).
 * - Full native more-info clickability on metrics/badges/chips + 520 ms long-press on actions.
 *
 * 100% generic across any vehicle integration (Tesla, Renault, VW, Volvo, BMW, Kia, Polestar, etc.).
 */

import {
  getVehiclePreheatTriggeredMs,
  isVehiclePreheatActive,
  resolveVehiclePlugAndChargeState,
  resolveVehiclePreheatCapabilities,
} from "../strategy/helpers/vehicles.js";
import { openVehiclePreheatDialog } from "./shared/vehicle_preheat_dialog.js";
import {
  TOUCH_EDGE_SWIPE_GUARD_PX,
  isTouchInViewportEdgeZone,
} from "./shared/bento_editor.js";
import {
  HA_FONT_FAMILY,
  getCardEnterCss,
  getChevronHoverCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  bindAxisLockedSlider,
  dispatchNativeHassAction,
  escapeHtml,
  formatDurationMinutes,
  isTimestampWithinMinutes,
  navigateToDashboardPath,
  openMoreInfo,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  showHassToast,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Vehicle card",
    "card.description": "Native-look vehicle card with battery bar, direct charge-limit presets, and dynamic quick controls.",
    "status.home": "Home",
    "status.away": "Away",
    "status.charging": "Charging",
    "status.plugged_in": "Plugged in",
    "status.unplugged": "Unplugged",
    "status.locked": "Locked",
    "status.unlocked": "Unlocked",
    "status.limit": "Limit {percent}%",
    "status.target_range": "{min}–{max}%",
    "status.min_limit": "Min {percent}%",
    "status.inside": "{temp} inside",
    "status.outside": "{temp} outside",
    "status.all_closed": "All closed",
    "status.open_count": "{count} open",
    "status.eta": "ETA {time}",
    "status.eta_distance": "ETA {time} · {distance}",
    "action.lock": "Lock",
    "action.unlock": "Unlock",
    "action.climate": "Climate",
    "action.preheat": "Preheat",
    "action.preheating": "Preheating",
    "action.charge": "Charge",
    "action.stop_charge": "Stop",
    "action.trunk": "Trunk",
    "action.frunk": "Frunk",
    "action.defrost": "Defrost",
    "action.wake": "Wake",
    "limit.menu_aria": "Select charge limit",
    "limit.custom_more_info": "Custom / More info",
    "toast.preheat_already_active": "{name} is already preheating",
    "toast.charge_sent": "Charge command sent to {name}",
    "toast.charge_stop_sent": "Stop charge sent to {name}",
    "toast.charge_limit_set": "Charge limit set to {value}",
    "toast.wake_sent": "Wake sent to {name}",
    "toast.action_failed": "Could not run action for {name}",
    "confirm.unlock": "Unlock {name}?",
    "confirm.preheat": "Start preheating {name}?",
    "confirm.trunk_open": "Open trunk on {name}?",
    "confirm.trunk_close": "Close trunk on {name}?",
    "confirm.frunk_open": "Open frunk on {name}?",
    "confirm.frunk_close": "Close frunk on {name}?",
    "default.vehicle_name": "Vehicle",
    "editor.name": "Vehicle name",
    "editor.battery_entity": "Battery sensor",
    "editor.range_entity": "Range sensor",
    "editor.charge_limit_entity": "Charge limit entity",
    "editor.lock_entity": "Lock entity",
    "editor.climate_entity": "Climate entity",
    "editor.navigation_path": "Navigation path (optional)",
  },
  da: {
    "card.name": "MJ Bilkort",
    "card.description": "Bilkort i native stil med batteribjælke, direkte ladegrænse-valg og dynamiske hurtigknapper.",
    "status.home": "Hjemme",
    "status.away": "Ude",
    "status.charging": "Lader",
    "status.plugged_in": "Tilsluttet",
    "status.unplugged": "Frakoblet",
    "status.locked": "Låst",
    "status.unlocked": "Ulåst",
    "status.limit": "Grænse {percent}%",
    "status.target_range": "{min}–{max}%",
    "status.min_limit": "Min {percent}%",
    "status.inside": "{temp} inde",
    "status.outside": "{temp} ude",
    "status.all_closed": "Alt lukket",
    "status.open_count": "{count} åbne",
    "status.eta": "Ankomst {time}",
    "status.eta_distance": "Ankomst {time} · {distance}",
    "action.lock": "Lås",
    "action.unlock": "Lås op",
    "action.climate": "Klima",
    "action.preheat": "Forvarm",
    "action.preheating": "Forvarmer",
    "action.charge": "Lad",
    "action.stop_charge": "Stop",
    "action.trunk": "Bagagerum",
    "action.frunk": "Frunk",
    "action.defrost": "Afrimning",
    "action.wake": "Væk",
    "limit.menu_aria": "Vælg ladegrænse",
    "limit.custom_more_info": "Tilpas / Mere info",
    "toast.preheat_already_active": "{name} forvarmer allerede",
    "toast.charge_sent": "Opladning sendt til {name}",
    "toast.charge_stop_sent": "Stop opladning sendt til {name}",
    "toast.charge_limit_set": "Ladegrænse sat til {value}",
    "toast.wake_sent": "Væk-kommando sendt til {name}",
    "toast.action_failed": "Kunne ikke udføre handling for {name}",
    "confirm.unlock": "Lås {name} op?",
    "confirm.preheat": "Start forvarmning af {name}?",
    "confirm.trunk_open": "Åbn bagagerum på {name}?",
    "confirm.trunk_close": "Luk bagagerum på {name}?",
    "confirm.frunk_open": "Åbn frunk på {name}?",
    "confirm.frunk_close": "Luk frunk på {name}?",
    "default.vehicle_name": "Bil",
    "editor.name": "Bilnavn",
    "editor.battery_entity": "Batterisensor",
    "editor.range_entity": "Rækkeviddesensor",
    "editor.charge_limit_entity": "Ladegrænse-entitet",
    "editor.lock_entity": "Lås-entitet",
    "editor.climate_entity": "Klima-entitet",
    "editor.navigation_path": "Navigationssti (valgfrit)",
  },
};

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

function readNumericState(hass, entityId) {
  if (!entityId || !hass?.states?.[entityId]) {
    return null;
  }
  const rawState = hass.states[entityId].state;
  if (rawState === "unknown" || rawState === "unavailable" || rawState === "" || rawState === null) {
    return null;
  }
  const parsed = Number(rawState);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Builds clean 1-tap preset values for a vehicle charge limit entity (`number.*` or `select.*`).
 */
function buildChargeLimitMenuItems(hass, entityId, language, { currentValue = null, minBound = null, maxBound = null } = {}) {
  const stateObj = hass?.states?.[entityId];
  if (!stateObj) {
    return [];
  }

  const domain = entityId.split(".")[0];
  const items = [];

  if (domain === "select" || domain === "input_select") {
    const options = Array.isArray(stateObj.attributes?.options) ? stateObj.attributes.options : [];
    for (const optionValue of options) {
      items.push({
        value: String(optionValue),
        label: String(optionValue),
        icon: "mdi:battery-charging-80",
      });
    }
  } else {
    const attrMin = Number(stateObj.attributes?.min ?? 20);
    const attrMax = Number(stateObj.attributes?.max ?? 100);
    const attrStep = Number(stateObj.attributes?.step ?? 1);
    const effectiveMin = Math.max(
      Number.isFinite(attrMin) ? attrMin : 20,
      minBound !== null ? minBound : -Infinity
    );
    const effectiveMax = Math.min(
      Number.isFinite(attrMax) ? attrMax : 100,
      maxBound !== null ? maxBound : Infinity
    );
    const baseCandidates = [20, 30, 40, 50, 60, 70, 80, 90, 100];
    const presetSet = new Set();

    for (const candidate of baseCandidates) {
      if (candidate >= effectiveMin && candidate <= effectiveMax) {
        const snapped =
          attrStep > 0
            ? Math.round((candidate - (Number.isFinite(attrMin) ? attrMin : 0)) / attrStep) *
                attrStep +
              (Number.isFinite(attrMin) ? attrMin : 0)
            : candidate;
        const clamped = Math.max(effectiveMin, Math.min(effectiveMax, Math.round(snapped)));
        presetSet.add(clamped);
      }
    }
    if (Number.isFinite(effectiveMin)) {
      presetSet.add(Math.round(effectiveMin));
    }
    if (Number.isFinite(effectiveMax)) {
      presetSet.add(Math.round(effectiveMax));
    }
    if (currentValue !== null && Number.isFinite(currentValue)) {
      presetSet.add(Math.round(currentValue));
    }

    const sortedPresets = Array.from(presetSet).sort((a, b) => a - b);
    // Keep menu compact (max ~7 numeric presets) by favoring standard 10% steps and bounds.
    const trimmedPresets =
      sortedPresets.length > 8
        ? sortedPresets.filter(
            (val) =>
              val % 10 === 0 ||
              val === Math.round(effectiveMin) ||
              val === Math.round(effectiveMax) ||
              val === currentValue
          )
        : sortedPresets;

    for (const presetVal of trimmedPresets) {
      items.push({
        value: String(presetVal),
        label: `${presetVal}%`,
        icon: presetVal >= 95 ? "mdi:battery-charging-100" : presetVal >= 75 ? "mdi:battery-charging-80" : "mdi:battery-charging-50",
      });
    }
  }

  items.push({
    value: "__more_info__",
    label: translate("limit.custom_more_info", language),
    icon: "mdi:tune",
  });

  return items;
}

class MjVehicleCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._hassThrottleTimerId = null;
    this._holdTimerId = null;
    this._closeLimitMenu = null;
    this._openLimitEntityId = null;
    this._shellMounted = false;
    this._lastRenderSignature = "";
    this._latestSnapshot = null;
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._hass && this._config) {
      this._evaluateAndRender(false);
    }
  }

  disconnectedCallback() {
    if (this._hassThrottleTimerId !== null) {
      window.clearTimeout(this._hassThrottleTimerId);
      this._hassThrottleTimerId = null;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._closeLimitMenu) {
      this._closeLimitMenu();
      this._closeLimitMenu = null;
      this._openLimitEntityId = null;
    }
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "name", selector: { text: {} } },
        { name: "battery_entity", selector: { entity: { domain: "sensor" } } },
        { name: "range_entity", selector: { entity: { domain: "sensor" } } },
        { name: "charge_limit_entity", selector: { entity: { domain: ["number", "select"] } } },
        { name: "lock_entity", selector: { entity: { domain: "lock" } } },
        { name: "climate_entity", selector: { entity: { domain: "climate" } } },
        { name: "navigation_path", selector: { text: {} } },
      ],
      computeLabel: (schema, localize) => {
        const language = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
        return (
          translate(`editor.${schema.name}`, language) ||
          (typeof localize === "function" ? localize(schema.name) : schema.name)
        );
      },
    };
  }

  static getStubConfig() {
    return {
      name: "Vehicle",
      icon: "mdi:car-electric",
    };
  }

  setConfig(config) {
    this._config = {
      name: "",
      icon: "mdi:car-electric",
      navigation_path: "",
      preheat_cooldown_minutes: 15,
      ...(config || {}),
    };
    this._lastRenderSignature = "";
    if (this._hass && this.isConnected) {
      this._evaluateAndRender(true);
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config || !this.isConnected) {
      return;
    }
    if (!this._lastRenderSignature) {
      this._evaluateAndRender(true);
      return;
    }
    if (this._hassThrottleTimerId !== null) {
      return;
    }
    this._hassThrottleTimerId = window.setTimeout(() => {
      this._hassThrottleTimerId = null;
      if (this.isConnected && this._hass) {
        this._evaluateAndRender(false);
      }
    }, 150);
  }

  _evaluateAndRender(force = false) {
    const snapshot = this._collectSnapshot();
    const nextSignature = this._computeSignature(snapshot);
    if (!force && nextSignature === this._lastRenderSignature) {
      this._latestSnapshot = snapshot;
      return;
    }
    this._lastRenderSignature = nextSignature;
    this._latestSnapshot = snapshot;
    this._render(snapshot);
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
    };
  }

  _openChargeLimitMenu(triggerElement, entityId, { currentValue = null, minBound = null, maxBound = null } = {}) {
    if (!triggerElement || !entityId || !this._hass?.states?.[entityId]) {
      return;
    }
    const wasOpenForSameEntity = Boolean(
      this._closeLimitMenu && this._openLimitEntityId === entityId
    );
    if (this._closeLimitMenu) {
      this._closeLimitMenu();
      this._closeLimitMenu = null;
      this._openLimitEntityId = null;
    }
    if (wasOpenForSameEntity) {
      return;
    }

    const language = resolveLanguage(this._config, this._hass);
    const vehicleName = this._config.name || translate("default.vehicle_name", language);
    const domain = entityId.split(".")[0];
    const st = this._hass.states[entityId];

    // For select.* limits, use the native Top-Layer option list.
    if (domain === "select" || domain === "input_select") {
      const currentRaw = String(
        currentValue !== null && currentValue !== undefined ? currentValue : st?.state || ""
      );
      const menuItems = buildChargeLimitMenuItems(this._hass, entityId, language, {
        currentValue,
        minBound,
        maxBound,
      });
      if (menuItems.length === 0) {
        openMoreInfo(this, entityId);
        return;
      }
      triggerHaptic("selection");
      triggerElement.classList?.add("is-open");
      triggerElement.setAttribute?.("aria-expanded", "true");
      this._openLimitEntityId = entityId;
      this._closeLimitMenu = openTopLayerDropdownMenu({
        hostElement: this,
        triggerElement,
        items: menuItems,
        selectedValue: currentRaw,
        ariaLabel: translate("limit.menu_aria", language),
        onSelect: (chosenVal) => {
          if (!chosenVal) return;
          if (chosenVal === "__more_info__") {
            openMoreInfo(this, entityId);
            return;
          }
          triggerHaptic("light");
          Promise.resolve(
            this._hass?.callService(domain, "select_option", {
              entity_id: entityId,
              option: chosenVal,
            })
          )
            .then(() => {
              showHassToast(this, translate("toast.charge_limit_set", language, { value: chosenVal }), 2600);
            })
            .catch(() => {
              showHassToast(this, translate("toast.action_failed", language, { name: vehicleName }), 3500);
            });
        },
        onClose: () => {
          triggerElement.classList?.remove("is-open");
          triggerElement.setAttribute?.("aria-expanded", "false");
          this.shadowRoot?.querySelectorAll(".limit-pill.is-open").forEach((pillNode) => {
            if (pillNode.getAttribute("data-limit-entity") === entityId) {
              pillNode.classList.remove("is-open");
              pillNode.setAttribute?.("aria-expanded", "false");
            }
          });
          this._closeLimitMenu = null;
          this._openLimitEntityId = null;
        },
      });
      return;
    }

    // For number.* / input_number.* limits: sleek Top-Layer popover with 3 quick pills (50/80/100%),
    // smooth native-style slider, and a compact More info action.
    const rawMin = Number(st?.attributes?.min);
    const rawMax = Number(st?.attributes?.max);
    const rawStep = Number(st?.attributes?.step);
    const baseMin = Number.isFinite(rawMin) ? rawMin : 20;
    const baseMax = Number.isFinite(rawMax) ? rawMax : 100;
    const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep : 1;
    const effectiveMin =
      minBound !== null && minBound !== undefined ? Math.max(baseMin, Number(minBound) + step) : baseMin;
    const effectiveMax =
      maxBound !== null && maxBound !== undefined ? Math.min(baseMax, Number(maxBound) - step) : baseMax;
    const clampedMin = Math.min(effectiveMin, effectiveMax);
    const clampedMax = Math.max(effectiveMin, effectiveMax);
    const initialNumeric = Number(
      currentValue !== null && currentValue !== undefined ? currentValue : st?.state
    );
    let activeVal = Number.isFinite(initialNumeric)
      ? Math.max(clampedMin, Math.min(clampedMax, Math.round(initialNumeric)))
      : Math.round((clampedMin + clampedMax) / 2);

    const buildThreePresets = (low, high, stepVal) => {
      if (high <= low) {
        return [low];
      }
      const snapVal = (v) =>
        Math.max(low, Math.min(high, Math.round(v / stepVal) * stepVal));
      const candidates = [];
      if (high >= 90 && low <= 80) {
        candidates.push(low <= 50 ? 50 : snapVal(low));
        if (80 > low && 80 < high) {
          candidates.push(80);
        } else {
          candidates.push(snapVal((low + high) / 2));
        }
        candidates.push(high >= 100 ? 100 : snapVal(high));
      } else {
        candidates.push(snapVal(low));
        candidates.push(snapVal((low + high) / 2));
        candidates.push(snapVal(high));
      }
      return Array.from(new Set(candidates)).sort((a, b) => a - b);
    };

    const quickPresets = buildThreePresets(clampedMin, clampedMax, step);

    const commitNumericLimit = (targetPercent, closeAfter = false) => {
      const snapped = Math.max(
        clampedMin,
        Math.min(clampedMax, Math.round(targetPercent / step) * step)
      );
      activeVal = snapped;
      triggerHaptic("light");
      Promise.resolve(
        this._hass?.callService(domain, "set_value", {
          entity_id: entityId,
          value: snapped,
        })
      )
        .then(() => {
          showHassToast(
            this,
            translate("toast.charge_limit_set", language, { value: `${snapped}%` }),
            2400
          );
        })
        .catch(() => {
          showHassToast(
            this,
            translate("toast.action_failed", language, { name: vehicleName }),
            3500
          );
        });
      if (closeAfter) {
        cleanupPopover();
      }
    };

    const popoverEl = document.createElement("div");
    popoverEl.setAttribute("popover", "manual");
    popoverEl.style.cssText =
      "position:fixed;inset:auto;margin:0;padding:0;border:none;background:transparent;overflow:visible;z-index:9999;";
    const popShadow = popoverEl.attachShadow({ mode: "open" });

    // Copy active HA theme tokens onto the Top-Layer popover so dark/light themes match 100%.
    const computedHost = window.getComputedStyle(this);
    const themeTokens = [
      "--ha-card-background",
      "--card-background-color",
      "--primary-background-color",
      "--secondary-background-color",
      "--primary-text-color",
      "--secondary-text-color",
      "--divider-color",
      "--ha-card-border-color",
      "--primary-color",
      "--rgb-primary-color",
      "--rgb-primary-text-color",
      "--ha-card-border-radius",
    ];
    for (const token of themeTokens) {
      const val = computedHost.getPropertyValue(token).trim();
      if (val) {
        popoverEl.style.setProperty(token, val);
      }
    }

    const initialRatio =
      clampedMax > clampedMin
        ? Math.max(0, Math.min(1, (activeVal - clampedMin) / (clampedMax - clampedMin)))
        : 0;
    const initialPct = initialRatio * 100;

    popShadow.innerHTML = `
      <style>
        :host {
          ${getMotionTokensCss()}
          font-family: ${HA_FONT_FAMILY};
        }
        ${getSharedKeyframesCss()}
        ${getReducedMotionCss()}
        .limit-popover {
          width: 256px;
          box-sizing: border-box;
          padding: 12px 12px 6px;
          border-radius: 14px;
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          color: var(--primary-text-color);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24), 0 2px 6px rgba(0, 0, 0, 0.1);
          display: flex;
          flex-direction: column;
          gap: 10px;
          animation: mjPopoverIn 150ms var(--mj-ease-decelerate, cubic-bezier(0.2, 0.9, 0.3, 1));
        }
        .limit-popover.is-closing {
          pointer-events: none;
          animation: mjPopoverOut 100ms cubic-bezier(0.4, 0, 1, 1) forwards;
        }
        .pop-presets {
          display: grid;
          grid-template-columns: repeat(${Math.max(1, quickPresets.length)}, minmax(0, 1fr));
          gap: 6px;
        }
        .pop-preset-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05);
          color: var(--primary-text-color);
          height: 32px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          cursor: pointer;
          transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .pop-preset-btn.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          border-color: var(--primary-color, #03a9f4);
          color: var(--primary-color, #03a9f4);
        }
        .pop-preset-btn:active {
          transform: scale(0.95);
        }
        .pop-slider-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .pop-slider-val {
          font-size: 13.5px;
          font-weight: 700;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        ${getNativeSliderCss({
          defaultHeight: "42px",
          accentVar: "var(--primary-color, #03a9f4)",
          accentRgbVar: "var(--rgb-primary-color, 3, 169, 244)",
        })}
        .mj-slider-track {
          flex: none;
          width: 100%;
          touch-action: none;
        }
        .pop-footer {
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.16));
          margin: 2px -6px 0;
          padding-top: 4px;
        }
        .pop-more-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          width: 100%;
          height: 36px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 10px;
          border-radius: 10px;
          cursor: pointer;
          --mdc-icon-size: 18px;
          transition: background-color 120ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .pop-more-btn ha-icon {
          color: var(--secondary-text-color);
        }
        ${getNativeRippleSurfaceCss(".pop-preset-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getNativeRippleSurfaceCss(".pop-more-btn", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
      </style>
      <div class="limit-popover" role="dialog" aria-label="${escapeHtml(translate("limit.menu_aria", language))}">
        ${
          quickPresets.length > 0
            ? `
              <div class="pop-presets">
                ${quickPresets
                  .map(
                    (pct) => `
                      <button type="button" class="pop-preset-btn ${activeVal === pct ? "active" : ""}" data-preset="${pct}"><ha-ripple></ha-ripple><span>${pct}%</span></button>
                    `
                  )
                  .join("")}
              </div>
            `
            : ""
        }
        <div class="pop-slider-head">
          <span>${escapeHtml(translate("limit.menu_aria", language))}</span>
          <span class="pop-slider-val" id="pop-val-label">${activeVal}%</span>
        </div>
        <div
          class="mj-slider-track"
          id="pop-limit-slider"
          role="slider"
          tabindex="0"
          aria-valuemin="${clampedMin}"
          aria-valuemax="${clampedMax}"
          aria-valuenow="${activeVal}"
          style="--slider-ratio:${initialRatio.toFixed(4)};--slider-pct:${initialPct.toFixed(1)}%;"
        >
          <div class="mj-slider-rail">
            <div class="mj-slider-fill">
              <div class="mj-slider-thumb"></div>
            </div>
          </div>
        </div>
        <div class="pop-footer">
          <button type="button" class="pop-more-btn" id="pop-more-btn">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:tune"></ha-icon>
            <span>${escapeHtml(translate("limit.custom_more_info", language))}</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(popoverEl);
    try {
      popoverEl.showPopover?.();
    } catch {
      // Fallback if Popover API unavailable
    }

    const triggerRect = triggerElement.getBoundingClientRect();
    const popWidth = 248;
    const popHeight = popoverEl.getBoundingClientRect().height || 176;
    const left = Math.max(
      10,
      Math.min(window.innerWidth - popWidth - 10, triggerRect.right - popWidth)
    );
    const fitsBelow = triggerRect.bottom + 8 + popHeight <= window.innerHeight - 10;
    const top = fitsBelow
      ? triggerRect.bottom + 8
      : Math.max(10, triggerRect.top - popHeight - 8);
    popoverEl.style.left = `${Math.round(left)}px`;
    popoverEl.style.top = `${Math.round(top)}px`;

    triggerElement.classList?.add("is-open");
    triggerElement.setAttribute?.("aria-expanded", "true");
    triggerHaptic("selection");

    let isClosed = false;
    const isSameLimitTriggerInPath = (path) => {
      if (path.includes(triggerElement)) {
        return true;
      }
      return path.some(
        (node) =>
          node &&
          typeof node.getAttribute === "function" &&
          node.getAttribute("data-limit-entity") === entityId
      );
    };
    const handleOutsidePointerDown = (evt) => {
      const path = typeof evt.composedPath === "function" ? evt.composedPath() : [];
      if (path.includes(popoverEl) || isSameLimitTriggerInPath(path)) {
        return;
      }
      // Dismiss cleanly without blocking or swallowing the tap so clicking another pill,
      // button, or navigation item executes immediately on the very first click.
      cleanupPopover();
    };
    const handleKeyDown = (evt) => {
      if (evt.key === "Escape") {
        cleanupPopover();
      }
    };
    const cleanupPopover = () => {
      if (isClosed) return;
      isClosed = true;
      triggerElement.classList?.remove("is-open");
      triggerElement.setAttribute?.("aria-expanded", "false");
      this.shadowRoot?.querySelectorAll(".limit-pill.is-open").forEach((pillNode) => {
        if (pillNode.getAttribute("data-limit-entity") === entityId) {
          pillNode.classList.remove("is-open");
          pillNode.setAttribute?.("aria-expanded", "false");
        }
      });
      window.removeEventListener("pointerdown", handleOutsidePointerDown, true);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("location-changed", cleanupPopover);
      window.removeEventListener("hashchange", cleanupPopover);
      this._closeLimitMenu = null;
      this._openLimitEntityId = null;
      const finishTeardown = () => {
        try {
          popoverEl.hidePopover?.();
        } catch {
          // Ignore
        }
        popoverEl.remove();
      };
      const panelNode = popShadow.querySelector(".limit-popover");
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (panelNode && !reduceMotion) {
        panelNode.classList.add("is-closing");
        window.setTimeout(finishTeardown, 105);
      } else {
        finishTeardown();
      }
    };

    window.addEventListener("pointerdown", handleOutsidePointerDown, true);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("location-changed", cleanupPopover);
    window.addEventListener("hashchange", cleanupPopover);

    const valLabel = popShadow.getElementById("pop-val-label");
    const sliderEl = popShadow.getElementById("pop-limit-slider");
    const syncPresetsUi = (nextVal) => {
      if (valLabel) valLabel.textContent = `${nextVal}%`;
      popShadow.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.getAttribute("data-preset")) === nextVal);
      });
    };

    if (sliderEl) {
      bindAxisLockedSlider(sliderEl, {
        min: clampedMin,
        max: clampedMax,
        step,
        onInput: (val) => {
          const rounded = Math.round(val / step) * step;
          syncPresetsUi(rounded);
        },
        onCommit: (val) => {
          const rounded = Math.round(val / step) * step;
          syncPresetsUi(rounded);
          commitNumericLimit(rounded, false);
        },
      });
    }

    popShadow.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.getAttribute("data-preset"));
        if (!Number.isFinite(chosen)) return;
        const ratio =
          clampedMax > clampedMin
            ? Math.max(0, Math.min(1, (chosen - clampedMin) / (clampedMax - clampedMin)))
            : 0;
        sliderEl?.style.setProperty("--slider-ratio", ratio.toFixed(4));
        sliderEl?.style.setProperty("--slider-pct", `${(ratio * 100).toFixed(1)}%`);
        syncPresetsUi(chosen);
        commitNumericLimit(chosen, true);
      });
    });

    popShadow.getElementById("pop-more-btn")?.addEventListener("click", () => {
      cleanupPopover();
      openMoreInfo(this, entityId);
    });

    this._openLimitEntityId = entityId;
    this._closeLimitMenu = cleanupPopover;
  }

  _collectSnapshot() {
    const hass = this._hass;
    const cfg = this._config;
    const language = resolveLanguage(cfg, hass);
    const vehicleName = cfg.name || translate("default.vehicle_name", language);
    const cooldownMinutes = Number(cfg.preheat_cooldown_minutes ?? 15);

    const batteryLevel = readNumericState(hass, cfg.battery_entity);
    const clampedBattery =
      batteryLevel !== null ? Math.max(0, Math.min(100, Math.round(batteryLevel))) : null;
    const rangeNumeric = readNumericState(hass, cfg.range_entity);
    const rangeUnit = hass?.states?.[cfg.range_entity]?.attributes?.unit_of_measurement || "km";
    const rangeText = rangeNumeric !== null ? `${Math.round(rangeNumeric)} ${rangeUnit}` : "";

    const chargeLimitEntity =
      cfg.charge_limit_entity && hass?.states?.[cfg.charge_limit_entity]
        ? cfg.charge_limit_entity
        : null;
    const chargeLimitRawState = chargeLimitEntity ? hass.states[chargeLimitEntity]?.state : null;
    const chargeLimitNumeric = readNumericState(hass, chargeLimitEntity);
    const chargeLimit =
      chargeLimitNumeric !== null
        ? Math.max(0, Math.min(100, Math.round(chargeLimitNumeric)))
        : null;
    const chargeLimitDisplay =
      chargeLimit !== null
        ? `${chargeLimit}%`
        : chargeLimitRawState && !["unknown", "unavailable", ""].includes(String(chargeLimitRawState))
          ? String(chargeLimitRawState)
          : "";

    const chargeLimitMinEntity =
      cfg.charge_limit_min_entity && hass?.states?.[cfg.charge_limit_min_entity]
        ? cfg.charge_limit_min_entity
        : null;
    const chargeLimitMinNumeric = readNumericState(hass, chargeLimitMinEntity);
    const chargeLimitMin =
      chargeLimitMinNumeric !== null
        ? Math.max(0, Math.min(100, Math.round(chargeLimitMinNumeric)))
        : null;

    const { isCharging, isPluggedIn, plugStatus } = resolveVehiclePlugAndChargeState(hass, {
      plugEntityId: cfg.plug_entity,
      chargingEntityId: cfg.charging_entity,
    });
    const isKnownUnplugged = plugStatus === "unplugged" && !isCharging;

    const chargePower = readNumericState(hass, cfg.charge_power_entity);
    const chargePowerUnit =
      hass?.states?.[cfg.charge_power_entity]?.attributes?.unit_of_measurement || "kW";
    const chargeTimeMinutes = readNumericState(hass, cfg.charge_time_entity);
    const chargeEtaText =
      isCharging && chargeTimeMinutes !== null && chargeTimeMinutes > 0
        ? formatDurationMinutes(chargeTimeMinutes, language)
        : "";

    const locationRaw = cfg.location_entity ? hass?.states?.[cfg.location_entity]?.state : null;
    let locationText = "";
    if (locationRaw && locationRaw !== "unknown" && locationRaw !== "unavailable") {
      if (locationRaw === "home") {
        locationText = translate("status.home", language);
      } else if (locationRaw === "not_home") {
        locationText = translate("status.away", language);
      } else {
        locationText = locationRaw;
      }
    }

    const lockState = cfg.lock_entity ? hass?.states?.[cfg.lock_entity]?.state : null;
    const isUnlocked = lockState === "unlocked";
    const isLocked = lockState === "locked";

    const climateStateObj = cfg.climate_entity ? hass?.states?.[cfg.climate_entity] : null;
    const climateState = climateStateObj?.state || null;
    const isClimateOn = Boolean(
      climateState && !["off", "unavailable", "unknown"].includes(climateState)
    );
    const hvacStateObj = cfg.hvac_entity ? hass?.states?.[cfg.hvac_entity] : null;
    const preheatButtonStateObj = cfg.preheat_button_entity
      ? hass?.states?.[cfg.preheat_button_entity]
      : null;
    const preheatCapabilities = resolveVehiclePreheatCapabilities(hass, {
      deviceId: cfg.device_id || null,
      climateEntityId: cfg.climate_entity || null,
      preheatButtonEntityId: cfg.preheat_button_entity || null,
      hvacEntityId: cfg.hvac_entity || null,
    });
    const vehiclePreheatKey =
      preheatCapabilities.deviceId ||
      cfg.climate_entity ||
      cfg.preheat_button_entity ||
      cfg.hvac_entity ||
      vehicleName;
    const isPreheatCooldownActive = isVehiclePreheatActive({
      hvacStateObj,
      preheatButtonStateObj,
      lastTriggeredMs: getVehiclePreheatTriggeredMs(vehiclePreheatKey),
      cooldownMinutes,
    });

    const statusBinaryState = cfg.status_entity ? hass?.states?.[cfg.status_entity]?.state : null;
    const isVehicleAsleep = statusBinaryState === "off";

    const insideTemp = readNumericState(hass, cfg.inside_temp_entity);
    const insideTempUnit =
      hass?.states?.[cfg.inside_temp_entity]?.attributes?.unit_of_measurement || "°C";
    const insideTempText =
      insideTemp !== null ? `${Number(insideTemp.toFixed(1))} ${insideTempUnit}` : "";

    const outsideTemp = readNumericState(hass, cfg.outside_temp_entity);
    const outsideTempUnit =
      hass?.states?.[cfg.outside_temp_entity]?.attributes?.unit_of_measurement || "°C";
    const outsideTempText =
      outsideTemp !== null ? `${Number(outsideTemp.toFixed(1))} ${outsideTempUnit}` : "";

    const mileageNumeric = readNumericState(hass, cfg.mileage_entity);
    const mileageUnit =
      hass?.states?.[cfg.mileage_entity]?.attributes?.unit_of_measurement || "km";
    const mileageText =
      mileageNumeric !== null
        ? `${Math.round(mileageNumeric).toLocaleString(language === "da" ? "da-DK" : "en-US")} ${mileageUnit}`
        : "";

    const detailChips = [];
    if (cfg.show_details) {
      if (insideTempText) {
        detailChips.push({
          icon: "mdi:thermometer",
          text: translate("status.inside", language, { temp: insideTempText }),
          tone: "neutral",
          entityId: cfg.inside_temp_entity,
        });
      }
      if (outsideTempText) {
        detailChips.push({
          icon: "mdi:weather-partly-cloudy",
          text: translate("status.outside", language, { temp: outsideTempText }),
          tone: "neutral",
          entityId: cfg.outside_temp_entity,
        });
      }
      if (mileageText) {
        detailChips.push({
          icon: "mdi:counter",
          text: mileageText,
          tone: "neutral",
          entityId: cfg.mileage_entity,
        });
      }
      const doorWindowIds = Array.isArray(cfg.doors_windows_entities)
        ? cfg.doors_windows_entities.filter((id) => Boolean(hass?.states?.[id]))
        : [];
      if (doorWindowIds.length > 0) {
        const openIds = doorWindowIds.filter((id) => hass.states[id]?.state === "on");
        detailChips.push({
          icon: openIds.length > 0 ? "mdi:car-door-lock-open" : "mdi:car-door-lock",
          text:
            openIds.length > 0
              ? translate("status.open_count", language, { count: openIds.length })
              : translate("status.all_closed", language),
          tone: openIds.length > 0 ? "red" : "green",
          entityId: openIds[0] || doorWindowIds[0],
        });
      }
    }

    const chargeSwitchState = cfg.charge_switch_entity
      ? hass?.states?.[cfg.charge_switch_entity]?.state
      : null;
    const trunkState = cfg.trunk_entity ? hass?.states?.[cfg.trunk_entity]?.state : null;
    const isTrunkOpen = trunkState === "open" || trunkState === "opening";
    const frunkState = cfg.frunk_entity ? hass?.states?.[cfg.frunk_entity]?.state : null;
    const isFrunkOpen = frunkState === "open" || frunkState === "opening";
    const defrostState = cfg.defrost_entity ? hass?.states?.[cfg.defrost_entity]?.state : null;
    const isDefrostOn = defrostState === "on";

    // Dynamic battery color: red <= 20%, amber <= 45%, green > 45% (or green when charging).
    let batteryColor = "var(--primary-color, #03a9f4)";
    let batteryAccentBg = "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";
    if (isCharging) {
      batteryColor = "var(--green-color, var(--success-color, #4caf50))";
      batteryAccentBg = "rgba(var(--rgb-green-color, 76, 175, 80), 0.16)";
    } else if (clampedBattery !== null) {
      if (clampedBattery <= 20) {
        batteryColor = "var(--red-color, var(--error-color, #f44336))";
        batteryAccentBg = "rgba(var(--rgb-red-color, 244, 67, 54), 0.16)";
      } else if (clampedBattery <= 45) {
        batteryColor = "var(--orange-color, var(--warning-color, #ff9800))";
        batteryAccentBg = "rgba(var(--rgb-orange-color, 255, 152, 0), 0.16)";
      } else {
        batteryColor = "var(--green-color, var(--success-color, #4caf50))";
        batteryAccentBg = "rgba(var(--rgb-green-color, 76, 175, 80), 0.16)";
      }
    }

    // Build up to 4 dynamic, capability-aware quick-action buttons.
    const actions = [];
    if (cfg.lock_entity && hass?.states?.[cfg.lock_entity]) {
      actions.push({
        id: "lock",
        entityId: cfg.lock_entity,
        label: isUnlocked ? translate("action.lock", language) : translate("action.unlock", language),
        icon: isUnlocked ? "mdi:lock-open-variant-outline" : "mdi:lock-outline",
        active: isUnlocked,
        tone: isUnlocked ? "orange" : "neutral",
        run: () => {
          if (!isUnlocked) {
            dispatchNativeHassAction(this, {
              action: "perform-action",
              perform_action: "lock.unlock",
              target: { entity_id: cfg.lock_entity },
              confirmation: { text: translate("confirm.unlock", language, { name: vehicleName }) },
            });
            return;
          }
          Promise.resolve(
            this._hass?.callService("lock", "lock", { entity_id: cfg.lock_entity })
          ).catch(() => {
            showHassToast(
              this,
              translate("toast.action_failed", language, { name: vehicleName }),
              3500
            );
          });
        },
      });
    }

    if (cfg.climate_entity && hass?.states?.[cfg.climate_entity]) {
      actions.push({
        id: "climate",
        entityId: cfg.climate_entity,
        label: translate("action.climate", language),
        icon: isClimateOn ? "mdi:fan" : "mdi:air-conditioner",
        active: isClimateOn,
        tone: "blue",
        run: () => {
          if (!isClimateOn) {
            openVehiclePreheatDialog({
              hostElement: this,
              hass: this._hass,
              vehicleName,
              vehicleKey: vehiclePreheatKey,
              capabilities: preheatCapabilities,
              language,
              onStarted: () => this._evaluateAndRender(true),
            });
            return;
          }
          Promise.resolve(
            this._hass?.callService("climate", "turn_off", { entity_id: cfg.climate_entity })
          ).catch(() => {
            showHassToast(
              this,
              translate("toast.action_failed", language, { name: vehicleName }),
              3500
            );
          });
        },
      });
    } else if (preheatCapabilities.canPreheat) {
      actions.push({
        id: "preheat",
        entityId: cfg.hvac_entity || cfg.preheat_button_entity || "",
        label: isPreheatCooldownActive
          ? translate("action.preheating", language)
          : translate("action.preheat", language),
        icon: isPreheatCooldownActive ? "mdi:fan" : "mdi:air-conditioner",
        active: isPreheatCooldownActive,
        tone: "blue",
        run: () => {
          if (isPreheatCooldownActive) {
            showHassToast(
              this,
              translate("toast.preheat_already_active", language, { name: vehicleName }),
              3000
            );
            return;
          }
          openVehiclePreheatDialog({
            hostElement: this,
            hass: this._hass,
            vehicleName,
            vehicleKey: vehiclePreheatKey,
            capabilities: preheatCapabilities,
            language,
            onStarted: () => this._evaluateAndRender(true),
          });
        },
      });
    }

    // Dynamically hide Charge control when the vehicle is reliably known to be unplugged.
    if (!isKnownUnplugged) {
      if (cfg.charge_switch_entity && hass?.states?.[cfg.charge_switch_entity]) {
        const isChargeSwitchOn = chargeSwitchState === "on" || isCharging;
        actions.push({
          id: "charge",
          entityId: cfg.charge_switch_entity,
          label: isChargeSwitchOn
            ? translate("action.stop_charge", language)
            : translate("action.charge", language),
          icon: isChargeSwitchOn ? "mdi:ev-station" : "mdi:lightning-bolt-outline",
          active: isChargeSwitchOn,
          tone: "green",
          run: () => {
            Promise.resolve(
              this._hass?.callService("switch", isChargeSwitchOn ? "turn_off" : "turn_on", {
                entity_id: cfg.charge_switch_entity,
              })
            ).catch(() => {
              showHassToast(
                this,
                translate("toast.action_failed", language, { name: vehicleName }),
                3500
              );
            });
          },
        });
      } else if (
        isCharging &&
        cfg.charge_stop_button_entity &&
        hass?.states?.[cfg.charge_stop_button_entity]
      ) {
        actions.push({
          id: "charge_stop_btn",
          entityId: cfg.charging_entity || cfg.charge_stop_button_entity,
          label: translate("action.stop_charge", language),
          icon: "mdi:ev-station",
          active: true,
          tone: "green",
          run: () => {
            Promise.resolve(
              this._hass?.callService("button", "press", {
                entity_id: cfg.charge_stop_button_entity,
              })
            )
              .then(() => {
                showHassToast(
                  this,
                  translate("toast.charge_stop_sent", language, { name: vehicleName }),
                  3500
                );
              })
              .catch(() => {
                showHassToast(
                  this,
                  translate("toast.action_failed", language, { name: vehicleName }),
                  3500
                );
              });
          },
        });
      } else if (cfg.charge_button_entity && hass?.states?.[cfg.charge_button_entity]) {
        actions.push({
          id: "charge_btn",
          entityId: cfg.charging_entity || cfg.charge_button_entity,
          label: translate("action.charge", language),
          icon: "mdi:lightning-bolt-outline",
          active: isCharging,
          tone: "green",
          run: () => {
            Promise.resolve(
              this._hass?.callService("button", "press", { entity_id: cfg.charge_button_entity })
            )
              .then(() => {
                showHassToast(
                  this,
                  translate("toast.charge_sent", language, { name: vehicleName }),
                  3500
                );
              })
              .catch(() => {
                showHassToast(
                  this,
                  translate("toast.action_failed", language, { name: vehicleName }),
                  3500
                );
              });
          },
        });
      }
    }

    // Surface Wake dynamically when the vehicle reports asleep via status_entity.
    const shouldShowWakePriority = Boolean(
      cfg.wake_button_entity && hass?.states?.[cfg.wake_button_entity] && isVehicleAsleep
    );
    const pushWakeAction = () => {
      actions.push({
        id: "wake",
        entityId: cfg.wake_button_entity,
        label: translate("action.wake", language),
        icon: "mdi:power-standby",
        active: false,
        tone: "primary",
        run: () => {
          Promise.resolve(
            this._hass?.callService("button", "press", { entity_id: cfg.wake_button_entity })
          )
            .then(() => {
              showHassToast(
                this,
                translate("toast.wake_sent", language, { name: vehicleName }),
                3000
              );
            })
            .catch(() => {
              showHassToast(
                this,
                translate("toast.action_failed", language, { name: vehicleName }),
                3500
              );
            });
        },
      });
    };

    if (actions.length < 4 && shouldShowWakePriority) {
      pushWakeAction();
    }

    if (actions.length < 4 && cfg.trunk_entity && hass?.states?.[cfg.trunk_entity]) {
      actions.push({
        id: "trunk",
        entityId: cfg.trunk_entity,
        label: translate("action.trunk", language),
        icon: "mdi:car-back",
        active: isTrunkOpen,
        tone: "primary",
        run: () => {
          dispatchNativeHassAction(this, {
            action: "perform-action",
            perform_action: isTrunkOpen ? "cover.close_cover" : "cover.open_cover",
            target: { entity_id: cfg.trunk_entity },
            confirmation: {
              text: translate(isTrunkOpen ? "confirm.trunk_close" : "confirm.trunk_open", language, {
                name: vehicleName,
              }),
            },
          });
        },
      });
    }

    if (actions.length < 4 && cfg.defrost_entity && hass?.states?.[cfg.defrost_entity]) {
      actions.push({
        id: "defrost",
        entityId: cfg.defrost_entity,
        label: translate("action.defrost", language),
        icon: "mdi:car-defrost-front",
        active: isDefrostOn,
        tone: "blue",
        run: () => {
          Promise.resolve(
            this._hass?.callService("switch", isDefrostOn ? "turn_off" : "turn_on", {
              entity_id: cfg.defrost_entity,
            })
          ).catch(() => {
            showHassToast(
              this,
              translate("toast.action_failed", language, { name: vehicleName }),
              3500
            );
          });
        },
      });
    }

    if (actions.length < 4 && cfg.frunk_entity && hass?.states?.[cfg.frunk_entity]) {
      actions.push({
        id: "frunk",
        entityId: cfg.frunk_entity,
        label: translate("action.frunk", language),
        icon: "mdi:car-outline",
        active: isFrunkOpen,
        tone: "primary",
        run: () => {
          dispatchNativeHassAction(this, {
            action: "perform-action",
            perform_action: isFrunkOpen ? "cover.close_cover" : "cover.open_cover",
            target: { entity_id: cfg.frunk_entity },
            confirmation: {
              text: translate(isFrunkOpen ? "confirm.frunk_close" : "confirm.frunk_open", language, {
                name: vehicleName,
              }),
            },
          });
        },
      });
    }

    // Only fall back to Wake when no status_entity is available to determine awake/asleep state.
    if (
      actions.length < 4 &&
      !shouldShowWakePriority &&
      !cfg.status_entity &&
      cfg.wake_button_entity &&
      hass?.states?.[cfg.wake_button_entity]
    ) {
      pushWakeAction();
    }

    const subtitleParts = [];
    if (locationText) {
      subtitleParts.push(locationText);
    }
    if (isCharging) {
      const powerText =
        chargePower !== null && chargePower > 0
          ? ` ${Number(chargePower.toFixed(1))} ${chargePowerUnit}`
          : "";
      subtitleParts.push(`${translate("status.charging", language)}${powerText}`);
    } else if (isPluggedIn) {
      subtitleParts.push(translate("status.plugged_in", language));
    } else if (plugStatus === "unplugged") {
      subtitleParts.push(translate("status.unplugged", language));
    }

    // Build compact interactive charge limit pills (always visible even during charging!).
    const limitPills = [];
    if (chargeLimitMinEntity && chargeLimitMin !== null) {
      limitPills.push({
        kind: "min",
        icon: "mdi:battery-arrow-down-outline",
        entityId: chargeLimitMinEntity,
        label: `${chargeLimitMin}%`,
        title: translate("status.min_limit", language, { percent: chargeLimitMin }),
        currentValue: chargeLimitMin,
        minBound: null,
        maxBound: chargeLimit,
      });
    }
    if (chargeLimitEntity && chargeLimitDisplay) {
      limitPills.push({
        kind: "max",
        icon: "mdi:target",
        entityId: chargeLimitEntity,
        label: chargeLimit !== null ? `${chargeLimit}%` : chargeLimitDisplay,
        title:
          chargeLimit !== null
            ? translate("status.limit", language, { percent: chargeLimit })
            : chargeLimitDisplay,
        currentValue: chargeLimit,
        minBound: chargeLimitMin,
        maxBound: null,
      });
    }

    let etaText = "";
    const isAway =
      cfg.location_entity &&
      hass?.states?.[cfg.location_entity] &&
      hass.states[cfg.location_entity].state !== "home";
    if (isAway && cfg.time_to_arrival_entity && hass?.states?.[cfg.time_to_arrival_entity]) {
      const rawEta = hass.states[cfg.time_to_arrival_entity].state;
      if (rawEta && !["unknown", "unavailable", "none", ""].includes(String(rawEta).toLowerCase())) {
        const etaDate = new Date(rawEta);
        const etaMs = etaDate.getTime();
        const nowMs = Date.now();
        if (!Number.isNaN(etaMs) && etaMs > nowMs && etaMs - nowMs <= 6 * 60 * 60 * 1000) {
          const etaClock = `${String(etaDate.getHours()).padStart(2, "0")}:${String(
            etaDate.getMinutes()
          ).padStart(2, "0")}`;
          let distText = "";
          if (cfg.distance_to_arrival_entity && hass?.states?.[cfg.distance_to_arrival_entity]) {
            const distVal = Number(hass.states[cfg.distance_to_arrival_entity].state);
            const distUnit =
              hass.states[cfg.distance_to_arrival_entity].attributes?.unit_of_measurement || "km";
            if (!Number.isNaN(distVal) && distVal > 0) {
              distText = `${Math.round(distVal)} ${distUnit}`;
            }
          }
          etaText = distText
            ? translate("status.eta_distance", language, { time: etaClock, distance: distText })
            : translate("status.eta", language, { time: etaClock });
        }
      }
    }

    return {
      language,
      name: vehicleName,
      icon: cfg.icon || "mdi:car-electric",
      navigationPath: cfg.navigation_path || "",
      subtitle: subtitleParts.join(" · "),
      subtitleEntity: cfg.location_entity || cfg.plug_entity || null,
      etaText,
      etaEntity: cfg.time_to_arrival_entity || null,
      clampedBattery,
      batteryEntity: cfg.battery_entity || null,
      rangeText,
      rangeEntity: cfg.range_entity || null,
      chargeLimit,
      chargeLimitMin,
      chargeEtaText,
      chargeEtaEntity: cfg.charge_time_entity || null,
      limitPills,
      isCharging,
      chargingEntity: cfg.charging_entity || cfg.charge_power_entity || null,
      isLocked,
      isUnlocked,
      lockEntity: cfg.lock_entity || null,
      batteryColor,
      batteryAccentBg,
      detailChips,
      actions: actions.slice(0, 4),
    };
  }

  _computeSignature(precomputedSnap = null) {
    const snap = precomputedSnap || this._collectSnapshot();
    const actionSig = snap.actions
      .map((a) => `${a.id}:${a.label}:${a.icon}:${a.tone}:${a.active ? 1 : 0}`)
      .join(",");
    const detailSig = snap.detailChips.map((c) => `${c.text}:${c.tone}`).join(",");
    const limitSig = snap.limitPills.map((p) => `${p.kind}:${p.label}`).join(",");
    return [
      snap.language,
      snap.name,
      snap.icon,
      snap.navigationPath,
      snap.subtitle,
      snap.etaText,
      snap.clampedBattery,
      snap.batteryColor,
      snap.rangeText,
      snap.chargeLimitMin,
      snap.chargeLimit,
      snap.chargeEtaText,
      limitSig,
      snap.isCharging ? 1 : 0,
      snap.isLocked ? 1 : 0,
      snap.isUnlocked ? 1 : 0,
      detailSig,
      actionSig,
    ].join("|");
  }

  _ensureShell() {
    if (this._shellMounted || !this.shadowRoot) {
      return;
    }
    this._shellMounted = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
        }
        ha-card {
          position: relative;
          overflow: hidden;
          padding: 14px;
          box-sizing: border-box;
        }
        .vehicle-card-body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        .vehicle-main-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        ha-card.is-clickable {
          cursor: pointer;
        }
        ha-card:not(.is-clickable) > ha-ripple {
          display: none;
        }
        ${getNativeRippleSurfaceCss("ha-card.is-clickable", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        ha-card.is-clickable:has(button:hover, [data-more-info]:hover) > ha-ripple {
          opacity: 0;
        }
        .header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 0;
          border-radius: 10px;
        }
        .header-row.clickable {
          position: relative;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        ${getChevronHoverCss("ha-card.is-clickable", ".chevron")}
        .header-row:focus-visible,
        .status-pill:focus-visible,
        .detail-chip:focus-visible,
        .limit-pill:focus-visible,
        .action-btn:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .identity {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .vehicle-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background-color 220ms ease, color 220ms ease;
        }
        .vehicle-badge ha-icon {
          --mdc-icon-size: 22px;
        }
        .title-stack {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .vehicle-name {
          font-size: 16px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vehicle-subtitle {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tappable-metric {
          cursor: pointer;
          border-radius: 6px;
          transition: opacity 120ms ease;
        }
        .tappable-metric:hover {
          opacity: 0.8;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .status-pill {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 24px;
          padding: 0 9px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          --mj-ripple-color: currentColor;
          transition: transform 90ms ease, opacity 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .status-pill:active {
          transform: scale(0.96);
        }
        ${getNativeRippleSurfaceCss(".status-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .status-pill ha-icon {
          --mdc-icon-size: 13px;
        }
        .status-pill.green {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.18);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .status-pill.info {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          color: var(--info-color, #03a9f4);
        }
        .status-pill.orange {
          background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.18);
          color: var(--orange-color, var(--warning-color, #ff9800));
        }
        .status-pill.neutral {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .chevron {
          --mdc-icon-size: 20px;
          color: var(--secondary-text-color);
        }

        .battery-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .battery-block.clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .battery-metrics {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 6px 10px;
        }
        .battery-primary {
          display: flex;
          align-items: baseline;
          gap: 8px;
          min-width: 0;
        }
        .battery-pct {
          font-size: 24px;
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.02em;
          font-variant-numeric: tabular-nums;
          color: var(--primary-text-color);
        }
        .battery-range {
          font-size: 14px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          color: var(--secondary-text-color);
        }
        .battery-meta-group {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 6px;
        }
        .battery-eta {
          font-size: 12px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          color: var(--green-color, var(--success-color, #4caf50));
          white-space: nowrap;
        }
        .limit-pill {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 3px;
          height: 24px;
          padding: 0 7px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          --mdc-icon-size: 13px;
          cursor: pointer;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".limit-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .limit-pill:active {
          transform: scale(0.96);
        }
        .limit-pill.is-open {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
        }
        .limit-pill ha-icon {
          --mdc-icon-size: 13px;
          opacity: 0.78;
        }
        .limit-pill .limit-chevron {
          transition: transform 150ms ease;
        }
        .limit-pill.is-open .limit-chevron {
          transform: rotate(180deg);
          opacity: 1;
        }
        .battery-track {
          position: relative;
          height: 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          overflow: visible;
        }
        .battery-fill {
          position: relative;
          overflow: hidden;
          height: 100%;
          border-radius: 999px;
          transition: width 260ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)), background-color 260ms ease;
        }
        .battery-fill.is-charging::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 42%;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.36) 50%,
            transparent 100%
          );
          animation: mjChargingShimmer 2.6s ease-in-out infinite;
          pointer-events: none;
        }
        .limit-tick {
          position: absolute;
          top: -2px;
          bottom: -2px;
          width: 2px;
          border-radius: 2px;
          background: var(--primary-text-color);
          opacity: 0.72;
          transform: translateX(-50%);
          transition: left 220ms ease;
        }
        .limit-tick-min {
          background: var(--orange-color, var(--warning-color, #ff9800));
          opacity: 0.85;
        }

        .detail-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .detail-chip {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 28px;
          padding: 0 10px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          cursor: pointer;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".detail-chip", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .detail-chip:active {
          transform: scale(0.96);
        }
        .detail-chip ha-icon {
          --mdc-icon-size: 14px;
        }
        .detail-chip.tone-green {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.14);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .detail-chip.tone-red {
          background: rgba(var(--rgb-red-color, 244, 67, 54), 0.16);
          color: var(--red-color, var(--error-color, #f44336));
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(var(--action-count, 1), minmax(0, 1fr));
          gap: 8px;
        }
        @container (min-width: 600px) {
          .vehicle-card-body.has-actions {
            display: grid;
            grid-template-columns: minmax(0, 1.45fr) minmax(200px, 0.95fr);
            gap: 14px 20px;
            align-items: center;
          }
          .vehicle-card-body.has-actions #vehicle-actions-slot {
            padding-left: 20px;
            border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          }
          .vehicle-card-body.has-actions .actions-grid[data-action-count="3"],
          .vehicle-card-body.has-actions .actions-grid[data-action-count="4"] {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .vehicle-card-body.has-actions .actions-grid[data-action-count="3"] .action-btn:last-child {
            grid-column: 1 / -1;
          }
          .vehicle-card-body.has-actions .actions-grid[data-action-count="1"] .action-btn,
          .vehicle-card-body.has-actions .actions-grid[data-action-count="2"] .action-btn {
            height: 52px;
          }
        }
        .action-btn {
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: var(--control-button-border-radius, var(--ha-border-radius-md, 10px));
          height: 44px;
          padding: 0 8px;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          min-width: 0;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .action-btn ha-icon {
          --mdc-icon-size: 18px;
        }
        .action-btn span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        ${getNativeRippleSurfaceCss(".action-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .action-btn:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .action-btn.is-sending {
          --mj-pulse-rgb: var(--rgb-primary-color, 3, 169, 244);
          animation: mjCommandPulse 900ms var(--mj-ease-standard, ease-out) 2;
        }
        .action-btn.is-sending ha-icon {
          animation: mjDotEnter 220ms var(--mj-ease-decelerate, ease-out);
        }
        .action-btn.tone-orange.active {
          background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.18);
          color: var(--orange-color, var(--warning-color, #ff9800));
        }
        .action-btn.tone-blue.active {
          background: rgba(var(--rgb-blue-color, 33, 150, 243), 0.18);
          color: var(--blue-color, var(--info-color, #2196f3));
        }
        .action-btn.tone-green.active {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.18);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .action-btn.tone-primary.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          color: var(--primary-color, #03a9f4);
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getReducedMotionCss()}
      </style>
      <ha-card id="vehicle-card-surface">
        <ha-ripple></ha-ripple>
        <div class="vehicle-card-body" id="vehicle-card-body">
          <div class="vehicle-main-col">
            <div id="vehicle-header-slot"></div>
            <div id="vehicle-battery-slot">
              <div class="battery-block" id="vehicle-battery-block">
                <div class="battery-metrics" id="vehicle-battery-metrics"></div>
                <div class="battery-track" id="vehicle-battery-track">
                  <div class="battery-fill" id="vehicle-battery-fill"></div>
                  <div class="limit-tick limit-tick-min" id="vehicle-limit-tick-min" style="display:none;"></div>
                  <div class="limit-tick" id="vehicle-limit-tick-max" style="display:none;"></div>
                </div>
              </div>
            </div>
            <div id="vehicle-details-slot"></div>
          </div>
          <div id="vehicle-actions-slot"></div>
        </div>
      </ha-card>
    `;
  }

  _render(precomputedSnap = null) {
    if (!this.shadowRoot) {
      return;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    this._ensureShell();

    const snap = precomputedSnap || this._collectSnapshot();
    const isDetailView = !snap.navigationPath;
    const cardSurface = this.shadowRoot.getElementById("vehicle-card-surface");
    if (cardSurface) {
      cardSurface.classList.toggle("is-clickable", Boolean(snap.navigationPath));
      if (snap.navigationPath) {
        cardSurface.style.setProperty("--mj-ripple-color", snap.batteryColor || "var(--primary-text-color)");
      } else {
        cardSurface.style.removeProperty("--mj-ripple-color");
      }
    }

    // Prioritize safety alert (Unlocked) above Charging so an unlocked charging car is never hidden.
    let statusPillHtml = "";
    if (snap.etaText) {
      statusPillHtml = `<button type="button" class="status-pill info" data-more-info="${escapeHtml(snap.etaEntity || "")}" aria-label="${escapeHtml(snap.etaText)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:navigation-variant"></ha-icon><span>${escapeHtml(snap.etaText)}</span></button>`;
    } else if (snap.isUnlocked) {
      statusPillHtml = `<button type="button" class="status-pill orange" data-more-info="${escapeHtml(snap.lockEntity || "")}" aria-label="${escapeHtml(translate("status.unlocked", snap.language))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:lock-open-variant"></ha-icon><span>${escapeHtml(translate("status.unlocked", snap.language))}</span></button>`;
    } else if (snap.isCharging) {
      statusPillHtml = `<button type="button" class="status-pill green" data-more-info="${escapeHtml(snap.chargingEntity || "")}" aria-label="${escapeHtml(translate("status.charging", snap.language))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:lightning-bolt"></ha-icon><span>${escapeHtml(translate("status.charging", snap.language))}</span></button>`;
    } else if (snap.isLocked) {
      statusPillHtml = `<button type="button" class="status-pill neutral" data-more-info="${escapeHtml(snap.lockEntity || "")}" aria-label="${escapeHtml(translate("status.locked", snap.language))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:lock"></ha-icon><span>${escapeHtml(translate("status.locked", snap.language))}</span></button>`;
    }

    const chevronHtml = snap.navigationPath
      ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>`
      : "";

    const headerSlot = this.shadowRoot.getElementById("vehicle-header-slot");
    if (headerSlot) {
      headerSlot.innerHTML = `
        <div
          class="header-row ${snap.navigationPath ? "clickable" : ""}"
          id="vehicle-header"
          ${snap.navigationPath ? 'role="button" tabindex="0"' : ""}
        >
          <div class="identity">
            <span class="vehicle-badge" style="background: ${snap.batteryAccentBg}; color: ${snap.batteryColor};">
              <ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${escapeHtml(snap.name)}</span>
              ${
                snap.subtitle
                  ? `<span class="vehicle-subtitle ${isDetailView && snap.subtitleEntity ? "tappable-metric" : ""}" ${isDetailView && snap.subtitleEntity ? `data-more-info="${escapeHtml(snap.subtitleEntity)}"` : ""}>${escapeHtml(snap.subtitle)}</span>`
                  : ""
              }
            </div>
          </div>
          <div class="header-right">
            ${statusPillHtml}
            ${chevronHtml}
          </div>
        </div>
      `;
    }

    const batterySlot = this.shadowRoot.getElementById("vehicle-battery-slot");
    const batteryBlock = this.shadowRoot.getElementById("vehicle-battery-block");
    const batteryMetrics = this.shadowRoot.getElementById("vehicle-battery-metrics");
    const batteryTrack = this.shadowRoot.getElementById("vehicle-battery-track");
    const batteryFill = this.shadowRoot.getElementById("vehicle-battery-fill");
    const minTick = this.shadowRoot.getElementById("vehicle-limit-tick-min");
    const maxTick = this.shadowRoot.getElementById("vehicle-limit-tick-max");

    const hasBatterySection = snap.clampedBattery !== null || Boolean(snap.rangeText);
    if (batterySlot) {
      batterySlot.style.display = hasBatterySection ? "" : "none";
    }
    if (hasBatterySection && batteryBlock && batteryMetrics && batteryTrack && batteryFill) {
      batteryBlock.classList.toggle("clickable", Boolean(snap.navigationPath));
      const limitPillsHtml = snap.limitPills
        .map(
          (pill, idx) => `
            <button
              type="button"
              class="limit-pill ${this._openLimitEntityId === pill.entityId ? "is-open" : ""}"
              data-limit-index="${idx}"
              data-limit-entity="${escapeHtml(pill.entityId)}"
              title="${escapeHtml(pill.title || pill.label)}"
              aria-label="${escapeHtml(pill.title || pill.label)}"
              aria-haspopup="dialog"
              aria-expanded="${this._openLimitEntityId === pill.entityId ? "true" : "false"}"
            >
              <ha-ripple></ha-ripple>
              ${pill.icon ? `<ha-icon class="limit-pill-icon" icon="${escapeHtml(pill.icon)}"></ha-icon>` : ""}
              <span>${escapeHtml(pill.label)}</span>
              <ha-icon class="limit-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
          `
        )
        .join("");

      const etaMetaHtml = snap.chargeEtaText
        ? `<span class="battery-eta ${isDetailView && snap.chargeEtaEntity ? "tappable-metric" : ""}" ${isDetailView && snap.chargeEtaEntity ? `data-more-info="${escapeHtml(snap.chargeEtaEntity)}"` : ""}>${escapeHtml(snap.chargeEtaText)}</span>`
        : "";

      batteryMetrics.innerHTML = `
        <div class="battery-primary">
          ${
            snap.clampedBattery !== null
              ? `<span class="battery-pct ${isDetailView && snap.batteryEntity ? "tappable-metric" : ""}" ${isDetailView && snap.batteryEntity ? `data-more-info="${escapeHtml(snap.batteryEntity)}"` : ""}>${snap.clampedBattery}%</span>`
              : ""
          }
          ${
            snap.rangeText
              ? `<span class="battery-range ${isDetailView && snap.rangeEntity ? "tappable-metric" : ""}" ${isDetailView && snap.rangeEntity ? `data-more-info="${escapeHtml(snap.rangeEntity)}"` : ""}>${escapeHtml(snap.rangeText)}</span>`
              : ""
          }
        </div>
        ${
          etaMetaHtml || limitPillsHtml
            ? `<div class="battery-meta-group">${etaMetaHtml}${limitPillsHtml}</div>`
            : ""
        }
      `;

      // Update persistent bar in-place so width & color animate smoothly!
      if (snap.clampedBattery !== null) {
        batteryTrack.style.display = "";
        batteryTrack.classList.toggle("tappable-metric", isDetailView && Boolean(snap.batteryEntity));
        if (isDetailView && snap.batteryEntity) {
          batteryTrack.setAttribute("data-more-info", snap.batteryEntity);
        } else {
          batteryTrack.removeAttribute("data-more-info");
        }
        batteryFill.style.width = `${snap.clampedBattery}%`;
        batteryFill.style.background = snap.batteryColor;
        batteryFill.classList.toggle("is-charging", Boolean(snap.isCharging));
        if (minTick) {
          if (snap.chargeLimitMin !== null) {
            minTick.style.display = "";
            minTick.style.left = `${snap.chargeLimitMin}%`;
          } else {
            minTick.style.display = "none";
          }
        }
        if (maxTick) {
          if (snap.chargeLimit !== null) {
            maxTick.style.display = "";
            maxTick.style.left = `${snap.chargeLimit}%`;
          } else {
            maxTick.style.display = "none";
          }
        }
      } else {
        batteryTrack.style.display = "none";
      }
    }

    const detailsSlot = this.shadowRoot.getElementById("vehicle-details-slot");
    if (detailsSlot) {
      detailsSlot.style.display = snap.detailChips.length > 0 ? "" : "none";
      detailsSlot.innerHTML =
        snap.detailChips.length > 0
          ? `
            <div class="detail-strip">
              ${snap.detailChips
                .map(
                  (chip) => `
                    <button
                      type="button"
                      class="detail-chip tone-${chip.tone}"
                      data-more-info="${escapeHtml(chip.entityId || "")}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${escapeHtml(chip.icon)}"></ha-icon>
                      <span>${escapeHtml(chip.text)}</span>
                    </button>
                  `
                )
                .join("")}
            </div>
          `
          : "";
    }

    const cardBody = this.shadowRoot.getElementById("vehicle-card-body");
    if (cardBody) {
      cardBody.classList.toggle("has-actions", snap.actions.length > 0);
    }

    const actionsSlot = this.shadowRoot.getElementById("vehicle-actions-slot");
    if (actionsSlot) {
      actionsSlot.style.display = snap.actions.length > 0 ? "" : "none";
      actionsSlot.innerHTML =
        snap.actions.length > 0
          ? `
            <div class="actions-grid" data-action-count="${snap.actions.length}" style="--action-count: ${snap.actions.length};">
              ${snap.actions
                .map(
                  (actionItem, idx) => `
                    <button
                      type="button"
                      class="action-btn tone-${actionItem.tone} ${actionItem.active ? "active" : ""}"
                      data-action-index="${idx}"
                      aria-label="${escapeHtml(actionItem.label)}"
                      aria-pressed="${actionItem.active ? "true" : "false"}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${escapeHtml(actionItem.icon)}"></ha-icon>
                      <span>${escapeHtml(actionItem.label)}</span>
                    </button>
                  `
                )
                .join("")}
            </div>
          `
          : "";
    }

    this._bindInteractions(snap);
  }

  _bindInteractions(snap) {
    // Bind direct more-info targets.
    this.shadowRoot.querySelectorAll("[data-more-info]").forEach((element) => {
      const targetEntityId = element.getAttribute("data-more-info");
      if (!targetEntityId) {
        return;
      }
      element.onclick = (clickEvent) => {
        clickEvent.stopPropagation();
        openMoreInfo(this, targetEntityId, { haptic: "light" });
      };
    });

    // Bind Top-Layer charge limit preset menu pills.
    this.shadowRoot.querySelectorAll(".limit-pill").forEach((pillElement) => {
      const idx = Number(pillElement.getAttribute("data-limit-index"));
      const pillSpec = snap.limitPills[idx];
      if (!pillSpec) {
        return;
      }
      pillElement.onclick = (clickEvent) => {
        clickEvent.stopPropagation();
        this._openChargeLimitMenu(pillElement, pillSpec.entityId, {
          currentValue: pillSpec.currentValue,
          minBound: pillSpec.minBound,
          maxBound: pillSpec.maxBound,
        });
      };
    });

    const cardSurface = this.shadowRoot.getElementById("vehicle-card-surface");
    const headerEl = this.shadowRoot.getElementById("vehicle-header");
    const batteryEl = this.shadowRoot.getElementById("vehicle-battery-block");
    if (snap.navigationPath) {
      const openVehicle = () => {
        navigateToDashboardPath(snap.navigationPath, { haptic: "light" });
      };
      if (cardSurface) {
        cardSurface.onclick = (clickEvent) => {
          if (clickEvent.target?.closest?.("button, [data-more-info]")) {
            return;
          }
          openVehicle();
        };
      }
      if (headerEl) {
        headerEl.onclick = null;
        headerEl.onkeydown = (keyEvent) => {
          if (keyEvent.target?.closest?.("button")) {
            return;
          }
          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
            keyEvent.preventDefault();
            openVehicle();
          }
        };
      }
      if (batteryEl) {
        batteryEl.onclick = null;
      }
    } else {
      if (cardSurface) {
        cardSurface.onclick = null;
      }
      if (batteryEl) {
        batteryEl.onclick = null;
      }
    }

    // Bind quick-action buttons with tap -> execute and hold (520ms) -> more-info.
    this.shadowRoot.querySelectorAll(".action-btn").forEach((btnElement) => {
      const idx = Number(btnElement.getAttribute("data-action-index"));
      const actionItem = snap.actions[idx];
      if (!actionItem) {
        return;
      }

      let holdTriggered = false;
      let edgeSwipeIgnored = false;
      let startX = 0;
      let startY = 0;
      const cancelHold = () => {
        if (this._holdTimerId !== null) {
          window.clearTimeout(this._holdTimerId);
          this._holdTimerId = null;
        }
      };

      btnElement.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !actionItem.entityId) {
          return;
        }
        if (
          event.pointerType === "touch" &&
          isTouchInViewportEdgeZone(
            event.clientX,
            window.innerWidth || 0,
            TOUCH_EDGE_SWIPE_GUARD_PX
          )
        ) {
          edgeSwipeIgnored = true;
          cancelHold();
          return;
        }
        edgeSwipeIgnored = false;
        holdTriggered = false;
        startX = event.clientX;
        startY = event.clientY;
        cancelHold();
        this._holdTimerId = window.setTimeout(() => {
          this._holdTimerId = null;
          holdTriggered = true;
          openMoreInfo(this, actionItem.entityId, { haptic: "medium" });
        }, 520);
      });
      btnElement.addEventListener("pointermove", (event) => {
        if (this._holdTimerId === null) {
          return;
        }
        if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) {
          cancelHold();
        }
      });
      btnElement.addEventListener("pointerup", cancelHold);
      btnElement.addEventListener("pointercancel", cancelHold);
      btnElement.addEventListener("pointerleave", cancelHold);
      btnElement.addEventListener("contextmenu", (event) => event.preventDefault());

      btnElement.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        if (edgeSwipeIgnored) {
          edgeSwipeIgnored = false;
          clickEvent.preventDefault();
          return;
        }
        if (holdTriggered) {
          holdTriggered = false;
          return;
        }
        if (typeof actionItem.run === "function") {
          triggerHaptic("light");
          btnElement.classList.remove("is-sending");
          void btnElement.offsetWidth;
          btnElement.classList.add("is-sending");
          window.setTimeout(() => {
            btnElement.classList?.remove("is-sending");
          }, 1600);
          actionItem.run();
        }
      });
    });
  }
}

if (!customElements.get("mj-vehicle-card")) {
  customElements.define("mj-vehicle-card", MjVehicleCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-vehicle-card")) {
  window.customCards.push({
    type: "mj-vehicle-card",
    name: "MJ Vehicle card",
    description:
      "Native-look vehicle card with battery bar, direct charge-limit presets, status badges, and dynamic quick controls.",
    preview: true,
  });
}
