/**
 * Shared native <ha-adaptive-dialog> settings popup for live adjustment of
 * EntityCategory.CONFIG entities (Dynamic Areas scopes and Dynamic Lighting profiles).
 */

import {
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  renderNativeSliderHtml,
} from "./card_styles.js";
import {
  bindAxisLockedSlider,
  bindNativeDialogClose,
  configureAdaptiveDialog,
  detectNativeDialogTag,
  escapeHtml,
  navigateToDashboardPath,
  triggerHaptic,
} from "./ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "label.inherited": "Inherited",
    "label.custom": "Custom",
    "action.reset_inherited": "Reset to inherited defaults",
    "action.open_ha_integration": "Open in Home Assistant",
    "section.dynamic_areas": "Dynamic Areas settings",
    "section.dynamic_lighting": "Dynamic Lighting settings",
    "empty.no_config": "No configurable entities available.",
  },
  da: {
    "label.inherited": "Arvet",
    "label.custom": "Tilpasset",
    "action.reset_inherited": "Nulstil til arvede standarder",
    "action.open_ha_integration": "Åbn i Home Assistant",
    "section.dynamic_areas": "Indstillinger for Dynamic Areas",
    "section.dynamic_lighting": "Indstillinger for Dynamic Lighting",
    "empty.no_config": "Ingen konfigurerbare entiteter fundet.",
  },
};

