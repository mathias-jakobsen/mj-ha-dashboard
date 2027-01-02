/**
 * Shared translations, DOM discovery, top-bar layout measurement, route matching,
 * and persistence helpers for `custom:mj-navbar-card`.
 */

import {
  canViewSystemAdmin,
  evaluateSystemAttentionSnapshot,
} from "../../strategy/helpers/system_health.js";
import {
  readEffectiveNavbarRoutes,
  writeEffectiveNavbarRoutes,
} from "./dashboard_prefs_sync.js";

export const TRANSLATIONS = {
  en: {
    "editor.base_path": "Dashboard base path",
    "editor.desktop_position": "Desktop position",
    "editor.desktop_min_width": "Desktop breakpoint (px)",
    "editor.mobile_mode": "Mobile style",
    "editor.mobile_show_labels": "Show labels on mobile",
    "editor.show_media_player": "Show floating now playing bar",
    "nav.aria_label": "Dashboard navigation",
    "media.pause": "Pause",
    "media.play": "Play",
    "media.turn_off": "Turn off",
    "media.paused_state": "Paused",
    "media.buffering_state": "Loading...",
    "media.next": "Next track",
    "media.volume": "Volume",
    "media.mute": "Toggle mute",
    "media.close_volume": "Close volume controls",
    "media.minimize": "Minimize player",
    "media.expand": "Show now playing bar",
    "media.group": "Speaker group",
    "media.group_close": "Close speaker group",
    "media.group_leader": "Main",
    "media.group_error": "Could not update speaker group for {name}.",
    "editor.position_top": "Top bar",
    "editor.position_left": "Left rail",
    "editor.position_right": "Right rail",
    "editor.position_bottom": "Bottom bar",
    "editor.mode_docked": "Docked full-width",
    "editor.mode_floating": "Floating pill",
  },
  da: {
    "editor.base_path": "Dashboard basissti",
    "editor.desktop_position": "Desktop-placering",
    "editor.desktop_min_width": "Desktop-skillepunkt (px)",
    "editor.mobile_mode": "Mobil-stil",
    "editor.mobile_show_labels": "Vis tekst på mobil",
    "editor.show_media_player": "Vis svævende afspilningsbar",
    "nav.aria_label": "Dashboard-navigation",
    "media.pause": "Pause",
    "media.play": "Afspil",
    "media.turn_off": "Sluk",
    "media.paused_state": "Sat på pause",
    "media.buffering_state": "Indlæser...",
    "media.next": "Næste nummer",
    "media.volume": "Lydstyrke",
    "media.mute": "Slå lyd til eller fra",
    "media.close_volume": "Luk lydstyrkekontrol",
    "media.minimize": "Minimér afspiller",
    "media.expand": "Vis afspilningsbar",
    "media.group": "Højttalergruppe",
    "media.group_close": "Luk højttalergruppe",
    "media.group_leader": "Hoved",
    "media.group_error": "Kunne ikke opdatere højttalergruppe for {name}.",
    "editor.position_top": "Topbjælke",
    "editor.position_left": "Venstre sidebjælke",
    "editor.position_right": "Højre sidebjælke",
    "editor.position_bottom": "Bundbar",
    "editor.mode_docked": "Fuld bredde i bund",
    "editor.mode_floating": "Svævende pille",
  },
};

export function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

export function findHomeAssistantMainElement() {
  try {
    return (
      document
        .querySelector("home-assistant")
        ?.shadowRoot?.querySelector("home-assistant-main") || null
    );
  } catch {
    return null;
  }
}

export function findLovelacePanelElement() {
  try {
    return (
      findHomeAssistantMainElement()?.shadowRoot?.querySelector("ha-panel-lovelace") || null
    );
  } catch {
    return null;
  }
}

export function measureTextContentRightEdge(element) {
  if (!element) {
    return 0;
  }
  try {
    if (typeof document.createRange === "function") {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let maxRight = 0;
      let currentNode = walker.nextNode();
      while (currentNode) {
        if (currentNode.nodeValue && currentNode.nodeValue.trim()) {
          const range = document.createRange();
          range.selectNodeContents(currentNode);
          const rect = range.getBoundingClientRect();
          if (rect.width > 0 && rect.right > maxRight) {
            maxRight = rect.right;
          }
        }
        currentNode = walker.nextNode();
      }
      if (maxRight > 0) {
        return Math.ceil(maxRight);
      }
    }
    const fallbackRect = element.getBoundingClientRect();
    return fallbackRect.width > 0 ? Math.ceil(fallbackRect.right) : 0;
  } catch {
    return 0;
  }
}

