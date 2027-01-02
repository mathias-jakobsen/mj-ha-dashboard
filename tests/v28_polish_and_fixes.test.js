import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

// Lightweight self-contained DOM mock for unit testing card & helper logic in Node.
const registeredElements = new Map();
const storage = new Map();

class MockClassList {
  constructor() {
    this._set = new Set();
  }
  add(...items) {
    items.forEach((i) => this._set.add(i));
  }
  remove(...items) {
    items.forEach((i) => this._set.delete(i));
  }
  toggle(item, force) {
    if (force === undefined) {
      if (this._set.has(item)) {
        this._set.delete(item);
        return false;
      }
      this._set.add(item);
      return true;
    }
    if (force) {
      this._set.add(item);
      return true;
    }
    this._set.delete(item);
    return false;
  }
  contains(item) {
    return this._set.has(item);
  }
}

class MockElement {
  constructor(tagName = "div") {
    this.tagName = String(tagName || "div").toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.parentNode = null;
    this.hidden = false;
    this.isConnected = false;
    this.classList = new MockClassList();
    this._attrs = new Map();
    this._listeners = new Map();
    this.style = {
      filter: "",
      opacity: "",
      pointerEvents: "",
      transition: "",
      userSelect: "",
      width: "",
      transform: "",
      display: "",
      setProperty(k, v) {
        this[k] = v;
      },
      removeProperty(k) {
        delete this[k];
      },
    };
    this._innerHTML = "";
    this.shadowRoot = null;
  }

  set className(val) {
    this.classList = new MockClassList();
    String(val || "")
      .split(/\s+/)
      .filter(Boolean)
      .forEach((c) => this.classList.add(c));
  }

  get className() {
    return Array.from(this.classList._set).join(" ");
  }

  get previousElementSibling() {
    if (!this.parentElement) return null;
    const idx = this.parentElement.children.indexOf(this);
    return idx > 0 ? this.parentElement.children[idx - 1] : null;
  }

  get id() {
    return this._attrs.get("id") || "";
  }

  set id(val) {
    this._attrs.set("id", String(val || ""));
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(html) {
    this._innerHTML = String(html || "");
    if (this._innerHTML === "") {
      this.children = [];
    }
  }

  get offsetWidth() {
    return 100;
  }

  attachShadow() {
    const sr = new MockElement("#shadow-root");
    sr.host = this;
    this.shadowRoot = sr;
    return sr;
  }

  get firstChild() {
    return this.children[0] || null;
  }

  insertBefore(child, refNode) {
    if (!child) return child;
    child.parentElement = this.tagName === "#SHADOW-ROOT" ? null : this;
    child.parentNode = this;
    child.isConnected = this.isConnected || this.tagName === "BODY";
    const idx = refNode ? this.children.indexOf(refNode) : -1;
    if (idx >= 0) {
      this.children.splice(idx, 0, child);
    } else {
      this.children.unshift(child);
    }
    return child;
  }

  appendChild(child) {
    if (!child) return child;
    child.parentElement = this.tagName === "#SHADOW-ROOT" ? null : this;
    child.parentNode = this;
    child.isConnected = this.isConnected || this.tagName === "BODY";
    this.children.push(child);
    return child;
  }

  removeChild(child) {
    const idx = this.children.indexOf(child);
    if (idx >= 0) {
      this.children.splice(idx, 1);
      child.parentElement = null;
      child.parentNode = null;
      child.isConnected = false;
    }
    return child;
  }

  remove() {
    this.parentNode?.removeChild?.(this);
  }

  setAttribute(k, v) {
    this._attrs.set(k, String(v));
  }

  getAttribute(k) {
    return this._attrs.has(k) ? this._attrs.get(k) : null;
  }

  removeAttribute(k) {
    this._attrs.delete(k);
  }

  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, new Set());
    this._listeners.get(type).add(fn);
  }

  removeEventListener(type, fn) {
    this._listeners.get(type)?.delete(fn);
  }

  dispatchEvent(ev) {
    const list = this._listeners.get(ev?.type);
    if (list) {
      for (const fn of list) fn(ev);
    }
    return true;
  }

  getRootNode() {
    let cur = this;
    while (cur.parentNode) {
      cur = cur.parentNode;
    }
    return cur;
  }

  getElementById(targetId) {
    return this._find((el) => el.id === targetId);
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  querySelectorAll(selector) {
    const parts = String(selector || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const out = [];
    const visit = (node) => {
      for (const child of node.children || []) {
        if (parts.some((sel) => matchesSimpleSelector(child, sel))) {
          out.push(child);
        }
        visit(child);
      }
    };
    visit(this);
    return out;
  }

  _find(predicate) {
    for (const child of this.children || []) {
      if (predicate(child)) return child;
      const nested = child._find?.(predicate);
      if (nested) return nested;
    }
    return null;
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, width: 200, height: 40, right: 200, bottom: 40 };
  }
}

