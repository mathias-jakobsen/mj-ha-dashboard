/**
 * MJ Energy Price Card
 * Generic, native-look interactive electricity price chart and timeline card for Home Assistant.
 *
 * Compatible with Danish Energy Prices, Energi Data Service, Nordpool, Tibber, Stromligning,
 * EPEX Spot, and any sensor exposing raw_today/raw_tomorrow, today/tomorrow, or prices/data arrays.
 * Supports automatic device sibling discovery (thresholds, price level, cheapest window),
 * current price breakdown, 15-minute and 60-minute resolution, hybrid relative + absolute
 * thresholds, Home Assistant visual UI editor (getConfigForm), smooth touch/mouse scrubbing,
 * full period highlighting, dynamic threshold lines, direct min/max price labels, conditional
 * extreme-peak legend, and per-device preference persistence.
 */

import {
  discoverEnergyPriceSetup,
  discoverEnergyPriceSiblings,
} from "../strategy/helpers/energy.js";
import {
  getInteractiveTileCss,
  getNativeRippleSurfaceCss,
} from "./shared/card_styles.js";
import { escapeHtml, guardHorizontalTouchGesture } from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  da: {
    "card.default_title": "Elpriser",
    "status.unavailable": "Ingen elprisdata tilgængelig",
    "status.now": "Nu",
    "status.today": "I dag",
    "status.tomorrow": "I morgen",
    "status.both_days": "48 timer",
    "status.tomorrow_pending": "Morgendagens priser frigives ca. kl. 13:00",
    "view.chart": "Graf",
    "view.timeline": "Tidslinje",
    "tier.low": "Billig",
    "tier.medium": "Normal",
    "tier.high": "Dyr",
    "tier.extreme": "Ekstremt dyr",
    "kpi.lowest": "Laveste",
    "kpi.highest": "Højeste",
    "kpi.remaining_lowest": "Billigst tilbage",
    "kpi.average": "Gennemsnit",
    "planner.label": "Bedste tidspunkt",
    "planner.badge": "Bedste",
    "planner.active_now": "Aktiv nu",
    "planner.average_prefix": "snit",
    "planner.no_window": "Ikke nok kommende timer",
    "breakdown.title": "Prisopdeling nu",
    "breakdown.spot": "Spotpris",
    "breakdown.grid_tariff": "Nettarif",
    "breakdown.system_transmission": "System & transmission",
    "breakdown.electricity_tax": "Elafgift",
    "breakdown.surcharge": "Tillæg",
    "breakdown.vat_included": "Inkl. moms",
    "breakdown.vat_excluded": "Ekskl. moms",
    "inspect.lowest_tag": "Dagens laveste",
    "inspect.highest_tag": "Dagens højeste",
    "inspect.best_window_tag": "Bedste vindue",
    "inspect.period_tag": "Valgt periode",
    "inspect.reset_now": "Tilbage til nu",
    "legend.cheap": "Billig",
    "legend.medium": "Normal",
    "legend.expensive": "Dyr",
    "legend.extreme": "Ekstrem spids",
    "thresholds.title": "Prisgrænser",
    "thresholds.low": "Lav grænse",
    "thresholds.medium": "Mellem grænse",
    "thresholds.high": "Høj grænse",
    "blocks.upcoming_title": "Prisperioder",
    "unit.hour_short": "t",
    "unit.currency_per_kwh": "kr./kWh",
  },
  en: {
    "card.default_title": "Energy prices",
    "status.unavailable": "No electricity price data available",
    "status.now": "Now",
    "status.today": "Today",
    "status.tomorrow": "Tomorrow",
    "status.both_days": "48 hours",
    "status.tomorrow_pending": "Tomorrow's prices are usually published around 13:00",
    "view.chart": "Chart",
    "view.timeline": "Timeline",
    "tier.low": "Cheap",
    "tier.medium": "Normal",
    "tier.high": "Expensive",
    "tier.extreme": "Extreme peak",
    "kpi.lowest": "Lowest",
    "kpi.highest": "Highest",
    "kpi.remaining_lowest": "Lowest remaining",
    "kpi.average": "Average",
    "planner.label": "Best time window",
    "planner.badge": "Best",
    "planner.active_now": "Active now",
    "planner.average_prefix": "avg",
    "planner.no_window": "Not enough upcoming hours",
    "breakdown.title": "Current price breakdown",
    "breakdown.spot": "Spot price",
    "breakdown.grid_tariff": "Grid tariff",
    "breakdown.system_transmission": "System & transmission",
    "breakdown.electricity_tax": "Electricity tax",
    "breakdown.surcharge": "Surcharge",
    "breakdown.vat_included": "Incl. VAT",
    "breakdown.vat_excluded": "Excl. VAT",
    "inspect.lowest_tag": "Daily lowest",
    "inspect.highest_tag": "Daily highest",
    "inspect.best_window_tag": "Best window",
    "inspect.period_tag": "Selected period",
    "inspect.reset_now": "Back to now",
    "legend.cheap": "Cheap",
    "legend.medium": "Normal",
    "legend.expensive": "Expensive",
    "legend.extreme": "Extreme peak",
    "thresholds.title": "Price thresholds",
    "thresholds.low": "Low threshold",
    "thresholds.medium": "Medium threshold",
    "thresholds.high": "High threshold",
    "blocks.upcoming_title": "Price periods",
    "unit.hour_short": "h",
    "unit.currency_per_kwh": "DKK/kWh",
  },
};

const FORM_FIELD_LABELS = {
  entity: "Energy price sensor",
  title: "Card title (optional)",
  default_view: "Default view",
  default_range: "Default time range",
  default_window_hours: "Default best window duration (hours)",
  currency_suffix: "Currency unit override (optional)",
  display_language: "Display language",
  low_ratio: "Relative low price threshold ratio",
  high_ratio: "Relative high price threshold ratio",
  absolute_low_entity: "Absolute low price helper entity (always cheap)",
  absolute_low_price: "Absolute low price static fallback",
  absolute_medium_entity: "Absolute medium price helper entity (at least medium)",
  absolute_medium_price: "Absolute medium price static fallback",
  absolute_high_entity: "Absolute high price helper entity (always expensive)",
  absolute_high_price: "Absolute high price static fallback",
  show_threshold_lines: "Show horizontal threshold lines on chart",
  show_extreme_labels: "Show min and max price labels on chart",
  show_kpis: "Show lowest and highest summary tiles",
  show_planner: "Show best time window planner",
  show_breakdown: "Show current price breakdown (when available)",
  show_periods: "Show price period chips",
  show_legend: "Show color legend",
};

function resolveLanguage(config, hass) {
  const configured =
    config?.display_language && config.display_language !== "auto"
      ? config.display_language
      : config?.language;
  const rawLanguage =
    configured || hass?.language || hass?.locale?.language || "en";
  return String(rawLanguage).split("-")[0].toLowerCase();
}

function resolveNumberLocale(language, hass) {
  if (hass?.locale?.language) {
    return hass.locale.language;
  }
  return language === "da" ? "da-DK" : "en-GB";
}

function translate(key, language) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[key] || TRANSLATIONS.en[key] || key;
}

function formatPriceValue(value, language, hass) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "--";
  }
  const locale = resolveNumberLocale(language, hass);
  return value.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function padTwoDigits(number) {
  return String(number).padStart(2, "0");
}

function formatTimeRange(startDate, intervalMinutes) {
  const endDate = new Date(startDate.getTime() + intervalMinutes * 60 * 1000);
  return `${padTwoDigits(startDate.getHours())}:${padTwoDigits(startDate.getMinutes())} - ${padTwoDigits(endDate.getHours())}:${padTwoDigits(endDate.getMinutes())}`;
}

function formatSpanRange(startDate, endDate) {
  return `${padTwoDigits(startDate.getHours())}:${padTwoDigits(startDate.getMinutes())} - ${padTwoDigits(endDate.getHours())}:${padTwoDigits(endDate.getMinutes())}`;
}

