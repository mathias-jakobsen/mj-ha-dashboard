/**
 * Clean, high-contrast "More" hub view (balanced 2-column symmetry on Fold, tablet, and desktop):
 * - Explore (column_span: 1, 2x3 grid): Lights, Climate, Security, Sensors, Calendar, Automations.
 * - Maintenance & tools (column_span: 1, 1x3 stack): System, Devices, Settings (exact 3-row visual height).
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
  const systemIssueParts = [];
  if (maintenance.lowBatteryEntities.length > 0) {
    systemIssueParts.push(
      t("system.short_batteries", language, { count: maintenance.lowBatteryEntities.length })
    );
  }
  if (maintenance.pendingUpdateEntities.length > 0) {
    systemIssueParts.push(
      t("system.short_updates", language, { count: maintenance.pendingUpdateEntities.length })
    );
  }
  if (maintenance.unavailableEntities.length > 0) {
    systemIssueParts.push(
      t("system.short_unavailable", language, { count: maintenance.unavailableEntities.length })
    );
  }
  const backupManagerEntityId = Object.keys(hass?.states || {}).find(
    (entityId) =>
      entityId.startsWith("sensor.") &&
      entityId.includes("backup") &&
      entityId.includes("manager_state")
  );
  const hasBackupError = Boolean(
    backupManagerEntityId && hass?.states?.[backupManagerEntityId]?.state === "error"
  );
  const totalSystemIssues =
    maintenance.lowBatteryEntities.length +
    maintenance.pendingUpdateEntities.length +
    maintenance.unavailableEntities.length +
    (hasBackupError ? 1 : 0);
  const hasSystemIssues = totalSystemIssues > 0;

  const exploreCards = [
    buildSectionHeading(t("more.sections_title", language), "mdi:view-grid-outline"),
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
    exploreCards.push(
      buildMoreTile(
        t("views.weather", language),
        t("more.weather_summary", language),
        "mdi:weather-partly-cloudy",
        "blue",
        "weather",
        12,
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

  const toolCards = [
    buildSectionHeading(t("system.quick_access", language), "mdi:wrench-outline"),
    buildMoreTile(
      t("views.system", language),
      hasSystemIssues
        ? systemIssueParts.length > 0
          ? systemIssueParts.slice(0, 2).join(" · ")
          : t("system.backup_attention", language)
        : t("system.all_healthy", language),
      "mdi:cog-outline",
      hasSystemIssues
        ? maintenance.lowBatteryEntities.length > 0 || hasBackupError
          ? "red"
          : "orange"
        : "green",
      "system",
      12,
      {
        ...(hasSystemIssues
          ? {
              showBadge: true,
              badgeColor:
                maintenance.lowBatteryEntities.length > 0 || hasBackupError ? "red" : "orange",
              badgeCount: totalSystemIssues,
            }
          : {}),
        liveMetric: "system_summary",
        liveConfig: liveHealthConfig,
      }
    ),
    buildMoreTile(
      t("views.devices", language),
      t("system.devices_count", language, { count: activeDevices.length }),
      "mdi:devices",
      "primary",
      "system_devices",
      12
    ),
    buildMoreTile(
      t("system.open_settings", language),
      t("system.ha_admin", language),
      "mdi:home-assistant",
      "neutral",
      "/config/dashboard",
      12
    ),
    ...(options?.navigation?.use_navbar !== false
      ? [
          buildMoreTile(
            t("more.customize_nav", language),
            t("more.customize_nav_subtitle", language),
            "mdi:dock-bottom",
            "primary",
            "#customize-navbar",
            12
          ),
        ]
      : []),
  ];

  const sections = [
    { type: "grid", column_span: 2, cards: exploreCards },
    { type: "grid", column_span: 1, cards: toolCards },
  ];

  const navbarSection = buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 3);
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;
  const basePath = `/${options.dashboard_path || "lovelace"}`;

  return {
    title: t("views.more", language),
    path: "more",
    icon: "mdi:dots-horizontal-circle-outline",
    ...(useNavbar ? { subview: true, back_path: `${basePath}/home` } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}
