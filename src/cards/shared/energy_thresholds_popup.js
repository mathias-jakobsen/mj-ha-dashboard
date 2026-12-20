/**
 * First-party native Energy Price Thresholds popup built on Home Assistant's
 * `<ha-adaptive-dialog flexcontent>` (native modal on desktop, draggable bottom sheet on mobile/tablet).
 *
 * - Displays a live color-spectrum preview bar showing Cheap / Normal / Expensive price ranges.
 * - Provides one spacious, semantic-colored 42px axis-locked native slider plus fine-step
 *   decrement/increment buttons for each configured `number.*` / `input_number.*` threshold.
 * - Supports Android edge back-swipe and browser Back cleanly via scoped history state.
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import {
  THEME_CSS_VARS,
  bindAxisLockedSlider,
  escapeHtml,
  installBottomSheetHorizontalGuard,
  triggerHaptic,
} from "./ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "dialog.title": "Price thresholds",
    "dialog.subtitle": "Drag sliders or tap minus and plus to adjust live color tiers.",
    "tier.low": "Cheap",
    "tier.medium": "Normal",
    "tier.high": "Expensive",
    "thresholds.low": "Low threshold",
    "thresholds.medium": "Medium threshold",
    "thresholds.high": "High threshold",
    "action.decrease": "Decrease {label}",
    "action.increase": "Increase {label}",
    "action.close": "Close",
  },
  da: {
    "dialog.title": "Prisgrænser",
    "dialog.subtitle": "Træk i skyderne eller tryk på minus og plus for at justere prisniveauerne.",
    "tier.low": "Billig",
    "tier.medium": "Normal",
    "tier.high": "Dyr",
    "thresholds.low": "Lav grænse",
    "thresholds.medium": "Mellem grænse",
    "thresholds.high": "Høj grænse",
    "action.decrease": "Mindsk {label}",
    "action.increase": "Øg {label}",
    "action.close": "Luk",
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

const DIALOG_TAG = "mj-energy-thresholds-dialog";

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function detectNativeDialogTag() {
  if (typeof customElements === "undefined") {
    return null;
  }
  if (customElements.get("ha-adaptive-dialog")) {
    return "ha-adaptive-dialog";
  }
  return null;
}

function getLiveHomeAssistantObject(fallbackHass = null) {
  try {
    const haRoot = document.querySelector("home-assistant");
    if (haRoot?.hass) {
      return haRoot.hass;
    }
  } catch {
    // Ignore DOM access errors.
  }
  return fallbackHass;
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

class MjEnergyThresholdsDialogElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._thresholds = [];
    this._unit = "";
    this._language = "en";
    this._formatPrice = null;
    this._onClose = null;
    this._isOpen = false;
    this._openToken = 0;
    this._activeDialogEl = null;
    this._fallbackPortal = null;
    this._contentContainer = null;
    this._closeCleanupTimer = null;
    this._hassPollTimer = null;
    this._hasHistoryEntry = false;
    this._historyToken = "";
    this._draggingEntityId = null;
    this._liveValues = new Map();

    this._boundPopState = (popEvent) => {
      if (!this._isOpen || !this._hasHistoryEntry) {
        return;
      }
      if (popEvent.state && popEvent.state.__mjEnergyThresholdsToken === this._historyToken) {
        return;
      }
      this._hasHistoryEntry = false;
      this._historyToken = "";
      this._closeInternal({ popHistory: false, animate: true });
    };
    this._boundLocationClose = () => {
      if (this._isOpen) {
        this._closeInternal({ popHistory: false, animate: false });
      }
    };
    this._boundKeyDown = (keyEvent) => {
      if (keyEvent.key === "Escape" && this._isOpen) {
        keyEvent.preventDefault();
        this._closeInternal({ popHistory: true, animate: true });
      }
    };
  }

  disconnectedCallback() {
    this._closeInternal({ popHistory: false, animate: false });
  }

  open(hostElement, hass, { thresholds = [], unit = "", language = "en", formatPrice = null, onClose = null } = {}) {
    if (!Array.isArray(thresholds) || thresholds.length === 0) {
      return;
    }

    if (this._closeCleanupTimer !== null) {
      window.clearTimeout(this._closeCleanupTimer);
      this._closeCleanupTimer = null;
    }
    this._teardownDialogOnly();

    this._openToken += 1;
    const token = this._openToken;
    this._hass = getLiveHomeAssistantObject(hass) || hass;
    this._thresholds = thresholds;
    this._unit = unit || "";
    this._language = language || "en";
    this._formatPrice = typeof formatPrice === "function" ? formatPrice : null;
    this._onClose = typeof onClose === "function" ? onClose : null;
    this._isOpen = true;
    this._draggingEntityId = null;
    this._liveValues.clear();

    const historyToken = `etp_${Date.now()}_${token}`;
    this._historyToken = historyToken;
    try {
      window.history.pushState({ __mjEnergyThresholdsToken: historyToken }, "", window.location.href);
      this._hasHistoryEntry = true;
    } catch {
      this._hasHistoryEntry = false;
    }

    this._syncThemeVars(hostElement);

    if (!this._contentContainer) {
      this._contentContainer = document.createElement("div");
      this._contentContainer.className = "etp-popup-body";
      installBottomSheetHorizontalGuard(this._contentContainer);
    }

    this._renderDialogContent();

    const nativeTag = detectNativeDialogTag();
    if (nativeTag) {
      this._mountNativeDialog(nativeTag, token);
    } else {
      this._openFallbackDialog();
    }

    window.addEventListener("popstate", this._boundPopState, true);
    window.addEventListener("location-changed", this._boundLocationClose);
    window.addEventListener("keydown", this._boundKeyDown);
    this._subscribeLiveState();
  }

  _syncThemeVars(hostElement) {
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
        const val =
          hostComputed?.getPropertyValue(cssVar)?.trim() ||
          haComputed?.getPropertyValue(cssVar)?.trim() ||
          rootComputed?.getPropertyValue(cssVar)?.trim() ||
          "";
        if (val) {
          this.style.setProperty(cssVar, val);
        }
      }
    } catch {
      // Ignore computed style errors in non-browser environments.
    }
  }

  _subscribeLiveState() {
    this._unsubscribeLiveState();
    this._hassPollTimer = window.setInterval(() => {
      if (!this._isOpen) {
        return;
      }
      const nextHass = getLiveHomeAssistantObject(this._hass);
      if (nextHass && nextHass !== this._hass) {
        this._hass = nextHass;
        if (this._activeDialogEl) {
          this._activeDialogEl.hass = nextHass;
        }
        this._syncFromHass();
      }
    }, 350);
  }

  _unsubscribeLiveState() {
    if (this._hassPollTimer !== null) {
      window.clearInterval(this._hassPollTimer);
      this._hassPollTimer = null;
    }
  }

  _formatDisplayPrice(value) {
    if (this._formatPrice) {
      return this._formatPrice(value, this._language, this._hass);
    }
    return defaultFormatPrice(value, this._language);
  }

  _collectThresholdSnapshots() {
    const hass = this._hass;
    const rawItems = this._thresholds
      .map((entry) => {
        const stateObj = hass?.states?.[entry.entityId];
        if (!stateObj) {
          return null;
        }
        const rawMin = stateObj.attributes?.min !== undefined ? Number(stateObj.attributes.min) : 0;
        const rawMax = stateObj.attributes?.max !== undefined ? Number(stateObj.attributes.max) : 10;
        const rawStep = Number(stateObj.attributes?.step);
        const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep : 0.1;
        const stateNumeric = Number(stateObj.state);
        const liveOverride = this._liveValues.get(entry.entityId);
        const value = Number.isFinite(liveOverride)
          ? liveOverride
          : Number.isFinite(stateNumeric)
            ? stateNumeric
            : rawMin;
        const unit = stateObj.attributes?.unit_of_measurement || this._unit;
        const tierKey = entry.tier || entry.key || "medium";
        const visuals = TIER_VISUALS[tierKey] || TIER_VISUALS.medium;
        return {
          key: entry.key || tierKey,
          tier: tierKey,
          entityId: entry.entityId,
          label: entry.label || translate(`thresholds.${tierKey}`, this._language),
          entityMin: rawMin,
          entityMax: rawMax,
          step,
          value,
          unit,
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
  }

  _updateSpectrumPreview(snapshots) {
    const container = this._contentContainer;
    if (!container) {
      return;
    }
    const barEl = container.querySelector("#etp-spectrum-bar");
    const legendEl = container.querySelector("#etp-spectrum-legend");
    if (!barEl || !legendEl) {
      return;
    }

    const lowItem = snapshots.find((item) => item.tier === "low") || null;
    const mediumItem = snapshots.find((item) => item.tier === "medium") || null;
    const highItem = snapshots.find((item) => item.tier === "high") || null;

    const minBound = snapshots.reduce((minVal, item) => Math.min(minVal, item.sliderMin), Infinity);
    const maxBound = snapshots.reduce((maxVal, item) => Math.max(maxVal, item.sliderMax), -Infinity);
    const safeMin = Number.isFinite(minBound) ? minBound : 0;
    const safeMax = Number.isFinite(maxBound) && maxBound > safeMin ? maxBound : safeMin + 6;
    const span = safeMax - safeMin;
    const toPercent = (val) => Math.max(0, Math.min(100, ((val - safeMin) / span) * 100));

    const lowEndPct = lowItem ? toPercent(lowItem.value) : 0;
    const highStartVal = highItem ? highItem.value : mediumItem ? mediumItem.value : safeMax;
    const highStartPct = Math.max(lowEndPct, toPercent(highStartVal));
    const normalPct = Math.max(0, highStartPct - lowEndPct);
    const highPct = Math.max(0, 100 - highStartPct);

    const lowSeg = barEl.querySelector(".etp-seg-low");
    const medSeg = barEl.querySelector(".etp-seg-medium");
    const highSeg = barEl.querySelector(".etp-seg-high");
    if (lowSeg) lowSeg.style.width = `${lowEndPct.toFixed(1)}%`;
    if (medSeg) medSeg.style.width = `${normalPct.toFixed(1)}%`;
    if (highSeg) highSeg.style.width = `${highPct.toFixed(1)}%`;

    const lowRangeText = lowItem ? `<= ${this._formatDisplayPrice(lowItem.value)}` : "";
    const highRangeText = highItem
      ? `>= ${this._formatDisplayPrice(highItem.value)}`
      : mediumItem
        ? `>= ${this._formatDisplayPrice(mediumItem.value)}`
        : "";
    const mediumRangeText =
      lowItem && highItem
        ? `${this._formatDisplayPrice(lowItem.value)}–${this._formatDisplayPrice(highItem.value)}`
        : mediumItem
          ? `~ ${this._formatDisplayPrice(mediumItem.value)}`
          : "";

    const lowLabelEl = legendEl.querySelector("[data-legend='low']");
    const medLabelEl = legendEl.querySelector("[data-legend='medium']");
    const highLabelEl = legendEl.querySelector("[data-legend='high']");
    if (lowLabelEl) {
      lowLabelEl.textContent = `${translate("tier.low", this._language)}${lowRangeText ? ` ${lowRangeText}` : ""}`;
    }
    if (medLabelEl) {
      medLabelEl.textContent = `${translate("tier.medium", this._language)}${mediumRangeText ? ` ${mediumRangeText}` : ""}`;
    }
    if (highLabelEl) {
      highLabelEl.textContent = `${translate("tier.high", this._language)}${highRangeText ? ` ${highRangeText}` : ""}`;
    }
  }

  _commitThresholdValue(entityId, targetValue) {
    const hass = this._hass;
    const stateObj = hass?.states?.[entityId];
    if (!hass || !stateObj) {
      return;
    }
    const entityMin = stateObj.attributes?.min !== undefined ? Number(stateObj.attributes.min) : -10;
    const entityMax = stateObj.attributes?.max !== undefined ? Number(stateObj.attributes.max) : 50;
    const step = Number(stateObj.attributes?.step) || 0.1;
    const snapped = snapToStep(targetValue, entityMin, entityMax, step);
    this._liveValues.set(entityId, snapped);
    triggerHaptic("light");
    const domain = entityId.split(".")[0];
    hass.callService(domain === "number" ? "number" : "input_number", "set_value", {
      entity_id: entityId,
      value: snapped,
    });
  }

  _syncFromHass() {
    if (!this._contentContainer) {
      return;
    }
    const snapshots = this._collectThresholdSnapshots();
    for (const item of snapshots) {
      if (this._draggingEntityId === item.entityId) {
        continue;
      }
      const stateObj = this._hass?.states?.[item.entityId];
      const liveNumeric = Number(stateObj?.state);
      if (Number.isFinite(liveNumeric)) {
        item.value = liveNumeric;
        this._liveValues.set(item.entityId, liveNumeric);
      }
      this._updateRowUi(item);
    }
    this._updateSpectrumPreview(snapshots);
  }

  _updateRowUi(item) {
    const rowEl = this._contentContainer?.querySelector(
      `[data-threshold-row="${CSS.escape ? CSS.escape(item.entityId) : item.entityId}"]`
    );
    if (!rowEl) {
      return;
    }
    const valueEl = rowEl.querySelector(".etp-row-value");
    if (valueEl) {
      valueEl.textContent = `${this._formatDisplayPrice(item.value)} ${item.unit}`.trim();
    }
    const sliderEl = rowEl.querySelector(".mj-slider-track");
    if (sliderEl) {
      const span = Math.max(0.0001, item.sliderMax - item.sliderMin);
      const ratio = Math.max(0, Math.min(1, (item.value - item.sliderMin) / span));
      sliderEl.style.setProperty("--slider-ratio", ratio.toFixed(4));
      sliderEl.style.setProperty("--slider-pct", `${(ratio * 100).toFixed(1)}%`);
      sliderEl.setAttribute("aria-valuenow", String(item.value));
    }
  }

  _renderDialogContent() {
    if (!this._contentContainer) {
      return;
    }
    const snapshots = this._collectThresholdSnapshots();
    for (const item of snapshots) {
      this._liveValues.set(item.entityId, item.value);
    }

    const rowsHtml = snapshots
      .map((item) => {
        const span = Math.max(0.0001, item.sliderMax - item.sliderMin);
        const ratio = Math.max(0, Math.min(1, (item.value - item.sliderMin) / span));
        const formattedVal = `${this._formatDisplayPrice(item.value)} ${item.unit}`.trim();
        const sliderHtml = renderNativeSliderHtml({
          id: `etp-slider-${item.key}`,
          ariaLabel: item.label,
          min: item.sliderMin,
          max: item.sliderMax,
          value: item.value,
          ratio,
        });
        return `
          <div
            class="etp-row tier-${escapeHtml(item.tier)}"
            data-threshold-row="${escapeHtml(item.entityId)}"
            style="--etp-accent: ${item.accentVar}; --etp-accent-rgb: ${item.accentRgbVar};"
          >
            <div class="etp-row-head">
              <div class="etp-row-label-wrap">
                <span class="etp-dot"></span>
                <span class="etp-row-label">${escapeHtml(item.label)}</span>
              </div>
              <div class="etp-row-controls">
                <button
                  type="button"
                  class="etp-step-btn"
                  data-step-entity="${escapeHtml(item.entityId)}"
                  data-step-delta="${(-item.step).toString()}"
                  aria-label="${escapeHtml(translate("action.decrease", this._language, { label: item.label }))}"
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
                  aria-label="${escapeHtml(translate("action.increase", this._language, { label: item.label }))}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:plus"></ha-icon>
                </button>
              </div>
            </div>
            <div class="etp-slider-wrap">
              ${sliderHtml}
            </div>
          </div>
        `;
      })
      .join("");

    this._contentContainer.innerHTML = `
      <div class="etp-content">
        <p class="etp-subtitle">${escapeHtml(translate("dialog.subtitle", this._language))}</p>
        <div class="etp-spectrum-card">
          <div class="etp-spectrum-bar" id="etp-spectrum-bar" aria-hidden="true">
            <span class="etp-seg etp-seg-low"></span>
            <span class="etp-seg etp-seg-medium"></span>
            <span class="etp-seg etp-seg-high"></span>
          </div>
          <div class="etp-spectrum-legend" id="etp-spectrum-legend">
            <span class="etp-legend-item">
              <span class="etp-dot" style="background: ${TIER_VISUALS.low.accentVar};"></span>
              <span data-legend="low"></span>
            </span>
            <span class="etp-legend-item">
              <span class="etp-dot" style="background: ${TIER_VISUALS.medium.accentVar};"></span>
              <span data-legend="medium"></span>
            </span>
            <span class="etp-legend-item">
              <span class="etp-dot" style="background: ${TIER_VISUALS.high.accentVar};"></span>
              <span data-legend="high"></span>
            </span>
          </div>
        </div>
        <div class="etp-rows">
          ${rowsHtml}
        </div>
      </div>
    `;

    this._updateSpectrumPreview(snapshots);

    for (const item of snapshots) {
      const sliderEl = this._contentContainer.querySelector(`#etp-slider-${item.key}`);
      if (sliderEl) {
        bindAxisLockedSlider(sliderEl, {
          min: item.sliderMin,
          max: item.sliderMax,
          step: item.step,
          onDragStart: () => {
            this._draggingEntityId = item.entityId;
          },
          onDragEnd: () => {
            if (this._draggingEntityId === item.entityId) {
              this._draggingEntityId = null;
            }
          },
          onInput: (nextRawValue) => {
            const snapped = snapToStep(nextRawValue, item.sliderMin, item.sliderMax, item.step);
            this._liveValues.set(item.entityId, snapped);
            const liveSnapshots = this._collectThresholdSnapshots();
            const currentSnap = liveSnapshots.find((entry) => entry.entityId === item.entityId);
            if (currentSnap) {
              this._updateRowUi(currentSnap);
            }
            this._updateSpectrumPreview(liveSnapshots);
          },
          onCommit: (committedRawValue) => {
            this._draggingEntityId = null;
            const snapped = snapToStep(committedRawValue, item.entityMin, item.entityMax, item.step);
            this._commitThresholdValue(item.entityId, snapped);
            const liveSnapshots = this._collectThresholdSnapshots();
            const currentSnap = liveSnapshots.find((entry) => entry.entityId === item.entityId);
            if (currentSnap) {
              this._updateRowUi(currentSnap);
            }
            this._updateSpectrumPreview(liveSnapshots);
          },
        });
      }
    }

    this._contentContainer.querySelectorAll("[data-step-entity]").forEach((buttonEl) => {
      buttonEl.addEventListener("click", () => {
        const entityId = buttonEl.getAttribute("data-step-entity");
        const delta = Number(buttonEl.getAttribute("data-step-delta"));
        const liveSnapshots = this._collectThresholdSnapshots();
        const item = liveSnapshots.find((entry) => entry.entityId === entityId);
        if (!item || !Number.isFinite(delta)) {
          return;
        }
        const nextVal = snapToStep(item.value + delta, item.entityMin, item.entityMax, item.step);
        this._commitThresholdValue(entityId, nextVal);
        const updatedSnapshots = this._collectThresholdSnapshots();
        const updatedItem = updatedSnapshots.find((entry) => entry.entityId === entityId);
        if (updatedItem) {
          this._updateRowUi(updatedItem);
        }
        this._updateSpectrumPreview(updatedSnapshots);
      });
    });
  }

  _buildStyles() {
    return `
      :host {
        ${getMotionTokensCss()}
      }
      ha-adaptive-dialog {
        --ha-dialog-max-width: 480px;
      }
      .etp-popup-body {
        display: block;
        width: 100%;
        box-sizing: border-box;
        font-family: var(--ha-font-family-body, Roboto, system-ui, -apple-system, sans-serif);
        color: var(--primary-text-color);
      }
      .etp-content {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 4px 0 8px;
      }
      .etp-subtitle {
        margin: 0;
        font-size: 13px;
        line-height: 1.4;
        color: var(--secondary-text-color);
      }
      .etp-spectrum-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      }
      .etp-spectrum-bar {
        display: flex;
        width: 100%;
        height: 10px;
        border-radius: 999px;
        overflow: hidden;
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
        gap: 2px;
      }
      .etp-seg {
        display: block;
        height: 100%;
        min-width: 0;
        transition: width 100ms ease;
      }
      .etp-seg-low {
        background: ${TIER_VISUALS.low.accentVar};
      }
      .etp-seg-medium {
        background: ${TIER_VISUALS.medium.accentVar};
      }
      .etp-seg-high {
        background: ${TIER_VISUALS.high.accentVar};
      }
      .etp-spectrum-legend {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 12px;
        font-size: 12px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
      .etp-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .etp-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .etp-rows {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .etp-row {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: var(--ha-card-background, var(--card-background-color));
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      }
      .etp-row .etp-dot {
        background: var(--etp-accent);
      }
      .etp-row-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .etp-row-label-wrap {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .etp-row-label {
        font-size: 14px;
        font-weight: 600;
        color: var(--primary-text-color);
      }
      .etp-row-controls {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
        flex-shrink: 0;
      }
      .etp-row-value {
        font-size: 13.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--primary-text-color);
        min-width: 88px;
        text-align: center;
      }
      .etp-step-btn {
        appearance: none;
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
        color: var(--primary-text-color);
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        --mdc-icon-size: 17px;
        --mj-ripple-color: var(--primary-text-color);
        transition: transform 90ms ease;
        -webkit-tap-highlight-color: transparent;
      }
      .etp-step-btn:active {
        transform: scale(0.92);
      }
      ${getNativeRippleSurfaceCss(".etp-step-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
      .etp-slider-wrap {
        width: 100%;
      }
      ${getNativeSliderCss({
        defaultHeight: "42px",
        accentVar: "var(--etp-accent, var(--primary-color, #03a9f4))",
        accentRgbVar: "var(--etp-accent-rgb, 3, 169, 244)",
      })}
      .etp-row .mj-slider-track {
        width: 100%;
        flex: none;
      }
      .etp-fallback-backdrop {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(0, 0, 0, 0.56);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }
      .etp-fallback-surface {
        width: min(480px, 100%);
        max-height: 90dvh;
        overflow-y: auto;
        padding: 16px 18px 18px;
        border-radius: 20px;
        background: var(--ha-card-background, var(--card-background-color, #ffffff));
        color: var(--primary-text-color);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.36);
        box-sizing: border-box;
      }
      .etp-fallback-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }
      .etp-fallback-title {
        font-size: 18px;
        font-weight: 600;
        margin: 0;
      }
      .etp-fallback-close {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--secondary-text-color);
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }
      ${getReducedMotionCss()}
    `;
  }

  _mountNativeDialog(nativeTag, token) {
    this.shadowRoot.innerHTML = `<style>${this._buildStyles()}</style>`;
    const dialogEl = document.createElement(nativeTag);
    const titleText = translate("dialog.title", this._language);
    dialogEl.setAttribute("width", "medium");
    dialogEl.setAttribute("flexcontent", "");
    dialogEl.setAttribute("header-title", titleText);
    dialogEl.headerTitle = titleText;
    dialogEl.width = "medium";
    dialogEl.flexcontent = true;
    if (this._hass) {
      dialogEl.hass = this._hass;
    }

    dialogEl.appendChild(this._contentContainer);
    this.shadowRoot.appendChild(dialogEl);
    this._activeDialogEl = dialogEl;

    const handleNativeClosed = () => {
      if (token !== this._openToken) {
        return;
      }
      if (this._isOpen) {
        this._closeInternal({ popHistory: true, animate: false });
      } else {
        this._teardownDialogOnly();
      }
    };
    dialogEl.addEventListener("closed", handleNativeClosed, { once: true });
    dialogEl.addEventListener("after-hide", handleNativeClosed, { once: true });

    window.requestAnimationFrame(() => {
      if (token !== this._openToken || !this._isOpen || this._activeDialogEl !== dialogEl) {
        return;
      }
      dialogEl.open = true;
    });
  }

  _openFallbackDialog() {
    this.shadowRoot.innerHTML = `<style>${this._buildStyles()}</style>`;
    const backdrop = document.createElement("div");
    backdrop.className = "etp-fallback-backdrop";
    const surface = document.createElement("div");
    surface.className = "etp-fallback-surface";
    surface.setAttribute("role", "dialog");
    surface.setAttribute("aria-label", translate("dialog.title", this._language));

    const header = document.createElement("div");
    header.className = "etp-fallback-header";
    header.innerHTML = `
      <h2 class="etp-fallback-title">${escapeHtml(translate("dialog.title", this._language))}</h2>
      <button type="button" class="etp-fallback-close" aria-label="${escapeHtml(translate("action.close", this._language))}">
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    `;
    header.querySelector(".etp-fallback-close")?.addEventListener("click", () => {
      this._closeInternal({ popHistory: true, animate: false });
    });

    surface.appendChild(header);
    surface.appendChild(this._contentContainer);
    backdrop.appendChild(surface);
    backdrop.addEventListener("click", (evt) => {
      if (evt.target === backdrop) {
        this._closeInternal({ popHistory: true, animate: false });
      }
    });

    this.shadowRoot.appendChild(backdrop);
    this._fallbackPortal = backdrop;
  }

  _consumeHistoryEntryWithBack() {
    if (!this._hasHistoryEntry) {
      return;
    }
    this._hasHistoryEntry = false;
    this._historyToken = "";
    let settled = false;
    let fallbackTimer = null;
    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      window.removeEventListener("popstate", suppressOwnPop, true);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };
    const suppressOwnPop = (popEvent) => {
      popEvent.stopImmediatePropagation();
      finish();
    };
    window.addEventListener("popstate", suppressOwnPop, true);
    fallbackTimer = window.setTimeout(finish, 250);
    try {
      window.history.back();
    } catch {
      finish();
    }
  }

  _teardownDialogOnly() {
    if (this._closeCleanupTimer !== null) {
      window.clearTimeout(this._closeCleanupTimer);
      this._closeCleanupTimer = null;
    }
    if (this._activeDialogEl) {
      try {
        this._activeDialogEl.open = false;
      } catch {
        // Ignore teardown errors.
      }
      this._activeDialogEl.remove();
      this._activeDialogEl = null;
    }
    if (this._fallbackPortal) {
      this._fallbackPortal.remove();
      this._fallbackPortal = null;
    }
  }

  _closeInternal({ popHistory = true, animate = true } = {}) {
    if (!this._isOpen && !this._activeDialogEl && !this._fallbackPortal) {
      if (popHistory) {
        this._consumeHistoryEntryWithBack();
      }
      return;
    }
    this._isOpen = false;
    this._draggingEntityId = null;
    this._unsubscribeLiveState();
    window.removeEventListener("popstate", this._boundPopState, true);
    window.removeEventListener("location-changed", this._boundLocationClose);
    window.removeEventListener("keydown", this._boundKeyDown);

    const closeCallback = this._onClose;
    this._onClose = null;

    if (animate && this._activeDialogEl) {
      const closingToken = this._openToken;
      if (this._closeCleanupTimer !== null) {
        window.clearTimeout(this._closeCleanupTimer);
      }
      this._closeCleanupTimer = window.setTimeout(() => {
        this._closeCleanupTimer = null;
        if (closingToken === this._openToken && !this._isOpen) {
          this._openToken += 1;
          this._teardownDialogOnly();
        }
      }, 360);
      try {
        this._activeDialogEl.open = false;
      } catch {
        this._teardownDialogOnly();
      }
    } else {
      this._openToken += 1;
      this._teardownDialogOnly();
    }

    if (popHistory) {
      this._consumeHistoryEntryWithBack();
    }
    if (typeof closeCallback === "function") {
      closeCallback();
    }
  }
}

if (typeof customElements !== "undefined" && !customElements.get(DIALOG_TAG)) {
  customElements.define(DIALOG_TAG, MjEnergyThresholdsDialogElement);
}

let sharedDialogInstance = null;

export function openEnergyThresholdsPopup(hostElement, hass, options = {}) {
  if (!sharedDialogInstance || !document.body.contains(sharedDialogInstance)) {
    sharedDialogInstance = document.createElement(DIALOG_TAG);
    document.body.appendChild(sharedDialogInstance);
  }
  sharedDialogInstance.open(hostElement, hass, options);
  return sharedDialogInstance;
}
