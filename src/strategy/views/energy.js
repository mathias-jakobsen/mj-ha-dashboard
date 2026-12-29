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
import { discoverEnergyPriceSetup } from "../helpers/energy.js";
import { getHouseEnergySensors, hasEnergyView } from "../helpers/registries.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { availableEntityVisibility, screenCondition } from "../helpers/visibility.js";

const THRESHOLD_TIER_TRANSLATION_KEYS = {
  low: "energy.threshold_low",
  medium: "energy.threshold_medium",
  high: "energy.threshold_high",
};

/**
 * Resolves a concise display name for an energy price threshold tile, avoiding
 * verbose parent device name prefixes when no custom name is configured.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Threshold entity ID.
 * @param {string|Object} thresholdItem - Threshold entry from energy setup or user options.
 * @param {string} language - Resolved dashboard language code.
 * @returns {string|undefined} Explicit tile name, or undefined to delegate to native entity-only naming.
 */
function resolveThresholdTileName(hass, entityId, thresholdItem, language) {
  if (typeof thresholdItem === "object" && thresholdItem?.name) {
    return thresholdItem.name;
  }

  const tierTranslationKey =
    typeof thresholdItem === "object"
      ? THRESHOLD_TIER_TRANSLATION_KEYS[thresholdItem?.tier]
      : null;
  if (tierTranslationKey) {
    return t(tierTranslationKey, language);
  }

  const entityEntry = hass?.entities?.[entityId];
  const deviceEntry = entityEntry?.device_id ? hass?.devices?.[entityEntry.device_id] : null;
  const deviceName = String(deviceEntry?.name_by_user || deviceEntry?.name || "").trim();
  const friendlyName = String(hass?.states?.[entityId]?.attributes?.friendly_name || "").trim();
  if (deviceName && friendlyName.toLowerCase().startsWith(deviceName.toLowerCase())) {
    const strippedName = friendlyName
      .slice(deviceName.length)
      .replace(/^[\s\-–:]+/, "")
      .trim();
    if (strippedName) {
      return strippedName.charAt(0).toUpperCase() + strippedName.slice(1);
    }
  }

  return undefined;
}

/**
 * Generates the integrated Energy sections view.
 *
 * @param {Object} options - Merged strategy options.
 * @param {Object} hass - Home Assistant state object.
 * @returns {Object} Home Assistant sections view configuration.
 */
