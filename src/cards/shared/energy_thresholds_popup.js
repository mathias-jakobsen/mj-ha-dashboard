/**
 * First-party anchored Top-Layer popover for adjusting Energy Price thresholds
 * (`number.*` / `input_number.*`), matching the visual and interaction pattern of
 * `mj-vehicle-card`'s charge-limit popover and `openTopLayerDropdownMenu()`.
 *
 * - Anchors directly below (or above) the trigger button with no dimmed backdrop so the
 *   underlying electricity price chart and dotted threshold lines update live in view.
 * - Provides semantic-colored 36px axis-locked native sliders (with fractional step support)
 *   plus fine-step minus/plus buttons for each threshold.
 * - Supports clean toggle-on-trigger-tap (even across live card re-renders), 1-tap outside
 *   dismissal without swallowing clicks, Escape key, resize, and navigation cleanup.
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import {
  THEME_CSS_VARS,
  bindAxisLockedSlider,
  escapeHtml,
  triggerHaptic,
} from "./ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "popover.title": "Price thresholds",
    "thresholds.low": "Low threshold",
    "thresholds.medium": "Medium threshold",
    "thresholds.high": "High threshold",
    "action.decrease": "Decrease {label}",
    "action.increase": "Increase {label}",
  },
  da: {
    "popover.title": "Prisgrænser",
    "thresholds.low": "Lav grænse",
    "thresholds.medium": "Mellem grænse",
    "thresholds.high": "Høj grænse",
    "action.decrease": "Mindsk {label}",
    "action.increase": "Øg {label}",
  },
};

const TIER_VISUALS = {
  low: {
    accentVar: "var(--energy-tier-low, var(--success-color, #43a047))",
    accentRgbVar: "var(--rgb-green-color, 67, 160, 71)",
  },
  medium: {
    accentVar: "var(--energy-tier-medium, var(--warning-color, #ffa600))",
    accentRgbVar: "var(--rgb-orange-color, 255, 166, 0)",
  },
  high: {
    accentVar: "var(--energy-tier-high, var(--error-color, #db4437))",
    accentRgbVar: "var(--rgb-red-color, 219, 68, 55)",
  },
};

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function defaultFormatPrice(value, language = "en") {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "--";
  }
  try {
    return new Intl.NumberFormat(language === "da" ? "da-DK" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value));
  } catch {
    return Number(value).toFixed(2);
  }
}

function snapToStep(rawValue, minValue, maxValue, stepValue) {
  const clamped = Math.max(minValue, Math.min(maxValue, rawValue));
  const safeStep = Number.isFinite(stepValue) && stepValue > 0 ? stepValue : 0.1;
  const steps = Math.round((clamped - minValue) / safeStep);
  const snapped = minValue + steps * safeStep;
  return Math.max(minValue, Math.min(maxValue, Math.round(snapped * 1000) / 1000));
}

function computeSliderBounds(entityMin, entityMax, currentValue, highestActiveValue) {
  const safeMin = Number.isFinite(entityMin) ? entityMin : 0;
  const safeMax = Number.isFinite(entityMax) && entityMax > safeMin ? entityMax : safeMin + 10;
  if (safeMax - safeMin <= 15) {
    return { sliderMin: safeMin, sliderMax: safeMax };
  }
  const referencePeak = Math.max(
    Number.isFinite(currentValue) ? currentValue : safeMin,
    Number.isFinite(highestActiveValue) ? highestActiveValue : safeMin
  );
  const focusedSpan = Math.max(6, Math.ceil((referencePeak - safeMin) * 1.5));
  return {
    sliderMin: safeMin,
    sliderMax: Math.min(safeMax, safeMin + focusedSpan),
  };
}

function copyThemeVars(hostElement, targetElement) {
  try {
    const hostComputed = hostElement ? window.getComputedStyle(hostElement) : null;
    const haRoot = document.querySelector("home-assistant");
    const haComputed = haRoot ? window.getComputedStyle(haRoot) : null;
    const rootComputed = document.documentElement
      ? window.getComputedStyle(document.documentElement)
      : null;
    const extraVars = [
      "--energy-tier-low",
      "--energy-tier-medium",
      "--energy-tier-high",
      "--energy-tier-extreme",
    ];
    for (const cssVar of [...THEME_CSS_VARS, ...extraVars]) {
      const value =
        hostComputed?.getPropertyValue(cssVar)?.trim() ||
        haComputed?.getPropertyValue(cssVar)?.trim() ||
        rootComputed?.getPropertyValue(cssVar)?.trim() ||
        "";
      if (value) {
        targetElement.style.setProperty(cssVar, value);
      }
    }
  } catch {
    // Ignore computed style errors in non-browser environments.
  }
}

/**
 * Opens an anchored Top-Layer popover for adjusting energy price thresholds.
 * Returns `{ close(), syncHass(nextHass) }`.
 */
