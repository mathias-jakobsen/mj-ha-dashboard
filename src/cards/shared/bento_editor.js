/**
 * Shared visual on-page Edit Mode engine for Home ("Right now" + "Header chips")
 * and More ("Explore") Bento grids and chip strips.
 *
 * Provides:
 * - Global edit-mode scope coordinator (`"home"` | `"explore"` | `null`) with
 *   Escape / browser Back / view navigation cleanup.
 * - Pure, unit-testable reorder & spatial corner-resize geometry helpers.
 * - Native Plus Edit Mode CSS (Light & Dark theme safe, native filter-chip toolbar,
 *   non-overlapping top-right frosted controls, clean inline chip controls,
 *   iOS 18-inspired curved bottom-right corner resize grip with elastic preview frame).
 * - Hybrid pointer drag-and-drop with live FLIP sibling reflow + smooth corner resize.
 */

import {
  DIALOG_CONTENT_PADDING,
  HA_FONT_FAMILY,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
} from "./card_styles.js";
import {
  computeReorderedKeys,
  computeSnappedBentoSize,
  mergeVisibleOrderPreservingUnlisted,
  resolveDropTargetKey,
  resolveVerticalListDropTargetIndex,
  shouldAllowGridSwap,
} from "./bento_editor_geometry.js";
import {
  getBentoEditorCss,
  getChipEditTriggerCss,
  getFloatingEditDockCss,
} from "./bento_editor_styles.js";
import {
  animateEditModeTransition,
  captureEditElementsRects,
  captureItemRects,
  collectCurrentVisibleOrder,
  createFixedPositioner,
  createFloatingGhost,
  findScrollableAncestor,
  playFlipTransition,
  reorderDomElement,
} from "./bento_editor_flip.js";

export {
  animateEditModeTransition,
  captureEditElementsRects,
  computeReorderedKeys,
  computeSnappedBentoSize,
  findScrollableAncestor,
  getBentoEditorCss,
  getChipEditTriggerCss,
  mergeVisibleOrderPreservingUnlisted,
  resolveDropTargetKey,
  resolveVerticalListDropTargetIndex,
  shouldAllowGridSwap,
};
import {
  BENTO_VALID_PACKING_MODES,
  BENTO_VALID_SIZES,
  normalizeBentoPackingMode,
  normalizeBentoSize,
} from "./bento_widgets.js";
import {
  flushPendingUserDataSync,
  isPrefsSyncedToUser,
  togglePrefsSyncScope,
} from "./dashboard_prefs_sync.js";
import { createAdaptiveDialogSession } from "./dialog_host.js";
import {
  consumeHistoryEntryWithBack,
  copyThemeVars,
  detectNativeDialogTag,
  escapeHtml,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  prefersReducedMotion,
  setNavigationGuard,
  syncSegmentedTabIndicator,
  triggerHaptic,
} from "./ui_helpers.js";

export const EDIT_MODE_EVENT_NAME = "mj-home-edit-mode-changed";
export const TOUCH_DRAG_HOLD_DELAY_MS = 450;
export const TOUCH_HOLD_CANCEL_DISTANCE_PX = 8;
export const HANDLE_DRAG_START_DISTANCE_PX = 4;
export const MOUSE_DRAG_START_DISTANCE_PX = 6;
export const TOUCH_EDGE_SWIPE_GUARD_PX = 28;
export const TOUCH_HANDLE_EDGE_GUARD_PX = 20;

/**
 * Returns true when a touch starts inside the OS left/right edge-swipe navigation margin
 * so Android/iOS back gestures always take precedence over Edit Mode drag or resize.
 *
 * @param {number} clientX - Viewport touch X coordinate.
 * @param {number} viewportWidth - Current viewport width (`window.innerWidth`).
 * @param {number} [edgeInsetPx=TOUCH_EDGE_SWIPE_GUARD_PX] - Edge inset in CSS pixels.
 * @returns {boolean}
 */
export function isTouchInViewportEdgeZone(
  clientX,
  viewportWidth,
  edgeInsetPx = TOUCH_EDGE_SWIPE_GUARD_PX
) {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(edgeInsetPx) ||
    edgeInsetPx <= 0 ||
    viewportWidth <= edgeInsetPx * 2
  ) {
    return false;
  }
  return clientX <= edgeInsetPx || clientX >= viewportWidth - edgeInsetPx;
}

const EDITOR_TRANSLATIONS = {
  en: {
    "toolbar.bento": "Bento",
    "toolbar.compact": "Compact",
    "toolbar.packing_label": "Grid packing",
    "toolbar.packing_off": "Off",
    "toolbar.packing_off_desc": "Keep exact order and tile sizes",
    "toolbar.packing_smart": "Dense",
    "toolbar.packing_smart_desc": "Fill gaps using Auto-sized tiles only",
    "toolbar.packing_strict": "Gap-free",
    "toolbar.packing_strict_desc": "Fill all gaps, including locked tiles if needed",
    "toolbar.scenes": "Scenes",
    "toolbar.standby": "Inactive",
    "toolbar.add": "Add",
    "toolbar.add_chips": "Add header chips",
    "toolbar.edit_chips": "Edit header chips",
    "toolbar.sync_user": "Synced",
    "toolbar.sync_device": "This device",
    "toolbar.sync_user_tooltip":
      "Synced to your Home Assistant account across devices. Tap to switch to this device only.",
    "toolbar.sync_device_tooltip":
      "Saved only on this device. Tap to sync across devices with your Home Assistant account.",
    "toolbar.undo": "Undo",
    "toolbar.reset": "Reset to defaults",
    "toolbar.done": "Save",
    "unsaved.title": "Unsaved layout changes",
    "unsaved.body": "You have modified your layout while editing. Do you want to save or discard your changes?",
    "unsaved.keep_editing": "Keep editing",
    "unsaved.discard": "Discard changes",
    "unsaved.save": "Save changes",
    "tile.when_active": "When active",
    "tile.demo_badge": "Demo · When active",
    "tile.hide": "Hide {name}",
    "tile.remove": "Remove {name}",
    "tile.edit": "Edit {name}",
    "tile.drag": "Drag to reorder {name}",
    "tile.resize": "Drag to resize {name}",
    "tile.size_label": "Tile size",
    "empty.tiles": "All tiles are hidden. Tap Add to restore tiles.",
    "size.auto": "Auto",
    "size.1x1": "1×1",
    "size.2x1": "2×1",
    "size.1x2": "1×2",
    "size.2x2": "2×2",
  },
  da: {
    "toolbar.bento": "Bento",
    "toolbar.compact": "Kompakt",
    "toolbar.packing_label": "Grid-pakning",
    "toolbar.packing_off": "Fra",
    "toolbar.packing_off_desc": "Behold præcis rækkefølge og størrelser",
    "toolbar.packing_smart": "Tæt",
    "toolbar.packing_smart_desc": "Udfyld huller kun med Auto-fliser",
    "toolbar.packing_strict": "Altid hulfri",
    "toolbar.packing_strict_desc": "Udfyld alle huller, også låste fliser ved behov",
    "toolbar.scenes": "Scener",
    "toolbar.standby": "Inaktive",
    "toolbar.add": "Tilføj",
    "toolbar.add_chips": "Tilføj top-chips",
    "toolbar.edit_chips": "Redigér top-chips",
    "toolbar.sync_user": "Synkroniseret",
    "toolbar.sync_device": "Denne enhed",
    "toolbar.sync_user_tooltip":
      "Synkroniseret til din Home Assistant-konto på tværs af enheder. Tryk for kun at gemme på denne enhed.",
    "toolbar.sync_device_tooltip":
      "Gemmes kun på denne enhed. Tryk for at synkronisere med din Home Assistant-konto.",
    "toolbar.undo": "Fortryd",
    "toolbar.reset": "Nulstil til standard",
    "toolbar.done": "Gem",
    "unsaved.title": "Ugemte layout-ændringer",
    "unsaved.body": "Du har lavet ændringer i dit layout. Vil du gemme ændringerne eller fortryde dem?",
    "unsaved.keep_editing": "Fortsæt redigering",
    "unsaved.discard": "Fortryd ændringer",
    "unsaved.save": "Gem ændringer",
    "tile.when_active": "Når aktiv",
    "tile.demo_badge": "Demo · Når aktiv",
    "tile.hide": "Skjul {name}",
    "tile.remove": "Fjern {name}",
    "tile.edit": "Redigér {name}",
    "tile.drag": "Træk for at flytte {name}",
    "tile.resize": "Træk for at ændre størrelse på {name}",
    "tile.size_label": "Flisestørrelse",
    "empty.tiles": "Alle fliser er skjult. Tryk på Tilføj for at vise fliser igen.",
    "size.auto": "Auto",
    "size.1x1": "1×1",
    "size.2x1": "2×1",
    "size.1x2": "1×2",
    "size.2x2": "2×2",
  },
};

