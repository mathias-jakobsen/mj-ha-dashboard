/**
 * MJ Nav Tile Card
 * Native Home Assistant tile-matched navigation and summary card.
 * Shares the exact height, border, radius, 36px circular icon badge, and typography of native tile cards
 * so System shortcuts, health cards, and room Devices entries match the dashboard design language 1:1.
 */

import {
  getCardEnterCss,
  getChevronHoverCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
} from "./shared/card_styles.js";
import {
  balanceBentoGridSizes,
  getBentoWidgetsCss,
  normalizeBentoSize,
} from "./shared/bento_widgets.js";
import { renderBentoTileInnerHtml } from "./shared/bento_renderers.js";
import {
  EDIT_MODE_EVENT_NAME,
  animateEditModeTransition,
  attachBentoGridEditor,
  canUndoEditSession,
  captureEditElementsRects,
  commitEditMode,
  getActiveEditScope,
  getBentoEditorCss,
  hideFloatingEditDock,
  renderEditToolbarHtml,
  renderTileEditOverlaysHtml,
  scheduleFloatingEditDockPrewarm,
  syncFloatingEditDock,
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
  resolveEffectiveExplorePrefs,
  writeBentoPrefs,
} from "./shared/right_now_customizer.js";
import {
  CARD_PREFS_EVENT_NAME,
  PREFS_SYNC_EVENT_NAME,
  ensureDashboardPrefsSynced,
  isPrefsSyncedToUser,
  readEffectiveCardPref,
  readEffectiveNavbarRoutes,
  togglePrefsSyncScope,
} from "./shared/dashboard_prefs_sync.js";
import {
  ATTENTION_SEEN_EVENT_NAME,
  buildWeatherAlertFingerprint,
  createAttentionSourceId,
  disconnectAttentionSource,
  isAttentionSeen,
  markAttentionSeen,
  registerActiveAttention,
} from "../strategy/helpers/attention_seen.js";
import {
  ensureCalendarEventsCached,
  resolveCalendarAgenda,
} from "../strategy/helpers/calendar.js";
import {
  extractUpcomingPriceSlots,
  summarizeSparklineSlots,
} from "../strategy/helpers/energy.js";
import {
  buildSystemAttentionFingerprint,
  evaluateSystemAttentionSnapshot,
  isHassAdminUser,
} from "../strategy/helpers/system_health.js";
import {
  ensureTodoItemsCached,
  markTodoItemCompletedLocally,
  resolveTodoPreview,
  resolveVisibleTodoEntitiesForUser,
} from "../strategy/helpers/todo.js";
import { setBatteriesFilterHandoff } from "../strategy/helpers/storage.js";
import {
  collectHomeRelevantWeatherAlerts,
  discoverWeatherLocations,
  ensureWeatherForecastsCached,
  resolveWeatherTileForecast,
} from "../strategy/helpers/weather.js";
import {
  attachStripOverflowFade,
  escapeHtml,
  getDeviceHierarchy as getDeviceChain,
  navigateToDashboardPath,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  resolveEntityDisplayName,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Navigation tile",
    "card.description": "Native tile-style navigation and summary card with semantic icon badge and chevron.",
    "editor.title": "Title",
    "editor.subtitle": "Subtitle",
    "editor.icon": "Icon",
    "editor.color": "Accent color",
    "editor.color_neutral": "Neutral",
    "editor.color_primary": "Primary",
    "editor.color_green": "Green",
    "editor.color_yellow": "Yellow",
    "editor.color_amber": "Amber",
    "editor.color_orange": "Orange",
    "editor.color_red": "Red",
    "editor.color_blue": "Blue",
    "editor.color_purple": "Purple",
    "editor.color_teal": "Teal",
    "editor.navigation_path": "Navigation path",
    "editor.show_chevron": "Show navigation chevron",
    "live.all_healthy": "All systems healthy",
    "live.all_good": "All clear",
    "live.low_battery_one": "1 low battery",
    "live.low_battery_many": "{count} low batteries",
    "live.low_short": "{count} low",
    "live.updates_one": "1 update",
    "live.updates_many": "{count} updates",
    "live.updates_available": "{count} available",
    "live.unavailable_count": "{count} unavailable",
    "live.backup_ok": "Healthy",
    "live.backup_attention": "Attention needed",
    "pill.updates": "Updates",
    "pill.unavailable": "Unavailable",
    "pill.backup": "Backup",
    "pill.repairs": "Repairs",
    "explore.lights_on_one": "1 on",
    "explore.lights_on_many": "{count} on",
    "explore.lights_all_off": "All off",
    "explore.lights_turn_off": "All off",
    "explore.climate_avg": "{temp} °C average",
    "explore.climate_heating": "{count} heating",
    "explore.climate_stable": "Steady",
    "explore.security_secure": "All secure",
    "explore.security_open_one": "1 open",
    "explore.security_open_many": "{count} open",
    "explore.security_alert_one": "1 alert",
    "explore.security_alert_many": "{count} alerts",
    "explore.security_locked": "Locked",
    "explore.security_unlocked": "{count} unlocked",
    "explore.security_cameras": "{count} cameras",
    "explore.security_perimeter_clear": "Closed",
    "explore.calendar_now": "Now: {title}",
    "explore.calendar_empty": "No upcoming events",
    "explore.todo_count_one": "1 task",
    "explore.todo_count_many": "{count} tasks",
    "explore.todo_all_done": "All clear",
    "explore.sensors_count": "{count} sensors",
    "explore.automations_active": "{count} active",
    "explore.automations_running": "{count} running",
    "explore.automations_today": "{count} ran today",
    "explore.automations_off": "{count} off",
    "explore.automations_last": "Last: {name} · {ago}",
    "explore.time_just_now": "now",
    "explore.time_minutes_ago": "{m}m ago",
    "explore.time_hours_ago": "{h}h ago",
    "explore.media_playing_one": "1 playing",
    "explore.media_playing_many": "{count} playing",
    "explore.media_idle": "Idle",
    "explore.media_play": "Play",
    "explore.media_pause": "Pause",
    "explore.energy_sparkline_aria": "Upcoming electricity prices",
    "explore.energy_cheap_now": "Cheap now",
    "explore.now": "Now",
    "explore.vehicles_charging": "Charging",
    "explore.weather_warning": "Weather alert",
    "explore.weather_feels_like": "Feels like {temp}",
    "explore.weather_high_low": "H: {high}° · L: {low}°",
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
  },
  da: {
    "card.name": "MJ Navigationsflise",
    "card.description": "Navigations- og statuskort i native tile-stil med semantisk ikon-badge og pil.",
    "editor.title": "Titel",
    "editor.subtitle": "Undertitel",
    "editor.icon": "Ikon",
    "editor.color": "Accentfarve",
    "editor.color_neutral": "Neutral",
    "editor.color_primary": "Primær",
    "editor.color_green": "Grøn",
    "editor.color_yellow": "Gul",
    "editor.color_amber": "Rav",
    "editor.color_orange": "Orange",
    "editor.color_red": "Rød",
    "editor.color_blue": "Blå",
    "editor.color_purple": "Lilla",
    "editor.color_teal": "Blågrøn",
    "editor.navigation_path": "Navigationssti",
    "editor.show_chevron": "Vis navigationspil",
    "live.all_healthy": "Alt kører normalt",
    "live.all_good": "Alt i orden",
    "live.low_battery_one": "1 lavt batteri",
    "live.low_battery_many": "{count} lave batterier",
    "live.low_short": "{count} lave",
    "live.updates_one": "1 opdatering",
    "live.updates_many": "{count} opdateringer",
    "live.updates_available": "{count} tilgængelige",
    "live.unavailable_count": "{count} utilgængelige",
    "live.backup_ok": "Sund",
    "live.backup_attention": "Kræver opmærksomhed",
    "pill.updates": "Opdateringer",
    "pill.unavailable": "Utilgængelige",
    "pill.backup": "Backup",
    "pill.repairs": "Reparationer",
    "explore.lights_on_one": "1 tændt",
    "explore.lights_on_many": "{count} tændt",
    "explore.lights_all_off": "Alt slukket",
    "explore.lights_turn_off": "Sluk alle",
    "explore.climate_avg": "{temp} °C gennemsnit",
    "explore.climate_heating": "{count} varmer",
    "explore.climate_stable": "Stabil",
    "explore.security_secure": "Alt sikret",
    "explore.security_open_one": "1 åben",
    "explore.security_open_many": "{count} åbne",
    "explore.security_alert_one": "1 alarm",
    "explore.security_alert_many": "{count} alarmer",
    "explore.security_locked": "Låst",
    "explore.security_unlocked": "{count} ulåst",
    "explore.security_cameras": "{count} kameraer",
    "explore.security_perimeter_clear": "Lukket",
    "explore.calendar_now": "Nu: {title}",
    "explore.calendar_empty": "Ingen kommende aftaler",
    "explore.todo_count_one": "1 opgave",
    "explore.todo_count_many": "{count} opgaver",
    "explore.todo_all_done": "Ingen opgaver",
    "explore.sensors_count": "{count} sensorer",
    "explore.automations_active": "{count} aktive",
    "explore.automations_running": "{count} kører",
    "explore.automations_today": "{count} kørt i dag",
    "explore.automations_off": "{count} fra",
    "explore.automations_last": "Senest: {name} · {ago}",
    "explore.time_just_now": "nu",
    "explore.time_minutes_ago": "{m}m siden",
    "explore.time_hours_ago": "{h}t siden",
    "explore.media_playing_one": "1 afspiller",
    "explore.media_playing_many": "{count} afspiller",
    "explore.media_idle": "Inaktiv",
    "explore.media_play": "Afspil",
    "explore.media_pause": "Pause",
    "explore.energy_sparkline_aria": "Kommende elpriser",
    "explore.energy_cheap_now": "Billig nu",
    "explore.now": "Nu",
    "explore.vehicles_charging": "Lader",
    "explore.weather_warning": "Vejrvarsel",
    "explore.weather_feels_like": "Føles som {temp}",
    "explore.weather_high_low": "H: {high}° · L: {low}°",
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
  },
};

const COLOR_TOKENS = {
  neutral: {
    bg: "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09)",
    fg: "var(--secondary-text-color)",
  },
  primary: {
    bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",
    fg: "var(--primary-color, #03a9f4)",
  },
  green: {
    bg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.18)",
    fg: "var(--success-color, #4caf50)",
  },
  yellow: {
    bg: "rgba(249, 168, 37, 0.18)",
    fg: "#f9a825",
    onFg: "#1c1c1c",
  },
  amber: {
    bg: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.2)",
    fg: "var(--state-light-active-color, #ffc107)",
    onFg: "#1c1c1c",
  },
  orange: {
    bg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.18)",
    fg: "var(--warning-color, #ff9800)",
  },
  red: {
    bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.18)",
    fg: "var(--error-color, #f44336)",
  },
  blue: {
    bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.18)",
    fg: "var(--info-color, #03a9f4)",
  },
  purple: {
    bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.18)",
    fg: "var(--purple-color, #ab47bc)",
  },
  teal: {
    bg: "rgba(38, 166, 154, 0.18)",
    fg: "#26a69a",
  },
};

