/**
 * Shared Home Assistant to-do list item fetching, caching, user-scoping, batch move,
 * and completed-item cleanup helpers.
 * Uses native `todo.*` services and Home Assistant registries with zero third-party dependencies.
 */

export const TODO_FEATURE_CREATE = 1;
export const TODO_FEATURE_DELETE = 2;
export const TODO_FEATURE_UPDATE = 4;
export const TODO_FEATURE_MOVE = 8;
export const TODO_FEATURE_SET_DUE_DATE = 16;
export const TODO_FEATURE_SET_DUE_DATETIME = 32;
export const TODO_FEATURE_SET_DESCRIPTION = 64;

export const TODO_OWNER_LABEL_PREFIX = "todo_owner_";
export const TODO_OWNER_UID_PREFIX = "todo_owner_uid_";
export const TODO_MUTATED_EVENT_NAME = "mj-todo-items-mutated";

const TODO_CACHE = new Map();
const TODO_IN_FLIGHT = new Map();
const RECENTLY_COMPLETED_TODO_KEYS = new Map();
const DEFAULT_TODO_TTL_MS = 3 * 60 * 1000;
const OPTIMISTIC_COMPLETION_HOLD_MS = 4500;

function isRecentlyCompletedTodoItem(todoId, item, nowMs = Date.now()) {
  if (!todoId || !item) {
    return false;
  }
  const uidKey = item.uid ? `${todoId}::${item.uid}` : "";
  const summaryKey = item.summary ? `${todoId}::${item.summary}` : "";
  for (const key of [uidKey, summaryKey]) {
    if (!key) continue;
    const expiry = RECENTLY_COMPLETED_TODO_KEYS.get(key);
    if (expiry && expiry > nowMs) {
      return true;
    }
    if (expiry && expiry <= nowMs) {
      RECENTLY_COMPLETED_TODO_KEYS.delete(key);
    }
  }
  return false;
}

/**
 * Broadcasts an in-app notification that a `todo.*` list was mutated (reordered, added,
 * completed, moved, or cleared) so sibling cards (`#todo` popup, `/todo` page, Right now)
 * refresh immediately even when Home Assistant does not bump `state` or `last_updated`.
 *
 * @param {string} [entityId=""] - Mutated `todo.*` entity ID (empty means any list).
 */
export function notifyTodoItemsMutated(entityId = "", source = null) {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") {
    return;
  }
  try {
    window.dispatchEvent(
      new CustomEvent(TODO_MUTATED_EVENT_NAME, {
        detail: { entityId: String(entityId || ""), source: source || null },
      })
    );
  } catch {
    // Ignore event dispatch errors in headless environments.
  }
}

function normalizeOwnerToken(rawToken) {
  return String(rawToken || "").trim().toLowerCase();
}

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
 * Returns the `supported_features` bitmask for a `todo.*` entity (defaults to create+delete+update).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @returns {number} Feature bitmask.
 */
export function getTodoSupportedFeatures(hass, entityId) {
  const rawFeatures = Number(hass?.states?.[entityId]?.attributes?.supported_features);
  if (Number.isFinite(rawFeatures) && rawFeatures >= 0) {
    return rawFeatures;
  }
  return TODO_FEATURE_CREATE | TODO_FEATURE_DELETE | TODO_FEATURE_UPDATE;
}

/**
 * Discovers all assignable household owner candidates from `person.*` entities plus the signed-in user.
 *
 * @param {Object} hass - Home Assistant state object.
 * @returns {Array<{
 *   slug: string,
 *   labelId: string,
 *   personEntityId: string,
 *   userId: string,
 *   name: string,
 *   pictureUrl: string,
 *   icon: string
 * }>}
 */
