/**
 * Generic electricity price device and sibling entity discovery for Home Assistant.
 *
 * Design principles:
 * - 100% generic and registry-driven (zero hardcoded personal entity IDs).
 * - Auto-discovers spot/total electricity price sensors exposing multi-slot price arrays
 *   (raw_today/raw_tomorrow, today/tomorrow, prices, or data) across integrations such as
 *   Danish Energy Prices, Energi Data Service, Nordpool, Stromligning, Tibber, and EPEX Spot.
 * - Walks Home Assistant device_id and parent_device_id chains to automatically pair sibling
 *   entities on the same device: price level enum, daily min/max highlights, cheapest window
 *   sensor and binary indicator, and editable low/medium/high price threshold numbers.
 * - Explicit YAML overrides in options.energy.* always take precedence when the target entity exists.
 */

export const KNOWN_ENERGY_PRICE_PLATFORMS = new Set([
  "danish_energy_prices",
  "energidataservice",
  "nordpool",
  "tibber",
  "stromligning",
  "epex_spot",
  "entsoe",
  "frank_energie",
  "amber_electric",
]);

const PRICE_LEVEL_VALUES = new Set(["low", "medium", "high", "extreme"]);

/**
 * Walks a device and its parent_device_id ancestors in Home Assistant's device registry.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null} deviceId - Starting device ID.
 * @returns {Array<Object>} Device registry entries from child to root ancestor.
 */
function getEnergyDeviceChain(hass, deviceId) {
  const chain = [];
  const visited = new Set();
  let currentId = deviceId || null;
  let depth = 0;

  while (currentId && !visited.has(currentId) && depth < 6) {
    visited.add(currentId);
    const deviceEntry = hass?.devices?.[currentId];
    if (!deviceEntry) {
      break;
    }
    chain.push(deviceEntry);
    currentId = deviceEntry.parent_device_id || null;
    depth += 1;
  }

  return chain;
}

/**
 * Resolves the root device ID for a device by walking parent_device_id links.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null} deviceId - Starting device ID.
 * @returns {string|null} Root device ID or original device ID.
 */
function resolveRootDeviceId(hass, deviceId) {
  if (!deviceId) {
    return null;
  }
  const chain = getEnergyDeviceChain(hass, deviceId);
  return chain.length > 0 ? chain[chain.length - 1].id : deviceId;
}

/**
 * Checks whether an entity is visible and not excluded by registry flags or user exclusions.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Home Assistant entity ID.
 * @param {Object} [options={}] - Optional strategy or card options with exclusions.
 * @param {boolean} [allowDiagnostic=false] - Whether diagnostic/config entities are allowed.
 * @returns {boolean} True when the entity is visible and allowed.
 */
function isEnergyEntityAllowed(hass, entityId, options = {}, allowDiagnostic = false) {
  if (!entityId || !hass?.states?.[entityId]) {
    return false;
  }

  const excludedEntities = new Set(
    options?.exclusions?.entities || options?.excluded_entities || []
  );
  const excludedDevices = new Set(
    options?.exclusions?.devices || options?.excluded_devices || []
  );
  const excludedLabels = new Set(
    options?.exclusions?.labels || options?.excluded_labels || []
  );

  if (excludedEntities.has(entityId)) {
    return false;
  }

  const entityEntry = hass.entities?.[entityId];
  if (entityEntry) {
    if (
      entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null
    ) {
      return false;
    }
    if (
      !allowDiagnostic &&
      (entityEntry.entity_category === "diagnostic" ||
        entityEntry.entity_category === "config")
    ) {
      return false;
    }
  }

  const deviceChain = getEnergyDeviceChain(hass, entityEntry?.device_id);
  if (deviceChain.some((device) => device.disabled_by != null)) {
    return false;
  }
  if (deviceChain.some((device) => excludedDevices.has(device.id))) {
    return false;
  }

  if (excludedLabels.size > 0) {
    const allLabels = [
      ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
      ...deviceChain.flatMap((device) =>
        Array.isArray(device.labels) ? device.labels : []
      ),
    ];
    if (allLabels.some((labelId) => excludedLabels.has(labelId))) {
      return false;
    }
  }

  return true;
}

