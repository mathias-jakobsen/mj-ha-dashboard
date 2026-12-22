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
  buildTrackFavoriteKey,
  cleanSpeakerName,
  extractPlayableQueueItem,
  findFavoriteCurrentSongButton,
  formatExternalQueueNotice,
  isExternalPlaybackSource,
  isQueueUnavailableForExternalPlayback,
  isTrackLocallyFavorited,
  playQueueTrack,
  pressFavoriteCurrentSong,
  recordLastPlayedMusic,
  smartPlayOrPauseSpeaker,
} from "./shared/music_playback.js";
import {
  getCardEnterCss,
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
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  syncSegmentedTabIndicator,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const FEATURE_PAUSE = 1;
const FEATURE_SEEK = 2;
const FEATURE_VOLUME_SET = 4;
const FEATURE_VOLUME_MUTE = 8;
const FEATURE_PREVIOUS_TRACK = 16;
const FEATURE_NEXT_TRACK = 32;
const FEATURE_TURN_OFF = 256;
const FEATURE_SELECT_SOURCE = 2048;
const FEATURE_SHUFFLE_SET = 32768;
const FEATURE_REPEAT_SET = 262144;
const FEATURE_GROUPING = 524288;

const SELECTED_PLAYER_STORAGE_KEY = "mj_music_card_selected_player";
const SPEAKER_ORDER_STORAGE_KEY = "mj_music_card_speaker_order";
const RECENT_SEARCHES_STORAGE_KEY = "mj_music_card_recent_searches";
const LIBRARY_VIEW_STORAGE_KEY = "mj_music_card_library_view";
const FAILED_ARTWORK_URLS = new Set();

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Music card",
    "card.description": "First-party Music Assistant player, global search, library browser, and multi-room grouping.",
    "editor.title": "Card title (optional)",
    "editor.default_tab": "Default tab",
    "editor.tab_library": "Library",
    "editor.tab_search": "Search",
    "editor.tab_speakers": "Speakers",
    "editor.tab_queue": "Queue",
    "tabs.library": "Library",
    "tabs.search": "Search",
    "tabs.speakers": "Speakers",
    "tabs.queue": "Queue",
    "player.idle": "Ready to play",
    "player.paused": "Paused",
    "player.playing": "Playing",
    "player.buffering": "Buffering...",
    "player.loading_track": "Loading {title}...",
    "player.off": "Off",
    "player.no_players": "No Music Assistant speakers found.",
    "player.shuffle": "Shuffle",
    "player.previous": "Previous track",
    "player.play_pause": "Play or pause",
    "player.next": "Next track",
    "player.repeat": "Repeat",
    "player.mute": "Toggle mute",
    "player.volume": "Volume",
    "player.power_off": "Turn off speaker",
    "player.favorite": "Favorite current track",
    "player.favorited": "Added to favorites",
    "player.open_ma": "Open Music Assistant",
    "player.more_info": "Open player details",
    "player.manage_group": "Manage speaker group",
    "player.source": "Source",
    "player.select_source": "Select source",
    "search.placeholder": "Search songs, artists, albums, radio, podcasts...",
    "search.clear": "Clear search",
    "search.button": "Search",
    "search.library_only": "Library only",
    "search.empty_prompt": "Search across all connected Music Assistant providers.",
    "search.recent_title": "Recent searches",
    "search.clear_recent": "Clear",
    "search.no_results": "No matching results found.",
    "search.loading": "Searching...",
    "search.error": "Search failed. Check that Music Assistant is online.",
    "type.all": "All",
    "type.track": "Tracks",
    "type.album": "Albums",
    "type.artist": "Artists",
    "type.playlist": "Playlists",
    "type.radio": "Radio",
    "type.podcast": "Podcasts",
    "badge.track": "Track",
    "badge.album": "Album",
    "badge.artist": "Artist",
    "badge.playlist": "Playlist",
    "badge.radio": "Radio",
    "badge.podcast": "Podcast",
    "badge.audiobook": "Audiobook",
    "action.play_now": "Play now",
    "action.play_next": "Play next",
    "action.add_queue": "Add to queue",
    "library.favorites": "Favorites",
    "library.refresh": "Refresh",
    "library.view_list": "Switch to list view",
    "library.view_grid": "Switch to grid view",
    "library.loading": "Loading library...",
    "library.empty": "No items in this category yet.",
    "library.error": "Could not load library from Music Assistant.",
    "library.retry": "Try again",
    "speakers.group_hint": "Tap speakers to group with {name}, adjust individual volume, or move music.",
    "speakers.reorder": "Reorder",
    "speakers.reorder_done": "Done",
    "speakers.reorder_reset": "Reset order",
    "speakers.move_up": "Move up",
    "speakers.move_down": "Move down",
    "speakers.main": "Main",
    "speakers.move_here": "Move here",
    "speakers.grouped": "Grouped",
    "speakers.group_error": "Could not update speaker group for {name}.",
    "speakers.transfer_ok": "Moved playback to {name}.",
    "speakers.transfer_error": "Could not move playback to {name}.",
    "queue.now_playing": "Now playing",
    "queue.up_next": "Up next",
    "queue.previously_played": "Previously played ({count})",
    "queue.load_more": "Load more ({remaining} left)",
    "queue.loading_more": "Loading more...",
    "queue.empty": "The playback queue is currently empty.",
    "queue.external_source": "Playing from an external source. Upcoming queue items are only available for Music Assistant playback.",
    "queue.loading": "Loading queue...",
    "queue.items_count": "{count} tracks in queue",
    "queue.error": "Could not load queue details.",
    "toast.playing": "Starting {title} on {player}...",
    "toast.resuming": "Resuming {title} on {player}...",
    "toast.no_recent_music": "No recent music found to resume.",
    "toast.queued_next": "Playing {title} next on {player}.",
    "toast.queued_add": "Added {title} to queue on {player}.",
    "toast.play_error": "Could not start playback on {player}.",
    "toast.favorite_error": "Could not add track to favorites.",
  },
  da: {
    "card.name": "MJ Musikkort",
    "card.description": "Førsteparts Music Assistant-afspiller med global søgning, bibliotek og højttalergruppering.",
    "editor.title": "Korttitel (valgfri)",
    "editor.default_tab": "Standardfane",
    "editor.tab_library": "Bibliotek",
    "editor.tab_search": "Søg",
    "editor.tab_speakers": "Højttalere",
    "editor.tab_queue": "Kø",
    "tabs.library": "Bibliotek",
    "tabs.search": "Søg",
    "tabs.speakers": "Højttalere",
    "tabs.queue": "Kø",
    "player.idle": "Klar til afspilning",
    "player.paused": "Sat på pause",
    "player.playing": "Afspiller",
    "player.buffering": "Indlæser...",
    "player.loading_track": "Indlæser {title}...",
    "player.off": "Slukket",
    "player.no_players": "Ingen Music Assistant-højttalere fundet.",
    "player.shuffle": "Bland",
    "player.previous": "Forrige nummer",
    "player.play_pause": "Afspil eller pause",
    "player.next": "Næste nummer",
    "player.repeat": "Gentag",
    "player.mute": "Slå lyd til eller fra",
    "player.volume": "Lydstyrke",
    "player.power_off": "Sluk højttaler",
    "player.favorite": "Tilføj aktuelt nummer til favoritter",
    "player.favorited": "Tilføjet til favoritter",
    "player.open_ma": "Åbn Music Assistant",
    "player.more_info": "Åbn afspillerdetaljer",
    "player.manage_group": "Administrer højttalergruppe",
    "player.source": "Kilde",
    "player.select_source": "Vælg kilde",
    "search.placeholder": "Søg efter sange, kunstnere, album, radio, podcasts...",
    "search.clear": "Ryd søgning",
    "search.button": "Søg",
    "search.library_only": "Kun bibliotek",
    "search.empty_prompt": "Søg på tværs af alle tilsluttede udbydere i Music Assistant.",
    "search.recent_title": "Seneste søgninger",
    "search.clear_recent": "Ryd",
    "search.no_results": "Ingen matchende resultater fundet.",
    "search.loading": "Søger...",
    "search.error": "Søgning fejlede. Tjek at Music Assistant kører.",
    "type.all": "Alle",
    "type.track": "Numre",
    "type.album": "Album",
    "type.artist": "Kunstnere",
    "type.playlist": "Playlister",
    "type.radio": "Radio",
    "type.podcast": "Podcasts",
    "badge.track": "Nummer",
    "badge.album": "Album",
    "badge.artist": "Kunstner",
    "badge.playlist": "Playliste",
    "badge.radio": "Radio",
    "badge.podcast": "Podcast",
    "badge.audiobook": "Lydbog",
    "action.play_now": "Afspil nu",
    "action.play_next": "Afspil næste",
    "action.add_queue": "Tilføj til kø",
    "library.favorites": "Favoritter",
    "library.refresh": "Opdater",
    "library.view_list": "Skift til listevisning",
    "library.view_grid": "Skift til gittervisning",
    "library.loading": "Indlæser bibliotek...",
    "library.empty": "Ingen elementer i denne kategori endnu.",
    "library.error": "Kunne ikke indlæse bibliotek fra Music Assistant.",
    "library.retry": "Prøv igen",
    "speakers.group_hint": "Tryk på højttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.",
    "speakers.reorder": "Sortér",
    "speakers.reorder_done": "Færdig",
    "speakers.reorder_reset": "Nulstil rækkefølge",
    "speakers.move_up": "Flyt op",
    "speakers.move_down": "Flyt ned",
    "speakers.main": "Hoved",
    "speakers.move_here": "Flyt hertil",
    "speakers.grouped": "Grupperet",
    "speakers.group_error": "Kunne ikke opdatere højttalergruppe for {name}.",
    "speakers.transfer_ok": "Flyttede afspilning til {name}.",
    "speakers.transfer_error": "Kunne ikke flytte afspilning til {name}.",
    "queue.now_playing": "Afspiller nu",
    "queue.up_next": "Næste i køen",
    "queue.previously_played": "Tidligere i køen ({count})",
    "queue.load_more": "Indlæs flere ({remaining} tilbage)",
    "queue.loading_more": "Indlæser flere...",
    "queue.empty": "Afspilningskøen er tom lige nu.",
    "queue.external_source": "Afspiller fra en ekstern kilde. Kommende numre i køen vises kun ved afspilning via Music Assistant.",
    "queue.loading": "Indlæser kø...",
    "queue.items_count": "{count} numre i køen",
    "queue.error": "Kunne ikke hente kødetaljer.",
    "toast.playing": "Starter {title} på {player}...",
    "toast.resuming": "Genoptager {title} på {player}...",
    "toast.no_recent_music": "Ingen nylig musik fundet at genoptage.",
    "toast.queued_next": "Afspiller {title} som næste på {player}.",
    "toast.queued_add": "Tilføjede {title} til køen på {player}.",
    "toast.play_error": "Kunne ikke starte afspilning på {player}.",
    "toast.favorite_error": "Kunne ikke tilføje nummer til favoritter.",
  },
};

