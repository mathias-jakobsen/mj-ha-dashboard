/**
 * MJ To-do Card
 * First-party native-look Home Assistant to-do list card with a Top-Layer list dropdown switcher,
 * live WebSocket item subscription, inline item creation, completion toggling, and EN / DA i18n.
 */

import { getReducedMotionCss } from "./shared/card_styles.js";
import {
  escapeHtml,
  openMoreInfo,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const SELECTED_LIST_STORAGE_KEY = "mj_todo_selected_list_v1";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ To-do list",
    "card.description": "Native-look to-do list card with dropdown list switcher and live item sync.",
    "editor.entities": "To-do lists",
    "editor.hide_completed": "Hide completed items by default",
    "todo.title": "To-do lists",
    "todo.add_placeholder": "Add item",
    "todo.add_button": "Add item",
    "todo.empty": "No active items",
    "todo.no_lists": "No to-do lists available",
    "todo.completed": "Completed ({count})",
    "todo.clear_completed": "Clear completed",
    "todo.switch_list": "Switch to-do list",
    "todo.open_details": "Open list details",
    "todo.loading": "Loading items...",
    "todo.item_count_one": "1 active",
    "todo.item_count_other": "{count} active",
  },
  da: {
    "card.name": "MJ Opgaveliste",
    "card.description": "Opgavelistekort i native stil med dropdown-vælger mellem lister og live-synkronisering.",
    "editor.entities": "Opgavelister",
    "editor.hide_completed": "Skjul fuldførte opgaver som standard",
    "todo.title": "Opgavelister",
    "todo.add_placeholder": "Tilføj opgave",
    "todo.add_button": "Tilføj opgave",
    "todo.empty": "Ingen aktive opgaver",
    "todo.no_lists": "Ingen opgavelister tilgængelige",
    "todo.completed": "Fuldførte ({count})",
    "todo.clear_completed": "Ryd fuldførte",
    "todo.switch_list": "Skift opgaveliste",
    "todo.open_details": "Åbn listedetaljer",
    "todo.loading": "Indlæser opgaver...",
    "todo.item_count_one": "1 aktiv",
    "todo.item_count_other": "{count} aktive",
  },
};

function translate(key, language, replacements = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let template = dictionary[key] || TRANSLATIONS.en[key] || key;
  for (const [token, value] of Object.entries(replacements)) {
    template = template.replaceAll(`{${token}}`, String(value));
  }
  return template;
}

