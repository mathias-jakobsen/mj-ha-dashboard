/**
 * Capability-aware native Home Assistant card builders:
 * - Full-width single-line (features_position: inline, columns: 12) for lights, climate, covers, fans, selects, numbers.
 * - Full-width spacious layout (columns: 12) for media players.
 * - 2-column native tile cards with footer trend-graph (features_position: bottom) for key sensors.
 * - Clean compact Area cards (temperature + humidity only, zero 0 lx clutter).
 */

import {
  supportsClimateTargetHumidity,
  supportsClimateTargetTemperature,
  supportsCoverOpenClose,
  supportsCoverPosition,
  supportsFanPresetModes,
  supportsFanSpeed,
  supportsLightBrightness,
  supportsLightColorTemp,
  supportsMediaPlayback,
  supportsMediaVolume,
} from "../helpers/capabilities.js";
import { discoverEnergyPriceSetup } from "../helpers/energy.js";
import {
  hasExplicitEntityLocalizationOverride,
  localizeAreaName,
  localizeEntityName,
  pickCardLocalizationConfig,
} from "../helpers/localization.js";
import { t } from "../config/translations.js";
import { buildSectionHeading } from "./headings.js";
import {
  getEntitiesByDomain,
  getEntityDomain,
  getEntityRegistryEntry,
  getHouseSafetyMotionEntities,
  resolveEntityAreaId,
} from "../helpers/registries.js";

const SENSOR_DEVICE_CLASS_COLORS = {
  temperature: "red",
  humidity: "light-blue",
  illuminance: "purple",
  power: "amber",
  energy: "amber",
  current: "amber",
  voltage: "amber",
  apparent_power: "amber",
  reactive_power: "amber",
  aqi: "teal",
  pm25: "teal",
  pm10: "teal",
  carbon_dioxide: "teal",
  volatile_organic_compounds: "teal",
  signal_strength: "indigo",
  distance: "blue",
  duration: "blue",
};

/**
 * Resolves a consistent semantic Home Assistant tile/badge color from entity domain & device_class.
 * - media_player -> green
 * - sensor -> semantic color by device_class (temperature: red, illuminance: purple, humidity: light-blue, battery: dynamic)
 * - binary_sensor -> undefined so HA's native active-only state color engine applies.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target entity ID.
 * @returns {string|undefined} Native Home Assistant color name or undefined.
 */
export function resolveSensorDeviceClassColor(hass, entityId) {
  const domain = getEntityDomain(entityId);
  if (domain === "media_player") {
    return "green";
  }
  if (domain !== "sensor") {
    return undefined;
  }

  const stateObject = hass?.states?.[entityId];
  const deviceClass = stateObject?.attributes?.device_class;
  if (!deviceClass) {
    return undefined;
  }

  if (deviceClass === "battery") {
    const numericLevel = Number(stateObject?.state);
    if (Number.isNaN(numericLevel)) {
      return "primary";
    }
    if (numericLevel <= 20) {
      return "red";
    }
    if (numericLevel <= 45) {
      return "amber";
    }
    return "green";
  }

  return SENSOR_DEVICE_CLASS_COLORS[deviceClass];
}

/**
 * Builds a capability-aware native Home Assistant tile card tailored to the entity domain.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target entity ID.
 * @param {Object} [cardOptions={}] - Optional overrides (useEntityNameOnly, compact, inlineControl, etc.).
 * @returns {Object} Native tile card configuration object.
 */
