/**
 * Default configuration and recursive deep-merge utilities for the MJ Home dashboard strategy.
 * Contains zero hardcoded home-specific entity IDs so the strategy can be shared cleanly.
 */

export const STRATEGY_VERSION = "2.8.0";

export const DEFAULT_OPTIONS = {
  dashboard_path: null,
  title: null,
  language: null,
  navigation: {
    use_navbar: true,
    use_popups: true,
    page_transitions: true,
    show_media_player: true,
    media_require_area: false,
    desktop_position: "top",
    desktop_min_width: 1024,
    mobile_mode: "docked",
    mobile_show_labels: true,
  },
  home: {
    house_mode_entity: null,
    quick_scenes: [],
    quick_launcher: [],
    badges: {
      show_persons: true,
      show_weather: true,
      show_alarm: true,
      show_house_mode: true,
      show_rain: true,
      show_energy_price: false,
      show_indoor_climate: false,
      show_sun: false,
      show_lights: false,
      show_security: false,
      show_media: false,
      show_calendar: false,
      show_todo: false,
      show_vehicles: false,
      show_covers: false,
      show_heating: false,
      show_cameras: false,
      show_appliances: false,
      show_system: false,
      order: [],
      extra_badges: [],
      allow_ui_customize: true,
    },
    right_now: {
      style: "bento",
      packing: "smart",
      order: [],
      hidden_items: [],
      tile_sizes: {},
      show_quick_scenes: true,
      auto_discover_scenes: true,
      max_quick_scenes: 6,
      allow_ui_customize: true,
    },
    preheat_temp_threshold: 5,
    preheat_morning_start: "05:30",
    preheat_morning_end: "09:30",
    preheat_calendar_window_minutes: 90,
    vehicle_climate_min_zone_minutes: 10,
    ev_low_battery_threshold: 35,
    air_quality_pm25_threshold: 25,
    air_quality_co2_threshold: 1000,
    high_humidity_threshold: 72,
    show_attention_section: true,
  },
  more: {
    explore_style: "bento",
    explore_packing: "smart",
    explore_order: [],
    explore_hidden: [],
    explore_tile_sizes: {},
    extra_links: [],
  },
  lighting: {
    all_lights_entity: null,
    priority_labels: [],
  },
  integrations: {
    settings_visibility: "admin",
    dynamic_areas: "auto",
    dynamic_lighting: "auto",
    danish_energy_prices: "auto",
    dynamic_weather: "auto",
    logic_group_matrix: "auto",
    tesla_public_key: "auto",
  },
  weather: {
    entity: null,
    locations: [],
    outdoor_entities: [],
    outdoor_area_ids: [],
    home_alert_min_level: "yellow",
    show_radar: true,
    radar_entity: null,
    radar_url: null,
  },
  energy: {
    price_entity: null,
    price_level_entity: null,
    remaining_lowest_entity: null,
    today_lowest_entity: null,
    today_highest_entity: null,
    tomorrow_lowest_entity: null,
    tomorrow_highest_entity: null,
    cheapest_window_entity: null,
    in_cheapest_window_entity: null,
    threshold_entities: [],
    related_entities: [],
    chart_card: null,
  },
  vehicles: {
    label: "vehicle",
    map_persons: "me",
    items: [],
  },
  media: {
    tv_remotes: {},
  },
  todo: {
    shared_lists: [],
    list_owners: {},
    default_show_completed: false,
  },
  rooms: {
    floor_order: [],
    show_device_shortcut: true,
    include_scripts_in_scenes: false,
    scene_script_label: "scene",
  },
  security: {
    label: "security",
    ignore_label: "ignore_security",
    require_label: false,
    include_entities: [],
    exclude_entities: [],
    exclude_devices: [],
    exclude_labels: [],
    outdoor_floor_ids: [],
    outdoor_area_ids: [],
  },
  localization: {
    translate_common_terms: false,
    floors: {},
    areas: {},
    entities: {},
    devices: {},
    terms: {},
  },
  system: {
    admin_only: true,
    low_battery_threshold: 20,
    show_repairs: true,
    show_updates: true,
    show_unavailable: true,
    unavailable_min_minutes: 15,
    ignore_vehicle_unavailable: true,
    ignore_expected_unavailable: true,
    ignore_unavailable_label: "ignore_unavailable",
    unavailable_excluded_entities: [],
    unavailable_excluded_devices: [],
    unavailable_excluded_labels: [],
  },
  exclusions: {
    floors: [],
    areas: [],
    devices: [],
    entities: [],
    labels: [],
  },
};

/**
 * Recursively merges plain objects so partial nested overrides preserve sibling defaults.
 *
 * @param {Object} baseObject - Default configuration object.
 * @param {Object} overrideObject - User-provided override object.
 * @returns {Object} Deeply merged configuration object.
 */
export function deepMerge(baseObject, overrideObject) {
  const mergedResult = { ...baseObject };

  if (!overrideObject || typeof overrideObject !== "object" || Array.isArray(overrideObject)) {
    return mergedResult;
  }

  for (const [optionKey, overrideValue] of Object.entries(overrideObject)) {
    if (overrideValue === undefined) {
      continue;
    }

    const baseValue = mergedResult[optionKey];
    const areBothPlainObjects =
      baseValue !== null &&
      typeof baseValue === "object" &&
      !Array.isArray(baseValue) &&
      overrideValue !== null &&
      typeof overrideValue === "object" &&
      !Array.isArray(overrideValue);

    mergedResult[optionKey] = areBothPlainObjects
      ? deepMerge(baseValue, overrideValue)
      : overrideValue;
  }

  return mergedResult;
}

/**
 * Extracts and merges strategy configuration from either config.options or top-level config.
 *
 * @param {Object} strategyConfig - Raw strategy config passed by Home Assistant.
 * @returns {Object} Merged and normalized strategy options.
 */
export function resolveStrategyOptions(strategyConfig) {
  const rawOptions =
    strategyConfig && typeof strategyConfig.options === "object" && strategyConfig.options !== null
      ? strategyConfig.options
      : strategyConfig || {};

  const mergedOptions = deepMerge(DEFAULT_OPTIONS, rawOptions);

  // Normalize dashboard_path without leading/trailing slashes; auto-detect from URL when omitted.
  let detectedDashboardPath = "";
  if (!mergedOptions.dashboard_path && typeof window !== "undefined" && window.location?.pathname) {
    const firstSegment = window.location.pathname.split("/").filter(Boolean)[0] || "";
    if (firstSegment && !["config", "profile", "developer-tools", "auth"].includes(firstSegment)) {
      detectedDashboardPath = firstSegment;
    }
  }
  const rawDashboardPath = String(
    mergedOptions.dashboard_path || detectedDashboardPath || "lovelace"
  ).replace(/^\/+|\/+$/g, "");
  mergedOptions.dashboard_path = rawDashboardPath || "lovelace";

  return mergedOptions;
}
