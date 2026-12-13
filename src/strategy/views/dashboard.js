/**
 * Top-level dashboard configuration generator returning lazy view strategy stubs.
 * Consolidates Home and Rooms into a single unified Home view; promotes Media to a main route.
 */

import { resolveLanguage, t } from "../config/translations.js";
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
  const useNavbarCard = options?.navigation?.use_navbar_card !== false;
  const basePath = `/${options.dashboard_path}`;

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
      subview: useNavbarCard,
      strategy: { type: "custom:mj-home-media", options },
    },
  ];

  if (hasEnergy) {
    views.push({
      title: t("views.energy", language),
      path: "energy",
      icon: "mdi:flash",
      subview: useNavbarCard,
      strategy: { type: "custom:mj-home-energy", options },
    });
  }

  if (vehicles.length > 0) {
    views.push({
      title: t("views.vehicles", language),
      path: "vehicles",
      icon: "mdi:car-electric",
      subview: useNavbarCard,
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
      title: areaEntry.name,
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

  const secondaryViewSpecs = [
    { path: "more", titleKey: "views.more", icon: "mdi:dots-horizontal-circle-outline", strategyType: "custom:mj-home-more" },
    { path: "lights", titleKey: "views.lights", icon: "mdi:lightbulb-group-outline", strategyType: "custom:mj-home-lights" },
    { path: "climate", titleKey: "views.climate", icon: "mdi:thermostat", strategyType: "custom:mj-home-climate" },
    { path: "security", titleKey: "views.security", icon: "mdi:shield-home-outline", strategyType: "custom:mj-home-security" },
    { path: "sensors", titleKey: "views.sensors", icon: "mdi:chart-box-outline", strategyType: "custom:mj-home-sensors" },
    { path: "calendar", titleKey: "views.calendar", icon: "mdi:calendar-month-outline", strategyType: "custom:mj-home-calendar" },
    { path: "automations", titleKey: "views.automations", icon: "mdi:robot-outline", strategyType: "custom:mj-home-automations" },
    ...(resolveWeatherEntity(hass, options)
      ? [{ path: "weather", titleKey: "views.weather", icon: "mdi:weather-partly-cloudy", strategyType: "custom:mj-home-weather" }]
      : []),
    { path: "system", titleKey: "views.system", icon: "mdi:cog-outline", strategyType: "custom:mj-home-system" },
  ];

  for (const secondarySpec of secondaryViewSpecs) {
    const viewEntry = {
      title: t(secondarySpec.titleKey, language),
      path: secondarySpec.path,
      icon: secondarySpec.icon,
      subview: useNavbarCard,
      strategy: { type: secondarySpec.strategyType, options },
    };
    if (useNavbarCard && secondarySpec.path !== "more") {
      viewEntry.back_path = `${basePath}/more`;
    }
    views.push(viewEntry);
  }

  for (const detailMode of ["devices", "batteries", "updates", "unavailable"]) {
    views.push({
      title: t(`views.${detailMode}`, language),
      path: `system_${detailMode}`,
      subview: true,
      back_path: detailMode === "devices" ? `${basePath}/more` : `${basePath}/system`,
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
