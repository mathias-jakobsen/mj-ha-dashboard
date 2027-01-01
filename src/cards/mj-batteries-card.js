/**
 * MJ Batteries Card (v35)
 * First-party visual battery health dashboard card for Home Assistant (zero HACS dependencies).
 *
 * Features:
 * - Auto-discovers all visible sensor.* and binary_sensor.* battery entities dynamically.
 * - Interactive health filter pills with live counts (All / Low / Medium / Healthy).
 * - Sort toggle between Lowest first (default) and Home Assistant Floor -> Area order.
 * - Responsive 2/3/4-column visual battery cards with color-coded horizontal level bars,
 *   short non-redundant device names, area subtitles, and 1-tap native more-info.
 * - Collapsible search bar with preserved focus, full en / da i18n, and getConfigForm().
 */

const FILTER_STORAGE_KEY = "mj_batteries_card_filter";
const SORT_STORAGE_KEY = "mj_batteries_card_sort";

import {
  consumeBatteriesFilterHandoff,
  readValidatedStorageString,
  writeStorageString,
} from "../strategy/helpers/storage.js";
import {
  getCardEnterCss,
  getFilterChipCss,
  getInteractiveTileCss,
  getMorphToolbarCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSearchToggleCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
  renderMorphSearchOverlayHtml,
} from "./shared/card_styles.js";
import {
  attachStripOverflowFade,
  escapeHtml,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  resolveFloorIcon,
  syncMorphToolbarState,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const VALID_BATTERY_FILTERS = new Set(["all", "low", "medium", "healthy"]);
const VALID_BATTERY_SORTS = new Set(["lowest", "area"]);

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Batteries card",
    "card.description": "Visual battery monitor with health filters, level bars, and lowest-first sorting.",
    "editor.low_battery_threshold": "Low battery threshold (%)",
    "editor.show_filters": "Show filter bar",
    "filter.all": "All",
    "filter.low": "Low",
    "filter.medium": "Medium",
    "filter.healthy": "Healthy",
    "sort.lowest": "Lowest",
    "sort.lowest_first": "Sort by lowest first",
    "sort.area": "Sort by area",
    "sort.toggle": "Sort order",
    "search.toggle": "Search batteries",
    "search.close": "Close search",
    "search.placeholder": "Filter by device or area...",
    "search.clear": "Clear search",
    "search.clear_filter": "Clear filter",
    "state.low": "Low",
    "state.ok": "OK",
    "group.other_areas": "House & system",
    "empty.no_batteries": "No matching batteries found.",
  },
  da: {
    "card.name": "MJ Batterikort",
    "card.description": "Visuel batterioversigt med statusfiltre, niveau-bjælker og laveste-først sortering.",
    "editor.low_battery_threshold": "Grænse for lavt batteri (%)",
    "editor.show_filters": "Vis filterlinje",
    "filter.all": "Alle",
    "filter.low": "Lavt",
    "filter.medium": "Mellem",
    "filter.healthy": "OK",
    "sort.lowest": "Laveste",
    "sort.lowest_first": "Sortér efter laveste først",
    "sort.area": "Sortér efter rum",
    "sort.toggle": "Sortering",
    "search.toggle": "Søg i batterier",
    "search.close": "Luk søgning",
    "search.placeholder": "Filtrer efter enhed eller rum...",
    "search.clear": "Ryd søgning",
    "search.clear_filter": "Fjern filter",
    "state.low": "Lavt",
    "state.ok": "OK",
    "group.other_areas": "Hus & system",
    "empty.no_batteries": "Ingen matchende batterier fundet.",
  },
};

