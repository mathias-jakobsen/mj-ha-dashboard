/**
 * Generic TV & Remote discovery, platform command mapping, and source/app catalog helper.
 * Drives `custom:mj-tv-card` across Android TV / Google TV, Sony Bravia, Apple TV, LG webOS,
 * Samsung TV, Roku, Kodi, Harmony, and Home Assistant Universal Media Players without any
 * hardcoded entity IDs.
 */

import {
  getDeviceHierarchyChain,
  getEntityRegistryEntry,
  resolveEntityAreaId,
} from "./registries.js";
import { readStorageJson, writeStorageJson } from "./storage.js";
import { isAndroidPackageId, resolveTvAppPresentation } from "./tv_apps.js";

const TV_SOURCES_STORAGE_KEY = "mj_tv_sources_cache_v1";
const TV_SOURCES_MAX_STORED_TVS = 16;
const TV_SOURCES_MEMORY_CACHE = new Map();
let cachedStoredTvSources = null;

function loadStoredTvSourcesMap() {
  if (cachedStoredTvSources !== null) {
    return cachedStoredTvSources;
  }
  const raw = readStorageJson(TV_SOURCES_STORAGE_KEY, {});
  cachedStoredTvSources = raw && typeof raw === "object" ? { ...raw } : {};
  return cachedStoredTvSources;
}

function setBoundedTvSourcesMemoryEntry(mediaEntityId, value) {
  if (TV_SOURCES_MEMORY_CACHE.has(mediaEntityId)) {
    TV_SOURCES_MEMORY_CACHE.delete(mediaEntityId);
  }
  TV_SOURCES_MEMORY_CACHE.set(mediaEntityId, value);
  while (TV_SOURCES_MEMORY_CACHE.size > TV_SOURCES_MAX_STORED_TVS) {
    const oldestKey = TV_SOURCES_MEMORY_CACHE.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    TV_SOURCES_MEMORY_CACHE.delete(oldestKey);
  }
}

function readCachedTvSources(mediaEntityId) {
  if (!mediaEntityId) {
    return null;
  }
  if (TV_SOURCES_MEMORY_CACHE.has(mediaEntityId)) {
    return TV_SOURCES_MEMORY_CACHE.get(mediaEntityId);
  }
  const stored = loadStoredTvSourcesMap()[mediaEntityId];
  if (stored && (Array.isArray(stored.sources) || Array.isArray(stored.activities))) {
    setBoundedTvSourcesMemoryEntry(mediaEntityId, stored);
    return stored;
  }
  return null;
}

function writeCachedTvSources(mediaEntityId, sources, activities) {
  if (!mediaEntityId) {
    return;
  }
  const normalizedSources = Array.isArray(sources) ? sources.map((s) => String(s || "").trim()).filter(Boolean) : [];
  const normalizedActivities = Array.isArray(activities)
    ? activities.map((a) => String(a || "").trim()).filter(Boolean)
    : [];
  if (normalizedSources.length === 0 && normalizedActivities.length === 0) {
    return;
  }
  const existing = readCachedTvSources(mediaEntityId);
  const nextSignature = `${normalizedSources.join("|")}#${normalizedActivities.join("|")}`;
  const prevSignature = existing
    ? `${(existing.sources || []).join("|")}#${(existing.activities || []).join("|")}`
    : "";
  if (existing && nextSignature === prevSignature) {
    return;
  }
  const entry = {
    sources: normalizedSources,
    activities: normalizedActivities,
    savedAt: Date.now(),
  };
  setBoundedTvSourcesMemoryEntry(mediaEntityId, entry);
  const storedMap = loadStoredTvSourcesMap();
  storedMap[mediaEntityId] = entry;
  const keys = Object.keys(storedMap);
  if (keys.length > TV_SOURCES_MAX_STORED_TVS) {
    const sorted = keys.sort(
      (keyA, keyB) => (storedMap[keyB]?.savedAt || 0) - (storedMap[keyA]?.savedAt || 0)
    );
    for (const staleKey of sorted.slice(TV_SOURCES_MAX_STORED_TVS)) {
      delete storedMap[staleKey];
    }
  }
  writeStorageJson(TV_SOURCES_STORAGE_KEY, storedMap);
}

