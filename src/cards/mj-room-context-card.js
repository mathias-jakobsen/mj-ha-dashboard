/**
 * MJ Room Context Card
 * Unified native-style tabbed sidebar card for Room views (1/3 column on desktop, stacked on mobile).
 * Consolidates a room's secondary context into one cohesive <ha-card> with segmented tabs:
 * - Sensors: numeric environment sensors, binary status sensors, and optional camera action buttons.
 * - Devices: embeds custom:mj-devices-card scoped to the room (with live attention dot).
 * - Automations: embeds custom:mj-automations-card scoped to the room (with live running dot).
 * Automatically hides empty tabs, defaults to Sensors (then Devices, then Automations),
 * updates panels in-place with zero scroll jumps, and supports EN + DA i18n.
 */

import {
  createUnavailableFilterContext,
  evaluateUnavailableCooldown,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
import {
  getInteractiveTileCss,
  getMotionTokensCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  escapeHtml,
  getDeviceHierarchy,
  openMoreInfo,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Room context card",
    "card.description": "Tabbed room sidebar combining sensors, devices, and automations in one native card.",
    "tab.sensors": "Sensors",
    "tab.devices": "Devices",
    "tab.automations": "Automations",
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
    "binary.connectivity.on": "Connected",
    "binary.connectivity.off": "Disconnected",
    "binary.plug.on": "Plugged in",
    "binary.plug.off": "Unplugged",
    "binary.battery.on": "Low",
    "binary.battery.off": "Normal",
    "binary.default.on": "On",
    "binary.default.off": "Off",
    "action.press_sent": "Triggered {name}",
    "empty.none": "No room details available",
    "editor.area_id": "Area",
    "editor.default_tab": "Default tab",
    "editor.low_battery_threshold": "Low battery threshold (%)",
  },
  da: {
    "card.name": "MJ Rum-overblikskort",
    "card.description": "Faneopdelt rum-sidepanel der samler sensorer, enheder og automatiseringer i ét kort.",
    "tab.sensors": "Sensorer",
    "tab.devices": "Enheder",
    "tab.automations": "Automatiseringer",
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
    "binary.connectivity.on": "Forbundet",
    "binary.connectivity.off": "Afbrudt",
    "binary.plug.on": "Tilsluttet",
    "binary.plug.off": "Frakoblet",
    "binary.battery.on": "Lavt",
    "binary.battery.off": "Normalt",
    "binary.default.on": "Til",
    "binary.default.off": "Fra",
    "action.press_sent": "Aktiverede {name}",
    "empty.none": "Ingen rumdetaljer tilgængelige",
    "editor.area_id": "Område",
    "editor.default_tab": "Standardfane",
    "editor.low_battery_threshold": "Grænse for lavt batteri (%)",
  },
};

const BINARY_ALERT_CLASSES = new Set([
  "door",
  "window",
  "garage_door",
  "opening",
  "moisture",
  "smoke",
  "gas",
  "carbon_monoxide",
  "tamper",
  "problem",
]);

const SENSOR_CLASS_META = {
  temperature: { icon: "mdi:thermometer", tone: "amber" },
  humidity: { icon: "mdi:water-percent", tone: "blue" },
  power: { icon: "mdi:flash-outline", tone: "green" },
  energy: { icon: "mdi:lightning-bolt-outline", tone: "green" },
  illuminance: { icon: "mdi:brightness-6", tone: "amber" },
  carbon_dioxide: { icon: "mdi:molecule-co2", tone: "teal" },
  pm25: { icon: "mdi:air-filter", tone: "teal" },
  pm10: { icon: "mdi:air-filter", tone: "teal" },
  aqi: { icon: "mdi:air-filter", tone: "teal" },
  volatile_organic_compounds: { icon: "mdi:air-filter", tone: "teal" },
  pressure: { icon: "mdi:gauge", tone: "blue" },
  atmospheric_pressure: { icon: "mdi:gauge", tone: "blue" },
  voltage: { icon: "mdi:sine-wave", tone: "primary" },
  current: { icon: "mdi:current-ac", tone: "primary" },
  signal_strength: { icon: "mdi:wifi", tone: "primary" },
};