export function computeTopBarLayout({
  panelRect,
  headerRect,
  freeSpan = null,
  routeCount = 5,
  showLabels = true,
}) {
  const safeLeft = Number(panelRect?.left ?? 0);
  const safeWidth = Math.max(0, Number(panelRect?.width ?? 0));
  const safeHeaderTop = Math.max(0, Number(headerRect?.top ?? 0));
  const safeHeaderHeight = Math.max(36, Number(headerRect?.height ?? 56));
  const count = Math.max(1, Number(routeCount || 5));

  const defaultFreeLeft = safeLeft + 184;
  const defaultFreeRight = safeLeft + safeWidth - 196;
  const freeLeft =
    freeSpan && Number.isFinite(freeSpan.left)
      ? Math.max(safeLeft + 12, Math.round(freeSpan.left))
      : defaultFreeLeft;
  const freeRight =
    freeSpan && Number.isFinite(freeSpan.right)
      ? Math.min(safeLeft + safeWidth - 12, Math.round(freeSpan.right))
      : defaultFreeRight;

  const estimatedFullWidth = count * 98 + 18;
  const estimatedCompactWidth = count * 40 + 10;
  const availableWidth = Math.max(0, freeRight - freeLeft);
  const isCompact = !showLabels || availableWidth < estimatedFullWidth + 12;
  const activeWidth = isCompact ? estimatedCompactWidth : estimatedFullWidth;

  const idealCenterX = safeLeft + Math.round(safeWidth / 2);
  const minCenterX = freeLeft + Math.ceil(activeWidth / 2);
  const maxCenterX = freeRight - Math.ceil(activeWidth / 2);
  const centerX =
    minCenterX <= maxCenterX
      ? Math.max(minCenterX, Math.min(maxCenterX, idealCenterX))
      : Math.round((freeLeft + freeRight) / 2);

  const pillHeight = 40;
  const topPx = safeHeaderTop + Math.max(4, Math.round((safeHeaderHeight - pillHeight) / 2));

  return {
    isCompact,
    centerX,
    topPx,
    availableWidth,
  };
}

export function findEnclosingSectionsContainer(startNode) {
  try {
    let currentRoot = startNode?.getRootNode?.();
    let safetyCounter = 0;
    while (currentRoot && safetyCounter < 12) {
      const hostEl = currentRoot.host;
      if (!hostEl) {
        break;
      }
      if (hostEl.tagName === "HUI-SECTIONS-VIEW") {
        return hostEl.shadowRoot?.querySelector(".wrapper, .container") || hostEl;
      }
      currentRoot = hostEl.getRootNode?.();
      safetyCounter += 1;
    }
  } catch {
    // Ignore shadow DOM traversal errors.
  }
  return null;
}

export function scrollDashboardToTop() {
  try {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const panel = findLovelacePanelElement();
    const huiRoot = panel?.shadowRoot?.querySelector("hui-root");
    const viewEl = huiRoot?.shadowRoot?.querySelector("#view");
    if (viewEl && typeof viewEl.scrollTo === "function") {
      viewEl.scrollTo({ top: 0, behavior: "smooth" });
    }
  } catch {
    // Ignore scroll errors.
  }
}

export function evaluateSystemAttentionBadge(hass, routeConfig) {
  if (!canViewSystemAdmin(hass, routeConfig)) {
    return {
      hasAttention: false,
      soonestUnavailableExpiryMs: 0,
    };
  }
  const snapshot = evaluateSystemAttentionSnapshot(hass, routeConfig);
  return {
    hasAttention: snapshot.hasAttention,
    soonestUnavailableExpiryMs: snapshot.soonestUnavailableExpiryMs,
  };
}

export function showHostNotification(host, message) {
  if (!message) {
    return;
  }
  try {
    const target = host?.isConnected ? host : document.querySelector("home-assistant");
    target?.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message },
        bubbles: true,
        composed: true,
      })
    );
  } catch {
    // Ignore notification errors.
  }
}

export function isRouteSelected(route, pathname, basePath) {
  const cleanPath = String(pathname || "").replace(/\/+$/, "") || "/";
  const cleanUrl = String(route.url || "").replace(/\/+$/, "");

  if (cleanUrl && cleanPath === cleanUrl) {
    return true;
  }
  if (route.match_root && basePath && cleanPath === basePath.replace(/\/+$/, "")) {
    return true;
  }
  if (Array.isArray(route.match_prefixes)) {
    for (const prefix of route.match_prefixes) {
      if (prefix && cleanPath.includes(prefix)) {
        return true;
      }
    }
  }
  return false;
}

export const MEDIA_MINIMIZED_STORAGE_KEY = "mj_navbar_media_minimized_v1";
export const CUSTOMIZE_NAVBAR_HASH = "#customize-navbar";
export const MAX_CUSTOM_MIDDLE_ROUTES = 4;

