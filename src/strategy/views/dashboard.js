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
  const usePopups = options?.navigation?.use_popups !== false;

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
      strategy: { type: "custom:mj-home-media", options },
    },
  ];

  if (hasEnergy) {
    views.push({
      title: t("views.energy", language),
      path: "energy",
      icon: "mdi:flash",
      subview: useNavbar,
      strategy: { type: "custom:mj-home-energy", options },
    });
  }

  if (vehicles.length > 0) {
    views.push({
      title: t("views.vehicles", language),
      path: "vehicles",
      icon: "mdi:car-electric",
      subview: useNavbar,
      strategy: { type: "custom:mj-home-vehicles", options },
    });

    for (const vehicleRecord of vehicles) {
      views.push({
        title: vehicleRecord.name,
        path: `vehicle_${vehicleRecord.slug}`,
        icon: vehicleRecord.icon,
        subview: true,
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
      strategy: {
        type: "custom:mj-home-room",
        options,
        area_id: areaEntry.area_id,
      },
    });
  }

  // All subviews omit static back_path so Home Assistant's top-left back arrow uses native
  // history.back() and always returns to whichever page the user navigated from.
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
    views.push({
      title: t(secondarySpec.titleKey, language),
      path: secondarySpec.path,
      icon: secondarySpec.icon,
      subview: useNavbar,
      strategy: { type: secondarySpec.strategyType, options },
    });
  }

  const systemDetailModes = usePopups
    ? ["devices", "batteries"]
    : ["devices", "batteries", "updates", "unavailable"];
  for (const detailMode of systemDetailModes) {
    views.push({
      title: t(`views.${detailMode}`, language),
      path: `system_${detailMode}`,
      subview: true,
      strategy: {
        type: "custom:mj-home-system-detail",
        options,
        detail_mode: detailMode,
      },
    });
  }

  views.push({
    title: t("views.integrations_settings", language),
    path: "integrations_settings",
    icon: "mdi:tune-variant",
    subview: true,
    strategy: {
      type: "custom:mj-home-integrations-settings",
      options,
    },
  });

  return {
    title: options.title || t("views.home", language),
    views,
  };
}