export function translateEditor(translationKey, language = "en", parameters = {}) {
  const dictionary = EDITOR_TRANSLATIONS[language] || EDITOR_TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? EDITOR_TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

// ---------------------------------------------------------------------------
// Global Edit Mode scope controller
// ---------------------------------------------------------------------------

let activeEditScope = null; // null | "home" | "explore"
let shouldShowStandbyPreviews = true;
let editModeEntryPathname = "";
let didPushEditHistory = false;
let isGlobalListenersInstalled = false;

// Session snapshot & step-by-step Undo stack
let prefsBridge = null;
let initialSessionPrefs = null;
let initialSessionSerialized = "";
let editUndoStack = [];
let isRestoringEditSnapshot = false;
let isBouncingBackNavigation = false;
let activeUnsavedDialog = null;
let activeUnsavedDialogClose = null;
let lastEditLanguage = "en";
let lastEditHass = null;
const pendingStyleTabRectByScope = new Map();

function clonePrefsObject(prefs) {
  if (!prefs || typeof prefs !== "object" || Array.isArray(prefs)) {
    return {};
  }
  try {
    return JSON.parse(JSON.stringify(prefs));
  } catch {
    return { ...prefs };
  }
}

export function stableSerializePrefs(value) {
  if (value === null || value === undefined) {
    return "null";
  }
  if (typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableSerializePrefs(item)).join(",")}]`;
  }
  const sortedKeys = Object.keys(value)
    .filter((key) => value[key] !== undefined)
    .sort();
  return `{${sortedKeys.map((key) => `${JSON.stringify(key)}:${stableSerializePrefs(value[key])}`).join(",")}}`;
}

/**
 * Registers the preference store read/write bridge so Edit Mode can snapshot, undo,
 * and discard session changes without introducing circular module imports.
 */
export function registerEditPrefsBridge(bridge) {
  if (bridge && typeof bridge.readPrefs === "function" && typeof bridge.writePrefs === "function") {
    prefsBridge = bridge;
  }
}

/**
 * Updates cached language & hass references used if the unsaved-changes dialog opens
 * during global navigation or Escape/Back handling.
 */
export function updateEditSessionContext({ language, hass } = {}) {
  if (language) {
    lastEditLanguage = language;
  }
  if (hass) {
    lastEditHass = hass;
  }
}

/**
 * Records a pre-mutation preference snapshot onto the active Edit Mode undo stack.
 * Called automatically by `writeBentoPrefs()` whenever Edit Mode is active.
 */
export function recordEditSessionSnapshot(previousPrefs, nextPrefs) {
  if (!activeEditScope || isRestoringEditSnapshot) {
    return;
  }
  const prevSerialized = stableSerializePrefs(previousPrefs || {});
  const nextSerialized = stableSerializePrefs(nextPrefs || {});
  if (prevSerialized === nextSerialized) {
    return;
  }
  editUndoStack.push(clonePrefsObject(previousPrefs || {}));
  if (editUndoStack.length > 40) {
    editUndoStack.shift();
  }
}

export function canUndoEditSession() {
  return Boolean(activeEditScope && editUndoStack.length > 0);
}

export function hasUnsavedEditChanges(overrideCurrentPrefs = null) {
  if (!activeEditScope || initialSessionPrefs === null) {
    return false;
  }
  const currentPrefs =
    overrideCurrentPrefs !== null
      ? overrideCurrentPrefs
      : prefsBridge
        ? prefsBridge.readPrefs()
        : {};
  return stableSerializePrefs(currentPrefs || {}) !== initialSessionSerialized;
}

/**
 * Steps back one edit action on the Undo stack and notifies all mounted cards live.
 *
 * @returns {boolean} True if an edit step was undone.
 */
export function undoLastEditStep() {
  if (!activeEditScope || editUndoStack.length === 0 || !prefsBridge) {
    return false;
  }
  const previousSnapshot = editUndoStack.pop();
  isRestoringEditSnapshot = true;
  try {
    prefsBridge.writePrefs(previousSnapshot);
  } finally {
    isRestoringEditSnapshot = false;
  }
  dispatchEditModeChanged();
  return true;
}

/**
 * Restores all preferences to the exact snapshot captured when Edit Mode started
 * and exits Edit Mode cleanly.
 */
export function discardEditSessionChanges(options = {}) {
  if (prefsBridge && initialSessionPrefs !== null) {
    const snapshotToRestore = clonePrefsObject(initialSessionPrefs);
    isRestoringEditSnapshot = true;
    try {
      prefsBridge.writePrefs(snapshotToRestore);
    } finally {
      isRestoringEditSnapshot = false;
    }
  }
  setEditModeScope(null, options);
}

/**
 * Commits the current session changes, flushes pending HA user-data sync, and exits Edit Mode cleanly.
 */
export function commitEditMode(options = {}) {
  void flushPendingUserDataSync(lastEditHass);
  setEditModeScope(null, options);
}

function clearEditSessionHistory() {
  initialSessionPrefs = null;
  initialSessionSerialized = "";
  editUndoStack = [];
  pendingStyleTabRectByScope.clear();
}

function openUnsavedChangesDialog({ isFromNavigation = false, onProceed = null, onResolved } = {}) {
  const shouldSkipHistoryBack = Boolean(isFromNavigation || typeof onProceed === "function");
  if (typeof document === "undefined") {
    commitEditMode({ fromPopState: shouldSkipHistoryBack });
    onProceed?.();
    onResolved?.("save");
    return;
  }
  if (activeUnsavedDialog) {
    return;
  }
  if (!detectNativeDialogTag()) {
    commitEditMode({ fromPopState: shouldSkipHistoryBack });
    onProceed?.();
    onResolved?.("save");
    return;
  }

  const language = lastEditLanguage || "en";
  const titleText = translateEditor("unsaved.title", language);
  const bodyText = translateEditor("unsaved.body", language);
  const keepEditingText = translateEditor("unsaved.keep_editing", language);
  const discardText = translateEditor("unsaved.discard", language);
  const saveText = translateEditor("unsaved.save", language);

  const hostElement = document.createElement("div");
  hostElement.style.display = "block";
  const shadow = hostElement.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        ${getMotionTokensCss()}
        font-family: ${HA_FONT_FAMILY};
        color: var(--primary-text-color);
      }
      .unsaved-body {
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: ${DIALOG_CONTENT_PADDING};
        box-sizing: border-box;
      }
      .unsaved-message {
        margin: 0;
        font-size: 13.5px;
        line-height: 1.45;
        color: var(--secondary-text-color);
      }
      .unsaved-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
      }
      .unsaved-btn {
        position: relative;
        overflow: hidden;
        appearance: none;
        height: 38px;
        padding: 0 15px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        white-space: nowrap;
        -webkit-tap-highlight-color: transparent;
      }
      .unsaved-btn.is-keep {
        background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)));
        color: var(--primary-text-color);
        margin-right: auto;
      }
      .unsaved-btn.is-discard {
        background: rgba(var(--rgb-error-color, 244, 67, 54), 0.12);
        border: 1px solid rgba(var(--rgb-error-color, 244, 67, 54), 0.34);
        color: var(--error-color, #f44336);
        --ha-ripple-color: var(--error-color, #f44336);
      }
      .unsaved-btn.is-save {
        background: var(--primary-color, #03a9f4);
        border: 1px solid var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #ffffff);
        --ha-ripple-color: #ffffff;
      }
      @media (max-width: 520px) {
        .unsaved-actions {
          flex-direction: column-reverse;
          align-items: stretch;
        }
        .unsaved-btn {
          width: 100%;
          height: 42px;
        }
        .unsaved-btn.is-keep {
          margin-right: 0;
        }
      }
      ${getNativeRippleSurfaceCss(".unsaved-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16", includePosition: false })}
      ${getReducedMotionCss()}
    </style>
    <div class="unsaved-body">
      <p class="unsaved-message">${escapeHtml(bodyText)}</p>
      <div class="unsaved-actions">
        <button type="button" class="unsaved-btn is-keep" id="unsaved-keep-btn">
          <ha-ripple></ha-ripple>
          <span>${escapeHtml(keepEditingText)}</span>
        </button>
        <button type="button" class="unsaved-btn is-discard" id="unsaved-discard-btn">
          <ha-ripple></ha-ripple>
          <span>${escapeHtml(discardText)}</span>
        </button>
        <button type="button" class="unsaved-btn is-save" id="unsaved-save-btn">
          <ha-ripple></ha-ripple>
          <span>${escapeHtml(saveText)}</span>
        </button>
      </div>
    </div>
  `;

  const session = createAdaptiveDialogSession({
    historyStateKey: "mjUnsavedPrompt",
    width: "small",
    maxWidth: "440px",
    contentPadding: "0",
    flexcontent: false,
    allowModeChange: false,
    onDismissedExternally: () => {
      onResolved?.("keep");
    },
    onClosed: () => {
      if (activeUnsavedDialog === session) {
        activeUnsavedDialog = null;
        activeUnsavedDialogClose = null;
      }
    },
  });

  const closePrompt = (fromPopState = false) => {
    session.close({ animate: true, popHistory: !fromPopState });
  };

  shadow.getElementById("unsaved-keep-btn")?.addEventListener("click", () => {
    triggerHaptic("selection");
    closePrompt();
    onResolved?.("keep");
  });

  shadow.getElementById("unsaved-discard-btn")?.addEventListener("click", () => {
    triggerHaptic("medium");
    discardEditSessionChanges({ fromPopState: shouldSkipHistoryBack });
    closePrompt();
    onProceed?.();
    onResolved?.("discard");
  });

  shadow.getElementById("unsaved-save-btn")?.addEventListener("click", () => {
    triggerHaptic("selection");
    commitEditMode({ fromPopState: shouldSkipHistoryBack });
    closePrompt();
    onProceed?.();
    onResolved?.("save");
  });

  const opened = session.open({
    hass: lastEditHass || null,
    title: titleText,
    contentNode: hostElement,
    pushHistory: !shouldSkipHistoryBack,
  });
  if (opened) {
    activeUnsavedDialog = session;
    activeUnsavedDialogClose = closePrompt;
  }
}

/**
 * Requests exiting Edit Mode: exits immediately if no changes were made, otherwise prompts
 * with a native `<ha-adaptive-dialog>` to Keep editing, Discard changes, or Save changes.
 */
export function requestExitEditMode({ isFromNavigation = false, onProceed = null } = {}) {
  if (!activeEditScope) {
    onProceed?.();
    return;
  }
  if (!hasUnsavedEditChanges()) {
    setEditModeScope(null, { fromPopState: isFromNavigation });
    onProceed?.();
    return;
  }
  openUnsavedChangesDialog({ isFromNavigation, onProceed });
}

function dispatchEditModeChanged() {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.dispatchEvent(
      new CustomEvent(EDIT_MODE_EVENT_NAME, {
        detail: {
          scope: activeEditScope,
          showStandbyPreviews: shouldShowStandbyPreviews,
          canUndo: canUndoEditSession(),
          hasUnsavedChanges: hasUnsavedEditChanges(),
        },
      })
    );
  } catch {
    // Ignore non-browser test environments.
  }
}

/**
 * Returns whether inactive contextual demo previews should be shown during Edit Mode.
 *
 * @returns {boolean}
 */
export function getShowStandbyPreviews() {
  return shouldShowStandbyPreviews;
}

/**
 * Updates whether inactive contextual demo previews are visible in Edit Mode and notifies cards.
 *
 * @param {boolean} nextVisible - Whether to show inactive previews.
 */
export function setShowStandbyPreviews(nextVisible) {
  const normalized = Boolean(nextVisible);
  if (normalized === shouldShowStandbyPreviews) {
    return;
  }
  shouldShowStandbyPreviews = normalized;
  dispatchEditModeChanged();
}

/**
 * Toggles visibility of inactive contextual demo previews in Edit Mode.
 */
export function toggleShowStandbyPreviews() {
  setShowStandbyPreviews(!shouldShowStandbyPreviews);
}

function handleGlobalKeyDown(keyboardEvent) {
  if (!activeEditScope) {
    return;
  }
  if (
    (keyboardEvent.ctrlKey || keyboardEvent.metaKey) &&
    !keyboardEvent.shiftKey &&
    String(keyboardEvent.key || "").toLowerCase() === "z"
  ) {
    if (canUndoEditSession()) {
      keyboardEvent.preventDefault();
      triggerHaptic("selection");
      undoLastEditStep();
    }
    return;
  }
  if (keyboardEvent.key === "Escape" && !activeUnsavedDialog) {
    keyboardEvent.preventDefault();
    requestExitEditMode({ isFromNavigation: false });
  }
}

function handleGlobalPopState(popEvent) {
  if (!activeEditScope) {
    return;
  }
  // Closing a child modal (such as the "+ Add" sheet) pops its own history entry and returns
  // straight back to our active Edit Mode history state — stay cleanly in Edit Mode and let
  // the child modal's capture listener close itself and stop propagation.
  if (typeof window !== "undefined" && window.history?.state?.mjEditMode === activeEditScope) {
    didPushEditHistory = true;
    return;
  }
  if (typeof popEvent?.stopImmediatePropagation === "function") {
    popEvent.stopImmediatePropagation();
  }
  if (activeUnsavedDialog) {
    // Swiping back while the Unsaved layout changes dialog is open dismisses the prompt
    // cleanly ("Keep editing") and preserves the Edit Mode history guard.
    try {
      window.history.pushState({ mjEditMode: activeEditScope }, "");
      didPushEditHistory = true;
    } catch {
      // Ignore restricted history APIs.
    }
    activeUnsavedDialogClose?.();
    return;
  }
  didPushEditHistory = false;
  if (hasUnsavedEditChanges()) {
    // Re-push edit state so staying in Edit Mode via cancel keeps history intact, then prompt.
    try {
      window.history.pushState({ mjEditMode: activeEditScope }, "");
      didPushEditHistory = true;
    } catch {
      // Ignore restricted history APIs.
    }
    openUnsavedChangesDialog({ isFromNavigation: false });
    return;
  }
  setEditModeScope(null, { fromPopState: true });
}

function handleGlobalLocationChanged() {
  if (!activeEditScope || isBouncingBackNavigation || typeof window === "undefined") {
    return;
  }
  const currentPathname = window.location?.pathname || "";
  if (editModeEntryPathname && currentPathname && currentPathname !== editModeEntryPathname) {
    if (!hasUnsavedEditChanges()) {
      didPushEditHistory = false;
      setEditModeScope(null, { fromPopState: true });
      return;
    }
    // External HA sidebar navigation bypassed navigateToDashboardPath(): bounce right back
    // to the edited view until the user picks Keep editing, Discard, or Save.
    const pendingExternalUrl = `${currentPathname}${window.location?.search || ""}`;
    isBouncingBackNavigation = true;
    try {
      window.history.replaceState({ mjEditMode: activeEditScope }, "", editModeEntryPathname);
      didPushEditHistory = true;
      window.dispatchEvent(
        new CustomEvent("location-changed", {
          detail: { replace: true },
          bubbles: true,
          composed: true,
        })
      );
    } catch {
      // Ignore restricted history APIs.
    } finally {
      isBouncingBackNavigation = false;
    }
    openUnsavedChangesDialog({
      isFromNavigation: true,
      onProceed: () => {
        navigateToDashboardPath(pendingExternalUrl, { _bypassGuard: true });
      },
    });
  }
}

function handleGlobalBeforeUnload(beforeUnloadEvent) {
  if (activeEditScope && hasUnsavedEditChanges()) {
    beforeUnloadEvent.preventDefault();
    beforeUnloadEvent.returnValue = "";
  }
}

function ensureGlobalListeners() {
  if (typeof window === "undefined" || isGlobalListenersInstalled) {
    return;
  }
  isGlobalListenersInstalled = true;
  window.addEventListener("keydown", handleGlobalKeyDown);
  window.addEventListener("popstate", handleGlobalPopState, true);
  window.addEventListener("location-changed", handleGlobalLocationChanged);
  window.addEventListener("beforeunload", handleGlobalBeforeUnload);
}

