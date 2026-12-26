/**
 * Shared visual on-page Edit Mode engine for Home ("Right now" + "Header chips")
 * and More ("Explore") Bento grids and chip strips.
 *
 * Provides:
 * - Global edit-mode scope coordinator (`"home"` | `"explore"` | `null`) with
 *   Escape / browser Back / view navigation cleanup.
 * - Pure, unit-testable reorder & spatial corner-resize geometry helpers.
 * - Native Plus Edit Mode CSS (calm dashed/tinted borders, top-left remove badge,
 *   frosted top-right drag/size pill cluster, iOS 18-inspired curved bottom-right
 *   corner resize grip, and dimmed standby "When active" previews).
 * - Hybrid pointer drag-and-drop with live FLIP sibling reflow + curved corner resize.
 */

import {
  getFilterChipCss,
  getIconButtonCss,
  getNativeRippleSurfaceCss,
} from "./card_styles.js";
import { BENTO_VALID_SIZES, normalizeBentoSize } from "./bento_widgets.js";
import {
  escapeHtml,
  openTopLayerDropdownMenu,
  triggerHaptic,
} from "./ui_helpers.js";

export const EDIT_MODE_EVENT_NAME = "mj-home-edit-mode-changed";

const EDITOR_TRANSLATIONS = {
  en: {
    "toolbar.bento": "Bento",
    "toolbar.compact": "Compact",
    "toolbar.scenes": "Scenes",
    "toolbar.add": "Add",
    "toolbar.add_chip": "Add chip",
    "toolbar.reset": "Reset to defaults",
    "toolbar.done": "Done",
    "tile.when_active": "When active",
    "tile.hide": "Hide {name}",
    "tile.drag": "Drag to reorder {name}",
    "tile.resize": "Drag to resize {name}",
    "tile.size_label": "Tile size",
    "empty.tiles": "All tiles are hidden. Tap Add to restore tiles.",
    "empty.chips": "All header chips are hidden.",
    "size.auto": "Auto",
    "size.1x1": "1×1",
    "size.2x1": "2×1",
    "size.1x2": "1×2",
    "size.2x2": "2×2",
  },
  da: {
    "toolbar.bento": "Bento",
    "toolbar.compact": "Kompakt",
    "toolbar.scenes": "Scener",
    "toolbar.add": "Tilføj",
    "toolbar.add_chip": "Tilføj chip",
    "toolbar.reset": "Nulstil til standard",
    "toolbar.done": "Færdig",
    "tile.when_active": "Når aktiv",
    "tile.hide": "Skjul {name}",
    "tile.drag": "Træk for at flytte {name}",
    "tile.resize": "Træk for at ændre størrelse på {name}",
    "tile.size_label": "Flisestørrelse",
    "empty.tiles": "Alle fliser er skjult. Tryk på Tilføj for at vise fliser igen.",
    "empty.chips": "Alle top-chips er skjult.",
    "size.auto": "Auto",
    "size.1x1": "1×1",
    "size.2x1": "2×1",
    "size.1x2": "1×2",
    "size.2x2": "2×2",
  },
};

export function translateEditor(translationKey, language = "en", parameters = {}) {
  const dictionary = EDITOR_TRANSLATIONS[language] || EDITOR_TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? EDITOR_TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

// ---------------------------------------------------------------------------
// Global Edit Mode scope controller
// ---------------------------------------------------------------------------

let activeEditScope = null; // null | "home" | "explore"
let editModeEntryPathname = "";
let didPushEditHistory = false;
let isGlobalListenersInstalled = false;

function dispatchEditModeChanged() {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.dispatchEvent(
      new CustomEvent(EDIT_MODE_EVENT_NAME, {
        detail: { scope: activeEditScope },
      })
    );
  } catch {
    // Ignore non-browser test environments.
  }
}

function handleGlobalKeyDown(keyboardEvent) {
  if (activeEditScope && keyboardEvent.key === "Escape") {
    keyboardEvent.preventDefault();
    setEditModeScope(null);
  }
}

function handleGlobalPopState() {
  if (activeEditScope) {
    didPushEditHistory = false;
    setEditModeScope(null, { fromPopState: true });
  }
}

function handleGlobalLocationChanged() {
  if (!activeEditScope || typeof window === "undefined") {
    return;
  }
  const currentPathname = window.location?.pathname || "";
  if (editModeEntryPathname && currentPathname && currentPathname !== editModeEntryPathname) {
    didPushEditHistory = false;
    setEditModeScope(null, { fromPopState: true });
  }
}

function ensureGlobalListeners() {
  if (typeof window === "undefined" || isGlobalListenersInstalled) {
    return;
  }
  isGlobalListenersInstalled = true;
  window.addEventListener("keydown", handleGlobalKeyDown);
  window.addEventListener("popstate", handleGlobalPopState);
  window.addEventListener("location-changed", handleGlobalLocationChanged);
}

/**
 * Returns the active on-page Edit Mode scope (`"home"`, `"explore"`, or `null`).
 *
 * @returns {"home"|"explore"|null}
 */
export function getActiveEditScope() {
  return activeEditScope;
}

/**
 * Sets or exits the active on-page Edit Mode scope and notifies all mounted cards.
 *
 * @param {"home"|"explore"|null} nextScope - Desired scope (`null` exits Edit Mode).
 * @param {{ fromPopState?: boolean }} [options={}] - Lifecycle flags.
 */
