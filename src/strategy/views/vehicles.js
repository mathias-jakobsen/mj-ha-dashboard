/**
 * Unified Vehicles view (v14) + native vehicle control popups (#vehicle-<slug>) and legacy detail subviews:
 * - Unified Vehicles view (max_columns: 3):
 *   - Desktop (>= 1024px): 2/3 Fleet map on the left (column_span: 2) + 1/3 stacked rich
 *     custom:mj-vehicle-card list on the right (column_span: 1).
 *   - Tablet (~704-1023px, 24 sub-cols): 2 rich vehicle cards side-by-side (columns: 12) on top
 *     + full-width Fleet map below (or vehicle + map 50/50 side-by-side for a single vehicle).
 *   - Mobile (< ~704px, 12 sub-cols): Stacked rich vehicle cards (1 per row) on top + Fleet map below.
 *   - Tapping any vehicle opens its native <ha-adaptive-dialog> control popup (#vehicle-<slug>)
 *     with Charging, Climate & comfort, Security & access, and Remote controls.
 * - Strict zero-empty-section guarantee: headings and grids are suppressed or visibility-gated
 *   so sections (such as Charging control when unplugged or Security when all doors are closed)
 *   NEVER render empty headings.
 */

import { resolveLanguage, t } from "../config/translations.js";
import {
  buildEmptyStateCard,
  buildEntityTileCard,
} from "../builders/cards.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard, buildNavbarSection } from "../builders/navbar.js";
import { buildOverlayFooterSection, isPopupsEnabled } from "../builders/popups.js";
import { hasEnergyView } from "../helpers/registries.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import {
  anyEntityActiveVisibility,
  orCondition,
  screenCondition,
  stateCondition,
} from "../helpers/visibility.js";

function isKnownTelemetryState(hass, entityId) {
  if (!entityId || !hass?.states?.[entityId]) {
    return false;
  }
  const stateValue = hass.states[entityId].state;
  return stateValue !== "unknown" && stateValue !== "unavailable" && stateValue !== "";
}

function resolveShortVehicleEntityName(hass, entityId, vehicleName) {
  const registryEntry = hass?.entities?.[entityId];
  const explicitName = registryEntry?.name || registryEntry?.original_name;
  if (explicitName && String(explicitName).trim()) {
    return String(explicitName).trim();
  }
  const friendlyName = hass?.states?.[entityId]?.attributes?.friendly_name || entityId;
  if (vehicleName && friendlyName.toLowerCase().startsWith(vehicleName.toLowerCase())) {
    const stripped = friendlyName.slice(vehicleName.length).replace(/^[\s\-–:]+/, "").trim();
    if (stripped) {
      return stripped.charAt(0).toUpperCase() + stripped.slice(1);
    }
  }
  return friendlyName;
}

function findMileageEntity(slots) {
  return (slots.batterySectionEntities || []).find((entityId) => {
    const lower = entityId.toLowerCase();
    return lower.includes("mileage") || lower.includes("odometer");
  });
}

function buildPluggedOrChargingVisibility(hass, slots) {
  const conditions = [];
  if (slots.plug && hass?.states?.[slots.plug]) {
    if (slots.plug.startsWith("binary_sensor.")) {
      conditions.push(stateCondition(slots.plug, "on"));
    } else {
      conditions.push(stateCondition(slots.plug, "plugged"));
      conditions.push(stateCondition(slots.plug, "plugged_in"));
      conditions.push(stateCondition(slots.plug, "plugged_locked"));
      conditions.push(stateCondition(slots.plug, "plugged_unlocked"));
      conditions.push(stateCondition(slots.plug, "connected"));
    }
  }
  if (slots.charging && hass?.states?.[slots.charging]) {
    if (slots.charging.startsWith("binary_sensor.")) {
      conditions.push(stateCondition(slots.charging, "on"));
    } else {
      conditions.push(stateCondition(slots.charging, "charging"));
      conditions.push(stateCondition(slots.charging, "Charging"));
      conditions.push(stateCondition(slots.charging, "charge_in_progress"));
      conditions.push(stateCondition(slots.charging, "starting"));
    }
  }
  if (conditions.length === 0) {
    return undefined;
  }
  return conditions.length === 1 ? conditions : [orCondition(conditions)];
}