export function openEnergyThresholdsPopover({
  hostElement,
  triggerElement,
  hass,
  thresholds = [],
  unit = "",
  language = "en",
  formatPrice = null,
  onClose = null,
} = {}) {
  if (!triggerElement || !hass || !Array.isArray(thresholds) || thresholds.length === 0) {
    return null;
  }

  let currentHass = hass;
  let isClosed = false;
  let draggingEntityId = null;
  const liveValues = new Map();

  const formatDisplayPrice = (value) =>
    typeof formatPrice === "function"
      ? formatPrice(value, language, currentHass)
      : defaultFormatPrice(value, language);

  const collectSnapshots = () => {
    const rawItems = thresholds
      .map((entry) => {
        const stateObj = currentHass?.states?.[entry.entityId];
        if (!stateObj) {
          return null;
        }
        const rawMin = stateObj.attributes?.min !== undefined ? Number(stateObj.attributes.min) : 0;
        const rawMax = stateObj.attributes?.max !== undefined ? Number(stateObj.attributes.max) : 10;
        const rawStep = Number(stateObj.attributes?.step);
        const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep : 0.1;
        const stateNumeric = Number(stateObj.state);
        const liveOverride = liveValues.get(entry.entityId);
        const value = Number.isFinite(liveOverride)
          ? liveOverride
          : Number.isFinite(stateNumeric)
            ? stateNumeric
            : rawMin;
        const resolvedUnit = stateObj.attributes?.unit_of_measurement || unit;
        const tierKey = entry.tier || entry.key || "medium";
        const visuals = TIER_VISUALS[tierKey] || TIER_VISUALS.medium;
        return {
          key: entry.key || tierKey,
          tier: tierKey,
          entityId: entry.entityId,
          label: entry.label || translate(`thresholds.${tierKey}`, language),
          entityMin: rawMin,
          entityMax: rawMax,
          step,
          value,
          unit: resolvedUnit,
          accentVar: visuals.accentVar,
          accentRgbVar: visuals.accentRgbVar,
        };
      })
      .filter(Boolean);

    const highestActiveValue = rawItems.reduce(
      (peak, item) => (Number.isFinite(item.value) ? Math.max(peak, item.value) : peak),
      0
    );

    return rawItems.map((item) => {
      const { sliderMin, sliderMax } = computeSliderBounds(
        item.entityMin,
        item.entityMax,
        item.value,
        highestActiveValue
      );
      return {
        ...item,
        sliderMin,
        sliderMax,
      };
    });
  };

  const initialSnapshots = collectSnapshots();
  if (initialSnapshots.length === 0) {
    return null;
  }
  for (const item of initialSnapshots) {
    liveValues.set(item.entityId, item.value);
  }

  const popoverElement = document.createElement("div");
  const supportsPopoverApi = typeof popoverElement.showPopover === "function";
  if (supportsPopoverApi) {
    popoverElement.setAttribute("popover", "manual");
    popoverElement.style.cssText =
      "position:fixed;inset:auto;margin:0;padding:0;border:none;background:transparent;overflow:visible;z-index:9999;";
  } else {
    popoverElement.style.cssText =
      "position:fixed;inset:auto;margin:0;padding:0;border:none;background:transparent;overflow:visible;z-index:10000;";
  }
  copyThemeVars(hostElement, popoverElement);

  const popShadow = popoverElement.attachShadow({ mode: "open" });

  const triggerRect = triggerElement.getBoundingClientRect();
  const viewportWidth = Number(window.innerWidth) || 390;
  const viewportHeight = Number(window.innerHeight) || 800;
  const popWidth = Math.min(308, Math.max(248, Math.round(viewportWidth - 24)));
  const estimatedHeight = 46 + initialSnapshots.length * 76 + 16;
  const fitsBelow = triggerRect.bottom + 8 + estimatedHeight <= viewportHeight - 12;

  const rowsHtml = initialSnapshots
    .map((item) => {
      const formattedVal = `${formatDisplayPrice(item.value)} ${item.unit}`.trim();
      const sliderHtml = renderNativeSliderHtml({
        id: `etp-slider-${item.key}`,
        ariaLabel: item.label,
        min: item.sliderMin,
        max: item.sliderMax,
        value: item.value,
        isCompact: true,
      });
      return `
        <div
          class="etp-row"
          data-threshold-row="${escapeHtml(item.entityId)}"
          style="--etp-accent: ${item.accentVar}; --etp-accent-rgb: ${item.accentRgbVar};"
        >
          <div class="etp-row-head">
            <span class="etp-row-label-wrap">
              <span class="etp-dot"></span>
              <span class="etp-row-label">${escapeHtml(item.label)}</span>
            </span>
            <span class="etp-row-controls">
              <button
                type="button"
                class="etp-step-btn"
                data-step-entity="${escapeHtml(item.entityId)}"
                data-step-delta="${(-item.step).toString()}"
                aria-label="${escapeHtml(translate("action.decrease", language, { label: item.label }))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:minus"></ha-icon>
              </button>
              <span class="etp-row-value">${escapeHtml(formattedVal)}</span>
              <button
                type="button"
                class="etp-step-btn"
                data-step-entity="${escapeHtml(item.entityId)}"
                data-step-delta="${item.step.toString()}"
                aria-label="${escapeHtml(translate("action.increase", language, { label: item.label }))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:plus"></ha-icon>
              </button>
            </span>
          </div>
          ${sliderHtml}
        </div>
      `;
    })
    .join("");

  popShadow.innerHTML = `
    <style>
      :host {
        all: initial;
        ${getMotionTokensCss()}
        font-family: var(--ha-font-family-body, Roboto, system-ui, -apple-system, sans-serif);
      }
      ${getSharedKeyframesCss()}
      .etp-popover {
        width: ${popWidth}px;
        box-sizing: border-box;
        padding: 12px 12px 13px;
        border-radius: 16px;
        background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #ffffff)) 96%, transparent);
        -webkit-backdrop-filter: blur(20px);
        backdrop-filter: blur(20px);
        color: var(--primary-text-color);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.24), 0 2px 8px rgba(0, 0, 0, 0.1);
        display: flex;
        flex-direction: column;
        gap: 11px;
        --mj-popover-offset: ${fitsBelow ? "-5px" : "5px"};
        transform-origin: ${fitsBelow ? "top" : "bottom"} right;
        animation: mjPopoverIn 140ms var(--mj-ease-decelerate, cubic-bezier(0.2, 0.9, 0.3, 1));
      }
      .etp-popover.is-closing {
        pointer-events: none;
        animation: mjPopoverOut 100ms var(--mj-ease-accelerate, ease-in) forwards;
      }
      .etp-head {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--secondary-text-color);
        --mdc-icon-size: 15px;
      }
      .etp-rows {
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .etp-row {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .etp-row-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .etp-row-label-wrap {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .etp-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--etp-accent);
        flex-shrink: 0;
      }
      .etp-row-label {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--primary-text-color);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .etp-row-controls {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }
      .etp-row-value {
        font-size: 12px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--primary-text-color);
        min-width: 76px;
        text-align: center;
        white-space: nowrap;
      }
      .etp-step-btn {
        appearance: none;
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
        color: var(--primary-text-color);
        width: 26px;
        height: 26px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        --mdc-icon-size: 15px;
        --mj-ripple-color: var(--primary-text-color);
        transition: transform 90ms ease;
        -webkit-tap-highlight-color: transparent;
      }
      .etp-step-btn:active {
        transform: scale(var(--mj-press-icon, 0.92));
      }
      ${getNativeRippleSurfaceCss(".etp-step-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
      ${getNativeSliderCss({
        defaultHeight: "36px",
        compactHeight: "36px",
        accentVar: "var(--etp-accent, var(--primary-color, #03a9f4))",
        accentRgbVar: "var(--etp-accent-rgb, 3, 169, 244)",
      })}
      .etp-row .mj-slider-track {
        width: 100%;
        flex: none;
        touch-action: none;
      }
      ${getReducedMotionCss()}
    </style>
    <div class="etp-popover" role="dialog" aria-label="${escapeHtml(translate("popover.title", language))}">
      <div class="etp-head">
        <ha-icon icon="mdi:tune-vertical"></ha-icon>
        <span>${escapeHtml(translate("popover.title", language))}</span>
      </div>
      <div class="etp-rows">
        ${rowsHtml}
      </div>
    </div>
  `;

  document.body.appendChild(popoverElement);
  if (supportsPopoverApi) {
    try {
      popoverElement.showPopover();
    } catch {
      popoverElement.removeAttribute("popover");
    }
  }

  const measuredHeight = popoverElement.getBoundingClientRect().height || estimatedHeight;
  const clampedLeft = Math.max(
    12,
    Math.min(viewportWidth - popWidth - 12, Math.round(triggerRect.right - popWidth))
  );
  const clampedTop =
    triggerRect.bottom + 8 + measuredHeight <= viewportHeight - 12
      ? Math.round(triggerRect.bottom + 8)
      : Math.max(12, Math.round(triggerRect.top - measuredHeight - 8));
  popoverElement.style.left = `${clampedLeft}px`;
  popoverElement.style.top = `${clampedTop}px`;

  const syncTriggerOpenClass = (isOpen) => {
    triggerElement.classList?.toggle("active", isOpen);
    triggerElement.setAttribute?.("aria-expanded", isOpen ? "true" : "false");
    hostElement?.shadowRoot?.querySelectorAll("[data-open-thresholds]").forEach((btn) => {
      btn.classList?.toggle("active", isOpen);
      btn.setAttribute?.("aria-expanded", isOpen ? "true" : "false");
    });
  };
  syncTriggerOpenClass(true);

  const updateRowUi = (item) => {
    const rows = popShadow.querySelectorAll("[data-threshold-row]");
    let targetRow = null;
    for (const row of rows) {
      if (row.getAttribute("data-threshold-row") === item.entityId) {
        targetRow = row;
        break;
      }
    }
    if (!targetRow) {
      return;
    }
    const valueEl = targetRow.querySelector(".etp-row-value");
    if (valueEl) {
      valueEl.textContent = `${formatDisplayPrice(item.value)} ${item.unit}`.trim();
    }
    const sliderEl = targetRow.querySelector(".mj-slider-track");
    if (sliderEl) {
      const span = Math.max(0.0001, item.sliderMax - item.sliderMin);
      const ratio = Math.max(0, Math.min(1, (item.value - item.sliderMin) / span));
      sliderEl.style.setProperty("--slider-ratio", ratio.toFixed(4));
      sliderEl.style.setProperty("--slider-pct", `${(ratio * 100).toFixed(1)}%`);
      sliderEl.setAttribute("aria-valuenow", String(item.value));
      sliderEl.setAttribute("data-value", String(item.value));
    }
  };

  const commitThresholdValue = (entityId, targetValue) => {
    const stateObj = currentHass?.states?.[entityId];
    if (!currentHass || !stateObj) {
      return;
    }
    const entityMin = stateObj.attributes?.min !== undefined ? Number(stateObj.attributes.min) : -10;
    const entityMax = stateObj.attributes?.max !== undefined ? Number(stateObj.attributes.max) : 50;
    const step = Number(stateObj.attributes?.step) || 0.1;
    const snapped = snapToStep(targetValue, entityMin, entityMax, step);
    liveValues.set(entityId, snapped);
    triggerHaptic("light");
    const domain = entityId.split(".")[0];
    currentHass.callService(domain === "number" ? "number" : "input_number", "set_value", {
      entity_id: entityId,
      value: snapped,
    });
  };

  for (const item of initialSnapshots) {
    const sliderEl = popShadow.querySelector(`#etp-slider-${item.key}`);
    if (sliderEl) {
      bindAxisLockedSlider(sliderEl, {
        min: item.sliderMin,
        max: item.sliderMax,
        step: item.step,
        onDragStart: () => {
          draggingEntityId = item.entityId;
        },
        onDragEnd: () => {
          if (draggingEntityId === item.entityId) {
            draggingEntityId = null;
          }
        },
        onInput: (nextRawValue) => {
          const snapped = snapToStep(nextRawValue, item.sliderMin, item.sliderMax, item.step);
          liveValues.set(item.entityId, snapped);
          const updatedItem = collectSnapshots().find((entry) => entry.entityId === item.entityId);
          if (updatedItem) {
            updateRowUi(updatedItem);
          }
        },
        onCommit: (committedRawValue) => {
          draggingEntityId = null;
          const snapped = snapToStep(committedRawValue, item.entityMin, item.entityMax, item.step);
          commitThresholdValue(item.entityId, snapped);
          const updatedItem = collectSnapshots().find((entry) => entry.entityId === item.entityId);
          if (updatedItem) {
            updateRowUi(updatedItem);
          }
        },
      });
    }
  }

  popShadow.querySelectorAll("[data-step-entity]").forEach((buttonEl) => {
    buttonEl.addEventListener("click", () => {
      const entityId = buttonEl.getAttribute("data-step-entity");
      const delta = Number(buttonEl.getAttribute("data-step-delta"));
      const item = collectSnapshots().find((entry) => entry.entityId === entityId);
      if (!item || !Number.isFinite(delta)) {
        return;
      }
      const nextVal = snapToStep(item.value + delta, item.entityMin, item.entityMax, item.step);
      commitThresholdValue(entityId, nextVal);
      const updatedItem = collectSnapshots().find((entry) => entry.entityId === entityId);
      if (updatedItem) {
        updateRowUi(updatedItem);
      }
    });
  });

  const isTriggerInPath = (path) => {
    if (path.includes(triggerElement)) {
      return true;
    }
    return path.some(
      (node) =>
        node &&
        typeof node.getAttribute === "function" &&
        node.getAttribute("data-open-thresholds") === "true" &&
        (!hostElement || path.includes(hostElement))
    );
  };

  const handleOutsidePointerDown = (pointerEvent) => {
    const path = typeof pointerEvent.composedPath === "function" ? pointerEvent.composedPath() : [];
    if (path.includes(popoverElement) || isTriggerInPath(path)) {
      return;
    }
    close();
  };

  const handleKeyDown = (keyEvent) => {
    if (keyEvent.key === "Escape") {
      close();
    }
  };

  const handleImmediateClose = () => close(true);

  const close = (immediate = false) => {
    if (isClosed) {
      return;
    }
    isClosed = true;
    syncTriggerOpenClass(false);
    window.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    window.removeEventListener("keydown", handleKeyDown, true);
    window.removeEventListener("resize", handleImmediateClose);
    window.removeEventListener("location-changed", handleImmediateClose);
    window.removeEventListener("hashchange", handleImmediateClose);

    const finalizeRemoval = () => {
      if (supportsPopoverApi) {
        try {
          popoverElement.hidePopover();
        } catch {
          // Ignore hide errors.
        }
      }
      popoverElement.remove();
    };

    const popCard = popShadow.querySelector(".etp-popover");
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!immediate && popCard && !reducedMotion) {
      popCard.classList.add("is-closing");
      window.setTimeout(finalizeRemoval, 105);
    } else {
      finalizeRemoval();
    }
    if (typeof onClose === "function") {
      onClose();
    }
  };

  const syncHass = (nextHass) => {
    if (isClosed || !nextHass) {
      return;
    }
    currentHass = nextHass;
    const snapshots = collectSnapshots();
    for (const item of snapshots) {
      if (draggingEntityId === item.entityId) {
        continue;
      }
      const liveNumeric = Number(currentHass?.states?.[item.entityId]?.state);
      if (Number.isFinite(liveNumeric)) {
        item.value = liveNumeric;
        liveValues.set(item.entityId, liveNumeric);
      }
      updateRowUi(item);
    }
  };

  window.addEventListener("pointerdown", handleOutsidePointerDown, true);
  window.addEventListener("keydown", handleKeyDown, true);
  window.addEventListener("resize", handleImmediateClose);
  window.addEventListener("location-changed", handleImmediateClose);
  window.addEventListener("hashchange", handleImmediateClose);

  return { close, syncHass };
}
