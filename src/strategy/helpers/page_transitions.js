/**
 * Unified, subtle, direction-aware page transitions for MJ Home Dashboard.
 *
 * Animates Home Assistant's active Lovelace view element (`hui-view` / `hui-sections-view`)
 * as one cohesive GPU-composited unit on real dashboard route switches so native HA cards
 * and custom `mj-*` cards enter together while the floating navbar stays completely still.
 *
 * Safety guarantees:
 * - Triggers strictly on real `pathname` changes inside the dashboard (never on `#popup` hashes).
 * - Respects `prefers-reduced-motion: reduce`.
 * - Uses WAAPI with `fill: "none"` so zero inline `transform`/`opacity` lingers after completion.
 * - Coordinates with `scroll_memory.js` (pure fade during back scroll restoration) and
 *   `triggerCardMountFade()` (suppresses per-card double-fading during view transitions).
 */

const EASE_OUT_DECEL = "cubic-bezier(0.22, 1, 0.36, 1)";
const MOUNT_WAIT_TIMEOUT_MS = 140;
const CARD_FADE_SUPPRESS_MS = 260;

const transitionContext = {
  enabled: true,
  basePath: "",
  routeUrls: [],
};

let isInstalled = false;
let currentPathname =
  typeof window !== "undefined" ? normalizePathname(window.location?.pathname) : "";
let activeAnimation = null;
let cancelPendingWait = null;

/**
 * Normalizes a URL or pathname by removing query/hash fragments and trailing slashes.
 *
 * @param {string} rawPath - Raw URL or pathname.
 * @returns {string}
 */
export function normalizePathname(rawPath) {
  const cleaned = String(rawPath || "")
    .split("#")[0]
    .split("?")[0]
    .trim()
    .replace(/\/+$/, "");
  return cleaned || "/";
}

function isDetailSubviewPath(pathname) {
  return /\/(room_|vehicle_|system_)/.test(String(pathname || ""));
}

function isMoreSecondaryPath(pathname) {
  return /\/(lights|climate|media|security|sensors|calendar|weather|automations|system)$/.test(
    String(pathname || "")
  );
}

function isInsideBasePath(pathname, basePath) {
  if (!basePath || basePath === "/") {
    return true;
  }
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

function resolveTopLevelRouteIndex(pathname, basePath, routeUrls) {
  if (!Array.isArray(routeUrls) || routeUrls.length === 0) {
    return -1;
  }
  for (let i = 0; i < routeUrls.length; i += 1) {
    const routePath = normalizePathname(routeUrls[i]);
    if (pathname === routePath) {
      return i;
    }
    if (basePath && pathname === basePath && routePath === `${basePath}/home`) {
      return i;
    }
  }
  return -1;
}

/**
 * Classifies a dashboard route transition into a subtle motion descriptor.
 *
 * @param {string} previousPath - Previous pathname.
 * @param {string} nextPath - Next pathname.
 * @param {Object} [options={}] - Transition context options.
 * @returns {{ kind: string, translateX?: number, translateY?: number, startOpacity?: number, durationMs?: number }}
 */
export function classifyPageTransition(
  previousPath,
  nextPath,
  {
    enabled = true,
    basePath = "",
    routeUrls = [],
    triggeredByPopstate = false,
    isRestoringScroll = false,
  } = {}
) {
  if (!enabled) {
    return { kind: "none" };
  }
  const prev = normalizePathname(previousPath);
  const next = normalizePathname(nextPath);
  if (!prev || !next || prev === next) {
    return { kind: "none" };
  }
  const cleanBase = basePath ? normalizePathname(basePath) : "";
  if (cleanBase && (!isInsideBasePath(prev, cleanBase) || !isInsideBasePath(next, cleanBase))) {
    return { kind: "none" };
  }

  const prevIdx = resolveTopLevelRouteIndex(prev, cleanBase, routeUrls);
  const nextIdx = resolveTopLevelRouteIndex(next, cleanBase, routeUrls);
  if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
    const isForward = nextIdx > prevIdx;
    return {
      kind: isForward ? "tab-forward" : "tab-backward",
      translateX: isForward ? 10 : -10,
      translateY: 0,
      startOpacity: 0.25,
      durationMs: 165,
    };
  }

  const isBackToParent =
    triggeredByPopstate ||
    (isDetailSubviewPath(prev) && !isDetailSubviewPath(next)) ||
    (isMoreSecondaryPath(prev) && /\/more$/.test(next));

  if (isBackToParent) {
    return {
      kind: "back",
      translateX: 0,
      translateY: isRestoringScroll ? 0 : -4,
      startOpacity: isRestoringScroll ? 0.45 : 0.35,
      durationMs: 145,
    };
  }

  return {
    kind: "drill-in",
    translateX: 0,
    translateY: 8,
    startOpacity: 0.2,
    durationMs: 170,
  };
}

