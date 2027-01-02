/**
 * Shared Customize Navigation dialog & drag-and-drop reorder helper for `custom:mj-navbar-card`.
 * Extracted from `mj-navbar-card.js` to keep the portal runtime lean and cleanly modular.
 */

import { acquireModalOverlayLock } from "./dialog_host.js";
import {
  bindNativeDialogClose,
  blurDeepActiveElementIfPointer,
  configureAdaptiveDialog,
  consumeHistoryEntryWithBack,
  escapeHtml,
  prefersReducedMotion,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  isPrefsSyncedToUser,
  togglePrefsSyncScope,
} from "./dashboard_prefs_sync.js";
import {
  HANDLE_DRAG_START_DISTANCE_PX,
  MOUSE_DRAG_START_DISTANCE_PX,
  TOUCH_DRAG_HOLD_DELAY_MS,
  TOUCH_EDGE_SWIPE_GUARD_PX,
  TOUCH_HANDLE_EDGE_GUARD_PX,
  TOUCH_HOLD_CANCEL_DISTANCE_PX,
  findScrollableAncestor,
  isTouchInViewportEdgeZone,
  resolveVerticalListDropTargetIndex,
  translateEditor,
} from "./bento_editor.js";

export function openNavbarCustomizerDialog(portal, { fromHash = false, customizerHash = "#customize-navbar" } = {}) {
  if (portal.customizerOpen) {
    return;
  }
  portal.suppressCustomizerHashReopen = false;
  portal.customizerOpen = true;
  if (fromHash || window.location.hash === customizerHash) {
    portal.customizerHistoryMode =
      window.history.state?.__mjPopupHash === customizerHash ? "hash" : null;
  } else {
    try {
      const existingState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      window.history.pushState(
        { ...existingState, __mjNavbarCustomizer: true },
        "",
        window.location.href
      );
      portal.customizerHistoryMode = "state";
    } catch {
      portal.customizerHistoryMode = null;
    }
  }
  portal.render(true);
}

