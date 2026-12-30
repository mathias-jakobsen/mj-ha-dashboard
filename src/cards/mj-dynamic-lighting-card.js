/**
 * MJ Dynamic Lighting Visualizer card (`custom:mj-dynamic-lighting-card`).
 *
 * First-party, zero-CDN interactive 24-hour circadian curve visualizer wired directly to
 * live Dynamic Lighting profile entities (`calculation_mode`, `curve_shape`, Kelvin/brightness
 * bounds, schedule times, winter hold, sleep mode, and real-time color/brightness sensors).
 * Matches Home Assistant native themes (Light & Dark) and works both embedded inside
 * `#dl-profile-<idx>` settings popups and standalone from the dashboard card picker.
 */

import {
  getFilterChipCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  renderFilterChipHtml,
} from "./shared/card_styles.js";
import {
  CURVE_SHAPES,
  SEASON_DAY_OF_YEAR,
  evaluateCircadianAtMinute,
  extractProfileParamsFromHass,
  formatMinuteOfDay,
  getDayOfYear,
  parseTimeToMinutes,
  sampleCircadianDay,
} from "./shared/dynamic_lighting_math.js";
import {
  escapeHtml,
  kelvinToRgb,
  resolveCardLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import { discoverDynamicLighting } from "../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "card.title": "Circadian curve",
    "card.empty": "No Dynamic Lighting profile found.",
    "badge.now": "Now",
    "badge.preview": "Preview",
    "badge.sleep": "Sleep mode",
    "badge.paused": "Paused",
    "badge.reset": "Live",
    "mode.time": "Time schedule",
    "mode.hybrid_winter": "Hybrid winter",
    "mode.sun": "Solar elevation",
    "curve.sinusoidal": "Sinusoidal",
    "curve.sigmoid": "Sigmoid",
    "curve.linear": "Linear",
    "curve.logarithmic": "Logarithmic",
    "curve.quintic": "Quintic",
    "season.today": "Today",
    "season.summer": "Summer",
    "season.equinox": "Equinox",
    "season.winter": "Winter",
    "legend.kelvin": "Color temperature",
    "legend.brightness": "Brightness",
    "legend.sleep": "Sleep",
    "legend.winter_hold": "Winter hold",
    "hint.scrub": "Drag or tap curve to preview any hour",
    "aria.chart": "Interactive 24-hour Dynamic Lighting curve chart",
  },
  da: {
    "card.title": "Døgnrytmekurve",
    "card.empty": "Ingen Dynamic Lighting-profil fundet.",
    "badge.now": "Nu",
    "badge.preview": "Forhåndsvisning",
    "badge.sleep": "Søvntilstand",
    "badge.paused": "Pauset",
    "badge.reset": "Live",
    "mode.time": "Tidsplan",
    "mode.hybrid_winter": "Hybrid vinter",
    "mode.sun": "Solhøjde",
    "curve.sinusoidal": "Sinusformet",
    "curve.sigmoid": "Sigmoid",
    "curve.linear": "Lineær",
    "curve.logarithmic": "Logaritmisk",
    "curve.quintic": "Kvintisk",
    "season.today": "I dag",
    "season.summer": "Sommer",
    "season.equinox": "Jævndøgn",
    "season.winter": "Vinter",
    "legend.kelvin": "Farvetemperatur",
    "legend.brightness": "Lysstyrke",
    "legend.sleep": "Søvn",
    "legend.winter_hold": "Vinterhold",
    "hint.scrub": "Træk eller tryk på kurven for at se ethvert tidspunkt",
    "aria.chart": "Interaktiv 24-timers Dynamic Lighting-kurve",
  },
};

const COMPARE_COLORS = {
  sinusoidal: "#03a9f4",
  sigmoid: "#f59e0b",
  linear: "#ef4444",
  logarithmic: "#a855f7",
  quintic: "#10b981",
};

