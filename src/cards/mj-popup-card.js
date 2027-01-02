/**
 * MJ Popup Card (v27)
 * First-party hash-triggered Home Assistant popup built directly on Home Assistant's
 * native `<ha-adaptive-dialog>` (native `<ha-dialog>` on desktop, native draggable
 * `<ha-bottom-sheet>` on mobile) following HA Core's `DialogMixin` lifecycle pattern.
 *
 * Key stability & native visual guarantees:
 * - Mounts a fresh `<ha-adaptive-dialog>` instance on every open while reusing the cached
 *   child cards container (immune to Lit's stale `.open = true` property cache on reopen).
 * - Uses HA's native `header-title` attribute (exact HA typography & close button) and
 *   borderless native `<ha-icon-button>` / flat header actions in `slot="headerActionItems"`.
 * - Listens to `hashchange`, `popstate`, `location-changed`, AND direct `mj-open-popup` events.
 * - Lazy child card creation via `window.loadCardHelpers()` with live HA visibility evaluation.
 */

import {
  NESTED_DIALOG_STATE_EVENT,
  acquireModalOverlayLock,
  getActiveAdaptiveDialogCount,
} from "./shared/dialog_host.js";
import {
  getDialogHeaderActionCss,
  getMotionTokensCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./shared/card_styles.js";
import { markAttentionSeenForDestination } from "../strategy/helpers/attention_seen.js";
import {
  evaluatePausedOrIdlePlayer,
  getPlayingSnapshot,
  isTvAudioPassthrough,
} from "../strategy/helpers/media_activity.js";
import {
  bindNativeDialogClose,
  blurDeepActiveElementIfPointer,
  configureAdaptiveDialog,
  consumeHistoryEntryWithBack,
  detectNativeDialogTag,
  dispatchNativeHassAction,
  escapeHtml,
  installBottomSheetHorizontalGuard,
  loadSharedCardHelpers,
  navigateToDashboardPath,
  prefersReducedMotion,
  resolveCardLanguage as resolveLanguage,
  syncSegmentedTabIndicator,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "action.close": "Close",
    "empty.all_clear": "Nothing active right now",
    "toast.action_sent": "Done: {name}",
    "editor.hash": "URL hash (e.g. #active-lights)",
    "editor.name": "Title",
    "editor.width_desktop": "Desktop width (small, medium, large, full or px)",
  },
  da: {
    "action.close": "Luk",
    "empty.all_clear": "Intet aktivt lige nu",
    "toast.action_sent": "Udført: {name}",
    "editor.hash": "URL-hash (fx #active-lights)",
    "editor.name": "Titel",
    "editor.width_desktop": "Desktop-bredde (small, medium, large, full eller px)",
  },
};

function loadCardHelpersSafe() {
  return loadSharedCardHelpers();
}

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function resolveNativeDialogWidth(rawWidth) {
  const normalized = String(rawWidth || "").trim().toLowerCase();
  if (["small", "medium", "large", "full"].includes(normalized)) {
    return normalized;
  }
  const parsedPx = Number.parseInt(normalized, 10);
  if (!Number.isNaN(parsedPx)) {
    if (parsedPx <= 520) return "small";
    if (parsedPx <= 700) return "medium";
    return "large";
  }
  return "medium";
}

function evaluateVisibilityCondition(hass, condition) {
  if (!condition || typeof condition !== "object") {
    return true;
  }
  const condType = condition.condition || "state";

  if (condType === "or") {
    const nested = Array.isArray(condition.conditions) ? condition.conditions : [];
    return nested.some((item) => evaluateVisibilityCondition(hass, item));
  }
  if (condType === "and") {
    const nested = Array.isArray(condition.conditions) ? condition.conditions : [];
    return nested.every((item) => evaluateVisibilityCondition(hass, item));
  }
  if (condType === "state") {
    const entityId = condition.entity;
    const stateValue = entityId ? hass?.states?.[entityId]?.state : undefined;
    if (condition.state !== undefined) {
      return Array.isArray(condition.state)
        ? condition.state.includes(stateValue)
        : stateValue === condition.state;
    }
    if (condition.state_not !== undefined) {
      return Array.isArray(condition.state_not)
        ? !condition.state_not.includes(stateValue)
        : stateValue !== condition.state_not;
    }
    return true;
  }
  if (condType === "numeric_state") {
    const entityId = condition.entity;
    const rawValue = entityId ? hass?.states?.[entityId]?.state : undefined;
    const numeric = Number(rawValue);
    if (Number.isNaN(numeric)) {
      return false;
    }
    if (condition.above !== undefined && !(numeric > Number(condition.above))) {
      return false;
    }
    if (condition.below !== undefined && !(numeric < Number(condition.below))) {
      return false;
    }
    return true;
  }
  if (condType === "active_media") {
    const entityId = condition.entity;
    const stateObj = entityId ? hass?.states?.[entityId] : null;
    if (!stateObj) {
      return false;
    }
    const attrs = stateObj.attributes || {};
    const rawState = String(stateObj.state || "").toLowerCase();
    const isTv = attrs.device_class === "tv";
    const isPlaying = rawState === "playing";
    const isBuffering = rawState === "buffering";
    const isPausedState = rawState === "paused";
    const isIdleState = rawState === "idle";
    const isTvOn = isTv && rawState === "on";
    if (!isPlaying && !isBuffering && !isPausedState && !isIdleState && !isTvOn) {
      return false;
    }

    const cachedSnapshot = getPlayingSnapshot(entityId);
    const liveMediaTitle =
      attrs.media_title || attrs.app_name || (isTv ? attrs.source || "" : "");
    const mediaTitle =
      liveMediaTitle ||
      ((isPausedState || isIdleState) && cachedSnapshot ? cachedSnapshot.mediaTitle : "");
    const mediaArtist = String(attrs.media_artist || attrs.media_series_title || "");
    const mediaDuration = Number(attrs.media_duration || 0);
    const isTvPassthrough =
      !isTv &&
      isTvAudioPassthrough({
        isTv,
        source: attrs.source || "",
        mediaTitle,
        appName: attrs.app_name || "",
        mediaArtist,
        mediaDuration,
      });

    if (isTvPassthrough) {
      const peerTvIds = Array.isArray(condition.same_area_tvs) ? condition.same_area_tvs : [];
      if (peerTvIds.length > 0) {
        return false;
      }
    }

    if (isPausedState || isIdleState) {
      const pauseEvaluation = evaluatePausedOrIdlePlayer({
        entityId,
        stateObject: stateObj,
        isTv,
        isIdleState,
        isTvPassthrough,
        mediaTitle,
        mediaArtist,
        mediaDuration,
      });
      return pauseEvaluation.isActive;
    }
    return true;
  }
  if (condType === "not_tv_passthrough") {
    const entityId = condition.entity;
    const stateObj = entityId ? hass?.states?.[entityId] : null;
    if (!stateObj) {
      return false;
    }
    const attrs = stateObj.attributes || {};
    if (attrs.device_class === "tv") {
      return true;
    }
    const isPassthrough = isTvAudioPassthrough({
      isTv: false,
      source: attrs.source || "",
      mediaTitle: attrs.media_title || "",
      appName: attrs.app_name || "",
      mediaArtist: attrs.media_artist || "",
      mediaDuration: Number(attrs.media_duration || 0),
    });
    if (!isPassthrough) {
      return true;
    }
    const peerTvIds = Array.isArray(condition.same_area_tvs) ? condition.same_area_tvs : [];
    return peerTvIds.length === 0;
  }
  return true;
}

