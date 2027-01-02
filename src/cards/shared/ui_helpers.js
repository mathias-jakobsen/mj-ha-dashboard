/**
 * Shared first-party card UI utilities:
 * - Native Home Assistant action & confirmation dispatch (`hass-action`)
 * - Top-layer dropdown menu using the native HTML Popover API (renders above ha-adaptive-dialog)
 * - Horizontal scroll-strip overflow fade with clean ResizeObserver lifecycle management
 * - Safe HTML escaping, language resolution, haptic feedback, and parent_device_id traversal
 */

export const THEME_CSS_VARS = [
  "--ha-card-background",
  "--card-background-color",
  "--primary-background-color",
  "--secondary-background-color",
  "--mdc-theme-surface",
  "--rgb-card-background-color",
  "--primary-text-color",
  "--secondary-text-color",
  "--primary-color",
  "--accent-color",
  "--divider-color",
  "--ha-card-border-color",
  "--ha-card-border-radius",
  "--green-color",
  "--success-color",
  "--warning-color",
  "--error-color",
  "--info-color",
  "--app-header-background-color",
  "--rgb-primary-text-color",
  "--rgb-primary-color",
  "--ha-font-family-body",
  "--paper-font-body1_-_font-family",
];

export function copyThemeVars(hostElement, targetElement, extraVars = []) {
  if (!targetElement) {
    return;
  }
  try {
    const hostComputed = hostElement ? window.getComputedStyle(hostElement) : null;
    const haRoot = document.querySelector("home-assistant");
    const haComputed = haRoot ? window.getComputedStyle(haRoot) : null;
    const rootComputed = document.documentElement
      ? window.getComputedStyle(document.documentElement)
      : null;
    const varList =
      Array.isArray(extraVars) && extraVars.length > 0
        ? [...THEME_CSS_VARS, ...extraVars]
        : THEME_CSS_VARS;
    for (const cssVar of varList) {
      const resolvedValue =
        hostComputed?.getPropertyValue(cssVar)?.trim() ||
        haComputed?.getPropertyValue(cssVar)?.trim() ||
        rootComputed?.getPropertyValue(cssVar)?.trim() ||
        "";
      if (resolvedValue) {
        targetElement.style.setProperty(cssVar, resolvedValue);
      }
    }
  } catch {
    // Ignore computed style errors in non-browser environments.
  }
}

export function resolveCardLanguage(config, hass) {
  const documentLanguage =
    typeof document !== "undefined" ? document.documentElement?.lang : "";
  const rawLanguage =
    config?.language ||
    hass?.locale?.language ||
    hass?.language ||
    documentLanguage ||
    "en";
  return String(rawLanguage).split("-")[0].toLowerCase();
}

export function escapeHtml(rawText) {
  return String(rawText ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function triggerHaptic(hapticType = "selection") {
  try {
    window.dispatchEvent(new CustomEvent("haptic", { detail: hapticType }));
  } catch {
    // Ignore when haptic bridge is unavailable.
  }
}

/**
 * Opens Home Assistant's native more-info dialog for the given entity ID.
 * Passing `blurElement` on pointer clicks prevents Home Assistant's closing dialog from
 * scrolling the page to restore focus onto tall or below-the-fold trigger cards.
 */
export function openMoreInfo(
  hostElement,
  entityId,
  { haptic = "selection", blurElement = null } = {}
) {
  if (!hostElement || !entityId) {
    return false;
  }
  if (blurElement && typeof blurElement.blur === "function") {
    try {
      blurElement.blur();
    } catch {
      // Ignore blur failures on detached nodes.
    }
  }
  if (haptic) {
    triggerHaptic(haptic);
  }
  return hostElement.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId },
      bubbles: true,
      composed: true,
    })
  );
}

/**
 * Strips a leading Area name prefix (e.g. "Kitchen Motion" -> "Motion") cleanly.
 */
export function stripAreaPrefix(rawName, areaName) {
  const trimmedName = String(rawName || "").trim();
  if (!trimmedName || !areaName) {
    return trimmedName;
  }
  const candidateList = (Array.isArray(areaName) ? areaName : [areaName])
    .map((entry) => String(entry || "").trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (candidateList.length === 0) {
    return trimmedName;
  }
  const lowerName = trimmedName.toLowerCase();
  for (const trimmedArea of candidateList) {
    const lowerArea = trimmedArea.toLowerCase();
    if (lowerName.startsWith(lowerArea) && trimmedName.length > trimmedArea.length) {
      const nextChar = trimmedName.charAt(trimmedArea.length);
      if (!/[\s\-–—·:]/.test(nextChar)) {
        continue;
      }
      const remainder = trimmedName
        .slice(trimmedArea.length)
        .replace(/^[\s\-–—·:]+/, "")
        .trim();
      if (remainder) {
        return remainder.charAt(0).toUpperCase() + remainder.slice(1);
      }
    }
  }
  return trimmedName;
}

/**
 * Resolves the human-friendly root device name via parent_device_id chains,
 * stripping redundant Area name prefixes when provided.
 */
export function resolveDeviceDisplayName(hass, deviceId, areaName = "", fallbackName = "") {
  const deviceChain = getDeviceHierarchy(hass, deviceId);
  const rootDevice = deviceChain.length > 0 ? deviceChain[deviceChain.length - 1] : null;
  const directDevice = deviceChain.length > 0 ? deviceChain[0] : null;
  const candidateName =
    directDevice?.name_by_user ||
    directDevice?.name ||
    rootDevice?.name_by_user ||
    rootDevice?.name ||
    fallbackName ||
    "";
  return stripAreaPrefix(candidateName, areaName) || String(candidateName || fallbackName || "").trim();
}

/**
 * Resolves a clean, non-redundant display name for an entity (preferring its device name
 * when the entity name is generic or a battery sensor, and stripping redundant area prefixes).
 */
export function resolveEntityDisplayName(
  hass,
  entityId,
  areaName = "",
  { stripBatterySuffix = false, preferDeviceName = false } = {}
) {
  const entityEntry = hass?.entities?.[entityId];
  const stateObj = hass?.states?.[entityId];
  const friendlyName = String(stateObj?.attributes?.friendly_name || "").trim();
  const deviceName = entityEntry?.device_id
    ? resolveDeviceDisplayName(hass, entityEntry.device_id, areaName)
    : "";

  let rawLabel = "";
  if (preferDeviceName && deviceName) {
    rawLabel = deviceName;
  } else {
    rawLabel = stripAreaPrefix(friendlyName || deviceName || entityId, areaName);
    const genericLabels = new Set([
      "battery",
      "battery level",
      "batteri",
      "batteriniveau",
      "door",
      "window",
      "contact",
      "motion",
      "occupancy",
      "moisture",
      "leak",
      "water",
      "smoke",
      "tamper",
      "problem",
      "sensor",
      "update",
      "firmware",
      "dør",
      "vindue",
      "kontakt",
      "bevægelse",
      "fugt",
      "vand",
      "røg",
      "opdatering",
    ]);
    if (deviceName && genericLabels.has(rawLabel.toLowerCase())) {
      rawLabel = deviceName;
    }
  }

  if (stripBatterySuffix && rawLabel) {
    const cleaned = rawLabel
      .replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i, "")
      .trim();
    if (cleaned) {
      rawLabel = cleaned;
    }
  }

  return rawLabel || friendlyName || entityId;
}

/**
 * Formats a minute duration cleanly in EN or DA (e.g. "1h 25m" / "1t 25m").
 */
export function formatDurationMinutes(totalMinutes, language = "en") {
  const rounded = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  const hourSuffix = language === "da" ? "t" : "h";
  if (hours > 0 && minutes > 0) {
    return `${hours}${hourSuffix} ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}${hourSuffix}`;
  }
  return `${minutes}m`;
}

/**
 * Walks parent_device_id chains safely with cycle and depth protection.
 */
export function getDeviceHierarchy(hass, startDeviceId, maxDepth = 6) {
  const chain = [];
  const visitedIds = new Set();
  let currentDeviceId = startDeviceId || null;
  let depth = 0;
  while (currentDeviceId && !visitedIds.has(currentDeviceId) && depth < maxDepth) {
    visitedIds.add(currentDeviceId);
    const deviceEntry = hass?.devices?.[currentDeviceId];
    if (!deviceEntry) {
      break;
    }
    chain.push(deviceEntry);
    currentDeviceId = deviceEntry.parent_device_id || null;
    depth += 1;
  }
  return chain;
}

/**
 * Resolves a Material Design icon for a Home Assistant floor registry entry.
 */
export function resolveFloorIcon(floorEntry) {
  if (floorEntry?.icon) {
    return floorEntry.icon;
  }
  const level = floorEntry?.level;
  if (level === null || level === undefined) {
    return "mdi:home-floor-a";
  }
  const numericLevel = Number(level);
  if (Number.isNaN(numericLevel)) {
    return "mdi:home-floor-a";
  }
  if (numericLevel === -1) {
    return "mdi:home-floor-negative-1";
  }
  if (numericLevel < -1) {
    return "mdi:home-floor-b";
  }
  if (numericLevel >= 0 && numericLevel <= 3) {
    return `mdi:home-floor-${numericLevel}`;
  }
  return "mdi:home-floor-a";
}

/**
 * Resolves a relative dashboard view slug (e.g. `"system_batteries"`) or absolute path
 * into a full path prefixed with the current dashboard slug.
 */
export function resolveDashboardRouteUrl(navigationPath) {
  const rawPath = String(navigationPath || "").trim();
  if (!rawPath) {
    return "";
  }
  if (rawPath.startsWith("#") || rawPath.startsWith("/")) {
    return rawPath;
  }
  const pathSegments = (window.location.pathname || "").split("/").filter(Boolean);
  const dashboardPrefix = pathSegments.length > 0 ? `/${pathSegments[0]}` : "";
  return `${dashboardPrefix}/${rawPath}`;
}

let activeNavigationGuard = null;

/**
 * Registers or clears an optional navigation guard invoked before non-hash route changes
 * executed via `navigateToDashboardPath()`. Returning `true` pauses navigation until the
 * guard invokes the provided `proceed()` callback.
 *
 * @param {((targetUrl: string, proceed: Function) => boolean)|null} guardFn - Guard callback or null.
 */
export function setNavigationGuard(guardFn) {
  activeNavigationGuard = typeof guardFn === "function" ? guardFn : null;
}