export function discoverTodoOwnerCandidates(hass) {
  const states = hass?.states || {};
  const candidates = [];
  const coveredUserIds = new Set();

  for (const [entityId, stateObj] of Object.entries(states)) {
    if (!entityId.startsWith("person.") || !stateObj) {
      continue;
    }
    const slug = entityId.slice("person.".length).trim().toLowerCase();
    if (!slug) {
      continue;
    }
    const userId = String(stateObj.attributes?.user_id || "").trim();
    if (userId) {
      coveredUserIds.add(userId.toLowerCase());
    }
    const name = String(stateObj.attributes?.friendly_name || slug).trim();
    const pictureUrl = String(
      stateObj.attributes?.entity_picture_local || stateObj.attributes?.entity_picture || ""
    ).trim();
    candidates.push({
      slug,
      labelId: `${TODO_OWNER_LABEL_PREFIX}${slug}`,
      personEntityId: entityId,
      userId,
      name,
      pictureUrl,
      icon: String(stateObj.attributes?.icon || "mdi:account-outline").trim() || "mdi:account-outline",
    });
  }

  const currentUserId = String(hass?.user?.id || "").trim();
  if (currentUserId && !coveredUserIds.has(currentUserId.toLowerCase())) {
    const cleanUid = currentUserId.toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (cleanUid) {
      candidates.push({
        slug: `uid_${cleanUid}`,
        labelId: `${TODO_OWNER_UID_PREFIX}${cleanUid}`,
        personEntityId: "",
        userId: currentUserId,
        name: String(hass?.user?.name || currentUserId).trim(),
        pictureUrl: "",
        icon: "mdi:account-outline",
      });
    }
  }

  return candidates.sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * Resolves the signed-in Home Assistant user's matching owner keys for list scoping.
 *
 * @param {Object} hass - Home Assistant state object.
 * @returns {{
 *   hasUser: boolean,
 *   userId: string,
 *   userName: string,
 *   isAdmin: boolean,
 *   personEntityId: string,
 *   personSlug: string,
 *   ownerKeys: Set<string>
 * }}
 */
export function resolveCurrentUserIdentity(hass) {
  const userId = String(hass?.user?.id || "").trim();
  const userName = String(hass?.user?.name || "").trim();
  const isAdmin = hass?.user?.is_admin === true;
  const ownerKeys = new Set();
  let personEntityId = "";
  let personSlug = "";

  if (userId) {
    const lowerUserId = userId.toLowerCase();
    const cleanUid = lowerUserId.replace(/[^a-z0-9_]/g, "");
    ownerKeys.add(lowerUserId);
    if (cleanUid) {
      ownerKeys.add(`${TODO_OWNER_UID_PREFIX}${cleanUid}`);
    }
  }
  if (userName) {
    ownerKeys.add(userName.toLowerCase());
  }

  if (userId && hass?.states) {
    for (const [entityId, stateObj] of Object.entries(hass.states)) {
      if (!entityId.startsWith("person.") || !stateObj) {
        continue;
      }
      const attrUserId = String(stateObj.attributes?.user_id || "").trim();
      if (attrUserId && attrUserId.toLowerCase() === userId.toLowerCase()) {
        personEntityId = entityId;
        personSlug = entityId.slice("person.".length).trim().toLowerCase();
        ownerKeys.add(entityId.toLowerCase());
        if (personSlug) {
          ownerKeys.add(personSlug);
          ownerKeys.add(`${TODO_OWNER_LABEL_PREFIX}${personSlug}`);
        }
        const friendlyName = String(stateObj.attributes?.friendly_name || "").trim();
        if (friendlyName) {
          ownerKeys.add(friendlyName.toLowerCase());
        }
        break;
      }
    }
  }

  return {
    hasUser: Boolean(userId || userName),
    userId,
    userName,
    isAdmin,
    personEntityId,
    personSlug,
    ownerKeys,
  };
}

/**
 * Resolves the effective access rule (`shared` vs `private`) for a `todo.*` list
 * using YAML `options.todo` overrides first, then Home Assistant entity registry owner labels.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {Object} [todoOptions={}] - Optional strategy `options.todo` config.
 * @returns {{
 *   scope: "shared"|"private",
 *   ownerTokens: Array<string>,
 *   ownerLabelIds: Array<string>,
 *   source: "yaml"|"label"|"default"
 * }}
 */
export function resolveTodoListAccess(hass, entityId, todoOptions = {}) {
  const sharedLists = Array.isArray(todoOptions?.shared_lists) ? todoOptions.shared_lists : [];
  if (sharedLists.includes(entityId)) {
    return {
      scope: "shared",
      ownerTokens: [],
      ownerLabelIds: [],
      source: "yaml",
    };
  }

  const yamlOwnersMap =
    todoOptions?.list_owners && typeof todoOptions.list_owners === "object"
      ? todoOptions.list_owners
      : null;
  if (yamlOwnersMap && Object.prototype.hasOwnProperty.call(yamlOwnersMap, entityId)) {
    const rawOwner = yamlOwnersMap[entityId];
    const ownerList = (Array.isArray(rawOwner) ? rawOwner : [rawOwner])
      .map(normalizeOwnerToken)
      .filter((token) => Boolean(token) && token !== "shared" && token !== "all" && token !== "everyone");
    if (ownerList.length > 0) {
      return {
        scope: "private",
        ownerTokens: ownerList,
        ownerLabelIds: ownerList.filter((token) => token.startsWith(TODO_OWNER_LABEL_PREFIX)),
        source: "yaml",
      };
    }
    return {
      scope: "shared",
      ownerTokens: [],
      ownerLabelIds: [],
      source: "yaml",
    };
  }

  const entityLabels = Array.isArray(hass?.entities?.[entityId]?.labels)
    ? hass.entities[entityId].labels
    : [];
  const ownerLabelIds = entityLabels
    .map((labelId) => normalizeOwnerToken(labelId))
    .filter((labelId) => labelId.startsWith(TODO_OWNER_LABEL_PREFIX));

  if (ownerLabelIds.length > 0) {
    return {
      scope: "private",
      ownerTokens: ownerLabelIds,
      ownerLabelIds,
      source: "label",
    };
  }

  return {
    scope: "shared",
    ownerTokens: [],
    ownerLabelIds: [],
    source: "default",
  };
}

/**
 * Returns true when the signed-in Home Assistant user is allowed to view the given `todo.*` list.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {Object} [todoOptions={}] - Optional strategy `options.todo` config.
 * @returns {boolean}
 */
export function isTodoListAccessibleToUser(hass, entityId, todoOptions = {}) {
  const access = resolveTodoListAccess(hass, entityId, todoOptions);
  if (access.scope === "shared") {
    return true;
  }
  const identity = resolveCurrentUserIdentity(hass);
  if (!identity.hasUser) {
    return true;
  }
  return access.ownerTokens.some((token) => {
    if (identity.ownerKeys.has(token)) {
      return true;
    }
    if (token.startsWith(TODO_OWNER_UID_PREFIX)) {
      const uidPart = token.slice(TODO_OWNER_UID_PREFIX.length);
      return Boolean(uidPart && identity.ownerKeys.has(uidPart));
    }
    if (token.startsWith(TODO_OWNER_LABEL_PREFIX)) {
      const slugPart = token.slice(TODO_OWNER_LABEL_PREFIX.length);
      return Boolean(slugPart && identity.ownerKeys.has(slugPart));
    }
    return false;
  });
}

/**
 * Filters a list of `todo.*` entity IDs down to lists visible to the current signed-in user,
 * respecting cross-user owner scoping and optional per-user hidden list preferences.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} todoIds - Candidate `todo.*` entity IDs.
 * @param {Object} [filterOptions={}] - Filtering options.
 * @returns {Array<string>} Filtered `todo.*` entity IDs.
 */
export function resolveVisibleTodoEntitiesForUser(hass, todoIds, filterOptions = {}) {
  if (!Array.isArray(todoIds) || todoIds.length === 0) {
    return [];
  }
  const todoOptions = filterOptions.todoOptions || {};
  const hiddenSet = new Set(
    Array.isArray(filterOptions.hiddenListIds) ? filterOptions.hiddenListIds : []
  );
  const includeHidden = filterOptions.includeHidden === true;
  const includeAllForAdmin =
    filterOptions.includeAllForAdmin === true && hass?.user?.is_admin === true;

  return todoIds.filter((entityId) => {
    if (!entityId || (hass?.states && !hass.states[entityId])) {
      return false;
    }
    if (!includeAllForAdmin && !isTodoListAccessibleToUser(hass, entityId, todoOptions)) {
      return false;
    }
    if (!includeHidden && hiddenSet.has(entityId)) {
      return false;
    }
    return true;
  });
}

/**
 * Resolves human-readable owner names for a private `todo.*` list (for badges and Manage lists UI).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {Object} [todoOptions={}] - Optional strategy `options.todo` config.
 * @returns {Array<string>} Display names of owners (empty when shared).
 */
export function resolveTodoListOwnerNames(hass, entityId, todoOptions = {}) {
  const access = resolveTodoListAccess(hass, entityId, todoOptions);
  if (access.scope !== "private" || access.ownerTokens.length === 0) {
    return [];
  }
  const candidates = discoverTodoOwnerCandidates(hass);
  const names = [];
  for (const token of access.ownerTokens) {
    const matched = candidates.find(
      (candidate) =>
        candidate.labelId === token ||
        candidate.slug === token ||
        candidate.personEntityId.toLowerCase() === token ||
        (candidate.userId && candidate.userId.toLowerCase() === token) ||
        candidate.name.toLowerCase() === token
    );
    if (matched) {
      if (!names.includes(matched.name)) {
        names.push(matched.name);
      }
    } else {
      const fallbackName = token
        .replace(new RegExp(`^${TODO_OWNER_UID_PREFIX}`), "")
        .replace(new RegExp(`^${TODO_OWNER_LABEL_PREFIX}`), "")
        .replace(/^person\./, "")
        .replace(/_/g, " ")
        .trim();
      if (fallbackName && !names.includes(fallbackName)) {
        names.push(fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1));
      }
    }
  }
  return names;
}

