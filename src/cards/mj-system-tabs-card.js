/**
 * MJ System Tabs Card
 * Unified native-style System workspace combining:
 * - Optional responsive top status strip of native `mj-nav-tile-card` tiles (Updates popup,
 *   Unavailable popup, Backup, Repairs) — 4-up on desktop, crisp 2x2 on tablet/mobile.
 * - Clean 2-tab segmented switcher (`Devices | Batteries`) with optional live red low-battery dot.
 * - Full-width lazy-mounted `custom:mj-devices-card` and `custom:mj-batteries-card` panes.
 * - Honors transient `consumeSystemTabHandoff()` so links from More / Needs attention open on
 *   the intended tab while the view title always remains truthfully "System".
 */

import {
  createVehicleUnavailableMatcher,
  isVehicleEntityForUnavailable,
} from "../strategy/helpers/system_health.js";
import { consumeSystemTabHandoff } from "../strategy/helpers/storage.js";
import {
  getMotionTokensCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  escapeHtml,
  getDeviceHierarchy as getDeviceChain,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const VALID_TABS = new Set(["devices", "batteries"]);

const TRANSLATIONS = {
  en: {
    "card.name": "MJ System tabs card",
    "card.description": "Unified System workspace with compact status tiles and Devices / Batteries tabs.",
    "tab.devices": "Devices",
    "tab.batteries": "Batteries",
    "editor.default_tab": "Default tab",
    "editor.low_battery_threshold": "Low battery threshold (%)",
  },
  da: {
    "card.name": "MJ System-fanekort",
    "card.description": "Samlet System-oversigt med kompakte statusfliser og faner til Enheder og Batterier.",
    "tab.devices": "Enheder",
    "tab.batteries": "Batterier",
    "editor.default_tab": "Standardfane",
    "editor.low_battery_threshold": "Grænse for lavt batteri (%)",
  },
};

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

class MjSystemTabsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._activeTab = "devices";
    this._shellMounted = false;
    this._mountedChildren = new Map();
    this._statusTileEls = [];
    this._statusStripBuilt = false;
    this._lastTabSignature = "";
    this._hassThrottleTimer = null;
  }

  connectedCallback() {
    const handoffTab = consumeSystemTabHandoff();
    if (handoffTab && VALID_TABS.has(handoffTab) && handoffTab !== this._activeTab) {
      this._activeTab = handoffTab;
      this._lastTabSignature = "";
      if (this._hass) {
        this._update(true);
      }
    }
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
        {
          name: "default_tab",
          selector: {
            select: {
              options: [
                { value: "devices", label: "Devices" },
                { value: "batteries", label: "Batteries" },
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
      default_tab: "devices",
      low_battery_threshold: 20,
    };
  }

  setConfig(config) {
    const handoffTab = consumeSystemTabHandoff();
    const requestedTab = VALID_TABS.has(handoffTab)
      ? handoffTab
      : VALID_TABS.has(config?.default_tab)
        ? config.default_tab
        : "devices";
    this._config = {
      default_tab: requestedTab,
      status_tiles: [],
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
      vehicle_entities: [],
      excluded_entities: [],
      excluded_devices: [],
      excluded_areas: [],
      excluded_labels: [],
      ...(config || {}),
    };
    this._activeTab = requestedTab;
    this._lastTabSignature = "";
    this._mountedChildren.clear();
    this._statusTileEls = [];
    this._statusStripBuilt = false;
    if (this._hass) {
      this._update(true);
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }
    for (const tileEl of this._statusTileEls) {
      tileEl.hass = hass;
    }
    for (const childEl of this._mountedChildren.values()) {
      childEl.hass = hass;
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
    }, 300);
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return {
      columns: "full",
      min_columns: 6,
      rows: "auto",
    };
  }

  _hasLowBatteries() {
    const hass = this._hass;
    const config = this._config;
    if (!hass?.states) {
      return false;
    }
    const lowThreshold = Number(config.low_battery_threshold ?? 20);
    const vehicleMatcher = createVehicleUnavailableMatcher(hass, config);
    const excludedEntities = new Set(config.excluded_entities || []);
    const excludedDevices = new Set(config.excluded_devices || []);
    const excludedAreas = new Set(config.excluded_areas || []);
    const excludedLabels = new Set(config.excluded_labels || []);

    for (const [entityId, stateObject] of Object.entries(hass.states)) {
      if (!stateObject || excludedEntities.has(entityId)) {
        continue;
      }
      const stateVal = stateObject.state;
      const isCandidateBattery =
        (entityId.startsWith("sensor.") &&
          stateObject.attributes?.device_class === "battery" &&
          stateVal !== "unavailable" &&
          stateVal !== "unknown") ||
        (entityId.startsWith("binary_sensor.") &&
          stateObject.attributes?.device_class === "battery" &&
          stateVal === "on");

      if (!isCandidateBattery) {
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
      const deviceChain = getDeviceChain(hass, entityEntry?.device_id);
      if (deviceChain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
        continue;
      }
      const areaId =
        entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
      if (areaId && excludedAreas.has(areaId)) {
        continue;
      }
      if (excludedLabels.size > 0) {
        const allLabels = [
          ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
          ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
        ];
        if (allLabels.some((labelId) => excludedLabels.has(labelId))) {
          continue;
        }
      }
      if (isVehicleEntityForUnavailable(entityId, entityEntry, deviceChain, vehicleMatcher)) {
        continue;
      }

      if (entityId.startsWith("binary_sensor.")) {
        return true;
      }
      const numVal = Number(stateVal);
      if (Number.isFinite(numVal) && numVal <= lowThreshold) {
        return true;
      }
    }

    return false;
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
          container-name: systemtabs;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        .system-shell {
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-width: 0;
        }
        .status-strip {
          display: grid;
          grid-template-columns: repeat(var(--status-count, 4), minmax(0, 1fr));
          gap: 10px;
          align-items: stretch;
          min-width: 0;
        }
        .status-strip[hidden] {
          display: none !important;
        }
        .status-strip > * {
          min-width: 0;
        }
        @container systemtabs (max-width: 859px) {
          .status-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container systemtabs (max-width: 340px) {
          .status-strip {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        .catalog-shell {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }
        ${getSegmentedTabsCss(".system-tabs", ".system-tab", {
          accentVar: "var(--primary-color, #03a9f4)",
        })}
        .system-tabs {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          border-radius: var(--ha-card-border-radius, 12px);
          padding: 4px;
          max-width: 420px;
          width: 100%;
          box-sizing: border-box;
        }
        .system-tab {
          height: 38px;
          padding: 0 12px;
          gap: 7px;
          font-size: 13px;
        }
        .system-tab.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-text-color);
          box-shadow: none;
        }
        .tab-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .tab-dot.red {
          background: var(--error-color, #f44336);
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
        @container systemtabs (max-width: 520px) {
          .system-tabs {
            max-width: none;
          }
        }
        ${getReducedMotionCss()}
      </style>
      <div class="system-shell">
        <div class="status-strip" id="status-strip" hidden></div>
        <div class="catalog-shell">
          <div id="tabs-slot"></div>
          <div class="panel-pane" id="pane-devices" hidden></div>
          <div class="panel-pane" id="pane-batteries" hidden></div>
        </div>
      </div>
    `;
  }

  _ensureStatusStrip() {
    if (this._statusStripBuilt) {
      return;
    }
    this._statusStripBuilt = true;
    const stripEl = this.shadowRoot?.getElementById("status-strip");
    if (!stripEl) {
      return;
    }
    const tileConfigs = Array.isArray(this._config.status_tiles) ? this._config.status_tiles : [];
    if (tileConfigs.length === 0) {
      stripEl.hidden = true;
      stripEl.innerHTML = "";
      this._statusTileEls = [];
      return;
    }

    stripEl.hidden = false;
    stripEl.style.setProperty("--status-count", String(Math.min(4, tileConfigs.length)));
    stripEl.innerHTML = "";
    this._statusTileEls = [];

    for (const tileConfig of tileConfigs) {
      if (!tileConfig || typeof tileConfig !== "object") {
        continue;
      }
      const tileEl = document.createElement("mj-nav-tile-card");
      tileEl.setConfig?.(tileConfig);
      if (this._hass) {
        tileEl.hass = this._hass;
      }
      stripEl.appendChild(tileEl);
      this._statusTileEls.push(tileEl);
    }
  }

  _ensureChildForTab(tabId) {
    const pane = this.shadowRoot?.getElementById(`pane-${tabId}`);
    if (!pane) {
      return;
    }
    let childEl = this._mountedChildren.get(tabId);
    if (!childEl) {
      const cfg = this._config;
      const sharedHealthFields = {
        low_battery_threshold: Number(cfg.low_battery_threshold ?? 20),
        unavailable_min_minutes: Number(cfg.unavailable_min_minutes ?? 15),
        ignore_vehicle_unavailable: cfg.ignore_vehicle_unavailable !== false,
        ignore_expected_unavailable: cfg.ignore_expected_unavailable !== false,
        ignore_unavailable_label: cfg.ignore_unavailable_label || "ignore_unavailable",
        unavailable_excluded_entities: cfg.unavailable_excluded_entities || [],
        unavailable_excluded_devices: cfg.unavailable_excluded_devices || [],
        unavailable_excluded_labels: cfg.unavailable_excluded_labels || [],
        vehicle_label: cfg.vehicle_label || "vehicle",
        vehicle_device_ids: cfg.vehicle_device_ids || [],
        vehicle_device_names: cfg.vehicle_device_names || [],
        vehicle_entities: cfg.vehicle_entities || [],
        excluded_entities: cfg.excluded_entities || [],
        excluded_devices: cfg.excluded_devices || [],
        excluded_areas: cfg.excluded_areas || [],
        excluded_labels: cfg.excluded_labels || [],
      };

      if (tabId === "devices") {
        childEl = document.createElement("mj-devices-card");
        childEl.setConfig?.({
          ...sharedHealthFields,
          show_filters: true,
          show_manufacturer: true,
          show_unassigned: true,
        });
      } else {
        childEl = document.createElement("mj-batteries-card");
        childEl.setConfig?.({
          low_battery_threshold: Number(cfg.low_battery_threshold ?? 20),
          show_filters: true,
          excluded_entities: cfg.excluded_entities || [],
          excluded_areas: cfg.excluded_areas || [],
          excluded_labels: cfg.excluded_labels || [],
        });
      }

      pane.innerHTML = "";
      pane.appendChild(childEl);
      this._mountedChildren.set(tabId, childEl);
    }

    if (this._hass && childEl) {
      childEl.hass = this._hass;
    }
  }

  _syncVisiblePane(animate = false) {
    this._ensureChildForTab(this._activeTab);
    for (const tabId of VALID_TABS) {
      const paneEl = this.shadowRoot?.getElementById(`pane-${tabId}`);
      if (!paneEl) {
        continue;
      }
      const shouldShow = tabId === this._activeTab;
      paneEl.hidden = !shouldShow;
      paneEl.classList.remove("animate-in");
      if (shouldShow && animate) {
        void paneEl.offsetWidth;
        paneEl.classList.add("animate-in");
      }
    }
  }

  _update(force = false) {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    this._ensureShell();
    this._ensureStatusStrip();
    const language = resolveLanguage(this._config, this._hass);
    const hasLowBattery = this._hasLowBatteries();

    const tabSig = [language, this._activeTab, hasLowBattery ? 1 : 0].join("|");

    if (force || tabSig !== this._lastTabSignature) {
      this._lastTabSignature = tabSig;
      const tabs = [
        { id: "devices", icon: "mdi:devices", label: translate("tab.devices", language), dot: "" },
        {
          id: "batteries",
          icon: "mdi:battery",
          label: translate("tab.batteries", language),
          dot: hasLowBattery ? "red" : "",
        },
      ];
      const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
      if (tabsSlot) {
        tabsSlot.innerHTML = `
          <div class="system-tabs" role="tablist">
            ${tabs
              .map((tab) => {
                const isActive = tab.id === this._activeTab;
                return `
                  <button
                    type="button"
                    class="system-tab ${isActive ? "active" : ""}"
                    role="tab"
                    aria-selected="${isActive ? "true" : "false"}"
                    aria-label="${escapeHtml(tab.label)}"
                    data-system-tab="${tab.id}"
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${escapeHtml(tab.icon)}"></ha-icon>
                    <span>${escapeHtml(tab.label)}</span>
                    ${tab.dot ? `<span class="tab-dot ${tab.dot}"></span>` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>
        `;
        tabsSlot.querySelectorAll("[data-system-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const nextTab = btn.getAttribute("data-system-tab");
            if (!nextTab || nextTab === this._activeTab) {
              return;
            }
            triggerHaptic("selection");
            this._activeTab = nextTab;
            this._update(true);
            this._syncVisiblePane(true);
          });
        });
      }
    }

    this._syncVisiblePane(false);
  }
}

if (!customElements.get("mj-system-tabs-card")) {
  customElements.define("mj-system-tabs-card", MjSystemTabsCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-system-tabs-card")) {
  window.customCards.push({
    type: "mj-system-tabs-card",
    name: "MJ System tabs card",
    description: "Unified System workspace with compact status tiles and Devices / Batteries tabs.",
  });
}
