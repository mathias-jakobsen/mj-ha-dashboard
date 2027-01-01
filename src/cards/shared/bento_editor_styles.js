/**
 * Shared Native Plus Edit Mode CSS rules for Bento tiles, Home header chips,
 * and the zero-reflow Floating Edit Mode Bottom Dock portal.
 */

import {
  HA_FONT_FAMILY,
  getDropdownTriggerCss,
  getFilterChipCss,
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./card_styles.js";

export function getChipEditTriggerCss() {
  return `
    .mj-chip-edit-trigger {
      position: relative;
      overflow: hidden;
      appearance: none;
      width: 34px;
      height: 34px;
      padding: 0;
      box-sizing: border-box;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--secondary-text-color);
      opacity: 0.62;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      --mdc-icon-size: 17px;
      --ha-ripple-color: var(--primary-text-color);
      transition: opacity 150ms ease, background-color 150ms ease, border-color 150ms ease, color 150ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    ${getNativeRippleSurfaceCss(".mj-chip-edit-trigger", { hoverOpacity: "0.07", pressedOpacity: "0.14", includePosition: false })}
    .mj-chip-edit-trigger:hover,
    .mj-chip-edit-trigger:focus-visible {
      opacity: 1;
      color: var(--primary-text-color);
      border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
    }
    .mj-chip-edit-trigger.is-active {
      opacity: 1;
      color: var(--primary-color, #03a9f4);
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      --ha-ripple-color: var(--primary-color, #03a9f4);
    }
  `;
}

export function getBentoEditorCss({ tileSelector = ".launcher-tile", chipSelector = ".home-chip" } = {}) {
  return `
    /* Structured, balanced Edit Mode toolbar: 2 clean edge-to-edge rows on narrow sidebar/mobile,
       expanding smoothly into 1 clean horizontal row only when container has ample room (>= 720px) */
    .mj-edit-toolbar {
      position: relative;
      z-index: 0;
      isolation: isolate;
      display: flex;
      flex-direction: column;
      gap: 0;
      padding: 0;
      margin-bottom: 12px;
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      border: var(--ha-card-border-width, 1px) solid
        var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      box-shadow: var(--ha-card-box-shadow, none);
      overflow: hidden;
    }
    .mj-edit-toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px 10px;
      padding: 9px 11px;
      box-sizing: border-box;
      min-width: 0;
    }
    .mj-edit-toolbar-row.is-view-row {
      flex-wrap: wrap;
    }
    .mj-edit-toolbar-row.is-actions-row {
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025);
      flex-wrap: nowrap;
    }
    .mj-edit-view-toggles {
      display: inline-flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      flex: 1 1 auto;
      flex-wrap: wrap;
      min-width: 0;
    }
    .mj-edit-action-buttons {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      flex-wrap: nowrap;
    }
    @container (min-width: 720px) {
      .mj-edit-toolbar {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        padding: 7px 10px;
        gap: 10px;
      }
      .mj-edit-toolbar-row {
        padding: 0;
        gap: 8px;
      }
      .mj-edit-view-toggles {
        flex: 0 1 auto;
      }
      .mj-edit-toolbar-row.is-actions-row {
        border-top: none;
        background: transparent;
      }
    }
    ${getSegmentedTabsCss(".mj-edit-style-track", ".mj-edit-style-btn")}
    .mj-edit-style-track {
      display: inline-grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      width: auto;
      min-width: 144px;
      padding: 3px;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .mj-edit-style-track .mj-tab-indicator {
      top: 3px;
      bottom: 3px;
      border-radius: 999px;
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
    }
    .mj-edit-style-btn {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 12px !important;
      border-radius: 999px !important;
      font-size: 12px !important;
    }
    ${getFilterChipCss()}
    ${getDropdownTriggerCss(".mj-edit-packing-trigger", {
      height: "32px",
      fontSize: "12.5px",
      fontWeight: "500",
    })}
    .mj-edit-packing-trigger {
      padding: 0 8px 0 9px;
      gap: 5px;
      --mdc-icon-size: 16px;
    }
    .mj-edit-packing-trigger.is-active {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.36);
      color: var(--primary-color, #03a9f4);
      --ha-ripple-color: var(--primary-color, #03a9f4);
    }
    .mj-edit-packing-trigger .mj-edit-packing-chevron {
      --mdc-icon-size: 16px;
      opacity: 0.72;
      flex-shrink: 0;
    }
    .filter-chip.mj-edit-pill {
      height: 32px;
      padding: 0 12px;
      font-size: 12.5px;
      gap: 5px;
    }
    .filter-chip.mj-edit-pill:has(> ha-icon:first-child) {
      padding: 0 12px 0 9px;
    }
    .mj-edit-packing-trigger ha-icon,
    .filter-chip.mj-edit-pill ha-icon,
    .mj-edit-icon-btn ha-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--mdc-icon-size, 16px);
      height: var(--mdc-icon-size, 16px);
      flex-shrink: 0;
    }
    .filter-chip.mj-edit-pill ha-icon {
      --mdc-icon-size: 16px;
    }
    .filter-chip.mj-edit-pill.is-done {
      background: var(--primary-color, #03a9f4);
      border-color: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-weight: 600;
      --ha-ripple-color: #ffffff;
    }
    .filter-chip.mj-edit-pill.is-add {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.34);
      color: var(--primary-color, #03a9f4);
      font-weight: 600;
      --ha-ripple-color: var(--primary-color, #03a9f4);
    }
    .filter-chip.mj-edit-pill.is-add:disabled {
      opacity: 0.42;
      pointer-events: none;
    }
    .mj-edit-pill-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 4.5px;
      box-sizing: border-box;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-variant-numeric: tabular-nums;
    }
    ${getIconButtonCss(".mj-edit-icon-btn", { size: "32px", iconSize: "17px" })}
    .mj-edit-icon-btn {
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
    }
    .mj-edit-icon-btn.is-toggled-on {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      --ha-ripple-color: var(--primary-color, #03a9f4);
    }
    .mj-edit-icon-btn:disabled {
      opacity: 0.34;
      pointer-events: none;
    }

    /* Empty recovery banner while all items are hidden in Edit Mode */
    .mj-edit-empty-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 18px 14px;
      border-radius: 14px;
      border: 1.5px dashed var(--divider-color, rgba(127, 127, 127, 0.34));
      color: var(--secondary-text-color);
      font-size: 13px;
      text-align: center;
    }

    /* Edit Mode container: sequential row flow prevents distant tiles from teleporting across barriers,
       isolated stacking context keeps controls below HA's sticky header, and extra row-gap frames top-edge pills */
    .is-editing-grid {
      position: relative;
      z-index: 0;
      isolation: isolate;
      grid-auto-flow: row !important;
      row-gap: 15px !important;
      padding: 12px 4px 12px 8px;
      box-sizing: border-box;
    }
    @keyframes mjEditOverlayIn {
      from {
        opacity: 0;
        transform: scale(0.84);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    .is-edit-entering .mj-edit-hide-btn,
    .is-edit-entering .mj-edit-tile-cluster,
    .is-edit-entering .mj-edit-resize-handle,
    .is-edit-entering .mj-edit-demo-pill,
    .is-edit-entering .mj-chip-drag-grip,
    .is-edit-entering .mj-chip-remove-btn,
    .is-edit-entering .mj-chip-edit-custom-btn {
      animation: mjEditOverlayIn 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Calm Native Plus Edit Mode tile state (never use transform:!important so FLIP & ghost animate cleanly) */
    ${tileSelector}.is-editing {
      overflow: visible !important;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      border: 1.5px dashed color-mix(in srgb, var(--primary-color, #03a9f4) 40%, var(--divider-color, rgba(127, 127, 127, 0.28))) !important;
    }
    ${tileSelector}.is-editing:active {
      transform: none;
    }
    ${tileSelector}.is-editing > ha-ripple {
      display: none !important;
    }
    ${tileSelector}.is-editing .bento-inline-action,
    ${tileSelector}.is-editing .bento-actions-row,
    ${tileSelector}.is-editing .bento-media-transport-group {
      visibility: hidden !important;
      pointer-events: none !important;
    }
    ${tileSelector}.is-editing .mj-slider-track {
      pointer-events: none !important;
    }
    ${tileSelector}.is-editing.is-standby-preview {
      border-style: dashed !important;
    }
    ${tileSelector}.is-editing.is-standby-preview > :not(.mj-edit-hide-btn):not(.mj-edit-tile-cluster):not(.mj-edit-resize-handle):not(.mj-edit-demo-pill) {
      opacity: 0.78;
    }
    ${tileSelector}.is-dragging-source {
      opacity: 0.22 !important;
      border: 1.5px dashed var(--primary-color, #03a9f4) !important;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08) !important;
    }
    ${tileSelector}.is-resizing-source {
      border: 1.5px solid var(--primary-color, #03a9f4) !important;
      z-index: 3;
    }

    /* Top-left circular remove ("-") badge on tiles (Light & Dark theme safe) */
    .mj-edit-hide-btn {
      position: absolute;
      top: -10px;
      left: -8px;
      z-index: 3;
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      border: 1.5px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.3)));
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      color: var(--secondary-text-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.14);
      --mdc-icon-size: 14px;
      -webkit-tap-highlight-color: transparent;
      transition: transform 100ms ease, background-color 120ms ease, border-color 120ms ease, color 120ms ease;
    }
    .mj-edit-hide-btn:hover {
      background: var(--error-color, #f44336);
      border-color: var(--error-color, #f44336);
      color: #ffffff;
    }
    .mj-edit-hide-btn:active {
      transform: scale(0.9);
    }

    /* Top-edge frosted drag + size micro-cluster: sits cleanly on the top border so 100% of tile width stays readable */
    .mj-edit-tile-cluster {
      position: absolute;
      top: -11px;
      right: 8px;
      z-index: 3;
      display: inline-flex;
      align-items: center;
      height: 22px;
      border-radius: 999px;
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.09);
      overflow: hidden;
    }
    .mj-edit-drag-handle {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--secondary-text-color);
      width: 22px;
      height: 22px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      touch-action: none;
      --mdc-icon-size: 14px;
      flex-shrink: 0;
    }
    .mj-edit-drag-handle:active {
      cursor: grabbing;
      color: var(--primary-color, #03a9f4);
    }
    @media (pointer: coarse) {
      .mj-edit-drag-handle {
        width: 28px;
      }
      .mj-chip-drag-grip {
        width: 24px;
      }
    }
    .mj-edit-size-pill {
      position: relative;
      overflow: hidden;
      appearance: none;
      border: none;
      border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2));
      background: transparent;
      color: var(--primary-text-color);
      height: 22px;
      padding: 0 5px 0 6px;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1;
      letter-spacing: 0.01em;
      cursor: pointer;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      --mdc-icon-size: 13px;
      -webkit-tap-highlight-color: transparent;
    }
    .mj-edit-size-pill.is-custom-size {
      color: var(--primary-color, #03a9f4);
    }
    ${getNativeRippleSurfaceCss(".mj-edit-size-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}

    /* iOS 18 Control Center-inspired curved bottom-right corner resize grip */
    .mj-edit-resize-handle {
      position: absolute;
      right: -3px;
      bottom: -3px;
      z-index: 3;
      width: 30px;
      height: 30px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--primary-color, #03a9f4);
      display: inline-flex;
      align-items: flex-end;
      justify-content: flex-end;
      cursor: nwse-resize;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;
      opacity: 0.78;
      transition: opacity 140ms ease, transform 140ms ease;
    }
    .mj-edit-resize-handle:hover,
    .mj-edit-resize-handle:active {
      opacity: 1;
      transform: scale(1.1);
    }
    .mj-edit-resize-handle svg {
      width: 17px;
      height: 17px;
      display: block;
    }

    /* Subtle Demo / When active indicator pill on standby preview tiles & chips */
    .mj-edit-demo-pill {
      position: absolute;
      left: 18px;
      top: -10px;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      height: 18px;
      padding: 0 7px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      line-height: 1;
      letter-spacing: 0.01em;
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
      color: var(--secondary-text-color);
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }
    .mj-edit-standby-tag {
      display: inline-flex;
      align-items: center;
      height: 18px;
      padding: 0 6px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      line-height: 1;
      letter-spacing: 0.01em;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1);
      color: var(--secondary-text-color);
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Calm Native Plus Edit Mode chip state (clean inline controls, zero icon overlap) */
    .is-editing-strip {
      flex-wrap: wrap !important;
      padding: 0 !important;
      gap: 8px !important;
    }
    ${chipSelector}.is-editing {
      overflow: hidden !important;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      border: 1.5px dashed color-mix(in srgb, var(--primary-color, #03a9f4) 40%, var(--divider-color, rgba(127, 127, 127, 0.28))) !important;
      padding: 0 6px 0 6px !important;
      gap: 6px !important;
    }
    ${chipSelector}.is-editing:active {
      transform: none;
    }
    ${chipSelector}.is-editing > ha-ripple {
      display: none !important;
    }
    ${chipSelector}.is-editing.is-standby-preview {
      opacity: 0.78;
    }
    ${chipSelector}.is-dragging-source {
      opacity: 0.22 !important;
      border: 1.5px dashed var(--primary-color, #03a9f4) !important;
    }
    .mj-chip-drag-grip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 24px;
      color: var(--secondary-text-color);
      opacity: 0.65;
      cursor: grab;
      touch-action: none;
      --mdc-icon-size: 15px;
      flex-shrink: 0;
    }
    .mj-chip-remove-btn {
      appearance: none;
      border: none;
      width: 22px;
      height: 22px;
      padding: 0;
      margin-left: 2px;
      border-radius: 50%;
      background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.09);
      color: var(--secondary-text-color);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      --mdc-icon-size: 13px;
      flex-shrink: 0;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 120ms ease, color 120ms ease, transform 90ms ease;
    }
    .mj-chip-remove-btn:hover {
      background: var(--error-color, #f44336);
      color: #ffffff;
    }
    .mj-chip-remove-btn:active {
      transform: scale(0.9);
    }
    .mj-chip-edit-custom-btn {
      appearance: none;
      border: none;
      width: 22px;
      height: 22px;
      padding: 0;
      margin-left: 2px;
      border-radius: 50%;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
      color: var(--primary-color, #03a9f4);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      --mdc-icon-size: 13px;
      flex-shrink: 0;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 120ms ease, color 120ms ease, transform 90ms ease;
    }
    .mj-chip-edit-custom-btn:hover {
      background: var(--primary-color, #03a9f4);
      color: #ffffff;
    }
    .mj-edit-custom-btn {
      appearance: none;
      border: none;
      width: 24px;
      height: 24px;
      padding: 0;
      border-radius: 999px;
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      color: var(--primary-color, #03a9f4);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      --mdc-icon-size: 14px;
      flex-shrink: 0;
      -webkit-tap-highlight-color: transparent;
      transition: background-color 120ms ease, color 120ms ease, transform 90ms ease;
    }
    .mj-edit-custom-btn:hover {
      background: var(--primary-color, #03a9f4);
      color: #ffffff;
    }
    .mj-chip-add-btn {
      position: relative;
      overflow: hidden;
      appearance: none;
      height: 36px;
      padding: 0 12px 0 10px;
      border-radius: 999px;
      border: 1.5px dashed rgba(var(--rgb-primary-color, 3, 169, 244), 0.44);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.09);
      color: var(--primary-color, #03a9f4);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      --mdc-icon-size: 16px;
      --ha-ripple-color: var(--primary-color, #03a9f4);
      -webkit-tap-highlight-color: transparent;
    }
    ${getNativeRippleSurfaceCss(".mj-chip-add-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
    .mj-chip-edit-controls {
      position: relative;
      z-index: 0;
      isolation: isolate;
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 10px;
      width: fit-content;
      max-width: 100%;
      margin-bottom: 10px;
      padding: 7px 10px;
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
      border: var(--ha-card-border-width, 1px) solid
        var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
      box-shadow: var(--ha-card-box-shadow, none);
    }
    .mj-chip-edit-controls-group {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .mj-chip-edit-divider {
      width: 1px;
      height: 20px;
      background: var(--divider-color, rgba(127, 127, 127, 0.22));
      flex-shrink: 0;
    }
    @media (max-width: 520px) {
      .mj-chip-edit-controls {
        display: flex;
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        padding: 0;
        gap: 0;
        overflow: hidden;
      }
      .mj-chip-edit-controls-group {
        width: 100%;
        justify-content: space-between;
        padding: 8px 10px;
        box-sizing: border-box;
      }
      .mj-chip-edit-controls-group.is-actions-group {
        border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.02);
        justify-content: flex-end;
      }
      .mj-chip-edit-divider {
        display: none;
      }
    }

    /* Floating drag ghost + elastic resize preview frame + live resize HUD */
    .mj-drag-ghost {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 9999;
      pointer-events: none !important;
      margin: 0 !important;
      box-sizing: border-box;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.24), 0 0 0 2px var(--primary-color, #03a9f4) !important;
      opacity: 0.96;
      will-change: transform;
    }
    .mj-drag-ghost .mj-edit-hide-btn,
    .mj-drag-ghost .mj-edit-resize-handle {
      opacity: 0.4;
    }
    .mj-resize-preview-frame {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 9998;
      pointer-events: none;
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, 12px);
      border: 2px solid var(--primary-color, #03a9f4);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.11);
      box-shadow: 0 8px 24px rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
      will-change: transform, width, height, opacity;
    }
    .mj-resize-hud {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 10000;
      pointer-events: none;
      padding: 5px 10px;
      border-radius: 999px;
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #ffffff);
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
      transform: translate3d(-9999px, -9999px, 0);
      transition: scale 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mj-resize-hud.is-pop {
      scale: 1.15;
    }

    @media (prefers-reduced-motion: reduce) {
      .mj-edit-hide-btn,
      .mj-edit-resize-handle,
      .mj-edit-style-opt,
      .mj-chip-remove-btn,
      .mj-resize-hud {
        transition: none !important;
      }
      .is-edit-entering .mj-edit-hide-btn,
      .is-edit-entering .mj-edit-tile-cluster,
      .is-edit-entering .mj-edit-resize-handle,
      .is-edit-entering .mj-edit-demo-pill,
      .is-edit-entering .mj-chip-drag-grip,
      .is-edit-entering .mj-chip-remove-btn,
      .is-edit-entering .mj-chip-edit-custom-btn {
        animation: none !important;
      }
    }
  `;
}

export function getFloatingEditDockCss() {
  return `
    :host {
      all: initial;
      ${getMotionTokensCss()}
      color: var(--primary-text-color);
    }
    ${getBentoEditorCss()}
    .mj-edit-dock-shell {
      position: fixed;
      left: calc(var(--mj-panel-left, 0px) + var(--mj-panel-width, 100vw) / 2);
      bottom: max(14px, calc(10px + env(safe-area-inset-bottom, 0px)));
      width: min(600px, calc(var(--mj-panel-width, 100vw) - 24px));
      max-width: calc(100vw - 16px);
      box-sizing: border-box;
      border-radius: 18px;
      background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, var(--primary-background-color))) 94%, transparent);
      -webkit-backdrop-filter: blur(14px);
      backdrop-filter: blur(14px);
      border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22), 0 1px 4px rgba(0, 0, 0, 0.1);
      pointer-events: none;
      opacity: 0;
      transform: translate3d(-50%, 32px, 0);
      contain: layout style;
      will-change: transform, opacity;
      transition:
        transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 220ms ease;
      overflow: hidden;
    }
    .mj-edit-dock-shell.is-open {
      opacity: 1;
      transform: translate3d(-50%, 0, 0);
      pointer-events: auto;
      transition:
        transform 320ms cubic-bezier(0.22, 1, 0.36, 1) 45ms,
        opacity 260ms ease 45ms;
    }
    .mj-edit-dock-content {
      width: 100%;
      box-sizing: border-box;
    }
    .mj-edit-dock-content .mj-edit-toolbar,
    .mj-edit-dock-content .mj-chip-edit-controls {
      margin-bottom: 0;
      border: none;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      width: 100%;
      max-width: 100%;
    }
    @media (min-width: 780px) {
      .mj-edit-dock-shell {
        width: max-content;
        max-width: min(920px, calc(var(--mj-panel-width, 100vw) - 24px));
        min-height: 46px;
        border-radius: 999px;
      }
      .mj-edit-dock-content .mj-edit-toolbar {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        min-height: 44px;
        padding: 5px 10px;
        gap: 12px;
      }
      .mj-edit-dock-content .mj-edit-toolbar-row {
        padding: 0;
        gap: 8px;
        flex-wrap: nowrap;
      }
      .mj-edit-dock-content .mj-edit-toolbar-row.is-view-row {
        flex-wrap: nowrap;
      }
      .mj-edit-dock-content .mj-edit-view-toggles {
        flex: 0 0 auto;
        flex-wrap: nowrap;
      }
      .mj-edit-dock-content .mj-edit-toolbar-row.is-actions-row {
        border-top: none;
        background: transparent;
      }
      .mj-edit-dock-content .mj-edit-style-track {
        min-width: 132px;
      }
      .mj-edit-dock-content .mj-chip-edit-controls {
        flex-wrap: nowrap;
        min-height: 44px;
        padding: 5px 10px;
      }
    }
    @media (max-width: 639px) {
      .mj-edit-dock-shell {
        left: var(--mj-panel-left, 0px);
        bottom: 0;
        width: var(--mj-panel-width, 100vw);
        max-width: 100vw;
        border-radius: 18px 18px 0 0;
        border-left: none;
        border-right: none;
        border-bottom: none;
        padding-bottom: max(14px, calc(10px + env(safe-area-inset-bottom, 0px)));
        transform: translate3d(0, 40px, 0);
      }
      .mj-edit-dock-content .mj-chip-edit-controls {
        min-height: 48px;
        padding: 7px 10px;
      }
      .mj-edit-dock-shell.is-open {
        transform: translate3d(0, 0, 0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .mj-edit-dock-shell {
        transition: none !important;
      }
    }
  `;
}
