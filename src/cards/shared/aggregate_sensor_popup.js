/**
 * Native <ha-adaptive-dialog> drill-down popup for aggregate sensors
 * (Dynamic Areas temperature/humidity/illuminance aggregates and HA Core min_max sensors).
 *
 * Displays:
 * - Aggregate live value, aggregation method, min/max range, and 1-tap native History link.
 * - Embedded native 24h trend-graph tile for the aggregate sensor.
 * - Contextual Dark/Bright status and admin-gated native HA `entities` card for illuminance
 *   low/high thresholds when `darkness_mode` uses a lux sensor.
 * - Embedded native HA `entities` card listing all underlying physical source sensors
 *   (automatic live updates and 1-tap HA native More info).
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
} from "./card_styles.js";
import {
  buildEntitiesCardConfig,
  isDarknessModeUsingLuxSensor,
  mountNativeEntitiesCard,
  registerOpenPopupSyncer,
} from "./integration_settings_popup.js";
import {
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

  const darknessModeEntity = controller.configEntities.find(
    (item) => item.translationKey === "darkness_mode"
  )?.entityId;
  const darknessMode = darknessModeEntity
    ? String(hass.states?.[darknessModeEntity]?.state || "sensor_fallback_dark")
    : "sensor_fallback_dark";
  const usesLuxThresholds = isDarknessModeUsingLuxSensor(darknessMode);

  return {
    scopeName: controller.name || "",
    darkSensor: controller.darkSensor || scope.darkSensor || null,
    lowEntity: usesLuxThresholds ? lowEntity || null : null,
    highEntity: usesLuxThresholds ? highEntity || null : null,
  };
}

/**
 * Opens a native <ha-adaptive-dialog> drill-down popup for an aggregate sensor.
 *
 * @param {{ hostElement: HTMLElement, hass: Object, entityId: string, language?: string, options?: Object }} params
 * @returns {{ syncHass: Function, close: Function } | null}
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

  let currentHass = hass;
  const stateObj = currentHass.states?.[entityId];
  const title = stateObj?.attributes?.friendly_name || entityId;
  const unit = stateObj?.attributes?.unit_of_measurement || "";
  const methodLabel = info.method
    ? tr(`method.${info.method}`, language)
    : tr("method.aggregate", language);
  const darkContext = resolveMatchingDarkContext(currentHass, options, info);
  const showThresholdControls = Boolean(
    darkContext &&
      (darkContext.lowEntity || darkContext.highEntity) &&
      canViewIntegrationSettings(currentHass, options)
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
  dialogEl.hass = currentHass;

  const wrapper = document.createElement("div");
  wrapper.className = "mj-agg-popup-root";
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const formatRangeSubtitle = (aggInfo) => {
    const rText =
      aggInfo && aggInfo.minValue !== null && aggInfo.maxValue !== null
        ? `${aggInfo.minValue}${unit ? ` ${unit}` : ""} – ${aggInfo.maxValue}${unit ? ` ${unit}` : ""}`
        : "";
    return rText ? `${methodLabel} · ${tr("label.range", language)}: ${rText}` : methodLabel;
  };

  const darkState = darkContext?.darkSensor ? currentHass.states?.[darkContext.darkSensor]?.state : null;
  const isDark = darkState === "on";

  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        ${getMotionTokensCss()}
      }
      ${getNativeRippleSurfaceCss(".more-info-btn")}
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
        flex-shrink: 0;
      }
      .more-info-btn ha-icon {
        --mdc-icon-size: 16px;
      }
      .slot:empty {
        display: none;
      }
      .section-block {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin: 0 4px;
      }
      .section-title {
        font-size: 12px;
        font-weight: 600;
        color: var(--secondary-text-color);
        letter-spacing: 0.01em;
      }
      .dark-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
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
      .dark-pill ha-icon {
        --mdc-icon-size: 14px;
      }
    </style>
    <div class="body">
      <div class="summary-row">
        <div class="summary-main">
          <div class="summary-val" data-summary-val="1">${escapeHtml(formatStateValue(stateObj))}</div>
          <div class="summary-sub" data-summary-sub="1">${escapeHtml(formatRangeSubtitle(info))}</div>
        </div>
        <button type="button" class="more-info-btn" data-action="more-info">
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:chart-line"></ha-icon>
          <span>${escapeHtml(tr("label.more_info", language))}</span>
        </button>
      </div>
      <div class="slot" id="trend-slot"></div>
      ${
        darkContext && darkState !== null
          ? `
        <div class="section-block">
          <div class="section-head">
            <span class="section-title">${escapeHtml(tr("label.dark_status", language))}</span>
            <span class="dark-pill ${isDark ? "is-dark" : "is-bright"}" data-dark-pill="1">
              <ha-icon icon="${isDark ? "mdi:weather-night" : "mdi:weather-sunny"}"></ha-icon>
              <span>${escapeHtml(tr(isDark ? "status.dark" : "status.bright", language))}</span>
            </span>
          </div>
          ${showThresholdControls ? '<div class="slot" id="threshold-slot"></div>' : ""}
        </div>
      `
          : ""
      }
      <div class="section-block">
        <div class="section-head">
          <span class="section-title">${escapeHtml(tr("label.sources", language))}</span>
        </div>
        <div class="slot" id="sources-slot"></div>
      </div>
    </div>
  `;

  // 1. Mount embedded native 24h trend-graph tile
  let trendTileEl = null;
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
        tileEl.hass = currentHass;
        trendSlot.appendChild(tileEl);
        trendTileEl = tileEl;
      } catch {
        // Ignore if trend-graph tile is unavailable in test environment.
      }
    });
  }

  // 2. Mount native HA `entities` card for illuminance thresholds (admin-gated)
  let thresholdCardHandle = null;
  const thresholdSlot = shadow.getElementById?.("threshold-slot");
  if (thresholdSlot && showThresholdControls && darkContext) {
    const thresholdItems = [
      darkContext.lowEntity
        ? { entityId: darkContext.lowEntity, customLabel: tr("label.threshold_low", language) }
        : null,
      darkContext.highEntity
        ? { entityId: darkContext.highEntity, customLabel: tr("label.threshold_high", language) }
        : null,
    ].filter(Boolean);
    const thresholdCfg = buildEntitiesCardConfig(currentHass, thresholdItems, {
      scopePrefix: darkContext.scopeName,
    });
    thresholdCardHandle = mountNativeEntitiesCard(thresholdSlot, currentHass, thresholdCfg);
  }

  // 3. Mount native HA `entities` card for all underlying physical source sensors
  let sourcesCardHandle = null;
  const sourcesSlot = shadow.getElementById?.("sources-slot");
  if (sourcesSlot) {
    const sourcesCfg = buildEntitiesCardConfig(currentHass, info.sourceEntityIds);
    sourcesCardHandle = mountNativeEntitiesCard(sourcesSlot, currentHass, sourcesCfg);
  }

  // Bind More info button
  shadow.querySelector?.('[data-action="more-info"]')?.addEventListener("click", () => {
    triggerHaptic("light");
    openMoreInfo(hostElement, entityId);
  });

  // Live `hass` sync for summary value, dark pill, trend tile, and embedded native entities cards
  const syncHass = (nextHass) => {
    if (!nextHass || !dialogEl.isConnected) {
      return;
    }
    currentHass = nextHass;
    dialogEl.hass = nextHass;

    const nextStateObj = nextHass.states?.[entityId];
    const valEl = shadow.querySelector('[data-summary-val="1"]');
    if (valEl) {
      const nextVal = formatStateValue(nextStateObj);
      if (valEl.textContent !== nextVal) {
        valEl.textContent = nextVal;
      }
    }
    const nextInfo = getAggregateSensorInfo(nextHass, entityId);
    const subEl = shadow.querySelector('[data-summary-sub="1"]');
    if (subEl && nextInfo) {
      const nextSub = formatRangeSubtitle(nextInfo);
      if (subEl.textContent !== nextSub) {
        subEl.textContent = nextSub;
      }
    }

    if (darkContext?.darkSensor) {
      const pillEl = shadow.querySelector('[data-dark-pill="1"]');
      if (pillEl) {
        const nextIsDark = nextHass.states?.[darkContext.darkSensor]?.state === "on";
        pillEl.classList.toggle("is-dark", nextIsDark);
        pillEl.classList.toggle("is-bright", !nextIsDark);
        const iconEl = pillEl.querySelector("ha-icon");
        if (iconEl) {
          iconEl.setAttribute("icon", nextIsDark ? "mdi:weather-night" : "mdi:weather-sunny");
        }
        const labelEl = pillEl.querySelector("span");
        if (labelEl) {
          labelEl.textContent = tr(nextIsDark ? "status.dark" : "status.bright", language);
        }
      }
    }

    if (trendTileEl) {
      trendTileEl.hass = nextHass;
    }
    thresholdCardHandle?.updateHass(nextHass);
    sourcesCardHandle?.updateHass(nextHass);
  };

  const unregisterSync = registerOpenPopupSyncer(syncHass);

  dialogEl.appendChild(wrapper);

  const cleanup = () => {
    unregisterSync();
    thresholdCardHandle?.destroy();
    sourcesCardHandle?.destroy();
    trendTileEl = null;
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });

  const mountRoot = document.body || hostElement;
  mountRoot.appendChild(dialogEl);
  dialogEl.open = true;

  return {
    syncHass,
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}
