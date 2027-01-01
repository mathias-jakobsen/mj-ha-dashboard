/**
 * Search, Library, and inline Playlist detail tab renderers for `custom:mj-music-card`.
 * Bound to the `MjMusicCard` host instance via `.call(this, ...)`.
 */

import {
  buildTrackFavoriteKey,
  findRemoveFavoriteService,
  isTrackLocallyFavorited,
  unregisterFavoritedTrack,
} from "./music_playback.js";
import {
  bindFadeImages,
  escapeHtml,
  formatMediaDuration as formatDuration,
  markArtworkUrlFailed,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  LIBRARY_VIEW_STORAGE_KEY,
  RECENT_SEARCHES_STORAGE_KEY,
  extractItemImage,
  resolveMediaTypeIcon,
  resolveMusicAssistantPanelPath,
  translate,
  writeJsonStorage,
} from "./music_card_helpers.js";
import { writeEffectiveCardPref } from "./dashboard_prefs_sync.js";

export function renderMusicSearchTab(slot, language) {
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

export function renderMusicSearchResultsOnly() {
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

export function openMusicItemActionMenu(anchorEl, item, language) {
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

export function renderMusicPlaylistDetailView(bodySlot, language) {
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

export function renderMusicLibraryTab(slot, language) {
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