const TV_REMOTE_PLATFORM_PRIORITY = new Map([
  ["androidtv_remote", 1],
  ["androidtv", 2],
  ["apple_tv", 3],
  ["braviatv", 4],
  ["webostv", 5],
  ["samsungtv", 6],
  ["roku", 7],
  ["philips_js", 8],
  ["kodi", 9],
  ["harmony", 10],
  ["firetv", 11],
]);

const PLATFORM_COMMAND_SETS = {
  androidtv_remote: {
    up: "DPAD_UP",
    down: "DPAD_DOWN",
    left: "DPAD_LEFT",
    right: "DPAD_RIGHT",
    select: "DPAD_CENTER",
    back: "BACK",
    home: "HOME",
    settings: "SETTINGS",
    menu: "SETTINGS",
    play_pause: "MEDIA_PLAY_PAUSE",
    rewind: "MEDIA_REWIND",
    fast_forward: "MEDIA_FAST_FORWARD",
    volume_up: "VOLUME_UP",
    volume_down: "VOLUME_DOWN",
    mute: "MUTE",
    power: "POWER",
  },
  androidtv: {
    up: "UP",
    down: "DOWN",
    left: "LEFT",
    right: "RIGHT",
    select: "CENTER",
    back: "BACK",
    home: "HOME",
    settings: "SETTINGS",
    menu: "SETTINGS",
    play_pause: "MEDIA_PLAY_PAUSE",
    rewind: "MEDIA_REWIND",
    fast_forward: "MEDIA_FAST_FORWARD",
    volume_up: "VOLUME_UP",
    volume_down: "VOLUME_DOWN",
    mute: "MUTE",
    power: "POWER",
  },
  apple_tv: {
    up: "up",
    down: "down",
    left: "left",
    right: "right",
    select: "select",
    back: "menu",
    home: "home",
    settings: "top_menu",
    menu: "top_menu",
    play_pause: "play_pause",
    rewind: "skip_backward",
    fast_forward: "skip_forward",
    volume_up: "volume_up",
    volume_down: "volume_down",
    mute: null,
    power: null,
  },
  braviatv: {
    up: "Up",
    down: "Down",
    left: "Left",
    right: "Right",
    select: "Confirm",
    back: "Return",
    home: "Home",
    settings: "Options",
    menu: "Options",
    play_pause: "Pause",
    rewind: "Rewind",
    fast_forward: "Forward",
    volume_up: "VolumeUp",
    volume_down: "VolumeDown",
    mute: "Mute",
    power: "TvPower",
  },
  webostv: {
    up: "UP",
    down: "DOWN",
    left: "LEFT",
    right: "RIGHT",
    select: "ENTER",
    back: "BACK",
    home: "HOME",
    settings: "MENU",
    menu: "MENU",
    play_pause: "PLAY",
    rewind: "REWIND",
    fast_forward: "FASTFORWARD",
    volume_up: "VOLUMEUP",
    volume_down: "VOLUMEDOWN",
    mute: "MUTE",
    power: null,
  },
  samsungtv: {
    up: "KEY_UP",
    down: "KEY_DOWN",
    left: "KEY_LEFT",
    right: "KEY_RIGHT",
    select: "KEY_ENTER",
    back: "KEY_RETURN",
    home: "KEY_HOME",
    settings: "KEY_MENU",
    menu: "KEY_MENU",
    play_pause: "KEY_PLAY",
    rewind: "KEY_REWIND",
    fast_forward: "KEY_FF",
    volume_up: "KEY_VOLUP",
    volume_down: "KEY_VOLDOWN",
    mute: "KEY_MUTE",
    power: "KEY_POWER",
  },
  roku: {
    up: "up",
    down: "down",
    left: "left",
    right: "right",
    select: "select",
    back: "back",
    home: "home",
    settings: "info",
    menu: "info",
    play_pause: "play",
    rewind: "reverse",
    fast_forward: "forward",
    volume_up: "volume_up",
    volume_down: "volume_down",
    mute: "volume_mute",
    power: "power",
  },
  philips_js: {
    up: "CursorUp",
    down: "CursorDown",
    left: "CursorLeft",
    right: "CursorRight",
    select: "Confirm",
    back: "Back",
    home: "Home",
    settings: "Options",
    menu: "Options",
    play_pause: "PlayPause",
    rewind: "Rewind",
    fast_forward: "FastForward",
    volume_up: "VolumeUp",
    volume_down: "VolumeDown",
    mute: "Mute",
    power: "Standby",
  },
};