function formatCompactVehicleClimateName(hass, entityId, vehicleName) {
  const baseName = resolveShortVehicleEntityName(hass, entityId, vehicleName);
  return baseName
    .replace(/^Auto seat climate\s+/i, "Auto seat ")
    .replace(/^Auto steering wheel heater$/i, "Auto wheel heat")
    .replace(/^Steering wheel heater$/i, "Wheel heater")
    .replace(/^Seat heater\s+/i, "Seat ")
    .trim();
}

function buildVehicleCardConfig(hass, vehicleRecord, cardOptions = {}) {
  const { navigationPath = "", showDetails = false } = cardOptions;
  const slots = vehicleRecord.slots || {};
  const chargeLimitEntity =
    slots.chargeLimitMax ||
    (slots.chargingNumbers || []).find((entityId) => {
      const unit = String(hass?.states?.[entityId]?.attributes?.unit_of_measurement || "")
        .trim()
        .toLowerCase();
      if (unit === "a" || unit === "amp" || unit === "amps") {
        return false;
      }
      return (
        /(limit|target|soc)/i.test(entityId) &&
        !/(min|amp|current)/i.test(entityId)
      );
    });
  const chargeLimitMinEntity = slots.chargeLimitMin || null;
  const preheatButtonEntity = (slots.climateControls || []).find(
    (entityId) => entityId.startsWith("button.") && hass?.states?.[entityId]
  );
  const trunkEntity =
    slots.trunkCover ||
    (slots.securityCovers || []).find(
      (entityId) =>
        entityId.toLowerCase().includes("trunk") && !entityId.toLowerCase().includes("front_trunk")
    );
  const frunkEntity = slots.frunkCover || null;
  const defrostEntity = slots.defrostSwitch || null;
  const wakeButtonEntity = (slots.remoteButtons || []).find((entityId) =>
    entityId.toLowerCase().includes("wake")
  );
  const mileageEntity = findMileageEntity(slots);
  const primaryChargeSwitch = slots.primaryChargeSwitch || slots.chargingSwitches?.[0] || null;
  const startChargeButton = slots.chargeStartButton || slots.chargingButtons?.[0] || null;
  const stopChargeButton = slots.chargeStopButton || null;

  const cardConfig = {
    type: "custom:mj-vehicle-card",
    name: vehicleRecord.name,
    icon: vehicleRecord.icon || "mdi:car-electric",
    show_details: showDetails,
    grid_options: { columns: "full" },
  };

  if (navigationPath) cardConfig.navigation_path = navigationPath;
  if (vehicleRecord.deviceId) cardConfig.device_id = vehicleRecord.deviceId;
  if (slots.battery) cardConfig.battery_entity = slots.battery;
  if (slots.range) cardConfig.range_entity = slots.range;
  if (chargeLimitEntity) cardConfig.charge_limit_entity = chargeLimitEntity;
  if (chargeLimitMinEntity) cardConfig.charge_limit_min_entity = chargeLimitMinEntity;
  if (slots.charging) cardConfig.charging_entity = slots.charging;
  if (slots.plug) cardConfig.plug_entity = slots.plug;
  if (slots.statusBinary) cardConfig.status_entity = slots.statusBinary;
  if (slots.chargePower) cardConfig.charge_power_entity = slots.chargePower;
  if (slots.chargeTimeRemaining) cardConfig.charge_time_entity = slots.chargeTimeRemaining;
  if (slots.location) cardConfig.location_entity = slots.location;
  if (slots.timeToArrival) cardConfig.time_to_arrival_entity = slots.timeToArrival;
  if (slots.distanceToArrival) cardConfig.distance_to_arrival_entity = slots.distanceToArrival;
  if (slots.primaryLock) cardConfig.lock_entity = slots.primaryLock;
  if (slots.climate) cardConfig.climate_entity = slots.climate;
  if (slots.hvacBinary) cardConfig.hvac_entity = slots.hvacBinary;
  if (preheatButtonEntity) cardConfig.preheat_button_entity = preheatButtonEntity;
  if (slots.insideTemperature) cardConfig.inside_temp_entity = slots.insideTemperature;
  if (slots.outsideTemperature) cardConfig.outside_temp_entity = slots.outsideTemperature;
  if (mileageEntity) cardConfig.mileage_entity = mileageEntity;
  if (slots.securityDoorsAndWindows?.length > 0) {
    cardConfig.doors_windows_entities = slots.securityDoorsAndWindows;
  }
  if (primaryChargeSwitch) cardConfig.charge_switch_entity = primaryChargeSwitch;
  if (startChargeButton) cardConfig.charge_button_entity = startChargeButton;
  if (stopChargeButton) cardConfig.charge_stop_button_entity = stopChargeButton;
  if (trunkEntity) cardConfig.trunk_entity = trunkEntity;
  if (frunkEntity) cardConfig.frunk_entity = frunkEntity;
  if (defrostEntity) cardConfig.defrost_entity = defrostEntity;
  if (wakeButtonEntity) cardConfig.wake_button_entity = wakeButtonEntity;

  return cardConfig;
}

