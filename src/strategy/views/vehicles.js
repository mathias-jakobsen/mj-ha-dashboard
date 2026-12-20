/**
 * Refined Vehicles overview and vehicle_<slug> detail subviews (v13):
 * - Overview: Clean custom:mj-vehicle-card per vehicle (battery bar, charge-limit tick, rounded km,
 *   live status pills, 4 capability-aware quick buttons) + full-width Fleet map.
 * - Detail subview:
 *   - Top 2+1 Hero band: Expanded mj-vehicle-card (with inside/outside temp, mileage, all-closed status)
 *     paired directly alongside the live Location Map on Fold/tablet/desktop.
 *   - Charging: Adjustable limits/ports + 24h battery trend-graph + conditional charging telemetry
 *     visible only while plugged in or charging.
 *   - Climate & comfort: Thermostat + symmetric 2-column seat/steering/defrost tiles.
 *   - Security & access: Controls + door/window alerts shown ONLY when open (zero dead "Closed" rows).
 *   - Remote controls: Compact native launcher grid.
 */

import { resolveLanguage, t } from "../config/translations.js";
import {
  buildEmptyStateCard,
  buildEntityTileCard,
} from "../builders/cards.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarSection } from "../builders/navbar.js";
import { hasEnergyView } from "../helpers/registries.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { orCondition, stateCondition } from "../helpers/visibility.js";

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
 * Generates the polished Vehicles overview view:
 * Clean mj-vehicle-card per vehicle (2 balanced columns for 2 cars, 3 for 3+) + full-width Fleet map.
 */
export function generateVehiclesView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;

  const sections = [];
  const fleetTrackers = [];

  for (const vehicleRecord of vehicles) {
    const slots = vehicleRecord.slots;
    if (slots.location && hass?.states?.[slots.location]) {
      fleetTrackers.push(slots.location);
    }

    sections.push({
      type: "grid",
      cards: [
        buildVehicleCardConfig(hass, vehicleRecord, {
          navigationPath: `vehicle_${vehicleRecord.slug}`,
          showDetails: false,
        }),
      ],
    });
  }

  const overviewMaxColumns = vehicles.length <= 1 ? 1 : vehicles.length === 2 ? 2 : 3;

  if (fleetTrackers.length > 0) {
    sections.push({
      type: "grid",
      column_span: overviewMaxColumns,
      cards: [
        buildSectionHeading(t("vehicles.fleet_map", language), "mdi:map-marker-radius"),
        {
          type: "map",
          entities: fleetTrackers,
          aspect_ratio: "16:9",
          default_zoom: 12,
          hours_to_show: 24,
          grid_options: { columns: "full" },
        },
      ],
    });
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      cards: [buildEmptyStateCard(t("vehicles.no_vehicles", language), "mdi:car-off")],
    });
  }

  const navbarSection = buildNavbarSection(
    options,
    language,
    { hasEnergy, hasVehicles },
    overviewMaxColumns
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;
  const basePath = `/${options.dashboard_path || "lovelace"}`;

  return {
    title: t("views.vehicles", language),
    path: "vehicles",
    icon: "mdi:car-electric",
    ...(useNavbar ? { subview: true, back_path: `${basePath}/home` } : {}),
    type: "sections",
    max_columns: overviewMaxColumns,
    sections,
  };
}

/**
 * Generates a razor-sharp individual vehicle detail subview (vehicle_<slug>, subview: true):
 * - Top Row: Hero mj-vehicle-card (2 cols, with live telemetry chips) + Live Map (1 col).
 * - Focused Charging, 2-column Climate, Open-only Door/Window Security, and compact Remote grid.
 */
export function generateVehicleDetailView(options, hass, vehicleSlug) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;
  const basePath = `/${options.dashboard_path || "lovelace"}`;
  const vehiclesBackPath = `${basePath}/vehicles`;
  const vehicleRecord = vehicles.find((item) => item.slug === vehicleSlug) || vehicles[0];

  if (!vehicleRecord) {
    return {
      title: t("views.vehicles", language),
      path: `vehicle_${vehicleSlug}`,
      subview: true,
      back_path: vehiclesBackPath,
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

  const slots = vehicleRecord.slots;
  const sections = [];

  // 1. Balanced 1+1 Hero band: Expanded mj-vehicle-card alongside Live Location Map (no empty void on Fold/desktop).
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
        {
          type: "map",
          entities: [slots.location],
          aspect_ratio: "16:11",
          default_zoom: 15,
          hours_to_show: 24,
          grid_options: { columns: "full" },
        },
      ],
    });
  }

  // 2. Charging section (limits, ports, conditional active charging telemetry; no duplicate Hero badges/battery).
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

  const chargingCards = [
    buildSectionHeading(t("vehicles.charging_control", language), "mdi:ev-station"),
    ...nonLimitChargingNumbers.map((entityId) =>
      buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: true,
        inlineControl: false,
        featuresPosition: "bottom",
        numericStyle: "slider",
        gridOptions: { columns: 12 },
      })
    ),
    ...slots.chargingCoversAndLocks.map((entityId) =>
      buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: true,
        compact: true,
        gridOptions: { columns: 6 },
      })
    ),
    ...validChargingSensors.map((entityId) =>
      buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: true,
        compact: true,
        gridOptions: { columns: 6 },
        visibility: chargingVisibility,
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

  if (chargingCards.length > 1) {
    sections.push({ type: "grid", cards: chargingCards });
  }

  // 3. Climate & comfort section (thermostat + clean 2-col seat/steering/defrost; temp/HVAC already in Hero).
  const nonButtonClimateControls = (slots.climateControls || []).filter(
    (entityId) => !entityId.startsWith("button.")
  );

  if (slots.climate || nonButtonClimateControls.length > 0) {
    const climateCards = [
      buildSectionHeading(t("vehicles.climate_and_comfort", language), "mdi:air-conditioner"),
    ];
    if (slots.climate) {
      climateCards.push(
        buildEntityTileCard(hass, slots.climate, {
          useEntityNameOnly: true,
          featuresPosition: "bottom",
          gridOptions: { columns: 6 },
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
    sections.push({ type: "grid", cards: climateCards });
  }

  // 4. Security & access section (controls + doors/windows shown ONLY when open in red).
  const securityControls = [
    ...slots.securityLocks.filter((entityId) => entityId !== slots.primaryLock),
    ...slots.securityCovers,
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
    sections.push({
      type: "grid",
      cards: [
        buildSectionHeading(t("vehicles.security_and_access", language), "mdi:car-door"),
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

  // 5. Compact Remote controls grid (map is already up in the Hero band).
  if (slots.remoteButtons.length > 0) {
    sections.push({
      type: "grid",
      cards: [
        buildSectionHeading(t("vehicles.remote_controls", language), "mdi:remote"),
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

  const navbarSection = buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 2);
  if (navbarSection) {
    sections.push(navbarSection);
  }

  return {
    title: vehicleRecord.name,
    path: `vehicle_${vehicleRecord.slug}`,
    icon: vehicleRecord.icon,
    subview: true,
    back_path: vehiclesBackPath,
    type: "sections",
    max_columns: 2,
    dense_section_placement: true,
    sections,
  };
}
