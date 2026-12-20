/**
 * Top-level dashboard configuration generator returning lazy view strategy stubs.
 * Consolidates Home and Rooms into a single unified Home view; promotes Media to a main route.
 */

import { resolveLanguage, t } from "../config/translations.js";
import { localizeAreaName } from "../helpers/localization.js";
import { getAreas, hasEnergyView, resolveWeatherEntity } from "../helpers/registries.js";
import { discoverVehicles } from "../helpers/vehicles.js";

/**
 * Generates the complete dashboard view manifest with lazy view strategies.
 *
 * @param {Object} options - Merged strategy options.
 * @param {Object} hass - Home Assistant state object.
 * @returns {{ title: string, views: Array<Object> }} Complete Lovelace dashboard config.
 */
export function generateDashboardConfig(options, hass) {
  const language = resolveLanguage(options, hass);
  const areas = getAreas(hass, options);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const useNavbar = options?.navigation?.use_navbar !== false;
  const basePath = `/${options.dashboard_path || "lovelace"}`;

  const views = [
    {
      title: options.title || t("views.home", language),
      path: "home",
      icon: "mdi:home",
      strategy: { type: "custom:mj-home-home", options },
    },
    {
      title: t("views.media", language),
      path: "media",
      icon: "mdi:speaker-multiple",
      subview: useNavbar,
      ...(useNavbar ? { back_path: `${basePath}/home` } : {}),
      strategy: { type: "custom:mj-home-media", options },
    },
  ];

  if (hasEnergy) {
    views.push({
      title: t("views.energy", language),
      path: "energy",
      icon: "mdi:flash",
      subview: useNavbar,
      ...(useNavbar ? { back_path: `${basePath}/home` } : {}),
      strategy: { type: "custom:mj-home-energy", options },
    });
  }

  if (vehicles.length > 0) {
    views.push({
      title: t("views.vehicles", language),
      path: "vehicles",
      icon: "mdi:car-electric",
      subview: useNavbar,
      ...(useNavbar ? { back_path: `${basePath}/home` } : {}),
      strategy: { type: "custom:mj-home-vehicles", options },
    });

    for (const vehicleRecord of vehicles) {
      views.push({
        title: vehicleRecord.name,
        path: `vehicle_${vehicleRecord.slug}`,
        icon: vehicleRecord.icon,
        subview: true,
        back_path: `${basePath}/vehicles`,
        strategy: {
          type: "custom:mj-home-vehicle",
          options,
          vehicle_slug: vehicleRecord.slug,
        },
      });
    }
  }

  for (const areaEntry of areas) {
    views.push({
      title: localizeAreaName(areaEntry, options, language),
      path: `room_${areaEntry.area_id}`,
      icon: areaEntry.icon || "mdi:home-outline",
      subview: true,
      back_path: `${basePath}/home`,
      strategy: {
        type: "custom:mj-home-room",
        options,
        area_id: areaEntry.area_id,
      },
    });
  }

  // Multi-entry views reachable from both Home and More omit static back_path so Home Assistant's
  // top-left back arrow uses native history.back() and returns to whichever page the user came from.
  const secondaryViewSpecs = [
    { path: "more", titleKey: "views.more", icon: "mdi:dots-horizontal-circle-outline", strategyType: "custom:mj-home-more", backPath: `${basePath}/home` },
    { path: "lights", titleKey: "views.lights", icon: "mdi:lightbulb-group-outline", strategyType: "custom:mj-home-lights", backPath: null },
    { path: "climate", titleKey: "views.climate", icon: "mdi:thermostat", strategyType: "custom:mj-home-climate", backPath: null },
    { path: "security", titleKey: "views.security", icon: "mdi:shield-home-outline", strategyType: "custom:mj-home-security", backPath: null },
    { path: "sensors", titleKey: "views.sensors", icon: "mdi:chart-box-outline", strategyType: "custom:mj-home-sensors", backPath: `${basePath}/more` },
    { path: "calendar", titleKey: "views.calendar", icon: "mdi:calendar-month-outline", strategyType: "custom:mj-home-calendar", backPath: null },
    { path: "automations", titleKey: "views.automations", icon: "mdi:robot-outline", strategyType: "custom:mj-home-automations", backPath: `${basePath}/more` },
    ...(resolveWeatherEntity(hass, options)
      ? [{ path: "weather", titleKey: "views.weather", icon: "mdi:weather-partly-cloudy", strategyType: "custom:mj-home-weather", backPath: null }]
      : []),
    { path: "system", titleKey: "views.system", icon: "mdi:cog-outline", strategyType: "custom:mj-home-system", backPath: `${basePath}/more` },
  ];

  for (const secondarySpec of secondaryViewSpecs) {
    views.push({
      title: t(secondarySpec.titleKey, language),
      path: secondarySpec.path,
      icon: secondarySpec.icon,
      subview: useNavbar,
      ...(useNavbar && secondarySpec.backPath ? { back_path: secondarySpec.backPath } : {}),
      strategy: { type: secondarySpec.strategyType, options },
    });
  }

  for (const detailMode of ["devices", "batteries", "updates", "unavailable"]) {
    const isSystemOnlyDetail = detailMode === "devices";
    views.push({
      title: t(`views.${detailMode}`, language),
      path: `system_${detailMode}`,
      subview: true,
      ...(isSystemOnlyDetail ? { back_path: `${basePath}/system` } : {}),
      strategy: {
        type: "custom:mj-home-system-detail",
        options,
        detail_mode: detailMode,
      },
    });
  }

  return {
    title: options.title || t("views.home", language),
    views,
  };
}
