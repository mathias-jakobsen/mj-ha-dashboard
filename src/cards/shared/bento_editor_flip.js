/**
 * Shared WAAPI FLIP transition, floating drag ghost, scroll ancestor, and DOM order helpers
 * for Bento grid and Header chips Edit Mode.
 */

import { prefersReducedMotion } from "./ui_helpers.js";

export function captureEditElementsRects(container, itemSelector) {
  const rects = new Map();
  const elements = new Map();
  if (!container || typeof container.querySelectorAll !== "function") {
    return { rects, elements, containerRect: null };
  }
  const containerRect =
    typeof container.getBoundingClientRect === "function"
      ? container.getBoundingClientRect()
      : null;
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    if (itemElement.classList?.contains?.("mj-edit-exit-ghost")) {
      return;
    }
    const key = itemElement.getAttribute("data-edit-key");
    if (key && typeof itemElement.getBoundingClientRect === "function") {
      const rect = itemElement.getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        rects.set(key, rect);
        elements.set(key, itemElement);
      }
    }
  });
  return { rects, elements, containerRect };
}

/**
 * Smoothly animates entering or exiting Edit Mode using GPU-composited WAAPI:
 * - Persistent elements matching `previousSnapshot` glide into their new slot via WAAPI FLIP.
 * - Newly revealed elements (e.g. standby previews on enter) fade and settle in smoothly.
 * - Removed elements (e.g. standby previews on exit) dissolve cleanly in-place as non-interactive
 *   ghost clones behind the gliding live items so closing Edit Mode never snaps abruptly.
 */