const INPUT_SOURCE_PATTERN =
  /^(hdmi(\s*\d+)?|av(\s*\d+)?|tv|live\s*tv|tuner|dtv|cable|kabel|satellite|antenna|antenne|airplay|chromecast|cast|screen\s*mirroring|displayport|dp(\s*\d+)?|vga|usb|optical|e?arc|component|composite|aux|line[- ]?in|pc|computer|playstation|ps\d|xbox|nintendo|switch|game|spil|lydsystem|audio(\s*system)?|soundbar|sonos(\s+\w+)?|beam|arc|playbar|playbase|bose|denon|marantz|yamaha|onkyo|heos|bluesound|speaker|højtaler|receiver|avr|apple\s*tv\s*\(hdmi|bravia\s*sync)/i;

const INPUT_ICON_RULES = [
  [/hdmi|e?arc|bravia\s*sync/i, { icon: "mdi:hdmi-port", iconColor: "", iconBg: "" }],
  [/lydsystem|audio(\s*system)?|soundbar|sonos|beam|playbar|playbase|bose|denon|marantz|yamaha|onkyo|heos|bluesound|speaker|højtaler|receiver|avr|optical|line[- ]?in|aux/i, { icon: "mdi:soundbar", iconColor: "", iconBg: "" }],
  [/playstation|ps\d|xbox|nintendo|switch|game|spil/i, { icon: "mdi:controller-classic-outline", iconColor: "", iconBg: "" }],
  [/\bav(\s*\d+)?\b|composite|component/i, { icon: "mdi:video-input-component", iconColor: "", iconBg: "" }],
  [/live\s*tv|tuner|dtv|cable|kabel|antenna|antenne|satellite|^\s*tv(\s+tv)?\s*$/i, { icon: "mdi:television-classic", iconColor: "", iconBg: "" }],
  [/chromecast|cast|airplay|mirror/i, { icon: "mdi:cast-connected", iconColor: "#4285f4", iconBg: "rgba(66, 133, 244, 0.14)" }],
  [/usb|media\s*player/i, { icon: "mdi:usb-flash-drive-outline", iconColor: "", iconBg: "" }],
  [/pc|computer|displayport|vga/i, { icon: "mdi:monitor", iconColor: "", iconBg: "" }],
];

/**
 * Clean monochrome-currentColor inline SVG brand marks for major streaming services
 * that do not have dedicated Material Design Icons.
 */
const BRAND_SVG_DISNEY = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 11.2C6.4 6.8 11.8 4.8 16.9 6.6C18.5 7.2 19.7 8.1 20.5 9.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><text x="11.2" y="18.2" text-anchor="middle" fill="currentColor" font-family="system-ui, -apple-system, sans-serif" font-size="10.2" font-weight="800" letter-spacing="-0.4">D+</text></svg>`;
const BRAND_SVG_PRIME = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.2 6.8L16.4 11L9.2 15.2V6.8Z" fill="currentColor"/><path d="M5 17.3C8.6 19.7 14.8 19.8 18.6 17.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M16.8 16.5L19.1 17.2L18.2 19.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BRAND_SVG_MAX = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><text x="12" y="15.6" text-anchor="middle" fill="currentColor" font-family="system-ui, -apple-system, sans-serif" font-size="9.2" font-weight="800" letter-spacing="-0.3">max</text></svg>`;
const BRAND_SVG_TV2 = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><text x="12" y="15.6" text-anchor="middle" fill="currentColor" font-family="system-ui, -apple-system, sans-serif" font-size="9.5" font-weight="800" letter-spacing="-0.4">TV2</text></svg>`;
const BRAND_SVG_DRTV = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><text x="12" y="15.8" text-anchor="middle" fill="currentColor" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="800" letter-spacing="-0.3">DR</text></svg>`;
const BRAND_SVG_VIAPLAY = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 6.5L12 18.2L18.5 6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BRAND_SVG_SKYSHOWTIME = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><text x="12" y="15.8" text-anchor="middle" fill="currentColor" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="800">S+</text></svg>`;
const BRAND_SVG_DISCOVERY = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><text x="12" y="15.8" text-anchor="middle" fill="currentColor" font-family="system-ui, -apple-system, sans-serif" font-size="10.2" font-weight="800">d+</text></svg>`;

const APP_BRAND_RULES = [
  [/netflix/i, { icon: "mdi:netflix", iconColor: "#e50914", iconBg: "rgba(229, 9, 20, 0.14)" }],
  [/youtube/i, { icon: "mdi:youtube", iconColor: "#ff0000", iconBg: "rgba(255, 0, 0, 0.13)" }],
  [/disney/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_DISNEY, iconColor: "#1d63ed", iconBg: "rgba(29, 99, 237, 0.15)" }],
  [/prime\s*video|amazon\s*video|amazonvideo/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_PRIME, iconColor: "#00a8e1", iconBg: "rgba(0, 168, 225, 0.15)" }],
  [/\bmax\b|hbo/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_MAX, iconColor: "#5b6cf9", iconBg: "rgba(91, 108, 249, 0.16)" }],
  [/apple\s*tv/i, { icon: "mdi:apple", iconColor: "var(--primary-text-color)", iconBg: "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12)" }],
  [/spotify/i, { icon: "mdi:spotify", iconColor: "#1db954", iconBg: "rgba(29, 185, 84, 0.15)" }],
  [/plex/i, { icon: "mdi:plex", iconColor: "#e5a00d", iconBg: "rgba(229, 160, 13, 0.16)" }],
  [/kodi/i, { icon: "mdi:kodi", iconColor: "#17b2e7", iconBg: "rgba(23, 178, 231, 0.16)" }],
  [/twitch/i, { icon: "mdi:twitch", iconColor: "#9146ff", iconBg: "rgba(145, 70, 255, 0.15)" }],
  [/tv\s*2/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_TV2, iconColor: "#e53935", iconBg: "rgba(229, 57, 53, 0.14)" }],
  [/drtv|dk\.dr\./i, { icon: "mdi:television-classic", customSvg: BRAND_SVG_DRTV, iconColor: "#0097a7", iconBg: "rgba(0, 151, 167, 0.15)" }],
  [/viaplay/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_VIAPLAY, iconColor: "#f43f5e", iconBg: "rgba(244, 63, 94, 0.15)" }],
  [/skyshowtime/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_SKYSHOWTIME, iconColor: "#7c3aed", iconBg: "rgba(124, 58, 237, 0.15)" }],
  [/discovery/i, { icon: "mdi:television-play", customSvg: BRAND_SVG_DISCOVERY, iconColor: "#0284c7", iconBg: "rgba(2, 132, 199, 0.15)" }],
  [/jellyfin/i, { icon: "mdi:television-play", iconColor: "#aa5cc3", iconBg: "rgba(170, 92, 195, 0.16)" }],
  [/pluto/i, { icon: "mdi:television-play", iconColor: "#f59e0b", iconBg: "rgba(245, 158, 11, 0.16)" }],
  [/nrk|svt|yousee|norlys|allente/i, { icon: "mdi:television-classic", iconColor: "", iconBg: "" }],
  [/google\s*play/i, { icon: "mdi:google-play", iconColor: "#01875f", iconBg: "rgba(1, 135, 95, 0.15)" }],
  [/steam/i, { icon: "mdi:steam", iconColor: "#1b75bc", iconBg: "rgba(27, 117, 188, 0.15)" }],
  [/geforce/i, { icon: "mdi:gamepad-variant", iconColor: "#76b900", iconBg: "rgba(118, 185, 0, 0.15)" }],
  [/chromecast|mediashell/i, { icon: "mdi:cast-connected", iconColor: "#4285f4", iconBg: "rgba(66, 133, 244, 0.15)" }],
  [/settings|indstillinger/i, { icon: "mdi:cog", iconColor: "", iconBg: "" }],
  [/google\s*tv|launcher|^home$/i, { icon: "mdi:home", iconColor: "", iconBg: "" }],
];

