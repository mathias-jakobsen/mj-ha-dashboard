/**
 * Shared runtime media-activity, pause-grace, and TV-audio passthrough tracking.
 *
 * Used by both MJ Navbar card (floating mini player) and MJ Quick Launcher card
 * (Home "Media" tile) so active playback, 3-minute pause grace windows, speaker group
 * deduplication, and Sonos/soundbar TV-audio passthrough suppression stay 100% synchronized.
 */

export const PAUSED_GRACE_MS = 3 * 60 * 1000;
const PAUSED_RECORD_TTL_MS = 24 * 60 * 60 * 1000;
const TV_PASSTHROUGH_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const PAUSED_MEDIA_STORAGE_KEY = "mj_navbar_paused_media_v1";
const TV_PASSTHROUGH_STORAGE_KEY = "mj_navbar_tv_passthrough_v1";

const TV_PASSTHROUGH_EXACT_RE =
  /^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i;
const TV_PASSTHROUGH_KEYWORD_RE = /\b(tv|e?arc|optical|hdmi|line[- ]?in)\b/i;

const RECENTLY_PLAYING_SNAPSHOTS = new Map();

function loadStoredPausedMediaMap() {
  const map = new Map();
  try {
    const raw = window.localStorage?.getItem(PAUSED_MEDIA_STORAGE_KEY);
    if (!raw) {
      return map;
    }
    const parsed = JSON.parse(raw);
    const nowMs = Date.now();
    if (parsed && typeof parsed === "object") {
      for (const [entityId, record] of Object.entries(parsed)) {
        const pausedSinceMs = Number(record?.pausedSinceMs || 0);
        if (
          Number.isFinite(pausedSinceMs) &&
          pausedSinceMs > 0 &&
          nowMs - pausedSinceMs <= PAUSED_RECORD_TTL_MS
        ) {
          map.set(entityId, {
            pausedSinceMs,
            mediaKey: String(record?.mediaKey || ""),
          });
        }
      }
    }
  } catch {
    // Ignore storage read or parse errors.
  }
  return map;
}