/**
 * Verifies whether an array contains structured timestamp/price slot objects.
 *
 * @param {Array} candidateList - Candidate array attribute.
 * @returns {boolean} True if entries look like electricity price slots.
 */
function looksLikePriceSlotArray(candidateList) {
  if (!Array.isArray(candidateList) || candidateList.length === 0) {
    return false;
  }
  const sample = candidateList.find((entry) => entry && typeof entry === "object");
  if (!sample) {
    return false;
  }
  const hasTimestamp =
    sample.hour !== undefined ||
    sample.start !== undefined ||
    sample.startsAt !== undefined ||
    sample.starts_at !== undefined ||
    sample.start_time !== undefined ||
    sample.time !== undefined;
  const hasPrice =
    sample.price !== undefined ||
    sample.value !== undefined ||
    sample.total !== undefined ||
    sample.price_per_kwh !== undefined;
  return hasTimestamp && hasPrice;
}

/**
 * Verifies whether an array looks like a flat numeric daily price series (24h or 15-min).
 *
 * @param {Array} candidateList - Candidate array attribute.
 * @returns {boolean} True if entries are numeric values in typical daily slot counts.
 */
function looksLikeFlatPriceArray(candidateList) {
  if (!Array.isArray(candidateList) || candidateList.length < 12) {
    return false;
  }
  return candidateList.slice(0, 6).every((value) => {
    const numeric = Number(value);
    return value !== null && value !== "" && !Number.isNaN(numeric) && Number.isFinite(numeric);
  });
}

/**
 * Determines whether a sensor state exposes multi-slot electricity price series attributes
 * suitable for interactive chart rendering (custom:mj-energy-price-card).
 *
 * @param {Object|null} stateObject - Home Assistant state object for a sensor.
 * @returns {boolean} True when structured or flat hourly/15-min price series attributes exist.
 */
export function hasPriceSeriesAttributes(stateObject) {
  const attributes = stateObject?.attributes;
  if (!attributes || typeof attributes !== "object") {
    return false;
  }

  if (looksLikePriceSlotArray(attributes.raw_today)) {
    return true;
  }
  if (looksLikeFlatPriceArray(attributes.today)) {
    return true;
  }
  if (looksLikePriceSlotArray(attributes.prices)) {
    return true;
  }
  if (looksLikePriceSlotArray(attributes.data)) {
    return true;
  }
  if (Array.isArray(attributes.raw_today) || Array.isArray(attributes.today)) {
    const unitLower = String(attributes.unit_of_measurement || "").toLowerCase();
    return unitLower.includes("/kwh") || unitLower.includes("/mwh");
  }
  return false;
}

/**
 * Scores a sensor entity for likelihood of being the primary current electricity price sensor.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Candidate sensor entity ID.
 * @returns {number} Suitability score (higher is better; <= 0 means unsuitable).
 */