export function buildEntityTileCard(hass, entityId, cardOptions = {}) {
  const {
    useEntityNameOnly = false,
    compact = false,
    inlineControl = true,
    name = undefined,
    icon = undefined,
    color = undefined,
    stateContent = undefined,
    tapAction = undefined,
    holdAction = undefined,
    visibility = undefined,
    gridOptions = undefined,
    featuresPosition = undefined,
    extraFeatures = undefined,
    numericStyle = "buttons",
    options = undefined,
    language = "en",
  } = cardOptions;

  const domain = getEntityDomain(entityId);
  const features = [];
  let resolvedFeaturesPosition = featuresPosition;
  let resolvedGridOptions = gridOptions;

  if (domain === "light") {
    if (supportsLightBrightness(hass, entityId)) {
      features.push({ type: "light-brightness" });
    } else if (supportsLightColorTemp(hass, entityId)) {
      features.push({ type: "light-color-temp" });
    }
    if (!compact) {
      resolvedFeaturesPosition = resolvedFeaturesPosition || "bottom";
      resolvedGridOptions = resolvedGridOptions || { columns: 6 };
    }
  } else if (domain === "media_player") {
    if (supportsMediaPlayback(hass, entityId)) {
      features.push({ type: "media-player-playback" });
    }
    if (!compact && supportsMediaVolume(hass, entityId)) {
      features.push({ type: "media-player-volume-slider" });
    }
    if (!compact) {
      resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      resolvedFeaturesPosition =
        resolvedFeaturesPosition || (features.length === 1 ? "inline" : "bottom");
    }
  } else if (domain === "climate") {
    if (supportsClimateTargetTemperature(hass, entityId)) {
      features.push({ type: "target-temperature" });
    } else if (supportsClimateTargetHumidity(hass, entityId)) {
      features.push({ type: "target-humidity" });
    }
    if (!compact) {
      resolvedFeaturesPosition = resolvedFeaturesPosition || "bottom";
      resolvedGridOptions = resolvedGridOptions || { columns: 6 };
    }
  } else if (domain === "cover") {
    if (supportsCoverPosition(hass, entityId)) {
      features.push({ type: "cover-position" });
    } else if (supportsCoverOpenClose(hass, entityId)) {
      features.push({ type: "cover-open-close" });
    }
    if (!compact && inlineControl) {
      resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
      resolvedGridOptions = resolvedGridOptions || { columns: 12 };
    }
  } else if (domain === "lock") {
    if (!compact) {
      features.push({ type: "lock-commands" });
      if (inlineControl) {
        resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
        resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      }
    }
  } else if (domain === "fan") {
    if (supportsFanPresetModes(hass, entityId)) {
      features.push({ type: "fan-preset-modes" });
    } else if (supportsFanSpeed(hass, entityId)) {
      features.push({ type: "fan-speed", style: "slider" });
    }
    if (!compact) {
      resolvedFeaturesPosition = resolvedFeaturesPosition || "bottom";
      resolvedGridOptions = resolvedGridOptions || { columns: 6 };
    }
  } else if (domain === "timer") {
    if (!compact) {
      features.push({ type: "timer-actions", actions: ["start", "pause", "cancel"] });
      resolvedFeaturesPosition = resolvedFeaturesPosition || "bottom";
      resolvedGridOptions = resolvedGridOptions || { columns: 6 };
    }
  } else if (domain === "number" || domain === "input_number") {
    if (!compact) {
      features.push({ type: "numeric-input", style: numericStyle });
      if (inlineControl) {
        resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
        resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      }
    }
  } else if (domain === "select" || domain === "input_select") {
    if (!compact) {
      features.push({ type: "select-options" });
      if (inlineControl) {
        resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
        resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      }
    }
  } else if (domain === "vacuum") {
    if (!compact) {
      features.push({ type: "vacuum-commands", commands: ["start_pause", "return_home"] });
      if (inlineControl) {
        resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
        resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      }
    }
  } else if (domain === "lawn_mower") {
    if (!compact) {
      features.push({ type: "lawn-mower-commands", commands: ["start_pause", "dock"] });
      if (inlineControl) {
        resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
        resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      }
    }
  } else if (domain === "valve") {
    if (!compact) {
      features.push({ type: "valve-open-close" });
      if (inlineControl) {
        resolvedFeaturesPosition = resolvedFeaturesPosition || "inline";
        resolvedGridOptions = resolvedGridOptions || { columns: 12 };
      }
    }
  } else if (domain === "water_heater") {
    if (!compact) {
      features.push({ type: "water-heater-operation-modes" });
      resolvedFeaturesPosition = resolvedFeaturesPosition || "bottom";
      resolvedGridOptions = resolvedGridOptions || { columns: 6 };
    }
  } else if (domain === "humidifier") {
    if (!compact) {
      features.push({ type: "target-humidity" });
      resolvedFeaturesPosition = resolvedFeaturesPosition || "bottom";
      resolvedGridOptions = resolvedGridOptions || { columns: 6 };
    }
  }

  if (Array.isArray(extraFeatures) && extraFeatures.length > 0) {
    features.push(...extraFeatures);
  }

  const cardConfig = {
    type: "tile",
    entity: entityId,
  };

  if (domain === "media_player") {
    cardConfig.show_entity_picture = true;
  }
  if (name !== undefined) {
    cardConfig.name = options ? localizeEntityName(entityId, name, options, language) : name;
  } else if (options && pickCardLocalizationConfig(options)) {
    const entityEntry = getEntityRegistryEntry(hass, entityId);
    const rawCandidate = useEntityNameOnly
      ? String(
          entityEntry?.name ||
            entityEntry?.original_name ||
            hass?.states?.[entityId]?.attributes?.friendly_name ||
            ""
        ).trim()
      : String(hass?.states?.[entityId]?.attributes?.friendly_name || "").trim();
    const localized = localizeEntityName(entityId, rawCandidate, options, language);
    if (localized && localized !== rawCandidate) {
      cardConfig.name = localized;
    } else if (useEntityNameOnly) {
      cardConfig.name = { type: "entity" };
    }
  } else if (useEntityNameOnly) {
    cardConfig.name = { type: "entity" };
  }

  const resolvedColor =
    color !== undefined ? color : resolveSensorDeviceClassColor(hass, entityId);

  if (icon !== undefined) {
    cardConfig.icon = icon;
  }
  if (resolvedColor !== undefined) {
    cardConfig.color = resolvedColor;
  }
  if (stateContent !== undefined) {
    cardConfig.state_content = stateContent;
  } else if (domain === "automation") {
    cardConfig.state_content = "last_triggered";
  }
  if (features.length > 0) {
    cardConfig.features = features;
    if (resolvedFeaturesPosition) {
      cardConfig.features_position = resolvedFeaturesPosition;
    }
  }
  if (tapAction !== undefined) {
    cardConfig.tap_action = tapAction;
  }
  if (holdAction !== undefined) {
    cardConfig.hold_action = holdAction;
  }
  if (Array.isArray(visibility) && visibility.length > 0) {
    cardConfig.visibility = visibility;
  }
  if (resolvedGridOptions !== undefined) {
    cardConfig.grid_options = resolvedGridOptions;
  }

  return cardConfig;
}

