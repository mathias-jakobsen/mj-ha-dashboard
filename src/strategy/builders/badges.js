/**
 * Configurable Home view header chips builder.
 * Discovers ambient, live, and alert Home context across all 19 built-in chip types (plus
 * user-defined `extra_badges`) and emits `custom:mj-home-badges-card` inside Home's native
 * `view.badges` strip so users can customize visibility and order live per device inside
 * Customize Home -> Header chips while respecting YAML defaults.
 */

import { discoverEnergyPriceSetup } from "../helpers/energy.js";
import {
  getEntitiesByDomain,
  getEntityRegistryEntry,
  getHouseLightEntities,
  getHouseMediaEntities,
  getHouseSecurityCollections,
  getPersonEntities,
  resolveEntityAreaId,
  resolveWeatherEntity,
} from "../helpers/registries.js";
import { buildSystemHealthFilterConfig, canViewSystemAdmin } from "../helpers/system_health.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { discoverWeatherLocations, isWeatherRadarCameraEntity } from "../helpers/weather.js";

const ACCESS_COVER_DEVICE_CLASSES = new Set(["garage", "gate", "door"]);

export function collectCameraDetectionEntities(hass, options, cameraEntities, vehicleEntityIdSet) {
  if (!cameraEntities.length) {
    return [];
  }
  const cameraDeviceIds = new Set(
    cameraEntities
      .map((cameraId) => getEntityRegistryEntry(hass, cameraId)?.device_id)
      .filter(Boolean)
  );
  if (cameraDeviceIds.size === 0) {
    return [];
  }

  const allBinarySensors = getEntitiesByDomain(hass, "binary_sensor", options, {
    excludedVehicleEntitySet: vehicleEntityIdSet,
  });

  return allBinarySensors.filter((sensorId) => {
    const entry = getEntityRegistryEntry(hass, sensorId);
    if (!entry?.device_id || !cameraDeviceIds.has(entry.device_id)) {
      return false;
    }
    const lowerId = sensorId.toLowerCase();
    const deviceClass = hass?.states?.[sensorId]?.attributes?.device_class || "";
    if (lowerId.includes("sleep") || lowerId.includes("online") || lowerId.includes("connectivity")) {
      return false;
    }
    return (
      ["motion", "occupancy", "presence", "moving", "sound"].includes(deviceClass) ||
      lowerId.endsWith("_person") ||
      lowerId.endsWith("_vehicle") ||
      lowerId.endsWith("_animal") ||
      lowerId.endsWith("_motion")
    );
  });
}

/**
 * Builds the Home view top header badges array using `custom:mj-home-badges-card`.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {string} language - Resolved UI language code.
 * @returns {Array<Object>} Array containing the Home header badges card config (or empty array).
 */