/**
 * Navigates to a Home Assistant route or `#hash` popup using Home Assistant's native
 * `location-changed` CustomEvent contract (`detail: { replace }`) while preserving
 * scroll-memory state and keeping the browser history stack free of duplicate popup entries.
 */
export function navigateToDashboardPath(
  navigationPath,
  { replace = null, saveScroll = true, haptic = false, _bypassGuard = false } = {}
) {
  const targetUrl = resolveDashboardRouteUrl(navigationPath);
  if (!targetUrl) {
    return false;
  }
  if (!targetUrl.startsWith("#") && !_bypassGuard && typeof activeNavigationGuard === "function") {
    const isBlocked = activeNavigationGuard(targetUrl, () =>
      navigateToDashboardPath(navigationPath, {
        replace,
        saveScroll,
        haptic,
        _bypassGuard: true,
      })
    );
    if (isBlocked) {
      return false;
    }
  }
  if (haptic) {
    triggerHaptic(typeof haptic === "string" ? haptic : "selection");
  }
  if (saveScroll && typeof window.__mjHomeSaveScroll === "function") {
    window.__mjHomeSaveScroll();
  }
  if (targetUrl.startsWith("#")) {
    blurDeepActiveElementIfPointer();
    if (window.location.hash !== targetUrl) {
      window.history.pushState(
        { __mjPopupHash: targetUrl },
        "",
        `${window.location.pathname}${window.location.search}${targetUrl}`
      );
    }
    window.dispatchEvent(
      new CustomEvent("mj-open-popup", {
        detail: { hash: targetUrl },
        bubbles: true,
        composed: true,
      })
    );
    window.dispatchEvent(
      new CustomEvent("location-changed", {
        detail: { replace: false },
        bubbles: true,
        composed: true,
      })
    );
    return true;
  }

  const shouldReplace =
    replace !== null
      ? Boolean(replace)
      : Boolean(
          (window.location.hash &&
            window.history.state?.__mjPopupHash === window.location.hash) ||
            window.history.state?.mjEditMode
        );

  if (typeof window.__mjSyncTopLevelHeader === "function") {
    window.__mjSyncTopLevelHeader(targetUrl);
  }

  if (shouldReplace) {
    window.history.replaceState({ root: false, replaced: true }, "", targetUrl);
  } else {
    window.history.pushState({ root: false, replaced: false }, "", targetUrl);
  }
  window.dispatchEvent(
    new CustomEvent("location-changed", {
      detail: { replace: shouldReplace },
      bubbles: true,
      composed: true,
    })
  );
  return true;
}

/**
 * Pops one history entry created by a first-party dialog or Edit Mode while suppressing
 * the resulting asynchronous `popstate` (and optional `hashchange`) event so Home Assistant's
 * router and sibling modals do not treat programmatic cleanup as a user Back navigation.
 *
 * @param {{ suppressHashchange?: boolean, timeoutMs?: number }} [options={}]
 */