/**
 * Returns true when the given media_player entity represents a television (`device_class === "tv"`).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Entity ID to inspect.
 * @returns {boolean}
 */
export function isTvMediaPlayer(hass, entityId) {
  if (!entityId || !String(entityId).startsWith("media_player.")) {
    return false;
  }
  const stateObj = hass?.states?.[entityId];
  return stateObj?.attributes?.device_class === "tv";
}

function getDeviceTreeIds(hass, deviceId) {
  if (!deviceId) {
    return new Set();
  }
  const chain = getDeviceHierarchyChain(hass, deviceId);
  return new Set(chain.map((entry) => entry.id).filter(Boolean));
}

function normalizeRemoteMapping(configuredRemotes, mediaEntityId) {
  if (!configuredRemotes) {
    return null;
  }
  if (typeof configuredRemotes === "string") {
    const trimmed = configuredRemotes.trim();
    return trimmed.startsWith("remote.") ? trimmed : null;
  }
  if (typeof configuredRemotes === "object" && !Array.isArray(configuredRemotes)) {
    const direct = configuredRemotes[mediaEntityId];
    if (typeof direct === "string" && direct.trim().startsWith("remote.")) {
      return direct.trim();
    }
  }
  return null;
}

/**
 * Discovers the best matching `remote.*` entity for a TV `media_player.*`:
 * 1. Explicit configured mapping (`remote_entity` or `options.media.tv_remotes[mediaEntityId]`).
 * 2. Same device hierarchy (`device_id` / `parent_device_id` chain).
 * 3. Universal Media Player `attributes.active_child` device hierarchy.
 * 4. Same `area_id`, prioritizing known TV remote platforms before generic area remotes.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} mediaEntityId - TV media_player entity ID.
 * @param {string|Object|null} [configuredRemotes=null] - Explicit remote entity ID or mapping object.
 * @returns {{ entityId: string|null, platform: string, source: string }}
 */
