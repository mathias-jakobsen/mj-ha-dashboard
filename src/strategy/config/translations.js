/**
 * Multilingual translation dictionary (English primary fallback + full Danish) for MJ Home strategy.
 * Strict Sentence case everywhere, zero emojis.
 */

export const TRANSLATIONS = {
  en: {
    // Strategy metadata & top-level views
    "strategy.name": "MJ Home dashboard",
    "strategy.description": "Minimalist, registry-driven dynamic dashboard with responsive navigation and popups.",
    "views.home": "Home",
    "views.rooms": "Rooms",
    "views.energy": "Energy",
    "views.vehicles": "Vehicles",
    "views.more": "More",
    "views.climate": "Climate",
    "views.lights": "Lights",
    "views.media": "Media",
    "views.security": "Security",
    "views.sensors": "Sensors",
    "views.calendar": "Calendar",
    "views.weather": "Weather",
    "views.automations": "Automations",
    "views.system": "System",
    "views.devices": "Devices",
    "views.batteries": "Batteries",
    "views.updates": "Updates",
    "views.unavailable": "Unavailable",
    "views.repairs": "Repairs",

    // Home view sections & labels
    "sections.electricity_prices": "Electricity prices",
    "sections.active_now": "Active now",
    "sections.right_now": "Right now",
    "sections.active_lights": "Active lights",
    "sections.playing_now": "Playing now",
    "sections.home_overview": "Overview",
    "sections.attention": "Attention",
    "sections.floors": "Floors",
    "sections.quick_scenes": "Quick scenes",
    "sections.quick_launcher": "Quick actions",
    "sections.house_mode": "House mode",
    "sections.blinds": "Blinds",
    "sections.cameras": "Cameras",
    "sections.preheat_vehicles": "Preheat vehicle",
    "home.indoor_climate": "Indoor climate",
    "home.security_overview": "Security & cameras",
    "home.calendar_overview": "Calendar",
    "home.media_overview": "Media",
    "lights.manage_active": "All lights",
    "lights.unassigned": "Other lights",
    "lights.scenes": "Scenes",
    "lights.all_off": "All lights are off",
    "lights.no_lights": "No lights found",

    // Energy labels
    "energy.current_price": "Current price",
    "energy.cheapest_window": "Cheapest window",
    "energy.cheapest_window_now": "Cheapest window now",
    "energy.lowest_remaining_today": "Lowest remaining today",
    "energy.lowest_remaining_short": "Lowest left",
    "energy.lowest_today": "Lowest today",
    "energy.highest_today": "Highest today",
    "energy.lowest_tomorrow": "Lowest tomorrow",
    "energy.highest_tomorrow": "Highest tomorrow",
    "energy.daily_highlights": "Daily highlights",
    "energy.price_thresholds": "Price thresholds",
    "energy.threshold_low": "Low threshold",
    "energy.threshold_medium": "Medium threshold",
    "energy.threshold_high": "High threshold",
    "energy.managed_devices": "Related devices",
    "energy.power_and_energy": "Power & energy",
    "energy.open_full_view": "Full view",
    "energy.high_price_alert": "High electricity price",
    "energy.cheap_now_title": "Cheap electricity now",
    "energy.cheap_now_subtitle": "Good time for appliances or charging",

    // Rooms & devices
    "rooms.other_areas": "Other areas",
    "rooms.no_areas": "No areas configured in Home Assistant",
    "rooms.lights": "Lights",
    "rooms.climate_and_comfort": "Climate & comfort",
    "rooms.media": "Media",
    "rooms.cameras_and_sensors": "Cameras & environment",
    "rooms.environment": "Environment",
    "rooms.overview": "Overview",
    "rooms.switches_and_controls": "Controls",
    "rooms.devices": "Devices",
    "rooms.open_devices": "View all devices",
    "rooms.devices_in_area": "Devices in {area}",
    "rooms.no_entities": "No visible entities in this area",
    "rooms.no_devices": "No devices assigned to this area",
    "rooms.turn_off_area_lights": "All off",

    // Vehicles
    "vehicles.fleet_map": "Fleet map",
    "vehicles.battery_and_range": "Battery & range",
    "vehicles.charging_control": "Charging control",
    "vehicles.climate_and_comfort": "Climate & comfort",
    "vehicles.security_and_access": "Security & access",
    "vehicles.remote_and_tracking": "Remote & tracking",
    "vehicles.remote_controls": "Remote controls",
    "vehicles.location_and_tracking": "Location & tracking",
    "vehicles.no_vehicles": "No vehicles configured or labeled",
    "vehicles.charging_now": "Charging",

    // Secondary views
    "climate.thermostats": "Thermostats",
    "climate.blinds_and_covers": "Blinds & covers",
    "climate.air_quality_and_fans": "Air quality & fans",
    "climate.no_devices": "No climate devices found",
    "media.by_area": "Media players",
    "media.music_center": "Music",
    "media.tv": "TV",
    "media.other_players": "TV & other players",
    "media.other_non_tv_players": "Other players",
    "media.unassigned": "Other media players",
    "media.no_players": "No media players found",
    "security.cameras": "Cameras",
    "security.overview": "Security overview",
    "security.locks": "Locks",
    "security.doors_and_windows": "Doors & windows",
    "security.doors_and_safety": "Doors, locks & safety",
    "security.safety_and_motion": "Safety & motion",
    "security.indoor_activity": "Indoor activity",
    "security.outdoor_activity": "Outdoor activity",
    "security.all_sensors": "All sensors",
    "security.all_secured": "All doors, locks & safety sensors are clear",
    "security.all_quiet": "No active motion or presence right now",
    "security.no_devices": "No security devices found",
    "security.siren": "Siren",
    "confirm.siren": "Trigger {name}?",
    "confirm.open_all_blinds": "Open all blinds?",
    "confirm.close_all_blinds": "Close all blinds?",
    "confirm.preheat_vehicle": "Start preheating {name}?",
    "calendar.schedule": "Schedule",
    "calendar.todo_lists": "To-do lists",
    "calendar.no_calendars": "No calendars or to-do lists found",

    // System & maintenance
    "system.overview": "System overview",
    "system.health": "System health",
    "system.attention_needed": "Needs attention",
    "system.all_healthy": "All systems healthy",
    "system.quick_access": "Maintenance & tools",
    "system.devices_count": "{count} devices",
    "system.low_batteries_count": "{count} low",
    "system.updates_count": "{count} pending",
    "system.unavailable_count": "{count} unavailable",
    "system.short_batteries": "{count} low batteries",
    "system.short_updates": "{count} updates",
    "system.short_unavailable": "{count} unavailable",
    "system.repairs_count": "{count} issues",
    "system.all_good": "All clear",
    "system.no_low_batteries": "All batteries are healthy",
    "system.no_updates": "Everything is up to date",
    "system.no_unavailable": "All entities are available",
    "system.no_repairs": "No active repair issues",
    "system.unassigned_devices": "Unassigned devices",
    "system.open_settings": "Settings",
    "system.ha_admin": "Home Assistant",
    "system.backup_title": "Backup",
    "system.backup_ok": "Healthy",
    "system.backup_attention": "Check backup",

    // Actions & badges
    "actions.turn_off_all": "All off",
    "actions.pause_all": "Pause",
    "actions.open_all": "Open all",
    "actions.close_all": "Close all",
    "actions.open_devices": "Devices",
    "badges.lights_on": "Lights on",
    "badges.media_playing": "Playing",
    "badges.system_attention": "System",
    "more.lights_summary": "{count} lights",
    "more.climate_summary": "{count} climate controls",
    "more.security_summary": "{count} cameras & sensors",
    "more.sensors_summary": "{count} sensors",
    "more.calendar_summary": "Schedule & to-do",
    "more.weather_summary": "Forecast, sun & moon",
    "more.automations_summary": "{count} automations",
    "more.sections_title": "Explore",
    "more.customize_nav": "Customize navigation",
    "more.customize_nav_subtitle": "Choose shortcuts for this device",
  },
  da: {
    // Strategy metadata & top-level views
    "strategy.name": "MJ Home dashboard",
    "strategy.description": "Minimalistisk, registerdrevet dynamisk dashboard med responsiv navigation og popups.",
    "views.home": "Hjem",
    "views.rooms": "Rum",
    "views.energy": "Energi",
    "views.vehicles": "Biler",
    "views.more": "Mere",
    "views.climate": "Klima",
    "views.lights": "Lys",
    "views.media": "Medier",
    "views.security": "Sikkerhed",
    "views.sensors": "Sensorer",
    "views.calendar": "Kalender",
    "views.weather": "Vejr",
    "views.automations": "Automatiseringer",
    "views.system": "System",
    "views.devices": "Enheder",
    "views.batteries": "Batterier",
    "views.updates": "Opdateringer",
    "views.unavailable": "Utilgængelige",
    "views.repairs": "Reparationer",

    // Home view sections & labels
    "sections.electricity_prices": "Elpriser",
    "sections.active_now": "Aktivt lige nu",
    "sections.right_now": "Lige nu",
    "sections.active_lights": "Tændte lys",
    "sections.playing_now": "Spiller nu",
    "sections.home_overview": "Overblik",
    "sections.attention": "Opmærksomhed",
    "sections.floors": "Etager",
    "sections.quick_scenes": "Hurtige scener",
    "sections.quick_launcher": "Hurtighandlinger",
    "sections.house_mode": "Hustilstand",
    "sections.blinds": "Gardiner",
    "sections.cameras": "Kameraer",
    "sections.preheat_vehicles": "Forvarm bil",
    "home.indoor_climate": "Indeklima",
    "home.security_overview": "Sikkerhed & kameraer",
    "home.calendar_overview": "Kalender",
    "home.media_overview": "Medier",
    "lights.manage_active": "Alle lys",
    "lights.unassigned": "Øvrige lys",
    "lights.scenes": "Scener",
    "lights.all_off": "Alt lys er slukket",
    "lights.no_lights": "Ingen lys fundet",

    // Energy labels
    "energy.current_price": "Aktuel pris",
    "energy.cheapest_window": "Billigste vindue",
    "energy.cheapest_window_now": "Billigste vindue nu",
    "energy.lowest_remaining_today": "Laveste tilbage i dag",
    "energy.lowest_remaining_short": "Billigst",
    "energy.lowest_today": "Laveste i dag",
    "energy.highest_today": "Højeste i dag",
    "energy.lowest_tomorrow": "Laveste i morgen",
    "energy.highest_tomorrow": "Højeste i morgen",
    "energy.daily_highlights": "Dagens højdepunkter",
    "energy.price_thresholds": "Prisgrænser",
    "energy.threshold_low": "Lav grænse",
    "energy.threshold_medium": "Mellem grænse",
    "energy.threshold_high": "Høj grænse",
    "energy.managed_devices": "Tilknyttede enheder",
    "energy.power_and_energy": "Strøm & energi",
    "energy.open_full_view": "Fuld oversigt",
    "energy.high_price_alert": "Høj elpris",
    "energy.cheap_now_title": "Billig strøm lige nu",
    "energy.cheap_now_subtitle": "Godt tidspunkt til vask eller opladning",

    // Rooms & devices
    "rooms.other_areas": "Øvrige områder",
    "rooms.no_areas": "Ingen områder konfigureret i Home Assistant",
    "rooms.lights": "Lys",
    "rooms.climate_and_comfort": "Klima & komfort",
    "rooms.media": "Medier",
    "rooms.cameras_and_sensors": "Kameraer & miljø",
    "rooms.environment": "Miljø",
    "rooms.overview": "Overblik",
    "rooms.switches_and_controls": "Styring",
    "rooms.devices": "Enheder",
    "rooms.open_devices": "Vis alle enheder",
    "rooms.devices_in_area": "Enheder i {area}",
    "rooms.no_entities": "Ingen synlige entiteter i dette område",
    "rooms.no_devices": "Ingen enheder tilknyttet dette område",
    "rooms.turn_off_area_lights": "Sluk alt",

    // Vehicles
    "vehicles.fleet_map": "Kort over biler",
    "vehicles.battery_and_range": "Batteri & rækkevidde",
    "vehicles.charging_control": "Opladning",
    "vehicles.climate_and_comfort": "Klima & komfort",
    "vehicles.security_and_access": "Sikkerhed & adgang",
    "vehicles.remote_and_tracking": "Fjernstyring & sporing",
    "vehicles.remote_controls": "Fjernstyring",
    "vehicles.location_and_tracking": "Placering & sporing",
    "vehicles.no_vehicles": "Ingen biler konfigureret eller mærket",
    "vehicles.charging_now": "Lader",

    // Secondary views
    "climate.thermostats": "Termostater",
    "climate.blinds_and_covers": "Gardiner & afskærmning",
    "climate.air_quality_and_fans": "Luftkvalitet & blæsere",
    "climate.no_devices": "Ingen klimaenheder fundet",
    "media.by_area": "Medieafspillere",
    "media.music_center": "Musik",
    "media.tv": "TV",
    "media.other_players": "TV & øvrige afspillere",
    "media.other_non_tv_players": "Øvrige afspillere",
    "media.unassigned": "Øvrige medieafspillere",
    "media.no_players": "Ingen medieafspillere fundet",
    "security.cameras": "Kameraer",
    "security.overview": "Sikkerhedsoverblik",
    "security.locks": "Låse",
    "security.doors_and_windows": "Døre & vinduer",
    "security.doors_and_safety": "Døre, låse & sikkerhed",
    "security.safety_and_motion": "Sikkerhed & bevægelse",
    "security.indoor_activity": "Indendørs aktivitet",
    "security.all_secured": "Alle døre, låse og sikkerhedssensorer er sikrede",
    "security.outdoor_activity": "Udendørs aktivitet",
    "security.all_sensors": "Alle sensorer",
    "security.all_quiet": "Ingen aktiv bevægelse eller tilstedeværelse lige nu",
    "security.no_devices": "Ingen sikkerhedsenheder fundet",
    "security.siren": "Sirene",
    "confirm.siren": "Udløs {name}?",
    "confirm.open_all_blinds": "Åbn alle gardiner?",
    "confirm.close_all_blinds": "Luk alle gardiner?",
    "confirm.preheat_vehicle": "Start forvarmning af {name}?",
    "calendar.schedule": "Kalender",
    "calendar.todo_lists": "Opgavelister",
    "calendar.no_calendars": "Ingen kalendere eller opgavelister fundet",

    // System & maintenance
    "system.overview": "Systemoversigt",
    "system.health": "Systemstatus",
    "system.attention_needed": "Kræver opmærksomhed",
    "system.all_healthy": "Alt kører som det skal",
    "system.quick_access": "Vedligeholdelse & værktøjer",
    "system.devices_count": "{count} enheder",
    "system.low_batteries_count": "{count} lave",
    "system.updates_count": "{count} tilgængelige",
    "system.unavailable_count": "{count} utilgængelige",
    "system.short_batteries": "{count} lave batterier",
    "system.short_updates": "{count} opdateringer",
    "system.short_unavailable": "{count} utilgængelige",
    "system.repairs_count": "{count} problemer",
    "system.all_good": "Alt i orden",
    "system.no_low_batteries": "Alle batterier har det godt",
    "system.no_updates": "Alt er opdateret",
    "system.no_unavailable": "Alle entiteter er tilgængelige",
    "system.no_repairs": "Ingen aktive reparationsproblemer",
    "system.unassigned_devices": "Enheder uden område",
    "system.open_settings": "Indstillinger",
    "system.ha_admin": "Home Assistant",
    "system.backup_title": "Backup",
    "system.backup_ok": "I orden",
    "system.backup_attention": "Tjek backup",

    // Actions & badges
    "actions.turn_off_all": "Sluk alt",
    "actions.pause_all": "Pause",
    "actions.open_all": "Åbn alle",
    "actions.close_all": "Luk alle",
    "actions.open_devices": "Enheder",
    "badges.lights_on": "Tændte lys",
    "badges.media_playing": "Afspiller",
    "badges.system_attention": "System",
    "more.lights_summary": "{count} lys",
    "more.climate_summary": "{count} klimaenheder",
    "more.security_summary": "{count} kameraer & sensorer",
    "more.sensors_summary": "{count} sensorer",
    "more.calendar_summary": "Kalender & opgaver",
    "more.weather_summary": "Prognose, sol & måne",
    "more.automations_summary": "{count} automatiseringer",
    "more.sections_title": "Udforsk",
    "more.customize_nav": "Tilpas menu",
    "more.customize_nav_subtitle": "Vælg genveje til denne enhed",
  },
};

