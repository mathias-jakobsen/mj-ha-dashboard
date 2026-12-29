/**
 * Focused System maintenance views (v8):
 * - Dedicated full-width `system_devices` ("Devices") and `system_batteries` ("Batteries")
 *   views with exact matching top-bar titles and zero redundant tab/status chrome.
 * - Transient `Updates` and `Unavailable` live as native popups (`#system-updates`,
 *   `#system-unavailable`) on More and Home, with clean fallback routes preserved for
 *   any legacy `system`, `system_updates`, or `system_unavailable` deep links.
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
 * Generates the fallback `/system` view (live Needs attention + quiet status pills +
 * direct links to Devices, Batteries, and Home Assistant settings) for legacy bookmarks
 * or direct navigation.
 */
export function generateSystemView(options, hass) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const activeDevices = getAllActiveDevices(hass, options);
  const maintenance = getSystemMaintenanceCollections(hass, options, vehicleDiscovery);
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const navbarFlags = getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet);

  const sections = [
    {
      type: "grid",
      column_span: 2,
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
    },
    {
      type: "grid",
      column_span: 1,
      cards: [
        buildSectionHeading(t("system.quick_access", language), "mdi:wrench-outline"),
        {
          type: "custom:mj-nav-tile-card",
          mode: "system_status_pills",
          show_updates: options?.system?.show_updates !== false,
          show_unavailable: options?.system?.show_unavailable !== false,
          show_repairs: options?.system?.show_repairs !== false,
          ...liveHealthConfig,
          grid_options: { columns: "full", rows: "auto" },
        },
        buildNavTile(
          t("views.devices", language),
          t("system.devices_count", language, { count: activeDevices.length }),
          "mdi:devices",
          "primary",
          "system_devices",
          6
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
        buildNavTile(
          t("system.open_settings", language),
          t("system.ha_admin", language),
          "mdi:home-assistant",
          "neutral",
          "/config/dashboard",
          12
        ),
      ],
    },
  ];

  const overlaySection = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, navbarFlags),
      buildSystemUpdatesPopup(options, language, liveHealthConfig),
      buildSystemUnavailablePopup(options, language, liveHealthConfig),
    ],
    3
  );
  if (overlaySection) {
    sections.push(overlaySection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.system", language),
    path: "system",
    icon: "mdi:cog-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates dedicated full-width maintenance views (`system_devices`, `system_batteries`,
 * plus backwards-compatible `system_updates` and `system_unavailable` fallbacks) with exact
 * matching top-bar titles and zero redundant chrome.
 */
export function generateSystemDetailView(options, hass, detailMode) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const deviceUnavailableConfig = buildDeviceCardUnavailableConfig(options, vehicleDiscovery);
  const navbarFlags = getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet);
  const resolvedMode = ["devices", "batteries", "updates", "unavailable"].includes(detailMode)
    ? detailMode
    : "devices";

  const modeMeta = {
    devices: { titleKey: "views.devices", icon: "mdi:devices" },
    batteries: { titleKey: "views.batteries", icon: "mdi:battery" },
    updates: { titleKey: "views.updates", icon: "mdi:update" },
    unavailable: { titleKey: "views.unavailable", icon: "mdi:cloud-off-outline" },
  }[resolvedMode];

  let mainCard;
  if (resolvedMode === "devices") {
    mainCard = {
      type: "custom:mj-devices-card",
      show_filters: true,
      show_manufacturer: true,
      show_unassigned: true,
      low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
      ...deviceUnavailableConfig,
      excluded_entities: options?.exclusions?.entities || [],
      excluded_devices: options?.exclusions?.devices || [],
      excluded_areas: options?.exclusions?.areas || [],
      excluded_labels: options?.exclusions?.labels || [],
      grid_options: { columns: "full" },
    };
  } else if (resolvedMode === "batteries") {
    mainCard = {
      type: "custom:mj-batteries-card",
      low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
      show_filters: true,
      excluded_entities: options?.exclusions?.entities || [],
      excluded_areas: options?.exclusions?.areas || [],
      excluded_labels: options?.exclusions?.labels || [],
      grid_options: { columns: "full" },
    };
  } else {
    mainCard = {
      type: "custom:mj-system-health-card",
      mode: resolvedMode,
      show_heading: false,
      ...liveHealthConfig,
      grid_options: { columns: "full" },
    };
  }

  const sections = [
    {
      type: "grid",
      column_span: 3,
      cards: [mainCard],
    },
  ];

  const overlaySection = buildOverlayFooterSection(
    [buildNavbarCard(options, language, navbarFlags)],
    3
  );
  if (overlaySection) {
    sections.push(overlaySection);
  }

  return {
    title: t(modeMeta.titleKey, language),
    path: `system_${resolvedMode}`,
    icon: modeMeta.icon,
    subview: true,
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the admin-gated unified Integrations & settings view reachable from More.
 */
export function generateIntegrationsSettingsView(options, hass) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const navbarFlags = getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet);

  const sections = [
    {
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-integrations-settings-card",
          mode: "hub",
          settings_visibility: options?.integrations?.settings_visibility || "admin",
          integrations: options?.integrations || {},
          grid_options: { columns: "full" },
        },
      ],
    },
  ];

  const overlaySection = buildOverlayFooterSection(
    [buildNavbarCard(options, language, navbarFlags)],
    3
  );
  if (overlaySection) {
    sections.push(overlaySection);
  }

  return {
    title: t("views.integrations_settings", language),
    path: "integrations_settings",
    icon: "mdi:tune-variant",
    subview: true,
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}
