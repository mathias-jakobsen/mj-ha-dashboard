/**
 * Shared persistent shadow DOM stylesheet for `custom:mj-tv-card`.
 */

import {
  getCardEnterCss,
  getDropdownTriggerCss,
  getImageFadeCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./card_styles.js";

export function getTvCardStylesCss() {
  return `
        :host {
          display: block;
          container-type: inline-size;
          --tv-accent: var(--green-color, var(--success-color, #4caf50));
          --tv-accent-rgb: var(--rgb-green-color, 76, 175, 80);
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getImageFadeCss("img.art-img")}
        ha-card {
          position: relative;
          overflow: hidden;
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
          background: var(--ha-card-background, var(--card-background-color));
          cursor: pointer;
          transition: border-color 180ms ease;
        }
        ha-card.is-active {
          --mj-ripple-color: var(--tv-accent);
          border-color: rgba(var(--tv-accent-rgb), 0.28);
          background:
            linear-gradient(
              135deg,
              rgba(var(--tv-accent-rgb), 0.11) 0%,
              rgba(var(--tv-accent-rgb), 0.03) 58%,
              transparent 100%
            ),
            var(--ha-card-background, var(--card-background-color));
        }
        ${getNativeRippleSurfaceCss("ha-card", {
          hoverOpacity: "0.05",
          pressedOpacity: "0.12",
          includePosition: false,
        })}
        ha-card:has(button:not(#open-more-info):hover, .mj-slider-track:hover, [role="slider"]:hover) > ha-ripple {
          opacity: 0;
        }

        /* Multi-TV switcher pills */
        .tv-switcher {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .calm-row ~ .tv-switcher,
        ha-card:not(.is-active) .tv-switcher {
          padding: 10px 12px 0;
        }
        .tv-switcher::-webkit-scrollbar {
          display: none;
        }
        .tv-chip {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--secondary-text-color);
          height: 32px;
          padding: 0 11px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          --mdc-icon-size: 15px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.06;
          --ha-ripple-pressed-opacity: 0.12;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .tv-chip-label {
          line-height: 1.3;
        }
        .tv-chip-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.28);
        }
        .tv-chip.is-on .tv-chip-dot {
          background: var(--tv-accent);
        }
        .tv-chip.selected {
          background: rgba(var(--tv-accent-rgb), 0.16);
          border-color: rgba(var(--tv-accent-rgb), 0.45);
          color: var(--tv-accent);
          font-weight: 600;
          --ha-ripple-color: var(--tv-accent);
        }

        /* Calm off / standby row */
        .calm-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 6px 12px 6px 6px;
          min-height: 56px;
          box-sizing: border-box;
        }
        .calm-info {
          position: relative;
          appearance: none;
          border: none;
          border-radius: 10px;
          background: transparent;
          color: inherit;
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 6px 8px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .calm-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .calm-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .calm-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .calm-state {
          font-size: 12px;
          color: var(--secondary-text-color);
        }
        .calm-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .round-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
        }
        .round-btn:active {
          transform: scale(0.94);
        }
        .round-btn.power-btn.is-on {
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          --ha-ripple-color: var(--tv-accent);
        }

        /* Active TV card: clean single-surface layout matching mj-media-player-card */
        .active-shell {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 14px;
          box-sizing: border-box;
        }
        .hero-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .hero-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .round-btn.remote-btn {
          background: rgba(var(--tv-accent-rgb), 0.12);
          color: var(--tv-accent);
          --ha-ripple-color: var(--tv-accent);
        }
        .hero-media-btn {
          position: relative;
          appearance: none;
          border: none;
          border-radius: 12px;
          background: transparent;
          color: inherit;
          font-family: inherit;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .hero-media-btn:focus-visible,
        .calm-info:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .art-box {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          background: rgba(var(--tv-accent-rgb), 0.15);
          color: var(--tv-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
          --mdc-icon-size: 28px;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
        }
        .art-box svg {
          width: 30px;
          height: 30px;
          display: block;
        }
        .art-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .header-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 4px;
        }
        .title-line {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .tv-name {
          font-size: 16px;
          font-weight: 700;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tv-sub {
          font-size: 13px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .status-pill {
          height: 22px;
          padding: 0 10px;
          gap: 5px;
          border-radius: 999px;
          background: rgba(var(--tv-accent-rgb), 0.16);
          color: var(--tv-accent);
          font-size: 11px;
          font-weight: 600;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .status-pill span {
          line-height: normal;
        }
        .status-sep {
          opacity: 0.6;
        }

        .action-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: nowrap;
        }
        .transport-group {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .transport-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .transport-btn:active {
          transform: scale(0.93);
        }
        .transport-btn.transport-primary {
          width: 40px;
          height: 40px;
          background: rgba(var(--tv-accent-rgb), 0.2);
          color: var(--tv-accent);
          --mdc-icon-size: 22px;
          --ha-ripple-color: var(--tv-accent);
        }
        ${getDropdownTriggerCss(".tv-source-btn", {
          height: "36px",
          fontSize: "var(--ha-font-size-s, 13px)",
          fontWeight: "var(--ha-font-weight-medium, 500)",
          accentVar: "var(--tv-accent)",
          accentRgbVar: "var(--tv-accent-rgb)",
        })}
        .tv-source-btn {
          margin-left: auto;
          flex: 0 1 auto;
          min-width: 0;
          max-width: 190px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
        }
        .tv-source-btn > ha-icon:first-of-type {
          color: var(--tv-accent);
        }

        /* Volume bar (100% native 42px slider via shared card_styles) */
        .volume-block {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .vol-mute-btn,
        .vol-mute-static {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          padding: 0;
        }
        .vol-mute-btn {
          cursor: pointer;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
        }
        .vol-mute-btn.is-muted {
          color: var(--error-color, #f44336);
        }
        .vol-pct {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--secondary-text-color);
          min-width: 34px;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }
        .vol-target-hint {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding-left: 44px;
          font-size: 11.5px;
          color: var(--secondary-text-color);
          --mdc-icon-size: 14px;
        }
        .volume-step-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .step-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          height: 40px;
          min-width: 40px;
          border-radius: 12px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 20px;
          --ha-ripple-color: var(--primary-text-color);
          --ha-ripple-hover-opacity: 0.08;
          --ha-ripple-pressed-opacity: 0.16;
          -webkit-tap-highlight-color: transparent;
        }
        .step-btn.step-wide {
          flex: 1;
        }
        .step-btn.is-muted {
          color: var(--error-color, #f44336);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.14);
        }

        ${getNativeSliderCss({
          defaultHeight: "var(--feature-height, 42px)",
          compactHeight: "36px",
          accentVar: "var(--tv-accent)",
          accentRgbVar: "var(--tv-accent-rgb)",
        })}
        ${getReducedMotionCss()}
  `;
}