export function normalizeEditScope(rawScope) {
  if (rawScope === "home" || rawScope === "home_right_now") {
    return "home_right_now";
  }
  if (rawScope === "home_chips" || rawScope === "explore") {
    return rawScope;
  }
  return null;
}

/**
 * Returns the active on-page Edit Mode scope (`"home_right_now"`, `"home_chips"`, `"explore"`, or `null`).
 *
 * @returns {"home_right_now"|"home_chips"|"explore"|null}
 */
export function getActiveEditScope() {
  return activeEditScope;
}

/**
 * Sets or exits the active on-page Edit Mode scope and notifies all mounted cards.
 *
 * @param {"home"|"home_right_now"|"home_chips"|"explore"|null} nextScope - Desired scope (`null` exits Edit Mode).
 * @param {{ fromPopState?: boolean }} [options={}] - Lifecycle flags.
 */
export function setEditModeScope(nextScope, options = {}) {
  const normalizedScope = normalizeEditScope(nextScope);
  if (normalizedScope === activeEditScope) {
    return;
  }

  ensureGlobalListeners();
  const previousScope = activeEditScope;
  activeEditScope = normalizedScope;

  if (normalizedScope && !previousScope) {
    const currentSnapshot = prefsBridge ? clonePrefsObject(prefsBridge.readPrefs()) : {};
    initialSessionPrefs = currentSnapshot;
    initialSessionSerialized = stableSerializePrefs(currentSnapshot);
    editUndoStack = [];
    pendingStyleTabRectByScope.clear();
    setNavigationGuard((targetUrl, proceed) => {
      if (!activeEditScope || !hasUnsavedEditChanges()) {
        return false;
      }
      if (targetUrl === editModeEntryPathname) {
        return false;
      }
      openUnsavedChangesDialog({ isFromNavigation: true, onProceed: proceed });
      return true;
    });
  } else if (normalizedScope && previousScope) {
    // Switching directly between sibling scopes (e.g. Right now -> Top chips): flush & start fresh snapshot.
    void flushPendingUserDataSync(lastEditHass);
    const currentSnapshot = prefsBridge ? clonePrefsObject(prefsBridge.readPrefs()) : {};
    initialSessionPrefs = currentSnapshot;
    initialSessionSerialized = stableSerializePrefs(currentSnapshot);
    editUndoStack = [];
    pendingStyleTabRectByScope.clear();
  } else if (!normalizedScope && previousScope) {
    setNavigationGuard(null);
    clearEditSessionHistory();
    clearEditFocusBackdrop();
    hideFloatingEditDock();
  }

  if (typeof window !== "undefined") {
    if (normalizedScope && !previousScope) {
      editModeEntryPathname = window.location?.pathname || "";
      try {
        if (window.history.state?.mjEditMode || window.history.state?.__mjPopupHash) {
          window.history.replaceState({ mjEditMode: normalizedScope }, "");
        } else {
          window.history.pushState({ mjEditMode: normalizedScope }, "");
        }
        didPushEditHistory = true;
      } catch {
        didPushEditHistory = false;
      }
    } else if (normalizedScope && previousScope) {
      try {
        window.history.replaceState({ mjEditMode: normalizedScope }, "");
      } catch {
        // Ignore restricted history APIs.
      }
    } else if (!normalizedScope && previousScope) {
      editModeEntryPathname = "";
      if (!options.fromPopState && didPushEditHistory && window.history.state?.mjEditMode) {
        didPushEditHistory = false;
        consumeHistoryEntryWithBack();
      } else {
        didPushEditHistory = false;
      }
    }
  }

  dispatchEditModeChanged();
}

/**
 * Toggles Edit Mode for the specified scope (`"home_right_now"`, `"home_chips"`, or `"explore"`).
 * When exiting with unsaved changes, prompts via the native unsaved-changes dialog.
 *
 * @param {"home"|"home_right_now"|"home_chips"|"explore"} scope - Scope to toggle.
 */
export function toggleEditModeScope(scope) {
  const normalizedScope = normalizeEditScope(scope);
  if (!normalizedScope) {
    return;
  }
  if (activeEditScope === normalizedScope) {
    requestExitEditMode({ isFromNavigation: false });
  } else if (activeEditScope && hasUnsavedEditChanges()) {
    openUnsavedChangesDialog({
      isFromNavigation: false,
      onProceed: () => setEditModeScope(normalizedScope),
    });
  } else {
    setEditModeScope(normalizedScope);
  }
}

// ---------------------------------------------------------------------------
// Pure reorder & spatial corner-resize geometry helpers
// ---------------------------------------------------------------------------


// ---------------------------------------------------------------------------
// Shared Floating Edit Mode Bottom Dock Portal (0 px page reflow)
// ---------------------------------------------------------------------------

let editDockPortalEl = null;
let editDockShadow = null;
let editDockShellEl = null;
let editDockContentEl = null;
let editDockHideTimerId = null;
let editDockOpenRafId = null;
let editDockPrewarmTimerId = null;
let editDockPrewarmIdleId = null;
let editDockLastThemeKey = "";
let editDockActiveScope = null;

// ---------------------------------------------------------------------------
// Edit Mode Shadow-DOM Focus/Blur Spotlight Backdrop
// ---------------------------------------------------------------------------

const FOCUS_NON_VISUAL_TAGS = new Set([
  "STYLE",
  "LINK",
  "SCRIPT",
  "SLOT",
  "TEMPLATE",
  "META",
]);
const FOCUS_VIEW_STOP_TAGS = new Set([
  "HUI-SECTIONS-VIEW",
  "HUI-MASONRY-VIEW",
  "HUI-PANEL-VIEW",
  "HUI-SIDEBAR-VIEW",
]);
const FOCUS_OVERLAY_SELECTOR =
  "mj-navbar-card, mj-popup-card, ha-dialog, ha-adaptive-dialog, wa-drawer";
const FOCUS_HEADING_SELECTOR = "hui-heading-card, .header, .section-header";

const dimmedFocusTargets = new Map();
let activeFocusHostEl = null;

function isOverlayTagName(tagName) {
  return (
    tagName === "MJ-NAVBAR-CARD" ||
    tagName === "MJ-POPUP-CARD" ||
    tagName === "HA-DIALOG" ||
    tagName === "HA-ADAPTIVE-DIALOG" ||
    tagName === "WA-DRAWER"
  );
}

function containsOverlayHost(element, depth = 0) {
  if (!element || depth > 4) {
    return false;
  }
  const tagName = String(element.tagName || "").toUpperCase();
  if (isOverlayTagName(tagName)) {
    return true;
  }
  if (typeof element.querySelector === "function" && element.querySelector(FOCUS_OVERLAY_SELECTOR)) {
    return true;
  }
  const shadow = element.shadowRoot;
  if (shadow) {
    if (typeof shadow.querySelector === "function" && shadow.querySelector(FOCUS_OVERLAY_SELECTOR)) {
      return true;
    }
    const shadowChildren = shadow.children || [];
    for (let i = 0; i < shadowChildren.length; i += 1) {
      if (containsOverlayHost(shadowChildren[i], depth + 1)) {
        return true;
      }
    }
  }
  const children = element.children || [];
  for (let i = 0; i < children.length; i += 1) {
    if (containsOverlayHost(children[i], depth + 1)) {
      return true;
    }
  }
  return false;
}

function isHeadingContainer(element) {
  if (!element) {
    return false;
  }
  const tagName = String(element.tagName || "").toUpperCase();
  if (tagName === "HUI-HEADING-CARD") {
    return true;
  }
  if (element.classList?.contains?.("header") || element.classList?.contains?.("section-header")) {
    return true;
  }
  if (typeof element.querySelector === "function" && element.querySelector(FOCUS_HEADING_SELECTOR)) {
    return true;
  }
  if (
    element.shadowRoot &&
    typeof element.shadowRoot.querySelector === "function" &&
    element.shadowRoot.querySelector(FOCUS_HEADING_SELECTOR)
  ) {
    return true;
  }
  return false;
}

function collectFocusDimTargets(hostElement) {
  const targets = [];
  if (!hostElement) {
    return targets;
  }
  const seen = new Set();
  let current = hostElement;
  let steps = 0;

  while (current && steps < 18) {
    steps += 1;
    const parent = current.parentElement;
    if (parent && parent.children) {
      const parentTag = String(parent.tagName || "").toUpperCase();
      const children = parent.children;
      for (let i = 0; i < children.length; i += 1) {
        const sibling = children[i];
        if (!sibling || sibling === current || seen.has(sibling)) {
          continue;
        }
        const siblingTag = String(sibling.tagName || "").toUpperCase();
        if (FOCUS_NON_VISUAL_TAGS.has(siblingTag)) {
          continue;
        }
        if (sibling.hidden || sibling.getAttribute?.("aria-hidden") === "true") {
          continue;
        }
        if (
          sibling === current.previousElementSibling &&
          isHeadingContainer(sibling)
        ) {
          continue;
        }
        if (
          (parentTag === "HUI-GRID-SECTION" || parentTag === "HUI-SECTION") &&
          isHeadingContainer(sibling)
        ) {
          continue;
        }
        if (containsOverlayHost(sibling)) {
          continue;
        }
        seen.add(sibling);
        targets.push(sibling);
      }
      if (FOCUS_VIEW_STOP_TAGS.has(parentTag)) {
        break;
      }
      current = parent;
      continue;
    }

    const rootNode = typeof current.getRootNode === "function" ? current.getRootNode() : null;
    const shadowHost = rootNode && rootNode !== current ? rootNode.host : null;
    if (!shadowHost) {
      break;
    }
    const hostTag = String(shadowHost.tagName || "").toUpperCase();
    // Dim non-path siblings directly inside the shadow root (e.g. .badges vs .container in hui-sections-view).
    if (rootNode.children) {
      const rootChildren = rootNode.children;
      for (let i = 0; i < rootChildren.length; i += 1) {
        const sibling = rootChildren[i];
        if (!sibling || sibling === current || seen.has(sibling)) {
          continue;
        }
        const siblingTag = String(sibling.tagName || "").toUpperCase();
        if (FOCUS_NON_VISUAL_TAGS.has(siblingTag)) {
          continue;
        }
        if (sibling.hidden || sibling.getAttribute?.("aria-hidden") === "true") {
          continue;
        }
        if (
          (hostTag === "HUI-GRID-SECTION" || hostTag === "HUI-SECTION") &&
          isHeadingContainer(sibling)
        ) {
          continue;
        }
        if (containsOverlayHost(sibling)) {
          continue;
        }
        seen.add(sibling);
        targets.push(sibling);
      }
    }
    if (FOCUS_VIEW_STOP_TAGS.has(hostTag)) {
      break;
    }
    current = shadowHost;
  }

  return targets;
}

/**
 * Clears all Edit Mode focus/blur spotlight styles and restores original inline properties.
 */
export function clearEditFocusBackdrop() {
  activeFocusHostEl = null;
  if (dimmedFocusTargets.size === 0) {
    return;
  }
  const reduced = prefersReducedMotion();
  for (const [el, saved] of dimmedFocusTargets.entries()) {
    if (!el || !el.style) {
      continue;
    }
    el.removeAttribute?.("data-mj-edit-dimmed");
    el.style.pointerEvents = saved.pointerEvents;
    el.style.userSelect = saved.userSelect;
    el.style.filter = saved.filter;
    el.style.opacity = saved.opacity;
    if (reduced || typeof window === "undefined") {
      el.style.transition = saved.transition;
    } else {
      const savedTransition = saved.transition;
      window.setTimeout(() => {
        if (!dimmedFocusTargets.has(el) && el.style) {
          el.style.transition = savedTransition;
        }
      }, 240);
    }
  }
  dimmedFocusTargets.clear();
}

/**
 * Applies a soft, reversible blur/dim spotlight to all non-edited sibling cards and sections
 * inside the active Lovelace view while keeping the active edited host (and its heading +
 * floating Edit Dock) razor-sharp and interactive.
 *
 * @param {HTMLElement|null} hostElement - Currently edited card host element.
 * @returns {number} Count of sibling elements dimmed.
 */
