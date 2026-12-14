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
  "--paper-font-body1_-_font-family",
];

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

/**
 * Navigates to a Home Assistant route or `#hash` popup using Home Assistant's native
 * `location-changed` CustomEvent contract (`detail: { replace }`) while preserving
 * scroll-memory state and keeping the browser history stack free of duplicate popup entries.
 */
export function navigateToDashboardPath(
  navigationPath,
  { replace = null, saveScroll = true } = {}
) {
  const targetUrl = resolveDashboardRouteUrl(navigationPath);
  if (!targetUrl) {
    return false;
  }
  if (saveScroll && typeof window.__mjHomeSaveScroll === "function") {
    window.__mjHomeSaveScroll();
  }
  if (targetUrl.startsWith("#")) {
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
          window.location.hash &&
            window.history.state?.__mjPopupHash === window.location.hash
        );

  if (shouldReplace) {
    window.history.replaceState(null, "", targetUrl);
  } else {
    window.history.pushState(null, "", targetUrl);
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
  items = [],
  selectedValue = "",
  variant = "default",
  ariaLabel = "Select option",
  onSelect,
  onClose,
}) {
  if (!triggerElement || !Array.isArray(items) || items.length === 0) {
    return () => {};
  }

  triggerElement.classList.add("is-open");
  triggerElement.setAttribute("aria-expanded", "true");

  const portalElement = document.createElement("div");
  const supportsPopoverApi = typeof portalElement.showPopover === "function";
  if (supportsPopoverApi) {
    portalElement.setAttribute("popover", "manual");
    portalElement.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:none;background:transparent;overflow:visible;pointer-events:auto;";
  } else {
    portalElement.style.cssText =
      "position:fixed;inset:0;z-index:10000;margin:0;padding:0;pointer-events:auto;";
  }

  try {
    const hostComputed = hostElement ? window.getComputedStyle(hostElement) : null;
    const haRoot = document.querySelector("home-assistant");
    const haComputed = haRoot ? window.getComputedStyle(haRoot) : null;
    const rootComputed = document.documentElement
      ? window.getComputedStyle(document.documentElement)
      : null;
    for (const cssVar of THEME_CSS_VARS) {
      const resolvedValue =
        hostComputed?.getPropertyValue(cssVar)?.trim() ||
        haComputed?.getPropertyValue(cssVar)?.trim() ||
        rootComputed?.getPropertyValue(cssVar)?.trim() ||
        "";
      if (resolvedValue) {
        portalElement.style.setProperty(cssVar, resolvedValue);
      }
    }
  } catch {
    // Ignore computed style errors.
  }

  const isNativeMenu = variant === "native-menu";
  const triggerRect = triggerElement.getBoundingClientRect();
  const menuWidth = isNativeMenu
    ? Math.max(180, Math.min(240, Math.round(window.innerWidth - 24)))
    : Math.max(200, Math.min(280, Math.round(triggerRect.width + 56)));
  const estimatedHeight = Math.min(300, items.length * (isNativeMenu ? 44 : 42) + 16);
  const spaceBelow = window.innerHeight - triggerRect.bottom - 16;
  const spaceAbove = triggerRect.top - 16;
  const shouldOpenUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
  const clampedRight = Math.max(
    12,
    Math.min(window.innerWidth - 192, Math.round(window.innerWidth - triggerRect.right))
  );
  const clampedLeft = Math.max(
    12,
    Math.min(window.innerWidth - menuWidth - 12, Math.round(triggerRect.right - menuWidth))
  );
  const positionCss = isNativeMenu
    ? shouldOpenUpward
      ? `right:${clampedRight}px;bottom:${Math.max(12, Math.round(window.innerHeight - triggerRect.top + 4))}px;min-width:184px;max-width:248px;`
      : `right:${clampedRight}px;top:${Math.max(12, Math.round(triggerRect.bottom + 4))}px;min-width:184px;max-width:248px;`
    : shouldOpenUpward
      ? `left:${clampedLeft}px;bottom:${Math.max(12, Math.round(window.innerHeight - triggerRect.top + 6))}px;width:${menuWidth}px;`
      : `left:${clampedLeft}px;top:${Math.max(12, Math.round(triggerRect.bottom + 6))}px;width:${menuWidth}px;`;

  const shadow = portalElement.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
      }
      .menu-backdrop {
        position: fixed;
        inset: 0;
        background: transparent;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
      }
      .dropdown-menu {
        position: fixed;
        box-sizing: border-box;
        max-height: 300px;
        overflow-y: auto;
        padding: ${isNativeMenu ? "6px 0" : "6px"};
        border-radius: ${isNativeMenu ? "12px" : "16px"};
        background: ${
          isNativeMenu
            ? "var(--card-background-color, var(--ha-card-background))"
            : "color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 96%, transparent)"
        };
        ${isNativeMenu ? "" : "-webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px);"}
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
        box-shadow: ${
          isNativeMenu
            ? "0 6px 20px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.16)"
            : "0 10px 30px rgba(0, 0, 0, 0.28)"
        };
        display: flex;
        flex-direction: column;
        gap: ${isNativeMenu ? "0" : "3px"};
        transform-origin: ${shouldOpenUpward ? "bottom right" : "top right"};
        animation: mjDropdownMenuIn 150ms cubic-bezier(0.2, 0.9, 0.3, 1);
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
      .dropdown-option {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--primary-text-color);
        font-family: inherit;
        font-size: ${isNativeMenu ? "14px" : "13px"};
        font-weight: ${isNativeMenu ? "400" : "500"};
        line-height: 1.25;
        text-align: left;
        width: 100%;
        min-height: ${isNativeMenu ? "44px" : "38px"};
        padding: ${isNativeMenu ? "0 16px" : "8px 10px"};
        border-radius: ${isNativeMenu ? "0" : "10px"};
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${isNativeMenu ? "14px" : "10px"};
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background-color 120ms ease;
      }
      .dropdown-option:hover,
      .dropdown-option:focus-visible {
        background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        outline: none;
      }
      .dropdown-option.is-selected {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
        color: var(--primary-color, #03a9f4);
        font-weight: 600;
      }
      .dropdown-option-main {
        display: flex;
        align-items: center;
        gap: ${isNativeMenu ? "14px" : "8px"};
        min-width: 0;
        flex: 1;
      }
      .dropdown-option-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dropdown-option ha-icon {
        --mdc-icon-size: ${isNativeMenu ? "20px" : "18px"};
        color: ${isNativeMenu ? "var(--secondary-text-color)" : "inherit"};
        flex-shrink: 0;
      }
    </style>
    <div class="menu-backdrop" id="menu-backdrop" aria-hidden="true"></div>
    <div class="dropdown-menu" id="dropdown-menu" role="listbox" style="${positionCss}" aria-label="${escapeHtml(ariaLabel)}">
      ${items
        .map((item, itemIndex) => {
          const isSelected = item.value === selectedValue;
          const iconHtml = item.icon ? `<ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>` : "";
          return `
            <button
              type="button"
              role="option"
              aria-selected="${isSelected ? "true" : "false"}"
              class="dropdown-option ${isSelected ? "is-selected" : ""}"
              data-option-index="${itemIndex}"
            >
              <span class="dropdown-option-main">
                ${iconHtml}
                <span class="dropdown-option-label">${escapeHtml(item.label)}</span>
              </span>
              ${isSelected ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}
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
  const armTrailingClickSuppressor = (originPointerEvent) => {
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
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
      if (typeof clickEvent.stopImmediatePropagation === "function") {
        clickEvent.stopImmediatePropagation();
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

  const closeMenu = ({ suppressTrailingClick = false, originPointerEvent = null } = {}) => {
    if (isClosed) {
      return;
    }
    isClosed = true;
    window.removeEventListener("keydown", handleKeyDown, true);
    window.removeEventListener("resize", closeMenu);
    window.removeEventListener("location-changed", closeMenu);
    window.removeEventListener("hashchange", closeMenu);
    window.removeEventListener("scroll", handleWindowScroll, true);
    window.removeEventListener("touchmove", handleOutsideGesture, true);
    window.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    if (suppressTrailingClick) {
      armTrailingClickSuppressor(originPointerEvent);
    }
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
    triggerElement.classList.remove("is-open");
    triggerElement.setAttribute("aria-expanded", "false");
    if (typeof onClose === "function") {
      onClose();
    }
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
    if ((menuEl && path.includes(menuEl)) || path.includes(triggerElement)) {
      return;
    }
    closeMenu({ suppressTrailingClick: true, originPointerEvent: pointerEvent });
  };

  const backdropEl = shadow.getElementById("menu-backdrop");
  backdropEl?.addEventListener("pointerdown", (pointerEvent) => {
    closeMenu({ suppressTrailingClick: true, originPointerEvent: pointerEvent });
  });
  backdropEl?.addEventListener("click", (clickEvent) => {
    clickEvent.stopPropagation();
    closeMenu();
  });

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
  window.addEventListener("resize", closeMenu);
  window.addEventListener("location-changed", closeMenu);
  window.addEventListener("hashchange", closeMenu);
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

/**
 * Installs a direction-aware horizontal gesture shield on the slotted content container
 * of an `<ha-adaptive-dialog>` / `<ha-bottom-sheet>` popup. Vertical swipes continue to
 * bubble normally (preserving swipe-down-to-close), while horizontal drags (such as native
 * brightness sliders or horizontal carousels inside child cards) are blocked from sliding
 * the bottom sheet.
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
    if (!firstTouch) {
      isTrackingTouch = false;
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
    if (pointerEvent.pointerType === "mouse") {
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
 * Binds touch axis-locked (vertical scroll safe), mouse, and keyboard interaction
 * onto a native-matched `.mj-slider-track` volume or seek bar.
 */
export function bindAxisLockedSlider(trackElement, options = {}) {
  if (!trackElement) {
    return;
  }
  const min = Number(options.min ?? 0);
  const max = Number(options.max ?? 100);
  const disabled = Boolean(options.disabled);
  const isSeekSlider = Boolean(
    options.isSeekSlider ?? trackElement.classList.contains("mj-seek-slider")
  );
  let interactionMode = "idle";
  let activePointerId = null;
  let startX = 0;
  let startY = 0;

  const valueFromClientX = (clientX) => {
    const rect = trackElement.getBoundingClientRect();
    if (rect.width <= 0) {
      return min;
    }
    const ratio = isSeekSlider
      ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      : Math.max(0, Math.min(1, (clientX - (rect.left + 9)) / Math.max(1, rect.width - 18)));
    return Math.round(min + ratio * (max - min));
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

  guardHorizontalTouchGesture(trackElement, {
    isHorizontallyActive: () => !disabled,
    guardPointerEvents: false,
  });

  trackElement.addEventListener("pointerdown", (pointerEvent) => {
    if (disabled || pointerEvent.button > 0) {
      return;
    }
    pointerEvent.stopPropagation();
    activePointerId = pointerEvent.pointerId;
    startX = pointerEvent.clientX;
    startY = pointerEvent.clientY;
    if (pointerEvent.pointerType === "mouse") {
      interactionMode = "dragging";
      trackElement.classList.add("dragging");
      try {
        trackElement.setPointerCapture(pointerEvent.pointerId);
      } catch {
        // Ignore capture failures.
      }
      options.onDragStart?.();
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
    } else {
      interactionMode = "pending";
    }
  });

  trackElement.addEventListener("pointermove", (pointerEvent) => {
    if (
      pointerEvent.pointerId !== activePointerId ||
      interactionMode === "idle" ||
      interactionMode === "cancelled"
    ) {
      return;
    }
    const deltaX = pointerEvent.clientX - startX;
    const deltaY = pointerEvent.clientY - startY;
    if (interactionMode === "pending") {
      if (Math.abs(deltaY) >= 8 && Math.abs(deltaY) > Math.abs(deltaX)) {
        interactionMode = "cancelled";
        return;
      }
      if (Math.abs(deltaX) >= 8 && Math.abs(deltaX) >= Math.abs(deltaY)) {
        interactionMode = "dragging";
        trackElement.classList.add("dragging");
        try {
          trackElement.setPointerCapture(pointerEvent.pointerId);
        } catch {
          // Ignore capture failures.
        }
        options.onDragStart?.();
      } else {
        return;
      }
    }
    if (interactionMode === "dragging") {
      pointerEvent.stopPropagation();
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
    }
  });

  const endInteraction = (pointerEvent, isCancelled) => {
    if (pointerEvent.pointerId !== activePointerId) {
      return;
    }
    const previousMode = interactionMode;
    interactionMode = "idle";
    activePointerId = null;
    trackElement.classList.remove("dragging");
    if (previousMode === "dragging") {
      if (!isCancelled) {
        const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
        options.onCommit?.(nextValue);
      }
      options.onDragEnd?.();
    } else if (previousMode === "pending" && !isCancelled) {
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
      options.onCommit?.(nextValue);
    }
  };

  trackElement.addEventListener("pointerup", (pointerEvent) => endInteraction(pointerEvent, false));
  trackElement.addEventListener("pointercancel", (pointerEvent) =>
    endInteraction(pointerEvent, true)
  );
  trackElement.addEventListener("lostpointercapture", (pointerEvent) => {
    if (interactionMode === "dragging" && pointerEvent.pointerId === activePointerId) {
      endInteraction(pointerEvent, true);
    }
  });
  trackElement.addEventListener("click", (clickEvent) => clickEvent.stopPropagation());
  trackElement.addEventListener("keydown", (keyEvent) => {
    if (disabled) {
      return;
    }
    const current = Number(trackElement.getAttribute("data-value") ?? min);
    const step = Math.max(1, Math.round((max - min) / 20));
    if (keyEvent.key === "ArrowRight" || keyEvent.key === "ArrowUp") {
      keyEvent.preventDefault();
      const next = applyVisual(current + step);
      options.onInput?.(next);
      options.onCommit?.(next);
    } else if (keyEvent.key === "ArrowLeft" || keyEvent.key === "ArrowDown") {
      keyEvent.preventDefault();
      const next = applyVisual(current - step);
      options.onInput?.(next);
      options.onCommit?.(next);
    }
  });
}
