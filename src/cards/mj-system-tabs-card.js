/**
 * MJ System Tabs Card
 * Unified native-style tabbed System & maintenance hub consolidating Devices, Batteries,
 * Updates, and Unavailable views into one frameless segmented-tab workspace.
 * - Clean segmented tab bar (icon + label + subtle live status dot, zero count-pill clutter).
 * - Lazily mounts and persists custom:mj-devices-card, custom:mj-batteries-card, and
 *   custom:mj-system-health-card in-place with zero scroll jumps.
 * - Supports default_tab ("devices" | "batteries" | "updates" | "unavailable") for direct deep links.
 */

import {
  createUnavailableFilterContext,
  createVehicleUnavailableMatcher,
  evaluateUnavailableCooldown,
  isVehicleEntityForUnavailable,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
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

const VALID_TABS = new Set(["devices", "batteries", "updates", "unavailable"]);

const TRANSLATIONS = {
  en: {
    "card.name": "MJ System tabs card",
    "card.description": "Unified tabbed maintenance hub combining Devices, Batteries, Updates, and Unavailable.",
    "tab.devices": "Devices",
    "tab.batteries": "Batteries",
    "tab.updates": "Updates",
    "tab.unavailable": "Unavailable",
    "editor.default_tab": "Default tab",
    "editor.low_battery_threshold": "Low battery threshold (%)",
  },
  da: {
    "card.name": "MJ System-fanekort",
    "card.description": "Samlet faneopdelt vedligeholdelsesoversigt med Enheder, Batterier, Opdateringer og Utilgængelige.",
    "tab.devices": "Enheder",
    "tab.batteries": "Batterier",
    "tab.updates": "Opdateringer",
    "tab.unavailable": "Utilgængelige",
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
    this._lastTabSignature = "";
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
        {
          name: "default_tab",
          selector: {
            select: {
              options: [
                { value: "devices", label: "Devices" },
                { value: "batteries", label: "Batteries" },
                { value: "updates", label: "Updates" },
                { value: "unavailable", label: "Unavailable" },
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
    const requestedTab = VALID_TABS.has(config?.default_tab) ? config.default_tab : "devices";
    this._config = {
      default_tab: requestedTab,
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
    if (this._hass) {
      this._update(true);
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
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

  _collectTabIndicators() {
    const hass = this._hass;
    const config = this._config;
    if (!hass?.states) {
      return { hasUpdates: false, hasLowBattery: false, hasUnavailable: false };
    }
    const lowThreshold = Number(config.low_battery_threshold ?? 20);
    const minUnavailableMs = resolveUnavailableMinMs(config);
    const nowMs = Date.now();
    const unavailableContext = createUnavailableFilterContext(hass, config);
    const vehicleMatcher = createVehicleUnavailableMatcher(hass, config);
    const excludedEntities = new Set(config.excluded_entities || []);
    const excludedDevices = new Set(config.excluded_devices || []);
    const excludedAreas = new Set(config.excluded_areas || []);
    const excludedLabels = new Set(config.excluded_labels || []);

    let hasUpdates = false;
    let hasLowBattery = false;
    let hasUnavailable = false;

    for (const [entityId, stateObject] of Object.entries(hass.states)) {
      if (!stateObject || excludedEntities.has(entityId)) {
        continue;
      }
      if (hasUpdates && hasLowBattery && hasUnavailable) {
        break;
      }
      const stateVal = stateObject.state;
      const isCandidateUpdate = !hasUpdates && entityId.startsWith("update.") && stateVal === "on";
      const isCandidateBattery =
        !hasLowBattery &&
        ((entityId.startsWith("sensor.") &&
          stateObject.attributes?.device_class === "battery" &&
          stateVal !== "unavailable" &&
          stateVal !== "unknown") ||
          (entityId.startsWith("binary_sensor.") &&
            stateObject.attributes?.device_class === "battery" &&
            stateVal === "on"));
      const isCandidateUnavailable = !hasUnavailable && stateVal === "unavailable";

      if (!isCandidateUpdate && !isCandidateBattery && !isCandidateUnavailable) {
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

      if (isCandidateUpdate) {
        hasUpdates = true;
      }
      if (
        isCandidateBattery &&
        !isVehicleEntityForUnavailable(entityId, entityEntry, deviceChain, vehicleMatcher)
      ) {
        if (entityId.startsWith("binary_sensor.")) {
          hasLowBattery = true;
        } else {
          const numVal = Number(stateVal);
          if (Number.isFinite(numVal) && numVal <= lowThreshold) {
            hasLowBattery = true;
          }
        }
      }
      if (
        isCandidateUnavailable &&
        !shouldIgnoreUnavailableEntity(entityId, entityEntry, stateObject, deviceChain, unavailableContext)
      ) {
        const cooldown = evaluateUnavailableCooldown(stateObject, minUnavailableMs, nowMs);
        if (cooldown.isEligible) {
          hasUnavailable = true;
        }
      }
    }

    return { hasUpdates, hasLowBattery, hasUnavailable };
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
          gap: 14px;
          min-width: 0;
        }
        ${getSegmentedTabsCss(".system-tabs", ".system-tab", {
          accentVar: "var(--primary-color, #03a9f4)",
        })}
        .system-tabs {
          grid-template-columns: repeat(4, minmax(0, 1fr));
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          border-radius: var(--ha-card-border-radius, 12px);
          padding: 4px;
          max-width: 720px;
          width: 100%;
          box-sizing: border-box;
        }
        .system-tab {
          height: 38px;
          padding: 0 10px;
          gap: 6px;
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
        .tab-dot.blue {
          background: var(--info-color, #03a9f4);
        }
        .tab-dot.orange {
          background: var(--warning-color, #ff9800);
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
          .system-tab {
            padding: 0 6px;
            gap: 4px;
            font-size: 12px;
            --mdc-icon-size: 16px;
          }
        }
        @container systemtabs (max-width: 390px) {
          .system-tab > span:not(.tab-dot) {
            display: none;
          }
          .system-tab {
            --mdc-icon-size: 19px;
          }
        }
        ${getReducedMotionCss()}
      </style>
      <div class="system-shell">
        <div id="tabs-slot"></div>
        <div class="panel-pane" id="pane-devices" hidden></div>
        <div class="panel-pane" id="pane-batteries" hidden></div>
        <div class="panel-pane" id="pane-updates" hidden></div>
        <div class="panel-pane" id="pane-unavailable" hidden></div>
      </div>
    `;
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
      } else if (tabId === "batteries") {
        childEl = document.createElement("mj-batteries-card");
        childEl.setConfig?.({
          low_battery_threshold: Number(cfg.low_battery_threshold ?? 20),
          show_filters: true,
          excluded_entities: cfg.excluded_entities || [],
          excluded_areas: cfg.excluded_areas || [],
          excluded_labels: cfg.excluded_labels || [],
        });
      } else if (tabId === "updates") {
        childEl = document.createElement("mj-system-health-card");
        childEl.setConfig?.({
          ...sharedHealthFields,
          mode: "updates",
          show_heading: false,
        });
      } else {
        childEl = document.createElement("mj-system-health-card");
        childEl.setConfig?.({
          ...sharedHealthFields,
          mode: "unavailable",
          show_heading: false,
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
    const language = resolveLanguage(this._config, this._hass);
    const indicators = this._collectTabIndicators();

    const tabSig = [
      language,
      this._activeTab,
      indicators.hasLowBattery ? 1 : 0,
      indicators.hasUpdates ? 1 : 0,
      indicators.hasUnavailable ? 1 : 0,
    ].join("|");

    if (force || tabSig !== this._lastTabSignature) {
      this._lastTabSignature = tabSig;
      const tabs = [
        { id: "devices", icon: "mdi:devices", label: translate("tab.devices", language), dot: "" },
        {
          id: "batteries",
          icon: "mdi:battery",
          label: translate("tab.batteries", language),
          dot: indicators.hasLowBattery ? "red" : "",
        },
        {
          id: "updates",
          icon: "mdi:update",
          label: translate("tab.updates", language),
          dot: indicators.hasUpdates ? "blue" : "",
        },
        {
          id: "unavailable",
          icon: "mdi:cloud-off-outline",
          label: translate("tab.unavailable", language),
          dot: indicators.hasUnavailable ? "orange" : "",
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
    description: "Unified tabbed maintenance hub combining Devices, Batteries, Updates, and Unavailable.",
  });
}
