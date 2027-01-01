/**
 * Shared 2D dense Bento grid placement simulator and gap-closing size balancer
 * for Home ("Right now") and More ("Explore") grids.
 */

export const BENTO_VALID_SIZES = ["auto", "1x1", "2x1", "1x2", "2x2"];
export const BENTO_VALID_PACKING_MODES = ["off", "smart", "strict"];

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