/**
 * Builds strictly non-empty, visibility-safe vehicle control sections shared between
 * the native `#vehicle-<slug>` control popup and legacy `vehicle_<slug>` detail views.
 */
function buildVehicleControlSections(hass, options, language, vehicleRecord) {
  const slots = vehicleRecord.slots || {};
  const controlSections = [];

  // 1. Charging section (only rendered when always-visible controls exist OR conditional charging sensors are active).
  const chargingVisibility = buildPluggedOrChargingVisibility(hass, slots);
  const validChargingSensors = chargingVisibility
    ? (slots.chargingSensors || []).filter((entityId) => Boolean(hass?.states?.[entityId]))
    : (slots.chargingSensors || []).filter((entityId) => isKnownTelemetryState(hass, entityId));
  const mileageEntity = findMileageEntity(slots);
  const extraBatteryTelemetry = (slots.batterySectionEntities || []).filter(
    (entityId) => entityId !== mileageEntity && isKnownTelemetryState(hass, entityId)
  );
  const nonLimitChargingNumbers = (slots.chargingNumbers || []).filter(
    (entityId) => entityId !== slots.chargeLimitMax && entityId !== slots.chargeLimitMin
  );

  const alwaysVisibleChargingCards = [
    ...nonLimitChargingNumbers.map((entityId) =>
      buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: true,
        inlineControl: false,
        featuresPosition: "bottom",
        numericStyle: "slider",
        gridOptions: { columns: 12 },
      })
    ),
    ...(slots.chargingCoversAndLocks || []).map((entityId) =>
      buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: true,
        compact: true,
        gridOptions: { columns: 6 },
      })
    ),
    ...extraBatteryTelemetry.map((entityId) =>
      buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: true,
        compact: true,
        gridOptions: { columns: 6 },
      })
    ),
  ];

  const conditionalChargingCards = validChargingSensors.map((entityId) =>
    buildEntityTileCard(hass, entityId, {
      useEntityNameOnly: true,
      compact: true,
      gridOptions: { columns: 6 },
      visibility: chargingVisibility,
    })
  );

  if (alwaysVisibleChargingCards.length > 0 || conditionalChargingCards.length > 0) {
    const sectionVisibility =
      alwaysVisibleChargingCards.length === 0 ? chargingVisibility : undefined;
    controlSections.push({
      id: "charging",
      title: t("vehicles.charging_control", language),
      icon: "mdi:ev-station",
      visibility: sectionVisibility,
      cards: [...alwaysVisibleChargingCards, ...conditionalChargingCards],
    });
  }

  // 2. Climate & comfort section.
  const nonButtonClimateControls = (slots.climateControls || []).filter(
    (entityId) => !entityId.startsWith("button.")
  );
  if (slots.climate || nonButtonClimateControls.length > 0) {
    const climateCards = [];
    if (slots.climate) {
      climateCards.push(
        buildEntityTileCard(hass, slots.climate, {
          useEntityNameOnly: true,
          featuresPosition: "bottom",
          gridOptions: { columns: 12 },
        })
      );
    }
    for (const entityId of nonButtonClimateControls) {
      const isSelect = entityId.startsWith("select.");
      const compactName = formatCompactVehicleClimateName(hass, entityId, vehicleRecord.name);
      climateCards.push(
        buildEntityTileCard(hass, entityId, {
          name: compactName,
          compact: !isSelect,
          featuresPosition: isSelect ? "bottom" : undefined,
          gridOptions: { columns: 6 },
        })
      );
    }
    controlSections.push({
      id: "climate",
      title: t("vehicles.climate_and_comfort", language),
      icon: "mdi:air-conditioner",
      cards: climateCards,
    });
  }

  // 3. Security & access section (never renders an empty heading when all doors/windows are closed).
  const securityControls = [
    ...(slots.securityLocks || []).filter((entityId) => entityId !== slots.primaryLock),
    ...(slots.securityCovers || []),
  ];
  const openDoorWindowAlerts = (slots.securityDoorsAndWindows || []).map((entityId) =>
    buildEntityTileCard(hass, entityId, {
      useEntityNameOnly: true,
      compact: true,
      color: "red",
      gridOptions: { columns: 6 },
      visibility: [stateCondition(entityId, "on")],
    })
  );

  if (securityControls.length > 0 || openDoorWindowAlerts.length > 0) {
    const securityVisibility =
      securityControls.length === 0
        ? anyEntityActiveVisibility(slots.securityDoorsAndWindows || [], ["on"])
        : undefined;
    controlSections.push({
      id: "security",
      title: t("vehicles.security_and_access", language),
      icon: "mdi:car-door",
      visibility: securityVisibility,
      cards: [
        ...securityControls.map((entityId) =>
          buildEntityTileCard(hass, entityId, {
            useEntityNameOnly: true,
            compact: true,
            gridOptions: { columns: 6 },
          })
        ),
        ...openDoorWindowAlerts,
      ],
    });
  }

  // 4. Remote controls section.
  if ((slots.remoteButtons || []).length > 0) {
    controlSections.push({
      id: "remote",
      title: t("vehicles.remote_controls", language),
      icon: "mdi:remote",
      isFullWidthGrid: true,
      cards: [
        {
          type: "custom:mj-quick-launcher-card",
          layout: "grid",
          card_surface: false,
          excluded_entities: options?.exclusions?.entities || [],
          items: slots.remoteButtons.map((entityId) => ({
            entity: entityId,
            name: resolveShortVehicleEntityName(hass, entityId, vehicleRecord.name),
            color: "primary",
          })),
          grid_options: { columns: 12 },
        },
      ],
    });
  }

  return controlSections;
}

