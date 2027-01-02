/**
 * Shared first-party Music Assistant smart playback helpers:
 * - Persists per-speaker and global last-played media references cleanly in localStorage.
 * - Executes silent-catch `media_player.media_play` via WebSocket so an empty queue never
 *   triggers Home Assistant's raw red error toast.
 * - Automatically resumes the speaker's last played item (or queries Music Assistant's native
 *   `music_assistant.get_library` with `order_by: "last_played_desc"`) when the queue is empty.
 * - Plays tapped tracks directly from the Queue without clearing upcoming items (`enqueue: "play"`).
 */

import { isTvAudioPassthrough } from "../../strategy/helpers/media_activity.js";
import { getDeviceHierarchy, isArtworkUrlFailed, normalizeComparableText } from "./ui_helpers.js";

const LAST_PLAYED_STORAGE_KEY = "mj_music_last_played_v1";
const MAX_STORED_SPEAKERS = 24;
const FAVORITED_TRACK_KEYS = new Set();
const FAVORITED_TRACK_URIS = new Set();
const SLEEP_TIMER_ACTIVE_SPEAKERS = new Set();
const FAVORITES_SYNC_TTL_MS = 120_000;
let favoriteSyncTimestampMs = 0;
let favoriteSyncPromise = null;
let favoriteSyncEntryId = "";

export const MEDIA_FEATURES = {
  PAUSE: 1,
  SEEK: 2,
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  PREVIOUS_TRACK: 16,
  NEXT_TRACK: 32,
  TURN_ON: 128,
  TURN_OFF: 256,
  VOLUME_STEP: 1024,
  SELECT_SOURCE: 2048,
  STOP: 4096,
  PLAY: 16384,
  SHUFFLE_SET: 32768,
  SELECT_SOUND_MODE: 65536,
  REPEAT_SET: 262144,
  GROUPING: 524288,
};

const MEDIA_FEATURE_VOLUME_SET = MEDIA_FEATURES.VOLUME_SET;
const MEDIA_FEATURE_VOLUME_MUTE = MEDIA_FEATURES.VOLUME_MUTE;
const MEDIA_FEATURE_GROUPING = MEDIA_FEATURES.GROUPING;
const TV_PASSTHROUGH_PATTERN =
  /^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i;
const EXTERNAL_AUDIO_SOURCE_PATTERN =
  /\b(tv|hdmi|e?arc|optical|spdif|line[- ]?in|aux|airplay|bluetooth|spotify\s*connect|external)\b/i;
const EXTERNAL_TITLE_EXACT_PATTERN =
  /^(bluetooth|airplay|spotify\s*connect|line[- ]?in|aux|external(\s*source)?)$/i;
const EXTERNAL_TITLE_KEYWORD_PATTERN =
  /\b(bluetooth|airplay|spotify\s*connect|line[- ]?in|aux)\b/i;
const MISSING_QUEUE_ERROR_PATTERN =
  /(queue\s*not\s*found|no\s*active\s*queue|no\s*queue|not\s*a\s*music\s*assistant|does\s*not\s*have\s*a\s*queue|invalid\s*queue|player\s*queue.*not\s*found)/i;

function classifyExternalAudioLabel(rawText, language = "en") {
  const normalized = String(rawText || "").trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  if (/\bbluetooth\b/i.test(normalized)) {
    return { kind: "bluetooth", label: "Bluetooth", icon: "mdi:bluetooth-audio" };
  }
  if (/\bairplay\b/i.test(normalized)) {
    return { kind: "airplay", label: "AirPlay", icon: "mdi:cast-audio" };
  }
  if (/\bspotify\s*connect\b/i.test(normalized)) {
    return { kind: "spotify_connect", label: "Spotify Connect", icon: "mdi:spotify" };
  }
  if (/\b(line[- ]?in|aux)\b/i.test(normalized)) {
    return { kind: "line_in", label: "Line-in", icon: "mdi:audio-input-stereo-minijack" };
  }
  if (/\b(tv|hdmi|e?arc|optical|spdif)\b/i.test(normalized)) {
    return {
      kind: "tv",
      label: language === "da" ? "TV-lyd" : "TV audio",
      icon: "mdi:television",
    };
  }
  if (/\bexternal\b/i.test(normalized)) {
    return {
      kind: "external",
      label: "",
      icon: "mdi:import",
    };
  }
  return null;
}

export function resolveExternalPlaybackSource(player, language = "en") {
  if (!player || typeof player !== "object") {
    return null;
  }
  const sourceText = String(player.currentSource ?? player.source ?? "").trim();
  const titleText = String(player.title ?? player.mediaTitle ?? "").trim();
  const artistText = String(player.artist ?? player.mediaArtist ?? "").trim();
  const appText = String(player.appName ?? "").trim();
  const mediaDuration = Number(player.mediaDuration || 0);
  const normalizedSource = sourceText.toLowerCase();

  if (normalizedSource && (normalizedSource.includes("music assistant") || normalizedSource.includes("queue"))) {
    return null;
  }

  if (sourceText && EXTERNAL_AUDIO_SOURCE_PATTERN.test(sourceText)) {
    return (
      classifyExternalAudioLabel(sourceText, language) || {
        kind: "external",
        label: sourceText,
        icon: "mdi:import",
      }
    );
  }

  if (
    isTvAudioPassthrough({
      isTv: Boolean(player.isTv),
      source: sourceText,
      mediaTitle: titleText,
      appName: appText,
      mediaArtist: artistText,
      mediaDuration,
    })
  ) {
    return (
      classifyExternalAudioLabel(`${sourceText} ${titleText} ${appText}`, language) || {
        kind: "tv",
        label: language === "da" ? "TV-lyd" : "TV audio",
        icon: "mdi:television",
      }
    );
  }

  if (
    (titleText && EXTERNAL_TITLE_EXACT_PATTERN.test(titleText)) ||
    (appText && EXTERNAL_TITLE_EXACT_PATTERN.test(appText))
  ) {
    return (
      classifyExternalAudioLabel(titleText || appText, language) || {
        kind: "external",
        label: titleText || appText,
        icon: "mdi:import",
      }
    );
  }

  if (!artistText && !(mediaDuration > 0)) {
    const combined = `${titleText} ${appText}`.trim();
    if (combined && EXTERNAL_TITLE_KEYWORD_PATTERN.test(combined)) {
      return classifyExternalAudioLabel(combined, language);
    }
  }

  return null;
}