function matchesSimpleSelector(el, sel) {
  if (!el || !sel) return false;
  const normalized = String(sel).replace(/^:scope\s*>\s*/i, "").trim();
  if (normalized.startsWith(".")) return el.classList.contains(normalized.slice(1));
  if (normalized.startsWith("#")) return el.id === normalized.slice(1);
  return el.tagName === normalized.toUpperCase();
}

const mockBody = new MockElement("body");
mockBody.isConnected = true;

globalThis.HTMLElement = MockElement;
globalThis.CustomEvent = class CustomEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
};
globalThis.customElements = {
  get(name) {
    return registeredElements.get(name);
  },
  define(name, ctor) {
    registeredElements.set(name, ctor);
  },
};
globalThis.document = {
  body: mockBody,
  documentElement: new MockElement("html"),
  getElementById(id) {
    return mockBody.getElementById(id);
  },
  createElement(tag) {
    const Ctor = registeredElements.get(String(tag).toLowerCase());
    if (Ctor) {
      const inst = new Ctor();
      inst.tagName = String(tag).toUpperCase();
      return inst;
    }
    return new MockElement(tag);
  },
  querySelector() {
    return null;
  },
  querySelectorAll() {
    return [];
  },
  addEventListener() {},
  removeEventListener() {},
};
globalThis.window = {
  innerWidth: 1280,
  innerHeight: 800,
  location: { pathname: "/home", hash: "", search: "" },
  history: {
    state: null,
    pushState(s) {
      this.state = s;
    },
    replaceState(s) {
      this.state = s;
    },
    back() {},
  },
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
  },
  matchMedia: () => ({ matches: false }),
  getComputedStyle: () => ({ getPropertyValue: () => "" }),
  requestAnimationFrame: (cb) => {
    cb();
    return 1;
  },
  cancelAnimationFrame() {},
  setTimeout: (cb) => {
    void cb;
    return 1;
  },
  clearTimeout() {},
  setInterval: () => 1,
  clearInterval() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return true;
  },
  customCards: [],
};
globalThis.getComputedStyle = globalThis.window.getComputedStyle;
globalThis.requestAnimationFrame = globalThis.window.requestAnimationFrame;

const { openMediaPlayerPopup } = await import("../src/cards/shared/media_player_popup.js");
const { syncSegmentedTabIndicator } = await import("../src/cards/shared/ui_helpers.js");
const { toggleSpeakerQueueSwitch } = await import("../src/cards/shared/music_playback.js");
const { resolveDynamicLightingTileTone } = await import("../src/cards/shared/dynamic_lighting_math.js");
const { resolveVehicleMapEntities } = await import("../src/cards/mj-vehicle-map-card.js");
const { generateRoomView } = await import("../src/strategy/views/room.js");
const { generateVehiclesView } = await import("../src/strategy/views/vehicles.js");
const { resolveStrategyOptions } = await import("../src/strategy/config/defaults.js");
const {
  clearEditFocusBackdrop,
  setEditModeScope,
  syncEditFocusBackdrop,
} = await import("../src/cards/shared/bento_editor.js");

