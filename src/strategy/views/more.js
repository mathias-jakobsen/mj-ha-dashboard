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
import { buildNavbarSection } from "../builders/navbar.js";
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

  // 1. Left column (column_span: 2): Explore navigation tiles + optional extra_links + hidden navbar routes.
  const exploreTiles = [
    buildMoreTile(
      t("views.lights", language),
      t("more.lights_summary", language, { count: lightsCount }),
      "mdi:lightbulb-group-outline",
      "amber",
      "lights"
    ),
    buildMoreTile(
      t("views.climate", language),
      t("more.climate_summary", language, { count: climateCount }),
      "mdi:thermostat",
      "red",
      "climate"
    ),
    buildMoreTile(
      t("views.security", language),
      t("more.security_summary", language, { count: securityCount }),
      "mdi:shield-home-outline",
      "blue",
      "security"
    ),
    buildMoreTile(
      t("views.sensors", language),
      t("more.sensors_summary", language, { count: sensorsCount }),
      "mdi:chart-box-outline",
      "teal",
      "sensors"
    ),
    buildMoreTile(
      t("views.calendar", language),
      t("more.calendar_summary", language),
      "mdi:calendar-month-outline",
      "purple",
      "calendar"
    ),
    buildMoreTile(
      t("views.automations", language),
      t("more.automations_summary", language, { count: automationsCount }),
      "mdi:robot-outline",
      "primary",
      "automations"
    ),
  ];

  const weatherEntityId = resolveWeatherEntity(hass, options);
  if (weatherEntityId) {
    exploreTiles.push(
      buildMoreTile(
        t("views.weather", language),
        t("more.weather_summary", language),
        "mdi:weather-partly-cloudy",
        "blue",
        "weather",
        6,
        {
          liveMetric: "weather",
          liveConfig: {
            weather_entity: weatherEntityId,
            home_weather_entity: options?.weather?.entity || null,
            locations: options?.weather?.locations || [],
            home_alert_min_level: options?.weather?.home_alert_min_level || "yellow",
            excluded_entities: options?.exclusions?.entities || [],
            excluded_labels: options?.exclusions?.labels || [],
            vehicle_label: options?.vehicles?.label || "vehicle",
          },
        }
      )
    );
  }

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
    exploreTiles.push(
      buildMoreTile(
        title,
        resolveOptionalLocalizedText(link?.subtitle, language),
        String(link?.icon || "mdi:compass-outline"),
        String(link?.color || "primary"),
        navPath,
        6
      )
    );
  }

  // Keep the 2-column grid visually balanced when there is an odd number of Explore tiles.
  if (exploreTiles.length % 2 === 1 && exploreTiles.length > 0) {
    exploreTiles[exploreTiles.length - 1].grid_options = { columns: 12 };
  }

  const exploreCards = [
    buildSectionHeading(t("more.sections_title", language), "mdi:view-grid-outline"),
    ...exploreTiles,
  ];

  // Surface any primary navbar routes (Media, Energy, Vehicles) that the user removed via
  // Customize navigation so they always remain 1 tap away under Explore.
  if (options?.navigation?.use_navbar !== false) {
    const hiddenNavCatalog = [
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
    const defaultNavbarIds = hiddenNavCatalog.map((item) => item.id);
    exploreCards.push({
      type: "custom:mj-nav-tile-card",
      mode: "hidden_nav_grid",
      routes_catalog: hiddenNavCatalog,
      default_navbar_ids: defaultNavbarIds,
      grid_options: { columns: "full" },
    });
  }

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
      "system_devices",
      6
    ),
    buildMoreTile(
      t("views.batteries", language),
      maintenance.lowBatteryEntities.length > 0
        ? t("system.low_batteries_count", language, { count: maintenance.lowBatteryEntities.length })
        : t("system.all_good", language),
      maintenance.lowBatteryEntities.length > 0 ? "mdi:battery-alert" : "mdi:battery-check-outline",
      maintenance.lowBatteryEntities.length > 0 ? "red" : "green",
      "system_batteries",
      6,
      {
        ...(maintenance.lowBatteryEntities.length > 0
          ? { badgeColor: "red", badgeCount: maintenance.lowBatteryEntities.length }
          : {}),
        liveMetric: "low_batteries",
        liveConfig: liveHealthConfig,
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
        "system_updates",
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
        "system_unavailable",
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

  const navbarSection = buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 2);
  if (navbarSection) {
    sections.push(navbarSection);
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