function scorePrimaryPriceCandidate(hass, entityId) {
  if (!entityId.startsWith("sensor.")) {
    return 0;
  }
  const stateObject = hass?.states?.[entityId];
  if (!stateObject) {
    return 0;
  }

  const attributes = stateObject.attributes || {};
  const entityEntry = hass.entities?.[entityId];
  const platformLower = String(entityEntry?.platform || "").toLowerCase();
  const translationKeyLower = String(entityEntry?.translation_key || "").toLowerCase();
  const entityIdLower = entityId.toLowerCase();
  const unitLower = String(attributes.unit_of_measurement || "").toLowerCase();
  const deviceClassLower = String(attributes.device_class || "").toLowerCase();

  // Exclude summary, min/max, enum level, and cheapest-window sensors from primary selection.
  if (deviceClassLower === "enum") {
    return 0;
  }
  const combinedKey = `${translationKeyLower} ${entityIdLower}`;
  if (
    /(lowest|highest|remaining_min|today_min|today_max|tomorrow_min|tomorrow_max|cheapest_window|best_window|price_level|average_price|mean_price|tomorrow_)/.test(
      combinedKey
    )
  ) {
    return 0;
  }

  let score = 0;

  if (looksLikePriceSlotArray(attributes.raw_today)) {
    score += 55;
  } else if (looksLikeFlatPriceArray(attributes.today)) {
    score += 45;
  } else if (looksLikePriceSlotArray(attributes.prices) || looksLikePriceSlotArray(attributes.data)) {
    score += 40;
  } else if (
    (Array.isArray(attributes.raw_today) || Array.isArray(attributes.today)) &&
    (KNOWN_ENERGY_PRICE_PLATFORMS.has(platformLower) ||
      unitLower.includes("/kwh") ||
      unitLower.includes("/mwh"))
  ) {
    // Valid empty array (e.g. awaiting initial fetch right after HA startup).
    score += 25;
  }

  if (KNOWN_ENERGY_PRICE_PLATFORMS.has(platformLower)) {
    score += 30;
  }

  if (unitLower.includes("/kwh") || unitLower.includes("/mwh")) {
    score += 15;
  }

  if (
    /(current_price|electricity_price|energy_price|spot_price|elpris|energi_data_service|nordpool|stromligning|tibber|epex)/.test(
      combinedKey
    )
  ) {
    score += 15;
  }

  const numericState = Number(stateObject.state);
  if (
    stateObject.state !== "unavailable" &&
    stateObject.state !== "unknown" &&
    stateObject.state !== "" &&
    !Number.isNaN(numericState) &&
    Number.isFinite(numericState)
  ) {
    score += 10;
  }

  if (entityEntry?.device_id) {
    score += 5;
  }

  return score;
}

/**
 * Discovers all related sibling entities on the same Home Assistant device tree
 * as a given electricity price sensor (thresholds, price level, daily highlights, cheapest window).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null} priceEntityId - Primary electricity price sensor entity ID.
 * @param {Object} [options={}] - Optional strategy or card options with exclusions.
 * @returns {{
 *   deviceId: string|null,
 *   priceLevelEntity: string|null,
 *   todayLowestEntity: string|null,
 *   todayHighestEntity: string|null,
 *   remainingLowestEntity: string|null,
 *   tomorrowLowestEntity: string|null,
 *   tomorrowHighestEntity: string|null,
 *   cheapestWindowEntity: string|null,
 *   inCheapestWindowEntity: string|null,
 *   thresholds: { low: string|null, medium: string|null, high: string|null },
 * }} Classified sibling entity IDs.
 */
