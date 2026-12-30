/**
 * Lightweight, cached Home Assistant 24-hour entity history sparkline fetcher for
 * custom numeric sensor tiles in Right now (`mj-quick-launcher-card`).
 *
 * Uses HA's native WebSocket `history/history_during_period` with `minimal_response: true`
 * and `significant_changes_only: true`, caches downsampled normalized series per entity
 * for 5 minutes, and deduplicates concurrent in-flight requests.
 */

const HISTORY_CACHE_TTL_MS = 5 * 60 * 1000;
const HISTORY_RETRY_COOLDOWN_MS = 60 * 1000;
const HISTORY_MAX_CACHE_ENTRIES = 60;
const DEFAULT_HISTORY_HOURS = 24;
const DEFAULT_SPARKLINE_POINTS = 24;

const HISTORY_CACHE = new Map();
const INFLIGHT_REQUESTS = new Map();

function formatCompactMetric(value, unit = "") {
  if (!Number.isFinite(value)) {
    return "";
  }
  const rounded =
    Math.abs(value) >= 100
      ? String(Math.round(value))
      : String(Math.round(value * 10) / 10);
  if (!unit) {
    return rounded;
  }
  return unit === "%" || unit.startsWith("°")
    ? `${rounded}${unit}`
    : `${rounded} ${unit}`;
}

/**
 * Downsamples a raw Home Assistant history series into a compact normalized sparkline
 * structure suitable for inline Bento SVG rendering.
 *
 * @param {Array<Object>} rawSamples - Entries from `history/history_during_period` (`s`/`state`, `lu`/`last_updated`).
 * @param {{ unit?: string, maxPoints?: number, currentNumericValue?: number|null }} [options={}]
 * @returns {{
 *   points: Array<number>,
 *   minValue: number,
 *   maxValue: number,
 *   hasVariation: boolean,
 *   minText: string,
 *   maxText: string,
 *   sampleCount: number
 * }|null}
 */
export function buildSparklineSeriesFromHistory(rawSamples, options = {}) {
  const numericValues = [];
  if (Array.isArray(rawSamples)) {
    for (const sample of rawSamples) {
      const rawState = sample?.s ?? sample?.state;
      if (rawState === null || rawState === undefined || rawState === "") {
        continue;
      }
      const parsed = Number(rawState);
      if (Number.isFinite(parsed)) {
        numericValues.push(parsed);
      }
    }
  }

  const currentVal = options?.currentNumericValue;
  if (Number.isFinite(currentVal)) {
    if (numericValues.length === 0 || numericValues[numericValues.length - 1] !== currentVal) {
      numericValues.push(currentVal);
    }
  }

  if (numericValues.length < 2) {
    return null;
  }

  const maxPoints = Math.max(4, Math.min(48, Number(options?.maxPoints) || DEFAULT_SPARKLINE_POINTS));
  let sampledValues = numericValues;
  if (numericValues.length > maxPoints) {
    sampledValues = [];
    const bucketSize = numericValues.length / maxPoints;
    for (let bucketIndex = 0; bucketIndex < maxPoints; bucketIndex += 1) {
      const start = Math.floor(bucketIndex * bucketSize);
      const end = Math.min(numericValues.length, Math.max(start + 1, Math.floor((bucketIndex + 1) * bucketSize)));
      let sum = 0;
      for (let idx = start; idx < end; idx += 1) {
        sum += numericValues[idx];
      }
      sampledValues.push(sum / (end - start));
    }
    // Preserve exact latest reading at the right edge of the sparkline.
    sampledValues[sampledValues.length - 1] = numericValues[numericValues.length - 1];
  }

  let minValue = Infinity;
  let maxValue = -Infinity;
  for (const val of numericValues) {
    if (val < minValue) minValue = val;
    if (val > maxValue) maxValue = val;
  }

  const range = maxValue - minValue;
  const hasVariation = range > 1e-6;
  const points = sampledValues.map((val) => {
    if (!hasVariation) {
      return 0.5;
    }
    const normalized = (val - minValue) / range;
    return Math.max(0, Math.min(1, Number(normalized.toFixed(3))));
  });

  const unit = String(options?.unit || "").trim();
  return {
    points,
    minValue,
    maxValue,
    hasVariation,
    minText: formatCompactMetric(minValue, unit),
    maxText: formatCompactMetric(maxValue, unit),
    sampleCount: numericValues.length,
  };
}

