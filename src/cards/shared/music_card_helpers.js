/**
 * Shared translations, storage utilities, item image/icon extractors, and search response
 * normalizers for `custom:mj-music-card`.
 */

import {
  doesQueueMatchPlayback,
  extractQueueItemSubtitle as extractItemSubtitle,
} from "./music_playback.js";
import { isArtworkUrlFailed } from "./ui_helpers.js";

export const SELECTED_PLAYER_STORAGE_KEY = "mj_music_card_selected_player";
export const SPEAKER_ORDER_STORAGE_KEY = "mj_music_card_speaker_order";
export const RECENT_SEARCHES_STORAGE_KEY = "mj_music_card_recent_searches";
export const LIBRARY_VIEW_STORAGE_KEY = "mj_music_card_library_view";

export const TRANSLATIONS = {
  en: {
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
    "library.empty": "No items in this category yet.",
    "library.error": "Could not load library from Music Assistant.",
    "library.retry": "Try again",
    "speakers.group_hint": "Tap speakers to group with {name}, adjust individual volume, or move music.",
    "speakers.drag_hint": "Drag handle to reorder speakers (or Alt + Arrow keys).",
    "speakers.reorder": "Reorder",
    "speakers.reorder_done": "Done",
    "speakers.reorder_reset": "Reset order",
    "speakers.main": "Main",
    "speakers.move_here": "Move here",
    "speakers.group_error": "Could not update speaker group for {name}.",
    "speakers.transfer_ok": "Moved playback to {name}.",
    "speakers.transfer_error": "Could not move playback to {name}.",
    "queue.now_playing": "Now playing",
    "queue.up_next": "Up next",
    "queue.previously_played": "Previously played ({count})",
    "queue.load_more": "Load more ({remaining} left)",
    "queue.loading_more": "Loading more...",
    "queue.empty": "The playback queue is currently empty.",
    "queue.items_count": "{count} tracks in queue",
    "queue.clear": "Clear",
    "queue.autoplay": "Autoplay",
    "queue.crossfade": "Crossfade",
    "queue.error": "Could not load queue details.",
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
    "toast.autoplay_repeat_disabled": "Turned off repeat to enable autoplay.",
    "toast.queue_switch_error": "Could not update queue setting.",
    "toast.sleep_timer_set": "Sleep timer set ({label}).",
    "toast.sleep_timer_cleared": "Sleep timer cancelled.",
  },
  da: {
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
    "library.empty": "Ingen elementer i denne kategori endnu.",
    "library.error": "Kunne ikke indlæse bibliotek fra Music Assistant.",
    "library.retry": "Prøv igen",
    "speakers.group_hint": "Tryk på højttalere for at gruppere med {name}, juster lydstyrke eller flyt musikken.",
    "speakers.drag_hint": "Træk i håndtaget for at sortere højttalere (eller Alt + piletaster).",
    "speakers.reorder": "Sortér",
    "speakers.reorder_done": "Færdig",
    "speakers.reorder_reset": "Nulstil rækkefølge",
    "speakers.main": "Hoved",
    "speakers.move_here": "Flyt hertil",
    "speakers.group_error": "Kunne ikke opdatere højttalergruppe for {name}.",
    "speakers.transfer_ok": "Flyttede afspilning til {name}.",
    "speakers.transfer_error": "Kunne ikke flytte afspilning til {name}.",
    "queue.now_playing": "Afspiller nu",
    "queue.up_next": "Næste i køen",
    "queue.previously_played": "Tidligere i køen ({count})",
    "queue.load_more": "Indlæs flere ({remaining} tilbage)",
    "queue.loading_more": "Indlæser flere...",
    "queue.empty": "Afspilningskøen er tom lige nu.",
    "queue.items_count": "{count} numre i køen",
    "queue.clear": "Ryd",
    "queue.autoplay": "Autoafspil",
    "queue.crossfade": "Crossfade",
    "queue.error": "Kunne ikke hente kødetaljer.",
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
    "toast.autoplay_repeat_disabled": "Slog gentagelse fra for at aktivere autoafspil.",
    "toast.queue_switch_error": "Kunne ikke opdatere køindstilling.",
    "toast.sleep_timer_set": "Søvntimer sat ({label}).",
    "toast.sleep_timer_cleared": "Søvntimer annulleret.",
  },
};

export function translate(key, language = "en", params = {}) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [paramKey, paramValue] of Object.entries(params)) {
    text = text.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return text;
}

export function resolveMusicAssistantPanelPath(hass, config) {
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

export function readJsonStorage(key, fallbackValue) {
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

export function writeJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors.
  }
}

export function extractItemImage(item) {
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

export function normalizeComparableTrackTitle(rawTitle) {
  return String(rawTitle || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function doesQueueMatchSpeaker(queueData, speaker) {
  return doesQueueMatchPlayback(queueData, {
    isPlaying: Boolean(speaker?.isPlaying),
    mediaTitle: speaker?.title || "",
  });
}

export function resolveMediaTypeIcon(mediaType) {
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

export function normalizeSearchResponse(payload) {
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