/**
 * Persists cross-user owner scope on a `todo.*` entity via Home Assistant's native
 * Label Registry + Entity Registry WebSocket APIs.
 * Passing an empty `ownerCandidates` array clears all owner labels (making the list Shared).
 *
 * @param {Object} hass - Home Assistant state object (must be admin/registry-capable).
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {Array<{ labelId: string, name: string }>} ownerCandidates - Selected owners (empty = shared).
 * @returns {Promise<Array<string>>} Updated entity labels array.
 */
export async function setTodoListOwnerLabels(hass, entityId, ownerCandidates = []) {
  if (!hass || typeof hass.callWS !== "function" || !entityId) {
    throw new Error("Home Assistant WebSocket connection is required.");
  }

  const desiredOwners = Array.isArray(ownerCandidates)
    ? ownerCandidates.filter((candidate) => candidate?.labelId)
    : [];
  const desiredOwnerLabelIds = [];

  if (desiredOwners.length > 0) {
    let existingLabels = [];
    try {
      const listed = await hass.callWS({ type: "config/label_registry/list" });
      if (Array.isArray(listed)) {
        existingLabels = listed;
      }
    } catch {
      existingLabels = [];
    }
    const existingById = new Map(
      existingLabels.map((entry) => [normalizeOwnerToken(entry?.label_id), entry])
    );

    for (const owner of desiredOwners) {
      const targetLabelId = normalizeOwnerToken(owner.labelId);
      if (!targetLabelId.startsWith(TODO_OWNER_LABEL_PREFIX)) {
        continue;
      }
      if (!existingById.has(targetLabelId)) {
        const created = await hass.callWS({
          type: "config/label_registry/create",
          name: targetLabelId,
          icon: "mdi:account-lock-outline",
          description: "Private to-do list owner scope",
        });
        const actualLabelId = normalizeOwnerToken(created?.label_id || targetLabelId);
        desiredOwnerLabelIds.push(actualLabelId);
        const prettyName = owner.name ? `To-do: ${owner.name}` : actualLabelId;
        try {
          await hass.callWS({
            type: "config/label_registry/update",
            label_id: actualLabelId,
            name: prettyName,
            icon: "mdi:account-lock-outline",
            description: "Private to-do list owner scope",
          });
        } catch {
          // Label already created cleanly; ignore optional pretty-rename errors.
        }
      } else {
        desiredOwnerLabelIds.push(targetLabelId);
      }
    }
  }

  const currentLabels = Array.isArray(hass.entities?.[entityId]?.labels)
    ? hass.entities[entityId].labels
    : [];
  const preservedLabels = currentLabels.filter(
    (labelId) => !normalizeOwnerToken(labelId).startsWith(TODO_OWNER_LABEL_PREFIX)
  );
  const nextLabels = Array.from(new Set([...preservedLabels, ...desiredOwnerLabelIds]));

  await hass.callWS({
    type: "config/entity_registry/update",
    entity_id: entityId,
    labels: nextLabels,
  });

  if (hass.entities?.[entityId] && typeof hass.entities[entityId] === "object") {
    try {
      hass.entities[entityId] = {
        ...hass.entities[entityId],
        labels: nextLabels,
      };
    } catch {
      // Ignore frozen hass.entities objects; HA will push the registry update shortly.
    }
  }
  softInvalidateTodoItemsCache(entityId);
  return nextLabels;
}

