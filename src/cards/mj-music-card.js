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
  buildSleepTimerMenuItems,
  buildTrackFavoriteKey,
  cleanSpeakerName,
  clearSpeakerSleepTimer,
  ensureFavoriteTracksSynced,
  extractPlayableQueueItem,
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
    "player.sleep_timer": "Sleep timer",
    "player.sleep_timer_min": "{minutes} min",
    "player.sleep_timer_end_track": "End of track",
    "player.sleep_timer_clear": "Cancel sleep timer",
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
    "type.audiobook": "Audiobooks",
    "badge.track": "Track",
    "badge.album": "Album",
    "badge.artist": "Artist",
    "badge.playlist": "Playlist",
    "badge.radio": "Radio",
    "badge.podcast": "Podcast",
    "badge.audiobook": "Audiobook",
    "action.play_now": "Play now",
    "action.view_tracks": "View tracks",
    "action.shuffle_play": "Shuffle play",
    "action.play_next": "Play next",
    "action.replace_next": "Replace up next",
    "action.add_queue": "Add to queue",
    "action.start_radio": "Start radio",
    "action.remove_favorite": "Remove from favorites",
    "action.manage_favorite_in_ma": "Manage favorite in Music Assistant",
    "action.move_up": "Move up",
    "action.move_down": "Move down",
    "action.remove_from_queue": "Remove from queue",
    "action.more_options": "More options",
    "action.manage_in_ma": "Manage in Music Assistant",
    "playlist.back": "Playlists",
    "playlist.tracks_one": "1 track",
    "playlist.tracks_many": "{count} tracks",
    "playlist.loading": "Loading playlist tracks...",
    "playlist.empty": "This playlist has no tracks.",
    "playlist.error": "Could not load playlist tracks.",
    "library.favorites": "Favorites",
    "library.sort": "Sort library",
    "library.sort_default": "Default order",
    "library.sort_last_played": "Recently played",
    "library.sort_recently_added": "Recently added",
    "library.sort_most_played": "Most played",
    "library.sort_name": "Name (A-Z)",
    "library.sort_random": "Random",
    "library.load_more": "Load more",
    "library.loading_more": "Loading more...",
    "library.refresh": "Refresh",
    "library.view_list": "Switch to list view",
    "library.view_grid": "Switch to grid view",
    "library.loading": "Loading library...",
    "library.empty": "No items in this category yet.",
    "library.error": "Could not load library from Music Assistant.",
    "library.retry": "Try again",
    "speakers.group_hint": "Tap speakers to group with {name}, adjust individual volume, or move music.",
    "speakers.drag_hint": "Drag handle to reorder speakers (or Alt + Arrow keys).",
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
    "queue.clear": "Clear",
    "queue.autoplay": "Autoplay",
    "queue.crossfade": "Crossfade",
    "queue.error": "Could not load queue details.",
    "toast.playing": "Starting {title} on {player}...",
    "toast.resuming": "Resuming {title} on {player}...",
    "toast.radio_started": "Starting radio from {title} on {player}.",
    "toast.no_recent_music": "No recent music found to resume.",
    "toast.queued_next": "Playing {title} next on {player}.",
    "toast.queued_add": "Added {title} to queue on {player}.",
    "toast.play_error": "Could not start playback on {player}.",
    "toast.favorite_error": "Could not add track to favorites.",
    "toast.favorite_removed": "Removed {title} from favorites.",
    "toast.removed_from_queue": "Removed {title} from queue.",
    "toast.queue_cleared": "Cleared playback queue.",
    "toast.queue_moved": "Updated queue order.",
    "toast.sleep_timer_set": "Sleep timer set ({label}).",
    "toast.sleep_timer_cleared": "Sleep timer cancelled.",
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
    "player.sleep_timer": "Søvntimer",
    "player.sleep_timer_min": "{minutes} min",
    "player.sleep_timer_end_track": "Slut på nummer",
    "player.sleep_timer_clear": "Annullér søvntimer",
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
    "type.audiobook": "Lydbøger",
    "badge.track": "Nummer",
    "badge.album": "Album",
    "badge.artist": "Kunstner",
    "badge.playlist": "Playliste",
    "badge.radio": "Radio",
    "badge.podcast": "Podcast",
    "badge.audiobook": "Lydbog",
    "action.play_now": "Afspil nu",
    "action.view_tracks": "Vis numre",
    "action.shuffle_play": "Afspil blandet",
    "action.play_next": "Afspil næste",
    "action.replace_next": "Erstat næste i kø",
    "action.add_queue": "Tilføj til kø",
    "action.start_radio": "Start radio",
    "action.remove_favorite": "Fjern fra favoritter",
    "action.manage_favorite_in_ma": "Administrér favorit i Music Assistant",
    "action.move_up": "Flyt op",
    "action.move_down": "Flyt ned",
    "action.remove_from_queue": "Fjern fra kø",
    "action.more_options": "Flere handlinger",
    "action.manage_in_ma": "Administrér i Music Assistant",
    "playlist.back": "Playlister",
    "playlist.tracks_one": "1 nummer",
    "playlist.tracks_many": "{count} numre",
    "playlist.loading": "Indlæser numre i playliste...",
    "playlist.empty": "Denne playliste har ingen numre.",
    "playlist.error": "Kunne ikke indlæse numre i playlisten.",
    "library.favorites": "Favoritter",
    "library.sort": "Sortér bibliotek",
    "library.sort_default": "Standard",
    "library.sort_last_played": "Senest afspillet",
    "library.sort_recently_added": "Senest tilføjet",
    "library.sort_most_played": "Mest afspillet",
    "library.sort_name": "Navn (A-Å)",
    "library.sort_random": "Tilfældig",
    "library.load_more": "Indlæs flere",
    "library.loading_more": "Indlæser flere...",
    "library.refresh": "Opdater",
    "library.view_list": "Skift til listevisning",
    "library.view_grid": "Skift til gittervisning",
    "library.loading": "Indlæser bibliotek...",
    "library.empty": "Ingen elementer i denne kategori endnu.",
    "library.error": "Kunne ikke indlæse bibliotek fra Music Assistant.",
    "library.retry": "Prøv igen",
    "speakers.group_hint": "Tryk på højttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.",
    "speakers.drag_hint": "Træk i håndtaget for at sortere højttalere (eller Alt + piletaster).",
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
    "queue.clear": "Ryd",
    "queue.autoplay": "Autoafspil",
    "queue.crossfade": "Crossfade",
    "queue.error": "Kunne ikke hente kødetaljer.",
    "toast.playing": "Starter {title} på {player}...",
    "toast.resuming": "Genoptager {title} på {player}...",
    "toast.radio_started": "Starter radio fra {title} på {player}.",
    "toast.no_recent_music": "Ingen nylig musik fundet at genoptage.",
    "toast.queued_next": "Afspiller {title} som næste på {player}.",
    "toast.queued_add": "Tilføjede {title} til køen på {player}.",
    "toast.play_error": "Kunne ikke starte afspilning på {player}.",
    "toast.favorite_error": "Kunne ikke tilføje nummer til favoritter.",
    "toast.favorite_removed": "Fjernede {title} fra favoritter.",
    "toast.removed_from_queue": "Fjernede {title} fra køen.",
    "toast.queue_cleared": "Afspilningskøen er ryddet.",
    "toast.queue_moved": "Kørækkefølgen er opdateret.",
    "toast.sleep_timer_set": "Søvntimer sat ({label}).",
    "toast.sleep_timer_cleared": "Søvntimer annulleret.",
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
    if (typeof url === "string" && url.trim() && !isArtworkUrlFailed(url.trim())) {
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
    const types = [
      { id: "all", label: translate("type.all", language) },
      { id: "track", label: translate("type.track", language) },
      { id: "album", label: translate("type.album", language) },
      { id: "artist", label: translate("type.artist", language) },
      { id: "playlist", label: translate("type.playlist", language) },
      { id: "radio", label: translate("type.radio", language) },
      { id: "podcast", label: translate("type.podcast", language) },
      { id: "audiobook", label: translate("type.audiobook", language) },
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
            const staggerIdx = Math.min(idx, 7);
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
                    <div class="item-title-row">
                      <div class="item-title">${escapeHtml(item.name)}</div>
                      ${item.favorite ? `<ha-icon class="item-fav-icon" icon="mdi:heart" aria-label="${escapeHtml(translate("library.favorites", language))}"></ha-icon>` : ""}
                    </div>
                    <div class="item-sub">
                      <span class="type-tag">${escapeHtml(typeBadge)}</span>
                      ${item.subtitle ? `<span>${escapeHtml(item.subtitle)}</span>` : ""}
                    </div>
                  </div>
                </div>
                <div class="row-actions">
                  <button type="button" class="mini-action-btn play" data-action-idx="${idx}" data-enqueue="replace" title="${escapeHtml(translate("action.play_now", language))}" aria-label="${escapeHtml(translate("action.play_now", language))}">
                    <ha-ripple></ha-ripple>
                    ${isItemLoading ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                  </button>
                  <button type="button" class="mini-action-btn" data-action-idx="${idx}" data-enqueue="next" title="${escapeHtml(translate("action.play_next", language))}" aria-label="${escapeHtml(translate("action.play_next", language))}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:playlist-play"></ha-icon>
                  </button>
                  <button type="button" class="mini-action-btn" data-search-more-idx="${idx}" title="${escapeHtml(translate("action.more_options", language))}" aria-label="${escapeHtml(translate("action.more_options", language))}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:dots-vertical"></ha-icon>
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

    resultsSlot.querySelectorAll("[data-search-more-idx]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const item = this._searchResults[Number(btn.getAttribute("data-search-more-idx"))];
        if (item) {
          this._openItemActionMenu(btn, item, language);
        }
      });
    });
  }

  _openItemActionMenu(anchorEl, item, language) {
    if (this._closeItemMenu) {
      this._closeItemMenu();
      this._closeItemMenu = null;
    }
    const itemType = String(item.mediaType || "").toLowerCase();
    const playMediaFields = this._hass?.services?.music_assistant?.play_media?.fields || {};
    const supportsShufflePlay =
      "shuffle" in playMediaFields && ["playlist", "album", "artist"].includes(itemType);
    const enqueueOptions = playMediaFields.enqueue?.selector?.select?.options || [];
    const supportsReplaceNext =
      Array.isArray(enqueueOptions) && enqueueOptions.includes("replace_next");
    const canStartRadio =
      this._supportsRadioMode() &&
      ["track", "artist", "album", "playlist"].includes(itemType);
    const removeFavSvc = item.favorite ? findRemoveFavoriteService(this._hass) : null;
    const maPanelPath = resolveMusicAssistantPanelPath(this._hass, this._config);
    const menuItems = [];
    if (itemType === "playlist") {
      menuItems.push({
        value: "view_tracks",
        label: translate("action.view_tracks", language),
        icon: "mdi:playlist-music-outline",
      });
    }
    menuItems.push({
      value: "replace",
      label: translate("action.play_now", language),
      icon: "mdi:play",
    });
    if (supportsShufflePlay) {
      menuItems.push({
        value: "shuffle",
        label: translate("action.shuffle_play", language),
        icon: "mdi:shuffle",
      });
    }
    menuItems.push({
      value: "next",
      label: translate("action.play_next", language),
      icon: "mdi:playlist-play",
    });
    if (supportsReplaceNext) {
      menuItems.push({
        value: "replace_next",
        label: translate("action.replace_next", language),
        icon: "mdi:playlist-edit",
      });
    }
    menuItems.push({
      value: "add",
      label: translate("action.add_queue", language),
      icon: "mdi:playlist-plus",
    });
    if (canStartRadio) {
      menuItems.push({
        value: "radio",
        label: translate("action.start_radio", language),
        icon: "mdi:radio-tower",
      });
    }
    if (removeFavSvc) {
      menuItems.push({
        value: "remove_favorite",
        label: translate("action.remove_favorite", language),
        icon: "mdi:heart-off-outline",
      });
    }
    if (maPanelPath) {
      menuItems.push({
        value: "open_ma",
        label: translate(
          item.favorite && !removeFavSvc ? "action.manage_favorite_in_ma" : "action.manage_in_ma",
          language
        ),
        icon: "mdi:open-in-new",
      });
    }
    triggerHaptic("selection");
    this._closeItemMenu = openTopLayerDropdownMenu({
      anchorElement: anchorEl,
      align: "right",
      items: menuItems,
      onSelect: async (choice) => {
        if (choice === "view_tracks") {
          void this._openPlaylistDetail(item);
        } else if (choice === "shuffle") {
          this._playItem(item, "replace", { shuffle: true });
        } else if (choice === "radio") {
          this._playItem(item, "replace", { radioMode: true });
        } else if (choice === "remove_favorite" && removeFavSvc) {
          const configEntryId = await this._resolveConfigEntryId(this._discoverSpeakers());
          const fields = removeFavSvc.def?.fields || {};
          const payload = {};
          if (configEntryId && "config_entry_id" in fields) payload.config_entry_id = configEntryId;
          if ("uri" in fields) payload.uri = item.uri;
          else if ("media_id" in fields) payload.media_id = item.uri;
          if ("media_type" in fields) payload.media_type = itemType;
          if ("favorite" in fields) payload.favorite = false;
          try {
            await this._hass.callService("music_assistant", removeFavSvc.service, payload);
            unregisterFavoritedTrack(item.name, item.artist || item.subtitle || "", item.uri);
            this._libraryCache.clear();
            this._showToast(translate("toast.favorite_removed", language, { title: item.name }));
            this._loadLibrary(true);
          } catch {
            this._showToast(translate("toast.favorite_error", language));
          }
        } else if (choice === "open_ma" && maPanelPath) {
          navigateToDashboardPath(maPanelPath);
        } else {
          this._playItem(item, choice);
        }
      },
      onClose: () => {
        this._closeItemMenu = null;
      },
    });
  }

  _renderPlaylistDetailView(bodySlot, language) {
    const playlist = this._openPlaylist;
    if (!playlist) {
      return;
    }
    const cached = this._playlistBrowseCache.get(playlist.uri);
    const tracks = cached?.tracks || [];
    const isLoading = this._playlistLoadingUri === playlist.uri;
    const playMediaFields = this._hass?.services?.music_assistant?.play_media?.fields || {};
    const supportsShuffle = "shuffle" in playMediaFields;
    const supportsStartItem = "start_item" in playMediaFields;
    const pendingUri = this._pendingPlayback?.uri || "";
    const trackCountText = cached
      ? translate(
          cached.trackCount === 1 ? "playlist.tracks_one" : "playlist.tracks_many",
          language,
          { count: cached.trackCount }
        )
      : "";

    let tracksHtml = "";
    if (isLoading) {
      tracksHtml = this._buildLibrarySkeletonHtml("list", 6);
    } else if (this._playlistError) {
      tracksHtml = `<div class="status-msg">${escapeHtml(this._playlistError)}</div>`;
    } else if (tracks.length === 0) {
      tracksHtml = `<div class="status-msg">${escapeHtml(translate("playlist.empty", language))}</div>`;
    } else {
      tracksHtml = `
        <div class="results-list" style="margin-top:2px;">
          ${tracks
            .map((track, idx) => {
              const isFav = Boolean(
                track.favorite ||
                  isTrackLocallyFavorited(buildTrackFavoriteKey(track.name, track.artist), track.uri)
              );
              const isItemLoading = Boolean(pendingUri && pendingUri === track.uri);
              const staggerIdx = Math.min(idx, 7);
              return `
                <div class="result-row animate-in ${isItemLoading ? "is-loading" : ""}" data-item-uri="${escapeHtml(track.uri)}" style="--stagger-idx:${staggerIdx};">
                  <ha-ripple></ha-ripple>
                  <div class="result-main" data-pl-track-idx="${idx}">
                    ${
                      track.image
                        ? `<img class="item-thumb" src="${escapeHtml(track.image)}" alt="" loading="lazy" decoding="async" data-fade-img="1" data-fallback-icon="mdi:music-note" data-fallback-class="item-thumb-icon" />`
                        : `<span class="item-thumb-icon"><ha-icon icon="mdi:music-note"></ha-icon></span>`
                    }
                    <div class="item-text">
                      <div class="item-title-row">
                        <div class="item-title">${escapeHtml(track.name)}</div>
                        ${isFav ? `<ha-icon class="item-fav-icon" icon="mdi:heart" aria-label="${escapeHtml(translate("library.favorites", language))}"></ha-icon>` : ""}
                      </div>
                      ${track.subtitle ? `<div class="item-sub">${escapeHtml(track.subtitle)}</div>` : ""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-pl-track-play="${idx}" title="${escapeHtml(translate("action.play_now", language))}" aria-label="${escapeHtml(translate("action.play_now", language))}">
                      <ha-ripple></ha-ripple>
                      ${isItemLoading ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                    </button>
                    <button type="button" class="mini-action-btn" data-pl-track-next="${idx}" title="${escapeHtml(translate("action.play_next", language))}" aria-label="${escapeHtml(translate("action.play_next", language))}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-pl-track-more="${idx}" title="${escapeHtml(translate("action.more_options", language))}" aria-label="${escapeHtml(translate("action.more_options", language))}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:dots-vertical"></ha-icon>
                    </button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    bodySlot.innerHTML = `
      <div class="playlist-detail-wrap">
        <div class="playlist-detail-topbar">
          <button type="button" class="playlist-back-btn" id="pl-back-btn">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-left"></ha-icon>
            <span>${escapeHtml(translate("playlist.back", language))}</span>
          </button>
          <button type="button" class="mini-action-btn" id="pl-refresh-btn" aria-label="${escapeHtml(translate("library.refresh", language))}" title="${escapeHtml(translate("library.refresh", language))}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:refresh"></ha-icon>
          </button>
        </div>
        <div class="playlist-detail-hero">
          ${
            playlist.image
              ? `<img class="playlist-detail-art" src="${escapeHtml(playlist.image)}" alt="" data-fallback-icon="mdi:playlist-music" data-fallback-class="playlist-detail-art-fallback" />`
              : `<span class="playlist-detail-art-fallback"><ha-icon icon="mdi:playlist-music"></ha-icon></span>`
          }
          <div class="playlist-detail-meta">
            <div class="playlist-detail-title">${escapeHtml(playlist.name)}</div>
            ${trackCountText ? `<div class="playlist-detail-sub">${escapeHtml(trackCountText)}</div>` : ""}
            <div class="playlist-detail-actions">
              <button type="button" class="playlist-hero-btn is-primary" id="pl-play-all-btn">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:play"></ha-icon>
                <span>${escapeHtml(translate("action.play_now", language))}</span>
              </button>
              ${
                supportsShuffle
                  ? `
                    <button type="button" class="playlist-hero-btn" id="pl-shuffle-btn">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:shuffle"></ha-icon>
                      <span>${escapeHtml(translate("action.shuffle_play", language))}</span>
                    </button>
                  `
                  : ""
              }
              <button type="button" class="playlist-hero-btn" id="pl-add-queue-btn">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:playlist-plus"></ha-icon>
                <span>${escapeHtml(translate("action.add_queue", language))}</span>
              </button>
            </div>
          </div>
        </div>
        ${tracksHtml}
      </div>
    `;

    this._attachImgFallbacks(bodySlot);

    bodySlot.querySelector("#pl-back-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._openPlaylist = null;
      this._playlistError = "";
      this._renderActivePanel();
    });
    bodySlot.querySelector("#pl-refresh-btn")?.addEventListener("click", () => {
      void this._openPlaylistDetail(playlist, { force: true });
    });
    bodySlot.querySelector("#pl-play-all-btn")?.addEventListener("click", () => {
      this._playItem(playlist, "replace");
    });
    bodySlot.querySelector("#pl-shuffle-btn")?.addEventListener("click", () => {
      this._playItem(playlist, "replace", { shuffle: true });
    });
    bodySlot.querySelector("#pl-add-queue-btn")?.addEventListener("click", () => {
      this._playItem(playlist, "add");
    });

    const playPlaylistTrack = (track) => {
      if (!track) return;
      if (supportsStartItem) {
        this._playItem(
          { ...playlist, name: track.name, image: track.image || playlist.image },
          "replace",
          { startItem: track.uri }
        );
      } else {
        this._playItem(track, "replace");
      }
    };

    bodySlot.querySelectorAll("[data-pl-track-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        playPlaylistTrack(tracks[Number(el.getAttribute("data-pl-track-idx"))]);
      });
    });
    bodySlot.querySelectorAll("[data-pl-track-play]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        playPlaylistTrack(tracks[Number(btn.getAttribute("data-pl-track-play"))]);
      });
    });
    bodySlot.querySelectorAll("[data-pl-track-next]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const track = tracks[Number(btn.getAttribute("data-pl-track-next"))];
        if (track) this._playItem(track, "next");
      });
    });
    bodySlot.querySelectorAll("[data-pl-track-more]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const track = tracks[Number(btn.getAttribute("data-pl-track-more"))];
        if (track) {
          const isFav = Boolean(
            track.favorite ||
              isTrackLocallyFavorited(buildTrackFavoriteKey(track.name, track.artist), track.uri)
          );
          this._openItemActionMenu(btn, { ...track, favorite: isFav }, language);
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
      { id: "audiobook", label: translate("type.audiobook", language), icon: "mdi:book-open-variant" },
    ];
    const cacheKey = this._getLibraryCacheKey();
    const cachedEntry = this._libraryCache.get(cacheKey);
    const rawItems = cachedEntry?.items || [];
    const items =
      this._libraryMediaType === "playlist"
        ? rawItems
            .filter((item) => this._playlistBrowseCache.get(item.uri)?.isEmpty !== true)
            .map((item) => {
              const browseInfo = this._playlistBrowseCache.get(item.uri);
              if (!item.subtitle && browseInfo && browseInfo.trackCount > 0) {
                return {
                  ...item,
                  subtitle: translate(
                    browseInfo.trackCount === 1 ? "playlist.tracks_one" : "playlist.tracks_many",
                    language,
                    { count: browseInfo.trackCount }
                  ),
                };
              }
              return item;
            })
        : rawItems;
    const hasMore = Boolean(cachedEntry?.hasMore);
    const supportsOrderBy = this._supportsLibraryField("order_by");
    const pendingUri = this._pendingPlayback?.uri || "";

    const loadMoreHtml =
      hasMore && !this._libraryLoading
        ? `
          <div class="lib-load-more-wrap">
            <button type="button" class="filter-chip" id="lib-load-more-btn" ${this._libraryLoadingMore ? "disabled" : ""}>
              <ha-ripple></ha-ripple>
              ${this._libraryLoadingMore ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:chevron-down"></ha-icon>`}
              <span>${escapeHtml(translate(this._libraryLoadingMore ? "library.loading_more" : "library.load_more", language))}</span>
            </button>
          </div>
        `
        : "";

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
              const staggerIdx = Math.min(idx, 7);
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
                      <div class="item-title-row">
                        <div class="item-title">${escapeHtml(item.name)}</div>
                        ${item.favorite ? `<ha-icon class="item-fav-icon" icon="mdi:heart" aria-label="${escapeHtml(translate("library.favorites", language))}"></ha-icon>` : ""}
                      </div>
                      ${item.subtitle ? `<div class="item-sub">${escapeHtml(item.subtitle)}</div>` : ""}
                    </div>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="mini-action-btn play" data-lib-action-idx="${idx}" data-enqueue="replace" title="${escapeHtml(translate("action.play_now", language))}" aria-label="${escapeHtml(translate("action.play_now", language))}">
                      <ha-ripple></ha-ripple>
                      ${isItemLoading ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-action-idx="${idx}" data-enqueue="next" title="${escapeHtml(translate("action.play_next", language))}" aria-label="${escapeHtml(translate("action.play_next", language))}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:playlist-play"></ha-icon>
                    </button>
                    <button type="button" class="mini-action-btn" data-lib-more-idx="${idx}" title="${escapeHtml(translate("action.more_options", language))}" aria-label="${escapeHtml(translate("action.more_options", language))}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:dots-vertical"></ha-icon>
                    </button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
        ${loadMoreHtml}
      `;
    } else {
      bodyHtml = `
        <div class="library-grid">
          ${items
            .map((item, idx) => {
              const fallbackIcon = resolveMediaTypeIcon(item.mediaType);
              const isItemLoading = Boolean(pendingUri && pendingUri === item.uri);
              const staggerIdx = Math.min(idx, 7);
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
                      item.favorite
                        ? `<span class="lib-fav-badge" aria-label="${escapeHtml(translate("library.favorites", language))}"><ha-icon icon="mdi:heart"></ha-icon></span>`
                        : ""
                    }
                    ${
                      isItemLoading
                        ? `<div class="lib-loading-overlay"><span class="mj-spin-green" style="width:26px;height:26px;border-width:3px;"></span></div>`
                        : ""
                    }
                    <button type="button" class="lib-queue-btn" data-lib-more-idx="${idx}" title="${escapeHtml(translate("action.more_options", language))}" aria-label="${escapeHtml(translate("action.more_options", language))}">
                      <ha-icon icon="mdi:dots-vertical"></ha-icon>
                    </button>
                    ${
                      item.mediaType === "playlist"
                        ? `<button type="button" class="lib-play-btn" data-lib-action-idx="${idx}" data-enqueue="replace" title="${escapeHtml(translate("action.play_now", language))}" aria-label="${escapeHtml(translate("action.play_now", language))}">
                            <ha-icon icon="mdi:play"></ha-icon>
                          </button>`
                        : ""
                    }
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
        ${loadMoreHtml}
      `;
    }

    const nextViewToggleLabel =
      this._libraryViewMode === "grid"
        ? translate("library.view_list", language)
        : translate("library.view_grid", language);
    const nextViewToggleIcon =
      this._libraryViewMode === "grid" ? "mdi:view-list" : "mdi:view-grid";
    const favoritesLabel = translate("library.favorites", language);
    const sortLabel = translate("library.sort", language);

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
                <ha-ripple></ha-ripple>
                <ha-icon icon="${this._libraryFavoritesOnly ? "mdi:heart" : "mdi:heart-outline"}"></ha-icon>
              </button>
              <button
                type="button"
                class="mini-action-btn ${this._librarySortOrder !== "default" ? "play" : ""}"
                id="lib-sort-btn"
                aria-haspopup="listbox"
                aria-label="${escapeHtml(sortLabel)}"
                title="${escapeHtml(sortLabel)}"
                ${supportsOrderBy ? "" : "hidden"}
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:sort-variant"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-view-toggle-btn" aria-label="${escapeHtml(nextViewToggleLabel)}" title="${escapeHtml(nextViewToggleLabel)}">
                <ha-ripple></ha-ripple>
                <ha-icon icon="${nextViewToggleIcon}"></ha-icon>
              </button>
              <button type="button" class="mini-action-btn" id="lib-refresh-btn" aria-label="${escapeHtml(translate("library.refresh", language))}" title="${escapeHtml(translate("library.refresh", language))}">
                <ha-ripple></ha-ripple>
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
          if (!nextType) {
            return;
          }
          if (nextType === this._libraryMediaType && !this._openPlaylist) {
            return;
          }
          triggerHaptic("selection");
          this._openPlaylist = null;
          this._playlistError = "";
          this._libraryMediaType = nextType;
          this._libraryAutoRetries = 0;
          this._libraryError = "";
          this._libraryErrorMissingEntry = false;
          this._loadLibrary(false);
        });
      });

      rootEl?.querySelector("#lib-fav-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._openPlaylist = null;
        this._playlistError = "";
        this._libraryFavoritesOnly = !this._libraryFavoritesOnly;
        this._libraryAutoRetries = 0;
        this._libraryError = "";
        this._libraryErrorMissingEntry = false;
        this._loadLibrary(false);
      });

      rootEl?.querySelector("#lib-sort-btn")?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (this._closeSortMenu) {
          this._closeSortMenu();
          this._closeSortMenu = null;
          return;
        }
        triggerHaptic("selection");
        const sortOptions = [
          { value: "default", label: translate("library.sort_default", language), icon: "mdi:sort" },
          { value: "last_played_desc", label: translate("library.sort_last_played", language), icon: "mdi:history" },
          { value: "timestamp_added_desc", label: translate("library.sort_recently_added", language), icon: "mdi:clock-plus-outline" },
          { value: "play_count_desc", label: translate("library.sort_most_played", language), icon: "mdi:fire" },
          { value: "name", label: translate("library.sort_name", language), icon: "mdi:sort-alphabetical-ascending" },
          { value: "random", label: translate("library.sort_random", language), icon: "mdi:shuffle" },
        ];
        this._closeSortMenu = openTopLayerDropdownMenu({
          anchorElement: ev.currentTarget,
          align: "right",
          selectedValue: this._librarySortOrder || "default",
          items: sortOptions,
          onSelect: (nextOrder) => {
            this._librarySortOrder = nextOrder || "default";
            writeEffectiveCardPref("music_library_sort", this._librarySortOrder, { hass: this._hass });
            this._libraryAutoRetries = 0;
            this._libraryError = "";
            this._loadLibrary(nextOrder === "random");
          },
          onClose: () => {
            this._closeSortMenu = null;
          },
        });
      });

      rootEl?.querySelector("#lib-view-toggle-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._libraryViewMode = this._libraryViewMode === "grid" ? "list" : "grid";
        writeEffectiveCardPref("music_library_view", this._libraryViewMode, { hass: this._hass });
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
      const sortBtn = rootEl.querySelector("#lib-sort-btn");
      if (sortBtn) {
        sortBtn.hidden = !supportsOrderBy;
        sortBtn.classList.toggle("play", this._librarySortOrder !== "default");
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
    if (this._openPlaylist && this._libraryMediaType === "playlist") {
      bodySlot.setAttribute("data-cache-key", `playlist-detail:${this._openPlaylist.uri}`);
      this._renderPlaylistDetailView(bodySlot, language);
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

    bodySlot.querySelector("#lib-load-more-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._loadLibrary(false, { loadMore: true });
    });

    bodySlot.querySelectorAll("[data-lib-idx]").forEach((tile) => {
      tile.addEventListener("click", () => {
        const item = items[Number(tile.getAttribute("data-lib-idx"))];
        if (!item) {
          return;
        }
        if (item.mediaType === "playlist") {
          void this._openPlaylistDetail(item);
        } else {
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

    bodySlot.querySelectorAll("[data-lib-more-idx]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const item = items[Number(btn.getAttribute("data-lib-more-idx"))];
        if (item) {
          this._openItemActionMenu(btn, item, language);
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
    writeEffectiveCardPref("music_speaker_order", orderedIds, { hass: this._hass });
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
            this._reorderMode
              ? translate("speakers.drag_hint", language)
              : translate("speakers.group_hint", language, { name: activeSpeaker.friendlyName })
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
              <div class="speaker-row ${isMember ? "in-group" : ""} ${isPending ? "is-pending" : ""} ${this._reorderMode ? "is-draggable" : ""}" ${this._reorderMode ? `data-speaker-drag-id="${escapeHtml(speaker.entityId)}" data-speaker-idx="${idx}" tabindex="0" role="listitem" aria-label="${escapeHtml(speaker.friendlyName)}"` : ""}>
                <div class="speaker-row-top">
                  ${
                    this._reorderMode
                      ? `<span class="speaker-drag-handle" data-speaker-drag-handle="1" aria-hidden="true"><ha-icon icon="mdi:drag-vertical"></ha-icon></span>`
                      : ""
                  }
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
                    !this._reorderMode && canTransfer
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
      writeEffectiveCardPref("music_speaker_order", null, { hass: this._hass });
      writeJsonStorage(SPEAKER_ORDER_STORAGE_KEY, []);
      this._lastRoomsSig = "";
      this._lastSpeakersSig = "";
      this._renderAll(true);
    });

    if (this._reorderMode) {
      const sortableList = slot.querySelector(".speakers-list");
      const scrollContainer = slot.querySelector(".panel-scroll");
      const reducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const flipCleanupTimers = new WeakMap();

      sortableList?.querySelectorAll("[data-speaker-drag-id]").forEach((rowEl) => {
        rowEl.addEventListener("keydown", (keyEvent) => {
          if (!keyEvent.altKey || (keyEvent.key !== "ArrowUp" && keyEvent.key !== "ArrowDown")) {
            return;
          }
          keyEvent.preventDefault();
          const currentIdx = Number(rowEl.getAttribute("data-speaker-idx"));
          this._moveSpeakerOrder(speakers, currentIdx, keyEvent.key === "ArrowUp" ? -1 : 1);
        });
        rowEl.addEventListener("pointerdown", (downEvent) => {
          if (downEvent.pointerType === "mouse" && downEvent.button !== 0) {
            return;
          }
          const isTouch = downEvent.pointerType === "touch";
          if (
            isTouch &&
            isTouchInViewportEdgeZone(
              downEvent.clientX,
              window.innerWidth || 0,
              TOUCH_EDGE_SWIPE_GUARD_PX
            )
          ) {
            return;
          }
          const fromHandle = Boolean(downEvent.target?.closest?.("[data-speaker-drag-handle]"));
          const startX = downEvent.clientX;
          const startY = downEvent.clientY;
          const initialScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
          const pointerId = downEvent.pointerId;
          let activeDrag = false;
          let didReorder = false;
          let ghostEl = null;
          let holdTimer = null;
          let rowLeft = 0;
          let draggedHeight = 0;
          let grabOffsetY = 0;
          let ghostOffsetX = 0;
          let ghostOffsetY = 0;

          const positionGhost = (viewportLeft, viewportTop, scale = 1.02) => {
            if (!ghostEl) {
              return;
            }
            const translateX = viewportLeft - ghostOffsetX;
            const translateY = viewportTop - ghostOffsetY;
            ghostEl.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
          };

          const hasPendingScrollChanged = () =>
            Boolean(scrollContainer && Math.abs(scrollContainer.scrollTop - initialScrollTop) > 4);

          const startDrag = (clientY, anchorY) => {
            if (activeDrag || !sortableList) {
              return;
            }
            activeDrag = true;
            this._isDraggingSpeaker = true;
            this._activeSpeakerDragCleanup = () => finishDrag(false);
            triggerHaptic("selection");
            const rowRect = rowEl.getBoundingClientRect();
            rowLeft = rowRect.left;
            draggedHeight = rowRect.height;
            grabOffsetY = anchorY - rowRect.top;

            ghostEl = rowEl.cloneNode(true);
            ghostEl.classList.remove("is-dragging-placeholder");
            ghostEl.classList.add("speaker-drag-ghost");
            ghostEl.style.transition = "none";
            ghostEl.style.width = `${rowRect.width}px`;
            ghostEl.style.height = `${rowRect.height}px`;
            ghostEl.style.transform = "translate3d(0, 0, 0)";
            this.shadowRoot?.appendChild(ghostEl);
            const baseRect = ghostEl.getBoundingClientRect();
            ghostOffsetX = baseRect.left;
            ghostOffsetY = baseRect.top;
            positionGhost(rowLeft, clientY - grabOffsetY, 1.02);
            rowEl.classList.add("is-dragging-placeholder");
            try {
              rowEl.setPointerCapture(pointerId);
            } catch {
              // Ignore unsupported pointer capture.
            }
          };

          if (isTouch && !fromHandle) {
            holdTimer = window.setTimeout(() => {
              holdTimer = null;
              if (!hasPendingScrollChanged()) {
                startDrag(startY, startY);
              } else {
                finishDrag(false);
              }
            }, TOUCH_DRAG_HOLD_DELAY_MS);
          }

          const onPointerMove = (moveEvent) => {
            if (moveEvent.pointerId !== pointerId) {
              return;
            }
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;
            if (!activeDrag) {
              if (isTouch && !fromHandle) {
                if (Math.hypot(dx, dy) > TOUCH_HOLD_CANCEL_DISTANCE_PX || hasPendingScrollChanged()) {
                  finishDrag(false);
                }
                return;
              }
              const threshold = fromHandle
                ? HANDLE_DRAG_START_DISTANCE_PX
                : MOUSE_DRAG_START_DISTANCE_PX;
              if (Math.hypot(dx, dy) < threshold) {
                return;
              }
              startDrag(moveEvent.clientY, startY);
            }
            if (moveEvent.cancelable) {
              moveEvent.preventDefault();
            }
            const ghostViewportTop = moveEvent.clientY - grabOffsetY;
            positionGhost(rowLeft, ghostViewportTop, 1.02);

            const currentRows = Array.from(sortableList.querySelectorAll("[data-speaker-drag-id]"));
            const currentIdx = currentRows.indexOf(rowEl);
            if (currentIdx < 0 || currentRows.length < 2) {
              return;
            }
            const listRect = sortableList.getBoundingClientRect();
            const listOriginY = listRect.top + sortableList.clientTop;
            const slotBoxes = currentRows.map((candidate) => ({
              top: candidate.offsetTop,
              bottom: candidate.offsetTop + candidate.offsetHeight,
            }));
            const draggedCenterY = ghostViewportTop + draggedHeight / 2 - listOriginY;
            const targetIdx = resolveVerticalListDropTargetIndex(
              slotBoxes,
              currentIdx,
              draggedCenterY
            );
            if (targetIdx === currentIdx || targetIdx < 0 || targetIdx >= currentRows.length) {
              return;
            }

            const targetRow = currentRows[targetIdx];
            if (!targetRow || targetRow === rowEl) {
              return;
            }

            const beforeVisualTops = new Map();
            if (!reducedMotion) {
              currentRows.forEach((sibling) => {
                if (sibling !== rowEl) {
                  beforeVisualTops.set(sibling, sibling.getBoundingClientRect().top);
                }
              });
            }
            if (targetIdx > currentIdx) {
              targetRow.after(rowEl);
            } else {
              targetRow.before(rowEl);
            }
            didReorder = true;
            triggerHaptic("light");

            if (!reducedMotion) {
              const updatedListRect = sortableList.getBoundingClientRect();
              const updatedListOriginY = updatedListRect.top + sortableList.clientTop;
              beforeVisualTops.forEach((beforeTop, sibling) => {
                const afterLayoutTop = updatedListOriginY + sibling.offsetTop;
                const deltaY = beforeTop - afterLayoutTop;
                if (Math.abs(deltaY) < 1) {
                  return;
                }
                const previousTimer = flipCleanupTimers.get(sibling);
                if (previousTimer !== undefined) {
                  window.clearTimeout(previousTimer);
                }
                sibling.style.transition = "none";
                sibling.style.transform = `translate3d(0, ${deltaY}px, 0)`;
                void sibling.offsetHeight;
                sibling.style.transition = "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)";
                sibling.style.transform = "";
                const timerId = window.setTimeout(() => {
                  flipCleanupTimers.delete(sibling);
                  sibling.style.transition = "";
                }, 210);
                flipCleanupTimers.set(sibling, timerId);
              });
            }
          };

          const onTouchMove = (touchEvent) => {
            if (activeDrag && touchEvent.cancelable) {
              touchEvent.preventDefault();
            }
          };

          const finishDrag = (shouldCommit) => {
            if (holdTimer !== null) {
              window.clearTimeout(holdTimer);
              holdTimer = null;
            }
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerUp);
            window.removeEventListener("pointercancel", onPointerCancel);
            window.removeEventListener("touchmove", onTouchMove);
            try {
              if (rowEl.hasPointerCapture?.(pointerId)) {
                rowEl.releasePointerCapture(pointerId);
              }
            } catch {
              // Ignore unsupported pointer capture release.
            }
            if (ghostEl) {
              ghostEl.remove();
              ghostEl = null;
            }
            rowEl.classList.remove("is-dragging-placeholder");
            const wasDragging = activeDrag;
            activeDrag = false;
            this._isDraggingSpeaker = false;
            this._activeSpeakerDragCleanup = null;

            if (shouldCommit && wasDragging && didReorder && sortableList) {
              const nextOrder = Array.from(sortableList.querySelectorAll("[data-speaker-drag-id]"))
                .map((el) => el.getAttribute("data-speaker-drag-id"))
                .filter(Boolean);
              if (nextOrder.length > 0) {
                this._customSpeakerOrder = nextOrder;
                writeEffectiveCardPref("music_speaker_order", nextOrder, { hass: this._hass });
                writeJsonStorage(SPEAKER_ORDER_STORAGE_KEY, nextOrder);
                this._lastRoomsSig = "";
                this._lastSpeakersSig = "";
                this._renderAll(true);
              }
            } else if (wasDragging && this.isConnected && this._hass) {
              this._renderAll(false);
            }
          };

          const onPointerUp = (endEvent) => {
            if (endEvent.pointerId !== pointerId) {
              return;
            }
            finishDrag(true);
          };

          const onPointerCancel = (cancelEvent) => {
            if (cancelEvent.pointerId !== pointerId) {
              return;
            }
            finishDrag(false);
          };

          window.addEventListener("pointermove", onPointerMove, { passive: false });
          window.addEventListener("pointerup", onPointerUp);
          window.addEventListener("pointercancel", onPointerCancel);
          window.addEventListener("touchmove", onTouchMove, { passive: false });
        });
      });
    }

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
        void safeCallService(this._hass, "media_player", "volume_set", {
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
    if (this._activeSpeakerDragCleanup) {
      this._activeSpeakerDragCleanup();
      this._activeSpeakerDragCleanup = null;
    }
    this._isDraggingSpeaker = false;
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
    const queueActionsAvailable = {
      remove: Boolean(this._hass?.services?.music_assistant?.remove_queue_item),
      move: Boolean(this._hass?.services?.music_assistant?.move_queue_item),
      clear: Boolean(this._hass?.services?.media_player?.clear_playlist),
    };
    const queueControlSwitches = findSpeakerQueueControlSwitches(
      this._hass,
      activeSpeaker?.groupLeaderId || activeSpeaker?.entityId,
      activeSpeaker?.entityId
    );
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
      queueItemId = "",
      canModifyQueueItem = false,
      isUpcomingItem = false,
      upcomingIndex = -1,
      upcomingTotal = 0,
    }) => {
      const isClickable = queueIdx >= 0;
      const showRemoveBtn = canModifyQueueItem && queueItemId && queueActionsAvailable.remove;
      const showQueueMoreBtn =
        canModifyQueueItem &&
        queueItemId &&
        (queueActionsAvailable.move || queueActionsAvailable.remove);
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
          isClickable || showRemoveBtn || showQueueMoreBtn
            ? `
              <div class="row-actions">
                ${
                  isClickable
                    ? `
                      <button type="button" class="mini-action-btn play" data-queue-play-idx="${queueIdx}" aria-label="${escapeHtml(translate("action.play_now", language))}" ${isLoadingRow ? "disabled" : ""}>
                        <ha-ripple></ha-ripple>
                        ${isLoadingRow ? `<span class="mj-spin-green"></span>` : `<ha-icon icon="mdi:play"></ha-icon>`}
                      </button>
                    `
                    : ""
                }
                ${
                  showRemoveBtn
                    ? `
                      <button type="button" class="mini-action-btn danger" data-queue-remove-id="${escapeHtml(queueItemId)}" data-queue-remove-title="${escapeHtml(title)}" title="${escapeHtml(translate("action.remove_from_queue", language))}" aria-label="${escapeHtml(translate("action.remove_from_queue", language))}">
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    `
                    : ""
                }
                ${
                  showQueueMoreBtn && isUpcomingItem && queueActionsAvailable.move
                    ? `
                      <button type="button" class="mini-action-btn" data-queue-more-idx="${queueIdx}" data-queue-item-id="${escapeHtml(queueItemId)}" data-queue-item-title="${escapeHtml(title)}" data-queue-up-idx="${upcomingIndex}" data-queue-up-total="${upcomingTotal}" title="${escapeHtml(translate("action.more_options", language))}" aria-label="${escapeHtml(translate("action.more_options", language))}">
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:dots-vertical"></ha-icon>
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
    };

    const renderQueueItem = (
      rawItem,
      rowClass = "",
      allowClick = true,
      { canModify = false, isUpcoming = false, upcomingIndex = -1, upcomingTotal = 0 } = {}
    ) => {
      if (!rawItem) {
        return "";
      }
      let queueIdx = -1;
      const playable = allowClick ? extractPlayableQueueItem(rawItem) : null;
      const queueItemId = String(rawItem.queue_item_id || "").trim();
      if (playable || (allowClick && queueItemId)) {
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
        queueItemId,
        canModifyQueueItem: canModify,
        isUpcomingItem: isUpcoming,
        upcomingIndex,
        upcomingTotal,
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
                ? `<div class="results-list queue-list is-previous">${previousItems.map((item) => renderQueueItem(item, "", true, { canModify: true })).join("")}</div>`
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
              ${upcomingItems
                .map((item, idx) =>
                  renderQueueItem(item, "", true, {
                    canModify: true,
                    isUpcoming: true,
                    upcomingIndex: idx,
                    upcomingTotal: upcomingItems.length,
                  })
                )
                .join("")}
            </div>
          `
          : "";
      const autoplayOn =
        queueControlSwitches.autoplay &&
        this._hass?.states?.[queueControlSwitches.autoplay]?.state === "on";
      const crossfadeOn =
        queueControlSwitches.crossfade &&
        this._hass?.states?.[queueControlSwitches.crossfade]?.state === "on";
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
            <div class="queue-header-actions">
              ${
                queueControlSwitches.autoplay
                  ? `
                    <button type="button" class="filter-chip ${autoplayOn ? "active" : ""}" data-queue-switch="${escapeHtml(queueControlSwitches.autoplay)}" aria-pressed="${autoplayOn ? "true" : "false"}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:infinity"></ha-icon>
                      <span>${escapeHtml(translate("queue.autoplay", language))}</span>
                    </button>
                  `
                  : ""
              }
              ${
                queueControlSwitches.crossfade
                  ? `
                    <button type="button" class="filter-chip ${crossfadeOn ? "active" : ""}" data-queue-switch="${escapeHtml(queueControlSwitches.crossfade)}" aria-pressed="${crossfadeOn ? "true" : "false"}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:transition"></ha-icon>
                      <span>${escapeHtml(translate("queue.crossfade", language))}</span>
                    </button>
                  `
                  : ""
              }
              ${
                queueActionsAvailable.clear
                  ? `
                    <button type="button" class="filter-chip" id="queue-clear-btn">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:playlist-remove"></ha-icon>
                      <span>${escapeHtml(translate("queue.clear", language))}</span>
                    </button>
                  `
                  : ""
              }
              <button type="button" class="filter-chip" id="queue-refresh-btn">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:refresh"></ha-icon>
                <span>${escapeHtml(translate("library.refresh", language))}</span>
              </button>
            </div>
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
    slot.querySelectorAll("[data-queue-switch]").forEach((switchBtn) => {
      switchBtn.addEventListener("click", () => {
        const switchId = switchBtn.getAttribute("data-queue-switch");
        if (!switchId || !this._hass) return;
        triggerHaptic("selection");
        void safeCallService(this._hass, "switch", "toggle", { entity_id: switchId });
      });
    });
    slot.querySelector("#queue-clear-btn")?.addEventListener("click", async () => {
      const targetEntityId = activeSpeaker?.groupLeaderId || activeSpeaker?.entityId;
      if (!targetEntityId || !this._hass) return;
      triggerHaptic("medium");
      try {
        await this._hass.callService("media_player", "clear_playlist", {
          entity_id: targetEntityId,
        });
        this._showToast(translate("toast.queue_cleared", language));
        this._scheduleQueueRefresh(600);
      } catch {
        // Ignore clear errors.
      }
    });
    const handleQueueRemove = async (queueItemId, itemTitle) => {
      const targetEntityId = activeSpeaker?.groupLeaderId || activeSpeaker?.entityId;
      if (!targetEntityId || !queueItemId || !this._hass) return;
      triggerHaptic("light");
      if (this._queueData && Array.isArray(this._queueData.queue_items)) {
        this._queueData = {
          ...this._queueData,
          queue_items: this._queueData.queue_items.filter((it) => it?.queue_item_id !== queueItemId),
          items: Math.max(0, Number(this._queueData.items || 0) - 1),
        };
        this._renderQueueTab(slot, language);
      }
      const ok = await removeQueueItem(this._hass, targetEntityId, queueItemId);
      if (ok) {
        this._showToast(
          translate("toast.removed_from_queue", language, { title: itemTitle || "" })
        );
        this._scheduleQueueRefresh(600);
      } else {
        this._loadQueue(true);
      }
    };
    slot.querySelectorAll("[data-queue-remove-id]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        void handleQueueRemove(
          btn.getAttribute("data-queue-remove-id"),
          btn.getAttribute("data-queue-remove-title")
        );
      });
    });
    slot.querySelectorAll("[data-queue-more-idx]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (this._closeQueueItemMenu) {
          this._closeQueueItemMenu();
          this._closeQueueItemMenu = null;
        }
        const queueIdx = Number(btn.getAttribute("data-queue-more-idx"));
        const queueItemId = btn.getAttribute("data-queue-item-id") || "";
        const itemTitle = btn.getAttribute("data-queue-item-title") || "";
        const upIdx = Number(btn.getAttribute("data-queue-up-idx"));
        const upTotal = Number(btn.getAttribute("data-queue-up-total"));
        const targetEntityId = activeSpeaker?.groupLeaderId || activeSpeaker?.entityId;
        if (!queueItemId || !targetEntityId) return;

        const menuItems = [
          { value: "play", label: translate("action.play_now", language), icon: "mdi:play" },
        ];
        if (queueActionsAvailable.move) {
          if (upIdx > 0) {
            menuItems.push({
              value: "play_next",
              label: translate("action.play_next", language),
              icon: "mdi:playlist-play",
            });
            menuItems.push({
              value: "up",
              label: translate("action.move_up", language),
              icon: "mdi:arrow-up",
            });
          }
          if (upIdx >= 0 && upIdx < upTotal - 1) {
            menuItems.push({
              value: "down",
              label: translate("action.move_down", language),
              icon: "mdi:arrow-down",
            });
          }
        }
        if (queueActionsAvailable.remove) {
          menuItems.push({
            value: "remove",
            label: translate("action.remove_from_queue", language),
            icon: "mdi:delete-outline",
          });
        }
        triggerHaptic("selection");
        this._closeQueueItemMenu = openTopLayerDropdownMenu({
          anchorElement: btn,
          align: "right",
          items: menuItems,
          onSelect: async (choice) => {
            if (choice === "play") {
              void handleQueuePlay(queueIdx);
            } else if (choice === "remove") {
              void handleQueueRemove(queueItemId, itemTitle);
            } else if (choice === "play_next") {
              const ok = await moveQueueItem(this._hass, targetEntityId, queueItemId, {
                playNext: true,
              });
              if (ok) {
                this._showToast(translate("toast.queue_moved", language));
                this._scheduleQueueRefresh(500);
              }
            } else if (choice === "up" || choice === "down") {
              const ok = await moveQueueItem(this._hass, targetEntityId, queueItemId, {
                shift: choice === "up" ? -1 : 1,
              });
              if (ok) {
                this._showToast(translate("toast.queue_moved", language));
                this._scheduleQueueRefresh(500);
              }
            }
          },
          onClose: () => {
            this._closeQueueItemMenu = null;
          },
        });
      });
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
