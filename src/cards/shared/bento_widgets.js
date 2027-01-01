/**
 * Shared Bento grid layout CSS, sizing balancer, and inline live-widget renderers
 * for Home ("Right now" in mj-quick-launcher-card) and More ("Explore" in mj-nav-tile-card).
 *
 * Strictly adheres to Native Plus design tokens, Light/Dark theme compatibility,
 * inner-button <ha-ripple> suppression, and prefers-reduced-motion.
 */

import { getNativeSliderCss, getSoundIndicatorCss } from "./card_styles.js";
import { escapeHtml } from "./ui_helpers.js";

export const BENTO_VALID_SIZES = ["auto", "1x1", "2x1", "1x2", "2x2"];
export const BENTO_VALID_PACKING_MODES = ["off", "smart", "strict"];

const SPARKLINE_LEVEL_COLORS = {
  low: "var(--success-color, #4caf50)",
  medium: "var(--warning-color, #ff9800)",
  high: "var(--error-color, #f44336)",
  extreme: "var(--purple-color, #ab47bc)",
};

/**
 * Normalizes a requested Bento tile size token.
 *
 * @param {string|null|undefined} rawSize - Requested size ("auto", "1x1", "2x1", "1x2", "2x2").
 * @returns {string} Validated size token ("auto" fallback).
 */
export function normalizeBentoSize(rawSize) {
  const cleaned = String(rawSize || "").trim().toLowerCase();
  return BENTO_VALID_SIZES.includes(cleaned) ? cleaned : "auto";
}

/**
 * Normalizes a Bento grid packing mode token.
 *
 * @param {string|null|undefined} rawMode - Requested packing mode ("off", "smart", "strict").
 * @param {string} [fallback="smart"] - Default fallback when empty or unrecognized.
 * @returns {"off"|"smart"|"strict"} Validated packing mode.
 */
export function normalizeBentoPackingMode(rawMode, fallback = "smart") {
  const cleaned = String(rawMode || "").trim().toLowerCase();
  if (BENTO_VALID_PACKING_MODES.includes(cleaned)) {
    return cleaned;
  }
  return BENTO_VALID_PACKING_MODES.includes(fallback) ? fallback : "smart";
}

function resolveBentoTileSpans(bentoSize, columns, isFullRow = false) {
  const safeColumns = Math.max(1, Number(columns) || 2);
  const size = normalizeBentoSize(bentoSize);
  const wideSpan = isFullRow ? safeColumns : Math.min(2, safeColumns);
  if (size === "2x2") {
    return { colSpan: wideSpan, rowSpan: 2 };
  }
  if (size === "2x1") {
    return { colSpan: wideSpan, rowSpan: 1 };
  }
  if (size === "1x2") {
    return { colSpan: 1, rowSpan: 2 };
  }
  return { colSpan: 1, rowSpan: 1 };
}

/**
 * Simulates CSS Grid `grid-auto-flow: dense` placement on a 2D occupancy grid.
 *
 * @param {Array<{ bentoSize?: string, bentoFullRow?: boolean }>} items - Tile entries.
 * @param {number} [columns=2] - Number of grid columns (2 for phone/sidebar/Explore, 4 for tablet).
 * @returns {{
 *   placements: Array<{ index: number, row: number, col: number, colSpan: number, rowSpan: number }>,
 *   occupied: Array<Array<number>>,
 *   totalRows: number,
 *   holes: Array<{ row: number, col: number }>
 * }}
 */
export function simulateDenseBentoPlacement(items, columns = 2) {
  const safeColumns = Math.max(1, Number(columns) || 2);
  const occupied = [];
  const placements = [];

  const ensureRows = (requiredRows) => {
    while (occupied.length < requiredRows) {
      occupied.push(new Array(safeColumns).fill(-1));
    }
  };

  const canPlaceAt = (startRow, startCol, colSpan, rowSpan) => {
    if (startCol + colSpan > safeColumns) {
      return false;
    }
    ensureRows(startRow + rowSpan);
    for (let rowOffset = 0; rowOffset < rowSpan; rowOffset += 1) {
      for (let colOffset = 0; colOffset < colSpan; colOffset += 1) {
        if (occupied[startRow + rowOffset][startCol + colOffset] !== -1) {
          return false;
        }
      }
    }
    return true;
  };

  const safeItems = Array.isArray(items) ? items : [];
  for (let itemIndex = 0; itemIndex < safeItems.length; itemIndex += 1) {
    const entry = safeItems[itemIndex];
    const { colSpan, rowSpan } = resolveBentoTileSpans(
      entry?.bentoSize || "1x1",
      safeColumns,
      Boolean(entry?.bentoFullRow)
    );

    let placedRow = 0;
    let placedCol = 0;
    let didPlace = false;

    for (let row = 0; !didPlace; row += 1) {
      for (let col = 0; col <= safeColumns - colSpan; col += 1) {
        if (canPlaceAt(row, col, colSpan, rowSpan)) {
          placedRow = row;
          placedCol = col;
          didPlace = true;
          break;
        }
      }
    }

    for (let rowOffset = 0; rowOffset < rowSpan; rowOffset += 1) {
      for (let colOffset = 0; colOffset < colSpan; colOffset += 1) {
        occupied[placedRow + rowOffset][placedCol + colOffset] = itemIndex;
      }
    }

    placements.push({
      index: itemIndex,
      row: placedRow,
      col: placedCol,
      colSpan,
      rowSpan,
    });
  }

  let totalRows = occupied.length;
  while (totalRows > 0 && occupied[totalRows - 1].every((cell) => cell === -1)) {
    totalRows -= 1;
  }

  const holes = [];
  for (let row = 0; row < totalRows; row += 1) {
    for (let col = 0; col < safeColumns; col += 1) {
      if (occupied[row][col] === -1) {
        holes.push({ row, col });
      }
    }
  }

  return { placements, occupied, totalRows, holes };
}