/**
 * Resolves the target 2-letter language code using explicit override -> HA user profile -> en.
 *
 * @param {Object} options - Merged strategy options.
 * @param {Object} hass - Home Assistant state object.
 * @returns {string} Two-letter language code ("en" or "da").
 */
export function resolveLanguage(options, hass) {
  const rawLanguage =
    options?.language ||
    options?.display_language ||
    hass?.locale?.language ||
    hass?.language ||
    "en";

  return String(rawLanguage).split("-")[0].toLowerCase();
}

/**
 * Resolves a localized string with fallback chain (active -> en -> da -> key) and interpolation.
 *
 * @param {string} translationKey - Dotted snake_case translation key.
 * @param {string} [language="en"] - Active language code.
 * @param {Object} [parameters={}] - Optional placeholder replacements like { count: 3 }.
 * @returns {string} Localized Sentence case text.
 */
export function t(translationKey, language = "en", parameters = {}) {
  const activeDictionary = TRANSLATIONS[language] || TRANSLATIONS.en || {};
  let resolvedText =
    activeDictionary[translationKey] ??
    TRANSLATIONS.en?.[translationKey] ??
    TRANSLATIONS.da?.[translationKey] ??
    translationKey;

  for (const [parameterKey, parameterValue] of Object.entries(parameters)) {
    resolvedText = resolvedText.replace(
      new RegExp(`\\{${parameterKey}\\}`, "g"),
      () => String(parameterValue)
    );
  }

  return resolvedText;
}
