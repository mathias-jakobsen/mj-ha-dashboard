/**
 * First-party native TV Remote & Sources popup built on Home Assistant's
 * `<ha-adaptive-dialog flexcontent>` (native modal on desktop, draggable bottom sheet on mobile/tablet).
 *
 * Features:
 * - Native dialog header with TV title, area/state subtitle, and live Power toggle
 *   (`Turn off` whenever TV is `on`, `idle`, `playing`, `paused`, or `buffering`).
 * - Persistent segmented tabs (`Remote` | `Sources & apps`) with zero click loss.
 * - Tactile circular D-pad with completely round directional & OK buttons using native `<ha-ripple>`.
 * - Categorized `Sources & apps` browser (`All`, `Apps`, `Inputs`) with optically centered count pills
 *   and brand icons/SVGs for popular streaming services and TV inputs.
 * - Native 42px axis-locked volume slider (with automatic same-area passthrough soundbar inheritance)
 *   or step controls pinned at the bottom of the dialog.
 */

import { resolveTvAppPresentation } from "../../strategy/helpers/tv_apps.js";
import {
  collectTvSourcesAndApps,
  discoverTvRemoteEntity,
  resolveRemotePlatformCommands,
} from "../../strategy/helpers/tv_remote.js";
import {
  HA_FONT_FAMILY,
  getFilterChipCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import {
  findSameAreaPassthroughVolumeTarget,
  resolveMediaEntityAreaId,
} from "./music_playback.js";
import {
  THEME_CSS_VARS,
  bindAxisLockedSlider,
  escapeHtml,
  installBottomSheetHorizontalGuard,
  resolveCardLanguage,
  triggerHaptic,
} from "./ui_helpers.js";

const FEATURE_PAUSE = 1;
const FEATURE_VOLUME_SET = 4;
const FEATURE_VOLUME_MUTE = 8;
const FEATURE_PREVIOUS_TRACK = 16;
const FEATURE_NEXT_TRACK = 32;
const FEATURE_TURN_ON = 128;
const FEATURE_TURN_OFF = 256;
const FEATURE_VOLUME_STEP = 1024;
const FEATURE_PLAY = 16384;

const ACTIVE_TV_STATES = new Set(["on", "idle", "playing", "paused", "buffering"]);

export function isTvStateActive(rawState) {
  return ACTIVE_TV_STATES.has(String(rawState || "").toLowerCase());
}

const TRANSLATIONS = {
  en: {
    "state.off": "Off",
    "state.standby": "Standby",
    "state.idle": "Idle",
    "state.on": "On",
    "state.playing": "Playing",
    "state.paused": "Paused",
    "state.buffering": "Buffering",
    "state.unavailable": "Unavailable",
    "state.unknown": "Unknown",
    "action.close": "Close",
    "action.turn_on": "Turn on",
    "action.turn_off": "Turn off",
    "action.remote": "Remote",
    "action.sources": "Sources & apps",
    "action.play": "Play",
    "action.pause": "Pause",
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
    "remote.no_entity_hint":
      "Link a remote.* entity via options.media.tv_remotes or remote_entity in card config.",
    "filter.all": "All",
    "filter.apps": "Apps",
    "filter.inputs": "Inputs",
    "sources.empty": "No sources or apps reported by this TV",
  },
  da: {
    "state.off": "Slukket",
    "state.standby": "Standby",
    "state.idle": "Inaktiv",
    "state.on": "Tændt",
    "state.playing": "Afspiller",
    "state.paused": "Sat på pause",
    "state.buffering": "Indlæser",
    "state.unavailable": "Utilgængelig",
    "state.unknown": "Ukendt",
    "action.close": "Luk",
    "action.turn_on": "Tænd",
    "action.turn_off": "Sluk",
    "action.remote": "Fjernbetjening",
    "action.sources": "Kilder & apps",
    "action.play": "Afspil",
    "action.pause": "Pause",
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
    "remote.no_entity_hint":
      "Kobl en remote.*-entitet via options.media.tv_remotes eller remote_entity i kortets konfiguration.",
    "filter.all": "Alle",
    "filter.apps": "Apps",
    "filter.inputs": "Indgange",
    "sources.empty": "Ingen kilder eller apps rapporteret fra dette TV",
  },
};

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

function detectNativeDialogTag() {
  if (typeof customElements === "undefined") {
    return null;
  }
  if (customElements.get("ha-adaptive-dialog")) {
    return "ha-adaptive-dialog";
  }
  return null;
}

function getLiveHomeAssistantObject(fallbackHass = null) {
  try {
    const haRoot = document.querySelector("home-assistant");
    if (haRoot?.hass) {
      return haRoot.hass;
    }
  } catch {
    // Ignore DOM access errors.
  }
  return fallbackHass;
}

class MjTvRemoteDialogElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._entityId = "";
    this._options = {};
    this._isOpen = false;
    this._openToken = 0;
    this._activeDialogEl = null;
    this._fallbackPortal = null;
    this._contentContainer = null;
    this._headerPowerBtn = null;
    this._previousBodyOverflow = "";
    this._activeTab = "remote";
    this._sourceCategoryFilter = "all";
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
    this._volumeCommitTimer = null;
    this._closeCleanupTimer = null;
    this._hassPollTimer = null;
    this._unsubscribeEventsFn = null;
    this._lastHeaderSig = "";
    this._lastPanelSig = "";
    this._lastBottomSig = "";
    this._hasHistoryEntry = false;
    this._historyToken = "";

    this._boundPopState = () => {
      if (!this._isOpen || !this._hasHistoryEntry) {
        return;
      }
      if (window.history.state?.__mjTvRemoteToken === this._historyToken) {
        return;
      }
      this._hasHistoryEntry = false;
      this._historyToken = "";
      this._closeInternal({ popHistory: false, animate: true });
    };
    this._boundLocationClose = () => {
      if (this._isOpen) {
        this._closeInternal({ popHistory: false, animate: false });
      }
    };
    this._boundKeyDown = (keyEvent) => {
      if (!this._isOpen) {
        return;
      }
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        this.close();
      }
    };
  }

  _getLiveHass() {
    const live = getLiveHomeAssistantObject(this._hass);
    if (live) {
      this._hass = live;
    }
    return this._hass;
  }

  _syncThemeVars(hostElement) {
    try {
      const hostComputed = hostElement ? window.getComputedStyle(hostElement) : null;
      const haRoot = document.querySelector("home-assistant");
      const haComputed = haRoot ? window.getComputedStyle(haRoot) : null;
      const rootComputed = document.documentElement
        ? window.getComputedStyle(document.documentElement)
        : null;
      for (const cssVar of THEME_CSS_VARS) {
        const value =
          hostComputed?.getPropertyValue(cssVar)?.trim() ||
          haComputed?.getPropertyValue(cssVar)?.trim() ||
          rootComputed?.getPropertyValue(cssVar)?.trim() ||
          "";
        if (value) {
          this.style.setProperty(cssVar, value);
        }
      }
    } catch {
      // Ignore computed style errors.
    }
  }

  open(hostElement, hass, entityId, options = {}) {
    if (!entityId) {
      return;
    }
    this._teardownDialogOnly();
    this._openToken += 1;
    const token = this._openToken;

    this._hass = hass || getLiveHomeAssistantObject(null);
    this._entityId = entityId;
    this._options = options || {};
    this._isOpen = true;
    this._sourceCategoryFilter = "all";
    this._lastHeaderSig = "";
    this._lastPanelSig = "";
    this._lastBottomSig = "";

    const snap = this._collectSnapshot();
    const requestedTab = options?.initialTab;
    if (requestedTab === "sources" && snap.sourcesAndApps.length > 0) {
      this._activeTab = "sources";
    } else if (requestedTab === "remote") {
      this._activeTab = "remote";
    } else {
      this._activeTab =
        !snap.remoteAvailable && snap.sourcesAndApps.length > 0 ? "sources" : "remote";
    }

    const historyToken = `tvp_${Date.now()}_${token}`;
    this._historyToken = historyToken;
    try {
      window.history.pushState({ __mjTvRemoteToken: historyToken }, "", window.location.href);
      this._hasHistoryEntry = true;
    } catch {
      this._hasHistoryEntry = false;
    }

    this._syncThemeVars(hostElement);

    if (!this._contentContainer) {
      this._contentContainer = document.createElement("div");
      this._contentContainer.className = "tvp-body";
      installBottomSheetHorizontalGuard(this._contentContainer);
    }

    this._ensureContentShell();
    this._updateContent(snap, true);

    const nativeTag = detectNativeDialogTag();
    if (nativeTag) {
      this._mountNativeDialog(nativeTag, token, snap);
    } else {
      this._openFallbackDialog(snap);
    }

    window.addEventListener("popstate", this._boundPopState, true);
    window.addEventListener("location-changed", this._boundLocationClose);
    window.addEventListener("keydown", this._boundKeyDown);
    this._subscribeLiveState();
  }

  _consumeHistoryEntryWithBack() {
    if (!this._hasHistoryEntry) {
      return;
    }
    this._hasHistoryEntry = false;
    this._historyToken = "";
    let settled = false;
    let fallbackTimer = null;
    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      window.removeEventListener("popstate", suppressOwnPop, true);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };
    const suppressOwnPop = (popEvent) => {
      popEvent.stopImmediatePropagation();
      finish();
    };
    window.addEventListener("popstate", suppressOwnPop, true);
    fallbackTimer = window.setTimeout(finish, 250);
    try {
      window.history.back();
    } catch {
      finish();
    }
  }

  _closeInternal({ popHistory = true, animate = true } = {}) {
    if (!this._isOpen && !this._activeDialogEl && !this._fallbackPortal) {
      if (popHistory) {
        this._consumeHistoryEntryWithBack();
      }
      return;
    }
    this._isOpen = false;
    this._unsubscribeLiveState();
    window.removeEventListener("popstate", this._boundPopState, true);
    window.removeEventListener("location-changed", this._boundLocationClose);
    window.removeEventListener("keydown", this._boundKeyDown);

    if (animate && this._activeDialogEl) {
      const closingToken = this._openToken;
      if (this._closeCleanupTimer !== null) {
        window.clearTimeout(this._closeCleanupTimer);
      }
      this._closeCleanupTimer = window.setTimeout(() => {
        this._closeCleanupTimer = null;
        if (closingToken === this._openToken && !this._isOpen) {
          this._openToken += 1;
          this._teardownDialogOnly();
        }
      }, 380);
      this._activeDialogEl.open = false;
    } else {
      this._openToken += 1;
      this._teardownDialogOnly();
    }

    if (popHistory) {
      this._consumeHistoryEntryWithBack();
    }
  }

  close() {
    this._closeInternal({ popHistory: true, animate: true });
  }

  _teardownDialogOnly() {
    if (this._closeCleanupTimer !== null) {
      window.clearTimeout(this._closeCleanupTimer);
      this._closeCleanupTimer = null;
    }
    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }
    this._unsubscribeLiveState();
    window.removeEventListener("popstate", this._boundPopState, true);
    window.removeEventListener("location-changed", this._boundLocationClose);
    window.removeEventListener("keydown", this._boundKeyDown);
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
    this._headerPowerBtn = null;

    if (this._contentContainer?.parentNode) {
      this._contentContainer.parentNode.removeChild(this._contentContainer);
    }
    if (this._activeDialogEl) {
      this._activeDialogEl.open = false;
      if (this._activeDialogEl.parentNode) {
        this._activeDialogEl.parentNode.removeChild(this._activeDialogEl);
      }
      this._activeDialogEl = null;
    }
    if (this._fallbackPortal) {
      document.body.style.overflow = this._previousBodyOverflow;
      if (this._fallbackPortal.parentNode) {
        this._fallbackPortal.parentNode.removeChild(this._fallbackPortal);
      }
      this._fallbackPortal = null;
    }
  }

  _subscribeLiveState() {
    this._unsubscribeLiveState();
    const hass = this._getLiveHass();
    const startPoll = () => {
      if (this._hassPollTimer !== null || !this._isOpen) {
        return;
      }
      this._hassPollTimer = window.setInterval(() => {
        if (this._isOpen && !this._isDraggingVolume) {
          this._refreshIfChanged();
        }
      }, 900);
    };

    if (hass?.connection && typeof hass.connection.subscribeEvents === "function") {
      const subscribeToken = this._openToken;
      let pendingFrame = false;
      hass.connection
        .subscribeEvents((eventObj) => {
          if (!this._isOpen || subscribeToken !== this._openToken) {
            return;
          }
          const changedId = eventObj?.data?.entity_id || "";
          if (
            changedId &&
            !changedId.startsWith("media_player.") &&
            !changedId.startsWith("remote.")
          ) {
            return;
          }
          if (pendingFrame) {
            return;
          }
          pendingFrame = true;
          window.requestAnimationFrame(() => {
            pendingFrame = false;
            if (!this._isOpen || subscribeToken !== this._openToken) {
              return;
            }
            if (this._isDraggingVolume) {
              this._hasPendingRender = true;
              return;
            }
            this._refreshIfChanged();
          });
        }, "state_changed")
        .then((unsub) => {
          if (!this._isOpen || subscribeToken !== this._openToken) {
            if (typeof unsub === "function") {
              unsub();
            }
            return;
          }
          this._unsubscribeEventsFn = unsub;
        })
        .catch(() => {
          startPoll();
        });
    } else {
      startPoll();
    }
  }

  _unsubscribeLiveState() {
    if (this._hassPollTimer !== null) {
      window.clearInterval(this._hassPollTimer);
      this._hassPollTimer = null;
    }
    if (typeof this._unsubscribeEventsFn === "function") {
      try {
        this._unsubscribeEventsFn();
      } catch {
        // Ignore unsubscribe failures.
      }
      this._unsubscribeEventsFn = null;
    }
  }

  _collectSnapshot() {
    const hass = this._getLiveHass();
    const language = resolveCardLanguage({ language: this._options.language }, hass);
    const entityId = this._entityId;
    const stateObj = hass?.states?.[entityId];
    const attrs = stateObj?.attributes || {};
    const rawState = String(stateObj?.state || "unavailable").toLowerCase();
    const isActive = isTvStateActive(rawState);
    const isPlaying = rawState === "playing" || rawState === "buffering";
    const features = Number(attrs.supported_features || 0);

    const displayName =
      this._options.title || String(attrs.friendly_name || entityId).trim();
    const areaId = resolveMediaEntityAreaId(hass, entityId);
    const areaName = areaId && hass?.areas?.[areaId]?.name ? hass.areas[areaId].name : "";

    const remoteInfo = discoverTvRemoteEntity(hass, entityId, this._options.remoteEntity || null);
    const remoteEntityId = remoteInfo.entityId;
    const remoteStateObj = remoteEntityId ? hass?.states?.[remoteEntityId] : null;
    const remoteAvailable = Boolean(
      remoteEntityId && remoteStateObj && remoteStateObj.state !== "unavailable"
    );
    const remoteCommands = resolveRemotePlatformCommands(remoteInfo.platform);

    const sourcesAndApps = collectTvSourcesAndApps(hass, entityId, remoteEntityId);
    const hasApps = sourcesAndApps.some((item) => item.category === "app");
    const hasInputs = sourcesAndApps.some((item) => item.category === "input");

    const rawAppOrSource = String(
      attrs.app_name ||
        attrs.source ||
        remoteStateObj?.attributes?.current_activity ||
        ""
    ).trim();
    const appPresentation = resolveTvAppPresentation(hass, entityId, rawAppOrSource);
    const currentAppLabel = appPresentation.name || rawAppOrSource;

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
    const canMute =
      Boolean(volumeFeatures & FEATURE_VOLUME_MUTE) ||
      Boolean(remoteAvailable && remoteCommands.mute);
    const isMuted = Boolean(volumeAttrs.is_volume_muted);
    const rawVolume = Number(volumeAttrs.volume_level);
    const volumeLevel = Number.isNaN(rawVolume) ? null : Math.max(0, Math.min(1, rawVolume));
    const volumePercent = volumeLevel !== null ? Math.round(volumeLevel * 100) : null;

    const canTurnOn = Boolean(features & FEATURE_TURN_ON) || remoteAvailable;
    const canTurnOff = Boolean(features & FEATURE_TURN_OFF) || remoteAvailable;
    const canPlay = Boolean(features & FEATURE_PLAY);
    const canPause = Boolean(features & FEATURE_PAUSE);
    const canPlayPause =
      canPlay || canPause || Boolean(remoteAvailable && remoteCommands.play_pause);
    const canPrev =
      Boolean(features & FEATURE_PREVIOUS_TRACK) ||
      Boolean(remoteAvailable && remoteCommands.rewind);
    const canNext =
      Boolean(features & FEATURE_NEXT_TRACK) ||
      Boolean(remoteAvailable && remoteCommands.fast_forward);

    const stateLabel = translate(`state.${rawState}`, language) || rawState;
    const subtitleParts = [areaName, stateLabel, isActive ? currentAppLabel : ""].filter(Boolean);
    const headerSubtitle = subtitleParts.join(" · ");

    return {
      language,
      entityId,
      displayName,
      areaName,
      headerSubtitle,
      rawState,
      stateLabel,
      isActive,
      isPlaying,
      currentAppLabel,
      remoteEntityId,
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
      features,
    };
  }

  _sendRemoteCommand(snap, actionKey) {
    const hass = this._getLiveHass();
    if (!hass || !snap.remoteEntityId || !snap.remoteAvailable) {
      return;
    }
    const command = snap.remoteCommands?.[actionKey];
    if (!command) {
      return;
    }
    triggerHaptic("light");
    hass.callService("remote", "send_command", {
      entity_id: snap.remoteEntityId,
      command,
    });
  }

  _togglePower(snap) {
    const hass = this._getLiveHass();
    if (!hass) {
      return;
    }
    triggerHaptic("medium");
    if (snap.isActive) {
      if (snap.features & FEATURE_TURN_OFF) {
        hass.callService("media_player", "turn_off", { entity_id: snap.entityId });
      } else if (snap.remoteAvailable) {
        hass.callService("remote", "turn_off", { entity_id: snap.remoteEntityId });
      }
    } else {
      if (snap.features & FEATURE_TURN_ON) {
        hass.callService("media_player", "turn_on", { entity_id: snap.entityId });
      } else if (snap.remoteAvailable) {
        hass.callService("remote", "turn_on", { entity_id: snap.remoteEntityId });
      }
    }
  }

  _handlePlayPause(snap) {
    const hass = this._getLiveHass();
    if (!hass) {
      return;
    }
    triggerHaptic("light");
    if (snap.isPlaying && snap.canPause) {
      hass.callService("media_player", "media_pause", { entity_id: snap.entityId });
    } else if (!snap.isPlaying && snap.canPlay) {
      hass.callService("media_player", "media_play", { entity_id: snap.entityId });
    } else if (snap.canPlay || snap.canPause) {
      hass.callService("media_player", "media_play_pause", { entity_id: snap.entityId });
    } else {
      this._sendRemoteCommand(snap, "play_pause");
    }
  }

  _handleMuteToggle(snap) {
    const hass = this._getLiveHass();
    if (!hass) {
      return;
    }
    if (snap.features & FEATURE_VOLUME_MUTE || snap.volumeEntityId !== snap.entityId) {
      triggerHaptic("light");
      hass.callService("media_player", "volume_mute", {
        entity_id: snap.volumeEntityId,
        is_volume_muted: !snap.isMuted,
      });
    } else {
      this._sendRemoteCommand(snap, "mute");
    }
  }

  _handleVolumeStep(snap, direction) {
    const hass = this._getLiveHass();
    if (!hass) {
      return;
    }
    const isUp = direction === "up";
    if (
      snap.volumeEntityId !== snap.entityId ||
      Boolean(snap.features & FEATURE_VOLUME_STEP)
    ) {
      triggerHaptic("light");
      hass.callService("media_player", isUp ? "volume_up" : "volume_down", {
        entity_id: snap.volumeEntityId,
      });
    } else {
      this._sendRemoteCommand(snap, isUp ? "volume_up" : "volume_down");
    }
  }

  _activateSourceOrApp(snap, item) {
    const hass = this._getLiveHass();
    if (!hass || !item) {
      return;
    }
    triggerHaptic("selection");
    if (item.launchKind === "activity" && snap.remoteEntityId) {
      hass.callService("remote", "turn_on", {
        entity_id: snap.remoteEntityId,
        activity: item.value,
      });
      return;
    }
    if (!snap.isActive && snap.canTurnOn) {
      hass.callService("media_player", "turn_on", { entity_id: snap.entityId });
    }
    hass.callService("media_player", "select_source", {
      entity_id: snap.entityId,
      source: item.value,
    });
  }

  _ensureContentShell() {
    if (!this._contentContainer || this._contentContainer.querySelector("#tvp-tabs")) {
      return;
    }
    this._contentContainer.innerHTML = `
      <div class="tvp-tabs" id="tvp-tabs" role="tablist">
        <button type="button" class="tvp-tab" data-tab="remote" role="tab">
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:remote-tv"></ha-icon>
          <span id="tvp-tab-remote-label"></span>
        </button>
        <button type="button" class="tvp-tab" data-tab="sources" role="tab">
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:apps"></ha-icon>
          <span id="tvp-tab-sources-label"></span>
        </button>
      </div>
      <div class="tvp-panel" id="tvp-panel"></div>
      <div class="tvp-bottom" id="tvp-bottom"></div>
    `;

    this._contentContainer.querySelectorAll(".tvp-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.getAttribute("data-tab");
        if (!nextTab || nextTab === this._activeTab) {
          return;
        }
        triggerHaptic("selection");
        this._activeTab = nextTab;
        this._lastPanelSig = "";
        this._updateContent(this._collectSnapshot(), false);
      });
    });
  }

  _refreshIfChanged() {
    if (!this._isOpen) {
      return;
    }
    const snap = this._collectSnapshot();
    this._updateContent(snap, false);
  }

  _syncHeader(snap) {
    const headerSig = `${snap.displayName}|${snap.headerSubtitle}|${snap.isActive ? 1 : 0}|${snap.canTurnOn ? 1 : 0}|${snap.canTurnOff ? 1 : 0}|${snap.language}`;
    if (headerSig === this._lastHeaderSig) {
      return;
    }
    this._lastHeaderSig = headerSig;

    if (this._activeDialogEl) {
      this._activeDialogEl.setAttribute("header-title", snap.displayName);
      this._activeDialogEl.headerTitle = snap.displayName;
      this._activeDialogEl.setAttribute("header-subtitle", snap.headerSubtitle);
      this._activeDialogEl.headerSubtitle = snap.headerSubtitle;
    }

    if (this._headerPowerBtn) {
      const canShowPower = snap.isActive ? snap.canTurnOff : snap.canTurnOn;
      this._headerPowerBtn.hidden = !canShowPower;
      this._headerPowerBtn.classList.toggle("is-power-on", snap.isActive);
      const powerLabel = translate(
        snap.isActive ? "action.turn_off" : "action.turn_on",
        snap.language
      );
      this._headerPowerBtn.title = powerLabel;
      this._headerPowerBtn.setAttribute("aria-label", powerLabel);
    }
  }

  _updateContent(snap, force = false) {
    if (!this._contentContainer) {
      return;
    }
    this._syncHeader(snap);

    const remoteTabLabel = this._contentContainer.querySelector("#tvp-tab-remote-label");
    const sourcesTabLabel = this._contentContainer.querySelector("#tvp-tab-sources-label");
    if (remoteTabLabel) {
      remoteTabLabel.textContent = translate("action.remote", snap.language);
    }
    if (sourcesTabLabel) {
      sourcesTabLabel.textContent = translate("action.sources", snap.language);
    }

    this._contentContainer.querySelectorAll(".tvp-tab").forEach((tabBtn) => {
      const tabKey = tabBtn.getAttribute("data-tab");
      const isSelected = tabKey === this._activeTab;
      tabBtn.classList.toggle("active", isSelected);
      tabBtn.setAttribute("aria-selected", isSelected ? "true" : "false");
    });

    const panelEl = this._contentContainer.querySelector("#tvp-panel");
    const bottomEl = this._contentContainer.querySelector("#tvp-bottom");

    const panelSig = [
      snap.language,
      this._activeTab,
      this._sourceCategoryFilter,
      snap.remoteAvailable ? 1 : 0,
      snap.isPlaying ? 1 : 0,
      snap.canPrev ? 1 : 0,
      snap.canPlayPause ? 1 : 0,
      snap.canNext ? 1 : 0,
      snap.sourcesAndApps.map((item) => `${item.value}:${item.isActive ? 1 : 0}`).join(","),
    ].join("#");

    if (panelEl && (force || panelSig !== this._lastPanelSig)) {
      const prevScrollTop = panelEl.querySelector("#tvp-sources-grid")?.scrollTop || 0;
      this._lastPanelSig = panelSig;
      if (this._activeTab === "remote") {
        panelEl.innerHTML = this._renderRemoteTabHtml(snap);
        this._bindRemoteTabEvents(panelEl, snap);
      } else {
        panelEl.innerHTML = this._renderSourcesTabHtml(snap);
        const gridEl = panelEl.querySelector("#tvp-sources-grid");
        if (gridEl && prevScrollTop > 0) {
          gridEl.scrollTop = prevScrollTop;
        }
        this._bindSourcesTabEvents(panelEl, snap);
      }
    }

    const bottomSig = [
      snap.language,
      snap.volumeEntityId,
      snap.volumeTargetLabel,
      snap.canVolumeSet ? 1 : 0,
      snap.canVolumeStep ? 1 : 0,
      snap.canMute ? 1 : 0,
      snap.volumePercent ?? "n",
      snap.isMuted ? 1 : 0,
    ].join("#");

    if (bottomEl && (force || bottomSig !== this._lastBottomSig)) {
      this._lastBottomSig = bottomSig;
      bottomEl.innerHTML = this._renderVolumeHtml(snap);
      this._bindVolumeEvents(bottomEl, snap);
    }
  }

  _renderRemoteTabHtml(snap) {
    if (!snap.remoteAvailable) {
      return `
        <div class="tvp-empty">
          <div class="tvp-empty-icon"><ha-icon icon="mdi:remote-tv-off"></ha-icon></div>
          <div class="tvp-empty-title">${escapeHtml(translate("remote.no_entity", snap.language))}</div>
          <div class="tvp-empty-hint">${escapeHtml(translate("remote.no_entity_hint", snap.language))}</div>
        </div>
      `;
    }

    const transportButtons = [];
    if (snap.canPrev) {
      const label = translate(
        snap.features & FEATURE_PREVIOUS_TRACK ? "action.previous" : "action.rewind",
        snap.language
      );
      const icon = snap.features & FEATURE_PREVIOUS_TRACK ? "mdi:skip-previous" : "mdi:rewind";
      transportButtons.push(`
        <button type="button" class="tvp-transport-btn" data-transport="prev" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (snap.canPlayPause) {
      const isPause = snap.isPlaying && snap.canPause;
      const label = translate(isPause ? "action.pause" : "action.play", snap.language);
      transportButtons.push(`
        <button type="button" class="tvp-transport-btn is-primary" data-transport="play_pause" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${isPause ? "mdi:pause" : "mdi:play"}"></ha-icon>
        </button>
      `);
    }
    if (snap.canNext) {
      const label = translate(
        snap.features & FEATURE_NEXT_TRACK ? "action.next" : "action.fast_forward",
        snap.language
      );
      const icon = snap.features & FEATURE_NEXT_TRACK ? "mdi:skip-next" : "mdi:fast-forward";
      transportButtons.push(`
        <button type="button" class="tvp-transport-btn" data-transport="next" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }

    return `
      <div class="tvp-remote-stage">
        <div class="dpad-shell" role="group" aria-label="${escapeHtml(translate("action.remote", snap.language))}">
          <button type="button" class="dpad-dir dpad-up" data-remote-cmd="up" title="${escapeHtml(translate("remote.up", snap.language))}" aria-label="${escapeHtml(translate("remote.up", snap.language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-up"></ha-icon>
          </button>
          <button type="button" class="dpad-dir dpad-right" data-remote-cmd="right" title="${escapeHtml(translate("remote.right", snap.language))}" aria-label="${escapeHtml(translate("remote.right", snap.language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
          <button type="button" class="dpad-dir dpad-down" data-remote-cmd="down" title="${escapeHtml(translate("remote.down", snap.language))}" aria-label="${escapeHtml(translate("remote.down", snap.language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-down"></ha-icon>
          </button>
          <button type="button" class="dpad-dir dpad-left" data-remote-cmd="left" title="${escapeHtml(translate("remote.left", snap.language))}" aria-label="${escapeHtml(translate("remote.left", snap.language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
          <button type="button" class="dpad-ok" data-remote-cmd="select" title="${escapeHtml(translate("remote.ok", snap.language))}" aria-label="${escapeHtml(translate("remote.ok", snap.language))}">
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translate("remote.ok", snap.language))}</span>
          </button>
        </div>

        <div class="nav-btn-row">
          <button type="button" class="nav-pill-btn" data-remote-cmd="back">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:arrow-left"></ha-icon>
            <span>${escapeHtml(translate("remote.back", snap.language))}</span>
          </button>
          <button type="button" class="nav-pill-btn" data-remote-cmd="home">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:home-outline"></ha-icon>
            <span>${escapeHtml(translate("remote.home", snap.language))}</span>
          </button>
          <button type="button" class="nav-pill-btn" data-remote-cmd="menu">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:menu"></ha-icon>
            <span>${escapeHtml(translate("remote.menu", snap.language))}</span>
          </button>
        </div>

        ${
          transportButtons.length > 0
            ? `<div class="tvp-transport-row">${transportButtons.join("")}</div>`
            : ""
        }
      </div>
    `;
  }

  _renderSourcesTabHtml(snap) {
    const allItems = snap.sourcesAndApps;
    if (allItems.length === 0) {
      return `
        <div class="tvp-empty">
          <div class="tvp-empty-icon"><ha-icon icon="mdi:television-guide"></ha-icon></div>
          <div class="tvp-empty-title">${escapeHtml(translate("sources.empty", snap.language))}</div>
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
            <ha-ripple></ha-ripple>
            <span class="filter-chip-label">${escapeHtml(translate("filter.all", snap.language))}</span>
            <span class="chip-count">${allItems.length}</span>
          </button>
          <button type="button" class="filter-chip ${effectiveFilter === "app" ? "active" : ""}" data-src-filter="app">
            <ha-ripple></ha-ripple>
            <span class="filter-chip-label">${escapeHtml(translate("filter.apps", snap.language))}</span>
            <span class="chip-count">${appCount}</span>
          </button>
          <button type="button" class="filter-chip ${effectiveFilter === "input" ? "active" : ""}" data-src-filter="input">
            <ha-ripple></ha-ripple>
            <span class="filter-chip-label">${escapeHtml(translate("filter.inputs", snap.language))}</span>
            <span class="chip-count">${inputCount}</span>
          </button>
        </div>
      `
      : "";

    return `
      <div class="tvp-sources-stage">
        ${filterRowHtml}
        <div class="sources-grid" id="tvp-sources-grid">
          ${filteredItems
            .map((item) => {
              const iconStyle =
                !item.isActive && (item.iconBg || item.iconColor)
                  ? `style="${item.iconBg ? `background:${item.iconBg};` : ""}${item.iconColor ? `color:${item.iconColor};` : ""}"`
                  : "";
              const iconInner = item.customSvg
                ? item.customSvg
                : `<ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>`;
              const tileRippleStyle = item.iconColor
                ? `style="--mj-ripple-color:${item.iconColor};"`
                : "";
              return `
                <button
                  type="button"
                  class="source-tile ${item.isActive ? "is-active" : ""}"
                  data-source-value="${escapeHtml(item.value)}"
                  title="${escapeHtml(item.label)}"
                  ${tileRippleStyle}
                >
                  <ha-ripple></ha-ripple>
                  <span class="source-tile-icon" ${iconStyle}>${iconInner}</span>
                  <span class="source-tile-label">${escapeHtml(item.label)}</span>
                  ${item.isActive ? `<span class="source-active-dot"></span>` : ""}
                </button>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  _renderVolumeHtml(snap) {
    const muteIcon = snap.isMuted
      ? "mdi:volume-off"
      : snap.volumePercent !== null && snap.volumePercent < 40
        ? "mdi:volume-medium"
        : "mdi:volume-high";
    const muteLabel = translate(snap.isMuted ? "action.unmute" : "action.mute", snap.language);

    if (snap.canVolumeSet && snap.volumeLevel !== null) {
      const pct = snap.isMuted ? 0 : snap.volumePercent;
      return `
        <div class="tvp-volume-block">
          <div class="tvp-volume-row">
            ${
              snap.canMute
                ? `<button type="button" class="vol-mute-btn ${snap.isMuted ? "is-muted" : ""}" id="tvp-btn-mute" title="${escapeHtml(muteLabel)}" aria-label="${escapeHtml(muteLabel)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${muteIcon}"></ha-icon>
                  </button>`
                : `<span class="vol-mute-static"><ha-icon icon="${muteIcon}"></ha-icon></span>`
            }
            ${renderNativeSliderHtml({
              id: "tvp-volume-slider",
              value: pct,
              min: 0,
              max: 100,
              ariaLabel: translate("action.volume", snap.language),
            })}
            <span class="vol-pct" id="tvp-vol-pct">${pct}%</span>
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
        <div class="tvp-volume-block">
          <div class="volume-step-row">
            ${
              snap.canMute
                ? `<button type="button" class="step-btn ${snap.isMuted ? "is-muted" : ""}" id="tvp-btn-mute" title="${escapeHtml(muteLabel)}" aria-label="${escapeHtml(muteLabel)}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${muteIcon}"></ha-icon>
                  </button>`
                : ""
            }
            <button type="button" class="step-btn step-wide" id="tvp-btn-vol-down" aria-label="${escapeHtml(translate("action.volume_down", snap.language))}">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:volume-minus"></ha-icon>
            </button>
            <button type="button" class="step-btn step-wide" id="tvp-btn-vol-up" aria-label="${escapeHtml(translate("action.volume_up", snap.language))}">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:volume-plus"></ha-icon>
            </button>
          </div>
        </div>
      `;
    }

    return "";
  }

  _bindRemoteTabEvents(panelEl, snap) {
    panelEl.querySelectorAll("[data-remote-cmd]").forEach((cmdBtn) => {
      cmdBtn.addEventListener("click", () => {
        const actionKey = cmdBtn.getAttribute("data-remote-cmd");
        if (actionKey) {
          this._sendRemoteCommand(this._collectSnapshot(), actionKey);
        }
      });
    });

    panelEl.querySelectorAll("[data-transport]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const latestSnap = this._collectSnapshot();
        const kind = btn.getAttribute("data-transport");
        const hass = this._getLiveHass();
        if (!hass) {
          return;
        }
        if (kind === "play_pause") {
          this._handlePlayPause(latestSnap);
        } else if (kind === "prev") {
          if (latestSnap.features & FEATURE_PREVIOUS_TRACK) {
            triggerHaptic("light");
            hass.callService("media_player", "media_previous_track", {
              entity_id: latestSnap.entityId,
            });
          } else {
            this._sendRemoteCommand(latestSnap, "rewind");
          }
        } else if (kind === "next") {
          if (latestSnap.features & FEATURE_NEXT_TRACK) {
            triggerHaptic("light");
            hass.callService("media_player", "media_next_track", {
              entity_id: latestSnap.entityId,
            });
          } else {
            this._sendRemoteCommand(latestSnap, "fast_forward");
          }
        }
      });
    });
  }

  _bindSourcesTabEvents(panelEl, snap) {
    panelEl.querySelectorAll("[data-src-filter]").forEach((filterBtn) => {
      filterBtn.addEventListener("click", () => {
        const nextFilter = filterBtn.getAttribute("data-src-filter");
        if (nextFilter && nextFilter !== this._sourceCategoryFilter) {
          triggerHaptic("selection");
          this._sourceCategoryFilter = nextFilter;
          this._lastPanelSig = "";
          this._updateContent(this._collectSnapshot(), false);
        }
      });
    });

    panelEl.querySelectorAll("[data-source-value]").forEach((tileBtn) => {
      tileBtn.addEventListener("click", () => {
        const val = tileBtn.getAttribute("data-source-value");
        const latestSnap = this._collectSnapshot();
        const chosen = latestSnap.sourcesAndApps.find((item) => item.value === val);
        if (chosen) {
          this._activateSourceOrApp(latestSnap, chosen);
        }
      });
    });
  }

  _bindVolumeEvents(bottomEl, snap) {
    bottomEl.querySelector("#tvp-btn-mute")?.addEventListener("click", () => {
      this._handleMuteToggle(this._collectSnapshot());
    });
    bottomEl.querySelector("#tvp-btn-vol-down")?.addEventListener("click", () => {
      this._handleVolumeStep(this._collectSnapshot(), "down");
    });
    bottomEl.querySelector("#tvp-btn-vol-up")?.addEventListener("click", () => {
      this._handleVolumeStep(this._collectSnapshot(), "up");
    });

    const sliderEl = bottomEl.querySelector("#tvp-volume-slider");
    const pctEl = bottomEl.querySelector("#tvp-vol-pct");
    if (sliderEl) {
      const commitVolume = (percentVal) => {
        const hass = this._getLiveHass();
        if (!hass) {
          return;
        }
        const level = Math.max(0, Math.min(1, Math.round(percentVal) / 100));
        hass.callService("media_player", "volume_set", {
          entity_id: snap.volumeEntityId,
          volume_level: Number(level.toFixed(2)),
        });
      };
      bindAxisLockedSlider(sliderEl, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingVolume = true;
        },
        onInput: (nextPercent) => {
          if (pctEl) {
            pctEl.textContent = `${nextPercent}%`;
          }
          if (this._volumeCommitTimer === null) {
            this._volumeCommitTimer = window.setTimeout(() => {
              this._volumeCommitTimer = null;
              commitVolume(Number(sliderEl.getAttribute("data-value") ?? nextPercent));
            }, 120);
          }
        },
        onCommit: (nextPercent) => {
          if (this._volumeCommitTimer !== null) {
            window.clearTimeout(this._volumeCommitTimer);
            this._volumeCommitTimer = null;
          }
          if (pctEl) {
            pctEl.textContent = `${nextPercent}%`;
          }
          commitVolume(nextPercent);
        },
        onDragEnd: () => {
          this._isDraggingVolume = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    }
  }

  _renderHostBase() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: fixed;
          inset: 0;
          z-index: 1000;
          pointer-events: none;
          font-family: ${HA_FONT_FAMILY};
          --tv-accent: var(--primary-color, #03a9f4);
          --tv-accent-rgb: var(--rgb-primary-color, 3, 169, 244);
        }
        #dialog-mount {
          pointer-events: auto;
        }
        ha-adaptive-dialog {
          --dialog-content-padding: 0 20px 20px;
          --ha-bottom-sheet-height: 82dvh;
          --ha-bottom-sheet-max-height: 92dvh;
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .header-icon-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: transparent;
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 22px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.14;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease;
        }
        .header-icon-btn[hidden] {
          display: none;
        }
        .header-icon-btn.is-power-on {
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          --ha-ripple-color: var(--tv-accent);
        }
        .tvp-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding-top: 4px;
          min-height: 0;
          flex: 1;
          box-sizing: border-box;
        }
        .tvp-tabs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px;
          padding: 4px;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
          flex-shrink: 0;
        }
        .tvp-tab {
          position: relative;
          overflow: hidden;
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
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.06;
          --ha-ripple-pressed-opacity: 0.12;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
        }
        .tvp-tab.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
        }
        .tvp-tab.active ha-icon {
          color: var(--tv-accent);
        }
        .tvp-panel {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 0;
        }
        .tvp-remote-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          flex: 1;
          padding: 8px 0 4px;
        }
        .dpad-shell {
          position: relative;
          width: 216px;
          height: 216px;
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
          overflow: hidden;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 26px;
          --ha-ripple-color: var(--tv-accent);
          --ha-ripple-hover-opacity: 0.12;
          --ha-ripple-pressed-opacity: 0.22;
          -webkit-tap-highlight-color: transparent;
          transition: color 120ms ease, transform 90ms ease;
        }
        .dpad-up {
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
        }
        .dpad-down {
          bottom: 8px;
          left: 50%;
          transform: translateX(-50%);
        }
        .dpad-left {
          left: 8px;
          top: 50%;
          transform: translateY(-50%);
        }
        .dpad-right {
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
        }
        .dpad-up:active { transform: translateX(-50%) scale(0.92); color: var(--tv-accent); }
        .dpad-down:active { transform: translateX(-50%) scale(0.92); color: var(--tv-accent); }
        .dpad-left:active { transform: translateY(-50%) scale(0.92); color: var(--tv-accent); }
        .dpad-right:active { transform: translateY(-50%) scale(0.92); color: var(--tv-accent); }
        .dpad-ok {
          position: relative;
          overflow: hidden;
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
          --ha-ripple-color: var(--tv-accent);
          --ha-ripple-hover-opacity: 0.1;
          --ha-ripple-pressed-opacity: 0.2;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .dpad-ok:active {
          transform: scale(0.93);
        }
        .nav-btn-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          width: 100%;
          max-width: 320px;
        }
        .nav-pill-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          height: 42px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 18px;
          --ha-ripple-color: var(--tv-accent);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .nav-pill-btn:active {
          transform: scale(0.96);
        }
        .tvp-transport-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .tvp-transport-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 21px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .tvp-transport-btn:active {
          transform: scale(0.93);
        }
        .tvp-transport-btn.is-primary {
          width: 46px;
          height: 46px;
          background: var(--tv-accent);
          color: var(--text-primary-color, #ffffff);
          --mdc-icon-size: 23px;
          --ha-ripple-color: #ffffff;
        }
        .tvp-sources-stage {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
          min-height: 0;
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 2px;
          flex-shrink: 0;
        }
        .filter-bar::-webkit-scrollbar {
          display: none;
        }
        ${getFilterChipCss({
          accentVar: "var(--tv-accent)",
          accentRgbVar: "var(--tv-accent-rgb)",
        })}
        .sources-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          overflow-y: auto;
          max-height: 360px;
          padding: 1px 2px 4px 0;
        }
        .source-tile {
          position: relative;
          overflow: hidden;
          appearance: none;
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 50px;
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
        ${getNativeRippleSurfaceCss(".source-tile", {
          hoverOpacity: "0.06",
          pressedOpacity: "0.14",
          includePosition: false,
        })}
        .source-tile:active {
          transform: scale(0.97);
        }
        .source-tile.is-active {
          background: rgba(var(--tv-accent-rgb), 0.13);
          border-color: rgba(var(--tv-accent-rgb), 0.45);
          --mj-ripple-color: var(--tv-accent);
        }
        .source-tile-icon {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 19px;
        }
        .source-tile-icon svg {
          width: 20px;
          height: 20px;
          display: block;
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
        .tvp-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 8px;
          padding: 28px 16px;
          flex: 1;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
        }
        .tvp-empty-icon {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.09);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 22px;
        }
        .tvp-empty-title {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
        }
        .tvp-empty-hint {
          font-size: 12.5px;
          color: var(--secondary-text-color);
          max-width: 300px;
          line-height: 1.4;
        }
        .tvp-bottom {
          flex-shrink: 0;
          padding-top: 8px;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .tvp-bottom:empty {
          display: none;
        }
        .tvp-volume-block {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .tvp-volume-row {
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
          width: 36px;
          height: 36px;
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
          padding-left: 46px;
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
          height: 42px;
          min-width: 42px;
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
      <div id="dialog-mount"></div>
    `;
  }

  _mountNativeDialog(tagName, token, snap) {
    this._renderHostBase();
    const mountEl = this.shadowRoot.getElementById("dialog-mount");
    if (!mountEl) {
      return;
    }

    const dialogEl = document.createElement(tagName);
    dialogEl.setAttribute("width", "medium");
    dialogEl.setAttribute("flexcontent", "");
    dialogEl.setAttribute("header-title", snap.displayName);
    dialogEl.headerTitle = snap.displayName;
    dialogEl.setAttribute("header-subtitle", snap.headerSubtitle);
    dialogEl.headerSubtitle = snap.headerSubtitle;
    dialogEl.width = "medium";
    dialogEl.flexcontent = true;
    if (this._hass) {
      dialogEl.hass = this._hass;
    }

    const actionsSlot = document.createElement("div");
    actionsSlot.setAttribute("slot", "headerActionItems");
    actionsSlot.className = "dialog-header-actions";

    const powerBtn = document.createElement("button");
    powerBtn.type = "button";
    powerBtn.className = `header-icon-btn ${snap.isActive ? "is-power-on" : ""}`;
    const powerLabel = translate(
      snap.isActive ? "action.turn_off" : "action.turn_on",
      snap.language
    );
    powerBtn.title = powerLabel;
    powerBtn.setAttribute("aria-label", powerLabel);
    powerBtn.hidden = !(snap.isActive ? snap.canTurnOff : snap.canTurnOn);
    powerBtn.innerHTML = `<ha-ripple></ha-ripple><ha-icon icon="mdi:power"></ha-icon>`;
    powerBtn.addEventListener("click", () => {
      this._togglePower(this._collectSnapshot());
    });
    actionsSlot.appendChild(powerBtn);
    this._headerPowerBtn = powerBtn;

    dialogEl.appendChild(actionsSlot);
    dialogEl.appendChild(this._contentContainer);

    const onNativeClosed = () => {
      if (token !== this._openToken) {
        return;
      }
      this._closeInternal({ popHistory: true, animate: false });
    };
    dialogEl.addEventListener("closed", onNativeClosed);
    dialogEl.addEventListener("after-hide", onNativeClosed);

    mountEl.appendChild(dialogEl);
    this._activeDialogEl = dialogEl;

    window.requestAnimationFrame(() => {
      if (token === this._openToken && this._activeDialogEl === dialogEl && this._isOpen) {
        dialogEl.open = true;
      }
    });
  }

  _openFallbackDialog(snap) {
    this._renderHostBase();
    const mountEl = this.shadowRoot.getElementById("dialog-mount");
    if (!mountEl) {
      return;
    }
    this._previousBodyOverflow = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";

    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;pointer-events:auto;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,0.48);box-sizing:border-box;";
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) {
        this.close();
      }
    });

    const sheet = document.createElement("div");
    sheet.style.cssText =
      "width:100%;max-width:460px;max-height:88dvh;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:20px;background:var(--ha-card-background, var(--card-background-color, #ffffff));color:var(--primary-text-color);box-shadow:0 16px 40px rgba(0,0,0,0.32);overflow:hidden;box-sizing:border-box;";

    const headerRow = document.createElement("div");
    headerRow.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;gap:12px;";
    headerRow.innerHTML = `
      <div style="min-width:0;">
        <div style="font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(snap.displayName)}</div>
        <div style="font-size:12.5px;color:var(--secondary-text-color);">${escapeHtml(snap.headerSubtitle)}</div>
      </div>
      <div class="dialog-header-actions">
        <button type="button" class="header-icon-btn ${snap.isActive ? "is-power-on" : ""}" id="fallback-power-btn">
          <ha-icon icon="mdi:power"></ha-icon>
        </button>
        <button type="button" class="header-icon-btn" id="fallback-close-btn">
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
    `;
    headerRow.querySelector("#fallback-power-btn")?.addEventListener("click", () => {
      this._togglePower(this._collectSnapshot());
    });
    headerRow.querySelector("#fallback-close-btn")?.addEventListener("click", () => {
      this.close();
    });

    sheet.appendChild(headerRow);
    sheet.appendChild(this._contentContainer);
    overlay.appendChild(sheet);
    mountEl.appendChild(overlay);
    this._fallbackPortal = overlay;
  }
}

if (!customElements.get("mj-tv-remote-dialog")) {
  customElements.define("mj-tv-remote-dialog", MjTvRemoteDialogElement);
}

let sharedTvRemoteDialogInstance = null;

function ensureTvRemoteDialogInstance() {
  if (!sharedTvRemoteDialogInstance || !sharedTvRemoteDialogInstance.isConnected) {
    const existing = document.getElementById("mj-tv-remote-dialog-portal");
    if (existing) {
      sharedTvRemoteDialogInstance = existing;
    } else {
      sharedTvRemoteDialogInstance = document.createElement("mj-tv-remote-dialog");
      sharedTvRemoteDialogInstance.id = "mj-tv-remote-dialog-portal";
      document.body.appendChild(sharedTvRemoteDialogInstance);
    }
  }
  return sharedTvRemoteDialogInstance;
}

/**
 * Opens the first-party native TV Remote & Sources popup for any TV `media_player.*` entity.
 */
export function openTvRemotePopup(hostElement, hass, entityId, options = {}) {
  if (!entityId) {
    return;
  }
  const dialog = ensureTvRemoteDialogInstance();
  dialog.open(hostElement, hass, entityId, options);
}
