/**
 * Subview Back-Navigation Scroll Position Memory for MJ Home Dashboard Strategy.
 *
 * Home Assistant resets scrollTop to 0 when navigating back from a subview (e.g. room_* -> home,
 * vehicle_* -> vehicles, system_* -> system). This module remembers the exact scroll offset per route
 * across both window and Home Assistant's Shadow DOM view containers, and reliably restores it after
 * lazy view strategy rendering completes.
 */

const STORAGE_PREFIX = "mj_home_scroll:";
const RESTORE_TIMEOUT_MS = 1000;
const MAX_SCROLL_MEMORY_ENTRIES = 48;

const scrollPositionMemory = new Map();
let isInstalled = false;
let currentPathname = window.location.pathname;
let activeRestoreCancel = null;
let scrollSaveTimer = null;

/**
 * Checks whether a pathname represents a detail subview (room_*, vehicle_*, system_*).
 */
function isDetailSubviewPath(pathname) {
  return /\/(room_|vehicle_|system_)/.test(String(pathname || ""));
}

/**
 * Checks whether navigating from previousPath -> nextPath represents returning from a child view.
 */
function isBackToParentNavigation(previousPath, nextPath, triggeredByPopstate) {
  if (triggeredByPopstate) {
    return true;
  }
  if (!previousPath || previousPath === nextPath) {
    return false;
  }
  if (isDetailSubviewPath(previousPath) && !isDetailSubviewPath(nextPath)) {
    return true;
  }
  if (
    /\/(lights|climate|media|security|sensors|calendar|weather|automations|system)$/.test(
      previousPath
    ) &&
    /\/more$/.test(nextPath)
  ) {
    return true;
  }
  return false;
}

/**
 * Walks Home Assistant's Shadow DOM to locate active Lovelace scroll containers.
 */
function findLovelaceScrollContainers() {
  const containers = [];
  const homeAssistantRoot = document.querySelector("home-assistant");
  if (!homeAssistantRoot) {
    return containers;
  }

  const queue = [{ node: homeAssistantRoot, depth: 0 }];
  const visited = new Set();

  while (queue.length > 0) {
    const { node, depth } = queue.shift();
    if (!node || visited.has(node) || depth > 7) {
      continue;
    }
    visited.add(node);

    const shadow = node.shadowRoot;
    if (shadow) {
      const viewElement = shadow.querySelector("#view, hui-view-container");
      if (viewElement) {
        containers.push(viewElement);
      }

      const relevantChildren = shadow.querySelectorAll(
        "home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root, hui-view-container"
      );
      for (const childNode of relevantChildren) {
        queue.push({ node: childNode, depth: depth + 1 });
      }
    }

    if (node.children) {
      for (const lightChild of node.children) {
        const tag = lightChild.tagName;
        if (
          tag === "HA-PANEL-LOVELACE" ||
          tag === "PARTIAL-PANEL-RESOLVER" ||
          tag === "HUI-ROOT" ||
          tag === "HUI-VIEW-CONTAINER"
        ) {
          queue.push({ node: lightChild, depth: depth + 1 });
        }
      }
    }
  }

  return containers;
}

/**
 * Reads the current vertical scroll offset across window and Lovelace Shadow DOM containers.
 */
function readCurrentScrollTop() {
  let maxScrollTop = Math.max(
    window.scrollY || 0,
    document.documentElement?.scrollTop || 0,
    document.body?.scrollTop || 0
  );

  for (const container of findLovelaceScrollContainers()) {
    if (typeof container.scrollTop === "number" && container.scrollTop > maxScrollTop) {
      maxScrollTop = container.scrollTop;
    }
  }

  return Math.round(maxScrollTop);
}

/**
 * Applies a saved scrollTop across whichever container(s) currently have scrollable overflow.
 * Returns true if a scrollable container reached or matched the target offset.
 */
function applyScrollTop(targetScrollTop) {
  let didReachTarget = false;
  const containers = findLovelaceScrollContainers();

  for (const container of containers) {
    const scrollableRange = (container.scrollHeight || 0) - (container.clientHeight || 0);
    if (scrollableRange > 20) {
      const clampedTarget = Math.min(targetScrollTop, scrollableRange);
      container.scrollTop = clampedTarget;
      if (scrollableRange >= targetScrollTop - 8 && Math.abs(container.scrollTop - clampedTarget) <= 6) {
        didReachTarget = true;
      }
    }
  }

  const docElement = document.scrollingElement || document.documentElement;
  const docScrollableRange = (docElement?.scrollHeight || 0) - window.innerHeight;
  if (docScrollableRange > 20) {
    const clampedDocTarget = Math.min(targetScrollTop, docScrollableRange);
    window.scrollTo({ top: clampedDocTarget, behavior: "instant" });
    if (docScrollableRange >= targetScrollTop - 8 && Math.abs((window.scrollY || 0) - clampedDocTarget) <= 6) {
      didReachTarget = true;
    }
  }

  return didReachTarget;
}

/**
 * Saves the current scroll offset for a given pathname in memory and sessionStorage.
 */
