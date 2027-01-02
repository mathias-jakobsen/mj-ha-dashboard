/**
 * MJ Music Card (v30)
 * First-party Music Assistant control center for Home Assistant (zero HACS dependencies).
 *
 * Features:
 * - Auto-discovers all Music Assistant media_player entities and config_entry_id dynamically (zero hardcoding).
 * - Smart Floor -> Area default speaker order + user-customizable speaker order in the UI (persisted in localStorage).
 * - Multi-room speaker strip preserving horizontal scroll position, with instant visual badges for grouped speakers.
 * - Hero Now Playing banner with resilient artwork fallback, live seekable timeline, optimistic loading & buffering
 *   indicators, clickable grouped-speaker pill, quick group button, subtle power button, and smooth volume slider.
 * - Global Search across all connected providers (library_only: false by default) + Podcasts filter + recent 5 searches.
 * - Visual Library browser (Playlists, Radio, Albums, Tracks, Artists, Podcasts + Favorites filter) preserving scroll.
 * - Multi-room Speakers tab with 1-tap speaker grouping (join/unjoin), per-speaker volume, Transfer queue, and Reorder mode.
 * - Queue preview tab via official music_assistant.get_queue action.
 * - Native HA light/dark theme variables, full en / da i18n, and getConfigForm().
 */