export function buildHomeHeaderBadges(hass, options, language, sharedContext = null) {
  void language;
  const usePopups = options?.navigation?.use_popups !== false;
  const badgeOptions = options?.home?.badges || {};
  const allowUiCustomize =
    badgeOptions.allow_ui_customize !== false &&
    options?.home?.right_now?.allow_ui_customize !== false;

  const badgeEntries = [];

  const vehicleDiscovery = sharedContext?.vehicleDiscovery || discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const weatherDiscovery = sharedContext?.weatherDiscovery || discoverWeatherLocations(hass, options);
  const weatherDeviceIdSet = new Set(
    (weatherDiscovery?.locations || [])
      .map((loc) => getEntityRegistryEntry(hass, loc.entityId)?.device_id)
      .filter(Boolean)
  );

  // 1. Person presence badges (default visible).
  const personEntities = getPersonEntities(hass, options);
  if (personEntities.length > 0 && (allowUiCustomize || badgeOptions.show_persons !== false)) {
    badgeEntries.push({
      id: "persons",
      icon: "mdi:account-group-outline",
      color: "green",
      entities: personEntities,
    });
  }

  // 2. Primary weather badge (default visible).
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

  // 3. Auto-discovered alarm control panel badge (default visible when panel exists).
  const alarmEntities = getEntitiesByDomain(hass, "alarm_control_panel", options);
  if (alarmEntities.length > 0 && (allowUiCustomize || badgeOptions.show_alarm !== false)) {
    badgeEntries.push({
      id: "alarm",
      icon: "mdi:shield-home-outline",
      color: "red",
      entity: alarmEntities[0],
    });
  }

  // 4. Optional house mode badge (default visible when configured).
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

  // 5. Contextual Rain & Weather warnings chip (default visible, appears only when raining/soon or warning active).
  if (weatherEntityId && (allowUiCustomize || badgeOptions.show_rain !== false)) {
    badgeEntries.push({
      id: "rain",
      icon: "mdi:weather-rainy",
      color: "blue",
      entity: weatherEntityId,
      home_weather_entity: options?.weather?.entity || null,
      locations: options?.weather?.locations || [],
      min_level: options?.weather?.home_alert_min_level || "yellow",
      excluded_entities: options?.exclusions?.entities || [],
      excluded_labels: options?.exclusions?.labels || [],
      vehicle_label: options?.vehicles?.label || "vehicle",
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#weather" }
        : { type: "navigate", navigationPath: "weather" },
      hold_action: { type: "navigate", navigationPath: "weather" },
    });
  }

  // 6. Opt-in Lights chip.
  const houseLightEntities =
    sharedContext?.houseLightEntities || getHouseLightEntities(hass, options, vehicleEntityIdSet);
  if (houseLightEntities.length > 0 && (allowUiCustomize || badgeOptions.show_lights === true)) {
    badgeEntries.push({
      id: "lights",
      icon: "mdi:lightbulb-on-outline",
      color: "amber",
      entities: houseLightEntities,
      master_entity: options?.lighting?.all_lights_entity || null,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#active-lights" }
        : { type: "navigate", navigationPath: "lights" },
      hold_action: { type: "navigate", navigationPath: "lights" },
    });
  }

  // 7. Opt-in Electricity price chip.
  const energySetup = sharedContext?.energySetup || discoverEnergyPriceSetup(hass, options);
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

  // 8. Opt-in Indoor climate chip.
  const outdoorEntitySet = new Set(options?.weather?.outdoor_entities || []);
  const outdoorAreaIdSet = new Set(options?.weather?.outdoor_area_ids || []);
  const indoorSensors = getEntitiesByDomain(hass, "sensor", options, {
    excludedVehicleEntitySet: vehicleEntityIdSet,
  }).filter((entityId) => {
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
  const houseClimateEntities =
    sharedContext?.houseClimateEntities ||
    getEntitiesByDomain(hass, "climate", options, {
      excludedVehicleEntitySet: vehicleEntityIdSet,
    });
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

  // 9. Opt-in Security & access chip.
  const securityCollections =
    sharedContext?.securityCollections ||
    getHouseSecurityCollections(hass, options, vehicleEntityIdSet);
  const houseLockEntities = securityCollections.locks;
  const houseDoorWindowEntities = securityCollections.doorsWindows;
  const houseAlertEntities = securityCollections.alerts;
  const houseExtraSecurityEntities = securityCollections.extraEntities;
  const houseCameraEntities =
    sharedContext?.houseCameraEntities ||
    getEntitiesByDomain(hass, "camera", options, {
      excludedVehicleEntitySet: vehicleEntityIdSet,
    }).filter((cameraId) => !isWeatherRadarCameraEntity(hass, cameraId, weatherDeviceIdSet));

  if (
    (houseLockEntities.length > 0 ||
      houseDoorWindowEntities.length > 0 ||
      alarmEntities.length > 0 ||
      houseAlertEntities.length > 0 ||
      houseExtraSecurityEntities.length > 0) &&
    (allowUiCustomize || badgeOptions.show_security === true)
  ) {
    badgeEntries.push({
      id: "security",
      icon: "mdi:shield-check-outline",
      color: "green",
      locks: houseLockEntities,
      doors_windows: houseDoorWindowEntities,
      alerts: houseAlertEntities,
      extra_entities: houseExtraSecurityEntities,
      alarms: alarmEntities,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#security" }
        : { type: "navigate", navigationPath: "security" },
      hold_action: { type: "navigate", navigationPath: "security" },
    });
  }

  // 10. Opt-in Calendar chip.
  const houseCalendarEntities =
    sharedContext?.houseCalendarEntities ||
    getEntitiesByDomain(hass, "calendar", options, {
      excludedVehicleEntitySet: vehicleEntityIdSet,
    });
  if (houseCalendarEntities.length > 0 && (allowUiCustomize || badgeOptions.show_calendar === true)) {
    badgeEntries.push({
      id: "calendar",
      icon: "mdi:calendar-clock",
      color: "purple",
      entities: houseCalendarEntities,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#calendar" }
        : { type: "navigate", navigationPath: "calendar" },
      hold_action: { type: "navigate", navigationPath: "calendar" },
    });
  }

  // 11. Opt-in To-do list chip (links directly to standalone To-do page; hold opens #todo popup).
  const houseTodoEntities =
    sharedContext?.houseTodoEntities ||
    getEntitiesByDomain(hass, "todo", options, {
      excludedVehicleEntitySet: vehicleEntityIdSet,
    });
  if (houseTodoEntities.length > 0 && (allowUiCustomize || badgeOptions.show_todo === true)) {
    badgeEntries.push({
      id: "todo",
      icon: "mdi:checkbox-marked-outline",
      color: "primary",
      entities: houseTodoEntities,
      todo_options: options?.todo || {},
      tap_action: { type: "navigate", navigationPath: "todo" },
      hold_action: usePopups
        ? { type: "navigate", navigationPath: "#todo" }
        : { type: "navigate", navigationPath: "todo" },
    });
  }

  // 12. Opt-in Sun chip (next sunset / sunrise).
  if (hass?.states?.["sun.sun"] && (allowUiCustomize || badgeOptions.show_sun === true)) {
    badgeEntries.push({
      id: "sun",
      icon: "mdi:weather-sunset",
      color: "orange",
      entity: "sun.sun",
    });
  }

  // 13. Opt-in contextual Media chip (shown only when actively playing / within pause grace).
  const houseMediaEntities =
    sharedContext?.houseMediaEntities || getHouseMediaEntities(hass, options, vehicleEntityIdSet);
  if (houseMediaEntities.length > 0 && (allowUiCustomize || badgeOptions.show_media === true)) {
    badgeEntries.push({
      id: "media",
      icon: "mdi:speaker-play",
      color: "green",
      entities: houseMediaEntities,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#active-media" }
        : { type: "navigate", navigationPath: "media" },
      hold_action: { type: "navigate", navigationPath: "media" },
    });
  }

  // 14. Opt-in contextual Heating chip (shown only when actively heating).
  if (houseClimateEntities.length > 0 && (allowUiCustomize || badgeOptions.show_heating === true)) {
    badgeEntries.push({
      id: "heating",
      icon: "mdi:fire",
      color: "red",
      entities: houseClimateEntities,
    });
  }

  // 15. Opt-in Blinds / Covers chip.
  const houseCoverEntities =
    sharedContext?.houseCoverEntities ||
    getEntitiesByDomain(hass, "cover", options, {
      excludedVehicleEntitySet: vehicleEntityIdSet,
    }).filter((coverId) => {
      const dc = String(hass?.states?.[coverId]?.attributes?.device_class || "").toLowerCase();
      return !ACCESS_COVER_DEVICE_CLASSES.has(dc);
    });
  if (houseCoverEntities.length > 0 && (allowUiCustomize || badgeOptions.show_covers === true)) {
    badgeEntries.push({
      id: "covers",
      icon: "mdi:blinds",
      color: "blue",
      entities: houseCoverEntities,
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#covers" }
        : { type: "navigate", navigationPath: "home" },
    });
  }

  // 16. Opt-in Cameras chip.
  if (houseCameraEntities.length > 0 && (allowUiCustomize || badgeOptions.show_cameras === true)) {
    badgeEntries.push({
      id: "cameras",
      icon: "mdi:cctv",
      color: "indigo",
      entities: houseCameraEntities,
      detection_entities:
        sharedContext?.cameraDetectionEntities ||
        collectCameraDetectionEntities(hass, options, houseCameraEntities, vehicleEntityIdSet),
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#cameras" }
        : { type: "navigate", navigationPath: "security" },
      hold_action: { type: "navigate", navigationPath: "security" },
    });
  }

  // 17. Opt-in contextual Active appliances chip (fans, humidifiers, vacuums, lawn mowers).
  const applianceEntities = [
    ...getEntitiesByDomain(hass, "vacuum", options, { excludedVehicleEntitySet: vehicleEntityIdSet }),
    ...getEntitiesByDomain(hass, "lawn_mower", options, { excludedVehicleEntitySet: vehicleEntityIdSet }),
    ...getEntitiesByDomain(hass, "fan", options, { excludedVehicleEntitySet: vehicleEntityIdSet }),
    ...getEntitiesByDomain(hass, "humidifier", options, { excludedVehicleEntitySet: vehicleEntityIdSet }),
  ];
  if (applianceEntities.length > 0 && (allowUiCustomize || badgeOptions.show_appliances === true)) {
    badgeEntries.push({
      id: "appliances",
      icon: "mdi:robot-vacuum",
      color: "teal",
      entities: applianceEntities,
    });
  }

  // 18. Opt-in Vehicles chip.
  if (vehicles.length > 0 && (allowUiCustomize || badgeOptions.show_vehicles === true)) {
    badgeEntries.push({
      id: "vehicles",
      icon: vehicles[0]?.icon || "mdi:car-electric-outline",
      color: "blue",
      vehicles: vehicles.map((vehicleRecord) => ({
        name: vehicleRecord.name,
        slug: vehicleRecord.slug,
        icon: vehicleRecord.icon,
        battery: vehicleRecord.slots?.battery || null,
        plug: vehicleRecord.slots?.plug || null,
        charging: vehicleRecord.slots?.charging || null,
        climate: vehicleRecord.slots?.climate || null,
        lock: vehicleRecord.slots?.primaryLock || null,
        doors_windows: vehicleRecord.slots?.securityDoorsAndWindows || [],
      })),
      use_popups: usePopups,
    });
  }

  // 19. Opt-in contextual System health chip (shown only when issues exist; admin-gated by default).
  if (canViewSystemAdmin(hass, options) && (allowUiCustomize || badgeOptions.show_system === true)) {
    badgeEntries.push({
      id: "system",
      icon: "mdi:heart-pulse",
      color: "red",
      ...buildSystemHealthFilterConfig(options, vehicleDiscovery),
      tap_action: usePopups
        ? { type: "navigate", navigationPath: "#system-attention" }
        : { type: "navigate", navigationPath: "system" },
      hold_action: { type: "navigate", navigationPath: "system" },
    });
  }

  // 20. Optional user-defined extra entity chips (`options.home.badges.extra_badges`).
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
      icon:
        (typeof rawExtra === "object" && rawExtra?.icon) ||
        hass.states[entityId]?.attributes?.icon ||
        "mdi:tag-outline",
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
        show_rain: badgeOptions.show_rain !== false,
        show_energy_price: badgeOptions.show_energy_price === true,
        show_indoor_climate: badgeOptions.show_indoor_climate === true,
        show_sun: badgeOptions.show_sun === true,
        show_lights: badgeOptions.show_lights === true,
        show_security: badgeOptions.show_security === true,
        show_media: badgeOptions.show_media === true,
        show_calendar: badgeOptions.show_calendar === true,
        show_todo: badgeOptions.show_todo === true,
        show_vehicles: badgeOptions.show_vehicles === true,
        show_covers: badgeOptions.show_covers === true,
        show_heating: badgeOptions.show_heating === true,
        show_cameras: badgeOptions.show_cameras === true,
        show_appliances: badgeOptions.show_appliances === true,
        show_system: badgeOptions.show_system === true,
        order: Array.isArray(badgeOptions.order) ? badgeOptions.order : [],
      },
      badge_entries: badgeEntries,
    },
  ];
}
