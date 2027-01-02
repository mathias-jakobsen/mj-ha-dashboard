/**
 * MJ Vehicle Map Card (`custom:mj-vehicle-map-card`).
 *
 * Thin native-first wrapper around Home Assistant's built-in `type: "map"` card that adds
 * a live, device-persisted person visibility toggle (`Off` / `Me` / `All`) without duplicating
 * Leaflet rendering or breaking native dark mode, avatars, or history paths.
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./shared/card_styles.js";
import {
  escapeHtml,
  loadSharedCardHelpers,
  resolveCardLanguage,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./shared/ui_helpers.js";

export const VEHICLE_MAP_PERSONS_STORAGE_KEY = "mj_vehicle_map_persons_mode_v1";
export const VEHICLE_MAP_PERSONS_EVENT = "mj-vehicle-map-persons-changed";

const VALID_PERSON_MODES = new Set(["none", "me", "all"]);

const TRANSLATIONS = {
  en: {
    "mode.none": "Cars",
    "mode.me": "Me",
    "mode.all": "All",
    "aria.group": "Show people on map",
    "editor.entities": "Vehicle tracker entities",
    "editor.default_persons_mode": "Default people visibility",
    "editor.default_zoom": "Default zoom",
    "editor.hours_to_show": "Hours to show",
    "editor.aspect_ratio": "Aspect ratio",
    "editor.mode_none": "Cars only",
    "editor.mode_me": "Signed-in user",
    "editor.mode_all": "All people",
  },
  da: {
    "mode.none": "Biler",
    "mode.me": "Mig",
    "mode.all": "Alle",
    "aria.group": "Vis personer på kortet",
    "editor.entities": "Køretøjernes positioner",
    "editor.default_persons_mode": "Standardvisning af personer",
    "editor.default_zoom": "Standardzoom",
    "editor.hours_to_show": "Timer at vise",
    "editor.aspect_ratio": "Billedformat",
    "editor.mode_none": "Kun biler",
    "editor.mode_me": "Indlogget bruger",
    "editor.mode_all": "Alle personer",
  },
};

function translate(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

export function normalizeVehicleMapPersonsMode(value, fallback = "me") {
  const normalized = String(value || "").trim().toLowerCase();
  if (VALID_PERSON_MODES.has(normalized)) {
    return normalized;
  }
  return VALID_PERSON_MODES.has(fallback) ? fallback : "me";
}

function readStoredPersonsMode() {
  try {
    const raw = window.localStorage.getItem(VEHICLE_MAP_PERSONS_STORAGE_KEY);
    return VALID_PERSON_MODES.has(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredPersonsMode(mode) {
  if (!VALID_PERSON_MODES.has(mode)) {
    return;
  }
  try {
    window.localStorage.setItem(VEHICLE_MAP_PERSONS_STORAGE_KEY, mode);
  } catch {
    // Ignore restricted storage environments.
  }
}

function hasValidCoordinates(stateObj) {
  if (!stateObj?.attributes) {
    return false;
  }
  const lat = Number(stateObj.attributes.latitude);
  const lng = Number(stateObj.attributes.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng);
}

/**
 * Resolves the effective map entity list combining configured vehicle trackers with
 * visible `person.*` entities according to `personMode` (`"none"` | `"me"` | `"all"`).
 *
 * @param {Object|null} hass - Home Assistant object.
 * @param {string[]} vehicleEntities - Base vehicle `device_tracker.*` entity IDs.
 * @param {string} [personMode="me"] - Requested person visibility mode.
 * @returns {{ entities: string[], visiblePersons: string[], currentUserPerson: string|null, effectiveMode: string }}
 */
