/**
 * Unified "More" hub view combining Explore navigation + System maintenance & tools
 * in a clean 2/3 + 1/3 desktop layout (stacked cleanly on mobile/tablet):
 * - Left column (column_span: 2): Explore tile grid (Lights, Climate, Security, Sensors,
 *   Calendar, Automations, Weather, optional `options.more.extra_links`, plus reactive
 *   tiles for any top-level navbar routes the user hid via Customize navigation).
 * - Right column (column_span: 1): Conditional live "Needs attention" card (auto-hidden when
 *   all systems are healthy) + System & tools live tiles (Devices, Batteries, Updates,
 *   Unavailable, Backup, Repairs, Customize navigation, Home Assistant settings).
 */

import { resolveLanguage, t } from "../config/translations.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard } from "../builders/navbar.js";
import {
  buildOverlayFooterSection,
  buildSystemUnavailablePopup,
  buildSystemUpdatesPopup,
} from "../builders/popups.js";
import {
  getAllActiveDevices,
  getEntitiesByDomain,
  getHouseAlertEntities,
  getHouseLightEntities,
  getSystemMaintenanceCollections,
  hasEnergyView,
  resolveWeatherEntity,
} from "../helpers/registries.js";
import { buildSystemHealthFilterConfig } from "../helpers/system_health.js";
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
  if (badgeOptions.systemTab) tileConfig.system_tab = badgeOptions.systemTab;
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

  const lightsCount = getHouseLightEntities(hass, options, vehicleEntityIdSet).length;

  const climateCount =
    getEntitiesByDomain(hass, "climate", options, filterOptions).length +
    getEntitiesByDomain(hass, "cover", options, filterOptions).length +
    getEntitiesByDomain(hass, "fan", options, filterOptions).length +
    getEntitiesByDomain(hass, "humidifier", options, filterOptions).length +
    getEntitiesByDomain(hass, "water_heater", options, filterOptions).length;

  const securityCount =
    getEntitiesByDomain(hass, "camera", options, filterOptions).length +
    getEntitiesByDomain(hass, "lock", options, filterOptions).length +
    getEntitiesByDomain(hass, "valve", options, filterOptions).length +
    getHouseAlertEntities(hass, options, vehicleEntityIdSet).length;

  const sensorsCount = getEntitiesByDomain(hass, "sensor", options, filterOptions).length;
  const automationsCount = getEntitiesByDomain(hass, "automation", options).length;

  const activeDevices = getAllActiveDevices(hass, options);
  const maintenance = getSystemMaintenanceCollections(hass, options, vehicleDiscovery);
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);

  // 1. Left column (column_span: 1): Dynamic Explore grid that automatically hides whichever
  //    pages are currently pinned to the device's navbar and immediately surfaces unpinned ones.
  const weatherEntityId = resolveWeatherEntity(hass, options);
  const exploreCatalog = [
    {
      id: "lights",
      title: t("views.lights", language),
      subtitle: t("more.lights_summary", language, { count: lightsCount }),
      icon: "mdi:lightbulb-group-outline",
      color: "amber",
      navigation_path: "lights",
    },
    {
      id: "climate",
      title: t("views.climate", language),
      subtitle: t("more.climate_summary", language, { count: climateCount }),
      icon: "mdi:thermostat",
      color: "red",
      navigation_path: "climate",
    },
    {
      id: "security",
      title: t("views.security", language),
      subtitle: t("more.security_summary", language, { count: securityCount }),
      icon: "mdi:shield-home-outline",
      color: "blue",
      navigation_path: "security",
    },
    {
      id: "sensors",
      title: t("views.sensors", language),
      subtitle: t("more.sensors_summary", language, { count: sensorsCount }),
      icon: "mdi:chart-box-outline",
      color: "teal",
      navigation_path: "sensors",
    },
    {
      id: "calendar",
      title: t("views.calendar", language),
      subtitle: t("more.calendar_summary", language),
      icon: "mdi:calendar-month-outline",
      color: "purple",
      navigation_path: "calendar",
    },
    {
      id: "automations",
      title: t("views.automations", language),
      subtitle: t("more.automations_summary", language, { count: automationsCount }),
      icon: "mdi:robot-outline",
      color: "primary",
      navigation_path: "automations",
    },
    ...(weatherEntityId
      ? [
          {
            id: "weather",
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
      id: "media",
      title: t("views.media", language),
      subtitle: "",
      icon: "mdi:speaker-multiple",
      color: "green",
      navigation_path: "media",
    },
    ...(hasEnergy
      ? [
          {
            id: "energy",
            title: t("views.energy", language),
            subtitle: "",
            icon: "mdi:flash-outline",
            color: "amber",
            navigation_path: "energy",
          },
        ]
      : []),
    ...(hasVehicles
      ? [
          {
            id: "vehicles",
            title: t("views.vehicles", language),
            subtitle: "",
            icon: "mdi:car-electric-outline",
            color: "blue",
            navigation_path: "vehicles",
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

  const exploreCards = [
    buildSectionHeading(t("more.sections_title", language), "mdi:view-grid-outline"),
    {
      type: "custom:mj-nav-tile-card",
      mode: "hidden_nav_grid",
      routes_catalog: exploreCatalog,
      default_navbar_ids: options?.navigation?.use_navbar !== false ? defaultNavbarIds : [],
      grid_options: { columns: "full", rows: "auto" },
    },
  ];

  // 2. Right column (column_span: 1): Conditional Needs attention + merged System & tools.
  const rightCards = [
    {
      type: "custom:mj-system-health-card",
      mode: "attention",
      hide_when_healthy: true,
      compact_sidebar: true,
      max_items_per_group: 4,
      show_heading: true,
      ...liveHealthConfig,
      grid_options: { columns: "full" },
    },
    buildSectionHeading(t("system.quick_access", language), "mdi:wrench-outline"),
    buildMoreTile(
      t("views.devices", language),
      t("system.devices_count", language, { count: activeDevices.length }),
      "mdi:devices",
      "primary",
      "system",
      6,
      { systemTab: "devices" }
    ),
    buildMoreTile(
      t("views.batteries", language),
      maintenance.lowBatteryEntities.length > 0
        ? t("system.low_batteries_count", language, { count: maintenance.lowBatteryEntities.length })
        : t("system.all_good", language),
      maintenance.lowBatteryEntities.length > 0 ? "mdi:battery-alert" : "mdi:battery-check-outline",
      maintenance.lowBatteryEntities.length > 0 ? "red" : "green",
      "system",
      6,
      {
        ...(maintenance.lowBatteryEntities.length > 0
          ? { badgeColor: "red", badgeCount: maintenance.lowBatteryEntities.length }
          : {}),
        liveMetric: "low_batteries",
        liveConfig: liveHealthConfig,
        systemTab: "batteries",
      }
    ),
  ];

  if (options?.system?.show_updates !== false) {
    rightCards.push(
      buildMoreTile(
        t("views.updates", language),
        maintenance.pendingUpdateEntities.length > 0
          ? t("system.updates_count", language, { count: maintenance.pendingUpdateEntities.length })
          : t("system.all_good", language),
        "mdi:update",
        maintenance.pendingUpdateEntities.length > 0 ? "blue" : "green",
        "#system-updates",
        6,
        {
          ...(maintenance.pendingUpdateEntities.length > 0
            ? { badgeColor: "blue", badgeCount: maintenance.pendingUpdateEntities.length }
            : {}),
          liveMetric: "pending_updates",
          liveConfig: liveHealthConfig,
        }
      )
    );
  }

  if (options?.system?.show_unavailable !== false) {
    rightCards.push(
      buildMoreTile(
        t("views.unavailable", language),
        maintenance.unavailableEntities.length > 0
          ? t("system.unavailable_count", language, { count: maintenance.unavailableEntities.length })
          : t("system.all_good", language),
        maintenance.unavailableEntities.length > 0
          ? "mdi:cloud-off-outline"
          : "mdi:check-circle-outline",
        maintenance.unavailableEntities.length > 0 ? "orange" : "green",
        "#system-unavailable",
        6,
        {
          ...(maintenance.unavailableEntities.length > 0
            ? { badgeColor: "orange", badgeCount: maintenance.unavailableEntities.length }
            : {}),
          liveMetric: "unavailable",
          liveConfig: liveHealthConfig,
        }
      )
    );
  }

  const backupLastEntityId = Object.keys(hass?.states || {}).find(
    (entityId) =>
      entityId.startsWith("sensor.") &&
      entityId.includes("backup") &&
      entityId.includes("last_successful")
  );
  const backupManagerEntityId = Object.keys(hass?.states || {}).find(
    (entityId) =>
      entityId.startsWith("sensor.") &&
      entityId.includes("backup") &&
      entityId.includes("manager_state")
  );
  if (backupLastEntityId || backupManagerEntityId) {
    const lastState = backupLastEntityId ? hass.states[backupLastEntityId]?.state : null;
    const managerState = backupManagerEntityId ? hass.states[backupManagerEntityId]?.state : null;
    const isHealthyBackup = backupLastEntityId
      ? Boolean(
          lastState &&
            lastState !== "unknown" &&
            lastState !== "unavailable" &&
            managerState !== "error"
        )
      : Boolean(
          managerState &&
            managerState !== "unknown" &&
            managerState !== "unavailable" &&
            managerState !== "error"
        );

    let backupSubtitle = isHealthyBackup
      ? t("system.backup_ok", language)
      : t("system.backup_attention", language);
    if (isHealthyBackup && lastState) {
      const parsedDate = new Date(lastState);
      if (!Number.isNaN(parsedDate.getTime())) {
        const hh = String(parsedDate.getHours()).padStart(2, "0");
        const mm = String(parsedDate.getMinutes()).padStart(2, "0");
        backupSubtitle = `${t("system.backup_ok", language)} · ${hh}:${mm}`;
      }
    }

    rightCards.push(
      buildMoreTile(
        t("system.backup_title", language),
        backupSubtitle,
        isHealthyBackup ? "mdi:cloud-check-outline" : "mdi:cloud-alert-outline",
        isHealthyBackup ? "green" : "orange",
        "/config/backup",
        6,
        {
          ...(!isHealthyBackup ? { showBadge: true, badgeColor: "red" } : {}),
          liveMetric: "backup",
          liveConfig: liveHealthConfig,
        }
      )
    );
  }

  if (options?.system?.show_repairs !== false) {
    rightCards.push(
      buildMoreTile(
        t("views.repairs", language),
        t("system.ha_admin", language),
        "mdi:wrench-check-outline",
        "neutral",
        "/config/repairs",
        6
      )
    );
  }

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

  const sections = [
    { type: "grid", column_span: 1, cards: exploreCards },
    { type: "grid", column_span: 1, cards: rightCards },
  ];

  const overlaySection = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, { hasEnergy, hasVehicles }),
      buildSystemUpdatesPopup(options, language, liveHealthConfig),
      buildSystemUnavailablePopup(options, language, liveHealthConfig),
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
