/**
 * Shared native dialog and Top-Layer popover lifecycle plumbing for MJ Home Dashboard.
 *
 * Consolidates two repeated UI infrastructure layers without coupling domain UIs:
 * 1. `createAdaptiveDialogSession()` — manages `<ha-adaptive-dialog>` / `<ha-dialog>` mounting,
 *    scoped `window.history.pushState` + `consumeHistoryEntryWithBack()`, capture-phase `popstate`
 *    and `location-changed` dismissal, 380ms close animation teardown tokens, slotted Top-Layer
 *    popover hosts, and theme-var syncing.
 * 2. `openAnchoredTopLayerPopover()` — manages anchored `popover="manual"` portals (no backdrop,
 *    renders above open dialogs) with viewport clamping, trigger-reclick toggle suppression,
 *    outside-click/touch/scroll/resize/Escape dismissal, and exit transitions.
 * 3. `observeHomeAssistantUpdates()` — lightweight reference-equality observer on `<home-assistant>.hass`
 *    that eliminates redundant global WebSocket `subscribeEvents("state_changed")` streams.
 */

import {
  bindNativeDialogClose,
  blurDeepActiveElementIfPointer,
  configureAdaptiveDialog,
  consumeHistoryEntryWithBack,
  copyThemeVars,
  detectNativeDialogTag,
} from "./ui_helpers.js";

export const NESTED_DIALOG_STATE_EVENT = "mj-nested-dialog-state";
export const MODAL_OVERLAY_STATE_EVENT = "mj-modal-overlay-state";

let activeAdaptiveDialogCount = 0;
const activeModalOverlayOwners = new Set();
let nextModalOwnerId = 0;

/**
 * Returns the number of currently open imperative adaptive dialog sessions
 * (such as Edit task or Manage lists) so underlying full-height popups can
 * pause dynamic viewport resizing while obscured.
 *
 * @returns {number}
 */
export function getActiveAdaptiveDialogCount() {
  return activeAdaptiveDialogCount;
}

/**
 * Returns the number of currently open full-screen/bottom-sheet modals across
 * `mj-popup-card` and `createAdaptiveDialogSession` so mobile fixed chrome
 * (such as the blurred bottom navbar) can pause layout and GPU blur while obscured.
 *
 * @returns {number}
 */
export function getActiveModalOverlayCount() {
  return activeModalOverlayOwners.size;
}

function notifyModalOverlayStateChanged() {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") {
    return;
  }
  try {
    window.dispatchEvent(
      new CustomEvent(MODAL_OVERLAY_STATE_EVENT, {
        detail: { openCount: activeModalOverlayOwners.size },
      })
    );
  } catch {
    // Ignore in restricted environments without CustomEvent support.
  }
}

/**
 * Acquires an idempotent modal-overlay lock and returns a release callback.
 *
 * @param {string} [label="modal"] - Optional diagnostic label for the lock owner.
 * @returns {Function} Idempotent release function.
 */
export function acquireModalOverlayLock(label = "modal") {
  const ownerToken = `${label}_${++nextModalOwnerId}`;
  activeModalOverlayOwners.add(ownerToken);
  notifyModalOverlayStateChanged();
  let isReleased = false;
  return () => {
    if (isReleased) {
      return;
    }
    isReleased = true;
    if (activeModalOverlayOwners.delete(ownerToken)) {
      notifyModalOverlayStateChanged();
    }
  };
}

function notifyNestedDialogStateChanged() {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") {
    return;
  }
  try {
    window.dispatchEvent(
      new CustomEvent(NESTED_DIALOG_STATE_EVENT, {
        detail: { openCount: activeAdaptiveDialogCount },
      })
    );
  } catch {
    // Ignore in restricted environments without CustomEvent support.
  }
}

