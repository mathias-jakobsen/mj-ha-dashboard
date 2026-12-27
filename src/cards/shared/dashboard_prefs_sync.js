/**
 * Shared preference storage and cross-device Home Assistant user sync engine.
 *
 * Supports two seamless scopes per browser/device:
 * - `"user"` (default): Synced automatically across all devices signed into the same
 *   Home Assistant user account via native `frontend/get_user_data` and
 *   `frontend/set_user_data` WebSocket APIs, backed by fast `localStorage` cache for
 *   synchronous zero-flicker rendering on startup.
 * - `"device"`: Isolated device-local layout stored exclusively in `localStorage`
 *   (ideal for wall tablets or dedicated kiosks without affecting phones/desktops).
 *
 * Syncs both Bento/Home/Explore layout preferences and custom pinned Navbar routes.
 */

export const DASHBOARD_USER_DATA_KEY = "mj_home_dashboard_prefs_v1";
export const PREFS_SYNC_SCOPE_STORAGE_KEY = "mj_home_dashboard_pref_scope_v1";

export const BENTO_USER_CACHE_KEY = "mj_home_bento_prefs_v1";
export const BENTO_DEVICE_STORAGE_KEY = "mj_home_bento_prefs_device_v1";

export const NAVBAR_USER_CACHE_KEY = "mj_navbar_custom_routes_v1";
export const NAVBAR_DEVICE_STORAGE_KEY = "mj_navbar_custom_routes_device_v1";

export const CARD_PREFS_USER_CACHE_KEY = "mj_dashboard_card_prefs_v1";
export const CARD_PREFS_DEVICE_STORAGE_KEY = "mj_dashboard_card_prefs_device_v1";

export const BENTO_PREFS_EVENT_NAME = "mj-home-bento-prefs-changed";
export const NAVBAR_ROUTES_EVENT_NAME = "mj-navbar-routes-changed";
export const CARD_PREFS_EVENT_NAME = "mj-dashboard-card-prefs-changed";
export const PREFS_SYNC_EVENT_NAME = "mj-dashboard-prefs-sync-changed";

const SYNC_DEBOUNCE_MS = 250;

let cachedHass = null;
let syncedUserId = null;
let syncPromiseByUserId = new Map();
let pendingSyncTimerId = null;
let hasPendingRemotePush = false;