function saveStoredPausedMediaMap(map) {
  try {
    const nowMs = Date.now();
    const payload = {};
    for (const [entityId, record] of map.entries()) {
      if (record && nowMs - record.pausedSinceMs <= PAUSED_RECORD_TTL_MS) {
        payload[entityId] = {
          pausedSinceMs: record.pausedSinceMs,
          mediaKey: record.mediaKey || "",
        };
      }
    }
    window.localStorage?.setItem(PAUSED_MEDIA_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function loadStoredTvPassthroughMap() {
  const map = new Map();
  try {
    const raw = window.localStorage?.getItem(TV_PASSTHROUGH_STORAGE_KEY);
    if (!raw) {
      return map;
    }
    const parsed = JSON.parse(raw);
    const nowMs = Date.now();
    if (parsed && typeof parsed === "object") {
      for (const [entityId, seenAt] of Object.entries(parsed)) {
        const seenAtMs = Number(seenAt || 0);
        if (
          Number.isFinite(seenAtMs) &&
          seenAtMs > 0 &&
          nowMs - seenAtMs <= TV_PASSTHROUGH_COOLDOWN_MS
        ) {
          map.set(entityId, seenAtMs);
        }
      }
    }
  } catch {
    // Ignore storage read or parse errors.
  }
  return map;
}

function saveStoredTvPassthroughMap(map) {
  try {
    const nowMs = Date.now();
    const payload = {};
    for (const [entityId, seenAtMs] of map.entries()) {
      if (nowMs - seenAtMs <= TV_PASSTHROUGH_COOLDOWN_MS) {
        payload[entityId] = seenAtMs;
      }
    }
    window.localStorage?.setItem(TV_PASSTHROUGH_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

const RECENTLY_PAUSED_MAP = loadStoredPausedMediaMap();
const TV_PASSTHROUGH_SEEN_MAP = loadStoredTvPassthroughMap();

export function isTvAudioPassthrough(player) {
  if (!player || player.isTv) {
    return false;
  }
  const sourceText = String(player.source || "").trim();
  const titleText = String(player.mediaTitle || "").trim();
  const appText = String(player.appName || "").trim();
  if (
    (sourceText && TV_PASSTHROUGH_EXACT_RE.test(sourceText)) ||
    (titleText && TV_PASSTHROUGH_EXACT_RE.test(titleText)) ||
    (appText && TV_PASSTHROUGH_EXACT_RE.test(appText))
  ) {
    return true;
  }
  if (!player.mediaArtist && !(player.mediaDuration > 0)) {
    const combinedText = `${sourceText} ${titleText}`.trim();
    if (combinedText && TV_PASSTHROUGH_KEYWORD_RE.test(combinedText)) {
      return true;
    }
  }
  return false;
}

export function getPlayingSnapshot(entityId) {
  return RECENTLY_PLAYING_SNAPSHOTS.get(entityId) || null;
}

export function setPlayingSnapshot(entityId, snapshot) {
  RECENTLY_PLAYING_SNAPSHOTS.set(entityId, snapshot);
}

export function deletePlayingSnapshot(entityId) {
  RECENTLY_PLAYING_SNAPSHOTS.delete(entityId);
}

export function setPausedMediaRecord(entityId, pausedSinceMs, mediaKey = "") {
  const existing = RECENTLY_PAUSED_MAP.get(entityId);
  if (existing && existing.pausedSinceMs === pausedSinceMs && existing.mediaKey === mediaKey) {
    return;
  }
  RECENTLY_PAUSED_MAP.set(entityId, { pausedSinceMs, mediaKey });
  saveStoredPausedMediaMap(RECENTLY_PAUSED_MAP);
}

export function deletePausedMediaRecord(entityId) {
  if (!RECENTLY_PAUSED_MAP.has(entityId)) {
    return;
  }
  RECENTLY_PAUSED_MAP.delete(entityId);
  saveStoredPausedMediaMap(RECENTLY_PAUSED_MAP);
}

/**
 * Immediately clears both the in-memory playing snapshot and persisted pause-grace
 * record for a player (used after queue transfer or speaker unjoin so the departed
 * speaker does not ghost-appear as paused).
 */
export function clearPlayerActivityHistory(entityId) {
  if (!entityId) {
    return;
  }
  deletePlayingSnapshot(entityId);
  deletePausedMediaRecord(entityId);
}

/**
 * Suppresses idle/paused players whose media title exists only because of a cached
 * playing snapshot when another non-hidden player is actively playing or buffering
 * that exact same title (for example after a Music Assistant queue transfer).
 */
export function suppressTransferredIdlePlayers(rawPlayers, hiddenSet) {
  if (!Array.isArray(rawPlayers) || rawPlayers.length < 2) {
    return;
  }
  const activeEntitiesByTitle = new Map();
  for (const player of rawPlayers) {
    if (!player || hiddenSet?.has(player.entityId)) {
      continue;
    }
    if (!(player.isPlaying || player.isBuffering)) {
      continue;
    }
    const normalizedTitle = String(player.mediaTitle || "").trim().toLowerCase();
    if (!normalizedTitle) {
      continue;
    }
    if (!activeEntitiesByTitle.has(normalizedTitle)) {
      activeEntitiesByTitle.set(normalizedTitle, new Set());
    }
    activeEntitiesByTitle.get(normalizedTitle).add(player.entityId);
  }
  if (activeEntitiesByTitle.size === 0) {
    return;
  }
  for (const player of rawPlayers) {
    if (!player || hiddenSet?.has(player.entityId)) {
      continue;
    }
    if (player.isPlaying || player.isBuffering || player.isTvOn) {
      continue;
    }
    if (!player.isIdleState && !player.isPaused) {
      continue;
    }
    if (player.hasOwnMediaTitle) {
      continue;
    }
    const normalizedTitle = String(player.mediaTitle || "").trim().toLowerCase();
    if (!normalizedTitle) {
      continue;
    }
    const matchingActiveIds = activeEntitiesByTitle.get(normalizedTitle);
    if (!matchingActiveIds) {
      continue;
    }
    let hasOtherActivePlayer = false;
    for (const activeEntityId of matchingActiveIds) {
      if (activeEntityId !== player.entityId) {
        hasOtherActivePlayer = true;
        break;
      }
    }
    if (hasOtherActivePlayer) {
      clearPlayerActivityHistory(player.entityId);
      hiddenSet?.add(player.entityId);
    }
  }
}

export function markTvPassthroughSeen(entityId, nowMs = Date.now()) {
  const previousSeenAt = TV_PASSTHROUGH_SEEN_MAP.get(entityId) || 0;
  TV_PASSTHROUGH_SEEN_MAP.set(entityId, nowMs);
  if (!previousSeenAt || nowMs - previousSeenAt >= 60000) {
    saveStoredTvPassthroughMap(TV_PASSTHROUGH_SEEN_MAP);
  }
}

export function clearTvPassthroughSeen(entityId) {
  if (!TV_PASSTHROUGH_SEEN_MAP.has(entityId)) {
    return;
  }
  TV_PASSTHROUGH_SEEN_MAP.delete(entityId);
  saveStoredTvPassthroughMap(TV_PASSTHROUGH_SEEN_MAP);
}

export function isRecentlySeenTvPassthrough(entityId, nowMs = Date.now()) {
  const seenAtMs = TV_PASSTHROUGH_SEEN_MAP.get(entityId) || 0;
  if (!seenAtMs) {
    return false;
  }
  if (nowMs - seenAtMs > TV_PASSTHROUGH_COOLDOWN_MS) {
    clearTvPassthroughSeen(entityId);
    return false;
  }
  return true;
}

/**
 * Evaluates whether a paused or idle media_player should still be surfaced within the
 * 3-minute pause grace window, while suppressing phantom TV-audio passthrough exits
 * and stale paused states whose last_changed was bumped on reconnect.
 */
export function evaluatePausedOrIdlePlayer({
  entityId,
  stateObject,
  isTv,
  isIdleState,
  isTvPassthrough,
  mediaTitle,
  mediaArtist,
  mediaDuration,
  nowMs = Date.now(),
}) {
  const cachedSnapshot = getPlayingSnapshot(entityId);
  const attributes = stateObject?.attributes || {};

  // Suppress soundbars exiting TV-audio passthrough into idle/paused without ever playing real non-TV media.
  if (!isTv && !cachedSnapshot && (isTvPassthrough || isRecentlySeenTvPassthrough(entityId, nowMs))) {
    return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
  }

  const existingPauseRecord = RECENTLY_PAUSED_MAP.get(entityId) || null;
  const hasUnexpiredPauseRecord = Boolean(
    existingPauseRecord && nowMs - existingPauseRecord.pausedSinceMs <= PAUSED_GRACE_MS
  );
  // Never surface idle players unless they were actively observed playing/buffering in this session
  // or have an unexpired pause countdown from a recent playback session.
  if (isIdleState && !cachedSnapshot && !hasUnexpiredPauseRecord) {
    return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
  }
  if (!mediaTitle && !cachedSnapshot) {
    return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
  }

  const parsedLastChanged = stateObject?.last_changed ? Date.parse(stateObject.last_changed) : 0;
  const validLastChangedMs =
    Number.isFinite(parsedLastChanged) && parsedLastChanged > 0 ? parsedLastChanged : 0;
  // Keep mediaKey independent of volatile `media_position_updated_at`, which Sonos and Music
  // Assistant refresh on poll/reconnect without changing the track or position.
  const roundedPosition = Math.round(Number(attributes.media_position || 0));
  const mediaKey = `${mediaTitle}|${mediaArtist}|${roundedPosition}`;
  const isMatchingPauseRecord = Boolean(
    existingPauseRecord && (!existingPauseRecord.mediaKey || existingPauseRecord.mediaKey === mediaKey)
  );
  let pausedSinceMs = isMatchingPauseRecord ? existingPauseRecord.pausedSinceMs : 0;

  // On cold start (no active playback observed in this session), never allow a persisted
  // pause record to extend past Home Assistant's own older `last_changed` timestamp.
  if (!cachedSnapshot && validLastChangedMs > 0 && pausedSinceMs > validLastChangedMs) {
    pausedSinceMs = validLastChangedMs;
    setPausedMediaRecord(entityId, pausedSinceMs, mediaKey);
  }

  if (!pausedSinceMs) {
    if (cachedSnapshot) {
      pausedSinceMs =
        validLastChangedMs >= cachedSnapshot.lastActiveAt - 10000
          ? Math.min(nowMs, validLastChangedMs)
          : nowMs;
    } else {
      // Cold start: if HA already reports paused for longer than the 3-minute grace window,
      // reject immediately before touching position heuristics.
      if (validLastChangedMs > 0 && nowMs - validLastChangedMs > PAUSED_GRACE_MS) {
        setPausedMediaRecord(entityId, validLastChangedMs, mediaKey);
        deletePlayingSnapshot(entityId);
        return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
      }

      const hasPositionAttr =
        attributes.media_position !== undefined &&
        attributes.media_position !== null &&
        attributes.media_position !== "";
      const parsedPosition = hasPositionAttr ? Number(attributes.media_position) : NaN;
      const parsedPosUpdated = attributes.media_position_updated_at
        ? Date.parse(attributes.media_position_updated_at)
        : 0;

      // Sonos/Music Assistant integrations restore queued tracks at position 0 in `paused`
      // state after a Home Assistant restart or speaker reconnect (bumping `last_changed`).
      // On cold start with no prior playback snapshot in this session, suppress 0-second ghosts.
      if (
        !isIdleState &&
        !isTv &&
        mediaDuration > 0 &&
        Number.isFinite(parsedPosition) &&
        parsedPosition === 0
      ) {
        const suppressedSinceMs =
          Number.isFinite(parsedPosUpdated) && parsedPosUpdated > 0
            ? Math.min(parsedPosUpdated, nowMs - PAUSED_GRACE_MS - 1000)
            : nowMs - PAUSED_GRACE_MS - 1000;
        setPausedMediaRecord(entityId, suppressedSinceMs, mediaKey);
        deletePlayingSnapshot(entityId);
        return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
      }

      if (Number.isFinite(parsedPosUpdated) && parsedPosUpdated > 0) {
        // If `last_changed` jumped well after `media_position_updated_at` (reconnect/restart)
        // and the last real position update is already older than 3 minutes, treat as stale.
        if (
          nowMs - parsedPosUpdated > PAUSED_GRACE_MS &&
          validLastChangedMs > parsedPosUpdated + 30000
        ) {
          setPausedMediaRecord(entityId, parsedPosUpdated, mediaKey);
          deletePlayingSnapshot(entityId);
          return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
        }
        if (mediaDuration > 0) {
          const safePos = Number.isFinite(parsedPosition) ? Math.max(0, parsedPosition) : 0;
          const maxPossibleEndMs =
            parsedPosUpdated + Math.max(0, mediaDuration - safePos) * 1000 + 30000;
          if (nowMs - maxPossibleEndMs > PAUSED_GRACE_MS) {
            setPausedMediaRecord(entityId, maxPossibleEndMs, mediaKey);
            deletePlayingSnapshot(entityId);
            return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
          }
        }
      }
      pausedSinceMs = validLastChangedMs > 0 ? Math.min(nowMs, validLastChangedMs) : 0;
    }
    if (pausedSinceMs > 0) {
      setPausedMediaRecord(entityId, pausedSinceMs, mediaKey);
    }
  }

  if (!pausedSinceMs || nowMs - pausedSinceMs > PAUSED_GRACE_MS) {
    deletePlayingSnapshot(entityId);
    if (pausedSinceMs > 0) {
      setPausedMediaRecord(entityId, pausedSinceMs, mediaKey);
    }
    return { isActive: false, pausedExpiresAt: 0, cachedSnapshot: null };
  }

  return {
    isActive: true,
    pausedExpiresAt: pausedSinceMs + PAUSED_GRACE_MS,
    cachedSnapshot,
  };
}

/**
 * Records playing snapshots and clears pause / TV-passthrough markers for genuinely active,
 * non-hidden media players.
 */
export function recordActiveMediaPlayer(player, nowMs = Date.now()) {
  if (!player) {
    return;
  }
  if ((player.isPlaying || player.isBuffering) && !player.isTvPassthrough) {
    clearTvPassthroughSeen(player.entityId);
    deletePausedMediaRecord(player.entityId);
    setPlayingSnapshot(player.entityId, {
      mediaTitle: player.mediaTitle || "",
      mediaArtist: player.mediaArtist || "",
      pictureUrl: player.pictureUrl || "",
      source: player.source || "",
      lastActiveAt: nowMs,
    });
  } else if (player.isTvOn) {
    deletePausedMediaRecord(player.entityId);
  }
}

export function resolveSoonestPausedExpiry(players) {
  let soonestExpiry = 0;
  if (Array.isArray(players)) {
    for (const player of players) {
      if (player?.isPaused && player.pausedExpiresAt > 0) {
        if (soonestExpiry === 0 || player.pausedExpiresAt < soonestExpiry) {
          soonestExpiry = player.pausedExpiresAt;
        }
      }
    }
  }
  return soonestExpiry;
}
