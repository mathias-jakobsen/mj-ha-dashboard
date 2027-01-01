/**
 * Pure drag-and-drop ordering and spatial corner-resize geometry helpers
 * for Home ("Right now" + "Header chips") and More ("Explore") Edit Mode.
 */

import { normalizeBentoSize } from "./bento_packing.js";

/**
 * Moves `draggedKey` to the index currently occupied by `targetKey` inside `visibleKeys`,
 * preserving `hiddenKeys` afterward for stable storage ordering.
 *
 * @param {Array<string>} visibleKeys - Ordered keys of visible items.
 * @param {Array<string>} hiddenKeys - Ordered keys of hidden items.
 * @param {string} draggedKey - Key being dragged.
 * @param {string} targetKey - Target key whose slot is being occupied.
 * @returns {Array<string>} Updated complete key order array.
 */
export function computeReorderedKeys(visibleKeys, hiddenKeys, draggedKey, targetKey) {
  const safeVisible = Array.isArray(visibleKeys) ? [...visibleKeys] : [];
  const safeHidden = Array.isArray(hiddenKeys) ? [...hiddenKeys] : [];
  if (!draggedKey || !targetKey || draggedKey === targetKey) {
    return [...safeVisible, ...safeHidden];
  }
  const fromIndex = safeVisible.indexOf(draggedKey);
  const toIndex = safeVisible.indexOf(targetKey);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
    return [...safeVisible, ...safeHidden];
  }
  safeVisible.splice(fromIndex, 1);
  safeVisible.splice(toIndex, 0, draggedKey);
  return [...safeVisible, ...safeHidden];
}

/**
 * Merges a newly reordered subset of visible keys back into the full stored order while
 * preserving the relative slots of any unlisted (e.g. currently hidden standby) keys.
 *
 * @param {Array<string>} previousOrder - Existing full key order.
 * @param {Array<string>} nextVisibleOrder - Newly ordered visible keys.
 * @param {Array<string>} [hiddenKeys=[]] - Explicitly user-hidden keys appended at the end.
 * @returns {Array<string>} Merged complete order array without duplicates.
 */
export function mergeVisibleOrderPreservingUnlisted(
  previousOrder,
  nextVisibleOrder,
  hiddenKeys = []
) {
  const safePrev = Array.isArray(previousOrder) ? previousOrder : [];
  const safeVisible = Array.isArray(nextVisibleOrder) ? nextVisibleOrder : [];
  const safeHidden = Array.isArray(hiddenKeys) ? hiddenKeys : [];

  const visibleSet = new Set(safeVisible);
  const hiddenSet = new Set(safeHidden);
  const merged = [];
  const emitted = new Set();
  let visibleCursor = 0;

  for (const existingKey of safePrev) {
    if (!existingKey || emitted.has(existingKey) || hiddenSet.has(existingKey)) {
      continue;
    }
    if (visibleSet.has(existingKey)) {
      while (visibleCursor < safeVisible.length && emitted.has(safeVisible[visibleCursor])) {
        visibleCursor += 1;
      }
      if (visibleCursor < safeVisible.length) {
        const nextKey = safeVisible[visibleCursor];
        merged.push(nextKey);
        emitted.add(nextKey);
        visibleCursor += 1;
      }
    } else {
      merged.push(existingKey);
      emitted.add(existingKey);
    }
  }

  for (const remainingVisible of safeVisible) {
    if (remainingVisible && !emitted.has(remainingVisible)) {
      merged.push(remainingVisible);
      emitted.add(remainingVisible);
    }
  }

  for (const hiddenKey of safeHidden) {
    if (hiddenKey && !emitted.has(hiddenKey)) {
      merged.push(hiddenKey);
      emitted.add(hiddenKey);
    }
  }

  return merged;
}