export function setEditModeScope(nextScope, options = {}) {
  const normalizedScope =
    nextScope === "home" || nextScope === "explore" ? nextScope : null;
  if (normalizedScope === activeEditScope) {
    return;
  }

  ensureGlobalListeners();
  const previousScope = activeEditScope;
  activeEditScope = normalizedScope;

  if (typeof window !== "undefined") {
    if (normalizedScope && !previousScope) {
      editModeEntryPathname = window.location?.pathname || "";
      try {
        window.history.pushState({ mjEditMode: normalizedScope }, "");
        didPushEditHistory = true;
      } catch {
        didPushEditHistory = false;
      }
    } else if (!normalizedScope && previousScope) {
      editModeEntryPathname = "";
      if (!options.fromPopState && didPushEditHistory && window.history.state?.mjEditMode) {
        didPushEditHistory = false;
        try {
          window.history.back();
        } catch {
          // Ignore restricted history APIs.
        }
      } else {
        didPushEditHistory = false;
      }
    }
  }

  dispatchEditModeChanged();
}

/**
 * Toggles Edit Mode for the specified scope (`"home"` or `"explore"`).
 *
 * @param {"home"|"explore"} scope - Scope to toggle.
 */
export function toggleEditModeScope(scope) {
  if (activeEditScope === scope) {
    setEditModeScope(null);
  } else {
    setEditModeScope(scope);
  }
}

// ---------------------------------------------------------------------------
// Pure reorder & spatial corner-resize geometry helpers
// ---------------------------------------------------------------------------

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
 * or wrapped horizontal chip strips. Checks direct bounding-box hit first, then nearest center.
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

  // 1. Direct hit test first (most accurate for mixed-size Bento tiles).
  for (const rect of itemRects) {
    if (
      pointerX >= rect.left &&
      pointerX <= rect.right &&
      pointerY >= rect.top &&
      pointerY <= rect.bottom
    ) {
      return rect.key === draggedKey ? null : rect.key;
    }
  }

  // 2. Fallback to nearest tile/chip center within a generous proximity radius.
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

// ---------------------------------------------------------------------------
// Shared Native Plus Edit Mode CSS
// ---------------------------------------------------------------------------