/**
 * Fetches active (and optionally completed) items for a single `todo.*` list via `todo.get_items`.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {{ includeCompleted?: boolean }} [options={}] - Fetch options.
 * @returns {Promise<{ active: Array<Object>, completed: Array<Object> }>}
 */
export async function fetchTodoListItems(hass, entityId, options = {}) {
  const byEntity = await fetchMultipleTodoListsItems(hass, entityId ? [entityId] : [], options);
  return byEntity[entityId] || { active: [], completed: [] };
}

const TODO_MULTI_IN_FLIGHT = new Map();

/**
 * Fetches active (and optionally completed) items for multiple `todo.*` lists in a single
 * batched `todo.get_items` WebSocket call with in-flight deduplication so switching lists
 * in the UI is instantaneous and never fires duplicate requests.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} entityIds - Target `todo.*` entity IDs.
 * @param {{ includeCompleted?: boolean }} [options={}] - Fetch options.
 * @returns {Promise<Record<string, { active: Array<Object>, completed: Array<Object> }>>}
 */
export async function fetchMultipleTodoListsItems(hass, entityIds, options = {}) {
  const cleanIds = Array.isArray(entityIds)
    ? Array.from(new Set(entityIds.filter((id) => typeof id === "string" && id.trim().length > 0)))
    : [];
  if (!hass || typeof hass.callWS !== "function" || cleanIds.length === 0) {
    return {};
  }
  const includeCompleted = options.includeCompleted !== false;
  const statusFilter = includeCompleted ? ["needs_action", "completed"] : ["needs_action"];
  const inFlightKey = `${includeCompleted ? "all" : "active"}:${[...cleanIds].sort().join(",")}`;

  if (TODO_MULTI_IN_FLIGHT.has(inFlightKey)) {
    return TODO_MULTI_IN_FLIGHT.get(inFlightKey);
  }

  const requestPromise = Promise.resolve()
    .then(() =>
      hass.callWS({
        type: "call_service",
        domain: "todo",
        service: "get_items",
        service_data: { status: statusFilter },
        target: { entity_id: cleanIds },
        return_response: true,
      })
    )
    .then((result) => {
      const responseMap = result?.response || result || {};
      const parsedByEntity = {};

      for (const entityId of cleanIds) {
        const rawItems = Array.isArray(responseMap?.[entityId]?.items)
          ? responseMap[entityId].items
          : [];
        const active = [];
        const completed = [];
        for (const rawItem of rawItems) {
          const summary = String(rawItem?.summary || "").trim();
          if (!summary) {
            continue;
          }
          const status = String(rawItem?.status || "needs_action").toLowerCase();
          const normalized = {
            uid: rawItem?.uid ? String(rawItem.uid) : "",
            summary,
            status: status === "completed" ? "completed" : "needs_action",
            due: rawItem?.due ? String(rawItem.due) : "",
            description: rawItem?.description ? String(rawItem.description) : "",
            todoId: entityId,
          };
          if (normalized.status === "completed") {
            completed.push(normalized);
          } else {
            active.push(normalized);
          }
        }
        parsedByEntity[entityId] = { active, completed };
      }
      return parsedByEntity;
    })
    .catch(() => ({}))
    .finally(() => {
      TODO_MULTI_IN_FLIGHT.delete(inFlightKey);
    });

  TODO_MULTI_IN_FLIGHT.set(inFlightKey, requestPromise);
  return requestPromise;
}

