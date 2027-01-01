/**
 * MJ Home Badges Card
 * Native-matched configurable Home header chip strip supporting 19 registry-driven built-in
 * chips (ambient overview, live activity, and contextual alerts) plus YAML `extra_badges`,
 * synchronized live per device with Customize Home -> Header chips (`right_now_customizer.js`).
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
  getSoundIndicatorCss,
  renderSoundIndicatorHtml,
} from "./shared/card_styles.js";
import {
  EDIT_MODE_EVENT_NAME,
  TOUCH_EDGE_SWIPE_GUARD_PX,
  animateEditModeTransition,
  attachChipStripEditor,
  canUndoEditSession,
  captureEditElementsRects,
  commitEditMode,
  getActiveEditScope,
  getBentoEditorCss,
  getChipEditTriggerCss,
  getShowStandbyPreviews,
  hideFloatingEditDock,
  isTouchInViewportEdgeZone,
  mergeVisibleOrderPreservingUnlisted,
  renderChipEditControlsHtml,
  renderChipEditOverlaysHtml,
  scheduleFloatingEditDockPrewarm,
  syncFloatingEditDock,
  toggleEditModeScope,
  toggleShowStandbyPreviews,
  translateEditor,
  undoLastEditStep,
} from "./shared/bento_editor.js";
import {
  BENTO_PREFS_EVENT_NAME,
  applyPreferredItemOrder,
  installRightNowCustomizerHashListener,
  openAddItemsDialog,
  readBentoPrefs,
  registerRightNowCustomizerContext,
  resetBentoPrefs,
  resolveEffectiveHomeBadgesPrefs,
  writeBentoPrefs,
} from "./shared/right_now_customizer.js";
import {
  CARD_PREFS_EVENT_NAME,
  PREFS_SYNC_EVENT_NAME,
  ensureDashboardPrefsSynced,
  isPrefsSyncedToUser,
  readEffectiveCardPref,
  togglePrefsSyncScope,
} from "./shared/dashboard_prefs_sync.js";
import {
  buildCustomEntityKey,
  evaluateCustomEntityActive,
  extractCustomEntityId,
  formatCustomEntityState,
  isCustomEntityKey,
  normalizeCustomEntityList,
  resolveCustomEntityAction,
  resolveCustomEntityDefaults,
  resolveCustomEntityIcon,
} from "./shared/custom_entities.js";
import {
  escapeHtml,
  getDeviceHierarchy,
  isRotatableFanIcon,
  navigateToDashboardPath,
  openMoreInfo,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  resolveEntityDisplayName,
  showHassToast,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";
import {
  ensureCalendarEventsCached,
  formatCalendarEventWhen,
  resolveCalendarAgenda,
} from "../strategy/helpers/calendar.js";
import { isTvAudioPassthrough } from "../strategy/helpers/media_activity.js";
import { evaluateSystemAttentionSnapshot } from "../strategy/helpers/system_health.js";
import {
  ensureTodoItemsCached,
  resolveTodoPreview,
  resolveVisibleTodoEntitiesForUser,
} from "../strategy/helpers/todo.js";
import { resolveVehiclePlugAndChargeState } from "../strategy/helpers/vehicles.js";
import {
  collectHomeRelevantWeatherAlerts,
  ensureWeatherForecastsCached,
  resolveWeatherConditionIcon,
  resolveWeatherTileForecast,
} from "../strategy/helpers/weather.js";

const ACTIVE_APPLIANCE_STATES = new Set([
  "on",
  "cleaning",
  "mowing",
  "returning",
  "running",
  "active",
]);

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Home header chips",
    "card.description":
      "Native-matched configurable Home header chip strip for presence, weather, live activity, alerts, and ambient context.",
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
    "badge.rain": "Rain & warnings",
    "badge.energy_price": "Electricity price",
    "badge.indoor_climate": "Indoor climate",
    "badge.sun": "Sun",
    "badge.lights": "Lights",
    "badge.security": "Security & access",
    "badge.media": "Media",
    "badge.calendar": "Calendar",
    "badge.todo": "To-do list",
    "badge.vehicles": "Vehicles",
    "badge.covers": "Blinds",
    "badge.heating": "Heating",
    "badge.cameras": "Cameras",
    "badge.appliances": "Active appliances",
    "badge.system": "System health",
    "chip.rain_now": "Rain now",
    "chip.snow_now": "Snow now",
    "chip.rain_from": "Rain {time}",
    "chip.snow_from": "Snow {time}",
    "chip.weather_warning": "{count} warning",
    "chip.weather_warnings": "{count} warnings",
    "chip.lights_on": "{count} on",
    "chip.lights_off": "All off",
    "chip.security_secure": "All secure",
    "chip.security_open": "{count} open",
    "chip.security_unlocked": "{count} unlocked",
    "chip.security_alert": "{count} alert",
    "chip.security_alerts": "{count} alerts",
    "chip.media_playing_multi": "{count} playing",
    "chip.calendar_empty": "Calendar",
    "chip.todo_one": "1 task",
    "chip.todo_many": "{count} tasks",
    "chip.todo_clear": "All clear",
    "chip.heating_active": "{count} heating",
    "chip.covers_open": "{count} open",
    "chip.covers_closed": "All closed",
    "chip.cameras_live": "{online}/{total} live",
    "chip.cameras_activity": "Camera activity",
    "chip.appliances_running": "{count} running",
    "chip.appliance_cleaning": "Cleaning",
    "chip.appliance_mowing": "Mowing",
    "chip.appliance_running": "Running",
    "chip.vehicle_charging": "{level}% · Charging",
    "chip.vehicle_unlocked": "{name} unlocked",
    "chip.vehicle_climate": "{name} climate",
    "chip.system_issue_one": "1 issue",
    "chip.system_issue_many": "{count} issues",
    "chip.system_low_battery": "{count} low battery",
    "chip.system_updates": "{count} updates",
    "chip.system_offline": "{count} offline",
  },
  da: {
    "card.name": "MJ Forside top-chips",
    "card.description":
      "Konfigurerbar top-chip-række i native stil til personer, vejr, aktivitet, varsler og hurtig hus-status.",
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
    "badge.rain": "Regn & varsler",
    "badge.energy_price": "Elpris",
    "badge.indoor_climate": "Indeklima",
    "badge.sun": "Sol",
    "badge.lights": "Lys",
    "badge.security": "Sikkerhed & adgang",
    "badge.media": "Medier",
    "badge.calendar": "Kalender",
    "badge.todo": "Opgaveliste",
    "badge.vehicles": "Biler",
    "badge.covers": "Gardiner",
    "badge.heating": "Varme",
    "badge.cameras": "Kameraer",
    "badge.appliances": "Aktive apparater",
    "badge.system": "Systemstatus",
    "chip.rain_now": "Regn nu",
    "chip.snow_now": "Sne nu",
    "chip.rain_from": "Regn {time}",
    "chip.snow_from": "Sne {time}",
    "chip.weather_warning": "{count} varsel",
    "chip.weather_warnings": "{count} varsler",
    "chip.lights_on": "{count} tændt",
    "chip.lights_off": "Alt slukket",
    "chip.security_secure": "Alt sikret",
    "chip.security_open": "{count} åben",
    "chip.security_unlocked": "{count} ulåst",
    "chip.security_alert": "{count} advarsel",
    "chip.security_alerts": "{count} advarsler",
    "chip.media_playing_multi": "{count} spiller",
    "chip.calendar_empty": "Kalender",
    "chip.todo_one": "1 opgave",
    "chip.todo_many": "{count} opgaver",
    "chip.todo_clear": "Ingen opgaver",
    "chip.heating_active": "{count} varmer",
    "chip.covers_open": "{count} åbne",
    "chip.covers_closed": "Alle lukket",
    "chip.cameras_live": "{online}/{total} live",
    "chip.cameras_activity": "Kameraaktivitet",
    "chip.appliances_running": "{count} kører",
    "chip.appliance_cleaning": "Støvsuger",
    "chip.appliance_mowing": "Klipper",
    "chip.appliance_running": "Kører",
    "chip.vehicle_charging": "{level}% · Lader",
    "chip.vehicle_unlocked": "{name} ulåst",
    "chip.vehicle_climate": "{name} klima",
    "chip.system_issue_one": "1 punkt",
    "chip.system_issue_many": "{count} punkter",
    "chip.system_low_battery": "{count} lavt batteri",
    "chip.system_updates": "{count} opdateringer",
    "chip.system_offline": "{count} offline",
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
  teal: "var(--teal-color, #26a69a)",
  indigo: "var(--indigo-color, #5c6bc0)",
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
  indigo: "rgba(63, 81, 181, 0.18)",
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

function translate(key, language = "en", params = {}) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  let template = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [paramKey, paramValue] of Object.entries(params)) {
    template = template.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return template;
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

function truncateText(value, maxLen = 22) {
  const clean = String(value || "").trim();
  if (clean.length <= maxLen) {
    return clean;
  }
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

class MjHomeBadgesCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    // Keep mounted inside <hui-badge> while hidden so Edit Mode and preference-sync
    // listeners stay connected and can immediately reveal the header chips strip again.
    this.connectedWhileHidden = true;
    this._hass = null;
    this._lastSignature = "";
    this._throttleTimer = null;
    this._holdTimerId = null;
    this._unavailableExpiryTimerId = null;
    this._unavailableExpiryTargetAt = 0;
    this._pendingUnavailableExpiryMs = 0;
    this._isEditGestureActive = false;
    this._hasPendingRender = false;
    this._wasEditMode = false;
    this._wasHiddenEmpty = false;
    this._wasSiblingEditRelevant = false;
    this._editControllerCleanup = null;
    this._onAppForeground = () => {
      if (!document.hidden && this.isConnected && this._hass) {
        this._render(false);
      }
    };
    this._onBentoPrefsChanged = () => {
      if (this.isConnected && this._hass) {
        this._lastSignature = "";
        this._render(true);
      }
    };
    this._onEditModeChanged = () => {
      if (!this.isConnected || !this._hass) {
        return;
      }
      const scope = getActiveEditScope();
      const nextEditMode = scope === "home_chips";
      const isSiblingRelevant =
        this._wasSiblingEditRelevant ||
        ((scope === "home_right_now" || this._wasHiddenEmpty) && this.hidden);
      if (!nextEditMode && !this._wasEditMode && !isSiblingRelevant) {
        return;
      }
      this._render(false);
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
    window.addEventListener("focus", this._onAppForeground);
    document.addEventListener("visibilitychange", this._onAppForeground);
    window.addEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(PREFS_SYNC_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    if (this._config?.use_device_prefs === true) {
      scheduleFloatingEditDockPrewarm(this);
    }
    if (this._hass) {
      this._render(true);
    }
  }

  disconnectedCallback() {
    window.removeEventListener("focus", this._onAppForeground);
    document.removeEventListener("visibilitychange", this._onAppForeground);
    window.removeEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.removeEventListener(PREFS_SYNC_EVENT_NAME, this._onBentoPrefsChanged);
    window.removeEventListener(CARD_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.removeEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    if (this._editControllerCleanup) {
      this._editControllerCleanup();
      this._editControllerCleanup = null;
    }
    if (this._wasEditMode) {
      this._wasEditMode = false;
      hideFloatingEditDock("home_chips");
    }
    this._teardownEditViewportObserver();
    this._isEditGestureActive = false;
    this._hasPendingRender = false;
    if (this._throttleTimer !== null) {
      window.clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._unavailableExpiryTimerId !== null) {
      window.clearTimeout(this._unavailableExpiryTimerId);
      this._unavailableExpiryTimerId = null;
    }
    this._unavailableExpiryTargetAt = 0;
  }

  _syncUnavailableExpiryTimer(soonestExpiryMs) {
    if (!soonestExpiryMs || soonestExpiryMs <= 0) {
      if (this._unavailableExpiryTimerId !== null) {
        window.clearTimeout(this._unavailableExpiryTimerId);
        this._unavailableExpiryTimerId = null;
      }
      this._unavailableExpiryTargetAt = 0;
      return;
    }
    if (
      this._unavailableExpiryTimerId !== null &&
      this._unavailableExpiryTargetAt === soonestExpiryMs
    ) {
      return;
    }
    if (this._unavailableExpiryTimerId !== null) {
      window.clearTimeout(this._unavailableExpiryTimerId);
      this._unavailableExpiryTimerId = null;
    }
    this._unavailableExpiryTargetAt = soonestExpiryMs;
    const delayMs = Math.min(2147483000, Math.max(250, soonestExpiryMs - Date.now() + 150));
    this._unavailableExpiryTimerId = window.setTimeout(() => {
      this._unavailableExpiryTimerId = null;
      this._unavailableExpiryTargetAt = 0;
      if (this.isConnected && this._hass) {
        this._render(false);
      }
    }, delayMs);
  }

  _teardownEditViewportObserver() {
    if (this._editViewportObserver) {
      this._editViewportObserver.disconnect();
      this._editViewportObserver = null;
    }
    this._observedViewportEl = null;
    this.removeAttribute?.("data-editing");
    this.style?.removeProperty?.("--mj-badges-viewport-width");
  }

  _findBadgesViewportContainer() {
    if (typeof window === "undefined") {
      return null;
    }
    let cursor = this.parentElement || this.getRootNode?.()?.host || null;
    let fallback = null;
    let steps = 0;
    while (cursor && steps < 12) {
      steps += 1;
      const tag = String(cursor.tagName || "").toUpperCase();
      const rectWidth =
        typeof cursor.getBoundingClientRect === "function"
          ? cursor.getBoundingClientRect().width
          : 0;
      const isScrollOrViewHost =
        tag === "HUI-VIEW-BADGES" ||
        tag === "HUI-VIEW-HEADER" ||
        tag === "HUI-SECTIONS-VIEW" ||
        tag === "HA-PANEL-LOVELACE";
      let isHorizontalScrollEl = false;
      try {
        const overflowX = window.getComputedStyle?.(cursor)?.overflowX || "";
        isHorizontalScrollEl = overflowX === "auto" || overflowX === "scroll";
      } catch {
        // Ignore computed style errors in lightweight DOMs.
      }
      if (rectWidth > 0 && rectWidth <= (window.innerWidth || 9999) + 2) {
        if (isHorizontalScrollEl || isScrollOrViewHost) {
          return cursor;
        }
        if (!fallback) {
          fallback = cursor;
        }
      }
      cursor = cursor.parentElement || cursor.getRootNode?.()?.host || null;
    }
    return fallback;
  }

  _syncEditViewportWidth(isEditMode) {
    if (!isEditMode) {
      this._teardownEditViewportObserver();
      return;
    }
    this.setAttribute?.("data-editing", "true");
    const targetEl = this._findBadgesViewportContainer();
    const applyWidth = () => {
      if (typeof window === "undefined") {
        return;
      }
      let availableWidth = 0;
      if (targetEl && typeof targetEl.getBoundingClientRect === "function") {
        const rect = targetEl.getBoundingClientRect();
        let padX = 0;
        try {
          const cs = window.getComputedStyle?.(targetEl);
          padX = (parseFloat(cs?.paddingLeft || "0") || 0) + (parseFloat(cs?.paddingRight || "0") || 0);
        } catch {
          padX = 0;
        }
        availableWidth = Math.floor(rect.width - padX);
      }
      if (!availableWidth || availableWidth <= 0) {
        availableWidth = Math.max(280, (window.innerWidth || 360) - 32);
      }
      this.style?.setProperty?.("--mj-badges-viewport-width", `${availableWidth}px`);
    };
    applyWidth();

    if (typeof ResizeObserver === "function" && targetEl && this._observedViewportEl !== targetEl) {
      if (this._editViewportObserver) {
        this._editViewportObserver.disconnect();
      }
      this._observedViewportEl = targetEl;
      this._editViewportObserver = new ResizeObserver(() => applyWidth());
      this._editViewportObserver.observe(targetEl);
    }
  }

  set hass(hass) {
    const isFirst = !this._hass && Boolean(hass);
    this._hass = hass;
    if (hass && this._config?.use_device_prefs === true) {
      void ensureDashboardPrefsSynced(hass);
    }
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
    } else if (actionSpec.type === "service" && actionSpec.serviceDomain && actionSpec.serviceName && this._hass) {
      void safeCallService(this._hass, actionSpec.serviceDomain, actionSpec.serviceName, {
        entity_id: actionSpec.entityId,
      });
      if (actionSpec.toastMessage) {
        showHassToast(this, actionSpec.toastMessage);
      }
    }
  }

  _primeAsyncCaches(orderedEntries) {
    const hass = this._hass;
    if (!this.isConnected || !hass || typeof hass.callWS !== "function") {
      return;
    }
    const triggerRefresh = () => {
      if (this.isConnected && this._hass) {
        this._lastSignature = "";
        this._render(false);
      }
    };
    for (const entry of orderedEntries) {
      if (entry.id === "rain" && entry.entity) {
        ensureWeatherForecastsCached(hass, entry.entity, { onUpdate: triggerRefresh });
      } else if (entry.id === "calendar" && Array.isArray(entry.entities) && entry.entities.length > 0) {
        ensureCalendarEventsCached(hass, entry.entities, { lookaheadDays: 2, onUpdate: triggerRefresh });
      } else if (entry.id === "todo" && Array.isArray(entry.entities) && entry.entities.length > 0) {
        const hiddenLists = readEffectiveCardPref("todo_hidden_lists", []);
        const visibleTodoIds = resolveVisibleTodoEntitiesForUser(hass, entry.entities, {
          todoOptions: entry.todo_options,
          hiddenListIds: hiddenLists,
        });
        if (visibleTodoIds.length > 0) {
          ensureTodoItemsCached(hass, visibleTodoIds, { onUpdate: triggerRefresh });
        }
      }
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
          pulseDot: isTriggered ? "red" : "",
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

    if (entry.id === "rain") {
      const alerts = collectHomeRelevantWeatherAlerts(hass, {
        home_weather_entity: entry.home_weather_entity || entry.entity || null,
        locations: entry.locations || [],
        home_alert_min_level: entry.min_level || "yellow",
        excluded_entities: entry.excluded_entities || [],
        excluded_labels: entry.excluded_labels || [],
        vehicle_label: entry.vehicle_label || "vehicle",
      });
      if (alerts.warnings.length > 0) {
        const count = alerts.warnings.length;
        const tone =
          alerts.highestLevel === "red"
            ? "red"
            : alerts.highestLevel === "orange"
              ? "orange"
              : "amber";
        const label =
          count === 1
            ? truncateText(
                alerts.warnings[0]?.event ||
                  alerts.warnings[0]?.headline ||
                  translate("chip.weather_warning", language, { count }),
                20
              )
            : translate("chip.weather_warnings", language, { count });
        return [
          {
            key: `rain:warning:${alerts.highestLevel}:${count}`,
            isTwoLine: false,
            label,
            icon: "mdi:weather-lightning-rainy",
            tone,
            pulseDot: tone,
            tapAction: entry.tap_action || { type: "navigate", navigationPath: "#weather" },
            holdAction: entry.hold_action || { type: "navigate", navigationPath: "weather" },
          },
        ];
      }

      const weatherId = entry.entity;
      if (!weatherId || !hass.states?.[weatherId]) {
        return [];
      }
      const forecast = resolveWeatherTileForecast(hass, weatherId);
      const rain = forecast?.rainSummary;
      if (!rain || (!rain.isRainingNow && !rain.isRainSoon)) {
        return [];
      }
      const label = rain.isRainingNow
        ? translate(rain.isSnow ? "chip.snow_now" : "chip.rain_now", language)
        : translate(rain.isSnow ? "chip.snow_from" : "chip.rain_from", language, {
            time: rain.startsAtTime || "",
          }).trim();
      return [
        {
          key: `rain:${rain.isRainingNow ? "now" : "soon"}:${rain.startsAtTime || ""}`,
          isTwoLine: false,
          label,
          icon: rain.isSnow ? "mdi:weather-snowy" : "mdi:weather-rainy",
          tone: "blue",
          pulseDot: rain.isRainingNow ? "blue" : "",
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#weather" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "weather" },
        },
      ];
    }

    if (entry.id === "lights") {
      const entityIds = Array.isArray(entry.entities) ? entry.entities : [];
      if (entityIds.length === 0) {
        return [];
      }
      let onCount = 0;
      for (const lightId of entityIds) {
        if (hass.states?.[lightId]?.state === "on") {
          onCount += 1;
        }
      }
      if (onCount === 0) {
        return [];
      }
      return [
        {
          key: `lights:${onCount}`,
          isTwoLine: false,
          label: translate("chip.lights_on", language, { count: onCount }),
          icon: "mdi:lightbulb-on",
          tone: "amber",
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#active-lights" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "lights" },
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

    if (entry.id === "security") {
      const alerts = (entry.alerts || []).filter((id) => hass.states?.[id]?.state === "on");
      const unlocked = (entry.locks || []).filter((id) =>
        ["unlocked", "open", "jammed"].includes(String(hass.states?.[id]?.state || "").toLowerCase())
      );
      const openDoors = [
        ...(entry.doors_windows || []),
        ...(entry.extra_entities || []),
      ].filter((id) => ["on", "open"].includes(String(hass.states?.[id]?.state || "").toLowerCase()));
      let label = translate("chip.security_secure", language);
      let tone = "green";
      let icon = "mdi:shield-check-outline";
      let pulseDot = "";
      if (alerts.length > 0) {
        label = translate(
          alerts.length === 1 ? "chip.security_alert" : "chip.security_alerts",
          language,
          { count: alerts.length }
        );
        tone = "red";
        icon = "mdi:shield-alert-outline";
        pulseDot = "red";
      } else if (unlocked.length > 0) {
        label = translate("chip.security_unlocked", language, { count: unlocked.length });
        tone = "orange";
        icon = "mdi:lock-open-variant-outline";
      } else if (openDoors.length > 0) {
        label = translate("chip.security_open", language, { count: openDoors.length });
        tone = "amber";
        icon = "mdi:door-open";
      }
      return [
        {
          key: `security:${alerts.length}:${unlocked.length}:${openDoors.length}`,
          isTwoLine: false,
          label,
          icon,
          tone,
          pulseDot,
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "security" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "security" },
        },
      ];
    }

    if (entry.id === "calendar") {
      const calendarIds = Array.isArray(entry.entities) ? entry.entities : [];
      if (calendarIds.length === 0) {
        return [];
      }
      const agenda = resolveCalendarAgenda(hass, calendarIds, { lookaheadDays: 2, maxEvents: 1 });
      const primary = agenda?.events?.[0] || null;
      if (!primary) {
        return [];
      }
      const when = formatCalendarEventWhen(primary, Date.now(), language, { compact: true });
      const summary = truncateText(primary.summary || "", 16);
      return [
        {
          key: `calendar:${when}:${summary}`,
          isTwoLine: false,
          label: [when, summary].filter(Boolean).join(" · "),
          icon: "mdi:calendar-clock",
          tone: "purple",
          pulseDot: primary.isOngoing ? "purple" : "",
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#calendar" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "calendar" },
        },
      ];
    }

    if (entry.id === "todo") {
      const hiddenLists = readEffectiveCardPref("todo_hidden_lists", []);
      const todoIds = resolveVisibleTodoEntitiesForUser(
        hass,
        Array.isArray(entry.entities) ? entry.entities : [],
        {
          todoOptions: entry.todo_options,
          hiddenListIds: hiddenLists,
        }
      );
      if (todoIds.length === 0) {
        return [];
      }
      const preview = resolveTodoPreview(hass, todoIds, { maxItems: 3 });
      const count = Number(preview?.totalActiveCount || 0);
      if (count === 0) {
        return [];
      }
      const label = translate(count === 1 ? "chip.todo_one" : "chip.todo_many", language, { count });
      return [
        {
          key: `todo:${count}`,
          isTwoLine: false,
          label,
          icon: "mdi:checkbox-marked-outline",
          tone: "primary",
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "todo" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "#todo" },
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

    if (entry.id === "media") {
      const mediaIds = Array.isArray(entry.entities) ? entry.entities : [];
      const activePlayers = [];
      for (const entityId of mediaIds) {
        const st = hass.states?.[entityId];
        if (!st || st.state !== "playing") {
          continue;
        }
        const player = {
          entityId,
          state: st.state,
          title: String(st.attributes?.media_title || "").trim(),
          appName: String(st.attributes?.app_name || "").trim(),
          source: String(st.attributes?.source || "").trim(),
          name: resolveEntityDisplayName(hass, entityId, ""),
        };
        if (isTvAudioPassthrough(player)) {
          continue;
        }
        activePlayers.push(player);
      }
      if (activePlayers.length === 0) {
        return [];
      }
      const first = activePlayers[0];
      const label =
        activePlayers.length > 1
          ? translate("chip.media_playing_multi", language, { count: activePlayers.length })
          : truncateText(first.title || first.appName || first.name, 20);
      return [
        {
          key: `media:${activePlayers.length}:${label}`,
          isTwoLine: false,
          label,
          icon: "mdi:music",
          tone: "green",
          showSoundBars: true,
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#active-media" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "media" },
        },
      ];
    }

    if (entry.id === "heating") {
      const climateIds = Array.isArray(entry.entities) ? entry.entities : [];
      let heatingCount = 0;
      for (const climateId of climateIds) {
        const st = hass.states?.[climateId];
        if (!st) continue;
        const action = String(st.attributes?.hvac_action || "").toLowerCase();
        if (action === "heating") {
          heatingCount += 1;
        }
      }
      if (heatingCount === 0) {
        return [];
      }
      return [
        {
          key: `heating:${heatingCount}`,
          isTwoLine: false,
          label: translate("chip.heating_active", language, { count: heatingCount }),
          icon: "mdi:fire",
          tone: "red",
          tapAction: { type: "navigate", navigationPath: "climate" },
        },
      ];
    }

    if (entry.id === "covers") {
      const coverIds = Array.isArray(entry.entities) ? entry.entities : [];
      if (coverIds.length === 0) {
        return [];
      }
      let openCount = 0;
      for (const coverId of coverIds) {
        const st = hass.states?.[coverId];
        if (!st) continue;
        const s = String(st.state || "").toLowerCase();
        if (s === "open" || s === "opening") {
          openCount += 1;
        }
      }
      if (openCount === 0) {
        return [];
      }
      return [
        {
          key: `covers:${openCount}`,
          isTwoLine: false,
          label: translate("chip.covers_open", language, { count: openCount }),
          icon: "mdi:blinds-open",
          tone: "blue",
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#covers" },
        },
      ];
    }

    if (entry.id === "cameras") {
      const cameraIds = Array.isArray(entry.entities) ? entry.entities : [];
      if (cameraIds.length === 0) {
        return [];
      }
      let onlineCount = 0;
      for (const cameraId of cameraIds) {
        const s = String(hass.states?.[cameraId]?.state || "").toLowerCase();
        if (s && s !== "unavailable" && s !== "unknown" && s !== "off") {
          onlineCount += 1;
        }
      }
      const hasActivity = (entry.detection_entities || []).some(
        (sensorId) => hass.states?.[sensorId]?.state === "on"
      );
      return [
        {
          key: `cameras:${onlineCount}/${cameraIds.length}:${hasActivity ? 1 : 0}`,
          isTwoLine: false,
          label: hasActivity
            ? translate("chip.cameras_activity", language)
            : translate("chip.cameras_live", language, {
                online: onlineCount,
                total: cameraIds.length,
              }),
          icon: "mdi:cctv",
          tone: hasActivity ? "amber" : onlineCount > 0 ? "indigo" : "neutral",
          pulseDot: hasActivity ? "amber" : "",
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#cameras" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "security" },
        },
      ];
    }

    if (entry.id === "appliances") {
      const entityIds = Array.isArray(entry.entities) ? entry.entities : [];
      const active = [];
      for (const entityId of entityIds) {
        const st = hass.states?.[entityId];
        if (!st) continue;
        const s = String(st.state || "").toLowerCase();
        if (ACTIVE_APPLIANCE_STATES.has(s)) {
          active.push({ entityId, state: s, domain: entityId.split(".")[0] });
        }
      }
      if (active.length === 0) {
        return [];
      }
      const first = active[0];
      const firstName = truncateText(resolveEntityDisplayName(hass, first.entityId, ""), 16);
      const icon =
        first.domain === "vacuum"
          ? "mdi:robot-vacuum"
          : first.domain === "lawn_mower"
            ? "mdi:robot-mower"
            : first.domain === "humidifier"
              ? resolveEntityCustomIcon(hass, first.entityId, "mdi:air-humidifier")
              : resolveEntityCustomIcon(hass, first.entityId, "mdi:fan");
      const label =
        active.length > 1
          ? translate("chip.appliances_running", language, { count: active.length })
          : firstName ||
            translate(
              first.state === "cleaning"
                ? "chip.appliance_cleaning"
                : first.state === "mowing"
                  ? "chip.appliance_mowing"
                  : "chip.appliance_running",
              language
            );
      return [
        {
          key: `appliances:${active.length}:${first.entityId}`,
          isTwoLine: false,
          label,
          icon,
          tone: "teal",
          spinIcon: first.domain === "fan" && isRotatableFanIcon(icon),
          tapAction: { type: "more-info", entityId: first.entityId },
        },
      ];
    }

    if (entry.id === "vehicles") {
      const vehicles = Array.isArray(entry.vehicles) ? entry.vehicles : [];
      if (vehicles.length === 0) {
        return [];
      }
      // Prioritize unlocked -> charging -> climate on -> first vehicle battery %.
      let chosen = null;
      let chosenMeta = null;
      for (const v of vehicles) {
        const plugCharge = resolveVehiclePlugAndChargeState(hass, {
          plugEntityId: v.plug,
          chargingEntityId: v.charging,
        });
        const lockState = v.lock ? String(hass.states?.[v.lock]?.state || "").toLowerCase() : "";
        const isUnlocked = ["unlocked", "open", "jammed"].includes(lockState);
        const climateState = v.climate ? String(hass.states?.[v.climate]?.state || "").toLowerCase() : "";
        const isClimateOn = climateState && !["off", "unavailable", "unknown"].includes(climateState);
        const rawBatt = v.battery ? Number(hass.states?.[v.battery]?.state) : NaN;
        const batteryPct = Number.isFinite(rawBatt) ? Math.round(rawBatt) : null;
        const priority = isUnlocked ? 4 : plugCharge.isCharging ? 3 : isClimateOn ? 2 : 1;
        if (!chosenMeta || priority > chosenMeta.priority) {
          chosen = v;
          chosenMeta = { priority, isUnlocked, isCharging: plugCharge.isCharging, isClimateOn, batteryPct };
        }
      }
      if (!chosen || !chosenMeta) {
        return [];
      }
      let label = chosen.name;
      let tone = "blue";
      let icon = chosen.icon || "mdi:car-electric-outline";
      if (chosenMeta.isUnlocked) {
        label = translate("chip.vehicle_unlocked", language, { name: truncateText(chosen.name, 12) });
        tone = "orange";
        icon = "mdi:car-door-lock-open";
      } else if (chosenMeta.isCharging && chosenMeta.batteryPct !== null) {
        label = translate("chip.vehicle_charging", language, { level: chosenMeta.batteryPct });
        tone = "green";
        icon = "mdi:battery-charging-medium";
      } else if (chosenMeta.isClimateOn) {
        label = translate("chip.vehicle_climate", language, { name: truncateText(chosen.name, 12) });
        tone = "blue";
        icon = "mdi:car-defrost-front";
      } else if (chosenMeta.batteryPct !== null) {
        label = `${chosenMeta.batteryPct}%`;
        tone = chosenMeta.batteryPct <= 25 ? "orange" : "blue";
      }
      return [
        {
          key: `vehicles:${chosen.slug}:${label}`,
          isTwoLine: false,
          label,
          icon,
          tone,
          tapAction: {
            type: "navigate",
            navigationPath:
              entry.use_popups !== false ? `#vehicle-${chosen.slug}` : `vehicle_${chosen.slug}`,
          },
          holdAction: { type: "navigate", navigationPath: "vehicles" },
        },
      ];
    }

    if (entry.id === "system") {
      const snapshot = evaluateSystemAttentionSnapshot(hass, entry);
      if (
        snapshot.soonestUnavailableExpiryMs > 0 &&
        (this._pendingUnavailableExpiryMs === 0 ||
          snapshot.soonestUnavailableExpiryMs < this._pendingUnavailableExpiryMs)
      ) {
        this._pendingUnavailableExpiryMs = snapshot.soonestUnavailableExpiryMs;
      }
      const lowBatteryCount = snapshot.lowBatteryCount;
      const updatesCount = snapshot.pendingUpdatesCount;
      const offlineCount = snapshot.unavailableCount;

      const totalIssues = lowBatteryCount + updatesCount + offlineCount;
      if (totalIssues === 0) {
        return [];
      }
      let label = translate(
        totalIssues === 1 ? "chip.system_issue_one" : "chip.system_issue_many",
        language,
        { count: totalIssues }
      );
      let tone = "amber";
      let icon = "mdi:alert-circle-outline";
      if (lowBatteryCount > 0 && updatesCount === 0 && offlineCount === 0) {
        label = translate("chip.system_low_battery", language, { count: lowBatteryCount });
        tone = "red";
        icon = "mdi:battery-alert-variant-outline";
      } else if (updatesCount > 0 && lowBatteryCount === 0 && offlineCount === 0) {
        label = translate("chip.system_updates", language, { count: updatesCount });
        tone = "primary";
        icon = "mdi:update";
      } else if (offlineCount > 0 && lowBatteryCount === 0 && updatesCount === 0) {
        label = translate("chip.system_offline", language, { count: offlineCount });
        tone = "orange";
        icon = "mdi:lan-disconnect";
      } else if (lowBatteryCount > 0) {
        tone = "red";
      }
      return [
        {
          key: `system:${lowBatteryCount}:${updatesCount}:${offlineCount}`,
          isTwoLine: false,
          label,
          icon,
          tone,
          tapAction: entry.tap_action || { type: "navigate", navigationPath: "#system-attention" },
          holdAction: entry.hold_action || { type: "navigate", navigationPath: "system" },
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
    if (this._isEditGestureActive) {
      this._hasPendingRender = true;
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const catalogEntries = Array.isArray(this._config.badge_entries)
      ? this._config.badge_entries
      : [];
    const yamlBadges = this._config.yaml_badges || {};
    const activeEditScope =
      this._config.use_device_prefs === true ? getActiveEditScope() : null;
    const isEditMode = activeEditScope === "home_chips";
    const isSiblingHomeEditMode = activeEditScope === "home_right_now";
    const canEditChips = this._config.use_device_prefs === true;

    if (this._config.use_device_prefs === true) {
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

    const customBadgeEntries = (prefs.customEntities || []).map((record) => ({
      id: buildCustomEntityKey(record.entity_id),
      isCustomEntity: true,
      customRecord: record,
      entity: record.entity_id,
      color: record.color || "primary",
      icon: record.icon || "",
      label: record.name || "",
    }));

    const orderedEntries = applyPreferredItemOrder(
      [
        ...catalogEntries.filter((entry) => entry?.id && !prefs.hiddenIds.has(entry.id)),
        ...customBadgeEntries,
      ],
      prefs.order,
      (entry) => entry.id
    );
    const hiddenChipCount = catalogEntries.filter(
      (entry) => entry?.id && prefs.hiddenIds.has(entry.id)
    ).length;

    this._primeAsyncCaches(orderedEntries);

    this._pendingUnavailableExpiryMs = 0;
    const shouldShowStandby = getShowStandbyPreviews();
    let standbyEligibleCount = 0;
    const chips = [];
    for (const entry of orderedEntries) {
      if (entry.isCustomEntity && entry.customRecord) {
        const record = entry.customRecord;
        const stateObj = this._hass?.states?.[record.entity_id];
        const defaults = resolveCustomEntityDefaults(this._hass, record.entity_id);
        const displayName = record.name || defaults.name || record.entity_id;
        const resolvedIcon = resolveCustomEntityIcon(this._hass, record.entity_id, record.icon);
        const isMissing = !stateObj;
        const isEntityActive = !isMissing && evaluateCustomEntityActive(this._hass, record);
        const stateText = formatCustomEntityState(this._hass, record.entity_id, language);
        const isHiddenByRule =
          isMissing ||
          (record.visibility === "when_active" && !isEntityActive) ||
          stateObj?.state === "unavailable" ||
          stateObj?.state === "unknown";

        if (isHiddenByRule) {
          if (isEditMode) {
            if (!isMissing) {
              standbyEligibleCount += 1;
              if (!shouldShowStandby) {
                continue;
              }
            }
            chips.push({
              key: `custom_edit:${record.entity_id}:${isMissing ? "missing" : "standby"}`,
              editKey: entry.id,
              editLabel: displayName,
              isCustomEntity: true,
              isTwoLine: true,
              topLabel: displayName,
              label: stateText,
              icon: isMissing ? "mdi:alert-circle-outline" : resolvedIcon,
              tone: isMissing ? "orange" : record.color || "primary",
              isStandbyPreview: true,
            });
          }
          continue;
        }

        const resolvedAction = resolveCustomEntityAction(this._hass, record);
        let tapAction = { type: "more-info", entityId: record.entity_id };
        let holdAction = null;
        if (resolvedAction.kind === "toggle" || resolvedAction.kind === "run") {
          tapAction = {
            type: "service",
            serviceDomain: resolvedAction.serviceDomain,
            serviceName: resolvedAction.serviceName,
            entityId: record.entity_id,
            toastMessage:
              resolvedAction.kind === "run"
                ? `${displayName}`
                : "",
          };
          holdAction = { type: "more-info", entityId: record.entity_id };
        }

        chips.push({
          key: `custom:${record.entity_id}:${stateText}:${isEntityActive ? 1 : 0}`,
          editKey: entry.id,
          editLabel: displayName,
          isCustomEntity: true,
          isTwoLine: true,
          topLabel: displayName,
          label: stateText,
          icon: resolvedIcon,
          tone: record.color || "primary",
          spinIcon: isEntityActive && isRotatableFanIcon(resolvedIcon),
          tapAction,
          holdAction,
          isStandbyPreview: false,
        });
        continue;
      }

      if (isEditMode) {
        if (entry.id === "persons") {
          const personChips = this._resolveEntryChips(entry, language);
          const count = personChips.length;
          if (count === 0) {
            standbyEligibleCount += 1;
            if (!shouldShowStandby) {
              continue;
            }
          }
          const baseLabel = entry.label || translate("badge.persons", language);
          chips.push({
            key: `edit:persons:${count}`,
            editKey: "persons",
            editLabel: baseLabel,
            isTwoLine: false,
            label: count > 0 ? `${baseLabel} (${count})` : baseLabel,
            icon: entry.icon || "mdi:account-group-outline",
            tone: "green",
            isStandbyPreview: count === 0,
          });
          continue;
        }
        const liveChips = this._resolveEntryChips(entry, language);
        if (liveChips.length > 0) {
          chips.push({
            ...liveChips[0],
            editKey: entry.id,
            editLabel: entry.label || translate(`badge.${entry.id}`, language),
            isStandbyPreview: false,
          });
        } else {
          standbyEligibleCount += 1;
          if (shouldShowStandby) {
            const fallbackLabel = entry.label || translate(`badge.${entry.id}`, language);
            chips.push({
              key: `standby:${entry.id}`,
              editKey: entry.id,
              editLabel: fallbackLabel,
              isTwoLine: false,
              label: fallbackLabel,
              icon: entry.icon || "mdi:tag-outline",
              tone: entry.color || "neutral",
              isStandbyPreview: true,
            });
          }
        }
      } else {
        const normalChips = this._resolveEntryChips(entry, language);
        normalChips.forEach((chip, chipIdx) => {
          chips.push({
            ...chip,
            editKey:
              entry.id === "persons"
                ? chip.key
                : chipIdx === 0
                  ? entry.id
                  : `${entry.id}:${chipIdx}`,
          });
        });
      }
    }

    this._syncUnavailableExpiryTimer(this._pendingUnavailableExpiryMs);

    const enabledEntryCount = orderedEntries.length;
    const allChipsExplicitlyHidden = prefs.hasDeviceOverrides && enabledEntryCount === 0;
    const shouldHideEmptyStrip =
      !isEditMode &&
      chips.length === 0 &&
      (!canEditChips || (allChipsExplicitlyHidden && !isSiblingHomeEditMode));
    const shouldShowEmptyAddPill =
      canEditChips &&
      chips.length === 0 &&
      (isEditMode ||
        isSiblingHomeEditMode ||
        !prefs.hasDeviceOverrides ||
        enabledEntryCount === 0);

    const sig = `${language}|${isEditMode ? 1 : 0}|${isSiblingHomeEditMode ? 1 : 0}|${canEditChips ? 1 : 0}|${enabledEntryCount}|${shouldHideEmptyStrip ? 1 : 0}|${shouldShowEmptyAddPill ? 1 : 0}|${canUndoEditSession() ? 1 : 0}|${isPrefsSyncedToUser() ? 1 : 0}|${prefs.hasDeviceOverrides ? 1 : 0}|${shouldShowStandby ? 1 : 0}|${standbyEligibleCount}|${hiddenChipCount}|${chips
      .map(
        (c) =>
          `${c.key}:${c.editKey || ""}:${c.isStandbyPreview ? 1 : 0}:${c.topLabel || ""}:${c.label}:${c.icon}:${c.tone}:${c.pictureUrl || ""}:${c.pulseDot || ""}:${c.showSoundBars ? 1 : 0}:${c.spinIcon ? 1 : 0}`
      )
      .join(",")}`;
    if (!force && sig === this._lastSignature) {
      return;
    }
    this._lastSignature = sig;

    if (this._editControllerCleanup) {
      this._editControllerCleanup();
      this._editControllerCleanup = null;
    }

    if (shouldHideEmptyStrip) {
      if (this._wasEditMode) {
        hideFloatingEditDock("home_chips");
      }
      this._wasEditMode = false;
      this._wasHiddenEmpty = true;
      this._wasSiblingEditRelevant = allChipsExplicitlyHidden;
      this._setHiddenState(true);
      const existingRoot = this.shadowRoot.getElementById("mj-badges-root");
      if (existingRoot) {
        existingRoot.innerHTML = "";
      } else {
        this.shadowRoot.innerHTML = "";
      }
      return;
    }

    const wasEditMode = this._wasEditMode;
    const didEditModeChange = isEditMode !== wasEditMode;
    const editChipKeysSig = chips.map((chip) => chip.editKey || chip.key).join(",");
    const didEditChipsMutate =
      isEditMode && wasEditMode && editChipKeysSig !== this._lastEditChipKeysSig;
    const existingStripEl = this.shadowRoot.querySelector(".home-badges-strip");
    const preEditRects =
      (didEditModeChange || didEditChipsMutate) && existingStripEl
        ? captureEditElementsRects(existingStripEl, ".home-chip, .mj-chip-edit-trigger")
        : null;
    this._wasEditMode = isEditMode;
    this._lastEditChipKeysSig = editChipKeysSig;
    this._wasHiddenEmpty = false;
    this._wasSiblingEditRelevant = allChipsExplicitlyHidden;

    this._setHiddenState(false);
    this._syncEditViewportWidth(isEditMode);
    const styleMarkup = `
      <style>
        :host {
          display: block;
          max-width: 100%;
          ${getMotionTokensCss()}
        }
        :host([data-editing="true"]) {
          width: var(--mj-badges-viewport-width, calc(100vw - 32px));
          max-width: var(--mj-badges-viewport-width, calc(100vw - 32px));
          box-sizing: border-box;
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getSoundIndicatorCss()}
        @keyframes mjChipDotPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.25); opacity: 0.65; }
        }
        .home-badges-strip {
          position: relative;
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
          font-size: 0;
          line-height: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          --mdc-icon-size: 18px;
        }
        .chip-avatar ha-icon {
          --ha-icon-display: block;
          display: block;
          width: var(--mdc-icon-size, 18px);
          height: var(--mdc-icon-size, 18px);
          font-size: 0;
          line-height: 0;
          transform-origin: center center;
        }
        .chip-avatar ha-icon.is-spinning {
          animation: mjSpin 3.6s linear infinite;
        }
        .chip-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .chip-icon {
          --ha-icon-display: block;
          display: block;
          flex-shrink: 0;
          width: var(--mdc-icon-size, 18px);
          height: var(--mdc-icon-size, 18px);
          font-size: 0;
          line-height: 0;
          transform-origin: center center;
          --mdc-icon-size: 18px;
        }
        .chip-icon.is-spinning {
          animation: mjSpin 3.6s linear infinite;
        }
        .chip-pulse-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
          animation: mjChipDotPulse 2.4s ease-in-out infinite;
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
        @media (prefers-reduced-motion: reduce) {
          .chip-icon.is-spinning,
          .chip-avatar ha-icon.is-spinning,
          .chip-pulse-dot {
            animation: none !important;
          }
        }
        ${getReducedMotionCss()}
        .home-badges-strip.is-editing-strip {
          width: 100%;
          max-width: 100%;
          flex-wrap: wrap !important;
        }
        .mj-empty-chips-pill {
          position: relative;
          overflow: hidden;
          box-sizing: border-box;
          appearance: none;
          height: 36px;
          padding: 0 13px 0 10px;
          border-radius: 999px;
          border: 1px dashed
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.32)));
          background: transparent;
          color: var(--secondary-text-color);
          opacity: 0.78;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          --mdc-icon-size: 17px;
          transition: opacity 150ms ease, border-color 150ms ease, background-color 150ms ease, color 150ms ease, transform 95ms ease;
        }
        ${getNativeRippleSurfaceCss(".mj-empty-chips-pill", { hoverOpacity: "0.06", pressedOpacity: "0.14", includePosition: false })}
        .mj-empty-chips-pill:hover,
        .mj-empty-chips-pill:focus-visible {
          opacity: 1;
          color: var(--primary-text-color);
          border-style: solid;
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
        }
        .mj-empty-chips-pill:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .mj-empty-chips-pill:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        ${getChipEditTriggerCss()}
        ${getBentoEditorCss({ chipSelector: ".home-chip" })}
      </style>
    `;

    const bodyMarkup = `
      <div class="home-badges-strip ${isEditMode ? "is-editing-strip" : ""}" role="list">
        ${chips
          .map((chip, idx) => {
            const fgColor = TONE_COLORS[chip.tone] || TONE_COLORS.neutral;
            const bgColor = TONE_BGS[chip.tone] || TONE_BGS.neutral;
            let leadingHtml = "";
            if (chip.isTwoLine) {
              leadingHtml = `<span class="chip-avatar" style="color: ${fgColor}; background: ${bgColor};">${
                chip.pictureUrl
                  ? `<img src="${escapeHtml(chip.pictureUrl)}" alt="" loading="lazy" />`
                  : `<ha-icon class="${chip.spinIcon ? "is-spinning" : ""}" icon="${escapeHtml(chip.icon)}"></ha-icon>`
              }</span>`;
            } else if (chip.showSoundBars) {
              leadingHtml = `<span style="color: ${fgColor}; display: inline-flex; align-items: center;">${renderSoundIndicatorHtml({ className: "mj-sound-bars" })}</span>`;
            } else {
              leadingHtml = `<ha-icon class="chip-icon ${chip.spinIcon ? "is-spinning" : ""}" icon="${escapeHtml(chip.icon)}" style="color: ${fgColor};"></ha-icon>`;
            }
            const labelHtml = chip.isTwoLine
              ? `<span class="chip-text-stack"><span class="chip-top-label">${escapeHtml(chip.topLabel)}</span><span class="chip-main-label">${escapeHtml(chip.label)}</span></span>`
              : `<span class="chip-main-label">${escapeHtml(chip.label)}</span>`;
            const pulseDotHtml =
              !isEditMode && chip.pulseDot
                ? `<span class="chip-pulse-dot" style="background: ${TONE_COLORS[chip.pulseDot] || fgColor};"></span>`
                : "";
            const standbyTagHtml =
              isEditMode && chip.isStandbyPreview
                ? `<span class="mj-edit-standby-tag">${escapeHtml(translateEditor("tile.when_active", language))}</span>`
                : "";
            const editOverlays = isEditMode
              ? renderChipEditOverlaysHtml({
                  key: chip.editKey || chip.key,
                  label: chip.editLabel || chip.label,
                  isCustomEntity: Boolean(chip.isCustomEntity),
                  language,
                })
              : null;
            const ariaLabel = chip.isTwoLine ? `${chip.topLabel}: ${chip.label}` : chip.label;
            if (isEditMode) {
              return `
                <div
                  class="home-chip ${chip.isTwoLine ? "is-two-line" : ""} is-editing ${chip.isStandbyPreview ? "is-standby-preview" : ""}"
                  data-chip-index="${idx}"
                  data-edit-key="${escapeHtml(chip.editKey || chip.key)}"
                  role="listitem"
                  tabindex="0"
                  aria-label="${escapeHtml(ariaLabel)}"
                >
                  ${editOverlays.dragGripHtml}
                  ${leadingHtml}
                  ${labelHtml}
                  ${standbyTagHtml}
                  ${editOverlays.editButtonHtml || ""}
                  ${editOverlays.removeButtonHtml}
                </div>
              `;
            }
            return `
              <button
                type="button"
                class="home-chip ${chip.isTwoLine ? "is-two-line" : ""}"
                data-chip-index="${idx}"
                data-edit-key="${escapeHtml(chip.editKey || chip.key)}"
                role="listitem"
                aria-label="${escapeHtml(ariaLabel)}"
              >
                <ha-ripple></ha-ripple>
                ${leadingHtml}
                ${labelHtml}
                ${pulseDotHtml}
              </button>
            `;
          })
          .join("")}
        ${
          shouldShowEmptyAddPill
            ? `
              <button
                type="button"
                class="mj-empty-chips-pill"
                id="mj-empty-add-chips-btn"
                aria-label="${escapeHtml(translateEditor("toolbar.add_chips", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:plus"></ha-icon>
                <span>${escapeHtml(translateEditor("toolbar.add_chips", language))}</span>
              </button>
            `
            : canEditChips
              ? `
                <button
                  type="button"
                  class="mj-chip-edit-trigger ${isEditMode ? "is-active" : ""}"
                  id="mj-edit-home-chips-btn"
                  data-edit-key="__edit_trigger__"
                  title="${escapeHtml(translateEditor("toolbar.edit_chips", language))}"
                  aria-label="${escapeHtml(translateEditor("toolbar.edit_chips", language))}"
                  aria-pressed="${isEditMode ? "true" : "false"}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>
              `
              : ""
        }
      </div>
    `;

    renderWithPersistentStyle(this.shadowRoot, "mj-badges-root", styleMarkup, bodyMarkup);

    const nextStripEl = this.shadowRoot.querySelector(".home-badges-strip");
    if ((didEditModeChange || didEditChipsMutate) && preEditRects && nextStripEl) {
      animateEditModeTransition(nextStripEl, ".home-chip, .mj-chip-edit-trigger", preEditRects, {
        isEnteringEdit: isEditMode,
      });
    }

    const openBadgesAddDialog = (editCustomEntityId = "") => {
      openAddItemsDialog({
        mode: "badges",
        hass: this._hass,
        language,
        yamlBadges,
        editCustomEntityId,
        availableBadges: catalogEntries.map((entry) => ({
          id: entry.id,
          icon: entry.icon,
          color: entry.color,
          label: entry.label || translate(`badge.${entry.id}`, language),
        })),
      });
    };

    this.shadowRoot.getElementById("mj-empty-add-chips-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      if (isEditMode) {
        openBadgesAddDialog();
        return;
      }
      toggleEditModeScope("home_chips");
      if (getActiveEditScope() === "home_chips" && enabledEntryCount === 0) {
        openBadgesAddDialog();
      }
    });

    this.shadowRoot.getElementById("mj-edit-home-chips-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      toggleEditModeScope("home_chips");
    });

    if (isEditMode) {
      const stripElement = this.shadowRoot.querySelector(".home-badges-strip");
      const hiddenKeysList = Array.from(prefs.hiddenIds);
      this._editControllerCleanup = attachChipStripEditor({
        shadowRoot: this.shadowRoot,
        stripElement,
        chipSelector: ".home-chip.is-editing",
        onGestureStateChange: (isActive) => {
          this._isEditGestureActive = isActive;
          if (!isActive && this._hasPendingRender) {
            this._hasPendingRender = false;
            this._render(false);
          }
        },
        onHide: (hideKey) => {
          const current = readBentoPrefs();
          if (isCustomEntityKey(hideKey)) {
            const targetEntityId = extractCustomEntityId(hideKey);
            const nextCustom = normalizeCustomEntityList(current.home_badges_custom_entities).filter(
              (rec) => rec.entity_id !== targetEntityId
            );
            const nextPrefs = { ...current, home_badges_custom_entities: nextCustom };
            if (Array.isArray(current.home_badges_order)) {
              nextPrefs.home_badges_order = current.home_badges_order.filter((k) => k !== hideKey);
            }
            writeBentoPrefs(nextPrefs);
            return;
          }
          const nextHidden = new Set(prefs.hiddenIds);
          nextHidden.add(hideKey);
          writeBentoPrefs({ ...current, home_badges_hidden: Array.from(nextHidden) });
        },
        onEditCustom: (editKey) => {
          const entityId = extractCustomEntityId(editKey);
          if (entityId) {
            openBadgesAddDialog(entityId);
          }
        },
        onReorderCommit: (nextVisibleOrder) => {
          const baseOrder =
            prefs.order.length > 0
              ? prefs.order
              : orderedEntries.map((entry) => entry.id);
          const mergedOrder = mergeVisibleOrderPreservingUnlisted(
            baseOrder,
            nextVisibleOrder,
            hiddenKeysList
          );
          writeBentoPrefs({
            ...readBentoPrefs(),
            home_badges_order: mergedOrder,
          });
        },
      });
      const toolbarHtml = renderChipEditControlsHtml({
        language,
        hiddenCount: hiddenChipCount,
        allowCustomEntities: true,
        showStandbyPreviews: shouldShowStandby,
        standbyCount: standbyEligibleCount,
        hasOverrides: prefs.hasDeviceOverrides,
        canUndo: canUndoEditSession(),
        isSyncedToUser: isPrefsSyncedToUser(),
      });
      syncFloatingEditDock({
        scope: "home_chips",
        hostElement: this,
        toolbarHtml,
        callbacks: {
          onOpenAdd: openBadgesAddDialog,
          onToggleStandby: () => {
            toggleShowStandbyPreviews();
          },
          onToggleSyncScope: () => {
            togglePrefsSyncScope(this._hass);
          },
          onUndo: () => {
            undoLastEditStep();
          },
          onReset: () => {
            resetBentoPrefs("badges");
          },
          onDone: () => {
            commitEditMode();
          },
        },
      });
      return;
    }

    if (wasEditMode) {
      hideFloatingEditDock("home_chips");
    }

    this.shadowRoot.querySelectorAll("[data-chip-index]").forEach((btnEl) => {
      const idx = Number(btnEl.getAttribute("data-chip-index"));
      const chip = chips[idx];
      if (!chip) return;
      let holdTriggered = false;
      let edgeSwipeIgnored = false;
      let startX = 0;
      let startY = 0;
      const cancelHold = () => {
        if (this._holdTimerId !== null) {
          window.clearTimeout(this._holdTimerId);
          this._holdTimerId = null;
        }
      };
      btnEl.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return;
        if (
          ev.pointerType === "touch" &&
          isTouchInViewportEdgeZone(
            ev.clientX,
            window.innerWidth || 0,
            TOUCH_EDGE_SWIPE_GUARD_PX
          )
        ) {
          edgeSwipeIgnored = true;
          cancelHold();
          return;
        }
        edgeSwipeIgnored = false;
        if (!chip.holdAction) return;
        holdTriggered = false;
        startX = ev.clientX;
        startY = ev.clientY;
        cancelHold();
        this._holdTimerId = window.setTimeout(() => {
          this._holdTimerId = null;
          holdTriggered = true;
          this._runChipAction(chip.holdAction);
        }, 520);
      });
      btnEl.addEventListener("pointermove", (ev) => {
        if (this._holdTimerId === null) return;
        if (Math.abs(ev.clientX - startX) > 10 || Math.abs(ev.clientY - startY) > 10) {
          cancelHold();
        }
      });
      btnEl.addEventListener("pointerup", cancelHold);
      btnEl.addEventListener("pointercancel", cancelHold);
      btnEl.addEventListener("pointerleave", cancelHold);
      btnEl.addEventListener("click", (ev) => {
        if (edgeSwipeIgnored) {
          edgeSwipeIgnored = false;
          ev.preventDefault();
          ev.stopPropagation();
          return;
        }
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
