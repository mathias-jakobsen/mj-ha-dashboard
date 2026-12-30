/**
 * MJ Sensors Card (v21)
 * Native Home Assistant sensor directory embedding genuine Home Assistant `tile` cards
 * with `trend-graph` footers via `window.loadCardHelpers()` and persistent DOM node caching.
 *
 * Features:
 * - Dynamic device_class filter chips (persisted in localStorage) + Area vs. Highest-first sort.
 * - Discreet collapsible search bar with live filtering and zero keyboard flicker.
 * - Real embedded native `<hui-tile-card>` elements with `trend-graph` footers, semantic HA colors,
 *   smart non-redundant device/area naming, and graceful fallback when card helpers are unavailable.
 * - Responsive 2-column phone / 3-column Fold & tablet / 4-column desktop tile grid.
 * - 250 ms hass throttle + in-place `tileEl.hass` propagation (zero graph refetch on state ticks).
 */

import {
  getCardEnterCss,
  getExpandablePanelCss,
  getFilterChipCss,
  getInteractiveTileCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSearchToggleCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
  renderFilterChipHtml,
} from "./shared/card_styles.js";
import {
  collapseAggregateSensors,
  isRollupDynamicAreasAggregate,
  resolveSensorEffectiveAreaId,
} from "../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Sensors card",
    "card.description": "Filterable sensor directory embedding native HA tile cards with trend graphs and device names.",
    "filter.all": "All",
    "filter.temperature": "Temperature",
    "filter.illuminance": "Illuminance",
    "filter.humidity": "Humidity",
    "filter.air_quality": "Air quality",
    "filter.power_energy": "Power & energy",
    "filter.battery": "Battery",
    "filter.other": "Other",
    "sort.by_area": "By area",
    "sort.by_value": "Highest",
    "group.grouped": "Grouped",
    "group.all": "All",
    "menu.toggle": "View and sort",
    "menu.section_view": "View",
    "menu.section_sort": "Sort",
    "menu.grouped": "Grouped by device",
    "menu.grouped_sub": "Combine sensors from the same device",
    "menu.all": "All individual sensors",
    "menu.all_sub": "Show every sensor as its own tile",
    "menu.sort_area": "By area",
    "menu.sort_value": "Highest value",
    "group.other_areas": "Other sensors",
    "empty.no_sensors": "No sensors match this filter",
    "search.placeholder": "Search sensors...",
    "search.toggle": "Search sensors",
    "search.clear": "Clear search",
    "editor.show_filters": "Show device class filters",
    "editor.include_vehicles": "Include vehicle sensors",
  },
  da: {
    "card.name": "MJ Sensorkort",
    "card.description": "Filtrerbar sensoroversigt med ægte HA tile-kort, trend-grafer og enhedsnavne.",
    "filter.all": "Alle",
    "filter.temperature": "Temperatur",
    "filter.illuminance": "Lysniveau",
    "filter.humidity": "Fugtighed",
    "filter.air_quality": "Luftkvalitet",
    "filter.power_energy": "Strøm & energi",
    "filter.battery": "Batteri",
    "filter.other": "Øvrige",
    "sort.by_area": "Efter rum",
    "sort.by_value": "Højest",
    "group.grouped": "Grupperet",
    "group.all": "Alle",
    "menu.toggle": "Visning og sortering",
    "menu.section_view": "Visning",
    "menu.section_sort": "Sortering",
    "menu.grouped": "Grupperet pr. enhed",
    "menu.grouped_sub": "Saml sensorer fra samme enhed",
    "menu.all": "Alle enkelte sensorer",
    "menu.all_sub": "Vis hver sensor som eget kort",
    "menu.sort_area": "Efter rum",
    "menu.sort_value": "Højeste værdi",
    "group.other_areas": "Øvrige sensorer",
    "empty.no_sensors": "Ingen sensorer matcher dette filter",
    "search.placeholder": "Søg i sensorer...",
    "search.toggle": "Søg i sensorer",
    "search.clear": "Ryd søgning",
    "editor.show_filters": "Vis device class-filtre",
    "editor.include_vehicles": "Medtag bilsensorer",
  },
};

const FILTER_ORDER = [
  "all",
  "temperature",
  "illuminance",
  "humidity",
  "air_quality",
  "power_energy",
  "battery",
  "other",
];

const AIR_QUALITY_CLASSES = new Set([
  "aqi",
  "pm25",
  "pm10",
  "carbon_dioxide",
  "carbon_monoxide",
  "volatile_organic_compounds",
  "volatile_organic_compounds_parts",
  "nitrogen_dioxide",
  "ozone",
]);

const POWER_ENERGY_CLASSES = new Set([
  "power",
  "energy",
  "current",
  "voltage",
  "apparent_power",
  "reactive_power",
  "monetary",
]);

const CATEGORY_META = {
  temperature: {
    haColor: "red",
    icon: "mdi:thermometer",
    color: "var(--error-color, #f44336)",
    bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.14)",
  },
  illuminance: {
    haColor: "purple",
    icon: "mdi:brightness-6",
    color: "var(--purple-color, #ab47bc)",
    bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)",
  },
  humidity: {
    haColor: "light-blue",
    icon: "mdi:water-percent",
    color: "var(--info-color, #03a9f4)",
    bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.14)",
  },
  air_quality: {
    haColor: "teal",
    icon: "mdi:air-filter",
    color: "var(--teal-color, #26a69a)",
    bg: "rgba(38, 166, 154, 0.16)",
  },
  power_energy: {
    haColor: "amber",
    icon: "mdi:flash",
    color: "var(--state-light-active-color, #ffc107)",
    bg: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",
  },
  battery: {
    haColor: "green",
    icon: "mdi:battery",
    color: "var(--success-color, #4caf50)",
    bg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.14)",
  },
  other: {
    haColor: "primary",
    icon: "mdi:eye-outline",
    color: "var(--primary-color, #03a9f4)",
    bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",
  },
};

