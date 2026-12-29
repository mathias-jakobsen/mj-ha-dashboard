/**
 * MJ Integrations & settings card (`custom:mj-integrations-settings-card`).
 *
 * First-party native Home Assistant card supporting four cohesive modes:
 * - `"hub"`: Unified admin-gated Integrations & settings hub with native `<ha-switch>`
 *   opt-out toggles, single-row horizontal filter chips, compact clickable scope/profile
 *   rows that open the unified native `entities`-powered popup, and inline native HA
 *   `entities` cards for simple companion integrations.
 * - `"room_lights_header"` (and legacy `"area_controls_bar"`): Integrated native-style
 *   Lights section header row combining the section title, everyday "Keep lights on" pill,
 *   contextual "All off" action (compact on narrow phones), and an admin-only gear icon.
 * - `"zones_bar"`: Native tile-matched custom Zone controller strip on the Lights view.
 * - `"dynamic_lighting_bar"`: Native tile-matched live circadian status strip on the Lights view.
 */

import {
  getFilterChipCss,
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  renderFilterChipHtml,
} from "./shared/card_styles.js";
import {
  CARD_PREFS_EVENT_NAME,
  ensureDashboardPrefsSynced,
} from "./shared/dashboard_prefs_sync.js";
import {
  buildEntitiesCardConfig,
  mountNativeEntitiesCard,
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
    "title.hub": "Integrations & settings",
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
    "scope.zone": "Zones",
    "scope.area": "Areas",
    "dl.sleep": "Sleep",
    "dl.paused": "Paused",
    "dl.overrides": "{count} overrides",
    "dl.reset": "Reset",
    "dl.apply": "Apply now",
    "dl.settings": "Profile settings",
    "dl.enabled": "Dynamic lighting",
    "area.lights": "Lights",
    "area.all_off": "All off",
    "area.keep_on": "Keep lights on",
    "area.auto_on": "Auto on",
    "area.auto_off": "Auto off",
    "area.hold": "Hold",
    "area.settings": "Area settings",
    "area.custom_count": "{count} custom",
    "area.inherited_all": "Inherited",
    "zone.lights_on": "{active}/{total} on",
    "zone.lights_off": "All off",
    "action.open_ha": "Open in Home Assistant",
    "empty.no_controls": "No configurable entities available for this integration.",
  },
  da: {
    "title.hub": "Integrationer & indstillinger",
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
    "scope.zone": "Zoner",
    "scope.area": "Områder",
    "dl.sleep": "Nat",
    "dl.paused": "Pauset",
    "dl.overrides": "{count} overstyringer",
    "dl.reset": "Nulstil",
    "dl.apply": "Anvend nu",
    "dl.settings": "Profilindstillinger",
    "dl.enabled": "Dynamic Lighting",
    "area.lights": "Lys",
    "area.all_off": "Sluk alle",
    "area.keep_on": "Hold lys tændt",
    "area.auto_on": "Auto til",
    "area.auto_off": "Auto fra",
    "area.hold": "Hold tændt",
    "area.settings": "Områdeindstillinger",
    "area.custom_count": "{count} tilpasset",
    "area.inherited_all": "Arvet",
    "zone.lights_on": "{active}/{total} tændt",
    "zone.lights_off": "Slukket",
    "action.open_ha": "Åbn i Home Assistant",
    "empty.no_controls": "Ingen konfigurerbare entiteter fundet for denne integration.",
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

function getInlineEntitiesSpec(eco, domain) {
  if (domain === "danish_energy_prices" && eco.danishEnergyPrices.enabled) {
    return {
      entities: eco.danishEnergyPrices.thresholdEntities || [],
      scopePrefix: "Danish Energy Prices",
    };
  }
  if (domain === "dynamic_weather" && eco.dynamicWeather.enabled) {
    return {
      entities: eco.dynamicWeather.refreshButtons || [],
      scopePrefix: "",
    };
  }
  if (domain === "logic_group_matrix" && eco.logicGroupMatrix.enabled) {
    const syncButtons = Array.from(eco.logicGroupMatrix.byDeviceId.values())
      .map((d) => d.syncLedsButton)
      .filter(Boolean);
    return {
      entities: syncButtons,
      scopePrefix: "",
    };
  }
  if (domain === "tesla_public_key" && eco.teslaPublicKey.enabled) {
    return {
      entities: eco.teslaPublicKey.serverStatusEntity
        ? [eco.teslaPublicKey.serverStatusEntity]
        : [],
      scopePrefix: "",
    };
  }
  return null;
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
                { value: "room_lights_header", label: "Room lights header" },
                { value: "zones_bar", label: "Dynamic Areas zones bar" },
                { value: "dynamic_lighting_bar", label: "Dynamic Lighting status bar" },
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
    this._inlineCardHandles = [];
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
    this._destroyInlineCards();
  }

  _destroyInlineCards() {
    for (const handle of this._inlineCardHandles) {
      handle.destroy();
    }
    this._inlineCardHandles = [];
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
    syncOpenIntegrationPopups(hass);
    for (const handle of this._inlineCardHandles) {
      handle.updateHass(hass);
    }
    this._render();
  }

  getCardSize() {
    if (this._config.mode === "room_lights_header" || this._config.mode === "area_controls_bar") {
      return 1;
    }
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

    if (mode === "room_lights_header" || mode === "area_controls_bar") {
      const bundle = resolveAreaDynamicAreasBundle(hass, opts, this._config.area_id);
      const ctrl = bundle?.controllerScope;
      const areaLights = Array.isArray(this._config.area_light_entities)
        ? this._config.area_light_entities
        : [];
      const anyLightOn = areaLights.some((id) => hass?.states?.[id]?.state === "on") ? "1" : "0";
      const ids = [ctrl?.autoLightingSwitch, ctrl?.presenceHoldSwitch].filter(Boolean);
      const statesSig = ids.map((id) => `${id}:${hass?.states?.[id]?.state || ""}`).join("|");
      return `${mode}|${lang}|${isAdmin}|${this._config.area_id || ""}|${anyLightOn}|${statesSig}`;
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

    // Only track hub-level summary states for Dynamic Areas & Dynamic Lighting;
    // inline HA `entities` cards receive live hass updates directly without re-rendering the hub DOM.
    const daSig =
      this._activeTab === "dynamic_areas"
        ? eco.dynamicAreas.allScopes
            .filter((s) => s.configEntities.length > 0)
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
            .join("|")
        : "";
    const dlSig =
      this._activeTab === "dynamic_lighting"
        ? eco.dynamicLighting.profiles
            .map((p) => {
              const en = p.enabledSwitch ? hass?.states?.[p.enabledSwitch]?.state : "";
              const ct = p.colorTempSensor ? hass?.states?.[p.colorTempSensor]?.state : "";
              const br = p.brightnessSensor ? hass?.states?.[p.brightnessSensor]?.state : "";
              return `${p.deviceId}:${en}:${ct}:${br}`;
            })
            .join("|")
        : String(eco.dynamicLighting.profiles.length);

    return `${mode}|${lang}|${isAdmin}|${this._activeTab || ""}|${enabledMask}|${daSig}|${dlSig}`;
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
    this._destroyInlineCards();

    const mode = this._config.mode || "hub";
    if (mode === "dynamic_lighting_bar") {
      this._renderDynamicLightingBar();
    } else if (mode === "zones_bar") {
      this._renderZonesBar();
    } else if (mode === "room_lights_header" || mode === "area_controls_bar") {
      this._renderRoomLightsHeader();
    } else {
      this._renderHub();
    }
  }

  _renderRoomLightsHeader() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();
    const bundle = resolveAreaDynamicAreasBundle(hass, opts, this._config.area_id);
    const ctrl = bundle?.controllerScope;
    const canConfig = canViewIntegrationSettings(hass, opts);
    const areaLights = Array.isArray(this._config.area_light_entities)
      ? this._config.area_light_entities
      : [];
    const anyLightOn = areaLights.some((id) => hass.states?.[id]?.state === "on");
    const showAllOff = areaLights.length > 1 && anyLightOn;

    const isHoldOn = ctrl?.presenceHoldSwitch
      ? hass.states?.[ctrl.presenceHoldSwitch]?.state === "on"
      : false;

    const matchingDlProfiles = findDynamicLightingProfilesForLights(hass, opts, areaLights);
    const hasSettings =
      canConfig &&
      Boolean(
        ctrl &&
          (ctrl.configEntities.length > 0 ||
            ctrl.autoLightingSwitch ||
            matchingDlProfiles.some((p) => p.configEntities.length > 0))
      );

    const title = this._config.title || translate("area.lights", lang);

    this.style.display = "";
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; container-type: inline-size; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".hdr-pill, .icon-btn")}
        ${getIconButtonCss(".icon-btn", { size: "34px", iconSize: "18px" })}
        ${getReducedMotionCss()}
        .hdr-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-height: 40px;
          padding: 4px 2px 2px;
        }
        .hdr-title {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          flex-shrink: 0;
          font-size: var(--ha-heading-card-title-font-size, 16px);
          font-weight: var(--ha-heading-card-title-font-weight, 500);
          color: var(--ha-heading-card-title-color, var(--primary-text-color));
          letter-spacing: 0.01em;
        }
        .hdr-title ha-icon {
          --mdc-icon-size: 20px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .hdr-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          justify-content: flex-end;
          min-width: 0;
        }
        .hdr-pill {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 32px;
          padding: 0 11px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font: inherit;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
        }
        .hdr-pill.hold-active {
          background: rgba(var(--rgb-amber-color, 255, 193, 7), 0.2);
          border-color: var(--amber-color, #e6a800);
          color: var(--primary-text-color);
        }
        .hdr-pill ha-icon {
          --mdc-icon-size: 16px;
          flex-shrink: 0;
        }
        @container (max-width: 400px) {
          .hdr-pill {
            padding: 0 9px;
            font-size: 11px;
          }
          .hdr-pill.all-off-pill {
            width: 34px;
            height: 34px;
            padding: 0;
            border-radius: 50%;
          }
          .hdr-pill.all-off-pill span {
            display: none;
          }
        }
        @media (max-width: 420px) {
          .hdr-pill {
            padding: 0 9px;
            font-size: 11px;
          }
          .hdr-pill.all-off-pill {
            width: 34px;
            height: 34px;
            padding: 0;
            border-radius: 50%;
          }
          .hdr-pill.all-off-pill span {
            display: none;
          }
        }
      </style>
      <div class="hdr-row">
        <div class="hdr-title">
          <ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>
          <span>${escapeHtml(title)}</span>
        </div>
        <div class="hdr-actions">
          ${
            ctrl?.presenceHoldSwitch
              ? `<button type="button" class="hdr-pill ${isHoldOn ? "hold-active" : ""}" data-toggle-switch="${escapeHtml(ctrl.presenceHoldSwitch)}"><ha-ripple></ha-ripple><ha-icon icon="mdi:hand-back-right"></ha-icon><span>${escapeHtml(translate("area.keep_on", lang))}</span></button>`
              : ""
          }
          ${
            showAllOff
              ? `<button type="button" class="hdr-pill all-off-pill" data-turn-off-lights="1" title="${escapeHtml(translate("area.all_off", lang))}" aria-label="${escapeHtml(translate("area.all_off", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:lightbulb-off-outline"></ha-icon><span>${escapeHtml(translate("area.all_off", lang))}</span></button>`
              : ""
          }
          ${
            hasSettings
              ? `<button type="button" class="icon-btn" data-open-area-settings="1" title="${escapeHtml(translate("area.settings", lang))}" aria-label="${escapeHtml(translate("area.settings", lang))}"><ha-ripple></ha-ripple><ha-icon icon="mdi:cog-outline"></ha-icon></button>`
              : ""
          }
        </div>
      </div>
    `;

    this.shadowRoot.querySelector('[data-turn-off-lights="1"]')?.addEventListener("click", () => {
      const target =
        this._config.turn_off_target ||
        (bundle?.smartLightEntity && hass.states?.[bundle.smartLightEntity]
          ? bundle.smartLightEntity
          : areaLights);
      triggerHaptic("light");
      hass.callService?.("light", "turn_off", { entity_id: target });
    });

    this._bindCommonActions(matchingDlProfiles, lang, bundle);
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

    this._bindCommonActions([], lang, null);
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

  _bindCommonActions(dlProfiles = [], lang = "en", areaBundle = null) {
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
              resetButton: profile.resetOverridesButton,
            },
          ],
        });
      });
    });

    this.shadowRoot.querySelector('[data-open-area-settings="1"]')?.addEventListener("click", () => {
      if (!areaBundle?.controllerScope) return;
      triggerHaptic("light");
      openScopeSettingsPopup({
        hostElement: this,
        hass,
        scope: areaBundle.controllerScope,
        areaName: this._config.area_name || "",
        dynamicLightingProfiles: dlProfiles,
        language: lang,
      });
    });
  }

  _renderHub() {
    const hass = this._hass;
    const lang = resolveCardLanguage(this._config, hass);
    const opts = this._buildOptionsForHelpers();

    if (!canViewIntegrationSettings(hass, opts)) {
      this.shadowRoot.innerHTML = `
        <style>:host { display: block; ${getMotionTokensCss()} } ${getReducedMotionCss()} .notice { padding: 16px; border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color)); color: var(--secondary-text-color); font-size: 14px; }</style>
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
        <style>:host { display: block; ${getMotionTokensCss()} } ${getReducedMotionCss()} .notice { padding: 16px; border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color)); color: var(--secondary-text-color); font-size: 14px; }</style>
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
        const label = translate(`tab.${item.domain}`, lang);
        return `
          <div class="int-toggle-card">
            <div class="int-toggle-head">
              <span class="int-icon ${isEnabled ? "" : "is-off"}">
                <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
              </span>
              <div class="int-text">
                <div class="int-name">${escapeHtml(label)}</div>
                <div class="int-sub">${escapeHtml(translate(isEnabled ? "status.enabled" : "status.disabled", lang))}</div>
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

    const chipsHtml = activeCatalog
      .map((item) =>
        renderFilterChipHtml({
          label: translate(`tab.${item.domain}`, lang),
          icon: item.icon,
          isActive: item.domain === this._activeTab,
          attrs: `data-tab="${escapeHtml(item.domain)}" role="tab" aria-selected="${
            item.domain === this._activeTab ? "true" : "false"
          }"`,
        })
      )
      .join("");

    const inlineSpec = getInlineEntitiesSpec(eco, this._activeTab);
    const panelHtml = this._renderHubTabPanel(eco, this._activeTab, lang, inlineSpec);

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; ${getMotionTokensCss()} }
        ${getNativeRippleSurfaceCss(".hub-action-btn, .summary-row")}
        ${getFilterChipCss(".filter-chip")}
        ${getReducedMotionCss()}
        .hub-wrap { display: flex; flex-direction: column; gap: 18px; padding-bottom: 12px; }
        .sec-label { font-size: 13px; font-weight: 600; color: var(--secondary-text-color); margin: 0 2px 8px; }
        .toggle-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 8px; }
        .int-toggle-card {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          min-height: 56px;
          padding: 10px 12px; box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .int-toggle-head { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
        .int-icon {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          display: inline-flex; align-items: center; justify-content: center;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
          color: var(--primary-color);
        }
        .int-icon.is-off { background: rgba(127, 127, 127, 0.14); color: var(--secondary-text-color); }
        .int-icon ha-icon { --mdc-icon-size: 18px; }
        .int-text { min-width: 0; flex: 1; }
        .int-name { font-size: 14px; font-weight: 500; line-height: 20px; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .int-sub { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
        .chip-strip {
          display: flex; align-items: center; gap: 8px;
          overflow-x: auto; scrollbar-width: none; padding: 2px 0;
        }
        .chip-strip::-webkit-scrollbar { display: none; }
        .panel-stack { display: flex; flex-direction: column; gap: 16px; }
        .group-block { display: flex; flex-direction: column; gap: 8px; }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
          gap: 8px;
        }
        .summary-row {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          min-height: 56px;
          padding: 10px 12px; box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          cursor: pointer; text-align: left;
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
        .summary-title { font-size: 14px; font-weight: 500; line-height: 20px; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .summary-sub { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 1px; }
        .summary-right { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .summary-chevron { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
        .kelvin-dot { width: 16px; height: 16px; border-radius: 50%; }
        .inline-slot { display: block; }
        .inline-slot:empty { display: none; }
        .empty-note {
          padding: 14px;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .hub-action-btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 10px 14px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
        }
        .hub-action-btn ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
      </style>
      <div class="hub-wrap">
        <div>
          <div class="sec-label">${escapeHtml(translate("section.detected", lang))}</div>
          <div class="toggle-grid">${togglesHtml}</div>
        </div>
        ${activeCatalog.length > 1 ? `<div class="chip-strip" role="tablist">${chipsHtml}</div>` : ""}
        <div class="panel-stack">${panelHtml}</div>
      </div>
    `;

    // Mount inline native HA `entities` card when viewing a simple companion integration tab
    if (inlineSpec) {
      const slot = this.shadowRoot.querySelector('[data-inline-entities-slot="1"]');
      if (slot) {
        const cfg = buildEntitiesCardConfig(hass, inlineSpec.entities, {
          scopePrefix: inlineSpec.scopePrefix,
          title: translate(`tab.${this._activeTab}`, lang),
        });
        if (cfg) {
          this._inlineCardHandles.push(mountNativeEntitiesCard(slot, hass, cfg));
        }
      }
    }

    // Bind native <ha-switch> opt-in / opt-out toggles
    this.shadowRoot.querySelectorAll("ha-switch[data-opt-domain]").forEach((sw) => {
      sw.addEventListener("change", () => {
        const domain = sw.getAttribute("data-opt-domain");
        if (!domain) return;
        triggerHaptic("selection");
        setIntegrationUiOverride(domain, Boolean(sw.checked), hass);
      });
    });

    // Bind integration filter-chip tabs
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

    // Bind clickable Dynamic Areas scope rows -> open unified native settings popup
    this.shadowRoot.querySelectorAll("[data-hub-scope-key]").forEach((rowEl) => {
      const openRow = () => {
        const key = rowEl.getAttribute("data-hub-scope-key");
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

    // Bind clickable Dynamic Lighting profile rows -> open unified native profile popup
    this.shadowRoot.querySelectorAll("[data-hub-dl-id]").forEach((rowEl) => {
      const openRow = () => {
        const devId = rowEl.getAttribute("data-hub-dl-id");
        const profile = eco.dynamicLighting.profiles.find((p) => p.deviceId === devId);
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
              resetButton: profile.resetOverridesButton,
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

    this._bindCommonActions(eco.dynamicLighting.profiles, lang, null);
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

  _renderHubTabPanel(eco, domain, lang, inlineSpec = null) {
    const hass = this._hass;
    const haLinkBtn = `
      <button type="button" class="hub-action-btn" data-open-domain="${escapeHtml(domain)}">
        <ha-ripple></ha-ripple>
        <ha-icon icon="mdi:home-assistant"></ha-icon>
        <span>${escapeHtml(translate("action.open_ha", lang))}</span>
      </button>
    `;

    if (domain === "dynamic_areas" && eco.dynamicAreas.enabled) {
      const scopesWithConfig = eco.dynamicAreas.allScopes.filter(
        (s) => s.configEntities.length > 0
      );
      const houseScopes = scopesWithConfig.filter((s) => s.scopeType === "house");
      const zoneScopes = scopesWithConfig.filter((s) => s.scopeType === "zone");
      const areaScopes = scopesWithConfig.filter((s) => s.scopeType === "area");

      const renderScopeRow = (scope) => {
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
          <div class="summary-row" role="button" tabindex="0" data-hub-scope-key="${escapeHtml(scope.scopeKey)}">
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
      };

      const renderGroup = (labelKey, list) =>
        list.length > 0
          ? `
            <div class="group-block">
              <div class="sec-label">${escapeHtml(translate(labelKey, lang))}</div>
              <div class="summary-grid">${list.map(renderScopeRow).join("")}</div>
            </div>
          `
          : "";

      return (
        renderGroup("scope.house", houseScopes) +
        renderGroup("scope.zone", zoneScopes) +
        renderGroup("scope.area", areaScopes) +
        haLinkBtn
      );
    }

    if (domain === "dynamic_lighting" && eco.dynamicLighting.enabled) {
      const profileRows = eco.dynamicLighting.profiles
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
            <div class="summary-row" role="button" tabindex="0" data-hub-dl-id="${escapeHtml(profile.deviceId)}">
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

      return `<div class="summary-grid">${profileRows}</div>${haLinkBtn}`;
    }

    if (inlineSpec) {
      const hasEntities = inlineSpec.entities.some((eid) => Boolean(hass.states?.[eid]));
      return `
        ${
          hasEntities
            ? '<div class="inline-slot" data-inline-entities-slot="1"></div>'
            : `<div class="empty-note">${escapeHtml(translate("empty.no_controls", lang))}</div>`
        }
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
    description: "Unified admin-gated settings hub, room lights header, zones bar, and Dynamic Lighting status strip.",
  });
}