function buildVehicleMapCardConfig(options, entities, mapOptions = {}) {
  const defaultPersonsMode = String(options?.vehicles?.map_persons || "me").trim().toLowerCase();
  const {
    defaultZoom = 12,
    hoursToShow = 24,
    aspectRatio = null,
    gridOptions = { columns: "full" },
  } = mapOptions;
  return {
    type: "custom:mj-vehicle-map-card",
    entities,
    default_persons_mode: defaultPersonsMode,
    default_zoom: defaultZoom,
    hours_to_show: hoursToShow,
    ...(aspectRatio ? { aspect_ratio: aspectRatio } : {}),
    grid_options: gridOptions,
  };
}

/**
 * Builds a native `#vehicle-<slug>` control popup (`custom:mj-popup-card`) displaying the
 * vehicle's single-car map (when location is tracked), live status card, and strictly
 * non-empty control sections.
 */
function buildVehicleControlPopup(hass, options, language, vehicleRecord) {
  const slots = vehicleRecord.slots || {};
  const controlSections = buildVehicleControlSections(hass, options, language, vehicleRecord);
  const popupCards = [];

  if (slots.location && hass?.states?.[slots.location]) {
    popupCards.push(
      buildVehicleMapCardConfig(options, [slots.location], {
        defaultZoom: 15,
        hoursToShow: 24,
        aspectRatio: "16:9",
        gridOptions: { columns: "full" },
      })
    );
  }

  popupCards.push(buildVehicleCardConfig(hass, vehicleRecord, { showDetails: true }));

  for (const section of controlSections) {
    popupCards.push(
      buildSectionHeading(section.title, section.icon, {
        headingStyle: "subtitle",
        visibility: section.visibility,
      })
    );
    if (section.isFullWidthGrid) {
      popupCards.push(...section.cards);
    } else {
      const fullWidthCards = section.cards.filter(
        (card) => card?.grid_options?.columns === 12 || card?.grid_options?.columns === "full"
      );
      const compactCards = section.cards.filter(
        (card) => card?.grid_options?.columns !== 12 && card?.grid_options?.columns !== "full"
      );
      if (fullWidthCards.length > 0) {
        popupCards.push(...fullWidthCards);
      }
      if (compactCards.length > 0) {
        popupCards.push({
          type: "grid",
          columns: 1,
          columns_md: compactCards.length === 1 ? 1 : 2,
          columns_lg: Math.min(3, compactCards.length),
          square: false,
          ...(section.visibility ? { visibility: section.visibility } : {}),
          cards: compactCards,
        });
      }
    }
  }

  return {
    type: "custom:mj-popup-card",
    hash: `#vehicle-${vehicleRecord.slug}`,
    name: vehicleRecord.name,
    icon: vehicleRecord.icon || "mdi:car-electric",
    width_desktop: "680px",
    prewarm: true,
    cards: popupCards,
  };
}