export function getBentoEditorCss({ tileSelector = ".launcher-tile", chipSelector = ".home-chip" } = {}) {
  return `
    /* Inline Edit Mode toolbar */
    .mj-edit-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      margin-bottom: 10px;
      box-sizing: border-box;
      border-radius: 14px;
      background: color-mix(in srgb, var(--primary-color, #03a9f4) 7%, var(--ha-card-background, var(--card-background-color)));
      border: 1px solid color-mix(in srgb, var(--primary-color, #03a9f4) 24%, var(--divider-color, rgba(127, 127, 127, 0.2)));
    }
    .mj-edit-toolbar-group {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .mj-edit-toolbar-group.is-end {
      margin-left: auto;
    }
    .mj-edit-style-switch {
      display: inline-flex;
      align-items: center;
      padding: 2px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
      border: 1px solid rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
      gap: 2px;
    }
    .mj-edit-style-opt {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      height: 28px;
      padding: 0 10px;
      border-radius: 999px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      line-height: 1;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .mj-edit-style-opt.is-active {
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
    }
    ${getFilterChipCss({ selector: ".mj-edit-pill", height: "32px", fontSize: "12px", iconSize: "15px" })}
    .mj-edit-pill {
      padding: 0 11px;
      gap: 5px;
    }
    .mj-edit-pill:has(> ha-icon:first-child) {
      padding: 0 11px 0 9px;
    }
    .mj-edit-pill.is-done {
      background: var(--primary-color, #03a9f4);
      border-color: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-weight: 600;
      --mj-ripple-color: #ffffff;
    }
    .mj-edit-pill.is-add {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.34);
      color: var(--primary-color, #03a9f4);
      font-weight: 600;
      --mj-ripple-color: var(--primary-color, #03a9f4);
    }
    .mj-edit-pill.is-add:disabled {
      opacity: 0.45;
      pointer-events: none;
    }
    .mj-edit-pill-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 17px;
      height: 17px;
      padding: 0 5px;
      box-sizing: border-box;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 700;
      line-height: 1;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-variant-numeric: tabular-nums;
    }
    ${getIconButtonCss(".mj-edit-icon-btn", { size: "32px", iconSize: "17px" })}
    .mj-edit-icon-btn {
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
    }
    .mj-edit-icon-btn:disabled {
      opacity: 0.34;
      pointer-events: none;
    }

    /* Empty recovery banner while all items are hidden in Edit Mode */
    .mj-edit-empty-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 18px 14px;
      border-radius: 14px;
      border: 1.5px dashed var(--divider-color, rgba(127, 127, 127, 0.34));
      color: var(--secondary-text-color);
      font-size: 13px;
      text-align: center;
    }

    /* Edit Mode container padding so overhanging top-left remove badges never clip */
    .is-editing-grid {
      padding: 8px 4px 6px 8px;
      box-sizing: border-box;
    }

    /* Calm Native Plus Edit Mode tile state */
    ${tileSelector}.is-editing {
      overflow: visible !important;
      cursor: grab;
      border: 1.5px dashed color-mix(in srgb, var(--primary-color, #03a9f4) 46%, var(--divider-color, rgba(127, 127, 127, 0.3))) !important;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
      transform: none !important;
    }
    ${tileSelector}.is-editing > ha-ripple {
      display: none !important;
    }
    ${tileSelector}.is-editing .bento-inline-action,
    ${tileSelector}.is-editing .mj-slider-track {
      pointer-events: none !important;
      opacity: 0.55;
    }
    ${tileSelector}.is-editing.is-standby-preview {
      opacity: 0.78;
      border-style: dashed !important;
      background:
        repeating-linear-gradient(
          -45deg,
          rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025) 0,
          rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025) 6px,
          transparent 6px,
          transparent 12px
        ),
        var(--ha-card-background, var(--card-background-color)) !important;
    }
    ${tileSelector}.is-dragging-source {
      opacity: 0.24 !important;
      border: 1.5px dashed var(--primary-color, #03a9f4) !important;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08) !important;
    }
    ${tileSelector}.is-resizing-source {
      border: 2px solid var(--primary-color, #03a9f4) !important;
      box-shadow: 0 0 0 3px rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      z-index: 6;
    }

    /* Top-left circular remove ("-") badge */
    .mj-edit-hide-btn {
      position: absolute;
      top: -8px;
      left: -8px;
      z-index: 8;
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      border: 2px solid var(--primary-background-color, var(--ha-card-background, #1c1c1c));
      background: var(--secondary-text-color, #757575);
      color: var(--primary-background-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
      --mdc-icon-size: 14px;
      -webkit-tap-highlight-color: transparent;
      transition: transform 100ms ease, background-color 120ms ease;
    }
    .mj-edit-hide-btn:hover {
      background: var(--error-color, #f44336);
      color: #ffffff;
    }
    .mj-edit-hide-btn:active {
      transform: scale(0.9);
    }

    /* Frosted top-right drag + size micro-cluster on tiles */
    .mj-edit-tile-cluster {
      position: absolute;
      top: 5px;
      right: 5px;
      z-index: 7;
      display: inline-flex;
      align-items: center;
      height: 24px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--ha-card-background, #1c1c1c) 86%, transparent);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.18);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.16);
      overflow: hidden;
    }
    .mj-edit-drag-handle {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      width: 24px;
      height: 24px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      touch-action: none;
      --mdc-icon-size: 15px;
      flex-shrink: 0;
    }
    .mj-edit-drag-handle:active {
      cursor: grabbing;
      color: var(--primary-color, #03a9f4);
    }
    .mj-edit-size-pill {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      border-left: 1px solid rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.16);
      background: transparent;
      color: var(--primary-text-color);
      height: 24px;
      padding: 0 6px 0 7px;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1;
      letter-spacing: 0.01em;
      cursor: pointer;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      --mdc-icon-size: 13px;
      -webkit-tap-highlight-color: transparent;
    }
    .mj-edit-size-pill.is-custom-size {
      color: var(--primary-color, #03a9f4);
    }
    ${getNativeRippleSurfaceCss(".mj-edit-size-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}

    /* iOS 18 Control Center-inspired curved bottom-right corner resize grip */
    .mj-edit-resize-handle {
      position: absolute;
      right: -3px;
      bottom: -3px;
      z-index: 8;
      width: 30px;
      height: 30px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--primary-color, #03a9f4);
      display: inline-flex;
      align-items: flex-end;
      justify-content: flex-end;
      cursor: nwse-resize;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;
      opacity: 0.82;
      transition: opacity 120ms ease, transform 120ms ease;
    }
    .mj-edit-resize-handle:hover,
    .mj-edit-resize-handle:active {
      opacity: 1;
      transform: scale(1.08);
    }
    .mj-edit-resize-handle svg {
      width: 18px;
      height: 18px;
      display: block;
      filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25));
    }

    /* Standby ("When active") subtle badge */
    .mj-edit-standby-tag {
      display: inline-flex;
      align-items: center;
      height: 18px;
      padding: 0 6px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      line-height: 1;
      letter-spacing: 0.01em;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12);
      color: var(--secondary-text-color);
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Calm Native Plus Edit Mode chip state */
    .is-editing-strip {
      flex-wrap: wrap !important;
      padding: 8px 4px 4px 8px !important;
      gap: 10px 8px !important;
    }
    ${chipSelector}.is-editing {
      overflow: visible !important;
      cursor: grab;
      border: 1.5px dashed color-mix(in srgb, var(--primary-color, #03a9f4) 46%, var(--divider-color, rgba(127, 127, 127, 0.3))) !important;
      padding-right: 6px !important;
      transform: none !important;
    }
    ${chipSelector}.is-editing > ha-ripple {
      display: none !important;
    }
    ${chipSelector}.is-editing.is-standby-preview {
      opacity: 0.72;
    }
    ${chipSelector}.is-dragging-source {
      opacity: 0.22 !important;
      border: 1.5px dashed var(--primary-color, #03a9f4) !important;
    }
    ${chipSelector}.is-editing .mj-edit-hide-btn {
      top: -7px;
      left: -7px;
      width: 20px;
      height: 20px;
      --mdc-icon-size: 12px;
    }
    .mj-chip-drag-grip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 24px;
      margin-left: 2px;
      color: var(--secondary-text-color);
      opacity: 0.75;
      cursor: grab;
      touch-action: none;
      --mdc-icon-size: 15px;
      flex-shrink: 0;
    }
    .mj-chip-add-btn {
      position: relative;
      overflow: hidden;
      appearance: none;
      height: 36px;
      padding: 0 13px 0 10px;
      border-radius: 999px;
      border: 1.5px dashed rgba(var(--rgb-primary-color, 3, 169, 244), 0.48);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
      color: var(--primary-color, #03a9f4);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      --mdc-icon-size: 17px;
      --mj-ripple-color: var(--primary-color, #03a9f4);
      -webkit-tap-highlight-color: transparent;
    }
    ${getNativeRippleSurfaceCss(".mj-chip-add-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}

    /* Floating drag ghost + live resize HUD */
    .mj-drag-ghost {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 9999;
      pointer-events: none !important;
      margin: 0 !important;
      box-sizing: border-box;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.32), 0 0 0 2px var(--primary-color, #03a9f4) !important;
      opacity: 0.96;
      will-change: transform;
    }
    .mj-drag-ghost .mj-edit-hide-btn,
    .mj-drag-ghost .mj-edit-resize-handle {
      opacity: 0.4;
    }
    .mj-resize-hud {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 10000;
      pointer-events: none;
      padding: 5px 10px;
      border-radius: 999px;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
      transform: translate3d(-9999px, -9999px, 0);
    }

    @media (prefers-reduced-motion: reduce) {
      .mj-edit-hide-btn,
      .mj-edit-resize-handle,
      .mj-edit-style-opt {
        transition: none !important;
      }
    }
  `;
}

