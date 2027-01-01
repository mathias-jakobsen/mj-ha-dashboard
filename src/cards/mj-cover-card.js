/**
 * MJ Cover Card (v12)
 * Native Home Assistant tile-matched cover/blind card with first-class support for stateless covers
 * (assumed_state: true, such as Somfy RTS) and optional favorite-position buttons (My position).
 *
 * - For assumed_state covers: suppresses misleading "Open/Closed" state labels and offers a crisp
 *   native button bar [Open] [My] [Stop] [Close] in a single unified card.
 * - For stateful covers: displays true state / current_position % alongside native controls.
 */

import {
  getCardEnterCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  escapeHtml,
  resolveCardLanguage as resolveLanguage,
  safeCallService,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Cover card",
    "card.description": "Native tile-style cover card with stateless (RTS) and My position support.",
    "action.open": "Open",
    "action.my": "My",
    "action.stop": "Stop",
    "action.close": "Close",
    "state.open": "Open",
    "state.closed": "Closed",
    "state.opening": "Opening",
    "state.closing": "Closing",
    "state.unavailable": "Unavailable",
    "state.unknown": "Unknown",
    "editor.entity": "Cover entity",
    "editor.name": "Name (optional)",
    "editor.my_position_entity": "Favorite position button (optional)",
  },
  da: {
    "card.name": "MJ Gardinkort",
    "card.description": "Gardinkort i native tile-stil med understøttelse for RTS og favoritposition.",
    "action.open": "Op",
    "action.my": "My",
    "action.stop": "Stop",
    "action.close": "Ned",
    "state.open": "Åben",
    "state.closed": "Lukket",
    "state.opening": "Åbner",
    "state.closing": "Lukker",
    "state.unavailable": "Utilgængelig",
    "state.unknown": "Ukendt",
    "editor.entity": "Gardin-entitet",
    "editor.name": "Navn (valgfrit)",
    "editor.my_position_entity": "Favoritposition-knap (valgfrit)",
  },
};

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

class MjCoverCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._hassThrottleTimer = null;
    this._pulseTimerId = null;
    this._lastRenderSignature = "";
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._hass && this._config?.entity) {
      const snap = this._collectSnapshot();
      const nextSignature = this._computeSignature(snap);
      if (nextSignature !== this._lastRenderSignature) {
        this._lastRenderSignature = nextSignature;
        this._render(snap);
      }
    }
  }

  disconnectedCallback() {
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._pulseTimerId !== null) {
      window.clearTimeout(this._pulseTimerId);
      this._pulseTimerId = null;
    }
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "cover" } } },
        { name: "name", selector: { text: {} } },
        { name: "my_position_entity", selector: { entity: { domain: "button" } } },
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

  static getStubConfig(hass, entities = []) {
    const sampleCover = entities.find((entityId) => entityId.startsWith("cover.")) || "";
    return {
      entity: sampleCover,
      name: "",
      my_position_entity: "",
    };
  }

  setConfig(config) {
    if (!config || !config.entity) {
      throw new Error("entity is required for mj-cover-card");
    }
    this._config = {
      name: "",
      subtitle_prefix: "",
      my_position_entity: "",
      ...config,
    };
    this._lastRenderSignature = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config?.entity || !this.isConnected) {
      return;
    }
    if (!this._lastRenderSignature) {
      const snap = this._collectSnapshot();
      this._lastRenderSignature = this._computeSignature(snap);
      this._render(snap);
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (!this.isConnected || !this._hass || !this._config?.entity) {
        return;
      }
      const snap = this._collectSnapshot();
      const nextSignature = this._computeSignature(snap);
      if (nextSignature !== this._lastRenderSignature) {
        this._lastRenderSignature = nextSignature;
        this._render(snap);
      }
    }, 120);
  }

  getCardSize() {
    return 2;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 6,
    };
  }

  _collectSnapshot() {
    const hass = this._hass;
    const cfg = this._config;
    const language = resolveLanguage(cfg, hass);
    const stateObj = hass?.states?.[cfg.entity] || null;
    const attrs = stateObj?.attributes || {};
    const isAssumedState = attrs.assumed_state === true;
    const supportedFeatures = Number(attrs.supported_features || 0);
    const supportsStop = Boolean(supportedFeatures & 8);
    const hasMyButton = Boolean(
      cfg.my_position_entity &&
        hass?.states?.[cfg.my_position_entity] &&
        hass?.entities?.[cfg.my_position_entity]?.hidden_by == null &&
        hass?.entities?.[cfg.my_position_entity]?.disabled_by == null
    );

    const displayName = cfg.name || attrs.friendly_name || cfg.entity;
    const icon =
      attrs.icon ||
      (!isAssumedState && stateObj?.state === "open" ? "mdi:blinds-open" : "mdi:blinds");

    const subtitlePrefix = String(cfg.subtitle_prefix || "").trim();
    let stateSubtitle = "";
    if (!isAssumedState && stateObj) {
      const stateKey = `state.${stateObj.state}`;
      const stateLabel = translate(stateKey, language);
      const position = attrs.current_position;
      if (position !== undefined && position !== null && !Number.isNaN(Number(position))) {
        stateSubtitle = `${stateLabel} · ${Math.round(Number(position))}%`;
      } else {
        stateSubtitle = stateLabel;
      }
    }
    const subtitle = [subtitlePrefix, stateSubtitle].filter(Boolean).join(" · ");

    const isVisuallyOpen = !isAssumedState && stateObj?.state === "open";

    return {
      language,
      displayName,
      icon,
      subtitle,
      isAssumedState,
      isVisuallyOpen,
      supportsStop,
      hasMyButton,
    };
  }

  _computeSignature(precomputedSnap = null) {
    const snap = precomputedSnap || this._collectSnapshot();
    return `${snap.language}|${snap.displayName}|${snap.icon}|${snap.subtitle}|${snap.isAssumedState}|${snap.isVisuallyOpen}|${snap.supportsStop}|${snap.hasMyButton}`;
  }

  _render(precomputedSnap = null) {
    if (!this.shadowRoot) {
      return;
    }

    const snap = precomputedSnap || this._collectSnapshot();
    const controls = [
      {
        action: "open",
        icon: "mdi:arrow-up",
        label: translate("action.open", snap.language),
      },
    ];
    if (snap.hasMyButton) {
      controls.push({
        action: "my",
        icon: "mdi:star-outline",
        label: translate("action.my", snap.language),
      });
    }
    if (snap.supportsStop) {
      controls.push({
        action: "stop",
        icon: "mdi:stop",
        label: translate("action.stop", snap.language),
      });
    }
    controls.push({
      action: "close",
      icon: "mdi:arrow-down",
      label: translate("action.close", snap.language),
    });

    const iconBg = snap.isVisuallyOpen
      ? "rgba(var(--rgb-info-color, 3, 169, 244), 0.18)"
      : "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)";
    const iconColor = snap.isVisuallyOpen
      ? "var(--info-color, #03a9f4)"
      : "var(--primary-text-color)";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ha-card {
          position: relative;
          overflow: hidden;
          padding: 12px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 12px;
          cursor: pointer;
          --mj-ripple-color: ${iconColor};
        }
        ${getNativeRippleSurfaceCss("ha-card", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        ha-card:has(button:hover) > ha-ripple {
          opacity: 0;
        }
        .top-row {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          border-radius: 10px;
          min-width: 0;
          flex: 1;
          -webkit-tap-highlight-color: transparent;
        }
        .top-row:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .icon-badge ha-icon {
          --mdc-icon-size: 20px;
        }
        .text-col {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .cover-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cover-state {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .controls-bar {
          display: grid;
          grid-template-columns: repeat(var(--cover-control-count, 4), minmax(0, 1fr));
          gap: 6px;
        }
        .ctrl-btn {
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: var(--control-button-border-radius, var(--ha-border-radius-md, 10px));
          height: var(--feature-height, 42px);
          padding: 0 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          white-space: nowrap;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".ctrl-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .ctrl-btn ha-icon {
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .ctrl-btn:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .ctrl-btn.is-sent {
          --mj-pulse-rgb: var(--rgb-info-color, 3, 169, 244);
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          color: var(--info-color, var(--primary-color, #03a9f4));
          animation: mjCommandPulse 450ms var(--mj-ease-standard, ease-out);
        }
        @container (max-width: 309px) {
          .ctrl-label {
            display: none;
          }
          .ctrl-btn {
            padding: 0;
          }
        }
        ${getReducedMotionCss()}
      </style>
      <ha-card id="cover-card-surface">
        <ha-ripple></ha-ripple>
        <div class="top-row" id="cover-header" role="button" tabindex="0" aria-label="${escapeHtml(snap.displayName)}">
          <span class="icon-badge" style="background: ${iconBg}; color: ${iconColor};">
            <ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon>
          </span>
          <div class="text-col">
            <span class="cover-name">${escapeHtml(snap.displayName)}</span>
            ${snap.subtitle ? `<span class="cover-state">${escapeHtml(snap.subtitle)}</span>` : ""}
          </div>
        </div>
        <div class="controls-bar" style="--cover-control-count: ${controls.length};">
          ${controls
            .map(
              (control) => `
                <button type="button" class="ctrl-btn" data-cover-action="${control.action}" aria-label="${escapeHtml(control.label)}" title="${escapeHtml(control.label)}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${control.icon}"></ha-icon>
                  <span class="ctrl-label">${escapeHtml(control.label)}</span>
                </button>
              `
            )
            .join("")}
        </div>
      </ha-card>
    `;

    const openDetails = () => {
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          detail: { entityId: this._config.entity },
          bubbles: true,
          composed: true,
        })
      );
    };
    const cardSurface = this.shadowRoot.getElementById("cover-card-surface");
    cardSurface?.addEventListener("click", (clickEvent) => {
      if (clickEvent.target?.closest?.("button")) {
        return;
      }
      openDetails();
    });
    const headerEl = this.shadowRoot.getElementById("cover-header");
    if (headerEl) {
      headerEl.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          openDetails();
        }
      });
    }

    this.shadowRoot.querySelectorAll(".ctrl-btn").forEach((btnElement) => {
      btnElement.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        if (!this._hass) {
          return;
        }
        const actionType = btnElement.getAttribute("data-cover-action");
        triggerHaptic("light");
        btnElement.classList.remove("is-sent");
        void btnElement.offsetWidth;
        btnElement.classList.add("is-sent");
        if (this._pulseTimerId !== null) {
          window.clearTimeout(this._pulseTimerId);
        }
        this._pulseTimerId = window.setTimeout(() => {
          this._pulseTimerId = null;
          btnElement.classList?.remove("is-sent");
        }, 480);
        if (actionType === "open") {
          void safeCallService(this._hass, "cover", "open_cover", { entity_id: this._config.entity });
        } else if (actionType === "close") {
          void safeCallService(this._hass, "cover", "close_cover", { entity_id: this._config.entity });
        } else if (actionType === "stop") {
          void safeCallService(this._hass, "cover", "stop_cover", { entity_id: this._config.entity });
        } else if (actionType === "my" && this._config.my_position_entity) {
          void safeCallService(this._hass, "button", "press", {
            entity_id: this._config.my_position_entity,
          });
        }
      });
    });
  }
}

if (!customElements.get("mj-cover-card")) {
  customElements.define("mj-cover-card", MjCoverCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-cover-card")) {
  window.customCards.push({
    type: "mj-cover-card",
    name: "MJ Cover card",
    description:
      "Native tile-style cover card with stateless (RTS) and optional My position button support.",
    preview: true,
  });
}
