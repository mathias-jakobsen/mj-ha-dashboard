/**
 * MJ Integrations & settings card (`custom:mj-integrations-settings-card`).
 *
 * Lean first-party native Home Assistant card supporting three focused modes:
 * - `"opt_out_grid"`: Admin dashboard integration opt-in/opt-out cards inside the
 *   #dashboard-integrations popup (full `<ha-ripple>` + hover feedback; tapping a card
 *   opens that integration in Home Assistant while `<ha-switch>` toggles opt-out).
 * - `"zones_bar"`: Native tile-matched custom Zone controller strip on the Lights view
 *   whose admin gear button opens `#zone-settings-<idx>` via `mj-popup-card`.
 * - `"dynamic_lighting_bar"`: Native tile-matched live circadian status strip on the
 *   Lights view whose admin gear button opens `#dl-profile-<idx>` via `mj-popup-card`.
 */

import {
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
} from "./shared/card_styles.js";
import {
  CARD_PREFS_EVENT_NAME,
  ensureDashboardPrefsSynced,
} from "./shared/dashboard_prefs_sync.js";
import {
  escapeHtml,
  kelvinToRgb,
  navigateToDashboardPath,
  resolveCardLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import {
  canViewIntegrationSettings,
  discoverEcosystemIntegrations,
  isIntegrationEnabled,
  setIntegrationUiOverride,
} from "../strategy/helpers/integrations.js";
import { isHassAdminUser } from "../strategy/helpers/system_health.js";

const TRANSLATIONS = {
  en: {
    "status.enabled": "Active",
    "status.disabled": "Opted out",
    "tab.dynamic_areas": "Dynamic Areas",
    "tab.dynamic_lighting": "Dynamic Lighting",
    "tab.danish_energy_prices": "Energy prices",
    "tab.dynamic_weather": "Dynamic Weather",
    "tab.logic_group_matrix": "Logic Group Matrix",
    "tab.tesla_public_key": "Tesla Public Key",
    "dl.sleep": "Sleep",
    "dl.paused": "Paused",
    "dl.overrides": "{count} overrides",
    "dl.reset": "Reset",
    "dl.apply": "Apply now",
    "dl.settings": "Profile settings",
    "area.keep_on": "Keep lights on",
    "area.settings": "Zone settings",
    "zone.lights_on": "{active}/{total} on",
    "zone.lights_off": "All off",
    "editor.mode": "Display mode",
    "editor.mode_opt_out_grid": "Active dashboard integrations",
    "editor.mode_zones_bar": "Dynamic Areas zones bar",
    "editor.mode_dynamic_lighting_bar": "Dynamic Lighting status bar",
    "editor.settings_visibility": "Settings visibility",
    "editor.vis_admin": "Admins only",
    "editor.vis_all": "All users",
    "editor.vis_hidden": "Hidden",
  },
  da: {
    "status.enabled": "Aktiv",
    "status.disabled": "Fravalgt",
    "tab.dynamic_areas": "Dynamic Areas",
    "tab.dynamic_lighting": "Dynamic Lighting",
    "tab.danish_energy_prices": "Elpriser",
    "tab.dynamic_weather": "Dynamic Weather",
    "tab.logic_group_matrix": "Logic Group Matrix",
    "tab.tesla_public_key": "Tesla Public Key",
    "dl.sleep": "Nat",
    "dl.paused": "Pauset",
    "dl.overrides": "{count} overstyringer",
    "dl.reset": "Nulstil",
    "dl.apply": "Anvend nu",
    "dl.settings": "Profilindstillinger",
    "area.keep_on": "Hold lys tændt",
    "area.settings": "Zoneindstillinger",
    "zone.lights_on": "{active}/{total} tændt",
    "zone.lights_off": "Slukket",
    "editor.mode": "Visningstilstand",
    "editor.mode_opt_out_grid": "Aktive dashboard-integrationer",
    "editor.mode_zones_bar": "Dynamic Areas-zoner",
    "editor.mode_dynamic_lighting_bar": "Dynamic Lighting-statuslinje",
    "editor.settings_visibility": "Synlighed for indstillinger",
    "editor.vis_admin": "Kun administratorer",
    "editor.vis_all": "Alle brugere",
    "editor.vis_hidden": "Skjult",
  },
};

function translate(key, language = "en", params = {}) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  let value = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    value = value.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  }
  return value;
}

