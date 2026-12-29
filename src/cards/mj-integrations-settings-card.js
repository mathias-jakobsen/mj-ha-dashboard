/**
 * MJ Integrations & settings card (`custom:mj-integrations-settings-card`).
 *
 * Lean first-party native Home Assistant card supporting focused modes used inside
 * genuine HA Sections + native `type: "heading"` views:
 * - `"da_scope_list"`: Clickable Dynamic Areas scope rows (`house` / `zone` / `area`) with
 *   native `<ha-switch>` automatic-lighting toggles and 1-tap unified settings popup.
 * - `"dl_profile_list"`: Clickable Dynamic Lighting profile rows with live Kelvin dot,
 *   native `<ha-switch>`, and 1-tap settings popup.
 * - `"opt_out_grid"`: Calm dashboard integration opt-in/opt-out cards with full `<ha-ripple>`
 *   and mouse hover feedback; tapping a card opens that integration in Home Assistant while
 *   `<ha-switch>` toggles dashboard opt-out.
 * - `"room_settings_popup"`: Zero-height `#room-settings` hash-popup host mounted inside
 *   room views so native `type: "heading"` gear badges open the in-tree settings dialog.
 * - `"zones_bar"` & `"dynamic_lighting_bar"`: Native tile-matched strips on the Lights view.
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
  openIntegrationSettingsPopup,
  openScopeSettingsPopup,
  syncOpenIntegrationPopups,
} from "./shared/integration_settings_popup.js";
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
  findDynamicLightingProfilesForLights,
  isIntegrationEnabled,
  resolveAreaDynamicAreasBundle,
  setIntegrationUiOverride,
} from "../strategy/helpers/integrations.js";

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
    "dl.enabled": "Dynamic lighting",
    "area.keep_on": "Keep lights on",
    "area.auto_on": "Auto on",
    "area.auto_off": "Auto off",
    "area.hold": "Hold",
    "area.settings": "Area settings",
    "area.custom_count": "{count} custom",
    "area.inherited_all": "Inherited",
    "zone.lights_on": "{active}/{total} on",
    "zone.lights_off": "All off",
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
    "dl.enabled": "Dynamic Lighting",
    "area.keep_on": "Hold lys tændt",
    "area.auto_on": "Auto til",
    "area.auto_off": "Auto fra",
    "area.hold": "Hold tændt",
    "area.settings": "Områdeindstillinger",
    "area.custom_count": "{count} tilpasset",
    "area.inherited_all": "Arvet",
    "zone.lights_on": "{active}/{total} tændt",
    "zone.lights_off": "Slukket",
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

function summarizeDynamicAreasScope(hass, scope, lang) {
  const parts = [];
  const isHouse = scope.scopeType === "house";
  if (!isHouse && scope.autoLightingSwitch) {
    const isAutoOn = hass.states?.[scope.autoLightingSwitch]?.state === "on";
    parts.push(translate(isAutoOn ? "area.auto_on" : "area.auto_off", lang));
  }
  if (!isHouse && scope.presenceHoldSwitch && hass.states?.[scope.presenceHoldSwitch]?.state === "on") {
    parts.push(translate("area.hold", lang));
  }

  const byKey = new Map();
  let customCount = 0;
  for (const item of scope.configEntities || []) {
    byKey.set(item.translationKey, item.entityId);
    const st = hass.states?.[item.entityId];
    if (!isHouse && st?.attributes?.is_inherited === false) {
      customCount += 1;
    }
  }

  const clearId = byKey.get("clear_delay");
  if (clearId && hass.states?.[clearId]?.state) {
    parts.push(`${Math.round(Number(hass.states[clearId].state))} s`);
  }

  const darknessId = byKey.get("darkness_mode");
  const darknessVal = darknessId ? hass.states?.[darknessId]?.state : null;
  if (darknessVal === "always_dark" || darknessVal === "follow_sun") {
    const st = hass.states?.[darknessId];
    const formatted =
      typeof hass.formatEntityState === "function"
        ? hass.formatEntityState(st, darknessVal)
        : darknessVal.replace(/_/g, " ");
    parts.push(formatted);
  } else {
    const lowId = byKey.get("dark_threshold_low");
    const highId = byKey.get("dark_threshold_high");
    const lowVal = lowId ? Number(hass.states?.[lowId]?.state) : NaN;
    const highVal = highId ? Number(hass.states?.[highId]?.state) : NaN;
    if (Number.isFinite(lowVal) && Number.isFinite(highVal)) {
      parts.push(`${Math.round(lowVal)}–${Math.round(highVal)} lx`);
    }
  }

  if (!isHouse) {
    parts.push(
      customCount > 0
        ? translate("area.custom_count", lang, { count: customCount })
        : translate("area.inherited_all", lang)
    );
  }

  return parts.join(" · ");
}

function getSharedTileRowCss() {
  return `
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
      gap: 8px;
    }
    .summary-row {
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
      transition: background-color 140ms ease, border-color 140ms ease;
    }
    @media (hover: hover) {
      .summary-row:hover {
        background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, var(--primary-text-color));
      }
    }
    .summary-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
    .summary-icon {
      width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      color: var(--primary-color);
    }
    .summary-icon ha-icon { --mdc-icon-size: 18px; }
    .summary-icon.is-off { background: rgba(127, 127, 127, 0.14); color: var(--secondary-text-color); }
    .summary-text { min-width: 0; flex: 1; }
    .summary-title {
      font-size: 14px; font-weight: 500; line-height: 20px;
      color: var(--primary-text-color);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .summary-sub {
      font-size: 12px; line-height: 16px;
      color: var(--secondary-text-color);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      margin-top: 1px;
    }
    .summary-right { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .summary-chevron { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    .kelvin-dot { width: 16px; height: 16px; border-radius: 50%; }
  `;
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
                { value: "da_scope_list", label: "Dynamic Areas scope list" },
                { value: "dl_profile_list", label: "Dynamic Lighting profile list" },
                { value: "opt_out_grid", label: "Active dashboard integrations" },
                { value: "zones_bar", label: "Dynamic Areas zones bar" },
                { value: "dynamic_lighting_bar", label: "Dynamic Lighting status bar" },
                { value: "room_settings_popup", label: "Room settings hash popup" },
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
    this._activeHashPopup = null;
    this._onPrefsChanged = () => {
      this._lastSignature = "";
      this._render();
    };
    this._onHashChange = () => {
      this._syncRoomSettingsHashPopup();
    };
  }

  connectedCallback() {
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._onPrefsChanged);
    window.addEventListener("hashchange", this._onHashChange);
    window.addEventListener("popstate", this._onHashChange);
    if (this._hass) {
      this._render();
      this._syncRoomSettingsHashPopup();
    }
  }

  disconnectedCallback() {
    window.removeEventListener(CARD_PREFS_EVENT_NAME, this._onPrefsChanged);
    window.removeEventListener("hashchange", this._onHashChange);
    window.removeEventListener("popstate", this._onHashChange);
    if (this._activeHashPopup) {
      this._activeHashPopup.close();
      this._activeHashPopup = null;
    }
  }

  setConfig(config) {
    this._config = {
      mode: "opt_out_grid",
      settings_visibility: "admin",
      ...(config || {}),
    };
    this._lastSignature = "";
    if (this._hass) {
      this._render();
      this._syncRoomSettingsHashPopup();
    }
  }

  set hass(hass) {
    this._hass = hass;
    void ensureDashboardPrefsSynced(hass);
    syncOpenIntegrationPopups(hass);
    this._render();
    if (this._config.mode === "room_settings_popup") {
      this._syncRoomSettingsHashPopup();
    }
  }

  getCardSize() {
    if (this._config.mode === "room_settings_popup") {
      return 0;
    }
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

  _syncRoomSettingsHashPopup() {
    if (this._config.mode !== "room_settings_popup" || !this.isConnected || !this._hass) {
      return;
    }
    const targetHash = this._config.hash || "#room-settings";
    const isHashMatch = typeof window !== "undefined" && window.location?.hash === targetHash;

    if (!isHashMatch) {
      if (this._activeHashPopup) {
        const ref = this._activeHashPopup;
        this._activeHashPopup = null;
        ref.close();
      }
      return;
    }

    if (this._activeHashPopup) {
      return;
    }

    const hass = this._hass;
    const opts = this._buildOptionsForHelpers();
    if (!canViewIntegrationSettings(hass, opts)) {
      return;
    }
    const bundle = resolveAreaDynamicAreasBundle(hass, opts, this._config.area_id);
    if (!bundle?.controllerScope) {
      return;
    }
    const lang = resolveCardLanguage(this._config, hass);
    const areaLights = Array.isArray(this._config.area_light_entities)
      ? this._config.area_light_entities
      : [];
    const dlProfiles = findDynamicLightingProfilesForLights(hass, opts, areaLights);

    this._activeHashPopup = openScopeSettingsPopup({
      hostElement: this,
      hass,
      scope: bundle.controllerScope,
      areaName: this._config.area_name || "",
      dynamicLightingProfiles: dlProfiles,
      language: lang,
      onClose: () => {
        this._activeHashPopup = null;
        if (typeof window !== "undefined" && window.location?.hash === targetHash) {
          try {
            window.history.replaceState(
              window.history.state,
              "",
              `${window.location.pathname}${window.location.search}`
            );
          } catch {
            // Ignore history restrictions.
          }
        }
      },
    });
  }

  _computeSignature() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const mode = this._config.mode || "opt_out_grid";
    const isAdmin = Boolean(hass?.user?.is_admin);
    const opts = this._buildOptionsForHelpers();

    if (mode === "room_settings_popup") {
      return `${mode}|${this._config.area_id || ""}`;
    }

    if (mode === "da_scope_list") {
      const eco = discoverEcosystemIntegrations(hass, opts);
      const scopeType = this._config.scope_type || "";
      const scopes = eco.dynamicAreas.enabled
        ? eco.dynamicAreas.allScopes.filter(
            (s) => s.configEntities.length > 0 && (!scopeType || s.scopeType === scopeType)
          )
        : [];
      const sig = scopes
        .map((s) => {
          const autoSt = s.autoLightingSwitch ? hass?.states?.[s.autoLightingSwitch]?.state : "";
          const holdSt = s.presenceHoldSwitch ? hass?.states?.[s.presenceHoldSwitch]?.state : "";
          const cfgVals = s.configEntities
            .map(
              (c) =>
                `${hass?.states?.[c.entityId]?.state || ""}:${
                  hass?.states?.[c.entityId]?.attributes?.is_inherited ? "i" : "c"
                }`
            )
            .join(",");
          return `${s.scopeKey}:${autoSt}:${holdSt}:${cfgVals}`;
        })
        .join("|");
      return `${mode}|${scopeType}|${lang}|${isAdmin}|${eco.dynamicAreas.enabled}|${sig}`;
    }

    if (mode === "dl_profile_list") {
      const eco = discoverEcosystemIntegrations(hass, opts);
      const profiles = eco.dynamicLighting.enabled ? eco.dynamicLighting.profiles : [];
      const sig = profiles
        .map((p) => {
          const en = p.enabledSwitch ? hass?.states?.[p.enabledSwitch]?.state : "";
          const ct = p.colorTempSensor ? hass?.states?.[p.colorTempSensor]?.state : "";
          const br = p.brightnessSensor ? hass?.states?.[p.brightnessSensor]?.state : "";
          return `${p.deviceId}:${en}:${ct}:${br}`;
        })
        .join("|");
      return `${mode}|${lang}|${isAdmin}|${eco.dynamicLighting.enabled}|${sig}`;
    }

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

    // opt_out_grid (and legacy hub fallback)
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
    if (mode === "room_settings_popup") {
      this.style.display = "block";
      this.style.height = "0";
      this.style.overflow = "visible";
      return;
    }
    if (mode === "da_scope_list") {
      this._renderDaScopeList();
    } else if (mode === "dl_profile_list") {
      this._renderDlProfileList();
    } else if (mode === "dynamic_lighting_bar") {
      this._renderDynamicLightingBar();
    } else if (mode === "zones_bar") {
      this._renderZonesBar();
    } else {
      this._renderOptOutGrid();
    }
  }

  _renderDaScopeList() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    const eco = discoverEcosystemIntegrations(hass, opts);
    const scopeType = this._config.scope_type || "";
    const scopes = eco.dynamicAreas.enabled
      ? eco.dynamicAreas.allScopes.filter(
          (s) => s.configEntities.length > 0 && (!scopeType || s.scopeType === scopeType)
        )
      : [];

    if (!canViewIntegrationSettings(hass, opts) || scopes.length === 0) {
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }
    this.style.display = "";

    const rowsHtml = scopes
      .map((scope) => {
        const isAutoOn = scope.autoLightingSwitch
          ? hass.states?.[scope.autoLightingSwitch]?.state === "on"
          : true;
        const icon =
          scope.scopeType === "house"
            ? "mdi:home"
            : scope.scopeType === "zone"
              ? "mdi:floor-plan"
              : hass.areas?.[scope.scopeId]?.icon || "mdi:home-outline";
        const memberPrefix =
          scope.scopeType === "zone" && scope.memberAreaNames?.length > 0
            ? `${scope.memberAreaNames.join(", ")} · `
            : "";
        const subText = `${memberPrefix}${summarizeDynamicAreasScope(hass, scope, lang)}`;

        return `
          <div class="summary-row" role="button" tabindex="0" data-scope-key="${escapeHtml(scope.scopeKey)}">
            <ha-ripple></ha-ripple>
            <div class="summary-left">
              <span class="summary-icon ${isAutoOn ? "" : "is-off"}">
                <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
              </span>
              <div class="summary-text">
                <div class="summary-title">${escapeHtml(scope.name)}</div>
                <div class="summary-sub">${escapeHtml(subText)}</div>
              </div>
            </div>
            <div class="summary-right">
              ${
                scope.autoLightingSwitch
                  ? `<ha-switch ${isAutoOn ? "checked" : ""} data-switch-entity="${escapeHtml(scope.autoLightingSwitch)}" aria-label="${escapeHtml(scope.name)}"></ha-switch>`
                  : ""
              }
              <ha-icon class="summary-chevron" icon="mdi:chevron-right"></ha-icon>
            </div>
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".summary-row")}
        ${getSharedTileRowCss()}
        ${getReducedMotionCss()}
      </style>
      <div class="summary-grid">${rowsHtml}</div>
    `;

    this.shadowRoot.querySelectorAll("[data-scope-key]").forEach((rowEl) => {
      const openRow = () => {
        const key = rowEl.getAttribute("data-scope-key");
        const scope = eco.dynamicAreas.scopesByKey.get(key);
        if (!scope) return;
        const scopeLights = scope.lights?.all
          ? hass.states?.[scope.lights.all]?.attributes?.entity_id || []
          : [];
        const dlProfiles = findDynamicLightingProfilesForLights(hass, opts, scopeLights);
        triggerHaptic("light");
        openScopeSettingsPopup({
          hostElement: this,
          hass,
          scope,
          dynamicLightingProfiles: scope.scopeType === "house" ? [] : dlProfiles,
          language: lang,
        });
      };
      rowEl.addEventListener("click", (ev) => {
        if (ev.target?.closest?.("ha-switch")) return;
        openRow();
      });
      rowEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openRow();
        }
      });
    });

    this._bindCommonActions([], lang);
  }

  _renderDlProfileList() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    const eco = discoverEcosystemIntegrations(hass, opts);
    const profiles = eco.dynamicLighting.enabled ? eco.dynamicLighting.profiles : [];

    if (!canViewIntegrationSettings(hass, opts) || profiles.length === 0) {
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
        const kelvinRaw = profile.colorTempSensor
          ? Number(hass.states?.[profile.colorTempSensor]?.state)
          : NaN;
        const brightnessRaw = profile.brightnessSensor
          ? Number(hass.states?.[profile.brightnessSensor]?.state)
          : NaN;
        const rgb = Number.isFinite(kelvinRaw) ? kelvinToRgb(kelvinRaw) : [255, 200, 130];
        const dotColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
        const sub = [
          Number.isFinite(kelvinRaw) ? `${Math.round(kelvinRaw)} K` : "",
          Number.isFinite(brightnessRaw) ? `${Math.round(brightnessRaw)}%` : "",
        ]
          .filter(Boolean)
          .join(" · ");

        return `
          <div class="summary-row" role="button" tabindex="0" data-dl-id="${escapeHtml(profile.deviceId)}">
            <ha-ripple></ha-ripple>
            <div class="summary-left">
              <span class="summary-icon ${isEnabled ? "" : "is-off"}">
                <span class="kelvin-dot" style="background:${dotColor};"></span>
              </span>
              <div class="summary-text">
                <div class="summary-title">${escapeHtml(profile.name)}</div>
                <div class="summary-sub">${escapeHtml(sub || translate(isEnabled ? "status.enabled" : "status.disabled", lang))}</div>
              </div>
            </div>
            <div class="summary-right">
              ${
                profile.enabledSwitch
                  ? `<ha-switch ${isEnabled ? "checked" : ""} data-switch-entity="${escapeHtml(profile.enabledSwitch)}" aria-label="${escapeHtml(profile.name)}"></ha-switch>`
                  : ""
              }
              <ha-icon class="summary-chevron" icon="mdi:chevron-right"></ha-icon>
            </div>
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".summary-row")}
        ${getSharedTileRowCss()}
        ${getReducedMotionCss()}
      </style>
      <div class="summary-grid">${rowsHtml}</div>
    `;

    this.shadowRoot.querySelectorAll("[data-dl-id]").forEach((rowEl) => {
      const openRow = () => {
        const devId = rowEl.getAttribute("data-dl-id");
        const profile = profiles.find((p) => p.deviceId === devId);
        if (!profile) return;
        triggerHaptic("light");
        openIntegrationSettingsPopup({
          hostElement: this,
          hass,
          title: profile.name,
          subtitle: "Dynamic Lighting",
          deviceId: profile.deviceId,
          domain: "dynamic_lighting",
          resetButton: profile.resetOverridesButton,
          language: lang,
          sections: [
            {
              title: translate("dl.settings", lang),
              domain: "dynamic_lighting",
              scopePrefix: profile.name,
              entities: [
                ...(profile.enabledSwitch
                  ? [{ entityId: profile.enabledSwitch, customLabel: translate("dl.enabled", lang) }]
                  : []),
                ...(profile.sleepModeSwitch
                  ? [{ entityId: profile.sleepModeSwitch, customLabel: translate("dl.sleep", lang) }]
                  : []),
                ...profile.configEntities,
              ],
            },
          ],
        });
      };
      rowEl.addEventListener("click", (ev) => {
        if (ev.target?.closest?.("ha-switch")) return;
        openRow();
      });
      rowEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openRow();
        }
      });
    });

    this._bindCommonActions(profiles, lang);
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
          <div class="summary-row opt-card" role="button" tabindex="0" data-open-domain="${escapeHtml(item.domain)}">
            <ha-ripple></ha-ripple>
            <div class="summary-left">
              <span class="summary-icon ${isEnabled ? "" : "is-off"}">
                <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
              </span>
              <div class="summary-text">
                <div class="summary-title">${escapeHtml(label)}</div>
                <div class="summary-sub">${escapeHtml(translate(isEnabled ? "status.enabled" : "status.disabled", lang))}</div>
              </div>
            </div>
            <div class="summary-right">
              <ha-switch
                ${isEnabled ? "checked" : ""}
                data-opt-domain="${escapeHtml(item.domain)}"
                aria-label="${escapeHtml(label)}"
              ></ha-switch>
            </div>
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".summary-row")}
        ${getSharedTileRowCss()}
        ${getReducedMotionCss()}
        .opt-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
          gap: 8px;
        }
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
          navigateToDashboardPath(this, `/config/integrations/integration/${domain}`);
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
      .map((zone) => {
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
                canConfig && zone.configEntities.length > 0
                  ? `<button type="button" class="icon-btn" data-open-scope-key="${escapeHtml(zone.scopeKey)}" title="${escapeHtml(translate("area.settings", lang))}" aria-label="${escapeHtml(translate("area.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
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
        ${getNativeRippleSurfaceCss(".tile-icon-btn, .pill-btn, .icon-btn")}
        ${getIconButtonCss(".icon-btn", { size: "34px", iconSize: "18px" })}
        ${getReducedMotionCss()}
        .tile-strip-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
          gap: 8px;
        }
        .tile-strip-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          min-height: 56px;
          padding: 10px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .tile-main { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 160px; }
        .tile-icon-btn {
          position: relative; overflow: hidden; width: 36px; height: 36px; border-radius: 50%;
          border: none;
          background: rgba(127, 127, 127, 0.14);
          color: var(--secondary-text-color);
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; padding: 0;
        }
        .tile-icon-btn.is-on {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.22);
          color: var(--amber-color, #e6a800);
        }
        .tile-icon-btn ha-icon { --mdc-icon-size: 20px; }
        .tile-info { min-width: 0; flex: 1; }
        .tile-primary {
          font-size: 14px; font-weight: 500; line-height: 20px; letter-spacing: 0.1px;
          color: var(--primary-text-color);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .tile-secondary {
          font-size: 12px; font-weight: 400; line-height: 16px; letter-spacing: 0.4px;
          color: var(--secondary-text-color);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .tile-actions { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; margin-left: auto; }
        .pill-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 5px;
          height: 32px; padding: 0 10px; border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer;
          white-space: nowrap;
        }
        .pill-btn.hold-active {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.2);
          border-color: var(--amber-color, #e6a800);
        }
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

    this.shadowRoot.querySelectorAll("[data-open-scope-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-open-scope-key");
        const zone = zones.find((z) => z.scopeKey === key);
        if (!zone) return;
        const zoneLights = hass.states?.[zone.lights.all]?.attributes?.entity_id || [];
        const dlProfiles = findDynamicLightingProfilesForLights(hass, opts, zoneLights);
        triggerHaptic("light");
        openScopeSettingsPopup({
          hostElement: this,
          hass,
          scope: zone,
          dynamicLightingProfiles: dlProfiles,
          language: lang,
        });
      });
    });

    this._bindCommonActions([], lang);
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
                  ? `<button type="button" class="icon-btn" data-press-button="${escapeHtml(profile.applyNowButton)}" title="${escapeHtml(translate("dl.apply", lang))}" aria-label="${escapeHtml(translate("dl.apply", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:auto-fix"></ha-icon></button>`
                  : ""
              }
              ${
                canConfig && profile.configEntities.length > 0
                  ? `<button type="button" class="icon-btn" data-open-dl-settings="${escapeHtml(profile.deviceId)}" title="${escapeHtml(translate("dl.settings", lang))}" aria-label="${escapeHtml(translate("dl.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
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
        ${getNativeRippleSurfaceCss(".tile-icon-btn, .pill-btn, .icon-btn")}
        ${getIconButtonCss(".icon-btn", { size: "34px", iconSize: "18px" })}
        ${getReducedMotionCss()}
        .tile-strip-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
          gap: 8px;
        }
        .tile-strip-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          min-height: 56px;
          padding: 10px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .tile-strip-card.is-off { opacity: 0.68; }
        .tile-main { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 160px; }
        .tile-icon-btn {
          position: relative; overflow: hidden; width: 36px; height: 36px; border-radius: 50%;
          border: none;
          background: rgba(127, 127, 127, 0.14);
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; padding: 0;
        }
        .kelvin-dot { width: 16px; height: 16px; border-radius: 50%; box-shadow: 0 0 8px rgba(255, 193, 7, 0.4); }
        .tile-info { min-width: 0; flex: 1; }
        .tile-primary {
          font-size: 14px; font-weight: 500; line-height: 20px; letter-spacing: 0.1px;
          color: var(--primary-text-color);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .tile-secondary-row {
          display: flex; align-items: center; flex-wrap: wrap; gap: 6px;
          font-size: 12px; line-height: 16px; color: var(--secondary-text-color);
          margin-top: 1px;
        }
        .chip { padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; }
        .chip.warn { background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.16); color: var(--orange-color, #e65100); }
        .chip.info { background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15); color: var(--primary-color); }
        .tile-actions { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-left: auto; }
        .pill-btn {
          position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 5px;
          height: 32px; padding: 0 10px; border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          color: var(--primary-text-color); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer;
          white-space: nowrap;
        }
        .pill-btn.active {
          background: rgba(var(--rgb-indigo-color, 63, 81, 181), 0.18);
          border-color: var(--indigo-color, var(--primary-color));
          color: var(--indigo-color, var(--primary-color));
        }
        .pill-btn ha-icon { --mdc-icon-size: 15px; }
      </style>
      <div class="tile-strip-grid">${rowsHtml}</div>
    `;

    this._bindCommonActions(profiles, lang);
  }

  _bindCommonActions(dlProfiles = [], lang = "en") {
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

    this.shadowRoot.querySelectorAll("ha-switch[data-switch-entity]").forEach((sw) => {
      sw.addEventListener("click", (ev) => {
        ev.stopPropagation();
      });
      sw.addEventListener("change", (ev) => {
        ev.stopPropagation();
        const entityId = sw.getAttribute("data-switch-entity");
        if (!entityId) return;
        triggerHaptic("selection");
        hass.callService?.("switch", sw.checked ? "turn_on" : "turn_off", {
          entity_id: entityId,
        });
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
          deviceId: profile.deviceId,
          domain: "dynamic_lighting",
          resetButton: profile.resetOverridesButton,
          language: lang,
          sections: [
            {
              title: translate("dl.settings", lang),
              domain: "dynamic_lighting",
              scopePrefix: profile.name,
              entities: [
                ...(profile.enabledSwitch
                  ? [{ entityId: profile.enabledSwitch, customLabel: translate("dl.enabled", lang) }]
                  : []),
                ...(profile.sleepModeSwitch
                  ? [{ entityId: profile.sleepModeSwitch, customLabel: translate("dl.sleep", lang) }]
                  : []),
                ...profile.configEntities,
              ],
            },
          ],
        });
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
    description: "Dynamic Areas scopes, Dynamic Lighting profiles, integration opt-out controls, and room settings popup host.",
  });
}
