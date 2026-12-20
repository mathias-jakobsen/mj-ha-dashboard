/**
 * MJ TV Card
 * First-party, state-aware TV control card paired visually with `custom:mj-music-card`.
 *
 * - Calm single-row layout when off/standby (with Power + quick expand button).
 * - Clean active console when on/playing/paused with artwork/app icon, source dropdown,
 *   capability-aware transport controls, native 42px axis-locked volume slider (with automatic
 *   same-area passthrough soundbar/AVR volume inheritance), and a 1-tap `Remote` toggle.
 * - Expanding `Remote` opens a `mj-music-card`-matched panel (2-column split on tablet/desktop,
 *   stacked on phone) with two tabs: a tactile circular D-pad + navigation (`Back`, `Home`, `Menu`)
 *   and a categorized `Sources & apps` browser (`All`, `Apps`, `Inputs`).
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
} from "../strategy/helpers/tv_remote.js";
import { getNativeSliderCss, getReducedMotionCss } from "./shared/card_styles.js";
import { openMediaPlayerPopup } from "./shared/media_player_popup.js";
import { findSameAreaPassthroughVolumeTarget } from "./shared/music_playback.js";
import {
  bindAxisLockedSlider,
  escapeHtml,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ TV card",
    "card.description": "State-aware TV controller with passthrough volume, tactile D-pad remote, and sources/apps browser.",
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
    "action.close_remote": "Hide remote",
    "action.sources": "Sources & apps",
    "action.source": "Source",
    "action.play": "Play",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Previous",
    "action.next": "Next",
    "action.rewind": "Rewind",
    "action.fast_forward": "Fast forward",
    "action.mute": "Mute",
    "action.unmute": "Unmute",
    "action.volume": "Volume",
    "action.volume_down": "Volume down",
    "action.volume_up": "Volume up",
    "remote.up": "Up",
    "remote.down": "Down",
    "remote.left": "Left",
    "remote.right": "Right",
    "remote.ok": "OK",
    "remote.back": "Back",
    "remote.home": "Home",
    "remote.menu": "Menu",
    "remote.no_entity": "No remote entity linked to this TV",
    "remote.no_entity_hint": "Link a remote.* entity via options.media.tv_remotes or remote_entity in card config.",
    "filter.all": "All",
    "filter.apps": "Apps",
    "filter.inputs": "Inputs",
    "sources.empty": "No sources or apps reported by this TV",
    "editor.entity": "TV media player entity",
    "editor.remote_entity": "Remote entity (optional override)",
    "editor.name": "Name (optional)",
    "editor.show_source_picker": "Show source selector",
  },
  da: {
    "card.name": "MJ TV-kort",
    "card.description": "Tilstandsbevidst TV-styring med passthrough-lydstyrke, visuel fjernbetjening samt kilde- og app-vælger.",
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
    "action.close_remote": "Skjul fjernbetjening",
    "action.sources": "Kilder & apps",
    "action.source": "Kilde",
    "action.play": "Afspil",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Forrige",
    "action.next": "Næste",
    "action.rewind": "Spol tilbage",
    "action.fast_forward": "Spol frem",
    "action.mute": "Slå lyd fra",
    "action.unmute": "Slå lyd til",
    "action.volume": "Lydstyrke",
    "action.volume_down": "Skru ned",
    "action.volume_up": "Skru op",
    "remote.up": "Op",
    "remote.down": "Ned",
    "remote.left": "Venstre",
    "remote.right": "Højre",
    "remote.ok": "OK",
    "remote.back": "Tilbage",
    "remote.home": "Hjem",
    "remote.menu": "Menu",
    "remote.no_entity": "Ingen fjernbetjening tilkoblet dette TV",
    "remote.no_entity_hint": "Kobl en remote.*-entitet via options.media.tv_remotes eller remote_entity i kortets konfiguration.",
    "filter.all": "Alle",
    "filter.apps": "Apps",
    "filter.inputs": "Indgange",
    "sources.empty": "Ingen kilder eller apps rapporteret fra dette TV",
    "editor.entity": "TV medieafspiller-entitet",
    "editor.remote_entity": "Fjernbetjening-entitet (valgfri)",
    "editor.name": "Navn (valgfrit)",
    "editor.show_source_picker": "Vis kildevælger",
  },
};

const FEATURE_PAUSE = 1;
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

function isTvStateActive(rawState) {
  return ["on", "playing", "paused", "buffering"].includes(String(rawState || "").toLowerCase());
}

class MjTvCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._selectedEntityId = null;
    this._isRemoteExpanded = false;
    this._activeTab = "remote"; // "remote" | "sources"
    this._sourceCategoryFilter = "all"; // "all" | "app" | "input"
    this._lastRenderSignature = "";
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
    this._volumeCommitTimer = null;
    this._hassThrottleTimer = null;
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
    if (typeof config?.entity === "string" && config.entity.trim() && !rawEntities.includes(config.entity.trim())) {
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
      default_expanded: false,
      ...config,
      entities: rawEntities,
      entity: rawEntities[0],
    };

    if (!this._selectedEntityId || !rawEntities.includes(this._selectedEntityId)) {
      this._selectedEntityId = null;
    }
    if (config?.default_expanded === true) {
      this._isRemoteExpanded = true;
    }
    this._lastRenderSignature = "";
    if (this._hass) {
      this._evaluateAndRender(true);
    }
  }

  connectedCallback() {
    if (this._config?.entities?.length && this._hass) {
      this._evaluateAndRender(true);
    }
  }

  disconnectedCallback() {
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
    return this._isRemoteExpanded ? 5 : 2;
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
    const isUnavailable = !stateObj || rawState === "unavailable" || rawState === "unknown";
    const isActive = isTvStateActive(rawState);
    const isPlaying = rawState === "playing" || rawState === "buffering";
    const isPaused = rawState === "paused";
    const features = Number(attrs.supported_features || 0);

    const name = this._resolveTvDisplayName(entityId, language);

    // Remote discovery (explicit config -> same device -> Universal Media Player active_child -> same area).
    const configuredRemote = this._resolveConfiguredRemoteFor(entityId);
    const remoteInfo = discoverTvRemoteEntity(hass, entityId, configuredRemote);
    const remoteEntityId = remoteInfo.entityId;
    const remoteStateObj = remoteEntityId ? hass?.states?.[remoteEntityId] : null;
    const remoteAvailable = Boolean(
      remoteEntityId && remoteStateObj && remoteStateObj.state !== "unavailable"
    );
    const remoteCommands = resolveRemotePlatformCommands(remoteInfo.platform);

    // Resolve sources & apps catalog (media_player.source_list + remote.activity_list).
    const sourcesAndApps = collectTvSourcesAndApps(hass, entityId, remoteEntityId);
    const hasApps = sourcesAndApps.some((item) => item.category === "app");
    const hasInputs = sourcesAndApps.some((item) => item.category === "input");

    // Current app / source presentation via tv_apps.js.
    const rawAppOrSource = String(
      attrs.app_name ||
        attrs.source ||
        remoteStateObj?.attributes?.current_activity ||
        ""
    ).trim();
    const appPresentation = resolveTvAppPresentation(hass, entityId, rawAppOrSource);
    const currentAppLabel = appPresentation.name || rawAppOrSource;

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
    const heroIcon = appPresentation.icon || "mdi:television";

    // Volume target: automatically inherit active same-area passthrough soundbar/AVR.
    let volumeEntityId = entityId;
    let volumeTargetLabel = "";
    let volumeFeatures = features;
    let volumeAttrs = attrs;
    const passthroughTarget = isActive
      ? findSameAreaPassthroughVolumeTarget(hass, entityId)
      : null;
    if (passthroughTarget) {
      volumeEntityId = passthroughTarget.entityId;
      volumeTargetLabel = passthroughTarget.friendlyName || "";
      volumeFeatures = passthroughTarget.features;
      volumeAttrs = passthroughTarget.attributes;
    }

    const canVolumeSet = Boolean(volumeFeatures & FEATURE_VOLUME_SET);
    const canVolumeStep = Boolean(volumeFeatures & FEATURE_VOLUME_STEP) || remoteAvailable;
    const canMute = Boolean(volumeFeatures & FEATURE_VOLUME_MUTE) || Boolean(remoteAvailable && remoteCommands.mute);
    const isMuted = Boolean(volumeAttrs.is_volume_muted);
    const rawVolume = Number(volumeAttrs.volume_level);
    const volumeLevel = Number.isNaN(rawVolume)
      ? null
      : Math.max(0, Math.min(1, rawVolume));
    const volumePercent = volumeLevel !== null ? Math.round(volumeLevel * 100) : null;

    const canTurnOn = Boolean(features & FEATURE_TURN_ON) || Boolean(remoteAvailable);
    const canTurnOff = Boolean(features & FEATURE_TURN_OFF) || Boolean(remoteAvailable);
    const canPlay = Boolean(features & FEATURE_PLAY);
    const canPause = Boolean(features & FEATURE_PAUSE);
    const canPlayPause = canPlay || canPause || Boolean(remoteAvailable && remoteCommands.play_pause);
    const canPrev = Boolean(features & FEATURE_PREVIOUS_TRACK) || Boolean(remoteAvailable && remoteCommands.rewind);
    const canNext = Boolean(features & FEATURE_NEXT_TRACK) || Boolean(remoteAvailable && remoteCommands.fast_forward);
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
      tvChips,
      name,
      rawState,
      stateLabel,
      isUnavailable,
      isActive,
      isPlaying,
      isPaused,
      currentAppLabel,
      secondaryLine,
      artwork,
      heroIcon,
      remoteEntityId,
      remotePlatform: remoteInfo.platform,
      remoteAvailable,
      remoteCommands,
      sourcesAndApps,
      hasApps,
      hasInputs,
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
      snap.volumeEntityId,
      snap.volumeTargetLabel,
      snap.volumePercent ?? "n",
      snap.isMuted ? "m" : "u",
      this._isRemoteExpanded ? "exp" : "cmp",
      this._activeTab,
      this._sourceCategoryFilter,
      snap.sourcesAndApps.map((s) => `${s.value}:${s.isActive ? 1 : 0}`).join(","),
      snap.tvChips.map((c) => `${c.entityId}:${c.isActive ? 1 : 0}:${c.isSelected ? 1 : 0}`).join("|"),
    ].join("#");
  }

  _evaluateAndRender(force = false) {
    const snap = this._collectSnapshot();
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
    if (snap.features & FEATURE_PREVIOUS_TRACK) {
      triggerHaptic("light");
      this._hass.callService("media_player", "media_previous_track", { entity_id: snap.entityId });
    } else {
      this._sendRemoteCommand(snap, "rewind");
    }
  }

  _handleNextOrFastForward(snap) {
    if (!this._hass) {
      return;
    }
    if (snap.features & FEATURE_NEXT_TRACK) {
      triggerHaptic("light");
      this._hass.callService("media_player", "media_next_track", { entity_id: snap.entityId });
    } else {
      this._sendRemoteCommand(snap, "fast_forward");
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

  _openSourceMenu(anchorEl, snap) {
    if (this._closeDropdownMenu) {
      this._closeSourceMenu();
      return;
    }
    if (!snap.sourcesAndApps.length) {
      return;
    }
    triggerHaptic("selection");
    this._closeDropdownMenu = openTopLayerDropdownMenu({
      anchorElement: anchorEl,
      ariaLabel: translate("action.source", snap.language),
      minWidth: 210,
      maxHeight: 300,
      items: snap.sourcesAndApps.map((item) => ({
        value: item.value,
        label: item.label,
        icon: item.icon,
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

  _renderVolumeBarHtml(snap) {
    const muteIcon = snap.isMuted
      ? "mdi:volume-off"
      : snap.volumePercent !== null && snap.volumePercent < 40
        ? "mdi:volume-medium"
        : "mdi:volume-high";
    const muteLabel = translate(snap.isMuted ? "action.unmute" : "action.mute", snap.language);

    if (snap.canVolumeSet && snap.volumeLevel !== null) {
      const pct = snap.isMuted ? 0 : snap.volumePercent;
      const ratio = Math.max(0, Math.min(1, pct / 100));
      return `
        <div class="volume-block">
          <div class="volume-row">
            ${
              snap.canMute
                ? `<button type="button" class="vol-mute-btn ${snap.isMuted ? "is-muted" : ""}" id="btn-mute" title="${escapeHtml(muteLabel)}" aria-label="${escapeHtml(muteLabel)}">
                    <ha-icon icon="${muteIcon}"></ha-icon>
                  </button>`
                : `<span class="vol-mute-static"><ha-icon icon="${muteIcon}"></ha-icon></span>`
            }
            <div
              class="mj-slider-track"
              id="volume-slider"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${pct}"
              aria-label="${escapeHtml(translate("action.volume", snap.language))}"
              data-value="${pct}"
              style="--slider-pct:${pct}%;--slider-ratio:${ratio.toFixed(4)};"
            >
              <div class="mj-slider-rail">
                <div class="mj-slider-fill"></div>
                <div class="mj-slider-thumb"></div>
              </div>
            </div>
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
                    <ha-icon icon="${muteIcon}"></ha-icon>
                  </button>`
                : ""
            }
            <button type="button" class="step-btn step-wide" id="btn-vol-down" aria-label="${escapeHtml(translate("action.volume_down", snap.language))}">
              <ha-icon icon="mdi:volume-minus"></ha-icon>
            </button>
            <button type="button" class="step-btn step-wide" id="btn-vol-up" aria-label="${escapeHtml(translate("action.volume_up", snap.language))}">
              <ha-icon icon="mdi:volume-plus"></ha-icon>
            </button>
          </div>
        </div>
      `;
    }

    return "";
  }

  _renderTransportRowHtml(snap, compact = false) {
    const buttons = [];
    if (snap.canPrev) {
      const label = translate(
        snap.features & FEATURE_PREVIOUS_TRACK ? "action.previous" : "action.rewind",
        snap.language
      );
      const icon = snap.features & FEATURE_PREVIOUS_TRACK ? "mdi:skip-previous" : "mdi:rewind";
      buttons.push(`
        <button type="button" class="transport-btn" id="btn-prev" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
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
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (snap.canNext) {
      const label = translate(
        snap.features & FEATURE_NEXT_TRACK ? "action.next" : "action.fast_forward",
        snap.language
      );
      const icon = snap.features & FEATURE_NEXT_TRACK ? "mdi:skip-next" : "mdi:fast-forward";
      buttons.push(`
        <button type="button" class="transport-btn" id="btn-next" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (snap.canStop && !compact) {
      const label = translate("action.stop", snap.language);
      buttons.push(`
        <button type="button" class="transport-btn" id="btn-stop" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-icon icon="${iconForStop()}"></ha-icon>
        </button>
      `);
    }
    if (buttons.length === 0) {
      return "";
    }
    return `<div class="transport-group">${buttons.join("")}</div>`;
  }

  _renderRemoteTabHtml(snap) {
    if (!snap.remoteAvailable) {
      return `
        <div class="remote-empty">
          <div class="remote-empty-icon"><ha-icon icon="mdi:remote-tv-off"></ha-icon></div>
          <div class="remote-empty-title">${escapeHtml(translate("remote.no_entity", snap.language))}</div>
          <div class="remote-empty-hint">${escapeHtml(translate("remote.no_entity_hint", snap.language))}</div>
        </div>
      `;
    }

    return `
      <div class="remote-stage">
        <div class="dpad-shell" role="group" aria-label="${escapeHtml(translate("action.remote", snap.language))}">
          <button type="button" class="dpad-dir dpad-up" data-remote-cmd="up" title="${escapeHtml(translate("remote.up", snap.language))}" aria-label="${escapeHtml(translate("remote.up", snap.language))}">
            <ha-icon icon="mdi:chevron-up"></ha-icon>
          </button>
          <button type="button" class="dpad-dir dpad-right" data-remote-cmd="right" title="${escapeHtml(translate("remote.right", snap.language))}" aria-label="${escapeHtml(translate("remote.right", snap.language))}">
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
          <button type="button" class="dpad-dir dpad-down" data-remote-cmd="down" title="${escapeHtml(translate("remote.down", snap.language))}" aria-label="${escapeHtml(translate("remote.down", snap.language))}">
            <ha-icon icon="mdi:chevron-down"></ha-icon>
          </button>
          <button type="button" class="dpad-dir dpad-left" data-remote-cmd="left" title="${escapeHtml(translate("remote.left", snap.language))}" aria-label="${escapeHtml(translate("remote.left", snap.language))}">
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
          <button type="button" class="dpad-ok" data-remote-cmd="select" title="${escapeHtml(translate("remote.ok", snap.language))}" aria-label="${escapeHtml(translate("remote.ok", snap.language))}">
            <span>${escapeHtml(translate("remote.ok", snap.language))}</span>
          </button>
        </div>
        <div class="nav-btn-row">
          <button type="button" class="nav-pill-btn" data-remote-cmd="back">
            <ha-icon icon="mdi:arrow-left"></ha-icon>
            <span>${escapeHtml(translate("remote.back", snap.language))}</span>
          </button>
          <button type="button" class="nav-pill-btn" data-remote-cmd="home">
            <ha-icon icon="mdi:home-outline"></ha-icon>
            <span>${escapeHtml(translate("remote.home", snap.language))}</span>
          </button>
          <button type="button" class="nav-pill-btn" data-remote-cmd="menu">
            <ha-icon icon="mdi:menu"></ha-icon>
            <span>${escapeHtml(translate("remote.menu", snap.language))}</span>
          </button>
        </div>
      </div>
    `;
  }

  _renderSourcesTabHtml(snap) {
    const allItems = snap.sourcesAndApps;
    if (allItems.length === 0) {
      return `
        <div class="remote-empty">
          <div class="remote-empty-icon"><ha-icon icon="mdi:television-guide"></ha-icon></div>
          <div class="remote-empty-title">${escapeHtml(translate("sources.empty", snap.language))}</div>
        </div>
      `;
    }

    const showCategoryPills = snap.hasApps && snap.hasInputs;
    const effectiveFilter =
      showCategoryPills && ["all", "app", "input"].includes(this._sourceCategoryFilter)
        ? this._sourceCategoryFilter
        : "all";

    const filteredItems =
      effectiveFilter === "all"
        ? allItems
        : allItems.filter((item) => item.category === effectiveFilter);

    const appCount = allItems.filter((item) => item.category === "app").length;
    const inputCount = allItems.filter((item) => item.category === "input").length;

    const filterRowHtml = showCategoryPills
      ? `
        <div class="filter-bar" role="tablist">
          <button type="button" class="filter-chip ${effectiveFilter === "all" ? "active" : ""}" data-src-filter="all">
            ${escapeHtml(translate("filter.all", snap.language))} <span class="chip-count">${allItems.length}</span>
          </button>
          <button type="button" class="filter-chip ${effectiveFilter === "app" ? "active" : ""}" data-src-filter="app">
            ${escapeHtml(translate("filter.apps", snap.language))} <span class="chip-count">${appCount}</span>
          </button>
          <button type="button" class="filter-chip ${effectiveFilter === "input" ? "active" : ""}" data-src-filter="input">
            ${escapeHtml(translate("filter.inputs", snap.language))} <span class="chip-count">${inputCount}</span>
          </button>
        </div>
      `
      : "";

    return `
      <div class="sources-stage">
        ${filterRowHtml}
        <div class="sources-grid" id="sources-grid">
          ${filteredItems
            .map(
              (item) => `
                <button
                  type="button"
                  class="source-tile ${item.isActive ? "is-active" : ""}"
                  data-source-value="${escapeHtml(item.value)}"
                  title="${escapeHtml(item.label)}"
                >
                  <span class="source-tile-icon">
                    <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
                  </span>
                  <span class="source-tile-label">${escapeHtml(item.label)}</span>
                  ${item.isActive ? `<span class="source-active-dot"></span>` : ""}
                </button>
              `
            )
            .join("")}
        </div>
      </div>
    `;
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
                <span class="tv-chip-dot"></span>
                <ha-icon icon="mdi:television"></ha-icon>
                <span>${escapeHtml(chip.name)}</span>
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

    const prevSourcesScrollTop = this.shadowRoot.getElementById("sources-grid")?.scrollTop || 0;
    const language = snap.language;
    const isExpanded = this._isRemoteExpanded;
    const hasExpandableControls = snap.remoteAvailable || snap.sourcesAndApps.length > 0;
    const powerLabel = translate(snap.isActive ? "action.turn_off" : "action.turn_on", language);
    const remoteToggleLabel = translate(
      isExpanded ? "action.close_remote" : "action.remote",
      language
    );
    const sourcePillLabel = snap.currentAppLabel || translate("action.source", language);

    const tvSwitcherHtml = this._renderTvSwitcherHtml(snap);

    let cardBodyHtml = "";

    if (!snap.isActive && !isExpanded) {
      // Calm, single-row off/standby view matching mj-media-player-card.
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
              hasExpandableControls
                ? `<button type="button" class="round-btn" id="btn-toggle-remote" title="${escapeHtml(remoteToggleLabel)}" aria-label="${escapeHtml(remoteToggleLabel)}">
                    <ha-icon icon="mdi:remote-tv"></ha-icon>
                  </button>`
                : ""
            }
            ${
              snap.canTurnOn
                ? `<button type="button" class="round-btn power-btn" id="btn-power" title="${escapeHtml(powerLabel)}" aria-label="${escapeHtml(powerLabel)}">
                    <ha-icon icon="mdi:power"></ha-icon>
                  </button>`
                : ""
            }
          </div>
        </div>
      `;
    } else if (!isExpanded) {
      // Compact active TV console (clean controls + 1-tap Remote expand).
      cardBodyHtml = `
        ${tvSwitcherHtml}
        <div class="compact-active">
          <div class="active-header">
            <button type="button" class="hero-media-btn" id="open-more-info">
              <span class="art-box art-sm">
                ${
                  snap.artwork
                    ? `<img class="art-img" id="hero-art-img" src="${escapeHtml(snap.artwork)}" alt="" />`
                    : `<ha-icon icon="${escapeHtml(snap.heroIcon)}"></ha-icon>`
                }
              </span>
              <span class="header-text">
                <span class="title-line">
                  <span class="tv-name">${escapeHtml(snap.name)}</span>
                  <span class="status-pill">${escapeHtml(snap.stateLabel)}</span>
                </span>
                ${
                  snap.secondaryLine
                    ? `<span class="tv-sub">${escapeHtml(snap.secondaryLine)}</span>`
                    : ""
                }
              </span>
            </button>
            ${
              snap.canTurnOff
                ? `<button type="button" class="round-btn power-btn is-on" id="btn-power" title="${escapeHtml(powerLabel)}" aria-label="${escapeHtml(powerLabel)}">
                    <ha-icon icon="mdi:power"></ha-icon>
                  </button>`
                : ""
            }
          </div>

          <div class="action-bar">
            ${this._renderTransportRowHtml(snap, true)}
            <div class="pill-actions">
              ${
                snap.canSelectSource
                  ? `<button type="button" class="action-pill" id="btn-source-menu" title="${escapeHtml(translate("action.source", language))}">
                      <ha-icon icon="mdi:import"></ha-icon>
                      <span class="action-pill-text">${escapeHtml(sourcePillLabel)}</span>
                      <ha-icon class="pill-caret" icon="mdi:chevron-down"></ha-icon>
                    </button>`
                  : ""
              }
              ${
                hasExpandableControls
                  ? `<button type="button" class="action-pill remote-pill" id="btn-toggle-remote" title="${escapeHtml(remoteToggleLabel)}">
                      <ha-icon icon="mdi:remote-tv"></ha-icon>
                      <span class="action-pill-text">${escapeHtml(translate("action.remote", language))}</span>
                    </button>`
                  : ""
              }
            </div>
          </div>

          ${this._renderVolumeBarHtml(snap)}
        </div>
      `;
    } else {
      // Expanded TV console: mj-music-card-matched 2-column deck on tablet/desktop, stacked on phone.
      const effectiveTab =
        this._activeTab === "sources" && snap.sourcesAndApps.length > 0
          ? "sources"
          : !snap.remoteAvailable && snap.sourcesAndApps.length > 0
            ? "sources"
            : "remote";

      cardBodyHtml = `
        ${tvSwitcherHtml}
        <div class="expanded-deck">
          <div class="hero-pane">
            <div class="hero-top-actions">
              <span class="status-pill ${snap.isActive ? "" : "is-off"}">${escapeHtml(snap.stateLabel)}</span>
              <div class="hero-top-right">
                <button type="button" class="icon-chip active" id="btn-toggle-remote" title="${escapeHtml(remoteToggleLabel)}" aria-label="${escapeHtml(remoteToggleLabel)}">
                  <ha-icon icon="mdi:chevron-up"></ha-icon>
                </button>
                ${
                  (snap.isActive ? snap.canTurnOff : snap.canTurnOn)
                    ? `<button type="button" class="icon-chip ${snap.isActive ? "power-on" : ""}" id="btn-power" title="${escapeHtml(powerLabel)}" aria-label="${escapeHtml(powerLabel)}">
                        <ha-icon icon="mdi:power"></ha-icon>
                      </button>`
                    : ""
                }
              </div>
            </div>

            <button type="button" class="hero-identity" id="open-more-info">
              <span class="art-box art-lg">
                ${
                  snap.artwork
                    ? `<img class="art-img" id="hero-art-img" src="${escapeHtml(snap.artwork)}" alt="" />`
                    : `<ha-icon icon="${escapeHtml(snap.heroIcon)}"></ha-icon>`
                }
              </span>
              <span class="hero-meta">
                <span class="hero-title">${escapeHtml(snap.name)}</span>
                <span class="hero-subtitle">${escapeHtml(snap.secondaryLine || snap.stateLabel)}</span>
              </span>
            </button>

            ${
              snap.canSelectSource
                ? `<div class="hero-source-row">
                    <button type="button" class="action-pill" id="btn-source-menu" title="${escapeHtml(translate("action.source", language))}">
                      <ha-icon icon="mdi:import"></ha-icon>
                      <span class="action-pill-text">${escapeHtml(sourcePillLabel)}</span>
                      <ha-icon class="pill-caret" icon="mdi:chevron-down"></ha-icon>
                    </button>
                  </div>`
                : ""
            }

            ${
              snap.isActive
                ? `<div class="hero-transport">${this._renderTransportRowHtml(snap, false)}</div>`
                : ""
            }

            <div class="hero-bottom">
              ${this._renderVolumeBarHtml(snap)}
            </div>
          </div>

          <div class="control-pane">
            <div class="pane-tabs" role="tablist">
              <button type="button" class="pane-tab ${effectiveTab === "remote" ? "active" : ""}" data-tab="remote">
                <ha-icon icon="mdi:remote-tv"></ha-icon>
                <span>${escapeHtml(translate("action.remote", language))}</span>
              </button>
              <button type="button" class="pane-tab ${effectiveTab === "sources" ? "active" : ""}" data-tab="sources">
                <ha-icon icon="mdi:apps"></ha-icon>
                <span>${escapeHtml(translate("action.sources", language))}</span>
              </button>
            </div>
            <div class="pane-body">
              ${
                effectiveTab === "remote"
                  ? this._renderRemoteTabHtml(snap)
                  : this._renderSourcesTabHtml(snap)
              }
            </div>
          </div>
        </div>
      `;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          --tv-accent: var(--primary-color, #03a9f4);
          --tv-accent-rgb: var(--rgb-primary-color, 3, 169, 244);
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        ha-card {
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          overflow: hidden;
          transition: border-color 180ms ease;
        }
        ha-card.is-active {
          border-color: rgba(var(--tv-accent-rgb), 0.34);
        }

        /* Multi-TV switcher pills (matches mj-music-card speaker strip) */
        .tv-switcher {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px 2px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .tv-switcher::-webkit-scrollbar {
          display: none;
        }
        .tv-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          height: 30px;
          padding: 0 11px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          --mdc-icon-size: 15px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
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
        }

        /* Calm off / standby row */
        .calm-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          min-height: 56px;
          box-sizing: border-box;
        }
        .calm-info {
          appearance: none;
          border: none;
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
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .round-btn:active {
          transform: scale(0.94);
        }
        .round-btn.power-btn.is-on {
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
        }
        @media (any-hover: hover) {
          .round-btn:hover {
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.15);
          }
          .round-btn.power-btn.is-on:hover {
            background: rgba(var(--tv-accent-rgb), 0.24);
          }
        }

        /* Compact active TV console */
        .compact-active {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 12px 14px 14px;
          background: linear-gradient(
            160deg,
            rgba(var(--tv-accent-rgb), 0.08) 0%,
            transparent 58%
          );
        }
        .active-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .hero-media-btn {
          appearance: none;
          border: none;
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
        .art-box {
          border-radius: 12px;
          background: rgba(var(--tv-accent-rgb), 0.14);
          color: var(--tv-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }
        .art-sm {
          width: 48px;
          height: 48px;
          --mdc-icon-size: 24px;
        }
        .art-lg {
          width: 96px;
          height: 96px;
          border-radius: 16px;
          --mdc-icon-size: 42px;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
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
          gap: 3px;
        }
        .title-line {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .tv-name {
          font-size: 15px;
          font-weight: 600;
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
          padding: 0 8px;
          border-radius: 999px;
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          font-size: 11px;
          font-weight: 600;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
        }
        .status-pill.is-off {
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
          color: var(--secondary-text-color);
        }

        .action-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .transport-group {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .transport-btn {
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
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .transport-btn:active {
          transform: scale(0.93);
        }
        .transport-btn.transport-primary {
          width: 42px;
          height: 42px;
          background: var(--tv-accent);
          color: var(--text-primary-color, #ffffff);
          --mdc-icon-size: 22px;
        }
        .pill-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          margin-left: auto;
        }
        .action-pill {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          height: 36px;
          padding: 0 12px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          max-width: 190px;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .action-pill:active {
          transform: scale(0.97);
        }
        .action-pill.remote-pill {
          background: rgba(var(--tv-accent-rgb), 0.14);
          border-color: rgba(var(--tv-accent-rgb), 0.36);
          color: var(--tv-accent);
          font-weight: 600;
        }
        .action-pill-text {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pill-caret {
          --mdc-icon-size: 16px;
          opacity: 0.7;
          flex-shrink: 0;
        }

        /* Volume slider bar (100% native 42px height via shared card_styles) */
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
          -webkit-tap-highlight-color: transparent;
        }
        .vol-mute-btn.is-muted {
          color: var(--error-color, #f44336);
        }
        .vol-slider-wrap {
          flex: 1;
          min-width: 0;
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
          accentVar: "--tv-accent",
          accentRgbVar: "--tv-accent-rgb",
        })}
        .mj-slider-track {
          flex: 1;
          min-width: 0;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }

        /* Expanded 2-column TV console (mj-music-card aesthetic) */
        .expanded-deck {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0;
        }
        @container (min-width: 640px) {
          .expanded-deck {
            grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
          }
        }
        .hero-pane {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 14px 16px 16px;
          background: linear-gradient(
            180deg,
            rgba(var(--tv-accent-rgb), 0.11) 0%,
            rgba(var(--tv-accent-rgb), 0.03) 65%,
            transparent 100%
          );
          border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        @container (min-width: 640px) {
          .hero-pane {
            border-bottom: none;
            border-right: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          }
        }
        .hero-top-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .hero-top-right {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .icon-chip {
          appearance: none;
          border: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 19px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .icon-chip.active,
        .icon-chip.power-on {
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
        }
        .icon-chip:active {
          transform: scale(0.93);
        }
        .hero-identity {
          appearance: none;
          border: none;
          background: transparent;
          color: inherit;
          font-family: inherit;
          display: flex;
          align-items: center;
          gap: 14px;
          text-align: left;
          padding: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        @container (min-width: 640px) {
          .hero-identity {
            flex-direction: column;
            text-align: center;
            gap: 12px;
            padding-top: 4px;
          }
          .art-lg {
            width: 112px;
            height: 112px;
          }
        }
        .hero-meta {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .hero-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-subtitle {
          font-size: 13px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-source-row {
          display: flex;
          justify-content: flex-start;
        }
        .hero-transport {
          display: flex;
          justify-content: flex-start;
        }
        @container (min-width: 640px) {
          .hero-source-row,
          .hero-transport {
            justify-content: center;
          }
        }
        .hero-bottom {
          margin-top: auto;
        }

        /* Right control pane (Remote & Sources tabs) */
        .control-pane {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 14px 16px 16px;
          min-width: 0;
        }
        .pane-tabs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px;
          padding: 4px;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
        }
        .pane-tab {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          height: 36px;
          border-radius: 10px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
        }
        .pane-tab.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
        }
        .pane-tab.active ha-icon {
          color: var(--tv-accent);
        }
        .pane-body {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 248px;
        }

        /* Tactile circular D-pad */
        .remote-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          flex: 1;
          padding: 6px 0 2px;
        }
        .dpad-shell {
          position: relative;
          width: 204px;
          height: 204px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.065);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.06);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .dpad-dir {
          position: absolute;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          width: 64px;
          height: 54px;
          border-radius: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 26px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, color 120ms ease, transform 90ms ease;
        }
        .dpad-up {
          top: 6px;
          left: 50%;
          transform: translateX(-50%);
        }
        .dpad-down {
          bottom: 6px;
          left: 50%;
          transform: translateX(-50%);
        }
        .dpad-left {
          left: 6px;
          top: 50%;
          width: 54px;
          height: 64px;
          transform: translateY(-50%);
        }
        .dpad-right {
          right: 6px;
          top: 50%;
          width: 54px;
          height: 64px;
          transform: translateY(-50%);
        }
        .dpad-up:active { transform: translateX(-50%) scale(0.92); background: rgba(var(--tv-accent-rgb), 0.16); color: var(--tv-accent); }
        .dpad-down:active { transform: translateX(-50%) scale(0.92); background: rgba(var(--tv-accent-rgb), 0.16); color: var(--tv-accent); }
        .dpad-left:active { transform: translateY(-50%) scale(0.92); background: rgba(var(--tv-accent-rgb), 0.16); color: var(--tv-accent); }
        .dpad-right:active { transform: translateY(-50%) scale(0.92); background: rgba(var(--tv-accent-rgb), 0.16); color: var(--tv-accent); }
        @media (any-hover: hover) {
          .dpad-dir:hover {
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.09);
            color: var(--tv-accent);
          }
        }
        .dpad-ok {
          position: relative;
          z-index: 2;
          appearance: none;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 1px solid rgba(var(--tv-accent-rgb), 0.34);
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--tv-accent);
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.4px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease, box-shadow 120ms ease;
        }
        .dpad-ok:active {
          transform: scale(0.92);
          background: rgba(var(--tv-accent-rgb), 0.18);
        }
        @media (any-hover: hover) {
          .dpad-ok:hover {
            background: rgba(var(--tv-accent-rgb), 0.1);
          }
        }
        .nav-btn-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          width: 100%;
          max-width: 300px;
        }
        .nav-pill-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          height: 40px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 18px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, border-color 120ms ease, transform 90ms ease;
        }
        .nav-pill-btn:active {
          transform: scale(0.95);
          background: rgba(var(--tv-accent-rgb), 0.14);
          border-color: rgba(var(--tv-accent-rgb), 0.4);
          color: var(--tv-accent);
        }
        @media (any-hover: hover) {
          .nav-pill-btn:hover {
            border-color: rgba(var(--tv-accent-rgb), 0.36);
          }
        }

        /* Sources & apps browser (consistent pill filters + native tiles) */
        .sources-stage {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 2px;
        }
        .filter-bar::-webkit-scrollbar {
          display: none;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          border-radius: 999px;
          padding: 6px 12px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .filter-chip.active {
          background: rgba(var(--tv-accent-rgb), 0.18);
          border-color: rgba(var(--tv-accent-rgb), 0.45);
          color: var(--tv-accent);
          font-weight: 600;
        }
        .chip-count {
          font-size: 11px;
          font-weight: 700;
          opacity: 0.85;
          font-variant-numeric: tabular-nums;
        }
        .sources-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          max-height: 260px;
          overflow-y: auto;
          padding-right: 2px;
        }
        @container (min-width: 820px) {
          .sources-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .source-tile {
          appearance: none;
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 48px;
          padding: 7px 10px;
          border-radius: 12px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          min-width: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .source-tile:active {
          transform: scale(0.97);
        }
        .source-tile.is-active {
          background: rgba(var(--tv-accent-rgb), 0.14);
          border-color: rgba(var(--tv-accent-rgb), 0.45);
        }
        @media (any-hover: hover) {
          .source-tile:hover {
            border-color: rgba(var(--tv-accent-rgb), 0.4);
          }
        }
        .source-tile-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
        .source-tile.is-active .source-tile-icon {
          background: rgba(var(--tv-accent-rgb), 0.22);
          color: var(--tv-accent);
        }
        .source-tile-label {
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1;
          min-width: 0;
        }
        .source-active-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--tv-accent);
          flex-shrink: 0;
        }

        /* Empty / unlinked remote notice */
        .remote-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 8px;
          padding: 24px 16px;
          flex: 1;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
        }
        .remote-empty-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.09);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 22px;
        }
        .remote-empty-title {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
        }
        .remote-empty-hint {
          font-size: 12.5px;
          color: var(--secondary-text-color);
          max-width: 300px;
          line-height: 1.4;
        }

        ${getReducedMotionCss()}
      </style>
      <ha-card class="${snap.isActive ? "is-active" : ""}">
        ${cardBodyHtml}
      </ha-card>
    `;

    const sourcesGridEl = this.shadowRoot.getElementById("sources-grid");
    if (sourcesGridEl && prevSourcesScrollTop > 0) {
      sourcesGridEl.scrollTop = prevSourcesScrollTop;
    }

    this._bindEvents(snap);
  }

  _bindEvents(snap) {
    if (!this.shadowRoot) {
      return;
    }

    // Artwork error fallback.
    const artImg = this.shadowRoot.getElementById("hero-art-img");
    if (artImg && snap.artwork) {
      artImg.addEventListener("error", () => {
        markArtworkUrlFailed(snap.artwork);
        this._evaluateAndRender(true);
      });
    }

    // TV switcher pills.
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

    // Open media player details on artwork/title click.
    this.shadowRoot.getElementById("open-more-info")?.addEventListener("click", () => {
      if (this._hass && snap.entityId) {
        triggerHaptic("light");
        openMediaPlayerPopup(this, this._hass, snap.entityId, {
          language: snap.language,
          title: snap.name,
        });
      }
    });

    // Power toggle.
    this.shadowRoot.getElementById("btn-power")?.addEventListener("click", () => {
      this._togglePower(snap);
    });

    // Remote panel expand/collapse toggle.
    this.shadowRoot.getElementById("btn-toggle-remote")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._isRemoteExpanded = !this._isRemoteExpanded;
      this._evaluateAndRender(true);
    });

    // Source dropdown pill.
    const sourceBtn = this.shadowRoot.getElementById("btn-source-menu");
    if (sourceBtn) {
      sourceBtn.addEventListener("click", () => {
        this._openSourceMenu(sourceBtn, snap);
      });
    }

    // Transport buttons.
    this.shadowRoot.getElementById("btn-prev")?.addEventListener("click", () => {
      this._handlePrevOrRewind(snap);
    });
    this.shadowRoot.getElementById("btn-play-pause")?.addEventListener("click", () => {
      this._handlePlayPause(snap);
    });
    this.shadowRoot.getElementById("btn-next")?.addEventListener("click", () => {
      this._handleNextOrFastForward(snap);
    });
    this.shadowRoot.getElementById("btn-stop")?.addEventListener("click", () => {
      if (this._hass) {
        triggerHaptic("light");
        this._hass.callService("media_player", "media_stop", { entity_id: snap.entityId });
      }
    });

    // Volume mute & step buttons.
    this.shadowRoot.getElementById("btn-mute")?.addEventListener("click", () => {
      this._handleMuteToggle(snap);
    });
    this.shadowRoot.getElementById("btn-vol-down")?.addEventListener("click", () => {
      this._handleVolumeStep(snap, "down");
    });
    this.shadowRoot.getElementById("btn-vol-up")?.addEventListener("click", () => {
      this._handleVolumeStep(snap, "up");
    });

    // Axis-locked native volume slider.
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

    // Expanded panel tabs (`remote` | `sources`).
    this.shadowRoot.querySelectorAll("[data-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.getAttribute("data-tab");
        if (nextTab && nextTab !== this._activeTab) {
          triggerHaptic("selection");
          this._activeTab = nextTab;
          this._evaluateAndRender(true);
        }
      });
    });

    // D-pad & navigation commands.
    this.shadowRoot.querySelectorAll("[data-remote-cmd]").forEach((cmdBtn) => {
      cmdBtn.addEventListener("click", () => {
        const actionKey = cmdBtn.getAttribute("data-remote-cmd");
        if (actionKey) {
          this._sendRemoteCommand(snap, actionKey);
        }
      });
    });

    // Source category filter pills.
    this.shadowRoot.querySelectorAll("[data-src-filter]").forEach((filterBtn) => {
      filterBtn.addEventListener("click", () => {
        const nextFilter = filterBtn.getAttribute("data-src-filter");
        if (nextFilter && nextFilter !== this._sourceCategoryFilter) {
          triggerHaptic("selection");
          this._sourceCategoryFilter = nextFilter;
          this._evaluateAndRender(true);
        }
      });
    });

    // Source & app tiles.
    this.shadowRoot.querySelectorAll("[data-source-value]").forEach((tileBtn) => {
      tileBtn.addEventListener("click", () => {
        const val = tileBtn.getAttribute("data-source-value");
        const chosen = snap.sourcesAndApps.find((item) => item.value === val);
        if (chosen) {
          this._activateSourceOrApp(snap, chosen);
        }
      });
    });
  }
}

function iconForStop() {
  return "mdi:stop";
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
      "State-aware TV controller with passthrough volume, tactile D-pad remote, and sources/apps browser.",
    preview: true,
  });
}