function translate(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

function stripRedundantPrefixes(rawName, areaName) {
  let text = String(rawName || "").trim();
  if (!text) {
    return "";
  }
  if (areaName) {
    const areaLower = areaName.trim().toLowerCase();
    const textLower = text.toLowerCase();
    if (textLower.startsWith(areaLower) && text.length > areaLower.length) {
      const candidate = text
        .slice(areaLower.length)
        .replace(/^[\s\-–—·:]+/, "")
        .trim();
      if (candidate) {
        text = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }
  const withoutBatterySuffix = text
    .replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i, "")
    .trim();
  return withoutBatterySuffix || text;
}

function resolveBatteryIcon(numericLevel, isBinaryLow) {
  if (isBinaryLow) {
    return "mdi:battery-alert";
  }
  if (numericLevel === null) {
    return "mdi:battery-check";
  }
  if (numericLevel <= 10) return "mdi:battery-alert";
  if (numericLevel <= 20) return "mdi:battery-20";
  if (numericLevel <= 30) return "mdi:battery-30";
  if (numericLevel <= 40) return "mdi:battery-40";
  if (numericLevel <= 50) return "mdi:battery-50";
  if (numericLevel <= 60) return "mdi:battery-60";
  if (numericLevel <= 70) return "mdi:battery-70";
  if (numericLevel <= 80) return "mdi:battery-80";
  if (numericLevel <= 90) return "mdi:battery-90";
  return "mdi:battery";
}

class MjBatteriesCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._hassThrottleTimer = null;
    this._activeFilter = readValidatedStorageString(FILTER_STORAGE_KEY, VALID_BATTERY_FILTERS, "all");
    this._sortMode = readValidatedStorageString(SORT_STORAGE_KEY, VALID_BATTERY_SORTS, "lowest");
    this._applyPendingFilterHandoff();
    this._searchOpen = false;
    this._searchQuery = "";
    this._lastSignature = "";
    this._shellMounted = false;
    this._stripOverflowCleanup = null;
  }

  _applyPendingFilterHandoff() {
    const handoffFilter = consumeBatteriesFilterHandoff();
    if (handoffFilter && VALID_BATTERY_FILTERS.has(handoffFilter)) {
      this._activeFilter = handoffFilter;
      this._lastSignature = "";
      return true;
    }
    return false;
  }

  connectedCallback() {
    this._applyPendingFilterHandoff();
    triggerCardMountFade(this);
    if (this._shellMounted && !this._stripOverflowCleanup) {
      const stripEl = this.shadowRoot?.getElementById("batt-filter-strip");
      if (stripEl) {
        this._stripOverflowCleanup = attachStripOverflowFade(stripEl);
      }
    }
    if (this._hass) {
      this._render();
    }
  }

  disconnectedCallback() {
    if (this._closeSortMenu) {
      this._closeSortMenu();
      this._closeSortMenu = null;
    }
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
  }

  _writeStorage(key, value) {
    writeStorageString(key, value);
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: "low_battery_threshold",
          selector: { number: { min: 5, max: 50, step: 5, unit_of_measurement: "%" } },
        },
        { name: "show_filters", selector: { boolean: {} } },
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
      low_battery_threshold: 20,
      show_filters: true,
    };
  }

  setConfig(config) {
    this._config = {
      low_battery_threshold: 20,
      show_filters: true,
      excluded_entities: [],
      excluded_areas: [],
      excluded_labels: [],
      ...(config || {}),
    };
    this._applyPendingFilterHandoff();
    this._lastSignature = "";
    if (this._hass) {
      this._render();
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }
    if (!this._lastSignature) {
      this._render();
      return;
    }
    if (!this.isConnected) {
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (this.isConnected && this._hass) {
        this._render();
      }
    }, 350);
  }

  _collectBatteries() {
    const hass = this._hass;
    if (!hass?.states) {
      return [];
    }
    const lowThreshold = Number(this._config.low_battery_threshold ?? 20);
    const excludedEntities = new Set(this._config.excluded_entities || []);
    const excludedAreas = new Set(this._config.excluded_areas || []);
    const excludedLabels = new Set(this._config.excluded_labels || []);
    const entities = hass.entities || {};
    const devices = hass.devices || {};
    const areas = hass.areas || {};
    const floors = hass.floors || {};

    const floorOrder = new Map(
      Object.values(floors).map((floor, idx) => [floor.floor_id, idx])
    );
    const areaOrder = new Map(
      Object.values(areas).map((area, idx) => [area.area_id, idx])
    );

    const hasRegistryEntities = Object.keys(entities).length > 0;
    const batteryCacheKey = `${(this._config.excluded_entities || []).join(",")}|${(this._config.excluded_areas || []).join(",")}|${(this._config.excluded_labels || []).join(",")}`;
    let candidateEntries = null;
    if (
      hasRegistryEntities &&
      this._batteryDiscoveryCache &&
      this._batteryDiscoveryCache.cacheKey === batteryCacheKey &&
      this._batteryDiscoveryCache.entitiesRef === hass.entities &&
      this._batteryDiscoveryCache.devicesRef === hass.devices &&
      this._batteryDiscoveryCache.areasRef === hass.areas &&
      this._batteryDiscoveryCache.floorsRef === hass.floors
    ) {
      candidateEntries = this._batteryDiscoveryCache.entries;
    } else if (hasRegistryEntities) {
      candidateEntries = [];
      for (const entityId of Object.keys(entities)) {
        if (!entityId.startsWith("sensor.") && !entityId.startsWith("binary_sensor.")) {
          continue;
        }
        const stateObj = hass.states[entityId];
        if (stateObj?.attributes?.device_class !== "battery" || excludedEntities.has(entityId)) {
          continue;
        }
        const entityEntry = entities[entityId];
        if (
          entityEntry &&
          (entityEntry.hidden === true ||
            entityEntry.hidden_by != null ||
            entityEntry.disabled_by != null)
        ) {
          continue;
        }
        candidateEntries.push(entityId);
      }
      this._batteryDiscoveryCache = {
        cacheKey: batteryCacheKey,
        entitiesRef: hass.entities,
        devicesRef: hass.devices,
        areasRef: hass.areas,
        floorsRef: hass.floors,
        entries: candidateEntries,
      };
    }

    const records = [];
    const iterableEntries = candidateEntries
      ? candidateEntries.map((entityId) => [entityId, hass.states[entityId]])
      : Object.entries(hass.states);
    for (const [entityId, stateObj] of iterableEntries) {
      const isSensor = entityId.startsWith("sensor.");
      const isBinary = entityId.startsWith("binary_sensor.");
      if (!isSensor && !isBinary) {
        continue;
      }
      if (stateObj?.attributes?.device_class !== "battery") {
        continue;
      }
      if (excludedEntities.has(entityId)) {
        continue;
      }
      if (!stateObj || stateObj.state === "unknown" || stateObj.state === "unavailable") {
        continue;
      }

      const entityEntry = entities[entityId];
      if (
        entityEntry &&
        (entityEntry.hidden === true ||
          entityEntry.hidden_by != null ||
          entityEntry.disabled_by != null)
      ) {
        continue;
      }
      const deviceChain = [];
      let curDevId = entityEntry?.device_id || null;
      const seenDev = new Set();
      while (curDevId && !seenDev.has(curDevId) && deviceChain.length < 6) {
        seenDev.add(curDevId);
        const dev = devices[curDevId];
        if (!dev) break;
        deviceChain.push(dev);
        curDevId = dev.parent_device_id || null;
      }
      const deviceEntry = deviceChain[0] || null;
      const rootDeviceEntry = deviceChain[deviceChain.length - 1] || deviceEntry;
      if (deviceChain.some((dev) => dev.disabled_by != null)) {
        continue;
      }

      const labels = [
        ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
        ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
      ];
      if (labels.some((labelId) => excludedLabels.has(labelId))) {
        continue;
      }
      // Exclude vehicle traction batteries from house sensor battery monitor.
      if (labels.some((labelId) => String(labelId).toLowerCase().includes("vehicle"))) {
        continue;
      }

      const inheritedDeviceArea = deviceChain.find((dev) => dev.area_id)?.area_id || "";
      const areaId = entityEntry?.area_id || inheritedDeviceArea;
      if (areaId && excludedAreas.has(areaId)) {
        continue;
      }
      const areaEntry = areaId ? areas[areaId] : null;
      const areaName = areaEntry?.name || "";
      const floorRank =
        areaEntry?.floor_id && floorOrder.has(areaEntry.floor_id)
          ? floorOrder.get(areaEntry.floor_id)
          : 999;
      const areaRank = areaId && areaOrder.has(areaId) ? areaOrder.get(areaId) : 999;

      const rawDeviceName =
        rootDeviceEntry?.name_by_user ||
        rootDeviceEntry?.name ||
        deviceEntry?.name_by_user ||
        deviceEntry?.name ||
        "";
      const friendlyName = stateObj.attributes?.friendly_name || entityId;
      const displayName = stripRedundantPrefixes(rawDeviceName || friendlyName, areaName);

      let numericLevel = null;
      let isBinaryLow = false;
      let bucket = "healthy";
      let sortValue = 100;
      let barPercent = 100;

      if (isSensor) {
        const parsed = Number(stateObj.state);
        if (Number.isNaN(parsed)) {
          continue;
        }
        numericLevel = Math.max(0, Math.min(100, Math.round(parsed)));
        sortValue = numericLevel;
        barPercent = numericLevel;
        if (numericLevel <= lowThreshold) {
          bucket = "low";
        } else if (numericLevel <= Math.max(lowThreshold + 20, 40)) {
          bucket = "medium";
        } else {
          bucket = "healthy";
        }
      } else {
        isBinaryLow = stateObj.state === "on";
        bucket = isBinaryLow ? "low" : "healthy";
        sortValue = isBinaryLow ? 0 : 101;
        barPercent = isBinaryLow ? 10 : 100;
      }

      records.push({
        entityId,
        name: displayName,
        friendlyName,
        areaId,
        areaName,
        floorRank,
        areaRank,
        numericLevel,
        isBinaryLow,
        bucket,
        sortValue,
        barPercent,
        icon: resolveBatteryIcon(numericLevel, isBinaryLow),
      });
    }

    return records;
  }

  _renderBatteryCardHtml(record, language) {
    const valueText =
      record.numericLevel !== null
        ? `${record.numericLevel}%`
        : translate(record.isBinaryLow ? "state.low" : "state.ok", language);
    const rippleColor =
      record.bucket === "low"
        ? "var(--red-color, var(--error-color, #ef5350))"
        : record.bucket === "medium"
          ? "var(--warning-color, #ff9800)"
          : "var(--primary-text-color)";
    return `
      <button type="button" class="batt-card bucket-${record.bucket}" data-entity-id="${escapeHtml(record.entityId)}" style="--mj-ripple-color:${rippleColor};">
        <ha-ripple></ha-ripple>
        <div class="batt-top">
          <span class="batt-icon">
            <ha-icon icon="${escapeHtml(record.icon)}"></ha-icon>
          </span>
          <div class="batt-meta">
            <span class="batt-name">${escapeHtml(record.name)}</span>
            ${record.areaName ? `<span class="batt-area">${escapeHtml(record.areaName)}</span>` : ""}
          </div>
          <span class="batt-pct">${escapeHtml(valueText)}</span>
        </div>
        <div class="batt-bar">
          <div class="batt-bar-fill" style="width:${record.barPercent}%;"></div>
        </div>
      </button>
    `;
  }

  _syncStripOverflowFade() {
    const stripEl = this.shadowRoot?.querySelector(".filter-strip");
    if (!stripEl) {
      return;
    }
    const hasMoreLeft = stripEl.scrollLeft > 4;
    const hasMoreRight = stripEl.scrollLeft + stripEl.clientWidth < stripEl.scrollWidth - 4;
    stripEl.classList.toggle("has-more-left", hasMoreLeft);
    stripEl.classList.toggle("has-more-right", hasMoreRight);
  }

  _ensureShell() {
    if (this._shellMounted || !this.shadowRoot) {
      return;
    }
    this._shellMounted = true;
    const filterKeys = ["all", "low", "medium", "healthy"];
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar-group {
          display: flex;
          flex-direction: column;
        }
        .mj-morph-toolbar[hidden] {
          display: none;
        }
        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: nowrap;
        }
        ${getMorphToolbarCss()}
        .results-container.filter-fade {
          animation: mjFadeIn 140ms var(--mj-ease-decelerate, ease-out);
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding: 1px 0;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        ${getStripOverflowFadeCss(".filter-strip")}
        ${getFilterChipCss()}
        .filter-chip.chip-low.active {
          background: rgba(244, 67, 54, 0.16);
          border-color: rgba(244, 67, 54, 0.48);
          color: var(--error-color, #ef5350);
          --ha-ripple-color: var(--error-color, #ef5350);
        }
        .filter-chip.chip-low.active .chip-count {
          background: rgba(244, 67, 54, 0.22);
        }
        .filter-chip.chip-medium.active {
          background: rgba(255, 152, 0, 0.16);
          border-color: rgba(255, 152, 0, 0.48);
          color: var(--warning-color, #ff9800);
          --ha-ripple-color: var(--warning-color, #ff9800);
        }
        .filter-chip.chip-medium.active .chip-count {
          background: rgba(255, 152, 0, 0.22);
        }
        .filter-chip.chip-healthy.active {
          background: rgba(76, 175, 80, 0.16);
          border-color: rgba(76, 175, 80, 0.48);
          color: var(--green-color, #4caf50);
          --ha-ripple-color: var(--green-color, #4caf50);
        }
        .filter-chip.chip-healthy.active .chip-count {
          background: rgba(76, 175, 80, 0.22);
        }
        .toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        ${getSearchToggleCss(".search-toggle")}
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
          contain: layout style;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .group-heading ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .batt-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container (max-width: 360px) {
          .batt-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @container (min-width: 640px) {
          .batt-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @container (min-width: 960px) {
          .batt-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        .batt-card {
          appearance: none;
          width: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease;
        }
        ${getInteractiveTileCss(".batt-card", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .batt-card.bucket-low {
          border-color: rgba(244, 67, 54, 0.42);
          background:
            linear-gradient(135deg, rgba(244, 67, 54, 0.11), transparent 60%),
            var(--ha-card-background, var(--card-background-color));
        }
        .batt-card.bucket-medium {
          border-color: rgba(255, 152, 0, 0.34);
        }
        .batt-top {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .batt-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .bucket-low .batt-icon {
          background: rgba(var(--rgb-red-color, 244, 67, 54), 0.16);
          color: var(--red-color, var(--error-color, #ef5350));
        }
        .bucket-medium .batt-icon {
          background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.16);
          color: var(--orange-color, var(--warning-color, #ff9800));
        }
        .bucket-healthy .batt-icon {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.16);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .batt-meta {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .batt-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .batt-area {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .batt-pct {
          font-size: 13.5px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
        }
        .bucket-low .batt-pct {
          color: var(--red-color, var(--error-color, #ef5350));
        }
        .bucket-medium .batt-pct {
          color: var(--orange-color, var(--warning-color, #ff9800));
        }
        .bucket-healthy .batt-pct {
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .batt-bar {
          width: 100%;
          height: 6px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.22);
          overflow: hidden;
        }
        .batt-bar-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 260ms ease;
        }
        .bucket-low .batt-bar-fill {
          background: var(--error-color, #ef5350);
        }
        .bucket-medium .batt-bar-fill {
          background: var(--warning-color, #ff9800);
        }
        .bucket-healthy .batt-bar-fill {
          background: var(--green-color, var(--success-color, #4caf50));
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 24px 8px;
          text-align: center;
        }
        ${getReducedMotionCss()}
      </style>
      <div class="wrapper">
        <div class="mj-morph-toolbar" id="batt-toolbar">
          <div class="toolbar mj-morph-filters">
            <div class="filter-strip" id="batt-filter-strip">
            ${filterKeys
              .map(
                (key) => `
                  <button type="button" class="filter-chip chip-${key}" data-filter="${key}">
                    <ha-ripple></ha-ripple>
                    <span class="filter-chip-label chip-label"></span>
                    <span class="chip-count">0</span>
                  </button>
                `
              )
              .join("")}
          </div>
          <div class="toolbar-actions">
            <button
              type="button"
              class="search-toggle sort-toggle"
              id="batt-sort-menu"
              aria-haspopup="listbox"
              aria-expanded="false"
            >
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:sort-variant"></ha-icon>
            </button>
            <button type="button" class="search-toggle" id="batt-search-toggle" aria-expanded="false">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:magnify"></ha-icon>
            </button>
          </div>
          </div>
          ${renderMorphSearchOverlayHtml({
            overlayId: "batt-search-bar",
            inputId: "batt-search-input",
            backId: "batt-search-close",
            clearId: "batt-search-clear",
            filterPillId: "batt-clear-active-filter",
            inputClass: "search-input",
            isOpen: false,
          })}
        </div>
        <div class="results-container" id="batt-results"></div>
      </div>
    `;

    const stripEl = this.shadowRoot.getElementById("batt-filter-strip");
    if (stripEl) {
      this._stripOverflowCleanup?.();
      this._stripOverflowCleanup = attachStripOverflowFade(stripEl);
    }

    this.shadowRoot.querySelectorAll(".filter-chip").forEach((chipEl) => {
      chipEl.addEventListener("click", () => {
        const nextFilter = chipEl.getAttribute("data-filter") || "all";
        if (nextFilter === this._activeFilter) {
          return;
        }
        this._activeFilter = nextFilter;
        this._writeStorage(FILTER_STORAGE_KEY, nextFilter);
        this._animateNextResults = true;
        this._lastSignature = "";
        this._render();
      });
    });

    const sortMenuBtn = this.shadowRoot.getElementById("batt-sort-menu");
    sortMenuBtn?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (this._closeSortMenu) {
        this._closeSortMenu();
        this._closeSortMenu = null;
        return;
      }
      const language = resolveLanguage(this._config, this._hass);
      triggerHaptic("light");
      this._closeSortMenu = openTopLayerDropdownMenu({
        hostElement: this,
        triggerElement: sortMenuBtn,
        align: "right",
        minWidth: 230,
        maxWidth: 300,
        ariaLabel: translate("sort.toggle", language),
        items: [
          {
            value: "lowest",
            label: translate("sort.lowest_first", language),
            icon: "mdi:sort-ascending",
            selected: this._sortMode === "lowest",
          },
          {
            value: "area",
            label: translate("sort.area", language),
            icon: "mdi:home-group",
            selected: this._sortMode === "area",
          },
        ],
        onSelect: (chosenMode) => {
          const nextSort = chosenMode === "area" ? "area" : "lowest";
          if (nextSort === this._sortMode) {
            return;
          }
          triggerHaptic("selection");
          this._sortMode = nextSort;
          this._writeStorage(SORT_STORAGE_KEY, this._sortMode);
          this._animateNextResults = true;
          this._lastSignature = "";
          this._render();
        },
        onClose: () => {
          this._closeSortMenu = null;
        },
      });
    });

    const syncSearchOpenState = (shouldFocus = false) => {
      const showFilters = this._config.show_filters !== false;
      const isSearchVisible = Boolean(showFilters && this._searchOpen);
      const language = resolveLanguage(this._config, this._hass);
      const toolbarEl = this.shadowRoot.getElementById("batt-toolbar");
      const toggleBtn = this.shadowRoot.getElementById("batt-search-toggle");
      syncMorphToolbarState(toolbarEl, {
        isOpen: isSearchVisible,
        query: this._searchQuery,
        activeFilterLabel:
          this._activeFilter !== "all" ? translate(`filter.${this._activeFilter}`, language) : "",
        shouldFocus,
        toggleBtn,
      });
    };

    const closeAndClearSearch = () => {
      const hadQuery = Boolean(this._searchQuery);
      this._searchQuery = "";
      this._searchOpen = false;
      syncSearchOpenState(false);
      if (hadQuery) {
        this._lastSignature = "";
        this._render();
      }
    };

    this.shadowRoot.getElementById("batt-search-toggle")?.addEventListener("click", () => {
      if (this._searchOpen) {
        closeAndClearSearch();
      } else {
        this._searchOpen = true;
        syncSearchOpenState(true);
      }
    });

    this.shadowRoot.getElementById("batt-search-close")?.addEventListener("click", () => {
      triggerHaptic("selection");
      closeAndClearSearch();
    });

    this.shadowRoot.getElementById("batt-clear-active-filter")?.addEventListener("click", () => {
      if (this._activeFilter === "all") return;
      triggerHaptic("selection");
      this._activeFilter = "all";
      this._writeStorage(FILTER_STORAGE_KEY, "all");
      this._animateNextResults = true;
      this._lastSignature = "";
      this._render();
    });

    const inputEl = this.shadowRoot.getElementById("batt-search-input");
    if (inputEl) {
      inputEl.addEventListener("input", () => {
        this._searchQuery = inputEl.value;
        syncSearchOpenState(false);
        this._lastSignature = "";
        this._render();
      });
      inputEl.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeAndClearSearch();
        }
      });
    }

    this.shadowRoot.getElementById("batt-search-clear")?.addEventListener("click", () => {
      if (this._searchQuery) {
        this._searchQuery = "";
        syncSearchOpenState(true);
        this._lastSignature = "";
        this._render();
      } else {
        closeAndClearSearch();
      }
    });

    this.shadowRoot.getElementById("batt-results")?.addEventListener("click", (event) => {
      const cardEl = event.target?.closest?.(".batt-card");
      const entityId = cardEl?.getAttribute("data-entity-id");
      if (!entityId) {
        return;
      }
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId },
          bubbles: true,
          composed: true,
        })
      );
    });
  }

  _render() {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    this._ensureShell();

    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectBatteries();

    const sig = [
      language,
      this._config.show_filters !== false ? 1 : 0,
      this._activeFilter,
      this._sortMode,
      this._searchQuery,
      allRecords.map((r) => `${r.entityId}:${r.sortValue}:${r.bucket}`).join("|"),
    ].join("#");
    if (sig === this._lastSignature) {
      return;
    }
    this._lastSignature = sig;

    const counts = {
      all: allRecords.length,
      low: allRecords.filter((r) => r.bucket === "low").length,
      medium: allRecords.filter((r) => r.bucket === "medium").length,
      healthy: allRecords.filter((r) => r.bucket === "healthy").length,
    };

    const showFilters = this._config.show_filters !== false;
    const toolbarEl = this.shadowRoot.getElementById("batt-toolbar");
    if (toolbarEl) {
      toolbarEl.hidden = !showFilters;
    }

    if (showFilters) {
      this.shadowRoot.querySelectorAll(".filter-chip").forEach((chipEl) => {
        const key = chipEl.getAttribute("data-filter") || "all";
        chipEl.classList.toggle("active", this._activeFilter === key);
        const labelEl = chipEl.querySelector(".chip-label");
        const countEl = chipEl.querySelector(".chip-count");
        if (labelEl) {
          labelEl.textContent = translate(`filter.${key}`, language);
        }
        if (countEl) {
          countEl.textContent = String(counts[key] ?? 0);
        }
      });

      const sortMenuBtn = this.shadowRoot.getElementById("batt-sort-menu");
      if (sortMenuBtn) {
        sortMenuBtn.classList.toggle("active", this._sortMode === "area");
        const sortLabel = translate("sort.toggle", language);
        sortMenuBtn.setAttribute("aria-label", sortLabel);
        sortMenuBtn.setAttribute("title", sortLabel);
      }

      const searchToggle = this.shadowRoot.getElementById("batt-search-toggle");
      if (searchToggle) {
        searchToggle.classList.toggle("active", Boolean(this._searchOpen || this._searchQuery));
        searchToggle.setAttribute("aria-label", translate("search.toggle", language));
      }
    }

    if (toolbarEl) {
      const isSearchVisible = Boolean(showFilters && this._searchOpen);
      const inputEl = this.shadowRoot.getElementById("batt-search-input");
      if (inputEl) {
        inputEl.setAttribute("placeholder", translate("search.placeholder", language));
        inputEl.setAttribute("aria-label", translate("search.placeholder", language));
      }
      const closeBtn = this.shadowRoot.getElementById("batt-search-close");
      if (closeBtn) {
        const closeLabel = translate("search.close", language);
        closeBtn.setAttribute("aria-label", closeLabel);
        closeBtn.setAttribute("title", closeLabel);
      }
      const clearFilterBtn = this.shadowRoot.getElementById("batt-clear-active-filter");
      if (clearFilterBtn) {
        const clearFilterLabel = translate("search.clear_filter", language);
        clearFilterBtn.setAttribute("aria-label", clearFilterLabel);
        clearFilterBtn.setAttribute("title", clearFilterLabel);
      }
      const clearBtn = this.shadowRoot.getElementById("batt-search-clear");
      if (clearBtn) {
        const clearLabel = translate("search.clear", language);
        clearBtn.setAttribute("aria-label", clearLabel);
        clearBtn.setAttribute("title", clearLabel);
      }
      syncMorphToolbarState(toolbarEl, {
        isOpen: isSearchVisible,
        query: this._searchQuery,
        activeFilterLabel:
          this._activeFilter !== "all" ? translate(`filter.${this._activeFilter}`, language) : "",
        shouldFocus: false,
        toggleBtn: this.shadowRoot.getElementById("batt-search-toggle"),
      });
    }

    const query = this._searchQuery.trim().toLowerCase();
    const filtered = allRecords.filter((record) => {
      if (this._activeFilter !== "all" && record.bucket !== this._activeFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        record.name.toLowerCase().includes(query) ||
        record.areaName.toLowerCase().includes(query) ||
        record.friendlyName.toLowerCase().includes(query)
      );
    });

    let bodyHtml = "";
    if (filtered.length === 0) {
      bodyHtml = `<div class="empty-state">${escapeHtml(translate("empty.no_batteries", language))}</div>`;
    } else if (this._sortMode === "area") {
      const sorted = [...filtered].sort(
        (a, b) =>
          a.floorRank - b.floorRank ||
          a.areaRank - b.areaRank ||
          a.sortValue - b.sortValue ||
          a.name.localeCompare(b.name)
      );
      const floorsByKey = new Map();
      let hasAssignedFloors = false;
      for (const rec of sorted) {
        const areaObj = rec.areaId ? this._hass?.areas?.[rec.areaId] : null;
        const floorObj = areaObj?.floor_id ? this._hass?.floors?.[areaObj.floor_id] : null;
        if (floorObj) {
          hasAssignedFloors = true;
        }
        const floorKey = floorObj?.floor_id || "__other_floor__";
        if (!floorsByKey.has(floorKey)) {
          floorsByKey.set(floorKey, {
            floorId: floorObj?.floor_id || null,
            floorTitle: floorObj?.name || translate("group.other_areas", language),
            floorIcon: floorObj ? resolveFloorIcon(floorObj) : "mdi:home-group",
            areas: new Map(),
          });
        }
        const floorBucket = floorsByKey.get(floorKey);
        const areaKey = rec.areaId || "__other__";
        if (!floorBucket.areas.has(areaKey)) {
          const areaIcon = areaObj?.icon || "mdi:home-outline";
          floorBucket.areas.set(areaKey, {
            title: rec.areaName || translate("group.other_areas", language),
            icon: rec.areaId ? areaIcon : "mdi:home-group",
            isUnassigned: !rec.areaId,
            items: [],
          });
        }
        floorBucket.areas.get(areaKey).items.push(rec);
      }
      bodyHtml = Array.from(floorsByKey.values())
        .map((floorBucket) => {
          const floorHeaderHtml = hasAssignedFloors
            ? `<div class="floor-heading"><ha-icon icon="${escapeHtml(floorBucket.floorIcon)}"></ha-icon><span>${escapeHtml(floorBucket.floorTitle)}</span></div>`
            : "";
          const areaGroupsHtml = Array.from(floorBucket.areas.values())
            .map((group) => {
              const showAreaHeading = !(hasAssignedFloors && !floorBucket.floorId && group.isUnassigned && floorBucket.areas.size === 1);
              return `
                <div class="area-group">
                  ${
                    showAreaHeading
                      ? `<div class="group-heading"><ha-icon icon="${escapeHtml(group.icon)}"></ha-icon><span>${escapeHtml(group.title)}</span></div>`
                      : ""
                  }
                  <div class="batt-grid">
                    ${group.items.map((rec) => this._renderBatteryCardHtml(rec, language)).join("")}
                  </div>
                </div>
              `;
            })
            .join("");
          return `<div class="floor-section">${floorHeaderHtml}${areaGroupsHtml}</div>`;
        })
        .join("");
    } else {
      const sorted = [...filtered].sort(
        (a, b) => a.sortValue - b.sortValue || a.name.localeCompare(b.name)
      );
      bodyHtml = `
        <div class="batt-grid">
          ${sorted.map((rec) => this._renderBatteryCardHtml(rec, language)).join("")}
        </div>
      `;
    }

    const resultsEl = this.shadowRoot.getElementById("batt-results");
    if (resultsEl) {
      resultsEl.innerHTML = bodyHtml;
      if (this._animateNextResults) {
        this._animateNextResults = false;
        resultsEl.classList.remove("filter-fade");
        void resultsEl.offsetWidth;
        resultsEl.classList.add("filter-fade");
      }
    }

    window.requestAnimationFrame(() => this._syncStripOverflowFade());
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return {
      columns: "full",
      rows: "auto",
    };
  }
}

if (!customElements.get("mj-batteries-card")) {
  customElements.define("mj-batteries-card", MjBatteriesCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-batteries-card")) {
  window.customCards.push({
    type: "mj-batteries-card",
    name: "MJ Batteries card",
    description: "Visual battery monitor with health filters, level bars, and lowest-first sorting.",
    preview: false,
  });
}