/**
 * Updates live transition context (enabled flag, dashboard basePath, and ordered top-level navbar routes).
 *
 * @param {{ enabled?: boolean, basePath?: string, routeUrls?: Array<string> }} nextContext
 */
export function setPageTransitionContext(nextContext = {}) {
  if (typeof nextContext.enabled === "boolean") {
    transitionContext.enabled = nextContext.enabled;
  }
  if (typeof nextContext.basePath === "string") {
    transitionContext.basePath = normalizePathname(nextContext.basePath);
  }
  if (Array.isArray(nextContext.routeUrls)) {
    transitionContext.routeUrls = nextContext.routeUrls
      .filter((url) => typeof url === "string" && url.trim().length > 0)
      .map((url) => normalizePathname(url));
  }
}

/**
 * Returns true while a whole-view page transition is actively running so individual custom cards
 * avoid playing a redundant second mount fade.
 *
 * @returns {boolean}
 */
export function isViewTransitionActive() {
  if (typeof window === "undefined") {
    return false;
  }
  return Number(window.__mjHomeViewTransitionUntil || 0) > Date.now();
}

function prefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Walks Home Assistant's Shadow DOM to locate the active Lovelace view container (`#view`)
 * and its inner view element (`hui-view` / `hui-sections-view`).
 */
function findActiveLovelaceViewTarget() {
  if (typeof document === "undefined") {
    return { viewContainer: null, viewChild: null };
  }
  const homeAssistantRoot = document.querySelector("home-assistant");
  if (!homeAssistantRoot) {
    return { viewContainer: null, viewChild: null };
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
      const viewContainer = shadow.querySelector("#view, hui-view-container");
      if (viewContainer) {
        const viewChild =
          viewContainer.querySelector?.("hui-view, hui-sections-view, hui-masonry-view") ||
          viewContainer.firstElementChild ||
          null;
        return { viewContainer, viewChild };
      }

      const nextNodes = shadow.querySelectorAll(
        "home-assistant-main, ha-drawer, partial-panel-resolver, ha-panel-lovelace, hui-root"
      );
      for (const childNode of nextNodes) {
        queue.push({ node: childNode, depth: depth + 1 });
      }
    }

    if (node.children) {
      for (const lightChild of node.children) {
        const tag = lightChild.tagName;
        if (
          tag === "HA-PANEL-LOVELACE" ||
          tag === "PARTIAL-PANEL-RESOLVER" ||
          tag === "HUI-ROOT"
        ) {
          queue.push({ node: lightChild, depth: depth + 1 });
        }
      }
    }
  }

  return { viewContainer: null, viewChild: null };
}

function playViewEnterAnimation(targetElement, descriptor) {
  if (!targetElement || typeof targetElement.animate !== "function" || !descriptor || descriptor.kind === "none") {
    return;
  }
  if (activeAnimation) {
    try {
      activeAnimation.cancel();
    } catch {
      // Ignore already-cancelled animations.
    }
    activeAnimation = null;
  }

  const tx = Number(descriptor.translateX || 0);
  const ty = Number(descriptor.translateY || 0);
  const fromTransform =
    tx !== 0 || ty !== 0 ? `translate3d(${tx}px, ${ty}px, 0)` : "none";
  const keyframes =
    fromTransform !== "none"
      ? [
          { opacity: descriptor.startOpacity ?? 0.25, transform: fromTransform },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ]
      : [
          { opacity: descriptor.startOpacity ?? 0.35 },
          { opacity: 1 },
        ];

  try {
    const anim = targetElement.animate(keyframes, {
      duration: descriptor.durationMs ?? 160,
      easing: EASE_OUT_DECEL,
      fill: "none",
    });
    activeAnimation = anim;
    const clearRef = () => {
      if (activeAnimation === anim) {
        activeAnimation = null;
      }
    };
    anim.onfinish = clearRef;
    anim.oncancel = clearRef;
  } catch {
    activeAnimation = null;
  }
}