function formatHourShort(date) {
  return `${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;
}

function isSameCalendarDay(firstDate, secondDate) {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
}

function formatDayPrefix(date, nowDate, language) {
  return isSameCalendarDay(date, nowDate)
    ? translate("status.today", language)
    : translate("status.tomorrow", language);
}

class MjEnergyPriceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._viewMode = "chart";
    this._rangeMode = "both";
    this._windowHours = 2;
    this._selectedSlotKey = null;
    this._lockedSlotKey = null;
    this._selectedPeriodId = null;
    this._hasLoadedPreferences = false;
    this._hasStoredWindowHours = false;
    this._hasAppliedEntityDefaultWindow = false;
    this._lastStateSignature = null;
    this._renderContext = null;
    this._chartGeometry = null;
    this._chartWidthPx = 0;
    this._thresholdsOpen = false;
    this._resizeObserver = null;
    this._resizeRafId = null;
    this._refreshTimerId = null;
    this._hassThrottleTimerId = null;
    this._isScrubbing = false;
    this._hasDeferredRender = false;
    this._cachedSiblingsEntitiesRef = null;
    this._cachedSiblingsEntityId = "";
    this._cachedSiblingsResult = null;
  }

  connectedCallback() {
    this._startMinuteRefreshTimer();
    this._startResizeObserver();
    if (this._hass && this._config) {
      const signature = this._computeStateSignature();
      if (signature !== this._lastStateSignature) {
        this._lastStateSignature = signature;
        this._render();
      }
    }
  }

  disconnectedCallback() {
    this._stopMinuteRefreshTimer();
    this._stopResizeObserver();
    if (this._hassThrottleTimerId !== null) {
      window.clearTimeout(this._hassThrottleTimerId);
      this._hassThrottleTimerId = null;
    }
    this._isScrubbing = false;
    this._hasDeferredRender = false;
  }

  _startResizeObserver() {
    this._stopResizeObserver();
    if (typeof ResizeObserver !== "function") {
      return;
    }
    this._resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !this.isConnected) {
        return;
      }
      const wrapperRect = this.shadowRoot
        ?.querySelector(".chart-wrapper")
        ?.getBoundingClientRect();
      const rawWidth =
        wrapperRect && wrapperRect.width > 120
          ? wrapperRect.width
          : Math.max(0, (entry.contentRect?.width || 0) - 34);
      const measuredWidth = Math.round(rawWidth);
      if (measuredWidth < 200 || Math.abs(measuredWidth - this._chartWidthPx) < 8) {
        return;
      }
      this._chartWidthPx = measuredWidth;
      if (this._viewMode !== "chart" || this._isScrubbing || !this._hass || !this._config) {
        return;
      }
      if (this._resizeRafId !== null) {
        window.cancelAnimationFrame(this._resizeRafId);
      }
      this._resizeRafId = window.requestAnimationFrame(() => {
        this._resizeRafId = null;
        if (this.isConnected && !this._isScrubbing && this._viewMode === "chart") {
          this._render();
        }
      });
    });
    this._resizeObserver.observe(this);
  }

  _stopResizeObserver() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._resizeRafId !== null) {
      window.cancelAnimationFrame(this._resizeRafId);
      this._resizeRafId = null;
    }
  }

  _startMinuteRefreshTimer() {
    this._stopMinuteRefreshTimer();
    this._refreshTimerId = window.setInterval(() => {
      if (!this._hass || !this.isConnected || document.hidden || this._isScrubbing) {
        return;
      }
      const signature = this._computeStateSignature();
      if (signature !== this._lastStateSignature) {
        this._lastStateSignature = signature;
        this._render();
      }
    }, 60000);
  }

  _stopMinuteRefreshTimer() {
    if (this._refreshTimerId !== null) {
      window.clearInterval(this._refreshTimerId);
      this._refreshTimerId = null;
    }
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: "entity",
          required: true,
          selector: {
            entity: {
              filter: [{ domain: "sensor" }],
            },
          },
        },
        {
          name: "title",
          selector: { text: {} },
        },
        {
          type: "expandable",
          title: "Defaults",
          icon: "mdi:tune",
          flatten: true,
          schema: [
            {
              name: "default_view",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { label: "Chart", value: "chart" },
                    { label: "Timeline", value: "timeline" },
                  ],
                },
              },
            },
            {
              name: "default_range",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { label: "Today", value: "today" },
                    { label: "Tomorrow", value: "tomorrow" },
                    { label: "48 hours", value: "both" },
                  ],
                },
              },
            },
            {
              name: "default_window_hours",
              selector: {
                number: {
                  min: 1,
                  max: 4,
                  step: 1,
                  mode: "slider",
                  unit_of_measurement: "h",
                },
              },
            },
            {
              name: "currency_suffix",
              selector: { text: {} },
            },
            {
              name: "display_language",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { label: "Automatic (Home Assistant language)", value: "auto" },
                    { label: "Danish", value: "da" },
                    { label: "English", value: "en" },
                  ],
                },
              },
            },
          ],
        },
        {
          type: "expandable",
          title: "Price thresholds",
          icon: "mdi:cash-multiple",
          flatten: true,
          schema: [
            {
              name: "low_ratio",
              selector: {
                number: { min: 0.05, max: 0.95, step: 0.01, mode: "slider" },
              },
            },
            {
              name: "high_ratio",
              selector: {
                number: { min: 0.05, max: 0.95, step: 0.01, mode: "slider" },
              },
            },
            {
              name: "absolute_low_entity",
              selector: {
                entity: {
                  filter: [
                    { domain: "input_number" },
                    { domain: "number" },
                    { domain: "sensor" },
                  ],
                },
              },
            },
            {
              name: "absolute_low_price",
              selector: {
                number: { min: -5, max: 25, step: 0.05, mode: "box" },
              },
            },
            {
              name: "absolute_medium_entity",
              selector: {
                entity: {
                  filter: [
                    { domain: "input_number" },
                    { domain: "number" },
                    { domain: "sensor" },
                  ],
                },
              },
            },
            {
              name: "absolute_medium_price",
              selector: {
                number: { min: -5, max: 25, step: 0.05, mode: "box" },
              },
            },
            {
              name: "absolute_high_entity",
              selector: {
                entity: {
                  filter: [
                    { domain: "input_number" },
                    { domain: "number" },
                    { domain: "sensor" },
                  ],
                },
              },
            },
            {
              name: "absolute_high_price",
              selector: {
                number: { min: -5, max: 25, step: 0.05, mode: "box" },
              },
            },
          ],
        },
        {
          type: "expandable",
          title: "Display options",
          icon: "mdi:eye-outline",
          flatten: true,
          schema: [
            {
              name: "show_threshold_lines",
              selector: { boolean: {} },
            },
            {
              name: "show_extreme_labels",
              selector: { boolean: {} },
            },
            {
              name: "show_kpis",
              selector: { boolean: {} },
            },
            {
              name: "show_planner",
              selector: { boolean: {} },
            },
            {
              name: "show_breakdown",
              selector: { boolean: {} },
            },
            {
              name: "show_periods",
              selector: { boolean: {} },
            },
            {
              name: "show_legend",
              selector: { boolean: {} },
            },
          ],
        },
      ],
      computeLabel: (schema) => FORM_FIELD_LABELS[schema.name] || schema.name,
    };
  }

  static getStubConfig(hass, entities = []) {
    const states = hass?.states || {};
    const discoveredSetup = discoverEnergyPriceSetup(hass);
    const candidateEntity =
      discoveredSetup.priceEntity ||
      entities.find((entityId) => {
        if (!entityId.startsWith("sensor.")) {
          return false;
        }
        const attributes = states[entityId]?.attributes || {};
        return (
          Array.isArray(attributes.raw_today) ||
          Array.isArray(attributes.today) ||
          Array.isArray(attributes.prices)
        );
      }) ||
      entities.find((entityId) =>
        /^sensor\.(danish_energy_prices|energi_data_service|nordpool|tibber|epex|stromligning)/.test(
          entityId
        )
      ) ||
      "sensor.danish_energy_prices_current_price";

    const stub = {
      entity: candidateEntity,
      default_view: "chart",
      default_range: "both",
      default_window_hours: 2,
      show_threshold_lines: true,
      show_extreme_labels: true,
      show_kpis: true,
      show_planner: true,
      show_breakdown: true,
      show_periods: true,
      show_legend: true,
    };

    const lowThresholdEntity =
      discoveredSetup.thresholds.low ||
      (states["input_number.energy_price_threshold_low"]
        ? "input_number.energy_price_threshold_low"
        : null);
    const mediumThresholdEntity =
      discoveredSetup.thresholds.medium ||
      (states["input_number.energy_price_threshold_medium"]
        ? "input_number.energy_price_threshold_medium"
        : null);
    const highThresholdEntity =
      discoveredSetup.thresholds.high ||
      (states["input_number.energy_price_threshold_high"]
        ? "input_number.energy_price_threshold_high"
        : null);

    if (lowThresholdEntity) {
      stub.absolute_low_entity = lowThresholdEntity;
    }
    if (mediumThresholdEntity) {
      stub.absolute_medium_entity = mediumThresholdEntity;
    }
    if (highThresholdEntity) {
      stub.absolute_high_entity = highThresholdEntity;
    }

    return stub;
  }

  setConfig(config) {
    if (!config || !config.entity) {
      throw new Error("Please specify an energy price sensor entity.");
    }
    const previousConfig = this._config || {};
    const entityChanged = previousConfig.entity !== config.entity;
    const nextConfig = {
      entity: config.entity,
      title: config.title || "",
      display_language: config.display_language || "auto",
      default_view: config.default_view === "timeline" ? "timeline" : "chart",
      default_range: ["today", "tomorrow", "both"].includes(config.default_range)
        ? config.default_range
        : "both",
      default_window_hours: [1, 2, 3, 4].includes(Number(config.default_window_hours))
        ? Number(config.default_window_hours)
        : 2,
      has_explicit_window_hours: [1, 2, 3, 4].includes(
        Number(config.default_window_hours)
      ),
      low_ratio:
        typeof config.low_ratio === "number" ? config.low_ratio : 0.25,
      high_ratio:
        typeof config.high_ratio === "number" ? config.high_ratio : 0.66,
      absolute_low_entity: config.absolute_low_entity || "",
      absolute_medium_entity: config.absolute_medium_entity || "",
      absolute_high_entity: config.absolute_high_entity || "",
      price_level_entity: config.price_level_entity || "",
      cheapest_window_entity: config.cheapest_window_entity || "",
      in_cheapest_window_entity: config.in_cheapest_window_entity || "",
      absolute_low_price:
        typeof config.absolute_low_price === "number"
          ? config.absolute_low_price
          : null,
      absolute_medium_price:
        typeof config.absolute_medium_price === "number"
          ? config.absolute_medium_price
          : null,
      absolute_high_price:
        typeof config.absolute_high_price === "number"
          ? config.absolute_high_price
          : null,
      currency_suffix: config.currency_suffix || "",
      show_threshold_lines: config.show_threshold_lines !== false,
      show_extreme_labels: config.show_extreme_labels !== false,
      show_kpis: config.show_kpis !== false,
      show_planner: config.show_planner !== false,
      show_breakdown: config.show_breakdown !== false,
      show_periods: config.show_periods !== false,
      show_legend: config.show_legend !== false,
    };

    this._config = nextConfig;

    if (!this._hasLoadedPreferences || entityChanged) {
      this._viewMode = nextConfig.default_view;
      this._rangeMode = nextConfig.default_range;
      this._windowHours = nextConfig.default_window_hours;
      this._hasStoredWindowHours = false;
      this._hasAppliedEntityDefaultWindow = false;
      this._loadPreferences();
      this._hasLoadedPreferences = true;
    } else {
      // Allow live visual editor preview when default_* options change explicitly
      if (previousConfig.default_view !== nextConfig.default_view) {
        this._viewMode = nextConfig.default_view;
      }
      if (previousConfig.default_range !== nextConfig.default_range) {
        this._rangeMode = nextConfig.default_range;
      }
      if (
        previousConfig.default_window_hours !== nextConfig.default_window_hours
      ) {
        this._windowHours = nextConfig.default_window_hours;
      }
    }

    this._lastStateSignature = null;
    if (this._hass) {
      this._render();
    }
  }

  _storageKey() {
    return `mj_energy_price_card_prefs:${this._config?.entity || "default"}`;
  }

  _loadPreferences() {
    try {
      const rawValue = window.localStorage?.getItem(this._storageKey());
      if (!rawValue) {
        return;
      }
      const parsed = JSON.parse(rawValue);
      if (parsed && typeof parsed === "object") {
        if (parsed.viewMode === "chart" || parsed.viewMode === "timeline") {
          this._viewMode = parsed.viewMode;
        }
        if (["today", "tomorrow", "both"].includes(parsed.rangeMode)) {
          this._rangeMode = parsed.rangeMode;
        }
        if ([1, 2, 3, 4].includes(Number(parsed.windowHours))) {
          this._windowHours = Number(parsed.windowHours);
          this._hasStoredWindowHours = true;
        }
      }
    } catch (_err) {
      // Ignore storage read errors in restricted environments
    }
  }

  _savePreferences() {
    try {
      window.localStorage?.setItem(
        this._storageKey(),
        JSON.stringify({
          viewMode: this._viewMode,
          rangeMode: this._rangeMode,
          windowHours: this._windowHours,
        })
      );
    } catch (_err) {
      // Ignore storage write errors in restricted environments
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.isConnected) {
      return;
    }
    if (this._isScrubbing) {
      this._hasDeferredRender = true;
      return;
    }
    if (this._lastStateSignature === null) {
      const signature = this._computeStateSignature();
      this._lastStateSignature = signature;
      this._render();
      return;
    }
    if (this._hassThrottleTimerId !== null) {
      return;
    }
    this._hassThrottleTimerId = window.setTimeout(() => {
      this._hassThrottleTimerId = null;
      if (!this.isConnected || this._isScrubbing) {
        return;
      }
      const signature = this._computeStateSignature();
      if (signature !== this._lastStateSignature) {
        this._lastStateSignature = signature;
        this._render();
      }
    }, 250);
  }

  getCardSize() {
    return 7;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
    };
  }

  _resolveLinkedEntities() {
    const states = this._hass?.states || {};
    const entitiesRegistry = this._hass?.entities || null;
    const entityId = this._config?.entity || "";
    let siblings = this._cachedSiblingsResult;
    if (
      !siblings ||
      this._cachedSiblingsEntitiesRef !== entitiesRegistry ||
      this._cachedSiblingsEntityId !== entityId
    ) {
      siblings = discoverEnergyPriceSiblings(this._hass, entityId);
      this._cachedSiblingsEntitiesRef = entitiesRegistry;
      this._cachedSiblingsEntityId = entityId;
      this._cachedSiblingsResult = siblings;
    }
    const pickExisting = (configuredId, siblingId) => {
      if (configuredId && states[configuredId]) {
        return configuredId;
      }
      if (siblingId && states[siblingId]) {
        return siblingId;
      }
      return "";
    };
    return {
      lowEntity: pickExisting(
        this._config?.absolute_low_entity,
        siblings.thresholds.low
      ),
      mediumEntity: pickExisting(
        this._config?.absolute_medium_entity,
        siblings.thresholds.medium
      ),
      highEntity: pickExisting(
        this._config?.absolute_high_entity,
        siblings.thresholds.high
      ),
      priceLevelEntity: pickExisting(
        this._config?.price_level_entity,
        siblings.priceLevelEntity
      ),
      cheapestWindowEntity: pickExisting(
        this._config?.cheapest_window_entity,
        siblings.cheapestWindowEntity
      ),
      inCheapestWindowEntity: pickExisting(
        this._config?.in_cheapest_window_entity,
        siblings.inCheapestWindowEntity
      ),
    };
  }

  _computeStateSignature() {
    if (!this._hass || !this._config.entity) {
      return "";
    }
    const entityState = this._hass.states[this._config.entity];
    const attrs = entityState?.attributes || {};
    const linked = this._resolveLinkedEntities();
    const lowState = linked.lowEntity
      ? this._hass.states[linked.lowEntity]?.state
      : "";
    const mediumState = linked.mediumEntity
      ? this._hass.states[linked.mediumEntity]?.state
      : "";
    const highState = linked.highEntity
      ? this._hass.states[linked.highEntity]?.state
      : "";
    const priceLevelState = linked.priceLevelEntity
      ? this._hass.states[linked.priceLevelEntity]?.state
      : "";
    const inCheapestWindowState = linked.inCheapestWindowEntity
      ? this._hass.states[linked.inCheapestWindowEntity]?.state
      : "";
    const cheapestWindowState = linked.cheapestWindowEntity
      ? `${this._hass.states[linked.cheapestWindowEntity]?.state}:${this._hass.states[linked.cheapestWindowEntity]?.attributes?.time_window || ""}`
      : "";
    const currentMinuteBucket = Math.floor(Date.now() / 60000);
    return [
      entityState?.state,
      entityState?.last_updated,
      attrs.tomorrow_valid,
      attrs.spot_price,
      attrs.grid_tariff,
      attrs.system_tariff,
      attrs.transmission_tariff,
      attrs.electricity_tax,
      attrs.supplier_surcharge,
      lowState,
      mediumState,
      highState,
      priceLevelState,
      inCheapestWindowState,
      cheapestWindowState,
      this._hass.language,
      currentMinuteBucket,
    ].join("|");
  }

  _resolveThreshold(linkedEntityId, staticKey, levelAttrKey, priceLevelEntityId) {
    if (linkedEntityId && this._hass?.states?.[linkedEntityId]) {
      const numericState = Number(this._hass.states[linkedEntityId].state);
      if (!Number.isNaN(numericState) && Number.isFinite(numericState)) {
        return numericState;
      }
    }
    const staticValue = this._config[staticKey];
    if (typeof staticValue === "number" && !Number.isNaN(staticValue)) {
      return staticValue;
    }
    if (priceLevelEntityId && levelAttrKey && this._hass?.states?.[priceLevelEntityId]) {
      const attrValue = Number(
        this._hass.states[priceLevelEntityId].attributes?.[levelAttrKey]
      );
      if (
        this._hass.states[priceLevelEntityId].attributes?.[levelAttrKey] != null &&
        !Number.isNaN(attrValue) &&
        Number.isFinite(attrValue)
      ) {
        return attrValue;
      }
    }
    return null;
  }

  _parseRawEntries(rawList) {
    if (!Array.isArray(rawList) || !rawList.length) {
      return [];
    }

    const parsed = rawList
      .map((entry) => {
        if (!entry || typeof entry !== "object") {
          return null;
        }
        const rawTime =
          entry.hour ??
          entry.start ??
          entry.startsAt ??
          entry.starts_at ??
          entry.start_time ??
          entry.time;
        const rawPrice =
          entry.price ?? entry.value ?? entry.total ?? entry.price_per_kwh;
        const timestamp = new Date(rawTime);
        const price = Number(rawPrice);
        if (Number.isNaN(timestamp.getTime()) || Number.isNaN(price)) {
          return null;
        }
        return { start: timestamp, price };
      })
      .filter(Boolean)
      .sort((first, second) => first.start.getTime() - second.start.getTime());

    const intervalMinutes =
      parsed.length >= 2
        ? Math.max(
            15,
            Math.round(
              (parsed[1].start.getTime() - parsed[0].start.getTime()) / 60000
            )
          )
        : 60;

    return parsed.map((slot) => ({
      ...slot,
      intervalMinutes,
      key: slot.start.toISOString(),
    }));
  }

  _parseFlatPriceList(fallbackList, dayOffset) {
    if (!Array.isArray(fallbackList) || !fallbackList.length) {
      return [];
    }
    const nowDate = new Date();
    const baseDay = new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate() + dayOffset,
      0,
      0,
      0,
      0
    );
    const intervalMinutes = fallbackList.length >= 92 ? 15 : 60;
    return fallbackList
      .map((rawValue, index) => {
        const price = Number(rawValue);
        if (Number.isNaN(price)) {
          return null;
        }
        const start = new Date(
          baseDay.getTime() + index * intervalMinutes * 60000
        );
        return {
          start,
          price,
          dayOffset,
          intervalMinutes,
          key: start.toISOString(),
        };
      })
      .filter(Boolean);
  }

  _extractDayDatasets(attributes) {
    const nowDate = new Date();
    const tomorrowDate = new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate() + 1
    );

    let todaySlots = [];
    let tomorrowSlots = [];

    // 1. Standard split attributes (Energi Data Service, Nordpool)
    if (Array.isArray(attributes.raw_today) && attributes.raw_today.length) {
      todaySlots = this._parseRawEntries(attributes.raw_today).map((slot) => ({
        ...slot,
        dayOffset: 0,
      }));
    } else if (Array.isArray(attributes.today) && attributes.today.length) {
      todaySlots = this._parseFlatPriceList(attributes.today, 0);
    }

    const tomorrowAllowed =
      attributes.tomorrow_valid === undefined
        ? true
        : Boolean(attributes.tomorrow_valid);

    if (tomorrowAllowed) {
      if (
        Array.isArray(attributes.raw_tomorrow) &&
        attributes.raw_tomorrow.length
      ) {
        tomorrowSlots = this._parseRawEntries(attributes.raw_tomorrow).map(
          (slot) => ({
            ...slot,
            dayOffset: 1,
          })
        );
      } else if (
        Array.isArray(attributes.tomorrow) &&
        attributes.tomorrow.length
      ) {
        tomorrowSlots = this._parseFlatPriceList(attributes.tomorrow, 1);
      }
    }

    // 2. Combined array fallback (Stromligning, EPEX Spot, Tibber custom sensors)
    if (!todaySlots.length) {
      const combinedSource = Array.isArray(attributes.prices)
        ? attributes.prices
        : Array.isArray(attributes.data)
          ? attributes.data
          : null;
      if (combinedSource && combinedSource.length) {
        const parsedCombined = this._parseRawEntries(combinedSource);
        todaySlots = parsedCombined
          .filter((slot) => isSameCalendarDay(slot.start, nowDate))
          .map((slot) => ({ ...slot, dayOffset: 0 }));
        tomorrowSlots = parsedCombined
          .filter((slot) => isSameCalendarDay(slot.start, tomorrowDate))
          .map((slot) => ({ ...slot, dayOffset: 1 }));
      }
    }

    return {
      todayRawSlots: todaySlots,
      tomorrowRawSlots: tomorrowSlots,
      hasTomorrow: tomorrowSlots.length > 0,
    };
  }

  _classifyDaySlots(slots, thresholds) {
    if (!slots.length) {
      return {
        slots: [],
        minSlot: null,
        maxSlot: null,
        averagePrice: null,
        isExtremeDay: false,
      };
    }

    let minSlot = slots[0];
    let maxSlot = slots[0];
    let totalPrice = 0;

    for (const slot of slots) {
      totalPrice += slot.price;
      if (slot.price < minSlot.price) {
        minSlot = slot;
      }
      if (slot.price > maxSlot.price) {
        maxSlot = slot;
      }
    }

    const averagePrice = totalPrice / slots.length;
    const priceSpan = maxSlot.price - minSlot.price;
    const isExtremeDay =
      thresholds.high !== null &&
      minSlot.price >= thresholds.high &&
      maxSlot.price >= thresholds.high;

    const enrichedSlots = slots.map((slot) => {
      const isLowest = slot.key === minSlot.key;
      const isHighest = slot.key === maxSlot.key;
      let tier = "medium";

      if (isExtremeDay && isHighest) {
        tier = "extreme";
      } else if (thresholds.low !== null && slot.price <= thresholds.low) {
        tier = "low";
      } else if (thresholds.high !== null && slot.price >= thresholds.high) {
        tier = "high";
      } else {
        const relativeRatio =
          priceSpan > 0 ? (slot.price - minSlot.price) / priceSpan : 0;
        if (relativeRatio <= this._config.low_ratio) {
          tier = "low";
        } else if (relativeRatio <= this._config.high_ratio) {
          tier = "medium";
        } else {
          tier = "high";
        }
        if (
          thresholds.medium !== null &&
          slot.price >= thresholds.medium &&
          tier === "low"
        ) {
          tier = "medium";
        }
      }

      return {
        ...slot,
        tier,
        isLowest,
        isHighest,
      };
    });

    return {
      slots: enrichedSlots,
      minSlot: enrichedSlots.find((slot) => slot.isLowest) || enrichedSlots[0],
      maxSlot: enrichedSlots.find((slot) => slot.isHighest) || enrichedSlots[0],
      averagePrice,
      isExtremeDay,
    };
  }

  _findBestUpcomingWindow(scopedSlots, filterFromMs, windowHours) {
    const candidateSlots =
      filterFromMs > 0
        ? scopedSlots.filter(
            (slot) =>
              slot.start.getTime() + slot.intervalMinutes * 60000 > filterFromMs
          )
        : scopedSlots;
    if (!candidateSlots.length) {
      return null;
    }

    const intervalMinutes = candidateSlots[0].intervalMinutes || 60;
    const slotsNeeded = Math.max(
      1,
      Math.round((windowHours * 60) / intervalMinutes)
    );
    if (candidateSlots.length < slotsNeeded) {
      return null;
    }

    let bestStartIndex = -1;
    let bestAverage = Infinity;

    for (
      let index = 0;
      index <= candidateSlots.length - slotsNeeded;
      index += 1
    ) {
      let sum = 0;
      let isContiguous = true;

      for (let offset = 0; offset < slotsNeeded; offset += 1) {
        const currentSlot = candidateSlots[index + offset];
        sum += currentSlot.price;
        if (offset > 0) {
          const previousSlot = candidateSlots[index + offset - 1];
          const expectedGapMs = previousSlot.intervalMinutes * 60000;
          const actualGapMs =
            currentSlot.start.getTime() - previousSlot.start.getTime();
          if (Math.abs(actualGapMs - expectedGapMs) > 60000) {
            isContiguous = false;
            break;
          }
        }
      }

      if (!isContiguous) {
        continue;
      }

      const candidateAverage = sum / slotsNeeded;
      if (candidateAverage < bestAverage) {
        bestAverage = candidateAverage;
        bestStartIndex = index;
      }
    }

    if (bestStartIndex < 0) {
      return null;
    }

    const windowSlots = candidateSlots.slice(
      bestStartIndex,
      bestStartIndex + slotsNeeded
    );
    const firstSlot = windowSlots[0];
    const lastSlot = windowSlots[windowSlots.length - 1];
    const endDate = new Date(
      lastSlot.start.getTime() + lastSlot.intervalMinutes * 60000
    );
    const prices = windowSlots.map((slot) => slot.price);

    return {
      id: "best_window",
      kind: "best_window",
      tier: firstSlot.tier,
      dayOffset: firstSlot.dayOffset,
      start: firstSlot.start,
      end: endDate,
      averagePrice: bestAverage,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      slots: windowSlots,
      keys: new Set(windowSlots.map((slot) => slot.key)),
      firstKey: firstSlot.key,
    };
  }

  _groupUpcomingPeriods(scopedSlots, filterFromMs) {
    const candidateSlots =
      filterFromMs > 0
        ? scopedSlots.filter(
            (slot) =>
              slot.start.getTime() + slot.intervalMinutes * 60000 > filterFromMs
          )
        : scopedSlots;
    if (!candidateSlots.length) {
      return [];
    }

    const groups = [];
    for (const slot of candidateSlots) {
      const lastGroup = groups[groups.length - 1];
      if (
        lastGroup &&
        lastGroup.tier === slot.tier &&
        lastGroup.dayOffset === slot.dayOffset
      ) {
        lastGroup.slots.push(slot);
        lastGroup.end = new Date(
          slot.start.getTime() + slot.intervalMinutes * 60000
        );
        lastGroup.priceSum += slot.price;
        lastGroup.minPrice = Math.min(lastGroup.minPrice, slot.price);
        lastGroup.maxPrice = Math.max(lastGroup.maxPrice, slot.price);
      } else {
        groups.push({
          tier: slot.tier,
          dayOffset: slot.dayOffset,
          start: slot.start,
          end: new Date(slot.start.getTime() + slot.intervalMinutes * 60000),
          slots: [slot],
          priceSum: slot.price,
          minPrice: slot.price,
          maxPrice: slot.price,
        });
      }
    }

    return groups.slice(0, 8).map((group) => ({
      ...group,
      id: `period:${group.start.toISOString()}:${group.end.toISOString()}`,
      kind: "period",
      averagePrice: group.priceSum / group.slots.length,
      keys: new Set(group.slots.map((slot) => slot.key)),
    }));
  }

  _tierColorCss(tier) {
    switch (tier) {
      case "low":
        return "var(--energy-tier-low, var(--success-color, #43a047))";
      case "medium":
        return "var(--energy-tier-medium, var(--warning-color, #ffa600))";
      case "high":
        return "var(--energy-tier-high, var(--error-color, #db4437))";
      case "extreme":
        return "var(--energy-tier-extreme, #c026d3)";
      default:
        return "var(--primary-color)";
    }
  }

  _computeIndexSpanForKeys(visibleSlots, keySet) {
    if (!keySet || !keySet.size || !visibleSlots.length) {
      return null;
    }
    let startIndex = -1;
    let endIndex = -1;
    visibleSlots.forEach((slot, index) => {
      if (keySet.has(slot.key)) {
        if (startIndex === -1) {
          startIndex = index;
        }
        endIndex = index;
      }
    });
    if (startIndex === -1) {
      return null;
    }
    return { startIndex, endIndex };
  }

  _renderChartSvg(
    visibleSlots,
    nowMs,
    bestWindow,
    selectedPeriod,
    selectedSlotKey,
    thresholds,
    language,
    currencySuffix
  ) {
    const hostWidth = this.getBoundingClientRect?.().width || 0;
    const measuredChartWidth =
      this._chartWidthPx > 0
        ? this._chartWidthPx
        : hostWidth > 220
          ? Math.round(hostWidth - 34)
          : 640;
    const svgWidth = Math.max(280, Math.min(1200, Math.round(measuredChartWidth)));
    const svgHeight = Math.max(216, Math.min(276, Math.round(188 + svgWidth * 0.095)));
    const paddingTop = 42;
    const paddingRight = svgWidth < 380 ? 34 : 40;
    const paddingBottom = 28;
    const paddingLeft = svgWidth < 380 ? 36 : 42;
    const plotWidth = svgWidth - paddingLeft - paddingRight;
    const plotHeight = svgHeight - paddingTop - paddingBottom;

    const prices = visibleSlots.map((slot) => slot.price);
    const rawMin = Math.min(...prices, 0);
    const rawMax = Math.max(...prices, 0.5);
    const yMin = rawMin < 0 ? Math.floor(rawMin * 2) / 2 : 0;
    const yMax = Math.ceil((rawMax + 0.35) * 2) / 2;
    const ySpan = Math.max(0.5, yMax - yMin);

    const priceToY = (price) =>
      paddingTop + plotHeight - ((price - yMin) / ySpan) * plotHeight;
    const zeroY = priceToY(0);

    const tickCount = 4;
    const yGridLines = [];
    for (let step = 0; step <= tickCount; step += 1) {
      const value = yMin + (ySpan * step) / tickCount;
      const yPos = priceToY(value);
      yGridLines.push(`
        <line x1="${paddingLeft}" y1="${yPos.toFixed(1)}" x2="${svgWidth - paddingRight}" y2="${yPos.toFixed(1)}" class="grid-line ${Math.abs(value) < 0.001 ? "zero-line" : ""}" />
        <text x="${paddingLeft - 6}" y="${(yPos + 3.5).toFixed(1)}" text-anchor="end" class="axis-label">${formatPriceValue(value, language, this._hass)}</text>
      `);
    }

    // Dynamic live threshold lines synced to shared input_number helpers
    const thresholdLinesMarkup = [];
    if (this._config.show_threshold_lines && thresholds) {
      const thresholdDefinitions = [
        { value: thresholds.low, tier: "low" },
        { value: thresholds.medium, tier: "medium" },
        { value: thresholds.high, tier: "high" },
      ];
      thresholdDefinitions.forEach((entry) => {
        if (
          typeof entry.value === "number" &&
          entry.value >= yMin &&
          entry.value <= yMax
        ) {
          const lineY = priceToY(entry.value);
          const strokeColor = this._tierColorCss(entry.tier);
          thresholdLinesMarkup.push(`
            <line
              x1="${paddingLeft}"
              y1="${lineY.toFixed(1)}"
              x2="${svgWidth - paddingRight}"
              y2="${lineY.toFixed(1)}"
              stroke="${strokeColor}"
              class="threshold-line"
            />
            <text
              x="${svgWidth - paddingRight + 4}"
              y="${(lineY + 3.2).toFixed(1)}"
              fill="${strokeColor}"
              class="threshold-label"
            >${formatPriceValue(entry.value, language, this._hass)}</text>
          `);
        }
      });
    }

    const slotCount = visibleSlots.length;
    const slotWidth = plotWidth / Math.max(1, slotCount);
    const barGap = Math.max(
      0.5,
      Math.min(6, slotWidth * (slotCount > 48 ? 0.14 : 0.18))
    );
    const barWidth = Math.max(1.2, slotWidth - barGap);

    this._chartGeometry = {
      svgWidth,
      paddingLeft,
      paddingRight,
      plotWidth,
      slotCount,
    };

    // Subtle background tint for Tomorrow's half in 48-hour mode + midnight divider
    let tomorrowShadeMarkup = "";
    let midnightDividerMarkup = "";
    let midnightDividerX = null;
    for (let index = 1; index < visibleSlots.length; index += 1) {
      if (visibleSlots[index].dayOffset !== visibleSlots[index - 1].dayOffset) {
        midnightDividerX = paddingLeft + index * slotWidth;
        const tomorrowWidth = svgWidth - paddingRight - midnightDividerX;
        tomorrowShadeMarkup = `
          <rect
            x="${midnightDividerX.toFixed(1)}"
            y="${paddingTop}"
            width="${Math.max(0, tomorrowWidth).toFixed(1)}"
            height="${plotHeight}"
            class="tomorrow-shade"
          />
        `;
        midnightDividerMarkup = `
          <line x1="${midnightDividerX.toFixed(1)}" y1="${paddingTop - 10}" x2="${midnightDividerX.toFixed(1)}" y2="${svgHeight - paddingBottom}" class="midnight-line" />
          <text x="${(midnightDividerX + 6).toFixed(1)}" y="12" class="day-divider-label">${translate("status.tomorrow", language)}</text>
        `;
        break;
      }
    }

    // Best window persistent band & top bracket in its own clean header lane
    let bestWindowOverlayMarkup = "";
    const bestSpan = this._computeIndexSpanForKeys(
      visibleSlots,
      bestWindow?.keys
    );
    let bestBadgeX = null;
    if (bestSpan && this._config.show_planner) {
      const bandX = paddingLeft + bestSpan.startIndex * slotWidth;
      const bandWidth =
        (bestSpan.endIndex - bestSpan.startIndex + 1) * slotWidth;
      const rawCenterX = bandX + bandWidth / 2;
      const badgeText = translate("planner.badge", language);
      const halfBadgeWidth = Math.max(16, badgeText.length * 3.6);
      let labelX = rawCenterX;
      let labelAnchor = "middle";
      if (rawCenterX + halfBadgeWidth > svgWidth - 4) {
        labelX = svgWidth - 4;
        labelAnchor = "end";
      } else if (rawCenterX - halfBadgeWidth < 4) {
        labelX = 4;
        labelAnchor = "start";
      }
      bestBadgeX = labelX;
      bestWindowOverlayMarkup = `
        <g class="best-window-overlay">
          <rect
            x="${bandX.toFixed(1)}"
            y="${paddingTop}"
            width="${bandWidth.toFixed(1)}"
            height="${plotHeight}"
            rx="4"
            class="best-window-band"
          />
          <rect
            x="${bandX.toFixed(1)}"
            y="${paddingTop}"
            width="${bandWidth.toFixed(1)}"
            height="3.5"
            rx="1.5"
            class="best-window-cap"
          />
          <text
            x="${labelX.toFixed(1)}"
            y="${(paddingTop - 10).toFixed(1)}"
            text-anchor="${labelAnchor}"
            class="best-window-label"
          >${badgeText}</text>
        </g>
      `;
    }

    // Active selected period overlay (when user taps a price period or Best Window)
    let selectedPeriodOverlayMarkup = "";
    const selectedPeriodKeys = selectedPeriod?.keys || null;
    const selectedSpan = this._computeIndexSpanForKeys(
      visibleSlots,
      selectedPeriodKeys
    );
    if (selectedSpan && selectedPeriod) {
      const periodX = paddingLeft + selectedSpan.startIndex * slotWidth;
      const periodWidth =
        (selectedSpan.endIndex - selectedSpan.startIndex + 1) * slotWidth;
      const accentColor =
        selectedPeriod.kind === "best_window"
          ? "var(--primary-color)"
          : this._tierColorCss(selectedPeriod.tier);
      selectedPeriodOverlayMarkup = `
        <g class="selected-period-group">
          <rect
            x="${periodX.toFixed(1)}"
            y="${paddingTop}"
            width="${periodWidth.toFixed(1)}"
            height="${plotHeight}"
            rx="5"
            fill="${accentColor}"
            stroke="${accentColor}"
            class="selected-period-band"
          />
          <rect
            x="${periodX.toFixed(1)}"
            y="${paddingTop}"
            width="${periodWidth.toFixed(1)}"
            height="4"
            rx="2"
            fill="${accentColor}"
            class="selected-period-cap"
          />
        </g>
      `;
    }

    const barsMarkup = [];
    const xAxisLabels = [];
    const markerMarkup = [];
    const placedExtremeLabels = [];
    let nowLineMarkup = "";
    let selectedCenterX = null;

    const totalHours = visibleSlots.reduce(
      (sum, slot) => sum + (slot.intervalMinutes || 60) / 60,
      0
    );
    const labelStep =
      totalHours > 36
        ? svgWidth < 460
          ? 8
          : 6
        : totalHours > 24
          ? 4
          : svgWidth < 340
            ? 4
            : 3;
    const hasSelectedPeriod = Boolean(
      selectedPeriodKeys && selectedPeriodKeys.size
    );

    visibleSlots.forEach((slot, index) => {
      const slotStartMs = slot.start.getTime();
      const slotEndMs = slotStartMs + slot.intervalMinutes * 60000;
      const isPast = slotEndMs <= nowMs;
      const isCurrent = slotStartMs <= nowMs && nowMs < slotEndMs;
      const isSelected =
        !hasSelectedPeriod &&
        Boolean(selectedSlotKey) &&
        slot.key === selectedSlotKey;
      const isInSelectedPeriod =
        hasSelectedPeriod && selectedPeriodKeys.has(slot.key);
      const isOutsideSelectedPeriod =
        hasSelectedPeriod && !selectedPeriodKeys.has(slot.key);

      const xPos = paddingLeft + index * slotWidth + barGap / 2;
      const centerX = paddingLeft + (index + 0.5) * slotWidth;
      if (isSelected) {
        selectedCenterX = centerX;
      }
      const valueY = priceToY(slot.price);
      const barY = Math.min(valueY, zeroY);
      const barHeight = Math.max(2, Math.abs(zeroY - valueY));
      const radius = Math.min(svgWidth >= 600 ? 5 : 4, barWidth / 2, barHeight / 2);

      barsMarkup.push(`
        <g class="bar-group" data-slot-key="${slot.key}" tabindex="0" role="button" aria-label="${formatTimeRange(slot.start, slot.intervalMinutes)} ${formatPriceValue(slot.price, language, this._hass)}">
          <title>${formatTimeRange(slot.start, slot.intervalMinutes)} · ${formatPriceValue(slot.price, language, this._hass)} ${currencySuffix} (${translate(`tier.${slot.tier}`, language)})</title>
          <rect x="${(paddingLeft + index * slotWidth).toFixed(1)}" y="${paddingTop}" width="${slotWidth.toFixed(1)}" height="${plotHeight}" fill="transparent" />
          <rect
            data-bar-key="${slot.key}"
            data-center-x="${centerX.toFixed(1)}"
            x="${xPos.toFixed(1)}"
            y="${barY.toFixed(1)}"
            width="${barWidth.toFixed(1)}"
            height="${barHeight.toFixed(1)}"
            rx="${radius.toFixed(1)}"
            fill="${this._tierColorCss(slot.tier)}"
            class="price-bar ${isPast ? "is-past" : ""} ${isSelected ? "is-selected" : ""} ${isCurrent ? "is-current" : ""} ${isInSelectedPeriod ? "is-period-active" : ""} ${isOutsideSelectedPeriod ? "is-period-dimmed" : ""}"
          />
        </g>
      `);

      if (isCurrent) {
        const fraction = Math.min(
          1,
          Math.max(0, (nowMs - slotStartMs) / (slotEndMs - slotStartMs))
        );
        const nowX = paddingLeft + (index + fraction) * slotWidth;
        nowLineMarkup = `
          <line x1="${nowX.toFixed(1)}" y1="${paddingTop - 6}" x2="${nowX.toFixed(1)}" y2="${svgHeight - paddingBottom}" class="now-line" />
          <circle cx="${nowX.toFixed(1)}" cy="${(paddingTop - 6).toFixed(1)}" r="3.5" class="now-dot" />
        `;
      }

      if (slot.isLowest || slot.isHighest) {
        const markerY = Math.max(paddingTop + 5, barY - 5);
        const labelText = formatPriceValue(slot.price, language, this._hass);
        const clampedLabelX = Math.min(
          svgWidth - paddingRight - 14,
          Math.max(paddingLeft + 14, centerX)
        );
        let labelY = Math.max(paddingTop - 5, markerY - 7);

        // Avoid collisions with previously placed extreme labels or the Best badge
        for (const existing of placedExtremeLabels) {
          if (
            Math.abs(existing.x - clampedLabelX) < 34 &&
            Math.abs(existing.y - labelY) < 12
          ) {
            labelY = Math.max(12, existing.y - 12);
          }
        }
        if (
          bestBadgeX !== null &&
          Math.abs(bestBadgeX - clampedLabelX) < 34 &&
          Math.abs(paddingTop - 18 - labelY) < 11
        ) {
          labelY = Math.min(paddingTop - 4, markerY - 6);
        }
        placedExtremeLabels.push({ x: clampedLabelX, y: labelY });

        markerMarkup.push(`
          <circle cx="${centerX.toFixed(1)}" cy="${markerY.toFixed(1)}" r="3" fill="${this._tierColorCss(slot.tier)}" class="extreme-marker" />
          ${
            this._config.show_extreme_labels
              ? `<text x="${clampedLabelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="${this._tierColorCss(slot.tier)}" class="extreme-value-label">${labelText}</text>`
              : ""
          }
        `);
      }

      if (
        slot.start.getMinutes() === 0 &&
        slot.start.getHours() % labelStep === 0
      ) {
        xAxisLabels.push(`
          <text x="${centerX.toFixed(1)}" y="${svgHeight - 8}" text-anchor="middle" class="axis-label">${padTwoDigits(slot.start.getHours())}</text>
        `);
      }
    });

    const hasCustomSelection =
      !hasSelectedPeriod &&
      Boolean(this._selectedSlotKey) &&
      selectedCenterX !== null;
    const scrubX =
      selectedCenterX !== null ? selectedCenterX.toFixed(1) : paddingLeft;
    const scrubLineMarkup = `
      <line
        x1="${scrubX}"
        y1="${paddingTop - 6}"
        x2="${scrubX}"
        y2="${svgHeight - paddingBottom}"
        class="scrub-line ${hasCustomSelection ? "" : "is-hidden"}"
      />
    `;

    return `
      <svg viewBox="0 0 ${svgWidth} ${svgHeight}" width="${svgWidth}" height="${svgHeight}" class="price-svg" preserveAspectRatio="xMidYMid meet">
        ${tomorrowShadeMarkup}
        ${yGridLines.join("")}
        ${bestWindowOverlayMarkup}
        ${selectedPeriodOverlayMarkup}
        ${thresholdLinesMarkup.join("")}
        ${midnightDividerMarkup}
        ${barsMarkup.join("")}
        ${nowLineMarkup}
        ${scrubLineMarkup}
        ${markerMarkup.join("")}
        ${xAxisLabels.join("")}
      </svg>
    `;
  }

  _renderTimelineRow(
    dayLabel,
    dayData,
    nowMs,
    bestWindowKeys,
    selectedPeriodKeys,
    selectedSlotKey,
    language
  ) {
    if (!dayData || !dayData.slots.length) {
      return "";
    }

    const hasSelectedPeriod = Boolean(
      selectedPeriodKeys && selectedPeriodKeys.size
    );

    const segments = dayData.slots
      .map((slot) => {
        const slotStartMs = slot.start.getTime();
        const slotEndMs = slotStartMs + slot.intervalMinutes * 60000;
        const isPast = slotEndMs <= nowMs;
        const isCurrent = slotStartMs <= nowMs && nowMs < slotEndMs;
        const isSelected =
          !hasSelectedPeriod &&
          Boolean(selectedSlotKey) &&
          slot.key === selectedSlotKey;
        const isBestWindow =
          this._config.show_planner &&
          bestWindowKeys &&
          bestWindowKeys.has(slot.key);
        const isInSelectedPeriod =
          hasSelectedPeriod && selectedPeriodKeys.has(slot.key);
        const isOutsideSelectedPeriod =
          hasSelectedPeriod && !selectedPeriodKeys.has(slot.key);

        return `
          <div
            class="timeline-segment ${isPast ? "is-past" : ""} ${isCurrent ? "is-current" : ""} ${isSelected ? "is-selected" : ""} ${isBestWindow ? "is-best-window" : ""} ${isInSelectedPeriod ? "is-period-active" : ""} ${isOutsideSelectedPeriod ? "is-period-dimmed" : ""}"
            data-slot-key="${slot.key}"
            style="background-color: ${this._tierColorCss(slot.tier)};"
            title="${formatTimeRange(slot.start, slot.intervalMinutes)} · ${formatPriceValue(slot.price, language, this._hass)}"
            aria-label="${formatTimeRange(slot.start, slot.intervalMinutes)} ${formatPriceValue(slot.price, language, this._hass)}"
          >
            ${slot.isLowest ? '<span class="segment-pin pin-low"></span>' : ""}
            ${slot.isHighest ? '<span class="segment-pin pin-high"></span>' : ""}
          </div>
        `;
      })
      .join("");

    const ticks = ["00", "03", "06", "09", "12", "15", "18", "21", "24"]
      .map((label) => `<span>${label}</span>`)
      .join("");

    return `
      <div class="timeline-day">
        <div class="timeline-day-header">
          <span class="timeline-day-title">${dayLabel}</span>
          <span class="timeline-day-range">
            ${formatPriceValue(dayData.minSlot.price, language, this._hass)} – ${formatPriceValue(dayData.maxSlot.price, language, this._hass)}
          </span>
        </div>
        <div class="timeline-ribbon" data-day-offset="${dayData.slots[0].dayOffset}">${segments}</div>
        <div class="timeline-ticks">${ticks}</div>
      </div>
    `;
  }

  _buildInspectBarHtml(inspectedSlot, selectedPeriod = null) {
    const context = this._renderContext;
    if (!context) {
      return "";
    }
    const { currentSlot, bestWindow, language, currencySuffix, nowDate } =
      context;

    if (selectedPeriod) {
      const startDayLabel = formatDayPrefix(
        selectedPeriod.start,
        nowDate,
        language
      );
      const isCrossDay = !isSameCalendarDay(
        selectedPeriod.start,
        new Date(selectedPeriod.end.getTime() - 1000)
      );
      const rangeText = isCrossDay
        ? `${startDayLabel} ${formatHourShort(selectedPeriod.start)} - ${formatDayPrefix(new Date(selectedPeriod.end.getTime() - 1000), nowDate, language)} ${formatHourShort(selectedPeriod.end)}`
        : `${startDayLabel} ${formatSpanRange(selectedPeriod.start, selectedPeriod.end)}`;
      const dotColor =
        selectedPeriod.kind === "best_window"
          ? "var(--primary-color)"
          : this._tierColorCss(selectedPeriod.tier);
      const tagLabel =
        selectedPeriod.kind === "best_window"
          ? translate("inspect.best_window_tag", language)
          : translate(`tier.${selectedPeriod.tier}`, language);
      const rangeMinMax =
        selectedPeriod.slots.length > 1
          ? `(${formatPriceValue(selectedPeriod.minPrice, language, this._hass)} – ${formatPriceValue(selectedPeriod.maxPrice, language, this._hass)})`
          : "";

      return `
        <div class="inspect-main">
          <span class="inspect-dot" style="background-color: ${dotColor};"></span>
          <span class="inspect-time">${rangeText}</span>
          <span class="inspect-price">${translate("planner.average_prefix", language)} ${formatPriceValue(selectedPeriod.averagePrice, language, this._hass)} ${currencySuffix}</span>
          ${rangeMinMax ? `<span class="inspect-range">${rangeMinMax}</span>` : ""}
          <span class="inspect-tag">${tagLabel}</span>
        </div>
        <button type="button" class="reset-btn" data-reset-now="true">${translate("inspect.reset_now", language)}</button>
      `;
    }

    if (!inspectedSlot) {
      return "";
    }

    const isInspectingCustomSlot = Boolean(this._selectedSlotKey);

    const inspectedDayLabel = formatDayPrefix(
      inspectedSlot.start,
      nowDate,
      language
    );

    const inspectedTags = [];
    if (inspectedSlot.isLowest) {
      inspectedTags.push(translate("inspect.lowest_tag", language));
    }
    if (inspectedSlot.isHighest) {
      inspectedTags.push(translate("inspect.highest_tag", language));
    }
    if (
      this._config.show_planner &&
      bestWindow?.keys?.has(inspectedSlot.key)
    ) {
      inspectedTags.push(translate("inspect.best_window_tag", language));
    }

    return `
      <div class="inspect-main">
        <span class="inspect-dot" style="background-color: ${this._tierColorCss(inspectedSlot.tier)};"></span>
        <span class="inspect-time">${inspectedDayLabel} ${formatTimeRange(inspectedSlot.start, inspectedSlot.intervalMinutes)}</span>
        <span class="inspect-price">${formatPriceValue(inspectedSlot.price, language, this._hass)} ${currencySuffix}</span>
        ${inspectedTags
          .map((tag) => `<span class="inspect-tag">${tag}</span>`)
          .join("")}
      </div>
      ${
        isInspectingCustomSlot
          ? `<button type="button" class="reset-btn" data-reset-now="true">${translate("inspect.reset_now", language)}</button>`
          : ""
      }
    `;
  }

  _clearPeriodHighlightInDom() {
    const root = this.shadowRoot;
    if (!root) {
      return;
    }
    this._selectedPeriodId = null;
    const periodOverlay = root.querySelector(".selected-period-group");
    if (periodOverlay) {
      periodOverlay.remove();
    }
    root
      .querySelectorAll(".is-period-active, .is-period-dimmed")
      .forEach((element) => {
        element.classList.remove("is-period-active", "is-period-dimmed");
      });
    root
      .querySelectorAll(
        ".period-chip.active, .planner-bar.active, .kpi-tile.active"
      )
      .forEach((element) => {
        element.classList.remove("active");
      });
  }

  _updateSelectionDom(slotKey, { lock = true } = {}) {
    const root = this.shadowRoot;
    const context = this._renderContext;
    if (!root || !context) {
      return;
    }

    if (this._selectedPeriodId) {
      this._clearPeriodHighlightInDom();
    }

    this._selectedSlotKey = slotKey;
    if (lock) {
      this._lockedSlotKey = slotKey;
    }

    const hasExplicitSelection = Boolean(slotKey);
    const activeSlot =
      (slotKey &&
        (context.visibleSlots.find((slot) => slot.key === slotKey) ||
          context.allSlots.find((slot) => slot.key === slotKey))) ||
      context.defaultSlot;
    if (!activeSlot) {
      return;
    }

    const inspectBar = root.querySelector("[data-inspect-bar]");
    if (inspectBar) {
      inspectBar.innerHTML = this._buildInspectBarHtml(activeSlot, null);
      const resetButton = inspectBar.querySelector("[data-reset-now]");
      if (resetButton) {
        resetButton.addEventListener("click", () => {
          this._updateSelectionDom(null, { lock: true });
        });
      }
    }

    let selectedBarCenterX = null;
    root.querySelectorAll("[data-bar-key]").forEach((barElement) => {
      const isMatch =
        hasExplicitSelection &&
        barElement.getAttribute("data-bar-key") === activeSlot.key;
      barElement.classList.toggle("is-selected", isMatch);
      if (isMatch) {
        selectedBarCenterX = barElement.getAttribute("data-center-x");
      }
    });

    const scrubLine = root.querySelector(".scrub-line");
    if (scrubLine) {
      const showScrubLine =
        hasExplicitSelection && selectedBarCenterX !== null;
      if (showScrubLine) {
        scrubLine.setAttribute("x1", selectedBarCenterX);
        scrubLine.setAttribute("x2", selectedBarCenterX);
        scrubLine.classList.remove("is-hidden");
      } else {
        scrubLine.classList.add("is-hidden");
      }
    }

    root.querySelectorAll(".timeline-segment").forEach((segmentElement) => {
      const isMatch =
        hasExplicitSelection &&
        segmentElement.getAttribute("data-slot-key") === activeSlot.key;
      segmentElement.classList.toggle("is-selected", isMatch);
    });

    root.querySelectorAll(".kpi-tile[data-slot-key]").forEach((tileElement) => {
      const isMatch =
        hasExplicitSelection &&
        tileElement.getAttribute("data-slot-key") === activeSlot.key;
      tileElement.classList.toggle("active", isMatch);
    });
  }

  _render() {
    try {
      this._renderInternal();
    } catch (error) {
      if (this.shadowRoot) {
        this.shadowRoot.innerHTML = `
          <ha-card>
            <div style="padding: 16px; color: var(--error-color, #db4437); font-size: 13px;">
              Energy price card render error: ${String(error?.message || error)}
            </div>
          </ha-card>
        `;
      }
    }
  }

  _renderPriceBreakdown(attributes, language, currencySuffix) {
    if (!this._config.show_breakdown || !attributes || typeof attributes !== "object") {
      return "";
    }

    const toFiniteNumber = (rawValue) => {
      if (rawValue === null || rawValue === undefined || rawValue === "") {
        return null;
      }
      const parsed = Number(rawValue);
      return Number.isNaN(parsed) || !Number.isFinite(parsed) ? null : parsed;
    };

    const spotPrice = toFiniteNumber(attributes.spot_price);
    const gridTariff = toFiniteNumber(attributes.grid_tariff);
    const systemTariff = toFiniteNumber(attributes.system_tariff);
    const transmissionTariff = toFiniteNumber(attributes.transmission_tariff);
    const electricityTax = toFiniteNumber(attributes.electricity_tax);
    const supplierSurcharge = toFiniteNumber(attributes.supplier_surcharge);

    const hasSystemOrTransmission =
      systemTariff !== null || transmissionTariff !== null;
    const combinedSystemTransmission = hasSystemOrTransmission
      ? (systemTariff || 0) + (transmissionTariff || 0)
      : null;

    const chargeOwner = String(attributes.charge_owner || "").trim();
    const gridTariffLabel = chargeOwner
      ? `${translate("breakdown.grid_tariff", language)} (${chargeOwner})`
      : translate("breakdown.grid_tariff", language);

    const components = [];
    if (spotPrice !== null) {
      components.push({
        label: translate("breakdown.spot", language),
        value: spotPrice,
        color: spotPrice < 0 ? "var(--energy-tier-low, var(--success-color, #43a047))" : "var(--primary-color)",
      });
    }
    if (gridTariff !== null && Math.abs(gridTariff) > 0.0001) {
      components.push({
        label: gridTariffLabel,
        value: gridTariff,
        color: "#009688",
      });
    }
    if (
      combinedSystemTransmission !== null &&
      Math.abs(combinedSystemTransmission) > 0.0001
    ) {
      components.push({
        label: translate("breakdown.system_transmission", language),
        value: combinedSystemTransmission,
        color: "#7e57c2",
      });
    }
    if (electricityTax !== null && Math.abs(electricityTax) > 0.0001) {
      components.push({
        label: translate("breakdown.electricity_tax", language),
        value: electricityTax,
        color: "#fb8c00",
      });
    }
    if (supplierSurcharge !== null && Math.abs(supplierSurcharge) > 0.0001) {
      components.push({
        label: translate("breakdown.surcharge", language),
        value: supplierSurcharge,
        color: "#78909c",
      });
    }

    if (components.length < 2) {
      return "";
    }

    const positiveTotal = components.reduce(
      (sum, item) => sum + Math.max(0, item.value),
      0
    );
    const segmentsHtml =
      positiveTotal > 0
        ? components
            .filter((item) => item.value > 0)
            .map((item) => {
              const widthPercent = (item.value / positiveTotal) * 100;
              return `
                <div
                  class="breakdown-segment"
                  style="width: ${widthPercent.toFixed(2)}%; background-color: ${item.color};"
                  title="${escapeHtml(item.label)}: ${formatPriceValue(item.value, language, this._hass)} ${escapeHtml(currencySuffix)}"
                ></div>
              `;
            })
            .join("")
        : "";

    const metaParts = [];
    if (attributes.price_area) {
      metaParts.push(escapeHtml(attributes.price_area));
    }
    if (typeof attributes.vat_included === "boolean") {
      metaParts.push(
        translate(
          attributes.vat_included
            ? "breakdown.vat_included"
            : "breakdown.vat_excluded",
          language
        )
      );
    }

    return `
      <div class="breakdown-card">
        <div class="breakdown-header">
          <span class="breakdown-title">${translate("breakdown.title", language)}</span>
          ${metaParts.length ? `<span class="breakdown-meta">${metaParts.join(" · ")}</span>` : ""}
        </div>
        ${segmentsHtml ? `<div class="breakdown-bar">${segmentsHtml}</div>` : ""}
        <div class="breakdown-items">
          ${components
            .map(
              (item) => `
            <span class="breakdown-item">
              <span class="breakdown-dot" style="background-color: ${item.color};"></span>
              <span class="breakdown-label">${escapeHtml(item.label)}</span>
              <span class="breakdown-val ${item.value < 0 ? "is-negative" : ""}">${formatPriceValue(item.value, language, this._hass)}</span>
            </span>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  _renderInternal() {
    if (!this.shadowRoot || !this._hass) {
      return;
    }

    const language = resolveLanguage(this._config, this._hass);
    const entityState = this._hass.states[this._config.entity];
    const cardTitle =
      this._config.title || translate("card.default_title", language);

    if (
      !entityState ||
      entityState.state === "unavailable" ||
      entityState.state === "unknown"
    ) {
      this.shadowRoot.innerHTML = `
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${translate("status.unavailable", language)}</div>
          </div>
        </ha-card>
        <style>
          .empty-state {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 20px;
            color: var(--secondary-text-color);
          }
        </style>
      `;
      return;
    }

    const attributes = entityState.attributes || {};
    const linkedEntities = this._resolveLinkedEntities();
    const currencySuffix =
      this._config.currency_suffix ||
      attributes.unit_of_measurement ||
      translate("unit.currency_per_kwh", language);

    // Sync initial planner window duration with a sibling cheapest_window sensor when user has not set one.
    if (
      !this._hasStoredWindowHours &&
      !this._hasAppliedEntityDefaultWindow &&
      !this._config.has_explicit_window_hours &&
      linkedEntities.cheapestWindowEntity
    ) {
      const entityDuration = Math.round(
        Number(
          this._hass.states[linkedEntities.cheapestWindowEntity]?.attributes
            ?.duration_hours
        )
      );
      if ([1, 2, 3, 4].includes(entityDuration)) {
        this._windowHours = entityDuration;
        this._hasAppliedEntityDefaultWindow = true;
      }
    }

    const thresholds = {
      low: this._resolveThreshold(
        linkedEntities.lowEntity,
        "absolute_low_price",
        "low_threshold",
        linkedEntities.priceLevelEntity
      ),
      medium: this._resolveThreshold(
        linkedEntities.mediumEntity,
        "absolute_medium_price",
        "medium_threshold",
        linkedEntities.priceLevelEntity
      ),
      high: this._resolveThreshold(
        linkedEntities.highEntity,
        "absolute_high_price",
        "high_threshold",
        linkedEntities.priceLevelEntity
      ),
    };

    const { todayRawSlots, tomorrowRawSlots, hasTomorrow } =
      this._extractDayDatasets(attributes);

    const todayData = this._classifyDaySlots(todayRawSlots, thresholds);
    const tomorrowData = this._classifyDaySlots(tomorrowRawSlots, thresholds);
    const allSlots = [...todayData.slots, ...tomorrowData.slots];

    const nowDate = new Date();
    const nowMs = nowDate.getTime();
    const currentSlot =
      allSlots.find(
        (slot) =>
          slot.start.getTime() <= nowMs &&
          nowMs < slot.start.getTime() + slot.intervalMinutes * 60000
      ) || todayData.slots[0];

    const effectiveRange =
      this._rangeMode === "tomorrow" && !hasTomorrow
        ? "today"
        : this._rangeMode;

    let visibleSlots = todayData.slots;
    if (effectiveRange === "tomorrow" && hasTomorrow) {
      visibleSlots = tomorrowData.slots;
    } else if (effectiveRange === "both" && hasTomorrow) {
      visibleSlots = allSlots;
    }

    const visibleKeySet = new Set(visibleSlots.map((slot) => slot.key));
    if (this._selectedSlotKey && !visibleKeySet.has(this._selectedSlotKey)) {
      this._selectedSlotKey = null;
      this._lockedSlotKey = null;
    }

    if (!visibleSlots.length) {
      this.shadowRoot.innerHTML = `
        <ha-card>
          <div class="empty-state">
            <ha-icon icon="mdi:flash-off"></ha-icon>
            <div>${translate("status.unavailable", language)}</div>
          </div>
        </ha-card>
        <style>
          .empty-state {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 20px;
            color: var(--secondary-text-color);
          }
        </style>
      `;
      return;
    }

    const hasExtremeTier = visibleSlots.some((slot) => slot.tier === "extreme");

    const periodFilterFromMs = effectiveRange === "tomorrow" ? 0 : nowMs;
    const bestWindow = this._findBestUpcomingWindow(
      visibleSlots,
      periodFilterFromMs,
      this._windowHours
    );
    const upcomingPeriods = this._groupUpcomingPeriods(
      visibleSlots,
      periodFilterFromMs
    );

    const selectablePeriods = new Map();
    if (bestWindow) {
      selectablePeriods.set(bestWindow.id, bestWindow);
    }
    upcomingPeriods.forEach((period) => {
      selectablePeriods.set(period.id, period);
    });

    const selectedPeriod =
      (this._selectedPeriodId &&
        selectablePeriods.get(this._selectedPeriodId)) ||
      null;
    if (this._selectedPeriodId && !selectedPeriod) {
      this._selectedPeriodId = null;
    }

    const defaultSlot =
      (currentSlot && visibleKeySet.has(currentSlot.key) && currentSlot) ||
      visibleSlots[0];

    const inspectedSlot =
      (this._selectedSlotKey &&
        visibleSlots.find((slot) => slot.key === this._selectedSlotKey)) ||
      defaultSlot;

    this._renderContext = {
      allSlots,
      visibleSlots,
      todaySlots: todayData.slots,
      tomorrowSlots: tomorrowData.slots,
      currentSlot,
      defaultSlot,
      bestWindow,
      language,
      currencySuffix,
      nowDate,
    };

    const currentPriceValue = Number(entityState.state);
    const displayCurrentPrice = Number.isNaN(currentPriceValue)
      ? currentSlot?.price
      : currentPriceValue;
    const linkedPriceLevelState = linkedEntities.priceLevelEntity
      ? String(
          this._hass.states[linkedEntities.priceLevelEntity]?.state || ""
        ).toLowerCase()
      : "";
    const currentTier = ["low", "medium", "high", "extreme"].includes(
      linkedPriceLevelState
    )
      ? linkedPriceLevelState
      : currentSlot
        ? currentSlot.tier
        : "medium";

    const rangeMinSlot = visibleSlots.length
      ? visibleSlots.reduce(
          (lowest, candidate) =>
            candidate.price < lowest.price ? candidate : lowest,
          visibleSlots[0]
        )
      : null;
    const rangeMaxSlot = visibleSlots.length
      ? visibleSlots.reduce(
          (highest, candidate) =>
            candidate.price > highest.price ? candidate : highest,
          visibleSlots[0]
        )
      : null;
    const rangeAverage = visibleSlots.length
      ? visibleSlots.reduce((sum, slot) => sum + slot.price, 0) /
        visibleSlots.length
      : null;

    const remainingScopedSlots = visibleSlots.filter(
      (slot) => slot.start.getTime() + slot.intervalMinutes * 60000 > nowMs
    );
    const remainingLowestSlot = remainingScopedSlots.length
      ? remainingScopedSlots.reduce(
          (lowest, candidate) =>
            candidate.price < lowest.price ? candidate : lowest,
          remainingScopedSlots[0]
        )
      : null;

    const showDayPrefixOnKpi = effectiveRange === "both" && hasTomorrow;
    const formatKpiSubtitle = (slot) => {
      const rangeStr = formatTimeRange(slot.start, slot.intervalMinutes);
      return showDayPrefixOnKpi
        ? `${formatDayPrefix(slot.start, nowDate, language)} ${rangeStr}`
        : rangeStr;
    };

    const bestWindowDayLabel = bestWindow
      ? formatDayPrefix(bestWindow.start, nowDate, language)
      : "";
    const bestWindowCrossDay =
      bestWindow &&
      !isSameCalendarDay(
        bestWindow.start,
        new Date(bestWindow.end.getTime() - 1000)
      );
    const bestWindowRangeLabel = bestWindow
      ? bestWindowCrossDay
        ? `${bestWindowDayLabel} ${formatHourShort(bestWindow.start)} - ${formatDayPrefix(new Date(bestWindow.end.getTime() - 1000), nowDate, language)} ${formatHourShort(bestWindow.end)}`
        : `${bestWindowDayLabel} ${formatHourShort(bestWindow.start)} - ${formatHourShort(bestWindow.end)}`
      : "";

    const visualizationHtml =
      this._viewMode === "chart"
        ? `
          <div class="chart-wrapper">
            ${this._renderChartSvg(
              visibleSlots,
              nowMs,
              bestWindow,
              selectedPeriod,
              this._selectedSlotKey,
              thresholds,
              language,
              currencySuffix
            )}
          </div>
        `
        : `
          <div class="timeline-wrapper">
            ${
              effectiveRange !== "tomorrow"
                ? this._renderTimelineRow(
                    translate("status.today", language),
                    todayData,
                    nowMs,
                    bestWindow?.keys,
                    selectedPeriod?.keys,
                    this._selectedSlotKey,
                    language
                  )
                : ""
            }
            ${
              effectiveRange !== "today" && hasTomorrow
                ? this._renderTimelineRow(
                    translate("status.tomorrow", language),
                    tomorrowData,
                    nowMs,
                    bestWindow?.keys,
                    selectedPeriod?.keys,
                    this._selectedSlotKey,
                    language
                  )
                : ""
            }
          </div>
        `;

    const isTileSelected = (slot) =>
      Boolean(slot && !selectedPeriod && this._selectedSlotKey === slot.key);

    const kpisHtml = this._config.show_kpis
      ? `
        <div class="kpi-grid">
          ${
            rangeMinSlot
              ? `
            <button type="button" class="kpi-tile ${isTileSelected(rangeMinSlot) ? "active" : ""}" data-slot-key="${rangeMinSlot.key}">
              <ha-ripple></ha-ripple>
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-down-bold-circle-outline" style="color: ${this._tierColorCss(rangeMinSlot.tier)};"></ha-icon>
                <span>${translate("kpi.lowest", language)}</span>
              </div>
              <div class="kpi-value">${formatPriceValue(rangeMinSlot.price, language, this._hass)} ${currencySuffix}</div>
              <div class="kpi-sub">${formatKpiSubtitle(rangeMinSlot)}</div>
            </button>
          `
              : ""
          }
          ${
            rangeMaxSlot
              ? `
            <button type="button" class="kpi-tile ${isTileSelected(rangeMaxSlot) ? "active" : ""}" data-slot-key="${rangeMaxSlot.key}">
              <ha-ripple></ha-ripple>
              <div class="kpi-label">
                <ha-icon icon="mdi:arrow-up-bold-circle-outline" style="color: ${this._tierColorCss(rangeMaxSlot.tier)};"></ha-icon>
                <span>${translate("kpi.highest", language)}</span>
              </div>
              <div class="kpi-value">${formatPriceValue(rangeMaxSlot.price, language, this._hass)} ${currencySuffix}</div>
              <div class="kpi-sub">${formatKpiSubtitle(rangeMaxSlot)}</div>
            </button>
          `
              : ""
          }
          ${
            effectiveRange !== "tomorrow" && remainingLowestSlot
              ? `
            <button type="button" class="kpi-tile ${isTileSelected(remainingLowestSlot) ? "active" : ""}" data-slot-key="${remainingLowestSlot.key}">
              <ha-ripple></ha-ripple>
              <div class="kpi-label">
                <ha-icon icon="mdi:clock-check-outline" style="color: ${this._tierColorCss(remainingLowestSlot.tier)};"></ha-icon>
                <span>${translate("kpi.remaining_lowest", language)}</span>
              </div>
              <div class="kpi-value">${formatPriceValue(remainingLowestSlot.price, language, this._hass)} ${currencySuffix}</div>
              <div class="kpi-sub">${formatKpiSubtitle(remainingLowestSlot)}</div>
            </button>
          `
              : rangeAverage !== null
                ? `
            <div class="kpi-tile static">
              <div class="kpi-label">
                <ha-icon icon="mdi:chart-line-variant"></ha-icon>
                <span>${translate("kpi.average", language)}</span>
              </div>
              <div class="kpi-value">${formatPriceValue(rangeAverage, language, this._hass)} ${currencySuffix}</div>
              <div class="kpi-sub">${effectiveRange === "tomorrow" ? translate("status.tomorrow", language) : translate("status.today", language)}</div>
            </div>
          `
                : ""
          }
        </div>
      `
      : "";

    const linkedWindowDuration = linkedEntities.cheapestWindowEntity
      ? Math.round(
          Number(
            this._hass.states[linkedEntities.cheapestWindowEntity]?.attributes
              ?.duration_hours
          )
        )
      : null;
    const isLinkedWindowActiveNow =
      Boolean(
        linkedEntities.inCheapestWindowEntity &&
          this._hass.states[linkedEntities.inCheapestWindowEntity]?.state === "on"
      ) &&
      (!linkedWindowDuration || linkedWindowDuration === this._windowHours);
    const isComputedBestWindowNow = Boolean(
      bestWindow && currentSlot && bestWindow.keys?.has(currentSlot.key)
    );
    const isBestWindowActiveNow =
      isLinkedWindowActiveNow || isComputedBestWindowNow;

    const plannerHtml = this._config.show_planner
      ? `
        <div class="planner-bar ${this._selectedPeriodId === "best_window" ? "active" : ""} ${isBestWindowActiveNow ? "is-live-now" : ""}">
          <div class="planner-left">
            <div class="planner-title">
              <ha-icon icon="${isBestWindowActiveNow ? "mdi:leaf" : "mdi:washing-machine"}"></ha-icon>
              <span>${translate("planner.label", language)}</span>
              ${
                isBestWindowActiveNow
                  ? `<span class="planner-active-badge">${translate("planner.active_now", language)}</span>`
                  : ""
              }
            </div>
            <button type="button" class="planner-result" ${bestWindow ? 'data-period-id="best_window"' : "disabled"}>
              ${
                bestWindow
                  ? `${bestWindowRangeLabel} (${translate("planner.average_prefix", language)} ${formatPriceValue(bestWindow.averagePrice, language, this._hass)} ${currencySuffix})`
                  : translate("planner.no_window", language)
              }
            </button>
          </div>
          <div class="duration-pills">
            ${[1, 2, 3, 4]
              .map(
                (hours) => `
              <button type="button" class="dur-btn ${this._windowHours === hours ? "active" : ""}" data-window-hours="${hours}">
                <ha-ripple></ha-ripple>
                <span>${hours}${translate("unit.hour_short", language)}</span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      `
      : "";

    const breakdownHtml = this._renderPriceBreakdown(
      attributes,
      language,
      currencySuffix
    );

    const periodsHtml =
      this._config.show_periods && upcomingPeriods.length
        ? `
        <div class="periods-list">
          <div class="periods-title">${translate("blocks.upcoming_title", language)}</div>
          <div class="periods-grid">
            ${upcomingPeriods
              .map((period) => {
                const isPeriodActive = this._selectedPeriodId === period.id;
                const periodDayPrefix =
                  effectiveRange === "both" && hasTomorrow
                    ? `${period.dayOffset === 0 ? translate("status.today", language) : translate("status.tomorrow", language)} `
                    : "";
                return `
                  <button
                    type="button"
                    class="period-chip ${isPeriodActive ? "active" : ""}"
                    data-period-id="${period.id}"
                  >
                    <ha-ripple></ha-ripple>
                    <span class="period-dot" style="background-color: ${this._tierColorCss(period.tier)};"></span>
                    <span class="period-text">
                      <span class="period-time">${periodDayPrefix}${formatHourShort(period.start)}–${formatHourShort(period.end)}</span>
                      <span class="period-meta">${translate(`tier.${period.tier}`, language)} · ${translate("planner.average_prefix", language)} ${formatPriceValue(period.averagePrice, language, this._hass)}</span>
                    </span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `
        : "";

    const legendHtml = this._config.show_legend
      ? `
        <div class="legend-row">
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("low")};"></span>
            ${translate("legend.cheap", language)}${thresholds.low !== null ? ` <= ${formatPriceValue(thresholds.low, language, this._hass)}` : ""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("medium")};"></span>
            ${translate("legend.medium", language)}${thresholds.medium !== null ? ` >= ${formatPriceValue(thresholds.medium, language, this._hass)}` : ""}
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background-color: ${this._tierColorCss("high")};"></span>
            ${translate("legend.expensive", language)}${thresholds.high !== null ? ` >= ${formatPriceValue(thresholds.high, language, this._hass)}` : ""}
          </span>
          ${
            hasExtremeTier
              ? `
            <span class="legend-item">
              <span class="legend-dot" style="background-color: ${this._tierColorCss("extreme")};"></span>
              ${translate("legend.extreme", language)}
            </span>
          `
              : ""
          }
        </div>
      `
      : "";

    const controllableThresholds = [
      { key: "low", entityId: linkedEntities.lowEntity, tier: "low", label: translate("thresholds.low", language) },
      { key: "medium", entityId: linkedEntities.mediumEntity, tier: "medium", label: translate("thresholds.medium", language) },
      { key: "high", entityId: linkedEntities.highEntity, tier: "high", label: translate("thresholds.high", language) },
    ].filter((entry) => {
      if (!entry.entityId) return false;
      const domain = entry.entityId.split(".")[0];
      return (domain === "input_number" || domain === "number") && Boolean(this._hass.states?.[entry.entityId]);
    });

    const thresholdsPanelHtml =
      controllableThresholds.length > 0 && this._thresholdsOpen
        ? `
          <div class="thresholds-panel">
            <div class="thresholds-panel-title">
              <ha-icon icon="mdi:tune-vertical"></ha-icon>
              <span>${translate("thresholds.title", language)}</span>
            </div>
            <div class="thresholds-grid">
              ${controllableThresholds
                .map((entry) => {
                  const st = this._hass.states[entry.entityId];
                  const numericValue = Number(st?.state);
                  const step = Number(st?.attributes?.step) || 0.1;
                  const unit = st?.attributes?.unit_of_measurement || currencySuffix;
                  const displayVal = Number.isFinite(numericValue)
                    ? `${formatPriceValue(numericValue, language, this._hass)} ${escapeHtml(unit)}`
                    : "--";
                  return `
                    <div class="threshold-row">
                      <span class="threshold-info">
                        <span class="legend-dot" style="background-color: ${this._tierColorCss(entry.tier)};"></span>
                        <span class="threshold-name">${escapeHtml(entry.label)}</span>
                      </span>
                      <div class="threshold-stepper">
                        <button type="button" class="step-btn" data-threshold-entity="${escapeHtml(entry.entityId)}" data-threshold-delta="${(-step).toString()}" aria-label="-">
                          <ha-ripple></ha-ripple>
                          <ha-icon icon="mdi:minus"></ha-icon>
                        </button>
                        <span class="threshold-val">${displayVal}</span>
                        <button type="button" class="step-btn" data-threshold-entity="${escapeHtml(entry.entityId)}" data-threshold-delta="${step.toString()}" aria-label="+">
                          <ha-ripple></ha-ripple>
                          <ha-icon icon="mdi:plus"></ha-icon>
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        `
        : "";

    const showTitle = this._config.show_title !== false;
    const titleLineHtml = showTitle
      ? `
              <div class="title-line">
                <ha-icon icon="mdi:flash" class="title-icon" style="color: ${this._tierColorCss(currentTier)};"></ha-icon>
                <span class="card-title">${cardTitle}</span>
              </div>
      `
      : "";

    this.shadowRoot.innerHTML = `
      <ha-card>
        <div class="card-content">
          <div class="header-row">
            <div class="header-left">
              ${titleLineHtml}
              <div class="now-price-line">
                <span class="now-price">${formatPriceValue(displayCurrentPrice, language, this._hass)}</span>
                <span class="now-unit">${currencySuffix}</span>
                <span class="tier-pill" style="background-color: color-mix(in srgb, ${this._tierColorCss(currentTier)} 18%, transparent); color: ${this._tierColorCss(currentTier)};">
                  ${translate(`tier.${currentTier}`, language)}
                </span>
              </div>
            </div>
            <div class="header-actions">
              <div class="segmented-control" role="tablist">
                <button type="button" class="seg-btn ${this._viewMode === "chart" ? "active" : ""}" data-view="chart">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:chart-bar"></ha-icon>
                  <span>${translate("view.chart", language)}</span>
                </button>
                <button type="button" class="seg-btn ${this._viewMode === "timeline" ? "active" : ""}" data-view="timeline">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:view-week-outline"></ha-icon>
                  <span>${translate("view.timeline", language)}</span>
                </button>
              </div>
              ${
                controllableThresholds.length > 0
                  ? `
                    <button
                      type="button"
                      class="thresholds-toggle-btn ${this._thresholdsOpen ? "active" : ""}"
                      data-toggle-thresholds="true"
                      title="${escapeHtml(translate("thresholds.title", language))}"
                      aria-label="${escapeHtml(translate("thresholds.title", language))}"
                      aria-expanded="${this._thresholdsOpen ? "true" : "false"}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:tune-vertical"></ha-icon>
                    </button>
                  `
                  : ""
              }
            </div>
          </div>

          ${thresholdsPanelHtml}

          <div class="controls-row">
            <div class="range-pills">
              <button type="button" class="pill-btn ${effectiveRange === "today" ? "active" : ""}" data-range="today">
                <ha-ripple></ha-ripple>
                <span>${translate("status.today", language)}</span>
              </button>
              <button type="button" class="pill-btn ${effectiveRange === "tomorrow" ? "active" : ""} ${!hasTomorrow ? "disabled" : ""}" data-range="tomorrow" ${!hasTomorrow ? "disabled" : ""}>
                <ha-ripple></ha-ripple>
                <span>${translate("status.tomorrow", language)}</span>
              </button>
              <button type="button" class="pill-btn ${effectiveRange === "both" ? "active" : ""}" data-range="both">
                <ha-ripple></ha-ripple>
                <span>${translate("status.both_days", language)}</span>
              </button>
            </div>
            ${
              !hasTomorrow
                ? `<span class="pending-note">${translate("status.tomorrow_pending", language)}</span>`
                : ""
            }
          </div>

          ${
            inspectedSlot || selectedPeriod
              ? `<div class="inspect-bar" data-inspect-bar>${this._buildInspectBarHtml(inspectedSlot, selectedPeriod)}</div>`
              : ""
          }

          ${visualizationHtml}
          ${kpisHtml}
          ${plannerHtml}
          ${breakdownHtml}
          ${periodsHtml}
          ${legendHtml}
        </div>
      </ha-card>
      <style>
        :host {
          display: block;
          container-type: inline-size;
          --energy-tier-low: var(--success-color, #43a047);
          --energy-tier-medium: var(--warning-color, #ffa600);
          --energy-tier-high: var(--error-color, #db4437);
          --energy-tier-extreme: #c026d3;
        }
        ha-card {
          overflow: hidden;
        }
        .card-content {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
        }
        .header-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .title-line {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--secondary-text-color);
          font-size: 13px;
          font-weight: 500;
        }
        .title-icon {
          --mdc-icon-size: 18px;
        }
        .now-price-line {
          display: flex;
          align-items: baseline;
          gap: 6px;
          flex-wrap: wrap;
        }
        .now-price {
          font-size: 28px;
          font-weight: 600;
          line-height: 1.1;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .now-unit {
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .tier-pill {
          font-size: 12px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          margin-left: 4px;
        }
        .header-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        @container (max-width: 480px) {
          .header-actions {
            width: 100%;
          }
          .segmented-control {
            flex: 1;
            display: flex;
          }
          .seg-btn {
            flex: 1;
            justify-content: center;
          }
          .thresholds-toggle-btn {
            flex-shrink: 0;
          }
        }
        .thresholds-toggle-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          color: var(--secondary-text-color);
          width: 34px;
          height: 34px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 18px;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .thresholds-toggle-btn.active {
          background: color-mix(in srgb, var(--primary-color) 14%, transparent);
          border-color: var(--primary-color);
          color: var(--primary-color);
        }
        .thresholds-panel {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
        }
        .thresholds-panel-title {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          --mdc-icon-size: 15px;
        }
        .thresholds-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 8px;
        }
        .threshold-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 6px 10px;
          border-radius: 10px;
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
        }
        .threshold-info {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .threshold-name {
          font-size: 12.5px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
        }
        .threshold-stepper {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .threshold-val {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 66px;
          text-align: center;
        }
        .step-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05);
          color: var(--primary-text-color);
          width: 28px;
          height: 28px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 16px;
          transition: background-color 120ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .step-btn:active {
          transform: scale(0.92);
        }
        .segmented-control {
          display: inline-flex;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.065);
          padding: 3px;
          border-radius: 10px;
          gap: 2px;
        }
        .seg-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          padding: 6px 10px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .seg-btn ha-icon {
          --mdc-icon-size: 16px;
        }
        .seg-btn.active {
          background: var(--card-background-color, #fff);
          color: var(--primary-text-color);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
        }
        .controls-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .range-pills {
          display: inline-flex;
          gap: 6px;
        }
        ${getNativeRippleSurfaceCss(".step-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getNativeRippleSurfaceCss(".seg-btn", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".thresholds-toggle-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getNativeRippleSurfaceCss(".pill-btn:not(.disabled)", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".dur-btn", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .pill-btn,
        .dur-btn {
          appearance: none;
          border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          line-height: 1;
          height: 30px;
          padding: 0 11px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .pill-btn span,
        .dur-btn span {
          line-height: 1;
          text-box-trim: trim-both;
          text-box-edge: cap alphabetic;
        }
        .pill-btn:active:not(.disabled),
        .dur-btn:active {
          transform: scale(0.96);
        }
        .pill-btn.active,
        .dur-btn.active {
          background: color-mix(in srgb, var(--primary-color) 16%, transparent);
          border-color: var(--primary-color);
          color: var(--primary-color);
          font-weight: 600;
        }
        .pill-btn.disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .pending-note {
          font-size: 11.5px;
          color: var(--secondary-text-color);
        }
        .inspect-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          min-height: 38px;
          box-sizing: border-box;
          padding: 6px 12px;
          border-radius: 10px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          border: 1px solid color-mix(in srgb, var(--divider-color, rgba(127, 127, 127, 0.18)) 65%, transparent);
          font-size: 13px;
          line-height: 1.25;
        }
        .inspect-main {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          min-height: 24px;
        }
        .inspect-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .inspect-time {
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .inspect-price {
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .inspect-range {
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .inspect-tag {
          display: inline-flex;
          align-items: center;
          height: 22px;
          box-sizing: border-box;
          font-size: 11px;
          font-weight: 500;
          line-height: 1;
          padding: 0 8px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--primary-color) 14%, transparent);
          color: var(--primary-color);
        }
        .reset-btn {
          appearance: none;
          display: inline-flex;
          align-items: center;
          height: 22px;
          box-sizing: border-box;
          border: none;
          background: transparent;
          color: var(--primary-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          line-height: 1;
          cursor: pointer;
          padding: 0 4px;
        }
        .chart-wrapper {
          width: 100%;
          user-select: none;
          touch-action: pan-y;
          -webkit-user-select: none;
        }
        .price-svg {
          width: 100%;
          height: auto;
          display: block;
          overflow: visible;
          cursor: ew-resize;
        }
        .tomorrow-shade {
          fill: var(--secondary-text-color);
          fill-opacity: 0.045;
          pointer-events: none;
        }
        .grid-line {
          stroke: var(--divider-color, rgba(127, 127, 127, 0.2));
          stroke-width: 1;
          stroke-dasharray: 2 3;
        }
        .zero-line {
          stroke-dasharray: none;
          stroke-opacity: 0.7;
        }
        .threshold-line {
          stroke-width: 1.1;
          stroke-dasharray: 4 4;
          stroke-opacity: 0.55;
          pointer-events: none;
        }
        .threshold-label {
          font-size: 9.5px;
          font-weight: 600;
          opacity: 0.85;
          font-variant-numeric: tabular-nums;
          pointer-events: none;
        }
        .axis-label {
          fill: var(--secondary-text-color);
          font-size: 10.5px;
          font-variant-numeric: tabular-nums;
        }
        .midnight-line {
          stroke: var(--primary-text-color);
          stroke-opacity: 0.3;
          stroke-width: 1;
          stroke-dasharray: 4 3;
        }
        .day-divider-label {
          fill: var(--secondary-text-color);
          font-size: 10.5px;
          font-weight: 600;
        }
        .best-window-band {
          fill: color-mix(in srgb, var(--primary-color) 13%, transparent);
          stroke: color-mix(in srgb, var(--primary-color) 40%, transparent);
          stroke-width: 1;
          stroke-dasharray: 3 3;
        }
        .best-window-cap {
          fill: var(--primary-color);
        }
        .best-window-label {
          fill: var(--primary-color);
          font-size: 9.5px;
          font-weight: 700;
          pointer-events: none;
        }
        .selected-period-band {
          fill-opacity: 0.18;
          stroke-width: 1.5;
          stroke-opacity: 0.75;
          pointer-events: none;
        }
        .selected-period-cap {
          pointer-events: none;
        }
        .bar-group {
          cursor: pointer;
          outline: none;
        }
        .price-bar {
          transition: opacity 0.15s ease, filter 0.15s ease;
        }
        .price-bar.is-past {
          opacity: 0.36;
        }
        .price-bar.is-current {
          filter: brightness(1.06);
        }
        .price-bar.is-selected {
          opacity: 1;
          stroke: var(--primary-text-color);
          stroke-width: 1.8;
        }
        .price-bar.is-period-active {
          opacity: 1;
          filter: brightness(1.06);
        }
        .price-bar.is-period-dimmed {
          opacity: 0.28;
        }
        .now-line {
          stroke: var(--primary-text-color);
          stroke-width: 1.5;
          stroke-dasharray: 3 3;
        }
        .now-dot {
          fill: var(--primary-text-color);
        }
        .scrub-line {
          stroke: var(--primary-color);
          stroke-width: 1.6;
          pointer-events: none;
          transition: opacity 0.1s ease;
        }
        .scrub-line.is-hidden {
          opacity: 0;
        }
        .extreme-marker {
          stroke: var(--card-background-color, #fff);
          stroke-width: 1.5;
          pointer-events: none;
        }
        .extreme-value-label {
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          pointer-events: none;
          paint-order: stroke;
          stroke: var(--card-background-color, #fff);
          stroke-width: 3px;
          stroke-linejoin: round;
        }
        .timeline-wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .timeline-day {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .timeline-day-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12.5px;
        }
        .timeline-day-title {
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .timeline-day-range {
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .timeline-ribbon {
          display: flex;
          width: 100%;
          height: 38px;
          border-radius: 10px;
          overflow: hidden;
          gap: 1px;
          background: var(--card-background-color, #fff);
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          cursor: ew-resize;
        }
        .timeline-segment {
          flex: 1;
          border: none;
          padding: 0;
          cursor: pointer;
          position: relative;
          transition: opacity 0.15s ease, transform 0.15s ease;
        }
        .timeline-segment.is-past {
          opacity: 0.35;
        }
        .timeline-segment.is-best-window::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 4px;
          background: var(--primary-color);
        }
        .timeline-segment.is-current {
          box-shadow: inset 0 0 0 2px var(--primary-text-color);
        }
        .timeline-segment.is-selected {
          opacity: 1;
          box-shadow: inset 0 0 0 2px var(--card-background-color, #fff),
            inset 0 0 0 4px var(--primary-text-color);
        }
        .timeline-segment.is-period-active {
          opacity: 1;
          box-shadow: inset 0 3px 0 0 var(--primary-text-color);
        }
        .timeline-segment.is-period-dimmed {
          opacity: 0.26;
        }
        .segment-pin {
          position: absolute;
          top: 5px;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
        }
        .timeline-ticks {
          display: flex;
          justify-content: space-between;
          font-size: 10.5px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .periods-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .periods-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .periods-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
          gap: 8px;
        }
        .period-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
          border-radius: 10px;
          padding: 8px 10px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
          outline: none;
          transition: border-color 0.15s ease, background 0.15s ease, transform 90ms ease;
        }
        ${getInteractiveTileCss(".period-chip", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .period-chip.active {
          border-color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 12%, transparent);
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        .period-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .period-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .period-time {
          font-size: 12px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .period-meta {
          font-size: 11px;
          color: var(--secondary-text-color);
        }
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        @media (max-width: 480px) {
          .kpi-grid {
            grid-template-columns: 1fr;
          }
        }
        .kpi-tile {
          appearance: none;
          box-sizing: border-box;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
          border-radius: 12px;
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 3px;
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          outline: none;
          transition: border-color 0.15s ease, background 0.15s ease, transform 90ms ease;
        }
        ${getInteractiveTileCss(".kpi-tile:not(.static)", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .kpi-tile.static {
          cursor: default;
        }
        .kpi-tile.active {
          border-color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 12%, transparent);
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        .kpi-label {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          color: var(--secondary-text-color);
        }
        .kpi-label ha-icon {
          --mdc-icon-size: 16px;
        }
        .kpi-value {
          font-size: 15px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .kpi-sub {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .planner-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid color-mix(in srgb, var(--primary-color) 28%, var(--divider-color, transparent));
          background: color-mix(in srgb, var(--primary-color) 7%, transparent);
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .planner-bar.active {
          border-color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 15%, transparent);
        }
        .planner-bar.is-live-now {
          border-color: color-mix(in srgb, var(--energy-tier-low) 45%, var(--divider-color, transparent));
          background: color-mix(in srgb, var(--energy-tier-low) 10%, transparent);
        }
        .planner-bar.is-live-now .planner-title {
          color: var(--energy-tier-low);
        }
        .planner-active-badge {
          display: inline-flex;
          align-items: center;
          padding: 1px 7px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 600;
          background: color-mix(in srgb, var(--energy-tier-low) 18%, transparent);
          color: var(--energy-tier-low);
        }
        .breakdown-card {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.04);
        }
        .breakdown-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .breakdown-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .breakdown-meta {
          font-size: 11px;
          color: var(--secondary-text-color);
        }
        .breakdown-bar {
          display: flex;
          width: 100%;
          height: 8px;
          border-radius: 999px;
          overflow: hidden;
          gap: 2px;
          background: color-mix(in srgb, var(--divider-color, rgba(127, 127, 127, 0.25)) 60%, transparent);
        }
        .breakdown-segment {
          height: 100%;
          min-width: 3px;
          border-radius: 2px;
        }
        .breakdown-items {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 12px;
          font-size: 11.5px;
          color: var(--secondary-text-color);
        }
        .breakdown-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .breakdown-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .breakdown-label {
          color: var(--secondary-text-color);
        }
        .breakdown-val {
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .breakdown-val.is-negative {
          color: var(--energy-tier-low);
        }
        .planner-left {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .planner-title {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--primary-color);
        }
        .planner-title ha-icon {
          --mdc-icon-size: 16px;
        }
        .planner-result {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-variant-numeric: tabular-nums;
        }
        .duration-pills {
          display: inline-flex;
          gap: 4px;
        }
        .dur-btn {
          padding: 4px 9px;
        }
        .legend-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 11.5px;
          color: var(--secondary-text-color);
          padding-top: 2px;
        }
        .legend-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-variant-numeric: tabular-nums;
        }
        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
      </style>
    `;

    this._bindEvents();
  }

  _attachScrubbing(container, resolveSlotKeyFromClientX) {
    let isDragging = false;
    let isHorizontalScrub = false;
    let didMoveAcrossSlots = false;
    let wasAlreadyLocked = false;
    let previousLockedKey = null;
    let previousPeriodId = null;
    let pendingKey = null;
    let startX = 0;
    let startY = 0;
    let activePointerId = null;

    guardHorizontalTouchGesture(container);

    container.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      const initialKey = resolveSlotKeyFromClientX(event.clientX);
      if (!initialKey) {
        return;
      }
      isDragging = true;
      this._isScrubbing = true;
      isHorizontalScrub = false;
      didMoveAcrossSlots = false;
      previousLockedKey = this._lockedSlotKey;
      previousPeriodId = this._selectedPeriodId;
      wasAlreadyLocked =
        !previousPeriodId && previousLockedKey === initialKey;
      pendingKey = initialKey;
      startX = event.clientX;
      startY = event.clientY;
      activePointerId = event.pointerId;

      // For mouse click, preview and capture pointer immediately; for touch, wait for horizontal scrub
      if (event.pointerType === "mouse") {
        try {
          container.setPointerCapture(event.pointerId);
        } catch (_err) {
          // Pointer capture may not be supported
        }
        this._updateSelectionDom(initialKey, { lock: true });
      }
    });

    container.addEventListener("pointermove", (event) => {
      if (isDragging) {
        if (activePointerId !== null && event.pointerId !== activePointerId) {
          return;
        }
        const deltaX = Math.abs(event.clientX - startX);
        const deltaY = Math.abs(event.clientY - startY);

        if (!isHorizontalScrub && deltaX > 6 && deltaX >= deltaY) {
          isHorizontalScrub = true;
          try {
            container.setPointerCapture(event.pointerId);
          } catch (_err) {
            // Pointer capture may not be supported
          }
          if (pendingKey) {
            this._updateSelectionDom(pendingKey, { lock: true });
          }
        }

        if (isHorizontalScrub || event.pointerType === "mouse") {
          if (event.cancelable) {
            event.preventDefault();
          }
          const nextKey = resolveSlotKeyFromClientX(event.clientX);
          if (nextKey && nextKey !== this._selectedSlotKey) {
            didMoveAcrossSlots = true;
            this._updateSelectionDom(nextKey, { lock: true });
          }
        }
        return;
      }

      // Transient mouse hover preview (does not overwrite locked slot)
      if (event.pointerType === "mouse" && !this._selectedPeriodId) {
        const hoverKey = resolveSlotKeyFromClientX(event.clientX);
        if (hoverKey && hoverKey !== this._selectedSlotKey) {
          this._updateSelectionDom(hoverKey, { lock: false });
        }
      }
    });

    container.addEventListener("pointerleave", (event) => {
      if (
        event.pointerType === "mouse" &&
        !isDragging &&
        !this._selectedPeriodId &&
        this._selectedSlotKey !== this._lockedSlotKey
      ) {
        this._updateSelectionDom(this._lockedSlotKey, { lock: false });
      }
    });

    const finishDrag = (event) => {
      if (!isDragging || (activePointerId !== null && event.pointerId !== activePointerId)) {
        return;
      }
      if (activePointerId !== null) {
        try {
          if (container.hasPointerCapture?.(activePointerId)) {
            container.releasePointerCapture(activePointerId);
          }
        } catch (_err) {
          // Ignore release errors
        }
      }

      if (event.type === "pointercancel") {
        // Browser took over gesture (e.g. vertical scroll): restore prior selection cleanly
        if (previousPeriodId) {
          this._selectedSlotKey = null;
          this._lockedSlotKey = null;
          this._selectedPeriodId = previousPeriodId;
          this._render();
        } else if (this._selectedSlotKey !== previousLockedKey) {
          this._updateSelectionDom(previousLockedKey, { lock: true });
        }
      } else if (event.type === "pointerup") {
        if (!didMoveAcrossSlots && !isHorizontalScrub) {
          if (wasAlreadyLocked) {
            this._updateSelectionDom(null, { lock: true });
          } else if (pendingKey) {
            this._updateSelectionDom(pendingKey, { lock: true });
          }
        }
      }

      isDragging = false;
      this._isScrubbing = false;
      isHorizontalScrub = false;
      pendingKey = null;
      activePointerId = null;
      if (this._hasDeferredRender) {
        this._hasDeferredRender = false;
        const signature = this._computeStateSignature();
        if (signature !== this._lastStateSignature) {
          this._lastStateSignature = signature;
          this._render();
        }
      }
    };

    container.addEventListener("pointerup", finishDrag);
    container.addEventListener("pointercancel", finishDrag);
    container.addEventListener("lostpointercapture", finishDrag);
  }

  _bindEvents() {
    const root = this.shadowRoot;
    const context = this._renderContext;
    if (!root) {
      return;
    }

    root.querySelectorAll("[data-view]").forEach((button) => {
      button.addEventListener("click", () => {
        this._viewMode = button.getAttribute("data-view");
        this._savePreferences();
        this._render();
      });
    });

    root.querySelectorAll("[data-toggle-thresholds]").forEach((button) => {
      button.addEventListener("click", () => {
        this._thresholdsOpen = !this._thresholdsOpen;
        this._render();
      });
    });

    root.querySelectorAll("[data-threshold-entity]").forEach((button) => {
      button.addEventListener("click", () => {
        const entityId = button.getAttribute("data-threshold-entity");
        const delta = Number(button.getAttribute("data-threshold-delta"));
        const st = entityId ? this._hass?.states?.[entityId] : null;
        if (!st || !Number.isFinite(delta)) {
          return;
        }
        const currentVal = Number(st.state);
        if (!Number.isFinite(currentVal)) {
          return;
        }
        const minVal = st.attributes?.min !== undefined ? Number(st.attributes.min) : -10;
        const maxVal = st.attributes?.max !== undefined ? Number(st.attributes.max) : 50;
        const nextVal = Math.max(
          minVal,
          Math.min(maxVal, Math.round((currentVal + delta) * 1000) / 1000)
        );
        const domain = entityId.split(".")[0];
        this._hass.callService(domain === "number" ? "number" : "input_number", "set_value", {
          entity_id: entityId,
          value: nextVal,
        });
      });
    });

    root.querySelectorAll("[data-range]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.disabled) {
          return;
        }
        this._rangeMode = button.getAttribute("data-range");
        this._selectedSlotKey = null;
        this._lockedSlotKey = null;
        this._selectedPeriodId = null;
        this._savePreferences();
        this._render();
      });
    });

    root.querySelectorAll("[data-window-hours]").forEach((button) => {
      button.addEventListener("click", () => {
        this._windowHours = Number(button.getAttribute("data-window-hours"));
        this._savePreferences();
        this._render();
      });
    });

    root.querySelectorAll("[data-reset-now]").forEach((button) => {
      button.addEventListener("click", () => {
        this._selectedSlotKey = null;
        this._lockedSlotKey = null;
        this._selectedPeriodId = null;
        this._render();
      });
    });

    root.querySelectorAll("[data-period-id]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.disabled) {
          return;
        }
        const periodId = button.getAttribute("data-period-id");
        this._selectedSlotKey = null;
        this._lockedSlotKey = null;
        this._selectedPeriodId =
          this._selectedPeriodId === periodId ? null : periodId;
        this._render();
      });
    });

    root.querySelectorAll(".kpi-tile[data-slot-key]").forEach((element) => {
      element.addEventListener("click", () => {
        const key = element.getAttribute("data-slot-key");
        const isAlreadyActive =
          !this._selectedPeriodId && this._lockedSlotKey === key;
        const nextKey = isAlreadyActive ? null : key;
        this._updateSelectionDom(nextKey, { lock: true });
        if (nextKey === null) {
          element.blur();
        }
      });
    });

    const priceSvg = root.querySelector(".price-svg");
    if (priceSvg && this._chartGeometry && context?.visibleSlots?.length) {
      const { svgWidth, paddingLeft, plotWidth, slotCount } =
        this._chartGeometry;
      this._attachScrubbing(priceSvg, (clientX) => {
        const rect = priceSvg.getBoundingClientRect();
        if (!rect.width) {
          return null;
        }
        const svgX = ((clientX - rect.left) / rect.width) * svgWidth;
        const normalized = (svgX - paddingLeft) / plotWidth;
        const index = Math.min(
          slotCount - 1,
          Math.max(0, Math.floor(normalized * slotCount))
        );
        return context.visibleSlots[index]?.key || null;
      });

      root.querySelectorAll(".bar-group").forEach((groupElement) => {
        groupElement.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            const key = groupElement.getAttribute("data-slot-key");
            const isAlreadyActive =
              !this._selectedPeriodId && this._lockedSlotKey === key;
            this._updateSelectionDom(isAlreadyActive ? null : key, {
              lock: true,
            });
          }
        });
      });
    }

    root.querySelectorAll(".timeline-ribbon").forEach((ribbonElement) => {
      const dayOffset = Number(ribbonElement.getAttribute("data-day-offset"));
      const daySlots =
        dayOffset === 1 ? context?.tomorrowSlots : context?.todaySlots;
      if (!daySlots?.length) {
        return;
      }
      this._attachScrubbing(ribbonElement, (clientX) => {
        const rect = ribbonElement.getBoundingClientRect();
        if (!rect.width) {
          return null;
        }
        const normalized = (clientX - rect.left) / rect.width;
        const index = Math.min(
          daySlots.length - 1,
          Math.max(0, Math.floor(normalized * daySlots.length))
        );
        return daySlots[index]?.key || null;
      });
    });
  }
}

if (!customElements.get("mj-energy-price-card")) {
  customElements.define("mj-energy-price-card", MjEnergyPriceCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-energy-price-card")) {
  window.customCards.push({
    type: "mj-energy-price-card",
    name: "MJ Energy price card",
    description:
      "Interactive native-look electricity price chart and timeline with GUI configuration, hybrid thresholds, live threshold lines, period highlighting, and cheapest window planner.",
    preview: true,
  });
}