/**
 * Observes live `<home-assistant>.hass` reference updates while an imperative dialog is open
 * without opening a duplicate global WebSocket `state_changed` subscription.
 * Automatically pauses when the browser tab is hidden.
 *
 * @param {Function} onChange - Invoked with `(hass)` whenever `hass.states` changes.
 * @param {Object} [options={}] - Optional `{ getHass, intervalMs = 250, isPaused }`.
 * @returns {Function} Cleanup function stopping the observer.
 */
export function observeHomeAssistantUpdates(
  onChange,
  { getHass = null, intervalMs = 250, isPaused = null } = {}
) {
  if (typeof onChange !== "function") {
    return () => {};
  }
  const resolveHass = () => {
    if (typeof getHass === "function") {
      return getHass();
    }
    try {
      return document.querySelector("home-assistant")?.hass || null;
    } catch {
      return null;
    }
  };

  let lastStatesRef = resolveHass()?.states || null;
  let stopped = false;

  const tick = () => {
    if (stopped) {
      return;
    }
    if (typeof document !== "undefined" && document.hidden) {
      return;
    }
    if (typeof isPaused === "function" && isPaused()) {
      return;
    }
    const hass = resolveHass();
    if (!hass?.states || hass.states === lastStatesRef) {
      return;
    }
    lastStatesRef = hass.states;
    onChange(hass);
  };

  const timerId = globalThis.setInterval(tick, Math.max(120, Number(intervalMs) || 250));
  const onVisibilityChange = () => {
    if (typeof document !== "undefined" && !document.hidden) {
      tick();
    }
  };
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  return () => {
    stopped = true;
    globalThis.clearInterval(timerId);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };
}

/**
 * Creates a reusable lifecycle session for an imperative `<ha-adaptive-dialog>` / `<ha-dialog>`.
 *
 * @param {Object} options - Session configuration.
 * @returns {{
 *   open: Function,
 *   close: Function,
 *   syncHass: Function,
 *   isOpen: Function,
 *   getDialogElement: Function,
 *   getPopoverHost: Function,
 *   destroy: Function,
 * }}
 */