/**
 * Resolves the snapped Bento size (`1x1`, `2x1`, `1x2`, `2x2`) from a bottom-right corner
 * resize pointer delta using a 42% cell-step threshold for crisp, jitter-free snapping.
 *
 * @param {Object} params - Resize calculation parameters.
 * @param {string} params.startSize - Starting rendered size token (`1x1`, `2x1`, `1x2`, `2x2`).
 * @param {number} params.deltaX - Horizontal pointer delta in px.
 * @param {number} params.deltaY - Vertical pointer delta in px.
 * @param {number} params.colWidth - Width of a single grid column in px.
 * @param {number} params.rowHeight - Height of a single grid row in px.
 * @param {number} [params.maxCols=2] - Maximum columns spanned by a single tile (always <= 2).
 * @returns {"1x1"|"2x1"|"1x2"|"2x2"} Snapped size token.
 */
export function computeSnappedBentoSize({
  startSize,
  deltaX,
  deltaY,
  colWidth,
  rowHeight,
  maxCols = 2,
}) {
  const normalizedStart = normalizeBentoSize(startSize);
  const startCols = normalizedStart === "2x1" || normalizedStart === "2x2" ? 2 : 1;
  const startRows = normalizedStart === "1x2" || normalizedStart === "2x2" ? 2 : 1;

  const safeColWidth = Math.max(48, Number(colWidth) || 140);
  const safeRowHeight = Math.max(36, Number(rowHeight) || 56);
  const horizontalThreshold = safeColWidth * 0.42;
  const verticalThreshold = safeRowHeight * 0.42;

  let nextCols = startCols;
  if (maxCols >= 2) {
    if (startCols === 1 && deltaX >= horizontalThreshold) {
      nextCols = 2;
    } else if (startCols === 2 && deltaX <= -horizontalThreshold) {
      nextCols = 1;
    }
  } else {
    nextCols = 1;
  }

  let nextRows = startRows;
  if (startRows === 1 && deltaY >= verticalThreshold) {
    nextRows = 2;
  } else if (startRows === 2 && deltaY <= -verticalThreshold) {
    nextRows = 1;
  }

  return `${nextCols}x${nextRows}`;
}

/**
 * Resolves the target item key under `(pointerX, pointerY)` across mixed-size 2D Bento grids
 * or wrapped horizontal chip strips. Uses an inner core hit-box for targets larger than the
 * dragged element to prevent accidental edge swaps, with nearest-center fallback.
 *
 * @param {Array<{ key: string, left: number, right: number, top: number, bottom: number }>} itemRects - Measured rects.
 * @param {string} draggedKey - Key currently being dragged.
 * @param {number} pointerX - Viewport pointer X coordinate.
 * @param {number} pointerY - Viewport pointer Y coordinate.
 * @returns {string|null} Target item key (or `null` if pointer is still over dragged item / out of range).
 */
export function resolveDropTargetKey(itemRects, draggedKey, pointerX, pointerY) {
  if (!Array.isArray(itemRects) || itemRects.length === 0) {
    return null;
  }

  const draggedRect = itemRects.find((rect) => rect.key === draggedKey);
  const draggedArea = draggedRect
    ? Math.max(1, (draggedRect.right - draggedRect.left) * (draggedRect.bottom - draggedRect.top))
    : 0;

  // 1. Direct hit test first (with gentle core inset when dragging a small tile onto a larger one).
  for (const rect of itemRects) {
    if (
      pointerX >= rect.left &&
      pointerX <= rect.right &&
      pointerY >= rect.top &&
      pointerY <= rect.bottom
    ) {
      if (rect.key === draggedKey) {
        return null;
      }
      const targetW = rect.right - rect.left;
      const targetH = rect.bottom - rect.top;
      const targetArea = Math.max(1, targetW * targetH);
      if (draggedArea > 0 && targetArea > draggedArea * 1.45) {
        const insetX = Math.min(18, targetW * 0.12);
        const insetY = Math.min(18, targetH * 0.12);
        if (
          pointerX < rect.left + insetX ||
          pointerX > rect.right - insetX ||
          pointerY < rect.top + insetY ||
          pointerY > rect.bottom - insetY
        ) {
          return null;
        }
      }
      return rect.key;
    }
  }

  // 2. Fallback to nearest tile/chip center within a reasonable proximity radius.
  let bestKey = null;
  let bestDistanceSq = Number.POSITIVE_INFINITY;
  for (const rect of itemRects) {
    const centerX = (rect.left + rect.right) / 2;
    const centerY = (rect.top + rect.bottom) / 2;
    const distanceSq = (pointerX - centerX) ** 2 + (pointerY - centerY) ** 2;
    if (distanceSq < bestDistanceSq) {
      bestDistanceSq = distanceSq;
      bestKey = rect.key;
    }
  }

  if (!bestKey || bestKey === draggedKey) {
    return null;
  }
  return bestKey;
}