function readStoredSelectedList() {
  try {
    return window.localStorage?.getItem(SELECTED_LIST_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function writeStoredSelectedList(entityId) {
  try {
    if (entityId) {
      window.localStorage?.setItem(SELECTED_LIST_STORAGE_KEY, entityId);
    } else {
      window.localStorage?.removeItem(SELECTED_LIST_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function formatDueDate(rawDue, language) {
  if (!rawDue) {
    return "";
  }
  const text = String(rawDue).trim();
  const parsed = new Date(text.includes("T") ? text : `${text}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return text;
  }
  const locale = language === "da" ? "da-DK" : "en-GB";
  try {
    if (text.includes("T")) {
      return parsed.toLocaleString(locale, {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return parsed.toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
    });
  } catch {
    return text;
  }
}

class MjTodoCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { entities: [], hide_completed: true };
    this._hass = null;
    this._selectedEntityId = readStoredSelectedList();
    this._items = [];
    this._isLoading = false;
    this._showCompleted = false;
    this._expandedUids = new Set();
    this._unsubscribeFn = null;
    this._subscribedEntityId = "";
    this._shellMounted = false;
    this._lastStateSig = "";
    this._closeMenuFn = null;
  }

  static getConfigForm() {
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
      hide_completed: true,
    };
  }

  setConfig(config) {
    const rawEntities = Array.isArray(config?.entities)
      ? config.entities.filter(Boolean)
      : config?.entity
        ? [config.entity]
        : [];
    this._config = {
      entities: rawEntities,
      hide_completed: config?.hide_completed !== false,
      ...(config || {}),
    };
    this._showCompleted = this._config.hide_completed === false;
    this._lastStateSig = "";
    if (this.isConnected && this._hass) {
      this._syncSubscription();
      this._renderContent();
    }
  }

  connectedCallback() {
    if (this._hass) {
      this._syncSubscription();
      this._renderContent();
    }
  }

  disconnectedCallback() {
    this._cleanupSubscription();
    if (this._closeMenuFn) {
      this._closeMenuFn();
      this._closeMenuFn = null;
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.isConnected) {
      return;
    }
    const availableLists = this._resolveAvailableLists();
    const stateSig = availableLists
      .map((entityId) => {
        const st = hass?.states?.[entityId];
        return `${entityId}:${st?.state || ""}:${st?.attributes?.friendly_name || ""}`;
      })
      .join("|");
    const activeEntity = this._resolveSelectedEntity(availableLists);
    if (activeEntity !== this._subscribedEntityId) {
      this._syncSubscription();
    }
    if (stateSig !== this._lastStateSig) {
      this._lastStateSig = stateSig;
      this._renderContent();
    }
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return {
      columns: "full",
      min_columns: 6,
    };
  }

  _resolveAvailableLists() {
    if (!this._hass?.states) {
      return this._config.entities || [];
    }
    if (Array.isArray(this._config.entities) && this._config.entities.length > 0) {
      return this._config.entities.filter((entityId) => Boolean(this._hass.states[entityId]));
    }
    return Object.keys(this._hass.states)
      .filter((entityId) => entityId.startsWith("todo."))
      .sort((a, b) => {
        const nameA = this._hass.states[a]?.attributes?.friendly_name || a;
        const nameB = this._hass.states[b]?.attributes?.friendly_name || b;
        return nameA.localeCompare(nameB);
      });
  }

  _resolveSelectedEntity(availableLists) {
    if (!availableLists.length) {
      return "";
    }
    if (this._selectedEntityId && availableLists.includes(this._selectedEntityId)) {
      return this._selectedEntityId;
    }
    this._selectedEntityId = availableLists[0];
    return this._selectedEntityId;
  }

  _cleanupSubscription() {
    if (typeof this._unsubscribeFn === "function") {
      try {
        this._unsubscribeFn();
      } catch {
        // Ignore teardown errors
      }
    }
    this._unsubscribeFn = null;
    this._subscribedEntityId = "";
  }

  async _syncSubscription() {
    const availableLists = this._resolveAvailableLists();
    const targetEntityId = this._resolveSelectedEntity(availableLists);
    if (!targetEntityId || !this._hass) {
      this._cleanupSubscription();
      this._items = [];
      return;
    }
    if (targetEntityId === this._subscribedEntityId && this._unsubscribeFn) {
      return;
    }

    this._cleanupSubscription();
    this._subscribedEntityId = targetEntityId;
    this._isLoading = true;
    this._renderContent();

    const applyItems = (rawItems) => {
      if (this._subscribedEntityId !== targetEntityId) {
        return;
      }
      this._items = Array.isArray(rawItems) ? rawItems : [];
      this._isLoading = false;
      this._renderContent();
    };

    try {
      if (typeof this._hass.connection?.subscribeMessage === "function") {
        const unsub = await this._hass.connection.subscribeMessage(
          (message) => {
            applyItems(message?.items);
          },
          {
            type: "todo/item/subscribe",
            entity_id: targetEntityId,
          }
        );
        if (!this.isConnected || this._subscribedEntityId !== targetEntityId) {
          unsub?.();
          return;
        }
        this._unsubscribeFn = unsub;
        return;
      }
    } catch {
      // Fall back to one-shot todo/item/list
    }

    try {
      if (typeof this._hass.callWS === "function") {
        const response = await this._hass.callWS({
          type: "todo/item/list",
          entity_id: targetEntityId,
        });
        applyItems(response?.items);
        return;
      }
    } catch {
      // Ignore fetch errors
    }

    this._isLoading = false;
    this._renderContent();
  }

  async _addItemFromInput() {
    const inputEl = this.shadowRoot?.getElementById("todo-add-input");
    const rawText = String(inputEl?.value || "").trim();
    const entityId = this._subscribedEntityId;
    if (!rawText || !entityId || !this._hass) {
      return;
    }
    inputEl.value = "";
    triggerHaptic("light");
    try {
      await this._hass.callService("todo", "add_item", {
        entity_id: entityId,
        item: rawText,
      });
    } catch {
      // Service error handled by HA toast
    }
  }

  async _toggleItemStatus(item) {
    const entityId = this._subscribedEntityId;
    if (!entityId || !this._hass || !item) {
      return;
    }
    const nextStatus = item.status === "completed" ? "needs_action" : "completed";
    triggerHaptic("light");
    try {
      await this._hass.callService("todo", "update_item", {
        entity_id: entityId,
        item: item.uid || item.summary,
        status: nextStatus,
      });
    } catch {
      // Service error handled by HA toast
    }
  }

  async _clearCompleted() {
    const entityId = this._subscribedEntityId;
    if (!entityId || !this._hass) {
      return;
    }
    triggerHaptic("medium");
    try {
      await this._hass.callService("todo", "remove_completed_items", {
        entity_id: entityId,
      });
    } catch {
      // Service error handled by HA toast
    }
  }

  _ensureShell() {
    if (this._shellMounted) {
      return;
    }
    this._shellMounted = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        ha-card {
          padding: 14px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .todo-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .list-picker-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          color: var(--primary-text-color);
          height: 36px;
          padding: 0 10px 0 12px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
          max-width: 100%;
          cursor: pointer;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          --mdc-icon-size: 18px;
          transition: background-color 140ms ease, border-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .list-picker-btn.is-static {
          border-color: transparent;
          background: transparent;
          padding-left: 2px;
          cursor: default;
        }
        @media (any-hover: hover) {
          .list-picker-btn:not(.is-static):hover {
            border-color: var(--primary-color, #03a9f4);
            background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
          }
        }
        .list-picker-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .list-count-badge {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          flex-shrink: 0;
        }
        .header-icon-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          transition: background-color 140ms ease, color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        @media (any-hover: hover) {
          .header-icon-btn:hover {
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
            color: var(--primary-text-color);
          }
        }
        .add-row {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 6px 4px 12px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          transition: border-color 140ms ease;
        }
        .add-row:focus-within {
          border-color: var(--primary-color, #03a9f4);
        }
        .add-input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 13.5px;
          padding: 7px 0;
        }
        .add-input::placeholder {
          color: var(--secondary-text-color);
        }
        .add-submit-btn {
          appearance: none;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 19px;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .add-submit-btn:active {
          transform: scale(0.93);
        }
        .items-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .todo-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
          border: 1px solid color-mix(in srgb, var(--divider-color, rgba(127, 127, 127, 0.18)) 65%, transparent);
          transition: background-color 140ms ease, border-color 140ms ease;
        }
        @media (any-hover: hover) {
          .todo-row:hover {
            background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.075);
          }
        }
        .todo-row.is-completed {
          opacity: 0.62;
        }
        .check-btn {
          appearance: none;
          border: 2px solid var(--secondary-text-color);
          background: transparent;
          width: 20px;
          height: 20px;
          margin-top: 1px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          padding: 0;
          color: #ffffff;
          --mdc-icon-size: 14px;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .check-btn.checked {
          border-color: var(--primary-color, #03a9f4);
          background: var(--primary-color, #03a9f4);
        }
        .check-btn:active {
          transform: scale(0.9);
        }
        .todo-body {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
          cursor: pointer;
        }
        .todo-summary {
          font-size: 13.5px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          word-break: break-word;
        }
        .todo-row.is-completed .todo-summary {
          text-decoration: line-through;
        }
        .todo-desc {
          font-size: 12px;
          line-height: 1.35;
          color: var(--secondary-text-color);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          white-space: pre-line;
        }
        .todo-row.is-expanded .todo-desc {
          display: block;
          -webkit-line-clamp: unset;
        }
        .todo-due {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: var(--primary-color, #03a9f4);
          --mdc-icon-size: 13px;
          margin-top: 2px;
        }
        .completed-section {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 2px;
        }
        .completed-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .completed-toggle-btn,
        .clear-completed-btn {
          appearance: none;
          border: none;
          background: transparent;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 2px;
          --mdc-icon-size: 16px;
        }
        .completed-toggle-btn {
          color: var(--secondary-text-color);
        }
        .clear-completed-btn {
          color: var(--primary-color, #03a9f4);
        }
        .empty-state {
          padding: 18px 8px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        ${getReducedMotionCss()}
      </style>
      <ha-card>
        <div class="todo-header" id="todo-header-slot"></div>
        <div class="add-row" id="todo-add-row">
          <input type="text" class="add-input" id="todo-add-input" autocomplete="off" />
          <button type="button" class="add-submit-btn" id="todo-add-btn">
            <ha-icon icon="mdi:plus"></ha-icon>
          </button>
        </div>
        <div id="todo-body-slot"></div>
      </ha-card>
    `;

    const inputEl = this.shadowRoot.getElementById("todo-add-input");
    const addBtn = this.shadowRoot.getElementById("todo-add-btn");
    inputEl?.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Enter") {
        keyEvent.preventDefault();
        this._addItemFromInput();
      }
    });
    addBtn?.addEventListener("click", () => this._addItemFromInput());
  }

  _renderContent() {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    this._ensureShell();
    const language = resolveLanguage(this._config, this._hass);
    const availableLists = this._resolveAvailableLists();
    const selectedEntityId = this._resolveSelectedEntity(availableLists);
    const headerSlot = this.shadowRoot.getElementById("todo-header-slot");
    const addRow = this.shadowRoot.getElementById("todo-add-row");
    const inputEl = this.shadowRoot.getElementById("todo-add-input");
    const addBtn = this.shadowRoot.getElementById("todo-add-btn");
    const bodySlot = this.shadowRoot.getElementById("todo-body-slot");

    if (inputEl) {
      inputEl.placeholder = translate("todo.add_placeholder", language);
    }
    if (addBtn) {
      const addLabel = translate("todo.add_button", language);
      addBtn.setAttribute("title", addLabel);
      addBtn.setAttribute("aria-label", addLabel);
    }

    if (!selectedEntityId) {
      if (headerSlot) headerSlot.innerHTML = "";
      if (addRow) addRow.style.display = "none";
      if (bodySlot) {
        bodySlot.innerHTML = `<div class="empty-state">${escapeHtml(translate("todo.no_lists", language))}</div>`;
      }
      return;
    }

    if (addRow) {
      addRow.style.display = "";
    }

    const activeStateObj = this._hass.states[selectedEntityId];
    const activeName =
      activeStateObj?.attributes?.friendly_name ||
      selectedEntityId.replace(/^todo\./, "").replace(/_/g, " ");
    const activeItems = this._items.filter((item) => item.status !== "completed");
    const completedItems = this._items.filter((item) => item.status === "completed");
    const canSwitchLists = availableLists.length > 1;

    if (headerSlot) {
      headerSlot.innerHTML = `
        <button
          type="button"
          class="list-picker-btn ${canSwitchLists ? "" : "is-static"}"
          id="todo-list-picker-btn"
          ${canSwitchLists ? `title="${escapeHtml(translate("todo.switch_list", language))}"` : ""}
        >
          <ha-icon icon="mdi:checkbox-marked-outline"></ha-icon>
          <span class="list-picker-name">${escapeHtml(activeName)}</span>
          <span class="list-count-badge">${activeItems.length}</span>
          ${canSwitchLists ? `<ha-icon icon="mdi:chevron-down"></ha-icon>` : ""}
        </button>
        <button
          type="button"
          class="header-icon-btn"
          id="todo-more-info-btn"
          title="${escapeHtml(translate("todo.open_details", language))}"
          aria-label="${escapeHtml(translate("todo.open_details", language))}"
        >
          <ha-icon icon="mdi:dots-vertical"></ha-icon>
        </button>
      `;

      const pickerBtn = headerSlot.querySelector("#todo-list-picker-btn");
      if (pickerBtn && canSwitchLists) {
        pickerBtn.addEventListener("click", (clickEvent) => {
          clickEvent.stopPropagation();
          triggerHaptic("selection");
          if (this._closeMenuFn) {
            this._closeMenuFn();
            this._closeMenuFn = null;
          }
          const menuItems = availableLists.map((listEntityId) => {
            const st = this._hass.states[listEntityId];
            const listName =
              st?.attributes?.friendly_name || listEntityId.replace(/^todo\./, "").replace(/_/g, " ");
            const rawCount = Number(st?.state);
            const countText = Number.isFinite(rawCount)
              ? translate(
                  rawCount === 1 ? "todo.item_count_one" : "todo.item_count_other",
                  language,
                  { count: rawCount }
                )
              : "";
            return {
              value: listEntityId,
              label: countText ? `${listName} (${countText})` : listName,
              icon: "mdi:format-list-checks",
              active: listEntityId === selectedEntityId,
            };
          });
          this._closeMenuFn = openTopLayerDropdownMenu(pickerBtn, menuItems, (chosenEntityId) => {
            this._closeMenuFn = null;
            if (!chosenEntityId || chosenEntityId === this._selectedEntityId) {
              return;
            }
            this._selectedEntityId = chosenEntityId;
            writeStoredSelectedList(chosenEntityId);
            this._expandedUids.clear();
            this._syncSubscription();
          });
        });
      }

      headerSlot.querySelector("#todo-more-info-btn")?.addEventListener("click", () => {
        openMoreInfo(this, selectedEntityId);
      });
    }

    if (!bodySlot) {
      return;
    }

    if (this._isLoading && this._items.length === 0) {
      bodySlot.innerHTML = `<div class="empty-state">${escapeHtml(translate("todo.loading", language))}</div>`;
      return;
    }

    const renderItemRow = (item, isCompleted) => {
      const uid = String(item.uid || item.summary || "");
      const isExpanded = this._expandedUids.has(uid);
      const dueText = formatDueDate(item.due, language);
      return `
        <div class="todo-row ${isCompleted ? "is-completed" : ""} ${isExpanded ? "is-expanded" : ""}" data-todo-uid="${escapeHtml(uid)}">
          <button
            type="button"
            class="check-btn ${isCompleted ? "checked" : ""}"
            data-toggle-uid="${escapeHtml(uid)}"
            aria-label="${escapeHtml(item.summary || "")}"
          >
            ${isCompleted ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}
          </button>
          <div class="todo-body" data-expand-uid="${escapeHtml(uid)}">
            <div class="todo-summary">${escapeHtml(item.summary || "")}</div>
            ${item.description ? `<div class="todo-desc">${escapeHtml(item.description)}</div>` : ""}
            ${dueText ? `<div class="todo-due"><ha-icon icon="mdi:calendar-clock"></ha-icon><span>${escapeHtml(dueText)}</span></div>` : ""}
          </div>
        </div>
      `;
    };

    const activeHtml =
      activeItems.length > 0
        ? `<div class="items-list">${activeItems.map((item) => renderItemRow(item, false)).join("")}</div>`
        : `<div class="empty-state">${escapeHtml(translate("todo.empty", language))}</div>`;

    const completedHtml =
      completedItems.length > 0
        ? `
          <div class="completed-section">
            <div class="completed-header">
              <button type="button" class="completed-toggle-btn" id="todo-toggle-completed">
                <ha-icon icon="${this._showCompleted ? "mdi:chevron-down" : "mdi:chevron-right"}"></ha-icon>
                <span>${escapeHtml(translate("todo.completed", language, { count: completedItems.length }))}</span>
              </button>
              ${
                this._showCompleted
                  ? `<button type="button" class="clear-completed-btn" id="todo-clear-completed">${escapeHtml(translate("todo.clear_completed", language))}</button>`
                  : ""
              }
            </div>
            ${
              this._showCompleted
                ? `<div class="items-list">${completedItems.map((item) => renderItemRow(item, true)).join("")}</div>`
                : ""
            }
          </div>
        `
        : "";

    bodySlot.innerHTML = `${activeHtml}${completedHtml}`;

    const itemsByUid = new Map(
      this._items.map((item) => [String(item.uid || item.summary || ""), item])
    );

    bodySlot.querySelectorAll("[data-toggle-uid]").forEach((btn) => {
      btn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const uid = btn.getAttribute("data-toggle-uid");
        const targetItem = itemsByUid.get(uid);
        if (targetItem) {
          this._toggleItemStatus(targetItem);
        }
      });
    });

    bodySlot.querySelectorAll("[data-expand-uid]").forEach((bodyEl) => {
      bodyEl.addEventListener("click", () => {
        const uid = bodyEl.getAttribute("data-expand-uid");
        if (!uid) {
          return;
        }
        if (this._expandedUids.has(uid)) {
          this._expandedUids.delete(uid);
        } else {
          this._expandedUids.add(uid);
        }
        const rowEl = bodyEl.closest(".todo-row");
        rowEl?.classList.toggle("is-expanded", this._expandedUids.has(uid));
      });
    });

    bodySlot.querySelector("#todo-toggle-completed")?.addEventListener("click", () => {
      this._showCompleted = !this._showCompleted;
      this._renderContent();
    });

    bodySlot.querySelector("#todo-clear-completed")?.addEventListener("click", () => {
      this._clearCompleted();
    });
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
    description: "Native-look to-do list card with dropdown list switcher and live item sync.",
    preview: true,
  });
}
