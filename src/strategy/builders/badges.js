/**
 * Configurable Home view header chips builder.
 * Discovers ambient Home context (persons, weather, alarm, house mode, plus opt-in electricity
 * price, indoor climate, sun, and user-defined extra_badges) and emits `custom:mj-home-badges-card`
 * inside Home's native `view.badges` strip so users can customize visibility and order live per
 * device inside Customize Home -> Header chips while respecting YAML defaults.
 */

import { discoverEnergyPriceSetup } from "../helpers/energy.js";
import {
  getEntitiesByDomain,
  getEntityRegistryEntry,
  getPersonEntities,
  resolveEntityAreaId,
  resolveWeatherEntity,
} from "../helpers/registries.js";
import { discoverWeatherLocations } from "../helpers/weather.js";

/**
 * Builds the Home view top header badges array using `custom:mj-home-badges-card`.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {string} language - Resolved UI language code.
 * @returns {Array<Object>} Array containing the Home header badges card config (or empty array).
 */
export function buildHomeHeaderBadges(hass, options, language) {
  void language;
  const usePopups = options?.navigation?.use_popups !== false;
  const badgeOptions = options?.home?.badges || {};
  const allowUiCustomize =
    badgeOptions.allow_ui_customize !== false &&
    options?.home?.right_now?.allow_ui_customize !== false;

  const badgeEntries = [];

  // 1. Person presence badges (auto-discovered).
  const personEntities = getPersonEntities(hass, options);
  if (personEntities.length > 0 && (allowUiCustomize || badgeOptions.show_persons !== false)) {
    badgeEntries.push({
      id: "persons",
      icon: "mdi:account-group-outline",
      color: "green",
      entities: personEntities,
    });
  }

  // 2. Primary weather badge (configured or auto-discovered).
  const weatherEntityId = resolveWeatherEntity(hass, options);
  if (weatherEntityId && (allowUiCustomize || badgeOptions.show_weather !== false)) {
    badgeEntries.push({
      id: "weather",
      icon: "mdi:weather-partly-cloudy",
      color: "blue",
      entity: weatherEntityId,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#weather" }
        : { type: "navigate", navigationPath: "weather" },
      hold_action: { type: "navigate", navigationPath: "weather" },
    });
  }

  // 3. Auto-discovered alarm control panel badge.
  const alarmEntities = getEntitiesByDomain(hass, "alarm_control_panel", options);
  if (alarmEntities.length > 0 && (allowUiCustomize || badgeOptions.show_alarm !== false)) {
    badgeEntries.push({
      id: "alarm",
      icon: "mdi:shield-home-outline",
      color: "red",
      entity: alarmEntities[0],
    });
  }

  // 4. Optional house mode badge.
  const houseModeEntityId = options?.home?.house_mode_entity;
  const hasQuickScenes =
    Array.isArray(options?.home?.quick_scenes) && options.home.quick_scenes.length > 0;
  if (
    houseModeEntityId &&
    hass?.states?.[houseModeEntityId] &&
    (allowUiCustomize || badgeOptions.show_house_mode !== false)
  ) {
    badgeEntries.push({
      id: "house_mode",
      icon: "mdi:home-switch-outline",
      color: "purple",
      entity: houseModeEntityId,
      tap_action:
        usePopups && hasQuickScenes
          ? { type: "navigate", navigationPath: "#house-mode" }
          : { type: "more-info", entityId: houseModeEntityId },
    });
  }

  // 5. Opt-in electricity price chip (auto-discovered when an energy price sensor exists).
  const energySetup = discoverEnergyPriceSetup(hass, options);
  if (
    energySetup?.priceEntity &&
    hass?.states?.[energySetup.priceEntity] &&
    (allowUiCustomize || badgeOptions.show_energy_price === true)
  ) {
    badgeEntries.push({
      id: "energy_price",
      icon: "mdi:flash-outline",
      color: "amber",
      entity: energySetup.priceEntity,
      price_level_entity: energySetup.priceLevelEntity || null,
      in_cheapest_window_entity: energySetup.inCheapestWindowEntity || null,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#energy" }
        : { type: "navigate", navigationPath: "energy" },
      hold_action: { type: "navigate", navigationPath: "energy" },
    });
  }

  // 6. Opt-in indoor climate chip (average house temperature & humidity).
  const outdoorEntitySet = new Set(options?.weather?.outdoor_entities || []);
  const outdoorAreaIdSet = new Set(options?.weather?.outdoor_area_ids || []);
  const weatherDiscovery = discoverWeatherLocations(hass, options);
  const weatherDeviceIdSet = new Set(
    (weatherDiscovery?.locations || [])
      .map((loc) => getEntityRegistryEntry(hass, loc.entityId)?.device_id)
      .filter(Boolean)
  );
  const indoorSensors = getEntitiesByDomain(hass, "sensor", options).filter((entityId) => {
    if (outdoorEntitySet.has(entityId)) return false;
    const entry = getEntityRegistryEntry(hass, entityId);
    if (entry?.device_id && weatherDeviceIdSet.has(entry.device_id)) return false;
    const areaId = resolveEntityAreaId(hass, entityId);
    if (areaId && outdoorAreaIdSet.has(areaId)) return false;
    const dc = String(hass?.states?.[entityId]?.attributes?.device_class || "").toLowerCase();
    return dc === "temperature" || dc === "humidity";
  });
  const indoorTempEntities = indoorSensors.filter(
    (id) => String(hass?.states?.[id]?.attributes?.device_class || "").toLowerCase() === "temperature"
  );
  const indoorHumEntities = indoorSensors.filter(
    (id) => String(hass?.states?.[id]?.attributes?.device_class || "").toLowerCase() === "humidity"
  );
  const houseClimateEntities = getEntitiesByDomain(hass, "climate", options);
  if (
    (indoorTempEntities.length > 0 || houseClimateEntities.length > 0) &&
    (allowUiCustomize || badgeOptions.show_indoor_climate === true)
  ) {
    badgeEntries.push({
      id: "indoor_climate",
      icon: "mdi:home-thermometer-outline",
      color: "teal",
      temperature_entities: indoorTempEntities,
      humidity_entities: indoorHumEntities,
      climate_entities: houseClimateEntities,
    });
  }

  // 7. Opt-in Sun chip (next sunset / sunrise).
  if (hass?.states?.["sun.sun"] && (allowUiCustomize || badgeOptions.show_sun === true)) {
    badgeEntries.push({
      id: "sun",
      icon: "mdi:weather-sunset",
      color: "orange",
      entity: "sun.sun",
    });
  }

  // 8. Optional user-defined extra entity chips (`options.home.badges.extra_badges`).
  const rawExtras = Array.isArray(badgeOptions.extra_badges) ? badgeOptions.extra_badges : [];
  rawExtras.forEach((rawExtra, idx) => {
    const entityId = typeof rawExtra === "string" ? rawExtra : rawExtra?.entity;
    if (!entityId || !hass?.states?.[entityId]) {
      return;
    }
    const label =
      (typeof rawExtra === "object" && rawExtra?.name) ||
      hass.states[entityId]?.attributes?.friendly_name ||
      entityId;
    badgeEntries.push({
      id: `extra_${idx}`,
      entity: entityId,
      name: typeof rawExtra === "object" ? rawExtra?.name || "" : "",
      label,
      icon: (typeof rawExtra === "object" && rawExtra?.icon) || hass.states[entityId]?.attributes?.icon || "mdi:tag-outline",
      color: (typeof rawExtra === "object" && rawExtra?.color) || "primary",
      ...(typeof rawExtra === "object" && rawExtra?.navigation_path
        ? { tap_action: { type: "navigate", navigationPath: rawExtra.navigation_path } }
        : {}),
    });
  });

  if (badgeEntries.length === 0) {
    return [];
  }

  return [
    {
      type: "custom:mj-home-badges-card",
      use_device_prefs: allowUiCustomize,
      yaml_badges: {
        show_persons: badgeOptions.show_persons !== false,
        show_weather: badgeOptions.show_weather !== false,
        show_alarm: badgeOptions.show_alarm !== false,
        show_house_mode: badgeOptions.show_house_mode !== false,
        show_energy_price: badgeOptions.show_energy_price === true,
        show_indoor_climate: badgeOptions.show_indoor_climate === true,
        show_sun: badgeOptions.show_sun === true,
        order: Array.isArray(badgeOptions.order) ? badgeOptions.order : [],
      },
      badge_entries: badgeEntries,
    },
  ];
}