function tr(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

export function renderConfigEntityRowHtml(hass, entityItem, language = "en") {
  const entityId = typeof entityItem === "string" ? entityItem : entityItem?.entityId;
  if (!entityId || !hass?.states?.[entityId]) {
    return "";
  }
  const st = hass.states[entityId];
  const domain = entityId.split(".")[0];
  const label = st.attributes?.friendly_name || entityId;
  const isInherited = st.attributes?.is_inherited;
  const inheritPill =
    typeof isInherited === "boolean"
      ? `<span class="cfg-pill ${isInherited ? "inherited" : "custom"}">${escapeHtml(
          tr(isInherited ? "label.inherited" : "label.custom", language)
        )}</span>`
      : "";

  if (domain === "number") {
    const val = Number(st.state);
    const min = Number(st.attributes?.min ?? 0);
    const rawMax = Number(st.attributes?.max ?? 100);
    const max = rawMax > min ? Math.min(rawMax, min + 10000) : min + 100;
    const step = Number(st.attributes?.step ?? 1);
    const unit = st.attributes?.unit_of_measurement || "";
    const pct = Number.isFinite(val) && max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    const displayVal = Number.isFinite(val) ? `${val}${unit ? ` ${unit}` : ""}` : "--";
    return `
      <div class="cfg-row cfg-number" data-entity-id="${escapeHtml(entityId)}" data-min="${min}" data-max="${max}" data-step="${step}" data-unit="${escapeHtml(unit)}">
        <div class="cfg-head">
          <span class="cfg-label">${escapeHtml(label)}</span>
          <span class="cfg-meta">${inheritPill}<span class="cfg-val">${escapeHtml(displayVal)}</span></span>
        </div>
        ${renderNativeSliderHtml({ percent: pct, ariaLabel: label })}
      </div>
    `;
  }

  if (domain === "select") {
    const options = Array.isArray(st.attributes?.options) ? st.attributes.options : [];
    const current = String(st.state || "");
    const optionsHtml = options
      .map(
        (opt) =>
          `<option value="${escapeHtml(opt)}" ${opt === current ? "selected" : ""}>${escapeHtml(opt)}</option>`
      )
      .join("");
    return `
      <div class="cfg-row cfg-inline">
        <div class="cfg-head-inline">
          <span class="cfg-label">${escapeHtml(label)}</span>
          ${inheritPill}
        </div>
        <select class="cfg-select" data-select-entity="${escapeHtml(entityId)}" aria-label="${escapeHtml(label)}">
          ${optionsHtml}
        </select>
      </div>
    `;
  }

  if (domain === "time") {
    const rawTime = String(st.state || "").slice(0, 5);
    return `
      <div class="cfg-row cfg-inline">
        <span class="cfg-label">${escapeHtml(label)}</span>
        <input type="time" class="cfg-time" data-time-entity="${escapeHtml(entityId)}" value="${escapeHtml(rawTime)}" aria-label="${escapeHtml(label)}" />
      </div>
    `;
  }

  if (domain === "switch") {
    const isOn = st.state === "on";
    return `
      <div class="cfg-row cfg-inline">
        <span class="cfg-label">${escapeHtml(label)}</span>
        <button type="button" class="cfg-toggle ${isOn ? "on" : ""}" data-switch-entity="${escapeHtml(entityId)}" aria-pressed="${isOn ? "true" : "false"}">
          <span class="cfg-toggle-knob"></span>
        </button>
      </div>
    `;
  }

  if (domain === "button") {
    return `
      <button type="button" class="cfg-action-btn" data-button-entity="${escapeHtml(entityId)}">
        <ha-ripple></ha-ripple>
        <ha-icon icon="${escapeHtml(st.attributes?.icon || "mdi:gesture-tap-button")}"></ha-icon>
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }

  return "";
}

export function bindConfigEntityControls(root, hass) {
  if (!root || !hass) {
    return;
  }
  root.querySelectorAll(".cfg-number").forEach((row) => {
    const entityId = row.getAttribute("data-entity-id");
    const min = Number(row.getAttribute("data-min") || 0);
    const max = Number(row.getAttribute("data-max") || 100);
    const step = Number(row.getAttribute("data-step") || 1);
    const unit = row.getAttribute("data-unit") || "";
    const track = row.querySelector(".mj-slider-track");
    const fill = row.querySelector(".mj-slider-fill");
    const valEl = row.querySelector(".cfg-val");
    if (!entityId || !track) {
      return;
    }
    bindAxisLockedSlider(track, {
      onMove(ratio) {
        const raw = min + ratio * (max - min);
        const snapped = Math.max(min, Math.min(max, Math.round(raw / step) * step));
        const rounded = Math.round(snapped * 1000) / 1000;
        if (fill) {
          fill.style.width = `${Math.max(0, Math.min(100, ((rounded - min) / (max - min)) * 100))}%`;
        }
        if (valEl) {
          valEl.textContent = unit ? `${rounded} ${unit}` : String(rounded);
        }
      },
      onCommit(ratio) {
        const raw = min + ratio * (max - min);
        const snapped = Math.max(min, Math.min(max, Math.round(raw / step) * step));
        const rounded = Math.round(snapped * 1000) / 1000;
        triggerHaptic("selection");
        hass.callService?.("number", "set_value", { entity_id: entityId, value: rounded });
      },
    });
  });

  root.querySelectorAll("[data-select-entity]").forEach((selectEl) => {
    selectEl.addEventListener("change", () => {
      const entityId = selectEl.getAttribute("data-select-entity");
      if (!entityId) return;
      triggerHaptic("selection");
      hass.callService?.("select", "select_option", {
        entity_id: entityId,
        option: selectEl.value,
      });
    });
  });

  root.querySelectorAll("[data-time-entity]").forEach((timeEl) => {
    timeEl.addEventListener("change", () => {
      const entityId = timeEl.getAttribute("data-time-entity");
      if (!entityId || !timeEl.value) return;
      const formatted = timeEl.value.length === 5 ? `${timeEl.value}:00` : timeEl.value;
      triggerHaptic("selection");
      hass.callService?.("time", "set_value", { entity_id: entityId, time: formatted });
    });
  });

  root.querySelectorAll("[data-switch-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entityId = btn.getAttribute("data-switch-entity");
      if (!entityId) return;
      const currentlyOn = btn.classList.contains("on");
      btn.classList.toggle("on", !currentlyOn);
      btn.setAttribute("aria-pressed", String(!currentlyOn));
      triggerHaptic("selection");
      hass.callService?.("switch", currentlyOn ? "turn_off" : "turn_on", {
        entity_id: entityId,
      });
    });
  });

  root.querySelectorAll("[data-button-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entityId = btn.getAttribute("data-button-entity");
      if (!entityId) return;
      triggerHaptic("light");
      hass.callService?.("button", "press", { entity_id: entityId });
    });
  });
}

export function getConfigControlsCss() {
  return `
    .cfg-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .cfg-row {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    }
    .cfg-inline {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .cfg-head, .cfg-head-inline {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .cfg-head-inline {
      justify-content: flex-start;
      min-width: 0;
      flex: 1;
    }
    .cfg-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--primary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .cfg-meta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .cfg-val {
      font-size: 13px;
      font-weight: 600;
      color: var(--primary-text-color);
    }
    .cfg-pill {
      font-size: 11px;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(127, 127, 127, 0.14);
      color: var(--secondary-text-color);
      flex-shrink: 0;
    }
    .cfg-pill.custom {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      color: var(--primary-color);
    }
    .cfg-select, .cfg-time {
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.24));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
    }
    .cfg-toggle {
      position: relative;
      width: 44px;
      height: 26px;
      border-radius: 999px;
      border: none;
      background: rgba(127, 127, 127, 0.35);
      cursor: pointer;
      transition: background 180ms ease;
      flex-shrink: 0;
    }
    .cfg-toggle.on {
      background: var(--primary-color);
    }
    .cfg-toggle-knob {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #fff;
      transition: transform 180ms ease;
    }
    .cfg-toggle.on .cfg-toggle-knob {
      transform: translateX(18px);
    }
    .cfg-action-btn {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.22));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .cfg-action-btn ha-icon {
      --mdc-icon-size: 18px;
    }
  `;
}

/**
 * Opens an adaptive settings dialog containing one or more sections of live CONFIG entities.
 *
 * @param {{ hostElement: HTMLElement, hass: Object, title: string, subtitle?: string, sections: Array<{ title: string, domain?: string, entities: Array, resetButton?: string }>, language?: string }} params
 * @returns {{ close: Function } | null}
 */
export function openIntegrationSettingsPopup({
  hostElement,
  hass,
  title,
  subtitle = "",
  sections = [],
  language = "en",
} = {}) {
  if (!hostElement || !hass) {
    return null;
  }
  const dialogTag = detectNativeDialogTag({ allowLegacyDialog: true });
  if (!dialogTag) {
    return null;
  }

  const dialogEl = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogEl, { tagName: dialogTag });
  dialogEl.setAttribute("width", "medium");
  dialogEl.setAttribute("flexcontent", "");
  dialogEl.setAttribute("header-title", title);
  dialogEl.headerTitle = title;
  if (subtitle) {
    dialogEl.setAttribute("header-subtitle", subtitle);
    dialogEl.headerSubtitle = subtitle;
    dialogEl.setAttribute("header-subtitle-position", "above");
    dialogEl.headerSubtitlePosition = "above";
  }
  dialogEl.hass = hass;

  const wrapper = document.createElement("div");
  const shadow = wrapper.attachShadow ? wrapper.attachShadow({ mode: "open" }) : wrapper;

  const sectionsHtml = sections
    .map((sec) => {
      const rowsHtml = (sec.entities || [])
        .map((item) => renderConfigEntityRowHtml(hass, item, language))
        .filter(Boolean)
        .join("");
      const resetHtml = sec.resetButton
        ? renderConfigEntityRowHtml(hass, sec.resetButton, language)
        : "";
      const haLinkHtml = sec.domain
        ? `
          <button type="button" class="cfg-action-btn" data-open-domain="${escapeHtml(sec.domain)}">
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:home-assistant"></ha-icon>
            <span>${escapeHtml(tr("action.open_ha_integration", language))}</span>
          </button>
        `
        : "";
      return `
        <div class="dlg-section">
          <div class="dlg-sec-title">${escapeHtml(sec.title)}</div>
          <div class="cfg-list">
            ${rowsHtml || `<div class="cfg-empty">${escapeHtml(tr("empty.no_config", language))}</div>`}
            ${resetHtml}
            ${haLinkHtml}
          </div>
        </div>
      `;
    })
    .join("");

  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        ${getMotionTokensCss()}
      }
      ${getNativeRippleSurfaceCss(".cfg-action-btn")}
      ${getNativeSliderCss()}
      ${getConfigControlsCss()}
      ${getReducedMotionCss()}
      .dlg-body {
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: 4px 0 8px;
      }
      .dlg-sec-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--secondary-text-color);
        margin: 0 2px 8px;
      }
      .cfg-empty {
        font-size: 13px;
        color: var(--secondary-text-color);
        padding: 8px 4px;
      }
    </style>
    <div class="dlg-body">${sectionsHtml}</div>
  `;

  bindConfigEntityControls(shadow, hass);
  shadow.querySelectorAll?.("[data-open-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const domain = btn.getAttribute("data-open-domain");
      if (domain) {
        triggerHaptic("light");
        dialogEl.open = false;
        navigateToDashboardPath(hostElement, `/config/integrations/integration/${domain}`);
      }
    });
  });

  dialogEl.appendChild(wrapper);
  const cleanup = () => {
    if (dialogEl.parentNode) {
      dialogEl.parentNode.removeChild(dialogEl);
    }
  };
  bindNativeDialogClose(dialogEl, cleanup, { tagName: dialogTag });
  (document.body || hostElement).appendChild(dialogEl);
  dialogEl.open = true;

  return {
    close() {
      dialogEl.open = false;
      cleanup();
    },
  };
}
