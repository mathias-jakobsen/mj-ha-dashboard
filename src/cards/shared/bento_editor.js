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
  HA_FONT_FAMILY,
  getDropdownTriggerCss,
  getFilterChipCss,
  getIconButtonCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSegmentedTabsCss,
} from "./card_styles.js";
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
import {
  bindNativeDialogClose,
  configureAdaptiveDialog,
  consumeHistoryEntryWithBack,
  copyThemeVars,
  escapeHtml,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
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
    "toolbar.add_chip": "Add chip",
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
    "empty.chips": "All header chips are hidden.",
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
    "toolbar.add_chip": "Tilføj chip",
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
    "empty.chips": "Alle top-chips er skjult.",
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
  const dialogTag = customElements.get("ha-adaptive-dialog")
    ? "ha-adaptive-dialog"
    : customElements.get("ha-dialog")
      ? "ha-dialog"
      : null;

  if (!dialogTag) {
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

  const dialogElement = document.createElement(dialogTag);
  configureAdaptiveDialog(dialogElement, { tagName: dialogTag, allowModeChange: true });
  if (lastEditHass) {
    dialogElement.hass = lastEditHass;
  }
  dialogElement.headerTitle = titleText;
  dialogElement.setAttribute("header-title", titleText);
  dialogElement.style.setProperty("--ha-dialog-max-width", "440px");
  dialogElement.style.setProperty("--dialog-content-padding", "0");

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
        padding: 4px 16px 20px;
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

  dialogElement.appendChild(hostElement);

  let isClosing = false;
  let cleanupTimer = null;
  let didPushPromptHistory = false;

  const finalizeRemoval = () => {
    if (cleanupTimer !== null) {
      window.clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    window.removeEventListener("popstate", onPromptPopState, true);
    window.removeEventListener("location-changed", onPromptLocationChanged);
    if (didPushPromptHistory && window.history.state?.mjUnsavedPrompt) {
      didPushPromptHistory = false;
      consumeHistoryEntryWithBack();
    }
    if (dialogElement.parentNode) {
      dialogElement.parentNode.removeChild(dialogElement);
    }
    if (activeUnsavedDialog === dialogElement) {
      activeUnsavedDialog = null;
      activeUnsavedDialogClose = null;
    }
  };

  const closePrompt = (fromPopState = false) => {
    if (isClosing) {
      return;
    }
    isClosing = true;
    try {
      dialogElement.open = false;
    } catch {
      // Ignore closed state errors.
    }
    if (!fromPopState && didPushPromptHistory && window.history.state?.mjUnsavedPrompt) {
      didPushPromptHistory = false;
      consumeHistoryEntryWithBack();
    }
    cleanupTimer = window.setTimeout(finalizeRemoval, 320);
  };

  const onPromptPopState = (popEvent) => {
    if (!isClosing && didPushPromptHistory && !window.history.state?.mjUnsavedPrompt) {
      didPushPromptHistory = false;
      if (typeof popEvent?.stopImmediatePropagation === "function") {
        popEvent.stopImmediatePropagation();
      }
      closePrompt(true);
      onResolved?.("keep");
    }
  };

  const onPromptLocationChanged = () => {
    if (!isClosing) {
      closePrompt(true);
      onResolved?.("keep");
    }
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

  bindNativeDialogClose(dialogElement, finalizeRemoval, { tagName: dialogTag });
  document.body.appendChild(dialogElement);
  if (!shouldSkipHistoryBack) {
    try {
      window.history.pushState({ mjUnsavedPrompt: true }, "");
      didPushPromptHistory = true;
    } catch {
      didPushPromptHistory = false;
    }
  }
  window.addEventListener("popstate", onPromptPopState, true);
  window.addEventListener("location-changed", onPromptLocationChanged);
  activeUnsavedDialog = dialogElement;
  activeUnsavedDialogClose = closePrompt;
  window.requestAnimationFrame(() => {
    try {
      dialogElement.open = true;
    } catch {
      // Ignore disconnected dialog.
    }
  });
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

/**
 * Moves `draggedKey` to the index currently occupied by `targetKey` inside `visibleKeys`,
 * preserving `hiddenKeys` afterward for stable storage ordering.
 *
 * @param {Array<string>} visibleKeys - Ordered keys of visible items.
 * @param {Array<string>} hiddenKeys - Ordered keys of hidden items.
 * @param {string} draggedKey - Key being dragged.
 * @param {string} targetKey - Target key whose slot is being occupied.
 * @returns {Array<string>} Updated complete key order array.
 */
export function computeReorderedKeys(visibleKeys, hiddenKeys, draggedKey, targetKey) {
  const safeVisible = Array.isArray(visibleKeys) ? [...visibleKeys] : [];
  const safeHidden = Array.isArray(hiddenKeys) ? [...hiddenKeys] : [];
  if (!draggedKey || !targetKey || draggedKey === targetKey) {
    return [...safeVisible, ...safeHidden];
  }
  const fromIndex = safeVisible.indexOf(draggedKey);
  const toIndex = safeVisible.indexOf(targetKey);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
    return [...safeVisible, ...safeHidden];
  }
  safeVisible.splice(fromIndex, 1);
  safeVisible.splice(toIndex, 0, draggedKey);
  return [...safeVisible, ...safeHidden];
}

/**
 * Merges a newly reordered subset of visible keys back into the full stored order while
 * preserving the relative slots of any unlisted (e.g. currently hidden standby) keys.
 *
 * @param {Array<string>} previousOrder - Existing full key order.
 * @param {Array<string>} nextVisibleOrder - Newly ordered visible keys.
 * @param {Array<string>} [hiddenKeys=[]] - Explicitly user-hidden keys appended at the end.
 * @returns {Array<string>} Merged complete order array without duplicates.
 */
export function mergeVisibleOrderPreservingUnlisted(
  previousOrder,
  nextVisibleOrder,
  hiddenKeys = []
) {
  const safePrev = Array.isArray(previousOrder) ? previousOrder : [];
  const safeVisible = Array.isArray(nextVisibleOrder) ? nextVisibleOrder : [];
  const safeHidden = Array.isArray(hiddenKeys) ? hiddenKeys : [];

  const visibleSet = new Set(safeVisible);
  const hiddenSet = new Set(safeHidden);
  const merged = [];
  const emitted = new Set();
  let visibleCursor = 0;

  for (const existingKey of safePrev) {
    if (!existingKey || emitted.has(existingKey) || hiddenSet.has(existingKey)) {
      continue;
    }
    if (visibleSet.has(existingKey)) {
      while (visibleCursor < safeVisible.length && emitted.has(safeVisible[visibleCursor])) {
        visibleCursor += 1;
      }
      if (visibleCursor < safeVisible.length) {
        const nextKey = safeVisible[visibleCursor];
        merged.push(nextKey);
        emitted.add(nextKey);
        visibleCursor += 1;
      }
    } else {
      merged.push(existingKey);
      emitted.add(existingKey);
    }
  }

  for (const remainingVisible of safeVisible) {
    if (remainingVisible && !emitted.has(remainingVisible)) {
      merged.push(remainingVisible);
      emitted.add(remainingVisible);
    }
  }

  for (const hiddenKey of safeHidden) {
    if (hiddenKey && !emitted.has(hiddenKey)) {
      merged.push(hiddenKey);
      emitted.add(hiddenKey);
    }
  }

  return merged;
}

/**
 * Resolves the snapped Bento size (`1x1`, `2x1`, `1x2`, `2x2`) from a bottom-right corner
 * resize pointer delta using a 42% cell-step threshold for crisp, jitter-free snapping.
 *
 * @param {Object} params - Resize calculation parameters.
 * @param {string} params.startSize - Starting rendered size token (`1x1`, `2x1`, `1x2`, `2x2`).
 * @param {number} params.deltaX - Horizontal pointer delta in px.
 * @param {number} params.deltaY - Vertical pointer delta in px.
 * @param {number} params.colWidth - Width of a single grid column in px.
 * @param {number} params.rowHeight - Height of a single grid row in px.
 * @param {number} [params.maxCols=2] - Maximum columns spanned by a single tile (always <= 2).
 * @returns {"1x1"|"2x1"|"1x2"|"2x2"} Snapped size token.
 */
export function computeSnappedBentoSize({
  startSize,
  deltaX,
  deltaY,
  colWidth,
  rowHeight,
  maxCols = 2,
}) {
  const normalizedStart = normalizeBentoSize(startSize);
  const startCols = normalizedStart === "2x1" || normalizedStart === "2x2" ? 2 : 1;
  const startRows = normalizedStart === "1x2" || normalizedStart === "2x2" ? 2 : 1;

  const safeColWidth = Math.max(48, Number(colWidth) || 140);
  const safeRowHeight = Math.max(36, Number(rowHeight) || 56);
  const horizontalThreshold = safeColWidth * 0.42;
  const verticalThreshold = safeRowHeight * 0.42;

  let nextCols = startCols;
  if (maxCols >= 2) {
    if (startCols === 1 && deltaX >= horizontalThreshold) {
      nextCols = 2;
    } else if (startCols === 2 && deltaX <= -horizontalThreshold) {
      nextCols = 1;
    }
  } else {
    nextCols = 1;
  }

  let nextRows = startRows;
  if (startRows === 1 && deltaY >= verticalThreshold) {
    nextRows = 2;
  } else if (startRows === 2 && deltaY <= -verticalThreshold) {
    nextRows = 1;
  }

  return `${nextCols}x${nextRows}`;
}

/**
 * Resolves the target item key under `(pointerX, pointerY)` across mixed-size 2D Bento grids
 * or wrapped horizontal chip strips. Uses an inner core hit-box for targets larger than the
 * dragged element to prevent accidental edge swaps, with nearest-center fallback.
 *
 * @param {Array<{ key: string, left: number, right: number, top: number, bottom: number }>} itemRects - Measured rects.
 * @param {string} draggedKey - Key currently being dragged.
 * @param {number} pointerX - Viewport pointer X coordinate.
 * @param {number} pointerY - Viewport pointer Y coordinate.
 * @returns {string|null} Target item key (or `null` if pointer is still over dragged item / out of range).
 */
export function resolveDropTargetKey(itemRects, draggedKey, pointerX, pointerY) {
  if (!Array.isArray(itemRects) || itemRects.length === 0) {
    return null;
  }

  const draggedRect = itemRects.find((rect) => rect.key === draggedKey);
  const draggedArea = draggedRect
    ? Math.max(1, (draggedRect.right - draggedRect.left) * (draggedRect.bottom - draggedRect.top))
    : 0;

  // 1. Direct hit test first (with gentle core inset when dragging a small tile onto a larger one).
  for (const rect of itemRects) {
    if (
      pointerX >= rect.left &&
      pointerX <= rect.right &&
      pointerY >= rect.top &&
      pointerY <= rect.bottom
    ) {
      if (rect.key === draggedKey) {
        return null;
      }
      const targetW = rect.right - rect.left;
      const targetH = rect.bottom - rect.top;
      const targetArea = Math.max(1, targetW * targetH);
      if (draggedArea > 0 && targetArea > draggedArea * 1.45) {
        const insetX = Math.min(18, targetW * 0.12);
        const insetY = Math.min(18, targetH * 0.12);
        if (
          pointerX < rect.left + insetX ||
          pointerX > rect.right - insetX ||
          pointerY < rect.top + insetY ||
          pointerY > rect.bottom - insetY
        ) {
          return null;
        }
      }
      return rect.key;
    }
  }

  // 2. Fallback to nearest tile/chip center within a reasonable proximity radius.
  let bestKey = null;
  let bestDistanceSq = Number.POSITIVE_INFINITY;
  for (const rect of itemRects) {
    const centerX = (rect.left + rect.right) / 2;
    const centerY = (rect.top + rect.bottom) / 2;
    const distanceSq = (pointerX - centerX) ** 2 + (pointerY - centerY) ** 2;
    if (distanceSq < bestDistanceSq) {
      bestDistanceSq = distanceSq;
      bestKey = rect.key;
    }
  }

  if (!bestKey || bestKey === draggedKey) {
    return null;
  }
  return bestKey;
}

/**
 * Resolves the destination index for a dragged row in a 1D vertical sortable list using
 * untransformed slot geometry (`offsetTop` / `offsetHeight`). Comparing the dragged item's
 * vertical center strictly against each neighbor's untransformed midpoint makes FLIP-driven
 * ping-pong oscillation mathematically impossible for both uniform and variable-height rows.
 *
 * @param {Array<{ top: number, bottom: number }>} slotBoxes - Untransformed layout slots in DOM order.
 * @param {number} draggedIndex - Current index of the dragged item in `slotBoxes`.
 * @param {number} draggedCenterY - Vertical center of the dragged item in the same coordinate space.
 * @returns {number} Target index (`draggedIndex` when no swap should occur).
 */
export function resolveVerticalListDropTargetIndex(slotBoxes, draggedIndex, draggedCenterY) {
  if (
    !Array.isArray(slotBoxes) ||
    slotBoxes.length < 2 ||
    draggedIndex < 0 ||
    draggedIndex >= slotBoxes.length ||
    !Number.isFinite(draggedCenterY)
  ) {
    return draggedIndex;
  }

  let targetIndex = draggedIndex;
  for (let index = draggedIndex + 1; index < slotBoxes.length; index += 1) {
    const slot = slotBoxes[index];
    const midpoint = (slot.top + slot.bottom) / 2;
    if (draggedCenterY > midpoint) {
      targetIndex = index;
    } else {
      break;
    }
  }
  if (targetIndex !== draggedIndex) {
    return targetIndex;
  }

  for (let index = draggedIndex - 1; index >= 0; index -= 1) {
    const slot = slotBoxes[index];
    const midpoint = (slot.top + slot.bottom) / 2;
    if (draggedCenterY < midpoint) {
      targetIndex = index;
    } else {
      break;
    }
  }
  return targetIndex;
}

/**
 * Anti-ping-pong guard for mixed-size Bento grids: prevents immediately swapping back with
 * the tile that just traded places when the pointer remains inside the larger tile's new box.
 *
 * @param {Object} params - Guard state.
 * @param {string|null} params.targetKey - Candidate drop target key.
 * @param {{ left: number, right: number, top: number, bottom: number }|null} params.targetRect - Candidate rect.
 * @param {string|null} params.lastSwappedKey - Key most recently swapped with.
 * @param {boolean} params.hasLeftLastSwapped - Whether pointer left `lastSwappedKey` since the swap.
 * @param {number} params.lastSwapX - Pointer X at the previous swap.
 * @param {number} params.lastSwapY - Pointer Y at the previous swap.
 * @param {number} params.pointerX - Current pointer X.
 * @param {number} params.pointerY - Current pointer Y.
 * @returns {boolean} True when swapping is intentional and safe.
 */
export function shouldAllowGridSwap({
  targetKey,
  targetRect,
  lastSwappedKey,
  hasLeftLastSwapped,
  lastSwapX,
  lastSwapY,
  pointerX,
  pointerY,
}) {
  if (!targetKey || !targetRect) {
    return false;
  }
  if (!lastSwappedKey || targetKey !== lastSwappedKey || hasLeftLastSwapped) {
    return true;
  }
  const moveDx = pointerX - lastSwapX;
  const moveDy = pointerY - lastSwapY;
  if (Math.hypot(moveDx, moveDy) < 32) {
    return false;
  }
  const targetCenterX = (targetRect.left + targetRect.right) / 2;
  const targetCenterY = (targetRect.top + targetRect.bottom) / 2;
  const toCenterX = targetCenterX - lastSwapX;
  const toCenterY = targetCenterY - lastSwapY;
  return moveDx * toCenterX + moveDy * toCenterY > 0;
}

// ---------------------------------------------------------------------------
// Shared Native Plus Edit Mode CSS (100% Light & Dark theme safe)
// ---------------------------------------------------------------------------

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

function getFloatingEditDockCss() {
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
 * Returns the currently mounted floating Edit Mode dock portal element (or null).
 */
export function getFloatingEditDockPortal() {
  return editDockPortalEl && editDockPortalEl.isConnected !== false ? editDockPortalEl : null;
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
// FLIP animation & floating ghost utilities
// ---------------------------------------------------------------------------

function prefersReducedMotion() {
  return Boolean(
    typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  );
}

export function captureEditElementsRects(container, itemSelector) {
  const rects = new Map();
  const elements = new Map();
  if (!container || typeof container.querySelectorAll !== "function") {
    return { rects, elements, containerRect: null };
  }
  const containerRect =
    typeof container.getBoundingClientRect === "function"
      ? container.getBoundingClientRect()
      : null;
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    if (itemElement.classList?.contains?.("mj-edit-exit-ghost")) {
      return;
    }
    const key = itemElement.getAttribute("data-edit-key");
    if (key && typeof itemElement.getBoundingClientRect === "function") {
      const rect = itemElement.getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        rects.set(key, rect);
        elements.set(key, itemElement);
      }
    }
  });
  return { rects, elements, containerRect };
}

/**
 * Smoothly animates entering or exiting Edit Mode using GPU-composited WAAPI:
 * - Persistent elements matching `previousSnapshot` glide into their new slot via WAAPI FLIP.
 * - Newly revealed elements (e.g. standby previews on enter) fade and settle in smoothly.
 * - Removed elements (e.g. standby previews on exit) dissolve cleanly in-place as non-interactive
 *   ghost clones behind the gliding live items so closing Edit Mode never snaps abruptly.
 */
export function animateEditModeTransition(
  container,
  itemSelector,
  previousSnapshot,
  { isEnteringEdit = false, durationMs = 320 } = {}
) {
  if (!container || typeof container.querySelectorAll !== "function") {
    return;
  }
  if (prefersReducedMotion()) {
    return;
  }
  if (isEnteringEdit) {
    container.classList?.add?.("is-edit-entering");
    window.setTimeout(() => {
      container.classList?.remove?.("is-edit-entering");
    }, durationMs + 40);
  }

  const prevMap =
    previousSnapshot instanceof Map
      ? previousSnapshot
      : previousSnapshot?.rects instanceof Map
        ? previousSnapshot.rects
        : new Map();
  const prevElements =
    previousSnapshot?.elements instanceof Map ? previousSnapshot.elements : new Map();
  const hasPrev = prevMap.size > 0;
  if (!hasPrev) {
    return;
  }

  const nextKeys = new Set();
  const nextContainerRect =
    typeof container.getBoundingClientRect === "function"
      ? container.getBoundingClientRect()
      : null;

  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    if (itemElement.classList?.contains?.("mj-edit-exit-ghost")) {
      return;
    }
    const key = itemElement.getAttribute("data-edit-key");
    if (!key) {
      return;
    }
    nextKeys.add(key);
    const previousRect = prevMap.get(key);
    if (previousRect) {
      const nextRect =
        typeof itemElement.getBoundingClientRect === "function"
          ? itemElement.getBoundingClientRect()
          : null;
      if (!nextRect || (nextRect.width === 0 && nextRect.height === 0)) {
        return;
      }
      const deltaX = previousRect.left - nextRect.left;
      const deltaY = previousRect.top - nextRect.top;
      const distance = Math.hypot(deltaX, deltaY);
      const widthDelta = Math.abs(previousRect.width - nextRect.width);
      const heightDelta = Math.abs(previousRect.height - nextRect.height);
      const hasSizeChange =
        previousRect.width > 0 &&
        previousRect.height > 0 &&
        nextRect.width > 0 &&
        nextRect.height > 0 &&
        (widthDelta > 2 || heightDelta > 2);
      if (distance < 1 && !hasSizeChange) {
        return;
      }
      if (typeof itemElement.animate === "function") {
        if (distance > 900) {
          itemElement.animate([{ opacity: 0.5 }, { opacity: 1 }], {
            duration: 180,
            easing: "ease-out",
          });
        } else if (hasSizeChange) {
          const scaleX = Math.max(0.45, Math.min(2.2, previousRect.width / nextRect.width));
          const scaleY = Math.max(0.45, Math.min(2.2, previousRect.height / nextRect.height));
          itemElement.animate(
            [
              {
                transformOrigin: "top left",
                transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`,
              },
              {
                transformOrigin: "top left",
                transform: "translate3d(0, 0, 0) scale(1, 1)",
              },
            ],
            {
              duration: durationMs,
              easing: "cubic-bezier(0.2, 0.85, 0.25, 1)",
            }
          );
        } else {
          itemElement.animate(
            [
              { transform: `translate3d(${deltaX}px, ${deltaY}px, 0)` },
              { transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: durationMs,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            }
          );
        }
      }
    } else if (typeof itemElement.animate === "function") {
      itemElement.animate(
        [
          { opacity: 0, transform: "scale(0.95)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        {
          duration: 290,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        }
      );
    }
  });

  // Dissolve exiting elements (e.g. standby demo tiles on exit, or individual person chips <-> Persons group)
  // in-place behind gliding live elements so enter and exit transitions feel symmetrical.
  if (
    prevElements.size > 0 &&
    nextContainerRect &&
    typeof container.prepend === "function"
  ) {
    const viewportH = typeof window !== "undefined" ? window.innerHeight || 1200 : 1200;
    let ghostCount = 0;
    for (const [key, prevRect] of prevMap.entries()) {
      if (nextKeys.has(key) || ghostCount >= 8) {
        continue;
      }
      if (prevRect.bottom < -40 || prevRect.top > viewportH + 40) {
        continue;
      }
      const sourceEl = prevElements.get(key);
      if (!sourceEl || typeof sourceEl.cloneNode !== "function") {
        continue;
      }
      const ghostEl = sourceEl.cloneNode(true);
      ghostEl.removeAttribute?.("id");
      ghostEl.removeAttribute?.("data-edit-key");
      ghostEl.setAttribute?.("aria-hidden", "true");
      ghostEl.classList?.add?.("mj-edit-exit-ghost");
      ghostEl.style.position = "absolute";
      ghostEl.style.left = `${Math.round(prevRect.left - nextContainerRect.left)}px`;
      ghostEl.style.top = `${Math.round(prevRect.top - nextContainerRect.top)}px`;
      ghostEl.style.width = `${Math.round(prevRect.width)}px`;
      ghostEl.style.height = `${Math.round(prevRect.height)}px`;
      ghostEl.style.margin = "0";
      ghostEl.style.pointerEvents = "none";
      ghostEl.style.zIndex = "0";
      container.prepend(ghostEl);
      ghostCount += 1;

      const removeGhost = () => {
        if (ghostEl.parentNode) {
          ghostEl.parentNode.removeChild(ghostEl);
        }
      };
      if (typeof ghostEl.animate === "function") {
        const anim = ghostEl.animate(
          [
            { opacity: 0.78, transform: "scale(1)" },
            { opacity: 0, transform: "scale(0.94)" },
          ],
          {
            duration: 250,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            fill: "forwards",
          }
        );
        anim.onfinish = removeGhost;
        anim.oncancel = removeGhost;
        window.setTimeout(removeGhost, 300);
      } else {
        removeGhost();
      }
    }
  }
}

function captureItemRects(container, itemSelector) {
  const rectMap = new Map();
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (key) {
      rectMap.set(key, itemElement.getBoundingClientRect());
    }
  });
  return rectMap;
}

function playFlipTransition(container, itemSelector, previousRects, skipKey = "", durationMs = 220) {
  if (prefersReducedMotion() || previousRects.size === 0) {
    return;
  }
  const elementsToAnimate = [];
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (!key || key === skipKey) {
      return;
    }
    const previousRect = previousRects.get(key);
    if (!previousRect) {
      return;
    }
    const nextRect = itemElement.getBoundingClientRect();
    const deltaX = previousRect.left - nextRect.left;
    const deltaY = previousRect.top - nextRect.top;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < 1) {
      return;
    }
    // Avoid streaking a tile visually across the entire screen on rare large reflows.
    if (distance > 380) {
      itemElement.style.transition = "none";
      itemElement.style.opacity = "0.55";
      elementsToAnimate.push({ element: itemElement, isFadeOnly: true });
      return;
    }
    itemElement.style.transition = "none";
    itemElement.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
    elementsToAnimate.push({ element: itemElement, isFadeOnly: false });
  });

  if (elementsToAnimate.length === 0) {
    return;
  }

  // Force layout flush so inverted transforms commit before animating smoothly back to 0.
  void container.offsetHeight;
  for (const entry of elementsToAnimate) {
    const { element: itemElement, isFadeOnly } = entry;
    if (isFadeOnly) {
      itemElement.style.transition = "opacity 160ms ease";
      itemElement.style.opacity = "";
    } else {
      itemElement.style.transition = `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      itemElement.style.transform = "";
    }
    const cleanup = () => {
      itemElement.style.transition = "";
      itemElement.style.opacity = "";
      itemElement.removeEventListener("transitionend", cleanup);
    };
    itemElement.addEventListener("transitionend", cleanup, { once: true });
    window.setTimeout(cleanup, durationMs + 60);
  }
}

function createFixedPositioner(shadowRoot, element) {
  element.style.transform = "translate3d(0, 0, 0)";
  shadowRoot.appendChild(element);
  const baseRect = element.getBoundingClientRect();
  return {
    offsetX: baseRect.left,
    offsetY: baseRect.top,
  };
}

function createFloatingGhost(shadowRoot, sourceElement, sourceRect) {
  const ghostElement = sourceElement.cloneNode(true);
  ghostElement.classList.remove("is-dragging-source");
  ghostElement.classList.add("mj-drag-ghost");
  ghostElement.style.transition = "none";
  ghostElement.style.width = `${sourceRect.width}px`;
  ghostElement.style.height = `${sourceRect.height}px`;
  const { offsetX, offsetY } = createFixedPositioner(shadowRoot, ghostElement);

  const positionGhost = (viewportLeft, viewportTop, scale = 1.03) => {
    ghostElement.style.transform = `translate3d(${viewportLeft - offsetX}px, ${viewportTop - offsetY}px, 0) scale(${scale})`;
  };

  positionGhost(sourceRect.left, sourceRect.top, 1.03);
  return { ghostElement, positionGhost };
}

export function findScrollableAncestor(element) {
  let current = element;
  while (current) {
    if (current instanceof HTMLElement) {
      const style = window.getComputedStyle(current);
      const overflowY = style.overflowY;
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        current.scrollHeight > current.clientHeight + 4
      ) {
        return current;
      }
    }
    if (current.parentNode) {
      current = current.parentNode;
    } else if (current.host) {
      current = current.host;
    } else {
      break;
    }
  }
  return document.scrollingElement || document.documentElement;
}

function reorderDomElement(container, itemSelector, draggedKey, targetKey) {
  const items = Array.from(container.querySelectorAll(itemSelector));
  const draggedElement = items.find((node) => node.getAttribute("data-edit-key") === draggedKey);
  const targetElement = items.find((node) => node.getAttribute("data-edit-key") === targetKey);
  if (!draggedElement || !targetElement || draggedElement === targetElement) {
    return false;
  }
  const draggedIndex = items.indexOf(draggedElement);
  const targetIndex = items.indexOf(targetElement);
  if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
    return false;
  }
  if (draggedIndex < targetIndex) {
    targetElement.after(draggedElement);
  } else {
    targetElement.before(draggedElement);
  }
  return true;
}

function collectCurrentVisibleOrder(container, itemSelector) {
  const keys = [];
  container.querySelectorAll(itemSelector).forEach((itemElement) => {
    const key = itemElement.getAttribute("data-edit-key");
    if (key) {
      keys.push(key);
    }
  });
  return keys;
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