/**
 * Builds a sleek 2-column native tile card with a bottom trend-graph sparkline footer
 * automatically color-coded by the sensor's device_class.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Numeric sensor entity ID (temperature, humidity, power, battery, etc.).
 * @param {Object} [cardOptions={}] - Optional useEntityNameOnly, name, icon, color, tapAction, hoursToShow.
 * @returns {Object} Native tile card with trend-graph footer feature.
 */
export function buildSensorTrendTileCard(hass, entityId, cardOptions = {}) {
  const {
    useEntityNameOnly = false,
    name = undefined,
    icon = undefined,
    color = undefined,
    tapAction = undefined,
    hoursToShow = 24,
    gridOptions = { columns: 6 },
    options = undefined,
    language = "en",
  } = cardOptions;

  const cardConfig = {
    type: "tile",
    entity: entityId,
    features_position: "bottom",
    features: [
      {
        type: "trend-graph",
        hours_to_show: hoursToShow,
        detail: true,
      },
    ],
    grid_options: gridOptions,
  };

  if (name !== undefined) {
    cardConfig.name = options ? localizeEntityName(entityId, name, options, language) : name;
  } else if (options && pickCardLocalizationConfig(options)) {
    const entityEntry = getEntityRegistryEntry(hass, entityId);
    const rawCandidate = useEntityNameOnly
      ? String(
          entityEntry?.name ||
            entityEntry?.original_name ||
            hass?.states?.[entityId]?.attributes?.friendly_name ||
            ""
        ).trim()
      : String(hass?.states?.[entityId]?.attributes?.friendly_name || "").trim();
    const localized = localizeEntityName(entityId, rawCandidate, options, language);
    if (localized && localized !== rawCandidate) {
      cardConfig.name = localized;
    } else if (useEntityNameOnly) {
      cardConfig.name = { type: "entity" };
    }
  } else if (useEntityNameOnly) {
    cardConfig.name = { type: "entity" };
  }
  const resolvedColor =
    color !== undefined ? color : resolveSensorDeviceClassColor(hass, entityId);

  if (icon !== undefined) {
    cardConfig.icon = icon;
  }
  if (resolvedColor !== undefined) {
    cardConfig.color = resolvedColor;
  }
  if (tapAction !== undefined) {
    cardConfig.tap_action = tapAction;
  }

  return cardConfig;
}