/**
 * Resolves the destination index for a dragged row in a 1D vertical sortable list using
 * untransformed slot geometry (`offsetTop` / `offsetHeight`). Comparing the dragged item's
 * vertical center strictly against each neighbor's untransformed midpoint makes FLIP-driven
 * ping-pong oscillation mathematically impossible for both uniform and variable-height rows.
 *
 * @param {Array<{ top: number, bottom: number }>} slotBoxes - Untransformed layout slots in DOM order.
 * @param {number} draggedIndex - Current index of the dragged item in `slotBoxes`.
 * @param {number} draggedCenterY - Vertical center of the dragged item in the same coordinate space.
 * @returns {number} Target index (`draggedIndex` when no swap should occur).
 */
export function resolveVerticalListDropTargetIndex(slotBoxes, draggedIndex, draggedCenterY) {
  if (
    !Array.isArray(slotBoxes) ||
    slotBoxes.length < 2 ||
    draggedIndex < 0 ||
    draggedIndex >= slotBoxes.length ||
    !Number.isFinite(draggedCenterY)
  ) {
    return draggedIndex;
  }

  let targetIndex = draggedIndex;
  for (let index = draggedIndex + 1; index < slotBoxes.length; index += 1) {
    const slot = slotBoxes[index];
    const midpoint = (slot.top + slot.bottom) / 2;
    if (draggedCenterY > midpoint) {
      targetIndex = index;
    } else {
      break;
    }
  }
  if (targetIndex !== draggedIndex) {
    return targetIndex;
  }

  for (let index = draggedIndex - 1; index >= 0; index -= 1) {
    const slot = slotBoxes[index];
    const midpoint = (slot.top + slot.bottom) / 2;
    if (draggedCenterY < midpoint) {
      targetIndex = index;
    } else {
      break;
    }
  }
  return targetIndex;
}

/**
 * Anti-ping-pong guard for mixed-size Bento grids: prevents immediately swapping back with
 * the tile that just traded places when the pointer remains inside the larger tile's new box.
 *
 * @param {Object} params - Guard state.
 * @param {string|null} params.targetKey - Candidate drop target key.
 * @param {{ left: number, right: number, top: number, bottom: number }|null} params.targetRect - Candidate rect.
 * @param {string|null} params.lastSwappedKey - Key most recently swapped with.
 * @param {boolean} params.hasLeftLastSwapped - Whether pointer left `lastSwappedKey` since the swap.
 * @param {number} params.lastSwapX - Pointer X at the previous swap.
 * @param {number} params.lastSwapY - Pointer Y at the previous swap.
 * @param {number} params.pointerX - Current pointer X.
 * @param {number} params.pointerY - Current pointer Y.
 * @returns {boolean} True when swapping is intentional and safe.
 */
export function shouldAllowGridSwap({
  targetKey,
  targetRect,
  lastSwappedKey,
  hasLeftLastSwapped,
  lastSwapX,
  lastSwapY,
  pointerX,
  pointerY,
}) {
  if (!targetKey || !targetRect) {
    return false;
  }
  if (!lastSwappedKey || targetKey !== lastSwappedKey || hasLeftLastSwapped) {
    return true;
  }
  const moveDx = pointerX - lastSwapX;
  const moveDy = pointerY - lastSwapY;
  if (Math.hypot(moveDx, moveDy) < 32) {
    return false;
  }
  const targetCenterX = (targetRect.left + targetRect.right) / 2;
  const targetCenterY = (targetRect.top + targetRect.bottom) / 2;
  const toCenterX = targetCenterX - lastSwapX;
  const toCenterY = targetCenterY - lastSwapY;
  return moveDx * toCenterX + moveDy * toCenterY > 0;
}