export function discoverTvRemoteEntity(hass, mediaEntityId, configuredRemotes = null) {
  const states = hass?.states || {};
  const entities = hass?.entities || {};

  // 1. Explicit configuration wins unconditionally when the remote exists in HA states.
  const explicitRemoteId = normalizeRemoteMapping(configuredRemotes, mediaEntityId);
  if (explicitRemoteId && states[explicitRemoteId]) {
    return {
      entityId: explicitRemoteId,
      platform: String(entities[explicitRemoteId]?.platform || "").toLowerCase(),
      source: "configured",
    };
  }

  const allRemoteIds = Object.keys(states).filter((id) => {
    if (!id.startsWith("remote.")) {
      return false;
    }
    const entry = entities[id];
    if (entry && (entry.disabled_by != null || entry.hidden_by != null)) {
      return false;
    }
    return true;
  });

  if (allRemoteIds.length === 0) {
    return { entityId: null, platform: "", source: "none" };
  }

  const mediaEntry = getEntityRegistryEntry(hass, mediaEntityId);
  const mediaDeviceIds = getDeviceTreeIds(hass, mediaEntry?.device_id);
  const activeChildId = String(states[mediaEntityId]?.attributes?.active_child || "").trim();
  const activeChildEntry = activeChildId ? getEntityRegistryEntry(hass, activeChildId) : null;
  const activeChildDeviceIds = getDeviceTreeIds(hass, activeChildEntry?.device_id);
  const mediaAreaId = resolveEntityAreaId(hass, mediaEntityId);

  let bestSameDevice = null;
  let bestChildDevice = null;
  let bestSameArea = null;

  for (const remoteId of allRemoteIds) {
    const remoteEntry = getEntityRegistryEntry(hass, remoteId);
    const platform = String(remoteEntry?.platform || "").toLowerCase();
    const platformRank = TV_REMOTE_PLATFORM_PRIORITY.get(platform) ?? 99;
    const isAvailable = states[remoteId]?.state !== "unavailable";
    const remoteDeviceIds = getDeviceTreeIds(hass, remoteEntry?.device_id);

    const sharesDevice =
      mediaDeviceIds.size > 0 && [...remoteDeviceIds].some((id) => mediaDeviceIds.has(id));
    if (sharesDevice) {
      if (
        !bestSameDevice ||
        (isAvailable && !bestSameDevice.isAvailable) ||
        (isAvailable === bestSameDevice.isAvailable && platformRank < bestSameDevice.platformRank)
      ) {
        bestSameDevice = { entityId: remoteId, platform, platformRank, isAvailable };
      }
      continue;
    }

    const sharesChildDevice =
      activeChildDeviceIds.size > 0 &&
      [...remoteDeviceIds].some((id) => activeChildDeviceIds.has(id));
    if (sharesChildDevice) {
      if (
        !bestChildDevice ||
        (isAvailable && !bestChildDevice.isAvailable) ||
        (isAvailable === bestChildDevice.isAvailable && platformRank < bestChildDevice.platformRank)
      ) {
        bestChildDevice = { entityId: remoteId, platform, platformRank, isAvailable };
      }
      continue;
    }

    const remoteAreaId = resolveEntityAreaId(hass, remoteId);
    if (mediaAreaId && remoteAreaId === mediaAreaId) {
      if (
        !bestSameArea ||
        (isAvailable && !bestSameArea.isAvailable) ||
        (isAvailable === bestSameArea.isAvailable && platformRank < bestSameArea.platformRank)
      ) {
        bestSameArea = { entityId: remoteId, platform, platformRank, isAvailable };
      }
    }
  }

  if (bestSameDevice) {
    return {
      entityId: bestSameDevice.entityId,
      platform: bestSameDevice.platform,
      source: "device",
    };
  }
  if (bestChildDevice) {
    return {
      entityId: bestChildDevice.entityId,
      platform: bestChildDevice.platform,
      source: "active_child",
    };
  }
  if (bestSameArea) {
    return {
      entityId: bestSameArea.entityId,
      platform: bestSameArea.platform,
      source: "area",
    };
  }
  return { entityId: null, platform: "", source: "none" };
}

