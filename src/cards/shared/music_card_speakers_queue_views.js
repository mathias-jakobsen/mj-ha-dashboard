/**
 * Speakers multi-room grouping/reorder and Queue tab renderers for `custom:mj-music-card`.
 * Bound to the `MjMusicCard` host instance via `.call(this, ...)`.
 */

import {
  MEDIA_FEATURES,
  cleanSpeakerName,
  extractPlayableQueueItem,
  extractQueueItemSubtitle as extractItemSubtitle,
  extractQueueItemTitle,
  findSpeakerQueueControlSwitches,
  formatExternalQueueNotice,
  isExternalPlaybackSource,
  moveQueueItem,
  playQueueTrack,
  recordLastPlayedMusic,
  removeQueueItem,
  toggleSpeakerQueueSwitch,
} from "./music_playback.js";
import {
  bindAxisLockedSlider,
  bindFadeImages,
  escapeHtml,
  formatMediaDuration as formatDuration,
  markArtworkUrlFailed,
  openTopLayerDropdownMenu,
  prefersReducedMotion,
  safeCallService,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  HANDLE_DRAG_START_DISTANCE_PX,
  MOUSE_DRAG_START_DISTANCE_PX,
  TOUCH_DRAG_HOLD_DELAY_MS,
  TOUCH_EDGE_SWIPE_GUARD_PX,
  TOUCH_HOLD_CANCEL_DISTANCE_PX,
  isTouchInViewportEdgeZone,
  resolveVerticalListDropTargetIndex,
} from "./bento_editor.js";
import {
  SELECTED_PLAYER_STORAGE_KEY,
  doesQueueMatchSpeaker,
  extractItemImage,
  translate,
} from "./music_card_helpers.js";
import { writeEffectiveCardPref } from "./dashboard_prefs_sync.js";

const {
  VOLUME_SET: FEATURE_VOLUME_SET,
  VOLUME_MUTE: FEATURE_VOLUME_MUTE,
  GROUPING: FEATURE_GROUPING,
} = MEDIA_FEATURES;

export function renderMusicSpeakersTab(slot, language) {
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
      const reducedMotion = prefersReducedMotion();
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

export function renderMusicQueueTab(slot, language) {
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
      this._lastQueueSwitchesSig = `${queueControlSwitches.autoplay || ""}:${autoplayOn ? "on" : "off"}|${queueControlSwitches.crossfade || ""}:${crossfadeOn ? "on" : "off"}`;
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
                    <button type="button" class="filter-chip ${autoplayOn ? "active" : ""}" data-queue-switch="${escapeHtml(queueControlSwitches.autoplay)}" data-queue-switch-kind="autoplay" aria-pressed="${autoplayOn ? "true" : "false"}">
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
                    <button type="button" class="filter-chip ${crossfadeOn ? "active" : ""}" data-queue-switch="${escapeHtml(queueControlSwitches.crossfade)}" data-queue-switch-kind="crossfade" aria-pressed="${crossfadeOn ? "true" : "false"}">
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
      switchBtn.addEventListener("click", async () => {
        const switchId = switchBtn.getAttribute("data-queue-switch");
        const switchKind = switchBtn.getAttribute("data-queue-switch-kind") || "";
        if (!switchId || !this._hass) return;
        triggerHaptic("selection");
        const wasOn = this._hass.states?.[switchId]?.state === "on";
        const optimisticOn = !wasOn;
        switchBtn.classList.toggle("active", optimisticOn);
        switchBtn.setAttribute("aria-pressed", optimisticOn ? "true" : "false");
        const result = await toggleSpeakerQueueSwitch(this._hass, {
          switchEntityId: switchId,
          kind: switchKind,
          playerEntityId: activeSpeaker?.groupLeaderId || activeSpeaker?.entityId || null,
          fallbackPlayerEntityId: activeSpeaker?.entityId || null,
        });
        if (result.ok) {
          if (result.disabledRepeat) {
            this._showToast(translate("toast.autoplay_repeat_disabled", language));
          }
        } else {
          switchBtn.classList.toggle("active", wasOn);
          switchBtn.setAttribute("aria-pressed", wasOn ? "true" : "false");
          this._showToast(translate("toast.queue_switch_error", language));
        }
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

