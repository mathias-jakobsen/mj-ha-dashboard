/**
 * Native <ha-adaptive-dialog> drill-down popup for aggregate sensors
 * (Dynamic Areas temperature/humidity/illuminance aggregates and HA Core min_max sensors).
 *
 * Displays:
 * - Aggregate live value, aggregation method, min/max range, and 1-tap native More info link.
 * - Embedded native 24h trend-graph tile for the aggregate sensor.
 * - Contextual Dark/Bright status and admin-gated low/high lux threshold sliders for illuminance.
 * - List of all underlying physical source sensors with live values and 1-tap native More info.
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
  loadSharedCardHelpers,
  openMoreInfo,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  canViewIntegrationSettings,
  discoverDynamicAreas,
  getAggregateSensorInfo,
} from "../../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "method.median": "Median",
    "method.mean": "Average",
    "method.min": "Minimum",
    "method.max": "Maximum",
    "method.aggregate": "Aggregate",
    "label.range": "Range",
    "label.sources": "Underlying sensors",
    "label.more_info": "History",
    "label.dark_status": "Darkness detection",
    "status.dark": "Dark",
    "status.bright": "Bright",
    "label.threshold_low": "Dark threshold low",
    "label.threshold_high": "Dark threshold high",
    "label.inherited": "Inherited",
    "label.custom": "Custom",
  },
  da: {
    "method.median": "Median",
    "method.mean": "Gennemsnit",
    "method.min": "Minimum",
    "method.max": "Maksimum",
    "method.aggregate": "Aggregat",
    "label.range": "Spænd",
    "label.sources": "Underliggende sensorer",
    "label.more_info": "Historik",
    "label.dark_status": "Mørkeregistrering",
    "status.dark": "Mørkt",
    "status.bright": "Lyst",
    "label.threshold_low": "Mørkegrænse lav",
    "label.threshold_high": "Mørkegrænse høj",
    "label.inherited": "Arvet",
    "label.custom": "Tilpasset",
  },
};

function tr(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

function formatStateValue(stateObj) {
  if (!stateObj) {
    return "--";
  }
  const raw = String(stateObj.state ?? "");
  if (raw === "unknown" || raw === "unavailable" || raw === "") {
    return "--";
  }
  const unit = stateObj.attributes?.unit_of_measurement || "";
  return unit ? `${raw} ${unit}` : raw;
}

function resolveMatchingDarkContext(hass, options, aggregateInfo) {
  if (!aggregateInfo || aggregateInfo.deviceClass !== "illuminance") {
    return null;
  }
  const da = discoverDynamicAreas(hass, options);
  if (!da.enabled) {
    return null;
  }
  const scopeKey =
    aggregateInfo.scopeType === "house"
      ? "house"
      : aggregateInfo.scopeType && aggregateInfo.scopeId
        ? `${aggregateInfo.scopeType}:${aggregateInfo.scopeId}`
        : null;
  let scope = scopeKey ? da.scopesByKey.get(scopeKey) || null : null;
  if (!scope) {
    const entityEntry = hass?.entities?.[aggregateInfo.entityId];
    if (entityEntry?.device_id) {
      scope = da.scopesByDeviceId.get(entityEntry.device_id) || null;
    }
  }
  if (!scope) {
    return null;
  }
  // If an area is controlled by a custom zone, resolve the zone's dark sensor & thresholds
  let controller = scope;
  if (scope.scopeType === "area" && scope.scopeId) {
    const zone = da.zoneScopeByAreaId.get(scope.scopeId);
    if (zone) {
      controller = zone;
    }
  }
  const lowEntity = controller.configEntities.find(
    (item) => item.translationKey === "dark_threshold_low"
  )?.entityId;
  const highEntity = controller.configEntities.find(
    (item) => item.translationKey === "dark_threshold_high"
  )?.entityId;

  return {
    darkSensor: controller.darkSensor || scope.darkSensor || null,
    lowEntity: lowEntity || null,
    highEntity: highEntity || null,
  };
}

/**
 * Opens a native <ha-adaptive-dialog> drill-down popup for an aggregate sensor.
 *
 * @param {{ hostElement: HTMLElement, hass: Object, entityId: string, language?: string, options?: Object }} params
 * @returns {{ close: Function } | null}
 */
