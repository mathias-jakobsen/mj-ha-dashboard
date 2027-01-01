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

import { getQuickLauncherCardStylesCss } from "./shared/quick_launcher_styles.js";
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
  buildCustomEntityKey,
  evaluateCustomEntityActive,
  extractCustomEntityId,
  formatCustomEntityState,
  isCustomEntityKey,
  normalizeCustomEntityList,
  resolveCustomEntityAction,
  resolveCustomEntityAreaId,
  resolveCustomEntityCapabilities,
  resolveCustomEntityDefaults,
  resolveCustomEntityIcon,
} from "./shared/custom_entities.js";
import {
  ensureEntityHistorySparklinesCached,
  getCachedEntityHistorySparkline,
} from "../strategy/helpers/entity_history.js";
import { openMediaPlayerPopup } from "./shared/media_player_popup.js";
import { openVehiclePreheatDialog } from "./shared/vehicle_preheat_dialog.js";
import { writeSavedVehiclePreheatTemp } from "../strategy/helpers/vehicles.js";
import { smartPlayOrPauseSpeaker } from "./shared/music_playback.js";
import {
  isQuickLauncherEntityVisible as isEntityVisible,
  resolveQuickLauncherDynamicItem,
} from "./shared/quick_launcher_resolvers.js";
import { buildDemoRightNowTile } from "./shared/bento_demo.js";
import {
  EDIT_MODE_EVENT_NAME,
  TOUCH_EDGE_SWIPE_GUARD_PX,
  animateEditModeTransition,
  attachBentoGridEditor,
  canUndoEditSession,
  captureEditElementsRects,
  commitEditMode,
  getActiveEditScope,
  getShowStandbyPreviews,
  hideFloatingEditDock,
  isTouchInViewportEdgeZone,
  mergeVisibleOrderPreservingUnlisted,
  renderEditToolbarHtml,
  renderTileEditOverlaysHtml,
  scheduleFloatingEditDockPrewarm,
  syncFloatingEditDock,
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
  CARD_PREFS_EVENT_NAME,
  PREFS_SYNC_EVENT_NAME,
  ensureDashboardPrefsSynced,
  isPrefsSyncedToUser,
  togglePrefsSyncScope,
} from "./shared/dashboard_prefs_sync.js";
import {
  ATTENTION_SEEN_EVENT_NAME,
  createAttentionSourceId,
  disconnectAttentionSource,
  isAttentionSeen,
  markAttentionSeen,
} from "../strategy/helpers/attention_seen.js";
import { ensureCalendarEventsCached } from "../strategy/helpers/calendar.js";
import {
  TODO_MUTATED_EVENT_NAME,
  markTodoItemCompletedLocally,
  notifyTodoItemsMutated,
  softInvalidateTodoItemsCache,
  unmarkTodoItemCompletedLocally,
} from "../strategy/helpers/todo.js";
import {
  clearPlayerActivityHistory,
  setPausedMediaRecord,
} from "../strategy/helpers/media_activity.js";
import { setBatteriesFilterHandoff } from "../strategy/helpers/storage.js";
import { setWeatherLocationHandoff } from "../strategy/helpers/weather.js";
import {
  attachStripOverflowFade,
  bindAxisLockedSlider,
  dispatchNativeHassAction,
  escapeHtml,
  navigateToDashboardPath,
  prefersReducedMotion,
  renderWithPersistentStyle,
  openMoreInfo as dispatchMoreInfo,
  resolveCardLanguage as resolveLanguage,
  showHassToast,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "editor.title": "Title (optional)",
    "editor.layout": "Layout",
    "editor.layout_pills": "Pills",
    "editor.layout_grid": "Launcher grid",
    "editor.layout_sidebar": "Sidebar grid",
    "editor.bento_style": "Tile style",
    "editor.style_bento": "Bento",
    "editor.style_compact": "Compact",
    "editor.packing": "Grid packing",
    "editor.packing_smart": "Dense (Auto tiles)",
    "editor.packing_strict": "Gap-free (all tiles)",
    "editor.packing_off": "Off",
    "editor.show_quick_scenes": "Show quick scenes row",
    "editor.card_surface": "Wrap in card background",
    "editor.wrap_on_desktop": "Wrap pills on wider screens",
    "live.active_lights": "Lights",
    "live.lights_on_count": "{count} on",
    "live.all_lights_off": "All off",
    "live.lights_turn_off_all": "All off",
    "live.playing_now": "Media",
    "live.media_active_count": "{count} active",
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
    "toast.turned_on": "Started: {name}",
    "toast.turned_off": "Stopped: {name}",
    "confirm.preheat_vehicle": "Start preheating {name}?",
    "confirm.close_all_blinds": "Close all blinds?",
    "confirm.open_all_blinds": "Open all blinds?",
  },
  da: {
    "editor.title": "Titel (valgfrit)",
    "editor.layout": "Layout",
    "editor.layout_pills": "Piller",
    "editor.layout_grid": "Genvejsgitter",
    "editor.layout_sidebar": "Sidepanel-gitter",
    "editor.bento_style": "Flisestil",
    "editor.style_bento": "Bento",
    "editor.style_compact": "Kompakt",
    "editor.packing": "Grid-pakning",
    "editor.packing_smart": "Tæt (Auto-fliser)",
    "editor.packing_strict": "Uden huller (alle fliser)",
    "editor.packing_off": "Fra",
    "editor.show_quick_scenes": "Vis hurtig-scener nederst",
    "editor.card_surface": "Vis kortbaggrund omkring række",
    "editor.wrap_on_desktop": "Ombryd knapper på bredere skærme",
    "live.active_lights": "Lys",
    "live.lights_on_count": "{count} tændt",
    "live.all_lights_off": "Alt slukket",
    "live.lights_turn_off_all": "Sluk alle",
    "live.playing_now": "Medier",
    "live.media_active_count": "{count} aktive",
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
    "toast.turned_on": "Startet: {name}",
    "toast.turned_off": "Stoppet: {name}",
    "toast.todo_completed": "Fuldført: {name}",
    "confirm.preheat_vehicle": "Start forvarmning af {name}?",
    "confirm.close_all_blinds": "Luk alle gardiner?",
    "confirm.open_all_blinds": "Åbn alle gardiner?",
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

function navigateToTarget(navigationPath) {
  navigateToDashboardPath(navigationPath);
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
    this._wasEditMode = false;
    this._renderedItems = [];
    this._renderedQuickScenes = [];
    this._renderedTileSnapshots = new Map();
    this._lastQuickScenesHtml = null;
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
      if (!this.isConnected || !this._hass) {
        return;
      }
      const nextEditMode = this._isHomeEditModeActive();
      if (!nextEditMode && !this._wasEditMode) {
        return;
      }
      this._evaluateAndRender(false);
    };
    this._onTodoMutated = (event) => {
      const mutatedId = String(event?.detail?.entityId || "");
      softInvalidateTodoItemsCache(mutatedId);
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
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.addEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    window.addEventListener(TODO_MUTATED_EVENT_NAME, this._onTodoMutated);
    if (this._config?.use_device_prefs === true) {
      scheduleFloatingEditDockPrewarm(this);
    }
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
    window.removeEventListener(CARD_PREFS_EVENT_NAME, this._onBentoPrefsChanged);
    window.removeEventListener(EDIT_MODE_EVENT_NAME, this._onEditModeChanged);
    window.removeEventListener(TODO_MUTATED_EVENT_NAME, this._onTodoMutated);
    if (this._editControllerCleanup) {
      this._editControllerCleanup();
      this._editControllerCleanup = null;
    }
    if (this._wasEditMode) {
      this._wasEditMode = false;
      hideFloatingEditDock("home_right_now");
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
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        {
          name: "layout",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "pills", label: translate("editor.layout_pills", editorLang) },
                { value: "grid", label: translate("editor.layout_grid", editorLang) },
                { value: "sidebar", label: translate("editor.layout_sidebar", editorLang) },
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
                { value: "bento", label: translate("editor.style_bento", editorLang) },
                { value: "compact", label: translate("editor.style_compact", editorLang) },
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
                { value: "smart", label: translate("editor.packing_smart", editorLang) },
                { value: "strict", label: translate("editor.packing_strict", editorLang) },
                { value: "off", label: translate("editor.packing_off", editorLang) },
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
      if (width >= 760) {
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
    return resolveQuickLauncherDynamicItem(this, rawItem, language, excludedSet, translate);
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

    // Resolve user-added custom entities stored in synced Bento preferences.
    const customRecords = Array.isArray(effectivePrefs.customEntities)
      ? effectivePrefs.customEntities
      : [];
    const customHistoryEntityIds = [];
    for (const record of customRecords) {
      const customKey = buildCustomEntityKey(record.entity_id);
      if (!customKey) {
        continue;
      }
      const stateObject = hass?.states?.[record.entity_id];
      const defaults = resolveCustomEntityDefaults(hass, record.entity_id);
      const displayName = record.name || defaults.name || record.entity_id;
      const resolvedIcon = resolveCustomEntityIcon(hass, record.entity_id, record.icon);
      const areaId = resolveCustomEntityAreaId(hass, record.entity_id);
      const areaName = areaId && hass?.areas?.[areaId]?.name ? String(hass.areas[areaId].name) : "";
      const isMissing = !stateObject;
      const isEntityActive = !isMissing && evaluateCustomEntityActive(hass, record);
      const stateText = formatCustomEntityState(hass, record.entity_id, language);
      const capabilities = !isMissing
        ? resolveCustomEntityCapabilities(hass, record, language)
        : { kind: "standard", wantsHistory: false };
      if (capabilities.wantsHistory) {
        customHistoryEntityIds.push(record.entity_id);
      }
      const trendSeries = capabilities.wantsHistory
        ? getCachedEntityHistorySparkline(record.entity_id)
        : null;
      const isHiddenByRule = isMissing || (record.visibility === "when_active" && !isEntityActive);

      const resolvedAction = !isMissing
        ? resolveCustomEntityAction(hass, record)
        : { kind: "more_info" };
      let tapAction = { type: "more-info", entityId: record.entity_id };
      let holdAction = null;
      let actionLabel = "";
      let actionIcon = "";
      if (resolvedAction.kind === "toggle") {
        tapAction = {
          type: "service",
          performAction: `${resolvedAction.serviceDomain}.${resolvedAction.serviceName}`,
          target: { entity_id: record.entity_id },
        };
        holdAction = { type: "more-info", entityId: record.entity_id };
        actionLabel = isEntityActive
          ? language === "da"
            ? "Sluk"
            : "Off"
          : language === "da"
            ? "Tænd"
            : "On";
        actionIcon = "mdi:power";
      } else if (resolvedAction.kind === "run") {
        tapAction = {
          type: "service",
          performAction: `${resolvedAction.serviceDomain}.${resolvedAction.serviceName}`,
          target: { entity_id: record.entity_id },
          toastMessage: displayName,
        };
        holdAction = { type: "more-info", entityId: record.entity_id };
        actionLabel = language === "da" ? "Kør" : "Run";
        actionIcon = "mdi:play";
      }

      if (isHiddenByRule) {
        if (isEditMode) {
          if (!isMissing) {
            standbyEligibleCount += 1;
            if (!shouldShowStandby) {
              continue;
            }
          }
          resolvedItems.push({
            index: resolvedItems.length,
            kind: customKey,
            itemKey: `${customKey}:${isMissing ? "missing" : "standby"}`,
            isCustomEntity: true,
            customRecord: record,
            entityId: record.entity_id,
            name: displayName,
            subtitle: isMissing ? stateText : translateEditor("tile.when_active", language),
            icon: isMissing ? "mdi:alert-circle-outline" : resolvedIcon,
            color: isMissing ? "orange" : record.color || "primary",
            isActive: false,
            isStandbyPreview: true,
            defaultBentoSize: "1x1",
            bentoWidget: {
              type: "custom_entity",
              entityId: record.entity_id,
              stateText,
              areaName,
              isActive: false,
              isMissing,
              actionKind: isMissing ? "more_info" : resolvedAction.kind,
              actionLabel: isMissing ? "" : actionLabel,
              actionIcon: isMissing ? "" : actionIcon,
              capabilities,
              trendSeries,
            },
            tapAction: null,
            holdAction: null,
          });
        }
        continue;
      }

      const subtitleText = areaName ? `${stateText} · ${areaName}` : stateText;
      resolvedItems.push({
        index: resolvedItems.length,
        kind: customKey,
        itemKey: customKey,
        isCustomEntity: true,
        customRecord: record,
        entityId: record.entity_id,
        name: displayName,
        subtitle: subtitleText,
        icon: resolvedIcon,
        color: record.color || "primary",
        isActive: isEntityActive,
        defaultBentoSize: "1x1",
        bentoWidget: {
          type: "custom_entity",
          entityId: record.entity_id,
          stateText,
          areaName,
          isActive: isEntityActive,
          isMissing: false,
          actionKind: resolvedAction.kind,
          actionLabel,
          actionIcon,
          capabilities,
          trendSeries,
        },
        tapAction,
        holdAction,
      });
    }

    if (customHistoryEntityIds.length > 0 && hass && this.isConnected) {
      ensureEntityHistorySparklinesCached(hass, customHistoryEntityIds, {
        onUpdate: () => {
          if (this.isConnected && this._hass) {
            this._evaluateAndRender(true);
          }
        },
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
          item.userBentoSize = item.bentoSize;
          item.isUserSized = true;
        } else if (item.defaultBentoSize) {
          item.bentoSize = normalizeBentoSize(item.defaultBentoSize);
          item.userBentoSize = "auto";
          item.isUserSized = false;
        } else if (
          item.kind
            ? wideFallbackKinds.has(item.kind)
            : String(item.name || "").length > 13 || String(item.subtitle || "").length > 15
        ) {
          item.bentoSize = "2x1";
          item.userBentoSize = "auto";
          item.isUserSized = false;
        } else {
          item.bentoSize = "1x1";
          item.userBentoSize = "auto";
          item.isUserSized = false;
        }
      } else {
        const isCompactWide =
          this._config.layout === "sidebar" &&
          (item.kind
            ? wideFallbackKinds.has(item.kind)
            : String(item.name || "").length > 13 || String(item.subtitle || "").length > 15);
        item.bentoSize = isCompactWide ? "2x1" : "1x1";
        item.userBentoSize = "auto";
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
      return `VP:${widget.preheatSlug || ""}:${widget.targetTemp ?? ""}`;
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
    if (widget.type === "custom_entity") {
      const cap = widget.capabilities || {};
      const trendSig = widget.trendSeries
        ? `${widget.trendSeries.sampleCount}:${widget.trendSeries.minText}:${widget.trendSeries.maxText}`
        : "";
      return `CE:${widget.entityId}:${widget.stateText}:${cap.kind || ""}:${cap.sliderValue ?? ""}:${cap.targetTemp ?? ""}:${cap.position ?? ""}:${cap.currentOption || ""}:${cap.isPlaying ? 1 : 0}:${cap.isTriggered ? 1 : 0}:${trendSig}`;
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

    if (actionSpec.type === "vehicle_preheat" && actionSpec.capabilities?.canPreheat) {
      const language = resolveLanguage(this._config, this._hass);
      openVehiclePreheatDialog({
        hostElement: this,
        hass: this._hass,
        vehicleName: actionSpec.vehicleName || "",
        vehicleKey: actionSpec.vehicleKey || "",
        capabilities: actionSpec.capabilities,
        initialTemperature: actionSpec.temperature,
        language,
        onStarted: () => {
          this._render();
        },
      });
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
        void safeCallService(this._hass, "media_player", "media_pause", { entity_id: speakerIds });
      }
      if (tvIds.length > 0) {
        void safeCallService(this._hass, "media_player", "turn_off", { entity_id: tvIds });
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
        void safeCallService(this._hass, serviceDomain, serviceName, {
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
        void safeCallService(this._hass, "scene", "turn_on", { entity_id: actionSpec.entityId });
        showHassToast(this, translate("toast.action_sent", language, { name: displayLabel }), 3000);
      } else if (domain === "script") {
        void safeCallService(this._hass, "script", "turn_on", { entity_id: actionSpec.entityId });
        showHassToast(this, translate("toast.action_sent", language, { name: displayLabel }), 3000);
      } else if (domain === "button") {
        void safeCallService(this._hass, "button", "press", { entity_id: actionSpec.entityId });
        showHassToast(this, translate("toast.action_sent", language, { name: displayLabel }), 3000);
      } else {
        void safeCallService(this._hass, "homeassistant", "toggle", { entity_id: actionSpec.entityId });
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

    if (actionName === "vehicle_preheat_step") {
      const targetItem = items.find((item) => item.kind === "vehicle_preheat");
      const widget = targetItem?.bentoWidget;
      if (
        widget?.supportsTemperature &&
        widget.vehicleKey &&
        Number.isFinite(Number(widget.targetTemp))
      ) {
        triggerHaptic("selection");
        const step = Number(widget.step || 0.5);
        const minTemp = Number.isFinite(Number(widget.minTemp)) ? Number(widget.minTemp) : 15;
        const maxTemp = Number.isFinite(Number(widget.maxTemp)) ? Number(widget.maxTemp) : 26;
        const delta = actionTarget === "up" ? step : -step;
        const nextTemp = Math.max(
          minTemp,
          Math.min(maxTemp, Math.round((Number(widget.targetTemp) + delta) * 10) / 10)
        );
        writeSavedVehiclePreheatTemp(widget.vehicleKey, nextTemp);
        this._render();
      }
      return;
    }

    triggerHaptic("light");
    this._pulseActionButton(actionElement);

    if (actionName === "custom_entity_action" && actionTarget) {
      const targetItem = items.find((item) => item.isCustomEntity && item.entityId === actionTarget);
      if (targetItem?.tapAction) {
        this._runAction(targetItem.tapAction, "light", actionElement);
      }
      return;
    }

    if (actionName === "custom_climate_step" && actionTarget) {
      const [entityId, direction] = actionTarget.split("||");
      const targetItem = items.find((item) => item.isCustomEntity && item.entityId === entityId);
      const cap = targetItem?.bentoWidget?.capabilities;
      if (entityId && cap?.supportsTargetTemp && Number.isFinite(cap.targetTemp)) {
        const step = Number(cap.step || 0.5);
        const delta = direction === "up" ? step : -step;
        const nextTemp = Math.max(
          cap.minTemp,
          Math.min(cap.maxTemp, Math.round((cap.targetTemp + delta) * 10) / 10)
        );
        void safeCallService(this._hass, "climate", "set_temperature", {
          entity_id: entityId,
          temperature: nextTemp,
        });
      }
      return;
    }

    if (actionName === "custom_cover_cmd" && actionTarget) {
      const [entityId, serviceName] = actionTarget.split("||");
      if (entityId && ["open_cover", "close_cover", "stop_cover"].includes(serviceName)) {
        void safeCallService(this._hass, "cover", serviceName, { entity_id: entityId });
      }
      return;
    }

    if (actionName === "custom_lock_cmd" && actionTarget) {
      const [entityId, serviceName] = actionTarget.split("||");
      if (entityId && ["lock", "unlock"].includes(serviceName)) {
        void safeCallService(this._hass, "lock", serviceName, { entity_id: entityId });
      }
      return;
    }

    if (actionName === "custom_number_step" && actionTarget) {
      const [entityId, direction] = actionTarget.split("||");
      const targetItem = items.find((item) => item.isCustomEntity && item.entityId === entityId);
      const cap = targetItem?.bentoWidget?.capabilities;
      if (entityId && cap && Number.isFinite(cap.sliderValue)) {
        const step = Number(cap.sliderStep || 1);
        const delta = direction === "up" ? step : -step;
        const nextVal = Math.max(
          cap.sliderMin,
          Math.min(cap.sliderMax, Math.round((cap.sliderValue + delta) * 100) / 100)
        );
        const domain = entityId.split(".")[0];
        void safeCallService(this._hass, domain, "set_value", {
          entity_id: entityId,
          value: nextVal,
        });
      }
      return;
    }

    if (actionName === "custom_select_option" && actionTarget) {
      const sepIdx = actionTarget.indexOf("||");
      if (sepIdx > 0) {
        const entityId = actionTarget.slice(0, sepIdx);
        const option = actionTarget.slice(sepIdx + 2);
        const domain = entityId.split(".")[0];
        if (entityId && option && (domain === "select" || domain === "input_select")) {
          void safeCallService(this._hass, domain, "select_option", {
            entity_id: entityId,
            option,
          });
        }
      }
      return;
    }

    if (actionName === "custom_media_toggle" && actionTarget) {
      const stateObj = this._hass.states?.[actionTarget];
      const isPlaying = stateObj?.state === "playing";
      const features = Number(stateObj?.attributes?.supported_features || 0);
      const isMusicAssistant =
        this._hass.entities?.[actionTarget]?.platform === "music_assistant";
      if (isPlaying) {
        setPausedMediaRecord(actionTarget, Date.now(), "");
      }
      smartPlayOrPauseSpeaker(this._hass, actionTarget, {
        isPlaying,
        supportsPause: (features & 1) !== 0,
        isMusicAssistant,
      });
      return;
    }

    if (actionName === "lights_all_off") {
      const targetItem = items.find((item) => item.kind === "active_lights");
      const targetEntityId = targetItem?.bentoWidget?.turnOffTarget;
      if (targetEntityId) {
        void safeCallService(this._hass, "light", "turn_off", { entity_id: targetEntityId });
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
        void safeCallService(this._hass, "cover", serviceName, { entity_id: entityIds });
      }
      return;
    }

    if (actionName === "fan_start" && actionTarget) {
      void safeCallService(this._hass, "fan", "turn_on", { entity_id: actionTarget });
      return;
    }

    if (actionName === "appliance_stop" && actionTarget) {
      const targetItem = items.find((item) => item.kind === "active_appliances");
      const stopDomain = targetItem?.bentoWidget?.stopDomain || actionTarget.split(".")[0];
      if (stopDomain === "vacuum") {
        void safeCallService(this._hass, "vacuum", "return_to_base", { entity_id: actionTarget });
      } else if (stopDomain === "lawn_mower") {
        void safeCallService(this._hass, "lawn_mower", "dock", { entity_id: actionTarget });
      } else if (stopDomain === "fan") {
        void safeCallService(this._hass, "fan", "turn_off", { entity_id: actionTarget });
      } else if (stopDomain === "humidifier") {
        void safeCallService(this._hass, "humidifier", "turn_off", { entity_id: actionTarget });
      }
      return;
    }

    if (actionName === "vehicle_lock" && actionTarget) {
      void safeCallService(this._hass, "lock", "lock", { entity_id: actionTarget });
      return;
    }

    if (actionName === "media_play_pause" && actionTarget) {
      const stateObj = this._hass.states?.[actionTarget];
      const isPlaying = stateObj?.state === "playing";
      const features = Number(stateObj?.attributes?.supported_features || 0);
      const isMusicAssistant =
        this._hass.entities?.[actionTarget]?.platform === "music_assistant";
      if (isPlaying) {
        setPausedMediaRecord(actionTarget, Date.now(), "");
      }
      smartPlayOrPauseSpeaker(this._hass, actionTarget, {
        isPlaying,
        supportsPause: (features & 1) !== 0,
        isMusicAssistant,
      });
      return;
    }

    if (actionName === "media_prev" && actionTarget) {
      void safeCallService(this._hass, "media_player", "media_previous_track", { entity_id: actionTarget });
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
        const language = resolveLanguage(this._config, this._hass);
        showHassToast(
          this,
          translate("toast.todo_completed", language, {
            name: matchedTask?.summary || itemKey,
          }),
          3000
        );
        this._evaluateAndRender(true);
        void safeCallService(this._hass, "todo", "update_item", {
          entity_id: todoId,
          item: itemKey,
          status: "completed",
        }).then((didSucceed) => {
          if (!didSucceed) {
            unmarkTodoItemCompletedLocally(todoId, itemKey);
            if (matchedTask?.summary) {
              unmarkTodoItemCompletedLocally(todoId, matchedTask.summary);
            }
          }
          softInvalidateTodoItemsCache(todoId);
          notifyTodoItemsMutated(todoId);
          if (this.isConnected && this._hass) {
            this._evaluateAndRender(true);
          }
        });
      }
      return;
    }

    if (actionName === "media_next" && actionTarget) {
      void safeCallService(this._hass, "media_player", "media_next_track", { entity_id: actionTarget });
      return;
    }

    if ((actionName === "media_vol_down" || actionName === "media_vol_up") && actionTarget) {
      const targetState = this._hass.states?.[actionTarget];
      const features = Number(targetState?.attributes?.supported_features || 0);
      const currentVol = targetState?.attributes?.volume_level;
      if ((features & 4) !== 0 && typeof currentVol === "number" && Number.isFinite(currentVol)) {
        const delta = actionName === "media_vol_up" ? 0.05 : -0.05;
        const nextVol = Math.max(0, Math.min(1, Math.round((currentVol + delta) * 100) / 100));
        void safeCallService(this._hass, "media_player", "volume_set", {
          entity_id: actionTarget,
          volume_level: nextVol,
        });
      } else {
        void safeCallService(this._hass, 
          "media_player",
          actionName === "media_vol_up" ? "volume_up" : "volume_down",
          { entity_id: actionTarget }
        );
      }
      return;
    }

    if (actionName === "media_mute" && actionTarget) {
      const currentlyMuted = this._hass.states?.[actionTarget]?.attributes?.is_volume_muted === true;
      void safeCallService(this._hass, "media_player", "volume_mute", {
        entity_id: actionTarget,
        is_volume_muted: !currentlyMuted,
      });
      return;
    }

    if (actionName === "media_power_off" && actionTarget) {
      clearPlayerActivityHistory(actionTarget);
      void safeCallService(this._hass, "media_player", "turn_off", { entity_id: actionTarget });
    }
  }

  _bindInnerTileControls(scopeEl) {
    if (!scopeEl) {
      return;
    }
    scopeEl.querySelectorAll("[data-bento-action]").forEach((actionElement) => {
      const actionName = actionElement.getAttribute("data-bento-action");
      const actionTarget = actionElement.getAttribute("data-bento-target") || "";
      actionElement.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.stopPropagation();
      });
      actionElement.addEventListener("click", (clickEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        this._handleBentoInlineAction(actionName, actionTarget, actionElement, this._renderedItems);
      });
      actionElement.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          keyEvent.stopPropagation();
          this._handleBentoInlineAction(actionName, actionTarget, actionElement, this._renderedItems);
        }
      });
    });

    scopeEl.querySelectorAll("[data-bento-vol-slider]").forEach((sliderElement) => {
      const targetEntityId = sliderElement.getAttribute("data-bento-vol-slider");
      if (!targetEntityId) return;
      const pctLabel = scopeEl.querySelector(
        `[data-bento-vol-pct="${typeof CSS !== "undefined" && CSS.escape ? CSS.escape(targetEntityId) : targetEntityId}"]`
      );
      sliderElement.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      sliderElement.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      const sendVolume = (percentValue) => {
        const normalized = Math.max(0, Math.min(1, Number(percentValue) / 100));
        void safeCallService(this._hass, "media_player", "volume_set", {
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

    scopeEl.querySelectorAll("[data-bento-custom-slider]").forEach((sliderElement) => {
      const targetEntityId = sliderElement.getAttribute("data-bento-custom-slider");
      const serviceSpec = sliderElement.getAttribute("data-slider-service") || "";
      const attrName = sliderElement.getAttribute("data-slider-attr") || "";
      const minVal = Number(sliderElement.getAttribute("data-slider-min") ?? 0);
      const maxVal = Number(sliderElement.getAttribute("data-slider-max") ?? 100);
      const stepVal = Math.max(0.01, Number(sliderElement.getAttribute("data-slider-step") ?? 1));
      const unitSuffix = sliderElement.getAttribute("data-slider-unit") || "";
      if (!targetEntityId || !serviceSpec || !attrName) return;
      const [serviceDomain, serviceName] = serviceSpec.split(".");
      if (!serviceDomain || !serviceName) return;
      const valueLabel = scopeEl.querySelector(
        `[data-bento-custom-slider-val="${typeof CSS !== "undefined" && CSS.escape ? CSS.escape(targetEntityId) : targetEntityId}"]`
      );
      sliderElement.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      sliderElement.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      const snapToStep = (rawNum) => {
        const clamped = Math.max(minVal, Math.min(maxVal, Number(rawNum)));
        const stepped = Math.round((clamped - minVal) / stepVal) * stepVal + minVal;
        return Math.max(minVal, Math.min(maxVal, Math.round(stepped * 100) / 100));
      };
      const formatLabel = (num) =>
        unitSuffix === "%" || unitSuffix.startsWith("°")
          ? `${num}${unitSuffix}`
          : unitSuffix
            ? `${num} ${unitSuffix}`
            : String(num);
      const sendCustomSliderValue = (nextVal) => {
        const snapped = snapToStep(nextVal);
        if (serviceDomain === "fan" && snapped === 0) {
          void safeCallService(this._hass, "fan", "turn_off", { entity_id: targetEntityId });
          return;
        }
        void safeCallService(this._hass, serviceDomain, serviceName, {
          entity_id: targetEntityId,
          [attrName]: snapped,
        });
      };
      bindAxisLockedSlider(sliderElement, {
        min: minVal,
        max: maxVal,
        onDragStart: () => {
          this._isDraggingVolume = true;
        },
        onInput: (nextVal) => {
          const snapped = snapToStep(nextVal);
          if (valueLabel) {
            valueLabel.textContent = formatLabel(snapped);
          }
          if (this._volumeCommitTimer === null) {
            this._volumeCommitTimer = window.setTimeout(() => {
              this._volumeCommitTimer = null;
              sendCustomSliderValue(Number(sliderElement.getAttribute("data-value") ?? snapped));
            }, 120);
          }
        },
        onCommit: (nextVal) => {
          if (this._volumeCommitTimer !== null) {
            window.clearTimeout(this._volumeCommitTimer);
            this._volumeCommitTimer = null;
          }
          sendCustomSliderValue(nextVal);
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
  }

  _bindQuickSceneHandlers() {
    this.shadowRoot.querySelectorAll("[data-quick-scene-index]").forEach((sceneButton) => {
      const sceneIdx = Number(sceneButton.getAttribute("data-quick-scene-index"));
      sceneButton.addEventListener("click", () => {
        const targetScene = this._renderedQuickScenes[sceneIdx];
        if (!targetScene) {
          return;
        }
        this._runAction(targetScene.tapAction, "light", sceneButton);
      });
    });
  }

  _bindInteractionHandlers({ bindTiles = true, bindQuickScenes = true } = {}) {
    if (bindTiles) {
      this._bindInnerTileControls(this.shadowRoot);
    }

    if (bindQuickScenes) {
      this._bindQuickSceneHandlers();
    }

    if (!bindTiles) {
      return;
    }

    this.shadowRoot.querySelectorAll("[data-item-index]").forEach((buttonElement) => {
      const itemIndex = Number(buttonElement.getAttribute("data-item-index"));
      if (!this._renderedItems[itemIndex]) {
        return;
      }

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

      buttonElement.addEventListener("pointerdown", (pointerEvent) => {
        const targetItem = this._renderedItems[itemIndex];
        if (
          !targetItem ||
          pointerEvent.button !== 0 ||
          pointerEvent.target?.closest?.(".bento-inline-action")
        ) {
          return;
        }
        if (
          pointerEvent.pointerType === "touch" &&
          isTouchInViewportEdgeZone(
            pointerEvent.clientX,
            window.innerWidth || 0,
            TOUCH_EDGE_SWIPE_GUARD_PX
          )
        ) {
          edgeSwipeIgnored = true;
          cancelHold();
          return;
        }
        edgeSwipeIgnored = false;
        if (!targetItem.holdAction) {
          return;
        }
        holdTriggered = false;
        startX = pointerEvent.clientX;
        startY = pointerEvent.clientY;
        cancelHold();
        this._holdTimerId = window.setTimeout(() => {
          this._holdTimerId = null;
          holdTriggered = true;
          const latestItem = this._renderedItems[itemIndex];
          if (!latestItem?.holdAction) {
            return;
          }
          if (latestItem.attentionKey && latestItem.attentionFingerprint) {
            markAttentionSeen(latestItem.attentionKey, latestItem.attentionFingerprint);
          }
          this._runAction(latestItem.holdAction, "medium", buttonElement);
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
        const targetItem = this._renderedItems[itemIndex];
        if (targetItem?.holdAction) {
          contextEvent.preventDefault();
        }
      });

      buttonElement.addEventListener("click", (clickEvent) => {
        if (clickEvent.target?.closest?.(".bento-inline-action")) {
          return;
        }
        if (edgeSwipeIgnored) {
          edgeSwipeIgnored = false;
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          return;
        }
        if (holdTriggered) {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          holdTriggered = false;
          return;
        }
        const targetItem = this._renderedItems[itemIndex];
        if (!targetItem) {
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

    const prevHeight = this.isConnected ? this.getBoundingClientRect().height : 0;
    const prevKeys = this._prevItemKeys;
    const language = resolveLanguage(this._config, this._hass);
    const items = Array.isArray(precomputedItems) ? precomputedItems : this._resolveItems();
    const quickScenes = this._resolveQuickScenes(language);
    const isSidebarLayout = this._config.layout === "sidebar";
    const isGridLayout = this._config.layout === "grid" || isSidebarLayout;
    const isBentoActive = this._isBentoModeActive();
    const isEditMode = this._isHomeEditModeActive();
    const wasEditMode = this._wasEditMode;
    const didEditModeChange = isEditMode !== wasEditMode;
    const effectivePrefs = this._getEffectivePrefs();
    const editLayoutSignature = isEditMode
      ? `${isBentoActive ? "bento" : "compact"}|${effectivePrefs.packing}|${getShowStandbyPreviews() ? 1 : 0}|${items
          .map((item) => `${item.kind || item.itemKey}:${item.bentoSize || "1x1"}:${item.bentoFullRow ? 1 : 0}`)
          .join(",")}`
      : "";
    const didEditLayoutChange =
      isEditMode &&
      !didEditModeChange &&
      Boolean(this._lastEditLayoutSignature) &&
      editLayoutSignature !== this._lastEditLayoutSignature;
    const shouldAnimateFlip = didEditModeChange || didEditLayoutChange;
    const existingItemsEl = this.shadowRoot.querySelector("[data-launcher-items]");
    const preEditRects =
      shouldAnimateFlip && existingItemsEl
        ? captureEditElementsRects(existingItemsEl, ".launcher-tile")
        : null;
    this._wasEditMode = isEditMode;
    this._lastEditLayoutSignature = editLayoutSignature;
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
      this._renderedItems = [];
      this._renderedQuickScenes = [];
      this._renderedTileSnapshots.clear();
      this._lastQuickScenesHtml = null;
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
    this._renderedItems = items;
    this._renderedQuickScenes = quickScenes;

    const isPostOpenSettled =
      this._connectedAtMs > 0 && Date.now() - this._connectedAtMs > 1000;
    const tileDescriptors = items.map((item) => {
        const accent = ACCENT_STYLES[item.color] || ACCENT_STYLES.primary;
        const bentoAccentVars = `--bento-accent-bg: ${accent.iconBg}; --bento-accent-border: ${accent.activeBorder}; --bento-accent-fg: ${accent.fg};`;
        const activeStyle = item.isActive
          ? `background: linear-gradient(0deg, ${accent.activeBg}, ${accent.activeBg}), var(--ha-card-background, var(--card-background-color)); border-color: ${accent.activeBorder}; --mj-ripple-color: ${accent.fg};`
          : "";
        const iconStyle = `color: ${accent.fg};`;
        const isEntering =
          !isEditMode &&
          !didEditModeChange &&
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
          const renderKey = `grid:${item.itemKey || editKey || item.index}`;
          const userSizeToken = item.isUserSized ? item.userBentoSize || sizeToken : "auto";
          const editOverlaysHtml = isEditMode
            ? renderTileEditOverlaysHtml({
                key: editKey,
                label: item.name,
                sizeToken,
                userSizeToken,
                isUserSized: Boolean(item.isUserSized),
                isStandbyPreview: Boolean(item.isStandbyPreview),
                isCustomEntity: Boolean(item.isCustomEntity),
                showSizeControls: isBentoActive,
                language,
              })
            : "";
          const editClasses = isEditMode
            ? `is-editing ${!isBentoActive ? "is-compact-edit" : ""} ${item.isStandbyPreview ? "is-standby-preview" : ""}`
            : "";
          if (isEditMode) {
            const html = `
              <div
                role="group"
                tabindex="0"
                class="launcher-tile ${item.isActive ? "active" : ""} ${bentoSizeClass} ${tintedClass} ${editClasses}"
                data-item-index="${item.index}"
                data-bento-size="${sizeToken}"
                data-user-size="${escapeHtml(userSizeToken)}"
                data-edit-key="${escapeHtml(editKey)}"
                data-render-key="${escapeHtml(renderKey)}"
                style="${bentoAccentVars}${activeStyle}"
                aria-label="${escapeHtml(item.name)}"
              >
                <div class="tile-content-wrap" style="display:contents;">${innerHtml}</div>
                ${editOverlaysHtml}
              </div>
            `;
            return { key: renderKey, html, patchable: false };
          }
          const className = `launcher-tile ${item.isActive ? "active" : ""} ${bentoSizeClass} ${tintedClass} ${enterClass} ${attentionClass}`.replace(/\s+/g, " ").trim();
          const styleAttr = `${bentoAccentVars}${activeStyle}${attentionRingStyle}`;
          const ariaPressed = item.isActive ? "true" : "false";
          const html = `
            <button
              type="button"
              class="${className}"
              data-item-index="${item.index}"
              data-bento-size="${sizeToken}"
              data-edit-key="${escapeHtml(editKey)}"
              data-render-key="${escapeHtml(renderKey)}"
              style="${styleAttr}"
              aria-pressed="${ariaPressed}"
            >
              <ha-ripple></ha-ripple>
              ${innerHtml}
            </button>
          `;
          return {
            key: renderKey,
            html,
            patchable: true,
            className,
            styleAttr,
            ariaPressed,
            bentoSize: sizeToken,
            innerHtml,
            index: item.index,
          };
        }

        const pillKey = `pill:${item.itemKey || item.index}`;
        const pillClass = `launcher-pill ${item.isActive ? "active" : ""} ${enterClass}`.replace(/\s+/g, " ").trim();
        const pillAriaPressed = item.isActive ? "true" : "false";
        const pillInnerHtml = `
            <ha-icon icon="${escapeHtml(item.icon)}" style="${iconStyle}"></ha-icon>
            <span class="pill-label">${escapeHtml(item.name)}</span>
        `;
        const html = `
          <button
            type="button"
            class="${pillClass}"
            data-item-index="${item.index}"
            data-render-key="${escapeHtml(pillKey)}"
            style="${activeStyle}"
            aria-pressed="${pillAriaPressed}"
          >
            <ha-ripple></ha-ripple>
            ${pillInnerHtml}
          </button>
        `;
        return {
          key: pillKey,
          html,
          patchable: true,
          className: pillClass,
          styleAttr: activeStyle,
          ariaPressed: pillAriaPressed,
          bentoSize: "",
          innerHtml: pillInnerHtml,
          index: item.index,
        };
      });
    const itemsHtml = tileDescriptors.map((d) => d.html).join("");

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
        <div class="${containerClass}" data-launcher-items></div>
        <div class="quick-scenes-strip" data-quick-scenes hidden></div>
      `;
      const styleMarkup = `
      <style>
        ${getQuickLauncherCardStylesCss()}
      </style>
      `;
      const bodyMarkup = useCardSurface
        ? `<ha-card class="${surfaceClass}">${shellBodyHtml}</ha-card>`
        : `<div class="frameless-wrapper">${shellBodyHtml}</div>`;
      renderWithPersistentStyle(this.shadowRoot, "mj-quick-launcher-root", styleMarkup, bodyMarkup);
      this._shellSignature = shellSignature;
      this._renderedTileSnapshots.clear();
      this._lastQuickScenesHtml = null;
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

    if (isEditMode) {
      const availableKinds = (Array.isArray(this._config.items) ? this._config.items : [])
        .map((entry) => (entry && typeof entry === "object" ? entry.kind : null))
        .filter(Boolean);
      const hiddenCount = availableKinds.filter((kind) => effectivePrefs.hiddenItems.has(kind)).length;
      const hasQuickScenesOption =
        Array.isArray(this._config.quick_scenes) && this._config.quick_scenes.length > 0;
      const toolbarHtml = renderEditToolbarHtml({
        scope: "home_right_now",
        language,
        style: isBentoActive ? "bento" : "compact",
        packingMode: effectivePrefs.packing,
        showQuickScenes: effectivePrefs.showQuickScenes,
        hasQuickScenesOption,
        showStandbyPreviews: getShowStandbyPreviews(),
        standbyCount: this._lastStandbyEligibleCount || 0,
        hiddenCount,
        allowCustomEntities: true,
        hasOverrides: effectivePrefs.hasDeviceOverrides,
        canUndo: canUndoEditSession(),
        isSyncedToUser: isPrefsSyncedToUser(),
      });
      syncFloatingEditDock({
        scope: "home_right_now",
        hostElement: this,
        toolbarHtml,
        callbacks: {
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
        },
      });
    } else if (wasEditMode) {
      hideFloatingEditDock("home_right_now");
    }

    const itemsContainer = this.shadowRoot.querySelector("[data-launcher-items]");
    let didPatchTilesInPlace = false;
    if (itemsContainer) {
      itemsContainer.className = containerClass;
      const existingChildren = Array.from(itemsContainer.children || []);
      const canPatchInPlace =
        !isEditMode &&
        !didEditModeChange &&
        !shouldAnimateFlip &&
        tileDescriptors.length > 0 &&
        existingChildren.length === tileDescriptors.length &&
        tileDescriptors.every(
          (desc, idx) =>
            desc.patchable &&
            existingChildren[idx]?.getAttribute?.("data-render-key") === desc.key
        );

      if (canPatchInPlace) {
        didPatchTilesInPlace = true;
        for (let idx = 0; idx < tileDescriptors.length; idx += 1) {
          const desc = tileDescriptors[idx];
          if (this._renderedTileSnapshots.get(desc.key) === desc.html) {
            continue;
          }
          const tileEl = existingChildren[idx];
          tileEl.className = desc.className;
          tileEl.setAttribute("data-item-index", String(desc.index));
          if (desc.bentoSize) {
            tileEl.setAttribute("data-bento-size", desc.bentoSize);
          }
          tileEl.setAttribute("aria-pressed", desc.ariaPressed);
          tileEl.setAttribute("style", desc.styleAttr);
          tileEl.innerHTML = `<ha-ripple></ha-ripple>${desc.innerHtml}`;
          this._bindInnerTileControls(tileEl);
          this._renderedTileSnapshots.set(desc.key, desc.html);
        }
      } else {
        this._renderedTileSnapshots.clear();
        if (isEditMode && items.length === 0) {
          itemsContainer.innerHTML = `<div class="mj-edit-empty-state" style="grid-column: 1 / -1;">${escapeHtml(translateEditor("empty.tiles", language))}</div>`;
        } else {
          itemsContainer.innerHTML = itemsHtml;
          for (const desc of tileDescriptors) {
            if (desc.patchable) {
              this._renderedTileSnapshots.set(desc.key, desc.html);
            }
          }
        }
        if (shouldAnimateFlip && preEditRects) {
          animateEditModeTransition(itemsContainer, ".launcher-tile", preEditRects, {
            isEnteringEdit: didEditModeChange && isEditMode,
            durationMs: didEditLayoutChange ? 260 : 320,
          });
        }
      }
    }

    const scenesContainer = this.shadowRoot.querySelector("[data-quick-scenes]");
    let didUpdateQuickScenes = false;
    if (scenesContainer) {
      scenesContainer.classList?.toggle("is-editing-muted", isEditMode);
      if (this._lastQuickScenesHtml !== quickScenesHtml) {
        this._lastQuickScenesHtml = quickScenesHtml;
        didUpdateQuickScenes = true;
        if (quickScenesHtml) {
          scenesContainer.innerHTML = quickScenesHtml;
          scenesContainer.hidden = false;
        } else {
          scenesContainer.innerHTML = "";
          scenesContainer.hidden = true;
        }
      }
      if (quickScenesHtml) {
        this._scenesOverflowCleanup = attachStripOverflowFade(scenesContainer);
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
          const current = readBentoPrefs();
          if (isCustomEntityKey(hideKey)) {
            const targetEntityId = extractCustomEntityId(hideKey);
            const nextCustom = normalizeCustomEntityList(current.right_now_custom_entities).filter(
              (rec) => rec.entity_id !== targetEntityId
            );
            const nextPrefs = { ...current, right_now_custom_entities: nextCustom };
            if (Array.isArray(current.right_now_order)) {
              nextPrefs.right_now_order = current.right_now_order.filter((k) => k !== hideKey);
            }
            if (current.right_now_tile_sizes?.[hideKey]) {
              const nextSizes = { ...current.right_now_tile_sizes };
              delete nextSizes[hideKey];
              nextPrefs.right_now_tile_sizes = nextSizes;
            }
            writeBentoPrefs(nextPrefs);
            return;
          }
          const nextHidden = new Set(effectivePrefs.hiddenItems);
          nextHidden.add(hideKey);
          writeBentoPrefs({ ...current, right_now_hidden: Array.from(nextHidden) });
        },
        onEditCustom: (editKey) => {
          const targetEntityId = extractCustomEntityId(editKey);
          if (!targetEntityId) return;
          const availableKinds = (Array.isArray(this._config.items) ? this._config.items : [])
            .map((entry) => (entry && typeof entry === "object" ? entry.kind : null))
            .filter(Boolean);
          openAddItemsDialog({
            mode: "right_now",
            hass: this._hass,
            language,
            yamlRightNow: this._config,
            availableKinds,
            editCustomEntityId: targetEntityId,
          });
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
          const allAvailableKinds = [
            ...(Array.isArray(this._config.items) ? this._config.items : [])
              .map((entry) => (entry && typeof entry === "object" ? entry.kind : null))
              .filter(Boolean),
            ...(effectivePrefs.customEntities || []).map((rec) =>
              buildCustomEntityKey(rec.entity_id)
            ),
          ];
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
      this._bindInteractionHandlers({
        bindTiles: !didPatchTilesInPlace,
        bindQuickScenes: didUpdateQuickScenes,
      });
    }

    if (
      !isEditMode &&
      !didEditModeChange &&
      !isSidebarLayout &&
      isPostOpenSettled &&
      didItemSetChange &&
      prevHeight > 0 &&
      this.isConnected &&
      !prefersReducedMotion()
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
