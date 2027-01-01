/**
 * Shared native `<ha-adaptive-dialog>` vehicle preheat confirmation & optional target temperature picker.
 * Works generically across any vehicle supporting `climate.*` target temperature or dynamically discovered
 * platform AC start actions (e.g. `renault.ac_start`), and degrades cleanly to simple confirmation when
 * target temperature is not supported.
 */

import {
  DIALOG_CONTENT_PADDING,
  HA_FONT_FAMILY,
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import { createAdaptiveDialogSession } from "./dialog_host.js";
import {
  bindAxisLockedSlider,
  escapeHtml,
  showHassToast,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  executeVehiclePreheat,
  formatVehicleTemperature,
  readSavedVehiclePreheatTemp,
  writeSavedVehiclePreheatTemp,
} from "../../strategy/helpers/vehicles.js";

const PREHEAT_DIALOG_TRANSLATIONS = {
  en: {
    "dialog.title": "Preheat vehicle",
    "dialog.confirm_message": "Start preheating {name}?",
    "dialog.target_temp": "Target temperature",
    "dialog.decrease": "Decrease temperature",
    "dialog.increase": "Increase temperature",
    "dialog.cancel": "Cancel",
    "dialog.start": "Start preheating",
    "toast.started": "Preheating started for {name}",
    "toast.started_with_temp": "Preheating {name} to {temp}",
    "toast.failed": "Could not start preheating for {name}",
  },
  da: {
    "dialog.title": "Forvarm bil",
    "dialog.confirm_message": "Start forvarmning af {name}?",
    "dialog.target_temp": "Måltemperatur",
    "dialog.decrease": "Sænk temperatur",
    "dialog.increase": "Hæv temperatur",
    "dialog.cancel": "Annullér",
    "dialog.start": "Start forvarmning",
    "toast.started": "Forvarmning startet for {name}",
    "toast.started_with_temp": "Forvarmer {name} til {temp}",
    "toast.failed": "Kunne ikke starte forvarmning for {name}",
  },
};

function translateDialog(key, language = "en", params = {}) {
  const lang = String(language || "en").toLowerCase().startsWith("da") ? "da" : "en";
  let text =
    PREHEAT_DIALOG_TRANSLATIONS[lang]?.[key] ??
    PREHEAT_DIALOG_TRANSLATIONS.en[key] ??
    key;
  for (const [paramKey, paramVal] of Object.entries(params)) {
    text = text.replaceAll(`{${paramKey}}`, String(paramVal));
  }
  return text;
}

function buildTemperaturePresets(minTemp, maxTemp, unit) {
  const candidates = unit === "°F" ? [66, 68, 70, 72, 74] : [19, 20, 21, 22, 23];
  return candidates.filter((val) => val >= minTemp && val <= maxTemp);
}

function snapTemp(val, minTemp, maxTemp, step) {
  const clamped = Math.max(minTemp, Math.min(maxTemp, Number(val)));
  const snapped = minTemp + Math.round((clamped - minTemp) / step) * step;
  return Math.round(Math.max(minTemp, Math.min(maxTemp, snapped)) * 10) / 10;
}

let activePreheatSession = null;

/**
 * Opens the native vehicle preheat confirmation dialog with optional target temperature selection.
 */
export function openVehiclePreheatDialog({
  hostElement,
  hass,
  vehicleName = "Vehicle",
  vehicleKey = "",
  capabilities = null,
  initialTemperature = null,
  language = "en",
  onStarted = null,
} = {}) {
  if (typeof document === "undefined" || !document.body || !capabilities?.canPreheat) {
    return null;
  }

  if (activePreheatSession) {
    activePreheatSession.close({ animate: false });
    activePreheatSession = null;
  }

  const supportsTemp = Boolean(capabilities.supportsTemperature);
  const minTemp = Number.isFinite(capabilities.minTemp) ? capabilities.minTemp : 16;
  const maxTemp = Number.isFinite(capabilities.maxTemp) ? capabilities.maxTemp : 26;
  const step = Number.isFinite(capabilities.step) && capabilities.step > 0 ? capabilities.step : 0.5;
  const unit = capabilities.unit || "°C";

  const savedTemp = supportsTemp
    ? readSavedVehiclePreheatTemp(vehicleKey, minTemp, maxTemp, step)
    : null;
  let selectedTemp = supportsTemp
    ? snapTemp(
        initialTemperature !== null && initialTemperature !== undefined
          ? initialTemperature
          : savedTemp ?? capabilities.defaultTemp ?? 21,
        minTemp,
        maxTemp,
        step
      )
    : null;

  const presets = supportsTemp ? buildTemperaturePresets(minTemp, maxTemp, unit) : [];
  let isSubmitting = false;

  const bodyHost = document.createElement("div");
  const shadow = bodyHost.attachShadow({ mode: "open" });

  const session = createAdaptiveDialogSession({
    mountTarget: document.body,
    historyStateKey: "__mjVehiclePreheatDialog",
    width: "medium",
    flexcontent: false,
    headerTitle: translateDialog("dialog.title", language),
    headerSubtitle: vehicleName,
    headerSubtitlePosition: "above",
    hostElementForTheme: hostElement,
    onClosed: () => {
      if (activePreheatSession === session) {
        activePreheatSession = null;
      }
    },
  });

  const ratioFromTemp = (temp) => {
    if (maxTemp <= minTemp) {
      return 0.5;
    }
    return Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));
  };

  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        ${getMotionTokensCss()}
        font-family: ${HA_FONT_FAMILY};
        color: var(--primary-text-color);
      }
      .vp-body {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: ${DIALOG_CONTENT_PADDING};
        box-sizing: border-box;
      }
      .vp-prompt {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .vp-icon-badge {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: rgba(var(--rgb-info-color, 3, 169, 244), 0.16);
        color: var(--info-color, #03a9f4);
        --mdc-icon-size: 22px;
      }
      .vp-prompt-text {
        font-size: 14.5px;
        font-weight: 500;
        line-height: 1.35;
        color: var(--primary-text-color);
      }
      .vp-temp-panel {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 14px;
        border-radius: 16px;
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
      }
      .vp-temp-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .vp-temp-label {
        font-size: 12px;
        font-weight: 600;
        color: var(--secondary-text-color);
      }
      .vp-temp-range {
        font-size: 11.5px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
      .vp-stepper-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      ${getIconButtonCss(".vp-step-btn", { size: "38px", iconSize: "20px" })}
      .vp-step-btn {
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
      }
      .vp-step-btn:disabled {
        opacity: 0.36;
        pointer-events: none;
      }
      .vp-temp-value {
        font-size: 26px;
        font-weight: 600;
        line-height: 1.1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
        color: var(--primary-text-color);
      }
      ${getNativeSliderCss({
        defaultHeight: "38px",
        accentVar: "var(--info-color, #03a9f4)",
        accentRgbVar: "var(--rgb-info-color, 3, 169, 244)",
        borderRadius: "12px",
      })}
      .vp-temp-panel .mj-slider-track {
        flex: 0 0 auto;
        width: 100%;
      }
      .vp-presets {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
      }
      .vp-preset-chip {
        position: relative;
        overflow: hidden;
        appearance: none;
        min-width: 0;
        height: 34px;
        padding: 0 6px;
        border-radius: 999px;
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
        color: var(--secondary-text-color);
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
      }
      .vp-preset-chip.is-active {
        background: rgba(var(--rgb-info-color, 3, 169, 244), 0.16);
        border-color: rgba(var(--rgb-info-color, 3, 169, 244), 0.48);
        color: var(--info-color, #03a9f4);
      }
      .vp-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        padding-top: 2px;
      }
      .vp-btn {
        position: relative;
        overflow: hidden;
        appearance: none;
        height: 40px;
        padding: 0 18px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 600;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        cursor: pointer;
        --mdc-icon-size: 18px;
        flex-shrink: 0;
      }
      .vp-btn.is-secondary {
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.26)));
        background: transparent;
        color: var(--primary-text-color);
      }
      .vp-btn.is-primary {
        border: none;
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #ffffff);
        --ha-ripple-color: var(--text-primary-color, #ffffff);
      }
      .vp-btn:disabled {
        opacity: 0.5;
        pointer-events: none;
      }
      ${getNativeRippleSurfaceCss(".vp-preset-chip, .vp-btn", {
        hoverOpacity: "0.08",
        pressedOpacity: "0.16",
        includePosition: false,
      })}
      .vp-preset-chip:focus-visible,
      .vp-btn:focus-visible,
      .vp-step-btn:focus-visible {
        outline: none;
        box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
      }
      ${getReducedMotionCss()}
    </style>
    <div class="vp-body">
      ${
        !supportsTemp
          ? `
            <div class="vp-prompt">
              <span class="vp-icon-badge">
                <ha-icon icon="mdi:car-defrost-front"></ha-icon>
              </span>
              <span class="vp-prompt-text">${escapeHtml(
                translateDialog("dialog.confirm_message", language, { name: vehicleName })
              )}</span>
            </div>
          `
          : ""
      }
      ${
        supportsTemp
          ? `
            <div class="vp-temp-panel">
              <div class="vp-temp-header">
                <span class="vp-temp-label">${escapeHtml(translateDialog("dialog.target_temp", language))}</span>
                <span class="vp-temp-range">${escapeHtml(
                  `${formatVehicleTemperature(minTemp, unit)} – ${formatVehicleTemperature(maxTemp, unit)}`
                )}</span>
              </div>
              <div class="vp-stepper-row">
                <button
                  type="button"
                  class="vp-step-btn"
                  data-vp-step="down"
                  aria-label="${escapeHtml(translateDialog("dialog.decrease", language))}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:minus"></ha-icon>
                </button>
                <span class="vp-temp-value" data-vp-value>${escapeHtml(
                  formatVehicleTemperature(selectedTemp, unit)
                )}</span>
                <button
                  type="button"
                  class="vp-step-btn"
                  data-vp-step="up"
                  aria-label="${escapeHtml(translateDialog("dialog.increase", language))}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:plus"></ha-icon>
                </button>
              </div>
              ${renderNativeSliderHtml({
                value: selectedTemp,
                min: minTemp,
                max: maxTemp,
                ariaLabel: translateDialog("dialog.target_temp", language),
                dataAttrs: "data-vp-slider",
              })}
              ${
                presets.length > 0
                  ? `
                    <div class="vp-presets">
                      ${presets
                        .map(
                          (presetVal) => `
                            <button
                              type="button"
                              class="vp-preset-chip ${Math.abs(selectedTemp - presetVal) < 0.05 ? "is-active" : ""}"
                              data-vp-preset="${presetVal}"
                            >
                              <ha-ripple></ha-ripple>
                              <span>${escapeHtml(`${presetVal}°`)}</span>
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  `
                  : ""
              }
            </div>
          `
          : ""
      }
      <div class="vp-actions">
        <button type="button" class="vp-btn is-secondary" data-vp-cancel>
          <ha-ripple></ha-ripple>
          <span>${escapeHtml(translateDialog("dialog.cancel", language))}</span>
        </button>
        <button type="button" class="vp-btn is-primary" data-vp-confirm>
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:car-defrost-front"></ha-icon>
          <span>${escapeHtml(translateDialog("dialog.start", language))}</span>
        </button>
      </div>
    </div>
  `;

  const syncTempUi = () => {
    if (!supportsTemp || selectedTemp === null) {
      return;
    }
    const valueEl = shadow.querySelector("[data-vp-value]");
    if (valueEl) {
      valueEl.textContent = formatVehicleTemperature(selectedTemp, unit);
    }
    const sliderEl = shadow.querySelector("[data-vp-slider]");
    const ratio = ratioFromTemp(selectedTemp);
    if (sliderEl) {
      sliderEl.style.setProperty("--slider-ratio", ratio.toFixed(4));
      sliderEl.style.setProperty("--slider-pct", `${(ratio * 100).toFixed(1)}%`);
      sliderEl.setAttribute("aria-valuenow", String(selectedTemp));
      sliderEl.setAttribute("data-value", String(selectedTemp));
    }
    const downBtn = shadow.querySelector('[data-vp-step="down"]');
    const upBtn = shadow.querySelector('[data-vp-step="up"]');
    if (downBtn) downBtn.disabled = selectedTemp <= minTemp;
    if (upBtn) upBtn.disabled = selectedTemp >= maxTemp;
    shadow.querySelectorAll("[data-vp-preset]").forEach((btn) => {
      const presetNum = Number(btn.getAttribute("data-vp-preset"));
      btn.classList.toggle("is-active", Math.abs(selectedTemp - presetNum) < 0.05);
    });
  };

  if (supportsTemp) {
    syncTempUi();

    shadow.querySelector('[data-vp-step="down"]')?.addEventListener("click", () => {
      triggerHaptic("selection");
      selectedTemp = snapTemp(selectedTemp - step, minTemp, maxTemp, step);
      syncTempUi();
    });
    shadow.querySelector('[data-vp-step="up"]')?.addEventListener("click", () => {
      triggerHaptic("selection");
      selectedTemp = snapTemp(selectedTemp + step, minTemp, maxTemp, step);
      syncTempUi();
    });
    shadow.querySelectorAll("[data-vp-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.getAttribute("data-vp-preset"));
        if (!Number.isFinite(val)) return;
        triggerHaptic("selection");
        selectedTemp = snapTemp(val, minTemp, maxTemp, step);
        syncTempUi();
      });
    });

    const sliderEl = shadow.querySelector("[data-vp-slider]");
    if (sliderEl) {
      bindAxisLockedSlider(sliderEl, {
        min: minTemp,
        max: maxTemp,
        step,
        onInput: (val) => {
          selectedTemp = snapTemp(val, minTemp, maxTemp, step);
          syncTempUi();
        },
        onCommit: (val) => {
          triggerHaptic("selection");
          selectedTemp = snapTemp(val, minTemp, maxTemp, step);
          syncTempUi();
        },
      });
      sliderEl.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "ArrowLeft" || keyEvent.key === "ArrowDown") {
          keyEvent.preventDefault();
          selectedTemp = snapTemp(selectedTemp - step, minTemp, maxTemp, step);
          syncTempUi();
        } else if (keyEvent.key === "ArrowRight" || keyEvent.key === "ArrowUp") {
          keyEvent.preventDefault();
          selectedTemp = snapTemp(selectedTemp + step, minTemp, maxTemp, step);
          syncTempUi();
        }
      });
    }
  }

  shadow.querySelector("[data-vp-cancel]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    session.close({ animate: true });
  });

  shadow.querySelector("[data-vp-confirm]")?.addEventListener("click", async () => {
    if (isSubmitting) {
      return;
    }
    isSubmitting = true;
    const confirmBtn = shadow.querySelector("[data-vp-confirm]");
    if (confirmBtn) {
      confirmBtn.disabled = true;
    }
    triggerHaptic("medium");

    try {
      if (supportsTemp && selectedTemp !== null && vehicleKey) {
        writeSavedVehiclePreheatTemp(vehicleKey, selectedTemp);
      }
      await executeVehiclePreheat(hass, capabilities, {
        temperature: supportsTemp ? selectedTemp : null,
        vehicleKey,
      });
      const toastText =
        supportsTemp && selectedTemp !== null
          ? translateDialog("toast.started_with_temp", language, {
              name: vehicleName,
              temp: formatVehicleTemperature(selectedTemp, unit),
            })
          : translateDialog("toast.started", language, { name: vehicleName });
      showHassToast(hostElement || document.body, toastText, 3500);
      session.close({ animate: true });
      onStarted?.({ temperature: selectedTemp });
    } catch {
      isSubmitting = false;
      if (confirmBtn) {
        confirmBtn.disabled = false;
      }
      showHassToast(
        hostElement || document.body,
        translateDialog("toast.failed", language, { name: vehicleName }),
        3500
      );
    }
  });

  activePreheatSession = session;
  session.open({
    hass,
    contentNode: bodyHost,
  });
  const dialogEl = session.getDialogElement?.();
  if (dialogEl?.style) {
    dialogEl.style.setProperty("--ha-dialog-max-width", "440px");
  }
  return session;
}