export function openAggregateSensorPopup({
  hostElement,
  hass,
  entityId,
  language = "en",
  options = {},
} = {}) {
  if (!hostElement || !hass || !entityId) {
    return null;
  }
  const info = getAggregateSensorInfo(hass, entityId);
  if (!info) {
    openMoreInfo(hostElement, entityId);
    return null;
  }

  const dialogTag = detectNativeDialogTag({ allowLegacyDialog: true });
  if (!dialogTag) {
    openMoreInfo(hostElement, entityId);
    return null;
  }

  const stateObj = hass.states?.[entityId];
  const title = stateObj?.attributes?.friendly_name || entityId;
  const unit = stateObj?.attributes?.unit_of_measurement || "";
  const methodLabel = info.method ? tr(`method.${info.method}`, language) : tr("method.aggregate", language);
  const darkContext = resolveMatchingDarkContext(hass, options, info);
  const showThresholdControls = Boolean(
    darkContext &&
      (darkContext.lowEntity || darkContext.highEntity) &&
      canViewIntegrationSettings(hass, options)
  );

  const dialogEl = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogEl, { tagName: dialogTag });
  dialogEl.setAttribute("width", "medium");
  dialogEl.setAttribute("flexcontent", "");
  dialogEl.setAttribute("header-title", title);
  dialogEl.headerTitle = title;
  dialogEl.setAttribute("header-subtitle", `${methodLabel} · ${info.sourceEntityIds.length}`);
  dialogEl.headerSubtitle = `${methodLabel} · ${info.sourceEntityIds.length}`;
  dialogEl.setAttribute("header-subtitle-position", "above");
  dialogEl.headerSubtitlePosition = "above";
  dialogEl.hass = hass;

  const wrapper = document.createElement("div");
  wrapper.className = "mj-agg-popup-root";
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const rangeText =
    info.minValue !== null && info.maxValue !== null
      ? `${info.minValue}${unit ? ` ${unit}` : ""} – ${info.maxValue}${unit ? ` ${unit}` : ""}`
      : "";

  const darkState = darkContext?.darkSensor ? hass.states?.[darkContext.darkSensor]?.state : null;
  const isDark = darkState === "on";

  const renderThresholdRow = (label, thresholdEntityId) => {
    if (!thresholdEntityId || !hass.states?.[thresholdEntityId]) {
      return "";
    }
    const st = hass.states[thresholdEntityId];
    const current = Number(st.state);
    const min = Number(st.attributes?.min ?? 0);
    const max = Math.min(Number(st.attributes?.max ?? 2000), 2000);
    const step = Number(st.attributes?.step ?? 10);
    const pct = Number.isFinite(current) && max > min ? Math.max(0, Math.min(100, ((current - min) / (max - min)) * 100)) : 0;
    const isInherited = st.attributes?.is_inherited === true;
    return `
      <div class="threshold-row" data-threshold-entity="${escapeHtml(thresholdEntityId)}" data-min="${min}" data-max="${max}" data-step="${step}">
        <div class="threshold-head">
          <span class="threshold-label">${escapeHtml(label)}</span>
          <span class="threshold-meta">
            <span class="inherit-pill ${isInherited ? "inherited" : "custom"}">${escapeHtml(tr(isInherited ? "label.inherited" : "label.custom", language))}</span>
            <span class="threshold-val">${Number.isFinite(current) ? `${Math.round(current)} lx` : "--"}</span>
          </span>
        </div>
        ${renderNativeSliderHtml({
          percent: pct,
          ariaLabel: label,
          accentColor: "var(--amber-color, var(--primary-color))",
        })}
      </div>
    `;
  };

  const sourcesHtml = info.sourceEntityIds
    .map((sourceId) => {
      const sourceState = hass.states?.[sourceId];
      const sourceName = sourceState?.attributes?.friendly_name || sourceId;
      const sourceIcon = sourceState?.attributes?.icon || stateObj?.attributes?.icon || "mdi:gauge";
      const sourceVal = formatStateValue(sourceState);
      return `
        <button type="button" class="source-row" data-source-id="${escapeHtml(sourceId)}">
          <ha-ripple></ha-ripple>
          <span class="source-icon"><ha-icon icon="${escapeHtml(sourceIcon)}"></ha-icon></span>
          <span class="source-name">${escapeHtml(sourceName)}</span>
          <span class="source-val">${escapeHtml(sourceVal)}</span>
          <ha-icon class="source-chevron" icon="mdi:chevron-right"></ha-icon>
        </button>
      `;
    })
    .join("");

  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        ${getMotionTokensCss()}
      }
      ${getNativeRippleSurfaceCss(".source-row, .more-info-btn")}
      ${getNativeSliderCss({ accentColor: "var(--amber-color, var(--primary-color))" })}
      ${getReducedMotionCss()}
      .body {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 4px 0 8px;
      }
      .summary-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      }
      .summary-main {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .summary-val {
        font-size: 24px;
        font-weight: 600;
        color: var(--primary-text-color);
        line-height: 1.2;
      }
      .summary-sub {
        font-size: 12px;
        color: var(--secondary-text-color);
      }
      .more-info-btn {
        position: relative;
        overflow: hidden;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 34px;
        padding: 0 12px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
        border-radius: 999px;
        background: var(--ha-card-background, var(--card-background-color));
        color: var(--primary-text-color);
        font: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
      }
      .more-info-btn ha-icon {
        --mdc-icon-size: 16px;
      }
      .trend-slot:empty {
        display: none;
      }
      .section-title {
        font-size: 12px;
        font-weight: 600;
        color: var(--secondary-text-color);
        letter-spacing: 0.02em;
        margin: 2px 2px 6px;
      }
      .dark-box {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px 14px;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      }
      .dark-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .dark-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }
      .dark-pill.is-dark {
        background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.16);
        color: var(--indigo-color, var(--primary-color));
      }
      .dark-pill.is-bright {
        background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.18);
        color: var(--amber-color, #b28704);
      }
      .threshold-row {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .threshold-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 13px;
      }
      .threshold-label {
        color: var(--primary-text-color);
        font-weight: 500;
      }
      .threshold-meta {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .threshold-val {
        font-weight: 600;
        color: var(--primary-text-color);
        min-width: 52px;
        text-align: right;
      }
      .inherit-pill {
        font-size: 11px;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(127, 127, 127, 0.14);
        color: var(--secondary-text-color);
      }
      .inherit-pill.custom {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
        color: var(--primary-color);
      }
      .source-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .source-row {
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.16));
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--ha-card-background, var(--card-background-color));
        color: var(--primary-text-color);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .source-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
        color: var(--primary-color);
        flex-shrink: 0;
      }
      .source-icon ha-icon {
        --mdc-icon-size: 18px;
      }
      .source-name {
        flex: 1;
        min-width: 0;
        font-size: 14px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .source-val {
        font-size: 14px;
        font-weight: 600;
        color: var(--primary-text-color);
        flex-shrink: 0;
      }
      .source-chevron {
        --mdc-icon-size: 18px;
        color: var(--secondary-text-color);
        flex-shrink: 0;
      }
    </style>
    <div class="body">
      <div class="summary-row">
        <div class="summary-main">
          <div class="summary-val">${escapeHtml(formatStateValue(stateObj))}</div>
          <div class="summary-sub">${escapeHtml(
            rangeText ? `${methodLabel} · ${tr("label.range", language)}: ${rangeText}` : methodLabel
          )}</div>
        </div>
        <button type="button" class="more-info-btn" data-action="more-info">
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:chart-line"></ha-icon>
          <span>${escapeHtml(tr("label.more_info", language))}</span>
        </button>
      </div>
      <div class="trend-slot" id="trend-slot"></div>
      ${
        darkContext && darkState !== null
          ? `
        <div class="dark-box">
          <div class="dark-head">
            <span class="section-title" style="margin:0;">${escapeHtml(tr("label.dark_status", language))}</span>
            <span class="dark-pill ${isDark ? "is-dark" : "is-bright"}">
              <ha-icon icon="${isDark ? "mdi:weather-night" : "mdi:weather-sunny"}" style="--mdc-icon-size:15px;"></ha-icon>
              <span>${escapeHtml(tr(isDark ? "status.dark" : "status.bright", language))}</span>
            </span>
          </div>
          ${showThresholdControls ? renderThresholdRow(tr("label.threshold_low", language), darkContext.lowEntity) : ""}
          ${showThresholdControls ? renderThresholdRow(tr("label.threshold_high", language), darkContext.highEntity) : ""}
        </div>
      `
          : ""
      }
      <div>
        <div class="section-title">${escapeHtml(tr("label.sources", language))}</div>
        <div class="source-list">${sourcesHtml}</div>
      </div>
    </div>
  `;

  // Mount embedded native 24h trend-graph tile asynchronously when helpers are available
  const trendSlot = shadow.getElementById?.("trend-slot");
  if (trendSlot) {
    void loadSharedCardHelpers().then((helpers) => {
      if (!helpers || typeof helpers.createCardElement !== "function" || !dialogEl.isConnected) {
        return;
      }
      try {
        const tileEl = helpers.createCardElement({
          type: "tile",
          entity: entityId,
          features_position: "bottom",
          features: [{ type: "trend-graph" }],
        });
        tileEl.hass = hass;
        trendSlot.appendChild(tileEl);
      } catch {
        // Ignore if trend-graph tile is unavailable in test environment.
      }
    });
  }

  // Bind More info & source sensor rows
  shadow.querySelector?.('[data-action="more-info"]')?.addEventListener("click", () => {
    triggerHaptic("light");
    openMoreInfo(hostElement, entityId);
  });
  shadow.querySelectorAll?.(".source-row").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sourceId = btn.getAttribute("data-source-id");
      if (sourceId) {
        triggerHaptic("light");
        openMoreInfo(hostElement, sourceId);
      }
    });
  });

  // Bind live illuminance threshold sliders (admin-gated)
  shadow.querySelectorAll?.(".threshold-row").forEach((row) => {
    const thresholdEntityId = row.getAttribute("data-threshold-entity");
    const min = Number(row.getAttribute("data-min") || 0);
    const max = Number(row.getAttribute("data-max") || 2000);
    const step = Number(row.getAttribute("data-step") || 10);
    const track = row.querySelector(".mj-slider-track");
    const fill = row.querySelector(".mj-slider-fill");
    const valEl = row.querySelector(".threshold-val");
    if (!thresholdEntityId || !track) {
      return;
    }
    bindAxisLockedSlider(track, {
      onMove(ratio) {
        const rawVal = min + ratio * (max - min);
        const snapped = Math.max(min, Math.min(max, Math.round(rawVal / step) * step));
        if (fill) {
          fill.style.width = `${Math.max(0, Math.min(100, ((snapped - min) / (max - min)) * 100))}%`;
        }
        if (valEl) {
          valEl.textContent = `${Math.round(snapped)} lx`;
        }
      },
      onCommit(ratio) {
        const rawVal = min + ratio * (max - min);
        const snapped = Math.max(min, Math.min(max, Math.round(rawVal / step) * step));
        triggerHaptic("selection");
        hass.callService?.("number", "set_value", {
          entity_id: thresholdEntityId,
          value: snapped,
        });
      },
    });
  });

  dialogEl.appendChild(wrapper);

  const cleanup = () => {
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });

  const mountRoot = document.body || hostElement;
  mountRoot.appendChild(dialogEl);
  dialogEl.open = true;

  return {
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}