/**
 * Builds our sleek native Tile-style Area card (custom:mj-area-card):
 * clean 2-zone card with live climate, active light glow, alert dots, and 1-tap light toggle.
 *
 * @param {Object} areaEntry - Home Assistant area registry object.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {Object} custom:mj-area-card configuration.
 */
export function buildAreaCard(areaEntry, options = {}, language = "en") {
  const cardConfig = {
    type: "custom:mj-area-card",
    area_id: areaEntry.area_id,
    navigation_path: `room_${areaEntry.area_id}`,
    show_light_toggle: true,
    show_alerts: true,
    excluded_entities: options?.exclusions?.entities || [],
    grid_options: { columns: 6, rows: 2 },
  };
  const localizedName = localizeAreaName(areaEntry, options, language);
  if (localizedName && localizedName !== areaEntry.name) {
    cardConfig.name = localizedName;
  }
  const cardLocalization = pickCardLocalizationConfig(options);
  if (cardLocalization) {
    cardConfig.localization = cardLocalization;
  }
  return cardConfig;
}

/**
 * Builds a native camera preview card (full section width).
 *
 * @param {string} entityId - Camera entity ID.
 * @returns {Object} Native picture-entity card configuration.
 */
export function buildCameraCard(entityId) {
  return {
    type: "picture-entity",
    entity: entityId,
    camera_view: "auto",
    show_state: false,
    show_name: true,
    tap_action: {
      action: "more-info",
    },
    grid_options: { columns: 12 },
  };
}

/**
 * Maps each camera device_id to its sibling AI detection binary_sensors and optional siren button.
 * Shared across Security view, #cameras popup, and Room views for 100% consistent camera cards.
 */
export function collectCameraDeviceExtras(hass, options, cameraEntities, filterOptions = {}) {
  const detectionByDevice = new Map();
  const sirenByDevice = new Map();
  const assignedSensorIds = new Set();
  const assignedSirenIds = new Set();

  if (!hass || !Array.isArray(cameraEntities) || cameraEntities.length === 0) {
    return { detectionByDevice, sirenByDevice, assignedSensorIds, assignedSirenIds };
  }

  const cameraDeviceIds = new Set(
    cameraEntities
      .map((cameraId) => getEntityRegistryEntry(hass, cameraId)?.device_id)
      .filter(Boolean)
  );
  if (cameraDeviceIds.size === 0) {
    return { detectionByDevice, sirenByDevice, assignedSensorIds, assignedSirenIds };
  }

  const safetyMotionEntities = getHouseSafetyMotionEntities(
    hass,
    options,
    filterOptions.excludedVehicleEntitySet || null
  );
  for (const sensorId of safetyMotionEntities) {
    const deviceId = getEntityRegistryEntry(hass, sensorId)?.device_id;
    if (deviceId && cameraDeviceIds.has(deviceId)) {
      assignedSensorIds.add(sensorId);
      if (!detectionByDevice.has(deviceId)) {
        detectionByDevice.set(deviceId, []);
      }
      detectionByDevice.get(deviceId).push(sensorId);
    }
  }

  const allVisibleButtons = getEntitiesByDomain(hass, "button", options, filterOptions);
  for (const buttonId of allVisibleButtons) {
    const deviceId = getEntityRegistryEntry(hass, buttonId)?.device_id;
    if (deviceId && cameraDeviceIds.has(deviceId) && buttonId.toLowerCase().includes("siren")) {
      sirenByDevice.set(deviceId, buttonId);
      assignedSirenIds.add(buttonId);
    }
  }

  return { detectionByDevice, sirenByDevice, assignedSensorIds, assignedSirenIds };
}