const WEATHER_ICON_MAP = {
  "clear-night": "mdi:weather-night",
  cloudy: "mdi:weather-cloudy",
  exceptional: "mdi:alert-circle-outline",
  fog: "mdi:weather-fog",
  hail: "mdi:weather-hail",
  lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy",
  partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring",
  rainy: "mdi:weather-rainy",
  snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy",
  sunny: "mdi:weather-sunny",
  windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

function translate(translationKey, language = "en", replacements = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let result = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [tokenKey, tokenValue] of Object.entries(replacements)) {
    result = result.replaceAll(`{${tokenKey}}`, String(tokenValue));
  }
  return result;
}

function computeLiveSystemMetrics(hass, config) {
  const snapshot = evaluateSystemAttentionSnapshot(hass, config);
  return {
    lowBatteryCount: snapshot.lowBatteryCount,
    pendingUpdatesCount: snapshot.pendingUpdatesCount,
    unavailableCount: snapshot.unavailableCount,
    systemAttentionFingerprint: buildSystemAttentionFingerprint(snapshot),
    soonestUnavailableExpiryMs: snapshot.soonestUnavailableExpiryMs,
    hasBackupSensor: snapshot.hasBackupSensor,
    hasBackupError: snapshot.hasBackupError,
    isHealthyBackup: snapshot.isHealthyBackup,
    backupLastState: snapshot.backupLastState,
  };
}

function navigateToTarget(navigationPath) {
  if (!navigationPath) {
    return;
  }
  triggerHaptic("selection");
  navigateToDashboardPath(navigationPath);
}

class MjNavTileCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastSignature = "";
    this._throttleTimer = null;
    this._unavailableExpiryTimer = null;
    this._unavailableExpiryTargetAt = 0;
    this._stripOverflowCleanup = null;
    this._editControllerCleanup = null;
    this._isEditGestureActive = false;
    this._hasPendingRender = false;
    this._wasEditMode = false;
    this._currentAttentionKey = "";
    this._currentAttentionFingerprint = "";
    // Keep mounted inside <hui-card> while hidden so Edit Mode and route-sync
    // listeners stay connected and can un-hide dynamically.
    this.connectedWhileHidden = true;
    this._attentionSourceId = createAttentionSourceId();
    this._onAttentionSeen = () => {
      if (this.isConnected && this._config?.live_metric && this._hass) {
        this._render(false);
      }
    };
    this._onNavbarRoutesChanged = () => {
      if (this.isConnected && this._config?.mode === "hidden_nav_grid") {
        this._render(true);
      }
    };
    this._onBentoPrefsChanged = () => {
      if (this.isConnected && this._config?.mode === "hidden_nav_grid") {
        this._lastSignature = "";
        this._render(true);
      }
    };
    this._onEditModeChanged = () => {
      if (!this.isConnected || this._config?.mode !== "hidden_nav_grid") {
        return;
      }
      const nextEditMode =
        this._config?.use_device_prefs === true && getActiveEditScope() === "explore";
      if (!nextEditMode && !this._wasEditMode) {
        return;
      }
      this._render(false);
    };
  }

  static getConfigForm() {
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        { name: "title", required: true, selector: { text: {} } },
        { name: "subtitle", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "icon", selector: { icon: {} } },
            {
              name: "color",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    "neutral",
                    "primary",
                    "green",
                    "yellow",
                    "amber",
                    "orange",
                    "red",
                    "blue",
                    "purple",
                    "teal",
                  ].map((colorKey) => ({
                    value: colorKey,
                    label: translate(`editor.color_${colorKey}`, editorLang),
                  })),
                },
              },
            },
          ],
        },
        { name: "navigation_path", selector: { text: {} } },
        { name: "show_chevron", selector: { boolean: {} } },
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
      title: "Devices",
      subtitle: "View all devices",
      icon: "mdi:devices",
      color: "primary",
      navigation_path: "system_devices",
      show_chevron: true,
    };
  }

  setConfig(config) {
    this._config = {
      title: "",
      subtitle: "",
      icon: "mdi:chevron-right",
      color: "neutral",
      navigation_path: "",
      show_chevron: true,
      show_badge: false,
      badge_color: "",
      badge_icon: "",
      badge_count: 0,
      live_metric: "",
      low_battery_threshold: 20,
      show_updates: true,
      show_unavailable: true,
      show_repairs: true,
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
    this._lastSignature = "";
    this._render(true);
  }

  connectedCallback() {
    triggerCardMountFade(this);
    installRightNowCustomizerHashListener();
    window.addEventListener(ATTENTION_SEEN_EVENT_NAME, this._onAttentionSeen);
    window.addEventListener("mj-navbar-routes-changed", this._onNavbarRoutesChanged);
    window.addEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(PREFS_SYNC_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    if (this._config?.mode === "hidden_nav_grid" && this._config?.use_device_prefs === true) {
      scheduleFloatingEditDockPrewarm(this);
    }
    if (
      this._config?.mode === "hidden_nav_grid" ||
      this._config?.mode === "system_status_pills"
    ) {
      this._render(true);
    } else if (this._config?.live_metric && this._hass) {
      this._render(true);
    }
  }

  disconnectedCallback() {
    disconnectAttentionSource(this._attentionSourceId);
    window.removeEventListener(ATTENTION_SEEN_EVENT_NAME, this._onAttentionSeen);
    window.removeEventListener("mj-navbar-routes-changed", this._onNavbarRoutesChanged);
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
      hideFloatingEditDock("explore");
    }
    this._isEditGestureActive = false;
    this._hasPendingRender = false;
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._throttleTimer !== null) {
      window.clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
    if (this._unavailableExpiryTimer !== null) {
      window.clearTimeout(this._unavailableExpiryTimer);
      this._unavailableExpiryTimer = null;
    }
    this._unavailableExpiryTargetAt = 0;
  }

  _syncUnavailableExpiryTimer(soonestExpiryMs) {
    if (!soonestExpiryMs || soonestExpiryMs <= 0 || !this.isConnected) {
      if (this._unavailableExpiryTimer !== null) {
        window.clearTimeout(this._unavailableExpiryTimer);
        this._unavailableExpiryTimer = null;
      }
      this._unavailableExpiryTargetAt = 0;
      return;
    }
    if (
      this._unavailableExpiryTimer !== null &&
      this._unavailableExpiryTargetAt === soonestExpiryMs
    ) {
      return;
    }
    if (this._unavailableExpiryTimer !== null) {
      window.clearTimeout(this._unavailableExpiryTimer);
      this._unavailableExpiryTimer = null;
    }
    this._unavailableExpiryTargetAt = soonestExpiryMs;
    const delayMs = Math.min(2147483000, Math.max(250, soonestExpiryMs - Date.now() + 150));
    this._unavailableExpiryTimer = window.setTimeout(() => {
      this._unavailableExpiryTimer = null;
      this._unavailableExpiryTargetAt = 0;
      if (this.isConnected && this._hass) {
        this._render(false);
      }
    }, delayMs);
  }

  set hass(hass) {
    const isFirstHass = !this._hass && Boolean(hass);
    this._hass = hass;
    if (hass && this._config?.use_device_prefs === true) {
      void ensureDashboardPrefsSynced(hass);
    }
    const needsLiveUpdate =
      Boolean(this._config?.live_metric) ||
      this._config?.mode === "system_status_pills" ||
      this._config?.mode === "hidden_nav_grid";
    if (!needsLiveUpdate || !this.isConnected) {
      return;
    }
    if (isFirstHass || !this._lastSignature) {
      this._render(true);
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
    }, this._config?.mode === "hidden_nav_grid" ? 500 : 250);
  }

  _resolvePresentation() {
    let subtitle = this._config.subtitle || "";
    let icon = this._config.icon || "mdi:chevron-right";
    let color = this._config.color || "neutral";
    let showBadge = Boolean(this._config.show_badge);
    let badgeColor = this._config.badge_color || "";
    let badgeIcon = this._config.badge_icon || "";
    let badgeCount = Math.max(0, Number(this._config.badge_count || 0));

    const liveMetric = this._config.live_metric;
    let soonestUnavailableExpiryMs = 0;
    let attentionKey = "";
    let attentionFingerprint = "";

    if (liveMetric && this._hass) {
      const language = resolveLanguage(this._config, this._hass);
      const metrics =
        liveMetric === "weather" ? null : computeLiveSystemMetrics(this._hass, this._config);
      if (metrics && (liveMetric === "system_summary" || liveMetric === "unavailable")) {
        soonestUnavailableExpiryMs = metrics.soonestUnavailableExpiryMs || 0;
      }

      if (liveMetric === "system_summary") {
        const parts = [];
        if (metrics.lowBatteryCount > 0) {
          parts.push(
            metrics.lowBatteryCount === 1
              ? translate("live.low_battery_one", language)
              : translate("live.low_battery_many", language, { count: metrics.lowBatteryCount })
          );
        }
        if (metrics.pendingUpdatesCount > 0) {
          parts.push(
            metrics.pendingUpdatesCount === 1
              ? translate("live.updates_one", language)
              : translate("live.updates_many", language, { count: metrics.pendingUpdatesCount })
          );
        }
        if (metrics.unavailableCount > 0) {
          parts.push(translate("live.unavailable_count", language, { count: metrics.unavailableCount }));
        }
        const totalIssues =
          metrics.lowBatteryCount +
          metrics.pendingUpdatesCount +
          metrics.unavailableCount +
          (metrics.hasBackupError ? 1 : 0);

        if (totalIssues > 0) {
          subtitle =
            parts.length > 0
              ? parts.slice(0, 2).join(" · ")
              : translate("live.backup_attention", language);
          color = metrics.lowBatteryCount > 0 || metrics.hasBackupError ? "red" : "orange";
          showBadge = true;
          badgeColor = color;
          badgeCount = totalIssues;
          if (metrics.lowBatteryCount > 0 || metrics.hasBackupError || metrics.unavailableCount > 0) {
            attentionKey = "system_attention";
            attentionFingerprint =
              metrics.systemAttentionFingerprint ||
              `bat:${metrics.lowBatteryCount}|unavail:${metrics.unavailableCount}|bak:${metrics.hasBackupError ? 1 : 0}`;
            registerActiveAttention(attentionKey, attentionFingerprint, this._attentionSourceId);
          } else {
            registerActiveAttention("system_attention", "", this._attentionSourceId);
          }
        } else {
          subtitle = translate("live.all_healthy", language);
          color = "green";
          showBadge = false;
          badgeColor = "";
          badgeCount = 0;
          registerActiveAttention("system_attention", "", this._attentionSourceId);
        }
      } else if (liveMetric === "low_batteries") {
        const dedupeAttention = Boolean(this._config.dedupe_with_attention);
        if (metrics.lowBatteryCount > 0) {
          subtitle = translate("live.low_short", language, { count: metrics.lowBatteryCount });
          icon = "mdi:battery-alert";
          color = dedupeAttention ? "orange" : "red";
          showBadge = !dedupeAttention;
          badgeColor = dedupeAttention ? "" : "red";
          badgeCount = dedupeAttention ? 0 : metrics.lowBatteryCount;
        } else {
          subtitle = translate("live.all_good", language);
          icon = "mdi:battery-check-outline";
          color = "green";
          showBadge = false;
          badgeColor = "";
          badgeCount = 0;
        }
      } else if (liveMetric === "pending_updates") {
        if (metrics.pendingUpdatesCount > 0) {
          subtitle = translate("live.updates_available", language, {
            count: metrics.pendingUpdatesCount,
          });
          icon = "mdi:update";
          color = "blue";
          showBadge = true;
          badgeColor = "blue";
          badgeCount = metrics.pendingUpdatesCount;
        } else {
          subtitle = translate("live.all_good", language);
          icon = "mdi:update";
          color = "green";
          showBadge = false;
          badgeColor = "";
          badgeCount = 0;
        }
      } else if (liveMetric === "unavailable") {
        if (metrics.unavailableCount > 0) {
          subtitle = translate("live.unavailable_count", language, {
            count: metrics.unavailableCount,
          });
          icon = "mdi:cloud-off-outline";
          color = "orange";
          showBadge = true;
          badgeColor = "orange";
          badgeCount = metrics.unavailableCount;
        } else {
          subtitle = translate("live.all_good", language);
          icon = "mdi:check-circle-outline";
          color = "green";
          showBadge = false;
          badgeColor = "";
          badgeCount = 0;
        }
      } else if (liveMetric === "weather") {
        const weatherConfig = {
          home_weather_entity: this._config.home_weather_entity || null,
          locations: this._config.locations || [],
          home_alert_min_level: this._config.home_alert_min_level || "yellow",
          excluded_entities: this._config.excluded_entities || [],
          excluded_labels: this._config.excluded_labels || [],
          vehicle_label: this._config.vehicle_label || "vehicle",
        };
        const discovery = discoverWeatherLocations(this._hass, weatherConfig);
        const weatherEntityId =
          discovery.defaultLocation?.entityId ||
          (this._config.weather_entity && this._hass.states?.[this._config.weather_entity]
            ? this._config.weather_entity
            : Object.keys(this._hass.states || {}).find((id) => id.startsWith("weather."))) ||
          null;
        const weatherState = weatherEntityId ? this._hass.states[weatherEntityId] : null;
        if (weatherState) {
          const cond = String(weatherState.state || "");
          const condLabel = translate(`weather.${cond}`, language);
          const tempVal = weatherState.attributes?.temperature;
          const tempUnit = weatherState.attributes?.temperature_unit || "°C";
          const tempText =
            tempVal != null && !Number.isNaN(Number(tempVal))
              ? `${Number(tempVal).toFixed(1)} ${tempUnit}`
              : "";
          subtitle = [condLabel, tempText].filter(Boolean).join(" · ");
          icon = WEATHER_ICON_MAP[cond] || "mdi:weather-partly-cloudy";
          color = cond === "sunny" ? "amber" : cond === "clear-night" ? "purple" : "blue";

          const alertSummary = collectHomeRelevantWeatherAlerts(this._hass, weatherConfig);
          if (alertSummary.warnings.length > 0) {
            const highestLevel = alertSummary.highestLevel || "yellow";
            showBadge = true;
            badgeColor =
              highestLevel === "red"
                ? "red"
                : highestLevel === "orange"
                  ? "orange"
                  : "yellow";
            badgeIcon = "mdi:exclamation";
            badgeCount = 0;
            attentionKey = "weather_alerts";
            attentionFingerprint = buildWeatherAlertFingerprint(alertSummary);
            registerActiveAttention(attentionKey, attentionFingerprint, this._attentionSourceId);
          } else {
            showBadge = false;
            badgeColor = "";
            badgeIcon = "";
            badgeCount = 0;
            registerActiveAttention("weather_alerts", "", this._attentionSourceId);
          }
        }
      } else if (liveMetric === "backup") {
        if (metrics.isHealthyBackup) {
          subtitle = translate("live.backup_ok", language);
          if (metrics.backupLastState) {
            const parsedDate = new Date(metrics.backupLastState);
            if (!Number.isNaN(parsedDate.getTime())) {
              const hh = String(parsedDate.getHours()).padStart(2, "0");
              const mm = String(parsedDate.getMinutes()).padStart(2, "0");
              subtitle = `${subtitle} · ${hh}:${mm}`;
            }
          }
          icon = "mdi:cloud-check-outline";
          color = "green";
          showBadge = false;
          badgeColor = "";
          badgeCount = 0;
        } else {
          subtitle = translate("live.backup_attention", language);
          icon = "mdi:cloud-alert-outline";
          color = "orange";
          showBadge = true;
          badgeColor = "red";
          badgeCount = 0;
        }
      }
    }

    const hasUnseenAttention = Boolean(
      attentionKey && attentionFingerprint && !isAttentionSeen(attentionKey, attentionFingerprint)
    );
    this._currentAttentionKey = attentionKey;
    this._currentAttentionFingerprint = attentionFingerprint;
    this._syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);
    return {
      subtitle,
      icon,
      color,
      showBadge,
      badgeColor,
      badgeIcon,
      badgeCount,
      hasUnseenAttention,
    };
  }

  getCardSize() {
    if (this._config?.mode === "hidden_nav_grid") {
      return 6;
    }
    return 1;
  }

  getGridOptions() {
    if (
      this._config?.mode === "hidden_nav_grid" ||
      this._config?.mode === "system_status_pills"
    ) {
      return {
        columns: "full",
        rows: "auto",
        min_columns: 6,
      };
    }
    return {
      columns: 6,
      rows: 1,
      min_columns: 6,
      min_rows: 1,
    };
  }

  _renderSystemStatusPills(force = false) {
    const language = resolveLanguage(this._config, this._hass);
    const metrics = this._hass
      ? computeLiveSystemMetrics(this._hass, this._config)
      : {
          pendingUpdatesCount: 0,
          unavailableCount: 0,
          soonestUnavailableExpiryMs: 0,
          hasBackupSensor: false,
          hasBackupError: false,
        };
    this._syncUnavailableExpiryTimer(metrics.soonestUnavailableExpiryMs || 0);

    const dedupeAttention = Boolean(this._config.dedupe_with_attention);
    const pills = [];
    if (this._config.show_updates !== false) {
      const hasUpdates = metrics.pendingUpdatesCount > 0;
      pills.push({
        id: "updates",
        label: translate("pill.updates", language),
        icon: "mdi:update",
        navPath: "#system-updates",
        tone: !dedupeAttention && hasUpdates ? "blue" : "",
      });
    }
    if (this._config.show_unavailable !== false) {
      const hasUnavailable = metrics.unavailableCount > 0;
      pills.push({
        id: "unavailable",
        label: translate("pill.unavailable", language),
        icon: hasUnavailable ? "mdi:cloud-off-outline" : "mdi:check-circle-outline",
        navPath: "#system-unavailable",
        tone: !dedupeAttention && hasUnavailable ? "orange" : "",
      });
    }
    const isAdminUser = isHassAdminUser(this._hass);
    if (isAdminUser && metrics.hasBackupSensor) {
      const hasBackupError = Boolean(metrics.hasBackupError);
      pills.push({
        id: "backup",
        label: translate("pill.backup", language),
        icon: hasBackupError ? "mdi:cloud-alert-outline" : "mdi:cloud-check-outline",
        navPath: "/config/backup",
        tone: !dedupeAttention && hasBackupError ? "red" : "",
      });
    }
    if (isAdminUser && this._config.show_repairs !== false) {
      pills.push({
        id: "repairs",
        label: translate("pill.repairs", language),
        icon: "mdi:wrench-check-outline",
        navPath: "/config/repairs",
        tone: "",
      });
    }

    const sig = `system_status_pills|${language}|${pills.map((p) => `${p.id}:${p.tone}:${p.icon}`).join(",")}`;
    if (!force && sig === this._lastSignature) {
      return;
    }
    this._lastSignature = sig;

    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }

    if (pills.length === 0) {
      this.hidden = true;
      this.style.display = "none";
      this.shadowRoot.innerHTML = "";
      return;
    }

    this.hidden = false;
    this.style.display = "";
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          min-width: 0;
          container-type: inline-size;
        }
        .status-pill-strip {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          padding: 0;
          min-width: 0;
        }
        @container (min-width: 440px) {
          .status-pill-strip {
            grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
          }
        }
        .status-pill {
          position: relative;
          overflow: hidden;
          width: 100%;
          box-sizing: border-box;
          appearance: none;
          height: 36px;
          padding: 0 12px 0 10px;
          border-radius: 999px;
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          line-height: normal;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          white-space: nowrap;
          min-width: 0;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        .status-pill > span:not(.pill-dot) {
          display: inline-block;
          line-height: 1.2;
          transform: translateY(0.5px);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
        ${getNativeRippleSurfaceCss(".status-pill", { hoverOpacity: "0.06", pressedOpacity: "0.14" })}
        .status-pill:active {
          transform: scale(0.97);
        }
        .status-pill:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .status-pill ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .status-pill.tone-blue {
          border-color: rgba(var(--rgb-info-color, 3, 169, 244), 0.36);
        }
        .status-pill.tone-blue ha-icon {
          color: var(--info-color, #03a9f4);
        }
        .status-pill.tone-orange {
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.38);
        }
        .status-pill.tone-orange ha-icon {
          color: var(--warning-color, #ff9800);
        }
        .status-pill.tone-red {
          border-color: rgba(var(--rgb-error-color, 244, 67, 54), 0.38);
        }
        .status-pill.tone-red ha-icon {
          color: var(--error-color, #f44336);
        }
        .pill-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .pill-dot.blue {
          background: var(--info-color, #03a9f4);
        }
        .pill-dot.orange {
          background: var(--warning-color, #ff9800);
        }
        .pill-dot.red {
          background: var(--error-color, #f44336);
        }
      </style>
      <div class="status-pill-strip" id="system-status-pills">
        ${pills
          .map(
            (pill) => `
              <button
                type="button"
                class="status-pill ${pill.tone ? `tone-${pill.tone}` : ""}"
                data-nav-path="${escapeHtml(pill.navPath)}"
                aria-label="${escapeHtml(pill.label)}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${escapeHtml(pill.icon)}"></ha-icon>
                <span>${escapeHtml(pill.label)}</span>
                ${pill.tone ? `<span class="pill-dot ${pill.tone}"></span>` : ""}
              </button>
            `
          )
          .join("")}
      </div>
    `;

    this.shadowRoot.querySelectorAll("button.status-pill").forEach((btnEl) => {
      const path = btnEl.getAttribute("data-nav-path");
      if (!path) return;
      btnEl.addEventListener("click", () => navigateToTarget(path));
    });
  }

  _renderHiddenNavGrid(force = false) {
    if (this._isEditGestureActive) {
      this._hasPendingRender = true;
      return;
    }
    const catalog = Array.isArray(this._config.routes_catalog) ? this._config.routes_catalog : [];
    const defaultIds = Array.isArray(this._config.default_navbar_ids)
      ? this._config.default_navbar_ids
      : [];
    const language = resolveLanguage(this._config, this._hass);
    const explorePrefs =
      this._config.use_device_prefs === true
        ? resolveEffectiveExplorePrefs(this._config)
        : resolveEffectiveExplorePrefs(this._config, {});
    const isBentoMode = explorePrefs.exploreStyle === "bento";
    const isEditMode =
      this._config.use_device_prefs === true && getActiveEditScope() === "explore";

    let activeMiddleIds = defaultIds;
    const storedNavbarRoutes = readEffectiveNavbarRoutes();
    if (Array.isArray(storedNavbarRoutes)) {
      activeMiddleIds = storedNavbarRoutes;
    }
    const activeSet = new Set(activeMiddleIds);
    const unpinnedCatalog = catalog.filter((entry) => !entry?.id || !activeSet.has(entry.id));

    if (this._config.use_device_prefs === true) {
      registerRightNowCustomizerContext({
        hass: this._hass,
        language,
        yamlExplore: this._config,
        availableExploreRoutes: unpinnedCatalog
          .filter((entry) => Boolean(entry?.id))
          .map((entry) => ({
            id: entry.id,
            title: entry.title,
            icon: entry.icon,
            color: entry.color,
          })),
      });
    }

    const filteredCatalog = unpinnedCatalog.filter(
      (entry) => !entry?.id || !explorePrefs.exploreHidden.has(entry.id)
    );
    const orderedCatalog = applyPreferredItemOrder(
      filteredCatalog,
      explorePrefs.exploreOrder,
      (entry) => entry.id || entry.navigation_path || ""
    );

    const visibleEntries = orderedCatalog.map((entry) => {
      let subtitle = entry.subtitle || "";
      let icon = entry.icon || "mdi:chevron-right";
      let color = entry.color || "primary";
      let showBadge = false;
      let badgeColor = "";
      let badgeIcon = "";
      let featuredValue = "";
      let featuredAlertLabel = "";
      let featuredAlertTone = "";
      let bentoKpi = "";
      let bentoMeta = "";
      let bentoAgendaEvents = null;
      let bentoTodoBadge = "";
      let bentoLightOffTarget = null;
      let bentoWidget = null;
      let isPromotedWide = false;

      if (entry.live_metric === "weather" && this._hass) {
        const weatherCfg = entry.live_config || {};
        const weatherEntityId =
          weatherCfg.home_weather_entity ||
          weatherCfg.weather_entity ||
          Object.keys(this._hass.states || {}).find((id) => id.startsWith("weather."));
        const weatherState = weatherEntityId ? this._hass.states?.[weatherEntityId] : null;
        if (weatherState) {
          ensureWeatherForecastsCached(this._hass, weatherEntityId, {
            onUpdate: () => {
              if (this.isConnected && this._hass && this._config?.mode === "hidden_nav_grid") {
                this._render(true);
              }
            },
          });
          const forecastSummary = resolveWeatherTileForecast(this._hass, weatherEntityId, {
            maxHours: 4,
          });
          const rangeText =
            forecastSummary.highTemp !== null && forecastSummary.lowTemp !== null
              ? translate("explore.weather_high_low", language, {
                  high: forecastSummary.highTemp,
                  low: forecastSummary.lowTemp,
                })
              : "";
          const cond = String(weatherState.state || "");
          const condLabel = translate(`weather.${cond}`, language);
          const tempVal = weatherState.attributes?.temperature;
          const tempUnit = weatherState.attributes?.temperature_unit || "°C";
          const tempText =
            tempVal != null && !Number.isNaN(Number(tempVal))
              ? `${Number(tempVal).toFixed(1)} ${tempUnit}`
              : "";
          featuredValue = tempText;
          subtitle = entry.featured
            ? condLabel || subtitle
            : [condLabel, tempText].filter(Boolean).join(" · ") || subtitle;
          icon = WEATHER_ICON_MAP[cond] || "mdi:weather-partly-cloudy";
          color = cond === "sunny" ? "amber" : cond === "clear-night" ? "purple" : "blue";

          const metaParts = [];
          const apparentVal = weatherState.attributes?.apparent_temperature;
          if (apparentVal != null && !Number.isNaN(Number(apparentVal))) {
            metaParts.push(
              translate("explore.weather_feels_like", language, {
                temp: `${Math.round(Number(apparentVal))}°`,
              })
            );
          }
          const windVal = weatherState.attributes?.wind_speed;
          const windUnit = weatherState.attributes?.wind_speed_unit || "m/s";
          if (windVal != null && !Number.isNaN(Number(windVal))) {
            metaParts.push(`${Number(windVal).toFixed(1)} ${windUnit}`);
          }
          const humVal = weatherState.attributes?.humidity;
          if (humVal != null && !Number.isNaN(Number(humVal))) {
            metaParts.push(`${Math.round(Number(humVal))}%`);
          }
          bentoMeta = metaParts.slice(0, 3).join(" · ");

          const alertSummary = collectHomeRelevantWeatherAlerts(this._hass, weatherCfg);
          if (alertSummary.warnings.length > 0) {
            const highestLevel = alertSummary.highestLevel || "yellow";
            showBadge = true;
            badgeColor =
              highestLevel === "red"
                ? "red"
                : highestLevel === "orange"
                  ? "orange"
                  : "yellow";
            badgeIcon = "mdi:exclamation";
            featuredAlertLabel = translate("explore.weather_warning", language);
            featuredAlertTone = badgeColor;
          }

          bentoWidget = {
            type: "weather_now",
            tempText,
            conditionLabel: condLabel || subtitle,
            rangeText,
            hourlySlots: forecastSummary.hourlySlots,
            metaText: bentoMeta,
            alertLabel: featuredAlertLabel,
            alertTone: featuredAlertTone,
          };
        }
      } else if (entry.live_metric === "lights" && this._hass) {
        const lightIds = Array.isArray(entry.live_config?.entities) ? entry.live_config.entities : [];
        if (lightIds.length > 0) {
          const activeLightIds = lightIds.filter((id) => this._hass.states?.[id]?.state === "on");
          const onCount = activeLightIds.length;
          subtitle =
            onCount === 0
              ? translate("explore.lights_all_off", language)
              : onCount === 1
                ? translate("explore.lights_on_one", language)
                : translate("explore.lights_on_many", language, { count: onCount });
          bentoKpi = subtitle;
          let avgBrightnessPercent = 0;
          const roomChips = [];
          if (onCount > 0) {
            const masterEntity = entry.live_config?.master_entity;
            bentoLightOffTarget =
              masterEntity && this._hass.states?.[masterEntity] ? masterEntity : activeLightIds;
            const roomNames = [];
            const seenAreas = new Set();
            let brightnessSum = 0;
            let brightnessSamples = 0;
            for (const lightId of activeLightIds) {
              const rawBright = Number(this._hass.states?.[lightId]?.attributes?.brightness);
              if (Number.isFinite(rawBright) && rawBright > 0) {
                brightnessSum += Math.round((rawBright / 255) * 100);
                brightnessSamples += 1;
              }
              const entityEntry = this._hass.entities?.[lightId];
              const deviceChain = getDeviceChain(this._hass, entityEntry?.device_id);
              const areaId =
                entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
              if (areaId && !seenAreas.has(areaId)) {
                seenAreas.add(areaId);
                const areaName = String(this._hass.areas?.[areaId]?.name || "").trim();
                if (areaName) roomNames.push(areaName);
              }
            }
            avgBrightnessPercent =
              brightnessSamples > 0 ? Math.round(brightnessSum / brightnessSamples) : 100;
            bentoMeta =
              roomNames.length > 2
                ? `${roomNames.slice(0, 2).join(", ")} +${roomNames.length - 2}`
                : roomNames.join(", ");
            for (const roomName of roomNames.slice(0, 3)) {
              roomChips.push({ label: roomName, tone: "amber" });
            }
            if (roomNames.length > 3) {
              roomChips.push({ label: `+${roomNames.length - 3}` });
            }
          } else {
            color = "neutral";
            bentoMeta = `${lightIds.length}`;
          }
          bentoWidget = {
            type: "active_lights",
            kpiText: bentoKpi,
            roomsPreview: bentoMeta,
            avgBrightnessPercent,
            roomChips,
            canTurnOff: Boolean(bentoLightOffTarget),
          };
        }
      } else if (entry.live_metric === "climate" && this._hass) {
        const climateIds = Array.isArray(entry.live_config?.entities) ? entry.live_config.entities : [];
        const humIds = Array.isArray(entry.live_config?.humidity_entities)
          ? entry.live_config.humidity_entities
          : [];
        if (climateIds.length > 0) {
          const temps = [];
          const heatingRooms = [];
          let heatingCount = 0;
          for (const id of climateIds) {
            const st = this._hass.states?.[id];
            if (!st) continue;
            const curTemp = Number(st.attributes?.current_temperature);
            const targetTemp = Number(st.attributes?.temperature);
            if (Number.isFinite(curTemp)) {
              temps.push(curTemp);
            }
            if (st.attributes?.hvac_action === "heating") {
              heatingCount += 1;
              const entityEntry = this._hass.entities?.[id];
              const deviceChain = getDeviceChain(this._hass, entityEntry?.device_id);
              const areaId =
                entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
              const roomName =
                (areaId ? String(this._hass.areas?.[areaId]?.name || "").trim() : "") ||
                resolveEntityDisplayName(this._hass, id, "");
              const tempSummary =
                Number.isFinite(curTemp) && Number.isFinite(targetTemp)
                  ? `${curTemp.toFixed(1)}° → ${targetTemp.toFixed(1)}°`
                  : Number.isFinite(curTemp)
                    ? `${curTemp.toFixed(1)}°`
                    : "";
              heatingRooms.push({ name: roomName, tempSummary });
            }
          }
          const humidities = [];
          for (const hid of humIds) {
            const hVal = Number(this._hass.states?.[hid]?.state);
            if (Number.isFinite(hVal) && hVal >= 0 && hVal <= 100) {
              humidities.push(hVal);
            }
          }
          const avgHumText =
            humidities.length > 0
              ? `${Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length)}%`
              : "";
          const avgValue =
            temps.length > 0
              ? (temps.reduce((sum, val) => sum + val, 0) / temps.length).toFixed(1)
              : "";
          const avgText = avgValue
            ? translate("explore.climate_avg", language, { temp: avgValue })
            : "";
          const heatText =
            heatingCount > 0
              ? translate("explore.climate_heating", language, { count: heatingCount })
              : "";
          const combined = [avgText, heatText].filter(Boolean).join(" · ");
          if (combined) {
            subtitle = combined;
          }
          bentoKpi = avgValue ? `${avgValue} °C` : subtitle;
          const climateStatusText = heatText || translate("explore.climate_stable", language);
          bentoMeta = climateStatusText;
          bentoWidget = {
            type: "explore_climate",
            kpiText: bentoKpi,
            metaText: `${entry.title} · ${climateStatusText}`,
            humidityText: avgHumText,
            humidityBadge: avgHumText,
            heatingCount,
            heatingRooms,
          };
        }
      } else if (entry.live_metric === "security" && this._hass) {
        const lockIds = Array.isArray(entry.live_config?.locks) ? entry.live_config.locks : [];
        const doorIds = Array.isArray(entry.live_config?.doors_windows)
          ? entry.live_config.doors_windows
          : [];
        const alertIds = Array.isArray(entry.live_config?.alerts) ? entry.live_config.alerts : [];
        const cameraIds = Array.isArray(entry.live_config?.cameras) ? entry.live_config.cameras : [];
        const activeAlerts = alertIds.filter((id) => this._hass.states?.[id]?.state === "on");
        const openDoors = doorIds.filter((id) => this._hass.states?.[id]?.state === "on");
        const unlockedLocks = lockIds.filter((id) => this._hass.states?.[id]?.state === "unlocked");
        const openCount = openDoors.length + unlockedLocks.length;
        if (activeAlerts.length > 0) {
          subtitle =
            activeAlerts.length === 1
              ? translate("explore.security_alert_one", language)
              : translate("explore.security_alert_many", language, { count: activeAlerts.length });
          color = "red";
          isPromotedWide = true;
        } else if (openCount > 0) {
          subtitle =
            openCount === 1
              ? translate("explore.security_open_one", language)
              : translate("explore.security_open_many", language, { count: openCount });
          color = "orange";
          isPromotedWide = true;
        } else if (lockIds.length > 0 || doorIds.length > 0 || alertIds.length > 0) {
          subtitle = translate("explore.security_secure", language);
        }
        const openNames = [...unlockedLocks, ...openDoors]
          .slice(0, 2)
          .map((id) => {
            const entityEntry = this._hass.entities?.[id];
            const deviceChain = getDeviceChain(this._hass, entityEntry?.device_id);
            const areaId =
              entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
            return (
              (areaId ? String(this._hass.areas?.[areaId]?.name || "").trim() : "") ||
              resolveEntityDisplayName(this._hass, id, "")
            );
          })
          .filter(Boolean);
        const chips = [];
        if (lockIds.length > 0) {
          chips.push({
            icon: unlockedLocks.length > 0 ? "mdi:lock-open-outline" : "mdi:lock-outline",
            label:
              unlockedLocks.length > 0
                ? translate("explore.security_unlocked", language, { count: unlockedLocks.length })
                : translate("explore.security_locked", language),
            tone: unlockedLocks.length > 0 ? "orange" : "green",
          });
        }
        if (doorIds.length > 0) {
          chips.push({
            icon: openDoors.length > 0 ? "mdi:door-open" : "mdi:door-closed",
            label:
              openDoors.length > 0
                ? openDoors.length === 1
                  ? translate("explore.security_open_one", language)
                  : translate("explore.security_open_many", language, { count: openDoors.length })
                : translate("explore.security_perimeter_clear", language),
            tone: openDoors.length > 0 ? "orange" : "",
          });
        }
        if (cameraIds.length > 0) {
          chips.push({
            icon: "mdi:cctv",
            label: translate("explore.security_cameras", language, { count: cameraIds.length }),
          });
        }
        bentoWidget = {
          type: "security_status",
          detailText: openNames.join(", ") || entry.title,
          chips,
        };
      } else if (entry.live_metric === "calendar" && this._hass) {
        const calIds = Array.isArray(entry.live_config?.entities) ? entry.live_config.entities : [];
        const todoIds = Array.isArray(entry.live_config?.todo_entities)
          ? entry.live_config.todo_entities
          : [];
        if (calIds.length > 0) {
          ensureCalendarEventsCached(this._hass, calIds, {
            lookaheadDays: 14,
            onUpdate: () => {
              if (this.isConnected && this._hass && this._config?.mode === "hidden_nav_grid") {
                this._render(true);
              }
            },
          });
          const agenda = resolveCalendarAgenda(this._hass, calIds, {
            language,
            lookaheadDays: 14,
            maxEvents: 3,
            compactToday: false,
          });
          bentoAgendaEvents = agenda.events;
          if (agenda.events.length > 0) {
            const firstEv = agenda.events[0];
            subtitle = `${firstEv.whenLabel} · ${firstEv.summary}`;
          } else {
            subtitle = translate("explore.calendar_empty", language);
          }
        }
        let totalTodoActive = 0;
        for (const todoId of todoIds) {
          const countVal = Number(this._hass.states?.[todoId]?.state);
          if (Number.isFinite(countVal) && countVal > 0) {
            totalTodoActive += Math.round(countVal);
          }
        }
        if (totalTodoActive > 0) {
          bentoTodoBadge =
            totalTodoActive === 1
              ? translate("explore.todo_count_one", language)
              : translate("explore.todo_count_many", language, { count: totalTodoActive });
        }
        bentoWidget = {
          type: "calendar",
          headerLabel: entry.title,
          events: bentoAgendaEvents || [],
          todoBadge: bentoTodoBadge,
          emptyLabel: translate("explore.calendar_empty", language),
        };
      } else if (entry.live_metric === "todo" && this._hass) {
        const rawTodoIds = Array.isArray(entry.live_config?.entities)
          ? entry.live_config.entities
          : [];
        const hiddenLists = readEffectiveCardPref("todo_hidden_lists", []);
        const visibleTodoIds = resolveVisibleTodoEntitiesForUser(this._hass, rawTodoIds, {
          todoOptions: entry.live_config?.todo_options,
          hiddenListIds: hiddenLists,
        });
        if (visibleTodoIds.length > 0) {
          ensureTodoItemsCached(this._hass, visibleTodoIds, {
            onUpdate: () => {
              if (this.isConnected && this._hass && this._config?.mode === "hidden_nav_grid") {
                this._render(true);
              }
            },
          });
        }
        const preview = resolveTodoPreview(this._hass, visibleTodoIds, { maxItems: 3 });
        const countBadge =
          preview.totalActiveCount > 0
            ? preview.totalActiveCount === 1
              ? translate("explore.todo_count_one", language)
              : translate("explore.todo_count_many", language, { count: preview.totalActiveCount })
            : "";
        subtitle = countBadge || translate("explore.todo_all_done", language);
        color = preview.totalActiveCount > 0 ? "primary" : "neutral";
        bentoWidget = {
          type: "todo_list",
          todoIds: visibleTodoIds,
          countBadge,
          items: preview.items,
        };
      } else if (entry.live_metric === "sensors" && this._hass) {
        const sensorIds = Array.isArray(entry.live_config?.entities) ? entry.live_config.entities : [];
        if (sensorIds.length > 0) {
          const temps = [];
          const humidities = [];
          for (const id of sensorIds) {
            const st = this._hass.states?.[id];
            if (!st) continue;
            const dc = String(st.attributes?.device_class || "").toLowerCase();
            const val = Number(st.state);
            if (!Number.isFinite(val)) continue;
            if (dc === "temperature" && val > -30 && val < 50) temps.push(val);
            else if (dc === "humidity" && val >= 0 && val <= 100) humidities.push(val);
          }
          const unit = this._hass.config?.unit_system?.temperature || "°C";
          let rangeText = "";
          if (temps.length >= 2) {
            const minT = Math.min(...temps);
            const maxT = Math.max(...temps);
            if (maxT - minT >= 0.4) {
              rangeText = `${minT.toFixed(1)}–${maxT.toFixed(1)} ${unit}`;
            }
          }
          if (temps.length > 0 && humidities.length > 0) {
            const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);
            const avgHum = Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length);
            subtitle = `${avgTemp} ${unit} · ${avgHum}%`;
          } else {
            subtitle = translate("explore.sensors_count", language, { count: sensorIds.length });
          }
          bentoWidget = {
            type: "explore_sensors",
            kpiText: subtitle,
            rangeText,
            countBadge: translate("explore.sensors_count", language, { count: sensorIds.length }),
          };
        }
      } else if (entry.live_metric === "automations" && this._hass) {
        const autoIds = Array.isArray(entry.live_config?.entities) ? entry.live_config.entities : [];
        if (autoIds.length > 0) {
          const nowMs = Date.now();
          const nowDate = new Date(nowMs);
          const startOfTodayMs = new Date(
            nowDate.getFullYear(),
            nowDate.getMonth(),
            nowDate.getDate(),
            0,
            0,
            0,
            0
          ).getTime();
          let enabledCount = 0;
          let disabledCount = 0;
          let runningCount = 0;
          let ranTodayCount = 0;
          let latestMs = 0;
          let latestId = "";
          for (const id of autoIds) {
            const st = this._hass.states?.[id];
            if (!st) continue;
            if (st.state === "on") enabledCount += 1;
            else if (st.state === "off") disabledCount += 1;
            if (Number(st.attributes?.current || 0) > 0) {
              runningCount += 1;
            }
            const lastTriggered = st.attributes?.last_triggered;
            if (lastTriggered) {
              const triggeredMs = new Date(lastTriggered).getTime();
              if (!Number.isNaN(triggeredMs)) {
                if (triggeredMs >= startOfTodayMs) {
                  ranTodayCount += 1;
                }
                if (triggeredMs > latestMs && triggeredMs <= nowMs + 60000) {
                  latestMs = triggeredMs;
                  latestId = id;
                }
              }
            }
          }
          const parts = [];
          if (runningCount > 0) {
            parts.push(translate("explore.automations_running", language, { count: runningCount }));
          }
          parts.push(translate("explore.automations_active", language, { count: enabledCount }));
          if (runningCount === 0 && ranTodayCount > 0) {
            parts.push(translate("explore.automations_today", language, { count: ranTodayCount }));
          } else if (runningCount === 0 && disabledCount > 0) {
            parts.push(translate("explore.automations_off", language, { count: disabledCount }));
          }
          subtitle = parts.join(" · ");
          let lastTriggeredText = "";
          if (latestId && latestMs > 0) {
            const diffMin = Math.max(0, Math.round((nowMs - latestMs) / 60000));
            const agoLabel =
              diffMin < 1
                ? translate("explore.time_just_now", language)
                : diffMin < 60
                  ? translate("explore.time_minutes_ago", language, { m: diffMin })
                  : translate("explore.time_hours_ago", language, { h: Math.floor(diffMin / 60) });
            const autoName = resolveEntityDisplayName(this._hass, latestId, "");
            if (autoName) {
              lastTriggeredText = translate("explore.automations_last", language, {
                name: autoName,
                ago: agoLabel,
              });
            }
          }
          bentoWidget = {
            type: "explore_automations",
            lastTriggeredText,
          };
        }
      } else if (entry.live_metric === "media" && this._hass) {
        const mediaIds = Array.isArray(entry.live_config?.entities) ? entry.live_config.entities : [];
        const playingIds = mediaIds.filter(
          (id) => this._hass.states?.[id]?.state === "playing"
        );
        subtitle =
          playingIds.length === 0
            ? translate("explore.media_idle", language)
            : playingIds.length === 1
              ? translate("explore.media_playing_one", language)
              : translate("explore.media_playing_many", language, { count: playingIds.length });
        if (playingIds.length > 0) {
          const players = playingIds.slice(0, 2).map((id) => {
            const st = this._hass.states[id];
            const playerName = resolveEntityDisplayName(this._hass, id, "");
            return {
              entityId: id,
              isPlaying: true,
              isTv: st?.attributes?.device_class === "tv",
              mediaTitle:
                String(st?.attributes?.media_title || st?.attributes?.app_name || playerName || entry.title).trim(),
              mediaArtist: String(st?.attributes?.media_artist || "").trim(),
              playerName,
              pictureUrl: String(
                st?.attributes?.entity_picture_local || st?.attributes?.entity_picture || ""
              ).trim(),
            };
          });
          const primary = players[0];
          bentoWidget = {
            type: "active_media",
            entityId: primary.entityId,
            isPlaying: true,
            isTv: primary.isTv,
            mediaTitle: primary.mediaTitle,
            mediaArtist: primary.mediaArtist,
            playerName: primary.playerName,
            pictureUrl: primary.pictureUrl,
            extraCount: Math.max(0, playingIds.length - 1),
            extraDeckCount: Math.max(0, playingIds.length - 2),
            players,
          };
        }
      } else if (entry.live_metric === "energy" && this._hass) {
        const priceId = entry.live_config?.price_entity;
        const levelId = entry.live_config?.price_level_entity;
        const inCheapestId = entry.live_config?.in_cheapest_window_entity;
        const st = priceId ? this._hass.states?.[priceId] : null;
        if (st && !Number.isNaN(Number(st.state))) {
          const unit = st.attributes?.unit_of_measurement || "";
          const formattedPrice = unit
            ? `${Number(st.state).toFixed(2)} ${unit}`
            : Number(st.state).toFixed(2);
          const isCheap =
            (inCheapestId && this._hass.states?.[inCheapestId]?.state === "on") ||
            String(levelId ? this._hass.states?.[levelId]?.state || "" : "").toLowerCase() === "low";
          subtitle = isCheap ? translate("explore.energy_cheap_now", language) : formattedPrice;
          const slots = extractUpcomingPriceSlots(this._hass, priceId, { maxHours: 14 });
          if (slots.length >= 2) {
            bentoWidget = {
              type: "energy_price",
              formattedPrice,
              isCheapNow: isCheap,
              slots,
              axisSummary: summarizeSparklineSlots(slots),
            };
          }
        }
      } else if (entry.live_metric === "vehicles" && this._hass) {
        const vList = Array.isArray(entry.live_config?.vehicles) ? entry.live_config.vehicles : [];
        const parts = [];
        let primaryVehicle = null;
        for (const v of vList) {
          const batVal = v.battery ? Number(this._hass.states?.[v.battery]?.state) : Number.NaN;
          const isCharging =
            Boolean(v.charging) &&
            ["on", "charging", "true"].includes(
              String(this._hass.states?.[v.charging]?.state || "").toLowerCase()
            );
          if (Number.isFinite(batVal)) {
            if (parts.length < 2) {
              parts.push(`${Math.round(batVal)}%`);
            }
            if (!primaryVehicle || (isCharging && !primaryVehicle.isCharging)) {
              const limitVal = v.charge_limit_max
                ? Number(this._hass.states?.[v.charge_limit_max]?.state)
                : Number.NaN;
              const telemetry = [];
              if (isCharging && v.charge_power && this._hass.states?.[v.charge_power]) {
                const pwr = Number(this._hass.states[v.charge_power].state);
                const pUnit = this._hass.states[v.charge_power].attributes?.unit_of_measurement || "kW";
                if (Number.isFinite(pwr) && pwr > 0) telemetry.push(`${pwr.toFixed(1)} ${pUnit}`);
              }
              if (v.range && this._hass.states?.[v.range]) {
                const rng = Number(this._hass.states[v.range].state);
                const rUnit = this._hass.states[v.range].attributes?.unit_of_measurement || "km";
                if (Number.isFinite(rng) && rng > 0) telemetry.push(`${Math.round(rng)} ${rUnit}`);
              }
              primaryVehicle = {
                batteryPercent: Math.round(batVal),
                targetPercent: Number.isFinite(limitVal) ? Math.round(limitVal) : null,
                isCharging,
                rightText: telemetry.slice(0, 2).join(" · "),
              };
            }
          }
        }
        if (parts.length > 0) {
          subtitle = primaryVehicle?.isCharging
            ? `${translate("explore.vehicles_charging", language)} · ${parts.join(" · ")}`
            : parts.join(" · ");
        }
        if (primaryVehicle) {
          bentoWidget = {
            type: "vehicle_active",
            ...primaryVehicle,
          };
        }
      }

      const overrideSize = entry.id ? explorePrefs.exploreTileSizes[entry.id] : "";
      const isUserSized = Boolean(overrideSize && overrideSize !== "auto");
      let resolvedSize = "1x1";
      if (isBentoMode) {
        if (isUserSized) {
          resolvedSize = normalizeBentoSize(overrideSize);
        } else if (entry.bento_size) {
          resolvedSize = normalizeBentoSize(entry.bento_size);
        } else if (entry.featured) {
          resolvedSize = "2x2";
        }
        if (isPromotedWide && resolvedSize === "1x1" && !isUserSized) {
          resolvedSize = "2x1";
        }
      } else {
        resolvedSize = entry.featured ? "2x1" : "1x1";
      }

      return {
        ...entry,
        resolvedSize,
        bentoSize: resolvedSize,
        userBentoSize: isUserSized ? resolvedSize : "auto",
        isUserSized,
        canPromoteTo2x2: Boolean(entry.can_promote_to_2x2),
        subtitle,
        icon,
        color,
        showBadge,
        badgeColor,
        badgeIcon,
        featuredValue,
        featuredAlertLabel,
        featuredAlertTone,
        bentoKpi,
        bentoMeta,
        bentoAgendaEvents,
        bentoTodoBadge,
        bentoLightOffTarget,
        bentoWidget,
      };
    });

    // Balance Bento tiles using the selected packing mode ("off" | "smart" | "strict").
    if (isBentoMode) {
      balanceBentoGridSizes(visibleEntries, {
        columns: 2,
        packingMode: explorePrefs.explorePacking,
      });
      for (const entry of visibleEntries) {
        entry.resolvedSize = entry.bentoSize;
      }
    }

    const hiddenExploreCount = unpinnedCatalog.filter(
      (entry) => Boolean(entry?.id) && explorePrefs.exploreHidden.has(entry.id)
    ).length;

    const sig = `hidden_nav_grid|${isBentoMode ? "bento" : "compact"}|${explorePrefs.explorePacking}|${isEditMode ? 1 : 0}|${canUndoEditSession() ? 1 : 0}|${isPrefsSyncedToUser() ? 1 : 0}|${explorePrefs.hasDeviceOverrides ? 1 : 0}|${hiddenExploreCount}|${visibleEntries
      .map(
        (e) =>
          `${e.id || e.navigation_path}:${e.resolvedSize}:${e.isUserSized ? 1 : 0}:${e.title}:${e.subtitle}:${e.featuredValue}:${e.bentoKpi}:${e.bentoMeta}:${e.bentoTodoBadge}:${e.bentoWidget?.avgBrightnessPercent || ""}:${e.bentoWidget?.rangeText || ""}:${(e.bentoWidget?.hourlySlots || []).length}:${e.bentoWidget?.lastTriggeredText || ""}:${e.bentoWidget?.mediaTitle || ""}:${(e.bentoWidget?.slots || []).length}:${(e.bentoAgendaEvents || []).map((ev) => `${ev.summary}@${ev.whenLabel}`).join(";")}:${e.icon}:${e.color}:${e.showBadge ? e.badgeColor : ""}`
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

    if (!isEditMode && visibleEntries.length === 0) {
      if (this._wasEditMode) {
        hideFloatingEditDock("explore");
      }
      this._wasEditMode = false;
      this.hidden = true;
      this.style.display = "none";
      const existingRoot = this.shadowRoot.getElementById("mj-explore-grid-root");
      if (existingRoot) {
        existingRoot.innerHTML = "";
      } else {
        this.shadowRoot.innerHTML = "";
      }
      return;
    }

    const wasEditMode = this._wasEditMode;
    const didEditModeChange = isEditMode !== wasEditMode;
    const editLayoutSignature = isEditMode
      ? `${isBentoMode ? "bento" : "compact"}|${explorePrefs.explorePacking}|${visibleEntries
          .map((e) => `${e.id || e.navigation_path}:${e.resolvedSize}:${e.bentoFullRow ? 1 : 0}`)
          .join(",")}`
      : "";
    const didEditLayoutChange =
      isEditMode &&
      !didEditModeChange &&
      Boolean(this._lastEditLayoutSignature) &&
      editLayoutSignature !== this._lastEditLayoutSignature;
    const shouldAnimateFlip = didEditModeChange || didEditLayoutChange;
    const existingGridEl = this.shadowRoot.querySelector(".hidden-nav-grid");
    const preEditRects =
      shouldAnimateFlip && existingGridEl
        ? captureEditElementsRects(existingGridEl, "ha-card.hidden-nav-tile")
        : null;
    this._wasEditMode = isEditMode;
    this._lastEditLayoutSignature = editLayoutSignature;

    this.hidden = false;
    this.style.display = "";
    const styleMarkup = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        .hidden-nav-grid {
          position: relative;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-auto-flow: dense;
          gap: 8px;
          align-items: stretch;
          contain: layout style;
        }
        ha-card.hidden-nav-tile {
          position: relative;
          overflow: hidden;
          height: 56px;
          min-height: 56px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          cursor: pointer;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card.hidden-nav-tile.is-featured {
          grid-column: 1 / -1;
          height: auto;
          min-height: 74px;
          padding: 13px 14px;
          gap: 14px;
          background:
            linear-gradient(135deg, var(--featured-tint, rgba(3, 169, 244, 0.1)) 0%, transparent 65%),
            var(--ha-card-background, var(--card-background-color));
        }
        ha-card.hidden-nav-tile.is-tinted {
          background:
            linear-gradient(145deg, var(--featured-tint, rgba(3, 169, 244, 0.09)) 0%, transparent 72%),
            var(--ha-card-background, var(--card-background-color));
        }
        ha-card.hidden-nav-tile.is-featured .icon-circle {
          width: 44px;
          height: 44px;
          --mdc-icon-size: 24px;
        }
        ha-card.hidden-nav-tile.is-featured .tile-title {
          font-size: 14px;
          font-weight: 500;
        }
        .featured-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .featured-value {
          font-size: 14px;
          font-weight: 600;
          line-height: 1.22;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .featured-alert-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 22px;
          padding: 0 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
          line-height: 1;
          white-space: nowrap;
          --mdc-icon-size: 13px;
        }
        @container (max-width: 420px) {
          ha-card.hidden-nav-tile {
            gap: 10px;
            padding: 10px;
          }
          ha-card.hidden-nav-tile.is-featured {
            padding: 12px;
            gap: 12px;
          }
        }
        ${getNativeRippleSurfaceCss("ha-card.hidden-nav-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".bento-inline-action", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getBentoWidgetsCss({
          tileSelector: "ha-card.hidden-nav-tile",
          desktopTallMinHeight: "120px",
          mobileTallMinHeight: "108px",
        })}
        ${getChevronHoverCss("ha-card.hidden-nav-tile", ".chevron")}
        ha-card.hidden-nav-tile:active {
          transform: scale(0.985);
        }
        ha-card.hidden-nav-tile:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .icon-circle,
        .tile-icon-badge {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 0;
          line-height: 0;
          --mdc-icon-size: 20px;
        }
        .icon-circle ha-icon,
        .tile-icon-badge ha-icon {
          --ha-icon-display: block;
          display: block;
          width: var(--mdc-icon-size, 20px);
          height: var(--mdc-icon-size, 20px);
          font-size: 0;
          line-height: 0;
          transform-origin: center center;
        }
        .icon-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 11px;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        .tile-body,
        .tile-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .tile-title,
        .grid-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.22;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tile-subtitle,
        .grid-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.22;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .chevron {
          color: var(--secondary-text-color);
          opacity: 0.6;
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        ${getReducedMotionCss()}
        ${getBentoEditorCss({ tileSelector: "ha-card.hidden-nav-tile" })}
      </style>
    `;

    const bodyMarkup = `
      <div class="hidden-nav-grid ${isBentoMode && !isEditMode && explorePrefs.explorePacking === "off" ? "is-packing-off" : ""} ${isEditMode ? "is-editing-grid" : ""}">
        ${
          isEditMode && visibleEntries.length === 0
            ? `<div class="mj-edit-empty-state" style="grid-column: 1 / -1;">${escapeHtml(translateEditor("empty.tiles", language))}</div>`
            : visibleEntries
                .map((entry, entryIndex) => {
                  const colorSpec = COLOR_TOKENS[entry.color] || COLOR_TOKENS.primary;
                  const sizeToken = entry.resolvedSize || "1x1";
                  const isTallBento = sizeToken === "1x2" || sizeToken === "2x2";
                  const isFeatured = Boolean(entry.featured) && !isBentoMode && sizeToken === "2x1";
                  const badgeToken = COLOR_TOKENS[entry.badgeColor] || COLOR_TOKENS.yellow;
                  const badgeHtml =
                    entry.showBadge && !isFeatured && !isTallBento
                      ? `<span class="icon-badge" style="background: ${badgeToken.fg}; color: ${badgeToken.onFg || "#ffffff"};"><ha-icon icon="${escapeHtml(entry.badgeIcon || "mdi:exclamation")}"></ha-icon></span>`
                      : "";
                  const featuredAlertHtml = entry.featuredAlertLabel
                    ? `<span class="featured-alert-pill" style="background: ${badgeToken.bg}; color: ${badgeToken.fg};"><ha-icon icon="mdi:alert-outline"></ha-icon><span>${escapeHtml(entry.featuredAlertLabel)}</span></span>`
                    : "";

                  let cardInnerHtml = "";
                  let extraClasses = `bento-${sizeToken}`;
                  let inlineStyle = `--bento-accent-bg: ${colorSpec.bg}; --bento-accent-fg: ${colorSpec.fg}; --bento-wash: ${colorSpec.bg};`;

                  if (isBentoMode) {
                    if (isTallBento && entry.color !== "neutral") {
                      extraClasses += " bento-tinted";
                    }
                    cardInnerHtml = renderBentoTileInnerHtml({
                      item: {
                        name: entry.title || "",
                        subtitle: entry.subtitle || "",
                        icon: entry.icon || "mdi:chevron-right",
                        bentoSize: sizeToken,
                        bentoWidget: entry.bentoWidget,
                      },
                      accent: {
                        iconBg: colorSpec.bg,
                        fg: colorSpec.fg,
                      },
                      showChevron: !isEditMode,
                      lightsOffActionName: "explore_lights_off",
                      lightsOffTarget: String(entryIndex),
                      labels: {
                        allOff: translate("explore.lights_turn_off", language),
                        play: translate("explore.media_play", language),
                        pause: translate("explore.media_pause", language),
                        sparklineAria: translate("explore.energy_sparkline_aria", language),
                        now: translate("explore.now", language),
                        calendarEmpty: translate("explore.calendar_empty", language),
                      },
                    });
                  } else {
                    if (isFeatured) {
                      extraClasses += " is-featured";
                      inlineStyle += ` --featured-tint: ${colorSpec.bg};`;
                    }
                    const featuredRightHtml = isFeatured
                      ? `<div class="featured-right">${featuredAlertHtml}${entry.featuredValue ? `<span class="featured-value">${escapeHtml(entry.featuredValue)}</span>` : ""}${!isEditMode ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>` : ""}</div>`
                      : !isEditMode
                        ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>`
                        : "";
                    cardInnerHtml = `
                      <span class="icon-circle" style="background: ${colorSpec.bg}; color: ${colorSpec.fg};">
                        <ha-icon icon="${escapeHtml(entry.icon || "mdi:chevron-right")}"></ha-icon>
                        ${badgeHtml}
                      </span>
                      <div class="tile-body">
                        <div class="tile-title">${escapeHtml(entry.title || "")}</div>
                        ${entry.subtitle ? `<div class="tile-subtitle">${escapeHtml(entry.subtitle)}</div>` : ""}
                      </div>
                      ${featuredRightHtml}
                    `;
                  }

                  const editKey = entry.id || entry.navigation_path || "";
                  const userSizeToken = entry.isUserSized
                    ? entry.userBentoSize || sizeToken
                    : "auto";
                  const editOverlaysHtml =
                    isEditMode && editKey
                      ? renderTileEditOverlaysHtml({
                          key: editKey,
                          label: entry.title || editKey,
                          sizeToken,
                          userSizeToken,
                          isUserSized: Boolean(entry.isUserSized),
                          isStandbyPreview: false,
                          showSizeControls: isBentoMode,
                          language,
                        })
                      : "";

                  return `
                    <ha-card
                      class="hidden-nav-tile ${extraClasses} ${isEditMode ? `is-editing ${!isBentoMode ? "is-compact-edit" : ""}` : ""}"
                      style="${inlineStyle}"
                      data-nav-path="${escapeHtml(entry.navigation_path || "")}"
                      data-bento-size="${sizeToken}"
                      data-user-size="${escapeHtml(userSizeToken)}"
                      ${editKey ? `data-edit-key="${escapeHtml(editKey)}"` : ""}
                      role="${isEditMode ? "group" : "button"}"
                      tabindex="0"
                      aria-label="${escapeHtml(entry.title || "")}"
                    >
                      ${isEditMode ? `<div class="tile-content-wrap" style="display:contents;">${cardInnerHtml}</div>${editOverlaysHtml}` : `<ha-ripple></ha-ripple>${cardInnerHtml}`}
                    </ha-card>
                  `;
                })
                .join("")
        }
      </div>
    `;

    renderWithPersistentStyle(this.shadowRoot, "mj-explore-grid-root", styleMarkup, bodyMarkup);

    const nextGridEl = this.shadowRoot.querySelector(".hidden-nav-grid");
    if (shouldAnimateFlip && preEditRects && nextGridEl) {
      animateEditModeTransition(nextGridEl, "ha-card.hidden-nav-tile", preEditRects, {
        isEnteringEdit: didEditModeChange && isEditMode,
        durationMs: didEditLayoutChange ? 260 : 320,
      });
    }

    if (isEditMode) {
      const toolbarHtml = renderEditToolbarHtml({
        scope: "explore",
        language,
        style: isBentoMode ? "bento" : "compact",
        packingMode: explorePrefs.explorePacking,
        hiddenCount: hiddenExploreCount,
        hasOverrides: explorePrefs.hasDeviceOverrides,
        canUndo: canUndoEditSession(),
        isSyncedToUser: isPrefsSyncedToUser(),
      });
      syncFloatingEditDock({
        scope: "explore",
        hostElement: this,
        toolbarHtml,
        callbacks: {
          onStyleChange: (nextStyle) => {
            writeBentoPrefs({ ...readBentoPrefs(), explore_style: nextStyle });
          },
          onPackingChange: (nextPacking) => {
            writeBentoPrefs({ ...readBentoPrefs(), explore_packing: nextPacking });
          },
          onToggleSyncScope: () => {
            togglePrefsSyncScope(this._hass);
          },
          onOpenAdd: () => {
            openAddItemsDialog({
              mode: "explore",
              hass: this._hass,
              language,
              yamlExplore: this._config,
              availableExploreRoutes: unpinnedCatalog
                .filter((entry) => Boolean(entry?.id))
                .map((entry) => ({
                  id: entry.id,
                  title: entry.title,
                  icon: entry.icon,
                  color: entry.color,
                })),
            });
          },
          onUndo: () => {
            undoLastEditStep();
          },
          onReset: () => {
            resetBentoPrefs("explore");
          },
          onDone: () => {
            commitEditMode();
          },
        },
      });

      const gridElement = nextGridEl;
      const hiddenKeysList = Array.from(explorePrefs.exploreHidden);
      const entryByEditKey = new Map(
        visibleEntries.map((entry, idx) => [entry.id || entry.navigation_path || "", { entry, idx }])
      );
      this._editControllerCleanup = attachBentoGridEditor({
        shadowRoot: this.shadowRoot,
        gridElement,
        hostElement: this,
        language,
        itemSelector: "ha-card.hidden-nav-tile.is-editing",
        showSizeControls: isBentoMode,
        onGestureStateChange: (isActive) => {
          this._isEditGestureActive = isActive;
          if (!isActive && this._hasPendingRender) {
            this._hasPendingRender = false;
            this._render(false);
          }
        },
        onHide: (hideKey) => {
          const nextHidden = new Set(explorePrefs.exploreHidden);
          nextHidden.add(hideKey);
          writeBentoPrefs({ ...readBentoPrefs(), explore_hidden: Array.from(nextHidden) });
        },
        onSizeSelect: (sizeKey, selectedSize) => {
          const prev = readBentoPrefs();
          const nextSizes = {
            ...(prev.explore_tile_sizes && typeof prev.explore_tile_sizes === "object"
              ? prev.explore_tile_sizes
              : {}),
            [sizeKey]: selectedSize,
          };
          writeBentoPrefs({ ...prev, explore_tile_sizes: nextSizes });
        },
        onResizePreview: (tileElement, sizeKey, previewSize) => {
          if (!isBentoMode) return;
          const record = entryByEditKey.get(sizeKey);
          const contentWrap = tileElement.querySelector(".tile-content-wrap");
          if (!record || !contentWrap) return;
          const { entry, idx } = record;
          const colorSpec = COLOR_TOKENS[entry.color] || COLOR_TOKENS.primary;
          contentWrap.innerHTML = renderBentoTileInnerHtml({
            item: {
              name: entry.title || "",
              subtitle: entry.subtitle || "",
              icon: entry.icon || "mdi:chevron-right",
              bentoSize: previewSize,
              bentoWidget: entry.bentoWidget,
            },
            accent: {
              iconBg: colorSpec.bg,
              fg: colorSpec.fg,
            },
            showChevron: false,
            lightsOffActionName: "explore_lights_off",
            lightsOffTarget: String(idx),
            labels: {
              allOff: translate("explore.lights_turn_off", language),
              play: translate("explore.media_play", language),
              pause: translate("explore.media_pause", language),
              sparklineAria: translate("explore.energy_sparkline_aria", language),
              now: translate("explore.now", language),
              calendarEmpty: translate("explore.calendar_empty", language),
            },
          });
        },
        onResizeCommit: (sizeKey, snappedSize) => {
          const prev = readBentoPrefs();
          const nextSizes = {
            ...(prev.explore_tile_sizes && typeof prev.explore_tile_sizes === "object"
              ? prev.explore_tile_sizes
              : {}),
            [sizeKey]: snappedSize,
          };
          writeBentoPrefs({ ...prev, explore_tile_sizes: nextSizes });
        },
        onReorderCommit: (nextVisibleOrder) => {
          writeBentoPrefs({
            ...readBentoPrefs(),
            explore_order: [...nextVisibleOrder, ...hiddenKeysList],
          });
        },
      });
      return;
    }

    if (wasEditMode) {
      hideFloatingEditDock("explore");
    }

    this.shadowRoot.querySelectorAll("[data-bento-action='explore_lights_off']").forEach((btnEl) => {
      const entryIdx = Number(btnEl.getAttribute("data-bento-target"));
      const target = visibleEntries[entryIdx]?.bentoLightOffTarget;
      const runTurnOff = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (!this._hass || !target) return;
        triggerHaptic("light");
        void safeCallService(this._hass, "light", "turn_off", { entity_id: target });
      };
      btnEl.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      btnEl.addEventListener("click", runTurnOff);
      btnEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          runTurnOff(ev);
        }
      });
    });

    this.shadowRoot.querySelectorAll("[data-bento-action='media_play_pause']").forEach((btnEl) => {
      const entityId = btnEl.getAttribute("data-bento-target");
      const runToggle = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (!this._hass || !entityId) return;
        triggerHaptic("light");
        void safeCallService(this._hass, "media_player", "media_play_pause", { entity_id: entityId });
      };
      btnEl.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      btnEl.addEventListener("click", runToggle);
      btnEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          runToggle(ev);
        }
      });
    });

    this.shadowRoot.querySelectorAll("[data-bento-action='todo_complete']").forEach((btnEl) => {
      const actionTarget = btnEl.getAttribute("data-bento-target") || "";
      const runComplete = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const sepIdx = actionTarget.indexOf("||");
        if (!this._hass || sepIdx <= 0) return;
        const todoId = actionTarget.slice(0, sepIdx);
        const itemKey = actionTarget.slice(sepIdx + 2);
        const todoEntry = visibleEntries.find((entry) => entry.live_metric === "todo");
        const todoIds = todoEntry?.bentoWidget?.todoIds || [todoId];
        triggerHaptic("light");
        markTodoItemCompletedLocally(todoIds, todoId, itemKey);
        void safeCallService(this._hass, "todo", "update_item", {
          entity_id: todoId,
          item: itemKey,
          status: "completed",
        });
        this._render(true);
      };
      btnEl.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      btnEl.addEventListener("click", runComplete);
      btnEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          runComplete(ev);
        }
      });
    });

    this.shadowRoot.querySelectorAll("ha-card.hidden-nav-tile").forEach((cardEl) => {
      const path = cardEl.getAttribute("data-nav-path");
      if (!path) return;
      cardEl.addEventListener("click", (clickEvent) => {
        if (clickEvent.target?.closest?.(".bento-inline-action")) {
          return;
        }
        navigateToTarget(path);
      });
      cardEl.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          navigateToTarget(path);
        }
      });
    });
  }

  _render(force = false) {
    if (!this.shadowRoot) {
      return;
    }
    if (this._config?.mode === "hidden_nav_grid") {
      this._renderHiddenNavGrid(force);
      return;
    }
    if (this._config?.mode === "system_status_pills") {
      this._renderSystemStatusPills(force);
      return;
    }

    const {
      subtitle,
      icon,
      color,
      showBadge,
      badgeColor,
      badgeIcon,
      badgeCount,
      hasUnseenAttention,
    } = this._resolvePresentation();
    const signature = [
      this._config.title,
      subtitle,
      icon,
      color,
      showBadge ? 1 : 0,
      badgeColor,
      badgeIcon,
      badgeCount,
      hasUnseenAttention ? 1 : 0,
      this._config.navigation_path,
      this._config.show_chevron !== false ? 1 : 0,
    ].join("|");
    if (!force && signature === this._lastSignature) {
      return;
    }
    this._lastSignature = signature;

    const colorSpec = COLOR_TOKENS[color] || COLOR_TOKENS.neutral;
    const isClickable = Boolean(this._config.navigation_path);
    const hasBadge = showBadge || badgeCount > 0 || Boolean(badgeIcon);
    const badgeToken = COLOR_TOKENS[badgeColor] || COLOR_TOKENS[color] || COLOR_TOKENS.orange;
    const badgeForeground = badgeToken.onFg || "#ffffff";
    const badgeHtml = hasBadge
      ? badgeIcon
        ? `<span class="icon-badge icon" style="background: ${badgeToken.fg}; color: ${badgeForeground};"><ha-icon icon="${escapeHtml(badgeIcon)}"></ha-icon></span>`
        : badgeCount > 0
          ? `<span class="icon-badge count" style="background: ${badgeToken.fg}; color: ${badgeForeground};">${badgeCount > 99 ? "99+" : badgeCount}</span>`
          : `<span class="icon-badge dot" style="background: ${badgeToken.fg};"></span>`
      : "";
    const subtitleHtml = subtitle
      ? `<div class="tile-subtitle">${escapeHtml(subtitle)}</div>`
      : "";
    const chevronHtml =
      isClickable && this._config.show_chevron !== false
        ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>`
        : "";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100%;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ha-card {
          height: 100%;
          min-height: 56px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          cursor: ${isClickable ? "pointer" : "default"};
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss("ha-card.clickable", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        ${getChevronHoverCss("ha-card.clickable", ".chevron")}
        ha-card.clickable:active {
          transform: scale(0.985);
        }
        ha-card.clickable:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .icon-circle {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: ${colorSpec.bg};
          color: ${colorSpec.fg};
          --mdc-icon-size: 20px;
        }
        .icon-circle.has-attention::after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 2px solid ${badgeToken.fg};
          pointer-events: none;
          animation: mjAttentionRing 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        ${getReducedMotionCss()}
        .icon-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        .icon-badge.dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        .icon-badge.icon {
          width: 17px;
          height: 17px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 13px;
        }
        .icon-badge.count {
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          color: #ffffff;
          font-size: 10px;
          font-weight: 700;
          line-height: 17px;
          text-align: center;
        }
        .tile-body {
          flex: 1 1 auto;
          min-width: 0;
        }
        .tile-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tile-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.3;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
      </style>
      <ha-card
        class="${isClickable ? "clickable" : ""}"
        tabindex="${isClickable ? "0" : "-1"}"
        role="${isClickable ? "button" : "region"}"
        aria-label="${escapeHtml(this._config.title)}"
      >
        ${isClickable ? `<ha-ripple></ha-ripple>` : ""}
        <div class="icon-circle ${hasUnseenAttention ? "has-attention" : ""}">
          <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
          ${badgeHtml}
        </div>
        <div class="tile-body">
          <div class="tile-title">${escapeHtml(this._config.title)}</div>
          ${subtitleHtml}
        </div>
        ${chevronHtml}
      </ha-card>
    `;

    if (isClickable) {
      const cardElement = this.shadowRoot.querySelector("ha-card");
      const handleNavigate = () => {
        if (this._currentAttentionKey && this._currentAttentionFingerprint) {
          markAttentionSeen(this._currentAttentionKey, this._currentAttentionFingerprint);
        }
        if (this._config.live_metric === "low_batteries" && badgeCount > 0) {
          setBatteriesFilterHandoff("low", { ttlMs: 5000 });
        }
        navigateToTarget(this._config.navigation_path);
      };
      cardElement?.addEventListener("click", handleNavigate);
      cardElement?.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleNavigate();
        }
      });
    }
  }
}

if (!customElements.get("mj-nav-tile-card")) {
  customElements.define("mj-nav-tile-card", MjNavTileCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-nav-tile-card")) {
  window.customCards.push({
    type: "mj-nav-tile-card",
    name: "MJ Navigation tile",
    description: "Native tile-style navigation and summary card with semantic icon badge and chevron.",
    preview: true,
  });
}