export const ROUTE_ACCENT_COLORS = {
  home: { fg: "var(--primary-color, #03a9f4)", bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.15)" },
  media: { fg: "var(--green-color, var(--success-color, #4caf50))", bg: "rgba(var(--rgb-green-color, 76, 175, 80), 0.16)" },
  energy: { fg: "var(--amber-color, var(--warning-color, #ff9800))", bg: "rgba(var(--rgb-amber-color, 255, 193, 7), 0.18)" },
  vehicles: { fg: "var(--info-color, #03a9f4)", bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.15)" },
  lights: { fg: "var(--amber-color, var(--warning-color, #ff9800))", bg: "rgba(var(--rgb-amber-color, 255, 193, 7), 0.18)" },
  climate: { fg: "var(--error-color, #f44336)", bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.15)" },
  security: { fg: "var(--blue-color, #2196f3)", bg: "rgba(var(--rgb-blue-color, 33, 150, 243), 0.15)" },
  weather: { fg: "var(--info-color, #03a9f4)", bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.15)" },
  calendar: { fg: "var(--purple-color, #9c27b0)", bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.15)" },
  todo: { fg: "var(--primary-color, #03a9f4)", bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.15)" },
  sensors: { fg: "var(--teal-color, #26a69a)", bg: "rgba(var(--rgb-teal-color, 38, 166, 154), 0.16)" },
  automations: { fg: "var(--primary-color, #03a9f4)", bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.15)" },
  system: { fg: "var(--green-color, var(--success-color, #4caf50))", bg: "rgba(var(--rgb-green-color, 76, 175, 80), 0.16)" },
  more: { fg: "var(--secondary-text-color)", bg: "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1)" },
};

export function getRouteAccentStyle(routeId) {
  const accent = ROUTE_ACCENT_COLORS[routeId] || ROUTE_ACCENT_COLORS.more;
  return `background:${accent.bg};color:${accent.fg};`;
}

export function readStoredCustomRouteIds() {
  return readEffectiveNavbarRoutes();
}

export function writeStoredCustomRouteIds(routeIds) {
  const capped = Array.isArray(routeIds) ? routeIds.slice(0, MAX_CUSTOM_MIDDLE_ROUTES) : null;
  writeEffectiveNavbarRoutes(capped, { hass: NavbarPortalManager?.lastHass || null });
}

export function resolveEffectiveRoutes(config, hass = null) {
  const allowAdminRoutes = canViewSystemAdmin(hass, config);
  const rawDefaultRoutes = Array.isArray(config?.routes) ? config.routes : [];
  const rawAvailableRoutes = Array.isArray(config?.available_routes) ? config.available_routes : [];
  const defaultRoutes = allowAdminRoutes
    ? rawDefaultRoutes
    : rawDefaultRoutes.filter((r) => r?.id !== "automations");
  const availableRoutes = allowAdminRoutes
    ? rawAvailableRoutes
    : rawAvailableRoutes.filter((r) => r?.id !== "automations");
  if (defaultRoutes.length === 0 || availableRoutes.length === 0) {
    return {
      routes: defaultRoutes,
      middleIds: [],
      availableById: new Map(),
      availableCatalog: availableRoutes,
      canCustomize: false,
    };
  }

  const homeRoute = defaultRoutes.find((r) => r.id === "home") || defaultRoutes[0];
  const moreRoute =
    defaultRoutes.find((r) => r.id === "more") || defaultRoutes[defaultRoutes.length - 1];
  const defaultMiddleRoutes = defaultRoutes.filter((r) => r !== homeRoute && r !== moreRoute);
  const availableById = new Map(availableRoutes.map((r) => [r.id, r]));

  const storedIds = readStoredCustomRouteIds();
  let chosenMiddleRoutes = defaultMiddleRoutes;
  if (storedIds !== null) {
    const uniqueValid = [];
    for (const id of storedIds) {
      if (availableById.has(id) && !uniqueValid.includes(id)) {
        uniqueValid.push(id);
      }
      if (uniqueValid.length >= MAX_CUSTOM_MIDDLE_ROUTES) {
        break;
      }
    }
    chosenMiddleRoutes = uniqueValid.map((id) => availableById.get(id));
  }

  const pinnedRouteIds = new Set(chosenMiddleRoutes.map((r) => r.id).filter(Boolean));
  const unpinnedMorePrefixes = [];
  for (const availRoute of availableRoutes) {
    if (pinnedRouteIds.has(availRoute.id)) {
      continue;
    }
    const cleanSlug = String(availRoute.url || "").split("/").pop();
    if (cleanSlug) {
      unpinnedMorePrefixes.push(`/${cleanSlug}`);
    }
    if (Array.isArray(availRoute.match_prefixes)) {
      for (const prefix of availRoute.match_prefixes) {
        if (prefix && !unpinnedMorePrefixes.includes(prefix)) {
          unpinnedMorePrefixes.push(prefix);
        }
      }
    }
  }

  const adjustedMoreRoute = {
    ...moreRoute,
    match_prefixes: Array.from(new Set([...unpinnedMorePrefixes, "/system"])),
  };

  return {
    routes: [homeRoute, ...chosenMiddleRoutes, adjustedMoreRoute],
    middleIds: chosenMiddleRoutes.map((r) => r.id).filter(Boolean),
    availableById,
    availableCatalog: availableRoutes,
    canCustomize: availableRoutes.length > 0,
  };
}

