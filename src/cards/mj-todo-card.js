/**
 * MJ To-do Card
 * Wraps Home Assistant's native `todo-list` card with a clean Top-Layer dropdown list switcher
 * persisted in localStorage, preserving 100% native typography, item editing, due dates, and reordering.
 */

import {
  HA_FONT_FAMILY,
  getCardEnterCss,
  getDropdownTriggerCss,
  getMotionTokensCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getSkeletonCss,
} from "./shared/card_styles.js";
import {
  CARD_PREFS_EVENT_NAME,
  ensureDashboardPrefsSynced,
  readEffectiveCardPref,
  writeEffectiveCardPref,
} from "./shared/dashboard_prefs_sync.js";
import {
  escapeHtml,
  loadSharedCardHelpers,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  triggerCardMountFade,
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

function getCardHelpers() {
  return loadSharedCardHelpers();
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
    this._lastSelectedCount = null;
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
    triggerCardMountFade(this);
    if (!this._boundCardPrefsSync) {
      this._boundCardPrefsSync = () => {
        const nextList = readStoredSelectedList();
        if (nextList && nextList !== this._selectedEntityId) {
          this._selectedEntityId = nextList;
          this._lastHeaderSig = "";
          if (this.isConnected && this._hass) {
            this._syncCard();
          }
        }
      };
    }
    window.addEventListener(CARD_PREFS_EVENT_NAME, this._boundCardPrefsSync);
    if (this._hass) {
      void ensureDashboardPrefsSynced(this._hass);
      this._syncCard();
    }
  }

  disconnectedCallback() {
    if (this._boundCardPrefsSync) {
      window.removeEventListener(CARD_PREFS_EVENT_NAME, this._boundCardPrefsSync);
    }
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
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
    if (!this.isConnected) {
      return;
    }
    if (!this._lastHeaderSig) {
      this._syncCard();
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (this.isConnected && this._hass) {
        this._syncCard();
      }
    }, 250);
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
    if (this._cachedTodoStatesRef === this._hass.states && Array.isArray(this._cachedTodoLists)) {
      return this._cachedTodoLists;
    }
    const discovered = Object.keys(this._hass.states)
      .filter((entityId) => entityId.startsWith("todo."))
      .sort((a, b) => {
        const nameA = this._hass.states[a]?.attributes?.friendly_name || a;
        const nameB = this._hass.states[b]?.attributes?.friendly_name || b;
        return nameA.localeCompare(nameB);
      });
    this._cachedTodoStatesRef = this._hass.states;
    this._cachedTodoLists = discovered;
    return discovered;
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
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getSkeletonCss()}
        .todo-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .todo-skeleton-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .todo-skeleton-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .todo-skeleton-check {
          width: 20px;
          height: 20px;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .todo-skeleton-text {
          height: 13px;
          border-radius: 999px;
          flex: 1;
        }
        .todo-content-enter {
          animation: mjFadeIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
        }
        .mj-pill-count.is-bump {
          animation: mjDotEnter 200ms var(--mj-ease-decelerate, cubic-bezier(0.2, 0, 0, 1));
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
        ${getDropdownTriggerCss(".list-picker-btn")}
        .list-picker-btn {
          box-shadow: var(--ha-card-box-shadow, none);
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
      const emptySig = `empty:${language}`;
      if (switcherBar) switcherBar.hidden = true;
      if (nativeSlot && this._lastHeaderSig !== emptySig) {
        this._lastHeaderSig = emptySig;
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
        const didCountChange =
          Number.isFinite(rawCount) &&
          this._lastSelectedCount !== null &&
          this._lastSelectedCount.entityId === selectedEntityId &&
          this._lastSelectedCount.count !== rawCount;
        this._lastSelectedCount = Number.isFinite(rawCount)
          ? { entityId: selectedEntityId, count: rawCount }
          : null;
        const countBadgeHtml = Number.isFinite(rawCount)
          ? `<span class="mj-pill-count ${didCountChange ? "is-bump" : ""}">${rawCount}</span>`
          : "";

        switcherBar.hidden = false;
        switcherBar.innerHTML = `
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
            <ha-icon icon="mdi:format-list-checks"></ha-icon>
            <span class="mj-dropdown-label">${escapeHtml(activeName)}</span>
            ${countBadgeHtml}
            <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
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
            return {
              value: listEntityId,
              label: listName,
              badge: Number.isFinite(countNum) ? String(countNum) : "",
              icon: "mdi:format-list-checks",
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
              if (!chosenEntityId || chosenEntityId === this._selectedEntityId) {
                return;
              }
              triggerHaptic("light");
              this._selectedEntityId = chosenEntityId;
              writeStoredSelectedList(chosenEntityId, this._hass);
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

    if (!this._nativeCardEl && !nativeSlot.firstElementChild) {
      nativeSlot.innerHTML = `
        <ha-card class="todo-skeleton-card" aria-hidden="true">
          <div class="todo-skeleton-row"><span class="mj-skeleton todo-skeleton-check"></span><span class="mj-skeleton todo-skeleton-text" style="max-width:74%;"></span></div>
          <div class="todo-skeleton-row"><span class="mj-skeleton todo-skeleton-check"></span><span class="mj-skeleton todo-skeleton-text" style="max-width:58%;"></span></div>
          <div class="todo-skeleton-row"><span class="mj-skeleton todo-skeleton-check"></span><span class="mj-skeleton todo-skeleton-text" style="max-width:66%;"></span></div>
        </ha-card>
      `;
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
    nativeSlot.classList.remove("todo-content-enter");
    nativeSlot.replaceChildren(cardEl);
    void nativeSlot.offsetWidth;
    nativeSlot.classList.add("todo-content-enter");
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