/**
 * Moves a to-do item within its list using Home Assistant's native `todo/item/move` WebSocket
 * command (supported when `supported_features & TODO_FEATURE_MOVE`). Omitting `previousUid`
 * moves the item to the very top of the list.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {string} uid - Unique item UID to move.
 * @param {string|null} [previousUid=null] - UID of the preceding item, or `null` to move to top.
 * @returns {Promise<boolean>} True if the move succeeded.
 */
export async function moveTodoItem(hass, entityId, uid, previousUid = null) {
  if (!hass || typeof hass.callWS !== "function" || !entityId || !uid) {
    return false;
  }
  const payload = {
    type: "todo/item/move",
    entity_id: entityId,
    uid: String(uid),
  };
  if (previousUid) {
    payload.previous_uid = String(previousUid);
  }
  try {
    await hass.callWS(payload);
    softInvalidateTodoItemsCache(entityId);
    notifyTodoItemsMutated(entityId);
    return true;
  } catch {
    return false;
  }
}

/**
 * Builds a capability-safe `todo.add_item` service payload for a target list so moving items
 * between heterogeneous integrations (e.g. Local To-do -> Google Tasks / CalDAV) never fails
 * on unsupported `due_datetime` or `description` fields.
 *
 * @param {{ summary: string, due?: string, description?: string }} item - Item to add.
 * @param {number} targetSupportedFeatures - Target `todo.*` entity's `supported_features`.
 * @returns {Object} Service data payload for `todo.add_item` (without `entity_id`).
 */
