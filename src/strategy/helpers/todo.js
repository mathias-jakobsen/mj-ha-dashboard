/**
 * Shared Home Assistant to-do list item fetching, caching, and preview formatting.
 * Uses `todo.get_items` via WebSocket with state-digest caching and instant `hass.states` fallback
 * so Home ("Right now") and More ("Explore") stay fast and reactive with zero duplicate requests.
 */

const TODO_CACHE = new Map();
const TODO_IN_FLIGHT = new Map();
const DEFAULT_TODO_TTL_MS = 3 * 60 * 1000;

function buildTodoCacheKey(todoIds) {
  return [...todoIds].sort().join(",");
}

function buildTodoStateDigest(hass, todoIds) {
  return [...todoIds]
    .sort()
    .map((todoId) => {
      const stateObj = hass?.states?.[todoId];
      return `${todoId}:${stateObj?.state ?? ""}:${stateObj?.last_updated || ""}`;
    })
    .join("|");
}

/**
 * Ensures the shared `todo.get_items` cache is fresh for the given `todo.*` entities.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} todoIds - Visible `todo.*` entity IDs.
 * @param {Object} [options={}] - Cache options ({ ttlMs, onUpdate }).
 */
export function ensureTodoItemsCached(hass, todoIds, options = {}) {
  if (!hass || typeof hass.callWS !== "function" || !Array.isArray(todoIds) || todoIds.length === 0) {
    return;
  }
  const ttlMs = Math.max(15000, Number(options.ttlMs ?? DEFAULT_TODO_TTL_MS));
  const cacheKey = buildTodoCacheKey(todoIds);
  const stateDigest = buildTodoStateDigest(hass, todoIds);
  const nowMs = Date.now();
  const cachedEntry = TODO_CACHE.get(cacheKey);
  if (
    cachedEntry &&
    cachedEntry.stateDigest === stateDigest &&
    nowMs - cachedEntry.fetchedAtMs < ttlMs
  ) {
    return;
  }

  let pendingEntry = TODO_IN_FLIGHT.get(cacheKey);
  if (pendingEntry) {
    if (typeof options.onUpdate === "function") {
      pendingEntry.listeners.add(options.onUpdate);
    }
    return;
  }

  const listeners = new Set();
  if (typeof options.onUpdate === "function") {
    listeners.add(options.onUpdate);
  }
  pendingEntry = { listeners };
  TODO_IN_FLIGHT.set(cacheKey, pendingEntry);

  hass
    .callWS({
      type: "call_service",
      domain: "todo",
      service: "get_items",
      service_data: { status: "needs_action" },
      target: { entity_id: todoIds },
      return_response: true,
    })
    .then((result) => {
      const responseMap = result?.response || result || {};
      const itemsByEntity = {};
      for (const todoId of todoIds) {
        const rawItems = Array.isArray(responseMap?.[todoId]?.items)
          ? responseMap[todoId].items
          : [];
        itemsByEntity[todoId] = rawItems
          .filter((item) => String(item?.status || "").toLowerCase() !== "completed")
          .map((item) => ({
            uid: item?.uid ? String(item.uid) : "",
            summary: String(item?.summary || "").trim(),
            due: item?.due ? String(item.due) : "",
            todoId,
          }))
          .filter((item) => Boolean(item.summary));
      }
      TODO_CACHE.set(cacheKey, {
        fetchedAtMs: Date.now(),
        stateDigest,
        itemsByEntity,
      });
    })
    .catch(() => {
      TODO_CACHE.set(cacheKey, {
        fetchedAtMs: Date.now(),
        stateDigest,
        itemsByEntity: null,
      });
    })
    .finally(() => {
      const completed = TODO_IN_FLIGHT.get(cacheKey);
      TODO_IN_FLIGHT.delete(cacheKey);
      if (completed) {
        for (const callback of completed.listeners) {
          try {
            callback();
          } catch {
            // Ignore disconnected component callbacks.
          }
        }
      }
    });
}

/**
 * Clears the shared to-do cache (used by unit tests).
 */
export function clearTodoItemsCache() {
  TODO_CACHE.clear();
  TODO_IN_FLIGHT.clear();
}