export function syncEditFocusBackdrop(hostElement) {
  if (!hostElement || !activeEditScope) {
    clearEditFocusBackdrop();
    return 0;
  }
  if (hostElement === activeFocusHostEl && dimmedFocusTargets.size > 0) {
    return dimmedFocusTargets.size;
  }
  clearEditFocusBackdrop();
  activeFocusHostEl = hostElement;

  const targets = collectFocusDimTargets(hostElement);
  if (targets.length === 0) {
    return 0;
  }

  const reduced = prefersReducedMotion();
  const isCoarsePointer =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;
  const blurValue = reduced
    ? "none"
    : isCoarsePointer
      ? "blur(2.5px) saturate(0.88)"
      : "blur(4px) saturate(0.85)";
  const opacityValue = reduced ? "0.48" : "0.42";
  const transitionValue = reduced
    ? ""
    : "filter 220ms cubic-bezier(0.2, 0, 0, 1), opacity 220ms cubic-bezier(0.2, 0, 0, 1)";

  for (const el of targets) {
    if (!el || !el.style) {
      continue;
    }
    dimmedFocusTargets.set(el, {
      filter: el.style.filter || "",
      opacity: el.style.opacity || "",
      pointerEvents: el.style.pointerEvents || "",
      transition: el.style.transition || "",
      userSelect: el.style.userSelect || "",
    });
    el.setAttribute?.("data-mj-edit-dimmed", "true");
    if (transitionValue) {
      el.style.transition = el.style.transition
        ? `${el.style.transition}, ${transitionValue}`
        : transitionValue;
    }
    el.style.filter = blurValue;
    el.style.opacity = opacityValue;
    el.style.pointerEvents = "none";
    el.style.userSelect = "none";
  }

  return dimmedFocusTargets.size;
}
let editDockLastHtml = "";
let editDockActiveCallbacks = {};

function createDockCallbackProxy(portalEl) {
  return {
    hostElement: portalEl,
    onStyleChange: (...args) => editDockActiveCallbacks.onStyleChange?.(...args),
    onPackingChange: (...args) => editDockActiveCallbacks.onPackingChange?.(...args),
    onToggleStandby: (...args) => editDockActiveCallbacks.onToggleStandby?.(...args),
    onToggleScenes: (...args) => editDockActiveCallbacks.onToggleScenes?.(...args),
    onToggleSyncScope: (...args) => {
      if (typeof editDockActiveCallbacks.onToggleSyncScope === "function") {
        editDockActiveCallbacks.onToggleSyncScope(...args);
      } else {
        togglePrefsSyncScope(lastEditHass);
      }
    },
    onOpenAdd: (...args) => editDockActiveCallbacks.onOpenAdd?.(...args),
    onUndo: (...args) => {
      if (typeof editDockActiveCallbacks.onUndo === "function") {
        editDockActiveCallbacks.onUndo(...args);
      } else {
        undoLastEditStep();
      }
    },
    onReset: (...args) => editDockActiveCallbacks.onReset?.(...args),
    onDone: (...args) => {
      if (typeof editDockActiveCallbacks.onDone === "function") {
        editDockActiveCallbacks.onDone(...args);
      } else {
        commitEditMode();
      }
    },
  };
}


function ensureFloatingEditDockPortal() {
  if (typeof document === "undefined" || !document.body) {
    return null;
  }
  const isPortalConnected =
    Boolean(editDockPortalEl) &&
    (editDockPortalEl.isConnected !== false || Boolean(editDockContentEl));
  if (!isPortalConnected) {
    editDockPortalEl = document.createElement("div");
    editDockPortalEl.id = "mj-edit-dock-portal";
    editDockPortalEl.style.cssText =
      "position:fixed;inset:0;pointer-events:none;z-index:8;";
    editDockShadow = editDockPortalEl.attachShadow({ mode: "open" });
    const styleEl = document.createElement("style");
    styleEl.id = "mj-edit-dock-style";
    styleEl.textContent = getFloatingEditDockCss();
    editDockShellEl = document.createElement("div");
    editDockShellEl.className = "mj-edit-dock-shell";
    editDockShellEl.id = "mj-edit-dock-shell";
    editDockShellEl.setAttribute("aria-hidden", "true");
    editDockContentEl = document.createElement("div");
    editDockContentEl.className = "mj-edit-dock-content";
    editDockContentEl.id = "mj-edit-dock-content";
    editDockShellEl.appendChild(editDockContentEl);
    editDockShadow.appendChild(styleEl);
    editDockShadow.appendChild(editDockShellEl);
    document.body.appendChild(editDockPortalEl);
  }
  return {
    portalEl: editDockPortalEl,
    shadowRoot: editDockShadow,
    shellEl: editDockShellEl,
    contentEl: editDockContentEl,
  };
}

function syncDockThemeVars(hostElement, portalEl) {
  if (!portalEl) {
    return;
  }
  const docEl = typeof document !== "undefined" ? document.documentElement : null;
  const prefersDark = Boolean(
    typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches
  );
  const themeKey = `${docEl?.className || ""}|${docEl?.getAttribute?.("style") || ""}|${prefersDark ? 1 : 0}|${lastEditHass?.themes?.theme || ""}|${lastEditHass?.themes?.darkMode ? 1 : 0}`;
  if (themeKey === editDockLastThemeKey && editDockLastThemeKey !== "") {
    return;
  }
  editDockLastThemeKey = themeKey;
  copyThemeVars(hostElement, portalEl);
}

const EDIT_MODE_PREWARM_ICONS = [
  "mdi:view-quilt-outline",
  "mdi:view-dashboard",
  "mdi:view-grid-outline",
  "mdi:eye-outline",
  "mdi:eye-off-outline",
  "mdi:cloud-check-outline",
  "mdi:undo",
  "mdi:restore",
  "mdi:check",
  "mdi:plus",
  "mdi:drag",
  "mdi:minus",
];

function primeEditModeIconCache(shadowRoot) {
  if (!shadowRoot || typeof document === "undefined") {
    return;
  }
  const primerEl = document.createElement("div");
  primerEl.setAttribute("aria-hidden", "true");
  primerEl.style.cssText =
    "position:fixed;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;";
  primerEl.innerHTML = EDIT_MODE_PREWARM_ICONS.map(
    (iconName) => `<ha-icon icon="${iconName}"></ha-icon>`
  ).join("");
  shadowRoot.appendChild(primerEl);
  const cleanupTimer = window.setTimeout(() => {
    if (primerEl.parentNode) {
      primerEl.parentNode.removeChild(primerEl);
    }
  }, 900);
  if (cleanupTimer && typeof cleanupTimer === "object" && typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }
}

/**
 * Lazily pre-warms the empty floating Edit Mode dock portal and Edit Mode MDI icon cache
 * during browser idle time after initial card mount so the first Edit Mode tap on cold
 * mobile WebViews never stalls on Shadow DOM creation, stylesheet parsing, theme lookup,
 * or IndexedDB icon fetches.
 */
export function scheduleFloatingEditDockPrewarm(hostElement = null) {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    !document.body ||
    editDockPortalEl ||
    editDockPrewarmTimerId !== null ||
    editDockPrewarmIdleId !== null
  ) {
    return;
  }
  const runPrewarm = () => {
    editDockPrewarmTimerId = null;
    editDockPrewarmIdleId = null;
    if (editDockPortalEl) {
      return;
    }
    const dock = ensureFloatingEditDockPortal();
    if (dock?.portalEl) {
      syncDockThemeVars(hostElement, dock.portalEl);
      primeEditModeIconCache(dock.shadowRoot);
    }
  };
  const timerId = window.setTimeout(() => {
    editDockPrewarmTimerId = null;
    if (editDockPortalEl) {
      return;
    }
    if (typeof window.requestIdleCallback === "function") {
      editDockPrewarmIdleId = window.requestIdleCallback(runPrewarm, { timeout: 600 });
    } else {
      runPrewarm();
    }
  }, 350);
  if (timerId && typeof timerId === "object" && typeof timerId.unref === "function") {
    timerId.unref();
  }
  editDockPrewarmTimerId = timerId;
}

/**
 * Mounts or updates the shared GPU-animated floating Edit Mode bottom dock.
 * Replaces inline per-card toolbars so entering/exiting Edit Mode causes zero toolbar layout shift.
 */
export function syncFloatingEditDock({ scope, hostElement = null, toolbarHtml = "", callbacks = {} } = {}) {
  const normalizedScope = normalizeEditScope(scope);
  if (!normalizedScope || !toolbarHtml) {
    hideFloatingEditDock(normalizedScope);
    return null;
  }
  // Ignore hidden sibling screenCondition cards (e.g. mobile grid hidden on desktop) so they
  // never overwrite the visible card's active dock or cancel an in-flight Bento/Compact tab slide.
  if (
    editDockActiveScope === normalizedScope &&
    hostElement &&
    typeof hostElement.getBoundingClientRect === "function"
  ) {
    const hostRect = hostElement.getBoundingClientRect();
    if (hostRect && hostRect.width === 0 && hostRect.height === 0) {
      return null;
    }
  }
  const dock = ensureFloatingEditDockPortal();
  if (!dock || !dock.shellEl || !dock.contentEl) {
    return null;
  }
  if (editDockHideTimerId !== null) {
    window.clearTimeout(editDockHideTimerId);
    editDockHideTimerId = null;
  }
  if (editDockOpenRafId !== null) {
    window.cancelAnimationFrame(editDockOpenRafId);
    editDockOpenRafId = null;
  }
  const wasSameOpenDock =
    editDockActiveScope === normalizedScope &&
    Boolean(dock.shellEl.classList?.contains?.("is-open"));
  const prevDockRect =
    wasSameOpenDock && typeof dock.shellEl.getBoundingClientRect === "function"
      ? dock.shellEl.getBoundingClientRect()
      : null;

  editDockActiveScope = normalizedScope;
  editDockActiveCallbacks = callbacks || {};
  syncDockThemeVars(hostElement, dock.portalEl);
  syncEditFocusBackdrop(hostElement);
  dock.shellEl.setAttribute("data-edit-dock-scope", normalizedScope);
  dock.shellEl.setAttribute("aria-hidden", "false");

  const isHtmlUnchanged =
    wasSameOpenDock && toolbarHtml === editDockLastHtml && dock.contentEl.innerHTML !== "";
  if (!isHtmlUnchanged) {
    editDockLastHtml = toolbarHtml;
    dock.contentEl.innerHTML = toolbarHtml;
    bindEditToolbar(dock.contentEl, createDockCallbackProxy(dock.portalEl));
  }

  if (
    !isHtmlUnchanged &&
    wasSameOpenDock &&
    prevDockRect &&
    prevDockRect.width > 0 &&
    !prefersReducedMotion() &&
    typeof dock.shellEl.animate === "function"
  ) {
    if (dock.shellEl.__mjDockSizeAnim) {
      try {
        dock.shellEl.__mjDockSizeAnim.cancel();
      } catch {
        // Ignore already-finished animation cancel errors.
      }
      dock.shellEl.__mjDockSizeAnim = null;
    }
    const nextDockRect = dock.shellEl.getBoundingClientRect();
    const widthDelta = Math.abs(nextDockRect.width - prevDockRect.width);
    const heightDelta = Math.abs(nextDockRect.height - prevDockRect.height);
    if (nextDockRect.width > 0 && (widthDelta > 2 || heightDelta > 2)) {
      const fromKeyframes = {};
      const toKeyframes = {};
      if (widthDelta > 2) {
        fromKeyframes.width = `${prevDockRect.width}px`;
        toKeyframes.width = `${nextDockRect.width}px`;
      }
      if (heightDelta > 2) {
        fromKeyframes.height = `${prevDockRect.height}px`;
        toKeyframes.height = `${nextDockRect.height}px`;
      }
      const anim = dock.shellEl.animate([fromKeyframes, toKeyframes], {
        duration: 220,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      });
      dock.shellEl.__mjDockSizeAnim = anim;
      const clearAnim = () => {
        if (dock.shellEl.__mjDockSizeAnim === anim) {
          dock.shellEl.__mjDockSizeAnim = null;
        }
      };
      anim.onfinish = clearAnim;
      anim.oncancel = clearAnim;
    }
  }

  if (!dock.shellEl.classList?.contains?.("is-open")) {
    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== "function") {
      dock.shellEl.classList?.add?.("is-open");
    } else {
      // Double-rAF guarantees cold mobile WebViews commit the initial offscreen/opacity:0
      // layer before toggling `.is-open`, so the first slide-up plays smoothly from frame 0.
      editDockOpenRafId = window.requestAnimationFrame(() => {
        if (editDockActiveScope !== normalizedScope || !dock.shellEl) {
          editDockOpenRafId = null;
          return;
        }
        editDockOpenRafId = window.requestAnimationFrame(() => {
          editDockOpenRafId = null;
          if (editDockActiveScope === normalizedScope && dock.shellEl) {
            dock.shellEl.classList?.add?.("is-open");
          }
        });
      });
    }
  }
  return dock.portalEl;
}