export function buildTodoItemServicePayload(item, targetSupportedFeatures) {
  const payload = {
    item: String(item?.summary || "").trim(),
  };
  const features = Number(targetSupportedFeatures) || 0;
  const rawDue = String(item?.due || "").trim();
  if (rawDue) {
    const hasTimeComponent = rawDue.includes("T") || rawDue.includes(" ");
    if (hasTimeComponent && (features & TODO_FEATURE_SET_DUE_DATETIME) !== 0) {
      payload.due_datetime = rawDue;
    } else if ((features & TODO_FEATURE_SET_DUE_DATE) !== 0) {
      const dateOnly = rawDue.slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
        payload.due_date = dateOnly;
      }
    }
  }
  const rawDescription = String(item?.description || "").trim();
  if (rawDescription && (features & TODO_FEATURE_SET_DESCRIPTION) !== 0) {
    payload.description = rawDescription;
  }
  return payload;
}

/**
 * Moves 1 or more items cleanly from `sourceEntityId` to `targetEntityId` using standard
 * Home Assistant `todo.add_item` + `todo.remove_item` services.
 * Adds each item to the target list first and removes from the source list ONLY after
 * the add succeeds, guaranteeing zero data loss if a target integration rejects a request.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} sourceEntityId - Source `todo.*` entity ID.
 * @param {string} targetEntityId - Destination `todo.*` entity ID.
 * @param {Array<{ uid?: string, summary: string, due?: string, description?: string }>} items - Items to move.
 * @returns {Promise<{ movedCount: number, failedCount: number, movedKeys: Array<string> }>}
 */
