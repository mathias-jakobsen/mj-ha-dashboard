/**
 * Feature-rich Home Assistant custom entity search, multi-facet filter, and inline
 * configuration UI mounted inside the "+ Add" dialog for Home header chips and Right now.
 *
 * Updates search results in-place so the search input never loses focus or jumps scroll,
 * supports native `<ha-icon-picker>` with clean fallback, and renders live visual previews.
 */

import {
  HA_FONT_FAMILY,
  getDropdownTriggerCss,
  getNativeRippleSurfaceCss,
} from "./card_styles.js";
import { renderBentoTileInnerHtml } from "./bento_renderers.js";
import { getBentoWidgetsCss, normalizeBentoSize } from "./bento_widgets.js";
import {
  CUSTOM_ENTITY_COLORS,
  CUSTOM_ENTITY_COLOR_TOKENS,
  evaluateCustomEntityActive,
  formatCustomEntityState,
  getEntityDomain,
  isRunnableDomain,
  isToggleableDomain,
  queryCustomEntityCandidates,
  resolveCustomEntityAction,
  resolveCustomEntityAreaId,
  resolveCustomEntityCapabilities,
  resolveCustomEntityDefaults,
  resolveCustomEntityIcon,
} from "./custom_entities.js";
import {
  ensureEntityHistorySparklinesCached,
  getCachedEntityHistorySparkline,
} from "../../strategy/helpers/entity_history.js";
import {
  escapeHtml,
  openTopLayerDropdownMenu,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./ui_helpers.js";

const PREVIEW_BENTO_SIZES = ["1x1", "2x1", "1x2", "2x2"];
const SAVABLE_TILE_SIZES = ["auto", "1x1", "2x1", "1x2", "2x2"];
const RULE_OPERATOR_OPTIONS = [
  { value: "smart", key: "config.rule_smart", icon: "mdi:auto-fix" },
  { value: "equals", key: "config.rule_equals", icon: "mdi:equal" },
  { value: "not_equals", key: "config.rule_not_equals", icon: "mdi:not-equal-variant" },
  { value: "above", key: "config.rule_above", icon: "mdi:greater-than" },
  { value: "below", key: "config.rule_below", icon: "mdi:less-than" },
];

function buildCalmFallbackPreviewTrend(hass, entityId) {
  const stateObj = hass?.states?.[entityId];
  const numericValue = Number(stateObj?.state);
  const unit = String(stateObj?.attributes?.unit_of_measurement || "").trim();
  const points = Number.isFinite(numericValue)
    ? [-0.45, -0.3, -0.35, -0.1, 0.05, 0.2, 0.12, 0].map((ratio) => {
        const span = Math.max(Math.abs(numericValue) * 0.04, 0.5);
        return Number((numericValue + span * ratio).toFixed(2));
      })
    : [48, 50, 49, 52, 51, 53, 52, 54];
  const min = Math.min(...points);
  const max = Math.max(...points);
  return {
    points,
    min,
    max,
    unit,
    spanLabel: "24h",
  };
}

const PAGE_SIZE = 50;

const QUICK_FALLBACK_ICONS = [
  "mdi:star-outline",
  "mdi:flash",
  "mdi:washing-machine",
  "mdi:dishwasher",
  "mdi:trash-can-outline",
  "mdi:mailbox-outline",
  "mdi:printer-3d",
  "mdi:pool",
  "mdi:heat-pump-outline",
  "mdi:wifi",
  "mdi:home-outline",
  "mdi:bell-outline",
];

const PICKER_TRANSLATIONS = {
  en: {
    "search.placeholder": "Search by name, entity ID, area, device, or state...",
    "search.clear": "Clear search",
    "filter.area_all": "All areas",
    "filter.area_unassigned": "No area",
    "filter.label_all": "All labels",
    "filter.show_hidden": "Show hidden & diagnostic",
    "filter.reset": "Reset filters",
    "results.count_one": "1 matching entity",
    "results.count_many": "{count} matching entities",
    "results.empty": "No entities match your search and filters.",
    "results.load_more": "Show more ({remaining} left)",
    "results.added": "Added",
    "results.add": "Add",
    "results.edit": "Edit",
    "domain.all": "All",
    "domain.sensor": "Sensors",
    "domain.binary_sensor": "Binary",
    "domain.switch": "Switches",
    "domain.light": "Lights",
    "domain.automation_scene": "Scenes & scripts",
    "domain.helper": "Helpers",
    "domain.climate_fan": "Climate & fans",
    "domain.cover_lock": "Covers & locks",
    "domain.media": "Media & cameras",
    "domain.other": "Other",
    "config.back": "Back to search",
    "config.preview": "Preview",
    "config.name": "Display name",
    "config.name_placeholder": "Automatic from entity",
    "config.icon": "Icon",
    "config.icon_placeholder": "e.g. mdi:washing-machine",
    "config.color": "Accent color",
    "config.visibility": "Visibility",
    "config.vis_always": "Always visible",
    "config.vis_when_active": "Only when active",
    "config.rule": "Active condition",
    "config.rule_smart": "Smart automatic",
    "config.rule_equals": "Equals",
    "config.rule_not_equals": "Not equals",
    "config.rule_above": "Above",
    "config.rule_below": "Below",
    "config.rule_value_placeholder": "Value (e.g. running or 50)",
    "config.tap_action": "Tap action",
    "config.action_smart": "Smart default",
    "config.action_more_info": "More info",
    "config.action_toggle": "Toggle",
    "config.action_run": "Run",
    "config.tile_size": "Tile size",
    "config.size_auto": "Auto",
    "config.save_add": "Add entity",
    "config.save_update": "Save changes",
    "config.remove": "Remove",
  },
  da: {
    "search.placeholder": "Søg efter navn, entity ID, område, enhed eller tilstand...",
    "search.clear": "Ryd søgning",
    "filter.area_all": "Alle områder",
    "filter.area_unassigned": "Intet område",
    "filter.label_all": "Alle etiketter",
    "filter.show_hidden": "Vis skjulte og diagnostik",
    "filter.reset": "Nulstil filtre",
    "results.count_one": "1 matchende entitet",
    "results.count_many": "{count} matchende entiteter",
    "results.empty": "Ingen entiteter matcher din søgning og dine filtre.",
    "results.load_more": "Vis flere ({remaining} tilbage)",
    "results.added": "Tilføjet",
    "results.add": "Tilføj",
    "results.edit": "Redigér",
    "domain.all": "Alle",
    "domain.sensor": "Sensorer",
    "domain.binary_sensor": "Binære",
    "domain.switch": "Kontakter",
    "domain.light": "Lys",
    "domain.automation_scene": "Scener & scripts",
    "domain.helper": "Hjælpere",
    "domain.climate_fan": "Klima & blæsere",
    "domain.cover_lock": "Gardiner & låse",
    "domain.media": "Medier & kameraer",
    "domain.other": "Andet",
    "config.back": "Tilbage til søgning",
    "config.preview": "Forhåndsvisning",
    "config.name": "Visningsnavn",
    "config.name_placeholder": "Automatisk fra entitet",
    "config.icon": "Ikon",
    "config.icon_placeholder": "f.eks. mdi:washing-machine",
    "config.color": "Accentfarve",
    "config.visibility": "Synlighed",
    "config.vis_always": "Altid synlig",
    "config.vis_when_active": "Kun når aktiv",
    "config.rule": "Aktiv-betingelse",
    "config.rule_smart": "Automatisk smart",
    "config.rule_equals": "Er lig med",
    "config.rule_not_equals": "Ikke lig med",
    "config.rule_above": "Over",
    "config.rule_below": "Under",
    "config.rule_value_placeholder": "Værdi (f.eks. running eller 50)",
    "config.tap_action": "Tryk-handling",
    "config.action_smart": "Smart standard",
    "config.action_more_info": "Mere info",
    "config.action_toggle": "Skift tilstand",
    "config.action_run": "Kør",
    "config.tile_size": "Flisestørrelse",
    "config.size_auto": "Auto",
    "config.save_add": "Tilføj entitet",
    "config.save_update": "Gem ændringer",
    "config.remove": "Fjern",
  },
};

function translatePicker(key, language, vars = {}) {
  const lang = String(language || "en").toLowerCase().startsWith("da") ? "da" : "en";
  let text = PICKER_TRANSLATIONS[lang]?.[key] || PICKER_TRANSLATIONS.en[key] || key;
  for (const [varKey, varVal] of Object.entries(vars)) {
    text = text.replace(`{${varKey}}`, String(varVal));
  }
  return text;
}

export function getCustomEntityPickerCss() {
  return `
    .cep-root {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-family: ${HA_FONT_FAMILY};
    }
    .cep-search-box {
      position: relative;
      display: flex;
      align-items: center;
      height: 40px;
      padding: 0 10px 0 12px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.07);
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      gap: 8px;
      box-sizing: border-box;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .cep-search-box:focus-within {
      border-color: var(--primary-color, #03a9f4);
      background: var(--ha-card-background, var(--card-background-color, transparent));
    }
    .cep-search-icon {
      color: var(--secondary-text-color);
      --mdc-icon-size: 18px;
      flex-shrink: 0;
    }
    .cep-search-input {
      flex: 1 1 auto;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 13.5px;
      padding: 0;
    }
    .cep-search-input::placeholder {
      color: var(--secondary-text-color);
      opacity: 0.85;
    }
    .cep-clear-btn {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      --mdc-icon-size: 16px;
      flex-shrink: 0;
    }
    .cep-clear-btn[hidden] {
      display: none;
    }
    .cep-domain-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
      -webkit-overflow-scrolling: touch;
    }
    .cep-domain-strip::-webkit-scrollbar {
      display: none;
    }
    .cep-filter-chip {
      position: relative;
      overflow: hidden;
      appearance: none;
      height: 30px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
      color: var(--secondary-text-color);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      flex-shrink: 0;
      cursor: pointer;
      --mdc-icon-size: 15px;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    }
    ${getNativeRippleSurfaceCss(".cep-filter-chip", { hoverOpacity: "0.06", pressedOpacity: "0.14", includePosition: false })}
    .cep-filter-chip.is-active {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
      color: var(--primary-color, #03a9f4);
      font-weight: 600;
    }
    .cep-chip-count {
      font-size: 11px;
      opacity: 0.78;
      font-variant-numeric: tabular-nums;
    }
    .cep-facets-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    ${getDropdownTriggerCss(".cep-dropdown-btn", { height: "32px", fontSize: "12px", fontWeight: "500" })}
    .cep-meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-height: 22px;
      padding: 0 2px;
    }
    .cep-results-count {
      font-size: 12px;
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .cep-reset-link {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--primary-color, #03a9f4);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      padding: 2px 4px;
    }
    .cep-results-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .cep-entity-row {
      position: relative;
      overflow: hidden;
      appearance: none;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 54px;
      padding: 7px 10px;
      box-sizing: border-box;
      border-radius: 14px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
      color: var(--primary-text-color);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      transition: transform 90ms ease;
    }
    ${getNativeRippleSurfaceCss(".cep-entity-row", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
    .cep-entity-row:active {
      transform: scale(0.985);
    }
    .cep-entity-row.is-added {
      border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.35);
      background: rgba(var(--rgb-success-color, 76, 175, 80), 0.06);
    }
    .cep-entity-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
      color: var(--primary-text-color);
      --mdc-icon-size: 19px;
    }
    .cep-entity-text {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .cep-entity-name {
      font-size: 13.5px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cep-entity-sub {
      font-size: 11.5px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cep-entity-right {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .cep-state-pill {
      max-width: 96px;
      padding: 3px 8px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 500;
      color: var(--secondary-text-color);
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-variant-numeric: tabular-nums;
    }
    .cep-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: 26px;
      padding: 0 9px 0 7px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      --mdc-icon-size: 14px;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
    }
    .cep-status-pill.is-added {
      background: rgba(var(--rgb-success-color, 76, 175, 80), 0.16);
      color: var(--success-color, #4caf50);
    }
    .cep-load-more {
      appearance: none;
      width: 100%;
      height: 38px;
      margin-top: 4px;
      border-radius: 12px;
      border: 1px dashed var(--divider-color, rgba(127, 127, 127, 0.3));
      background: transparent;
      color: var(--primary-color, #03a9f4);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    /* Inline configurator */
    .cep-config {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .cep-config-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .cep-back-btn {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--primary-color, #03a9f4);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 6px 4px 0;
      cursor: pointer;
      --mdc-icon-size: 18px;
    }
    .cep-entity-id-tag {
      font-size: 11.5px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 240px;
    }
    .cep-preview-box {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px;
      border-radius: 14px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
    }
    .cep-preview-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .cep-preview-label {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--secondary-text-color);
    }
    .cep-preview-size-switcher {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
    }
    .cep-preview-size-switcher .mj-tab-indicator {
      position: absolute;
      top: 2px;
      bottom: 2px;
      left: 0;
      border-radius: 999px;
      background: var(--ha-card-background, var(--card-background-color, #fff));
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
      pointer-events: none;
      z-index: 0;
      opacity: 0;
      transition:
        transform 200ms cubic-bezier(0.2, 0, 0, 1),
        width 200ms cubic-bezier(0.2, 0, 0, 1),
        opacity 120ms ease;
    }
    .cep-preview-size-switcher .mj-tab-indicator.is-ready {
      opacity: 1;
    }
    .cep-preview-size-switcher .mj-tab-indicator.no-anim {
      transition: none !important;
    }
    .cep-preview-size-btn {
      position: relative;
      z-index: 1;
      appearance: none;
      border: none;
      height: 24px;
      min-width: 34px;
      padding: 0 8px;
      border-radius: 999px;
      background: transparent;
      color: var(--secondary-text-color);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease;
    }
    .cep-preview-size-btn.active {
      color: var(--primary-color, #03a9f4);
    }
    .cep-preview-size-switcher:not(.has-indicator) .cep-preview-size-btn.active {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
    }
    .cep-preview-bento-grid {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 136px;
      box-sizing: border-box;
      container-type: inline-size;
    }
    @media (max-width: 599px) {
      .cep-preview-bento-grid {
        height: 118px;
      }
    }
    .cep-preview-bento-tile {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      min-height: 56px;
      padding: 10px 12px;
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--ha-card-background, var(--card-background-color));
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
      color: var(--primary-text-color);
      text-align: left;
      pointer-events: none;
      user-select: none;
      flex: 0 0 auto;
    }
    .cep-preview-bento-tile .tile-icon-badge {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      --mdc-icon-size: 20px;
      --ha-icon-display: block;
      font-size: 0;
      line-height: 0;
    }
    .cep-preview-bento-tile .tile-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1 1 auto;
      gap: 2px;
    }
    .cep-preview-bento-tile .grid-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 1.22;
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cep-preview-bento-tile .grid-subtitle {
      font-size: 12px;
      font-weight: 400;
      line-height: 1.25;
      color: var(--secondary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cep-preview-bento-tile.bento-tinted {
      background: linear-gradient(
          180deg,
          color-mix(in srgb, var(--bento-accent-bg, transparent) 55%, transparent) 0%,
          transparent 70%
        ),
        var(--ha-card-background, var(--card-background-color));
    }
    ${getBentoWidgetsCss({
      tileSelector: ".cep-preview-bento-tile",
      desktopTallMinHeight: "120px",
      mobileTallMinHeight: "104px",
    })}
    .cep-preview-bento-tile.bento-1x1,
    .cep-preview-bento-tile.bento-1x2 {
      width: calc((100% - 8px) / 2);
    }
    .cep-preview-bento-tile.bento-2x1,
    .cep-preview-bento-tile.bento-2x2 {
      width: 100%;
    }
    .cep-preview-bento-tile.bento-1x1,
    .cep-preview-bento-tile.bento-2x1 {
      height: 56px;
    }
    .cep-preview-bento-tile.bento-1x2,
    .cep-preview-bento-tile.bento-2x2 {
      height: 100%;
    }
    .cep-preview-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 36px;
      padding: 0 13px 0 8px;
      width: fit-content;
      max-width: 100%;
      border-radius: 999px;
      background: var(--ha-card-background, var(--card-background-color));
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      --mdc-icon-size: 18px;
    }
    .cep-preview-tile {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 10px 12px;
      border-radius: 14px;
      background: var(--ha-card-background, var(--card-background-color));
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
    }
    .cep-preview-badge {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      --mdc-icon-size: 20px;
    }
    .cep-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .cep-field-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary-text-color);
    }
    .cep-field ha-textfield,
    .cep-field ha-icon-picker {
      display: block;
      width: 100%;
    }
    .cep-input {
      width: 100%;
      height: 56px;
      padding: 0 16px;
      box-sizing: border-box;
      border-radius: 4px 4px 0 0;
      border: none;
      border-bottom: 1px solid var(--mdc-text-field-idle-line-color, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.38));
      background: var(--mdc-text-field-fill-color, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06));
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 14px;
      outline: none;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .cep-input:disabled {
      opacity: 0.48;
      cursor: not-allowed;
    }
    .cep-input:focus-visible {
      border-bottom: 2px solid var(--primary-color, #03a9f4);
      outline: none;
    }
    .cep-rule-dropdown-btn {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      height: 56px;
      padding: 0 14px 0 16px;
      box-sizing: border-box;
      justify-content: space-between;
      border-radius: 4px 4px 0 0;
      background: var(--mdc-text-field-fill-color, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06));
      border: none;
      border-bottom: 1px solid var(--mdc-text-field-idle-line-color, rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.38));
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 14px;
      font-weight: 400;
      box-shadow: none;
      cursor: pointer;
      transition: background-color 140ms ease, border-color 140ms ease;
    }
    .cep-rule-dropdown-btn .mj-dropdown-label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: left;
    }
    .cep-rule-dropdown-btn .mj-dropdown-chevron {
      --mdc-icon-size: 18px;
      color: var(--secondary-text-color);
      flex-shrink: 0;
      transition: transform 160ms ease;
    }
    .cep-rule-dropdown-btn:hover {
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.09);
    }
    .cep-rule-dropdown-btn.is-open {
      border-bottom: 2px solid var(--primary-color, #03a9f4);
    }
    .cep-rule-dropdown-btn.is-open .mj-dropdown-chevron {
      transform: rotate(180deg);
    }
    ${getNativeRippleSurfaceCss(
      ".cep-back-btn, .cep-preview-size-btn, .cep-seg-btn, .cep-color-swatch, .cep-icon-quick-btn, .cep-danger-btn, .cep-primary-btn, .cep-load-more, .cep-dropdown-btn, .cep-rule-dropdown-btn",
      { hoverOpacity: "0.08", pressedOpacity: "0.16" }
    )}
    .cep-primary-btn {
      --ha-ripple-color: var(--text-primary-color, #fff);
    }
    .cep-danger-btn {
      --ha-ripple-color: var(--error-color, #f44336);
    }
    .cep-back-btn:focus,
    .cep-preview-size-btn:focus,
    .cep-seg-btn:focus,
    .cep-color-swatch:focus,
    .cep-icon-quick-btn:focus,
    .cep-danger-btn:focus,
    .cep-primary-btn:focus,
    .cep-load-more:focus,
    .cep-dropdown-btn:focus,
    .cep-rule-dropdown-btn:focus {
      outline: none;
    }
    .cep-back-btn:focus-visible,
    .cep-preview-size-btn:focus-visible,
    .cep-seg-btn:focus-visible,
    .cep-color-swatch:focus-visible,
    .cep-icon-quick-btn:focus-visible,
    .cep-danger-btn:focus-visible,
    .cep-primary-btn:focus-visible,
    .cep-load-more:focus-visible,
    .cep-dropdown-btn:focus-visible,
    .cep-rule-dropdown-btn:focus-visible {
      outline: none;
      box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
    }
    .cep-icon-fallback-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .cep-icon-quick-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .cep-icon-quick-btn {
      appearance: none;
      width: 32px;
      height: 32px;
      border-radius: 9px;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
      color: var(--primary-text-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      --mdc-icon-size: 17px;
    }
    .cep-icon-quick-btn.is-active {
      border-color: var(--primary-color, #03a9f4);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
    }
    .cep-color-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .cep-color-swatch {
      appearance: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      --mdc-icon-size: 15px;
    }
    .cep-color-swatch.is-active {
      border-color: var(--primary-text-color);
      transform: scale(1.08);
    }
    .cep-seg-row {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .cep-seg-btn {
      appearance: none;
      flex: 1 1 auto;
      min-height: 34px;
      padding: 0 10px;
      border-radius: 10px;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
      color: var(--secondary-text-color);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
    }
    .cep-seg-btn.is-active {
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.5);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      font-weight: 600;
    }
    .cep-rule-grid {
      display: grid;
      grid-template-columns: minmax(120px, 0.9fr) minmax(0, 1.1fr);
      gap: 8px;
    }
    .cep-config-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 4px;
    }
    .cep-primary-btn {
      appearance: none;
      flex: 1 1 auto;
      height: 40px;
      padding: 0 16px;
      border-radius: 999px;
      border: none;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .cep-danger-btn {
      appearance: none;
      height: 40px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid rgba(var(--rgb-error-color, 244, 67, 54), 0.35);
      background: rgba(var(--rgb-error-color, 244, 67, 54), 0.1);
      color: var(--error-color, #f44336);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
  `;
}

/**
 * Mounts the interactive custom entity search, multi-facet filter, and inline configurator
 * inside a dedicated container element.
 *
 * @param {Object} params - Picker mount configuration.
 * @returns {() => void} Cleanup callback removing open dropdown popovers.
 */
export function mountCustomEntityPicker({
  container,
  hostElement,
  hass,
  language = "en",
  mode = "right_now",
  getExistingRecords,
  getInitialTileSize,
  initialEditEntityId = "",
  persistedState = null,
  onSaveRecord,
  onRemoveRecord,
}) {
  if (!container) {
    return () => {};
  }

  let isDisposed = false;
  let activeDropdownCleanup = null;
  const closeActiveDropdown = () => {
    if (typeof activeDropdownCleanup === "function") {
      activeDropdownCleanup();
      activeDropdownCleanup = null;
    }
  };
  const cleanupAll = () => {
    isDisposed = true;
    closeActiveDropdown();
  };

  const resolveSavedTileSize = (entityId) => {
    if (mode === "badges" || typeof getInitialTileSize !== "function" || !entityId) {
      return "auto";
    }
    const raw = String(getInitialTileSize(entityId) || "auto").trim().toLowerCase();
    return SAVABLE_TILE_SIZES.includes(raw) ? raw : "auto";
  };

  const state =
    persistedState && typeof persistedState === "object"
      ? persistedState
      : {};
  if (typeof state.query !== "string") state.query = "";
  if (typeof state.domainGroup !== "string") state.domainGroup = "all";
  if (typeof state.areaId !== "string") state.areaId = "all";
  if (typeof state.labelId !== "string") state.labelId = "all";
  if (typeof state.includeHiddenOrDiagnostic !== "boolean") state.includeHiddenOrDiagnostic = false;
  if (!Number.isFinite(state.limit)) state.limit = PAGE_SIZE;
  if (state.editingDraft === undefined) state.editingDraft = null;
  if (typeof state.isEditingExisting !== "boolean") state.isEditingExisting = false;
  if (typeof state.openedDirectlyForEdit !== "boolean") state.openedDirectlyForEdit = false;
  if (typeof state.selectedTileSize !== "string") state.selectedTileSize = "auto";
  if (typeof state.previewSize !== "string") state.previewSize = "1x1";

  const getExistingMap = () => {
    const list = typeof getExistingRecords === "function" ? getExistingRecords() : [];
    return new Map((Array.isArray(list) ? list : []).map((rec) => [rec.entity_id, rec]));
  };

  const syncInitialSizesForEntity = (entityId) => {
    const savedSize = resolveSavedTileSize(entityId);
    state.selectedTileSize = savedSize;
    state.previewSize = savedSize !== "auto" ? normalizeBentoSize(savedSize) : "1x1";
  };

  if (initialEditEntityId && !state.editingDraft) {
    const existing = getExistingMap().get(initialEditEntityId);
    if (existing) {
      state.editingDraft = { ...existing };
      state.isEditingExisting = true;
      state.openedDirectlyForEdit = true;
      syncInitialSizesForEntity(existing.entity_id);
    }
  }

  const updatePreviewOnly = ({ animateSize = false } = {}) => {
    const previewSlot = container.querySelector("[data-cep-preview]");
    if (!previewSlot || !state.editingDraft) {
      return;
    }
    const prevTileEl = animateSize ? previewSlot.querySelector(".cep-preview-bento-tile") : null;
    const prevTileRect =
      prevTileEl && typeof prevTileEl.getBoundingClientRect === "function"
        ? prevTileEl.getBoundingClientRect()
        : null;

    const draft = state.editingDraft;
    const tokens = CUSTOM_ENTITY_COLOR_TOKENS[draft.color] || CUSTOM_ENTITY_COLOR_TOKENS.primary;
    const resolvedIcon = resolveCustomEntityIcon(hass, draft.entity_id, draft.icon);
    const liveState = formatCustomEntityState(hass, draft.entity_id, language);
    const displayName =
      String(draft.name || "").trim() ||
      resolveCustomEntityDefaults(hass, draft.entity_id).name;

    if (mode === "badges") {
      previewSlot.innerHTML = `
        <span class="cep-preview-chip">
          <ha-icon icon="${escapeHtml(resolvedIcon)}" style="color:${tokens.fg};"></ha-icon>
          <span style="display:flex;flex-direction:column;line-height:1.15;">
            <span style="font-size:10.5px;color:var(--secondary-text-color);">${escapeHtml(displayName)}</span>
            <span style="font-size:12px;font-weight:600;color:var(--primary-text-color);">${escapeHtml(liveState)}</span>
          </span>
        </span>
      `;
      return;
    }

    const previewSize = normalizeBentoSize(state.previewSize || "1x1");
    const isTallTile = previewSize === "1x2" || previewSize === "2x2";
    const stateObject = hass?.states?.[draft.entity_id];
    const isMissing = !stateObject;
    const isEntityActive = !isMissing && evaluateCustomEntityActive(hass, draft);
    const areaId = resolveCustomEntityAreaId(hass, draft.entity_id);
    const areaName = areaId && hass?.areas?.[areaId]?.name ? String(hass.areas[areaId].name) : "";
    const capabilities = !isMissing
      ? resolveCustomEntityCapabilities(hass, draft, language)
      : { kind: "standard", wantsHistory: false };
    const resolvedAction = !isMissing
      ? resolveCustomEntityAction(hass, draft)
      : { kind: "more_info" };

    let actionLabel = "";
    let actionIcon = "";
    if (resolvedAction.kind === "toggle") {
      actionLabel = isEntityActive
        ? language === "da"
          ? "Sluk"
          : "Off"
        : language === "da"
          ? "Tænd"
          : "On";
      actionIcon = "mdi:power";
    } else if (resolvedAction.kind === "run") {
      actionLabel = language === "da" ? "Kør" : "Run";
      actionIcon = "mdi:play";
    }

    let trendSeries = null;
    if (capabilities.wantsHistory && !isMissing) {
      const cachedSeries = getCachedEntityHistorySparkline(draft.entity_id);
      if (Array.isArray(cachedSeries?.points) && cachedSeries.points.length >= 2) {
        trendSeries = cachedSeries;
      } else {
        trendSeries = buildCalmFallbackPreviewTrend(hass, draft.entity_id);
        ensureEntityHistorySparklinesCached(hass, [draft.entity_id], {
          onUpdate: () => {
            if (!isDisposed && state.editingDraft?.entity_id === draft.entity_id) {
              updatePreviewOnly();
            }
          },
        });
      }
    }

    const subtitleText = areaName ? `${liveState} · ${areaName}` : liveState;
    const accent = {
      iconBg: tokens.bg,
      fg: tokens.fg,
      activeBg: tokens.bg,
      activeBorder: `color-mix(in srgb, ${tokens.fg} 36%, transparent)`,
    };
    const previewItem = {
      entityId: draft.entity_id,
      name: displayName,
      subtitle: subtitleText,
      icon: resolvedIcon,
      color: draft.color || "primary",
      isActive: isEntityActive,
      bentoSize: previewSize,
      bentoWidget: {
        type: "custom_entity",
        entityId: draft.entity_id,
        stateText: liveState,
        areaName,
        isActive: isEntityActive,
        isMissing,
        actionKind: resolvedAction.kind,
        actionLabel,
        actionIcon,
        capabilities,
        trendSeries,
      },
    };
    const previewLabels = {
      turnOn: language === "da" ? "Tænd" : "On",
      turnOff: language === "da" ? "Sluk" : "Off",
      open: language === "da" ? "Åbn" : "Open",
      close: language === "da" ? "Luk" : "Close",
      stop: "Stop",
      lock: language === "da" ? "Lås" : "Lock",
      unlock: language === "da" ? "Lås op" : "Unlock",
    };
    const innerHtml = renderBentoTileInnerHtml({
      item: previewItem,
      accent,
      labels: previewLabels,
      showChevron: resolvedAction.kind === "more_info",
    });
    const bentoAccentVars = `--bento-accent-bg: ${accent.iconBg}; --bento-accent-border: ${accent.activeBorder}; --bento-accent-fg: ${accent.fg};`;
    const activeStyle = isEntityActive
      ? `background: linear-gradient(0deg, ${accent.activeBg}, ${accent.activeBg}), var(--ha-card-background, var(--card-background-color)); border-color: ${accent.activeBorder};`
      : "";
    const tintedClass =
      isTallTile && !isEntityActive && draft.color !== "neutral" ? "bento-tinted" : "";

    previewSlot.innerHTML = `
      <div class="cep-preview-bento-grid">
        <div
          class="cep-preview-bento-tile ${isEntityActive ? "active" : ""} bento-${previewSize} ${tintedClass}"
          style="${bentoAccentVars}${activeStyle}"
        >
          ${innerHtml}
        </div>
      </div>
    `;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animateSize && !prefersReducedMotion) {
      const nextTileEl = previewSlot.querySelector(".cep-preview-bento-tile");
      if (
        nextTileEl &&
        prevTileRect &&
        prevTileRect.width > 0 &&
        prevTileRect.height > 0 &&
        typeof nextTileEl.animate === "function"
      ) {
        const nextTileRect = nextTileEl.getBoundingClientRect();
        if (
          nextTileRect.width > 0 &&
          nextTileRect.height > 0 &&
          (Math.abs(nextTileRect.width - prevTileRect.width) > 2 ||
            Math.abs(nextTileRect.height - prevTileRect.height) > 2)
        ) {
          const prevCenterX = prevTileRect.left + prevTileRect.width / 2;
          const prevCenterY = prevTileRect.top + prevTileRect.height / 2;
          const nextCenterX = nextTileRect.left + nextTileRect.width / 2;
          const nextCenterY = nextTileRect.top + nextTileRect.height / 2;
          const deltaX = prevCenterX - nextCenterX;
          const deltaY = prevCenterY - nextCenterY;
          const scaleX = Math.max(0.45, Math.min(2.2, prevTileRect.width / nextTileRect.width));
          const scaleY = Math.max(0.45, Math.min(2.2, prevTileRect.height / nextTileRect.height));
          nextTileEl.animate(
            [
              {
                transformOrigin: "center center",
                transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`,
              },
              {
                transformOrigin: "center center",
                transform: "translate3d(0, 0, 0) scale(1, 1)",
              },
            ],
            { duration: 220, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)" }
          );
        }
      }
    }
  };

  const resetParentScroll = () => {
    const scrollHost = container.closest?.(".sheet-panel-slot");
    if (scrollHost) {
      scrollHost.scrollTop = 0;
    }
  };

  const renderConfigView = () => {
    closeActiveDropdown();
    resetParentScroll();
    const draft = state.editingDraft;
    if (!draft) {
      renderBrowseShell();
      return;
    }
    const domain = getEntityDomain(draft.entity_id);
    const canToggle = isToggleableDomain(domain);
    const canRun = isRunnableDomain(domain);
    const defaults = resolveCustomEntityDefaults(hass, draft.entity_id);
    const hasNativeIconPicker =
      typeof customElements !== "undefined" && Boolean(customElements.get("ha-icon-picker"));
    const hasNativeTextField =
      typeof customElements !== "undefined" && Boolean(customElements.get("ha-textfield"));

    const actionOptions = [
      { id: "smart", label: translatePicker("config.action_smart", language) },
      { id: "more_info", label: translatePicker("config.action_more_info", language) },
    ];
    if (canToggle) {
      actionOptions.push({ id: "toggle", label: translatePicker("config.action_toggle", language) });
    } else if (canRun) {
      actionOptions.push({ id: "run", label: translatePicker("config.action_run", language) });
    }

    const activeRuleOption =
      RULE_OPERATOR_OPTIONS.find((opt) => opt.value === (draft.rule_operator || "smart")) ||
      RULE_OPERATOR_OPTIONS[0];

    container.innerHTML = `
      <div class="cep-root cep-config">
        <div class="cep-config-header">
          ${
            !state.openedDirectlyForEdit
              ? `
                <button type="button" class="cep-back-btn" data-cep-back>
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:chevron-left"></ha-icon>
                  <span>${escapeHtml(translatePicker("config.back", language))}</span>
                </button>
              `
              : "<span></span>"
          }
          <span class="cep-entity-id-tag">${escapeHtml(draft.entity_id)}</span>
        </div>

        <div class="cep-preview-box">
          <div class="cep-preview-header">
            <span class="cep-preview-label">${escapeHtml(translatePicker("config.preview", language))}</span>
            ${
              mode !== "badges"
                ? `
                  <div class="cep-preview-size-switcher" role="group" aria-label="${escapeHtml(translatePicker("config.tile_size", language))}">
                    ${PREVIEW_BENTO_SIZES.map(
                      (sizeOpt) => `
                        <button
                          type="button"
                          class="cep-preview-size-btn ${state.previewSize === sizeOpt ? "active" : ""}"
                          data-cep-preview-size="${sizeOpt}"
                          aria-pressed="${state.previewSize === sizeOpt ? "true" : "false"}"
                        >
                          <ha-ripple></ha-ripple>
                          <span>${sizeOpt}</span>
                        </button>
                      `
                    ).join("")}
                  </div>
                `
                : ""
            }
          </div>
          <div data-cep-preview></div>
        </div>

        ${
          mode !== "badges"
            ? `
              <div class="cep-field">
                <span class="cep-field-label">${escapeHtml(translatePicker("config.tile_size", language))}</span>
                <div class="cep-seg-row">
                  ${SAVABLE_TILE_SIZES.map(
                    (sizeOpt) => `
                      <button
                        type="button"
                        class="cep-seg-btn ${state.selectedTileSize === sizeOpt ? "is-active" : ""}"
                        data-cep-tile-size="${sizeOpt}"
                        aria-pressed="${state.selectedTileSize === sizeOpt ? "true" : "false"}"
                      >
                        <ha-ripple></ha-ripple>
                        <span>${escapeHtml(sizeOpt === "auto" ? translatePicker("config.size_auto", language) : sizeOpt)}</span>
                      </button>
                    `
                  ).join("")}
                </div>
              </div>
            `
            : ""
        }

        <div class="cep-field">
          <label class="cep-field-label" for="cep-name-input">${escapeHtml(translatePicker("config.name", language))}</label>
          <div data-cep-name-slot></div>
        </div>

        <div class="cep-field">
          <label class="cep-field-label">${escapeHtml(translatePicker("config.icon", language))}</label>
          <div data-cep-icon-slot></div>
        </div>

        <div class="cep-field">
          <span class="cep-field-label">${escapeHtml(translatePicker("config.color", language))}</span>
          <div class="cep-color-row">
            ${CUSTOM_ENTITY_COLORS.map((colorId) => {
              const token = CUSTOM_ENTITY_COLOR_TOKENS[colorId];
              const isSelected = draft.color === colorId;
              return `
                <button
                  type="button"
                  class="cep-color-swatch ${isSelected ? "is-active" : ""}"
                  data-cep-color="${colorId}"
                  aria-label="${escapeHtml(colorId)}"
                  aria-pressed="${isSelected ? "true" : "false"}"
                  style="background:${token.bg};color:${token.fg};"
                >
                  <ha-ripple></ha-ripple>
                  ${isSelected ? `<ha-icon icon="mdi:check"></ha-icon>` : `<span style="width:10px;height:10px;border-radius:50%;background:${token.fg};"></span>`}
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div class="cep-field">
          <span class="cep-field-label">${escapeHtml(translatePicker("config.visibility", language))}</span>
          <div class="cep-seg-row">
            <button type="button" class="cep-seg-btn ${draft.visibility === "always" ? "is-active" : ""}" data-cep-vis="always">
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translatePicker("config.vis_always", language))}</span>
            </button>
            <button type="button" class="cep-seg-btn ${draft.visibility === "when_active" ? "is-active" : ""}" data-cep-vis="when_active">
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translatePicker("config.vis_when_active", language))}</span>
            </button>
          </div>
        </div>

        <div class="cep-rule-section-wrap" data-cep-rule-wrap ${draft.visibility === "when_active" ? "" : "hidden"}>
          <div class="cep-field" data-cep-rule-inner>
            <span class="cep-field-label">${escapeHtml(translatePicker("config.rule", language))}</span>
            <div class="cep-rule-grid">
              <button
                type="button"
                id="cep-rule-op"
                class="mj-dropdown-trigger cep-rule-dropdown-btn"
                data-cep-rule-op-btn
                aria-haspopup="listbox"
                aria-expanded="false"
                aria-label="${escapeHtml(translatePicker("config.rule", language))}"
              >
                <ha-ripple></ha-ripple>
                <span class="mj-dropdown-label" data-cep-rule-op-label>${escapeHtml(translatePicker(activeRuleOption.key, language))}</span>
                <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
              </button>
              <div data-cep-rule-val-slot></div>
            </div>
          </div>
        </div>

        <div class="cep-field">
          <span class="cep-field-label">${escapeHtml(translatePicker("config.tap_action", language))}</span>
          <div class="cep-seg-row">
            ${actionOptions
              .map(
                (opt) => `
                  <button type="button" class="cep-seg-btn ${draft.tap_action === opt.id ? "is-active" : ""}" data-cep-action="${opt.id}">
                    <ha-ripple></ha-ripple>
                    <span>${escapeHtml(opt.label)}</span>
                  </button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="cep-config-footer">
          ${
            state.isEditingExisting
              ? `<button type="button" class="cep-danger-btn" data-cep-remove><ha-ripple></ha-ripple><span>${escapeHtml(translatePicker("config.remove", language))}</span></button>`
              : ""
          }
          <button type="button" class="cep-primary-btn" data-cep-save>
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translatePicker(state.isEditingExisting ? "config.save_update" : "config.save_add", language))}</span>
          </button>
        </div>
      </div>
    `;

    updatePreviewOnly({ animateSize: false });

    const previewSwitcherEl = container.querySelector(".cep-preview-size-switcher");
    const syncPreviewSwitcherIndicator = (animate = false) => {
      if (!previewSwitcherEl) {
        return;
      }
      const activeSizeBtn = previewSwitcherEl.querySelector(".cep-preview-size-btn.active");
      if (!activeSizeBtn) {
        return;
      }
      const didSync = syncSegmentedTabIndicator(previewSwitcherEl, activeSizeBtn, { animate });
      if (!didSync && typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(() => {
          if (previewSwitcherEl.isConnected) {
            const liveBtn = previewSwitcherEl.querySelector(".cep-preview-size-btn.active");
            if (liveBtn) {
              syncSegmentedTabIndicator(previewSwitcherEl, liveBtn, { animate: false });
            }
          }
        });
      }
    };
    syncPreviewSwitcherIndicator(false);

    // Mount native <ha-textfield> (or Material-matched fallback input) for Display name.
    const nameSlot = container.querySelector("[data-cep-name-slot]");
    if (nameSlot) {
      if (hasNativeTextField) {
        const nameFieldEl = document.createElement("ha-textfield");
        nameFieldEl.id = "cep-name-input";
        nameFieldEl.value = draft.name || "";
        nameFieldEl.placeholder = defaults.name || translatePicker("config.name_placeholder", language);
        nameFieldEl.addEventListener("input", (ev) => {
          draft.name = String(ev.target?.value || "");
          updatePreviewOnly();
        });
        nameSlot.appendChild(nameFieldEl);
      } else {
        nameSlot.innerHTML = `
          <input
            id="cep-name-input"
            class="cep-input"
            type="text"
            value="${escapeHtml(draft.name || "")}"
            placeholder="${escapeHtml(defaults.name || translatePicker("config.name_placeholder", language))}"
          />
        `;
        nameSlot.querySelector("#cep-name-input")?.addEventListener("input", (ev) => {
          draft.name = String(ev.target?.value || "");
          updatePreviewOnly();
        });
      }
    }

    // Mount native <ha-textfield> (or Material-matched fallback input) for Active condition value.
    const ruleValSlot = container.querySelector("[data-cep-rule-val-slot]");
    let ruleValInputEl = null;
    if (ruleValSlot) {
      if (hasNativeTextField) {
        ruleValInputEl = document.createElement("ha-textfield");
        ruleValInputEl.id = "cep-rule-val";
        ruleValInputEl.value = draft.rule_value || "";
        ruleValInputEl.placeholder = translatePicker("config.rule_value_placeholder", language);
        ruleValInputEl.disabled = (draft.rule_operator || "smart") === "smart";
        ruleValInputEl.addEventListener("input", (ev) => {
          draft.rule_value = String(ev.target?.value || "");
        });
        ruleValSlot.appendChild(ruleValInputEl);
      } else {
        ruleValSlot.innerHTML = `
          <input
            id="cep-rule-val"
            class="cep-input"
            type="text"
            value="${escapeHtml(draft.rule_value || "")}"
            placeholder="${escapeHtml(translatePicker("config.rule_value_placeholder", language))}"
            ${(draft.rule_operator || "smart") === "smart" ? "disabled" : ""}
          />
        `;
        ruleValInputEl = ruleValSlot.querySelector("#cep-rule-val");
        ruleValInputEl?.addEventListener("input", (ev) => {
          draft.rule_value = String(ev.target?.value || "");
        });
      }
    }

    // Mount native <ha-icon-picker> or fallback input + quick icons.
    const iconSlot = container.querySelector("[data-cep-icon-slot]");
    if (iconSlot) {
      if (hasNativeIconPicker) {
        const pickerEl = document.createElement("ha-icon-picker");
        pickerEl.hass = hass;
        pickerEl.value = draft.icon || "";
        pickerEl.placeholder = defaults.icon;
        pickerEl.addEventListener("value-changed", (ev) => {
          draft.icon = String(ev?.detail?.value || "").trim();
          updatePreviewOnly();
        });
        iconSlot.appendChild(pickerEl);
      } else {
        iconSlot.innerHTML = `
          <div class="cep-icon-fallback-row">
            <input
              id="cep-icon-input"
              class="cep-input"
              type="text"
              value="${escapeHtml(draft.icon || "")}"
              placeholder="${escapeHtml(defaults.icon || translatePicker("config.icon_placeholder", language))}"
            />
          </div>
          <div class="cep-icon-quick-strip" style="margin-top:6px;">
            ${QUICK_FALLBACK_ICONS.map(
              (iconId) => `
                <button type="button" class="cep-icon-quick-btn ${draft.icon === iconId ? "is-active" : ""}" data-cep-quick-icon="${iconId}" aria-label="${iconId}">
                  <ha-icon icon="${iconId}"></ha-icon>
                </button>
              `
            ).join("")}
          </div>
        `;
        iconSlot.querySelector("#cep-icon-input")?.addEventListener("input", (ev) => {
          draft.icon = String(ev.target?.value || "").trim();
          updatePreviewOnly();
        });
        iconSlot.querySelectorAll("[data-cep-quick-icon]").forEach((btn) => {
          btn.addEventListener("click", () => {
            triggerHaptic("selection");
            draft.icon = btn.getAttribute("data-cep-quick-icon") || "";
            const inputEl = iconSlot.querySelector("#cep-icon-input");
            if (inputEl) inputEl.value = draft.icon;
            iconSlot.querySelectorAll("[data-cep-quick-icon]").forEach((b) => {
              b.classList.toggle("is-active", b.getAttribute("data-cep-quick-icon") === draft.icon);
            });
            updatePreviewOnly();
          });
        });
      }
    }

    container.querySelector("[data-cep-back]")?.addEventListener("click", () => {
      triggerHaptic("selection");
      state.editingDraft = null;
      state.isEditingExisting = false;
      renderBrowseShell();
    });

    container.querySelectorAll("[data-cep-preview-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextPreviewSize = normalizeBentoSize(btn.getAttribute("data-cep-preview-size") || "1x1");
        if (nextPreviewSize === state.previewSize) {
          return;
        }
        triggerHaptic("selection");
        state.previewSize = nextPreviewSize;
        container.querySelectorAll("[data-cep-preview-size]").forEach((b) => {
          const isMatch = b.getAttribute("data-cep-preview-size") === state.previewSize;
          b.classList.toggle("active", isMatch);
          b.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });
        syncPreviewSwitcherIndicator(true);
        updatePreviewOnly({ animateSize: true });
      });
    });

    container.querySelectorAll("[data-cep-tile-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTileSize = String(btn.getAttribute("data-cep-tile-size") || "auto");
        triggerHaptic("selection");
        state.selectedTileSize = SAVABLE_TILE_SIZES.includes(nextTileSize) ? nextTileSize : "auto";
        container.querySelectorAll("[data-cep-tile-size]").forEach((b) => {
          const isMatch = b.getAttribute("data-cep-tile-size") === state.selectedTileSize;
          b.classList.toggle("is-active", isMatch);
          b.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });
        let didSizeChange = false;
        if (state.selectedTileSize !== "auto") {
          const targetPreview = normalizeBentoSize(state.selectedTileSize);
          didSizeChange = targetPreview !== state.previewSize;
          state.previewSize = targetPreview;
          container.querySelectorAll("[data-cep-preview-size]").forEach((b) => {
            const isMatch = b.getAttribute("data-cep-preview-size") === state.previewSize;
            b.classList.toggle("active", isMatch);
            b.setAttribute("aria-pressed", isMatch ? "true" : "false");
          });
          syncPreviewSwitcherIndicator(didSizeChange);
        }
        updatePreviewOnly({ animateSize: didSizeChange });
      });
    });

    container.querySelectorAll("[data-cep-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        triggerHaptic("selection");
        draft.color = btn.getAttribute("data-cep-color") || "primary";
        container.querySelectorAll("[data-cep-color]").forEach((swatchBtn) => {
          const colorId = swatchBtn.getAttribute("data-cep-color") || "primary";
          const token = CUSTOM_ENTITY_COLOR_TOKENS[colorId] || CUSTOM_ENTITY_COLOR_TOKENS.primary;
          const isMatch = colorId === draft.color;
          swatchBtn.classList.toggle("is-active", isMatch);
          swatchBtn.setAttribute("aria-pressed", isMatch ? "true" : "false");
          swatchBtn.innerHTML = `<ha-ripple></ha-ripple>${
            isMatch
              ? `<ha-icon icon="mdi:check"></ha-icon>`
              : `<span style="width:10px;height:10px;border-radius:50%;background:${token.fg};"></span>`
          }`;
        });
        updatePreviewOnly();
      });
    });

    let activeRuleAnim = null;
    const toggleRuleWrapInPlace = (shouldExpand) => {
      const ruleWrap = container.querySelector("[data-cep-rule-wrap]");
      const ruleInner = container.querySelector("[data-cep-rule-inner]");
      if (!ruleWrap) {
        return;
      }
      if (activeRuleAnim) {
        try {
          activeRuleAnim.cancel();
        } catch {
          // Ignore cancel errors.
        }
        activeRuleAnim = null;
      }
      const reducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion || typeof ruleWrap.animate !== "function") {
        ruleWrap.hidden = !shouldExpand;
        ruleWrap.style.height = "";
        ruleWrap.style.overflow = "";
        return;
      }
      const startHeight = ruleWrap.hidden ? 0 : ruleWrap.getBoundingClientRect().height;
      if (shouldExpand) {
        ruleWrap.hidden = false;
      }
      ruleWrap.style.height = "auto";
      const naturalHeight = shouldExpand
        ? Math.max(ruleInner?.getBoundingClientRect().height || 0, ruleWrap.scrollHeight || 0)
        : 0;
      if (Math.abs(naturalHeight - startHeight) < 1) {
        ruleWrap.hidden = !shouldExpand;
        ruleWrap.style.height = "";
        ruleWrap.style.overflow = "";
        return;
      }
      ruleWrap.style.overflow = "hidden";
      ruleWrap.style.height = `${startHeight}px`;
      const anim = ruleWrap.animate(
        [
          { height: `${startHeight}px`, opacity: shouldExpand ? 0 : 1 },
          { height: `${naturalHeight}px`, opacity: shouldExpand ? 1 : 0 },
        ],
        { duration: shouldExpand ? 220 : 180, easing: "cubic-bezier(0.2, 0, 0, 1)" }
      );
      activeRuleAnim = anim;
      const finish = () => {
        if (activeRuleAnim === anim) {
          activeRuleAnim = null;
        }
        ruleWrap.style.height = "";
        ruleWrap.style.overflow = "";
        if (!shouldExpand) {
          ruleWrap.hidden = true;
        }
      };
      anim.onfinish = finish;
      anim.oncancel = () => {
        if (activeRuleAnim === anim) {
          activeRuleAnim = null;
        }
        ruleWrap.style.height = "";
        ruleWrap.style.overflow = "";
      };
    };

    container.querySelectorAll("[data-cep-vis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextVis = btn.getAttribute("data-cep-vis") === "when_active" ? "when_active" : "always";
        if (draft.visibility === nextVis) {
          return;
        }
        triggerHaptic("selection");
        closeActiveDropdown();
        draft.visibility = nextVis;
        container.querySelectorAll("[data-cep-vis]").forEach((visBtn) => {
          visBtn.classList.toggle("is-active", visBtn.getAttribute("data-cep-vis") === draft.visibility);
        });
        toggleRuleWrapInPlace(draft.visibility === "when_active");
        updatePreviewOnly();
      });
    });

    container.querySelector("[data-cep-rule-op-btn]")?.addEventListener("click", (ev) => {
      const triggerEl = ev.currentTarget;
      triggerHaptic("selection");
      closeActiveDropdown();
      activeDropdownCleanup = openTopLayerDropdownMenu({
        hostElement,
        triggerElement: triggerEl,
        selectedValue: draft.rule_operator || "smart",
        align: "left",
        minWidth: 200,
        ariaLabel: translatePicker("config.rule", language),
        items: RULE_OPERATOR_OPTIONS.map((opt) => ({
          value: opt.value,
          label: translatePicker(opt.key, language),
          icon: opt.icon,
        })),
        onSelect: (selectedOp) => {
          draft.rule_operator = String(selectedOp || "smart");
          const matchedOpt =
            RULE_OPERATOR_OPTIONS.find((opt) => opt.value === draft.rule_operator) ||
            RULE_OPERATOR_OPTIONS[0];
          const labelEl = triggerEl.querySelector("[data-cep-rule-op-label]");
          if (labelEl) {
            labelEl.textContent = translatePicker(matchedOpt.key, language);
          }
          const valInput = ruleValInputEl || container.querySelector("#cep-rule-val");
          if (valInput) {
            valInput.disabled = draft.rule_operator === "smart";
          }
        },
        onClose: () => {
          activeDropdownCleanup = null;
          if (typeof triggerEl?.blur === "function") {
            triggerEl.blur();
          }
        },
      });
    });

    container.querySelectorAll("[data-cep-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        triggerHaptic("selection");
        draft.tap_action = btn.getAttribute("data-cep-action") || "smart";
        container.querySelectorAll("[data-cep-action]").forEach((b) => {
          b.classList.toggle("is-active", b.getAttribute("data-cep-action") === draft.tap_action);
        });
        updatePreviewOnly();
      });
    });

    container.querySelector("[data-cep-remove]")?.addEventListener("click", () => {
      triggerHaptic("light");
      onRemoveRecord?.(draft.entity_id);
      if (state.openedDirectlyForEdit) {
        return;
      }
      state.editingDraft = null;
      state.isEditingExisting = false;
      renderBrowseShell();
    });

    container.querySelector("[data-cep-save]")?.addEventListener("click", () => {
      triggerHaptic("selection");
      onSaveRecord?.({ ...draft }, mode !== "badges" ? state.selectedTileSize : "auto");
      if (state.openedDirectlyForEdit) {
        return;
      }
      state.editingDraft = null;
      state.isEditingExisting = false;
      renderBrowseShell();
    });
  };

  const updateBrowseResultsInPlace = () => {
    const domainSlot = container.querySelector("[data-cep-domains]");
    const facetsSlot = container.querySelector("[data-cep-facets]");
    const metaSlot = container.querySelector("[data-cep-meta]");
    const listSlot = container.querySelector("[data-cep-list]");
    const clearBtn = container.querySelector("[data-cep-clear]");
    if (!domainSlot || !facetsSlot || !metaSlot || !listSlot) {
      return;
    }
    if (clearBtn) {
      clearBtn.hidden = !state.query;
    }

    const existingMap = getExistingMap();
    const result = queryCustomEntityCandidates(
      hass,
      {
        query: state.query,
        domainGroup: state.domainGroup,
        areaId: state.areaId,
        labelId: state.labelId,
        includeHiddenOrDiagnostic: state.includeHiddenOrDiagnostic,
      },
      { existingEntityIds: new Set(existingMap.keys()), language }
    );

    // 1. Domain quick-filter chips.
    domainSlot.innerHTML = result.facets.domains
      .map(
        (facet) => `
          <button
            type="button"
            class="cep-filter-chip ${state.domainGroup === facet.id ? "is-active" : ""}"
            data-cep-domain="${facet.id}"
            aria-pressed="${state.domainGroup === facet.id ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="${escapeHtml(facet.icon)}"></ha-icon>
            <span>${escapeHtml(translatePicker(`domain.${facet.id}`, language))}</span>
            <span class="cep-chip-count">${facet.count}</span>
          </button>
        `
      )
      .join("");

    domainSlot.querySelectorAll("[data-cep-domain]").forEach((btn) => {
      btn.addEventListener("click", () => {
        triggerHaptic("selection");
        state.domainGroup = btn.getAttribute("data-cep-domain") || "all";
        state.limit = PAGE_SIZE;
        updateBrowseResultsInPlace();
      });
    });

    // 2. Area/Floor dropdown, Label dropdown, and hidden/diagnostic toggle.
    const activeAreaFacet = result.facets.areas.find((f) => f.id === state.areaId);
    const activeAreaLabel = activeAreaFacet
      ? activeAreaFacet.isUnassigned
        ? translatePicker("filter.area_unassigned", language)
        : activeAreaFacet.label
      : translatePicker("filter.area_all", language);

    const activeLabelFacet = result.facets.labels.find((f) => f.id === state.labelId);
    const activeLabelText = activeLabelFacet
      ? activeLabelFacet.label
      : translatePicker("filter.label_all", language);

    facetsSlot.innerHTML = `
      ${
        result.facets.areas.length > 0
          ? `
            <button type="button" class="mj-dropdown-trigger cep-dropdown-btn ${state.areaId !== "all" ? "is-active" : ""}" data-cep-area-btn aria-haspopup="listbox" aria-expanded="false">
              <ha-icon icon="mdi:home-outline"></ha-icon>
              <span class="mj-dropdown-label">${escapeHtml(activeAreaLabel)}</span>
              <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
          `
          : ""
      }
      ${
        result.facets.labels.length > 0
          ? `
            <button type="button" class="mj-dropdown-trigger cep-dropdown-btn ${state.labelId !== "all" ? "is-active" : ""}" data-cep-label-btn aria-haspopup="listbox" aria-expanded="false">
              <ha-icon icon="mdi:label-outline"></ha-icon>
              <span class="mj-dropdown-label">${escapeHtml(activeLabelText)}</span>
              <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
          `
          : ""
      }
      <button
        type="button"
        class="cep-filter-chip ${state.includeHiddenOrDiagnostic ? "is-active" : ""}"
        data-cep-toggle-hidden
        aria-pressed="${state.includeHiddenOrDiagnostic ? "true" : "false"}"
      >
        <ha-ripple></ha-ripple>
        <ha-icon icon="${state.includeHiddenOrDiagnostic ? "mdi:eye-outline" : "mdi:eye-off-outline"}"></ha-icon>
        <span>${escapeHtml(translatePicker("filter.show_hidden", language))}</span>
      </button>
    `;

    facetsSlot.querySelector("[data-cep-area-btn]")?.addEventListener("click", (ev) => {
      const triggerEl = ev.currentTarget;
      closeActiveDropdown();
      const dropdownItems = [
        {
          value: "all",
          label: translatePicker("filter.area_all", language),
          icon: "mdi:home-group",
        },
        ...result.facets.areas.map((f) => ({
          value: f.id,
          label: `${f.isUnassigned ? translatePicker("filter.area_unassigned", language) : f.label} (${f.count})`,
          icon: f.icon,
        })),
      ];
      activeDropdownCleanup = openTopLayerDropdownMenu({
        hostElement,
        triggerElement: triggerEl,
        items: dropdownItems,
        selectedValue: state.areaId,
        ariaLabel: translatePicker("filter.area_all", language),
        onSelect: (val) => {
          state.areaId = val || "all";
          state.limit = PAGE_SIZE;
          updateBrowseResultsInPlace();
        },
        onClose: () => {
          activeDropdownCleanup = null;
          if (typeof triggerEl?.blur === "function") {
            triggerEl.blur();
          }
        },
      });
    });

    facetsSlot.querySelector("[data-cep-label-btn]")?.addEventListener("click", (ev) => {
      const triggerEl = ev.currentTarget;
      closeActiveDropdown();
      const dropdownItems = [
        {
          value: "all",
          label: translatePicker("filter.label_all", language),
          icon: "mdi:label-multiple-outline",
        },
        ...result.facets.labels.map((f) => ({
          value: f.id,
          label: `${f.label} (${f.count})`,
          icon: f.icon,
        })),
      ];
      activeDropdownCleanup = openTopLayerDropdownMenu({
        hostElement,
        triggerElement: triggerEl,
        items: dropdownItems,
        selectedValue: state.labelId,
        ariaLabel: translatePicker("filter.label_all", language),
        onSelect: (val) => {
          state.labelId = val || "all";
          state.limit = PAGE_SIZE;
          updateBrowseResultsInPlace();
        },
        onClose: () => {
          activeDropdownCleanup = null;
          if (typeof triggerEl?.blur === "function") {
            triggerEl.blur();
          }
        },
      });
    });

    facetsSlot.querySelector("[data-cep-toggle-hidden]")?.addEventListener("click", () => {
      triggerHaptic("selection");
      state.includeHiddenOrDiagnostic = !state.includeHiddenOrDiagnostic;
      state.limit = PAGE_SIZE;
      updateBrowseResultsInPlace();
    });

    // 3. Meta count + reset filters.
    const hasActiveFilters =
      Boolean(state.query) ||
      state.domainGroup !== "all" ||
      state.areaId !== "all" ||
      state.labelId !== "all" ||
      state.includeHiddenOrDiagnostic;
    const countText = translatePicker(
      result.totalCount === 1 ? "results.count_one" : "results.count_many",
      language,
      { count: result.totalCount }
    );
    metaSlot.innerHTML = `
      <span class="cep-results-count">${escapeHtml(countText)}</span>
      ${
        hasActiveFilters
          ? `<button type="button" class="cep-reset-link" data-cep-reset>${escapeHtml(translatePicker("filter.reset", language))}</button>`
          : ""
      }
    `;
    metaSlot.querySelector("[data-cep-reset]")?.addEventListener("click", () => {
      triggerHaptic("selection");
      state.query = "";
      state.domainGroup = "all";
      state.areaId = "all";
      state.labelId = "all";
      state.includeHiddenOrDiagnostic = false;
      state.limit = PAGE_SIZE;
      const searchEl = container.querySelector("[data-cep-search]");
      if (searchEl) searchEl.value = "";
      updateBrowseResultsInPlace();
    });

    // 4. Paginated result rows.
    if (result.items.length === 0) {
      listSlot.innerHTML = `
        <div class="empty-state">
          <ha-icon icon="mdi:magnify-close"></ha-icon>
          <span>${escapeHtml(translatePicker("results.empty", language))}</span>
        </div>
      `;
      return;
    }

    const visibleItems = result.items.slice(0, state.limit);
    const remaining = result.items.length - visibleItems.length;

    listSlot.innerHTML = `
      ${visibleItems
        .map((item) => {
          const metaParts = [];
          if (item.areaName) metaParts.push(item.areaName);
          if (item.deviceName && item.deviceName.toLowerCase() !== item.friendlyName.toLowerCase()) {
            metaParts.push(item.deviceName);
          }
          const subLine = metaParts.length > 0 ? `${metaParts.join(" · ")} · ${item.entityId}` : item.entityId;
          return `
            <button
              type="button"
              class="cep-entity-row ${item.isAlreadyAdded ? "is-added" : ""}"
              data-cep-pick="${escapeHtml(item.entityId)}"
            >
              <ha-ripple></ha-ripple>
              <span class="cep-entity-icon">
                <ha-icon icon="${escapeHtml(item.icon)}"></ha-icon>
              </span>
              <span class="cep-entity-text">
                <span class="cep-entity-name">${escapeHtml(item.friendlyName)}</span>
                <span class="cep-entity-sub">${escapeHtml(subLine)}</span>
              </span>
              <span class="cep-entity-right">
                ${item.stateDisplay ? `<span class="cep-state-pill">${escapeHtml(item.stateDisplay)}</span>` : ""}
                <span class="cep-status-pill ${item.isAlreadyAdded ? "is-added" : ""}">
                  <ha-icon icon="${item.isAlreadyAdded ? "mdi:pencil-outline" : "mdi:plus"}"></ha-icon>
                  <span>${escapeHtml(translatePicker(item.isAlreadyAdded ? "results.added" : "results.add", language))}</span>
                </span>
              </span>
            </button>
          `;
        })
        .join("")}
      ${
        remaining > 0
          ? `<button type="button" class="cep-load-more" data-cep-more>${escapeHtml(translatePicker("results.load_more", language, { remaining }))}</button>`
          : ""
      }
    `;

    listSlot.querySelectorAll("[data-cep-pick]").forEach((rowBtn) => {
      rowBtn.addEventListener("click", () => {
        const pickedId = rowBtn.getAttribute("data-cep-pick");
        if (!pickedId) return;
        triggerHaptic("selection");
        const existing = existingMap.get(pickedId);
        if (existing) {
          state.editingDraft = { ...existing };
          state.isEditingExisting = true;
        } else {
          state.editingDraft = resolveCustomEntityDefaults(hass, pickedId);
          state.isEditingExisting = false;
        }
        syncInitialSizesForEntity(pickedId);
        state.openedDirectlyForEdit = false;
        renderConfigView();
      });
    });

    listSlot.querySelector("[data-cep-more]")?.addEventListener("click", () => {
      triggerHaptic("selection");
      state.limit += PAGE_SIZE;
      updateBrowseResultsInPlace();
    });
  };

  const renderBrowseShell = () => {
    closeActiveDropdown();
    resetParentScroll();
    container.innerHTML = `
      <div class="cep-root">
        <div class="cep-search-box">
          <ha-icon class="cep-search-icon" icon="mdi:magnify"></ha-icon>
          <input
            type="search"
            class="cep-search-input"
            data-cep-search
            value="${escapeHtml(state.query)}"
            placeholder="${escapeHtml(translatePicker("search.placeholder", language))}"
            aria-label="${escapeHtml(translatePicker("search.placeholder", language))}"
          />
          <button
            type="button"
            class="cep-clear-btn"
            data-cep-clear
            aria-label="${escapeHtml(translatePicker("search.clear", language))}"
            ${state.query ? "" : "hidden"}
          >
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="cep-domain-strip" data-cep-domains></div>
        <div class="cep-facets-row" data-cep-facets></div>
        <div class="cep-meta-row" data-cep-meta></div>
        <div class="cep-results-list" data-cep-list></div>
      </div>
    `;

    const searchInput = container.querySelector("[data-cep-search]");
    searchInput?.addEventListener("input", (ev) => {
      state.query = String(ev.target?.value || "");
      state.limit = PAGE_SIZE;
      updateBrowseResultsInPlace();
    });
    container.querySelector("[data-cep-clear]")?.addEventListener("click", () => {
      triggerHaptic("selection");
      state.query = "";
      state.limit = PAGE_SIZE;
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      updateBrowseResultsInPlace();
    });

    updateBrowseResultsInPlace();
  };

  if (state.editingDraft) {
    renderConfigView();
  } else {
    renderBrowseShell();
  }

  return cleanupAll;
}