export function discoverEnergyPriceSiblings(hass, priceEntityId, options = {}) {
  const emptyResult = {
    deviceId: null,
    priceLevelEntity: null,
    todayLowestEntity: null,
    todayHighestEntity: null,
    remainingLowestEntity: null,
    tomorrowLowestEntity: null,
    tomorrowHighestEntity: null,
    cheapestWindowEntity: null,
    inCheapestWindowEntity: null,
    thresholds: {
      low: null,
      medium: null,
      high: null,
    },
  };

  if (!hass?.states || !hass?.entities || !priceEntityId) {
    return emptyResult;
  }

  const primaryEntry = hass.entities[priceEntityId];
  const primaryDeviceId = primaryEntry?.device_id || null;
  if (!primaryDeviceId) {
    return emptyResult;
  }

  const primaryRootDeviceId = resolveRootDeviceId(hass, primaryDeviceId);
  const result = {
    ...emptyResult,
    deviceId: primaryDeviceId,
    thresholds: { low: null, medium: null, high: null },
  };

  for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
    if (entityId === priceEntityId || !entityEntry?.device_id) {
      continue;
    }

    const matchesDevice =
      entityEntry.device_id === primaryDeviceId ||
      resolveRootDeviceId(hass, entityEntry.device_id) === primaryRootDeviceId;
    if (!matchesDevice) {
      continue;
    }

    // Threshold number controls are sometimes marked as config category in HA integrations; allow them.
    const isNumberEntity =
      entityId.startsWith("number.") || entityId.startsWith("input_number.");
    if (!isEnergyEntityAllowed(hass, entityId, options, isNumberEntity)) {
      continue;
    }

    const stateObject = hass.states[entityId];
    const attributes = stateObject?.attributes || {};
    const stateLower = String(stateObject?.state || "").toLowerCase();
    const deviceClassLower = String(attributes.device_class || "").toLowerCase();
    const translationKeyLower = String(entityEntry.translation_key || "").toLowerCase();
    const entityIdLower = entityId.toLowerCase();
    const friendlyLower = String(attributes.friendly_name || "").toLowerCase();
    const semanticText = `${translationKeyLower} ${entityIdLower} ${friendlyLower}`;

    if (isNumberEntity) {
      const isThresholdLike =
        /(threshold|limit|grænse|tærskel|price|pris)/.test(semanticText) ||
        String(attributes.unit_of_measurement || "").toLowerCase().includes("/kwh");
      if (!isThresholdLike) {
        continue;
      }
      if (!result.thresholds.low && /(^|[^a-z])(low|cheap|lav|billig)([^a-z]|$)/.test(semanticText)) {
        result.thresholds.low = entityId;
      } else if (
        !result.thresholds.medium &&
        /(^|[^a-z])(medium|mid|normal|mellem)([^a-z]|$)/.test(semanticText)
      ) {
        result.thresholds.medium = entityId;
      } else if (
        !result.thresholds.high &&
        /(^|[^a-z])(high|expensive|høj|dyr)([^a-z]|$)/.test(semanticText)
      ) {
        result.thresholds.high = entityId;
      }
      continue;
    }

    if (entityId.startsWith("binary_sensor.")) {
      const isCheapestWindowBinary =
        attributes.is_active_now !== undefined ||
        attributes.duration_hours !== undefined ||
        /(in_cheapest_window|cheapest_window|best_window|billigste_vindue)/.test(semanticText);
      if (isCheapestWindowBinary && !result.inCheapestWindowEntity) {
        result.inCheapestWindowEntity = entityId;
      }
      continue;
    }

    if (!entityId.startsWith("sensor.")) {
      continue;
    }

    // 1. Price level enum sensor (low / medium / high / extreme).
    const isPriceLevelSensor =
      !result.priceLevelEntity &&
      ((deviceClassLower === "enum" &&
        /(price_level|level|niveau|tier)/.test(semanticText)) ||
        (attributes.low_threshold !== undefined && attributes.high_threshold !== undefined) ||
        (deviceClassLower === "enum" && PRICE_LEVEL_VALUES.has(stateLower)));
    if (isPriceLevelSensor) {
      result.priceLevelEntity = entityId;
      continue;
    }

    // 2. Cheapest continuous window sensor.
    const isCheapestWindowSensor =
      !result.cheapestWindowEntity &&
      ((attributes.average_price !== undefined && attributes.duration_hours !== undefined) ||
        /(cheapest_window|best_window|billigste_vindue)/.test(semanticText));
    if (isCheapestWindowSensor) {
      result.cheapestWindowEntity = entityId;
      continue;
    }

    // 3. Daily min/max summary sensors.
    const hasRemaining = /(remaining|rest|tilbage)/.test(semanticText);
    const hasTomorrow = /(tomorrow|i_morgen|imorgen)/.test(semanticText);
    const hasToday = /(today|i_dag|idag)/.test(semanticText);
    const hasLowest = /(?:^|[\s_-])(lowest|min|lavest|billigst)(?:$|[\s_-])/.test(semanticText);
    const hasHighest = /(?:^|[\s_-])(highest|max|højest|dyrest)(?:$|[\s_-])/.test(semanticText);

    if (hasRemaining && hasLowest && !hasTomorrow && !result.remainingLowestEntity) {
      result.remainingLowestEntity = entityId;
    } else if (hasTomorrow && hasLowest && !result.tomorrowLowestEntity) {
      result.tomorrowLowestEntity = entityId;
    } else if (hasTomorrow && hasHighest && !result.tomorrowHighestEntity) {
      result.tomorrowHighestEntity = entityId;
    } else if (hasToday && hasLowest && !hasRemaining && !hasTomorrow && !result.todayLowestEntity) {
      result.todayLowestEntity = entityId;
    } else if (hasToday && hasHighest && !hasTomorrow && !result.todayHighestEntity) {
      result.todayHighestEntity = entityId;
    }
  }

  return result;
}

