/**
 * MJ Home Badges Card
 * Native-matched ambient header chip strip for the Home view supporting both YAML defaults
 * (`options.home.badges`) and live per-device customization inside the Customize Home dialog
 * ("Header chips" tab, persisted in localStorage via right_now_customizer.js).
 *
 * Zero personal data, 100% generic registry-driven, Light/Dark theme safe, full EN/DA i18n,
 * and strict prefers-reduced-motion compliance.
 */

import {
  getCardEnterCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  BENTO_PREFS_EVENT_NAME,
  applyPreferredItemOrder,
  installRightNowCustomizerHashListener,
  registerRightNowCustomizerContext,
  resolveEffectiveHomeBadgesPrefs,
} from "./shared/right_now_customizer.js";
import {
  escapeHtml,
  navigateToDashboardPath,
  openMoreInfo,
  resolveCardLanguage as resolveLanguage,
  resolveEntityDisplayName,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import { resolveWeatherConditionIcon } from "../strategy/helpers/weather.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Home header chips",
    "card.description": "Native-matched configurable Home header chip strip for presence, weather, alarm, house mode, and optional ambient context.",
    "editor.use_device_prefs": "Allow per-device customization",
    "state.home": "Home",
    "state.not_home": "Away",
    "alarm.disarmed": "Disarmed",
    "alarm.armed_home": "Armed home",
    "alarm.armed_away": "Armed away",
    "alarm.armed_night": "Armed night",
    "alarm.armed_vacation": "Armed vacation",
    "alarm.arming": "Arming",
    "alarm.pending": "Pending",
    "alarm.triggered": "Triggered",
    "weather.clear-night": "Clear night",
    "weather.cloudy": "Cloudy",
    "weather.exceptional": "Exceptional",
    "weather.fog": "Fog",
    "weather.hail": "Hail",
    "weather.lightning": "Lightning",
    "weather.lightning-rainy": "Thunderstorm",
    "weather.partlycloudy": "Partly cloudy",
    "weather.pouring": "Heavy rain",
    "weather.rainy": "Rainy",
    "weather.snowy": "Snowy",
    "weather.snowy-rainy": "Sleet",
    "weather.sunny": "Sunny",
    "weather.windy": "Windy",
    "weather.windy-variant": "Windy & cloudy",
    "badge.persons": "Persons",
    "badge.weather": "Weather",
    "badge.alarm": "Alarm",
    "badge.house_mode": "House mode",
    "badge.energy_price": "Electricity price",
    "badge.indoor_climate": "Indoor climate",
    "badge.sun": "Sun",
  },
  da: {
    "card.name": "MJ Forside top-chips",
    "card.description": "Konfigurerbar top-chip-række i native stil til personer, vejr, alarm, hus-tilstand og valgfrie status-chips.",
    "editor.use_device_prefs": "Tillad tilpasning pr. enhed",
    "state.home": "Hjemme",
    "state.not_home": "Ude",
    "alarm.disarmed": "Frakoblet",
    "alarm.armed_home": "Tilsluttet hjemme",
    "alarm.armed_away": "Tilsluttet ude",
    "alarm.armed_night": "Tilsluttet nat",
    "alarm.armed_vacation": "Tilsluttet ferie",
    "alarm.arming": "Tilslutter",
    "alarm.pending": "Afventer",
    "alarm.triggered": "Udløst",
    "weather.clear-night": "Klar nat",
    "weather.cloudy": "Overskyet",
    "weather.exceptional": "Usædvanligt",
    "weather.fog": "Tåge",
    "weather.hail": "Hagl",
    "weather.lightning": "Lyn",
    "weather.lightning-rainy": "Tordenvejr",
    "weather.partlycloudy": "Delvist skyet",
    "weather.pouring": "Skybrud",
    "weather.rainy": "Regn",
    "weather.snowy": "Sne",
    "weather.snowy-rainy": "Slud",
    "weather.sunny": "Solskin",
    "weather.windy": "Blæsende",
    "weather.windy-variant": "Blæsende & skyet",
    "badge.persons": "Personer",
    "badge.weather": "Vejr",
    "badge.alarm": "Alarm",
    "badge.house_mode": "Hus-tilstand",
    "badge.energy_price": "Elpris",
    "badge.indoor_climate": "Indeklima",
    "badge.sun": "Sol",
  },
};

