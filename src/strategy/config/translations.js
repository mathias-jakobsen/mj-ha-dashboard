/**
 * Multilingual translation dictionary (English primary fallback + full Danish) for MJ Home strategy.
 * Strict Sentence case everywhere, zero emojis.
 */

export const TRANSLATIONS = {
  en: {
    // Top-level views
    "views.home": "Home",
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
    "views.integrations_settings": "Integrations & settings",
    "views.devices": "Devices",
    "views.batteries": "Batteries",
    "views.updates": "Updates",
    "views.unavailable": "Unavailable",

    // Home view sections & labels
    "sections.electricity_prices": "Electricity prices",
    "sections.right_now": "Right now",
    "sections.active_lights": "Active lights",
    "sections.playing_now": "Playing now",
    "sections.home_overview": "Overview",
    "sections.quick_scenes": "Quick scenes",
    "sections.house_mode": "House mode",
    "sections.blinds": "Blinds",
    "sections.cameras": "Cameras",
    "sections.preheat_vehicles": "Preheat vehicle",
    "lights.unassigned": "Other lights",
    "lights.scenes": "Scenes",
    "lights.dynamic_lighting": "Dynamic Lighting",
    "lights.zones": "Zones",
    "lights.all_off": "All lights are off",
    "lights.no_lights": "No lights found",

    // Energy labels
    "energy.current_price": "Current price",
    "energy.cheapest_window": "Cheapest window",
    "energy.cheapest_window_now": "Cheapest window now",
    "energy.lowest_remaining_today": "Lowest remaining today",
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

    // Rooms & devices
    "rooms.other_areas": "Other areas",
    "rooms.no_areas": "No areas configured in Home Assistant",
    "rooms.lights": "Lights",
    "rooms.climate_and_comfort": "Climate & comfort",
    "rooms.media": "Media",
    "rooms.overview": "Overview",
    "rooms.switches_and_controls": "Controls",
    "rooms.devices_in_area": "Devices in {area}",
    "rooms.no_entities": "No visible entities in this area",
    "rooms.no_devices": "No devices assigned to this area",
    "rooms.turn_off_area_lights": "All off",
    "rooms.keep_lights_on": "Keep lights on",
    "rooms.area_settings": "Area settings",

    // Vehicles
    "vehicles.charging_control": "Charging control",
    "vehicles.climate_and_comfort": "Climate & comfort",
    "vehicles.security_and_access": "Security & access",
    "vehicles.remote_controls": "Remote controls",
    "vehicles.no_vehicles": "No vehicles configured or labeled",

    // Secondary views
    "climate.thermostats": "Thermostats",
    "climate.no_devices": "No climate devices found",
    "media.tv": "TV",
    "media.other_players": "TV & other players",
    "media.other_non_tv_players": "Other players",
    "media.unassigned": "Other media players",
    "media.no_players": "No media players found",
    "security.doors_and_safety": "Doors, locks & safety",
    "security.indoor_activity": "Indoor activity",
    "security.outdoor_activity": "Outdoor activity",
    "security.no_devices": "No security devices found",
    "security.siren": "Siren",
    "confirm.siren": "Trigger {name}?",
    "confirm.open_all_blinds": "Open all blinds?",
    "confirm.close_all_blinds": "Close all blinds?",
    "confirm.preheat_vehicle": "Start preheating {name}?",
    "confirm.reset_inherited": "Reset all settings for {name} to inherited defaults?",
    "confirm.reset_overrides": "Reset manual lighting overrides for {name}?",
    "calendar.schedule": "Schedule",
    "calendar.todo_lists": "To-do lists",
    "calendar.no_calendars": "No calendars or to-do lists found",

    // System & maintenance
    "system.attention_needed": "Needs attention",
    "system.quick_access": "Maintenance & tools",
    "system.devices_count": "{count} devices",
    "system.low_batteries_count": "{count} low",
    "system.all_good": "All clear",
    "system.open_settings": "Settings",
    "system.ha_admin": "Home Assistant",
    "more.integrations_settings": "Integrations",
    "more.integrations_settings_subtitle": "Enable or opt out of detected integrations",
    "integrations.dynamic_areas": "Dynamic Areas",
    "integrations.dynamic_lighting": "Dynamic Lighting",
    "integrations.energy_prices": "Energy prices",
    "integrations.active_integrations": "Active dashboard integrations",
    "integrations.house_defaults": "House defaults",
    "integrations.zone": "Zone",
    "integrations.area": "Area",
    "integrations.zones": "Zones",
    "integrations.areas": "Areas",
    "integrations.open_in_ha": "Open in HA",
    "integrations.open_device": "Open device in Home Assistant",
    "integrations.reset_inherited": "Reset to inherited defaults",
    "integrations.reset_overrides": "Reset manual overrides",
    "integrations.section_controls": "Controls",
    "integrations.section_presence": "Presence & turn-off",
    "integrations.section_darkness": "Darkness & illuminance",
    "integrations.section_schedule": "Sleep & schedule",
    "integrations.section_curve_bounds": "Curve & limits",
    "integrations.section_times": "Schedule times",
    "integrations.section_sleep": "Sleep lighting",
    "integrations.section_transitions": "Transitions",
    "integrations.tab_controls": "Controls",
    "integrations.tab_darkness_schedule": "Darkness & schedule",
    "integrations.tab_circadian": "Circadian",
    "integrations.tab_sleep_transitions": "Sleep & transitions",
    "integrations.tab_dynamic_scenes": "Dynamic scenes",
    "integrations.dl_enabled": "Dynamic lighting",
    "integrations.dl_sleep": "Sleep mode",
    "integrations.dl_adapt_brightness": "Adapt brightness",
    "integrations.dl_adapt_color": "Adapt color",
    "integrations.scene_enabled": "Auto animate",
    "integrations.scene_stop": "Stop",
    "integrations.admin_only": "Integration settings are restricted to Home Assistant administrators.",
    "integrations.none_detected": "No supported custom integrations detected in Home Assistant.",

    // Actions & More
    "actions.turn_off_all": "All off",
    "actions.pause_all": "Pause",
    "actions.open_all": "Open all",
    "actions.close_all": "Close all",
    "more.lights_summary": "{count} lights",
    "more.climate_summary": "{count} climate controls",
    "more.security_summary": "{count} cameras & sensors",
    "more.sensors_summary": "{count} sensors",
    "more.calendar_summary": "Schedule & to-do",
    "more.weather_summary": "Forecast, sun & moon",
    "more.automations_summary": "{count} automations",
    "more.sections_title": "Explore",
    "more.customize_nav": "Customize navigation",
    "more.customize_nav_subtitle": "Pin and reorder navigation tabs",
    "actions.edit": "Edit",
  },
  da: {
    // Top-level views
    "views.home": "Hjem",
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
    "views.integrations_settings": "Integrationer & indstillinger",
    "views.devices": "Enheder",
    "views.batteries": "Batterier",
    "views.updates": "Opdateringer",
    "views.unavailable": "Utilgængelige",

    // Home view sections & labels
    "sections.electricity_prices": "Elpriser",
    "sections.right_now": "Lige nu",
    "sections.active_lights": "Tændte lys",
    "sections.playing_now": "Spiller nu",
    "sections.home_overview": "Overblik",
    "sections.quick_scenes": "Hurtige scener",
    "sections.house_mode": "Hustilstand",
    "sections.blinds": "Gardiner",
    "sections.cameras": "Kameraer",
    "sections.preheat_vehicles": "Forvarm bil",
    "lights.unassigned": "Øvrige lys",
    "lights.scenes": "Scener",
    "lights.dynamic_lighting": "Dynamic Lighting",
    "lights.zones": "Zoner",
    "lights.all_off": "Alt lys er slukket",
    "lights.no_lights": "Ingen lys fundet",

    // Energy labels
    "energy.current_price": "Aktuel pris",
    "energy.cheapest_window": "Billigste vindue",
    "energy.cheapest_window_now": "Billigste vindue nu",
    "energy.lowest_remaining_today": "Laveste tilbage i dag",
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

    // Rooms & devices
    "rooms.other_areas": "Øvrige områder",
    "rooms.no_areas": "Ingen områder konfigureret i Home Assistant",
    "rooms.lights": "Lys",
    "rooms.climate_and_comfort": "Klima & komfort",
    "rooms.media": "Medier",
    "rooms.overview": "Overblik",
    "rooms.switches_and_controls": "Styring",
    "rooms.devices_in_area": "Enheder i {area}",
    "rooms.no_entities": "Ingen synlige entiteter i dette område",
    "rooms.no_devices": "Ingen enheder tilknyttet dette område",
    "rooms.turn_off_area_lights": "Sluk alt",
    "rooms.keep_lights_on": "Hold lys tændt",
    "rooms.area_settings": "Områdeindstillinger",

    // Vehicles
    "vehicles.charging_control": "Opladning",
    "vehicles.climate_and_comfort": "Klima & komfort",
    "vehicles.security_and_access": "Sikkerhed & adgang",
    "vehicles.remote_controls": "Fjernstyring",
    "vehicles.no_vehicles": "Ingen biler konfigureret eller mærket",

    // Secondary views
    "climate.thermostats": "Termostater",
    "climate.no_devices": "Ingen klimaenheder fundet",
    "media.tv": "TV",
    "media.other_players": "TV & øvrige afspillere",
    "media.other_non_tv_players": "Øvrige afspillere",
    "media.unassigned": "Øvrige medieafspillere",
    "media.no_players": "Ingen medieafspillere fundet",
    "security.doors_and_safety": "Døre, låse & sikkerhed",
    "security.indoor_activity": "Indendørs aktivitet",
    "security.outdoor_activity": "Udendørs aktivitet",
    "security.no_devices": "Ingen sikkerhedsenheder fundet",
    "security.siren": "Sirene",
    "confirm.siren": "Udløs {name}?",
    "confirm.open_all_blinds": "Åbn alle gardiner?",
    "confirm.close_all_blinds": "Luk alle gardiner?",
    "confirm.preheat_vehicle": "Start forvarmning af {name}?",
    "confirm.reset_inherited": "Nulstil alle indstillinger for {name} til arvede standarder?",
    "confirm.reset_overrides": "Nulstil manuelle lysoverstyringer for {name}?",
    "calendar.schedule": "Kalender",
    "calendar.todo_lists": "Opgavelister",
    "calendar.no_calendars": "Ingen kalendere eller opgavelister fundet",

    // System & maintenance
    "system.attention_needed": "Kræver opmærksomhed",
    "system.quick_access": "Vedligeholdelse & værktøjer",
    "system.devices_count": "{count} enheder",
    "system.low_batteries_count": "{count} lave",
    "system.all_good": "Alt i orden",
    "system.open_settings": "Indstillinger",
    "system.ha_admin": "Home Assistant",
    "more.integrations_settings": "Integrationer",
    "more.integrations_settings_subtitle": "Aktivér eller fravælg fundne integrationer",
    "integrations.dynamic_areas": "Dynamic Areas",
    "integrations.dynamic_lighting": "Dynamic Lighting",
    "integrations.energy_prices": "Elpriser",
    "integrations.active_integrations": "Aktive dashboard-integrationer",
    "integrations.house_defaults": "Husets standarder",
    "integrations.zone": "Zone",
    "integrations.area": "Område",
    "integrations.zones": "Zoner",
    "integrations.areas": "Områder",
    "integrations.open_in_ha": "Åbn i HA",
    "integrations.open_device": "Åbn enhed i Home Assistant",
    "integrations.reset_inherited": "Nulstil til arvede standarder",
    "integrations.reset_overrides": "Nulstil manuelle overstyringer",
    "integrations.section_controls": "Styring",
    "integrations.section_presence": "Tilstedeværelse & slukning",
    "integrations.section_darkness": "Mørke & lysniveau",
    "integrations.section_schedule": "Nattilstand & tidsplan",
    "integrations.section_curve_bounds": "Kurve & grænser",
    "integrations.section_times": "Tidsplan",
    "integrations.section_sleep": "Søvnlys",
    "integrations.section_transitions": "Overgange",
    "integrations.tab_controls": "Styring",
    "integrations.tab_darkness_schedule": "Mørke & tidsplan",
    "integrations.tab_circadian": "Døgnrytme",
    "integrations.tab_sleep_transitions": "Søvn & overgange",
    "integrations.tab_dynamic_scenes": "Dynamiske scener",
    "integrations.dl_enabled": "Dynamic Lighting",
    "integrations.dl_sleep": "Nattilstand",
    "integrations.dl_adapt_brightness": "Tilpas lysstyrke",
    "integrations.dl_adapt_color": "Tilpas farve",
    "integrations.scene_enabled": "Auto-animér",
    "integrations.scene_stop": "Stop",
    "integrations.admin_only": "Integrationsindstillinger er begrænset til Home Assistant-administratorer.",
    "integrations.none_detected": "Ingen understøttede custom integrationer fundet i Home Assistant.",

    // Actions & More
    "actions.turn_off_all": "Sluk alt",
    "actions.pause_all": "Pause",
    "actions.open_all": "Åbn alle",
    "actions.close_all": "Luk alle",
    "more.lights_summary": "{count} lys",
    "more.climate_summary": "{count} klimaenheder",
    "more.security_summary": "{count} kameraer & sensorer",
    "more.sensors_summary": "{count} sensorer",
    "more.calendar_summary": "Kalender & opgaver",
    "more.weather_summary": "Prognose, sol & måne",
    "more.automations_summary": "{count} automatiseringer",
    "more.sections_title": "Udforsk",
    "more.customize_nav": "Tilpas menu",
    "more.customize_nav_subtitle": "Fastgør og sortér menufaner",
    "actions.edit": "Redigér",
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
