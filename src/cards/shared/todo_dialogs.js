/**
 * Shared native dialogs for `custom:mj-todo-card`:
 * 1. `openTodoItemDialog` — edit task summary, due date/time, description, move to another list, or delete.
 * 2. `openTodoManageListsDialog` — configure cross-user list ownership (Shared vs. Private owner labels)
 *    and per-user list visibility toggles synced via Home Assistant user preferences.
 */

import {
  HA_FONT_FAMILY,
  getDropdownTriggerCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
} from "./card_styles.js";
import { createAdaptiveDialogSession } from "./dialog_host.js";
import {
  escapeHtml,
  openTopLayerDropdownMenu,
  showHassToast,
  triggerHaptic,
} from "./ui_helpers.js";
import {
  TODO_FEATURE_DELETE,
  TODO_FEATURE_SET_DESCRIPTION,
  TODO_FEATURE_SET_DUE_DATE,
  TODO_FEATURE_SET_DUE_DATETIME,
  TODO_FEATURE_UPDATE,
  discoverTodoOwnerCandidates,
  getTodoSupportedFeatures,
  resolveTodoListAccess,
  resolveTodoListOwnerNames,
  setTodoListOwnerLabels,
} from "../../strategy/helpers/todo.js";

const DIALOG_TRANSLATIONS = {
  en: {
    "item.edit_title": "Edit task",
    "item.summary": "Task",
    "item.due_date": "Due date",
    "item.due_datetime": "Due date & time",
    "item.description": "Notes",
    "item.description_placeholder": "Add details or notes...",
    "item.move_to": "Move to list",
    "item.stay_in_list": "Keep in {list}",
    "item.delete": "Delete",
    "item.cancel": "Cancel",
    "item.save": "Save",
    "item.saved_toast": "Task updated",
    "item.deleted_toast": "Task deleted",
    "item.moved_toast": "Moved to {list}",
    "item.save_error": "Could not update task",
    "manage.title": "Manage lists",
    "manage.subtitle": "Choose who can see each list and which lists appear in your view.",
    "manage.subtitle_user": "Choose which to-do lists appear in your dashboard.",
    "manage.access_shared": "Shared",
    "manage.access_everyone": "Shared (everyone)",
    "manage.access_private_only": "Only {names}",
    "manage.access_yaml": "Configured in YAML",
    "manage.show_for_me": "Show in my view",
    "manage.hidden_for_me": "Hidden for me",
    "manage.active_count_one": "1 active",
    "manage.active_count_other": "{count} active",
    "manage.access_saved": "Updated access for {list}",
    "manage.access_error": "Could not update list access",
    "manage.no_lists": "No to-do lists found in Home Assistant.",
    "manage.done": "Done",
    "manage.owner_picker_label": "List access",
    "manage.private_badge": "Private",
  },
  da: {
    "item.edit_title": "Redigér opgave",
    "item.summary": "Opgave",
    "item.due_date": "Forfaldsdato",
    "item.due_datetime": "Forfaldsdato & tidspunkt",
    "item.description": "Noter",
    "item.description_placeholder": "Tilføj detaljer eller noter...",
    "item.move_to": "Flyt til liste",
    "item.stay_in_list": "Behold i {list}",
    "item.delete": "Slet",
    "item.cancel": "Annuller",
    "item.save": "Gem",
    "item.saved_toast": "Opgave opdateret",
    "item.deleted_toast": "Opgave slettet",
    "item.moved_toast": "Flyttet til {list}",
    "item.save_error": "Kunne ikke opdatere opgaven",
    "manage.title": "Administrer lister",
    "manage.subtitle": "Vælg hvem der kan se hver liste, og hvilke lister der vises hos dig.",
    "manage.subtitle_user": "Vælg hvilke opgavelister der vises i dit dashboard.",
    "manage.access_shared": "Delt",
    "manage.access_everyone": "Delt (alle)",
    "manage.access_private_only": "Kun {names}",
    "manage.access_yaml": "Konfigureret i YAML",
    "manage.show_for_me": "Vis i min oversigt",
    "manage.hidden_for_me": "Skjult for mig",
    "manage.active_count_one": "1 aktiv",
    "manage.active_count_other": "{count} aktive",
    "manage.access_saved": "Adgang opdateret for {list}",
    "manage.access_error": "Kunne ikke opdatere listeadgang",
    "manage.no_lists": "Ingen opgavelister fundet i Home Assistant.",
    "manage.done": "Færdig",
    "manage.owner_picker_label": "Listeadgang",
    "manage.private_badge": "Privat",
  },
};