/**
 * Smoothly slides out and clears the shared floating Edit Mode bottom dock.
 * Passing `expectedScope` prevents a disconnected or sibling card from closing another active scope's dock.
 */
export function hideFloatingEditDock(expectedScope = null) {
  const normalizedExpected = expectedScope ? normalizeEditScope(expectedScope) : null;
  if (normalizedExpected && editDockActiveScope && editDockActiveScope !== normalizedExpected) {
    return;
  }
  editDockActiveScope = null;
  clearEditFocusBackdrop();
  if (editDockOpenRafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(editDockOpenRafId);
    editDockOpenRafId = null;
  }
  if (!editDockShellEl || !editDockContentEl) {
    return;
  }
  editDockShellEl.classList?.remove?.("is-open");
  editDockShellEl.setAttribute("aria-hidden", "true");
  editDockShellEl.removeAttribute?.("data-edit-dock-scope");

  const clearIfClosed = () => {
    if (editDockHideTimerId !== null && typeof window !== "undefined") {
      window.clearTimeout(editDockHideTimerId);
      editDockHideTimerId = null;
    }
    if (!editDockActiveScope && editDockContentEl) {
      editDockContentEl.innerHTML = "";
      editDockLastHtml = "";
      editDockActiveCallbacks = {};
    }
  };

  if (prefersReducedMotion() || typeof window === "undefined") {
    clearIfClosed();
    return;
  }
  editDockShellEl.addEventListener("transitionend", clearIfClosed, { once: true });
  editDockHideTimerId = window.setTimeout(clearIfClosed, 340);
}

/**
 * Returns the current HTML rendered inside the floating Edit Mode bottom dock (useful for tests).
 */
export function getFloatingEditDockHtml() {
  return String(editDockContentEl?.innerHTML || "");
}

/**
 * Removes the floating Edit Mode dock portal cleanly (useful for tests/cleanup).
 */
export function teardownFloatingEditDock() {
  if (editDockPrewarmTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(editDockPrewarmTimerId);
    editDockPrewarmTimerId = null;
  }
  if (
    editDockPrewarmIdleId !== null &&
    typeof window !== "undefined" &&
    typeof window.cancelIdleCallback === "function"
  ) {
    window.cancelIdleCallback(editDockPrewarmIdleId);
    editDockPrewarmIdleId = null;
  }
  hideFloatingEditDock();
  if (editDockPortalEl?.parentNode) {
    editDockPortalEl.parentNode.removeChild(editDockPortalEl);
  }
  editDockPortalEl = null;
  editDockShadow = null;
  editDockShellEl = null;
  editDockContentEl = null;
  editDockLastThemeKey = "";
  editDockLastHtml = "";
  editDockActiveCallbacks = {};
}

// ---------------------------------------------------------------------------
// Shared Inline Edit Toolbar & Overlay HTML builders
// ---------------------------------------------------------------------------