export function readStoredMediaMinimized() {
  try {
    return window.localStorage?.getItem(MEDIA_MINIMIZED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeStoredMediaMinimized(isMinimized) {
  try {
    if (isMinimized) {
      window.localStorage?.setItem(MEDIA_MINIMIZED_STORAGE_KEY, "1");
    } else {
      window.localStorage?.removeItem(MEDIA_MINIMIZED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function hasLoadedHassStates(hass) {
  if (!hass?.states || typeof hass.states !== "object") {
    return false;
  }
  for (const _ in hass.states) {
    return true;
  }
  return false;
}

/**
 * Returns true when a viewport resize changes horizontal width (layout breakpoint,
 * sidebar, orientation, or fold state) and false for pure vertical height changes
 * such as mobile virtual keyboard or browser address bar animations.
 *
 * @param {number} previousWidth - Previously recorded integer viewport width.
 * @param {number} currentWidth - Current viewport width in CSS pixels.
 * @returns {boolean}
 */
export function isHorizontalViewportResize(previousWidth, currentWidth) {
  const normalizedPrev = Math.round(Number(previousWidth) || 0);
  const normalizedNext = Math.round(Number(currentWidth) || 0);
  if (normalizedNext <= 0) {
    return false;
  }
  if (normalizedPrev <= 0) {
    return true;
  }
  return normalizedPrev !== normalizedNext;
}

/**
 * Inspects ResizeObserver entries and returns true only when at least one observed
 * element's inline width changed (ignoring pure vertical height changes caused by
 * mobile virtual keyboards).
 *
 * @param {Array<ResizeObserverEntry>} entries - ResizeObserver callback entries.
 * @param {WeakMap<object, number>|Map<object, number>} widthCache - Last width per target.
 * @returns {boolean}
 */
export function hasObservedElementWidthChanged(entries, widthCache) {
  if (!Array.isArray(entries) || entries.length === 0 || !widthCache) {
    return false;
  }
  let hasWidthChange = false;
  for (const entry of entries) {
    const target = entry?.target;
    if (!target) {
      continue;
    }
    const rawWidth =
      entry.borderBoxSize?.[0]?.inlineSize ??
      entry.contentRect?.width ??
      0;
    const nextWidth = Math.round(Number(rawWidth) || 0);
    const prevWidth = widthCache.get(target);
    if (prevWidth === undefined) {
      widthCache.set(target, nextWidth);
      hasWidthChange = true;
    } else if (prevWidth !== nextWidth) {
      widthCache.set(target, nextWidth);
      hasWidthChange = true;
    }
  }
  return hasWidthChange;
}

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

const TEXT_ENTRY_HOST_TAGS = new Set([
  "TEXTAREA",
  "HA-INPUT",
  "HA-TEXTFIELD",
  "HA-TEXTAREA",
  "WA-INPUT",
  "WA-TEXTAREA",
]);

/**
 * Returns true when a `focusin` event targets a text-entry control that triggers
 * the mobile virtual keyboard (traversing `composedPath()` across Shadow DOM boundaries).
 *
 * @param {FocusEvent|Event} focusEvent - Browser focus event.
 * @returns {boolean}
 */
export function isTextEntryFocusEvent(focusEvent) {
  if (!focusEvent) {
    return false;
  }
  const nodes =
    typeof focusEvent.composedPath === "function"
      ? focusEvent.composedPath()
      : focusEvent.target
        ? [focusEvent.target]
        : [];
  for (const node of nodes) {
    if (!node || typeof node !== "object") {
      continue;
    }
    if (node.isContentEditable === true) {
      return true;
    }
    const tagName = String(node.tagName || "").toUpperCase();
    if (!tagName) {
      continue;
    }
    if (TEXT_ENTRY_HOST_TAGS.has(tagName)) {
      return true;
    }
    if (tagName === "INPUT") {
      const inputType = String(node.type || "text").toLowerCase();
      if (!NON_TEXT_INPUT_TYPES.has(inputType)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Shared singleton viewport portal so switching views inside the dashboard never flashes or duplicates the bar.
 */
