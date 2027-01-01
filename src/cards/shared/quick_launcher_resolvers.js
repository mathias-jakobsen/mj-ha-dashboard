/**
 * Pure domain resolvers for `custom:mj-quick-launcher-card` ("Right now" Bento & launcher tiles).
 * Extracted from `mj-quick-launcher-card.js` so all 22 live tile kinds stay modular and unit-testable.
 */

import { readEffectiveCardPref } from "./dashboard_prefs_sync.js";
import { resolveTvVolumeTarget } from "./music_playback.js";
import {
  buildWeatherAlertFingerprint,
  clearAttentionPrefix,
  registerActiveAttention,
} from "../../strategy/helpers/attention_seen.js";
import { resolveCalendarAgenda } from "../../strategy/helpers/calendar.js";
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
import {
  buildSystemAttentionFingerprint,
  evaluateSystemAttentionSnapshot,
  isHassAdminUser,
} from "../../strategy/helpers/system_health.js";
import { resolveSensorEffectiveAreaId } from "../../strategy/helpers/integrations.js";
import { localizeAreaName } from "../../strategy/helpers/localization.js";
import {
  ensureTodoItemsCached,
  resolveTodoPreview,
  resolveVisibleTodoEntitiesForUser,
} from "../../strategy/helpers/todo.js";
import { resolveTvAppPresentation } from "../../strategy/helpers/tv_apps.js";
import {
  evaluateVehicleClimateZoneEligibility,
  formatVehicleTemperature,
  getVehiclePreheatTriggeredMs,
  isAnyResidentHomeOrNearVehicle,
  isVehiclePreheatActive,
  readSavedVehiclePreheatTemp,
  resolveVehiclePlugAndChargeState,
  resolveVehiclePreheatCapabilities,
} from "../../strategy/helpers/vehicles.js";
import {
  collectHomeRelevantWeatherAlerts,
  ensureWeatherForecastsCached,
  getAlertIcon,
  getAlertLevelStyle,
  resolveWeatherConditionIcon,
  resolveWeatherTileForecast,
} from "../../strategy/helpers/weather.js";
import {
  getDeviceHierarchy as getDeviceChainForId,
  isRotatableFanIcon,
  isTimestampWithinMinutes,
  resolveEntityDisplayName,
} from "./ui_helpers.js";

function resolveEntityAreaWithParents(hass, entityEntry, entityId = "") {
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  const chain = getDeviceChainForId(hass, entityEntry?.device_id);
  const deviceAreaId = chain.find((dev) => dev.area_id)?.area_id || null;
  if (deviceAreaId) {
    return deviceAreaId;
  }
  return entityId ? resolveSensorEffectiveAreaId(hass, entityId) : null;
}

const METRIC_SUFFIX_PATTERNS_BY_CLASS = {
  humidity:
    /[\s·\-–—:]*(?:relative\s+humidity|humidity|luftfugtighed|fugtighed|fugt)(?:\s+sensor)?$/i,
  carbon_dioxide:
    /[\s·\-–—:]*(?:carbon\s+dioxide|kuldioxid|co2)(?:\s+sensor)?$/i,
  pm25: /[\s·\-–—:]*(?:pm\s*2\.?5|particulate(?:\s+matter)?|finpartikler)(?:\s+sensor)?$/i,
  aqi: /[\s·\-–—:]*(?:air\s+quality(?:\s+index)?|luftkvalitet|aqi)(?:\s+sensor)?$/i,
  temperature: /[\s·\-–—:]*(?:temperature|temperatur|temp\.?)(?:\s+sensor)?$/i,
};

/**
 * Strips redundant metric suffixes from a sensor's friendly name when the tile subtitle
 * already displays that metric (e.g. `"Bathroom Humidity"` + `"76% humidity"` -> `"Bathroom"`).
 *
 * @param {string} rawName - Original sensor friendly name.
 * @param {string} [deviceClass=""] - Home Assistant sensor `device_class`.
 * @returns {string} Cleaned title without redundant metric wording.
 */
export function stripRedundantMetricSuffix(rawName, deviceClass = "") {
  const trimmed = String(rawName || "").trim();
  if (!trimmed) {
    return "";
  }
  const pattern = METRIC_SUFFIX_PATTERNS_BY_CLASS[String(deviceClass || "").toLowerCase()];
  if (!pattern) {
    return trimmed;
  }
  const cleaned = trimmed.replace(pattern, "").trim();
  return cleaned.length >= 2 ? cleaned : trimmed;
}

/**
 * Resolves a clean, non-redundant tile title and effective area ID for sensor-driven
 * Right now Bento tiles (such as high humidity or CO2 alerts) — working identically both
 * with Dynamic Areas aggregate sensors (`scope_type: "area"` + `scope_id`) and standard
 * standalone Home Assistant sensors.
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string} sensorId - Sensor entity ID.
 * @param {string} deviceClass - Sensor `device_class`.
 * @param {string} fallbackTitle - Localized generic fallback title.
 * @param {string} [language="en"] - Active UI language.
 * @returns {{ areaId: string|null, title: string }}
 */
export function resolveRightNowSensorTileTitle(
  hass,
  sensorId,
  deviceClass,
  fallbackTitle,
  language = "en",
  optionsOrConfig = null
) {
  const entityEntry = hass?.entities?.[sensorId];
  const areaId = resolveEntityAreaWithParents(hass, entityEntry, sensorId);
  const areaEntry = areaId ? hass?.areas?.[areaId] : null;
  if (areaEntry?.name) {
    const localized =
      localizeAreaName(areaEntry, optionsOrConfig || {}, language) || areaEntry.name;
    return { areaId, title: String(localized).trim() };
  }
  const rawFriendly = String(hass?.states?.[sensorId]?.attributes?.friendly_name || "").trim();
  const stripped = stripRedundantMetricSuffix(rawFriendly, deviceClass);
  return { areaId: areaId || null, title: stripped || fallbackTitle };
}

export function isQuickLauncherEntityVisible(hass, entityId, excludedSet) {
  if (!entityId || excludedSet.has(entityId)) {
    return false;
  }
  if (!hass?.states?.[entityId]) {
    return false;
  }
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry) {
    if (
      entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null
    ) {
      return false;
    }
    if (entityEntry.device_id) {
      const chain = getDeviceChainForId(hass, entityEntry.device_id);
      if (chain.some((dev) => dev.disabled_by != null)) {
        return false;
      }
    }
  }
  return true;
}

function formatPriceValue(rawState, unit) {
  const numericValue = Number(rawState);
  if (Number.isNaN(numericValue)) {
    return String(rawState ?? "");
  }
  const formatted = numericValue.toFixed(2);
  return unit ? `${formatted} ${unit}` : formatted;
}

