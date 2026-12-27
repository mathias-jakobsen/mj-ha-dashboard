/**
 * MJ Quick Launcher Card (v11)
 * Native Home Assistant frameless quick-action pills and dynamic live launcher grid
 * inspired by Bubble Quick Launcher, rendered 100% with Home Assistant's native visual tokens.
 *
 * Features:
 * - Three native layouts:
 *   - "pills": Frameless floating pill chips directly on the dashboard canvas (ideal for rooms & vehicle commands).
 *   - "grid": Compact responsive launcher tiles with icon badge, title, live subtitle, and active tint (ideal for mobile Home top bar).
 *   - "sidebar": Smart 2-column dense grid inside a framed card where short tiles pair side-by-side and longer-text tiles span full width (ideal for desktop Home right sidebar).
 * - Short-tap and 520 ms long-press (hold) actions with scroll cancellation and native haptic feedback.
 * - Live dynamic tile kinds (active_lights, active_media, energy_price, covers, heating, cameras,
 *   vehicles_attention, vehicle_preheat, calendar, alerts) that appear and disappear reactively in real time.
 * - Strictly respects Home Assistant hidden/disabled entity & device registry states.
 * - Native getConfigForm(), getStubConfig(), getGridOptions(), and en / da i18n.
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
import { openMediaPlayerPopup } from "./shared/media_player_popup.js";
import { resolveTvVolumeTarget } from "./shared/music_playback.js";
import { buildDemoRightNowTile } from "./shared/bento_demo.js";
import {
  EDIT_MODE_EVENT_NAME,
  attachBentoGridEditor,
  bindEditToolbar,
  canUndoEditSession,
  commitEditMode,
  getActiveEditScope,
  getBentoEditorCss,
  getShowStandbyPreviews,
  mergeVisibleOrderPreservingUnlisted,
  renderEditToolbarHtml,
  renderTileEditOverlaysHtml,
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
  resolveEffectiveRightNowPrefs,
  resolveRightNowCatalogEntry,
  writeBentoPrefs,
} from "./shared/right_now_customizer.js";
import {
  PREFS_SYNC_EVENT_NAME,
  ensureDashboardPrefsSynced,
  isPrefsSyncedToUser,
  togglePrefsSyncScope,
} from "./shared/dashboard_prefs_sync.js";
import {
  ATTENTION_SEEN_EVENT_NAME,
  buildWeatherAlertFingerprint,
  clearAttentionPrefix,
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
  ensureTodoItemsCached,
  markTodoItemCompletedLocally,
  resolveTodoPreview,
} from "../strategy/helpers/todo.js";
import {
  clearPlayerActivityHistory,
  deletePlayingSnapshot,
  evaluatePausedOrIdlePlayer,
  getPlayingSnapshot,
  isTvAudioPassthrough,
  markTvPassthroughSeen,
  recordActiveMediaPlayer,
  resolveSoonestPausedExpiry,
  setPausedMediaRecord,
  suppressTransferredIdlePlayers,
} from "../strategy/helpers/media_activity.js";
import {
  createUnavailableFilterContext,
  countGroupedUnavailableItems,
  createVehicleUnavailableMatcher,
  evaluateUnavailableCooldown,
  isVehicleEntityForUnavailable,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
import { setBatteriesFilterHandoff } from "../strategy/helpers/storage.js";
import { resolveTvAppPresentation } from "../strategy/helpers/tv_apps.js";
import {
  evaluateVehicleClimateZoneEligibility,
  resolveVehiclePlugAndChargeState,
} from "../strategy/helpers/vehicles.js";
import {
  collectHomeRelevantWeatherAlerts,
  ensureWeatherForecastsCached,
  getAlertIcon,
  getAlertLevelStyle,
  resolveWeatherConditionIcon,
  resolveWeatherTileForecast,
  setWeatherLocationHandoff,
} from "../strategy/helpers/weather.js";
import {
  attachStripOverflowFade,
  bindAxisLockedSlider,
  dispatchNativeHassAction,
  escapeHtml,
  navigateToDashboardPath,
  openMoreInfo as dispatchMoreInfo,
  resolveCardLanguage as resolveLanguage,
  resolveEntityDisplayName,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Quick launcher",
    "card.description": "Native-look frameless quick launcher pills and dynamic live status grid.",
    "empty.no_items": "No quick actions configured",
    "editor.title": "Title (optional)",
    "editor.layout": "Layout",
    "editor.bento_style": "Tile style",
    "editor.packing": "Grid packing",
    "editor.show_quick_scenes": "Show quick scenes row",
    "editor.card_surface": "Wrap in card background",
    "editor.wrap_on_desktop": "Wrap pills on wider screens",
    "live.active_lights": "Lights",
    "live.lights_on_count": "{count} on",
    "live.all_lights_off": "All off",
    "live.lights_turn_off_all": "All off",
    "live.playing_now": "Media",
    "live.media_active_count": "{count} active",
    "live.media_more_active": "+{count}",
    "live.media_playing": "Playing",
    "live.media_paused": "Paused",
    "live.media_on": "On",
    "live.media_play": "Play",
    "live.media_pause": "Pause",
    "live.media_prev": "Previous track",
    "live.media_next": "Next track",
    "live.media_vol_down": "Volume down",
    "live.media_vol_up": "Volume up",
    "live.media_volume": "Volume",
    "live.media_mute": "Mute",
    "live.media_unmute": "Unmute",
    "live.media_muted": "Muted",
    "live.media_power_off": "Turn off",
    "live.energy_price": "Electricity",
    "live.energy_sparkline_aria": "Upcoming electricity prices",
    "live.cheap_now": "Cheap now",
    "live.cheapest_window_now": "Cheapest window now",
    "live.lowest_at": "Lowest {time}",
    "live.cheapest_window_at": "Best {time}",
    "live.blinds": "Blinds",
    "live.blinds_count": "{count} blinds",
    "live.blinds_open_count": "{count} open",
    "live.blinds_all_closed": "All closed",
    "live.heating": "Heating",
    "live.heating_rooms_count": "{count} active",
    "live.heating_active": "Heating",
    "live.cameras": "Cameras",
    "live.cameras_count": "{count} live",
    "live.cameras_online_ratio": "{online}/{total} live",
    "live.cameras_offline": "Offline",
    "live.camera_activity": "Activity detected",
    "live.vehicle_charging": "Charging",
    "live.vehicle_climate_on": "Climate on",
    "live.vehicle_unlocked": "Unlocked",
    "live.vehicle_open": "Open",
    "live.vehicle_eta": "ETA {time}",
    "live.vehicle_eta_distance": "ETA {time} · {distance}",
    "live.vehicle_plug_in": "{level}% · Plug in",
    "live.vehicle_plug_in_cheap": "{level}% · Cheap power",
    "live.vehicles_attention_count": "{count} vehicles",
    "live.preheat_vehicle": "Preheat vehicle",
    "live.preheat_outside": "{temp} outside",
    "live.preheat_before_event": "{temp} · Before {time}",
    "live.calendar": "Calendar",
    "live.calendar_now": "Now",
    "live.calendar_all_day": "All day",
    "live.calendar_tomorrow": "Tomorrow {time}",
    "live.calendar_tomorrow_all_day": "Tomorrow · All day",
    "live.calendar_more_today": "+{count} today",
    "live.alert": "Alert",
    "live.alerts_count": "{count} active",
    "live.weather_alert": "Weather warning",
    "live.weather_alerts_count": "{count} warnings",
    "live.weather_level_yellow": "Yellow",
    "live.weather_level_orange": "Orange",
    "live.weather_level_red": "Red",
    "live.perimeter": "Doors & safety",
    "live.perimeter_clear": "All closed",
    "live.perimeter_open": "{count} open",
    "live.presence": "Indoor activity",
    "live.outdoor_activity": "Outdoor activity",
    "live.presence_quiet": "Quiet",
    "live.presence_active": "{count} active",
    "live.indoor_air": "Indoor air",
    "live.indoor_climate": "Indoor climate",
    "live.security_status": "Security",
    "live.security_secure": "All secure",
    "live.security_open_one": "1 open",
    "live.security_open_many": "{count} open",
    "live.security_alert_one": "1 alert",
    "live.security_alert_many": "{count} alerts",
    "live.security_locked": "Locked",
    "live.security_unlocked": "{count} unlocked",
    "live.security_cameras_short": "{count} cameras",
    "live.weather_now": "Weather",
    "live.weather_feels_like": "Feels like {temp}",
    "live.weather_high_low": "H: {high}° · L: {low}°",
    "live.rain_now": "Rain now",
    "live.snow_now": "Snow now",
    "live.rain_soon": "Rain soon",
    "live.snow_soon": "Snow soon",
    "live.rain_stops_at": "Stops ~{time}",
    "live.rain_continuing": "Continuing",
    "live.rain_from": "From {time}",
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
    "live.todo_list": "To-do",
    "live.todo_count_one": "1 task",
    "live.todo_count_many": "{count} tasks",
    "live.todo_all_done": "All clear",
    "live.todo_complete": "Mark complete",
    "toast.todo_completed": "Completed: {name}",
    "live.action_open_all": "Open all",
    "live.action_close_all": "Close all",
    "live.action_start_fan": "Start fan",
    "live.action_stop": "Stop",
    "live.action_dock": "Dock",
    "live.action_lock": "Lock",
    "live.action_preheat": "Preheat",
    "live.now": "Now",
    "live.high_humidity": "{value}% humidity",
    "live.high_pm25": "PM2.5 {value}",
    "live.high_co2": "CO2 {value} ppm",
    "live.high_aqi": "AQI {value}",
    "live.appliances": "Appliances",
    "live.appliances_active_count": "{count} active",
    "live.appliance_running": "Running",
    "live.appliance_cleaning": "Cleaning",
    "live.appliance_mowing": "Mowing",
    "live.appliance_returning": "Returning",
    "live.system": "System",
    "live.low_battery": "Low battery",
    "live.low_battery_single": "{level}% left",
    "live.low_battery_multi": "{count} low · {level}%",
    "live.low_battery_summary": "{count} low battery",
    "live.updates": "Updates",
    "live.updates_ready": "{count} ready",
    "live.update_ready_single": "Update ready",
    "live.updates_summary": "{count} updates",
    "live.unavailable": "Unavailable",
    "live.unavailable_count": "{count} offline",
    "live.offline_single": "Offline",
    "live.backup_issue": "Backup",
    "live.backup_error": "Check backup",
    "live.system_attention_count": "{count} need attention",
    "toast.action_sent": "Sent: {name}",
    "toast.preheat_sent": "Preheat sent to {name}",
    "toast.turned_on": "Started: {name}",
    "toast.turned_off": "Stopped: {name}",
    "confirm.preheat_vehicle": "Start preheating {name}?",
  },
  da: {
    "card.name": "MJ Hurtigstarter",
    "card.description": "Rammeløse hurtigknapper og dynamisk live-statusgrid i native stil.",
    "empty.no_items": "Ingen hurtighandlinger konfigureret",
    "editor.title": "Titel (valgfrit)",
    "editor.layout": "Layout",
    "editor.bento_style": "Flisestil",
    "editor.packing": "Grid-pakning",
    "editor.show_quick_scenes": "Vis hurtig-scener nederst",
    "editor.card_surface": "Vis kortbaggrund omkring række",
    "editor.wrap_on_desktop": "Ombryd knapper på bredere skærme",
    "live.active_lights": "Lys",
    "live.lights_on_count": "{count} tændt",
    "live.all_lights_off": "Alt slukket",
    "live.lights_turn_off_all": "Sluk alle",
    "live.playing_now": "Medier",
    "live.media_active_count": "{count} aktive",
    "live.media_more_active": "+{count}",
    "live.media_playing": "Afspiller",
    "live.media_paused": "Sat på pause",
    "live.media_on": "Tændt",
    "live.media_play": "Afspil",
    "live.media_pause": "Pause",
    "live.media_prev": "Forrige nummer",
    "live.media_next": "Næste nummer",
    "live.media_vol_down": "Skru ned",
    "live.media_vol_up": "Skru op",
    "live.media_volume": "Lydstyrke",
    "live.media_mute": "Lyd fra",
    "live.media_unmute": "Lyd til",
    "live.media_muted": "Lydløs",
    "live.media_power_off": "Sluk",
    "live.energy_price": "Elpris",
    "live.energy_sparkline_aria": "Kommende elpriser",
    "live.cheap_now": "Billig nu",
    "live.cheapest_window_now": "Billigste vindue nu",
    "live.lowest_at": "Billigst {time}",
    "live.cheapest_window_at": "Bedst {time}",
    "live.blinds": "Gardiner",
    "live.blinds_count": "{count} gardiner",
    "live.blinds_open_count": "{count} åbne",
    "live.blinds_all_closed": "Alle lukket",
    "live.heating": "Varme",
    "live.heating_rooms_count": "{count} aktive",
    "live.heating_active": "Opvarmer",
    "live.cameras": "Kameraer",
    "live.cameras_count": "{count} live",
    "live.camera_activity": "Aktivitet registreret",
    "live.vehicle_charging": "Lader",
    "live.vehicle_climate_on": "Klima tændt",
    "live.vehicle_unlocked": "Ulåst",
    "live.vehicle_open": "Åben",
    "live.vehicle_eta": "Ankomst {time}",
    "live.vehicle_eta_distance": "Ankomst {time} · {distance}",
    "live.vehicle_plug_in": "{level}% · Tilslut oplader",
    "live.vehicle_plug_in_cheap": "{level}% · Billig strøm",
    "live.vehicles_attention_count": "{count} biler",
    "live.preheat_vehicle": "Forvarm bil",
    "live.preheat_outside": "{temp} ude",
    "live.preheat_before_event": "{temp} · Før {time}",
    "live.calendar": "Kalender",
    "live.calendar_now": "Nu",
    "live.calendar_all_day": "Hele dagen",
    "live.calendar_tomorrow": "I morgen {time}",
    "live.calendar_tomorrow_all_day": "I morgen · Hele dagen",
    "live.calendar_more_today": "+{count} i dag",
    "live.alert": "Advarsel",
    "live.alerts_count": "{count} aktive",
    "live.weather_alert": "Vejrvarsel",
    "live.weather_alerts_count": "{count} varsler",
    "live.weather_level_yellow": "Gul",
    "live.weather_level_orange": "Orange",
    "live.weather_level_red": "Rød",
    "live.perimeter": "Døre & sikkerhed",
    "live.perimeter_clear": "Alt lukket",
    "live.perimeter_open": "{count} åbne",
    "live.presence": "Indendørs aktivitet",
    "live.outdoor_activity": "Udendørs aktivitet",
    "live.presence_quiet": "Stille",
    "live.presence_active": "{count} aktive",
    "live.indoor_air": "Indeklima",
    "live.indoor_climate": "Indeklima",
    "live.security_status": "Sikkerhed",
    "live.security_secure": "Alt sikret",
    "live.security_open_one": "1 åben",
    "live.security_open_many": "{count} åbne",
    "live.security_alert_one": "1 alarm",
    "live.security_alert_many": "{count} alarmer",
    "live.security_locked": "Låst",
    "live.security_unlocked": "{count} ulåst",
    "live.security_cameras_short": "{count} kameraer",
    "live.weather_now": "Vejr",
    "live.weather_feels_like": "Føles som {temp}",
    "live.todo_list": "Opgaver",
    "live.todo_count_one": "1 opgave",
    "live.todo_count_many": "{count} opgaver",
    "live.todo_all_done": "Alt udført",
    "live.action_open_all": "Åbn alle",
    "live.action_close_all": "Luk alle",
    "live.action_start_fan": "Start blæser",
    "live.action_stop": "Stop",
    "live.action_dock": "Kør hjem",
    "live.action_lock": "Lås",
    "live.action_preheat": "Forvarm",
    "live.now": "Nu",
    "live.high_humidity": "{value}% fugt",
    "live.high_pm25": "PM2.5 {value}",
    "live.high_co2": "CO2 {value} ppm",
    "live.high_aqi": "AQI {value}",
    "live.appliances": "Apparater",
    "live.appliances_active_count": "{count} aktive",
    "live.appliance_running": "Aktiv",
    "live.appliance_cleaning": "Rengør",
    "live.appliance_mowing": "Klipper",
    "live.appliance_returning": "Kører hjem",
    "live.system": "System",
    "live.low_battery": "Lavt batteri",
    "live.low_battery_single": "{level}% tilbage",
    "live.low_battery_multi": "{count} lave · {level}%",
    "live.low_battery_summary": "{count} lavt batteri",
    "live.updates": "Opdateringer",
    "live.updates_ready": "{count} klar",
    "live.update_ready_single": "Opdatering klar",
    "live.updates_summary": "{count} opdateringer",
    "live.unavailable": "Utilgængelige",
    "live.unavailable_count": "{count} offline",
    "live.offline_single": "Offline",
    "live.backup_issue": "Backup",
    "live.backup_error": "Tjek backup",
    "live.system_attention_count": "{count} kræver fokus",
    "toast.action_sent": "Sendt: {name}",
    "toast.preheat_sent": "Forvarmning sendt til {name}",
    "toast.turned_on": "Startet: {name}",
    "toast.turned_off": "Stoppet: {name}",
    "toast.todo_completed": "Fuldført: {name}",
    "confirm.preheat_vehicle": "Start forvarmning af {name}?",
    "live.cameras_online_ratio": "{online}/{total} live",
    "live.cameras_offline": "Offline",
    "live.weather_high_low": "H: {high}° · L: {low}°",
    "live.rain_now": "Regner nu",
    "live.snow_now": "Sner nu",
    "live.rain_soon": "Regn snart",
    "live.snow_soon": "Sne snart",
    "live.rain_stops_at": "Slutter ca. {time}",
    "live.rain_continuing": "Fortsætter",
    "live.rain_from": "Fra {time}",
    "live.todo_complete": "Marker som fuldført",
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

const ACCENT_STYLES = {
  neutral: {
    iconBg: "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)",
    activeBg: "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14)",
    activeBorder: "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.3)",
    fg: "var(--secondary-text-color)",
  },
  primary: {
    iconBg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.14)",
    activeBg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)",
    activeBorder: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)",
    fg: "var(--primary-color, #03a9f4)",
  },
  amber: {
    iconBg: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18)",
    activeBg: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.16)",
    activeBorder: "rgba(var(--rgb-state-light-color, 255, 193, 7), 0.42)",
    fg: "var(--state-light-active-color, #ffc107)",
  },
  green: {
    iconBg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",
    activeBg: "rgba(var(--rgb-success-color, 76, 175, 80), 0.16)",
    activeBorder: "rgba(var(--rgb-success-color, 76, 175, 80), 0.42)",
    fg: "var(--success-color, #4caf50)",
  },
  red: {
    iconBg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",
    activeBg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)",
    activeBorder: "rgba(var(--rgb-error-color, 244, 67, 54), 0.42)",
    fg: "var(--error-color, #f44336)",
  },
  orange: {
    iconBg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",
    activeBg: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)",
    activeBorder: "rgba(var(--rgb-warning-color, 255, 152, 0), 0.42)",
    fg: "var(--warning-color, #ff9800)",
  },
  blue: {
    iconBg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",
    activeBg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.16)",
    activeBorder: "rgba(var(--rgb-info-color, 3, 169, 244), 0.42)",
    fg: "var(--info-color, #03a9f4)",
  },
  purple: {
    iconBg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",
    activeBg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.16)",
    activeBorder: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.42)",
    fg: "var(--purple-color, #ab47bc)",
  },
  indigo: {
    iconBg: "rgba(63, 81, 181, 0.16)",
    activeBg: "rgba(63, 81, 181, 0.14)",
    activeBorder: "rgba(92, 107, 192, 0.42)",
    fg: "var(--indigo-color, #3f51b5)",
  },
  teal: {
    iconBg: "rgba(38, 166, 154, 0.18)",
    activeBg: "rgba(38, 166, 154, 0.16)",
    activeBorder: "rgba(38, 166, 154, 0.45)",
    fg: "#26a69a",
  },
};

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function defaultIconForDomain(domain) {
  const domainIcons = {
    scene: "mdi:palette-outline",
    script: "mdi:play-circle-outline",
    light: "mdi:lightbulb-outline",
    switch: "mdi:toggle-switch-outline",
    input_boolean: "mdi:toggle-switch-outline",
    input_select: "mdi:form-select",
    button: "mdi:gesture-tap-button",
    climate: "mdi:thermostat",
    cover: "mdi:blinds",
    media_player: "mdi:speaker",
    vacuum: "mdi:robot-vacuum",
    camera: "mdi:cctv",
    calendar: "mdi:calendar",
  };
  return domainIcons[domain] || "mdi:lightning-bolt-outline";
}

function getDeviceChainForId(hass, startDeviceId) {
  const chain = [];
  const seen = new Set();
  let currentId = startDeviceId || null;
  let depth = 0;
  while (currentId && !seen.has(currentId) && depth < 6) {
    seen.add(currentId);
    const dev = hass?.devices?.[currentId];
    if (!dev) break;
    chain.push(dev);
    currentId = dev.parent_device_id || null;
    depth += 1;
  }
  return chain;
}

function resolveEntityAreaWithParents(hass, entityEntry) {
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  const chain = getDeviceChainForId(hass, entityEntry?.device_id);
  return chain.find((dev) => dev.area_id)?.area_id || null;
}

function isEntityVisible(hass, entityId, excludedSet) {
  if (!entityId || excludedSet.has(entityId)) {
    return false;
  }
  if (!hass?.states?.[entityId]) {
    return false;
  }
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry) {
    if (
      entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null
    ) {
      return false;
    }
    if (entityEntry.device_id) {
      const chain = getDeviceChainForId(hass, entityEntry.device_id);
      if (chain.some((dev) => dev.disabled_by != null)) {
        return false;
      }
    }
  }
  return true;
}

function navigateToTarget(navigationPath) {
  navigateToDashboardPath(navigationPath);
}

function showHassToast(hostElement, message, duration = 3500) {
  if (!message) {
    return;
  }
  hostElement.dispatchEvent(
    new CustomEvent("hass-notification", {
      detail: { message, duration },
      bubbles: true,
      composed: true,
    })
  );
}

function isTimestampWithinMinutes(rawState, windowMinutes) {
  if (!rawState || rawState === "unknown" || rawState === "unavailable") {
    return false;
  }
  const parsedMs = new Date(rawState).getTime();
  if (Number.isNaN(parsedMs)) {
    return false;
  }
  const ageMs = Date.now() - parsedMs;
  return ageMs >= 0 && ageMs < windowMinutes * 60 * 1000;
}

function openMoreInfo(hostElement, entityId) {
  if (!entityId) {
    return;
  }
  if (entityId.startsWith("media_player.")) {
    openMediaPlayerPopup(hostElement, hostElement._hass, entityId, {
      language: hostElement._config?.language,
    });
    return;
  }
  dispatchMoreInfo(hostElement, entityId, { haptic: false });
}

function formatPriceValue(rawState, unit) {
  const numericValue = Number(rawState);
  if (Number.isNaN(numericValue)) {
    return String(rawState ?? "");
  }
  const formatted = numericValue.toFixed(2);
  return unit ? `${formatted} ${unit}` : formatted;
}

function formatShortTime(isoDateString) {
  if (!isoDateString) {
    return "";
  }
  const parsed = new Date(isoDateString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

class MjQuickLauncherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastRenderSignature = "";
    this._shellSignature = "";
    this._holdTimerId = null;
    this._hassThrottleTimerId = null;
    this._stripOverflowCleanup = null;
    this._scenesOverflowCleanup = null;
    this._heightAnimTimerId = null;
    this._prevItemKeys = new Set();
    this._connectedAtMs = 0;
    this._calendarRefreshTimerId = null;
    this._mediaPausedExpiryTimerId = null;
    this._mediaPausedExpiryTargetAt = 0;
    this._unavailableExpiryTimerId = null;
    this._unavailableExpiryTargetAt = 0;
    this._vehicleClimateExpiryTimerId = null;
    this._vehicleClimateExpiryTargetAt = 0;
    this._isDraggingVolume = false;
    this._isEditGestureActive = false;
    this._hasPendingRender = false;
    this._volumeCommitTimer = null;
    this._editControllerCleanup = null;
    this._bentoColumnCount = 2;
    this._containerResizeObserver = null;
    this._attentionSourceId = createAttentionSourceId();
    this._onAppForeground = () => {
      if (!document.hidden && this.isConnected && this._hass) {
        this._evaluateAndRender(false);
      }
    };
    this._onAttentionSeen = () => {
      if (this.isConnected && this._hass) {
        this._evaluateAndRender(false);
      }
    };
    this._onBentoPrefsChanged = () => {
      if (this.isConnected && this._hass) {
        this._lastRenderSignature = "";
        this._evaluateAndRender(true);
      }
    };
    this._onEditModeChanged = () => {
      if (this.isConnected && this._hass) {
        this._lastRenderSignature = "";
        this._evaluateAndRender(true);
      }
    };
  }

  connectedCallback() {
    this._connectedAtMs = Date.now();
    this._prevItemKeys = new Set();
    triggerCardMountFade(this);
    installRightNowCustomizerHashListener();
    window.addEventListener("focus", this._onAppForeground);
    document.addEventListener("visibilitychange", this._onAppForeground);
    window.addEventListener(ATTENTION_SEEN_EVENT_NAME, this._onAttentionSeen);
    window.addEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(PREFS_SYNC_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    this._syncContainerColumnCount();
    if (typeof ResizeObserver !== "undefined" && !this._containerResizeObserver) {
      this._containerResizeObserver = new ResizeObserver(() => {
        if (this._syncContainerColumnCount() && this.isConnected && this._hass) {
          this._evaluateAndRender(false);
        }
      });
      this._containerResizeObserver.observe(this);
    }
    if (this._hass && this._config) {
      this._evaluateAndRender(false);
    }
  }

  disconnectedCallback() {
    this._prevItemKeys = new Set();
    this._connectedAtMs = 0;
    disconnectAttentionSource(this._attentionSourceId);
    window.removeEventListener("focus", this._onAppForeground);
    document.removeEventListener("visibilitychange", this._onAppForeground);
    window.removeEventListener(ATTENTION_SEEN_EVENT_NAME, this._onAttentionSeen);
    window.removeEventListener(BENTO_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.removeEventListener(PREFS_SYNC_EVENT_NAME, this._onBentoPrefsChanged);
    window.removeEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    if (this._editControllerCleanup) {
      this._editControllerCleanup();
      this._editControllerCleanup = null;
    }
    if (this._containerResizeObserver) {
      this._containerResizeObserver.disconnect();
      this._containerResizeObserver = null;
    }
    if (this._hassThrottleTimerId !== null) {
      window.clearTimeout(this._hassThrottleTimerId);
      this._hassThrottleTimerId = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._scenesOverflowCleanup) {
      this._scenesOverflowCleanup();
      this._scenesOverflowCleanup = null;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._heightAnimTimerId !== null) {
      window.clearTimeout(this._heightAnimTimerId);
      this._heightAnimTimerId = null;
    }
    if (this._calendarRefreshTimerId !== null) {
      window.clearInterval(this._calendarRefreshTimerId);
      this._calendarRefreshTimerId = null;
    }
    if (this._mediaPausedExpiryTimerId !== null) {
      window.clearTimeout(this._mediaPausedExpiryTimerId);
      this._mediaPausedExpiryTimerId = null;
    }
    this._mediaPausedExpiryTargetAt = 0;
    if (this._unavailableExpiryTimerId !== null) {
      window.clearTimeout(this._unavailableExpiryTimerId);
      this._unavailableExpiryTimerId = null;
    }
    this._unavailableExpiryTargetAt = 0;
    if (this._vehicleClimateExpiryTimerId !== null) {
      window.clearTimeout(this._vehicleClimateExpiryTimerId);
      this._vehicleClimateExpiryTimerId = null;
    }
    this._vehicleClimateExpiryTargetAt = 0;
    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }
    this._isDraggingVolume = false;
    this._isEditGestureActive = false;
    this._hasPendingRender = false;
    this.style.height = "";
    this.style.transition = "";
    this.style.overflow = "";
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
      if (!this.isConnected || !this._hass) {
        return;
      }
      this._evaluateAndRender(false);
    }, delayMs);
  }

  _syncVehicleClimateExpiryTimer(soonestExpiryMs) {
    if (!soonestExpiryMs || soonestExpiryMs <= 0) {
      if (this._vehicleClimateExpiryTimerId !== null) {
        window.clearTimeout(this._vehicleClimateExpiryTimerId);
        this._vehicleClimateExpiryTimerId = null;
      }
      this._vehicleClimateExpiryTargetAt = 0;
      return;
    }
    if (
      this._vehicleClimateExpiryTimerId !== null &&
      this._vehicleClimateExpiryTargetAt === soonestExpiryMs
    ) {
      return;
    }
    if (this._vehicleClimateExpiryTimerId !== null) {
      window.clearTimeout(this._vehicleClimateExpiryTimerId);
      this._vehicleClimateExpiryTimerId = null;
    }
    this._vehicleClimateExpiryTargetAt = soonestExpiryMs;
    const delayMs = Math.min(2147483000, Math.max(250, soonestExpiryMs - Date.now() + 250));
    this._vehicleClimateExpiryTimerId = window.setTimeout(() => {
      this._vehicleClimateExpiryTimerId = null;
      this._vehicleClimateExpiryTargetAt = 0;
      if (!this.isConnected || !this._hass) {
        return;
      }
      this._evaluateAndRender(false);
    }, delayMs);
  }

  _syncMediaPausedExpiryTimer(soonestExpiry) {
    if (!soonestExpiry || soonestExpiry <= 0) {
      if (this._mediaPausedExpiryTimerId !== null) {
        window.clearTimeout(this._mediaPausedExpiryTimerId);
        this._mediaPausedExpiryTimerId = null;
      }
      this._mediaPausedExpiryTargetAt = 0;
      return;
    }
    if (
      this._mediaPausedExpiryTimerId !== null &&
      this._mediaPausedExpiryTargetAt === soonestExpiry
    ) {
      return;
    }
    if (this._mediaPausedExpiryTimerId !== null) {
      window.clearTimeout(this._mediaPausedExpiryTimerId);
      this._mediaPausedExpiryTimerId = null;
    }
    this._mediaPausedExpiryTargetAt = soonestExpiry;
    const delayMs = Math.max(250, soonestExpiry - Date.now() + 150);
    this._mediaPausedExpiryTimerId = window.setTimeout(() => {
      this._mediaPausedExpiryTimerId = null;
      this._mediaPausedExpiryTargetAt = 0;
      if (!this.isConnected || !this._hass) {
        return;
      }
      this._evaluateAndRender(false);
    }, delayMs);
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        {
          name: "layout",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "pills", label: "Pills" },
                { value: "grid", label: "Launcher grid" },
                { value: "sidebar", label: "Sidebar grid" },
              ],
            },
          },
        },
        {
          name: "bento_style",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "bento", label: "Bento" },
                { value: "compact", label: "Compact" },
              ],
            },
          },
        },
        {
          name: "packing",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "smart", label: "Dense (Auto tiles)" },
                { value: "strict", label: "Gap-free (all tiles)" },
                { value: "off", label: "Off" },
              ],
            },
          },
        },
        { name: "show_quick_scenes", selector: { boolean: {} } },
        { name: "card_surface", selector: { boolean: {} } },
        { name: "wrap_on_desktop", selector: { boolean: {} } },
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

  static getStubConfig(hass, entities = []) {
    const sampleEntity =
      entities.find((entityId) => entityId.startsWith("scene.") || entityId.startsWith("script.")) ||
      entities[0] ||
      "";
    return {
      title: "",
      layout: "pills",
      card_surface: false,
      wrap_on_desktop: true,
      items: sampleEntity ? [{ entity: sampleEntity, color: "primary" }] : [],
    };
  }

  setConfig(config) {
    this._config = {
      title: "",
      layout: "pills",
      bento_style: "bento",
      mobile_style: null,
      packing: "smart",
      item_order: [],
      hidden_items: [],
      tile_sizes: {},
      show_quick_scenes: true,
      quick_scenes: [],
      use_device_prefs: false,
      card_surface: false,
      wrap_on_desktop: true,
      excluded_entities: [],
      items: [],
      ...(config || {}),
    };
    this._lastRenderSignature = "";
    this._evaluateAndRender(true);
  }

  _getEffectivePrefs() {
    if (this._config?.use_device_prefs === true) {
      return resolveEffectiveRightNowPrefs(this._config);
    }
    return resolveEffectiveRightNowPrefs(this._config, {});
  }

  _isBentoModeActive() {
    if (this._config.layout !== "grid" && this._config.layout !== "sidebar") {
      return false;
    }
    const prefs = this._getEffectivePrefs();
    const activeStyle =
      this._config.layout === "grid" ? prefs.mobileStyle : prefs.style;
    return activeStyle === "bento";
  }

  _syncContainerColumnCount() {
    const isTabletGridEligible = this._config?.layout === "grid";
    let nextColumnCount = 2;
    if (isTabletGridEligible && this.isConnected) {
      const rectWidth =
        typeof this.getBoundingClientRect === "function"
          ? this.getBoundingClientRect().width
          : 0;
      const width = rectWidth || this.clientWidth || 0;
      if (width >= 520) {
        nextColumnCount = 4;
      }
    }
    if (nextColumnCount !== this._bentoColumnCount) {
      this._bentoColumnCount = nextColumnCount;
      return true;
    }
    return false;
  }

  set hass(hass) {
    this._hass = hass;
    if (hass && this._config?.use_device_prefs === true) {
      void ensureDashboardPrefsSynced(hass);
    }
    if (!this._config || !this.isConnected) {
      return;
    }
    if (!this._lastRenderSignature) {
      this._evaluateAndRender(true);
      return;
    }
    if (this._hassThrottleTimerId !== null) {
      return;
    }
    this._hassThrottleTimerId = window.setTimeout(() => {
      this._hassThrottleTimerId = null;
      if (this.isConnected && this._hass) {
        this._evaluateAndRender(false);
      }
    }, 200);
  }

  _isHomeEditModeActive() {
    return (
      this._config?.use_device_prefs === true &&
      (this._config.layout === "grid" || this._config.layout === "sidebar") &&
      getActiveEditScope() === "home_right_now"
    );
  }

  _evaluateAndRender(force = false) {
    if (this._isDraggingVolume || this._isEditGestureActive) {
      this._hasPendingRender = true;
      return;
    }
    const resolvedItems = this._resolveItems();
    const nextSignature = this._computeSignature(resolvedItems);
    if (!force && nextSignature === this._lastRenderSignature) {
      return;
    }
    this._lastRenderSignature = nextSignature;
    this._render(resolvedItems);
  }

  getCardSize() {
    return this._config.layout === "grid" || this._config.layout === "sidebar" ? 2 : 1;
  }

  getGridOptions() {
    if (this._config.layout === "grid" || this._config.layout === "sidebar") {
      return {
        columns: "full",
        min_columns: 6,
      };
    }
    return {
      columns: 12,
      min_columns: 6,
    };
  }

  _ensureCalendarEventsFresh(calendarIds) {
    if (!this._hass || !Array.isArray(calendarIds) || calendarIds.length === 0) {
      return;
    }
    if (this._calendarRefreshTimerId === null) {
      this._calendarRefreshTimerId = window.setInterval(() => {
        if (this.isConnected && this._hass && !document.hidden) {
          this._evaluateAndRender(false);
        }
      }, 60000);
    }
    ensureCalendarEventsCached(this._hass, calendarIds, {
      lookaheadDays: 2,
      onUpdate: () => {
        if (this.isConnected && this._hass) {
          this._evaluateAndRender(true);
        }
      },
    });
  }

  _resolveDynamicItem(rawItem, language, excludedSet) {
    const hass = this._hass;
    if (!hass?.states) {
      return null;
    }

    const kind = rawItem.kind;

    if (kind === "active_lights") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
      if (activeIds.length === 0) {
        if (!rawItem.always_show) {
          return null;
        }
        return {
          name: rawItem.name || translate("live.active_lights", language),
          subtitle: translate("live.all_lights_off", language),
          icon: "mdi:lightbulb-outline",
          color: "neutral",
          isActive: false,
          defaultBentoSize: "1x1",
          tapAction: {
            type: "navigate",
            navigationPath: rawItem.inactive_navigation_path || "lights",
          },
          holdAction: null,
        };
      }
      const turnOffTarget =
        rawItem.master_entity && hass.states[rawItem.master_entity]
          ? rawItem.master_entity
          : activeIds;

      const activeRoomNames = [];
      const seenAreaIds = new Set();
      let brightnessSum = 0;
      let brightnessCount = 0;
      for (const lightId of activeIds) {
        const bRaw = Number(hass.states[lightId]?.attributes?.brightness);
        if (Number.isFinite(bRaw) && bRaw > 0) {
          brightnessSum += Math.round((bRaw / 255) * 100);
          brightnessCount += 1;
        }
        const areaId = resolveEntityAreaWithParents(hass, hass.entities?.[lightId]);
        if (areaId && !seenAreaIds.has(areaId)) {
          seenAreaIds.add(areaId);
          const areaName = String(hass.areas?.[areaId]?.name || "").trim();
          if (areaName) {
            activeRoomNames.push(areaName);
          }
        }
      }
      const avgBrightnessPercent =
        brightnessCount > 0 ? Math.round(brightnessSum / brightnessCount) : 0;
      const roomsPreview =
        activeRoomNames.length > 2
          ? `${activeRoomNames.slice(0, 2).join(", ")} +${activeRoomNames.length - 2}`
          : activeRoomNames.join(", ");

      const roomChips =
        activeRoomNames.length > 3
          ? [
              ...activeRoomNames.slice(0, 3).map((label) => ({ label, tone: "amber" })),
              { label: `+${activeRoomNames.length - 3}`, isOverflow: true },
            ]
          : activeRoomNames.map((label) => ({ label, tone: "amber" }));

      return {
        name: rawItem.name || translate("live.active_lights", language),
        subtitle: translate("live.lights_on_count", language, { count: activeIds.length }),
        icon: rawItem.icon || "mdi:lightbulb-on",
        color: "amber",
        isActive: true,
        defaultBentoSize: "1x2",
        bentoWidget: {
          type: "active_lights",
          canTurnOff: true,
          activeCount: activeIds.length,
          avgBrightnessPercent,
          roomsPreview,
          roomChips,
          turnOffTarget,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#active-lights",
        },
        holdAction: {
          type: "service",
          performAction: "light.turn_off",
          target: { entity_id: turnOffTarget },
        },
      };
    }

    if (kind === "active_media") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      const nowMs = Date.now();
      const tvStatesByArea = new Map();
      const resolveArea = (entityId) => resolveEntityAreaWithParents(hass, hass.entities?.[entityId]) || "";
      const rawPlayers = [];

      for (const entityId of candidateIds) {
        const stateObject = hass.states?.[entityId];
        if (!stateObject) {
          continue;
        }
        const attributes = stateObject.attributes || {};
        const areaId = resolveArea(entityId);
        const rawState = stateObject.state;
        const isTv = attributes.device_class === "tv";
        if (isTv && areaId) {
          if (!tvStatesByArea.has(areaId)) {
            tvStatesByArea.set(areaId, []);
          }
          tvStatesByArea.get(areaId).push(String(rawState || ""));
        }

        const isPlaying = rawState === "playing";
        const isBuffering = rawState === "buffering";
        const isPausedState = rawState === "paused";
        const isIdleState = rawState === "idle";
        const isTvOn = isTv && rawState === "on";
        if (!isPlaying && !isBuffering && !isPausedState && !isIdleState && !isTvOn) {
          deletePlayingSnapshot(entityId);
          continue;
        }

        const cachedSnapshot = getPlayingSnapshot(entityId);
        const liveMediaTitle =
          attributes.media_title ||
          attributes.app_name ||
          (isTv ? attributes.source || "" : "");
        const hasOwnMediaTitle = Boolean(String(liveMediaTitle || "").trim());
        const rawMediaTitle =
          liveMediaTitle ||
          ((isPausedState || isIdleState) && cachedSnapshot ? cachedSnapshot.mediaTitle : "");
        const tvPresentation = isTv
          ? resolveTvAppPresentation(hass, entityId, rawMediaTitle)
          : null;
        const mediaTitle = tvPresentation?.name || rawMediaTitle;
        const appName = attributes.app_name || "";
        const rawMediaArtist = attributes.media_artist || attributes.media_series_title || "";
        const mediaDuration = Number(attributes.media_duration || 0);
        const isTvPassthrough =
          !isTv &&
          isTvAudioPassthrough({
            isTv,
            source: attributes.source || "",
            mediaTitle,
            appName,
            mediaArtist: rawMediaArtist,
            mediaDuration,
          });

        if (isTvPassthrough) {
          deletePlayingSnapshot(entityId);
          markTvPassthroughSeen(entityId, nowMs);
        }

        let isPaused = isPausedState;
        let pausedExpiresAt = 0;
        if (isPausedState || isIdleState) {
          const pauseEvaluation = evaluatePausedOrIdlePlayer({
            entityId,
            stateObject,
            isTv,
            isIdleState,
            isTvPassthrough,
            mediaTitle,
            mediaArtist: rawMediaArtist,
            mediaDuration,
            nowMs,
          });
          if (!pauseEvaluation.isActive) {
            continue;
          }
          isPaused = true;
          pausedExpiresAt = pauseEvaluation.pausedExpiresAt;
        }

        const groupMembers = Array.isArray(attributes.group_members)
          ? attributes.group_members.filter((memberId) => typeof memberId === "string")
          : [];

        rawPlayers.push({
          entityId,
          areaId,
          isTv,
          isTvOn,
          isPlaying,
          isBuffering,
          isPaused,
          isIdleState,
          hasOwnMediaTitle,
          pausedExpiresAt,
          isTvPassthrough,
          groupMembers,
          friendlyName: attributes.friendly_name || entityId,
          mediaTitle,
          mediaArtist:
            rawMediaArtist || (isPaused && cachedSnapshot ? cachedSnapshot.mediaArtist : ""),
          pictureUrl:
            attributes.entity_picture_local ||
            attributes.entity_picture ||
            (isPaused && cachedSnapshot ? cachedSnapshot.pictureUrl : "") ||
            "",
          source: attributes.source || "",
        });
      }

      // Collapse secondary members of active speaker groups under their active group leader.
      const playerById = new Map(rawPlayers.map((player) => [player.entityId, player]));
      const hiddenFollowers = new Set();
      for (const player of rawPlayers) {
        if (player.groupMembers.length > 1) {
          const leaderId = player.groupMembers[0];
          if (leaderId && playerById.has(leaderId)) {
            for (const memberId of player.groupMembers) {
              if (memberId !== leaderId) {
                hiddenFollowers.add(memberId);
              }
            }
          }
        }
      }

      // Suppress same-area soundbar TV-audio passthrough whenever any TV exists in that area.
      for (const player of rawPlayers) {
        if (hiddenFollowers.has(player.entityId) || player.isTv || !player.areaId) {
          continue;
        }
        if (!player.isTvPassthrough) {
          continue;
        }
        const areaTvStates = tvStatesByArea.get(player.areaId);
        if (Array.isArray(areaTvStates) && areaTvStates.length > 0) {
          hiddenFollowers.add(player.entityId);
        }
      }

      // Suppress idle/paused players whose title was only resurrected from a cached snapshot
      // while another active player is playing the exact same track (e.g. after queue transfer).
      suppressTransferredIdlePlayers(rawPlayers, hiddenFollowers);

      const activePlayers = [];
      for (const player of rawPlayers) {
        if (hiddenFollowers.has(player.entityId)) {
          continue;
        }
        recordActiveMediaPlayer(player, nowMs);
        activePlayers.push(player);
      }

      if (activePlayers.length === 0) {
        return null;
      }

      const activeIds = activePlayers.map((player) => player.entityId);
      const pausedExpiresAt = resolveSoonestPausedExpiry(activePlayers);
      const sortedPlayers = [...activePlayers].sort((a, b) => {
        const scoreA = a.isPlaying || a.isBuffering ? 2 : a.isTvOn ? 1 : 0;
        const scoreB = b.isPlaying || b.isBuffering ? 2 : b.isTvOn ? 1 : 0;
        return scoreB - scoreA;
      });
      const primaryPlayer = sortedPlayers[0];

      const buildMediaWidgetPlayer = (player) => {
        const stateObj = hass.states?.[player.entityId];
        const attrs = stateObj?.attributes || {};
        const supportedFeatures = Number(attrs.supported_features || 0);
        const duration = Number(attrs.media_duration || 0);
        let progressPercent = null;
        if (duration > 0 && attrs.media_position != null) {
          let position = Number(attrs.media_position);
          if (player.isPlaying && attrs.media_position_updated_at) {
            const updatedMs = new Date(attrs.media_position_updated_at).getTime();
            if (!Number.isNaN(updatedMs)) {
              position += Math.max(0, (nowMs - updatedMs) / 1000);
            }
          }
          if (Number.isFinite(position)) {
            progressPercent = Math.max(0, Math.min(100, Math.round((position / duration) * 100)));
          }
        }
        let volumeEntityId = player.entityId;
        let volumeTargetLabel = "";
        let volumeAttrs = attrs;
        let volumeFeatures = supportedFeatures;
        if (player.isTv) {
          const resolvedVol = resolveTvVolumeTarget(hass, player.entityId, { isActive: true });
          volumeEntityId = resolvedVol.volumeEntityId || player.entityId;
          volumeTargetLabel = resolvedVol.volumeTargetLabel || "";
          volumeAttrs = resolvedVol.volumeAttrs || attrs;
          volumeFeatures = Number(resolvedVol.volumeFeatures || supportedFeatures);
        }
        const rawVol = volumeAttrs?.volume_level;
        const volumePercent =
          typeof rawVol === "number" && Number.isFinite(rawVol)
            ? Math.max(0, Math.min(100, Math.round(rawVol * 100)))
            : null;
        const isMuted = volumeAttrs?.is_volume_muted === true;
        const canVolumeSet = Boolean(volumeFeatures & 4);
        const canVolume = Boolean(canVolumeSet || (volumeFeatures & 1024));
        const canMute = Boolean(volumeFeatures & 8);
        const canTurnOff = Boolean(supportedFeatures & 256);
        const statusLabel = player.isPlaying || player.isBuffering
          ? translate("live.media_playing", language)
          : player.isPaused
            ? translate("live.media_paused", language)
            : translate("live.media_on", language);
        return {
          entityId: player.entityId,
          playerName: player.friendlyName || translate("live.playing_now", language),
          mediaTitle:
            player.mediaTitle ||
            (player.isPaused
              ? translate("live.media_paused", language)
              : player.isTvOn
                ? translate("live.media_on", language)
                : translate("live.media_playing", language)),
          mediaArtist: player.mediaArtist || "",
          pictureUrl: player.pictureUrl || "",
          isPlaying: Boolean(player.isPlaying || player.isBuffering),
          isPaused: Boolean(player.isPaused),
          isTv: Boolean(player.isTv),
          canPrevTrack: !player.isTv && Boolean(supportedFeatures & 16),
          canNextTrack: !player.isTv && Boolean(supportedFeatures & 32),
          canTurnOff,
          volumeEntityId,
          volumeTargetLabel,
          volumePercent,
          isMuted,
          canVolumeSet,
          canVolume,
          canMute,
          statusLabel,
          progressPercent,
        };
      };

      const widgetPlayers = sortedPlayers.slice(0, 2).map(buildMediaWidgetPlayer);
      const primaryWidgetPlayer = widgetPlayers[0];

      let title = rawItem.name || translate("live.playing_now", language);
      let subtitle = translate("live.media_active_count", language, { count: activePlayers.length });
      if (activePlayers.length === 1) {
        const singlePlayer = activePlayers[0];
        title = singlePlayer.friendlyName || title;
        if (singlePlayer.mediaTitle) {
          subtitle = singlePlayer.isPaused
            ? `${translate("live.media_paused", language)} · ${singlePlayer.mediaTitle}`
            : String(singlePlayer.mediaTitle);
        } else if (singlePlayer.isPaused) {
          subtitle = translate("live.media_paused", language);
        } else if (singlePlayer.isTvOn) {
          subtitle = translate("live.media_on", language);
        } else {
          subtitle = translate("live.media_playing", language);
        }
      }

      const hasActivelyPlayingPlayer = activePlayers.some(
        (player) => player.isPlaying || player.isBuffering || player.isTvOn
      );

      return {
        name: title,
        subtitle,
        icon: rawItem.icon || (primaryPlayer.isTv ? "mdi:television" : "mdi:speaker-play"),
        color: "green",
        isActive: true,
        pausedExpiresAt,
        defaultBentoSize: hasActivelyPlayingPlayer ? "2x2" : "2x1",
        bentoWidget: {
          type: "active_media",
          ...primaryWidgetPlayer,
          players: widgetPlayers,
          totalPlayers: activePlayers.length,
          extraCount: Math.max(0, activePlayers.length - 1),
          extraDeckCount: Math.max(0, activePlayers.length - widgetPlayers.length),
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#active-media",
        },
        holdAction: {
          type: "pause_all_media",
          entityIds: activeIds,
        },
      };
    }

    if (kind === "energy_price") {
      const priceEntityId = rawItem.entity;
      if (!priceEntityId || !hass.states[priceEntityId]) {
        return null;
      }
      const priceState = hass.states[priceEntityId];
      const unit = priceState.attributes?.unit_of_measurement || "";
      const formattedPrice = formatPriceValue(priceState.state, unit);
      const levelEntityId = rawItem.price_level_entity;
      const levelValue = levelEntityId
        ? String(hass.states[levelEntityId]?.state || "").toLowerCase()
        : "";
      const inCheapestWindowEntityId = rawItem.in_cheapest_window_entity;
      const cheapestWindowEntityId = rawItem.cheapest_window_entity;
      const isInCheapestWindow =
        Boolean(
          inCheapestWindowEntityId && hass.states[inCheapestWindowEntityId]?.state === "on"
        ) ||
        Boolean(
          cheapestWindowEntityId &&
            hass.states[cheapestWindowEntityId]?.attributes?.is_active_now === true
        );

      const levelVisuals = {
        low: { color: "green", icon: "mdi:leaf", isActive: true },
        medium: { color: "amber", icon: "mdi:flash", isActive: false },
        high: { color: "red", icon: "mdi:flash-alert", isActive: true },
        extreme: { color: "purple", icon: "mdi:alert-octagon", isActive: true },
      };
      const visual = isInCheapestWindow
        ? { color: "green", icon: "mdi:leaf", isActive: true }
        : levelVisuals[levelValue] || {
            color: "primary",
            icon: "mdi:flash",
            isActive: false,
          };

      let subtitle = translate("live.energy_price", language);
      if (isInCheapestWindow) {
        subtitle = translate("live.cheapest_window_now", language);
      } else if (levelValue === "low") {
        subtitle = translate("live.cheap_now", language);
      } else {
        const cheapestWindowRaw =
          cheapestWindowEntityId && hass.states[cheapestWindowEntityId]
            ? String(hass.states[cheapestWindowEntityId]?.attributes?.time_window || "").trim()
            : "";
        const windowTimeMatch = cheapestWindowRaw.match(/(\d{1,2}:\d{2})/);
        if (windowTimeMatch) {
          subtitle = translate("live.cheapest_window_at", language, {
            time: windowTimeMatch[1],
          });
        } else if (
          rawItem.remaining_lowest_entity &&
          hass.states[rawItem.remaining_lowest_entity]
        ) {
          const lowestWindowRaw = String(
            hass.states[rawItem.remaining_lowest_entity]?.attributes?.time_window || ""
          ).trim();
          const timeMatch = lowestWindowRaw.match(/(\d{1,2}:\d{2})/);
          if (timeMatch) {
            subtitle = translate("live.lowest_at", language, {
              time: timeMatch[1],
            });
          }
        }
      }

      const sparklineSlots = extractUpcomingPriceSlots(hass, priceEntityId, { maxHours: 14 });
      const hasSparkline = sparklineSlots.length >= 4;
      const axisSummary = hasSparkline ? summarizeSparklineSlots(sparklineSlots) : null;

      return {
        name: rawItem.name || formattedPrice,
        subtitle,
        icon: visual.icon,
        color: visual.color,
        isActive: visual.isActive,
        defaultBentoSize: hasSparkline ? "1x2" : "1x1",
        canPromoteTo2x2: hasSparkline,
        bentoWidget: hasSparkline
          ? {
              type: "energy_price",
              formattedPrice,
              isCheapNow: isInCheapestWindow || levelValue === "low",
              label: translate("live.energy_price", language),
              slots: sparklineSlots,
              axisSummary,
            }
          : {
              type: "energy_price",
              formattedPrice,
              isCheapNow: isInCheapestWindow || levelValue === "low",
              label: translate("live.energy_price", language),
              slots: [],
              axisSummary: null,
            },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#energy",
        },
        holdAction: {
          type: "navigate",
          navigationPath: rawItem.hold_navigation_path || "energy",
        },
      };
    }

    if (kind === "covers") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (candidateIds.length === 0) {
        return null;
      }
      const allAssumedState = candidateIds.every(
        (entityId) => hass.states[entityId]?.attributes?.assumed_state === true
      );
      if (allAssumedState) {
        return {
          name: rawItem.name || translate("live.blinds", language),
          subtitle: translate("live.blinds_count", language, { count: candidateIds.length }),
          icon: "mdi:blinds",
          color: "blue",
          isActive: false,
          defaultBentoSize: "1x1",
          bentoWidget: {
            type: "covers",
            canControl: true,
            allEntities: candidateIds,
            openEntities: candidateIds,
            roomsPreview: "",
          },
          tapAction: {
            type: "navigate",
            navigationPath: rawItem.navigation_path || "#covers",
          },
          holdAction: {
            type: "service",
            performAction: "cover.close_cover",
            target: { entity_id: candidateIds },
          },
        };
      }
      const openIds = candidateIds.filter((entityId) => {
        const stateValue = hass.states[entityId]?.state;
        return stateValue === "open" || stateValue === "opening";
      });
      const hasOpen = openIds.length > 0;
      const openRoomNames = [];
      const seenCoverAreas = new Set();
      for (const cid of openIds) {
        const aid = resolveEntityAreaWithParents(hass, hass.entities?.[cid]);
        if (aid && !seenCoverAreas.has(aid)) {
          seenCoverAreas.add(aid);
          const aName = String(hass.areas?.[aid]?.name || "").trim();
          if (aName) openRoomNames.push(aName);
        }
      }
      return {
        name: rawItem.name || translate("live.blinds", language),
        subtitle: hasOpen
          ? translate("live.blinds_open_count", language, { count: openIds.length })
          : translate("live.blinds_all_closed", language),
        icon: hasOpen ? "mdi:blinds-open" : "mdi:blinds",
        color: hasOpen ? "blue" : "neutral",
        isActive: hasOpen,
        defaultBentoSize: hasOpen ? "2x1" : "1x1",
        bentoWidget: {
          type: "covers",
          canControl: true,
          allEntities: candidateIds,
          openEntities: hasOpen ? openIds : candidateIds,
          roomsPreview: openRoomNames.slice(0, 2).join(", "),
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#covers",
        },
        holdAction: {
          type: "service",
          performAction: hasOpen ? "cover.close_cover" : "cover.open_cover",
          target: { entity_id: hasOpen ? openIds : candidateIds },
        },
      };
    }

    if (kind === "heating") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      const heatingIds = candidateIds.filter(
        (entityId) => hass.states[entityId]?.attributes?.hvac_action === "heating"
      );
      if (heatingIds.length === 0) {
        return null;
      }
      const unit = hass.config?.unit_system?.temperature || "°C";
      const heatingRooms = heatingIds.map((hid) => {
        const entityEntry = hass.entities?.[hid];
        const areaId = resolveEntityAreaWithParents(hass, entityEntry);
        const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
        const displayName = areaName || resolveEntityDisplayName(hass, hid, areaName) || hid;
        const curT = Number(hass.states[hid]?.attributes?.current_temperature);
        const tgtT = Number(hass.states[hid]?.attributes?.temperature);
        const curText = Number.isFinite(curT) ? `${curT.toFixed(1)}°` : "";
        const tgtText = Number.isFinite(tgtT)
          ? `${tgtT.toFixed(Number.isInteger(tgtT) ? 0 : 1)} ${unit}`
          : "";
        return {
          name: displayName,
          tempSummary: curText && tgtText ? `${curText} → ${tgtText}` : tgtText || curText,
        };
      });
      const heatingBentoWidget = {
        type: "heating",
        isHeating: true,
        kpiText:
          heatingIds.length === 1
            ? heatingRooms[0].tempSummary || translate("live.heating_active", language)
            : translate("live.heating_rooms_count", language, { count: heatingIds.length }),
        metaText: heatingRooms.slice(0, 2).map((r) => r.name).join(", "),
        heatingRooms,
      };
      if (heatingIds.length === 1) {
        const singleHeatingId = heatingIds[0];
        return {
          name: heatingRooms[0].name || rawItem.name || translate("live.heating", language),
          subtitle: [translate("live.heating_active", language), heatingRooms[0].tempSummary]
            .filter(Boolean)
            .join(" · "),
          icon: "mdi:fire",
          color: "red",
          isActive: true,
          defaultBentoSize: "1x1",
          bentoWidget: heatingBentoWidget,
          tapAction: {
            type: "navigate",
            navigationPath: rawItem.navigation_path || "climate",
          },
          holdAction: {
            type: "more-info",
            entityId: singleHeatingId,
          },
        };
      }
      return {
        name: rawItem.name || translate("live.heating", language),
        subtitle: translate("live.heating_rooms_count", language, { count: heatingIds.length }),
        icon: "mdi:fire",
        color: "red",
        isActive: true,
        defaultBentoSize: "1x2",
        bentoWidget: heatingBentoWidget,
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "climate",
        },
      };
    }

    if (kind === "cameras") {
      const cameraIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (cameraIds.length === 0) {
        registerActiveAttention("cameras", "", this._attentionSourceId);
        return null;
      }
      const detectionIds = (rawItem.detection_entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      const activeDetectionIds = detectionIds.filter(
        (entityId) => hass.states[entityId]?.state === "on"
      );
      const activeDetectionDevices = new Set(
        activeDetectionIds.map((id) => hass.entities?.[id]?.device_id).filter(Boolean)
      );
      const hasDetection = activeDetectionIds.length > 0;
      const detectionFingerprint = hasDetection ? activeDetectionIds.slice().sort().join(",") : "";
      registerActiveAttention("cameras", detectionFingerprint, this._attentionSourceId);
      const resolvedNavPath =
        rawItem.navigation_path !== undefined ? rawItem.navigation_path : "#cameras";
      const resolvedHoldPath =
        rawItem.hold_navigation_path !== undefined ? rawItem.hold_navigation_path : "security";
      let cameraSubtitle = translate("live.cameras_count", language, { count: cameraIds.length });
      if (hasDetection) {
        if (activeDetectionIds.length === 1) {
          const singleDetectId = activeDetectionIds[0];
          const detectEntry = hass.entities?.[singleDetectId];
          const detectAreaId = resolveEntityAreaWithParents(hass, detectEntry);
          const detectAreaName =
            detectAreaId && hass.areas?.[detectAreaId]?.name ? hass.areas[detectAreaId].name : "";
          const detectLabel =
            detectAreaName || resolveEntityDisplayName(hass, singleDetectId, "", { preferDeviceName: true });
          cameraSubtitle = detectLabel
            ? `${translate("live.camera_activity", language)} · ${detectLabel}`
            : translate("live.camera_activity", language);
        } else {
          cameraSubtitle = translate("live.camera_activity", language);
        }
      }
      const cameraCards = cameraIds
        .map((camId) => {
          const camState = hass.states?.[camId];
          const camEntry = hass.entities?.[camId];
          const camAreaId = resolveEntityAreaWithParents(hass, camEntry);
          const camAreaName = camAreaId ? hass.areas?.[camAreaId]?.name || "" : "";
          const hasCamActivity = Boolean(
            camEntry?.device_id && activeDetectionDevices.has(camEntry.device_id)
          );
          const stateStr = String(camState?.state || "").toLowerCase();
          const isOnline = stateStr !== "" && stateStr !== "unavailable" && stateStr !== "unknown";
          return {
            entityId: camId,
            name:
              camAreaName ||
              resolveEntityDisplayName(hass, camId, "", { preferDeviceName: true }) ||
              camId,
            pictureUrl: isOnline ? camState?.attributes?.entity_picture || "" : "",
            hasActivity: hasCamActivity,
            isOnline,
          };
        })
        .sort(
          (a, b) =>
            (b.hasActivity ? 1 : 0) - (a.hasActivity ? 1 : 0) ||
            (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0)
        );
      const onlineCamCount = cameraCards.filter((cam) => cam.isOnline).length;
      if (!hasDetection) {
        if (onlineCamCount === 0) {
          cameraSubtitle = translate("live.cameras_offline", language);
        } else if (onlineCamCount < cameraCards.length) {
          cameraSubtitle = translate("live.cameras_online_ratio", language, {
            online: onlineCamCount,
            total: cameraCards.length,
          });
        } else {
          cameraSubtitle = translate("live.cameras_count", language, { count: onlineCamCount });
        }
      }

      return {
        name: rawItem.name || translate("live.cameras", language),
        subtitle: cameraSubtitle,
        icon: "mdi:cctv",
        color: hasDetection ? "red" : "indigo",
        isActive: hasDetection,
        defaultBentoSize: hasDetection ? "2x2" : "1x2",
        bentoWidget: {
          type: "cameras",
          hasActivity: hasDetection,
          activityLabel: translate("live.camera_activity", language),
          cameras: cameraCards.slice(0, 2),
        },
        attentionKey: hasDetection ? "cameras" : "",
        attentionFingerprint: detectionFingerprint,
        tapAction: resolvedNavPath
          ? {
              type: "navigate",
              navigationPath: resolvedNavPath,
            }
          : undefined,
        holdAction: resolvedHoldPath
          ? {
              type: "navigate",
              navigationPath: resolvedHoldPath,
            }
          : undefined,
      };
    }

    if (kind === "vehicles_attention") {
      const vehicleSpecs = Array.isArray(rawItem.vehicles) ? rawItem.vehicles : [];
      const defaultLowBattery = Number(rawItem.low_battery_threshold ?? 35);
      const minClimateZoneMinutes = Math.max(0, Number(rawItem.climate_min_zone_minutes ?? 10));
      const minClimateZoneMs = minClimateZoneMinutes * 60 * 1000;
      const priceLevelValue = rawItem.price_level_entity
        ? String(hass.states[rawItem.price_level_entity]?.state || "").toLowerCase()
        : "";
      const isInCheapestWindow = Boolean(
        rawItem.in_cheapest_window_entity &&
          hass.states[rawItem.in_cheapest_window_entity]?.state === "on"
      );
      const isCheapPowerNow = priceLevelValue === "low" || isInCheapestWindow;
      const nowMs = Date.now();
      const maxEtaHorizonMs = 6 * 60 * 60 * 1000;
      const attentionMatches = [];
      let soonestClimateZoneExpiryMs = 0;

      for (const vehicleSpec of vehicleSpecs) {
        const chargingId = vehicleSpec.charging;
        const climateId = vehicleSpec.climate;
        const lockId = vehicleSpec.lock;
        const openSensors = vehicleSpec.doors_windows || [];
        const locationId = vehicleSpec.location;
        const plugId = vehicleSpec.plug;
        const batteryId = vehicleSpec.battery;
        const minChargeLimitId = vehicleSpec.charge_limit_min;
        const etaId = vehicleSpec.time_to_arrival;
        const distanceId = vehicleSpec.distance_to_arrival;

        const { isCharging, isPluggedIn } = resolveVehiclePlugAndChargeState(hass, {
          plugEntityId: plugId,
          chargingEntityId: chargingId,
          isEntityAvailable: (entityId) => isEntityVisible(hass, entityId, excludedSet),
        });
        const isRawClimateOn =
          climateId &&
          isEntityVisible(hass, climateId, excludedSet) &&
          !["off", "unavailable", "unknown"].includes(hass.states[climateId]?.state);
        let isClimateOn = false;
        if (isRawClimateOn) {
          const climateZoneEligibility = evaluateVehicleClimateZoneEligibility(
            hass,
            locationId && isEntityVisible(hass, locationId, excludedSet) ? locationId : null,
            minClimateZoneMs,
            nowMs
          );
          if (climateZoneEligibility.isEligible) {
            isClimateOn = true;
          } else if (
            climateZoneEligibility.expiresAtMs > 0 &&
            (soonestClimateZoneExpiryMs === 0 ||
              climateZoneEligibility.expiresAtMs < soonestClimateZoneExpiryMs)
          ) {
            soonestClimateZoneExpiryMs = climateZoneEligibility.expiresAtMs;
          }
        }
        const isUnlocked =
          lockId &&
          isEntityVisible(hass, lockId, excludedSet) &&
          hass.states[lockId]?.state === "unlocked";
        const hasOpenDoorOrWindow = openSensors.some(
          (sensorId) =>
            isEntityVisible(hass, sensorId, excludedSet) && hass.states[sensorId]?.state === "on"
        );

        const locationState =
          locationId && hass.states[locationId] ? String(hass.states[locationId].state) : null;
        const isHome = locationState === null || locationState === "home";

        let etaLabel = null;
        if (!isHome && etaId && isEntityVisible(hass, etaId, excludedSet)) {
          const etaRaw = hass.states[etaId]?.state;
          if (etaRaw && !["unknown", "unavailable", "none", ""].includes(String(etaRaw).toLowerCase())) {
            const etaMs = new Date(etaRaw).getTime();
            if (!Number.isNaN(etaMs) && etaMs > nowMs && etaMs - nowMs <= maxEtaHorizonMs) {
              const etaTimeText = formatShortTime(etaRaw);
              let distText = "";
              if (distanceId && isEntityVisible(hass, distanceId, excludedSet)) {
                const distVal = Number(hass.states[distanceId]?.state);
                const distUnit = hass.states[distanceId]?.attributes?.unit_of_measurement || "km";
                if (!Number.isNaN(distVal) && distVal > 0) {
                  distText = `${Math.round(distVal)} ${distUnit}`;
                }
              }
              etaLabel = distText
                ? translate("live.vehicle_eta_distance", language, {
                    time: etaTimeText,
                    distance: distText,
                  })
                : translate("live.vehicle_eta", language, { time: etaTimeText });
            }
          }
        }

        let lowBatteryLevel = null;
        if (isHome && !isPluggedIn && batteryId && isEntityVisible(hass, batteryId, excludedSet)) {
          const parsedBattery = Number(hass.states[batteryId]?.state);
          const minTargetVal =
            minChargeLimitId && hass.states[minChargeLimitId]
              ? Number(hass.states[minChargeLimitId].state)
              : NaN;
          const effectiveThreshold = !Number.isNaN(minTargetVal)
            ? Math.max(defaultLowBattery, minTargetVal)
            : defaultLowBattery;
          if (!Number.isNaN(parsedBattery) && parsedBattery > 0 && parsedBattery < effectiveThreshold) {
            lowBatteryLevel = Math.round(parsedBattery);
          }
        }

        if (hasOpenDoorOrWindow) {
          attentionMatches.push({
            vehicleSpec,
            reasonType: "open",
            reason: translate("live.vehicle_open", language),
            color: "red",
            lockId: null,
          });
        } else if (isUnlocked) {
          attentionMatches.push({
            vehicleSpec,
            reasonType: "unlocked",
            reason: translate("live.vehicle_unlocked", language),
            color: "orange",
            lockId,
          });
        } else if (isCharging) {
          attentionMatches.push({
            vehicleSpec,
            reasonType: "charging",
            reason: translate("live.vehicle_charging", language),
            color: "green",
            lockId: null,
          });
        } else if (isClimateOn) {
          attentionMatches.push({
            vehicleSpec,
            reasonType: "climate",
            reason: translate("live.vehicle_climate_on", language),
            color: "blue",
            lockId: null,
          });
        } else if (etaLabel) {
          attentionMatches.push({
            vehicleSpec,
            reasonType: "eta",
            reason: etaLabel,
            color: "indigo",
            lockId: null,
          });
        } else if (lowBatteryLevel !== null) {
          attentionMatches.push({
            vehicleSpec,
            reasonType: "low_battery",
            reason: translate(
              isCheapPowerNow ? "live.vehicle_plug_in_cheap" : "live.vehicle_plug_in",
              language,
              { level: lowBatteryLevel }
            ),
            color: isCheapPowerNow ? "green" : "amber",
            lockId: null,
          });
        }
      }

      this._syncVehicleClimateExpiryTimer(soonestClimateZoneExpiryMs);

      if (attentionMatches.length === 0) {
        registerActiveAttention("vehicles_attention", "", this._attentionSourceId);
        return null;
      }

      const urgentVehicleTokens = attentionMatches
        .filter((entry) => entry.color === "red" || entry.color === "orange")
        .map((entry) => `${entry.vehicleSpec.slug}:${entry.color}:${entry.reason}`)
        .sort();
      const vehicleAttentionFingerprint = urgentVehicleTokens.join("|");
      registerActiveAttention(
        "vehicles_attention",
        vehicleAttentionFingerprint,
        this._attentionSourceId
      );

      const firstMatch = attentionMatches[0];
      const isSingle = attentionMatches.length === 1;
      let vehicleBentoWidget = null;
      let vehicleBentoSize = "2x1";

      if (isSingle) {
        const spec = firstMatch.vehicleSpec;
        const rawBattery =
          spec.battery && isEntityVisible(hass, spec.battery, excludedSet)
            ? Number(hass.states[spec.battery]?.state)
            : Number.NaN;
        const rawLimitMax =
          spec.charge_limit_max && hass.states?.[spec.charge_limit_max]
            ? Number(hass.states[spec.charge_limit_max]?.state)
            : Number.NaN;
        const isChargingMatch = firstMatch.reasonType === "charging";
        const isEtaMatch = firstMatch.reasonType === "eta";
        const isLowBatteryMatch = firstMatch.reasonType === "low_battery";

        if (Number.isFinite(rawBattery) && (isChargingMatch || isEtaMatch)) {
          const telemetryParts = [];
          if (isChargingMatch && spec.charge_power && hass.states?.[spec.charge_power]) {
            const pwrVal = Number(hass.states[spec.charge_power]?.state);
            const pwrUnit = hass.states[spec.charge_power]?.attributes?.unit_of_measurement || "kW";
            if (Number.isFinite(pwrVal) && pwrVal > 0) {
              telemetryParts.push(`${pwrVal.toFixed(1)} ${pwrUnit}`);
            }
          }
          if (isChargingMatch && spec.charge_time && hass.states?.[spec.charge_time]) {
            const ctRaw = String(hass.states[spec.charge_time]?.state || "").trim();
            if (ctRaw && !["unknown", "unavailable", "0", "none"].includes(ctRaw.toLowerCase())) {
              const ctUnit = hass.states[spec.charge_time]?.attributes?.unit_of_measurement || "";
              telemetryParts.push(ctUnit ? `${ctRaw} ${ctUnit}` : ctRaw);
            }
          }
          if (spec.range && hass.states?.[spec.range]) {
            const rngVal = Number(hass.states[spec.range]?.state);
            const rngUnit = hass.states[spec.range]?.attributes?.unit_of_measurement || "km";
            if (Number.isFinite(rngVal) && rngVal > 0) {
              telemetryParts.push(`${Math.round(rngVal)} ${rngUnit}`);
            }
          }
          vehicleBentoSize = "2x2";
          vehicleBentoWidget = {
            type: "vehicle_active",
            batteryPercent: Math.round(rawBattery),
            targetPercent: Number.isFinite(rawLimitMax) ? Math.round(rawLimitMax) : null,
            isCharging: isChargingMatch,
            lockEntityId: firstMatch.lockId || null,
            rightText: telemetryParts.slice(0, 2).join(" · "),
          };
        } else if (firstMatch.lockId || Number.isFinite(rawBattery)) {
          if (isLowBatteryMatch && Number.isFinite(rawBattery)) {
            vehicleBentoSize = "1x2";
          }
          vehicleBentoWidget = {
            type: "vehicle_active",
            batteryPercent: Number.isFinite(rawBattery) ? Math.round(rawBattery) : null,
            targetPercent: Number.isFinite(rawLimitMax) ? Math.round(rawLimitMax) : null,
            isCharging: isChargingMatch,
            lockEntityId: firstMatch.lockId || null,
            rightText: "",
          };
        }
      } else {
        vehicleBentoSize = "1x2";
        const vehicleRows = attentionMatches.slice(0, 3).map((entry) => {
          const entrySpec = entry.vehicleSpec;
          const rawEntryBattery =
            entrySpec.battery && isEntityVisible(hass, entrySpec.battery, excludedSet)
              ? Number(hass.states[entrySpec.battery]?.state)
              : Number.NaN;
          const isChargingEntry = entry.reason === translate("live.vehicle_charging", language);
          const shortStatus =
            isChargingEntry && Number.isFinite(rawEntryBattery)
              ? `${Math.round(rawEntryBattery)}%`
              : entry.reason;
          const rowTone =
            entry.color === "red"
              ? "red"
              : entry.color === "orange"
                ? "orange"
                : entry.color === "green"
                  ? "green"
                  : "blue";
          return {
            icon: entrySpec.icon || "mdi:car-electric",
            label: entrySpec.name,
            count: shortStatus,
            tone: rowTone,
          };
        });
        vehicleBentoWidget = {
          type: "vehicle_multi",
          rows: vehicleRows,
        };
      }

      return {
        name: isSingle
          ? firstMatch.vehicleSpec.name
          : translate("live.vehicles_attention_count", language, {
              count: attentionMatches.length,
            }),
        subtitle: isSingle
          ? firstMatch.reason
          : attentionMatches.map((entry) => entry.reason).join(" · "),
        icon: firstMatch.vehicleSpec.icon || "mdi:car-electric",
        color: firstMatch.color,
        isActive: true,
        defaultBentoSize: vehicleBentoSize,
        bentoWidget: vehicleBentoWidget,
        attentionKey: vehicleAttentionFingerprint ? "vehicles_attention" : "",
        attentionFingerprint: vehicleAttentionFingerprint,
        tapAction: {
          type: "navigate",
          navigationPath: isSingle ? `vehicle_${firstMatch.vehicleSpec.slug}` : "vehicles",
        },
        holdAction:
          isSingle && firstMatch.lockId
            ? {
                type: "service",
                performAction: "lock.lock",
                target: { entity_id: firstMatch.lockId },
              }
            : undefined,
      };
    }

    if (kind === "vehicle_preheat") {
      const weatherId = rawItem.weather_entity;
      const threshold = Number(rawItem.temp_threshold ?? 5);
      const weatherState = weatherId ? hass.states[weatherId] : null;
      const outdoorTemp = Number(weatherState?.attributes?.temperature);
      if (!weatherState || Number.isNaN(outdoorTemp) || outdoorTemp >= threshold) {
        return null;
      }

      // Contextual relevance: only show on Home during morning departure window OR within N minutes before a timed calendar event.
      const parseMinutes = (hhmm, fallbackMinutes) => {
        const match = String(hhmm || "").match(/^(\d{1,2}):(\d{2})$/);
        if (!match) {
          return fallbackMinutes;
        }
        return Number(match[1]) * 60 + Number(match[2]);
      };
      const nowDate = new Date();
      const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
      const morningStartMin = parseMinutes(rawItem.morning_start, 5 * 60 + 30);
      const morningEndMin = parseMinutes(rawItem.morning_end, 9 * 60 + 30);
      const isMorningWindow = nowMinutes >= morningStartMin && nowMinutes <= morningEndMin;

      const calendarWindowMs = Number(rawItem.calendar_window_minutes ?? 90) * 60 * 1000;
      const calendarIds = (rawItem.calendar_entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      const nowMs = nowDate.getTime();
      let upcomingEventTimeLabel = null;
      let soonestUpcomingMs = Infinity;

      for (const calendarId of calendarIds) {
        const calState = hass.states[calendarId];
        if (!calState || calState.attributes?.all_day === true) {
          continue;
        }
        const startTimeRaw = String(calState.attributes?.start_time || "");
        if (!startTimeRaw || startTimeRaw.length <= 10) {
          continue;
        }
        const parsedStartMs = new Date(startTimeRaw).getTime();
        if (
          !Number.isNaN(parsedStartMs) &&
          parsedStartMs >= nowMs &&
          parsedStartMs - nowMs <= calendarWindowMs &&
          parsedStartMs < soonestUpcomingMs
        ) {
          soonestUpcomingMs = parsedStartMs;
          const startDate = new Date(parsedStartMs);
          upcomingEventTimeLabel = `${String(startDate.getHours()).padStart(2, "0")}:${String(
            startDate.getMinutes()
          ).padStart(2, "0")}`;
        }
      }

      if (!isMorningWindow && !upcomingEventTimeLabel) {
        return null;
      }

      const cooldownMinutes = Number(rawItem.preheat_cooldown_minutes ?? 15);
      const vehicleSpecs = Array.isArray(rawItem.vehicles) ? rawItem.vehicles : [];
      const eligibleVehicles = vehicleSpecs.filter((vehicleSpec) => {
        const hasClimateAction = Boolean(
          (vehicleSpec.climate && isEntityVisible(hass, vehicleSpec.climate, excludedSet)) ||
            (vehicleSpec.preheat_button &&
              isEntityVisible(hass, vehicleSpec.preheat_button, excludedSet))
        );
        if (!hasClimateAction) {
          return false;
        }
        // Skip vehicles that are already preheating (active climate, active HVAC, or button pressed recently).
        const climateState = vehicleSpec.climate ? hass.states[vehicleSpec.climate]?.state : null;
        if (climateState && !["off", "unavailable", "unknown"].includes(climateState)) {
          return false;
        }
        if (vehicleSpec.hvac_binary && hass.states[vehicleSpec.hvac_binary]?.state === "on") {
          return false;
        }
        if (
          vehicleSpec.preheat_button &&
          isTimestampWithinMinutes(hass.states[vehicleSpec.preheat_button]?.state, cooldownMinutes)
        ) {
          return false;
        }
        if (vehicleSpec.location && hass.states[vehicleSpec.location]) {
          return hass.states[vehicleSpec.location].state === "home";
        }
        return true;
      });

      if (eligibleVehicles.length === 0) {
        return null;
      }

      const tempUnit = weatherState.attributes?.temperature_unit || "°C";
      const tempText = `${Number(outdoorTemp.toFixed(1))} ${tempUnit}`;

      let tapAction;
      if (eligibleVehicles.length === 1) {
        const onlyVehicle = eligibleVehicles[0];
        const confirmText = translate("confirm.preheat_vehicle", language, {
          name: onlyVehicle.name,
        });
        if (onlyVehicle.preheat_button && hass.states[onlyVehicle.preheat_button]) {
          tapAction = {
            type: "service",
            performAction: "button.press",
            target: { entity_id: onlyVehicle.preheat_button },
            confirmationText: confirmText,
            toastMessage: translate("toast.preheat_sent", language, { name: onlyVehicle.name }),
          };
        } else {
          tapAction = {
            type: "service",
            performAction: "climate.turn_on",
            target: { entity_id: onlyVehicle.climate },
            confirmationText: confirmText,
            toastMessage: translate("toast.preheat_sent", language, { name: onlyVehicle.name }),
          };
        }
      } else {
        tapAction = {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#vehicle-preheat",
        };
      }

      return {
        name:
          eligibleVehicles.length === 1
            ? `${translate("live.preheat_vehicle", language)} · ${eligibleVehicles[0].name}`
            : translate("live.preheat_vehicle", language),
        subtitle: upcomingEventTimeLabel
          ? translate("live.preheat_before_event", language, {
              temp: tempText,
              time: upcomingEventTimeLabel,
            })
          : translate("live.preheat_outside", language, { temp: tempText }),
        icon: "mdi:car-defrost-front",
        color: "blue",
        isActive: true,
        defaultBentoSize: eligibleVehicles.length === 1 ? "2x1" : "1x1",
        bentoWidget: {
          type: "vehicle_preheat",
          preheatSlug: eligibleVehicles.length === 1 ? eligibleVehicles[0].slug || "single" : "",
          preheatAction: eligibleVehicles.length === 1 ? tapAction : null,
        },
        tapAction,
        holdAction: {
          type: "navigate",
          navigationPath: "vehicles",
        },
      };
    }

    if (kind === "calendar") {
      const calendarIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (calendarIds.length === 0) {
        return null;
      }

      this._ensureCalendarEventsFresh(calendarIds);
      const agenda = resolveCalendarAgenda(hass, calendarIds, {
        language,
        lookaheadDays: 2,
        maxEvents: 3,
        horizonHours: 18,
        compactToday: true,
      });

      if (agenda.events.length === 0) {
        return null;
      }

      const todoIds = (rawItem.todo_entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      let todoCount = 0;
      for (const tid of todoIds) {
        const val = Number(hass.states?.[tid]?.state);
        if (Number.isFinite(val) && val > 0) todoCount += Math.round(val);
      }
      const todoBadge =
        todoCount > 0
          ? todoCount === 1
            ? translate("live.todo_count_one", language)
            : translate("live.todo_count_many", language, { count: todoCount })
          : "";

      const primaryEvent = agenda.events[0];
      const compactSubtitle =
        agenda.extraTodayLabel && primaryEvent.isToday
          ? `${primaryEvent.whenLabel} · ${agenda.extraTodayLabel}`
          : primaryEvent.whenLabel || translate("live.calendar", language);

      return {
        name: primaryEvent.summary,
        subtitle: compactSubtitle,
        icon: "mdi:calendar-clock",
        color: "indigo",
        isActive: Boolean(primaryEvent.isOngoing || (primaryEvent.isToday && primaryEvent.isAllDay)),
        defaultBentoSize: agenda.events.length >= 2 ? "2x2" : "2x1",
        bentoWidget: {
          type: "calendar",
          headerLabel: translate("live.calendar", language),
          events: agenda.events,
          extraTodayLabel: agenda.extraTodayLabel,
          todoBadge,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "calendar",
        },
        holdAction: rawItem.hold_navigation_path
          ? {
              type: "navigate",
              navigationPath: rawItem.hold_navigation_path,
            }
          : undefined,
      };
    }

    if (kind === "indoor_climate") {
      const tempIds = (rawItem.temperature_entities || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      const humIds = (rawItem.humidity_entities || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      const climateIds = (rawItem.climate_entities || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      const temps = [];
      for (const id of tempIds) {
        const val = Number(hass.states[id]?.state);
        if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
      }
      if (temps.length === 0) {
        for (const id of climateIds) {
          const val = Number(hass.states[id]?.attributes?.current_temperature);
          if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
        }
      }
      const humidities = [];
      for (const id of humIds) {
        const val = Number(hass.states[id]?.state);
        if (Number.isFinite(val) && val >= 0 && val <= 100) humidities.push(val);
      }
      if (temps.length === 0 && humidities.length === 0) {
        return null;
      }
      const heatingCount = climateIds.filter(
        (id) => hass.states[id]?.attributes?.hvac_action === "heating"
      ).length;
      const unit = hass.config?.unit_system?.temperature || "°C";
      const avgTemp = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
      const avgHum =
        humidities.length > 0
          ? Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length)
          : null;
      const tempText = avgTemp !== null ? `${avgTemp.toFixed(1)} ${unit}` : "";
      const humidityText = avgHum !== null ? `${avgHum}%` : "";
      const minT = temps.length >= 2 ? Math.min(...temps) : null;
      const maxT = temps.length >= 2 ? Math.max(...temps) : null;
      const rangeText =
        minT !== null && maxT !== null && maxT - minT >= 0.4
          ? `${minT.toFixed(1)}–${maxT.toFixed(1)} ${unit}`
          : "";
      const heatingLabel =
        heatingCount > 0
          ? translate("live.heating_rooms_count", language, { count: heatingCount })
          : "";
      return {
        name: rawItem.name || translate("live.indoor_climate", language),
        subtitle: [tempText, humidityText].filter(Boolean).join(" · "),
        icon: "mdi:home-thermometer-outline",
        color: "teal",
        isActive: false,
        defaultBentoSize: "1x1",
        bentoWidget: {
          type: "indoor_climate",
          tempText: tempText || humidityText,
          humidityText,
          rangeText,
          heatingLabel,
          isHeating: heatingCount > 0,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "climate",
        },
      };
    }

    if (kind === "security_status") {
      const lockIds = (rawItem.locks || []).filter((id) => isEntityVisible(hass, id, excludedSet));
      const doorIds = (rawItem.doors_windows || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      const alarmIds = (rawItem.alarms || []).filter((id) => isEntityVisible(hass, id, excludedSet));
      const alertIds = (rawItem.alerts || []).filter((id) => isEntityVisible(hass, id, excludedSet));
      const extraIds = (rawItem.extra_entities || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      const cameraIds = (rawItem.cameras || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      if (
        lockIds.length === 0 &&
        doorIds.length === 0 &&
        alarmIds.length === 0 &&
        alertIds.length === 0 &&
        extraIds.length === 0
      ) {
        return null;
      }
      const activeAlerts = alertIds.filter((id) => hass.states[id]?.state === "on");
      const openDoors = [...doorIds, ...extraIds].filter((id) =>
        ["on", "open"].includes(String(hass.states[id]?.state || "").toLowerCase())
      );
      const unlockedLocks = lockIds.filter((id) => hass.states[id]?.state === "unlocked");
      const openTotal = openDoors.length + unlockedLocks.length;

      let subtitle = translate("live.security_secure", language);
      let color = "green";
      let icon = "mdi:shield-check-outline";
      let isActive = false;

      if (activeAlerts.length > 0) {
        subtitle =
          activeAlerts.length === 1
            ? translate("live.security_alert_one", language)
            : translate("live.security_alert_many", language, { count: activeAlerts.length });
        color = "red";
        icon = "mdi:shield-alert";
        isActive = true;
      } else if (openTotal > 0) {
        subtitle =
          openTotal === 1
            ? translate("live.security_open_one", language)
            : translate("live.security_open_many", language, { count: openTotal });
        color = "orange";
        icon = "mdi:door-open";
        isActive = true;
      }

      const openNames = [...unlockedLocks, ...openDoors]
        .slice(0, 2)
        .map((id) => {
          const areaId = resolveEntityAreaWithParents(hass, hass.entities?.[id]);
          const areaName = areaId ? hass.areas?.[areaId]?.name || "" : "";
          return areaName || resolveEntityDisplayName(hass, id, "");
        })
        .filter(Boolean);

      const chips = [];
      if (lockIds.length > 0) {
        chips.push({
          icon: unlockedLocks.length > 0 ? "mdi:lock-open-outline" : "mdi:lock-outline",
          label:
            unlockedLocks.length > 0
              ? translate("live.security_unlocked", language, { count: unlockedLocks.length })
              : translate("live.security_locked", language),
          tone: unlockedLocks.length > 0 ? "orange" : "green",
        });
      }
      if (doorIds.length > 0) {
        chips.push({
          icon: openDoors.length > 0 ? "mdi:door-open" : "mdi:door-closed",
          label:
            openDoors.length > 0
              ? openDoors.length === 1
                ? translate("live.security_open_one", language)
                : translate("live.security_open_many", language, { count: openDoors.length })
              : translate("live.perimeter_clear", language),
          tone: openDoors.length > 0 ? "orange" : "",
        });
      }
      if (cameraIds.length > 0) {
        chips.push({
          icon: "mdi:cctv",
          label: translate("live.security_cameras_short", language, { count: cameraIds.length }),
        });
      }

      const securityAlertFingerprint =
        activeAlerts.length > 0 ? [...activeAlerts].sort().join(",") : "";
      registerActiveAttention("security_status", securityAlertFingerprint, this._attentionSourceId);

      return {
        name: rawItem.name || translate("live.security_status", language),
        subtitle,
        icon,
        color,
        isActive,
        defaultBentoSize: activeAlerts.length > 0 ? "2x2" : openTotal > 0 ? "2x1" : "1x1",
        attentionKey: securityAlertFingerprint ? "security_status" : "",
        attentionFingerprint: securityAlertFingerprint,
        bentoWidget: {
          type: "security_status",
          detailText: openNames.join(", ") || translate("live.security_status", language),
          chips,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "security",
        },
        holdAction: rawItem.hold_navigation_path
          ? {
              type: "navigate",
              navigationPath: rawItem.hold_navigation_path,
            }
          : undefined,
      };
    }

    if (kind === "weather_now") {
      const weatherId =
        (rawItem.home_weather_entity && hass.states?.[rawItem.home_weather_entity]
          ? rawItem.home_weather_entity
          : null) ||
        (rawItem.weather_entity && hass.states?.[rawItem.weather_entity]
          ? rawItem.weather_entity
          : null) ||
        Object.keys(hass.states || {}).find((id) => id.startsWith("weather."));
      const weatherState = weatherId ? hass.states?.[weatherId] : null;
      if (!weatherState) {
        return null;
      }
      ensureWeatherForecastsCached(hass, weatherId, {
        onUpdate: () => {
          if (this.isConnected && this._hass) {
            this._evaluateAndRender(true);
          }
        },
      });
      const forecastSummary = resolveWeatherTileForecast(hass, weatherId, { maxHours: 4 });
      const cond = String(weatherState.state || "").toLowerCase();
      const condTranslationKey = `weather.${cond}`;
      const localizedCond = translate(condTranslationKey, language);
      const conditionLabel =
        localizedCond !== condTranslationKey
          ? localizedCond
          : cond.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
      const tempVal = weatherState.attributes?.temperature;
      const tempUnit = weatherState.attributes?.temperature_unit || "°C";
      const tempText =
        tempVal != null && !Number.isNaN(Number(tempVal))
          ? `${Number(tempVal).toFixed(1)} ${tempUnit}`
          : "";
      const rangeText =
        forecastSummary.highTemp !== null && forecastSummary.lowTemp !== null
          ? translate("live.weather_high_low", language, {
              high: forecastSummary.highTemp,
              low: forecastSummary.lowTemp,
            })
          : "";
      const metaParts = [];
      const appTemp = weatherState.attributes?.apparent_temperature;
      if (appTemp != null && !Number.isNaN(Number(appTemp))) {
        metaParts.push(
          translate("live.weather_feels_like", language, { temp: `${Math.round(Number(appTemp))}°` })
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
      const alertSummary = collectHomeRelevantWeatherAlerts(hass, {
        home_weather_entity: rawItem.home_weather_entity || null,
        locations: rawItem.locations || [],
        home_alert_min_level: rawItem.min_level || "yellow",
        excluded_entities: rawItem.excluded_entities || this._config.excluded_entities || [],
        excluded_labels: rawItem.excluded_labels || [],
        vehicle_label: rawItem.vehicle_label || "vehicle",
        language,
      });
      const hasAlert = alertSummary.warnings.length > 0;
      const alertTone = hasAlert
        ? alertSummary.highestLevel === "red"
          ? "red"
          : alertSummary.highestLevel === "orange"
            ? "orange"
            : "amber"
        : "";
      const color = cond === "sunny" ? "amber" : cond === "clear-night" ? "purple" : "blue";

      return {
        name: rawItem.name || translate("live.weather_now", language),
        subtitle: [conditionLabel, tempText].filter(Boolean).join(" · ") || cond,
        icon: resolveWeatherConditionIcon(cond),
        color,
        isActive: false,
        defaultBentoSize: "2x2",
        bentoWidget: {
          type: "weather_now",
          tempText,
          conditionLabel,
          rangeText,
          hourlySlots: forecastSummary.hourlySlots,
          metaText: metaParts.slice(0, 3).join(" · "),
          alertLabel: hasAlert ? translate("live.weather_alert", language) : "",
          alertTone,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#weather",
        },
        holdAction: {
          type: "navigate",
          navigationPath: rawItem.hold_navigation_path || "weather",
        },
      };
    }

    if (kind === "rain_now") {
      const weatherId =
        (rawItem.home_weather_entity && hass.states?.[rawItem.home_weather_entity]
          ? rawItem.home_weather_entity
          : null) ||
        (rawItem.weather_entity && hass.states?.[rawItem.weather_entity]
          ? rawItem.weather_entity
          : null) ||
        Object.keys(hass.states || {}).find((id) => id.startsWith("weather."));
      const weatherState = weatherId ? hass.states?.[weatherId] : null;
      if (!weatherState) {
        return null;
      }
      ensureWeatherForecastsCached(hass, weatherId, {
        onUpdate: () => {
          if (this.isConnected && this._hass) {
            this._evaluateAndRender(true);
          }
        },
      });
      const forecastSummary = resolveWeatherTileForecast(hass, weatherId, { maxHours: 4 });
      const rain = forecastSummary.rainSummary;
      if (!rain.isRainingNow && !rain.isRainSoon) {
        registerActiveAttention("rain_now", "", this._attentionSourceId);
        return null;
      }
      const rainAttentionFingerprint = `${rain.isRainingNow ? "now" : "soon"}:${rain.isSnow ? "snow" : "rain"}:${rain.startsAtTime || ""}`;
      registerActiveAttention("rain_now", rainAttentionFingerprint, this._attentionSourceId);
      const isSnow = rain.isSnow;
      const titleKey = rain.isRainingNow
        ? isSnow
          ? "live.snow_now"
          : "live.rain_now"
        : isSnow
          ? "live.snow_soon"
          : "live.rain_soon";
      const intensityText =
        rain.precipMm !== null
          ? `${rain.precipMm < 1 ? rain.precipMm.toFixed(1) : Math.round(rain.precipMm * 10) / 10} ${forecastSummary.precipUnit}`
          : rain.precipProb !== null
            ? `${rain.precipProb}%`
            : "";
      const timingText = rain.isRainingNow
        ? rain.endsAtTime
          ? translate("live.rain_stops_at", language, { time: rain.endsAtTime })
          : translate("live.rain_continuing", language)
        : rain.startsAtTime
          ? translate("live.rain_from", language, { time: rain.startsAtTime })
          : "";
      const subtitle = [timingText, intensityText].filter(Boolean).join(" · ");
      const icon = isSnow
        ? "mdi:weather-snowy"
        : String(weatherState.state || "").toLowerCase() === "pouring"
          ? "mdi:weather-pouring"
          : "mdi:weather-rainy";
      return {
        name: rawItem.name || translate(titleKey, language),
        subtitle: subtitle || translate(titleKey, language),
        icon,
        color: "blue",
        isActive: rain.isRainingNow,
        defaultBentoSize: rain.isRainingNow
          ? Array.isArray(rain.wetHours) && rain.wetHours.length >= 2
            ? "2x2"
            : "2x1"
          : "1x1",
        attentionKey: "rain_now",
        attentionFingerprint: rainAttentionFingerprint,
        bentoWidget: {
          type: "rain_now",
          isRainingNow: rain.isRainingNow,
          isRainSoon: rain.isRainSoon,
          intensityBadge: intensityText,
          hourlySlots: rain.wetHours,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#weather",
        },
        holdAction: {
          type: "navigate",
          navigationPath: rawItem.hold_navigation_path || "weather",
        },
      };
    }

    if (kind === "todo_list") {
      const todoIds = (rawItem.entities || []).filter((id) =>
        isEntityVisible(hass, id, excludedSet)
      );
      if (todoIds.length === 0) {
        return null;
      }
      ensureTodoItemsCached(hass, todoIds, {
        onUpdate: () => {
          if (this.isConnected && this._hass) {
            this._evaluateAndRender(true);
          }
        },
      });
      const preview = resolveTodoPreview(hass, todoIds, { maxItems: 3 });
      const countBadge =
        preview.totalActiveCount > 0
          ? preview.totalActiveCount === 1
            ? translate("live.todo_count_one", language)
            : translate("live.todo_count_many", language, { count: preview.totalActiveCount })
          : "";
      const resolvedTitle =
        rawItem.name ||
        (todoIds.length === 1 ? preview.listName : translate("live.todo_list", language)) ||
        translate("live.todo_list", language);
      return {
        name: resolvedTitle,
        subtitle: countBadge || translate("live.todo_all_done", language),
        icon: "mdi:checkbox-marked-outline",
        color: preview.totalActiveCount > 0 ? "primary" : "neutral",
        isActive: preview.totalActiveCount > 0,
        defaultBentoSize: preview.items.length >= 2 ? "2x2" : "1x1",
        bentoWidget: {
          type: "todo_list",
          todoIds,
          countBadge,
          items: preview.items,
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#todo",
        },
        holdAction: {
          type: "navigate",
          navigationPath: rawItem.hold_navigation_path || "calendar",
        },
      };
    }

    if (kind === "security_perimeter") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (candidateIds.length === 0) {
        return null;
      }
      const openIds = candidateIds.filter((entityId) => {
        const stateValue = hass.states[entityId]?.state;
        return stateValue === "on" || stateValue === "unlocked" || stateValue === "open";
      });
      const hasOpen = openIds.length > 0;
      return {
        name: rawItem.name || translate("live.perimeter", language),
        subtitle: hasOpen
          ? translate("live.perimeter_open", language, { count: openIds.length })
          : translate("live.perimeter_clear", language),
        icon: hasOpen ? "mdi:shield-alert" : "mdi:shield-check",
        color: hasOpen ? "red" : "green",
        isActive: hasOpen,
        tapAction: rawItem.navigation_path
          ? { type: "navigate", navigationPath: rawItem.navigation_path }
          : openIds.length === 1
            ? { type: "more-info", entityId: openIds[0] }
            : undefined,
      };
    }

    if (kind === "security_presence") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (candidateIds.length === 0) {
        return null;
      }
      const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
      const hasActive = activeIds.length > 0;
      return {
        name: rawItem.name || translate("live.presence", language),
        subtitle: hasActive
          ? translate("live.presence_active", language, { count: activeIds.length })
          : translate("live.presence_quiet", language),
        icon: hasActive ? "mdi:motion-sensor" : "mdi:motion-sensor-off",
        color: hasActive ? "amber" : "neutral",
        isActive: hasActive,
        tapAction: rawItem.navigation_path
          ? { type: "navigate", navigationPath: rawItem.navigation_path }
          : activeIds.length === 1
            ? { type: "more-info", entityId: activeIds[0] }
            : undefined,
      };
    }

    if (kind === "security_outdoor") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (candidateIds.length === 0) {
        return null;
      }
      const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
      const hasActive = activeIds.length > 0;
      return {
        name: rawItem.name || translate("live.outdoor_activity", language),
        subtitle: hasActive
          ? translate("live.presence_active", language, { count: activeIds.length })
          : translate("live.presence_quiet", language),
        icon: hasActive ? "mdi:motion-sensor" : "mdi:cctv",
        color: hasActive ? "amber" : "neutral",
        isActive: hasActive,
        tapAction: rawItem.navigation_path
          ? { type: "navigate", navigationPath: rawItem.navigation_path }
          : activeIds.length === 1
            ? { type: "more-info", entityId: activeIds[0] }
            : undefined,
      };
    }

    if (kind === "indoor_air") {
      const sensorIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (sensorIds.length === 0) {
        return null;
      }

      const pm25Threshold = Number(rawItem.pm25_threshold ?? 25);
      const co2Threshold = Number(rawItem.co2_threshold ?? 1000);
      const humidityThreshold = Number(rawItem.humidity_threshold ?? 72);
      const fanIds = (rawItem.fan_entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );

      let worstIssue = null;
      for (const sensorId of sensorIds) {
        const stateObject = hass.states[sensorId];
        const numericValue = Number(stateObject?.state);
        if (Number.isNaN(numericValue)) {
          continue;
        }
        const deviceClass = String(stateObject.attributes?.device_class || "").toLowerCase();
        let severity = 0;
        let subtitle = "";
        let icon = "mdi:air-filter";
        let color = "orange";

        if (deviceClass === "pm25" && numericValue >= pm25Threshold) {
          severity = 3 + numericValue / pm25Threshold;
          subtitle = translate("live.high_pm25", language, { value: Math.round(numericValue) });
          icon = "mdi:air-filter";
          color = numericValue >= pm25Threshold * 2 ? "red" : "orange";
        } else if (deviceClass === "carbon_dioxide" && numericValue >= co2Threshold) {
          severity = 3 + numericValue / co2Threshold;
          subtitle = translate("live.high_co2", language, { value: Math.round(numericValue) });
          icon = "mdi:molecule-co2";
          color = numericValue >= co2Threshold * 1.5 ? "red" : "orange";
        } else if (deviceClass === "aqi" && numericValue >= 100) {
          severity = 3 + numericValue / 100;
          subtitle = translate("live.high_aqi", language, { value: Math.round(numericValue) });
          icon = "mdi:air-filter";
          color = numericValue >= 150 ? "red" : "orange";
        } else if (deviceClass === "humidity" && numericValue >= humidityThreshold) {
          severity = 1 + numericValue / humidityThreshold;
          subtitle = translate("live.high_humidity", language, { value: Math.round(numericValue) });
          icon = "mdi:water-percent-alert";
          color = numericValue >= humidityThreshold + 10 ? "orange" : "blue";
        }

        if (severity > 0 && (!worstIssue || severity > worstIssue.severity)) {
          const entityEntry = hass.entities?.[sensorId];
          const areaId = resolveEntityAreaWithParents(hass, entityEntry);
          const areaName = areaId ? hass.areas?.[areaId]?.name || "" : "";
          worstIssue = {
            sensorId,
            areaId,
            name: areaName || stateObject.attributes?.friendly_name || translate("live.indoor_air", language),
            subtitle,
            icon,
            color,
            severity,
          };
        }
      }

      if (!worstIssue) {
        registerActiveAttention("indoor_air", "", this._attentionSourceId);
        clearAttentionPrefix("indoor_air:");
        return null;
      }

      const isUrgentIndoorAir = worstIssue.color === "red" || worstIssue.color === "orange";
      const indoorAirFingerprint = isUrgentIndoorAir
        ? `${worstIssue.sensorId}:${worstIssue.color}`
        : "";
      const indoorAirKey = worstIssue.areaId ? `indoor_air:${worstIssue.areaId}` : "indoor_air";
      registerActiveAttention("indoor_air", indoorAirFingerprint, this._attentionSourceId);
      clearAttentionPrefix("indoor_air:", isUrgentIndoorAir && worstIssue.areaId ? indoorAirKey : "");
      if (worstIssue.areaId) {
        registerActiveAttention(indoorAirKey, indoorAirFingerprint, this._attentionSourceId);
      }

      // If the affected room has an inactive air purifier/fan, long-press starts it directly.
      let matchingOffFanId = null;
      if (worstIssue.areaId) {
        matchingOffFanId =
          fanIds.find((fanId) => {
            const fanArea = resolveEntityAreaWithParents(hass, hass.entities?.[fanId]);
            return fanArea === worstIssue.areaId && hass.states[fanId]?.state === "off";
          }) || null;
      }

      return {
        name: worstIssue.name,
        subtitle: worstIssue.subtitle,
        icon: worstIssue.icon,
        color: worstIssue.color,
        isActive: true,
        defaultBentoSize: matchingOffFanId ? "2x1" : "1x1",
        bentoWidget: {
          type: "indoor_air",
          fanEntityId: matchingOffFanId,
        },
        attentionKey: isUrgentIndoorAir ? indoorAirKey : "",
        attentionFingerprint: indoorAirFingerprint,
        tapAction: worstIssue.areaId
          ? { type: "navigate", navigationPath: `room_${worstIssue.areaId}` }
          : { type: "more-info", entityId: worstIssue.sensorId },
        holdAction: matchingOffFanId
          ? {
              type: "service",
              performAction: "fan.turn_on",
              target: { entity_id: matchingOffFanId },
              toastMessage: translate("toast.turned_on", language, {
                name: hass.states[matchingOffFanId]?.attributes?.friendly_name || matchingOffFanId,
              }),
            }
          : { type: "more-info", entityId: worstIssue.sensorId },
      };
    }

    if (kind === "active_appliances") {
      const candidateIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      if (candidateIds.length === 0) {
        return null;
      }

      const activeEntries = [];
      for (const entityId of candidateIds) {
        const domain = entityId.split(".")[0];
        const stateObject = hass.states[entityId];
        const stateValue = String(stateObject?.state || "").toLowerCase();
        const isActive =
          (domain === "fan" && stateValue === "on") ||
          (domain === "vacuum" && ["cleaning", "returning"].includes(stateValue)) ||
          (domain === "lawn_mower" && ["mowing", "returning"].includes(stateValue));
        if (!isActive) {
          continue;
        }
        const entityEntry = hass.entities?.[entityId];
        const areaId = resolveEntityAreaWithParents(hass, entityEntry);
        const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
        let statusKey = "live.appliance_running";
        if (stateValue === "cleaning") statusKey = "live.appliance_cleaning";
        else if (stateValue === "mowing") statusKey = "live.appliance_mowing";
        else if (stateValue === "returning") statusKey = "live.appliance_returning";

        let defaultIcon = "mdi:air-purifier";
        if (domain === "vacuum") defaultIcon = "mdi:robot-vacuum";
        else if (domain === "lawn_mower") defaultIcon = "mdi:robot-mower";

        const statusLabel = translate(statusKey, language);
        activeEntries.push({
          entityId,
          domain,
          areaId,
          areaName,
          name: resolveEntityDisplayName(hass, entityId, areaName, { preferDeviceName: true }),
          icon: stateObject.attributes?.icon || defaultIcon,
          subtitle: areaName ? `${statusLabel} · ${areaName}` : statusLabel,
        });
      }

      if (activeEntries.length === 0) {
        return null;
      }

      const primary = activeEntries[0];
      const isSingle = activeEntries.length === 1;
      let holdAction;
      if (isSingle) {
        const stopAction =
          primary.domain === "fan"
            ? "fan.turn_off"
            : primary.domain === "vacuum"
              ? "vacuum.return_to_base"
              : "lawn_mower.dock";
        holdAction = {
          type: "service",
          performAction: stopAction,
          target: { entity_id: primary.entityId },
          toastMessage: translate("toast.turned_off", language, { name: primary.name }),
        };
      }

      return {
        name: isSingle ? primary.name : translate("live.appliances", language),
        subtitle: isSingle
          ? primary.subtitle
          : translate("live.appliances_active_count", language, { count: activeEntries.length }),
        icon: primary.icon,
        color: "teal",
        isActive: true,
        defaultBentoSize: isSingle ? "2x1" : "1x1",
        bentoWidget: {
          type: "active_appliances",
          isFan: primary.domain === "fan",
          stopEntityId: isSingle ? primary.entityId : "",
          stopDomain: isSingle ? primary.domain : "",
          stopIcon: primary.domain === "fan" ? "mdi:power" : "mdi:home-import-outline",
          stopLabel:
            primary.domain === "fan"
              ? translate("live.action_stop", language)
              : translate("live.action_dock", language),
        },
        tapAction:
          isSingle && primary.areaId
            ? { type: "navigate", navigationPath: `room_${primary.areaId}` }
            : isSingle
              ? { type: "more-info", entityId: primary.entityId }
              : { type: "navigate", navigationPath: "climate" },
        holdAction,
      };
    }

    if (kind === "system_attention") {
      const lowThreshold = Number(rawItem.low_battery_threshold ?? 20);
      const checkUpdates = rawItem.show_updates !== false;
      const checkUnavailable = rawItem.show_unavailable !== false;
      const minUnavailableMs = resolveUnavailableMinMs(rawItem);
      const nowMs = Date.now();
      const unavailableContext = createUnavailableFilterContext(hass, rawItem);
      const vehicleMatcher = createVehicleUnavailableMatcher(hass, rawItem);
      const excludedDevices = new Set(rawItem.excluded_devices || []);
      const excludedAreas = new Set(rawItem.excluded_areas || []);
      const excludedLabels = new Set(rawItem.excluded_labels || []);

      const lowBatteryItems = [];
      let lowestBatteryPercent = 100;
      const updateItems = [];
      const unavailableItems = [];
      let soonestUnavailableExpiryMs = 0;
      let hasBackupError = false;

      for (const [entityId, stateObject] of Object.entries(hass.states || {})) {
        if (excludedSet.has(entityId)) {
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
        const deviceChain = getDeviceChainForId(hass, entityEntry?.device_id);
        if (deviceChain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
          continue;
        }
        const areaId =
          entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
        if (areaId && excludedAreas.has(areaId)) {
          continue;
        }
        const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
        if (excludedLabels.size > 0) {
          const labels = [
            ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
            ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
          ];
          if (labels.some((labelId) => excludedLabels.has(labelId))) {
            continue;
          }
        }

        const currentState = stateObject?.state;
        const deviceClass = stateObject?.attributes?.device_class;

        if (
          checkUnavailable &&
          currentState === "unavailable" &&
          !shouldIgnoreUnavailableEntity(
            entityId,
            entityEntry,
            stateObject,
            deviceChain,
            unavailableContext
          )
        ) {
          const cooldown = evaluateUnavailableCooldown(stateObject, minUnavailableMs, nowMs);
          if (cooldown.isEligible) {
            unavailableItems.push({
              entityId,
              displayName: resolveEntityDisplayName(hass, entityId, areaName, {
                preferDeviceName: true,
              }),
              areaName,
            });
          } else if (
            cooldown.expiresAtMs &&
            (soonestUnavailableExpiryMs === 0 || cooldown.expiresAtMs < soonestUnavailableExpiryMs)
          ) {
            soonestUnavailableExpiryMs = cooldown.expiresAtMs;
          }
        }
        if (checkUpdates && entityId.startsWith("update.") && currentState === "on") {
          updateItems.push({
            entityId,
            displayName: resolveEntityDisplayName(hass, entityId, areaName),
            areaName,
          });
        }
        const isVehicleBattery = isVehicleEntityForUnavailable(
          entityId,
          entityEntry,
          deviceChain,
          vehicleMatcher
        );
        if (!isVehicleBattery && entityId.startsWith("sensor.") && deviceClass === "battery") {
          const parsedLevel = Number(currentState);
          if (!Number.isNaN(parsedLevel) && parsedLevel <= lowThreshold) {
            const roundedLevel = Math.round(parsedLevel);
            lowBatteryItems.push({
              entityId,
              level: roundedLevel,
              displayName: resolveEntityDisplayName(hass, entityId, areaName, {
                stripBatterySuffix: true,
                preferDeviceName: true,
              }),
              areaName,
            });
            if (roundedLevel < lowestBatteryPercent) {
              lowestBatteryPercent = roundedLevel;
            }
          }
        } else if (
          !isVehicleBattery &&
          entityId.startsWith("binary_sensor.") &&
          deviceClass === "battery" &&
          currentState === "on"
        ) {
          lowBatteryItems.push({
            entityId,
            level: null,
            displayName: resolveEntityDisplayName(hass, entityId, areaName, {
              stripBatterySuffix: true,
              preferDeviceName: true,
            }),
            areaName,
          });
          lowestBatteryPercent = Math.min(lowestBatteryPercent, lowThreshold);
        }
        if (
          entityId.startsWith("sensor.") &&
          entityId.includes("backup") &&
          entityId.includes("manager_state") &&
          currentState === "error"
        ) {
          hasBackupError = true;
        }
      }

      const lowBatteryCount = lowBatteryItems.length;
      const updatesCount = updateItems.length;
      const unavailableCount = countGroupedUnavailableItems(
        hass,
        unavailableItems.map((entry) => entry.entityId)
      );

      this._syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);

      const activeCategories =
        (lowBatteryCount > 0 ? 1 : 0) +
        (updatesCount > 0 ? 1 : 0) +
        (unavailableCount > 0 ? 1 : 0) +
        (hasBackupError ? 1 : 0);

      if (activeCategories === 0) {
        registerActiveAttention("system_attention", "", this._attentionSourceId);
        return null;
      }

      const hasUrgentSystemIssue =
        lowBatteryCount > 0 || hasBackupError || unavailableCount > 0;
      const systemAttentionFingerprint = hasUrgentSystemIssue
        ? `bat:${lowBatteryCount}|unavail:${unavailableCount}|bak:${hasBackupError ? 1 : 0}`
        : "";
      registerActiveAttention(
        "system_attention",
        systemAttentionFingerprint,
        this._attentionSourceId
      );

      if (activeCategories === 1) {
        if (lowBatteryCount > 0) {
          if (lowBatteryCount === 1) {
            const singleBattery = lowBatteryItems[0];
            const levelText =
              singleBattery.level !== null
                ? translate("live.low_battery_single", language, { level: singleBattery.level })
                : translate("live.low_battery", language);
            return {
              name: singleBattery.displayName || translate("live.low_battery", language),
              subtitle: singleBattery.areaName
                ? `${levelText} · ${singleBattery.areaName}`
                : `${translate("live.low_battery", language)} · ${levelText}`,
              icon: "mdi:battery-alert",
              color: "red",
              isActive: true,
              defaultBentoSize: "1x1",
              attentionKey: "system_attention",
              attentionFingerprint: systemAttentionFingerprint,
              tapAction: {
                type: "navigate_batteries",
                navigationPath: "system_batteries",
                filter: "low",
              },
              holdAction: { type: "navigate", navigationPath: "more" },
            };
          }
          return {
            name: translate("live.low_battery", language),
            subtitle: translate("live.low_battery_multi", language, {
              count: lowBatteryCount,
              level: lowestBatteryPercent,
            }),
            icon: "mdi:battery-alert",
            color: "red",
            isActive: true,
            defaultBentoSize: "1x1",
            attentionKey: "system_attention",
            attentionFingerprint: systemAttentionFingerprint,
            tapAction: {
              type: "navigate_batteries",
              navigationPath: "system_batteries",
              filter: "low",
            },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        if (updatesCount > 0) {
          if (updatesCount === 1) {
            const singleUpdate = updateItems[0];
            return {
              name: singleUpdate.displayName || translate("live.updates", language),
              subtitle: translate("live.update_ready_single", language),
              icon: "mdi:update",
              color: "blue",
              isActive: true,
              defaultBentoSize: "1x1",
              tapAction: { type: "navigate", navigationPath: "#system-updates" },
              holdAction: { type: "navigate", navigationPath: "more" },
            };
          }
          return {
            name: translate("live.updates", language),
            subtitle: translate("live.updates_ready", language, { count: updatesCount }),
            icon: "mdi:update",
            color: "blue",
            isActive: true,
            defaultBentoSize: "1x1",
            tapAction: { type: "navigate", navigationPath: "#system-updates" },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        if (unavailableCount > 0) {
          if (unavailableCount === 1) {
            const singleUnavailable = unavailableItems[0];
            const offlineLabel = translate("live.offline_single", language);
            return {
              name: singleUnavailable.displayName || translate("live.unavailable", language),
              subtitle: singleUnavailable.areaName
                ? `${offlineLabel} · ${singleUnavailable.areaName}`
                : offlineLabel,
              icon: "mdi:cloud-off-outline",
              color: "orange",
              isActive: true,
              defaultBentoSize: "1x1",
              attentionKey: "system_attention",
              attentionFingerprint: systemAttentionFingerprint,
              tapAction: { type: "navigate", navigationPath: "#system-unavailable" },
              holdAction: { type: "navigate", navigationPath: "more" },
            };
          }
          return {
            name: translate("live.unavailable", language),
            subtitle: translate("live.unavailable_count", language, { count: unavailableCount }),
            icon: "mdi:cloud-off-outline",
            color: "orange",
            isActive: true,
            defaultBentoSize: "1x1",
            attentionKey: "system_attention",
            attentionFingerprint: systemAttentionFingerprint,
            tapAction: { type: "navigate", navigationPath: "#system-unavailable" },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.backup_issue", language),
          subtitle: translate("live.backup_error", language),
          icon: "mdi:cloud-alert-outline",
          color: "red",
          isActive: true,
          defaultBentoSize: "1x1",
          attentionKey: "system_attention",
          attentionFingerprint: systemAttentionFingerprint,
          tapAction: { type: "navigate", navigationPath: "/config/backup" },
        };
      }

      const summaryParts = [];
      if (lowBatteryCount > 0) {
        summaryParts.push(translate("live.low_battery_summary", language, { count: lowBatteryCount }));
      }
      if (unavailableCount > 0) {
        summaryParts.push(translate("live.unavailable_count", language, { count: unavailableCount }));
      }
      if (updatesCount > 0) {
        summaryParts.push(translate("live.updates_summary", language, { count: updatesCount }));
      }
      if (hasBackupError) {
        summaryParts.push(translate("live.backup_issue", language));
      }
      const totalIssues =
        lowBatteryCount + updatesCount + unavailableCount + (hasBackupError ? 1 : 0);

      const systemChips = [];
      if (lowBatteryCount > 0) {
        systemChips.push({
          icon: "mdi:battery-alert",
          label: translate("live.low_battery_summary", language, { count: lowBatteryCount }),
          tone: "red",
        });
      }
      if (unavailableCount > 0) {
        systemChips.push({
          icon: "mdi:cloud-off-outline",
          label: translate("live.unavailable_count", language, { count: unavailableCount }),
          tone: "orange",
        });
      }
      if (updatesCount > 0) {
        systemChips.push({
          icon: "mdi:update",
          label: translate("live.updates_summary", language, { count: updatesCount }),
          tone: "blue",
        });
      }
      if (hasBackupError) {
        systemChips.push({
          icon: "mdi:cloud-alert-outline",
          label: translate("live.backup_issue", language),
          tone: "red",
        });
      }

      const systemIssueRows = [];
      if (lowBatteryCount > 0) {
        systemIssueRows.push({
          icon: "mdi:battery-alert",
          label: translate("live.low_battery", language),
          count: String(lowBatteryCount),
          tone: "red",
        });
      }
      if (unavailableCount > 0) {
        systemIssueRows.push({
          icon: "mdi:cloud-off-outline",
          label: translate("live.unavailable", language),
          count: String(unavailableCount),
          tone: "orange",
        });
      }
      if (updatesCount > 0) {
        systemIssueRows.push({
          icon: "mdi:update",
          label: translate("live.updates", language),
          count: String(updatesCount),
          tone: "blue",
        });
      }
      if (hasBackupError) {
        systemIssueRows.push({
          icon: "mdi:cloud-alert-outline",
          label: translate("live.backup_issue", language),
          count: "!",
          tone: "red",
        });
      }

      return {
        name: translate("live.system", language),
        subtitle:
          summaryParts.length > 0
            ? summaryParts.slice(0, 2).join(" · ")
            : translate("live.system_attention_count", language, { count: totalIssues }),
        icon: "mdi:alert-circle-outline",
        color: lowBatteryCount > 0 || hasBackupError ? "red" : "orange",
        isActive: true,
        defaultBentoSize: "1x2",
        bentoWidget: {
          type: "system_attention",
          badgeText: String(totalIssues),
          badgeTone: lowBatteryCount > 0 || hasBackupError ? "red" : "orange",
          issueRows: systemIssueRows,
          chips: systemChips,
        },
        attentionKey: hasUrgentSystemIssue ? "system_attention" : "",
        attentionFingerprint: systemAttentionFingerprint,
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#system-attention",
        },
        holdAction: {
          type: "navigate",
          navigationPath: rawItem.hold_navigation_path || "system",
        },
      };
    }

    if (kind === "alerts") {
      const alertIds = (rawItem.entities || []).filter((entityId) =>
        isEntityVisible(hass, entityId, excludedSet)
      );
      const activeAlerts = alertIds.filter((entityId) => hass.states[entityId]?.state === "on");
      if (activeAlerts.length === 0) {
        registerActiveAttention("alerts", "", this._attentionSourceId);
        return null;
      }
      const alertsFingerprint = activeAlerts.slice().sort().join(",");
      registerActiveAttention("alerts", alertsFingerprint, this._attentionSourceId);
      const singleAlert = activeAlerts.length === 1 ? activeAlerts[0] : null;
      let alertName = translate("live.alert", language);
      let alertSubtitle = translate("live.alerts_count", language, { count: activeAlerts.length });
      if (singleAlert) {
        const entityEntry = hass.entities?.[singleAlert];
        const deviceChain = getDeviceChainForId(hass, entityEntry?.device_id);
        const areaId =
          entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
        const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
        alertName = resolveEntityDisplayName(hass, singleAlert, areaName) || translate("live.alert", language);
        if (areaName) {
          alertSubtitle = areaName;
        }
      }
      const alertChips = activeAlerts.slice(0, 3).map((aid) => {
        const entry = hass.entities?.[aid];
        const aidArea = resolveEntityAreaWithParents(hass, entry);
        const aidAreaName = aidArea ? hass.areas?.[aidArea]?.name || "" : "";
        return {
          icon: "mdi:alert-circle-outline",
          label: resolveEntityDisplayName(hass, aid, aidAreaName) || aid,
          tone: "red",
        };
      });
      const alertIssueRows = activeAlerts.slice(0, 3).map((aid) => {
        const entry = hass.entities?.[aid];
        const aidArea = resolveEntityAreaWithParents(hass, entry);
        const aidAreaName = aidArea ? hass.areas?.[aidArea]?.name || "" : "";
        return {
          icon: "mdi:alert-circle-outline",
          label: resolveEntityDisplayName(hass, aid, aidAreaName) || aid,
          count: aidAreaName || "",
          tone: "red",
        };
      });
      return {
        name: alertName,
        subtitle: alertSubtitle,
        icon: "mdi:alert-circle",
        color: "red",
        isActive: true,
        defaultBentoSize: activeAlerts.length >= 2 ? "2x2" : "2x1",
        bentoWidget: {
          type: "alerts",
          issueRows: alertIssueRows,
          chips: alertChips,
        },
        attentionKey: "alerts",
        attentionFingerprint: alertsFingerprint,
        tapAction:
          rawItem.navigation_path && String(rawItem.navigation_path).startsWith("#")
            ? { type: "navigate", navigationPath: rawItem.navigation_path }
            : singleAlert
              ? { type: "more-info", entityId: singleAlert }
              : { type: "navigate", navigationPath: rawItem.navigation_path || "security" },
        holdAction: rawItem.hold_navigation_path
          ? { type: "navigate", navigationPath: rawItem.hold_navigation_path }
          : undefined,
      };
    }

    if (kind === "weather_alerts") {
      const alertSummary = collectHomeRelevantWeatherAlerts(hass, {
        home_weather_entity: rawItem.home_weather_entity || null,
        locations: rawItem.locations || [],
        home_alert_min_level: rawItem.min_level || "yellow",
        excluded_entities: rawItem.excluded_entities || this._config.excluded_entities || [],
        excluded_labels: rawItem.excluded_labels || [],
        vehicle_label: rawItem.vehicle_label || "vehicle",
        language,
      });
      if (alertSummary.warnings.length === 0) {
        registerActiveAttention("weather_alerts", "", this._attentionSourceId);
        return null;
      }

      const weatherFingerprint = buildWeatherAlertFingerprint(alertSummary);
      registerActiveAttention("weather_alerts", weatherFingerprint, this._attentionSourceId);

      const topWarning = alertSummary.warnings[0];
      const levelStyle = getAlertLevelStyle(alertSummary.highestLevel);
      const levelText = translate(`live.weather_level_${alertSummary.highestLevel}`, language);
      const placeLabel = topWarning.regionName || topWarning.locationName || "";
      let tileTitle = translate("live.weather_alert", language);
      let tileSubtitle = "";

      if (alertSummary.warnings.length === 1) {
        tileTitle = topWarning.event || topWarning.headline || tileTitle;
        tileSubtitle = [placeLabel, levelText].filter(Boolean).join(" · ");
      } else {
        const countLabel = translate("live.weather_alerts_count", language, {
          count: alertSummary.warnings.length,
        });
        tileSubtitle = [placeLabel, countLabel].filter(Boolean).join(" · ");
      }

      const formatWarningWindow = (onsetRaw, expiresRaw) => {
        const formatClock = (iso) => {
          if (!iso) return "";
          const parsed = new Date(iso);
          if (Number.isNaN(parsed.getTime())) return "";
          return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
        };
        const startClock = formatClock(onsetRaw);
        const endClock = formatClock(expiresRaw);
        if (startClock && endClock) {
          return `${startClock}–${endClock}`;
        }
        if (endClock) {
          return language === "da" ? `Indtil ${endClock}` : `Until ${endClock}`;
        }
        if (startClock) {
          return language === "da" ? `Fra ${startClock}` : `From ${startClock}`;
        }
        return "";
      };

      const badgeTone =
        alertSummary.highestLevel === "red"
          ? "red"
          : alertSummary.highestLevel === "orange"
            ? "orange"
            : "amber";

      const topTimeWindow = formatWarningWindow(topWarning.onset, topWarning.expires);
      const descriptionCandidate = [
        topWarning.description,
        topWarning.headline,
        topWarning.impacts,
        topWarning.instruction,
      ]
        .map((text) => String(text || "").trim())
        .find((text) => text && text.toLowerCase() !== tileTitle.toLowerCase());

      const weatherAlertRows =
        alertSummary.warnings.length >= 2
          ? alertSummary.warnings.slice(0, 3).map((warningItem) => {
              const rowTone =
                warningItem.level === "red"
                  ? "red"
                  : warningItem.level === "orange"
                    ? "orange"
                    : "amber";
              return {
                icon: getAlertIcon(warningItem.type, warningItem.level),
                label:
                  warningItem.event ||
                  warningItem.headline ||
                  translate("live.weather_alert", language),
                count:
                  formatWarningWindow(warningItem.onset, warningItem.expires) ||
                  translate(`live.weather_level_${warningItem.level}`, language),
                tone: rowTone,
              };
            })
          : [];

      const weatherAlertChips = [];
      if (weatherAlertRows.length === 0) {
        if (topTimeWindow) {
          weatherAlertChips.push({
            icon: "mdi:clock-outline",
            label: topTimeWindow,
            tone: badgeTone,
          });
        }
        if (placeLabel) {
          weatherAlertChips.push({
            icon: "mdi:map-marker-outline",
            label: placeLabel,
          });
        }
      }

      const isElevatedWeatherAlert =
        alertSummary.warnings.length >= 2 ||
        alertSummary.highestLevel === "orange" ||
        alertSummary.highestLevel === "red";

      return {
        name: tileTitle,
        subtitle: tileSubtitle,
        icon: getAlertIcon(topWarning.type, alertSummary.highestLevel),
        color: levelStyle.launcherColor,
        isActive: true,
        defaultBentoSize: isElevatedWeatherAlert ? "2x2" : "2x1",
        bentoWidget: {
          type: "weather_alerts",
          headerSubtitle: placeLabel || levelText,
          badgeText: levelText,
          badgeTone,
          description: weatherAlertRows.length === 0 ? descriptionCandidate || "" : "",
          issueRows: weatherAlertRows,
          chips: weatherAlertChips,
          detailLine: topTimeWindow || placeLabel,
        },
        attentionKey: "weather_alerts",
        attentionFingerprint: weatherFingerprint,
        tapAction: {
          type: "navigate_weather",
          navigationPath: rawItem.navigation_path || "#weather",
          weatherEntityId: alertSummary.targetLocationEntityId,
        },
        holdAction: {
          type: "navigate_weather",
          navigationPath: rawItem.hold_navigation_path || "weather",
          weatherEntityId: alertSummary.targetLocationEntityId,
        },
      };
    }

    return null;
  }

  _resolveQuickScenes(language) {
    const prefs = this._getEffectivePrefs();
    if (!prefs.showQuickScenes) {
      return [];
    }
    const rawScenes = Array.isArray(this._config.quick_scenes) ? this._config.quick_scenes : [];
    if (rawScenes.length === 0) {
      return [];
    }
    const hass = this._hass;
    const excludedSet = new Set(this._config.excluded_entities || []);
    const resolved = [];
    for (let index = 0; index < rawScenes.length; index += 1) {
      const entry = rawScenes[index];
      const normalized = typeof entry === "string" ? { entity: entry } : { ...(entry || {}) };
      const entityId = normalized.entity || "";
      if (!entityId) {
        continue;
      }
      if (hass?.states && !isEntityVisible(hass, entityId, excludedSet)) {
        continue;
      }
      const stateObj = hass?.states?.[entityId];
      const domain = entityId.split(".")[0];
      const name =
        normalized.name ||
        stateObj?.attributes?.friendly_name ||
        entityId;
      const icon =
        normalized.icon ||
        stateObj?.attributes?.icon ||
        defaultIconForDomain(domain);
      const color = normalized.color || (domain === "scene" ? "purple" : "primary");
      resolved.push({
        index: resolved.length,
        entityId,
        domain,
        name,
        icon,
        color,
        tapAction: { type: "entity_default", entityId, domain, label: name },
      });
    }
    void language;
    return resolved;
  }

  _resolveItems() {
    const rawItems = Array.isArray(this._config.items) ? this._config.items : [];
    const hass = this._hass;
    const language = resolveLanguage(this._config, hass);
    const excludedSet = new Set(this._config.excluded_entities || []);
    const effectivePrefs = this._getEffectivePrefs();

    if (this._config.use_device_prefs === true) {
      const availableKinds = rawItems
        .map((entry) => (entry && typeof entry === "object" ? entry.kind : null))
        .filter(Boolean);
      registerRightNowCustomizerContext({
        hass,
        language,
        yamlRightNow: this._config,
        availableKinds,
      });
    }

    const isEditMode = this._isHomeEditModeActive();
    const shouldShowStandby = getShowStandbyPreviews();
    let standbyEligibleCount = 0;
    const resolvedItems = [];

    for (let itemIndex = 0; itemIndex < rawItems.length; itemIndex += 1) {
      const rawItem = rawItems[itemIndex];
      if (!rawItem) {
        continue;
      }

      if (typeof rawItem === "object" && rawItem.kind) {
        if (effectivePrefs.hiddenItems.has(rawItem.kind)) {
          continue;
        }
        const dynamicItem = this._resolveDynamicItem(rawItem, language, excludedSet);
        const shouldHydrateEmptyDemo =
          isEditMode &&
          dynamicItem &&
          ((rawItem.kind === "calendar" &&
            (!dynamicItem.bentoWidget?.events || dynamicItem.bentoWidget.events.length === 0)) ||
            (rawItem.kind === "todo_list" &&
              (!dynamicItem.bentoWidget?.items || dynamicItem.bentoWidget.items.length === 0)));

        if (dynamicItem && !shouldHydrateEmptyDemo) {
          resolvedItems.push({
            index: resolvedItems.length,
            kind: rawItem.kind,
            itemKey: `${rawItem.kind}:${rawItem.entity || itemIndex}`,
            ...dynamicItem,
          });
        } else if (isEditMode) {
          standbyEligibleCount += 1;
          if (!shouldShowStandby) {
            if (dynamicItem && shouldHydrateEmptyDemo) {
              resolvedItems.push({
                index: resolvedItems.length,
                kind: rawItem.kind,
                itemKey: `${rawItem.kind}:${rawItem.entity || itemIndex}`,
                ...dynamicItem,
              });
            }
            continue;
          }
          const demoTile = buildDemoRightNowTile(rawItem.kind, language);
          if (demoTile) {
            resolvedItems.push({
              index: resolvedItems.length,
              kind: rawItem.kind,
              itemKey: `${rawItem.kind}:standby`,
              ...demoTile,
              isStandbyPreview: true,
              tapAction: null,
              holdAction: null,
            });
          } else {
            const catalogEntry = resolveRightNowCatalogEntry(rawItem.kind, language);
            if (catalogEntry) {
              resolvedItems.push({
                index: resolvedItems.length,
                kind: rawItem.kind,
                itemKey: `${rawItem.kind}:standby`,
                name: catalogEntry.label,
                subtitle: translateEditor("tile.when_active", language),
                icon: catalogEntry.icon,
                color: catalogEntry.color,
                isActive: false,
                isStandbyPreview: true,
                defaultBentoSize: "1x1",
                tapAction: null,
                holdAction: null,
              });
            }
          }
        }
        continue;
      }

      const normalizedItem =
        typeof rawItem === "string" ? { entity: rawItem } : { ...(rawItem || {}) };
      const entityId = normalizedItem.entity || null;

      // Enforce hidden/disabled entity protection for entity-backed static items.
      if (entityId && hass?.states && !isEntityVisible(hass, entityId, excludedSet)) {
        continue;
      }

      const stateObject = entityId ? hass?.states?.[entityId] : null;
      const domain = entityId ? entityId.split(".")[0] : "";

      const name =
        normalizedItem.name ||
        stateObject?.attributes?.friendly_name ||
        entityId ||
        `Action ${itemIndex + 1}`;
      const icon =
        normalizedItem.icon || stateObject?.attributes?.icon || defaultIconForDomain(domain);
      const isActive = Boolean(
        stateObject &&
          (stateObject.state === "on" ||
            stateObject.state === "playing" ||
            stateObject.state === "open" ||
            (normalizedItem.active_state && stateObject.state === normalizedItem.active_state))
      );
      const defaultColor = domain === "scene" ? "purple" : domain === "light" ? "amber" : "primary";
      const color = normalizedItem.color || defaultColor;

      let tapAction;
      if (normalizedItem.navigation_path) {
        tapAction = { type: "navigate", navigationPath: normalizedItem.navigation_path };
      } else if (normalizedItem.perform_action) {
        tapAction = {
          type: "service",
          performAction: normalizedItem.perform_action,
          target: normalizedItem.target || null,
          data: normalizedItem.data || null,
        };
      } else if (normalizedItem.select_option && entityId) {
        tapAction = {
          type: "service",
          performAction: `${domain}.select_option`,
          target: { entity_id: entityId },
          data: { option: normalizedItem.select_option },
        };
      } else if (entityId) {
        tapAction = { type: "entity_default", entityId, domain, label: name };
      }

      let holdAction;
      if (normalizedItem.hold_navigation_path) {
        holdAction = { type: "navigate", navigationPath: normalizedItem.hold_navigation_path };
      } else if (normalizedItem.hold_perform_action) {
        holdAction = {
          type: "service",
          performAction: normalizedItem.hold_perform_action,
          target: normalizedItem.hold_target || null,
          data: normalizedItem.hold_data || null,
        };
      } else if (entityId) {
        holdAction = { type: "more-info", entityId };
      }

      resolvedItems.push({
        index: resolvedItems.length,
        itemKey: entityId || normalizedItem.navigation_path || `static:${itemIndex}`,
        entityId,
        domain,
        name,
        subtitle: normalizedItem.subtitle || "",
        icon,
        color,
        isActive,
        tapAction,
        holdAction,
      });
    }

    const orderedItems = applyPreferredItemOrder(
      resolvedItems,
      effectivePrefs.order,
      (item) => item.kind || item.itemKey
    );

    const wideFallbackKinds = new Set([
      "active_media",
      "cameras",
      "system_attention",
      "alerts",
      "weather_alerts",
      "calendar",
      "vehicles_attention",
      "vehicle_preheat",
      "indoor_air",
      "active_appliances",
      "security_perimeter",
      "security_presence",
      "security_outdoor",
    ]);
    const isBentoActive = this._isBentoModeActive();

    orderedItems.forEach((item, index) => {
      item.index = index;
      const userOverride = item.kind ? effectivePrefs.tileSizes[item.kind] : "";
      if (isBentoActive) {
        if (userOverride && userOverride !== "auto") {
          item.bentoSize = normalizeBentoSize(userOverride);
          item.isUserSized = true;
        } else if (item.defaultBentoSize) {
          item.bentoSize = normalizeBentoSize(item.defaultBentoSize);
          item.isUserSized = false;
        } else if (
          item.kind
            ? wideFallbackKinds.has(item.kind)
            : String(item.name || "").length > 13 || String(item.subtitle || "").length > 15
        ) {
          item.bentoSize = "2x1";
          item.isUserSized = false;
        } else {
          item.bentoSize = "1x1";
          item.isUserSized = false;
        }
      } else {
        const isCompactWide =
          this._config.layout === "sidebar" &&
          (item.kind
            ? wideFallbackKinds.has(item.kind)
            : String(item.name || "").length > 13 || String(item.subtitle || "").length > 15);
        item.bentoSize = isCompactWide ? "2x1" : "1x1";
        item.isUserSized = false;
      }
    });

    if (isBentoActive) {
      this._syncContainerColumnCount();
      const activeColumns = this._config.layout === "grid" ? this._bentoColumnCount : 2;
      const packingOptions = {
        columns: activeColumns,
        packingMode: effectivePrefs.packing,
      };
      if (isEditMode) {
        // Balance live active items independently from inactive demo previews so every live tile
        // preserves its exact live size in Edit Mode.
        const liveItems = orderedItems.filter((item) => !item.isStandbyPreview);
        const standbyItems = orderedItems.filter((item) => item.isStandbyPreview);
        balanceBentoGridSizes(liveItems, packingOptions);
        if (standbyItems.length > 0) {
          balanceBentoGridSizes(standbyItems, packingOptions);
        }
      } else {
        balanceBentoGridSizes(orderedItems, packingOptions);
      }
    }

    const soonestPausedExpiry = orderedItems.reduce((soonest, item) => {
      if (item.pausedExpiresAt > 0 && (soonest === 0 || item.pausedExpiresAt < soonest)) {
        return item.pausedExpiresAt;
      }
      return soonest;
    }, 0);
    this._syncMediaPausedExpiryTimer(soonestPausedExpiry);

    for (const item of orderedItems) {
      if (item.attentionKey && item.attentionFingerprint) {
        item.hasUnseenAttention = !isAttentionSeen(item.attentionKey, item.attentionFingerprint);
      } else {
        item.hasUnseenAttention = false;
      }
    }

    this._lastStandbyEligibleCount = standbyEligibleCount;
    return orderedItems;
  }

  _serializeActionDigest(actionSpec) {
    if (!actionSpec) {
      return "";
    }
    const targetIds = actionSpec.target?.entity_id
      ? Array.isArray(actionSpec.target.entity_id)
        ? actionSpec.target.entity_id.join(",")
        : String(actionSpec.target.entity_id)
      : "";
    const entityIds = Array.isArray(actionSpec.entityIds) ? actionSpec.entityIds.join(",") : "";
    return [
      actionSpec.type || "",
      actionSpec.navigationPath || "",
      actionSpec.weatherEntityId || "",
      actionSpec.filter || "",
      actionSpec.entityId || "",
      actionSpec.performAction || "",
      targetIds,
      entityIds,
    ].join("~");
  }

  _serializeBentoDigest(widget) {
    if (!widget) {
      return "";
    }
    if (widget.type === "active_lights") {
      return `L:${widget.activeCount}:${widget.avgBrightnessPercent || 0}:${widget.roomsPreview || ""}`;
    }
    if (widget.type === "active_media") {
      const playersSig = (widget.players || [])
        .map(
          (p) =>
            `${p.entityId}:${p.isPlaying ? 1 : 0}:${p.isPaused ? 1 : 0}:${p.mediaTitle}:${p.mediaArtist}:${p.pictureUrl}:${p.progressPercent ?? ""}:${p.volumePercent ?? ""}:${p.isMuted ? 1 : 0}:${p.statusLabel || ""}`
        )
        .join(";");
      return `M:${widget.totalPlayers || 1}:${playersSig}`;
    }
    if (widget.type === "energy_price") {
      const slotSig = (widget.slots || [])
        .map((slot) => `${Math.round(slot.ratio * 10)}:${slot.isCurrent ? 1 : 0}:${slot.level}`)
        .join(",");
      return `E:${widget.formattedPrice}:${widget.axisSummary?.minText || ""}:${slotSig}`;
    }
    if (widget.type === "calendar") {
      return `C:${widget.todoBadge || ""}:${(widget.events || []).map((ev) => `${ev.summary}@${ev.whenLabel}:${ev.isOngoing ? 1 : 0}`).join(";")}`;
    }
    if (widget.type === "vehicle_active") {
      return `V:${widget.batteryPercent ?? ""}:${widget.targetPercent || ""}:${widget.isCharging ? 1 : 0}:${widget.lockEntityId || ""}:${widget.rightText || ""}`;
    }
    if (widget.type === "vehicle_preheat") {
      return `VP:${widget.preheatSlug || ""}`;
    }
    if (widget.type === "cameras") {
      return `CAM:${widget.hasActivity ? 1 : 0}:${(widget.cameras || []).map((c) => `${c.entityId}:${c.isOnline ? 1 : 0}:${c.pictureUrl}:${c.hasActivity ? 1 : 0}`).join(";")}`;
    }
    if (widget.type === "covers") {
      return `COV:${widget.canControl ? 1 : 0}:${widget.roomsPreview || ""}`;
    }
    if (widget.type === "heating") {
      return `H:${(widget.heatingRooms || []).map((r) => `${r.name}=${r.tempSummary}`).join(";")}`;
    }
    if (widget.type === "indoor_climate") {
      return `IC:${widget.tempText || ""}:${widget.humidityText || ""}:${widget.rangeText || ""}:${widget.heatingLabel || ""}`;
    }
    if (widget.type === "security_status") {
      return `SEC:${widget.detailText || ""}:${(widget.chips || []).map((c) => `${c.label}:${c.tone || ""}`).join(",")}`;
    }
    if (widget.type === "weather_now") {
      const hoursSig = (widget.hourlySlots || [])
        .map((s) => `${s.timeLabel}:${s.tempText}:${s.precipText}`)
        .join(",");
      return `W:${widget.tempText || ""}:${widget.conditionLabel || ""}:${widget.rangeText || ""}:${widget.metaText || ""}:${widget.alertLabel || ""}:${hoursSig}`;
    }
    if (widget.type === "rain_now") {
      const hoursSig = (widget.hourlySlots || [])
        .map((s) => `${s.timeLabel}:${s.precipText || s.tempText}`)
        .join(",");
      return `RN:${widget.isRainingNow ? 1 : 0}:${widget.intensityBadge || ""}:${hoursSig}`;
    }
    if (widget.type === "todo_list") {
      return `TD:${widget.countBadge || ""}:${(widget.items || []).map((t) => `${t.uid || t.summary}`).join(";")}`;
    }
    if (widget.type === "indoor_air") {
      return `IA:${widget.fanEntityId || ""}`;
    }
    if (widget.type === "active_appliances") {
      return `AP:${widget.isFan ? 1 : 0}:${widget.stopEntityId || ""}`;
    }
    if (
      widget.type === "system_attention" ||
      widget.type === "alerts" ||
      widget.type === "weather_alerts"
    ) {
      return `AL:${widget.badgeText || ""}:${widget.detailLine || ""}:${(widget.chips || []).map((c) => c.label).join(",")}`;
    }
    return "";
  }

  _computeSignature(items = null) {
    const language = resolveLanguage(this._config, this._hass);
    const resolvedItems = Array.isArray(items) ? items : this._resolveItems();
    const quickScenes = this._resolveQuickScenes(language);
    const isBentoActive = this._isBentoModeActive();
    const isEditMode = this._isHomeEditModeActive();
    const prefs = this._getEffectivePrefs();
    const stateDigest = resolvedItems
      .map(
        (item) =>
          `${item.index}:${item.bentoSize || "1x1"}:${item.bentoFullRow ? 1 : 0}:${item.isUserSized ? 1 : 0}:${item.isStandbyPreview ? 1 : 0}:${item.name}:${item.subtitle || ""}:${item.color}:${item.icon}:${item.isActive ? 1 : 0}:${item.hasUnseenAttention ? 1 : 0}:${this._serializeBentoDigest(item.bentoWidget)}:${this._serializeActionDigest(item.tapAction)}:${this._serializeActionDigest(item.holdAction)}`
      )
      .join("|");
    const scenesDigest = quickScenes.map((scene) => `${scene.entityId}:${scene.name}:${scene.icon}`).join(",");
    return `${language}#${this._config.layout}#${isBentoActive ? 1 : 0}#${prefs.packing}#${this._bentoColumnCount}#${isEditMode ? 1 : 0}#${canUndoEditSession() ? 1 : 0}#${isPrefsSyncedToUser() ? 1 : 0}#${getShowStandbyPreviews() ? 1 : 0}#${this._lastStandbyEligibleCount || 0}#${prefs.hasDeviceOverrides ? 1 : 0}#${prefs.hiddenItems.size}#${prefs.showQuickScenes ? 1 : 0}#${this._config.card_surface ? 1 : 0}#${stateDigest}#${scenesDigest}`;
  }

  _pulseActionButton(buttonElement) {
    if (!buttonElement || !buttonElement.classList) {
      return;
    }
    buttonElement.classList.remove("is-action-sent");
    void buttonElement.offsetWidth;
    buttonElement.classList.add("is-action-sent");
    window.setTimeout(() => {
      buttonElement.classList?.remove("is-action-sent");
    }, 450);
  }

  _runAction(actionSpec, hapticType = "light", buttonElement = null) {
    if (!actionSpec) {
      return;
    }

    triggerHaptic(hapticType);

    if (actionSpec.type === "navigate") {
      navigateToTarget(actionSpec.navigationPath);
      return;
    }

    if (actionSpec.type === "navigate_weather") {
      if (actionSpec.weatherEntityId) {
        setWeatherLocationHandoff(actionSpec.weatherEntityId, {
          targetMode: "any",
          ttlMs: 5000,
        });
      }
      navigateToTarget(actionSpec.navigationPath);
      return;
    }

    if (actionSpec.type === "navigate_batteries") {
      if (actionSpec.filter) {
        setBatteriesFilterHandoff(actionSpec.filter, { ttlMs: 5000 });
      }
      navigateToTarget(actionSpec.navigationPath);
      return;
    }

    if (actionSpec.type === "more-info") {
      openMoreInfo(this, actionSpec.entityId);
      return;
    }

    if (!this._hass) {
      return;
    }

    if (actionSpec.type === "pause_all_media") {
      this._pulseActionButton(buttonElement);
      const entityIds = actionSpec.entityIds || [];
      const tvIds = [];
      const speakerIds = [];
      for (const mediaId of entityIds) {
        const stateObject = this._hass.states?.[mediaId];
        if (stateObject?.attributes?.device_class === "tv" && stateObject.state === "on") {
          tvIds.push(mediaId);
        } else {
          speakerIds.push(mediaId);
        }
      }
      if (speakerIds.length > 0) {
        const nowMs = Date.now();
        for (const speakerId of speakerIds) {
          setPausedMediaRecord(speakerId, nowMs, "");
        }
        this._hass.callService("media_player", "media_pause", { entity_id: speakerIds });
      }
      if (tvIds.length > 0) {
        this._hass.callService("media_player", "turn_off", { entity_id: tvIds });
      }
      return;
    }

    if (actionSpec.type === "service" && actionSpec.performAction) {
      if (actionSpec.confirmationText) {
        dispatchNativeHassAction(this, {
          action: "perform-action",
          perform_action: actionSpec.performAction,
          ...(actionSpec.target ? { target: actionSpec.target } : {}),
          ...(actionSpec.data ? { data: actionSpec.data } : {}),
          confirmation: { text: actionSpec.confirmationText },
        });
        return;
      }
      const [serviceDomain, serviceName] = String(actionSpec.performAction).split(".");
      if (serviceDomain && serviceName) {
        this._pulseActionButton(buttonElement);
        this._hass.callService(serviceDomain, serviceName, {
          ...(actionSpec.target ? actionSpec.target : {}),
          ...(actionSpec.data ? actionSpec.data : {}),
        });
        if (actionSpec.toastMessage) {
          showHassToast(this, actionSpec.toastMessage, 4000);
        }
      }
      return;
    }

    if (actionSpec.type === "entity_default" && actionSpec.entityId) {
      this._pulseActionButton(buttonElement);
      const domain = actionSpec.domain;
      const language = resolveLanguage(this._config, this._hass);
      const displayLabel =
        actionSpec.label ||
        this._hass.states?.[actionSpec.entityId]?.attributes?.friendly_name ||
        actionSpec.entityId;
      if (domain === "scene") {
        this._hass.callService("scene", "turn_on", { entity_id: actionSpec.entityId });
        showHassToast(this, translate("toast.action_sent", language, { name: displayLabel }), 3000);
      } else if (domain === "script") {
        this._hass.callService("script", "turn_on", { entity_id: actionSpec.entityId });
        showHassToast(this, translate("toast.action_sent", language, { name: displayLabel }), 3000);
      } else if (domain === "button") {
        this._hass.callService("button", "press", { entity_id: actionSpec.entityId });
        showHassToast(this, translate("toast.action_sent", language, { name: displayLabel }), 3000);
      } else {
        this._hass.callService("homeassistant", "toggle", { entity_id: actionSpec.entityId });
      }
    }
  }

  _handleBentoInlineAction(actionName, actionTarget, actionElement, items) {
    if (!this._hass || !actionName) {
      return;
    }

    if (actionName === "vehicle_preheat") {
      const targetItem = items.find((item) => item.kind === "vehicle_preheat");
      if (targetItem?.bentoWidget?.preheatAction) {
        this._runAction(targetItem.bentoWidget.preheatAction, "light", actionElement);
      }
      return;
    }

    triggerHaptic("light");
    this._pulseActionButton(actionElement);

    if (actionName === "lights_all_off") {
      const targetItem = items.find((item) => item.kind === "active_lights");
      const targetEntityId = targetItem?.bentoWidget?.turnOffTarget;
      if (targetEntityId) {
        this._hass.callService("light", "turn_off", { entity_id: targetEntityId });
      }
      return;
    }

    if (actionName === "covers_open" || actionName === "covers_close") {
      const targetItem = items.find((item) => item.kind === "covers");
      const entityIds =
        actionName === "covers_open"
          ? targetItem?.bentoWidget?.allEntities
          : targetItem?.bentoWidget?.openEntities || targetItem?.bentoWidget?.allEntities;
      if (entityIds && (!Array.isArray(entityIds) || entityIds.length > 0)) {
        const serviceName = actionName === "covers_open" ? "open_cover" : "close_cover";
        this._hass.callService("cover", serviceName, { entity_id: entityIds });
      }
      return;
    }

    if (actionName === "fan_start" && actionTarget) {
      this._hass.callService("fan", "turn_on", { entity_id: actionTarget });
      return;
    }

    if (actionName === "appliance_stop" && actionTarget) {
      const targetItem = items.find((item) => item.kind === "active_appliances");
      const stopDomain = targetItem?.bentoWidget?.stopDomain || actionTarget.split(".")[0];
      if (stopDomain === "vacuum") {
        this._hass.callService("vacuum", "return_to_base", { entity_id: actionTarget });
      } else if (stopDomain === "lawn_mower") {
        this._hass.callService("lawn_mower", "dock", { entity_id: actionTarget });
      } else if (stopDomain === "fan") {
        this._hass.callService("fan", "turn_off", { entity_id: actionTarget });
      }
      return;
    }

    if (actionName === "vehicle_lock" && actionTarget) {
      this._hass.callService("lock", "lock", { entity_id: actionTarget });
      return;
    }

    if (actionName === "media_play_pause" && actionTarget) {
      const stateObj = this._hass.states?.[actionTarget];
      if (stateObj?.state === "playing") {
        setPausedMediaRecord(actionTarget, Date.now(), "");
      }
      this._hass.callService("media_player", "media_play_pause", { entity_id: actionTarget });
      return;
    }

    if (actionName === "media_prev" && actionTarget) {
      this._hass.callService("media_player", "media_previous_track", { entity_id: actionTarget });
      return;
    }

    if (actionName === "todo_complete" && actionTarget) {
      const sepIdx = actionTarget.indexOf("||");
      if (sepIdx > 0) {
        const todoId = actionTarget.slice(0, sepIdx);
        const itemKey = actionTarget.slice(sepIdx + 2);
        const todoItem = items.find((item) => item.kind === "todo_list");
        const matchedTask = (todoItem?.bentoWidget?.items || []).find(
          (t) => t.todoId === todoId && (t.uid === itemKey || t.summary === itemKey)
        );
        const todoIds = todoItem?.bentoWidget?.todoIds || [todoId];
        markTodoItemCompletedLocally(todoIds, todoId, itemKey);
        this._hass.callService("todo", "update_item", {
          entity_id: todoId,
          item: itemKey,
          status: "completed",
        });
        const language = resolveLanguage(this._config, this._hass);
        showHassToast(
          this,
          translate("toast.todo_completed", language, {
            name: matchedTask?.summary || itemKey,
          }),
          3000
        );
        this._evaluateAndRender(true);
      }
      return;
    }

    if (actionName === "media_next" && actionTarget) {
      this._hass.callService("media_player", "media_next_track", { entity_id: actionTarget });
      return;
    }

    if ((actionName === "media_vol_down" || actionName === "media_vol_up") && actionTarget) {
      const targetState = this._hass.states?.[actionTarget];
      const features = Number(targetState?.attributes?.supported_features || 0);
      const currentVol = targetState?.attributes?.volume_level;
      if ((features & 4) !== 0 && typeof currentVol === "number" && Number.isFinite(currentVol)) {
        const delta = actionName === "media_vol_up" ? 0.05 : -0.05;
        const nextVol = Math.max(0, Math.min(1, Math.round((currentVol + delta) * 100) / 100));
        this._hass.callService("media_player", "volume_set", {
          entity_id: actionTarget,
          volume_level: nextVol,
        });
      } else {
        this._hass.callService(
          "media_player",
          actionName === "media_vol_up" ? "volume_up" : "volume_down",
          { entity_id: actionTarget }
        );
      }
      return;
    }

    if (actionName === "media_mute" && actionTarget) {
      const currentlyMuted = this._hass.states?.[actionTarget]?.attributes?.is_volume_muted === true;
      this._hass.callService("media_player", "volume_mute", {
        entity_id: actionTarget,
        is_volume_muted: !currentlyMuted,
      });
      return;
    }

    if (actionName === "media_power_off" && actionTarget) {
      clearPlayerActivityHistory(actionTarget);
      this._hass.callService("media_player", "turn_off", { entity_id: actionTarget });
    }
  }

  _bindInteractionHandlers(items, quickScenes = []) {
    this.shadowRoot.querySelectorAll("[data-bento-action]").forEach((actionElement) => {
      const actionName = actionElement.getAttribute("data-bento-action");
      const actionTarget = actionElement.getAttribute("data-bento-target") || "";
      actionElement.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.stopPropagation();
      });
      actionElement.addEventListener("click", (clickEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        this._handleBentoInlineAction(actionName, actionTarget, actionElement, items);
      });
      actionElement.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          keyEvent.stopPropagation();
          this._handleBentoInlineAction(actionName, actionTarget, actionElement, items);
        }
      });
    });

    this.shadowRoot.querySelectorAll("[data-bento-vol-slider]").forEach((sliderElement) => {
      const targetEntityId = sliderElement.getAttribute("data-bento-vol-slider");
      if (!targetEntityId) return;
      const pctLabel = this.shadowRoot.querySelector(
        `[data-bento-vol-pct="${typeof CSS !== "undefined" && CSS.escape ? CSS.escape(targetEntityId) : targetEntityId}"]`
      );
      sliderElement.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      sliderElement.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      const sendVolume = (percentValue) => {
        const normalized = Math.max(0, Math.min(1, Number(percentValue) / 100));
        this._hass?.callService("media_player", "volume_set", {
          entity_id: targetEntityId,
          volume_level: Number(normalized.toFixed(2)),
        });
      };
      bindAxisLockedSlider(sliderElement, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingVolume = true;
        },
        onInput: (nextPercent) => {
          if (pctLabel) {
            pctLabel.textContent = `${nextPercent}%`;
          }
          if (this._volumeCommitTimer === null) {
            this._volumeCommitTimer = window.setTimeout(() => {
              this._volumeCommitTimer = null;
              sendVolume(Number(sliderElement.getAttribute("data-value") ?? nextPercent));
            }, 120);
          }
        },
        onCommit: (nextPercent) => {
          if (this._volumeCommitTimer !== null) {
            window.clearTimeout(this._volumeCommitTimer);
            this._volumeCommitTimer = null;
          }
          sendVolume(nextPercent);
        },
        onDragEnd: () => {
          this._isDraggingVolume = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._evaluateAndRender(false);
          }
        },
      });
    });

    this.shadowRoot.querySelectorAll("[data-quick-scene-index]").forEach((sceneButton) => {
      const sceneIdx = Number(sceneButton.getAttribute("data-quick-scene-index"));
      const targetScene = quickScenes[sceneIdx];
      if (!targetScene) {
        return;
      }
      sceneButton.addEventListener("click", () => {
        this._runAction(targetScene.tapAction, "light", sceneButton);
      });
    });

    this.shadowRoot.querySelectorAll("[data-item-index]").forEach((buttonElement) => {
      const itemIndex = Number(buttonElement.getAttribute("data-item-index"));
      const targetItem = items[itemIndex];
      if (!targetItem) {
        return;
      }

      let holdTriggered = false;
      let startX = 0;
      let startY = 0;

      const cancelHold = () => {
        if (this._holdTimerId !== null) {
          window.clearTimeout(this._holdTimerId);
          this._holdTimerId = null;
        }
      };

      buttonElement.addEventListener("pointerdown", (pointerEvent) => {
        if (
          pointerEvent.button !== 0 ||
          !targetItem.holdAction ||
          pointerEvent.target?.closest?.(".bento-inline-action")
        ) {
          return;
        }
        holdTriggered = false;
        startX = pointerEvent.clientX;
        startY = pointerEvent.clientY;
        cancelHold();
        this._holdTimerId = window.setTimeout(() => {
          this._holdTimerId = null;
          holdTriggered = true;
          if (targetItem.attentionKey && targetItem.attentionFingerprint) {
            markAttentionSeen(targetItem.attentionKey, targetItem.attentionFingerprint);
          }
          this._runAction(targetItem.holdAction, "medium", buttonElement);
        }, 520);
      });

      buttonElement.addEventListener("pointermove", (pointerEvent) => {
        if (this._holdTimerId === null) {
          return;
        }
        if (
          Math.abs(pointerEvent.clientX - startX) > 10 ||
          Math.abs(pointerEvent.clientY - startY) > 10
        ) {
          cancelHold();
        }
      });

      buttonElement.addEventListener("pointerup", cancelHold);
      buttonElement.addEventListener("pointercancel", cancelHold);
      buttonElement.addEventListener("pointerleave", cancelHold);
      buttonElement.addEventListener("contextmenu", (contextEvent) => {
        if (targetItem.holdAction) {
          contextEvent.preventDefault();
        }
      });

      buttonElement.addEventListener("click", (clickEvent) => {
        if (clickEvent.target?.closest?.(".bento-inline-action")) {
          return;
        }
        if (holdTriggered) {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          holdTriggered = false;
          return;
        }
        if (targetItem.attentionKey && targetItem.attentionFingerprint) {
          markAttentionSeen(targetItem.attentionKey, targetItem.attentionFingerprint);
        }
        this._runAction(targetItem.tapAction, "light", buttonElement);
      });
    });
  }

  _doesItemNavigateAway(item) {
    const action = item?.tapAction;
    if (!action) {
      return false;
    }
    if (
      action.type === "navigate" ||
      action.type === "navigate_weather" ||
      action.type === "navigate_batteries"
    ) {
      const path = String(action.navigationPath || "").trim();
      return Boolean(path && !path.startsWith("#"));
    }
    return false;
  }

  _renderBentoTileBody(item, accent, language) {
    return renderBentoTileInnerHtml({
      item,
      accent,
      showChevron: this._doesItemNavigateAway(item),
      lightsOffActionName: "lights_all_off",
      labels: {
        allOff: translate("live.lights_turn_off_all", language),
        play: translate("live.media_play", language),
        pause: translate("live.media_pause", language),
        playing: translate("live.media_playing", language),
        paused: translate("live.media_paused", language),
        on: translate("live.media_on", language),
        prev: translate("live.media_prev", language),
        next: translate("live.media_next", language),
        volDown: translate("live.media_vol_down", language),
        volUp: translate("live.media_vol_up", language),
        volume: translate("live.media_volume", language),
        mute: translate("live.media_mute", language),
        unmute: translate("live.media_unmute", language),
        muted: translate("live.media_muted", language),
        powerOff: translate("live.media_power_off", language),
        sparklineAria: translate("live.energy_sparkline_aria", language),
        openAll: translate("live.action_open_all", language),
        closeAll: translate("live.action_close_all", language),
        startFan: translate("live.action_start_fan", language),
        stop: translate("live.action_stop", language),
        lock: translate("live.action_lock", language),
        preheat: translate("live.action_preheat", language),
        completeTask: translate("live.todo_complete", language),
        now: translate("live.now", language),
      },
    });
  }

  _render(precomputedItems = null) {
    if (!this.shadowRoot) {
      return;
    }

    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._scenesOverflowCleanup) {
      this._scenesOverflowCleanup();
      this._scenesOverflowCleanup = null;
    }
    if (this._editControllerCleanup) {
      this._editControllerCleanup();
      this._editControllerCleanup = null;
    }
    if (this._containerResizeObserver) {
      this._containerResizeObserver.disconnect();
      this._containerResizeObserver = null;
    }

    const prevHeight = this.isConnected ? this.getBoundingClientRect().height : 0;
    const prevKeys = this._prevItemKeys;
    const language = resolveLanguage(this._config, this._hass);
    const items = Array.isArray(precomputedItems) ? precomputedItems : this._resolveItems();
    const quickScenes = this._resolveQuickScenes(language);
    const isSidebarLayout = this._config.layout === "sidebar";
    const isGridLayout = this._config.layout === "grid" || isSidebarLayout;
    const isBentoActive = this._isBentoModeActive();
    const isEditMode = this._isHomeEditModeActive();
    const effectivePrefs = this._getEffectivePrefs();
    const useCardSurface = this._config.card_surface === true;

    if (this._heightAnimTimerId !== null) {
      window.clearTimeout(this._heightAnimTimerId);
      this._heightAnimTimerId = null;
    }
    this.style.transition = "";
    this.style.height = "";
    this.style.overflow = "";

    if (!isEditMode && items.length === 0 && quickScenes.length === 0) {
      this._prevItemKeys = new Set();
      this.style.display = "none";
      const existingContainer = this.shadowRoot.querySelector("[data-launcher-items]");
      if (existingContainer) {
        existingContainer.innerHTML = "";
      } else {
        this.shadowRoot.innerHTML = "";
        this._shellSignature = "";
      }
      return;
    }
    this.style.display = "block";

    const isPostOpenSettled =
      this._connectedAtMs > 0 && Date.now() - this._connectedAtMs > 1000;
    const itemsHtml = items
      .map((item) => {
        const accent = ACCENT_STYLES[item.color] || ACCENT_STYLES.primary;
        const bentoAccentVars = `--bento-accent-bg: ${accent.iconBg}; --bento-accent-border: ${accent.activeBorder}; --bento-accent-fg: ${accent.fg};`;
        const activeStyle = item.isActive
          ? `background: linear-gradient(0deg, ${accent.activeBg}, ${accent.activeBg}), var(--ha-card-background, var(--card-background-color)); border-color: ${accent.activeBorder}; --mj-ripple-color: ${accent.fg};`
          : "";
        const iconStyle = `color: ${accent.fg};`;
        const isEntering =
          !isEditMode &&
          isPostOpenSettled &&
          prevKeys.size > 0 &&
          item.itemKey &&
          !prevKeys.has(item.itemKey);
        const enterClass = isEntering ? "tile-enter" : "";
        const attentionClass = !isEditMode && item.hasUnseenAttention ? "tile-attention" : "";
        const attentionRingStyle =
          !isEditMode && item.hasUnseenAttention
            ? `--mj-attention-ring: ${accent.activeBorder};`
            : "";

        if (isGridLayout) {
          const sizeToken = item.bentoSize || "1x1";
          const isTallTile = sizeToken === "1x2" || sizeToken === "2x2";
          const bentoSizeClass = isBentoActive
            ? `bento-${sizeToken}${item.bentoFullRow ? " bento-full-row" : ""}`
            : sizeToken === "2x1"
              ? "tile-wide"
              : "";
          const tintedClass =
            isBentoActive && isTallTile && !item.isActive && item.color !== "neutral"
              ? "bento-tinted"
              : "";
          const compactChevronHtml =
            !isEditMode && this._doesItemNavigateAway(item)
              ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>`
              : "";
          const innerHtml = isBentoActive
            ? this._renderBentoTileBody(item, accent, language)
            : `
              <span class="tile-icon-badge" style="background: ${accent.iconBg}; color: ${accent.fg};">
                <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
              </span>
              <span class="tile-text" style="flex:1 1 auto;">
                <span class="grid-title">${escapeHtml(item.name)}</span>
                ${item.subtitle ? `<span class="grid-subtitle">${escapeHtml(item.subtitle)}</span>` : ""}
              </span>
              ${compactChevronHtml}
            `;
          const editKey = item.kind || item.itemKey;
          const editOverlaysHtml = isEditMode
            ? renderTileEditOverlaysHtml({
                key: editKey,
                label: item.name,
                sizeToken,
                isUserSized: Boolean(item.isUserSized),
                isStandbyPreview: Boolean(item.isStandbyPreview),
                showSizeControls: isBentoActive,
                language,
              })
            : "";
          const editClasses = isEditMode
            ? `is-editing ${!isBentoActive ? "is-compact-edit" : ""} ${item.isStandbyPreview ? "is-standby-preview" : ""}`
            : "";
          if (isEditMode) {
            return `
              <div
                role="group"
                tabindex="0"
                class="launcher-tile ${item.isActive ? "active" : ""} ${bentoSizeClass} ${tintedClass} ${editClasses}"
                data-item-index="${item.index}"
                data-bento-size="${sizeToken}"
                data-edit-key="${escapeHtml(editKey)}"
                style="${bentoAccentVars}${activeStyle}"
                aria-label="${escapeHtml(item.name)}"
              >
                <div class="tile-content-wrap" style="display:contents;">${innerHtml}</div>
                ${editOverlaysHtml}
              </div>
            `;
          }
          return `
            <button
              type="button"
              class="launcher-tile ${item.isActive ? "active" : ""} ${bentoSizeClass} ${tintedClass} ${enterClass} ${attentionClass}"
              data-item-index="${item.index}"
              data-bento-size="${sizeToken}"
              style="${bentoAccentVars}${activeStyle}${attentionRingStyle}"
              aria-pressed="${item.isActive ? "true" : "false"}"
            >
              <ha-ripple></ha-ripple>
              ${innerHtml}
            </button>
          `;
        }

        return `
          <button
            type="button"
            class="launcher-pill ${item.isActive ? "active" : ""} ${enterClass}"
            data-item-index="${item.index}"
            style="${activeStyle}"
            aria-pressed="${item.isActive ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="${escapeHtml(item.icon)}" style="${iconStyle}"></ha-icon>
            <span class="pill-label">${escapeHtml(item.name)}</span>
          </button>
        `;
      })
      .join("");

    const quickScenesHtml =
      isGridLayout && quickScenes.length > 0
        ? quickScenes
            .map((sceneItem) => {
              const accent = ACCENT_STYLES[sceneItem.color] || ACCENT_STYLES.purple;
              return `
                <button
                  type="button"
                  class="launcher-pill quick-scene-pill"
                  data-quick-scene-index="${sceneItem.index}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${escapeHtml(sceneItem.icon)}" style="color: ${accent.fg};"></ha-icon>
                  <span class="pill-label">${escapeHtml(sceneItem.name)}</span>
                </button>
              `;
            })
            .join("")
        : "";

    const nextKeys = new Set(items.map((item) => item.itemKey).filter(Boolean));
    const didItemSetChange =
      nextKeys.size !== prevKeys.size ||
      Array.from(nextKeys).some((itemKey) => !prevKeys.has(itemKey));
    this._prevItemKeys = nextKeys;

    const packingOffClass =
      isBentoActive && !isEditMode && effectivePrefs.packing === "off" ? "is-packing-off" : "";
    const containerClass = isSidebarLayout
      ? `launcher-grid sidebar-grid ${isBentoActive ? "is-bento" : ""} ${packingOffClass} ${isEditMode ? "is-editing-grid" : ""}`
      : isGridLayout
        ? `launcher-grid ${isBentoActive ? "is-bento" : ""} ${packingOffClass} ${isEditMode ? "is-editing-grid" : ""}`
        : `pill-strip ${this._config.wrap_on_desktop !== false ? "wrap-desktop" : ""}`;

    const surfaceClass = isSidebarLayout ? "sidebar-panel" : "";
    const shellSignature = `${useCardSurface ? "card" : "frameless"}|${surfaceClass}`;

    // Mount persistent shell (<style> + <ha-card>) once so live track/sensor updates patch tiles
    // in-place without destroying the outer card or causing a brief blank flash / unfold animation.
    if (
      this._shellSignature !== shellSignature ||
      !this.shadowRoot.querySelector("[data-launcher-items]")
    ) {
      const shellBodyHtml = `
        <div class="launcher-title" data-launcher-title hidden></div>
        <div class="edit-toolbar-slot" data-edit-toolbar hidden></div>
        <div class="${containerClass}" data-launcher-items></div>
        <div class="quick-scenes-strip" data-quick-scenes hidden></div>
      `;
      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getStripOverflowFadeCss(".quick-scenes-strip")}
        ha-card {
          padding: 12px;
          box-sizing: border-box;
        }
        ha-card.sidebar-panel {
          padding: 10px;
          border-radius: 16px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025);
          border: var(--ha-card-border-width, 1px) solid
            color-mix(in srgb, var(--divider-color, rgba(127, 127, 127, 0.22)) 55%, transparent);
          box-shadow: none;
        }
        .frameless-wrapper {
          padding: 0;
          box-sizing: border-box;
        }
        .launcher-title {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin-bottom: 8px;
          padding-left: 2px;
        }
        .launcher-title[hidden],
        .edit-toolbar-slot[hidden],
        .quick-scenes-strip[hidden] {
          display: none;
        }
        .quick-scenes-strip.is-editing-muted {
          opacity: 0.48;
          pointer-events: none;
        }
        .quick-scenes-strip {
          display: flex;
          flex-wrap: nowrap;
          gap: 7px;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          margin-top: 8px;
          padding: 1px 0;
        }
        .quick-scenes-strip::-webkit-scrollbar {
          display: none;
        }
        .quick-scene-pill {
          height: 32px;
          padding: 0 12px 0 9px;
          font-size: 12.5px;
        }
        .quick-scene-pill ha-icon {
          --mdc-icon-size: 16px;
        }

        /* Frameless floating pills */
        .pill-strip {
          display: flex;
          flex-wrap: nowrap;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          padding: 1px 0;
        }
        .pill-strip::-webkit-scrollbar {
          display: none;
        }
        .pill-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .pill-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .pill-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        @container (min-width: 520px) {
          .pill-strip.wrap-desktop {
            flex-wrap: wrap;
            overflow-x: visible;
          }
        }
        .launcher-pill {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 36px;
          padding: 0 14px 0 11px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".launcher-pill", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .launcher-pill:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .launcher-pill:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .launcher-pill.is-action-sent,
        .launcher-tile.is-action-sent,
        .bento-inline-action.is-action-sent {
          animation: mjCommandPulse 420ms var(--mj-ease-standard, ease);
        }
        .launcher-pill ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .launcher-pill .pill-label {
          display: inline-block;
          line-height: 1.2;
          transform: translateY(0.5px);
        }

        /* Responsive native launcher grid */
        .launcher-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-auto-flow: dense;
          gap: var(--row-gap, 8px);
        }
        @container (min-width: 520px) {
          .launcher-grid:not(.sidebar-grid):not(.is-bento) {
            grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
          }
          .launcher-grid.is-bento:not(.sidebar-grid) {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
          .launcher-grid.is-bento:not(.sidebar-grid) .launcher-tile.bento-2x1,
          .launcher-grid.is-bento:not(.sidebar-grid) .launcher-tile.bento-2x2 {
            grid-column: span 2;
          }
          .launcher-grid.is-bento:not(.sidebar-grid) .launcher-tile.bento-full-row {
            grid-column: 1 / -1;
          }
        }
        /* Smart 2-column dense sidebar grid: compact tiles pair 2-by-2, Bento & text-rich tiles span cleanly */
        .launcher-grid.sidebar-grid {
          grid-template-columns: 1fr;
          gap: var(--row-gap, 8px);
        }
        @container (min-width: 300px) {
          .launcher-grid.sidebar-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-auto-flow: dense;
          }
          .launcher-grid.sidebar-grid .launcher-tile.tile-wide {
            grid-column: 1 / -1;
          }
        }
        .launcher-grid.sidebar-grid .launcher-tile {
          padding: 10px;
          gap: 9px;
        }
        ha-card:not(.sidebar-panel) .launcher-tile {
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.06));
          border-color: transparent;
          box-shadow: none;
        }
        ha-card.sidebar-panel .launcher-tile {
          background: var(--ha-card-background, var(--card-background-color));
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          box-shadow: var(--ha-card-box-shadow, none);
        }
        .launcher-tile {
          position: relative;
          overflow: hidden;
          appearance: none;
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: var(--row-height, 56px);
          padding: 10px 12px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 160ms ease, border-color 160ms ease, transform 100ms ease;
          -webkit-tap-highlight-color: transparent;
          min-width: 0;
        }
        ${getNativeRippleSurfaceCss(".launcher-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".bento-inline-action", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getChevronHoverCss(".launcher-tile", ".chevron")}
        ${getBentoWidgetsCss({
          tileSelector: ".launcher-tile",
          desktopTallMinHeight: "calc(var(--row-height, 56px) * 2 + var(--row-gap, 8px))",
          mobileTallMinHeight: "104px",
        })}
        ${getBentoEditorCss({ tileSelector: ".launcher-tile" })}
        .launcher-tile .chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .launcher-tile:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .launcher-tile:active {
          transform: scale(var(--mj-press-tile, 0.985));
        }
        .tile-enter {
          animation: mjItemEnter 220ms var(--mj-ease-decelerate, cubic-bezier(0.2, 0, 0, 1)) backwards;
        }
        .tile-attention .tile-icon-badge {
          position: relative;
        }
        .tile-attention .tile-icon-badge::after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 2px solid var(--mj-attention-ring, rgba(255, 152, 0, 0.55));
          pointer-events: none;
          animation: mjAttentionRing 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        ${getReducedMotionCss()}
        .tile-icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .tile-icon-badge ha-icon {
          --mdc-icon-size: 20px;
        }
        .tile-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .grid-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.22;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .grid-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.22;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      </style>
      ${
        useCardSurface
          ? `<ha-card class="${surfaceClass}">${shellBodyHtml}</ha-card>`
          : `<div class="frameless-wrapper">${shellBodyHtml}</div>`
      }
      `;
      this._shellSignature = shellSignature;
    }

    const titleEl = this.shadowRoot.querySelector("[data-launcher-title]");
    if (titleEl) {
      if (this._config.title) {
        titleEl.textContent = String(this._config.title);
        titleEl.hidden = false;
      } else {
        titleEl.textContent = "";
        titleEl.hidden = true;
      }
    }

    const toolbarSlot = this.shadowRoot.querySelector("[data-edit-toolbar]");
    if (toolbarSlot) {
      if (isEditMode) {
        const availableKinds = (Array.isArray(this._config.items) ? this._config.items : [])
          .map((entry) => (entry && typeof entry === "object" ? entry.kind : null))
          .filter(Boolean);
        const hiddenCount = availableKinds.filter((kind) => effectivePrefs.hiddenItems.has(kind)).length;
        const hasQuickScenesOption =
          Array.isArray(this._config.quick_scenes) && this._config.quick_scenes.length > 0;
        toolbarSlot.innerHTML = renderEditToolbarHtml({
          scope: "home_right_now",
          language,
          style: isBentoActive ? "bento" : "compact",
          packingMode: effectivePrefs.packing,
          showQuickScenes: effectivePrefs.showQuickScenes,
          hasQuickScenesOption,
          showStandbyPreviews: getShowStandbyPreviews(),
          standbyCount: this._lastStandbyEligibleCount || 0,
          hiddenCount,
          hasOverrides: effectivePrefs.hasDeviceOverrides,
          canUndo: canUndoEditSession(),
          isSyncedToUser: isPrefsSyncedToUser(),
        });
        toolbarSlot.hidden = false;
        bindEditToolbar(toolbarSlot, {
          hostElement: this,
          onStyleChange: (nextStyle) => {
            writeBentoPrefs({ ...readBentoPrefs(), right_now_style: nextStyle });
          },
          onPackingChange: (nextPacking) => {
            writeBentoPrefs({ ...readBentoPrefs(), right_now_packing: nextPacking });
          },
          onToggleStandby: () => {
            toggleShowStandbyPreviews();
          },
          onToggleScenes: () => {
            writeBentoPrefs({
              ...readBentoPrefs(),
              show_quick_scenes: !effectivePrefs.showQuickScenes,
            });
          },
          onToggleSyncScope: () => {
            togglePrefsSyncScope(this._hass);
          },
          onOpenAdd: () => {
            openAddItemsDialog({
              mode: "right_now",
              hass: this._hass,
              language,
              yamlRightNow: this._config,
              availableKinds,
            });
          },
          onUndo: () => {
            undoLastEditStep();
          },
          onReset: () => {
            resetBentoPrefs("right_now");
          },
          onDone: () => {
            commitEditMode();
          },
        });
      } else {
        toolbarSlot.innerHTML = "";
        toolbarSlot.hidden = true;
      }
    }

    const itemsContainer = this.shadowRoot.querySelector("[data-launcher-items]");
    if (itemsContainer) {
      itemsContainer.className = containerClass;
      if (isEditMode && items.length === 0) {
        itemsContainer.innerHTML = `<div class="mj-edit-empty-state" style="grid-column: 1 / -1;">${escapeHtml(translateEditor("empty.tiles", language))}</div>`;
      } else {
        itemsContainer.innerHTML = itemsHtml;
      }
    }

    const scenesContainer = this.shadowRoot.querySelector("[data-quick-scenes]");
    if (scenesContainer) {
      scenesContainer.classList?.toggle("is-editing-muted", isEditMode);
      if (quickScenesHtml) {
        scenesContainer.innerHTML = quickScenesHtml;
        scenesContainer.hidden = false;
        this._scenesOverflowCleanup = attachStripOverflowFade(scenesContainer);
      } else {
        scenesContainer.innerHTML = "";
        scenesContainer.hidden = true;
      }
    }

    const pillStrip = this.shadowRoot.querySelector(".pill-strip");
    if (pillStrip) {
      this._stripOverflowCleanup = attachStripOverflowFade(pillStrip);
    }

    if (isEditMode && itemsContainer) {
      const hiddenKeysList = Array.from(effectivePrefs.hiddenItems);
      const itemByEditKey = new Map(items.map((item) => [item.kind || item.itemKey, item]));
      this._editControllerCleanup = attachBentoGridEditor({
        shadowRoot: this.shadowRoot,
        gridElement: itemsContainer,
        hostElement: this,
        language,
        itemSelector: ".launcher-tile.is-editing",
        showSizeControls: isBentoActive,
        onGestureStateChange: (isActive) => {
          this._isEditGestureActive = isActive;
          if (!isActive && this._hasPendingRender) {
            this._hasPendingRender = false;
            this._evaluateAndRender(false);
          }
        },
        onHide: (hideKey) => {
          const nextHidden = new Set(effectivePrefs.hiddenItems);
          nextHidden.add(hideKey);
          writeBentoPrefs({ ...readBentoPrefs(), right_now_hidden: Array.from(nextHidden) });
        },
        onSizeSelect: (sizeKey, selectedSize) => {
          const prev = readBentoPrefs();
          const nextSizes = {
            ...(prev.right_now_tile_sizes && typeof prev.right_now_tile_sizes === "object"
              ? prev.right_now_tile_sizes
              : {}),
            [sizeKey]: selectedSize,
          };
          writeBentoPrefs({ ...prev, right_now_tile_sizes: nextSizes });
        },
        onResizePreview: (tileElement, sizeKey, previewSize) => {
          if (!isBentoActive) return;
          const targetItem = itemByEditKey.get(sizeKey);
          const contentWrap = tileElement.querySelector(".tile-content-wrap");
          if (!targetItem || !contentWrap) return;
          const accent = ACCENT_STYLES[targetItem.color] || ACCENT_STYLES.primary;
          contentWrap.innerHTML = this._renderBentoTileBody(
            { ...targetItem, bentoSize: previewSize },
            accent,
            language
          );
        },
        onResizeCommit: (sizeKey, snappedSize) => {
          const prev = readBentoPrefs();
          const nextSizes = {
            ...(prev.right_now_tile_sizes && typeof prev.right_now_tile_sizes === "object"
              ? prev.right_now_tile_sizes
              : {}),
            [sizeKey]: snappedSize,
          };
          writeBentoPrefs({ ...prev, right_now_tile_sizes: nextSizes });
        },
        onReorderCommit: (nextVisibleOrder) => {
          const allAvailableKinds = (Array.isArray(this._config.items) ? this._config.items : [])
            .map((entry) => (entry && typeof entry === "object" ? entry.kind : null))
            .filter(Boolean);
          const baseOrder =
            effectivePrefs.order.length > 0 ? effectivePrefs.order : allAvailableKinds;
          const mergedOrder = mergeVisibleOrderPreservingUnlisted(
            baseOrder,
            nextVisibleOrder,
            hiddenKeysList
          );
          writeBentoPrefs({
            ...readBentoPrefs(),
            right_now_order: mergedOrder,
          });
        },
      });
    } else {
      this._bindInteractionHandlers(items, quickScenes);
    }

    if (
      !isSidebarLayout &&
      isPostOpenSettled &&
      didItemSetChange &&
      prevHeight > 0 &&
      this.isConnected
    ) {
      const nextHeight = this.getBoundingClientRect().height;
      if (nextHeight > 0 && Math.abs(nextHeight - prevHeight) > 4) {
        this.style.height = `${prevHeight}px`;
        this.style.overflow = "hidden";
        void this.offsetHeight;
        this.style.transition = "height 260ms cubic-bezier(0.2, 0, 0, 1)";
        this.style.height = `${nextHeight}px`;
        this._heightAnimTimerId = window.setTimeout(() => {
          this._heightAnimTimerId = null;
          this.style.transition = "";
          this.style.height = "";
          this.style.overflow = "";
        }, 280);
      }
    }
  }
}

if (!customElements.get("mj-quick-launcher-card")) {
  customElements.define("mj-quick-launcher-card", MjQuickLauncherCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-quick-launcher-card")) {
  window.customCards.push({
    type: "mj-quick-launcher-card",
    name: "MJ Quick launcher",
    description:
      "Native-look frameless quick launcher pills and dynamic live status grid.",
    preview: true,
  });
}
