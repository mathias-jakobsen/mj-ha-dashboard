/**
 * First-party native-style Media Player popup dialog built on Home Assistant's
 * `<ha-adaptive-dialog flexcontent>` (native `<ha-dialog>` on desktop, native full-height
 * draggable `<ha-bottom-sheet>` on mobile/tablet) with zero third-party dependencies.
 *
 * Visual & functional cohesion with `custom:mj-media-player-card`, `custom:mj-music-card`,
 * and Home Assistant's native More Info dialog:
 * - Native header with Area subtitle (`header-subtitle`), quick Media view jump (Music Assistant),
 *   and native overflow menu (`Device info` -> `/config/devices/device/<id>` + `Entity details` -> native More Info).
 * - Full-height bottom sheet on mobile/tablet with balanced vertical distribution matching native More Info.
 * - Responsive 2-column split on tablet/desktop when Speaker group and/or Music Assistant Queue exist,
 *   or centered max-width column for standalone players (never unnaturally stretched across wide screens).
 * - Idle/paused resumable media awareness: keeps artwork, track info, timeline, Play button, and
 *   volume slider available even when Sonos/Music Assistant transitions from paused to idle.
 * - Top-layer Source and Sound mode dropdown pickers (renders cleanly above ha-adaptive-dialog).
 * - Inline multi-room speaker grouping (join/unjoin, per-speaker volume, queue transfer) + Queue panel.
 */