class MjIntegrationsSettingsCard extends HTMLElement {
  static getConfigForm() {
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        {
          name: "mode",
          selector: {
            select: {
              options: [
                { value: "opt_out_grid", label: translate("editor.mode_opt_out_grid", editorLang) },
                { value: "zones_bar", label: translate("editor.mode_zones_bar", editorLang) },
                {
                  value: "dynamic_lighting_bar",
                  label: translate("editor.mode_dynamic_lighting_bar", editorLang),
                },
              ],
            },
          },
        },
        {
          name: "settings_visibility",
          selector: {
            select: {
              options: [
                { value: "admin", label: translate("editor.vis_admin", editorLang) },
                { value: "all", label: translate("editor.vis_all", editorLang) },
                { value: "hidden", label: translate("editor.vis_hidden", editorLang) },
              ],
            },
          },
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
      mode: "opt_out_grid",
      settings_visibility: "admin",
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { mode: "opt_out_grid", settings_visibility: "admin" };
    this._hass = null;
    this._lastSignature = "";
    this._hassThrottleTimerId = null;
    this._onPrefsChanged = () => {
      this._lastSignature = "";
      this._render();
    };
  }

  connectedCallback() {
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._onPrefsChanged);
    if (this._hass) {
      this._render();
    }
  }

  disconnectedCallback() {
    window.removeEventListener(CARD_PREFS_EVENT_NAME, this._onPrefsChanged);
    if (this._hassThrottleTimerId !== null) {
      window.clearTimeout(this._hassThrottleTimerId);
      this._hassThrottleTimerId = null;
    }
  }

  setConfig(config) {
    this._config = {
      mode: "opt_out_grid",
      settings_visibility: "admin",
      ...(config || {}),
    };
    this._lastSignature = "";
    if (this._hass && this.isConnected) {
      this._render();
    }
  }

  set hass(hass) {
    const hadHass = Boolean(this._hass);
    this._hass = hass;
    void ensureDashboardPrefsSynced(hass);
    if (!this.isConnected) {
      return;
    }
    if (!hadHass) {
      this._render();
      return;
    }
    if (this._hassThrottleTimerId !== null) {
      return;
    }
    this._hassThrottleTimerId = window.setTimeout(() => {
      this._hassThrottleTimerId = null;
      if (this.isConnected && this._hass) {
        this._render();
      }
    }, 250);
  }

  getCardSize() {
    return 2;
  }

  getGridOptions() {
    return {
      columns: "full",
      rows: "auto",
    };
  }

  _buildOptionsForHelpers() {
    return {
      integrations: {
        settings_visibility: this._config.settings_visibility || "admin",
        ...(this._config.integrations || {}),
      },
    };
  }

  _computeSignature() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const mode = this._config.mode || "opt_out_grid";
    const isAdmin = Boolean(hass?.user?.is_admin);
    const opts = this._buildOptionsForHelpers();

    if (mode === "zones_bar") {
      const eco = discoverEcosystemIntegrations(hass, opts);
      const zones = eco.dynamicAreas.enabled
        ? eco.dynamicAreas.allScopes.filter((s) => s.scopeType === "zone" && s.lights?.all)
        : [];
      const sig = zones
        .map((z) => {
          const lightSt = hass?.states?.[z.lights.all];
          const holdSt = z.presenceHoldSwitch ? hass?.states?.[z.presenceHoldSwitch]?.state : "";
          return `${z.deviceId}:${lightSt?.state || ""}:${lightSt?.attributes?.active_lights_count ?? ""}:${holdSt}`;
        })
        .join("|");
      return `${mode}|${lang}|${isAdmin}|${sig}`;
    }

