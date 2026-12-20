/**
 * Unified System dashboard and maintenance subviews (v6):
 * - Zero legacy type: button cards: uses custom:mj-nav-tile-card matching native tile cards 1:1.
 * - Immediately surfaces live pending updates, low batteries, and unavailable entities.
 * - system_devices powered by custom:mj-devices-card with filter pills and localStorage persistence.
 */

import { resolveLanguage, t } from "../config/translations.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarSection } from "../builders/navbar.js";
import {
  getAllActiveDevices,
  getSystemMaintenanceCollections,
  hasEnergyView,
} from "../helpers/registries.js";
import {
  buildDeviceCardUnavailableConfig,
  buildSystemHealthFilterConfig,
} from "../helpers/system_health.js";
import { discoverVehicles } from "../helpers/vehicles.js";

function getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet = null) {
  return {
    hasEnergy: hasEnergyView(hass, options, vehicleEntityIdSet),
    hasVehicles: vehicles.length > 0,
  };
}

function buildNavTile(title, subtitle, icon, color, navigationPath, columns = 6, badgeOptions = {}) {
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

/**
 * Generates the System hub view with live runtime health alerts + live-metric navigation cards.
 */
export function generateSystemView(options, hass) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles } = vehicleDiscovery;
  const activeDevices = getAllActiveDevices(hass, options);
  const maintenance = getSystemMaintenanceCollections(hass, options, vehicleDiscovery);
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);

  const sections = [];

  // 1. Live System health / Needs attention section (updates in real time from hass).
  sections.push({
    type: "grid",
    column_span: 1,
    cards: [
      {
        type: "custom:mj-system-health-card",
        mode: "attention",
        max_items_per_group: 6,
        show_heading: true,
        ...liveHealthConfig,
        grid_options: { columns: "full" },
      },
    ],
  });

  // 2. Maintenance & tools uniform tile grid with live counts & badges.
  const shortcutCards = [
    buildSectionHeading(t("system.quick_access", language), "mdi:wrench-outline"),
    buildNavTile(
      t("views.devices", language),
      t("system.devices_count", language, { count: activeDevices.length }),
      "mdi:devices",
      "primary",
      "system_devices"
    ),
    buildNavTile(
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
    shortcutCards.push(
      buildNavTile(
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
    shortcutCards.push(
      buildNavTile(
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

  if (options?.system?.show_repairs !== false) {
    shortcutCards.push(
      buildNavTile(
        t("views.repairs", language),
        t("system.ha_admin", language),
        "mdi:wrench-check-outline",
        "neutral",
        "/config/repairs"
      )
    );
  }

  // Auto-discover built-in Home Assistant Backup status sensor when present.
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

    shortcutCards.push(
      buildNavTile(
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

  shortcutCards.push(
    buildNavTile(
      t("system.open_settings", language),
      t("system.ha_admin", language),
      "mdi:home-assistant",
      "neutral",
      "/config/dashboard"
    )
  );

  sections.push({
    type: "grid",
    column_span: 1,
    cards: shortcutCards,
  });

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleDiscovery.vehicleEntityIdSet),
    2
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;
  const basePath = `/${options.dashboard_path || "lovelace"}`;

  return {
    title: t("views.system", language),
    path: "system",
    icon: "mdi:cog-outline",
    ...(useNavbar ? { subview: true, back_path: `${basePath}/more` } : {}),
    type: "sections",
    max_columns: 2,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates one of the System detail subviews: devices, batteries, updates, or unavailable.
 */
export function generateSystemDetailView(options, hass, detailMode) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const navbarFlags = getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet);
  const basePath = `/${options.dashboard_path || "lovelace"}`;
  const systemBackPath = `${basePath}/system`;
  const sections = [];

  if (detailMode === "devices") {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-devices-card",
          low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
          show_filters: true,
          show_manufacturer: true,
          show_unassigned: true,
          ...buildDeviceCardUnavailableConfig(options, vehicleDiscovery),
          excluded_devices: options?.exclusions?.devices || [],
          excluded_areas: options?.exclusions?.areas || [],
          excluded_labels: options?.exclusions?.labels || [],
          grid_options: { columns: "full" },
        },
      ],
    });

    const devicesNavbar = buildNavbarSection(options, language, navbarFlags, 3);
    if (devicesNavbar) {
      sections.push(devicesNavbar);
    }

    return {
      title: t("views.devices", language),
      path: "system_devices",
      icon: "mdi:devices",
      subview: true,
      back_path: systemBackPath,
      type: "sections",
      max_columns: 3,
      sections,
    };
  }

  if (detailMode === "batteries") {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-batteries-card",
          low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
          show_filters: true,
          excluded_entities: options?.exclusions?.entities || [],
          excluded_areas: options?.exclusions?.areas || [],
          excluded_labels: options?.exclusions?.labels || [],
          grid_options: { columns: "full" },
        },
      ],
    });

    const batteriesNavbar = buildNavbarSection(options, language, navbarFlags, 3);
    if (batteriesNavbar) {
      sections.push(batteriesNavbar);
    }

    return {
      title: t("views.batteries", language),
      path: "system_batteries",
      icon: "mdi:battery",
      subview: true,
      back_path: systemBackPath,
      type: "sections",
      max_columns: 3,
      dense_section_placement: true,
      sections,
    };
  }

  if (detailMode === "updates") {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        {
          type: "custom:mj-system-health-card",
          mode: "updates",
          show_heading: false,
          ...liveHealthConfig,
          grid_options: { columns: "full" },
        },
      ],
    });
    const updatesNavbar = buildNavbarSection(options, language, navbarFlags, 2);
    if (updatesNavbar) {
      sections.push(updatesNavbar);
    }

    return {
      title: t("views.updates", language),
      path: "system_updates",
      icon: "mdi:update",
      subview: true,
      back_path: systemBackPath,
      type: "sections",
      max_columns: 2,
      sections,
    };
  }

  sections.push({
    type: "grid",
    column_span: 2,
    cards: [
      {
        type: "custom:mj-system-health-card",
        mode: "unavailable",
        show_heading: false,
        ...liveHealthConfig,
        grid_options: { columns: "full" },
      },
    ],
  });
  const unavailableNavbar = buildNavbarSection(options, language, navbarFlags, 2);
  if (unavailableNavbar) {
    sections.push(unavailableNavbar);
  }

  return {
    title: t("views.unavailable", language),
    path: "system_unavailable",
    icon: "mdi:alert-circle-outline",
    subview: true,
    back_path: systemBackPath,
    type: "sections",
    max_columns: 2,
    sections,
  };
}
