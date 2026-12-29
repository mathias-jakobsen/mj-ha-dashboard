/**
 * MJ Integrations & settings card (`custom:mj-integrations-settings-card`).
 *
 * First-party native-feeling card supporting three cohesive modes:
 * - `"hub"`: Unified admin-gated Integrations & settings hub with UI opt-out toggles
 *   (persisted via `dashboard_prefs_sync.js`) and curated live CONFIG controls for
 *   Dynamic Areas, Dynamic Lighting, Danish Energy Prices, Dynamic Weather,
 *   Logic Group Matrix, and Tesla Public Key Server.
 * - `"dynamic_lighting_bar"`: Compact live circadian status strip on the Lights view
 *   (Kelvin color pill, brightness %, sleep toggle, manual overrides + reset/apply, admin gear).
 * - `"area_controls_bar"`: Calm everyday room controls on the Room view ("Keep lights on",
 *   "Automatic lighting", occupied/dark status pills, plus admin-only settings gear).
 */

import {
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./shared/card_styles.js";
import {
  CARD_PREFS_EVENT_NAME,
  ensureDashboardPrefsSynced,
} from "./shared/dashboard_prefs_sync.js";
import {
  bindConfigEntityControls,
  getConfigControlsCss,
  openIntegrationSettingsPopup,
  renderConfigEntityRowHtml,
} from "./shared/integration_settings_popup.js";
import {
  escapeHtml,
  kelvinToRgb,
  navigateToDashboardPath,
  resolveCardLanguage,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import {
  canViewIntegrationSettings,
  discoverEcosystemIntegrations,
  findDynamicLightingProfilesForLights,
  isIntegrationEnabled,
  resolveAreaDynamicAreasBundle,
  setIntegrationUiOverride,
} from "../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "title.hub": "Integrations & settings",
    "subtitle.hub": "Adjust everyday thresholds and choose which custom integrations enhance this dashboard",
    "section.detected": "Detected custom integrations",
    "status.enabled": "Active",
    "status.disabled": "Opted out",
    "status.admin_only": "Integration settings are restricted to Home Assistant administrators.",
    "empty.none": "No supported custom integrations detected in Home Assistant.",
    "tab.dynamic_areas": "Dynamic Areas",
    "tab.dynamic_lighting": "Dynamic Lighting",
    "tab.danish_energy_prices": "Energy prices",
    "tab.dynamic_weather": "Weather",
    "tab.logic_group_matrix": "Matrix",
    "tab.tesla_public_key": "Tesla key",
    "scope.house": "House defaults",
    "scope.floor": "Floors",
    "scope.zone": "Zones",
    "scope.area": "Areas",
    "dl.sleep": "Sleep",
    "dl.paused": "Paused",
    "dl.overrides": "{count} overrides",
    "dl.reset": "Reset",
    "dl.apply": "Apply now",
    "dl.settings": "Profile settings",
    "area.keep_on": "Keep lights on",
    "area.auto_lighting": "Automatic lighting",
    "area.occupied": "Occupied",
    "area.dark": "Dark",
    "area.bright": "Bright",
    "area.zone_controlled": "Controlled by {zone}",
    "area.settings": "Area settings",
    "action.open_ha": "Open in Home Assistant",
    "action.refresh_weather": "Refresh weather",
    "action.sync_leds": "Sync LEDs",
    "status.server_ok": "Server online",
    "status.server_down": "Server offline",
  },
  da: {
    "title.hub": "Integrationer & indstillinger",
    "subtitle.hub": "Justér hverdagsgrænser og vælg hvilke custom integrationer der udvider dashboardet",
    "section.detected": "Fundne custom integrationer",
    "status.enabled": "Aktiv",
    "status.disabled": "Fravalgt",
    "status.admin_only": "Integrationsindstillinger er begrænset til Home Assistant-administratorer.",
    "empty.none": "Ingen understøttede custom integrationer fundet i Home Assistant.",
    "tab.dynamic_areas": "Dynamic Areas",
    "tab.dynamic_lighting": "Dynamic Lighting",
    "tab.danish_energy_prices": "Elpriser",
    "tab.dynamic_weather": "Vejr",
    "tab.logic_group_matrix": "Matrix",
    "tab.tesla_public_key": "Tesla-nøgle",
    "scope.house": "Husets standarder",
    "scope.floor": "Etager",
    "scope.zone": "Zoner",
    "scope.area": "Områder",
    "dl.sleep": "Nat",
    "dl.paused": "Pauset",
    "dl.overrides": "{count} overstyringer",
    "dl.reset": "Nulstil",
    "dl.apply": "Anvend nu",
    "dl.settings": "Profilindstillinger",
    "area.keep_on": "Hold lys tændt",
    "area.auto_lighting": "Automatisk lys",
    "area.occupied": "Tilstede",
    "area.dark": "Mørkt",
    "area.bright": "Lyst",
    "area.zone_controlled": "Styres af {zone}",
    "area.settings": "Områdeindstillinger",
    "action.open_ha": "Åbn i Home Assistant",
    "action.refresh_weather": "Opdatér vejr",
    "action.sync_leds": "Synkronisér LEDs",
    "status.server_ok": "Server online",
    "status.server_down": "Server offline",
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
    return {
      schema: [
        {
          name: "mode",
          selector: {
            select: {
              options: [
                { value: "hub", label: "Integrations & settings hub" },
                { value: "dynamic_lighting_bar", label: "Dynamic Lighting status bar" },
                { value: "area_controls_bar", label: "Area lighting controls bar" },
              ],
            },
          },
        },
        { name: "area_id", selector: { area: {} } },
        {
          name: "settings_visibility",
          selector: {
            select: {
              options: [
                { value: "admin", label: "Admins only" },
                { value: "all", label: "All users" },
                { value: "hidden", label: "Hidden" },
              ],
            },
          },
        },
      ],
    };
  }

  static getStubConfig() {
    return {
      mode: "hub",
      settings_visibility: "admin",
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { mode: "hub", settings_visibility: "admin" };
    this._hass = null;
    this._activeTab = null;
    this._lastSignature = "";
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
  }

  setConfig(config) {
    this._config = {
      mode: "hub",
      settings_visibility: "admin",
      ...(config || {}),
    };
    this._lastSignature = "";
    if (this._hass) {
      this._render();
    }
  }

  set hass(hass) {
    this._hass = hass;
    void ensureDashboardPrefsSynced(hass);
    this._render();
  }

  getCardSize() {
    return this._config.mode === "hub" ? 6 : 2;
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
    const mode = this._config.mode || "hub";
    const isAdmin = Boolean(hass?.user?.is_admin);
    const opts = this._buildOptionsForHelpers();

    if (mode === "area_controls_bar") {
      const bundle = resolveAreaDynamicAreasBundle(hass, opts, this._config.area_id);
      const ctrl = bundle?.controllerScope;
      const ids = [
        ctrl?.autoLightingSwitch,
        ctrl?.presenceHoldSwitch,
        bundle?.occupiedSensor,
        bundle?.darkSensor,
      ].filter(Boolean);
      const statesSig = ids.map((id) => `${id}:${hass?.states?.[id]?.state || ""}`).join("|");
      return `${mode}|${lang}|${isAdmin}|${this._config.area_id || ""}|${statesSig}`;
    }

    if (mode === "dynamic_lighting_bar") {
      const eco = discoverEcosystemIntegrations(hass, opts);
      const profiles = eco.dynamicLighting.profiles || [];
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
    return `${mode}|${lang}|${isAdmin}|${this._activeTab || ""}|${enabledMask}|${eco.dynamicAreas.allScopes.length}|${eco.dynamicLighting.profiles.length}`;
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

    const mode = this._config.mode || "hub";
    if (mode === "dynamic_lighting_bar") {
      this._renderDynamicLightingBar();
    } else if (mode === "area_controls_bar") {
      this._renderAreaControlsBar();
    } else {
      this._renderHub();
    }
  }

  _renderDynamicLightingBar() {
    const hass = this._hass;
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
      .map((profile) => {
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
        const rgb = Number.isFinite(kelvinRaw) ? kelvinToRgb(kelvinRaw) : [255, 200, 130];
        const dotColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;

        return `
          <div class="bar-card ${isEnabled ? "" : "is-off"}" data-dl-profile="${escapeHtml(profile.deviceId)}">
            <div class="bar-left">
              <button type="button" class="status-dot-btn" data-toggle-switch="${escapeHtml(profile.enabledSwitch || "")}" title="${escapeHtml(profile.name)}">
                <ha-ripple></ha-ripple>
                <span class="kelvin-dot" style="background:${dotColor};"></span>
              </button>
              <div class="bar-text">
                <div class="bar-title">${escapeHtml(profile.name)}</div>
                <div class="bar-meta">
                  ${Number.isFinite(kelvinRaw) ? `<span>${Math.round(kelvinRaw)} K</span>` : ""}
                  ${Number.isFinite(brightnessRaw) ? `<span>${Math.round(brightnessRaw)}%</span>` : ""}
                  ${isPaused ? `<span class="chip warn">${escapeHtml(translate("dl.paused", lang))}</span>` : ""}
                  ${overridesCount > 0 ? `<span class="chip info">${escapeHtml(translate("dl.overrides", lang, { count: overridesCount }))}</span>` : ""}
                </div>
              </div>
            </div>
            <div class="bar-actions">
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
                  ? `<button type="button" class="icon-btn" data-press-button="${escapeHtml(profile.applyNowButton)}" title="${escapeHtml(translate("dl.apply", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:auto-fix"></ha-icon></button>`
                  : ""
              }
              ${
                canConfig && profile.configEntities.length > 0
                  ? `<button type="button" class="icon-btn" data-open-dl-settings="${escapeHtml(profile.deviceId)}" title="${escapeHtml(translate("dl.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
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
        ${getNativeRippleSurfaceCss(".status-dot-btn, .pill-btn, .icon-btn")}
        ${getIconButtonCss(".icon-btn", { size: 34, iconSize: 18 })}
        ${getReducedMotionCss()}
        .bar-stack { display: flex; flex-direction: column; gap: 8px; }
        .bar-card {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          flex-wrap: wrap; padding: 10px 12px;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .bar-card.is-off { opacity: 0.68; }
        .bar-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
        .status-dot-btn {
          position: relative; overflow: hidden; width: 36px; height: 36px; border-radius: 50%;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0;
        }
        .kelvin-dot { width: 16px; height: 16px; border-radius: 50%; box-shadow: 0 0 8px rgba(255, 193, 7, 0.45); }
        .bar-text { min-width: 0; }
        .bar-title { font-size: 14px; font-weight: 600; color: var(--primary-text-color); }
        .bar-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--secondary-text-color); margin-top: 2px; }
        .chip { padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; }
        .chip.warn { background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.16); color: var(--orange-color, #e65100); }
        .chip.info { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15); color: var(--primary-color); }
        .bar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .pill-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 6px;
          height: 34px; padding: 0 11px; border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer;
        }
        .pill-btn.active { background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.18); border-color: var(--indigo-color, var(--primary-color)); color: var(--indigo-color, var(--primary-color)); }
        .pill-btn ha-icon { --mdc-icon-size: 16px; }
      </style>
      <div class="bar-stack">${rowsHtml}</div>
    `;

    this._bindCommonActions(profiles, lang);
  }

  _renderAreaControlsBar() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    const bundle = resolveAreaDynamicAreasBundle(hass, opts, this._config.area_id);
    const ctrl = bundle?.controllerScope;
    const canConfig = canViewIntegrationSettings(hass, opts);

    if (!bundle || (!ctrl?.presenceHoldSwitch && !ctrl?.autoLightingSwitch && !bundle.darkSensor && !bundle.occupiedSensor)) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    this.style.display = "";

    const isHoldOn = ctrl?.presenceHoldSwitch
      ? hass.states?.[ctrl.presenceHoldSwitch]?.state === "on"
      : false;
    const isAutoOn = ctrl?.autoLightingSwitch
      ? hass.states?.[ctrl.autoLightingSwitch]?.state === "on"
      : true;
    const isOccupied = bundle.occupiedSensor
      ? hass.states?.[bundle.occupiedSensor]?.state === "on"
      : false;
    const darkState = bundle.darkSensor ? hass.states?.[bundle.darkSensor]?.state : null;
    const isDark = darkState === "on";

    const matchingDlProfiles = findDynamicLightingProfilesForLights(
      hass,
      opts,
      this._config.area_light_entities || []
    );

    const hasSettings =
      canConfig &&
      ((ctrl?.configEntities?.length || 0) > 0 ||
        matchingDlProfiles.some((p) => p.configEntities.length > 0));

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".pill-btn, .icon-btn")}
        ${getIconButtonCss(".icon-btn", { size: 34, iconSize: 18 })}
        ${getReducedMotionCss()}
        .area-bar {
          display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
          padding: 8px 10px;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .area-left, .area-right { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .pill-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 6px;
          height: 34px; padding: 0 12px; border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer;
        }
        .pill-btn.hold-active {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.2);
          border-color: var(--amber-color, #e6a800);
          color: var(--primary-text-color);
        }
        .pill-btn.auto-active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.4);
          color: var(--primary-color);
        }
        .pill-btn ha-icon { --mdc-icon-size: 16px; }
        .status-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 600;
          background: rgba(127, 127, 127, 0.12); color: var(--secondary-text-color);
        }
        .status-chip.occ { background: rgba(var(--rgb-green-color, 67, 160, 71), 0.16); color: var(--green-color, #2e7d32); }
        .status-chip.dark { background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.14); color: var(--indigo-color, var(--primary-color)); }
        .status-chip ha-icon { --mdc-icon-size: 14px; }
      </style>
      <div class="area-bar">
        <div class="area-left">
          ${
            ctrl?.presenceHoldSwitch
              ? `<button type="button" class="pill-btn ${isHoldOn ? "hold-active" : ""}" data-toggle-switch="${escapeHtml(ctrl.presenceHoldSwitch)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:hand-back-right"></ha-icon><span>${escapeHtml(translate("area.keep_on", lang))}</span></button>`
              : ""
          }
          ${
            ctrl?.autoLightingSwitch
              ? `<button type="button" class="pill-btn ${isAutoOn ? "auto-active" : ""}" data-toggle-switch="${escapeHtml(ctrl.autoLightingSwitch)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:lightbulb-auto"></ha-icon><span>${escapeHtml(translate("area.auto_lighting", lang))}</span></button>`
              : ""
          }
        </div>
        <div class="area-right">
          ${isOccupied ? `<span class="status-chip occ"><ha-icon icon="mdi:motion-sensor"></ha-icon><span>${escapeHtml(translate("area.occupied", lang))}</span></span>` : ""}
          ${darkState !== null ? `<span class="status-chip ${isDark ? "dark" : ""}"><ha-icon icon="${isDark ? "mdi:weather-night" : "mdi:weather-sunny"}"></ha-icon><span>${escapeHtml(translate(isDark ? "area.dark" : "area.bright", lang))}</span></span>` : ""}
          ${bundle.isControlledByZone ? `<span class="status-chip">${escapeHtml(translate("area.zone_controlled", lang, { zone: ctrl.name }))}</span>` : ""}
          ${
            hasSettings
              ? `<button type="button" class="icon-btn" data-open-area-settings="1" title="${escapeHtml(translate("area.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
              : ""
          }
        </div>
      </div>
    `;

    this._bindCommonActions(matchingDlProfiles, lang, bundle);
  }

  _bindCommonActions(dlProfiles = [], lang = "en", areaBundle = null) {
    const hass = this._hass;
    this.shadowRoot.querySelectorAll("[data-toggle-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entityId = btn.getAttribute("data-toggle-switch");
        if (!entityId) return;
        triggerHaptic("selection");
        hass.callService?.("switch", "toggle", { entity_id: entityId });
      });
    });

    this.shadowRoot.querySelectorAll("[data-press-button]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entityId = btn.getAttribute("data-press-button");
        if (!entityId) return;
        triggerHaptic("light");
        hass.callService?.("button", "press", { entity_id: entityId });
      });
    });

    this.shadowRoot.querySelectorAll("[data-open-dl-settings]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const devId = btn.getAttribute("data-open-dl-settings");
        const profile = dlProfiles.find((p) => p.deviceId === devId);
        if (!profile) return;
        triggerHaptic("light");
        openIntegrationSettingsPopup({
          hostElement: this,
          hass,
          title: profile.name,
          subtitle: "Dynamic Lighting",
          language: lang,
          sections: [
            {
              title: translate("dl.settings", lang),
              domain: "dynamic_lighting",
              entities: profile.configEntities,
              resetButton: profile.resetOverridesButton,
            },
          ],
        });
      });
    });

    this.shadowRoot.querySelector('[data-open-area-settings="1"]')?.addEventListener("click", () => {
      if (!areaBundle) return;
      triggerHaptic("light");
      const sections = [];
      const ctrl = areaBundle.controllerScope;
      if (ctrl && ctrl.configEntities.length > 0) {
        sections.push({
          title: `${ctrl.name} · Dynamic Areas`,
          domain: "dynamic_areas",
          entities: ctrl.configEntities,
          resetButton: ctrl.resetButton,
        });
      }
      for (const profile of dlProfiles) {
        if (profile.configEntities.length > 0) {
          sections.push({
            title: `${profile.name} · Dynamic Lighting`,
            domain: "dynamic_lighting",
            entities: profile.configEntities,
            resetButton: profile.resetOverridesButton,
          });
        }
      }
      openIntegrationSettingsPopup({
        hostElement: this,
        hass,
        title: ctrl?.name || this._config.area_id || "Area",
        subtitle: translate("area.settings", lang),
        language: lang,
        sections,
      });
    });
  }

  _renderHub() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();

    if (!canViewIntegrationSettings(hass, opts)) {
      this.shadowRoot.innerHTML = `
        <style>:host { display: block; ${getMotionTokensCss()} } ${getReducedMotionCss()} .notice { padding: 16px; border-radius: 12px; background: var(--ha-card-background, var(--card-background-color)); color: var(--secondary-text-color); font-size: 14px; }</style>
        <div class="notice">${escapeHtml(translate("status.admin_only", lang))}</div>
      `;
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
      this.shadowRoot.innerHTML = `
        <style>:host { display: block; ${getMotionTokensCss()} } ${getReducedMotionCss()} .notice { padding: 16px; border-radius: 12px; background: var(--ha-card-background, var(--card-background-color)); color: var(--secondary-text-color); font-size: 14px; }</style>
        <div class="notice">${escapeHtml(translate("empty.none", lang))}</div>
      `;
      return;
    }

    const activeCatalog = catalog.filter((item) => item.data.enabled);
    if (!this._activeTab || !activeCatalog.some((item) => item.domain === this._activeTab)) {
      this._activeTab = activeCatalog[0]?.domain || catalog[0].domain;
    }

    const togglesHtml = catalog
      .map((item) => {
        const isEnabled = isIntegrationEnabled(item.domain, opts);
        return `
          <div class="int-toggle-card">
            <div class="int-toggle-head">
              <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
              <div>
                <div class="int-name">${escapeHtml(translate(`tab.${item.domain}`, lang))}</div>
                <div class="int-sub">${escapeHtml(translate(isEnabled ? "status.enabled" : "status.disabled", lang))}</div>
              </div>
            </div>
            <button type="button" class="cfg-toggle ${isEnabled ? "on" : ""}" data-opt-domain="${escapeHtml(item.domain)}" aria-pressed="${isEnabled ? "true" : "false"}">
              <span class="cfg-toggle-knob"></span>
            </button>
          </div>
        `;
      })
      .join("");

    const tabsHtml = activeCatalog
      .map(
        (item) => `
          <button type="button" class="seg-tab ${item.domain === this._activeTab ? "active" : ""}" data-tab="${escapeHtml(item.domain)}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
            <span>${escapeHtml(translate(`tab.${item.domain}`, lang))}</span>
          </button>
        `
      )
      .join("");

    const panelHtml = this._renderHubTabPanel(eco, this._activeTab, lang);

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".seg-tab, .cfg-action-btn")}
        ${getNativeSliderCss()}
        ${getSegmentedTabsCss(".seg-bar", ".seg-tab")}
        ${getConfigControlsCss()}
        ${getReducedMotionCss()}
        .hub-wrap { display: flex; flex-direction: column; gap: 18px; }
        .sec-label { font-size: 13px; font-weight: 600; color: var(--secondary-text-color); margin: 0 2px 8px; }
        .toggle-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
        .int-toggle-card {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          padding: 12px 14px; border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .int-toggle-head { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .int-toggle-head ha-icon { --mdc-icon-size: 20px; color: var(--primary-color); flex-shrink: 0; }
        .int-name { font-size: 14px; font-weight: 600; color: var(--primary-text-color); }
        .int-sub { font-size: 12px; color: var(--secondary-text-color); }
        .panel-stack { display: flex; flex-direction: column; gap: 14px; }
        .scope-card {
          padding: 14px; border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          display: flex; flex-direction: column; gap: 10px;
        }
        .scope-card-title { font-size: 15px; font-weight: 600; color: var(--primary-text-color); }
      </style>
      <div class="hub-wrap">
        <div>
          <div class="sec-label">${escapeHtml(translate("section.detected", lang))}</div>
          <div class="toggle-grid">${togglesHtml}</div>
        </div>
        ${activeCatalog.length > 1 ? `<div class="seg-bar" role="tablist">${tabsHtml}</div>` : ""}
        <div class="panel-stack">${panelHtml}</div>
      </div>
    `;

    const segBar = this.shadowRoot.querySelector(".seg-bar");
    if (segBar) {
      syncSegmentedTabIndicator(segBar, ".seg-tab.active");
    }

    // Bind opt-in / opt-out toggles
    this.shadowRoot.querySelectorAll("[data-opt-domain]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const domain = btn.getAttribute("data-opt-domain");
        if (!domain) return;
        const currentlyOn = btn.classList.contains("on");
        triggerHaptic("selection");
        setIntegrationUiOverride(domain, !currentlyOn, hass);
      });
    });

    // Bind tabs
    this.shadowRoot.querySelectorAll("[data-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.getAttribute("data-tab");
        if (!nextTab || nextTab === this._activeTab) return;
        triggerHaptic("light");
        this._activeTab = nextTab;
        this._lastSignature = "";
        this._render();
      });
    });

    bindConfigEntityControls(this.shadowRoot, hass);
    this.shadowRoot.querySelectorAll("[data-open-domain]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const domain = btn.getAttribute("data-open-domain");
        if (domain) {
          triggerHaptic("light");
          navigateToDashboardPath(this, `/config/integrations/integration/${domain}`);
        }
      });
    });
  }

  _renderHubTabPanel(eco, domain, lang) {
    const hass = this._hass;
    const haLinkBtn = `
      <button type="button" class="cfg-action-btn" data-open-domain="${escapeHtml(domain)}">
        <ha-ripple></ha-ripple>
        <ha-icon icon="mdi:home-assistant"></ha-icon>
        <span>${escapeHtml(translate("action.open_ha", lang))}</span>
      </button>
    `;

    if (domain === "dynamic_areas" && eco.dynamicAreas.enabled) {
      const scopesWithConfig = eco.dynamicAreas.allScopes.filter(
        (s) => s.configEntities.length > 0
      );
      return (
        scopesWithConfig
          .map(
            (scope) => `
          <div class="scope-card">
            <div class="scope-card-title">${escapeHtml(scope.name)}</div>
            <div class="cfg-list">
              ${scope.configEntities.map((item) => renderConfigEntityRowHtml(hass, item, lang)).join("")}
              ${scope.resetButton ? renderConfigEntityRowHtml(hass, scope.resetButton, lang) : ""}
            </div>
          </div>
        `
          )
          .join("") + haLinkBtn
      );
    }

    if (domain === "dynamic_lighting" && eco.dynamicLighting.enabled) {
      return (
        eco.dynamicLighting.profiles
          .map(
            (profile) => `
          <div class="scope-card">
            <div class="scope-card-title">${escapeHtml(profile.name)}</div>
            <div class="cfg-list">
              ${profile.configEntities.map((item) => renderConfigEntityRowHtml(hass, item, lang)).join("")}
              ${profile.resetOverridesButton ? renderConfigEntityRowHtml(hass, profile.resetOverridesButton, lang) : ""}
            </div>
          </div>
        `
          )
          .join("") + haLinkBtn
      );
    }

    if (domain === "danish_energy_prices" && eco.danishEnergyPrices.enabled) {
      return `
        <div class="scope-card">
          <div class="scope-card-title">${escapeHtml(translate("tab.danish_energy_prices", lang))}</div>
          <div class="cfg-list">
            ${eco.danishEnergyPrices.thresholdEntities.map((eid) => renderConfigEntityRowHtml(hass, eid, lang)).join("")}
          </div>
        </div>
        ${haLinkBtn}
      `;
    }

    if (domain === "dynamic_weather" && eco.dynamicWeather.enabled) {
      return `
        <div class="scope-card">
          <div class="scope-card-title">${escapeHtml(translate("tab.dynamic_weather", lang))}</div>
          <div class="cfg-list">
            ${eco.dynamicWeather.refreshButtons.map((eid) => renderConfigEntityRowHtml(hass, eid, lang)).join("")}
          </div>
        </div>
        ${haLinkBtn}
      `;
    }

    if (domain === "logic_group_matrix" && eco.logicGroupMatrix.enabled) {
      const syncButtons = Array.from(eco.logicGroupMatrix.byDeviceId.values())
        .map((d) => d.syncLedsButton)
        .filter(Boolean);
      return `
        <div class="scope-card">
          <div class="scope-card-title">${escapeHtml(translate("tab.logic_group_matrix", lang))}</div>
          <div class="cfg-list">
            ${syncButtons.map((eid) => renderConfigEntityRowHtml(hass, eid, lang)).join("")}
          </div>
        </div>
        ${haLinkBtn}
      `;
    }

    if (domain === "tesla_public_key" && eco.teslaPublicKey.enabled) {
      const st = eco.teslaPublicKey.serverStatusEntity
        ? hass.states?.[eco.teslaPublicKey.serverStatusEntity]?.state
        : null;
      const statusText = translate(st === "on" ? "status.server_ok" : "status.server_down", lang);
      return `
        <div class="scope-card">
          <div class="scope-card-title">${escapeHtml(translate("tab.tesla_public_key", lang))}</div>
          <div class="int-sub">${escapeHtml(statusText)}</div>
        </div>
        ${haLinkBtn}
      `;
    }

    return haLinkBtn;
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
    description: "Unified admin-gated settings hub and contextual bars for Dynamic Areas, Dynamic Lighting, and companion integrations.",
  });
}