function collectGapClosingCandidates(items, simulation, columns, allowUserSized) {
  const { occupied, totalRows, holes } = simulation;
  const candidateMap = new Map();

  const registerCandidate = (index, nextSize, nextFullRow, priority) => {
    const item = items[index];
    if (!item) {
      return;
    }
    if (item.isUserSized && !allowUserSized) {
      return;
    }
    const currentSize = normalizeBentoSize(item.bentoSize);
    const currentFullRow = Boolean(item.bentoFullRow);
    if (nextSize === currentSize && nextFullRow === currentFullRow) {
      return;
    }
    const key = `${index}:${nextSize}:${nextFullRow ? 1 : 0}`;
    const existing = candidateMap.get(key);
    if (!existing || priority < existing.priority) {
      candidateMap.set(key, { index, nextSize, nextFullRow, priority });
    }
  };

  const earliestHoleRow = holes.reduce(
    (minRow, hole) => (hole.row < minRow ? hole.row : minRow),
    totalRows
  );
  const { placements } = simulation;

  for (const hole of holes) {
    const { row, col } = hole;

    // 1. Vertical neighbors directly above or below the hole in the same column:
    //    - Stretch 1x1 -> 1x2 (pairs cleanly beside a 1x2 tile at compact height)
    //    - Stretch 2x1 -> 2x2 (4-column tablet: pairs cleanly beside a 2x2 tile)
    for (const neighborRow of [row - 1, row + 1]) {
      if (neighborRow < 0 || neighborRow >= totalRows) {
        continue;
      }
      const neighborIndex = occupied[neighborRow][col];
      if (neighborIndex === -1) {
        continue;
      }
      const neighborSize = normalizeBentoSize(items[neighborIndex]?.bentoSize);
      if (neighborSize === "1x1") {
        registerCandidate(neighborIndex, "1x2", false, 2);
      } else if (neighborSize === "2x1" && !items[neighborIndex]?.bentoFullRow) {
        registerCandidate(neighborIndex, "2x2", false, 4);
      }
    }

    // 2. Horizontal neighbors on the same row:
    //    - Expand 1x1 -> 2x1 (preferred when closing a same-row gap such as a trailing odd 1x1)
    //    - In 4-column grids, promote a dangling 2x1/2x2 to full row width before stretching an upper row
    //    - Expand 1x2 -> 2x2 (works for any 1x2 tile when unpaired)
    const seenRowNeighbors = new Set();
    for (let neighborCol = 0; neighborCol < columns; neighborCol += 1) {
      if (neighborCol === col) {
        continue;
      }
      const neighborIndex = occupied[row][neighborCol];
      if (neighborIndex === -1 || seenRowNeighbors.has(neighborIndex)) {
        continue;
      }
      seenRowNeighbors.add(neighborIndex);
      const neighborItem = items[neighborIndex];
      const neighborSize = normalizeBentoSize(neighborItem?.bentoSize);
      if (neighborSize === "1x1") {
        registerCandidate(neighborIndex, "2x1", false, 1);
      } else if (neighborSize === "1x2") {
        registerCandidate(neighborIndex, "2x2", false, 5);
      } else if (
        columns > 2 &&
        (neighborSize === "2x1" || neighborSize === "2x2") &&
        !neighborItem?.bentoFullRow
      ) {
        registerCandidate(neighborIndex, neighborSize, true, 3);
      }
    }
  }

  // 3. Bidirectional Auto-tile adaptation (higher priority numbers so natural expansions stay
  //    preferred first, while enabling gap-free packing beside user-locked 1x2 / 1x1 / 2x1 tiles):
  //    - Convert Auto 2x1 -> 1x2 (preserves 2-cell area while slotting cleanly beside a locked 1x2)
  //    - Convert Auto 2x2 -> 1x2 (keeps tall layout while pairing beside a locked 1x2)
  //    - Compact Auto 2x1 -> 1x1 (slides into a 1-column gap beside a locked 1x1 or 1x2)
  //    - Compact Auto 1x2 -> 1x1 (removes an unpaired Auto 1x2 overhang when nothing can pair it)
  //    In Pass 1 (`!allowUserSized`), also consider Auto tiles in rows above `earliestHoleRow`
  //    (prioritized closest to the hole first) so an Auto tile above a bottom-row user-locked
  //    `1x2` can adapt to pair with it instead of falling through to Pass 2 and overriding the lock.
  for (const placement of placements) {
    const item = items[placement.index];
    if (!item || (item.isUserSized && !allowUserSized)) {
      continue;
    }
    const isAboveEarliestHole = placement.row < earliestHoleRow;
    if (isAboveEarliestHole && allowUserSized) {
      continue;
    }
    const aboveHolePenalty = isAboveEarliestHole
      ? 10 + Math.min(8, earliestHoleRow - placement.row)
      : 0;
    const size = normalizeBentoSize(item.bentoSize);
    if (size === "2x1") {
      registerCandidate(placement.index, "1x2", false, 6 + aboveHolePenalty);
      registerCandidate(placement.index, "1x1", false, 7 + aboveHolePenalty);
    } else if (size === "2x2") {
      registerCandidate(placement.index, "1x2", false, 7 + aboveHolePenalty);
      registerCandidate(placement.index, "2x1", false, 8 + aboveHolePenalty);
    } else if (size === "1x2") {
      registerCandidate(placement.index, "1x1", false, 9 + aboveHolePenalty);
    } else if (size === "1x1" && isAboveEarliestHole) {
      registerCandidate(placement.index, "1x2", false, 8 + aboveHolePenalty);
    }
  }

  return Array.from(candidateMap.values());
}

function findTwoStepGapClosingMove(items, currentSim, columns, allowUserSized) {
  const firstStepCandidates = collectGapClosingCandidates(items, currentSim, columns, allowUserSized)
    .sort((a, b) => a.priority - b.priority || b.index - a.index)
    .slice(0, 14);

  let bestPair = null;

  for (const step1 of firstStepCandidates) {
    const item1 = items[step1.index];
    const prevSize1 = item1.bentoSize;
    const prevFullRow1 = item1.bentoFullRow;
    item1.bentoSize = step1.nextSize;
    item1.bentoFullRow = step1.nextFullRow;

    const midSim = simulateDenseBentoPlacement(items, columns);
    const secondStepCandidates = collectGapClosingCandidates(items, midSim, columns, allowUserSized)
      .sort((a, b) => a.priority - b.priority || b.index - a.index)
      .slice(0, 14);

    for (const step2 of secondStepCandidates) {
      if (step2.index === step1.index) {
        continue;
      }
      const item2 = items[step2.index];
      const prevSize2 = item2.bentoSize;
      const prevFullRow2 = item2.bentoFullRow;
      item2.bentoSize = step2.nextSize;
      item2.bentoFullRow = step2.nextFullRow;

      const finalSim = simulateDenseBentoPlacement(items, columns);

      item2.bentoSize = prevSize2;
      item2.bentoFullRow = prevFullRow2;

      if (finalSim.holes.length >= currentSim.holes.length) {
        continue;
      }

      const combinedScore = {
        step1,
        step2,
        holes: finalSim.holes.length,
        totalRows: finalSim.totalRows,
        prioritySum: step1.priority + step2.priority,
        maxIndex: Math.max(step1.index, step2.index),
      };

      if (
        !bestPair ||
        combinedScore.holes < bestPair.holes ||
        (combinedScore.holes === bestPair.holes &&
          (combinedScore.prioritySum < bestPair.prioritySum ||
            (combinedScore.prioritySum === bestPair.prioritySum &&
              (combinedScore.totalRows < bestPair.totalRows ||
                (combinedScore.totalRows === bestPair.totalRows &&
                  combinedScore.maxIndex > bestPair.maxIndex)))))
      ) {
        bestPair = combinedScore;
      }
    }

    item1.bentoSize = prevSize1;
    item1.bentoFullRow = prevFullRow1;
  }

  return bestPair;
}