export function formatExternalQueueNotice(player, language = "en") {
  const externalInfo = resolveExternalPlaybackSource(player, language);
  const sourceLabel = externalInfo?.label || "";
  if (language === "da") {
    return sourceLabel
      ? `Afspiller via ${sourceLabel}. Kommende numre i køen vises kun ved afspilning via Music Assistant.`
      : "Afspiller fra en ekstern kilde. Kommende numre i køen vises kun ved afspilning via Music Assistant.";
  }
  return sourceLabel
    ? `Playing via ${sourceLabel}. Upcoming queue items are only available for Music Assistant playback.`
    : "Playing from an external source. Upcoming queue items are only available for Music Assistant playback.";
}

export function isExternalPlaybackSource(player) {
  return Boolean(resolveExternalPlaybackSource(player));
}

export function isQueueUnavailableForExternalPlayback(player, error) {
  if (isExternalPlaybackSource(player)) {
    return true;
  }
  const sourceText = String(player?.currentSource ?? player?.source ?? "").trim();
  if (sourceText) {
    const normalizedSource = sourceText.toLowerCase();
    if (!normalizedSource.includes("music assistant") && !normalizedSource.includes("queue")) {
      return true;
    }
  }
  const errorMessage = String(error?.message || error?.code || error || "").trim();
  return Boolean(errorMessage && MISSING_QUEUE_ERROR_PATTERN.test(errorMessage));
}

export function cleanSpeakerName(rawName) {
  return String(rawName || "")
    .replace(/\s*\(Music Assistant\)\s*$/i, "")
    .replace(/\s+Music Assistant\s*$/i, "")
    .trim();
}

export function resolveMediaEntityAreaId(hass, entityId) {
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  const deviceChain = getDeviceHierarchy(hass, entityEntry?.device_id);
  return deviceChain.find((deviceEntry) => deviceEntry.area_id)?.area_id || null;
}

export function resolveMediaPlayerIcon(stateObject, entityEntry, isActive) {
  const attributes = stateObject?.attributes || {};
  if (attributes.icon) {
    return attributes.icon;
  }
  const deviceClass = String(attributes.device_class || "").toLowerCase();
  if (deviceClass === "tv") {
    return isActive ? "mdi:television" : "mdi:television-off";
  }
  if (deviceClass === "receiver") {
    return "mdi:audio-video";
  }
  if (entityEntry?.platform === "cast") {
    return isActive ? "mdi:cast-connected" : "mdi:cast";
  }
  return isActive ? "mdi:speaker" : "mdi:speaker-off";
}

const ACTIVE_TV_STATES = new Set(["on", "playing", "paused", "buffering", "idle"]);

export function findSameAreaActiveTvForPassthrough(hass, speakerEntityId) {
  const speakerAreaId = resolveMediaEntityAreaId(hass, speakerEntityId);
  if (!speakerAreaId || !hass?.states) {
    return null;
  }
  for (const [candidateId, candidateState] of Object.entries(hass.states)) {
    if (!candidateId.startsWith("media_player.") || candidateId === speakerEntityId || !candidateState) {
      continue;
    }
    const candidateAttrs = candidateState.attributes || {};
    if (String(candidateAttrs.device_class || "").toLowerCase() !== "tv") {
      continue;
    }
    if (resolveMediaEntityAreaId(hass, candidateId) !== speakerAreaId) {
      continue;
    }
    const rawState = String(candidateState.state || "").toLowerCase();
    if (ACTIVE_TV_STATES.has(rawState)) {
      return candidateId;
    }
  }
  return null;
}

export function findSameAreaPassthroughVolumeTarget(hass, tvEntityId) {
  const tvAreaId = resolveMediaEntityAreaId(hass, tvEntityId);
  if (!tvAreaId || !hass?.states) {
    return null;
  }
  const entities = hass.entities || {};
  let bestCandidateId = null;
  let bestScore = -1;

  for (const [candidateId, candidateState] of Object.entries(hass.states)) {
    if (!candidateId.startsWith("media_player.") || candidateId === tvEntityId || !candidateState) {
      continue;
    }
    const rawState = String(candidateState.state || "").toLowerCase();
    if (rawState === "unavailable" || rawState === "unknown") {
      continue;
    }
    const candidateEntry = entities[candidateId];
    if (candidateEntry?.disabled_by != null) {
      continue;
    }
    const candidateAttrs = candidateState.attributes || {};
    if (candidateAttrs.device_class === "tv") {
      continue;
    }
    if (resolveMediaEntityAreaId(hass, candidateId) !== tvAreaId) {
      continue;
    }
    const features = Number(candidateAttrs.supported_features || 0);
    if ((features & MEDIA_FEATURE_VOLUME_SET) === 0) {
      continue;
    }
    const sourceText = String(candidateAttrs.source || "").trim();
    const titleText = String(candidateAttrs.media_title || candidateAttrs.app_name || "").trim();
    const matchesPassthrough =
      (sourceText && TV_PASSTHROUGH_PATTERN.test(sourceText)) ||
      (titleText && TV_PASSTHROUGH_PATTERN.test(titleText));
    if (!matchesPassthrough) {
      continue;
    }
    // Strongly prefer native hardware integrations (e.g. sonos, denonavr, heos) over
    // music_assistant wrapper entities, which often fail volume_set during TV/HDMI-eARC passthrough.
    const platform = String(candidateEntry?.platform || "").toLowerCase();
    const isMusicAssistant = platform === "music_assistant";
    const isUniversal = platform === "universal";
    const score = (isMusicAssistant ? 10 : isUniversal ? 20 : 40) + (rawState === "playing" ? 4 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestCandidateId = candidateId;
    }
  }
  return bestCandidateId;
}

/**
 * Resolves the safest volume control target (`volumeEntityId`, `volumeTargetLabel`, `volumeAttrs`, `volumeFeatures`)
 * for an active TV player. Prefers native hardware soundbars playing TV passthrough audio, while avoiding
 * overriding a working TV/Universal volume_set command with a `music_assistant` wrapper entity that may reject
 * volume commands during external HDMI-eARC/TV audio passthrough.
 */