function translate(key, language = "en", params = {}) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [paramKey, paramValue] of Object.entries(params)) {
    text = text.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return text;
}

function resolveMusicAssistantPanelPath(hass, config) {
  if (config?.music_assistant_path) {
    return String(config.music_assistant_path);
  }
  const panels = hass?.panels || {};
  for (const [panelKey, panelObj] of Object.entries(panels)) {
    const keyLower = String(panelKey || "").toLowerCase();
    const urlPath = String(panelObj?.url_path || panelKey || "");
    if (
      keyLower.includes("music_assistant") ||
      keyLower === "mass" ||
      urlPath.toLowerCase().includes("music_assistant")
    ) {
      return urlPath.startsWith("/") ? urlPath : `/${urlPath}`;
    }
  }
  return null;
}

function readJsonStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallbackValue;
    }
    const parsed = JSON.parse(raw);
    return parsed ?? fallbackValue;
  } catch {
    return fallbackValue;
  }
}

function writeJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors.
  }
}

function extractItemImage(item) {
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

function normalizeComparableTrackTitle(rawTitle) {
  return String(rawTitle || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function extractQueueItemTitle(rawItem) {
  if (!rawItem || typeof rawItem !== "object") {
    return "";
  }
  return String(rawItem.media_item?.name || rawItem.name || "").trim();
}

function doesQueueMatchSpeaker(queueData, speaker) {
  if (!queueData || typeof queueData !== "object") {
    return false;
  }
  if (queueData.active === false) {
    return false;
  }
  const queueState = String(queueData.state || "").toLowerCase();
  if (speaker?.isPlaying && queueState && ["idle", "off", "standby"].includes(queueState)) {
    return false;
  }
  const speakerTitle = normalizeComparableTrackTitle(speaker?.title);
  if (speakerTitle) {
    const queueTitle = normalizeComparableTrackTitle(extractQueueItemTitle(queueData.current_item));
    if (!queueTitle) {
      return false;
    }
    if (
      queueTitle !== speakerTitle &&
      !queueTitle.includes(speakerTitle) &&
      !speakerTitle.includes(queueTitle)
    ) {
      return false;
    }
  }
  return true;
}

function extractItemSubtitle(item) {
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

function resolveMediaTypeIcon(mediaType) {
  switch (String(mediaType || "").toLowerCase()) {
    case "album":
      return "mdi:album";
    case "artist":
      return "mdi:account-music";
    case "playlist":
      return "mdi:playlist-music";
    case "radio":
      return "mdi:radio";
    case "podcast":
      return "mdi:podcast";
    default:
      return "mdi:music-note";
  }
}

function normalizeSearchResponse(payload) {
  if (!payload || typeof payload !== "object") {
    return [];
  }
  const buckets = [
    ["tracks", "track"],
    ["albums", "album"],
    ["artists", "artist"],
    ["playlists", "playlist"],
    ["radio", "radio"],
    ["podcasts", "podcast"],
    ["audiobooks", "audiobook"],
  ];
  const results = [];
  const seenUris = new Set();

  for (const [bucketKey, fallbackType] of buckets) {
    const entries = payload[bucketKey];
    if (!Array.isArray(entries)) {
      continue;
    }
    for (const rawItem of entries) {
      if (!rawItem || typeof rawItem !== "object") {
        continue;
      }
      const uri = rawItem.uri || rawItem.item_id || "";
      if (!uri || seenUris.has(uri)) {
        continue;
      }
      seenUris.add(uri);
      results.push({
        uri,
        name: rawItem.name || uri,
        subtitle: extractItemSubtitle(rawItem),
        mediaType: String(rawItem.media_type || fallbackType).toLowerCase(),
        image: extractItemImage(rawItem),
        favorite: rawItem.favorite === true,
      });
    }
  }

  if (results.length === 0 && Array.isArray(payload.items)) {
    for (const rawItem of payload.items) {
      const uri = rawItem?.uri || rawItem?.item_id || "";
      if (!uri || seenUris.has(uri)) {
        continue;
      }
      seenUris.add(uri);
      results.push({
        uri,
        name: rawItem.name || uri,
        subtitle: extractItemSubtitle(rawItem),
        mediaType: String(rawItem.media_type || "track").toLowerCase(),
        image: extractItemImage(rawItem),
        favorite: rawItem.favorite === true,
      });
    }
  }
  return results;
}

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

    const storedOrder = readJsonStorage(SPEAKER_ORDER_STORAGE_KEY, []);
    this._customSpeakerOrder = Array.isArray(storedOrder)
      ? storedOrder.filter((id) => typeof id === "string")
      : [];
    const storedRecent = readJsonStorage(RECENT_SEARCHES_STORAGE_KEY, []);
    this._recentSearches = Array.isArray(storedRecent)
      ? storedRecent.filter((q) => typeof q === "string" && q.trim()).slice(0, 5)
      : [];

    this._activeTab = "library";
    this._reorderMode = false;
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
    let savedLibraryView = "grid";
    try {
      const storedView = window.localStorage.getItem(LIBRARY_VIEW_STORAGE_KEY);
      if (storedView === "list" || storedView === "grid") {
        savedLibraryView = storedView;
      }
    } catch {
      // Ignore storage errors.
    }
    this._libraryViewMode = savedLibraryView;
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
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        {
          name: "default_tab",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "library", label: "Library" },
                { value: "search", label: "Search" },
                { value: "speakers", label: "Speakers" },
                { value: "queue", label: "Queue" },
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
    this._closeSourceMenu();
    this._isDraggingSlider = false;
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
    const candidateIds = explicitEntities || Object.keys(this._hass.states);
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
        rawPictureUrl && !FAILED_ARTWORK_URLS.has(rawPictureUrl) ? rawPictureUrl : "";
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

  async _playItem(item, enqueueMode = "replace") {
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
        uri: item.uri,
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

    const serviceData = {
      entity_id: activeSpeaker.entityId,
      media_id: item.uri,
      enqueue: enqueueMode,
    };
    if (item.mediaType && item.mediaType !== "all") {
      serviceData.media_type = item.mediaType;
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
      if (enqueueMode === "next" || enqueueMode === "add") {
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
        this._hass?.callService("media_player", "select_source", {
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
    if (this._config?.scope_to_user === false) {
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
    return `${userScope}|${this._libraryMediaType}:${this._libraryFavoritesOnly ? 1 : 0}`;
  }

  async _loadLibrary(force = false) {
    if (!this._hass) {
      return;
    }
    const cacheKey = this._getLibraryCacheKey();
    if (!force && this._libraryCache.has(cacheKey)) {
      this._libraryLoading = false;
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
    this._libraryLoading = true;
    this._libraryError = "";
    this._libraryErrorMissingEntry = false;
    this._renderActivePanel();

    const speakers = this._discoverSpeakers();
    const configEntryId = await this._resolveConfigEntryId(speakers);
    if (requestSeq !== this._libraryRequestSeq) {
      return;
    }
    if (!configEntryId) {
      if (this._libraryAutoRetries < 2) {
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
      this._libraryError = translate("library.error", language);
      this._libraryErrorMissingEntry = true;
      this._renderActivePanel();
      return;
    }

    const serviceData = {
      config_entry_id: configEntryId,
      media_type: this._libraryMediaType,
      limit: 24,
    };
    const scopedUsername = this._resolveMaUsername("get_library");
    if (scopedUsername) {
      serviceData.username = scopedUsername;
    }
    if (this._libraryFavoritesOnly) {
      const serviceFields = this._hass?.services?.music_assistant?.get_library?.fields || {};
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
        } else {
          throw firstError;
        }
      }
      if (requestSeq !== this._libraryRequestSeq) {
        return;
      }
      const rawItems = Array.isArray(response?.items) ? response.items : [];
      const items = rawItems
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
      this._libraryCache.set(effectiveCacheKey, items);
      this._libraryLoading = false;
      this._libraryError = "";
      this._libraryErrorMissingEntry = false;
      this._libraryAutoRetries = 0;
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
      if (!isValidationError && this._libraryAutoRetries < 1) {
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
      this._libraryError = translate("library.error", language);
      this._libraryErrorMissingEntry = false;
    }
    if (this.isConnected && this._activeTab === "library") {
      this._renderActivePanel();
    }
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
          if (!this._activeProgressMeta || this._isDraggingSlider) {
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
        :host {
          display: block;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getImageFadeCss("img.hero-art")}
        #panel-slot.tab-enter {
          animation: mjFadeSlideIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
        }
        ha-card.music-shell {
          container-type: inline-size;
          container-name: musiccard;
          overflow: hidden;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .music-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }
        .music-deck {
          min-width: 0;
        }
        .music-browser {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .music-browser-inner {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .rooms-strip {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding-bottom: 2px;
        }
        .rooms-strip::-webkit-scrollbar {
          display: none;
        }
        .rooms-strip.has-more-right,
        .filter-row.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .rooms-strip.has-more-left,
        .filter-row.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .rooms-strip.has-more-left.has-more-right,
        .filter-row.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .room-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          background: rgba(127, 127, 127, 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .room-chip.grouped-member {
          border-color: rgba(76, 175, 80, 0.34);
          background: rgba(76, 175, 80, 0.08);
          color: var(--primary-text-color);
        }
        .room-chip.selected {
          background: rgba(76, 175, 80, 0.18);
          border-color: rgba(76, 175, 80, 0.52);
          color: var(--primary-text-color);
          font-weight: 600;
        }
        .room-chip.playing .room-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4caf50;
          box-shadow: 0 0 8px rgba(76, 175, 80, 0.7);
          flex-shrink: 0;
        }
        .room-group-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.24);
          color: #4caf50;
        }
        .room-link-icon {
          color: #4caf50;
          --mdc-icon-size: 13px;
        }
        .hero-box {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 14px;
          border-radius: 16px;
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.13) 0%, rgba(76, 175, 80, 0.03) 58%, transparent 100%),
            rgba(127, 127, 127, 0.06);
          border: 1px solid rgba(76, 175, 80, 0.22);
        }
        .hero-loading-bar {
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.18);
          overflow: hidden;
        }
        .hero-loading-bar-inner {
          height: 100%;
          width: 38%;
          background: #4caf50;
          border-radius: 2px;
          animation: mjShimmer 1.15s ease-in-out infinite;
        }
        @keyframes mjShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(360%); }
        }
        .mj-spin {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2.2px solid rgba(11, 31, 13, 0.25);
          border-top-color: #0b1f0d;
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        .mj-spin-green {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: #4caf50;
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        @keyframes mjSpin {
          to { transform: rotate(360deg); }
        }
        .hero-top {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }
        .hero-top-actions {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          flex-shrink: 0;
        }
        .hero-main-click {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 8px;
          margin: -8px;
          border-radius: 14px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".hero-main-click", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        .hero-art-slot {
          position: relative;
          display: inline-flex;
          flex-shrink: 0;
          border-radius: 14px;
          overflow: hidden;
        }
        .hero-art-slot.has-art {
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
        }
        .hero-art-slot > ha-ripple {
          display: none;
        }
        ${getNativeRippleSurfaceCss(".hero-art-slot", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .hero-art {
          width: 68px;
          height: 68px;
          border-radius: 14px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.16);
        }
        .hero-art-fallback {
          width: 68px;
          height: 68px;
          border-radius: 14px;
          background: rgba(76, 175, 80, 0.18);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 32px;
        }
        .hero-info {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .hero-title {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.25;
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
        .hero-status-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 2px;
        }
        .hero-pill {
          height: 24px;
          box-sizing: border-box;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.35;
          padding: 0 10px;
          border-radius: 999px;
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          max-width: 100%;
          --mdc-icon-size: 13px;
        }
        .hero-pill span {
          line-height: 1.35;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .hero-pill-btn {
          appearance: none;
          border: 1px solid rgba(var(--rgb-success-color, 76, 175, 80), 0.34);
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          --mj-ripple-color: var(--success-color, var(--green-color, #4caf50));
        }
        ${getNativeRippleSurfaceCss(".hero-pill-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .hero-pill-source {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
          color: var(--primary-text-color);
          --mj-ripple-color: var(--primary-text-color);
        }
        .hero-pill-source.is-open .source-chevron {
          transform: rotate(180deg);
        }
        .hero-pill-source .source-chevron {
          transition: transform 140ms ease;
        }
        .hero-pill-muted {
          background: rgba(127, 127, 127, 0.16);
          color: var(--secondary-text-color);
        }
        .seek-wrap {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .seek-times {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .transport-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .ctrl-btn {
          position: relative;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease, color 120ms ease;
        }
        ${getNativeRippleSurfaceCss(".ctrl-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .ctrl-btn:active {
          transform: scale(0.92);
        }
        .ctrl-btn.ghost {
          background: transparent;
          color: var(--secondary-text-color);
        }
        .ctrl-btn.ghost.active {
          color: #4caf50;
          background: rgba(76, 175, 80, 0.16);
          --mj-ripple-color: #4caf50;
        }
        .ctrl-btn.sm {
          width: 38px;
          height: 38px;
          --mdc-icon-size: 20px;
        }
        .ctrl-btn.play-primary {
          width: 48px;
          height: 48px;
          background: #4caf50;
          color: #0b1f0d;
          --mdc-icon-size: 26px;
          --mj-ripple-color: #ffffff;
          box-shadow: 0 4px 14px rgba(76, 175, 80, 0.35);
        }
        .ctrl-btn.muted {
          background: rgba(244, 67, 54, 0.2);
          color: var(--error-color, #ef5350);
        }
        .ctrl-btn.fav-active {
          color: #e91e63;
          background: rgba(233, 30, 99, 0.16);
        }
        .ctrl-btn.fav-pop ha-icon {
          animation: mjHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        @keyframes mjHeartPop {
          0% { transform: scale(0.75); }
          50% { transform: scale(1.28); }
          100% { transform: scale(1); }
        }
        .btn-count-dot {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 16px;
          height: 16px;
          padding: 0 3px;
          box-sizing: border-box;
          border-radius: 999px;
          background: #4caf50;
          color: #0b1f0d;
          font-size: 9.5px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .volume-pct {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 34px;
          text-align: right;
        }
        ${getNativeSliderCss({
          defaultHeight: "var(--feature-height, 42px)",
          compactHeight: "36px",
        })}
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .mj-slider-track.mj-seek-slider {
          --mj-slider-height: 24px;
          --mj-slider-radius: 999px;
        }
        .mj-slider-track.mj-seek-slider .mj-slider-rail {
          height: 4px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.22);
        }
        .mj-slider-track.mj-seek-slider .mj-slider-fill {
          width: var(--slider-pct, 0%);
          min-width: 0;
          border-radius: 999px;
        }
        .mj-slider-track.mj-seek-slider .mj-slider-thumb {
          right: auto;
          left: clamp(7px, var(--slider-pct, 0%), calc(100% - 7px));
          width: 14px;
          height: 14px;
          max-height: none;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: var(--green-color, #4caf50);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
          transition: transform 100ms ease;
        }
        .mj-slider-track.mj-seek-slider.dragging .mj-slider-thumb {
          height: 14px;
          transform: translate(-50%, -50%) scale(1.22);
        }
        .tabs-bar {
          position: relative;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 4px;
          padding: 4px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.1);
        }
        .tabs-bar .mj-tab-indicator {
          position: absolute;
          top: 4px;
          bottom: 4px;
          left: 0;
          border-radius: 10px;
          background: var(--ha-card-background, var(--card-background-color));
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
          pointer-events: none;
          z-index: 0;
          opacity: 0;
          transition:
            transform 220ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            width 220ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            opacity 120ms ease;
        }
        .tabs-bar .mj-tab-indicator.is-ready {
          opacity: 1;
        }
        .tabs-bar .mj-tab-indicator.no-anim {
          transition: none !important;
        }
        .tab-btn {
          position: relative;
          z-index: 1;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 6px;
          border-radius: 10px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease;
        }
        ${getNativeRippleSurfaceCss(".room-chip", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".tab-btn", { hoverOpacity: "0.06", pressedOpacity: "0.12", includePosition: false })}
        ${getNativeRippleSurfaceCss(".filter-chip", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .tab-btn.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
        }
        .tabs-bar.has-indicator .tab-btn.active {
          background: transparent;
          box-shadow: none;
        }
        .tab-btn.active > ha-ripple {
          display: none;
        }
        .tab-btn.active ha-icon {
          color: #4caf50;
        }
        .filter-row {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 2px;
        }
        .filter-row::-webkit-scrollbar {
          display: none;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          background: transparent;
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 30px;
          box-sizing: border-box;
          padding: 0 12px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          line-height: normal;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-chip span {
          display: inline-block;
          line-height: normal;
        }
        .filter-chip ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .filter-chip.active {
          background: rgba(76, 175, 80, 0.18);
          border-color: rgba(76, 175, 80, 0.45);
          color: #4caf50;
          font-weight: 600;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 8px 4px 12px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.12);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
        }
        .search-bar:focus-within {
          border-color: rgba(76, 175, 80, 0.55);
        }
        .search-bar ha-icon {
          color: var(--secondary-text-color);
          --mdc-icon-size: 19px;
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          padding: 8px 0;
        }
        .search-input::placeholder {
          color: var(--secondary-text-color);
        }
        .recent-box {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 4px 4px;
        }
        .recent-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .recent-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .results-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 8px;
        }
        .result-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px 8px 8px;
          border-radius: 13px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        ${getNativeRippleSurfaceCss(".result-row:not(.is-skeleton)", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .result-row:has(.row-actions button:hover) > ha-ripple {
          opacity: 0;
        }
        .result-row.is-loading {
          border-color: rgba(76, 175, 80, 0.45);
          background: rgba(76, 175, 80, 0.1);
        }
        .result-main {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .item-thumb {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          object-fit: cover;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.14);
        }
        .item-thumb-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: rgba(76, 175, 80, 0.16);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 21px;
        }
        .item-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .item-title {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .item-sub {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .type-tag {
          display: inline-flex;
          align-items: center;
          height: 18px;
          box-sizing: border-box;
          font-size: 10px;
          font-weight: 600;
          line-height: 1;
          padding: 0 7px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.18);
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .row-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        .mini-action-btn {
          appearance: none;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
        }
        .mini-action-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .mini-action-btn.play {
          background: rgba(76, 175, 80, 0.2);
          color: #4caf50;
        }
        .mini-action-btn.fav-active {
          background: rgba(233, 30, 99, 0.2);
          color: #e91e63;
          --mj-ripple-color: #e91e63;
        }
        ${getNativeRippleSurfaceCss(".mini-action-btn:not(:disabled)", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .lib-toolbar {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .lib-toolbar .filter-row {
          flex: 1;
          min-width: 0;
          padding-right: 4px;
        }
        .lib-toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
          padding-left: 8px;
          border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.22));
        }
        @keyframes mjSkeletonPulse {
          0% { background-position: 180% 0; }
          100% { background-position: -80% 0; }
        }
        @keyframes mjLibItemEnter {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        #lib-body-slot {
          min-height: 360px;
        }
        .skeleton-box {
          background: linear-gradient(
            90deg,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08) 25%,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.16) 50%,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08) 75%
          );
          background-size: 260% 100%;
          animation: mjSkeletonPulse 1.35s ease-in-out infinite;
        }
        .lib-tile.is-skeleton {
          pointer-events: none;
          cursor: default;
        }
        .skeleton-line {
          height: 11px;
          border-radius: 999px;
        }
        .skeleton-line.short {
          width: 62%;
          height: 9px;
          margin-top: 4px;
        }
        .result-row.is-skeleton {
          pointer-events: none;
          cursor: default;
          min-height: 56px;
        }
        .skeleton-thumb {
          width: 42px;
          height: 42px;
          border-radius: 9px;
          flex-shrink: 0;
        }
        .library-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
          gap: 10px;
          margin-top: 4px;
        }
        .lib-tile {
          position: relative;
          display: flex;
          flex-direction: column;
          border-radius: var(--ha-card-border-radius, 12px);
          overflow: hidden;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          cursor: pointer;
          transition: transform 120ms ease, border-color 140ms ease;
        }
        .lib-tile.animate-in,
        .result-row.animate-in {
          animation: mjLibItemEnter 220ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
          animation-delay: calc(var(--stagger-idx, 0) * 18ms);
        }
        .lib-tile.is-loading {
          border-color: rgba(var(--rgb-green-color, 76, 175, 80), 0.5);
        }
        ${getNativeRippleSurfaceCss(".lib-tile:not(.is-skeleton)", { hoverOpacity: "0.06", pressedOpacity: "0.12", includePosition: false })}
        .lib-tile:active {
          transform: scale(0.985);
        }
        .lib-art-box {
          position: relative;
          flex-shrink: 0;
          width: 100%;
          aspect-ratio: 1 / 1;
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .lib-art-box img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          opacity: 0;
          transition: opacity 200ms ease, transform 220ms var(--mj-ease-decelerate, ease-out);
        }
        @media (hover: hover) and (pointer: fine) {
          .lib-tile:not(.is-skeleton):hover .lib-art-box img {
            transform: scale(1.035);
          }
        }
        .item-thumb[data-fade-img] {
          opacity: 0;
          transition: opacity 200ms ease;
        }
        .lib-art-box img.is-loaded,
        .item-thumb[data-fade-img].is-loaded,
        .item-thumb.is-loaded {
          opacity: 1;
        }
        .lib-art-box > ha-icon,
        .lib-fallback ha-icon {
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 36px;
        }
        .lib-loading-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.42);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lib-queue-btn {
          position: absolute;
          top: 6px;
          right: 6px;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.16);
          width: 28px;
          height: 28px;
          padding: 0;
          border-radius: 50%;
          background: rgba(18, 18, 18, 0.78);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease;
        }
        .lib-queue-btn ha-icon {
          color: #ffffff;
          --mdc-icon-size: 15px;
        }
        .lib-queue-btn:hover {
          background: var(--green-color, #4caf50);
        }
        .lib-queue-btn:active {
          transform: scale(0.9);
        }
        .lib-caption {
          padding: 8px 9px;
          min-height: 46px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 2px;
        }
        .lib-name {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .lib-sub {
          font-size: 11px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .speakers-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 6px;
        }
        .speakers-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .speakers-toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .speaker-hint {
          font-size: 12px;
          color: var(--secondary-text-color);
          line-height: 1.35;
          flex: 1;
          min-width: 180px;
        }
        .speaker-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
        }
        .speaker-row.in-group {
          background: rgba(76, 175, 80, 0.1);
          border-color: rgba(76, 175, 80, 0.25);
        }
        .speaker-row.is-pending {
          border-color: rgba(76, 175, 80, 0.45);
        }
        .speaker-row-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .speaker-toggle {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color);
        }
        .speaker-toggle:disabled {
          cursor: default;
        }
        .check-box {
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
        .check-box ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .check-box.checked {
          background: #4caf50;
          color: #0b1f0d;
        }
        .transfer-btn {
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.35);
          background: rgba(76, 175, 80, 0.12);
          color: #4caf50;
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
        }
        .transfer-btn:hover {
          background: rgba(76, 175, 80, 0.24);
        }
        .queue-section-label {
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          color: var(--secondary-text-color);
          margin: 12px 0 6px;
        }
        .queue-section-label:first-child {
          margin-top: 2px;
        }
        .queue-list {
          margin-top: 0;
        }
        .queue-list.is-previous .result-row {
          opacity: 0.72;
        }
        .queue-now-row {
          border-color: rgba(76, 175, 80, 0.32);
          background: rgba(76, 175, 80, 0.1);
        }
        .queue-collapse-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          padding: 4px 0 6px;
          margin: 0;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
        }
        .queue-collapse-btn:hover {
          color: var(--primary-text-color);
        }
        .queue-load-more-wrap {
          display: flex;
          justify-content: center;
          padding: 10px 0 4px;
        }
        .status-msg {
          padding: 20px 12px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .panel-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .text-link-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: #4caf50;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          padding: 2px 4px;
        }
        #panel-slot {
          position: relative;
          isolation: isolate;
          contain: layout style;
          background: var(--ha-card-background, var(--card-background-color));
        }
        .panel-flex {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
          background: var(--ha-card-background, var(--card-background-color));
        }
        .panel-scroll {
          min-height: 0;
        }
        .retry-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 20px 12px;
        }
        @container musiccard (min-width: 640px) {
          ha-card.music-shell {
            padding: 16px;
            gap: 14px;
          }
          .music-body {
            display: grid;
            grid-template-columns: minmax(296px, 348px) minmax(0, 1fr);
            gap: 16px;
            align-items: stretch;
          }
          .music-deck {
            min-height: 544px;
            height: auto;
          }
          .music-browser {
            position: relative;
            min-height: 544px;
            height: auto;
          }
          .music-browser-inner {
            position: absolute;
            inset: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
            overflow: hidden;
          }
          .hero-box {
            min-height: 100%;
            height: auto;
            box-sizing: border-box;
            justify-content: flex-start;
            padding: 14px 16px 16px;
            gap: 12px;
          }
          .hero-top {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 8px;
          }
          .hero-top-actions {
            order: -1;
            width: 100%;
            justify-content: flex-end;
            gap: 4px;
            margin-bottom: 4px;
          }
          .hero-main-click {
            flex-direction: column;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 0;
            margin: 0;
            overflow: visible;
            cursor: default;
          }
          .hero-main-click > ha-ripple {
            display: none;
          }
          .hero-art-slot {
            border-radius: 18px;
            cursor: pointer;
            --mj-ripple-color: var(--primary-text-color);
          }
          .hero-art-slot.has-art {
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34);
          }
          .hero-art-slot > ha-ripple {
            display: block;
          }
          .hero-art,
          .hero-art-fallback {
            width: 168px;
            height: 168px;
            border-radius: 18px;
          }
          .hero-art-fallback {
            --mdc-icon-size: 56px;
          }
          .hero-info {
            align-items: center;
            width: 100%;
          }
          .hero-title {
            font-size: 17px;
            max-width: 100%;
            cursor: pointer;
          }
          .hero-subtitle {
            max-width: 100%;
            cursor: pointer;
          }
          .hero-status-row {
            justify-content: center;
          }
          .volume-row {
            margin-top: auto;
            padding-top: 4px;
          }
          #panel-slot {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }
          .panel-flex {
            flex: 1;
            height: 100%;
            min-height: 0;
            overflow: hidden;
          }
          .panel-scroll {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding-right: 8px;
          }
          .library-grid {
            grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
          }
        }
        @container musiccard (min-width: 960px) {
          .music-body {
            grid-template-columns: minmax(392px, 456px) minmax(0, 1fr);
            gap: 20px;
          }
          .music-deck,
          .music-browser {
            min-height: clamp(560px, calc(100dvh - 250px), 690px);
            height: auto;
          }
          .hero-box {
            padding: 16px 20px 18px;
            gap: 14px;
          }
          .hero-top {
            gap: 10px;
          }
          .hero-top-actions {
            margin-bottom: 4px;
          }
          .hero-main-click {
            gap: 12px;
          }
          .hero-art,
          .hero-art-fallback {
            width: clamp(160px, 23dvh, 224px);
            height: clamp(160px, 23dvh, 224px);
          }
          .hero-title {
            font-size: 18px;
          }
        }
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
            if (FAILED_ARTWORK_URLS.size > 150) {
              FAILED_ARTWORK_URLS.clear();
            }
            FAILED_ARTWORK_URLS.add(src);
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
      this.shadowRoot.getElementById("rooms-slot").innerHTML = "";
      this.shadowRoot.getElementById("hero-slot").innerHTML = `<div class="status-msg">${escapeHtml(
        translate("player.no_players", language)
      )}</div>`;
      this.shadowRoot.getElementById("tabs-slot").innerHTML = "";
      this.shadowRoot.getElementById("panel-slot").innerHTML = "";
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
        }
      } else if (this._activeTab === "speakers") {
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
    const queueCurrentFav =
      this._queueEntityId === (speaker.groupLeaderId || speaker.entityId) &&
      doesQueueMatchSpeaker(this._queueData, speaker) &&
      this._queueData?.current_item?.media_item?.favorite === true;
    const isCurrentFavorited = Boolean(
      hasFavoriteTrack && (queueCurrentFav || isTrackLocallyFavorited(trackFavKey))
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
          <div class="hero-main-click" id="hero-more-info" role="button" tabindex="0" aria-label="${escapeHtml(translate("player.more_info", language))}">
            <ha-ripple></ha-ripple>
            <span class="hero-art-slot ${displayArt ? "has-art" : ""}">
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
      this._hass?.callService("media_player", "turn_off", { entity_id: speaker.entityId });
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
        supportsPause: true,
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
      this._hass?.callService("media_player", "media_previous_track", {
        entity_id: speaker.entityId,
      });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-next-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._hass?.callService("media_player", "media_next_track", { entity_id: speaker.entityId });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-shuffle-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._hass?.callService("media_player", "shuffle_set", {
        entity_id: speaker.entityId,
        shuffle: !speaker.shuffle,
      });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-repeat-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      const nextRepeat = speaker.repeat === "off" ? "all" : speaker.repeat === "all" ? "one" : "off";
      this._hass?.callService("media_player", "repeat_set", {
        entity_id: speaker.entityId,
        repeat: nextRepeat,
      });
      scheduleQueueRefreshIfOpen();
    });

    slot.querySelector("#hero-mute-btn")?.addEventListener("click", () => {
      triggerHaptic("light");
      this._hass?.callService("media_player", "volume_mute", {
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
        this._hass?.callService("media_player", "media_seek", {
          entity_id: speaker.entityId,
          seek_position: Number(pos),
        });
      },
      onDragEnd: () => {
        this._isDraggingSlider = false;
      },
    });

    const volSlider = slot.querySelector("#hero-volume-slider");
    const volPctEl = slot.querySelector("#hero-volume-pct");
    const sendHeroVolume = (percent) => {
      const normalized = Math.max(0, Math.min(1, Number(percent) / 100));
      this._hass?.callService("media_player", "volume_set", {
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
    const types = [
      { id: "all", label: translate("type.all", language) },
      { id: "track", label: translate("type.track", language) },
      { id: "album", label: translate("type.album", language) },
      { id: "artist", label: translate("type.artist", language) },
      { id: "playlist", label: translate("type.playlist", language) },
      { id: "radio", label: translate("type.radio", language) },
      { id: "podcast", label: translate("type.podcast", language) },
    ];
    slot.innerHTML = `
      <div class="panel-flex">
        <div class="search-bar">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="search-input"
            id="music-search-input"
            value="${escapeHtml(this._searchQuery)}"
            placeholder="${escapeHtml(translate("search.placeholder", language))}"
            autocomplete="off"
          />
          <button type="button" class="mini-action-btn" id="music-search-clear" style="${this._searchQuery ? "" : "display:none;"}" aria-label="${escapeHtml(translate("search.clear", language))}">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
          <button type="button" class="mini-action-btn play" id="music-search-submit" title="${escapeHtml(translate("search.button", language))}" aria-label="${escapeHtml(translate("search.button", language))}">
            <ha-icon icon="mdi:arrow-right"></ha-icon>
          </button>
        </div>
        <div class="filter-row" id="search-filters">
          ${types
            .map(
              (typeDef) => `
                <button type="button" class="filter-chip ${this._searchTypeFilter === typeDef.id ? "active" : ""}" data-search-type="${typeDef.id}">
                  <ha-ripple></ha-ripple>
                  <span>${escapeHtml(typeDef.label)}</span>
                </button>
              `
            )
            .join("")}
          <button type="button" class="filter-chip ${this._searchLibraryOnly ? "active" : ""}" id="search-lib-only-btn">
            <ha-ripple></ha-ripple>
            <ha-icon icon="${this._searchLibraryOnly ? "mdi:check" : "mdi:bookshelf"}"></ha-icon>
            <span>${escapeHtml(translate("search.library_only", language))}</span>
          </button>
        </div>
        <div class="panel-scroll" id="search-results-slot"></div>
      </div>
    `;

    const inputEl = slot.querySelector("#music-search-input");
    const clearBtn = slot.querySelector("#music-search-clear");
    this._bindHorizontalOverflowFade(slot.querySelector("#search-filters"));

    inputEl?.addEventListener("input", () => {
      this._searchQuery = inputEl.value;
      if (clearBtn) {
        clearBtn.style.display = this._searchQuery ? "" : "none";
      }
      if (this._searchDebounceTimer !== null) {
        window.clearTimeout(this._searchDebounceTimer);
      }
      if (this._searchQuery.trim().length >= 2) {
        this._searchDebounceTimer = window.setTimeout(() => {
          this._searchDebounceTimer = null;
          this._runSearch(inputEl.value);
        }, 450);
      } else if (!this._searchQuery.trim()) {
        this._runSearch("");
      }
    });

    inputEl?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        if (this._searchDebounceTimer !== null) {
          window.clearTimeout(this._searchDebounceTimer);
          this._searchDebounceTimer = null;
        }
        this._runSearch(inputEl.value);
      }
    });

    clearBtn?.addEventListener("click", () => {
      triggerHaptic("selection");
      if (inputEl) {
        inputEl.value = "";
        inputEl.focus();
      }
      this._runSearch("");
    });

    slot.querySelector("#music-search-submit")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._runSearch(inputEl ? inputEl.value : this._searchQuery);
    });

    slot.querySelectorAll("[data-search-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextType = btn.getAttribute("data-search-type");
        if (!nextType || nextType === this._searchTypeFilter) {
          return;
        }
        triggerHaptic("selection");
        this._searchTypeFilter = nextType;
        slot.querySelectorAll("[data-search-type]").forEach((chip) => {
          chip.classList.toggle("active", chip.getAttribute("data-search-type") === nextType);
        });
        if (this._searchQuery.trim()) {
          this._runSearch(this._searchQuery);
        }
      });
    });

    slot.querySelector("#search-lib-only-btn")?.addEventListener("click", (event) => {
      triggerHaptic("selection");
      this._searchLibraryOnly = !this._searchLibraryOnly;
      const btn = event.currentTarget;
      btn.classList.toggle("active", this._searchLibraryOnly);
      const iconEl = btn.querySelector("ha-icon");
      if (iconEl) {
        iconEl.setAttribute("icon", this._searchLibraryOnly ? "mdi:check" : "mdi:bookshelf");
      }
      if (this._searchQuery.trim()) {
        this._runSearch(this._searchQuery);
      }
    });

    this._renderSearchResultsOnly();
  }

  _renderSearchResultsOnly() {
    const resultsSlot = this.shadowRoot?.getElementById("search-results-slot");
    if (!resultsSlot) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    if (this._searchLoading) {
      resultsSlot.innerHTML = this._buildLibrarySkeletonHtml("list", 6);
      return;
    }
    if (this._searchError) {
      resultsSlot.innerHTML = `<div class="status-msg">${escapeHtml(this._searchError)}</div>`;
      return;
    }
    if (!this._searchHasRun) {
      if (this._recentSearches.length > 0) {
        resultsSlot.innerHTML = `
          <div class="recent-box">
            <div class="recent-header">
              <span>${escapeHtml(translate("search.recent_title", language))}</span>
              <button type="button" class="text-link-btn" id="clear-recent-btn">${escapeHtml(translate("search.clear_recent", language))}</button>
            </div>
            <div class="recent-chips">
              ${this._recentSearches
                .map(
                  (recentQuery) => `
                    <button type="button" class="filter-chip" data-recent-query="${escapeHtml(recentQuery)}">
                      <ha-icon icon="mdi:history"></ha-icon>
                      <span>${escapeHtml(recentQuery)}</span>
                    </button>
                  `
                )
                .join("")}
            </div>
          </div>
        `;
        resultsSlot.querySelector("#clear-recent-btn")?.addEventListener("click", () => {
          triggerHaptic("selection");
          this._recentSearches = [];
          writeJsonStorage(RECENT_SEARCHES_STORAGE_KEY, []);
          this._renderSearchResultsOnly();
        });
        resultsSlot.querySelectorAll("[data-recent-query]").forEach((chip) => {
          chip.addEventListener("click", () => {
            const q = chip.getAttribute("data-recent-query") || "";
            if (!q) {
              return;
            }
            triggerHaptic("selection");
            const inputEl = this.shadowRoot?.getElementById("music-search-input");
            const clearBtn = this.shadowRoot?.getElementById("music-search-clear");
            if (inputEl) {
              inputEl.value = q;
            }
            if (clearBtn) {
              clearBtn.style.display = "";
            }
            this._runSearch(q);
          });
        });
      } else {
        resultsSlot.innerHTML = `<div class="status-msg">${escapeHtml(translate("search.empty_prompt", language))}</div>`;
      }
      return;
    }
    if (this._searchResults.length === 0) {
      resultsSlot.innerHTML = `<div class="status-msg">${escapeHtml(translate("search.no_results", language))}</div>`;
      return;
    }

    const pendingUri = this._pendingPlayback?.uri || "";
    resultsSlot.innerHTML = `
      <div class="results-list">
        ${this._searchResults
          .map((item, idx) => {
            const typeBadge = translate(`badge.${item.mediaType}`, language);
            const fallbackIcon = resolveMediaTypeIcon(item.mediaType);
            const isItemLoading = Boolean(pendingUri && pendingUri === item.uri);
            const staggerIdx = Math.min(idx, 10);
            return `
              <div class="result-row animate-in ${isItemLoading ? "is-loading" : ""}" data-item-uri="${escapeHtml(item.uri || "")}" style="--stagger-idx:${staggerIdx};">
                <ha-ripple></ha-ripple>
                <div class="result-main" data-play-idx="${idx}">
                  ${
                    item.image
                      ? `<img class="item-thumb" src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async" data-fade-img="1" data-fallback-icon="${fallbackIcon}" data-fallback-class="item-thumb-icon" />`
                      : `<span class="item-thumb-icon"><ha-icon icon="${fallbackIcon}"></ha-icon></span>`
                  }
                  <div class="item-text">
                    <div class="item-title">${escapeHtml(item.name)}</div>
                    <div class="item-sub">
                      <span class="type-tag">${escapeHtml(typeBadge)}</span>
                      ${item.subtitle ? `<span>${escapeHtml(item.subtitle)}</span>` : ""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${idx}" data-enqueue="replace" title="${escapeHtml(translate("action.play_now", language))}" aria-label="${escapeHtml(translate("action.play_now", language))}">
                    ${isItemLoading ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${idx}" data-enqueue="next" title="${escapeHtml(translate("action.play_next", language))}" aria-label="${escapeHtml(translate("action.play_next", language))}">
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${idx}" data-enqueue="add" title="${escapeHtml(translate("action.add_queue", language))}" aria-label="${escapeHtml(translate("action.add_queue", language))}">
                    <ha-icon icon="mdi:playlist-plus"></ha-icon>
                  </button>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    this._attachImgFallbacks(resultsSlot);

    resultsSlot.querySelectorAll("[data-play-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        const item = this._searchResults[Number(el.getAttribute("data-play-idx"))];
        if (item) {
          this._playItem(item, "replace");
        }
      });
    });

    resultsSlot.querySelectorAll("[data-action-idx]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const item = this._searchResults[Number(btn.getAttribute("data-action-idx"))];
        const enqueue = btn.getAttribute("data-enqueue") || "replace";
        if (item) {
          this._playItem(item, enqueue);
        }
      });
    });
  }

  _renderLibraryTab(slot, language) {
    const categories = [
      { id: "playlist", label: translate("type.playlist", language), icon: "mdi:playlist-music" },
      { id: "radio", label: translate("type.radio", language), icon: "mdi:radio" },
      { id: "album", label: translate("type.album", language), icon: "mdi:album" },
      { id: "track", label: translate("type.track", language), icon: "mdi:music-note" },
      { id: "artist", label: translate("type.artist", language), icon: "mdi:account-music" },
      { id: "podcast", label: translate("type.podcast", language), icon: "mdi:podcast" },
    ];
    const cacheKey = this._getLibraryCacheKey();
    const items = this._libraryCache.get(cacheKey) || [];
    const pendingUri = this._pendingPlayback?.uri || "";

    let bodyHtml = "";
    if (this._libraryLoading) {
      bodyHtml = this._buildLibrarySkeletonHtml(
        this._libraryViewMode,
        this._libraryViewMode === "list" ? 7 : 8
      );
    } else if (this._libraryError) {
      bodyHtml = `
        <div class="retry-wrap">
          <div class="status-msg" style="padding:0;">${escapeHtml(this._libraryError)}</div>
          <button type="button" class="filter-chip active" id="lib-retry-btn">
            <ha-icon icon="mdi:refresh"></ha-icon>
            <span>${escapeHtml(translate("library.retry", language))}</span>
          </button>
        </div>
      `;
    } else if (items.length === 0) {
      bodyHtml = `<div class="status-msg">${escapeHtml(translate("library.empty", language))}</div>`;
    } else if (this._libraryViewMode === "list") {
      bodyHtml = `
        <div class="results-list" style="margin-top:4px;">
          ${items
            .map((item, idx) => {
              const fallbackIcon = resolveMediaTypeIcon(item.mediaType);
              const isItemLoading = Boolean(pendingUri && pendingUri === item.uri);
              const staggerIdx = Math.min(idx, 10);
              return `
                <div class="result-row animate-in ${isItemLoading ? "is-loading" : ""}" data-item-uri="${escapeHtml(item.uri || "")}" style="--stagger-idx:${staggerIdx};">
                  <ha-ripple></ha-ripple>
                  <div class="result-main" data-lib-idx="${idx}">
                    ${
                      item.image
                        ? `<img class="item-thumb" src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async" data-fade-img="1" data-fallback-icon="${fallbackIcon}" data-fallback-class="item-thumb-icon" />`
                        : `<span class="item-thumb-icon"><ha-icon icon="${fallbackIcon}"></ha-icon></span>`
                    }
                    <div class="item-text">
                      <div class="item-title">${escapeHtml(item.name)}</div>
                      ${item.subtitle ? `<div class="item-sub">${escapeHtml(item.subtitle)}</div>` : ""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${idx}" data-enqueue="replace" title="${escapeHtml(translate("action.play_now", language))}" aria-label="${escapeHtml(translate("action.play_now", language))}">
                      ${isItemLoading ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${idx}" data-enqueue="next" title="${escapeHtml(translate("action.play_next", language))}" aria-label="${escapeHtml(translate("action.play_next", language))}">
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${idx}" data-enqueue="add" title="${escapeHtml(translate("action.add_queue", language))}" aria-label="${escapeHtml(translate("action.add_queue", language))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="library-grid">
          ${items
            .map((item, idx) => {
              const fallbackIcon = resolveMediaTypeIcon(item.mediaType);
              const isItemLoading = Boolean(pendingUri && pendingUri === item.uri);
              const staggerIdx = Math.min(idx, 10);
              return `
                <div class="lib-tile animate-in ${isItemLoading ? "is-loading" : ""}" data-lib-idx="${idx}" data-item-uri="${escapeHtml(item.uri || "")}" style="--stagger-idx:${staggerIdx};">
                  <ha-ripple></ha-ripple>
                  <div class="lib-art-box">
                    ${
                      item.image
                        ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async" data-fallback-icon="${fallbackIcon}" data-fallback-class="lib-fallback" />`
                        : `<ha-icon icon="${fallbackIcon}"></ha-icon>`
                    }
                    ${
                      isItemLoading
                        ? `<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>`
                        : ""
                    }
                    <button type="button" class="lib-queue-btn" data-lib-queue-idx="${idx}" title="${escapeHtml(translate("action.add_queue", language))}" aria-label="${escapeHtml(translate("action.add_queue", language))}">
                      <ha-icon icon="mdi:playlist-plus"></ha-icon>
                    </button>
                  </div>
                  <div class="lib-caption">
                    <div class="lib-name">${escapeHtml(item.name)}</div>
                    ${item.subtitle ? `<div class="lib-sub">${escapeHtml(item.subtitle)}</div>` : ""}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    const nextViewToggleLabel =
      this._libraryViewMode === "grid"
        ? translate("library.view_list", language)
        : translate("library.view_grid", language);
    const nextViewToggleIcon =
      this._libraryViewMode === "grid" ? "mdi:view-list" : "mdi:view-grid";
    const favoritesLabel = translate("library.favorites", language);

    let rootEl = slot.querySelector("#lib-panel-root");
    if (!rootEl || rootEl.getAttribute("data-lang") !== language) {
      slot.innerHTML = `
        <div class="panel-flex" id="lib-panel-root" data-lang="${escapeHtml(language)}">
          <div class="lib-toolbar">
            <div class="filter-row" id="lib-filter-row">
              ${categories
                .map(
                  (cat) => `
                    <button type="button" class="filter-chip ${this._libraryMediaType === cat.id ? "active" : ""}" data-lib-type="${cat.id}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${cat.icon}"></ha-icon>
                      <span>${escapeHtml(cat.label)}</span>
                    </button>
                  `
                )
                .join("")}
            </div>
            <div class="lib-toolbar-actions">
              <button
                type="button"
                class="mini-action-btn ${this._libraryFavoritesOnly ? "fav-active" : ""}"
                id="lib-fav-btn"
                aria-pressed="${this._libraryFavoritesOnly ? "true" : "false"}"
                aria-label="${escapeHtml(favoritesLabel)}"
                title="${escapeHtml(favoritesLabel)}"
              >
                <ha-icon icon="${this._libraryFavoritesOnly ? "mdi:heart" : "mdi:heart-outline"}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${escapeHtml(nextViewToggleLabel)}" title="${escapeHtml(nextViewToggleLabel)}">
                <ha-icon icon="${nextViewToggleIcon}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${escapeHtml(translate("library.refresh", language))}" title="${escapeHtml(translate("library.refresh", language))}">
                <ha-icon icon="mdi:refresh"></ha-icon>
              </button>
            </div>
          </div>
          <div class="panel-scroll" id="lib-body-slot"></div>
        </div>
      `;
      rootEl = slot.querySelector("#lib-panel-root");

      const filterRow = rootEl?.querySelector("#lib-filter-row");
      if (filterRow) {
        this._bindHorizontalOverflowFade(filterRow);
      }

      rootEl?.querySelectorAll("[data-lib-type]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextType = btn.getAttribute("data-lib-type");
          if (!nextType || nextType === this._libraryMediaType) {
            return;
          }
          triggerHaptic("selection");
          this._libraryMediaType = nextType;
          this._libraryAutoRetries = 0;
          this._libraryError = "";
          this._libraryErrorMissingEntry = false;
          this._loadLibrary(false);
        });
      });

      rootEl?.querySelector("#lib-fav-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._libraryFavoritesOnly = !this._libraryFavoritesOnly;
        this._libraryAutoRetries = 0;
        this._libraryError = "";
        this._libraryErrorMissingEntry = false;
        this._loadLibrary(false);
      });

      rootEl?.querySelector("#lib-view-toggle-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._libraryViewMode = this._libraryViewMode === "grid" ? "list" : "grid";
        try {
          window.localStorage.setItem(LIBRARY_VIEW_STORAGE_KEY, this._libraryViewMode);
        } catch {
          // Ignore storage write errors.
        }
        this._renderActivePanel();
      });

      rootEl?.querySelector("#lib-refresh-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._loadLibrary(true);
      });
    } else {
      rootEl.querySelectorAll("[data-lib-type]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-lib-type") === this._libraryMediaType);
      });
      const favBtn = rootEl.querySelector("#lib-fav-btn");
      if (favBtn) {
        favBtn.classList.toggle("fav-active", this._libraryFavoritesOnly);
        favBtn.setAttribute("aria-pressed", this._libraryFavoritesOnly ? "true" : "false");
        const favIcon = favBtn.querySelector("ha-icon");
        if (favIcon) {
          favIcon.setAttribute("icon", this._libraryFavoritesOnly ? "mdi:heart" : "mdi:heart-outline");
        }
      }
      const viewBtn = rootEl.querySelector("#lib-view-toggle-btn");
      if (viewBtn) {
        viewBtn.setAttribute("aria-label", nextViewToggleLabel);
        viewBtn.setAttribute("title", nextViewToggleLabel);
        const viewIcon = viewBtn.querySelector("ha-icon");
        if (viewIcon) {
          viewIcon.setAttribute("icon", nextViewToggleIcon);
        }
      }
    }

    const bodySlot = rootEl?.querySelector("#lib-body-slot");
    if (!bodySlot) {
      return;
    }
    const prevKey = bodySlot.getAttribute("data-cache-key") || "";
    const prevScrollTop = prevKey === cacheKey ? bodySlot.scrollTop : 0;
    bodySlot.setAttribute("data-cache-key", cacheKey);
    bodySlot.innerHTML = bodyHtml;
    bodySlot.scrollTop = prevScrollTop;

    this._attachImgFallbacks(bodySlot);

    bodySlot.querySelector("#lib-retry-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._loadLibrary(true);
    });

    bodySlot.querySelectorAll("[data-lib-idx]").forEach((tile) => {
      tile.addEventListener("click", () => {
        const item = items[Number(tile.getAttribute("data-lib-idx"))];
        if (item) {
          this._playItem(item, "replace");
        }
      });
    });

    bodySlot.querySelectorAll("[data-lib-action-idx]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const item = items[Number(btn.getAttribute("data-lib-action-idx"))];
        const enqueue = btn.getAttribute("data-enqueue") || "replace";
        if (item) {
          this._playItem(item, enqueue);
        }
      });
    });

    bodySlot.querySelectorAll("[data-lib-queue-idx]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const item = items[Number(btn.getAttribute("data-lib-queue-idx"))];
        if (item) {
          this._playItem(item, "add");
        }
      });
    });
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
    writeJsonStorage(SPEAKER_ORDER_STORAGE_KEY, orderedIds);
    triggerHaptic("selection");
    this._lastRoomsSig = "";
    this._lastSpeakersSig = "";
    this._renderAll(true);
  }

  _renderSpeakersTab(slot, language) {
    const previousScrollTop = slot.querySelector(".panel-scroll")?.scrollTop || 0;
    const speakers = this._discoverSpeakers();
    const activeSpeaker = this._pickSelectedSpeaker(speakers);
    if (!activeSpeaker) {
      slot.innerHTML = "";
      return;
    }

    for (const timerId of this._speakerVolumeTimers) {
      window.clearTimeout(timerId);
    }
    this._speakerVolumeTimers.clear();

    const leaderId = activeSpeaker.groupLeaderId || activeSpeaker.entityId;
    const memberSet = new Set(
      activeSpeaker.groupMembers.length > 0 ? activeSpeaker.groupMembers : [activeSpeaker.entityId]
    );

    slot.innerHTML = `
      <div class="panel-flex">
        <div class="speakers-toolbar">
          <div class="speaker-hint">${escapeHtml(
            translate("speakers.group_hint", language, { name: activeSpeaker.friendlyName })
          )}</div>
          <div class="speakers-toolbar-actions">
            ${
              this._reorderMode && this._customSpeakerOrder.length > 0
                ? `
                  <button type="button" class="filter-chip" id="speakers-reset-order-btn">
                    <ha-icon icon="mdi:restore"></ha-icon>
                    <span>${escapeHtml(translate("speakers.reorder_reset", language))}</span>
                  </button>
                `
                : ""
            }
            ${
              speakers.length > 1
                ? `
                  <button type="button" class="filter-chip ${this._reorderMode ? "active" : ""}" id="speakers-reorder-btn">
                    <ha-icon icon="${this._reorderMode ? "mdi:check" : "mdi:sort"}"></ha-icon>
                    <span>${escapeHtml(
                      translate(this._reorderMode ? "speakers.reorder_done" : "speakers.reorder", language)
                    )}</span>
                  </button>
                `
                : ""
            }
          </div>
        </div>
        <div class="panel-scroll">
          <div class="speakers-list" style="margin-top:0;">
        ${speakers
          .map((speaker, idx) => {
            const isLeader = speaker.entityId === leaderId;
            const isMember = isLeader || memberSet.has(speaker.entityId);
            const isPending = this._pendingGroupPeers.has(speaker.entityId);
            const canTransfer =
              !this._reorderMode &&
              activeSpeaker.isActive &&
              speaker.entityId !== activeSpeaker.entityId &&
              !speaker.isUnavailable;
            const canJoinToggle =
              !this._reorderMode &&
              !isPending &&
              activeSpeaker.supportsGrouping &&
              speaker.supportsGrouping &&
              !isLeader &&
              !speaker.isUnavailable;
            return `
              <div class="speaker-row ${isMember ? "in-group" : ""} ${isPending ? "is-pending" : ""}">
                <div class="speaker-row-top">
                  <button
                    type="button"
                    class="speaker-toggle"
                    data-group-id="${escapeHtml(speaker.entityId)}"
                    data-group-name="${escapeHtml(speaker.friendlyName)}"
                    data-in-group="${isMember ? "1" : "0"}"
                    ${canJoinToggle ? "" : "disabled"}
                  >
                    ${
                      activeSpeaker.supportsGrouping && speaker.supportsGrouping
                        ? `<span class="check-box ${isMember && !isPending ? "checked" : ""}">${
                            isPending
                              ? `<span class="mj-spin-green"></span>`
                              : `<ha-icon icon="${isMember ? "mdi:check" : "mdi:plus"}"></ha-icon>`
                          }</span>`
                        : `<span class="check-box"><ha-icon icon="${escapeHtml(speaker.icon)}"></ha-icon></span>`
                    }
                    <div class="item-text">
                      <div class="item-title">${escapeHtml(speaker.friendlyName)}</div>
                      <div class="item-sub">
                        ${isLeader ? `<span class="type-tag">${escapeHtml(translate("speakers.main", language))}</span>` : ""}
                        <span>${escapeHtml(speaker.title || (speaker.isPlaying ? translate("player.playing", language) : translate("player.idle", language)))}</span>
                      </div>
                    </div>
                  </button>
                  ${
                    this._reorderMode
                      ? `
                        <div class="row-actions">
                          <button type="button" class="mini-action-btn" data-move-idx="${idx}" data-move-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="${escapeHtml(translate("speakers.move_up", language))}">
                            <ha-icon icon="mdi:arrow-up"></ha-icon>
                          </button>
                          <button type="button" class="mini-action-btn" data-move-idx="${idx}" data-move-dir="1" ${idx === speakers.length - 1 ? "disabled" : ""} aria-label="${escapeHtml(translate("speakers.move_down", language))}">
                            <ha-icon icon="mdi:arrow-down"></ha-icon>
                          </button>
                        </div>
                      `
                      : canTransfer
                        ? `
                          <button
                            type="button"
                            class="transfer-btn"
                            data-transfer-id="${escapeHtml(speaker.entityId)}"
                            data-transfer-name="${escapeHtml(speaker.friendlyName)}"
                          >
                            <ha-icon icon="mdi:swap-horizontal"></ha-icon>
                            <span>${escapeHtml(translate("speakers.move_here", language))}</span>
                          </button>
                        `
                        : ""
                  }
                </div>
                ${
                  !this._reorderMode && speaker.supportsVolume && !speaker.isUnavailable
                    ? `
                      <div class="volume-row">
                        <div
                          class="mj-slider-track speaker-vol-slider"
                          role="slider"
                          tabindex="0"
                          aria-valuemin="0"
                          aria-valuemax="100"
                          aria-valuenow="${speaker.volumePercent}"
                          aria-label="${escapeHtml(speaker.friendlyName)}"
                          data-vol-id="${escapeHtml(speaker.entityId)}"
                          data-value="${speaker.volumePercent}"
                          style="--slider-pct:${speaker.volumePercent}%;--slider-ratio:${(speaker.volumePercent / 100).toFixed(4)};"
                        >
                          <div class="mj-slider-rail">
                            <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                          </div>
                        </div>
                        <span class="volume-pct">${speaker.volumePercent}%</span>
                      </div>
                    `
                    : ""
                }
              </div>
            `;
          })
          .join("")}
          </div>
        </div>
      </div>
    `;

    slot.querySelector("#speakers-reorder-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._reorderMode = !this._reorderMode;
      this._lastSpeakersSig = "";
      this._renderActivePanel();
    });

    slot.querySelector("#speakers-reset-order-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._customSpeakerOrder = [];
      writeJsonStorage(SPEAKER_ORDER_STORAGE_KEY, []);
      this._lastRoomsSig = "";
      this._lastSpeakersSig = "";
      this._renderAll(true);
    });

    slot.querySelectorAll("[data-move-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fromIdx = Number(btn.getAttribute("data-move-idx"));
        const dir = Number(btn.getAttribute("data-move-dir"));
        this._moveSpeakerOrder(speakers, fromIdx, dir);
      });
    });

    slot.querySelectorAll(".speaker-toggle:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", () => {
        const peerId = btn.getAttribute("data-group-id");
        const peerName = btn.getAttribute("data-group-name") || peerId;
        const inGroup = btn.getAttribute("data-in-group") === "1";
        if (!peerId || !this._hass || this._pendingGroupPeers.has(peerId)) {
          return;
        }
        triggerHaptic("light");
        this._pendingGroupPeers.set(peerId, {
          targetInGroup: !inGroup,
          startedAt: Date.now(),
        });
        this._lastSpeakersSig = "";
        this._renderActivePanel();
        if (inGroup) {
          clearPlayerActivityHistory(peerId);
        }
        const actionPromise = inGroup
          ? this._hass.callService("media_player", "unjoin", { entity_id: peerId })
          : this._hass.callService("media_player", "join", {
              entity_id: leaderId,
              group_members: [peerId],
            });
        Promise.resolve(actionPromise)
          .then(() => {
            if (inGroup) {
              clearPlayerActivityHistory(peerId);
            }
          })
          .catch(() => {
            this._pendingGroupPeers.delete(peerId);
            this._lastSpeakersSig = "";
            this._renderActivePanel();
            this._showToast(translate("speakers.group_error", language, { name: peerName }));
          });
      });
    });

    slot.querySelectorAll(".transfer-btn").forEach((btn) => {
      btn.addEventListener("click", async (event) => {
        event.stopPropagation();
        const targetId = btn.getAttribute("data-transfer-id");
        const targetName = btn.getAttribute("data-transfer-name") || targetId;
        if (!targetId || !this._hass) {
          return;
        }
        triggerHaptic("medium");
        try {
          const originSpeakerId = activeSpeaker.entityId;
          clearPlayerActivityHistory(originSpeakerId);
          await this._hass.callService("music_assistant", "transfer_queue", {
            entity_id: targetId,
            source_player: originSpeakerId,
            auto_play: true,
          });
          clearPlayerActivityHistory(originSpeakerId);
          if (!this.isConnected) {
            return;
          }
          if (!this._selectedEntityId || this._selectedEntityId === originSpeakerId) {
            this._selectedEntityId = targetId;
          }
          try {
            window.localStorage.setItem(SELECTED_PLAYER_STORAGE_KEY, targetId);
          } catch {
            // Ignore storage errors.
          }
          this._showToast(translate("speakers.transfer_ok", language, { name: targetName }));
          this._renderAll(true);
        } catch {
          if (this.isConnected) {
            this._showToast(translate("speakers.transfer_error", language, { name: targetName }));
          }
        }
      });
    });

    slot.querySelectorAll(".speaker-vol-slider").forEach((slider) => {
      const entityId = slider.getAttribute("data-vol-id");
      const pctEl = slider.parentElement?.querySelector(".volume-pct");
      let commitTimer = null;
      const sendVol = (pct) => {
        if (!this.isConnected) {
          return;
        }
        const normalized = Math.max(0, Math.min(1, Number(pct) / 100));
        this._hass?.callService("media_player", "volume_set", {
          entity_id: entityId,
          volume_level: Number(normalized.toFixed(2)),
        });
      };
      bindAxisLockedSlider(slider, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingSlider = true;
        },
        onInput: (pct) => {
          if (pctEl) {
            pctEl.textContent = `${pct}%`;
          }
          if (commitTimer === null) {
            commitTimer = window.setTimeout(() => {
              this._speakerVolumeTimers.delete(commitTimer);
              commitTimer = null;
              sendVol(Number(slider.getAttribute("data-value") ?? pct));
            }, 120);
            this._speakerVolumeTimers.add(commitTimer);
          }
        },
        onCommit: (pct) => {
          if (commitTimer !== null) {
            window.clearTimeout(commitTimer);
            this._speakerVolumeTimers.delete(commitTimer);
            commitTimer = null;
          }
          sendVol(pct);
        },
        onDragEnd: () => {
          this._isDraggingSlider = false;
        },
      });
    });

    if (previousScrollTop > 0) {
      const nextScrollEl = slot.querySelector(".panel-scroll");
      if (nextScrollEl) {
        nextScrollEl.scrollTop = previousScrollTop;
      }
    }
  }

  _renderQueueTab(slot, language) {
    const existingScrollEl = slot.querySelector(".panel-scroll");
    const previousScrollTop = existingScrollEl ? existingScrollEl.scrollTop : 0;

    if (this._queueLoading) {
      slot.innerHTML = this._buildLibrarySkeletonHtml("list", 6);
      return;
    }
    if (this._queueError) {
      slot.innerHTML = `
        <div class="status-msg">
          <div>${escapeHtml(this._queueError)}</div>
          <div style="margin-top: 12px;">
            <button type="button" class="filter-chip" id="queue-retry-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${escapeHtml(translate("library.retry", language))}</span>
            </button>
          </div>
        </div>
      `;
      slot.querySelector("#queue-retry-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._loadQueue(true);
      });
      return;
    }
    const activeSpeaker = this._pickSelectedSpeaker(this._discoverSpeakers());
    const queueData = this._queueData;
    const isQueueAligned = Boolean(queueData) && doesQueueMatchSpeaker(queueData, activeSpeaker);
    const currentItem = isQueueAligned ? queueData?.current_item || null : null;
    const nextItem = isQueueAligned ? queueData?.next_item || null : null;
    const totalItems = isQueueAligned ? Number(queueData?.items || 0) : 0;

    let previousItems = [];
    let upcomingItems = [];
    if (isQueueAligned && Array.isArray(queueData?.queue_items) && queueData.queue_items.length > 0) {
      const currentItemId = currentItem?.queue_item_id || "";
      const currentIdx = Number(queueData.current_index ?? -1);
      const queueOffset = Number(queueData.queue_offset ?? 0);
      const matchedCurrentPosition = currentItemId
        ? queueData.queue_items.findIndex((item) => item && item.queue_item_id === currentItemId)
        : -1;

      queueData.queue_items.forEach((item, index) => {
        if (!item) {
          return;
        }
        if (currentItemId && item.queue_item_id === currentItemId) {
          return;
        }
        const absoluteIndex = queueOffset + index;
        if (matchedCurrentPosition < 0 && currentIdx >= 0 && absoluteIndex === currentIdx) {
          return;
        }
        const isBeforeCurrent =
          matchedCurrentPosition >= 0
            ? index < matchedCurrentPosition
            : currentIdx >= 0 && absoluteIndex < currentIdx;
        if (isBeforeCurrent) {
          previousItems.push(item);
        } else {
          upcomingItems.push(item);
        }
      });

      if (upcomingItems.length === 0 && nextItem) {
        upcomingItems = [nextItem];
      }
    } else if (nextItem) {
      upcomingItems = [nextItem];
    }

    const loadedEnd = Number(
      queueData?.queue_loaded_end ??
        Number(queueData?.queue_offset ?? 0) +
          (Array.isArray(queueData?.queue_items) ? queueData.queue_items.length : 0)
    );
    const getQueueFields = this._hass?.services?.music_assistant?.get_queue?.fields || {};
    const remainingToLoad =
      isQueueAligned &&
      getQueueFields.limit &&
      getQueueFields.offset &&
      totalItems > loadedEnd &&
      Array.isArray(queueData?.queue_items) &&
      queueData.queue_items.length > 0
        ? totalItems - loadedEnd
        : 0;

    const clickableQueueItems = [];
    const pendingUri =
      this._pendingPlayback &&
      activeSpeaker &&
      this._pendingPlayback.speakerId === activeSpeaker.entityId
        ? this._pendingPlayback.uri
        : "";
    const renderTrackRow = ({
      image,
      title,
      subtitle,
      duration,
      rowClass = "",
      queueIdx = -1,
      isLoadingRow = false,
    }) => {
      const isClickable = queueIdx >= 0;
      return `
      <div class="result-row ${rowClass} ${isLoadingRow ? "is-loading" : ""}">
        ${isClickable ? "<ha-ripple></ha-ripple>" : ""}
        <div
          class="result-main"
          ${
            isClickable
              ? `data-queue-play-idx="${queueIdx}" role="button" tabindex="0" aria-label="${escapeHtml(translate("action.play_now", language))}: ${escapeHtml(title)}"`
              : `style="cursor:default;"`
          }
        >
          ${
            image
              ? `<img class="item-thumb" src="${escapeHtml(image)}" alt="" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`
              : `<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>`
          }
          <div class="item-text">
            <div class="item-title">${escapeHtml(title)}</div>
            <div class="item-sub">${escapeHtml([subtitle, duration > 0 ? formatDuration(duration) : ""].filter(Boolean).join(" · "))}</div>
          </div>
        </div>
        ${
          isClickable
            ? `
              <div class="row-actions">
                <button type="button" class="mini-action-btn play" data-queue-play-idx="${queueIdx}" aria-label="${escapeHtml(translate("action.play_now", language))}" ${isLoadingRow ? "disabled" : ""}>
                  ${isLoadingRow ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                </button>
              </div>
            `
            : ""
        }
      </div>
    `;
    };

    const renderQueueItem = (rawItem, rowClass = "", allowClick = true) => {
      if (!rawItem) {
        return "";
      }
      let queueIdx = -1;
      const playable = allowClick ? extractPlayableQueueItem(rawItem) : null;
      if (playable) {
        queueIdx = clickableQueueItems.length;
        clickableQueueItems.push(rawItem);
      }
      const isLoadingRow = Boolean(pendingUri && playable && playable.uri === pendingUri);
      return renderTrackRow({
        image: extractItemImage(rawItem),
        title: extractQueueItemTitle(rawItem),
        subtitle: extractItemSubtitle(rawItem),
        duration: Number(rawItem.duration || rawItem.media_item?.duration || 0),
        rowClass,
        queueIdx,
        isLoadingRow,
      });
    };

    const isExternalSource = isExternalPlaybackSource(activeSpeaker);
    if (isExternalSource || (!isQueueAligned && activeSpeaker?.isActive && activeSpeaker.title)) {
      const liveSubtitle = [activeSpeaker.artist, activeSpeaker.album].filter(Boolean).join(" · ");
      const externalNotice = formatExternalQueueNotice(activeSpeaker, language);
      const nowPlayingExternalHtml = activeSpeaker?.title
        ? `
            <div class="queue-section-label">${escapeHtml(translate("queue.now_playing", language))}</div>
            <div class="results-list queue-list">
              ${renderTrackRow({
                image: activeSpeaker.pictureUrl,
                title: activeSpeaker.title,
                subtitle: liveSubtitle,
                duration: activeSpeaker.mediaDuration,
                rowClass: "queue-now-row",
              })}
            </div>
          `
        : "";
      slot.innerHTML = `
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${escapeHtml(translate("library.refresh", language))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${nowPlayingExternalHtml}
            <div class="status-msg">${escapeHtml(externalNotice)}</div>
          </div>
        </div>
      `;
    } else if (!currentItem && upcomingItems.length === 0 && previousItems.length === 0) {
      slot.innerHTML = `
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint"></span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${escapeHtml(translate("library.refresh", language))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            <div class="status-msg">${escapeHtml(translate("queue.empty", language))}</div>
          </div>
        </div>
      `;
    } else {
      const previousSectionHtml =
        previousItems.length > 0
          ? `
            <button
              type="button"
              class="queue-collapse-btn"
              id="queue-previous-toggle"
              aria-expanded="${this._queueShowPrevious ? "true" : "false"}"
            >
              <ha-icon icon="${this._queueShowPrevious ? "mdi:chevron-down" : "mdi:chevron-right"}"></ha-icon>
              <span>${escapeHtml(translate("queue.previously_played", language, { count: previousItems.length }))}</span>
            </button>
            ${
              this._queueShowPrevious
                ? `<div class="results-list queue-list is-previous">${previousItems.map((item) => renderQueueItem(item)).join("")}</div>`
                : ""
            }
          `
          : "";
      const nowPlayingSectionHtml = currentItem
        ? `
            <div class="queue-section-label">${escapeHtml(translate("queue.now_playing", language))}</div>
            <div class="results-list queue-list">
              ${renderQueueItem(currentItem, "queue-now-row", !activeSpeaker?.isPlaying)}
            </div>
          `
        : "";
      const upNextSectionHtml =
        upcomingItems.length > 0
          ? `
            <div class="queue-section-label">${escapeHtml(translate("queue.up_next", language))}</div>
            <div class="results-list queue-list">
              ${upcomingItems.map((item) => renderQueueItem(item)).join("")}
            </div>
          `
          : "";
      const loadMoreHtml =
        remainingToLoad > 0
          ? `
            <div class="queue-load-more-wrap">
              <button type="button" class="filter-chip" id="queue-load-more-btn" ${this._queueLoadingMore ? "disabled" : ""}>
                <ha-icon icon="${this._queueLoadingMore ? "mdi:loading" : "mdi:playlist-plus"}"></ha-icon>
                <span>${escapeHtml(
                  this._queueLoadingMore
                    ? translate("queue.loading_more", language)
                    : translate("queue.load_more", language, { remaining: remainingToLoad })
                )}</span>
              </button>
            </div>
          `
          : "";

      slot.innerHTML = `
        <div class="panel-flex">
          <div class="panel-header-row">
            <span class="speaker-hint">${
              totalItems > 0 ? escapeHtml(translate("queue.items_count", language, { count: totalItems })) : ""
            }</span>
            <button type="button" class="filter-chip" id="queue-refresh-btn">
              <ha-icon icon="mdi:refresh"></ha-icon>
              <span>${escapeHtml(translate("library.refresh", language))}</span>
            </button>
          </div>
          <div class="panel-scroll">
            ${previousSectionHtml}
            ${nowPlayingSectionHtml}
            ${upNextSectionHtml}
            ${loadMoreHtml}
          </div>
        </div>
      `;
    }

    this._attachImgFallbacks(slot);
    slot.querySelector("#queue-refresh-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._loadQueue(true);
    });
    slot.querySelector("#queue-previous-toggle")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._queueShowPrevious = !this._queueShowPrevious;
      this._renderQueueTab(slot, language);
    });
    slot.querySelector("#queue-load-more-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._loadMoreQueueItems();
    });
    const handleQueuePlay = async (rawIndex) => {
      const targetItem = clickableQueueItems[Number(rawIndex)];
      const speakers = this._discoverSpeakers();
      const latestSpeaker = this._pickSelectedSpeaker(speakers);
      if (!targetItem || !latestSpeaker || !this._hass) {
        return;
      }
      const playable = extractPlayableQueueItem(targetItem);
      if (!playable) {
        return;
      }
      triggerHaptic("light");
      if (this._pendingClearTimer !== null) {
        window.clearTimeout(this._pendingClearTimer);
      }
      this._pendingPlayback = {
        uri: playable.uri,
        title: playable.title || extractQueueItemTitle(targetItem),
        image: extractItemImage(targetItem),
        speakerId: latestSpeaker.entityId,
        previousTitle: latestSpeaker.title || "",
        startedAt: Date.now(),
      };
      this._pendingClearTimer = window.setTimeout(() => {
        this._pendingClearTimer = null;
        this._clearPendingPlayback();
        this._renderAll(true);
      }, 10000);
      this._renderHero(latestSpeaker, speakers, language, true);
      this._renderQueueTab(slot, language);

      const targetEntityId = latestSpeaker.groupLeaderId || latestSpeaker.entityId;
      const playResult = await playQueueTrack(this._hass, targetEntityId, targetItem);
      if (playResult.ok) {
        this._scheduleQueueRefresh(900);
      } else {
        if (this._pendingPlayback?.uri === playable.uri) {
          this._clearPendingPlayback();
        }
        this._renderAll(true);
        this._showToast(
          translate("toast.play_error", language, { player: latestSpeaker.friendlyName })
        );
      }
    };
    slot.querySelectorAll("[data-queue-play-idx]").forEach((playEl) => {
      playEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        handleQueuePlay(playEl.getAttribute("data-queue-play-idx"));
      });
      if (playEl.getAttribute("role") === "button") {
        playEl.addEventListener("keydown", (keyEvent) => {
          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
            keyEvent.preventDefault();
            handleQueuePlay(playEl.getAttribute("data-queue-play-idx"));
          }
        });
      }
    });

    if (previousScrollTop > 0) {
      const nextScrollEl = slot.querySelector(".panel-scroll");
      if (nextScrollEl) {
        nextScrollEl.scrollTop = previousScrollTop;
      }
    }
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