function readJsonObject(storageKey) {
  try {
    const raw = window.localStorage?.getItem(storageKey);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeJsonObject(storageKey, value) {
  try {
    const safeObj = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    if (Object.keys(safeObj).length === 0) {
      window.localStorage?.removeItem(storageKey);
    } else {
      window.localStorage?.setItem(storageKey, JSON.stringify(safeObj));
    }
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function readJsonStringArray(storageKey) {
  try {
    const raw = window.localStorage?.getItem(storageKey);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }
    return parsed.filter((entry) => typeof entry === "string" && entry.trim().length > 0);
  } catch {
    return null;
  }
}

function writeJsonStringArray(storageKey, value) {
  try {
    if (Array.isArray(value)) {
      window.localStorage?.setItem(storageKey, JSON.stringify(value));
    } else {
      window.localStorage?.removeItem(storageKey);
    }
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function dispatchSafeEvent(eventName) {
  try {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new CustomEvent(eventName));
    }
  } catch {
    // Ignore non-browser test environments.
  }
}

/**
 * Returns the active preference scope for this browser/device: `"user"` (default) or `"device"`.
 *
 * @returns {"user"|"device"}
 */
export function getPrefsSyncScope() {
  try {
    const stored = window.localStorage?.getItem(PREFS_SYNC_SCOPE_STORAGE_KEY);
    if (stored === "device") {
      return "device";
    }
  } catch {
    // Ignore storage access errors.
  }
  return "user";
}

/**
 * Returns true when this device is syncing layout preferences with the signed-in HA user.
 *
 * @returns {boolean}
 */
export function isPrefsSyncedToUser() {
  return getPrefsSyncScope() === "user";
}

/**
 * Reads the currently effective Bento preferences (either user-synced cache or device-local).
 *
 * @returns {Object}
 */
export function readEffectiveBentoPrefs() {
  const storageKey =
    getPrefsSyncScope() === "device" ? BENTO_DEVICE_STORAGE_KEY : BENTO_USER_CACHE_KEY;
  return readJsonObject(storageKey);
}

/**
 * Reads the currently effective custom Navbar middle route IDs (or null if default).
 *
 * @returns {Array<string>|null}
 */
export function readEffectiveNavbarRoutes() {
  const storageKey =
    getPrefsSyncScope() === "device" ? NAVBAR_DEVICE_STORAGE_KEY : NAVBAR_USER_CACHE_KEY;
  return readJsonStringArray(storageKey);
}

/**
 * Reads all effective card-level preferences (Music speaker order/library view/sort,
 * To-do selected list, Energy chart view/range/window, etc.) for the active scope.
 *
 * @returns {Object}
 */
export function readEffectiveCardPrefs() {
  const storageKey =
    getPrefsSyncScope() === "device" ? CARD_PREFS_DEVICE_STORAGE_KEY : CARD_PREFS_USER_CACHE_KEY;
  return readJsonObject(storageKey);
}

/**
 * Reads a single card preference by key from the active scope.
 *
 * @param {string} prefKey - Preference key (e.g. "music_speaker_order").
 * @param {*} [fallbackValue=undefined] - Fallback when unset.
 * @returns {*}
 */
export function readEffectiveCardPref(prefKey, fallbackValue = undefined) {
  if (!prefKey) {
    return fallbackValue;
  }
  const prefs = readEffectiveCardPrefs();
  return Object.prototype.hasOwnProperty.call(prefs, prefKey) ? prefs[prefKey] : fallbackValue;
}

/**
 * Writes a single card preference by key to the active scope (and schedules HA user sync).
 *
 * @param {string} prefKey - Preference key.
 * @param {*} value - Serializable preference value (null/undefined deletes the key).
 * @param {{ hass?: Object|null, flush?: boolean, silent?: boolean }} [options={}] - Write options.
 */
export function writeEffectiveCardPref(prefKey, value, options = {}) {
  if (!prefKey) {
    return;
  }
  if (options.hass) {
    cachedHass = options.hass;
  }
  const isDeviceScope = getPrefsSyncScope() === "device";
  const storageKey = isDeviceScope ? CARD_PREFS_DEVICE_STORAGE_KEY : CARD_PREFS_USER_CACHE_KEY;
  const current = readJsonObject(storageKey);
  if (value === undefined || value === null) {
    delete current[prefKey];
  } else {
    current[prefKey] = value;
  }
  writeJsonObject(storageKey, current);
  if (!isDeviceScope) {
    scheduleRemoteUserPush(options.hass || cachedHass, { flush: Boolean(options.flush) });
  }
  if (!options.silent) {
    dispatchSafeEvent(CARD_PREFS_EVENT_NAME);
  }
}

function buildCurrentUserPayload() {
  return {
    version: 2,
    updated_at: Date.now(),
    bento: readJsonObject(BENTO_USER_CACHE_KEY),
    navbar_routes: readJsonStringArray(NAVBAR_USER_CACHE_KEY),
    preferences: readJsonObject(CARD_PREFS_USER_CACHE_KEY),
  };
}

async function pushUserPayloadToHomeAssistant(hass) {
  const activeHass = hass || cachedHass;
  if (!activeHass || typeof activeHass.callWS !== "function") {
    return false;
  }
  if (getPrefsSyncScope() !== "user") {
    return false;
  }
  hasPendingRemotePush = false;
  try {
    await activeHass.callWS({
      type: "frontend/set_user_data",
      key: DASHBOARD_USER_DATA_KEY,
      value: buildCurrentUserPayload(),
    });
    return true;
  } catch {
    return false;
  }
}

function scheduleRemoteUserPush(hass, { flush = false } = {}) {
  if (hass) {
    cachedHass = hass;
  }
  if (getPrefsSyncScope() !== "user") {
    return;
  }
  hasPendingRemotePush = true;
  if (pendingSyncTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(pendingSyncTimerId);
    pendingSyncTimerId = null;
  }
  if (flush || typeof window === "undefined" || typeof window.setTimeout !== "function") {
    void pushUserPayloadToHomeAssistant(hass);
    return;
  }
  pendingSyncTimerId = window.setTimeout(() => {
    pendingSyncTimerId = null;
    void pushUserPayloadToHomeAssistant(cachedHass);
  }, SYNC_DEBOUNCE_MS);
}

/**
 * Immediately flushes any pending debounced user-data write to Home Assistant.
 *
 * @param {Object|null} [hass=null] - Optional Home Assistant instance.
 * @returns {Promise<boolean>}
 */
export async function flushPendingUserDataSync(hass = null) {
  if (hass) {
    cachedHass = hass;
  }
  if (pendingSyncTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(pendingSyncTimerId);
    pendingSyncTimerId = null;
  }
  if (!hasPendingRemotePush || getPrefsSyncScope() !== "user") {
    return false;
  }
  return pushUserPayloadToHomeAssistant(cachedHass);
}

/**
 * Writes effective Bento preferences to the active scope (and schedules HA user sync when synced).
 *
 * @param {Object} nextPrefs - Next Bento preferences object.
 * @param {{ hass?: Object|null, flush?: boolean, silent?: boolean }} [options={}] - Write options.
 */
export function writeEffectiveBentoPrefs(nextPrefs, options = {}) {
  if (options.hass) {
    cachedHass = options.hass;
  }
  const safeObj =
    nextPrefs && typeof nextPrefs === "object" && !Array.isArray(nextPrefs) ? nextPrefs : {};
  const isDeviceScope = getPrefsSyncScope() === "device";
  writeJsonObject(isDeviceScope ? BENTO_DEVICE_STORAGE_KEY : BENTO_USER_CACHE_KEY, safeObj);
  if (!isDeviceScope) {
    scheduleRemoteUserPush(options.hass || cachedHass, { flush: Boolean(options.flush) });
  }
  if (!options.silent) {
    dispatchSafeEvent(BENTO_PREFS_EVENT_NAME);
  }
}

/**
 * Writes effective custom Navbar middle route IDs to the active scope (and schedules HA user sync).
 *
 * @param {Array<string>|null} routeIds - Ordered route IDs or null to reset to defaults.
 * @param {{ hass?: Object|null, flush?: boolean, silent?: boolean }} [options={}] - Write options.
 */
export function writeEffectiveNavbarRoutes(routeIds, options = {}) {
  if (options.hass) {
    cachedHass = options.hass;
  }
  const normalized = Array.isArray(routeIds)
    ? routeIds.filter((entry) => typeof entry === "string" && entry.trim().length > 0)
    : null;
  const isDeviceScope = getPrefsSyncScope() === "device";
  writeJsonStringArray(
    isDeviceScope ? NAVBAR_DEVICE_STORAGE_KEY : NAVBAR_USER_CACHE_KEY,
    normalized
  );
  if (!isDeviceScope) {
    scheduleRemoteUserPush(options.hass || cachedHass, { flush: Boolean(options.flush) });
  }
  if (!options.silent) {
    dispatchSafeEvent(NAVBAR_ROUTES_EVENT_NAME);
  }
}

/**
 * Switches between `"user"` (synced to HA account) and `"device"` (isolated on this device).
 * Switching `"user" -> "device"` clones the current effective layout as the device's starting point
 * so nothing suddenly disappears. Switching `"device" -> "user"` restores the synced account layout.
 *
 * @param {"user"|"device"} nextScope - Desired storage scope.
 * @param {Object|null} [hass=null] - Optional Home Assistant instance.
 * @returns {"user"|"device"} Resulting scope.
 */
export function setPrefsSyncScope(nextScope, hass = null) {
  if (hass) {
    cachedHass = hass;
  }
  const normalized = nextScope === "device" ? "device" : "user";
  const current = getPrefsSyncScope();
  if (normalized === current) {
    return current;
  }

  if (normalized === "device") {
    // Seed device-local store from current user cache so the device starts from the visible layout.
    const currentBento = readJsonObject(BENTO_USER_CACHE_KEY);
    const currentNav = readJsonStringArray(NAVBAR_USER_CACHE_KEY);
    const currentCardPrefs = readJsonObject(CARD_PREFS_USER_CACHE_KEY);
    writeJsonObject(BENTO_DEVICE_STORAGE_KEY, currentBento);
    writeJsonStringArray(NAVBAR_DEVICE_STORAGE_KEY, currentNav);
    writeJsonObject(CARD_PREFS_DEVICE_STORAGE_KEY, currentCardPrefs);
  }

  try {
    if (normalized === "device") {
      window.localStorage?.setItem(PREFS_SYNC_SCOPE_STORAGE_KEY, "device");
    } else {
      window.localStorage?.removeItem(PREFS_SYNC_SCOPE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors.
  }

  dispatchSafeEvent(PREFS_SYNC_EVENT_NAME);
  dispatchSafeEvent(BENTO_PREFS_EVENT_NAME);
  dispatchSafeEvent(NAVBAR_ROUTES_EVENT_NAME);
  dispatchSafeEvent(CARD_PREFS_EVENT_NAME);

  if (normalized === "user" && cachedHass) {
    syncedUserId = null;
    void ensureDashboardPrefsSynced(cachedHass);
  }
  return normalized;
}

/**
 * Toggles between `"user"` and `"device"` storage scopes.
 *
 * @param {Object|null} [hass=null] - Optional Home Assistant instance.
 * @returns {"user"|"device"}
 */
export function togglePrefsSyncScope(hass = null) {
  return setPrefsSyncScope(getPrefsSyncScope() === "user" ? "device" : "user", hass);
}

/**
 * Hydrates user-synced dashboard preferences from Home Assistant's native `frontend/get_user_data`
 * WebSocket store once per signed-in HA user. If remote user data is empty on first run while local
 * customizations already exist, migrates them up to the user's account automatically.
 *
 * @param {Object|null} hass - Home Assistant object.
 * @returns {Promise<boolean>} True if remote sync ran and completed.
 */
export async function ensureDashboardPrefsSynced(hass) {
  if (!hass || typeof hass.callWS !== "function") {
    return false;
  }
  cachedHass = hass;

  const userId = String(hass.user?.id || "default");
  if (syncedUserId === userId) {
    return true;
  }
  if (syncPromiseByUserId.has(userId)) {
    return syncPromiseByUserId.get(userId);
  }

  const runSync = (async () => {
    try {
      const response = await hass.callWS({
        type: "frontend/get_user_data",
        key: DASHBOARD_USER_DATA_KEY,
      });
      const remoteValue = response?.value;
      const hasRemotePayload =
        remoteValue && typeof remoteValue === "object" && !Array.isArray(remoteValue);

      if (hasRemotePayload) {
        const remoteBento =
          remoteValue.bento && typeof remoteValue.bento === "object" && !Array.isArray(remoteValue.bento)
            ? remoteValue.bento
            : {};
        const remoteNav = Array.isArray(remoteValue.navbar_routes)
          ? remoteValue.navbar_routes.filter(
              (entry) => typeof entry === "string" && entry.trim().length > 0
            )
          : null;
        const remoteCardPrefs =
          remoteValue.preferences &&
          typeof remoteValue.preferences === "object" &&
          !Array.isArray(remoteValue.preferences)
            ? remoteValue.preferences
            : null;

        const prevBentoJson = JSON.stringify(readJsonObject(BENTO_USER_CACHE_KEY));
        const nextBentoJson = JSON.stringify(remoteBento);
        const prevNavJson = JSON.stringify(readJsonStringArray(NAVBAR_USER_CACHE_KEY));
        const nextNavJson = JSON.stringify(remoteNav);
        const prevCardPrefsJson = JSON.stringify(readJsonObject(CARD_PREFS_USER_CACHE_KEY));

        writeJsonObject(BENTO_USER_CACHE_KEY, remoteBento);
        writeJsonStringArray(NAVBAR_USER_CACHE_KEY, remoteNav);
        if (remoteCardPrefs !== null) {
          writeJsonObject(CARD_PREFS_USER_CACHE_KEY, remoteCardPrefs);
        }

        if (getPrefsSyncScope() === "user") {
          if (prevBentoJson !== nextBentoJson) {
            dispatchSafeEvent(BENTO_PREFS_EVENT_NAME);
          }
          if (prevNavJson !== nextNavJson) {
            dispatchSafeEvent(NAVBAR_ROUTES_EVENT_NAME);
          }
          if (remoteCardPrefs !== null && prevCardPrefsJson !== JSON.stringify(remoteCardPrefs)) {
            dispatchSafeEvent(CARD_PREFS_EVENT_NAME);
          }
        }
      } else {
        // First visit on an existing device: migrate any existing localStorage customizations up to HA user.
        const localBento = readJsonObject(BENTO_USER_CACHE_KEY);
        const localNav = readJsonStringArray(NAVBAR_USER_CACHE_KEY);
        const localCardPrefs = readJsonObject(CARD_PREFS_USER_CACHE_KEY);
        const hasExistingLocal =
          Object.keys(localBento).length > 0 ||
          (Array.isArray(localNav) && localNav.length > 0) ||
          Object.keys(localCardPrefs).length > 0;
        if (hasExistingLocal) {
          await hass.callWS({
            type: "frontend/set_user_data",
            key: DASHBOARD_USER_DATA_KEY,
            value: {
              version: 2,
              updated_at: Date.now(),
              bento: localBento,
              navbar_routes: localNav,
              preferences: localCardPrefs,
            },
          });
        }
      }
      syncedUserId = userId;
      return true;
    } catch {
      return false;
    } finally {
      syncPromiseByUserId.delete(userId);
    }
  })();

  syncPromiseByUserId.set(userId, runSync);
  return runSync;
}

/**
 * Resets internal in-memory sync cache (for deterministic unit testing).
 */
export function resetDashboardPrefsSyncStateForTests() {
  if (pendingSyncTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(pendingSyncTimerId);
    pendingSyncTimerId = null;
  }
  cachedHass = null;
  syncedUserId = null;
  syncPromiseByUserId.clear();
  hasPendingRemotePush = false;
}