/**
 * Returns the cached sparkline series for an entity if available (non-blocking).
 *
 * @param {string} entityId - Entity ID.
 * @param {number} [nowMs=Date.now()] - Current timestamp in ms.
 * @returns {Object|null} Cached sparkline series or null.
 */
export function getCachedEntityHistorySparkline(entityId, nowMs = Date.now()) {
  if (!entityId) {
    return null;
  }
  const entry = HISTORY_CACHE.get(entityId);
  if (!entry) {
    return null;
  }
  // Return cached series even slightly past TTL while a background refresh runs so tiles never flicker.
  if (nowMs - entry.fetchedAt > HISTORY_CACHE_TTL_MS * 4) {
    HISTORY_CACHE.delete(entityId);
    return null;
  }
  return entry.series || null;
}

/**
 * Ensures 24-hour history sparklines are fetched and cached for one or more numeric entities.
 * Fires `onUpdate` once fresh data lands.
 *
 * @param {Object} hass - Home Assistant object (`callWS`).
 * @param {Array<string>} entityIds - Entity IDs to warm.
 * @param {{ hours?: number, onUpdate?: Function }} [options={}]
 */
export function ensureEntityHistorySparklinesCached(hass, entityIds, options = {}) {
  if (!hass || typeof hass.callWS !== "function" || !Array.isArray(entityIds) || entityIds.length === 0) {
    return;
  }
  const nowMs = Date.now();
  const hours = Math.max(1, Math.min(72, Number(options.hours) || DEFAULT_HISTORY_HOURS));
  const onUpdate = typeof options.onUpdate === "function" ? options.onUpdate : null;

  const missingIds = [];
  for (const entityId of entityIds) {
    if (!entityId || INFLIGHT_REQUESTS.has(entityId)) {
      continue;
    }
    const existing = HISTORY_CACHE.get(entityId);
    if (existing) {
      const ttl = existing.failed ? HISTORY_RETRY_COOLDOWN_MS : HISTORY_CACHE_TTL_MS;
      if (nowMs - existing.fetchedAt < ttl) {
        continue;
      }
    }
    missingIds.push(entityId);
  }

  if (missingIds.length === 0) {
    return;
  }

  const startIso = new Date(nowMs - hours * 60 * 60 * 1000).toISOString();
  const endIso = new Date(nowMs).toISOString();

  const requestPromise = hass
    .callWS({
      type: "history/history_during_period",
      start_time: startIso,
      end_time: endIso,
      entity_ids: missingIds,
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: true,
    })
    .then((response) => {
      const finishedAt = Date.now();
      let didAnyChange = false;
      for (const entityId of missingIds) {
        const rawSeries = response && typeof response === "object" ? response[entityId] : null;
        const stateObj = hass?.states?.[entityId];
        const unit = stateObj?.attributes?.unit_of_measurement || "";
        const currentNumeric = Number(stateObj?.state);
        const series = buildSparklineSeriesFromHistory(rawSeries, {
          unit,
          currentNumericValue: Number.isFinite(currentNumeric) ? currentNumeric : null,
        });
        const prev = HISTORY_CACHE.get(entityId);
        if (HISTORY_CACHE.size >= HISTORY_MAX_CACHE_ENTRIES && !HISTORY_CACHE.has(entityId)) {
          const oldestKey = HISTORY_CACHE.keys().next().value;
          if (oldestKey !== undefined) {
            HISTORY_CACHE.delete(oldestKey);
          }
        }
        HISTORY_CACHE.set(entityId, {
          fetchedAt: finishedAt,
          failed: false,
          series,
        });
        if (Boolean(series) !== Boolean(prev?.series) || (series && series.sampleCount !== prev?.series?.sampleCount)) {
          didAnyChange = true;
        }
      }
      if (didAnyChange && onUpdate) {
        onUpdate();
      }
    })
    .catch(() => {
      const failedAt = Date.now();
      for (const entityId of missingIds) {
        const prev = HISTORY_CACHE.get(entityId);
        HISTORY_CACHE.set(entityId, {
          fetchedAt: failedAt,
          failed: true,
          series: prev?.series || null,
        });
      }
    })
    .finally(() => {
      for (const entityId of missingIds) {
        INFLIGHT_REQUESTS.delete(entityId);
      }
    });

  for (const entityId of missingIds) {
    INFLIGHT_REQUESTS.set(entityId, requestPromise);
  }
}

export function clearEntityHistorySparklineCache() {
  HISTORY_CACHE.clear();
  INFLIGHT_REQUESTS.clear();
}
