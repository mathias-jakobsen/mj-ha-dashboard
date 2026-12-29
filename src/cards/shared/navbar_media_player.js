/**
 * Active media discovery, TV/soundbar deduplication, and progress helpers for `mj-navbar-card`.
 * Uses a `WeakMap` domain index keyed on `hass.entities` so 300ms navbar updates inspect only
 * `media_player.*` and `device_tracker.*` entities rather than scanning all `hass.states`.
 */

import {
  deletePlayingSnapshot,
  evaluatePausedOrIdlePlayer,
  getPlayingSnapshot,
  isTvAudioPassthrough,
  markTvPassthroughSeen,
  recordActiveMediaPlayer,
  suppressTransferredIdlePlayers,
} from "../../strategy/helpers/media_activity.js";
import { resolveTvAppPresentation } from "../../strategy/helpers/tv_apps.js";
import {
  MEDIA_FEATURES,
  discoverGroupablePeers as discoverSharedGroupablePeers,
  resolveTvVolumeTarget,
} from "./music_playback.js";
import {
  getDeviceHierarchy,
  isArtworkUrlFailed,
} from "./ui_helpers.js";

const MEDIA_FEATURE_PAUSE = MEDIA_FEATURES.PAUSE;
const MEDIA_FEATURE_VOLUME_SET = MEDIA_FEATURES.VOLUME_SET;
const MEDIA_FEATURE_VOLUME_MUTE = MEDIA_FEATURES.VOLUME_MUTE;
const MEDIA_FEATURE_NEXT_TRACK = MEDIA_FEATURES.NEXT_TRACK;
const MEDIA_FEATURE_TURN_OFF = MEDIA_FEATURES.TURN_OFF;
const MEDIA_FEATURE_STOP = MEDIA_FEATURES.STOP;
const MEDIA_FEATURE_PLAY = MEDIA_FEATURES.PLAY;
const MEDIA_FEATURE_GROUPING = MEDIA_FEATURES.GROUPING;

const DOMAIN_IDS_INDEX_CACHE = new WeakMap();
const GPS_DEVICES_CACHE = new WeakMap();
const LOADED_ARTWORK_URLS = new Set();
const MAX_LOADED_ARTWORK_URLS = 120;

export function isNavbarArtworkLoaded(url) {
  return Boolean(url && LOADED_ARTWORK_URLS.has(url));
}

export function markNavbarArtworkLoaded(url) {
  if (!url) {
    return;
  }
  if (LOADED_ARTWORK_URLS.size >= MAX_LOADED_ARTWORK_URLS) {
    LOADED_ARTWORK_URLS.clear();
  }
  LOADED_ARTWORK_URLS.add(url);
}

function getIndexedMediaAndTrackerIds(hass) {
  const states = hass?.states;
  if (!states || typeof states !== "object") {
    return { mediaPlayerIds: [], trackerIds: [] };
  }
  const entities = hass?.entities;
  if (entities && typeof entities === "object") {
    const entityCount = Object.keys(entities).length;
    const stateCount = Object.keys(states).length;
    const cached = DOMAIN_IDS_INDEX_CACHE.get(entities);
    if (cached && cached.entityCount === entityCount && cached.stateCount === stateCount) {
      return cached;
    }
    const mediaPlayerIds = [];
    const trackerIds = [];
    for (const entityId of Object.keys(states)) {
      if (entityId.startsWith("media_player.")) {
        mediaPlayerIds.push(entityId);
      } else if (entityId.startsWith("device_tracker.")) {
        trackerIds.push(entityId);
      }
    }
    const entry = { entityCount, stateCount, mediaPlayerIds, trackerIds };
    DOMAIN_IDS_INDEX_CACHE.set(entities, entry);
    return entry;
  }

  const mediaPlayerIds = [];
  const trackerIds = [];
  for (const entityId of Object.keys(states)) {
    if (entityId.startsWith("media_player.")) {
      mediaPlayerIds.push(entityId);
    } else if (entityId.startsWith("device_tracker.")) {
      trackerIds.push(entityId);
    }
  }
  return { mediaPlayerIds, trackerIds };
}

