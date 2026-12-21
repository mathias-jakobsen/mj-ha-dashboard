/**
 * Unified System workspace view (v7):
 * - Single coherent "System" header title regardless of active catalog tab.
 * - Top compact live status row (Updates popup, Unavailable popup, Backup, Repairs) —
 *   4-up on desktop, 2x2 on tablet/mobile; transient Updates & Unavailable open in
 *   right-sized native `<ha-adaptive-dialog>` popups instead of empty full-width pages.
 * - Full-width 2-tab catalog (`Devices | Batteries`) exploiting all 3 desktop columns.
 * - Legacy `system_*` detail routes stay supported as backwards-compatible aliases.
 */

import { resolveLanguage, t } from "../config/translations.js";
import { buildNavbarCard } from "../builders/navbar.js";
import {
  buildOverlayFooterSection,
  buildSystemUnavailablePopup,
  buildSystemUpdatesPopup,
} from "../builders/popups.js";
import {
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

function buildStatusTile(title, subtitle, icon, color, navigationPath, badgeOptions = {}) {
  const tileConfig = {
    type: "custom:mj-nav-tile-card",
    title,
    subtitle,
    icon,
    color,
    navigation_path: navigationPath,
  };
  if (badgeOptions.showBadge) tileConfig.show_badge = true;
  if (badgeOptions.badgeColor) tileConfig.badge_color = badgeOptions.badgeColor;
  if (badgeOptions.badgeCount > 0) tileConfig.badge_count = badgeOptions.badgeCount;
  if (badgeOptions.liveMetric) tileConfig.live_metric = badgeOptions.liveMetric;
  if (badgeOptions.liveConfig) Object.assign(tileConfig, badgeOptions.liveConfig);
  return tileConfig;
}

/**
 * Builds the compact live status strip shown at the top of the System view
 * (Updates popup, Unavailable popup, Backup, Repairs).
 */
export function buildSystemStatusTiles(options, hass, language, maintenance, liveHealthConfig) {
  const tiles = [];

  if (options?.system?.show_updates !== false) {
    const updatesCount = maintenance.pendingUpdateEntities.length;
    tiles.push(
      buildStatusTile(
        t("views.updates", language),
        updatesCount > 0
          ? t("system.updates_count", language, { count: updatesCount })
          : t("system.all_good", language),
        "mdi:update",
        updatesCount > 0 ? "blue" : "green",
        "#system-updates",
        {
          ...(updatesCount > 0 ? { badgeColor: "blue", badgeCount: updatesCount } : {}),
          liveMetric: "pending_updates",
          liveConfig: liveHealthConfig,
        }
      )
    );
  }

  if (options?.system?.show_unavailable !== false) {
    const unavailableCount = maintenance.unavailableEntities.length;
    tiles.push(
      buildStatusTile(
        t("views.unavailable", language),
        unavailableCount > 0
          ? t("system.unavailable_count", language, { count: unavailableCount })
          : t("system.all_good", language),
        unavailableCount > 0 ? "mdi:cloud-off-outline" : "mdi:check-circle-outline",
        unavailableCount > 0 ? "orange" : "green",
        "#system-unavailable",
        {
          ...(unavailableCount > 0 ? { badgeColor: "orange", badgeCount: unavailableCount } : {}),
          liveMetric: "unavailable",
          liveConfig: liveHealthConfig,
        }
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

    tiles.push(
      buildStatusTile(
        t("system.backup_title", language),
        backupSubtitle,
        isHealthyBackup ? "mdi:cloud-check-outline" : "mdi:cloud-alert-outline",
        isHealthyBackup ? "green" : "orange",
        "/config/backup",
        {
          ...(!isHealthyBackup ? { showBadge: true, badgeColor: "red" } : {}),
          liveMetric: "backup",
          liveConfig: liveHealthConfig,
        }
      )
    );
  }

  if (options?.system?.show_repairs !== false) {
    tiles.push(
      buildStatusTile(
        t("views.repairs", language),
        t("system.ha_admin", language),
        "mdi:wrench-check-outline",
        "neutral",
        "/config/repairs"
      )
    );
  }

  return tiles;
}

function buildUnifiedSystemViewConfig(options, hass, { path = "system", defaultTab = "devices" } = {}) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const maintenance = getSystemMaintenanceCollections(hass, options, vehicleDiscovery);
  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const deviceUnavailableConfig = buildDeviceCardUnavailableConfig(options, vehicleDiscovery);
  const navbarFlags = getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet);
  const statusTiles = buildSystemStatusTiles(
    options,
    hass,
    language,
    maintenance,
    liveHealthConfig
  );

  const sections = [
    {
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-system-tabs-card",
          default_tab: defaultTab === "batteries" ? "batteries" : "devices",
          status_tiles: statusTiles,
          low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
          ...liveHealthConfig,
          ...deviceUnavailableConfig,
          excluded_entities: options?.exclusions?.entities || [],
          excluded_devices: options?.exclusions?.devices || [],
          excluded_areas: options?.exclusions?.areas || [],
          excluded_labels: options?.exclusions?.labels || [],
          grid_options: { columns: "full" },
        },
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
    path,
    icon: "mdi:cog-outline",
    ...(useNavbar || path !== "system" ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the unified System view (top status row + full-width Devices / Batteries tabs
 * + native Updates & Unavailable popups).
 */
export function generateSystemView(options, hass) {
  return buildUnifiedSystemViewConfig(options, hass, { path: "system", defaultTab: "devices" });
}

/**
 * Backwards-compatible alias for legacy `system_*` bookmarks, opening the unified System
 * view with a consistent "System" title on the corresponding catalog tab.
 */
export function generateSystemDetailView(options, hass, detailMode) {
  const resolvedMode = ["devices", "batteries", "updates", "unavailable"].includes(detailMode)
    ? detailMode
    : "devices";
  return buildUnifiedSystemViewConfig(options, hass, {
    path: `system_${resolvedMode}`,
    defaultTab: resolvedMode === "batteries" ? "batteries" : "devices",
  });
}