/**
 * Builds an integrated camera card pairing a heading (with AI detection badges and optional Pre-siren)
 * directly above its live picture-entity feed inside a vertical-stack.
 */
export function buildIntegratedCameraCard(hass, cameraId, options, language, cardOptions = {}) {
  const cameraEntry = getEntityRegistryEntry(hass, cameraId);
  const deviceId = cameraEntry?.device_id;
  const areaId = resolveEntityAreaId(hass, cameraId);
  const areaEntry = areaId ? hass?.areas?.[areaId] : null;
  const cameraTitle =
    cardOptions.title ||
    (cardOptions.preferEntityName
      ? localizeEntityName(
          cameraId,
          hass?.states?.[cameraId]?.attributes?.friendly_name ||
            (areaEntry ? localizeAreaName(areaEntry, options, language) : cameraId),
          options,
          language
        )
      : (areaEntry ? localizeAreaName(areaEntry, options, language) : "") ||
        localizeEntityName(
          cameraId,
          hass?.states?.[cameraId]?.attributes?.friendly_name || cameraId,
          options,
          language
        ));

  const detectionIds =
    cardOptions.detectionIds ||
    (deviceId && cardOptions.extras?.detectionByDevice?.get(deviceId)) ||
    [];
  const headingBadges = detectionIds.slice(0, 4).map((sensorId) => ({
    type: "entity",
    entity: sensorId,
    show_state: false,
    tap_action: { action: "more-info" },
  }));

  const sirenButtonId =
    cardOptions.sirenButtonId !== undefined
      ? cardOptions.sirenButtonId
      : (deviceId && cardOptions.extras?.sirenByDevice?.get(deviceId)) || null;
  if (sirenButtonId) {
    const sirenLabel =
      hass?.states?.[sirenButtonId]?.attributes?.friendly_name || t("security.siren", language);
    headingBadges.push({
      type: "button",
      icon: "mdi:bullhorn-outline",
      text: sirenLabel,
      tap_action: {
        action: "perform-action",
        perform_action: "button.press",
        target: { entity_id: sirenButtonId },
        confirmation: {
          text: t("confirm.siren", language, { name: sirenLabel }),
        },
      },
    });
  }

  const stackConfig = {
    type: "vertical-stack",
    cards: [
      buildSectionHeading(cameraTitle, "mdi:cctv", {
        headingStyle: "subtitle",
        navigationPath:
          cardOptions.includeNavigation !== false && areaEntry
            ? `room_${areaEntry.area_id}`
            : undefined,
        badges: headingBadges,
      }),
      buildCameraCard(cameraId),
    ],
  };

  if (cardOptions.gridOptions) {
    stackConfig.grid_options = cardOptions.gridOptions;
  }

  return stackConfig;
}

/**
 * Builds the electricity price chart card (auto-selecting custom:mj-energy-price-card when
 * multi-slot price arrays are present, honoring explicit options.energy.chart_card overrides,
 * and falling back to a native sensor graph card for scalar-only price sensors).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {Object} [layoutOptions={}] - Optional fullWidth flag.
 * @returns {Object|null} Energy chart card config or null if no price entity exists.
 */
