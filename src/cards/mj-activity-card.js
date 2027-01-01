/**
 * MJ Activity Card
 * Unified, native-typography security & activity card for #security-perimeter, #security-activity,
 * and #security-outdoor popups.
 * Features:
 * - Active / All segmented filter bar with live badge counts.
 * - Full Floor -> Area hierarchy matching Home Assistant's native heading typography (title/subtitle).
 * - Compact 2-column (3-column desktop) tile grid with semantic colors, icons, and more-info click.
 * - Full EN / DA i18n and `options.localization` display-name support.
 */

import {
  getCardEnterCss,
  getFilterChipCss,
  getInteractiveTileCss,
  getMotionTokensCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  renderFilterChipHtml,
} from "./shared/card_styles.js";
import {
  escapeHtml,
  navigateToDashboardPath,
  openMoreInfo,
  resolveCardLanguage as resolveLanguage,
  resolveEntityDisplayName,
  resolveFloorIcon,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import {
  localizeAreaName,
  localizeEntityName,
  localizeFloorName,
} from "../strategy/helpers/localization.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Activity card",
    "card.description": "Compact active / all security and activity overview grouped by floor and area.",
    "filter.active": "Active",
    "filter.all": "All",
    "state.detected": "Detected",
    "state.clear": "Clear",
    "state.open": "Open",
    "state.closed": "Closed",
    "state.unlocked": "Unlocked",
    "state.locked": "Locked",
    "state.unavailable": "Unavailable",
    "empty.all_quiet": "No active motion or presence right now",
    "empty.all_secured": "All doors, locks & safety sensors are clear",
    "empty.outdoor_quiet": "No outdoor activity detected right now",
    "empty.no_sensors": "No sensors found",
    "group.other_areas": "Other areas",
    "editor.entities": "Entities",
    "editor.mode": "Mode",
    "editor.mode_activity": "Indoor activity",
    "editor.mode_outdoor": "Outdoor activity",
    "editor.mode_perimeter": "Doors, locks & safety",
  },
  da: {
    "card.name": "MJ Aktivitetskort",
    "card.description": "Kompakt oversigt over aktive og alle sensorer for sikkerhed og aktivitet grupperet pr. etage og rum.",
    "filter.active": "Aktive",
    "filter.all": "Alle",
    "state.detected": "Registreret",
    "state.clear": "Klar",
    "state.open": "Åben",
    "state.closed": "Lukket",
    "state.unlocked": "Ulåst",
    "state.locked": "Låst",
    "state.unavailable": "Utilgængelig",
    "empty.all_quiet": "Ingen aktiv bevægelse eller tilstedeværelse lige nu",
    "empty.all_secured": "Alle døre, låse og sikkerhedssensorer er sikrede",
    "empty.outdoor_quiet": "Ingen udendørs aktivitet registreret lige nu",
    "empty.no_sensors": "Ingen sensorer fundet",
    "group.other_areas": "Øvrige områder",
    "editor.entities": "Entiteter",
    "editor.mode": "Tilstand",
    "editor.mode_activity": "Indendørs aktivitet",
    "editor.mode_outdoor": "Udendørs aktivitet",
    "editor.mode_perimeter": "Døre, låse og sikkerhed",
  },
};

const PERIMETER_ACTIVE_STATES = new Set(["on", "open", "unlocked"]);
const OPENING_CLASSES = new Set(["door", "window", "garage_door", "opening"]);

