/**
 * Shared portal stylesheet for custom:mj-navbar-card.
 */

import {
  HA_FONT_FAMILY,
  getDialogHeaderActionCss,
  getImageFadeCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getNativeSliderCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getSoundIndicatorCss,
} from "./card_styles.js";

/**
 * Computes the bottom scroll-clearance spacer height (in pixels) needed to prevent
 * the docked/floating navbar or floating Now Playing mini-player from covering bottom cards
 * across mobile, fold, tablet, and desktop form factors.
 *
 * @param {{ isDesktop: boolean, desktopPosition?: string, mobileMode?: string, hasMediaOverlay?: boolean }} params
 * @returns {number} Spacer height in pixels.
 */
export function computeNavbarSpacerHeight({
  isDesktop = false,
  desktopPosition = "top",
  mobileMode = "docked",
  hasMediaOverlay = false,
} = {}) {
  if (!isDesktop) {
    const baseHeight = mobileMode === "floating" ? 96 : 90;
    return baseHeight + (hasMediaOverlay ? 94 : 0);
  }
  const desktopMediaClearance = hasMediaOverlay ? 96 : 0;
  if (desktopPosition === "bottom") {
    return 84 + desktopMediaClearance;
  }
  return desktopMediaClearance;
}

export function getNavbarPortalStylesCss() {
  return `
        :host {
          all: initial;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getImageFadeCss("img.media-art")}
        ${getSoundIndicatorCss()}
        .media-pill {
          position: fixed;
          pointer-events: auto;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          height: 76px;
          padding: 12px 16px;
          border-radius: 22px;
          overflow: hidden;
          z-index: 6;
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.14) 0%, rgba(76, 175, 80, 0.03) 52%, transparent 100%),
            color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 95%, transparent);
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(76, 175, 80, 0.28);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14), 0 1px 4px rgba(0, 0, 0, 0.08);
          cursor: pointer;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          transition: transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 180ms ease, border-color 140ms ease, left 180ms ease, width 180ms ease;
        }
        ${getNativeRippleSurfaceCss(".media-pill", { hoverOpacity: "0.04", pressedOpacity: "0.1", includePosition: false })}
        .media-pill:has(button:hover, button:active) > ha-ripple {
          opacity: 0;
        }
        .media-pill.swipe-ready {
          border-color: rgba(76, 175, 80, 0.78);
          box-shadow: 0 6px 20px rgba(76, 175, 80, 0.22);
        }
        .media-btn.media-btn-minimize {
          display: none;
          width: 30px;
          height: 30px;
          background: transparent;
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
        }
        @media (hover: hover) and (pointer: fine) {
          .media-btn.media-btn-minimize {
            display: inline-flex;
          }
        }
        .media-swipe-hint {
          position: fixed;
          box-sizing: border-box;
          height: 76px;
          padding: 0 16px;
          border-radius: 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          pointer-events: none;
          z-index: 4;
          opacity: 0;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 72%, transparent);
          border: 1px dashed rgba(127, 127, 127, 0.34);
          color: var(--secondary-text-color);
          font-size: 13px;
          font-weight: 600;
          --mdc-icon-size: 18px;
          transition: opacity 140ms ease, background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        .media-swipe-hint.media-mobile-docked {
          bottom: max(96px, calc(86px + env(safe-area-inset-bottom, 0px)));
        }
        .media-swipe-hint.media-mobile-floating {
          bottom: max(102px, calc(92px + env(safe-area-inset-bottom, 0px)));
        }
        .media-swipe-hint.is-active {
          opacity: 1;
        }
        .media-swipe-hint.swipe-ready {
          background: rgba(76, 175, 80, 0.18);
          border: 1px solid rgba(76, 175, 80, 0.62);
          color: #4caf50;
        }
        .swipe-hint-side,
        .swipe-hint-down {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          opacity: 0;
          max-width: 65%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: opacity 120ms ease, transform 140ms ease;
        }
        .swipe-hint-side span,
        .swipe-hint-down span {
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .swipe-hint-down {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }
        .media-swipe-hint.dir-right .swipe-hint-left,
        .media-swipe-hint.dir-left .swipe-hint-right,
        .media-swipe-hint.dir-down .swipe-hint-down {
          opacity: 1;
        }
        .media-swipe-hint.swipe-ready.dir-right .swipe-hint-left,
        .media-swipe-hint.swipe-ready.dir-left .swipe-hint-right {
          transform: scale(1.04);
        }
        .media-swipe-hint.swipe-ready.dir-down .swipe-hint-down {
          transform: translateX(-50%) scale(1.05);
        }
        .media-pill.media-volume-open {
          cursor: ew-resize;
          gap: 12px;
          touch-action: none;
        }
        .media-pill.media-volume-open.is-dragging-volume {
          border-color: rgba(76, 175, 80, 0.72);
        }
        .volume-wash-fill {
          position: absolute;
          top: 0;
          left: 0;
          bottom: 0;
          width: var(--vol-pct, 0%);
          background: linear-gradient(90deg, rgba(76, 175, 80, 0.16) 0%, rgba(76, 175, 80, 0.3) 100%);
          border-right: 2px solid rgba(76, 175, 80, 0.65);
          pointer-events: none;
          z-index: 0;
          transition: width 80ms linear;
        }
        .media-pill.is-dragging-volume .volume-wash-fill {
          transition: none;
        }
        .volume-hairline {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.14);
          pointer-events: none;
          z-index: 1;
        }
        .volume-hairline-fill {
          height: 100%;
          width: var(--vol-pct, 0%);
          background: var(--green-color, #4caf50);
          border-radius: 0 2px 2px 0;
          transition: width 80ms linear;
        }
        .media-pill.is-dragging-volume .volume-hairline-fill {
          transition: none;
        }
        .volume-pill-control {
          position: relative;
          z-index: 2;
          touch-action: none;
        }
        .volume-wash-meta {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex: 1;
          min-width: 0;
          pointer-events: none;
        }
        .volume-pct-pill {
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.22);
          color: var(--green-color, #4caf50);
          font-variant-numeric: tabular-nums;
          flex-shrink: 0;
          transition: transform 110ms ease, background-color 110ms ease;
        }
        .media-pill.is-dragging-volume .volume-pct-pill {
          transform: scale(1.08);
          background: rgba(76, 175, 80, 0.32);
        }
        .media-pill.media-paused {
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 94%, transparent);
          border-color: var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.28)));
        }
        .media-pill.media-paused .media-art,
        .media-pill.media-paused .media-icon {
          opacity: 0.78;
        }
        .mj-spin {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: var(--success-color, var(--green-color, #4caf50));
          box-sizing: border-box;
          animation: mjSpin 750ms linear infinite;
        }
        .mj-spin-sm {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          border: 2px solid rgba(76, 175, 80, 0.28);
          border-top-color: var(--success-color, var(--green-color, #4caf50));
          box-sizing: border-box;
          animation: mjSpin 720ms linear infinite;
        }
        .media-pill.slide-in-right {
          animation: mjSlideInRight 240ms cubic-bezier(0.18, 0.9, 0.25, 1);
        }
        .media-pill.slide-in-left {
          animation: mjSlideInLeft 240ms cubic-bezier(0.18, 0.9, 0.25, 1);
        }
        .media-pill.pill-expand-in {
          animation: mjPillExpandIn 250ms cubic-bezier(0.18, 0.9, 0.25, 1);
        }
        .media-pill.pill-appear-in {
          animation: mjPillAppearIn 340ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .media-pill.pill-exit-out {
          pointer-events: none;
          animation: mjPillExitOut 240ms cubic-bezier(0.4, 0, 0.6, 1) forwards;
        }
        .media-group-drawer.drawer-pop-in {
          transform-origin: bottom center;
          animation: mjDrawerPopIn 230ms cubic-bezier(0.2, 0.95, 0.3, 1.04);
        }
        .media-group-drawer.drawer-pop-out {
          transform-origin: bottom center;
          pointer-events: none;
          animation: mjDrawerPopOut 175ms cubic-bezier(0.4, 0, 0.8, 0.6) forwards;
        }
        @keyframes mjSlideInRight {
          from { opacity: 0; transform: translate3d(84px, 0, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes mjSlideInLeft {
          from { opacity: 0; transform: translate3d(-84px, 0, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes mjPillExpandIn {
          from { opacity: 0; transform: translate3d(28px, 22px, 0) scale(0.84); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjPillAppearIn {
          from { opacity: 0; transform: translate3d(0, 30px, 0) scale(0.94); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjPillExitOut {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 22px, 0) scale(0.95); }
        }
        @keyframes mjDrawerPopIn {
          from { opacity: 0; transform: translate3d(0, 16px, 0) scale(0.94); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes mjDrawerPopOut {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.94); }
        }
        .media-fab.fab-pop-in {
          animation: mjFabPopIn 280ms cubic-bezier(0.18, 0.95, 0.3, 1.15);
        }
        .media-fab.fab-exit-out {
          pointer-events: none;
          animation: mjFabExitOut 220ms cubic-bezier(0.4, 0, 0.7, 0.2) forwards;
        }
        @keyframes mjFabPopIn {
          from { opacity: 0; transform: scale(0.45) translateY(-10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes mjFabExitOut {
          from { opacity: 1; transform: scale(1) translateY(0); }
          to { opacity: 0; transform: scale(0.45) translateY(12px); }
        }
        .group-peer-row.is-pending {
          border-color: rgba(var(--rgb-green-color, 76, 175, 80), 0.42);
        }
        ${getNativeSliderCss({
          defaultHeight: "36px",
          compactHeight: "34px",
        })}
        .mj-slider-track {
          flex: none;
          width: 100%;
        }
        .mj-slider-track.group-vol-slider {
          flex: 1;
          width: auto;
          --mj-slider-height: 36px;
          touch-action: none;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .media-progress-indeterminate {
          height: 100%;
          width: 38%;
          background: var(--green-color, var(--success-color, #4caf50));
          border-radius: 2px;
          animation: mjIndeterminateBar 1.2s ease-in-out infinite;
        }
        .media-pill.media-mobile-docked {
          bottom: max(96px, calc(86px + env(safe-area-inset-bottom, 0px)));
        }
        .media-pill.media-mobile-floating {
          bottom: max(102px, calc(92px + env(safe-area-inset-bottom, 0px)));
        }
        .media-art-slot {
          display: inline-flex;
          flex-shrink: 0;
        }
        .media-art {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.14);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.24);
        }
        .media-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(76, 175, 80, 0.18);
          color: #4caf50;
          --mdc-icon-size: 26px;
        }
        .media-icon-compact {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          --mdc-icon-size: 19px;
        }
        .media-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .media-title-row {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .media-title {
          font-size: 15px;
          font-weight: 600;
          line-height: 1.24;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .media-switcher {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: 1px solid rgba(76, 175, 80, 0.34);
          background: rgba(76, 175, 80, 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.25;
          height: 22px;
          padding: 0 5px 0 8px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 2px;
          flex-shrink: 0;
          cursor: pointer;
          pointer-events: auto;
          --mdc-icon-size: 14px;
          --mj-ripple-color: var(--success-color, var(--green-color, #4caf50));
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".media-switcher", { hoverOpacity: "0.1", pressedOpacity: "0.18", includePosition: false })}
        .media-switcher-chevron {
          transition: transform 140ms ease;
        }
        .media-switcher.is-open .media-switcher-chevron {
          transform: rotate(180deg);
        }
        .media-subtitle {
          font-size: 13px;
          line-height: 1.22;
          color: var(--secondary-text-color, #9e9e9e);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .media-controls {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .media-btn {
          position: relative;
          appearance: none;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(127, 127, 127, 0.16);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 21px;
          flex-shrink: 0;
          -webkit-tap-highlight-color: transparent;
          transition:
            background-color 160ms var(--mj-ease-standard, ease),
            color 160ms var(--mj-ease-standard, ease),
            transform 90ms ease;
        }
        .media-btn-sm {
          width: 34px;
          height: 34px;
          --mdc-icon-size: 18px;
        }
        .media-btn-primary {
          width: 44px;
          height: 44px;
          background: rgba(76, 175, 80, 0.22);
          color: var(--success-color, var(--green-color, #4caf50));
          --mdc-icon-size: 24px;
          --mj-ripple-color: var(--success-color, var(--green-color, #4caf50));
        }
        .media-btn-active {
          background: rgba(76, 175, 80, 0.24);
          color: var(--success-color, var(--green-color, #4caf50));
          --mj-ripple-color: var(--success-color, var(--green-color, #4caf50));
        }
        .media-btn-muted {
          background: rgba(244, 67, 54, 0.2);
          color: var(--error-color, #ef5350);
          --mj-ripple-color: var(--error-color, #ef5350);
        }
        .btn-mini-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          background: var(--success-color, var(--green-color, #4caf50));
          color: var(--text-primary-color, #ffffff);
          font-size: 10px;
          font-weight: 800;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
          pointer-events: none;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.32);
        }
        ${getNativeRippleSurfaceCss(".media-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .media-btn.media-btn-badged {
          overflow: visible;
        }
        .media-btn-ripple-layer {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          overflow: hidden;
        }
        ${getNativeRippleSurfaceCss(".media-btn-ripple-layer", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .media-btn.media-btn-badged > ha-icon {
          position: relative;
          z-index: 1;
          pointer-events: none;
        }
        ${getNativeRippleSurfaceCss(".media-fab", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .media-btn:active,
        .media-fab:active {
          transform: scale(0.92);
        }
        .media-fab {
          position: fixed;
          pointer-events: auto;
          appearance: none;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 1px solid rgba(76, 175, 80, 0.38);
          background:
            radial-gradient(circle at 30% 30%, rgba(76, 175, 80, 0.26), rgba(76, 175, 80, 0.08) 70%),
            color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 95%, transparent);
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
          color: var(--success-color, var(--green-color, #4caf50));
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 24px;
          -webkit-tap-highlight-color: transparent;
          transition: transform 140ms ease, box-shadow 140ms ease;
        }
        @media (max-width: 480px) {
          .media-pill {
            height: 68px;
            padding: 10px 12px;
            gap: 8px;
          }
          .media-art,
          .media-icon {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            --mdc-icon-size: 22px;
          }
          .media-title {
            font-size: 14px;
          }
          .media-subtitle {
            font-size: 12px;
          }
          .media-switcher {
            height: 20px;
            font-size: 10.5px;
            padding: 0 4px 0 6px;
            --mdc-icon-size: 13px;
          }
          .media-controls {
            gap: 5px;
          }
          .media-btn {
            width: 35px;
            height: 35px;
            --mdc-icon-size: 19px;
          }
          .media-btn-primary {
            width: 40px;
            height: 40px;
            --mdc-icon-size: 22px;
          }
        }
        @media (max-width: 360px) {
          .media-pill {
            padding: 8px 10px;
            gap: 6px;
          }
          .media-art,
          .media-icon {
            width: 38px;
            height: 38px;
            border-radius: 10px;
            --mdc-icon-size: 20px;
          }
          .media-controls {
            gap: 3px;
          }
          .media-btn {
            width: 32px;
            height: 32px;
            --mdc-icon-size: 18px;
          }
          .media-btn-primary {
            width: 36px;
            height: 36px;
            --mdc-icon-size: 20px;
          }
          .mobile-floating .nav-btn {
            min-width: 48px;
            padding: 4px 6px;
          }
        }
        .media-fab.media-mobile-docked {
          bottom: max(96px, calc(86px + env(safe-area-inset-bottom, 0px)));
        }
        .media-fab.media-mobile-floating {
          bottom: max(102px, calc(92px + env(safe-area-inset-bottom, 0px)));
        }
        .media-fab-dot {
          position: absolute;
          top: 9px;
          right: 9px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4caf50;
          box-shadow: 0 0 6px rgba(76, 175, 80, 0.75);
          animation: mjPulse 2s ease-in-out infinite;
        }
        .media-fab-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          background: #4caf50;
          color: var(--text-primary-color, #ffffff);
          font-size: 10.5px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.32);
        }
        @keyframes mjPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.82); }
        }
        .media-group-drawer {
          position: fixed;
          pointer-events: auto;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 18px;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 96%, transparent);
          -webkit-backdrop-filter: blur(14px);
          backdrop-filter: blur(14px);
          border: 1px solid rgba(76, 175, 80, 0.28);
          box-shadow: 0 10px 32px rgba(0, 0, 0, 0.38);
          z-index: 7;
        }
        .media-group-drawer.media-mobile-docked {
          bottom: max(180px, calc(170px + env(safe-area-inset-bottom, 0px)));
        }
        .media-group-drawer.media-mobile-floating {
          bottom: max(186px, calc(176px + env(safe-area-inset-bottom, 0px)));
        }
        .group-drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .group-drawer-title {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          --mdc-icon-size: 18px;
        }
        .group-drawer-title ha-icon {
          color: var(--success-color, var(--green-color, #4caf50));
        }
        .group-count-pill {
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--success-color, var(--green-color, #4caf50));
        }
        .group-peer-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: max(140px, min(52vh, calc(100vh - 316px - env(safe-area-inset-bottom, 0px))));
          max-height: max(140px, min(52dvh, calc(100dvh - 316px - env(safe-area-inset-bottom, 0px))));
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
        }
        .media-group-drawer.media-desktop .group-peer-list {
          max-height: max(180px, min(68vh, calc(100vh - 244px)));
          max-height: max(180px, min(68dvh, calc(100dvh - 244px)));
        }
        .group-peer-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 7px 9px;
          border-radius: 12px;
          background: rgba(127, 127, 127, 0.08);
          border: 1px solid transparent;
        }
        .group-peer-row.is-member {
          background: rgba(76, 175, 80, 0.1);
          border-color: rgba(76, 175, 80, 0.22);
        }
        .group-peer-toggle {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color);
          -webkit-tap-highlight-color: transparent;
        }
        .group-peer-toggle:disabled {
          cursor: default;
        }
        .group-check {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: rgba(127, 127, 127, 0.18);
          color: var(--secondary-text-color, #9e9e9e);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 16px;
        }
        .group-check ha-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--mdc-icon-size);
          height: var(--mdc-icon-size);
          line-height: 0;
        }
        .group-check.checked {
          background: #4caf50;
          color: var(--text-primary-color, #ffffff);
        }
        .group-peer-name {
          font-size: 12.5px;
          font-weight: 500;
          flex: 1;
          min-width: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .group-leader-tag {
          font-size: 10px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 999px;
          background: rgba(76, 175, 80, 0.2);
          color: var(--success-color, var(--green-color, #4caf50));
          flex-shrink: 0;
        }
        .group-peer-vol {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .group-vol-pct {
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color, #9e9e9e);
          font-variant-numeric: tabular-nums;
          min-width: 30px;
          text-align: right;
        }
        .media-progress {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          background: rgba(76, 175, 80, 0.16);
          pointer-events: none;
        }
        .media-progress-fill {
          height: 100%;
          background: #4caf50;
          border-radius: 0 2px 2px 0;
          transition: width 600ms linear;
        }
        .volume-device {
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .nav-shell {
          position: fixed;
          pointer-events: auto;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-around;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 93%, transparent);
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.18);
          transition: left 180ms ease, width 180ms ease;
        }
        .nav-shell.mobile-docked {
          bottom: 0;
          border-left: none;
          border-right: none;
          border-bottom: none;
          border-radius: 0;
          padding: 8px 6px max(22px, calc(12px + env(safe-area-inset-bottom, 0px)));
          gap: 2px;
        }
        .nav-shell.mobile-floating {
          bottom: max(16px, calc(10px + env(safe-area-inset-bottom, 0px)));
          border-radius: 999px;
          padding: 6px 10px;
          gap: 4px;
          width: auto;
        }
        .nav-shell.desktop-top {
          height: 40px;
          border-radius: 999px;
          padding: 3px;
          gap: 2px;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 84%, transparent);
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
          transition: none;
        }
        .nav-shell.desktop-bottom {
          bottom: 16px;
          border-radius: 999px;
          padding: 6px 12px;
          gap: 6px;
        }
        .nav-shell.desktop-rail {
          top: 50%;
          transform: translateY(-50%);
          flex-direction: column;
          width: 72px;
          padding: 10px 6px;
          gap: 6px;
          border-radius: 22px;
        }
        .nav-active-indicator {
          position: absolute;
          top: 0;
          left: 0;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          pointer-events: none;
          z-index: 0;
          opacity: 0;
          transition:
            transform 260ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            width 260ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            height 260ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
            opacity 140ms ease;
        }
        .nav-active-indicator.is-visible {
          opacity: 1;
        }
        .nav-active-indicator.no-anim {
          transition: none !important;
        }
        .nav-btn {
          position: relative;
          z-index: 1;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color, #9e9e9e);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          padding: 4px 6px;
          min-width: 56px;
          flex: 1 1 0;
          border-radius: 14px;
          cursor: pointer;
          font-family: inherit;
          -webkit-tap-highlight-color: transparent;
          transition: color 140ms ease, transform 90ms ease;
        }
        .desktop-top .nav-btn {
          position: relative;
          overflow: hidden;
          flex: 0 0 auto;
          flex-direction: row;
          gap: 6px;
          height: 34px;
          min-width: 0;
          padding: 0 13px;
          border-radius: 999px;
          transition: color 140ms ease, background-color 160ms ease, transform 90ms ease;
        }
        ${getNativeRippleSurfaceCss(".desktop-top .nav-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .desktop-top .nav-btn.selected {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        .desktop-top.has-sliding-indicator .nav-btn.selected {
          background: transparent;
        }
        .desktop-top.desktop-top-compact .nav-btn {
          width: 38px;
          padding: 0;
          gap: 0;
        }
        .desktop-rail .nav-btn {
          flex: 0 0 auto;
          width: 60px;
          min-width: 60px;
          padding: 6px 2px;
        }
        .mobile-floating .nav-btn,
        .desktop-bottom .nav-btn {
          flex: 0 0 auto;
          min-width: 58px;
          padding: 4px 10px;
        }
        .nav-btn:active {
          transform: scale(0.94);
        }
        .nav-btn.selected {
          color: var(--primary-color, #03a9f4);
        }
        .icon-pill {
          position: relative;
          overflow: hidden;
          width: 48px;
          height: 30px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: background-color 180ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1)), transform 160ms var(--mj-ease-decelerate, ease-out);
        }
        .icon-pill ha-icon {
          transition: transform 180ms var(--mj-ease-decelerate, ease-out);
        }
        .nav-btn.selected .icon-pill ha-icon {
          transform: scale(1.06);
        }
        ${getNativeRippleSurfaceCss(".icon-pill", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .desktop-top .icon-pill {
          width: 20px;
          height: 20px;
          border-radius: 0;
          overflow: visible;
          background: transparent;
        }
        .desktop-top .nav-btn.selected .icon-pill {
          background: transparent;
        }
        .desktop-top .icon-pill ha-icon {
          --mdc-icon-size: 19px;
        }
        .desktop-top .badge-dot {
          top: -2px;
          right: -3px;
          box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 84%, transparent);
        }
        .desktop-top .nav-label {
          font-size: 13px;
          line-height: 1;
          max-width: 112px;
        }
        .desktop-rail .icon-pill {
          width: 44px;
          height: 30px;
        }
        .nav-btn.selected .icon-pill {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        .has-sliding-indicator .nav-btn.selected .icon-pill {
          background: transparent;
        }
        .icon-pill ha-icon {
          --mdc-icon-size: 22px;
        }
        .badge-dot {
          position: absolute;
          top: 3px;
          right: 10px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        ${getReducedMotionCss()}
        .nav-label {
          font-size: 11px;
          font-weight: 500;
          line-height: 1.1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 68px;
        }
        .nav-btn.selected .nav-label {
          font-weight: 600;
        }
        #mj-navbar-customizer-layer {
          pointer-events: auto;
        }
        #mj-navbar-customizer-layer ha-adaptive-dialog,
        #mj-navbar-customizer-layer ha-dialog {
          pointer-events: auto;
          --ha-dialog-max-width: 460px;
          --ha-bottom-sheet-height: 86dvh;
          --ha-bottom-sheet-max-height: 92dvh;
          --dialog-content-padding: 8px 18px max(24px, calc(18px + env(safe-area-inset-bottom, 0px)));
        }
        .dialog-header-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding-right: 12px;
        }
        ${getDialogHeaderActionCss()}
        .nav-customizer-backdrop {
          position: fixed;
          inset: 0;
          z-index: 20;
          background: rgba(0, 0, 0, 0.48);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          pointer-events: auto;
          box-sizing: border-box;
        }
        .nav-customizer-dialog {
          width: min(440px, 100%);
          max-height: min(82dvh, 640px);
          background: var(--ha-card-background, var(--card-background-color, #fff));
          color: var(--primary-text-color);
          border-radius: 20px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-sizing: border-box;
        }
        .nav-cust-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 14px 16px 10px;
          border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.16));
        }
        .nav-cust-title {
          font-size: 18px;
          font-weight: 500;
        }
        .nav-cust-body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 4px 16px max(20px, env(safe-area-inset-bottom, 0px));
          box-sizing: border-box;
          color: var(--primary-text-color);
          font-family: ${HA_FONT_FAMILY};
        }
        .nav-customizer-dialog .nav-cust-body {
          padding: 12px 16px 20px;
          overflow-y: auto;
        }
        .nav-cust-hint {
          font-size: 13px;
          color: var(--secondary-text-color);
          line-height: 1.4;
        }
        .nav-cust-section-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 2px;
        }
        .nav-cust-section-title {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: var(--secondary-text-color);
          padding-left: 2px;
        }
        .nav-cust-counter {
          font-size: 11.5px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.13);
          color: var(--primary-color, #03a9f4);
          font-variant-numeric: tabular-nums;
        }
        .nav-cust-list,
        .nav-cust-sortable {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .nav-cust-sortable {
          position: relative;
        }
        .nav-cust-row {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-height: 54px;
          padding: 6px 10px;
          box-sizing: border-box;
          border-radius: 14px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.045);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.16)));
          color: var(--primary-text-color);
          font-family: inherit;
        }
        .nav-cust-row.is-draggable {
          cursor: grab;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
        }
        .nav-cust-row.is-dragging-source {
          opacity: 0.25;
          border: 1.5px dashed var(--primary-color, #03a9f4);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
        }
        .nav-cust-drag-ghost {
          position: fixed;
          left: 0;
          top: 0;
          z-index: 10002;
          pointer-events: none;
          margin: 0;
          background: var(--ha-card-background, var(--card-background-color, var(--primary-background-color)));
          border: 1.5px solid var(--primary-color, #03a9f4);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
          opacity: 0.96;
        }
        .nav-cust-drag-handle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 22px;
          height: 32px;
          margin-right: -4px;
          color: var(--secondary-text-color);
          opacity: 0.7;
          cursor: grab;
          touch-action: none;
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        @media (pointer: coarse) {
          .nav-cust-drag-handle {
            width: 30px;
            height: 40px;
            margin-left: 0;
          }
        }
        .nav-cust-row.is-add-row {
          appearance: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: transform 90ms ease;
        }
        .nav-cust-row.is-add-row:disabled {
          opacity: 0.45;
          cursor: default;
          pointer-events: none;
        }
        ${getNativeRippleSurfaceCss(".nav-cust-row.is-add-row", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        .nav-cust-row.is-add-row:active:not(:disabled) {
          transform: scale(0.985);
        }
        .nav-cust-add-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 28px;
          padding: 0 10px 0 8px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          line-height: 1;
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          --mdc-icon-size: 15px;
          flex-shrink: 0;
        }
        .nav-cust-row.is-locked {
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.025);
          border-style: dashed;
        }
        .nav-cust-row-left {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          flex: 1 1 auto;
          font-size: 14px;
          font-weight: 500;
        }
        .nav-cust-row-label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
        }
        .nav-cust-icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          line-height: 0;
          --mdc-icon-size: 19px;
        }
        .nav-cust-icon-badge ha-icon,
        .nav-cust-pill ha-icon,
        .nav-cust-add-pill ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 0;
        }
        .nav-cust-row-actions {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        .nav-cust-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 24px;
          padding: 0 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.09);
          color: var(--secondary-text-color);
          --mdc-icon-size: 12px;
        }
        .nav-cust-icon-btn {
          position: relative;
          overflow: hidden;
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          color: var(--primary-text-color);
          width: 34px;
          height: 34px;
          padding: 0;
          line-height: 0;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 18px;
          transition: transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .nav-cust-icon-btn ha-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        ${getNativeRippleSurfaceCss(".nav-cust-icon-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
        .nav-cust-icon-btn:active:not(:disabled) {
          transform: scale(0.92);
        }
        .nav-cust-icon-btn:disabled {
          opacity: 0.32;
          cursor: default;
          pointer-events: none;
        }
        .nav-cust-icon-btn.primary {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
          color: var(--primary-color, #03a9f4);
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        #mj-navbar-nav-layer .nav-shell:not(.desktop-top) {
          transition:
            left 180ms ease,
            width 180ms ease,
            opacity 260ms ease 50ms,
            translate 320ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)) 50ms;
        }
        #mj-navbar-nav-layer.is-edit-mode-suppressed .nav-shell:not(.desktop-top) {
          opacity: 0;
          translate: 0 32px;
          pointer-events: none !important;
          transition:
            left 180ms ease,
            width 180ms ease,
            opacity 220ms ease,
            translate 280ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1));
        }
        #mj-navbar-media-layer .media-pill,
        #mj-navbar-media-layer .media-fab {
          transition:
            transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1),
            opacity 260ms ease 50ms,
            translate 320ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)) 50ms,
            border-color 140ms ease,
            left 180ms ease,
            width 180ms ease;
        }
        #mj-navbar-media-layer.is-edit-mode-suppressed .media-pill,
        #mj-navbar-media-layer.is-edit-mode-suppressed .media-fab,
        #mj-navbar-media-layer.is-edit-mode-suppressed .media-swipe-hint {
          opacity: 0 !important;
          translate: 0 32px;
          pointer-events: none !important;
          transition:
            transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1),
            opacity 220ms ease,
            translate 280ms var(--mj-ease-decelerate, cubic-bezier(0.22, 1, 0.36, 1)),
            border-color 140ms ease,
            left 180ms ease,
            width 180ms ease;
        }
        #mj-navbar-nav-layer.is-edit-mode-suppressed *,
        #mj-navbar-media-layer.is-edit-mode-suppressed * {
          pointer-events: none !important;
        }
        @media (prefers-reduced-motion: reduce) {
          #mj-navbar-nav-layer .nav-shell:not(.desktop-top),
          #mj-navbar-media-layer .media-pill,
          #mj-navbar-media-layer .media-fab {
            transition: none !important;
          }
        }
  `;
}
