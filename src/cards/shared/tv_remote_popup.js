/**
 * First-party unified native TV popup built on Home Assistant's
 * `<ha-adaptive-dialog flexcontent>` (native modal on desktop, draggable bottom sheet on mobile/tablet).
 *
 * Visually and structurally unified 1:1 with `media_player_popup.js` (Soundbar / Music popup):
 * - Native dialog header with area subtitle above entity title (`header-subtitle-position="above"`)
 *   and passive borderless overflow menu (`Device info` + `Entity details`).
 * - Consistent green media accent matching `mj-music-card`, `mj-media-player-card`,
 *   `media_player_popup.js`, and the floating mini media player.
 * - Responsive 2-column split on desktop/tablet (`@container (min-width: 600px)`):
 *   - Left column: TV stage (artwork or brand app icon, title/subtitle, live status pill, quick
 *     Remote and Power stage buttons), transport controls (`Prev / Play-Pause / Next`), and native
 *     42px axis-locked volume slider (with automatic same-area passthrough soundbar inheritance).
 *   - Right column: Framed side panel with segmented tabs (`Sources & apps` | `Remote`), matching
 *     `media_player_popup.js`'s `Speakers | Queue` panel.
 */

import { resolveTvAppPresentation } from "../../strategy/helpers/tv_apps.js";
import {
  collectTvSourcesAndApps,
  discoverTvRemoteEntity,
  resolveRemotePlatformCommands,
  resolveTvPlaybackProgress,
  resolveTvSourceBrandPresentation,
} from "../../strategy/helpers/tv_remote.js";
import {
  getFilterChipCss,
  getImageFadeCss,
  getMediaDialogLayoutCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSeekSliderCss,
  getSharedKeyframesCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import {
  findSameAreaPassthroughVolumeTarget,
  resolveMediaEntityAreaId,
} from "./music_playback.js";
import {
  THEME_CSS_VARS,
  bindAxisLockedSlider,
  bindFadeImages,
  escapeHtml,
  installBottomSheetHorizontalGuard,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  resolveCardLanguage,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./ui_helpers.js";

const FEATURE_PAUSE = 1;
const FEATURE_SEEK = 2;
const FEATURE_VOLUME_SET = 4;
const FEATURE_VOLUME_MUTE = 8;
const FEATURE_PREVIOUS_TRACK = 16;
const FEATURE_NEXT_TRACK = 32;
const FEATURE_TURN_ON = 128;
const FEATURE_TURN_OFF = 256;
const FEATURE_VOLUME_STEP = 1024;
const FEATURE_PLAY = 16384;
const TV_SEEK_STEP_SECONDS = 15;

const ACTIVE_TV_STATES = new Set(["on", "idle", "playing", "paused", "buffering"]);
const FAILED_TV_ARTWORK_URLS = new Set();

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
    "action.more_options": "More options",
    "action.device_info": "Device info",
    "action.entity_details": "Details",
    "action.turn_on": "Turn on",
    "action.turn_off": "Turn off",
    "action.remote": "Remote",
    "action.sources": "Sources & apps",
    "tab.player": "Player",
    "tab.sources_short": "Sources",
    "tab.remote_short": "Remote",
    "action.play": "Play",
    "action.pause": "Pause",
    "action.previous": "Previous",
    "action.next": "Next",
    "action.rewind": "Rewind",
    "action.fast_forward": "Fast forward",
    "action.rewind_15": "Rewind 15s",
    "action.forward_15": "Forward 15s",
    "action.seek": "Seek",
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
    "remote.settings": "Settings",
    "remote.no_entity": "No remote entity linked to this TV",
    "remote.no_entity_hint":
      "Link a remote.* entity via options.media.tv_remotes or remote_entity in card config.",
    "remote.tv_off_title": "TV is off",
    "remote.tv_off_hint": "Turn on the TV to activate the remote controls.",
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
    "action.more_options": "Flere valgmuligheder",
    "action.device_info": "Enhedsinfo",
    "action.entity_details": "Detaljer",
    "action.turn_on": "Tænd",
    "action.turn_off": "Sluk",
    "action.remote": "Fjernbetjening",
    "action.sources": "Kilder & apps",
    "tab.player": "Afspiller",
    "tab.sources_short": "Kilder",
    "tab.remote_short": "Fjernbetj.",
    "action.play": "Afspil",
    "action.pause": "Pause",
    "action.previous": "Forrige",
    "action.next": "Næste",
    "action.rewind": "Spol tilbage",
    "action.fast_forward": "Spol frem",
    "action.rewind_15": "Spol 15s tilbage",
    "action.forward_15": "Spol 15s frem",
    "action.seek": "Spol",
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
    "remote.settings": "Indstillinger",
    "remote.no_entity": "Ingen fjernbetjening tilkoblet dette TV",
    "remote.no_entity_hint":
      "Kobl en remote.*-entitet via options.media.tv_remotes eller remote_entity i kortets konfiguration.",
    "remote.tv_off_title": "TV er slukket",
    "remote.tv_off_hint": "Tænd TV'et for at aktivere fjernbetjeningen.",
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

function resolveArtworkUrl(attrs) {
  const raw = String(attrs?.entity_picture_local || attrs?.entity_picture || "").trim();
  if (!raw || FAILED_TV_ARTWORK_URLS.has(raw)) {
    return "";
  }
  return raw;
}

function formatMediaSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function computeLiveMediaPosition(position, updatedAt, duration, isPlaying) {
  const basePos = Number(position);
  const maxDur = Number(duration);
  if (!Number.isFinite(basePos) || basePos < 0) {
    return 0;
  }
  let computed = basePos;
  if (isPlaying && updatedAt) {
    const updatedMs = new Date(updatedAt).getTime();
    if (!Number.isNaN(updatedMs)) {
      const elapsedSec = Math.max(0, (Date.now() - updatedMs) / 1000);
      computed = basePos + elapsedSec;
    }
  }
  if (Number.isFinite(maxDur) && maxDur > 0) {
    return Math.min(maxDur, Math.max(0, computed));
  }
  return Math.max(0, computed);
}

class MjTvRemoteDialogElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._originHost = null;
    this._entityId = "";
    this._options = {};
    this._isOpen = false;
    this._openToken = 0;
    this._activeDialogEl = null;
    this._fallbackPortal = null;
    this._contentContainer = null;
    this._headerPowerBtn = null;
    this._popoverHost = null;
    this._closeActiveDropdown = null;
    this._previousBodyOverflow = "";
    this._activeTab = "sources";
    this._activeMobileTab = "player";
    this._sourceCategoryFilter = "all";
    this._isDraggingVolume = false;
    this._isDraggingSeek = false;
    this._hasPendingRender = false;
    this._volumeCommitTimer = null;
    this._closeCleanupTimer = null;
    this._hassPollTimer = null;
    this._progressInterval = null;
    this._activeProgressMeta = null;
    this._unsubscribeEventsFn = null;
    this._lastHeaderSig = "";
    this._lastPlayerSig = "";
    this._lastPanelSig = "";
    this._lastVolumeSig = "";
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
        return;
      }
      const activeTag = String(
        (keyEvent.composedPath?.()?.[0] || keyEvent.target)?.tagName || ""
      ).toLowerCase();
      if (["input", "textarea", "select"].includes(activeTag)) {
        return;
      }
      const keyMap = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        Backspace: "back",
      };
      const mappedCmd = keyMap[keyEvent.key];
      if (mappedCmd) {
        const snap = this._collectSnapshot();
        if (snap.remoteAvailable) {
          keyEvent.preventDefault();
          this._flashRemoteButton(mappedCmd);
          this._sendRemoteCommand(snap, mappedCmd);
        }
        return;
      }
      if (keyEvent.key === " " && activeTag !== "button") {
        const snap = this._collectSnapshot();
        if (snap.isActive && snap.canPlayPause) {
          keyEvent.preventDefault();
          this._handlePlayPause(snap);
        }
        return;
      }
      if (keyEvent.key === "Enter" && activeTag !== "button") {
        const snap = this._collectSnapshot();
        if (snap.remoteAvailable) {
          keyEvent.preventDefault();
          this._flashRemoteButton("select");
          this._sendRemoteCommand(snap, "select");
        }
      }
    };
  }

  _flashRemoteButton(actionKey) {
    const btn = this._contentContainer?.querySelector(`[data-remote-cmd="${actionKey}"]`);
    if (!btn) {
      return;
    }
    btn.classList.remove("is-key-pressed");
    void btn.offsetWidth;
    btn.classList.add("is-key-pressed");
    window.setTimeout(() => {
      btn.classList?.remove("is-key-pressed");
    }, 180);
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
    this._originHost = hostElement || null;
    this._entityId = entityId;
    this._options = options || {};
    this._isOpen = true;
    this._sourceCategoryFilter = "all";
    this._lastHeaderSig = "";
    this._lastPlayerSig = "";
    this._lastPanelSig = "";
    this._lastVolumeSig = "";

    const snap = this._collectSnapshot();
    const requestedTab = options?.initialTab;
    if (requestedTab === "remote" && snap.remoteAvailable) {
      this._activeTab = "remote";
      this._activeMobileTab = "remote";
    } else if (requestedTab === "sources" && snap.sourcesAndApps.length > 0) {
      this._activeTab = "sources";
      this._activeMobileTab = "player";
    } else if (requestedTab === "remote") {
      this._activeTab = "remote";
      this._activeMobileTab = "remote";
    } else {
      this._activeTab =
        snap.sourcesAndApps.length > 0 ? "sources" : "remote";
      this._activeMobileTab = "player";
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
      this._contentContainer.className = "tvp-popup-body";
      installBottomSheetHorizontalGuard(this._contentContainer);
    }

    this._ensureContentShell(snap);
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

  _consumeHistoryEntryWithBack(onAfterPop = null) {
    if (!this._hasHistoryEntry) {
      if (typeof onAfterPop === "function") {
        onAfterPop();
      }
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
      if (typeof onAfterPop === "function") {
        onAfterPop();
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

  _closeDropdown() {
    if (typeof this._closeActiveDropdown === "function") {
      const fn = this._closeActiveDropdown;
      this._closeActiveDropdown = null;
      fn();
    }
  }

  _closeInternal({ popHistory = true, animate = true, onAfterHistoryPop = null } = {}) {
    this._closeDropdown();
    if (!this._isOpen && !this._activeDialogEl && !this._fallbackPortal) {
      if (popHistory) {
        this._consumeHistoryEntryWithBack(onAfterHistoryPop);
      } else if (typeof onAfterHistoryPop === "function") {
        onAfterHistoryPop();
      }
      return;
    }
    this._isOpen = false;
    this._pendingWakeLaunch = null;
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
      this._consumeHistoryEntryWithBack(onAfterHistoryPop);
    } else if (typeof onAfterHistoryPop === "function") {
      onAfterHistoryPop();
    }
  }

  close() {
    this._closeInternal({ popHistory: true, animate: true });
  }

  _teardownDialogOnly() {
    this._closeDropdown();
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
    this._isDraggingSeek = false;
    this._hasPendingRender = false;
    this._activeProgressMeta = null;
    this._stopProgressTicker();
    this._headerPowerBtn = null;
    this._popoverHost = null;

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
        if (
          this._isOpen &&
          !this._isDraggingVolume &&
          !this._isDraggingSeek &&
          !this._closeActiveDropdown
        ) {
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
            if (this._isDraggingVolume || this._isDraggingSeek || this._closeActiveDropdown) {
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
    this._stopProgressTicker();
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
      };
      if (this._progressInterval === null) {
        this._progressInterval = window.setInterval(() => {
          if (!this._isOpen || this._isDraggingSeek || !this._activeProgressMeta || !this._contentContainer) {
            return;
          }
          const { mediaPosition, mediaPositionUpdatedAt, mediaDuration } = this._activeProgressMeta;
          const livePos = computeLiveMediaPosition(mediaPosition, mediaPositionUpdatedAt, mediaDuration, true);
          const ratio = mediaDuration > 0 ? Math.min(1, Math.max(0, livePos / mediaDuration)) : 0;
          const pct = Math.round(ratio * 100);
          const sliderEl = this._contentContainer.querySelector("#tvp-seek-slider");
          const elapsedEl = this._contentContainer.querySelector("#tvp-pos-elapsed");
          if (sliderEl) {
            sliderEl.style.setProperty("--slider-ratio", ratio.toFixed(4));
            sliderEl.style.setProperty("--slider-pct", `${pct}%`);
            sliderEl.setAttribute("aria-valuenow", String(Math.round(livePos)));
            sliderEl.setAttribute("data-value", String(Math.round(livePos)));
          }
          if (elapsedEl) {
            elapsedEl.textContent = formatMediaSeconds(livePos);
          }
        }, 1000);
      }
    } else {
      this._activeProgressMeta = null;
      this._stopProgressTicker();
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
    const deviceId = hass?.entities?.[entityId]?.device_id || "";

    const remoteInfo = discoverTvRemoteEntity(hass, entityId, this._options.remoteEntity || null);
    const remoteEntityId = remoteInfo.entityId;
    const remotePlatform = String(remoteInfo.platform || "").toLowerCase();
    const remoteStateObj = remoteEntityId ? hass?.states?.[remoteEntityId] : null;
    const remoteAvailable = Boolean(
      remoteEntityId && remoteStateObj && remoteStateObj.state !== "unavailable"
    );
    const remoteCommands = resolveRemotePlatformCommands(remoteInfo.platform);

    const sourcesAndApps = collectTvSourcesAndApps(hass, entityId, remoteEntityId);
    const hasApps = sourcesAndApps.some((item) => item.category === "app");
    const hasInputs = sourcesAndApps.some((item) => item.category === "input");
    const hasSidePanel = sourcesAndApps.length > 0 || Boolean(remoteEntityId);

    const rawAppOrSource = String(
      attrs.app_name ||
        attrs.source ||
        remoteStateObj?.attributes?.current_activity ||
        ""
    ).trim();
    const appPresentation = resolveTvAppPresentation(hass, entityId, rawAppOrSource);
    const currentAppLabel = appPresentation.name || rawAppOrSource;
    const brandPresentation = currentAppLabel
      ? resolveTvSourceBrandPresentation(currentAppLabel, rawAppOrSource, "app")
      : null;

    const mediaTitle = String(attrs.media_title || "").trim();
    const mediaSeries = String(attrs.media_series_title || attrs.media_artist || "").trim();
    const stageTitle = isActive
      ? mediaTitle || currentAppLabel || displayName
      : displayName;
    const stageSubtitle = isActive
      ? mediaTitle
        ? [mediaSeries, currentAppLabel].filter((v) => v && v !== mediaTitle).join(" · ")
        : ""
      : "";

    const artwork = isActive ? resolveArtworkUrl(attrs) : "";
    const heroIcon = !isActive
      ? "mdi:television-off"
      : brandPresentation?.icon || appPresentation.icon || "mdi:television";
    const heroCustomSvg = isActive ? brandPresentation?.customSvg || "" : "";
    const heroIconColor = isActive ? brandPresentation?.iconColor || "" : "";
    const heroIconBg = isActive ? brandPresentation?.iconBg || "" : "";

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

    const canTurnOn = Boolean(features & FEATURE_TURN_ON) || remoteAvailable;
    const canTurnOff = Boolean(features & FEATURE_TURN_OFF) || remoteAvailable;
    const canPlay = Boolean(features & FEATURE_PLAY);
    const canPause = Boolean(features & FEATURE_PAUSE);
    const canPlayPause =
      canPlay || canPause || Boolean(remoteAvailable && remoteCommands.play_pause);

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
        ? computeLiveMediaPosition(mediaPosition, mediaPositionUpdatedAt, mediaDuration, isPlaying)
        : 0;

    const canRemoteRewind = Boolean(remoteAvailable && remoteCommands.rewind);
    const canRemoteFastForward = Boolean(remoteAvailable && remoteCommands.fast_forward);
    const canPrev =
      canSeek || canRemoteRewind || Boolean(features & FEATURE_PREVIOUS_TRACK);
    const canNext =
      canSeek || canRemoteFastForward || Boolean(features & FEATURE_NEXT_TRACK);

    const stateLabel = translate(`state.${rawState}`, language) || rawState;

    return {
      language,
      entityId,
      deviceId,
      displayName,
      areaName,
      rawState,
      stateLabel,
      isActive,
      isPlaying,
      currentAppLabel,
      stageTitle,
      stageSubtitle,
      artwork,
      heroIcon,
      heroCustomSvg,
      heroIconColor,
      heroIconBg,
      remoteEntityId,
      remotePlatform,
      remoteAvailable,
      remoteCommands,
      sourcesAndApps,
      hasApps,
      hasInputs,
      hasSidePanel,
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
      features,
    };
  }

  _sendRemoteCommand(snap, actionKey) {
    const hass = this._getLiveHass();
    if (!hass || !snap.remoteEntityId || !snap.remoteAvailable) {
      return;
    }
    if (
      actionKey === "settings" &&
      (snap.remotePlatform === "androidtv_remote" || snap.remotePlatform === "androidtv")
    ) {
      triggerHaptic("light");
      hass.callService("remote", "turn_on", {
        entity_id: snap.remoteEntityId,
        activity: "com.android.tv.settings",
      });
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
      if (snap.remoteAvailable) {
        this._pendingWakeLaunch = null;
        hass.callService("remote", "turn_on", {
          entity_id: snap.remoteEntityId,
          activity: item.value,
        });
        return;
      }
      if (snap.canTurnOn) {
        this._pendingWakeLaunch = {
          entityId: snap.entityId,
          item,
          expiresAt: Date.now() + 15000,
        };
        hass.callService("media_player", "turn_on", { entity_id: snap.entityId });
      }
      return;
    }
    if (!snap.isActive && snap.canTurnOn) {
      this._pendingWakeLaunch = {
        entityId: snap.entityId,
        item,
        expiresAt: Date.now() + 15000,
      };
      hass.callService("media_player", "turn_on", { entity_id: snap.entityId });
      return;
    }
    this._pendingWakeLaunch = null;
    hass.callService("media_player", "select_source", {
      entity_id: snap.entityId,
      source: item.value,
    });
  }

  _switchSideTab(nextTab, { scrollIntoView = false } = {}) {
    if (!nextTab) {
      return;
    }
    const changed = nextTab !== this._activeTab || nextTab !== this._activeMobileTab;
    if (changed) {
      triggerHaptic("selection");
      this._activeTab = nextTab;
      if (this._activeMobileTab !== "player" || scrollIntoView) {
        this._activeMobileTab = nextTab;
      }
      this._lastPanelSig = "";
      this._lastPlayerSig = "";
      this._updateContent(this._collectSnapshot(), false);
    }
  }

  _switchMobileTab(nextMobileTab) {
    if (!nextMobileTab || nextMobileTab === this._activeMobileTab) {
      return;
    }
    triggerHaptic("selection");
    this._activeMobileTab = nextMobileTab;
    if (nextMobileTab === "sources" || nextMobileTab === "remote") {
      if (this._activeTab !== nextMobileTab) {
        this._activeTab = nextMobileTab;
        this._lastPanelSig = "";
      }
    }
    this._updateContent(this._collectSnapshot(), false);
  }

  _ensureContentShell(snap) {
    if (!this._contentContainer || this._contentContainer.querySelector("#tvp-layout")) {
      return;
    }
    const mobileViewMode = this._activeMobileTab === "player" ? "player" : "side";
    this._contentContainer.innerHTML = `
      <div class="tvp-layout ${snap.hasSidePanel ? "has-side" : "is-single"}" id="tvp-layout" data-mobile-view="${mobileViewMode}">
        <div class="tvp-mobile-tabs has-three" id="tvp-mobile-tabs" role="tablist">
          <button type="button" class="tvp-mobile-tab" data-mobile-tab="player" role="tab">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:television"></ha-icon>
            <span id="tvp-mtab-player-label"></span>
          </button>
          <button type="button" class="tvp-mobile-tab" data-mobile-tab="sources" role="tab">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:apps"></ha-icon>
            <span id="tvp-mtab-sources-label"></span>
          </button>
          <button type="button" class="tvp-mobile-tab" data-mobile-tab="remote" role="tab">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:remote-tv"></ha-icon>
            <span id="tvp-mtab-remote-label"></span>
          </button>
        </div>
        <div class="tvp-player-col">
          <div class="tvp-player-slot" id="tvp-player-slot"></div>
          <div class="tvp-volume-slot" id="tvp-volume-slot"></div>
        </div>
        <div class="tvp-side-col" id="tvp-side-col" ${snap.hasSidePanel ? "" : "hidden"}>
          <div class="tvp-side-tabs" id="tvp-tabs" role="tablist">
            <button type="button" class="tvp-side-tab" data-tab="sources" role="tab">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:apps"></ha-icon>
              <span id="tvp-tab-sources-label"></span>
            </button>
            <button type="button" class="tvp-side-tab" data-tab="remote" role="tab">
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:remote-tv"></ha-icon>
              <span id="tvp-tab-remote-label"></span>
            </button>
          </div>
          <div class="tvp-panel" id="tvp-panel"></div>
        </div>
      </div>
    `;

    this._contentContainer.querySelectorAll(".tvp-side-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.getAttribute("data-tab");
        if (nextTab && nextTab !== this._activeTab) {
          this._switchSideTab(nextTab);
        }
      });
    });

    this._contentContainer.querySelectorAll(".tvp-mobile-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextMobileTab = tabBtn.getAttribute("data-mobile-tab");
        if (nextMobileTab) {
          this._switchMobileTab(nextMobileTab);
        }
      });
    });
  }

  _refreshIfChanged() {
    if (!this._isOpen) {
      return;
    }
    const snap = this._collectSnapshot();
    if (this._pendingWakeLaunch) {
      if (Date.now() > this._pendingWakeLaunch.expiresAt || this._pendingWakeLaunch.entityId !== snap.entityId) {
        this._pendingWakeLaunch = null;
      } else {
        const pendingItem = this._pendingWakeLaunch.item;
        const canDispatchNow =
          pendingItem.launchKind === "activity"
            ? snap.remoteAvailable && Boolean(snap.remoteEntityId)
            : snap.isActive;
        if (canDispatchNow) {
          this._pendingWakeLaunch = null;
          const hass = this._getLiveHass();
          if (pendingItem.launchKind === "activity" && snap.remoteEntityId) {
            hass?.callService("remote", "turn_on", {
              entity_id: snap.remoteEntityId,
              activity: pendingItem.value,
            });
          } else {
            hass?.callService("media_player", "select_source", {
              entity_id: snap.entityId,
              source: pendingItem.value,
            });
          }
        }
      }
    }
    this._updateContent(snap, false);
  }

  _syncHeader(snap) {
    const headerSig = `${snap.displayName}|${snap.areaName}|${snap.isActive ? 1 : 0}|${snap.canTurnOn ? 1 : 0}|${snap.canTurnOff ? 1 : 0}|${snap.language}`;
    if (headerSig === this._lastHeaderSig) {
      return;
    }
    this._lastHeaderSig = headerSig;

    if (this._activeDialogEl) {
      this._activeDialogEl.setAttribute("header-title", snap.displayName);
      this._activeDialogEl.headerTitle = snap.displayName;
      if (snap.areaName) {
        this._activeDialogEl.setAttribute("header-subtitle", snap.areaName);
        this._activeDialogEl.headerSubtitle = snap.areaName;
      } else {
        this._activeDialogEl.removeAttribute("header-subtitle");
        this._activeDialogEl.headerSubtitle = "";
      }
    }

    if (this._headerPowerBtn) {
      const canShowPower = snap.isActive ? snap.canTurnOff : snap.canTurnOn;
      this._headerPowerBtn.hidden = !canShowPower;
      const powerLabel = translate(
        snap.isActive ? "action.turn_off" : "action.turn_on",
        snap.language
      );
      this._headerPowerBtn.title = powerLabel;
      this._headerPowerBtn.setAttribute("aria-label", powerLabel);
    }
  }

  _openNativeMoreInfo() {
    const targetEntityId = this._entityId;
    const originHost = this._originHost;
    this._closeInternal({
      popHistory: true,
      animate: false,
      onAfterHistoryPop: () => {
        if (!targetEntityId) {
          return;
        }
        window.setTimeout(() => {
          const target =
            originHost?.isConnected ? originHost : document.querySelector("home-assistant");
          target?.dispatchEvent(
            new CustomEvent("hass-more-info", {
              detail: { entityId: targetEntityId },
              bubbles: true,
              composed: true,
            })
          );
        }, 30);
      },
    });
  }

  _navigateFromPopup(targetUrl) {
    if (!targetUrl) {
      return;
    }
    const hasUnderlyingHashPopup = Boolean(
      window.location.hash && window.history.state?.__mjPopupHash === window.location.hash
    );
    if (this._hasHistoryEntry && hasUnderlyingHashPopup) {
      this._closeInternal({
        popHistory: true,
        animate: false,
        onAfterHistoryPop: () => {
          navigateToDashboardPath(targetUrl, { replace: true });
        },
      });
      return;
    }
    const shouldReplaceHistory = this._hasHistoryEntry;
    this._hasHistoryEntry = false;
    this._historyToken = "";
    this._closeInternal({ popHistory: false, animate: false });
    navigateToDashboardPath(targetUrl, { replace: shouldReplaceHistory });
  }

  _openDeviceInfo(deviceId) {
    if (!deviceId) {
      return;
    }
    this._navigateFromPopup(`/config/devices/device/${encodeURIComponent(deviceId)}`);
  }

  _openHeaderOverflowMenu(triggerElement, snap) {
    if (this._closeActiveDropdown) {
      this._closeDropdown();
      return;
    }
    const items = [];
    if (snap.deviceId) {
      items.push({
        value: "device_info",
        label: translate("action.device_info", snap.language),
        icon: "mdi:devices",
      });
    }
    items.push({
      value: "entity_details",
      label: translate("action.entity_details", snap.language),
      icon: "mdi:information-outline",
    });

    this._closeActiveDropdown = openTopLayerDropdownMenu({
      hostElement: this,
      mountContainer: this._popoverHost || this._contentContainer,
      triggerElement,
      items,
      selectedValue: "",
      variant: "native-menu",
      ariaLabel: translate("action.more_options", snap.language),
      onSelect: (chosenAction) => {
        triggerHaptic("selection");
        if (chosenAction === "device_info") {
          this._openDeviceInfo(snap.deviceId);
        } else if (chosenAction === "entity_details") {
          this._openNativeMoreInfo();
        }
      },
      onClose: () => {
        this._closeActiveDropdown = null;
        if (this._hasPendingRender && !this._isDraggingVolume) {
          this._hasPendingRender = false;
          this._refreshIfChanged();
        }
      },
    });
  }

  _updateContent(snap, force = false) {
    if (!this._contentContainer) {
      return;
    }
    this._syncHeader(snap);

    const layoutEl = this._contentContainer.querySelector("#tvp-layout");
    const sideCol = this._contentContainer.querySelector("#tvp-side-col");
    if (layoutEl) {
      layoutEl.classList.toggle("has-side", snap.hasSidePanel);
      layoutEl.classList.toggle("is-single", !snap.hasSidePanel);
      layoutEl.setAttribute(
        "data-mobile-view",
        !snap.hasSidePanel || this._activeMobileTab === "player" ? "player" : "side"
      );
    }
    if (sideCol) {
      sideCol.hidden = !snap.hasSidePanel;
    }

    const mtabPlayerLabel = this._contentContainer.querySelector("#tvp-mtab-player-label");
    const mtabSourcesLabel = this._contentContainer.querySelector("#tvp-mtab-sources-label");
    const mtabRemoteLabel = this._contentContainer.querySelector("#tvp-mtab-remote-label");
    if (mtabPlayerLabel) {
      mtabPlayerLabel.textContent = translate("tab.player", snap.language);
    }
    if (mtabSourcesLabel) {
      mtabSourcesLabel.textContent = translate("tab.sources_short", snap.language);
    }
    if (mtabRemoteLabel) {
      mtabRemoteLabel.textContent = translate("tab.remote_short", snap.language);
    }

    this._contentContainer.querySelectorAll(".tvp-mobile-tab").forEach((tabBtn) => {
      const tabKey = tabBtn.getAttribute("data-mobile-tab");
      const isSelected = tabKey === this._activeMobileTab;
      tabBtn.classList.toggle("active", isSelected);
      tabBtn.setAttribute("aria-selected", isSelected ? "true" : "false");
    });

    const remoteTabLabel = this._contentContainer.querySelector("#tvp-tab-remote-label");
    const sourcesTabLabel = this._contentContainer.querySelector("#tvp-tab-sources-label");
    if (remoteTabLabel) {
      remoteTabLabel.textContent = translate("action.remote", snap.language);
    }
    if (sourcesTabLabel) {
      sourcesTabLabel.textContent = translate("action.sources", snap.language);
    }

    this._contentContainer.querySelectorAll(".tvp-side-tab").forEach((tabBtn) => {
      const tabKey = tabBtn.getAttribute("data-tab");
      const isSelected = tabKey === this._activeTab;
      tabBtn.classList.toggle("active", isSelected);
      tabBtn.setAttribute("aria-selected", isSelected ? "true" : "false");
    });

    const sideTrack = this._contentContainer.querySelector("#tvp-tabs");
    const activeSideBtn = sideTrack?.querySelector(".tvp-side-tab.active");
    if (sideTrack && activeSideBtn) {
      if (!force && activeSideBtn.offsetWidth > 0) {
        syncSegmentedTabIndicator(sideTrack, activeSideBtn, { animate: true });
      } else {
        syncSegmentedTabIndicator(sideTrack, activeSideBtn, { animate: false });
        window.requestAnimationFrame(() => {
          const liveSideBtn = sideTrack.querySelector(".tvp-side-tab.active");
          if (liveSideBtn) {
            syncSegmentedTabIndicator(sideTrack, liveSideBtn, { animate: false });
          }
        });
      }
    }
    const mobileTrack = this._contentContainer.querySelector("#tvp-mobile-tabs");
    const activeMobileBtn = mobileTrack?.querySelector(".tvp-mobile-tab.active");
    if (mobileTrack && activeMobileBtn) {
      if (!force && activeMobileBtn.offsetWidth > 0) {
        syncSegmentedTabIndicator(mobileTrack, activeMobileBtn, { animate: true });
      } else {
        syncSegmentedTabIndicator(mobileTrack, activeMobileBtn, { animate: false });
        window.requestAnimationFrame(() => {
          const liveMobileBtn = mobileTrack.querySelector(".tvp-mobile-tab.active");
          if (liveMobileBtn) {
            syncSegmentedTabIndicator(mobileTrack, liveMobileBtn, { animate: false });
          }
        });
      }
    }

    const playerSlot = this._contentContainer.querySelector("#tvp-player-slot");
    const volumeSlot = this._contentContainer.querySelector("#tvp-volume-slot");
    const panelEl = this._contentContainer.querySelector("#tvp-panel");

    const playerSig = [
      snap.language,
      snap.rawState,
      snap.isActive ? 1 : 0,
      snap.isPlaying ? 1 : 0,
      snap.stageTitle,
      snap.stageSubtitle,
      snap.artwork,
      snap.heroIcon,
      snap.heroCustomSvg ? 1 : 0,
      snap.canTurnOn ? 1 : 0,
      snap.canTurnOff ? 1 : 0,
      snap.canPrev ? 1 : 0,
      snap.canPlayPause ? 1 : 0,
      snap.canNext ? 1 : 0,
      snap.canSeek ? 1 : 0,
      snap.canRemoteRewind ? 1 : 0,
      snap.canRemoteFastForward ? 1 : 0,
      snap.hasProgress ? Math.round(snap.mediaDuration) : 0,
      snap.hasProgress || snap.hasElapsedOnly ? Math.round(snap.mediaPosition) : 0,
      snap.mediaPositionUpdatedAt || "",
      snap.remoteAvailable ? 1 : 0,
      this._activeTab,
    ].join("#");

    this._syncProgressTicker(snap);

    if (playerSlot && (force || playerSig !== this._lastPlayerSig)) {
      this._lastPlayerSig = playerSig;
      playerSlot.innerHTML = this._renderPlayerStageHtml(snap);
      bindFadeImages(playerSlot, "img.tvp-art");
      this._bindPlayerStageEvents(playerSlot, snap);
    }

    const volumeSig = [
      snap.language,
      snap.volumeEntityId,
      snap.volumeTargetLabel,
      snap.canVolumeSet ? 1 : 0,
      snap.canVolumeStep ? 1 : 0,
      snap.canMute ? 1 : 0,
      snap.volumePercent ?? "n",
      snap.isMuted ? 1 : 0,
    ].join("#");

    if (volumeSlot && (force || volumeSig !== this._lastVolumeSig)) {
      this._lastVolumeSig = volumeSig;
      volumeSlot.innerHTML = this._renderVolumeHtml(snap);
      this._bindVolumeEvents(volumeSlot, snap);
    }

    const panelSig = [
      snap.language,
      this._activeTab,
      this._sourceCategoryFilter,
      snap.remoteEntityId || "",
      snap.remoteAvailable ? 1 : 0,
      snap.canTurnOn ? 1 : 0,
      snap.sourcesAndApps.map((item) => `${item.value}:${item.isActive ? 1 : 0}`).join(","),
    ].join("#");

    if (panelEl && snap.hasSidePanel && (force || panelSig !== this._lastPanelSig)) {
      const prevTab = this._lastRenderedTab;
      this._lastRenderedTab = this._activeTab;
      const shouldAnimateSources = Boolean(force || prevTab !== this._activeTab || this._animateSourcesFilter);
      this._animateSourcesFilter = false;
      const prevScrollTop = panelEl.querySelector("#tvp-sources-list")?.scrollTop || 0;
      this._lastPanelSig = panelSig;
      if (this._activeTab === "remote") {
        panelEl.innerHTML = this._renderRemoteTabHtml(snap);
        this._bindRemoteTabEvents(panelEl, snap);
      } else {
        panelEl.innerHTML = this._renderSourcesTabHtml(snap, { animateItems: shouldAnimateSources });
        const listEl = panelEl.querySelector("#tvp-sources-list");
        if (listEl && prevScrollTop > 0 && !shouldAnimateSources) {
          listEl.scrollTop = prevScrollTop;
        }
        this._bindSourcesTabEvents(panelEl, snap);
      }
      if (prevTab && prevTab !== this._activeTab) {
        panelEl.classList.remove("tab-enter");
        void panelEl.offsetWidth;
        panelEl.classList.add("tab-enter");
      }
    }
  }

  _renderPlayerStageHtml(snap) {
    const artStyle =
      !snap.artwork && (snap.heroIconBg || snap.heroIconColor)
        ? `style="${snap.heroIconBg ? `background:${snap.heroIconBg};` : ""}${snap.heroIconColor ? `color:${snap.heroIconColor};` : ""}"`
        : "";
    const artHtml = snap.artwork
      ? `<img class="tvp-art mj-fade-img" id="tvp-art-img" src="${escapeHtml(snap.artwork)}" alt="" />`
      : `<div class="tvp-art-fallback" ${artStyle}>${
          snap.heroCustomSvg
            ? snap.heroCustomSvg
            : `<ha-icon icon="${escapeHtml(snap.heroIcon)}"></ha-icon>`
        }</div>`;

    const transportButtons = [];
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
      transportButtons.push(`
        <button type="button" class="tvp-icon-btn" data-transport="prev" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }
    if (snap.canPlayPause) {
      const isPause = snap.isPlaying && snap.canPause;
      const label = translate(isPause ? "action.pause" : "action.play", snap.language);
      transportButtons.push(`
        <button type="button" class="tvp-play-btn" data-transport="play_pause" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${isPause ? "mdi:pause" : "mdi:play"}"></ha-icon>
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
      transportButtons.push(`
        <button type="button" class="tvp-icon-btn" data-transport="next" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <ha-ripple></ha-ripple>
          <ha-icon icon="${icon}"></ha-icon>
        </button>
      `);
    }

    const progressHtml =
      snap.isActive && snap.hasProgress
        ? `
          <div class="tvp-progress-wrap">
            ${renderNativeSliderHtml({
              id: "tvp-seek-slider",
              value: Math.round(snap.livePosition),
              min: 0,
              max: Math.max(1, Math.round(snap.mediaDuration)),
              ariaLabel: translate("action.seek", snap.language),
              isDisabled: !snap.canSeek,
              extraClass: "mj-seek-slider",
            })}
            <div class="tvp-time-row">
              <span id="tvp-pos-elapsed">${formatMediaSeconds(snap.livePosition)}</span>
              <span id="tvp-pos-duration">${formatMediaSeconds(snap.mediaDuration)}</span>
            </div>
          </div>
        `
        : "";

    return `
      <div class="tvp-stage">
        ${artHtml}
        <div class="tvp-meta">
          <div class="tvp-title">${escapeHtml(snap.stageTitle)}</div>
          ${
            snap.stageSubtitle
              ? `<div class="tvp-subtitle">${escapeHtml(snap.stageSubtitle)}</div>`
              : ""
          }
          <span class="tvp-state-pill ${snap.isActive ? "is-active" : ""}">
            ${escapeHtml(snap.stateLabel)}${snap.hasElapsedOnly ? ` · <span id="tvp-pos-elapsed">${formatMediaSeconds(snap.livePosition)}</span>` : ""}
          </span>
        </div>
        ${progressHtml}
        ${
          snap.isActive && transportButtons.length > 0
            ? `<div class="tvp-transport-row">${transportButtons.join("")}</div>`
            : !snap.isActive && snap.canTurnOn
              ? `<button type="button" class="tvp-turn-on-pill" id="tvp-stage-power-btn">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:power"></ha-icon>
                  <span>${escapeHtml(translate("action.turn_on", snap.language))}</span>
                </button>`
              : ""
        }
      </div>
    `;
  }

  _renderRemoteTabHtml(snap) {
    if (!snap.remoteEntityId) {
      return `
        <div class="tvp-empty">
          <div class="tvp-empty-icon"><ha-icon icon="mdi:remote-tv-off"></ha-icon></div>
          <div class="tvp-empty-title">${escapeHtml(translate("remote.no_entity", snap.language))}</div>
          <div class="tvp-empty-hint">${escapeHtml(translate("remote.no_entity_hint", snap.language))}</div>
        </div>
      `;
    }
    if (!snap.remoteAvailable) {
      return `
        <div class="tvp-empty">
          <div class="tvp-empty-icon"><ha-icon icon="mdi:remote-tv-off"></ha-icon></div>
          <div class="tvp-empty-title">${escapeHtml(translate("remote.tv_off_title", snap.language))}</div>
          <div class="tvp-empty-hint">${escapeHtml(translate("remote.tv_off_hint", snap.language))}</div>
          ${
            snap.canTurnOn
              ? `<button type="button" class="tvp-turn-on-pill" id="tvp-remote-power-btn">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:power"></ha-icon>
                  <span>${escapeHtml(translate("action.turn_on", snap.language))}</span>
                </button>`
              : ""
          }
        </div>
      `;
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
          <button type="button" class="nav-pill-btn" data-remote-cmd="settings">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:cog-outline"></ha-icon>
            <span>${escapeHtml(translate("remote.settings", snap.language))}</span>
          </button>
        </div>
      </div>
    `;
  }

  _renderSourcesTabHtml(snap, { animateItems = false } = {}) {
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
        <div class="sources-list" id="tvp-sources-list">
          ${filteredItems
            .map((item, itemIdx) => {
              const iconStyle =
                !item.isActive && (item.iconBg || item.iconColor)
                  ? `style="${item.iconBg ? `background:${item.iconBg};` : ""}${item.iconColor ? `color:${item.iconColor};` : ""}"`
                  : "";
              const iconInner = item.customSvg
                ? item.customSvg
                : `<ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>`;
              const staggerIdx = Math.min(itemIdx, 7);
              const tileStyleParts = [];
              if (item.iconColor) {
                tileStyleParts.push(`--mj-ripple-color:${item.iconColor};`);
              }
              if (animateItems) {
                tileStyleParts.push(`--stagger-idx:${staggerIdx};`);
              }
              const tileInlineStyle = tileStyleParts.length > 0 ? `style="${tileStyleParts.join("")}"` : "";
              return `
                <button
                  type="button"
                  class="source-tile ${item.isActive ? "is-active" : ""} ${animateItems ? "animate-in" : ""}"
                  data-source-value="${escapeHtml(item.value)}"
                  title="${escapeHtml(item.label)}"
                  ${tileInlineStyle}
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

  _bindPlayerStageEvents(playerSlot, snap) {
    const artImg = playerSlot.querySelector("#tvp-art-img");
    if (artImg && snap.artwork) {
      artImg.addEventListener("error", () => {
        FAILED_TV_ARTWORK_URLS.add(snap.artwork);
        this._lastPlayerSig = "";
        this._refreshIfChanged();
      });
    }

    playerSlot.querySelector("#tvp-stage-power-btn")?.addEventListener("click", () => {
      this._togglePower(this._collectSnapshot());
    });

    playerSlot.querySelector("#tvp-stage-remote-btn")?.addEventListener("click", () => {
      this._switchSideTab("remote", { scrollIntoView: true });
    });

    const seekSliderEl = playerSlot.querySelector("#tvp-seek-slider");
    const elapsedEl = playerSlot.querySelector("#tvp-pos-elapsed");
    if (seekSliderEl && snap.canSeek && snap.mediaDuration > 0) {
      const maxSec = Math.max(1, Math.round(snap.mediaDuration));
      bindAxisLockedSlider(seekSliderEl, {
        min: 0,
        max: maxSec,
        onDragStart: () => {
          this._isDraggingSeek = true;
        },
        onInput: (nextSec) => {
          if (elapsedEl) {
            elapsedEl.textContent = formatMediaSeconds(nextSec);
          }
        },
        onCommit: (nextSec) => {
          const hass = this._getLiveHass();
          if (elapsedEl) {
            elapsedEl.textContent = formatMediaSeconds(nextSec);
          }
          if (hass) {
            triggerHaptic("light");
            hass.callService("media_player", "media_seek", {
              entity_id: snap.entityId,
              seek_position: Math.max(0, Math.min(maxSec, Math.round(nextSec))),
            });
          }
        },
        onDragEnd: () => {
          this._isDraggingSeek = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    }

    playerSlot.querySelectorAll("[data-transport]").forEach((btn) => {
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
          if (latestSnap.canSeek && latestSnap.mediaDuration > 0) {
            const targetPos = Math.max(0, Math.round(latestSnap.livePosition - TV_SEEK_STEP_SECONDS));
            triggerHaptic("light");
            hass.callService("media_player", "media_seek", {
              entity_id: latestSnap.entityId,
              seek_position: targetPos,
            });
          } else if (latestSnap.canRemoteRewind) {
            this._sendRemoteCommand(latestSnap, "rewind");
          } else if (latestSnap.features & FEATURE_PREVIOUS_TRACK) {
            triggerHaptic("light");
            hass.callService("media_player", "media_previous_track", {
              entity_id: latestSnap.entityId,
            });
          }
        } else if (kind === "next") {
          if (latestSnap.canSeek && latestSnap.mediaDuration > 0) {
            const targetPos = Math.min(
              Math.round(latestSnap.mediaDuration),
              Math.round(latestSnap.livePosition + TV_SEEK_STEP_SECONDS)
            );
            triggerHaptic("light");
            hass.callService("media_player", "media_seek", {
              entity_id: latestSnap.entityId,
              seek_position: targetPos,
            });
          } else if (latestSnap.canRemoteFastForward) {
            this._sendRemoteCommand(latestSnap, "fast_forward");
          } else if (latestSnap.features & FEATURE_NEXT_TRACK) {
            triggerHaptic("light");
            hass.callService("media_player", "media_next_track", {
              entity_id: latestSnap.entityId,
            });
          }
        }
      });
    });
  }

  _bindRemoteTabEvents(panelEl) {
    panelEl.querySelector("#tvp-remote-power-btn")?.addEventListener("click", () => {
      this._togglePower(this._collectSnapshot());
    });
    panelEl.querySelectorAll("[data-remote-cmd]").forEach((cmdBtn) => {
      cmdBtn.addEventListener("click", () => {
        const actionKey = cmdBtn.getAttribute("data-remote-cmd");
        if (actionKey) {
          this._sendRemoteCommand(this._collectSnapshot(), actionKey);
        }
      });
    });
  }

  _bindSourcesTabEvents(panelEl) {
    panelEl.querySelectorAll("[data-src-filter]").forEach((filterBtn) => {
      filterBtn.addEventListener("click", () => {
        const nextFilter = filterBtn.getAttribute("data-src-filter");
        if (nextFilter && nextFilter !== this._sourceCategoryFilter) {
          triggerHaptic("selection");
          this._sourceCategoryFilter = nextFilter;
          this._animateSourcesFilter = true;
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
          tileBtn.classList.remove("is-launching");
          void tileBtn.offsetWidth;
          tileBtn.classList.add("is-launching");
          window.setTimeout(() => {
            tileBtn.classList?.remove("is-launching");
          }, 520);
          this._activateSourceOrApp(latestSnap, chosen);
        }
      });
    });
  }

  _bindVolumeEvents(volumeSlot, snap) {
    volumeSlot.querySelector("#tvp-btn-mute")?.addEventListener("click", () => {
      this._handleMuteToggle(this._collectSnapshot());
    });
    volumeSlot.querySelector("#tvp-btn-vol-down")?.addEventListener("click", () => {
      this._handleVolumeStep(this._collectSnapshot(), "down");
    });
    volumeSlot.querySelector("#tvp-btn-vol-up")?.addEventListener("click", () => {
      this._handleVolumeStep(this._collectSnapshot(), "up");
    });

    const sliderEl = volumeSlot.querySelector("#tvp-volume-slider");
    const pctEl = volumeSlot.querySelector("#tvp-vol-pct");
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
              const liveVal = Number(sliderEl.getAttribute("data-value") ?? nextPercent);
              commitVolume(liveVal);
            }, 90);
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

  _renderHostBase(hasSidePanel = true) {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: fixed;
          inset: 0;
          z-index: 8;
          pointer-events: none;
          ${getMotionTokensCss()}
          --tv-accent: var(--green-color, var(--success-color, #4caf50));
          --tv-accent-rgb: var(--rgb-green-color, 76, 175, 80);
        }
        #dialog-mount {
          pointer-events: auto;
        }
        ${getSharedKeyframesCss()}
        ${getImageFadeCss("img.tvp-art")}
        .tvp-panel.tab-enter {
          animation: mjFadeSlideIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
        }
        ${getMediaDialogLayoutCss({
          prefix: "tvp",
          hasSidePanel,
          accentVar: "var(--tv-accent)",
        })}
        .tvp-art {
          width: min(216px, 52vw);
          height: min(216px, 52vw);
          max-width: 224px;
          max-height: 224px;
          border-radius: 18px;
          object-fit: cover;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
          background: rgba(var(--tv-accent-rgb), 0.14);
        }
        .tvp-art-fallback {
          width: 128px;
          height: 128px;
          border-radius: 26px;
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 52px;
        }
        .tvp-art-fallback svg {
          width: 56px;
          height: 56px;
          display: block;
        }
        .tvp-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          max-width: 100%;
          min-width: 0;
        }
        .tvp-title {
          font-size: 20px;
          font-weight: 700;
          line-height: 1.25;
          color: var(--primary-text-color);
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        .tvp-subtitle {
          font-size: 13.5px;
          color: var(--secondary-text-color);
          max-width: 100%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tvp-state-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 22px;
          padding: 0 10px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 600;
          line-height: 1;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12);
          color: var(--secondary-text-color);
        }
        .tvp-state-pill.is-active {
          background: rgba(var(--tv-accent-rgb), 0.18);
          color: var(--tv-accent);
        }
        .tvp-progress-wrap {
          width: 100%;
          max-width: 300px;
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding-top: 2px;
        }
        .tvp-time-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          font-weight: 500;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        ${getSeekSliderCss({ accentVar: "var(--tv-accent)" })}
        .tvp-transport-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding-top: 2px;
        }
        .tvp-icon-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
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
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .tvp-icon-btn:active {
          transform: scale(0.92);
        }
        .tvp-play-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: var(--tv-accent);
          color: var(--text-primary-color, #ffffff);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(var(--tv-accent-rgb), 0.34);
          --mdc-icon-size: 28px;
          --ha-ripple-color: #ffffff;
          --ha-ripple-hover-opacity: 0.1;
          --ha-ripple-pressed-opacity: 0.2;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .tvp-play-btn:active {
          transform: scale(0.93);
        }
        .tvp-panel {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          min-width: 0;
        }
        .tvp-remote-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          flex: 1 1 auto;
          padding: 10px 0 6px;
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
          overflow: hidden;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          width: 50px;
          height: 50px;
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
        .dpad-up { top: 7px; left: 50%; transform: translateX(-50%); }
        .dpad-down { bottom: 7px; left: 50%; transform: translateX(-50%); }
        .dpad-left { left: 7px; top: 50%; transform: translateY(-50%); }
        .dpad-right { right: 7px; top: 50%; transform: translateY(-50%); }
        .dpad-up:active,
        .dpad-up.is-key-pressed { transform: translateX(-50%) scale(var(--mj-press-icon, 0.92)); color: var(--tv-accent); background: rgba(var(--tv-accent-rgb), 0.14); }
        .dpad-down:active,
        .dpad-down.is-key-pressed { transform: translateX(-50%) scale(var(--mj-press-icon, 0.92)); color: var(--tv-accent); background: rgba(var(--tv-accent-rgb), 0.14); }
        .dpad-left:active,
        .dpad-left.is-key-pressed { transform: translateY(-50%) scale(var(--mj-press-icon, 0.92)); color: var(--tv-accent); background: rgba(var(--tv-accent-rgb), 0.14); }
        .dpad-right:active,
        .dpad-right.is-key-pressed { transform: translateY(-50%) scale(var(--mj-press-icon, 0.92)); color: var(--tv-accent); background: rgba(var(--tv-accent-rgb), 0.14); }
        .dpad-ok {
          position: relative;
          overflow: hidden;
          z-index: 2;
          appearance: none;
          width: 68px;
          height: 68px;
          border-radius: 50%;
          border: 1px solid rgba(var(--tv-accent-rgb), 0.42);
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--tv-accent);
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 700;
          letter-spacing: 0.4px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          --ha-ripple-color: var(--tv-accent);
          --ha-ripple-hover-opacity: 0.12;
          --ha-ripple-pressed-opacity: 0.24;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .dpad-ok:active,
        .dpad-ok.is-key-pressed {
          transform: scale(var(--mj-press-icon, 0.92));
          background: rgba(var(--tv-accent-rgb), 0.16);
        }
        .nav-btn-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .nav-pill-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          height: 36px;
          padding: 0 13px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 17px;
          --ha-ripple-color: var(--tv-accent);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .nav-pill-btn:active {
          transform: scale(0.96);
        }

        /* Sources & apps list inside side panel (fixed row height, never stretches on filter) */
        .tvp-sources-stage {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 0 0 auto;
          min-width: 0;
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 6px;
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
        .sources-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
          flex: 0 0 auto;
          overflow-y: auto;
          max-height: 320px;
          padding: 1px 2px 2px 0;
        }
        .source-tile {
          position: relative;
          overflow: hidden;
          appearance: none;
          display: flex;
          align-items: center;
          gap: 10px;
          height: 46px;
          min-height: 46px;
          flex: 0 0 auto;
          padding: 6px 10px;
          box-sizing: border-box;
          border-radius: 12px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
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
        .source-tile.animate-in {
          animation: mjItemEnter var(--mj-dur-enter, 220ms) var(--mj-ease-decelerate, ease-out) backwards;
          animation-delay: calc(var(--stagger-idx, 0) * 18ms);
        }
        .source-tile.is-launching {
          --mj-pulse-rgb: var(--tv-accent-rgb);
          border-color: rgba(var(--tv-accent-rgb), 0.55);
          animation: mjCommandPulse 480ms var(--mj-ease-standard, ease-out);
        }
        .source-tile:active {
          transform: scale(var(--mj-press-tile, 0.985));
        }
        .source-tile.is-active {
          background: rgba(var(--tv-accent-rgb), 0.13);
          border-color: rgba(var(--tv-accent-rgb), 0.45);
          --mj-ripple-color: var(--tv-accent);
        }
        .source-tile-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
        .source-tile-icon svg {
          width: 19px;
          height: 19px;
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
          padding: 28px 14px;
          flex: 1;
        }
        .tvp-empty-icon {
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
        .tvp-empty-title {
          font-size: 13.5px;
          font-weight: 500;
          color: var(--primary-text-color);
        }
        .tvp-empty-hint {
          font-size: 12px;
          color: var(--secondary-text-color);
          max-width: 260px;
          line-height: 1.4;
        }
        .tvp-turn-on-pill {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          margin-top: 6px;
          height: 38px;
          padding: 0 18px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          --mdc-icon-size: 18px;
          --mj-ripple-color: var(--tv-accent);
          transition: transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .tvp-turn-on-pill:active {
          transform: scale(0.96);
        }
        ${getNativeRippleSurfaceCss(".tvp-turn-on-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}

        /* Volume slider block inside left player column */
        .tvp-volume-slot:empty {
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

        @container (min-width: 600px) {
          .tvp-layout.has-side .tvp-panel,
          .tvp-layout.has-side .tvp-sources-stage {
            flex: 1 1 0;
            min-height: 0;
            overflow: hidden;
          }
          .tvp-layout.has-side .sources-list {
            flex: 1 1 0;
            min-height: 0;
            max-height: none;
          }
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
    this._renderHostBase(snap.hasSidePanel);
    const mountEl = this.shadowRoot.getElementById("dialog-mount");
    if (!mountEl) {
      return;
    }

    const dialogEl = document.createElement(tagName);
    const widthPreset = snap.hasSidePanel ? "large" : "medium";
    dialogEl.setAttribute("width", widthPreset);
    dialogEl.setAttribute("flexcontent", "");
    dialogEl.setAttribute("header-title", snap.displayName);
    dialogEl.headerTitle = snap.displayName;
    dialogEl.setAttribute("header-subtitle-position", "above");
    dialogEl.headerSubtitlePosition = "above";
    if (snap.areaName) {
      dialogEl.setAttribute("header-subtitle", snap.areaName);
      dialogEl.headerSubtitle = snap.areaName;
    }
    dialogEl.width = widthPreset;
    dialogEl.flexcontent = true;
    if (this._hass) {
      dialogEl.hass = this._hass;
    }

    const actionsSlot = document.createElement("div");
    actionsSlot.setAttribute("slot", "headerActionItems");
    actionsSlot.className = "dialog-header-actions";

    const powerBtn = document.createElement("button");
    powerBtn.type = "button";
    powerBtn.className = "header-icon-btn";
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

    const moreMenuBtn = document.createElement("button");
    moreMenuBtn.type = "button";
    moreMenuBtn.className = "header-icon-btn";
    const moreLabel = translate("action.more_options", snap.language);
    moreMenuBtn.setAttribute("aria-label", moreLabel);
    moreMenuBtn.setAttribute("aria-haspopup", "listbox");
    moreMenuBtn.setAttribute("aria-expanded", "false");
    moreMenuBtn.title = moreLabel;
    moreMenuBtn.innerHTML = `<ha-ripple></ha-ripple><ha-icon icon="mdi:dots-vertical"></ha-icon>`;
    moreMenuBtn.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      this._openHeaderOverflowMenu(moreMenuBtn, this._collectSnapshot());
    });
    actionsSlot.appendChild(moreMenuBtn);

    dialogEl.appendChild(actionsSlot);
    dialogEl.appendChild(this._contentContainer);

    const popoverHost = document.createElement("div");
    popoverHost.style.cssText = "display:contents;";
    dialogEl.appendChild(popoverHost);
    this._popoverHost = popoverHost;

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
    this._renderHostBase(snap.hasSidePanel);
    const mountEl = this.shadowRoot.getElementById("dialog-mount");
    if (!mountEl) {
      return;
    }
    this._previousBodyOverflow = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";
    const maxWidth = snap.hasSidePanel ? "780px" : "460px";

    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;pointer-events:auto;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,0.48);box-sizing:border-box;";
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) {
        this.close();
      }
    });

    const sheet = document.createElement("div");
    sheet.style.cssText = `width:min(${maxWidth},100%);max-height:90dvh;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:20px;background:var(--ha-card-background, var(--card-background-color, #ffffff));color:var(--primary-text-color);box-shadow:0 16px 40px rgba(0,0,0,0.32);overflow:hidden;box-sizing:border-box;`;

    const headerRow = document.createElement("div");
    headerRow.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;gap:12px;";
    headerRow.innerHTML = `
      <div style="min-width:0;">
        ${snap.areaName ? `<div style="font-size:12px;color:var(--secondary-text-color);">${escapeHtml(snap.areaName)}</div>` : ""}
        <div style="font-size:18px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(snap.displayName)}</div>
      </div>
      <div class="dialog-header-actions">
        <button type="button" class="header-icon-btn" id="fallback-more-btn">
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:dots-vertical"></ha-icon>
        </button>
        <button type="button" class="header-icon-btn" id="fallback-close-btn">
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
    `;
    const fbMoreBtn = headerRow.querySelector("#fallback-more-btn");
    fbMoreBtn?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      this._openHeaderOverflowMenu(fbMoreBtn, this._collectSnapshot());
    });
    headerRow.querySelector("#fallback-close-btn")?.addEventListener("click", () => {
      this.close();
    });

    const bodyWrap = document.createElement("div");
    bodyWrap.style.cssText = "flex:1;min-height:0;overflow-y:auto;";
    bodyWrap.appendChild(this._contentContainer);

    sheet.appendChild(headerRow);
    sheet.appendChild(bodyWrap);
    overlay.appendChild(sheet);
    mountEl.appendChild(overlay);
    this._fallbackPortal = overlay;
    this._popoverHost = overlay;
  }
}

if (typeof customElements !== "undefined" && !customElements.get("mj-tv-remote-dialog")) {
  customElements.define("mj-tv-remote-dialog", MjTvRemoteDialogElement);
}

let sharedTvDialogInstance = null;

function ensureTvRemoteDialogInstance() {
  if (!sharedTvDialogInstance || !sharedTvDialogInstance.isConnected) {
    const existing = document.getElementById("mj-tv-remote-dialog-portal");
    if (existing) {
      sharedTvDialogInstance = existing;
    } else {
      sharedTvDialogInstance = document.createElement("mj-tv-remote-dialog");
      sharedTvDialogInstance.id = "mj-tv-remote-dialog-portal";
      document.body.appendChild(sharedTvDialogInstance);
    }
  }
  return sharedTvDialogInstance;
}

/**
 * Opens our unified native 2-column TV popup (Player stage + Sources & apps + Remote)
 * for any TV `media_player.*` entity.
 */
export function openTvRemotePopup(hostElement, hass, entityId, options = {}) {
  if (!entityId) {
    return;
  }
  const dialogController = ensureTvRemoteDialogInstance();
  dialogController.open(hostElement, hass, entityId, options);
}
