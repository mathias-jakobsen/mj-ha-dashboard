/**
 * Shared stylesheet for custom:mj-quick-launcher-card.
 */

import {
  getCardEnterCss,
  getChevronHoverCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
} from "./card_styles.js";
import { getBentoWidgetsCss } from "./bento_widgets.js";
import { getBentoEditorCss } from "./bento_editor.js";

export function getQuickLauncherCardStylesCss() {
  return `
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getStripOverflowFadeCss(".quick-scenes-strip")}
        ha-card {
          padding: 12px;
          box-sizing: border-box;
        }
        ha-card.sidebar-panel {
          padding: 10px;
          border-radius: 16px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025);
          border: var(--ha-card-border-width, 1px) solid
            color-mix(in srgb, var(--divider-color, rgba(127, 127, 127, 0.22)) 55%, transparent);
          box-shadow: none;
        }
        .frameless-wrapper {
          padding: 0;
          box-sizing: border-box;
        }
        .launcher-title {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin-bottom: 8px;
          padding-left: 2px;
        }
        .launcher-title[hidden],
        .edit-toolbar-slot[hidden],
        .quick-scenes-strip[hidden] {
          display: none;
        }
        .quick-scenes-strip.is-editing-muted {
          opacity: 0.48;
          pointer-events: none;
        }
        .quick-scenes-strip {
          display: flex;
          flex-wrap: nowrap;
          gap: 7px;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          margin-top: 8px;
          padding: 1px 0;
        }
        .quick-scenes-strip::-webkit-scrollbar {
          display: none;
        }
        .quick-scene-pill {
          height: 32px;
          padding: 0 12px 0 9px;
          font-size: 12.5px;
        }
        .quick-scene-pill ha-icon {
          --mdc-icon-size: 16px;
        }

        /* Frameless floating pills */
        .pill-strip {
          display: flex;
          flex-wrap: nowrap;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          padding: 1px 0;
        }
        .pill-strip::-webkit-scrollbar {
          display: none;
        }
        .pill-strip.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .pill-strip.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .pill-strip.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        @container (min-width: 520px) {
          .pill-strip.wrap-desktop {
            flex-wrap: wrap;
            overflow-x: visible;
          }
        }
        .launcher-pill {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 36px;
          padding: 0 14px 0 11px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".launcher-pill", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .launcher-pill:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .launcher-pill:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .launcher-pill.is-action-sent,
        .launcher-tile.is-action-sent,
        .bento-inline-action.is-action-sent {
          animation: mjCommandPulse 420ms var(--mj-ease-standard, ease);
        }
        .launcher-pill ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .launcher-pill .pill-label {
          display: inline-block;
          line-height: 1.2;
          transform: translateY(0.5px);
        }

        /* Responsive native launcher grid */
        .launcher-grid {
          position: relative;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-auto-flow: dense;
          gap: var(--row-gap, 8px);
          contain: layout style;
        }
        @container (min-width: 760px) {
          .launcher-grid:not(.sidebar-grid):not(.is-bento) {
            grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
          }
          .launcher-grid.is-bento:not(.sidebar-grid) {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
          .launcher-grid.is-bento:not(.sidebar-grid) .launcher-tile.bento-2x1,
          .launcher-grid.is-bento:not(.sidebar-grid) .launcher-tile.bento-2x2 {
            grid-column: span 2;
          }
          .launcher-grid.is-bento:not(.sidebar-grid) .launcher-tile.bento-full-row {
            grid-column: 1 / -1;
          }
        }
        /* Smart 2-column dense sidebar grid: compact tiles pair 2-by-2, Bento & text-rich tiles span cleanly */
        .launcher-grid.sidebar-grid {
          grid-template-columns: 1fr;
          gap: var(--row-gap, 8px);
        }
        @container (min-width: 300px) {
          .launcher-grid.sidebar-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-auto-flow: dense;
          }
          .launcher-grid.sidebar-grid .launcher-tile.tile-wide {
            grid-column: 1 / -1;
          }
        }
        .launcher-grid.sidebar-grid .launcher-tile {
          padding: 10px;
          gap: 9px;
        }
        ha-card:not(.sidebar-panel) .launcher-tile {
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.06));
          border-color: transparent;
          box-shadow: none;
        }
        ha-card.sidebar-panel .launcher-tile {
          background: var(--ha-card-background, var(--card-background-color));
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          box-shadow: var(--ha-card-box-shadow, none);
        }
        .launcher-tile {
          position: relative;
          overflow: hidden;
          appearance: none;
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: var(--row-height, 56px);
          padding: 10px 12px;
          box-sizing: border-box;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 160ms ease, border-color 160ms ease, transform 100ms ease;
          -webkit-tap-highlight-color: transparent;
          min-width: 0;
        }
        ${getNativeRippleSurfaceCss(".launcher-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".bento-inline-action", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        ${getChevronHoverCss(".launcher-tile", ".chevron")}
        ${getBentoWidgetsCss({
          tileSelector: ".launcher-tile",
          desktopTallMinHeight: "calc(var(--row-height, 56px) * 2 + var(--row-gap, 8px))",
          mobileTallMinHeight: "104px",
        })}
        .launcher-tile .chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .launcher-tile:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .launcher-tile:active {
          transform: scale(var(--mj-press-tile, 0.985));
        }
        .tile-enter {
          animation: mjItemEnter 220ms var(--mj-ease-decelerate, cubic-bezier(0.2, 0, 0, 1)) backwards;
        }
        .tile-attention .tile-icon-badge {
          position: relative;
        }
        .tile-attention .tile-icon-badge::after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 2px solid var(--mj-attention-ring, rgba(255, 152, 0, 0.55));
          pointer-events: none;
          animation: mjAttentionRing 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        ${getReducedMotionCss()}
        .tile-icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 0;
          line-height: 0;
          --mdc-icon-size: 20px;
        }
        .tile-icon-badge ha-icon {
          --ha-icon-display: block;
          display: block;
          width: var(--mdc-icon-size, 20px);
          height: var(--mdc-icon-size, 20px);
          font-size: 0;
          line-height: 0;
          transform-origin: center center;
        }
        .tile-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .grid-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.22;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .grid-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.22;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        ${getBentoEditorCss({ tileSelector: ".launcher-tile" })}
  `;
}