/**
 * Resolves an explicit YAML entity ID if it currently exists in hass.states,
 * otherwise falls back cleanly to the auto-discovered sibling entity ID.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string|null|undefined} configuredEntityId - Explicit option value.
 * @param {string|null} discoveredEntityId - Auto-discovered fallback value.
 * @returns {string|null} Existing entity ID or null.
 */
function resolveExistingEntity(hass, configuredEntityId, discoveredEntityId) {
  if (configuredEntityId && hass?.states?.[configuredEntityId]) {
    return configuredEntityId;
  }
  if (discoveredEntityId && hass?.states?.[discoveredEntityId]) {
    return discoveredEntityId;
  }
  return null;
}

/**
 * Discovers the complete electricity price setup for the dashboard strategy:
 * primary price sensor, price level, daily highlights, cheapest window, and editable thresholds.
 * Explicit YAML options in options.energy.* override auto-discovered entities when present.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [options={}] - Merged strategy options.
 * @returns {{
 *   priceEntity: string|null,
 *   deviceId: string|null,
 *   hasPriceSeries: boolean,
 *   priceLevelEntity: string|null,
 *   remainingLowestEntity: string|null,
 *   todayLowestEntity: string|null,
 *   todayHighestEntity: string|null,
 *   tomorrowLowestEntity: string|null,
 *   tomorrowHighestEntity: string|null,
 *   cheapestWindowEntity: string|null,
 *   inCheapestWindowEntity: string|null,
 *   thresholds: { low: string|null, medium: string|null, high: string|null },
 *   thresholdItems: Array<string|Object>,
 *   relatedEntities: Array<string>,
 * }} Resolved electricity price setup.
 */
