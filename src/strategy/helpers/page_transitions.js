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
const MOUNT_WAIT_TIMEOUT_MS = 120;
const CARD_FADE_SUPPRESS_MS = 320;

const transitionContext = {
  enabled: true,
  basePath: "",
  routeUrls: [],
};

let isInstalled = false;
let currentPathname =
  typeof window !== "undefined" ? normalizePathname(window.location?.pathname) : "";
let activeAnimation = null;
let activeOverflowRestore = null;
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
    fromPopup = false,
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

  if (fromPopup) {
    return {
      kind: "popup-to-view",
      translateX: 0,
      translateY: 10,
      startOpacity: 0,
      durationMs: 190,
    };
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

function resolveInnerViewElement(huiView) {
  if (!huiView) {
    return null;
  }
  const selector = "hui-sections-view, hui-masonry-view, hui-panel-view, hui-sidebar-view";
  return (
    huiView.querySelector?.(selector) ||
    huiView.shadowRoot?.querySelector?.(selector) ||
    huiView.firstElementChild ||
    null
  );
}

/**
 * Walks Home Assistant's Shadow DOM to locate the active Lovelace view container (`#view`),
 * its `<hui-view>` wrapper, and the inner view element (`<hui-sections-view>`).
 */
function findActiveLovelaceViewTarget() {
  if (typeof document === "undefined") {
    return { viewContainer: null, huiView: null, innerView: null };
  }
  const homeAssistantRoot = document.querySelector("home-assistant");
  if (!homeAssistantRoot) {
    return { viewContainer: null, huiView: null, innerView: null };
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
        const huiView =
          viewContainer.querySelector?.("hui-view") ||
          viewContainer.firstElementChild ||
          null;
        const innerView = resolveInnerViewElement(huiView);
        return { viewContainer, huiView, innerView };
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

  return { viewContainer: null, huiView: null, innerView: null };
}

function restoreHorizontalClip() {
  if (typeof activeOverflowRestore === "function") {
    const restore = activeOverflowRestore;
    activeOverflowRestore = null;
    restore();
  }
}

function applyTemporaryHorizontalClip(viewContainer) {
  restoreHorizontalClip();
  const clipValue =
    typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("overflow-x", "clip")
      ? "clip"
      : "hidden";
  const targets = [viewContainer, typeof document !== "undefined" ? document.documentElement : null].filter(
    (el) => Boolean(el?.style)
  );
  const previous = targets.map((el) => [el, el.style.overflowX]);
  for (const el of targets) {
    el.style.overflowX = clipValue;
  }
  activeOverflowRestore = () => {
    for (const [el, prevValue] of previous) {
      el.style.overflowX = prevValue;
    }
  };
}

function playViewEnterAnimation(targetElement, descriptor, viewContainer = null) {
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
  restoreHorizontalClip();

  const tx = Number(descriptor.translateX || 0);
  const ty = Number(descriptor.translateY || 0);
  if (tx !== 0) {
    applyTemporaryHorizontalClip(viewContainer);
  }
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
      restoreHorizontalClip();
    };
    anim.onfinish = clearRef;
    anim.oncancel = clearRef;
  } catch {
    activeAnimation = null;
    restoreHorizontalClip();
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
  restoreHorizontalClip();

  window.__mjHomeViewTransitionUntil = Date.now() + CARD_FADE_SUPPRESS_MS;

  const {
    viewContainer,
    huiView: previousHuiView,
    innerView: previousInnerView,
  } = findActiveLovelaceViewTarget();
  let completed = false;
  const observers = [];
  let rafId = null;
  let timeoutId = null;

  const cleanup = () => {
    completed = true;
    while (observers.length > 0) {
      observers.pop().disconnect();
    }
    if (rafId !== null && typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(rafId);
      rafId = null;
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
    const {
      viewContainer: latestContainer,
      huiView: latestHuiView,
      innerView: latestInnerView,
    } = findActiveLovelaceViewTarget();
    const target = latestInnerView || latestHuiView || latestContainer;
    if (!target) {
      return;
    }
    // If scroll restoration engaged during the wait, downgrade vertical motion to a pure fade.
    const effectiveDescriptor =
      window.__mjHomeIsRestoringScroll && descriptor.translateY
        ? { ...descriptor, translateY: 0, startOpacity: Math.max(descriptor.startOpacity ?? 0.35, 0.45) }
        : descriptor;
    playViewEnterAnimation(target, effectiveDescriptor, latestContainer);
  };

  cancelPendingWait = cleanup;

  const checkForViewSwap = () => {
    if (completed) {
      return;
    }
    const { huiView: nextHuiView, innerView: nextInnerView } = findActiveLovelaceViewTarget();
    const didSwap =
      (nextHuiView && nextHuiView !== previousHuiView) ||
      (nextInnerView && nextInnerView !== previousInnerView);
    if (didSwap) {
      if (typeof window.requestAnimationFrame === "function") {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
        }
        rafId = window.requestAnimationFrame(commit);
      } else {
        commit();
      }
    }
  };

  if (typeof MutationObserver === "function") {
    const observeTargets = [viewContainer, previousHuiView, previousHuiView?.shadowRoot].filter(
      Boolean
    );
    const seen = new Set();
    for (const node of observeTargets) {
      if (seen.has(node)) {
        continue;
      }
      seen.add(node);
      const obs = new MutationObserver(checkForViewSwap);
      obs.observe(node, { childList: true, subtree: false });
      observers.push(obs);
    }
  }

  // Fallback when HA updates an existing view in place without replacing the inner view element.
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

    const fromPopup = Number(window.__mjHomeFromPopupNavigationUntil || 0) > Date.now();
    if (fromPopup) {
      window.__mjHomeFromPopupNavigationUntil = 0;
    }

    const descriptor = classifyPageTransition(previousPathname, nextPathname, {
      enabled: transitionContext.enabled,
      basePath: transitionContext.basePath,
      routeUrls: transitionContext.routeUrls,
      triggeredByPopstate,
      isRestoringScroll: Boolean(window.__mjHomeIsRestoringScroll),
      fromPopup,
    });

    if (descriptor.kind !== "none") {
      triggerPendingViewTransition(descriptor);
    }
  };

  window.addEventListener("popstate", () => handleRouteChange(true));
  window.addEventListener("location-changed", () => handleRouteChange(false));
}
