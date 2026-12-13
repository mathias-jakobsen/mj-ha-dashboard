/**
 * Integrated Energy view generator driven 100% by options.energy (zero hardcoded entities).
 * Supports custom:mj-energy-price-card or native sensor graph fallback, daily highlights,
 * price thresholds, and related managed devices.
 */

import { resolveLanguage, t } from "../config/translations.js";
import {
  buildEmptyStateCard,
  buildEnergyChartCard,
  buildEntityTileCard,
  buildSensorTrendTileCard,
} from "../builders/cards.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarSection } from "../builders/navbar.js";
import { getHouseEnergySensors, hasEnergyView } from "../helpers/registries.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { availableEntityVisibility } from "../helpers/visibility.js";

/**
 * Generates the integrated Energy sections view.
 *
 * @param {Object} options - Merged strategy options.
 * @param {Object} hass - Home Assistant state object.
 * @returns {Object} Home Assistant sections view configuration.
 */
export function generateEnergyView(options, hass) {
  const language = resolveLanguage(options, hass);
  const energyOptions = options?.energy || {};
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasVehicles = vehicles.length > 0;
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);

  const sections = [];

  // 1. Primary interactive chart section (skip redundant heading when custom price card renders its own header).
  const chartCard = buildEnergyChartCard(options, { fullWidth: true });
  const hasCustomChartCard = Boolean(energyOptions.chart_card && energyOptions.chart_card.type);
  if (chartCard) {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: hasCustomChartCard
        ? [chartCard]
        : [buildSectionHeading(t("sections.electricity_prices", language), "mdi:flash"), chartCard],
    });
  }

  // 2. Daily highlights section (skip duplicate Current price when custom chart card already displays it).
  const highlightCards = [];
  if (
    !hasCustomChartCard &&
    energyOptions.price_entity &&
    hass?.states?.[energyOptions.price_entity]
  ) {
    highlightCards.push(
      buildEntityTileCard(hass, energyOptions.price_entity, {
        compact: true,
        name: t("energy.current_price", language),
        icon: "mdi:flash",
        color: "primary",
        gridOptions: { columns: 6 },
      })
    );
  }
  if (
    energyOptions.remaining_lowest_entity &&
    hass?.states?.[energyOptions.remaining_lowest_entity]
  ) {
    highlightCards.push(
      buildEntityTileCard(hass, energyOptions.remaining_lowest_entity, {
        compact: true,
        name: t("energy.lowest_remaining_today", language),
        color: "green",
        stateContent: ["state", "time_window"],
        gridOptions: { columns: 6 },
      })
    );
  }
  if (energyOptions.today_lowest_entity && hass?.states?.[energyOptions.today_lowest_entity]) {
    highlightCards.push(
      buildEntityTileCard(hass, energyOptions.today_lowest_entity, {
        compact: true,
        name: t("energy.lowest_today", language),
        color: "green",
        stateContent: ["state", "time_window"],
        gridOptions: { columns: 6 },
      })
    );
  }
  if (energyOptions.today_highest_entity && hass?.states?.[energyOptions.today_highest_entity]) {
    highlightCards.push(
      buildEntityTileCard(hass, energyOptions.today_highest_entity, {
        compact: true,
        name: t("energy.highest_today", language),
        color: "red",
        stateContent: ["state", "time_window"],
        gridOptions: { columns: 6 },
      })
    );
  }
  if (
    energyOptions.tomorrow_lowest_entity &&
    hass?.states?.[energyOptions.tomorrow_lowest_entity]
  ) {
    highlightCards.push(
      buildEntityTileCard(hass, energyOptions.tomorrow_lowest_entity, {
        compact: true,
        name: t("energy.lowest_tomorrow", language),
        color: "green",
        stateContent: ["state", "time_window"],
        gridOptions: { columns: 6 },
        visibility: availableEntityVisibility(energyOptions.tomorrow_lowest_entity),
      })
    );
  }
  if (
    energyOptions.tomorrow_highest_entity &&
    hass?.states?.[energyOptions.tomorrow_highest_entity]
  ) {
    highlightCards.push(
      buildEntityTileCard(hass, energyOptions.tomorrow_highest_entity, {
        compact: true,
        name: t("energy.highest_tomorrow", language),
        color: "red",
        stateContent: ["state", "time_window"],
        gridOptions: { columns: 6 },
        visibility: availableEntityVisibility(energyOptions.tomorrow_highest_entity),
      })
    );
  }

  if (highlightCards.length > 0) {
    sections.push({
      type: "grid",
      cards: [
        buildSectionHeading(t("energy.daily_highlights", language), "mdi:calendar-today"),
        ...highlightCards,
      ],
    });
  }

  // 3. Price thresholds and related managed devices section.
  const thresholdItems = Array.isArray(energyOptions.threshold_entities)
    ? energyOptions.threshold_entities
    : [];
  const relatedEntities = Array.isArray(energyOptions.related_entities)
    ? energyOptions.related_entities
    : [];

  const controlCards = [];
  for (const thresholdItem of thresholdItems) {
    const thresholdEntityId =
      typeof thresholdItem === "string" ? thresholdItem : thresholdItem?.entity;
    if (!thresholdEntityId || !hass?.states?.[thresholdEntityId]) {
      continue;
    }
    controlCards.push(
      buildEntityTileCard(hass, thresholdEntityId, {
        name: typeof thresholdItem === "object" ? thresholdItem.name : undefined,
        color: typeof thresholdItem === "object" ? thresholdItem.color : undefined,
      })
    );
  }

  for (const relatedEntityId of relatedEntities) {
    if (!relatedEntityId || !hass?.states?.[relatedEntityId]) {
      continue;
    }
    controlCards.push(buildEntityTileCard(hass, relatedEntityId));
  }

  if (controlCards.length > 0) {
    sections.push({
      type: "grid",
      cards: [
        buildSectionHeading(t("energy.price_thresholds", language), "mdi:tune-vertical"),
        ...controlCards,
      ],
    });
  }

  if (sections.length === 0) {
    const fallbackEnergySensors = getHouseEnergySensors(hass, options, vehicleEntityIdSet);
    if (fallbackEnergySensors.length > 0) {
      sections.push({
        type: "grid",
        column_span: 2,
        cards: [
          buildSectionHeading(t("energy.power_and_energy", language), "mdi:flash"),
          ...fallbackEnergySensors.map((entityId) =>
            buildSensorTrendTileCard(hass, entityId, { gridOptions: { columns: 6 } })
          ),
        ],
      });
    } else {
      sections.push({
        type: "grid",
        cards: [buildEmptyStateCard(t("sections.electricity_prices", language), "mdi:flash-off")],
      });
    }
  }

  const navbarSection = buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 2);
  if (navbarSection) {
    sections.push(navbarSection);
  }

  return {
    title: t("views.energy", language),
    path: "energy",
    icon: "mdi:flash",
    type: "sections",
    max_columns: 2,
    dense_section_placement: true,
    sections,
  };
}