function runGapClosingPass(items, columns, allowUserSized) {
  const maxIterations = Math.max(8, items.length * 3);

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    const currentSim = simulateDenseBentoPlacement(items, columns);
    if (currentSim.holes.length === 0) {
      return true;
    }

    const candidates = collectGapClosingCandidates(items, currentSim, columns, allowUserSized);
    if (candidates.length === 0) {
      return false;
    }

    let bestMove = null;

    for (const candidate of candidates) {
      const targetItem = items[candidate.index];
      const prevSize = targetItem.bentoSize;
      const prevFullRow = targetItem.bentoFullRow;

      targetItem.bentoSize = candidate.nextSize;
      targetItem.bentoFullRow = candidate.nextFullRow;
      const nextSim = simulateDenseBentoPlacement(items, columns);

      targetItem.bentoSize = prevSize;
      targetItem.bentoFullRow = prevFullRow;

      if (nextSim.holes.length >= currentSim.holes.length) {
        continue;
      }

      const moveScore = {
        candidate,
        holes: nextSim.holes.length,
        totalRows: nextSim.totalRows,
        priority: candidate.priority,
        itemIndex: candidate.index,
      };

      if (!bestMove) {
        bestMove = moveScore;
        continue;
      }

      // Prefer strictly fewer remaining holes -> smaller priority number (natural expansion before
      // Auto re-shaping) -> fewer total rows -> tiles closer to the end.
      const isBetter =
        moveScore.holes < bestMove.holes ||
        (moveScore.holes === bestMove.holes &&
          (moveScore.priority < bestMove.priority ||
            (moveScore.priority === bestMove.priority &&
              (moveScore.totalRows < bestMove.totalRows ||
                (moveScore.totalRows === bestMove.totalRows &&
                  moveScore.itemIndex > bestMove.itemIndex)))));

      if (isBetter) {
        bestMove = moveScore;
      }
    }

    if (bestMove) {
      const chosen = items[bestMove.candidate.index];
      chosen.bentoSize = bestMove.candidate.nextSize;
      chosen.bentoFullRow = bestMove.candidate.nextFullRow;
      continue;
    }

    // Bounded 2-step lookahead fallback when two Auto tiles must cooperate to close a pocket.
    const twoStep = findTwoStepGapClosingMove(items, currentSim, columns, allowUserSized);
    if (!twoStep) {
      return false;
    }
    items[twoStep.step1.index].bentoSize = twoStep.step1.nextSize;
    items[twoStep.step1.index].bentoFullRow = twoStep.step1.nextFullRow;
    items[twoStep.step2.index].bentoSize = twoStep.step2.nextSize;
    items[twoStep.step2.index].bentoFullRow = twoStep.step2.nextFullRow;
  }

  return simulateDenseBentoPlacement(items, columns).holes.length === 0;
}

/**
 * Balances Bento tile sizes in a 2-column (phone/sidebar/Explore) or 4-column (tablet) dense grid
 * so unpaired tiles do not leave stray empty cells.
 *
 * Packing modes:
 * - `"off"`: Leaves all sizes untouched.
 * - `"smart"` (default): Closes gaps using Auto-sized tiles only (never alters `isUserSized` tiles).
 * - `"strict"`: Runs `"smart"` first, then temporarily expands user-locked tiles if gaps remain.
 *
 * @param {Array<{ bentoSize: string, bentoFullRow?: boolean, isUserSized?: boolean }>} items - Resolved items.
 * @param {{ columns?: number, packingMode?: "off"|"smart"|"strict" }} [options={}] - Packing options.
 * @returns {Array<Object>} Balanced items (mutated in-place and returned).
 */
export function balanceBentoGridSizes(items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    return items;
  }

  for (const item of items) {
    if (item && typeof item === "object") {
      item.bentoFullRow = false;
    }
  }

  const packingMode = normalizeBentoPackingMode(options?.packingMode, "smart");
  if (packingMode === "off") {
    return items;
  }

  const columns = Math.max(1, Number(options?.columns) || 2);

  // Pass 1: Close gaps using Auto-sized tiles only.
  const isFlushAfterAutoPass = runGapClosingPass(items, columns, false);

  // Pass 2 (strict mode only): Close any remaining gaps by temporarily expanding user-locked tiles.
  if (!isFlushAfterAutoPass && packingMode === "strict") {
    runGapClosingPass(items, columns, true);
  }

  return items;
}

/**
 * Shared CSS rules for Bento tile sizing (`1x1`, `2x1`, `1x2`, `2x2`), inline mini-widgets,
 * and nested button ripple isolation across both Right now and Explore grids.
 *
 * @param {Object} [options={}] - Selector and sizing overrides.
 * @returns {string} CSS rules.
 */