export function animateEditModeTransition(
  container,
  itemSelector,
  previousSnapshot,
  { isEnteringEdit = false, durationMs = 320 } = {}
) {
  if (!container || typeof container.querySelectorAll !== "function") {
    return;
  }
  if (prefersReducedMotion()) {
    return;
  }
  if (isEnteringEdit) {
    container.classList?.add?.("is-edit-entering");
    window.setTimeout(() => {
      container.classList?.remove?.("is-edit-entering");
    }, durationMs + 40);
  }

  const prevMap =
    previousSnapshot instanceof Map
      ? previousSnapshot
      : previousSnapshot?.rects instanceof Map
        ? previousSnapshot.rects
        : new Map();
  const prevElements =
    previousSnapshot?.elements instanceof Map ? previousSnapshot.elements : new Map();
  const hasPrev = prevMap.size > 0;
  if (!hasPrev) {
    return;
  }

  const nextKeys = new Set();
  const nextContainerRect =
    typeof container.getBoundingClientRect === "function"
      ? container.getBoundingClientRect()
      : null;

  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    if (itemElement.classList?.contains?.("mj-edit-exit-ghost")) {
      return;
    }
    const key = itemElement.getAttribute("data-edit-key");
    if (!key) {
      return;
    }
    nextKeys.add(key);
    const previousRect = prevMap.get(key);
    if (previousRect) {
      const nextRect =
        typeof itemElement.getBoundingClientRect === "function"
          ? itemElement.getBoundingClientRect()
          : null;
      if (!nextRect || (nextRect.width === 0 && nextRect.height === 0)) {
        return;
      }
      const deltaX = previousRect.left - nextRect.left;
      const deltaY = previousRect.top - nextRect.top;
      const distance = Math.hypot(deltaX, deltaY);
      const widthDelta = Math.abs(previousRect.width - nextRect.width);
      const heightDelta = Math.abs(previousRect.height - nextRect.height);
      const hasSizeChange =
        previousRect.width > 0 &&
        previousRect.height > 0 &&
        nextRect.width > 0 &&
        nextRect.height > 0 &&
        (widthDelta > 2 || heightDelta > 2);
      if (distance < 1 && !hasSizeChange) {
        return;
      }
      if (typeof itemElement.animate === "function") {
        if (distance > 900) {
          itemElement.animate([{ opacity: 0.5 }, { opacity: 1 }], {
            duration: 180,
            easing: "ease-out",
          });
        } else if (hasSizeChange) {
          const scaleX = Math.max(0.45, Math.min(2.2, previousRect.width / nextRect.width));
          const scaleY = Math.max(0.45, Math.min(2.2, previousRect.height / nextRect.height));
          itemElement.animate(
            [
              {
                transformOrigin: "top left",
                transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`,
              },
              {
                transformOrigin: "top left",
                transform: "translate3d(0, 0, 0) scale(1, 1)",
              },
            ],
            {
              duration: durationMs,
              easing: "cubic-bezier(0.2, 0.85, 0.25, 1)",
            }
          );
        } else {
          itemElement.animate(
            [
              { transform: `translate3d(${deltaX}px, ${deltaY}px, 0)` },
              { transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: durationMs,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            }
          );
        }
      }
    } else if (typeof itemElement.animate === "function") {
      itemElement.animate(
        [
          { opacity: 0, transform: "scale(0.95)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        {
          duration: 290,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        }
      );
    }
  });

  // Dissolve exiting elements (e.g. standby demo tiles on exit, or individual person chips <-> Persons group)
  // in-place behind gliding live elements so enter and exit transitions feel symmetrical.
  if (
    prevElements.size > 0 &&
    nextContainerRect &&
    typeof container.prepend === "function"
  ) {
    const viewportH = typeof window !== "undefined" ? window.innerHeight || 1200 : 1200;
    let ghostCount = 0;
    for (const [key, prevRect] of prevMap.entries()) {
      if (nextKeys.has(key) || ghostCount >= 8) {
        continue;
      }
      if (prevRect.bottom < -40 || prevRect.top > viewportH + 40) {
        continue;
      }
      const sourceEl = prevElements.get(key);
      if (!sourceEl || typeof sourceEl.cloneNode !== "function") {
        continue;
      }
      const ghostEl = sourceEl.cloneNode(true);
      ghostEl.removeAttribute?.("id");
      ghostEl.removeAttribute?.("data-edit-key");
      ghostEl.setAttribute?.("aria-hidden", "true");
      ghostEl.classList?.add?.("mj-edit-exit-ghost");
      ghostEl.style.position = "absolute";
      ghostEl.style.left = `${Math.round(prevRect.left - nextContainerRect.left)}px`;
      ghostEl.style.top = `${Math.round(prevRect.top - nextContainerRect.top)}px`;
      ghostEl.style.width = `${Math.round(prevRect.width)}px`;
      ghostEl.style.height = `${Math.round(prevRect.height)}px`;
      ghostEl.style.margin = "0";
      ghostEl.style.pointerEvents = "none";
      ghostEl.style.zIndex = "0";
      container.prepend(ghostEl);
      ghostCount += 1;

      const removeGhost = () => {
        if (ghostEl.parentNode) {
          ghostEl.parentNode.removeChild(ghostEl);
        }
      };
      if (typeof ghostEl.animate === "function") {
        const anim = ghostEl.animate(
          [
            { opacity: 0.78, transform: "scale(1)" },
            { opacity: 0, transform: "scale(0.94)" },
          ],
          {
            duration: 250,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            fill: "forwards",
          }
        );
        anim.onfinish = removeGhost;
        anim.oncancel = removeGhost;
        window.setTimeout(removeGhost, 300);
      } else {
        removeGhost();
      }
    }
  }
}

export function captureItemRects(container, itemSelector) {
  const rectMap = new Map();
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (key) {
      rectMap.set(key, itemElement.getBoundingClientRect());
    }
  });
  return rectMap;
}

export function playFlipTransition(container, itemSelector, previousRects, skipKey = "", durationMs = 220) {
  if (prefersReducedMotion() || previousRects.size === 0) {
    return;
  }
  const elementsToAnimate = [];
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (!key || key === skipKey) {
      return;
    }
    const previousRect = previousRects.get(key);
    if (!previousRect) {
      return;
    }
    const nextRect = itemElement.getBoundingClientRect();
    const deltaX = previousRect.left - nextRect.left;
    const deltaY = previousRect.top - nextRect.top;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < 1) {
      return;
    }
    // Avoid streaking a tile visually across the entire screen on rare large reflows.
    if (distance > 380) {
      itemElement.style.transition = "none";
      itemElement.style.opacity = "0.55";
      elementsToAnimate.push({ element: itemElement, isFadeOnly: true });
      return;
    }
    itemElement.style.transition = "none";
    itemElement.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
    elementsToAnimate.push({ element: itemElement, isFadeOnly: false });
  });

  if (elementsToAnimate.length === 0) {
    return;
  }

  // Force layout flush so inverted transforms commit before animating smoothly back to 0.
  void container.offsetHeight;
  for (const entry of elementsToAnimate) {
    const { element: itemElement, isFadeOnly } = entry;
    if (isFadeOnly) {
      itemElement.style.transition = "opacity 160ms ease";
      itemElement.style.opacity = "";
    } else {
      itemElement.style.transition = `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      itemElement.style.transform = "";
    }
    const cleanup = () => {
      itemElement.style.transition = "";
      itemElement.style.opacity = "";
      itemElement.removeEventListener("transitionend", cleanup);
    };
    itemElement.addEventListener("transitionend", cleanup, { once: true });
    window.setTimeout(cleanup, durationMs + 60);
  }
}

export function createFixedPositioner(shadowRoot, element) {
  element.style.transform = "translate3d(0, 0, 0)";
  shadowRoot.appendChild(element);
  const baseRect = element.getBoundingClientRect();
  return {
    offsetX: baseRect.left,
    offsetY: baseRect.top,
  };
}

export function createFloatingGhost(shadowRoot, sourceElement, sourceRect) {
  const ghostElement = sourceElement.cloneNode(true);
  ghostElement.classList.remove("is-dragging-source");
  ghostElement.classList.add("mj-drag-ghost");
  ghostElement.style.transition = "none";
  ghostElement.style.width = `${sourceRect.width}px`;
  ghostElement.style.height = `${sourceRect.height}px`;
  const { offsetX, offsetY } = createFixedPositioner(shadowRoot, ghostElement);

  const positionGhost = (viewportLeft, viewportTop, scale = 1.03) => {
    ghostElement.style.transform = `translate3d(${viewportLeft - offsetX}px, ${viewportTop - offsetY}px, 0) scale(${scale})`;
  };

  positionGhost(sourceRect.left, sourceRect.top, 1.03);
  return { ghostElement, positionGhost };
}

export function findScrollableAncestor(element) {
  let current = element;
  while (current) {
    if (current instanceof HTMLElement) {
      const style = window.getComputedStyle(current);
      const overflowY = style.overflowY;
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        current.scrollHeight > current.clientHeight + 4
      ) {
        return current;
      }
    }
    if (current.parentNode) {
      current = current.parentNode;
    } else if (current.host) {
      current = current.host;
    } else {
      break;
    }
  }
  return document.scrollingElement || document.documentElement;
}

export function reorderDomElement(container, itemSelector, draggedKey, targetKey) {
  const items = Array.from(container.querySelectorAll(itemSelector));
  const draggedElement = items.find((node) => node.getAttribute("data-edit-key") === draggedKey);
  const targetElement = items.find((node) => node.getAttribute("data-edit-key") === targetKey);
  if (!draggedElement || !targetElement || draggedElement === targetElement) {
    return false;
  }
  const draggedIndex = items.indexOf(draggedElement);
  const targetIndex = items.indexOf(targetElement);
  if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
    return false;
  }
  if (draggedIndex < targetIndex) {
    targetElement.after(draggedElement);
  } else {
    targetElement.before(draggedElement);
  }
  return true;
}

export function collectCurrentVisibleOrder(container, itemSelector) {
  const keys = [];
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (key) {
      keys.push(key);
    }
  });
  return keys;
}