const SVG_WIDTH = 600;
const SVG_HEIGHT = 212;
const PLOT_LEFT = 48;
const PLOT_RIGHT = 562;
const PLOT_TOP = 16;
const PLOT_BOTTOM = 178;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;

function translate(key, language = "en") {
  const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

function minuteToX(minute) {
  return PLOT_LEFT + (Math.max(0, Math.min(1440, minute)) / 1440) * PLOT_WIDTH;
}

function xToMinute(ratio) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return Math.round((clamped * 1440) / 5) * 5;
}

function valueToY(value, minVal, maxVal) {
  const span = Math.max(maxVal - minVal, 1);
  const ratio = Math.max(0, Math.min(1, (value - minVal) / span));
  return PLOT_BOTTOM - ratio * PLOT_HEIGHT;
}

function buildPolylinePath(points, mapY) {
  if (!points.length) {
    return "";
  }
  return points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${minuteToX(pt.minute).toFixed(1)},${mapY(pt).toFixed(1)}`)
    .join(" ");
}

function buildAreaPath(points, mapY) {
  if (!points.length) {
    return "";
  }
  const line = buildPolylinePath(points, mapY);
  const lastX = minuteToX(points[points.length - 1].minute).toFixed(1);
  const firstX = minuteToX(points[0].minute).toFixed(1);
  return `${line} L${lastX},${PLOT_BOTTOM} L${firstX},${PLOT_BOTTOM} Z`;
}

class MjDynamicLightingCard extends HTMLElement {
  static getConfigForm() {
    return {
      schema: [
        {
          name: "title",
          selector: { text: {} },
        },
        {
          name: "device_id",
          selector: { text: {} },
        },
        {
          name: "show_brightness_curve",
          default: true,
          selector: { boolean: {} },
        },
        {
          name: "show_compare_chips",
          default: true,
          selector: { boolean: {} },
        },
        {
          name: "language",
          selector: {
            select: {
              options: [
                { value: "", label: "Automatic (Home Assistant language)" },
                { value: "en", label: "English" },
                { value: "da", label: "Danish" },
              ],
            },
          },
        },
      ],
    };
  }

  static getStubConfig() {
    return {
      show_brightness_curve: true,
      show_compare_chips: true,
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {
      show_brightness_curve: true,
      show_compare_chips: true,
    };
    this._hass = null;
    this._compareCurves = new Set();
    this._seasonPreset = "today";
    this._scrubMinute = null;
    this._isPointerScrubbing = false;
    this._lastSignature = "";
    this._minuteTimer = null;
    this._boundPointerMove = (evt) => this._handlePointerMove(evt);
    this._boundPointerUp = () => this._handlePointerUp();
  }

  setConfig(config) {
    this._config = {
      show_brightness_curve: true,
      show_compare_chips: true,
      ...(config || {}),
    };
    this._lastSignature = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  connectedCallback() {
    if (!this._minuteTimer) {
      this._minuteTimer = window.setInterval(() => {
        if (this._scrubMinute === null && this._hass) {
          this._lastSignature = "";
          this._render();
        }
      }, 60000);
    }
    this._render();
  }

  disconnectedCallback() {
    if (this._minuteTimer) {
      window.clearInterval(this._minuteTimer);
      this._minuteTimer = null;
    }
    window.removeEventListener("pointermove", this._boundPointerMove);
    window.removeEventListener("pointerup", this._boundPointerUp);
    window.removeEventListener("pointercancel", this._boundPointerUp);
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
    };
  }

  _resolveProfile() {
    if (!this._hass) {
      return null;
    }
    const bundle = discoverDynamicLighting(this._hass, {});
    if (!bundle.profiles.length) {
      return null;
    }
    const targetDeviceId = String(this._config?.device_id || "").trim();
    if (targetDeviceId) {
      const exact = bundle.profiles.find((p) => p.deviceId === targetDeviceId);
      if (exact) {
        return exact;
      }
    }
    return bundle.profiles[0];
  }

  _resolveSeasonContext(params) {
    const now = new Date();
    const todayDoy = getDayOfYear(now);
    const dayOfYear =
      this._seasonPreset === "today"
        ? todayDoy
        : SEASON_DAY_OF_YEAR[this._seasonPreset] ?? todayDoy;
    const winterHoldActive =
      params.mode === "hybrid_winter" ||
      (params.mode === "sun" && this._seasonPreset === "winter");
    return {
      nowMinute: now.getHours() * 60 + now.getMinutes(),
      dayOfYear,
      winterHoldActive,
    };
  }

  _buildSignature(params, language, seasonCtx) {
    return [
      language,
      params ? params.name : "none",
      params ? params.mode : "",
      params ? params.curve : "",
      params ? params.minKelvin : "",
      params ? params.maxKelvin : "",
      params ? params.minBrightnessPct : "",
      params ? params.maxBrightnessPct : "",
      params ? params.sleepKelvin : "",
      params ? params.sleepBrightnessPct : "",
      params ? params.timeMorningStart : "",
      params ? params.timePeakStart : "",
      params ? params.timePeakEnd : "",
      params ? params.timeEveningEnd : "",
      params ? params.winterHoldUntil : "",
      params ? params.isSleepActive : "",
      params ? params.isSleepRgb : "",
      params ? params.isPaused : "",
      params ? params.liveKelvin : "",
      params ? params.liveBrightnessPct : "",
      this._seasonPreset,
      seasonCtx.nowMinute,
      Array.from(this._compareCurves).sort().join(","),
      this._scrubMinute === null ? "live" : String(this._scrubMinute),
      Boolean(this._config.show_brightness_curve),
      Boolean(this._config.show_compare_chips),
      this._config.title || "",
    ].join("|");
  }

  _computeScrubFromClientX(clientX) {
    const svg = this.shadowRoot?.querySelector(".dl-svg");
    if (!svg) {
      return null;
    }
    const rect = svg.getBoundingClientRect();
    if (!rect.width) {
      return null;
    }
    const svgX = ((clientX - rect.left) / rect.width) * SVG_WIDTH;
    const ratio = (svgX - PLOT_LEFT) / PLOT_WIDTH;
    return xToMinute(ratio);
  }

  _handlePointerMove(evt) {
    if (!this._isPointerScrubbing) {
      return;
    }
    const minute = this._computeScrubFromClientX(evt.clientX);
    if (minute !== null && minute !== this._scrubMinute) {
      this._scrubMinute = minute;
      this._updateScrubVisualsOnly();
    }
  }

  _handlePointerUp() {
    this._isPointerScrubbing = false;
    window.removeEventListener("pointermove", this._boundPointerMove);
    window.removeEventListener("pointerup", this._boundPointerUp);
    window.removeEventListener("pointercancel", this._boundPointerUp);
  }

  _updateScrubVisualsOnly() {
    const profile = this._resolveProfile();
    if (!profile) {
      return;
    }
    const language = resolveCardLanguage(this._hass, this._config);
    const params = extractProfileParamsFromHass(this._hass, profile);
    const seasonCtx = this._resolveSeasonContext(params);
    const activeMinute = this._scrubMinute !== null ? this._scrubMinute : seasonCtx.nowMinute;
    const sample = evaluateCircadianAtMinute(activeMinute, params, {
      latitudeDeg: params.latitudeDeg,
      dayOfYear: seasonCtx.dayOfYear,
      winterHoldActive: seasonCtx.winterHoldActive,
    });

    const isLive = this._scrubMinute === null;
    const showSleep = isLive && params.isSleepActive;
    const displayKelvin = showSleep
      ? params.sleepKelvin
      : isLive && params.liveKelvin !== null
        ? params.liveKelvin
        : sample.kelvin;
    const displayBri = showSleep
      ? params.sleepBrightnessPct
      : isLive && params.liveBrightnessPct !== null
        ? params.liveBrightnessPct
        : sample.brightnessPct;
    const swatchRgb = showSleep && params.isSleepRgb ? params.sleepRgbColor : kelvinToRgb(displayKelvin);

    const timeEl = this.shadowRoot?.getElementById("dl-readout-time");
    const kelvinEl = this.shadowRoot?.getElementById("dl-readout-kelvin");
    const briEl = this.shadowRoot?.getElementById("dl-readout-bri");
    const swatchEl = this.shadowRoot?.getElementById("dl-swatch");
    const resetBtn = this.shadowRoot?.getElementById("dl-reset-scrub");
    const markerLine = this.shadowRoot?.getElementById("dl-marker-line");
    const markerDot = this.shadowRoot?.getElementById("dl-marker-dot");

    const yMinK = Math.min(params.minKelvin, params.sleepKelvin) - 150;
    const yMaxK = params.maxKelvin + 150;
    const xPos = minuteToX(activeMinute).toFixed(1);
    const yPos = valueToY(sample.kelvin, yMinK, yMaxK).toFixed(1);

    if (timeEl) {
      timeEl.textContent = `${translate(isLive ? "badge.now" : "badge.preview", language)} · ${formatMinuteOfDay(activeMinute)}`;
    }
    if (kelvinEl) {
      kelvinEl.textContent = `${displayKelvin} K`;
    }
    if (briEl) {
      briEl.textContent = `${displayBri}%`;
    }
    if (swatchEl) {
      swatchEl.style.background = `rgb(${swatchRgb[0]}, ${swatchRgb[1]}, ${swatchRgb[2]})`;
    }
    if (resetBtn) {
      resetBtn.hidden = isLive;
    }
    if (markerLine) {
      markerLine.setAttribute("x1", xPos);
      markerLine.setAttribute("x2", xPos);
    }
    if (markerDot) {
      markerDot.setAttribute("cx", xPos);
      markerDot.setAttribute("cy", yPos);
      markerDot.setAttribute("fill", `rgb(${swatchRgb[0]}, ${swatchRgb[1]}, ${swatchRgb[2]})`);
    }
  }

  _bindInteractions() {
    const svg = this.shadowRoot?.querySelector(".dl-svg");
    if (svg) {
      svg.addEventListener("pointerdown", (evt) => {
        const minute = this._computeScrubFromClientX(evt.clientX);
        if (minute === null) {
          return;
        }
        this._isPointerScrubbing = true;
        this._scrubMinute = minute;
        triggerHaptic(this, "selection");
        this._updateScrubVisualsOnly();
        window.addEventListener("pointermove", this._boundPointerMove);
        window.addEventListener("pointerup", this._boundPointerUp);
        window.addEventListener("pointercancel", this._boundPointerUp);
      });
    }

    const resetBtn = this.shadowRoot?.getElementById("dl-reset-scrub");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this._scrubMinute = null;
        triggerHaptic(this, "light");
        this._lastSignature = "";
        this._render();
      });
    }

    this.shadowRoot?.querySelectorAll("[data-compare-curve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const curve = btn.getAttribute("data-compare-curve");
        if (!curve) return;
        if (this._compareCurves.has(curve)) {
          this._compareCurves.delete(curve);
        } else {
          this._compareCurves.add(curve);
        }
        triggerHaptic(this, "selection");
        this._lastSignature = "";
        this._render();
      });
    });

    this.shadowRoot?.querySelectorAll("[data-season-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const season = btn.getAttribute("data-season-preset");
        if (!season || season === this._seasonPreset) return;
        this._seasonPreset = season;
        triggerHaptic(this, "selection");
        this._lastSignature = "";
        this._render();
      });
    });
  }

  _render() {
    if (!this.shadowRoot) {
      return;
    }
    const language = resolveCardLanguage(this._hass, this._config);
    const profile = this._resolveProfile();
    const params = profile ? extractProfileParamsFromHass(this._hass, profile) : null;
    const seasonCtx = params ? this._resolveSeasonContext(params) : { nowMinute: 720, dayOfYear: 80, winterHoldActive: false };

    const sig = this._buildSignature(params, language, seasonCtx);
    if (sig === this._lastSignature) {
      return;
    }
    this._lastSignature = sig;

    if (!params) {
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: block; ${getMotionTokensCss()} }
          ha-card { padding: 16px; color: var(--secondary-text-color); font-size: 13px; }
        </style>
        <ha-card>${escapeHtml(translate("card.empty", language))}</ha-card>
      `;
      return;
    }

    const showBrightness = this._config.show_brightness_curve !== false;
    const showCompare = this._config.show_compare_chips !== false;
    const showSeasonBar = params.mode === "sun" || params.mode === "hybrid_winter";

    const primaryPoints = sampleCircadianDay(params, {
      stepMinutes: 10,
      latitudeDeg: params.latitudeDeg,
      dayOfYear: seasonCtx.dayOfYear,
      winterHoldActive: seasonCtx.winterHoldActive,
    });

    const yMinK = Math.min(params.minKelvin, params.sleepKelvin) - 150;
    const yMaxK = params.maxKelvin + 150;
    const mapKelvinY = (pt) => valueToY(pt.kelvin, yMinK, yMaxK);
    const mapBriY = (pt) => valueToY(pt.brightnessPct, 0, 100);

    const kelvinLinePath = buildPolylinePath(primaryPoints, mapKelvinY);
    const kelvinAreaPath = buildAreaPath(primaryPoints, mapKelvinY);
    const briLinePath = showBrightness ? buildPolylinePath(primaryPoints, mapBriY) : "";

    // Build optional comparison ghost curves
    const comparePathsHtml = Array.from(this._compareCurves)
      .filter((curve) => curve !== params.curve && CURVE_SHAPES.includes(curve))
      .map((curve) => {
        const pts = sampleCircadianDay(params, {
          stepMinutes: 10,
          curveOverride: curve,
          latitudeDeg: params.latitudeDeg,
          dayOfYear: seasonCtx.dayOfYear,
          winterHoldActive: seasonCtx.winterHoldActive,
        });
        const color = COMPARE_COLORS[curve] || "var(--primary-color)";
        return `<path d="${buildPolylinePath(pts, mapKelvinY)}" fill="none" stroke="${color}" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72" />`;
      })
      .join("");

    // Winter hold shaded band in hybrid_winter / winter sun preview
    let winterHoldBandHtml = "";
    if (seasonCtx.winterHoldActive) {
      const holdUntil = parseTimeToMinutes(params.winterHoldUntil, 17 * 60 + 30);
      const holdStart = Math.max(0, holdUntil - 300);
      const bx = minuteToX(holdStart);
      const bw = Math.max(0, minuteToX(holdUntil) - bx);
      winterHoldBandHtml = `<rect x="${bx.toFixed(1)}" y="${PLOT_TOP}" width="${bw.toFixed(1)}" height="${PLOT_HEIGHT}" rx="4" fill="var(--primary-color)" opacity="0.08" />`;
    }

    const sleepLineY = valueToY(params.sleepKelvin, yMinK, yMaxK).toFixed(1);
    const activeMinute = this._scrubMinute !== null ? this._scrubMinute : seasonCtx.nowMinute;
    const isLive = this._scrubMinute === null;
    const activeSample = evaluateCircadianAtMinute(activeMinute, params, {
      latitudeDeg: params.latitudeDeg,
      dayOfYear: seasonCtx.dayOfYear,
      winterHoldActive: seasonCtx.winterHoldActive,
    });

    const showSleep = isLive && params.isSleepActive;
    const displayKelvin = showSleep
      ? params.sleepKelvin
      : isLive && params.liveKelvin !== null
        ? params.liveKelvin
        : activeSample.kelvin;
    const displayBri = showSleep
      ? params.sleepBrightnessPct
      : isLive && params.liveBrightnessPct !== null
        ? params.liveBrightnessPct
        : activeSample.brightnessPct;
    const swatchRgb = showSleep && params.isSleepRgb ? params.sleepRgbColor : kelvinToRgb(displayKelvin);
    const minRgb = kelvinToRgb(params.minKelvin);
    const maxRgb = kelvinToRgb(params.maxKelvin);

    const markerX = minuteToX(activeMinute).toFixed(1);
    const markerY = valueToY(activeSample.kelvin, yMinK, yMaxK).toFixed(1);

    const yTicksK = [params.minKelvin, Math.round((params.minKelvin + params.maxKelvin) / 2), params.maxKelvin];
    const gridHtml = yTicksK
      .map((val) => {
        const y = valueToY(val, yMinK, yMaxK).toFixed(1);
        return `
          <line x1="${PLOT_LEFT}" y1="${y}" x2="${PLOT_RIGHT}" y2="${y}" stroke="var(--divider-color)" stroke-width="1" opacity="0.55" />
          <text x="${PLOT_LEFT - 6}" y="${Number(y) + 3.5}" text-anchor="end" class="dl-axis-label">${val}K</text>
        `;
      })
      .join("");

    const rightTicksHtml = showBrightness
      ? [0, 50, 100]
          .map((pct) => {
            const y = valueToY(pct, 0, 100).toFixed(1);
            return `<text x="${PLOT_RIGHT + 6}" y="${Number(y) + 3.5}" text-anchor="start" class="dl-axis-label dl-axis-bri">${pct}%</text>`;
          })
          .join("")
      : "";

    const xTicksHtml = [0, 360, 720, 1080, 1440]
      .map((min) => {
        const x = minuteToX(min).toFixed(1);
        return `
          <line x1="${x}" y1="${PLOT_TOP}" x2="${x}" y2="${PLOT_BOTTOM}" stroke="var(--divider-color)" stroke-width="1" opacity="0.3" />
          <text x="${x}" y="${PLOT_BOTTOM + 16}" text-anchor="middle" class="dl-axis-label">${formatMinuteOfDay(min)}</text>
        `;
      })
      .join("");

    const statusChips = [];
    statusChips.push(
      `<span class="dl-meta-pill">${escapeHtml(translate(`mode.${params.mode}`, language))} · ${escapeHtml(translate(`curve.${params.curve}`, language))}</span>`
    );
    if (params.isSleepActive) {
      statusChips.push(
        `<span class="dl-meta-pill dl-meta-sleep">${escapeHtml(translate("badge.sleep", language))}</span>`
      );
    }
    if (params.isPaused) {
      statusChips.push(
        `<span class="dl-meta-pill dl-meta-paused">${escapeHtml(translate("badge.paused", language))}</span>`
      );
    }

    const compareChipsHtml = showCompare
      ? `<div class="dl-chip-row">
          ${CURVE_SHAPES.map((curve) => {
            const isPrimary = curve === params.curve;
            const isCompared = this._compareCurves.has(curve);
            const dotColor = COMPARE_COLORS[curve] || "var(--primary-color)";
            if (isPrimary) {
              return `<span class="dl-primary-curve-pill"><span class="dl-dot" style="background:${dotColor}"></span>${escapeHtml(translate(`curve.${curve}`, language))}</span>`;
            }
            return renderFilterChipHtml({
              label: translate(`curve.${curve}`, language),
              active: isCompared,
              dataAttrs: `data-compare-curve="${curve}"`,
              leadingHtml: `<span class="dl-dot" style="background:${dotColor}"></span>`,
            });
          }).join("")}
        </div>`
      : "";

    const seasonBarHtml = showSeasonBar
      ? `<div class="dl-chip-row">
          ${["today", "summer", "equinox", "winter"]
            .map((season) =>
              renderFilterChipHtml({
                label: translate(`season.${season}`, language),
                active: this._seasonPreset === season,
                dataAttrs: `data-season-preset="${season}"`,
              })
            )
            .join("")}
        </div>`
      : "";

    const cardTitle = this._config.title || translate("card.title", language);

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          ${getMotionTokensCss()}
        }
        ${getNativeRippleSurfaceCss()}
        ${getFilterChipCss()}
        ${getReducedMotionCss()}

        ha-card {
          padding: 14px 16px 14px;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: 1px solid var(--ha-card-border-color, var(--divider-color));
          box-sizing: border-box;
        }

        .dl-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 10px;
          flex-wrap: wrap;
        }

        .dl-readout {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .dl-swatch {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          flex-shrink: 0;
          border: 1px solid rgba(127, 127, 127, 0.25);
          box-shadow: inset 0 1px 3px rgba(255, 255, 255, 0.35);
          transition: background 140ms var(--mj-ease-standard);
        }

        .dl-readout-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }

        .dl-title-row {
          display: flex;
          align-items: baseline;
          gap: 8px;
          flex-wrap: wrap;
        }

        .dl-title {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
          line-height: 1.2;
        }

        .dl-time {
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }

        .dl-values {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }

        .dl-values-sep {
          color: var(--secondary-text-color);
          opacity: 0.6;
        }

        .dl-header-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .dl-meta-pill {
          display: inline-flex;
          align-items: center;
          padding: 4px 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 500;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          line-height: 1;
        }

        .dl-meta-sleep {
          background: rgba(var(--rgb-indigo-color, 99, 102, 241), 0.16);
          color: var(--primary-text-color);
        }

        .dl-meta-paused {
          background: rgba(var(--rgb-amber-color, 245, 158, 11), 0.18);
          color: var(--primary-text-color);
        }

        .dl-reset-btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          border: 1px solid var(--primary-color);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
          color: var(--primary-color);
          border-radius: 999px;
          padding: 4px 10px;
          font-size: 11px;
          font-weight: 500;
          font-family: inherit;
          cursor: pointer;
          line-height: 1;
        }

        .dl-reset-btn[hidden] {
          display: none;
        }

        .dl-chart-wrap {
          width: 100%;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .dl-svg {
          width: 100%;
          height: auto;
          display: block;
          cursor: crosshair;
          overflow: visible;
        }

        .dl-axis-label {
          font-size: 10px;
          fill: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }

        .dl-axis-bri {
          opacity: 0.78;
        }

        .dl-legend-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 6px;
          font-size: 11px;
          color: var(--secondary-text-color);
        }

        .dl-legend-items {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .dl-legend-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .dl-legend-line {
          width: 14px;
          height: 2.5px;
          border-radius: 2px;
          display: inline-block;
        }

        .dl-legend-dashed {
          width: 14px;
          height: 0;
          border-top: 2px dashed var(--secondary-text-color);
          opacity: 0.75;
          display: inline-block;
        }

        .dl-legend-sleep {
          width: 14px;
          height: 0;
          border-top: 1.5px dotted var(--primary-color);
          opacity: 0.7;
          display: inline-block;
        }

        .dl-chip-row {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          margin-top: 10px;
        }

        .dl-primary-curve-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          line-height: 1;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          color: var(--primary-text-color);
          border: 1px solid rgba(var(--rgb-primary-color, 3, 169, 244), 0.4);
        }

        .dl-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
          display: inline-block;
        }
      </style>

      <ha-card>
        <div class="dl-header">
          <div class="dl-readout">
            <div id="dl-swatch" class="dl-swatch" style="background: rgb(${swatchRgb[0]}, ${swatchRgb[1]}, ${swatchRgb[2]})"></div>
            <div class="dl-readout-text">
              <div class="dl-title-row">
                <span class="dl-title">${escapeHtml(cardTitle)}</span>
                <span id="dl-readout-time" class="dl-time">${escapeHtml(translate(isLive ? "badge.now" : "badge.preview", language))} · ${formatMinuteOfDay(activeMinute)}</span>
              </div>
              <div class="dl-values">
                <span id="dl-readout-kelvin">${displayKelvin} K</span>
                <span class="dl-values-sep">·</span>
                <span id="dl-readout-bri">${displayBri}%</span>
              </div>
            </div>
          </div>
          <div class="dl-header-right">
            ${statusChips.join("")}
            <button id="dl-reset-scrub" class="dl-reset-btn" type="button" ${isLive ? "hidden" : ""}>
              <ha-ripple></ha-ripple>
              ${escapeHtml(translate("badge.reset", language))}
            </button>
          </div>
        </div>

        <div class="dl-chart-wrap">
          <svg class="dl-svg" viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" role="img" aria-label="${escapeHtml(translate("aria.chart", language))}">
            <defs>
              <linearGradient id="dlKelvinStroke" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stop-color="rgb(${minRgb[0]}, ${minRgb[1]}, ${minRgb[2]})" />
                <stop offset="100%" stop-color="rgb(${maxRgb[0]}, ${maxRgb[1]}, ${maxRgb[2]})" />
              </linearGradient>
              <linearGradient id="dlKelvinFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="rgb(${maxRgb[0]}, ${maxRgb[1]}, ${maxRgb[2]})" stop-opacity="0.28" />
                <stop offset="100%" stop-color="rgb(${minRgb[0]}, ${minRgb[1]}, ${minRgb[2]})" stop-opacity="0.03" />
              </linearGradient>
            </defs>

            ${winterHoldBandHtml}
            ${gridHtml}
            ${rightTicksHtml}
            ${xTicksHtml}

            <line x1="${PLOT_LEFT}" y1="${sleepLineY}" x2="${PLOT_RIGHT}" y2="${sleepLineY}" stroke="var(--primary-color)" stroke-width="1.2" stroke-dasharray="2 3" opacity="0.55" />

            <path d="${kelvinAreaPath}" fill="url(#dlKelvinFill)" />
            ${comparePathsHtml}
            ${briLinePath ? `<path d="${briLinePath}" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.7" stroke-dasharray="5 4" opacity="0.72" />` : ""}
            <path d="${kelvinLinePath}" fill="none" stroke="url(#dlKelvinStroke)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />

            <line id="dl-marker-line" x1="${markerX}" y1="${PLOT_TOP}" x2="${markerX}" y2="${PLOT_BOTTOM}" stroke="var(--primary-color)" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.85" />
            <circle id="dl-marker-dot" cx="${markerX}" cy="${markerY}" r="5.5" fill="rgb(${swatchRgb[0]}, ${swatchRgb[1]}, ${swatchRgb[2]})" stroke="var(--primary-text-color)" stroke-width="2" />
          </svg>
        </div>

        <div class="dl-legend-row">
          <div class="dl-legend-items">
            <span class="dl-legend-item">
              <span class="dl-legend-line" style="background: linear-gradient(90deg, rgb(${minRgb[0]},${minRgb[1]},${minRgb[2]}), rgb(${maxRgb[0]},${maxRgb[1]},${maxRgb[2]}))"></span>
              ${escapeHtml(translate("legend.kelvin", language))}
            </span>
            ${
              showBrightness
                ? `<span class="dl-legend-item"><span class="dl-legend-dashed"></span>${escapeHtml(translate("legend.brightness", language))}</span>`
                : ""
            }
            <span class="dl-legend-item">
              <span class="dl-legend-sleep"></span>
              ${escapeHtml(translate("legend.sleep", language))} (${params.sleepKelvin} K)
            </span>
          </div>
          <span>${escapeHtml(translate("hint.scrub", language))}</span>
        </div>

        ${seasonBarHtml}
        ${compareChipsHtml}
      </ha-card>
    `;

    this._bindInteractions();
  }
}

if (!customElements.get("mj-dynamic-lighting-card")) {
  customElements.define("mj-dynamic-lighting-card", MjDynamicLightingCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-dynamic-lighting-card")) {
  window.customCards.push({
    type: "mj-dynamic-lighting-card",
    name: "MJ Dynamic lighting visualizer",
    description: "Interactive 24-hour circadian lighting curve visualizer synced live to Dynamic Lighting entities.",
    preview: false,
  });
}
