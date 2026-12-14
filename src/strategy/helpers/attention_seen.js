/**
 * Fingerprint-based "seen" tracking for important Home and overview attention tiles.
 *
 * - Stores a single bounded JSON object in localStorage (`mj_attention_seen_v1`) with TTL eviction.
 * - Tracks live active fingerprints in memory so visiting the target popup or page
 *   (e.g. #weather, /weather, /security, #cameras, /system, /vehicles) marks the alert seen
 *   even when opened from another entry point.
 * - Automatically deletes cleared entries and re-animates whenever a warning escalates or changes.
 */

import { readStorageJson, removeStorageKey, writeStorageJson } from "./storage.js";

const ATTENTION_SEEN_STORAGE_KEY = "mj_attention_seen_v1";
const ATTENTION_SEEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ATTENTION_MAX_ENTRIES = 32;
export const ATTENTION_SEEN_EVENT_NAME = "mj-attention-seen";

const activeAttentionFingerprints = new Map();
let cachedSeenEntries = null;
let isAutoSeenInstalled = false;

function loadSeenEntries() {
  if (cachedSeenEntries !== null) {
    return cachedSeenEntries;
  }
  const nowMs = Date.now();
  const rawObject = readStorageJson(ATTENTION_SEEN_STORAGE_KEY, {});
  const cleanedEntries = {};
  let didPrune = false;

  if (rawObject && typeof rawObject === "object") {
    const validPairs = [];
    for (const [attentionKey, entry] of Object.entries(rawObject)) {
      const fingerprint = typeof entry?.fingerprint === "string" ? entry.fingerprint : "";
      const seenAtMs = Number(entry?.seenAtMs || 0);
      if (
        fingerprint &&
        Number.isFinite(seenAtMs) &&
        seenAtMs > 0 &&
        nowMs - seenAtMs <= ATTENTION_SEEN_TTL_MS
      ) {
        validPairs.push([attentionKey, { fingerprint, seenAtMs }]);
      } else {
        didPrune = true;
      }
    }

    validPairs.sort((pairA, pairB) => pairB[1].seenAtMs - pairA[1].seenAtMs);
    if (validPairs.length > ATTENTION_MAX_ENTRIES) {
      didPrune = true;
    }
    for (const [attentionKey, entry] of validPairs.slice(0, ATTENTION_MAX_ENTRIES)) {
      cleanedEntries[attentionKey] = entry;
    }
  }

  cachedSeenEntries = cleanedEntries;
  if (didPrune) {
    persistSeenEntries(cleanedEntries);
  }
  return cachedSeenEntries;
}

function persistSeenEntries(entriesMap) {
  const keys = Object.keys(entriesMap);
  if (keys.length === 0) {
    removeStorageKey(ATTENTION_SEEN_STORAGE_KEY);
    return;
  }
  if (keys.length > ATTENTION_MAX_ENTRIES) {
    const sortedKeys = keys.sort(
      (keyA, keyB) => (entriesMap[keyB]?.seenAtMs || 0) - (entriesMap[keyA]?.seenAtMs || 0)
    );
    for (const staleKey of sortedKeys.slice(ATTENTION_MAX_ENTRIES)) {
      delete entriesMap[staleKey];
    }
  }
  writeStorageJson(ATTENTION_SEEN_STORAGE_KEY, entriesMap);
}

function broadcastAttentionSeen(attentionKey, fingerprint) {
  try {
    window.dispatchEvent(
      new CustomEvent(ATTENTION_SEEN_EVENT_NAME, {
        detail: { key: attentionKey, fingerprint },
      })
    );
  } catch {
    // Ignore event dispatch failures.
  }
}

/**
 * Registers the current live fingerprint for an attention category.
 * When the condition clears (empty fingerprint), cleans up its stored seen record.
 */
export function registerActiveAttention(attentionKey, fingerprint) {
  if (!attentionKey) {
    return;
  }
  const normalizedFingerprint = String(fingerprint || "").trim();
  if (!normalizedFingerprint) {
    activeAttentionFingerprints.delete(attentionKey);
    clearAttentionSeen(attentionKey);
    return;
  }
  activeAttentionFingerprints.set(attentionKey, normalizedFingerprint);
}

/**
 * Returns true if the exact fingerprint for `attentionKey` has already been seen.
 */
export function isAttentionSeen(attentionKey, fingerprint) {
  if (!attentionKey || !fingerprint) {
    return false;
  }
  const entries = loadSeenEntries();
  const storedEntry = entries[attentionKey];
  if (!storedEntry) {
    return false;
  }
  if (Date.now() - storedEntry.seenAtMs > ATTENTION_SEEN_TTL_MS) {
    delete entries[attentionKey];
    persistSeenEntries(entries);
    return false;
  }
  return storedEntry.fingerprint === String(fingerprint);
}