function translateDialog(key, language = "en", replacements = {}) {
  const dictionary = DIALOG_TRANSLATIONS[language] || DIALOG_TRANSLATIONS.en;
  let template = dictionary[key] ?? DIALOG_TRANSLATIONS.en[key] ?? key;
  for (const [token, value] of Object.entries(replacements)) {
    template = template.replaceAll(`{${token}}`, String(value));
  }
  return template;
}

function getListFriendlyName(hass, entityId) {
  return String(
    hass?.states?.[entityId]?.attributes?.friendly_name ||
      entityId.replace(/^todo\./, "").replace(/_/g, " ")
  ).trim();
}

function formatDueForInput(rawDue, useDatetime) {
  const clean = String(rawDue || "").trim();
  if (!clean) {
    return "";
  }
  if (!useDatetime) {
    return clean.slice(0, 10);
  }
  if (clean.length === 10 && /^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return `${clean}T09:00`;
  }
  const parsed = new Date(clean);
  if (Number.isNaN(parsed.getTime())) {
    return clean.slice(0, 16);
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getSharedDialogStyles() {
  return `
    :host {
      display: block;
      font-family: ${HA_FONT_FAMILY};
      color: var(--primary-text-color);
      ${getMotionTokensCss()}
    }
    * {
      box-sizing: border-box;
    }
    .todo-dlg-root {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 4px 18px 18px;
      font-family: ${HA_FONT_FAMILY};
      color: var(--primary-text-color);
    }
    .todo-dlg-hint {
      font-size: 13px;
      line-height: 1.45;
      color: var(--secondary-text-color);
    }
    .todo-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .todo-field-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
      letter-spacing: 0.01em;
    }
    .todo-input,
    .todo-textarea {
      width: 100%;
      border-radius: 12px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.28));
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.08));
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 14px;
      padding: 10px 12px;
      outline: none;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .todo-input:focus,
    .todo-textarea:focus {
      border-color: var(--primary-color, #03a9f4);
      background: var(--card-background-color, var(--ha-card-background));
    }
    .todo-textarea {
      min-height: 82px;
      resize: vertical;
      line-height: 1.45;
    }
    ${getDropdownTriggerCss(".todo-move-trigger")}
    .todo-move-trigger {
      width: 100%;
      justify-content: space-between;
      min-height: 40px;
      padding: 0 12px;
    }
    .todo-move-trigger .mj-dropdown-label {
      flex: 1;
      text-align: left;
    }
    .todo-dlg-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 6px;
      padding-top: 10px;
      border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
    }
    .todo-dlg-actions-right {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: auto;
    }
    .todo-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 38px;
      padding: 0 16px;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      -webkit-tap-highlight-color: transparent;
    }
    .todo-btn ha-icon {
      --mdc-icon-size: 17px;
      width: 17px;
      height: 17px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .todo-btn.is-secondary {
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
      border-color: var(--divider-color, rgba(150, 150, 150, 0.22));
    }
    .todo-btn.is-primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
    }
    .todo-btn.is-danger {
      color: var(--error-color, #f44336);
      background: rgba(var(--rgb-error-color, 244, 67, 54), 0.1);
    }
    .todo-btn:disabled {
      opacity: 0.48;
      cursor: default;
    }
    .todo-btn:focus-visible,
    .todo-scope-pill:focus-visible,
    .todo-vis-toggle:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: -2px;
    }
    .manage-list-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .manage-list-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 14px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.18));
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.05));
    }
    .manage-list-row.is-hidden-self {
      opacity: 0.62;
    }
    .manage-list-main {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }
    .manage-list-icon {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      --mdc-icon-size: 18px;
    }
    .manage-list-icon.is-private {
      background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.16);
      color: var(--purple-color, #ab47bc);
    }
    .manage-list-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 2px;
    }
    .manage-list-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .manage-list-meta {
      font-size: 12px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .manage-list-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    ${getDropdownTriggerCss(".todo-scope-pill")}
    .todo-scope-pill {
      min-height: 32px;
      padding: 0 10px;
      font-size: 12px;
      max-width: 158px;
    }
    .todo-scope-pill.is-private {
      border-color: rgba(var(--rgb-purple-color, 156, 39, 176), 0.35);
      background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.12);
      color: var(--purple-color, #ab47bc);
    }
    .todo-yaml-tag {
      display: inline-flex;
      align-items: center;
      height: 26px;
      padding: 0 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--secondary-text-color);
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
    }
    .todo-vis-toggle {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.22));
      background: var(--card-background-color, var(--ha-card-background));
      color: var(--secondary-text-color);
      cursor: pointer;
      overflow: hidden;
      flex-shrink: 0;
      --mdc-icon-size: 18px;
    }
    .todo-vis-toggle.is-visible {
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.35);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
    }
    ${getNativeRippleSurfaceCss()}
    ${getReducedMotionCss()}
  `;
}

/**
 * Opens a native adaptive dialog to edit a single to-do item (summary, due date/time,
 * description, move to another list, or delete).
 *
 * @param {Object} params - Dialog options and callbacks.
 */
export function openTodoItemDialog({
  hostElement,
  hass,
  language = "en",
  sourceEntityId,
  item,
  targetLists = [],
  onSave,
  onMove,
  onDelete,
}) {
  if (!hass || !sourceEntityId || !item) {
    return null;
  }

  const features = getTodoSupportedFeatures(hass, sourceEntityId);
  const canUpdate = (features & TODO_FEATURE_UPDATE) !== 0;
  const canDelete = (features & TODO_FEATURE_DELETE) !== 0;
  const canSetDueDate = (features & TODO_FEATURE_SET_DUE_DATE) !== 0;
  const canSetDueDatetime = (features & TODO_FEATURE_SET_DUE_DATETIME) !== 0;
  const canSetDescription = (features & TODO_FEATURE_SET_DESCRIPTION) !== 0;
  const otherLists = (Array.isArray(targetLists) ? targetLists : []).filter(
    (entityId) => entityId && entityId !== sourceEntityId
  );

  const sourceListName = getListFriendlyName(hass, sourceEntityId);
  const useDatetimeInput =
    canSetDueDatetime && (String(item.due || "").includes("T") || !canSetDueDate);
  let selectedTargetEntityId = sourceEntityId;
  let closeDropdownFn = null;
  let isBusy = false;

  const contentHost = document.createElement("div");
  const shadow = contentHost.attachShadow({ mode: "open" });

  const session = createAdaptiveDialogSession({
    historyStateKey: "__mjTodoItemDialog",
    hostElementForTheme: hostElement,
    width: "medium",
    onClosed: () => {
      if (closeDropdownFn) {
        closeDropdownFn();
        closeDropdownFn = null;
      }
    },
  });

  const renderBody = () => {
    const targetName =
      selectedTargetEntityId === sourceEntityId
        ? translateDialog("item.stay_in_list", language, { list: sourceListName })
        : getListFriendlyName(hass, selectedTargetEntityId);

    shadow.innerHTML = `
      <style>${getSharedDialogStyles()}</style>
      <div class="todo-dlg-root">
        <label class="todo-field">
          <span class="todo-field-label">${escapeHtml(translateDialog("item.summary", language))}</span>
          <input
            type="text"
            class="todo-input"
            id="todo-edit-summary"
            value="${escapeHtml(item.summary || "")}"
            ${canUpdate ? "" : "disabled"}
          />
        </label>
        ${
          canSetDueDate || canSetDueDatetime
            ? `
              <label class="todo-field">
                <span class="todo-field-label">${escapeHtml(
                  translateDialog(useDatetimeInput ? "item.due_datetime" : "item.due_date", language)
                )}</span>
                <input
                  type="${useDatetimeInput ? "datetime-local" : "date"}"
                  class="todo-input"
                  id="todo-edit-due"
                  value="${escapeHtml(formatDueForInput(item.due, useDatetimeInput))}"
                  ${canUpdate ? "" : "disabled"}
                />
              </label>
            `
            : ""
        }
        ${
          canSetDescription
            ? `
              <label class="todo-field">
                <span class="todo-field-label">${escapeHtml(translateDialog("item.description", language))}</span>
                <textarea
                  class="todo-textarea"
                  id="todo-edit-description"
                  placeholder="${escapeHtml(translateDialog("item.description_placeholder", language))}"
                  ${canUpdate ? "" : "disabled"}
                >${escapeHtml(item.description || "")}</textarea>
              </label>
            `
            : ""
        }
        ${
          otherLists.length > 0 && canDelete
            ? `
              <div class="todo-field">
                <span class="todo-field-label">${escapeHtml(translateDialog("item.move_to", language))}</span>
                <button
                  type="button"
                  class="todo-move-trigger"
                  id="todo-move-trigger"
                  aria-haspopup="listbox"
                  aria-expanded="false"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:folder-move-outline"></ha-icon>
                  <span class="mj-dropdown-label" id="todo-move-label">${escapeHtml(targetName)}</span>
                  <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
              </div>
            `
            : ""
        }
        <div class="todo-dlg-actions">
          ${
            canDelete
              ? `
                <button type="button" class="todo-btn is-danger" id="todo-delete-btn">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:delete-outline"></ha-icon>
                  <span>${escapeHtml(translateDialog("item.delete", language))}</span>
                </button>
              `
              : `<span></span>`
          }
          <div class="todo-dlg-actions-right">
            <button type="button" class="todo-btn is-secondary" id="todo-cancel-btn">
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translateDialog("item.cancel", language))}</span>
            </button>
            <button type="button" class="todo-btn is-primary" id="todo-save-btn">
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translateDialog("item.save", language))}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const summaryInput = shadow.getElementById("todo-edit-summary");
    const dueInput = shadow.getElementById("todo-edit-due");
    const descriptionInput = shadow.getElementById("todo-edit-description");
    const moveTrigger = shadow.getElementById("todo-move-trigger");
    const moveLabel = shadow.getElementById("todo-move-label");
    const deleteBtn = shadow.getElementById("todo-delete-btn");
    const cancelBtn = shadow.getElementById("todo-cancel-btn");
    const saveBtn = shadow.getElementById("todo-save-btn");

    moveTrigger?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      if (closeDropdownFn) {
        closeDropdownFn();
        closeDropdownFn = null;
      }
      const menuItems = [
        {
          value: sourceEntityId,
          label: translateDialog("item.stay_in_list", language, { list: sourceListName }),
          icon: "mdi:format-list-checks",
        },
        ...otherLists.map((listEntityId) => ({
          value: listEntityId,
          label: getListFriendlyName(hass, listEntityId),
          icon: "mdi:folder-move-outline",
        })),
      ];
      closeDropdownFn = openTopLayerDropdownMenu({
        hostElement: contentHost,
        triggerElement: moveTrigger,
        items: menuItems,
        selectedValue: selectedTargetEntityId,
        align: "left",
        ariaLabel: translateDialog("item.move_to", language),
        onSelect: (chosenEntityId) => {
          closeDropdownFn = null;
          if (!chosenEntityId) {
            return;
          }
          selectedTargetEntityId = chosenEntityId;
          if (moveLabel) {
            moveLabel.textContent =
              chosenEntityId === sourceEntityId
                ? translateDialog("item.stay_in_list", language, { list: sourceListName })
                : getListFriendlyName(hass, chosenEntityId);
          }
        },
        onClose: () => {
          closeDropdownFn = null;
        },
      });
    });

    cancelBtn?.addEventListener("click", () => {
      triggerHaptic("selection");
      session.close();
    });

    deleteBtn?.addEventListener("click", async () => {
      if (isBusy) {
        return;
      }
      isBusy = true;
      deleteBtn.disabled = true;
      if (saveBtn) saveBtn.disabled = true;
      triggerHaptic("light");
      try {
        await onDelete?.(item);
        showHassToast(hostElement, translateDialog("item.deleted_toast", language), 2400);
        session.close();
      } catch {
        isBusy = false;
        deleteBtn.disabled = false;
        if (saveBtn) saveBtn.disabled = false;
        showHassToast(hostElement, translateDialog("item.save_error", language), 3000);
      }
    });

    const handleSave = async () => {
      if (isBusy) {
        return;
      }
      const nextSummary = String(summaryInput?.value || "").trim();
      if (!nextSummary) {
        summaryInput?.focus();
        return;
      }
      const nextDueRaw = dueInput ? String(dueInput.value || "").trim() : item.due || "";
      const nextDescription = descriptionInput
        ? String(descriptionInput.value || "").trim()
        : item.description || "";

      isBusy = true;
      if (saveBtn) saveBtn.disabled = true;
      if (deleteBtn) deleteBtn.disabled = true;
      triggerHaptic("light");

      const updatedItem = {
        ...item,
        summary: nextSummary,
        due: nextDueRaw,
        description: nextDescription,
      };

      try {
        if (selectedTargetEntityId !== sourceEntityId && typeof onMove === "function") {
          await onMove(updatedItem, selectedTargetEntityId);
          showHassToast(
            hostElement,
            translateDialog("item.moved_toast", language, {
              list: getListFriendlyName(hass, selectedTargetEntityId),
            }),
            2600
          );
        } else if (typeof onSave === "function") {
          await onSave(updatedItem, {
            useDatetimeInput,
            hadDue: Boolean(item.due),
            hadDescription: Boolean(item.description),
          });
          showHassToast(hostElement, translateDialog("item.saved_toast", language), 2200);
        }
        session.close();
      } catch {
        isBusy = false;
        if (saveBtn) saveBtn.disabled = false;
        if (deleteBtn) deleteBtn.disabled = false;
        showHassToast(hostElement, translateDialog("item.save_error", language), 3000);
      }
    };

    saveBtn?.addEventListener("click", handleSave);
    summaryInput?.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Enter") {
        keyEvent.preventDefault();
        void handleSave();
      }
    });
  };

  renderBody();
  session.open({
    hass,
    title: translateDialog("item.edit_title", language),
    subtitle: sourceListName,
    dialogWidth: "medium",
    contentNode: contentHost,
  });
  return session;
}

/**
 * Opens a native adaptive dialog to configure cross-user list access (Shared vs. Private owner)
 * and per-user visibility toggles for each `todo.*` list.
 *
 * @param {Object} params - Dialog options and callbacks.
 */
export function openTodoManageListsDialog({
  hostElement,
  hass,
  language = "en",
  allTodoIds = [],
  todoOptions = {},
  hiddenListIds = [],
  onToggleHidden,
  onAccessChanged,
}) {
  if (!hass) {
    return null;
  }

  const isAdmin = hass.user?.is_admin === true;
  const ownerCandidates = discoverTodoOwnerCandidates(hass);
  const localHiddenSet = new Set(Array.isArray(hiddenListIds) ? hiddenListIds : []);
  let closeDropdownFn = null;
  let busyEntityId = "";

  const contentHost = document.createElement("div");
  const shadow = contentHost.attachShadow({ mode: "open" });

  const session = createAdaptiveDialogSession({
    historyStateKey: "__mjTodoManageListsDialog",
    hostElementForTheme: hostElement,
    width: "medium",
    onClosed: () => {
      if (closeDropdownFn) {
        closeDropdownFn();
        closeDropdownFn = null;
      }
    },
  });

  const renderBody = () => {
    const rowsHtml =
      allTodoIds.length === 0
        ? `<div class="todo-dlg-hint">${escapeHtml(translateDialog("manage.no_lists", language))}</div>`
        : allTodoIds
            .map((entityId) => {
              const listName = getListFriendlyName(hass, entityId);
              const rawCount = Number(hass.states?.[entityId]?.state);
              const countLabel = Number.isFinite(rawCount)
                ? translateDialog(
                    rawCount === 1 ? "manage.active_count_one" : "manage.active_count_other",
                    language,
                    { count: Math.round(rawCount) }
                  )
                : "";
              const access = resolveTodoListAccess(hass, entityId, todoOptions);
              const isPrivate = access.scope === "private";
              const ownerNames = isPrivate
                ? resolveTodoListOwnerNames(hass, entityId, todoOptions)
                : [];
              const accessLabel = isPrivate
                ? translateDialog("manage.access_private_only", language, {
                    names: ownerNames.join(", ") || translateDialog("manage.private_badge", language),
                  })
                : translateDialog("manage.access_shared", language);
              const isHiddenForMe = localHiddenSet.has(entityId);
              const metaParts = [countLabel];
              if (!isAdmin) {
                metaParts.push(accessLabel);
              }
              if (isHiddenForMe) {
                metaParts.push(translateDialog("manage.hidden_for_me", language));
              }

              let accessControlHtml = "";
              if (isAdmin) {
                if (access.source === "yaml") {
                  accessControlHtml = `<span class="todo-yaml-tag" title="${escapeHtml(translateDialog("manage.access_yaml", language))}">YAML</span>`;
                } else {
                  accessControlHtml = `
                    <button
                      type="button"
                      class="todo-scope-pill ${isPrivate ? "is-private" : ""}"
                      data-scope-entity="${escapeHtml(entityId)}"
                      aria-haspopup="listbox"
                      aria-expanded="false"
                      ${busyEntityId === entityId ? "disabled" : ""}
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${isPrivate ? "mdi:account-lock-outline" : "mdi:account-group-outline"}"></ha-icon>
                      <span class="mj-dropdown-label">${escapeHtml(accessLabel)}</span>
                      <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
                    </button>
                  `;
                }
              }

              return `
                <div class="manage-list-row ${isHiddenForMe ? "is-hidden-self" : ""}">
                  <div class="manage-list-main">
                    <span class="manage-list-icon ${isPrivate ? "is-private" : ""}">
                      <ha-icon icon="${isPrivate ? "mdi:account-lock-outline" : "mdi:format-list-checks"}"></ha-icon>
                    </span>
                    <div class="manage-list-text">
                      <span class="manage-list-name">${escapeHtml(listName)}</span>
                      <span class="manage-list-meta">${escapeHtml(metaParts.filter(Boolean).join(" · "))}</span>
                    </div>
                  </div>
                  <div class="manage-list-controls">
                    ${accessControlHtml}
                    <button
                      type="button"
                      class="todo-vis-toggle ${isHiddenForMe ? "" : "is-visible"}"
                      data-toggle-vis="${escapeHtml(entityId)}"
                      aria-pressed="${isHiddenForMe ? "false" : "true"}"
                      title="${escapeHtml(translateDialog(isHiddenForMe ? "manage.hidden_for_me" : "manage.show_for_me", language))}"
                      aria-label="${escapeHtml(`${listName}: ${translateDialog("manage.show_for_me", language)}`)}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${isHiddenForMe ? "mdi:eye-off-outline" : "mdi:eye-outline"}"></ha-icon>
                    </button>
                  </div>
                </div>
              `;
            })
            .join("");

    shadow.innerHTML = `
      <style>${getSharedDialogStyles()}</style>
      <div class="todo-dlg-root">
        <div class="todo-dlg-hint">${escapeHtml(
          translateDialog(isAdmin ? "manage.subtitle" : "manage.subtitle_user", language)
        )}</div>
        <div class="manage-list-group">${rowsHtml}</div>
        <div class="todo-dlg-actions">
          <span></span>
          <div class="todo-dlg-actions-right">
            <button type="button" class="todo-btn is-primary" id="manage-done-btn">
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translateDialog("manage.done", language))}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    shadow.getElementById("manage-done-btn")?.addEventListener("click", () => {
      triggerHaptic("selection");
      session.close();
    });

    shadow.querySelectorAll("[data-toggle-vis]").forEach((buttonEl) => {
      buttonEl.addEventListener("click", () => {
        const entityId = buttonEl.getAttribute("data-toggle-vis");
        if (!entityId) {
          return;
        }
        triggerHaptic("selection");
        const nextHidden = !localHiddenSet.has(entityId);
        if (nextHidden) {
          localHiddenSet.add(entityId);
        } else {
          localHiddenSet.delete(entityId);
        }
        onToggleHidden?.(Array.from(localHiddenSet));
        renderBody();
      });
    });

    shadow.querySelectorAll("[data-scope-entity]").forEach((triggerEl) => {
      triggerEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const entityId = triggerEl.getAttribute("data-scope-entity");
        if (!entityId || busyEntityId) {
          return;
        }
        triggerHaptic("selection");
        if (closeDropdownFn) {
          closeDropdownFn();
          closeDropdownFn = null;
        }
        const currentAccess = resolveTodoListAccess(hass, entityId, todoOptions);
        const selectedValue =
          currentAccess.scope === "private" && currentAccess.ownerLabelIds[0]
            ? currentAccess.ownerLabelIds[0]
            : "__shared__";

        const menuItems = [
          {
            value: "__shared__",
            label: translateDialog("manage.access_everyone", language),
            icon: "mdi:account-group-outline",
          },
          ...ownerCandidates.map((candidate) => ({
            value: candidate.labelId,
            label: translateDialog("manage.access_private_only", language, {
              names: candidate.name,
            }),
            icon: "mdi:account-lock-outline",
          })),
        ];

        closeDropdownFn = openTopLayerDropdownMenu({
          hostElement: contentHost,
          triggerElement: triggerEl,
          items: menuItems,
          selectedValue,
          align: "right",
          ariaLabel: translateDialog("manage.owner_picker_label", language),
          onSelect: async (chosenValue) => {
            closeDropdownFn = null;
            if (!chosenValue || chosenValue === selectedValue) {
              return;
            }
            busyEntityId = entityId;
            renderBody();
            try {
              const selectedOwners =
                chosenValue === "__shared__"
                  ? []
                  : ownerCandidates.filter((candidate) => candidate.labelId === chosenValue);
              await setTodoListOwnerLabels(hass, entityId, selectedOwners);
              showHassToast(
                hostElement,
                translateDialog("manage.access_saved", language, {
                  list: getListFriendlyName(hass, entityId),
                }),
                2400
              );
              onAccessChanged?.();
            } catch {
              showHassToast(hostElement, translateDialog("manage.access_error", language), 3000);
            } finally {
              busyEntityId = "";
              renderBody();
            }
          },
          onClose: () => {
            closeDropdownFn = null;
          },
        });
      });
    });
  };

  renderBody();
  session.open({
    hass,
    title: translateDialog("manage.title", language),
    dialogWidth: "medium",
    contentNode: contentHost,
  });
  return session;
}
