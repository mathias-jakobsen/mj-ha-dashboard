/**
 * Shared persistent shadow DOM stylesheet for `custom:mj-vehicle-card`.
 */

import {
  getCardEnterCss,
  getChevronHoverCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./card_styles.js";

export function getVehicleCardStylesCss() {
  return `
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ha-card {
          position: relative;
          overflow: hidden;
          padding: 14px;
          box-sizing: border-box;
        }
        .vehicle-card-body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        .vehicle-main-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        ha-card.is-clickable {
          cursor: pointer;
        }
        ha-card:not(.is-clickable) > ha-ripple {
          display: none;
        }
        ${getNativeRippleSurfaceCss("ha-card.is-clickable", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        ha-card.is-clickable:has(button:hover, [data-more-info]:hover) > ha-ripple {
          opacity: 0;
        }
        .header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 0;
          border-radius: 10px;
        }
        .header-row.clickable {
          position: relative;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        ${getChevronHoverCss("ha-card.is-clickable", ".chevron")}
        .header-row:focus-visible,
        .status-pill:focus-visible,
        .detail-chip:focus-visible,
        .limit-pill:focus-visible,
        .action-btn:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .identity {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .vehicle-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background-color 220ms ease, color 220ms ease;
        }
        .vehicle-badge ha-icon {
          --mdc-icon-size: 22px;
        }
        .title-stack {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .vehicle-name {
          font-size: 16px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vehicle-subtitle {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tappable-metric {
          cursor: pointer;
          border-radius: 6px;
          transition: opacity 120ms ease;
        }
        .tappable-metric:hover {
          opacity: 0.8;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .status-pill {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 24px;
          padding: 0 9px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          --mj-ripple-color: currentColor;
          transition: transform 90ms ease, opacity 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .status-pill:active {
          transform: scale(0.96);
        }
        ${getNativeRippleSurfaceCss(".status-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .status-pill ha-icon {
          --mdc-icon-size: 13px;
        }
        .status-pill.green {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.18);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .status-pill.info {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          color: var(--info-color, #03a9f4);
        }
        .status-pill.orange {
          background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.18);
          color: var(--orange-color, var(--warning-color, #ff9800));
        }
        .status-pill.neutral {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .chevron {
          --mdc-icon-size: 20px;
          color: var(--secondary-text-color);
        }

        .battery-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .battery-block.clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .battery-metrics {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 6px 10px;
        }
        .battery-primary {
          display: flex;
          align-items: baseline;
          gap: 8px;
          min-width: 0;
        }
        .battery-pct {
          font-size: 24px;
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.02em;
          font-variant-numeric: tabular-nums;
          color: var(--primary-text-color);
        }
        .battery-range {
          font-size: 14px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          color: var(--secondary-text-color);
        }
        .battery-meta-group {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 6px;
        }
        .battery-eta {
          font-size: 12px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          color: var(--green-color, var(--success-color, #4caf50));
          white-space: nowrap;
        }
        .limit-pill {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 3px;
          height: 24px;
          padding: 0 7px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          --mdc-icon-size: 13px;
          cursor: pointer;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".limit-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .limit-pill:active {
          transform: scale(0.96);
        }
        .limit-pill.is-open {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
        }
        .limit-pill ha-icon {
          --mdc-icon-size: 13px;
          opacity: 0.78;
        }
        .limit-pill .limit-chevron {
          transition: transform 150ms ease;
        }
        .limit-pill.is-open .limit-chevron {
          transform: rotate(180deg);
          opacity: 1;
        }
        .battery-track {
          position: relative;
          height: 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          overflow: visible;
        }
        .battery-fill {
          position: relative;
          overflow: hidden;
          height: 100%;
          border-radius: 999px;
          transition: width 260ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)), background-color 260ms ease;
        }
        .battery-fill.is-charging::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 42%;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.36) 50%,
            transparent 100%
          );
          animation: mjChargingShimmer 2.6s ease-in-out infinite;
          pointer-events: none;
        }
        .limit-tick {
          position: absolute;
          top: -2px;
          bottom: -2px;
          width: 2px;
          border-radius: 2px;
          background: var(--primary-text-color);
          opacity: 0.72;
          transform: translateX(-50%);
          transition: left 220ms ease;
        }
        .limit-tick-min {
          background: var(--orange-color, var(--warning-color, #ff9800));
          opacity: 0.85;
        }

        .detail-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .detail-chip {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 28px;
          padding: 0 10px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          cursor: pointer;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".detail-chip", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .detail-chip:active {
          transform: scale(0.96);
        }
        .detail-chip ha-icon {
          --mdc-icon-size: 14px;
        }
        .detail-chip.tone-green {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.14);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .detail-chip.tone-red {
          background: rgba(var(--rgb-red-color, 244, 67, 54), 0.16);
          color: var(--red-color, var(--error-color, #f44336));
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(var(--action-count, 1), minmax(0, 1fr));
          gap: 8px;
        }
        @container (min-width: 600px) {
          .vehicle-card-body.has-actions {
            display: grid;
            grid-template-columns: minmax(0, 1.45fr) minmax(200px, 0.95fr);
            gap: 14px 20px;
            align-items: center;
          }
          .vehicle-card-body.has-actions #vehicle-actions-slot {
            padding-left: 20px;
            border-left: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          }
          .vehicle-card-body.has-actions .actions-grid[data-action-count="3"],
          .vehicle-card-body.has-actions .actions-grid[data-action-count="4"] {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .vehicle-card-body.has-actions .actions-grid[data-action-count="3"] .action-btn:last-child {
            grid-column: 1 / -1;
          }
          .vehicle-card-body.has-actions .actions-grid[data-action-count="1"] .action-btn,
          .vehicle-card-body.has-actions .actions-grid[data-action-count="2"] .action-btn {
            height: 52px;
          }
        }
        .action-btn {
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: var(--control-button-border-radius, var(--ha-border-radius-md, 10px));
          height: 44px;
          padding: 0 8px;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          min-width: 0;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .action-btn ha-icon {
          --mdc-icon-size: 18px;
        }
        .action-btn span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        ${getNativeRippleSurfaceCss(".action-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .action-btn:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .action-btn.is-sending {
          --mj-pulse-rgb: var(--rgb-primary-color, 3, 169, 244);
          animation: mjCommandPulse 900ms var(--mj-ease-standard, ease-out) 2;
        }
        .action-btn.is-sending ha-icon {
          animation: mjDotEnter 220ms var(--mj-ease-decelerate, ease-out);
        }
        .action-btn.tone-orange.active {
          background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.18);
          color: var(--orange-color, var(--warning-color, #ff9800));
        }
        .action-btn.tone-blue.active {
          background: rgba(var(--rgb-blue-color, 33, 150, 243), 0.18);
          color: var(--blue-color, var(--info-color, #2196f3));
        }
        .action-btn.tone-green.active {
          background: rgba(var(--rgb-green-color, 76, 175, 80), 0.18);
          color: var(--green-color, var(--success-color, #4caf50));
        }
        .action-btn.tone-primary.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          color: var(--primary-color, #03a9f4);
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getReducedMotionCss()}
  `;
}