/**
 * Marks a specific attention fingerprint as seen and notifies mounted cards.
 */
export function markAttentionSeen(attentionKey, fingerprint) {
  const normalizedFingerprint = String(fingerprint || "").trim();
  if (!attentionKey || !normalizedFingerprint) {
    return;
  }
  const entries = loadSeenEntries();
  const existingEntry = entries[attentionKey];
  if (existingEntry && existingEntry.fingerprint === normalizedFingerprint) {
    return;
  }
  entries[attentionKey] = {
    fingerprint: normalizedFingerprint,
    seenAtMs: Date.now(),
  };
  persistSeenEntries(entries);
  broadcastAttentionSeen(attentionKey, normalizedFingerprint);
}

/**
 * Marks the currently active live fingerprint (if any) for `attentionKey` as seen.
 * Used when the user opens a destination view or popup directly.
 */
export function markAttentionKeyViewed(attentionKey) {
  if (!attentionKey) {
    return;
  }
  const activeFingerprint = activeAttentionFingerprints.get(attentionKey);
  if (activeFingerprint) {
    markAttentionSeen(attentionKey, activeFingerprint);
  }
}

/**
 * Removes any stored seen state for a cleared attention category.
 */
export function clearAttentionSeen(attentionKey) {
  if (!attentionKey) {
    return;
  }
  const entries = loadSeenEntries();
  if (!(attentionKey in entries)) {
    return;
  }
  delete entries[attentionKey];
  persistSeenEntries(entries);
}

/**
 * Builds a deterministic fingerprint for active weather warnings so escalation
 * or a brand-new warning re-triggers the subtle attention cue automatically.
 */
export function buildWeatherAlertFingerprint(alertSummary) {
  const warnings = Array.isArray(alertSummary?.warnings) ? alertSummary.warnings : [];
  if (warnings.length === 0) {
    return "";
  }
  const warningTokens = warnings
    .map(
      (warning) =>
        `${warning.id || warning.event || warning.headline || "alert"}:${warning.level || "yellow"}`
    )
    .sort();
  return `${alertSummary.highestLevel || "yellow"}|${warningTokens.join(",")}`;
}

/**
 * Resolves which attention keys correspond to a given route pathname or popup hash
 * and marks them seen automatically when the user visits that destination.
 */
export function markAttentionSeenForDestination(pathname = "", hash = "") {
  const cleanHash = String(hash || "").toLowerCase();
  const pathSegments = String(pathname || "")
    .toLowerCase()
    .split("/")
    .filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1] || "";

  if (cleanHash === "#weather" || lastSegment === "weather") {
    markAttentionKeyViewed("weather_alerts");
  }
  if (cleanHash === "#cameras") {
    markAttentionKeyViewed("cameras");
  }
  if (cleanHash === "#security-perimeter" || lastSegment === "security") {
    markAttentionKeyViewed("alerts");
    markAttentionKeyViewed("cameras");
  }
  if (
    lastSegment === "system" ||
    lastSegment === "system_batteries" ||
    lastSegment === "system_updates" ||
    lastSegment === "system_unavailable" ||
    pathname.startsWith("/config/backup")
  ) {
    markAttentionKeyViewed("system_attention");
  }
  if (lastSegment === "vehicles" || lastSegment.startsWith("vehicle_")) {
    markAttentionKeyViewed("vehicles_attention");
  }
  if (lastSegment.startsWith("room_")) {
    const areaId = lastSegment.slice("room_".length);
    if (areaId) {
      markAttentionKeyViewed(`indoor_air:${areaId}`);
    }
    markAttentionKeyViewed("indoor_air");
  }
}

/**
 * Installs lightweight global route and popup listeners once per browser session
 * so visiting a target page or popup automatically acknowledges active attention alerts.
 */
export function installAttentionAutoSeen() {
  if (isAutoSeenInstalled || typeof window === "undefined") {
    return;
  }
  isAutoSeenInstalled = true;

  const syncCurrentLocation = () => {
    markAttentionSeenForDestination(window.location.pathname, window.location.hash);
  };

  window.addEventListener("location-changed", syncCurrentLocation);
  window.addEventListener("popstate", syncCurrentLocation);
  window.addEventListener("hashchange", syncCurrentLocation);
  window.addEventListener("mj-open-popup", (popupEvent) => {
    const popupHash = popupEvent?.detail?.hash || "";
    if (popupHash) {
      markAttentionSeenForDestination(window.location.pathname, popupHash);
    }
  });
}
