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
  DIALOG_CONTENT_PADDING,
  HA_FONT_FAMILY,
  getChevronHoverCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
} from "./shared/card_styles.js";
import { createAdaptiveDialogSession } from "./shared/dialog_host.js";
import {
  buildManualOverridesSignature,
  resetDynamicLightingManualOverride,
  resolveDynamicLightingManualOverrides,
  resolveDynamicLightingTileTone,
} from "./shared/dynamic_lighting_math.js";
import {
  CARD_PREFS_EVENT_NAME,
  ensureDashboardPrefsSynced,
} from "./shared/dashboard_prefs_sync.js";
import {
  escapeHtml,
  kelvinToRgb,
  navigateToDashboardPath,
  openMoreInfo,
  renderWithPersistentStyle,
  resolveCardLanguage,
  safeCallService,
  showHassToast,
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
    "dl.overrides_one": "1 manual",
    "dl.overrides": "{count} manual",
    "dl.overrides_title": "Manual overrides",
    "dl.overrides_empty": "All lights are following Dynamic Lighting.",
    "dl.override_brightness": "Brightness",
    "dl.override_color": "Color",
    "dl.override_both": "Brightness & color",
    "dl.reset": "Reset",
    "dl.reset_all": "Reset all",
    "dl.done": "Done",
    "dl.reset_toast_one": "Resumed Dynamic Lighting for {name}",
    "dl.reset_toast_all": "Reset all manual overrides",
    "dl.apply": "Apply now",
    "dl.settings": "Profile settings",
    "area.keep_on": "Keep on",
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
    "dl.overrides_one": "1 manuel",
    "dl.overrides": "{count} manuelle",
    "dl.overrides_title": "Manuelle overstyringer",
    "dl.overrides_empty": "Alle lys følger Dynamic Lighting.",
    "dl.override_brightness": "Lysstyrke",
    "dl.override_color": "Farve",
    "dl.override_both": "Lysstyrke & farve",
    "dl.reset": "Nulstil",
    "dl.reset_all": "Nulstil alle",
    "dl.done": "Færdig",
    "dl.reset_toast_one": "Genoptog Dynamic Lighting for {name}",
    "dl.reset_toast_all": "Nulstillede alle manuelle overstyringer",
    "dl.apply": "Anvend nu",
    "dl.settings": "Profilindstillinger",
    "area.keep_on": "Hold tændt",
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
    this._activeOverridesDialog = null;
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
    if (this._activeOverridesDialog) {
      this._activeOverridesDialog.close({ animate: false, popHistory: false });
      this._activeOverridesDialog = null;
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
      const isDarkMode = Boolean(hass?.themes?.darkMode ?? true);
      const eco = discoverEcosystemIntegrations(hass, opts);
      const profiles = eco.dynamicLighting.enabled ? eco.dynamicLighting.profiles : [];
      const sig = profiles
        .map((p) => {
          const ids = [
            p.enabledSwitch,
            p.sleepModeSwitch,
            p.colorTempSensor,
            p.brightnessSensor,
            p.pausedBinarySensor,
            ...(p.dynamicScenes || []).map((s) => s.activeBinarySensor),
          ].filter(Boolean);
          const overridesSig = buildManualOverridesSignature(hass, p);
          return `${p.deviceId}:${ids.map((id) => hass?.states?.[id]?.state || "").join(",")}:${overridesSig}`;
        })
        .join("|");
      return `${mode}|${lang}|${isAdmin}|${isDarkMode ? 1 : 0}|${sig}`;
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

    const optStyleMarkup = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".opt-row")}
        ${getReducedMotionCss()}
        .opt-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
          gap: 8px;
          align-items: start;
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
        .opt-row:focus-visible {
          outline: none;
          box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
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
    `;
    renderWithPersistentStyle(
      this.shadowRoot,
      "mj-integrations-opt-root",
      optStyleMarkup,
      `<div class="opt-grid">${cardsHtml}</div>`
    );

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

        const hasSettingsPopup = Boolean(
          canConfig && (zone.configEntities.length > 0 || zone.autoLightingSwitch)
        );
        const cardHashAttr = hasSettingsPopup ? `data-open-hash="#zone-settings-${idx}"` : "";

        return `
          <ha-card
            class="tile-strip-card ${isOn ? "is-on" : ""} ${hasSettingsPopup ? "is-interactive" : ""}"
            ${hasSettingsPopup ? `role="button" tabindex="0" ${cardHashAttr} aria-label="${escapeHtml(`${zone.name} — ${translate("area.settings", lang)}`)}"` : ""}
          >
            ${hasSettingsPopup ? "<ha-ripple></ha-ripple>" : ""}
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
              ${hasSettingsPopup ? `<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>` : ""}
            </div>
          </ha-card>
        `;
      })
      .join("");

    renderWithPersistentStyle(
      this.shadowRoot,
      "mj-integrations-zones-root",
      this._getStripBarStylesCss(),
      `<div class="tile-strip-grid">${rowsHtml}</div>`
    );

    this.shadowRoot.querySelectorAll("[data-toggle-light]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const entityId = btn.getAttribute("data-toggle-light");
        if (!entityId) return;
        triggerHaptic("light");
        void safeCallService(hass, "light", "toggle", { entity_id: entityId });
      });
    });

    this._bindStripActions();
  }

  _getStripBarStylesCss() {
    return `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          font-family: ${HA_FONT_FAMILY};
          ${getMotionTokensCss()}
        }
        ${getNativeRippleSurfaceCss(".tile-strip-card.is-interactive", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        ${getNativeRippleSurfaceCss(".tile-icon-btn, .pill-btn, .chip-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getChevronHoverCss(".tile-strip-card.is-interactive", ".tile-chevron")}
        ${getReducedMotionCss()}
        .tile-strip-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          align-items: start;
        }
        @container (min-width: 560px) {
          .tile-strip-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .tile-strip-card {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          min-height: 62px;
          padding: 11px 12px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          transition: background-color 180ms ease, border-color 180ms ease, opacity 180ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .tile-strip-card.is-interactive {
          cursor: pointer;
        }
        .tile-strip-card.is-interactive:focus-visible {
          outline: none;
          box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
        }
        .tile-strip-card.is-interactive:has(button:hover) > ha-ripple,
        .tile-strip-card.is-interactive:has(button:active) > ha-ripple {
          opacity: 0 !important;
          pointer-events: none;
        }
        .tile-strip-card.is-on {
          --mj-ripple-color: var(--amber-color, #ffc107);
          background:
            linear-gradient(
              135deg,
              rgba(var(--rgb-amber-color, 255, 193, 7), 0.11) 0%,
              rgba(var(--rgb-amber-color, 255, 193, 7), 0.02) 55%,
              transparent 100%
            ),
            var(--ha-card-background, var(--card-background-color));
          border-color: rgba(var(--rgb-amber-color, 255, 193, 7), 0.24);
        }
        .tile-strip-card.is-dl-active {
          --mj-ripple-color: var(--dl-icon-color, rgb(var(--dl-accent-rgb, 255, 200, 130)));
          background:
            linear-gradient(
              135deg,
              var(--dl-tint-start, rgba(var(--dl-accent-rgb, 255, 200, 130), 0.12)) 0%,
              var(--dl-tint-end, rgba(var(--dl-accent-rgb, 255, 200, 130), 0.02)) 58%,
              transparent 100%
            ),
            var(--ha-card-background, var(--card-background-color));
          border-color: var(--dl-border-color, rgba(var(--dl-accent-rgb, 255, 200, 130), 0.28));
        }
        .tile-strip-card.is-off {
          opacity: 0.7;
        }
        .tile-main {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
          flex: 1 1 170px;
          position: relative;
          z-index: 1;
        }
        .tile-icon-btn {
          position: relative;
          overflow: hidden;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          padding: 0;
          transition: background-color 140ms ease, color 140ms ease, transform 120ms ease;
        }
        @media (hover: hover) {
          .tile-strip-card.is-interactive:hover .tile-icon-btn {
            transform: scale(1.04);
          }
        }
        .tile-icon-btn.is-on {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.22);
          color: var(--amber-color, #e6a800);
        }
        .tile-icon-btn.is-dl {
          background: var(--dl-icon-bg, rgba(var(--dl-accent-rgb, 255, 200, 130), 0.22));
          color: var(--dl-icon-color, rgb(var(--dl-accent-rgb, 255, 200, 130)));
        }
        .tile-icon-btn.is-sleep {
          background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.2);
          color: var(--indigo-color, var(--primary-color));
        }
        .tile-icon-btn:active,
        .pill-btn:active,
        .chip-btn:active {
          transform: scale(0.95);
        }
        .tile-icon-btn:focus-visible,
        .pill-btn:focus-visible,
        .chip-btn:focus-visible {
          outline: none;
          box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
        }
        .tile-icon-btn ha-icon {
          --mdc-icon-size: 20px;
        }
        .tile-info {
          min-width: 0;
          flex: 1;
        }
        .tile-primary {
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          color: var(--primary-text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .tile-secondary {
          font-size: 12px;
          line-height: 16px;
          color: var(--secondary-text-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          margin-top: 1px;
        }
        .tile-secondary-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 12px;
          line-height: 16px;
          color: var(--secondary-text-color);
          margin-top: 2px;
        }
        .chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.3;
        }
        .chip.warn {
          background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.16);
          color: var(--orange-color, #e65100);
        }
        .chip-btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          border: none;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.3;
          padding: 2px 8px;
          border-radius: 999px;
          --mdc-icon-size: 13px;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .chip-btn.is-override {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          color: var(--primary-color, #03a9f4);
        }
        .chip-btn.is-scene {
          background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.16);
          color: var(--purple-color, var(--primary-color));
        }
        .tile-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          margin-left: auto;
          position: relative;
          z-index: 1;
        }
        .pill-btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 34px;
          padding: 0 11px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
          color: var(--primary-text-color);
          font: inherit;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .pill-btn.hold-active {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.2);
          border-color: rgba(var(--rgb-amber-color, 255, 193, 7), 0.45);
          color: var(--amber-color, #e6a800);
        }
        .pill-btn.active {
          background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.18);
          border-color: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.42);
          color: var(--indigo-color, var(--primary-color));
        }
        .pill-btn ha-icon {
          --mdc-icon-size: 15px;
        }
        .tile-chevron {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          opacity: 0.72;
          flex-shrink: 0;
        }
      </style>
    `;
  }

  _openManualOverridesDialog(profile, lang) {
    const hass = this._hass;
    if (!hass || !profile) {
      return;
    }
    if (this._activeOverridesDialog) {
      this._activeOverridesDialog.close({ animate: false, popHistory: false });
      this._activeOverridesDialog = null;
    }

    const contentHost = document.createElement("div");
    const shadow = contentHost.attachShadow({ mode: "open" });
    const removedIds = new Set();

    const session = createAdaptiveDialogSession({
      historyStateKey: "__mjDlManualOverridesDialog",
      hostElementForTheme: this,
      width: "small",
      onClosed: () => {
        if (this._activeOverridesDialog === session) {
          this._activeOverridesDialog = null;
        }
      },
    });
    this._activeOverridesDialog = session;

    const renderDialogBody = () => {
      const overrides = resolveDynamicLightingManualOverrides(this._hass || hass, profile).filter(
        (entry) => !removedIds.has(entry.entityId)
      );
      const listHtml =
        overrides.length > 0
          ? overrides
              .map((entry) => {
                const reasonLabel = translate(`dl.override_${entry.reasonKey}`, lang);
                const metaText = entry.areaName ? `${entry.areaName} · ${reasonLabel}` : reasonLabel;
                return `
                  <div
                    class="ov-row"
                    role="button"
                    tabindex="0"
                    data-ov-more-info="${escapeHtml(entry.entityId)}"
                  >
                    <ha-ripple class="ov-row-ripple"></ha-ripple>
                    <div class="ov-row-main">
                      <span class="ov-icon ${entry.isOn ? "is-on" : ""}">
                        <ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon>
                      </span>
                      <span class="ov-text">
                        <span class="ov-name">${escapeHtml(entry.name)}</span>
                        <span class="ov-meta">${escapeHtml(metaText)}</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      class="ov-reset-btn"
                      data-ov-reset-entity="${escapeHtml(entry.entityId)}"
                      data-ov-reset-name="${escapeHtml(entry.name)}"
                      aria-label="${escapeHtml(`${translate("dl.reset", lang)}: ${entry.name}`)}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:restore"></ha-icon>
                      <span>${escapeHtml(translate("dl.reset", lang))}</span>
                    </button>
                  </div>
                `;
              })
              .join("")
          : `<div class="ov-empty">${escapeHtml(translate("dl.overrides_empty", lang))}</div>`;

      shadow.innerHTML = `
        <style>
          :host {
            display: block;
            font-family: ${HA_FONT_FAMILY};
            color: var(--primary-text-color);
            ${getMotionTokensCss()}
          }
          * { box-sizing: border-box; }
          ${getNativeRippleSurfaceCss(".ov-row", { hoverOpacity: "0.06", pressedOpacity: "0.14", includePosition: false })}
          ${getNativeRippleSurfaceCss(".ov-reset-btn, .ov-footer-btn", { hoverOpacity: "0.09", pressedOpacity: "0.18" })}
          ${getReducedMotionCss()}
          .ov-dialog-root {
            display: flex;
            flex-direction: column;
            gap: 14px;
            padding: ${DIALOG_CONTENT_PADDING};
          }
          .ov-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }
          .ov-row {
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 12px;
            border-radius: 12px;
            background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
            border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
          }
          .ov-row:has(.ov-reset-btn:hover) > .ov-row-ripple,
          .ov-row:has(.ov-reset-btn:active) > .ov-row-ripple {
            opacity: 0 !important;
            pointer-events: none;
          }
          .ov-row-main {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
            min-width: 0;
          }
          .ov-icon {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12);
            color: var(--secondary-text-color);
            flex-shrink: 0;
            --mdc-icon-size: 19px;
          }
          .ov-icon.is-on {
            background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.22);
            color: var(--amber-color, #e6a800);
          }
          .ov-text {
            display: flex;
            flex-direction: column;
            min-width: 0;
            flex: 1;
            gap: 2px;
          }
          .ov-name {
            font-size: 14px;
            font-weight: 500;
            line-height: 1.3;
            color: var(--primary-text-color);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .ov-meta {
            font-size: 12.5px;
            line-height: 1.3;
            color: var(--secondary-text-color);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .ov-reset-btn {
            position: relative;
            z-index: 2;
            overflow: hidden;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            height: 34px;
            padding: 0 12px;
            border-radius: 999px;
            border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
            background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
            color: var(--primary-text-color);
            font: inherit;
            font-size: 12.5px;
            font-weight: 500;
            cursor: pointer;
            flex-shrink: 0;
            --mdc-icon-size: 15px;
            transition: background-color 140ms ease, transform 90ms ease;
          }
          .ov-reset-btn:active,
          .ov-footer-btn:active {
            transform: scale(0.96);
          }
          .ov-footer {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 8px;
            padding-top: 2px;
          }
          .ov-footer-btn {
            position: relative;
            overflow: hidden;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            height: 38px;
            padding: 0 16px;
            border-radius: 999px;
            border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
            background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
            color: var(--primary-text-color);
            font: inherit;
            font-size: 13.5px;
            font-weight: 500;
            cursor: pointer;
            --mdc-icon-size: 17px;
            transition: background-color 140ms ease, transform 90ms ease;
          }
          .ov-footer-btn.is-primary {
            border-color: transparent;
            background: var(--primary-color, #03a9f4);
            color: var(--text-primary-color, #ffffff);
            font-weight: 600;
            --mj-ripple-color: var(--text-primary-color, #ffffff);
            --md-ripple-hover-color: var(--text-primary-color, #ffffff);
            --md-ripple-pressed-color: var(--text-primary-color, #ffffff);
            --md-ripple-hover-opacity: 0.14;
            --md-ripple-pressed-opacity: 0.24;
          }
          .ov-row:focus-visible,
          .ov-reset-btn:focus-visible,
          .ov-footer-btn:focus-visible {
            outline: none;
            box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
          }
          .ov-empty {
            padding: 20px 8px;
            font-size: 13.5px;
            color: var(--secondary-text-color);
            text-align: center;
          }
        </style>
        <div class="ov-dialog-root">
          <div class="ov-list">${listHtml}</div>
          <div class="ov-footer">
            ${
              overrides.length > 0
                ? `<button type="button" class="ov-footer-btn is-primary" id="ov-reset-all"><ha-ripple></ha-ripple><ha-icon icon="mdi:restore"></ha-icon><span>${escapeHtml(translate("dl.reset_all", lang))}</span></button>`
                : ""
            }
            <button type="button" class="ov-footer-btn" id="ov-done-btn">
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translate("dl.done", lang))}</span>
            </button>
          </div>
        </div>
      `;

      shadow.querySelectorAll("[data-ov-more-info]").forEach((rowEl) => {
        const openLight = () => {
          const eid = rowEl.getAttribute("data-ov-more-info");
          if (!eid) return;
          triggerHaptic("light");
          session.close();
          openMoreInfo(this, eid);
        };
        rowEl.addEventListener("click", (ev) => {
          if (ev.target?.closest?.("button")) return;
          openLight();
        });
        rowEl.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            openLight();
          }
        });
      });

      shadow.querySelectorAll("[data-ov-reset-entity]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const eid = btn.getAttribute("data-ov-reset-entity");
          const lightName = btn.getAttribute("data-ov-reset-name") || eid;
          if (!eid) return;
          triggerHaptic("light");
          removedIds.add(eid);
          void resetDynamicLightingManualOverride(this._hass || hass, { entityIds: [eid] });
          showHassToast(this, translate("dl.reset_toast_one", lang, { name: lightName }), 2400);
          if (
            resolveDynamicLightingManualOverrides(this._hass || hass, profile).every((e) =>
              removedIds.has(e.entityId)
            )
          ) {
            session.close();
          } else {
            renderDialogBody();
          }
        });
      });

      shadow.getElementById("ov-reset-all")?.addEventListener("click", () => {
        triggerHaptic("medium");
        const remainingIds = overrides.map((entry) => entry.entityId);
        void resetDynamicLightingManualOverride(this._hass || hass, {
          entityIds: profile.resetOverridesButton ? null : remainingIds,
          resetButtonEntityId: profile.resetOverridesButton || "",
        });
        showHassToast(this, translate("dl.reset_toast_all", lang), 2400);
        session.close();
      });

      shadow.getElementById("ov-done-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        session.close();
      });
    };

    renderDialogBody();
    session.open({
      hass,
      title: translate("dl.overrides_title", lang),
      subtitle: profile.name || "",
      dialogWidth: "small",
      contentNode: contentHost,
    });
    session.getDialogElement()?.style?.setProperty("--dialog-content-padding", "0");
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
        const overrideEntries = resolveDynamicLightingManualOverrides(hass, profile);
        const overridesCount =
          overrideEntries.length > 0
            ? overrideEntries.length
            : profile.manualOverridesSensor
              ? Number(hass.states?.[profile.manualOverridesSensor]?.state || 0)
              : 0;
        const activeScenes = (profile.dynamicScenes || []).filter(
          (scene) => scene.activeBinarySensor && hass.states?.[scene.activeBinarySensor]?.state === "on"
        );
        const isDarkMode = Boolean(hass?.themes?.darkMode ?? true);
        const rgb = Number.isFinite(kelvinRaw) ? kelvinToRgb(kelvinRaw) : [255, 200, 130];
        const tone = resolveDynamicLightingTileTone(rgb, isDarkMode);
        const metaParts = [
          Number.isFinite(kelvinRaw) ? `${Math.round(kelvinRaw)} K` : "",
          Number.isFinite(brightnessRaw) ? `${Math.round(brightnessRaw)}%` : "",
        ].filter(Boolean);
        const hasSettingsPopup = Boolean(
          canConfig && (profile.configEntities.length > 0 || profile.enabledSwitch)
        );
        const overrideChipLabel = translate(
          overridesCount === 1 ? "dl.overrides_one" : "dl.overrides",
          lang,
          { count: overridesCount }
        );

        return `
          <ha-card
            class="tile-strip-card ${isEnabled ? "is-dl-active" : "is-off"} ${hasSettingsPopup ? "is-interactive" : ""}"
            style="--dl-accent-rgb: ${tone.accentRgb}; --dl-tint-start: ${tone.tintStart}; --dl-tint-end: ${tone.tintEnd}; --dl-border-color: ${tone.borderColor}; --dl-icon-bg: ${tone.iconBg}; --dl-icon-color: ${tone.iconColor};"
            data-dl-profile="${escapeHtml(profile.deviceId)}"
            ${hasSettingsPopup ? `role="button" tabindex="0" data-open-hash="#dl-profile-${idx}" aria-label="${escapeHtml(`${profile.name} — ${translate("dl.settings", lang)}`)}"` : ""}
          >
            ${hasSettingsPopup ? "<ha-ripple></ha-ripple>" : ""}
            <div class="tile-main">
              <button
                type="button"
                class="tile-icon-btn ${isEnabled ? (isSleep ? "is-sleep" : "is-dl") : ""}"
                data-toggle-switch="${escapeHtml(profile.enabledSwitch || "")}"
                title="${escapeHtml(profile.name)}"
                aria-label="${escapeHtml(profile.name)}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${isSleep ? "mdi:weather-night" : "mdi:sun-clock-outline"}"></ha-icon>
              </button>
              <div class="tile-info">
                <div class="tile-primary">${escapeHtml(profile.name)}</div>
                <div class="tile-secondary-row">
                  ${metaParts.length > 0 ? `<span>${escapeHtml(metaParts.join(" · "))}</span>` : ""}
                  ${isPaused ? `<span class="chip warn">${escapeHtml(translate("dl.paused", lang))}</span>` : ""}
                  ${
                    overridesCount > 0
                      ? `<button type="button" class="chip-btn is-override" data-open-overrides="${idx}" aria-haspopup="dialog"><ha-ripple></ha-ripple><ha-icon icon="mdi:hand-back-right-outline"></ha-icon><span>${escapeHtml(overrideChipLabel)}</span></button>`
                      : ""
                  }
                  ${activeScenes
                    .map(
                      (scene) =>
                        `<button type="button" class="chip-btn is-scene" data-open-hash="#dl-profile-${idx}"><ha-ripple></ha-ripple><ha-icon icon="mdi:auto-fix"></ha-icon><span>${escapeHtml(scene.name)}</span></button>`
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
                profile.applyNowButton
                  ? `<button type="button" class="pill-btn" data-press-button="${escapeHtml(profile.applyNowButton)}" title="${escapeHtml(translate("dl.apply", lang))}" aria-label="${escapeHtml(translate("dl.apply", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:auto-fix"></ha-icon><span>${escapeHtml(translate("dl.apply", lang))}</span></button>`
                  : ""
              }
              ${hasSettingsPopup ? `<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>` : ""}
            </div>
          </ha-card>
        `;
      })
      .join("");

    renderWithPersistentStyle(
      this.shadowRoot,
      "mj-integrations-dl-root",
      this._getStripBarStylesCss(),
      `<div class="tile-strip-grid">${rowsHtml}</div>`
    );

    this.shadowRoot.querySelectorAll("[data-open-overrides]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const profileIdx = Number(btn.getAttribute("data-open-overrides"));
        const targetProfile = Number.isInteger(profileIdx) ? profiles[profileIdx] : null;
        if (!targetProfile) return;
        triggerHaptic("selection");
        this._openManualOverridesDialog(targetProfile, lang);
      });
    });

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
        void safeCallService(hass, "switch", "toggle", { entity_id: entityId });
      });
    });

    this.shadowRoot.querySelectorAll("[data-press-button]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const entityId = btn.getAttribute("data-press-button");
        if (!entityId) return;
        triggerHaptic("light");
        void safeCallService(hass, "button", "press", { entity_id: entityId });
      });
    });

    this.shadowRoot.querySelectorAll("[data-open-hash]").forEach((el) => {
      const openHash = () => {
        const hash = el.getAttribute("data-open-hash");
        if (!hash) return;
        triggerHaptic("light");
        navigateToDashboardPath(hash);
      };
      el.addEventListener("click", (ev) => {
        if (el.tagName !== "BUTTON" && ev.target?.closest?.("button")) {
          return;
        }
        if (el.tagName === "BUTTON") {
          ev.stopPropagation();
        }
        openHash();
      });
      if (el.tagName !== "BUTTON") {
        el.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            openHash();
          }
        });
      }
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