/**
 * Resolves the `remote.send_command` command names for a given Home Assistant remote platform.
 *
 * @param {string} platform - Entity registry platform name (e.g. "androidtv_remote", "apple_tv").
 * @returns {Object} Map of logical navigation/transport actions to platform command strings.
 */
export function resolveRemotePlatformCommands(platform) {
  const normalized = String(platform || "").trim().toLowerCase();
  if (PLATFORM_COMMAND_SETS[normalized]) {
    return PLATFORM_COMMAND_SETS[normalized];
  }
  return PLATFORM_COMMAND_SETS.androidtv_remote;
}

/**
 * Resolves visual brand presentation (`icon`, optional `customSvg`, `iconColor`, `iconBg`)
 * for a TV source or streaming app.
 */
export function resolveTvSourceBrandPresentation(label, rawValue = "", category = "app", resolvedPresentation = null) {
  const target = `${label || ""} ${rawValue || ""}`;
  if (category === "input") {
    for (const [pattern, brand] of INPUT_ICON_RULES) {
      if (pattern.test(target)) {
        return {
          icon: brand.icon,
          customSvg: brand.customSvg || "",
          iconColor: brand.iconColor || "",
          iconBg: brand.iconBg || "",
        };
      }
    }
    return {
      icon: resolvedPresentation?.icon || "mdi:import",
      customSvg: "",
      iconColor: "",
      iconBg: "",
    };
  }
  for (const [pattern, brand] of APP_BRAND_RULES) {
    if (pattern.test(target)) {
      return {
        icon: brand.icon,
        customSvg: brand.customSvg || "",
        iconColor: brand.iconColor || "",
        iconBg: brand.iconBg || "",
      };
    }
  }
  return {
    icon: resolvedPresentation?.icon || "mdi:apps",
    customSvg: "",
    iconColor: "",
    iconBg: "",
  };
}

