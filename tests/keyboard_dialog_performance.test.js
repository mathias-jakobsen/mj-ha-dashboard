import assert from "node:assert/strict";
import test from "node:test";

import {
  MODAL_OVERLAY_STATE_EVENT,
  NESTED_DIALOG_STATE_EVENT,
  acquireModalOverlayLock,
  createAdaptiveDialogSession,
  getActiveAdaptiveDialogCount,
  getActiveModalOverlayCount,
} from "../src/cards/shared/dialog_host.js";
import {
  hasObservedElementWidthChanged,
  isHorizontalViewportResize,
  isTextEntryFocusEvent,
} from "../src/cards/shared/navbar_helpers.js";
import { configureAdaptiveDialog } from "../src/cards/shared/ui_helpers.js";

test("isHorizontalViewportResize ignores pure vertical keyboard resizes", () => {
  assert.equal(isHorizontalViewportResize(412, 412), false);
  assert.equal(isHorizontalViewportResize(412, 412.2), false);
  assert.equal(isHorizontalViewportResize(412, 840), true);
  assert.equal(isHorizontalViewportResize(0, 412), true);
  assert.equal(isHorizontalViewportResize(412, 0), false);
});

test("hasObservedElementWidthChanged ignores height-only ResizeObserver ticks", () => {
  const widthCache = new WeakMap();
  const panelEl = { id: "panel" };

  // Initial observation records the element's width
  assert.equal(
    hasObservedElementWidthChanged(
      [{ target: panelEl, contentRect: { width: 412, height: 915 } }],
      widthCache
    ),
    true
  );

  // Android virtual keyboard shrinks panel height while width stays 412px -> ignored
  assert.equal(
    hasObservedElementWidthChanged(
      [{ target: panelEl, contentRect: { width: 412, height: 540 } }],
      widthCache
    ),
    false
  );

  // Keyboard closes and height grows back to 915px -> still ignored
  assert.equal(
    hasObservedElementWidthChanged(
      [{ target: panelEl, contentRect: { width: 412, height: 915 } }],
      widthCache
    ),
    false
  );

  // Sidebar toggle or fold/unfold changes width -> handled
  assert.equal(
    hasObservedElementWidthChanged(
      [{ target: panelEl, contentRect: { width: 840, height: 915 } }],
      widthCache
    ),
    true
  );
});

test("createAdaptiveDialogSession emits nested dialog count and sets GPU-friendly scrim tokens", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalCustomElements = globalThis.customElements;

  const dispatchedEvents = [];
  const createdDialogs = [];

  const createMockElement = (tagName) => {
    const attrs = new Map();
    const styles = new Map();
    const listeners = new Map();
    return {
      tagName: tagName.toUpperCase(),
      children: [],
      style: {
        setProperty(name, value) {
          styles.set(name, value);
        },
        getPropertyValue(name) {
          return styles.get(name) || "";
        },
        removeProperty(name) {
          styles.delete(name);
        },
      },
      setAttribute(name, value) {
        attrs.set(name, String(value));
      },
      hasAttribute(name) {
        return attrs.has(name);
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
      addEventListener(type, fn) {
        listeners.set(type, fn);
      },
      removeEventListener(type) {
        listeners.delete(type);
      },
      remove() {
        this.removed = true;
      },
      _styles: styles,
      _listeners: listeners,
    };
  };

  const mountTarget = createMockElement("div");

  globalThis.customElements = {
    get(tagName) {
      return tagName === "ha-adaptive-dialog" ? class {} : undefined;
    },
  };
  globalThis.document = {
    body: mountTarget,
    createElement(tagName) {
      const element = createMockElement(tagName);
      if (tagName === "ha-adaptive-dialog") {
        createdDialogs.push(element);
      }
      return element;
    },
  };
  globalThis.window = {
    location: { href: "https://example.local/dashboard" },
    history: {
      state: {},
      pushState() {},
      back() {},
    },
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame() {
      return 1;
    },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    dispatchEvent(event) {
      dispatchedEvents.push(event);
      return true;
    },
  };

  try {
    assert.equal(getActiveAdaptiveDialogCount(), 0);
    const session = createAdaptiveDialogSession({
      mountTarget,
      flexcontent: false,
      allowModeChange: false,
    });

    const opened = session.open({ title: "Edit task", pushHistory: false });
    assert.equal(opened, true);
    assert.equal(getActiveAdaptiveDialogCount(), 1);
    assert.equal(getActiveModalOverlayCount(), 1);
    assert.equal(
      dispatchedEvents.some((ev) => ev?.type === NESTED_DIALOG_STATE_EVENT && ev?.detail?.openCount === 1),
      true
    );
    assert.equal(
      dispatchedEvents.some((ev) => ev?.type === MODAL_OVERLAY_STATE_EVENT && ev?.detail?.openCount === 1),
      true
    );

    const dialogEl = createdDialogs[0];
    assert.equal(dialogEl._styles.get("--ha-bottom-sheet-scrim-backdrop-filter"), "none");
    assert.equal(dialogEl._styles.get("--ha-dialog-scrim-backdrop-filter"), "none");
    assert.equal(dialogEl._styles.get("--ha-bottom-sheet-scrim-color"), "rgba(0, 0, 0, 0.32)");

    session.close({ animate: false, popHistory: false });
    assert.equal(getActiveAdaptiveDialogCount(), 0);
    assert.equal(getActiveModalOverlayCount(), 0);
    assert.equal(
      dispatchedEvents.some((ev) => ev?.type === NESTED_DIALOG_STATE_EVENT && ev?.detail?.openCount === 0),
      true
    );
  } finally {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.customElements = originalCustomElements;
  }
});