export function resolveTvVolumeTarget(hass, tvEntityId, { isActive = true } = {}) {
  const tvState = hass?.states?.[tvEntityId];
  const tvAttrs = tvState?.attributes || {};
  const tvFeatures = Number(tvAttrs.supported_features || 0);
  const tvPlatform = String(hass?.entities?.[tvEntityId]?.platform || "").toLowerCase();
  const tvHasNumericVolume = typeof tvAttrs.volume_level === "number" && !Number.isNaN(tvAttrs.volume_level);
  const tvSupportsVolumeSet = (tvFeatures & MEDIA_FEATURE_VOLUME_SET) !== 0;

  let volumeEntityId = tvEntityId;
  let volumeTargetLabel = "";
  let volumeAttrs = tvAttrs;
  let volumeFeatures = tvFeatures;

  const shouldLookupPassthrough =
    isActive || (tvSupportsVolumeSet && !tvHasNumericVolume);
  const passthroughTargetId = shouldLookupPassthrough
    ? findSameAreaPassthroughVolumeTarget(hass, tvEntityId)
    : null;
  if (passthroughTargetId && hass?.states?.[passthroughTargetId]) {
    const passthroughState = hass.states[passthroughTargetId];
    const passthroughAttrs = passthroughState.attributes || {};
    const passthroughPlatform = String(
      hass?.entities?.[passthroughTargetId]?.platform || ""
    ).toLowerCase();
    const friendlyLabel = cleanSpeakerName(
      String(passthroughAttrs.friendly_name || passthroughTargetId).trim()
    );

    if (tvPlatform === "universal" && tvSupportsVolumeSet) {
      // Respect user-configured Universal Media Player volume_set commands (e.g. Sonos, AVR, IR),
      // borrowing live volume attributes from the same-area passthrough soundbar when Home Assistant
      // strips state_attributes while the Universal TV entity is off.
      volumeTargetLabel = friendlyLabel;
      if (!tvHasNumericVolume) {
        volumeAttrs = passthroughAttrs;
        volumeFeatures = tvFeatures | Number(passthroughAttrs.supported_features || 0);
      }
    } else if (
      passthroughPlatform === "music_assistant" &&
      tvSupportsVolumeSet &&
      tvHasNumericVolume
    ) {
      // Avoid overriding working TV volume with a music_assistant wrapper during TV passthrough,
      // while preserving the helpful soundbar label beneath the slider.
      volumeTargetLabel = friendlyLabel;
    } else if (isActive || passthroughPlatform !== "music_assistant") {
      volumeEntityId = passthroughTargetId;
      volumeAttrs = passthroughAttrs;
      volumeFeatures = Number(passthroughAttrs.supported_features || 0);
      volumeTargetLabel = friendlyLabel;
    }
  }

  return {
    volumeEntityId,
    volumeTargetLabel,
    volumeAttrs,
    volumeFeatures,
  };
}

export function discoverGroupablePeers(hass, targetPlatform, { isExcluded = null, stripMaSuffix = true } = {}) {
  if (!hass?.states || !targetPlatform) {
    return [];
  }
  const entities = hass.entities || {};
  const peers = [];
  for (const [candidateId, stateObject] of Object.entries(hass.states)) {
    if (!candidateId.startsWith("media_player.") || !stateObject) {
      continue;
    }
    if (stateObject.state === "unavailable") {
      continue;
    }
    if (typeof isExcluded === "function" && isExcluded(candidateId)) {
      continue;
    }
    const entityEntry = entities[candidateId];
    if (
      entityEntry &&
      (entityEntry.hidden === true ||
        entityEntry.hidden_by != null ||
        entityEntry.disabled_by != null)
    ) {
      continue;
    }
    const deviceChain = getDeviceHierarchy(hass, entityEntry?.device_id);
    if (deviceChain.some((deviceEntry) => deviceEntry.disabled_by != null)) {
      continue;
    }
    if (entityEntry?.platform !== targetPlatform) {
      continue;
    }
    const attributes = stateObject.attributes || {};
    const features = Number(attributes.supported_features || 0);
    if ((features & MEDIA_FEATURE_GROUPING) === 0) {
      continue;
    }
    const rawVolume = typeof attributes.volume_level === "number" ? attributes.volume_level : null;
    const rawName = attributes.friendly_name || candidateId;
    peers.push({
      entityId: candidateId,
      friendlyName:
        stripMaSuffix && targetPlatform === "music_assistant"
          ? cleanSpeakerName(rawName) || rawName
          : rawName,
      supportsVolume: (features & MEDIA_FEATURE_VOLUME_SET) !== 0,
      supportsMute: (features & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
      volumePercent:
        rawVolume !== null ? Math.round(Math.max(0, Math.min(1, rawVolume)) * 100) : 50,
      isMuted: attributes.is_volume_muted === true,
      state: stateObject.state,
    });
  }
  return peers.sort((peerA, peerB) => peerA.friendlyName.localeCompare(peerB.friendlyName));
}

export function buildTrackFavoriteKey(title, artist = "") {
  const cleanTitle = String(title || "").trim().toLowerCase();
  if (!cleanTitle) {
    return "";
  }
  const cleanArtist = String(artist || "").trim().toLowerCase();
  return `${cleanTitle}|${cleanArtist}`;
}

export function registerFavoritedTrack(title, artist = "", uri = "") {
  const cleanTitle = String(title || "").trim();
  const cleanUri = String(uri || "").trim();
  if (FAVORITED_TRACK_KEYS.size > 1500) {
    FAVORITED_TRACK_KEYS.clear();
  }
  if (FAVORITED_TRACK_URIS.size > 1500) {
    FAVORITED_TRACK_URIS.clear();
  }
  if (cleanUri) {
    FAVORITED_TRACK_URIS.add(cleanUri);
  }
  if (!cleanTitle) {
    return;
  }
  const artistList = Array.isArray(artist)
    ? artist.map((entry) => (typeof entry === "string" ? entry : entry?.name || "")).filter(Boolean)
    : String(artist || "")
        .split(/\s*[,&]\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
  const fullArtist = Array.isArray(artist)
    ? artistList.join(", ")
    : String(artist || "").trim();
  const primaryKey = buildTrackFavoriteKey(cleanTitle, fullArtist);
  if (primaryKey) {
    FAVORITED_TRACK_KEYS.add(primaryKey);
  }
  for (const singleArtist of artistList) {
    const singleKey = buildTrackFavoriteKey(cleanTitle, singleArtist);
    if (singleKey) {
      FAVORITED_TRACK_KEYS.add(singleKey);
    }
  }
  // Store title-only key when no artist metadata was supplied.
  if (!fullArtist) {
    const titleOnly = buildTrackFavoriteKey(cleanTitle, "");
    if (titleOnly) {
      FAVORITED_TRACK_KEYS.add(titleOnly);
    }
  }
}

export function unregisterFavoritedTrack(title, artist = "", uri = "") {
  const cleanUri = String(uri || "").trim();
  if (cleanUri) {
    FAVORITED_TRACK_URIS.delete(cleanUri);
  }
  const key = buildTrackFavoriteKey(title, artist);
  if (key) {
    FAVORITED_TRACK_KEYS.delete(key);
  }
}

export function registerFavoritedTracksFromItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }
  let added = 0;
  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== "object") {
      continue;
    }
    const source =
      rawItem.media_item && typeof rawItem.media_item === "object" ? rawItem.media_item : rawItem;
    if (source.favorite !== true && rawItem.favorite !== true) {
      continue;
    }
    const mediaType = String(source.media_type || rawItem.media_type || "track").toLowerCase();
    if (mediaType && mediaType !== "track") {
      continue;
    }
    const title = String(source.name || rawItem.name || "").trim();
    const uri = String(source.uri || rawItem.uri || "").trim();
    const artists = Array.isArray(source.artists)
      ? source.artists
      : source.artist || rawItem.artist || "";
    const beforeSize = FAVORITED_TRACK_KEYS.size + FAVORITED_TRACK_URIS.size;
    registerFavoritedTrack(title, artists, uri);
    if (FAVORITED_TRACK_KEYS.size + FAVORITED_TRACK_URIS.size > beforeSize) {
      added += 1;
    }
  }
  return added;
}