export function consumeNavbarCustomizerHistoryEntry(portal, customizerHash = "#customize-navbar") {
  const mode = portal.customizerHistoryMode;
  portal.customizerHistoryMode = null;
  if (mode === "hash") {
    if (window.location.hash === customizerHash) {
      if (window.history.state?.__mjPopupHash === customizerHash) {
        portal.suppressCustomizerHashReopen = true;
        consumeHistoryEntryWithBack({ suppressHashchange: true });
      } else {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
      }
    }
    return;
  }
  if (mode === "state") {
    if (window.history.state?.__mjNavbarCustomizer) {
      consumeHistoryEntryWithBack();
    }
    return;
  }
  if (window.location.hash === customizerHash) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`
    );
  }
}

export function closeNavbarCustomizerDialog(portal, { fromPopState = false, customizerHash = "#customize-navbar" } = {}) {
  portal.customizerOpen = false;
  if (fromPopState) {
    portal.customizerHistoryMode = null;
  } else {
    consumeNavbarCustomizerHistoryEntry(portal, customizerHash);
  }
  teardownNavbarCustomizerDialog(portal, true);
  portal.render(true);
  window.requestAnimationFrame(() => {
    blurDeepActiveElementIfPointer();
  });
}

export function teardownNavbarCustomizerDialog(portal, animate = false) {
  if (typeof portal.activeCustomizerDragCleanup === "function") {
    const cleanup = portal.activeCustomizerDragCleanup;
    portal.activeCustomizerDragCleanup = null;
    cleanup();
  }
  portal.isDraggingCustomizer = false;
  if (portal.customizerCloseTimer !== null) {
    window.clearTimeout(portal.customizerCloseTimer);
    portal.customizerCloseTimer = null;
  }
  const releaseLock = () => {
    if (typeof portal.releaseCustomizerModalLock === "function") {
      const release = portal.releaseCustomizerModalLock;
      portal.releaseCustomizerModalLock = null;
      release();
    }
  };
  const dialogEl = portal.customizerDialogEl;
  if (!dialogEl) {
    releaseLock();
    if (portal.customizerLayerEl) {
      portal.customizerLayerEl.innerHTML = "";
    }
    portal.customizerBodyEl = null;
    return;
  }
  if (animate && dialogEl.tagName === "HA-ADAPTIVE-DIALOG") {
    dialogEl.open = false;
    portal.customizerCloseTimer = window.setTimeout(() => {
      portal.customizerCloseTimer = null;
      if (!portal.customizerOpen && portal.customizerDialogEl === dialogEl) {
        dialogEl.remove();
        portal.customizerDialogEl = null;
        portal.customizerBodyEl = null;
        releaseLock();
      }
    }, 380);
  } else {
    dialogEl.remove();
    portal.customizerDialogEl = null;
    portal.customizerBodyEl = null;
    releaseLock();
  }
}

export function syncNavbarCustomizerDialog(
  portal,
  {
    config,
    effective,
    routes,
    language,
    hass,
    maxCustomMiddleRoutes,
    translate,
    getRouteAccentStyle,
    writeStoredCustomRouteIds,
    customizerHash = "#customize-navbar",
  }
) {
  if (!portal.customizerLayerEl) {
    return;
  }
  if (!portal.customizerOpen || !effective.canCustomize) {
    if (portal.customizerDialogEl) {
      teardownNavbarCustomizerDialog(portal, true);
    }
    return;
  }

  if (portal.customizerCloseTimer !== null) {
    window.clearTimeout(portal.customizerCloseTimer);
    portal.customizerCloseTimer = null;
  }

  const titleText = translate("nav.customize_title", language);
  const resetLabel = translate("nav.reset", language);

  if (!portal.customizerDialogEl) {
    const hasAdaptiveDialog =
      typeof customElements !== "undefined" && Boolean(customElements.get("ha-adaptive-dialog"));

    if (hasAdaptiveDialog) {
      const dialogEl = document.createElement("ha-adaptive-dialog");
      configureAdaptiveDialog(dialogEl, { tagName: "ha-adaptive-dialog", allowModeChange: false });
      dialogEl.setAttribute("width", "medium");
      dialogEl.setAttribute("flexcontent", "");
      dialogEl.setAttribute("header-title", titleText);
      dialogEl.headerTitle = titleText;
      dialogEl.width = "medium";
      dialogEl.flexcontent = true;
      dialogEl.style.setProperty("--dialog-content-padding", "0");
      if (hass) {
        dialogEl.hass = hass;
      }

      const actionsSlot = document.createElement("div");
      actionsSlot.setAttribute("slot", "headerActionItems");
      actionsSlot.className = "dialog-header-actions";

      const syncBtn = document.createElement("button");
      syncBtn.type = "button";
      syncBtn.className = "header-icon-btn";
      syncBtn.id = "nav-cust-sync-btn";
      const updateSyncBtnState = () => {
        const synced = isPrefsSyncedToUser();
        const label = translateEditor(synced ? "toolbar.sync_user" : "toolbar.sync_device", language);
        const tip = translateEditor(
          synced ? "toolbar.sync_user_tooltip" : "toolbar.sync_device_tooltip",
          language
        );
        syncBtn.title = tip;
        syncBtn.setAttribute("aria-label", `${label}: ${tip}`);
        syncBtn.setAttribute("aria-pressed", synced ? "true" : "false");
        syncBtn.style.color = synced ? "var(--primary-color, #03a9f4)" : "";
        syncBtn.innerHTML = `<ha-ripple></ha-ripple><ha-icon icon="${synced ? "mdi:cloud-check-outline" : "mdi:cellphone"}"></ha-icon>`;
      };
      updateSyncBtnState();
      syncBtn.addEventListener("click", () => {
        triggerHaptic("selection");
        togglePrefsSyncScope(portal.getLiveHass());
        updateSyncBtnState();
        portal.render(true);
      });
      actionsSlot.appendChild(syncBtn);

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "header-icon-btn";
      resetBtn.id = "nav-cust-reset-btn";
      resetBtn.title = resetLabel;
      resetBtn.setAttribute("aria-label", resetLabel);
      resetBtn.innerHTML = `<ha-ripple></ha-ripple><ha-icon icon="mdi:restore"></ha-icon>`;
      resetBtn.addEventListener("click", () => {
        triggerHaptic("selection");
        writeStoredCustomRouteIds(null);
        portal.render(true);
      });
      actionsSlot.appendChild(resetBtn);

      const doneLabel = translate("nav.done", language);
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "header-text-btn";
      doneBtn.id = "nav-cust-done-btn";
      doneBtn.setAttribute("aria-label", doneLabel);
      doneBtn.innerHTML = `<ha-ripple></ha-ripple><span>${escapeHtml(doneLabel)}</span>`;
      doneBtn.addEventListener("click", () => {
        triggerHaptic("selection");
        closeNavbarCustomizerDialog(portal, { customizerHash });
      });
      actionsSlot.appendChild(doneBtn);
      dialogEl.appendChild(actionsSlot);

      const bodyEl = document.createElement("div");
      bodyEl.className = "nav-cust-body";
      dialogEl.appendChild(bodyEl);

      const onNativeClosed = () => {
        if (portal.customizerDialogEl !== dialogEl) {
          return;
        }
        const wasOpen = portal.customizerOpen;
        portal.customizerOpen = false;
        if (wasOpen) {
          consumeNavbarCustomizerHistoryEntry(portal, customizerHash);
        } else {
          portal.customizerHistoryMode = null;
        }
        dialogEl.remove();
        portal.customizerDialogEl = null;
        portal.customizerBodyEl = null;
        if (typeof portal.releaseCustomizerModalLock === "function") {
          const release = portal.releaseCustomizerModalLock;
          portal.releaseCustomizerModalLock = null;
          release();
        }
        portal.render(true);
      };
      bindNativeDialogClose(dialogEl, onNativeClosed, { tagName: "ha-adaptive-dialog" });

      portal.customizerLayerEl.innerHTML = "";
      portal.customizerLayerEl.appendChild(dialogEl);
      portal.customizerDialogEl = dialogEl;
      portal.customizerBodyEl = bodyEl;
      if (!portal.releaseCustomizerModalLock) {
        portal.releaseCustomizerModalLock = acquireModalOverlayLock("navbar_customizer");
      }

      window.requestAnimationFrame(() => {
        if (portal.customizerDialogEl === dialogEl && portal.customizerOpen) {
          dialogEl.open = true;
        }
      });
    } else {
      const backdrop = document.createElement("div");
      backdrop.className = "nav-customizer-backdrop";
      backdrop.id = "nav-customizer-backdrop";
      backdrop.innerHTML = `
        <div class="nav-customizer-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(titleText)}">
          <div class="nav-cust-header">
            <span class="nav-cust-title">${escapeHtml(titleText)}</span>
            <div class="dialog-header-actions">
              <button type="button" class="header-icon-btn" id="nav-cust-reset-btn" title="${escapeHtml(resetLabel)}" aria-label="${escapeHtml(resetLabel)}">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:restore"></ha-icon>
              </button>
              <button type="button" class="header-icon-btn" id="nav-cust-close-btn" aria-label="${escapeHtml(translate("nav.done", language))}">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          </div>
          <div class="nav-cust-body" id="nav-cust-fallback-body"></div>
        </div>
      `;
      backdrop.addEventListener("click", (evt) => {
        if (evt.target?.id === "nav-customizer-backdrop") {
          closeNavbarCustomizerDialog(portal, { customizerHash });
        }
      });
      backdrop.querySelector("#nav-cust-close-btn")?.addEventListener("click", () => {
        closeNavbarCustomizerDialog(portal, { customizerHash });
      });
      backdrop.querySelector("#nav-cust-reset-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        writeStoredCustomRouteIds(null);
        portal.render(true);
      });
      portal.customizerLayerEl.innerHTML = "";
      portal.customizerLayerEl.appendChild(backdrop);
      portal.customizerDialogEl = backdrop;
      portal.customizerBodyEl = backdrop.querySelector("#nav-cust-fallback-body");
    }
  } else if (portal.customizerDialogEl.tagName === "HA-ADAPTIVE-DIALOG") {
    portal.customizerDialogEl.setAttribute("header-title", titleText);
    portal.customizerDialogEl.headerTitle = titleText;
    if (hass) {
      portal.customizerDialogEl.hass = hass;
    }
  }

  if (!portal.customizerBodyEl) {
    return;
  }

  const activeMiddleSet = new Set(effective.middleIds);
  const availableCatalog = Array.isArray(effective.availableCatalog)
    ? effective.availableCatalog
    : Array.isArray(config.available_routes)
      ? config.available_routes
      : [];
  const unselectedRoutes = availableCatalog.filter((route) => !activeMiddleSet.has(route.id));
  const homeEntry = routes[0];
  const moreEntry = routes[routes.length - 1];
  const canAddMore = effective.middleIds.length < maxCustomMiddleRoutes;

  portal.customizerBodyEl.innerHTML = `
    <div class="nav-cust-hint">${escapeHtml(translate("nav.customize_hint", language))}</div>
    <div class="nav-cust-section-row">
      <span class="nav-cust-section-title">${escapeHtml(translate("nav.active_section", language))}</span>
      <span class="nav-cust-counter">${effective.middleIds.length} / ${maxCustomMiddleRoutes}</span>
    </div>
    <div class="nav-cust-list">
      <div class="nav-cust-row is-locked">
        <span class="nav-cust-row-left">
          <span class="nav-cust-icon-badge" style="${getRouteAccentStyle("home")}">
            <ha-icon icon="${escapeHtml(homeEntry.icon_selected || homeEntry.icon)}"></ha-icon>
          </span>
          <span>${escapeHtml(homeEntry.label)}</span>
        </span>
        <span class="nav-cust-pill">
          <ha-icon icon="mdi:lock-outline"></ha-icon>
          <span>${escapeHtml(translate("nav.pinned", language))}</span>
        </span>
      </div>
      <div class="nav-cust-sortable" id="nav-cust-sortable">
        ${effective.middleIds
          .map((routeId) => {
            const entry = effective.availableById.get(routeId);
            if (!entry) return "";
            return `
              <div class="nav-cust-row is-draggable" data-nav-drag-id="${escapeHtml(routeId)}" role="listitem" tabindex="0" aria-label="${escapeHtml(entry.label)}">
                <span class="nav-cust-row-left">
                  <span class="nav-cust-drag-handle" data-nav-drag-handle="${escapeHtml(routeId)}" aria-hidden="true">
                    <ha-icon icon="mdi:drag-vertical"></ha-icon>
                  </span>
                  <span class="nav-cust-icon-badge" style="${getRouteAccentStyle(routeId)}">
                    <ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon>
                  </span>
                  <span class="nav-cust-row-label">${escapeHtml(entry.label)}</span>
                </span>
                <span class="nav-cust-row-actions">
                  <button type="button" class="nav-cust-icon-btn" data-nav-remove="${escapeHtml(routeId)}" title="${escapeHtml(translate("nav.remove", language))}" aria-label="${escapeHtml(translate("nav.remove", language))}">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:close"></ha-icon>
                  </button>
                </span>
              </div>
            `;
          })
          .join("")}
      </div>
      <div class="nav-cust-row is-locked">
        <span class="nav-cust-row-left">
          <span class="nav-cust-icon-badge" style="${getRouteAccentStyle("more")}">
            <ha-icon icon="${escapeHtml(moreEntry.icon_selected || moreEntry.icon)}"></ha-icon>
          </span>
          <span>${escapeHtml(moreEntry.label)}</span>
        </span>
        <span class="nav-cust-pill">
          <ha-icon icon="mdi:lock-outline"></ha-icon>
          <span>${escapeHtml(translate("nav.pinned", language))}</span>
        </span>
      </div>
    </div>
    ${
      unselectedRoutes.length > 0
        ? `
          <div class="nav-cust-section-row">
            <span class="nav-cust-section-title">${escapeHtml(translate("nav.available_section", language))}</span>
          </div>
          <div class="nav-cust-list">
            ${unselectedRoutes
              .map(
                (entry) => `
                  <button type="button" class="nav-cust-row is-add-row" data-nav-add="${escapeHtml(entry.id)}" ${canAddMore ? "" : "disabled"} aria-label="${escapeHtml(`${translate("nav.add", language)}: ${entry.label}`)}">
                    <ha-ripple></ha-ripple>
                    <span class="nav-cust-row-left">
                      <span class="nav-cust-icon-badge" style="${getRouteAccentStyle(entry.id)}">
                        <ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon>
                      </span>
                      <span class="nav-cust-row-label">${escapeHtml(entry.label)}</span>
                    </span>
                    <span class="nav-cust-add-pill">
                      <ha-icon icon="mdi:plus"></ha-icon>
                      <span>${escapeHtml(translate("nav.add", language))}</span>
                    </span>
                  </button>
                `
              )
              .join("")}
          </div>
        `
        : ""
    }
  `;

  portal.customizerBodyEl.querySelectorAll("[data-nav-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const routeId = btn.getAttribute("data-nav-add");
      if (!routeId || effective.middleIds.length >= maxCustomMiddleRoutes) {
        return;
      }
      triggerHaptic("light");
      writeStoredCustomRouteIds([...effective.middleIds, routeId]);
      portal.render(true);
    });
  });
  portal.customizerBodyEl.querySelectorAll("[data-nav-remove]").forEach((btn) => {
    btn.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.stopPropagation();
    });
    btn.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      const routeId = btn.getAttribute("data-nav-remove");
      if (!routeId) {
        return;
      }
      triggerHaptic("light");
      writeStoredCustomRouteIds(effective.middleIds.filter((id) => id !== routeId));
      portal.render(true);
    });
  });

  const sortableList = portal.customizerBodyEl.querySelector("#nav-cust-sortable");
  if (!sortableList) {
    return;
  }

  const reducedMotion = prefersReducedMotion();
  const flipCleanupTimers = new WeakMap();
  let isActiveListTouchDrag = false;
  const getCurrentOrder = () =>
    Array.from(sortableList.querySelectorAll("[data-nav-drag-id]"))
      .map((row) => row.getAttribute("data-nav-drag-id"))
      .filter(Boolean);

  // Prevent enclosing <ha-adaptive-dialog> / <ha-bottom-sheet> swipe-to-dismiss
  // from hijacking touch drags inside the sortable list, while keeping OS screen-edge
  // back swipes completely unblocked.
  sortableList.addEventListener(
    "touchstart",
    (touchEvent) => {
      const firstTouch = touchEvent.touches?.[0];
      if (
        firstTouch &&
        isTouchInViewportEdgeZone(
          firstTouch.clientX,
          window.innerWidth || 0,
          TOUCH_HANDLE_EDGE_GUARD_PX
        )
      ) {
        return;
      }
      if (touchEvent.target?.closest?.("[data-nav-drag-handle]")) {
        touchEvent.stopPropagation();
      }
    },
    { passive: true }
  );
  sortableList.addEventListener(
    "touchmove",
    (touchEvent) => {
      if (isActiveListTouchDrag) {
        if (touchEvent.cancelable) {
          touchEvent.preventDefault();
        }
        touchEvent.stopPropagation();
      }
    },
    { passive: false }
  );

  sortableList.querySelectorAll("[data-nav-drag-id]").forEach((rowEl) => {
    const routeId = rowEl.getAttribute("data-nav-drag-id");
    if (!routeId) return;

    rowEl.addEventListener("contextmenu", (ev) => ev.preventDefault());
    rowEl.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.target !== rowEl) return;
      if (keyEvent.key === "Delete" || keyEvent.key === "Backspace") {
        keyEvent.preventDefault();
        triggerHaptic("light");
        writeStoredCustomRouteIds(effective.middleIds.filter((id) => id !== routeId));
        portal.render(true);
        return;
      }
      if (!keyEvent.altKey) return;
      const dir =
        keyEvent.key === "ArrowUp" ? -1 : keyEvent.key === "ArrowDown" ? 1 : 0;
      if (!dir) return;
      const ids = getCurrentOrder();
      const idx = ids.indexOf(routeId);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= ids.length) return;
      keyEvent.preventDefault();
      const nextIds = [...ids];
      [nextIds[idx], nextIds[nextIdx]] = [nextIds[nextIdx], nextIds[idx]];
      triggerHaptic("selection");
      writeStoredCustomRouteIds(nextIds);
      portal.render(true);
    });

    rowEl.addEventListener("pointerdown", (startEvent) => {
      if (startEvent.button !== 0) return;
      if (startEvent.target?.closest?.("[data-nav-remove]")) return;
      if (typeof portal.activeCustomizerDragCleanup === "function") {
        const previousCleanup = portal.activeCustomizerDragCleanup;
        portal.activeCustomizerDragCleanup = null;
        previousCleanup();
      }

      const activePointerId = startEvent.pointerId;
      const isHandle = Boolean(startEvent.target?.closest?.("[data-nav-drag-handle]"));
      const isTouch = startEvent.pointerType === "touch";
      if (
        isTouch &&
        isTouchInViewportEdgeZone(
          startEvent.clientX,
          window.innerWidth || 0,
          isHandle ? TOUCH_HANDLE_EDGE_GUARD_PX : TOUCH_EDGE_SWIPE_GUARD_PX
        )
      ) {
        return;
      }
      const startX = startEvent.clientX;
      const startY = startEvent.clientY;
      let latestClientX = startX;
      let latestClientY = startY;
      let isDragging = false;
      let didReorder = false;
      let liftTimer = null;
      let ghostEl = null;
      let ghostOffsetX = 0;
      let ghostOffsetY = 0;
      let grabOffsetY = 0;
      let draggedHeight = 0;
      let rowLeft = 0;
      const scrollContainer = findScrollableAncestor(sortableList);
      const initialScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
      const initialWindowScrollY = typeof window !== "undefined" ? window.scrollY || 0 : 0;
      let arePendingGuardsAttached = false;

      const hasPendingScrollChanged = () =>
        (scrollContainer && Math.abs(scrollContainer.scrollTop - initialScrollTop) > 1) ||
        Math.abs((window.scrollY || 0) - initialWindowScrollY) > 1;

      const onPendingScroll = () => {
        if (!isDragging) {
          finishDrag(false);
        }
      };

      const onSecondaryPointerDown = (otherEvent) => {
        if (!isDragging && otherEvent.pointerId !== activePointerId) {
          finishDrag(false);
        }
      };

      const detachPendingGuards = () => {
        if (!arePendingGuardsAttached) return;
        arePendingGuardsAttached = false;
        window.removeEventListener("scroll", onPendingScroll, true);
        if (scrollContainer && scrollContainer !== window) {
          scrollContainer.removeEventListener("scroll", onPendingScroll);
        }
        window.removeEventListener("pointerdown", onSecondaryPointerDown, true);
      };

      const positionGhost = (viewportLeft, viewportTop, scale = 1.02) => {
        if (!ghostEl) return;
        ghostEl.style.transform = `translate3d(${viewportLeft - ghostOffsetX}px, ${viewportTop - ghostOffsetY}px, 0) scale(${scale})`;
      };

      const startDrag = (clientY, anchorY = clientY) => {
        if (isDragging) return;
        isDragging = true;
        isActiveListTouchDrag = isTouch;
        portal.isDraggingCustomizer = true;
        detachPendingGuards();
        triggerHaptic(isTouch ? "medium" : "light");

        const rect = rowEl.getBoundingClientRect();
        rowLeft = rect.left;
        draggedHeight = rect.height;
        grabOffsetY = anchorY - rect.top;

        ghostEl = rowEl.cloneNode(true);
        ghostEl.classList.remove("is-dragging-source");
        ghostEl.classList.add("nav-cust-drag-ghost");
        ghostEl.style.transition = "none";
        ghostEl.style.width = `${rect.width}px`;
        ghostEl.style.height = `${rect.height}px`;
        ghostEl.style.transform = "translate3d(0, 0, 0)";
        (portal.customizerBodyEl || portal.shadowRoot).appendChild(ghostEl);
        const baseRect = ghostEl.getBoundingClientRect();
        ghostOffsetX = baseRect.left;
        ghostOffsetY = baseRect.top;
        positionGhost(rowLeft, clientY - grabOffsetY, 1.02);
        rowEl.classList.add("is-dragging-source");
        try {
          rowEl.setPointerCapture(activePointerId);
        } catch {
          // Ignore unsupported pointer capture.
        }
      };

      const onMove = (moveEvent) => {
        if (moveEvent.pointerId !== activePointerId) return;
        latestClientX = moveEvent.clientX;
        latestClientY = moveEvent.clientY;
        const dy = moveEvent.clientY - startY;
        const dx = moveEvent.clientX - startX;
        if (!isDragging) {
          if (isTouch && !isHandle) {
            if (Math.hypot(dx, dy) > TOUCH_HOLD_CANCEL_DISTANCE_PX || hasPendingScrollChanged()) {
              finishDrag(false);
            }
            return;
          }
          const startThreshold = isHandle
            ? HANDLE_DRAG_START_DISTANCE_PX
            : MOUSE_DRAG_START_DISTANCE_PX;
          if (Math.hypot(dx, dy) < startThreshold) {
            return;
          }
          startDrag(moveEvent.clientY, startY);
        }
        if (moveEvent.cancelable) {
          moveEvent.preventDefault();
        }
        const ghostViewportTop = moveEvent.clientY - grabOffsetY;
        positionGhost(rowLeft, ghostViewportTop, 1.02);

        const siblings = Array.from(sortableList.querySelectorAll("[data-nav-drag-id]"));
        const dragIdx = siblings.indexOf(rowEl);
        if (dragIdx < 0 || siblings.length < 2) return;

        const listRect = sortableList.getBoundingClientRect();
        const listOriginY = listRect.top + sortableList.clientTop;
        const slotBoxes = siblings.map((candidate) => ({
          top: candidate.offsetTop,
          bottom: candidate.offsetTop + candidate.offsetHeight,
        }));
        const draggedCenterY = ghostViewportTop + draggedHeight / 2 - listOriginY;
        const targetIdx = resolveVerticalListDropTargetIndex(
          slotBoxes,
          dragIdx,
          draggedCenterY
        );
        if (targetIdx === dragIdx) return;

        const targetRow = siblings[targetIdx];
        if (!targetRow || targetRow === rowEl) return;

        const beforeVisualTops = new Map();
        if (!reducedMotion) {
          siblings.forEach((sibling) => {
            if (sibling !== rowEl) {
              beforeVisualTops.set(sibling, sibling.getBoundingClientRect().top);
            }
          });
        }
        if (dragIdx < targetIdx) {
          targetRow.after(rowEl);
        } else {
          targetRow.before(rowEl);
        }
        didReorder = true;
        triggerHaptic("selection");
        if (!reducedMotion) {
          const updatedListRect = sortableList.getBoundingClientRect();
          const updatedListOriginY = updatedListRect.top + sortableList.clientTop;
          beforeVisualTops.forEach((beforeTop, sibling) => {
            const afterLayoutTop = updatedListOriginY + sibling.offsetTop;
            const deltaY = beforeTop - afterLayoutTop;
            if (Math.abs(deltaY) < 1) return;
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

      const onTouchMove = (ev) => {
        if (isDragging && ev.cancelable) ev.preventDefault();
      };

      const finishDrag = (shouldCommit) => {
        if (liftTimer !== null) {
          window.clearTimeout(liftTimer);
          liftTimer = null;
        }
        detachPendingGuards();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        isActiveListTouchDrag = false;
        if (portal.activeCustomizerDragCleanup === cancelDrag) {
          portal.activeCustomizerDragCleanup = null;
        }
        if (!isDragging) {
          return;
        }
        isDragging = false;
        const settledGhost = ghostEl;
        ghostEl = null;
        const finalOrder = shouldCommit && didReorder ? getCurrentOrder() : null;

        const finalizeState = () => {
          settledGhost?.remove();
          rowEl.classList.remove("is-dragging-source");
          portal.isDraggingCustomizer = false;
          if (finalOrder) {
            writeStoredCustomRouteIds(finalOrder);
            portal.render(true);
          } else if (portal.pendingDeferredRender && portal.customizerOpen) {
            portal.render(false);
          }
        };

        if (settledGhost && !reducedMotion && shouldCommit && settledGhost.isConnected) {
          const landRect = rowEl.getBoundingClientRect();
          settledGhost.style.transition =
            "transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease";
          settledGhost.style.transform = `translate3d(${landRect.left - ghostOffsetX}px, ${landRect.top - ghostOffsetY}px, 0) scale(1)`;
          settledGhost.style.opacity = "0.95";
          window.setTimeout(finalizeState, 155);
        } else {
          finalizeState();
        }
      };

      const cancelDrag = () => finishDrag(false);
      const onUp = (upEvent) => {
        if (upEvent.pointerId !== activePointerId) return;
        finishDrag(true);
      };
      const onCancel = (cancelEvent) => {
        if (cancelEvent.pointerId !== activePointerId) return;
        finishDrag(false);
      };
      portal.activeCustomizerDragCleanup = cancelDrag;
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);

      if (isHandle) {
        isActiveListTouchDrag = isTouch;
        startEvent.stopPropagation();
        if (!isTouch && startEvent.cancelable) startEvent.preventDefault();
      } else if (isTouch) {
        arePendingGuardsAttached = true;
        window.addEventListener("scroll", onPendingScroll, { passive: true, capture: true });
        if (scrollContainer && scrollContainer !== window) {
          scrollContainer.addEventListener("scroll", onPendingScroll, { passive: true });
        }
        window.addEventListener("pointerdown", onSecondaryPointerDown, { passive: true, capture: true });
        liftTimer = window.setTimeout(() => {
          liftTimer = null;
          if (
            Math.hypot(latestClientX - startX, latestClientY - startY) > TOUCH_HOLD_CANCEL_DISTANCE_PX ||
            hasPendingScrollChanged()
          ) {
            finishDrag(false);
            return;
          }
          startDrag(latestClientY);
        }, TOUCH_DRAG_HOLD_DELAY_MS);
      }
    });
  });
}