// ---------------------------------------------------------------------------
// Shared Inline Edit Toolbar & Overlay HTML builders
// ---------------------------------------------------------------------------

export function renderEditToolbarHtml({
  scope = "home",
  language = "en",
  style = "bento",
  showQuickScenes = true,
  hasQuickScenesOption = false,
  hiddenCount = 0,
  hasOverrides = false,
} = {}) {
  const isHomeScope = scope === "home";
  const isBento = style !== "compact";
  const addLabel = translateEditor("toolbar.add", language);
  const resetLabel = translateEditor("toolbar.reset", language);
  const doneLabel = translateEditor("toolbar.done", language);

  return `
    <div class="mj-edit-toolbar" role="toolbar" aria-label="${escapeHtml(doneLabel)}">
      <div class="mj-edit-toolbar-group">
        <div class="mj-edit-style-switch" role="group">
          <button
            type="button"
            class="mj-edit-style-opt ${isBento ? "is-active" : ""}"
            data-edit-style="bento"
            aria-pressed="${isBento ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translateEditor("toolbar.bento", language))}</span>
          </button>
          <button
            type="button"
            class="mj-edit-style-opt ${!isBento ? "is-active" : ""}"
            data-edit-style="compact"
            aria-pressed="${!isBento ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translateEditor("toolbar.compact", language))}</span>
          </button>
        </div>
        ${
          isHomeScope && hasQuickScenesOption
            ? `
              <button
                type="button"
                class="mj-edit-pill ${showQuickScenes ? "active" : ""}"
                data-edit-toggle-scenes
                aria-pressed="${showQuickScenes ? "true" : "false"}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:palette-outline"></ha-icon>
                <span>${escapeHtml(translateEditor("toolbar.scenes", language))}</span>
              </button>
            `
            : ""
        }
      </div>
      <div class="mj-edit-toolbar-group is-end">
        <button
          type="button"
          class="mj-edit-pill is-add"
          data-edit-open-add
          ${hiddenCount === 0 ? "disabled" : ""}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:plus"></ha-icon>
          <span>${escapeHtml(addLabel)}</span>
          ${hiddenCount > 0 ? `<span class="mj-edit-pill-count">${hiddenCount}</span>` : ""}
        </button>
        <button
          type="button"
          class="mj-edit-icon-btn"
          data-edit-reset
          title="${escapeHtml(resetLabel)}"
          aria-label="${escapeHtml(resetLabel)}"
          ${hasOverrides ? "" : "disabled"}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:restore"></ha-icon>
        </button>
        <button
          type="button"
          class="mj-edit-pill is-done"
          data-edit-done
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:check"></ha-icon>
          <span>${escapeHtml(doneLabel)}</span>
        </button>
      </div>
    </div>
  `;
}

export function bindEditToolbar(toolbarContainer, callbacks = {}) {
  if (!toolbarContainer) {
    return;
  }
  toolbarContainer.querySelectorAll("[data-edit-style]").forEach((styleButton) => {
    styleButton.addEventListener("click", () => {
      const nextStyle = styleButton.getAttribute("data-edit-style");
      if (!nextStyle) return;
      triggerHaptic("selection");
      callbacks.onStyleChange?.(nextStyle);
    });
  });

  toolbarContainer.querySelector("[data-edit-toggle-scenes]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    callbacks.onToggleScenes?.();
  });

  toolbarContainer.querySelector("[data-edit-open-add]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    callbacks.onOpenAdd?.();
  });

  toolbarContainer.querySelector("[data-edit-reset]")?.addEventListener("click", () => {
    triggerHaptic("medium");
    callbacks.onReset?.();
  });

  toolbarContainer.querySelector("[data-edit-done]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    callbacks.onDone?.();
  });
}

/**
 * Renders the top-left remove button, top-right frosted drag/size cluster,
 * and bottom-right curved corner resize grip for a tile in Edit Mode.
 */
