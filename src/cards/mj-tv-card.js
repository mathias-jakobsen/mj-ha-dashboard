/**
 * MJ TV Card
 * First-party, state-aware TV controller paired visually with `custom:mj-music-card`.
 *
 * - Calm single-row layout when off/standby (with Power + 1-tap Remote popup button).
 * - Inset rounded `.hero-box` console (matching `mj-music-card`) whenever the TV is awake
 *   (`idle`, `on`, `playing`, `paused`, `buffering`), with artwork/brand icon, standardized
 *   Top-Layer source dropdown, capability-aware transport controls, native 42px axis-locked
 *   volume slider (with automatic same-area passthrough soundbar inheritance), and a 1-tap
 *   Remote button that opens our dedicated native `<ha-adaptive-dialog>` TV Remote & Sources popup.
 * - Supports both single-TV (`entity`) and multi-TV (`entities`) with switcher pills, automatic
 *   `remote.*` discovery (same device, Universal Media Player `active_child`, or same area), and
 *   explicit `remote_entity` / `remotes` overrides.
 */

import { localizeEntityName } from "../strategy/helpers/localization.js";
import { resolveTvAppPresentation } from "../strategy/helpers/tv_apps.js";
import {
  collectTvSourcesAndApps,
  discoverTvRemoteEntity,
  resolveRemotePlatformCommands,
  resolveTvPlaybackProgress,
  resolveTvSourceBrandPresentation,
} from "../strategy/helpers/tv_remote.js";
import {
  getCardEnterCss,
  getDropdownTriggerCss,
  getImageFadeCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  renderNativeSliderHtml,
} from "./shared/card_styles.js";
import { findSameAreaPassthroughVolumeTarget } from "./shared/music_playback.js";
import { isTvStateActive, openTvRemotePopup } from "./shared/tv_remote_popup.js";
import {
  bindAxisLockedSlider,
  bindFadeImages,
  escapeHtml,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ TV card",
    "card.description": "State-aware TV controller with passthrough volume, source selector, and native TV remote popup.",
    "state.off": "Off",
    "state.standby": "Standby",
    "state.idle": "Idle",
    "state.on": "On",
    "state.playing": "Playing",
    "state.paused": "Paused",
    "state.buffering": "Buffering",
    "state.unavailable": "Unavailable",
    "state.unknown": "Unknown",
    "action.turn_on": "Turn on",
    "action.turn_off": "Turn off",
    "action.remote": "Remote",
    "action.source": "Source",
    "action.play": "Play",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Previous",
    "action.next": "Next",
    "action.rewind": "Rewind",
    "action.fast_forward": "Fast forward",
    "action.rewind_15": "Rewind 15s",
    "action.forward_15": "Forward 15s",
    "action.mute": "Mute",
    "action.unmute": "Unmute",
    "action.volume": "Volume",
    "action.volume_down": "Volume down",
    "action.volume_up": "Volume up",
    "editor.entity": "TV media player entity",
    "editor.remote_entity": "Remote entity (optional override)",
    "editor.name": "Name (optional)",
    "editor.show_source_picker": "Show source selector",
  },
  da: {
    "card.name": "MJ TV-kort",
    "card.description": "Tilstandsbevidst TV-styring med passthrough-lydstyrke, kildevælger og fjernbetjening i popup.",
    "state.off": "Slukket",
    "state.standby": "Standby",
    "state.idle": "Inaktiv",
    "state.on": "Tændt",
    "state.playing": "Afspiller",
    "state.paused": "Sat på pause",
    "state.buffering": "Indlæser",
    "state.unavailable": "Utilgængelig",
    "state.unknown": "Ukendt",
    "action.turn_on": "Tænd",
    "action.turn_off": "Sluk",
    "action.remote": "Fjernbetjening",
    "action.source": "Kilde",
    "action.play": "Afspil",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Forrige",
    "action.next": "Næste",
    "action.rewind": "Spol tilbage",
    "action.fast_forward": "Spol frem",
    "action.rewind_15": "Spol 15s tilbage",
    "action.forward_15": "Spol 15s frem",
    "action.mute": "Slå lyd fra",
    "action.unmute": "Slå lyd til",
    "action.volume": "Lydstyrke",
    "action.volume_down": "Skru ned",
    "action.volume_up": "Skru op",
    "editor.entity": "TV medieafspiller-entitet",
    "editor.remote_entity": "Fjernbetjening-entitet (valgfri)",
    "editor.name": "Navn (valgfrit)",
    "editor.show_source_picker": "Vis kildevælger",
  },
};

const FEATURE_PAUSE = 1;
const FEATURE_SEEK = 2;
const FEATURE_VOLUME_SET = 4;
const FEATURE_VOLUME_MUTE = 8;
const FEATURE_PREVIOUS_TRACK = 16;
const FEATURE_NEXT_TRACK = 32;
const FEATURE_TURN_ON = 128;
const FEATURE_TURN_OFF = 256;
const FEATURE_VOLUME_STEP = 1024;
const FEATURE_SELECT_SOURCE = 2048;
const FEATURE_STOP = 4096;
const FEATURE_PLAY = 16384;

const FAILED_ARTWORK_URLS = new Map();
const FAILED_ARTWORK_TTL_MS = 5 * 60 * 1000;

function isArtworkUrlFailed(artworkUrl) {
  const failedAt = FAILED_ARTWORK_URLS.get(artworkUrl);
  if (!failedAt) {
    return false;
  }
  if (Date.now() - failedAt > FAILED_ARTWORK_TTL_MS) {
    FAILED_ARTWORK_URLS.delete(artworkUrl);
    return false;
  }
  return true;
}

function markArtworkUrlFailed(artworkUrl) {
  if (!artworkUrl) {
    return;
  }
  if (FAILED_ARTWORK_URLS.size > 100) {
    FAILED_ARTWORK_URLS.clear();
  }
  FAILED_ARTWORK_URLS.set(artworkUrl, Date.now());
}

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