/**
 * Generates the unified Vehicles view:
 * - Desktop (>= 1024px): 2/3 Fleet map on the left + 1/3 stacked rich vehicle cards on the right.
 * - Tablet (~704-1023px): 2 rich vehicle cards per row on top + full-width Fleet map below
 *   (or single vehicle + map paired 50/50 side-by-side).
 * - Mobile (< ~704px): Stacked rich vehicle cards (1 per row) on top + Fleet map below.
 * - Tapping a vehicle opens its native `#vehicle-<slug>` control popup (or detail subview when popups disabled).
 */
export function generateVehiclesView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;
  const usePopups = isPopupsEnabled(options);

  const fleetTrackers = [];
  const vehicleCards = [];
  const vehiclePopups = [];

  for (const vehicleRecord of vehicles) {
    const slots = vehicleRecord.slots || {};
    if (slots.location && hass?.states?.[slots.location]) {
      fleetTrackers.push(slots.location);
    }

    vehicleCards.push(
      buildVehicleCardConfig(hass, vehicleRecord, {
        navigationPath: usePopups
          ? `#vehicle-${vehicleRecord.slug}`
          : `vehicle_${vehicleRecord.slug}`,
        showDetails: true,
      })
    );

    if (usePopups) {
      vehiclePopups.push(buildVehicleControlPopup(hass, options, language, vehicleRecord));
    }
  }

  const sections = [];
  const hasMap = fleetTrackers.length > 0;

  if (vehicleCards.length === 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [buildEmptyStateCard(t("vehicles.no_vehicles", language), "mdi:car-off")],
    });
  } else if (hasMap) {
    const desktopMapRows = Math.min(11, Math.max(7, vehicleCards.length * 4));
    const desktopMapCard = buildVehicleMapCardConfig(options, fleetTrackers, {
      defaultZoom: 12,
      hoursToShow: 24,
      gridOptions: { columns: "full", rows: desktopMapRows },
    });
    const isSingleVehicle = vehicleCards.length === 1;
    const mobileTabletVehicleCards = vehicleCards.map((card) => ({
      ...card,
      grid_options: { columns: 12 },
    }));
    const mobileMapCard = buildVehicleMapCardConfig(options, fleetTrackers, {
      defaultZoom: 12,
      hoursToShow: 24,
      gridOptions: { columns: isSingleVehicle ? 12 : "full", rows: 5 },
    });

    // Mobile (12 sub-cols -> 1 car/row) & Fold/tablet/narrow desktop (< 1280px, 24 sub-cols -> 2 cars/row):
    // Vehicle cards first, Fleet map directly underneath (or 50/50 beside a single vehicle on 2-col).
    sections.push({
      type: "grid",
      column_span: 3,
      visibility: [screenCondition("(max-width: 1279px)")],
      cards: [...mobileTabletVehicleCards, mobileMapCard],
    });

    // Wide desktop (>= 1280px): 2/3 Fleet map on the left + 1/3 stacked rich vehicle cards on the right.
    sections.push({
      type: "grid",
      column_span: 2,
      visibility: [screenCondition("(min-width: 1280px)")],
      cards: [desktopMapCard],
    });
    sections.push({
      type: "grid",
      column_span: 1,
      visibility: [screenCondition("(min-width: 1280px)")],
      cards: vehicleCards,
    });
  } else {
    // Mobile (12 sub-cols -> 1 car/row) & Fold/tablet/narrow desktop (< 1280px, 24 sub-cols -> 2 cars/row).
    sections.push({
      type: "grid",
      column_span: 3,
      visibility: [screenCondition("(max-width: 1279px)")],
      cards: vehicleCards.map((card) => ({
        ...card,
        grid_options: { columns: vehicleCards.length === 1 ? "full" : 12 },
      })),
    });

    // Wide desktop (>= 1280px, 36 sub-cols): 18+18 (50/50) for 2 cars, 12+12+12 (3/row) for 3+ cars.
    sections.push({
      type: "grid",
      column_span: 3,
      visibility: [screenCondition("(min-width: 1280px)")],
      cards: vehicleCards.map((card) => ({
        ...card,
        grid_options: {
          columns:
            vehicleCards.length === 1 ? "full" : vehicleCards.length === 2 ? 18 : 12,
        },
      })),
    });
  }

  const overlayFooter = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, { hasEnergy, hasVehicles }),
      ...vehiclePopups,
    ],
    3
  );
  if (overlayFooter) {
    sections.push(overlayFooter);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.vehicles", language),
    path: "vehicles",
    icon: "mdi:car-electric",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    sections,
  };
}