/**
 * Optimistically removes a completed task from the shared cache so the Right now tile
 * reflects the check-off immediately while Home Assistant updates entity state.
 *
 * @param {Array<string>} todoIds - Visible `todo.*` entity IDs.
 * @param {string} todoId - Target `todo.*` entity ID.
 * @param {string} itemKey - Completed item `uid` or `summary`.
 */
export function markTodoItemCompletedLocally(todoIds, todoId, itemKey) {
  if (!Array.isArray(todoIds) || todoIds.length === 0 || !todoId || !itemKey) {
    return;
  }
  const cacheKey = buildTodoCacheKey(todoIds);
  const entry = TODO_CACHE.get(cacheKey);
  if (!entry?.itemsByEntity || !Array.isArray(entry.itemsByEntity[todoId])) {
    return;
  }
  entry.itemsByEntity[todoId] = entry.itemsByEntity[todoId].filter(
    (item) => item.uid !== itemKey && item.summary !== itemKey
  );
  // Expire TTL quickly so the next Home Assistant state update refreshes cleanly.
  entry.fetchedAtMs = 0;
}

/**
 * Resolves a concise preview of active to-do items from the shared cache or `hass.states` fallback.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} todoIds - Visible `todo.*` entity IDs.
 * @param {Object} [options={}] - Resolution options ({ maxItems, overrideItemsByEntity }).
 * @returns {{
 *   listName: string,
 *   primaryEntityId: string,
 *   totalActiveCount: number,
 *   items: Array<{ summary: string, due: string, listName: string, todoId: string }>,
 *   isFromCache: boolean
 * }} Structured preview summary.
 */
export function resolveTodoPreview(hass, todoIds, options = {}) {
  if (!hass || !Array.isArray(todoIds) || todoIds.length === 0) {
    return {
      listName: "",
      primaryEntityId: "",
      totalActiveCount: 0,
      items: [],
      isFromCache: false,
    };
  }

  const maxItems = Math.max(1, Number(options.maxItems ?? 3));
  const cacheKey = buildTodoCacheKey(todoIds);
  const cachedItemsMap =
    options.overrideItemsByEntity !== undefined
      ? options.overrideItemsByEntity
      : TODO_CACHE.get(cacheKey)?.itemsByEntity ?? null;

  let totalActiveCount = 0;
  let primaryEntityId = todoIds[0] || "";
  let bestCount = -1;

  for (const todoId of todoIds) {
    const stateObj = hass.states?.[todoId];
    const numericCount = Number(stateObj?.state);
    const activeCount = Number.isFinite(numericCount) && numericCount > 0 ? Math.round(numericCount) : 0;
    totalActiveCount += activeCount;
    if (activeCount > bestCount) {
      bestCount = activeCount;
      primaryEntityId = todoId;
    }
  }

  const primaryListName = String(
    hass.states?.[primaryEntityId]?.attributes?.friendly_name || primaryEntityId || ""
  ).trim();

  if (cachedItemsMap && typeof cachedItemsMap === "object") {
    // Prioritize items from the list with the most active tasks, then fill from sibling lists.
    const orderedIds = [primaryEntityId, ...todoIds.filter((id) => id !== primaryEntityId)];
    const collected = [];
    for (const todoId of orderedIds) {
      const listFriendlyName = String(
        hass.states?.[todoId]?.attributes?.friendly_name || todoId
      ).trim();
      const entries = Array.isArray(cachedItemsMap[todoId]) ? cachedItemsMap[todoId] : [];
      for (const entry of entries) {
        collected.push({
          uid: entry.uid || "",
          summary: entry.summary,
          due: entry.due || "",
          listName: listFriendlyName,
          todoId,
        });
        if (collected.length >= maxItems) {
          break;
        }
      }
      if (collected.length >= maxItems) {
        break;
      }
    }
    return {
      listName: primaryListName,
      primaryEntityId,
      totalActiveCount: Math.max(totalActiveCount, collected.length),
      items: collected,
      isFromCache: true,
    };
  }

  return {
    listName: primaryListName,
    primaryEntityId,
    totalActiveCount,
    items: [],
    isFromCache: false,
  };
}