export function getBentoWidgetsCss(options = {}) {
  const tileSelector = options.tileSelector || ".launcher-tile";
  const desktopTallMinHeight = options.desktopTallMinHeight || "120px";
  const mobileTallMinHeight = options.mobileTallMinHeight || "104px";

  return `
    /* Bento packing mode override: sequential row flow when dense packing is turned off */
    .is-packing-off {
      grid-auto-flow: row !important;
    }

    /* Bento multi-size span modifiers (2-column dense grid) */
    ${tileSelector}.bento-2x1,
    ${tileSelector}.bento-2x2,
    ${tileSelector}.bento-full-row {
      grid-column: 1 / -1;
    }
    ${tileSelector}.bento-1x2,
    ${tileSelector}.bento-2x2 {
      grid-row: span 2;
      min-height: ${desktopTallMinHeight};
      height: 100%;
      flex-direction: column;
      align-items: stretch;
      justify-content: space-between;
      gap: 8px;
      padding: 12px;
    }
    @container (max-width: 420px) {
      ${tileSelector}.bento-1x2,
      ${tileSelector}.bento-2x2 {
        min-height: ${mobileTallMinHeight};
        padding: 10px 11px;
        gap: 6px;
      }
    }

    /* Suppress parent card ripple when interacting with nested inline action buttons or volume sliders */
    ${tileSelector}:has(.bento-inline-action:hover, .mj-slider-track:hover) > ha-ripple,
    ${tileSelector}:has(.bento-inline-action:active, .mj-slider-track:active) > ha-ripple {
      opacity: 0 !important;
      pointer-events: none;
    }
    ${tileSelector}:has(.bento-inline-action:active, .mj-slider-track:active) {
      transform: none;
    }

    .bento-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }
    .bento-top-left {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .bento-metric-block {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 2px;
    }
    /* Unified 3-step Native Home Assistant typography scale across all Bento sizes:
       1. Primary title / metric: 14px (weight 500 for names/phrases, 600 + tabular-nums for numeric metrics)
       2. Secondary / row text:   12px (weight 400 for subtitles, 500 for row labels)
       3. Pills / badges / meta:  11px (weight 600) */
    .bento-kpi {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.22;
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bento-kpi.compact {
      font-size: 14px;
      line-height: 1.22;
    }
    .bento-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 1.22;
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bento-label {
      font-size: 14px;
      font-weight: 500;
      line-height: 1.22;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bento-sub {
      font-size: 12px;
      font-weight: 400;
      line-height: 1.25;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bento-alert-desc {
      margin: 0;
      font-size: 12px;
      font-weight: 400;
      line-height: 1.38;
      color: var(--primary-text-color);
      opacity: 0.86;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .bento-pill-tag {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      height: 24px;
      padding: 0 9px;
      box-sizing: border-box;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
      white-space: nowrap;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
      --mdc-icon-size: 14px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
      color: var(--secondary-text-color);
    }
    .bento-pill-tag:has(> ha-icon:first-child),
    .bento-pill-tag:has(> .bento-live-dot:first-child) {
      padding: 0 9px 0 7px;
    }
    .bento-pill-tag > ha-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .bento-pill-tag > span:not(.bento-live-dot):not(.mj-sound-bars) {
      display: inline-block;
      line-height: 1.2;
      transform: translateY(0.5px);
    }

    /* Grouped bottom stack (e.g. Lights KPI + brightness bar aligned with adjacent 1x2 tiles) */
    .bento-bottom-stack {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
      min-width: 0;
    }

    /* Media title paired with non-shrinking sound indicator bars */
    .bento-title-with-bars {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .bento-title-with-bars > .mj-sound-bars {
      flex-shrink: 0;
    }
    .bento-title-with-bars > span:last-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }

    /* Inline action buttons inside Bento tiles (e.g. Play/Pause, Next, Turn off all) */
    .bento-actions-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .bento-inline-action {
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      appearance: none;
      border: 1px solid rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.18);
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.11);
      color: var(--primary-text-color);
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      -webkit-tap-highlight-color: transparent;
      transition: transform 90ms ease, background-color 140ms ease, border-color 140ms ease;
    }
    .bento-inline-action > ha-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .bento-inline-action.variant-pill {
      height: 28px;
      padding: 0 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
      white-space: nowrap;
      --mdc-icon-size: 15px;
      align-self: center;
      flex-shrink: 0;
    }
    .bento-inline-action.variant-pill:has(> ha-icon) {
      padding: 0 12px 0 9px;
    }
    .bento-inline-action.variant-pill > span {
      display: inline-block;
      line-height: 1.2;
      transform: translateY(0.5px);
    }
    .bento-inline-action.variant-icon {
      width: 34px;
      height: 34px;
      padding: 0;
      border-radius: 50%;
      --mdc-icon-size: 18px;
    }
    .bento-inline-action.variant-icon.primary {
      background: var(--bento-accent-bg, rgba(var(--rgb-primary-color, 3, 169, 244), 0.18));
      border-color: var(--bento-accent-border, rgba(var(--rgb-primary-color, 3, 169, 244), 0.34));
      color: var(--bento-accent-fg, var(--primary-color, #03a9f4));
    }
    .bento-inline-action:active {
      transform: scale(0.94);
    }
    .bento-inline-action:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }

    /* Media 2x2 hero artwork, multi-player deck & progress bar */
    .bento-media-stage {
      display: flex;
      align-items: center;
      gap: 11px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .bento-media-art {
      width: 50px;
      height: 50px;
      border-radius: 10px;
      overflow: hidden;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bento-accent-bg, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1));
      color: var(--bento-accent-fg, var(--primary-text-color));
      --mdc-icon-size: 24px;
    }
    .bento-media-art.compact {
      width: 38px;
      height: 38px;
      border-radius: 8px;
      --mdc-icon-size: 20px;
    }
    .bento-media-art.mini {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      --mdc-icon-size: 17px;
    }
    .bento-media-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .bento-media-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1 1 auto;
      gap: 2px;
    }
    .bento-media-hero-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      min-width: 0;
    }
    .bento-media-hero-identity {
      display: flex;
      align-items: center;
      gap: 11px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .bento-media-art.hero {
      width: 46px;
      height: 46px;
      border-radius: 11px;
      --mdc-icon-size: 23px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
    }
    .bento-media-hero-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 1.22;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    .bento-media-hero-bottom {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
      min-width: 0;
    }
    .bento-media-volume-row {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      min-width: 0;
    }
    .bento-media-volume-row .bento-inline-action.variant-icon {
      width: 32px;
      height: 32px;
      --mdc-icon-size: 17px;
    }
    .bento-media-volume-row .bento-inline-action.is-muted {
      background: rgba(var(--rgb-error-color, 244, 67, 54), 0.18);
      color: var(--error-color, #ef5350);
    }
    .bento-media-vol-static {
      width: 24px;
      height: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
      --mdc-icon-size: 17px;
      flex-shrink: 0;
    }
    .bento-media-vol-pct {
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
      min-width: 32px;
      text-align: right;
      flex-shrink: 0;
    }
    ${getNativeSliderCss({
      defaultHeight: "32px",
      compactHeight: "30px",
      accentVar: "var(--green-color, var(--success-color, #4caf50))",
      accentRgbVar: "var(--rgb-green-color, 76, 175, 80)",
      borderRadius: "10px",
    })}
    .bento-media-step-row {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
    }
    .bento-media-transport-group {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .bento-media-deck {
      display: flex;
      flex-direction: column;
      gap: 7px;
      width: 100%;
      min-width: 0;
      flex: 1 1 auto;
      justify-content: center;
    }
    .bento-media-row {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }
    .bento-media-row-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1 1 auto;
      gap: 1px;
    }
    .bento-media-progress-track {
      width: 100%;
      height: 3px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.14);
      overflow: hidden;
      flex-shrink: 0;
    }
    .bento-media-progress-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--bento-accent-fg, var(--success-color, #4caf50));
      transition: width 300ms linear;
    }

    /* Compact 2x1 right-side inline sparkline / action layout */
    .bento-2x1-row {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-width: 0;
    }
    .bento-2x1-spark {
      width: 82px;
      flex-shrink: 0;
    }
    .bento-2x1-spark .bento-sparkline-svg {
      height: 24px;
    }

    /* Energy inline mini-sparkline */
    .bento-sparkline-wrap {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .bento-sparkline-svg {
      width: 100%;
      height: 30px;
      display: block;
      overflow: visible;
    }

    /* Calendar multi-row agenda inside 2x2 tiles */
    .bento-agenda-list {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1 1 auto;
      gap: 5px;
      width: 100%;
      min-width: 0;
    }
    .bento-agenda-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
      font-size: 12px;
      line-height: 1.25;
    }
    .bento-agenda-left {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .bento-agenda-bar {
      width: 3px;
      height: 12px;
      border-radius: 999px;
      flex-shrink: 0;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.25);
    }
    .bento-agenda-bar.is-now {
      background: var(--primary-color, #03a9f4);
    }
    .bento-agenda-bar.is-today {
      background: var(--purple-color, #ab47bc);
    }
    .bento-agenda-title {
      color: var(--primary-text-color);
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    .bento-agenda-when {
      color: var(--secondary-text-color);
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }
    .bento-agenda-when.is-now {
      color: var(--primary-color, #03a9f4);
      font-weight: 600;
    }

    /* Vehicle battery progress bar */
    .bento-battery-wrap {
      display: flex;
      flex-direction: column;
      gap: 5px;
      width: 100%;
    }
    .bento-battery-meta {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }
    .bento-battery-track {
      position: relative;
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.16);
      overflow: hidden;
    }
    .bento-battery-fill {
      position: relative;
      height: 100%;
      border-radius: 999px;
      overflow: hidden;
      transition: width 260ms var(--mj-ease-standard, ease);
    }
    .bento-battery-fill.is-charging::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.36) 50%,
        transparent 100%
      );
      animation: mjChargingShimmer 2s ease-in-out infinite;
    }
    .bento-battery-limit {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: var(--ha-card-background, var(--card-background-color));
      opacity: 0.85;
      pointer-events: none;
    }

    /* Native Plus subtle state micro-animations (calm, GPU-composited, reduced-motion safe) */
    @keyframes mjFlameBreath {
      0%, 100% {
        transform: scale(1);
        opacity: 0.92;
      }
      50% {
        transform: scale(1.08);
        opacity: 1;
      }
    }
    @keyframes mjLiveDotPulse {
      0%, 100% {
        opacity: 0.55;
        transform: scale(0.92);
      }
      50% {
        opacity: 1;
        transform: scale(1.16);
      }
    }
    @keyframes mjRainPulse {
      0%, 100% {
        transform: translateY(0);
        opacity: 0.92;
      }
      50% {
        transform: translateY(1.5px);
        opacity: 1;
      }
    }
    @keyframes mjApplianceGlide {
      0%, 100% {
        transform: translateX(-1.5px);
      }
      50% {
        transform: translateX(1.5px);
      }
    }
    @keyframes mjIconSoftPulse {
      0%, 100% {
        transform: scale(1);
        opacity: 0.88;
      }
      50% {
        transform: scale(1.07);
        opacity: 1;
      }
    }
    @keyframes mjBadgeSoftGlow {
      0%, 100% {
        opacity: 0.16;
        transform: scale(0.96);
      }
      50% {
        opacity: 0.42;
        transform: scale(1.06);
      }
    }
    ${getSoundIndicatorCss(".mj-sound-bars")}
    .bento-icon-flame ha-icon {
      animation: mjFlameBreath 2.8s ease-in-out infinite;
    }
    .bento-icon-fan {
      font-size: 0;
      line-height: 0;
    }
    .bento-icon-fan ha-icon {
      --ha-icon-display: block;
      display: block;
      width: var(--mdc-icon-size, 20px);
      height: var(--mdc-icon-size, 20px);
      font-size: 0;
      line-height: 0;
      transform-origin: center center;
      animation: mjSpin 3.4s linear infinite;
    }
    .bento-icon-rain ha-icon {
      animation: mjRainPulse 2.4s ease-in-out infinite;
    }
    .bento-icon-glide ha-icon {
      animation: mjApplianceGlide 2.6s ease-in-out infinite;
    }
    .bento-icon-pulse ha-icon {
      animation: mjIconSoftPulse 2.4s ease-in-out infinite;
    }
    .bento-icon-glow {
      position: relative;
    }
    .bento-icon-glow::before {
      content: "";
      position: absolute;
      inset: -3px;
      border-radius: 50%;
      background: var(--bento-accent-bg, rgba(var(--rgb-primary-color, 3, 169, 244), 0.18));
      pointer-events: none;
      animation: mjBadgeSoftGlow 3.4s ease-in-out infinite;
    }
    .bento-live-dot {
      display: block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
      align-self: center;
      background: var(--primary-color, #03a9f4);
      animation: mjLiveDotPulse 2.2s ease-in-out infinite;
    }
    .bento-live-dot.is-red {
      background: var(--error-color, #f44336);
    }
    .bento-live-dot.is-orange {
      background: var(--warning-color, #ff9800);
    }
    .bento-live-dot.is-blue {
      background: var(--info-color, #03a9f4);
    }
    .bento-live-dot.is-green {
      background: var(--success-color, #4caf50);
    }
    .bento-live-dot.is-muted {
      background: rgba(var(--rgb-primary-text-color, 180, 180, 180), 0.45);
      animation: none;
    }

    /* Subtle Native Plus semantic wash on active/tall Bento tiles */
    ${tileSelector}.bento-tinted {
      background:
        linear-gradient(145deg, var(--bento-wash, var(--bento-accent-bg, rgba(3, 169, 244, 0.1))) 0%, transparent 72%),
        var(--ha-card-background, var(--card-background-color));
    }

    /* Sparkline axis labels under 2x2 Electricity graph */
    .bento-sparkline-axis {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 10.5px;
      font-weight: 500;
      line-height: 1;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
      opacity: 0.85;
    }

    /* Compact status / breakdown chips row inside 2x2 Bento tiles */
    .bento-chip-row {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 5px;
      width: 100%;
      min-width: 0;
      overflow: hidden;
    }
    .bento-mini-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      height: 24px;
      padding: 0 9px;
      box-sizing: border-box;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
      white-space: nowrap;
      max-width: 100%;
      min-width: 0;
      flex-shrink: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      --mdc-icon-size: 14px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .bento-mini-chip:has(> ha-icon:first-child),
    .bento-mini-chip:has(> .bento-live-dot:first-child) {
      padding: 0 9px 0 7px;
    }
    .bento-mini-chip > ha-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .bento-mini-chip.is-overflow {
      flex-shrink: 0;
    }
    .bento-mini-chip > span:not(.bento-live-dot) {
      display: block;
      line-height: 1.2;
      transform: translateY(0.5px);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }

    /* Stacked scannable status rows for System & Alerts 1x2 / 2x2 tiles */
    .bento-status-rows {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1 1 auto;
      gap: 5px;
      width: 100%;
      min-width: 0;
    }
    .bento-status-rows.is-dense {
      gap: 3px;
    }
    .bento-status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 4px 8px;
      border-radius: 8px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
      min-width: 0;
    }
    .bento-status-rows.is-dense .bento-status-row {
      padding: 2.5px 7px;
      border-radius: 7px;
    }
    .bento-status-row-left {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      flex: 1 1 auto;
      font-size: 12px;
      font-weight: 500;
      color: var(--primary-text-color);
      --mdc-icon-size: 14px;
    }
    .bento-status-row-left > span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .bento-status-row-left.tone-green ha-icon {
      color: var(--success-color, #4caf50);
    }
    .bento-status-row-left.tone-red ha-icon {
      color: var(--error-color, #f44336);
    }
    .bento-status-row-left.tone-orange ha-icon {
      color: var(--warning-color, #ff9800);
    }
    .bento-status-row-left.tone-blue ha-icon {
      color: var(--info-color, #03a9f4);
    }
    .bento-status-row-left.tone-amber ha-icon {
      color: var(--state-light-active-color, #ffc107);
    }
    .bento-status-row-count {
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }
    .bento-mini-chip.tone-green {
      background: rgba(var(--rgb-success-color, 76, 175, 80), 0.16);
      color: var(--success-color, #4caf50);
    }
    .bento-mini-chip.tone-amber {
      background: rgba(var(--rgb-state-light-color, 255, 193, 7), 0.18);
      color: var(--state-light-active-color, #ffc107);
    }
    .bento-mini-chip.tone-orange {
      background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.16);
      color: var(--warning-color, #ff9800);
    }
    .bento-mini-chip.tone-red {
      background: rgba(var(--rgb-error-color, 244, 67, 54), 0.16);
      color: var(--error-color, #f44336);
    }
    .bento-mini-chip.tone-blue {
      background: rgba(var(--rgb-info-color, 3, 169, 244), 0.16);
      color: var(--info-color, #03a9f4);
    }

    /* Live Camera snapshot thumbnails in 1x2 / 2x2 Bento tiles */
    .bento-cam-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
      width: 100%;
      flex: 1 1 auto;
      min-height: 62px;
    }
    .bento-cam-grid.is-single {
      grid-template-columns: 1fr;
    }
    .bento-cam-thumb {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12);
      min-height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
      --mdc-icon-size: 22px;
    }
    .bento-cam-thumb img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .bento-cam-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      --mdc-icon-size: 16px;
    }
    .bento-cam-title ha-icon {
      color: var(--bento-accent-fg, var(--secondary-text-color));
      flex-shrink: 0;
    }
    .bento-cam-overlay {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 12px 7px 5px;
      background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.64) 100%);
      display: flex;
      align-items: center;
      gap: 5px;
      color: #ffffff;
      font-size: 10.5px;
      font-weight: 500;
      line-height: 1;
    }
    .bento-cam-overlay .bento-live-dot {
      margin-top: -1px;
    }
    .bento-cam-overlay > span:last-child {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
      line-height: 1;
    }

    /* Interactive to-do checklist rows in 1x2 / 2x2 tiles */
    .bento-todo-list {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1 1 auto;
      gap: 3px;
      width: 100%;
      min-width: 0;
    }
    @keyframes bentoTodoCheckPop {
      0% { transform: scale(0.8); }
      55% { transform: scale(1.18); }
      100% { transform: scale(1); }
    }
    @keyframes bentoTodoStrikeDraw {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }
    .bento-todo-row {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      font-size: 12px;
      line-height: 1.25;
      color: var(--primary-text-color);
      transition: opacity 180ms ease;
    }
    .bento-todo-row.is-completing {
      opacity: 0.55;
      pointer-events: none;
    }
    .bento-todo-check {
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      flex-shrink: 0;
      --mdc-icon-size: 16px;
      transition: color 140ms ease, background-color 140ms ease;
    }
    .bento-todo-check ha-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .bento-todo-check:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
    }
    .bento-todo-check.is-checked {
      color: var(--primary-color, #03a9f4);
    }
    .bento-todo-check.is-check-pop ha-icon {
      animation: bentoTodoCheckPop 260ms cubic-bezier(0.2, 0, 0, 1);
    }
    .bento-todo-row-text {
      position: relative;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
      flex: 0 1 auto;
      max-width: 100%;
    }
    .bento-todo-row.is-completing .bento-todo-row-text {
      color: var(--secondary-text-color);
    }
    .bento-todo-row.is-completing .bento-todo-row-text::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      top: 52%;
      height: 1.5px;
      background: currentColor;
      transform-origin: left center;
      animation: bentoTodoStrikeDraw 220ms cubic-bezier(0.2, 0, 0, 1) forwards;
    }

    /* Compact 4-hour mini-forecast strip inside 2x2 Weather & Rain tiles */
    .bento-weather-hero-line {
      display: flex;
      align-items: baseline;
      gap: 7px;
      min-width: 0;
    }
    .bento-weather-meta-line {
      font-size: 12px;
      font-weight: 400;
      line-height: 1.25;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bento-weather-hourly {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 5px;
      width: 100%;
      min-width: 0;
    }
    .bento-weather-hour {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 5px 2px;
      border-radius: 9px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.055);
      min-width: 0;
      overflow: hidden;
    }
    .bento-weather-hour.is-wet {
      background: rgba(var(--rgb-info-color, 3, 169, 244), 0.13);
    }
    .bento-weather-hour.is-skeleton {
      min-height: 46px;
      gap: 5px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
    }
    .bento-skel-bar,
    .bento-skel-dot {
      display: block;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.14);
      animation: bentoLivePulse 1.8s ease-in-out infinite;
    }
    .bento-skel-bar {
      width: 24px;
      height: 7px;
    }
    .bento-skel-bar.short {
      width: 30px;
      height: 6px;
      opacity: 0.7;
    }
    .bento-skel-dot {
      width: 14px;
      height: 14px;
    }
    .bento-weather-hour-time {
      font-size: 10px;
      font-weight: 500;
      line-height: 1.1;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .bento-weather-hour ha-icon {
      --mdc-icon-size: 16px;
      color: var(--primary-text-color);
    }
    .bento-weather-hour.is-wet ha-icon {
      color: var(--info-color, #03a9f4);
    }
    .bento-weather-hour-temp {
      font-size: 11px;
      font-weight: 600;
      line-height: 1.1;
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .bento-weather-hour-precip {
      font-size: 9.5px;
      font-weight: 600;
      line-height: 1;
      color: var(--info-color, #03a9f4);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    @container (max-width: 380px) {
      .bento-top-left {
        gap: 8px;
      }
    }
    @container (max-width: 340px) {
      .bento-weather-hourly {
        gap: 3px;
      }
      .bento-weather-hour {
        padding: 4px 1px;
      }
    }

    /* Heating room rows inside 1x2 / 2x2 */
    .bento-room-rows {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1 1 auto;
      gap: 4px;
      width: 100%;
      min-width: 0;
    }
    .bento-room-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      line-height: 1.25;
      min-width: 0;
    }
    .bento-room-name {
      color: var(--primary-text-color);
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .bento-room-val {
      color: var(--secondary-text-color);
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }

    /* Custom entity auto-detected trend sparkline, sliders, and interactive option chips */
    .bento-trend-svg {
      width: 100%;
      height: 30px;
      display: block;
      overflow: visible;
    }
    .bento-2x1-spark .bento-trend-svg {
      height: 24px;
    }
    .bento-custom-slider-row {
      display: flex;
      align-items: center;
      width: 100%;
      min-width: 0;
    }
    .bento-custom-slider-row .mj-slider-track {
      --mj-slider-height: var(--feature-height, 42px);
      --mj-slider-radius: var(--control-slider-border-radius, var(--feature-border-radius, 12px));
      --mj-slider-accent: var(--bento-accent-fg, var(--primary-color, #03a9f4));
      --mj-slider-bg: var(--bento-accent-bg, rgba(var(--rgb-primary-color, 3, 169, 244), 0.16));
    }
    .bento-option-chips {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 5px;
      width: 100%;
      min-width: 0;
      overflow: hidden;
    }
    .bento-option-chip {
      position: relative;
      overflow: hidden;
      height: 26px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.16);
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
      color: var(--secondary-text-color);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      text-overflow: ellipsis;
      min-width: 0;
      flex: 0 1 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .bento-option-chip.is-selected {
      background: var(--bento-accent-bg, rgba(var(--rgb-primary-color, 3, 169, 244), 0.18));
      border-color: var(--bento-accent-border, rgba(var(--rgb-primary-color, 3, 169, 244), 0.36));
      color: var(--bento-accent-fg, var(--primary-color, #03a9f4));
    }
    .bento-preheat-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
      padding: 3px 4px;
      box-sizing: border-box;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.07);
    }
    .bento-preheat-controls .bento-inline-action.variant-icon {
      width: 26px;
      height: 26px;
      --mdc-icon-size: 15px;
    }
    .bento-preheat-temp {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    @media (prefers-reduced-motion: reduce) {
      .bento-battery-fill.is-charging::after,
      .bento-icon-flame ha-icon,
      .bento-icon-fan ha-icon,
      .bento-icon-rain ha-icon,
      .bento-icon-glide ha-icon,
      .bento-icon-pulse ha-icon,
      .bento-icon-glow::before,
      .bento-live-dot,
      .bento-skel-bar,
      .bento-skel-dot {
        animation: none !important;
      }
    }
  `;
}

