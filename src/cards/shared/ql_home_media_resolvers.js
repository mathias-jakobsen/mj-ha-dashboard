/**
 * Home & media Right now resolvers: active_lights, active_media, energy_price, covers, heating.
 */

import { resolveTvVolumeTarget } from "./music_playback.js";
import {
  extractUpcomingPriceSlots,
  summarizeSparklineSlots,
} from "../../strategy/helpers/energy.js";
import {
  deletePlayingSnapshot,
  evaluatePausedOrIdlePlayer,
  getPlayingSnapshot,
  isTvAudioPassthrough,
  markTvPassthroughSeen,
  recordActiveMediaPlayer,
  resolveSoonestPausedExpiry,
  suppressTransferredIdlePlayers,
} from "../../strategy/helpers/media_activity.js";
import { localizeAreaName } from "../../strategy/helpers/localization.js";
import { resolveTvAppPresentation } from "../../strategy/helpers/tv_apps.js";
import {
  getDeviceHierarchy as getDeviceChainForId,
  resolveEntityDisplayName,
} from "./ui_helpers.js";
import {
  formatPriceValue,
  formatShortTime,
  isQuickLauncherEntityVisible,
  resolveEntityAreaWithParents,
} from "./ql_resolver_utils.js";

export function resolveHomeMediaQuickLauncherItem(host, rawItem, language, excludedSet, translate) {
  const isEntityVisible = isQuickLauncherEntityVisible;
  const hass = host._hass;
  const kind = rawItem.kind;

  if (kind === "active_lights") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
    if (activeIds.length === 0) {
      if (!rawItem.always_show) {
        return null;
      }
      return {
        name: rawItem.name || translate("live.active_lights", language),
        subtitle: translate("live.all_lights_off", language),
        icon: "mdi:lightbulb-outline",
        color: "neutral",
        isActive: false,
        defaultBentoSize: "1x1",
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.inactive_navigation_path || "lights",
        },
        holdAction: null,
      };
    }
    const turnOffTarget =
      rawItem.master_entity && hass.states[rawItem.master_entity]
        ? rawItem.master_entity
        : activeIds;

    const activeRoomNames = [];
    const seenAreaIds = new Set();
    let brightnessSum = 0;
    let brightnessCount = 0;
    for (const lightId of activeIds) {
      const bRaw = Number(hass.states[lightId]?.attributes?.brightness);
      if (Number.isFinite(bRaw) && bRaw > 0) {
        brightnessSum += Math.round((bRaw / 255) * 100);
        brightnessCount += 1;
      }
      const areaId = resolveEntityAreaWithParents(hass, hass.entities?.[lightId]);
      if (areaId && !seenAreaIds.has(areaId)) {
        seenAreaIds.add(areaId);
        const areaName = String(hass.areas?.[areaId]?.name || "").trim();
        if (areaName) {
          activeRoomNames.push(areaName);
        }
      }
    }
    const avgBrightnessPercent =
      brightnessCount > 0 ? Math.round(brightnessSum / brightnessCount) : 0;
    const roomsPreview =
      activeRoomNames.length > 2
        ? `${activeRoomNames.slice(0, 2).join(", ")} +${activeRoomNames.length - 2}`
        : activeRoomNames.join(", ");

    const roomChips =
      activeRoomNames.length > 3
        ? [
            ...activeRoomNames.slice(0, 3).map((label) => ({ label, tone: "amber" })),
            { label: `+${activeRoomNames.length - 3}`, isOverflow: true },
          ]
        : activeRoomNames.map((label) => ({ label, tone: "amber" }));

    return {
      name: rawItem.name || translate("live.active_lights", language),
      subtitle: translate("live.lights_on_count", language, { count: activeIds.length }),
      icon: rawItem.icon || "mdi:lightbulb-on",
      color: "amber",
      isActive: true,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "active_lights",
        canTurnOff: true,
        activeCount: activeIds.length,
        avgBrightnessPercent,
        roomsPreview,
        roomChips,
        turnOffTarget,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#active-lights",
      },
      holdAction: {
        type: "service",
        performAction: "light.turn_off",
        target: { entity_id: turnOffTarget },
      },
    };
  }

  if (kind === "active_media") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const nowMs = Date.now();
    const tvStatesByArea = new Map();
    const resolveArea = (entityId) => resolveEntityAreaWithParents(hass, hass.entities?.[entityId]) || "";
    const rawPlayers = [];

    for (const entityId of candidateIds) {
      const stateObject = hass.states?.[entityId];
      if (!stateObject) {
        continue;
      }
      const attributes = stateObject.attributes || {};
      const areaId = resolveArea(entityId);
      const rawState = stateObject.state;
      const isTv = attributes.device_class === "tv";
      if (isTv && areaId) {
        if (!tvStatesByArea.has(areaId)) {
          tvStatesByArea.set(areaId, []);
        }
        tvStatesByArea.get(areaId).push(String(rawState || ""));
      }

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

      const groupMembers = Array.isArray(attributes.group_members)
        ? attributes.group_members.filter((memberId) => typeof memberId === "string")
        : [];

      rawPlayers.push({
        entityId,
        areaId,
        isTv,
        isTvOn,
        isPlaying,
        isBuffering,
        isPaused,
        isIdleState,
        hasOwnMediaTitle,
        pausedExpiresAt,
        isTvPassthrough,
        groupMembers,
        friendlyName: attributes.friendly_name || entityId,
        mediaTitle,
        mediaArtist:
          rawMediaArtist || (isPaused && cachedSnapshot ? cachedSnapshot.mediaArtist : ""),
        pictureUrl:
          attributes.entity_picture_local ||
          attributes.entity_picture ||
          (isPaused && cachedSnapshot ? cachedSnapshot.pictureUrl : "") ||
          "",
        source: attributes.source || "",
      });
    }

    // Collapse secondary members of active speaker groups under their active group leader.
    const playerById = new Map(rawPlayers.map((player) => [player.entityId, player]));
    const hiddenFollowers = new Set();
    for (const player of rawPlayers) {
      if (player.groupMembers.length > 1) {
        const leaderId = player.groupMembers[0];
        if (leaderId && playerById.has(leaderId)) {
          for (const memberId of player.groupMembers) {
            if (memberId !== leaderId) {
              hiddenFollowers.add(memberId);
            }
          }
        }
      }
    }

    // Suppress same-area soundbar TV-audio passthrough whenever any TV exists in that area.
    for (const player of rawPlayers) {
      if (hiddenFollowers.has(player.entityId) || player.isTv || !player.areaId) {
        continue;
      }
      if (!player.isTvPassthrough) {
        continue;
      }
      const areaTvStates = tvStatesByArea.get(player.areaId);
      if (Array.isArray(areaTvStates) && areaTvStates.length > 0) {
        hiddenFollowers.add(player.entityId);
      }
    }

    // Suppress idle/paused players whose title was only resurrected from a cached snapshot
    // while another active player is playing the exact same track (e.g. after queue transfer).
    suppressTransferredIdlePlayers(rawPlayers, hiddenFollowers);

    const activePlayers = [];
    for (const player of rawPlayers) {
      if (hiddenFollowers.has(player.entityId)) {
        continue;
      }
      recordActiveMediaPlayer(player, nowMs);
      activePlayers.push(player);
    }

    if (activePlayers.length === 0) {
      return null;
    }

    const activeIds = activePlayers.map((player) => player.entityId);
    const pausedExpiresAt = resolveSoonestPausedExpiry(activePlayers);
    const sortedPlayers = [...activePlayers].sort((a, b) => {
      const scoreA = a.isPlaying || a.isBuffering ? 2 : a.isTvOn ? 1 : 0;
      const scoreB = b.isPlaying || b.isBuffering ? 2 : b.isTvOn ? 1 : 0;
      return scoreB - scoreA;
    });
    const primaryPlayer = sortedPlayers[0];

    const buildMediaWidgetPlayer = (player) => {
      const stateObj = hass.states?.[player.entityId];
      const attrs = stateObj?.attributes || {};
      const supportedFeatures = Number(attrs.supported_features || 0);
      const duration = Number(attrs.media_duration || 0);
      let progressPercent = null;
      if (duration > 0 && attrs.media_position != null) {
        let position = Number(attrs.media_position);
        if (player.isPlaying && attrs.media_position_updated_at) {
          const updatedMs = new Date(attrs.media_position_updated_at).getTime();
          if (!Number.isNaN(updatedMs)) {
            position += Math.max(0, (nowMs - updatedMs) / 1000);
          }
        }
        if (Number.isFinite(position)) {
          progressPercent = Math.max(0, Math.min(100, Math.round((position / duration) * 100)));
        }
      }
      let volumeEntityId = player.entityId;
      let volumeTargetLabel = "";
      let volumeAttrs = attrs;
      let volumeFeatures = supportedFeatures;
      if (player.isTv) {
        const resolvedVol = resolveTvVolumeTarget(hass, player.entityId, { isActive: true });
        volumeEntityId = resolvedVol.volumeEntityId || player.entityId;
        volumeTargetLabel = resolvedVol.volumeTargetLabel || "";
        volumeAttrs = resolvedVol.volumeAttrs || attrs;
        volumeFeatures = Number(resolvedVol.volumeFeatures || supportedFeatures);
      }
      const rawVol = volumeAttrs?.volume_level;
      const volumePercent =
        typeof rawVol === "number" && Number.isFinite(rawVol)
          ? Math.max(0, Math.min(100, Math.round(rawVol * 100)))
          : null;
      const isMuted = volumeAttrs?.is_volume_muted === true;
      const canVolumeSet = Boolean(volumeFeatures & 4);
      const canVolume = Boolean(canVolumeSet || (volumeFeatures & 1024));
      const canMute = Boolean(volumeFeatures & 8);
      const canTurnOff = Boolean(supportedFeatures & 256);
      const statusLabel = player.isPlaying || player.isBuffering
        ? translate("live.media_playing", language)
        : player.isPaused
          ? translate("live.media_paused", language)
          : translate("live.media_on", language);
      return {
        entityId: player.entityId,
        playerName: player.friendlyName || translate("live.playing_now", language),
        mediaTitle:
          player.mediaTitle ||
          (player.isPaused
            ? translate("live.media_paused", language)
            : player.isTvOn
              ? translate("live.media_on", language)
              : translate("live.media_playing", language)),
        mediaArtist: player.mediaArtist || "",
        pictureUrl: player.pictureUrl || "",
        isPlaying: Boolean(player.isPlaying || player.isBuffering),
        isPaused: Boolean(player.isPaused),
        isTv: Boolean(player.isTv),
        canPrevTrack: !player.isTv && Boolean(supportedFeatures & 16),
        canNextTrack: !player.isTv && Boolean(supportedFeatures & 32),
        canTurnOff,
        volumeEntityId,
        volumeTargetLabel,
        volumePercent,
        isMuted,
        canVolumeSet,
        canVolume,
        canMute,
        statusLabel,
        progressPercent,
      };
    };

    const widgetPlayers = sortedPlayers.slice(0, 2).map(buildMediaWidgetPlayer);
    const primaryWidgetPlayer = widgetPlayers[0];

    let title = rawItem.name || translate("live.playing_now", language);
    let subtitle = translate("live.media_active_count", language, { count: activePlayers.length });
    if (activePlayers.length === 1) {
      const singlePlayer = activePlayers[0];
      title = singlePlayer.friendlyName || title;
      if (singlePlayer.mediaTitle) {
        subtitle = singlePlayer.isPaused
          ? `${translate("live.media_paused", language)} · ${singlePlayer.mediaTitle}`
          : String(singlePlayer.mediaTitle);
      } else if (singlePlayer.isPaused) {
        subtitle = translate("live.media_paused", language);
      } else if (singlePlayer.isTvOn) {
        subtitle = translate("live.media_on", language);
      } else {
        subtitle = translate("live.media_playing", language);
      }
    }

    const hasActivelyPlayingPlayer = activePlayers.some(
      (player) => player.isPlaying || player.isBuffering || player.isTvOn
    );

    return {
      name: title,
      subtitle,
      icon: rawItem.icon || (primaryPlayer.isTv ? "mdi:television" : "mdi:speaker-play"),
      color: "green",
      isActive: true,
      pausedExpiresAt,
      defaultBentoSize: hasActivelyPlayingPlayer ? "2x2" : "2x1",
      bentoWidget: {
        type: "active_media",
        ...primaryWidgetPlayer,
        players: widgetPlayers,
        totalPlayers: activePlayers.length,
        extraCount: Math.max(0, activePlayers.length - 1),
        extraDeckCount: Math.max(0, activePlayers.length - widgetPlayers.length),
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#active-media",
      },
      holdAction: {
        type: "pause_all_media",
        entityIds: activeIds,
      },
    };
  }

  if (kind === "energy_price") {
    const priceEntityId = rawItem.entity;
    if (!priceEntityId || !hass.states[priceEntityId]) {
      return null;
    }
    const priceState = hass.states[priceEntityId];
    const unit = priceState.attributes?.unit_of_measurement || "";
    const formattedPrice = formatPriceValue(priceState.state, unit);
    const levelEntityId = rawItem.price_level_entity;
    const levelValue = levelEntityId
      ? String(hass.states[levelEntityId]?.state || "").toLowerCase()
      : "";
    const inCheapestWindowEntityId = rawItem.in_cheapest_window_entity;
    const cheapestWindowEntityId = rawItem.cheapest_window_entity;
    const isInCheapestWindow =
      Boolean(
        inCheapestWindowEntityId && hass.states[inCheapestWindowEntityId]?.state === "on"
      ) ||
      Boolean(
        cheapestWindowEntityId &&
          hass.states[cheapestWindowEntityId]?.attributes?.is_active_now === true
      );

    const levelVisuals = {
      low: { color: "green", icon: "mdi:leaf", isActive: true },
      medium: { color: "amber", icon: "mdi:flash", isActive: false },
      high: { color: "red", icon: "mdi:flash-alert", isActive: true },
      extreme: { color: "purple", icon: "mdi:alert-octagon", isActive: true },
    };
    const visual = isInCheapestWindow
      ? { color: "green", icon: "mdi:leaf", isActive: true }
      : levelVisuals[levelValue] || {
          color: "primary",
          icon: "mdi:flash",
          isActive: false,
        };

    let subtitle = translate("live.energy_price", language);
    if (isInCheapestWindow) {
      subtitle = translate("live.cheapest_window_now", language);
    } else if (levelValue === "low") {
      subtitle = translate("live.cheap_now", language);
    } else {
      const cheapestWindowRaw =
        cheapestWindowEntityId && hass.states[cheapestWindowEntityId]
          ? String(hass.states[cheapestWindowEntityId]?.attributes?.time_window || "").trim()
          : "";
      const windowTimeMatch = cheapestWindowRaw.match(/(\d{1,2}:\d{2})/);
      if (windowTimeMatch) {
        subtitle = translate("live.cheapest_window_at", language, {
          time: windowTimeMatch[1],
        });
      } else if (
        rawItem.remaining_lowest_entity &&
        hass.states[rawItem.remaining_lowest_entity]
      ) {
        const lowestWindowRaw = String(
          hass.states[rawItem.remaining_lowest_entity]?.attributes?.time_window || ""
        ).trim();
        const timeMatch = lowestWindowRaw.match(/(\d{1,2}:\d{2})/);
        if (timeMatch) {
          subtitle = translate("live.lowest_at", language, {
            time: timeMatch[1],
          });
        }
      }
    }

    const sparklineSlots = extractUpcomingPriceSlots(hass, priceEntityId, { maxHours: 14 });
    const hasSparkline = sparklineSlots.length >= 4;
    const axisSummary = hasSparkline ? summarizeSparklineSlots(sparklineSlots) : null;

    return {
      name: rawItem.name || formattedPrice,
      subtitle,
      icon: visual.icon,
      color: visual.color,
      isActive: visual.isActive,
      defaultBentoSize: hasSparkline ? "1x2" : "1x1",
      canPromoteTo2x2: hasSparkline,
      bentoWidget: hasSparkline
        ? {
            type: "energy_price",
            formattedPrice,
            isCheapNow: isInCheapestWindow || levelValue === "low",
            label: translate("live.energy_price", language),
            slots: sparklineSlots,
            axisSummary,
          }
        : {
            type: "energy_price",
            formattedPrice,
            isCheapNow: isInCheapestWindow || levelValue === "low",
            label: translate("live.energy_price", language),
            slots: [],
            axisSummary: null,
          },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#energy",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "energy",
      },
    };
  }

  if (kind === "covers") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const allAssumedState = candidateIds.every(
      (entityId) => hass.states[entityId]?.attributes?.assumed_state === true
    );
    if (allAssumedState) {
      return {
        name: rawItem.name || translate("live.blinds", language),
        subtitle: translate("live.blinds_count", language, { count: candidateIds.length }),
        icon: "mdi:blinds",
        color: "blue",
        isActive: false,
        defaultBentoSize: "1x1",
        bentoWidget: {
          type: "covers",
          canControl: true,
          allEntities: candidateIds,
          openEntities: candidateIds,
          roomsPreview: "",
        },
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "#covers",
        },
        holdAction: {
          type: "service",
          performAction: "cover.close_cover",
          target: { entity_id: candidateIds },
          confirmationText: translate("confirm.close_all_blinds", language),
        },
      };
    }
    const openIds = candidateIds.filter((entityId) => {
      const stateValue = hass.states[entityId]?.state;
      return stateValue === "open" || stateValue === "opening";
    });
    const hasOpen = openIds.length > 0;
    const openRoomNames = [];
    const seenCoverAreas = new Set();
    for (const cid of openIds) {
      const aid = resolveEntityAreaWithParents(hass, hass.entities?.[cid]);
      if (aid && !seenCoverAreas.has(aid)) {
        seenCoverAreas.add(aid);
        const aName = String(hass.areas?.[aid]?.name || "").trim();
        if (aName) openRoomNames.push(aName);
      }
    }
    return {
      name: rawItem.name || translate("live.blinds", language),
      subtitle: hasOpen
        ? translate("live.blinds_open_count", language, { count: openIds.length })
        : translate("live.blinds_all_closed", language),
      icon: hasOpen ? "mdi:blinds-open" : "mdi:blinds",
      color: hasOpen ? "blue" : "neutral",
      isActive: hasOpen,
      defaultBentoSize: hasOpen ? "2x1" : "1x1",
      bentoWidget: {
        type: "covers",
        canControl: true,
        allEntities: candidateIds,
        openEntities: hasOpen ? openIds : candidateIds,
        roomsPreview: openRoomNames.slice(0, 2).join(", "),
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#covers",
      },
      holdAction: {
        type: "service",
        performAction: hasOpen ? "cover.close_cover" : "cover.open_cover",
        target: { entity_id: hasOpen ? openIds : candidateIds },
        confirmationText: translate(
          hasOpen ? "confirm.close_all_blinds" : "confirm.open_all_blinds",
          language
        ),
      },
    };
  }

  if (kind === "heating") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const heatingIds = candidateIds.filter(
      (entityId) => hass.states[entityId]?.attributes?.hvac_action === "heating"
    );
    if (heatingIds.length === 0) {
      return null;
    }
    const unit = hass.config?.unit_system?.temperature || "°C";
    const heatingRooms = heatingIds.map((hid) => {
      const entityEntry = hass.entities?.[hid];
      const areaId = resolveEntityAreaWithParents(hass, entityEntry);
      const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      const displayName = areaName || resolveEntityDisplayName(hass, hid, areaName) || hid;
      const curT = Number(hass.states[hid]?.attributes?.current_temperature);
      const tgtT = Number(hass.states[hid]?.attributes?.temperature);
      const curText = Number.isFinite(curT) ? `${curT.toFixed(1)}°` : "";
      const tgtText = Number.isFinite(tgtT)
        ? `${tgtT.toFixed(Number.isInteger(tgtT) ? 0 : 1)} ${unit}`
        : "";
      return {
        name: displayName,
        tempSummary: curText && tgtText ? `${curText} → ${tgtText}` : tgtText || curText,
      };
    });
    const heatingBentoWidget = {
      type: "heating",
      isHeating: true,
      kpiText:
        heatingIds.length === 1
          ? heatingRooms[0].tempSummary || translate("live.heating_active", language)
          : translate("live.heating_rooms_count", language, { count: heatingIds.length }),
      metaText: heatingRooms.slice(0, 2).map((r) => r.name).join(", "),
      heatingRooms,
    };
    if (heatingIds.length === 1) {
      const singleHeatingId = heatingIds[0];
      return {
        name: heatingRooms[0].name || rawItem.name || translate("live.heating", language),
        subtitle: [translate("live.heating_active", language), heatingRooms[0].tempSummary]
          .filter(Boolean)
          .join(" · "),
        icon: "mdi:fire",
        color: "red",
        isActive: true,
        defaultBentoSize: "1x1",
        bentoWidget: heatingBentoWidget,
        tapAction: {
          type: "navigate",
          navigationPath: rawItem.navigation_path || "climate",
        },
        holdAction: {
          type: "more-info",
          entityId: singleHeatingId,
        },
      };
    }
    return {
      name: rawItem.name || translate("live.heating", language),
      subtitle: translate("live.heating_rooms_count", language, { count: heatingIds.length }),
      icon: "mdi:fire",
      color: "red",
      isActive: true,
      defaultBentoSize: "1x2",
      bentoWidget: heatingBentoWidget,
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "climate",
      },
    };
  }


  return undefined;
}
