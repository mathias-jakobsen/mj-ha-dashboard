/**
 * Unified Home view (v14): Calm, dynamic Home with responsive mobile/tablet top-strip + desktop 2+1 layout.
 * - Mobile & tablet (< 1024px): Frameless custom:mj-quick-launcher-card (layout: "grid", column_span: 3)
 *   positioned at the top (4-col Bento grid on tablet, 2-col on phone) above full-width Floors & Areas
 *   (4 room cards per row on tablet, 2 per row on phone) — eliminating empty right-column whitespace.
 * - Desktop (>= 1024px): Balanced 2 + 1 layout:
 *   - Left (column_span: 2): Consolidated Floors & Areas (4 room cards per row) in HA's exact registry order.
 *   - Right (column_span: 1): Dedicated "Right now" live overview Bento sidebar (layout: "sidebar").
 * - Short-tap opens focused native popups (#active-lights, #active-media, #energy, #covers, #cameras, #vehicle-preheat, #system-attention);
 *   long-press executes direct actions (turn off all lights, pause media, close/open blinds, lock vehicle, full view).
 */

import { resolveLanguage, t } from "../config/translations.js";
import { buildHomeHeaderBadges } from "../builders/badges.js";
import { buildAreaCard, buildEmptyStateCard } from "../builders/cards.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard } from "../builders/navbar.js";
import {
  buildActiveLightsPopup,
  buildActiveMediaPopup,
  buildCalendarPopup,
  buildCamerasPopup,
  buildCoversPopup,
  buildEnergyPopup,
  buildHouseModePopup,
  buildOverlayFooterSection,
  buildSecurityPopup,
  buildSystemAttentionPopup,
  buildSystemUnavailablePopup,
  buildSystemUpdatesPopup,
  buildTodoPopup,
  buildVehiclePreheatPopup,
  buildWeatherPopup,
  isPopupsEnabled,
} from "../builders/popups.js";
import {
  getAreasByFloor,
  getEntitiesByDomain,
  getEntityRegistryEntry,
  getHouseLightEntities,
  getHouseMediaEntities,
  getHouseSecurityCollections,
  hasEnergyView,
  resolveEntityAreaId,
  resolveFloorIcon,
  resolveWeatherEntity,
} from "../helpers/registries.js";
import { discoverEnergyPriceSetup } from "../helpers/energy.js";
import { discoverDynamicAreas } from "../helpers/integrations.js";
import { localizeFloorName } from "../helpers/localization.js";
import { buildSystemHealthFilterConfig } from "../helpers/system_health.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { orCondition, screenCondition, stateCondition } from "../helpers/visibility.js";
import {
  discoverWeatherLocations,
  isWeatherRadarCameraEntity,
  resolveHomeStaticWeatherEntity,
} from "../helpers/weather.js";

const ACCESS_COVER_DEVICE_CLASSES = new Set(["garage", "gate", "door"]);