/**
 * Renders a crisp inline SVG bar sparkline for upcoming hourly electricity prices.
 *
 * @param {Array<{ ratio: number, isCurrent?: boolean, isCheapest?: boolean, level?: string }>} slots - Hourly slots.
 * @param {Object} [options={}] - Rendering options ({ ariaLabel }).
 * @returns {string} SVG markup or empty string when insufficient slots.
 */
export function renderEnergySparklineSvg(slots, options = {}) {
  if (!Array.isArray(slots) || slots.length < 2) {
    return "";
  }
  const viewWidth = 140;
  const viewHeight = 30;
  const gap = 2;
  const count = slots.length;
  const barWidth = Math.max(3, (viewWidth - gap * (count - 1)) / count);

  const barsHtml = slots
    .map((slot, index) => {
      const barHeight = Math.max(4, Math.round(slot.ratio * (viewHeight - 3)));
      const x = (index * (barWidth + gap)).toFixed(2);
      const y = (viewHeight - barHeight).toFixed(2);
      const color = SPARKLINE_LEVEL_COLORS[slot.level] || "var(--primary-color, #03a9f4)";
      const opacity = slot.isCurrent ? "1" : slot.isCheapest ? "0.9" : "0.42";
      const strokeAttr = slot.isCurrent
        ? `stroke="var(--primary-text-color)" stroke-width="0.9" stroke-opacity="0.55"`
        : "";
      return `<rect x="${x}" y="${y}" width="${barWidth.toFixed(2)}" height="${barHeight}" rx="2" fill="${color}" fill-opacity="${opacity}" ${strokeAttr} />`;
    })
    .join("");

  const ariaAttr = options.ariaLabel
    ? `role="img" aria-label="${escapeHtml(options.ariaLabel)}"`
    : `aria-hidden="true"`;

  const axisHtml =
    options.axisSummary && options.axisSummary.minText && options.axisSummary.maxText
      ? `
        <div class="bento-sparkline-axis">
          <span>${escapeHtml(options.nowLabel || "Now")}</span>
          <span>${escapeHtml(
            options.axisSummary.cheapestTime
              ? `${options.axisSummary.cheapestTime} · ${options.axisSummary.minText}`
              : options.axisSummary.minText
          )}</span>
          <span>${escapeHtml(options.axisSummary.maxText)}</span>
        </div>
      `
      : "";

  return `
    <div class="bento-sparkline-wrap">
      <svg class="bento-sparkline-svg" viewBox="0 0 ${viewWidth} ${viewHeight}" preserveAspectRatio="none" ${ariaAttr}>
        ${barsHtml}
      </svg>
      ${axisHtml}
    </div>
  `;
}