function isCardVisible(hass, visibilityRules) {
  if (!Array.isArray(visibilityRules) || visibilityRules.length === 0) {
    return true;
  }
  return visibilityRules.every((rule) => evaluateVisibilityCondition(hass, rule));
}

function resolveGridSpan(cardConfig) {
  const columns = cardConfig?.grid_options?.columns;
  if (columns === "full" || columns === 12 || columns === undefined) {
    return 12;
  }
  const parsed = Number(columns);
  if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 12) {
    return parsed;
  }
  return 12;
}

class MjPopupCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._isOpen = false;
    this._openToken = 0;
    this._activeDialogEl = null;
    this._closeCleanupTimer = null;
    this._fallbackPortal = null;
    this._fallbackRoot = null;
    this._cardHelpers = null;
    this._contentWrapper = null;
    this._cardsGridEl = null;
    this._emptyStateEl = null;
    this._builtEntries = [];
    this._cardsBuilt = false;
    this._prewarmHandle = null;
    this._prewarmDetachTimer = null;
    this._previousBodyOverflow = "";
    this._ownsHistoryEntry = false;
    this._hasLockedHeightForNestedDialog = false;
    this._releaseModalOverlayLock = null;

    this._boundHashCheck = () => this._syncWithLocationHash({ isInitialSync: false });
    this._boundNestedDialogState = (nestedEvent) => {
      const openCount = Number(nestedEvent?.detail?.openCount ?? getActiveAdaptiveDialogCount());
      this._syncNestedDialogViewportLock(openCount);
    };
    this._boundPopState = (popEvent) => {
      if (this._isOpen && this._config?.hash && window.location.hash !== this._config.hash) {
        if (!window.location.hash && typeof popEvent?.stopImmediatePropagation === "function") {
          popEvent.stopImmediatePropagation();
        }
        this._ownsHistoryEntry = false;
        this._closeInternal({ animate: true });
        return;
      }
      this._syncWithLocationHash({ isInitialSync: false });
    };
    this._boundDirectOpen = (openEvent) => {
      const requestedHash = openEvent?.detail?.hash;
      if (requestedHash && requestedHash === this._config?.hash) {
        this.open(true, { isInitialSync: false });
      }
    };
    this._boundKeyDown = (keyEvent) => {
      if (this._isOpen && !this._activeDialogEl && keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        this.close();
      }
    };

    this._renderHostBase();
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "hash", required: true, selector: { text: {} } },
        { name: "name", selector: { text: {} } },
        { name: "width_desktop", selector: { text: {} } },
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

  static getStubConfig() {
    return {
      hash: "#popup",
      name: "Popup",
      width_desktop: "580px",
      cards: [],
    };
  }

  setConfig(config) {
    const rawHash = String(config?.hash || "").trim();
    const normalizedHash = rawHash ? (rawHash.startsWith("#") ? rawHash : `#${rawHash}`) : "";
    this._config = {
      hash: normalizedHash,
      name: "",
      icon: "",
      width_desktop: "580px",
      prewarm: false,
      sub_buttons: [],
      cards: [],
      ...(config || {}),
    };
    this._config.hash = normalizedHash;
    this._teardownAll();
    if (this.isConnected) {
      this._syncWithLocationHash({ isInitialSync: true });
      this._scheduleIdlePrewarm();
    }
  }

  connectedCallback() {
    window.addEventListener("hashchange", this._boundHashCheck);
    window.addEventListener("popstate", this._boundPopState, true);
    window.addEventListener("location-changed", this._boundHashCheck);
    window.addEventListener("mj-open-popup", this._boundDirectOpen);
    window.addEventListener("keydown", this._boundKeyDown);
    window.addEventListener(NESTED_DIALOG_STATE_EVENT, this._boundNestedDialogState);
    this._syncWithLocationHash({ isInitialSync: true });
    this._scheduleIdlePrewarm();
  }

  disconnectedCallback() {
    window.removeEventListener("hashchange", this._boundHashCheck);
    window.removeEventListener("popstate", this._boundPopState, true);
    window.removeEventListener("location-changed", this._boundHashCheck);
    window.removeEventListener("mj-open-popup", this._boundDirectOpen);
    window.removeEventListener("keydown", this._boundKeyDown);
    window.removeEventListener(NESTED_DIALOG_STATE_EVENT, this._boundNestedDialogState);
    this._cancelIdlePrewarm();
    this._teardownAll();
  }

  _syncNestedDialogViewportLock(openCount) {
    if (!this._activeDialogEl?.style) {
      this._hasLockedHeightForNestedDialog = false;
      return;
    }
    if (this._isOpen && openCount > 0) {
      if (!this._hasLockedHeightForNestedDialog) {
        const lockedViewportPx = Math.round(window.innerHeight || 0);
        if (lockedViewportPx > 0) {
          this._activeDialogEl.style.setProperty(
            "--ha-dynamic-viewport-height",
            `${lockedViewportPx}px`
          );
          this._activeDialogEl.style.setProperty(
            "--ha-bottom-sheet-height",
            `calc(${lockedViewportPx}px - var(--safe-area-inset-top, 0px))`
          );
          this._hasLockedHeightForNestedDialog = true;
        }
      }
      return;
    }
    if (this._hasLockedHeightForNestedDialog) {
      this._activeDialogEl.style.removeProperty("--ha-dynamic-viewport-height");
      this._activeDialogEl.style.removeProperty("--ha-bottom-sheet-height");
      this._hasLockedHeightForNestedDialog = false;
    }
  }

  set hass(hass) {
    const hadHass = Boolean(this._hass);
    this._hass = hass;
    if (this._activeDialogEl && "hass" in this._activeDialogEl) {
      this._activeDialogEl.hass = hass;
    }
    if (this._isOpen) {
      this._propagateHassAndVisibility();
    } else if (!hadHass && this.isConnected && this._config?.prewarm) {
      this._scheduleIdlePrewarm();
    }
  }

  _cancelIdlePrewarm() {
    if (this._prewarmHandle !== null) {
      if (typeof window.cancelIdleCallback === "function") {
        try {
          window.cancelIdleCallback(this._prewarmHandle);
        } catch {
          window.clearTimeout(this._prewarmHandle);
        }
      } else {
        window.clearTimeout(this._prewarmHandle);
      }
      this._prewarmHandle = null;
    }
    if (this._prewarmDetachTimer !== null) {
      window.clearTimeout(this._prewarmDetachTimer);
      this._prewarmDetachTimer = null;
    }
  }

  _scheduleIdlePrewarm() {
    if (
      !this._config?.prewarm ||
      this._cardsBuilt ||
      this._isOpen ||
      !this._hass ||
      !this.isConnected ||
      this._prewarmHandle !== null
    ) {
      return;
    }
    const runPrewarm = async () => {
      this._prewarmHandle = null;
      if (!this.isConnected || this._isOpen || this._cardsBuilt || !this._hass) {
        return;
      }
      this._ensureContentContainer();
      await this._buildChildCards();
      if (!this.isConnected || this._isOpen || !this._contentWrapper) {
        return;
      }
      this._propagateHassAndVisibility();
      const parkEl = this.shadowRoot?.getElementById("prewarm-park");
      if (parkEl && !this._contentWrapper.parentNode) {
        parkEl.appendChild(this._contentWrapper);
        this._prewarmDetachTimer = window.setTimeout(() => {
          this._prewarmDetachTimer = null;
          if (!this._isOpen && this._contentWrapper?.parentNode === parkEl) {
            parkEl.removeChild(this._contentWrapper);
          }
        }, 1200);
      }
    };
    if (typeof window.requestIdleCallback === "function") {
      this._prewarmHandle = window.requestIdleCallback(runPrewarm, { timeout: 2200 });
    } else {
      this._prewarmHandle = window.setTimeout(runPrewarm, 1100);
    }
  }

  getCardSize() {
    return 0;
  }

  getGridOptions() {
    return {
      columns: 12,
      rows: 0,
    };
  }

  _renderHostBase() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          height: 0;
          margin: 0;
          padding: 0;
          overflow: visible;
          ${getMotionTokensCss()}
        }
        ha-adaptive-dialog,
        ha-dialog {
          --ha-dialog-max-width: ${escapeHtml(this._config?.width_desktop || "580px")};
          --ha-bottom-sheet-height: calc(100dvh - var(--safe-area-inset-top, 0px));
          --dialog-content-padding: 8px 20px max(20px, calc(16px + env(safe-area-inset-bottom, 0px)));
          --ha-bottom-sheet-scrim-backdrop-filter: none;
          --ha-dialog-scrim-backdrop-filter: none;
          --ha-bottom-sheet-scrim-color: rgba(0, 0, 0, 0.32);
          --mdc-dialog-scrim-color: rgba(0, 0, 0, 0.32);
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding-right: 12px;
        }
        .dialog-header-actions > .header-icon-btn:last-child {
          margin-right: -6px;
        }
        ${getDialogHeaderActionCss()}
        ${getSegmentedTabsCss(".popup-tabs-track", ".popup-tab-btn")}
        .popup-tabs-track {
          grid-template-columns: repeat(var(--popup-tab-count, 2), minmax(0, 1fr));
          margin-bottom: 2px;
        }
        .popup-tabs-track[hidden],
        .popup-tab-panels[hidden],
        .popup-tab-panel[hidden],
        .cards-grid[hidden],
        .empty-state[hidden] {
          display: none !important;
        }
        .popup-content-root {
          container-type: inline-size;
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding-bottom: max(12px, env(safe-area-inset-bottom, 0px));
        }
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 10px 8px;
          align-items: start;
        }
        .card-slot {
          min-width: 0;
        }
        .card-slot[hidden] {
          display: none !important;
        }
        .nested-grid {
          display: grid;
          grid-template-columns: repeat(var(--popup-cols-sm, 2), minmax(0, 1fr));
          gap: 8px;
          align-items: start;
        }
        @container (min-width: 520px) {
          .nested-grid {
            grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr));
          }
        }
        @container (min-width: 680px) {
          .nested-grid {
            grid-template-columns: repeat(var(--popup-cols-lg, var(--popup-cols-md, var(--popup-cols-sm, 2))), minmax(0, 1fr));
          }
        }
        .nested-stack {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }
        .nested-slot {
          min-width: 0;
        }
        .nested-slot[hidden] {
          display: none !important;
        }
        .empty-state {
          text-align: center;
          padding: 28px 12px;
          font-size: 14px;
          color: var(--secondary-text-color);
        }
        ${getReducedMotionCss()}
      </style>
      <div id="dialog-mount"></div>
      <div id="prewarm-park" hidden></div>
    `;
  }

  _ensureContentContainer() {
    const language = resolveLanguage(this._config, this._hass);
    if (!this._contentWrapper) {
      this._contentWrapper = document.createElement("div");
      this._contentWrapper.className = "popup-content-root";
      installBottomSheetHorizontalGuard(this._contentWrapper);

      this._headerGridEl = document.createElement("div");
      this._headerGridEl.className = "cards-grid";
      this._headerGridEl.hidden = true;

      this._tabsTrackEl = document.createElement("div");
      this._tabsTrackEl.className = "popup-tabs-track";
      this._tabsTrackEl.setAttribute("role", "tablist");
      this._tabsTrackEl.hidden = true;

      this._tabPanelsContainerEl = document.createElement("div");
      this._tabPanelsContainerEl.className = "popup-tab-panels";
      this._tabPanelsContainerEl.hidden = true;

      this._cardsGridEl = document.createElement("div");
      this._cardsGridEl.className = "cards-grid";

      this._emptyStateEl = document.createElement("div");
      this._emptyStateEl.className = "empty-state";
      this._emptyStateEl.hidden = true;

      this._contentWrapper.appendChild(this._headerGridEl);
      this._contentWrapper.appendChild(this._tabsTrackEl);
      this._contentWrapper.appendChild(this._tabPanelsContainerEl);
      this._contentWrapper.appendChild(this._cardsGridEl);
      this._contentWrapper.appendChild(this._emptyStateEl);
    }
    if (this._emptyStateEl) {
      this._emptyStateEl.textContent = translate("empty.all_clear", language);
    }
  }

  _syncWithLocationHash({ isInitialSync = false } = {}) {
    if (!this._config?.hash) {
      return;
    }
    const shouldBeOpen = window.location.hash === this._config.hash;
    if (shouldBeOpen) {
      if (!this._isOpen) {
        this.open(false, { isInitialSync });
      }
    } else if (this._isOpen) {
      this._ownsHistoryEntry = false;
      this._closeInternal({ animate: true });
    }
  }

  async open(forceReopen = false, { isInitialSync = false } = {}) {
    if (this._isOpen && !forceReopen) {
      return;
    }

    // If a previous dialog is still mounted or closing, cleanly detach our cached content and discard it.
    this._cancelIdlePrewarm();
    this._destroyActiveDialogOnly();
    this._isOpen = true;
    const isMatchingHash = Boolean(this._config?.hash && window.location.hash === this._config.hash);
    const hasTaggedHistoryEntry = Boolean(
      isMatchingHash && window.history.state?.__mjPopupHash === this._config.hash
    );
    this._ownsHistoryEntry = hasTaggedHistoryEntry || (isMatchingHash && !isInitialSync);
    const currentToken = ++this._openToken;
    blurDeepActiveElementIfPointer();
    markAttentionSeenForDestination(window.location.pathname, this._config?.hash || "");

    this._ensureContentContainer();
    if (!this._cardsBuilt) {
      await this._buildChildCards();
      if (currentToken !== this._openToken || !this._isOpen) {
        return;
      }
    }
    this._propagateHassAndVisibility();

    const nativeTag = detectNativeDialogTag();
    if (nativeTag) {
      this._mountFreshNativeDialog(nativeTag, currentToken);
      return;
    }

    this._openFallbackDialog();
  }

  _mountFreshNativeDialog(tagName, token) {
    this._renderHostBase();
    const mountEl = this.shadowRoot.getElementById("dialog-mount");
    if (!mountEl) {
      return;
    }

    const language = resolveLanguage(this._config, this._hass);
    const widthPreset = resolveNativeDialogWidth(this._config.width_desktop);
    const dialogEl = document.createElement(tagName);
    configureAdaptiveDialog(dialogEl, { tagName });
    dialogEl.setAttribute("width", widthPreset);
    dialogEl.setAttribute("header-title", this._config.name || "");
    dialogEl.headerTitle = this._config.name || "";
    if (this._config.subtitle) {
      dialogEl.setAttribute("header-subtitle", this._config.subtitle);
      dialogEl.headerSubtitle = this._config.subtitle;
      dialogEl.setAttribute("header-subtitle-position", "above");
      dialogEl.headerSubtitlePosition = "above";
    }
    dialogEl.width = widthPreset;
    if (this._hass) {
      dialogEl.hass = this._hass;
    }

    // Add clean borderless native header action items matching HA's More Info dialog.
    const subButtons = Array.isArray(this._config.sub_buttons) ? this._config.sub_buttons : [];
    this._subButtonEntries = [];
    if (subButtons.length > 0) {
      const actionsSlot = document.createElement("div");
      actionsSlot.setAttribute("slot", "headerActionItems");
      actionsSlot.className = "dialog-header-actions";

      for (const subButton of subButtons) {
        const showName = subButton.show_name !== false && Boolean(subButton.name);
        const showIcon = subButton.show_icon !== false && Boolean(subButton.icon);
        const btnEl = document.createElement("button");
        btnEl.type = "button";
        btnEl.className = showName ? "header-text-btn" : "header-icon-btn";
        btnEl.setAttribute("aria-label", subButton.name || "");
        btnEl.title = subButton.name || "";
        btnEl.innerHTML = `<ha-ripple></ha-ripple>${showIcon ? `<ha-icon icon="${escapeHtml(subButton.icon)}"></ha-icon>` : ""}${
          showName ? `<span>${escapeHtml(subButton.name)}</span>` : ""
        }`;
        if (subButton.visibility) {
          btnEl.hidden = !isCardVisible(this._hass, subButton.visibility);
          this._subButtonEntries.push({ element: btnEl, visibility: subButton.visibility });
        }
        btnEl.addEventListener("click", () => {
          if (subButton.tap_action) {
            this._runSubButtonAction(subButton.tap_action, subButton.name || "", language);
          }
        });
        actionsSlot.appendChild(btnEl);
      }
      dialogEl.appendChild(actionsSlot);
    }

    // Attach our persistent cached cards container into the fresh dialog's default slot.
    dialogEl.appendChild(this._contentWrapper);

    const onNativeClosed = () => {
      // Ignore stale close events from a superseded dialog instance.
      if (token !== this._openToken) {
        return;
      }
      this._isOpen = false;
      this._destroyActiveDialogOnly();
      this._clearMatchingHash();
      window.requestAnimationFrame(() => {
        blurDeepActiveElementIfPointer();
      });
    };
    bindNativeDialogClose(dialogEl, onNativeClosed, { tagName });

    mountEl.appendChild(dialogEl);
    this._activeDialogEl = dialogEl;
    if (!this._releaseModalOverlayLock) {
      this._releaseModalOverlayLock = acquireModalOverlayLock(`popup:${this._config?.hash || "dialog"}`);
    }

    // Trigger Lit open transition on the next frame so animations always play cleanly.
    window.requestAnimationFrame(() => {
      if (token === this._openToken && this._activeDialogEl === dialogEl && this._isOpen) {
        dialogEl.open = true;
        this._syncPopupTabsIndicator(false);
        window.requestAnimationFrame(() => {
          if (token === this._openToken && this._isOpen) {
            this._syncPopupTabsIndicator(false);
          }
        });
      }
    });
  }

  _openFallbackDialog() {
    this._previousBodyOverflow = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";
    const language = resolveLanguage(this._config, this._hass);
    const widthMap = { small: "440px", medium: "580px", large: "760px", full: "96vw" };
    const rawWidth = String(this._config.width_desktop || "580px").trim().toLowerCase();
    const widthDesktop = widthMap[rawWidth] || rawWidth;

    this._fallbackPortal = document.createElement("div");
    this._fallbackPortal.style.cssText = "position:fixed;inset:0;z-index:7;";
    this._fallbackRoot = this._fallbackPortal.attachShadow({ mode: "open" });

    for (const eventName of ["hass-more-info", "hass-notification", "hass-action", "show-dialog"]) {
      this._fallbackPortal.addEventListener(eventName, (originEvent) => {
        originEvent.stopPropagation();
        const target = this.isConnected ? this : document.querySelector("home-assistant");
        target?.dispatchEvent(
          new CustomEvent(eventName, { detail: originEvent.detail, bubbles: true, composed: true })
        );
      });
    }

    this._fallbackRoot.innerHTML = `
      <style>
        :host { all: initial; ${getMotionTokensCss()} }
        .backdrop { position: fixed; inset: 0; display: flex; align-items: flex-end; justify-content: center; background: rgba(0, 0, 0, 0.5); }
        .sheet { width: 100%; height: 92dvh; max-height: 92dvh; display: flex; flex-direction: column; background: var(--primary-background-color, var(--card-background-color)); color: var(--primary-text-color); border-radius: 22px 22px 0 0; overflow: hidden; padding-bottom: max(20px, env(safe-area-inset-bottom, 0px)); }
        .header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); }
        .header-title { font-size: 18px; font-weight: 500; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .header-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .header-text-btn, .header-icon-btn, .close-btn { position: relative; overflow: hidden; appearance: none; border: none; border-radius: 999px; background: transparent; color: var(--primary-text-color); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-family: inherit; font-size: 13px; font-weight: 500; min-height: 36px; padding: 0 10px; }
        .close-btn, .header-icon-btn { width: 36px; padding: 0; }
        .body { overflow-y: auto; padding: 12px 16px; }
        .popup-content-root { display: block; width: 100%; box-sizing: border-box; }
        ${getSegmentedTabsCss(".popup-tabs-track", ".popup-tab-btn")}
        .popup-tabs-track { grid-template-columns: repeat(var(--popup-tab-count, 2), minmax(0, 1fr)); margin-bottom: 10px; }
        .popup-tabs-track[hidden], .popup-tab-panels[hidden], .popup-tab-panel[hidden], .cards-grid[hidden], .empty-state[hidden] { display: none !important; }
        .cards-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 10px; align-items: start; }
        .card-slot, .nested-slot { min-width: 0; }
        .card-slot[hidden], .nested-slot[hidden] { display: none !important; }
        .nested-grid { display: grid; grid-template-columns: repeat(var(--popup-cols-sm, 2), minmax(0, 1fr)); gap: 8px; align-items: start; }
        .nested-stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
        .empty-state { text-align: center; padding: 28px 12px; font-size: 14px; color: var(--secondary-text-color); }
        @media (min-width: 640px) {
          .backdrop { align-items: center; padding: 24px; }
          .sheet { width: min(${escapeHtml(widthDesktop)}, calc(100vw - 48px)); height: auto; max-height: 85vh; border-radius: 20px; }
          .nested-grid { grid-template-columns: repeat(var(--popup-cols-md, var(--popup-cols-sm, 2)), minmax(0, 1fr)); }
        }
      </style>
      <div class="backdrop">
        <div class="sheet">
          <div class="header">
            <span class="header-title">${escapeHtml(this._config.name || "")}</span>
            <div class="header-right" id="fallback-actions">
              <button type="button" class="close-btn" id="close-btn" aria-label="${escapeHtml(translate("action.close", language))}">
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          </div>
          <div class="body" id="fallback-body"></div>
        </div>
      </div>
    `;

    const actionsContainer = this._fallbackRoot.getElementById("fallback-actions");
    const closeButton = this._fallbackRoot.getElementById("close-btn");
    const subButtons = Array.isArray(this._config.sub_buttons) ? this._config.sub_buttons : [];
    for (const subButton of subButtons) {
      const showName = subButton.show_name !== false && Boolean(subButton.name);
      const showIcon = subButton.show_icon !== false && Boolean(subButton.icon);
      const btnEl = document.createElement("button");
      btnEl.type = "button";
      btnEl.className = showName ? "header-text-btn" : "header-icon-btn";
      btnEl.setAttribute("aria-label", subButton.name || "");
      btnEl.innerHTML = `<ha-ripple></ha-ripple>${showIcon ? `<ha-icon icon="${escapeHtml(subButton.icon)}"></ha-icon>` : ""}${
        showName ? `<span>${escapeHtml(subButton.name)}</span>` : ""
      }`;
      btnEl.addEventListener("click", () => {
        if (subButton.tap_action) {
          this._runSubButtonAction(subButton.tap_action, subButton.name || "", language);
        }
      });
      actionsContainer?.insertBefore(btnEl, closeButton);
    }

    this._fallbackRoot.getElementById("fallback-body")?.appendChild(this._contentWrapper);
    const backdropEl = this._fallbackRoot.querySelector(".backdrop");
    backdropEl?.addEventListener("click", (clickEvent) => {
      if (clickEvent.target === backdropEl) {
        this.close();
      }
    });
    this._fallbackRoot.getElementById("close-btn")?.addEventListener("click", () => this.close());
    document.body.appendChild(this._fallbackPortal);
    if (!this._releaseModalOverlayLock) {
      this._releaseModalOverlayLock = acquireModalOverlayLock(`popup:${this._config?.hash || "fallback"}`);
    }
    window.requestAnimationFrame(() => {
      if (this._isOpen) {
        this._syncPopupTabsIndicator(false);
      }
    });
  }

  close() {
    this._clearMatchingHash();
    this._closeInternal({ animate: true });
  }

  _clearMatchingHash() {
    if (!this._config?.hash || window.location.hash !== this._config.hash) {
      this._ownsHistoryEntry = false;
      return;
    }
    const shouldPopHistory = this._ownsHistoryEntry;
    this._ownsHistoryEntry = false;
    if (shouldPopHistory) {
      const subDepth = Math.max(0, Number(window.history.state?.__mjPopupSubDepth) || 0);
      consumeHistoryEntryWithBack({
        suppressHashchange: true,
        delta: -(1 + subDepth),
      });
      return;
    }
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", cleanUrl);
  }

  _closeInternal({ animate = false } = {}) {
    if (!this._isOpen && !this._activeDialogEl && !this._fallbackPortal) {
      return;
    }
    this._isOpen = false;
    if (animate && this._activeDialogEl) {
      const closingToken = this._openToken;
      if (this._closeCleanupTimer !== null) {
        window.clearTimeout(this._closeCleanupTimer);
      }
      this._closeCleanupTimer = window.setTimeout(() => {
        this._closeCleanupTimer = null;
        if (closingToken === this._openToken && !this._isOpen) {
          this._openToken += 1;
          this._destroyActiveDialogOnly();
        }
      }, 380);
      this._activeDialogEl.open = false;
      return;
    }
    this._openToken += 1;
    if (this._activeDialogEl) {
      this._activeDialogEl.open = false;
    }
    this._destroyActiveDialogOnly();
  }

  _destroyActiveDialogOnly() {
    if (this._closeCleanupTimer !== null) {
      window.clearTimeout(this._closeCleanupTimer);
      this._closeCleanupTimer = null;
    }
    // Rescue cached cards container before discarding the dialog element.
    if (this._contentWrapper && this._contentWrapper.parentNode) {
      this._contentWrapper.parentNode.removeChild(this._contentWrapper);
    }
    if (this._activeDialogEl) {
      this._activeDialogEl.open = false;
      if (this._activeDialogEl.parentNode) {
        this._activeDialogEl.parentNode.removeChild(this._activeDialogEl);
      }
      this._activeDialogEl = null;
    }
    this._hasLockedHeightForNestedDialog = false;
    if (this._releaseModalOverlayLock) {
      const release = this._releaseModalOverlayLock;
      this._releaseModalOverlayLock = null;
      release();
    }
    this._subButtonEntries = [];
    if (this._fallbackPortal) {
      document.body.style.overflow = this._previousBodyOverflow;
      if (this._fallbackPortal.parentNode) {
        this._fallbackPortal.parentNode.removeChild(this._fallbackPortal);
      }
      this._fallbackPortal = null;
      this._fallbackRoot = null;
    }
  }

  _teardownAll() {
    this._isOpen = false;
    this._ownsHistoryEntry = false;
    this._openToken += 1;
    this._destroyActiveDialogOnly();
    this._contentWrapper = null;
    this._cardsGridEl = null;
    this._emptyStateEl = null;
    this._cardsBuilt = false;
    this._builtEntries = [];
  }

  _runSubButtonAction(tapAction, label, language) {
    const actionType = tapAction.action;
    if (actionType === "navigate" && tapAction.navigation_path) {
      if (this._isNavigatingOut) {
        return;
      }
      this._isNavigatingOut = true;
      triggerHaptic("selection");
      const shouldReplaceHash = Boolean(
        this._config?.hash && window.location.hash === this._config.hash
      );
      this._ownsHistoryEntry = false;
      window.__mjHomeFromPopupNavigationUntil = Date.now() + 380;

      const finishNavigate = () => {
        this._isNavigatingOut = false;
        this._closeInternal({ animate: false });
        navigateToDashboardPath(tapAction.navigation_path, { replace: shouldReplaceHash });
      };

      const reducedMotion = prefersReducedMotion();
      const dialogSurface = this._activeDialogEl || this._fallbackPortal;
      if (!reducedMotion && dialogSurface && typeof dialogSurface.animate === "function") {
        try {
          const anim = dialogSurface.animate(
            [
              { opacity: 1 },
              { opacity: 0 },
            ],
            {
              duration: 90,
              easing: "ease-out",
              fill: "forwards",
            }
          );
          let settled = false;
          const onDone = () => {
            if (settled) return;
            settled = true;
            finishNavigate();
          };
          anim.onfinish = onDone;
          anim.oncancel = onDone;
          window.setTimeout(onDone, 110);
          return;
        } catch {
          // Fall through to immediate navigation.
        }
      }
      finishNavigate();
      return;
    }

    if (actionType === "perform-action" && tapAction.perform_action && this._hass) {
      if (tapAction.confirmation) {
        triggerHaptic("medium");
        dispatchNativeHassAction(this, tapAction);
        return;
      }
      const [domain, service] = String(tapAction.perform_action).split(".");
      if (domain && service) {
        let resolvedTarget = tapAction.target ? { ...tapAction.target } : undefined;
        if (
          Array.isArray(tapAction.only_active_states) &&
          tapAction.only_active_states.length > 0 &&
          resolvedTarget?.entity_id
        ) {
          const allowedStates = new Set(tapAction.only_active_states);
          const candidateIds = Array.isArray(resolvedTarget.entity_id)
            ? resolvedTarget.entity_id
            : [resolvedTarget.entity_id];
          const activeIds = candidateIds.filter((entityId) =>
            allowedStates.has(this._hass?.states?.[entityId]?.state)
          );
          if (activeIds.length === 0) {
            return;
          }
          resolvedTarget.entity_id = activeIds;
        }
        triggerHaptic("medium");
        void safeCallService(this._hass, 
          domain,
          service,
          tapAction.data || {},
          resolvedTarget
        );
        if (label) {
          this.dispatchEvent(
            new CustomEvent("hass-notification", {
              detail: {
                message: translate("toast.action_sent", language, { name: label }),
                duration: 2800,
              },
              bubbles: true,
              composed: true,
            })
          );
        }
      }
    }
  }

  _createCardEntry(cardConfig, isNested = false) {
    if (!cardConfig || typeof cardConfig !== "object") {
      return null;
    }

    const slotEl = document.createElement("div");
    slotEl.className = isNested ? "nested-slot" : "card-slot";
    if (!isNested) {
      slotEl.style.gridColumn = `span ${resolveGridSpan(cardConfig)}`;
    }

    if (cardConfig.type === "grid" && Array.isArray(cardConfig.cards)) {
      const baseColumns = Math.max(1, Number(cardConfig.columns ?? 2));
      const mediumColumns = Math.max(1, Number(cardConfig.columns_md ?? baseColumns));
      const wideColumns = Math.max(1, Number(cardConfig.columns_lg ?? mediumColumns));
      const nestedGridEl = document.createElement("div");
      nestedGridEl.className = "nested-grid";
      nestedGridEl.style.setProperty("--popup-cols-sm", String(baseColumns));
      nestedGridEl.style.setProperty("--popup-cols-md", String(mediumColumns));
      nestedGridEl.style.setProperty("--popup-cols-lg", String(wideColumns));

      const nestedEntries = [];
      for (const childConfig of cardConfig.cards) {
        const childEntry = this._createCardEntry(childConfig, true);
        if (childEntry) {
          nestedGridEl.appendChild(childEntry.slot);
          nestedEntries.push(childEntry);
        }
      }

      slotEl.appendChild(nestedGridEl);
      return {
        isContainer: true,
        slot: slotEl,
        visibility: cardConfig.visibility || null,
        children: nestedEntries,
      };
    }

    if (cardConfig.type === "vertical-stack" && Array.isArray(cardConfig.cards)) {
      const stackEl = document.createElement("div");
      stackEl.className = "nested-stack";
      const stackEntries = [];
      for (const childConfig of cardConfig.cards) {
        const childEntry = this._createCardEntry(childConfig, true);
        if (childEntry) {
          stackEl.appendChild(childEntry.slot);
          stackEntries.push(childEntry);
        }
      }

      slotEl.appendChild(stackEl);
      return {
        isContainer: true,
        slot: slotEl,
        visibility: cardConfig.visibility || null,
        children: stackEntries,
      };
    }

    try {
      const cardEl = this._cardHelpers.createCardElement(cardConfig);
      if (this._hass) {
        cardEl.hass = this._hass;
      }
      slotEl.appendChild(cardEl);
      return {
        isContainer: false,
        element: cardEl,
        slot: slotEl,
        visibility: cardConfig.visibility || null,
      };
    } catch {
      return null;
    }
  }

  _syncPopupTabsIndicator(animate = false) {
    if (!this._tabsTrackEl || this._tabsTrackEl.hidden || !Array.isArray(this._tabRecords)) {
      return;
    }
    const activeRecord =
      this._tabRecords.find((record) => record.id === this._activeTabId) || this._tabRecords[0];
    if (activeRecord?.button) {
      syncSegmentedTabIndicator(this._tabsTrackEl, activeRecord.button, { animate });
    }
  }

  _selectPopupTab(tabId, { animate = true } = {}) {
    if (!Array.isArray(this._tabRecords) || this._tabRecords.length === 0) {
      return;
    }
    this._activeTabId = tabId;
    for (const record of this._tabRecords) {
      const isSelected = record.id === tabId;
      record.button.classList.toggle("active", isSelected);
      record.button.setAttribute("aria-selected", isSelected ? "true" : "false");
      record.panel.hidden = !isSelected;
    }
    this._syncPopupTabsIndicator(animate);
  }

  async _buildChildCards() {
    if (!this._cardsGridEl) {
      return;
    }
    if (!this._cardHelpers) {
      this._cardHelpers = await loadCardHelpersSafe();
    }
    if (!this._cardHelpers || typeof this._cardHelpers.createCardElement !== "function") {
      return;
    }

    this._cardsGridEl.innerHTML = "";
    if (this._headerGridEl) this._headerGridEl.innerHTML = "";
    if (this._tabsTrackEl) this._tabsTrackEl.innerHTML = "";
    if (this._tabPanelsContainerEl) this._tabPanelsContainerEl.innerHTML = "";
    this._builtEntries = [];
    this._tabRecords = [];

    const headerConfigs = Array.isArray(this._config.header_cards) ? this._config.header_cards : [];
    if (this._headerGridEl) {
      for (const cardConfig of headerConfigs) {
        const entry = this._createCardEntry(cardConfig, false);
        if (entry) {
          this._headerGridEl.appendChild(entry.slot);
          this._builtEntries.push(entry);
        }
      }
      this._headerGridEl.hidden = headerConfigs.length === 0;
    }

    const tabConfigs = Array.isArray(this._config.tabs)
      ? this._config.tabs.filter((tab) => tab && Array.isArray(tab.cards) && tab.cards.length > 0)
      : [];

    if (tabConfigs.length > 1 && this._tabsTrackEl && this._tabPanelsContainerEl) {
      this._cardsGridEl.hidden = true;
      this._tabsTrackEl.hidden = false;
      this._tabPanelsContainerEl.hidden = false;
      this._tabsTrackEl.style.setProperty("--popup-tab-count", String(tabConfigs.length));

      const defaultTabId = tabConfigs.some((tab) => tab.id === this._activeTabId)
        ? this._activeTabId
        : tabConfigs[0].id;
      this._activeTabId = defaultTabId;

      for (const tab of tabConfigs) {
        const tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.className = "popup-tab-btn";
        tabBtn.setAttribute("role", "tab");
        tabBtn.setAttribute("data-tab-id", String(tab.id));
        tabBtn.innerHTML = `<ha-ripple></ha-ripple>${tab.icon ? `<ha-icon icon="${escapeHtml(tab.icon)}"></ha-icon>` : ""}<span>${escapeHtml(tab.label || tab.id)}</span>`;
        tabBtn.addEventListener("click", () => {
          if (this._activeTabId === tab.id) return;
          triggerHaptic("selection");
          this._selectPopupTab(tab.id, { animate: true });
        });
        this._tabsTrackEl.appendChild(tabBtn);

        const panelEl = document.createElement("div");
        panelEl.className = "popup-tab-panel cards-grid";
        panelEl.setAttribute("role", "tabpanel");
        panelEl.setAttribute("data-tab-panel", String(tab.id));
        for (const cardConfig of tab.cards) {
          const entry = this._createCardEntry(cardConfig, false);
          if (entry) {
            panelEl.appendChild(entry.slot);
            this._builtEntries.push(entry);
          }
        }
        this._tabPanelsContainerEl.appendChild(panelEl);
        this._tabRecords.push({ id: tab.id, button: tabBtn, panel: panelEl });
      }
      this._selectPopupTab(defaultTabId, { animate: false });
    } else {
      if (this._tabsTrackEl) this._tabsTrackEl.hidden = true;
      if (this._tabPanelsContainerEl) this._tabPanelsContainerEl.hidden = true;
      this._cardsGridEl.hidden = false;

      const cardConfigs =
        tabConfigs.length === 1
          ? tabConfigs[0].cards
          : Array.isArray(this._config.cards)
            ? this._config.cards
            : [];
      for (const cardConfig of cardConfigs) {
        const entry = this._createCardEntry(cardConfig, false);
        if (entry) {
          this._cardsGridEl.appendChild(entry.slot);
          this._builtEntries.push(entry);
        }
      }
    }

    this._cardsBuilt = true;
  }

  _syncEntryVisibility(entry, parentVisible) {
    const entryVisible = parentVisible && isCardVisible(this._hass, entry.visibility);
    if (entry.isContainer) {
      let visibleChildren = 0;
      for (const child of entry.children) {
        if (this._syncEntryVisibility(child, entryVisible)) {
          visibleChildren += 1;
        }
      }
      const containerVisible = entryVisible && visibleChildren > 0;
      entry.slot.hidden = !containerVisible;
      return containerVisible;
    }

    entry.slot.hidden = !entryVisible;
    if (entryVisible) {
      entry.element.hass = this._hass;
    }
    return entryVisible;
  }

  _propagateHassAndVisibility() {
    if (!this._hass) {
      return;
    }

    let visibleCount = 0;
    for (const entry of this._builtEntries) {
      if (this._syncEntryVisibility(entry, true)) {
        visibleCount += 1;
      }
    }

    if (this._emptyStateEl) {
      this._emptyStateEl.hidden = visibleCount > 0;
    }

    if (Array.isArray(this._subButtonEntries)) {
      for (const subEntry of this._subButtonEntries) {
        subEntry.element.hidden = !isCardVisible(this._hass, subEntry.visibility);
      }
    }
  }
}

if (!customElements.get("mj-popup-card")) {
  customElements.define("mj-popup-card", MjPopupCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-popup-card")) {
  window.customCards.push({
    type: "mj-popup-card",
    name: "MJ Popup card",
    description: "Hash-triggered popup using Home Assistant's native adaptive dialog and bottom sheet.",
    preview: false,
  });
}