export function consumeHistoryEntryWithBack({
  suppressHashchange = false,
  timeoutMs = 260,
  delta = -1,
  onAfterPop = null,
} = {}) {
  if (typeof window === "undefined" || typeof window.history?.back !== "function") {
    if (typeof onAfterPop === "function") {
      onAfterPop();
    }
    return;
  }
  let settled = false;
  let fallbackTimer = null;
  let hashTrailTimer = null;

  const finish = () => {
    if (settled) {
      return;
    }
    settled = true;
    window.removeEventListener?.("popstate", suppressOwnPop, true);
    if (suppressHashchange) {
      window.removeEventListener?.("hashchange", suppressOwnHash, true);
    }
    if (fallbackTimer !== null) {
      globalThis.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (hashTrailTimer !== null) {
      globalThis.clearTimeout(hashTrailTimer);
      hashTrailTimer = null;
    }
    if (typeof onAfterPop === "function") {
      onAfterPop();
    }
  };

  const suppressOwnHash = (hashEvent) => {
    if (typeof hashEvent?.stopImmediatePropagation === "function") {
      hashEvent.stopImmediatePropagation();
    }
    finish();
  };

  const suppressOwnPop = (popEvent) => {
    if (typeof popEvent?.stopImmediatePropagation === "function") {
      popEvent.stopImmediatePropagation();
    }
    if (!suppressHashchange) {
      finish();
      return;
    }
    window.removeEventListener?.("popstate", suppressOwnPop, true);
    if (hashTrailTimer !== null) {
      globalThis.clearTimeout(hashTrailTimer);
    }
    hashTrailTimer = globalThis.setTimeout(finish, 60);
  };

  window.addEventListener?.("popstate", suppressOwnPop, true);
  if (suppressHashchange) {
    window.addEventListener?.("hashchange", suppressOwnHash, true);
  }
  fallbackTimer = globalThis.setTimeout(finish, timeoutMs);
  try {
    const normalizedDelta = Number.isInteger(delta) && delta < -1 ? delta : -1;
    if (normalizedDelta < -1 && typeof window.history?.go === "function") {
      window.history.go(normalizedDelta);
    } else {
      window.history.back();
    }
  } catch {
    finish();
  }
}

/**
 * Dispatches Home Assistant's native `hass-action` event so built-in Lovelace
 * action handling (including native `confirmation: { text }` dialogs) runs cleanly.
 */
export function dispatchNativeHassAction(hostElement, tapAction, entityId = undefined) {
  if (!hostElement || !tapAction) {
    return false;
  }
  const actionConfig = {
    ...(entityId ? { entity: entityId } : {}),
    tap_action: tapAction,
  };
  const actionEvent = new Event("hass-action", {
    bubbles: true,
    composed: true,
  });
  actionEvent.detail = {
    config: actionConfig,
    action: "tap",
  };
  return hostElement.dispatchEvent(actionEvent);
}

/**
 * Enables live responsive mode switching (`<ha-bottom-sheet>` <-> `<ha-dialog>`) on
 * Home Assistant's `<ha-adaptive-dialog>` when the viewport crosses HA's responsive
 * breakpoint while open (e.g. tablet rotation, split-screen, or desktop window resizing).
 */
export function configureAdaptiveDialog(dialogEl, { tagName = "", allowModeChange = true } = {}) {
  if (!dialogEl) {
    return dialogEl;
  }
  const resolvedTag = String(tagName || dialogEl.tagName || "").toLowerCase();
  if (resolvedTag === "ha-adaptive-dialog" && allowModeChange) {
    if (typeof dialogEl.setAttribute === "function") {
      dialogEl.setAttribute("allow-mode-change", "");
    }
    dialogEl.allowModeChange = true;
  }
  // Use GPU-composited alpha dimming (mathematically equivalent to HA's brightness(68%)
  // backdrop-filter) so Android WebView avoids full-screen backdrop readbacks during
  // sheet transitions and virtual keyboard animations across all dialogs and popups.
  if (dialogEl.style?.setProperty) {
    dialogEl.style.setProperty("--ha-bottom-sheet-scrim-backdrop-filter", "none");
    dialogEl.style.setProperty("--ha-dialog-scrim-backdrop-filter", "none");
    dialogEl.style.setProperty("--ha-bottom-sheet-scrim-color", "rgba(0, 0, 0, 0.32)");
    dialogEl.style.setProperty("--mdc-dialog-scrim-color", "rgba(0, 0, 0, 0.32)");
  }
  return dialogEl;
}

/**
 * Binds native close lifecycle listener(s) on `<ha-adaptive-dialog>` or `<ha-dialog>`.
 * - Ignores bubbled events from nested child elements inside the dialog slot.
 * - For `<ha-adaptive-dialog>`, listens strictly to Home Assistant's `closed` event so
 *   live `allow-mode-change` transitions (`<ha-bottom-sheet>` <-> `<ha-dialog>`) never
 *   trigger premature teardown from internal `after-hide` events.
 */
export function bindNativeDialogClose(dialogEl, onClosed, { tagName = "" } = {}) {
  if (!dialogEl || typeof onClosed !== "function") {
    return () => {};
  }
  const resolvedTag = String(tagName || dialogEl.tagName || "").toLowerCase();
  const eventNames =
    resolvedTag === "ha-adaptive-dialog" ? ["closed"] : ["closed", "after-hide"];
  const handleClose = (closeEvent) => {
    if (closeEvent?.target && closeEvent.target !== dialogEl) {
      return;
    }
    onClosed(closeEvent);
  };
  for (const eventName of eventNames) {
    dialogEl.addEventListener(eventName, handleClose);
  }
  return () => {
    for (const eventName of eventNames) {
      dialogEl.removeEventListener(eventName, handleClose);
    }
  };
}

/**
 * Opens a native-styled dropdown menu in the browser Top Layer (via the HTML Popover API
 * `popover="manual"` + `showPopover()`), guaranteeing it renders ABOVE `<ha-adaptive-dialog>`,
 * `<ha-dialog>`, and `<ha-bottom-sheet>` popups such as `#active-media`.
 *
 * Returns a `close()` cleanup function that removes all listeners and tears down the portal.
 */
export function openTopLayerDropdownMenu({
  hostElement,
  mountContainer: explicitMountContainer = null,
  triggerElement,
  anchorElement = null,
  items = [],
  selectedValue = "",
  variant = "default",
  align = "auto",
  placement = "auto",
  minWidth = 200,
  maxWidth = 280,
  maxHeight = 300,
  ariaLabel = "Select option",
  onSelect,
  onClose,
}) {
  const resolvedTrigger = triggerElement || anchorElement;
  if (!resolvedTrigger || !Array.isArray(items) || items.length === 0) {
    return () => {};
  }

  resolvedTrigger.classList.add("is-open");
  resolvedTrigger.setAttribute("aria-expanded", "true");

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

  copyThemeVars(hostElement, portalElement);

  const isNativeMenu = variant === "native-menu";
  const hasSubtitles = items.some((item) => Boolean(item && item.subtitle));
  const longestTextLen = items.reduce((maxLen, item) => {
    if (!item || item.type === "divider" || item.type === "section") {
      return maxLen;
    }
    const labelLen = String(item.label || "").length;
    const subLen = String(item.subtitle || "").length;
    return Math.max(maxLen, labelLen, Math.round(subLen * 0.78));
  }, 0);
  const triggerRect = resolvedTrigger.getBoundingClientRect();
  const anchorRect = anchorElement ? anchorElement.getBoundingClientRect() : triggerRect;
  const viewportCap = Math.max(200, Math.round((window.innerWidth || 360) - 24));
  const baseMinWidth = isNativeMenu
    ? 184
    : Math.max(hasSubtitles ? 256 : 180, Number(minWidth) || 200);
  const baseMaxWidth = isNativeMenu
    ? hasSubtitles
      ? 312
      : 260
    : Math.max(baseMinWidth, hasSubtitles ? 336 : 280, Number(maxWidth) || 280);
  const resolvedMinWidth = Math.min(viewportCap, baseMinWidth);
  const resolvedMaxWidth = Math.min(viewportCap, Math.max(resolvedMinWidth, baseMaxWidth));
  const resolvedMaxHeight = Math.max(160, Number(maxHeight) || 320);
  const contentEstimatedWidth = Math.round(
    (hasSubtitles ? 96 : 84) + Math.min(44, longestTextLen) * 6.8
  );
  const menuWidth = isNativeMenu
    ? Math.max(resolvedMinWidth, Math.min(resolvedMaxWidth, contentEstimatedWidth, viewportCap))
    : Math.max(
        resolvedMinWidth,
        Math.min(
          resolvedMaxWidth,
          Math.max(Math.round(triggerRect.width + 56), contentEstimatedWidth),
          viewportCap
        )
      );
  const estimatedRowHeight = hasSubtitles ? 56 : isNativeMenu ? 44 : 42;
  const estimatedHeight = Math.min(resolvedMaxHeight, items.length * estimatedRowHeight + 16);
  const spaceBelow = window.innerHeight - anchorRect.bottom - 16;
  const spaceAbove = anchorRect.top - 16;
  const shouldOpenUpward =
    placement === "top"
      ? true
      : placement === "bottom"
        ? false
        : spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

  const resolvedAlign =
    align === "left" || align === "right"
      ? align
      : triggerRect.left + triggerRect.width / 2 < window.innerWidth / 2
        ? "left"
        : "right";

  const clampedRight = Math.max(
    12,
    Math.min(window.innerWidth - 192, Math.round(window.innerWidth - triggerRect.right))
  );
  const rawLeft =
    resolvedAlign === "left"
      ? Math.round(triggerRect.left)
      : Math.round(triggerRect.right - menuWidth);
  const clampedLeft = Math.max(
    12,
    Math.min(Math.max(12, window.innerWidth - menuWidth - 12), rawLeft)
  );
  const originHorizontal = resolvedAlign === "left" && !isNativeMenu ? "left" : "right";
  const positionCss = isNativeMenu
    ? shouldOpenUpward
      ? `right:${clampedRight}px;bottom:${Math.max(12, Math.round(window.innerHeight - anchorRect.top + 4))}px;min-width:${resolvedMinWidth}px;max-width:${resolvedMaxWidth}px;`
      : `right:${clampedRight}px;top:${Math.max(12, Math.round(anchorRect.bottom + 4))}px;min-width:${resolvedMinWidth}px;max-width:${resolvedMaxWidth}px;`
    : shouldOpenUpward
      ? `left:${clampedLeft}px;bottom:${Math.max(12, Math.round(window.innerHeight - anchorRect.top + 8))}px;width:${menuWidth}px;`
      : `left:${clampedLeft}px;top:${Math.max(12, Math.round(anchorRect.bottom + 6))}px;width:${menuWidth}px;`;

  const shadow = portalElement.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif));
      }
      .dropdown-menu {
        position: fixed;
        pointer-events: auto;
        box-sizing: border-box;
        max-height: ${resolvedMaxHeight}px;
        overflow-y: auto;
        padding: ${isNativeMenu ? "6px 0" : "6px"};
        border-radius: ${isNativeMenu ? "12px" : "16px"};
        background-color: ${
          isNativeMenu
            ? "var(--card-background-color, var(--ha-card-background))"
            : "color-mix(in srgb, var(--card-background-color, var(--ha-card-background)) 96%, transparent)"
        };
        background-image: linear-gradient(rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.055));
        ${isNativeMenu ? "" : "-webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px);"}
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
        box-shadow: ${
          isNativeMenu
            ? "0 6px 20px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.16)"
            : "0 10px 30px rgba(0, 0, 0, 0.24), 0 2px 8px rgba(0, 0, 0, 0.1)"
        };
        display: flex;
        flex-direction: column;
        gap: ${isNativeMenu ? "0" : "2px"};
        transform-origin: ${shouldOpenUpward ? "bottom" : "top"} ${originHorizontal};
        animation: mjDropdownMenuIn 150ms cubic-bezier(0.2, 0.9, 0.3, 1);
      }
      @media (pointer: coarse) {
        .dropdown-menu {
          background-color: var(--card-background-color, var(--ha-card-background));
          -webkit-backdrop-filter: none;
          backdrop-filter: none;
        }
      }
      @keyframes mjDropdownMenuIn {
        from {
          opacity: 0;
          transform: scale(0.95) translateY(${shouldOpenUpward ? "5px" : "-5px"});
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }
      @keyframes mjDropdownMenuOut {
        from {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
        to {
          opacity: 0;
          transform: scale(0.96) translateY(${shouldOpenUpward ? "4px" : "-4px"});
        }
      }
      .dropdown-menu.is-closing {
        pointer-events: none;
        animation: mjDropdownMenuOut 100ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      @media (prefers-reduced-motion: reduce) {
        .dropdown-menu,
        .dropdown-menu.is-closing {
          animation: none;
        }
      }
      .dropdown-option {
        position: relative;
        overflow: hidden;
        appearance: none;
        border: none;
        background: transparent;
        color: var(--primary-text-color);
        font-family: inherit;
        font-size: var(--ha-font-size-m, 14px);
        font-weight: var(--ha-font-weight-normal, 400);
        line-height: 1.35;
        text-align: left;
        width: 100%;
        min-height: ${isNativeMenu ? "44px" : "40px"};
        padding: ${isNativeMenu ? (hasSubtitles ? "8px 16px" : "0 16px") : "8px 12px"};
        border-radius: ${isNativeMenu ? "0" : "10px"};
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${isNativeMenu ? "14px" : "10px"};
        cursor: pointer;
        --ha-ripple-color: var(--primary-text-color);
        --ha-ripple-hover-opacity: 0.06;
        --ha-ripple-pressed-opacity: 0.12;
        -webkit-tap-highlight-color: transparent;
        transition: background-color 120ms ease;
      }
      .dropdown-option > ha-ripple {
        pointer-events: none;
      }
      .dropdown-option:focus-visible {
        background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        outline: none;
      }
      .dropdown-option.is-selected {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
        color: var(--primary-color, #03a9f4);
        font-weight: var(--ha-font-weight-medium, 500);
        --ha-ripple-color: var(--primary-color, #03a9f4);
      }
      .dropdown-option-main {
        display: flex;
        align-items: center;
        gap: ${isNativeMenu ? "14px" : "9px"};
        min-width: 0;
        flex: 1;
      }
      .dropdown-option-icon {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .dropdown-option-icon svg {
        width: 15px;
        height: 15px;
        display: block;
      }
      .dropdown-option-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        gap: 1px;
      }
      .dropdown-option-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dropdown-option-subtitle {
        font-size: 11.5px;
        font-weight: 400;
        line-height: 1.32;
        color: var(--secondary-text-color);
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .dropdown-option.is-selected .dropdown-option-subtitle {
        color: inherit;
        opacity: 0.85;
      }
      .dropdown-option-trail {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .dropdown-option-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 20px;
        min-width: 20px;
        padding: 0 6px;
        box-sizing: border-box;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        line-height: normal;
        font-variant-numeric: tabular-nums;
        background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.11);
        color: var(--secondary-text-color);
      }
      .dropdown-option.is-selected .dropdown-option-badge {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
        color: var(--primary-color, #03a9f4);
      }
      .dropdown-divider {
        height: 1px;
        margin: 5px 8px;
        background: var(--divider-color, rgba(127, 127, 127, 0.22));
        flex-shrink: 0;
      }
      .dropdown-section-label {
        padding: 6px 12px 3px;
        font-size: 11px;
        font-weight: 600;
        line-height: 1.2;
        letter-spacing: 0.02em;
        color: var(--secondary-text-color);
        user-select: none;
        -webkit-user-select: none;
      }
      .dropdown-option ha-icon {
        --mdc-icon-size: ${isNativeMenu ? "20px" : "18px"};
        color: ${isNativeMenu ? "var(--secondary-text-color)" : "inherit"};
        flex-shrink: 0;
      }
    </style>
    <div class="dropdown-menu" id="dropdown-menu" role="listbox" style="${positionCss}" aria-label="${escapeHtml(ariaLabel)}">
      ${items
        .map((item, itemIndex) => {
          if (item?.type === "divider") {
            return `<div class="dropdown-divider" role="separator"></div>`;
          }
          if (item?.type === "section") {
            const dividerHtml = itemIndex > 0 ? `<div class="dropdown-divider" role="separator"></div>` : "";
            const labelHtml = item.label
              ? `<div class="dropdown-section-label" role="presentation">${escapeHtml(item.label)}</div>`
              : "";
            return `${dividerHtml}${labelHtml}`;
          }
          const isSelected =
            item.selected === true || (selectedValue !== "" && item.value === selectedValue);
          const hasCustomIconStyle = Boolean(item.iconBg || item.iconColor || item.customSvg);
          const iconHtml = item.customSvg
            ? `<span class="dropdown-option-icon" style="${item.iconBg ? `background:${item.iconBg};` : ""}${item.iconColor ? `color:${item.iconColor};` : ""}">${item.customSvg}</span>`
            : item.icon
              ? hasCustomIconStyle
                ? `<span class="dropdown-option-icon" style="${item.iconBg ? `background:${item.iconBg};` : ""}${item.iconColor ? `color:${item.iconColor};` : ""}"><ha-icon icon="${escapeHtml(item.icon)}"></ha-icon></span>`
                : `<ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>`
              : "";
          const badgeHtml =
            item.badge !== undefined && item.badge !== null && String(item.badge) !== ""
              ? `<span class="dropdown-option-badge">${escapeHtml(String(item.badge))}</span>`
              : "";
          const subtitleHtml =
            item.subtitle && !badgeHtml
              ? `<span class="dropdown-option-subtitle">${escapeHtml(item.subtitle)}</span>`
              : "";
          return `
            <button
              type="button"
              role="option"
              aria-selected="${isSelected ? "true" : "false"}"
              class="dropdown-option ${isSelected ? "is-selected" : ""}"
              data-option-index="${itemIndex}"
            >
              <ha-ripple></ha-ripple>
              <span class="dropdown-option-main">
                ${iconHtml}
                <span class="dropdown-option-text">
                  <span class="dropdown-option-label">${escapeHtml(item.label)}</span>
                  ${subtitleHtml}
                </span>
              </span>
              <span class="dropdown-option-trail">
                ${badgeHtml}
                ${isSelected ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}
              </span>
            </button>
          `;
        })
        .join("")}
    </div>
  `;

  const mountContainer =
    explicitMountContainer ||
    (supportsPopoverApi && hostElement?.shadowRoot ? hostElement.shadowRoot : document.body);

  let isClosed = false;
  const armTriggerClickSuppressor = (originPointerEvent) => {
    let isDisarmed = false;
    let disarmTimer = null;
    const disarm = () => {
      if (isDisarmed) {
        return;
      }
      isDisarmed = true;
      if (disarmTimer !== null) {
        window.clearTimeout(disarmTimer);
        disarmTimer = null;
      }
      window.removeEventListener("click", handleTrailingClick, true);
      window.removeEventListener("pointerdown", handleNextPointerDown, true);
    };
    const handleTrailingClick = (clickEvent) => {
      const clickPath =
        typeof clickEvent.composedPath === "function" ? clickEvent.composedPath() : [];
      if (clickPath.includes(resolvedTrigger)) {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        if (typeof clickEvent.stopImmediatePropagation === "function") {
          clickEvent.stopImmediatePropagation();
        }
      }
      disarm();
    };
    const handleNextPointerDown = (nextPointerEvent) => {
      if (nextPointerEvent === originPointerEvent) {
        return;
      }
      disarm();
    };
    window.addEventListener("click", handleTrailingClick, true);
    window.addEventListener("pointerdown", handleNextPointerDown, true);
    disarmTimer = window.setTimeout(disarm, 450);
  };

  const closeMenu = ({ suppressTriggerClick = false, originPointerEvent = null, immediate = false } = {}) => {
    if (isClosed) {
      return;
    }
    isClosed = true;
    window.removeEventListener("keydown", handleKeyDown, true);
    window.removeEventListener("resize", handleImmediateClose);
    window.removeEventListener("location-changed", handleImmediateClose);
    window.removeEventListener("hashchange", handleImmediateClose);
    window.removeEventListener("scroll", handleWindowScroll, true);
    window.removeEventListener("touchmove", handleOutsideGesture, true);
    window.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    if (suppressTriggerClick) {
      armTriggerClickSuppressor(originPointerEvent);
    }
    resolvedTrigger.classList.remove("is-open");
    resolvedTrigger.setAttribute("aria-expanded", "false");
    blurDeepActiveElementIfPointer();
    if (typeof onClose === "function") {
      onClose();
    }

    const finalizeRemoval = () => {
      if (supportsPopoverApi) {
        try {
          portalElement.hidePopover();
        } catch {
          // Ignore if already hidden.
        }
      }
      if (portalElement.parentNode) {
        portalElement.parentNode.removeChild(portalElement);
      }
    };

    const menuEl = shadow.getElementById("dropdown-menu");

    if (immediate || prefersReducedMotion() || !menuEl || !portalElement.parentNode) {
      finalizeRemoval();
      return;
    }

    portalElement.style.pointerEvents = "none";
    menuEl.style.pointerEvents = "none";
    menuEl.classList.add("is-closing");
    window.setTimeout(finalizeRemoval, 105);
  };

  const handleImmediateClose = () => {
    closeMenu({ immediate: true });
  };

  const handleKeyDown = (keyEvent) => {
    if (keyEvent.key === "Escape") {
      keyEvent.preventDefault();
      keyEvent.stopPropagation();
      closeMenu();
    }
  };

  const handleWindowScroll = (scrollEvent) => {
    const menuEl = shadow.getElementById("dropdown-menu");
    if (menuEl && scrollEvent.composedPath && scrollEvent.composedPath().includes(menuEl)) {
      return;
    }
    closeMenu();
  };

  const handleOutsideGesture = (gestureEvent) => {
    const menuEl = shadow.getElementById("dropdown-menu");
    if (menuEl && gestureEvent.composedPath && gestureEvent.composedPath().includes(menuEl)) {
      return;
    }
    closeMenu();
  };

  const handleOutsidePointerDown = (pointerEvent) => {
    const path = typeof pointerEvent.composedPath === "function" ? pointerEvent.composedPath() : [];
    const menuEl = shadow.getElementById("dropdown-menu");
    if (menuEl && path.includes(menuEl)) {
      return;
    }
    if (path.includes(resolvedTrigger)) {
      closeMenu({ suppressTriggerClick: true, originPointerEvent: pointerEvent });
      return;
    }
    closeMenu();
  };

  shadow.querySelectorAll(".dropdown-option").forEach((optionButton) => {
    optionButton.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      const optionIndex = Number(optionButton.getAttribute("data-option-index"));
      const chosenItem = items[optionIndex];
      closeMenu();
      if (chosenItem && typeof onSelect === "function") {
        onSelect(chosenItem.value, chosenItem);
      }
    });
  });

  mountContainer.appendChild(portalElement);
  if (supportsPopoverApi) {
    try {
      portalElement.showPopover();
    } catch {
      portalElement.removeAttribute("popover");
      portalElement.style.zIndex = "10000";
    }
  }

  window.addEventListener("keydown", handleKeyDown, true);
  window.addEventListener("resize", handleImmediateClose);
  window.addEventListener("location-changed", handleImmediateClose);
  window.addEventListener("hashchange", handleImmediateClose);
  window.addEventListener("scroll", handleWindowScroll, { passive: true, capture: true });
  window.addEventListener("touchmove", handleOutsideGesture, { passive: true, capture: true });
  window.addEventListener("pointerdown", handleOutsidePointerDown, { passive: true, capture: true });

  return closeMenu;
}

/**
 * Prevents ancestor bottom-sheet swipe-to-dismiss handlers (such as `<ha-bottom-sheet>`)
 * from hijacking touch/pointer gestures on horizontally interactive controls (scroll strips,
 * sliders, or chart scrubbers). Uses passive listeners without calling `preventDefault()`
 * so native vertical and horizontal browser scrolling remain completely unobstructed.
 */
export function guardHorizontalTouchGesture(
  element,
  { isHorizontallyActive = () => true, guardPointerEvents = true } = {}
) {
  if (!element) {
    return () => {};
  }
  let isGuardingTouch = false;
  let isGuardingPointer = false;

  const onTouchStart = (touchEvent) => {
    if (isHorizontallyActive()) {
      isGuardingTouch = true;
      touchEvent.stopPropagation();
    } else {
      isGuardingTouch = false;
    }
  };
  const onTouchMove = (touchEvent) => {
    if (isGuardingTouch) {
      touchEvent.stopPropagation();
    }
  };
  const resetTouchGuard = () => {
    isGuardingTouch = false;
  };

  element.addEventListener("touchstart", onTouchStart, { passive: true });
  element.addEventListener("touchmove", onTouchMove, { passive: true });
  element.addEventListener("touchend", resetTouchGuard, { passive: true });
  element.addEventListener("touchcancel", resetTouchGuard, { passive: true });

  const onPointerDown = (pointerEvent) => {
    if (pointerEvent.pointerType !== "mouse" && isHorizontallyActive()) {
      isGuardingPointer = true;
      pointerEvent.stopPropagation();
    } else {
      isGuardingPointer = false;
    }
  };
  const onPointerMove = (pointerEvent) => {
    if (isGuardingPointer) {
      pointerEvent.stopPropagation();
    }
  };
  const resetPointerGuard = () => {
    isGuardingPointer = false;
  };

  if (guardPointerEvents) {
    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", resetPointerGuard);
    element.addEventListener("pointercancel", resetPointerGuard);
    element.addEventListener("lostpointercapture", resetPointerGuard);
  }

  return () => {
    element.removeEventListener("touchstart", onTouchStart);
    element.removeEventListener("touchmove", onTouchMove);
    element.removeEventListener("touchend", resetTouchGuard);
    element.removeEventListener("touchcancel", resetTouchGuard);
    if (guardPointerEvents) {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", resetPointerGuard);
      element.removeEventListener("pointercancel", resetPointerGuard);
      element.removeEventListener("lostpointercapture", resetPointerGuard);
    }
  };
}

const NATIVE_WINDOW_TRACKED_SLIDER_TAGS = new Set([
  "HA-CONTROL-SLIDER",
  "HA-CONTROL-CIRCULAR-SLIDER",
  "HA-SLIDER",
  "MD-SLIDER",
  "WA-SLIDER",
]);

/**
 * Returns true when a touch/pointer event originates inside a native Home Assistant or browser
 * range slider whose drag tracking listens on `window` (for example `<ha-control-slider>` via
 * Hammer.js). Stopping horizontal propagation on an ancestor breaks live dragging for these.
 */
export function isNativeWindowTrackedSliderEvent(domEvent) {
  if (!domEvent || typeof domEvent.composedPath !== "function") {
    return false;
  }
  const path = domEvent.composedPath();
  if (!Array.isArray(path)) {
    return false;
  }
  for (const node of path) {
    if (!node || typeof node !== "object") {
      continue;
    }
    const tagName = String(node.tagName || "").toUpperCase();
    if (!tagName) {
      continue;
    }
    if (NATIVE_WINDOW_TRACKED_SLIDER_TAGS.has(tagName)) {
      return true;
    }
    if (tagName === "INPUT" && String(node.type || "").toLowerCase() === "range") {
      return true;
    }
  }
  return false;
}

/**
 * Guards horizontal touch/pointer drags inside a bottom sheet content root so custom
 * horizontal carousels or chart scrubbers do not slide the sheet, while letting native
 * window-tracked HA sliders (`<ha-control-slider>`) bubble move events cleanly to `window`.
 */
export function installBottomSheetHorizontalGuard(contentElement) {
  if (!contentElement) {
    return () => {};
  }
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLockedAxis = null;
  let isTrackingTouch = false;

  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerLockedAxis = null;
  let activePointerId = null;

  const onTouchStart = (touchEvent) => {
    const firstTouch = touchEvent.touches?.[0];
    if (!firstTouch || isNativeWindowTrackedSliderEvent(touchEvent)) {
      isTrackingTouch = false;
      touchLockedAxis = null;
      return;
    }
    isTrackingTouch = true;
    touchStartX = firstTouch.clientX;
    touchStartY = firstTouch.clientY;
    touchLockedAxis = null;
  };

  const onTouchMove = (touchEvent) => {
    if (!isTrackingTouch) {
      return;
    }
    const firstTouch = touchEvent.touches?.[0];
    if (!firstTouch) {
      return;
    }
    const deltaX = Math.abs(firstTouch.clientX - touchStartX);
    const deltaY = Math.abs(firstTouch.clientY - touchStartY);
    if (touchLockedAxis === null && (deltaX >= 5 || deltaY >= 5)) {
      touchLockedAxis = deltaX >= deltaY ? "x" : "y";
    }
    if (touchLockedAxis === "x" || (touchLockedAxis === null && deltaX > deltaY)) {
      touchEvent.stopPropagation();
    }
  };

  const resetTouch = () => {
    isTrackingTouch = false;
    touchLockedAxis = null;
  };

  const onPointerDown = (pointerEvent) => {
    if (pointerEvent.pointerType === "mouse" || isNativeWindowTrackedSliderEvent(pointerEvent)) {
      activePointerId = null;
      pointerLockedAxis = null;
      return;
    }
    activePointerId = pointerEvent.pointerId;
    pointerStartX = pointerEvent.clientX;
    pointerStartY = pointerEvent.clientY;
    pointerLockedAxis = null;
  };

  const onPointerMove = (pointerEvent) => {
    if (activePointerId === null || pointerEvent.pointerId !== activePointerId) {
      return;
    }
    const deltaX = Math.abs(pointerEvent.clientX - pointerStartX);
    const deltaY = Math.abs(pointerEvent.clientY - pointerStartY);
    if (pointerLockedAxis === null && (deltaX >= 5 || deltaY >= 5)) {
      pointerLockedAxis = deltaX >= deltaY ? "x" : "y";
    }
    if (pointerLockedAxis === "x" || (pointerLockedAxis === null && deltaX > deltaY)) {
      pointerEvent.stopPropagation();
    }
  };

  const resetPointer = (pointerEvent) => {
    if (pointerEvent.pointerId === activePointerId) {
      activePointerId = null;
      pointerLockedAxis = null;
    }
  };

  contentElement.addEventListener("touchstart", onTouchStart, { passive: true });
  contentElement.addEventListener("touchmove", onTouchMove, { passive: true });
  contentElement.addEventListener("touchend", resetTouch, { passive: true });
  contentElement.addEventListener("touchcancel", resetTouch, { passive: true });
  contentElement.addEventListener("pointerdown", onPointerDown);
  contentElement.addEventListener("pointermove", onPointerMove);
  contentElement.addEventListener("pointerup", resetPointer);
  contentElement.addEventListener("pointercancel", resetPointer);

  return () => {
    contentElement.removeEventListener("touchstart", onTouchStart);
    contentElement.removeEventListener("touchmove", onTouchMove);
    contentElement.removeEventListener("touchend", resetTouch);
    contentElement.removeEventListener("touchcancel", resetTouch);
    contentElement.removeEventListener("pointerdown", onPointerDown);
    contentElement.removeEventListener("pointermove", onPointerMove);
    contentElement.removeEventListener("pointerup", resetPointer);
    contentElement.removeEventListener("pointercancel", resetPointer);
  };
}

/**
 * Attaches dynamic horizontal edge-overflow fades (`.has-more-left` / `.has-more-right`)
 * and bottom-sheet touch-gesture isolation to a scrollable strip, returning a cleanup function.
 */
export function attachStripOverflowFade(stripElement) {
  if (!stripElement) {
    return () => {};
  }
  const syncOverflowFade = () => {
    const hasMoreLeft = stripElement.scrollLeft > 4;
    const hasMoreRight =
      stripElement.scrollLeft + stripElement.clientWidth < stripElement.scrollWidth - 4;
    stripElement.classList.toggle("has-more-left", hasMoreLeft);
    stripElement.classList.toggle("has-more-right", hasMoreRight);
  };
  stripElement.addEventListener("scroll", syncOverflowFade, { passive: true });
  const cleanupGestureGuard = guardHorizontalTouchGesture(stripElement, {
    isHorizontallyActive: () => stripElement.scrollWidth > stripElement.clientWidth + 1,
  });
  let resizeObserver = null;
  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(syncOverflowFade);
    resizeObserver.observe(stripElement);
  }
  const frameId = window.requestAnimationFrame(syncOverflowFade);
  return () => {
    window.cancelAnimationFrame(frameId);
    stripElement.removeEventListener("scroll", syncOverflowFade);
    cleanupGestureGuard();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
  };
}

/**
 * Formats a media duration in seconds into `M:SS` or `H:MM:SS`.
 */
export function formatMediaDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "0:00";
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Binds touch axis-locked (vertical scroll safe, zero mid-drag browser cancellation),
 * mouse/pen, and keyboard interaction onto a native-matched `.mj-slider-track` volume or seek bar.
 */
export function bindAxisLockedSlider(trackElement, options = {}) {
  if (!trackElement) {
    return;
  }
  const min = Number(options.min ?? 0);
  const max = Number(options.max ?? 100);
  const parsedStep = Number(options.step);
  const hasExplicitStep = Number.isFinite(parsedStep) && parsedStep > 0;
  const disabled = Boolean(options.disabled);
  const isSeekSlider = Boolean(
    options.isSeekSlider ?? trackElement.classList.contains("mj-seek-slider")
  );

  const snapSliderValue = (rawValue) => {
    const clamped = Math.max(min, Math.min(max, Number(rawValue)));
    if (!hasExplicitStep) {
      return Math.round(clamped);
    }
    const stepped = min + Math.round((clamped - min) / parsedStep) * parsedStep;
    const rounded = Math.round(stepped * 10000) / 10000;
    return Math.max(min, Math.min(max, rounded));
  };

  const valueFromClientX = (clientX) => {
    const rect = trackElement.getBoundingClientRect();
    if (rect.width <= 0) {
      return min;
    }
    const ratio = isSeekSlider
      ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      : Math.max(0, Math.min(1, (clientX - (rect.left + 9)) / Math.max(1, rect.width - 18)));
    return snapSliderValue(min + ratio * (max - min));
  };

  const applyVisual = (rawValue) => {
    const clamped = Math.max(min, Math.min(max, Number(rawValue)));
    const ratio = max > min ? (clamped - min) / (max - min) : 0;
    const percent = ratio * 100;
    trackElement.style.setProperty("--slider-pct", `${percent.toFixed(1)}%`);
    trackElement.style.setProperty("--slider-ratio", ratio.toFixed(4));
    trackElement.setAttribute("aria-valuenow", String(clamped));
    trackElement.setAttribute("data-value", String(clamped));
    return clamped;
  };

  // Dedicated Touch path with non-passive touchmove preventDefault once horizontal drag locks in,
  // preventing Android WebView / Chrome / iOS from firing pointercancel mid-slide while keeping
  // vertical page scrolling completely smooth.
  let touchMode = "idle";
  let activeTouchId = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let lastTouchClientX = 0;

  const findTrackedTouch = (touchList) => {
    if (!touchList || activeTouchId === null) {
      return null;
    }
    for (let idx = 0; idx < touchList.length; idx += 1) {
      if (touchList[idx].identifier === activeTouchId) {
        return touchList[idx];
      }
    }
    return null;
  };

  trackElement.addEventListener(
    "touchstart",
    (touchEvent) => {
      if (disabled || touchEvent.touches.length !== 1) {
        return;
      }
      touchEvent.stopPropagation();
      const firstTouch = touchEvent.touches[0];
      activeTouchId = firstTouch.identifier;
      touchStartX = firstTouch.clientX;
      touchStartY = firstTouch.clientY;
      lastTouchClientX = firstTouch.clientX;
      touchMode = "pending";
    },
    { passive: true }
  );

  trackElement.addEventListener(
    "touchmove",
    (touchEvent) => {
      if (touchMode === "idle" || touchMode === "cancelled") {
        return;
      }
      const trackedTouch = findTrackedTouch(touchEvent.touches);
      if (!trackedTouch) {
        return;
      }
      lastTouchClientX = trackedTouch.clientX;
      const deltaX = trackedTouch.clientX - touchStartX;
      const deltaY = trackedTouch.clientY - touchStartY;

      if (touchMode === "pending") {
        if (Math.hypot(deltaX, deltaY) < 5) {
          touchEvent.stopPropagation();
          return;
        }
        if (Math.abs(deltaY) > Math.abs(deltaX) * 1.25) {
          touchMode = "cancelled";
          return;
        }
        touchMode = "dragging";
        trackElement.classList.add("dragging");
        options.onDragStart?.();
      }

      if (touchMode === "dragging") {
        if (touchEvent.cancelable) {
          touchEvent.preventDefault();
        }
        touchEvent.stopPropagation();
        const nextValue = applyVisual(valueFromClientX(trackedTouch.clientX));
        options.onInput?.(nextValue);
      }
    },
    { passive: false }
  );

  const finishTouch = (touchEvent, isCancelled) => {
    const trackedTouch = findTrackedTouch(touchEvent.changedTouches);
    if (!trackedTouch && activeTouchId !== null && touchEvent.touches.length > 0) {
      return;
    }
    const previousMode = touchMode;
    const finalClientX = trackedTouch ? trackedTouch.clientX : lastTouchClientX;
    touchMode = "idle";
    activeTouchId = null;
    trackElement.classList.remove("dragging");

    if (previousMode === "dragging") {
      touchEvent.stopPropagation();
      if (!isCancelled) {
        const nextValue = applyVisual(valueFromClientX(finalClientX));
        options.onCommit?.(nextValue);
      }
      options.onDragEnd?.();
    } else if (previousMode === "pending" && !isCancelled) {
      if (touchEvent.cancelable) {
        touchEvent.preventDefault();
      }
      touchEvent.stopPropagation();
      const nextValue = applyVisual(valueFromClientX(finalClientX));
      options.onInput?.(nextValue);
      options.onCommit?.(nextValue);
    }
  };

  trackElement.addEventListener("touchend", (touchEvent) => finishTouch(touchEvent, false), {
    passive: false,
  });
  trackElement.addEventListener("touchcancel", (touchEvent) => finishTouch(touchEvent, true), {
    passive: true,
  });

  // Mouse / Pen pointer path (touch pointers are handled cleanly by the Touch path above).
  let activePointerId = null;
  let isMouseDragging = false;

  const handleWindowPointerMove = (pointerEvent) => {
    if (!isMouseDragging || pointerEvent.pointerId !== activePointerId) {
      return;
    }
    pointerEvent.stopPropagation();
    const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
    options.onInput?.(nextValue);
  };

  const endMouseDrag = (pointerEvent, isCancelled) => {
    if (!isMouseDragging || pointerEvent.pointerId !== activePointerId) {
      return;
    }
    isMouseDragging = false;
    activePointerId = null;
    trackElement.classList.remove("dragging");
    window.removeEventListener("pointermove", handleWindowPointerMove, true);
    window.removeEventListener("pointerup", handleWindowPointerUp, true);
    window.removeEventListener("pointercancel", handleWindowPointerCancel, true);
    if (!isCancelled) {
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onCommit?.(nextValue);
    }
    options.onDragEnd?.();
  };

  const handleWindowPointerUp = (pointerEvent) => endMouseDrag(pointerEvent, false);
  const handleWindowPointerCancel = (pointerEvent) => endMouseDrag(pointerEvent, true);

  trackElement.addEventListener("pointerdown", (pointerEvent) => {
    if (disabled || pointerEvent.pointerType === "touch" || pointerEvent.button > 0) {
      return;
    }
    pointerEvent.stopPropagation();
    activePointerId = pointerEvent.pointerId;
    isMouseDragging = true;
    trackElement.classList.add("dragging");
    try {
      trackElement.setPointerCapture(pointerEvent.pointerId);
    } catch {
      // Ignore capture failures.
    }
    window.addEventListener("pointermove", handleWindowPointerMove, true);
    window.addEventListener("pointerup", handleWindowPointerUp, true);
    window.addEventListener("pointercancel", handleWindowPointerCancel, true);
    options.onDragStart?.();
    const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
    options.onInput?.(nextValue);
  });

  trackElement.addEventListener("click", (clickEvent) => clickEvent.stopPropagation());
  trackElement.addEventListener("keydown", (keyEvent) => {
    if (disabled) {
      return;
    }
    const current = Number(trackElement.getAttribute("data-value") ?? min);
    const keyStep = hasExplicitStep ? parsedStep : Math.max(1, Math.round((max - min) / 20));
    if (keyEvent.key === "ArrowRight" || keyEvent.key === "ArrowUp") {
      keyEvent.preventDefault();
      const next = applyVisual(snapSliderValue(current + keyStep));
      options.onInput?.(next);
      options.onCommit?.(next);
    } else if (keyEvent.key === "ArrowLeft" || keyEvent.key === "ArrowDown") {
      keyEvent.preventDefault();
      const next = applyVisual(snapSliderValue(current - keyStep));
      options.onInput?.(next);
      options.onCommit?.(next);
    }
  });
}

/**
 * Enables smooth mouse click-and-drag horizontal scrolling on desktop browsers for overflow strips
 * (such as hourly weather forecasts and pill bars), without interfering with native touch scrolling
 * or normal clicks on child items.
 *
 * Returns a cleanup function that detaches listeners.
 */
export function attachMouseDragScroll(scrollElement, { threshold = 5 } = {}) {
  if (!scrollElement || scrollElement.__mjMouseDragScrollAttached) {
    return () => {};
  }
  scrollElement.__mjMouseDragScrollAttached = true;

  let isMouseDown = false;
  let hasDragged = false;
  let suppressNextClick = false;
  let startX = 0;
  let startScrollLeft = 0;

  const stopDragging = () => {
    if (!isMouseDown) {
      return;
    }
    isMouseDown = false;
    scrollElement.classList.remove("is-dragging");
    if (hasDragged) {
      suppressNextClick = true;
      window.setTimeout(() => {
        suppressNextClick = false;
      }, 60);
    }
    hasDragged = false;
    window.removeEventListener("pointermove", onPointerMove, true);
    window.removeEventListener("pointerup", onPointerUp, true);
    window.removeEventListener("pointercancel", onPointerUp, true);
  };

  const onPointerMove = (pointerEvent) => {
    if (!isMouseDown) {
      return;
    }
    const deltaX = pointerEvent.clientX - startX;
    if (!hasDragged && Math.abs(deltaX) >= threshold) {
      hasDragged = true;
      scrollElement.classList.add("is-dragging");
    }
    if (hasDragged) {
      pointerEvent.preventDefault();
      scrollElement.scrollLeft = startScrollLeft - deltaX;
    }
  };

  const onPointerUp = () => {
    stopDragging();
  };

  const onPointerDown = (pointerEvent) => {
    if (pointerEvent.pointerType !== "mouse" || pointerEvent.button !== 0) {
      return;
    }
    if (scrollElement.scrollWidth <= scrollElement.clientWidth + 2) {
      return;
    }
    const target = pointerEvent.target;
    if (target?.closest?.("input, textarea, select, [role='slider']")) {
      return;
    }
    isMouseDown = true;
    hasDragged = false;
    startX = pointerEvent.clientX;
    startScrollLeft = scrollElement.scrollLeft;
    window.addEventListener("pointermove", onPointerMove, true);
    window.addEventListener("pointerup", onPointerUp, true);
    window.addEventListener("pointercancel", onPointerUp, true);
  };

  const onClickCapture = (clickEvent) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
    }
  };

  scrollElement.addEventListener("pointerdown", onPointerDown);
  scrollElement.addEventListener("click", onClickCapture, true);

  return () => {
    stopDragging();
    scrollElement.removeEventListener("pointerdown", onPointerDown);
    scrollElement.removeEventListener("click", onClickCapture, true);
    delete scrollElement.__mjMouseDragScrollAttached;
  };
}

let sharedCardHelpersPromise = null;

/**
 * Loads and caches Home Assistant's `window.loadCardHelpers()` once across all first-party cards.
 * Calling this at strategy startup pre-warms native card creation so views mount without a second paint.
 */
export function loadSharedCardHelpers() {
  if (sharedCardHelpersPromise) {
    return sharedCardHelpersPromise;
  }
  if (typeof window === "undefined" || typeof window.loadCardHelpers !== "function") {
    return Promise.resolve(null);
  }
  sharedCardHelpersPromise = Promise.resolve(window.loadCardHelpers()).catch(() => {
    sharedCardHelpersPromise = null;
    return null;
  });
  return sharedCardHelpersPromise;
}

/**
 * Applies a one-shot subtle opacity fade class on a card's first mount, automatically skipping
 * during back-navigation scroll restoration or when OS reduced-motion is enabled.
 */
export function triggerCardMountFade(
  hostElement,
  { className = "mj-card-enter", durationMs = 200 } = {}
) {
  if (!hostElement?.classList || hostElement.__mjHasMountedFade) {
    return false;
  }
  hostElement.__mjHasMountedFade = true;
  if (typeof window !== "undefined") {
    if (
      window.__mjHomeIsRestoringScroll ||
      Number(window.__mjHomeViewTransitionUntil || 0) > Date.now()
    ) {
      return false;
    }
    if (prefersReducedMotion()) {
      return false;
    }
  }
  hostElement.classList.add(className);
  window.setTimeout(() => {
    hostElement.classList?.remove?.(className);
  }, durationMs);
  return true;
}

/**
 * Binds clean opacity fade-in behavior to `<img class="mj-fade-img">` elements inside a root.
 * Cached images (`img.complete && img.naturalWidth > 0`) reveal immediately with zero flicker.
 */
export function bindFadeImages(rootElement, selector = "img.mj-fade-img") {
  if (!rootElement || typeof rootElement.querySelectorAll !== "function") {
    return;
  }
  rootElement.querySelectorAll(selector).forEach((imgEl) => {
    if (imgEl.classList.contains("is-loaded")) {
      return;
    }
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      imgEl.classList.add("is-loaded");
      return;
    }
    if (imgEl.__mjFadeBound) {
      return;
    }
    imgEl.__mjFadeBound = true;
    const markLoaded = () => {
      imgEl.classList.add("is-loaded");
    };
    imgEl.addEventListener("load", markLoaded, { once: true });
    imgEl.addEventListener("error", markLoaded, { once: true });
  });
}

export function renderWithPersistentStyle(shadowRoot, rootId, styleMarkup, bodyMarkup) {
  if (!shadowRoot) {
    return;
  }
  let rootEl = shadowRoot.getElementById(rootId);
  if (!rootEl) {
    shadowRoot.innerHTML = `${styleMarkup}<div id="${rootId}"></div>`;
    rootEl = shadowRoot.getElementById(rootId);
  }
  if (rootEl) {
    rootEl.innerHTML = bodyMarkup;
  } else {
    shadowRoot.innerHTML = `${styleMarkup}${bodyMarkup}`;
  }
}

const TAB_INDICATOR_OBSERVERS = new WeakMap();

/**
 * Positions and smoothly slides a `.mj-tab-indicator` pill inside a segmented tab track.
 * Safe across initial mounts, hidden containers, rebuilt DOM tracks (`fromRect`), and resizes.
 */
export function syncSegmentedTabIndicator(
  trackElement,
  activeTabElement,
  { animate = true, fromRect = null } = {}
) {
  if (!trackElement || !activeTabElement) {
    return false;
  }
  let indicatorEl = trackElement.querySelector(":scope > .mj-tab-indicator");
  if (!indicatorEl) {
    indicatorEl = document.createElement("span");
    indicatorEl.className = "mj-tab-indicator";
    indicatorEl.setAttribute("aria-hidden", "true");
    trackElement.insertBefore(indicatorEl, trackElement.firstChild);
  }
  trackElement.__mjActiveTab = activeTabElement;

  if (typeof ResizeObserver === "function" && !TAB_INDICATOR_OBSERVERS.has(trackElement)) {
    const observer = new ResizeObserver(() => {
      if (!trackElement.isConnected) {
        observer.disconnect();
        TAB_INDICATOR_OBSERVERS.delete(trackElement);
        return;
      }
      const currentActive =
        (trackElement.__mjActiveTab &&
          trackElement.contains(trackElement.__mjActiveTab) &&
          trackElement.__mjActiveTab.classList?.contains("active") &&
          trackElement.__mjActiveTab) ||
        trackElement.querySelector(":scope > .active, .active");
      if (!currentActive || !(currentActive.offsetWidth > 0)) {
        return;
      }
      const liveIndicator = trackElement.querySelector(":scope > .mj-tab-indicator");
      if (liveIndicator?.__mjTabAnim) {
        return;
      }
      const lastRect = liveIndicator?.__mjLastRect;
      const nextLeft = currentActive.offsetLeft;
      const nextWidth = currentActive.offsetWidth;
      const isReady = liveIndicator?.classList?.contains("is-ready");
      if (
        !isReady ||
        !lastRect ||
        Math.abs(lastRect.left - nextLeft) > 0.5 ||
        Math.abs(lastRect.width - nextWidth) > 0.5
      ) {
        syncSegmentedTabIndicator(trackElement, currentActive, { animate: false });
      }
    });
    observer.observe(trackElement);
    TAB_INDICATOR_OBSERVERS.set(trackElement, observer);
  }

  const leftPx = activeTabElement.offsetLeft;
  const widthPx = activeTabElement.offsetWidth;
  if (!(widthPx > 0)) {
    trackElement.classList.remove("has-indicator");
    indicatorEl.classList.remove("is-ready");
    indicatorEl.__mjLastRect = null;
    return false;
  }

  if (indicatorEl.__mjTabAnim) {
    try {
      indicatorEl.__mjTabAnim.cancel();
    } catch {
      // Ignore already-finished animation cancel errors.
    }
    indicatorEl.__mjTabAnim = null;
  }

  trackElement.classList.add("has-indicator");
  if (
    animate &&
    !prefersReducedMotion() &&
    fromRect &&
    Number.isFinite(fromRect.left) &&
    Number.isFinite(fromRect.width) &&
    fromRect.width > 0 &&
    (Math.abs(fromRect.left - leftPx) > 0.5 || Math.abs(fromRect.width - widthPx) > 0.5)
  ) {
    indicatorEl.classList.add("no-anim", "is-ready");
    indicatorEl.style.width = `${widthPx}px`;
    indicatorEl.style.transform = `translateX(${leftPx}px)`;
    indicatorEl.__mjLastRect = { left: leftPx, width: widthPx };
    if (typeof indicatorEl.animate === "function") {
      const anim = indicatorEl.animate(
        [
          { width: `${fromRect.width}px`, transform: `translateX(${fromRect.left}px)` },
          { width: `${widthPx}px`, transform: `translateX(${leftPx}px)` },
        ],
        {
          duration: 220,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        }
      );
      indicatorEl.__mjTabAnim = anim;
      const clearAnimRef = () => {
        if (indicatorEl.__mjTabAnim === anim) {
          indicatorEl.__mjTabAnim = null;
        }
      };
      anim.onfinish = clearAnimRef;
      anim.oncancel = clearAnimRef;
      void indicatorEl.offsetWidth;
      indicatorEl.classList.remove("no-anim");
    } else {
      indicatorEl.style.width = `${fromRect.width}px`;
      indicatorEl.style.transform = `translateX(${fromRect.left}px)`;
      void indicatorEl.offsetWidth;
      indicatorEl.classList.remove("no-anim");
      indicatorEl.style.width = `${widthPx}px`;
      indicatorEl.style.transform = `translateX(${leftPx}px)`;
    }
    return true;
  }
  const wasReady = indicatorEl.classList.contains("is-ready");
  const shouldSnap = !animate || !wasReady || prefersReducedMotion();
  if (shouldSnap) {
    indicatorEl.classList.add("no-anim");
  } else {
    indicatorEl.classList.remove("no-anim");
  }
  indicatorEl.style.width = `${widthPx}px`;
  indicatorEl.style.transform = `translateX(${leftPx}px)`;
  indicatorEl.__mjLastRect = { left: leftPx, width: widthPx };
  indicatorEl.classList.add("is-ready");
  if (shouldSnap) {
    void indicatorEl.offsetWidth;
    indicatorEl.classList.remove("no-anim");
  }
  return true;
}

/**
 * Shared segmented tab controller that wires click selection, ARIA state, and sliding
 * `.mj-tab-indicator` animation automatically across dialogs, cards, and toolbars.
 *
 * @param {HTMLElement|null} trackElement - Container element holding tab buttons.
 * @param {Object} [options={}] - Controller configuration.
 * @returns {{ selectTab: (tabId: string, opts?: { animate?: boolean }) => void, sync: (animate?: boolean) => void }}
 */
export function attachSegmentedTabsController(
  trackElement,
  {
    buttonSelector = "[role='tab']",
    activeClass = "active",
    getTabId = (btn) => btn?.getAttribute("data-tab-id") || "",
    onSelect = null,
    initialAnimate = false,
  } = {}
) {
  const getButtons = () =>
    trackElement ? Array.from(trackElement.querySelectorAll(buttonSelector)) : [];

  const sync = (animate = false) => {
    if (!trackElement) {
      return;
    }
    const buttons = getButtons();
    const activeBtn = buttons.find((btn) => btn.classList.contains(activeClass)) || buttons[0];
    if (!activeBtn) {
      return;
    }
    const didSync = syncSegmentedTabIndicator(trackElement, activeBtn, { animate });
    if (!didSync && typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        if (trackElement.isConnected) {
          const liveActive =
            getButtons().find((btn) => btn.classList.contains(activeClass)) || activeBtn;
          syncSegmentedTabIndicator(trackElement, liveActive, { animate: false });
        }
      });
    }
  };

  const selectTab = (tabId, { animate = true } = {}) => {
    if (!trackElement) {
      return;
    }
    const buttons = getButtons();
    let matchedBtn = null;
    for (const btn of buttons) {
      const isSelected = getTabId(btn) === String(tabId);
      btn.classList.toggle(activeClass, isSelected);
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
      if (isSelected) {
        matchedBtn = btn;
      }
    }
    if (matchedBtn) {
      syncSegmentedTabIndicator(trackElement, matchedBtn, { animate });
    }
  };

  for (const btn of getButtons()) {
    btn.addEventListener("click", () => {
      const tabId = getTabId(btn);
      if (!tabId || btn.classList.contains(activeClass)) {
        return;
      }
      selectTab(tabId, { animate: true });
      if (typeof onSelect === "function") {
        onSelect(tabId, btn);
      }
    });
  }

  sync(initialAnimate);
  return { selectTab, sync };
}

let isPointerFocusTrackerInstalled = false;
let lastInteractionWasPointer = false;

/**
 * Tracks whether the most recent user interaction came from a pointer (mouse/touch)
 * versus keyboard navigation so pointer-triggered popups and menus can clear sticky
 * desktop focus rings without affecting keyboard `:focus-visible` accessibility.
 */
export function installPointerFocusTracker() {
  if (
    isPointerFocusTrackerInstalled ||
    typeof window === "undefined" ||
    typeof window.addEventListener !== "function"
  ) {
    return;
  }
  isPointerFocusTrackerInstalled = true;
  window.addEventListener(
    "pointerdown",
    () => {
      lastInteractionWasPointer = true;
    },
    { passive: true, capture: true }
  );
  window.addEventListener(
    "keydown",
    (keyEvent) => {
      if (
        keyEvent.key === "Tab" ||
        keyEvent.key === "Enter" ||
        keyEvent.key === " " ||
        keyEvent.key.startsWith("Arrow")
      ) {
        lastInteractionWasPointer = false;
      }
    },
    { passive: true, capture: true }
  );
}

/**
 * Blurs the deepest active element across open Shadow DOM trees when the most recent
 * user interaction was pointer-based (mouse/touch), preventing sticky or clipped desktop
 * focus outlines after clicking triggers that open dialogs or navigate.
 */
export function blurDeepActiveElementIfPointer() {
  installPointerFocusTracker();
  if (!lastInteractionWasPointer || typeof document === "undefined") {
    return false;
  }
  try {
    let activeEl = document.activeElement;
    let depth = 0;
    while (activeEl && activeEl.shadowRoot && activeEl.shadowRoot.activeElement && depth < 12) {
      activeEl = activeEl.shadowRoot.activeElement;
      depth += 1;
    }
    if (
      activeEl &&
      activeEl !== document.body &&
      activeEl !== document.documentElement &&
      typeof activeEl.blur === "function"
    ) {
      activeEl.blur();
      return true;
    }
  } catch {
    // Ignore cross-root focus access errors.
  }
  return false;
}

/**
 * Creates a reusable one-shot timer scheduler keyed to an epoch target timestamp.
 * Consolidates unavailable-cooldown and pause-expiry wakeups across live cards.
 *
 * @param {() => void} onFire - Callback invoked when the target timestamp is reached.
 * @returns {{ schedule: (targetMs: number, graceMs?: number) => void, clear: () => void }}
 */
export function createOneShotExpiryScheduler(onFire) {
  let timerId = null;
  let targetAtMs = 0;

  const clear = () => {
    if (timerId !== null) {
      globalThis.clearTimeout(timerId);
      timerId = null;
    }
    targetAtMs = 0;
  };

  const schedule = (nextTargetMs, graceMs = 150) => {
    if (!nextTargetMs || nextTargetMs <= 0) {
      clear();
      return;
    }
    if (timerId !== null && targetAtMs === nextTargetMs) {
      return;
    }
    clear();
    targetAtMs = nextTargetMs;
    const delayMs = Math.min(2147483000, Math.max(250, nextTargetMs - Date.now() + graceMs));
    timerId = globalThis.setTimeout(() => {
      timerId = null;
      targetAtMs = 0;
      onFire?.();
    }, delayMs);
  };

  return { schedule, clear };
}

installPointerFocusTracker();

/**
 * Detects the best available native Home Assistant dialog custom element tag.
 */
export function detectNativeDialogTag({ allowLegacyDialog = true } = {}) {
  if (typeof customElements === "undefined") {
    return null;
  }
  if (customElements.get("ha-adaptive-dialog")) {
    return "ha-adaptive-dialog";
  }
  if (allowLegacyDialog && customElements.get("ha-dialog")) {
    return "ha-dialog";
  }
  return null;
}

/**
 * Dispatches Home Assistant's native toast notification event from a host element.
 */
export function showHassToast(hostElement, message, duration = 3800) {
  if (!hostElement || !message) {
    return;
  }
  hostElement.dispatchEvent(
    new CustomEvent("hass-notification", {
      detail: { message, duration },
      bubbles: true,
      composed: true,
    })
  );
}

/**
 * Returns true when an ISO timestamp string is within the last `windowMinutes`.
 */
export function isTimestampWithinMinutes(rawState, windowMinutes) {
  if (!rawState || rawState === "unknown" || rawState === "unavailable") {
    return false;
  }
  const parsedMs = new Date(rawState).getTime();
  if (Number.isNaN(parsedMs)) {
    return false;
  }
  const ageMs = Date.now() - parsedMs;
  return ageMs >= 0 && ageMs < windowMinutes * 60 * 1000;
}

/**
 * Converts Kelvin color temperature (1500K - 8000K) to a perceptual RGB tuple.
 */
export function kelvinToRgb(kelvinValue) {
  const temperature = Math.max(1500, Math.min(8000, Number(kelvinValue) || 2700)) / 100;
  let red;
  let green;
  let blue;
  if (temperature <= 66) {
    red = 255;
    green = 99.4708025861 * Math.log(temperature) - 161.1195681661;
    blue = temperature <= 19 ? 0 : 138.5177312231 * Math.log(temperature - 10) - 305.0447927307;
  } else {
    red = 329.698727446 * Math.pow(temperature - 60, -0.1332047592);
    green = 288.1221695283 * Math.pow(temperature - 60, -0.0755148492);
    blue = 255;
  }
  return [
    Math.round(Math.max(0, Math.min(255, red))),
    Math.round(Math.max(0, Math.min(255, green))),
    Math.round(Math.max(0, Math.min(255, blue))),
  ];
}

/**
 * Euclidean RGB color distance.
 */
export function colorDistance(rgbA, rgbB) {
  return Math.hypot(rgbA[0] - rgbB[0], rgbA[1] - rgbB[1], rgbA[2] - rgbB[2]);
}

const SHARED_FAILED_ARTWORK_URLS = new Map();
const SHARED_FAILED_ARTWORK_TTL_MS = 5 * 60 * 1000;

export function isArtworkUrlFailed(artworkUrl) {
  if (!artworkUrl) {
    return false;
  }
  const failedAt = SHARED_FAILED_ARTWORK_URLS.get(artworkUrl);
  if (!failedAt) {
    return false;
  }
  if (Date.now() - failedAt > SHARED_FAILED_ARTWORK_TTL_MS) {
    SHARED_FAILED_ARTWORK_URLS.delete(artworkUrl);
    return false;
  }
  return true;
}

export function markArtworkUrlFailed(artworkUrl) {
  if (!artworkUrl) {
    return;
  }
  if (SHARED_FAILED_ARTWORK_URLS.size > 120) {
    SHARED_FAILED_ARTWORK_URLS.clear();
  }
  SHARED_FAILED_ARTWORK_URLS.set(artworkUrl, Date.now());
}

/**
 * Normalizes strings for resilient media/title comparisons across punctuation and casing.
 */
export function normalizeComparableText(rawText) {
  return String(rawText ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/g, "");
}

const ROTATABLE_FAN_ICONS = new Set([
  "mdi:fan",
  "mdi:propeller",
  "mdi:pinwheel",
  "mdi:pinwheel-outline",
]);

/**
 * Returns true only for symmetric circular rotor icons where continuous 360-degree
 * spin animation looks visually natural (excludes boxy appliances like air purifiers,
 * dehumidifiers, and asymmetric fan badges with numbers or letters).
 *
 * @param {string} iconName - MDI icon identifier (e.g. "mdi:fan", "mdi:air-purifier").
 * @returns {boolean} True when the icon is safe to rotate continuously.
 */
export function isRotatableFanIcon(iconName) {
  return ROTATABLE_FAN_ICONS.has(String(iconName || "").trim().toLowerCase());
}

/**
 * Synchronizes a zero-reflow `.mj-morph-toolbar` between filter chips and inline search overlay.
 * Updates classes, tabindex, aria attributes, active filter badge, and optional scroll-safe focus
 * strictly in-place without rebuilding toolbar DOM or triggering layout shifts.
 */
export function syncMorphToolbarState(
  toolbarEl,
  { isOpen = false, query = "", activeFilterLabel = "", shouldFocus = false, toggleBtn = null } = {}
) {
  if (!toolbarEl) {
    return;
  }
  const open = Boolean(isOpen);
  const queryStr = String(query || "");
  const filterLabelStr = String(activeFilterLabel || "").trim();
  const hasFilter = Boolean(filterLabelStr);

  toolbarEl.classList.toggle("is-search-open", open);
  const searchLayer = toolbarEl.querySelector(".mj-morph-search");
  if (searchLayer) {
    searchLayer.setAttribute("aria-hidden", open ? "false" : "true");
  }
  if (toggleBtn) {
    toggleBtn.classList.toggle("active", open || Boolean(queryStr));
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  const tabIndex = open ? 0 : -1;
  const backBtn = toolbarEl.querySelector("[data-morph-search-back]");
  const inputEl = toolbarEl.querySelector(".mj-morph-search-input");
  const filterPillEl = toolbarEl.querySelector("[data-morph-clear-filter]");
  const filterLabelEl = toolbarEl.querySelector("[data-morph-filter-label]");
  const clearBtn = toolbarEl.querySelector("[data-morph-search-clear]");

  if (backBtn) {
    backBtn.tabIndex = tabIndex;
  }
  if (filterPillEl) {
    filterPillEl.hidden = !hasFilter;
    filterPillEl.tabIndex = open && hasFilter ? 0 : -1;
  }
  if (filterLabelEl && filterLabelEl.textContent !== filterLabelStr) {
    filterLabelEl.textContent = filterLabelStr;
  }
  if (clearBtn) {
    clearBtn.hidden = !queryStr;
    clearBtn.tabIndex = open && Boolean(queryStr) ? 0 : -1;
  }
  if (inputEl) {
    inputEl.tabIndex = tabIndex;
    if (inputEl.value !== queryStr) {
      inputEl.value = queryStr;
    }
    if (shouldFocus && open) {
      inputEl.focus({ preventScroll: true });
    }
  }
}

/**
 * Invokes `hass.callService(...)` safely without emitting unhandled promise rejections
 * when a device is offline, unavailable, or temporarily rejects a command.
 *
 * @param {Object|null|undefined} hass - Home Assistant instance.
 * @param {string} domain - Service domain (e.g. `"light"`, `"media_player"`).
 * @param {string} service - Service name (e.g. `"turn_on"`, `"volume_set"`).
 * @param {Object} [serviceData={}] - Service data payload.
 * @param {Object} [target] - Optional service target object.
 * @returns {Promise<boolean>} Resolves to true on success, false on handled failure.
 */
export function safeCallService(hass, domain, service, serviceData = {}, target = undefined) {
  if (!hass || typeof hass.callService !== "function" || !domain || !service) {
    return Promise.resolve(false);
  }
  try {
    const result =
      target !== undefined
        ? hass.callService(domain, service, serviceData, target)
        : hass.callService(domain, service, serviceData);
    return Promise.resolve(result)
      .then(() => true)
      .catch(() => false);
  } catch {
    return Promise.resolve(false);
  }
}

/**
 * Returns true when the user or OS has enabled `prefers-reduced-motion: reduce`.
 */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Returns the live Home Assistant `hass` object from `<home-assistant>` when mounted,
 * falling back cleanly to `fallbackHass`.
 */
export function getLiveHass(fallbackHass = null) {
  if (typeof document !== "undefined") {
    const live = document.querySelector("home-assistant")?.hass;
    if (live) {
      return live;
    }
  }
  return fallbackHass || null;
}

/**
 * Smoothly expands or collapses a wrapper element's height using Web Animations API
 * with an optional inner fade/slide choreography and clean cancellation of overlapping animations.
 *
 * @param {HTMLElement|null} wrapEl - Outer overflow-clipped wrapper whose height animates.
 * @param {HTMLElement|null} innerEl - Optional inner element for subtle opacity/translate reveal.
 * @param {boolean} shouldExpand - True to expand to scrollHeight, false to collapse to 0px.
 * @param {Object} [options={}] - Optional animation state map, duration, and completion callback.
 */
export function animateHeightReveal(
  wrapEl,
  innerEl,
  shouldExpand,
  { activeMap = null, animKey = "", wasCollapsed = false, durationMs = null, onFinished = null } = {}
) {
  if (!wrapEl) {
    onFinished?.();
    return;
  }
  const hadRunningAnim = Boolean(activeMap && animKey && activeMap.has(animKey));
  const currentRectHeight =
    wasCollapsed && !hadRunningAnim ? 0 : wrapEl.getBoundingClientRect().height;
  if (hadRunningAnim) {
    const prevList = activeMap.get(animKey);
    activeMap.delete(animKey);
    for (const anim of prevList) {
      try {
        anim.cancel();
      } catch {
        // Ignore cancelled animation cleanup errors.
      }
    }
  }
  if (prefersReducedMotion() || typeof wrapEl.animate !== "function") {
    wrapEl.style.height = "";
    wrapEl.style.overflow = "";
    onFinished?.();
    return;
  }

  wrapEl.style.height = "auto";
  const measuredFullHeight = wrapEl.scrollHeight;
  if (shouldExpand && measuredFullHeight <= 0) {
    wrapEl.style.height = "";
    wrapEl.style.overflow = "";
    onFinished?.();
    return;
  }
  const startHeight = shouldExpand ? currentRectHeight : currentRectHeight || measuredFullHeight;
  const endHeight = shouldExpand ? measuredFullHeight : 0;
  const resolvedDuration = durationMs ?? (shouldExpand ? 240 : 185);

  wrapEl.style.overflow = "hidden";
  wrapEl.style.height = `${startHeight}px`;
  void wrapEl.offsetHeight;

  const heightAnim = wrapEl.animate(
    [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
    {
      duration: resolvedDuration,
      easing: "cubic-bezier(0.2, 0, 0, 1)",
    }
  );
  const running = [heightAnim];
  if (innerEl && typeof innerEl.animate === "function") {
    const innerAnim = innerEl.animate(
      shouldExpand
        ? [
            { opacity: 0, transform: "translateY(-4px)" },
            { opacity: 1, transform: "translateY(0)" },
          ]
        : [
            { opacity: 1, transform: "translateY(0)" },
            { opacity: 0, transform: "translateY(-3px)" },
          ],
      {
        duration: Math.max(120, resolvedDuration - 40),
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      }
    );
    running.push(innerAnim);
  }
  if (activeMap && animKey) {
    activeMap.set(animKey, running);
  }
  const done = () => {
    if (activeMap && animKey) {
      if (activeMap.get(animKey) !== running) {
        return;
      }
      activeMap.delete(animKey);
    }
    wrapEl.style.height = "";
    wrapEl.style.overflow = "";
    onFinished?.();
  };
  heightAnim.addEventListener("finish", done, { once: true });
  heightAnim.addEventListener("cancel", done, { once: true });
}