export function isTrackLocallyFavorited(trackKey, uri = "") {
  const cleanUri = String(uri || "").trim();
  if (cleanUri && FAVORITED_TRACK_URIS.has(cleanUri)) {
    return true;
  }
  if (!trackKey) {
    return false;
  }
  if (FAVORITED_TRACK_KEYS.has(trackKey)) {
    return true;
  }
  const sepIdx = trackKey.indexOf("|");
  if (sepIdx > 0) {
    const titlePart = trackKey.slice(0, sepIdx);
    const artistPart = trackKey.slice(sepIdx + 1);
    if (artistPart) {
      const firstArtist = artistPart.split(/\s*[,&]\s*/)[0]?.trim();
      if (firstArtist && FAVORITED_TRACK_KEYS.has(`${titlePart}|${firstArtist}`)) {
        return true;
      }
      if (FAVORITED_TRACK_KEYS.has(`${titlePart}|`)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Background-syncs favorited tracks from Music Assistant (`music_assistant.get_library` with
 * `media_type: "track", favorite: true`) into the shared favorites lookup cache so Hero cards
 * and media popups accurately show favorite hearts for playing tracks without visiting Queue.
 */
export async function ensureFavoriteTracksSynced(
  hass,
  { configEntryId = null, force = false, onUpdate = null } = {}
) {
  if (!hass?.callWS || !hass?.services?.music_assistant?.get_library) {
    return false;
  }
  const resolvedEntryId =
    configEntryId || (await resolveMusicAssistantConfigEntryId(hass));
  if (!resolvedEntryId) {
    return false;
  }
  const nowMs = Date.now();
  if (
    !force &&
    favoriteSyncEntryId === resolvedEntryId &&
    favoriteSyncTimestampMs > 0 &&
    nowMs - favoriteSyncTimestampMs < FAVORITES_SYNC_TTL_MS
  ) {
    return true;
  }
  if (favoriteSyncPromise) {
    const ok = await favoriteSyncPromise;
    if (ok && typeof onUpdate === "function") {
      onUpdate();
    }
    return ok;
  }

  favoriteSyncPromise = (async () => {
    try {
      const fields = hass.services.music_assistant.get_library?.fields || {};
      const params = {
        config_entry_id: resolvedEntryId,
        media_type: "track",
        limit: 250,
      };
      if ("favorite" in fields || !("favorites_only" in fields)) {
        params.favorite = true;
      } else {
        params.favorites_only = true;
      }
      const response = await callServiceViaWs(
        hass,
        "music_assistant",
        "get_library",
        params,
        null,
        true
      );
      const items = Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response)
          ? response
          : [];
      const addedCount = registerFavoritedTracksFromItems(items);
      favoriteSyncEntryId = resolvedEntryId;
      favoriteSyncTimestampMs = Date.now();
      if (addedCount > 0 && typeof onUpdate === "function") {
        onUpdate();
      }
      return true;
    } catch {
      return false;
    } finally {
      favoriteSyncPromise = null;
    }
  })();

  return favoriteSyncPromise;
}

/**
 * Splits a `media_player/browse_media` playlist track title (`"Artist - Track"`) into
 * `{ title, artist }` while preserving titles that contain no artist prefix.
 */
export function parsePlaylistTrackTitle(rawTitle) {
  const clean = String(rawTitle || "").trim();
  if (!clean) {
    return { title: "", artist: "" };
  }
  const sepIdx = clean.indexOf(" - ");
  if (sepIdx > 0 && sepIdx < clean.length - 3) {
    const artist = clean.slice(0, sepIdx).trim();
    const title = clean.slice(sepIdx + 3).trim();
    if (artist && title) {
      return { title, artist };
    }
  }
  return { title: clean, artist: "" };
}

/**
 * Discovers Music Assistant queue behavior switches (`autoplay` and `crossfade`) attached
 * to the active speaker's device.
 */
export function findSpeakerQueueControlSwitches(hass, mediaPlayerEntityId, fallbackEntityId = null) {
  const result = { autoplay: null, crossfade: null };
  if (!hass?.entities || !hass?.states) {
    return result;
  }
  const targetDeviceIds = new Set();
  for (const candidateId of [mediaPlayerEntityId, fallbackEntityId]) {
    const deviceId = candidateId ? hass.entities[candidateId]?.device_id : null;
    if (deviceId) {
      targetDeviceIds.add(deviceId);
    }
  }
  if (targetDeviceIds.size === 0) {
    return result;
  }
  for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
    if (!entityId.startsWith("switch.") || !entityEntry || entityEntry.disabled_by != null) {
      continue;
    }
    if (!entityEntry.device_id || !targetDeviceIds.has(entityEntry.device_id)) {
      continue;
    }
    if (entityEntry.platform !== "music_assistant") {
      continue;
    }
    const stateObj = hass.states[entityId];
    if (!stateObj || stateObj.state === "unavailable") {
      continue;
    }
    const lowerKey = `${entityId} ${entityEntry.translation_key || ""}`.toLowerCase();
    if (!result.autoplay && lowerKey.includes("autoplay") && !lowerKey.includes("tv_autoplay")) {
      result.autoplay = entityId;
    } else if (!result.crossfade && lowerKey.includes("crossfade")) {
      result.crossfade = entityId;
    }
  }
  return result;
}

/**
 * Toggles a Music Assistant queue switch (`autoplay` or `crossfade`) safely.
 * Music Assistant rejects turning on `autoplay` while `repeat` is active (`all` / `one`),
 * so when enabling `autoplay` we automatically set `media_player.repeat_set` to `off` first.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {Object} options - Toggle options.
 * @param {string} options.switchEntityId - Switch entity ID (`switch.*`).
 * @param {string} [options.kind=""] - Switch kind (`"autoplay"` | `"crossfade"`).
 * @param {string|null} [options.playerEntityId=null] - Target player/leader entity ID.
 * @param {string|null} [options.fallbackPlayerEntityId=null] - Secondary player entity ID.
 * @returns {Promise<{ ok: boolean, nextOn: boolean, disabledRepeat: boolean, error?: Error }>}
 */
export async function toggleSpeakerQueueSwitch(
  hass,
  { switchEntityId, kind = "", playerEntityId = null, fallbackPlayerEntityId = null } = {}
) {
  if (!hass?.callService || !switchEntityId) {
    return { ok: false, nextOn: false, disabledRepeat: false };
  }
  const currentOn = hass.states?.[switchEntityId]?.state === "on";
  const nextOn = !currentOn;
  let disabledRepeat = false;

  const repeatCandidateIds = Array.from(
    new Set([playerEntityId, fallbackPlayerEntityId].filter(Boolean))
  );
  const disableActiveRepeat = async () => {
    let changed = false;
    for (const targetId of repeatCandidateIds) {
      const repeatMode = String(hass.states?.[targetId]?.attributes?.repeat || "off").toLowerCase();
      if (repeatMode === "all" || repeatMode === "one") {
        await hass.callService("media_player", "repeat_set", {
          entity_id: targetId,
          repeat: "off",
        });
        changed = true;
      }
    }
    return changed;
  };

  try {
    if (nextOn && kind === "autoplay") {
      disabledRepeat = await disableActiveRepeat();
    }
    await hass.callService("switch", nextOn ? "turn_on" : "turn_off", {
      entity_id: switchEntityId,
    });
    return { ok: true, nextOn, disabledRepeat };
  } catch (err) {
    const message = String(err?.message || err || "").toLowerCase();
    if (nextOn && kind === "autoplay" && message.includes("repeat") && repeatCandidateIds.length > 0) {
      try {
        for (const targetId of repeatCandidateIds) {
          await hass.callService("media_player", "repeat_set", {
            entity_id: targetId,
            repeat: "off",
          });
        }
        disabledRepeat = true;
        await hass.callService("switch", "turn_on", {
          entity_id: switchEntityId,
        });
        return { ok: true, nextOn: true, disabledRepeat };
      } catch (retryErr) {
        return { ok: false, nextOn: currentOn, disabledRepeat, error: retryErr };
      }
    }
    return { ok: false, nextOn: currentOn, disabledRepeat, error: err };
  }
}

/**
 * Checks whether the running Home Assistant Music Assistant integration exposes a
 * favorite mutation service (such as `remove_favorite` / `set_favorite`).
 */
export function findRemoveFavoriteService(hass) {
  const maServices = hass?.services?.music_assistant;
  if (!maServices || typeof maServices !== "object") {
    return null;
  }
  for (const candidate of ["remove_favorite", "set_favorite", "toggle_favorite", "remove_from_favorites"]) {
    if (maServices[candidate]) {
      return { service: candidate, def: maServices[candidate] };
    }
  }
  return null;
}

export function findFavoriteCurrentSongButton(hass, mediaPlayerEntityId, fallbackEntityId = null) {
  if (!hass?.entities || !hass?.states) {
    return null;
  }
  const targetDeviceIds = new Set();
  for (const candidatePlayerId of [mediaPlayerEntityId, fallbackEntityId]) {
    if (!candidatePlayerId) {
      continue;
    }
    const playerEntry = hass.entities[candidatePlayerId];
    if (playerEntry?.device_id) {
      targetDeviceIds.add(playerEntry.device_id);
    }
  }
  if (targetDeviceIds.size === 0) {
    return null;
  }

  let fallbackButtonId = null;
  for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
    if (!entityId.startsWith("button.") || !entityEntry) {
      continue;
    }
    if (entityEntry.disabled_by != null) {
      continue;
    }
    if (!entityEntry.device_id || !targetDeviceIds.has(entityEntry.device_id)) {
      continue;
    }
    const stateObj = hass.states[entityId];
    if (!stateObj || stateObj.state === "unavailable") {
      continue;
    }
    const translationKey = String(entityEntry.translation_key || "").toLowerCase();
    const lowerId = entityId.toLowerCase();
    const isFavoriteButton =
      translationKey.includes("favorite") || lowerId.includes("favorite");
    if (!isFavoriteButton) {
      continue;
    }
    if (entityEntry.platform === "music_assistant") {
      return entityId;
    }
    if (!fallbackButtonId) {
      fallbackButtonId = entityId;
    }
  }
  return fallbackButtonId;
}

export async function pressFavoriteCurrentSong(hass, buttonEntityId, trackKey = "") {
  if (!hass || !buttonEntityId) {
    return false;
  }
  try {
    await callServiceViaWs(hass, "button", "press", {}, { entity_id: buttonEntityId }, false);
    if (trackKey) {
      if (FAVORITED_TRACK_KEYS.size > 150) {
        FAVORITED_TRACK_KEYS.clear();
      }
      FAVORITED_TRACK_KEYS.add(trackKey);
    }
    return true;
  } catch {
    return false;
  }
}

function readLastPlayedMap() {
  try {
    const raw = window.localStorage.getItem(LAST_PLAYED_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeLastPlayedMap(mapObject) {
  try {
    const entries = Object.entries(mapObject || {}).filter(
      ([, record]) => record && typeof record.uri === "string" && record.uri.trim()
    );
    entries.sort((entryA, entryB) => Number(entryB[1].updatedAt || 0) - Number(entryA[1].updatedAt || 0));
    const bounded = {};
    for (const [key, record] of entries.slice(0, MAX_STORED_SPEAKERS + 1)) {
      bounded[key] = record;
    }
    window.localStorage.setItem(LAST_PLAYED_STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // Ignore storage write errors.
  }
}

export function extractPlayableQueueItem(rawItem) {
  if (!rawItem || typeof rawItem !== "object") {
    return null;
  }
  const mediaItem = rawItem.media_item && typeof rawItem.media_item === "object" ? rawItem.media_item : rawItem;
  const uri = String(mediaItem.uri || rawItem.uri || "").trim();
  if (!uri) {
    return null;
  }
  const mediaType = String(mediaItem.media_type || rawItem.media_type || "track").toLowerCase();
  const title = String(mediaItem.name || rawItem.name || "").trim();
  return { uri, mediaType, title };
}

export function recordLastPlayedMusic(entityId, item) {
  const uri = String(item?.uri || "").trim();
  if (!uri) {
    return;
  }
  const mediaType = String(item?.mediaType || item?.media_type || "track").toLowerCase();
  const title = String(item?.title || item?.name || "").trim();
  const record = {
    uri,
    mediaType,
    title,
    updatedAt: Date.now(),
  };
  const map = readLastPlayedMap();
  if (entityId) {
    map[entityId] = record;
  }
  map.__global = record;
  writeLastPlayedMap(map);
}

export function getStoredLastPlayed(entityId) {
  const map = readLastPlayedMap();
  const record = entityId ? map[entityId] : null;
  return record && typeof record.uri === "string" && record.uri.trim() ? record : null;
}

export function getGlobalLastPlayed() {
  const map = readLastPlayedMap();
  const record = map.__global || null;
  return record && typeof record.uri === "string" && record.uri.trim() ? record : null;
}

async function callServiceViaWs(hass, domain, service, serviceData = {}, target = null, returnResponse = false) {
  if (!hass?.callWS) {
    throw new Error("Home Assistant WebSocket unavailable");
  }
  const payload = {
    type: "call_service",
    domain,
    service,
    service_data: serviceData,
  };
  if (target) {
    payload.target = target;
  }
  if (returnResponse) {
    payload.return_response = true;
  }
  const result = await hass.callWS(payload);
  return returnResponse ? result?.response ?? result : result;
}

let cachedMaConfigEntryId = null;
let cachedMaConfigEntryPromise = null;

export async function resolveMusicAssistantConfigEntryId(hass, preferredEntityId = null) {
  const entities = hass?.entities || {};
  const devices = hass?.devices || {};

  const inspectEntity = (candidateId) => {
    const entityEntry = candidateId ? entities[candidateId] : null;
    if (!entityEntry) {
      return null;
    }
    if (entityEntry.config_entry_id) {
      return entityEntry.config_entry_id;
    }
    const deviceEntry = entityEntry.device_id ? devices[entityEntry.device_id] : null;
    return (
      deviceEntry?.primary_config_entry ||
      (Array.isArray(deviceEntry?.config_entries) ? deviceEntry.config_entries[0] : null) ||
      null
    );
  };

  const direct = inspectEntity(preferredEntityId);
  if (direct) {
    cachedMaConfigEntryId = direct;
    return direct;
  }

  for (const [candidateId, entityEntry] of Object.entries(entities)) {
    if (entityEntry?.platform !== "music_assistant") {
      continue;
    }
    const resolved = inspectEntity(candidateId);
    if (resolved) {
      cachedMaConfigEntryId = resolved;
      return resolved;
    }
  }

  if (cachedMaConfigEntryId) {
    return cachedMaConfigEntryId;
  }

  if (hass?.callWS) {
    if (cachedMaConfigEntryPromise) {
      return cachedMaConfigEntryPromise;
    }
    cachedMaConfigEntryPromise = hass
      .callWS({
        type: "config_entries/get",
        domain: "music_assistant",
      })
      .then((entries) => {
        const entryId =
          Array.isArray(entries) && entries.length > 0 && entries[0]?.entry_id
            ? entries[0].entry_id
            : null;
        if (entryId) {
          cachedMaConfigEntryId = entryId;
        }
        return entryId;
      })
      .catch(() => null)
      .finally(() => {
        cachedMaConfigEntryPromise = null;
      });
    return cachedMaConfigEntryPromise;
  }
  return null;
}

export async function fetchLastPlayedFromLibrary(hass, preferredEntityId = null, explicitConfigEntryId = null) {
  if (!hass?.callWS || !hass?.services?.music_assistant?.get_library) {
    return null;
  }
  const configEntryId =
    explicitConfigEntryId || (await resolveMusicAssistantConfigEntryId(hass, preferredEntityId));
  if (!configEntryId) {
    return null;
  }

  const getLibraryFields = hass.services.music_assistant.get_library?.fields || {};
  const supportsOrderBy = Boolean(getLibraryFields.order_by);
  const supportsUsername = Boolean(getLibraryFields.username);
  const haUserName = supportsUsername ? String(hass.user?.name || "").trim() : "";
  const mediaTypes = ["playlist", "album", "radio", "track"];

  const queries = mediaTypes.map(async (mediaType) => {
    const params = {
      config_entry_id: configEntryId,
      media_type: mediaType,
      limit: 1,
    };
    if (supportsOrderBy) {
      params.order_by = "last_played_desc";
    }
    if (haUserName) {
      params.username = haUserName;
    }
    let response;
    try {
      response = await callServiceViaWs(hass, "music_assistant", "get_library", params, null, true);
    } catch (firstError) {
      if (params.username) {
        const fallbackParams = { ...params };
        delete fallbackParams.username;
        response = await callServiceViaWs(
          hass,
          "music_assistant",
          "get_library",
          fallbackParams,
          null,
          true
        );
      } else {
        throw firstError;
      }
    }
    const items = Array.isArray(response?.items)
      ? response.items
      : Array.isArray(response)
        ? response
        : [];
    const first = items[0];
    if (!first || typeof first !== "object") {
      return null;
    }
    const uri = String(first.uri || "").trim();
    if (!uri) {
      return null;
    }
    const timestamp = Number(
      first.last_played || first.timestamp_modified || first.timestamp_added || 0
    );
    return {
      uri,
      mediaType: String(first.media_type || mediaType).toLowerCase(),
      title: String(first.name || "").trim(),
      timestamp: Number.isFinite(timestamp) ? timestamp : 0,
    };
  });

  const settled = await Promise.allSettled(queries);
  const candidates = settled
    .filter((entry) => entry.status === "fulfilled" && entry.value)
    .map((entry) => entry.value);

  if (candidates.length === 0) {
    return null;
  }
  candidates.sort((itemA, itemB) => itemB.timestamp - itemA.timestamp);
  return candidates[0];
}

export async function playQueueTrack(hass, entityId, rawQueueItem) {
  const playable = extractPlayableQueueItem(rawQueueItem);
  const queueItemId = String(rawQueueItem?.queue_item_id || "").trim();
  if (!hass || !entityId || (!playable && !queueItemId)) {
    return { ok: false, title: "" };
  }
  try {
    if (queueItemId && hass.services?.music_assistant?.play_queue_item) {
      await callServiceViaWs(
        hass,
        "music_assistant",
        "play_queue_item",
        { queue_item_id: queueItemId },
        { entity_id: entityId },
        false
      );
      if (playable) {
        recordLastPlayedMusic(entityId, playable);
      }
      return { ok: true, title: playable?.title || "" };
    }
    if (!playable) {
      return { ok: false, title: "" };
    }
    await callServiceViaWs(
      hass,
      "music_assistant",
      "play_media",
      {
        media_id: playable.uri,
        media_type: playable.mediaType,
        enqueue: "play",
      },
      { entity_id: entityId },
      false
    );
    recordLastPlayedMusic(entityId, playable);
    return { ok: true, title: playable.title };
  } catch {
    return { ok: false, title: playable?.title || "" };
  }
}

export async function removeQueueItem(hass, entityId, queueItemId) {
  const cleanId = String(queueItemId || "").trim();
  if (!hass || !entityId || !cleanId || !hass.services?.music_assistant?.remove_queue_item) {
    return false;
  }
  try {
    await callServiceViaWs(
      hass,
      "music_assistant",
      "remove_queue_item",
      { queue_item_id: cleanId },
      { entity_id: entityId },
      false
    );
    return true;
  } catch {
    return false;
  }
}

export async function moveQueueItem(hass, entityId, queueItemId, { shift = null, playNext = false } = {}) {
  const cleanId = String(queueItemId || "").trim();
  if (!hass || !entityId || !cleanId || !hass.services?.music_assistant?.move_queue_item) {
    return false;
  }
  const data = { queue_item_id: cleanId };
  if (playNext) {
    data.play_next = true;
  } else if (Number.isFinite(Number(shift)) && Number(shift) !== 0) {
    data.shift = Number(shift);
  } else {
    return false;
  }
  try {
    await callServiceViaWs(
      hass,
      "music_assistant",
      "move_queue_item",
      data,
      { entity_id: entityId },
      false
    );
    return true;
  } catch {
    return false;
  }
}

export function isSpeakerSleepTimerActive(entityId) {
  return Boolean(entityId && SLEEP_TIMER_ACTIVE_SPEAKERS.has(String(entityId)));
}

export function buildSleepTimerMenuItems(hass, language = "en") {
  const isDa = String(language || "en").toLowerCase().startsWith("da");
  const items = [15, 30, 45, 60].map((minutes) => ({
    value: `min:${minutes}`,
    label: `${minutes} min`,
    icon: "mdi:timer-outline",
  }));
  items.push({
    value: "end_of_item",
    label: isDa ? "Slut på nummer" : "End of track",
    icon: "mdi:skip-next-circle-outline",
  });
  if (hass?.services?.music_assistant?.clear_sleep_timer) {
    items.push({
      value: "clear",
      label: isDa ? "Annullér søvntimer" : "Cancel sleep timer",
      icon: "mdi:timer-off-outline",
    });
  }
  return items;
}

export async function setSpeakerSleepTimer(hass, entityId, { mode = "duration", minutes = 30 } = {}) {
  if (!hass || !entityId || !hass.services?.music_assistant?.set_sleep_timer) {
    return false;
  }
  const data = { mode };
  if (mode === "duration") {
    const safeMinutes = Math.max(1, Math.round(Number(minutes) || 30));
    data.duration = { minutes: safeMinutes };
  }
  try {
    await callServiceViaWs(
      hass,
      "music_assistant",
      "set_sleep_timer",
      data,
      { entity_id: entityId },
      false
    );
    SLEEP_TIMER_ACTIVE_SPEAKERS.add(String(entityId));
    return true;
  } catch {
    return false;
  }
}

export async function clearSpeakerSleepTimer(hass, entityId) {
  if (!hass || !entityId || !hass.services?.music_assistant?.clear_sleep_timer) {
    return false;
  }
  try {
    await callServiceViaWs(
      hass,
      "music_assistant",
      "clear_sleep_timer",
      {},
      { entity_id: entityId },
      false
    );
    SLEEP_TIMER_ACTIVE_SPEAKERS.delete(String(entityId));
    return true;
  } catch {
    return false;
  }
}

export async function smartPlayOrPauseSpeaker(
  hass,
  entityId,
  {
    isPlaying = false,
    supportsPause = true,
    supportsStop = false,
    isMusicAssistant = false,
    configEntryId = null,
    queueData = null,
  } = {}
) {
  if (!hass || !entityId) {
    return { action: "error" };
  }

  if (isPlaying) {
    const pauseService = supportsPause ? "media_pause" : supportsStop ? "media_stop" : "media_play_pause";
    try {
      await callServiceViaWs(hass, "media_player", pauseService, {}, { entity_id: entityId }, false);
      return { action: "paused" };
    } catch {
      return { action: "error" };
    }
  }

  // Try native resume silently via WS so an empty queue never triggers a red HA error toast.
  try {
    await callServiceViaWs(hass, "media_player", "media_play", {}, { entity_id: entityId }, false);
    return { action: "resumed" };
  } catch {
    if (!isMusicAssistant) {
      return { action: "empty" };
    }
  }

  // Fallback for idle Music Assistant speakers with an empty queue:
  // 1) Any track present in queueData, 2) speaker's last played, 3) MA library last_played_desc, 4) global last played.
  const queueCandidates = [
    queueData?.current_item,
    queueData?.next_item,
    Array.isArray(queueData?.queue_items) ? queueData.queue_items[0] : null,
  ];
  const fallbackCandidates = [];
  for (const rawCandidate of queueCandidates) {
    const parsed = extractPlayableQueueItem(rawCandidate);
    if (parsed) {
      fallbackCandidates.push({ ...parsed, enqueue: "play" });
    }
  }

  const speakerStored = getStoredLastPlayed(entityId);
  if (speakerStored) {
    fallbackCandidates.push({ ...speakerStored, enqueue: "replace" });
  }

  const libraryLastPlayed = await fetchLastPlayedFromLibrary(hass, entityId, configEntryId);
  if (libraryLastPlayed) {
    fallbackCandidates.push({ ...libraryLastPlayed, enqueue: "replace" });
  }

  const globalStored = getGlobalLastPlayed();
  if (globalStored) {
    fallbackCandidates.push({ ...globalStored, enqueue: "replace" });
  }

  const triedUris = new Set();
  for (const candidate of fallbackCandidates) {
    if (!candidate?.uri || triedUris.has(candidate.uri)) {
      continue;
    }
    triedUris.add(candidate.uri);
    try {
      await callServiceViaWs(
        hass,
        "music_assistant",
        "play_media",
        {
          media_id: candidate.uri,
          media_type: candidate.mediaType || "track",
          enqueue: candidate.enqueue || "replace",
        },
        { entity_id: entityId },
        false
      );
      recordLastPlayedMusic(entityId, candidate);
      return { action: "started_fallback", title: candidate.title || "" };
    } catch {
      // Try next fallback candidate.
    }
  }

  return { action: "empty" };
}

/**
 * Extracts a validated artwork image URL from a Music Assistant queue or library item.
 */
export function extractQueueItemImage(item) {
  if (!item || typeof item !== "object") {
    return "";
  }
  const albumImage = item.media_item?.album?.image;
  const candidates = [
    typeof item.image === "string" ? item.image : item.image?.path,
    item.image_url,
    item.media_item?.image &&
      (typeof item.media_item.image === "string"
        ? item.media_item.image
        : item.media_item.image?.path),
    item.media_item?.image_url,
    item.media_item?.metadata?.images?.[0]?.path,
    item.media_item?.metadata?.images?.[0]?.url,
    typeof albumImage === "string" ? albumImage : albumImage?.path,
    item.media_item?.album?.image_url,
    item.media_item?.album?.metadata?.images?.[0]?.path,
    item.media_item?.album?.metadata?.images?.[0]?.url,
    item.metadata?.images?.[0]?.path,
    item.metadata?.images?.[0]?.url,
  ];
  for (const url of candidates) {
    if (typeof url === "string" && url.trim() && !isArtworkUrlFailed(url.trim())) {
      return url.trim();
    }
  }
  return "";
}

/**
 * Extracts the human-readable track title from a Music Assistant queue item.
 */
export function extractQueueItemTitle(rawItem) {
  if (!rawItem || typeof rawItem !== "object") {
    return "";
  }
  return String(rawItem.media_item?.name || rawItem.name || "").trim();
}

/**
 * Extracts a concise `Artist · Album` subtitle from a Music Assistant queue or library item.
 */
export function extractQueueItemSubtitle(item) {
  if (!item || typeof item !== "object") {
    return "";
  }
  const source = item.media_item && typeof item.media_item === "object" ? item.media_item : item;
  const artistNames = Array.isArray(source.artists)
    ? source.artists.map((artist) => artist?.name).filter(Boolean)
    : source.artist
      ? [typeof source.artist === "string" ? source.artist : source.artist?.name].filter(Boolean)
      : [];
  const albumName =
    typeof source.album === "string" ? source.album : source.album?.name || "";
  return [artistNames.join(", "), albumName].filter(Boolean).join(" · ");
}

/**
 * Verifies whether a fetched Music Assistant queue matches the speaker's live playback state
 * and current media title (preventing stale queues from showing over external sources).
 */
export function doesQueueMatchPlayback(queueData, { isPlaying = false, mediaTitle = "" } = {}) {
  if (!queueData || typeof queueData !== "object") {
    return false;
  }
  if (queueData.active === false) {
    return false;
  }
  const queueState = String(queueData.state || "").toLowerCase();
  if (isPlaying && queueState && ["idle", "off", "standby"].includes(queueState)) {
    return false;
  }
  const liveTitle = normalizeComparableText(mediaTitle);
  if (liveTitle) {
    const queueTitle = normalizeComparableText(extractQueueItemTitle(queueData.current_item));
    if (!queueTitle) {
      return false;
    }
    if (
      queueTitle !== liveTitle &&
      !queueTitle.includes(liveTitle) &&
      !liveTitle.includes(queueTitle)
    ) {
      return false;
    }
  }
  return true;
}
