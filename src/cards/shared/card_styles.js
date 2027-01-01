/**
 * Shared native Home Assistant CSS & markup primitives for first-party MJ custom cards.
 * Aligned 1:1 with Home Assistant frontend tokens (`ha-ripple`, `ha-control-slider`,
 * `hui-card-features`, `hui-tile-card`, `hui-heading-card`) across Light and Dark themes.
 */

export const HA_FONT_FAMILY =
  "var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif))";

function escapeAttrText(rawText) {
  return String(rawText ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function normalizeCssVarExpr(rawExpr, fallbackExpr) {
  const trimmed = String(rawExpr || "").trim();
  if (!trimmed) {
    return fallbackExpr;
  }
  if (trimmed.startsWith("--")) {
    return `var(${trimmed})`;
  }
  return trimmed;
}

/**
 * Shared Material 3 / Home Assistant motion & typography tokens for `:host`.
 */
export function getMotionTokensCss() {
  return `
    --mj-ease-standard: cubic-bezier(0.2, 0, 0, 1);
    --mj-ease-decelerate: cubic-bezier(0.05, 0.7, 0.1, 1);
    --mj-dur-fast: 120ms;
    --mj-dur-base: 180ms;
    --mj-dur-enter: 220ms;
    --mj-press-tile: 0.985;
    --mj-press-pill: 0.96;
    --mj-press-icon: 0.92;
    font-family: ${HA_FONT_FAMILY};
  `;
}

/**
 * Unified micro-animation keyframes shared across all cards and popups:
 * - `mjSpin`: smooth 720ms circular loading spinner
 * - `mjHeartPop`: subtle favorite toggle pop
 * - `mjAttentionRing`: calm breathing pulse ring for active attention badges
 * - `mjIndeterminateBar`: smooth horizontal loading shimmer bar
 * - `mjFadeIn`: crisp opacity-only fade for first-mount / filter refresh
 * - `mjFadeSlideIn`: crisp 4px fade-in for entering tiles/tabs/panels
 * - `mjSkeletonPulse`: smooth shimmer gradient for loading placeholders
 * - `mjChargingShimmer`: calm horizontal sweep on active EV charging bars
 * - `mjSoundBar`: gentle 3-bar active playback indicator
 * - `mjDotEnter`: subtle scale+fade entry for newly active status badges
 */
export function getSharedKeyframesCss() {
  return `
    @keyframes mjSpin {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
    @keyframes mjHeartPop {
      0% {
        transform: scale(0.76);
      }
      50% {
        transform: scale(1.26);
      }
      100% {
        transform: scale(1);
      }
    }
    @keyframes mjAttentionRing {
      0%, 100% {
        opacity: 0.15;
        transform: scale(1);
      }
      45% {
        opacity: 0.74;
        transform: scale(1.16);
      }
      75% {
        opacity: 0;
        transform: scale(1.24);
      }
    }
    @keyframes mjIndeterminateBar {
      0% {
        transform: translateX(-100%);
      }
      100% {
        transform: translateX(360%);
      }
    }
    @keyframes mjFadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    @keyframes mjFadeSlideIn {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes mjSkeletonPulse {
      0% {
        background-position: 180% 0;
      }
      100% {
        background-position: -80% 0;
      }
    }
    @keyframes mjChargingShimmer {
      0% {
        transform: translateX(-120%);
      }
      100% {
        transform: translateX(260%);
      }
    }
    @keyframes mjSoundBar {
      0%, 100% {
        transform: scaleY(0.32);
      }
      50% {
        transform: scaleY(1);
      }
    }
    @keyframes mjDotEnter {
      from {
        opacity: 0;
        transform: scale(0.72);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    @keyframes mjItemEnter {
      from {
        opacity: 0;
        transform: translateY(6px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes mjPopoverIn {
      from {
        opacity: 0;
        transform: translateY(-4px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    @keyframes mjPopoverOut {
      from {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      to {
        opacity: 0;
        transform: translateY(-4px) scale(0.96);
      }
    }
    @keyframes mjCommandPulse {
      0% {
        box-shadow: 0 0 0 0 rgba(var(--mj-pulse-rgb, var(--rgb-primary-color, 3, 169, 244)), 0.42);
      }
      70% {
        box-shadow: 0 0 0 7px rgba(var(--mj-pulse-rgb, var(--rgb-primary-color, 3, 169, 244)), 0);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(var(--mj-pulse-rgb, var(--rgb-primary-color, 3, 169, 244)), 0);
      }
    }
  `;
}

/**
 * Shared subtle first-mount card fade CSS (gesture-safe: opacity only, no fill-mode).
 */
export function getCardEnterCss(selector = ":host(.mj-card-enter)") {
  return `
    ${selector} {
      animation: mjFadeIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
    }
  `;
}

/**
 * Shared smooth grid-template-rows expand/collapse CSS (used for collapsible search bars & details).
 */
export function getExpandablePanelCss(
  selector = ".mj-expandable",
  innerSelector = ".mj-expandable-inner",
  { duration = "210ms", openMarginTop = "0px" } = {}
) {
  return `
    ${selector} {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      pointer-events: none;
      transition:
        grid-template-rows ${duration} var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)),
        opacity 160ms ease;
    }
    ${selector}.is-open {
      grid-template-rows: 1fr;
      opacity: 1;
      pointer-events: auto;
    }
    ${selector} > ${innerSelector} {
      display: flow-root;
      min-height: 0;
      overflow: hidden;
    }
    ${selector} > ${innerSelector} > * {
      margin-top: ${openMarginTop};
      transform: translateY(-6px);
      transition: transform ${duration} var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1));
    }
    ${selector}.is-open > ${innerSelector} > * {
      transform: translateY(0);
    }
  `;
}

/**
 * Shared image fade-in CSS so decoded artwork and radar images never pop harshly into view.
 */
export function getImageFadeCss(selector = "img.mj-fade-img") {
  return `
    ${selector} {
      opacity: 0;
      transition: opacity var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
    }
    ${selector}.is-loaded {
      opacity: 1;
    }
  `;
}

/**
 * Shared shimmer skeleton utility styles for async loading placeholders.
 */
export function getSkeletonCss() {
  return `
    .mj-skeleton {
      background: linear-gradient(
        90deg,
        rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.07) 25%,
        rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14) 50%,
        rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.07) 75%
      );
      background-size: 260% 100%;
      animation: mjSkeletonPulse 1.35s ease-in-out infinite;
    }
  `;
}

/**
 * Shared tiny 3-bar live audio playback indicator (subtle, native-toned, pauses cleanly when paused).
 */
export function getSoundIndicatorCss(selector = ".mj-sound-bars") {
  return `
    ${selector} {
      display: inline-flex;
      align-items: flex-end;
      justify-content: center;
      gap: 2px;
      width: 12px;
      height: 11px;
      flex-shrink: 0;
      color: var(--green-color, var(--success-color, #4caf50));
    }
    ${selector} > span {
      display: block;
      width: 2px;
      height: 100%;
      border-radius: 999px;
      background: currentColor;
      transform-origin: bottom center;
      transform: scaleY(0.35);
      animation: mjSoundBar 1.15s ease-in-out infinite;
    }
    ${selector} > span:nth-child(1) {
      animation-delay: 0ms;
      animation-duration: 1.05s;
    }
    ${selector} > span:nth-child(2) {
      animation-delay: 240ms;
      animation-duration: 0.92s;
    }
    ${selector} > span:nth-child(3) {
      animation-delay: 120ms;
      animation-duration: 1.2s;
    }
    ${selector}.is-paused > span {
      animation: none;
      transform: scaleY(0.34);
      opacity: 0.55;
      transition: transform 160ms ease, opacity 160ms ease;
    }
    @media (prefers-reduced-motion: reduce) {
      ${selector} > span {
        animation: none !important;
        transform: scaleY(0.68);
      }
      ${selector} > span:nth-child(2) {
        transform: scaleY(0.95);
      }
      ${selector} > span:nth-child(3) {
        transform: scaleY(0.5);
      }
    }
  `;
}

/**
 * Renders the markup for the subtle 3-bar live audio playback indicator.
 */
export function renderSoundIndicatorHtml({ isPaused = false, extraClass = "" } = {}) {
  const classes = ["mj-sound-bars", isPaused ? "is-paused" : "", extraClass]
    .filter(Boolean)
    .join(" ");
  return `<span class="${classes}" aria-hidden="true"><span></span><span></span><span></span></span>`;
}

/**
 * Standardized native Home Assistant `<ha-ripple>` hover & press surface CSS.
 * Matches Home Assistant's built-in Tile card interaction: flat state-layer tint with
 * zero vertical lift, zero artificial hover drop-shadow, and theme-native ripple feedback.
 */
export function getNativeRippleSurfaceCss(
  selector = "ha-card",
  {
    hoverOpacity = "0.05",
    pressedOpacity = "0.12",
    rippleColor = "var(--mj-ripple-color, var(--primary-text-color))",
    includePosition = true,
  } = {}
) {
  const rippleChildSelector = String(selector || "ha-card")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `${part} > ha-ripple`)
    .join(", ");

  return `
    ${selector} {
      ${includePosition ? "position: relative; overflow: hidden;" : ""}
      --ha-ripple-color: ${rippleColor};
      --ha-ripple-hover-color: ${rippleColor};
      --ha-ripple-pressed-color: ${rippleColor};
      --ha-ripple-hover-opacity: ${hoverOpacity};
      --ha-ripple-pressed-opacity: ${pressedOpacity};
    }
    ${rippleChildSelector} {
      pointer-events: none;
    }
  `;
}

/**
 * Standardized interactive tile/row surface (`.batt-card`, `.device-row`, `.auto-row`,
 * `.sensor-tile`, `.fallback-tile`, etc.) with native `<ha-ripple>`, uniform focus ring,
 * and subtle press feedback.
 */
export function getInteractiveTileCss(
  selector = ".mj-tile",
  {
    hoverOpacity = "0.05",
    pressedOpacity = "0.12",
    activeScale = "0.985",
  } = {}
) {
  return `
    ${getNativeRippleSurfaceCss(selector, { hoverOpacity, pressedOpacity })}
    ${selector}:active {
      transform: scale(${activeScale});
    }
    ${selector}:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }
  `;
}

/**
 * Standardized circular icon action button with native `<ha-ripple>` and subtle press scale.
 */
export function getIconButtonCss(
  selector = ".mj-icon-btn",
  {
    size = "38px",
    iconSize = "20px",
    variant = "subtle",
    hoverOpacity = "0.08",
    pressedOpacity = "0.16",
  } = {}
) {
  const bg =
    variant === "ghost"
      ? "transparent"
      : variant === "accent"
        ? "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)"
        : "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08)";
  const color =
    variant === "ghost"
      ? "var(--secondary-text-color)"
      : variant === "accent"
        ? "var(--primary-color, #03a9f4)"
        : "var(--primary-text-color)";
  const ripple = variant === "accent" ? "var(--primary-color, #03a9f4)" : "var(--primary-text-color)";
  return `
    ${selector} {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      width: ${size};
      height: ${size};
      border-radius: 50%;
      background: ${bg};
      color: ${color};
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      padding: 0;
      --mdc-icon-size: ${iconSize};
      --ha-ripple-color: ${ripple};
      --ha-ripple-hover-color: ${ripple};
      --ha-ripple-pressed-color: ${ripple};
      --ha-ripple-hover-opacity: ${hoverOpacity};
      --ha-ripple-pressed-opacity: ${pressedOpacity};
      -webkit-tap-highlight-color: transparent;
      transition: background-color var(--mj-dur-fast, 120ms) ease, color var(--mj-dur-fast, 120ms) ease, transform 90ms ease;
    }
    ${selector} > ha-ripple {
      pointer-events: none;
    }
    ${selector}:active {
      transform: scale(0.93);
    }
    ${selector}:focus {
      outline: none;
    }
    ${selector}:focus-visible {
      outline: none;
      box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
    }
  `;
}

/**
 * Standardized native `<ha-adaptive-dialog>` header action buttons (`.header-icon-btn`, `.header-text-btn`).
 */
export function getDialogHeaderActionCss() {
  return `
    .header-icon-btn {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      --mdc-icon-size: 22px;
      --ha-ripple-color: var(--primary-text-color);
      --ha-ripple-hover-color: var(--primary-text-color);
      --ha-ripple-pressed-color: var(--primary-text-color);
      --ha-ripple-hover-opacity: 0.08;
      --ha-ripple-pressed-opacity: 0.16;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 120ms ease, color 120ms ease, transform 90ms ease;
    }
    .header-icon-btn > ha-ripple,
    .header-text-btn > ha-ripple {
      pointer-events: none;
    }
    .header-icon-btn:active {
      transform: scale(0.93);
    }
    .header-icon-btn:focus,
    .header-text-btn:focus {
      outline: none;
    }
    .header-icon-btn:focus-visible,
    .header-text-btn:focus-visible {
      outline: none;
      box-shadow: inset 0 0 0 2px var(--primary-color, #03a9f4);
    }
    .header-text-btn {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      font-family: ${HA_FONT_FAMILY};
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      --mdc-icon-size: 17px;
      --ha-ripple-color: var(--primary-color, #03a9f4);
      --ha-ripple-hover-color: var(--primary-color, #03a9f4);
      --ha-ripple-pressed-color: var(--primary-color, #03a9f4);
      --ha-ripple-hover-opacity: 0.08;
      --ha-ripple-pressed-opacity: 0.16;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 120ms ease, transform 90ms ease;
    }
    .header-text-btn:active {
      transform: scale(0.96);
    }
  `;
}

/**
 * Standardized segmented tab strip with native `<ha-ripple>` hover feedback.
 */
export function getSegmentedTabsCss(
  trackSelector = ".mj-tabs",
  tabSelector = ".mj-tab",
  {
    accentVar = "var(--primary-color, #03a9f4)",
  } = {}
) {
  const resolvedAccent = normalizeCssVarExpr(accentVar, "var(--primary-color, #03a9f4)");
  return `
    ${trackSelector} {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px;
      padding: 4px;
      border-radius: 14px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
    }
    ${trackSelector} .mj-tab-indicator {
      position: absolute;
      top: 4px;
      bottom: 4px;
      left: 0;
      border-radius: 10px;
      background: var(--ha-card-background, var(--card-background-color));
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
      pointer-events: none;
      z-index: 0;
      opacity: 0;
      transition:
        transform 220ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
        width 220ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
        opacity 120ms ease;
    }
    ${trackSelector} .mj-tab-indicator.is-ready {
      opacity: 1;
    }
    ${trackSelector} .mj-tab-indicator.no-anim {
      transition: none !important;
    }
    ${tabSelector} {
      position: relative;
      z-index: 1;
      overflow: hidden;
      appearance: none;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      height: 36px;
      border-radius: 10px;
      font-family: ${HA_FONT_FAMILY};
      font-size: var(--ha-font-size-s, 13px);
      font-weight: var(--ha-font-weight-medium, 500);
      line-height: 1.25;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 0 10px;
      box-sizing: border-box;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      --mdc-icon-size: 17px;
      --ha-ripple-color: var(--primary-text-color);
      --ha-ripple-hover-color: var(--primary-text-color);
      --ha-ripple-pressed-color: var(--primary-text-color);
      --ha-ripple-hover-opacity: 0.05;
      --ha-ripple-pressed-opacity: 0.1;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 120ms ease, color 120ms ease;
    }
    ${tabSelector}:focus {
      outline: none;
    }
    ${tabSelector}:focus-visible {
      outline: none;
      box-shadow: inset 0 0 0 2px ${resolvedAccent};
    }
    ${tabSelector} ha-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: color 140ms ease, transform 140ms var(--mj-ease-decelerate, ease-out);
    }
    ${tabSelector} > span:not(.tab-count):not(.tab-dot) {
      display: inline-block;
      line-height: normal;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    ${tabSelector} > ha-ripple {
      pointer-events: none;
    }
    ${tabSelector}:active:not(.active) {
      transform: scale(0.97);
    }
    ${tabSelector}.active {
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      font-weight: 600;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
      transition: none;
    }
    ${trackSelector}.has-indicator ${tabSelector}.active {
      background: transparent;
      box-shadow: none;
    }
    ${tabSelector}.active > ha-ripple {
      display: none;
    }
    ${tabSelector}.active ha-icon {
      color: ${resolvedAccent};
    }
  `;
}

/**
 * Canonical filter-chip button markup guaranteeing `<ha-ripple>`, optically centered label,
 * and uniform numeric count badge across all cards.
 */
export function renderFilterChipHtml({
  label = "",
  count = null,
  icon = "",
  isActive = false,
  extraClass = "",
  id = "",
  attrs = "",
  countClass = "",
} = {}) {
  const classes = ["filter-chip", isActive ? "active" : "", extraClass].filter(Boolean).join(" ");
  const iconHtml = icon ? `<ha-icon icon="${escapeAttrText(icon)}"></ha-icon>` : "";
  const countHtml =
    count !== null && count !== undefined && String(count) !== ""
      ? `<span class="chip-count ${countClass}">${escapeAttrText(count)}</span>`
      : "";
  return `
    <button
      type="button"
      class="${classes}"
      ${id ? `id="${escapeAttrText(id)}"` : ""}
      ${attrs}
    >
      <ha-ripple></ha-ripple>
      ${iconHtml}
      <span class="filter-chip-label">${escapeAttrText(label)}</span>
      ${countHtml}
    </button>
  `;
}

/**
 * Native Home Assistant `ha-control-slider` matched stylesheet for `.mj-slider-track`.
 * - Standard tile feature height: `var(--feature-height, 42px)` (overridable via `--mj-slider-height`)
 * - Border radius: `var(--control-slider-border-radius, var(--feature-border-radius, var(--ha-border-radius-lg, 12px)))`
 * - Handle: `4px` wide, `50%` height flat white pill inside `.mj-slider-fill` with `thickness / 8` right margin
 */
export function getNativeSliderCss({
  defaultHeight = "var(--feature-height, 42px)",
  compactHeight = "36px",
  accentVar = "var(--green-color, var(--success-color, #4caf50))",
  accentRgbVar = "var(--rgb-green-color, 76, 175, 80)",
  borderRadius = "var(--control-slider-border-radius, var(--feature-border-radius, var(--ha-border-radius-lg, 12px)))",
} = {}) {
  const resolvedAccent = normalizeCssVarExpr(
    accentVar,
    "var(--green-color, var(--success-color, #4caf50))"
  );
  const resolvedAccentRgb = normalizeCssVarExpr(
    accentRgbVar,
    "var(--rgb-green-color, 76, 175, 80)"
  );
  return `
    .mj-slider-track {
      --mj-slider-height: ${defaultHeight};
      --mj-slider-radius: ${borderRadius};
      --mj-slider-accent: ${resolvedAccent};
      --mj-slider-rail-bg: rgba(${resolvedAccentRgb}, 0.2);
      --mj-handle-size: 4px;
      --mj-handle-margin: calc(var(--mj-slider-height) / 8);
      position: relative;
      flex: 1;
      min-width: 0;
      height: var(--mj-slider-height);
      display: flex;
      align-items: center;
      cursor: pointer;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }
    .mj-slider-track.is-compact {
      --mj-slider-height: ${compactHeight};
      --mj-slider-radius: var(--control-slider-border-radius, var(--feature-border-radius, 10px));
    }
    .mj-slider-track.disabled {
      opacity: 0.4;
      pointer-events: none;
    }
    .mj-slider-track:focus-visible .mj-slider-rail {
      box-shadow: 0 0 0 2px var(--primary-color, #03a9f4);
    }
    .mj-slider-rail {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: var(--mj-slider-radius);
      background: var(--mj-slider-rail-bg);
      overflow: hidden;
      pointer-events: none;
    }
    .mj-slider-fill {
      position: absolute;
      inset: 0 auto 0 0;
      width: calc(20px + (100% - 20px) * var(--slider-ratio, 0));
      min-width: 20px;
      max-width: 100%;
      height: 100%;
      border-radius: var(--mj-slider-radius);
      background: var(--mj-slider-accent);
      pointer-events: none;
    }
    .mj-slider-thumb {
      position: absolute;
      top: 50%;
      right: var(--mj-handle-margin);
      width: var(--mj-handle-size);
      height: 50%;
      max-height: 22px;
      min-height: 14px;
      border-radius: 999px;
      background: var(--control-slider-handle-color, #ffffff);
      transform: translateY(-50%);
      pointer-events: none;
    }
    .mj-slider-track.dragging .mj-slider-thumb {
      height: 60%;
      transform: translateY(-50%) scaleX(1.15);
    }
  `;
}

/**
 * Shared thin media progress / seek scrubber stylesheet (`.mj-slider-track.mj-seek-slider`),
 * used consistently across Music card, Media player popup, and TV popup.
 */
export function getSeekSliderCss({
  accentVar = "var(--green-color, var(--success-color, #4caf50))",
} = {}) {
  const resolvedAccent = normalizeCssVarExpr(
    accentVar,
    "var(--green-color, var(--success-color, #4caf50))"
  );
  return `
    .mj-slider-track.mj-seek-slider {
      --mj-slider-height: 24px;
      --mj-slider-radius: 999px;
      --mj-slider-accent: ${resolvedAccent};
    }
    .mj-slider-track.mj-seek-slider .mj-slider-rail {
      height: 4px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.22);
      overflow: visible;
    }
    .mj-slider-track.mj-seek-slider .mj-slider-fill {
      width: var(--slider-pct, 0%);
      min-width: 0;
      border-radius: 999px;
    }
    .mj-slider-track.mj-seek-slider .mj-slider-thumb {
      right: auto;
      left: clamp(7px, var(--slider-pct, 0%), calc(100% - 7px));
      width: 14px;
      height: 14px;
      max-height: none;
      min-height: 0;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      background: ${resolvedAccent};
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
      transition: transform 100ms ease;
    }
    .mj-slider-track.mj-seek-slider.dragging .mj-slider-thumb {
      height: 14px;
      transform: translate(-50%, -50%) scale(1.22);
    }
  `;
}

/**
 * Canonical native-matched `.mj-slider-track` markup helper guaranteeing `.mj-slider-thumb`
 * always mounts inside `.mj-slider-fill`.
 */
export function renderNativeSliderHtml({
  id = "",
  value = 0,
  min = 0,
  max = 100,
  ariaLabel = "Slider",
  isCompact = false,
  isDisabled = false,
  extraClass = "",
  dataAttrs = "",
} = {}) {
  const clamped = Math.max(min, Math.min(max, Number(value) || 0));
  const ratio = max > min ? (clamped - min) / (max - min) : 0;
  const pct = Math.round(ratio * 100);
  const classes = [
    "mj-slider-track",
    isCompact ? "is-compact" : "",
    isDisabled ? "disabled" : "",
    extraClass,
  ]
    .filter(Boolean)
    .join(" ");
  const escapedLabel = String(ariaLabel ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const isSeekSlider = String(extraClass || "")
    .split(/\s+/)
    .includes("mj-seek-slider");
  return `
    <div
      class="${classes}"
      ${id ? `id="${id}"` : ""}
      role="slider"
      tabindex="${isDisabled ? "-1" : "0"}"
      aria-valuemin="${min}"
      aria-valuemax="${max}"
      aria-valuenow="${clamped}"
      aria-label="${escapedLabel}"
      data-value="${clamped}"
      ${dataAttrs}
      style="--slider-pct:${pct}%;--slider-ratio:${ratio.toFixed(4)};"
    >
      ${
        isSeekSlider
          ? `<div class="mj-slider-rail"><div class="mj-slider-fill"></div></div><div class="mj-slider-thumb"></div>`
          : `<div class="mj-slider-rail">
        <div class="mj-slider-fill">
          <div class="mj-slider-thumb"></div>
        </div>
      </div>`
      }
    </div>
  `;
}

/**
 * Standardized dropdown trigger pill stylesheet matching Home Assistant typography,
 * native `<ha-ripple>` hover feedback, optical text alignment, and chevron rotation.
 */
export function getDropdownTriggerCss(
  selector = ".mj-dropdown-trigger",
  {
    height = "36px",
    fontSize = "var(--ha-font-size-m, 14px)",
    fontWeight = "var(--ha-font-weight-normal, 400)",
    accentVar = "var(--primary-color, #03a9f4)",
    accentRgbVar = "var(--rgb-primary-color, 3, 169, 244)",
  } = {}
) {
  const resolvedAccent = normalizeCssVarExpr(accentVar, "var(--primary-color, #03a9f4)");
  const resolvedAccentRgb = normalizeCssVarExpr(
    accentRgbVar,
    "var(--rgb-primary-color, 3, 169, 244)"
  );
  return `
    ${selector} {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: var(--ha-card-border-width, 1px) solid
        var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      height: ${height};
      padding: 0 10px 0 12px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      max-width: 100%;
      cursor: pointer;
      font-family: ${HA_FONT_FAMILY};
      font-size: ${fontSize};
      font-weight: ${fontWeight};
      line-height: 1.35;
      box-sizing: border-box;
      --mdc-icon-size: 17px;
      --ha-ripple-color: var(--primary-text-color);
      --ha-ripple-hover-opacity: 0.06;
      --ha-ripple-pressed-opacity: 0.12;
      transition: background-color 140ms ease, border-color 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    ${selector}:focus-visible {
      outline: 2px solid ${resolvedAccent};
      outline-offset: 2px;
    }
    ${selector}.is-open {
      border-color: rgba(${resolvedAccentRgb}, 0.5);
      background: rgba(${resolvedAccentRgb}, 0.1);
    }
    ${selector} > ha-ripple {
      pointer-events: none;
    }
    ${selector} .mj-dropdown-label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      line-height: 1.35;
      padding: 1px 0;
    }
    ${selector} .mj-dropdown-chevron {
      --mdc-icon-size: 16px;
      color: var(--secondary-text-color);
      flex-shrink: 0;
      transition: transform 150ms ease;
    }
    ${selector}.is-open .mj-dropdown-chevron {
      transform: rotate(180deg);
    }
    ${selector} .mj-pill-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 19px;
      min-width: 19px;
      padding: 0 6px;
      box-sizing: border-box;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      background: rgba(${resolvedAccentRgb}, 0.15);
      color: ${resolvedAccent};
      flex-shrink: 0;
    }
  `;
}

/**
 * Standardized optically-centered pill / filter-chip stylesheet (`filter-chip` + `chip-count`)
 * ensuring label text and numeric count badges sit on the exact same vertical centerline.
 */
export function getFilterChipCss({
  accentVar = "var(--primary-color, #03a9f4)",
  accentRgbVar = "var(--rgb-primary-color, 3, 169, 244)",
} = {}) {
  const resolvedAccent = normalizeCssVarExpr(accentVar, "var(--primary-color, #03a9f4)");
  const resolvedAccentRgb = normalizeCssVarExpr(
    accentRgbVar,
    "var(--rgb-primary-color, 3, 169, 244)"
  );
  return `
    .filter-chip {
      position: relative;
      overflow: hidden;
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      flex-shrink: 0;
      height: 34px;
      padding: 0 12px;
      box-sizing: border-box;
      border-radius: 999px;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      color: var(--primary-text-color);
      font-family: ${HA_FONT_FAMILY};
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      cursor: pointer;
      white-space: nowrap;
      --ha-ripple-color: var(--primary-text-color);
      --ha-ripple-hover-opacity: 0.06;
      --ha-ripple-pressed-opacity: 0.12;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    .filter-chip > ha-ripple {
      pointer-events: none;
    }
    .filter-chip:focus-visible {
      outline: 2px solid ${resolvedAccent};
      outline-offset: 1px;
    }
    .filter-chip.active {
      border-color: rgba(${resolvedAccentRgb}, 0.52);
      background: rgba(${resolvedAccentRgb}, 0.16);
      color: ${resolvedAccent};
      font-weight: 600;
      --ha-ripple-color: ${resolvedAccent};
    }
    .filter-chip ha-icon {
      --mdc-icon-size: 16px;
      flex-shrink: 0;
    }
    .filter-chip-label {
      display: inline-flex;
      align-items: center;
      line-height: normal;
    }
    .chip-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 18px;
      min-width: 18px;
      padding: 0 5px;
      box-sizing: border-box;
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .filter-chip.active .chip-count {
      background: rgba(${resolvedAccentRgb}, 0.22);
      color: inherit;
    }
  `;
}

/**
 * Shared dynamic edge-overflow fade CSS for horizontal chip/filter strips.
 */
export function getStripOverflowFadeCss(selector = ".filter-strip") {
  return `
    ${selector}.has-more-right:not(.has-more-left) {
      -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent 100%);
      mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent 100%);
    }
    ${selector}.has-more-left:not(.has-more-right) {
      -webkit-mask-image: linear-gradient(to right, transparent 0, #000 28px, #000 100%);
      mask-image: linear-gradient(to right, transparent 0, #000 28px, #000 100%);
    }
    ${selector}.has-more-left.has-more-right {
      -webkit-mask-image: linear-gradient(to right, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%);
      mask-image: linear-gradient(to right, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%);
    }
  `;
}

/**
 * Shared responsive 2-column dialog layout stylesheet used by both `media_player_popup.js`
 * and `tv_remote_popup.js` so Audio and TV popups share identical dialog dimensions,
 * header actions, locked desktop side-panel height (preventing outer dialog jumps when
 * switching tabs), and clean internal scrolling.
 */
export function getMediaDialogLayoutCss({
  prefix = "mp",
  hasSidePanel = true,
  accentVar = "var(--green-color, var(--success-color, #4caf50))",
} = {}) {
  const desktopMaxWidth = hasSidePanel ? "780px" : "460px";
  const resolvedAccent = normalizeCssVarExpr(
    accentVar,
    "var(--green-color, var(--success-color, #4caf50))"
  );
  return `
    ha-adaptive-dialog,
    ha-dialog {
      pointer-events: auto;
      --ha-dialog-max-width: ${desktopMaxWidth};
      --ha-bottom-sheet-height: 92dvh;
      --ha-bottom-sheet-max-height: 92dvh;
      --dialog-content-padding: 8px 18px max(24px, calc(18px + env(safe-area-inset-bottom, 0px)));
    }
    .dialog-header-actions {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding-right: 6px;
    }
    ${getDialogHeaderActionCss()}
    .header-icon-btn[hidden] {
      display: none;
    }
    .header-icon-btn.is-open {
      background: rgba(127, 127, 127, 0.14);
      color: var(--primary-text-color);
    }
    .header-icon-btn.is-favorited {
      color: #e91e63;
      --ha-ripple-color: #e91e63;
    }
    .header-icon-btn.fav-pop ha-icon {
      animation: mjHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
    }
    .${prefix}-popup-body {
      container-type: inline-size;
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
      width: 100%;
      box-sizing: border-box;
      padding-bottom: 0;
      color: var(--primary-text-color);
    }
    .${prefix}-layout {
      display: flex;
      flex-direction: column;
      flex: 0 0 auto;
      gap: 16px;
      width: 100%;
    }
    .${prefix}-layout.is-single {
      flex: 1 1 auto;
      max-width: 460px;
      margin: 0 auto;
    }
    .${prefix}-player-col {
      display: flex;
      flex-direction: column;
      flex: 0 0 auto;
      justify-content: space-between;
      gap: 16px;
      min-width: 0;
    }
    .${prefix}-layout.is-single .${prefix}-player-col {
      flex: 1 1 auto;
    }
    .${prefix}-stage {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 14px;
      flex: 1 1 auto;
      padding: 12px 8px 18px;
      overflow: visible;
      border-radius: 16px;
    }
    .${prefix}-mobile-tabs {
      display: none;
    }
    ${getSegmentedTabsCss(`.${prefix}-mobile-tabs`, `.${prefix}-mobile-tab`, { accentVar: resolvedAccent })}
    .${prefix}-mobile-tabs.has-three {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .${prefix}-mobile-tabs.has-two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .${prefix}-mobile-tab {
      font-size: 12.5px;
      padding: 0 8px;
      gap: 5px;
      --mdc-icon-size: 16px;
    }
    .${prefix}-player-slot {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }
    .${prefix}-volume-slot:empty {
      display: none;
    }
    .${prefix}-side-col {
      display: flex;
      flex-direction: column;
      flex: 0 0 auto;
      gap: 12px;
      padding: 12px;
      border-radius: 16px;
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
      min-width: 0;
      overflow: hidden;
      box-sizing: border-box;
    }
    .${prefix}-side-col[hidden] {
      display: none;
    }
    ${getSegmentedTabsCss(`.${prefix}-side-tabs`, `.${prefix}-side-tab`, { accentVar: resolvedAccent })}
    .${prefix}-side-tabs {
      flex-shrink: 0;
    }
    .${prefix}-side-scroll {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      padding-right: 2px;
    }
    @container (max-width: 599px) {
      .${prefix}-layout.has-side {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        height: calc(92dvh - 144px - env(safe-area-inset-bottom, 0px));
        max-height: calc(92dvh - 144px - env(safe-area-inset-bottom, 0px));
        gap: 12px;
        overflow: hidden;
      }
      .${prefix}-layout.has-side .${prefix}-mobile-tabs {
        display: grid;
        flex-shrink: 0;
        order: 0;
      }
      .${prefix}-layout.has-side .${prefix}-player-col {
        display: contents;
      }
      .${prefix}-layout.has-side .${prefix}-player-slot {
        order: 1;
        flex: 1 1 0;
        min-height: 0;
        overflow-y: auto;
        justify-content: center;
      }
      .${prefix}-layout.has-side .${prefix}-side-col {
        order: 1;
        flex: 1 1 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .${prefix}-layout.has-side .${prefix}-side-tabs {
        display: none;
      }
      .${prefix}-layout.has-side .${prefix}-volume-slot {
        order: 2;
        flex-shrink: 0;
        padding-top: 4px;
      }
      .${prefix}-layout.has-side[data-mobile-view="player"] .${prefix}-side-col {
        display: none;
      }
      .${prefix}-layout.has-side[data-mobile-view="side"] .${prefix}-player-slot {
        display: none;
      }
      .${prefix}-layout.has-side .${prefix}-panel,
      .${prefix}-layout.has-side .${prefix}-sources-stage {
        flex: 1 1 0;
        min-height: 0;
        overflow: hidden;
      }
      .${prefix}-layout.has-side .sources-list {
        flex: 1 1 0;
        min-height: 0;
        max-height: none;
      }
    }
    @container (min-width: 600px) {
      .${prefix}-mobile-tabs {
        display: none;
      }
      .${prefix}-layout.has-side {
        display: grid;
        flex: 1 1 auto;
        min-height: 0;
        grid-template-columns: minmax(0, 1fr) minmax(276px, 340px);
        gap: 20px;
        align-items: center;
      }
      .${prefix}-layout.has-side .${prefix}-player-col {
        justify-content: center;
        gap: 18px;
      }
      .${prefix}-layout.has-side .${prefix}-stage {
        flex: 0 1 auto;
        padding: 8px 4px 16px;
      }
      .${prefix}-layout.has-side .${prefix}-art {
        width: 192px;
        height: 192px;
      }
      .${prefix}-layout.has-side .${prefix}-side-col {
        height: min(470px, calc(84dvh - 140px));
        max-height: min(470px, calc(84dvh - 140px));
        overflow: hidden;
      }
    }
  `;
}

/**
 * Canonical 34x34 circular search-toggle button CSS matching `.filter-chip` height & border 1:1
 * across Sensors, Devices, Automations, Batteries, and Room Context toolbars.
 */
export function getSearchToggleCss(selector = ".search-toggle") {
  return `
    ${selector} {
      position: relative;
      overflow: hidden;
      appearance: none;
      width: 34px;
      height: 34px;
      padding: 0;
      margin: 0;
      box-sizing: border-box;
      border-radius: 50%;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      color: var(--secondary-text-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      cursor: pointer;
      --mdc-icon-size: 18px;
      --ha-ripple-color: var(--primary-text-color);
      --ha-ripple-hover-color: var(--primary-text-color);
      --ha-ripple-pressed-color: var(--primary-text-color);
      --ha-ripple-hover-opacity: 0.08;
      --ha-ripple-pressed-opacity: 0.16;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 90ms ease;
    }
    ${selector} > ha-ripple {
      pointer-events: none;
    }
    ${selector}:active {
      transform: scale(0.94);
    }
    ${selector}:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }
    ${selector}.active {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
      color: var(--primary-color, #03a9f4);
      --ha-ripple-color: var(--primary-color, #03a9f4);
      --ha-ripple-hover-color: var(--primary-color, #03a9f4);
      --ha-ripple-pressed-color: var(--primary-color, #03a9f4);
    }
    ${selector} ha-icon {
      --mdc-icon-size: 18px;
    }
  `;
}

/**
 * Zero-reflow inline toolbar-morph search bar CSS (0 px height shift).
 * Crossfades and glides the filter toolbar row into a full-width search bar inside
 * the exact same 36px toolbar slot so the results list below never shifts or reflows.
 */
export function getMorphToolbarCss({
  wrapperSelector = ".mj-morph-toolbar",
  filtersSelector = ".mj-morph-filters",
  searchSelector = ".mj-morph-search",
} = {}) {
  return `
    ${wrapperSelector} {
      position: relative;
      min-height: 36px;
      display: flex;
      align-items: center;
      width: 100%;
      box-sizing: border-box;
    }
    ${wrapperSelector} > ${filtersSelector} {
      width: 100%;
      min-width: 0;
      opacity: 1;
      transform: translate3d(0, 0, 0);
      visibility: visible;
      transition:
        opacity 160ms ease,
        transform 190ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)),
        visibility 0s linear 0s;
    }
    ${wrapperSelector}.is-search-open > ${filtersSelector} {
      opacity: 0;
      transform: translate3d(-10px, 0, 0);
      pointer-events: none;
      visibility: hidden;
      transition:
        opacity 130ms ease,
        transform 170ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)),
        visibility 0s linear 160ms;
    }
    ${wrapperSelector} > ${searchSelector} {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 6px 0 4px;
      box-sizing: border-box;
      border-radius: 999px;
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
      opacity: 0;
      transform: translate3d(12px, 0, 0);
      pointer-events: none;
      visibility: hidden;
      will-change: transform, opacity;
      transition:
        opacity 140ms ease,
        transform 190ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)),
        border-color 140ms ease,
        visibility 0s linear 190ms;
    }
    ${wrapperSelector}.is-search-open > ${searchSelector} {
      opacity: 1;
      transform: translate3d(0, 0, 0);
      pointer-events: auto;
      visibility: visible;
      transition:
        opacity 160ms ease 20ms,
        transform 190ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)),
        border-color 140ms ease,
        visibility 0s linear 0s;
    }
    ${wrapperSelector} > ${searchSelector}:focus-within {
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.55);
    }
    .mj-morph-back-btn,
    .mj-morph-clear-btn {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: var(--secondary-text-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      cursor: pointer;
      padding: 0;
      --ha-ripple-color: var(--primary-text-color);
      -webkit-tap-highlight-color: transparent;
      transition: color 120ms ease, background-color 120ms ease;
    }
    .mj-morph-back-btn {
      width: 28px;
      height: 28px;
      --mdc-icon-size: 18px;
    }
    .mj-morph-clear-btn {
      width: 26px;
      height: 26px;
      --mdc-icon-size: 16px;
    }
    .mj-morph-clear-btn[hidden] {
      display: none !important;
    }
    .mj-morph-back-btn:hover,
    .mj-morph-clear-btn:hover {
      color: var(--primary-text-color);
    }
    ${getNativeRippleSurfaceCss(".mj-morph-back-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
    ${getNativeRippleSurfaceCss(".mj-morph-clear-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
    .mj-morph-search-input {
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
      height: 100%;
      border: none;
      outline: none;
      background: transparent;
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 13.5px;
      line-height: 1.2;
      padding: 0 2px;
      box-sizing: border-box;
    }
    .mj-morph-search-input::placeholder {
      color: var(--secondary-text-color);
      opacity: 0.78;
    }
    .mj-morph-search-input::-webkit-search-cancel-button {
      -webkit-appearance: none;
      appearance: none;
    }
    .mj-morph-filter-pill {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: 1px solid rgba(var(--rgb-primary-color, 3, 169, 244), 0.34);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      height: 24px;
      max-width: 132px;
      padding: 0 6px 0 9px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex: 0 1 auto;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      cursor: pointer;
      --mdc-icon-size: 13px;
      --ha-ripple-color: var(--primary-color, #03a9f4);
      -webkit-tap-highlight-color: transparent;
    }
    .mj-morph-filter-pill[hidden] {
      display: none !important;
    }
    .mj-morph-filter-pill-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    ${getNativeRippleSurfaceCss(".mj-morph-filter-pill", { hoverOpacity: "0.1", pressedOpacity: "0.18", includePosition: false })}
  `;
}

/**
 * Renders the zero-reflow inline morphed search bar overlay inside a `.mj-morph-toolbar`.
 */
export function renderMorphSearchOverlayHtml({
  overlayId = "",
  inputId = "",
  backId = "",
  clearId = "",
  filterPillId = "",
  inputClass = "",
  placeholder = "",
  value = "",
  backLabel = "Close search",
  clearLabel = "Clear search",
  activeFilterLabel = "",
  clearFilterLabel = "Clear filter",
  isOpen = false,
} = {}) {
  const safeValue = escapeAttrText(value);
  const safeFilterLabel = escapeAttrText(activeFilterLabel);
  const tabIndex = isOpen ? "0" : "-1";
  const hasFilter = Boolean(String(activeFilterLabel || "").trim());
  const hasValue = Boolean(String(value || ""));
  return `
    <div
      class="mj-morph-search"
      ${overlayId ? `id="${escapeAttrText(overlayId)}"` : ""}
      aria-hidden="${isOpen ? "false" : "true"}"
    >
      <button
        type="button"
        class="mj-morph-back-btn"
        ${backId ? `id="${escapeAttrText(backId)}"` : ""}
        data-morph-search-back
        aria-label="${escapeAttrText(backLabel)}"
        title="${escapeAttrText(backLabel)}"
        tabindex="${tabIndex}"
      >
        <ha-ripple></ha-ripple>
        <ha-icon icon="mdi:arrow-left"></ha-icon>
      </button>
      <input
        type="search"
        class="mj-morph-search-input${inputClass ? ` ${escapeAttrText(inputClass)}` : ""}"
        ${inputId ? `id="${escapeAttrText(inputId)}"` : ""}
        placeholder="${escapeAttrText(placeholder)}"
        value="${safeValue}"
        aria-label="${escapeAttrText(placeholder)}"
        tabindex="${tabIndex}"
      />
      <button
        type="button"
        class="mj-morph-filter-pill"
        ${filterPillId ? `id="${escapeAttrText(filterPillId)}"` : ""}
        data-morph-clear-filter
        aria-label="${escapeAttrText(clearFilterLabel)}"
        title="${escapeAttrText(clearFilterLabel)}"
        tabindex="${tabIndex}"
        ${hasFilter ? "" : "hidden"}
      >
        <ha-ripple></ha-ripple>
        <span class="mj-morph-filter-pill-label" data-morph-filter-label>${safeFilterLabel}</span>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
      <button
        type="button"
        class="mj-morph-clear-btn"
        ${clearId ? `id="${escapeAttrText(clearId)}"` : ""}
        data-morph-search-clear
        aria-label="${escapeAttrText(clearLabel)}"
        title="${escapeAttrText(clearLabel)}"
        tabindex="${tabIndex}"
        ${hasValue ? "" : "hidden"}
      >
        <ha-ripple></ha-ripple>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    </div>
  `;
}

/**
 * Shared desktop-only subtle chevron nudge on pointer hover (`translateX(2px)`).
 */
export function getChevronHoverCss(hostSelector, chevronSelector = ".chevron") {
  return `
    ${hostSelector} ${chevronSelector} {
      transition: transform 150ms var(--mj-ease-decelerate, ease-out), opacity 150ms ease;
    }
    @media (hover: hover) and (pointer: fine) {
      ${hostSelector}:hover ${chevronSelector} {
        transform: translateX(2px);
        opacity: 0.9;
      }
    }
  `;
}

/**
 * Shared reduced-motion safety block so custom cards respect OS accessibility preferences.
 */
export function getReducedMotionCss() {
  return `
    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;
}