const BINARY_CLASS_ICONS = {
  door: ["mdi:door-open", "mdi:door-closed"],
  window: ["mdi:window-open-variant", "mdi:window-closed-variant"],
  garage_door: ["mdi:garage-open", "mdi:garage"],
  opening: ["mdi:door-open", "mdi:door-closed"],
  motion: ["mdi:motion-sensor", "mdi:motion-sensor-off"],
  occupancy: ["mdi:home-account", "mdi:home-outline"],
  presence: ["mdi:home-account", "mdi:home-outline"],
  moisture: ["mdi:water-alert", "mdi:water-check-outline"],
  smoke: ["mdi:smoke-detector-alert", "mdi:smoke-detector"],
  gas: ["mdi:alert-octagon", "mdi:shield-check-outline"],
  problem: ["mdi:alert-circle", "mdi:check-circle-outline"],
  connectivity: ["mdi:lan-connect", "mdi:lan-disconnect"],
  plug: ["mdi:power-plug", "mdi:power-plug-off"],
};

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

function stripAreaPrefix(fullName, areaName) {
  const cleanName = String(fullName || "").trim();
  const cleanArea = String(areaName || "").trim();
  if (!cleanArea || !cleanName.toLowerCase().startsWith(cleanArea.toLowerCase())) {
    return cleanName;
  }
  const remainder = cleanName.slice(cleanArea.length).replace(/^[\s\-–—·:]+/, "").trim();
  if (remainder.length < 2) {
    return cleanName;
  }
  return remainder.charAt(0).toUpperCase() + remainder.slice(1);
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
    this._devicesCardEl = null;
    this._automationsCardEl = null;
    this._lastTabSignature = "";
    this._lastSensorsSignature = "";
    this._hassThrottleTimer = null;
  }

  disconnectedCallback() {
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "area_id", selector: { area: {} } },
        {
          name: "default_tab",
          selector: {
            select: {
              options: [
                { value: "sensors", label: "Sensors" },
                { value: "devices", label: "Devices" },
                { value: "automations", label: "Automations" },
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
      default_tab: "sensors",
      low_battery_threshold: 20,
    };
  }

  setConfig(config) {
    this._config = {
      area_id: "",
      default_tab: "sensors",
      sensor_entities: null,
      binary_sensor_entities: null,
      camera_button_entities: [],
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
    this._lastSensorsSignature = "";
    this._devicesCardEl = null;
    this._automationsCardEl = null;
    if (this._hass) {
      this._update(true);
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }
    if (this._devicesCardEl) {
      this._devicesCardEl.hass = hass;
    }
    if (this._automationsCardEl) {
      this._automationsCardEl.hass = hass;
    }
    if (!this._lastTabSignature) {
      this._update(true);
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
    return 5;
  }

  getGridOptions() {
    return {
      columns: 12,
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
    const sensors = [];
    const binaries = [];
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
      const resolvedArea = entry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
      if (resolvedArea !== areaId) {
        continue;
      }
      const deviceClass = String(stateObj.attributes?.device_class || "").toLowerCase();
      if (entityId.startsWith("sensor.")) {
        if (deviceClass === "battery") {
          continue;
        }
        if (stateObj.attributes?.unit_of_measurement || SENSOR_CLASS_META[deviceClass]) {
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

    const matchedDeviceIds = new Set();
    for (const [deviceId, deviceEntry] of Object.entries(hass.devices)) {
      if (!deviceEntry || excludedDevices.has(deviceId) || deviceEntry.disabled_by != null) {
        continue;
      }
      const chain = getDeviceHierarchy(hass, deviceId);
      if (chain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
        continue;
      }
      if (
        chain.some(
          (dev) => Array.isArray(dev.labels) && dev.labels.some((label) => excludedLabels.has(label))
        )
      ) {
        continue;
      }
      const resolvedArea = deviceEntry.area_id || chain.find((dev) => dev.area_id)?.area_id || null;
      if (resolvedArea !== areaId) {
        continue;
      }
      const parentId = deviceEntry.parent_device_id;
      if (parentId && hass.devices[parentId]) {
        const parentArea =
          hass.devices[parentId].area_id ||
          getDeviceHierarchy(hass, parentId).find((dev) => dev.area_id)?.area_id ||
          null;
        if (!deviceEntry.area_id || deviceEntry.area_id === parentArea) {
          continue;
        }
      }
      matchedDeviceIds.add(deviceId);
    }

    if (matchedDeviceIds.size === 0) {
      return { count: 0, hasAttention: false };
    }

    let hasAttention = false;
    for (const [entityId, entityEntry] of Object.entries(hass.entities || {})) {
      if (!entityEntry || entityEntry.hidden || entityEntry.hidden_by || entityEntry.disabled_by) {
        continue;
      }
      const chain = getDeviceHierarchy(hass, entityEntry.device_id);
      const ownerId = chain.find((dev) => matchedDeviceIds.has(dev.id))?.id;
      if (!ownerId) {
        continue;
      }
      const stateObj = hass.states?.[entityId];
      if (!stateObj) {
        continue;
      }
      if (entityId.startsWith("update.") && stateObj.state === "on") {
        hasAttention = true;
        break;
      }
      if (
        entityId.startsWith("sensor.") &&
        stateObj.attributes?.device_class === "battery" &&
        stateObj.state !== "unavailable" &&
        stateObj.state !== "unknown"
      ) {
        const pct = Number(stateObj.state);
        if (Number.isFinite(pct) && pct <= lowBatteryThreshold) {
          hasAttention = true;
          break;
        }
      }
      if (stateObj.state === "unavailable" && !shouldIgnoreUnavailableEntity(hass, entityId, unavailableContext)) {
        const cooldown = evaluateUnavailableCooldown(entityId, stateObj, unavailableMinMs, nowMs);
        if (cooldown.isConfirmed) {
          hasAttention = true;
          break;
        }
      }
    }

    return { count: matchedDeviceIds.size, hasAttention };
  }

  _collectAreaAutomationSummary() {
    const hass = this._hass;
    const areaId = this._config.area_id;
    if (!hass?.states || !areaId) {
      return { count: 0, runningCount: 0 };
    }
    const excludedEntities = new Set(this._config.excluded_entities || []);
    let count = 0;
    let runningCount = 0;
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
        ha-card.context-card {
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          overflow: hidden;
        }
        ${getSegmentedTabsCss(".context-tabs", ".context-tab", {
          accentVar: "var(--primary-color, #03a9f4)",
        })}
        .context-tabs {
          grid-template-columns: repeat(var(--tab-count, 2), minmax(0, 1fr));
        }
        .context-tab {
          padding: 0 8px;
          gap: 5px;
        }
        .tab-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 17px;
          height: 17px;
          padding: 0 5px;
          box-sizing: border-box;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 600;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.11);
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .context-tab.active .tab-count {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          color: var(--primary-color, #03a9f4);
        }
        .tab-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .tab-dot.amber {
          background: var(--warning-color, #ff9800);
        }
        .tab-dot.green {
          background: var(--success-color, #4caf50);
        }
        .single-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 2px 2px 0;
        }
        .single-header-left {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
          --mdc-icon-size: 18px;
        }
        .single-header-left ha-icon {
          color: var(--primary-color, #03a9f4);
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
        .sensor-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        .sensor-tile {
          appearance: none;
          box-sizing: border-box;
          width: 100%;
          min-height: 54px;
          padding: 9px 10px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05);
          color: var(--primary-text-color);
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        ${getInteractiveTileCss(".sensor-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .sensor-tile.is-alert {
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.42);
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.1);
          --mj-ripple-color: var(--warning-color, #ff9800);
        }
        .sensor-tile.is-active-binary {
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.34);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        .sensor-tile.is-button {
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.28);
        }
        .sensor-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .sensor-icon.tone-amber {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.16);
          color: var(--amber-color, var(--warning-color, #ff9800));
        }
        .sensor-icon.tone-blue {
          background: rgba(var(--rgb-blue-color, 33, 150, 243), 0.16);
          color: var(--blue-color, var(--primary-color, #2196f3));
        }
        .sensor-icon.tone-green {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.16);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .sensor-icon.tone-teal {
          background: rgba(var(--rgb-teal-color, 0, 150, 136), 0.16);
          color: var(--teal-color, #009688);
        }
        .sensor-icon.tone-primary {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          color: var(--primary-color, #03a9f4);
        }
        .sensor-icon.tone-orange {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .sensor-meta {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .sensor-name {
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sensor-value {
          font-size: 12px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sensor-tile.is-alert .sensor-value {
          color: var(--warning-color, #ff9800);
        }
        .sensor-tile.is-active-binary .sensor-value {
          color: var(--primary-color, #03a9f4);
        }
        .empty-state {
          padding: 18px 12px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        @container roomcontext (max-width: 340px) {
          .tab-count {
            display: none;
          }
          .context-tab {
            padding: 0 6px;
            font-size: 12px;
          }
        }
        @container roomcontext (max-width: 280px) {
          .sensor-grid {
            grid-template-columns: 1fr;
          }
        }
        ${getReducedMotionCss()}
      </style>
      <ha-card class="context-card">
        <div id="tabs-slot"></div>
        <div class="panel-pane" id="pane-sensors" hidden></div>
        <div class="panel-pane" id="pane-devices" hidden></div>
        <div class="panel-pane" id="pane-automations" hidden></div>
        <div class="empty-state" id="pane-empty" hidden></div>
      </ha-card>
    `;
  }

  _ensureDevicesChild(deviceCount) {
    const pane = this.shadowRoot?.getElementById("pane-devices");
    if (!pane) {
      return;
    }
    if (!this._devicesCardEl) {
      const devicesEl = document.createElement("mj-devices-card");
      devicesEl.setConfig({
        area_id: this._config.area_id,
        embedded: true,
        compact: true,
        show_filters: deviceCount > 4,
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
      });
      pane.innerHTML = "";
      pane.appendChild(devicesEl);
      this._devicesCardEl = devicesEl;
    }
    if (this._hass && this._devicesCardEl) {
      this._devicesCardEl.hass = this._hass;
    }
  }

  _ensureAutomationsChild(automationCount) {
    const pane = this.shadowRoot?.getElementById("pane-automations");
    if (!pane) {
      return;
    }
    if (!this._automationsCardEl) {
      const autoEl = document.createElement("mj-automations-card");
      autoEl.setConfig({
        area_id: this._config.area_id,
        embedded: true,
        show_filters: automationCount > 4,
        excluded_entities: this._config.excluded_entities || [],
      });
      pane.innerHTML = "";
      pane.appendChild(autoEl);
      this._automationsCardEl = autoEl;
    }
    if (this._hass && this._automationsCardEl) {
      this._automationsCardEl.hass = this._hass;
    }
  }

  _renderSensorsPane(sensorCollection, language) {
    const pane = this.shadowRoot?.getElementById("pane-sensors");
    if (!pane || !this._hass) {
      return;
    }
    const hass = this._hass;
    const areaName = this._config.area_id ? hass.areas?.[this._config.area_id]?.name || "" : "";
    const allIds = [
      ...sensorCollection.cameraButtons,
      ...sensorCollection.sensors,
      ...sensorCollection.binaries,
    ];
    const sensorsSig = [
      language,
      ...allIds.map((entityId) => {
        const st = hass.states?.[entityId];
        return `${entityId}:${st?.state || ""}:${st?.attributes?.friendly_name || ""}`;
      }),
    ].join("|");
    if (sensorsSig === this._lastSensorsSignature) {
      return;
    }
    this._lastSensorsSignature = sensorsSig;

    const tilesHtml = [];

    for (const buttonId of sensorCollection.cameraButtons) {
      const st = hass.states?.[buttonId];
      if (!st) {
        continue;
      }
      const rawName = st.attributes?.friendly_name || buttonId;
      const label = stripAreaPrefix(rawName, areaName);
      const icon = st.attributes?.icon || "mdi:gesture-tap-button";
      tilesHtml.push(`
        <button
          type="button"
          class="sensor-tile is-button"
          data-press-entity="${escapeHtml(buttonId)}"
          data-press-name="${escapeHtml(label)}"
          aria-label="${escapeHtml(label)}"
        >
          <ha-ripple></ha-ripple>
          <span class="sensor-icon tone-orange"><ha-icon icon="${escapeHtml(icon)}"></ha-icon></span>
          <span class="sensor-meta">
            <span class="sensor-name">${escapeHtml(label)}</span>
          </span>
        </button>
      `);
    }

    for (const sensorId of sensorCollection.sensors) {
      const st = hass.states?.[sensorId];
      if (!st) {
        continue;
      }
      const deviceClass = String(st.attributes?.device_class || "").toLowerCase();
      const meta = SENSOR_CLASS_META[deviceClass] || { icon: "mdi:chart-line", tone: "primary" };
      const icon = st.attributes?.icon || meta.icon;
      const rawName = st.attributes?.friendly_name || sensorId;
      const label = stripAreaPrefix(rawName, areaName);
      const valueText = formatNumericSensorValue(st, language);
      tilesHtml.push(`
        <button
          type="button"
          class="sensor-tile"
          data-more-info="${escapeHtml(sensorId)}"
          aria-label="${escapeHtml(`${label}: ${valueText}`)}"
        >
          <ha-ripple></ha-ripple>
          <span class="sensor-icon tone-${meta.tone}"><ha-icon icon="${escapeHtml(icon)}"></ha-icon></span>
          <span class="sensor-meta">
            <span class="sensor-name">${escapeHtml(label)}</span>
            <span class="sensor-value">${escapeHtml(valueText)}</span>
          </span>
        </button>
      `);
    }

    for (const binaryId of sensorCollection.binaries) {
      const st = hass.states?.[binaryId];
      if (!st) {
        continue;
      }
      const deviceClass = String(st.attributes?.device_class || "").toLowerCase();
      const isOn = st.state === "on";
      const isAlert = isOn && BINARY_ALERT_CLASSES.has(deviceClass);
      const iconPair = BINARY_CLASS_ICONS[deviceClass] || ["mdi:radiobox-marked", "mdi:radiobox-blank"];
      const icon = st.attributes?.icon || (isOn ? iconPair[0] : iconPair[1]);
      const rawName = st.attributes?.friendly_name || binaryId;
      const label = stripAreaPrefix(rawName, areaName);
      const stateText = formatBinarySensorState(st, deviceClass, language);
      const tileStateClass = isAlert ? "is-alert" : isOn ? "is-active-binary" : "";
      const iconToneClass = isAlert ? "tone-orange" : isOn ? "tone-primary" : "";
      tilesHtml.push(`
        <button
          type="button"
          class="sensor-tile ${tileStateClass}"
          data-more-info="${escapeHtml(binaryId)}"
          aria-label="${escapeHtml(`${label}: ${stateText}`)}"
        >
          <ha-ripple></ha-ripple>
          <span class="sensor-icon ${iconToneClass}"><ha-icon icon="${escapeHtml(icon)}"></ha-icon></span>
          <span class="sensor-meta">
            <span class="sensor-name">${escapeHtml(label)}</span>
            <span class="sensor-value">${escapeHtml(stateText)}</span>
          </span>
        </button>
      `);
    }

    pane.innerHTML = `<div class="sensor-grid">${tilesHtml.join("")}</div>`;

    pane.querySelectorAll("[data-more-info]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entityId = btn.getAttribute("data-more-info");
        if (entityId) {
          triggerHaptic("selection");
          openMoreInfo(this, entityId);
        }
      });
    });

    pane.querySelectorAll("[data-press-entity]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entityId = btn.getAttribute("data-press-entity");
        const label = btn.getAttribute("data-press-name") || entityId;
        if (entityId && this._hass) {
          triggerHaptic("light");
          this._hass.callService("button", "press", { entity_id: entityId });
          this.dispatchEvent(
            new CustomEvent("hass-notification", {
              detail: {
                message: translate("action.press_sent", language, { name: label }),
                duration: 2400,
              },
              bubbles: true,
              composed: true,
            })
          );
        }
      });
    });
  }

  _syncVisiblePane(activeTab, deviceCount, automationCount, animate = false) {
    const panes = {
      sensors: this.shadowRoot?.getElementById("pane-sensors"),
      devices: this.shadowRoot?.getElementById("pane-devices"),
      automations: this.shadowRoot?.getElementById("pane-automations"),
    };
    const emptyPane = this.shadowRoot?.getElementById("pane-empty");

    if (activeTab === "devices") {
      this._ensureDevicesChild(deviceCount);
    } else if (activeTab === "automations") {
      this._ensureAutomationsChild(automationCount);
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

    const sensorCollection = this._collectAreaSensorEntities();
    const sensorCount =
      sensorCollection.sensors.length +
      sensorCollection.binaries.length +
      sensorCollection.cameraButtons.length;
    const deviceSummary = this._collectAreaDeviceSummary();
    const automationSummary = this._collectAreaAutomationSummary();

    const availableTabs = [];
    if (sensorCount > 0) {
      availableTabs.push({
        id: "sensors",
        icon: "mdi:chart-line",
        label: translate("tab.sensors", language),
        count: sensorCount,
        dotTone: "",
      });
    }
    if (deviceSummary.count > 0) {
      availableTabs.push({
        id: "devices",
        icon: "mdi:devices",
        label: translate("tab.devices", language),
        count: deviceSummary.count,
        dotTone: deviceSummary.hasAttention ? "amber" : "",
      });
    }
    if (automationSummary.count > 0) {
      availableTabs.push({
        id: "automations",
        icon: "mdi:robot-outline",
        label: translate("tab.automations", language),
        count: automationSummary.count,
        dotTone: automationSummary.runningCount > 0 ? "green" : "",
      });
    }

    if (availableTabs.length === 0) {
      this._activeTab = null;
      const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
      if (tabsSlot) {
        tabsSlot.innerHTML = "";
      }
      const emptyPane = this.shadowRoot.getElementById("pane-empty");
      if (emptyPane) {
        emptyPane.textContent = translate("empty.none", language);
      }
      this._syncVisiblePane(null, 0, 0, false);
      return;
    }

    if (!this._activeTab || !availableTabs.some((tab) => tab.id === this._activeTab)) {
      const preferred = this._config.default_tab || "sensors";
      this._activeTab = availableTabs.some((tab) => tab.id === preferred)
        ? preferred
        : availableTabs[0].id;
    }

    const tabSig = [
      language,
      this._activeTab,
      ...availableTabs.map((tab) => `${tab.id}:${tab.count}:${tab.dotTone}`),
    ].join("|");

    if (force || tabSig !== this._lastTabSignature) {
      this._lastTabSignature = tabSig;
      const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
      if (tabsSlot) {
        if (availableTabs.length === 1) {
          const onlyTab = availableTabs[0];
          tabsSlot.innerHTML = `
            <div class="single-header">
              <span class="single-header-left">
                <ha-icon icon="${escapeHtml(onlyTab.icon)}"></ha-icon>
                <span>${escapeHtml(onlyTab.label)}</span>
                ${onlyTab.dotTone ? `<span class="tab-dot ${onlyTab.dotTone}"></span>` : ""}
              </span>
              <span class="tab-count">${onlyTab.count}</span>
            </div>
          `;
        } else {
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
                      <span class="tab-count">${tab.count}</span>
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
              this._syncVisiblePane(
                this._activeTab,
                deviceSummary.count,
                automationSummary.count,
                true
              );
            });
          });
        }
      }
    }

    if (this._activeTab === "sensors") {
      this._renderSensorsPane(sensorCollection, language);
    }
    this._syncVisiblePane(this._activeTab, deviceSummary.count, automationSummary.count, false);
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
    description: "Tabbed room sidebar combining sensors, devices, and automations in one native card.",
  });
}