import {
  clearPlayerActivityHistory,
  getPlayingSnapshot,
} from "../../strategy/helpers/media_activity.js";
import { resolveTvAppPresentation } from "../../strategy/helpers/tv_apps.js";
import {
  buildTrackFavoriteKey,
  extractPlayableQueueItem,
  findFavoriteCurrentSongButton,
  isTrackLocallyFavorited,
  playQueueTrack,
  pressFavoriteCurrentSong,
  recordLastPlayedMusic,
  smartPlayOrPauseSpeaker,
} from "./music_playback.js";
import {
  THEME_CSS_VARS,
  escapeHtml,
  getDeviceHierarchy,
  openTopLayerDropdownMenu,
  resolveCardLanguage,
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
const FEATURE_SELECT_SOURCE = 2048;
const FEATURE_STOP = 4096;
const FEATURE_PLAY = 16384;
const FEATURE_SHUFFLE_SET = 32768;
const FEATURE_SELECT_SOUND_MODE = 65536;
const FEATURE_REPEAT_SET = 262144;
const FEATURE_GROUPING = 524288;

const TV_PASSTHROUGH_PATTERN =
  /^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i;

const SELECTED_MUSIC_PLAYER_STORAGE_KEY = "mj_music_card_selected_player";
const FAILED_ARTWORK_URLS = new Set();

const TRANSLATIONS = {
  en: {
    "state.off": "Off",
    "state.standby": "Standby",
    "state.idle": "Idle",
    "state.on": "On",
    "state.playing": "Playing",
    "state.paused": "Paused",
    "state.buffering": "Buffering...",
    "state.loading_track": "Loading {title}...",
    "state.unavailable": "Unavailable",
    "state.unknown": "Unknown",
    "action.close": "Close",
    "action.more_options": "More options",
    "action.device_info": "Device info",
    "action.entity_details": "Details",
    "action.open_media_view": "Open Media view",
    "action.turn_on": "Turn on",
    "action.turn_off": "Turn off",
    "action.favorite": "Favorite current track",
    "action.favorited": "Added to favorites",
    "action.play": "Play",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Previous track",
    "action.next": "Next track",
    "action.shuffle": "Shuffle",
    "action.repeat": "Repeat",
    "action.mute": "Mute",
    "action.unmute": "Unmute",
    "action.volume": "Volume",
    "action.volume_down": "Volume down",
    "action.volume_up": "Volume up",
    "action.seek": "Playback position",
    "action.source": "Source",
    "action.sound_mode": "Sound mode",
    "action.select_source": "Select source",
    "action.select_sound_mode": "Select sound mode",
    "action.refresh": "Refresh",
    "volume.controlling": "Volume · {name}",
    "group.title": "Speaker group",
    "group.tab": "Speakers",
    "group.main": "Main",
    "group.move_here": "Move here",
    "group.speakers_count": "{count} speakers",
    "group.update_error": "Could not update speaker group for {name}.",
    "group.transfer_ok": "Moved playback to {name}.",
    "group.transfer_error": "Could not move playback to {name}.",
    "queue.tab": "Queue",
    "queue.now_playing": "Now playing",
    "queue.up_next": "Up next",
    "queue.items_count": "{count} tracks in queue",
    "queue.loading": "Loading queue...",
    "queue.empty": "The playback queue is currently empty.",
    "queue.external_source": "Playing from an external source.",
    "queue.error": "Could not load queue details.",
    "toast.playing": "Starting {title}...",
    "toast.resuming": "Resuming {title}...",
    "toast.no_recent_music": "No recent music found to resume.",
    "toast.play_error": "Could not start playback.",
    "toast.favorite_error": "Could not add track to favorites.",
  },
  da: {
    "state.off": "Slukket",
    "state.standby": "Standby",
    "state.idle": "Inaktiv",
    "state.on": "Tændt",
    "state.playing": "Afspiller",
    "state.paused": "Sat på pause",
    "state.buffering": "Indlæser...",
    "state.loading_track": "Indlæser {title}...",
    "state.unavailable": "Utilgængelig",
    "state.unknown": "Ukendt",
    "action.close": "Luk",
    "action.more_options": "Flere muligheder",
    "action.device_info": "Enhedsinfo",
    "action.entity_details": "Detaljer",
    "action.open_media_view": "Åbn Medie-visning",
    "action.turn_on": "Tænd",
    "action.turn_off": "Sluk",
    "action.favorite": "Tilføj aktuelt nummer til favoritter",
    "action.favorited": "Tilføjet til favoritter",
    "action.play": "Afspil",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Forrige nummer",
    "action.next": "Næste nummer",
    "action.shuffle": "Bland",
    "action.repeat": "Gentag",
    "action.mute": "Slå lyd fra",
    "action.unmute": "Slå lyd til",
    "action.volume": "Lydstyrke",
    "action.volume_down": "Skru ned",
    "action.volume_up": "Skru op",
    "action.seek": "Afspilningsposition",
    "action.source": "Kilde",
    "action.sound_mode": "Lydtilstand",
    "action.select_source": "Vælg kilde",
    "action.select_sound_mode": "Vælg lydtilstand",
    "action.refresh": "Opdater",
    "volume.controlling": "Lydstyrke · {name}",
    "group.title": "Højttalergruppe",
    "group.tab": "Højttalere",
    "group.main": "Hoved",
    "group.move_here": "Flyt hertil",
    "group.speakers_count": "{count} højttalere",
    "group.update_error": "Kunne ikke opdatere højttalergruppe for {name}.",
    "group.transfer_ok": "Flyttede afspilning til {name}.",
    "group.transfer_error": "Kunne ikke flytte afspilning til {name}.",
    "queue.tab": "Kø",
    "queue.now_playing": "Afspiller nu",
    "queue.up_next": "Næste i køen",
    "queue.items_count": "{count} numre i køen",
    "queue.loading": "Indlæser kø...",
    "queue.empty": "Afspilningskøen er tom lige nu.",
    "queue.external_source": "Afspiller fra en ekstern kilde.",
    "queue.error": "Kunne ikke hente kødetaljer.",
    "toast.playing": "Starter {title}...",
    "toast.resuming": "Genoptager {title}...",
    "toast.no_recent_music": "Ingen nylig musik fundet at genoptage.",
    "toast.play_error": "Kunne ikke starte afspilning.",
    "toast.favorite_error": "Kunne ikke tilføje nummer til favoritter.",
  },
};

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function formatDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "0:00";
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function normalizeComparableText(rawText) {
  return String(rawText ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/g, "");
}

function cleanSpeakerName(rawName) {
  return String(rawName || "")
    .replace(/\s*\(Music Assistant\)\s*$/i, "")
    .replace(/\s+Music Assistant\s*$/i, "")
    .trim();
}

function resolveEntityAreaId(hass, entityId) {
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  const deviceChain = getDeviceHierarchy(hass, entityEntry?.device_id);
  return deviceChain.find((deviceEntry) => deviceEntry.area_id)?.area_id || null;
}

function resolvePlayerIcon(stateObject, entityEntry, isActive) {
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

function extractQueueItemImage(item) {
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
    if (typeof url === "string" && url.trim() && !FAILED_ARTWORK_URLS.has(url.trim())) {
      return url.trim();
    }
  }
  return "";
}

function extractQueueItemTitle(rawItem) {
  if (!rawItem || typeof rawItem !== "object") {
    return "";
  }
  return String(rawItem.media_item?.name || rawItem.name || "").trim();
}

function extractQueueItemSubtitle(item) {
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

function doesQueueMatchSnapshot(queueData, snap) {
  if (!queueData || typeof queueData !== "object") {
    return false;
  }
  if (queueData.active === false) {
    return false;
  }
  const queueState = String(queueData.state || "").toLowerCase();
  if (snap?.isPlaying && queueState && ["idle", "off", "standby"].includes(queueState)) {
    return false;
  }
  const liveTitle = normalizeComparableText(snap?.mediaTitle || "");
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

function findSameAreaPassthroughVolumeTarget(hass, tvEntityId) {
  const tvAreaId = resolveEntityAreaId(hass, tvEntityId);
  if (!tvAreaId || !hass?.states) {
    return null;
  }
  for (const [candidateId, candidateState] of Object.entries(hass.states)) {
    if (!candidateId.startsWith("media_player.") || candidateId === tvEntityId || !candidateState) {
      continue;
    }
    const candidateAttrs = candidateState.attributes || {};
    if (candidateAttrs.device_class === "tv") {
      continue;
    }
    if (resolveEntityAreaId(hass, candidateId) !== tvAreaId) {
      continue;
    }
    const features = Number(candidateAttrs.supported_features || 0);
    if ((features & FEATURE_VOLUME_SET) === 0) {
      continue;
    }
    const sourceText = String(candidateAttrs.source || "").trim();
    const titleText = String(candidateAttrs.media_title || candidateAttrs.app_name || "").trim();
    if (
      (sourceText && TV_PASSTHROUGH_PATTERN.test(sourceText)) ||
      (titleText && TV_PASSTHROUGH_PATTERN.test(titleText))
    ) {
      return candidateId;
    }
  }
  return null;
}

function discoverGroupablePeers(hass, targetPlatform) {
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
    if ((features & FEATURE_GROUPING) === 0) {
      continue;
    }
    const rawVolume = typeof attributes.volume_level === "number" ? attributes.volume_level : null;
    const rawName = attributes.friendly_name || candidateId;
    peers.push({
      entityId: candidateId,
      friendlyName:
        targetPlatform === "music_assistant" ? cleanSpeakerName(rawName) || rawName : rawName,
      supportsVolume: (features & FEATURE_VOLUME_SET) !== 0,
      volumePercent:
        rawVolume !== null ? Math.round(Math.max(0, Math.min(1, rawVolume)) * 100) : 50,
      isMuted: attributes.is_volume_muted === true,
      state: stateObject.state,
    });
  }
  return peers.sort((peerA, peerB) => peerA.friendlyName.localeCompare(peerB.friendlyName));
}

function detectNativeDialogTag() {
  if (customElements.get("ha-adaptive-dialog")) {
    return "ha-adaptive-dialog";
  }
  if (customElements.get("ha-dialog")) {
    return "ha-dialog";
  }
  return null;
}

function resolveDashboardMediaRoute() {
  const pathname = (window.location.pathname || "/").replace(/\/+$/, "");
  if (pathname.endsWith("/media")) {
    return null;
  }
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) {
    return null;
  }
  return `/${segments[0]}/media`;
}

function bindAxisLockedSlider(trackElement, options = {}) {
  if (!trackElement) {
    return;
  }
  const min = Number(options.min ?? 0);
  const max = Number(options.max ?? 100);
  const disabled = Boolean(options.disabled);
  const isSeekSlider = Boolean(options.isSeekSlider);
  let interactionMode = "idle";
  let activePointerId = null;
  let startX = 0;
  let startY = 0;

  const valueFromClientX = (clientX) => {
    const rect = trackElement.getBoundingClientRect();
    if (rect.width <= 0) {
      return min;
    }
    const ratio = isSeekSlider
      ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      : Math.max(0, Math.min(1, (clientX - (rect.left + 9)) / Math.max(1, rect.width - 18)));
    return Math.round(min + ratio * (max - min));
  };

  const applyVisual = (rawValue) => {
    const clamped = Math.max(min, Math.min(max, Number(rawValue)));
    const ratio = max > min ? (clamped - min) / (max - min) : 0;
    const percent = ratio * 100;
    trackElement.style.setProperty("--slider-pct", `${percent.toFixed(1)}%`);
    trackElement.style.setProperty("--slider-ratio", ratio.toFixed(4));
    trackElement.setAttribute("aria-valuenow", String(clamped));
    trackElement.setAttribute("data-value", String(clamped));
    return clamped;
  };

  trackElement.addEventListener("pointerdown", (pointerEvent) => {
    if (disabled || pointerEvent.button > 0) {
      return;
    }
    pointerEvent.stopPropagation();
    activePointerId = pointerEvent.pointerId;
    startX = pointerEvent.clientX;
    startY = pointerEvent.clientY;
    if (pointerEvent.pointerType === "mouse") {
      interactionMode = "dragging";
      trackElement.classList.add("dragging");
      try {
        trackElement.setPointerCapture(pointerEvent.pointerId);
      } catch {
        // Ignore capture failures.
      }
      options.onDragStart?.();
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
    } else {
      interactionMode = "pending";
    }
  });

  trackElement.addEventListener("pointermove", (pointerEvent) => {
    if (
      pointerEvent.pointerId !== activePointerId ||
      interactionMode === "idle" ||
      interactionMode === "cancelled"
    ) {
      return;
    }
    const deltaX = pointerEvent.clientX - startX;
    const deltaY = pointerEvent.clientY - startY;
    if (interactionMode === "pending") {
      if (Math.abs(deltaY) >= 8 && Math.abs(deltaY) > Math.abs(deltaX)) {
        interactionMode = "cancelled";
        return;
      }
      if (Math.abs(deltaX) >= 8 && Math.abs(deltaX) >= Math.abs(deltaY)) {
        interactionMode = "dragging";
        trackElement.classList.add("dragging");
        try {
          trackElement.setPointerCapture(pointerEvent.pointerId);
        } catch {
          // Ignore capture failures.
        }
        options.onDragStart?.();
      } else {
        return;
      }
    }
    if (interactionMode === "dragging") {
      pointerEvent.stopPropagation();
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
    }
  });

  const endInteraction = (pointerEvent, isCancelled) => {
    if (pointerEvent.pointerId !== activePointerId) {
      return;
    }
    const previousMode = interactionMode;
    interactionMode = "idle";
    activePointerId = null;
    trackElement.classList.remove("dragging");
    if (previousMode === "dragging") {
      if (!isCancelled) {
        const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
        options.onCommit?.(nextValue);
      }
      options.onDragEnd?.();
    } else if (previousMode === "pending" && !isCancelled) {
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
      options.onCommit?.(nextValue);
    }
  };

  trackElement.addEventListener("pointerup", (pointerEvent) => endInteraction(pointerEvent, false));
  trackElement.addEventListener("pointercancel", (pointerEvent) =>
    endInteraction(pointerEvent, true)
  );
  trackElement.addEventListener("lostpointercapture", (pointerEvent) => {
    if (interactionMode === "dragging" && pointerEvent.pointerId === activePointerId) {
      endInteraction(pointerEvent, true);
    }
  });
  trackElement.addEventListener("click", (clickEvent) => clickEvent.stopPropagation());
  trackElement.addEventListener("keydown", (keyEvent) => {
    if (disabled) {
      return;
    }
    const current = Number(trackElement.getAttribute("data-value") ?? min);
    const step = Math.max(1, Math.round((max - min) / 20));
    if (keyEvent.key === "ArrowRight" || keyEvent.key === "ArrowUp") {
      keyEvent.preventDefault();
      const next = applyVisual(current + step);
      options.onInput?.(next);
      options.onCommit?.(next);
    } else if (keyEvent.key === "ArrowLeft" || keyEvent.key === "ArrowDown") {
      keyEvent.preventDefault();
      const next = applyVisual(current - step);
      options.onInput?.(next);
      options.onCommit?.(next);
    }
  });
}

class MjMediaPlayerDialogElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._entityId = "";
    this._hass = null;
    this._originHost = null;
    this._options = {};
    this._isOpen = false;
    this._openToken = 0;
    this._activeDialogEl = null;
    this._popoverHost = null;
    this._fallbackPortal = null;
    this._closeCleanupTimer = null;
    this._contentContainer = null;
    this._lastRenderSignature = "";
    this._isDraggingSlider = false;
    this._hasPendingRender = false;
    this._closeActiveDropdown = null;
    this._volumeCommitTimer = null;
    this._peerVolumeTimers = new Map();
    this._pendingGroupPeers = new Map();
    this._progressInterval = null;
    this._activeProgressMeta = null;
    this._stateUnsubscribe = null;
    this._hassPollTimer = null;
    this._previousBodyOverflow = "";
    this._hasHistoryEntry = false;
    this._historyToken = "";

    this._activeSideTab = "group";
    this._clearPendingState();
    this._queueData = null;
    this._queueEntityId = "";
    this._queueKey = "";
    this._queueLoading = false;
    this._queueError = "";
    this._queueRequestSeq = 0;
    this._renderedQueueItems = [];
    this._pendingPlayback = null;
    this._pendingPlaybackTimer = null;
    this._pendingTransport = null;
    this._pendingTransportTimer = null;

    this._boundPopState = (popEvent) => {
      if (!this._isOpen || !this._hasHistoryEntry) {
        return;
      }
      if (window.history.state?.__mjMediaPopupToken !== this._historyToken) {
        this._hasHistoryEntry = false;
        this._historyToken = "";
        popEvent.stopImmediatePropagation();
        this._closeInternal({ popHistory: false, animate: true });
      }
    };
    this._boundLocationClose = () => {
      if (this._isOpen) {
        this._hasHistoryEntry = false;
        this._historyToken = "";
        this._closeInternal({ popHistory: false, animate: false });
      }
    };
    this._boundKeyDown = (keyEvent) => {
      if (this._isOpen && !this._activeDialogEl && keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        this.close();
      }
    };

    this._renderHostBase(false);
  }

  _renderHostBase(hasSidePanel = false) {
    const desktopMaxWidth = hasSidePanel ? "780px" : "460px";
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 8;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        ha-adaptive-dialog,
        ha-dialog {
          pointer-events: auto;
          --ha-dialog-max-width: ${desktopMaxWidth};
          --ha-bottom-sheet-height: 92dvh;
          --ha-bottom-sheet-max-height: 92dvh;
          --dialog-content-padding: 8px 18px max(24px, calc(18px + env(safe-area-inset-bottom, 0px)));
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding-right: 6px;
        }
        .header-icon-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 21px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, color 120ms ease;
        }
        .header-icon-btn:hover,
        .header-icon-btn.is-open {
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
        }
        .mp-popup-body {
          container-type: inline-size;
          display: flex;
          flex-direction: column;
          flex: 1 1 auto;
          width: 100%;
          box-sizing: border-box;
          padding-bottom: max(10px, env(safe-area-inset-bottom, 0px));
          color: var(--primary-text-color);
        }
        .mp-layout {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          gap: 16px;
          width: 100%;
        }
        .mp-layout.is-single {
          flex: 1 1 auto;
          max-width: 460px;
          margin: 0 auto;
        }
        @media (max-width: 870px) {
          .mp-layout.is-single {
            min-height: calc(88dvh - 96px);
          }
        }
        .mp-player-col {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          justify-content: space-between;
          gap: 16px;
          min-width: 0;
        }
        .mp-layout.is-single .mp-player-col {
          flex: 1 1 auto;
        }
        .mp-stage {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 14px;
          flex: 1 1 auto;
          padding: 16px 8px 8px;
          overflow: hidden;
          border-radius: 16px;
        }
        .mp-loading-bar {
          position: absolute;
          top: 0;
          left: 16px;
          right: 16px;
          height: 3px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
        }
        .mp-loading-bar-inner {
          width: 42%;
          height: 100%;
          border-radius: 999px;
          background: var(--green-color, #4caf50);
          animation: mpIndeterminate 1.1s ease-in-out infinite;
        }
        @keyframes mpIndeterminate {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(340%);
          }
        }
        .mp-spin {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2.5px solid rgba(255, 255, 255, 0.35);
          border-top-color: #ffffff;
          animation: mpSpin 720ms linear infinite;
          box-sizing: border-box;
        }
        .mp-stage-power {
          position: absolute;
          top: 4px;
          right: 4px;
        }
        .mp-stage-fav {
          position: absolute;
          top: 4px;
          left: 4px;
        }
        .mp-icon-btn.is-favorited {
          background: rgba(233, 30, 99, 0.16);
          color: #e91e63;
        }
        .mp-icon-btn.fav-pop ha-icon {
          animation: mpHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        @keyframes mpHeartPop {
          0% { transform: scale(0.75); }
          50% { transform: scale(1.28); }
          100% { transform: scale(1); }
        }
        .mp-art {
          width: min(216px, 52vw);
          height: min(216px, 52vw);
          max-width: 224px;
          max-height: 224px;
          border-radius: 18px;
          object-fit: cover;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
          background: rgba(76, 175, 80, 0.14);
        }
        .mp-art-fallback {
          width: 128px;
          height: 128px;
          border-radius: 26px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 52px;
        }
        .mp-stage.is-off .mp-art-fallback {
          width: 96px;
          height: 96px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          --mdc-icon-size: 40px;
        }
        .mp-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          min-width: 0;
          width: 100%;
          max-width: 420px;
        }
        .mp-title {
          font-size: 19px;
          font-weight: 600;
          line-height: 1.26;
          color: var(--primary-text-color);
          max-width: 100%;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
        }
        .mp-subtitle {
          font-size: 14px;
          line-height: 1.3;
          color: var(--secondary-text-color);
          max-width: 100%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mp-pills {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 4px;
        }
        .mp-status-pill {
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
        }
        .mp-status-pill.is-muted-state {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--secondary-text-color);
        }
        .mp-group-pill {
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 4px;
          --mdc-icon-size: 14px;
        }
        .mp-controls-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          max-width: 440px;
          margin: 0 auto;
        }
        .mp-power-cta {
          appearance: none;
          border: none;
          height: 46px;
          padding: 0 24px;
          border-radius: 999px;
          background: var(--green-color, #4caf50);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          margin-top: 4px;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
          transition: filter 120ms ease, transform 90ms ease;
        }
        .mp-power-cta:hover {
          filter: brightness(1.08);
        }
        .mp-power-cta:active {
          transform: scale(0.96);
        }
        .mp-seek-wrap {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .mp-seek-track {
          position: relative;
          width: 100%;
          height: 24px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-seek-track.is-readonly {
          cursor: default;
        }
        .mp-seek-rail {
          position: relative;
          width: 100%;
          height: 5px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.22);
          overflow: visible;
        }
        .mp-seek-fill {
          position: relative;
          height: 100%;
          width: var(--slider-pct, 0%);
          border-radius: 999px;
          background: var(--green-color, #4caf50);
        }
        .mp-seek-knob {
          position: absolute;
          top: 50%;
          right: -6px;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: var(--green-color, #4caf50);
          border: 2px solid #ffffff;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
          transform: translateY(-50%);
          transition: transform 110ms ease;
        }
        .mp-seek-track.dragging .mp-seek-knob {
          transform: translateY(-50%) scale(1.25);
        }
        .mp-seek-times {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 500;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .mp-transport {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          width: 100%;
        }
        .mp-icon-btn {
          appearance: none;
          border: none;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 22px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .mp-icon-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.18);
        }
        .mp-icon-btn:active {
          transform: scale(0.93);
        }
        .mp-icon-btn.is-subtle {
          width: 38px;
          height: 38px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 19px;
        }
        .mp-icon-btn.is-active-toggle {
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
        }
        .mp-icon-btn.is-primary {
          width: 58px;
          height: 58px;
          background: var(--green-color, #4caf50);
          color: #ffffff;
          --mdc-icon-size: 28px;
          box-shadow: 0 5px 16px rgba(76, 175, 80, 0.34);
        }
        .mp-icon-btn.is-primary:hover {
          filter: brightness(1.06);
          background: var(--green-color, #4caf50);
        }
        .mp-icon-btn.is-muted,
        .mp-step-btn.is-muted {
          background: rgba(244, 67, 54, 0.18);
          color: var(--error-color, #ef5350);
        }
        .mp-volume-block {
          display: flex;
          flex-direction: column;
          gap: 6px;
          width: 100%;
        }
        .mp-volume-caption {
          font-size: 11.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          padding-left: 2px;
        }
        .mp-vol-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .mp-vol-static {
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
          flex-shrink: 0;
        }
        .mj-slider-track {
          position: relative;
          flex: 1;
          width: 100%;
          height: 38px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mj-slider-track.is-compact {
          height: 32px;
          border-radius: 9px;
        }
        .mj-slider-rail {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
          pointer-events: none;
        }
        .mj-slider-fill {
          position: relative;
          height: 100%;
          width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
          background: var(--green-color, #4caf50);
          border-radius: 0 8px 8px 0;
        }
        .mj-slider-thumb {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 4px;
          height: 50%;
          max-height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ffffff;
          pointer-events: none;
          transition: height 110ms ease, transform 110ms ease;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .mp-vol-pct {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 36px;
          text-align: right;
          flex-shrink: 0;
        }
        .mp-step-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
          gap: 8px;
        }
        .mp-step-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          height: 38px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .mp-step-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14);
        }
        .mp-step-btn:active {
          transform: scale(0.95);
        }
        .mp-pickers-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 8px;
          width: 100%;
        }
        .mp-picker-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          color: var(--primary-text-color);
          min-height: 44px;
          padding: 6px 12px;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
          min-width: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease;
        }
        .mp-picker-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.11);
        }
        .mp-picker-btn.is-open {
          border-color: rgba(76, 175, 80, 0.5);
          background: rgba(76, 175, 80, 0.12);
        }
        .mp-picker-main {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 0;
          flex: 1;
        }
        .mp-picker-icon {
          --mdc-icon-size: 18px;
          color: var(--green-color, #4caf50);
          flex-shrink: 0;
        }
        .mp-picker-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .mp-picker-label {
          font-size: 10.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          line-height: 1.15;
        }
        .mp-picker-value {
          font-size: 13px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.25;
        }
        .mp-picker-chevron {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
          transition: transform 160ms ease;
        }
        .mp-picker-btn.is-open .mp-picker-chevron {
          transform: rotate(180deg);
        }
        .mp-side-col {
          display: flex;
          flex-direction: column;
          flex: 0 0 auto;
          gap: 10px;
          padding: 12px;
          border-radius: 16px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          min-width: 0;
          overflow: hidden;
        }
        .mp-side-tabs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px;
          padding: 3px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .mp-side-tab {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 600;
          padding: 7px 10px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease;
        }
        .mp-side-tab.is-active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.16);
        }
        .mp-side-tab.is-active ha-icon {
          color: var(--green-color, #4caf50);
        }
        .mp-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          padding: 0 2px;
        }
        .mp-section-title {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          --mdc-icon-size: 16px;
        }
        .mp-side-scroll {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
        }
        .mp-group-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .mp-peer-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 9px 10px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          border: 1px solid transparent;
        }
        .mp-peer-row.is-member {
          border-color: rgba(76, 175, 80, 0.28);
          background: rgba(76, 175, 80, 0.08);
        }
        .mp-peer-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .mp-peer-toggle {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 0;
          min-width: 0;
          flex: 1;
          text-align: left;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-peer-toggle:disabled {
          cursor: default;
        }
        .mp-peer-check {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: rgba(127, 127, 127, 0.2);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 16px;
        }
        .mp-peer-check ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .mp-peer-check.checked {
          background: #4caf50;
          color: #0b1f0d;
        }
        .mp-peer-name {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mp-leader-tag {
          font-size: 10.5px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
          flex-shrink: 0;
        }
        .mp-transfer-btn {
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.35);
          background: rgba(76, 175, 80, 0.12);
          color: var(--green-color, #4caf50);
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          padding: 5px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 14px;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-transfer-btn:hover {
          background: rgba(76, 175, 80, 0.22);
        }
        .mp-peer-vol {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .mp-queue-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          color: var(--secondary-text-color);
          margin: 4px 2px 2px;
        }
        .mp-queue-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .mp-queue-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 8px;
          border-radius: 11px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          border: 1px solid transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        .mp-queue-row.is-clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-queue-row.is-clickable:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.13);
          border-color: rgba(76, 175, 80, 0.24);
        }
        .mp-queue-row.is-now {
          border-color: rgba(76, 175, 80, 0.3);
          background: rgba(76, 175, 80, 0.1);
        }
        .mp-queue-row.is-loading {
          border-color: rgba(76, 175, 80, 0.5);
          background: rgba(76, 175, 80, 0.14);
        }
        .mp-queue-play-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 16px;
        }
        .mp-queue-thumb {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          object-fit: cover;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.14);
        }
        .mp-queue-thumb-icon {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 19px;
        }
        .mp-queue-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .mp-queue-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mp-queue-sub {
          font-size: 11px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mp-queue-status {
          padding: 18px 10px;
          text-align: center;
          font-size: 12.5px;
          color: var(--secondary-text-color);
        }
        .mp-refresh-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          --mdc-icon-size: 14px;
          -webkit-tap-highlight-color: transparent;
        }
        .mp-refresh-btn:hover {
          color: var(--primary-text-color);
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .mp-spin-sm {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.3);
          border-top-color: var(--green-color, #4caf50);
          animation: mpSpin 700ms linear infinite;
          box-sizing: border-box;
        }
        @keyframes mpSpin {
          to {
            transform: rotate(360deg);
          }
        }
        @container (min-width: 600px) {
          .mp-layout.has-side {
            display: grid;
            flex: 1 1 auto;
            min-height: 0;
            grid-template-columns: minmax(0, 1fr) minmax(272px, 340px);
            gap: 20px;
            align-items: stretch;
          }
          .mp-layout.has-side .mp-player-col {
            flex: 1 1 auto;
            justify-content: center;
            gap: 18px;
          }
          .mp-layout.has-side .mp-stage {
            flex: 0 1 auto;
            padding: 12px 4px 0;
          }
          .mp-layout.has-side .mp-art {
            width: 192px;
            height: 192px;
          }
          .mp-layout.has-side .mp-side-col {
            min-height: 0;
            max-height: min(620px, calc(86dvh - 130px));
            overflow: hidden;
          }
          .mp-layout.has-side .mp-side-scroll {
            flex: 1 1 auto;
            min-height: 0;
            overflow-y: auto;
            padding-right: 2px;
          }
        }
      </style>
      <div id="dialog-mount"></div>
    `;
  }

  _syncThemeVars(referenceHost) {
    try {
      const hostComputed = referenceHost ? window.getComputedStyle(referenceHost) : null;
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
        } else {
          this.style.removeProperty(cssVar);
        }
      }
    } catch {
      // Ignore computed style errors.
    }
  }

  _getLiveHass() {
    const liveHass = document.querySelector("home-assistant")?.hass;
    if (liveHass) {
      this._hass = liveHass;
    }
    return this._hass;
  }

  open(hostElement, hass, entityId, options = {}) {
    if (!entityId) {
      return;
    }
    const alreadyHadHistoryEntry = this._hasHistoryEntry;
    this._teardownDialogOnly();
    this._originHost = hostElement || null;
    this._hass = hass || document.querySelector("home-assistant")?.hass || null;
    this._entityId = entityId;
    this._options = options || {};
    this._isOpen = true;
    this._lastRenderSignature = "";
    this._pendingGroupPeers.clear();
    this._clearPendingState();
    this._queueData = null;
    this._queueEntityId = "";
    this._queueKey = "";
    this._queueLoading = false;
    this._queueError = "";
    this._queueRequestSeq += 1;
    const token = ++this._openToken;

    this._historyToken = `mj_mp_${token}`;
    try {
      const existingState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      const nextState = { ...existingState, __mjMediaPopupToken: this._historyToken };
      if (alreadyHadHistoryEntry) {
        window.history.replaceState(nextState, "", window.location.href);
      } else {
        window.history.pushState(nextState, "", window.location.href);
      }
      this._hasHistoryEntry = true;
    } catch {
      this._hasHistoryEntry = false;
    }

    this._syncThemeVars(hostElement);

    if (!this._contentContainer) {
      this._contentContainer = document.createElement("div");
      this._contentContainer.className = "mp-popup-body";
    }

    const snap = this._collectSnapshot();
    this._activeSideTab =
      snap.isMusicAssistant && (!snap.canGroup || snap.groupMembers.length <= 1) && snap.hasLoadedMedia
        ? "queue"
        : snap.canGroup
          ? "group"
          : "queue";

    this._renderBody(snap, true);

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

    if (snap.isMusicAssistant) {
      this._loadQueueForSnapshot(snap, false);
    }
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

  _closeInternal({ popHistory = true, animate = true, onAfterHistoryPop = null } = {}) {
    if (!this._isOpen && !this._activeDialogEl && !this._fallbackPortal) {
      if (popHistory) {
        this._consumeHistoryEntryWithBack(onAfterHistoryPop);
      } else if (typeof onAfterHistoryPop === "function") {
        onAfterHistoryPop();
      }
      return;
    }
    this._isOpen = false;
    this._closeDropdown();
    this._unsubscribeLiveState();
    this._stopProgressTicker();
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

  _clearPendingState() {
    this._pendingPlayback = null;
    if (this._pendingPlaybackTimer !== null) {
      window.clearTimeout(this._pendingPlaybackTimer);
      this._pendingPlaybackTimer = null;
    }
    this._pendingTransport = null;
    if (this._pendingTransportTimer !== null) {
      window.clearTimeout(this._pendingTransportTimer);
      this._pendingTransportTimer = null;
    }
  }

  _setPendingPlayback({ uri = "", title = "", image = "", previousTitle = "" }) {
    if (this._pendingPlaybackTimer !== null) {
      window.clearTimeout(this._pendingPlaybackTimer);
    }
    this._pendingPlayback = {
      uri,
      title,
      image,
      entityId: this._entityId,
      previousTitle,
      startedAt: Date.now(),
    };
    this._pendingPlaybackTimer = window.setTimeout(() => {
      this._pendingPlaybackTimer = null;
      this._pendingPlayback = null;
      if (this._isOpen) {
        this._refreshIfChanged();
      }
    }, 9000);
  }

  _setPendingTransport(targetState) {
    if (this._pendingTransportTimer !== null) {
      window.clearTimeout(this._pendingTransportTimer);
    }
    this._pendingTransport = {
      entityId: this._entityId,
      targetState,
      startedAt: Date.now(),
    };
    this._pendingTransportTimer = window.setTimeout(() => {
      this._pendingTransportTimer = null;
      this._pendingTransport = null;
      if (this._isOpen) {
        this._refreshIfChanged();
      }
    }, 9000);
  }

  _teardownDialogOnly() {
    this._clearPendingState();
    if (this._closeCleanupTimer !== null) {
      window.clearTimeout(this._closeCleanupTimer);
      this._closeCleanupTimer = null;
    }
    this._closeDropdown();
    this._unsubscribeLiveState();
    this._stopProgressTicker();
    window.removeEventListener("popstate", this._boundPopState, true);
    window.removeEventListener("location-changed", this._boundLocationClose);
    window.removeEventListener("keydown", this._boundKeyDown);

    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }
    for (const timerId of this._peerVolumeTimers.values()) {
      window.clearTimeout(timerId);
    }
    this._peerVolumeTimers.clear();
    this._isDraggingSlider = false;
    this._hasPendingRender = false;

    if (this._contentContainer && this._contentContainer.parentNode) {
      this._contentContainer.parentNode.removeChild(this._contentContainer);
    }
    if (this._popoverHost && this._popoverHost.parentNode) {
      this._popoverHost.parentNode.removeChild(this._popoverHost);
    }
    this._popoverHost = null;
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

  _closeDropdown() {
    if (typeof this._closeActiveDropdown === "function") {
      const closeFn = this._closeActiveDropdown;
      this._closeActiveDropdown = null;
      closeFn();
    }
  }

  _subscribeLiveState() {
    this._unsubscribeLiveState();
    const hass = this._getLiveHass();
    if (hass?.connection && typeof hass.connection.subscribeEvents === "function") {
      const subscribeToken = this._openToken;
      hass.connection
        .subscribeEvents((eventObj) => {
          if (!this._isOpen || subscribeToken !== this._openToken) {
            return;
          }
          const changedEntityId = eventObj?.data?.entity_id || "";
          if (!changedEntityId || !changedEntityId.startsWith("media_player.")) {
            return;
          }
          window.requestAnimationFrame(() => {
            if (this._isOpen && subscribeToken === this._openToken) {
              this._refreshIfChanged();
            }
          });
        }, "state_changed")
        .then((unsubFn) => {
          if (subscribeToken !== this._openToken || !this._isOpen) {
            try {
              unsubFn();
            } catch {
              // Ignore unsubscribe errors.
            }
            return;
          }
          this._stateUnsubscribe = unsubFn;
        })
        .catch(() => {
          // Fall back to lightweight poll timer below.
        });
    }

    this._hassPollTimer = window.setInterval(() => {
      if (this._isOpen) {
        this._refreshIfChanged();
      }
    }, 900);
  }

  _unsubscribeLiveState() {
    if (typeof this._stateUnsubscribe === "function") {
      const unsub = this._stateUnsubscribe;
      this._stateUnsubscribe = null;
      try {
        unsub();
      } catch {
        // Ignore unsubscribe errors.
      }
    }
    if (this._hassPollTimer !== null) {
      window.clearInterval(this._hassPollTimer);
      this._hassPollTimer = null;
    }
  }

  _stopProgressTicker() {
    if (this._progressInterval !== null) {
      window.clearInterval(this._progressInterval);
      this._progressInterval = null;
    }
    this._activeProgressMeta = null;
  }

  _syncProgressTicker(snap) {
    if (snap && snap.isPlaying && snap.mediaDuration > 0) {
      this._activeProgressMeta = {
        mediaDuration: snap.mediaDuration,
        mediaPosition: snap.mediaPosition,
        mediaPositionUpdatedAt: snap.mediaPositionUpdatedAt,
      };
      if (this._progressInterval === null) {
        this._progressInterval = window.setInterval(() => {
          if (!this._isOpen || !this._activeProgressMeta || this._isDraggingSlider) {
            return;
          }
          const elapsed = this._activeProgressMeta.mediaPositionUpdatedAt
            ? Math.max(0, (Date.now() - this._activeProgressMeta.mediaPositionUpdatedAt) / 1000)
            : 0;
          const currentPos = Math.min(
            this._activeProgressMeta.mediaDuration,
            Math.max(0, this._activeProgressMeta.mediaPosition + elapsed)
          );
          const percent = Math.max(
            0,
            Math.min(100, (currentPos / this._activeProgressMeta.mediaDuration) * 100)
          );
          const seekEl = this._contentContainer?.querySelector("#mp-seek-slider");
          if (seekEl) {
            seekEl.style.setProperty("--slider-pct", `${percent.toFixed(1)}%`);
            seekEl.setAttribute("aria-valuenow", String(Math.round(currentPos)));
            seekEl.setAttribute("data-value", String(Math.round(currentPos)));
          }
          const elapsedLabel = this._contentContainer?.querySelector("#mp-elapsed-label");
          if (elapsedLabel) {
            elapsedLabel.textContent = formatDuration(currentPos);
          }
        }, 1000);
      }
    } else {
      this._stopProgressTicker();
    }
  }

  async _callMaServiceWithResponse(serviceName, serviceData = {}, target = null) {
    const hass = this._getLiveHass();
    if (!hass?.callWS) {
      throw new Error("Home Assistant WebSocket unavailable");
    }
    const payload = {
      type: "call_service",
      domain: "music_assistant",
      service: serviceName,
      service_data: serviceData,
      return_response: true,
    };
    if (target) {
      payload.target = target;
    }
    const result = await hass.callWS(payload);
    return result?.response ?? result;
  }

  async _loadQueueForSnapshot(snap, force = false, silent = false) {
    if (!snap?.isMusicAssistant || !this._isOpen) {
      return;
    }
    const hass = this._getLiveHass();
    if (!hass) {
      return;
    }
    const queueEntityId = snap.groupLeaderId || snap.entityId;
    const queueKey = [
      queueEntityId,
      snap.rawState,
      snap.mediaTitle,
      snap.mediaArtist,
      snap.shuffle ? 1 : 0,
      snap.repeat,
      snap.mediaDuration,
    ].join("|");
    if (!force && queueKey === this._queueKey && this._queueData) {
      return;
    }
    this._queueKey = queueKey;
    const requestSeq = ++this._queueRequestSeq;
    const shouldShowSpinner = !silent && (!this._queueData || this._queueEntityId !== queueEntityId || force);
    if (shouldShowSpinner) {
      this._queueLoading = true;
      this._queueError = "";
      this._refreshSidePanelOnly(snap);
    }

    try {
      const response = await this._callMaServiceWithResponse(
        "get_queue",
        {},
        { entity_id: queueEntityId }
      );
      if (requestSeq !== this._queueRequestSeq || !this._isOpen) {
        return;
      }
      let queueData = response?.[queueEntityId] || response || null;
      const isAligned = doesQueueMatchSnapshot(queueData, snap);
      if (queueData && isAligned) {
        const playableCurrent = extractPlayableQueueItem(queueData.current_item);
        if (playableCurrent) {
          recordLastPlayedMusic(queueEntityId, playableCurrent);
        }
        const getQueueFields = hass?.services?.music_assistant?.get_queue?.fields || {};
        const totalCount = Number(queueData.items || 0);
        if (getQueueFields.limit && totalCount > 0) {
          const currentIndex = Math.max(0, Number(queueData.current_index || 0));
          const pagedParams = { limit: Math.min(60, totalCount) };
          if (getQueueFields.offset) {
            pagedParams.offset = currentIndex;
          }
          try {
            const pagedResponse = await this._callMaServiceWithResponse(
              "get_queue",
              pagedParams,
              { entity_id: queueEntityId }
            );
            if (requestSeq !== this._queueRequestSeq || !this._isOpen) {
              return;
            }
            const pagedQueue = pagedResponse?.[queueEntityId] || pagedResponse || null;
            if (pagedQueue && Array.isArray(pagedQueue.queue_items)) {
              queueData = {
                ...queueData,
                queue_items: pagedQueue.queue_items,
                queue_offset: getQueueFields.offset ? currentIndex : 0,
              };
            }
          } catch {
            // Keep base current_item / next_item data when pagination is unavailable.
          }
        }
      }
      this._queueData = queueData;
      this._queueEntityId = queueEntityId;
      this._queueLoading = false;
      this._queueError = "";
    } catch {
      if (requestSeq !== this._queueRequestSeq || !this._isOpen) {
        return;
      }
      this._queueLoading = false;
      this._queueError = translate("queue.error", snap.language);
    }
    if (this._isOpen) {
      const latestSnap = this._collectSnapshot();
      const nextSig = this._computeSignature(latestSnap);
      if (nextSig !== this._lastRenderSignature) {
        this._renderBody(latestSnap, false, nextSig);
      } else {
        this._refreshSidePanelOnly(latestSnap);
      }
    }
  }

  _refreshSidePanelOnly(snap) {
    if (!this._contentContainer || !snap?.hasSidePanel) {
      return;
    }
    const sideSlot = this._contentContainer.querySelector("#mp-side-col");
    if (!sideSlot) {
      this._renderBody(snap, true);
      return;
    }
    const existingScroll = sideSlot.querySelector(".mp-side-scroll");
    const savedScrollTop = existingScroll ? existingScroll.scrollTop : 0;
    sideSlot.innerHTML = this._buildSidePanelInnerHtml(snap);
    this._bindSidePanelEvents(sideSlot, snap);
    if (savedScrollTop > 0) {
      const nextScroll = sideSlot.querySelector(".mp-side-scroll");
      if (nextScroll) {
        nextScroll.scrollTop = savedScrollTop;
      }
    }
  }

  _refreshIfChanged() {
    if (!this._isOpen) {
      return;
    }
    if (this._isDraggingSlider || this._closeActiveDropdown) {
      this._hasPendingRender = true;
      return;
    }
    const snap = this._collectSnapshot();
    const nextSignature = this._computeSignature(snap);
    if (nextSignature === this._lastRenderSignature) {
      this._syncProgressTicker(snap);
      return;
    }
    if (this._activeDialogEl) {
      if (this._activeDialogEl.headerTitle !== snap.displayName) {
        this._activeDialogEl.headerTitle = snap.displayName;
        this._activeDialogEl.setAttribute("header-title", snap.displayName);
      }
      if (this._activeDialogEl.headerSubtitle !== snap.areaName) {
        this._activeDialogEl.headerSubtitle = snap.areaName;
        if (snap.areaName) {
          this._activeDialogEl.setAttribute("header-subtitle", snap.areaName);
        } else {
          this._activeDialogEl.removeAttribute("header-subtitle");
        }
      }
      if (this._hass && "hass" in this._activeDialogEl) {
        this._activeDialogEl.hass = this._hass;
      }
    }
    this._renderBody(snap, false, nextSignature);
    if (snap.isMusicAssistant) {
      this._loadQueueForSnapshot(snap, false);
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
    const shouldReplaceHistory = this._hasHistoryEntry;
    this._hasHistoryEntry = false;
    this._historyToken = "";
    this._closeInternal({ popHistory: false, animate: false });
    if (shouldReplaceHistory) {
      window.history.replaceState(null, "", targetUrl);
    } else {
      window.history.pushState(null, "", targetUrl);
    }
    window.dispatchEvent(new Event("location-changed", { bubbles: true, composed: true }));
  }

  _openDeviceInfo(deviceId) {
    if (!deviceId) {
      return;
    }
    this._navigateFromPopup(`/config/devices/device/${encodeURIComponent(deviceId)}`);
  }

  _openMediaViewForSpeaker(entityId) {
    const mediaRoute = resolveDashboardMediaRoute();
    if (!mediaRoute) {
      return;
    }
    try {
      window.localStorage.setItem(SELECTED_MUSIC_PLAYER_STORAGE_KEY, entityId);
    } catch {
      // Ignore storage errors.
    }
    window.dispatchEvent(
      new CustomEvent("mj-music-select-speaker", {
        detail: { entityId },
      })
    );
    this._navigateFromPopup(mediaRoute);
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
        if (this._hasPendingRender) {
          this._hasPendingRender = false;
          this._refreshIfChanged();
        }
      },
    });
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

    const mediaRoute = snap.isMusicAssistant ? resolveDashboardMediaRoute() : null;
    if (mediaRoute) {
      const openMediaBtn = document.createElement("button");
      openMediaBtn.type = "button";
      openMediaBtn.className = "header-icon-btn";
      const openMediaLabel = translate("action.open_media_view", snap.language);
      openMediaBtn.setAttribute("aria-label", openMediaLabel);
      openMediaBtn.title = openMediaLabel;
      openMediaBtn.innerHTML = `<ha-icon icon="mdi:music-box-multiple-outline"></ha-icon>`;
      openMediaBtn.addEventListener("click", () => {
        triggerHaptic("selection");
        this._openMediaViewForSpeaker(snap.entityId);
      });
      actionsSlot.appendChild(openMediaBtn);
    }

    const moreMenuBtn = document.createElement("button");
    moreMenuBtn.type = "button";
    moreMenuBtn.className = "header-icon-btn";
    const moreLabel = translate("action.more_options", snap.language);
    moreMenuBtn.setAttribute("aria-label", moreLabel);
    moreMenuBtn.setAttribute("aria-haspopup", "listbox");
    moreMenuBtn.setAttribute("aria-expanded", "false");
    moreMenuBtn.title = moreLabel;
    moreMenuBtn.innerHTML = `<ha-icon icon="mdi:dots-vertical"></ha-icon>`;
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
    const wrapper = document.createElement("div");
    wrapper.style.cssText =
      "position:fixed;inset:0;pointer-events:auto;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0.5);";
    wrapper.innerHTML = `
      <div style="width:min(${maxWidth},100vw);height:92dvh;max-height:92dvh;display:flex;flex-direction:column;background:var(--primary-background-color,var(--card-background-color));color:var(--primary-text-color);border-radius:22px 22px 0 0;overflow:hidden;padding-bottom:max(18px,env(safe-area-inset-bottom,0px));">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid var(--divider-color,rgba(127,127,127,0.2));">
          <div style="min-width:0;display:flex;flex-direction:column;">
            ${snap.areaName ? `<span style="font-size:12px;color:var(--secondary-text-color);">${escapeHtml(snap.areaName)}</span>` : ""}
            <span style="font-size:18px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(snap.displayName)}</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:2px;">
            <button type="button" class="header-icon-btn" id="fb-more-btn" aria-label="${escapeHtml(translate("action.more_options", snap.language))}">
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>
            <button type="button" class="header-icon-btn" id="fb-close-btn" aria-label="${escapeHtml(translate("action.close", snap.language))}">
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;overflow-y:auto;padding:14px 16px;" id="fb-body"></div>
      </div>
    `;
    wrapper.querySelector("#fb-body")?.appendChild(this._contentContainer);
    const popoverHost = document.createElement("div");
    popoverHost.style.cssText = "display:contents;";
    wrapper.appendChild(popoverHost);
    this._popoverHost = popoverHost;
    const moreBtn = wrapper.querySelector("#fb-more-btn");
    moreBtn?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      this._openHeaderOverflowMenu(moreBtn, this._collectSnapshot());
    });
    wrapper.querySelector("#fb-close-btn")?.addEventListener("click", () => this.close());
    wrapper.addEventListener("click", (clickEvent) => {
      if (clickEvent.target === wrapper) {
        this.close();
      }
    });
    mountEl.appendChild(wrapper);
    this._fallbackPortal = wrapper;
  }

  _showToast(message) {
    if (!message) {
      return;
    }
    const target =
      this._originHost?.isConnected ? this._originHost : document.querySelector("home-assistant");
    target?.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message, duration: 2800 },
        bubbles: true,
        composed: true,
      })
    );
  }

  _collectSnapshot() {
    const hass = this._getLiveHass();
    const entityId = this._entityId;
    const language = resolveCardLanguage(this._options, hass);
    const stateObject = hass?.states?.[entityId] || null;
    const entityEntry = hass?.entities?.[entityId] || null;
    const attributes = stateObject?.attributes || {};
    const rawState = String(stateObject?.state || "unavailable").toLowerCase();

    const isUnavailable = rawState === "unavailable" || rawState === "unknown";
    const isOff = rawState === "off" || rawState === "standby";
    const isIdle = rawState === "idle";
    const isPlaying = rawState === "playing";
    const isPaused = rawState === "paused";
    const isBuffering = rawState === "buffering";
    const isActive = isPlaying || isPaused || isBuffering || rawState === "on";
    const isTv = String(attributes.device_class || "").toLowerCase() === "tv";
    const platform = entityEntry?.platform || "";
    const isMusicAssistant = platform === "music_assistant";
    const deviceId = entityEntry?.device_id || "";
    const areaId = resolveEntityAreaId(hass, entityId);
    const areaName = areaId && hass?.areas?.[areaId]?.name ? String(hass.areas[areaId].name) : "";

    const features = Number(attributes.supported_features || 0);
    const supportsTurnOn = (features & FEATURE_TURN_ON) !== 0;
    const supportsTurnOff = (features & FEATURE_TURN_OFF) !== 0;
    const supportsPlay = (features & FEATURE_PLAY) !== 0;
    const supportsPause = (features & FEATURE_PAUSE) !== 0;
    const supportsStop = (features & FEATURE_STOP) !== 0;
    const supportsSeek = (features & FEATURE_SEEK) !== 0;
    const supportsPrevious = (features & FEATURE_PREVIOUS_TRACK) !== 0;
    const supportsNext = (features & FEATURE_NEXT_TRACK) !== 0;
    const supportsShuffle = (features & FEATURE_SHUFFLE_SET) !== 0;
    const supportsRepeat = (features & FEATURE_REPEAT_SET) !== 0;
    const supportsSelectSource = (features & FEATURE_SELECT_SOURCE) !== 0;
    const supportsSelectSoundMode = (features & FEATURE_SELECT_SOUND_MODE) !== 0;
    const supportsGrouping = (features & FEATURE_GROUPING) !== 0;

    let volumeEntityId = entityId;
    let volumeStateObject = stateObject;
    let volumeFeatures = features;
    let volumeTargetLabel = "";
    if ((isActive || isIdle) && isTv) {
      const passthroughTargetId = findSameAreaPassthroughVolumeTarget(hass, entityId);
      if (passthroughTargetId && hass?.states?.[passthroughTargetId]) {
        volumeEntityId = passthroughTargetId;
        volumeStateObject = hass.states[passthroughTargetId];
        volumeFeatures = Number(volumeStateObject.attributes?.supported_features || 0);
        volumeTargetLabel =
          volumeStateObject.attributes?.friendly_name || passthroughTargetId;
      }
    }

    const volumeAttributes = volumeStateObject?.attributes || {};
    const supportsVolumeSet = (volumeFeatures & FEATURE_VOLUME_SET) !== 0;
    const supportsVolumeStep = (volumeFeatures & FEATURE_VOLUME_STEP) !== 0;
    const supportsVolumeMute = (volumeFeatures & FEATURE_VOLUME_MUTE) !== 0;
    const rawVolume = Number(volumeAttributes.volume_level);
    const hasNumericVolume =
      volumeAttributes.volume_level !== undefined &&
      volumeAttributes.volume_level !== null &&
      !Number.isNaN(rawVolume);
    const volumePercent = hasNumericVolume
      ? Math.max(0, Math.min(100, Math.round(rawVolume * 100)))
      : 0;
    const isMuted = Boolean(volumeAttributes.is_volume_muted);

    const cachedSnapshot = isPaused || isIdle ? getPlayingSnapshot(entityId) : null;

    const rawMediaTitle = String(
      attributes.media_title || (cachedSnapshot ? cachedSnapshot.mediaTitle : "") || ""
    ).trim();
    const rawAppName = String(attributes.app_name || "").trim();
    const rawCurrentSource = String(attributes.source || "").trim();
    const titlePresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawMediaTitle)
      : { name: rawMediaTitle, icon: null };
    const appPresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawAppName)
      : { name: rawAppName, icon: null };
    const sourcePresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawCurrentSource)
      : { name: rawCurrentSource, icon: null };

    const rawFriendlyName = attributes.friendly_name || entityId;
    const displayName = isMusicAssistant
      ? cleanSpeakerName(rawFriendlyName) || rawFriendlyName
      : rawFriendlyName;
    const baseIcon = resolvePlayerIcon(stateObject, entityEntry, isActive || isIdle);
    const icon =
      (isActive || isIdle) && !attributes.icon
        ? titlePresentation.icon || appPresentation.icon || sourcePresentation.icon || baseIcon
        : baseIcon;
    const stateLabel = translate(`state.${rawState}`, language);

    const rawPicture =
      attributes.entity_picture_local ||
      attributes.entity_picture ||
      (isTv
        ? titlePresentation.pictureUrl ||
          appPresentation.pictureUrl ||
          sourcePresentation.pictureUrl ||
          ""
        : "") ||
      (cachedSnapshot ? cachedSnapshot.pictureUrl : "");
    const cleanPicture = String(rawPicture || "").trim();
    const pictureUrl =
      cleanPicture &&
      cleanPicture.toLowerCase() !== "none" &&
      !FAILED_ARTWORK_URLS.has(cleanPicture)
        ? cleanPicture
        : "";

    const mediaTitle = titlePresentation.name || rawMediaTitle;
    const mediaArtist = String(
      attributes.media_artist ||
        attributes.media_series_title ||
        (cachedSnapshot ? cachedSnapshot.mediaArtist : "") ||
        ""
    ).trim();
    const mediaAlbum = String(attributes.media_album_name || "").trim();
    const appName = appPresentation.name || rawAppName;
    const currentSourceLabel = sourcePresentation.name || rawCurrentSource;
    const sourceList = Array.isArray(attributes.source_list)
      ? attributes.source_list.filter((item) => typeof item === "string" && item.trim())
      : [];
    const currentSoundMode = String(attributes.sound_mode || "").trim();
    const soundModeList = Array.isArray(attributes.sound_mode_list)
      ? attributes.sound_mode_list.filter((item) => typeof item === "string" && item.trim())
      : [];

    const normalizedTitle = normalizeComparableText(mediaTitle);
    const normalizedArtist = normalizeComparableText(mediaArtist);
    const normalizedAlbum = normalizeComparableText(mediaAlbum);
    const normalizedApp = normalizeComparableText(appName);

    const mediaDuration = Number(attributes.media_duration || 0);
    const mediaPosition = Number(attributes.media_position || 0);
    const mediaPositionUpdatedAt = attributes.media_position_updated_at
      ? Date.parse(attributes.media_position_updated_at)
      : 0;
    const elapsedSeconds =
      isPlaying && mediaPositionUpdatedAt
        ? Math.max(0, (Date.now() - mediaPositionUpdatedAt) / 1000)
        : 0;
    const currentPosition =
      mediaDuration > 0
        ? Math.min(mediaDuration, Math.max(0, mediaPosition + elapsedSeconds))
        : 0;

    const groupMembers = Array.isArray(attributes.group_members)
      ? attributes.group_members.filter((memberId) => typeof memberId === "string" && memberId)
      : [];
    const groupLeaderId = groupMembers.length > 0 ? groupMembers[0] : entityId;
    const hasActiveQueueTrack =
      isMusicAssistant &&
      this._queueEntityId === groupLeaderId &&
      this._queueData?.active !== false &&
      Number(this._queueData?.items || 0) > 0 &&
      Boolean(this._queueData?.current_item);

    const hasLoadedMedia = Boolean(
      mediaTitle ||
        pictureUrl ||
        mediaDuration > 0 ||
        hasActiveQueueTrack ||
        (isActive && (currentSourceLabel || appName))
    );
    const heroTitle = hasLoadedMedia
      ? mediaTitle || currentSourceLabel || appName || displayName
      : displayName;
    const subtitleParts = [];
    if (mediaArtist && normalizedArtist !== normalizedTitle) {
      subtitleParts.push(mediaArtist);
    }
    if (mediaAlbum && normalizedAlbum !== normalizedTitle && normalizedAlbum !== normalizedArtist) {
      subtitleParts.push(mediaAlbum);
    }
    if (
      subtitleParts.length === 0 &&
      appName &&
      normalizedApp !== normalizedTitle &&
      normalizedApp !== normalizeComparableText(heroTitle)
    ) {
      subtitleParts.push(appName);
    }
    const heroSubtitle = hasLoadedMedia ? subtitleParts.join(" · ") : "";

    const groupPeers = supportsGrouping && platform ? discoverGroupablePeers(hass, platform) : [];
    const canGroup = supportsGrouping && groupPeers.length > 1;
    const hasSidePanel = canGroup || isMusicAssistant;

    if (this._pendingGroupPeers.size > 0) {
      const nowMs = Date.now();
      const memberSet = new Set(groupMembers.length > 0 ? groupMembers : [groupLeaderId]);
      for (const [peerId, pendingMeta] of Array.from(this._pendingGroupPeers.entries())) {
        if (
          memberSet.has(peerId) === pendingMeta.targetInGroup ||
          nowMs - pendingMeta.startedAt > 8000
        ) {
          this._pendingGroupPeers.delete(peerId);
        }
      }
    }

    // Reconcile optimistic playback/transport states once HA confirms the transition.
    if (this._pendingPlayback && this._pendingPlayback.entityId === entityId) {
      const elapsedPending = Date.now() - this._pendingPlayback.startedAt;
      const liveNormTitle = normalizeComparableText(mediaTitle);
      const pendingNormTitle = normalizeComparableText(this._pendingPlayback.title);
      const prevNormTitle = normalizeComparableText(this._pendingPlayback.previousTitle);
      const titleChanged =
        Boolean(liveNormTitle) &&
        ((pendingNormTitle &&
          (liveNormTitle === pendingNormTitle ||
            liveNormTitle.includes(pendingNormTitle) ||
            pendingNormTitle.includes(liveNormTitle))) ||
          (liveNormTitle !== prevNormTitle && isPlaying));
      if (titleChanged || elapsedPending > 9500) {
        this._pendingPlayback = null;
        if (this._pendingPlaybackTimer !== null) {
          window.clearTimeout(this._pendingPlaybackTimer);
          this._pendingPlaybackTimer = null;
        }
      }
    }
    if (this._pendingTransport && this._pendingTransport.entityId === entityId) {
      const targetReached =
        (this._pendingTransport.targetState === "playing" && isPlaying) ||
        (this._pendingTransport.targetState === "paused" && !isPlaying && !isBuffering);
      if (targetReached || Date.now() - this._pendingTransport.startedAt > 9500) {
        this._pendingTransport = null;
        if (this._pendingTransportTimer !== null) {
          window.clearTimeout(this._pendingTransportTimer);
          this._pendingTransportTimer = null;
        }
      }
    }

    const isPendingPlayback = Boolean(
      this._pendingPlayback && this._pendingPlayback.entityId === entityId
    );
    const isPendingTransport = Boolean(
      this._pendingTransport && this._pendingTransport.entityId === entityId
    );
    const isLoadingTrack = isBuffering || isPendingPlayback || isPendingTransport;

    const canControlPlayback = supportsPlay || supportsPause || supportsStop;
    const showSecondaryTransport = isActive || hasLoadedMedia;
    const showTransportControls =
      !isUnavailable &&
      !isOff &&
      (isActive || hasLoadedMedia || isLoadingTrack || (isMusicAssistant && supportsPlay)) &&
      (canControlPlayback || (showSecondaryTransport && (supportsPrevious || supportsNext)));
    const showVolumeSlider =
      !isUnavailable && !isOff && supportsVolumeSet && hasNumericVolume;
    const showVolumeSteps =
      !isUnavailable && !showVolumeSlider && !isOff && (supportsVolumeStep || supportsVolumeMute);

    const favoriteButtonId = findFavoriteCurrentSongButton(hass, groupLeaderId, entityId);
    const trackFavKey = buildTrackFavoriteKey(mediaTitle, mediaArtist);
    const queueCurrentFavorited =
      isMusicAssistant &&
      this._queueEntityId === groupLeaderId &&
      this._queueData?.current_item?.media_item?.favorite === true;
    const canFavoriteCurrent = Boolean(
      favoriteButtonId &&
        !isUnavailable &&
        !isOff &&
        (isActive || hasLoadedMedia) &&
        !isLoadingTrack
    );
    const isCurrentFavorited = Boolean(
      canFavoriteCurrent && (queueCurrentFavorited || isTrackLocallyFavorited(trackFavKey))
    );

    return {
      language,
      entityId,
      deviceId,
      areaName,
      platform,
      isMusicAssistant,
      isTv,
      displayName,
      icon,
      rawState,
      stateLabel,
      isUnavailable,
      isOff,
      isIdle,
      isActive,
      isPlaying,
      isPaused,
      isBuffering,
      hasLoadedMedia,
      pictureUrl,
      mediaTitle,
      mediaArtist,
      heroTitle,
      heroSubtitle,
      mediaDuration,
      mediaPosition,
      mediaPositionUpdatedAt,
      currentPosition,
      shuffle: attributes.shuffle === true,
      repeat: String(attributes.repeat || "off").toLowerCase(),
      supportsTurnOn,
      supportsTurnOff,
      supportsPlay,
      supportsPause,
      supportsStop,
      supportsSeek,
      supportsPrevious,
      supportsNext,
      supportsShuffle,
      supportsRepeat,
      canControlPlayback,
      showSecondaryTransport,
      showTransportControls,
      isLoadingTrack,
      pendingPlaybackTitle: isPendingPlayback ? this._pendingPlayback?.title || "" : "",
      pendingPlaybackImage: isPendingPlayback ? this._pendingPlayback?.image || "" : "",
      pendingPlaybackUri: isPendingPlayback ? this._pendingPlayback?.uri || "" : "",
      favoriteButtonId: canFavoriteCurrent ? favoriteButtonId : null,
      trackFavKey,
      isCurrentFavorited,
      supportsSelectSource: supportsSelectSource && sourceList.length > 0,
      currentSource: rawCurrentSource,
      currentSourceLabel,
      sourceList,
      supportsSelectSoundMode: supportsSelectSoundMode && soundModeList.length > 0,
      currentSoundMode,
      soundModeList,
      volumeEntityId,
      volumeTargetLabel,
      supportsVolumeSet,
      supportsVolumeStep,
      supportsVolumeMute,
      hasNumericVolume,
      showVolumeSlider,
      showVolumeSteps,
      volumePercent,
      isMuted,
      canGroup,
      hasSidePanel,
      groupLeaderId,
      groupMembers,
      groupPeers,
    };
  }

  _computeSignature(snap) {
    const peersSig = snap.canGroup
      ? snap.groupPeers
          .map((peer) => `${peer.entityId}:${peer.volumePercent}:${peer.isMuted ? 1 : 0}`)
          .join(",")
      : "";
    const pendingSig = Array.from(this._pendingGroupPeers.keys()).sort().join(",");
    return [
      snap.language,
      snap.entityId,
      snap.areaName,
      snap.displayName,
      snap.icon,
      snap.rawState,
      snap.pictureUrl,
      snap.heroTitle,
      snap.heroSubtitle,
      snap.mediaDuration,
      Math.floor(snap.mediaPosition),
      snap.shuffle ? 1 : 0,
      snap.repeat,
      snap.currentSource,
      snap.sourceList.join(","),
      snap.currentSoundMode,
      snap.soundModeList.join(","),
      snap.volumeEntityId,
      snap.volumePercent,
      snap.isMuted ? 1 : 0,
      snap.showSecondaryTransport ? 1 : 0,
      snap.showTransportControls ? 1 : 0,
      snap.isLoadingTrack ? 1 : 0,
      snap.pendingPlaybackUri,
      snap.pendingPlaybackTitle,
      snap.favoriteButtonId || "",
      snap.isCurrentFavorited ? 1 : 0,
      snap.groupMembers.join(","),
      peersSig,
      pendingSig,
      this._activeSideTab,
    ].join("|");
  }

  _buildSidePanelInnerHtml(snap) {
    const language = snap.language;
    const showBothTabs = snap.canGroup && snap.isMusicAssistant;
    const effectiveTab = showBothTabs
      ? this._activeSideTab
      : snap.canGroup
        ? "group"
        : "queue";

    const groupMemberSet = new Set(
      snap.groupMembers.length > 0 ? snap.groupMembers : [snap.groupLeaderId]
    );

    const tabsHtml = showBothTabs
      ? `
        <div class="mp-side-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected="${effectiveTab === "group" ? "true" : "false"}"
            class="mp-side-tab ${effectiveTab === "group" ? "is-active" : ""}"
            data-side-tab="group"
          >
            <ha-icon icon="mdi:speaker-multiple"></ha-icon>
            <span>${escapeHtml(translate("group.tab", language))} (${groupMemberSet.size}/${snap.groupPeers.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="${effectiveTab === "queue" ? "true" : "false"}"
            class="mp-side-tab ${effectiveTab === "queue" ? "is-active" : ""}"
            data-side-tab="queue"
          >
            <ha-icon icon="mdi:playlist-play"></ha-icon>
            <span>${escapeHtml(translate("queue.tab", language))}</span>
          </button>
        </div>
      `
      : "";

    if (effectiveTab === "group" && snap.canGroup) {
      const peerRowsHtml = snap.groupPeers
        .map((peer) => {
          const isLeader = peer.entityId === snap.groupLeaderId;
          const isMember = isLeader || groupMemberSet.has(peer.entityId);
          const isPending = this._pendingGroupPeers.has(peer.entityId);
          const canTransferHere =
            snap.isMusicAssistant && (snap.isActive || snap.hasLoadedMedia) && !isMember && !isLeader && !isPending;
          return `
            <div class="mp-peer-row ${isMember ? "is-member" : ""}">
              <div class="mp-peer-top">
                <button
                  type="button"
                  class="mp-peer-toggle"
                  data-peer-id="${escapeHtml(peer.entityId)}"
                  data-peer-name="${escapeHtml(peer.friendlyName)}"
                  data-member="${isMember ? "1" : "0"}"
                  ${isLeader || isPending ? "disabled" : ""}
                >
                  <span class="mp-peer-check ${isMember && !isPending ? "checked" : ""}">
                    ${
                      isPending
                        ? `<span class="mp-spin-sm"></span>`
                        : `<ha-icon icon="${isMember ? "mdi:check" : "mdi:plus"}"></ha-icon>`
                    }
                  </span>
                  <span class="mp-peer-name">${escapeHtml(peer.friendlyName)}</span>
                  ${isLeader ? `<span class="mp-leader-tag">${escapeHtml(translate("group.main", language))}</span>` : ""}
                </button>
                ${
                  canTransferHere
                    ? `
                      <button
                        type="button"
                        class="mp-transfer-btn"
                        data-transfer-id="${escapeHtml(peer.entityId)}"
                        data-transfer-name="${escapeHtml(peer.friendlyName)}"
                      >
                        <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                        <span>${escapeHtml(translate("group.move_here", language))}</span>
                      </button>
                    `
                    : ""
                }
              </div>
              ${
                isMember && peer.supportsVolume
                  ? `
                    <div class="mp-peer-vol">
                      <div
                        class="mj-slider-track is-compact mp-peer-vol-slider"
                        role="slider"
                        tabindex="0"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="${peer.volumePercent}"
                        aria-label="${escapeHtml(peer.friendlyName)}"
                        data-peer-vol-id="${escapeHtml(peer.entityId)}"
                        data-value="${peer.volumePercent}"
                        style="--slider-pct:${peer.volumePercent}%;--slider-ratio:${(peer.volumePercent / 100).toFixed(4)};"
                      >
                        <div class="mj-slider-rail">
                          <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                        </div>
                      </div>
                      <span class="mp-vol-pct">${peer.volumePercent}%</span>
                    </div>
                  `
                  : ""
              }
            </div>
          `;
        })
        .join("");

      return `
        ${tabsHtml}
        ${
          !showBothTabs
            ? `
              <div class="mp-section-header">
                <span class="mp-section-title">
                  <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                  <span>${escapeHtml(translate("group.title", language))}</span>
                </span>
                <span>${groupMemberSet.size}/${snap.groupPeers.length}</span>
              </div>
            `
            : ""
        }
        <div class="mp-side-scroll">
          <div class="mp-group-list">${peerRowsHtml}</div>
        </div>
      `;
    }

    // Queue panel for Music Assistant speakers
    let queueBodyHtml = "";
    const queueData = this._queueData;
    const isQueueAligned = Boolean(queueData) && doesQueueMatchSnapshot(queueData, snap);
    const currentItem = isQueueAligned ? queueData?.current_item || null : null;
    const nextItem = isQueueAligned ? queueData?.next_item || null : null;
    const totalItems = isQueueAligned ? Number(queueData?.items || 0) : 0;

    if (this._queueLoading) {
      queueBodyHtml = `<div class="mp-queue-status">${escapeHtml(translate("queue.loading", language))}</div>`;
    } else if (this._queueError) {
      queueBodyHtml = `<div class="mp-queue-status">${escapeHtml(this._queueError)}</div>`;
    } else {
      let upcomingItems = [];
      if (isQueueAligned && Array.isArray(queueData?.queue_items) && queueData.queue_items.length > 0) {
        const currentItemId = currentItem?.queue_item_id || "";
        const currentIdx = Number(queueData.current_index ?? -1);
        const queueOffset = Number(queueData.queue_offset ?? 0);
        const matchedPos = currentItemId
          ? queueData.queue_items.findIndex((item) => item && item.queue_item_id === currentItemId)
          : -1;
        upcomingItems = queueData.queue_items.filter((item, index) => {
          if (!item) {
            return false;
          }
          if (currentItemId && item.queue_item_id === currentItemId) {
            return false;
          }
          if (matchedPos >= 0) {
            return index > matchedPos;
          }
          if (currentIdx >= 0) {
            return queueOffset + index > currentIdx;
          }
          return true;
        });
        if (upcomingItems.length === 0 && nextItem) {
          upcomingItems = [nextItem];
        }
      } else if (nextItem) {
        upcomingItems = [nextItem];
      }

      const clickableQueueItems = [];
      const renderQueueRow = (rawItem, isNow = false, allowClick = true) => {
        if (!rawItem) {
          return "";
        }
        const image = extractQueueItemImage(rawItem);
        const title = extractQueueItemTitle(rawItem);
        const subtitle = extractQueueItemSubtitle(rawItem);
        const duration = Number(rawItem.duration || rawItem.media_item?.duration || 0);
        const subText = [subtitle, duration > 0 ? formatDuration(duration) : ""]
          .filter(Boolean)
          .join(" · ");
        let queueIdx = -1;
        const playable = allowClick ? extractPlayableQueueItem(rawItem) : null;
        if (playable) {
          queueIdx = clickableQueueItems.length;
          clickableQueueItems.push(rawItem);
        }
        const isClickable = queueIdx >= 0;
        const isLoadingRow = Boolean(
          snap.pendingPlaybackUri && playable && playable.uri === snap.pendingPlaybackUri
        );
        return `
          <div
            class="mp-queue-row ${isNow ? "is-now" : ""} ${isClickable ? "is-clickable" : ""} ${isLoadingRow ? "is-loading" : ""}"
            ${isClickable ? `data-queue-play-idx="${queueIdx}" role="button" tabindex="0" aria-label="${escapeHtml(translate("action.play", language))}: ${escapeHtml(title)}"` : ""}
          >
            ${
              image
                ? `<img class="mp-queue-thumb" src="${escapeHtml(image)}" alt="" data-fallback="1" />`
                : `<span class="mp-queue-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>`
            }
            <div class="mp-queue-text">
              <div class="mp-queue-title">${escapeHtml(title)}</div>
              ${subText ? `<div class="mp-queue-sub">${escapeHtml(subText)}</div>` : ""}
            </div>
            ${
              isClickable
                ? `<span class="mp-queue-play-icon" aria-hidden="true">${
                    isLoadingRow ? `<span class="mp-spin-sm"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`
                  }</span>`
                : ""
            }
          </div>
        `;
      };

      if (!isQueueAligned && snap.isActive && snap.mediaTitle) {
        this._renderedQueueItems = [];
        queueBodyHtml = `<div class="mp-queue-status">${escapeHtml(translate("queue.external_source", language))}</div>`;
      } else if (!currentItem && upcomingItems.length === 0) {
        this._renderedQueueItems = [];
        queueBodyHtml = `<div class="mp-queue-status">${escapeHtml(translate("queue.empty", language))}</div>`;
      } else {
        queueBodyHtml = `
          ${
            currentItem
              ? `
                <div class="mp-queue-label">${escapeHtml(translate("queue.now_playing", language))}</div>
                <div class="mp-queue-list">${renderQueueRow(currentItem, true, !snap.isPlaying)}</div>
              `
              : ""
          }
          ${
            upcomingItems.length > 0
              ? `
                <div class="mp-queue-label">${escapeHtml(translate("queue.up_next", language))}</div>
                <div class="mp-queue-list">${upcomingItems.map((item) => renderQueueRow(item, false, true)).join("")}</div>
              `
              : ""
          }
        `;
        this._renderedQueueItems = clickableQueueItems;
      }
    }

    return `
      ${tabsHtml}
      <div class="mp-section-header">
        <span class="mp-section-title">
          <ha-icon icon="mdi:playlist-play"></ha-icon>
          <span>${
            totalItems > 0
              ? escapeHtml(translate("queue.items_count", language, { count: totalItems }))
              : escapeHtml(translate("queue.tab", language))
          }</span>
        </span>
        <button type="button" class="mp-refresh-btn" id="mp-queue-refresh-btn">
          <ha-icon icon="mdi:refresh"></ha-icon>
          <span>${escapeHtml(translate("action.refresh", language))}</span>
        </button>
      </div>
      <div class="mp-side-scroll">${queueBodyHtml}</div>
    `;
  }

  _renderBody(snap, force = false, precomputedSig = null) {
    if (!this._contentContainer) {
      return;
    }
    const nextSig = precomputedSig || this._computeSignature(snap);
    if (!force && nextSig === this._lastRenderSignature) {
      return;
    }
    const existingSideScroll = this._contentContainer.querySelector(".mp-side-scroll");
    const savedSideScrollTop = existingSideScroll ? existingSideScroll.scrollTop : 0;
    this._lastRenderSignature = nextSig;

    const language = snap.language;
    const volumeIcon = snap.isMuted
      ? "mdi:volume-off"
      : snap.volumePercent > 50
        ? "mdi:volume-high"
        : "mdi:volume-medium";
    const repeatIcon = snap.repeat === "one" ? "mdi:repeat-once" : "mdi:repeat";
    const isRepeatActive = snap.repeat === "all" || snap.repeat === "one";

    const progressPercent =
      snap.mediaDuration > 0
        ? Math.max(0, Math.min(100, (snap.currentPosition / snap.mediaDuration) * 100))
        : 0;

    const groupMemberSet = new Set(
      snap.groupMembers.length > 0 ? snap.groupMembers : [snap.groupLeaderId]
    );
    const activeGroupCount = snap.canGroup ? groupMemberSet.size : 0;

    const playPauseIcon = snap.isPlaying
      ? snap.supportsPause
        ? "mdi:pause"
        : "mdi:stop"
      : "mdi:play";
    const playPauseLabel = snap.isPlaying
      ? snap.supportsPause
        ? translate("action.pause", language)
        : translate("action.stop", language)
      : translate("action.play", language);

    const displayHeroTitle = snap.pendingPlaybackTitle || snap.heroTitle;
    const displayHeroArt = snap.pendingPlaybackImage || snap.pictureUrl;
    const displayStatusLabel = snap.pendingPlaybackTitle
      ? translate("state.loading_track", language, { title: snap.pendingPlaybackTitle })
      : snap.isLoadingTrack
        ? translate("state.buffering", language)
        : snap.stateLabel;

    const stageHtml = `
      <div class="mp-stage ${snap.isOff ? "is-off" : ""}">
        ${
          snap.isLoadingTrack
            ? `<div class="mp-loading-bar" aria-hidden="true"><div class="mp-loading-bar-inner"></div></div>`
            : ""
        }
        ${
          snap.favoriteButtonId
            ? `
              <button
                type="button"
                class="mp-icon-btn is-subtle mp-stage-fav ${snap.isCurrentFavorited ? "is-favorited" : ""}"
                id="mp-fav-btn"
                aria-label="${escapeHtml(translate(snap.isCurrentFavorited ? "action.favorited" : "action.favorite", language))}"
                title="${escapeHtml(translate(snap.isCurrentFavorited ? "action.favorited" : "action.favorite", language))}"
              >
                <ha-icon icon="${snap.isCurrentFavorited ? "mdi:heart" : "mdi:heart-outline"}"></ha-icon>
              </button>
            `
            : ""
        }
        ${
          !snap.isOff && !snap.isUnavailable && snap.supportsTurnOff
            ? `
              <button
                type="button"
                class="mp-icon-btn is-subtle mp-stage-power"
                id="mp-power-off-btn"
                aria-label="${escapeHtml(translate("action.turn_off", language))}"
                title="${escapeHtml(translate("action.turn_off", language))}"
              >
                <ha-icon icon="mdi:power"></ha-icon>
              </button>
            `
            : ""
        }
        <span id="mp-art-slot">
          ${
            !snap.isOff && displayHeroArt
              ? `<img class="mp-art" id="mp-art-img" src="${escapeHtml(displayHeroArt)}" alt="" />`
              : `<span class="mp-art-fallback"><ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon></span>`
          }
        </span>
        <div class="mp-meta">
          <div class="mp-title">${escapeHtml(displayHeroTitle)}</div>
          ${snap.heroSubtitle && !snap.pendingPlaybackTitle ? `<div class="mp-subtitle">${escapeHtml(snap.heroSubtitle)}</div>` : ""}
          <div class="mp-pills">
            <span class="mp-status-pill ${!snap.isLoadingTrack && (snap.isOff || snap.isIdle || snap.isUnavailable) ? "is-muted-state" : ""}">
              ${escapeHtml(displayStatusLabel)}
            </span>
            ${
              activeGroupCount > 1
                ? `<span class="mp-group-pill"><ha-icon icon="mdi:speaker-multiple"></ha-icon><span>${escapeHtml(translate("group.speakers_count", language, { count: activeGroupCount }))}</span></span>`
                : ""
            }
          </div>
          ${
            snap.isOff && snap.supportsTurnOn && !snap.isUnavailable
              ? `
                <button type="button" class="mp-power-cta" id="mp-power-on-btn">
                  <ha-icon icon="mdi:power"></ha-icon>
                  <span>${escapeHtml(translate("action.turn_on", language))}</span>
                </button>
              `
              : ""
          }
        </div>
      </div>
    `;

    const seekHtml =
      !snap.isOff && snap.mediaDuration > 0
        ? `
          <div class="mp-seek-wrap">
            <div
              class="mp-seek-track ${snap.supportsSeek ? "" : "is-readonly"}"
              id="mp-seek-slider"
              role="${snap.supportsSeek ? "slider" : "progressbar"}"
              ${snap.supportsSeek ? 'tabindex="0"' : ""}
              aria-valuemin="0"
              aria-valuemax="${Math.round(snap.mediaDuration)}"
              aria-valuenow="${Math.round(snap.currentPosition)}"
              aria-label="${escapeHtml(translate("action.seek", language))}"
              data-value="${Math.round(snap.currentPosition)}"
              style="--slider-pct:${progressPercent.toFixed(1)}%;"
            >
              <div class="mp-seek-rail">
                <div class="mp-seek-fill">
                  ${snap.supportsSeek ? `<div class="mp-seek-knob"></div>` : ""}
                </div>
              </div>
            </div>
            <div class="mp-seek-times">
              <span id="mp-elapsed-label">${formatDuration(snap.currentPosition)}</span>
              <span>${formatDuration(snap.mediaDuration)}</span>
            </div>
          </div>
        `
        : "";

    const transportHtml = snap.showTransportControls
      ? `
        <div class="mp-transport">
          ${
            snap.showSecondaryTransport && snap.supportsShuffle
              ? `
                <button
                  type="button"
                  class="mp-icon-btn is-subtle ${snap.shuffle ? "is-active-toggle" : ""}"
                  id="mp-shuffle-btn"
                  aria-label="${escapeHtml(translate("action.shuffle", language))}"
                >
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `
              : ""
          }
          ${
            snap.showSecondaryTransport && snap.supportsPrevious
              ? `
                <button
                  type="button"
                  class="mp-icon-btn"
                  id="mp-prev-btn"
                  aria-label="${escapeHtml(translate("action.previous", language))}"
                >
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `
              : ""
          }
          ${
            snap.canControlPlayback
              ? `
                <button
                  type="button"
                  class="mp-icon-btn is-primary"
                  id="mp-play-pause-btn"
                  aria-label="${escapeHtml(playPauseLabel)}"
                >
                  ${snap.isLoadingTrack ? `<span class="mp-spin"></span>` : `<ha-icon icon="${playPauseIcon}"></ha-icon>`}
                </button>
              `
              : ""
          }
          ${
            snap.showSecondaryTransport && snap.supportsNext
              ? `
                <button
                  type="button"
                  class="mp-icon-btn"
                  id="mp-next-btn"
                  aria-label="${escapeHtml(translate("action.next", language))}"
                >
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `
              : ""
          }
          ${
            snap.showSecondaryTransport && snap.supportsRepeat
              ? `
                <button
                  type="button"
                  class="mp-icon-btn is-subtle ${isRepeatActive ? "is-active-toggle" : ""}"
                  id="mp-repeat-btn"
                  aria-label="${escapeHtml(translate("action.repeat", language))}"
                >
                  <ha-icon icon="${repeatIcon}"></ha-icon>
                </button>
              `
              : ""
          }
        </div>
      `
      : "";

    let volumeHtml = "";
    if (snap.showVolumeSlider) {
      const volumeHeader = snap.volumeTargetLabel
        ? translate("volume.controlling", language, { name: snap.volumeTargetLabel })
        : "";
      volumeHtml = `
        <div class="mp-volume-block">
          ${volumeHeader ? `<span class="mp-volume-caption">${escapeHtml(volumeHeader)}</span>` : ""}
          <div class="mp-vol-row">
            ${
              snap.supportsVolumeMute
                ? `
                  <button
                    type="button"
                    class="mp-icon-btn is-subtle ${snap.isMuted ? "is-muted" : ""}"
                    id="mp-mute-btn"
                    aria-label="${escapeHtml(translate(snap.isMuted ? "action.unmute" : "action.mute", language))}"
                  >
                    <ha-icon icon="${volumeIcon}"></ha-icon>
                  </button>
                `
                : `<span class="mp-vol-static"><ha-icon icon="${volumeIcon}"></ha-icon></span>`
            }
            <div
              class="mj-slider-track"
              id="mp-volume-slider"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${snap.volumePercent}"
              aria-label="${escapeHtml(volumeHeader || translate("action.volume", language))}"
              data-value="${snap.volumePercent}"
              style="--slider-pct:${snap.volumePercent}%;--slider-ratio:${(snap.volumePercent / 100).toFixed(4)};"
            >
              <div class="mj-slider-rail">
                <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
              </div>
            </div>
            <span class="mp-vol-pct" id="mp-vol-pct">${snap.volumePercent}%</span>
          </div>
        </div>
      `;
    } else if (snap.showVolumeSteps) {
      volumeHtml = `
        <div class="mp-step-row">
          ${
            snap.supportsVolumeStep
              ? `<button type="button" class="mp-step-btn" id="mp-vol-down-btn" aria-label="${escapeHtml(translate("action.volume_down", language))}"><ha-icon icon="mdi:volume-minus"></ha-icon></button>`
              : ""
          }
          ${
            snap.supportsVolumeMute
              ? `<button type="button" class="mp-step-btn ${snap.isMuted ? "is-muted" : ""}" id="mp-mute-btn" aria-label="${escapeHtml(translate(snap.isMuted ? "action.unmute" : "action.mute", language))}"><ha-icon icon="${snap.isMuted ? "mdi:volume-off" : "mdi:volume-mute"}"></ha-icon></button>`
              : ""
          }
          ${
            snap.supportsVolumeStep
              ? `<button type="button" class="mp-step-btn" id="mp-vol-up-btn" aria-label="${escapeHtml(translate("action.volume_up", language))}"><ha-icon icon="mdi:volume-plus"></ha-icon></button>`
              : ""
          }
        </div>
      `;
    }

    const pickersHtml =
      !snap.isUnavailable &&
      (!snap.isOff || snap.isTv) &&
      (snap.supportsSelectSource || snap.supportsSelectSoundMode)
        ? `
          <div class="mp-pickers-row">
            ${
              snap.supportsSelectSource
                ? `
                  <button
                    type="button"
                    class="mp-picker-btn"
                    id="mp-source-btn"
                    aria-haspopup="listbox"
                    aria-expanded="false"
                  >
                    <span class="mp-picker-main">
                      <ha-icon class="mp-picker-icon" icon="mdi:import"></ha-icon>
                      <span class="mp-picker-text">
                        <span class="mp-picker-label">${escapeHtml(translate("action.source", language))}</span>
                        <span class="mp-picker-value">${escapeHtml(snap.currentSourceLabel || translate("action.select_source", language))}</span>
                      </span>
                    </span>
                    <ha-icon class="mp-picker-chevron" icon="mdi:chevron-down"></ha-icon>
                  </button>
                `
                : ""
            }
            ${
              snap.supportsSelectSoundMode
                ? `
                  <button
                    type="button"
                    class="mp-picker-btn"
                    id="mp-sound-mode-btn"
                    aria-haspopup="listbox"
                    aria-expanded="false"
                  >
                    <span class="mp-picker-main">
                      <ha-icon class="mp-picker-icon" icon="mdi:equalizer"></ha-icon>
                      <span class="mp-picker-text">
                        <span class="mp-picker-label">${escapeHtml(translate("action.sound_mode", language))}</span>
                        <span class="mp-picker-value">${escapeHtml(snap.currentSoundMode || translate("action.select_sound_mode", language))}</span>
                      </span>
                    </span>
                    <ha-icon class="mp-picker-chevron" icon="mdi:chevron-down"></ha-icon>
                  </button>
                `
                : ""
            }
          </div>
        `
        : "";

    const controlsStackHtml =
      seekHtml || transportHtml || volumeHtml || pickersHtml
        ? `<div class="mp-controls-stack">${seekHtml}${transportHtml}${volumeHtml}${pickersHtml}</div>`
        : "";

    const sideColHtml = snap.hasSidePanel
      ? `<div class="mp-side-col" id="mp-side-col">${this._buildSidePanelInnerHtml(snap)}</div>`
      : "";

    this._contentContainer.innerHTML = `
      <div class="mp-layout ${snap.hasSidePanel ? "has-side" : "is-single"}">
        <div class="mp-player-col">
          ${stageHtml}
          ${controlsStackHtml}
        </div>
        ${sideColHtml}
      </div>
    `;

    this._bindPlayerEvents(snap);
    const sideSlot = this._contentContainer.querySelector("#mp-side-col");
    if (sideSlot) {
      this._bindSidePanelEvents(sideSlot, snap);
      if (savedSideScrollTop > 0) {
        const nextSideScroll = sideSlot.querySelector(".mp-side-scroll");
        if (nextSideScroll) {
          nextSideScroll.scrollTop = savedSideScrollTop;
        }
      }
    }
    this._syncProgressTicker(snap);
  }

  _bindPlayerEvents(snap) {
    const root = this._contentContainer;
    if (!root) {
      return;
    }

    const artImg = root.querySelector("#mp-art-img");
    if (artImg && snap.pictureUrl) {
      artImg.addEventListener("error", () => {
        FAILED_ARTWORK_URLS.add(snap.pictureUrl);
        const slot = root.querySelector("#mp-art-slot");
        if (slot) {
          slot.innerHTML = `<span class="mp-art-fallback"><ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon></span>`;
        }
      });
    }

    root.querySelector("#mp-fav-btn")?.addEventListener("click", async (event) => {
      event.stopPropagation();
      if (!snap.favoriteButtonId) {
        return;
      }
      const favBtnEl = event.currentTarget;
      triggerHaptic("selection");
      favBtnEl.classList.add("is-favorited", "fav-pop");
      const iconEl = favBtnEl.querySelector("ha-icon");
      if (iconEl) {
        iconEl.setAttribute("icon", "mdi:heart");
      }
      const ok = await pressFavoriteCurrentSong(
        this._getLiveHass(),
        snap.favoriteButtonId,
        snap.trackFavKey
      );
      if (!ok && this._isOpen) {
        favBtnEl.classList.remove("is-favorited", "fav-pop");
        if (iconEl) {
          iconEl.setAttribute("icon", "mdi:heart-outline");
        }
        this._showToast(translate("toast.favorite_error", snap.language));
      }
    });

    root.querySelector("#mp-power-on-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "turn_on", { entity_id: snap.entityId });
    });

    root.querySelector("#mp-power-off-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "turn_off", { entity_id: snap.entityId });
    });

    root.querySelector("#mp-prev-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "media_previous_track", {
        entity_id: snap.entityId,
      });
    });

    root.querySelector("#mp-play-pause-btn")?.addEventListener("click", async () => {
      if (snap.isLoadingTrack) {
        return;
      }
      triggerHaptic("light");
      this._setPendingTransport(snap.isPlaying ? "paused" : "playing");
      this._renderBody(this._collectSnapshot(), true);
      const result = await smartPlayOrPauseSpeaker(this._getLiveHass(), snap.entityId, {
        isPlaying: snap.isPlaying,
        supportsPause: snap.supportsPause,
        supportsStop: snap.supportsStop,
        isMusicAssistant: snap.isMusicAssistant,
        queueData: this._queueEntityId === snap.groupLeaderId ? this._queueData : null,
      });
      if (!this._isOpen) {
        return;
      }
      if (result.action === "started_fallback") {
        if (result.title) {
          this._setPendingPlayback({
            title: result.title,
            previousTitle: snap.mediaTitle,
          });
          this._renderBody(this._collectSnapshot(), true);
        }
        window.setTimeout(() => {
          if (this._isOpen) {
            this._loadQueueForSnapshot(this._collectSnapshot(), true, true);
          }
        }, 900);
      } else if (result.action === "empty") {
        this._clearPendingState();
        this._renderBody(this._collectSnapshot(), true);
        this._showToast(translate("toast.no_recent_music", snap.language));
      } else if (result.action === "error") {
        this._clearPendingState();
        this._renderBody(this._collectSnapshot(), true);
      }
    });

    root.querySelector("#mp-next-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "media_next_track", {
        entity_id: snap.entityId,
      });
    });

    root.querySelector("#mp-shuffle-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._getLiveHass()?.callService("media_player", "shuffle_set", {
        entity_id: snap.entityId,
        shuffle: !snap.shuffle,
      });
    });

    root.querySelector("#mp-repeat-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      const nextRepeat =
        snap.repeat === "off" ? "all" : snap.repeat === "all" ? "one" : "off";
      this._getLiveHass()?.callService("media_player", "repeat_set", {
        entity_id: snap.entityId,
        repeat: nextRepeat,
      });
    });

    const seekSlider = root.querySelector("#mp-seek-slider");
    const elapsedLabel = root.querySelector("#mp-elapsed-label");
    if (seekSlider && snap.supportsSeek && snap.mediaDuration > 0) {
      bindAxisLockedSlider(seekSlider, {
        min: 0,
        max: Math.round(snap.mediaDuration),
        isSeekSlider: true,
        onDragStart: () => {
          this._isDraggingSlider = true;
        },
        onInput: (nextSec) => {
          if (elapsedLabel) {
            elapsedLabel.textContent = formatDuration(nextSec);
          }
        },
        onCommit: (nextSec) => {
          this._getLiveHass()?.callService("media_player", "media_seek", {
            entity_id: snap.entityId,
            seek_position: Number(nextSec),
          });
        },
        onDragEnd: () => {
          this._isDraggingSlider = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    }

    root.querySelector("#mp-mute-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "volume_mute", {
        entity_id: snap.volumeEntityId,
        is_volume_muted: !snap.isMuted,
      });
    });

    root.querySelector("#mp-vol-down-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "volume_down", {
        entity_id: snap.volumeEntityId,
      });
    });

    root.querySelector("#mp-vol-up-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._getLiveHass()?.callService("media_player", "volume_up", {
        entity_id: snap.volumeEntityId,
      });
    });

    const volumeSlider = root.querySelector("#mp-volume-slider");
    const volumePctLabel = root.querySelector("#mp-vol-pct");
    if (volumeSlider) {
      const sendVolume = (percentValue) => {
        const normalized = Math.max(0, Math.min(1, Number(percentValue) / 100));
        this._getLiveHass()?.callService("media_player", "volume_set", {
          entity_id: snap.volumeEntityId,
          volume_level: Number(normalized.toFixed(2)),
        });
      };

      bindAxisLockedSlider(volumeSlider, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingSlider = true;
        },
        onInput: (nextPercent) => {
          if (volumePctLabel) {
            volumePctLabel.textContent = `${nextPercent}%`;
          }
          if (this._volumeCommitTimer === null) {
            this._volumeCommitTimer = window.setTimeout(() => {
              this._volumeCommitTimer = null;
              sendVolume(Number(volumeSlider.getAttribute("data-value") ?? nextPercent));
            }, 120);
          }
        },
        onCommit: (nextPercent) => {
          if (this._volumeCommitTimer !== null) {
            window.clearTimeout(this._volumeCommitTimer);
            this._volumeCommitTimer = null;
          }
          sendVolume(nextPercent);
        },
        onDragEnd: () => {
          this._isDraggingSlider = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    }

    const sourceBtn = root.querySelector("#mp-source-btn");
    sourceBtn?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      if (this._closeActiveDropdown) {
        this._closeDropdown();
        return;
      }
      const hass = this._getLiveHass();
      const menuItems = snap.sourceList.map((sourceName) => {
        const mapped = snap.isTv
          ? resolveTvAppPresentation(hass, snap.entityId, sourceName)
          : { name: sourceName, icon: null };
        const favoriteButtonId = findFavoriteCurrentSongButton(hass, groupLeaderId, entityId);
    const trackFavKey = buildTrackFavoriteKey(mediaTitle, mediaArtist);
    const queueCurrentFavorited =
      isMusicAssistant &&
      this._queueEntityId === groupLeaderId &&
      this._queueData?.current_item?.media_item?.favorite === true;
    const canFavoriteCurrent = Boolean(
      favoriteButtonId &&
        !isUnavailable &&
        !isOff &&
        (isActive || hasLoadedMedia) &&
        !isLoadingTrack
    );
    const isCurrentFavorited = Boolean(
      canFavoriteCurrent && (queueCurrentFavorited || isTrackLocallyFavorited(trackFavKey))
    );

    return {
          value: sourceName,
          label: mapped.name || sourceName,
          icon: mapped.icon || "",
        };
      });
      this._closeActiveDropdown = openTopLayerDropdownMenu({
        hostElement: this,
        mountContainer: this._popoverHost || this._contentContainer,
        triggerElement: sourceBtn,
        items: menuItems,
        selectedValue: snap.currentSource,
        ariaLabel: translate("action.source", snap.language),
        onSelect: (selectedSource) => {
          if (!selectedSource || selectedSource === snap.currentSource) {
            return;
          }
          triggerHaptic("selection");
          this._getLiveHass()?.callService("media_player", "select_source", {
            entity_id: snap.entityId,
            source: selectedSource,
          });
        },
        onClose: () => {
          this._closeActiveDropdown = null;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    });

    const soundModeBtn = root.querySelector("#mp-sound-mode-btn");
    soundModeBtn?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      if (this._closeActiveDropdown) {
        this._closeDropdown();
        return;
      }
      const menuItems = snap.soundModeList.map((modeName) => ({
        value: modeName,
        label: modeName,
        icon: "",
      }));
      this._closeActiveDropdown = openTopLayerDropdownMenu({
        hostElement: this,
        mountContainer: this._popoverHost || this._contentContainer,
        triggerElement: soundModeBtn,
        items: menuItems,
        selectedValue: snap.currentSoundMode,
        ariaLabel: translate("action.sound_mode", snap.language),
        onSelect: (selectedMode) => {
          if (!selectedMode || selectedMode === snap.currentSoundMode) {
            return;
          }
          triggerHaptic("selection");
          this._getLiveHass()?.callService("media_player", "select_sound_mode", {
            entity_id: snap.entityId,
            sound_mode: selectedMode,
          });
        },
        onClose: () => {
          this._closeActiveDropdown = null;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    });
  }

  _bindSidePanelEvents(sideSlot, snap) {
    sideSlot.querySelectorAll("[data-side-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const nextTab = tabBtn.getAttribute("data-side-tab");
        if (!nextTab || nextTab === this._activeSideTab) {
          return;
        }
        triggerHaptic("selection");
        this._activeSideTab = nextTab;
        const latestSnap = this._collectSnapshot();
        this._refreshSidePanelOnly(latestSnap);
        if (nextTab === "queue" && latestSnap.isMusicAssistant) {
          this._loadQueueForSnapshot(latestSnap, false);
        }
      });
    });

    sideSlot.querySelector("#mp-queue-refresh-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._loadQueueForSnapshot(this._collectSnapshot(), true);
    });

    const handleQueueTrackTap = async (rawIdx) => {
      const targetItem = this._renderedQueueItems[Number(rawIdx)];
      const playable = extractPlayableQueueItem(targetItem);
      if (!targetItem || !playable) {
        return;
      }
      triggerHaptic("light");
      const latestSnap = this._collectSnapshot();
      this._setPendingPlayback({
        uri: playable.uri,
        title: playable.title || extractQueueItemTitle(targetItem),
        image: extractQueueItemImage(targetItem),
        previousTitle: latestSnap.mediaTitle,
      });
      const pendingSnap = this._collectSnapshot();
      this._renderBody(pendingSnap, true);

      const targetEntityId = latestSnap.groupLeaderId || latestSnap.entityId;
      const playResult = await playQueueTrack(this._getLiveHass(), targetEntityId, targetItem);
      if (!this._isOpen) {
        return;
      }
      if (playResult.ok) {
        window.setTimeout(() => {
          if (this._isOpen) {
            this._loadQueueForSnapshot(this._collectSnapshot(), true, true);
          }
        }, 900);
      } else {
        this._clearPendingState();
        this._renderBody(this._collectSnapshot(), true);
        this._showToast(translate("toast.play_error", latestSnap.language));
      }
    };
    sideSlot.querySelectorAll("[data-queue-play-idx]").forEach((rowEl) => {
      rowEl.addEventListener("click", () => {
        handleQueueTrackTap(rowEl.getAttribute("data-queue-play-idx"));
      });
      rowEl.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          handleQueueTrackTap(rowEl.getAttribute("data-queue-play-idx"));
        }
      });
    });

    sideSlot.querySelectorAll("img[data-fallback]").forEach((imgEl) => {
      imgEl.addEventListener("error", () => {
        const src = imgEl.getAttribute("src");
        if (src) {
          FAILED_ARTWORK_URLS.add(src);
        }
        const span = document.createElement("span");
        span.className = "mp-queue-thumb-icon";
        span.innerHTML = `<ha-icon icon="mdi:music-note"></ha-icon>`;
        imgEl.replaceWith(span);
      });
    });

    sideSlot.querySelectorAll(".mp-peer-toggle").forEach((toggleBtn) => {
      toggleBtn.addEventListener("click", async () => {
        const peerId = toggleBtn.getAttribute("data-peer-id");
        const peerName = toggleBtn.getAttribute("data-peer-name") || peerId;
        const isMember = toggleBtn.getAttribute("data-member") === "1";
        if (!peerId || peerId === snap.groupLeaderId || this._pendingGroupPeers.has(peerId)) {
          return;
        }
        triggerHaptic("selection");
        this._pendingGroupPeers.set(peerId, {
          targetInGroup: !isMember,
          startedAt: Date.now(),
        });
        this._refreshSidePanelOnly(this._collectSnapshot());
        try {
          if (isMember) {
            await this._getLiveHass()?.callService("media_player", "unjoin", {
              entity_id: peerId,
            });
          } else {
            await this._getLiveHass()?.callService("media_player", "join", {
              entity_id: snap.groupLeaderId,
              group_members: [peerId],
            });
          }
        } catch {
          this._pendingGroupPeers.delete(peerId);
          this._showToast(translate("group.update_error", snap.language, { name: peerName }));
          this._refreshSidePanelOnly(this._collectSnapshot());
        }
      });
    });

    sideSlot.querySelectorAll(".mp-transfer-btn").forEach((transferBtn) => {
      transferBtn.addEventListener("click", async () => {
        const targetId = transferBtn.getAttribute("data-transfer-id");
        const targetName = transferBtn.getAttribute("data-transfer-name") || targetId;
        if (!targetId) {
          return;
        }
        triggerHaptic("selection");
        try {
          await this._getLiveHass()?.callService("music_assistant", "transfer_queue", {
            entity_id: targetId,
            source_player: snap.groupLeaderId,
          });
          clearPlayerActivityHistory(snap.groupLeaderId);
          this._showToast(translate("group.transfer_ok", snap.language, { name: targetName }));
          this._entityId = targetId;
          this._clearPendingState();
    this._queueData = null;
          this._queueKey = "";
          this._lastRenderSignature = "";
          this._refreshIfChanged();
        } catch {
          this._showToast(translate("group.transfer_error", snap.language, { name: targetName }));
        }
      });
    });

    sideSlot.querySelectorAll(".mp-peer-vol-slider").forEach((peerSlider) => {
      const peerId = peerSlider.getAttribute("data-peer-vol-id");
      const peerPctLabel = peerSlider.parentElement?.querySelector(".mp-vol-pct");
      if (!peerId) {
        return;
      }
      const sendPeerVolume = (percentValue) => {
        const normalized = Math.max(0, Math.min(1, Number(percentValue) / 100));
        this._getLiveHass()?.callService("media_player", "volume_set", {
          entity_id: peerId,
          volume_level: Number(normalized.toFixed(2)),
        });
      };
      bindAxisLockedSlider(peerSlider, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingSlider = true;
        },
        onInput: (nextPercent) => {
          if (peerPctLabel) {
            peerPctLabel.textContent = `${nextPercent}%`;
          }
          if (!this._peerVolumeTimers.has(peerId)) {
            const timerId = window.setTimeout(() => {
              this._peerVolumeTimers.delete(peerId);
              sendPeerVolume(Number(peerSlider.getAttribute("data-value") ?? nextPercent));
            }, 120);
            this._peerVolumeTimers.set(peerId, timerId);
          }
        },
        onCommit: (nextPercent) => {
          const pendingTimer = this._peerVolumeTimers.get(peerId);
          if (pendingTimer !== undefined) {
            window.clearTimeout(pendingTimer);
            this._peerVolumeTimers.delete(peerId);
          }
          sendPeerVolume(nextPercent);
        },
        onDragEnd: () => {
          this._isDraggingSlider = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._refreshIfChanged();
          }
        },
      });
    });
  }
}

if (!customElements.get("mj-media-player-dialog")) {
  customElements.define("mj-media-player-dialog", MjMediaPlayerDialogElement);
}

let sharedDialogInstance = null;

function ensureMediaPlayerDialogInstance() {
  if (!sharedDialogInstance || !sharedDialogInstance.isConnected) {
    const existing = document.getElementById("mj-media-player-dialog-portal");
    if (existing) {
      sharedDialogInstance = existing;
    } else {
      sharedDialogInstance = document.createElement("mj-media-player-dialog");
      sharedDialogInstance.id = "mj-media-player-dialog-portal";
      document.body.appendChild(sharedDialogInstance);
    }
  }
  return sharedDialogInstance;
}

/**
 * Opens our native-styled first-party media player popup for any `media_player.*` entity.
 * Includes native header actions for Media view (Music Assistant), Device info, and native More Info.
 */
export function openMediaPlayerPopup(hostElement, hass, entityId, options = {}) {
  if (!entityId) {
    return;
  }
  const dialogController = ensureMediaPlayerDialogInstance();
  dialogController.open(hostElement, hass, entityId, options);
}