export function buildEnergyChartCard(hass, options, layoutOptions = {}) {
  const energyOptions = options?.energy || {};
  const energySetup = discoverEnergyPriceSetup(hass, options);
  const priceEntity = energySetup.priceEntity;
  if (!priceEntity) {
    return null;
  }

  const autoWiredOptions = {};
  if (energySetup.thresholds.low) {
    autoWiredOptions.absolute_low_entity = energySetup.thresholds.low;
  }
  if (energySetup.thresholds.medium) {
    autoWiredOptions.absolute_medium_entity = energySetup.thresholds.medium;
  }
  if (energySetup.thresholds.high) {
    autoWiredOptions.absolute_high_entity = energySetup.thresholds.high;
  }
  if (energySetup.priceLevelEntity) {
    autoWiredOptions.price_level_entity = energySetup.priceLevelEntity;
  }
  if (energySetup.cheapestWindowEntity) {
    autoWiredOptions.cheapest_window_entity = energySetup.cheapestWindowEntity;
  }
  if (energySetup.inCheapestWindowEntity) {
    autoWiredOptions.in_cheapest_window_entity = energySetup.inCheapestWindowEntity;
  }

  const configuredChart = energyOptions.chart_card;
  if (configuredChart && configuredChart.type) {
    const isFirstPartyChart = configuredChart.type === "custom:mj-energy-price-card";
    const chartConfig = {
      type: configuredChart.type,
      entity: priceEntity,
      ...(isFirstPartyChart ? autoWiredOptions : {}),
      ...(configuredChart.options || {}),
    };
    if (layoutOptions.fullWidth) {
      chartConfig.grid_options = { columns: "full" };
    }
    return chartConfig;
  }

  if (energySetup.hasPriceSeries) {
    const interactiveChartCard = {
      type: "custom:mj-energy-price-card",
      entity: priceEntity,
      ...autoWiredOptions,
    };
    if (layoutOptions.fullWidth) {
      interactiveChartCard.grid_options = { columns: "full" };
    }
    return interactiveChartCard;
  }

  const nativeGraphCard = {
    type: "sensor",
    entity: priceEntity,
    graph: "line",
    detail: 2,
    hours_to_show: 24,
  };
  if (layoutOptions.fullWidth) {
    nativeGraphCard.grid_options = { columns: "full" };
  }
  return nativeGraphCard;
}

/**
 * Finds a sibling favorite/my-position button.* entity on the same device as a cover entity
 * (e.g. Somfy RTS button.*_my_position), strictly respecting hidden/disabled states.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} coverEntityId - Target cover entity ID.
 * @returns {string|null} Sibling my-position button entity ID or null.
 */
export function resolveCoverMyPositionButton(hass, coverEntityId) {
  const coverEntry = getEntityRegistryEntry(hass, coverEntityId);
  const deviceId = coverEntry?.device_id;
  if (!deviceId || !hass?.entities || !hass?.states) {
    return null;
  }

  for (const [candidateId, candidateEntry] of Object.entries(hass.entities)) {
    if (
      !candidateId.startsWith("button.") ||
      candidateEntry?.device_id !== deviceId ||
      candidateEntry?.hidden === true ||
      candidateEntry?.hidden_by != null ||
      candidateEntry?.disabled_by != null ||
      !hass.states[candidateId]
    ) {
      continue;
    }
    const lowerId = candidateId.toLowerCase();
    if (lowerId.includes("my_position") || lowerId.includes("favorite")) {
      return candidateId;
    }
  }

  return null;
}

/**
 * Builds an RTS/stateless-aware cover card:
 * - For assumed_state covers or covers paired with a My position button: returns custom:mj-cover-card
 *   with unified [Open] [My] [Stop] [Close] controls and zero misleading state labels.
 * - For standard stateful covers: returns native Home Assistant tile card with position/open-close controls.
 */
export function buildCoverCard(hass, coverEntityId, cardOptions = {}) {
  const stateObj = hass?.states?.[coverEntityId];
  const isAssumedState = stateObj?.attributes?.assumed_state === true;
  const myPositionButtonId = resolveCoverMyPositionButton(hass, coverEntityId);
  const locOptions = cardOptions.options;
  const locLanguage = cardOptions.language || "en";

  if (isAssumedState || myPositionButtonId) {
    const coverCard = {
      type: "custom:mj-cover-card",
      entity: coverEntityId,
      grid_options: cardOptions.gridOptions || { columns: 6 },
    };
    if (myPositionButtonId) {
      coverCard.my_position_entity = myPositionButtonId;
    }
    if (cardOptions.subtitlePrefix) {
      coverCard.subtitle_prefix = locOptions
        ? localizeEntityName(coverEntityId, cardOptions.subtitlePrefix, locOptions, locLanguage)
        : cardOptions.subtitlePrefix;
    }
    if (cardOptions.name) {
      coverCard.name = locOptions
        ? localizeEntityName(coverEntityId, cardOptions.name, locOptions, locLanguage)
        : cardOptions.name;
    } else if (cardOptions.useEntityNameOnly !== false) {
      const entityEntry = getEntityRegistryEntry(hass, coverEntityId);
      const shortName = String(
        entityEntry?.name ||
          entityEntry?.original_name ||
          stateObj?.attributes?.friendly_name ||
          ""
      ).trim();
      if (shortName) {
        coverCard.name = locOptions
          ? localizeEntityName(coverEntityId, shortName, locOptions, locLanguage)
          : shortName;
      }
    } else if (locOptions && pickCardLocalizationConfig(locOptions)) {
      const rawName = String(stateObj?.attributes?.friendly_name || "").trim();
      const localized = localizeEntityName(coverEntityId, rawName, locOptions, locLanguage);
      if (localized && localized !== rawName) {
        coverCard.name = localized;
      }
    }
    return coverCard;
  }

  return buildEntityTileCard(hass, coverEntityId, {
    useEntityNameOnly: cardOptions.useEntityNameOnly !== false,
    name: cardOptions.name,
    featuresPosition: "bottom",
    gridOptions: cardOptions.gridOptions || { columns: 6 },
    options: locOptions,
    language: locLanguage,
  });
}