test("openMediaPlayerPopup imports normalizeComparableText and opens without ReferenceError", () => {
  const source = fs.readFileSync(
    path.join(REPO_ROOT, "src/cards/shared/media_player_popup.js"),
    "utf8"
  );
  assert.match(
    source,
    /import\s*\{[\s\S]*\bnormalizeComparableText\b[\s\S]*\}\s*from\s*"\.\/ui_helpers\.js"/,
    "media_player_popup.js must import normalizeComparableText from ui_helpers.js"
  );

  if (!customElements.get("ha-adaptive-dialog")) {
    class MockAdaptiveDialog extends HTMLElement {}
    customElements.define("ha-adaptive-dialog", MockAdaptiveDialog);
  }

  const hass = {
    language: "en",
    user: { id: "u1", is_admin: true },
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: { dev_spk: { id: "dev_spk", area_id: "living_room" } },
    entities: {
      "media_player.living_room_speaker": {
        entity_id: "media_player.living_room_speaker",
        device_id: "dev_spk",
        platform: "music_assistant",
      },
    },
    states: {
      "media_player.living_room_speaker": {
        entity_id: "media_player.living_room_speaker",
        state: "playing",
        attributes: {
          friendly_name: "Living room speaker",
          media_title: "Test song",
          media_artist: "Test artist",
          media_album_name: "Test album",
          supported_features: 152511,
          volume_level: 0.4,
        },
      },
    },
    callService: async () => {},
  };

  const beforeChildCount = document.body.children.length;
  assert.doesNotThrow(() => {
    openMediaPlayerPopup(document.body, hass, "media_player.living_room_speaker");
  });
  assert.ok(
    document.body.children.length > beforeChildCount,
    "openMediaPlayerPopup must mount the dialog onto document.body without throwing"
  );
  const dialogHost = document.getElementById("mj-media-player-dialog-portal");
  dialogHost?.close?.(true);
});

test("syncSegmentedTabIndicator animates (does not add no-anim) when animate=true and reduced motion is off", () => {
  const prevMatchMedia = window.matchMedia;
  window.matchMedia = () => ({ matches: false });
  try {
    const track = document.createElement("div");
    const tab1 = document.createElement("button");
    const tab2 = document.createElement("button");
    track.appendChild(tab1);
    track.appendChild(tab2);
    Object.defineProperty(tab1, "offsetLeft", { value: 4, configurable: true });
    Object.defineProperty(tab1, "offsetWidth", { value: 96, configurable: true });
    Object.defineProperty(tab2, "offsetLeft", { value: 100, configurable: true });
    Object.defineProperty(tab2, "offsetWidth", { value: 96, configurable: true });
    track.getBoundingClientRect = () => ({ left: 0, width: 200, top: 0, height: 40 });
    tab1.getBoundingClientRect = () => ({ left: 4, width: 96, top: 4, height: 32 });
    tab2.getBoundingClientRect = () => ({ left: 100, width: 96, top: 4, height: 32 });

    assert.equal(syncSegmentedTabIndicator(track, tab1, { animate: false }), true);
    const indicator = track.querySelector(".mj-tab-indicator");
    assert.ok(indicator, "Indicator element must be created");
    assert.equal(indicator.classList.contains("is-ready"), true);

    let addedNoAnimDuringSlide = false;
    const origAdd = indicator.classList.add.bind(indicator.classList);
    indicator.classList.add = (...classes) => {
      if (classes.includes("no-anim")) {
        addedNoAnimDuringSlide = true;
      }
      return origAdd(...classes);
    };

    assert.equal(syncSegmentedTabIndicator(track, tab2, { animate: true }), true);
    assert.equal(
      addedNoAnimDuringSlide,
      false,
      "syncSegmentedTabIndicator must call prefersReducedMotion() instead of testing the function reference"
    );
    assert.equal(indicator.style.transform, "translateX(100px)");
  } finally {
    window.matchMedia = prevMatchMedia;
  }
});

test("toggleSpeakerQueueSwitch disables repeat before enabling autoplay and toggles crossfade cleanly", async () => {
  const calls = [];
  const hass = {
    states: {
      "media_player.speaker": {
        entity_id: "media_player.speaker",
        state: "playing",
        attributes: { repeat: "all" },
      },
      "switch.speaker_autoplay": { state: "off", attributes: {} },
      "switch.speaker_crossfade": { state: "off", attributes: {} },
    },
    callService: async (domain, service, data) => {
      calls.push({ domain, service, data });
    },
  };

  const autoplayRes = await toggleSpeakerQueueSwitch(hass, {
    switchEntityId: "switch.speaker_autoplay",
    kind: "autoplay",
    playerEntityId: "media_player.speaker",
  });
  assert.equal(autoplayRes.ok, true);
  assert.equal(autoplayRes.nextOn, true);
  assert.equal(autoplayRes.disabledRepeat, true);
  assert.deepEqual(calls, [
    {
      domain: "media_player",
      service: "repeat_set",
      data: { entity_id: "media_player.speaker", repeat: "off" },
    },
    {
      domain: "switch",
      service: "turn_on",
      data: { entity_id: "switch.speaker_autoplay" },
    },
  ]);

  calls.length = 0;
  const crossfadeRes = await toggleSpeakerQueueSwitch(hass, {
    switchEntityId: "switch.speaker_crossfade",
    kind: "crossfade",
    playerEntityId: "media_player.speaker",
  });
  assert.equal(crossfadeRes.ok, true);
  assert.equal(crossfadeRes.nextOn, true);
  assert.equal(crossfadeRes.disabledRepeat, false);
  assert.deepEqual(calls, [
    {
      domain: "switch",
      service: "turn_on",
      data: { entity_id: "switch.speaker_crossfade" },
    },
  ]);
});