const TONE_COLORS = {
  neutral: "var(--secondary-text-color)",
  primary: "var(--primary-color, #03a9f4)",
  green: "var(--success-color, #4caf50)",
  blue: "var(--info-color, #03a9f4)",
  purple: "var(--purple-color, #ab47bc)",
  amber: "var(--state-light-active-color, #ffc107)",
  orange: "var(--warning-color, #ff9800)",
  red: "var(--error-color, #f44336)",
  teal: "#26a69a",
};

const TONE_BGS = {
  neutral: "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12)",
  primary: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",
  green: "rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",
  blue: "rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",
  purple: "rgba(var(--rgb-purple-color, 171, 71, 188), 0.16)",
  amber: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",
  orange: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",
  red: "rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",
  teal: "rgba(38, 166, 154, 0.18)",
};

function resolveEntityCustomIcon(hass, entityId, fallbackIcon) {
  const stateIcon = String(hass?.states?.[entityId]?.attributes?.icon || "").trim();
  if (stateIcon) {
    return stateIcon;
  }
  const registryIcon = String(hass?.entities?.[entityId]?.icon || "").trim();
  if (registryIcon) {
    return registryIcon;
  }
  return fallbackIcon;
}

function translate(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

function formatShortClock(isoString) {
  if (!isoString) {
    return "";
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
}

class MjHomeBadgesCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastSignature = "";
    this._throttleTimer = null;
    this._holdTimerId = null;
    this._onBentoPrefsChanged = () => {
      if (this.isConnected && this._hass) {
        this._lastSignature = "";
        this._render(true);
      }
    };
  }

  static getConfigForm() {
    return {
      schema: [{ name: "use_device_prefs", selector: { boolean: {} } }],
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
      type: "custom:mj-home-badges-card",
      use_device_prefs: true,
      badge_entries: [],
    };
  }

  getCardSize() {
    return 1;
  }

  getGridOptions() {
    return {
      columns: "full",
      rows: "auto",
      min_columns: 6,
    };
  }

  setConfig(config) {
    this._config = {
      use_device_prefs: true,
      yaml_badges: {},
      badge_entries: [],
      ...(config || {}),
    };
    this._lastSignature = "";
    if (this._hass) {
      this._render(true);
    }
  }

  connectedCallback() {
    triggerCardMountFade(this);
    installRightNowCustomizerHashListener();
    window.addEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    if (this._hass) {
      this._render(true);
    }
  }

  disconnectedCallback() {
    window.removeEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    if (this._throttleTimer !== null) {
      window.clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
  }

  set hass(hass) {
    const isFirst = !this._hass && Boolean(hass);
    this._hass = hass;
    if (!this._config) {
      return;
    }
    if (isFirst || !this._lastSignature) {
      this._render(true);
      return;
    }
    if (!this.isConnected) {
      return;
    }
    if (this._throttleTimer !== null) {
      return;
    }
    this._throttleTimer = window.setTimeout(() => {
      this._throttleTimer = null;
      if (this.isConnected) {
        this._render(false);
      }
    }, 250);
  }

  _setHiddenState(nextHidden) {
    const wasHidden = this.hidden === true;
    this.hidden = nextHidden;
    this.style.display = nextHidden ? "none" : "block";
    if (wasHidden !== nextHidden && typeof this.dispatchEvent === "function") {
      const detail = { value: !nextHidden };
      this.dispatchEvent(
        new CustomEvent("badge-visibility-changed", {
          bubbles: true,
          composed: true,
          detail,
        })
      );
      this.dispatchEvent(
        new CustomEvent("card-visibility-changed", {
          bubbles: true,
          composed: true,
          detail,
        })
      );
    }
  }

  _runChipAction(actionSpec) {
    if (!actionSpec) {
      return;
    }
    triggerHaptic("selection");
    if (actionSpec.type === "more-info" && actionSpec.entityId) {
      openMoreInfo(this, actionSpec.entityId);
    } else if (actionSpec.type === "navigate" && actionSpec.navigationPath) {
      navigateToDashboardPath(actionSpec.navigationPath);
    }
  }

  _resolveEntryChips(entry, language) {
    const hass = this._hass;
    if (!hass || !entry?.id) {
      return [];
    }

    if (entry.id === "persons") {
      const personIds = Array.isArray(entry.entities) ? entry.entities : [];
      const chips = [];
      for (const personId of personIds) {
        const st = hass.states?.[personId];
        if (!st || st.state === "unavailable" || st.state === "unknown") {
          continue;
        }
        const rawState = String(st.state || "");
        const lowerState = rawState.toLowerCase();
        const isHome = lowerState === "home";
        const stateText =
          lowerState === "home"
            ? translate("state.home", language)
            : lowerState === "not_home"
              ? translate("state.not_home", language)
              : rawState;
        const nameText = resolveEntityDisplayName(hass, personId, "") || personId;
        const pictureUrl = String(
          st.attributes?.entity_picture_local || st.attributes?.entity_picture || ""
        ).trim();
        const personIcon = resolveEntityCustomIcon(
          hass,
          personId,
          isHome ? "mdi:account" : "mdi:account-outline"
        );
        chips.push({
          key: `person:${personId}`,
          isTwoLine: true,
          topLabel: nameText,
          label: stateText,
          pictureUrl,
          icon: personIcon,
          tone: isHome ? "green" : "neutral",
          tapAction: { type: "more-info", entityId: personId },
        });
      }
      return chips;
    }

    if (entry.id === "weather") {
      const weatherId = entry.entity;
      const st = weatherId ? hass.states?.[weatherId] : null;
      if (!st || st.state === "unavailable" || st.state === "unknown") {
        return [];
      }
      const cond = String(st.state || "").toLowerCase();
      const condKey = `weather.${cond}`;
      const condLabel = translate(condKey, language);
      const displayCond =
        condLabel !== condKey
          ? condLabel
          : cond.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
      const tempVal = st.attributes?.temperature;
      const tempUnit = st.attributes?.temperature_unit || "°C";
      const tempText =
        tempVal != null && !Number.isNaN(Number(tempVal))
          ? `${Number(tempVal).toFixed(1)} ${tempUnit}`
          : "";
      const text = [displayCond, tempText].filter(Boolean).join(" · ");
      if (!text) return [];
      const tone = cond === "sunny" ? "amber" : cond === "clear-night" ? "purple" : "blue";
      return [
        {
          key: `weather:${weatherId}`,
          isTwoLine: false,
          label: text,
          icon: resolveWeatherConditionIcon(cond),
          tone,
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#weather" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "weather" },
        },
      ];
    }

    if (entry.id === "alarm") {
      const alarmId = entry.entity;
      const st = alarmId ? hass.states?.[alarmId] : null;
      if (!st || st.state === "unavailable" || st.state === "unknown") {
        return [];
      }
      const stateStr = String(st.state || "").toLowerCase();
      const alarmKey = `alarm.${stateStr}`;
      const translated = translate(alarmKey, language);
      const label =
        translated !== alarmKey
          ? translated
          : stateStr.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
      const isTriggered = stateStr === "triggered";
      const isArmed = stateStr.startsWith("armed_");
      const icon = isTriggered
        ? "mdi:shield-alert"
        : isArmed
          ? "mdi:shield-lock"
          : "mdi:shield-home-outline";
      const tone = isTriggered ? "red" : isArmed ? "green" : "neutral";
      return [
        {
          key: `alarm:${alarmId}`,
          isTwoLine: false,
          label,
          icon,
          tone,
          tapAction: { type: "more-info", entityId: alarmId },
          holdAction: { type: "navigate", navigationPath: "security" },
        },
      ];
    }

    if (entry.id === "house_mode") {
      const modeId = entry.entity;
      const st = modeId ? hass.states?.[modeId] : null;
      if (!st || st.state === "unavailable" || st.state === "unknown") {
        return [];
      }
      return [
        {
          key: `house_mode:${modeId}`,
          isTwoLine: false,
          label: String(st.state || ""),
          icon: resolveEntityCustomIcon(hass, modeId, "mdi:home-switch-outline"),
          tone: "purple",
          tapAction: entry.tap_action || { type: "more-info", entityId: modeId },
        },
      ];
    }

    if (entry.id === "energy_price") {
      const priceId = entry.entity;
      const st = priceId ? hass.states?.[priceId] : null;
      if (!st || Number.isNaN(Number(st.state))) {
        return [];
      }
      const unit = st.attributes?.unit_of_measurement || "";
      const text = unit ? `${Number(st.state).toFixed(2)} ${unit}` : Number(st.state).toFixed(2);
      const isCheapest =
        entry.in_cheapest_window_entity &&
        hass.states?.[entry.in_cheapest_window_entity]?.state === "on";
      const level = String(
        entry.price_level_entity ? hass.states?.[entry.price_level_entity]?.state || "" : ""
      ).toLowerCase();
      const tone =
        isCheapest || level === "low"
          ? "green"
          : level === "high"
            ? "red"
            : level === "extreme"
              ? "purple"
              : "amber";
      return [
        {
          key: `energy_price:${priceId}`,
          isTwoLine: false,
          label: text,
          icon: isCheapest ? "mdi:leaf" : "mdi:flash-outline",
          tone,
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#energy" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "energy" },
        },
      ];
    }

    if (entry.id === "indoor_climate") {
      const tempIds = Array.isArray(entry.temperature_entities) ? entry.temperature_entities : [];
      const humIds = Array.isArray(entry.humidity_entities) ? entry.humidity_entities : [];
      const climateIds = Array.isArray(entry.climate_entities) ? entry.climate_entities : [];
      const temps = [];
      for (const id of tempIds) {
        const val = Number(hass.states?.[id]?.state);
        if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
      }
      if (temps.length === 0) {
        for (const id of climateIds) {
          const val = Number(hass.states?.[id]?.attributes?.current_temperature);
          if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
        }
      }
      const hums = [];
      for (const id of humIds) {
        const val = Number(hass.states?.[id]?.state);
        if (Number.isFinite(val) && val >= 0 && val <= 100) hums.push(val);
      }
      if (temps.length === 0 && hums.length === 0) {
        return [];
      }
      const unit = hass.config?.unit_system?.temperature || "°C";
      const parts = [];
      if (temps.length > 0) {
        const avgT = temps.reduce((a, b) => a + b, 0) / temps.length;
        parts.push(`${avgT.toFixed(1)} ${unit}`);
      }
      if (hums.length > 0) {
        const avgH = Math.round(hums.reduce((a, b) => a + b, 0) / hums.length);
        parts.push(`${avgH}%`);
      }
      return [
        {
          key: "indoor_climate",
          isTwoLine: false,
          label: parts.join(" · "),
          icon: "mdi:home-thermometer-outline",
          tone: "teal",
          tapAction: { type: "navigate", navigationPath: "climate" },
        },
      ];
    }

    if (entry.id === "sun") {
      const sunId = entry.entity || "sun.sun";
      const st = hass.states?.[sunId];
      if (!st || st.state === "unavailable" || st.state === "unknown") {
        return [];
      }
      const isAbove = st.state === "above_horizon";
      const nextTime = formatShortClock(
        isAbove ? st.attributes?.next_setting : st.attributes?.next_rising
      );
      if (!nextTime) {
        return [];
      }
      return [
        {
          key: `sun:${sunId}`,
          isTwoLine: false,
          label: nextTime,
          icon: isAbove ? "mdi:weather-sunset-down" : "mdi:weather-sunset-up",
          tone: "orange",
          tapAction: { type: "more-info", entityId: sunId },
        },
      ];
    }

    // Extra user-defined custom entity badge.
    if (entry.entity && hass.states?.[entry.entity]) {
      const st = hass.states[entry.entity];
      if (st.state === "unavailable" || st.state === "unknown") {
        return [];
      }
      const unit = st.attributes?.unit_of_measurement || "";
      const stateLabel = unit ? `${st.state} ${unit}` : String(st.state || "");
      const customName = entry.name || "";
      return [
        {
          key: `extra:${entry.id}`,
          isTwoLine: Boolean(customName),
          topLabel: customName,
          label: stateLabel,
          icon: entry.icon || resolveEntityCustomIcon(hass, entry.entity, "mdi:tag-outline"),
          tone: entry.color || "primary",
          tapAction: entry.tap_action || { type: "more-info", entityId: entry.entity },
        },
      ];
    }

    return [];
  }

  _render(force = false) {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const catalogEntries = Array.isArray(this._config.badge_entries)
      ? this._config.badge_entries
      : [];
    const yamlBadges = this._config.yaml_badges || {};

    if (this._config.use_device_prefs === true && catalogEntries.length > 0) {
      registerRightNowCustomizerContext({
        hass: this._hass,
        language,
        yamlBadges,
        availableBadges: catalogEntries.map((entry) => ({
          id: entry.id,
          icon: entry.icon,
          color: entry.color,
          label: entry.label || translate(`badge.${entry.id}`, language),
        })),
      });
    }

    const prefs =
      this._config.use_device_prefs === true
        ? resolveEffectiveHomeBadgesPrefs(yamlBadges)
        : resolveEffectiveHomeBadgesPrefs(yamlBadges, {});

    const orderedEntries = applyPreferredItemOrder(
      catalogEntries.filter((entry) => entry?.id && !prefs.hiddenIds.has(entry.id)),
      prefs.order,
      (entry) => entry.id
    );

    const chips = [];
    for (const entry of orderedEntries) {
      chips.push(...this._resolveEntryChips(entry, language));
    }

    const sig = `${language}|${chips
      .map((c) => `${c.key}:${c.topLabel || ""}:${c.label}:${c.icon}:${c.tone}:${c.pictureUrl || ""}`)
      .join(",")}`;
    if (!force && sig === this._lastSignature) {
      return;
    }
    this._lastSignature = sig;

    if (chips.length === 0) {
      this._setHiddenState(true);
      this.shadowRoot.innerHTML = "";
      return;
    }

    this._setHiddenState(false);
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          max-width: 100%;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        .home-badges-strip {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          gap: 8px;
          padding: 0;
        }
        @media (min-width: 768px) {
          .home-badges-strip {
            flex-wrap: wrap;
          }
        }
        .home-chip {
          position: relative;
          overflow: hidden;
          box-sizing: border-box;
          appearance: none;
          height: 36px;
          padding: 0 13px 0 10px;
          border-radius: 999px;
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          transition: transform 95ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        .home-chip.is-two-line {
          padding: 0 13px 0 5px;
          gap: 8px;
        }
        ${getNativeRippleSurfaceCss(".home-chip", { hoverOpacity: "0.06", pressedOpacity: "0.14", includePosition: false })}
        .home-chip:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .home-chip:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .chip-avatar {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          --mdc-icon-size: 18px;
        }
        .chip-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .chip-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
        .chip-text-stack {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          line-height: 1.15;
          text-align: left;
          min-width: 0;
        }
        .chip-top-label {
          font-size: 10.5px;
          font-weight: 500;
          color: var(--secondary-text-color);
          line-height: 1.15;
        }
        .chip-main-label {
          font-size: 12.5px;
          font-weight: 500;
          color: var(--primary-text-color);
          line-height: 1.2;
          transform: translateY(0.5px);
          font-variant-numeric: tabular-nums;
        }
        .home-chip.is-two-line .chip-main-label {
          font-size: 12px;
          font-weight: 600;
          transform: none;
        }
        ${getReducedMotionCss()}
      </style>
      <div class="home-badges-strip" role="list">
        ${chips
          .map((chip, idx) => {
            const fgColor = TONE_COLORS[chip.tone] || TONE_COLORS.neutral;
            const bgColor = TONE_BGS[chip.tone] || TONE_BGS.neutral;
            const leadingHtml = chip.isTwoLine
              ? `<span class="chip-avatar" style="color: ${fgColor}; background: ${bgColor};">${
                  chip.pictureUrl
                    ? `<img src="${escapeHtml(chip.pictureUrl)}" alt="" loading="lazy" />`
                    : `<ha-icon icon="${escapeHtml(chip.icon)}"></ha-icon>`
                }</span>`
              : `<ha-icon class="chip-icon" icon="${escapeHtml(chip.icon)}" style="color: ${fgColor};"></ha-icon>`;
            const labelHtml = chip.isTwoLine
              ? `<span class="chip-text-stack"><span class="chip-top-label">${escapeHtml(chip.topLabel)}</span><span class="chip-main-label">${escapeHtml(chip.label)}</span></span>`
              : `<span class="chip-main-label">${escapeHtml(chip.label)}</span>`;
            const ariaLabel = chip.isTwoLine ? `${chip.topLabel}: ${chip.label}` : chip.label;
            return `
              <button
                type="button"
                class="home-chip ${chip.isTwoLine ? "is-two-line" : ""}"
                data-chip-index="${idx}"
                role="listitem"
                aria-label="${escapeHtml(ariaLabel)}"
              >
                <ha-ripple></ha-ripple>
                ${leadingHtml}
                ${labelHtml}
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    this.shadowRoot.querySelectorAll("[data-chip-index]").forEach((btnEl) => {
      const idx = Number(btnEl.getAttribute("data-chip-index"));
      const chip = chips[idx];
      if (!chip) return;
      let holdTriggered = false;
      const cancelHold = () => {
        if (this._holdTimerId !== null) {
          window.clearTimeout(this._holdTimerId);
          this._holdTimerId = null;
        }
      };
      btnEl.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0 || !chip.holdAction) return;
        holdTriggered = false;
        cancelHold();
        this._holdTimerId = window.setTimeout(() => {
          this._holdTimerId = null;
          holdTriggered = true;
          this._runChipAction(chip.holdAction);
        }, 520);
      });
      btnEl.addEventListener("pointerup", cancelHold);
      btnEl.addEventListener("pointercancel", cancelHold);
      btnEl.addEventListener("pointerleave", cancelHold);
      btnEl.addEventListener("click", (ev) => {
        if (holdTriggered) {
          ev.preventDefault();
          ev.stopPropagation();
          holdTriggered = false;
          return;
        }
        this._runChipAction(chip.tapAction);
      });
    });
  }
}

if (!customElements.get("mj-home-badges-card")) {
  customElements.define("mj-home-badges-card", MjHomeBadgesCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-home-badges-card")) {
  window.customCards.push({
    type: "mj-home-badges-card",
    name: "MJ Home header chips",
    description: "Native-matched configurable Home header chip strip.",
    preview: true,
  });
}

window.customBadges = window.customBadges || [];
if (!window.customBadges.some((badge) => badge.type === "mj-home-badges-card")) {
  window.customBadges.push({
    type: "mj-home-badges-card",
    name: "MJ Home header chips",
    description: "Native-matched configurable Home header chip strip.",
    preview: true,
  });
}