function stripAreaPrefixFromEntityName(hass, entityId, rawName, locOptions = null, locLanguage = "en") {
  const trimmed = String(rawName || "").trim();
  if (!trimmed) {
    return trimmed;
  }
  const areaId = resolveEntityAreaId(hass, entityId);
  if (!areaId) {
    return trimmed;
  }
  const areaEntry = hass?.areas?.[areaId] || null;
  const rawAreaName = String(areaEntry?.name || "").trim();
  const localizedAreaName =
    areaEntry && locOptions
      ? String(localizeAreaName(areaEntry, locOptions, locLanguage) || "").trim()
      : "";
  const candidates = [localizedAreaName, rawAreaName]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  const lowerTrimmed = trimmed.toLowerCase();
  for (const prefix of candidates) {
    const lowerPrefix = prefix.toLowerCase();
    if (lowerTrimmed.startsWith(lowerPrefix) && trimmed.length > prefix.length) {
      const rest = trimmed.slice(prefix.length).replace(/^[\s\-–—:·]+/, "").trim();
      if (rest) {
        return rest;
      }
    }
  }
  return trimmed;
}

/**
 * Builds our state-aware first-party media player card (custom:mj-media-player-card):
 * calm single-row card with Power button when off, rich playback + source + volume card when active.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Media player entity ID.
 * @param {Object} [cardOptions={}] - Optional name, useEntityNameOnly, visibility, gridOptions, options, language.
 * @returns {Object} custom:mj-media-player-card configuration.
 */
export function buildMediaPlayerCard(hass, entityId, cardOptions = {}) {
  const locOptions = cardOptions.options;
  const locLanguage = cardOptions.language || "en";
  const cardConfig = {
    type: "custom:mj-media-player-card",
    entity: entityId,
    grid_options: cardOptions.gridOptions || { columns: 12 },
  };
  if (cardOptions.name) {
    cardConfig.name = locOptions
      ? localizeEntityName(entityId, cardOptions.name, locOptions, locLanguage)
      : cardOptions.name;
  } else if (cardOptions.useEntityNameOnly) {
    const entityEntry = getEntityRegistryEntry(hass, entityId);
    const shortName = String(
      entityEntry?.name ||
        entityEntry?.original_name ||
        hass?.states?.[entityId]?.attributes?.friendly_name ||
        ""
    ).trim();
    if (shortName) {
      const hasExplicitOverride =
        Boolean(locOptions) &&
        hasExplicitEntityLocalizationOverride(entityId, locOptions, locLanguage);
      const localized = locOptions
        ? localizeEntityName(entityId, shortName, locOptions, locLanguage)
        : shortName;
      cardConfig.name = hasExplicitOverride
        ? localized
        : stripAreaPrefixFromEntityName(
            hass,
            entityId,
            localized,
            locOptions,
            locLanguage
          );
    }
  } else if (locOptions && pickCardLocalizationConfig(locOptions)) {
    const rawName = String(hass?.states?.[entityId]?.attributes?.friendly_name || "").trim();
    const localized = localizeEntityName(entityId, rawName, locOptions, locLanguage);
    if (localized && localized !== rawName) {
      cardConfig.name = localized;
    }
  }
  if (cardOptions.showGracePaused === true) {
    cardConfig.show_grace_paused = true;
  }
  if (Array.isArray(cardOptions.visibility) && cardOptions.visibility.length > 0) {
    cardConfig.visibility = cardOptions.visibility;
  }
  return cardConfig;
}

