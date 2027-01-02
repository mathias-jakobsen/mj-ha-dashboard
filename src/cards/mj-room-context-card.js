/**
 * MJ Room Context Card
 * Responsive native Home Assistant room context companion supporting two layouts:
 * - `layout: "tabs"` (Desktop 1/3 sidebar): frameless segmented tab strip (Sensors, Devices,
 *   Automations, Cameras) with clean icon + label + live attention/running dot (no count clutter).
 * - `layout: "pills"` (Mobile & tablet top strip): compact horizontal pill row at the top of the
 *   room view that opens each category in a native `<ha-adaptive-dialog>` bottom sheet / modal.
 *
 * Key design guarantees:
 * - Sensors embed genuine Home Assistant `<hui-tile-card>` tiles (2-col grid) with 24h trend graphs
 *   and exact HA / MJ Sensors semantic colors.
 * - Cameras are lazy-mounted strictly on intentional open and unmounted immediately on tab switch,
 *   dialog close, or disconnect so battery cameras are never woken unintentionally.
 * - Android edge back-swipe and browser Back close open dialogs cleanly via scoped history state.
 */

import {
  canViewSystemAdmin,
  createUnavailableFilterContext,
  evaluateUnavailableCooldown,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
import {
  getCardEnterCss,
  getDropdownTriggerCss,
  getFilterChipCss,
  getInteractiveTileCss,
  getMorphToolbarCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSearchToggleCss,
  getSegmentedTabsCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
  renderFilterChipHtml,
  renderMorphSearchOverlayHtml,
} from "./shared/card_styles.js";
import {
  attachStripOverflowFade,
  escapeHtml,
  getDeviceHierarchy,
  loadSharedCardHelpers,
  openMoreInfo,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  stripAreaPrefix,
  syncMorphToolbarState,
  syncSegmentedTabIndicator,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import { createAdaptiveDialogSession } from "./shared/dialog_host.js";
import { computeRoomLiveStatus } from "./shared/room_live_status.js";
import {
  localizeCommonSensorLabel,
  localizeEntityName,
} from "../strategy/helpers/localization.js";
import {
  collapseAggregateSensors,
  resolveSensorEffectiveAreaId,
} from "../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "tab.sensors": "Sensors",
    "tab.devices": "Devices",
    "tab.automations": "Automations",
    "tab.cameras": "Cameras",
    "cameras.reveal_title": "Camera stream paused",
    "cameras.reveal_sub": "Tap to wake and view live camera feed",
    "cameras.reveal_btn": "Show live camera",
    "action.close": "Close",
    "state.unavailable": "Unavailable",
    "state.unknown": "Unknown",
    "binary.door.on": "Open",
    "binary.door.off": "Closed",
    "binary.window.on": "Open",
    "binary.window.off": "Closed",
    "binary.garage_door.on": "Open",
    "binary.garage_door.off": "Closed",
    "binary.opening.on": "Open",
    "binary.opening.off": "Closed",
    "binary.motion.on": "Detected",
    "binary.motion.off": "Clear",
    "binary.occupancy.on": "Occupied",
    "binary.occupancy.off": "Clear",
    "binary.presence.on": "Home",
    "binary.presence.off": "Away",
    "binary.moisture.on": "Wet",
    "binary.moisture.off": "Dry",
    "binary.smoke.on": "Detected",
    "binary.smoke.off": "Clear",
    "binary.gas.on": "Detected",
    "binary.gas.off": "Clear",
    "binary.problem.on": "Problem",
    "binary.problem.off": "OK",
    "binary.default.on": "On",
    "binary.default.off": "Off",
    "empty.none": "No room details available",
    "empty.no_sensor_matches": "No sensors match this filter",
    "filter.all": "All",
    "filter.temperature": "Temperature",
    "filter.humidity": "Humidity",
    "filter.illuminance": "Illuminance",
    "filter.air_quality": "Air quality",
    "filter.power_energy": "Power & energy",
    "filter.binary": "Status",
    "filter.other": "Other",
    "search.sensors_placeholder": "Search sensors...",
    "search.sensors_toggle": "Search sensors",
    "search.sensors_close": "Close search",
    "search.sensors_clear": "Clear search",
    "search.sensors_clear_filter": "Clear filter",
    "editor.area_id": "Area",
    "editor.layout": "Layout",
    "editor.layout_tabs": "Tabs (sidebar)",
    "editor.layout_pills": "Pills (popup triggers)",
    "editor.layout_live_chips": "Live status chips only",
    "editor.default_tab": "Default tab",
    "editor.low_battery_threshold": "Low battery threshold (%)",
  },
  da: {
    "tab.sensors": "Sensorer",
    "tab.devices": "Enheder",
    "tab.automations": "Automatiseringer",
    "tab.cameras": "Kameraer",
    "cameras.reveal_title": "Kamerastream på pause",
    "cameras.reveal_sub": "Tryk for at vække og se live kamera",
    "cameras.reveal_btn": "Vis live kamera",
    "action.close": "Luk",
    "state.unavailable": "Utilgængelig",
    "state.unknown": "Ukendt",
    "binary.door.on": "Åben",
    "binary.door.off": "Lukket",
    "binary.window.on": "Åbent",
    "binary.window.off": "Lukket",
    "binary.garage_door.on": "Åben",
    "binary.garage_door.off": "Lukket",
    "binary.opening.on": "Åben",
    "binary.opening.off": "Lukket",
    "binary.motion.on": "Registreret",
    "binary.motion.off": "Ingen",
    "binary.occupancy.on": "Optaget",
    "binary.occupancy.off": "Fri",
    "binary.presence.on": "Hjemme",
    "binary.presence.off": "Ude",
    "binary.moisture.on": "Våd",
    "binary.moisture.off": "Tør",
    "binary.smoke.on": "Registreret",
    "binary.smoke.off": "Klar",
    "binary.gas.on": "Registreret",
    "binary.gas.off": "Klar",
    "binary.problem.on": "Problem",
    "binary.problem.off": "OK",
    "binary.default.on": "Til",
    "binary.default.off": "Fra",
    "empty.none": "Ingen rumdetaljer tilgængelige",
    "empty.no_sensor_matches": "Ingen sensorer matcher dette filter",
    "filter.all": "Alle",
    "filter.temperature": "Temperatur",
    "filter.humidity": "Fugtighed",
    "filter.illuminance": "Lysniveau",
    "filter.air_quality": "Luftkvalitet",
    "filter.power_energy": "Strøm & energi",
    "filter.binary": "Status",
    "filter.other": "Øvrige",
    "search.sensors_placeholder": "Søg i sensorer...",
    "search.sensors_toggle": "Søg i sensorer",
    "search.sensors_close": "Luk søgning",
    "search.sensors_clear": "Ryd søgning",
    "search.sensors_clear_filter": "Fjern filter",
    "editor.area_id": "Område",
    "editor.layout": "Layout",
    "editor.layout_tabs": "Faner (sidepanel)",
    "editor.layout_pills": "Piller (popup-knapper)",
    "editor.layout_live_chips": "Kun aktive status-chips",
    "editor.default_tab": "Standardfane",
    "editor.low_battery_threshold": "Grænse for lavt batteri (%)",
  },
};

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

const CATEGORY_VISUALS = {
  temperature: {
    haColor: "red",
    icon: "mdi:thermometer",
    color: "var(--error-color, #f44336)",
    bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.14)",
  },
  humidity: {
    haColor: "light-blue",
    icon: "mdi:water-percent",
    color: "var(--info-color, #03a9f4)",
    bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.14)",
  },
  illuminance: {
    haColor: "purple",
    icon: "mdi:brightness-6",
    color: "var(--purple-color, #ab47bc)",
    bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.14)",
  },
  air_quality: {
    haColor: "teal",
    icon: "mdi:air-filter",
    color: "#26a69a",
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
    icon: "mdi:chart-line",
    color: "var(--primary-color, #03a9f4)",
    bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",
  },
};


const SENSOR_FILTER_ORDER = [
  "all",
  "temperature",
  "humidity",
  "illuminance",
  "air_quality",
  "power_energy",
  "binary",
  "other",
];

function resolveSensorCategoryKey(stateObj) {
  const deviceClass = String(stateObj?.attributes?.device_class || "").toLowerCase();
  if (deviceClass === "temperature") return "temperature";
  if (deviceClass === "humidity") return "humidity";
  if (deviceClass === "illuminance") return "illuminance";
  if (deviceClass === "battery") return "other";
  if (AIR_QUALITY_CLASSES.has(deviceClass)) return "air_quality";
  if (POWER_ENERGY_CLASSES.has(deviceClass)) return "power_energy";
  return "other";
}

function resolveSensorCategoryVisual(stateObj) {
  const deviceClass = String(stateObj?.attributes?.device_class || "").toLowerCase();
  if (deviceClass === "temperature") return CATEGORY_VISUALS.temperature;
  if (deviceClass === "humidity") return CATEGORY_VISUALS.humidity;
  if (deviceClass === "illuminance") return CATEGORY_VISUALS.illuminance;
  if (deviceClass === "battery") return CATEGORY_VISUALS.battery;
  if (AIR_QUALITY_CLASSES.has(deviceClass)) return CATEGORY_VISUALS.air_quality;
  if (POWER_ENERGY_CLASSES.has(deviceClass)) return CATEGORY_VISUALS.power_energy;
  return CATEGORY_VISUALS.other;
}

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

