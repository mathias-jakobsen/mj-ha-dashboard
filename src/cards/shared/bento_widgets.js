/**
 * Shared Bento grid barrel: re-exports 2D dense packing helpers (`bento_packing.js`),
 * Bento CSS (`bento_widgets_styles.js`), and inline live-widget SVG/HTML renderers.
 */

import { escapeHtml } from "./ui_helpers.js";
export {
  BENTO_VALID_PACKING_MODES,
  BENTO_VALID_SIZES,
  balanceBentoGridSizes,
  normalizeBentoPackingMode,
  normalizeBentoSize,
  simulateDenseBentoPlacement,
} from "./bento_packing.js";
export { getBentoWidgetsCss } from "./bento_widgets_styles.js";

const SPARKLINE_LEVEL_COLORS = {
  low: "var(--success-color, #4caf50)",
  medium: "var(--warning-color, #ff9800)",
  high: "var(--error-color, #f44336)",
  extreme: "var(--purple-color, #ab47bc)",
};

/**
 * Renders a crisp inline SVG bar sparkline for upcoming hourly electricity prices.
 *
 * @param {Array<{ ratio: number, isCurrent?: boolean, isCheapest?: boolean, level?: string }>} slots - Hourly slots.
 * @param {Object} [options={}] - Rendering options ({ ariaLabel }).
 * @returns {string} SVG markup or empty string when insufficient slots.
 */
export function renderEnergySparklineSvg(slots, options = {}) {
  if (!Array.isArray(slots) || slots.length < 2) {
    return "";
  }
  const viewWidth = 140;
  const viewHeight = 30;
  const gap = 2;
  const count = slots.length;
  const barWidth = Math.max(3, (viewWidth - gap * (count - 1)) / count);

  const barsHtml = slots
    .map((slot, index) => {
      const barHeight = Math.max(4, Math.round(slot.ratio * (viewHeight - 3)));
      const x = (index * (barWidth + gap)).toFixed(2);
      const y = (viewHeight - barHeight).toFixed(2);
      const color = SPARKLINE_LEVEL_COLORS[slot.level] || "var(--primary-color, #03a9f4)";
      const opacity = slot.isCurrent ? "1" : slot.isCheapest ? "0.9" : "0.42";
      const strokeAttr = slot.isCurrent
        ? `stroke="var(--primary-text-color)" stroke-width="0.9" stroke-opacity="0.55"`
        : "";
      return `<rect x="${x}" y="${y}" width="${barWidth.toFixed(2)}" height="${barHeight}" rx="2" fill="${color}" fill-opacity="${opacity}" ${strokeAttr} />`;
    })
    .join("");

  const ariaAttr = options.ariaLabel
    ? `role="img" aria-label="${escapeHtml(options.ariaLabel)}"`
    : `aria-hidden="true"`;

  const axisHtml =
    options.axisSummary && options.axisSummary.minText && options.axisSummary.maxText
      ? `
        <div class="bento-sparkline-axis">
          <span>${escapeHtml(options.nowLabel || "Now")}</span>
          <span>${escapeHtml(
            options.axisSummary.cheapestTime
              ? `${options.axisSummary.cheapestTime} · ${options.axisSummary.minText}`
              : options.axisSummary.minText
          )}</span>
          <span>${escapeHtml(options.axisSummary.maxText)}</span>
        </div>
      `
      : "";

  return `
    <div class="bento-sparkline-wrap">
      <svg class="bento-sparkline-svg" viewBox="0 0 ${viewWidth} ${viewHeight}" preserveAspectRatio="none" ${ariaAttr}>
        ${barsHtml}
      </svg>
      ${axisHtml}
    </div>
  `;
}

/**
 * Renders a smooth inline SVG trend sparkline (line + soft gradient area fill) for
 * auto-detected numeric custom sensor tiles in Right now.
 *
 * @param {{ points: Array<number>, minText?: string, maxText?: string, hasVariation?: boolean }} series
 * @param {{ color?: string, showAxis?: boolean, ariaLabel?: string }} [options={}]
 * @returns {string} HTML/SVG markup or empty string when insufficient points.
 */
export function renderEntityTrendSparklineSvg(series, options = {}) {
  const points = Array.isArray(series?.points) ? series.points : [];
  if (points.length < 2) {
    return "";
  }
  const viewWidth = 140;
  const viewHeight = 30;
  const padY = 3;
  const usableHeight = viewHeight - padY * 2;
  const stepX = viewWidth / (points.length - 1);

  const coords = points.map((ratio, index) => {
    const x = Number((index * stepX).toFixed(2));
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    const y = Number((viewHeight - padY - clamped * usableHeight).toFixed(2));
    return { x, y };
  });

  const linePoints = coords.map((pt) => `${pt.x},${pt.y}`).join(" ");
  const areaPath = `M 0,${viewHeight} L ${coords.map((pt) => `${pt.x},${pt.y}`).join(" L ")} L ${viewWidth},${viewHeight} Z`;
  const lastPt = coords[coords.length - 1];
  const strokeColor = options.color || "var(--bento-accent-fg, var(--primary-color, #03a9f4))";
  const ariaAttr = options.ariaLabel
    ? `role="img" aria-label="${escapeHtml(options.ariaLabel)}"`
    : `aria-hidden="true"`;

  const axisHtml =
    options.showAxis && series.minText && series.maxText
      ? `
        <div class="bento-sparkline-axis">
          <span>${escapeHtml(series.minText)}</span>
          <span>${escapeHtml(series.maxText)}</span>
        </div>
      `
      : "";

  return `
    <div class="bento-sparkline-wrap">
      <svg class="bento-trend-svg" viewBox="0 0 ${viewWidth} ${viewHeight}" preserveAspectRatio="none" ${ariaAttr}>
        <path d="${areaPath}" fill="${strokeColor}" fill-opacity="0.14" />
        <polyline points="${linePoints}" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
        <circle cx="${lastPt.x}" cy="${lastPt.y}" r="2.5" fill="${strokeColor}" />
      </svg>
      ${axisHtml}
    </div>
  `;
}