function normalizeComparableText(rawText) {
  return String(rawText ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/g, "");
}

function formatTvElapsedSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function computeLiveTvPosition(position, updatedAt, duration, isPlaying) {
  const basePos = Number(position);
  if (!Number.isFinite(basePos) || basePos < 0) {
    return 0;
  }
  let computed = basePos;
  if (isPlaying && updatedAt) {
    const updatedMs = new Date(updatedAt).getTime();
    if (!Number.isNaN(updatedMs)) {
      computed = basePos + Math.max(0, (Date.now() - updatedMs) / 1000);
    }
  }
  if (Number.isFinite(duration) && duration > 0) {
    return Math.min(duration, Math.max(0, computed));
  }
  return Math.max(0, computed);
}

class MjTvCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._selectedEntityId = null;
    this._lastRenderSignature = "";
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
    this._volumeCommitTimer = null;
    this._hassThrottleTimer = null;
    this._progressInterval = null;
    this._activeProgressMeta = null;
    this._closeDropdownMenu = null;
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "media_player" } } },
        { name: "remote_entity", selector: { entity: { domain: "remote" } } },
        { name: "name", selector: { text: {} } },
        { name: "show_source_picker", selector: { boolean: {} } },
      ],
      computeLabel: (schema, localize) => {
        const language = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
        return (
          translate(`editor.${schema.name}`, language) ||
          (typeof localize === "function" ? localize(schema.name) : schema.name)
        );
      },
    };
  }

  static getStubConfig(hass, entities = []) {
    const tvEntity =
      entities.find(
        (entityId) =>
          entityId.startsWith("media_player.") &&
          hass?.states?.[entityId]?.attributes?.device_class === "tv"
      ) ||
      entities.find((entityId) => entityId.startsWith("media_player.")) ||
      "";
    return {
      entity: tvEntity,
      remote_entity: "",
      name: "",
      show_source_picker: true,
    };
  }

  setConfig(config) {
    const rawEntities = [];
    if (Array.isArray(config?.entities)) {
      for (const id of config.entities) {
        if (typeof id === "string" && id.trim()) {
          rawEntities.push(id.trim());
        }
      }
    }
    if (
      typeof config?.entity === "string" &&
      config.entity.trim() &&
      !rawEntities.includes(config.entity.trim())
    ) {
      rawEntities.unshift(config.entity.trim());
    }
    if (rawEntities.length === 0) {
      throw new Error("entity or entities is required for mj-tv-card");
    }

    this._closeSourceMenu();
    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }

    this._config = {
      name: "",
      show_source_picker: true,
      ...config,
      entities: rawEntities,
      entity: rawEntities[0],
    };

    if (!this._selectedEntityId || !rawEntities.includes(this._selectedEntityId)) {
      this._selectedEntityId = null;
    }
    this._lastRenderSignature = "";
    if (this._hass) {
      this._evaluateAndRender(true);
    }
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._config?.entities?.length && this._hass) {
      this._evaluateAndRender(true);
    }
  }

  disconnectedCallback() {
    this._stopProgressTicker();
    this._closeSourceMenu();
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config?.entities?.length || !this.isConnected) {
      return;
    }
    if (this._isDraggingVolume || this._closeDropdownMenu) {
      this._hasPendingRender = true;
      return;
    }
    if (!this._lastRenderSignature) {
      this._evaluateAndRender(true);
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (this.isConnected && !this._isDraggingVolume && !this._closeDropdownMenu) {
        this._evaluateAndRender(false);
      }
    }, 150);
  }

  getCardSize() {
    const entityId = this._resolveActiveTvEntityId();
    const state = this._hass?.states?.[entityId]?.state || "off";
    return isTvStateActive(state) ? 3 : 1;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
    };
  }

  _resolveActiveTvEntityId() {
    const candidates = this._config.entities || [];
    if (candidates.length === 0) {
      return "";
    }
    if (this._selectedEntityId && candidates.includes(this._selectedEntityId)) {
      return this._selectedEntityId;
    }
    const activeTv = candidates.find((id) => isTvStateActive(this._hass?.states?.[id]?.state));
    return activeTv || candidates[0];
  }

  _resolveConfiguredRemoteFor(entityId) {
    if (this._config.remotes && typeof this._config.remotes === "object") {
      const mapped = this._config.remotes[entityId];
      if (typeof mapped === "string" && mapped.trim()) {
        return mapped.trim();
      }
    }
    if (
      typeof this._config.remote_entity === "string" &&
      this._config.remote_entity.trim() &&
      entityId === this._config.entity
    ) {
      return this._config.remote_entity.trim();
    }
    return null;
  }

  _resolveTvDisplayName(entityId, language) {
    if (this._config.name && (this._config.entities?.length || 1) === 1) {
      return this._config.name;
    }
    const stateObj = this._hass?.states?.[entityId];
    const rawName = String(stateObj?.attributes?.friendly_name || entityId).trim();
    if (this._config.localization) {
      return localizeEntityName(entityId, rawName, this._config, language);
    }
    return rawName;
  }

  _collectSnapshot() {
    const hass = this._hass;
    const language = resolveLanguage(this._config, hass);
    const entityIds = this._config.entities || [];
    const entityId = this._resolveActiveTvEntityId();
    const stateObj = hass?.states?.[entityId];
    const attrs = stateObj?.attributes || {};
    const rawState = String(stateObj?.state || "unavailable").toLowerCase();
    const isActive = isTvStateActive(rawState);
    const isPlaying = rawState === "playing" || rawState === "buffering";
    const features = Number(attrs.supported_features || 0);

    const name = this._resolveTvDisplayName(entityId, language);

    const configuredRemote = this._resolveConfiguredRemoteFor(entityId);
    const remoteInfo = discoverTvRemoteEntity(hass, entityId, configuredRemote);
    const remoteEntityId = remoteInfo.entityId;
    const remoteStateObj = remoteEntityId ? hass?.states?.[remoteEntityId] : null;
    const remoteAvailable = Boolean(
      remoteEntityId && remoteStateObj && remoteStateObj.state !== "unavailable"
    );
    const remoteCommands = resolveRemotePlatformCommands(remoteInfo.platform);

    const sourcesAndApps = collectTvSourcesAndApps(hass, entityId, remoteEntityId);

    const rawAppOrSource = String(
      attrs.app_name ||
        attrs.source ||
        remoteStateObj?.attributes?.current_activity ||
        ""
    ).trim();
    const appPresentation = resolveTvAppPresentation(hass, entityId, rawAppOrSource);
    const currentAppLabel = appPresentation.name || rawAppOrSource;
    const activeCatalogItem = sourcesAndApps.find((item) => item.isActive) || null;
    const activeBrand = activeCatalogItem
      ? activeCatalogItem
      : currentAppLabel
        ? resolveTvSourceBrandPresentation(currentAppLabel, rawAppOrSource, "app", appPresentation)
        : { icon: "mdi:television", customSvg: "", iconColor: "", iconBg: "" };

    const rawMediaTitle = String(attrs.media_title || "").trim();
    const mediaTitlePresentation = rawMediaTitle
      ? resolveTvAppPresentation(hass, entityId, rawMediaTitle)
      : null;
    const mediaTitle = mediaTitlePresentation?.name || rawMediaTitle;
    const mediaSubtitle = String(attrs.media_series_title || attrs.media_artist || "").trim();

    let secondaryLine = "";
    if (
      mediaTitle &&
      normalizeComparableText(mediaTitle) !== normalizeComparableText(currentAppLabel)
    ) {
      secondaryLine = mediaSubtitle
        ? `${mediaTitle} · ${mediaSubtitle}`
        : currentAppLabel
          ? `${currentAppLabel} · ${mediaTitle}`
          : mediaTitle;
    } else if (currentAppLabel) {
      secondaryLine = currentAppLabel;
    }

    const rawArtwork = appPresentation.pictureUrl || "";
    const artwork = rawArtwork && !isArtworkUrlFailed(rawArtwork) ? rawArtwork : "";

    let volumeEntityId = entityId;
    let volumeTargetLabel = "";
    let volumeFeatures = features;
    let volumeAttrs = attrs;
    const passthroughTargetId = isActive
      ? findSameAreaPassthroughVolumeTarget(hass, entityId)
      : null;
    if (passthroughTargetId && hass?.states?.[passthroughTargetId]) {
      const passthroughState = hass.states[passthroughTargetId];
      volumeEntityId = passthroughTargetId;
      volumeAttrs = passthroughState.attributes || {};
      volumeFeatures = Number(volumeAttrs.supported_features || 0);
      volumeTargetLabel = String(volumeAttrs.friendly_name || passthroughTargetId).trim();
    }

    const canVolumeSet = Boolean(volumeFeatures & FEATURE_VOLUME_SET);
    const canVolumeStep = Boolean(volumeFeatures & FEATURE_VOLUME_STEP) || remoteAvailable;
    const canMute =
      Boolean(volumeFeatures & FEATURE_VOLUME_MUTE) ||
      Boolean(remoteAvailable && remoteCommands.mute);
    const isMuted = Boolean(volumeAttrs.is_volume_muted);
    const rawVolume = Number(volumeAttrs.volume_level);
    const volumeLevel = Number.isNaN(rawVolume) ? null : Math.max(0, Math.min(1, rawVolume));
    const volumePercent = volumeLevel !== null ? Math.round(volumeLevel * 100) : null;

    const {
      mediaPosition,
      mediaDuration,
      mediaPositionUpdatedAt,
      hasProgress,
      hasElapsedOnly,
    } = resolveTvPlaybackProgress(hass, entityId);
    const canSeek = Boolean(features & FEATURE_SEEK) && hasProgress;
    const livePosition =
      hasProgress || hasElapsedOnly
        ? computeLiveTvPosition(mediaPosition, mediaPositionUpdatedAt, mediaDuration, isPlaying)
        : 0;
    const canRemoteRewind = Boolean(remoteAvailable && remoteCommands.rewind);
    const canRemoteFastForward = Boolean(remoteAvailable && remoteCommands.fast_forward);

    const canTurnOn = Boolean(features & FEATURE_TURN_ON) || remoteAvailable;
    const canTurnOff = Boolean(features & FEATURE_TURN_OFF) || remoteAvailable;
    const canPlay = Boolean(features & FEATURE_PLAY);
    const canPause = Boolean(features & FEATURE_PAUSE);
    const canPlayPause =
      canPlay || canPause || Boolean(remoteAvailable && remoteCommands.play_pause);
    const canPrev =
      canSeek || canRemoteRewind || Boolean(features & FEATURE_PREVIOUS_TRACK);
    const canNext =
      canSeek || canRemoteFastForward || Boolean(features & FEATURE_NEXT_TRACK);
    const canStop = Boolean(features & FEATURE_STOP);
    const canSelectSource =
      this._config.show_source_picker !== false &&
      sourcesAndApps.length > 0 &&
      (Boolean(features & FEATURE_SELECT_SOURCE) || remoteAvailable);

    const stateLabel = translate(`state.${rawState}`, language) || rawState;
    const tvChips = entityIds.map((id) => ({
      entityId: id,
      name: this._resolveTvDisplayName(id, language),
      isActive: isTvStateActive(hass?.states?.[id]?.state),
      isSelected: id === entityId,
    }));

    return {
      language,
      entityId,
      configuredRemote,
      tvChips,
      name,
      rawState,
      stateLabel,
      isActive,
      isPlaying,
      currentAppLabel,
      activeSourceValue: activeCatalogItem?.value || rawAppOrSource,
      secondaryLine,
      artwork,
      heroIcon: activeBrand.icon || "mdi:television",
      heroCustomSvg: activeBrand.customSvg || "",
      heroIconColor: activeBrand.iconColor || "",
      heroIconBg: activeBrand.iconBg || "",
      remoteEntityId,
      remoteAvailable,
      remoteCommands,
      sourcesAndApps,
      volumeEntityId,
      volumeTargetLabel,
      volumeLevel,
      volumePercent,
      isMuted,
      canVolumeSet,
      canVolumeStep,
      canMute,
      canTurnOn,
      canTurnOff,
      canPlay,
      canPause,
      canPlayPause,
      canPrev,
      canNext,
      canSeek,
      canRemoteRewind,
      canRemoteFastForward,
      hasProgress,
      hasElapsedOnly,
      mediaDuration,
      mediaPosition,
      mediaPositionUpdatedAt,
      livePosition,
      canStop,
      canSelectSource,
      features,
    };
  }

  _computeSignature(snap) {
    return [
      snap.language,
      snap.entityId,
      snap.name,
      snap.rawState,
      snap.currentAppLabel,
      snap.secondaryLine,
      snap.artwork,
      snap.heroIcon,
      snap.remoteEntityId || "",
      snap.remoteAvailable ? "1" : "0",
      snap.canSeek ? "1" : "0",
      snap.canRemoteRewind ? "1" : "0",
      snap.canRemoteFastForward ? "1" : "0",
      snap.hasProgress ? Math.round(snap.mediaDuration) : 0,
      snap.hasProgress || snap.hasElapsedOnly ? Math.round(snap.mediaPosition) : 0,
      snap.mediaPositionUpdatedAt || "",
      snap.volumeEntityId,
      snap.volumeTargetLabel,
      snap.volumePercent ?? "n",
      snap.isMuted ? "m" : "u",
      snap.sourcesAndApps.map((s) => `${s.value}:${s.isActive ? 1 : 0}`).join(","),
      snap.tvChips.map((c) => `${c.entityId}:${c.isActive ? 1 : 0}:${c.isSelected ? 1 : 0}`).join("|"),
    ].join("#");
  }

  _stopProgressTicker() {
    if (this._progressInterval !== null) {
      window.clearInterval(this._progressInterval);
      this._progressInterval = null;
    }
  }

  _syncProgressTicker(snap) {
    if (snap.isActive && (snap.hasProgress || snap.hasElapsedOnly) && snap.isPlaying) {
      this._activeProgressMeta = {
        mediaPosition: snap.mediaPosition,
        mediaPositionUpdatedAt: snap.mediaPositionUpdatedAt,
        mediaDuration: snap.mediaDuration,
        hasProgress: snap.hasProgress,
      };
      if (this._progressInterval === null) {
        this._progressInterval = window.setInterval(() => {
          if (!this.isConnected || !this._activeProgressMeta) {
            return;
          }
          const { mediaPosition, mediaPositionUpdatedAt, mediaDuration, hasProgress } =
            this._activeProgressMeta;
          const livePos = computeLiveTvPosition(mediaPosition, mediaPositionUpdatedAt, mediaDuration, true);
          const elapsedEl = this.shadowRoot?.getElementById("tv-card-elapsed");
          if (elapsedEl) {
            elapsedEl.textContent = hasProgress
              ? `${formatTvElapsedSeconds(livePos)} / ${formatTvElapsedSeconds(mediaDuration)}`
              : formatTvElapsedSeconds(livePos);
          }
        }, 1000);
      }
    } else {
      this._activeProgressMeta = null;
      this._stopProgressTicker();
    }
  }

  _evaluateAndRender(force = false) {
    const snap = this._collectSnapshot();
    this._syncProgressTicker(snap);
    const nextSignature = this._computeSignature(snap);
    if (!force && nextSignature === this._lastRenderSignature) {
      return;
    }
    this._lastRenderSignature = nextSignature;
    this._render(snap);
  }

  _closeSourceMenu() {
    if (typeof this._closeDropdownMenu === "function") {
      const fn = this._closeDropdownMenu;
      this._closeDropdownMenu = null;
      fn();
    }
    if (this._hasPendingRender && !this._isDraggingVolume) {
      this._hasPendingRender = false;
      this._evaluateAndRender(false);
    }
  }

  _sendRemoteCommand(snap, actionKey) {
    if (!this._hass || !snap.remoteEntityId || !snap.remoteAvailable) {
      return false;
    }
    const command = snap.remoteCommands?.[actionKey];
    if (!command) {
      return false;
    }
    triggerHaptic("light");
    this._hass.callService("remote", "send_command", {
      entity_id: snap.remoteEntityId,
      command,
    });
    return true;
  }

  _togglePower(snap) {
    if (!this._hass) {
      return;
    }
    triggerHaptic("medium");
    if (snap.isActive) {
      if (snap.features & FEATURE_TURN_OFF) {
        this._hass.callService("media_player", "turn_off", { entity_id: snap.entityId });
      } else if (snap.remoteAvailable) {
        this._hass.callService("remote", "turn_off", { entity_id: snap.remoteEntityId });
      }
    } else {
      if (snap.features & FEATURE_TURN_ON) {
        this._hass.callService("media_player", "turn_on", { entity_id: snap.entityId });
      } else if (snap.remoteAvailable) {
        this._hass.callService("remote", "turn_on", { entity_id: snap.remoteEntityId });
      }
    }
  }

  _handlePlayPause(snap) {
    if (!this._hass) {
      return;
    }
    triggerHaptic("light");
    if (snap.isPlaying && snap.canPause) {
      this._hass.callService("media_player", "media_pause", { entity_id: snap.entityId });
    } else if (!snap.isPlaying && snap.canPlay) {
      this._hass.callService("media_player", "media_play", { entity_id: snap.entityId });
    } else if (snap.canPlay || snap.canPause) {
      this._hass.callService("media_player", "media_play_pause", { entity_id: snap.entityId });
    } else {
      this._sendRemoteCommand(snap, "play_pause");
    }
  }

  _handlePrevOrRewind(snap) {
    if (!this._hass) {
      return;
    }
    if (snap.canSeek && snap.mediaDuration > 0) {
      const targetPos = Math.max(0, Math.round(snap.mediaPosition - 15));
      triggerHaptic("light");
      this._hass.callService("media_player", "media_seek", {
        entity_id: snap.entityId,
        seek_position: targetPos,
      });
    } else if (snap.canRemoteRewind) {
      this._sendRemoteCommand(snap, "rewind");
    } else if (snap.features & FEATURE_PREVIOUS_TRACK) {
      triggerHaptic("light");
      this._hass.callService("media_player", "media_previous_track", { entity_id: snap.entityId });
    }
  }

  _handleNextOrFastForward(snap) {
    if (!this._hass) {
      return;
    }
    if (snap.canSeek && snap.mediaDuration > 0) {
      const targetPos = Math.min(
        Math.round(snap.mediaDuration),
        Math.round(snap.mediaPosition + 15)
      );
      triggerHaptic("light");
      this._hass.callService("media_player", "media_seek", {
        entity_id: snap.entityId,
        seek_position: targetPos,
      });
    } else if (snap.canRemoteFastForward) {
      this._sendRemoteCommand(snap, "fast_forward");
    } else if (snap.features & FEATURE_NEXT_TRACK) {
      triggerHaptic("light");
      this._hass.callService("media_player", "media_next_track", { entity_id: snap.entityId });
    }
  }

  _handleMuteToggle(snap) {
    if (!this._hass) {
      return;
    }
    if (snap.features & FEATURE_VOLUME_MUTE || snap.volumeEntityId !== snap.entityId) {
      triggerHaptic("light");
      this._hass.callService("media_player", "volume_mute", {
        entity_id: snap.volumeEntityId,
        is_volume_muted: !snap.isMuted,
      });
    } else {
      this._sendRemoteCommand(snap, "mute");
    }
  }

  _handleVolumeStep(snap, direction) {
    if (!this._hass) {
      return;
    }
    const isUp = direction === "up";
    if (
      snap.volumeEntityId !== snap.entityId ||
      Boolean(snap.features & FEATURE_VOLUME_STEP)
    ) {
      triggerHaptic("light");
      this._hass.callService("media_player", isUp ? "volume_up" : "volume_down", {
        entity_id: snap.volumeEntityId,
      });
    } else {
      this._sendRemoteCommand(snap, isUp ? "volume_up" : "volume_down");
    }
  }

  _activateSourceOrApp(snap, item) {
    if (!this._hass || !item) {
      return;
    }
    triggerHaptic("selection");
    if (item.launchKind === "activity" && snap.remoteEntityId) {
      this._hass.callService("remote", "turn_on", {
        entity_id: snap.remoteEntityId,
        activity: item.value,
      });
      return;
    }
    if (!snap.isActive && snap.canTurnOn) {
      this._hass.callService("media_player", "turn_on", { entity_id: snap.entityId });
    }
    this._hass.callService("media_player", "select_source", {
      entity_id: snap.entityId,
      source: item.value,
    });
  }

  _openSourceMenu(triggerEl, snap) {
    if (this._closeDropdownMenu) {
      this._closeSourceMenu();
      return;
    }
    if (!snap.sourcesAndApps.length) {
      return;
    }
    triggerHaptic("selection");
    this._closeDropdownMenu = openTopLayerDropdownMenu({
      hostElement: this,
      triggerElement: triggerEl,
      selectedValue: snap.activeSourceValue,
      ariaLabel: translate("action.source", snap.language),
      minWidth: 210,
      maxHeight: 320,
      items: snap.sourcesAndApps.map((item) => ({
        value: item.value,
        label: item.label,
        icon: item.icon,
        customSvg: item.customSvg,
        iconColor: item.iconColor,
        iconBg: item.iconBg,
        selected: item.isActive,
      })),
      onSelect: (selectedValue) => {
        const chosen = snap.sourcesAndApps.find((item) => item.value === selectedValue);
        if (chosen) {
          this._activateSourceOrApp(snap, chosen);
        }
      },
      onClose: () => {
        this._closeDropdownMenu = null;
        if (this._hasPendingRender && !this._isDraggingVolume) {
          this._hasPendingRender = false;
          this._evaluateAndRender(false);
        }
      },
    });
  }

  _openRemoteDialog(snap, initialTab = undefined) {
    if (!this._hass || !snap.entityId) {
      return;
    }
    triggerHaptic("selection");
    openTvRemotePopup(this, this._hass, snap.entityId, {
      language: snap.language,
      title: snap.name,
      remoteEntity: snap.configuredRemote,
      initialTab,
    });
  }

  _renderVolumeBarHtml(snap) {
    const muteIcon = snap.isMuted
      ? "mdi:volume-off"
      : snap.volumePercent !== null && snap.volumePercent < 40
        ? "mdi:volume-medium"
        : "mdi:volume-high";
    const muteLabel = translate(snap.isMuted ? "action.unmute" : "action.mute", snap.language);

    if (snap.canVolumeSet && snap.volumeLevel !== null) {
      const pct = snap.isMuted ? 0 : snap.volumePercent;
      return `
        <div class="volume-block">
          <div class="volume-row">
            ${
              snap.canMute
                ? `<button type="button" class="vol-mute-btn ${snap.isMuted ? "is-muted" : ""}" id="btn-mute" title="${escapeHtml(muteLabel)}" aria-label="${escapeHtml(muteLabel)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${muteIcon}"></ha-icon>
                  </button>`
                : `<span class="vol-mute-static"><ha-icon icon="${muteIcon}"></ha-icon></span>`
            }
            ${renderNativeSliderHtml({
              id: "volume-slider",
              value: pct,
              min: 0,
              max: 100,
              ariaLabel: translate("action.volume", snap.language),
            })}
            <span class="vol-pct" id="vol-pct">${pct}%</span>
          </div>
          ${
            snap.volumeTargetLabel
              ? `<div class="vol-target-hint">
                  <ha-icon icon="mdi:soundbar"></ha-icon>
                  <span>${escapeHtml(snap.volumeTargetLabel)}</span>
                </div>`
              : ""
          }
        </div>
      `;
    }

    if (snap.canVolumeStep) {
      return `
        <div class="volume-block">
          <div class="volume-step-row">
            ${
              snap.canMute
                ? `<button type="button" class="step-btn ${snap.isMuted ? "is-muted" : ""}" id="btn-mute" title="${escapeHtml(muteLabel)}" aria-label="${escapeHtml(muteLabel)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${muteIcon}"></ha-icon>
                  </button>`
                : ""
            }
            <button type="button" class="step-btn step-wide" id="btn-vol-down" aria-label="${escapeHtml(translate("action.volume_down", snap.language))}">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:volume-minus"></ha-icon>
            </button>
            <button type="button" class="step-btn step-wide" id="btn-vol-up" aria-label="${escapeHtml(translate("action.volume_up", snap.language))}">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:volume-plus"></ha-icon>
            </button>
          </div>
        </div>
      `;
    }

    return "";
  }

  _renderTransportRowHtml(snap) {
    const buttons = [];
    if (snap.canPrev) {
      const label = translate(
        snap.canSeek
          ? "action.rewind_15"
          : snap.canRemoteRewind
            ? "action.rewind"
            : "action.previous",
        snap.language
      );
      const icon = snap.canSeek
        ? "mdi:rewind-15"
        : snap.canRemoteRewind
          ? "mdi:rewind"
          : "mdi:skip-previous";
      buttons.push(`
        <button type="button" class="transport-btn" id="btn-prev" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (snap.canPlayPause) {
      const isPauseAction = snap.isPlaying && snap.canPause;
      const label = translate(isPauseAction ? "action.pause" : "action.play", snap.language);
      const icon = isPauseAction ? "mdi:pause" : "mdi:play";
      buttons.push(`
        <button type="button" class="transport-btn transport-primary" id="btn-play-pause" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (snap.canNext) {
      const label = translate(
        snap.canSeek
          ? "action.forward_15"
          : snap.canRemoteFastForward
            ? "action.fast_forward"
            : "action.next",
        snap.language
      );
      const icon = snap.canSeek
        ? "mdi:fast-forward-15"
        : snap.canRemoteFastForward
          ? "mdi:fast-forward"
          : "mdi:skip-next";
      buttons.push(`
        <button type="button" class="transport-btn" id="btn-next" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (buttons.length === 0) {
      return "";
    }
    return `<div class="transport-group">${buttons.join("")}</div>`;
  }

  _renderTvSwitcherHtml(snap) {
    if (snap.tvChips.length <= 1) {
      return "";
    }
    return `
      <div class="tv-switcher" role="tablist">
        ${snap.tvChips
          .map(
            (chip) => `
              <button
                type="button"
                class="tv-chip ${chip.isSelected ? "selected" : ""} ${chip.isActive ? "is-on" : ""}"
                data-tv-id="${escapeHtml(chip.entityId)}"
              >
                <ha-ripple></ha-ripple>
                <span class="tv-chip-dot"></span>
                <ha-icon icon="mdi:television"></ha-icon>
                <span class="tv-chip-label">${escapeHtml(chip.name)}</span>
              </button>
            `
          )
          .join("")}
      </div>
    `;
  }

  _render(snap) {
    if (!this.shadowRoot) {
      return;
    }

    const language = snap.language;
    const hasRemotePopupControls =
      snap.remoteAvailable || Boolean(snap.remoteEntityId) || snap.sourcesAndApps.length > 0;
    const powerLabel = translate(snap.isActive ? "action.turn_off" : "action.turn_on", language);
    const remoteLabel = translate("action.remote", language);
    const sourcePillLabel = snap.currentAppLabel || translate("action.source", language);
    const tvSwitcherHtml = this._renderTvSwitcherHtml(snap);

    const artStyle =
      !snap.artwork && (snap.heroIconBg || snap.heroIconColor)
        ? `style="${snap.heroIconBg ? `background:${snap.heroIconBg};` : ""}${snap.heroIconColor ? `color:${snap.heroIconColor};` : ""}"`
        : "";
    const artContentHtml = snap.artwork
      ? `<img class="art-img mj-fade-img" id="hero-art-img" src="${escapeHtml(snap.artwork)}" alt="" />`
      : snap.heroCustomSvg
        ? snap.heroCustomSvg
        : `<ha-icon icon="${escapeHtml(snap.heroIcon)}"></ha-icon>`;

    let cardBodyHtml = "";

    if (!snap.isActive) {
      cardBodyHtml = `
        ${tvSwitcherHtml}
        <div class="calm-row">
          <button type="button" class="calm-info" id="open-more-info">
            <span class="calm-icon">
              <ha-icon icon="mdi:television-off"></ha-icon>
            </span>
            <span class="calm-text">
              <span class="calm-name">${escapeHtml(snap.name)}</span>
              <span class="calm-state">${escapeHtml(snap.stateLabel)}</span>
            </span>
          </button>
          <div class="calm-actions">
            ${
              hasRemotePopupControls
                ? `<button type="button" class="round-btn" id="btn-open-remote" title="${escapeHtml(remoteLabel)}" aria-label="${escapeHtml(remoteLabel)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:remote-tv"></ha-icon>
                  </button>`
                : ""
            }
            ${
              snap.canTurnOn
                ? `<button type="button" class="round-btn power-btn" id="btn-power" title="${escapeHtml(powerLabel)}" aria-label="${escapeHtml(powerLabel)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:power"></ha-icon>
                  </button>`
                : ""
            }
          </div>
        </div>
      `;
    } else {
      cardBodyHtml = `
        <div class="active-shell">
          ${tvSwitcherHtml}
          <div class="hero-top">
            <button type="button" class="hero-media-btn" id="open-more-info">
              <span class="art-box" ${artStyle}>${artContentHtml}</span>
              <span class="header-text">
                <span class="title-line">
                  <span class="tv-name">${escapeHtml(snap.name)}</span>
                  <span class="status-pill"><span>${escapeHtml(snap.stateLabel)}${
                    snap.hasProgress
                      ? ` · <span id="tv-card-elapsed">${formatTvElapsedSeconds(snap.livePosition)} / ${formatTvElapsedSeconds(snap.mediaDuration)}</span>`
                      : snap.hasElapsedOnly
                        ? ` · <span id="tv-card-elapsed">${formatTvElapsedSeconds(snap.livePosition)}</span>`
                        : ""
                  }</span></span>
                </span>
                ${
                  snap.secondaryLine
                    ? `<span class="tv-sub">${escapeHtml(snap.secondaryLine)}</span>`
                    : ""
                }
              </span>
            </button>
            <div class="hero-actions">
              ${
                hasRemotePopupControls
                  ? `<button type="button" class="round-btn remote-btn" id="btn-open-remote" title="${escapeHtml(remoteLabel)}" aria-label="${escapeHtml(remoteLabel)}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:remote-tv"></ha-icon>
                    </button>`
                  : ""
              }
              ${
                snap.canTurnOff
                  ? `<button type="button" class="round-btn power-btn is-on" id="btn-power" title="${escapeHtml(powerLabel)}" aria-label="${escapeHtml(powerLabel)}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:power"></ha-icon>
                    </button>`
                  : ""
              }
            </div>
          </div>

          <div class="action-bar">
            ${this._renderTransportRowHtml(snap)}
            ${
              snap.canSelectSource
                ? `<button type="button" class="mj-dropdown-trigger tv-source-btn" id="btn-source-menu" aria-haspopup="listbox" aria-expanded="false" title="${escapeHtml(translate("action.source", language))}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:import"></ha-icon>
                    <span class="mj-dropdown-label">${escapeHtml(sourcePillLabel)}</span>
                    <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
                  </button>`
                : ""
            }
          </div>

          ${this._renderVolumeBarHtml(snap)}
        </div>
      `;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          --tv-accent: var(--green-color, var(--success-color, #4caf50));
          --tv-accent-rgb: var(--rgb-green-color, 76, 175, 80);
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getImageFadeCss("img.art-img")}
        ha-card {
          position: relative;
          overflow: hidden;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          cursor: pointer;
          transition: border-color 180ms ease;
        }
        ha-card.is-active {
          --mj-ripple-color: var(--tv-accent);
          border-color: rgba(var(--tv-accent-rgb), 0.28);
          background:
            linear-gradient(
              135deg,
              rgba(var(--tv-accent-rgb), 0.11) 0%,
              rgba(var(--tv-accent-rgb), 0.03) 58%,
              transparent 100%
            ),
            var(--ha-card-background, var(--card-background-color));
        }
        ${getNativeRippleSurfaceCss("ha-card", {
          hoverOpacity: "0.05",
          pressedOpacity: "0.12",
          includePosition: false,
        })}
        ha-card:has(button:not(#open-more-info):hover, .mj-slider-track:hover, [role="slider"]:hover) > ha-ripple {
          opacity: 0;
        }

        /* Multi-TV switcher pills */
        .tv-switcher {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .calm-row ~ .tv-switcher,
        ha-card:not(.is-active) .tv-switcher {
          padding: 10px 12px 0;
        }
        .tv-switcher::-webkit-scrollbar {
          display: none;
        }
        .tv-chip {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          height: 32px;
          padding: 0 11px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          --mdc-icon-size: 15px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.06;
          --ha-ripple-pressed-opacity: 0.12;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .tv-chip-label {
          line-height: 1.3;
        }
        .tv-chip-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.28);
        }
        .tv-chip.is-on .tv-chip-dot {
          background: var(--tv-accent);
        }
        .tv-chip.selected {
          background: rgba(var(--tv-accent-rgb), 0.16);
          border-color: rgba(var(--tv-accent-rgb), 0.45);
          color: var(--tv-accent);
          font-weight: 600;
          --ha-ripple-color: var(--tv-accent);
        }

        /* Calm off / standby row */
        .calm-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 6px 12px 6px 6px;
          min-height: 56px;
          box-sizing: border-box;
        }
        .calm-info {
          position: relative;
          appearance: none;
          border: none;
          border-radius: 10px;
          background: transparent;
          color: inherit;
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 6px 8px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .calm-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .calm-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .calm-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .calm-state {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .calm-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .round-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .round-btn:active {
          transform: scale(0.94);
        }
        .round-btn.power-btn.is-on {
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          --ha-ripple-color: var(--tv-accent);
        }

        /* Active TV card: clean single-surface layout matching mj-media-player-card */
        .active-shell {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 14px;
          box-sizing: border-box;
        }
        .hero-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .hero-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .round-btn.remote-btn {
          background: rgba(var(--tv-accent-rgb), 0.12);
          color: var(--tv-accent);
          --ha-ripple-color: var(--tv-accent);
        }
        .hero-media-btn {
          position: relative;
          appearance: none;
          border: none;
          border-radius: 12px;
          background: transparent;
          color: inherit;
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .hero-media-btn:focus-visible,
        .calm-info:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .art-box {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          background: rgba(var(--tv-accent-rgb), 0.15);
          color: var(--tv-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
          --mdc-icon-size: 28px;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
        }
        .art-box svg {
          width: 30px;
          height: 30px;
          display: block;
        }
        .art-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .header-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 4px;
        }
        .title-line {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .tv-name {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tv-sub {
          font-size: 13px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .status-pill {
          height: 22px;
          padding: 0 9px;
          border-radius: 999px;
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          font-size: 11px;
          font-weight: 600;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .status-pill span {
          line-height: normal;
        }

        .action-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: nowrap;
        }
        .transport-group {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .transport-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .transport-btn:active {
          transform: scale(0.93);
        }
        .transport-btn.transport-primary {
          width: 40px;
          height: 40px;
          background: rgba(var(--tv-accent-rgb), 0.2);
          color: var(--tv-accent);
          --mdc-icon-size: 22px;
          --ha-ripple-color: var(--tv-accent);
        }
        ${getDropdownTriggerCss(".tv-source-btn", {
          height: "36px",
          fontSize: "var(--ha-font-size-s, 13px)",
          fontWeight: "var(--ha-font-weight-medium, 500)",
          accentVar: "var(--tv-accent)",
          accentRgbVar: "var(--tv-accent-rgb)",
        })}
        .tv-source-btn {
          margin-left: auto;
          flex: 0 1 auto;
          min-width: 0;
          max-width: 190px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
        }
        .tv-source-btn > ha-icon:first-of-type {
          color: var(--tv-accent);
        }

        /* Volume bar (100% native 42px slider via shared card_styles) */
        .volume-block {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .vol-mute-btn,
        .vol-mute-static {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          padding: 0;
        }
        .vol-mute-btn {
          cursor: pointer;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
        }
        .vol-mute-btn.is-muted {
          color: var(--error-color, #f44336);
        }
        .vol-pct {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          min-width: 34px;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }
        .vol-target-hint {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding-left: 44px;
          font-size: 11.5px;
          color: var(--secondary-text-color);
          --mdc-icon-size: 14px;
        }
        .volume-step-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .step-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          height: 40px;
          min-width: 40px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
        }
        .step-btn.step-wide {
          flex: 1;
        }
        .step-btn.is-muted {
          color: var(--error-color, #f44336);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.14);
        }

        ${getNativeSliderCss({
          defaultHeight: "var(--feature-height, 42px)",
          compactHeight: "36px",
          accentVar: "var(--tv-accent)",
          accentRgbVar: "var(--tv-accent-rgb)",
        })}
        ${getReducedMotionCss()}
      </style>
      <ha-card id="tv-card-surface" class="${snap.isActive ? "is-active" : ""}">
        <ha-ripple></ha-ripple>
        ${cardBodyHtml}
      </ha-card>
    `;

    bindFadeImages(this.shadowRoot, "img.art-img");
    this._bindEvents(snap);
  }

  _bindEvents(snap) {
    if (!this.shadowRoot) {
      return;
    }

    const artImg = this.shadowRoot.getElementById("hero-art-img");
    if (artImg && snap.artwork) {
      artImg.addEventListener("error", () => {
        markArtworkUrlFailed(snap.artwork);
        this._evaluateAndRender(true);
      });
    }

    this.shadowRoot.querySelectorAll("[data-tv-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextId = btn.getAttribute("data-tv-id");
        if (nextId && nextId !== this._selectedEntityId) {
          triggerHaptic("selection");
          this._selectedEntityId = nextId;
          this._evaluateAndRender(true);
        }
      });
    });

    this.shadowRoot.getElementById("tv-card-surface")?.addEventListener("click", (clickEvent) => {
      if (
        clickEvent.target?.closest?.(
          'button:not(#open-more-info), .mj-slider-track, [role="slider"], .tv-switcher'
        )
      ) {
        return;
      }
      this._openRemoteDialog(snap);
    });

    this.shadowRoot.getElementById("open-more-info")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      this._openRemoteDialog(snap);
    });

    this.shadowRoot.getElementById("btn-power")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      this._togglePower(snap);
    });

    this.shadowRoot.getElementById("btn-open-remote")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      this._openRemoteDialog(snap, "remote");
    });

    const sourceBtn = this.shadowRoot.getElementById("btn-source-menu");
    if (sourceBtn) {
      sourceBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        this._openSourceMenu(sourceBtn, snap);
      });
    }

    this.shadowRoot.getElementById("btn-prev")?.addEventListener("click", () => {
      this._handlePrevOrRewind(snap);
    });
    this.shadowRoot.getElementById("btn-play-pause")?.addEventListener("click", () => {
      this._handlePlayPause(snap);
    });
    this.shadowRoot.getElementById("btn-next")?.addEventListener("click", () => {
      this._handleNextOrFastForward(snap);
    });

    this.shadowRoot.getElementById("btn-mute")?.addEventListener("click", () => {
      this._handleMuteToggle(snap);
    });
    this.shadowRoot.getElementById("btn-vol-down")?.addEventListener("click", () => {
      this._handleVolumeStep(snap, "down");
    });
    this.shadowRoot.getElementById("btn-vol-up")?.addEventListener("click", () => {
      this._handleVolumeStep(snap, "up");
    });

    const sliderElement = this.shadowRoot.getElementById("volume-slider");
    const volPctEl = this.shadowRoot.getElementById("vol-pct");
    if (sliderElement) {
      const commitVolume = (percentVal) => {
        if (!this._hass) {
          return;
        }
        const level = Math.max(0, Math.min(1, Math.round(percentVal) / 100));
        this._hass.callService("media_player", "volume_set", {
          entity_id: snap.volumeEntityId,
          volume_level: Number(level.toFixed(2)),
        });
      };

      bindAxisLockedSlider(sliderElement, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingVolume = true;
        },
        onInput: (nextPercent) => {
          if (volPctEl) {
            volPctEl.textContent = `${nextPercent}%`;
          }
          if (this._volumeCommitTimer === null) {
            this._volumeCommitTimer = window.setTimeout(() => {
              this._volumeCommitTimer = null;
              commitVolume(Number(sliderElement.getAttribute("data-value") ?? nextPercent));
            }, 120);
          }
        },
        onCommit: (nextPercent) => {
          if (this._volumeCommitTimer !== null) {
            window.clearTimeout(this._volumeCommitTimer);
            this._volumeCommitTimer = null;
          }
          if (volPctEl) {
            volPctEl.textContent = `${nextPercent}%`;
          }
          commitVolume(nextPercent);
        },
        onDragEnd: () => {
          this._isDraggingVolume = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._evaluateAndRender(false);
          }
        },
      });
    }
  }
}

if (!customElements.get("mj-tv-card")) {
  customElements.define("mj-tv-card", MjTvCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-tv-card")) {
  window.customCards.push({
    type: "mj-tv-card",
    name: "MJ TV card",
    description:
      "State-aware TV controller with passthrough volume, source selector, and native TV remote popup.",
    preview: true,
  });
}