function formatNumericSensorValue(stateObj, language) {
  const rawState = stateObj?.state;
  if (rawState === "unavailable") {
    return translate("state.unavailable", language);
  }
  if (rawState === "unknown" || rawState === "" || rawState === undefined || rawState === null) {
    return translate("state.unknown", language);
  }
  const unit = stateObj.attributes?.unit_of_measurement || "";
  const numericVal = Number(rawState);
  if (Number.isFinite(numericVal)) {
    const absVal = Math.abs(numericVal);
    const decimals = Number.isInteger(numericVal) ? 0 : absVal >= 100 ? 0 : 1;
    const locale = language === "da" ? "da-DK" : "en-US";
    const formatted = numericVal.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return unit ? `${formatted} ${unit}` : formatted;
  }
  return unit ? `${rawState} ${unit}` : String(rawState);
}

function formatBinarySensorState(stateObj, deviceClass, language) {
  const rawState = String(stateObj?.state || "").toLowerCase();
  if (rawState === "unavailable") {
    return translate("state.unavailable", language);
  }
  if (rawState === "unknown" || !rawState) {
    return translate("state.unknown", language);
  }
  const onOrOff = rawState === "on" ? "on" : "off";
  const specificKey = deviceClass ? `binary.${deviceClass}.${onOrOff}` : "";
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  if (specificKey && (dict[specificKey] || TRANSLATIONS.en[specificKey])) {
    return translate(specificKey, language);
  }
  return translate(`binary.default.${onOrOff}`, language);
}

class MjRoomContextCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._activeTab = null;
    this._shellMounted = false;
    this._cardHelpers = null;
    this._tileCache = new Map();
    this._devicesCardEl = null;
    this._automationsCardEl = null;
    this._mountedCameraEls = [];
    this._camerasRevealed = false;
    this._lastTabSignature = "";
    this._lastSensorsLayoutSignature = "";
    this._hassThrottleTimer = null;
    this._stripOverflowCleanup = null;

    // Mobile/tablet pill-popup dialog state
    this._popupOpenTab = null;
    this._popupDialogEl = null;
    this._popupCloseTimer = null;
    this._popupLiveChildren = [];
    this._hasHistoryEntry = false;
    this._historyToken = "";
    this._sensorFilter = "all";
    this._sensorSearchOpen = false;
    this._sensorSearchQuery = "";
    this._sensorFilterStripCleanup = null;
    this._closeSensorFilterDropdown = null;

    this._boundPopState = (popEvent) => {
      if (!this._popupOpenTab || !this._hasHistoryEntry) {
        return;
      }
      if (window.history.state?.__mjRoomContextPopupToken !== this._historyToken) {
        this._hasHistoryEntry = false;
        this._historyToken = "";
        popEvent.stopImmediatePropagation?.();
        this._closePopup({ popHistory: false, animate: true });
      }
    };
    this._boundLocationClose = () => {
      if (this._popupOpenTab) {
        this._hasHistoryEntry = false;
        this._historyToken = "";
        this._closePopup({ popHistory: false, animate: false });
      }
    };
  }

  connectedCallback() {
    triggerCardMountFade(this);
    this._ensureCardHelpers();
  }

  disconnectedCallback() {
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._sensorFilterStripCleanup) {
      this._sensorFilterStripCleanup();
      this._sensorFilterStripCleanup = null;
    }
    if (this._popupSensorFilterStripCleanup) {
      this._popupSensorFilterStripCleanup();
      this._popupSensorFilterStripCleanup = null;
    }
    if (typeof this._closeSensorFilterDropdown === "function") {
      this._closeSensorFilterDropdown();
      this._closeSensorFilterDropdown = null;
    }
    this._unmountCameras();
    this._closePopup({ popHistory: false, animate: false });
  }

  _ensureCardHelpers() {
    if (this._cardHelpers) {
      return;
    }
    loadSharedCardHelpers().then((helpers) => {
      if (helpers && !this._cardHelpers) {
        this._cardHelpers = helpers;
        if (this.isConnected && this._hass) {
          this._lastSensorsLayoutSignature = "";
          this._update(false);
        }
      }
    });
  }

  static getConfigForm() {
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        { name: "area_id", selector: { area: {} } },
        {
          name: "layout",
          selector: {
            select: {
              options: [
                { value: "tabs", label: translate("editor.layout_tabs", editorLang) },
                { value: "pills", label: translate("editor.layout_pills", editorLang) },
                { value: "live_chips", label: translate("editor.layout_live_chips", editorLang) },
              ],
            },
          },
        },
        {
          name: "default_tab",
          selector: {
            select: {
              options: [
                { value: "sensors", label: translate("tab.sensors", editorLang) },
                { value: "devices", label: translate("tab.devices", editorLang) },
                { value: "automations", label: translate("tab.automations", editorLang) },
                { value: "cameras", label: translate("tab.cameras", editorLang) },
              ],
            },
          },
        },
        {
          name: "low_battery_threshold",
          selector: { number: { min: 5, max: 50, step: 5, unit_of_measurement: "%" } },
        },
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
      area_id: "",
      layout: "tabs",
      default_tab: "sensors",
      low_battery_threshold: 20,
    };
  }

  setConfig(config) {
    this._config = {
      area_id: "",
      area_name: "",
      layout: "tabs",
      default_tab: "sensors",
      sensor_entities: null,
      binary_sensor_entities: null,
      camera_button_entities: [],
      camera_cards: [],
      low_battery_threshold: 20,
      unavailable_min_minutes: 15,
      ignore_vehicle_unavailable: true,
      ignore_expected_unavailable: true,
      ignore_unavailable_label: "ignore_unavailable",
      unavailable_excluded_entities: [],
      unavailable_excluded_devices: [],
      unavailable_excluded_labels: [],
      vehicle_label: "vehicle",
      vehicle_device_ids: [],
      vehicle_device_names: [],
      excluded_entities: [],
      excluded_devices: [],
      excluded_labels: [],
      ...(config || {}),
    };
    this._activeTab = null;
    this._lastTabSignature = "";
    this._lastSensorsLayoutSignature = "";
    this._tileCache.clear();
    this._devicesCardEl = null;
    this._automationsCardEl = null;
    this._unmountCameras();
    this._closePopup({ popHistory: false, animate: false });
    this._camerasRevealed = false;
    this._ensureCardHelpers();
    if (this._hass) {
      this._update(true);
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }
    this._ensureCardHelpers();
    if (this._devicesCardEl && (this._activeTab === "devices" || this._devicesCardEl.isConnected)) {
      this._devicesCardEl.hass = hass;
    }
    if (
      this._automationsCardEl &&
      (this._activeTab === "automations" || this._automationsCardEl.isConnected)
    ) {
      this._automationsCardEl.hass = hass;
    }
    for (const tileEl of this._tileCache.values()) {
      if (tileEl.isConnected) {
        tileEl.hass = hass;
      }
    }
    for (const camEl of this._mountedCameraEls) {
      if (camEl.isConnected) {
        camEl.hass = hass;
      }
    }
    for (const popupChild of this._popupLiveChildren) {
      if (popupChild?.isConnected !== false) {
        popupChild.hass = hass;
      }
    }
    if (this._popupSession) {
      this._popupSession.syncHass(hass);
    }
    if (!this._lastTabSignature) {
      this._update(true);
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
        this._update(false);
      }
    }, 250);
  }

  getCardSize() {
    const isStrip =
      this._config?.layout === "pills" || this._config?.layout === "live_chips";
    return isStrip ? 1 : 5;
  }

  getGridOptions() {
    const isStrip =
      this._config?.layout === "pills" || this._config?.layout === "live_chips";
    return {
      columns: isStrip ? "full" : 12,
      min_columns: 6,
      rows: "auto",
    };
  }

  _collectAreaSensorEntities() {
    const hass = this._hass;
    const areaId = this._config.area_id;
    const explicitSensors = Array.isArray(this._config.sensor_entities)
      ? this._config.sensor_entities
      : null;
    const explicitBinaries = Array.isArray(this._config.binary_sensor_entities)
      ? this._config.binary_sensor_entities
      : null;
    const cameraButtons = Array.isArray(this._config.camera_button_entities)
      ? this._config.camera_button_entities.filter((id) => Boolean(hass?.states?.[id]))
      : [];

    if (explicitSensors !== null || explicitBinaries !== null) {
      return {
        sensors: (explicitSensors || []).filter((id) => Boolean(hass?.states?.[id])),
        binaries: (explicitBinaries || []).filter((id) => Boolean(hass?.states?.[id])),
        cameraButtons,
      };
    }

    if (!hass?.states || !areaId) {
      return { sensors: [], binaries: [], cameraButtons };
    }

    const excludedEntities = new Set(this._config.excluded_entities || []);
    const hasRegistryEntities = Boolean(hass.entities && Object.keys(hass.entities).length > 0);
    let candidateSensorIds = null;
    let candidateBinaryIds = null;

    if (
      hasRegistryEntities &&
      this._sensorDiscoveryCache &&
      this._sensorDiscoveryCache.areaId === areaId &&
      this._sensorDiscoveryCache.entitiesRef === hass.entities &&
      this._sensorDiscoveryCache.devicesRef === hass.devices &&
      this._sensorDiscoveryCache.excludedKey === (this._config.excluded_entities || []).join(",")
    ) {
      candidateSensorIds = this._sensorDiscoveryCache.sensors;
      candidateBinaryIds = this._sensorDiscoveryCache.binaries;
    } else if (hasRegistryEntities) {
      candidateSensorIds = [];
      candidateBinaryIds = [];
      for (const [entityId, entry] of Object.entries(hass.entities)) {
        if (excludedEntities.has(entityId)) {
          continue;
        }
        if (!entityId.startsWith("sensor.") && !entityId.startsWith("binary_sensor.")) {
          continue;
        }
        if (
          entry &&
          (entry.hidden === true ||
            entry.hidden_by != null ||
            entry.disabled_by != null ||
            entry.entity_category === "diagnostic" ||
            entry.entity_category === "config")
        ) {
          continue;
        }
        const deviceChain = getDeviceHierarchy(hass, entry?.device_id);
        if (deviceChain.some((dev) => dev.disabled_by != null)) {
          continue;
        }
        if (resolveSensorEffectiveAreaId(hass, entityId) !== areaId) {
          continue;
        }
        if (entityId.startsWith("sensor.")) {
          candidateSensorIds.push(entityId);
        } else {
          candidateBinaryIds.push(entityId);
        }
      }
      this._sensorDiscoveryCache = {
        areaId,
        entitiesRef: hass.entities,
        devicesRef: hass.devices,
        excludedKey: (this._config.excluded_entities || []).join(","),
        sensors: candidateSensorIds,
        binaries: candidateBinaryIds,
      };
    }

    const sensors = [];
    const binaries = [];
    if (candidateSensorIds && candidateBinaryIds) {
      for (const entityId of candidateSensorIds) {
        const stateObj = hass.states[entityId];
        if (!stateObj) {
          continue;
        }
        const deviceClass = String(stateObj.attributes?.device_class || "").toLowerCase();
        if (deviceClass === "battery") {
          continue;
        }
        if (stateObj.attributes?.unit_of_measurement) {
          sensors.push(entityId);
        }
      }
      for (const entityId of candidateBinaryIds) {
        if (hass.states[entityId]) {
          binaries.push(entityId);
        }
      }
      return { sensors, binaries, cameraButtons };
    }

    for (const [entityId, stateObj] of Object.entries(hass.states)) {
      if (!stateObj || excludedEntities.has(entityId)) {
        continue;
      }
      if (!entityId.startsWith("sensor.") && !entityId.startsWith("binary_sensor.")) {
        continue;
      }
      const entry = hass.entities?.[entityId];
      if (
        entry &&
        (entry.hidden === true ||
          entry.hidden_by != null ||
          entry.disabled_by != null ||
          entry.entity_category === "diagnostic" ||
          entry.entity_category === "config")
      ) {
        continue;
      }
      const deviceChain = getDeviceHierarchy(hass, entry?.device_id);
      if (deviceChain.some((dev) => dev.disabled_by != null)) {
        continue;
      }
      const resolvedArea = resolveSensorEffectiveAreaId(hass, entityId);
      if (resolvedArea !== areaId) {
        continue;
      }
      const deviceClass = String(stateObj.attributes?.device_class || "").toLowerCase();
      if (entityId.startsWith("sensor.")) {
        if (deviceClass === "battery") {
          continue;
        }
        if (stateObj.attributes?.unit_of_measurement) {
          sensors.push(entityId);
        }
      } else {
        binaries.push(entityId);
      }
    }
    return { sensors, binaries, cameraButtons };
  }

  _collectAreaDeviceSummary() {
    const hass = this._hass;
    const areaId = this._config.area_id;
    if (!hass?.devices || !areaId) {
      return { count: 0, hasAttention: false };
    }
    const excludedDevices = new Set(this._config.excluded_devices || []);
    const excludedLabels = new Set(this._config.excluded_labels || []);
    const lowBatteryThreshold = Number(this._config.low_battery_threshold ?? 20);
    const unavailableContext = createUnavailableFilterContext(hass, this._config);
    const unavailableMinMs = resolveUnavailableMinMs(this._config);
    const nowMs = Date.now();
    const devices = hass.devices || {};
    const deviceCacheKey = `${areaId}|${(this._config.excluded_devices || []).join(",")}|${(this._config.excluded_labels || []).join(",")}`;
    let matchedDevices = null;
    if (
      this._deviceDiscoveryCache &&
      this._deviceDiscoveryCache.cacheKey === deviceCacheKey &&
      this._deviceDiscoveryCache.entitiesRef === hass.entities &&
      this._deviceDiscoveryCache.devicesRef === hass.devices
    ) {
      matchedDevices = this._deviceDiscoveryCache.matchedDevices;
    } else {
      const resolveDeviceArea = (deviceId) => {
        for (const dev of getDeviceHierarchy(hass, deviceId)) {
          if (dev.area_id) {
            return dev.area_id;
          }
        }
        return null;
      };

      const resolveEffectiveDeviceId = (deviceId, visitedIds = new Set(), depth = 0) => {
        if (!deviceId || visitedIds.has(deviceId) || depth >= 6) {
          return deviceId;
        }
        visitedIds.add(deviceId);
        const dev = devices[deviceId];
        if (!dev?.parent_device_id) {
          return deviceId;
        }
        const parentArea = resolveDeviceArea(dev.parent_device_id);
        if (!dev.area_id || dev.area_id === parentArea) {
          return resolveEffectiveDeviceId(dev.parent_device_id, visitedIds, depth + 1);
        }
        return deviceId;
      };

      const entityIdsByDevice = new Map();
      for (const [entityId, entityEntry] of Object.entries(hass.entities || {})) {
        const rawDeviceId = entityEntry?.device_id;
        if (!rawDeviceId) {
          continue;
        }
        if (entityEntry.hidden === true || entityEntry.hidden_by != null || entityEntry.disabled_by != null) {
          continue;
        }
        const effectiveId = resolveEffectiveDeviceId(rawDeviceId);
        if (!entityIdsByDevice.has(effectiveId)) {
          entityIdsByDevice.set(effectiveId, []);
        }
        entityIdsByDevice.get(effectiveId).push(entityId);
      }

      matchedDevices = [];
      for (const deviceEntry of Object.values(devices)) {
        if (!deviceEntry) {
          continue;
        }
        if (deviceEntry.parent_device_id) {
          const parentArea = resolveDeviceArea(deviceEntry.parent_device_id);
          if (!deviceEntry.area_id || deviceEntry.area_id === parentArea) {
            continue;
          }
        }
        const chain = getDeviceHierarchy(hass, deviceEntry.id);
        if (chain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
          continue;
        }
        if (
          excludedLabels.size > 0 &&
          chain.some(
            (dev) => Array.isArray(dev.labels) && dev.labels.some((label) => excludedLabels.has(label))
          )
        ) {
          continue;
        }
        if (resolveDeviceArea(deviceEntry.id) !== areaId) {
          continue;
        }
        const entityIds = entityIdsByDevice.get(deviceEntry.id) || [];
        if (entityIds.length === 0) {
          continue;
        }
        matchedDevices.push({ chain, entityIds });
      }
      this._deviceDiscoveryCache = {
        cacheKey: deviceCacheKey,
        entitiesRef: hass.entities,
        devicesRef: hass.devices,
        matchedDevices,
      };
    }

    let count = 0;
    let hasAttention = false;
    for (const { chain, entityIds } of matchedDevices) {
      let hasLiveEntity = false;
      for (const entityId of entityIds) {
        const stateObj = hass.states?.[entityId];
        if (!stateObj) {
          continue;
        }
        hasLiveEntity = true;
        if (!hasAttention) {
          if (entityId.startsWith("update.") && stateObj.state === "on") {
            hasAttention = true;
          } else if (
            entityId.startsWith("sensor.") &&
            stateObj.attributes?.device_class === "battery" &&
            stateObj.state !== "unavailable" &&
            stateObj.state !== "unknown"
          ) {
            const pct = Number(stateObj.state);
            if (Number.isFinite(pct) && pct <= lowBatteryThreshold) {
              hasAttention = true;
            }
          } else if (
            stateObj.state === "unavailable" &&
            !shouldIgnoreUnavailableEntity(
              entityId,
              hass.entities?.[entityId],
              stateObj,
              chain,
              unavailableContext
            )
          ) {
            const cooldown = evaluateUnavailableCooldown(stateObj, unavailableMinMs, nowMs);
            if (cooldown.isEligible) {
              hasAttention = true;
            }
          }
        }
      }
      if (hasLiveEntity) {
        count += 1;
      }
    }

    return { count, hasAttention };
  }

  _collectAreaAutomationSummary() {
    const hass = this._hass;
    const areaId = this._config.area_id;
    if (!hass?.states || !areaId) {
      return { count: 0, runningCount: 0 };
    }
    const excludedEntities = new Set(this._config.excluded_entities || []);
    const hasRegistryEntities = Boolean(hass.entities && Object.keys(hass.entities).length > 0);
    let candidateAutomationIds = null;
    if (
      hasRegistryEntities &&
      this._automationDiscoveryCache &&
      this._automationDiscoveryCache.areaId === areaId &&
      this._automationDiscoveryCache.entitiesRef === hass.entities &&
      this._automationDiscoveryCache.excludedKey === (this._config.excluded_entities || []).join(",")
    ) {
      candidateAutomationIds = this._automationDiscoveryCache.ids;
    } else if (hasRegistryEntities) {
      candidateAutomationIds = [];
      for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
        if (!entityId.startsWith("automation.") || excludedEntities.has(entityId)) {
          continue;
        }
        if (
          entityEntry &&
          (entityEntry.hidden === true ||
            entityEntry.hidden_by != null ||
            entityEntry.disabled_by != null)
        ) {
          continue;
        }
        if (entityEntry?.area_id !== areaId) {
          continue;
        }
        candidateAutomationIds.push(entityId);
      }
      this._automationDiscoveryCache = {
        areaId,
        entitiesRef: hass.entities,
        excludedKey: (this._config.excluded_entities || []).join(","),
        ids: candidateAutomationIds,
      };
    }

    let count = 0;
    let runningCount = 0;
    if (candidateAutomationIds) {
      for (const entityId of candidateAutomationIds) {
        const stateObj = hass.states[entityId];
        if (!stateObj) {
          continue;
        }
        count += 1;
        runningCount += Math.max(0, Number(stateObj.attributes?.current || 0));
      }
      return { count, runningCount };
    }
    for (const [entityId, stateObj] of Object.entries(hass.states)) {
      if (!entityId.startsWith("automation.") || excludedEntities.has(entityId) || !stateObj) {
        continue;
      }
      const entityEntry = hass.entities?.[entityId];
      if (
        entityEntry &&
        (entityEntry.hidden === true ||
          entityEntry.hidden_by != null ||
          entityEntry.disabled_by != null)
      ) {
        continue;
      }
      if (entityEntry?.area_id !== areaId) {
        continue;
      }
      count += 1;
      runningCount += Math.max(0, Number(stateObj.attributes?.current || 0));
    }
    return { count, runningCount };
  }

  _ensureShell() {
    if (this._shellMounted) {
      return;
    }
    this._shellMounted = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          container-name: roomcontext;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        .context-shell {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }
        #tabs-slot[hidden],
        .panel-pane[hidden] {
          display: none !important;
        }
        ${getSegmentedTabsCss(".context-tabs", ".context-tab", {
          accentVar: "var(--primary-color, #03a9f4)",
        })}
        .context-tabs {
          grid-template-columns: repeat(var(--tab-count, 2), minmax(0, 1fr));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          border: 1px solid rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          border-radius: var(--ha-card-border-radius, 14px);
          padding: 4px;
        }
        .context-tabs .mj-tab-indicator {
          background: var(--ha-card-background, var(--card-background-color));
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
        }
        .context-tab {
          height: 36px;
          padding: 0 8px;
          gap: 6px;
          font-size: 13px;
        }
        .context-tab.active {
          color: var(--primary-text-color);
        }
        .tab-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .tab-dot.amber,
        .tab-dot.orange {
          background: var(--warning-color, #ff9800);
        }
        .tab-dot.green {
          background: var(--success-color, #4caf50);
        }
        .tab-dot.primary {
          background: var(--primary-color, #03a9f4);
        }
        .tab-dot.danger {
          background: var(--error-color, #f44336);
          animation: mjRoomStatusPulse 1.8s ease-in-out infinite;
        }
        @keyframes mjRoomStatusPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.82); }
        }
        .pill-strip-divider {
          width: 1px;
          height: 18px;
          flex-shrink: 0;
          background: var(--divider-color, rgba(127, 127, 127, 0.28));
          margin: 0 2px;
        }
        .live-status-pill {
          font-weight: 600;
        }
        .live-status-pill.tone-danger {
          border-color: rgba(var(--rgb-error-color, 244, 67, 54), 0.42);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.14);
          color: var(--error-color, #f44336);
        }
        .live-status-pill.tone-danger ha-icon {
          color: var(--error-color, #f44336);
        }
        .live-status-pill.tone-orange {
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.42);
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.14);
          color: var(--warning-color, #ff9800);
        }
        .live-status-pill.tone-orange ha-icon {
          color: var(--warning-color, #ff9800);
        }
        .live-status-pill.tone-primary {
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.42);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
        }
        .live-status-pill.tone-primary ha-icon {
          color: var(--primary-color, #03a9f4);
        }
        @media (prefers-reduced-motion: reduce) {
          .tab-dot.danger {
            animation: none;
          }
        }

        /* Mobile & tablet top-pill launcher strip */
        .pill-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding: 2px 0;
        }
        .pill-strip::-webkit-scrollbar {
          display: none;
        }
        ${getStripOverflowFadeCss(".pill-strip")}
        .context-pill {
          position: relative;
          overflow: hidden;
          appearance: none;
          flex-shrink: 0;
          height: 36px;
          padding: 0 13px 0 10px;
          box-sizing: border-box;
          border-radius: 999px;
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1.2;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          white-space: nowrap;
          --mdc-icon-size: 18px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, transform 95ms ease;
        }
        ${getNativeRippleSurfaceCss(".context-pill", { hoverOpacity: "0.06", pressedOpacity: "0.14" })}
        .context-pill:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .context-pill ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .context-pill > span:not(.tab-dot) {
          line-height: 1.2;
          transform: translateY(0.5px);
        }

        .panel-pane {
          min-width: 0;
        }
        .panel-pane[hidden] {
          display: none !important;
        }
        .panel-pane.animate-in {
          animation: mjFadeSlideIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
        }
        ${getCardEnterCss()}
        ${getMorphToolbarCss()}
        .sensor-grid-fade {
          animation: mjFadeIn 140ms var(--mj-ease-decelerate, ease-out);
        }
        .native-sensors-stack {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .sensor-toolbar-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }
        ${getDropdownTriggerCss(".sensor-filter-dropdown", {
          height: "34px",
          fontSize: "13px",
          fontWeight: "500",
        })}
        .sensor-filter-dropdown:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .sensor-filter-dropdown > ha-icon:first-of-type {
          color: var(--primary-color, #03a9f4);
        }
        .sensor-filter-bar {
          flex: 1 1 auto;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          padding: 1px 0;
        }
        .sensor-filter-bar::-webkit-scrollbar {
          display: none;
        }
        ${getStripOverflowFadeCss(".sensor-filter-bar")}
        ${getFilterChipCss()}
        ${getSearchToggleCss(".sensor-search-toggle")}
        .sensor-empty-match {
          padding: 16px 12px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .tile-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        @container roomcontext (max-width: 340px) {
          .tile-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        .cameras-stack {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }
        .camera-reveal-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 24px 16px;
          text-align: center;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .camera-reveal-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          --mdc-icon-size: 22px;
        }
        .camera-reveal-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .camera-reveal-sub {
          font-size: 12.5px;
          color: var(--secondary-text-color);
        }
        .camera-reveal-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          height: 36px;
          padding: 0 16px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          color: var(--primary-color, #03a9f4);
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          --mdc-icon-size: 17px;
          --ha-ripple-color: var(--primary-color, #03a9f4);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
        }
        .camera-reveal-btn > ha-ripple {
          pointer-events: none;
        }
        .tile-slot {
          min-width: 0;
        }
        .fallback-tile {
          appearance: none;
          box-sizing: border-box;
          width: 100%;
          min-height: 56px;
          padding: 10px 12px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease, background-color 140ms ease;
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
        .fallback-meta {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .fallback-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fallback-value {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.25;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .empty-state {
          padding: 18px 12px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
        }

        /* Popup dialog host styling */
        #popup-host ha-adaptive-dialog,
        #popup-host ha-dialog {
          --ha-dialog-max-width: 560px;
          --ha-bottom-sheet-height: 82dvh;
          --ha-bottom-sheet-max-height: 92dvh;
          --dialog-content-padding: 8px 16px max(24px, calc(16px + env(safe-area-inset-bottom, 0px)));
        }
        .popup-content {
          container-type: inline-size;
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }
        .popup-tile-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        @container (max-width: 340px) {
          .popup-tile-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @container roomcontext (max-width: 340px) {
          .context-tab {
            padding: 0 6px;
            gap: 4px;
            font-size: 12px;
          }
        }
        ${getReducedMotionCss()}
      </style>
      <div class="context-shell">
        <div id="tabs-slot"></div>
        <div class="panel-pane" id="pane-sensors" hidden></div>
        <div class="panel-pane" id="pane-devices" hidden></div>
        <div class="panel-pane" id="pane-automations" hidden></div>
        <div class="panel-pane" id="pane-cameras" hidden></div>
        <div class="empty-state" id="pane-empty" hidden></div>
      </div>
      <div id="popup-host"></div>
    `;
  }

  _buildDevicesCardConfig() {
    return {
      area_id: this._config.area_id,
      embedded: false,
      compact: false,
      compact_filter_dropdown: this._config.layout === "tabs",
      show_filters: true,
      show_manufacturer: true,
      low_battery_threshold: Number(this._config.low_battery_threshold ?? 20),
      unavailable_min_minutes: Number(this._config.unavailable_min_minutes ?? 15),
      ignore_vehicle_unavailable: this._config.ignore_vehicle_unavailable !== false,
      ignore_expected_unavailable: this._config.ignore_expected_unavailable !== false,
      ignore_unavailable_label: this._config.ignore_unavailable_label || "ignore_unavailable",
      unavailable_excluded_entities: this._config.unavailable_excluded_entities || [],
      unavailable_excluded_devices: this._config.unavailable_excluded_devices || [],
      unavailable_excluded_labels: this._config.unavailable_excluded_labels || [],
      vehicle_label: this._config.vehicle_label || "vehicle",
      vehicle_device_ids: this._config.vehicle_device_ids || [],
      vehicle_device_names: this._config.vehicle_device_names || [],
      excluded_devices: this._config.excluded_devices || [],
      excluded_labels: this._config.excluded_labels || [],
      ...(this._config.localization ? { localization: this._config.localization } : {}),
    };
  }

  _buildAutomationsCardConfig() {
    return {
      area_id: this._config.area_id,
      embedded: false,
      compact_filter_dropdown: this._config.layout === "tabs",
      show_filters: true,
      hide_empty_filters: true,
      excluded_entities: this._config.excluded_entities || [],
    };
  }

  _ensureDevicesChild(deviceCount) {
    const pane = this.shadowRoot?.getElementById("pane-devices");
    if (!pane) {
      return;
    }
    if (!this._devicesCardEl) {
      const devicesEl = document.createElement("mj-devices-card");
      devicesEl.setConfig?.(this._buildDevicesCardConfig(deviceCount));
      pane.innerHTML = "";
      pane.appendChild(devicesEl);
      this._devicesCardEl = devicesEl;
    }
    if (this._hass && this._devicesCardEl) {
      this._devicesCardEl.hass = this._hass;
    }
  }

  _ensureAutomationsChild() {
    const pane = this.shadowRoot?.getElementById("pane-automations");
    if (!pane) {
      return;
    }
    if (!this._automationsCardEl) {
      const autoEl = document.createElement("mj-automations-card");
      autoEl.setConfig?.(this._buildAutomationsCardConfig());
      pane.innerHTML = "";
      pane.appendChild(autoEl);
      this._automationsCardEl = autoEl;
    }
    if (this._hass && this._automationsCardEl) {
      this._automationsCardEl.hass = this._hass;
    }
  }

  _unmountCameras() {
    this._mountedCameraEls = [];
    const pane = this.shadowRoot?.getElementById("pane-cameras");
    if (pane) {
      pane.innerHTML = "";
    }
  }

  _mountCameras(language, requireExplicitClick = false) {
    const pane = this.shadowRoot?.getElementById("pane-cameras");
    const cameraCards = Array.isArray(this._config.camera_cards) ? this._config.camera_cards : [];
    if (!pane || cameraCards.length === 0) {
      return;
    }
    if (requireExplicitClick && !this._camerasRevealed) {
      if (!pane.querySelector("#camera-reveal-btn")) {
        pane.innerHTML = `
          <div class="camera-reveal-card">
            <span class="camera-reveal-icon"><ha-icon icon="mdi:cctv"></ha-icon></span>
            <div class="camera-reveal-title">${escapeHtml(translate("cameras.reveal_title", language))}</div>
            <div class="camera-reveal-sub">${escapeHtml(translate("cameras.reveal_sub", language))}</div>
            <button type="button" class="camera-reveal-btn" id="camera-reveal-btn">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:play-circle-outline"></ha-icon>
              <span>${escapeHtml(translate("cameras.reveal_btn", language))}</span>
            </button>
          </div>
        `;
        pane.querySelector("#camera-reveal-btn")?.addEventListener("click", () => {
          triggerHaptic("selection");
          this._camerasRevealed = true;
          this._mountCameras(language, false);
        });
      }
      return;
    }

    if (this._mountedCameraEls.length > 0) {
      for (const camEl of this._mountedCameraEls) {
        if (this._hass) {
          camEl.hass = this._hass;
        }
      }
      return;
    }

    if (!this._cardHelpers || typeof this._cardHelpers.createCardElement !== "function") {
      return;
    }

    pane.innerHTML = "";
    const stackEl = document.createElement("div");
    stackEl.className = "cameras-stack";
    const mounted = [];
    for (const cardConfig of cameraCards) {
      try {
        const camEl = this._cardHelpers.createCardElement(cardConfig);
        if (this._hass) {
          camEl.hass = this._hass;
        }
        stackEl.appendChild(camEl);
        mounted.push(camEl);
      } catch {
        // Skip invalid camera config gracefully.
      }
    }
    pane.appendChild(stackEl);
    this._mountedCameraEls = mounted;
  }

  _buildSensorTileSpecs(sensorCollection, language) {
    const hass = this._hass;
    const rawAreaName = this._config.area_id ? hass?.areas?.[this._config.area_id]?.name || "" : "";
    const areaPrefixes = [this._config.area_name || "", rawAreaName].filter(Boolean);
    const cleanSensorLabel = (entityId, fallbackName) => {
      const stripped = stripAreaPrefix(fallbackName, areaPrefixes);
      const localized = localizeEntityName(entityId, stripped, this._config, language);
      return localizeCommonSensorLabel(localized, language);
    };
    const specs = [];

    for (const buttonId of sensorCollection.cameraButtons) {
      const st = hass?.states?.[buttonId];
      if (!st) continue;
      const label = cleanSensorLabel(buttonId, st.attributes?.friendly_name || buttonId);
      specs.push({
        category: "other",
        searchText: `${label} ${buttonId}`.toLowerCase(),
        tileConfig: { type: "tile", entity: buttonId, name: label, color: "orange" },
        fallback: {
          entityId: buttonId,
          label,
          valueText: "",
          icon: st.attributes?.icon || "mdi:gesture-tap-button",
          color: "var(--warning-color, #ff9800)",
          bg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",
        },
      });
    }

    const { visibleEntityIds: visibleSensorIds, aggregateInfoById } = collapseAggregateSensors(
      hass,
      sensorCollection.sensors,
      { collapsed: true }
    );

    for (const sensorId of visibleSensorIds) {
      const st = hass?.states?.[sensorId];
      if (!st) continue;
      const category = resolveSensorCategoryKey(st);
      const visual = resolveSensorCategoryVisual(st);
      const aggregateInfo = aggregateInfoById.get(sensorId) || null;
      const baseLabel = cleanSensorLabel(sensorId, st.attributes?.friendly_name || sensorId);
      const label =
        aggregateInfo && aggregateInfo.sourceEntityIds.length > 1
          ? `${baseLabel} · ${aggregateInfo.sourceEntityIds.length}`
          : baseLabel;
      specs.push({
        category,
        aggregateInfo,
        searchText: `${label} ${sensorId} ${st.attributes?.device_class || ""}`.toLowerCase(),
        tileConfig: {
          type: "tile",
          entity: sensorId,
          name: label,
          color: visual.haColor,
          features_position: "bottom",
          features: [{ type: "trend-graph" }],
        },
        fallback: {
          entityId: sensorId,
          label,
          valueText: formatNumericSensorValue(st, language),
          icon: st.attributes?.icon || visual.icon,
          color: visual.color,
          bg: visual.bg,
        },
      });
    }

    const {
      visibleEntityIds: visibleBinaryIds,
      aggregateInfoById: binaryAggregateInfoById,
    } = collapseAggregateSensors(hass, sensorCollection.binaries, { collapsed: true });

    for (const binaryId of visibleBinaryIds) {
      const st = hass?.states?.[binaryId];
      if (!st) continue;
      const deviceClass = String(st.attributes?.device_class || "").toLowerCase();
      const aggregateInfo = binaryAggregateInfoById.get(binaryId) || null;
      const baseLabel = cleanSensorLabel(binaryId, st.attributes?.friendly_name || binaryId);
      const label =
        aggregateInfo && aggregateInfo.sourceEntityIds.length > 1
          ? `${baseLabel} · ${aggregateInfo.sourceEntityIds.length}`
          : baseLabel;
      const isOn = st.state === "on";
      specs.push({
        category: "binary",
        aggregateInfo,
        searchText: `${label} ${binaryId} ${deviceClass}`.toLowerCase(),
        tileConfig: { type: "tile", entity: binaryId, name: label },
        fallback: {
          entityId: binaryId,
          label,
          valueText: formatBinarySensorState(st, deviceClass, language),
          icon: st.attributes?.icon || (isOn ? "mdi:radiobox-marked" : "mdi:radiobox-blank"),
          color: isOn ? "var(--primary-color, #03a9f4)" : "var(--secondary-text-color)",
          bg: isOn
            ? "rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)"
            : "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",
        },
      });
    }

    return specs;
  }

  _getOrCreateNativeTile(tileConfig, useCache = true) {
    if (!this._cardHelpers || typeof this._cardHelpers.createCardElement !== "function") {
      return null;
    }
    if (useCache) {
      const cacheKey = JSON.stringify(tileConfig);
      let tileEl = this._tileCache.get(cacheKey);
      if (!tileEl) {
        try {
          tileEl = this._cardHelpers.createCardElement(tileConfig);
          this._tileCache.set(cacheKey, tileEl);
        } catch {
          return null;
        }
      }
      if (this._hass) {
        tileEl.hass = this._hass;
      }
      return tileEl;
    }
    try {
      const freshTile = this._cardHelpers.createCardElement(tileConfig);
      if (this._hass) {
        freshTile.hass = this._hass;
      }
      return freshTile;
    } catch {
      return null;
    }
  }

  _createFallbackTile({ entityId, label, valueText, icon, color, bg }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fallback-tile";
    btn.setAttribute("aria-label", `${label}: ${valueText}`);
    btn.innerHTML = `
      <ha-ripple></ha-ripple>
      <span class="fallback-icon" style="background:${bg};color:${color};">
        <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
      </span>
      <span class="fallback-meta">
        <span class="fallback-name">${escapeHtml(label)}</span>
        <span class="fallback-value">${escapeHtml(valueText)}</span>
      </span>
    `;
    btn.addEventListener("click", () => {
      triggerHaptic("selection");
      openMoreInfo(this, entityId);
    });
    return btn;
  }

  _mountInteractiveSensorsContainer(
    hostEl,
    sensorCollection,
    language,
    { isPopup = false, liveChildren = null, initialFilter = "all" } = {}
  ) {
    const specs = this._buildSensorTileSpecs(sensorCollection, language);
    const countsByCategory = new Map();
    for (const item of specs) {
      countsByCategory.set(item.category, (countsByCategory.get(item.category) || 0) + 1);
    }
    const presentCategories = SENSOR_FILTER_ORDER.filter(
      (cat) => cat !== "all" && (countsByCategory.get(cat) || 0) > 0
    );
    const showToolbar = presentCategories.length >= 2 || specs.length > 4;
    const resolvedInitialFilter =
      initialFilter !== "all" && (countsByCategory.get(initialFilter) || 0) > 0
        ? initialFilter
        : "all";
    const state = isPopup
      ? { filter: resolvedInitialFilter, searchOpen: false, searchQuery: "", stripCleanup: null }
      : {
          get filter() {
            return this._owner._sensorFilter;
          },
          set filter(val) {
            this._owner._sensorFilter = val;
          },
          get searchOpen() {
            return this._owner._sensorSearchOpen;
          },
          set searchOpen(val) {
            this._owner._sensorSearchOpen = val;
          },
          get searchQuery() {
            return this._owner._sensorSearchQuery;
          },
          set searchQuery(val) {
            this._owner._sensorSearchQuery = val;
          },
          _owner: this,
        };

    if (state.filter !== "all" && !countsByCategory.has(state.filter)) {
      state.filter = "all";
    }

    const stackEl = document.createElement("div");
    stackEl.className = "native-sensors-stack";

    const toolbarHost = document.createElement("div");
    const gridHost = document.createElement("div");
    const popupTileCache = isPopup ? new Map() : null;

    const renderGrid = () => {
      const query = String(state.searchQuery || "").trim().toLowerCase();
      const filteredSpecs = specs.filter((item) => {
        if (state.filter !== "all" && item.category !== state.filter) {
          return false;
        }
        if (query && !item.searchText.includes(query)) {
          return false;
        }
        return true;
      });

      gridHost.innerHTML = "";
      if (filteredSpecs.length === 0) {
        const emptyEl = document.createElement("div");
        emptyEl.className = "sensor-empty-match";
        emptyEl.textContent = translate("empty.no_sensor_matches", language);
        gridHost.appendChild(emptyEl);
        return;
      }

      const gridEl = document.createElement("div");
      gridEl.className = isPopup ? "popup-tile-grid" : "tile-grid";
      for (const item of filteredSpecs) {
        const slotEl = document.createElement("div");
        slotEl.className = "tile-slot";
        let nativeEl = null;
        if (isPopup) {
          const cacheKey = JSON.stringify(item.tileConfig);
          nativeEl = popupTileCache.get(cacheKey) || null;
          if (!nativeEl) {
            nativeEl = this._getOrCreateNativeTile(item.tileConfig, false);
            if (nativeEl) {
              popupTileCache.set(cacheKey, nativeEl);
              if (Array.isArray(liveChildren)) {
                liveChildren.push(nativeEl);
              }
            }
          }
        } else {
          nativeEl = this._getOrCreateNativeTile(item.tileConfig, true);
        }
        slotEl.appendChild(nativeEl || this._createFallbackTile(item.fallback));
        gridEl.appendChild(slotEl);
      }
      gridHost.appendChild(gridEl);
    };

    const renderToolbar = (focusSearch = false) => {
      if (!showToolbar) {
        toolbarHost.innerHTML = "";
        return;
      }
      if (!isPopup && this._sensorFilterStripCleanup) {
        this._sensorFilterStripCleanup();
        this._sensorFilterStripCleanup = null;
      }
      const SENSOR_FILTER_ICONS = {
        all: "mdi:filter-variant",
        temperature: "mdi:thermometer",
        humidity: "mdi:water-percent",
        illuminance: "mdi:brightness-6",
        air_quality: "mdi:air-filter",
        power_energy: "mdi:flash",
        binary: "mdi:radiobox-marked",
        other: "mdi:chart-line",
      };
      const chipList = [
        { key: "all", label: translate("filter.all", language), count: specs.length, icon: SENSOR_FILTER_ICONS.all },
        ...presentCategories.map((catKey) => ({
          key: catKey,
          label: translate(`filter.${catKey}`, language),
          count: countsByCategory.get(catKey) || 0,
          icon: SENSOR_FILTER_ICONS[catKey] || "mdi:chart-line",
        })),
      ];
      const useCompactDropdown = !isPopup && this._config.layout === "tabs" && chipList.length > 1;
      const activeChip = chipList.find((chip) => chip.key === state.filter) || chipList[0];

      const chipsHtml = useCompactDropdown
        ? `
          <button
            type="button"
            class="mj-dropdown-trigger sensor-filter-dropdown"
            data-sensor-filter-dropdown="1"
            aria-haspopup="listbox"
            aria-expanded="false"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="${escapeHtml(activeChip.icon)}"></ha-icon>
            <span class="mj-dropdown-label">${escapeHtml(activeChip.label)}</span>
            <span class="mj-pill-count">${activeChip.count}</span>
            <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
          </button>
        `
        : chipList.length > 1
          ? `<div class="sensor-filter-bar" role="tablist">${chipList
              .map((chip) =>
                renderFilterChipHtml({
                  label: chip.label,
                  count: chip.count,
                  isActive: state.filter === chip.key,
                  attrs: `data-sensor-filter="${escapeHtml(chip.key)}"`,
                })
              )
              .join("")}</div>`
          : `<div class="sensor-filter-bar" role="tablist">${renderFilterChipHtml({
              label: chipList[0].label,
              count: chipList[0].count,
              isActive: true,
              attrs: `data-sensor-filter="all"`,
            })}</div>`;

      const activeFilterBadgeLabel = state.filter !== "all" ? activeChip?.label || "" : "";
      toolbarHost.innerHTML = `
        <div class="mj-morph-toolbar ${state.searchOpen ? "is-search-open" : ""}" data-sensor-morph-toolbar="1">
          <div class="sensor-toolbar-row mj-morph-filters">
            ${chipsHtml}
            <button
              type="button"
              class="sensor-search-toggle ${state.searchOpen || state.searchQuery ? "active" : ""}"
              data-sensor-search-toggle="1"
              aria-expanded="${state.searchOpen ? "true" : "false"}"
              aria-label="${escapeHtml(translate("search.sensors_toggle", language))}"
            >
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:magnify"></ha-icon>
            </button>
          </div>
          ${renderMorphSearchOverlayHtml({
            inputClass: "sensor-search-input",
            placeholder: translate("search.sensors_placeholder", language),
            value: state.searchQuery,
            backLabel: translate("search.sensors_close", language),
            clearLabel: translate("search.sensors_clear", language),
            activeFilterLabel: activeFilterBadgeLabel,
            clearFilterLabel: translate("search.sensors_clear_filter", language),
            isOpen: state.searchOpen,
          })}
        </div>
      `;

      if (isPopup) {
        if (typeof this._popupSensorFilterStripCleanup === "function") {
          this._popupSensorFilterStripCleanup();
          this._popupSensorFilterStripCleanup = null;
        }
      } else if (typeof this._sensorFilterStripCleanup === "function") {
        this._sensorFilterStripCleanup();
        this._sensorFilterStripCleanup = null;
      }
      const filterBarEl = toolbarHost.querySelector(".sensor-filter-bar");
      if (filterBarEl) {
        const cleanup = attachStripOverflowFade(filterBarEl);
        if (isPopup) {
          this._popupSensorFilterStripCleanup = cleanup;
        } else {
          this._sensorFilterStripCleanup = cleanup;
        }
      }
      const syncSensorSearchDom = (shouldFocus = false) => {
        const morphEl = toolbarHost.querySelector("[data-sensor-morph-toolbar]");
        const toggleBtn = toolbarHost.querySelector("[data-sensor-search-toggle]");
        const currentChip = chipList.find((chip) => chip.key === state.filter);
        syncMorphToolbarState(morphEl, {
          isOpen: state.searchOpen,
          query: state.searchQuery,
          activeFilterLabel: state.filter !== "all" ? currentChip?.label || "" : "",
          shouldFocus,
          toggleBtn,
        });
      };

      const closeAndClearSensorSearch = () => {
        const hadQuery = Boolean(state.searchQuery);
        state.searchQuery = "";
        state.searchOpen = false;
        syncSensorSearchDom(false);
        if (hadQuery) {
          renderGrid();
        }
      };

      const dropdownBtn = toolbarHost.querySelector("[data-sensor-filter-dropdown]");
      if (dropdownBtn) {
        dropdownBtn.addEventListener("click", (clickEvent) => {
          clickEvent.stopPropagation();
          if (typeof this._closeSensorFilterDropdown === "function") {
            const closeFn = this._closeSensorFilterDropdown;
            this._closeSensorFilterDropdown = null;
            closeFn();
            return;
          }
          triggerHaptic("selection");
          this._closeSensorFilterDropdown = openTopLayerDropdownMenu({
            hostElement: this,
            triggerElement: dropdownBtn,
            align: "left",
            items: chipList.map((chip) => ({
              value: chip.key,
              label: chip.label,
              icon: chip.icon,
              badge: String(chip.count),
            })),
            selectedValue: state.filter,
            ariaLabel: translate("tab.sensors", language),
            onSelect: (chosenKey) => {
              if (!chosenKey || chosenKey === state.filter) {
                return;
              }
              triggerHaptic("selection");
              state.filter = chosenKey;
              renderToolbar(false);
              renderGrid();
              gridHost.classList.remove("sensor-grid-fade");
              void gridHost.offsetWidth;
              gridHost.classList.add("sensor-grid-fade");
            },
            onClose: () => {
              this._closeSensorFilterDropdown = null;
            },
          });
        });
      }

      toolbarHost.querySelectorAll("[data-sensor-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextFilter = btn.getAttribute("data-sensor-filter") || "all";
          if (nextFilter === state.filter) return;
          triggerHaptic("selection");
          state.filter = nextFilter;
          renderToolbar(false);
          renderGrid();
          gridHost.classList.remove("sensor-grid-fade");
          void gridHost.offsetWidth;
          gridHost.classList.add("sensor-grid-fade");
        });
      });
      toolbarHost.querySelector("[data-sensor-search-toggle]")?.addEventListener("click", () => {
        triggerHaptic("selection");
        if (state.searchOpen) {
          closeAndClearSensorSearch();
        } else {
          state.searchOpen = true;
          syncSensorSearchDom(true);
        }
      });
      toolbarHost.querySelector("[data-morph-search-back]")?.addEventListener("click", () => {
        triggerHaptic("selection");
        closeAndClearSensorSearch();
      });
      toolbarHost.querySelector("[data-morph-clear-filter]")?.addEventListener("click", () => {
        if (state.filter === "all") return;
        triggerHaptic("selection");
        state.filter = "all";
        renderToolbar(true);
        renderGrid();
      });
      const inputEl = toolbarHost.querySelector(".sensor-search-input");
      if (inputEl) {
        inputEl.addEventListener("input", (evt) => {
          state.searchQuery = evt.target?.value || "";
          syncSensorSearchDom(false);
          renderGrid();
        });
        inputEl.addEventListener("keydown", (keyEvt) => {
          if (keyEvt.key === "Escape") {
            closeAndClearSensorSearch();
          }
        });
        if (focusSearch && state.searchOpen) {
          window.requestAnimationFrame?.(() => inputEl.focus?.({ preventScroll: true }));
        }
      }
      toolbarHost.querySelector("[data-morph-search-clear]")?.addEventListener("click", () => {
        if (state.searchQuery) {
          state.searchQuery = "";
          syncSensorSearchDom(true);
          renderGrid();
        } else {
          closeAndClearSensorSearch();
        }
      });
    };

    renderToolbar(false);
    renderGrid();
    if (showToolbar) {
      stackEl.appendChild(toolbarHost);
    }
    stackEl.appendChild(gridHost);
    hostEl.innerHTML = "";
    hostEl.appendChild(stackEl);
  }

  _renderSensorsPane(sensorCollection, language) {
    const pane = this.shadowRoot?.getElementById("pane-sensors");
    if (!pane || !this._hass) {
      return;
    }
    const hass = this._hass;
    const hasCardHelpers = Boolean(this._cardHelpers);

    const layoutSig = [
      language,
      hasCardHelpers ? 1 : 0,
      sensorCollection.cameraButtons.join(","),
      sensorCollection.sensors.join(","),
      sensorCollection.binaries.join(","),
      ...(hasCardHelpers
        ? []
        : [...sensorCollection.sensors, ...sensorCollection.binaries].map(
            (id) => `${id}:${hass.states?.[id]?.state || ""}`
          )),
    ].join("|");

    if (layoutSig === this._lastSensorsLayoutSignature) {
      return;
    }
    this._lastSensorsLayoutSignature = layoutSig;

    this._mountInteractiveSensorsContainer(pane, sensorCollection, language, { isPopup: false });
  }

  _openCategoryPopup(
    tabId,
    tabLabel,
    sensorCollection,
    deviceCount,
    language,
    { initialFilter = "all" } = {}
  ) {
    this._closePopup({ popHistory: false, animate: false });
    const popupHost = this.shadowRoot?.getElementById("popup-host");
    if (!popupHost || !this._hass) {
      return;
    }

    const areaName =
      this._config.area_name ||
      (this._config.area_id ? this._hass.areas?.[this._config.area_id]?.name || "" : "");

    const bodyEl = document.createElement("div");
    bodyEl.className = "popup-content";
    const liveChildren = [];

    if (tabId === "sensors") {
      this._mountInteractiveSensorsContainer(bodyEl, sensorCollection, language, {
        isPopup: true,
        liveChildren,
        initialFilter,
      });
    } else if (tabId === "devices") {
      const devicesEl = document.createElement("mj-devices-card");
      devicesEl.setConfig?.(this._buildDevicesCardConfig(deviceCount));
      devicesEl.hass = this._hass;
      liveChildren.push(devicesEl);
      bodyEl.appendChild(devicesEl);
    } else if (tabId === "automations") {
      const autoEl = document.createElement("mj-automations-card");
      autoEl.setConfig?.(this._buildAutomationsCardConfig());
      autoEl.hass = this._hass;
      liveChildren.push(autoEl);
      bodyEl.appendChild(autoEl);
    } else if (tabId === "cameras") {
      const cameraCards = Array.isArray(this._config.camera_cards) ? this._config.camera_cards : [];
      const stackEl = document.createElement("div");
      stackEl.className = "cameras-stack";
      if (this._cardHelpers && typeof this._cardHelpers.createCardElement === "function") {
        for (const cardConfig of cameraCards) {
          try {
            const camEl = this._cardHelpers.createCardElement(cardConfig);
            camEl.hass = this._hass;
            liveChildren.push(camEl);
            stackEl.appendChild(camEl);
          } catch {
            // Skip invalid camera card.
          }
        }
      }
      bodyEl.appendChild(stackEl);
    }

    popupHost.setAttribute("data-mj-dialog-host", "");
    if (!this._popupSession) {
      this._popupSession = createAdaptiveDialogSession({
        mountTarget: () => this.shadowRoot?.getElementById("popup-host"),
        historyStateKey: "__mjRoomContextPopupToken",
        width: "medium",
        flexcontent: true,
        allowModeChange: false,
        headerSubtitlePosition: "above",
        onClosed: () => {
          if (typeof this._popupSensorFilterStripCleanup === "function") {
            this._popupSensorFilterStripCleanup();
            this._popupSensorFilterStripCleanup = null;
          }
          this._popupLiveChildren = [];
          this._popupOpenTab = null;
          this._popupDialogEl = null;
        },
      });
    }

    this._popupOpenTab = tabId;
    this._popupLiveChildren = liveChildren;
    const opened = this._popupSession.open({
      hass: this._hass,
      title: tabLabel,
      subtitle: areaName,
      subtitlePosition: "above",
      contentNode: bodyEl,
      pushHistory: true,
    });
    if (!opened) {
      this._popupLiveChildren = [];
      this._popupOpenTab = null;
      this._popupDialogEl = null;
      return;
    }
    this._popupDialogEl = this._popupSession.getDialogElement();
  }

  _closePopup({ popHistory = true, animate = true } = {}) {
    if (this._popupSession) {
      this._popupSession.close({ popHistory, animate });
      if (!animate) {
        this._popupLiveChildren = [];
        this._popupOpenTab = null;
        this._popupDialogEl = null;
      }
      return;
    }
    this._popupOpenTab = null;
    this._popupLiveChildren = [];
    this._popupDialogEl = null;
  }

  _syncVisiblePane(activeTab, deviceCount, language, isSingleCameraOnly, animate = false) {
    const panes = {
      sensors: this.shadowRoot?.getElementById("pane-sensors"),
      devices: this.shadowRoot?.getElementById("pane-devices"),
      automations: this.shadowRoot?.getElementById("pane-automations"),
      cameras: this.shadowRoot?.getElementById("pane-cameras"),
    };
    const emptyPane = this.shadowRoot?.getElementById("pane-empty");

    if (activeTab === "devices") {
      this._ensureDevicesChild(deviceCount);
    } else if (activeTab === "automations") {
      this._ensureAutomationsChild();
    }

    if (activeTab === "cameras") {
      this._mountCameras(language, isSingleCameraOnly);
    } else if (this._mountedCameraEls.length > 0) {
      this._unmountCameras();
    }

    for (const [key, paneEl] of Object.entries(panes)) {
      if (!paneEl) {
        continue;
      }
      const shouldShow = key === activeTab;
      paneEl.hidden = !shouldShow;
      paneEl.classList.remove("animate-in");
      if (shouldShow && animate) {
        void paneEl.offsetWidth;
        paneEl.classList.add("animate-in");
      }
    }
    if (emptyPane) {
      emptyPane.hidden = Boolean(activeTab);
    }
  }

  _update(force = false) {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    this._ensureShell();
    const language = resolveLanguage(this._config, this._hass);
    const isPillsMode = this._config.layout === "pills";
    const isLiveChipsOnlyMode = this._config.layout === "live_chips";

    const showSystemAdmin = canViewSystemAdmin(this._hass, this._config);
    const sensorCollection = this._collectAreaSensorEntities();
    const visibleSensorsCount = collapseAggregateSensors(
      this._hass,
      sensorCollection.sensors,
      { collapsed: true }
    ).visibleEntityIds.length;
    const visibleBinaryIds = collapseAggregateSensors(
      this._hass,
      sensorCollection.binaries,
      { collapsed: true }
    ).visibleEntityIds;
    const visibleBinariesCount = visibleBinaryIds.length;
    const liveStatus = computeRoomLiveStatus(this._hass, visibleBinaryIds, language);
    const sensorCount =
      visibleSensorsCount +
      visibleBinariesCount +
      sensorCollection.cameraButtons.length;
    const deviceSummary = showSystemAdmin
      ? this._collectAreaDeviceSummary()
      : { count: 0, hasAttention: false };
    const automationSummary = showSystemAdmin
      ? this._collectAreaAutomationSummary()
      : { count: 0, runningCount: 0 };
    const cameraCount = Array.isArray(this._config.camera_cards)
      ? this._config.camera_cards.length
      : 0;

    const availableTabs = [];
    if (sensorCount > 0) {
      availableTabs.push({
        id: "sensors",
        icon: "mdi:chart-line",
        label: translate("tab.sensors", language),
        dotTone: liveStatus.sensorsDotTone,
      });
    }
    if (deviceSummary.count > 0) {
      availableTabs.push({
        id: "devices",
        icon: "mdi:devices",
        label: translate("tab.devices", language),
        dotTone: deviceSummary.hasAttention ? "amber" : "",
      });
    }
    if (automationSummary.count > 0) {
      availableTabs.push({
        id: "automations",
        icon: "mdi:robot-outline",
        label: translate("tab.automations", language),
        dotTone: automationSummary.runningCount > 0 ? "green" : "",
      });
    }
    if (cameraCount > 0) {
      availableTabs.push({
        id: "cameras",
        icon: "mdi:cctv",
        label: translate("tab.cameras", language),
        dotTone: "",
      });
    }

    // Desktop live-chips-only mode: stays collapsed (zero height) at rest, appears only while
    // safety alerts, open doors/windows, or active occupancy/motion exist in the room.
    if (isLiveChipsOnlyMode) {
      if (liveStatus.chips.length === 0) {
        this._lastTabSignature = "live_chips|empty";
        const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
        if (tabsSlot) {
          tabsSlot.innerHTML = "";
        }
        this.style.display = "none";
        this._syncVisiblePane(null, 0, language, false, false);
        const emptyPane = this.shadowRoot.getElementById("pane-empty");
        if (emptyPane) {
          emptyPane.hidden = true;
        }
        return;
      }

      this.style.display = "";
      const liveSig = `live_chips|${language}|${liveStatus.signature}`;
      if (force || liveSig !== this._lastTabSignature) {
        this._lastTabSignature = liveSig;
        if (this._stripOverflowCleanup) {
          this._stripOverflowCleanup();
          this._stripOverflowCleanup = null;
        }
        const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
        if (tabsSlot) {
          tabsSlot.hidden = false;
          tabsSlot.innerHTML = `
            <div class="pill-strip" id="room-context-pills">
              ${liveStatus.chips
                .map(
                  (chip) => `
                    <button
                      type="button"
                      class="context-pill live-status-pill tone-${escapeHtml(chip.tone)}"
                      data-live-chip="${escapeHtml(chip.id)}"
                      aria-label="${escapeHtml(chip.label)}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${escapeHtml(chip.icon)}"></ha-icon>
                      <span>${escapeHtml(chip.label)}</span>
                      ${chip.isPulsing ? `<span class="tab-dot danger"></span>` : ""}
                    </button>
                  `
                )
                .join("")}
            </div>
          `;
          const stripEl = tabsSlot.querySelector("#room-context-pills");
          if (stripEl) {
            this._stripOverflowCleanup = attachStripOverflowFade(stripEl);
          }
          tabsSlot.querySelectorAll("[data-live-chip]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const chipId = btn.getAttribute("data-live-chip");
              const chip = liveStatus.chips.find((item) => item.id === chipId);
              if (!chip) {
                return;
              }
              triggerHaptic("selection");
              if (chip.entityIds.length === 1 && chip.primaryEntityId) {
                openMoreInfo(this, chip.primaryEntityId);
              } else {
                this._openCategoryPopup(
                  "sensors",
                  translate("tab.sensors", language),
                  this._collectAreaSensorEntities(),
                  this._collectAreaDeviceSummary().count,
                  language,
                  { initialFilter: "binary" }
                );
              }
            });
          });
        }
      }
      this._syncVisiblePane(null, 0, language, false, false);
      const emptyPane = this.shadowRoot.getElementById("pane-empty");
      if (emptyPane) {
        emptyPane.hidden = true;
      }
      return;
    }

    if (availableTabs.length === 0) {
      this._activeTab = null;
      const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
      if (tabsSlot) {
        tabsSlot.innerHTML = "";
      }
      if (isPillsMode) {
        this.style.display = "none";
      } else {
        this.style.display = "";
        const emptyPane = this.shadowRoot.getElementById("pane-empty");
        if (emptyPane) {
          emptyPane.textContent = translate("empty.none", language);
        }
      }
      this._syncVisiblePane(null, 0, language, false, false);
      return;
    }

    this.style.display = "";

    // Mobile & tablet pills mode: render active live status chips first (when active),
    // followed by a subtle divider and compact category pills opening native dialogs on tap.
    if (isPillsMode) {
      const pillSig = [
        "pills",
        language,
        liveStatus.signature,
        ...availableTabs.map((tab) => `${tab.id}:${tab.dotTone}`),
      ].join("|");

      if (force || pillSig !== this._lastTabSignature) {
        this._lastTabSignature = pillSig;
        if (this._stripOverflowCleanup) {
          this._stripOverflowCleanup();
          this._stripOverflowCleanup = null;
        }
        const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
        if (tabsSlot) {
          const liveChipsHtml = liveStatus.chips
            .map(
              (chip) => `
                <button
                  type="button"
                  class="context-pill live-status-pill tone-${escapeHtml(chip.tone)}"
                  data-live-chip="${escapeHtml(chip.id)}"
                  aria-label="${escapeHtml(chip.label)}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${escapeHtml(chip.icon)}"></ha-icon>
                  <span>${escapeHtml(chip.label)}</span>
                  ${chip.isPulsing ? `<span class="tab-dot danger"></span>` : ""}
                </button>
              `
            )
            .join("");
          const dividerHtml =
            liveStatus.chips.length > 0 && availableTabs.length > 0
              ? `<span class="pill-strip-divider" aria-hidden="true"></span>`
              : "";
          tabsSlot.hidden = false;
          tabsSlot.innerHTML = `
            <div class="pill-strip" id="room-context-pills">
              ${liveChipsHtml}
              ${dividerHtml}
              ${availableTabs
                .map(
                  (tab) => `
                    <button
                      type="button"
                      class="context-pill"
                      data-pill-tab="${tab.id}"
                      aria-label="${escapeHtml(tab.label)}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${escapeHtml(tab.icon)}"></ha-icon>
                      <span>${escapeHtml(tab.label)}</span>
                      ${tab.dotTone ? `<span class="tab-dot ${tab.dotTone}"></span>` : ""}
                    </button>
                  `
                )
                .join("")}
            </div>
          `;
          const stripEl = tabsSlot.querySelector("#room-context-pills");
          if (stripEl) {
            this._stripOverflowCleanup = attachStripOverflowFade(stripEl);
          }
          tabsSlot.querySelectorAll("[data-live-chip]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const chipId = btn.getAttribute("data-live-chip");
              const chip = liveStatus.chips.find((item) => item.id === chipId);
              if (!chip) {
                return;
              }
              triggerHaptic("selection");
              if (chip.entityIds.length === 1 && chip.primaryEntityId) {
                openMoreInfo(this, chip.primaryEntityId);
              } else {
                this._openCategoryPopup(
                  "sensors",
                  translate("tab.sensors", language),
                  this._collectAreaSensorEntities(),
                  this._collectAreaDeviceSummary().count,
                  language,
                  { initialFilter: "binary" }
                );
              }
            });
          });
          tabsSlot.querySelectorAll("[data-pill-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const targetTabId = btn.getAttribute("data-pill-tab");
              const targetMeta = availableTabs.find((tab) => tab.id === targetTabId);
              if (!targetMeta) {
                return;
              }
              triggerHaptic("selection");
              this._openCategoryPopup(
                targetMeta.id,
                targetMeta.label,
                this._collectAreaSensorEntities(),
                this._collectAreaDeviceSummary().count,
                language
              );
            });
          });
        }
      }

      // Keep all inline tab panes hidden in pills mode.
      this._syncVisiblePane(null, 0, language, false, false);
      const emptyPane = this.shadowRoot.getElementById("pane-empty");
      if (emptyPane) {
        emptyPane.hidden = true;
      }
      return;
    }

    // Desktop tabs mode: clean icon + label segmented tabs (no count pills).
    const isSingleCameraOnly = availableTabs.length === 1 && availableTabs[0].id === "cameras";

    if (!this._activeTab || !availableTabs.some((tab) => tab.id === this._activeTab)) {
      const preferred = this._config.default_tab || "sensors";
      this._activeTab = availableTabs.some((tab) => tab.id === preferred)
        ? preferred
        : availableTabs[0].id;
    }

    const tabStructureSig = [
      "tabs",
      language,
      ...availableTabs.map((tab) => `${tab.id}:${tab.dotTone}`),
    ].join("|");
    const tabSig = `${tabStructureSig}#${this._activeTab}`;

    if (force || tabSig !== this._lastTabSignature) {
      const structureChanged = tabStructureSig !== this._lastTabStructureSignature;
      this._lastTabSignature = tabSig;
      this._lastTabStructureSignature = tabStructureSig;
      const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
      if (tabsSlot) {
        if (availableTabs.length <= 1) {
          tabsSlot.hidden = true;
          tabsSlot.innerHTML = "";
        } else {
          tabsSlot.hidden = false;
          const existingTrack = tabsSlot.querySelector?.(".context-tabs");
          if (!existingTrack || structureChanged) {
            tabsSlot.innerHTML = `
              <div class="context-tabs" role="tablist" style="--tab-count:${availableTabs.length};">
                ${availableTabs
                  .map((tab) => {
                    const isActive = tab.id === this._activeTab;
                    return `
                      <button
                        type="button"
                        class="context-tab ${isActive ? "active" : ""}"
                        role="tab"
                        aria-selected="${isActive ? "true" : "false"}"
                        data-context-tab="${tab.id}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${escapeHtml(tab.icon)}"></ha-icon>
                        <span>${escapeHtml(tab.label)}</span>
                        ${tab.dotTone ? `<span class="tab-dot ${tab.dotTone}"></span>` : ""}
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            `;
            tabsSlot.querySelectorAll("[data-context-tab]").forEach((btn) => {
              btn.addEventListener("click", () => {
                const nextTab = btn.getAttribute("data-context-tab");
                if (!nextTab || nextTab === this._activeTab) {
                  return;
                }
                triggerHaptic("selection");
                this._activeTab = nextTab;
                this._update(true);
                this._syncVisiblePane(this._activeTab, deviceSummary.count, language, isSingleCameraOnly, true);
              });
            });
            const newTrack = tabsSlot.querySelector?.(".context-tabs");
            const activeBtn = newTrack?.querySelector?.(".context-tab.active");
            if (newTrack && activeBtn) {
              window.requestAnimationFrame(() => {
                syncSegmentedTabIndicator(newTrack, activeBtn, { animate: false });
              });
            }
          } else {
            existingTrack.querySelectorAll("[data-context-tab]").forEach((btn) => {
              const isActive = btn.getAttribute("data-context-tab") === this._activeTab;
              btn.classList.toggle("active", isActive);
              btn.setAttribute("aria-selected", isActive ? "true" : "false");
            });
            const activeBtn = existingTrack.querySelector(".context-tab.active");
            if (activeBtn) {
              syncSegmentedTabIndicator(existingTrack, activeBtn, { animate: true });
            }
          }
        }
      }
    }

    if (this._activeTab === "sensors") {
      this._renderSensorsPane(sensorCollection, language);
    }
    this._syncVisiblePane(this._activeTab, deviceSummary.count, language, isSingleCameraOnly, false);
  }
}

if (!customElements.get("mj-room-context-card")) {
  customElements.define("mj-room-context-card", MjRoomContextCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-room-context-card")) {
  window.customCards.push({
    type: "mj-room-context-card",
    name: "MJ Room context card",
    description: "Responsive room context sidebar (tabs) and mobile top-pills popup for sensors, devices, automations, and cameras.",
    preview: false,
  });
}