/**
 * Renders 1-3 compact upcoming calendar agenda rows inside a Bento tile.
 *
 * @param {Array<{ summary: string, whenLabel: string, isOngoing?: boolean, isToday?: boolean }>} events - Formatted events.
 * @param {Object} [options={}] - Rendering options ({ maxRows, emptyLabel }).
 * @returns {string} HTML markup for the agenda list.
 */
export function renderCalendarAgendaRowsHtml(events, options = {}) {
  const maxRows = Math.max(1, Number(options.maxRows ?? 3));
  const safeEvents = Array.isArray(events) ? events.slice(0, maxRows) : [];
  if (safeEvents.length === 0) {
    return options.emptyLabel
      ? `<div class="bento-sub">${escapeHtml(options.emptyLabel)}</div>`
      : "";
  }
  return `
    <div class="bento-agenda-list">
      ${safeEvents
        .map((eventItem) => {
          const barClass = eventItem.isOngoing
            ? "is-now"
            : eventItem.isToday
              ? "is-today"
              : "";
          const whenClass = eventItem.isOngoing ? "is-now" : "";
          return `
            <div class="bento-agenda-row">
              <span class="bento-agenda-left">
                ${
                  eventItem.isOngoing
                    ? `<span class="bento-live-dot"></span>`
                    : `<span class="bento-agenda-bar ${barClass}"></span>`
                }
                <span class="bento-agenda-title">${escapeHtml(eventItem.summary)}</span>
              </span>
              <span class="bento-agenda-when ${whenClass}">${escapeHtml(eventItem.whenLabel)}</span>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

/**
 * Renders a compact EV battery bar with optional target charge limit tick and charging shimmer.
 *
 * @param {Object} params - Battery display parameters.
 * @returns {string} HTML markup.
 */
export function renderVehicleBatteryBarHtml({
  percent,
  targetPercent = null,
  isCharging = false,
  fillColor = "var(--success-color, #4caf50)",
  leftText = "",
  rightText = "",
}) {
  const numericPercent = Number(percent);
  const clampedPercent = Number.isFinite(numericPercent)
    ? Math.max(0, Math.min(100, Math.round(numericPercent)))
    : null;
  if (clampedPercent === null) {
    return "";
  }
  const numericTarget = Number(targetPercent);
  const hasTarget =
    Number.isFinite(numericTarget) && numericTarget > 0 && numericTarget < 100;
  const targetHtml = hasTarget
    ? `<span class="bento-battery-limit" style="left:${Math.round(numericTarget)}%;"></span>`
    : "";

  return `
    <div class="bento-battery-wrap">
      <div class="bento-battery-meta">
        <span class="bento-kpi compact">${clampedPercent}%</span>
        <span class="bento-sub">${escapeHtml(rightText || leftText)}</span>
      </div>
      <div class="bento-battery-track">
        <div
          class="bento-battery-fill ${isCharging ? "is-charging" : ""}"
          style="width:${clampedPercent}%;background:${fillColor};"
        ></div>
        ${targetHtml}
      </div>
    </div>
  `;
}

/**
 * Renders an inline action pill or circular icon button inside a Bento tile.
 *
 * @param {Object} params - Action button config.
 * @returns {string} HTML markup.
 */
export function renderBentoInlineActionHtml({
  icon,
  label = "",
  actionName = "",
  actionTarget = "",
  ariaLabel = "",
  variant = "pill",
  isPrimary = false,
}) {
  const variantClass = variant === "icon" ? "variant-icon" : "variant-pill";
  const primaryClass = isPrimary ? "primary" : "";
  const labelHtml = label ? `<span>${escapeHtml(label)}</span>` : "";
  return `
    <span
      class="bento-inline-action ${variantClass} ${primaryClass}"
      role="button"
      tabindex="0"
      data-bento-action="${escapeHtml(actionName)}"
      data-bento-target="${escapeHtml(actionTarget)}"
      aria-label="${escapeHtml(ariaLabel || label || actionName)}"
    >
      <ha-ripple></ha-ripple>
      ${icon ? `<ha-icon icon="${escapeHtml(icon)}"></ha-icon>` : ""}
      ${labelHtml}
    </span>
  `;
}