export function saveScrollPosition(pathname = window.location.pathname) {
  if (!pathname) {
    return;
  }
  const scrollTop = readCurrentScrollTop();
  if (scrollPositionMemory.has(pathname)) {
    scrollPositionMemory.delete(pathname);
  }
  scrollPositionMemory.set(pathname, scrollTop);
  while (scrollPositionMemory.size > MAX_SCROLL_MEMORY_ENTRIES) {
    const oldestPath = scrollPositionMemory.keys().next().value;
    if (oldestPath === undefined) {
      break;
    }
    scrollPositionMemory.delete(oldestPath);
  }
  try {
    window.sessionStorage?.setItem(`${STORAGE_PREFIX}${pathname}`, String(scrollTop));
  } catch {
    // Ignore storage errors in private browsing mode.
  }
}

/**
 * Retrieves a previously saved scroll offset for a pathname.
 */
function loadScrollPosition(pathname) {
  if (scrollPositionMemory.has(pathname)) {
    return scrollPositionMemory.get(pathname);
  }
  try {
    const rawStored = window.sessionStorage?.getItem(`${STORAGE_PREFIX}${pathname}`);
    if (rawStored !== null && rawStored !== undefined) {
      const parsedNumber = Number(rawStored);
      if (!Number.isNaN(parsedNumber) && parsedNumber > 0) {
        return parsedNumber;
      }
    }
  } catch {
    // Ignore storage errors.
  }
  return 0;
}

/**
 * Restores a saved scroll position smoothly across async lazy-view rendering,
 * aborting immediately if the user manually touches or wheels.
 */
function scheduleScrollRestore(targetPathname) {
  if (activeRestoreCancel) {
    activeRestoreCancel();
    activeRestoreCancel = null;
  }

  const savedScrollTop = loadScrollPosition(targetPathname);
  if (!savedScrollTop || savedScrollTop < 10) {
    return;
  }

  let cancelled = false;
  const startedAt = Date.now();
  let frameHandle = null;
  let timerHandle = null;

  const cancelRestore = () => {
    cancelled = true;
    window.__mjHomeIsRestoringScroll = false;
    if (frameHandle !== null) {
      window.cancelAnimationFrame(frameHandle);
      frameHandle = null;
    }
    if (timerHandle !== null) {
      window.clearTimeout(timerHandle);
      timerHandle = null;
    }
    window.removeEventListener("touchstart", cancelRestore, { capture: true });
    window.removeEventListener("wheel", cancelRestore, { capture: true });
  };

  window.__mjHomeIsRestoringScroll = true;
  window.addEventListener("touchstart", cancelRestore, { passive: true, capture: true });
  window.addEventListener("wheel", cancelRestore, { passive: true, capture: true });
  activeRestoreCancel = cancelRestore;

  const attemptRestore = () => {
    if (cancelled || window.location.pathname !== targetPathname) {
      cancelRestore();
      return;
    }

    const reachedTarget = applyScrollTop(savedScrollTop);
    const elapsedMs = Date.now() - startedAt;

    if (reachedTarget && elapsedMs > 180) {
      cancelRestore();
      return;
    }

    if (elapsedMs >= RESTORE_TIMEOUT_MS) {
      cancelRestore();
      return;
    }

    timerHandle = window.setTimeout(() => {
      frameHandle = window.requestAnimationFrame(attemptRestore);
    }, 45);
  };

  frameHandle = window.requestAnimationFrame(attemptRestore);
}

/**
 * Installs global scroll memory listeners once per browser session.
 */
export function installScrollMemory() {
  if (isInstalled) {
    return;
  }
  isInstalled = true;

  // Expose helper so first-party cards can flush scroll position right before navigation.
  window.__mjHomeSaveScroll = () => saveScrollPosition(window.location.pathname);

  const handleThrottledScroll = () => {
    if (scrollSaveTimer !== null) {
      return;
    }
    scrollSaveTimer = window.setTimeout(() => {
      scrollSaveTimer = null;
      saveScrollPosition(window.location.pathname);
    }, 100);
  };

  // Capture phase catches scroll events from document/view containers (ignore small inner horizontal strips).
  window.addEventListener(
    "scroll",
    (scrollEvent) => {
      const targetEl = scrollEvent?.target;
      if (
        targetEl &&
        targetEl !== document &&
        targetEl !== window &&
        targetEl !== document.documentElement &&
        targetEl.id !== "view" &&
        targetEl.tagName !== "HUI-VIEW-CONTAINER"
      ) {
        return;
      }
      handleThrottledScroll();
    },
    { passive: true, capture: true }
  );

  const handleRouteChange = (triggeredByPopstate) => {
    const nextPathname = window.location.pathname;
    const previousPathname = currentPathname;

    if (nextPathname === previousPathname) {
      return;
    }

    currentPathname = nextPathname;

    if (isBackToParentNavigation(previousPathname, nextPathname, triggeredByPopstate)) {
      scheduleScrollRestore(nextPathname);
    }
  };

  window.addEventListener("popstate", () => handleRouteChange(true));
  window.addEventListener("location-changed", () => handleRouteChange(false));
}
