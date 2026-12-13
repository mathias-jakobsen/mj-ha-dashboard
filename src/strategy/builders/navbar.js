/**
 * Shared responsive first-party custom:mj-navbar-card builder included across ALL views and subviews.
 * Zero HACS dependencies: docked bottom bar on mobile/foldables with safe-area cushion,
 * floating left/right rail on tablets/desktops, and pure JS live attention badges.
 */

import { t } from "../config/translations.js";

export function buildNavbarCard(options, language, featureFlags = {}) {
  const navigationOptions = options?.navigation || {};
  if (navigationOptions.use_navbar_card === false) {
    return null;
  }

  const { hasEnergy = false, hasVehicles = false } = featureFlags;
  const basePath = `/${options.dashboard_path}`;
  const routes = [
    {
      icon: "mdi:home-outline",
      icon_selected: "mdi:home",
      label: t("views.home", language),
      url: `${basePath}/home`,
      match_root: true,
      match_prefixes: ["/room_"],
    },
    {
      icon: "mdi:speaker-multiple",
      icon_selected: "mdi:speaker-multiple",
      label: t("views.media", language),
      url: `${basePath}/media`,
    },
  ];

  if (hasEnergy) {
    routes.push({
      icon: "mdi:flash-outline",
      icon_selected: "mdi:flash",
      label: t("views.energy", language),
      url: `${basePath}/energy`,
    });
  }

  if (hasVehicles) {
    routes.push({
      icon: "mdi:car-electric-outline",
      icon_selected: "mdi:car-electric",
      label: t("views.vehicles", language),
      url: `${basePath}/vehicles`,
      match_prefixes: ["/vehicle_"],
    });
  }

  // Fifth route: clean More hub view (highlighted for More + all its children)
  // with a subtle live orange indicator dot whenever system maintenance attention is needed.
  routes.push({
    icon: "mdi:dots-horizontal-circle-outline",
    icon_selected: "mdi:dots-horizontal-circle",
    label: t("views.more", language),
    url: `${basePath}/more`,
    match_prefixes: [
      "/lights",
      "/climate",
      "/security",
      "/sensors",
      "/calendar",
      "/automations",
      "/weather",
      "/system",
    ],
    badge_kind: "system_attention",
    badge_color: "var(--warning-color, #ff9800)",
    low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
    show_updates: options?.system?.show_updates !== false,
    show_unavailable: options?.system?.show_unavailable !== false,
    excluded_entities: options?.exclusions?.entities || [],
    excluded_labels: options?.exclusions?.labels || [],
  });

  const vehicleOptions = options?.vehicles || {};
  const vehicleItems = Array.isArray(vehicleOptions.items) ? vehicleOptions.items : [];
  const vehicleDeviceIds = vehicleItems
    .map((item) => item?.device_id)
    .filter((id) => typeof id === "string" && id.trim().length > 0);
  const vehicleDeviceNames = vehicleItems
    .map((item) => item?.device_name)
    .filter((name) => typeof name === "string" && name.trim().length > 0);

  return {
    type: "custom:mj-navbar-card",
    base_path: basePath,
    desktop_position: navigationOptions.desktop_position || "left",
    desktop_min_width: Number(navigationOptions.desktop_min_width ?? 1024),
    desktop_show_labels: true,
    mobile_mode: navigationOptions.mobile_mode || "docked",
    mobile_show_labels: navigationOptions.mobile_show_labels !== false,
    show_media_player: navigationOptions.show_media_player !== false,
    media_require_area: navigationOptions.media_require_area === true,
    media_popup_hash: navigationOptions.use_bubble_popups !== false ? "#active-media" : "",
    excluded_entities: options?.exclusions?.entities || [],
    excluded_devices: options?.exclusions?.devices || [],
    excluded_areas: options?.exclusions?.areas || [],
    excluded_labels: options?.exclusions?.labels || [],
    vehicle_label: vehicleOptions.label || "vehicle",
    vehicle_device_ids: vehicleDeviceIds,
    vehicle_device_names: vehicleDeviceNames,
    routes,
  };
}

export function buildNavbarSection(options, language, featureFlags = {}, columnSpan = 3) {
  const navbarCard = buildNavbarCard(options, language, featureFlags);
  if (!navbarCard) {
    return null;
  }

  return {
    type: "grid",
    column_span: columnSpan,
    cards: [navbarCard],
  };
}