/**
 * Builds our dedicated first-party TV controller card (`custom:mj-tv-card`) for one or more
 * TV `media_player.*` entities (`device_class: tv`), passing any explicit `options.media.tv_remotes`
 * mappings and per-language localization config.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|Array<string>} entityIdOrIds - Single TV entity ID or array of TV entity IDs.
 * @param {Object} [cardOptions={}] - Optional name, useEntityNameOnly, visibility, gridOptions, options, language.
 * @returns {Object} custom:mj-tv-card configuration.
 */
export function buildTvCard(hass, entityIdOrIds, cardOptions = {}) {
  const entityIds = Array.isArray(entityIdOrIds)
    ? entityIdOrIds.filter(Boolean)
    : entityIdOrIds
      ? [entityIdOrIds]
      : [];
  const primaryId = entityIds[0] || "";
  const locOptions = cardOptions.options;
  const locLanguage = cardOptions.language || "en";
  const tvRemotes = locOptions?.media?.tv_remotes;

  const cardConfig = {
    type: "custom:mj-tv-card",
    ...(entityIds.length > 1 ? { entities: entityIds } : { entity: primaryId }),
    language: locLanguage,
    grid_options: cardOptions.gridOptions || { columns: 12 },
  };

  if (tvRemotes && typeof tvRemotes === "object" && Object.keys(tvRemotes).length > 0) {
    if (entityIds.length === 1 && typeof tvRemotes[primaryId] === "string" && tvRemotes[primaryId].trim()) {
      cardConfig.remote_entity = tvRemotes[primaryId].trim();
    } else {
      cardConfig.remotes = { ...tvRemotes };
    }
  }

  const cardLoc = pickCardLocalizationConfig(locOptions);
  if (cardLoc) {
    cardConfig.localization = cardLoc;
  }

  if (entityIds.length === 1) {
    if (cardOptions.name) {
      cardConfig.name = locOptions
        ? localizeEntityName(primaryId, cardOptions.name, locOptions, locLanguage)
        : cardOptions.name;
    } else if (cardOptions.useEntityNameOnly) {
      const entityEntry = getEntityRegistryEntry(hass, primaryId);
      const shortName = String(
        entityEntry?.name ||
          entityEntry?.original_name ||
          hass?.states?.[primaryId]?.attributes?.friendly_name ||
          ""
      ).trim();
      if (shortName) {
        const hasExplicitOverride =
          Boolean(locOptions) &&
          hasExplicitEntityLocalizationOverride(primaryId, locOptions, locLanguage);
        const localized = locOptions
          ? localizeEntityName(primaryId, shortName, locOptions, locLanguage)
          : shortName;
        cardConfig.name = hasExplicitOverride
          ? localized
          : stripAreaPrefixFromEntityName(
              hass,
              primaryId,
              localized,
              locOptions,
              locLanguage
            );
      }
    } else if (locOptions && cardLoc) {
      const rawName = String(hass?.states?.[primaryId]?.attributes?.friendly_name || "").trim();
      const localized = localizeEntityName(primaryId, rawName, locOptions, locLanguage);
      if (localized && localized !== rawName) {
        cardConfig.name = localized;
      }
    }
  }

  if (Array.isArray(cardOptions.visibility) && cardOptions.visibility.length > 0) {
    cardConfig.visibility = cardOptions.visibility;
  }
  return cardConfig;
}

/**
 * Builds a clean, subtle empty-state heading card.
 *
 * @param {string} messageText - Localized empty state message in Sentence case.
 * @param {string} [icon="mdi:check-circle-outline"] - MDI icon.
 * @returns {Object} Native heading card configuration.
 */
export function buildEmptyStateCard(messageText, icon = "mdi:check-circle-outline") {
  return {
    type: "heading",
    heading: messageText,
    heading_style: "subtitle",
    icon,
  };
}
