/**
 * Shared native Home Assistant CSS primitives for first-party MJ custom cards.
 * Aligned 1:1 with Home Assistant frontend tokens (`ha-control-slider`, `hui-card-features`,
 * `hui-tile-card`, `hui-heading-card`) across Light and Dark themes.
 */

/**
 * Native Home Assistant `ha-control-slider` matched stylesheet for `.mj-slider-track`.
 * - Standard tile feature height: `var(--feature-height, 42px)` (overridable via `--mj-slider-height`)
 * - Border radius: `var(--control-slider-border-radius, var(--ha-border-radius-md, 10px))`
 * - Handle: `4px` wide, `50%` height white pill inside fill with `thickness / 8` right margin
 */
export function getNativeSliderCss({
  defaultHeight = "var(--feature-height, 42px)",
  compactHeight = "36px",
  accentVar = "var(--green-color, var(--success-color, #4caf50))",
  accentRgbVar = "var(--rgb-green-color, 76, 175, 80)",
  borderRadius = "var(--control-slider-border-radius, var(--ha-border-radius-md, 10px))",
} = {}) {
  return `
    .mj-slider-track {
      --mj-slider-height: ${defaultHeight};
      --mj-slider-radius: ${borderRadius};
      --mj-slider-accent: ${accentVar};
      --mj-slider-rail-bg: rgba(${accentRgbVar}, 0.2);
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
      --mj-slider-radius: 10px;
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
    }
    .mj-slider-fill {
      position: absolute;
      inset: 0 auto 0 0;
      width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
      min-width: 18px;
      max-width: 100%;
      height: 100%;
      border-radius: 0 var(--mj-slider-radius) var(--mj-slider-radius) 0;
      background: var(--mj-slider-accent);
      transition: width 70ms linear;
    }
    .mj-slider-track.dragging .mj-slider-fill {
      transition: none;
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
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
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
 * Shared native Home Assistant directory toolbar, filter chips, search bar, and section headings CSS
 * used by Batteries, Devices, Automations, and Sensors directory cards.
 */
export function getDirectoryToolbarCss() {
  return `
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
      flex: 1;
      min-width: 0;
      overflow-x: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
      padding: 2px 0;
    }
    .filter-strip::-webkit-scrollbar {
      display: none;
    }
    ${getStripOverflowFadeCss(".filter-strip")}
    .filter-chip {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      height: 34px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      cursor: pointer;
      white-space: nowrap;
      transition: background 140ms ease, border-color 140ms ease, color 140ms ease, transform 90ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    .filter-chip:active {
      transform: scale(0.97);
    }
    .filter-chip:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 1px;
    }
    .filter-chip.active {
      border-color: var(--primary-color, #03a9f4);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      color: var(--primary-color, #03a9f4);
    }
    .filter-chip ha-icon {
      --mdc-icon-size: 16px;
    }
    .chip-count {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
      color: var(--secondary-text-color);
      font-variant-numeric: tabular-nums;
    }
    .filter-chip.active .chip-count {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.22);
      color: inherit;
    }
    .search-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 38px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      box-sizing: border-box;
      transition: border-color 140ms ease;
    }
    .search-bar:focus-within {
      border-color: var(--primary-color, #03a9f4);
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
      outline: none;
      background: transparent;
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 14px;
    }
    .search-input::placeholder {
      color: var(--secondary-text-color);
    }
    .floor-heading {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 2px 2px;
      color: var(--primary-text-color);
      font-size: var(--ha-heading-card-title-font-size, 16px);
      font-weight: var(--ha-heading-card-title-font-weight, 500);
      line-height: 24px;
      --mdc-icon-size: 20px;
    }
    .floor-heading ha-icon {
      color: var(--secondary-text-color);
    }
    .area-heading,
    .group-heading {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 2px 0;
      color: var(--secondary-text-color);
      font-size: var(--ha-heading-card-subtitle-font-size, 14px);
      font-weight: 500;
      line-height: 20px;
      --mdc-icon-size: 18px;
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