function classifySourceCategory(label, rawValue) {
  if (isAndroidPackageId(rawValue)) {
    return "app";
  }
  if (INPUT_SOURCE_PATTERN.test(String(label || "").trim())) {
    return "input";
  }
  if (INPUT_SOURCE_PATTERN.test(String(rawValue || "").trim())) {
    return "input";
  }
  return "app";
}

function normalizeComparable(rawText) {
  return String(rawText || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/g, "");
}

const ACTIVE_TV_PLAYBACK_STATES = new Set(["on", "idle", "playing", "paused", "buffering"]);

/**
 * Resolves TV playback progress (`mediaPosition`, `mediaDuration`, `mediaPositionUpdatedAt`)
 * generically across direct TV players, Universal Media Player `active_child`, and optional
 * companion `sensor.<object_id>_playback_state` sensors without hardcoded entity IDs.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} mediaEntityId - TV media_player entity ID.
 * @returns {{ mediaPosition: number, mediaDuration: number, mediaPositionUpdatedAt: string|null, hasProgress: boolean, hasElapsedOnly: boolean }}
 */
export function resolveTvPlaybackProgress(hass, mediaEntityId) {
  const states = hass?.states || {};
  const primaryStateObj = states[mediaEntityId];
  const rawState = String(primaryStateObj?.state || "").toLowerCase();
  if (primaryStateObj && !ACTIVE_TV_PLAYBACK_STATES.has(rawState)) {
    return {
      mediaPosition: 0,
      mediaDuration: 0,
      mediaPositionUpdatedAt: null,
      hasProgress: false,
      hasElapsedOnly: false,
    };
  }
  const primaryAttrs = primaryStateObj?.attributes || {};
  const activeChildId = String(primaryAttrs.active_child || "").trim();
  const childAttrs = activeChildId && states[activeChildId] ? states[activeChildId].attributes || {} : {};

  const objectId = String(mediaEntityId || "").replace(/^media_player\./, "");
  const siblingCandidates = [];
  if (objectId) {
    siblingCandidates.push(`sensor.${objectId}_playback_state`);
    // Handle universal entities whose object_id has duplicated area prefix (e.g. living_room_living_room_tv).
    const parts = objectId.split("_");
    for (let splitIndex = 1; splitIndex <= Math.floor(parts.length / 2); splitIndex += 1) {
      const prefix = parts.slice(0, splitIndex).join("_");
      const rest = parts.slice(splitIndex).join("_");
      if (rest.startsWith(`${prefix}_`)) {
        siblingCandidates.push(`sensor.${rest}_playback_state`);
      }
    }
  }
  let siblingAttrs = {};
  for (const candidateId of siblingCandidates) {
    if (states[candidateId]?.attributes) {
      siblingAttrs = states[candidateId].attributes;
      break;
    }
  }

  const pickPositiveNumber = (...candidates) => {
    for (const raw of candidates) {
      if (raw === null || raw === undefined || raw === "" || raw === "None" || raw === "none") {
        continue;
      }
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
    return 0;
  };
  const pickNonNegativeNumber = (...candidates) => {
    for (const raw of candidates) {
      if (raw === null || raw === undefined || raw === "" || raw === "None" || raw === "none") {
        continue;
      }
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return parsed;
      }
    }
    return -1;
  };

  const mediaDuration = pickPositiveNumber(
    primaryAttrs.media_duration,
    childAttrs.media_duration,
    siblingAttrs.media_duration
  );
  const resolvedPos = pickNonNegativeNumber(
    primaryAttrs.media_position,
    childAttrs.media_position,
    siblingAttrs.media_position
  );
  const mediaPosition = resolvedPos >= 0 ? resolvedPos : 0;
  const mediaPositionUpdatedAt =
    primaryAttrs.media_position_updated_at ||
    childAttrs.media_position_updated_at ||
    siblingAttrs.media_position_updated_at ||
    null;

  const hasProgress = mediaDuration > 0;
  const hasElapsedOnly = !hasProgress && resolvedPos > 0;

  return {
    mediaPosition,
    mediaDuration,
    mediaPositionUpdatedAt,
    hasProgress,
    hasElapsedOnly,
  };
}