function resolveGpsDeviceIds(hass, trackerIds) {
  const entities = hass?.entities;
  const states = hass?.states || {};
  if (entities && typeof entities === "object") {
    const cached = GPS_DEVICES_CACHE.get(entities);
    if (cached && cached.trackerCount === trackerIds.length) {
      return cached.gpsDeviceIds;
    }
  }
  const gpsDeviceIds = new Set();
  for (const trackerEntityId of trackerIds) {
    const stateObj = states[trackerEntityId];
    const attrs = stateObj?.attributes || {};
    const isGpsTracker =
      attrs.source_type === "gps" ||
      (typeof attrs.latitude === "number" && typeof attrs.longitude === "number");
    if (!isGpsTracker) {
      continue;
    }
    const deviceId = entities?.[trackerEntityId]?.device_id;
    if (deviceId) {
      gpsDeviceIds.add(deviceId);
    }
  }
  if (entities && typeof entities === "object") {
    GPS_DEVICES_CACHE.set(entities, { trackerCount: trackerIds.length, gpsDeviceIds });
  }
  return gpsDeviceIds;
}

export function buildMediaExclusionContext(hass, config) {
  const entities = hass?.entities || {};
  const devices = hass?.devices || {};
  const excludedEntities = new Set(config?.excluded_entities || []);
  const excludedDevices = new Set(config?.excluded_devices || []);
  const excludedAreas = new Set(config?.excluded_areas || []);
  const excludedLabels = new Set(config?.excluded_labels || []);
  const vehicleLabel = String(config?.vehicle_label || "vehicle").trim().toLowerCase();
  const vehicleDeviceIds = new Set(config?.vehicle_device_ids || []);
  const vehicleDeviceNames = new Set(
    (config?.vehicle_device_names || []).map((name) => String(name).trim().toLowerCase()).filter(Boolean)
  );
  const requireArea = config?.media_require_area === true;

  const { mediaPlayerIds, trackerIds } = getIndexedMediaAndTrackerIds(hass);
  const gpsDeviceIds = resolveGpsDeviceIds(hass, trackerIds);

  return {
    hass,
    entities,
    devices,
    mediaPlayerIds,
    excludedEntities,
    excludedDevices,
    excludedAreas,
    excludedLabels,
    vehicleLabel,
    vehicleDeviceIds,
    vehicleDeviceNames,
    gpsDeviceIds,
    requireArea,
  };
}

export function isMediaEntityExcluded(entityId, exclusionContext) {
  const {
    hass,
    entities,
    excludedEntities,
    excludedDevices,
    excludedAreas,
    excludedLabels,
    vehicleLabel,
    vehicleDeviceIds,
    vehicleDeviceNames,
    gpsDeviceIds,
    requireArea,
  } = exclusionContext;

  if (excludedEntities.has(entityId)) {
    return true;
  }
  const entityEntry = entities[entityId];
  if (
    entityEntry &&
    (entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null)
  ) {
    return true;
  }

  const deviceId = entityEntry?.device_id || "";
  const deviceChain = getDeviceHierarchy(hass, deviceId);
  if (deviceChain.some((dev) => dev.disabled_by != null)) {
    return true;
  }
  if (
    deviceId &&
    (excludedDevices.has(deviceId) ||
      vehicleDeviceIds.has(deviceId) ||
      deviceChain.some((dev) => excludedDevices.has(dev.id) || vehicleDeviceIds.has(dev.id)))
  ) {
    return true;
  }
  if (deviceChain.length > 0 && vehicleDeviceNames.size > 0) {
    const matchesVehicleName = deviceChain.some((dev) => {
      const rawName = String(dev.name || "").trim().toLowerCase();
      const userName = String(dev.name_by_user || "").trim().toLowerCase();
      return (
        (rawName && vehicleDeviceNames.has(rawName)) ||
        (userName && vehicleDeviceNames.has(userName))
      );
    });
    if (matchesVehicleName) {
      return true;
    }
  }

  const inheritedArea = deviceChain.find((dev) => dev.area_id)?.area_id || "";
  const areaId = entityEntry?.area_id || inheritedArea;
  if (areaId && excludedAreas.has(areaId)) {
    return true;
  }
  if (requireArea && !areaId) {
    return true;
  }

  if (
    deviceId &&
    (gpsDeviceIds.has(deviceId) || deviceChain.some((dev) => gpsDeviceIds.has(dev.id))) &&
    !areaId
  ) {
    return true;
  }

  const labels = [
    ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
    ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
  ];
  for (const labelId of labels) {
    if (excludedLabels.has(labelId)) {
      return true;
    }
    const normalizedLabel = String(labelId || "").trim().toLowerCase();
    if (vehicleLabel && (normalizedLabel === vehicleLabel || normalizedLabel.includes("vehicle"))) {
      return true;
    }
  }
  return false;
}