test("mj-room-context-card hides #tabs-slot CSS and runtime flag when only 1 tab exists", () => {
  const source = fs.readFileSync(
    path.join(REPO_ROOT, "src/cards/mj-room-context-card.js"),
    "utf8"
  );
  assert.match(source, /#tabs-slot\[hidden\]/);
  assert.match(source, /if \(availableTabs\.length <= 1\) \{\s*tabsSlot\.hidden = true;/);
});

test("resolveDynamicLightingTileTone deepens pale daytime Kelvin colors in Light mode and preserves Dark mode", () => {
  const daytimeKelvinRgb = [255, 209, 163];
  const darkTone = resolveDynamicLightingTileTone(daytimeKelvinRgb, true);
  const lightTone = resolveDynamicLightingTileTone(daytimeKelvinRgb, false);

  assert.deepEqual(darkTone.rgb, daytimeKelvinRgb);
  const lightLum =
    (0.2126 * lightTone.rgb[0] + 0.7152 * lightTone.rgb[1] + 0.0722 * lightTone.rgb[2]) / 255;
  const rawLum = (0.2126 * 255 + 0.7152 * 209 + 0.0722 * 163) / 255;
  assert.ok(
    lightLum < 0.55 && lightLum < rawLum - 0.25,
    `Light mode tone must be substantially higher-contrast than raw 4000 K pastel (got lum=${lightLum.toFixed(2)})`
  );
  assert.match(lightTone.borderColor, /color-mix\(/);
});

test("generateRoomView excludes unlabeled scripts from Scenes by default and supports explicit opt-in", () => {
  const baseHass = {
    language: "en",
    user: { id: "u1", is_admin: true },
    floors: { ground: { floor_id: "ground", name: "Ground floor" } },
    areas: { living: { area_id: "living", name: "Living room", floor_id: "ground" } },
    devices: {},
    entities: {
      "scene.living_gaming": { entity_id: "scene.living_gaming", area_id: "living", labels: [] },
      "script.living_helper": { entity_id: "script.living_helper", area_id: "living", labels: [] },
      "script.living_labeled_scene": {
        entity_id: "script.living_labeled_scene",
        area_id: "living",
        labels: ["scene"],
      },
    },
    states: {
      "scene.living_gaming": { state: "scening", attributes: { friendly_name: "Gaming" } },
      "script.living_helper": { state: "off", attributes: { friendly_name: "Lights - helper" } },
      "script.living_labeled_scene": { state: "off", attributes: { friendly_name: "Movie script" } },
    },
  };

  const defaultView = generateRoomView(resolveStrategyOptions({}), baseHass, "living");
  const defaultSceneEntities = defaultView.sections
    .flatMap((s) => s.cards || [])
    .filter((c) => c.type === "custom:mj-scene-card")
    .map((c) => c.entity);
  assert.deepEqual(
    defaultSceneEntities,
    ["scene.living_gaming", "script.living_labeled_scene"],
    "Room Scenes must include scene.* and explicitly labeled scripts, excluding unlabeled helper scripts"
  );

  const optInView = generateRoomView(
    resolveStrategyOptions({ rooms: { include_scripts_in_scenes: true } }),
    baseHass,
    "living"
  );
  const optInSceneEntities = optInView.sections
    .flatMap((s) => s.cards || [])
    .filter((c) => c.type === "custom:mj-scene-card")
    .map((c) => c.entity);
  assert.ok(
    optInSceneEntities.includes("script.living_helper"),
    "rooms.include_scripts_in_scenes: true must restore including all room scripts under Scenes"
  );
});

test("resolveVehicleMapEntities filters persons cleanly and #vehicle-<slug> popup includes a single-car map", () => {
  const hass = {
    language: "en",
    user: { id: "user_alex", name: "Alex", is_admin: true },
    devices: {
      dev_car: { id: "dev_car", name: "Demo EV", labels: ["vehicle"] },
    },
    entities: {
      "sensor.demo_ev_battery": { entity_id: "sensor.demo_ev_battery", device_id: "dev_car" },
      "device_tracker.demo_ev_location": { entity_id: "device_tracker.demo_ev_location", device_id: "dev_car" },
      "person.alex": { entity_id: "person.alex" },
      "person.sam": { entity_id: "person.sam" },
      "person.untracked": { entity_id: "person.untracked" },
    },
    states: {
      "sensor.demo_ev_battery": { state: "78", attributes: { device_class: "battery", unit_of_measurement: "%" } },
      "device_tracker.demo_ev_location": { state: "home", attributes: { latitude: 55.6, longitude: 12.5 } },
      "person.alex": { state: "home", attributes: { user_id: "user_alex", latitude: 55.61, longitude: 12.51 } },
      "person.sam": { state: "not_home", attributes: { user_id: "user_sam", latitude: 55.7, longitude: 12.6 } },
      "person.untracked": { state: "unknown", attributes: { user_id: "user_x" } },
    },
  };

  const noneRes = resolveVehicleMapEntities(hass, ["device_tracker.demo_ev_location"], "none");
  assert.deepEqual(noneRes.entities, ["device_tracker.demo_ev_location"]);

  const meRes = resolveVehicleMapEntities(hass, ["device_tracker.demo_ev_location"], "me");
  assert.deepEqual(meRes.entities, ["device_tracker.demo_ev_location", "person.alex"]);

  const allRes = resolveVehicleMapEntities(hass, ["device_tracker.demo_ev_location"], "all");
  assert.deepEqual(allRes.entities, [
    "device_tracker.demo_ev_location",
    "person.alex",
    "person.sam",
  ]);

  const view = generateVehiclesView(resolveStrategyOptions({}), hass);
  const popup = view.sections
    .flatMap((s) => s.cards || [])
    .find((c) => c.type === "custom:mj-popup-card" && c.hash === "#vehicle-demo_ev");
  assert.ok(popup, "Vehicle popup must exist");
  assert.equal(
    popup.cards[0]?.type,
    "custom:mj-vehicle-map-card",
    "Vehicle popup must place a focused single-car map card at the top"
  );
  assert.deepEqual(popup.cards[0]?.entities, ["device_tracker.demo_ev_location"]);
});

test("syncEditFocusBackdrop blurs sibling sections, skips headings and overlay hosts, and restores cleanly", () => {
  const view = document.createElement("hui-sections-view");
  const sectionActive = document.createElement("div");
  sectionActive.className = "section";
  const headingCard = document.createElement("hui-heading-card");
  const activeHost = document.createElement("mj-quick-launcher-card");
  sectionActive.appendChild(headingCard);
  sectionActive.appendChild(activeHost);

  const sectionSibling = document.createElement("div");
  sectionSibling.className = "section";
  const otherCard = document.createElement("div");
  sectionSibling.appendChild(otherCard);

  const sectionOverlay = document.createElement("div");
  sectionOverlay.className = "section";
  const navbar = document.createElement("mj-navbar-card");
  sectionOverlay.appendChild(navbar);

  view.appendChild(sectionActive);
  view.appendChild(sectionSibling);
  view.appendChild(sectionOverlay);

  setEditModeScope("home_right_now");
  const dimmedCount = syncEditFocusBackdrop(activeHost);
  assert.equal(dimmedCount, 1, "Only non-overlay sibling section should be dimmed");
  assert.equal(sectionSibling.getAttribute("data-mj-edit-dimmed"), "true");
  assert.equal(sectionSibling.style.pointerEvents, "none");
  assert.equal(
    headingCard.getAttribute("data-mj-edit-dimmed"),
    null,
    "Preceding heading card must remain sharp"
  );
  assert.equal(
    sectionOverlay.getAttribute("data-mj-edit-dimmed"),
    null,
    "Overlay section hosting mj-navbar-card must never be blurred"
  );

  clearEditFocusBackdrop();
  assert.equal(sectionSibling.getAttribute("data-mj-edit-dimmed"), null);
  assert.equal(sectionSibling.style.pointerEvents, "");
  assert.equal(sectionSibling.style.filter, "");
  setEditModeScope(null);
});