export function createAdaptiveDialogSession({
  mountTarget,
  historyStateKey = "__mjAdaptiveDialogToken",
  width = "medium",
  flexcontent = true,
  allowModeChange = true,
  preferDialogTag = null,
  headerTitle = "",
  headerSubtitle = "",
  headerSubtitlePosition = "above",
  hostElementForTheme = null,
  extraThemeVars = [],
  onClosed = null,
  onFallbackOpen = null,
  onFallbackClose = null,
} = {}) {
  let isOpen = false;
  let openToken = 0;
  let dialogEl = null;
  let popoverHostEl = null;
  let closeTimerId = null;
  let hasHistoryEntry = false;
  let activeHistoryToken = "";
  let isUsingFallback = false;
  let hasCountedActiveSession = false;
  let releaseModalOverlayLock = null;

  const setSessionCounted = (nextActive) => {
    const normalized = Boolean(nextActive);
    if (hasCountedActiveSession === normalized) {
      return;
    }
    hasCountedActiveSession = normalized;
    activeAdaptiveDialogCount = Math.max(0, activeAdaptiveDialogCount + (normalized ? 1 : -1));
    notifyNestedDialogStateChanged();
    if (normalized) {
      if (!releaseModalOverlayLock) {
        releaseModalOverlayLock = acquireModalOverlayLock(historyStateKey);
      }
    } else if (releaseModalOverlayLock) {
      const release = releaseModalOverlayLock;
      releaseModalOverlayLock = null;
      release();
    }
  };

  const removeWindowListeners = () => {
    window.removeEventListener("popstate", handlePopState, true);
    window.removeEventListener("location-changed", handleLocationChanged);
    window.removeEventListener("keydown", handleKeyDown);
  };

  const clearHistoryIfOwned = () => {
    if (!hasHistoryEntry) {
      return;
    }
    hasHistoryEntry = false;
    const expectedToken = activeHistoryToken;
    activeHistoryToken = "";
    try {
      if (expectedToken && window.history.state?.[historyStateKey] === expectedToken) {
        consumeHistoryEntryWithBack();
      } else if (!expectedToken) {
        consumeHistoryEntryWithBack();
      }
    } catch {
      // Ignore history API restrictions.
    }
  };

  const finishTeardown = (expectedDialogEl = null) => {
    if (closeTimerId !== null) {
      globalThis.clearTimeout(closeTimerId);
      closeTimerId = null;
    }
    removeWindowListeners();
    clearHistoryIfOwned();

    const targetDialog = expectedDialogEl || dialogEl;
    if (expectedDialogEl && dialogEl !== expectedDialogEl) {
      return;
    }

    isOpen = false;
    dialogEl = null;
    popoverHostEl = null;
    setSessionCounted(false);

    if (isUsingFallback) {
      isUsingFallback = false;
      onFallbackClose?.();
    } else if (targetDialog) {
      try {
        targetDialog.open = false;
      } catch {
        // Ignore stale Lit state errors.
      }
      targetDialog.remove?.();
    }

    blurDeepActiveElementIfPointer();
    onClosed?.();
  };

  const close = ({ animate = true, popHistory = true } = {}) => {
    if (!popHistory) {
      hasHistoryEntry = false;
      activeHistoryToken = "";
    }
    if (!isOpen && !dialogEl && !isUsingFallback) {
      return;
    }
    if (closeTimerId !== null) {
      globalThis.clearTimeout(closeTimerId);
      closeTimerId = null;
    }

    if (isUsingFallback || !dialogEl || !animate) {
      openToken += 1;
      finishTeardown(dialogEl);
      return;
    }

    const closingDialog = dialogEl;
    const closingToken = openToken;
    isOpen = false;
    removeWindowListeners();
    clearHistoryIfOwned();

    try {
      closingDialog.open = false;
    } catch {
      finishTeardown(closingDialog);
      return;
    }

    closeTimerId = window.setTimeout(() => {
      closeTimerId = null;
      if (closingToken === openToken && dialogEl === closingDialog) {
        finishTeardown(closingDialog);
      }
    }, 380);
  };

  function handlePopState(popEvent) {
    if (!isOpen) {
      return;
    }
    const currentStateToken = window.history.state?.[historyStateKey];
    if (activeHistoryToken && currentStateToken === activeHistoryToken) {
      return;
    }
    if (typeof popEvent?.stopImmediatePropagation === "function") {
      popEvent.stopImmediatePropagation();
    }
    hasHistoryEntry = false;
    activeHistoryToken = "";
    close({ animate: true, popHistory: false });
  }

  function handleLocationChanged() {
    if (!isOpen) {
      return;
    }
    hasHistoryEntry = false;
    activeHistoryToken = "";
    close({ animate: false, popHistory: false });
  }

  function handleKeyDown(keyEvent) {
    if (isOpen && isUsingFallback && keyEvent.key === "Escape") {
      keyEvent.preventDefault();
      close({ animate: false, popHistory: true });
    }
  }

  const pushScopedHistory = () => {
    try {
      activeHistoryToken = `${historyStateKey}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      window.history.pushState(
        { ...(window.history.state || {}), [historyStateKey]: activeHistoryToken },
        "",
        window.location.href
      );
      hasHistoryEntry = true;
    } catch {
      hasHistoryEntry = false;
      activeHistoryToken = "";
    }
  };

  const open = ({
    hass = null,
    title = headerTitle,
    subtitle = headerSubtitle,
    subtitlePosition = headerSubtitlePosition,
    dialogWidth = width,
    useFlexcontent = flexcontent,
    useAllowModeChange = allowModeChange,
    preferredTag = preferDialogTag,
    contentNode = null,
    headerActionsNode = null,
    footerNode = null,
    pushHistory = true,
  } = {}) => {
    // Discard any prior closing instance cleanly without double-popping history.
    if (dialogEl || isUsingFallback) {
      openToken += 1;
      finishTeardown(dialogEl);
    }

    const token = ++openToken;
    const requestedTag =
      typeof preferredTag === "string" &&
      preferredTag &&
      typeof customElements !== "undefined" &&
      customElements.get(preferredTag)
        ? preferredTag
        : null;
    const tagName = requestedTag || detectNativeDialogTag();

    if (!tagName) {
      if (typeof onFallbackOpen === "function") {
        isOpen = true;
        isUsingFallback = true;
        setSessionCounted(true);
        if (pushHistory) {
          pushScopedHistory();
        }
        window.addEventListener("popstate", handlePopState, true);
        window.addEventListener("location-changed", handleLocationChanged);
        window.addEventListener("keydown", handleKeyDown);
        onFallbackOpen({ title, subtitle, contentNode, headerActionsNode, footerNode, close });
        return true;
      }
      return false;
    }

    const resolvedMount =
      typeof mountTarget === "function" ? mountTarget() : mountTarget || document.body;
    if (!resolvedMount) {
      return false;
    }

    const nextDialog = document.createElement(tagName);
    configureAdaptiveDialog(nextDialog, { tagName, allowModeChange: useAllowModeChange });
    nextDialog.setAttribute("width", dialogWidth);
    nextDialog.width = dialogWidth;
    if (useFlexcontent) {
      nextDialog.setAttribute("flexcontent", "");
      nextDialog.flexcontent = true;
    }
    if (title) {
      nextDialog.setAttribute("header-title", title);
      nextDialog.headerTitle = title;
    }
    if (subtitle) {
      nextDialog.setAttribute("header-subtitle", subtitle);
      nextDialog.headerSubtitle = subtitle;
      if (subtitlePosition) {
        nextDialog.setAttribute("header-subtitle-position", subtitlePosition);
        nextDialog.headerSubtitlePosition = subtitlePosition;
      }
    }
    if (hass) {
      nextDialog.hass = hass;
    }
    if (hostElementForTheme || resolvedMount === document.body) {
      copyThemeVars(hostElementForTheme, nextDialog, extraThemeVars);
    }
    // Use GPU-composited alpha dimming (mathematically equivalent to HA's brightness(68%)
    // backdrop-filter) so Android WebView avoids full-screen backdrop readbacks during
    // virtual keyboard resize animations.
    nextDialog.style?.setProperty("--ha-bottom-sheet-scrim-backdrop-filter", "none");
    nextDialog.style?.setProperty("--ha-dialog-scrim-backdrop-filter", "none");
    nextDialog.style?.setProperty("--ha-bottom-sheet-scrim-color", "rgba(0, 0, 0, 0.32)");
    nextDialog.style?.setProperty("--mdc-dialog-scrim-color", "rgba(0, 0, 0, 0.32)");

    if (headerActionsNode) {
      headerActionsNode.setAttribute("slot", "headerActionItems");
      nextDialog.appendChild(headerActionsNode);
    }
    if (contentNode) {
      nextDialog.appendChild(contentNode);
    }
    if (footerNode) {
      footerNode.setAttribute("slot", "footer");
      nextDialog.appendChild(footerNode);
    }

    popoverHostEl = document.createElement("div");
    popoverHostEl.setAttribute("data-mj-popover-host", "");
    nextDialog.appendChild(popoverHostEl);

    bindNativeDialogClose(
      nextDialog,
      () => {
        if (token !== openToken || dialogEl !== nextDialog) {
          return;
        }
        finishTeardown(nextDialog);
      },
      { tagName }
    );

    if (resolvedMount !== document.body && resolvedMount.hasAttribute?.("data-mj-dialog-host")) {
      resolvedMount.innerHTML = "";
    }
    resolvedMount.appendChild(nextDialog);

    dialogEl = nextDialog;
    isOpen = true;
    isUsingFallback = false;
    setSessionCounted(true);

    if (pushHistory) {
      pushScopedHistory();
    }
    window.addEventListener("popstate", handlePopState, true);
    window.addEventListener("location-changed", handleLocationChanged);

    window.requestAnimationFrame(() => {
      if (token === openToken && dialogEl === nextDialog && isOpen) {
        nextDialog.open = true;
      }
    });

    return true;
  };

  return {
    open,
    close,
    syncHass(nextHass) {
      if (dialogEl && nextHass && "hass" in dialogEl) {
        dialogEl.hass = nextHass;
      }
    },
    isOpen: () => isOpen,
    getDialogElement: () => dialogEl,
    getPopoverHost: () => popoverHostEl,
    destroy: () => close({ animate: false, popHistory: false }),
  };
}

/**
 * Opens an anchored Top-Layer `popover="manual"` portal (no dimmed backdrop) with viewport
 * clamping, trigger-reclick toggle suppression, outside-click dismissal, and exit transition.
 *
 * @param {Object} options - Popover options.
 * @returns {{
 *   portalElement: HTMLElement,
 *   shadowRoot: ShadowRoot,
 *   positionPanel: Function,
 *   close: Function,
 *   isClosed: Function,
 * }|null}
 */
export function openAnchoredTopLayerPopover({
  hostElement = null,
  triggerElement,
  mountContainer = null,
  extraThemeVars = [],
  minWidth = 240,
  maxWidth = 340,
  preferredPlacement = "below",
  exitDurationMs = 105,
  isTriggerTarget = null,
  onClose = null,
} = {}) {
  if (!triggerElement) {
    return null;
  }

  let closed = false;
  let exitTimerId = null;
  let panelElementRef = null;

  const portalElement = document.createElement("div");
  const supportsPopoverApi = typeof portalElement.showPopover === "function";
  if (supportsPopoverApi) {
    portalElement.setAttribute("popover", "manual");
    portalElement.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:none;background:transparent;overflow:visible;pointer-events:none;";
  } else {
    portalElement.style.cssText =
      "position:fixed;inset:0;z-index:10000;margin:0;padding:0;pointer-events:none;";
  }

  copyThemeVars(hostElement, portalElement, extraThemeVars);
  const shadowRoot = portalElement.attachShadow({ mode: "open" });

  const resolvedMount = mountContainer || document.body;
  resolvedMount.appendChild(portalElement);
  if (supportsPopoverApi) {
    try {
      portalElement.showPopover();
    } catch {
      portalElement.style.zIndex = "10000";
    }
  }

  const positionPanel = (panelEl, { align = "auto", gap = 8 } = {}) => {
    if (!panelEl) {
      return;
    }
    panelElementRef = panelEl;
    panelEl.style.pointerEvents = "auto";
    const viewportWidth = window.innerWidth || 390;
    const viewportHeight = window.innerHeight || 720;
    const safeMargin = 12;
    const triggerRect = triggerElement.getBoundingClientRect();

    const targetWidth = Math.min(
      Math.max(Number(minWidth) || 240, Math.round(triggerRect.width || 0)),
      Math.min(Number(maxWidth) || 340, viewportWidth - safeMargin * 2)
    );
    panelEl.style.width = `${targetWidth}px`;

    const panelRect = panelEl.getBoundingClientRect();
    const measuredWidth = Math.max(targetWidth, Math.ceil(panelRect.width || targetWidth));
    const measuredHeight = Math.ceil(panelRect.height || 180);

    let leftPx;
    if (align === "right") {
      leftPx = triggerRect.right - measuredWidth;
    } else if (align === "left") {
      leftPx = triggerRect.left;
    } else {
      leftPx =
        triggerRect.left + measuredWidth <= viewportWidth - safeMargin
          ? triggerRect.left
          : triggerRect.right - measuredWidth;
    }
    leftPx = Math.max(safeMargin, Math.min(viewportWidth - measuredWidth - safeMargin, leftPx));

    const spaceBelow = viewportHeight - triggerRect.bottom - safeMargin;
    const spaceAbove = triggerRect.top - safeMargin;
    const shouldPlaceAbove =
      preferredPlacement === "above"
        ? spaceAbove >= measuredHeight || spaceAbove >= spaceBelow
        : spaceBelow < measuredHeight + gap && spaceAbove > spaceBelow;

    const topPx = shouldPlaceAbove
      ? Math.max(safeMargin, triggerRect.top - measuredHeight - gap)
      : Math.min(viewportHeight - measuredHeight - safeMargin, triggerRect.bottom + gap);

    panelEl.style.left = `${Math.round(leftPx)}px`;
    panelEl.style.top = `${Math.round(topPx)}px`;
    panelEl.style.transformOrigin = shouldPlaceAbove ? "bottom center" : "top center";
  };

  const cleanupListeners = () => {
    window.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    window.removeEventListener("keydown", handleKeyDown, true);
    window.removeEventListener("resize", handleViewportChange);
    window.removeEventListener("scroll", handleViewportChange, true);
    window.removeEventListener("location-changed", handleNavClose);
    window.removeEventListener("hashchange", handleNavClose);
  };

  const close = ({ immediate = false } = {}) => {
    if (closed) {
      return;
    }
    closed = true;
    cleanupListeners();
    if (exitTimerId !== null) {
      window.clearTimeout(exitTimerId);
      exitTimerId = null;
    }

    const finalizeRemove = () => {
      if (supportsPopoverApi) {
        try {
          portalElement.hidePopover();
        } catch {
          // Ignore already hidden popover.
        }
      }
      portalElement.remove();
      onClose?.();
    };

    if (immediate || !panelElementRef || exitDurationMs <= 0) {
      finalizeRemove();
      return;
    }

    panelElementRef.classList.add("is-closing");
    exitTimerId = window.setTimeout(() => {
      exitTimerId = null;
      finalizeRemove();
    }, exitDurationMs);
  };

  const handleOutsidePointerDown = (pointerEvent) => {
    if (closed) {
      return;
    }
    const eventPath = typeof pointerEvent.composedPath === "function" ? pointerEvent.composedPath() : [];
    if (eventPath.includes(portalElement) || (panelElementRef && eventPath.includes(panelElementRef))) {
      return;
    }
    const hitTrigger =
      eventPath.includes(triggerElement) ||
      (typeof isTriggerTarget === "function" && isTriggerTarget(eventPath, pointerEvent));
    if (hitTrigger) {
      // Suppress the immediate follow-up click so tapping the open trigger toggles it closed.
      const suppressClick = (clickEvent) => {
        clickEvent.stopPropagation();
        clickEvent.preventDefault();
      };
      window.addEventListener("click", suppressClick, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", suppressClick, true), 400);
    }
    close();
  };

  const handleKeyDown = (keyEvent) => {
    if (keyEvent.key === "Escape") {
      keyEvent.preventDefault();
      keyEvent.stopPropagation();
      close();
    }
  };

  const handleViewportChange = () => {
    if (!closed && panelElementRef) {
      positionPanel(panelElementRef);
    }
  };

  const handleNavClose = () => close({ immediate: true });

  window.addEventListener("pointerdown", handleOutsidePointerDown, true);
  window.addEventListener("keydown", handleKeyDown, true);
  window.addEventListener("resize", handleViewportChange);
  window.addEventListener("scroll", handleViewportChange, true);
  window.addEventListener("location-changed", handleNavClose);
  window.addEventListener("hashchange", handleNavClose);

  return {
    portalElement,
    shadowRoot,
    positionPanel,
    close,
    isClosed: () => closed,
  };
}
