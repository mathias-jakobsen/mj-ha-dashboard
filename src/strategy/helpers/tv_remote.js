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
import { isAndroidPackageId, resolveTvAppPresentation } from "./tv_apps.js";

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
    menu: "MENU",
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
    menu: "MENU",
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
  /^(hdmi(\s*\d+)?|av(\s*\d+)?|tv|live\s*tv|tuner|dtv|cable|satellite|antenna|airplay|chromecast|cast|screen\s*mirroring|displayport|dp(\s*\d+)?|vga|usb|optical|e?arc|component|composite|aux|line[- ]?in|pc|playstation|ps\d|xbox|nintendo|switch|apple\s*tv\s*\(hdmi|bravia\s*sync)/i;

const INPUT_ICON_RULES = [
  [/hdmi|e?arc|bravia\s*sync/i, "mdi:hdmi-port"],
  [/live\s*tv|tuner|dtv|cable|antenna|satellite|^tv$/i, "mdi:television-classic"],
  [/playstation|ps\d|xbox|nintendo|switch|game/i, "mdi:controller-classic-outline"],
  [/chromecast|cast|airplay|mirror/i, "mdi:cast-connected"],
  [/usb|media\s*player/i, "mdi:usb-flash-drive-outline"],
  [/pc|computer|displayport|vga/i, "mdi:monitor"],
];

const APP_NAME_ICON_RULES = [
  [/netflix/i, "mdi:netflix"],
  [/youtube/i, "mdi:youtube"],
  [/spotify/i, "mdi:spotify"],
  [/plex/i, "mdi:plex"],
  [/kodi/i, "mdi:kodi"],
  [/twitch/i, "mdi:twitch"],
  [/apple\s*tv/i, "mdi:apple"],
  [/disney|prime\s*video|viaplay|tv\s*2|max|hbo|skyshowtime|discovery|jellyfin|norlys|pluto/i, "mdi:television-play"],
  [/drtv|nrk|svt|yousee|allente/i, "mdi:television-classic"],
  [/google\s*play/i, "mdi:google-play"],
  [/steam/i, "mdi:steam"],
  [/settings|indstillinger/i, "mdi:cog"],
  [/home|launcher|google\s*tv/i, "mdi:home"],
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

function resolveItemIcon(label, rawValue, category, resolvedPresentation) {
  if (resolvedPresentation?.icon) {
    return resolvedPresentation.icon;
  }
  const target = `${label} ${rawValue}`;
  if (category === "input") {
    for (const [pattern, icon] of INPUT_ICON_RULES) {
      if (pattern.test(target)) {
        return icon;
      }
    }
    return "mdi:import";
  }
  for (const [pattern, icon] of APP_NAME_ICON_RULES) {
    if (pattern.test(target)) {
      return icon;
    }
  }
  return "mdi:apps";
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

/**
 * Collects, deduplicates, and categorizes all selectable sources (`media_player.source_list`)
 * and remote activities (`remote.activity_list`) for a TV, returning clean display labels,
 * icons, categories (`"input"` | `"app"`), active state, and launch metadata.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} mediaEntityId - TV media_player entity ID.
 * @param {string|null} [remoteEntityId=null] - Associated remote entity ID.
 * @returns {Array<{ value: string, label: string, icon: string, category: string, launchKind: string, isActive: boolean }>}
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
    const icon = resolveItemIcon(label, trimmed, category, presentation);
    const isActive =
      activeCandidates.has(normalizeComparable(trimmed)) ||
      activeCandidates.has(normalizeComparable(label));

    items.push({
      value: trimmed,
      label,
      icon,
      category,
      launchKind,
      isActive,
    });
  };

  if (Array.isArray(mediaAttrs.source_list)) {
    for (const sourceName of mediaAttrs.source_list) {
      addCandidate(sourceName, "source");
    }
  }

  if (Array.isArray(remoteAttrs.activity_list)) {
    for (const activityName of remoteAttrs.activity_list) {
      addCandidate(activityName, "activity");
    }
  }

  return items;
}