import { readValidatedStorageString, writeStorageString } from "../strategy/helpers/storage.js";
import {
  attachStripOverflowFade,
  escapeHtml,
  getDeviceHierarchy as getDeviceChain,
  loadSharedCardHelpers,
  openTopLayerDropdownMenu,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  resolveFloorIcon,
  stripAreaPrefix,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const FILTER_STORAGE_KEY = "mj_sensors_filter_v1";
const SORT_STORAGE_KEY = "mj_sensors_sort_v1";
const VALID_SORT_MODES = new Set(["area", "value"]);
const SHARED_SENSOR_TILE_CACHE = new Map();
const SHARED_SENSOR_TILE_CACHE_MAX = 140;

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

function classifySensorCategory(deviceClass) {
  const normalizedClass = String(deviceClass || "").toLowerCase();
  if (normalizedClass === "temperature") return "temperature";
  if (normalizedClass === "illuminance") return "illuminance";
  if (normalizedClass === "humidity") return "humidity";
  if (AIR_QUALITY_CLASSES.has(normalizedClass)) return "air_quality";
  if (POWER_ENERGY_CLASSES.has(normalizedClass)) return "power_energy";
  if (normalizedClass === "battery") return "battery";
  return "other";
}

function resolveBatteryStyle(numericValue) {
  if (numericValue === null) {
    return CATEGORY_META.battery;
  }
  if (numericValue <= 20) {
    return {
      haColor: "red",
      icon: "mdi:battery-alert",
      color: "var(--error-color, #f44336)",
      bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",
    };
  }
  if (numericValue <= 45) {
    return {
      haColor: "amber",
      icon: "mdi:battery-medium",
      color: "var(--warning-color, #ff9800)",
      bg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",
    };
  }
  return {
    haColor: "green",
    icon: "mdi:battery-high",
    color: "var(--success-color, #4caf50)",
    bg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.14)",
  };
}

function formatTimestampDisplay(rawString, language = "en") {
  const parsedDate = new Date(rawString);
  if (Number.isNaN(parsedDate.getTime())) {
    return rawString;
  }
  const hh = String(parsedDate.getHours()).padStart(2, "0");
  const mm = String(parsedDate.getMinutes()).padStart(2, "0");
  const timeText = `${hh}:${mm}`;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(
    parsedDate.getFullYear(),
    parsedDate.getMonth(),
    parsedDate.getDate()
  ).getTime();
  const dayDiff = Math.round((startOfTarget - startOfToday) / 86400000);

  if (dayDiff === 0) {
    return timeText;
  }
  if (dayDiff === -1) {
    return language === "da" ? `I går ${timeText}` : `Yesterday ${timeText}`;
  }
  if (dayDiff === 1) {
    return language === "da" ? `I morgen ${timeText}` : `Tomorrow ${timeText}`;
  }
  try {
    const locale = language === "da" ? "da-DK" : "en-GB";
    const datePart = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(
      parsedDate
    );
    return `${datePart} ${timeText}`;
  } catch {
    return `${parsedDate.getDate()}/${parsedDate.getMonth() + 1} ${timeText}`;
  }
}

function formatSensorDisplayValue(stateObject, language = "en") {
  const raw = stateObject?.state;
  const unit = stateObject?.attributes?.unit_of_measurement || "";
  const deviceClass = String(stateObject?.attributes?.device_class || "").toLowerCase();
  if (raw === undefined || raw === null || raw === "unknown" || raw === "unavailable") {
    return { display: String(raw || "—"), numeric: null };
  }
  const rawText = String(raw).trim();
  if (
    deviceClass === "timestamp" ||
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(rawText)
  ) {
    return { display: formatTimestampDisplay(rawText, language), numeric: null };
  }
  const parsed = Number(rawText);
  if (!Number.isNaN(parsed) && rawText !== "") {
    let formatted;
    if (unit === "%" || unit === "lx") {
      formatted = String(Math.round(parsed));
    } else if (Math.abs(parsed) >= 100) {
      formatted = String(Math.round(parsed));
    } else {
      formatted = String(Number(parsed.toFixed(1)));
    }
    return {
      display: unit === "%" ? `${formatted}%` : `${formatted} ${unit}`.trim(),
      numeric: parsed,
    };
  }
  const humanized = rawText.replace(/_/g, " ");
  const display =
    humanized.length > 0 && humanized === humanized.toLowerCase()
      ? humanized.charAt(0).toUpperCase() + humanized.slice(1)
      : humanized;
  return { display, numeric: null };
}

class MjSensorsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._cardHelpers = null;
    this._tileCache = new Map();
    this._activeFilter = readValidatedStorageString(FILTER_STORAGE_KEY, FILTER_ORDER, "all");
    this._sortMode = readValidatedStorageString(SORT_STORAGE_KEY, VALID_SORT_MODES, "area");
    this._searchOpen = false;
    this._searchQuery = "";
    this._lastLayoutSignature = "";
    this._hassThrottleTimer = null;
    this._stripOverflowCleanup = null;
    this._tileObserver = null;
    this._pendingSlotHydrators = new WeakMap();
    this._cachedSiblingsEntitiesRef = null;
    this._cachedSiblingsDevicesRef = null;
    this._cachedSiblingsByDeviceId = new Map();
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (!this._cardHelpers) {
      loadSharedCardHelpers().then((helpers) => {
        if (helpers && !this._cardHelpers) {
          this._cardHelpers = helpers;
          if (this.isConnected && this._hass) {
            this._lastLayoutSignature = "";
            this._render();
          }
        }
      });
    }
  }

  disconnectedCallback() {
    if (this._closeDisplayMenu) {
      this._closeDisplayMenu();
      this._closeDisplayMenu = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._tileObserver) {
      this._tileObserver.disconnect();
      this._tileObserver = null;
    }
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    this._tileCache.clear();
  }

  _writeStorage(key, value) {
    writeStorageString(key, value);
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "show_filters", selector: { boolean: {} } },
        { name: "include_vehicles", selector: { boolean: {} } },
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
      show_filters: true,
      include_vehicles: false,
    };
  }

  setConfig(config) {
    this._config = {
      show_filters: true,
      include_vehicles: false,
      excluded_entities: [],
      excluded_areas: [],
      excluded_labels: [],
      ...(config || {}),
    };
    this._lastLayoutSignature = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }

    // Immediately propagate live hass state to mounted native tiles and changed metric chips (zero flicker).
    if (this.isConnected && this.shadowRoot) {
      this.shadowRoot.querySelectorAll(".tile-slot").forEach((slotEl) => {
        const nativeTile = slotEl.firstElementChild;
        if (nativeTile && "hass" in nativeTile) {
          nativeTile.hass = hass;
        }
      });
      if (!this._lastMetricStates) {
        this._lastMetricStates = new Map();
      }
      let resolvedLanguage = null;
      this.shadowRoot.querySelectorAll(".metric-row-val[data-entity-id]").forEach((valEl) => {
        const eid = valEl.getAttribute("data-entity-id");
        const st = eid ? hass.states?.[eid] : null;
        if (st && this._lastMetricStates.get(eid) !== st) {
          this._lastMetricStates.set(eid, st);
          if (resolvedLanguage === null) {
            resolvedLanguage = resolveLanguage(this._config, hass);
          }
          const { display } = formatSensorDisplayValue(st, resolvedLanguage);
          if (valEl.textContent !== display) {
            valEl.textContent = display;
          }
        }
      });
    }

    if (!this._lastLayoutSignature) {
      this._lastLayoutSignature = this._computeLayoutSignature();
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
      if (!this.isConnected || !this._hass) {
        return;
      }
      const nextSignature = this._computeLayoutSignature();
      if (nextSignature !== this._lastLayoutSignature) {
        this._lastLayoutSignature = nextSignature;
        this._render();
      }
    }, 250);
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return {
      columns: "full",
      min_columns: 6,
    };
  }

  _collectSensors() {
    const hass = this._hass;
    if (!hass?.states || !hass?.entities) {
      return [];
    }

    const excludedEntities = new Set(this._config.excluded_entities || []);
    const excludedAreas = new Set(this._config.excluded_areas || []);
    const excludedLabels = new Set(this._config.excluded_labels || []);

    const areaOrderMap = new Map();
    Object.values(hass.areas || {}).forEach((areaEntry, index) => {
      if (areaEntry?.area_id) {
        areaOrderMap.set(areaEntry.area_id, index);
      }
    });

    const floorOrderMap = new Map();
    Object.values(hass.floors || {}).forEach((floorEntry, index) => {
      if (floorEntry?.floor_id) {
        floorOrderMap.set(floorEntry.floor_id, index);
      }
    });

    const records = [];

    for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
      if (!entityId.startsWith("sensor.")) {
        continue;
      }
      if (excludedEntities.has(entityId)) {
        continue;
      }
      if (
        entityEntry?.hidden === true ||
        entityEntry?.hidden_by != null ||
        entityEntry?.disabled_by != null
      ) {
        continue;
      }
      if (entityEntry?.entity_category === "diagnostic" || entityEntry?.entity_category === "config") {
        continue;
      }

      const deviceChain = [];
      let curDevId = entityEntry?.device_id || null;
      const seenDev = new Set();
      while (curDevId && !seenDev.has(curDevId) && deviceChain.length < 6) {
        seenDev.add(curDevId);
        const dev = hass.devices?.[curDevId];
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
      if (
        this._config.include_vehicles !== true &&
        labels.some((labelId) => String(labelId).toLowerCase().includes("vehicle"))
      ) {
        continue;
      }

      if (isRollupDynamicAreasAggregate(hass, entityId)) {
        continue;
      }

      const areaId = resolveSensorEffectiveAreaId(hass, entityId);
      if (areaId && excludedAreas.has(areaId)) {
        continue;
      }

      const stateObj = hass.states[entityId];
      if (!stateObj || stateObj.state === "unknown" || stateObj.state === "unavailable") {
        continue;
      }

      const deviceClass = stateObj.attributes?.device_class || "";
      const category = classifySensorCategory(deviceClass);
      const { display, numeric } = formatSensorDisplayValue(
        stateObj,
        resolveLanguage(this._config, hass)
      );
      const hasGraph =
        numeric !== null &&
        Boolean(stateObj.attributes?.unit_of_measurement || stateObj.attributes?.state_class);

      const areaEntry = areaId ? hass.areas?.[areaId] : null;
      const areaName = areaEntry?.name || "";
      const floorRank =
        areaEntry?.floor_id && floorOrderMap.has(areaEntry.floor_id)
          ? floorOrderMap.get(areaEntry.floor_id)
          : 999;
      const areaRank = areaId && areaOrderMap.has(areaId) ? areaOrderMap.get(areaId) : 999;

      const friendlyName = stateObj.attributes?.friendly_name || entityId;
      const rawSensorName = entityEntry?.name || entityEntry?.original_name || friendlyName;
      const shortName = stripAreaPrefix(rawSensorName, areaName);

      const rawDeviceName =
        rootDeviceEntry?.name_by_user ||
        rootDeviceEntry?.name ||
        deviceEntry?.name_by_user ||
        deviceEntry?.name ||
        "";
      const shortDeviceName = stripAreaPrefix(rawDeviceName, areaName);

      const visual =
        category === "battery"
          ? resolveBatteryStyle(numeric)
          : CATEGORY_META[category] || CATEGORY_META.other;

      records.push({
        entityId,
        deviceId: rootDeviceEntry?.id || entityEntry?.device_id || "",
        name: shortName,
        deviceName: shortDeviceName,
        friendlyName,
        areaId,
        areaName,
        floorRank,
        areaRank,
        category,
        display,
        numeric,
        hasGraph,
        icon: stateObj.attributes?.icon || visual.icon,
        haColor: visual.haColor,
        color: visual.color,
        bg: visual.bg,
      });
    }

    const collapseEnabled = this._showAllIndividual !== true;
    const recordsByArea = new Map();
    for (const record of records) {
      const bucketKey = record.areaId || "__unassigned__";
      if (!recordsByArea.has(bucketKey)) {
        recordsByArea.set(bucketKey, []);
      }
      recordsByArea.get(bucketKey).push(record);
    }

    const visibleSet = new Set();
    const aggregateInfoById = new Map();
    for (const areaRecords of recordsByArea.values()) {
      const { visibleEntityIds, aggregateInfoById: areaAggMap } = collapseAggregateSensors(
        hass,
        areaRecords.map((r) => r.entityId),
        { collapsed: collapseEnabled }
      );
      for (const eid of visibleEntityIds) {
        visibleSet.add(eid);
      }
      for (const [eid, info] of areaAggMap.entries()) {
        aggregateInfoById.set(eid, info);
      }
    }

    return records
      .filter((r) => visibleSet.has(r.entityId))
      .map((r) => {
        const aggregateInfo = aggregateInfoById.get(r.entityId) || null;
        return aggregateInfo ? { ...r, aggregateInfo } : r;
      });
  }

  _resolveTileTitle(record, showArea) {
    const isAreaNamedAggregate =
      Boolean(record.aggregateInfo) ||
      Boolean(
        record.areaName &&
          record.deviceName &&
          record.deviceName.trim().toLowerCase() === record.areaName.trim().toLowerCase()
      );
    let primaryLabel =
      !isAreaNamedAggregate && record.deviceName && record.deviceName.length <= 28
        ? record.deviceName
        : record.name;
    if (record.aggregateInfo && record.aggregateInfo.sourceEntityIds.length > 1) {
      primaryLabel = `${primaryLabel} · ${record.aggregateInfo.sourceEntityIds.length}`;
    }

    // When filtered to a single measurement category (e.g. Temperature), every card shares the same metric
    // so prioritizing the short device name avoids repeating "Temperature" on every tile.
    if (this._activeFilter !== "all" && this._activeFilter !== "other") {
      return showArea && record.areaName
        ? `${record.areaName} · ${primaryLabel}`
        : primaryLabel;
    }

    if (showArea && record.areaName) {
      return `${record.areaName} · ${primaryLabel}`;
    }

    return primaryLabel;
  }

  _getDeviceSiblingsIndex(hass) {
    const entitiesRegistry = hass?.entities || null;
    const devicesRegistry = hass?.devices || null;
    if (
      this._cachedSiblingsEntitiesRef === entitiesRegistry &&
      this._cachedSiblingsDevicesRef === devicesRegistry
    ) {
      return this._cachedSiblingsByDeviceId;
    }
    const index = new Map();
    if (entitiesRegistry) {
      for (const [sibEntityId, sibEntry] of Object.entries(entitiesRegistry)) {
        if (!sibEntry || sibEntry.disabled_by != null || !sibEntry.device_id) {
          continue;
        }
        const sibChain = getDeviceChain(hass, sibEntry.device_id);
        for (const dev of sibChain) {
          if (!index.has(dev.id)) {
            index.set(dev.id, []);
          }
          index.get(dev.id).push({ entityId: sibEntityId, entry: sibEntry });
        }
      }
    }
    this._cachedSiblingsEntitiesRef = entitiesRegistry;
    this._cachedSiblingsDevicesRef = devicesRegistry;
    this._cachedSiblingsByDeviceId = index;
    return index;
  }

  _resolveDeviceHeaderAppearance(deviceId, deviceName, orderedSensors) {
    const hass = this._hass;
    const lowerName = String(deviceName || "").toLowerCase();
    const firstEntityEntry = orderedSensors[0]?.entityId
      ? hass?.entities?.[orderedSensors[0].entityId]
      : null;
    const platformLower = String(firstEntityEntry?.platform || "").toLowerCase();

    // 1. Inspect primary sibling entities belonging to the same device via O(1) pre-indexed lookup.
    if (deviceId && hass?.entities) {
      const siblingDomains = new Set();
      const siblingBinaryClasses = new Set();
      let fanEntityIcon = "";

      const deviceSiblings = this._getDeviceSiblingsIndex(hass).get(deviceId) || [];
      for (const { entityId: sibEntityId, entry: sibEntry } of deviceSiblings) {
        const sibDomain = sibEntityId.split(".")[0];
        siblingDomains.add(sibDomain);
        const sibState = hass.states?.[sibEntityId];
        if (sibDomain === "fan" && (sibState?.attributes?.icon || sibEntry.icon)) {
          fanEntityIcon = sibState?.attributes?.icon || sibEntry.icon;
        }
        if (sibDomain === "binary_sensor") {
          const dc = sibState?.attributes?.device_class || "";
          if (dc) {
            siblingBinaryClasses.add(dc);
          }
        }
      }

      if (siblingDomains.has("fan")) {
        const isPurifier = lowerName.includes("purifier") || lowerName.includes("luftrenser") || lowerName.includes("air");
        return {
          icon: fanEntityIcon || (isPurifier ? "mdi:air-purifier" : "mdi:fan"),
          color: "var(--teal-color, #26a69a)",
          bg: "rgba(38, 166, 154, 0.16)",
        };
      }
      if (siblingDomains.has("climate")) {
        return { icon: "mdi:thermostat", color: "#ef5350", bg: "rgba(239, 83, 80, 0.16)" };
      }
      if (siblingDomains.has("camera")) {
        return { icon: "mdi:cctv", color: "#42a5f5", bg: "rgba(66, 165, 245, 0.16)" };
      }
      if (siblingDomains.has("media_player")) {
        return { icon: "mdi:speaker", color: "#4caf50", bg: "rgba(76, 175, 80, 0.16)" };
      }
      if (siblingDomains.has("light")) {
        return { icon: "mdi:lightbulb", color: "#ffb300", bg: "rgba(255, 179, 0, 0.16)" };
      }
      if (siblingDomains.has("lock")) {
        return { icon: "mdi:lock", color: "#42a5f5", bg: "rgba(66, 165, 245, 0.16)" };
      }
      if (siblingDomains.has("cover")) {
        return { icon: "mdi:window-shutter", color: "#42a5f5", bg: "rgba(66, 165, 245, 0.16)" };
      }
      if (siblingDomains.has("vacuum")) {
        return { icon: "mdi:robot-vacuum", color: "var(--teal-color, #26a69a)", bg: "rgba(38, 166, 154, 0.16)" };
      }
      if (siblingDomains.has("lawn_mower")) {
        return { icon: "mdi:robot-mower", color: "#4caf50", bg: "rgba(76, 175, 80, 0.16)" };
      }
      if (
        siblingBinaryClasses.has("presence") ||
        siblingBinaryClasses.has("occupancy") ||
        siblingBinaryClasses.has("motion")
      ) {
        return { icon: "mdi:motion-sensor", color: "#ffa726", bg: "rgba(255, 167, 38, 0.16)" };
      }
      if (
        siblingBinaryClasses.has("door") ||
        siblingBinaryClasses.has("window") ||
        siblingBinaryClasses.has("opening")
      ) {
        return { icon: "mdi:door", color: "#42a5f5", bg: "rgba(66, 165, 245, 0.16)" };
      }
      if (siblingDomains.has("device_tracker")) {
        return { icon: "mdi:cellphone", color: "#42a5f5", bg: "rgba(66, 165, 245, 0.16)" };
      }
    }

    // 2. Pure sensor integrations / services (backup, energy/tariff, air quality, presence/motion, weather).
    if (platformLower === "backup" || lowerName.includes("backup")) {
      return { icon: "mdi:cloud-check-outline", color: "#29b6f6", bg: "rgba(41, 182, 246, 0.16)" };
    }
    if (
      lowerName.includes("energi") ||
      lowerName.includes("energy") ||
      lowerName.includes("power") ||
      lowerName.includes("tariff") ||
      orderedSensors.every((s) => s.category === "power_energy")
    ) {
      return { icon: "mdi:lightning-bolt", color: "#ffb300", bg: "rgba(255, 179, 0, 0.16)" };
    }
    if (lowerName.includes("presence") || lowerName.includes("motion")) {
      return { icon: "mdi:motion-sensor", color: "#ffa726", bg: "rgba(255, 167, 38, 0.16)" };
    }
    if (lowerName.includes("purifier") || lowerName.includes("air quality")) {
      return { icon: "mdi:air-purifier", color: "var(--teal-color, #26a69a)", bg: "rgba(38, 166, 154, 0.16)" };
    }
    if (lowerName.includes("weather") || lowerName.includes("vejr")) {
      return { icon: "mdi:weather-partly-cloudy", color: "#42a5f5", bg: "rgba(66, 165, 245, 0.16)" };
    }

    // 3. Fallback to lead sensor icon or neutral chip icon.
    const leadSensor = orderedSensors[0];
    return {
      icon: leadSensor?.icon || "mdi:chip",
      color: leadSensor?.color || "var(--secondary-text-color)",
      bg: leadSensor?.bg || "rgba(127, 127, 127, 0.14)",
    };
  }

  _buildDeviceSensorCard(deviceName, sensorRecords) {
    const cardEl = document.createElement("div");
    cardEl.className = "device-sensor-card";
    const categoryOrder = {
      temperature: 1,
      humidity: 2,
      air_quality: 3,
      illuminance: 4,
      power_energy: 5,
      other: 6,
      battery: 7,
    };
    const orderedSensors = [...sensorRecords].sort(
      (a, b) => (categoryOrder[a.category] || 9) - (categoryOrder[b.category] || 9) || a.name.localeCompare(b.name)
    );
    const sharedDeviceId = orderedSensors.find((rec) => rec.deviceId)?.deviceId || null;
    const headerVisual = this._resolveDeviceHeaderAppearance(
      sharedDeviceId,
      deviceName,
      orderedSensors
    );
    const rowsHtml = orderedSensors
      .map((rec) => {
        const cleanedLabel = stripAreaPrefix(rec.name, deviceName) || rec.name;
        return `
          <button
            type="button"
            class="metric-row"
            data-entity-id="${escapeHtml(rec.entityId)}"
            title="${escapeHtml(rec.friendlyName)}"
          >
            <ha-ripple></ha-ripple>
            <span class="metric-row-icon" style="color:${rec.color};">
              <ha-icon icon="${escapeHtml(rec.icon)}"></ha-icon>
            </span>
            <span class="metric-row-label">${escapeHtml(cleanedLabel)}</span>
            <span class="metric-row-val" data-entity-id="${escapeHtml(rec.entityId)}">${escapeHtml(rec.display)}</span>
          </button>
        `;
      })
      .join("");
    cardEl.innerHTML = `
      <div class="device-card-head">
        <span class="device-card-badge" style="background:${headerVisual.bg}; color:${headerVisual.color};">
          <ha-icon icon="${escapeHtml(headerVisual.icon)}"></ha-icon>
        </span>
        <span class="device-card-title">${escapeHtml(deviceName)}</span>
        <span class="device-card-count">${orderedSensors.length}</span>
      </div>
      <div class="metric-list">${rowsHtml}</div>
    `;
    cardEl.querySelectorAll(".metric-row").forEach((rowEl) => {
      rowEl.addEventListener("click", () => {
        const entityId = rowEl.getAttribute("data-entity-id");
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
    });
    return cardEl;
  }

  _computeLayoutSignature() {
    const language = resolveLanguage(this._config, this._hass);
    const records = this._collectSensors();
    // Only rebuild DOM structure when entity membership, battery color bucket, or value-sort order changes.
    const digest =
      this._sortMode === "value"
        ? [...records]
            .sort((recordA, recordB) => (recordB.numeric ?? -Infinity) - (recordA.numeric ?? -Infinity))
            .map((record) => `${record.entityId}:${record.haColor}`)
            .join("|")
        : records
            .map((record) => `${record.entityId}:${record.haColor}`)
            .sort()
            .join("|");
    return `${language}#${this._cardHelpers ? 1 : 0}#${this._activeFilter}#${this._sortMode}#${this._showAllIndividual ? 1 : 0}#${this._searchQuery}#${digest}`;
  }

  _getTileCacheKey(record, showArea) {
    const tileTitle = this._resolveTileTitle(record, showArea);
    return {
      tileTitle,
      cacheKey: `${record.entityId}|${tileTitle}|${record.haColor}|${record.hasGraph ? 1 : 0}`,
    };
  }

  _peekCachedNativeTile(cacheKey) {
    const localCached = this._tileCache.get(cacheKey);
    if (localCached) {
      return localCached;
    }
    const sharedCached = SHARED_SENSOR_TILE_CACHE.get(cacheKey);
    if (
      sharedCached &&
      (!sharedCached.isConnected || sharedCached.getRootNode?.() === this.shadowRoot)
    ) {
      this._tileCache.set(cacheKey, sharedCached);
      return sharedCached;
    }
    return null;
  }

  _getOrCreateNativeTile(record, showArea) {
    if (!this._cardHelpers || typeof this._cardHelpers.createCardElement !== "function") {
      return null;
    }
    const { tileTitle, cacheKey } = this._getTileCacheKey(record, showArea);
    let tileElement = this._peekCachedNativeTile(cacheKey);
    if (!tileElement) {
      const tileConfig = {
        type: "tile",
        entity: record.entityId,
        name: tileTitle,
        color: record.haColor,
      };
      if (record.hasGraph) {
        tileConfig.features_position = "bottom";
        tileConfig.features = [{ type: "trend-graph" }];
      }
      try {
        tileElement = this._cardHelpers.createCardElement(tileConfig);
        this._tileCache.set(cacheKey, tileElement);
        if (
          SHARED_SENSOR_TILE_CACHE.size >= SHARED_SENSOR_TILE_CACHE_MAX &&
          !SHARED_SENSOR_TILE_CACHE.has(cacheKey)
        ) {
          const oldestKey = SHARED_SENSOR_TILE_CACHE.keys().next().value;
          if (oldestKey !== undefined) {
            SHARED_SENSOR_TILE_CACHE.delete(oldestKey);
          }
        }
        SHARED_SENSOR_TILE_CACHE.set(cacheKey, tileElement);
      } catch {
        return null;
      }
    }
    if (this._hass) {
      tileElement.hass = this._hass;
    }
    return tileElement;
  }

  _createFallbackTile(record, showArea) {
    const buttonEl = document.createElement("button");
    buttonEl.type = "button";
    buttonEl.className = "fallback-tile";
    const tileTitle = this._resolveTileTitle(record, showArea);
    buttonEl.innerHTML = `
      <ha-ripple></ha-ripple>
      <span class="fallback-icon" style="background: ${record.bg}; color: ${record.color};">
        <ha-icon icon="${escapeHtml(record.icon)}"></ha-icon>
      </span>
      <div class="fallback-info">
        <span class="fallback-name">${escapeHtml(tileTitle)}</span>
        <span class="fallback-value">${escapeHtml(record.display)}</span>
      </div>
    `;
    buttonEl.addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId: record.entityId },
          bubbles: true,
          composed: true,
        })
      );
    });
    return buttonEl;
  }

  _ensureTileObserver() {
    if (this._tileObserver) {
      this._tileObserver.disconnect();
      this._tileObserver = null;
    }
    if (typeof IntersectionObserver !== "function") {
      return null;
    }
    this._tileObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const slotEl = entry.target;
          this._tileObserver?.unobserve(slotEl);
          const hydrate = this._pendingSlotHydrators.get(slotEl);
          if (typeof hydrate === "function") {
            this._pendingSlotHydrators.delete(slotEl);
            hydrate();
          }
        }
      },
      { rootMargin: "220px 0px" }
    );
    return this._tileObserver;
  }

  _buildTileSlot(record, showArea) {
    const slotEl = document.createElement("div");
    slotEl.className = `tile-slot${record.hasGraph ? " is-graph-slot" : ""}`;
    const { cacheKey } = this._getTileCacheKey(record, showArea);
    const cachedTile = this._peekCachedNativeTile(cacheKey);
    if (cachedTile) {
      if (this._hass) {
        cachedTile.hass = this._hass;
      }
      slotEl.appendChild(cachedTile);
      return slotEl;
    }

    // Eagerly hydrate the first 8 visible graph tiles immediately so above-the-fold trend
    // graphs complete quickly without fighting a large batch of off-screen recorder queries.
    const shouldHydrateEagerly = record.hasGraph && (this._eagerGraphRemaining ?? 0) > 0;
    if (shouldHydrateEagerly) {
      this._eagerGraphRemaining -= 1;
    }

    // Defer remaining below-the-fold graph tiles until near viewport (220px ahead).
    if (record.hasGraph && !shouldHydrateEagerly && this._cardHelpers && this._tileObserver) {
      const fallbackTile = this._createFallbackTile(record, showArea);
      slotEl.appendChild(fallbackTile);
      this._pendingSlotHydrators.set(slotEl, () => {
        if (!slotEl.isConnected || !this.isConnected) {
          return;
        }
        const nativeTile = this._getOrCreateNativeTile(record, showArea);
        if (nativeTile) {
          slotEl.replaceChildren(nativeTile);
        }
      });
      this._tileObserver.observe(slotEl);
      return slotEl;
    }

    const tileEl = this._getOrCreateNativeTile(record, showArea) || this._createFallbackTile(record, showArea);
    slotEl.appendChild(tileEl);
    return slotEl;
  }

  _renderResultsInto(container, allRecords, language) {
    this._ensureTileObserver();
    this._eagerGraphRemaining = 8;
    container.innerHTML = "";
    const normalizedQuery = this._searchQuery.trim().toLowerCase();
    const filtered = allRecords.filter((record) => {
      if (this._activeFilter !== "all" && record.category !== this._activeFilter) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        record.name.toLowerCase().includes(normalizedQuery) ||
        record.deviceName.toLowerCase().includes(normalizedQuery) ||
        record.areaName.toLowerCase().includes(normalizedQuery) ||
        record.friendlyName.toLowerCase().includes(normalizedQuery)
      );
    });

    if (filtered.length === 0) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "empty-state";
      emptyEl.textContent = translate("empty.no_sensors", language);
      container.appendChild(emptyEl);
      return;
    }

    if (this._sortMode === "value") {
      const sortedByValue = [...filtered].sort((recordA, recordB) => {
        if (recordA.numeric !== null && recordB.numeric !== null) {
          return recordB.numeric - recordA.numeric;
        }
        if (recordA.numeric !== null) return -1;
        if (recordB.numeric !== null) return 1;
        return recordA.friendlyName.localeCompare(recordB.friendlyName);
      });
      const gridEl = document.createElement("div");
      gridEl.className = "sensor-grid";
      for (const record of sortedByValue) {
        gridEl.appendChild(this._buildTileSlot(record, true));
      }
      container.appendChild(gridEl);
      return;
    }

    const sortedForArea = [...filtered].sort(
      (recordA, recordB) =>
        recordA.floorRank - recordB.floorRank ||
        recordA.areaRank - recordB.areaRank ||
        recordA.name.localeCompare(recordB.name)
    );
    const floorsByKey = new Map();
    let hasAssignedFloors = false;
    for (const record of sortedForArea) {
      const areaObj = record.areaId ? this._hass?.areas?.[record.areaId] : null;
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
      const groupKey = record.areaId || "__other__";
      if (!floorBucket.areas.has(groupKey)) {
        const areaIcon = areaObj?.icon || "mdi:home-outline";
        floorBucket.areas.set(groupKey, {
          title: record.areaName || translate("group.other_areas", language),
          icon: record.areaId ? areaIcon : "mdi:home-group",
          isUnassigned: !record.areaId,
          items: [],
        });
      }
      floorBucket.areas.get(groupKey).items.push(record);
    }

    const useDeviceGrouping = this._activeFilter === "all" && this._sortMode === "area";

    for (const floorBucket of floorsByKey.values()) {
      const floorSectionEl = document.createElement("div");
      floorSectionEl.className = "floor-section";
      if (hasAssignedFloors) {
        const floorHeadingEl = document.createElement("div");
        floorHeadingEl.className = "floor-heading";
        floorHeadingEl.innerHTML = `<ha-icon icon="${escapeHtml(floorBucket.floorIcon)}"></ha-icon><span>${escapeHtml(floorBucket.floorTitle)}</span>`;
        floorSectionEl.appendChild(floorHeadingEl);
      }

      for (const group of floorBucket.areas.values()) {
        const groupEl = document.createElement("div");
        groupEl.className = "area-group";
        const showAreaHeading = !(hasAssignedFloors && !floorBucket.floorId && group.isUnassigned && floorBucket.areas.size === 1);
        if (showAreaHeading) {
          const headingEl = document.createElement("div");
          headingEl.className = "group-heading";
          headingEl.innerHTML = `<ha-icon icon="${escapeHtml(group.icon)}"></ha-icon><span>${escapeHtml(group.title)}</span>`;
          groupEl.appendChild(headingEl);
        }
        const gridEl = document.createElement("div");
        gridEl.className = "sensor-grid";

        if (useDeviceGrouping) {
          const byDevice = new Map();
          const aggregateStandalone = [];
          const standalone = [];
          for (const record of group.items) {
            if (record.aggregateInfo?.isDynamicAreas) {
              aggregateStandalone.push(record);
            } else if (record.deviceId && record.deviceName) {
              if (!byDevice.has(record.deviceId)) {
                byDevice.set(record.deviceId, { name: record.deviceName, items: [] });
              }
              byDevice.get(record.deviceId).items.push(record);
            } else {
              standalone.push(record);
            }
          }

          const multiSensorDevices = [];
          for (const devGroup of byDevice.values()) {
            if (devGroup.items.length >= 2) {
              multiSensorDevices.push(devGroup);
            } else {
              standalone.push(...devGroup.items);
            }
          }
          multiSensorDevices.sort((a, b) => a.name.localeCompare(b.name));

          for (const record of aggregateStandalone) {
            gridEl.appendChild(this._buildTileSlot(record, false));
          }
          for (const devGroup of multiSensorDevices) {
            gridEl.appendChild(this._buildDeviceSensorCard(devGroup.name, devGroup.items));
          }
          for (const record of standalone) {
            gridEl.appendChild(this._buildTileSlot(record, false));
          }
        } else {
          for (const record of group.items) {
            gridEl.appendChild(this._buildTileSlot(record, false));
          }
        }

        groupEl.appendChild(gridEl);
        floorSectionEl.appendChild(groupEl);
      }

      container.appendChild(floorSectionEl);
    }
  }

  _renderResultsOnly() {
    const container = this.shadowRoot?.querySelector(".results-container");
    if (!container) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectSensors();
    this._renderResultsInto(container, allRecords, language);
  }

  _render() {
    if (!this.shadowRoot) {
      return;
    }

    if (!this._cardHelpers) {
      loadSharedCardHelpers().then((helpers) => {
        if (helpers && !this._cardHelpers) {
          this._cardHelpers = helpers;
          if (this.isConnected && this._hass) {
            this._lastLayoutSignature = "";
            this._render();
          }
        }
      });
    }

    const previousScrollLeft = this.shadowRoot.querySelector(".filter-strip")?.scrollLeft || 0;
    const previousInput = this.shadowRoot.getElementById("search-input");
    const wasSearchFocused = Boolean(previousInput && this.shadowRoot.activeElement === previousInput);
    const selectionStart = previousInput?.selectionStart ?? null;
    const selectionEnd = previousInput?.selectionEnd ?? null;

    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectSensors();

    const categoryCounts = new Map();
    for (const record of allRecords) {
      categoryCounts.set(record.category, (categoryCounts.get(record.category) || 0) + 1);
    }

    const availableFilters = FILTER_ORDER.filter(
      (key) => key === "all" || (categoryCounts.get(key) || 0) > 0
    );
    if (this._hass?.states && !availableFilters.includes(this._activeFilter)) {
      this._activeFilter = "all";
    }

    const filterChipsHtml =
      this._config.show_filters !== false
        ? `
          <div class="toolbar-group">
          <div class="toolbar">
            <div class="filter-strip">
              ${availableFilters
                .map((filterKey) => {
                  const count = filterKey === "all" ? allRecords.length : categoryCounts.get(filterKey) || 0;
                  return renderFilterChipHtml({
                    label: translate(`filter.${filterKey}`, language),
                    count,
                    isActive: this._activeFilter === filterKey,
                    attrs: `data-filter="${filterKey}"`,
                  });
                })
                .join("")}
            </div>
            <div class="toolbar-actions">
              <button
                type="button"
                class="search-toggle display-toggle ${this._showAllIndividual || this._sortMode === "value" ? "active" : ""}"
                id="toggle-display-menu"
                aria-haspopup="listbox"
                aria-expanded="false"
                title="${escapeHtml(translate("menu.toggle", language))}"
                aria-label="${escapeHtml(translate("menu.toggle", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:tune-variant"></ha-icon>
              </button>
              <button
                type="button"
                class="search-toggle ${this._searchOpen || this._searchQuery ? "active" : ""}"
                id="toggle-search"
                aria-label="${escapeHtml(translate("search.toggle", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:magnify"></ha-icon>
              </button>
            </div>
          </div>
          <div class="search-expandable ${this._searchOpen ? "is-open" : ""}" id="search-expandable">
            <div class="search-expandable-inner">
              <div class="search-bar">
                <ha-icon icon="mdi:magnify"></ha-icon>
                <input
                  type="search"
                  class="search-input"
                  id="search-input"
                  tabindex="${this._searchOpen ? "0" : "-1"}"
                  value="${escapeHtml(this._searchQuery)}"
                  placeholder="${escapeHtml(translate("search.placeholder", language))}"
                />
                <button
                  type="button"
                  class="search-clear"
                  id="clear-search"
                  tabindex="${this._searchOpen ? "0" : "-1"}"
                  aria-label="${escapeHtml(translate("search.clear", language))}"
                >
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              </div>
            </div>
          </div>
          </div>
        `
        : "";

    const styleMarkup = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        .toolbar-group {
          display: flex;
          flex-direction: column;
        }
        ${getExpandablePanelCss(".search-expandable", ".search-expandable-inner", { openMarginTop: "10px" })}
        .results-container.filter-fade {
          animation: mjFadeIn 140ms var(--mj-ease-decelerate, ease-out);
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: nowrap;
        }
        .toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding-bottom: 2px;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        ${getStripOverflowFadeCss(".filter-strip")}
        ${getSearchToggleCss(".search-toggle")}
        .tile-slot.is-graph-slot {
          min-height: 112px;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.25)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .search-bar ha-icon {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          outline: none;
        }
        .search-clear {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          padding: 2px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        ${getFilterChipCss()}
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
        .sensor-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        @container (max-width: 360px) {
          .sensor-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @container (min-width: 640px) {
          .sensor-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @container (min-width: 1000px) {
          .sensor-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        .tile-slot {
          min-width: 0;
        }
        .tile-slot > * {
          display: block;
        }
        .fallback-tile {
          appearance: none;
          width: 100%;
          min-height: 56px;
          padding: 10px 12px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 10px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          transition: transform 90ms ease, background-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getInteractiveTileCss(".fallback-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .fallback-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .fallback-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .fallback-name {
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fallback-value {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .device-sensor-card {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 11px 12px 6px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          background: var(--ha-card-background, var(--card-background-color));
          min-width: 0;
        }
        .device-card-head {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-bottom: 4px;
        }
        .device-card-badge {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
        }
        .device-card-title {
          flex: 1;
          min-width: 0;
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .device-card-count {
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color);
          opacity: 0.8;
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
        }
        .metric-list {
          display: flex;
          flex-direction: column;
        }
        .metric-row {
          appearance: none;
          border: none;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          background: transparent;
          color: var(--primary-text-color);
          width: 100%;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 2px;
          font-family: inherit;
          text-align: left;
          cursor: pointer;
          min-width: 0;
          border-radius: 8px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease;
        }
        ${getNativeRippleSurfaceCss(".metric-row", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .metric-row:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: -2px;
        }
        .metric-row-icon {
          display: inline-flex;
          align-items: center;
          --mdc-icon-size: 15px;
          flex-shrink: 0;
        }
        .metric-row-label {
          flex: 1;
          min-width: 0;
          font-size: 12px;
          font-weight: 400;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .metric-row-val {
          flex-shrink: 0;
          max-width: 56%;
          font-size: 12px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: right;
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 20px 8px;
          text-align: center;
        }
        ${getReducedMotionCss()}
      </style>
    `;
    const bodyMarkup = `
      <div class="wrapper">
        ${filterChipsHtml}
        <div class="results-container ${this._animateNextResults ? "filter-fade" : ""}"></div>
      </div>
    `;
    renderWithPersistentStyle(this.shadowRoot, "mj-sensors-root", styleMarkup, bodyMarkup);
    this._animateNextResults = false;

    const resultsContainer = this.shadowRoot.querySelector(".results-container");
    if (resultsContainer) {
      this._renderResultsInto(resultsContainer, allRecords, language);
    }

    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    const filterStrip = this.shadowRoot.querySelector(".filter-strip");
    if (filterStrip) {
      if (previousScrollLeft > 0) {
        filterStrip.scrollLeft = previousScrollLeft;
      }
      this._stripOverflowCleanup = attachStripOverflowFade(filterStrip);
      if (previousScrollLeft > 0) {
        window.requestAnimationFrame(() => {
          filterStrip.scrollLeft = previousScrollLeft;
        });
      }
    }

    this.shadowRoot.querySelectorAll(".filter-chip").forEach((chipEl) => {
      chipEl.addEventListener("click", () => {
        const nextFilter = chipEl.getAttribute("data-filter") || "all";
        if (nextFilter !== this._activeFilter) {
          this._animateNextResults = true;
        }
        this._activeFilter = nextFilter;
        this._writeStorage(FILTER_STORAGE_KEY, nextFilter);
        this._lastLayoutSignature = "";
        this._render();
      });
    });

    const displayMenuBtn = this.shadowRoot.getElementById("toggle-display-menu");
    if (displayMenuBtn) {
      displayMenuBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (this._closeDisplayMenu) {
          this._closeDisplayMenu();
          this._closeDisplayMenu = null;
          return;
        }
        triggerHaptic("light");
        this._closeDisplayMenu = openTopLayerDropdownMenu({
          hostElement: this,
          triggerElement: displayMenuBtn,
          align: "right",
          minWidth: 224,
          ariaLabel: translate("menu.toggle", language),
          items: [
            {
              type: "section",
              label: translate("menu.section_view", language),
            },
            {
              value: "group:grouped",
              label: translate("menu.grouped", language),
              subtitle: translate("menu.grouped_sub", language),
              icon: "mdi:view-grid-outline",
              selected: !this._showAllIndividual,
            },
            {
              value: "group:all",
              label: translate("menu.all", language),
              subtitle: translate("menu.all_sub", language),
              icon: "mdi:format-list-bulleted",
              selected: Boolean(this._showAllIndividual),
            },
            {
              type: "section",
              label: translate("menu.section_sort", language),
            },
            {
              value: "sort:area",
              label: translate("menu.sort_area", language),
              icon: "mdi:home-group",
              selected: this._sortMode === "area",
            },
            {
              value: "sort:value",
              label: translate("menu.sort_value", language),
              icon: "mdi:sort-descending",
              selected: this._sortMode === "value",
            },
          ],
          onSelect: (choice) => {
            if (choice === "group:grouped" || choice === "group:all") {
              const nextAll = choice === "group:all";
              if (nextAll !== Boolean(this._showAllIndividual)) {
                triggerHaptic("selection");
                this._animateNextResults = true;
                this._showAllIndividual = nextAll;
                this._lastLayoutSignature = "";
                this._render();
              }
            } else if (choice === "sort:area" || choice === "sort:value") {
              const nextSort = choice === "sort:value" ? "value" : "area";
              if (nextSort !== this._sortMode) {
                triggerHaptic("selection");
                this._animateNextResults = true;
                this._sortMode = nextSort;
                this._writeStorage(SORT_STORAGE_KEY, this._sortMode);
                this._lastLayoutSignature = "";
                this._render();
              }
            }
          },
          onClose: () => {
            this._closeDisplayMenu = null;
          },
        });
      });
    }

    const syncSearchOpenState = (shouldFocus = false) => {
      const expandableEl = this.shadowRoot?.getElementById("search-expandable");
      const toggleBtn = this.shadowRoot?.getElementById("toggle-search");
      const inputEl = this.shadowRoot?.getElementById("search-input");
      const clearBtn = this.shadowRoot?.getElementById("clear-search");
      expandableEl?.classList.toggle("is-open", this._searchOpen);
      toggleBtn?.classList.toggle("active", Boolean(this._searchOpen || this._searchQuery));
      if (inputEl) {
        inputEl.tabIndex = this._searchOpen ? 0 : -1;
        if (!this._searchOpen && inputEl.value !== "") {
          inputEl.value = "";
        }
        if (shouldFocus && this._searchOpen) {
          inputEl.focus({ preventScroll: true });
        }
      }
      if (clearBtn) {
        clearBtn.tabIndex = this._searchOpen ? 0 : -1;
      }
    };

    const searchToggleBtn = this.shadowRoot.getElementById("toggle-search");
    if (searchToggleBtn) {
      searchToggleBtn.addEventListener("click", () => {
        const hadQuery = Boolean(this._searchQuery);
        this._searchOpen = !this._searchOpen;
        if (!this._searchOpen) {
          this._searchQuery = "";
        }
        syncSearchOpenState(this._searchOpen);
        if (hadQuery && !this._searchOpen) {
          this._renderResultsOnly();
        }
      });
    }

    const searchInput = this.shadowRoot.getElementById("search-input");
    if (searchInput) {
      if (wasSearchFocused && this._searchOpen) {
        searchInput.focus();
        if (selectionStart !== null && selectionEnd !== null) {
          try {
            searchInput.setSelectionRange(selectionStart, selectionEnd);
          } catch {
            // Ignore selection errors on unsupported input types.
          }
        }
      }
      searchInput.addEventListener("input", () => {
        this._searchQuery = searchInput.value || "";
        this._lastLayoutSignature = this._computeLayoutSignature();
        this._renderResultsOnly();
      });
      searchInput.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Escape") {
          const hadQuery = Boolean(this._searchQuery);
          this._searchQuery = "";
          this._searchOpen = false;
          syncSearchOpenState(false);
          if (hadQuery) {
            this._renderResultsOnly();
          }
        }
      });
    }

    const clearSearchBtn = this.shadowRoot.getElementById("clear-search");
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        if (this._searchQuery) {
          this._searchQuery = "";
          const inputEl = this.shadowRoot.getElementById("search-input");
          if (inputEl) {
            inputEl.value = "";
            inputEl.focus();
          }
          this._lastLayoutSignature = this._computeLayoutSignature();
          this._renderResultsOnly();
        } else {
          this._searchOpen = false;
          syncSearchOpenState(false);
        }
      });
    }
  }
}

if (!customElements.get("mj-sensors-card")) {
  customElements.define("mj-sensors-card", MjSensorsCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-sensors-card")) {
  window.customCards.push({
    type: "mj-sensors-card",
    name: "MJ Sensors card",
    description:
      "Native filterable sensor directory embedding HA tile cards with trend graphs, device names, and 2-4 col grid.",
    preview: true,
  });
}