export function generateEnergyView(options, hass) {
  const language = resolveLanguage(options, hass);
  const energySetup = discoverEnergyPriceSetup(hass, options);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasVehicles = vehicles.length > 0;
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);

  const sections = [];

  // 1. Primary interactive chart section (skip redundant heading when custom price card renders its own header).
  const chartCard = buildEnergyChartCard(hass, options, { fullWidth: true });
  const isFirstPartyPriceCard = chartCard?.type === "custom:mj-energy-price-card";
  const hasRichPriceHeader = Boolean(
    chartCard && (isFirstPartyPriceCard || chartCard.type !== "sensor")
  );
  if (chartCard) {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: hasRichPriceHeader
        ? [chartCard]
        : [buildSectionHeading(t("sections.electricity_prices", language), "mdi:flash"), chartCard],
    });
  }

  // 2. Daily highlights & Price thresholds: skip duplicates when mj-energy-price-card already includes
  //    KPI summary tiles, Best time window planner, and built-in inline Price threshold steppers.
  const highlightCards = [];
  if (!isFirstPartyPriceCard) {
    if (!hasRichPriceHeader && energySetup.priceEntity && hass?.states?.[energySetup.priceEntity]) {
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.priceEntity, {
          compact: true,
          name: t("energy.current_price", language),
          icon: "mdi:flash",
          color: "primary",
          gridOptions: { columns: 6 },
        })
      );
    }
    if (energySetup.cheapestWindowEntity && hass?.states?.[energySetup.cheapestWindowEntity]) {
      const isWindowActiveNow =
        Boolean(
          energySetup.inCheapestWindowEntity &&
            hass?.states?.[energySetup.inCheapestWindowEntity]?.state === "on"
        ) || Boolean(hass?.states?.[energySetup.cheapestWindowEntity]?.attributes?.is_active_now);
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.cheapestWindowEntity, {
          compact: true,
          name: isWindowActiveNow
            ? t("energy.cheapest_window_now", language)
            : t("energy.cheapest_window", language),
          icon: isWindowActiveNow ? "mdi:leaf" : "mdi:clock-fast",
          color: "green",
          stateContent: ["state", "time_window"],
          gridOptions: { columns: 6 },
          visibility: availableEntityVisibility(energySetup.cheapestWindowEntity),
        })
      );
    }
    if (energySetup.remainingLowestEntity && hass?.states?.[energySetup.remainingLowestEntity]) {
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.remainingLowestEntity, {
          compact: true,
          name: t("energy.lowest_remaining_today", language),
          color: "green",
          stateContent: ["state", "time_window"],
          gridOptions: { columns: 6 },
        })
      );
    }
    if (energySetup.todayLowestEntity && hass?.states?.[energySetup.todayLowestEntity]) {
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.todayLowestEntity, {
          compact: true,
          name: t("energy.lowest_today", language),
          color: "green",
          stateContent: ["state", "time_window"],
          gridOptions: { columns: 6 },
        })
      );
    }
    if (energySetup.todayHighestEntity && hass?.states?.[energySetup.todayHighestEntity]) {
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.todayHighestEntity, {
          compact: true,
          name: t("energy.highest_today", language),
          color: "red",
          stateContent: ["state", "time_window"],
          gridOptions: { columns: 6 },
        })
      );
    }
    if (energySetup.tomorrowLowestEntity && hass?.states?.[energySetup.tomorrowLowestEntity]) {
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.tomorrowLowestEntity, {
          compact: true,
          name: t("energy.lowest_tomorrow", language),
          color: "green",
          stateContent: ["state", "time_window"],
          gridOptions: { columns: 6 },
          visibility: availableEntityVisibility(energySetup.tomorrowLowestEntity),
        })
      );
    }
    if (energySetup.tomorrowHighestEntity && hass?.states?.[energySetup.tomorrowHighestEntity]) {
      highlightCards.push(
        buildEntityTileCard(hass, energySetup.tomorrowHighestEntity, {
          compact: true,
          name: t("energy.highest_tomorrow", language),
          color: "red",
          stateContent: ["state", "time_window"],
          gridOptions: { columns: 6 },
          visibility: availableEntityVisibility(energySetup.tomorrowHighestEntity),
        })
      );
    }
  }

  const sidebarCards = [];
  if (highlightCards.length > 0) {
    sidebarCards.push(
      buildSectionHeading(t("energy.daily_highlights", language), "mdi:calendar-today"),
      ...highlightCards
    );
  }

  // 3. Price thresholds (only when fallback chart is used) and related managed devices.
  const thresholdItems = isFirstPartyPriceCard ? [] : energySetup.thresholdItems;
  const relatedEntities = energySetup.relatedEntities;

  const controlCards = [];
  for (const thresholdItem of thresholdItems) {
    const thresholdEntityId =
      typeof thresholdItem === "string" ? thresholdItem : thresholdItem?.entity;
    if (!thresholdEntityId || !hass?.states?.[thresholdEntityId]) {
      continue;
    }
    const resolvedName = resolveThresholdTileName(hass, thresholdEntityId, thresholdItem, language);
    controlCards.push(
      buildEntityTileCard(hass, thresholdEntityId, {
        name: resolvedName,
        useEntityNameOnly: resolvedName === undefined,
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
    sidebarCards.push(
      buildSectionHeading(
        thresholdItems.length > 0
          ? t("energy.price_thresholds", language)
          : t("energy.managed_devices", language),
        thresholdItems.length > 0 ? "mdi:tune-vertical" : "mdi:lightning-bolt-outline"
      ),
      ...controlCards
    );
  }

  if (chartCard && sections.length > 0) {
    sections[0].column_span = sidebarCards.length > 0 ? 2 : 3;
  }

  if (sidebarCards.length > 0) {
    if (chartCard) {
      // Wide desktop (>= 1280px): 1/3 sidebar beside chart.
      sections.push({
        type: "grid",
        column_span: 1,
        visibility: [screenCondition("(min-width: 1280px)")],
        cards: sidebarCards,
      });
      // Mobile, Fold, tablet & narrow desktop (< 1280px): full-width stacked below chart (no 50% orphan).
      sections.push({
        type: "grid",
        column_span: 3,
        visibility: [screenCondition("(max-width: 1279px)")],
        cards: sidebarCards,
      });
    } else {
      sections.push({
        type: "grid",
        column_span: 3,
        cards: sidebarCards,
      });
    }
  }

  const shownEnergyIds = new Set(
    [
      energySetup.priceEntity,
      energySetup.priceLevelEntity,
      energySetup.remainingLowestEntity,
      energySetup.todayLowestEntity,
      energySetup.todayHighestEntity,
      energySetup.tomorrowLowestEntity,
      energySetup.tomorrowHighestEntity,
      energySetup.cheapestWindowEntity,
      energySetup.inCheapestWindowEntity,
      ...relatedEntities,
    ].filter(Boolean)
  );
  const houseEnergySensors = getHouseEnergySensors(hass, options, vehicleEntityIdSet).filter(
    (entityId) => !shownEnergyIds.has(entityId)
  );
  if (houseEnergySensors.length > 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        buildSectionHeading(t("energy.power_and_energy", language), "mdi:flash"),
        ...houseEnergySensors.map((entityId) =>
          buildSensorTrendTileCard(hass, entityId, { gridOptions: { columns: 12 } })
        ),
      ],
    });
  } else if (sections.length === 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [buildEmptyStateCard(t("sections.electricity_prices", language), "mdi:flash-off")],
    });
  }

  const navbarSection = buildNavbarSection(options, language, { hasEnergy, hasVehicles }, 3);
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.energy", language),
    path: "energy",
    icon: "mdi:flash",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}