export async function moveTodoItemsBetweenLists(hass, sourceEntityId, targetEntityId, items) {
  if (
    !hass ||
    typeof hass.callService !== "function" ||
    !sourceEntityId ||
    !targetEntityId ||
    sourceEntityId === targetEntityId ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return { movedCount: 0, failedCount: 0, movedKeys: [] };
  }

  const targetFeatures = getTodoSupportedFeatures(hass, targetEntityId);
  let movedCount = 0;
  let failedCount = 0;
  const movedKeys = [];

  for (const item of items) {
    const summary = String(item?.summary || "").trim();
    const removeKey = String(item?.uid || item?.originalSummary || summary).trim();
    if (!summary || !removeKey) {
      continue;
    }
    const richPayload = buildTodoItemServicePayload(item, targetFeatures);
    let didAdd = false;
    try {
      await hass.callService("todo", "add_item", {
        entity_id: targetEntityId,
        ...richPayload,
      });
      didAdd = true;
    } catch {
      // Retry with summary-only if the target integration rejected optional due/description formatting.
      if (Object.keys(richPayload).length > 1) {
        try {
          await hass.callService("todo", "add_item", {
            entity_id: targetEntityId,
            item: summary,
          });
          didAdd = true;
        } catch {
          didAdd = false;
        }
      }
    }

    if (!didAdd) {
      failedCount += 1;
      continue;
    }

    try {
      await hass.callService("todo", "remove_item", {
        entity_id: sourceEntityId,
        item: removeKey,
      });
      movedCount += 1;
      movedKeys.push(removeKey);
    } catch {
      // Fallback to original summary if the source integration rejects UID removal.
      const fallbackSummary = String(item?.originalSummary || summary).trim();
      if (item?.uid && fallbackSummary !== removeKey) {
        try {
          await hass.callService("todo", "remove_item", {
            entity_id: sourceEntityId,
            item: fallbackSummary,
          });
          movedCount += 1;
          movedKeys.push(removeKey);
          continue;
        } catch {
          // Fall through to failed count.
        }
      }
      failedCount += 1;
    }
  }

  softInvalidateTodoItemsCache(sourceEntityId);
  softInvalidateTodoItemsCache(targetEntityId);
  if (movedCount > 0) {
    notifyTodoItemsMutated(sourceEntityId);
    notifyTodoItemsMutated(targetEntityId);
  }
  return { movedCount, failedCount, movedKeys };
}

/**
 * Removes all completed items from a `todo.*` list using `todo.remove_completed_items`
 * when available, falling back cleanly to per-item `todo.remove_item`.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {string} entityId - Target `todo.*` entity ID.
 * @param {Array<{ uid?: string, summary: string }>} [completedItems=[]] - Known completed items for fallback.
 * @returns {Promise<{ clearedCount: number, usedBulkService: boolean }>}
 */