export function renderEditToolbarHtml({
  scope = "home_right_now",
  language = "en",
  style = "bento",
  packingMode = "smart",
  showQuickScenes = true,
  hasQuickScenesOption = false,
  showStandbyPreviews = true,
  standbyCount = 0,
  hiddenCount = 0,
  allowCustomEntities = false,
  hasOverrides = false,
  canUndo = false,
  isSyncedToUser = isPrefsSyncedToUser(),
} = {}) {
  const isHomeScope = scope === "home" || scope === "home_right_now";
  const isBento = style !== "compact";
  const resolvedPackingMode = normalizeBentoPackingMode(packingMode, "smart");
  const packingLabel = translateEditor(`toolbar.packing_${resolvedPackingMode}`, language);
  const packingTitle = `${translateEditor("toolbar.packing_label", language)}: ${packingLabel}`;
  const packingIcon =
    resolvedPackingMode === "off"
      ? "mdi:view-grid-outline"
      : resolvedPackingMode === "strict"
        ? "mdi:view-dashboard"
        : "mdi:view-quilt-outline";
  const addLabel = translateEditor("toolbar.add", language);
  const standbyLabel = translateEditor("toolbar.standby", language);
  const undoLabel = translateEditor("toolbar.undo", language);
  const resetLabel = translateEditor("toolbar.reset", language);
  const doneLabel = translateEditor("toolbar.done", language);
  const syncTooltip = translateEditor(
    isSyncedToUser ? "toolbar.sync_user_tooltip" : "toolbar.sync_device_tooltip",
    language
  );
  const syncLabel = translateEditor(
    isSyncedToUser ? "toolbar.sync_user" : "toolbar.sync_device",
    language
  );

  const hasViewToggles = isBento || (isHomeScope && (standbyCount > 0 || hasQuickScenesOption));

  return `
    <div class="mj-edit-toolbar" data-edit-scope="${escapeHtml(scope)}" data-edit-language="${escapeHtml(language)}" data-edit-packing="${escapeHtml(resolvedPackingMode)}" role="toolbar" aria-label="${escapeHtml(doneLabel)}">
      <div class="mj-edit-toolbar-row is-view-row">
        <div class="mj-edit-style-track" role="tablist">
          <div class="mj-tab-indicator"></div>
          <button
            type="button"
            class="mj-edit-style-btn ${isBento ? "active" : ""}"
            data-edit-style="bento"
            role="tab"
            aria-selected="${isBento ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translateEditor("toolbar.bento", language))}</span>
          </button>
          <button
            type="button"
            class="mj-edit-style-btn ${!isBento ? "active" : ""}"
            data-edit-style="compact"
            role="tab"
            aria-selected="${!isBento ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <span>${escapeHtml(translateEditor("toolbar.compact", language))}</span>
          </button>
        </div>
        ${
          hasViewToggles
            ? `
              <div class="mj-edit-view-toggles">
                ${
                  isBento
                    ? `
                      <button
                        type="button"
                        class="mj-edit-packing-trigger ${resolvedPackingMode !== "off" ? "is-active" : ""}"
                        data-edit-packing-trigger
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${escapeHtml(packingTitle)}"
                        title="${escapeHtml(packingTitle)}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${packingIcon}"></ha-icon>
                        <span>${escapeHtml(packingLabel)}</span>
                        <ha-icon class="mj-edit-packing-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `
                    : ""
                }
                ${
                  isHomeScope && standbyCount > 0
                    ? `
                      <button
                        type="button"
                        class="filter-chip mj-edit-pill ${showStandbyPreviews ? "active" : ""}"
                        data-edit-toggle-standby
                        aria-pressed="${showStandbyPreviews ? "true" : "false"}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${showStandbyPreviews ? "mdi:eye-outline" : "mdi:eye-off-outline"}"></ha-icon>
                        <span class="filter-chip-label">${escapeHtml(standbyLabel)}</span>
                        <span class="chip-count">${standbyCount}</span>
                      </button>
                    `
                    : ""
                }
                ${
                  isHomeScope && hasQuickScenesOption
                    ? `
                      <button
                        type="button"
                        class="mj-edit-icon-btn ${showQuickScenes ? "is-toggled-on" : ""}"
                        data-edit-toggle-scenes
                        title="${escapeHtml(translateEditor("toolbar.scenes", language))}"
                        aria-label="${escapeHtml(translateEditor("toolbar.scenes", language))}"
                        aria-pressed="${showQuickScenes ? "true" : "false"}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:palette-outline"></ha-icon>
                      </button>
                    `
                    : ""
                }
              </div>
            `
            : ""
        }
      </div>
      <div class="mj-edit-toolbar-row is-actions-row">
        <button
          type="button"
          class="filter-chip mj-edit-pill is-add"
          data-edit-open-add
          ${hiddenCount === 0 && !allowCustomEntities ? "disabled" : ""}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:plus"></ha-icon>
          <span class="filter-chip-label">${escapeHtml(addLabel)}</span>
          ${hiddenCount > 0 ? `<span class="mj-edit-pill-count">${hiddenCount}</span>` : ""}
        </button>
        <div class="mj-edit-action-buttons">
          <button
            type="button"
            class="mj-edit-icon-btn ${isSyncedToUser ? "is-toggled-on" : ""}"
            data-edit-toggle-sync-scope
            title="${escapeHtml(syncTooltip)}"
            aria-label="${escapeHtml(`${syncLabel}: ${syncTooltip}`)}"
            aria-pressed="${isSyncedToUser ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="${isSyncedToUser ? "mdi:cloud-check-outline" : "mdi:cellphone"}"></ha-icon>
          </button>
          <button
            type="button"
            class="mj-edit-icon-btn"
            data-edit-undo
            title="${escapeHtml(undoLabel)}"
            aria-label="${escapeHtml(undoLabel)}"
            ${canUndo ? "" : "disabled"}
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:undo"></ha-icon>
          </button>
          <button
            type="button"
            class="mj-edit-icon-btn"
            data-edit-reset
            title="${escapeHtml(resetLabel)}"
            aria-label="${escapeHtml(resetLabel)}"
            ${hasOverrides ? "" : "disabled"}
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:restore"></ha-icon>
          </button>
          <button
            type="button"
            class="filter-chip mj-edit-pill is-done"
            data-edit-done
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:check"></ha-icon>
            <span class="filter-chip-label">${escapeHtml(doneLabel)}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderChipEditControlsHtml({
  language = "en",
  hiddenCount = 0,
  allowCustomEntities = false,
  showStandbyPreviews = true,
  standbyCount = 0,
  hasOverrides = false,
  canUndo = false,
  isSyncedToUser = isPrefsSyncedToUser(),
} = {}) {
  const addLabel = translateEditor("toolbar.add", language);
  const standbyLabel = translateEditor("toolbar.standby", language);
  const syncLabel = translateEditor(
    isSyncedToUser ? "toolbar.sync_user" : "toolbar.sync_device",
    language
  );
  const syncTooltip = translateEditor(
    isSyncedToUser ? "toolbar.sync_user_tooltip" : "toolbar.sync_device_tooltip",
    language
  );
  const undoLabel = translateEditor("toolbar.undo", language);
  const resetLabel = translateEditor("toolbar.reset", language);
  const doneLabel = translateEditor("toolbar.done", language);

  return `
    <div class="mj-chip-edit-controls" data-edit-scope="home_chips" role="toolbar" aria-label="${escapeHtml(translateEditor("toolbar.edit_chips", language))}">
      <div class="mj-chip-edit-controls-group">
        <button
          type="button"
          class="filter-chip mj-edit-pill is-add"
          data-edit-open-add
          ${hiddenCount === 0 && !allowCustomEntities ? "disabled" : ""}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:plus"></ha-icon>
          <span class="filter-chip-label">${escapeHtml(addLabel)}</span>
          ${hiddenCount > 0 ? `<span class="mj-edit-pill-count">${hiddenCount}</span>` : ""}
        </button>
        ${
          standbyCount > 0
            ? `
              <button
                type="button"
                class="filter-chip mj-edit-pill ${showStandbyPreviews ? "active" : ""}"
                data-edit-toggle-standby
                aria-pressed="${showStandbyPreviews ? "true" : "false"}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="${showStandbyPreviews ? "mdi:eye-outline" : "mdi:eye-off-outline"}"></ha-icon>
                <span class="filter-chip-label">${escapeHtml(standbyLabel)}</span>
                <span class="chip-count">${standbyCount}</span>
              </button>
            `
            : ""
        }
      </div>
      <span class="mj-chip-edit-divider" aria-hidden="true"></span>
      <div class="mj-chip-edit-controls-group is-actions-group">
        <button
          type="button"
          class="mj-edit-icon-btn ${isSyncedToUser ? "is-toggled-on" : ""}"
          data-edit-toggle-sync-scope
          title="${escapeHtml(syncTooltip)}"
          aria-label="${escapeHtml(`${syncLabel}: ${syncTooltip}`)}"
          aria-pressed="${isSyncedToUser ? "true" : "false"}"
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="${isSyncedToUser ? "mdi:cloud-check-outline" : "mdi:cellphone"}"></ha-icon>
        </button>
        <button
          type="button"
          class="mj-edit-icon-btn"
          data-edit-undo
          title="${escapeHtml(undoLabel)}"
          aria-label="${escapeHtml(undoLabel)}"
          ${canUndo ? "" : "disabled"}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:undo"></ha-icon>
        </button>
        <button
          type="button"
          class="mj-edit-icon-btn"
          data-edit-reset
          title="${escapeHtml(resetLabel)}"
          aria-label="${escapeHtml(resetLabel)}"
          ${hasOverrides ? "" : "disabled"}
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:restore"></ha-icon>
        </button>
        <button
          type="button"
          class="filter-chip mj-edit-pill is-done"
          data-edit-done
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:check"></ha-icon>
          <span class="filter-chip-label">${escapeHtml(doneLabel)}</span>
        </button>
      </div>
    </div>
  `;
}

export function bindEditToolbar(toolbarContainer, callbacks = {}) {
  if (!toolbarContainer) {
    return;
  }
  const toolbarEl =
    toolbarContainer.classList?.contains?.("mj-edit-toolbar") ||
    toolbarContainer.classList?.contains?.("mj-chip-edit-controls")
      ? toolbarContainer
      : toolbarContainer.querySelector(".mj-edit-toolbar, .mj-chip-edit-controls");
  const scopeKey = toolbarEl?.getAttribute("data-edit-scope") || "home_right_now";
  const styleTrack = toolbarContainer.querySelector(".mj-edit-style-track");
  const activeStyleBtn = styleTrack?.querySelector(".mj-edit-style-btn.active");
  if (styleTrack && activeStyleBtn) {
    const isVisibleInstance = activeStyleBtn.offsetWidth > 0;
    const previousRect = isVisibleInstance ? pendingStyleTabRectByScope.get(scopeKey) || null : null;
    if (isVisibleInstance && previousRect) {
      pendingStyleTabRectByScope.delete(scopeKey);
    }
    syncSegmentedTabIndicator(styleTrack, activeStyleBtn, {
      animate: Boolean(previousRect),
      fromRect: previousRect,
    });
  }

  toolbarContainer.querySelectorAll("[data-edit-style]").forEach((styleButton) => {
    styleButton.addEventListener("click", () => {
      const nextStyle = styleButton.getAttribute("data-edit-style");
      if (!nextStyle || styleButton.classList.contains("active")) return;
      const currentActive = styleTrack?.querySelector(".mj-edit-style-btn.active");
      if (currentActive && currentActive.offsetWidth > 0) {
        pendingStyleTabRectByScope.set(scopeKey, {
          left: currentActive.offsetLeft,
          width: currentActive.offsetWidth,
        });
      }
      triggerHaptic("selection");
      callbacks.onStyleChange?.(nextStyle);
    });
  });

  const packingTrigger = toolbarContainer.querySelector("[data-edit-packing-trigger]");
  if (packingTrigger) {
    const language = toolbarEl?.getAttribute("data-edit-language") || lastEditLanguage || "en";
    const currentPacking = normalizeBentoPackingMode(
      toolbarEl?.getAttribute("data-edit-packing"),
      "smart"
    );
    const packingIcons = {
      off: "mdi:view-grid-outline",
      smart: "mdi:view-quilt-outline",
      strict: "mdi:view-dashboard",
    };
    packingTrigger.addEventListener("click", (clickEvent) => {
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      openTopLayerDropdownMenu({
        hostElement: callbacks.hostElement || toolbarContainer,
        triggerElement: packingTrigger,
        selectedValue: currentPacking,
        align: "auto",
        minWidth: 268,
        maxWidth: 344,
        ariaLabel: translateEditor("toolbar.packing_label", language),
        items: BENTO_VALID_PACKING_MODES.map((modeOption) => ({
          value: modeOption,
          label: translateEditor(`toolbar.packing_${modeOption}`, language),
          subtitle: translateEditor(`toolbar.packing_${modeOption}_desc`, language),
          icon: packingIcons[modeOption],
        })),
        onSelect: (selectedMode) => {
          callbacks.onPackingChange?.(selectedMode);
        },
      });
    });
  }

  toolbarContainer.querySelector("[data-edit-toggle-standby]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    callbacks.onToggleStandby?.();
  });

  toolbarContainer.querySelector("[data-edit-toggle-scenes]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    callbacks.onToggleScenes?.();
  });

  toolbarContainer.querySelector("[data-edit-toggle-sync-scope]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    if (typeof callbacks.onToggleSyncScope === "function") {
      callbacks.onToggleSyncScope();
    } else {
      togglePrefsSyncScope(lastEditHass);
    }
  });

  toolbarContainer.querySelector("[data-edit-open-add]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    callbacks.onOpenAdd?.();
  });

  toolbarContainer.querySelector("[data-edit-undo]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    if (typeof callbacks.onUndo === "function") {
      callbacks.onUndo();
    } else {
      undoLastEditStep();
    }
  });

  toolbarContainer.querySelector("[data-edit-reset]")?.addEventListener("click", () => {
    triggerHaptic("medium");
    callbacks.onReset?.();
  });

  toolbarContainer.querySelector("[data-edit-done]")?.addEventListener("click", () => {
    triggerHaptic("selection");
    if (typeof callbacks.onDone === "function") {
      callbacks.onDone();
    } else {
      commitEditMode();
    }
  });
}

/**
 * Renders the top-left remove button, optional demo badge, top-right frosted drag/size cluster,
 * and bottom-right curved corner resize grip for a tile in Edit Mode.
 */
export function renderTileEditOverlaysHtml({
  key,
  label,
  sizeToken = "1x1",
  userSizeToken = "",
  isUserSized = false,
  isStandbyPreview = false,
  isCustomEntity = false,
  showSizeControls = true,
  language = "en",
}) {
  const safeKey = escapeHtml(key);
  const safeLabel = escapeHtml(label || key);
  const resolvedUserSize =
    isUserSized && userSizeToken && userSizeToken !== "auto"
      ? normalizeBentoSize(userSizeToken)
      : normalizeBentoSize(sizeToken);
  const displaySizeKey = isUserSized ? `size.${resolvedUserSize}` : "size.auto";
  const sizeBadgeText = translateEditor(displaySizeKey, language);

  return `
    <button
      type="button"
      class="mj-edit-hide-btn"
      data-edit-hide="${safeKey}"
      aria-label="${escapeHtml(translateEditor(isCustomEntity ? "tile.remove" : "tile.hide", language, { name: label || key }))}"
    >
      <ha-icon icon="${isCustomEntity ? "mdi:close" : "mdi:minus"}"></ha-icon>
    </button>
    ${
      isStandbyPreview
        ? `<span class="mj-edit-demo-pill">${escapeHtml(translateEditor("tile.demo_badge", language))}</span>`
        : ""
    }
    <span class="mj-edit-tile-cluster">
      ${
        isCustomEntity
          ? `
            <button
              type="button"
              class="mj-edit-custom-btn"
              data-edit-custom="${safeKey}"
              title="${escapeHtml(translateEditor("tile.edit", language, { name: label || key }))}"
              aria-label="${escapeHtml(translateEditor("tile.edit", language, { name: label || key }))}"
            >
              <ha-icon icon="mdi:pencil-outline"></ha-icon>
            </button>
          `
          : ""
      }
      <span
        class="mj-edit-drag-handle"
        data-edit-drag-handle="${safeKey}"
        aria-label="${escapeHtml(translateEditor("tile.drag", language, { name: label || key }))}"
      >
        <ha-icon icon="mdi:drag"></ha-icon>
      </span>
      ${
        showSizeControls
          ? `
            <button
              type="button"
              class="mj-edit-size-pill ${isUserSized ? "is-custom-size" : ""}"
              data-edit-size-trigger="${safeKey}"
              aria-haspopup="listbox"
              aria-expanded="false"
              aria-label="${escapeHtml(`${translateEditor("tile.size_label", language)}: ${safeLabel}`)}"
            >
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(sizeBadgeText)}</span>
              <ha-icon icon="mdi:chevron-down"></ha-icon>
            </button>
          `
          : ""
      }
    </span>
    ${
      showSizeControls
        ? `
          <span
            class="mj-edit-resize-handle"
            data-edit-resize-handle="${safeKey}"
            aria-label="${escapeHtml(translateEditor("tile.resize", language, { name: label || key }))}"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M 15.5 6.5 L 15.5 11.2 C 15.5 13.6 13.6 15.5 11.2 15.5 L 6.5 15.5"
                stroke="currentColor"
                stroke-width="2.6"
                stroke-linecap="round"
              />
            </svg>
          </span>
        `
        : ""
    }
  `;
}

/**
 * Renders the leading drag grip and trailing circular remove button for a Home header chip
 * in Edit Mode so the chip icon is never obscured.
 */
export function renderChipEditOverlaysHtml({
  key,
  label,
  isCustomEntity = false,
  language = "en",
}) {
  const safeKey = escapeHtml(key);
  return {
    dragGripHtml: `
      <span
        class="mj-chip-drag-grip"
        data-edit-drag-handle="${safeKey}"
        aria-label="${escapeHtml(translateEditor("tile.drag", language, { name: label || key }))}"
      >
        <ha-icon icon="mdi:drag-vertical"></ha-icon>
      </span>
    `,
    editButtonHtml: isCustomEntity
      ? `
        <button
          type="button"
          class="mj-chip-edit-custom-btn"
          data-edit-custom="${safeKey}"
          title="${escapeHtml(translateEditor("tile.edit", language, { name: label || key }))}"
          aria-label="${escapeHtml(translateEditor("tile.edit", language, { name: label || key }))}"
        >
          <ha-icon icon="mdi:pencil-outline"></ha-icon>
        </button>
      `
      : "",
    removeButtonHtml: `
      <button
        type="button"
        class="mj-chip-remove-btn"
        data-edit-hide="${safeKey}"
        aria-label="${escapeHtml(translateEditor(isCustomEntity ? "tile.remove" : "tile.hide", language, { name: label || key }))}"
      >
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    `,
  };
}


// ---------------------------------------------------------------------------
// Interactive Bento Grid & Chip Strip Pointer Controllers
// ---------------------------------------------------------------------------

/**
 * Attaches hybrid drag-and-drop reorder, smooth elastic curved-corner resize,
 * size dropdown menu, remove button, and keyboard reorder handlers to a Bento grid.
 *
 * @returns {Function} Cleanup function removing active gestures, timers, and menus.
 */
export function attachBentoGridEditor({
  shadowRoot,
  gridElement,
  hostElement,
  language = "en",
  itemSelector = ".launcher-tile",
  showSizeControls = true,
  onGestureStateChange,
  onHide,
  onEditCustom,
  onSizeSelect,
  onReorderCommit,
  onResizePreview,
  onResizeCommit,
}) {
  if (!shadowRoot || !gridElement) {
    return () => {};
  }

  let activeDropdownClose = null;
  let activeCleanup = null;
  let isDisposed = false;

  const closeActiveDropdown = () => {
    if (typeof activeDropdownClose === "function") {
      const closeFn = activeDropdownClose;
      activeDropdownClose = null;
      closeFn();
    }
  };

  // 1. Hide ("-") buttons
  gridElement.querySelectorAll("[data-edit-hide]").forEach((hideButton) => {
    const key = hideButton.getAttribute("data-edit-hide");
    if (!key) return;
    hideButton.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.preventDefault();
      pointerEvent.stopPropagation();
    });
    const runHide = (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeActiveDropdown();
      triggerHaptic("selection");
      onHide?.(key);
    };
    hideButton.addEventListener("click", runHide);
  });

  // 1b. Edit custom entity pencil buttons
  gridElement.querySelectorAll("[data-edit-custom]").forEach((editButton) => {
    const key = editButton.getAttribute("data-edit-custom");
    if (!key) return;
    editButton.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.preventDefault();
      pointerEvent.stopPropagation();
    });
    editButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeActiveDropdown();
      triggerHaptic("selection");
      onEditCustom?.(key);
    });
  });

  // 2. Size pill dropdown buttons (prevents focus-scroll and pauses live hass re-renders while open)
  if (showSizeControls) {
    gridElement.querySelectorAll("[data-edit-size-trigger]").forEach((sizeTrigger) => {
      const key = sizeTrigger.getAttribute("data-edit-size-trigger");
      if (!key) return;
      sizeTrigger.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.preventDefault();
        pointerEvent.stopPropagation();
      });
      const openSizeMenu = (event) => {
        event.preventDefault();
        event.stopPropagation();
        triggerHaptic("selection");
        closeActiveDropdown();
        const tileElement = sizeTrigger.closest(itemSelector);
        const isUserSized = sizeTrigger.classList.contains("is-custom-size");
        const rawUserSize = tileElement?.getAttribute("data-user-size");
        const currentSize = isUserSized
          ? normalizeBentoSize(
              rawUserSize && rawUserSize !== "auto"
                ? rawUserSize
                : tileElement?.getAttribute("data-bento-size")
            )
          : "auto";
        onGestureStateChange?.(true);
        activeDropdownClose = openTopLayerDropdownMenu({
          hostElement,
          triggerElement: sizeTrigger,
          selectedValue: currentSize,
          align: "right",
          minWidth: 120,
          maxWidth: 156,
          ariaLabel: translateEditor("tile.size_label", language),
          items: BENTO_VALID_SIZES.map((sizeOption) => ({
            value: sizeOption,
            label: translateEditor(`size.${sizeOption}`, language),
          })),
          onSelect: (selectedSize) => {
            activeDropdownClose = null;
            onGestureStateChange?.(false);
            onSizeSelect?.(key, selectedSize);
          },
          onClose: () => {
            activeDropdownClose = null;
            onGestureStateChange?.(false);
          },
        });
      };
      sizeTrigger.addEventListener("click", openSizeMenu);
    });
  }

  // 3. Curved bottom-right corner resize gesture with smooth elastic preview frame + FLIP
  if (showSizeControls) {
    gridElement.querySelectorAll("[data-edit-resize-handle]").forEach((resizeHandle) => {
      const key = resizeHandle.getAttribute("data-edit-resize-handle");
      if (!key) return;

      resizeHandle.addEventListener("pointerdown", (startEvent) => {
        if (startEvent.button !== 0 || isDisposed) {
          return;
        }
        if (
          startEvent.pointerType === "touch" &&
          isTouchInViewportEdgeZone(
            startEvent.clientX,
            window.innerWidth || 0,
            TOUCH_HANDLE_EDGE_GUARD_PX
          )
        ) {
          return;
        }
        if (startEvent.pointerType !== "touch" && startEvent.cancelable) {
          startEvent.preventDefault();
        }
        startEvent.stopPropagation();
        closeActiveDropdown();

        const tileElement = resizeHandle.closest(itemSelector);
        if (!tileElement) {
          return;
        }

        const activePointerId = startEvent.pointerId;
        const startSize = normalizeBentoSize(tileElement.getAttribute("data-bento-size") || "1x1");
        const startCols = startSize === "2x1" || startSize === "2x2" ? 2 : 1;
        const startRows = startSize === "1x2" || startSize === "2x2" ? 2 : 1;
        const tileRect = tileElement.getBoundingClientRect();
        const gridStyle = window.getComputedStyle(gridElement);
        const gapPx = parseFloat(gridStyle.columnGap || gridStyle.gap || "8") || 8;
        const rowGapPx = parseFloat(gridStyle.rowGap || gridStyle.gap || "8") || 8;
        const gridColsCount = gridStyle.gridTemplateColumns
          ? gridStyle.gridTemplateColumns.split(" ").filter(Boolean).length
          : 2;
        const maxCols = Math.min(2, Math.max(1, gridColsCount));
        const colWidth =
          startCols === 2 ? Math.max(60, (tileRect.width - gapPx) / 2) : tileRect.width;
        const rowHeight =
          startRows === 2 ? Math.max(44, (tileRect.height - rowGapPx) / 2) : tileRect.height;

        const minFrameW = colWidth * 0.85;
        const maxFrameW = maxCols >= 2 ? colWidth * 2 + gapPx + 14 : colWidth + 14;
        const minFrameH = rowHeight * 0.85;
        const maxFrameH = rowHeight * 2 + rowGapPx + 14;

        const startX = startEvent.clientX;
        const startY = startEvent.clientY;
        let currentSnappedSize = startSize;
        let hasStartedResize = false;
        let hudPopTimer = null;
        let previewFrame = null;
        let framePos = null;
        let resizeHud = null;
        let hudPos = null;

        const updatePreviewFrame = (left, top, width, height) => {
          if (!previewFrame || !framePos) return;
          previewFrame.style.transform = `translate3d(${left - framePos.offsetX}px, ${top - framePos.offsetY}px, 0)`;
          previewFrame.style.width = `${Math.round(width)}px`;
          previewFrame.style.height = `${Math.round(height)}px`;
        };

        const positionHud = (clientX, clientY) => {
          if (!resizeHud || !hudPos) return;
          const hudX = Math.max(8, Math.min(window.innerWidth - 64, clientX - 24)) - hudPos.offsetX;
          const hudY = Math.max(8, clientY - 40) - hudPos.offsetY;
          resizeHud.style.transform = `translate3d(${hudX}px, ${hudY}px, 0)`;
        };

        const beginResizeSession = (clientX, clientY) => {
          if (hasStartedResize || isDisposed) {
            return;
          }
          hasStartedResize = true;
          tileElement.classList.add("is-resizing-source");
          onGestureStateChange?.(true);
          triggerHaptic("light");

          // Elastic preview frame anchored to tile's top-left corner.
          previewFrame = document.createElement("div");
          previewFrame.className = "mj-resize-preview-frame";
          framePos = createFixedPositioner(shadowRoot, previewFrame);
          updatePreviewFrame(tileRect.left, tileRect.top, tileRect.width, tileRect.height);

          resizeHud = document.createElement("div");
          resizeHud.className = "mj-resize-hud";
          resizeHud.textContent = translateEditor(`size.${currentSnappedSize}`, language);
          hudPos = createFixedPositioner(shadowRoot, resizeHud);
          positionHud(clientX, clientY);

          try {
            resizeHandle.setPointerCapture(activePointerId);
          } catch {
            // Ignore environments without pointer capture.
          }
        };

        const onPointerMove = (moveEvent) => {
          if (moveEvent.pointerId !== activePointerId) {
            return;
          }
          const deltaX = moveEvent.clientX - startX;
          const deltaY = moveEvent.clientY - startY;

          if (!hasStartedResize) {
            if (Math.hypot(deltaX, deltaY) < HANDLE_DRAG_START_DISTANCE_PX) {
              return;
            }
            beginResizeSession(moveEvent.clientX, moveEvent.clientY);
          }
          if (moveEvent.cancelable) {
            moveEvent.preventDefault();
          }

          // Smooth elastic clamping for the live preview frame.
          const rawW = tileRect.width + deltaX;
          const rawH = tileRect.height + deltaY;
          const clampedW = Math.max(minFrameW, Math.min(maxFrameW, rawW));
          const clampedH = Math.max(minFrameH, Math.min(maxFrameH, rawH));
          const liveTileRect = tileElement.getBoundingClientRect();
          updatePreviewFrame(liveTileRect.left, liveTileRect.top, clampedW, clampedH);
          positionHud(moveEvent.clientX, moveEvent.clientY);

          const nextSize = computeSnappedBentoSize({
            startSize,
            deltaX,
            deltaY,
            colWidth,
            rowHeight,
            maxCols,
          });

          if (nextSize !== currentSnappedSize) {
            const beforeRects = captureItemRects(gridElement, itemSelector);
            tileElement.classList.remove("bento-1x1", "bento-2x1", "bento-1x2", "bento-2x2");
            tileElement.classList.add(`bento-${nextSize}`);
            tileElement.setAttribute("data-bento-size", nextSize);
            onResizePreview?.(tileElement, key, nextSize);
            const sizePillLabel = tileElement.querySelector(".mj-edit-size-pill > span");
            if (sizePillLabel) {
              sizePillLabel.textContent = translateEditor(`size.${nextSize}`, language);
            }
            playFlipTransition(gridElement, itemSelector, beforeRects, "", 240);
            currentSnappedSize = nextSize;
            if (resizeHud) {
              resizeHud.textContent = translateEditor(`size.${currentSnappedSize}`, language);
              if (!prefersReducedMotion()) {
                resizeHud.classList.add("is-pop");
                if (hudPopTimer !== null) window.clearTimeout(hudPopTimer);
                hudPopTimer = window.setTimeout(() => {
                  hudPopTimer = null;
                  resizeHud?.classList.remove("is-pop");
                }, 160);
              }
            }
            triggerHaptic("selection");
          }
        };

        const finishResize = (commitChanges) => {
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("pointercancel", onPointerCancel);
          if (hudPopTimer !== null) {
            window.clearTimeout(hudPopTimer);
            hudPopTimer = null;
          }
          activeCleanup = null;
          if (!hasStartedResize) {
            return;
          }
          tileElement.classList.remove("is-resizing-source");
          resizeHud?.remove();
          resizeHud = null;

          const activeFrame = previewFrame;
          previewFrame = null;
          const settledRect = tileElement.getBoundingClientRect();
          if (activeFrame && !prefersReducedMotion() && activeFrame.isConnected) {
            activeFrame.style.transition =
              "transform 180ms cubic-bezier(0.22, 1, 0.36, 1), width 180ms cubic-bezier(0.22, 1, 0.36, 1), height 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease";
            activeFrame.style.transform = `translate3d(${settledRect.left - framePos.offsetX}px, ${settledRect.top - framePos.offsetY}px, 0)`;
            activeFrame.style.width = `${Math.round(settledRect.width)}px`;
            activeFrame.style.height = `${Math.round(settledRect.height)}px`;
            activeFrame.style.opacity = "0";
            window.setTimeout(() => activeFrame.remove(), 190);
          } else {
            activeFrame?.remove();
          }

          onGestureStateChange?.(false);
          if (
            commitChanges &&
            (currentSnappedSize !== startSize ||
              !tileElement.querySelector(".mj-edit-size-pill")?.classList.contains("is-custom-size"))
          ) {
            onResizeCommit?.(key, currentSnappedSize);
          }
        };

        const onPointerUp = (upEvent) => {
          if (upEvent.pointerId !== activePointerId) return;
          finishResize(true);
        };
        const onPointerCancel = (cancelEvent) => {
          if (cancelEvent.pointerId !== activePointerId) return;
          finishResize(false);
        };

        window.addEventListener("pointermove", onPointerMove, { passive: false });
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerCancel);
        activeCleanup = () => finishResize(false);
      });
    });
  }

  // 4. Hybrid drag-and-drop reorder + keyboard reordering
  const detachDrag = attachHybridDragReorder({
    shadowRoot,
    containerElement: gridElement,
    itemSelector,
    onGestureStateChange,
    onHide,
    onReorderCommit,
    onBeforeStart: closeActiveDropdown,
  });

  return () => {
    isDisposed = true;
    closeActiveDropdown();
    if (typeof activeCleanup === "function") {
      activeCleanup();
    }
    detachDrag();
  };
}

/**
 * Attaches hybrid drag-and-drop reorder, remove button, and keyboard reorder handlers
 * to the Home Top chips strip in Edit Mode.
 *
 * @returns {Function} Cleanup function removing active gestures and timers.
 */
export function attachChipStripEditor({
  shadowRoot,
  stripElement,
  chipSelector = ".home-chip.is-editing",
  onGestureStateChange,
  onHide,
  onEditCustom,
  onReorderCommit,
}) {
  if (!shadowRoot || !stripElement) {
    return () => {};
  }

  stripElement.querySelectorAll("[data-edit-custom]").forEach((editButton) => {
    const key = editButton.getAttribute("data-edit-custom");
    if (!key) return;
    editButton.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.preventDefault();
      pointerEvent.stopPropagation();
    });
    editButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      triggerHaptic("selection");
      onEditCustom?.(key);
    });
  });

  stripElement.querySelectorAll("[data-edit-hide]").forEach((hideButton) => {
    const key = hideButton.getAttribute("data-edit-hide");
    if (!key) return;
    hideButton.addEventListener("pointerdown", (pointerEvent) => {
      pointerEvent.preventDefault();
      pointerEvent.stopPropagation();
    });
    hideButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      triggerHaptic("selection");
      onHide?.(key);
    });
  });

  return attachHybridDragReorder({
    shadowRoot,
    containerElement: stripElement,
    itemSelector: chipSelector,
    onGestureStateChange,
    onHide,
    onReorderCommit,
  });
}

function attachHybridDragReorder({
  shadowRoot,
  containerElement,
  itemSelector,
  onGestureStateChange,
  onHide,
  onReorderCommit,
  onBeforeStart,
}) {
  let activeSessionCleanup = null;
  let isDisposed = false;

  const itemElements = Array.from(containerElement.querySelectorAll(itemSelector));
  itemElements.forEach((itemElement) => {
    const itemKey = itemElement.getAttribute("data-edit-key");
    if (!itemKey) {
      return;
    }

    // Keyboard reorder (Alt + Arrows) & Delete to hide
    itemElement.addEventListener("keydown", (keyboardEvent) => {
      if (keyboardEvent.target !== itemElement) {
        return;
      }
      if (keyboardEvent.key === "Delete" || keyboardEvent.key === "Backspace") {
        keyboardEvent.preventDefault();
        triggerHaptic("selection");
        onHide?.(itemKey);
        return;
      }
      if (!keyboardEvent.altKey) {
        return;
      }
      const direction =
        keyboardEvent.key === "ArrowLeft" || keyboardEvent.key === "ArrowUp"
          ? -1
          : keyboardEvent.key === "ArrowRight" || keyboardEvent.key === "ArrowDown"
            ? 1
            : 0;
      if (!direction) {
        return;
      }
      keyboardEvent.preventDefault();
      const orderedKeys = collectCurrentVisibleOrder(containerElement, itemSelector);
      const currentIndex = orderedKeys.indexOf(itemKey);
      const nextIndex = currentIndex + direction;
      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= orderedKeys.length) {
        return;
      }
      const targetKey = orderedKeys[nextIndex];
      const nextOrder = computeReorderedKeys(orderedKeys, [], itemKey, targetKey);
      triggerHaptic("selection");
      onReorderCommit?.(nextOrder);
    });

    // Suppress mobile long-press context menu while holding to drag
    itemElement.addEventListener("contextmenu", (contextEvent) => {
      contextEvent.preventDefault();
    });

    itemElement.addEventListener("pointerdown", (startEvent) => {
      if (startEvent.button !== 0 || isDisposed) {
        return;
      }
      if (
        startEvent.target?.closest?.(
          "[data-edit-hide], [data-edit-size-trigger], [data-edit-resize-handle]"
        )
      ) {
        return;
      }

      const activePointerId = startEvent.pointerId;
      const isHandlePress = Boolean(startEvent.target?.closest?.("[data-edit-drag-handle]"));
      const isTouchPointer = startEvent.pointerType === "touch";
      if (
        isTouchPointer &&
        isTouchInViewportEdgeZone(
          startEvent.clientX,
          window.innerWidth || 0,
          isHandlePress ? TOUCH_HANDLE_EDGE_GUARD_PX : TOUCH_EDGE_SWIPE_GUARD_PX
        )
      ) {
        return;
      }
      const startX = startEvent.clientX;
      const startY = startEvent.clientY;
      let latestClientX = startX;
      let latestClientY = startY;
      let hasStartedDrag = false;
      let hasOrderChanged = false;
      let touchLiftTimer = null;
      let autoScrollRaf = null;
      let ghostController = null;
      let grabOffsetX = 0;
      let grabOffsetY = 0;
      let swapCooldownUntilMs = 0;
      let lastSwappedKey = null;
      let hasLeftLastSwapped = true;
      let lastSwapX = 0;
      let lastSwapY = 0;
      let prevOverscroll = "";
      const scrollContainer = findScrollableAncestor(containerElement);
      const initialScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
      const initialScrollLeft = scrollContainer ? scrollContainer.scrollLeft : 0;
      const initialWindowScrollY = typeof window !== "undefined" ? window.scrollY || 0 : 0;
      let arePendingGuardsAttached = false;

      const hasPendingScrollChanged = () =>
        (scrollContainer &&
          (Math.abs(scrollContainer.scrollTop - initialScrollTop) > 1 ||
            Math.abs(scrollContainer.scrollLeft - initialScrollLeft) > 1)) ||
        Math.abs((window.scrollY || 0) - initialWindowScrollY) > 1;

      const onPendingScroll = () => {
        if (!hasStartedDrag) {
          cleanupSession(false);
        }
      };

      const onSecondaryPointerDown = (otherEvent) => {
        if (!hasStartedDrag && otherEvent.pointerId !== activePointerId) {
          cleanupSession(false);
        }
      };

      const detachPendingGuards = () => {
        if (!arePendingGuardsAttached) {
          return;
        }
        arePendingGuardsAttached = false;
        window.removeEventListener("scroll", onPendingScroll, true);
        if (scrollContainer && scrollContainer !== window) {
          scrollContainer.removeEventListener("scroll", onPendingScroll);
        }
        window.removeEventListener("pointerdown", onSecondaryPointerDown, true);
      };

      const stopAutoScroll = () => {
        if (autoScrollRaf !== null) {
          window.cancelAnimationFrame(autoScrollRaf);
          autoScrollRaf = null;
        }
      };

      const stepAutoScroll = () => {
        if (!hasStartedDrag || isDisposed) {
          autoScrollRaf = null;
          return;
        }
        const edgeThreshold = 72;
        const viewportH = window.innerHeight || 0;
        let scrollDelta = 0;
        if (latestClientY < edgeThreshold) {
          scrollDelta = -Math.ceil(((edgeThreshold - latestClientY) / edgeThreshold) * 10);
        } else if (viewportH > 0 && latestClientY > viewportH - edgeThreshold) {
          scrollDelta = Math.ceil(((latestClientY - (viewportH - edgeThreshold)) / edgeThreshold) * 10);
        }
        if (scrollDelta !== 0 && scrollContainer) {
          scrollContainer.scrollTop += scrollDelta;
        }
        autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);
      };

      const beginDragSession = (currentClientX, currentClientY, anchorX = currentClientX, anchorY = currentClientY) => {
        if (hasStartedDrag || isDisposed) {
          return;
        }
        hasStartedDrag = true;
        detachPendingGuards();
        onBeforeStart?.();
        onGestureStateChange?.(true);
        triggerHaptic(isTouchPointer ? "medium" : "light");

        prevOverscroll = document.documentElement?.style?.overscrollBehavior || "";
        if (document.documentElement?.style) {
          document.documentElement.style.overscrollBehavior = "none";
        }

        const sourceRect = itemElement.getBoundingClientRect();
        grabOffsetX = anchorX - sourceRect.left;
        grabOffsetY = anchorY - sourceRect.top;

        ghostController = createFloatingGhost(shadowRoot, itemElement, sourceRect);
        itemElement.classList.add("is-dragging-source");
        ghostController.positionGhost(
          currentClientX - grabOffsetX,
          currentClientY - grabOffsetY,
          1.03
        );
        autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);

        try {
          itemElement.setPointerCapture(activePointerId);
        } catch {
          // Ignore unsupported pointer capture environments.
        }
      };

      const onPointerMove = (moveEvent) => {
        if (moveEvent.pointerId !== activePointerId) {
          return;
        }
        latestClientX = moveEvent.clientX;
        latestClientY = moveEvent.clientY;
        const deltaX = latestClientX - startX;
        const deltaY = latestClientY - startY;

        if (!hasStartedDrag) {
          if (isTouchPointer && !isHandlePress) {
            if (Math.hypot(deltaX, deltaY) > TOUCH_HOLD_CANCEL_DISTANCE_PX || hasPendingScrollChanged()) {
              cleanupSession(false);
            }
            return;
          }
          const startThreshold = isHandlePress
            ? HANDLE_DRAG_START_DISTANCE_PX
            : MOUSE_DRAG_START_DISTANCE_PX;
          if (Math.hypot(deltaX, deltaY) < startThreshold) {
            return;
          }
          beginDragSession(latestClientX, latestClientY, startX, startY);
        }

        if (moveEvent.cancelable) {
          moveEvent.preventDefault();
        }

        ghostController?.positionGhost(
          latestClientX - grabOffsetX,
          latestClientY - grabOffsetY,
          1.03
        );

        const nowMs = Date.now();
        if (nowMs < swapCooldownUntilMs) {
          return;
        }

        const measuredRects = [];
        const rectByKey = new Map();
        containerElement.querySelectorAll(itemSelector).forEach((candidate) => {
          const candidateKey = candidate.getAttribute("data-edit-key");
          if (!candidateKey) return;
          const rect = candidate.getBoundingClientRect();
          const entry = {
            key: candidateKey,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
          };
          measuredRects.push(entry);
          rectByKey.set(candidateKey, entry);
        });

        const targetKey = resolveDropTargetKey(
          measuredRects,
          itemKey,
          latestClientX,
          latestClientY
        );
        if (lastSwappedKey && targetKey !== lastSwappedKey) {
          hasLeftLastSwapped = true;
        }
        if (!targetKey) {
          return;
        }

        const targetRect = rectByKey.get(targetKey) || null;
        if (
          !shouldAllowGridSwap({
            targetKey,
            targetRect,
            lastSwappedKey,
            hasLeftLastSwapped,
            lastSwapX,
            lastSwapY,
            pointerX: latestClientX,
            pointerY: latestClientY,
          })
        ) {
          return;
        }

        const beforeRects = captureItemRects(containerElement, itemSelector);
        const didMove = reorderDomElement(containerElement, itemSelector, itemKey, targetKey);
        if (didMove) {
          swapCooldownUntilMs = nowMs + 220;
          lastSwappedKey = targetKey;
          hasLeftLastSwapped = false;
          lastSwapX = latestClientX;
          lastSwapY = latestClientY;
          hasOrderChanged = true;
          playFlipTransition(containerElement, itemSelector, beforeRects, itemKey, 200);
          triggerHaptic("selection");
        }
      };

      const onTouchMove = (touchEvent) => {
        if (hasStartedDrag && touchEvent.cancelable) {
          touchEvent.preventDefault();
        }
      };

      const cleanupSession = (shouldCommit) => {
        if (touchLiftTimer !== null) {
          window.clearTimeout(touchLiftTimer);
          touchLiftTimer = null;
        }
        detachPendingGuards();
        stopAutoScroll();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerCancel);
        if (activeSessionCleanup === cancelActive) {
          activeSessionCleanup = null;
        }
        if (hasStartedDrag) {
          if (document.documentElement?.style) {
            document.documentElement.style.overscrollBehavior = prevOverscroll;
          }
          const finalOrder =
            shouldCommit && hasOrderChanged
              ? collectCurrentVisibleOrder(containerElement, itemSelector)
              : null;
          const settledGhost = ghostController;
          ghostController = null;

          if (settledGhost && !prefersReducedMotion() && shouldCommit && settledGhost.ghostElement.isConnected) {
            const landRect = itemElement.getBoundingClientRect();
            settledGhost.ghostElement.style.transition =
              "transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease";
            settledGhost.positionGhost(landRect.left, landRect.top, 1);
            settledGhost.ghostElement.style.opacity = "0.95";
            window.setTimeout(() => {
              settledGhost.ghostElement.remove();
              itemElement.classList.remove("is-dragging-source");
              onGestureStateChange?.(false);
              if (finalOrder) {
                onReorderCommit?.(finalOrder);
              }
            }, 165);
          } else {
            settledGhost?.ghostElement?.remove();
            itemElement.classList.remove("is-dragging-source");
            onGestureStateChange?.(false);
            if (finalOrder) {
              onReorderCommit?.(finalOrder);
            }
          }
        }
      };

      const cancelActive = () => cleanupSession(false);
      const onPointerUp = (upEvent) => {
        if (upEvent.pointerId !== activePointerId) return;
        cleanupSession(true);
      };
      const onPointerCancel = (cancelEvent) => {
        if (cancelEvent.pointerId !== activePointerId) return;
        cleanupSession(false);
      };

      activeSessionCleanup = cancelActive;
      window.addEventListener("pointermove", onPointerMove, { passive: false });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerCancel);

      if (isHandlePress) {
        if (!isTouchPointer && startEvent.cancelable) {
          startEvent.preventDefault();
        }
      } else if (isTouchPointer) {
        arePendingGuardsAttached = true;
        window.addEventListener("scroll", onPendingScroll, { passive: true, capture: true });
        if (scrollContainer && scrollContainer !== window) {
          scrollContainer.addEventListener("scroll", onPendingScroll, { passive: true });
        }
        window.addEventListener("pointerdown", onSecondaryPointerDown, { passive: true, capture: true });
        touchLiftTimer = window.setTimeout(() => {
          touchLiftTimer = null;
          if (
            Math.hypot(latestClientX - startX, latestClientY - startY) > TOUCH_HOLD_CANCEL_DISTANCE_PX ||
            hasPendingScrollChanged()
          ) {
            cleanupSession(false);
            return;
          }
          beginDragSession(latestClientX, latestClientY);
        }, TOUCH_DRAG_HOLD_DELAY_MS);
      }
    });
  });

  return () => {
    isDisposed = true;
    if (typeof activeSessionCleanup === "function") {
      activeSessionCleanup();
    }
  };
}
