/**
 * Shared browser storage utilities with validation, bounded entry counts,
 * TTL eviction, and automatic cleanup of legacy keys.
 */

const LEGACY_SCENE_PALETTE_PREFIX = "mj_scene_palette_v1:";
const SCROLL_SESSION_PREFIX = "mj_home_scroll:";
const DEVICES_FILTER_PREFIX = "mj_devices_card:";
const DEVICES_FILTER_SUFFIX = ":filter";
const ENERGY_PREFS_PREFIX = "mj_energy_price_card_prefs:";

const MAX_SCROLL_SESSION_KEYS = 24;
const MAX_DEVICES_FILTER_KEYS = 40;
const MAX_ENERGY_PREFS_KEYS = 16;

let hasRunStartupStorageCleanup = false;

export function readStorageString(storageKey, fallbackValue = "") {
  try {
    const rawValue = window.localStorage?.getItem(storageKey);
    return rawValue !== null && rawValue !== undefined ? rawValue : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export function readValidatedStorageString(storageKey, allowedValues, fallbackValue = "") {
  const storedValue = readStorageString(storageKey, fallbackValue);
  if (allowedValues instanceof Set) {
    return allowedValues.has(storedValue) ? storedValue : fallbackValue;
  }
  if (Array.isArray(allowedValues)) {
    return allowedValues.includes(storedValue) ? storedValue : fallbackValue;
  }
  return storedValue;
}

export function writeStorageString(storageKey, stringValue) {
  try {
    window.localStorage?.setItem(storageKey, String(stringValue));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function removeStorageKey(storageKey) {
  try {
    window.localStorage?.removeItem(storageKey);
  } catch {
    // Ignore storage errors.
  }
}

export function readStorageJson(storageKey, fallbackValue = null) {
  try {
    const rawValue = window.localStorage?.getItem(storageKey);
    if (!rawValue) {
      return fallbackValue;
    }
    const parsedValue = JSON.parse(rawValue);
    return parsedValue !== null && parsedValue !== undefined ? parsedValue : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export function writeStorageJson(storageKey, jsonValue) {
  try {
    window.localStorage?.setItem(storageKey, JSON.stringify(jsonValue));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

/**
 * Keeps a key-prefixed set of storage entries under a fixed ceiling by pruning
 * oldest or excess keys deterministically.
 */
function pruneExcessPrefixedKeys(storageApi, keyPrefix, keySuffix, maxKeys) {
  if (!storageApi || typeof storageApi.length !== "number") {
    return;
  }
  const matchingKeys = [];
  for (let index = 0; index < storageApi.length; index += 1) {
    const keyName = storageApi.key(index);
    if (
      keyName &&
      keyName.startsWith(keyPrefix) &&
      (!keySuffix || keyName.endsWith(keySuffix))
    ) {
      matchingKeys.push(keyName);
    }
  }
  if (matchingKeys.length <= maxKeys) {
    return;
  }
  const excessCount = matchingKeys.length - maxKeys;
  for (let index = 0; index < excessCount; index += 1) {
    storageApi.removeItem(matchingKeys[index]);
  }
}

/**
 * Removes orphaned per-area device filter keys that no longer exist in Home Assistant's area registry.
 */
export function pruneStaleAreaFilterKeys(hass) {
  const areasRegistry = hass?.areas;
  if (!areasRegistry || typeof areasRegistry !== "object") {
    return;
  }
  try {
    const storageApi = window.localStorage;
    if (!storageApi) {
      return;
    }
    const staleKeys = [];
    for (let index = 0; index < storageApi.length; index += 1) {
      const keyName = storageApi.key(index);
      if (
        !keyName ||
        !keyName.startsWith(DEVICES_FILTER_PREFIX) ||
        !keyName.endsWith(DEVICES_FILTER_SUFFIX)
      ) {
        continue;
      }
      const areaSlug = keyName.slice(
        DEVICES_FILTER_PREFIX.length,
        keyName.length - DEVICES_FILTER_SUFFIX.length
      );
      if (areaSlug !== "all_areas" && !areasRegistry[areaSlug]) {
        staleKeys.push(keyName);
      }
    }
    for (const staleKey of staleKeys) {
      storageApi.removeItem(staleKey);
    }
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Performs one-time startup hygiene across localStorage and sessionStorage:
 * - Removes legacy per-activation mj_scene_palette_v1:* keys that leaked unboundedly.
 * - Caps per-area device filter keys, per-entity energy preference keys, and scroll keys.
 */
export function runStorageMaintenance() {
  if (hasRunStartupStorageCleanup) {
    return;
  }
  hasRunStartupStorageCleanup = true;

  try {
    const localApi = window.localStorage;
    if (localApi) {
      const legacySceneKeys = [];
      for (let index = 0; index < localApi.length; index += 1) {
        const keyName = localApi.key(index);
        if (keyName && keyName.startsWith(LEGACY_SCENE_PALETTE_PREFIX)) {
          legacySceneKeys.push(keyName);
        }
      }
      for (const legacyKey of legacySceneKeys) {
        localApi.removeItem(legacyKey);
      }

      pruneExcessPrefixedKeys(
        localApi,
        DEVICES_FILTER_PREFIX,
        DEVICES_FILTER_SUFFIX,
        MAX_DEVICES_FILTER_KEYS
      );
      pruneExcessPrefixedKeys(localApi, ENERGY_PREFS_PREFIX, "", MAX_ENERGY_PREFS_KEYS);
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }

  try {
    pruneExcessPrefixedKeys(
      window.sessionStorage,
      SCROLL_SESSION_PREFIX,
      "",
      MAX_SCROLL_SESSION_KEYS
    );
  } catch {
    // Ignore sessionStorage errors.
  }
}

const BATTERIES_FILTER_HANDOFF_KEY = "__mjBatteriesFilterHandoff";

/**
 * Sets a short-lived transient filter handoff (e.g. `"low"`) when navigating from a
 * low-battery alert tile to the Batteries view, without overwriting the user's saved
 * localStorage filter preference.
 */
export function setBatteriesFilterHandoff(filterValue, { ttlMs = 5000 } = {}) {
  const normalizedFilter = String(filterValue || "").trim().toLowerCase();
  if (!normalizedFilter || typeof window === "undefined") {
    return;
  }
  window[BATTERIES_FILTER_HANDOFF_KEY] = {
    filter: normalizedFilter,
    expiresAt: Date.now() + Math.max(500, Number(ttlMs) || 5000),
  };
}

/**
 * Consumes and clears any unexpired transient Batteries filter handoff.
 */
export function consumeBatteriesFilterHandoff(nowMs = Date.now()) {
  if (typeof window === "undefined") {
    return null;
  }
  const pendingHandoff = window[BATTERIES_FILTER_HANDOFF_KEY];
  delete window[BATTERIES_FILTER_HANDOFF_KEY];
  if (!pendingHandoff || typeof pendingHandoff !== "object") {
    return null;
  }
  if (Number(pendingHandoff.expiresAt) > 0 && nowMs > Number(pendingHandoff.expiresAt)) {
    return null;
  }
  return pendingHandoff.filter ? String(pendingHandoff.filter) : null;
}

const SYSTEM_TAB_HANDOFF_KEY = "__mjSystemTabHandoff";

/**
 * Sets a short-lived transient tab handoff (e.g. `"devices"` or `"batteries"`) when
 * navigating into the unified System view from More, Needs attention, or Quick actions.
 */
export function setSystemTabHandoff(tabValue, { ttlMs = 5000 } = {}) {
  const normalizedTab = String(tabValue || "").trim().toLowerCase();
  if (!normalizedTab || typeof window === "undefined") {
    return;
  }
  window[SYSTEM_TAB_HANDOFF_KEY] = {
    tab: normalizedTab,
    expiresAt: Date.now() + Math.max(500, Number(ttlMs) || 5000),
  };
}

/**
 * Consumes and clears any unexpired transient System tab handoff.
 */
export function consumeSystemTabHandoff(nowMs = Date.now()) {
  if (typeof window === "undefined") {
    return null;
  }
  const pendingHandoff = window[SYSTEM_TAB_HANDOFF_KEY];
  delete window[SYSTEM_TAB_HANDOFF_KEY];
  if (!pendingHandoff || typeof pendingHandoff !== "object") {
    return null;
  }
  if (Number(pendingHandoff.expiresAt) > 0 && nowMs > Number(pendingHandoff.expiresAt)) {
    return null;
  }
  return pendingHandoff.tab ? String(pendingHandoff.tab) : null;
}