/**
 * Renders a smooth inline SVG trend sparkline (line + soft gradient area fill) for
 * auto-detected numeric custom sensor tiles in Right now.
 *
 * @param {{ points: Array<number>, minText?: string, maxText?: string, hasVariation?: boolean }} series
 * @param {{ color?: string, showAxis?: boolean, ariaLabel?: string }} [options={}]
 * @returns {string} HTML/SVG markup or empty string when insufficient points.
 */
export function renderEntityTrendSparklineSvg(series, options = {}) {
  const points = Array.isArray(series?.points) ? series.points : [];
  if (points.length < 2) {
    return "";
  }
  const viewWidth = 140;
  const viewHeight = 30;
  const padY = 3;
  const usableHeight = viewHeight - padY * 2;
  const stepX = viewWidth / (points.length - 1);

  const coords = points.map((ratio, index) => {
    const x = Number((index * stepX).toFixed(2));
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    const y = Number((viewHeight - padY - clamped * usableHeight).toFixed(2));
    return { x, y };
  });

  const linePoints = coords.map((pt) => `${pt.x},${pt.y}`).join(" ");
  const areaPath = `M 0,${viewHeight} L ${coords.map((pt) => `${pt.x},${pt.y}`).join(" L ")} L ${viewWidth},${viewHeight} Z`;
  const lastPt = coords[coords.length - 1];
  const strokeColor = options.color || "var(--bento-accent-fg, var(--primary-color, #03a9f4))";
  const ariaAttr = options.ariaLabel
    ? `role="img" aria-label="${escapeHtml(options.ariaLabel)}"`
    : `aria-hidden="true"`;

  const axisHtml =
    options.showAxis && series.minText && series.maxText
      ? `
        <div class="bento-sparkline-axis">
          <span>${escapeHtml(series.minText)}</span>
          <span>${escapeHtml(series.maxText)}</span>
        </div>
      `
      : "";

  return `
    <div class="bento-sparkline-wrap">
      <svg class="bento-trend-svg" viewBox="0 0 ${viewWidth} ${viewHeight}" preserveAspectRatio="none" ${ariaAttr}>
        <path d="${areaPath}" fill="${strokeColor}" fill-opacity="0.14" />
        <polyline points="${linePoints}" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
        <circle cx="${lastPt.x}" cy="${lastPt.y}" r="2.5" fill="${strokeColor}" />
      </svg>
      ${axisHtml}
    </div>
  `;
}

