/**
 * MJ Automations Card (v19)
 * Native Home Assistant automations directory with:
 * - Live active-running counter (attributes.current > 0) and green Running filter + row badge.
 * - Area grouping following Home Assistant's exact Floor -> Area registry order (+ House & system).
 * - Exact clock timestamp + relative last-triggered duration ("12:44 · 2m ago").
 * - 1-tap toggle with native HA toast feedback and 1-tap more-info / traces.
 */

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
    "search.clear": "Clear search",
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
    "search.clear": "Ryd søgning",
    "editor.show_filters": "Vis filtre",
  },
};

const FILTER_STORAGE_KEY = "mj_automations_filter_v3";

function resolveFloorIcon(floorEntry) {
  if (floorEntry?.icon) {
    return floorEntry.icon;
  }
  const level = floorEntry?.level;
  if (level === null || level === undefined) {
    return "mdi:home-floor-a";
  }
  const numericLevel = Number(level);
  if (Number.isNaN(numericLevel)) {
    return "mdi:home-floor-a";
  }
  if (numericLevel === -1) {
    return "mdi:home-floor-negative-1";
  }
  if (numericLevel < -1) {
    return "mdi:home-floor-b";
  }
  if (numericLevel >= 0 && numericLevel <= 3) {
    return `mdi:home-floor-${numericLevel}`;
  }
  return "mdi:home-floor-a";
}

