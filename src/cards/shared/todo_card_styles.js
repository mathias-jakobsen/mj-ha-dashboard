/**
 * Shared persistent shadow DOM stylesheet for `custom:mj-todo-card`.
 */

import {
  HA_FONT_FAMILY,
  getCardEnterCss,
  getDropdownTriggerCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getSkeletonCss,
} from "./card_styles.js";

export function getTodoCardStylesCss() {
  return `
        :host {
          display: block;
          container-type: inline-size;
          font-family: ${HA_FONT_FAMILY};
          color: var(--primary-text-color);
          ${getMotionTokensCss()}
        }
        * {
          box-sizing: border-box;
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getSkeletonCss()}
        ${getNativeRippleSurfaceCss()}
        @keyframes todoCheckPop {
          0% { transform: scale(0.8); }
          55% { transform: scale(1.16); }
          100% { transform: scale(1); }
        }
        @keyframes todoStrikeDraw {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .todo-layout {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .todo-sidebar {
          display: none;
        }
        .todo-main-column {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .todo-mobile-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .todo-mobile-bar-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        ${getDropdownTriggerCss(".list-picker-btn")}
        .list-picker-btn {
          box-shadow: var(--ha-card-box-shadow, none);
          min-height: 38px;
          font-size: 14px;
          min-width: 0;
        }
        .todo-surface-card {
          border-radius: var(--ha-card-border-radius, 16px);
          overflow: clip;
        }
        .todo-items-fade {
          animation: mjFadeIn var(--mj-dur-fast, 140ms) var(--mj-ease-decelerate, ease-out);
        }
        .todo-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 18px 12px;
        }
        .todo-card-title-group {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .todo-card-title {
          font-size: var(--ha-card-header-font-size, 20px);
          font-weight: 500;
          line-height: 1.25;
          letter-spacing: -0.01em;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-scope-chip {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 26px;
          padding: 0 10px;
          border-radius: 999px;
          border: none;
          font-family: ${HA_FONT_FAMILY};
          font-size: 12px;
          font-weight: 500;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          cursor: pointer;
          overflow: hidden;
          --mdc-icon-size: 14px;
        }
        .todo-scope-chip.is-private {
          background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.15);
          color: var(--purple-color, #ab47bc);
        }
        .todo-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .todo-pill-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 38px;
          padding: 0 16px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.22));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
          --mdc-icon-size: 18px;
        }
        .todo-pill-btn ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size, 18px);
          height: var(--mdc-icon-size, 18px);
          flex-shrink: 0;
        }
        .todo-pill-btn:hover:not(:disabled) {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.13);
        }
        .todo-pill-btn.is-icon-only {
          width: 38px;
          padding: 0;
        }
        .todo-pill-btn.is-active {
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .todo-pill-btn.is-primary {
          border-color: transparent;
          background: var(--primary-color, #03a9f4);
          color: var(--text-primary-color, #ffffff);
          font-weight: 600;
        }
        .todo-pill-btn.is-danger {
          border-color: rgba(var(--rgb-error-color, 244, 67, 54), 0.35);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.12);
          color: var(--error-color, #f44336);
          font-weight: 600;
        }
        .todo-pill-btn:disabled {
          opacity: 0.45;
          cursor: default;
          border-color: var(--divider-color, rgba(150, 150, 150, 0.2));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
        }
        .todo-pill-btn:focus-visible,
        .todo-scope-chip:focus-visible,
        .todo-add-btn:focus-visible,
        .todo-check-btn:focus-visible,
        .todo-item-row:focus-visible,
        .todo-sidebar-item:focus-visible,
        .todo-completed-toggle:focus-visible,
        .todo-row-delete:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: -2px;
        }
        .todo-batch-wrap.is-sticky-top {
          position: sticky;
          top: 6px;
          z-index: 25;
          padding: 0 18px 14px;
        }
        .todo-layout.is-page-mode .todo-batch-wrap.is-sticky-top {
          top: calc(var(--mj-top-bar-offset, 8px));
        }
        .todo-batch-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          min-height: 44px;
          padding: 4px 10px;
          border-radius: 22px;
          background: var(--ha-card-background, var(--card-background-color));
          background-image: linear-gradient(
            rgba(var(--rgb-primary-color, 3, 169, 244), 0.11),
            rgba(var(--rgb-primary-color, 3, 169, 244), 0.11)
          );
          border: 1px solid rgba(var(--rgb-primary-color, 3, 169, 244), 0.3);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18), 0 1px 4px rgba(0, 0, 0, 0.08);
        }
        .todo-batch-bar .todo-pill-btn {
          height: 34px;
          padding: 0 13px;
          font-size: 13px;
          line-height: 1;
          --mdc-icon-size: 16px;
        }
        .todo-batch-left,
        .todo-batch-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .todo-batch-count {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-color, #03a9f4);
          white-space: nowrap;
        }
        .todo-add-form {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0 18px 14px;
        }
        .todo-add-details-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
          background: var(--secondary-background-color, rgba(150, 150, 150, 0.08));
          color: var(--secondary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 20px;
          transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        .todo-add-details-btn:hover {
          color: var(--primary-text-color);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.35);
        }
        .todo-add-details-btn:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: -2px;
        }
        .todo-add-input {
          flex: 1;
          min-width: 0;
          height: 44px;
          padding: 0 16px;
          border-radius: 999px;
          border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.24));
          background: var(--secondary-background-color, rgba(150, 150, 150, 0.08));
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 14.5px;
          outline: none;
          transition: border-color 140ms ease, background-color 140ms ease;
        }
        .todo-add-input:focus {
          border-color: var(--primary-color, #03a9f4);
          background: var(--ha-card-background, var(--card-background-color));
        }
        .todo-add-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: none;
          background: var(--primary-color, #03a9f4);
          color: var(--text-primary-color, #ffffff);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 22px;
        }
        .todo-add-btn:disabled {
          opacity: 0.45;
          cursor: default;
        }
        .todo-items-list {
          display: flex;
          flex-direction: column;
        }
        .todo-item-row {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 16px 4px 10px;
          min-height: 52px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.12));
          overflow: hidden;
          transition: background-color 140ms ease, opacity 200ms ease;
        }
        .todo-item-row.is-interactive {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .todo-item-row:has(.todo-check-btn:hover, .todo-row-delete:hover, .todo-drag-handle:hover) > .todo-row-ripple {
          opacity: 0 !important;
        }
        .todo-item-row.is-dragging {
          position: relative;
          z-index: 8;
          background: var(--ha-card-background, var(--card-background-color));
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
          transition: box-shadow 140ms ease;
          pointer-events: none;
        }
        .todo-item-row.is-drag-sibling {
          transition: transform 180ms var(--mj-ease-decelerate, cubic-bezier(0.05, 0.7, 0.1, 1));
        }
        .todo-drag-handle {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 36px;
          margin-right: -6px;
          border-radius: 10px;
          color: var(--secondary-text-color);
          opacity: 0.52;
          cursor: grab;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          transition: opacity 140ms ease, color 140ms ease;
        }
        .todo-drag-handle:hover {
          opacity: 0.92;
          color: var(--primary-text-color);
        }
        .todo-drag-handle:active {
          cursor: grabbing;
        }
        .todo-item-row.is-selected {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
        }
        .todo-item-row.is-completing {
          opacity: 0.55;
          pointer-events: none;
        }
        .todo-item-row.is-completed {
          opacity: 0.72;
        }
        .todo-check-btn {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
          transition: color 140ms ease;
          --mdc-icon-size: 22px;
        }
        .todo-check-btn:hover {
          color: var(--primary-color, #03a9f4);
        }
        .todo-check-btn.is-checked {
          color: var(--primary-color, #03a9f4);
        }
        .todo-check-btn.is-check-pop ha-icon {
          animation: todoCheckPop 260ms cubic-bezier(0.2, 0, 0, 1);
        }
        .todo-row-main {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 3px;
          flex: 1;
          min-width: 0;
          padding: 8px 4px;
          color: inherit;
          text-align: left;
          font-family: ${HA_FONT_FAMILY};
        }
        .todo-row-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 0;
        }
        .todo-row-summary {
          position: relative;
          display: inline-block;
          max-width: 100%;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.35;
          color: var(--primary-text-color);
          word-break: break-word;
        }
        .todo-item-row.is-completing .todo-row-summary {
          color: var(--secondary-text-color);
        }
        .todo-item-row.is-completing .todo-row-summary::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: 52%;
          height: 1.5px;
          background: currentColor;
          transform-origin: left center;
          animation: todoStrikeDraw 220ms cubic-bezier(0.2, 0, 0, 1) forwards;
        }
        .todo-item-row.is-completed .todo-row-summary {
          text-decoration: line-through;
          color: var(--secondary-text-color);
        }
        .todo-row-desc {
          font-size: 12.5px;
          line-height: 1.35;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-due-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 26px;
          padding: 0 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          --mdc-icon-size: 14px;
        }
        .todo-due-pill.tone-today {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .todo-due-pill.tone-overdue {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.15);
          color: var(--error-color, #f44336);
          font-weight: 600;
        }
        .todo-row-delete {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 19px;
        }
        .todo-row-delete:hover {
          color: var(--error-color, #f44336);
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.1);
        }
        .todo-completed-section {
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.025);
        }
        .todo-completed-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 14px 8px 10px;
        }
        .todo-completed-toggle {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          overflow: hidden;
          --mdc-icon-size: 19px;
        }
        .todo-completed-chevron {
          transition: transform 220ms cubic-bezier(0.2, 0, 0, 1);
        }
        .todo-completed-toggle.is-expanded .todo-completed-chevron {
          transform: rotate(180deg);
        }
        .todo-clear-btn {
          opacity: 0;
          transform: translateX(6px) scale(0.96);
          pointer-events: none;
          transition: opacity 180ms cubic-bezier(0.2, 0, 0, 1), transform 180ms cubic-bezier(0.2, 0, 0, 1), background-color 140ms ease, color 140ms ease;
        }
        .todo-clear-btn.is-visible {
          opacity: 1;
          transform: translateX(0) scale(1);
          pointer-events: auto;
        }
        .todo-completed-wrap {
          display: block;
        }
        .todo-completed-wrap[hidden] {
          display: none;
        }
        .todo-show-more-row {
          display: flex;
          justify-content: center;
          padding: 10px 14px 12px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.1));
        }
        .todo-empty-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 32px 20px;
          text-align: center;
          color: var(--secondary-text-color);
          font-size: 14px;
        }
        .todo-empty-box ha-icon {
          --mdc-icon-size: 32px;
          opacity: 0.65;
        }
        .todo-skeleton-card {
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .todo-skeleton-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .todo-skeleton-check {
          width: 22px;
          height: 22px;
          border-radius: 999px;
          flex-shrink: 0;
        }
        .todo-skeleton-text {
          height: 14px;
          border-radius: 999px;
          flex: 1;
        }

        /* Standalone full-page 2-column desktop workspace */
        @container (min-width: 760px) {
          .todo-layout.is-page-mode {
            flex-direction: row;
            align-items: flex-start;
            gap: 16px;
          }
          .todo-layout.is-page-mode .todo-mobile-bar {
            display: none;
          }
          .todo-layout.is-page-mode .todo-sidebar {
            display: flex;
            flex-direction: column;
            width: 280px;
            flex-shrink: 0;
          }
        }
        .todo-sidebar-card {
          display: flex;
          flex-direction: column;
          padding: 12px;
          gap: 10px;
          border-radius: var(--ha-card-border-radius, 16px);
        }
        .todo-sidebar-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .todo-sidebar-group-title {
          padding: 4px 12px 4px;
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .todo-sidebar-item {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          min-height: 44px;
          padding: 8px 12px;
          border-radius: 12px;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
          font-size: 14px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          overflow: hidden;
          transition: background-color 140ms ease, color 140ms ease;
        }
        .todo-sidebar-item:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .todo-sidebar-item.is-active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
        }
        .todo-sidebar-item.is-action {
          color: var(--secondary-text-color);
        }
        .todo-sidebar-item.is-action:hover {
          color: var(--primary-text-color);
        }
        .todo-sidebar-item-left {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .todo-sidebar-item-left ha-icon {
          --mdc-icon-size: 20px;
          flex-shrink: 0;
        }
        .todo-sidebar-item-label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-sidebar-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 24px;
          height: 22px;
          padding: 0 7px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          flex-shrink: 0;
        }
        .todo-sidebar-item.is-active .todo-sidebar-count {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
          color: var(--primary-color, #03a9f4);
        }
        .todo-sidebar-footer {
          padding-top: 8px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.14));
        }
        #todo-mount[hidden],
        #todo-inline-editor-mount[hidden] {
          display: none !important;
        }
        @keyframes todoInlineSlideIn {
          from {
            opacity: 0;
            transform: translate3d(12px, 0, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .todo-inline-editor-shell {
          display: flex;
          flex-direction: column;
          gap: 12px;
          contain: layout style;
          animation: todoInlineSlideIn 160ms var(--mj-ease-decelerate, cubic-bezier(0.05, 0.7, 0.1, 1));
        }
        .todo-inline-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-bottom: 10px;
          border-bottom: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
        }
        .todo-inline-back-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 999px;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
        }
        .todo-inline-back-btn:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: -2px;
        }
        .todo-inline-titles {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 1px;
        }
        .todo-inline-subtitle {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-inline-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .todo-inline-footer {
          padding-top: 12px;
          border-top: 1px solid var(--divider-color, rgba(150, 150, 150, 0.16));
        }
        ${getReducedMotionCss()}
  `;
}