/**
 * Renders 1-3 compact upcoming calendar agenda rows inside a Bento tile.
 *
 * @param {Array<{ summary: string, whenLabel: string, isOngoing?: boolean, isToday?: boolean }>} events - Formatted events.
 * @param {Object} [options={}] - Rendering options ({ maxRows, emptyLabel }).
 * @returns {string} HTML markup for the agenda list.
 */
export function renderCalendarAgendaRowsHtml(events, options = {}) {
  const maxRows = Math.max(1, Number(options.maxRows ?? 3));
  const safeEvents = Array.isArray(events) ? events.slice(0, maxRows) : [];
  if (safeEvents.length === 0) {
    return options.emptyLabel
      ? `<div class="bento-sub">${escapeHtml(options.emptyLabel)}</div>`
      : "";
  }
  return `
    <div class="bento-agenda-list">
      ${safeEvents
        .map((eventItem) => {
          const barClass = eventItem.isOngoing
            ? "is-now"
            : eventItem.isToday
              ? "is-today"
              : "";
          const whenClass = eventItem.isOngoing ? "is-now" : "";
          return `
            <div class="bento-agenda-row">
              <span class="bento-agenda-left">
                ${
                  eventItem.isOngoing
                    ? `<span class="bento-live-dot"></span>`
                    : `<span class="bento-agenda-bar ${barClass}"></span>`
                }
                <span class="bento-agenda-title">${escapeHtml(eventItem.summary)}</span>
              </span>
              <span class="bento-agenda-when ${whenClass}">${escapeHtml(eventItem.whenLabel)}</span>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

/**
 * Renders a compact EV battery bar with optional target charge limit tick and charging shimmer.
 *
 * @param {Object} params - Battery display parameters.
 * @returns {string} HTML markup.
 */
export function renderVehicleBatteryBarHtml({
  percent,
  targetPercent = null,
  isCharging = false,
  fillColor = "var(--success-color, #4caf50)",
  leftText = "",
  rightText = "",
}) {
  const numericPercent = Number(percent);
  const clampedPercent = Number.isFinite(numericPercent)
    ? Math.max(0, Math.min(100, Math.round(numericPercent)))
    : null;
  if (clampedPercent === null) {
    return "";
  }
  const numericTarget = Number(targetPercent);
  const hasTarget =
    Number.isFinite(numericTarget) && numericTarget > 0 && numericTarget < 100;
  const targetHtml = hasTarget
    ? `<span class="bento-battery-limit" style="left:${Math.round(numericTarget)}%;"></span>`
    : "";

  return `
    <div class="bento-battery-wrap">
      <div class="bento-battery-meta">
        <span class="bento-kpi compact">${clampedPercent}%</span>
        <span class="bento-sub">${escapeHtml(rightText || leftText)}</span>
      </div>
      <div class="bento-battery-track">
        <div
          class="bento-battery-fill ${isCharging ? "is-charging" : ""}"
          style="width:${clampedPercent}%;background:${fillColor};"
        ></div>
        ${targetHtml}
      </div>
    </div>
  `;
}

/**
 * Renders an inline action pill or circular icon button inside a Bento tile.
 *
 * @param {Object} params - Action button config.
 * @returns {string} HTML markup.
 */
export function renderBentoInlineActionHtml({
  icon,
  label = "",
  actionName = "",
  actionTarget = "",
  ariaLabel = "",
  variant = "pill",
  isPrimary = false,
}) {
  const variantClass = variant === "icon" ? "variant-icon" : "variant-pill";
  const primaryClass = isPrimary ? "primary" : "";
  const labelHtml = label ? `<span>${escapeHtml(label)}</span>` : "";
  return `
    <span
      class="bento-inline-action ${variantClass} ${primaryClass}"
      role="button"
      tabindex="0"
      data-bento-action="${escapeHtml(actionName)}"
      data-bento-target="${escapeHtml(actionTarget)}"
      aria-label="${escapeHtml(ariaLabel || label || actionName)}"
    >
      <ha-ripple></ha-ripple>
      ${icon ? `<ha-icon icon="${escapeHtml(icon)}"></ha-icon>` : ""}
      ${labelHtml}
    </span>
  `;
}
