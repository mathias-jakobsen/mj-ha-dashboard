/**
 * Unified "More" hub view combining Explore navigation + streamlined System & tools:
 * - Left column (column_span: 1): Explore tile grid (Lights, Climate, Security, Sensors,
 *   Calendar, Automations, Weather, optional `options.more.extra_links`, plus reactive
 *   tiles for any top-level navbar routes hidden via Customize navigation).
 * - Right column (column_span: 1):
 *   1. Conditional live "Needs attention" card (auto-hidden when all systems are healthy).
 *   2. Compact, quiet "System status" pill strip (Updates popup, Unavailable popup, Backup,
 *      Repairs) — stays a single calm 36px line when healthy and lights up with semantic
 *      status dots only when action is needed.
 *   3. Streamlined Maintenance & tools tiles: Devices (dedicated view), Batteries (dedicated
 *      view), Customize navigation, and Home Assistant settings.
 */

import { resolveLanguage, t } from "../config/translations.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard } from "../builders/navbar.js";
import {
  buildDashboardIntegrationsPopup,
  buildOverlayFooterSection,
  buildSystemUnavailablePopup,
  buildSystemUpdatesPopup,
} from "../builders/popups.js";
import {
  getAllActiveDevices,
  getEntitiesByDomain,
  getHouseLightEntities,
  getHouseMediaEntities,
  getHouseSecurityCollections,
  getSystemMaintenanceCollections,
  hasEnergyView,
  resolveMasterLightEntity,
  resolveWeatherEntity,
} from "../helpers/registries.js";
import { discoverEnergyPriceSetup } from "../helpers/energy.js";
import {
  canViewIntegrationSettings,
  discoverEcosystemIntegrations,
} from "../helpers/integrations.js";
import {
  buildSystemHealthFilterConfig,
  canViewSystemAdmin,
  isHassAdminUser,
} from "../helpers/system_health.js";
import { discoverVehicles } from "../helpers/vehicles.js";

function buildMoreTile(title, subtitle, icon, color, navigationPath, columns = 6, badgeOptions = {}) {
  const tileConfig = {
    type: "custom:mj-nav-tile-card",
    title,
    subtitle,
    icon,
    color,
    navigation_path: navigationPath,
    grid_options: { columns },
  };
  if (badgeOptions.showBadge) tileConfig.show_badge = true;
  if (badgeOptions.badgeColor) tileConfig.badge_color = badgeOptions.badgeColor;
  if (badgeOptions.badgeCount > 0) tileConfig.badge_count = badgeOptions.badgeCount;
  if (badgeOptions.liveMetric) tileConfig.live_metric = badgeOptions.liveMetric;
  if (badgeOptions.liveConfig) Object.assign(tileConfig, badgeOptions.liveConfig);
  return tileConfig;
}

function resolveOptionalLocalizedText(value, language) {
  if (!value) {
    return "";
  }
  if (typeof value === "string") {
    return value.trim();
  }
  if (typeof value === "object") {
    return String(value[language] || value.en || value.da || "").trim();
  }
  return "";
}