export function discoverEnergyPriceSetup(hass, options = {}) {
  const energyOptions = options?.energy || {};
  const relatedEntities = Array.isArray(energyOptions.related_entities)
    ? energyOptions.related_entities.filter((entityId) => Boolean(entityId && hass?.states?.[entityId]))
    : [];

  if (!hass?.states) {
    return {
      priceEntity: null,
      deviceId: null,
      hasPriceSeries: false,
      priceLevelEntity: null,
      remainingLowestEntity: null,
      todayLowestEntity: null,
      todayHighestEntity: null,
      tomorrowLowestEntity: null,
      tomorrowHighestEntity: null,
      cheapestWindowEntity: null,
      inCheapestWindowEntity: null,
      thresholds: { low: null, medium: null, high: null },
      thresholdItems: [],
      relatedEntities,
    };
  }

  // 1. Resolve primary price sensor (explicit existing override -> highest-scoring auto-discovered sensor).
  let priceEntity = null;
  if (energyOptions.price_entity && hass.states[energyOptions.price_entity]) {
    priceEntity = energyOptions.price_entity;
  } else {
    let bestScore = 0;
    let bestEntityId = null;
    for (const entityId of Object.keys(hass.states)) {
      if (!entityId.startsWith("sensor.")) {
        continue;
      }
      if (!isEnergyEntityAllowed(hass, entityId, options, false)) {
        continue;
      }
      const candidateScore = scorePrimaryPriceCandidate(hass, entityId);
      if (
        candidateScore > bestScore ||
        (candidateScore === bestScore &&
          candidateScore > 0 &&
          bestEntityId &&
          entityId.localeCompare(bestEntityId) < 0)
      ) {
        bestScore = candidateScore;
        bestEntityId = entityId;
      }
    }
    // Require strong electricity price evidence (>= 35) to avoid false positives on unrelated sensors.
    if (bestScore >= 35) {
      priceEntity = bestEntityId;
    }
  }

  const siblings = discoverEnergyPriceSiblings(hass, priceEntity, options);
  const priceState = priceEntity ? hass.states[priceEntity] : null;
  const hasPriceSeries = hasPriceSeriesAttributes(priceState);

  const priceLevelEntity = resolveExistingEntity(
    hass,
    energyOptions.price_level_entity,
    siblings.priceLevelEntity
  );
  const remainingLowestEntity = resolveExistingEntity(
    hass,
    energyOptions.remaining_lowest_entity,
    siblings.remainingLowestEntity
  );
  const todayLowestEntity = resolveExistingEntity(
    hass,
    energyOptions.today_lowest_entity,
    siblings.todayLowestEntity
  );
  const todayHighestEntity = resolveExistingEntity(
    hass,
    energyOptions.today_highest_entity,
    siblings.todayHighestEntity
  );
  const tomorrowLowestEntity = resolveExistingEntity(
    hass,
    energyOptions.tomorrow_lowest_entity,
    siblings.tomorrowLowestEntity
  );
  const tomorrowHighestEntity = resolveExistingEntity(
    hass,
    energyOptions.tomorrow_highest_entity,
    siblings.tomorrowHighestEntity
  );
  const cheapestWindowEntity = resolveExistingEntity(
    hass,
    energyOptions.cheapest_window_entity,
    siblings.cheapestWindowEntity
  );
  const inCheapestWindowEntity = resolveExistingEntity(
    hass,
    energyOptions.in_cheapest_window_entity,
    siblings.inCheapestWindowEntity
  );

  // Use explicit threshold_entities if at least one exists in hass.states; otherwise auto-discovered device thresholds.
  const configuredThresholdItems = Array.isArray(energyOptions.threshold_entities)
    ? energyOptions.threshold_entities.filter((item) => {
        const entityId = typeof item === "string" ? item : item?.entity;
        return Boolean(entityId && hass.states[entityId]);
      })
    : [];

  let thresholdItems = configuredThresholdItems;
  if (thresholdItems.length === 0) {
    thresholdItems = [];
    if (siblings.thresholds.low && hass.states[siblings.thresholds.low]) {
      thresholdItems.push({ entity: siblings.thresholds.low, tier: "low", color: "green" });
    }
    if (siblings.thresholds.medium && hass.states[siblings.thresholds.medium]) {
      thresholdItems.push({ entity: siblings.thresholds.medium, tier: "medium", color: "amber" });
    }
    if (siblings.thresholds.high && hass.states[siblings.thresholds.high]) {
      thresholdItems.push({ entity: siblings.thresholds.high, tier: "high", color: "red" });
    }
  }

  const resolvedThresholds = { ...siblings.thresholds };
  if (configuredThresholdItems.length > 0) {
    for (const item of configuredThresholdItems) {
      if (item && typeof item === "object" && item.entity) {
        if (item.tier === "low") resolvedThresholds.low = item.entity;
        else if (item.tier === "medium") resolvedThresholds.medium = item.entity;
        else if (item.tier === "high") resolvedThresholds.high = item.entity;
      }
    }
  }

  return {
    priceEntity,
    deviceId: siblings.deviceId,
    hasPriceSeries,
    priceLevelEntity,
    remainingLowestEntity,
    todayLowestEntity,
    todayHighestEntity,
    tomorrowLowestEntity,
    tomorrowHighestEntity,
    cheapestWindowEntity,
    inCheapestWindowEntity,
    thresholds: resolvedThresholds,
    thresholdItems,
    relatedEntities,
  };
}