export function resolveVehicleMapEntities(hass, vehicleEntities = [], personMode = "me") {
  const requestedMode = normalizeVehicleMapPersonsMode(personMode, "me");
  const baseEntities = [];
  const seen = new Set();

  for (const item of Array.isArray(vehicleEntities) ? vehicleEntities : []) {
    const entityId = typeof item === "string" ? item.trim() : String(item?.entity || "").trim();
    if (!entityId || seen.has(entityId)) {
      continue;
    }
    if (hass?.states && !hass.states[entityId]) {
      continue;
    }
    seen.add(entityId);
    baseEntities.push(entityId);
  }

  const visiblePersons = [];
  let currentUserPerson = null;
  const currentUserId = String(hass?.user?.id || "").trim();
  const currentUserName = String(hass?.user?.name || "").trim().toLowerCase();

  if (hass?.states) {
    for (const [entityId, stateObj] of Object.entries(hass.states)) {
      if (!entityId.startsWith("person.") || !stateObj) {
        continue;
      }
      const regEntry = hass.entities?.[entityId];
      if (regEntry && (regEntry.hidden_by != null || regEntry.disabled_by != null)) {
        continue;
      }
      if (!hasValidCoordinates(stateObj)) {
        continue;
      }
      visiblePersons.push(entityId);

      const attrUserId = String(stateObj.attributes?.user_id || "").trim();
      if (currentUserId && attrUserId && attrUserId === currentUserId) {
        currentUserPerson = entityId;
      } else if (
        !currentUserPerson &&
        currentUserName &&
        String(stateObj.attributes?.friendly_name || "").trim().toLowerCase() === currentUserName
      ) {
        currentUserPerson = entityId;
      }
    }
  }

  visiblePersons.sort((a, b) => a.localeCompare(b));

  let effectiveMode = requestedMode;
  if (visiblePersons.length === 0) {
    effectiveMode = "none";
  } else if (effectiveMode === "me" && !currentUserPerson) {
    effectiveMode = "none";
  }

  const entities = [...baseEntities];
  if (effectiveMode === "me" && currentUserPerson && !seen.has(currentUserPerson)) {
    seen.add(currentUserPerson);
    entities.push(currentUserPerson);
  } else if (effectiveMode === "all") {
    for (const personId of visiblePersons) {
      if (!seen.has(personId)) {
        seen.add(personId);
        entities.push(personId);
      }
    }
  }

  return {
    entities,
    visiblePersons,
    currentUserPerson,
    effectiveMode,
  };
}