export function discoverNavbarGroupablePeers(hass, config, targetPlatform) {
  const exclusionContext = buildMediaExclusionContext(hass, config);
  return discoverSharedGroupablePeers(hass, targetPlatform, {
    isExcluded: (entityId) => isMediaEntityExcluded(entityId, exclusionContext),
    stripMaSuffix: false,
  });
}

export function computeMediaProgressPercent(mediaPlayer) {
  if (!mediaPlayer || !(mediaPlayer.mediaDuration > 0)) {
    return null;
  }
  const elapsedSeconds =
    mediaPlayer.isPlaying !== false && mediaPlayer.mediaPositionUpdatedAt
      ? Math.max(0, (Date.now() - mediaPlayer.mediaPositionUpdatedAt) / 1000)
      : 0;
  const currentPosition = Math.min(
    mediaPlayer.mediaDuration,
    Math.max(0, mediaPlayer.mediaPosition + elapsedSeconds)
  );
  return Math.max(0, Math.min(100, (currentPosition / mediaPlayer.mediaDuration) * 100));
}

export function discoverPlayingMedia(hass, config) {
  if (!hass?.states || config.show_media_player === false) {
    return [];
  }
  const exclusionContext = buildMediaExclusionContext(hass, config);
  const entities = exclusionContext.entities;
  const rawPlaying = [];
  const tvStatesByArea = new Map();
  const nowMs = Date.now();

  for (const entityId of exclusionContext.mediaPlayerIds) {
    const stateObject = hass.states[entityId];
    if (!stateObject) {
      continue;
    }
    if (isMediaEntityExcluded(entityId, exclusionContext)) {
      continue;
    }
    const attributes = stateObject?.attributes || {};
    const entityEntry = entities[entityId];
    const deviceChain = getDeviceHierarchy(hass, entityEntry?.device_id);
    const areaId = entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || "";
    const rawState = stateObject?.state;
    if (attributes.device_class === "tv" && areaId) {
      if (!tvStatesByArea.has(areaId)) {
        tvStatesByArea.set(areaId, []);
      }
      tvStatesByArea.get(areaId).push(String(rawState || ""));
    }
    const isTv = attributes.device_class === "tv";
    const isPlaying = rawState === "playing";
    const isBuffering = rawState === "buffering";
    const isPausedState = rawState === "paused";
    const isIdleState = rawState === "idle";
    const isTvOn = isTv && rawState === "on";
    if (!isPlaying && !isBuffering && !isPausedState && !isIdleState && !isTvOn) {
      deletePlayingSnapshot(entityId);
      continue;
    }

    const cachedSnapshot = getPlayingSnapshot(entityId);
    const liveMediaTitle =
      attributes.media_title ||
      attributes.app_name ||
      (isTv ? attributes.source || "" : "");
    const hasOwnMediaTitle = Boolean(String(liveMediaTitle || "").trim());
    const rawMediaTitle =
      liveMediaTitle ||
      ((isPausedState || isIdleState) && cachedSnapshot ? cachedSnapshot.mediaTitle : "");
    const tvPresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawMediaTitle)
      : null;
    const mediaTitle = tvPresentation?.name || rawMediaTitle;
    const appName = attributes.app_name || "";
    const rawMediaArtist = attributes.media_artist || attributes.media_series_title || "";
    const mediaDuration = Number(attributes.media_duration || 0);
    const isTvPassthrough =
      !isTv &&
      isTvAudioPassthrough({
        isTv,
        source: attributes.source || "",
        mediaTitle,
        appName,
        mediaArtist: rawMediaArtist,
        mediaDuration,
      });

    if (isTvPassthrough) {
      deletePlayingSnapshot(entityId);
      markTvPassthroughSeen(entityId, nowMs);
    }

    let isPaused = isPausedState;
    let pausedExpiresAt = 0;
    if (isPausedState || isIdleState) {
      const pauseEvaluation = evaluatePausedOrIdlePlayer({
        entityId,
        stateObject,
        isTv,
        isIdleState,
        isTvPassthrough,
        mediaTitle,
        mediaArtist: rawMediaArtist,
        mediaDuration,
        nowMs,
      });
      if (!pauseEvaluation.isActive) {
        continue;
      }
      isPaused = true;
      pausedExpiresAt = pauseEvaluation.pausedExpiresAt;
    }

    const platform = entityEntry?.platform || "";
    const friendlyName = attributes.friendly_name || entityId;
    const mediaArtist =
      rawMediaArtist || (isPaused && cachedSnapshot ? cachedSnapshot.mediaArtist : "");
    const rawPictureUrl =
      attributes.entity_picture_local ||
      attributes.entity_picture ||
      (isTv ? tvPresentation?.pictureUrl || "" : "") ||
      (isPaused && cachedSnapshot ? cachedSnapshot.pictureUrl : "");
    const cleanPictureUrl = String(rawPictureUrl || "").trim();
    const pictureUrl =
      cleanPictureUrl &&
      cleanPictureUrl.toLowerCase() !== "none" &&
      !isArtworkUrlFailed(cleanPictureUrl)
        ? cleanPictureUrl
        : "";
    const isHdmiInput =
      isTv &&
      (/\bhdmi\b/i.test(String(mediaTitle)) || /\bhdmi\b/i.test(String(attributes.source || "")));
    const supportedFeatures = Number(attributes.supported_features || 0);
    const mediaPosition = Number(attributes.media_position || 0);
    const mediaPositionUpdatedAt = attributes.media_position_updated_at
      ? Date.parse(attributes.media_position_updated_at)
      : 0;
    const rawVolumeLevel =
      typeof attributes.volume_level === "number" ? attributes.volume_level : null;
    const volumePercent =
      rawVolumeLevel !== null ? Math.round(Math.max(0, Math.min(1, rawVolumeLevel)) * 100) : 50;
    const isMuted = attributes.is_volume_muted === true;
    const supportsPause = (supportedFeatures & MEDIA_FEATURE_PAUSE) !== 0;
    const supportsPlay = (supportedFeatures & MEDIA_FEATURE_PLAY) !== 0;
    const supportsStop = (supportedFeatures & MEDIA_FEATURE_STOP) !== 0;
    const supportsTurnOff = (supportedFeatures & MEDIA_FEATURE_TURN_OFF) !== 0;
    const supportsGrouping = (supportedFeatures & MEDIA_FEATURE_GROUPING) !== 0;
    const groupMembers = Array.isArray(attributes.group_members)
      ? attributes.group_members.filter((memberId) => typeof memberId === "string")
      : [];
    const usePowerPrimary = isTvOn && supportsTurnOff;
    const pauseService = usePowerPrimary
      ? "turn_off"
      : supportsPause
        ? "media_pause"
        : supportsStop
          ? "media_stop"
          : "media_play_pause";
    const playService = supportsPlay ? "media_play" : "media_play_pause";
    const pauseIcon = usePowerPrimary
      ? "mdi:power"
      : !supportsPause && supportsStop
        ? "mdi:stop"
        : "mdi:pause";

    const priorityScore =
      (isPlaying ? 6 : isBuffering ? 5 : isTvOn ? 2 : 0) +
      (isTv ? 0 : 4) +
      (mediaArtist ? 3 : 0) +
      (mediaDuration > 0 ? 2 : 0) +
      (pictureUrl ? 2 : 0) +
      (mediaTitle && !isHdmiInput ? 2 : 0) -
      (isHdmiInput ? 3 : 0);

    rawPlaying.push({
      entityId,
      areaId,
      platform,
      isTv,
      isTvOn,
      isTvPassthrough,
      usePowerPrimary,
      appName,
      playerState: rawState,
      isPlaying,
      isPaused,
      isIdleState,
      hasOwnMediaTitle,
      pausedExpiresAt,
      isBuffering,
      friendlyName,
      mediaTitle,
      mediaArtist,
      source: attributes.source || "",
      pictureUrl,
      icon:
        attributes.icon ||
        tvPresentation?.icon ||
        (isTv ? "mdi:television-play" : "mdi:music-note"),
      supportsNext: !isTvOn && !isHdmiInput && (supportedFeatures & MEDIA_FEATURE_NEXT_TRACK) !== 0,
      supportsVolume: (supportedFeatures & MEDIA_FEATURE_VOLUME_SET) !== 0,
      supportsMute: (supportedFeatures & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
      supportsGrouping,
      groupMembers,
      volumePercent,
      isMuted,
      pauseService,
      playService,
      pauseIcon,
      mediaDuration: Number.isFinite(mediaDuration) && mediaDuration > 0 ? mediaDuration : 0,
      mediaPosition: Number.isFinite(mediaPosition) && mediaPosition >= 0 ? mediaPosition : 0,
      mediaPositionUpdatedAt: Number.isFinite(mediaPositionUpdatedAt) ? mediaPositionUpdatedAt : 0,
      score: priorityScore,
    });
  }

  const playingById = new Map(rawPlaying.map((player) => [player.entityId, player]));
  const hiddenFollowers = new Set();
  for (const player of rawPlaying) {
    if (player.groupMembers.length > 1) {
      const leaderId = player.groupMembers[0];
      if (leaderId && playingById.has(leaderId)) {
        for (const memberId of player.groupMembers) {
          if (memberId !== leaderId) {
            hiddenFollowers.add(memberId);
          }
        }
      }
    }
  }

  const activeTvByArea = new Map();
  for (const player of rawPlaying) {
    if (player.isTv && player.areaId && !hiddenFollowers.has(player.entityId)) {
      if (!activeTvByArea.has(player.areaId)) {
        activeTvByArea.set(player.areaId, player);
      }
    }
  }
  const pairedSoundbarByTvId = new Map();
  for (const player of rawPlaying) {
    if (hiddenFollowers.has(player.entityId) || player.isTv || !player.areaId) {
      continue;
    }
    if (!player.isTvPassthrough) {
      continue;
    }
    const matchingTv = activeTvByArea.get(player.areaId);
    if (matchingTv) {
      hiddenFollowers.add(player.entityId);
      if (!pairedSoundbarByTvId.has(matchingTv.entityId)) {
        pairedSoundbarByTvId.set(matchingTv.entityId, player);
      }
      continue;
    }
    const areaTvStates = tvStatesByArea.get(player.areaId);
    if (Array.isArray(areaTvStates) && areaTvStates.length > 0) {
      hiddenFollowers.add(player.entityId);
    }
  }

  suppressTransferredIdlePlayers(rawPlaying, hiddenFollowers);

  for (const player of rawPlaying) {
    if (!hiddenFollowers.has(player.entityId)) {
      recordActiveMediaPlayer(player, nowMs);
    }
  }

  const peerCacheByPlatform = new Map();
  const playing = [];
  for (const player of rawPlaying) {
    if (hiddenFollowers.has(player.entityId)) {
      continue;
    }
    const pairedSoundbar = pairedSoundbarByTvId.get(player.entityId) || null;
    const effectiveGroupingSource =
      !player.supportsGrouping && pairedSoundbar?.supportsGrouping ? pairedSoundbar : player;
    let effectiveVolumeSource = player;
    if (pairedSoundbar?.supportsVolume) {
      const resolvedTvVol = resolveTvVolumeTarget(hass, player.entityId, { isActive: true });
      if (resolvedTvVol.volumeEntityId === player.entityId && player.supportsVolume) {
        effectiveVolumeSource = player;
      } else if (
        resolvedTvVol.volumeEntityId &&
        resolvedTvVol.volumeEntityId !== pairedSoundbar.entityId
      ) {
        const nativeAttrs = resolvedTvVol.volumeAttrs || {};
        const nativeRawVol =
          typeof nativeAttrs.volume_level === "number" ? nativeAttrs.volume_level : null;
        effectiveVolumeSource = {
          entityId: resolvedTvVol.volumeEntityId,
          supportsVolume: (resolvedTvVol.volumeFeatures & MEDIA_FEATURE_VOLUME_SET) !== 0,
          supportsMute: (resolvedTvVol.volumeFeatures & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
          volumePercent:
            nativeRawVol !== null
              ? Math.round(Math.max(0, Math.min(1, nativeRawVol)) * 100)
              : pairedSoundbar.volumePercent,
          isMuted: nativeAttrs.is_volume_muted === true,
        };
      } else {
        effectiveVolumeSource = pairedSoundbar;
      }
    }
    const effectiveGroupMembers = effectiveGroupingSource.groupMembers || [];
    const groupedMembersCount = Math.max(1, effectiveGroupMembers.length);
    const displayDeviceName =
      groupedMembersCount > 1
        ? `${player.friendlyName} +${groupedMembersCount - 1}`
        : player.friendlyName;
    const groupVolumeTargets = [];
    if (effectiveGroupMembers.length > 1) {
      for (const memberId of effectiveGroupMembers) {
        const memberState = hass.states?.[memberId];
        if (!memberState) {
          continue;
        }
        const memberAttributes = memberState.attributes || {};
        const memberFeatures = Number(memberAttributes.supported_features || 0);
        if ((memberFeatures & MEDIA_FEATURE_VOLUME_SET) === 0) {
          continue;
        }
        const memberRawVolume =
          typeof memberAttributes.volume_level === "number"
            ? memberAttributes.volume_level
            : null;
        if (memberRawVolume === null) {
          continue;
        }
        groupVolumeTargets.push({
          entityId: memberId,
          volumePercent: Math.round(Math.max(0, Math.min(1, memberRawVolume)) * 100),
          isMuted: memberAttributes.is_volume_muted === true,
          supportsMute: (memberFeatures & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
        });
      }
    }
    const hasGroupedVolume = groupVolumeTargets.length > 1;
    const effectiveVolumePercent = hasGroupedVolume
      ? Math.round(
          groupVolumeTargets.reduce((sum, member) => sum + member.volumePercent, 0) /
            groupVolumeTargets.length
        )
      : effectiveVolumeSource.volumePercent;
    const effectiveIsMuted = hasGroupedVolume
      ? groupVolumeTargets.every((member) => member.isMuted)
      : effectiveVolumeSource.isMuted;
    const effectiveSupportsVolume = hasGroupedVolume || effectiveVolumeSource.supportsVolume;
    const effectiveSupportsMute = hasGroupedVolume
      ? groupVolumeTargets.some((member) => member.supportsMute)
      : effectiveVolumeSource.supportsMute;
    let groupPeers = [];
    if (effectiveGroupingSource.supportsGrouping && effectiveGroupingSource.platform) {
      if (!peerCacheByPlatform.has(effectiveGroupingSource.platform)) {
        peerCacheByPlatform.set(
          effectiveGroupingSource.platform,
          discoverNavbarGroupablePeers(hass, config, effectiveGroupingSource.platform)
        );
      }
      groupPeers = peerCacheByPlatform.get(effectiveGroupingSource.platform) || [];
    }
    playing.push({
      ...player,
      volumeEntityId: effectiveVolumeSource.entityId,
      volumeDisplayName: displayDeviceName,
      groupVolumeTargets,
      supportsVolume: effectiveSupportsVolume,
      supportsMute: effectiveSupportsMute,
      volumePercent: effectiveVolumePercent,
      isMuted: effectiveIsMuted,
      supportsGrouping: effectiveGroupingSource.supportsGrouping,
      groupMembers: effectiveGroupMembers,
      title: player.mediaTitle || displayDeviceName,
      subtitle: player.mediaTitle
        ? [player.mediaArtist, displayDeviceName].filter(Boolean).join(" · ")
        : player.source || (groupedMembersCount > 1 ? displayDeviceName : ""),
      groupedMembersCount,
      groupLeaderId:
        effectiveGroupMembers.length > 0
          ? effectiveGroupMembers[0]
          : effectiveGroupingSource.entityId,
      groupPeers,
      canGroup: effectiveGroupingSource.supportsGrouping && groupPeers.length > 1,
    });
  }

  return playing.sort(
    (playerA, playerB) =>
      playerB.score - playerA.score || playerA.friendlyName.localeCompare(playerB.friendlyName)
  );
}