function parseEnergySlotEntries(rawEntries, baseMidnightMs = null) {
  if (!Array.isArray(rawEntries) || rawEntries.length === 0) {
    return [];
  }
  const parsed = [];
  for (let index = 0; index < rawEntries.length; index += 1) {
    const entry = rawEntries[index];
    if (typeof entry === "number" && Number.isFinite(entry) && baseMidnightMs !== null) {
      parsed.push({
        startMs: baseMidnightMs + index * 3600000,
        price: entry,
      });
      continue;
    }
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const rawPrice =
      entry.price ?? entry.value ?? entry.total ?? entry.price_per_kwh ?? entry.spot_price;
    const numericPrice = Number(rawPrice);
    if (!Number.isFinite(numericPrice)) {
      continue;
    }
    const rawStart =
      entry.hour ??
      entry.start ??
      entry.startsAt ??
      entry.starts_at ??
      entry.start_time ??
      entry.time;
    const parsedStartMs = rawStart ? new Date(rawStart).getTime() : Number.NaN;
    if (!Number.isNaN(parsedStartMs)) {
      parsed.push({
        startMs: parsedStartMs,
        price: numericPrice,
        level: typeof entry.level === "string" ? entry.level.toLowerCase() : "",
      });
    } else if (baseMidnightMs !== null) {
      parsed.push({
        startMs: baseMidnightMs + index * 3600000,
        price: numericPrice,
        level: typeof entry.level === "string" ? entry.level.toLowerCase() : "",
      });
    }
  }
  return parsed;
}

/**
 * Extracts a compact, chronologically sorted list of upcoming hourly electricity price slots
 * for inline Bento mini-sparklines across Danish Energy Prices, Nordpool, Energi Data Service,
 * Tibber, EPEX Spot, and Stromligning sensors.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Primary electricity price sensor entity ID.
 * @param {Object} [options={}] - Extraction options ({ maxHours, nowMs }).
 * @returns {Array<{
 *   startMs: number,
 *   price: number,
 *   ratio: number,
 *   isCurrent: boolean,
 *   isCheapest: boolean,
 *   level: string
 * }>} Normalized slots for rendering a mini-sparkline, or empty array if unavailable.
 */