function translate(key, language) {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

function isEntityActive(stateObj, mode) {
  const raw = String(stateObj?.state || "").toLowerCase();
  if (mode === "perimeter") {
    return PERIMETER_ACTIVE_STATES.has(raw);
  }
  return raw === "on";
}

function resolveEntityIcon(entityId, stateObj, isActive) {
  if (stateObj?.attributes?.icon) {
    return stateObj.attributes.icon;
  }
  const domain = entityId.split(".")[0];
  const deviceClass = String(stateObj?.attributes?.device_class || "").toLowerCase();
  if (domain === "lock") {
    return isActive ? "mdi:lock-open-variant" : "mdi:lock";
  }
  if (domain === "valve") {
    return isActive ? "mdi:valve-open" : "mdi:valve-closed";
  }
  if (deviceClass === "door") return isActive ? "mdi:door-open" : "mdi:door-closed";
  if (deviceClass === "window") return isActive ? "mdi:window-open-variant" : "mdi:window-closed-variant";
  if (deviceClass === "garage_door") return isActive ? "mdi:garage-open" : "mdi:garage";
  if (deviceClass === "vibration") return "mdi:vibrate";
  if (deviceClass === "smoke") return "mdi:smoke-detector";
  if (deviceClass === "moisture") return isActive ? "mdi:water-alert" : "mdi:water-check";
  if (deviceClass === "occupancy" || deviceClass === "presence") {
    return isActive ? "mdi:home-account" : "mdi:home-outline";
  }
  if (deviceClass === "sound") return isActive ? "mdi:volume-high" : "mdi:volume-off";
  const lowerId = entityId.toLowerCase();
  if (lowerId.endsWith("_person")) return "mdi:walk";
  if (lowerId.endsWith("_vehicle")) return "mdi:car";
  if (lowerId.endsWith("_animal")) return "mdi:paw";
  return isActive ? "mdi:motion-sensor" : "mdi:motion-sensor-off";
}

function resolveEntityStateLabel(entityId, stateObj, isActive, language) {
  const raw = String(stateObj?.state || "").toLowerCase();
  if (raw === "unavailable" || raw === "unknown" || raw === "") {
    return translate("state.unavailable", language);
  }
  const domain = entityId.split(".")[0];
  const deviceClass = String(stateObj?.attributes?.device_class || "").toLowerCase();
  if (domain === "lock") {
    return isActive ? translate("state.unlocked", language) : translate("state.locked", language);
  }
  if (domain === "valve" || OPENING_CLASSES.has(deviceClass)) {
    return isActive ? translate("state.open", language) : translate("state.closed", language);
  }
  return isActive ? translate("state.detected", language) : translate("state.clear", language);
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

function buildFloorAreaTree(hass, entityIds, config, language) {
  const areaBuckets = new Map();
  const unassignedEntities = [];

  for (const entityId of entityIds) {
    const areaId = resolveEntityAreaId(hass, entityId);
    const areaEntry = areaId ? hass.areas?.[areaId] : null;
    if (areaEntry) {
      if (!areaBuckets.has(areaId)) {
        areaBuckets.set(areaId, {
          area: areaEntry,
          name: localizeAreaName(areaEntry, config, language),
          icon: areaEntry.icon || "mdi:home-outline",
          floorId: areaEntry.floor_id || null,
          entities: [],
        });
      }
      areaBuckets.get(areaId).entities.push(entityId);
    } else {
      unassignedEntities.push(entityId);
    }
  }

  // Sort floors by explicit floor_order -> registry level -> name.
  const floorOrder = Array.isArray(config?.floor_order) ? config.floor_order : [];
  const floorRank = new Map(floorOrder.map((id, idx) => [id, idx]));
  const allFloors = Object.values(hass?.floors || {}).sort((a, b) => {
    const rankA = floorRank.has(a.floor_id) ? floorRank.get(a.floor_id) : Number.MAX_SAFE_INTEGER;
    const rankB = floorRank.has(b.floor_id) ? floorRank.get(b.floor_id) : Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
    const lvlA = a.level ?? Number.MAX_SAFE_INTEGER;
    const lvlB = b.level ?? Number.MAX_SAFE_INTEGER;
    if (lvlA !== lvlB) return lvlA - lvlB;
    return String(a.name || "").localeCompare(String(b.name || ""));
  });

  const floorSections = [];
  const assignedAreaIds = new Set();
  for (const floorEntry of allFloors) {
    const floorAreas = [];
    for (const [areaId, bucket] of areaBuckets.entries()) {
      if (bucket.floorId === floorEntry.floor_id) {
        floorAreas.push(bucket);
        assignedAreaIds.add(areaId);
      }
    }
    if (floorAreas.length > 0) {
      floorSections.push({
        floor: floorEntry,
        name: localizeFloorName(floorEntry, config, language),
        icon: resolveFloorIcon(floorEntry),
        areas: floorAreas,
      });
    }
  }

  const unassignedAreas = [];
  for (const [areaId, bucket] of areaBuckets.entries()) {
    if (!assignedAreaIds.has(areaId)) {
      unassignedAreas.push(bucket);
    }
  }

  return { floorSections, unassignedAreas, unassignedEntities };
}

class MjActivityCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { entities: [], mode: "activity" };
    this._hass = null;
    this._filterMode = null; // null = auto (active if any active, else all)
    this._lastSig = "";
    this._throttleTimer = null;
  }

  static getConfigForm() {
    const editorLang = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
    return {
      schema: [
        {
          name: "mode",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "activity", label: translate("editor.mode_activity", editorLang) },
                { value: "outdoor", label: translate("editor.mode_outdoor", editorLang) },
                { value: "perimeter", label: translate("editor.mode_perimeter", editorLang) },
              ],
            },
          },
        },
        {
          name: "entities",
          selector: {
            entity: {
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
      mode: "activity",
      entities: entities.filter((id) => id.startsWith("binary_sensor.")).slice(0, 6),
    };
  }

  setConfig(config) {
    this._config = {
      entities: Array.isArray(config?.entities) ? config.entities.filter(Boolean) : [],
      mode: config?.mode || "activity",
      floor_order: Array.isArray(config?.floor_order) ? config.floor_order : [],
      localization: config?.localization,
      language: config?.language,
    };
    this._lastSig = "";
    if (this.isConnected && this._hass) {
      this._render(true);
    }
  }

  connectedCallback() {
    triggerCardMountFade(this);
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
    const mode = this._config.mode || "activity";
    const isPerimeter = mode === "perimeter";
    const entityIds = (this._config.entities || []).filter((id) => Boolean(hass.states?.[id]));

    const sig = [
      language,
      mode,
      this._filterMode || "auto",
      entityIds.map((id) => `${id}:${hass.states[id]?.state || ""}`).join("|"),
    ].join("#");
    if (!force && sig === this._lastSig) {
      return;
    }
    this._lastSig = sig;

    const activeIds = entityIds.filter((id) => isEntityActive(hass.states[id], mode));
    const activeCount = activeIds.length;
    const effectiveFilter = this._filterMode || (activeCount > 0 ? "active" : "all");
    const visibleIds = effectiveFilter === "active" ? activeIds : entityIds;

    const renderSensorTile = (entityId, rawAreaName) => {
      const stateObj = hass.states[entityId];
      const active = isEntityActive(stateObj, mode);
      const rawDisplay = resolveEntityDisplayName(hass, entityId, rawAreaName);
      const displayName = localizeEntityName(entityId, rawDisplay, this._config, language);
      const icon = resolveEntityIcon(entityId, stateObj, active);
      const stateLabel = resolveEntityStateLabel(entityId, stateObj, active, language);

      return `
        <button
          type="button"
          class="sensor-tile ${active ? "is-active" : ""}"
          data-entity-id="${escapeHtml(entityId)}"
          ${active ? `style="--mj-ripple-color:var(--act-accent);"` : ""}
        >
          <ha-ripple></ha-ripple>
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

    const renderAreaBlock = (areaBucket) => `
      <div class="area-group">
        <button
          type="button"
          class="area-heading is-clickable"
          data-nav-area="room_${escapeHtml(areaBucket.area.area_id)}"
        >
          <ha-icon icon="${escapeHtml(areaBucket.icon)}"></ha-icon>
          <span>${escapeHtml(areaBucket.name)}</span>
          <ha-icon class="area-chevron" icon="mdi:chevron-right"></ha-icon>
        </button>
        <div class="sensor-grid">
          ${areaBucket.entities.map((id) => renderSensorTile(id, areaBucket.area.name || "")).join("")}
        </div>
      </div>
    `;

    let bodyHtml = "";
    if (entityIds.length === 0) {
      bodyHtml = `
        <div class="empty-pill">
          <ha-icon icon="${isPerimeter ? "mdi:shield-check-outline" : "mdi:motion-sensor-off"}"></ha-icon>
          <span>${escapeHtml(translate("empty.no_sensors", language))}</span>
        </div>
      `;
    } else if (visibleIds.length === 0) {
      const emptyKey = isPerimeter
        ? "empty.all_secured"
        : mode === "outdoor"
          ? "empty.outdoor_quiet"
          : "empty.all_quiet";
      bodyHtml = `
        <div class="empty-pill">
          <ha-icon icon="${isPerimeter ? "mdi:shield-check" : "mdi:check-circle-outline"}"></ha-icon>
          <span>${escapeHtml(translate(emptyKey, language))}</span>
        </div>
      `;
    } else {
      const { floorSections, unassignedAreas, unassignedEntities } = buildFloorAreaTree(
        hass,
        visibleIds,
        this._config,
        language
      );
      const showFloorHeadings = floorSections.length > 0;
      const parts = [];

      for (const floorSection of floorSections) {
        parts.push(`
          <div class="floor-group">
            <div class="floor-heading">
              <ha-icon icon="${escapeHtml(floorSection.icon)}"></ha-icon>
              <span>${escapeHtml(floorSection.name)}</span>
            </div>
            <div class="floor-areas">
              ${floorSection.areas.map(renderAreaBlock).join("")}
            </div>
          </div>
        `);
      }

      if (unassignedAreas.length > 0) {
        parts.push(`
          <div class="floor-group">
            ${
              showFloorHeadings
                ? `
                  <div class="floor-heading">
                    <ha-icon icon="mdi:home-group"></ha-icon>
                    <span>${escapeHtml(translate("group.other_areas", language))}</span>
                  </div>
                `
                : ""
            }
            <div class="floor-areas">
              ${unassignedAreas.map(renderAreaBlock).join("")}
            </div>
          </div>
        `);
      }

      if (unassignedEntities.length > 0) {
        parts.push(`
          <div class="floor-group">
            <div class="floor-heading">
              <ha-icon icon="mdi:home-outline"></ha-icon>
              <span>${escapeHtml(translate("group.other_areas", language))}</span>
            </div>
            <div class="sensor-grid">
              ${unassignedEntities.map((id) => renderSensorTile(id, "")).join("")}
            </div>
          </div>
        `);
      }

      bodyHtml = parts.join("");
    }

    const accentColor = isPerimeter
      ? "var(--error-color, #f44336)"
      : "var(--warning-color, #ff9800)";
    const accentRgb = isPerimeter
      ? "var(--rgb-error-color, 244, 67, 54)"
      : "var(--rgb-warning-color, 255, 152, 0)";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
          --act-accent: ${accentColor};
          --act-accent-rgb: ${accentRgb};
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        .activity-results.filter-fade {
          animation: mjFadeIn 140ms var(--mj-ease-decelerate, ease-out);
        }
        .activity-shell {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 2px;
        }
        .filter-bar::-webkit-scrollbar {
          display: none;
        }
        ${getFilterChipCss()}
        .filter-chip.chip-active.active {
          background: rgba(var(--act-accent-rgb), 0.16);
          border-color: rgba(var(--act-accent-rgb), 0.48);
          color: var(--act-accent);
          --ha-ripple-color: var(--act-accent);
        }
        .filter-chip.chip-active.active .chip-count {
          background: rgba(var(--act-accent-rgb), 0.22);
        }
        .chip-count.has-active {
          color: var(--act-accent);
          background: rgba(var(--act-accent-rgb), 0.16);
        }
        .floor-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .floor-areas {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        /* Native Home Assistant hui-heading-card title typography */
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--primary-text-color);
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        /* Native Home Assistant hui-heading-card subtitle typography */
        .area-heading {
          appearance: none;
          border: none;
          background: transparent;
          padding: 2px 4px 0;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          width: fit-content;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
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
          --mdc-icon-size: 16px;
          opacity: 0.72;
        }
        .sensor-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container (max-width: 360px) {
          .sensor-grid {
            grid-template-columns: minmax(0, 1fr);
          }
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
          gap: 10px;
          min-height: 56px;
          padding: 10px 12px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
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
          background: rgba(var(--act-accent-rgb), 0.14);
          border-color: rgba(var(--act-accent-rgb), 0.45);
        }
        ${getInteractiveTileCss(".sensor-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .sensor-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
        }
        .sensor-tile.is-active .sensor-icon {
          background: rgba(var(--act-accent-rgb), 0.22);
          color: var(--act-accent);
        }
        .sensor-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        /* Native Home Assistant hui-tile-card title / state typography */
        .sensor-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.25;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sensor-state {
          font-size: 12px;
          font-weight: 400;
          color: var(--secondary-text-color);
          line-height: 1.25;
        }
        .sensor-tile.is-active .sensor-state {
          color: var(--act-accent);
          font-weight: 500;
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
          font-size: 13.5px;
          --mdc-icon-size: 20px;
        }
        ${getReducedMotionCss()}
      </style>
      <div class="activity-shell">
        <div class="filter-bar" role="tablist">
          ${renderFilterChipHtml({
            label: translate("filter.active", language),
            count: activeCount,
            isActive: effectiveFilter === "active",
            extraClass: "chip-active",
            attrs: `data-filter="active"`,
            countClass: activeCount > 0 ? "has-active" : "",
          })}
          ${renderFilterChipHtml({
            label: translate("filter.all", language),
            count: entityIds.length,
            isActive: effectiveFilter === "all",
            attrs: `data-filter="all"`,
          })}
        </div>
        <div class="activity-results ${this._animateNextFilter ? "filter-fade" : ""}">${bodyHtml}</div>
      </div>
    `;
    this._animateNextFilter = false;

    this.shadowRoot.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-filter");
        if (!nextMode) return;
        triggerHaptic("selection");
        if (nextMode !== this._filterMode) {
          this._animateNextFilter = true;
        }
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
    description: "Compact active / all security and activity overview grouped by floor and area.",
    preview: true,
  });
}