export function renderTileEditOverlaysHtml({
  key,
  label,
  sizeToken = "1x1",
  isUserSized = false,
  showSizeControls = true,
  language = "en",
}) {
  const safeKey = escapeHtml(key);
  const safeLabel = escapeHtml(label || key);
  const displaySizeKey = isUserSized ? `size.${normalizeBentoSize(sizeToken)}` : "size.auto";
  const sizeBadgeText = translateEditor(displaySizeKey, language);

  return `
    <span
      class="mj-edit-hide-btn"
      role="button"
      tabindex="0"
      data-edit-hide="${safeKey}"
      aria-label="${escapeHtml(translateEditor("tile.hide", language, { name: label || key }))}"
    >
      <ha-icon icon="mdi:minus"></ha-icon>
    </span>
    <span class="mj-edit-tile-cluster">
      <span
        class="mj-edit-drag-handle"
        data-edit-drag-handle="${safeKey}"
        aria-label="${escapeHtml(translateEditor("tile.drag", language, { name: label || key }))}"
      >
        <ha-icon icon="mdi:drag"></ha-icon>
      </span>
      ${
        showSizeControls
          ? `
            <span
              class="mj-edit-size-pill ${isUserSized ? "is-custom-size" : ""}"
              role="button"
              tabindex="0"
              data-edit-size-trigger="${safeKey}"
              aria-haspopup="listbox"
              aria-expanded="false"
              aria-label="${escapeHtml(`${translateEditor("tile.size_label", language)}: ${safeLabel}`)}"
            >
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(sizeBadgeText)}</span>
              <ha-icon icon="mdi:chevron-down"></ha-icon>
            </span>
          `
          : ""
      }
    </span>
    ${
      showSizeControls
        ? `
          <span
            class="mj-edit-resize-handle"
            data-edit-resize-handle="${safeKey}"
            aria-label="${escapeHtml(translateEditor("tile.resize", language, { name: label || key }))}"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M 15.5 6.5 L 15.5 11.2 C 15.5 13.6 13.6 15.5 11.2 15.5 L 6.5 15.5"
                stroke="currentColor"
                stroke-width="2.6"
                stroke-linecap="round"
              />
            </svg>
          </span>
        `
        : ""
    }
  `;
}

/**
 * Renders the top-left remove button and inline drag grip for a Home header chip in Edit Mode.
 */
export function renderChipEditOverlaysHtml({ key, label, language = "en" }) {
  const safeKey = escapeHtml(key);
  return {
    removeBadgeHtml: `
      <span
        class="mj-edit-hide-btn"
        role="button"
        tabindex="0"
        data-edit-hide="${safeKey}"
        aria-label="${escapeHtml(translateEditor("tile.hide", language, { name: label || key }))}"
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </span>
    `,
    dragGripHtml: `
      <span
        class="mj-chip-drag-grip"
        data-edit-drag-handle="${safeKey}"
        aria-label="${escapeHtml(translateEditor("tile.drag", language, { name: label || key }))}"
      >
        <ha-icon icon="mdi:drag-vertical"></ha-icon>
      </span>
    `,
  };
}

// ---------------------------------------------------------------------------
// FLIP animation & floating ghost utilities
// ---------------------------------------------------------------------------

function prefersReducedMotion() {
  return Boolean(
    typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  );
}

function captureItemRects(container, itemSelector) {
  const rectMap = new Map();
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (key) {
      rectMap.set(key, itemElement.getBoundingClientRect());
    }
  });
  return rectMap;
}

function playFlipTransition(container, itemSelector, previousRects, skipKey = "") {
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
    if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) {
      return;
    }
    itemElement.style.transition = "none";
    itemElement.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
    elementsToAnimate.push(itemElement);
  });

  if (elementsToAnimate.length === 0) {
    return;
  }

  // Force layout flush so the inverted transforms are committed before animating back to 0.
  void container.offsetHeight;
  for (const itemElement of elementsToAnimate) {
    itemElement.style.transition = "transform 180ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1))";
    itemElement.style.transform = "";
    const cleanup = () => {
      itemElement.style.transition = "";
      itemElement.removeEventListener("transitionend", cleanup);
    };
    itemElement.addEventListener("transitionend", cleanup, { once: true });
    window.setTimeout(cleanup, 230);
  }
}