export function extractUpcomingPriceSlots(hass, entityId, options = {}) {
  const stateObj = entityId ? hass?.states?.[entityId] : null;
  if (!stateObj?.attributes) {
    return [];
  }
  const attributes = stateObj.attributes;
  const maxHours = Math.max(4, Math.min(24, Number(options.maxHours ?? 14)));
  const nowMs = Number(options.nowMs ?? Date.now());
  const nowDate = new Date(nowMs);
  const startOfTodayMs = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  const startOfTomorrowMs = startOfTodayMs + 24 * 3600000;
  const currentHourMs = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate(),
    nowDate.getHours(),
    0,
    0,
    0
  ).getTime();

  let combined = [];
  if (Array.isArray(attributes.raw_today) && attributes.raw_today.length > 0) {
    combined.push(...parseEnergySlotEntries(attributes.raw_today, startOfTodayMs));
    if (Array.isArray(attributes.raw_tomorrow) && attributes.raw_tomorrow.length > 0) {
      combined.push(...parseEnergySlotEntries(attributes.raw_tomorrow, startOfTomorrowMs));
    }
  } else if (Array.isArray(attributes.prices) && attributes.prices.length > 0) {
    combined = parseEnergySlotEntries(attributes.prices, startOfTodayMs);
  } else if (Array.isArray(attributes.data) && attributes.data.length > 0) {
    combined = parseEnergySlotEntries(attributes.data, startOfTodayMs);
  } else if (Array.isArray(attributes.today) && attributes.today.length > 0) {
    combined.push(...parseEnergySlotEntries(attributes.today, startOfTodayMs));
    if (Array.isArray(attributes.tomorrow) && attributes.tomorrow.length > 0) {
      combined.push(...parseEnergySlotEntries(attributes.tomorrow, startOfTomorrowMs));
    }
  }

  if (combined.length === 0) {
    return [];
  }

  // Collapse sub-hourly (e.g. 15-min) slots to hourly averages so the compact sparkline stays crisp.
  const hourlyBuckets = new Map();
  for (const slot of combined) {
    const slotDate = new Date(slot.startMs);
    const hourKey = new Date(
      slotDate.getFullYear(),
      slotDate.getMonth(),
      slotDate.getDate(),
      slotDate.getHours(),
      0,
      0,
      0
    ).getTime();
    if (!hourlyBuckets.has(hourKey)) {
      hourlyBuckets.set(hourKey, { sum: 0, count: 0, level: slot.level || "" });
    }
    const bucket = hourlyBuckets.get(hourKey);
    bucket.sum += slot.price;
    bucket.count += 1;
    if (!bucket.level && slot.level) {
      bucket.level = slot.level;
    }
  }

  const allHourly = Array.from(hourlyBuckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([startMs, bucket]) => ({
      startMs,
      price: bucket.sum / bucket.count,
      level: bucket.level,
    }));

  let windowSlots = allHourly.filter((slot) => slot.startMs >= currentHourMs).slice(0, maxHours);
  if (windowSlots.length < 4) {
    windowSlots = allHourly.slice(-Math.min(maxHours, allHourly.length));
  }
  if (windowSlots.length < 2) {
    return [];
  }

  const prices = windowSlots.map((slot) => slot.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const span = Math.max(0.05, maxPrice - minPrice);

  let cheapestIndex = 0;
  for (let index = 1; index < windowSlots.length; index += 1) {
    if (windowSlots[index].price < windowSlots[cheapestIndex].price) {
      cheapestIndex = index;
    }
  }

  return windowSlots.map((slot, index) => {
    const ratio = Math.max(0.14, Math.min(1, 0.14 + ((slot.price - minPrice) / span) * 0.86));
    let resolvedLevel = slot.level;
    if (!resolvedLevel) {
      const normalized = (slot.price - minPrice) / span;
      if (normalized <= 0.33) resolvedLevel = "low";
      else if (normalized >= 0.72) resolvedLevel = "high";
      else resolvedLevel = "medium";
    }
    return {
      startMs: slot.startMs,
      price: slot.price,
      ratio,
      isCurrent: slot.startMs === currentHourMs,
      isCheapest: index === cheapestIndex,
      level: resolvedLevel,
    };
  });
}

/**
 * Computes concise min/max and cheapest-hour labels for a 2x2 Bento electricity sparkline axis.
 *
 * @param {Array<{ startMs: number, price: number, isCheapest?: boolean }>} slots - Extracted slots.
 * @returns {{ minText: string, maxText: string, cheapestTime: string }|null} Axis summary or null.
 */
export function summarizeSparklineSlots(slots) {
  if (!Array.isArray(slots) || slots.length < 2) {
    return null;
  }
  let minSlot = slots[0];
  let maxSlot = slots[0];
  for (const slot of slots) {
    if (slot.price < minSlot.price) minSlot = slot;
    if (slot.price > maxSlot.price) maxSlot = slot;
  }
  const cheapestDate = new Date(minSlot.startMs);
  const cheapestTime = Number.isNaN(cheapestDate.getTime())
    ? ""
    : `${String(cheapestDate.getHours()).padStart(2, "0")}:00`;
  return {
    minText: minSlot.price.toFixed(2),
    maxText: maxSlot.price.toFixed(2),
    cheapestTime,
  };
}
