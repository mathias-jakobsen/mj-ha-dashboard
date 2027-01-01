/**
 * MJ To-do Card
 * First-party Native Plus Home Assistant to-do list workspace supporting:
 * - Standalone full-page 2-column workspace (`mode: "page"`) and compact popup mode (`mode: "compact"`).
 * - Cross-user private vs. shared list scoping (YAML + native HA entity owner labels) and per-user list hiding.
 * - Multi-select batch moving of 1 or more items between lists (in-place selection with zero flicker).
 * - Full-row `<ha-ripple>` hover, consistent round check controls, strikethrough + collapse-up completion
 *   micro-interaction, batched list pre-fetching, and smooth in-place WAAPI Completed expand/collapse.
 *
 * Zero third-party dependencies, 100% generic discovery, Light/Dark theme safe, EN/DA parity.
 */

import {
  HA_FONT_FAMILY,
  getCardEnterCss,
  getDropdownTriggerCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getSkeletonCss,
} from "./shared/card_styles.js";
import {
  CARD_PREFS_EVENT_NAME,
  PREFS_SYNC_EVENT_NAME,
  ensureDashboardPrefsSynced,
  readEffectiveCardPref,
  writeEffectiveCardPref,
} from "./shared/dashboard_prefs_sync.js";
import {
  openTodoItemDialog,
  openTodoManageListsDialog,
} from "./shared/todo_dialogs.js";
import {
  escapeHtml,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  showHassToast,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import {
  TODO_FEATURE_CREATE,
  TODO_FEATURE_DELETE,
  TODO_FEATURE_MOVE,
  TODO_FEATURE_SET_DESCRIPTION,
  TODO_FEATURE_SET_DUE_DATE,
  TODO_FEATURE_SET_DUE_DATETIME,
  TODO_FEATURE_UPDATE,
  TODO_MUTATED_EVENT_NAME,
  buildTodoItemServicePayload,
  clearCompletedTodoItems,
  fetchMultipleTodoListsItems,
  fetchTodoListItems,
  getTodoSupportedFeatures,
  moveTodoItem,
  moveTodoItemsBetweenLists,
  notifyTodoItemsMutated,
  resolveTodoListAccess,
  resolveTodoListOwnerNames,
  resolveVisibleTodoEntitiesForUser,
  softInvalidateTodoItemsCache,
} from "../strategy/helpers/todo.js";

const SELECTED_LIST_STORAGE_KEY = "mj_todo_selected_list_v1";
const COMPLETED_INITIAL_PAGE_SIZE = 15;
const COMPLETED_POPUP_PAGE_SIZE = 6;
const SKELETON_DELAY_MS = 180;
const COMPLETE_STRIKE_HOLD_MS = 320;
const COMPLETE_COLLAPSE_MS = 220;

const TRANSLATIONS = {
  en: {
    "editor.entities": "To-do lists",
    "editor.mode": "Layout mode",
    "editor.mode_compact": "Compact",
    "editor.mode_page": "Full page",
    "editor.hide_completed": "Collapse completed items by default",
    "todo.no_lists": "No to-do lists available",
    "todo.no_visible_lists": "All to-do lists are hidden in your view",
    "todo.switch_list": "Switch to-do list",
    "todo.manage_lists": "Manage lists",
    "todo.select": "Select",
    "todo.cancel_select": "Done",
    "todo.select_all": "Select all",
    "todo.selected_count": "{count} selected",
    "todo.move_to": "Move to",
    "todo.delete_selected": "Delete",
    "todo.add_placeholder": "Add a task...",
    "todo.add_aria": "Add task",
    "todo.add_details": "Add with date or notes",
    "todo.empty_list": "No active tasks",
    "todo.completed_heading": "Completed ({count})",
    "todo.show_more_completed": "Show all {count} completed",
    "todo.clear_completed": "Clear completed",
    "todo.clear_completed_confirm": "Confirm clear ({count})",
    "todo.restore_item": "Mark as active",
    "todo.complete_item": "Mark as completed",
    "todo.delete_item": "Delete task",
    "todo.scope_shared": "Shared",
    "todo.scope_private": "Private",
    "todo.group_private": "Personal",
    "todo.group_shared": "Shared",
    "todo.due_today": "Today",
    "todo.due_tomorrow": "Tomorrow",
    "todo.toast_added": "Added \"{name}\"",
    "todo.toast_completed": "Completed \"{name}\"",
    "todo.toast_restored": "Restored \"{name}\"",
    "todo.toast_moved_one": "Moved 1 task to {list}",
    "todo.toast_moved_other": "Moved {count} tasks to {list}",
    "todo.toast_moved_partial": "Moved {moved} tasks ({failed} failed)",
    "todo.toast_deleted_one": "Deleted 1 task",
    "todo.toast_deleted_other": "Deleted {count} tasks",
    "todo.toast_cleared_completed": "Cleared completed tasks",
    "todo.toast_error": "Action failed — please try again",
    "todo.move_menu_label": "Move selected tasks to list",
    "todo.drag_handle": "Drag to reorder",
  },
  da: {
    "editor.entities": "Opgavelister",
    "editor.mode": "Visningstilstand",
    "editor.mode_compact": "Kompakt",
    "editor.mode_page": "Fuld side",
    "editor.hide_completed": "Skjul fuldførte opgaver som standard",
    "todo.no_lists": "Ingen opgavelister tilgængelige",
    "todo.no_visible_lists": "Alle opgavelister er skjult i din oversigt",
    "todo.switch_list": "Skift opgaveliste",
    "todo.manage_lists": "Administrer lister",
    "todo.select": "Vælg",
    "todo.cancel_select": "Færdig",
    "todo.select_all": "Vælg alle",
    "todo.selected_count": "{count} valgt",
    "todo.move_to": "Flyt til",
    "todo.delete_selected": "Slet",
    "todo.add_placeholder": "Tilføj en opgave...",
    "todo.add_aria": "Tilføj opgave",
    "todo.add_details": "Tilføj med dato eller noter",
    "todo.empty_list": "Ingen aktive opgaver",
    "todo.completed_heading": "Fuldførte ({count})",
    "todo.show_more_completed": "Vis alle {count} fuldførte",
    "todo.clear_completed": "Ryd fuldførte",
    "todo.clear_completed_confirm": "Bekræft rydning ({count})",
    "todo.restore_item": "Markér som aktiv",
    "todo.complete_item": "Markér som fuldført",
    "todo.delete_item": "Slet opgave",
    "todo.scope_shared": "Delt",
    "todo.scope_private": "Privat",
    "todo.group_private": "Personlige",
    "todo.group_shared": "Delte",
    "todo.due_today": "I dag",
    "todo.due_tomorrow": "I morgen",
    "todo.toast_added": "Tilføjede \"{name}\"",
    "todo.toast_completed": "Fuldførte \"{name}\"",
    "todo.toast_restored": "Gendannede \"{name}\"",
    "todo.toast_moved_one": "Flyttede 1 opgave til {list}",
    "todo.toast_moved_other": "Flyttede {count} opgaver til {list}",
    "todo.toast_moved_partial": "Flyttede {moved} opgaver ({failed} fejlede)",
    "todo.toast_deleted_one": "Slettede 1 opgave",
    "todo.toast_deleted_other": "Slettede {count} opgaver",
    "todo.toast_cleared_completed": "Ryddede fuldførte opgaver",
    "todo.toast_error": "Handlingen mislykkedes — prøv igen",
    "todo.move_menu_label": "Flyt valgte opgaver til liste",
    "todo.drag_handle": "Træk for at omarrangere",
  },
};

function translate(key, language = "en", replacements = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let template = dictionary[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [token, value] of Object.entries(replacements)) {
    template = template.replaceAll(`{${token}}`, String(value));
  }
  return template;
}

function readStoredSelectedList() {
  const synced = readEffectiveCardPref("todo_selected_list");
  if (typeof synced === "string" && synced) {
    return synced;
  }
  try {
    return window.localStorage?.getItem(SELECTED_LIST_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function writeStoredSelectedList(entityId, hass = null) {
  writeEffectiveCardPref("todo_selected_list", entityId || null, { hass });
}

function readStoredHiddenLists() {
  const stored = readEffectiveCardPref("todo_hidden_lists", []);
  return Array.isArray(stored) ? stored.filter((id) => typeof id === "string" && id) : [];
}

function writeStoredHiddenLists(hiddenListIds, hass = null) {
  const normalized = Array.isArray(hiddenListIds)
    ? Array.from(new Set(hiddenListIds.filter((id) => typeof id === "string" && id)))
    : [];
  writeEffectiveCardPref("todo_hidden_lists", normalized.length > 0 ? normalized : null, { hass });
}

function getItemKey(item) {
  return String(item?.uid || item?.summary || "").trim();
}

function getListDisplayName(hass, entityId) {
  return String(
    hass?.states?.[entityId]?.attributes?.friendly_name ||
      entityId.replace(/^todo\./, "").replace(/_/g, " ")
  ).trim();
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
}

function findComposedScrollContainer(startEl) {
  let cursor = startEl?.parentElement || startEl?.getRootNode?.()?.host || null;
  let steps = 0;
  while (cursor && steps < 14) {
    steps += 1;
    if (cursor instanceof HTMLElement) {
      const style = window.getComputedStyle?.(cursor);
      const overflowY = style?.overflowY || "";
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        cursor.scrollHeight > cursor.clientHeight + 4
      ) {
        return cursor;
      }
    }
    cursor = cursor.parentElement || cursor.getRootNode?.()?.host || null;
  }
  return null;
}

function animateHeightReveal(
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
  const currentRectHeight = wasCollapsed && !hadRunningAnim ? 0 : wrapEl.getBoundingClientRect().height;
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

function formatDueBadge(rawDue, language) {
  const clean = String(rawDue || "").trim();
  if (!clean) {
    return null;
  }
  const hasTime = clean.includes("T") || clean.includes(" ");
  const parsed = hasTime ? new Date(clean) : new Date(`${clean.slice(0, 10)}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) {
    return { label: clean.slice(0, 10), tone: "neutral" };
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDateOnly = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const diffDays = Math.round((dueDateOnly.getTime() - todayStart.getTime()) / 86400000);
  const timeText = hasTime
    ? ` ${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`
    : "";

  if (parsed.getTime() < now.getTime() && (hasTime || diffDays < 0)) {
    const shortDate = dueDateOnly.toLocaleDateString(language === "da" ? "da-DK" : "en-US", {
      day: "numeric",
      month: "short",
    });
    return {
      label: diffDays === 0 ? `${translate("todo.due_today", language)}${timeText}` : shortDate,
      tone: "overdue",
    };
  }
  if (diffDays === 0) {
    return {
      label: `${translate("todo.due_today", language)}${timeText}`,
      tone: "today",
    };
  }
  if (diffDays === 1) {
    return {
      label: `${translate("todo.due_tomorrow", language)}${timeText}`,
      tone: "neutral",
    };
  }
  const formatted = dueDateOnly.toLocaleDateString(language === "da" ? "da-DK" : "en-US", {
    day: "numeric",
    month: "short",
  });
  return { label: `${formatted}${timeText}`, tone: "neutral" };
}

class MjTodoCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { entities: [], mode: "compact", hide_completed: true, todo_options: {} };
    this._hass = null;
    this._selectedEntityId = readStoredSelectedList();
    this._isCompletedExpanded = false;
    this._showAllCompleted = false;
    this._hasUserToggledCompleted = false;
    this._isSelectionMode = false;
    this._selectedItemKeys = new Set();
    this._isConfirmingClear = false;
    this._isBusyAction = false;
    this._showLoadingSkeleton = false;
    this._itemsByEntity = new Map();
    this._fetchedDigestByEntity = new Map();
    this._fetchSeq = 0;
    this._hasPrefetchedAll = false;
    this._shellMounted = false;
    this._hassThrottleTimer = null;
    this._skeletonDelayTimer = null;
    this._clearConfirmTimer = null;
    this._closeMenuFn = null;
    this._activeDialogSession = null;
    this._draftNewTask = "";
    this._pendingItemsFade = false;
    this._activeAnimations = new Map();
    this._completingKeys = new Set();
    this._completionTimers = new Set();
    this._isDraggingOrder = false;
    this._activeDragCleanup = null;
    this._deferredRefreshAfterExit = false;
    this._onCardPrefsChanged = () => {
      const nextList = readStoredSelectedList();
      if (nextList && nextList !== this._selectedEntityId) {
        this._selectedEntityId = nextList;
        this._pendingItemsFade = true;
        this._showAllCompleted = false;
        this._exitSelectionMode();
      }
      if (this.isConnected && this._hass) {
        this._render();
        this._ensureSelectedItemsFresh(true);
      }
    };
    this._onTodoMutated = (event) => {
      if (event?.detail?.source === this) {
        return;
      }
      const mutatedEntityId = String(event?.detail?.entityId || "");
      if (mutatedEntityId) {
        this._fetchedDigestByEntity.delete(mutatedEntityId);
      } else {
        this._fetchedDigestByEntity.clear();
      }
      if (this._isDraggingOrder || this._completingKeys.size > 0) {
        this._deferredRefreshAfterExit = true;
        return;
      }
      if (
        this.isConnected &&
        this._hass &&
        (!mutatedEntityId || mutatedEntityId === this._selectedEntityId)
      ) {
        void this._ensureSelectedItemsFresh(true);
      }
    };
  }

  static getConfigForm() {
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        {
          name: "entities",
          selector: {
            entity: {
              domain: "todo",
              multiple: true,
            },
          },
        },
        {
          name: "mode",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "compact", label: translate("editor.mode_compact", editorLang) },
                { value: "page", label: translate("editor.mode_page", editorLang) },
              ],
            },
          },
        },
        { name: "hide_completed", selector: { boolean: {} } },
      ],
      computeLabel: (schema, localize) => {
        const language = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
        return (
          translate(`editor.${schema.name}`, language) ||
          (typeof localize === "function" ? localize(schema.name) : schema.name)
        );
      },
    };
  }

  static getStubConfig(_hass, entities = []) {
    const todoIds = entities.filter((entityId) => entityId.startsWith("todo.")).slice(0, 3);
    return {
      entities: todoIds,
      mode: "compact",
      hide_completed: true,
    };
  }

  setConfig(config) {
    const rawEntities = Array.isArray(config?.entities)
      ? config.entities.filter(Boolean)
      : config?.entity
        ? [config.entity]
        : [];
    const hideCompleted = config?.hide_completed !== false;
    this._config = {
      entities: rawEntities,
      mode: config?.mode === "page" ? "page" : "compact",
      hide_completed: hideCompleted,
      todo_options:
        config?.todo_options && typeof config.todo_options === "object" ? config.todo_options : {},
      ...(config || {}),
    };
    if (!this._hasUserToggledCompleted) {
      this._isCompletedExpanded = !hideCompleted;
    }
    if (this.isConnected && this._hass) {
      this._render();
      this._ensureSelectedItemsFresh(false);
    }
  }

  connectedCallback() {
    triggerCardMountFade(this);
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._onCardPrefsChanged);
    window.addEventListener(PREFS_SYNC_EVENT_NAME, this._onCardPrefsChanged);
    window.addEventListener(TODO_MUTATED_EVENT_NAME, this._onTodoMutated);
    if (this._hass) {
      void ensureDashboardPrefsSynced(this._hass);
      this._render();
      this._ensureSelectedItemsFresh(true);
    }
  }

  disconnectedCallback() {
    window.removeEventListener(CARD_PREFS_EVENT_NAME, this._onCardPrefsChanged);
    window.removeEventListener(PREFS_SYNC_EVENT_NAME, this._onCardPrefsChanged);
    window.removeEventListener(TODO_MUTATED_EVENT_NAME, this._onTodoMutated);
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._skeletonDelayTimer !== null) {
      window.clearTimeout(this._skeletonDelayTimer);
      this._skeletonDelayTimer = null;
    }
    if (this._clearConfirmTimer !== null) {
      window.clearTimeout(this._clearConfirmTimer);
      this._clearConfirmTimer = null;
    }
    if (this._closeMenuFn) {
      this._closeMenuFn();
      this._closeMenuFn = null;
    }
    if (this._activeDialogSession) {
      this._activeDialogSession.close({ animate: false, popHistory: false });
      this._activeDialogSession = null;
    }
    if (this._activeDragCleanup) {
      this._activeDragCleanup();
      this._activeDragCleanup = null;
    }
    for (const timerId of this._completionTimers) {
      window.clearTimeout(timerId);
    }
    this._completionTimers.clear();
    for (const activeAnims of this._activeAnimations.values()) {
      for (const anim of activeAnims) {
        try {
          anim.cancel();
        } catch {
          // Ignore cancel errors.
        }
      }
    }
    this._activeAnimations.clear();
  }

  set hass(hass) {
    const isFirstHass = !this._hass && Boolean(hass);
    this._hass = hass;
    if (hass) {
      void ensureDashboardPrefsSynced(hass);
    }
    if (!this.isConnected) {
      return;
    }
    if (isFirstHass) {
      this._render();
      this._ensureSelectedItemsFresh(true);
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (this.isConnected && this._hass) {
        if (this._completingKeys.size > 0 || this._isDraggingOrder) {
          this._deferredRefreshAfterExit = true;
          return;
        }
        this._ensureSelectedItemsFresh(false);
      }
    }, 240);
  }

  getCardSize() {
    return this._config.mode === "page" ? 8 : 6;
  }

  getGridOptions() {
    return {
      columns: "full",
      min_columns: 6,
    };
  }

  _resolveAllDiscoveredLists() {
    if (!this._hass?.states) {
      return this._config.entities || [];
    }
    if (Array.isArray(this._config.entities) && this._config.entities.length > 0) {
      return this._config.entities.filter((entityId) => Boolean(this._hass.states[entityId]));
    }
    if (this._cachedTodoStatesRef === this._hass.states && Array.isArray(this._cachedTodoLists)) {
      return this._cachedTodoLists;
    }
    const discovered = Object.keys(this._hass.states)
      .filter((entityId) => entityId.startsWith("todo."))
      .sort((left, right) =>
        getListDisplayName(this._hass, left).localeCompare(getListDisplayName(this._hass, right))
      );
    this._cachedTodoStatesRef = this._hass.states;
    this._cachedTodoLists = discovered;
    return discovered;
  }

  _resolveAccessibleLists({ includeHidden = false, includeAllForAdmin = false } = {}) {
    const allLists = this._resolveAllDiscoveredLists();
    if (!this._hass) {
      return allLists;
    }
    return resolveVisibleTodoEntitiesForUser(this._hass, allLists, {
      todoOptions: this._config.todo_options,
      hiddenListIds: readStoredHiddenLists(),
      includeHidden,
      includeAllForAdmin,
    });
  }

  _resolveSelectedEntity(visibleLists) {
    if (!visibleLists.length) {
      return "";
    }
    if (this._selectedEntityId && visibleLists.includes(this._selectedEntityId)) {
      return this._selectedEntityId;
    }
    this._selectedEntityId = visibleLists[0];
    return this._selectedEntityId;
  }

  _exitSelectionMode() {
    this._isSelectionMode = false;
    this._selectedItemKeys.clear();
    this._isConfirmingClear = false;
  }

  _getEntityDigest(entityId) {
    const stateObj = this._hass?.states?.[entityId];
    return `${entityId}:${stateObj?.state ?? ""}:${stateObj?.last_updated || ""}`;
  }

  async _ensureSelectedItemsFresh(force = false) {
    if (!this._hass || typeof this._hass.callWS !== "function") {
      return;
    }
    if (this._completingKeys.size > 0) {
      this._deferredRefreshAfterExit = true;
      return;
    }

    const visibleLists = this._resolveAccessibleLists();
    const selectedEntityId = this._resolveSelectedEntity(visibleLists);
    if (!selectedEntityId) {
      return;
    }

    // Batch-fetch all visible lists in one WebSocket call on first load so switching
    // to any sibling list is 100% instantaneous with zero skeleton flicker.
    const shouldBatchPrefetch = !this._hasPrefetchedAll && visibleLists.length > 1;
    const currentDigest = this._getEntityDigest(selectedEntityId);
    if (!force && !shouldBatchPrefetch && this._fetchedDigestByEntity.get(selectedEntityId) === currentDigest) {
      return;
    }

    const seq = ++this._fetchSeq;
    const isSelectedUncached = !this._itemsByEntity.has(selectedEntityId);
    if (this._skeletonDelayTimer !== null) {
      window.clearTimeout(this._skeletonDelayTimer);
      this._skeletonDelayTimer = null;
    }
    if (isSelectedUncached) {
      this._skeletonDelayTimer = window.setTimeout(() => {
        this._skeletonDelayTimer = null;
        if (
          this.isConnected &&
          seq === this._fetchSeq &&
          !this._itemsByEntity.has(this._selectedEntityId)
        ) {
          this._showLoadingSkeleton = true;
          this._render();
        }
      }, SKELETON_DELAY_MS);
    }

    try {
      if (shouldBatchPrefetch) {
        this._hasPrefetchedAll = true;
        const batchPayload = await fetchMultipleTodoListsItems(this._hass, visibleLists, {
          includeCompleted: true,
        });
        if (!this.isConnected || seq !== this._fetchSeq) {
          return;
        }
        for (const listId of visibleLists) {
          if (batchPayload[listId]) {
            this._itemsByEntity.set(listId, batchPayload[listId]);
            this._fetchedDigestByEntity.set(listId, this._getEntityDigest(listId));
          }
        }
      } else {
        const payload = await fetchTodoListItems(this._hass, selectedEntityId, {
          includeCompleted: true,
        });
        if (!this.isConnected || seq !== this._fetchSeq) {
          return;
        }
        this._itemsByEntity.set(selectedEntityId, payload);
        this._fetchedDigestByEntity.set(selectedEntityId, this._getEntityDigest(selectedEntityId));
      }

      const activePayload = this._itemsByEntity.get(selectedEntityId) || { active: [], completed: [] };
      const validKeys = new Set(activePayload.active.map(getItemKey));
      for (const key of Array.from(this._selectedItemKeys)) {
        if (!validKeys.has(key)) {
          this._selectedItemKeys.delete(key);
        }
      }
      if (this._selectedItemKeys.size === 0 && activePayload.active.length === 0) {
        this._isSelectionMode = false;
      }
    } catch {
      // Keep previously loaded items if transient WS fetch fails.
    } finally {
      if (this._skeletonDelayTimer !== null) {
        window.clearTimeout(this._skeletonDelayTimer);
        this._skeletonDelayTimer = null;
      }
      if (this.isConnected && seq === this._fetchSeq) {
        this._showLoadingSkeleton = false;
        this._render();
      }
    }
  }

  _selectList(entityId) {
    if (!entityId || entityId === this._selectedEntityId) {
      return;
    }
    triggerHaptic("light");
    this._selectedEntityId = entityId;
    this._pendingItemsFade = true;
    this._showAllCompleted = false;
    this._isConfirmingClear = false;
    this._exitSelectionMode();
    writeStoredSelectedList(entityId, this._hass);
    this._render();
    void this._ensureSelectedItemsFresh(false);
  }

  _toggleSelectionModeAnimated() {
    triggerHaptic("selection");
    const nextMode = !this._isSelectionMode;
    if (nextMode) {
      this._isSelectionMode = true;
      this._selectedItemKeys.clear();
      this._render();
      const batchBar = this.shadowRoot?.getElementById("todo-batch-bar");
      if (batchBar && !prefersReducedMotion() && typeof batchBar.animate === "function") {
        batchBar.animate(
          [
            { opacity: 0, transform: "translateY(-2px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 150, easing: "cubic-bezier(0.2, 0, 0, 1)" }
        );
      }
    } else {
      this._exitSelectionMode();
      this._render();
      const addForm = this.shadowRoot?.getElementById("todo-add-form");
      if (addForm && !prefersReducedMotion() && typeof addForm.animate === "function") {
        addForm.animate(
          [
            { opacity: 0.35 },
            { opacity: 1 },
          ],
          { duration: 150, easing: "ease-out" }
        );
      }
    }
  }

  /**
   * Updates row selection highlights, checkboxes, and batch bar controls in-place
   * without rebuilding DOM so the batch toolbar never flickers on selection clicks.
   */
  _syncSelectionDomInPlace(activeItems, language) {
    const selectedCount = this._selectedItemKeys.size;
    const allSelected =
      activeItems.length > 0 &&
      activeItems.every((item) => this._selectedItemKeys.has(getItemKey(item)));

    const countEl = this.shadowRoot?.getElementById("todo-batch-count");
    if (countEl) {
      countEl.textContent = translate("todo.selected_count", language, { count: selectedCount });
    }
    const selectAllBtn = this.shadowRoot?.getElementById("todo-select-all-btn");
    if (selectAllBtn) {
      selectAllBtn.classList.toggle("is-active", allSelected);
      const iconEl = selectAllBtn.querySelector("ha-icon");
      if (iconEl) {
        iconEl.setAttribute(
          "icon",
          allSelected ? "mdi:check-circle" : "mdi:check-circle-outline"
        );
      }
    }
    const moveBtn = this.shadowRoot?.getElementById("todo-batch-move-btn");
    if (moveBtn) {
      moveBtn.disabled = selectedCount === 0 || this._isBusyAction;
    }
    const deleteBtn = this.shadowRoot?.getElementById("todo-batch-delete-btn");
    if (deleteBtn) {
      deleteBtn.disabled = selectedCount === 0 || this._isBusyAction;
    }

    this.shadowRoot?.querySelectorAll("[data-item-row-idx]").forEach((rowEl) => {
      const index = Number(rowEl.getAttribute("data-item-row-idx"));
      const item = activeItems[index];
      if (!item) return;
      const isSelected = this._selectedItemKeys.has(getItemKey(item));
      rowEl.classList.toggle("is-selected", isSelected);
      const checkBtn = rowEl.querySelector("[data-item-check]");
      if (checkBtn) {
        checkBtn.classList.toggle("is-checked", isSelected);
        const iconEl = checkBtn.querySelector("ha-icon");
        if (iconEl) {
          iconEl.setAttribute(
            "icon",
            isSelected ? "mdi:check-circle" : "mdi:checkbox-blank-circle-outline"
          );
        }
      }
    });
  }

  _getCompletedPageSize() {
    return this._config.mode === "compact" ? COMPLETED_POPUP_PAGE_SIZE : COMPLETED_INITIAL_PAGE_SIZE;
  }

  _buildCompletedRowsHtml(completedItems, { canUpdate, canDelete, language }) {
    const pageSize = this._getCompletedPageSize();
    const visibleCompletedItems = this._showAllCompleted
      ? completedItems
      : completedItems.slice(0, pageSize);
    const hasMoreCompleted =
      !this._showAllCompleted && completedItems.length > pageSize;

    return `
      ${visibleCompletedItems
        .map(
          (item, idx) => `
            <div class="todo-item-row is-completed">
              <button
                type="button"
                class="todo-check-btn is-checked"
                data-completed-restore="${idx}"
                aria-label="${escapeHtml(`${translate("todo.restore_item", language)}: ${item.summary}`)}"
                title="${escapeHtml(translate("todo.restore_item", language))}"
                ${!canUpdate ? "disabled" : ""}
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:check-circle"></ha-icon>
              </button>
              <div class="todo-row-main" style="cursor:default;">
                <span class="todo-row-top">
                  <span class="todo-row-summary">${escapeHtml(item.summary)}</span>
                </span>
              </div>
              ${
                canDelete
                  ? `
                    <button
                      type="button"
                      class="todo-row-delete"
                      data-completed-delete="${idx}"
                      aria-label="${escapeHtml(`${translate("todo.delete_item", language)}: ${item.summary}`)}"
                      title="${escapeHtml(translate("todo.delete_item", language))}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:close"></ha-icon>
                    </button>
                  `
                  : ""
              }
            </div>
          `
        )
        .join("")}
      ${
        hasMoreCompleted
          ? `
            <div class="todo-show-more-row">
              <button type="button" class="todo-pill-btn" id="todo-show-more-completed">
                <ha-ripple></ha-ripple>
                <span>${escapeHtml(
                  translate("todo.show_more_completed", language, {
                    count: completedItems.length,
                  })
                )}</span>
              </button>
            </div>
          `
          : ""
      }
    `;
  }

  _bindCompletedRowEvents(completedItems, language) {
    const pageSize = this._getCompletedPageSize();
    const visibleCompletedItems = this._showAllCompleted
      ? completedItems
      : completedItems.slice(0, pageSize);

    this.shadowRoot?.getElementById("todo-show-more-completed")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._showAllCompleted = true;
      const innerEl = this.shadowRoot?.getElementById("todo-completed-inner");
      const features = getTodoSupportedFeatures(this._hass, this._selectedEntityId);
      if (innerEl) {
        innerEl.innerHTML = this._buildCompletedRowsHtml(completedItems, {
          canUpdate: (features & TODO_FEATURE_UPDATE) !== 0,
          canDelete: (features & TODO_FEATURE_DELETE) !== 0,
          language,
        });
        this._bindCompletedRowEvents(completedItems, language);
      }
    });

    this.shadowRoot?.querySelectorAll("[data-completed-restore]").forEach((btnEl) => {
      btnEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const index = Number(btnEl.getAttribute("data-completed-restore"));
        const item = visibleCompletedItems[index];
        if (!item) return;
        void this._handleRestoreCompletedItem(item);
      });
    });

    this.shadowRoot?.querySelectorAll("[data-completed-delete]").forEach((btnEl) => {
      btnEl.addEventListener("click", async (clickEvent) => {
        clickEvent.stopPropagation();
        const index = Number(btnEl.getAttribute("data-completed-delete"));
        const item = visibleCompletedItems[index];
        if (!item) return;
        triggerHaptic("light");
        try {
          await this._handleDeleteSingleItem(item);
          showHassToast(this, translate("todo.toast_deleted_one", language), 2000);
        } catch {
          showHassToast(this, translate("todo.toast_error", language), 3000);
        }
      });
    });
  }

  /**
   * Toggles the Completed section 100% in-place (zero full-card innerHTML rebuild)
   * so the chevron rotates smoothly, Clear completed fades in sync, and WAAPI height
   * reveal runs at 60fps without latency.
   */
  _toggleCompletedInPlace(completedItems, { canUpdate, canDelete, language }) {
    triggerHaptic("selection");
    this._hasUserToggledCompleted = true;
    this._isConfirmingClear = false;
    const nextExpanded = !this._isCompletedExpanded;
    this._isCompletedExpanded = nextExpanded;

    const toggleBtn = this.shadowRoot?.getElementById("todo-completed-toggle");
    const clearBtn = this.shadowRoot?.getElementById("todo-clear-completed-btn");
    const wrapEl = this.shadowRoot?.getElementById("todo-completed-wrap");
    const innerEl = this.shadowRoot?.getElementById("todo-completed-inner");

    if (toggleBtn) {
      toggleBtn.classList.toggle("is-expanded", nextExpanded);
      toggleBtn.setAttribute("aria-expanded", nextExpanded ? "true" : "false");
    }
    if (clearBtn) {
      clearBtn.classList.toggle("is-visible", nextExpanded);
      clearBtn.classList.remove("is-danger");
      clearBtn.tabIndex = nextExpanded ? 0 : -1;
      clearBtn.setAttribute("aria-hidden", nextExpanded ? "false" : "true");
    }
    if (!wrapEl || !innerEl) {
      this._render();
      return;
    }

    if (nextExpanded) {
      const wasHidden = wrapEl.hidden;
      if (innerEl.childElementCount === 0) {
        innerEl.innerHTML = this._buildCompletedRowsHtml(completedItems, {
          canUpdate,
          canDelete,
          language,
        });
        this._bindCompletedRowEvents(completedItems, language);
      }
      wrapEl.hidden = false;
      const isCompactPopup = this._config.mode === "compact";
      animateHeightReveal(wrapEl, innerEl, true, {
        activeMap: this._activeAnimations,
        animKey: "completed_section",
        wasCollapsed: wasHidden,
        durationMs: isCompactPopup ? 260 : 240,
        onFinished: () => {
          if (!isCompactPopup || !this._isCompletedExpanded) {
            return;
          }
          // If Completed expanded below a scrollable popup viewport, gently scroll it into view.
          const scrollContainer = findComposedScrollContainer(wrapEl);
          if (scrollContainer) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const wrapRect = wrapEl.getBoundingClientRect();
            const hiddenBelow = wrapRect.bottom - containerRect.bottom;
            if (hiddenBelow > 24) {
              const targetDelta = Math.min(hiddenBelow + 16, Math.max(160, containerRect.height * 0.45));
              scrollContainer.scrollBy({
                top: targetDelta,
                behavior: prefersReducedMotion() ? "auto" : "smooth",
              });
            }
          }
        },
      });
    } else {
      animateHeightReveal(wrapEl, innerEl, false, {
        activeMap: this._activeAnimations,
        animKey: "completed_section",
        onFinished: () => {
          if (!this._isCompletedExpanded) {
            wrapEl.hidden = true;
            if (this._showAllCompleted) {
              this._showAllCompleted = false;
              innerEl.innerHTML = "";
            }
          }
        },
      });
    }
  }

  async _handleAddItem(rawSummaryOrPayload, targetEntityIdOverride = null) {
    const isRichPayload =
      Boolean(rawSummaryOrPayload) && typeof rawSummaryOrPayload === "object";
    const summary = String(
      isRichPayload ? rawSummaryOrPayload.summary || "" : rawSummaryOrPayload || ""
    ).trim();
    const due = isRichPayload ? String(rawSummaryOrPayload.due || "").trim() : "";
    const description = isRichPayload
      ? String(rawSummaryOrPayload.description || "").trim()
      : "";
    const entityId = targetEntityIdOverride || this._selectedEntityId;
    if (!summary || !entityId || !this._hass || this._isBusyAction) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    triggerHaptic("light");
    this._draftNewTask = "";
    const addInput = this.shadowRoot?.getElementById("todo-add-input");
    if (addInput) {
      addInput.value = "";
    }

    const features = getTodoSupportedFeatures(this._hass, entityId);
    const canMove = (features & TODO_FEATURE_MOVE) !== 0;
    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    const previousUids = new Set(existing.active.map((entry) => entry.uid).filter(Boolean));
    const optimisticItem = {
      uid: "",
      summary,
      status: "needs_action",
      due,
      description,
      todoId: entityId,
    };
    this._itemsByEntity.set(entityId, {
      active: canMove
        ? [optimisticItem, ...existing.active]
        : [...existing.active, optimisticItem],
      completed: existing.completed,
    });
    if (entityId === this._selectedEntityId) {
      this._render();
    }

    try {
      const richPayload = buildTodoItemServicePayload({ summary, due, description }, features);
      try {
        await this._hass.callService("todo", "add_item", {
          entity_id: entityId,
          ...richPayload,
        });
      } catch (richError) {
        if (Object.keys(richPayload).length > 1) {
          await this._hass.callService("todo", "add_item", {
            entity_id: entityId,
            item: summary,
          });
        } else {
          throw richError;
        }
      }
      softInvalidateTodoItemsCache(entityId);
      const fresh = await fetchTodoListItems(this._hass, entityId, { includeCompleted: true });
      if (canMove && Array.isArray(fresh.active) && fresh.active.length > 1) {
        let addedIndex = fresh.active.findIndex(
          (entry) => entry.uid && !previousUids.has(entry.uid) && entry.summary === summary
        );
        if (addedIndex === -1) {
          for (let idx = fresh.active.length - 1; idx >= 0; idx -= 1) {
            if (fresh.active[idx].uid && fresh.active[idx].summary === summary) {
              addedIndex = idx;
              break;
            }
          }
        }
        if (addedIndex > 0) {
          const addedItem = fresh.active[addedIndex];
          const didMoveToTop = await moveTodoItem(this._hass, entityId, addedItem.uid, null);
          if (didMoveToTop) {
            fresh.active = [
              addedItem,
              ...fresh.active.slice(0, addedIndex),
              ...fresh.active.slice(addedIndex + 1),
            ];
          }
        }
      }
      this._itemsByEntity.set(entityId, fresh);
      const stateObj = this._hass?.states?.[entityId];
      this._fetchedDigestByEntity.set(
        entityId,
        `${stateObj?.state ?? ""}|${stateObj?.last_updated || ""}`
      );
      notifyTodoItemsMutated(entityId, this);
      showHassToast(this, translate("todo.toast_added", language, { name: summary }), 2200);
      if (this.isConnected) {
        this._render();
      }
    } catch {
      showHassToast(this, translate("todo.toast_error", language), 3000);
      await this._ensureSelectedItemsFresh(true);
    }
  }

  /**
   * Completes an active task with a satisfying 2-stage micro-interaction:
   * 1. Checkmark pop + animated strikethrough line across the task text.
   * 2. Smooth WAAPI row height collapse so remaining tasks glide upward cleanly.
   */
  async _handleCompleteActiveItem(item, rowIndex) {
    const entityId = this._selectedEntityId;
    const itemKey = getItemKey(item);
    if (!entityId || !itemKey || !this._hass || this._isBusyAction || this._completingKeys.has(itemKey)) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    triggerHaptic("light");
    this._completingKeys.add(itemKey);

    // Fire the HA service call immediately in parallel with the exit animation.
    const servicePromise = this._hass
      .callService("todo", "update_item", {
        entity_id: entityId,
        item: itemKey,
        status: "completed",
      })
      .then(() => {
        softInvalidateTodoItemsCache(entityId);
        return true;
      })
      .catch(() => false);

    const rowEl = this.shadowRoot?.querySelector(`[data-item-row-idx="${rowIndex}"]`);
    const shouldAnimate = Boolean(rowEl && !prefersReducedMotion() && typeof rowEl.animate === "function");

    if (shouldAnimate && rowEl) {
      rowEl.classList.add("is-completing");
      const checkBtn = rowEl.querySelector("[data-item-check]");
      const checkIcon = checkBtn?.querySelector("ha-icon");
      if (checkBtn) {
        checkBtn.classList.add("is-checked", "is-check-pop");
      }
      if (checkIcon) {
        checkIcon.setAttribute("icon", "mdi:check-circle");
      }

      await new Promise((resolve) => {
        const timerId = window.setTimeout(() => {
          this._completionTimers.delete(timerId);
          resolve();
        }, COMPLETE_STRIKE_HOLD_MS);
        this._completionTimers.add(timerId);
      });

      if (this.isConnected && rowEl.isConnected) {
        const startHeight = rowEl.getBoundingClientRect().height;
        rowEl.style.overflow = "hidden";
        rowEl.style.minHeight = "0";
        rowEl.style.boxSizing = "border-box";
        const collapseAnim = rowEl.animate(
          [
            {
              height: `${startHeight}px`,
              opacity: 0.55,
              paddingTop: "4px",
              paddingBottom: "4px",
              borderTopWidth: "1px",
            },
            {
              height: "0px",
              opacity: 0,
              paddingTop: "0px",
              paddingBottom: "0px",
              borderTopWidth: "0px",
            },
          ],
          {
            duration: COMPLETE_COLLAPSE_MS,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            fill: "forwards",
          }
        );
        await new Promise((resolve) => {
          collapseAnim.addEventListener("finish", resolve, { once: true });
          collapseAnim.addEventListener("cancel", resolve, { once: true });
        });
      }
    }

    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    this._itemsByEntity.set(entityId, {
      active: existing.active.filter((entry) => getItemKey(entry) !== itemKey),
      completed: [{ ...item, status: "completed" }, ...existing.completed],
    });
    this._completingKeys.delete(itemKey);
    if (this.isConnected) {
      this._render();
    }

    const didSucceed = await servicePromise;
    if (didSucceed) {
      notifyTodoItemsMutated(entityId, this);
      showHassToast(
        this,
        translate("todo.toast_completed", language, { name: item.summary }),
        2200
      );
    } else {
      showHassToast(this, translate("todo.toast_error", language), 3000);
    }

    if (this._completingKeys.size === 0) {
      this._deferredRefreshAfterExit = false;
      await this._ensureSelectedItemsFresh(true);
    }
  }

  async _handleRestoreCompletedItem(item) {
    const entityId = this._selectedEntityId;
    const itemKey = getItemKey(item);
    if (!entityId || !itemKey || !this._hass || this._isBusyAction) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    triggerHaptic("light");

    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    this._itemsByEntity.set(entityId, {
      active: [{ ...item, status: "needs_action" }, ...existing.active],
      completed: existing.completed.filter((entry) => getItemKey(entry) !== itemKey),
    });
    this._render();

    try {
      await this._hass.callService("todo", "update_item", {
        entity_id: entityId,
        item: itemKey,
        status: "needs_action",
      });
      softInvalidateTodoItemsCache(entityId);
      notifyTodoItemsMutated(entityId, this);
      showHassToast(this, translate("todo.toast_restored", language, { name: item.summary }), 2200);
      await this._ensureSelectedItemsFresh(true);
    } catch {
      showHassToast(this, translate("todo.toast_error", language), 3000);
      await this._ensureSelectedItemsFresh(true);
    }
  }

  async _handleDeleteSingleItem(item) {
    const entityId = this._selectedEntityId;
    const itemKey = getItemKey(item);
    if (!entityId || !itemKey || !this._hass) {
      return;
    }
    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    this._itemsByEntity.set(entityId, {
      active: existing.active.filter((entry) => getItemKey(entry) !== itemKey),
      completed: existing.completed.filter((entry) => getItemKey(entry) !== itemKey),
    });
    this._render();

    await this._hass.callService("todo", "remove_item", {
      entity_id: entityId,
      item: itemKey,
    });
    softInvalidateTodoItemsCache(entityId);
    notifyTodoItemsMutated(entityId, this);
    await this._ensureSelectedItemsFresh(true);
  }

  async _handleSaveEditedItem(
    updatedItem,
    { originalItemKey = "", useDatetimeInput, hadDue, hadDescription }
  ) {
    const entityId = this._selectedEntityId;
    const itemKey = originalItemKey || getItemKey(updatedItem);
    if (!entityId || !itemKey || !this._hass) {
      return;
    }

    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    this._itemsByEntity.set(entityId, {
      active: existing.active.map((entry) =>
        getItemKey(entry) === itemKey
          ? {
              ...entry,
              summary: updatedItem.summary,
              due: updatedItem.due,
              description: updatedItem.description,
            }
          : entry
      ),
      completed: existing.completed,
    });
    this._render();

    const serviceData = {
      entity_id: entityId,
      item: itemKey,
      rename: updatedItem.summary,
    };
    const features = getTodoSupportedFeatures(this._hass, entityId);
    const cleanDue = String(updatedItem.due || "").trim();
    if (cleanDue) {
      if (useDatetimeInput && (features & 32) !== 0) {
        serviceData.due_datetime = cleanDue.length === 16 ? `${cleanDue}:00` : cleanDue;
      } else if ((features & 16) !== 0) {
        serviceData.due_date = cleanDue.slice(0, 10);
      }
    } else if (hadDue && (features & 16) !== 0) {
      serviceData.due_date = null;
    }
    if ((features & 64) !== 0 && (updatedItem.description || hadDescription)) {
      serviceData.description = updatedItem.description || "";
    }
    try {
      await this._hass.callService("todo", "update_item", serviceData);
      softInvalidateTodoItemsCache(entityId);
      notifyTodoItemsMutated(entityId, this);
      await this._ensureSelectedItemsFresh(true);
    } catch (error) {
      await this._ensureSelectedItemsFresh(true);
      throw error;
    }
  }

  async _handleBatchMove(targetEntityId, itemsToMove = null, { silentToast = false } = {}) {
    const sourceEntityId = this._selectedEntityId;
    if (!sourceEntityId || !targetEntityId || sourceEntityId === targetEntityId || !this._hass) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const existing = this._itemsByEntity.get(sourceEntityId) || { active: [], completed: [] };
    const selectedItems =
      Array.isArray(itemsToMove) && itemsToMove.length > 0
        ? itemsToMove
        : existing.active.filter((item) => this._selectedItemKeys.has(getItemKey(item)));
    if (selectedItems.length === 0) {
      return;
    }

    const movedKeySet = new Set(
      selectedItems.map((item) =>
        String(item.uid || item.originalSummary || item.summary || "").trim()
      )
    );
    this._itemsByEntity.set(sourceEntityId, {
      active: existing.active.filter((entry) => !movedKeySet.has(getItemKey(entry))),
      completed: existing.completed,
    });
    const targetCache = this._itemsByEntity.get(targetEntityId);
    if (targetCache) {
      this._itemsByEntity.set(targetEntityId, {
        active: [
          ...selectedItems.map((item) => ({ ...item, todoId: targetEntityId })),
          ...targetCache.active,
        ],
        completed: targetCache.completed,
      });
    }
    this._exitSelectionMode();
    this._isBusyAction = true;
    this._render();

    try {
      const result = await moveTodoItemsBetweenLists(
        this._hass,
        sourceEntityId,
        targetEntityId,
        selectedItems
      );
      this._fetchedDigestByEntity.delete(targetEntityId);
      const targetName = getListDisplayName(this._hass, targetEntityId);
      if (!silentToast) {
        if (result.failedCount > 0 && result.movedCount > 0) {
          showHassToast(
            this,
            translate("todo.toast_moved_partial", language, {
              moved: result.movedCount,
              failed: result.failedCount,
            }),
            3200
          );
        } else if (result.movedCount > 0) {
          showHassToast(
            this,
            translate(
              result.movedCount === 1 ? "todo.toast_moved_one" : "todo.toast_moved_other",
              language,
              { count: result.movedCount, list: targetName }
            ),
            2800
          );
        } else {
          showHassToast(this, translate("todo.toast_error", language), 3000);
        }
      }
      await this._ensureSelectedItemsFresh(true);
    } finally {
      this._isBusyAction = false;
      this._render();
    }
  }

  async _handleBatchDelete() {
    const sourceEntityId = this._selectedEntityId;
    if (!sourceEntityId || !this._hass || this._isBusyAction) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const existing = this._itemsByEntity.get(sourceEntityId) || { active: [], completed: [] };
    const selectedItems = existing.active.filter((item) =>
      this._selectedItemKeys.has(getItemKey(item))
    );
    if (selectedItems.length === 0) {
      return;
    }

    const deleteKeySet = new Set(selectedItems.map(getItemKey));
    this._itemsByEntity.set(sourceEntityId, {
      active: existing.active.filter((entry) => !deleteKeySet.has(getItemKey(entry))),
      completed: existing.completed,
    });
    this._exitSelectionMode();
    this._isBusyAction = true;
    this._render();

    let deletedCount = 0;
    try {
      for (const item of selectedItems) {
        const itemKey = getItemKey(item);
        if (!itemKey) continue;
        try {
          await this._hass.callService("todo", "remove_item", {
            entity_id: sourceEntityId,
            item: itemKey,
          });
          deletedCount += 1;
        } catch {
          // Continue deleting remaining selected items.
        }
      }
      softInvalidateTodoItemsCache(sourceEntityId);
      if (deletedCount > 0) {
        notifyTodoItemsMutated(sourceEntityId, this);
        showHassToast(
          this,
          translate(
            deletedCount === 1 ? "todo.toast_deleted_one" : "todo.toast_deleted_other",
            language,
            { count: deletedCount }
          ),
          2400
        );
      }
      await this._ensureSelectedItemsFresh(true);
    } finally {
      this._isBusyAction = false;
      this._render();
    }
  }

  async _handleClearCompleted() {
    const entityId = this._selectedEntityId;
    if (!entityId || !this._hass || this._isBusyAction) {
      return;
    }
    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    if (existing.completed.length === 0) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);

    if (!this._isConfirmingClear) {
      triggerHaptic("selection");
      this._isConfirmingClear = true;
      const clearBtn = this.shadowRoot?.getElementById("todo-clear-completed-btn");
      if (clearBtn) {
        clearBtn.classList.add("is-danger");
        clearBtn.querySelector("ha-icon")?.setAttribute("icon", "mdi:alert-outline");
        const labelSpan = clearBtn.querySelector("span");
        if (labelSpan) {
          labelSpan.textContent = translate("todo.clear_completed_confirm", language, {
            count: existing.completed.length,
          });
        }
      }
      if (this._clearConfirmTimer !== null) {
        window.clearTimeout(this._clearConfirmTimer);
      }
      this._clearConfirmTimer = window.setTimeout(() => {
        this._clearConfirmTimer = null;
        if (this._isConfirmingClear) {
          this._isConfirmingClear = false;
          const btn = this.shadowRoot?.getElementById("todo-clear-completed-btn");
          if (btn) {
            btn.classList.remove("is-danger");
            btn.querySelector("ha-icon")?.setAttribute("icon", "mdi:broom");
            const labelSpan = btn.querySelector("span");
            if (labelSpan) {
              labelSpan.textContent = translate("todo.clear_completed", language);
            }
          }
        }
      }, 4000);
      return;
    }

    if (this._clearConfirmTimer !== null) {
      window.clearTimeout(this._clearConfirmTimer);
      this._clearConfirmTimer = null;
    }
    this._isConfirmingClear = false;
    this._isBusyAction = true;
    triggerHaptic("medium");
    this._itemsByEntity.set(entityId, {
      active: existing.active,
      completed: [],
    });
    this._render();

    try {
      await clearCompletedTodoItems(this._hass, entityId, existing.completed);
      showHassToast(this, translate("todo.toast_cleared_completed", language), 2400);
      await this._ensureSelectedItemsFresh(true);
    } catch {
      showHassToast(this, translate("todo.toast_error", language), 3000);
      await this._ensureSelectedItemsFresh(true);
    } finally {
      this._isBusyAction = false;
      this._render();
    }
  }

  _openManageListsDialog() {
    if (!this._hass) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const manageableLists = this._resolveAccessibleLists({
      includeHidden: true,
      includeAllForAdmin: true,
    });
    this._activeDialogSession = openTodoManageListsDialog({
      hostElement: this,
      hass: this._hass,
      language,
      allTodoIds: manageableLists,
      todoOptions: this._config.todo_options,
      hiddenListIds: readStoredHiddenLists(),
      onToggleHidden: (nextHiddenIds) => {
        writeStoredHiddenLists(nextHiddenIds, this._hass);
        this._render();
        void this._ensureSelectedItemsFresh(false);
      },
      onAccessChanged: () => {
        this._render();
        void this._ensureSelectedItemsFresh(true);
      },
    });
  }

  _openCreateItemDialog(visibleLists) {
    if (!this._hass || !this._selectedEntityId) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    this._activeDialogSession = openTodoItemDialog({
      hostElement: this,
      hass: this._hass,
      language,
      mode: "create",
      sourceEntityId: this._selectedEntityId,
      item: {
        summary: this._draftNewTask || "",
        due: "",
        description: "",
      },
      targetLists: visibleLists,
      onSave: (createdItem, meta) =>
        this._handleAddItem(createdItem, meta?.targetEntityId || this._selectedEntityId),
    });
  }

  _openEditItemDialog(item, visibleLists) {
    if (!this._hass || !this._selectedEntityId || !item) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    this._activeDialogSession = openTodoItemDialog({
      hostElement: this,
      hass: this._hass,
      language,
      sourceEntityId: this._selectedEntityId,
      item,
      targetLists: visibleLists,
      onSave: (updatedItem, meta) =>
        this._handleSaveEditedItem(updatedItem, {
          ...meta,
          originalItemKey: getItemKey(item),
        }),
      onMove: (updatedItem, targetEntityId) =>
        this._handleBatchMove(
          targetEntityId,
          [
            {
              ...updatedItem,
              uid: item.uid || "",
              originalSummary: item.summary,
            },
          ],
          { silentToast: true }
        ),
      onDelete: (targetItem) => this._handleDeleteSingleItem(targetItem),
    });
  }

  _ensureShell() {
    if (this._shellMounted) {
      return;
    }
    this._shellMounted = true;
    const styleEl = document.createElement("style");
    styleEl.textContent = `
        :host {
          display: block;
          container-type: inline-size;
          font-family: ${HA_FONT_FAMILY};
          color: var(--primary-text-color);
          ${getMotionTokensCss()}
        }
        * {
          box-sizing: border-box;
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getSkeletonCss()}
        ${getNativeRippleSurfaceCss()}
        @keyframes todoCheckPop {
          0% { transform: scale(0.8); }
          55% { transform: scale(1.16); }
          100% { transform: scale(1); }
        }
        @keyframes todoStrikeDraw {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .todo-layout {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .todo-sidebar {
          display: none;
        }
        .todo-main-column {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .todo-mobile-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .todo-mobile-bar-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        ${getDropdownTriggerCss(".list-picker-btn")}
        .list-picker-btn {
          box-shadow: var(--ha-card-box-shadow, none);
          min-height: 38px;
          font-size: 14px;
          min-width: 0;
        }
        .todo-surface-card {
          border-radius: var(--ha-card-border-radius, 16px);
          overflow: clip;
        }
        .todo-items-fade {
          animation: mjFadeIn var(--mj-dur-fast, 140ms) var(--mj-ease-decelerate, ease-out);
        }
        .todo-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 18px 12px;
        }
        .todo-card-title-group {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .todo-card-title {
          font-size: var(--ha-card-header-font-size, 20px);
          font-weight: 500;
          line-height: 1.25;
          letter-spacing: -0.01em;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-scope-chip {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 26px;
          padding: 0 10px;
          border-radius: 999px;
          border: none;
          font-family: ${HA_FONT_FAMILY};
          font-size: 12px;
          font-weight: 500;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          cursor: pointer;
          overflow: hidden;
          --mdc-icon-size: 14px;
        }
        .todo-scope-chip.is-private {
          background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.15);
          color: var(--purple-color, #ab47bc);
        }
        .todo-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .todo-pill-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 38px;
          padding: 0 16px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.22));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
          --mdc-icon-size: 18px;
        }
        .todo-pill-btn ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size, 18px);
          height: var(--mdc-icon-size, 18px);
          flex-shrink: 0;
        }
        .todo-pill-btn:hover:not(:disabled) {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.13);
        }
        .todo-pill-btn.is-icon-only {
          width: 38px;
          padding: 0;
        }
        .todo-pill-btn.is-active {
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .todo-pill-btn.is-primary {
          border-color: transparent;
          background: var(--primary-color, #03a9f4);
          color: var(--text-primary-color, #ffffff);
          font-weight: 600;
        }
        .todo-pill-btn.is-danger {
          border-color: rgba(var(--rgb-error-color, 244, 67, 54), 0.35);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.12);
          color: var(--error-color, #f44336);
          font-weight: 600;
        }
        .todo-pill-btn:disabled {
          opacity: 0.45;
          cursor: default;
          border-color: var(--divider-color, rgba(150, 150, 150, 0.2));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
        }
        .todo-pill-btn:focus-visible,
        .todo-scope-chip:focus-visible,
        .todo-add-btn:focus-visible,
        .todo-check-btn:focus-visible,
        .todo-item-row:focus-visible,
        .todo-sidebar-item:focus-visible,
        .todo-completed-toggle:focus-visible,
        .todo-row-delete:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: -2px;
        }
        .todo-batch-wrap.is-sticky-top {
          position: sticky;
          top: 6px;
          z-index: 25;
          padding: 0 18px 14px;
        }
        .todo-layout.is-page-mode .todo-batch-wrap.is-sticky-top {
          top: calc(var(--mj-top-bar-offset, 8px));
        }
        .todo-batch-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          min-height: 44px;
          padding: 4px 10px;
          border-radius: 22px;
          background: var(--ha-card-background, var(--card-background-color));
          background-image: linear-gradient(
            rgba(var(--rgb-primary-color, 3, 169, 244), 0.11),
            rgba(var(--rgb-primary-color, 3, 169, 244), 0.11)
          );
          border: 1px solid rgba(var(--rgb-primary-color, 3, 169, 244), 0.3);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18), 0 1px 4px rgba(0, 0, 0, 0.08);
        }
        .todo-batch-bar .todo-pill-btn {
          height: 34px;
          padding: 0 13px;
          font-size: 13px;
          line-height: 1;
          --mdc-icon-size: 16px;
        }
        .todo-batch-left,
        .todo-batch-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .todo-batch-count {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-color, #03a9f4);
          white-space: nowrap;
        }
        .todo-add-form {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 18px 14px;
        }
        .todo-add-details-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
          background: var(--secondary-background-color, rgba(150, 150, 150, 0.08));
          color: var(--secondary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 20px;
          transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        .todo-add-details-btn:hover {
          color: var(--primary-text-color);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.35);
        }
        .todo-add-details-btn:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: -2px;
        }
        .todo-add-input {
          flex: 1;
          min-width: 0;
          height: 44px;
          padding: 0 16px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
          background: var(--secondary-background-color, rgba(150, 150, 150, 0.08));
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 14.5px;
          outline: none;
          transition: border-color 140ms ease, background-color 140ms ease;
        }
        .todo-add-input:focus {
          border-color: var(--primary-color, #03a9f4);
          background: var(--ha-card-background, var(--card-background-color));
        }
        .todo-add-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: none;
          background: var(--primary-color, #03a9f4);
          color: var(--text-primary-color, #ffffff);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 22px;
        }
        .todo-add-btn:disabled {
          opacity: 0.45;
          cursor: default;
        }
        .todo-items-list {
          display: flex;
          flex-direction: column;
        }
        .todo-item-row {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 16px 4px 10px;
          min-height: 52px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.12));
          overflow: hidden;
          transition: background-color 140ms ease, opacity 200ms ease;
        }
        .todo-item-row.is-interactive {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .todo-item-row:has(.todo-check-btn:hover, .todo-row-delete:hover, .todo-drag-handle:hover) > .todo-row-ripple {
          opacity: 0 !important;
        }
        .todo-item-row.is-dragging {
          position: relative;
          z-index: 8;
          background: var(--ha-card-background, var(--card-background-color));
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
          transition: box-shadow 140ms ease;
          pointer-events: none;
        }
        .todo-item-row.is-drag-sibling {
          transition: transform 180ms var(--mj-ease-decelerate, cubic-bezier(0.05, 0.7, 0.1, 1));
        }
        .todo-drag-handle {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 36px;
          margin-right: -6px;
          border-radius: 10px;
          color: var(--secondary-text-color);
          opacity: 0.52;
          cursor: grab;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          transition: opacity 140ms ease, color 140ms ease;
        }
        .todo-drag-handle:hover {
          opacity: 0.92;
          color: var(--primary-text-color);
        }
        .todo-drag-handle:active {
          cursor: grabbing;
        }
        .todo-item-row.is-selected {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
        }
        .todo-item-row.is-completing {
          opacity: 0.55;
          pointer-events: none;
        }
        .todo-item-row.is-completed {
          opacity: 0.72;
        }
        .todo-check-btn {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
          transition: color 140ms ease;
          --mdc-icon-size: 22px;
        }
        .todo-check-btn:hover {
          color: var(--primary-color, #03a9f4);
        }
        .todo-check-btn.is-checked {
          color: var(--primary-color, #03a9f4);
        }
        .todo-check-btn.is-check-pop ha-icon {
          animation: todoCheckPop 260ms cubic-bezier(0.2, 0, 0, 1);
        }
        .todo-row-main {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 3px;
          flex: 1;
          min-width: 0;
          padding: 8px 4px;
          color: inherit;
          text-align: left;
          font-family: ${HA_FONT_FAMILY};
        }
        .todo-row-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 0;
        }
        .todo-row-summary {
          position: relative;
          display: inline-block;
          max-width: 100%;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.35;
          color: var(--primary-text-color);
          word-break: break-word;
        }
        .todo-item-row.is-completing .todo-row-summary {
          color: var(--secondary-text-color);
        }
        .todo-item-row.is-completing .todo-row-summary::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: 52%;
          height: 1.5px;
          background: currentColor;
          transform-origin: left center;
          animation: todoStrikeDraw 220ms cubic-bezier(0.2, 0, 0, 1) forwards;
        }
        .todo-item-row.is-completed .todo-row-summary {
          text-decoration: line-through;
          color: var(--secondary-text-color);
        }
        .todo-row-desc {
          font-size: 12.5px;
          line-height: 1.35;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-due-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 26px;
          padding: 0 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          --mdc-icon-size: 14px;
        }
        .todo-due-pill.tone-today {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .todo-due-pill.tone-overdue {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.15);
          color: var(--error-color, #f44336);
          font-weight: 600;
        }
        .todo-row-delete {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 19px;
        }
        .todo-row-delete:hover {
          color: var(--error-color, #f44336);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.1);
        }
        .todo-completed-section {
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.025);
        }
        .todo-completed-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 14px 8px 10px;
        }
        .todo-completed-toggle {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          overflow: hidden;
          --mdc-icon-size: 19px;
        }
        .todo-completed-chevron {
          transition: transform 220ms cubic-bezier(0.2, 0, 0, 1);
        }
        .todo-completed-toggle.is-expanded .todo-completed-chevron {
          transform: rotate(180deg);
        }
        .todo-clear-btn {
          opacity: 0;
          transform: translateX(6px) scale(0.96);
          pointer-events: none;
          transition: opacity 180ms cubic-bezier(0.2, 0, 0, 1), transform 180ms cubic-bezier(0.2, 0, 0, 1), background-color 140ms ease, color 140ms ease;
        }
        .todo-clear-btn.is-visible {
          opacity: 1;
          transform: translateX(0) scale(1);
          pointer-events: auto;
        }
        .todo-completed-wrap {
          display: block;
        }
        .todo-completed-wrap[hidden] {
          display: none;
        }
        .todo-show-more-row {
          display: flex;
          justify-content: center;
          padding: 10px 14px 12px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.1));
        }
        .todo-empty-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 32px 20px;
          text-align: center;
          color: var(--secondary-text-color);
          font-size: 14px;
        }
        .todo-empty-box ha-icon {
          --mdc-icon-size: 32px;
          opacity: 0.65;
        }
        .todo-skeleton-card {
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .todo-skeleton-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .todo-skeleton-check {
          width: 22px;
          height: 22px;
          border-radius: 999px;
          flex-shrink: 0;
        }
        .todo-skeleton-text {
          height: 14px;
          border-radius: 999px;
          flex: 1;
        }

        /* Standalone full-page 2-column desktop workspace */
        @container (min-width: 760px) {
          .todo-layout.is-page-mode {
            flex-direction: row;
            align-items: flex-start;
            gap: 16px;
          }
          .todo-layout.is-page-mode .todo-mobile-bar {
            display: none;
          }
          .todo-layout.is-page-mode .todo-sidebar {
            display: flex;
            flex-direction: column;
            width: 280px;
            flex-shrink: 0;
          }
        }
        .todo-sidebar-card {
          display: flex;
          flex-direction: column;
          padding: 12px;
          gap: 10px;
          border-radius: var(--ha-card-border-radius, 16px);
        }
        .todo-sidebar-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .todo-sidebar-group-title {
          padding: 4px 12px 4px;
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .todo-sidebar-item {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          min-height: 44px;
          padding: 8px 12px;
          border-radius: 12px;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 14px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          overflow: hidden;
          transition: background-color 140ms ease, color 140ms ease;
        }
        .todo-sidebar-item:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .todo-sidebar-item.is-active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .todo-sidebar-item.is-action {
          color: var(--secondary-text-color);
        }
        .todo-sidebar-item.is-action:hover {
          color: var(--primary-text-color);
        }
        .todo-sidebar-item-left {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .todo-sidebar-item-left ha-icon {
          --mdc-icon-size: 20px;
          flex-shrink: 0;
        }
        .todo-sidebar-item-label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-sidebar-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 24px;
          height: 22px;
          padding: 0 7px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .todo-sidebar-item.is-active .todo-sidebar-count {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
          color: var(--primary-color, #03a9f4);
        }
        .todo-sidebar-footer {
          padding-top: 8px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.14));
        }
        ${getReducedMotionCss()}
    `;
    const mountEl = document.createElement("div");
    mountEl.id = "todo-mount";
    this.shadowRoot.innerHTML = "";
    this.shadowRoot.appendChild(styleEl);
    this.shadowRoot.appendChild(mountEl);
    this._mountEl = mountEl;
  }

  _renderSidebarHtml(visibleLists, selectedEntityId, language) {
    const privateLists = [];
    const sharedLists = [];
    for (const entityId of visibleLists) {
      const access = resolveTodoListAccess(this._hass, entityId, this._config.todo_options);
      if (access.scope === "private") {
        privateLists.push(entityId);
      } else {
        sharedLists.push(entityId);
      }
    }
    const showGroupHeaders = privateLists.length > 0 && sharedLists.length > 0;

    const renderGroup = (ids, groupTitle, isPrivateGroup) => {
      if (ids.length === 0) {
        return "";
      }
      return `
        <div class="todo-sidebar-group">
          ${showGroupHeaders ? `<div class="todo-sidebar-group-title">${escapeHtml(groupTitle)}</div>` : ""}
          ${ids
            .map((entityId) => {
              const name = getListDisplayName(this._hass, entityId);
              const rawCount = Number(this._hass.states?.[entityId]?.state);
              const countHtml =
                Number.isFinite(rawCount) && rawCount > 0
                  ? `<span class="todo-sidebar-count">${Math.round(rawCount)}</span>`
                  : "";
              const isActive = entityId === selectedEntityId;
              return `
                <button
                  type="button"
                  class="todo-sidebar-item ${isActive ? "is-active" : ""}"
                  data-select-list="${escapeHtml(entityId)}"
                  aria-current="${isActive ? "true" : "false"}"
                >
                  <ha-ripple></ha-ripple>
                  <span class="todo-sidebar-item-left">
                    <ha-icon icon="${isPrivateGroup ? "mdi:account-lock-outline" : "mdi:format-list-checks"}"></ha-icon>
                    <span class="todo-sidebar-item-label">${escapeHtml(name)}</span>
                  </span>
                  ${countHtml}
                </button>
              `;
            })
            .join("")}
        </div>
      `;
    };

    return `
      <aside class="todo-sidebar">
        <ha-card class="todo-sidebar-card">
          ${renderGroup(privateLists, translate("todo.group_private", language), true)}
          ${renderGroup(sharedLists, translate("todo.group_shared", language), false)}
          <div class="todo-sidebar-footer">
            <button type="button" class="todo-sidebar-item is-action" id="todo-sidebar-manage-btn">
              <ha-ripple></ha-ripple>
              <span class="todo-sidebar-item-left">
                <ha-icon icon="mdi:tune-variant"></ha-icon>
                <span class="todo-sidebar-item-label">${escapeHtml(translate("todo.manage_lists", language))}</span>
              </span>
            </button>
          </div>
        </ha-card>
      </aside>
    `;
  }

  _render() {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    this._ensureShell();
    const mountEl = this._mountEl || this.shadowRoot.getElementById("todo-mount");
    if (!mountEl) {
      return;
    }

    const existingInput = this.shadowRoot.getElementById("todo-add-input");
    const wasAddInputFocused =
      Boolean(existingInput) && this.shadowRoot.activeElement === existingInput;
    if (existingInput) {
      this._draftNewTask = existingInput.value;
    }

    const shouldFadeItems = this._pendingItemsFade;
    this._pendingItemsFade = false;

    const language = resolveLanguage(this._config, this._hass);
    const allDiscoveredLists = this._resolveAllDiscoveredLists();
    const visibleLists = this._resolveAccessibleLists();
    const selectedEntityId = this._resolveSelectedEntity(visibleLists);
    const isPageMode = this._config.mode === "page";

    if (!selectedEntityId) {
      const hasHiddenOrOtherLists =
        allDiscoveredLists.length > 0 &&
        (readStoredHiddenLists().length > 0 || this._hass.user?.is_admin === true);
      mountEl.innerHTML = `
        <ha-card class="todo-surface-card">
          <div class="todo-empty-box">
            <ha-icon icon="mdi:checkbox-marked-outline"></ha-icon>
            <span>${escapeHtml(
              translate(hasHiddenOrOtherLists ? "todo.no_visible_lists" : "todo.no_lists", language)
            )}</span>
            ${
              hasHiddenOrOtherLists
                ? `
                  <button type="button" class="todo-pill-btn is-active" id="todo-empty-manage-btn">
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:tune-variant"></ha-icon>
                    <span>${escapeHtml(translate("todo.manage_lists", language))}</span>
                  </button>
                `
                : ""
            }
          </div>
        </ha-card>
      `;
      this.shadowRoot.getElementById("todo-empty-manage-btn")?.addEventListener("click", () => {
        triggerHaptic("selection");
        this._openManageListsDialog();
      });
      return;
    }

    const listName = getListDisplayName(this._hass, selectedEntityId);
    const stateObj = this._hass.states[selectedEntityId];
    const rawCount = Number(stateObj?.state);
    const access = resolveTodoListAccess(this._hass, selectedEntityId, this._config.todo_options);
    const isPrivate = access.scope === "private";
    const ownerNames = isPrivate
      ? resolveTodoListOwnerNames(this._hass, selectedEntityId, this._config.todo_options)
      : [];
    const scopeLabel = isPrivate
      ? ownerNames.length > 0
        ? ownerNames.join(", ")
        : translate("todo.scope_private", language)
      : translate("todo.scope_shared", language);

    const features = getTodoSupportedFeatures(this._hass, selectedEntityId);
    const canCreate = (features & TODO_FEATURE_CREATE) !== 0;
    const canDelete = (features & TODO_FEATURE_DELETE) !== 0;
    const canUpdate = (features & TODO_FEATURE_UPDATE) !== 0;
    const listData = this._itemsByEntity.get(selectedEntityId) || { active: [], completed: [] };
    const activeItems = listData.active || [];
    const completedItems = listData.completed || [];
    const otherLists = visibleLists.filter((id) => id !== selectedEntityId);
    const selectedCount = this._selectedItemKeys.size;
    const allActiveSelected =
      activeItems.length > 0 &&
      activeItems.every((item) => this._selectedItemKeys.has(getItemKey(item)));

    const mobileBarHtml = `
      <div class="todo-mobile-bar">
        ${
          visibleLists.length > 1
            ? `
              <button
                type="button"
                class="list-picker-btn"
                id="todo-list-picker-btn"
                aria-haspopup="listbox"
                aria-expanded="false"
                title="${escapeHtml(translate("todo.switch_list", language))}"
                aria-label="${escapeHtml(translate("todo.switch_list", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${isPrivate ? "mdi:account-lock-outline" : "mdi:format-list-checks"}"></ha-icon>
                <span class="mj-dropdown-label">${escapeHtml(listName)}</span>
                ${Number.isFinite(rawCount) ? `<span class="mj-pill-count">${Math.round(rawCount)}</span>` : ""}
                <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
              </button>
            `
            : `<span></span>`
        }
        <div class="todo-mobile-bar-actions">
          <button
            type="button"
            class="todo-pill-btn is-icon-only"
            id="todo-mobile-manage-btn"
            title="${escapeHtml(translate("todo.manage_lists", language))}"
            aria-label="${escapeHtml(translate("todo.manage_lists", language))}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:tune-variant"></ha-icon>
          </button>
        </div>
      </div>
    `;

    const canReorder =
      (features & TODO_FEATURE_MOVE) !== 0 &&
      !this._isSelectionMode &&
      activeItems.length > 1;

    const batchBarHtml = this._isSelectionMode
      ? `
        <div
          class="todo-batch-wrap is-sticky-top"
          id="todo-batch-wrap"
          role="region"
          aria-label="${escapeHtml(translate("todo.select", language))}"
        >
          <div class="todo-batch-bar" id="todo-batch-bar">
            <div class="todo-batch-left">
              <button
                type="button"
                class="todo-pill-btn ${allActiveSelected ? "is-active" : ""}"
                id="todo-select-all-btn"
                ${this._isBusyAction ? "disabled" : ""}
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${allActiveSelected ? "mdi:check-circle" : "mdi:check-circle-outline"}"></ha-icon>
                <span>${escapeHtml(translate("todo.select_all", language))}</span>
              </button>
              <span class="todo-batch-count" id="todo-batch-count">${escapeHtml(
                translate("todo.selected_count", language, { count: selectedCount })
              )}</span>
            </div>
            <div class="todo-batch-right">
              ${
                otherLists.length > 0 && canDelete
                  ? `
                    <button
                      type="button"
                      class="todo-pill-btn is-primary"
                      id="todo-batch-move-btn"
                      aria-haspopup="listbox"
                      aria-expanded="false"
                      ${selectedCount === 0 || this._isBusyAction ? "disabled" : ""}
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:folder-move-outline"></ha-icon>
                      <span>${escapeHtml(translate("todo.move_to", language))}</span>
                    </button>
                  `
                  : ""
              }
              ${
                canDelete
                  ? `
                    <button
                      type="button"
                      class="todo-pill-btn is-danger"
                      id="todo-batch-delete-btn"
                      ${selectedCount === 0 || this._isBusyAction ? "disabled" : ""}
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:delete-outline"></ha-icon>
                      <span>${escapeHtml(translate("todo.delete_selected", language))}</span>
                    </button>
                  `
                  : ""
              }
              <button
                type="button"
                class="todo-pill-btn"
                id="todo-batch-done-btn"
                ${this._isBusyAction ? "disabled" : ""}
              >
                <ha-ripple></ha-ripple>
                <span>${escapeHtml(translate("todo.cancel_select", language))}</span>
              </button>
            </div>
          </div>
        </div>
      `
      : "";

    const canAddRichDetails =
      (features &
        (TODO_FEATURE_SET_DUE_DATE |
          TODO_FEATURE_SET_DUE_DATETIME |
          TODO_FEATURE_SET_DESCRIPTION)) !==
      0;

    const addFormHtml =
      canCreate && !this._isSelectionMode
        ? `
          <form class="todo-add-form" id="todo-add-form">
            <input
              type="text"
              class="todo-add-input"
              id="todo-add-input"
              placeholder="${escapeHtml(translate("todo.add_placeholder", language))}"
              value="${escapeHtml(this._draftNewTask)}"
              autocomplete="off"
            />
            ${
              canAddRichDetails
                ? `
                  <button
                    type="button"
                    class="todo-add-details-btn"
                    id="todo-add-details-btn"
                    aria-label="${escapeHtml(translate("todo.add_details", language))}"
                    title="${escapeHtml(translate("todo.add_details", language))}"
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="mdi:calendar-plus"></ha-icon>
                  </button>
                `
                : ""
            }
            <button
              type="submit"
              class="todo-add-btn"
              id="todo-add-submit"
              aria-label="${escapeHtml(translate("todo.add_aria", language))}"
              title="${escapeHtml(translate("todo.add_aria", language))}"
            >
              <ha-ripple></ha-ripple>
              <ha-icon icon="mdi:plus"></ha-icon>
            </button>
          </form>
        `
        : "";

    let activeListBodyHtml = "";
    if (this._showLoadingSkeleton && !this._itemsByEntity.has(selectedEntityId)) {
      activeListBodyHtml = `
        <div class="todo-skeleton-card" aria-hidden="true">
          <div class="todo-skeleton-row"><span class="mj-skeleton todo-skeleton-check"></span><span class="mj-skeleton todo-skeleton-text" style="max-width:72%;"></span></div>
          <div class="todo-skeleton-row"><span class="mj-skeleton todo-skeleton-check"></span><span class="mj-skeleton todo-skeleton-text" style="max-width:56%;"></span></div>
          <div class="todo-skeleton-row"><span class="mj-skeleton todo-skeleton-check"></span><span class="mj-skeleton todo-skeleton-text" style="max-width:65%;"></span></div>
        </div>
      `;
    } else if (activeItems.length === 0 && this._itemsByEntity.has(selectedEntityId)) {
      activeListBodyHtml = `
        <div class="todo-empty-box">
          <ha-icon icon="mdi:check-all"></ha-icon>
          <span>${escapeHtml(translate("todo.empty_list", language))}</span>
        </div>
      `;
    } else if (activeItems.length > 0) {
      activeListBodyHtml = `
        <div class="todo-items-list ${shouldFadeItems ? "todo-items-fade" : ""}" id="todo-items-container">
          ${activeItems
            .map((item, idx) => {
              const itemKey = getItemKey(item);
              const isSelected = this._isSelectionMode && this._selectedItemKeys.has(itemKey);
              const dueBadge = formatDueBadge(item.due, language);
              const checkIcon = isSelected
                ? "mdi:check-circle"
                : "mdi:checkbox-blank-circle-outline";
              return `
                <div
                  class="todo-item-row is-interactive ${isSelected ? "is-selected" : ""}"
                  data-item-row-idx="${idx}"
                  role="button"
                  tabindex="0"
                >
                  <ha-ripple class="todo-row-ripple"></ha-ripple>
                  <button
                    type="button"
                    class="todo-check-btn ${isSelected ? "is-checked" : ""}"
                    data-item-check="${idx}"
                    aria-label="${escapeHtml(
                      this._isSelectionMode
                        ? item.summary
                        : `${translate("todo.complete_item", language)}: ${item.summary}`
                    )}"
                    ${!this._isSelectionMode && !canUpdate ? "disabled" : ""}
                  >
                    <ha-ripple></ha-ripple>
                    <ha-icon icon="${checkIcon}"></ha-icon>
                  </button>
                  <div class="todo-row-main">
                    <span class="todo-row-top">
                      <span class="todo-row-summary">${escapeHtml(item.summary)}</span>
                      ${
                        dueBadge
                          ? `
                            <span class="todo-due-pill tone-${escapeHtml(dueBadge.tone)}">
                              <ha-icon icon="mdi:calendar-outline"></ha-icon>
                              <span>${escapeHtml(dueBadge.label)}</span>
                            </span>
                          `
                          : ""
                      }
                    </span>
                    ${
                      item.description
                        ? `<span class="todo-row-desc">${escapeHtml(item.description)}</span>`
                        : ""
                    }
                  </div>
                  ${
                    canReorder && item.uid
                      ? `
                        <span
                          class="todo-drag-handle"
                          data-item-drag-handle="${idx}"
                          role="button"
                          tabindex="-1"
                          aria-label="${escapeHtml(translate("todo.drag_handle", language))}"
                          title="${escapeHtml(translate("todo.drag_handle", language))}"
                        >
                          <ha-icon icon="mdi:drag-vertical"></ha-icon>
                        </span>
                      `
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    const completedSectionHtml =
      completedItems.length > 0
        ? `
          <div class="todo-completed-section">
            <div class="todo-completed-header">
              <button
                type="button"
                class="todo-completed-toggle ${this._isCompletedExpanded ? "is-expanded" : ""}"
                id="todo-completed-toggle"
                aria-expanded="${this._isCompletedExpanded ? "true" : "false"}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon class="todo-completed-chevron" icon="mdi:chevron-down"></ha-icon>
                <span>${escapeHtml(
                  translate("todo.completed_heading", language, { count: completedItems.length })
                )}</span>
              </button>
              ${
                canDelete
                  ? `
                    <button
                      type="button"
                      class="todo-pill-btn todo-clear-btn ${this._isCompletedExpanded ? "is-visible" : ""} ${this._isConfirmingClear ? "is-danger" : ""}"
                      id="todo-clear-completed-btn"
                      tabindex="${this._isCompletedExpanded ? "0" : "-1"}"
                      aria-hidden="${this._isCompletedExpanded ? "false" : "true"}"
                      ${this._isBusyAction ? "disabled" : ""}
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${this._isConfirmingClear ? "mdi:alert-outline" : "mdi:broom"}"></ha-icon>
                      <span>${escapeHtml(
                        translate(
                          this._isConfirmingClear
                            ? "todo.clear_completed_confirm"
                            : "todo.clear_completed",
                          language,
                          { count: completedItems.length }
                        )
                      )}</span>
                    </button>
                  `
                  : ""
              }
            </div>
            <div class="todo-completed-wrap" id="todo-completed-wrap" ${this._isCompletedExpanded ? "" : "hidden"}>
              <div class="todo-items-list" id="todo-completed-inner">
                ${
                  this._isCompletedExpanded
                    ? this._buildCompletedRowsHtml(completedItems, {
                        canUpdate,
                        canDelete,
                        language,
                      })
                    : ""
                }
              </div>
            </div>
          </div>
        `
        : "";

    mountEl.innerHTML = `
      <div class="todo-layout ${isPageMode ? "is-page-mode" : ""}">
        ${isPageMode ? this._renderSidebarHtml(visibleLists, selectedEntityId, language) : ""}
        <div class="todo-main-column">
          ${mobileBarHtml}
          <ha-card class="todo-surface-card">
            <div class="todo-card-header">
              <div class="todo-card-title-group">
                <span class="todo-card-title">${escapeHtml(listName)}</span>
                <button
                  type="button"
                  class="todo-scope-chip ${isPrivate ? "is-private" : ""}"
                  id="todo-header-scope-btn"
                  title="${escapeHtml(translate("todo.manage_lists", language))}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${isPrivate ? "mdi:account-lock-outline" : "mdi:account-group-outline"}"></ha-icon>
                  <span>${escapeHtml(scopeLabel)}</span>
                </button>
              </div>
              <div class="todo-header-actions">
                ${
                  activeItems.length > 0 && canDelete
                    ? `
                      <button
                        type="button"
                        class="todo-pill-btn ${this._isSelectionMode ? "is-active" : ""}"
                        id="todo-select-mode-btn"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${this._isSelectionMode ? "mdi:check" : "mdi:checkbox-multiple-marked-circle-outline"}"></ha-icon>
                        <span>${escapeHtml(
                          translate(this._isSelectionMode ? "todo.cancel_select" : "todo.select", language)
                        )}</span>
                      </button>
                    `
                    : ""
                }
              </div>
            </div>
            ${batchBarHtml}
            ${addFormHtml}
            ${activeListBodyHtml}
            ${completedSectionHtml}
          </ha-card>
        </div>
      </div>
    `;

    this._bindRenderedEvents({
      visibleLists,
      otherLists,
      selectedEntityId,
      activeItems,
      completedItems,
      canUpdate,
      canDelete,
      canReorder,
      language,
    });

    if (wasAddInputFocused) {
      const nextInput = this.shadowRoot.getElementById("todo-add-input");
      if (nextInput) {
        nextInput.focus();
        try {
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        } catch {
          // Ignore selection range errors.
        }
      }
    }
  }

  _bindRenderedEvents({
    visibleLists,
    otherLists,
    selectedEntityId,
    activeItems,
    completedItems,
    canUpdate,
    canDelete,
    canReorder,
    language,
  }) {
    this.shadowRoot.querySelectorAll("[data-select-list]").forEach((btnEl) => {
      btnEl.addEventListener("click", () => {
        const nextEntityId = btnEl.getAttribute("data-select-list");
        this._selectList(nextEntityId);
      });
    });

    const pickerBtn = this.shadowRoot.getElementById("todo-list-picker-btn");
    pickerBtn?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      if (this._closeMenuFn) {
        this._closeMenuFn();
        this._closeMenuFn = null;
      }
      const menuItems = visibleLists.map((listEntityId) => {
        const st = this._hass.states[listEntityId];
        const countNum = Number(st?.state);
        const listAccess = resolveTodoListAccess(this._hass, listEntityId, this._config.todo_options);
        return {
          value: listEntityId,
          label: getListDisplayName(this._hass, listEntityId),
          badge: Number.isFinite(countNum) ? String(Math.round(countNum)) : "",
          icon: listAccess.scope === "private" ? "mdi:account-lock-outline" : "mdi:format-list-checks",
        };
      });
      this._closeMenuFn = openTopLayerDropdownMenu({
        hostElement: this,
        triggerElement: pickerBtn,
        items: menuItems,
        selectedValue: selectedEntityId,
        align: "left",
        ariaLabel: translate("todo.switch_list", language),
        onSelect: (chosenEntityId) => {
          this._closeMenuFn = null;
          this._selectList(chosenEntityId);
        },
        onClose: () => {
          this._closeMenuFn = null;
        },
      });
    });

    const openManage = () => {
      triggerHaptic("selection");
      this._openManageListsDialog();
    };
    this.shadowRoot.getElementById("todo-sidebar-manage-btn")?.addEventListener("click", openManage);
    this.shadowRoot.getElementById("todo-mobile-manage-btn")?.addEventListener("click", openManage);
    this.shadowRoot.getElementById("todo-header-scope-btn")?.addEventListener("click", openManage);

    this.shadowRoot.getElementById("todo-select-mode-btn")?.addEventListener("click", () => {
      this._toggleSelectionModeAnimated();
    });

    this.shadowRoot.getElementById("todo-batch-done-btn")?.addEventListener("click", () => {
      this._toggleSelectionModeAnimated();
    });

    this.shadowRoot.getElementById("todo-select-all-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      const allSelected =
        activeItems.length > 0 &&
        activeItems.every((item) => this._selectedItemKeys.has(getItemKey(item)));
      if (allSelected) {
        this._selectedItemKeys.clear();
      } else {
        for (const item of activeItems) {
          const key = getItemKey(item);
          if (key) this._selectedItemKeys.add(key);
        }
      }
      this._syncSelectionDomInPlace(activeItems, language);
    });

    const batchMoveBtn = this.shadowRoot.getElementById("todo-batch-move-btn");
    batchMoveBtn?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      if (this._selectedItemKeys.size === 0 || otherLists.length === 0) {
        return;
      }
      triggerHaptic("selection");
      if (this._closeMenuFn) {
        this._closeMenuFn();
        this._closeMenuFn = null;
      }
      const menuItems = otherLists.map((targetId) => {
        const targetAccess = resolveTodoListAccess(this._hass, targetId, this._config.todo_options);
        const countNum = Number(this._hass.states?.[targetId]?.state);
        return {
          value: targetId,
          label: getListDisplayName(this._hass, targetId),
          badge: Number.isFinite(countNum) ? String(Math.round(countNum)) : "",
          icon: targetAccess.scope === "private" ? "mdi:account-lock-outline" : "mdi:folder-move-outline",
        };
      });
      this._closeMenuFn = openTopLayerDropdownMenu({
        hostElement: this,
        triggerElement: batchMoveBtn,
        items: menuItems,
        selectedValue: "",
        align: "right",
        ariaLabel: translate("todo.move_menu_label", language),
        onSelect: (chosenTargetId) => {
          this._closeMenuFn = null;
          if (chosenTargetId) {
            void this._handleBatchMove(chosenTargetId);
          }
        },
        onClose: () => {
          this._closeMenuFn = null;
        },
      });
    });

    this.shadowRoot.getElementById("todo-batch-delete-btn")?.addEventListener("click", () => {
      triggerHaptic("medium");
      void this._handleBatchDelete();
    });

    const addForm = this.shadowRoot.getElementById("todo-add-form");
    const addInput = this.shadowRoot.getElementById("todo-add-input");
    addInput?.addEventListener("input", () => {
      this._draftNewTask = addInput.value;
    });
    addForm?.addEventListener("submit", (submitEvent) => {
      submitEvent.preventDefault();
      void this._handleAddItem(addInput?.value || "");
    });
    this.shadowRoot.getElementById("todo-add-details-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      this._openCreateItemDialog(visibleLists);
    });

    const toggleItemSelectionInPlace = (item) => {
      triggerHaptic("selection");
      const key = getItemKey(item);
      if (this._selectedItemKeys.has(key)) {
        this._selectedItemKeys.delete(key);
      } else {
        this._selectedItemKeys.add(key);
      }
      this._syncSelectionDomInPlace(activeItems, language);
    };

    this.shadowRoot.querySelectorAll("[data-item-check]").forEach((btnEl) => {
      btnEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const index = Number(btnEl.getAttribute("data-item-check"));
        const item = activeItems[index];
        if (!item) return;
        if (this._isSelectionMode) {
          toggleItemSelectionInPlace(item);
        } else {
          void this._handleCompleteActiveItem(item, index);
        }
      });
    });

    this.shadowRoot.querySelectorAll("[data-item-row-idx]").forEach((rowEl) => {
      const openOrToggle = () => {
        const index = Number(rowEl.getAttribute("data-item-row-idx"));
        const item = activeItems[index];
        if (!item) return;
        if (this._isSelectionMode) {
          toggleItemSelectionInPlace(item);
        } else {
          triggerHaptic("selection");
          this._openEditItemDialog(item, visibleLists);
        }
      };
      rowEl.addEventListener("click", (clickEvent) => {
        if (
          clickEvent.target?.closest?.(".todo-check-btn") ||
          clickEvent.target?.closest?.(".todo-drag-handle")
        ) {
          return;
        }
        openOrToggle();
      });
      rowEl.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.target !== rowEl) return;
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          openOrToggle();
        }
      });
    });

    if (canReorder) {
      this._bindActiveListDragReorder(selectedEntityId, activeItems, language);
    }

    this.shadowRoot.getElementById("todo-completed-toggle")?.addEventListener("click", () => {
      this._toggleCompletedInPlace(completedItems, { canUpdate, canDelete, language });
    });

    this.shadowRoot.getElementById("todo-clear-completed-btn")?.addEventListener("click", () => {
      void this._handleClearCompleted();
    });

    if (this._isCompletedExpanded) {
      this._bindCompletedRowEvents(completedItems, language);
    }
  }

  _bindActiveListDragReorder(entityId, activeItems, language) {
    if (this._activeDragCleanup) {
      this._activeDragCleanup();
      this._activeDragCleanup = null;
    }
    const listEl = this.shadowRoot?.getElementById("todo-items-container");
    if (!listEl || !Array.isArray(activeItems) || activeItems.length < 2) {
      return;
    }
    const handles = Array.from(listEl.querySelectorAll("[data-item-drag-handle]"));
    if (handles.length < 2) {
      return;
    }

    const startDrag = (handleEl, downEvent) => {
      if (downEvent.button !== 0 || this._isBusyAction || this._isSelectionMode) {
        return;
      }
      const fromIndex = Number(handleEl.getAttribute("data-item-drag-handle"));
      const item = activeItems[fromIndex];
      if (!Number.isInteger(fromIndex) || !item?.uid) {
        return;
      }
      const rows = Array.from(listEl.querySelectorAll("[data-item-row-idx]"));
      const draggedRow = rows[fromIndex];
      if (!draggedRow) {
        return;
      }

      downEvent.preventDefault();
      downEvent.stopPropagation();
      triggerHaptic("selection");

      const baseRects = rows.map((row) => row.getBoundingClientRect());
      const draggedRect = baseRects[fromIndex];
      const rowHeight = Math.max(draggedRect.height, 48);
      const startY = downEvent.clientY;
      const pointerId = downEvent.pointerId;
      const reduceMotion = prefersReducedMotion();
      let currentTargetIndex = fromIndex;
      let isFinished = false;

      this._isDraggingOrder = true;
      draggedRow.classList.add("is-dragging");
      if (!reduceMotion) {
        for (let idx = 0; idx < rows.length; idx += 1) {
          if (idx !== fromIndex) {
            rows[idx].classList.add("is-drag-sibling");
          }
        }
      }

      try {
        handleEl.setPointerCapture?.(pointerId);
      } catch {
        // Ignore capture errors in synthetic test environments.
      }

      const applyDisplacements = (nextTargetIndex) => {
        for (let idx = 0; idx < rows.length; idx += 1) {
          if (idx === fromIndex) continue;
          let shiftY = 0;
          if (nextTargetIndex > fromIndex && idx > fromIndex && idx <= nextTargetIndex) {
            shiftY = -rowHeight;
          } else if (nextTargetIndex < fromIndex && idx >= nextTargetIndex && idx < fromIndex) {
            shiftY = rowHeight;
          }
          rows[idx].style.transform = shiftY !== 0 ? `translate3d(0, ${shiftY}px, 0)` : "";
        }
      };

      const onPointerMove = (moveEvent) => {
        if (isFinished || moveEvent.pointerId !== pointerId) {
          return;
        }
        const deltaY = moveEvent.clientY - startY;
        draggedRow.style.transform = `translate3d(0, ${deltaY}px, 0)`;

        const draggedCenterY = draggedRect.top + draggedRect.height / 2 + deltaY;
        let nextTargetIndex = fromIndex;
        if (deltaY > 0) {
          for (let idx = fromIndex + 1; idx < baseRects.length; idx += 1) {
            const siblingMid = baseRects[idx].top + baseRects[idx].height / 2;
            if (draggedCenterY > siblingMid) {
              nextTargetIndex = idx;
            }
          }
        } else if (deltaY < 0) {
          for (let idx = fromIndex - 1; idx >= 0; idx -= 1) {
            const siblingMid = baseRects[idx].top + baseRects[idx].height / 2;
            if (draggedCenterY < siblingMid) {
              nextTargetIndex = idx;
            }
          }
        }

        if (nextTargetIndex !== currentTargetIndex) {
          currentTargetIndex = nextTargetIndex;
          triggerHaptic("light");
          applyDisplacements(currentTargetIndex);
        }
      };

      const teardownDrag = (shouldCommit) => {
        if (isFinished) {
          return;
        }
        isFinished = true;
        this._isDraggingOrder = false;
        window.removeEventListener("pointermove", onPointerMove, true);
        window.removeEventListener("pointerup", onPointerUp, true);
        window.removeEventListener("pointercancel", onPointerCancel, true);
        handleEl.removeEventListener("pointermove", onPointerMove);
        handleEl.removeEventListener("pointerup", onPointerUp);
        handleEl.removeEventListener("pointercancel", onPointerCancel);
        if (this._activeDragCleanup === cancelDrag) {
          this._activeDragCleanup = null;
        }
        try {
          handleEl.releasePointerCapture?.(pointerId);
        } catch {
          // Ignore release errors.
        }
        for (const row of rows) {
          row.classList.remove("is-dragging", "is-drag-sibling");
          row.style.transform = "";
        }
        if (shouldCommit && currentTargetIndex !== fromIndex) {
          void this._handleReorderActiveItem(entityId, fromIndex, currentTargetIndex, language);
        } else if (this._deferredRefreshAfterExit) {
          this._deferredRefreshAfterExit = false;
          void this._ensureSelectedItemsFresh(false);
        }
      };

      const onPointerUp = (upEvent) => {
        if (upEvent.pointerId !== pointerId) return;
        teardownDrag(true);
      };
      const onPointerCancel = (cancelEvent) => {
        if (cancelEvent.pointerId !== pointerId) return;
        teardownDrag(false);
      };
      const cancelDrag = () => teardownDrag(false);

      this._activeDragCleanup = cancelDrag;
      window.addEventListener("pointermove", onPointerMove, true);
      window.addEventListener("pointerup", onPointerUp, true);
      window.addEventListener("pointercancel", onPointerCancel, true);
      handleEl.addEventListener("pointermove", onPointerMove);
      handleEl.addEventListener("pointerup", onPointerUp);
      handleEl.addEventListener("pointercancel", onPointerCancel);
    };

    for (const handleEl of handles) {
      handleEl.addEventListener("pointerdown", (ev) => startDrag(handleEl, ev));
      handleEl.addEventListener("click", (ev) => ev.stopPropagation());
    }
  }

  async _handleReorderActiveItem(entityId, fromIndex, toIndex, language) {
    if (
      !entityId ||
      !this._hass ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0
    ) {
      return;
    }
    const existing = this._itemsByEntity.get(entityId) || { active: [], completed: [] };
    if (fromIndex >= existing.active.length || toIndex >= existing.active.length) {
      return;
    }
    const nextActive = [...existing.active];
    const [movedItem] = nextActive.splice(fromIndex, 1);
    if (!movedItem?.uid) {
      return;
    }
    nextActive.splice(toIndex, 0, movedItem);
    const previousUid = toIndex > 0 ? nextActive[toIndex - 1]?.uid || null : null;

    this._itemsByEntity.set(entityId, {
      active: nextActive,
      completed: existing.completed,
    });
    this._render();

    const didSucceed = await moveTodoItem(this._hass, entityId, movedItem.uid, previousUid);
    if (!didSucceed) {
      showHassToast(this, translate("todo.toast_error", language), 3000);
      await this._ensureSelectedItemsFresh(true);
    } else if (this._deferredRefreshAfterExit) {
      this._deferredRefreshAfterExit = false;
      await this._ensureSelectedItemsFresh(false);
    }
  }
}

if (!customElements.get("mj-todo-card")) {
  customElements.define("mj-todo-card", MjTodoCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-todo-card")) {
  window.customCards.push({
    type: "mj-todo-card",
    name: "MJ To-do list",
    description:
      "Interactive Home Assistant to-do workspace with user-scoped lists, batch move, and completed cleanup.",
    preview: true,
  });
}