import { clearPlayerActivityHistory } from "../strategy/helpers/media_activity.js";
import { openMediaPlayerPopup } from "./shared/media_player_popup.js";
import {
  MEDIA_FEATURES,
  buildSleepTimerMenuItems,
  buildTrackFavoriteKey,
  cleanSpeakerName,
  clearSpeakerSleepTimer,
  doesQueueMatchPlayback,
  ensureFavoriteTracksSynced,
  extractPlayableQueueItem,
  extractQueueItemSubtitle as extractItemSubtitle,
  extractQueueItemTitle,
  findFavoriteCurrentSongButton,
  findRemoveFavoriteService,
  findSpeakerQueueControlSwitches,
  formatExternalQueueNotice,
  isExternalPlaybackSource,
  isQueueUnavailableForExternalPlayback,
  isSpeakerSleepTimerActive,
  isTrackLocallyFavorited,
  moveQueueItem,
  parsePlaylistTrackTitle,
  playQueueTrack,
  pressFavoriteCurrentSong,
  recordLastPlayedMusic,
  registerFavoritedTracksFromItems,
  removeQueueItem,
  setSpeakerSleepTimer,
  smartPlayOrPauseSpeaker,
  unregisterFavoritedTrack,
} from "./shared/music_playback.js";
import { getMusicCardStylesCss } from "./shared/music_card_styles.js";
import {
  getCardEnterCss,
  getFilterChipCss,
  getImageFadeCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  attachStripOverflowFade,
  bindAxisLockedSlider,
  bindFadeImages,
  escapeHtml,
  formatMediaDuration as formatDuration,
  isArtworkUrlFailed,
  markArtworkUrlFailed,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  prefersReducedMotion,
  resolveCardLanguage as resolveLanguage,
  syncSegmentedTabIndicator,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";
import {
  HANDLE_DRAG_START_DISTANCE_PX,
  MOUSE_DRAG_START_DISTANCE_PX,
  TOUCH_DRAG_HOLD_DELAY_MS,
  TOUCH_EDGE_SWIPE_GUARD_PX,
  TOUCH_HOLD_CANCEL_DISTANCE_PX,
  isTouchInViewportEdgeZone,
  resolveVerticalListDropTargetIndex,
} from "./shared/bento_editor.js";
import {
  CARD_PREFS_EVENT_NAME,
  ensureDashboardPrefsSynced,
  readEffectiveCardPref,
  writeEffectiveCardPref,
} from "./shared/dashboard_prefs_sync.js";

const {
  PAUSE: FEATURE_PAUSE,
  SEEK: FEATURE_SEEK,
  VOLUME_SET: FEATURE_VOLUME_SET,
  VOLUME_MUTE: FEATURE_VOLUME_MUTE,
  PREVIOUS_TRACK: FEATURE_PREVIOUS_TRACK,
  NEXT_TRACK: FEATURE_NEXT_TRACK,
  TURN_OFF: FEATURE_TURN_OFF,
  SELECT_SOURCE: FEATURE_SELECT_SOURCE,
  SHUFFLE_SET: FEATURE_SHUFFLE_SET,
  REPEAT_SET: FEATURE_REPEAT_SET,
  GROUPING: FEATURE_GROUPING,
} = MEDIA_FEATURES;

import {
  LIBRARY_VIEW_STORAGE_KEY,
  RECENT_SEARCHES_STORAGE_KEY,
  SELECTED_PLAYER_STORAGE_KEY,
  SPEAKER_ORDER_STORAGE_KEY,
  doesQueueMatchSpeaker,
  extractItemImage,
  normalizeSearchResponse,
  readJsonStorage,
  resolveMediaTypeIcon,
  resolveMusicAssistantPanelPath,
  translate,
  writeJsonStorage,
} from "./shared/music_card_helpers.js";
import {
  openMusicItemActionMenu,
  renderMusicLibraryTab,
  renderMusicPlaylistDetailView,
  renderMusicSearchResultsOnly,
  renderMusicSearchTab,
} from "./shared/music_card_browser_views.js";
import {
  renderMusicQueueTab,
  renderMusicSpeakersTab,
} from "./shared/music_card_speakers_queue_views.js";

class MjMusicCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._hassThrottleTimer = null;
    this._progressInterval = null;
    this._searchDebounceTimer = null;
    this._volumeCommitTimer = null;
    this._pendingClearTimer = null;
    this._pendingTransportTimer = null;
    this._isDraggingSlider = false;
    if (this._activeSpeakerDragCleanup) {
      this._activeSpeakerDragCleanup();
      this._activeSpeakerDragCleanup = null;
    }
    this._isDraggingSpeaker = false;
    this._shellMounted = false;
    this._resolvedConfigEntryId = null;
    this._configEntryPromise = null;

    this._selectedEntityId = null;
    try {
      const saved = window.localStorage.getItem(SELECTED_PLAYER_STORAGE_KEY);
      if (saved) {
        this._selectedEntityId = saved;
      }
    } catch {
      // Ignore storage access errors.
    }

    const syncedOrder = readEffectiveCardPref("music_speaker_order");
    const storedOrder = Array.isArray(syncedOrder)
      ? syncedOrder
      : readJsonStorage(SPEAKER_ORDER_STORAGE_KEY, []);
    this._customSpeakerOrder = Array.isArray(storedOrder)
      ? storedOrder.filter((id) => typeof id === "string")
      : [];
    const storedRecent = readJsonStorage(RECENT_SEARCHES_STORAGE_KEY, []);
    this._recentSearches = Array.isArray(storedRecent)
      ? storedRecent.filter((q) => typeof q === "string" && q.trim()).slice(0, 5)
      : [];

    this._activeTab = "library";
    this._lastQueueSwitchesSig = "";
    this._reorderMode = false;
    this._isDraggingSpeaker = false;
    this._activeSpeakerDragCleanup = null;
    this._pendingPlayback = null;
    this._pendingTransport = null;
    this._pendingGroupPeers = new Map();

    this._searchQuery = "";
    this._searchTypeFilter = "all";
    this._searchLibraryOnly = false;
    this._searchResults = [];
    this._searchHasRun = false;
    this._searchLoading = false;
    this._searchError = "";
    this._searchRequestSeq = 0;

    this._libraryMediaType = "playlist";
    this._libraryFavoritesOnly = false;
    const syncedSort = readEffectiveCardPref("music_library_sort");
    this._librarySortOrder = typeof syncedSort === "string" && syncedSort ? syncedSort : "default";
    this._libraryLoadingMore = false;
    this._closeItemMenu = null;
    this._closeSortMenu = null;
    this._closeSleepTimerMenu = null;
    this._closeQueueItemMenu = null;
    this._openPlaylist = null;
    this._playlistBrowseCache = new Map();
    this._playlistLoadingUri = "";
    this._playlistError = "";
    this._playlistProbeRunId = 0;
    const syncedView = readEffectiveCardPref("music_library_view");
    let savedLibraryView = syncedView === "list" || syncedView === "grid" ? syncedView : "grid";
    if (!syncedView) {
      try {
        const storedView = window.localStorage.getItem(LIBRARY_VIEW_STORAGE_KEY);
        if (storedView === "list" || storedView === "grid") {
          savedLibraryView = storedView;
        }
      } catch {
        // Ignore storage errors.
      }
    }
    this._libraryViewMode = savedLibraryView;
    this._boundCardPrefsSync = () => {
      const nextOrder = readEffectiveCardPref("music_speaker_order");
      const nextView = readEffectiveCardPref("music_library_view");
      const nextSort = readEffectiveCardPref("music_library_sort");
      let changed = false;
      if (Array.isArray(nextOrder) && JSON.stringify(nextOrder) !== JSON.stringify(this._customSpeakerOrder)) {
        this._customSpeakerOrder = nextOrder.filter((id) => typeof id === "string" && id);
        changed = true;
      }
      if ((nextView === "grid" || nextView === "list") && nextView !== this._libraryViewMode) {
        this._libraryViewMode = nextView;
        changed = true;
      }
      if (typeof nextSort === "string" && nextSort && nextSort !== this._librarySortOrder) {
        this._librarySortOrder = nextSort;
        changed = true;
      }
      if (changed && this.isConnected && this._hass) {
        this._lastRoomsSig = "";
        this._lastSpeakersSig = "";
        this._renderAll(true);
      }
    };
    this._libraryCache = new Map();
    this._unsupportedMaUsernames = new Set();
    this._libraryLoading = false;
    this._libraryError = "";
    this._libraryErrorMissingEntry = false;
    this._libraryRequestSeq = 0;
    this._libraryRetryTimer = null;
    this._libraryAutoRetries = 0;

    this._queueData = null;
    this._queueEntityId = "";
    this._queueLoading = false;
    this._queueLoadingMore = false;
    this._queueShowPrevious = false;
    this._queueError = "";
    this._lastQueueKey = "";
    this._queueSettledKey = "";
    this._queueRequestSeq = 0;
    this._queueRetryTimer = null;
    this._queueRefreshTimer = null;
    this._speakerVolumeTimers = new Set();
    this._stripOverflowCleanups = new WeakMap();
    this._activeStripCleanups = new Set();
    this._closeSourceDropdown = null;

    this._lastRoomsSig = "";
    this._lastHeroSig = "";
    this._lastTabsSig = "";
    this._lastSpeakersSig = "";
    this._activeProgressMeta = null;
    this._shouldScrollSelectedChip = false;
    this._boundExternalSelect = (selectEvent) => {
      const requestedId = selectEvent?.detail?.entityId;
      if (typeof requestedId === "string" && requestedId) {
        this._applyExternalSpeakerSelection(requestedId);
      }
    };
  }

  static getConfigForm() {
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        {
          name: "default_tab",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "library", label: translate("editor.tab_library", editorLang) },
                { value: "search", label: translate("editor.tab_search", editorLang) },
                { value: "speakers", label: translate("editor.tab_speakers", editorLang) },
                { value: "queue", label: translate("editor.tab_queue", editorLang) },
              ],
            },
          },
        },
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

  static getStubConfig() {
    return {
      default_tab: "library",
    };
  }

  setConfig(config) {
    this._config = {
      default_tab: "library",
      ...(config || {}),
    };
    if (["library", "search", "speakers", "queue"].includes(this._config.default_tab)) {
      this._activeTab = this._config.default_tab;
    }
    if (this._config.config_entry_id) {
      this._resolvedConfigEntryId = this._config.config_entry_id;
    }
    this._renderAll(true);
  }

  _applyExternalSpeakerSelection(entityId) {
    if (!entityId || typeof entityId !== "string") {
      return;
    }
    const didChange = entityId !== this._selectedEntityId;
    this._selectedEntityId = entityId;
    try {
      window.localStorage.setItem(SELECTED_PLAYER_STORAGE_KEY, entityId);
    } catch {
      // Ignore storage errors.
    }
    if (didChange) {
      this._resetQueueState();
    }
    this._shouldScrollSelectedChip = true;
    if (this.isConnected) {
      this._renderAll(true);
      this._scrollSelectedSpeakerChipIntoView();
    }
  }

  _scrollSelectedSpeakerChipIntoView() {
    if (!this._shouldScrollSelectedChip || !this.shadowRoot || !this._selectedEntityId) {
      return;
    }
    window.requestAnimationFrame(() => {
      if (!this.isConnected || !this.shadowRoot) {
        return;
      }
      const stripEl = this.shadowRoot.querySelector("#rooms-slot .rooms-strip");
      const activeChip = stripEl?.querySelector(".room-chip.selected");
      if (activeChip && stripEl) {
        const targetLeft =
          activeChip.offsetLeft - Math.max(0, (stripEl.clientWidth - activeChip.offsetWidth) / 2);
        stripEl.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        this._shouldScrollSelectedChip = false;
      }
    });
  }

  connectedCallback() {
    triggerCardMountFade(this);
    window.addEventListener("mj-music-select-speaker", this._boundExternalSelect);
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._boundCardPrefsSync);
    if (this._hass) {
      void ensureDashboardPrefsSynced(this._hass);
    }
    try {
      const storedId = window.localStorage.getItem(SELECTED_PLAYER_STORAGE_KEY);
      if (storedId && storedId !== this._selectedEntityId) {
        this._selectedEntityId = storedId;
        this._resetQueueState();
        this._shouldScrollSelectedChip = true;
      }
    } catch {
      // Ignore storage access errors.
    }
    this._renderAll(true);
    this._scrollSelectedSpeakerChipIntoView();
  }

  disconnectedCallback() {
    window.removeEventListener("mj-music-select-speaker", this._boundExternalSelect);
    window.removeEventListener(CARD_PREFS_EVENT_NAME, this._boundCardPrefsSync);
    this._closeSourceMenu();
    if (this._closeItemMenu) {
      this._closeItemMenu();
      this._closeItemMenu = null;
    }
    if (this._closeSortMenu) {
      this._closeSortMenu();
      this._closeSortMenu = null;
    }
    if (this._closeSleepTimerMenu) {
      this._closeSleepTimerMenu();
      this._closeSleepTimerMenu = null;
    }
    if (this._closeQueueItemMenu) {
      this._closeQueueItemMenu();
      this._closeQueueItemMenu = null;
    }
    this._isDraggingSlider = false;
    if (this._activeSpeakerDragCleanup) {
      this._activeSpeakerDragCleanup();
      this._activeSpeakerDragCleanup = null;
    }
    this._isDraggingSpeaker = false;
    for (const cleanupFn of this._activeStripCleanups) {
      cleanupFn();
    }
    this._activeStripCleanups.clear();
    for (const timerId of this._speakerVolumeTimers) {
      window.clearTimeout(timerId);
    }
    this._speakerVolumeTimers.clear();
    if (this._queueRefreshTimer !== null) {
      window.clearTimeout(this._queueRefreshTimer);
      this._queueRefreshTimer = null;
    }
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._progressInterval !== null) {
      window.clearInterval(this._progressInterval);
      this._progressInterval = null;
    }
    if (this._searchDebounceTimer !== null) {
      window.clearTimeout(this._searchDebounceTimer);
      this._searchDebounceTimer = null;
    }
    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }
    if (this._pendingClearTimer !== null) {
      window.clearTimeout(this._pendingClearTimer);
      this._pendingClearTimer = null;
    }
    if (this._pendingTransportTimer !== null) {
      window.clearTimeout(this._pendingTransportTimer);
      this._pendingTransportTimer = null;
    }
    if (this._libraryRetryTimer !== null) {
      window.clearTimeout(this._libraryRetryTimer);
      this._libraryRetryTimer = null;
    }
    if (this._queueRetryTimer !== null) {
      window.clearTimeout(this._queueRetryTimer);
      this._queueRetryTimer = null;
    }
  }

  set hass(hass) {
    const isFirstHass = !this._hass;
    this._hass = hass;
    if (!this.isConnected) {
      return;
    }
    if (isFirstHass) {
      this._renderAll(true);
      this._scrollSelectedSpeakerChipIntoView();
      return;
    }
    if (this._isDraggingSlider) {
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (this.isConnected && !this._isDraggingSlider) {
        this._renderAll(false);
      }
    }, 320);
  }

  _showToast(message) {
    if (!message) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message },
        bubbles: true,
        composed: true,
      })
    );
  }

  _clearPendingTransport() {
    if (this._pendingTransportTimer !== null) {
      window.clearTimeout(this._pendingTransportTimer);
      this._pendingTransportTimer = null;
    }
    this._pendingTransport = null;
  }

  _syncPendingPlaybackIndicators() {
    const slot = this.shadowRoot?.getElementById("panel-slot");
    if (!slot) {
      return;
    }
    const pendingUri = this._pendingPlayback?.uri || "";

    // Update grid tiles in-place (zero innerHTML wipe -> zero artwork flicker!).
    slot.querySelectorAll(".lib-tile[data-item-uri]").forEach((tileEl) => {
      const isLoading = Boolean(pendingUri && tileEl.getAttribute("data-item-uri") === pendingUri);
      tileEl.classList.toggle("is-loading", isLoading);
      const artBox = tileEl.querySelector(".lib-art-box");
      if (!artBox) return;
      const existingOverlay = artBox.querySelector(".lib-loading-overlay");
      if (isLoading && !existingOverlay) {
        const overlay = document.createElement("div");
        overlay.className = "lib-loading-overlay";
        overlay.innerHTML = `<span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span>`;
        artBox.appendChild(overlay);
      } else if (!isLoading && existingOverlay) {
        existingOverlay.remove();
      }
    });

    // Update list/search rows in-place.
    slot.querySelectorAll(".result-row[data-item-uri]").forEach((rowEl) => {
      const isLoading = Boolean(pendingUri && rowEl.getAttribute("data-item-uri") === pendingUri);
      rowEl.classList.toggle("is-loading", isLoading);
      const playBtn = rowEl.querySelector(".mini-action-btn.play");
      if (playBtn) {
        playBtn.innerHTML = isLoading
          ? `<span class="mj-spin-green"></span>`
          : `<ha-icon icon="mdi:play"></ha-icon>`;
      }
    });
  }

  _clearPendingPlayback() {
    if (this._pendingClearTimer !== null) {
      window.clearTimeout(this._pendingClearTimer);
      this._pendingClearTimer = null;
    }
    if (this._pendingPlayback) {
      this._pendingPlayback = null;
      this._syncPendingPlaybackIndicators();
    }
  }

  _recordRecentSearch(query) {
    const trimmed = String(query || "").trim();
    if (!trimmed) {
      return;
    }
    const nextList = [
      trimmed,
      ...this._recentSearches.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
    ].slice(0, 5);
    this._recentSearches = nextList;
    writeJsonStorage(RECENT_SEARCHES_STORAGE_KEY, nextList);
  }

  _discoverSpeakers() {
    if (!this._hass?.states) {
      return [];
    }
    const excludedEntities = new Set(this._config.excluded_entities || []);
    const excludedLabels = new Set(this._config.excluded_labels || []);
    const explicitEntities = Array.isArray(this._config.entities)
      ? this._config.entities.filter((id) => typeof id === "string")
      : null;
    const entities = this._hass.entities || {};
    const devices = this._hass.devices || {};
    const areas = this._hass.areas || {};
    const floors = this._hass.floors || {};
    let candidateIds = explicitEntities;
    if (!candidateIds) {
      const hasRegistryEntities = Object.keys(entities).length > 0;
      const cacheKey = `${(this._config.excluded_entities || []).join(",")}|${(this._config.excluded_labels || []).join(",")}`;
      if (
        hasRegistryEntities &&
        this._speakerDiscoveryCache &&
        this._speakerDiscoveryCache.cacheKey === cacheKey &&
        this._speakerDiscoveryCache.entitiesRef === this._hass.entities &&
        this._speakerDiscoveryCache.devicesRef === this._hass.devices
      ) {
        candidateIds = this._speakerDiscoveryCache.candidateIds;
      } else if (hasRegistryEntities) {
        candidateIds = [];
        for (const [entityId, entityEntry] of Object.entries(entities)) {
          if (!entityId.startsWith("media_player.") || excludedEntities.has(entityId)) {
            continue;
          }
          if (entityEntry?.platform !== "music_assistant") {
            continue;
          }
          if (
            entityEntry.hidden === true ||
            entityEntry.hidden_by != null ||
            entityEntry.disabled_by != null
          ) {
            continue;
          }
          candidateIds.push(entityId);
        }
        this._speakerDiscoveryCache = {
          cacheKey,
          entitiesRef: this._hass.entities,
          devicesRef: this._hass.devices,
          candidateIds,
        };
      } else {
        candidateIds = Object.keys(this._hass.states);
      }
    }
    const speakers = [];

    for (const entityId of candidateIds) {
      if (!entityId.startsWith("media_player.") || excludedEntities.has(entityId)) {
        continue;
      }
      const stateObject = this._hass.states[entityId];
      if (!stateObject) {
        continue;
      }
      const entityEntry = entities[entityId];
      const deviceChain = [];
      let curDevId = entityEntry?.device_id || null;
      const seenDev = new Set();
      while (curDevId && !seenDev.has(curDevId) && deviceChain.length < 6) {
        seenDev.add(curDevId);
        const dev = devices[curDevId];
        if (!dev) break;
        deviceChain.push(dev);
        curDevId = dev.parent_device_id || null;
      }
      if (!explicitEntities) {
        if (entityEntry?.platform !== "music_assistant") {
          continue;
        }
        if (
          entityEntry &&
          (entityEntry.hidden === true ||
            entityEntry.hidden_by != null ||
            entityEntry.disabled_by != null)
        ) {
          continue;
        }
        if (deviceChain.some((dev) => dev.disabled_by != null)) {
          continue;
        }
        if (excludedLabels.size > 0) {
          const labels = [
            ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
            ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
          ];
          if (labels.some((labelId) => excludedLabels.has(labelId))) {
            continue;
          }
        }
      }

      const attributes = stateObject.attributes || {};
      const supportedFeatures = Number(attributes.supported_features || 0);
      const rawPictureUrl = attributes.entity_picture_local || attributes.entity_picture || "";
      const pictureUrl =
        rawPictureUrl && !isArtworkUrlFailed(rawPictureUrl) ? rawPictureUrl : "";
      const rawVolume =
        typeof attributes.volume_level === "number" ? attributes.volume_level : null;
      const currentSource = String(attributes.source || "").trim();
      const sourceList = Array.isArray(attributes.source_list)
        ? attributes.source_list.filter((item) => typeof item === "string" && item.trim())
        : [];
      const groupMembers = Array.isArray(attributes.group_members)
        ? attributes.group_members.filter((id) => typeof id === "string")
        : [];
      const isTv = attributes.device_class === "tv";
      const areaId =
        entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || "";
      const areaEntry = areaId ? areas[areaId] : null;
      const floorEntry = areaEntry?.floor_id ? floors[areaEntry.floor_id] : null;
      const floorLevel =
        typeof floorEntry?.level === "number" ? floorEntry.level : Number.POSITIVE_INFINITY;

      speakers.push({
        entityId,
        friendlyName: cleanSpeakerName(attributes.friendly_name || entityId),
        areaName: areaEntry?.name || "",
        floorLevel,
        state: stateObject.state,
        isPlaying: stateObject.state === "playing",
        isPaused: stateObject.state === "paused",
        isBuffering: stateObject.state === "buffering",
        isActive:
          stateObject.state === "playing" ||
          stateObject.state === "paused" ||
          stateObject.state === "buffering",
        isUnavailable: stateObject.state === "unavailable",
        title: attributes.media_title || "",
        artist: attributes.media_artist || attributes.media_series_title || "",
        album: attributes.media_album_name || "",
        pictureUrl,
        icon: attributes.icon || (isTv ? "mdi:television" : "mdi:speaker"),
        volumePercent:
          rawVolume !== null ? Math.round(Math.max(0, Math.min(1, rawVolume)) * 100) : 50,
        isMuted: attributes.is_volume_muted === true,
        shuffle: attributes.shuffle === true,
        repeat: String(attributes.repeat || "off"),
        mediaDuration: Number(attributes.media_duration || 0),
        mediaPosition: Number(attributes.media_position || 0),
        mediaPositionUpdatedAt: attributes.media_position_updated_at
          ? Date.parse(attributes.media_position_updated_at)
          : 0,
        groupMembers,
        groupLeaderId: groupMembers.length > 0 ? groupMembers[0] : entityId,
        supportsPause: (supportedFeatures & FEATURE_PAUSE) !== 0,
        supportsSeek: (supportedFeatures & FEATURE_SEEK) !== 0,
        supportsVolume: (supportedFeatures & FEATURE_VOLUME_SET) !== 0,
        supportsMute: (supportedFeatures & FEATURE_VOLUME_MUTE) !== 0,
        supportsPrev: (supportedFeatures & FEATURE_PREVIOUS_TRACK) !== 0,
        supportsNext: (supportedFeatures & FEATURE_NEXT_TRACK) !== 0,
        supportsTurnOff: (supportedFeatures & FEATURE_TURN_OFF) !== 0,
        supportsSelectSource: (supportedFeatures & FEATURE_SELECT_SOURCE) !== 0,
        currentSource,
        sourceList,
        supportsShuffle: (supportedFeatures & FEATURE_SHUFFLE_SET) !== 0,
        supportsRepeat: (supportedFeatures & FEATURE_REPEAT_SET) !== 0,
        supportsGrouping: (supportedFeatures & FEATURE_GROUPING) !== 0,
        configEntryId:
          entityEntry?.config_entry_id ||
          deviceChain[0]?.primary_config_entry ||
          (Array.isArray(deviceChain[0]?.config_entries) ? deviceChain[0].config_entries[0] : null) ||
          null,
      });
    }

    const customOrderList =
      this._customSpeakerOrder.length > 0
        ? this._customSpeakerOrder
        : Array.isArray(this._config.speaker_order)
          ? this._config.speaker_order
          : [];
    const customIndexMap = new Map(customOrderList.map((id, index) => [id, index]));

    return speakers.sort((speakerA, speakerB) => {
      const idxA = customIndexMap.has(speakerA.entityId)
        ? customIndexMap.get(speakerA.entityId)
        : Number.POSITIVE_INFINITY;
      const idxB = customIndexMap.has(speakerB.entityId)
        ? customIndexMap.get(speakerB.entityId)
        : Number.POSITIVE_INFINITY;
      if (idxA !== idxB) {
        return idxA - idxB;
      }
      if (speakerA.floorLevel !== speakerB.floorLevel) {
        return speakerA.floorLevel - speakerB.floorLevel;
      }
      const areaCmp = (speakerA.areaName || "zzz").localeCompare(speakerB.areaName || "zzz");
      if (areaCmp !== 0) {
        return areaCmp;
      }
      return speakerA.friendlyName.localeCompare(speakerB.friendlyName);
    });
  }

  _pickSelectedSpeaker(speakers) {
    if (!speakers.length) {
      return null;
    }
    if (this._selectedEntityId) {
      const matched = speakers.find((speaker) => speaker.entityId === this._selectedEntityId);
      if (matched) {
        return matched;
      }
    }
    const playingLeader = speakers.find(
      (speaker) => speaker.isPlaying && speaker.groupLeaderId === speaker.entityId
    );
    const anyPlaying = speakers.find((speaker) => speaker.isPlaying);
    const anyPaused = speakers.find((speaker) => speaker.isPaused);
    const chosen = playingLeader || anyPlaying || anyPaused || speakers[0];
    this._selectedEntityId = chosen.entityId;
    return chosen;
  }

  async _resolveConfigEntryId(speakers) {
    if (this._resolvedConfigEntryId) {
      return this._resolvedConfigEntryId;
    }
    for (const speaker of speakers) {
      if (speaker.configEntryId) {
        this._resolvedConfigEntryId = speaker.configEntryId;
        return this._resolvedConfigEntryId;
      }
    }
    if (this._configEntryPromise) {
      return this._configEntryPromise;
    }
    this._configEntryPromise = (async () => {
      try {
        const entries = await this._hass?.callWS({
          type: "config_entries/get",
          domain: "music_assistant",
        });
        if (Array.isArray(entries) && entries[0]?.entry_id) {
          this._resolvedConfigEntryId = entries[0].entry_id;
          return this._resolvedConfigEntryId;
        }
      } catch {
        // Fallback to entity registry lookup.
      }
      if (speakers[0]?.entityId) {
        try {
          const entry = await this._hass?.callWS({
            type: "config/entity_registry/get",
            entity_id: speakers[0].entityId,
          });
          if (entry?.config_entry_id) {
            this._resolvedConfigEntryId = entry.config_entry_id;
            return this._resolvedConfigEntryId;
          }
        } catch {
          // Ignore registry lookup errors.
        }
      }
      return null;
    })();
    const result = await this._configEntryPromise;
    this._configEntryPromise = null;
    return result;
  }

  async _callMaServiceWithResponse(service, serviceData = {}, target = undefined) {
    const payload = {
      type: "call_service",
      domain: "music_assistant",
      service,
      service_data: serviceData,
      return_response: true,
    };
    if (target) {
      payload.target = target;
    }
    const wsResult = await this._hass.callWS(payload);
    return wsResult?.response ?? wsResult;
  }

  async _playItem(item, enqueueMode = "replace", { radioMode = false, shuffle = false, startItem = "" } = {}) {
    const speakers = this._discoverSpeakers();
    const activeSpeaker = this._pickSelectedSpeaker(speakers);
    const language = resolveLanguage(this._config, this._hass);
    if (!activeSpeaker || !item?.uri || !this._hass) {
      return;
    }
    triggerHaptic("light");

    if (enqueueMode === "replace" || enqueueMode === "play") {
      if (this._pendingClearTimer !== null) {
        window.clearTimeout(this._pendingClearTimer);
      }
      this._pendingPlayback = {
        uri: startItem || item.uri,
        title: item.name,
        image: item.image || "",
        speakerId: activeSpeaker.entityId,
        previousTitle: activeSpeaker.title || "",
        startedAt: Date.now(),
      };
      this._pendingClearTimer = window.setTimeout(() => {
        this._pendingClearTimer = null;
        this._clearPendingPlayback();
        this._renderAll(true);
      }, 10000);
      this._renderHero(activeSpeaker, speakers, language, true);
      this._syncPendingPlaybackIndicators();
    }

    const playMediaFields = this._hass?.services?.music_assistant?.play_media?.fields || {};
    const serviceData = {
      entity_id: activeSpeaker.entityId,
      media_id: item.uri,
      enqueue: enqueueMode,
    };
    if (item.mediaType && item.mediaType !== "all") {
      serviceData.media_type = item.mediaType;
    }
    if (radioMode) {
      serviceData.radio_mode = true;
    }
    if (shuffle && "shuffle" in playMediaFields) {
      serviceData.shuffle = true;
    }
    if (startItem && "start_item" in playMediaFields) {
      serviceData.start_item = startItem;
    }
    try {
      await this._hass.callService("music_assistant", "play_media", serviceData);
      if (enqueueMode === "replace" || enqueueMode === "play") {
        recordLastPlayedMusic(activeSpeaker.entityId, {
          uri: item.uri,
          mediaType: item.mediaType,
          title: item.name,
        });
      }
      if (radioMode) {
        this._showToast(
          translate("toast.radio_started", language, {
            title: item.name,
            player: activeSpeaker.friendlyName,
          })
        );
      } else if (enqueueMode === "next" || enqueueMode === "add") {
        const toastKey = enqueueMode === "next" ? "toast.queued_next" : "toast.queued_add";
        this._showToast(
          translate(toastKey, language, {
            title: item.name,
            player: activeSpeaker.friendlyName,
          })
        );
      }
      if (this._activeTab === "queue") {
        this._scheduleQueueRefresh(800);
      }
    } catch {
      if (!this.isConnected) {
        return;
      }
      if (this._pendingPlayback?.uri === item.uri) {
        this._clearPendingPlayback();
      }
      this._renderAll(true);
      this._showToast(
        translate("toast.play_error", language, { player: activeSpeaker.friendlyName })
      );
    }
  }

  _scheduleQueueRefresh(delayMs = 700) {
    if (this._queueRefreshTimer !== null) {
      window.clearTimeout(this._queueRefreshTimer);
    }
    this._queueRefreshTimer = window.setTimeout(() => {
      this._queueRefreshTimer = null;
      if (this.isConnected && this._activeTab === "queue") {
        this._loadQueue(true, false, true);
      }
    }, delayMs);
  }

  _closeSourceMenu() {
    if (typeof this._closeSourceDropdown === "function") {
      const closeFn = this._closeSourceDropdown;
      this._closeSourceDropdown = null;
      closeFn();
    }
  }

  _resolveSourceIcon(sourceName) {
    const normalized = String(sourceName || "").toLowerCase();
    if (normalized.includes("music assistant") || normalized.includes("queue")) {
      return "mdi:playlist-music";
    }
    if (/\b(tv|hdmi|e?arc|optical|spdif)\b/.test(normalized)) {
      return "mdi:television";
    }
    if (normalized.includes("airplay") || normalized.includes("cast") || normalized.includes("spotify")) {
      return "mdi:cast-audio";
    }
    if (normalized.includes("bluetooth")) {
      return "mdi:bluetooth-audio";
    }
    if (normalized.includes("line") || normalized.includes("aux")) {
      return "mdi:audio-input-stereo-minijack";
    }
    return "mdi:import";
  }

  _openSpeakerSourceMenu(triggerElement, speaker, language) {
    this._closeSourceMenu();
    if (!triggerElement || !speaker || !Array.isArray(speaker.sourceList) || speaker.sourceList.length === 0) {
      return;
    }
    const items = speaker.sourceList.map((sourceName) => ({
      value: sourceName,
      label: sourceName,
      icon: this._resolveSourceIcon(sourceName),
    }));
    this._closeSourceDropdown = openTopLayerDropdownMenu({
      hostElement: this,
      triggerElement,
      items,
      selectedValue: speaker.currentSource,
      ariaLabel: translate("player.select_source", language),
      onSelect: (selectedSource) => {
        if (!selectedSource || selectedSource === speaker.currentSource) {
          return;
        }
        triggerHaptic("selection");
        void safeCallService(this._hass, "media_player", "select_source", {
          entity_id: speaker.entityId,
          source: selectedSource,
        });
        this._scheduleQueueRefresh(800);
      },
      onClose: () => {
        this._closeSourceDropdown = null;
      },
    });
  }

  async _runSearch(explicitQuery = null) {
    const query = (explicitQuery !== null ? explicitQuery : this._searchQuery).trim();
    this._searchQuery = query;
    const language = resolveLanguage(this._config, this._hass);
    if (!query) {
      this._searchResults = [];
      this._searchHasRun = false;
      this._searchLoading = false;
      this._searchError = "";
      this._renderSearchResultsOnly();
      return;
    }

    const requestSeq = ++this._searchRequestSeq;
    this._searchLoading = true;
    this._searchError = "";
    this._renderSearchResultsOnly();

    const speakers = this._discoverSpeakers();
    const configEntryId = await this._resolveConfigEntryId(speakers);
    if (requestSeq !== this._searchRequestSeq) {
      return;
    }
    if (!configEntryId) {
      this._searchLoading = false;
      this._searchError = translate("search.error", language);
      this._renderSearchResultsOnly();
      return;
    }

    const serviceData = {
      config_entry_id: configEntryId,
      name: query,
      limit: 12,
      library_only: this._searchLibraryOnly,
    };
    if (this._searchTypeFilter !== "all") {
      serviceData.media_type = [this._searchTypeFilter];
    }
    const scopedUsername = this._resolveMaUsername("search");
    if (scopedUsername) {
      serviceData.username = scopedUsername;
    }

    try {
      let response;
      try {
        response = await this._callMaServiceWithResponse("search", serviceData);
      } catch (firstError) {
        if (serviceData.username) {
          this._unsupportedMaUsernames.add(serviceData.username);
          const fallbackData = { ...serviceData };
          delete fallbackData.username;
          response = await this._callMaServiceWithResponse("search", fallbackData);
        } else {
          throw firstError;
        }
      }
      if (requestSeq !== this._searchRequestSeq) {
        return;
      }
      registerFavoritedTracksFromItems(response?.tracks || response?.items || []);
      this._searchResults = normalizeSearchResponse(response);
      this._searchHasRun = true;
      this._searchLoading = false;
      this._searchError = "";
      this._recordRecentSearch(query);
    } catch {
      if (requestSeq !== this._searchRequestSeq) {
        return;
      }
      this._searchLoading = false;
      this._searchError = translate("search.error", language);
    }
    this._renderSearchResultsOnly();
  }

  _resolveMaUsername(serviceName = "get_library") {
    const serviceFields = this._hass?.services?.music_assistant?.[serviceName]?.fields || {};
    if (!("username" in serviceFields)) {
      return "";
    }
    const explicitUsername = String(this._config?.username || "").trim();
    if (explicitUsername) {
      return this._unsupportedMaUsernames.has(explicitUsername) ? "" : explicitUsername;
    }
    // Home Assistant's frontend only exposes the display name (`hass.user.name`), not the
    // Music Assistant login username, so only forward it when the user explicitly opts in.
    if (this._config?.scope_to_user !== true) {
      return "";
    }
    const haUserName = String(this._hass?.user?.name || "").trim();
    if (!haUserName || this._unsupportedMaUsernames.has(haUserName)) {
      return "";
    }
    return haUserName;
  }

  _getLibraryCacheKey() {
    const userScope = this._resolveMaUsername("get_library") || "*";
    return `${userScope}|${this._libraryMediaType}:${this._libraryFavoritesOnly ? 1 : 0}:${this._librarySortOrder || "default"}`;
  }

  _supportsLibraryField(fieldName) {
    const fields = this._hass?.services?.music_assistant?.get_library?.fields;
    return Boolean(fields && fieldName in fields);
  }

  _supportsRadioMode() {
    const fields = this._hass?.services?.music_assistant?.play_media?.fields;
    return !fields || "radio_mode" in fields;
  }

  async _loadLibrary(force = false, { loadMore = false } = {}) {
    if (!this._hass) {
      return;
    }
    const cacheKey = this._getLibraryCacheKey();
    const existingEntry = this._libraryCache.get(cacheKey);
    if (!force && !loadMore && existingEntry) {
      this._libraryLoading = false;
      this._libraryLoadingMore = false;
      this._libraryError = "";
      this._libraryErrorMissingEntry = false;
      this._renderActivePanel();
      return;
    }

    if (this._libraryRetryTimer !== null) {
      window.clearTimeout(this._libraryRetryTimer);
      this._libraryRetryTimer = null;
    }
    if (force) {
      this._libraryAutoRetries = 0;
    }

    const requestSeq = ++this._libraryRequestSeq;
    const language = resolveLanguage(this._config, this._hass);
    const pageLimit = 24;
    const offset = loadMore && existingEntry ? existingEntry.items.length : 0;
    if (loadMore) {
      this._libraryLoadingMore = true;
    } else {
      this._libraryLoading = true;
      this._libraryLoadingMore = false;
    }
    this._libraryError = "";
    this._libraryErrorMissingEntry = false;
    this._renderActivePanel();

    const speakers = this._discoverSpeakers();
    const configEntryId = await this._resolveConfigEntryId(speakers);
    if (requestSeq !== this._libraryRequestSeq) {
      return;
    }
    if (!configEntryId) {
      if (!loadMore && this._libraryAutoRetries < 2) {
        this._libraryAutoRetries += 1;
        this._libraryRetryTimer = window.setTimeout(() => {
          this._libraryRetryTimer = null;
          if (this.isConnected && this._activeTab === "library") {
            this._loadLibrary(false);
          }
        }, 900);
        return;
      }
      this._libraryLoading = false;
      this._libraryLoadingMore = false;
      this._libraryError = translate("library.error", language);
      this._libraryErrorMissingEntry = true;
      this._renderActivePanel();
      return;
    }

    const serviceFields = this._hass?.services?.music_assistant?.get_library?.fields || {};
    const serviceData = {
      config_entry_id: configEntryId,
      media_type: this._libraryMediaType,
      limit: pageLimit,
    };
    if (offset > 0 && "offset" in serviceFields) {
      serviceData.offset = offset;
    }
    if (this._librarySortOrder && this._librarySortOrder !== "default" && "order_by" in serviceFields) {
      serviceData.order_by = this._librarySortOrder;
    }
    const scopedUsername = this._resolveMaUsername("get_library");
    if (scopedUsername) {
      serviceData.username = scopedUsername;
    }
    if (this._libraryFavoritesOnly) {
      if ("favorite" in serviceFields) {
        serviceData.favorite = true;
      } else if ("favorites_only" in serviceFields) {
        serviceData.favorites_only = true;
      } else {
        serviceData.favorite = true;
      }
    }

    try {
      let response;
      try {
        response = await this._callMaServiceWithResponse("get_library", serviceData);
      } catch (firstError) {
        if (serviceData.username) {
          this._unsupportedMaUsernames.add(serviceData.username);
          const fallbackData = { ...serviceData };
          delete fallbackData.username;
          response = await this._callMaServiceWithResponse("get_library", fallbackData);
        } else if (serviceData.order_by) {
          const fallbackData = { ...serviceData };
          delete fallbackData.order_by;
          response = await this._callMaServiceWithResponse("get_library", fallbackData);
        } else {
          throw firstError;
        }
      }
      if (requestSeq !== this._libraryRequestSeq) {
        return;
      }
      const rawItems = Array.isArray(response?.items) ? response.items : [];
      registerFavoritedTracksFromItems(rawItems);
      const pageItems = rawItems
        .map((rawItem) => ({
          uri: rawItem?.uri || rawItem?.item_id || "",
          name: rawItem?.name || rawItem?.uri || "",
          subtitle: extractItemSubtitle(rawItem),
          mediaType: String(rawItem?.media_type || this._libraryMediaType).toLowerCase(),
          image: extractItemImage(rawItem),
          favorite: rawItem?.favorite === true,
        }))
        .filter((item) => item.uri);
      const effectiveCacheKey = this._getLibraryCacheKey();
      const mergedItems = loadMore && existingEntry
        ? [
            ...existingEntry.items,
            ...pageItems.filter(
              (nextItem) => !existingEntry.items.some((prevItem) => prevItem.uri === nextItem.uri)
            ),
          ]
        : pageItems;
      const canPaginate =
        ("offset" in serviceFields || "pagination" in serviceFields) && rawItems.length >= pageLimit;
      this._libraryCache.set(effectiveCacheKey, {
        items: mergedItems,
        hasMore: canPaginate,
      });
      this._libraryLoading = false;
      this._libraryLoadingMore = false;
      this._libraryError = "";
      this._libraryErrorMissingEntry = false;
      this._libraryAutoRetries = 0;
      if (this._libraryMediaType === "playlist" && mergedItems.length > 0) {
        void this._probeEmptyPlaylists(mergedItems, force);
      }
    } catch (error) {
      if (requestSeq !== this._libraryRequestSeq) {
        return;
      }
      console.warn("[mj-music-card] get_library failed:", error);
      const errorCode = String(error?.code || "");
      const errorMessage = String(error?.message || "");
      const isValidationError =
        errorCode === "invalid_format" ||
        errorCode === "service_validation_error" ||
        errorMessage.includes("extra keys");
      if (!loadMore && !isValidationError && this._libraryAutoRetries < 1) {
        this._libraryAutoRetries += 1;
        this._libraryRetryTimer = window.setTimeout(() => {
          this._libraryRetryTimer = null;
          if (this.isConnected && this._activeTab === "library") {
            this._loadLibrary(false);
          }
        }, 900);
        return;
      }
      this._libraryLoading = false;
      this._libraryLoadingMore = false;
      if (!loadMore) {
        this._libraryError = translate("library.error", language);
        this._libraryErrorMissingEntry = false;
      }
    }
    if (this.isConnected && this._activeTab === "library") {
      this._renderActivePanel();
    }
  }

  _resolveBrowseSpeakerEntityId() {
    const speakers = this._discoverSpeakers();
    const selected = this._pickSelectedSpeaker(speakers);
    if (selected && !selected.isUnavailable) {
      return selected.entityId;
    }
    const online = speakers.find((s) => !s.isUnavailable);
    return online?.entityId || selected?.entityId || "";
  }

  async _browsePlaylistTracks(playlistUri, { force = false } = {}) {
    if (!playlistUri || !this._hass?.callWS) {
      return null;
    }
    const existing = this._playlistBrowseCache.get(playlistUri);
    if (!force && existing && Date.now() - existing.loadedAt < 180_000) {
      return existing;
    }
    if (!this._playlistBrowseInFlight) {
      this._playlistBrowseInFlight = new Map();
    }
    if (!force && this._playlistBrowseInFlight.has(playlistUri)) {
      return this._playlistBrowseInFlight.get(playlistUri);
    }
    const speakerId = this._resolveBrowseSpeakerEntityId();
    if (!speakerId) {
      return null;
    }
    const browsePromise = (async () => {
      try {
        const result = await this._hass.callWS({
          type: "media_player/browse_media",
          entity_id: speakerId,
          media_content_type: "playlist",
          media_content_id: playlistUri,
        });
        const children = Array.isArray(result?.children) ? result.children : [];
        const tracks = children
          .map((child) => {
            const uri = String(child?.media_content_id || "").trim();
            const { title, artist } = parsePlaylistTrackTitle(child?.title || uri);
            const rawThumb = String(child?.thumbnail || "").trim();
            const image = rawThumb && !isArtworkUrlFailed(rawThumb) ? rawThumb : "";
            return {
              uri,
              name: title || uri,
              artist,
              subtitle: artist,
              mediaType: "track",
              image,
              favorite: isTrackLocallyFavorited(buildTrackFavoriteKey(title, artist), uri),
            };
          })
          .filter((track) => Boolean(track.uri));
        const entry = {
          tracks,
          trackCount: tracks.length,
          isEmpty: tracks.length === 0,
          loadedAt: Date.now(),
        };
        this._playlistBrowseCache.set(playlistUri, entry);
        return entry;
      } catch {
        return null;
      } finally {
        if (this._playlistBrowseInFlight?.get(playlistUri) === browsePromise) {
          this._playlistBrowseInFlight.delete(playlistUri);
        }
      }
    })();
    this._playlistBrowseInFlight.set(playlistUri, browsePromise);
    return browsePromise;
  }

  async _probeEmptyPlaylists(playlists, force = false) {
    if (!Array.isArray(playlists) || playlists.length === 0 || !this._hass?.callWS) {
      return;
    }
    const runId = ++this._playlistProbeRunId;
    const toProbe = playlists.filter((item) => {
      if (!item?.uri) return false;
      if (force) return true;
      const cached = this._playlistBrowseCache.get(item.uri);
      return !cached || Date.now() - cached.loadedAt >= 180_000;
    });
    if (toProbe.length === 0) {
      return;
    }

    const concurrency = 5;
    let cursor = 0;
    let anyChanged = false;
    const worker = async () => {
      while (cursor < toProbe.length && runId === this._playlistProbeRunId && this.isConnected) {
        const currentItem = toProbe[cursor++];
        const prev = this._playlistBrowseCache.get(currentItem.uri);
        const next = await this._browsePlaylistTracks(currentItem.uri, { force });
        if (next && (!prev || prev.trackCount !== next.trackCount || prev.isEmpty !== next.isEmpty)) {
          anyChanged = true;
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, toProbe.length) }, () => worker()));
    if (
      anyChanged &&
      runId === this._playlistProbeRunId &&
      this.isConnected &&
      this._activeTab === "library" &&
      this._libraryMediaType === "playlist" &&
      !this._openPlaylist
    ) {
      this._renderActivePanel();
    }
  }

  async _openPlaylistDetail(playlistItem, { force = false } = {}) {
    if (!playlistItem?.uri) {
      return;
    }
    triggerHaptic("selection");
    if (this._activeTab !== "library") {
      this._activeTab = "library";
      this._libraryMediaType = "playlist";
      this._renderTabs(resolveLanguage(this._config, this._hass), true);
    } else if (this._libraryMediaType !== "playlist") {
      this._libraryMediaType = "playlist";
    }
    this._openPlaylist = playlistItem;
    this._playlistError = "";
    const cached = !force ? this._playlistBrowseCache.get(playlistItem.uri) : null;
    if (cached && Date.now() - cached.loadedAt < 180_000) {
      this._playlistLoadingUri = "";
      this._renderActivePanel();
      return;
    }
    this._playlistLoadingUri = playlistItem.uri;
    this._renderActivePanel();
    const fetched = await this._browsePlaylistTracks(playlistItem.uri, { force });
    if (this._openPlaylist?.uri !== playlistItem.uri || !this.isConnected) {
      return;
    }
    this._playlistLoadingUri = "";
    if (!fetched) {
      this._playlistError = translate("playlist.error", resolveLanguage(this._config, this._hass));
    }
    this._renderActivePanel();
  }

  _resetQueueState() {
    if (this._queueRetryTimer !== null) {
      window.clearTimeout(this._queueRetryTimer);
      this._queueRetryTimer = null;
    }
    this._queueRequestSeq += 1;
    this._lastQueueKey = "";
    this._queueSettledKey = "";
    this._queueData = null;
    this._queueEntityId = "";
    this._queueLoading = false;
    this._queueLoadingMore = false;
    this._queueShowPrevious = false;
    this._queueError = "";
  }

  async _loadQueue(force = false, isRetry = false, silent = false) {
    const speakers = this._discoverSpeakers();
    const activeSpeaker = this._pickSelectedSpeaker(speakers);
    if (!activeSpeaker || !this._hass) {
      return;
    }
    const queueEntityId = activeSpeaker.groupLeaderId || activeSpeaker.entityId;
    const queueKey = [
      queueEntityId,
      activeSpeaker.state,
      activeSpeaker.currentSource,
      activeSpeaker.title,
      activeSpeaker.artist,
      activeSpeaker.shuffle ? 1 : 0,
      activeSpeaker.repeat,
      activeSpeaker.mediaDuration,
    ].join("|");
    if (
      !force &&
      (queueKey === this._queueSettledKey ||
        (this._queueLoading && queueKey === this._lastQueueKey))
    ) {
      return;
    }
    if (this._queueRetryTimer !== null) {
      window.clearTimeout(this._queueRetryTimer);
      this._queueRetryTimer = null;
    }
    if (!force && isExternalPlaybackSource(activeSpeaker)) {
      this._queueRequestSeq += 1;
      this._lastQueueKey = queueKey;
      this._queueSettledKey = queueKey;
      if (this._queueEntityId !== queueEntityId) {
        this._queueShowPrevious = false;
      }
      this._queueEntityId = queueEntityId;
      this._queueData = null;
      this._queueLoading = false;
      this._queueLoadingMore = false;
      this._queueError = "";
      if (this.isConnected && this._activeTab === "queue") {
        this._renderActivePanel();
      }
      return;
    }
    this._lastQueueKey = queueKey;
    const requestSeq = ++this._queueRequestSeq;
    const language = resolveLanguage(this._config, this._hass);
    const shouldShowLoadingState =
      !silent && (!this._queueData || this._queueEntityId !== queueEntityId || (force && !isRetry));
    if (shouldShowLoadingState) {
      this._queueLoading = true;
      this._queueError = "";
      this._renderActivePanel();
    }

    try {
      const response = await this._callMaServiceWithResponse(
        "get_queue",
        {},
        { entity_id: queueEntityId }
      );
      if (requestSeq !== this._queueRequestSeq) {
        return;
      }
      let queueData = response?.[queueEntityId] || response || null;
      const isAligned = doesQueueMatchSpeaker(queueData, activeSpeaker);

      if (queueData && isAligned) {
        registerFavoritedTracksFromItems([
          queueData.current_item,
          queueData.next_item,
          ...(Array.isArray(queueData.queue_items) ? queueData.queue_items : []),
        ]);
        const playableCurrent = extractPlayableQueueItem(queueData.current_item);
        if (playableCurrent) {
          recordLastPlayedMusic(queueEntityId, playableCurrent);
        }
        const getQueueFields = this._hass?.services?.music_assistant?.get_queue?.fields || {};
        const totalCount = Number(queueData.items || 0);
        if (getQueueFields.limit && totalCount > 0) {
          const currentIndex = Math.max(0, Number(queueData.current_index || 0));
          const supportsOffset = Boolean(getQueueFields.offset);
          const pageSize = 100;
          const autoFetchCap = 200;
          const startOffset =
            supportsOffset && totalCount > autoFetchCap && currentIndex > 50
              ? Math.max(0, currentIndex - 20)
              : 0;
          const targetEndOffset = supportsOffset
            ? Math.min(totalCount, startOffset + autoFetchCap)
            : Math.min(totalCount, autoFetchCap);
          const collectedItems = [];
          let nextOffset = startOffset;

          try {
            while (nextOffset < targetEndOffset) {
              const remaining = targetEndOffset - nextOffset;
              const requestLimit = Math.min(pageSize, remaining);
              const pagedParams = { limit: requestLimit };
              if (supportsOffset) {
                pagedParams.offset = nextOffset;
              }
              const pagedResponse = await this._callMaServiceWithResponse(
                "get_queue",
                pagedParams,
                { entity_id: queueEntityId }
              );
              if (requestSeq !== this._queueRequestSeq) {
                return;
              }
              const pagedQueue = pagedResponse?.[queueEntityId] || pagedResponse || null;
              const batchItems = Array.isArray(pagedQueue?.queue_items)
                ? pagedQueue.queue_items
                : [];
              if (batchItems.length === 0) {
                break;
              }
              collectedItems.push(...batchItems);
              nextOffset += batchItems.length;
              if (!supportsOffset || batchItems.length < requestLimit) {
                break;
              }
            }
            if (collectedItems.length > 0) {
              queueData = {
                ...queueData,
                queue_items: collectedItems,
                queue_offset: startOffset,
                queue_loaded_end: startOffset + collectedItems.length,
              };
            }
          } catch {
            // Keep base queue data with current_item and next_item if paginated query is unsupported.
          }
        }
      } else if (
        queueData &&
        queueData.active !== false &&
        activeSpeaker.isActive &&
        !isRetry
      ) {
        this._queueRetryTimer = window.setTimeout(() => {
          this._queueRetryTimer = null;
          if (this.isConnected && this._activeTab === "queue") {
            this._loadQueue(true, true);
          }
        }, 900);
      }

      if (this._queueEntityId !== queueEntityId) {
        this._queueShowPrevious = false;
      }
      this._queueSettledKey = queueKey;
      this._queueData = queueData;
      this._queueEntityId = queueEntityId;
      this._queueLoading = false;
      this._queueLoadingMore = false;
      this._queueError = "";
    } catch (error) {
      if (requestSeq !== this._queueRequestSeq) {
        return;
      }
      this._queueSettledKey = queueKey;
      this._queueLoading = false;
      this._queueLoadingMore = false;
      if (this._queueEntityId !== queueEntityId) {
        this._queueData = null;
        this._queueEntityId = queueEntityId;
        this._queueShowPrevious = false;
      }
      if (isQueueUnavailableForExternalPlayback(activeSpeaker, error)) {
        this._queueData = null;
        this._queueError = "";
      } else {
        this._queueError = translate("queue.error", language);
      }
    }
    if (this.isConnected && this._activeTab === "queue") {
      this._renderActivePanel();
    }
  }

  async _loadMoreQueueItems() {
    if (this._queueLoadingMore || !this._queueData || !this._queueEntityId || !this._hass) {
      return;
    }
    const getQueueFields = this._hass?.services?.music_assistant?.get_queue?.fields || {};
    if (!getQueueFields.limit || !getQueueFields.offset) {
      return;
    }
    const totalCount = Number(this._queueData.items || 0);
    const currentOffset = Number(this._queueData.queue_offset ?? 0);
    const existingItems = Array.isArray(this._queueData.queue_items)
      ? this._queueData.queue_items
      : [];
    const nextOffset = Number(
      this._queueData.queue_loaded_end ?? currentOffset + existingItems.length
    );
    if (nextOffset >= totalCount) {
      return;
    }

    const requestSeq = this._queueRequestSeq;
    this._queueLoadingMore = true;
    this._renderActivePanel();

    try {
      const requestLimit = Math.min(100, totalCount - nextOffset);
      const pagedResponse = await this._callMaServiceWithResponse(
        "get_queue",
        { limit: requestLimit, offset: nextOffset },
        { entity_id: this._queueEntityId }
      );
      if (requestSeq !== this._queueRequestSeq) {
        return;
      }
      const pagedQueue = pagedResponse?.[this._queueEntityId] || pagedResponse || null;
      const batchItems = Array.isArray(pagedQueue?.queue_items) ? pagedQueue.queue_items : [];
      if (batchItems.length > 0) {
        const mergedItems = [...existingItems, ...batchItems];
        this._queueData = {
          ...this._queueData,
          queue_items: mergedItems,
          queue_loaded_end: nextOffset + batchItems.length,
        };
      } else {
        this._queueData = {
          ...this._queueData,
          queue_loaded_end: totalCount,
        };
      }
    } catch {
      // Keep currently loaded queue items on error.
    } finally {
      if (requestSeq === this._queueRequestSeq) {
        this._queueLoadingMore = false;
        if (this.isConnected && this._activeTab === "queue") {
          this._renderActivePanel();
        }
      }
    }
  }

  _syncProgressTicker(activeSpeaker) {
    if (activeSpeaker && activeSpeaker.isPlaying && activeSpeaker.mediaDuration > 0) {
      this._activeProgressMeta = {
        mediaDuration: activeSpeaker.mediaDuration,
        mediaPosition: activeSpeaker.mediaPosition,
        mediaPositionUpdatedAt: activeSpeaker.mediaPositionUpdatedAt,
      };
      if (this._progressInterval === null) {
        this._progressInterval = window.setInterval(() => {
          if (document.hidden || !this._activeProgressMeta || this._isDraggingSlider) {
            return;
          }
          const elapsed = this._activeProgressMeta.mediaPositionUpdatedAt
            ? Math.max(0, (Date.now() - this._activeProgressMeta.mediaPositionUpdatedAt) / 1000)
            : 0;
          const currentPos = Math.min(
            this._activeProgressMeta.mediaDuration,
            Math.max(0, this._activeProgressMeta.mediaPosition + elapsed)
          );
          const pct = Math.max(
            0,
            Math.min(100, (currentPos / this._activeProgressMeta.mediaDuration) * 100)
          );
          const slider = this.shadowRoot?.getElementById("hero-seek-slider");
          const elapsedEl = this.shadowRoot?.getElementById("hero-elapsed");
          if (slider) {
            const rounded = Math.round(currentPos);
            slider.setAttribute("data-value", String(rounded));
            slider.setAttribute("aria-valuenow", String(rounded));
            slider.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);
          }
          if (elapsedEl) {
            elapsedEl.textContent = formatDuration(currentPos);
          }
        }, 1000);
      }
      return;
    }
    this._activeProgressMeta = null;
    if (this._progressInterval !== null) {
      window.clearInterval(this._progressInterval);
      this._progressInterval = null;
    }
  }

  _bindHorizontalOverflowFade(scrollElement) {
    if (!scrollElement) {
      return;
    }
    const existingCleanup = this._stripOverflowCleanups.get(scrollElement);
    if (existingCleanup) {
      existingCleanup();
      this._activeStripCleanups.delete(existingCleanup);
    }
    const cleanupFn = attachStripOverflowFade(scrollElement);
    this._stripOverflowCleanups.set(scrollElement, cleanupFn);
    this._activeStripCleanups.add(cleanupFn);
  }

  _jumpToSpeakersTab() {
    const language = resolveLanguage(this._config, this._hass);
    if (this._activeTab !== "speakers") {
      this._activeTab = "speakers";
      this._renderTabs(language, true);
      this._renderActivePanel();
    }
  }

  _ensureShell() {
    if (this._shellMounted) {
      return;
    }
    this._shellMounted = true;
    this.shadowRoot.innerHTML = `
      <style>
        ${getMusicCardStylesCss()}
      </style>
      <ha-card class="music-shell">
        <div id="rooms-slot"></div>
        <div class="music-body">
          <div class="music-deck" id="hero-slot"></div>
          <div class="music-browser">
            <div class="music-browser-inner">
              <div id="tabs-slot"></div>
              <div id="panel-slot"></div>
            </div>
          </div>
        </div>
      </ha-card>
    `;
    const reducedMotionStyle = document.createElement("style");
    reducedMotionStyle.textContent = getReducedMotionCss();
    this.shadowRoot.appendChild(reducedMotionStyle);
  }

  _buildLibrarySkeletonHtml(viewMode = "grid", count = 8) {
    if (viewMode === "list") {
      return `
        <div class="results-list" style="margin-top:4px;" aria-busy="true">
          ${Array.from({ length: count })
            .map(
              () => `
                <div class="result-row is-skeleton">
                  <div class="result-main">
                    <span class="skeleton-thumb skeleton-box"></span>
                    <div class="item-text">
                      <div class="skeleton-line skeleton-box" style="width:72%;"></div>
                      <div class="skeleton-line short skeleton-box"></div>
                    </div>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      `;
    }
    return `
      <div class="library-grid" aria-busy="true">
        ${Array.from({ length: count })
          .map(
            () => `
              <div class="lib-tile is-skeleton">
                <div class="lib-art-box skeleton-box"></div>
                <div class="lib-caption">
                  <div class="skeleton-line skeleton-box" style="width:82%;"></div>
                  <div class="skeleton-line short skeleton-box"></div>
                </div>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  }

  _attachImgFallbacks(container) {
    if (!container) {
      return;
    }
    container.querySelectorAll("img[data-fallback-icon]").forEach((imgEl) => {
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        imgEl.classList.add("is-loaded");
      } else {
        imgEl.addEventListener(
          "load",
          () => {
            imgEl.classList.add("is-loaded");
          },
          { once: true }
        );
      }
      imgEl.addEventListener(
        "error",
        () => {
          const src = imgEl.getAttribute("src");
          if (src) {
            markArtworkUrlFailed(src);
          }
          const iconName = imgEl.getAttribute("data-fallback-icon") || "mdi:music-note";
          const fallbackClass = imgEl.getAttribute("data-fallback-class") || "item-thumb-icon";
          const span = document.createElement("span");
          span.className = fallbackClass;
          span.innerHTML = `<ha-icon icon="${escapeHtml(iconName)}"></ha-icon>`;
          imgEl.closest(".hero-art-slot")?.classList.remove("has-art");
          imgEl.replaceWith(span);
        },
        { once: true }
      );
    });
  }

  _renderAll(force = false) {
    this._ensureShell();
    const language = resolveLanguage(this._config, this._hass);
    const speakers = this._discoverSpeakers();
    const activeSpeaker = this._pickSelectedSpeaker(speakers);

    if (!activeSpeaker) {
      this._syncProgressTicker(null);
      const roomsSlot = this.shadowRoot.getElementById("rooms-slot");
      if (roomsSlot) roomsSlot.innerHTML = "";
      const heroSlot = this.shadowRoot.getElementById("hero-slot");
      if (heroSlot) {
        heroSlot.innerHTML = `<div class="status-msg">${escapeHtml(
          translate("player.no_players", language)
        )}</div>`;
      }
      const tabsSlot = this.shadowRoot.getElementById("tabs-slot");
      if (tabsSlot) tabsSlot.innerHTML = "";
      const panelSlot = this.shadowRoot.getElementById("panel-slot");
      if (panelSlot) panelSlot.innerHTML = "";
      return;
    }

    // Clear optimistic pending indicator once playback actually starts with the new track.
    if (
      this._pendingPlayback &&
      this._pendingPlayback.speakerId === activeSpeaker.entityId &&
      activeSpeaker.isPlaying &&
      activeSpeaker.title &&
      (activeSpeaker.title !== this._pendingPlayback.previousTitle ||
        Date.now() - this._pendingPlayback.startedAt > 1800)
    ) {
      this._clearPendingPlayback();
    }

    // Clear optimistic Play/Pause transport spinner once speaker reaches the requested state.
    if (
      this._pendingTransport &&
      this._pendingTransport.speakerId === activeSpeaker.entityId
    ) {
      const targetReached =
        (this._pendingTransport.targetState === "playing" && activeSpeaker.isPlaying) ||
        (this._pendingTransport.targetState === "paused" &&
          !activeSpeaker.isPlaying &&
          !activeSpeaker.isBuffering);
      if (targetReached) {
        this._clearPendingTransport();
      }
    }

    // Prune completed or expired pending speaker-group toggles.
    if (this._pendingGroupPeers.size > 0) {
      const nowMs = Date.now();
      const activeMemberSet = new Set(
        activeSpeaker.groupMembers.length > 0
          ? activeSpeaker.groupMembers
          : [activeSpeaker.entityId]
      );
      for (const [peerId, pendingMeta] of Array.from(this._pendingGroupPeers.entries())) {
        const isNowInGroup = activeMemberSet.has(peerId);
        if (isNowInGroup === pendingMeta.targetInGroup || nowMs - pendingMeta.startedAt > 8000) {
          this._pendingGroupPeers.delete(peerId);
        }
      }
    }

    this._renderRooms(speakers, activeSpeaker, force);
    this._renderHero(activeSpeaker, speakers, language, force);
    this._renderTabs(language, force);
    this._syncProgressTicker(activeSpeaker);

    void ensureFavoriteTracksSynced(this._hass, {
      configEntryId: this._resolvedConfigEntryId || activeSpeaker.configEntryId || null,
      onUpdate: () => {
        if (this.isConnected) {
          this._lastHeroSig = "";
          this._renderAll(false);
        }
      },
    });

    if (
      force ||
      this._activeTab === "speakers" ||
      this._activeTab === "queue" ||
      (this._activeTab === "library" && this._libraryError && this._libraryErrorMissingEntry)
    ) {
      if (this._activeTab === "library") {
        const cacheKey = this._getLibraryCacheKey();
        const hasResolvedEntry = Boolean(
          this._resolvedConfigEntryId || speakers.some((speaker) => speaker.configEntryId)
        );
        if (
          this._libraryError &&
          this._libraryErrorMissingEntry &&
          hasResolvedEntry &&
          !this._libraryLoading
        ) {
          this._libraryError = "";
          this._libraryErrorMissingEntry = false;
          this._libraryAutoRetries = 0;
          this._loadLibrary(false);
        } else if (!this._libraryCache.has(cacheKey) && !this._libraryLoading && !this._libraryError) {
          this._loadLibrary(false);
        } else if (force) {
          this._renderActivePanel();
        }
      } else if (this._activeTab === "queue") {
        this._loadQueue(false);
        if (force) {
          this._renderActivePanel();
        } else {
          const queueSwitches = findSpeakerQueueControlSwitches(
            this._hass,
            activeSpeaker.groupLeaderId || activeSpeaker.entityId,
            activeSpeaker.entityId
          );
          const autoplayState = queueSwitches.autoplay
            ? this._hass?.states?.[queueSwitches.autoplay]?.state === "on"
              ? "on"
              : "off"
            : "off";
          const crossfadeState = queueSwitches.crossfade
            ? this._hass?.states?.[queueSwitches.crossfade]?.state === "on"
              ? "on"
              : "off"
            : "off";
          const switchesSig = `${queueSwitches.autoplay || ""}:${autoplayState}|${queueSwitches.crossfade || ""}:${crossfadeState}`;
          if (switchesSig !== this._lastQueueSwitchesSig) {
            this._lastQueueSwitchesSig = switchesSig;
            const panelSlot = this.shadowRoot?.getElementById("panel-slot");
            panelSlot?.querySelectorAll("[data-queue-switch]").forEach((btn) => {
              const entityId = btn.getAttribute("data-queue-switch");
              if (!entityId) return;
              const isOn = this._hass?.states?.[entityId]?.state === "on";
              btn.classList.toggle("active", isOn);
              btn.setAttribute("aria-pressed", isOn ? "true" : "false");
            });
          }
        }
      } else if (this._activeTab === "speakers") {
        if (this._isDraggingSpeaker) {
          return;
        }
        const pendingSig = Array.from(this._pendingGroupPeers.keys()).sort().join(",");
        const speakersSig = `${this._reorderMode ? 1 : 0}|${pendingSig}|${speakers
          .map(
            (s) =>
              `${s.entityId}:${s.state}:${s.volumePercent}:${s.isMuted ? 1 : 0}:${s.groupMembers.join(",")}`
          )
          .join("|")}`;
        if (force || speakersSig !== this._lastSpeakersSig) {
          this._lastSpeakersSig = speakersSig;
          this._renderActivePanel();
        }
      } else if (force) {
        this._renderActivePanel();
      }
    }
  }

  _renderRooms(speakers, activeSpeaker, force) {
    // Identify active groups so grouped speakers are immediately recognizable right in the top strip.
    const leaderCountMap = new Map();
    const followerSet = new Set();
    for (const speaker of speakers) {
      if (speaker.groupMembers.length > 1) {
        const leaderId = speaker.groupMembers[0];
        leaderCountMap.set(leaderId, speaker.groupMembers.length);
        for (const memberId of speaker.groupMembers) {
          if (memberId !== leaderId) {
            followerSet.add(memberId);
          }
        }
      }
    }

    const roomsSig = speakers
      .map(
        (s) =>
          `${s.entityId}:${s.entityId === activeSpeaker.entityId ? 1 : 0}:${s.isPlaying ? 1 : 0}:${leaderCountMap.get(s.entityId) || 0}:${followerSet.has(s.entityId) ? 1 : 0}`
      )
      .join("|");
    if (!force && roomsSig === this._lastRoomsSig) {
      return;
    }
    this._lastRoomsSig = roomsSig;

    const slot = this.shadowRoot.getElementById("rooms-slot");
    const prevScrollLeft = slot.querySelector(".rooms-strip")?.scrollLeft || 0;

    slot.innerHTML = `
      <div class="rooms-strip">
        ${speakers
          .map((speaker) => {
            const isSelected = speaker.entityId === activeSpeaker.entityId;
            const groupSize = leaderCountMap.get(speaker.entityId) || 0;
            const isFollower = followerSet.has(speaker.entityId);
            const isGroupedChip = groupSize > 1 || isFollower;
            return `
              <button
                type="button"
                class="room-chip ${isSelected ? "selected" : ""} ${speaker.isPlaying ? "playing" : ""} ${isGroupedChip && !isSelected ? "grouped-member" : ""}"
                data-speaker-id="${escapeHtml(speaker.entityId)}"
              >
                <ha-ripple></ha-ripple>
                ${
                  speaker.isPlaying
                    ? `<span class="room-dot"></span>`
                    : `<ha-icon icon="${escapeHtml(speaker.icon)}"></ha-icon>`
                }
                <span>${escapeHtml(speaker.friendlyName)}</span>
                ${
                  groupSize > 1
                    ? `<span class="room-group-badge">+${groupSize - 1}</span>`
                    : isFollower
                      ? `<ha-icon class="room-link-icon" icon="mdi:link-variant"></ha-icon>`
                      : ""
                }
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    const newStrip = slot.querySelector(".rooms-strip");
    if (newStrip) {
      if (prevScrollLeft > 0) {
        newStrip.scrollLeft = prevScrollLeft;
      }
      this._bindHorizontalOverflowFade(newStrip);
    }

    slot.querySelectorAll(".room-chip").forEach((chipEl) => {
      chipEl.addEventListener("click", () => {
        const nextId = chipEl.getAttribute("data-speaker-id");
        if (!nextId || nextId === this._selectedEntityId) {
          return;
        }
        triggerHaptic("selection");
        this._selectedEntityId = nextId;
        try {
          window.localStorage.setItem(SELECTED_PLAYER_STORAGE_KEY, nextId);
        } catch {
          // Ignore storage write errors.
        }
        this._resetQueueState();
        this._renderAll(true);
      });
    });
  }

  _renderHero(speaker, speakers, language, force) {
    const isPendingHere =
      this._pendingPlayback && this._pendingPlayback.speakerId === speaker.entityId;
    const isPendingTransportHere =
      this._pendingTransport && this._pendingTransport.speakerId === speaker.entityId;
    const isLoadingTrack = Boolean(isPendingHere || isPendingTransportHere || speaker.isBuffering);

    const elapsedSeconds =
      speaker.isPlaying && speaker.mediaPositionUpdatedAt
        ? Math.max(0, (Date.now() - speaker.mediaPositionUpdatedAt) / 1000)
        : 0;
    const currentPos =
      speaker.mediaDuration > 0
        ? Math.min(speaker.mediaDuration, Math.max(0, speaker.mediaPosition + elapsedSeconds))
        : 0;
    const progressPct =
      speaker.mediaDuration > 0
        ? Math.max(0, Math.min(100, (currentPos / speaker.mediaDuration) * 100))
        : 0;

    const speakerNameById = new Map(speakers.map((s) => [s.entityId, s.friendlyName]));
    const groupedNames =
      speaker.groupMembers.length > 1
        ? speaker.groupMembers
            .map((memberId) => speakerNameById.get(memberId) || cleanSpeakerName(memberId))
            .filter(Boolean)
        : [];

    const favoriteButtonId = findFavoriteCurrentSongButton(
      this._hass,
      speaker.groupLeaderId || speaker.entityId,
      speaker.entityId
    );
    const isExternalSource = isExternalPlaybackSource(speaker);
    const hasFavoriteTrack = Boolean(
      favoriteButtonId &&
        !isExternalSource &&
        (speaker.isPlaying || speaker.isPaused || Boolean(speaker.title)) &&
        !isLoadingTrack
    );
    const trackFavKey = buildTrackFavoriteKey(speaker.title, speaker.artist);
    const isQueueAlignedHero =
      this._queueEntityId === (speaker.groupLeaderId || speaker.entityId) &&
      doesQueueMatchSpeaker(this._queueData, speaker);
    const currentQueueUri = isQueueAlignedHero
      ? String(this._queueData?.current_item?.media_item?.uri || "").trim()
      : "";
    const queueCurrentFav =
      isQueueAlignedHero && this._queueData?.current_item?.media_item?.favorite === true;
    const isCurrentFavorited = Boolean(
      hasFavoriteTrack && (queueCurrentFav || isTrackLocallyFavorited(trackFavKey, currentQueueUri))
    );
    const supportsSleepTimer = Boolean(this._hass?.services?.music_assistant?.set_sleep_timer);
    const isSleepTimerActive = isSpeakerSleepTimerActive(
      speaker.groupLeaderId || speaker.entityId
    );

    const heroSig = [
      speaker.entityId,
      speaker.state,
      speaker.title,
      speaker.artist,
      speaker.album,
      speaker.pictureUrl,
      speaker.volumePercent,
      speaker.isMuted ? 1 : 0,
      speaker.shuffle ? 1 : 0,
      speaker.repeat,
      speaker.supportsSelectSource ? speaker.currentSource : "",
      speaker.supportsSelectSource ? speaker.sourceList.join(",") : "",
      groupedNames.join("+"),
      Math.round(speaker.mediaDuration),
      isPendingHere ? this._pendingPlayback.uri : "",
      isPendingTransportHere ? this._pendingTransport.targetState : "",
      hasFavoriteTrack ? favoriteButtonId : "",
      isCurrentFavorited ? 1 : 0,
      supportsSleepTimer ? 1 : 0,
      isSleepTimerActive ? 1 : 0,
      language,
    ].join("|");

    if (!force && heroSig === this._lastHeroSig) {
      return;
    }
    this._lastHeroSig = heroSig;

    const stateLabel = isPendingHere
      ? translate("player.loading_track", language, { title: this._pendingPlayback.title })
      : isPendingTransportHere || speaker.isBuffering
        ? translate("player.buffering", language)
        : speaker.isPlaying
          ? translate("player.playing", language)
          : speaker.isPaused
            ? translate("player.paused", language)
            : speaker.state === "off"
              ? translate("player.off", language)
              : translate("player.idle", language);

    const displayTitle = isPendingHere
      ? this._pendingPlayback.title
      : speaker.title || speaker.friendlyName;
    const displayArt = (isPendingHere && this._pendingPlayback.image) || speaker.pictureUrl;
    const subtitle =
      [speaker.artist, speaker.album].filter(Boolean).join(" · ") || speaker.friendlyName;
    const volumeIcon = speaker.isMuted
      ? "mdi:volume-off"
      : speaker.volumePercent > 50
        ? "mdi:volume-high"
        : "mdi:volume-medium";
    const repeatIcon = speaker.repeat === "one" ? "mdi:repeat-once" : "mdi:repeat";
    const canShowPowerOff =
      speaker.supportsTurnOff && speaker.state !== "off" && !speaker.isUnavailable;
    const maPanelPath = resolveMusicAssistantPanelPath(this._hass, this._config);

    const slot = this.shadowRoot.getElementById("hero-slot");
    slot.innerHTML = `
      <div class="hero-box">
        ${
          isLoadingTrack
            ? `<div class="hero-loading-bar"><div class="hero-loading-bar-inner"></div></div>`
            : ""
        }
        <div class="hero-top">
          <div class="hero-main-click" id="hero-more-info">
            <ha-ripple></ha-ripple>
            <span class="hero-art-slot ${displayArt ? "has-art" : ""}" role="button" tabindex="0" aria-label="${escapeHtml(translate("player.more_info", language))}">
              ${
                displayArt
                  ? `<img class="hero-art mj-fade-img" src="${escapeHtml(displayArt)}" alt="" data-fallback-icon="${escapeHtml(speaker.icon)}" data-fallback-class="hero-art-fallback" />`
                  : `<span class="hero-art-fallback"><ha-icon icon="${escapeHtml(speaker.icon)}"></ha-icon></span>`
              }
              <ha-ripple></ha-ripple>
            </span>
            <div class="hero-info">
              <div class="hero-title">${escapeHtml(displayTitle)}</div>
              <div class="hero-subtitle">${escapeHtml(subtitle)}</div>
              <div class="hero-status-row">
                <span class="hero-pill ${speaker.isPlaying || isLoadingTrack ? "" : "hero-pill-muted"}">${escapeHtml(stateLabel)}</span>
                ${
                  speaker.supportsSelectSource && speaker.sourceList.length > 0
                    ? `
                      <button
                        type="button"
                        class="hero-pill hero-pill-btn hero-pill-source"
                        id="hero-source-pill"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${escapeHtml(translate("player.select_source", language))}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${escapeHtml(this._resolveSourceIcon(speaker.currentSource))}"></ha-icon>
                        <span>${escapeHtml(speaker.currentSource || translate("player.source", language))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `
                    : ""
                }
                ${
                  groupedNames.length > 1
                    ? `
                      <button type="button" class="hero-pill hero-pill-btn" id="hero-group-pill" aria-label="${escapeHtml(translate("player.manage_group", language))}">
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        <span>${escapeHtml(groupedNames.join(" + "))}</span>
                      </button>
                    `
                    : ""
                }
              </div>
            </div>
          </div>
          <div class="hero-top-actions">
            ${
              hasFavoriteTrack
                ? `
                  <button
                    type="button"
                    class="ctrl-btn ghost sm ${isCurrentFavorited ? "fav-active" : ""}"
                    id="hero-fav-btn"
                    aria-label="${escapeHtml(translate(isCurrentFavorited ? "player.favorited" : "player.favorite", language))}"
                    title="${escapeHtml(translate(isCurrentFavorited ? "player.favorited" : "player.favorite", language))}"
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${isCurrentFavorited ? "mdi:heart" : "mdi:heart-outline"}"></ha-icon>
                  </button>
                `
                : ""
            }
            ${
              supportsSleepTimer && speaker.isActive && !isExternalSource
                ? `
                  <button
                    type="button"
                    class="ctrl-btn ghost sm ${isSleepTimerActive ? "timer-active" : ""}"
                    id="hero-sleep-timer-btn"
                    aria-haspopup="listbox"
                    aria-label="${escapeHtml(translate("player.sleep_timer", language))}"
                    title="${escapeHtml(translate("player.sleep_timer", language))}"
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${isSleepTimerActive ? "mdi:timer-check-outline" : "mdi:timer-outline"}"></ha-icon>
                  </button>
                `
                : ""
            }
            ${
              maPanelPath
                ? `
                  <button type="button" class="ctrl-btn ghost sm" id="hero-open-ma-btn" aria-label="${escapeHtml(translate("player.open_ma", language))}" title="${escapeHtml(translate("player.open_ma", language))}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:open-in-new"></ha-icon>
                  </button>
                `
                : ""
            }
            ${
              canShowPowerOff
                ? `
                  <button type="button" class="ctrl-btn ghost sm" id="hero-power-btn" aria-label="${escapeHtml(translate("player.power_off", language))}" title="${escapeHtml(translate("player.power_off", language))}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:power"></ha-icon>
                  </button>
                `
                : ""
            }
          </div>
        </div>
        ${
          speaker.mediaDuration > 0
            ? `
              <div class="seek-wrap">
                <div
                  class="mj-slider-track mj-seek-slider ${speaker.supportsSeek ? "" : "disabled"}"
                  id="hero-seek-slider"
                  role="slider"
                  tabindex="${speaker.supportsSeek ? "0" : "-1"}"
                  aria-valuemin="0"
                  aria-valuemax="${Math.max(1, Math.round(speaker.mediaDuration))}"
                  aria-valuenow="${Math.round(currentPos)}"
                  data-value="${Math.round(currentPos)}"
                  style="--slider-pct:${progressPct.toFixed(1)}%;"
                >
                  <div class="mj-slider-rail"><div class="mj-slider-fill"></div></div>
                  <div class="mj-slider-thumb"></div>
                </div>
                <div class="seek-times">
                  <span id="hero-elapsed">${formatDuration(currentPos)}</span>
                  <span>${formatDuration(speaker.mediaDuration)}</span>
                </div>
              </div>
            `
            : ""
        }
        <div class="transport-row">
          ${
            speaker.supportsShuffle
              ? `
                <button type="button" class="ctrl-btn ghost ${speaker.shuffle ? "active" : ""}" id="hero-shuffle-btn" aria-label="${escapeHtml(translate("player.shuffle", language))}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:shuffle"></ha-icon>
                </button>
              `
              : ""
          }
          ${
            speaker.supportsPrev
              ? `
                <button type="button" class="ctrl-btn" id="hero-prev-btn" aria-label="${escapeHtml(translate("player.previous", language))}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:skip-previous"></ha-icon>
                </button>
              `
              : ""
          }
          <button type="button" class="ctrl-btn play-primary" id="hero-play-btn" aria-label="${escapeHtml(translate("player.play_pause", language))}">
            <ha-ripple></ha-ripple>
            ${
              isLoadingTrack
                ? `<span class="mj-spin"></span>`
                : `<ha-icon icon="${speaker.isPlaying ? "mdi:pause" : "mdi:play"}"></ha-icon>`
            }
          </button>
          ${
            speaker.supportsNext
              ? `
                <button type="button" class="ctrl-btn" id="hero-next-btn" aria-label="${escapeHtml(translate("player.next", language))}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:skip-next"></ha-icon>
                </button>
              `
              : ""
          }
          ${
            speaker.supportsRepeat
              ? `
                <button type="button" class="ctrl-btn ghost ${speaker.repeat !== "off" ? "active" : ""}" id="hero-repeat-btn" aria-label="${escapeHtml(translate("player.repeat", language))}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${repeatIcon}"></ha-icon>
                </button>
              `
              : ""
          }
        </div>
        ${
          speaker.supportsVolume
            ? `
              <div class="volume-row">
                <button type="button" class="ctrl-btn sm ${speaker.isMuted ? "muted" : "ghost"}" id="hero-mute-btn" aria-label="${escapeHtml(translate("player.mute", language))}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${volumeIcon}"></ha-icon>
                </button>
                <div
                  class="mj-slider-track"
                  id="hero-volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${speaker.volumePercent}"
                  aria-label="${escapeHtml(translate("player.volume", language))}"
                  data-value="${speaker.volumePercent}"
                  style="--slider-pct:${speaker.volumePercent}%;--slider-ratio:${(speaker.volumePercent / 100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="volume-pct" id="hero-volume-pct">${speaker.volumePercent}%</span>
                ${
                  speaker.supportsGrouping && speakers.length > 1
                    ? `
                      <button type="button" class="ctrl-btn sm ghost ${groupedNames.length > 1 ? "active" : ""}" id="hero-group-btn" aria-label="${escapeHtml(translate("player.manage_group", language))}">
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${groupedNames.length > 1 ? `<span class="btn-count-dot">${groupedNames.length}</span>` : ""}
                      </button>
                    `
                    : ""
                }
              </div>
            `
            : ""
        }
      </div>
    `;

    this._attachImgFallbacks(slot);

    slot.querySelector("#hero-fav-btn")?.addEventListener("click", async (event) => {
      event.stopPropagation();
      if (!favoriteButtonId) {
        return;
      }
      const favBtnEl = event.currentTarget;
      triggerHaptic("selection");
      favBtnEl.classList.add("fav-active", "fav-pop");
      const iconEl = favBtnEl.querySelector("ha-icon");
      if (iconEl) {
        iconEl.setAttribute("icon", "mdi:heart");
      }
      const ok = await pressFavoriteCurrentSong(this._hass, favoriteButtonId, trackFavKey);
      if (!ok && this.isConnected) {
        favBtnEl.classList.remove("fav-active", "fav-pop");
        if (iconEl) {
          iconEl.setAttribute("icon", "mdi:heart-outline");
        }
        this._showToast(translate("toast.favorite_error", language));
      }
    });

    slot.querySelector("#hero-sleep-timer-btn")?.addEventListener("click", (event) => {
      event.stopPropagation();
      if (this._closeSleepTimerMenu) {
        this._closeSleepTimerMenu();
        this._closeSleepTimerMenu = null;
        return;
      }
      triggerHaptic("selection");
      const targetEntityId = speaker.groupLeaderId || speaker.entityId;
      const menuItems = buildSleepTimerMenuItems(this._hass, language);
      this._closeSleepTimerMenu = openTopLayerDropdownMenu({
        hostElement: this,
        triggerElement: event.currentTarget,
        align: "right",
        items: menuItems,
        ariaLabel: translate("player.sleep_timer", language),
        onSelect: async (choice) => {
          if (choice === "clear") {
            const ok = await clearSpeakerSleepTimer(this._hass, targetEntityId);
            if (ok) {
              this._lastHeroSig = "";
              this._renderAll(false);
              this._showToast(translate("toast.sleep_timer_cleared", language));
            }
          } else if (choice === "end_of_item") {
            const ok = await setSpeakerSleepTimer(this._hass, targetEntityId, {
              mode: "end_of_item",
            });
            if (ok) {
              this._lastHeroSig = "";
              this._renderAll(false);
              this._showToast(
                translate("toast.sleep_timer_set", language, {
                  label: translate("player.sleep_timer_end_track", language),
                })
              );
            }
          } else if (choice.startsWith("min:")) {
            const mins = Number(choice.slice(4));
            const ok = await setSpeakerSleepTimer(this._hass, targetEntityId, {
              mode: "duration",
              minutes: mins,
            });
            if (ok) {
              this._lastHeroSig = "";
              this._renderAll(false);
              this._showToast(
                translate("toast.sleep_timer_set", language, {
                  label: translate("player.sleep_timer_min", language, { minutes: mins }),
                })
              );
            }
          }
        },
        onClose: () => {
          this._closeSleepTimerMenu = null;
        },
      });
    });

    slot.querySelector("#hero-open-ma-btn")?.addEventListener("click", () => {
      if (!maPanelPath) {
        return;
      }
      triggerHaptic("selection");
      navigateToDashboardPath(maPanelPath);
    });

    slot.querySelector("#hero-source-pill")?.addEventListener("click", (event) => {
      event.stopPropagation();
      triggerHaptic("selection");
      if (this._closeSourceDropdown) {
        this._closeSourceMenu();
      } else {
        this._openSpeakerSourceMenu(event.currentTarget, speaker, language);
      }
    });

    slot.querySelector("#hero-group-pill")?.addEventListener("click", (event) => {
      event.stopPropagation();
      triggerHaptic("selection");
      this._jumpToSpeakersTab();
    });

    slot.querySelector("#hero-group-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._jumpToSpeakersTab();
    });

    slot.querySelector("#hero-power-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      void safeCallService(this._hass, "media_player", "turn_off", { entity_id: speaker.entityId });
    });

    bindFadeImages(slot, "img.hero-art");
    const heroMoreInfoEl = slot.querySelector("#hero-more-info");
    const openHeroDetails = () => {
      triggerHaptic("selection");
      openMediaPlayerPopup(this, this._hass, speaker.entityId, {
        language: this._config.language,
      });
    };
    heroMoreInfoEl?.addEventListener("click", (event) => {
      if (event.target.closest("button")) {
        return;
      }
      if (
        this.clientWidth >= 720 &&
        !event.target.closest(".hero-art-slot, .hero-title, .hero-subtitle")
      ) {
        return;
      }
      openHeroDetails();
    });
    heroMoreInfoEl?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        if (event.target !== heroMoreInfoEl) {
          return;
        }
        event.preventDefault();
        openHeroDetails();
      }
    });

    slot.querySelector("#hero-play-btn")?.addEventListener("click", async () => {
      if (isLoadingTrack) {
        return;
      }
      triggerHaptic("light");
      const targetState = speaker.isPlaying ? "paused" : "playing";
      if (this._pendingTransportTimer !== null) {
        window.clearTimeout(this._pendingTransportTimer);
      }
      this._pendingTransport = {
        speakerId: speaker.entityId,
        targetState,
        startedAt: Date.now(),
      };
      this._pendingTransportTimer = window.setTimeout(() => {
        this._pendingTransportTimer = null;
        this._clearPendingTransport();
        this._renderAll(true);
      }, 9000);
      this._renderHero(speaker, speakers, language, true);
      const queueEntityId = speaker.groupLeaderId || speaker.entityId;
      const result = await smartPlayOrPauseSpeaker(this._hass, speaker.entityId, {
        isPlaying: speaker.isPlaying,
        supportsPause: speaker.supportsPause,
        isMusicAssistant: true,
        configEntryId: this._resolvedConfigEntryId,
        queueData: this._queueEntityId === queueEntityId ? this._queueData : null,
      });
      if (result.action === "started_fallback") {
        if (result.title) {
          if (this._pendingClearTimer !== null) {
            window.clearTimeout(this._pendingClearTimer);
          }
          this._pendingPlayback = {
            uri: "",
            title: result.title,
            image: "",
            speakerId: speaker.entityId,
            previousTitle: speaker.title || "",
            startedAt: Date.now(),
          };
          this._pendingClearTimer = window.setTimeout(() => {
            this._pendingClearTimer = null;
            this._clearPendingPlayback();
            this._renderAll(true);
          }, 9000);
          this._renderHero(speaker, speakers, language, true);
        }
        if (this._activeTab === "queue") {
          this._scheduleQueueRefresh(900);
        }
      } else if (result.action === "empty") {
        this._clearPendingTransport();
        this._showToast(translate("toast.no_recent_music", language));
        this._renderAll(true);
      } else if (result.action === "error") {
        this._clearPendingTransport();
        this._renderAll(true);
      }
    });

    const scheduleQueueRefreshIfOpen = () => {
      if (this._activeTab === "queue") {
        this._scheduleQueueRefresh(700);
      }
    };

    slot.querySelector("#hero-prev-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      void safeCallService(this._hass, "media_player", "media_previous_track", {
        entity_id: speaker.entityId,
      });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-next-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      void safeCallService(this._hass, "media_player", "media_next_track", { entity_id: speaker.entityId });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-shuffle-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      void safeCallService(this._hass, "media_player", "shuffle_set", {
        entity_id: speaker.entityId,
        shuffle: !speaker.shuffle,
      });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-repeat-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      const nextRepeat = speaker.repeat === "off" ? "all" : speaker.repeat === "all" ? "one" : "off";
      void safeCallService(this._hass, "media_player", "repeat_set", {
        entity_id: speaker.entityId,
        repeat: nextRepeat,
      });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-mute-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      void safeCallService(this._hass, "media_player", "volume_mute", {
        entity_id: speaker.entityId,
        is_volume_muted: !speaker.isMuted,
      });
    });

    const seekSlider = slot.querySelector("#hero-seek-slider");
    const elapsedEl = slot.querySelector("#hero-elapsed");
    bindAxisLockedSlider(seekSlider, {
      min: 0,
      max: Math.max(1, Math.round(speaker.mediaDuration)),
      disabled: !speaker.supportsSeek,
      onDragStart: () => {
        this._isDraggingSlider = true;
      },
      onInput: (pos) => {
        if (elapsedEl) {
          elapsedEl.textContent = formatDuration(pos);
        }
      },
      onCommit: (pos) => {
        void safeCallService(this._hass, "media_player", "media_seek", {
          entity_id: speaker.entityId,
          seek_position: Number(pos),
        });
      },
      onDragEnd: () => {
        this._isDraggingSlider = false;
    if (this._activeSpeakerDragCleanup) {
      this._activeSpeakerDragCleanup();
      this._activeSpeakerDragCleanup = null;
    }
    this._isDraggingSpeaker = false;
      },
    });

    const volSlider = slot.querySelector("#hero-volume-slider");
    const volPctEl = slot.querySelector("#hero-volume-pct");
    const sendHeroVolume = (percent) => {
      const normalized = Math.max(0, Math.min(1, Number(percent) / 100));
      void safeCallService(this._hass, "media_player", "volume_set", {
        entity_id: speaker.entityId,
        volume_level: Number(normalized.toFixed(2)),
      });
    };
    bindAxisLockedSlider(volSlider, {
      min: 0,
      max: 100,
      onDragStart: () => {
        this._isDraggingSlider = true;
      },
      onInput: (pct) => {
        if (volPctEl) {
          volPctEl.textContent = `${pct}%`;
        }
        if (this._volumeCommitTimer === null) {
          this._volumeCommitTimer = window.setTimeout(() => {
            this._volumeCommitTimer = null;
            sendHeroVolume(Number(volSlider.getAttribute("data-value") ?? pct));
          }, 120);
        }
      },
      onCommit: (pct) => {
        if (this._volumeCommitTimer !== null) {
          window.clearTimeout(this._volumeCommitTimer);
          this._volumeCommitTimer = null;
        }
        sendHeroVolume(pct);
      },
      onDragEnd: () => {
        this._isDraggingSlider = false;
    if (this._activeSpeakerDragCleanup) {
      this._activeSpeakerDragCleanup();
      this._activeSpeakerDragCleanup = null;
    }
    this._isDraggingSpeaker = false;
      },
    });
  }

  _renderTabs(language, force) {
    const tabsSig = `${this._activeTab}|${language}`;
    if (!force && tabsSig === this._lastTabsSig) {
      return;
    }
    const prevLanguage = this._lastTabsSig ? this._lastTabsSig.split("|")[1] : "";
    this._lastTabsSig = tabsSig;
    const slot = this.shadowRoot.getElementById("tabs-slot");
    const existingButtons = slot ? slot.querySelectorAll(".tab-btn") : [];
    if (existingButtons.length === 4 && prevLanguage === language) {
      existingButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-tab") === this._activeTab);
      });
      const trackEl = slot.querySelector(".tabs-bar");
      const activeBtn = trackEl?.querySelector(".tab-btn.active");
      if (trackEl && activeBtn) {
        syncSegmentedTabIndicator(trackEl, activeBtn, { animate: true });
      }
      return;
    }

    const tabs = [
      { id: "library", icon: "mdi:music-box-multiple-outline", label: translate("tabs.library", language) },
      { id: "search", icon: "mdi:magnify", label: translate("tabs.search", language) },
      { id: "speakers", icon: "mdi:speaker-multiple", label: translate("tabs.speakers", language) },
      { id: "queue", icon: "mdi:playlist-play", label: translate("tabs.queue", language) },
    ];
    slot.innerHTML = `
      <div class="tabs-bar">
        ${tabs
          .map(
            (tab) => `
              <button
                type="button"
                class="tab-btn ${this._activeTab === tab.id ? "active" : ""}"
                data-tab="${tab.id}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${tab.icon}"></ha-icon>
                <span>${escapeHtml(tab.label)}</span>
              </button>
            `
          )
          .join("")}
      </div>
    `;
    const tabsTrack = slot.querySelector(".tabs-bar");
    const activeTabBtn = tabsTrack?.querySelector(".tab-btn.active");
    if (tabsTrack && activeTabBtn) {
      syncSegmentedTabIndicator(tabsTrack, activeTabBtn, { animate: false });
      window.requestAnimationFrame(() => {
        if (!tabsTrack.isConnected) {
          return;
        }
        const liveActiveBtn = tabsTrack.querySelector(".tab-btn.active");
        if (liveActiveBtn) {
          syncSegmentedTabIndicator(tabsTrack, liveActiveBtn, { animate: false });
        }
      });
    }
    slot.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTab = btn.getAttribute("data-tab");
        if (!nextTab || nextTab === this._activeTab) {
          return;
        }
        triggerHaptic("selection");
        this._closeSourceMenu();
        if (this._searchDebounceTimer !== null) {
          window.clearTimeout(this._searchDebounceTimer);
          this._searchDebounceTimer = null;
        }
        this._activeTab = nextTab;
        this._animateNextTabSwitch = true;
        if (nextTab !== "speakers") {
          this._reorderMode = false;
        } else {
          this._lastSpeakersSig = "";
        }
        const activeLanguage = resolveLanguage(this._config, this._hass);
        this._renderTabs(activeLanguage, true);
        if (nextTab === "library") {
          const cacheKey = this._getLibraryCacheKey();
          if (this._libraryCache.has(cacheKey)) {
            this._libraryLoading = false;
            this._libraryError = "";
            this._libraryErrorMissingEntry = false;
            this._renderActivePanel();
          } else {
            this._loadLibrary(false);
          }
        } else if (nextTab === "queue") {
          this._renderActivePanel();
          this._loadQueue(true);
        } else {
          this._renderActivePanel();
        }
      });
    });
  }

  _renderActivePanel() {
    const slot = this.shadowRoot.getElementById("panel-slot");
    if (!slot) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    if (this._activeTab === "search") {
      this._renderSearchTab(slot, language);
    } else if (this._activeTab === "library") {
      this._renderLibraryTab(slot, language);
    } else if (this._activeTab === "speakers") {
      this._renderSpeakersTab(slot, language);
    } else if (this._activeTab === "queue") {
      this._renderQueueTab(slot, language);
    }
    if (this._animateNextTabSwitch) {
      this._animateNextTabSwitch = false;
      slot.classList.remove("tab-enter");
      void slot.offsetWidth;
      slot.classList.add("tab-enter");
    }
  }

  _renderSearchTab(slot, language) {
    return renderMusicSearchTab.call(this, slot, language);
  }

  _renderSearchResultsOnly() {
    return renderMusicSearchResultsOnly.call(this);
  }

  _openItemActionMenu(anchorEl, item, language) {
    return openMusicItemActionMenu.call(this, anchorEl, item, language);
  }

  _renderPlaylistDetailView(bodySlot, language) {
    return renderMusicPlaylistDetailView.call(this, bodySlot, language);
  }

  _renderLibraryTab(slot, language) {
    return renderMusicLibraryTab.call(this, slot, language);
  }

  _moveSpeakerOrder(speakers, fromIndex, delta) {
    const toIndex = fromIndex + delta;
    if (toIndex < 0 || toIndex >= speakers.length) {
      return;
    }
    const orderedIds = speakers.map((speaker) => speaker.entityId);
    const [movedId] = orderedIds.splice(fromIndex, 1);
    orderedIds.splice(toIndex, 0, movedId);
    this._customSpeakerOrder = orderedIds;
    writeEffectiveCardPref("music_speaker_order", orderedIds, { hass: this._hass });
    triggerHaptic("selection");
    this._lastRoomsSig = "";
    this._lastSpeakersSig = "";
    this._renderAll(true);
  }

  _renderSpeakersTab(slot, language) {
    return renderMusicSpeakersTab.call(this, slot, language);
  }

  _renderQueueTab(slot, language) {
    return renderMusicQueueTab.call(this, slot, language);
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return {
      columns: "full",
      rows: "auto",
    };
  }
}

if (!customElements.get("mj-music-card")) {
  customElements.define("mj-music-card", MjMusicCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-music-card")) {
  window.customCards.push({
    type: "mj-music-card",
    name: "MJ Music card",
    description:
      "First-party Music Assistant player, global provider search, library browser, and multi-room grouping.",
    preview: false,
  });
}
