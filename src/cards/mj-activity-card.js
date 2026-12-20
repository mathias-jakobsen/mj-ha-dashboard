/**
 * MJ Activity Card
 * Compact, native-look sensor activity overview card for Security popups (#security-activity).
 * Features an Active / All segmented filter bar and clean 2-column (3-col desktop) area-grouped tiles.
 */

import { getReducedMotionCss } from "./shared/card_styles.js";
import {
  escapeHtml,
  navigateToDashboardPath,
  openMoreInfo,
  resolveCardLanguage as resolveLanguage,
  resolveEntityDisplayName,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import { localizeAreaName, localizeEntityName } from "../strategy/helpers/localization.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Activity card",
    "card.description": "Compact Active / All motion and presence overview grouped cleanly by area.",
    "filter.active": "Active",
    "filter.all": "All",
    "state.detected": "Detected",
    "state.clear": "Clear",
    "state.unavailable": "Unavailable",
    "empty.all_quiet": "No active motion or presence right now",
    "empty.no_sensors": "No indoor sensors found",
    "group.other": "Other areas",
    "editor.entities": "Sensors",
  },
  da: {
    "card.name": "MJ Aktivitetskort",
    "card.description": "Kompakt Aktiv / Alle oversigt over bevægelse og tilstedeværelse grupperet pr. rum.",
    "filter.active": "Aktive",
    "filter.all": "Alle",
    "state.detected": "Registreret",
    "state.clear": "Klar",
    "state.unavailable": "Utilgængelig",
    "empty.all_quiet": "Ingen aktiv bevægelse eller tilstedeværelse lige nu",
    "empty.no_sensors": "Ingen indendørs sensorer fundet",
    "group.other": "Øvrige områder",
    "editor.entities": "Sensorer",
  },
};

function translate(key, language) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

function resolveSensorIcon(stateObj, isActive) {
  if (stateObj?.attributes?.icon) {
    return stateObj.attributes.icon;
  }
  const deviceClass = String(stateObj?.attributes?.device_class || "").toLowerCase();
  if (deviceClass === "occupancy" || deviceClass === "presence") {
    return isActive ? "mdi:home-account" : "mdi:home-outline";
  }
  if (deviceClass === "sound") {
    return isActive ? "mdi:volume-high" : "mdi:volume-off";
  }
  return isActive ? "mdi:motion-sensor" : "mdi:motion-sensor-off";
}

function resolveEntityAreaId(hass, entityId) {
  const entry = hass?.entities?.[entityId];
  if (entry?.area_id) {
    return entry.area_id;
  }
  let currentDeviceId = entry?.device_id || null;
  const visited = new Set();
  while (currentDeviceId && !visited.has(currentDeviceId)) {
    visited.add(currentDeviceId);
    const dev = hass?.devices?.[currentDeviceId];
    if (!dev) break;
    if (dev.area_id) return dev.area_id;
    currentDeviceId = dev.parent_device_id || null;
  }
  return null;
}

class MjActivityCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { entities: [] };
    this._hass = null;
    this._filterMode = null; // null = auto (active if any active, else all)
    this._lastSig = "";
    this._throttleTimer = null;
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: "entities",
          selector: {
            entity: {
              domain: "binary_sensor",
              multiple: true,
            },
          },
        },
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
    return {
      entities: entities.filter((id) => id.startsWith("binary_sensor.")).slice(0, 6),
    };
  }

  setConfig(config) {
    this._config = {
      entities: Array.isArray(config?.entities) ? config.entities.filter(Boolean) : [],
      localization: config?.localization,
      language: config?.language,
    };
    this._lastSig = "";
    if (this.isConnected && this._hass) {
      this._render(true);
    }
  }

  connectedCallback() {
    if (this._hass) {
      this._render(true);
    }
  }

  disconnectedCallback() {
    if (this._throttleTimer !== null) {
      window.clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.isConnected) {
      return;
    }
    if (!this._lastSig) {
      this._render(true);
      return;
    }
    if (this._throttleTimer !== null) {
      return;
    }
    this._throttleTimer = window.setTimeout(() => {
      this._throttleTimer = null;
      if (this.isConnected) {
        this._render(false);
      }
    }, 200);
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return {
      columns: "full",
      min_columns: 6,
    };
  }

  _render(force = false) {
    if (!this.shadowRoot || !this._hass) {
      return;
    }
    const hass = this._hass;
    const language = resolveLanguage(this._config, hass);
    const entityIds = (this._config.entities || []).filter((id) => Boolean(hass.states?.[id]));

    const sig = [
      language,
      this._filterMode || "auto",
      entityIds.map((id) => `${id}:${hass.states[id]?.state || ""}`).join("|"),
    ].join("#");
    if (!force && sig === this._lastSig) {
      return;
    }
    this._lastSig = sig;

    const activeCount = entityIds.filter((id) => hass.states[id]?.state === "on").length;
    const effectiveFilter = this._filterMode || (activeCount > 0 ? "active" : "all");
    const visibleIds =
      effectiveFilter === "active"
        ? entityIds.filter((id) => hass.states[id]?.state === "on")
        : entityIds;

    // Group visible sensors cleanly by area (preserving HA registry order).
    const areaGroupsMap = new Map();
    const unassigned = [];
    for (const entityId of visibleIds) {
      const areaId = resolveEntityAreaId(hass, entityId);
      const areaEntry = areaId ? hass.areas?.[areaId] : null;
      if (areaEntry) {
        if (!areaGroupsMap.has(areaId)) {
          areaGroupsMap.set(areaId, {
            area: areaEntry,
            name: localizeAreaName(areaEntry, this._config, language),
            icon: areaEntry.icon || "mdi:home-outline",
            entities: [],
          });
        }
        areaGroupsMap.get(areaId).entities.push(entityId);
      } else {
        unassigned.push(entityId);
      }
    }

    const groups = Array.from(areaGroupsMap.values());
    if (unassigned.length > 0) {
      groups.push({
        area: null,
        name: translate("group.other", language),
        icon: "mdi:home-group",
        entities: unassigned,
      });
    }

    const renderSensorTile = (entityId, areaName) => {
      const stateObj = hass.states[entityId];
      const isActive = stateObj?.state === "on";
      const isUnavailable = stateObj?.state === "unavailable" || stateObj?.state === "unknown";
      const rawDisplay = resolveEntityDisplayName(hass, entityId, areaName);
      const displayName = localizeEntityName(entityId, rawDisplay, this._config, language);
      const icon = resolveSensorIcon(stateObj, isActive);
      const stateLabel = isUnavailable
        ? translate("state.unavailable", language)
        : isActive
          ? translate("state.detected", language)
          : translate("state.clear", language);

      return `
        <button
          type="button"
          class="sensor-tile ${isActive ? "is-active" : ""}"
          data-entity-id="${escapeHtml(entityId)}"
        >
          <span class="sensor-icon">
            <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
          </span>
          <span class="sensor-text">
            <span class="sensor-name">${escapeHtml(displayName)}</span>
            <span class="sensor-state">${escapeHtml(stateLabel)}</span>
          </span>
        </button>
      `;
    };

    let bodyHtml = "";
    if (entityIds.length === 0) {
      bodyHtml = `
        <div class="empty-pill">
          <ha-icon icon="mdi:motion-sensor-off"></ha-icon>
          <span>${escapeHtml(translate("empty.no_sensors", language))}</span>
        </div>
      `;
    } else if (visibleIds.length === 0) {
      bodyHtml = `
        <div class="empty-pill">
          <ha-icon icon="mdi:check-circle-outline"></ha-icon>
          <span>${escapeHtml(translate("empty.all_quiet", language))}</span>
        </div>
      `;
    } else {
      bodyHtml = groups
        .map(
          (group) => `
            <div class="area-group">
              <button
                type="button"
                class="area-heading ${group.area ? "is-clickable" : ""}"
                ${group.area ? `data-nav-area="room_${escapeHtml(group.area.area_id)}"` : ""}
              >
                <ha-icon icon="${escapeHtml(group.icon)}"></ha-icon>
                <span>${escapeHtml(group.name)}</span>
                ${group.area ? `<ha-icon class="area-chevron" icon="mdi:chevron-right"></ha-icon>` : ""}
              </button>
              <div class="sensor-grid">
                ${group.entities.map((id) => renderSensorTile(id, group.area?.name || "")).join("")}
              </div>
            </div>
          `
        )
        .join("");
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        .activity-shell {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .filter-bar {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px;
          padding: 3px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.065);
        }
        .filter-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          height: 34px;
          border-radius: 9px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          cursor: pointer;
          transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-btn.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
        }
        .filter-count {
          font-size: 11px;
          font-weight: 600;
          min-width: 18px;
          height: 18px;
          padding: 0 5px;
          box-sizing: border-box;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.12);
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .filter-count.has-active {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.2);
          color: var(--warning-color, #ff9800);
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .area-heading {
          appearance: none;
          border: none;
          background: transparent;
          padding: 2px 2px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          width: fit-content;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 600;
          --mdc-icon-size: 16px;
          cursor: default;
        }
        .area-heading.is-clickable {
          cursor: pointer;
        }
        @media (any-hover: hover) {
          .area-heading.is-clickable:hover {
            color: var(--primary-text-color);
          }
        }
        .area-chevron {
          --mdc-icon-size: 15px;
          opacity: 0.7;
        }
        .sensor-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container (min-width: 560px) {
          .sensor-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .sensor-tile {
          appearance: none;
          display: flex;
          align-items: center;
          gap: 9px;
          min-height: 52px;
          padding: 8px 10px;
          box-sizing: border-box;
          border-radius: 12px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          min-width: 0;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .sensor-tile.is-active {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.14);
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.45);
        }
        .sensor-tile:active {
          transform: scale(0.97);
        }
        .sensor-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
        }
        .sensor-tile.is-active .sensor-icon {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.22);
          color: var(--warning-color, #ff9800);
        }
        .sensor-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 1px;
        }
        .sensor-name {
          font-size: 13px;
          font-weight: 500;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sensor-state {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          line-height: 1.2;
        }
        .sensor-tile.is-active .sensor-state {
          color: var(--warning-color, #ff9800);
          font-weight: 600;
        }
        .empty-pill {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 20px 14px;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          color: var(--secondary-text-color);
          font-size: 13px;
          --mdc-icon-size: 20px;
        }
        ${getReducedMotionCss()}
      </style>
      <div class="activity-shell">
        <div class="filter-bar" role="tablist">
          <button type="button" class="filter-btn ${effectiveFilter === "active" ? "active" : ""}" data-filter="active">
            <span>${escapeHtml(translate("filter.active", language))}</span>
            <span class="filter-count ${activeCount > 0 ? "has-active" : ""}">${activeCount}</span>
          </button>
          <button type="button" class="filter-btn ${effectiveFilter === "all" ? "active" : ""}" data-filter="all">
            <span>${escapeHtml(translate("filter.all", language))}</span>
            <span class="filter-count">${entityIds.length}</span>
          </button>
        </div>
        ${bodyHtml}
      </div>
    `;

    this.shadowRoot.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-filter");
        if (!nextMode) return;
        triggerHaptic("selection");
        this._filterMode = nextMode;
        this._render(true);
      });
    });

    this.shadowRoot.querySelectorAll("[data-entity-id]").forEach((tile) => {
      tile.addEventListener("click", () => {
        const entityId = tile.getAttribute("data-entity-id");
        if (entityId) {
          openMoreInfo(this, entityId);
        }
      });
    });

    this.shadowRoot.querySelectorAll("[data-nav-area]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const path = btn.getAttribute("data-nav-area");
        if (path) {
          triggerHaptic("selection");
          navigateToDashboardPath(path);
        }
      });
    });
  }
}

if (!customElements.get("mj-activity-card")) {
  customElements.define("mj-activity-card", MjActivityCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-activity-card")) {
  window.customCards.push({
    type: "mj-activity-card",
    name: "MJ Activity card",
    description: "Compact Active / All indoor motion and presence overview grouped by area.",
    preview: true,
  });
}
