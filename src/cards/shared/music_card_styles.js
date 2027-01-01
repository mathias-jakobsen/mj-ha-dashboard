/**
 * Shared stylesheet for custom:mj-music-card.
 */

import {
  getCardEnterCss,
  getFilterChipCss,
  getImageFadeCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./card_styles.js";

export function getMusicCardStylesCss() {
  return `
        :host {
          display: block;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getImageFadeCss("img.hero-art")}
        #panel-slot.tab-enter {
          animation: mjFadeSlideIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
        }
        ha-card.music-shell {
          container-type: inline-size;
          container-name: musiccard;
          overflow: hidden;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--ha-card-background, var(--card-background-color));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          box-shadow: var(--ha-card-box-shadow, none);
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .music-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }
        .music-deck {
          min-width: 0;
        }
        .music-browser {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .music-browser-inner {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .rooms-strip {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding-bottom: 2px;
        }
        .rooms-strip::-webkit-scrollbar {
          display: none;
        }
        .rooms-strip.has-more-right,
        .filter-row.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 28px), transparent 100%);
        }
        .rooms-strip.has-more-left,
        .filter-row.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .rooms-strip.has-more-left.has-more-right,
        .filter-row.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 28px), transparent 100%);
        }
        .room-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          background: rgba(127, 127, 127, 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 15px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .room-chip.grouped-member {
          border-color: rgba(76, 175, 80, 0.34);
          background: rgba(76, 175, 80, 0.08);
          color: var(--primary-text-color);
        }
        .room-chip.selected {
          background: rgba(76, 175, 80, 0.18);
          border-color: rgba(76, 175, 80, 0.52);
          color: var(--primary-text-color);
          font-weight: 600;
        }
        .room-chip.playing .room-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4caf50;
          box-shadow: 0 0 8px rgba(76, 175, 80, 0.7);
          flex-shrink: 0;
        }
        .room-group-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.24);
          color: #4caf50;
        }
        .room-link-icon {
          color: #4caf50;
          --mdc-icon-size: 13px;
        }
        .hero-box {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 14px;
          border-radius: 16px;
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.13) 0%, rgba(76, 175, 80, 0.03) 58%, transparent 100%),
            rgba(127, 127, 127, 0.06);
          border: 1px solid rgba(76, 175, 80, 0.22);
        }
        .hero-loading-bar {
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.18);
          overflow: hidden;
        }
        .hero-loading-bar-inner {
          height: 100%;
          width: 38%;
          background: #4caf50;
          border-radius: 2px;
          animation: mjIndeterminateBar 1.15s ease-in-out infinite;
        }
        .mj-spin {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2.2px solid rgba(11, 31, 13, 0.25);
          border-top-color: var(--text-primary-color, #ffffff);
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        .mj-spin-green {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: #4caf50;
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        .hero-top {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }
        .hero-top-actions {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          flex-shrink: 0;
        }
        .hero-main-click {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 8px;
          margin: -8px;
          border-radius: 14px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".hero-main-click", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        .hero-art-slot {
          position: relative;
          display: inline-flex;
          flex-shrink: 0;
          border-radius: 14px;
          overflow: hidden;
        }
        .hero-art-slot.has-art {
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
        }
        .hero-art-slot > ha-ripple {
          display: none;
        }
        ${getNativeRippleSurfaceCss(".hero-art-slot", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .hero-art {
          width: 68px;
          height: 68px;
          border-radius: 14px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.16);
        }
        .hero-art-fallback {
          width: 68px;
          height: 68px;
          border-radius: 14px;
          background: rgba(76, 175, 80, 0.18);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 32px;
        }
        .hero-info {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .hero-title {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-subtitle {
          font-size: 13px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hero-status-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 2px;
        }
        .hero-pill {
          height: 24px;
          box-sizing: border-box;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.35;
          padding: 0 10px;
          border-radius: 999px;
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          max-width: 100%;
          --mdc-icon-size: 13px;
        }
        .hero-pill span {
          line-height: 1.35;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .hero-pill-btn {
          appearance: none;
          border: 1px solid rgba(var(--rgb-success-color, 76, 175, 80), 0.34);
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          --mj-ripple-color: var(--success-color, var(--green-color, #4caf50));
        }
        ${getNativeRippleSurfaceCss(".hero-pill-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .hero-pill-source {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
          color: var(--primary-text-color);
          --mj-ripple-color: var(--primary-text-color);
        }
        .hero-pill-source.is-open .source-chevron {
          transform: rotate(180deg);
        }
        .hero-pill-source .source-chevron {
          transition: transform 140ms ease;
        }
        .hero-pill-muted {
          background: rgba(127, 127, 127, 0.16);
          color: var(--secondary-text-color);
        }
        .seek-wrap {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .seek-times {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .transport-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .ctrl-btn {
          position: relative;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease, color 120ms ease;
        }
        ${getNativeRippleSurfaceCss(".ctrl-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .ctrl-btn:active {
          transform: scale(0.92);
        }
        .ctrl-btn.ghost {
          background: transparent;
          color: var(--secondary-text-color);
        }
        .ctrl-btn.ghost.active {
          color: #4caf50;
          background: rgba(76, 175, 80, 0.16);
          --mj-ripple-color: #4caf50;
        }
        .ctrl-btn.sm {
          width: 38px;
          height: 38px;
          --mdc-icon-size: 20px;
        }
        .ctrl-btn.play-primary {
          width: 48px;
          height: 48px;
          background: #4caf50;
          color: var(--text-primary-color, #ffffff);
          --mdc-icon-size: 26px;
          --mj-ripple-color: #ffffff;
          box-shadow: 0 4px 14px rgba(76, 175, 80, 0.35);
        }
        .ctrl-btn.muted {
          background: rgba(244, 67, 54, 0.2);
          color: var(--error-color, #ef5350);
        }
        .ctrl-btn.fav-active {
          color: #e91e63;
          background: rgba(233, 30, 99, 0.16);
        }
        .ctrl-btn.fav-pop ha-icon {
          animation: mjHeartPop 320ms cubic-bezier(0.2, 1.4, 0.4, 1);
        }
        .btn-count-dot {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 16px;
          height: 16px;
          padding: 0 3px;
          box-sizing: border-box;
          border-radius: 999px;
          background: #4caf50;
          color: var(--text-primary-color, #ffffff);
          font-size: 9.5px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .volume-pct {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 34px;
          text-align: right;
        }
        ${getNativeSliderCss({
          defaultHeight: "var(--feature-height, 42px)",
          compactHeight: "36px",
        })}
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .mj-slider-track.mj-seek-slider {
          --mj-slider-height: 24px;
          --mj-slider-radius: 999px;
        }
        .mj-slider-track.mj-seek-slider .mj-slider-rail {
          height: 4px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.22);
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
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: var(--green-color, #4caf50);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
          transition: transform 100ms ease;
        }
        .mj-slider-track.mj-seek-slider.dragging .mj-slider-thumb {
          height: 14px;
          transform: translate(-50%, -50%) scale(1.22);
        }
        .tabs-bar {
          position: relative;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 4px;
          padding: 4px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.1);
        }
        .tabs-bar .mj-tab-indicator {
          position: absolute;
          top: 4px;
          bottom: 4px;
          left: 0;
          border-radius: 10px;
          background: var(--ha-card-background, var(--card-background-color));
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
          pointer-events: none;
          z-index: 0;
          opacity: 0;
          transition:
            transform 220ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            width 220ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            opacity 120ms ease;
        }
        .tabs-bar .mj-tab-indicator.is-ready {
          opacity: 1;
        }
        .tabs-bar .mj-tab-indicator.no-anim {
          transition: none !important;
        }
        .tab-btn {
          position: relative;
          z-index: 1;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 6px;
          border-radius: 10px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease;
        }
        ${getNativeRippleSurfaceCss(".room-chip", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".tab-btn", { hoverOpacity: "0.06", pressedOpacity: "0.12", includePosition: false })}
        .tab-btn.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
        }
        .tabs-bar.has-indicator .tab-btn.active {
          background: transparent;
          box-shadow: none;
        }
        .tab-btn.active > ha-ripple {
          display: none;
        }
        .tab-btn.active ha-icon {
          color: #4caf50;
        }
        .filter-row {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 2px;
        }
        .filter-row::-webkit-scrollbar {
          display: none;
        }
        ${getFilterChipCss({
          accentVar: "var(--green-color, var(--success-color, #4caf50))",
          accentRgbVar: "var(--rgb-green-color, 76, 175, 80)",
        })}
        .filter-chip:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .search-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 8px 4px 12px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.12);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
        }
        .search-bar:focus-within {
          border-color: rgba(76, 175, 80, 0.55);
        }
        .search-bar ha-icon {
          color: var(--secondary-text-color);
          --mdc-icon-size: 19px;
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
          padding: 8px 0;
        }
        .search-input::placeholder {
          color: var(--secondary-text-color);
        }
        .recent-box {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 4px 4px;
        }
        .recent-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .recent-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .results-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 8px;
        }
        .result-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px 8px 8px;
          border-radius: 13px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        ${getNativeRippleSurfaceCss(".result-row:not(.is-skeleton)", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .result-row:has(.row-actions button:hover) > ha-ripple {
          opacity: 0;
        }
        .result-row.is-loading {
          border-color: rgba(76, 175, 80, 0.45);
          background: rgba(76, 175, 80, 0.1);
        }
        .result-main {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .item-thumb {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          object-fit: cover;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.14);
        }
        .item-thumb-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: rgba(76, 175, 80, 0.16);
          color: #4caf50;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 21px;
        }
        .item-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .item-title {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .item-sub {
          font-size: 11.5px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .type-tag {
          display: inline-flex;
          align-items: center;
          height: 18px;
          box-sizing: border-box;
          font-size: 10px;
          font-weight: 600;
          line-height: 1;
          padding: 0 7px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.18);
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .row-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        .mini-action-btn {
          appearance: none;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.14);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
        }
        .mini-action-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .mini-action-btn.play {
          background: rgba(76, 175, 80, 0.2);
          color: #4caf50;
        }
        .mini-action-btn.fav-active {
          background: rgba(233, 30, 99, 0.2);
          color: #e91e63;
          --mj-ripple-color: #e91e63;
        }
        ${getNativeRippleSurfaceCss(".mini-action-btn:not(:disabled)", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .lib-toolbar {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .lib-toolbar .filter-row {
          flex: 1;
          min-width: 0;
          padding-right: 4px;
        }
        .lib-toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
          padding-left: 8px;
          border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.22));
        }
        #lib-body-slot {
          min-height: 360px;
        }
        .skeleton-box {
          background: linear-gradient(
            90deg,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08) 25%,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.16) 50%,
            rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08) 75%
          );
          background-size: 260% 100%;
          animation: mjSkeletonPulse 1.35s ease-in-out infinite;
        }
        .lib-tile.is-skeleton {
          pointer-events: none;
          cursor: default;
        }
        .skeleton-line {
          height: 11px;
          border-radius: 999px;
        }
        .skeleton-line.short {
          width: 62%;
          height: 9px;
          margin-top: 4px;
        }
        .result-row.is-skeleton {
          pointer-events: none;
          cursor: default;
          min-height: 56px;
        }
        .skeleton-thumb {
          width: 42px;
          height: 42px;
          border-radius: 9px;
          flex-shrink: 0;
        }
        .library-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
          gap: 10px;
          margin-top: 4px;
        }
        .lib-tile {
          position: relative;
          display: flex;
          flex-direction: column;
          border-radius: var(--ha-card-border-radius, 12px);
          overflow: hidden;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.06);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          cursor: pointer;
          transition: transform 120ms ease, border-color 140ms ease;
        }
        .lib-tile.animate-in,
        .result-row.animate-in {
          animation: mjItemEnter var(--mj-dur-enter, 220ms) var(--mj-ease-decelerate, ease-out) backwards;
          animation-delay: calc(var(--stagger-idx, 0) * 18ms);
        }
        .lib-tile.is-loading {
          border-color: rgba(var(--rgb-green-color, 76, 175, 80), 0.5);
        }
        ${getNativeRippleSurfaceCss(".lib-tile:not(.is-skeleton)", { hoverOpacity: "0.06", pressedOpacity: "0.12", includePosition: false })}
        .lib-tile:active {
          transform: scale(0.985);
        }
        .lib-art-box {
          position: relative;
          flex-shrink: 0;
          width: 100%;
          aspect-ratio: 1 / 1;
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .lib-art-box img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          opacity: 0;
          transition: opacity 200ms ease, transform 220ms var(--mj-ease-decelerate, ease-out);
        }
        @media (hover: hover) and (pointer: fine) {
          .lib-tile:not(.is-skeleton):hover .lib-art-box img {
            transform: scale(1.035);
          }
        }
        .item-thumb[data-fade-img] {
          opacity: 0;
          transition: opacity 200ms ease;
        }
        .lib-art-box img.is-loaded,
        .item-thumb[data-fade-img].is-loaded,
        .item-thumb.is-loaded {
          opacity: 1;
        }
        .lib-art-box > ha-icon,
        .lib-fallback ha-icon {
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 36px;
        }
        .lib-loading-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.42);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lib-queue-btn {
          position: absolute;
          top: 6px;
          right: 6px;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.16);
          width: 28px;
          height: 28px;
          padding: 0;
          border-radius: 50%;
          background: rgba(18, 18, 18, 0.78);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease;
        }
        .lib-queue-btn ha-icon {
          color: #ffffff;
          --mdc-icon-size: 15px;
        }
        .lib-queue-btn:hover {
          background: var(--green-color, #4caf50);
        }
        .lib-queue-btn:active {
          transform: scale(0.9);
        }
        .lib-play-btn {
          position: absolute;
          bottom: 6px;
          right: 6px;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.16);
          width: 30px;
          height: 30px;
          padding: 0;
          border-radius: 50%;
          background: rgba(76, 175, 80, 0.92);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
          -webkit-tap-highlight-color: transparent;
          transition: transform 110ms ease, background-color 120ms ease;
        }
        .lib-play-btn ha-icon {
          color: #ffffff;
          --mdc-icon-size: 17px;
        }
        .lib-play-btn:hover {
          transform: scale(1.06);
        }
        .lib-play-btn:active {
          transform: scale(0.92);
        }
        .playlist-detail-wrap {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding-top: 2px;
        }
        .playlist-detail-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .playlist-back-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(127, 127, 127, 0.08);
          color: var(--primary-text-color);
          height: 32px;
          padding: 0 12px 0 8px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          --mdc-icon-size: 18px;
        }
        ${getNativeRippleSurfaceCss(".playlist-back-btn, .playlist-hero-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .playlist-detail-hero {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.07);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
        }
        .playlist-detail-art,
        .playlist-detail-art-fallback {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          flex-shrink: 0;
        }
        .playlist-detail-art {
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.14);
        }
        .playlist-detail-art-fallback {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 28px;
        }
        .playlist-detail-meta {
          flex: 1 1 auto;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .playlist-detail-title {
          font-size: 15px;
          font-weight: 600;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .playlist-detail-sub {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .playlist-detail-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 2px;
        }
        .playlist-hero-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          height: 30px;
          padding: 0 11px 0 9px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(127, 127, 127, 0.1);
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          --mdc-icon-size: 15px;
        }
        .playlist-hero-btn.is-primary {
          background: var(--green-color, #4caf50);
          border-color: var(--green-color, #4caf50);
          color: #ffffff;
          --ha-ripple-color: #ffffff;
        }
        .queue-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }
        .mini-action-btn.danger:hover {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.18);
          color: var(--error-color, #f44336);
        }
        .ctrl-btn.timer-active {
          color: var(--green-color, #4caf50);
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.16);
        }
        .lib-fav-badge {
          position: absolute;
          bottom: 6px;
          left: 6px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(18, 18, 18, 0.72);
          color: #e91e63;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          --mdc-icon-size: 13px;
        }
        .item-fav-icon {
          color: #e91e63;
          --mdc-icon-size: 14px;
          flex-shrink: 0;
          vertical-align: middle;
        }
        .item-title-row {
          display: flex;
          align-items: center;
          gap: 5px;
          min-width: 0;
        }
        .lib-load-more-wrap {
          display: flex;
          justify-content: center;
          padding: 12px 0 4px;
        }
        .speaker-drag-handle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          color: var(--secondary-text-color);
          cursor: grab;
          touch-action: none;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .speaker-row.is-draggable {
          cursor: grab;
          user-select: none;
          -webkit-user-select: none;
          touch-action: pan-y;
        }
        .speaker-row.is-draggable:active {
          cursor: grabbing;
        }
        .speaker-row.is-draggable .speaker-toggle {
          pointer-events: none;
        }
        .speaker-row.is-dragging-placeholder {
          opacity: 0.25;
        }
        .speaker-drag-ghost {
          position: fixed;
          top: 0;
          left: 0;
          margin: 0;
          z-index: 9999;
          pointer-events: none;
          box-sizing: border-box;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
          opacity: 0.96;
          will-change: transform;
        }
        .lib-caption {
          padding: 8px 9px;
          min-height: 46px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 2px;
        }
        .lib-name {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .lib-sub {
          font-size: 11px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .speakers-list {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 6px;
        }
        .speakers-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .speakers-toolbar-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .speaker-hint {
          font-size: 12px;
          color: var(--secondary-text-color);
          line-height: 1.35;
          flex: 1;
          min-width: 180px;
        }
        .speaker-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 14px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
        }
        .speaker-row.in-group {
          background: rgba(76, 175, 80, 0.1);
          border-color: rgba(76, 175, 80, 0.25);
        }
        .speaker-row.is-pending {
          border-color: rgba(76, 175, 80, 0.45);
        }
        .speaker-row-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .speaker-toggle {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color);
        }
        .speaker-toggle:disabled {
          cursor: default;
        }
        .check-box {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: rgba(127, 127, 127, 0.2);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 16px;
        }
        .check-box ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .check-box.checked {
          background: #4caf50;
          color: var(--text-primary-color, #ffffff);
        }
        .transfer-btn {
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.35);
          background: rgba(76, 175, 80, 0.12);
          color: #4caf50;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          padding: 5px 9px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 14px;
        }
        .transfer-btn:hover {
          background: rgba(76, 175, 80, 0.24);
        }
        .queue-section-label {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          margin: 12px 0 6px;
        }
        .queue-section-label:first-child {
          margin-top: 2px;
        }
        .queue-list {
          margin-top: 0;
        }
        .queue-list.is-previous .result-row {
          opacity: 0.72;
        }
        .queue-now-row {
          border-color: rgba(76, 175, 80, 0.32);
          background: rgba(76, 175, 80, 0.1);
        }
        .queue-collapse-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1px;
          padding: 4px 0 6px;
          margin: 0;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          --mdc-icon-size: 16px;
          -webkit-tap-highlight-color: transparent;
        }
        .queue-collapse-btn:hover {
          color: var(--primary-text-color);
        }
        .queue-load-more-wrap {
          display: flex;
          justify-content: center;
          padding: 10px 0 4px;
        }
        .status-msg {
          padding: 20px 12px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .panel-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .text-link-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: #4caf50;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          padding: 2px 4px;
        }
        #panel-slot {
          position: relative;
          isolation: isolate;
          contain: layout style;
          background: var(--ha-card-background, var(--card-background-color));
        }
        .panel-flex {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
          background: var(--ha-card-background, var(--card-background-color));
        }
        .panel-scroll {
          min-height: 0;
        }
        .retry-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 20px 12px;
        }
        @container musiccard (min-width: 640px) {
          ha-card.music-shell {
            padding: 16px;
            gap: 14px;
          }
          .music-body {
            display: grid;
            grid-template-columns: minmax(260px, 320px) minmax(0, 1fr);
            gap: 16px;
            align-items: stretch;
          }
          .music-deck {
            min-height: 544px;
            height: auto;
          }
          .music-browser {
            position: relative;
            min-height: 544px;
            height: auto;
          }
          .music-browser-inner {
            position: absolute;
            inset: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
            overflow: hidden;
          }
          .hero-box {
            min-height: 100%;
            height: auto;
            box-sizing: border-box;
            justify-content: flex-start;
            padding: 14px 16px 16px;
            gap: 12px;
          }
          .hero-top {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 8px;
          }
          .hero-top-actions {
            order: -1;
            width: 100%;
            justify-content: flex-end;
            gap: 4px;
            margin-bottom: 4px;
          }
          .hero-main-click {
            flex-direction: column;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 0;
            margin: 0;
            overflow: visible;
            cursor: default;
          }
          .hero-main-click > ha-ripple {
            display: none;
          }
          .hero-art-slot {
            border-radius: 18px;
            cursor: pointer;
            --mj-ripple-color: var(--primary-text-color);
          }
          .hero-art-slot.has-art {
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34);
          }
          .hero-art-slot > ha-ripple {
            display: block;
          }
          .hero-art,
          .hero-art-fallback {
            width: 168px;
            height: 168px;
            border-radius: 18px;
          }
          .hero-art-fallback {
            --mdc-icon-size: 56px;
          }
          .hero-info {
            align-items: center;
            width: 100%;
          }
          .hero-title {
            font-size: 17px;
            max-width: 100%;
            cursor: pointer;
          }
          .hero-subtitle {
            max-width: 100%;
            cursor: pointer;
          }
          .hero-status-row {
            justify-content: center;
          }
          .volume-row {
            margin-top: auto;
            padding-top: 4px;
          }
          #panel-slot {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }
          .panel-flex {
            flex: 1;
            height: 100%;
            min-height: 0;
            overflow: hidden;
          }
          .panel-scroll {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding-right: 8px;
          }
          .library-grid {
            grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
          }
        }
        @container musiccard (min-width: 860px) {
          .music-body {
            grid-template-columns: minmax(296px, 348px) minmax(0, 1fr);
          }
        }
        @container musiccard (min-width: 960px) {
          .music-body {
            grid-template-columns: minmax(392px, 456px) minmax(0, 1fr);
            gap: 20px;
          }
          .music-deck,
          .music-browser {
            min-height: clamp(560px, calc(100dvh - 250px), 690px);
            height: auto;
          }
          .hero-box {
            padding: 16px 20px 18px;
            gap: 14px;
          }
          .hero-top {
            gap: 10px;
          }
          .hero-top-actions {
            margin-bottom: 4px;
          }
          .hero-main-click {
            gap: 12px;
          }
          .hero-art,
          .hero-art-fallback {
            width: clamp(160px, 23dvh, 224px);
            height: clamp(160px, 23dvh, 224px);
          }
          .hero-title {
            font-size: 18px;
          }
        }
        ${getReducedMotionCss()}
  `;
}