function formatShortTime(isoDateString) {
  if (!isoDateString) {
    return "";
  }
  const parsed = new Date(isoDateString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function resolveQuickLauncherDynamicItem(host, rawItem, language, excludedSet, translate) {
  const isEntityVisible = isQuickLauncherEntityVisible;
  const hass = host._hass;
  if (!hass?.states) {
    return null;
  }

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

  if (kind === "cameras") {
    const cameraIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (cameraIds.length === 0) {
      registerActiveAttention("cameras", "", host._attentionSourceId);
      return null;
    }
    const detectionIds = (rawItem.detection_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const activeDetectionIds = detectionIds.filter(
      (entityId) => hass.states[entityId]?.state === "on"
    );
    const activeDetectionDevices = new Set(
      activeDetectionIds.map((id) => hass.entities?.[id]?.device_id).filter(Boolean)
    );
    const hasDetection = activeDetectionIds.length > 0;
    const detectionFingerprint = hasDetection ? activeDetectionIds.slice().sort().join(",") : "";
    registerActiveAttention("cameras", detectionFingerprint, host._attentionSourceId);
    const resolvedNavPath =
      rawItem.navigation_path !== undefined ? rawItem.navigation_path : "#cameras";
    const resolvedHoldPath =
      rawItem.hold_navigation_path !== undefined ? rawItem.hold_navigation_path : "security";
    let cameraSubtitle = translate("live.cameras_count", language, { count: cameraIds.length });
    if (hasDetection) {
      if (activeDetectionIds.length === 1) {
        const singleDetectId = activeDetectionIds[0];
        const detectEntry = hass.entities?.[singleDetectId];
        const detectAreaId = resolveEntityAreaWithParents(hass, detectEntry);
        const detectAreaName =
          detectAreaId && hass.areas?.[detectAreaId]?.name ? hass.areas[detectAreaId].name : "";
        const detectLabel =
          detectAreaName || resolveEntityDisplayName(hass, singleDetectId, "", { preferDeviceName: true });
        cameraSubtitle = detectLabel
          ? `${translate("live.camera_activity", language)} · ${detectLabel}`
          : translate("live.camera_activity", language);
      } else {
        cameraSubtitle = translate("live.camera_activity", language);
      }
    }
    const cameraCards = cameraIds
      .map((camId) => {
        const camState = hass.states?.[camId];
        const camEntry = hass.entities?.[camId];
        const camAreaId = resolveEntityAreaWithParents(hass, camEntry);
        const camAreaName = camAreaId ? hass.areas?.[camAreaId]?.name || "" : "";
        const hasCamActivity = Boolean(
          camEntry?.device_id && activeDetectionDevices.has(camEntry.device_id)
        );
        const stateStr = String(camState?.state || "").toLowerCase();
        const isOnline = stateStr !== "" && stateStr !== "unavailable" && stateStr !== "unknown";
        return {
          entityId: camId,
          name:
            camAreaName ||
            resolveEntityDisplayName(hass, camId, "", { preferDeviceName: true }) ||
            camId,
          pictureUrl: isOnline ? camState?.attributes?.entity_picture || "" : "",
          hasActivity: hasCamActivity,
          isOnline,
        };
      })
      .sort(
        (a, b) =>
          (b.hasActivity ? 1 : 0) - (a.hasActivity ? 1 : 0) ||
          (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0)
      );
    const onlineCamCount = cameraCards.filter((cam) => cam.isOnline).length;
    if (!hasDetection) {
      if (onlineCamCount === 0) {
        cameraSubtitle = translate("live.cameras_offline", language);
      } else if (onlineCamCount < cameraCards.length) {
        cameraSubtitle = translate("live.cameras_online_ratio", language, {
          online: onlineCamCount,
          total: cameraCards.length,
        });
      } else {
        cameraSubtitle = translate("live.cameras_count", language, { count: onlineCamCount });
      }
    }

    return {
      name: rawItem.name || translate("live.cameras", language),
      subtitle: cameraSubtitle,
      icon: "mdi:cctv",
      color: hasDetection ? "red" : "indigo",
      isActive: hasDetection,
      defaultBentoSize: hasDetection ? "2x2" : "1x2",
      bentoWidget: {
        type: "cameras",
        hasActivity: hasDetection,
        activityLabel: translate("live.camera_activity", language),
        cameras: cameraCards.slice(0, 2),
      },
      attentionKey: hasDetection ? "cameras" : "",
      attentionFingerprint: detectionFingerprint,
      tapAction: resolvedNavPath
        ? {
            type: "navigate",
            navigationPath: resolvedNavPath,
          }
        : undefined,
      holdAction: resolvedHoldPath
        ? {
            type: "navigate",
            navigationPath: resolvedHoldPath,
          }
        : undefined,
    };
  }

  if (kind === "vehicles_attention") {
    const vehicleSpecs = Array.isArray(rawItem.vehicles) ? rawItem.vehicles : [];
    const defaultLowBattery = Number(rawItem.low_battery_threshold ?? 35);
    const minClimateZoneMinutes = Math.max(0, Number(rawItem.climate_min_zone_minutes ?? 10));
    const minClimateZoneMs = minClimateZoneMinutes * 60 * 1000;
    const priceLevelValue = rawItem.price_level_entity
      ? String(hass.states[rawItem.price_level_entity]?.state || "").toLowerCase()
      : "";
    const isInCheapestWindow = Boolean(
      rawItem.in_cheapest_window_entity &&
        hass.states[rawItem.in_cheapest_window_entity]?.state === "on"
    );
    const isCheapPowerNow = priceLevelValue === "low" || isInCheapestWindow;
    const nowMs = Date.now();
    const maxEtaHorizonMs = 6 * 60 * 60 * 1000;
    const attentionMatches = [];
    let soonestClimateZoneExpiryMs = 0;

    for (const vehicleSpec of vehicleSpecs) {
      const chargingId = vehicleSpec.charging;
      const climateId = vehicleSpec.climate;
      const lockId = vehicleSpec.lock;
      const openSensors = vehicleSpec.doors_windows || [];
      const locationId = vehicleSpec.location;
      const plugId = vehicleSpec.plug;
      const batteryId = vehicleSpec.battery;
      const minChargeLimitId = vehicleSpec.charge_limit_min;
      const etaId = vehicleSpec.time_to_arrival;
      const distanceId = vehicleSpec.distance_to_arrival;

      const { isCharging, isPluggedIn } = resolveVehiclePlugAndChargeState(hass, {
        plugEntityId: plugId,
        chargingEntityId: chargingId,
        isEntityAvailable: (entityId) => isEntityVisible(hass, entityId, excludedSet),
      });
      const isRawClimateOn =
        climateId &&
        isEntityVisible(hass, climateId, excludedSet) &&
        !["off", "unavailable", "unknown"].includes(hass.states[climateId]?.state);
      let isClimateOn = false;
      if (isRawClimateOn) {
        const climateZoneEligibility = evaluateVehicleClimateZoneEligibility(
          hass,
          locationId && isEntityVisible(hass, locationId, excludedSet) ? locationId : null,
          minClimateZoneMs,
          nowMs
        );
        if (climateZoneEligibility.isEligible) {
          isClimateOn = true;
        } else if (
          climateZoneEligibility.expiresAtMs > 0 &&
          (soonestClimateZoneExpiryMs === 0 ||
            climateZoneEligibility.expiresAtMs < soonestClimateZoneExpiryMs)
        ) {
          soonestClimateZoneExpiryMs = climateZoneEligibility.expiresAtMs;
        }
      }
      const isUnlocked =
        lockId &&
        isEntityVisible(hass, lockId, excludedSet) &&
        hass.states[lockId]?.state === "unlocked";
      const hasOpenDoorOrWindow = openSensors.some(
        (sensorId) =>
          isEntityVisible(hass, sensorId, excludedSet) && hass.states[sensorId]?.state === "on"
      );

      const locationState =
        locationId && hass.states[locationId] ? String(hass.states[locationId].state) : null;
      const isHome = locationState === null || locationState === "home";

      let etaLabel = null;
      if (!isHome && etaId && isEntityVisible(hass, etaId, excludedSet)) {
        const etaRaw = hass.states[etaId]?.state;
        if (etaRaw && !["unknown", "unavailable", "none", ""].includes(String(etaRaw).toLowerCase())) {
          const etaMs = new Date(etaRaw).getTime();
          if (!Number.isNaN(etaMs) && etaMs > nowMs && etaMs - nowMs <= maxEtaHorizonMs) {
            const etaTimeText = formatShortTime(etaRaw);
            let distText = "";
            if (distanceId && isEntityVisible(hass, distanceId, excludedSet)) {
              const distVal = Number(hass.states[distanceId]?.state);
              const distUnit = hass.states[distanceId]?.attributes?.unit_of_measurement || "km";
              if (!Number.isNaN(distVal) && distVal > 0) {
                distText = `${Math.round(distVal)} ${distUnit}`;
              }
            }
            etaLabel = distText
              ? translate("live.vehicle_eta_distance", language, {
                  time: etaTimeText,
                  distance: distText,
                })
              : translate("live.vehicle_eta", language, { time: etaTimeText });
          }
        }
      }

      let lowBatteryLevel = null;
      if (isHome && !isPluggedIn && batteryId && isEntityVisible(hass, batteryId, excludedSet)) {
        const parsedBattery = Number(hass.states[batteryId]?.state);
        const minTargetVal =
          minChargeLimitId && hass.states[minChargeLimitId]
            ? Number(hass.states[minChargeLimitId].state)
            : NaN;
        const effectiveThreshold = !Number.isNaN(minTargetVal)
          ? Math.max(defaultLowBattery, minTargetVal)
          : defaultLowBattery;
        if (!Number.isNaN(parsedBattery) && parsedBattery > 0 && parsedBattery < effectiveThreshold) {
          lowBatteryLevel = Math.round(parsedBattery);
        }
      }

      if (hasOpenDoorOrWindow) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "open",
          reason: translate("live.vehicle_open", language),
          color: "red",
          lockId: null,
        });
      } else if (isUnlocked) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "unlocked",
          reason: translate("live.vehicle_unlocked", language),
          color: "orange",
          lockId,
        });
      } else if (isCharging) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "charging",
          reason: translate("live.vehicle_charging", language),
          color: "green",
          lockId: null,
        });
      } else if (isClimateOn) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "climate",
          reason: translate("live.vehicle_climate_on", language),
          color: "blue",
          lockId: null,
        });
      } else if (etaLabel) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "eta",
          reason: etaLabel,
          color: "indigo",
          lockId: null,
        });
      } else if (lowBatteryLevel !== null) {
        attentionMatches.push({
          vehicleSpec,
          reasonType: "low_battery",
          reason: translate(
            isCheapPowerNow ? "live.vehicle_plug_in_cheap" : "live.vehicle_plug_in",
            language,
            { level: lowBatteryLevel }
          ),
          color: isCheapPowerNow ? "green" : "amber",
          lockId: null,
        });
      }
    }

    host._syncVehicleClimateExpiryTimer(soonestClimateZoneExpiryMs);

    if (attentionMatches.length === 0) {
      registerActiveAttention("vehicles_attention", "", host._attentionSourceId);
      return null;
    }

    const urgentVehicleTokens = attentionMatches
      .filter((entry) => entry.color === "red" || entry.color === "orange")
      .map((entry) => `${entry.vehicleSpec.slug}:${entry.color}:${entry.reason}`)
      .sort();
    const vehicleAttentionFingerprint = urgentVehicleTokens.join("|");
    registerActiveAttention(
      "vehicles_attention",
      vehicleAttentionFingerprint,
      host._attentionSourceId
    );

    const firstMatch = attentionMatches[0];
    const isSingle = attentionMatches.length === 1;
    let vehicleBentoWidget = null;
    let vehicleBentoSize = "2x1";

    if (isSingle) {
      const spec = firstMatch.vehicleSpec;
      const rawBattery =
        spec.battery && isEntityVisible(hass, spec.battery, excludedSet)
          ? Number(hass.states[spec.battery]?.state)
          : Number.NaN;
      const rawLimitMax =
        spec.charge_limit_max && hass.states?.[spec.charge_limit_max]
          ? Number(hass.states[spec.charge_limit_max]?.state)
          : Number.NaN;
      const isChargingMatch = firstMatch.reasonType === "charging";
      const isEtaMatch = firstMatch.reasonType === "eta";
      const isLowBatteryMatch = firstMatch.reasonType === "low_battery";

      if (Number.isFinite(rawBattery) && (isChargingMatch || isEtaMatch)) {
        const telemetryParts = [];
        if (isChargingMatch && spec.charge_power && hass.states?.[spec.charge_power]) {
          const pwrVal = Number(hass.states[spec.charge_power]?.state);
          const pwrUnit = hass.states[spec.charge_power]?.attributes?.unit_of_measurement || "kW";
          if (Number.isFinite(pwrVal) && pwrVal > 0) {
            telemetryParts.push(`${pwrVal.toFixed(1)} ${pwrUnit}`);
          }
        }
        if (isChargingMatch && spec.charge_time && hass.states?.[spec.charge_time]) {
          const ctRaw = String(hass.states[spec.charge_time]?.state || "").trim();
          if (ctRaw && !["unknown", "unavailable", "0", "none"].includes(ctRaw.toLowerCase())) {
            const ctUnit = hass.states[spec.charge_time]?.attributes?.unit_of_measurement || "";
            telemetryParts.push(ctUnit ? `${ctRaw} ${ctUnit}` : ctRaw);
          }
        }
        if (spec.range && hass.states?.[spec.range]) {
          const rngVal = Number(hass.states[spec.range]?.state);
          const rngUnit = hass.states[spec.range]?.attributes?.unit_of_measurement || "km";
          if (Number.isFinite(rngVal) && rngVal > 0) {
            telemetryParts.push(`${Math.round(rngVal)} ${rngUnit}`);
          }
        }
        vehicleBentoSize = "2x2";
        vehicleBentoWidget = {
          type: "vehicle_active",
          batteryPercent: Math.round(rawBattery),
          targetPercent: Number.isFinite(rawLimitMax) ? Math.round(rawLimitMax) : null,
          isCharging: isChargingMatch,
          lockEntityId: firstMatch.lockId || null,
          rightText: telemetryParts.slice(0, 2).join(" · "),
        };
      } else if (firstMatch.lockId || Number.isFinite(rawBattery)) {
        if (isLowBatteryMatch && Number.isFinite(rawBattery)) {
          vehicleBentoSize = "1x2";
        }
        vehicleBentoWidget = {
          type: "vehicle_active",
          batteryPercent: Number.isFinite(rawBattery) ? Math.round(rawBattery) : null,
          targetPercent: Number.isFinite(rawLimitMax) ? Math.round(rawLimitMax) : null,
          isCharging: isChargingMatch,
          lockEntityId: firstMatch.lockId || null,
          rightText: "",
        };
      }
    } else {
      vehicleBentoSize = "1x2";
      const vehicleRows = attentionMatches.slice(0, 3).map((entry) => {
        const entrySpec = entry.vehicleSpec;
        const rawEntryBattery =
          entrySpec.battery && isEntityVisible(hass, entrySpec.battery, excludedSet)
            ? Number(hass.states[entrySpec.battery]?.state)
            : Number.NaN;
        const isChargingEntry = entry.reason === translate("live.vehicle_charging", language);
        const shortStatus =
          isChargingEntry && Number.isFinite(rawEntryBattery)
            ? `${Math.round(rawEntryBattery)}%`
            : entry.reason;
        const rowTone =
          entry.color === "red"
            ? "red"
            : entry.color === "orange"
              ? "orange"
              : entry.color === "green"
                ? "green"
                : "blue";
        return {
          icon: entrySpec.icon || "mdi:car-electric",
          label: entrySpec.name,
          count: shortStatus,
          tone: rowTone,
        };
      });
      vehicleBentoWidget = {
        type: "vehicle_multi",
        rows: vehicleRows,
      };
    }

    return {
      name: isSingle
        ? firstMatch.vehicleSpec.name
        : translate("live.vehicles_attention_count", language, {
            count: attentionMatches.length,
          }),
      subtitle: isSingle
        ? firstMatch.reason
        : attentionMatches.map((entry) => entry.reason).join(" · "),
      icon: firstMatch.vehicleSpec.icon || "mdi:car-electric",
      color: firstMatch.color,
      isActive: true,
      defaultBentoSize: vehicleBentoSize,
      bentoWidget: vehicleBentoWidget,
      attentionKey: vehicleAttentionFingerprint ? "vehicles_attention" : "",
      attentionFingerprint: vehicleAttentionFingerprint,
      tapAction: {
        type: "navigate",
        navigationPath: isSingle ? `vehicle_${firstMatch.vehicleSpec.slug}` : "vehicles",
      },
      holdAction:
        isSingle && firstMatch.lockId
          ? {
              type: "service",
              performAction: "lock.lock",
              target: { entity_id: firstMatch.lockId },
            }
          : undefined,
    };
  }

  if (kind === "vehicle_preheat") {
    const weatherId = rawItem.weather_entity;
    const threshold = Number(rawItem.temp_threshold ?? 5);
    const weatherState = weatherId ? hass.states[weatherId] : null;
    const outdoorTemp = Number(weatherState?.attributes?.temperature);
    if (!weatherState || Number.isNaN(outdoorTemp) || outdoorTemp >= threshold) {
      return null;
    }

    // Contextual relevance: only show on Home during morning departure window OR within N minutes before a timed calendar event.
    const parseMinutes = (hhmm, fallbackMinutes) => {
      const match = String(hhmm || "").match(/^(\d{1,2}):(\d{2})$/);
      if (!match) {
        return fallbackMinutes;
      }
      return Number(match[1]) * 60 + Number(match[2]);
    };
    const nowDate = new Date();
    const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
    const morningStartMin = parseMinutes(rawItem.morning_start, 5 * 60 + 30);
    const morningEndMin = parseMinutes(rawItem.morning_end, 9 * 60 + 30);
    const isMorningWindow = nowMinutes >= morningStartMin && nowMinutes <= morningEndMin;

    const calendarWindowMs = Number(rawItem.calendar_window_minutes ?? 90) * 60 * 1000;
    const calendarIds = (rawItem.calendar_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const nowMs = nowDate.getTime();
    let upcomingEventTimeLabel = null;
    let soonestUpcomingMs = Infinity;

    for (const calendarId of calendarIds) {
      const calState = hass.states[calendarId];
      if (!calState || calState.attributes?.all_day === true) {
        continue;
      }
      const startTimeRaw = String(calState.attributes?.start_time || "");
      if (!startTimeRaw || startTimeRaw.length <= 10) {
        continue;
      }
      const parsedStartMs = new Date(startTimeRaw).getTime();
      if (
        !Number.isNaN(parsedStartMs) &&
        parsedStartMs >= nowMs &&
        parsedStartMs - nowMs <= calendarWindowMs &&
        parsedStartMs < soonestUpcomingMs
      ) {
        soonestUpcomingMs = parsedStartMs;
        const startDate = new Date(parsedStartMs);
        upcomingEventTimeLabel = `${String(startDate.getHours()).padStart(2, "0")}:${String(
          startDate.getMinutes()
        ).padStart(2, "0")}`;
      }
    }

    if (!isMorningWindow && !upcomingEventTimeLabel) {
      return null;
    }

    const cooldownMinutes = Number(rawItem.preheat_cooldown_minutes ?? 15);
    const vehicleSpecs = Array.isArray(rawItem.vehicles) ? rawItem.vehicles : [];
    const eligibleVehicleEntries = [];
    for (const vehicleSpec of vehicleSpecs) {
      const visibleClimate =
        vehicleSpec.climate && isEntityVisible(hass, vehicleSpec.climate, excludedSet)
          ? vehicleSpec.climate
          : null;
      const visibleButton =
        vehicleSpec.preheat_button && isEntityVisible(hass, vehicleSpec.preheat_button, excludedSet)
          ? vehicleSpec.preheat_button
          : null;
      const visibleHvac =
        vehicleSpec.hvac_binary && isEntityVisible(hass, vehicleSpec.hvac_binary, excludedSet)
          ? vehicleSpec.hvac_binary
          : null;
      const capabilities = resolveVehiclePreheatCapabilities(hass, {
        deviceId: vehicleSpec.device_id || null,
        climateEntityId: visibleClimate,
        preheatButtonEntityId: visibleButton,
        hvacEntityId: visibleHvac,
      });
      if (!capabilities.canPreheat) {
        continue;
      }
      const vehicleKey =
        capabilities.deviceId ||
        visibleClimate ||
        visibleButton ||
        visibleHvac ||
        vehicleSpec.slug ||
        vehicleSpec.name;
      // Skip vehicles that are already preheating (active climate, active HVAC, or active button/service cooldown).
      if (
        isVehiclePreheatActive({
          climateStateObj: visibleClimate ? hass.states[visibleClimate] : null,
          hvacStateObj: visibleHvac ? hass.states[visibleHvac] : null,
          preheatButtonStateObj: visibleButton ? hass.states[visibleButton] : null,
          lastTriggeredMs: getVehiclePreheatTriggeredMs(vehicleKey),
          cooldownMinutes,
        })
      ) {
        continue;
      }
      const locationState =
        vehicleSpec.location && hass.states[vehicleSpec.location]
          ? String(hass.states[vehicleSpec.location].state || "").trim().toLowerCase()
          : "home";
      if (vehicleSpec.location && hass.states[vehicleSpec.location] && locationState !== "home") {
        continue;
      }
      if (!isAnyResidentHomeOrNearVehicle(hass, locationState, excludedSet)) {
        continue;
      }
      eligibleVehicleEntries.push({
        spec: vehicleSpec,
        capabilities,
        vehicleKey,
      });
    }

    if (eligibleVehicleEntries.length === 0) {
      return null;
    }

    const tempUnit = weatherState.attributes?.temperature_unit || "°C";
    const tempText = `${Number(outdoorTemp.toFixed(1))} ${tempUnit}`;

    let tapAction;
    let singleTempWidgetFields = {};
    if (eligibleVehicleEntries.length === 1) {
      const onlyEntry = eligibleVehicleEntries[0];
      const { spec: onlyVehicle, capabilities, vehicleKey } = onlyEntry;
      const savedTemp = capabilities.supportsTemperature
        ? readSavedVehiclePreheatTemp(
            vehicleKey,
            capabilities.minTemp,
            capabilities.maxTemp,
            capabilities.step
          )
        : null;
      const targetTemp = capabilities.supportsTemperature
        ? savedTemp ?? capabilities.defaultTemp
        : null;
      tapAction = {
        type: "vehicle_preheat",
        vehicleName: onlyVehicle.name,
        vehicleKey,
        capabilities,
        temperature: targetTemp,
      };
      singleTempWidgetFields = {
        supportsTemperature: capabilities.supportsTemperature,
        targetTemp,
        targetTempText:
          targetTemp !== null ? formatVehicleTemperature(targetTemp, capabilities.unit) : "",
        tempUnit: capabilities.unit,
        minTemp: capabilities.minTemp,
        maxTemp: capabilities.maxTemp,
        step: capabilities.step,
        vehicleKey,
      };
    } else {
      tapAction = {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#vehicle-preheat",
      };
    }

    return {
      name:
        eligibleVehicleEntries.length === 1
          ? `${translate("live.preheat_vehicle", language)} · ${eligibleVehicleEntries[0].spec.name}`
          : translate("live.preheat_vehicle", language),
      subtitle: upcomingEventTimeLabel
        ? translate("live.preheat_before_event", language, {
            temp: tempText,
            time: upcomingEventTimeLabel,
          })
        : translate("live.preheat_outside", language, { temp: tempText }),
      icon: "mdi:car-defrost-front",
      color: "blue",
      isActive: true,
      defaultBentoSize: eligibleVehicleEntries.length === 1 ? "2x1" : "1x1",
      bentoWidget: {
        type: "vehicle_preheat",
        preheatSlug:
          eligibleVehicleEntries.length === 1
            ? eligibleVehicleEntries[0].spec.slug || "single"
            : "",
        preheatAction: eligibleVehicleEntries.length === 1 ? tapAction : null,
        ...singleTempWidgetFields,
      },
      tapAction,
      holdAction: {
        type: "navigate",
        navigationPath: "vehicles",
      },
    };
  }

  if (kind === "calendar") {
    const calendarIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (calendarIds.length === 0) {
      return null;
    }

    host._ensureCalendarEventsFresh(calendarIds);
    const agenda = resolveCalendarAgenda(hass, calendarIds, {
      language,
      lookaheadDays: 2,
      maxEvents: 3,
      horizonHours: 18,
      compactToday: true,
    });

    if (agenda.events.length === 0) {
      return null;
    }

    const todoIds = (rawItem.todo_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    let todoCount = 0;
    for (const tid of todoIds) {
      const val = Number(hass.states?.[tid]?.state);
      if (Number.isFinite(val) && val > 0) todoCount += Math.round(val);
    }
    const todoBadge =
      todoCount > 0
        ? todoCount === 1
          ? translate("live.todo_count_one", language)
          : translate("live.todo_count_many", language, { count: todoCount })
        : "";

    const primaryEvent = agenda.events[0];
    const compactSubtitle =
      agenda.extraTodayLabel && primaryEvent.isToday
        ? `${primaryEvent.whenLabel} · ${agenda.extraTodayLabel}`
        : primaryEvent.whenLabel || translate("live.calendar", language);

    return {
      name: primaryEvent.summary,
      subtitle: compactSubtitle,
      icon: "mdi:calendar-clock",
      color: "indigo",
      isActive: Boolean(primaryEvent.isOngoing || (primaryEvent.isToday && primaryEvent.isAllDay)),
      defaultBentoSize: agenda.events.length >= 2 ? "2x2" : "2x1",
      bentoWidget: {
        type: "calendar",
        headerLabel: translate("live.calendar", language),
        events: agenda.events,
        extraTodayLabel: agenda.extraTodayLabel,
        todoBadge,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "calendar",
      },
      holdAction: rawItem.hold_navigation_path
        ? {
            type: "navigate",
            navigationPath: rawItem.hold_navigation_path,
          }
        : undefined,
    };
  }

  if (kind === "indoor_climate") {
    const tempIds = (rawItem.temperature_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const humIds = (rawItem.humidity_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const climateIds = (rawItem.climate_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const temps = [];
    for (const id of tempIds) {
      const val = Number(hass.states[id]?.state);
      if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
    }
    if (temps.length === 0) {
      for (const id of climateIds) {
        const val = Number(hass.states[id]?.attributes?.current_temperature);
        if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
      }
    }
    const humidities = [];
    for (const id of humIds) {
      const val = Number(hass.states[id]?.state);
      if (Number.isFinite(val) && val >= 0 && val <= 100) humidities.push(val);
    }
    if (temps.length === 0 && humidities.length === 0) {
      return null;
    }
    const heatingCount = climateIds.filter(
      (id) => hass.states[id]?.attributes?.hvac_action === "heating"
    ).length;
    const unit = hass.config?.unit_system?.temperature || "°C";
    const avgTemp = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
    const avgHum =
      humidities.length > 0
        ? Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length)
        : null;
    const tempText = avgTemp !== null ? `${avgTemp.toFixed(1)} ${unit}` : "";
    const humidityText = avgHum !== null ? `${avgHum}%` : "";
    const minT = temps.length >= 2 ? Math.min(...temps) : null;
    const maxT = temps.length >= 2 ? Math.max(...temps) : null;
    const rangeText =
      minT !== null && maxT !== null && maxT - minT >= 0.4
        ? `${minT.toFixed(1)}–${maxT.toFixed(1)} ${unit}`
        : "";
    const heatingLabel =
      heatingCount > 0
        ? translate("live.heating_rooms_count", language, { count: heatingCount })
        : "";
    return {
      name: rawItem.name || translate("live.indoor_climate", language),
      subtitle: [tempText, humidityText].filter(Boolean).join(" · "),
      icon: "mdi:home-thermometer-outline",
      color: "teal",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "indoor_climate",
        tempText: tempText || humidityText,
        humidityText,
        rangeText,
        heatingLabel,
        isHeating: heatingCount > 0,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "climate",
      },
    };
  }

  if (kind === "security_status") {
    const lockIds = (rawItem.locks || []).filter((id) => isEntityVisible(hass, id, excludedSet));
    const doorIds = (rawItem.doors_windows || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const alarmIds = (rawItem.alarms || []).filter((id) => isEntityVisible(hass, id, excludedSet));
    const alertIds = (rawItem.alerts || []).filter((id) => isEntityVisible(hass, id, excludedSet));
    const extraIds = (rawItem.extra_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const cameraIds = (rawItem.cameras || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    if (
      lockIds.length === 0 &&
      doorIds.length === 0 &&
      alarmIds.length === 0 &&
      alertIds.length === 0 &&
      extraIds.length === 0
    ) {
      return null;
    }
    const activeAlerts = alertIds.filter((id) => hass.states[id]?.state === "on");
    const openDoors = [...doorIds, ...extraIds].filter((id) =>
      ["on", "open"].includes(String(hass.states[id]?.state || "").toLowerCase())
    );
    const unlockedLocks = lockIds.filter((id) => hass.states[id]?.state === "unlocked");
    const openTotal = openDoors.length + unlockedLocks.length;

    let subtitle = translate("live.security_secure", language);
    let color = "green";
    let icon = "mdi:shield-check-outline";
    let isActive = false;

    if (activeAlerts.length > 0) {
      subtitle =
        activeAlerts.length === 1
          ? translate("live.security_alert_one", language)
          : translate("live.security_alert_many", language, { count: activeAlerts.length });
      color = "red";
      icon = "mdi:shield-alert";
      isActive = true;
    } else if (openTotal > 0) {
      subtitle =
        openTotal === 1
          ? translate("live.security_open_one", language)
          : translate("live.security_open_many", language, { count: openTotal });
      color = "orange";
      icon = "mdi:door-open";
      isActive = true;
    }

    const openNames = [...unlockedLocks, ...openDoors]
      .slice(0, 2)
      .map((id) => {
        const areaId = resolveEntityAreaWithParents(hass, hass.entities?.[id]);
        const areaName = areaId ? hass.areas?.[areaId]?.name || "" : "";
        return areaName || resolveEntityDisplayName(hass, id, "");
      })
      .filter(Boolean);

    const chips = [];
    if (lockIds.length > 0) {
      chips.push({
        icon: unlockedLocks.length > 0 ? "mdi:lock-open-outline" : "mdi:lock-outline",
        label:
          unlockedLocks.length > 0
            ? translate("live.security_unlocked", language, { count: unlockedLocks.length })
            : translate("live.security_locked", language),
        tone: unlockedLocks.length > 0 ? "orange" : "green",
      });
    }
    if (doorIds.length > 0) {
      chips.push({
        icon: openDoors.length > 0 ? "mdi:door-open" : "mdi:door-closed",
        label:
          openDoors.length > 0
            ? openDoors.length === 1
              ? translate("live.security_open_one", language)
              : translate("live.security_open_many", language, { count: openDoors.length })
            : translate("live.perimeter_clear", language),
        tone: openDoors.length > 0 ? "orange" : "",
      });
    }
    if (cameraIds.length > 0) {
      chips.push({
        icon: "mdi:cctv",
        label: translate("live.security_cameras_short", language, { count: cameraIds.length }),
      });
    }

    const securityAlertFingerprint =
      activeAlerts.length > 0 ? [...activeAlerts].sort().join(",") : "";
    registerActiveAttention("security_status", securityAlertFingerprint, host._attentionSourceId);

    return {
      name: rawItem.name || translate("live.security_status", language),
      subtitle,
      icon,
      color,
      isActive,
      defaultBentoSize: activeAlerts.length > 0 ? "2x2" : openTotal > 0 ? "2x1" : "1x1",
      attentionKey: securityAlertFingerprint ? "security_status" : "",
      attentionFingerprint: securityAlertFingerprint,
      bentoWidget: {
        type: "security_status",
        detailText: openNames.join(", ") || translate("live.security_status", language),
        chips,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "security",
      },
      holdAction: rawItem.hold_navigation_path
        ? {
            type: "navigate",
            navigationPath: rawItem.hold_navigation_path,
          }
        : undefined,
    };
  }

  if (kind === "weather_now") {
    const weatherId =
      (rawItem.home_weather_entity && hass.states?.[rawItem.home_weather_entity]
        ? rawItem.home_weather_entity
        : null) ||
      (rawItem.weather_entity && hass.states?.[rawItem.weather_entity]
        ? rawItem.weather_entity
        : null) ||
      Object.keys(hass.states || {}).find((id) => id.startsWith("weather."));
    const weatherState = weatherId ? hass.states?.[weatherId] : null;
    if (!weatherState) {
      return null;
    }
    ensureWeatherForecastsCached(hass, weatherId, {
      onUpdate: () => {
        if (host.isConnected && host._hass) {
          host._evaluateAndRender(true);
        }
      },
    });
    const forecastSummary = resolveWeatherTileForecast(hass, weatherId, { maxHours: 4 });
    const cond = String(weatherState.state || "").toLowerCase();
    const condTranslationKey = `weather.${cond}`;
    const localizedCond = translate(condTranslationKey, language);
    const conditionLabel =
      localizedCond !== condTranslationKey
        ? localizedCond
        : cond.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
    const tempVal = weatherState.attributes?.temperature;
    const tempUnit = weatherState.attributes?.temperature_unit || "°C";
    const tempText =
      tempVal != null && !Number.isNaN(Number(tempVal))
        ? `${Number(tempVal).toFixed(1)} ${tempUnit}`
        : "";
    const rangeText =
      forecastSummary.highTemp !== null && forecastSummary.lowTemp !== null
        ? translate("live.weather_high_low", language, {
            high: forecastSummary.highTemp,
            low: forecastSummary.lowTemp,
          })
        : "";
    const metaParts = [];
    const appTemp = weatherState.attributes?.apparent_temperature;
    if (appTemp != null && !Number.isNaN(Number(appTemp))) {
      metaParts.push(
        translate("live.weather_feels_like", language, { temp: `${Math.round(Number(appTemp))}°` })
      );
    }
    const windVal = weatherState.attributes?.wind_speed;
    const windUnit = weatherState.attributes?.wind_speed_unit || "m/s";
    if (windVal != null && !Number.isNaN(Number(windVal))) {
      metaParts.push(`${Number(windVal).toFixed(1)} ${windUnit}`);
    }
    const humVal = weatherState.attributes?.humidity;
    if (humVal != null && !Number.isNaN(Number(humVal))) {
      metaParts.push(`${Math.round(Number(humVal))}%`);
    }
    const alertSummary = collectHomeRelevantWeatherAlerts(hass, {
      home_weather_entity: rawItem.home_weather_entity || null,
      locations: rawItem.locations || [],
      home_alert_min_level: rawItem.min_level || "yellow",
      excluded_entities: rawItem.excluded_entities || host._config.excluded_entities || [],
      excluded_labels: rawItem.excluded_labels || [],
      vehicle_label: rawItem.vehicle_label || "vehicle",
      language,
    });
    const hasAlert = alertSummary.warnings.length > 0;
    const alertTone = hasAlert
      ? alertSummary.highestLevel === "red"
        ? "red"
        : alertSummary.highestLevel === "orange"
          ? "orange"
          : "amber"
      : "";
    const color = cond === "sunny" ? "amber" : cond === "clear-night" ? "purple" : "blue";

    return {
      name: rawItem.name || translate("live.weather_now", language),
      subtitle: [conditionLabel, tempText].filter(Boolean).join(" · ") || cond,
      icon: resolveWeatherConditionIcon(cond),
      color,
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "weather_now",
        tempText,
        conditionLabel,
        rangeText,
        hourlySlots: forecastSummary.hourlySlots,
        metaText: metaParts.slice(0, 3).join(" · "),
        alertLabel: hasAlert ? translate("live.weather_alert", language) : "",
        alertTone,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#weather",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "weather",
      },
    };
  }

  if (kind === "rain_now") {
    const weatherId =
      (rawItem.home_weather_entity && hass.states?.[rawItem.home_weather_entity]
        ? rawItem.home_weather_entity
        : null) ||
      (rawItem.weather_entity && hass.states?.[rawItem.weather_entity]
        ? rawItem.weather_entity
        : null) ||
      Object.keys(hass.states || {}).find((id) => id.startsWith("weather."));
    const weatherState = weatherId ? hass.states?.[weatherId] : null;
    if (!weatherState) {
      return null;
    }
    ensureWeatherForecastsCached(hass, weatherId, {
      onUpdate: () => {
        if (host.isConnected && host._hass) {
          host._evaluateAndRender(true);
        }
      },
    });
    const forecastSummary = resolveWeatherTileForecast(hass, weatherId, { maxHours: 4 });
    const rain = forecastSummary.rainSummary;
    if (!rain.isRainingNow && !rain.isRainSoon) {
      registerActiveAttention("rain_now", "", host._attentionSourceId);
      return null;
    }
    const rainAttentionFingerprint = `${rain.isRainingNow ? "now" : "soon"}:${rain.isSnow ? "snow" : "rain"}:${rain.startsAtTime || ""}`;
    registerActiveAttention("rain_now", rainAttentionFingerprint, host._attentionSourceId);
    const isSnow = rain.isSnow;
    const titleKey = rain.isRainingNow
      ? isSnow
        ? "live.snow_now"
        : "live.rain_now"
      : isSnow
        ? "live.snow_soon"
        : "live.rain_soon";
    const intensityText =
      rain.precipMm !== null
        ? `${rain.precipMm < 1 ? rain.precipMm.toFixed(1) : Math.round(rain.precipMm * 10) / 10} ${forecastSummary.precipUnit}`
        : rain.precipProb !== null
          ? `${rain.precipProb}%`
          : "";
    const timingText = rain.isRainingNow
      ? rain.endsAtTime
        ? translate("live.rain_stops_at", language, { time: rain.endsAtTime })
        : translate("live.rain_continuing", language)
      : rain.startsAtTime
        ? translate("live.rain_from", language, { time: rain.startsAtTime })
        : "";
    const subtitle = [timingText, intensityText].filter(Boolean).join(" · ");
    const icon = isSnow
      ? "mdi:weather-snowy"
      : String(weatherState.state || "").toLowerCase() === "pouring"
        ? "mdi:weather-pouring"
        : "mdi:weather-rainy";
    return {
      name: rawItem.name || translate(titleKey, language),
      subtitle: subtitle || translate(titleKey, language),
      icon,
      color: "blue",
      isActive: rain.isRainingNow,
      defaultBentoSize: rain.isRainingNow
        ? Array.isArray(rain.wetHours) && rain.wetHours.length >= 2
          ? "2x2"
          : "2x1"
        : "1x1",
      attentionKey: "rain_now",
      attentionFingerprint: rainAttentionFingerprint,
      bentoWidget: {
        type: "rain_now",
        isRainingNow: rain.isRainingNow,
        isRainSoon: rain.isRainSoon,
        intensityBadge: intensityText,
        hourlySlots: rain.wetHours,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#weather",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "weather",
      },
    };
  }

  if (kind === "todo_list") {
    const candidateTodoIds = (rawItem.entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const hiddenLists = readEffectiveCardPref("todo_hidden_lists", []);
    const todoIds = resolveVisibleTodoEntitiesForUser(hass, candidateTodoIds, {
      todoOptions: rawItem.todo_options,
      hiddenListIds: hiddenLists,
    });
    if (todoIds.length === 0) {
      return null;
    }
    ensureTodoItemsCached(hass, todoIds, {
      onUpdate: () => {
        if (host.isConnected && host._hass) {
          host._evaluateAndRender(true);
        }
      },
    });
    const preview = resolveTodoPreview(hass, todoIds, { maxItems: 3 });
    const countBadge =
      preview.totalActiveCount > 0
        ? preview.totalActiveCount === 1
          ? translate("live.todo_count_one", language)
          : translate("live.todo_count_many", language, { count: preview.totalActiveCount })
        : "";
    const resolvedTitle =
      rawItem.name ||
      (todoIds.length === 1 ? preview.listName : translate("live.todo_list", language)) ||
      translate("live.todo_list", language);
    return {
      name: resolvedTitle,
      subtitle: countBadge || translate("live.todo_all_done", language),
      icon: "mdi:checkbox-marked-outline",
      color: preview.totalActiveCount > 0 ? "primary" : "neutral",
      isActive: preview.totalActiveCount > 0,
      defaultBentoSize: preview.items.length >= 2 ? "2x2" : "1x1",
      bentoWidget: {
        type: "todo_list",
        todoIds,
        countBadge,
        items: preview.items,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#todo",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "todo",
      },
    };
  }

  if (kind === "security_perimeter") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const openIds = candidateIds.filter((entityId) => {
      const stateValue = hass.states[entityId]?.state;
      return stateValue === "on" || stateValue === "unlocked" || stateValue === "open";
    });
    const hasOpen = openIds.length > 0;
    return {
      name: rawItem.name || translate("live.perimeter", language),
      subtitle: hasOpen
        ? translate("live.perimeter_open", language, { count: openIds.length })
        : translate("live.perimeter_clear", language),
      icon: hasOpen ? "mdi:shield-alert" : "mdi:shield-check",
      color: hasOpen ? "red" : "green",
      isActive: hasOpen,
      tapAction: rawItem.navigation_path
        ? { type: "navigate", navigationPath: rawItem.navigation_path }
        : openIds.length === 1
          ? { type: "more-info", entityId: openIds[0] }
          : undefined,
    };
  }

  if (kind === "security_presence") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
    const hasActive = activeIds.length > 0;
    return {
      name: rawItem.name || translate("live.presence", language),
      subtitle: hasActive
        ? translate("live.presence_active", language, { count: activeIds.length })
        : translate("live.presence_quiet", language),
      icon: hasActive ? "mdi:motion-sensor" : "mdi:motion-sensor-off",
      color: hasActive ? "amber" : "neutral",
      isActive: hasActive,
      tapAction: rawItem.navigation_path
        ? { type: "navigate", navigationPath: rawItem.navigation_path }
        : activeIds.length === 1
          ? { type: "more-info", entityId: activeIds[0] }
          : undefined,
    };
  }

  if (kind === "security_outdoor") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }
    const activeIds = candidateIds.filter((entityId) => hass.states[entityId]?.state === "on");
    const hasActive = activeIds.length > 0;
    return {
      name: rawItem.name || translate("live.outdoor_activity", language),
      subtitle: hasActive
        ? translate("live.presence_active", language, { count: activeIds.length })
        : translate("live.presence_quiet", language),
      icon: hasActive ? "mdi:motion-sensor" : "mdi:cctv",
      color: hasActive ? "amber" : "neutral",
      isActive: hasActive,
      tapAction: rawItem.navigation_path
        ? { type: "navigate", navigationPath: rawItem.navigation_path }
        : activeIds.length === 1
          ? { type: "more-info", entityId: activeIds[0] }
          : undefined,
    };
  }

  if (kind === "indoor_air") {
    const sensorIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (sensorIds.length === 0) {
      return null;
    }

    const pm25Threshold = Number(rawItem.pm25_threshold ?? 25);
    const co2Threshold = Number(rawItem.co2_threshold ?? 1000);
    const humidityThreshold = Number(rawItem.humidity_threshold ?? 72);
    const fanIds = (rawItem.fan_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );

    let worstIssue = null;
    for (const sensorId of sensorIds) {
      const stateObject = hass.states[sensorId];
      const numericValue = Number(stateObject?.state);
      if (Number.isNaN(numericValue)) {
        continue;
      }
      const deviceClass = String(stateObject.attributes?.device_class || "").toLowerCase();
      let severity = 0;
      let subtitle = "";
      let icon = "mdi:air-filter";
      let color = "orange";

      if (deviceClass === "pm25" && numericValue >= pm25Threshold) {
        severity = 3 + numericValue / pm25Threshold;
        subtitle = translate("live.high_pm25", language, { value: Math.round(numericValue) });
        icon = "mdi:air-filter";
        color = numericValue >= pm25Threshold * 2 ? "red" : "orange";
      } else if (deviceClass === "carbon_dioxide" && numericValue >= co2Threshold) {
        severity = 3 + numericValue / co2Threshold;
        subtitle = translate("live.high_co2", language, { value: Math.round(numericValue) });
        icon = "mdi:molecule-co2";
        color = numericValue >= co2Threshold * 1.5 ? "red" : "orange";
      } else if (deviceClass === "aqi" && numericValue >= 100) {
        severity = 3 + numericValue / 100;
        subtitle = translate("live.high_aqi", language, { value: Math.round(numericValue) });
        icon = "mdi:air-filter";
        color = numericValue >= 150 ? "red" : "orange";
      } else if (deviceClass === "humidity" && numericValue >= humidityThreshold) {
        severity = 1 + numericValue / humidityThreshold;
        subtitle = translate("live.high_humidity", language, { value: Math.round(numericValue) });
        icon = "mdi:water-percent-alert";
        color = numericValue >= humidityThreshold + 10 ? "orange" : "blue";
      }

      if (severity > 0 && (!worstIssue || severity > worstIssue.severity)) {
        const { areaId, title } = resolveRightNowSensorTileTitle(
          hass,
          sensorId,
          deviceClass,
          translate("live.indoor_air", language),
          language,
          host?._config || null
        );
        worstIssue = {
          sensorId,
          areaId,
          name: title,
          subtitle,
          icon,
          color,
          severity,
        };
      }
    }

    if (!worstIssue) {
      registerActiveAttention("indoor_air", "", host._attentionSourceId);
      clearAttentionPrefix("indoor_air:");
      return null;
    }

    const isUrgentIndoorAir = worstIssue.color === "red" || worstIssue.color === "orange";
    const indoorAirFingerprint = isUrgentIndoorAir
      ? `${worstIssue.sensorId}:${worstIssue.color}`
      : "";
    const indoorAirKey = worstIssue.areaId ? `indoor_air:${worstIssue.areaId}` : "indoor_air";
    registerActiveAttention("indoor_air", indoorAirFingerprint, host._attentionSourceId);
    clearAttentionPrefix("indoor_air:", isUrgentIndoorAir && worstIssue.areaId ? indoorAirKey : "");
    if (worstIssue.areaId) {
      registerActiveAttention(indoorAirKey, indoorAirFingerprint, host._attentionSourceId);
    }

    // If the affected room has an inactive air purifier/fan, long-press starts it directly.
    let matchingOffFanId = null;
    if (worstIssue.areaId) {
      matchingOffFanId =
        fanIds.find((fanId) => {
          const fanArea = resolveEntityAreaWithParents(hass, hass.entities?.[fanId]);
          return fanArea === worstIssue.areaId && hass.states[fanId]?.state === "off";
        }) || null;
    }

    return {
      name: worstIssue.name,
      subtitle: worstIssue.subtitle,
      icon: worstIssue.icon,
      color: worstIssue.color,
      isActive: true,
      defaultBentoSize: matchingOffFanId ? "2x1" : "1x1",
      bentoWidget: {
        type: "indoor_air",
        fanEntityId: matchingOffFanId,
      },
      attentionKey: isUrgentIndoorAir ? indoorAirKey : "",
      attentionFingerprint: indoorAirFingerprint,
      tapAction: worstIssue.areaId
        ? { type: "navigate", navigationPath: `room_${worstIssue.areaId}` }
        : { type: "more-info", entityId: worstIssue.sensorId },
      holdAction: matchingOffFanId
        ? {
            type: "service",
            performAction: "fan.turn_on",
            target: { entity_id: matchingOffFanId },
            toastMessage: translate("toast.turned_on", language, {
              name: hass.states[matchingOffFanId]?.attributes?.friendly_name || matchingOffFanId,
            }),
          }
        : { type: "more-info", entityId: worstIssue.sensorId },
    };
  }

  if (kind === "active_appliances") {
    const candidateIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (candidateIds.length === 0) {
      return null;
    }

    const activeEntries = [];
    for (const entityId of candidateIds) {
      const domain = entityId.split(".")[0];
      const stateObject = hass.states[entityId];
      const stateValue = String(stateObject?.state || "").toLowerCase();
      const isActive =
        ((domain === "fan" || domain === "humidifier") && stateValue === "on") ||
        (domain === "vacuum" && ["cleaning", "returning"].includes(stateValue)) ||
        (domain === "lawn_mower" && ["mowing", "returning"].includes(stateValue));
      if (!isActive) {
        continue;
      }
      const entityEntry = hass.entities?.[entityId];
      const areaId = resolveEntityAreaWithParents(hass, entityEntry);
      const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      let statusKey = "live.appliance_running";
      if (stateValue === "cleaning") statusKey = "live.appliance_cleaning";
      else if (stateValue === "mowing") statusKey = "live.appliance_mowing";
      else if (stateValue === "returning") statusKey = "live.appliance_returning";

      let defaultIcon = "mdi:air-purifier";
      if (domain === "vacuum") defaultIcon = "mdi:robot-vacuum";
      else if (domain === "lawn_mower") defaultIcon = "mdi:robot-mower";
      else if (domain === "humidifier") defaultIcon = "mdi:air-humidifier";

      const statusLabel = translate(statusKey, language);
      activeEntries.push({
        entityId,
        domain,
        areaId,
        areaName,
        name: resolveEntityDisplayName(hass, entityId, areaName, { preferDeviceName: true }),
        icon: stateObject.attributes?.icon || entityEntry?.icon || defaultIcon,
        subtitle: areaName ? `${statusLabel} · ${areaName}` : statusLabel,
      });
    }

    if (activeEntries.length === 0) {
      return null;
    }

    const primary = activeEntries[0];
    const isSingle = activeEntries.length === 1;
    let holdAction;
    if (isSingle) {
      const stopAction =
        primary.domain === "fan"
          ? "fan.turn_off"
          : primary.domain === "humidifier"
            ? "humidifier.turn_off"
            : primary.domain === "vacuum"
              ? "vacuum.return_to_base"
              : "lawn_mower.dock";
      holdAction = {
        type: "service",
        performAction: stopAction,
        target: { entity_id: primary.entityId },
        toastMessage: translate("toast.turned_off", language, { name: primary.name }),
      };
    }

    return {
      name: isSingle ? primary.name : translate("live.appliances", language),
      subtitle: isSingle
        ? primary.subtitle
        : translate("live.appliances_active_count", language, { count: activeEntries.length }),
      icon: primary.icon,
      color: "teal",
      isActive: true,
      defaultBentoSize: isSingle ? "2x1" : "1x1",
      bentoWidget: {
        type: "active_appliances",
        isFan: primary.domain === "fan" || primary.domain === "humidifier",
        canSpinIcon:
          (primary.domain === "fan" || primary.domain === "humidifier") &&
          isRotatableFanIcon(primary.icon),
        stopEntityId: isSingle ? primary.entityId : "",
        stopDomain: isSingle ? primary.domain : "",
        stopIcon:
          primary.domain === "fan" || primary.domain === "humidifier"
            ? "mdi:power"
            : "mdi:home-import-outline",
        stopLabel:
          primary.domain === "fan" || primary.domain === "humidifier"
            ? translate("live.action_stop", language)
            : translate("live.action_dock", language),
      },
      tapAction:
        isSingle && primary.areaId
          ? { type: "navigate", navigationPath: `room_${primary.areaId}` }
          : isSingle
            ? { type: "more-info", entityId: primary.entityId }
            : { type: "navigate", navigationPath: "climate" },
      holdAction,
    };
  }

  if (kind === "system_attention") {
    const mergedSystemConfig = {
      ...rawItem,
      excluded_entities: Array.from(excludedSet),
    };
    const snapshot = evaluateSystemAttentionSnapshot(hass, mergedSystemConfig);
    const lowBatteryItems = snapshot.lowBatteryEntries.map((entry) => ({
      entityId: entry.entityId,
      level: entry.level,
      displayName: resolveEntityDisplayName(hass, entry.entityId, entry.areaName, {
        stripBatterySuffix: true,
        preferDeviceName: true,
      }),
      areaName: entry.areaName,
    }));
    const lowestBatteryPercent = snapshot.lowestBatteryPercent;
    const updateItems = snapshot.updateEntries.map((entry) => ({
      entityId: entry.entityId,
      displayName: resolveEntityDisplayName(hass, entry.entityId, entry.areaName),
      areaName: entry.areaName,
    }));
    const unavailableItems = snapshot.unavailableEntries.map((entry) => ({
      entityId: entry.entityId,
      displayName: resolveEntityDisplayName(hass, entry.entityId, entry.areaName, {
        preferDeviceName: true,
      }),
      areaName: entry.areaName,
    }));
    const lowBatteryCount = snapshot.lowBatteryCount;
    const updatesCount = snapshot.pendingUpdatesCount;
    const unavailableCount = snapshot.unavailableCount;
    const soonestUnavailableExpiryMs = snapshot.soonestUnavailableExpiryMs;
    const hasBackupError = snapshot.hasBackupError;

    host._syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);

    const activeCategories =
      (lowBatteryCount > 0 ? 1 : 0) +
      (updatesCount > 0 ? 1 : 0) +
      (unavailableCount > 0 ? 1 : 0) +
      (hasBackupError ? 1 : 0);

    if (activeCategories === 0) {
      registerActiveAttention("system_attention", "", host._attentionSourceId);
      return null;
    }

    const hasUrgentSystemIssue =
      lowBatteryCount > 0 || hasBackupError || unavailableCount > 0;
    const systemAttentionFingerprint = buildSystemAttentionFingerprint(snapshot);
    registerActiveAttention(
      "system_attention",
      systemAttentionFingerprint,
      host._attentionSourceId
    );

    if (activeCategories === 1) {
      if (lowBatteryCount > 0) {
        if (lowBatteryCount === 1) {
          const singleBattery = lowBatteryItems[0];
          const levelText =
            singleBattery.level !== null
              ? translate("live.low_battery_single", language, { level: singleBattery.level })
              : translate("live.low_battery", language);
          return {
            name: singleBattery.displayName || translate("live.low_battery", language),
            subtitle: singleBattery.areaName
              ? `${levelText} · ${singleBattery.areaName}`
              : `${translate("live.low_battery", language)} · ${levelText}`,
            icon: "mdi:battery-alert",
            color: "red",
            isActive: true,
            defaultBentoSize: "1x1",
            attentionKey: "system_attention",
            attentionFingerprint: systemAttentionFingerprint,
            tapAction: {
              type: "navigate_batteries",
              navigationPath: "system_batteries",
              filter: "low",
            },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.low_battery", language),
          subtitle: translate("live.low_battery_multi", language, {
            count: lowBatteryCount,
            level: lowestBatteryPercent,
          }),
          icon: "mdi:battery-alert",
          color: "red",
          isActive: true,
          defaultBentoSize: "1x1",
          attentionKey: "system_attention",
          attentionFingerprint: systemAttentionFingerprint,
          tapAction: {
            type: "navigate_batteries",
            navigationPath: "system_batteries",
            filter: "low",
          },
          holdAction: { type: "navigate", navigationPath: "more" },
        };
      }
      if (updatesCount > 0) {
        if (updatesCount === 1) {
          const singleUpdate = updateItems[0];
          return {
            name: singleUpdate.displayName || translate("live.updates", language),
            subtitle: translate("live.update_ready_single", language),
            icon: "mdi:update",
            color: "blue",
            isActive: true,
            defaultBentoSize: "1x1",
            tapAction: { type: "navigate", navigationPath: "#system-updates" },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.updates", language),
          subtitle: translate("live.updates_ready", language, { count: updatesCount }),
          icon: "mdi:update",
          color: "blue",
          isActive: true,
          defaultBentoSize: "1x1",
          tapAction: { type: "navigate", navigationPath: "#system-updates" },
          holdAction: { type: "navigate", navigationPath: "more" },
        };
      }
      if (unavailableCount > 0) {
        if (unavailableCount === 1) {
          const singleUnavailable = unavailableItems[0];
          const offlineLabel = translate("live.offline_single", language);
          return {
            name: singleUnavailable.displayName || translate("live.unavailable", language),
            subtitle: singleUnavailable.areaName
              ? `${offlineLabel} · ${singleUnavailable.areaName}`
              : offlineLabel,
            icon: "mdi:cloud-off-outline",
            color: "orange",
            isActive: true,
            defaultBentoSize: "1x1",
            attentionKey: "system_attention",
            attentionFingerprint: systemAttentionFingerprint,
            tapAction: { type: "navigate", navigationPath: "#system-unavailable" },
            holdAction: { type: "navigate", navigationPath: "more" },
          };
        }
        return {
          name: translate("live.unavailable", language),
          subtitle: translate("live.unavailable_count", language, { count: unavailableCount }),
          icon: "mdi:cloud-off-outline",
          color: "orange",
          isActive: true,
          defaultBentoSize: "1x1",
          attentionKey: "system_attention",
          attentionFingerprint: systemAttentionFingerprint,
          tapAction: { type: "navigate", navigationPath: "#system-unavailable" },
          holdAction: { type: "navigate", navigationPath: "more" },
        };
      }
      return {
        name: translate("live.backup_issue", language),
        subtitle: translate("live.backup_error", language),
        icon: "mdi:cloud-alert-outline",
        color: "red",
        isActive: true,
        defaultBentoSize: "1x1",
        attentionKey: "system_attention",
        attentionFingerprint: systemAttentionFingerprint,
        tapAction: isHassAdminUser(hass)
          ? { type: "navigate", navigationPath: "/config/backup" }
          : { type: "navigate", navigationPath: rawItem.navigation_path || "#system-attention" },
      };
    }

    const summaryParts = [];
    if (lowBatteryCount > 0) {
      summaryParts.push(translate("live.low_battery_summary", language, { count: lowBatteryCount }));
    }
    if (unavailableCount > 0) {
      summaryParts.push(translate("live.unavailable_count", language, { count: unavailableCount }));
    }
    if (updatesCount > 0) {
      summaryParts.push(translate("live.updates_summary", language, { count: updatesCount }));
    }
    if (hasBackupError) {
      summaryParts.push(translate("live.backup_issue", language));
    }
    const totalIssues =
      lowBatteryCount + updatesCount + unavailableCount + (hasBackupError ? 1 : 0);

    const systemChips = [];
    if (lowBatteryCount > 0) {
      systemChips.push({
        icon: "mdi:battery-alert",
        label: translate("live.low_battery_summary", language, { count: lowBatteryCount }),
        tone: "red",
      });
    }
    if (unavailableCount > 0) {
      systemChips.push({
        icon: "mdi:cloud-off-outline",
        label: translate("live.unavailable_count", language, { count: unavailableCount }),
        tone: "orange",
      });
    }
    if (updatesCount > 0) {
      systemChips.push({
        icon: "mdi:update",
        label: translate("live.updates_summary", language, { count: updatesCount }),
        tone: "blue",
      });
    }
    if (hasBackupError) {
      systemChips.push({
        icon: "mdi:cloud-alert-outline",
        label: translate("live.backup_issue", language),
        tone: "red",
      });
    }

    const systemIssueRows = [];
    if (lowBatteryCount > 0) {
      systemIssueRows.push({
        icon: "mdi:battery-alert",
        label: translate("live.low_battery", language),
        count: String(lowBatteryCount),
        tone: "red",
      });
    }
    if (unavailableCount > 0) {
      systemIssueRows.push({
        icon: "mdi:cloud-off-outline",
        label: translate("live.unavailable", language),
        count: String(unavailableCount),
        tone: "orange",
      });
    }
    if (updatesCount > 0) {
      systemIssueRows.push({
        icon: "mdi:update",
        label: translate("live.updates", language),
        count: String(updatesCount),
        tone: "blue",
      });
    }
    if (hasBackupError) {
      systemIssueRows.push({
        icon: "mdi:cloud-alert-outline",
        label: translate("live.backup_issue", language),
        count: "!",
        tone: "red",
      });
    }

    return {
      name: translate("live.system", language),
      subtitle:
        summaryParts.length > 0
          ? summaryParts.slice(0, 2).join(" · ")
          : translate("live.system_attention_count", language, { count: totalIssues }),
      icon: "mdi:alert-circle-outline",
      color: lowBatteryCount > 0 || hasBackupError ? "red" : "orange",
      isActive: true,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "system_attention",
        badgeText: String(totalIssues),
        badgeTone: lowBatteryCount > 0 || hasBackupError ? "red" : "orange",
        issueRows: systemIssueRows,
        chips: systemChips,
      },
      attentionKey: hasUrgentSystemIssue ? "system_attention" : "",
      attentionFingerprint: systemAttentionFingerprint,
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#system-attention",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "system",
      },
    };
  }

  if (kind === "alerts") {
    const alertIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    const activeAlerts = alertIds.filter((entityId) => hass.states[entityId]?.state === "on");
    if (activeAlerts.length === 0) {
      registerActiveAttention("alerts", "", host._attentionSourceId);
      return null;
    }
    const alertsFingerprint = activeAlerts.slice().sort().join(",");
    registerActiveAttention("alerts", alertsFingerprint, host._attentionSourceId);
    const singleAlert = activeAlerts.length === 1 ? activeAlerts[0] : null;
    let alertName = translate("live.alert", language);
    let alertSubtitle = translate("live.alerts_count", language, { count: activeAlerts.length });
    if (singleAlert) {
      const entityEntry = hass.entities?.[singleAlert];
      const deviceChain = getDeviceChainForId(hass, entityEntry?.device_id);
      const areaId =
        entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
      const areaName = areaId && hass.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      alertName = resolveEntityDisplayName(hass, singleAlert, areaName) || translate("live.alert", language);
      if (areaName) {
        alertSubtitle = areaName;
      }
    }
    const alertChips = activeAlerts.slice(0, 3).map((aid) => {
      const entry = hass.entities?.[aid];
      const aidArea = resolveEntityAreaWithParents(hass, entry);
      const aidAreaName = aidArea ? hass.areas?.[aidArea]?.name || "" : "";
      return {
        icon: "mdi:alert-circle-outline",
        label: resolveEntityDisplayName(hass, aid, aidAreaName) || aid,
        tone: "red",
      };
    });
    const alertIssueRows = activeAlerts.slice(0, 3).map((aid) => {
      const entry = hass.entities?.[aid];
      const aidArea = resolveEntityAreaWithParents(hass, entry);
      const aidAreaName = aidArea ? hass.areas?.[aidArea]?.name || "" : "";
      return {
        icon: "mdi:alert-circle-outline",
        label: resolveEntityDisplayName(hass, aid, aidAreaName) || aid,
        count: aidAreaName || "",
        tone: "red",
      };
    });
    return {
      name: alertName,
      subtitle: alertSubtitle,
      icon: "mdi:alert-circle",
      color: "red",
      isActive: true,
      defaultBentoSize: activeAlerts.length >= 2 ? "2x2" : "2x1",
      bentoWidget: {
        type: "alerts",
        issueRows: alertIssueRows,
        chips: alertChips,
      },
      attentionKey: "alerts",
      attentionFingerprint: alertsFingerprint,
      tapAction:
        rawItem.navigation_path && String(rawItem.navigation_path).startsWith("#")
          ? { type: "navigate", navigationPath: rawItem.navigation_path }
          : singleAlert
            ? { type: "more-info", entityId: singleAlert }
            : { type: "navigate", navigationPath: rawItem.navigation_path || "security" },
      holdAction: rawItem.hold_navigation_path
        ? { type: "navigate", navigationPath: rawItem.hold_navigation_path }
        : undefined,
    };
  }

  if (kind === "weather_alerts") {
    const alertSummary = collectHomeRelevantWeatherAlerts(hass, {
      home_weather_entity: rawItem.home_weather_entity || null,
      locations: rawItem.locations || [],
      home_alert_min_level: rawItem.min_level || "yellow",
      excluded_entities: rawItem.excluded_entities || host._config.excluded_entities || [],
      excluded_labels: rawItem.excluded_labels || [],
      vehicle_label: rawItem.vehicle_label || "vehicle",
      language,
    });
    if (alertSummary.warnings.length === 0) {
      registerActiveAttention("weather_alerts", "", host._attentionSourceId);
      return null;
    }

    const weatherFingerprint = buildWeatherAlertFingerprint(alertSummary);
    registerActiveAttention("weather_alerts", weatherFingerprint, host._attentionSourceId);

    const topWarning = alertSummary.warnings[0];
    const levelStyle = getAlertLevelStyle(alertSummary.highestLevel);
    const levelText = translate(`live.weather_level_${alertSummary.highestLevel}`, language);
    const placeLabel = topWarning.regionName || topWarning.locationName || "";
    let tileTitle = translate("live.weather_alert", language);
    let tileSubtitle = "";

    if (alertSummary.warnings.length === 1) {
      tileTitle = topWarning.event || topWarning.headline || tileTitle;
      tileSubtitle = [placeLabel, levelText].filter(Boolean).join(" · ");
    } else {
      const countLabel = translate("live.weather_alerts_count", language, {
        count: alertSummary.warnings.length,
      });
      tileSubtitle = [placeLabel, countLabel].filter(Boolean).join(" · ");
    }

    const formatWarningWindow = (onsetRaw, expiresRaw) => {
      const formatClock = (iso) => {
        if (!iso) return "";
        const parsed = new Date(iso);
        if (Number.isNaN(parsed.getTime())) return "";
        return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
      };
      const startClock = formatClock(onsetRaw);
      const endClock = formatClock(expiresRaw);
      if (startClock && endClock) {
        return `${startClock}–${endClock}`;
      }
      if (endClock) {
        return language === "da" ? `Indtil ${endClock}` : `Until ${endClock}`;
      }
      if (startClock) {
        return language === "da" ? `Fra ${startClock}` : `From ${startClock}`;
      }
      return "";
    };

    const badgeTone =
      alertSummary.highestLevel === "red"
        ? "red"
        : alertSummary.highestLevel === "orange"
          ? "orange"
          : "amber";

    const topTimeWindow = formatWarningWindow(topWarning.onset, topWarning.expires);
    const descriptionCandidate = [
      topWarning.description,
      topWarning.headline,
      topWarning.impacts,
      topWarning.instruction,
    ]
      .map((text) => String(text || "").trim())
      .find((text) => text && text.toLowerCase() !== tileTitle.toLowerCase());

    const weatherAlertRows =
      alertSummary.warnings.length >= 2
        ? alertSummary.warnings.slice(0, 3).map((warningItem) => {
            const rowTone =
              warningItem.level === "red"
                ? "red"
                : warningItem.level === "orange"
                  ? "orange"
                  : "amber";
            return {
              icon: getAlertIcon(warningItem.type, warningItem.level),
              label:
                warningItem.event ||
                warningItem.headline ||
                translate("live.weather_alert", language),
              count:
                formatWarningWindow(warningItem.onset, warningItem.expires) ||
                translate(`live.weather_level_${warningItem.level}`, language),
              tone: rowTone,
            };
          })
        : [];

    const weatherAlertChips = [];
    if (weatherAlertRows.length === 0) {
      if (topTimeWindow) {
        weatherAlertChips.push({
          icon: "mdi:clock-outline",
          label: topTimeWindow,
          tone: badgeTone,
        });
      }
      if (placeLabel) {
        weatherAlertChips.push({
          icon: "mdi:map-marker-outline",
          label: placeLabel,
        });
      }
    }

    const isElevatedWeatherAlert =
      alertSummary.warnings.length >= 2 ||
      alertSummary.highestLevel === "orange" ||
      alertSummary.highestLevel === "red";

    return {
      name: tileTitle,
      subtitle: tileSubtitle,
      icon: getAlertIcon(topWarning.type, alertSummary.highestLevel),
      color: levelStyle.launcherColor,
      isActive: true,
      defaultBentoSize: isElevatedWeatherAlert ? "2x2" : "2x1",
      bentoWidget: {
        type: "weather_alerts",
        headerSubtitle: placeLabel || levelText,
        badgeText: levelText,
        badgeTone,
        description: weatherAlertRows.length === 0 ? descriptionCandidate || "" : "",
        issueRows: weatherAlertRows,
        chips: weatherAlertChips,
        detailLine: topTimeWindow || placeLabel,
      },
      attentionKey: "weather_alerts",
      attentionFingerprint: weatherFingerprint,
      tapAction: {
        type: "navigate_weather",
        navigationPath: rawItem.navigation_path || "#weather",
        weatherEntityId: alertSummary.targetLocationEntityId,
      },
      holdAction: {
        type: "navigate_weather",
        navigationPath: rawItem.hold_navigation_path || "weather",
        weatherEntityId: alertSummary.targetLocationEntityId,
      },
    };
  }

  return null;

}