function resolveLanguage(config, hass) {
  const rawLanguage = config?.language || hass?.locale?.language || hass?.language || "en";
  return String(rawLanguage).split("-")[0].toLowerCase();
}

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function escapeHtml(rawText) {
  return String(rawText ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function triggerHaptic(hapticType = "light") {
  try {
    window.dispatchEvent(new CustomEvent("haptic", { detail: hapticType }));
  } catch {
    // Ignore when haptic bridge is unavailable.
  }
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
    this._activeFilter = this._readStorage(FILTER_STORAGE_KEY, "by_area");
    this._searchOpen = false;
    this._searchQuery = "";
    this._lastRenderSignature = "";
    this._hassThrottleTimer = null;
    this._clockTimer = null;
  }

  connectedCallback() {
    if (this._clockTimer === null) {
      this._clockTimer = window.setInterval(() => {
        if (this._hass && this.isConnected) {
          this._renderResultsOnly();
        }
      }, 30000);
    }
  }

  disconnectedCallback() {
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._clockTimer !== null) {
      window.clearInterval(this._clockTimer);
      this._clockTimer = null;
    }
  }

  _readStorage(key, fallback) {
    try {
      return window.localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  _writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors.
    }
  }

  static getConfigForm() {
    return {
      schema: [{ name: "show_filters", selector: { boolean: {} } }],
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
      show_filters: true,
      excluded_entities: [],
      ...(config || {}),
    };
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
    return `${language}#${this._activeFilter}#${this._searchOpen ? 1 : 0}#${this._searchQuery}#${digest}`;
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

      return `
        <div class="auto-row ${record.isOn ? "is-on" : "is-off"} ${record.runningCount > 0 ? "is-running" : ""}" data-entity-id="${escapeHtml(record.entityId)}">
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
          <button
            type="button"
            class="toggle-pill ${record.isOn ? "on" : "off"}"
            data-toggle-id="${escapeHtml(record.entityId)}"
            aria-pressed="${record.isOn ? "true" : "false"}"
            aria-label="${escapeHtml(record.name)}"
          >
            <span class="toggle-knob"></span>
          </button>
        </div>
      `;
    };

    if (this._activeFilter === "by_area") {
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
    return `<div class="auto-grid">${visibleRecords.map((record) => renderRow(record, false)).join("")}</div>`;
  }

  _bindResultEvents(language) {
    if (!this.shadowRoot) {
      return;
    }
    this.shadowRoot.querySelectorAll(".toggle-pill").forEach((toggleEl) => {
      toggleEl.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        if (!this._hass) {
          return;
        }
        const entityId = toggleEl.getAttribute("data-toggle-id");
        const stateObj = this._hass.states?.[entityId];
        if (!entityId || !stateObj) {
          return;
        }
        const turningOff = stateObj.state === "on";
        const displayName = stateObj.attributes?.friendly_name || entityId;
        triggerHaptic("light");
        this._hass.callService("automation", turningOff ? "turn_off" : "turn_on", {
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
      rowEl.addEventListener("click", () => {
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

    const filterChips = [
      { key: "by_area", label: translate("filter.by_area", language), count: allRecords.length, tone: "" },
      { key: "recent", label: translate("filter.recent", language), count: allRecords.length, tone: "" },
      {
        key: "running",
        label: translate("filter.running", language),
        count: totalRunningInstances,
        tone: totalRunningInstances > 0 ? "running-active" : "",
      },
      { key: "disabled", label: translate("filter.disabled", language), count: disabledCount, tone: "" },
    ];

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .toolbar-row {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .filter-strip {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding-bottom: 2px;
        }
        .filter-strip::-webkit-scrollbar {
          display: none;
        }
        .filter-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .filter-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .filter-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .search-toggle {
          appearance: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .search-toggle.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .search-toggle ha-icon {
          --mdc-icon-size: 18px;
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.25)));
          background: var(--ha-card-background, var(--card-background-color));
        }
        .search-bar ha-icon {
          --mdc-icon-size: 18px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 14px;
          outline: none;
        }
        .search-clear {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          padding: 2px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .filter-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 34px;
          padding: 0 13px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          -webkit-tap-highlight-color: transparent;
        }
        .filter-chip.running-active {
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
          color: var(--success-color, #4caf50);
        }
        .filter-chip.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
        .filter-chip.active.running-active {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.5);
          color: var(--success-color, #4caf50);
        }
        .chip-count {
          font-size: 11px;
          opacity: 0.8;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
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
          padding: 4px 2px 0;
          --mdc-icon-size: 20px;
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
          padding: 4px 2px 2px;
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
        @container (min-width: 640px) {
          .auto-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 1040px) {
          .auto-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .auto-row {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 58px;
          padding: 10px 14px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          cursor: pointer;
          min-width: 0;
          transition: filter 120ms ease, border-color 160ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .auto-row:hover {
          filter: brightness(1.06);
        }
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
        .toggle-pill {
          appearance: none;
          border: none;
          width: 40px;
          height: 24px;
          border-radius: 999px;
          padding: 3px;
          box-sizing: border-box;
          display: inline-flex;
          align-items: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background-color 160ms ease;
        }
        .toggle-pill.on {
          background: var(--primary-color, #03a9f4);
          justify-content: flex-end;
        }
        .toggle-pill.off {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.28);
          justify-content: flex-start;
        }
        .toggle-knob {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        }
        .empty-state {
          font-size: 14px;
          color: var(--secondary-text-color);
          padding: 20px 8px;
          text-align: center;
        }
      </style>
      <div class="wrapper">
        ${
          this._config.show_filters !== false
            ? `
              <div class="toolbar-row">
                <div class="filter-strip">
                  ${filterChips
                    .map(
                      (chip) => `
                        <button type="button" class="filter-chip ${chip.tone} ${this._activeFilter === chip.key ? "active" : ""}" data-filter="${chip.key}">
                          <span>${escapeHtml(chip.label)}</span>
                          <span class="chip-count">${chip.count}</span>
                        </button>
                      `
                    )
                    .join("")}
                </div>
                <button
                  type="button"
                  class="search-toggle ${this._searchOpen || this._searchQuery ? "active" : ""}"
                  id="toggle-search"
                  aria-label="${escapeHtml(translate("search.toggle", language))}"
                >
                  <ha-icon icon="mdi:magnify"></ha-icon>
                </button>
              </div>
              ${
                this._searchOpen
                  ? `
                    <div class="search-bar">
                      <ha-icon icon="mdi:magnify"></ha-icon>
                      <input
                        type="search"
                        class="search-input"
                        id="search-input"
                        value="${escapeHtml(this._searchQuery)}"
                        placeholder="${escapeHtml(translate("search.placeholder", language))}"
                      />
                      <button type="button" class="search-clear" id="clear-search" aria-label="${escapeHtml(translate("search.clear", language))}">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `
                  : ""
              }
            `
            : ""
        }
        <div class="results-container">${contentHtml}</div>
      </div>
    `;

    const filterStrip = this.shadowRoot.querySelector(".filter-strip");
    if (filterStrip) {
      if (previousScrollLeft > 0) {
        filterStrip.scrollLeft = previousScrollLeft;
      }
      const syncOverflowFade = () => {
        const hasMoreLeft = filterStrip.scrollLeft > 4;
        const hasMoreRight =
          filterStrip.scrollLeft + filterStrip.clientWidth < filterStrip.scrollWidth - 4;
        filterStrip.classList.toggle("has-more-left", hasMoreLeft);
        filterStrip.classList.toggle("has-more-right", hasMoreRight);
      };
      filterStrip.addEventListener("scroll", syncOverflowFade, { passive: true });
      if (typeof ResizeObserver === "function") {
        new ResizeObserver(syncOverflowFade).observe(filterStrip);
      }
      window.requestAnimationFrame(() => {
        if (previousScrollLeft > 0) {
          filterStrip.scrollLeft = previousScrollLeft;
        }
        syncOverflowFade();
      });
    }

    this.shadowRoot.querySelectorAll(".filter-chip").forEach((chipEl) => {
      chipEl.addEventListener("click", () => {
        const nextFilter = chipEl.getAttribute("data-filter") || "recent";
        this._activeFilter = nextFilter;
        this._writeStorage(FILTER_STORAGE_KEY, nextFilter);
        this._lastRenderSignature = "";
        this._render();
      });
    });

    const searchToggleBtn = this.shadowRoot.getElementById("toggle-search");
    if (searchToggleBtn) {
      searchToggleBtn.addEventListener("click", () => {
        this._searchOpen = !this._searchOpen;
        if (!this._searchOpen) {
          this._searchQuery = "";
        }
        this._lastRenderSignature = "";
        this._render();
        if (this._searchOpen) {
          this.shadowRoot.getElementById("search-input")?.focus();
        }
      });
    }

    const searchInput = this.shadowRoot.getElementById("search-input");
    if (searchInput) {
      if (wasSearchFocused) {
        searchInput.focus();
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
        this._lastRenderSignature = this._computeSignature();
        this._renderResultsOnly();
      });
      searchInput.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Escape") {
          this._searchQuery = "";
          this._searchOpen = false;
          this._lastRenderSignature = "";
          this._render();
        }
      });
    }

    const clearSearchBtn = this.shadowRoot.getElementById("clear-search");
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        if (this._searchQuery) {
          this._searchQuery = "";
          const inputEl = this.shadowRoot.getElementById("search-input");
          if (inputEl) {
            inputEl.value = "";
            inputEl.focus();
          }
          this._lastRenderSignature = this._computeSignature();
          this._renderResultsOnly();
        } else {
          this._searchOpen = false;
          this._lastRenderSignature = "";
          this._render();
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