function createFloatingGhost(shadowRoot, sourceElement, sourceRect) {
  const ghostElement = sourceElement.cloneNode(true);
  ghostElement.classList.remove("is-dragging-source");
  ghostElement.classList.add("mj-drag-ghost");
  ghostElement.style.width = `${sourceRect.width}px`;
  ghostElement.style.height = `${sourceRect.height}px`;
  ghostElement.style.transform = "translate3d(0, 0, 0)";
  shadowRoot.appendChild(ghostElement);

  // Measure offset in case an ancestor establishes a containing block for position:fixed.
  const baseRect = ghostElement.getBoundingClientRect();
  const baseOffsetX = baseRect.left;
  const baseOffsetY = baseRect.top;

  const positionGhost = (viewportLeft, viewportTop) => {
    const targetX = viewportLeft - baseOffsetX;
    const targetY = viewportTop - baseOffsetY;
    ghostElement.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(1.03)`;
  };

  positionGhost(sourceRect.left, sourceRect.top);
  return { ghostElement, positionGhost };
}

function reorderDomElement(container, itemSelector, draggedKey, targetKey) {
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

function collectCurrentVisibleOrder(container, itemSelector) {
  const keys = [];
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (key) {
      keys.push(key);
    }
  });
  return keys;
}

// ---------------------------------------------------------------------------
// Interactive Bento Grid & Chip Strip Pointer Controllers
// ---------------------------------------------------------------------------

/**
 * Attaches hybrid drag-and-drop reorder, curved corner resize, size dropdown menu,
 * remove button, and keyboard reorder handlers to a Bento grid container in Edit Mode.
 *
 * @returns {Function} Cleanup function removing active gestures, timers, and menus.
 */
export function attachBentoGridEditor({
  shadowRoot,
  gridElement,
  hostElement,
  language = "en",
  itemSelector = ".launcher-tile",
  showSizeControls = true,
  onGestureStateChange,
  onHide,
  onSizeSelect,
  onReorderCommit,
  onResizeCommit,
}) {
  if (!shadowRoot || !gridElement) {
    return () => {};
  }

  let activeDropdownClose = null;
  let activeCleanup = null;
  let isDisposed = false;

  const closeActiveDropdown = () => {
    if (typeof activeDropdownClose === "function") {
      const closeFn = activeDropdownClose;
      activeDropdownClose = null;
      closeFn();
    }
  };

  // 1. Hide ("-") buttons
  gridElement.querySelectorAll("[data-edit-hide]").forEach((hideButton) => {
    const key = hideButton.getAttribute("data-edit-hide");
    if (!key) return;
    hideButton.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.stopPropagation();
    });
    const runHide = (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeActiveDropdown();
      triggerHaptic("selection");
      onHide?.(key);
    };
    hideButton.addEventListener("click", runHide);
    hideButton.addEventListener("keydown", (keyboardEvent) => {
      if (keyboardEvent.key === "Enter" || keyboardEvent.key === " ") {
        runHide(keyboardEvent);
      }
    });
  });

  // 2. Size pill dropdown buttons
  if (showSizeControls) {
    gridElement.querySelectorAll("[data-edit-size-trigger]").forEach((sizeTrigger) => {
      const key = sizeTrigger.getAttribute("data-edit-size-trigger");
      if (!key) return;
      sizeTrigger.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.stopPropagation();
      });
      const openSizeMenu = (event) => {
        event.preventDefault();
        event.stopPropagation();
        triggerHaptic("selection");
        closeActiveDropdown();
        const tileElement = sizeTrigger.closest(itemSelector);
        const isUserSized = sizeTrigger.classList.contains("is-custom-size");
        const currentSize = isUserSized
          ? normalizeBentoSize(tileElement?.getAttribute("data-bento-size"))
          : "auto";
        activeDropdownClose = openTopLayerDropdownMenu({
          hostElement,
          triggerElement: sizeTrigger,
          selectedValue: currentSize,
          align: "right",
          minWidth: 120,
          maxWidth: 156,
          ariaLabel: translateEditor("tile.size_label", language),
          items: BENTO_VALID_SIZES.map((sizeOption) => ({
            value: sizeOption,
            label: translateEditor(`size.${sizeOption}`, language),
          })),
          onSelect: (selectedSize) => {
            activeDropdownClose = null;
            onSizeSelect?.(key, selectedSize);
          },
          onClose: () => {
            activeDropdownClose = null;
          },
        });
      };
      sizeTrigger.addEventListener("click", openSizeMenu);
      sizeTrigger.addEventListener("keydown", (keyboardEvent) => {
        if (keyboardEvent.key === "Enter" || keyboardEvent.key === " ") {
          openSizeMenu(keyboardEvent);
        }
      });
    });
  }

  // 3. Curved bottom-right corner resize gesture
  if (showSizeControls) {
    gridElement.querySelectorAll("[data-edit-resize-handle]").forEach((resizeHandle) => {
      const key = resizeHandle.getAttribute("data-edit-resize-handle");
      if (!key) return;

      resizeHandle.addEventListener("pointerdown", (startEvent) => {
        if (startEvent.button !== 0 || isDisposed) {
          return;
        }
        startEvent.preventDefault();
        startEvent.stopPropagation();
        closeActiveDropdown();

        const tileElement = resizeHandle.closest(itemSelector);
        if (!tileElement) {
          return;
        }

        const startSize = normalizeBentoSize(tileElement.getAttribute("data-bento-size") || "1x1");
        const startCols = startSize === "2x1" || startSize === "2x2" ? 2 : 1;
        const startRows = startSize === "1x2" || startSize === "2x2" ? 2 : 1;
        const tileRect = tileElement.getBoundingClientRect();
        const gridStyle = window.getComputedStyle(gridElement);
        const gapPx = parseFloat(gridStyle.columnGap || gridStyle.gap || "8") || 8;
        const rowGapPx = parseFloat(gridStyle.rowGap || gridStyle.gap || "8") || 8;
        const gridColsCount = gridStyle.gridTemplateColumns
          ? gridStyle.gridTemplateColumns.split(" ").filter(Boolean).length
          : 2;
        const colWidth =
          startCols === 2 ? Math.max(60, (tileRect.width - gapPx) / 2) : tileRect.width;
        const rowHeight =
          startRows === 2 ? Math.max(44, (tileRect.height - rowGapPx) / 2) : tileRect.height;

        const startX = startEvent.clientX;
        const startY = startEvent.clientY;
        let currentSnappedSize = startSize;

        tileElement.classList.add("is-resizing-source");
        onGestureStateChange?.(true);
        triggerHaptic("light");

        const resizeHud = document.createElement("div");
        resizeHud.className = "mj-resize-hud";
        resizeHud.textContent = translateEditor(`size.${currentSnappedSize}`, language);
        shadowRoot.appendChild(resizeHud);
        const hudBaseRect = resizeHud.getBoundingClientRect();
        const hudOffsetX = hudBaseRect.left;
        const hudOffsetY = hudBaseRect.top;

        const positionHud = (clientX, clientY) => {
          const hudX = Math.max(8, Math.min(window.innerWidth - 64, clientX - 24)) - hudOffsetX;
          const hudY = Math.max(8, clientY - 40) - hudOffsetY;
          resizeHud.style.transform = `translate3d(${hudX}px, ${hudY}px, 0)`;
        };
        positionHud(startX, startY);

        try {
          resizeHandle.setPointerCapture(startEvent.pointerId);
        } catch {
          // Ignore environments without pointer capture.
        }

        const onPointerMove = (moveEvent) => {
          const nextSize = computeSnappedBentoSize({
            startSize,
            deltaX: moveEvent.clientX - startX,
            deltaY: moveEvent.clientY - startY,
            colWidth,
            rowHeight,
            maxCols: Math.min(2, Math.max(1, gridColsCount)),
          });
          positionHud(moveEvent.clientX, moveEvent.clientY);

          if (nextSize !== currentSnappedSize) {
            const beforeRects = captureItemRects(gridElement, itemSelector);
            tileElement.classList.remove("bento-1x1", "bento-2x1", "bento-1x2", "bento-2x2");
            tileElement.classList.add(`bento-${nextSize}`);
            tileElement.setAttribute("data-bento-size", nextSize);
            const sizePillLabel = tileElement.querySelector(".mj-edit-size-pill > span");
            if (sizePillLabel) {
              sizePillLabel.textContent = translateEditor(`size.${nextSize}`, language);
            }
            playFlipTransition(gridElement, itemSelector, beforeRects);
            currentSnappedSize = nextSize;
            resizeHud.textContent = translateEditor(`size.${currentSnappedSize}`, language);
            triggerHaptic("selection");
          }
        };

        const finishResize = (commitChanges) => {
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("pointercancel", onPointerCancel);
          tileElement.classList.remove("is-resizing-source");
          resizeHud.remove();
          activeCleanup = null;
          onGestureStateChange?.(false);
          if (commitChanges && (currentSnappedSize !== startSize || !tileElement.querySelector(".mj-edit-size-pill")?.classList.contains("is-custom-size"))) {
            onResizeCommit?.(key, currentSnappedSize);
          }
        };

        const onPointerUp = () => finishResize(true);
        const onPointerCancel = () => finishResize(false);

        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerCancel);
        activeCleanup = () => finishResize(false);
      });
    });
  }

  // 4. Hybrid drag-and-drop reorder + keyboard reordering
  const detachDrag = attachHybridDragReorder({
    shadowRoot,
    containerElement: gridElement,
    itemSelector,
    onGestureStateChange,
    onHide,
    onReorderCommit,
    onBeforeStart: closeActiveDropdown,
  });

  return () => {
    isDisposed = true;
    closeActiveDropdown();
    if (typeof activeCleanup === "function") {
      activeCleanup();
    }
    detachDrag();
  };
}

/**
 * Attaches hybrid drag-and-drop reorder, remove button, and keyboard reorder handlers
 * to the Home Top chips strip in Edit Mode.
 *
 * @returns {Function} Cleanup function removing active gestures and timers.
 */
export function attachChipStripEditor({
  shadowRoot,
  stripElement,
  chipSelector = ".home-chip.is-editing",
  onGestureStateChange,
  onHide,
  onReorderCommit,
}) {
  if (!shadowRoot || !stripElement) {
    return () => {};
  }

  stripElement.querySelectorAll("[data-edit-hide]").forEach((hideButton) => {
    const key = hideButton.getAttribute("data-edit-hide");
    if (!key) return;
    hideButton.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.stopPropagation();
    });
    const runHide = (event) => {
      event.preventDefault();
      event.stopPropagation();
      triggerHaptic("selection");
      onHide?.(key);
    };
    hideButton.addEventListener("click", runHide);
    hideButton.addEventListener("keydown", (keyboardEvent) => {
      if (keyboardEvent.key === "Enter" || keyboardEvent.key === " ") {
        runHide(keyboardEvent);
      }
    });
  });

  return attachHybridDragReorder({
    shadowRoot,
    containerElement: stripElement,
    itemSelector: chipSelector,
    onGestureStateChange,
    onHide,
    onReorderCommit,
  });
}

function attachHybridDragReorder({
  shadowRoot,
  containerElement,
  itemSelector,
  onGestureStateChange,
  onHide,
  onReorderCommit,
  onBeforeStart,
}) {
  let activeSessionCleanup = null;
  let isDisposed = false;

  const itemElements = Array.from(containerElement.querySelectorAll(itemSelector));
  itemElements.forEach((itemElement) => {
    const itemKey = itemElement.getAttribute("data-edit-key");
    if (!itemKey) {
      return;
    }

    // Keyboard reorder (Alt + Arrows) & Delete to hide
    itemElement.addEventListener("keydown", (keyboardEvent) => {
      if (keyboardEvent.target !== itemElement) {
        return;
      }
      if (keyboardEvent.key === "Delete" || keyboardEvent.key === "Backspace") {
        keyboardEvent.preventDefault();
        triggerHaptic("selection");
        onHide?.(itemKey);
        return;
      }
      if (!keyboardEvent.altKey) {
        return;
      }
      const direction =
        keyboardEvent.key === "ArrowLeft" || keyboardEvent.key === "ArrowUp"
          ? -1
          : keyboardEvent.key === "ArrowRight" || keyboardEvent.key === "ArrowDown"
            ? 1
            : 0;
      if (!direction) {
        return;
      }
      keyboardEvent.preventDefault();
      const orderedKeys = collectCurrentVisibleOrder(containerElement, itemSelector);
      const currentIndex = orderedKeys.indexOf(itemKey);
      const nextIndex = currentIndex + direction;
      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= orderedKeys.length) {
        return;
      }
      const targetKey = orderedKeys[nextIndex];
      const nextOrder = computeReorderedKeys(orderedKeys, [], itemKey, targetKey);
      triggerHaptic("selection");
      onReorderCommit?.(nextOrder);
    });

    itemElement.addEventListener("pointerdown", (startEvent) => {
      if (startEvent.button !== 0 || isDisposed) {
        return;
      }
      // Ignore presses on dedicated action controls (hide, size pill, corner resize).
      if (
        startEvent.target?.closest?.(
          "[data-edit-hide], [data-edit-size-trigger], [data-edit-resize-handle]"
        )
      ) {
        return;
      }

      const isHandlePress = Boolean(startEvent.target?.closest?.("[data-edit-drag-handle]"));
      const isTouchPointer = startEvent.pointerType === "touch";
      const startX = startEvent.clientX;
      const startY = startEvent.clientY;
      let hasStartedDrag = false;
      let hasOrderChanged = false;
      let touchLiftTimer = null;
      let ghostController = null;
      let grabOffsetX = 0;
      let grabOffsetY = 0;
      let lastSwapAtMs = 0;

      const beginDragSession = (currentClientX, currentClientY) => {
        if (hasStartedDrag || isDisposed) {
          return;
        }
        hasStartedDrag = true;
        onBeforeStart?.();
        onGestureStateChange?.(true);
        triggerHaptic(isTouchPointer ? "medium" : "light");

        const sourceRect = itemElement.getBoundingClientRect();
        grabOffsetX = currentClientX - sourceRect.left;
        grabOffsetY = currentClientY - sourceRect.top;

        ghostController = createFloatingGhost(shadowRoot, itemElement, sourceRect);
        itemElement.classList.add("is-dragging-source");
        ghostController.positionGhost(
          currentClientX - grabOffsetX,
          currentClientY - grabOffsetY
        );

        try {
          itemElement.setPointerCapture(startEvent.pointerId);
        } catch {
          // Ignore unsupported pointer capture environments.
        }
      };

      const onPointerMove = (moveEvent) => {
        const deltaX = moveEvent.clientX - startX;
        const deltaY = moveEvent.clientY - startY;

        if (!hasStartedDrag) {
          if (isTouchPointer && !isHandlePress) {
            if (Math.hypot(deltaX, deltaY) > 8) {
              // User is scrolling the page; cancel touch lift cleanly.
              cleanupSession(false);
            }
            return;
          }
          if (Math.hypot(deltaX, deltaY) < (isHandlePress ? 2 : 6)) {
            return;
          }
          beginDragSession(moveEvent.clientX, moveEvent.clientY);
        }

        if (moveEvent.cancelable) {
          moveEvent.preventDefault();
        }

        ghostController?.positionGhost(
          moveEvent.clientX - grabOffsetX,
          moveEvent.clientY - grabOffsetY
        );

        // Throttle swap checks slightly to prevent rapid oscillation when crossing tile edges.
        const nowMs = Date.now();
        if (nowMs - lastSwapAtMs < 65) {
          return;
        }

        const measuredRects = [];
        containerElement.querySelectorAll(itemSelector).forEach((candidate) => {
          const candidateKey = candidate.getAttribute("data-edit-key");
          if (!candidateKey) return;
          const rect = candidate.getBoundingClientRect();
          measuredRects.push({
            key: candidateKey,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
          });
        });

        const targetKey = resolveDropTargetKey(
          measuredRects,
          itemKey,
          moveEvent.clientX,
          moveEvent.clientY
        );
        if (!targetKey) {
          return;
        }

        const beforeRects = captureItemRects(containerElement, itemSelector);
        const didMove = reorderDomElement(containerElement, itemSelector, itemKey, targetKey);
        if (didMove) {
          lastSwapAtMs = nowMs;
          hasOrderChanged = true;
          playFlipTransition(containerElement, itemSelector, beforeRects, itemKey);
          triggerHaptic("selection");
        }
      };

      const onTouchMove = (touchEvent) => {
        if (hasStartedDrag && touchEvent.cancelable) {
          touchEvent.preventDefault();
        }
      };

      const cleanupSession = (shouldCommit) => {
        if (touchLiftTimer !== null) {
          window.clearTimeout(touchLiftTimer);
          touchLiftTimer = null;
        }
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerCancel);
        if (activeSessionCleanup === cancelActive) {
          activeSessionCleanup = null;
        }
        if (hasStartedDrag) {
          itemElement.classList.remove("is-dragging-source");
          ghostController?.ghostElement?.remove();
          ghostController = null;
          onGestureStateChange?.(false);
          if (shouldCommit && hasOrderChanged) {
            const finalOrder = collectCurrentVisibleOrder(containerElement, itemSelector);
            onReorderCommit?.(finalOrder);
          }
        }
      };

      const cancelActive = () => cleanupSession(false);
      const onPointerUp = () => cleanupSession(true);
      const onPointerCancel = () => cleanupSession(false);

      activeSessionCleanup = cancelActive;
      window.addEventListener("pointermove", onPointerMove, { passive: false });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerCancel);

      if (isHandlePress) {
        if (startEvent.cancelable) {
          startEvent.preventDefault();
        }
        beginDragSession(startX, startY);
      } else if (isTouchPointer) {
        // Hybrid mobile lift: 200ms hold starts drag while quick swipe scrolls the page.
        touchLiftTimer = window.setTimeout(() => {
          touchLiftTimer = null;
          beginDragSession(startX, startY);
        }, 200);
      }
    });
  });

  return () => {
    isDisposed = true;
    if (typeof activeSessionCleanup === "function") {
      activeSessionCleanup();
    }
  };
}