export function generateMoreView(options, hass) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const filterOptions = { excludedVehicleEntitySet: vehicleEntityIdSet };

  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;

  const houseLightEntities = getHouseLightEntities(hass, options, vehicleEntityIdSet);
  const lightsCount = houseLightEntities.length;

  const houseClimateEntities = getEntitiesByDomain(hass, "climate", options, filterOptions);
  const climateCount =
    houseClimateEntities.length +
    getEntitiesByDomain(hass, "cover", options, filterOptions).length +
    getEntitiesByDomain(hass, "fan", options, filterOptions).length +
    getEntitiesByDomain(hass, "humidifier", options, filterOptions).length +
    getEntitiesByDomain(hass, "water_heater", options, filterOptions).length;

  const securityCollections = getHouseSecurityCollections(hass, options, vehicleEntityIdSet);
  const houseLockEntities = securityCollections.locks;
  const houseCameraEntities = getEntitiesByDomain(hass, "camera", options, filterOptions);
  const houseAlarmEntities = securityCollections.alarms;
  const houseAlertEntities = securityCollections.alerts;
  const houseDoorWindowEntities = securityCollections.doorsWindows;
  const securityCount =
    houseCameraEntities.length +
    houseLockEntities.length +
    getEntitiesByDomain(hass, "valve", options, filterOptions).length +
    houseDoorWindowEntities.length +
    houseAlertEntities.length +
    securityCollections.extraEntities.length;

  const houseCalendarEntities = getEntitiesByDomain(hass, "calendar", options, filterOptions);
  const houseTodoEntities = getEntitiesByDomain(hass, "todo", options, filterOptions);
  const houseSensorEntities = getEntitiesByDomain(hass, "sensor", options, filterOptions);
  const houseHumidityEntities = houseSensorEntities.filter(
    (id) => String(hass.states?.[id]?.attributes?.device_class || "").toLowerCase() === "humidity"
  );
  const houseAutomationEntities = getEntitiesByDomain(hass, "automation", options);
  const houseMediaEntities = getHouseMediaEntities(hass, options, vehicleEntityIdSet);
  const energySetup = discoverEnergyPriceSetup(hass, options);
  const sensorsCount = houseSensorEntities.length;
  const automationsCount = houseAutomationEntities.length;

  const activeDevices = getAllActiveDevices(hass, options);
  const maintenance = getSystemMaintenanceCollections(hass, options, vehicleDiscovery);
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const showSystemAdmin = canViewSystemAdmin(hass, options);
  const isAdminUser = isHassAdminUser(hass);

  // 1. Left column (column_span: 1): Dynamic bento Explore grid that automatically hides whichever
  //    pages are currently pinned to the device's navbar and immediately surfaces unpinned ones.
  const weatherEntityId = resolveWeatherEntity(hass, options);
  const exploreCatalog = [
    ...(weatherEntityId
      ? [
          {
            id: "weather",
            featured: true,
            bento_size: "2x2",
            title: t("views.weather", language),
            subtitle: t("more.weather_summary", language),
            icon: "mdi:weather-partly-cloudy",
            color: "blue",
            navigation_path: "weather",
            live_metric: "weather",
            live_config: {
              weather_entity: weatherEntityId,
              home_weather_entity: options?.weather?.entity || null,
              locations: options?.weather?.locations || [],
              home_alert_min_level: options?.weather?.home_alert_min_level || "yellow",
              excluded_entities: options?.exclusions?.entities || [],
              excluded_labels: options?.exclusions?.labels || [],
              vehicle_label: options?.vehicles?.label || "vehicle",
            },
          },
        ]
      : []),
    {
      id: "lights",
      bento_size: "1x2",
      title: t("views.lights", language),
      subtitle: t("more.lights_summary", language, { count: lightsCount }),
      icon: "mdi:lightbulb-group-outline",
      color: "amber",
      navigation_path: "lights",
      live_metric: "lights",
      live_config: {
        entities: houseLightEntities,
        master_entity: resolveMasterLightEntity(hass, options) || null,
      },
    },
    {
      id: "climate",
      bento_size: "1x2",
      title: t("views.climate", language),
      subtitle: t("more.climate_summary", language, { count: climateCount }),
      icon: "mdi:thermostat",
      color: "red",
      navigation_path: "climate",
      live_metric: "climate",
      live_config: {
        entities: houseClimateEntities,
        humidity_entities: houseHumidityEntities,
      },
    },
    {
      id: "calendar",
      bento_size: "2x2",
      title: t("views.calendar", language),
      subtitle: t("more.calendar_summary", language),
      icon: "mdi:calendar-month-outline",
      color: "purple",
      navigation_path: "calendar",
      live_metric: "calendar",
      live_config: {
        entities: houseCalendarEntities,
      },
    },
    ...(houseTodoEntities.length > 0
      ? [
          {
            id: "todo",
            bento_size: "1x2",
            title: t("views.todo", language),
            subtitle: t("more.todo_summary", language),
            icon: "mdi:checkbox-marked-outline",
            color: "primary",
            navigation_path: "todo",
            live_metric: "todo",
            live_config: {
              entities: houseTodoEntities,
              todo_options: options?.todo || {},
            },
          },
        ]
      : []),
    {
      id: "security",
      bento_size: "1x1",
      title: t("views.security", language),
      subtitle: t("more.security_summary", language, { count: securityCount }),
      icon: "mdi:shield-home-outline",
      color: "blue",
      navigation_path: "security",
      live_metric: "security",
      live_config: {
        locks: houseLockEntities,
        doors_windows: houseDoorWindowEntities,
        alerts: houseAlertEntities,
        cameras: houseCameraEntities,
        alarms: houseAlarmEntities,
      },
    },
    {
      id: "sensors",
      bento_size: "1x1",
      title: t("views.sensors", language),
      subtitle: t("more.sensors_summary", language, { count: sensorsCount }),
      icon: "mdi:chart-box-outline",
      color: "teal",
      navigation_path: "sensors",
      live_metric: "sensors",
      live_config: { entities: houseSensorEntities },
    },
    ...(showSystemAdmin
      ? [
          {
            id: "automations",
            bento_size: "1x1",
            title: t("views.automations", language),
            subtitle: t("more.automations_summary", language, { count: automationsCount }),
            icon: "mdi:robot-outline",
            color: "primary",
            navigation_path: "automations",
            live_metric: "automations",
            live_config: { entities: houseAutomationEntities },
          },
        ]
      : []),
    {
      id: "media",
      bento_size: "1x1",
      title: t("views.media", language),
      subtitle: "",
      icon: "mdi:speaker-multiple",
      color: "green",
      navigation_path: "media",
      live_metric: "media",
      live_config: { entities: houseMediaEntities },
    },
    ...(hasEnergy
      ? [
          {
            id: "energy",
            bento_size: "1x2",
            can_promote_to_2x2: true,
            title: t("views.energy", language),
            subtitle: "",
            icon: "mdi:flash-outline",
            color: "amber",
            navigation_path: "energy",
            live_metric: "energy",
            live_config: {
              price_entity: energySetup.priceEntity || null,
              price_level_entity: energySetup.priceLevelEntity || null,
              in_cheapest_window_entity: energySetup.inCheapestWindowEntity || null,
            },
          },
        ]
      : []),
    ...(hasVehicles
      ? [
          {
            id: "vehicles",
            bento_size: "1x1",
            title: t("views.vehicles", language),
            subtitle: "",
            icon: "mdi:car-electric-outline",
            color: "blue",
            navigation_path: "vehicles",
            live_metric: "vehicles",
            live_config: {
              vehicles: vehicles.map((v) => ({
                name: v.name,
                battery: v.slots?.battery || null,
                charging: v.slots?.charging || null,
                charge_power: v.slots?.charge_power || null,
                charge_limit_max: v.slots?.charge_limit_max || null,
                range: v.slots?.range || null,
              })),
            },
          },
        ]
      : []),
  ];

  // Optional user-defined extra navigation links (`options.more.extra_links`) for future expansion.
  const rawExtraLinks = Array.isArray(options?.more?.extra_links)
    ? options.more.extra_links
    : [];
  for (const link of rawExtraLinks) {
    const navPath = String(link?.navigation_path || link?.path || "").trim();
    const title = resolveOptionalLocalizedText(link?.title, language);
    if (!navPath || !title) {
      continue;
    }
    exploreCatalog.push({
      id: "",
      title,
      subtitle: resolveOptionalLocalizedText(link?.subtitle, language),
      icon: String(link?.icon || "mdi:compass-outline"),
      color: String(link?.color || "primary"),
      navigation_path: navPath,
    });
  }

  const defaultNavbarIds = [
    "media",
    ...(hasEnergy ? ["energy"] : []),
    ...(hasVehicles ? ["vehicles"] : []),
  ];

  const moreOptions = options?.more || {};
  const allowRightNowCustomize = options?.home?.right_now?.allow_ui_customize !== false;
  const exploreHeadingBadges = allowRightNowCustomize
    ? [
        {
          type: "button",
          icon: "mdi:pencil-outline",
          text: t("actions.edit", language),
          tap_action: {
            action: "navigate",
            navigation_path: "#customize-explore",
          },
        },
      ]
    : undefined;

  const exploreCards = [
    buildSectionHeading(t("more.sections_title", language), "mdi:view-grid-outline", {
      badges: exploreHeadingBadges,
    }),
    {
      type: "custom:mj-nav-tile-card",
      mode: "hidden_nav_grid",
      routes_catalog: exploreCatalog,
      default_navbar_ids: options?.navigation?.use_navbar !== false ? defaultNavbarIds : [],
      explore_style: moreOptions.explore_style || "bento",
      explore_packing: moreOptions.explore_packing || "smart",
      explore_order: Array.isArray(moreOptions.explore_order) ? moreOptions.explore_order : [],
      explore_hidden: Array.isArray(moreOptions.explore_hidden) ? moreOptions.explore_hidden : [],
      explore_tile_sizes:
        moreOptions.explore_tile_sizes && typeof moreOptions.explore_tile_sizes === "object"
          ? moreOptions.explore_tile_sizes
          : {},
      use_device_prefs: allowRightNowCustomize,
      grid_options: { columns: "full", rows: "auto" },
    },
  ];

  // 2. Right column (column_span: 1):
  //    - Admins (or when `options.system.admin_only: false`): Needs attention, quiet System status
  //      pills, Devices, Batteries, Customize navigation, Integrations, and HA Settings.
  //    - Non-admin household members: calm Batteries + Customize navigation with zero `/config/*` dead ends.
  const rightCards = [];
  if (showSystemAdmin) {
    rightCards.push({
      type: "custom:mj-system-health-card",
      mode: "attention",
      hide_when_healthy: true,
      compact_sidebar: true,
      max_items_per_group: 4,
      show_heading: true,
      ...liveHealthConfig,
      grid_options: { columns: "full" },
    });
  }

  rightCards.push(buildSectionHeading(t("system.quick_access", language), "mdi:wrench-outline"));

  if (showSystemAdmin) {
    rightCards.push(
      {
        type: "custom:mj-nav-tile-card",
        mode: "system_status_pills",
        dedupe_with_attention: true,
        show_updates: options?.system?.show_updates !== false,
        show_unavailable: options?.system?.show_unavailable !== false,
        show_repairs: options?.system?.show_repairs !== false,
        ...liveHealthConfig,
        grid_options: { columns: "full", rows: "auto" },
      },
      buildMoreTile(
        t("views.devices", language),
        t("system.devices_count", language, { count: activeDevices.length }),
        "mdi:devices",
        "primary",
        "system_devices",
        6
      )
    );
  }

  rightCards.push(
    buildMoreTile(
      t("views.batteries", language),
      maintenance.lowBatteryEntities.length > 0
        ? t("system.low_batteries_count", language, { count: maintenance.lowBatteryEntities.length })
        : t("system.all_good", language),
      maintenance.lowBatteryEntities.length > 0 ? "mdi:battery-alert" : "mdi:battery-check-outline",
      maintenance.lowBatteryEntities.length > 0 ? "orange" : "green",
      "system_batteries",
      showSystemAdmin ? 6 : 12,
      {
        liveMetric: "low_batteries",
        liveConfig: { ...liveHealthConfig, dedupe_with_attention: true },
      }
    )
  );

  if (options?.navigation?.use_navbar !== false) {
    rightCards.push(
      buildMoreTile(
        t("more.customize_nav", language),
        t("more.customize_nav_subtitle", language),
        "mdi:dock-bottom",
        "primary",
        "#customize-navbar",
        12
      )
    );
  }

  const ecosystemSummary = discoverEcosystemIntegrations(hass, options);
  const showIntegrationsPopup =
    canViewIntegrationSettings(hass, options) && ecosystemSummary.detectedCount > 0;
  if (showIntegrationsPopup) {
    rightCards.push(
      buildMoreTile(
        t("more.integrations_settings", language),
        t("more.integrations_settings_subtitle", language),
        "mdi:puzzle-outline",
        "primary",
        "#dashboard-integrations",
        12
      )
    );
  }

  if (isAdminUser && showSystemAdmin) {
    rightCards.push(
      buildMoreTile(
        t("system.open_settings", language),
        t("system.ha_admin", language),
        "mdi:home-assistant",
        "neutral",
        "/config/dashboard",
        12
      )
    );
  }

  const sections = [
    { type: "grid", column_span: 1, cards: exploreCards },
    { type: "grid", column_span: 1, cards: rightCards },
  ];

  const overlaySection = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, { hasEnergy, hasVehicles }),
      buildSystemUpdatesPopup(options, language, liveHealthConfig),
      buildSystemUnavailablePopup(options, language, liveHealthConfig),
      showIntegrationsPopup ? buildDashboardIntegrationsPopup(options, language) : null,
    ],
    2
  );
  if (overlaySection) {
    sections.push(overlaySection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.more", language),
    path: "more",
    icon: "mdi:dots-horizontal-circle-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 2,
    dense_section_placement: true,
    sections,
  };
}