function collectCameraDetectionEntities(hass, options, cameraEntities, vehicleEntityIdSet) {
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

function buildDynamicHomeLauncherItems(hass, options, context) {
  const {
    houseLightEntities,
    houseMediaEntities,
    houseCoverEntities,
    houseClimateEntities,
    houseCameraEntities,
    cameraDetectionEntities,
    houseCalendarEntities,
    houseTodoEntities,
    houseAlertEntities,
    houseLockEntities,
    houseDoorWindowEntities,
    houseAlarmEntities,
    houseSecurityExtraEntities,
    vehicles,
    vehicleDiscovery,
  } = context;

  const energySetup = discoverEnergyPriceSetup(hass, options);
  const usePopups = isPopupsEnabled(options);
  const items = [];

  if (houseLightEntities.length > 0) {
    items.push({
      kind: "active_lights",
      entities: houseLightEntities,
      master_entity: options?.lighting?.all_lights_entity || null,
      always_show: true,
      navigation_path: usePopups ? "#active-lights" : "lights",
      inactive_navigation_path: "lights",
    });
  }

  if (houseMediaEntities.length > 0) {
    items.push({
      kind: "active_media",
      entities: houseMediaEntities,
      navigation_path: usePopups ? "#active-media" : "media",
    });
  }

  if (options?.home?.show_attention_section !== false) {
    if (houseAlertEntities.length > 0) {
      items.push({
        kind: "alerts",
        entities: houseAlertEntities,
        navigation_path: usePopups ? "#security" : "security",
        hold_navigation_path: "security",
      });
    }
    if (resolveWeatherEntity(hass, options)) {
      items.push({
        kind: "weather_alerts",
        home_weather_entity: options?.weather?.entity || null,
        locations: options?.weather?.locations || [],
        min_level: options?.weather?.home_alert_min_level || "yellow",
        excluded_entities: options?.exclusions?.entities || [],
        excluded_labels: options?.exclusions?.labels || [],
        vehicle_label: options?.vehicles?.label || "vehicle",
        navigation_path: usePopups ? "#weather" : "weather",
        hold_navigation_path: "weather",
      });
    }
    items.push({
      kind: "system_attention",
      ...buildSystemHealthFilterConfig(options, vehicleDiscovery),
      navigation_path: usePopups ? "#system-attention" : "system",
      hold_navigation_path: "system",
    });
  }

  if (vehicles.length > 0) {
    const vehicleAttentionSpecs = vehicles.map((vehicleRecord) => ({
      name: vehicleRecord.name,
      slug: vehicleRecord.slug,
      icon: vehicleRecord.icon,
      battery: vehicleRecord.slots?.battery || null,
      range: vehicleRecord.slots?.range || null,
      location: vehicleRecord.slots?.location || null,
      plug: vehicleRecord.slots?.plug || null,
      charging: vehicleRecord.slots?.charging || null,
      charge_power: vehicleRecord.slots?.chargePower || null,
      charge_time: vehicleRecord.slots?.chargeTimeRemaining || null,
      charge_limit_min: vehicleRecord.slots?.chargeLimitMin || null,
      charge_limit_max: vehicleRecord.slots?.chargeLimitMax || null,
      time_to_arrival: vehicleRecord.slots?.timeToArrival || null,
      distance_to_arrival: vehicleRecord.slots?.distanceToArrival || null,
      climate: vehicleRecord.slots?.climate || null,
      lock: vehicleRecord.slots?.primaryLock || null,
      doors_windows: vehicleRecord.slots?.securityDoorsAndWindows || [],
    }));
    items.push({
      kind: "vehicles_attention",
      vehicles: vehicleAttentionSpecs,
      low_battery_threshold: Number(options?.home?.ev_low_battery_threshold ?? 35),
      climate_min_zone_minutes: Number(options?.home?.vehicle_climate_min_zone_minutes ?? 10),
      price_level_entity: energySetup.priceLevelEntity || null,
      in_cheapest_window_entity: energySetup.inCheapestWindowEntity || null,
    });

    const weatherEntityId = resolveHomeStaticWeatherEntity(hass, options);
    const preheatSpecs = vehicles.map((vehicleRecord) => {
      const slots = vehicleRecord.slots || {};
      const preheatButton = (slots.climateControls || []).find(
        (entityId) => entityId.startsWith("button.") && hass?.states?.[entityId]
      );
      return {
        name: vehicleRecord.name,
        slug: vehicleRecord.slug,
        location: slots.location || null,
        climate: slots.climate || null,
        hvac_binary: slots.hvacBinary || null,
        preheat_button: preheatButton || null,
      };
    });
    if (weatherEntityId && preheatSpecs.some((spec) => spec.climate || spec.preheat_button)) {
      items.push({
        kind: "vehicle_preheat",
        weather_entity: weatherEntityId,
        temp_threshold: Number(options?.home?.preheat_temp_threshold ?? 5),
        morning_start: options?.home?.preheat_morning_start || "05:30",
        morning_end: options?.home?.preheat_morning_end || "09:30",
        calendar_window_minutes: Number(options?.home?.preheat_calendar_window_minutes ?? 90),
        calendar_entities: houseCalendarEntities,
        vehicles: preheatSpecs,
        navigation_path: usePopups ? "#vehicle-preheat" : "vehicles",
      });
    }
  }

  if (houseCalendarEntities.length > 0) {
    items.push({
      kind: "calendar",
      entities: houseCalendarEntities,
      todo_entities: houseTodoEntities,
      navigation_path: usePopups ? "#calendar" : "calendar",
      hold_navigation_path: "calendar",
    });
  }

  if (houseTodoEntities.length > 0) {
    items.push({
      kind: "todo_list",
      entities: houseTodoEntities,
      navigation_path: usePopups ? "#todo" : "calendar",
      hold_navigation_path: "calendar",
    });
  }

  const primaryWeatherEntityId = resolveWeatherEntity(hass, options);
  if (primaryWeatherEntityId) {
    items.push({
      kind: "weather_now",
      weather_entity: primaryWeatherEntityId,
      home_weather_entity: options?.weather?.entity || null,
      locations: options?.weather?.locations || [],
      min_level: options?.weather?.home_alert_min_level || "yellow",
      excluded_entities: options?.exclusions?.entities || [],
      excluded_labels: options?.exclusions?.labels || [],
      vehicle_label: options?.vehicles?.label || "vehicle",
      navigation_path: usePopups ? "#weather" : "weather",
      hold_navigation_path: "weather",
    });
    items.push({
      kind: "rain_now",
      weather_entity: primaryWeatherEntityId,
      home_weather_entity: options?.weather?.entity || null,
      navigation_path: usePopups ? "#weather" : "weather",
      hold_navigation_path: "weather",
    });
  }

  if (houseClimateEntities.length > 0) {
    items.push({
      kind: "heating",
      entities: houseClimateEntities,
      navigation_path: "climate",
    });
  }

  if (energySetup.priceEntity && hass?.states?.[energySetup.priceEntity]) {
    items.push({
      kind: "energy_price",
      entity: energySetup.priceEntity,
      price_level_entity: energySetup.priceLevelEntity || null,
      remaining_lowest_entity: energySetup.remainingLowestEntity || null,
      cheapest_window_entity: energySetup.cheapestWindowEntity || null,
      in_cheapest_window_entity: energySetup.inCheapestWindowEntity || null,
      navigation_path: usePopups ? "#energy" : "energy",
      hold_navigation_path: "energy",
    });
  }

  // Contextual indoor air quality / high humidity alert AND always-available Indoor climate tile.
  const outdoorEntitySet = new Set(options?.weather?.outdoor_entities || []);
  const outdoorAreaIdSet = new Set(options?.weather?.outdoor_area_ids || []);
  const weatherDiscovery = discoverWeatherLocations(hass, options);
  const weatherDeviceIdSet = new Set(
    (weatherDiscovery?.locations || [])
      .map((locationRecord) => getEntityRegistryEntry(hass, locationRecord.entityId)?.device_id)
      .filter(Boolean)
  );
  const indoorSensors = getEntitiesByDomain(hass, "sensor", options, {
    excludedVehicleEntitySet: context.vehicleEntityIdSet,
  }).filter((entityId) => {
    if (outdoorEntitySet.has(entityId)) {
      return false;
    }
    const entityEntry = getEntityRegistryEntry(hass, entityId);
    if (entityEntry?.device_id && weatherDeviceIdSet.has(entityEntry.device_id)) {
      return false;
    }
    const areaId = resolveEntityAreaId(hass, entityId);
    if (areaId && outdoorAreaIdSet.has(areaId)) {
      return false;
    }
    const deviceClass = String(hass?.states?.[entityId]?.attributes?.device_class || "").toLowerCase();
    return ["temperature", "pm25", "aqi", "carbon_dioxide", "humidity"].includes(deviceClass);
  });
  const indoorTempSensors = indoorSensors.filter(
    (entityId) => String(hass?.states?.[entityId]?.attributes?.device_class || "").toLowerCase() === "temperature"
  );
  const indoorHumiditySensors = indoorSensors.filter(
    (entityId) => String(hass?.states?.[entityId]?.attributes?.device_class || "").toLowerCase() === "humidity"
  );
  const indoorAirSensors = indoorSensors.filter((entityId) => {
    const dc = String(hass?.states?.[entityId]?.attributes?.device_class || "").toLowerCase();
    return ["pm25", "aqi", "carbon_dioxide", "humidity"].includes(dc);
  });

  if (indoorTempSensors.length > 0 || houseClimateEntities.length > 0) {
    items.push({
      kind: "indoor_climate",
      temperature_entities: indoorTempSensors,
      humidity_entities: indoorHumiditySensors,
      climate_entities: houseClimateEntities,
      navigation_path: "climate",
    });
  }

  if (
    houseLockEntities.length > 0 ||
    houseDoorWindowEntities.length > 0 ||
    houseAlarmEntities.length > 0 ||
    houseAlertEntities.length > 0 ||
    houseSecurityExtraEntities.length > 0
  ) {
    items.push({
      kind: "security_status",
      locks: houseLockEntities,
      doors_windows: houseDoorWindowEntities,
      alarms: houseAlarmEntities,
      alerts: houseAlertEntities,
      extra_entities: houseSecurityExtraEntities,
      cameras: houseCameraEntities,
      navigation_path: usePopups ? "#security" : "security",
      hold_navigation_path: "security",
    });
  }
  const houseFanEntities = getEntitiesByDomain(hass, "fan", options, {
    excludedVehicleEntitySet: context.vehicleEntityIdSet,
  });
  if (indoorAirSensors.length > 0) {
    items.push({
      kind: "indoor_air",
      entities: indoorAirSensors,
      fan_entities: houseFanEntities,
      pm25_threshold: Number(options?.home?.air_quality_pm25_threshold ?? 25),
      co2_threshold: Number(options?.home?.air_quality_co2_threshold ?? 1000),
      humidity_threshold: Number(options?.home?.high_humidity_threshold ?? 72),
    });
  }

  // Contextual active appliances (air purifiers/fans, robot vacuums, lawn mowers — surfaces ONLY while actively running).
  const activeApplianceEntities = [
    ...houseFanEntities,
    ...getEntitiesByDomain(hass, "vacuum", options, {
      excludedVehicleEntitySet: context.vehicleEntityIdSet,
    }),
    ...getEntitiesByDomain(hass, "lawn_mower", options, {
      excludedVehicleEntitySet: context.vehicleEntityIdSet,
    }),
  ];
  if (activeApplianceEntities.length > 0) {
    items.push({
      kind: "active_appliances",
      entities: activeApplianceEntities,
    });
  }

  if (houseCoverEntities.length > 0) {
    items.push({
      kind: "covers",
      entities: houseCoverEntities,
      navigation_path: usePopups ? "#covers" : "climate",
    });
  }

  if (houseCameraEntities.length > 0) {
    items.push({
      kind: "cameras",
      entities: houseCameraEntities,
      detection_entities: cameraDetectionEntities,
      navigation_path: usePopups ? "#cameras" : "security",
      hold_navigation_path: "security",
    });
  }

  const userShortcuts = Array.isArray(options?.home?.quick_launcher)
    ? options.home.quick_launcher
    : [];
  if (userShortcuts.length > 0) {
    items.push(...userShortcuts);
  }

  return items;
}

/**
 * Builds the consolidated Floors & Areas card list in Home Assistant's exact floor/area registry order.
 */
function buildFloorHeadingBadges(hass, options, language, floorGroup, dynamicAreas, houseLightEntities) {
  const floorId = floorGroup?.floor?.floor_id;
  const floorScope =
    dynamicAreas?.enabled && floorId
      ? dynamicAreas.scopesByKey.get(`floor:${floorId}`) || null
      : null;
  const badges = [];

  if (floorScope?.temperatureSensor && hass?.states?.[floorScope.temperatureSensor]) {
    badges.push({
      type: "entity",
      entity: floorScope.temperatureSensor,
      color: "red",
      tap_action: { action: "more-info" },
    });
  }
  if (floorScope?.humiditySensor && hass?.states?.[floorScope.humiditySensor]) {
    badges.push({
      type: "entity",
      entity: floorScope.humiditySensor,
      color: "light-blue",
      tap_action: { action: "more-info" },
    });
  }

  const floorAreaIds = new Set((floorGroup?.areas || []).map((area) => area.area_id));
  const floorSmartLight =
    floorScope?.lights?.all && hass?.states?.[floorScope.lights.all]
      ? floorScope.lights.all
      : null;
  const floorPhysicalLights = (houseLightEntities || []).filter((entityId) => {
    const areaId = resolveEntityAreaId(hass, entityId);
    return Boolean(areaId && floorAreaIds.has(areaId));
  });

  if (floorSmartLight) {
    badges.push({
      type: "button",
      text: t("rooms.turn_off_area_lights", language),
      icon: "mdi:lightbulb-off-outline",
      visibility: [stateCondition(floorSmartLight, "on")],
      tap_action: {
        action: "perform-action",
        perform_action: "light.turn_off",
        target: { entity_id: floorSmartLight },
      },
    });
  } else if (floorPhysicalLights.length > 0) {
    badges.push({
      type: "button",
      text: t("rooms.turn_off_area_lights", language),
      icon: "mdi:lightbulb-off-outline",
      visibility: [orCondition(floorPhysicalLights.map((lightId) => stateCondition(lightId, "on")))],
      tap_action: {
        action: "perform-action",
        perform_action: "light.turn_off",
        target: { entity_id: floorPhysicalLights },
      },
    });
  }

  return badges.length > 0 ? badges : undefined;
}

function buildFloorsAreasCards(hass, options, language, houseLightEntities = []) {
  const { floorGroups, unassignedAreas } = getAreasByFloor(hass, options);
  const dynamicAreas = discoverDynamicAreas(hass, options);
  const cards = [];

  for (const floorGroup of floorGroups) {
    const floorEntry = floorGroup.floor;
    const floorBadges = buildFloorHeadingBadges(
      hass,
      options,
      language,
      floorGroup,
      dynamicAreas,
      houseLightEntities
    );
    cards.push(
      buildSectionHeading(
        localizeFloorName(floorEntry, options, language),
        resolveFloorIcon(floorEntry),
        floorBadges ? { badges: floorBadges } : {}
      ),
      ...floorGroup.areas.map((areaEntry) => buildAreaCard(areaEntry, options, language))
    );
  }

  if (unassignedAreas.length > 0) {
    cards.push(
      buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group"),
      ...unassignedAreas.map((areaEntry) => buildAreaCard(areaEntry, options, language))
    );
  }

  if (cards.length === 0) {
    cards.push(buildEmptyStateCard(t("rooms.no_areas", language), "mdi:floor-plan"));
  }

  return cards;
}

/**
 * Generates the unified Home view (mobile top launcher + Floors & Areas; desktop 2+1 Floors left + Right now sidebar).
 */
export function generateHomeView(options, hass) {
  const language = resolveLanguage(options, hass);
  const vehicleDiscovery = discoverVehicles(hass, options);
  const { vehicles, vehicleEntityIdSet } = vehicleDiscovery;
  const filterOptions = { excludedVehicleEntitySet: vehicleEntityIdSet };

  const houseLightEntities = getHouseLightEntities(hass, options, vehicleEntityIdSet);
  const houseMediaEntities = getHouseMediaEntities(hass, options, vehicleEntityIdSet);
  const houseCoverEntities = getEntitiesByDomain(hass, "cover", options, filterOptions).filter(
    (coverId) => {
      const deviceClass = String(hass?.states?.[coverId]?.attributes?.device_class || "").toLowerCase();
      return !ACCESS_COVER_DEVICE_CLASSES.has(deviceClass);
    }
  );
  const houseClimateEntities = getEntitiesByDomain(hass, "climate", options, filterOptions);
  const houseCameraEntities = getEntitiesByDomain(hass, "camera", options, filterOptions).filter(
    (cameraId) => !isWeatherRadarCameraEntity(hass, cameraId)
  );
  const cameraDetectionEntities = collectCameraDetectionEntities(
    hass,
    options,
    houseCameraEntities,
    vehicleEntityIdSet
  );
  const houseCalendarEntities = getEntitiesByDomain(hass, "calendar", options, filterOptions);
  const houseTodoEntities = getEntitiesByDomain(hass, "todo", options, filterOptions);
  const securityCollections = getHouseSecurityCollections(hass, options, vehicleEntityIdSet);
  const houseAlertEntities = securityCollections.alerts;
  const houseLockEntities = securityCollections.locks;
  const houseDoorWindowEntities = securityCollections.doorsWindows;
  const houseAlarmEntities = securityCollections.alarms;
  const houseSecurityExtraEntities = securityCollections.extraEntities;

  const rightNowOptions = options?.home?.right_now || {};
  const maxQuickScenes = Math.max(0, Math.min(12, Number(rightNowOptions.max_quick_scenes ?? 6)));
  const configuredQuickScenes = Array.isArray(options?.home?.quick_scenes)
    ? options.home.quick_scenes.filter((entry) => {
        const entityId = typeof entry === "string" ? entry : entry?.entity;
        return Boolean(entityId && hass?.states?.[entityId]);
      })
    : [];
  let resolvedQuickScenes = configuredQuickScenes;
  if (resolvedQuickScenes.length === 0 && rightNowOptions.auto_discover_scenes !== false) {
    const allVisibleScenes = getEntitiesByDomain(hass, "scene", options, filterOptions);
    // Auto-discover area-less (house-wide) scenes cleanly without pulling every individual room scene onto Home.
    resolvedQuickScenes = allVisibleScenes
      .filter((sceneEntityId) => !resolveEntityAreaId(hass, sceneEntityId))
      .slice(0, maxQuickScenes)
      .map((sceneEntityId) => ({ entity: sceneEntityId, color: "primary" }));
  } else {
    resolvedQuickScenes = resolvedQuickScenes.slice(0, maxQuickScenes);
  }

  const sharedRightNowConfig = {
    bento_style: rightNowOptions.style || "bento",
    packing: rightNowOptions.packing || "smart",
    item_order: Array.isArray(rightNowOptions.order) ? rightNowOptions.order : [],
    hidden_items: Array.isArray(rightNowOptions.hidden_items) ? rightNowOptions.hidden_items : [],
    tile_sizes:
      rightNowOptions.tile_sizes && typeof rightNowOptions.tile_sizes === "object"
        ? rightNowOptions.tile_sizes
        : {},
    show_quick_scenes: rightNowOptions.show_quick_scenes !== false,
    quick_scenes: resolvedQuickScenes,
    use_device_prefs: rightNowOptions.allow_ui_customize !== false,
  };

  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;

  // Dynamic live overview items shared between mobile top bar and desktop right sidebar.
  const launcherItems = buildDynamicHomeLauncherItems(hass, options, {
    houseLightEntities,
    houseMediaEntities,
    houseCoverEntities,
    houseClimateEntities,
    houseCameraEntities,
    cameraDetectionEntities,
    houseCalendarEntities,
    houseTodoEntities,
    houseAlertEntities,
    houseLockEntities,
    houseDoorWindowEntities,
    houseAlarmEntities,
    houseSecurityExtraEntities,
    vehicles,
    vehicleDiscovery,
    vehicleEntityIdSet,
  });

  const hasLauncherItems = launcherItems.length > 0;
  const excludedEntities = options?.exclusions?.entities || [];

  const rightNowHeadingBadges =
    rightNowOptions.allow_ui_customize !== false
      ? [
          {
            type: "button",
            icon: "mdi:pencil-outline",
            text: t("actions.edit", language),
            tap_action: {
              action: "navigate",
              navigation_path: "#customize-right-now",
            },
          },
        ]
      : undefined;

  const mobileLauncherSection = hasLauncherItems
    ? {
        type: "grid",
        column_span: 3,
        visibility: [screenCondition("(max-width: 1023px)")],
        cards: [
          buildSectionHeading(t("sections.right_now", language), "mdi:lightning-bolt-outline", {
            badges: rightNowHeadingBadges,
          }),
          {
            type: "custom:mj-quick-launcher-card",
            layout: "grid",
            card_surface: false,
            excluded_entities: excludedEntities,
            ...sharedRightNowConfig,
            items: launcherItems,
            grid_options: { columns: "full" },
          },
        ],
      }
    : null;

  const floorsAreasSection = {
    type: "grid",
    column_span: hasLauncherItems ? 2 : 3,
    cards: buildFloorsAreasCards(hass, options, language, houseLightEntities),
  };

  const desktopLauncherSection = hasLauncherItems
    ? {
        type: "grid",
        column_span: 1,
        visibility: [screenCondition("(min-width: 1024px)")],
        cards: [
          buildSectionHeading(t("sections.right_now", language), "mdi:lightning-bolt-outline", {
            badges: rightNowHeadingBadges,
          }),
          {
            type: "custom:mj-quick-launcher-card",
            layout: "sidebar",
            card_surface: false,
            excluded_entities: excludedEntities,
            ...sharedRightNowConfig,
            items: launcherItems,
            grid_options: { columns: "full" },
          },
        ],
      }
    : null;

  const liveHealthConfig = buildSystemHealthFilterConfig(options, vehicleDiscovery);
  const overlayFooterSection = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, { hasEnergy, hasVehicles }),
      buildEnergyPopup(hass, options, language),
      buildActiveLightsPopup(hass, options, language, houseLightEntities),
      buildActiveMediaPopup(hass, options, language, houseMediaEntities),
      buildCalendarPopup(hass, options, language, houseCalendarEntities, houseTodoEntities),
      buildTodoPopup(hass, options, language, houseTodoEntities),
      buildCoversPopup(hass, options, language, houseCoverEntities),
      buildCamerasPopup(hass, options, language, houseCameraEntities),
      buildSecurityPopup(hass, options, language, securityCollections),
      buildVehiclePreheatPopup(hass, options, language, vehicles),
      buildHouseModePopup(hass, options, language),
      buildWeatherPopup(hass, options, language),
      buildSystemAttentionPopup(options, language, liveHealthConfig),
      buildSystemUpdatesPopup(options, language, liveHealthConfig),
      buildSystemUnavailablePopup(options, language, liveHealthConfig),
    ],
    3
  );

  return {
    title: options.title || t("views.home", language),
    path: "home",
    icon: "mdi:home",
    type: "sections",
    max_columns: 3,
    header: {
      layout: "start",
      badges_position: "bottom",
      badges_wrap: "scroll",
    },
    badges: buildHomeHeaderBadges(hass, options, language),
    sections: [
      mobileLauncherSection,
      floorsAreasSection,
      desktopLauncherSection,
      overlayFooterSection,
    ].filter(Boolean),
  };
}