class MjVehicleMapCard extends HTMLElement {
  static getConfigForm() {
    return {
      schema: [
        {
          name: "entities",
          selector: { entity: { domain: "device_tracker", multiple: true } },
        },
        {
          name: "default_persons_mode",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "me", label: "Signed-in user" },
                { value: "all", label: "All people" },
                { value: "none", label: "Cars only" },
              ],
            },
          },
        },
        {
          name: "default_zoom",
          selector: { number: { min: 1, max: 20, mode: "box" } },
        },
        {
          name: "hours_to_show",
          selector: { number: { min: 0, max: 168, mode: "box" } },
        },
        {
          name: "aspect_ratio",
          selector: { text: {} },
        },
      ],
      computeLabel: (schema, localize) => {
        const lang = localize?.("ui.common.ok") === "OK" ? "en" : "en";
        return translate(`editor.${schema.name}`, lang) || schema.name;
      },
    };
  }

  static getStubConfig(hass) {
    const tracker = Object.keys(hass?.states || {}).find((id) =>
      id.startsWith("device_tracker.")
    );
    return {
      entities: tracker ? [tracker] : [],
      default_persons_mode: "me",
      default_zoom: 12,
      hours_to_show: 24,
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._shellMounted = false;
    this._mapCard = null;
    this._mapConfigSignature = "";
    this._controlsSignature = "";
    this._helpersPromise = null;
    this._personsMode = readStoredPersonsMode();
    this._boundModeSync = (ev) => {
      const nextMode = normalizeVehicleMapPersonsMode(ev?.detail?.mode, "");
      if (!VALID_PERSON_MODES.has(nextMode) || nextMode === this._personsMode) {
        return;
      }
      this._personsMode = nextMode;
      this._syncView(true);
    };
  }

  connectedCallback() {
    window.addEventListener(VEHICLE_MAP_PERSONS_EVENT, this._boundModeSync);
    if (this._hass) {
      this._syncView(false);
    }
  }

  disconnectedCallback() {
    window.removeEventListener(VEHICLE_MAP_PERSONS_EVENT, this._boundModeSync);
  }

  setConfig(config) {
    if (!config || !Array.isArray(config.entities)) {
      throw new Error("mj-vehicle-map-card requires an 'entities' array.");
    }
    this._config = {
      default_persons_mode: "me",
      default_zoom: 12,
      hours_to_show: 24,
      show_persons_toggle: true,
      ...config,
    };
    const stored = readStoredPersonsMode();
    this._personsMode =
      stored || normalizeVehicleMapPersonsMode(this._config.default_persons_mode, "me");
    this._mapConfigSignature = "";
    this._controlsSignature = "";
    this._ensureShell();
    if (this._hass) {
      this._syncView(false);
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (this._mapCard) {
      this._mapCard.hass = hass;
    }
    if (this.isConnected) {
      this._syncView(false);
    }
  }

  getCardSize() {
    return Number(this._config?.grid_options?.rows) || 5;
  }

  getGridOptions() {
    return {
      columns: "full",
      rows: 5,
      min_rows: 4,
      ...(this._config?.grid_options || {}),
    };
  }

  _ensureShell() {
    if (this._shellMounted || !this.shadowRoot) {
      return;
    }
    this._shellMounted = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 100%;
          ${getMotionTokensCss()}
        }
        ${getReducedMotionCss()}
        ${getNativeRippleSurfaceCss(".map-mode-btn", { hoverOpacity: "0.08", pressedOpacity: "0.14" })}
        ${getSegmentedTabsCss(".map-mode-track", ".map-mode-btn", {
          accentVar: "var(--primary-color, #03a9f4)",
        })}
        .map-shell {
          position: relative;
          width: 100%;
          height: 100%;
          min-height: 220px;
          border-radius: var(--ha-card-border-radius, 12px);
          overflow: hidden;
        }
        .map-shell.has-aspect {
          height: auto;
          min-height: 0;
        }
        .map-host {
          width: 100%;
          height: 100%;
        }
        .map-host > * {
          display: block;
          width: 100%;
          height: 100%;
        }
        .map-mode-overlay {
          position: absolute;
          left: 10px;
          bottom: 10px;
          z-index: 410;
          pointer-events: auto;
          max-width: calc(100% - 20px);
        }
        .map-mode-overlay[hidden] {
          display: none !important;
        }
        .map-mode-track {
          display: inline-grid;
          grid-auto-flow: column;
          grid-auto-columns: minmax(0, auto);
          padding: 3px;
          border-radius: 999px;
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
          gap: 2px;
        }
        .map-mode-track .mj-tab-indicator {
          border-radius: 999px;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          box-shadow: inset 0 0 0 1px rgba(var(--rgb-primary-color, 3, 169, 244), 0.28);
        }
        .map-mode-btn {
          height: 28px;
          padding: 0 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          gap: 5px;
          color: var(--secondary-text-color);
          white-space: nowrap;
        }
        .map-mode-btn ha-icon {
          --mdc-icon-size: 15px;
        }
        .map-mode-btn.active {
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
      </style>
      <div class="map-shell" id="map-shell">
        <div class="map-host" id="map-host"></div>
        <div class="map-mode-overlay" id="map-mode-overlay" hidden></div>
      </div>
    `;
  }

  _buildModeOptions(resolved, language) {
    if (this._config.show_persons_toggle === false || resolved.visiblePersons.length === 0) {
      return [];
    }
    const options = [
      { id: "none", icon: "mdi:car-outline", label: translate("mode.none", language) },
    ];
    if (resolved.currentUserPerson) {
      options.push({
        id: "me",
        icon: "mdi:account-outline",
        label: translate("mode.me", language),
      });
    }
    const hasAdditionalPersons =
      resolved.visiblePersons.length > 1 ||
      (resolved.visiblePersons.length === 1 && !resolved.currentUserPerson);
    if (hasAdditionalPersons) {
      options.push({
        id: "all",
        icon: "mdi:account-group-outline",
        label: translate("mode.all", language),
      });
    }
    return options;
  }

  _setPersonsMode(nextMode) {
    const normalized = normalizeVehicleMapPersonsMode(nextMode, "me");
    if (normalized === this._personsMode) {
      return;
    }
    this._personsMode = normalized;
    writeStoredPersonsMode(normalized);
    window.dispatchEvent(
      new CustomEvent(VEHICLE_MAP_PERSONS_EVENT, { detail: { mode: normalized } })
    );
    this._syncView(true);
  }

  _syncView(animateToggle = false) {
    if (!this._hass || !this.shadowRoot) {
      return;
    }
    this._ensureShell();

    const language = resolveCardLanguage(this._config, this._hass);
    const desiredMode =
      this._personsMode ||
      normalizeVehicleMapPersonsMode(this._config.default_persons_mode, "me");
    const resolved = resolveVehicleMapEntities(this._hass, this._config.entities, desiredMode);

    const shellEl = this.shadowRoot.getElementById("map-shell");
    if (shellEl) {
      shellEl.classList.toggle("has-aspect", Boolean(this._config.aspect_ratio));
    }

    this._renderToggle(resolved, language, animateToggle);
    void this._syncNativeMapCard(resolved.entities);
  }

  _renderToggle(resolved, language, animateToggle) {
    const overlayEl = this.shadowRoot?.getElementById("map-mode-overlay");
    if (!overlayEl) {
      return;
    }
    const modeOptions = this._buildModeOptions(resolved, language);
    if (modeOptions.length <= 1) {
      overlayEl.hidden = true;
      overlayEl.innerHTML = "";
      this._controlsSignature = "hidden";
      return;
    }
    overlayEl.hidden = false;

    const structureSig = `${language}|${modeOptions.map((o) => o.id).join(",")}`;
    const fullSig = `${structureSig}#${resolved.effectiveMode}`;
    if (fullSig === this._controlsSignature) {
      return;
    }
    const structureChanged = !this._controlsSignature.startsWith(`${structureSig}#`);
    this._controlsSignature = fullSig;

    if (structureChanged || !overlayEl.querySelector(".map-mode-track")) {
      overlayEl.innerHTML = `
        <div class="map-mode-track" role="tablist" aria-label="${escapeHtml(translate("aria.group", language))}">
          ${modeOptions
            .map((opt) => {
              const isActive = opt.id === resolved.effectiveMode;
              return `
                <button
                  type="button"
                  class="map-mode-btn ${isActive ? "active" : ""}"
                  role="tab"
                  aria-selected="${isActive ? "true" : "false"}"
                  data-person-mode="${escapeHtml(opt.id)}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${escapeHtml(opt.icon)}"></ha-icon>
                  <span>${escapeHtml(opt.label)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      `;
      overlayEl.querySelectorAll("[data-person-mode]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const nextMode = btn.getAttribute("data-person-mode");
          if (!nextMode) return;
          triggerHaptic("selection");
          this._setPersonsMode(nextMode);
        });
      });
    } else {
      overlayEl.querySelectorAll("[data-person-mode]").forEach((btn) => {
        const isActive = btn.getAttribute("data-person-mode") === resolved.effectiveMode;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", isActive ? "true" : "false");
      });
    }

    const trackEl = overlayEl.querySelector(".map-mode-track");
    const activeBtn = overlayEl.querySelector(".map-mode-btn.active");
    if (trackEl && activeBtn) {
      window.requestAnimationFrame(() => {
        syncSegmentedTabIndicator(trackEl, activeBtn, { animate: animateToggle && !structureChanged });
      });
    }
  }

  async _syncNativeMapCard(entities) {
    const mapConfig = {
      type: "map",
      entities,
      default_zoom: Number(this._config.default_zoom) || 12,
      hours_to_show:
        this._config.hours_to_show != null ? Number(this._config.hours_to_show) : 24,
      ...(this._config.aspect_ratio ? { aspect_ratio: String(this._config.aspect_ratio) } : {}),
    };
    const nextSig = JSON.stringify(mapConfig);
    if (nextSig === this._mapConfigSignature && this._mapCard) {
      this._mapCard.hass = this._hass;
      return;
    }
    this._mapConfigSignature = nextSig;

    const mapHost = this.shadowRoot?.getElementById("map-host");
    if (!mapHost) {
      return;
    }

    if (this._mapCard && typeof this._mapCard.setConfig === "function") {
      try {
        this._mapCard.setConfig(mapConfig);
        this._mapCard.hass = this._hass;
        return;
      } catch {
        // Fall through to recreate native map card cleanly.
      }
    }

    try {
      if (!this._helpersPromise) {
        this._helpersPromise = loadSharedCardHelpers();
      }
      const helpers = await this._helpersPromise;
      if (!this.isConnected || nextSig !== this._mapConfigSignature) {
        return;
      }
      const cardEl = await helpers.createCardElement(mapConfig);
      if (!this.isConnected || nextSig !== this._mapConfigSignature) {
        return;
      }
      cardEl.hass = this._hass;
      this._mapCard = cardEl;
      mapHost.innerHTML = "";
      mapHost.appendChild(cardEl);
    } catch {
      // Ignore transient card helper load errors.
    }
  }
}

if (!customElements.get("mj-vehicle-map-card")) {
  customElements.define("mj-vehicle-map-card", MjVehicleMapCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-vehicle-map-card")) {
  window.customCards.push({
    type: "mj-vehicle-map-card",
    name: "MJ Vehicle map card",
    description: "Native Home Assistant map wrapper with live vehicle and person visibility toggle.",
    preview: false,
  });
}
