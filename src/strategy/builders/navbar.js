/**
 * Shared responsive first-party custom:mj-navbar-card builder included across ALL views and subviews.
 * Zero HACS dependencies: docked bottom bar on mobile/foldables with safe-area cushion,
 * centered top-bar pill (or optional bottom dock / side rail) on desktops, and pure JS live attention badges.
 */

import { t } from "../config/translations.js";
import { buildSystemHealthFilterConfig } from "../helpers/system_health.js";

export function buildNavbarCard(options, language, featureFlags = {}) {
  const navigationOptions = options?.navigation || {};
  if (navigationOptions.use_navbar === false) {
    return null;
  }

  const { hasEnergy = false, hasVehicles = false } = featureFlags;
  const basePath = `/${options.dashboard_path}`;
  const routes = [
    {
      id: "home",
      locked: true,
      icon: "mdi:home-outline",
      icon_selected: "mdi:home",
      label: t("views.home", language),
      url: `${basePath}/home`,
      match_root: true,
      match_prefixes: ["/room_"],
    },
    {
      id: "media",
      icon: "mdi:speaker-multiple",
      icon_selected: "mdi:speaker-multiple",
      label: t("views.media", language),
      url: `${basePath}/media`,
    },
  ];

  if (hasEnergy) {
    routes.push({
      id: "energy",
      icon: "mdi:flash-outline",
      icon_selected: "mdi:flash",
      label: t("views.energy", language),
      url: `${basePath}/energy`,
    });
  }

  if (hasVehicles) {
    routes.push({
      id: "vehicles",
      icon: "mdi:car-electric-outline",
      icon_selected: "mdi:car-electric",
      label: t("views.vehicles", language),
      url: `${basePath}/vehicles`,
      match_prefixes: ["/vehicle_"],
    });
  }

  // Full catalog of customizable middle shortcuts for this dashboard (Home and More remain locked).
  const availableRoutes = [
    {
      id: "media",
      icon: "mdi:speaker-multiple",
      icon_selected: "mdi:speaker-multiple",
      label: t("views.media", language),
      url: `${basePath}/media`,
    },
    ...(hasEnergy
      ? [
          {
            id: "energy",
            icon: "mdi:flash-outline",
            icon_selected: "mdi:flash",
            label: t("views.energy", language),
            url: `${basePath}/energy`,
          },
        ]
      : []),
    ...(hasVehicles
      ? [
          {
            id: "vehicles",
            icon: "mdi:car-electric-outline",
            icon_selected: "mdi:car-electric",
            label: t("views.vehicles", language),
            url: `${basePath}/vehicles`,
            match_prefixes: ["/vehicle_"],
          },
        ]
      : []),
    {
      id: "lights",
      icon: "mdi:lightbulb-group-outline",
      icon_selected: "mdi:lightbulb-group",
      label: t("views.lights", language),
      url: `${basePath}/lights`,
    },
    {
      id: "climate",
      icon: "mdi:thermostat",
      icon_selected: "mdi:thermostat",
      label: t("views.climate", language),
      url: `${basePath}/climate`,
    },
    {
      id: "security",
      icon: "mdi:shield-home-outline",
      icon_selected: "mdi:shield-home",
      label: t("views.security", language),
      url: `${basePath}/security`,
    },
    {
      id: "weather",
      icon: "mdi:weather-partly-cloudy",
      icon_selected: "mdi:weather-partly-cloudy",
      label: t("views.weather", language),
      url: `${basePath}/weather`,
    },
    {
      id: "calendar",
      icon: "mdi:calendar-month-outline",
      icon_selected: "mdi:calendar-month",
      label: t("views.calendar", language),
      url: `${basePath}/calendar`,
    },
    {
      id: "todo",
      icon: "mdi:checkbox-marked-outline",
      icon_selected: "mdi:checkbox-marked",
      label: t("views.todo", language),
      url: `${basePath}/todo`,
    },
    {
      id: "sensors",
      icon: "mdi:chart-box-outline",
      icon_selected: "mdi:chart-box",
      label: t("views.sensors", language),
      url: `${basePath}/sensors`,
    },
    {
      id: "automations",
      icon: "mdi:robot-outline",
      icon_selected: "mdi:robot",
      label: t("views.automations", language),
      url: `${basePath}/automations`,
    },
  ];

  // Fifth route: clean More hub view (highlighted for More + all unpinned children)
  // with a subtle live orange indicator dot whenever system maintenance attention is needed.
  const systemHealthConfig = buildSystemHealthFilterConfig(options);
  routes.push({
    id: "more",
    locked: true,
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
      "/todo",
      "/automations",
      "/weather",
      "/system",
    ],
    badge_kind: "system_attention",
    badge_color: "var(--warning-color, #ff9800)",
    ...systemHealthConfig,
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
    page_transitions: navigationOptions.page_transitions !== false,
    desktop_position: navigationOptions.desktop_position || "top",
    desktop_min_width: Number(navigationOptions.desktop_min_width ?? 1024),
    desktop_show_labels: true,
    mobile_mode: navigationOptions.mobile_mode || "docked",
    mobile_show_labels: navigationOptions.mobile_show_labels !== false,
    show_media_player: navigationOptions.show_media_player !== false,
    media_require_area: navigationOptions.media_require_area === true,
    media_popup_hash: navigationOptions.use_popups !== false ? "#active-media" : "",
    excluded_entities: options?.exclusions?.entities || [],
    excluded_devices: options?.exclusions?.devices || [],
    excluded_areas: options?.exclusions?.areas || [],
    excluded_labels: options?.exclusions?.labels || [],
    vehicle_label: vehicleOptions.label || "vehicle",
    vehicle_device_ids: vehicleDeviceIds,
    vehicle_device_names: vehicleDeviceNames,
    admin_only: systemHealthConfig.admin_only !== false,
    routes,
    available_routes: availableRoutes,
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