function triggerPendingViewTransition(descriptor) {
  if (typeof window === "undefined" || !descriptor || descriptor.kind === "none" || prefersReducedMotion()) {
    return;
  }

  if (cancelPendingWait) {
    cancelPendingWait();
    cancelPendingWait = null;
  }
  if (activeAnimation) {
    try {
      activeAnimation.cancel();
    } catch {
      // Ignore cancel errors.
    }
    activeAnimation = null;
  }

  window.__mjHomeViewTransitionUntil = Date.now() + CARD_FADE_SUPPRESS_MS;

  const { viewContainer, viewChild: previousChild } = findActiveLovelaceViewTarget();
  let completed = false;
  let observer = null;
  let raf1 = null;
  let raf2 = null;
  let timeoutId = null;

  const cleanup = () => {
    completed = true;
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (raf1 !== null && typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(raf1);
      raf1 = null;
    }
    if (raf2 !== null && typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(raf2);
      raf2 = null;
    }
    if (timeoutId !== null) {
      globalThis.clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (cancelPendingWait === cleanup) {
      cancelPendingWait = null;
    }
  };

  const commit = () => {
    if (completed) {
      return;
    }
    cleanup();
    const { viewContainer: latestContainer, viewChild: latestChild } = findActiveLovelaceViewTarget();
    const target = latestChild || latestContainer;
    if (!target) {
      return;
    }
    // If scroll restoration engaged during the 1-frame wait, downgrade vertical motion to a pure fade.
    const effectiveDescriptor =
      window.__mjHomeIsRestoringScroll && descriptor.translateY
        ? { ...descriptor, translateY: 0, startOpacity: Math.max(descriptor.startOpacity ?? 0.35, 0.45) }
        : descriptor;
    playViewEnterAnimation(target, effectiveDescriptor);
  };

  cancelPendingWait = cleanup;

  if (viewContainer && typeof MutationObserver === "function") {
    observer = new MutationObserver(() => {
      const { viewChild: nextChild } = findActiveLovelaceViewTarget();
      if (nextChild && nextChild !== previousChild) {
        if (typeof window.requestAnimationFrame === "function") {
          raf1 = window.requestAnimationFrame(commit);
        } else {
          commit();
        }
      }
    });
    observer.observe(viewContainer, { childList: true, subtree: false });
  }

  // Fallback for reused hui-view elements that swap inner content in place.
  if (typeof window.requestAnimationFrame === "function") {
    raf1 = window.requestAnimationFrame(() => {
      raf1 = null;
      raf2 = window.requestAnimationFrame(() => {
        raf2 = null;
        commit();
      });
    });
  }
  timeoutId = globalThis.setTimeout(commit, MOUNT_WAIT_TIMEOUT_MS);
}

/**
 * Installs global dashboard page-transition listeners once per browser session.
 */
export function installPageTransitions() {
  if (isInstalled || typeof window === "undefined") {
    return;
  }
  isInstalled = true;
  currentPathname = normalizePathname(window.location?.pathname);

  const handleRouteChange = (triggeredByPopstate) => {
    const nextPathname = normalizePathname(window.location?.pathname);
    const previousPathname = currentPathname;
    if (nextPathname === previousPathname) {
      return;
    }
    currentPathname = nextPathname;

    const descriptor = classifyPageTransition(previousPathname, nextPathname, {
      enabled: transitionContext.enabled,
      basePath: transitionContext.basePath,
      routeUrls: transitionContext.routeUrls,
      triggeredByPopstate,
      isRestoringScroll: Boolean(window.__mjHomeIsRestoringScroll),
    });

    if (descriptor.kind !== "none") {
      triggerPendingViewTransition(descriptor);
    }
  };

  window.addEventListener("popstate", () => handleRouteChange(true));
  window.addEventListener("location-changed", () => handleRouteChange(false));
}