/**
 * Generates an individual vehicle detail subview (vehicle_<slug>, subview: true) for
 * installations with popups disabled or direct deep links, using the same zero-empty-section
 * builder as the native vehicle control popup.
 */
export function generateVehicleDetailView(options, hass, vehicleSlug) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;
  const vehicleRecord = vehicles.find((item) => item.slug === vehicleSlug) || vehicles[0];

  if (!vehicleRecord) {
    return {
      title: t("views.vehicles", language),
      path: `vehicle_${vehicleSlug}`,
      subview: true,
      type: "sections",
      max_columns: 3,
      sections: [
        {
          type: "grid",
          cards: [buildEmptyStateCard(t("vehicles.no_vehicles", language), "mdi:car-off")],
        },
        buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 3),
      ].filter(Boolean),
    };
  }

  const slots = vehicleRecord.slots || {};
  const sections = [];

  const hasMap = Boolean(slots.location && hass?.states?.[slots.location]);
  sections.push({
    type: "grid",
    column_span: hasMap ? 1 : 2,
    cards: [buildVehicleCardConfig(hass, vehicleRecord, { showDetails: true })],
  });

  if (hasMap) {
    sections.push({
      type: "grid",
      column_span: 1,
      cards: [
        buildVehicleMapCardConfig(options, [slots.location], {
          defaultZoom: 15,
          hoursToShow: 24,
          aspectRatio: "16:11",
          gridOptions: { columns: "full" },
        }),
      ],
    });
  }

  const controlSections = buildVehicleControlSections(hass, options, language, vehicleRecord);
  for (const section of controlSections) {
    sections.push({
      type: "grid",
      ...(section.visibility ? { visibility: section.visibility } : {}),
      cards: [
        buildSectionHeading(section.title, section.icon),
        ...section.cards,
      ],
    });
  }

  const navbarSection = buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 2);
  if (navbarSection) {
    sections.push(navbarSection);
  }

  return {
    title: vehicleRecord.name,
    path: `vehicle_${vehicleRecord.slug}`,
    icon: vehicleRecord.icon,
    subview: true,
    type: "sections",
    max_columns: 2,
    dense_section_placement: true,
    sections,
  };
}