/**
 * Collects, deduplicates, and categorizes all selectable sources (`media_player.source_list`)
 * and remote activities (`remote.activity_list`) for a TV, returning clean display labels,
 * brand icons/SVGs/colors, categories (`"input"` | `"app"`), active state, and launch metadata.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} mediaEntityId - TV media_player entity ID.
 * @param {string|null} [remoteEntityId=null] - Associated remote entity ID.
 * @returns {Array<{ value: string, label: string, icon: string, customSvg: string, iconColor: string, iconBg: string, category: string, launchKind: string, isActive: boolean }>}
 */
export function collectTvSourcesAndApps(hass, mediaEntityId, remoteEntityId = null) {
  const mediaAttrs = hass?.states?.[mediaEntityId]?.attributes || {};
  const remoteAttrs = remoteEntityId ? hass?.states?.[remoteEntityId]?.attributes || {} : {};

  const activeCandidates = new Set(
    [
      mediaAttrs.source,
      mediaAttrs.app_name,
      mediaAttrs.app_id,
      remoteAttrs.current_activity,
    ]
      .filter(Boolean)
      .map((item) => normalizeComparable(item))
  );

  const items = [];
  const seenKeys = new Set();

  const addCandidate = (rawValue, launchKind) => {
    const trimmed = String(rawValue || "").trim();
    if (!trimmed) {
      return;
    }
    const presentation = resolveTvAppPresentation(hass, mediaEntityId, trimmed);
    const label = presentation?.name || trimmed;
    const dedupeKey = normalizeComparable(label) || normalizeComparable(trimmed);
    if (!dedupeKey || seenKeys.has(dedupeKey)) {
      return;
    }
    seenKeys.add(dedupeKey);

    const category = classifySourceCategory(label, trimmed);
    const brand = resolveTvSourceBrandPresentation(label, trimmed, category, presentation);
    const isActive =
      activeCandidates.has(normalizeComparable(trimmed)) ||
      activeCandidates.has(normalizeComparable(label));

    items.push({
      value: trimmed,
      label,
      icon: brand.icon,
      customSvg: brand.customSvg,
      iconColor: brand.iconColor,
      iconBg: brand.iconBg,
      category,
      launchKind,
      isActive,
    });
  };

  const liveSources = Array.isArray(mediaAttrs.source_list)
    ? mediaAttrs.source_list.filter((item) => typeof item === "string" && item.trim())
    : [];
  const liveActivities = Array.isArray(remoteAttrs.activity_list)
    ? remoteAttrs.activity_list.filter((item) => typeof item === "string" && item.trim())
    : [];

  if (liveSources.length > 0 || liveActivities.length > 0) {
    writeCachedTvSources(mediaEntityId, liveSources, liveActivities);
    for (const sourceName of liveSources) {
      addCandidate(sourceName, "source");
    }
    for (const activityName of liveActivities) {
      addCandidate(activityName, "activity");
    }
  } else {
    const cached = readCachedTvSources(mediaEntityId);
    if (cached) {
      for (const sourceName of cached.sources || []) {
        addCandidate(sourceName, "source");
      }
      for (const activityName of cached.activities || []) {
        addCandidate(activityName, "activity");
      }
    }
  }

  return items;
}