export async function clearCompletedTodoItems(hass, entityId, completedItems = []) {
  if (!hass || typeof hass.callService !== "function" || !entityId) {
    return { clearedCount: 0, usedBulkService: false };
  }

  const hasBulkService = Boolean(hass.services?.todo?.remove_completed_items);
  if (hasBulkService) {
    try {
      await hass.callService("todo", "remove_completed_items", {
        entity_id: entityId,
      });
      softInvalidateTodoItemsCache(entityId);
      notifyTodoItemsMutated(entityId);
      return {
        clearedCount: Array.isArray(completedItems) ? completedItems.length : 0,
        usedBulkService: true,
      };
    } catch {
      // Fall back to removing individual completed items below.
    }
  }

  let clearedCount = 0;
  for (const item of Array.isArray(completedItems) ? completedItems : []) {
    const itemKey = String(item?.uid || item?.summary || "").trim();
    if (!itemKey) {
      continue;
    }
    try {
      await hass.callService("todo", "remove_item", {
        entity_id: entityId,
        item: itemKey,
      });
      clearedCount += 1;
    } catch {
      // Continue clearing remaining items.
    }
  }

  softInvalidateTodoItemsCache(entityId);
  if (clearedCount > 0) {
    notifyTodoItemsMutated(entityId);
  }
  return { clearedCount, usedBulkService: false };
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
      const filterNowMs = Date.now();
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
          .filter((item) => Boolean(item.summary) && !isRecentlyCompletedTodoItem(todoId, item, filterNowMs));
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
 * Clears the shared to-do cache completely (used by unit tests and hard resets).
 */
export function clearTodoItemsCache() {
  TODO_CACHE.clear();
  TODO_IN_FLIGHT.clear();
}

/**
 * Marks cached to-do entries stale (`fetchedAtMs = 0`) WITHOUT wiping `itemsByEntity`
 * so live Bento previews keep their current items and `2x2` tile size until the fresh
 * `todo.get_items` response arrives atomically (zero `2x2 -> 1x1 -> 2x2` flash).
 *
 * @param {string} [entityId=""] - Optional mutated `todo.*` entity ID (empty invalidates all).
 */
export function softInvalidateTodoItemsCache(entityId = "") {
  const targetId = String(entityId || "").trim();
  for (const [cacheKey, entry] of TODO_CACHE.entries()) {
    if (!entry) {
      continue;
    }
    if (!targetId || cacheKey.split("|").includes(targetId)) {
      entry.fetchedAtMs = 0;
    }
  }
}

/**
 * Optimistically removes a completed task from the shared cache so the Right now tile
 * reflects the check-off immediately without bouncing back while Home Assistant
 * processes `todo.update_item`.
 *
 * @param {Array<string>} todoIds - Visible `todo.*` entity IDs.
 * @param {string} todoId - Target `todo.*` entity ID.
 * @param {string} itemKey - Completed item `uid` or `summary`.
 */
export function markTodoItemCompletedLocally(todoIds, todoId, itemKey) {
  if (!Array.isArray(todoIds) || todoIds.length === 0 || !todoId || !itemKey) {
    return;
  }
  const expiryMs = Date.now() + OPTIMISTIC_COMPLETION_HOLD_MS;
  RECENTLY_COMPLETED_TODO_KEYS.set(`${todoId}::${itemKey}`, expiryMs);
  for (const [, entry] of TODO_CACHE.entries()) {
    if (!entry?.itemsByEntity || !Array.isArray(entry.itemsByEntity[todoId])) {
      continue;
    }
    const matched = entry.itemsByEntity[todoId].find(
      (item) => item.uid === itemKey || item.summary === itemKey
    );
    if (matched?.uid) {
      RECENTLY_COMPLETED_TODO_KEYS.set(`${todoId}::${matched.uid}`, expiryMs);
    }
    if (matched?.summary) {
      RECENTLY_COMPLETED_TODO_KEYS.set(`${todoId}::${matched.summary}`, expiryMs);
    }
    entry.itemsByEntity[todoId] = entry.itemsByEntity[todoId].filter(
      (item) => item.uid !== itemKey && item.summary !== itemKey
    );
    // Keep fetchedAtMs fresh so the optimistic render does NOT immediately trigger a
    // stale refetch before Home Assistant finishes committing `todo.update_item`.
    entry.fetchedAtMs = Date.now();
  }
}

/**
 * Releases optimistic tombstone entries for a task (e.g. if `todo.update_item` fails).
 *
 * @param {string} todoId - Target `todo.*` entity ID.
 * @param {string} itemKey - Task `uid` or `summary`.
 */
export function unmarkTodoItemCompletedLocally(todoId, itemKey) {
  if (!todoId || !itemKey) {
    return;
  }
  RECENTLY_COMPLETED_TODO_KEYS.delete(`${todoId}::${itemKey}`);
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
 *   items: Array<{ uid: string, summary: string, due: string, listName: string, todoId: string }>,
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