    if (mode === "dynamic_lighting_bar") {
      const eco = discoverEcosystemIntegrations(hass, opts);
      const profiles = eco.dynamicLighting.enabled ? eco.dynamicLighting.profiles : [];
      const sig = profiles
        .map((p) => {
          const ids = [
            p.enabledSwitch,
            p.sleepModeSwitch,
            p.colorTempSensor,
            p.brightnessSensor,
            p.manualOverridesSensor,
            p.pausedBinarySensor,
          ].filter(Boolean);
          return `${p.deviceId}:${ids.map((id) => hass?.states?.[id]?.state || "").join(",")}`;
        })
        .join("|");
      return `${mode}|${lang}|${isAdmin}|${sig}`;
    }

    const eco = discoverEcosystemIntegrations(hass, opts);
    const enabledMask = [
      eco.dynamicAreas.detected ? (eco.dynamicAreas.enabled ? "1" : "0") : "-",
      eco.dynamicLighting.detected ? (eco.dynamicLighting.enabled ? "1" : "0") : "-",
      eco.danishEnergyPrices.detected ? (eco.danishEnergyPrices.enabled ? "1" : "0") : "-",
      eco.dynamicWeather.detected ? (eco.dynamicWeather.enabled ? "1" : "0") : "-",
      eco.logicGroupMatrix.detected ? (eco.logicGroupMatrix.enabled ? "1" : "0") : "-",
      eco.teslaPublicKey.detected ? (eco.teslaPublicKey.enabled ? "1" : "0") : "-",
    ].join("");
    return `${mode}|${lang}|${isAdmin}|${enabledMask}`;
  }

  _render() {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    const sig = this._computeSignature();
    if (sig === this._lastSignature) {
      return;
    }
    this._lastSignature = sig;

    const mode = this._config.mode || "opt_out_grid";
    if (mode === "dynamic_lighting_bar") {
      this._renderDynamicLightingBar();
    } else if (mode === "zones_bar") {
      this._renderZonesBar();
    } else {
      this._renderOptOutGrid();
    }
  }

  _renderOptOutGrid() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    if (!canViewIntegrationSettings(hass, opts)) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }

    const eco = discoverEcosystemIntegrations(hass, opts);
    const catalog = [
      { domain: "dynamic_areas", icon: "mdi:floor-plan", data: eco.dynamicAreas },
      { domain: "dynamic_lighting", icon: "mdi:sun-clock-outline", data: eco.dynamicLighting },
      { domain: "danish_energy_prices", icon: "mdi:flash-outline", data: eco.danishEnergyPrices },
      { domain: "dynamic_weather", icon: "mdi:weather-partly-cloudy", data: eco.dynamicWeather },
      { domain: "logic_group_matrix", icon: "mdi:light-switch", data: eco.logicGroupMatrix },
      { domain: "tesla_public_key", icon: "mdi:key-variant", data: eco.teslaPublicKey },
    ].filter((item) => item.data.detected);

    if (catalog.length === 0) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    this.style.display = "";

    const cardsHtml = catalog
      .map((item) => {
        const isEnabled = isIntegrationEnabled(item.domain, opts);
        const label = translate(`tab.${item.domain}`, lang);
        return `
          <div class="opt-row" role="button" tabindex="0" data-open-domain="${escapeHtml(item.domain)}">
            <ha-ripple></ha-ripple>
            <div class="opt-left">
              <span class="opt-icon ${isEnabled ? "" : "is-off"}">
                <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
              </span>
              <div class="opt-text">
                <div class="opt-title">${escapeHtml(label)}</div>
                <div class="opt-sub">${escapeHtml(translate(isEnabled ? "status.enabled" : "status.disabled", lang))}</div>
              </div>
            </div>
            <ha-switch
              ${isEnabled ? "checked" : ""}
              data-opt-domain="${escapeHtml(item.domain)}"
              aria-label="${escapeHtml(label)}"
            ></ha-switch>
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".opt-row")}
        ${getReducedMotionCss()}
        .opt-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
          gap: 8px;
        }
        .opt-row {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 56px;
          padding: 10px 12px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          cursor: pointer;
          text-align: left;
          transition: background-color 140ms ease;
        }
        @media (hover: hover) {
          .opt-row:hover {
            background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, var(--primary-text-color));
          }
        }
        .opt-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
        .opt-icon {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          display: inline-flex; align-items: center; justify-content: center;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
          color: var(--primary-color);
        }
        .opt-icon ha-icon { --mdc-icon-size: 18px; }
        .opt-icon.is-off { background: rgba(127, 127, 127, 0.14); color: var(--secondary-text-color); }
        .opt-text { min-width: 0; flex: 1; }
        .opt-title {
          font-size: 14px; font-weight: 500; line-height: 20px;
          color: var(--primary-text-color);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .opt-sub { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); margin-top: 1px; }
      </style>
      <div class="opt-grid">${cardsHtml}</div>
    `;

    this.shadowRoot.querySelectorAll("ha-switch[data-opt-domain]").forEach((sw) => {
      sw.addEventListener("click", (ev) => {
        ev.stopPropagation();
      });
      sw.addEventListener("change", (ev) => {
        ev.stopPropagation();
        const domain = sw.getAttribute("data-opt-domain");
        if (!domain) return;
        triggerHaptic("selection");
        setIntegrationUiOverride(domain, Boolean(sw.checked), hass);
      });
    });

    this.shadowRoot.querySelectorAll("[data-open-domain]").forEach((cardEl) => {
      const openIntegration = () => {
        const domain = cardEl.getAttribute("data-open-domain");
        if (domain) {
          triggerHaptic("light");
          navigateToDashboardPath(`/config/integrations/integration/${domain}`, {
            replace: Boolean(window.location?.hash === "#dashboard-integrations"),
          });
        }
      };
      cardEl.addEventListener("click", (ev) => {
        if (ev.target?.closest?.("ha-switch")) return;
        openIntegration();
      });
      cardEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openIntegration();
        }
      });
    });
  }

  _renderZonesBar() {
    const hass = this._hass;
    if (!isHassAdminUser(hass)) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    const eco = discoverEcosystemIntegrations(hass, opts);
    const zones = eco.dynamicAreas.enabled
      ? eco.dynamicAreas.allScopes.filter((s) => s.scopeType === "zone" && s.lights?.all)
      : [];
    const canConfig = canViewIntegrationSettings(hass, opts);

    if (zones.length === 0) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    this.style.display = "";

    const rowsHtml = zones
      .map((zone, idx) => {
        const lightEntity = zone.lights.all;
        const lightSt = hass.states?.[lightEntity];
        const isOn = lightSt?.state === "on";
        const activeCount = Number(lightSt?.attributes?.active_lights_count ?? 0);
        const totalCount = Number(lightSt?.attributes?.total_lights_count ?? 0);
        const statusText =
          isOn && totalCount > 0
            ? translate("zone.lights_on", lang, { active: activeCount, total: totalCount })
            : translate("zone.lights_off", lang);
        const memberSubtitle =
          Array.isArray(zone.memberAreaNames) && zone.memberAreaNames.length > 0
            ? `${zone.memberAreaNames.join(", ")} · ${statusText}`
            : statusText;
        const isHoldOn = zone.presenceHoldSwitch
          ? hass.states?.[zone.presenceHoldSwitch]?.state === "on"
          : false;

        return `
          <div class="tile-strip-card ${isOn ? "is-on" : ""}">
            <div class="tile-main">
              <button type="button" class="tile-icon-btn ${isOn ? "is-on" : ""}" data-toggle-light="${escapeHtml(lightEntity)}" aria-label="${escapeHtml(zone.name)}">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:floor-plan"></ha-icon>
              </button>
              <div class="tile-info">
                <div class="tile-primary">${escapeHtml(zone.name)}</div>
                <div class="tile-secondary">${escapeHtml(memberSubtitle)}</div>
              </div>
            </div>
            <div class="tile-actions">
              ${
                zone.presenceHoldSwitch
                  ? `<button type="button" class="pill-btn ${isHoldOn ? "hold-active" : ""}" data-toggle-switch="${escapeHtml(zone.presenceHoldSwitch)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:hand-back-right"></ha-icon><span>${escapeHtml(translate("area.keep_on", lang))}</span></button>`
                  : ""
              }
              ${
                canConfig && (zone.configEntities.length > 0 || zone.autoLightingSwitch)
                  ? `<button type="button" class="icon-btn" data-open-hash="#zone-settings-${idx}" title="${escapeHtml(translate("area.settings", lang))}" aria-label="${escapeHtml(translate("area.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".tile-icon-btn, .pill-btn, .icon-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getIconButtonCss(".icon-btn", { size: "32px", iconSize: "16px" })}
        ${getReducedMotionCss()}
        .icon-btn {
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color);
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .icon-btn:hover {
          border-color: var(--primary-color);
        }
        .tile-strip-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
          gap: 8px;
        }
        .tile-strip-card {
          display: flex; align-items: center; justify-content: space-between;
          gap: 10px; flex-wrap: wrap; min-height: 56px; padding: 10px; box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .tile-main { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 160px; }
        .tile-icon-btn {
          position: relative; overflow: hidden; width: 36px; height: 36px; border-radius: 50%;
          border: none; background: rgba(127, 127, 127, 0.14); color: var(--secondary-text-color);
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; padding: 0;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .tile-icon-btn:hover { background: rgba(127, 127, 127, 0.22); }
        .tile-icon-btn.is-on { background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.22); color: var(--amber-color, #e6a800); }
        .tile-icon-btn.is-on:hover { background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.3); }
        .tile-icon-btn:active, .pill-btn:active, .icon-btn:active { transform: scale(0.95); }
        .tile-icon-btn ha-icon { --mdc-icon-size: 20px; }
        .tile-info { min-width: 0; flex: 1; }
        .tile-primary { font-size: 14px; font-weight: 500; line-height: 20px; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .tile-secondary { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .tile-actions { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; margin-left: auto; }
        .pill-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 5px;
          height: 32px; padding: 0 10px; border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .pill-btn:hover { border-color: var(--primary-color); }
        .pill-btn.hold-active { background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.2); border-color: var(--amber-color, #e6a800); }
        .pill-btn ha-icon { --mdc-icon-size: 15px; }
      </style>
      <div class="tile-strip-grid">${rowsHtml}</div>
    `;

    this.shadowRoot.querySelectorAll("[data-toggle-light]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entityId = btn.getAttribute("data-toggle-light");
        if (!entityId) return;
        triggerHaptic("light");
        hass.callService?.("light", "toggle", { entity_id: entityId });
      });
    });

    this._bindStripActions();
  }

  _renderDynamicLightingBar() {
    const hass = this._hass;
    if (!isHassAdminUser(hass)) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    const eco = discoverEcosystemIntegrations(hass, opts);
    const profiles = eco.dynamicLighting.enabled ? eco.dynamicLighting.profiles : [];
    const canConfig = canViewIntegrationSettings(hass, opts);

    if (profiles.length === 0) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    this.style.display = "";

    const rowsHtml = profiles
      .map((profile, idx) => {
        const isEnabled = profile.enabledSwitch
          ? hass.states?.[profile.enabledSwitch]?.state === "on"
          : true;
        const isSleep = profile.sleepModeSwitch
          ? hass.states?.[profile.sleepModeSwitch]?.state === "on"
          : false;
        const isPaused = profile.pausedBinarySensor
          ? hass.states?.[profile.pausedBinarySensor]?.state === "on"
          : false;
        const kelvinRaw = profile.colorTempSensor
          ? Number(hass.states?.[profile.colorTempSensor]?.state)
          : NaN;
        const brightnessRaw = profile.brightnessSensor
          ? Number(hass.states?.[profile.brightnessSensor]?.state)
          : NaN;
        const overridesCount = profile.manualOverridesSensor
          ? Number(hass.states?.[profile.manualOverridesSensor]?.state || 0)
          : 0;
        const activeScenes = (profile.dynamicScenes || []).filter(
          (scene) => scene.activeBinarySensor && hass.states?.[scene.activeBinarySensor]?.state === "on"
        );
        const rgb = Number.isFinite(kelvinRaw) ? kelvinToRgb(kelvinRaw) : [255, 200, 130];
        const dotColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
        const metaParts = [
          Number.isFinite(kelvinRaw) ? `${Math.round(kelvinRaw)} K` : "",
          Number.isFinite(brightnessRaw) ? `${Math.round(brightnessRaw)}%` : "",
        ].filter(Boolean);

        return `
          <div class="tile-strip-card ${isEnabled ? "" : "is-off"}" data-dl-profile="${escapeHtml(profile.deviceId)}">
            <div class="tile-main">
              <button type="button" class="tile-icon-btn" data-toggle-switch="${escapeHtml(profile.enabledSwitch || "")}" title="${escapeHtml(profile.name)}" aria-label="${escapeHtml(profile.name)}">
                <ha-ripple></ha-ripple>
                <span class="kelvin-dot" style="background:${dotColor};"></span>
              </button>
              <div class="tile-info">
                <div class="tile-primary">${escapeHtml(profile.name)}</div>
                <div class="tile-secondary-row">
                  ${metaParts.length > 0 ? `<span>${escapeHtml(metaParts.join(" · "))}</span>` : ""}
                  ${isPaused ? `<span class="chip warn">${escapeHtml(translate("dl.paused", lang))}</span>` : ""}
                  ${overridesCount > 0 ? `<span class="chip info">${escapeHtml(translate("dl.overrides", lang, { count: overridesCount }))}</span>` : ""}
                  ${activeScenes
                    .map(
                      (scene) =>
                        `<button type="button" class="chip scene-chip" data-open-hash="#dl-profile-${idx}"><ha-ripple></ha-ripple><ha-icon icon="mdi:auto-fix"></ha-icon><span>${escapeHtml(scene.name)}</span></button>`
                    )
                    .join("")}
                </div>
              </div>
            </div>
            <div class="tile-actions">
              ${
                profile.sleepModeSwitch
                  ? `<button type="button" class="pill-btn ${isSleep ? "active" : ""}" data-toggle-switch="${escapeHtml(profile.sleepModeSwitch)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:weather-night"></ha-icon><span>${escapeHtml(translate("dl.sleep", lang))}</span></button>`
                  : ""
              }
              ${
                overridesCount > 0 && profile.resetOverridesButton
                  ? `<button type="button" class="pill-btn" data-press-button="${escapeHtml(profile.resetOverridesButton)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:restore"></ha-icon><span>${escapeHtml(translate("dl.reset", lang))}</span></button>`
                  : ""
              }
              ${
                profile.applyNowButton
                  ? `<button type="button" class="pill-btn" data-press-button="${escapeHtml(profile.applyNowButton)}" title="${escapeHtml(translate("dl.apply", lang))}" aria-label="${escapeHtml(translate("dl.apply", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:auto-fix"></ha-icon><span>${escapeHtml(translate("dl.apply", lang))}</span></button>`
                  : ""
              }
              ${
                canConfig && (profile.configEntities.length > 0 || profile.enabledSwitch)
                  ? `<button type="button" class="icon-btn" data-open-hash="#dl-profile-${idx}" title="${escapeHtml(translate("dl.settings", lang))}" aria-label="${escapeHtml(translate("dl.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".tile-icon-btn, .pill-btn, .icon-btn, .chip.scene-chip", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getIconButtonCss(".icon-btn", { size: "32px", iconSize: "16px" })}
        ${getReducedMotionCss()}
        .icon-btn {
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color);
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .icon-btn:hover {
          border-color: var(--primary-color);
        }
        .tile-strip-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
          gap: 8px;
        }
        .tile-strip-card {
          display: flex; align-items: center; justify-content: space-between;
          gap: 10px; flex-wrap: wrap; min-height: 56px; padding: 10px; box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .tile-strip-card.is-off { opacity: 0.68; }
        .tile-main { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 160px; }
        .tile-icon-btn {
          position: relative; overflow: hidden; width: 36px; height: 36px; border-radius: 50%;
          border: none; background: rgba(127, 127, 127, 0.14);
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; padding: 0;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .tile-icon-btn:hover { background: rgba(127, 127, 127, 0.22); }
        .tile-icon-btn:active, .pill-btn:active, .icon-btn:active, .chip.scene-chip:active { transform: scale(0.95); }
        .kelvin-dot { width: 16px; height: 16px; border-radius: 50%; box-shadow: 0 0 8px rgba(255, 193, 7, 0.4); }
        .tile-info { min-width: 0; flex: 1; }
        .tile-primary { font-size: 14px; font-weight: 500; line-height: 20px; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .tile-secondary-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 12px; line-height: 16px; color: var(--secondary-text-color); margin-top: 1px; }
        .chip { padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; }
        .chip.warn { background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.16); color: var(--orange-color, #e65100); }
        .chip.info { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15); color: var(--primary-color); }
        .chip.scene-chip {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 4px;
          border: none; cursor: pointer; font: inherit; font-size: 11px; font-weight: 600;
          padding: 2px 8px; border-radius: 999px;
          background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.16);
          color: var(--purple-color, var(--primary-color));
          --mdc-icon-size: 13px;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .chip.scene-chip:hover {
          background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.24);
        }
        .tile-actions { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-left: auto; }
        .pill-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 5px;
          height: 32px; padding: 0 10px; border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .pill-btn:hover { border-color: var(--primary-color); }
        .pill-btn.active { background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.18); border-color: var(--indigo-color, var(--primary-color)); color: var(--indigo-color, var(--primary-color)); }
        .pill-btn ha-icon { --mdc-icon-size: 15px; }
      </style>
      <div class="tile-strip-grid">${rowsHtml}</div>
    `;

    this._bindStripActions();
  }

  _bindStripActions() {
    const hass = this._hass;

    this.shadowRoot.querySelectorAll("[data-toggle-switch]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const entityId = btn.getAttribute("data-toggle-switch");
        if (!entityId) return;
        triggerHaptic("selection");
        hass.callService?.("switch", "toggle", { entity_id: entityId });
      });
    });

    this.shadowRoot.querySelectorAll("[data-press-button]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const entityId = btn.getAttribute("data-press-button");
        if (!entityId) return;
        triggerHaptic("light");
        hass.callService?.("button", "press", { entity_id: entityId });
      });
    });

    this.shadowRoot.querySelectorAll("[data-open-hash]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hash = btn.getAttribute("data-open-hash");
        if (!hash) return;
        triggerHaptic("light");
        navigateToDashboardPath(hash);
      });
    });
  }
}

if (!customElements.get("mj-integrations-settings-card")) {
  customElements.define("mj-integrations-settings-card", MjIntegrationsSettingsCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-integrations-settings-card")) {
  window.customCards.push({
    type: "mj-integrations-settings-card",
    name: "MJ Integrations & settings card",
    description: "Dashboard integration opt-out controls, Dynamic Areas zones bar, and Dynamic Lighting status strip.",
    preview: false,
  });
}
