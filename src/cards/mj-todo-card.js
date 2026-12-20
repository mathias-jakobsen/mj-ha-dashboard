/**
 * MJ To-do Card
 * Wraps Home Assistant's native `todo-list` card with a clean Top-Layer dropdown list switcher
 * persisted in localStorage, preserving 100% native typography, item editing, due dates, and reordering.
 */

import { getReducedMotionCss } from "./shared/card_styles.js";
import {
  escapeHtml,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const SELECTED_LIST_STORAGE_KEY = "mj_todo_selected_list_v1";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ To-do list",
    "card.description": "Native Home Assistant to-do list card with a dropdown switcher for multiple lists.",
    "editor.entities": "To-do lists",
    "editor.hide_completed": "Hide completed items",
    "todo.no_lists": "No to-do lists available",
    "todo.switch_list": "Switch to-do list",
    "todo.item_count_one": "1 active",
    "todo.item_count_other": "{count} active",
  },
  da: {
    "card.name": "MJ Opgaveliste",
    "card.description": "Home Assistants eget opgavelistekort med dropdown-vælger mellem flere lister.",
    "editor.entities": "Opgavelister",
    "editor.hide_completed": "Skjul fuldførte opgaver",
    "todo.no_lists": "Ingen opgavelister tilgængelige",
    "todo.switch_list": "Skift opgaveliste",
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

let cachedCardHelpersPromise = null;
function getCardHelpers() {
  if (!cachedCardHelpersPromise && typeof window.loadCardHelpers === "function") {
    cachedCardHelpersPromise = window.loadCardHelpers();
  }
  return cachedCardHelpersPromise;
}

class MjTodoCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { entities: [], hide_completed: true };
    this._hass = null;
    this._selectedEntityId = readStoredSelectedList();
    this._mountedEntityId = "";
    this._mountedHideCompleted = null;
    this._nativeCardEl = null;
    this._mountSeq = 0;
    this._shellMounted = false;
    this._lastHeaderSig = "";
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
    this._lastHeaderSig = "";
    if (this.isConnected && this._hass) {
      this._syncCard();
    }
  }

  connectedCallback() {
    if (this._hass) {
      this._syncCard();
    }
  }

  disconnectedCallback() {
    if (this._closeMenuFn) {
      this._closeMenuFn();
      this._closeMenuFn = null;
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (this._nativeCardEl) {
      this._nativeCardEl.hass = hass;
    }
    if (this.isConnected) {
      this._syncCard();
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
        .todo-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .switcher-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .switcher-bar[hidden] {
          display: none;
        }
        .list-picker-btn {
          appearance: none;
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          height: 38px;
          padding: 0 12px 0 13px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          max-width: 100%;
          cursor: pointer;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 500;
          --mdc-icon-size: 18px;
          box-shadow: var(--ha-card-box-shadow, none);
          transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        @media (any-hover: hover) {
          .list-picker-btn:hover {
            border-color: var(--primary-color, #03a9f4);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          }
        }
        .list-picker-btn.is-open .picker-chevron {
          transform: rotate(180deg);
        }
        .picker-chevron {
          color: var(--secondary-text-color);
          transition: transform 150ms ease;
          flex-shrink: 0;
        }
        .list-picker-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .list-count-badge {
          font-size: 11px;
          font-weight: 600;
          height: 20px;
          min-width: 20px;
          padding: 0 6px;
          box-sizing: border-box;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          flex-shrink: 0;
          font-variant-numeric: tabular-nums;
        }
        #native-todo-slot {
          display: block;
          min-width: 0;
        }
        .empty-state {
          padding: 20px;
          text-align: center;
          font-size: 13.5px;
          color: var(--secondary-text-color);
        }
        ${getReducedMotionCss()}
      </style>
      <div class="todo-wrapper">
        <div class="switcher-bar" id="todo-switcher-bar" hidden></div>
        <div id="native-todo-slot"></div>
      </div>
    `;
  }

  _syncCard() {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    this._ensureShell();
    const language = resolveLanguage(this._config, this._hass);
    const availableLists = this._resolveAvailableLists();
    const selectedEntityId = this._resolveSelectedEntity(availableLists);
    const switcherBar = this.shadowRoot.getElementById("todo-switcher-bar");
    const nativeSlot = this.shadowRoot.getElementById("native-todo-slot");

    if (!selectedEntityId) {
      if (switcherBar) switcherBar.hidden = true;
      if (nativeSlot) {
        nativeSlot.innerHTML = `<ha-card><div class="empty-state">${escapeHtml(translate("todo.no_lists", language))}</div></ha-card>`;
      }
      this._nativeCardEl = null;
      this._mountedEntityId = "";
      return;
    }

    const hideCompleted = this._config.hide_completed !== false;
    const headerSig = [
      language,
      selectedEntityId,
      availableLists.map((id) => `${id}:${this._hass.states[id]?.state || ""}:${this._hass.states[id]?.attributes?.friendly_name || ""}`).join("|"),
    ].join("#");

    if (switcherBar && headerSig !== this._lastHeaderSig) {
      this._lastHeaderSig = headerSig;
      if (availableLists.length > 1) {
        const activeStateObj = this._hass.states[selectedEntityId];
        const activeName =
          activeStateObj?.attributes?.friendly_name ||
          selectedEntityId.replace(/^todo\./, "").replace(/_/g, " ");
        const rawCount = Number(activeStateObj?.state);
        const countBadgeHtml = Number.isFinite(rawCount)
          ? `<span class="list-count-badge">${rawCount}</span>`
          : "";

        switcherBar.hidden = false;
        switcherBar.innerHTML = `
          <button
            type="button"
            class="list-picker-btn"
            id="todo-list-picker-btn"
            title="${escapeHtml(translate("todo.switch_list", language))}"
            aria-label="${escapeHtml(translate("todo.switch_list", language))}"
          >
            <ha-icon icon="mdi:format-list-checks"></ha-icon>
            <span class="list-picker-name">${escapeHtml(activeName)}</span>
            ${countBadgeHtml}
            <ha-icon class="picker-chevron" icon="mdi:chevron-down"></ha-icon>
          </button>
        `;

        const pickerBtn = switcherBar.querySelector("#todo-list-picker-btn");
        pickerBtn?.addEventListener("click", (clickEvent) => {
          clickEvent.stopPropagation();
          triggerHaptic("selection");
          if (this._closeMenuFn) {
            this._closeMenuFn();
            this._closeMenuFn = null;
          }
          const menuItems = availableLists.map((listEntityId) => {
            const st = this._hass.states[listEntityId];
            const listName =
              st?.attributes?.friendly_name ||
              listEntityId.replace(/^todo\./, "").replace(/_/g, " ");
            const countNum = Number(st?.state);
            const countLabel = Number.isFinite(countNum)
              ? translate(
                  countNum === 1 ? "todo.item_count_one" : "todo.item_count_other",
                  language,
                  { count: countNum }
                )
              : "";
            return {
              value: listEntityId,
              label: listName,
              subtitle: countLabel,
              icon: "mdi:format-list-checks",
            };
          });
          this._closeMenuFn = openTopLayerDropdownMenu({
            hostElement: this,
            triggerElement: pickerBtn,
            items: menuItems,
            selectedValue: selectedEntityId,
            ariaLabel: translate("todo.switch_list", language),
            onSelect: (chosenEntityId) => {
              this._closeMenuFn = null;
              if (!chosenEntityId || chosenEntityId === this._selectedEntityId) {
                return;
              }
              triggerHaptic("light");
              this._selectedEntityId = chosenEntityId;
              writeStoredSelectedList(chosenEntityId);
              this._lastHeaderSig = "";
              this._syncCard();
            },
            onClose: () => {
              this._closeMenuFn = null;
            },
          });
        });
      } else {
        switcherBar.hidden = true;
        switcherBar.innerHTML = "";
      }
    }

    if (
      this._mountedEntityId !== selectedEntityId ||
      this._mountedHideCompleted !== hideCompleted ||
      !this._nativeCardEl
    ) {
      this._mountNativeTodoCard(selectedEntityId, hideCompleted);
    }
  }

  async _mountNativeTodoCard(entityId, hideCompleted) {
    const seq = ++this._mountSeq;
    const nativeSlot = this.shadowRoot?.getElementById("native-todo-slot");
    if (!nativeSlot) {
      return;
    }

    let cardEl = null;
    try {
      const helpers = await getCardHelpers();
      if (helpers && typeof helpers.createCardElement === "function") {
        cardEl = await helpers.createCardElement({
          type: "todo-list",
          entity: entityId,
          hide_completed: hideCompleted,
        });
      }
    } catch {
      cardEl = null;
    }

    if (!cardEl) {
      const ctor = customElements.get("hui-todo-list-card");
      if (ctor) {
        cardEl = document.createElement("hui-todo-list-card");
        if (typeof cardEl.setConfig === "function") {
          cardEl.setConfig({
            type: "todo-list",
            entity: entityId,
            hide_completed: hideCompleted,
          });
        }
      }
    }

    if (!this.isConnected || seq !== this._mountSeq || !cardEl) {
      return;
    }

    cardEl.hass = this._hass;
    this._nativeCardEl = cardEl;
    this._mountedEntityId = entityId;
    this._mountedHideCompleted = hideCompleted;
    nativeSlot.replaceChildren(cardEl);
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
    description: "Native Home Assistant to-do list card with a dropdown switcher for multiple lists.",
    preview: true,
  });
}
