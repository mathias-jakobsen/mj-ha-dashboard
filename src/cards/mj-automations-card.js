/**
 * MJ Automations Card (v19)
 * Native Home Assistant automations directory with:
 * - Live active-running counter (attributes.current > 0) and green Running filter + row badge.
 * - Area grouping following Home Assistant's exact Floor -> Area registry order (+ House & system).
 * - Exact clock timestamp + relative last-triggered duration ("12:44 · 2m ago").
 * - 1-tap toggle with native HA toast feedback and 1-tap more-info / traces.
 */

import { readValidatedStorageString, writeStorageString } from "../strategy/helpers/storage.js";
import { canViewSystemAdmin } from "../strategy/helpers/system_health.js";
import {
  getCardEnterCss,
  getDropdownTriggerCss,
  getFilterChipCss,
  getInteractiveTileCss,
  getMorphToolbarCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSearchToggleCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
  renderFilterChipHtml,
  renderMorphSearchOverlayHtml,
} from "./shared/card_styles.js";
import {
  attachStripOverflowFade,
  escapeHtml,
  openTopLayerDropdownMenu,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  resolveFloorIcon,
  syncMorphToolbarState,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";

const VALID_AUTOMATION_FILTERS = new Set(["by_area", "recent", "running", "disabled"]);

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Automations card",
    "card.description": "Filterable automations directory with area grouping, active running count, and last-run times.",
    "filter.recent": "Recent",
    "filter.by_area": "By area",
    "filter.running": "Running",
    "filter.disabled": "Off",
    "group.house_and_system": "House & system",
    "group.other_areas": "Other areas",
    "status.running": "Running",
    "status.running_multi": "{count} running",
    "time.just_now": "Just now",
    "time.minutes_ago": "{count}m ago",
    "time.hours_ago": "{count}h ago",
    "time.days_ago": "{count}d ago",
    "time.never": "Never triggered",
    "state.off": "Off",
    "toast.turned_on": "Enabled: {name}",
    "toast.turned_off": "Disabled: {name}",
    "empty.none": "No automations match this filter",
    "empty.none_running": "No automations are currently running",
    "search.placeholder": "Search automations...",
    "search.toggle": "Search automations",
    "search.close": "Close search",
    "search.clear": "Clear search",
    "search.clear_filter": "Clear filter",
    "editor.area_id": "Area (optional)",
    "editor.show_filters": "Show filters",
  },
  da: {
    "card.name": "MJ Automatiseringskort",
    "card.description": "Filtrerbar automatiseringsoversigt med rumopdeling, aktivt kørende tæller og seneste kørsel.",
    "filter.recent": "Seneste",
    "filter.by_area": "Efter rum",
    "filter.running": "Kører",
    "filter.disabled": "Slået fra",
    "group.house_and_system": "Hus & system",
    "group.other_areas": "Øvrige områder",
    "status.running": "Kører",
    "status.running_multi": "{count} kører",
    "time.just_now": "Lige nu",
    "time.minutes_ago": "{count} min. siden",
    "time.hours_ago": "{count} t. siden",
    "time.days_ago": "{count} d. siden",
    "time.never": "Aldrig kørt",
    "state.off": "Slået fra",
    "toast.turned_on": "Slået til: {name}",
    "toast.turned_off": "Slået fra: {name}",
    "empty.none": "Ingen automatiseringer matcher dette filter",
    "empty.none_running": "Ingen automatiseringer kører aktivt lige nu",
    "search.placeholder": "Søg i automatiseringer...",
    "search.toggle": "Søg i automatiseringer",
    "search.close": "Luk søgning",
    "search.clear": "Ryd søgning",
    "search.clear_filter": "Fjern filter",
    "editor.area_id": "Område (valgfrit)",
    "editor.show_filters": "Vis filtre",
  },
};

const FILTER_STORAGE_KEY = "mj_automations_filter_v3";

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

function formatLastTriggered(isoString, language) {
  if (!isoString) {
    return translate("time.never", language);
  }
  const dateObj = new Date(isoString);
  const timestampMs = dateObj.getTime();
  if (Number.isNaN(timestampMs)) {
    return translate("time.never", language);
  }

  const hh = String(dateObj.getHours()).padStart(2, "0");
  const mm = String(dateObj.getMinutes()).padStart(2, "0");
  const clockText = `${hh}:${mm}`;

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSeconds < 60) {
    return `${clockText} · ${translate("time.just_now", language)}`;
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${clockText} · ${translate("time.minutes_ago", language, { count: diffMinutes })}`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${clockText} · ${translate("time.hours_ago", language, { count: diffHours })}`;
  }
  const dd = String(dateObj.getDate()).padStart(2, "0");
  const mo = String(dateObj.getMonth() + 1).padStart(2, "0");
  const diffDays = Math.floor(diffHours / 24);
  return `${dd}.${mo} ${clockText} · ${translate("time.days_ago", language, { count: diffDays })}`;
}

class MjAutomationsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._activeFilter = readValidatedStorageString(
      FILTER_STORAGE_KEY,
      VALID_AUTOMATION_FILTERS,
      "by_area"
    );
    this._searchOpen = false;
    this._searchQuery = "";
    this._lastRenderSignature = "";
    this._hassThrottleTimer = null;
    this._clockTimer = null;
    this._stripOverflowCleanup = null;
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._clockTimer === null) {
      this._clockTimer = window.setInterval(() => {
        if (this._hass && this.isConnected && !document.hidden) {
          this._renderResultsOnly();
        }
      }, 30000);
    }
  }

  disconnectedCallback() {
    if (this._closeFilterDropdown) {
      this._closeFilterDropdown();
      this._closeFilterDropdown = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._clockTimer !== null) {
      window.clearInterval(this._clockTimer);
      this._clockTimer = null;
    }
  }

  _writeStorage(key, value) {
    writeStorageString(key, value);
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "area_id", selector: { area: {} } },
        { name: "show_filters", selector: { boolean: {} } },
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
    return { show_filters: true };
  }

  setConfig(config) {
    this._config = {
      area_id: null,
      show_filters: true,
      hide_empty_filters: false,
      embedded: false,
      excluded_entities: [],
      ...(config || {}),
    };
    if (this._config.area_id) {
      this._activeFilter = "recent";
    }
    this._lastRenderSignature = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }
    if (!this._lastRenderSignature) {
      this._lastRenderSignature = this._computeSignature();
      this._render();
      return;
    }
    if (!this.isConnected) {
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (!this.isConnected || !this._hass) {
        return;
      }
      const nextSignature = this._computeSignature();
      if (nextSignature !== this._lastRenderSignature) {
        this._lastRenderSignature = nextSignature;
        this._render();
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

  _collectAutomations() {
    const hass = this._hass;
    if (!hass?.states) {
      return [];
    }

    const excludedEntities = new Set(this._config.excluded_entities || []);
    const hasRegistryEntities = Boolean(hass.entities && Object.keys(hass.entities).length > 0);
    const cacheKey = `${this._config.area_id || ""}|${(this._config.excluded_entities || []).join(",")}`;
    let registryCandidates = null;
    if (
      hasRegistryEntities &&
      this._automationRegistryCache &&
      this._automationRegistryCache.cacheKey === cacheKey &&
      this._automationRegistryCache.entitiesRef === hass.entities &&
      this._automationRegistryCache.areasRef === hass.areas &&
      this._automationRegistryCache.floorsRef === hass.floors
    ) {
      registryCandidates = this._automationRegistryCache.candidates;
    } else if (hasRegistryEntities) {
      const areaOrderMap = new Map();
      Object.values(hass.areas || {}).forEach((areaEntry, idx) => {
        if (areaEntry?.area_id) {
          areaOrderMap.set(areaEntry.area_id, idx);
        }
      });
      const floorOrderMap = new Map();
      Object.values(hass.floors || {}).forEach((floorEntry, idx) => {
        if (floorEntry?.floor_id) {
          floorOrderMap.set(floorEntry.floor_id, idx);
        }
      });
      registryCandidates = [];
      for (const [entityId, entityEntry] of Object.entries(hass.entities)) {
        if (!entityId.startsWith("automation.") || excludedEntities.has(entityId)) {
          continue;
        }
        if (
          entityEntry &&
          (entityEntry.hidden === true ||
            entityEntry.hidden_by != null ||
            entityEntry.disabled_by != null)
        ) {
          continue;
        }
        const areaId = entityEntry?.area_id || null;
        if (this._config.area_id && areaId !== this._config.area_id) {
          continue;
        }
        const areaEntry = areaId ? hass.areas?.[areaId] : null;
        registryCandidates.push({
          entityId,
          areaId,
          areaName: areaEntry?.name || "",
          floorRank:
            areaEntry?.floor_id && floorOrderMap.has(areaEntry.floor_id)
              ? floorOrderMap.get(areaEntry.floor_id)
              : 999,
          areaRank: areaId && areaOrderMap.has(areaId) ? areaOrderMap.get(areaId) : 999,
        });
      }
      this._automationRegistryCache = {
        cacheKey,
        entitiesRef: hass.entities,
        areasRef: hass.areas,
        floorsRef: hass.floors,
        candidates: registryCandidates,
      };
    }

    if (registryCandidates) {
      const records = [];
      for (const candidate of registryCandidates) {
        const stateObj = hass.states[candidate.entityId];
        if (!stateObj) {
          continue;
        }
        const fullName = stateObj.attributes?.friendly_name || candidate.entityId;
        let shortName = fullName;
        if (
          candidate.areaName &&
          fullName.toLowerCase().startsWith(candidate.areaName.toLowerCase())
        ) {
          const stripped = fullName
            .slice(candidate.areaName.length)
            .replace(/^[\s\-–:]+/, "")
            .trim();
          if (stripped) {
            shortName = stripped.charAt(0).toUpperCase() + stripped.slice(1);
          }
        }
        const lastTriggeredRaw = stateObj.attributes?.last_triggered || null;
        records.push({
          entityId: candidate.entityId,
          name: fullName,
          shortName,
          areaId: candidate.areaId,
          areaName: candidate.areaName,
          floorRank: candidate.floorRank,
          areaRank: candidate.areaRank,
          icon: stateObj.attributes?.icon || "mdi:robot-outline",
          isOn: stateObj.state === "on",
          runningCount: Math.max(0, Number(stateObj.attributes?.current || 0)),
          lastTriggeredRaw,
          lastTriggeredMs: lastTriggeredRaw ? new Date(lastTriggeredRaw).getTime() || 0 : 0,
        });
      }
      return records;
    }

    const areaOrderMap = new Map();
    Object.values(hass.areas || {}).forEach((areaEntry, idx) => {
      if (areaEntry?.area_id) {
        areaOrderMap.set(areaEntry.area_id, idx);
      }
    });

    const floorOrderMap = new Map();
    Object.values(hass.floors || {}).forEach((floorEntry, idx) => {
      if (floorEntry?.floor_id) {
        floorOrderMap.set(floorEntry.floor_id, idx);
      }
    });

    const records = [];

    for (const [entityId, stateObj] of Object.entries(hass.states)) {
      if (!entityId.startsWith("automation.") || excludedEntities.has(entityId)) {
        continue;
      }
      const entityEntry = hass.entities?.[entityId];
      if (
        entityEntry &&
        (entityEntry.hidden === true ||
          entityEntry.hidden_by != null ||
          entityEntry.disabled_by != null)
      ) {
        continue;
      }

      const areaId = entityEntry?.area_id || null;
      if (this._config.area_id && areaId !== this._config.area_id) {
        continue;
      }
      const areaEntry = areaId ? hass.areas?.[areaId] : null;
      const areaName = areaEntry?.name || "";
      const floorRank =
        areaEntry?.floor_id && floorOrderMap.has(areaEntry.floor_id)
          ? floorOrderMap.get(areaEntry.floor_id)
          : 999;
      const areaRank = areaId && areaOrderMap.has(areaId) ? areaOrderMap.get(areaId) : 999;

      const fullName = stateObj.attributes?.friendly_name || entityId;
      let shortName = fullName;
      if (areaName && fullName.toLowerCase().startsWith(areaName.toLowerCase())) {
        const stripped = fullName.slice(areaName.length).replace(/^[\s\-–:]+/, "").trim();
        if (stripped) {
          shortName = stripped.charAt(0).toUpperCase() + stripped.slice(1);
        }
      }

      const isOn = stateObj.state === "on";
      const runningCount = Math.max(0, Number(stateObj.attributes?.current || 0));
      const lastTriggeredRaw = stateObj.attributes?.last_triggered || null;
      const lastTriggeredMs = lastTriggeredRaw ? new Date(lastTriggeredRaw).getTime() || 0 : 0;

      records.push({
        entityId,
        name: fullName,
        shortName,
        areaId,
        areaName,
        floorRank,
        areaRank,
        icon: stateObj.attributes?.icon || "mdi:robot-outline",
        isOn,
        runningCount,
        lastTriggeredRaw,
        lastTriggeredMs,
      });
    }

    return records;
  }

  _computeSignature() {
    const language = resolveLanguage(this._config, this._hass);
    const records = this._collectAutomations();
    const digest = records
      .map((record) => `${record.entityId}:${record.isOn ? 1 : 0}:${record.runningCount}:${record.lastTriggeredMs}`)
      .sort()
      .join("|");
    return `${language}#${this._activeFilter}#${this._searchQuery}#${digest}`;
  }

  _buildResultsHtml(allRecords, language) {
    const normalizedQuery = this._searchQuery.trim().toLowerCase();
    const matchingRecords = normalizedQuery
      ? allRecords.filter(
          (record) =>
            record.name.toLowerCase().includes(normalizedQuery) ||
            record.areaName.toLowerCase().includes(normalizedQuery)
        )
      : allRecords;
    const runningAutomations = matchingRecords.filter((record) => record.runningCount > 0);

    const canToggleAutomations = canViewSystemAdmin(this._hass, this._config);
    const renderRow = (record, isAreaGrouped) => {
      const displayName = isAreaGrouped ? record.shortName : record.name;
      const timeText = formatLastTriggered(record.lastTriggeredRaw, language);
      const metaParts = [];
      if (!isAreaGrouped && record.areaName) {
        metaParts.push(record.areaName);
      }
      if (!record.isOn) {
        metaParts.push(translate("state.off", language));
      }
      metaParts.push(timeText);

      const runningBadgeHtml =
        record.runningCount > 0
          ? `<span class="running-badge">${escapeHtml(
              record.runningCount > 1
                ? translate("status.running_multi", language, { count: record.runningCount })
                : translate("status.running", language)
            )}</span>`
          : "";

      const rowRipple =
        record.runningCount > 0 ? `style="--mj-ripple-color:var(--success-color, #4caf50);"` : "";
      return `
        <div class="auto-row ${record.isOn ? "is-on" : "is-off"} ${record.runningCount > 0 ? "is-running" : ""}" data-entity-id="${escapeHtml(record.entityId)}" ${rowRipple}>
          <ha-ripple></ha-ripple>
          <span class="auto-icon">
            <ha-icon icon="${escapeHtml(record.runningCount > 0 ? "mdi:play-circle-outline" : record.icon)}"></ha-icon>
          </span>
          <div class="auto-info">
            <div class="auto-title-line">
              <span class="auto-name">${escapeHtml(displayName)}</span>
              ${runningBadgeHtml}
            </div>
            <span class="auto-meta">${escapeHtml(metaParts.join(" · "))}</span>
          </div>
          <ha-switch
            class="auto-switch"
            data-toggle-id="${escapeHtml(record.entityId)}"
            ${record.isOn ? "checked" : ""}
            ${canToggleAutomations ? "" : "disabled"}
            aria-label="${escapeHtml(record.name)}"
          ></ha-switch>
        </div>
      `;
    };

    if (this._activeFilter === "by_area" && !this._config.area_id) {
      if (matchingRecords.length === 0) {
        return `<div class="empty-state">${escapeHtml(translate("empty.none", language))}</div>`;
      }
      const sortedByArea = [...matchingRecords].sort(
        (recordA, recordB) =>
          recordA.floorRank - recordB.floorRank ||
          recordA.areaRank - recordB.areaRank ||
          recordB.runningCount - recordA.runningCount ||
          recordA.shortName.localeCompare(recordB.shortName)
      );
      const floorsByKey = new Map();
      let hasAssignedFloors = false;
      for (const record of sortedByArea) {
        const areaObj = record.areaId ? this._hass?.areas?.[record.areaId] : null;
        const floorObj = areaObj?.floor_id ? this._hass?.floors?.[areaObj.floor_id] : null;
        if (floorObj) {
          hasAssignedFloors = true;
        }
        const floorKey = floorObj?.floor_id || (record.areaId ? "__other_floor__" : "__house_floor__");
        if (!floorsByKey.has(floorKey)) {
          floorsByKey.set(floorKey, {
            floorId: floorObj?.floor_id || null,
            isHouseBucket: !record.areaId,
            floorTitle: floorObj
              ? floorObj.name
              : record.areaId
                ? translate("group.other_areas", language)
                : translate("group.house_and_system", language),
            floorIcon: floorObj
              ? resolveFloorIcon(floorObj)
              : record.areaId
                ? "mdi:home-group"
                : "mdi:robot-outline",
            areas: new Map(),
          });
        }
        const floorBucket = floorsByKey.get(floorKey);
        const groupKey = record.areaId || "__house__";
        if (!floorBucket.areas.has(groupKey)) {
          const areaIcon = areaObj?.icon || "mdi:home-outline";
          floorBucket.areas.set(groupKey, {
            title: record.areaName || translate("group.house_and_system", language),
            icon: record.areaId ? areaIcon : "mdi:home-group",
            isHouse: !record.areaId,
            items: [],
          });
        }
        floorBucket.areas.get(groupKey).items.push(record);
      }

      return Array.from(floorsByKey.values())
        .map((floorBucket) => {
          const floorHeaderHtml = hasAssignedFloors
            ? `<div class="floor-heading"><ha-icon icon="${escapeHtml(floorBucket.floorIcon)}"></ha-icon><span>${escapeHtml(floorBucket.floorTitle)}</span></div>`
            : "";
          const areaGroupsHtml = Array.from(floorBucket.areas.values())
            .map((group) => {
              const showAreaHeading = !(hasAssignedFloors && floorBucket.isHouseBucket && group.isHouse);
              return `
                <div class="area-group">
                  ${
                    showAreaHeading
                      ? `<div class="group-heading"><ha-icon icon="${escapeHtml(group.icon)}"></ha-icon><span>${escapeHtml(group.title)}</span></div>`
                      : ""
                  }
                  <div class="auto-grid">
                    ${group.items.map((record) => renderRow(record, true)).join("")}
                  </div>
                </div>
              `;
            })
            .join("");
          return `<div class="floor-section">${floorHeaderHtml}${areaGroupsHtml}</div>`;
        })
        .join("");
    }

    let visibleRecords = matchingRecords;
    if (this._activeFilter === "running") {
      visibleRecords = runningAutomations.sort(
        (recordA, recordB) =>
          recordB.runningCount - recordA.runningCount ||
          recordB.lastTriggeredMs - recordA.lastTriggeredMs
      );
    } else if (this._activeFilter === "disabled") {
      visibleRecords = matchingRecords
        .filter((record) => !record.isOn)
        .sort((recordA, recordB) => recordA.name.localeCompare(recordB.name));
    } else {
      visibleRecords = [...matchingRecords].sort(
        (recordA, recordB) =>
          recordB.runningCount - recordA.runningCount ||
          recordB.lastTriggeredMs - recordA.lastTriggeredMs ||
          recordA.name.localeCompare(recordB.name)
      );
    }

    if (visibleRecords.length === 0) {
      const emptyKey = this._activeFilter === "running" ? "empty.none_running" : "empty.none";
      return `<div class="empty-state">${escapeHtml(translate(emptyKey, language))}</div>`;
    }
    return `<div class="auto-grid">${visibleRecords.map((record) => renderRow(record, Boolean(this._config.area_id))).join("")}</div>`;
  }

  _bindResultEvents(language) {
    if (!this.shadowRoot) {
      return;
    }
    this.shadowRoot.querySelectorAll("ha-switch[data-toggle-id]").forEach((switchEl) => {
      switchEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
      });
      switchEl.addEventListener("change", (changeEvent) => {
        changeEvent.stopPropagation();
        if (!this._hass || !canViewSystemAdmin(this._hass, this._config)) {
          return;
        }
        const entityId = switchEl.getAttribute("data-toggle-id");
        const stateObj = this._hass.states?.[entityId];
        if (!entityId || !stateObj) {
          return;
        }
        const shouldTurnOn = Boolean(switchEl.checked);
        const turningOff = !shouldTurnOn;
        const displayName = stateObj.attributes?.friendly_name || entityId;
        triggerHaptic("light");
        void safeCallService(this._hass, "automation", turningOff ? "turn_off" : "turn_on", {
          entity_id: entityId,
        });
        this.dispatchEvent(
          new CustomEvent("hass-notification", {
            detail: {
              message: translate(turningOff ? "toast.turned_off" : "toast.turned_on", language, {
                name: displayName,
              }),
              duration: 3000,
            },
            bubbles: true,
            composed: true,
          })
        );
      });
    });

    this.shadowRoot.querySelectorAll(".auto-row").forEach((rowEl) => {
      rowEl.addEventListener("click", (clickEvent) => {
        if (clickEvent.target?.closest?.("ha-switch")) {
          return;
        }
        const entityId = rowEl.getAttribute("data-entity-id");
        if (entityId) {
          this.dispatchEvent(
            new CustomEvent("hass-more-info", {
              detail: { entityId },
              bubbles: true,
              composed: true,
            })
          );
        }
      });
    });
  }

  _renderResultsOnly() {
    const container = this.shadowRoot?.querySelector(".results-container");
    if (!container) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectAutomations();
    container.innerHTML = this._buildResultsHtml(allRecords, language);
    this._bindResultEvents(language);
  }

  _render() {
    if (!this.shadowRoot) {
      return;
    }

    const previousScrollLeft = this.shadowRoot.querySelector(".filter-strip")?.scrollLeft || 0;
    const previousInput = this.shadowRoot.getElementById("search-input");
    const wasSearchFocused = Boolean(previousInput && this.shadowRoot.activeElement === previousInput);
    const selectionStart = previousInput?.selectionStart ?? null;
    const selectionEnd = previousInput?.selectionEnd ?? null;

    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectAutomations();
    const totalRunningInstances = allRecords.reduce((sum, record) => sum + record.runningCount, 0);
    const disabledCount = allRecords.filter((record) => !record.isOn).length;
    const contentHtml = this._buildResultsHtml(allRecords, language);

    const hideEmpty = Boolean(this._config.hide_empty_filters);
    const filterChips = [
      ...(!this._config.area_id
        ? [{ key: "by_area", label: translate("filter.by_area", language), count: allRecords.length, tone: "", icon: "mdi:home-group" }]
        : []),
      { key: "recent", label: translate("filter.recent", language), count: allRecords.length, tone: "", icon: "mdi:history" },
      {
        key: "running",
        label: translate("filter.running", language),
        count: totalRunningInstances,
        tone: totalRunningInstances > 0 ? "running-active" : "",
        icon: "mdi:play-circle-outline",
      },
      ...(!hideEmpty || disabledCount > 0 || this._activeFilter === "disabled"
        ? [{ key: "disabled", label: translate("filter.disabled", language), count: disabledCount, tone: "", icon: "mdi:pause-circle-outline" }]
        : []),
    ];
    const hasMeaningfulFilterChips = filterChips.length > 1;
    const useCompactDropdown = Boolean(this._config.compact_filter_dropdown) && hasMeaningfulFilterChips;
    const activeAutoFilterChip = filterChips.find((chip) => chip.key === this._activeFilter) || filterChips[0];
    const shouldShowToolbar =
      this._config.show_filters !== false &&
      (hasMeaningfulFilterChips || !hideEmpty || allRecords.length > 4);

    const styleMarkup = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getMorphToolbarCss()}
        .results-container.filter-fade {
          animation: mjFadeIn 140ms var(--mj-ease-decelerate, ease-out);
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }
        ${getDropdownTriggerCss(".filter-dropdown-btn", {
          height: "34px",
          fontSize: "13px",
          fontWeight: "500",
        })}
        .filter-dropdown-btn:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .filter-dropdown-btn > ha-icon:first-of-type {
          color: var(--primary-color, #03a9f4);
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding: 1px 0;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        ${getStripOverflowFadeCss(".filter-strip")}
        ${getSearchToggleCss(".search-toggle")}
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
          contain: layout style;
        }
        ${getNativeRippleSurfaceCss(".search-toggle", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getFilterChipCss()}
        .filter-chip.running-active {
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
          color: var(--success-color, #4caf50);
          --ha-ripple-color: var(--success-color, #4caf50);
        }
        .filter-chip.active.running-active {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.5);
          color: var(--success-color, #4caf50);
        }
        .filter-chip.active.running-active .chip-count {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.24);
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .group-heading ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .auto-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 8px;
        }
        ${
          this._config.embedded
            ? ""
            : `
        @container (min-width: 640px) {
          .auto-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 1040px) {
          .auto-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }`
        }
        .auto-row {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: ${this._config.embedded ? "48px" : "56px"};
          padding: ${this._config.embedded ? "8px 10px" : "10px 12px"};
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: ${this._config.embedded ? "1px solid var(--divider-color, rgba(127, 127, 127, 0.14))" : "var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)))"};
          box-shadow: ${this._config.embedded ? "none" : "var(--ha-card-box-shadow, none)"};
          background: ${this._config.embedded ? "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05)" : "var(--ha-card-background, var(--card-background-color))"};
          cursor: pointer;
          min-width: 0;
          transition: background-color 140ms ease, border-color 160ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getInteractiveTileCss(".auto-row", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .auto-row.is-off {
          opacity: 0.72;
        }
        .auto-row.is-running {
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
        }
        .auto-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
        }
        .auto-row.is-running .auto-icon {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .auto-row.is-off .auto-icon {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .auto-icon ha-icon {
          --mdc-icon-size: 20px;
        }
        .auto-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .auto-title-line {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .auto-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .running-badge {
          font-size: 10px;
          font-weight: 600;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
          flex-shrink: 0;
        }
        .auto-meta {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .auto-switch {
          flex-shrink: 0;
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 20px 8px;
          text-align: center;
        }
        ${getReducedMotionCss()}
      </style>
    `;
    const isNarrowingFilter =
      this._activeFilter === "running" || this._activeFilter === "disabled";
    const activeFilterBadgeLabel = isNarrowingFilter ? activeAutoFilterChip?.label || "" : "";
    const bodyMarkup = `
      <div class="wrapper">
        ${
          shouldShowToolbar
            ? `
              <div class="mj-morph-toolbar ${this._searchOpen ? "is-search-open" : ""}" id="search-toolbar">
              <div class="toolbar-row mj-morph-filters">
                ${
                  useCompactDropdown
                    ? `
                      <button
                        type="button"
                        class="mj-dropdown-trigger filter-dropdown-btn"
                        id="auto-filter-dropdown"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${escapeHtml(activeAutoFilterChip.icon)}"></ha-icon>
                        <span class="mj-dropdown-label">${escapeHtml(activeAutoFilterChip.label)}</span>
                        <span class="mj-pill-count">${activeAutoFilterChip.count}</span>
                        <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `
                    : `
                      <div class="filter-strip">
                        ${
                          hasMeaningfulFilterChips
                            ? filterChips
                                .map((chip) =>
                                  renderFilterChipHtml({
                                    label: chip.label,
                                    count: chip.count,
                                    isActive: this._activeFilter === chip.key,
                                    extraClass: chip.tone,
                                    attrs: `data-filter="${chip.key}"`,
                                  })
                                )
                                .join("")
                            : ""
                        }
                      </div>
                    `
                }
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen || this._searchQuery ? "active" : ""}"
                  id="toggle-search"
                  aria-expanded="${this._searchOpen ? "true" : "false"}"
                  aria-label="${escapeHtml(translate("search.toggle", language))}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:magnify"></ha-icon>
                </button>
              </div>
              ${renderMorphSearchOverlayHtml({
                inputId: "search-input",
                backId: "close-search",
                clearId: "clear-search",
                filterPillId: "clear-active-filter",
                inputClass: "search-input",
                placeholder: translate("search.placeholder", language),
                value: this._searchQuery,
                backLabel: translate("search.close", language),
                clearLabel: translate("search.clear", language),
                activeFilterLabel: activeFilterBadgeLabel,
                clearFilterLabel: translate("search.clear_filter", language),
                isOpen: this._searchOpen,
              })}
              </div>
            `
            : ""
        }
        <div class="results-container ${this._animateNextResults ? "filter-fade" : ""}">${contentHtml}</div>
      </div>
    `;
    renderWithPersistentStyle(this.shadowRoot, "mj-automations-root", styleMarkup, bodyMarkup);
    this._animateNextResults = false;

    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    const filterStrip = this.shadowRoot.querySelector(".filter-strip");
    if (filterStrip) {
      if (previousScrollLeft > 0) {
        filterStrip.scrollLeft = previousScrollLeft;
      }
      this._stripOverflowCleanup = attachStripOverflowFade(filterStrip);
      if (previousScrollLeft > 0) {
        window.requestAnimationFrame(() => {
          filterStrip.scrollLeft = previousScrollLeft;
        });
      }
    }

    const autoDropdownBtn = this.shadowRoot.getElementById("auto-filter-dropdown");
    if (autoDropdownBtn) {
      autoDropdownBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        if (typeof this._closeFilterDropdown === "function") {
          const closeFn = this._closeFilterDropdown;
          this._closeFilterDropdown = null;
          closeFn();
          return;
        }
        triggerHaptic("selection");
        this._closeFilterDropdown = openTopLayerDropdownMenu({
          hostElement: this,
          triggerElement: autoDropdownBtn,
          align: "left",
          items: filterChips.map((chip) => ({
            value: chip.key,
            label: chip.label,
            icon: chip.icon,
            badge: String(chip.count),
          })),
          selectedValue: this._activeFilter,
          ariaLabel: translate("card.name", language),
          onSelect: (chosenKey) => {
            if (!chosenKey || chosenKey === this._activeFilter) {
              return;
            }
            triggerHaptic("selection");
            this._animateNextResults = true;
            this._activeFilter = chosenKey;
            this._writeStorage(FILTER_STORAGE_KEY, chosenKey);
            this._lastRenderSignature = "";
            this._render();
          },
          onClose: () => {
            this._closeFilterDropdown = null;
          },
        });
      });
    }

    this.shadowRoot.querySelectorAll(".filter-chip").forEach((chipEl) => {
      chipEl.addEventListener("click", () => {
        const nextFilter = chipEl.getAttribute("data-filter") || "recent";
        if (nextFilter !== this._activeFilter) {
          this._animateNextResults = true;
        }
        this._activeFilter = nextFilter;
        this._writeStorage(FILTER_STORAGE_KEY, nextFilter);
        this._lastRenderSignature = "";
        this._render();
      });
    });

    const syncSearchOpenState = (shouldFocus = false) => {
      const toolbarEl = this.shadowRoot?.getElementById("search-toolbar");
      const toggleBtn = this.shadowRoot?.getElementById("toggle-search");
      const currentNarrowing =
        this._activeFilter === "running" || this._activeFilter === "disabled";
      const currentChip = filterChips.find((chip) => chip.key === this._activeFilter);
      syncMorphToolbarState(toolbarEl, {
        isOpen: this._searchOpen,
        query: this._searchQuery,
        activeFilterLabel: currentNarrowing ? currentChip?.label || "" : "",
        shouldFocus,
        toggleBtn,
      });
    };

    const closeAndClearSearch = () => {
      const hadQuery = Boolean(this._searchQuery);
      this._searchQuery = "";
      this._searchOpen = false;
      syncSearchOpenState(false);
      if (hadQuery) {
        this._lastRenderSignature = this._computeSignature();
        this._renderResultsOnly();
      }
    };

    const searchToggleBtn = this.shadowRoot.getElementById("toggle-search");
    if (searchToggleBtn) {
      searchToggleBtn.addEventListener("click", () => {
        if (this._searchOpen) {
          closeAndClearSearch();
        } else {
          this._searchOpen = true;
          syncSearchOpenState(true);
        }
      });
    }

    this.shadowRoot.getElementById("close-search")?.addEventListener("click", () => {
      triggerHaptic("selection");
      closeAndClearSearch();
    });

    this.shadowRoot.getElementById("clear-active-filter")?.addEventListener("click", () => {
      if (this._activeFilter !== "running" && this._activeFilter !== "disabled") return;
      triggerHaptic("selection");
      this._activeFilter = "recent";
      this._writeStorage(FILTER_STORAGE_KEY, "recent");
      this._animateNextResults = true;
      this._lastRenderSignature = "";
      this._render();
    });

    const searchInput = this.shadowRoot.getElementById("search-input");
    if (searchInput) {
      if (wasSearchFocused && this._searchOpen) {
        searchInput.focus({ preventScroll: true });
        if (selectionStart !== null && selectionEnd !== null) {
          try {
            searchInput.setSelectionRange(selectionStart, selectionEnd);
          } catch {
            // Ignore selection errors on unsupported input types.
          }
        }
      }
      searchInput.addEventListener("input", () => {
        this._searchQuery = searchInput.value || "";
        syncSearchOpenState(false);
        this._lastRenderSignature = this._computeSignature();
        this._renderResultsOnly();
      });
      searchInput.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Escape") {
          closeAndClearSearch();
        }
      });
    }

    const clearSearchBtn = this.shadowRoot.getElementById("clear-search");
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        if (this._searchQuery) {
          this._searchQuery = "";
          syncSearchOpenState(true);
          this._lastRenderSignature = this._computeSignature();
          this._renderResultsOnly();
        } else {
          closeAndClearSearch();
        }
      });
    }

    this._bindResultEvents(language);
  }
}

if (!customElements.get("mj-automations-card")) {
  customElements.define("mj-automations-card", MjAutomationsCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-automations-card")) {
  window.customCards.push({
    type: "mj-automations-card",
    name: "MJ Automations card",
    description:
      "Native filterable automations directory with area grouping, active running counter, and last-run times.",
    preview: true,
  });
}