test("acquireModalOverlayLock is idempotent and preferDialogTag mounts ha-dialog when available", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalCustomElements = globalThis.customElements;

  const events = [];
  const createdTags = [];

  globalThis.window = {
    location: { href: "https://example.local/todo" },
    history: { state: {}, pushState() {}, back() {} },
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame() {
      return 1;
    },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    dispatchEvent(event) {
      events.push(event);
      return true;
    },
  };

  const makeEl = (tagName) => ({
    tagName: tagName.toUpperCase(),
    style: { setProperty() {}, removeProperty() {} },
    setAttribute() {},
    hasAttribute: () => false,
    appendChild() {},
    addEventListener() {},
    removeEventListener() {},
    remove() {},
  });

  const mountTarget = makeEl("div");
  globalThis.document = {
    body: mountTarget,
    createElement(tagName) {
      createdTags.push(tagName);
      return makeEl(tagName);
    },
  };
  globalThis.customElements = {
    get(tagName) {
      return tagName === "ha-dialog" || tagName === "ha-adaptive-dialog" ? class {} : undefined;
    },
  };

  try {
    const releaseA = acquireModalOverlayLock("popup:#todo");
    const releaseB = acquireModalOverlayLock("dialog:edit");
    assert.equal(getActiveModalOverlayCount(), 2);
    releaseA();
    releaseA(); // idempotent double release
    assert.equal(getActiveModalOverlayCount(), 1);
    releaseB();
    assert.equal(getActiveModalOverlayCount(), 0);
    assert.equal(events.at(-1)?.type, MODAL_OVERLAY_STATE_EVENT);
    assert.equal(events.at(-1)?.detail?.openCount, 0);

    const dialogSession = createAdaptiveDialogSession({
      mountTarget,
      preferDialogTag: "ha-dialog",
      flexcontent: false,
      allowModeChange: false,
    });
    assert.equal(dialogSession.open({ title: "Edit task", pushHistory: false }), true);
    assert.equal(createdTags.includes("ha-dialog"), true);
    assert.equal(createdTags.includes("ha-adaptive-dialog"), false);
    assert.equal(getActiveModalOverlayCount(), 1);
    dialogSession.close({ animate: false, popHistory: false });
    assert.equal(getActiveModalOverlayCount(), 0);
  } finally {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.customElements = originalCustomElements;
  }
});

test("isTextEntryFocusEvent detects text/search/HA inputs and ignores buttons/checkboxes/sliders", () => {
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "INPUT", type: "search" }] }),
    true
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "INPUT", type: "text" }] }),
    true
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "HA-INPUT" }] }),
    true
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "TEXTAREA" }] }),
    true
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "DIV", isContentEditable: true }] }),
    true
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "INPUT", type: "range" }] }),
    false
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "INPUT", type: "checkbox" }] }),
    false
  );
  assert.equal(
    isTextEntryFocusEvent({ composedPath: () => [{ tagName: "BUTTON" }] }),
    false
  );
});

test("configureAdaptiveDialog applies GPU-friendly scrim tokens uniformly", () => {
  const styles = new Map();
  const mockDialog = {
    tagName: "HA-ADAPTIVE-DIALOG",
    setAttribute() {},
    style: {
      setProperty(k, v) {
        styles.set(k, v);
      },
    },
  };
  configureAdaptiveDialog(mockDialog, { allowModeChange: false });
  assert.equal(mockDialog.allowModeChange, undefined);
  assert.equal(styles.get("--ha-bottom-sheet-scrim-backdrop-filter"), "none");
  assert.equal(styles.get("--ha-dialog-scrim-backdrop-filter"), "none");
  assert.equal(styles.get("--ha-bottom-sheet-scrim-color"), "rgba(0, 0, 0, 0.32)");
  assert.equal(styles.get("--mdc-dialog-scrim-color"), "rgba(0, 0, 0, 0.32)");
});
