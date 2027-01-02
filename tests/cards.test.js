import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARDS_DIR = path.resolve(__dirname, "../src/cards");

const registeredElements = new Map();
const memoryStorage = new Map();

class MockHTMLElement {
  constructor() {
    this._shadowRoot = null;
    this.style = {
      setProperty() {},
      removeProperty() {},
    };
  }
  attachShadow() {
    this._shadowRoot = {
      innerHTML: "",
      getElementById() {
        return null;
      },
      querySelector() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      appendChild() {},
    };
    return this._shadowRoot;
  }
  get shadowRoot() {
    return this._shadowRoot;
  }
  dispatchEvent() {
    return true;
  }
  addEventListener() {}
  removeEventListener() {}
  getAttribute() {
    return null;
  }
  setAttribute() {}
  appendChild() {}
  querySelector() {
    return null;
  }
  querySelectorAll() {
    return [];
  }
}

globalThis.HTMLElement = MockHTMLElement;
globalThis.customElements = {
  define(tagName, ctor) {
    registeredElements.set(tagName, ctor);
  },
  get(tagName) {
    return registeredElements.get(tagName);
  },
};
globalThis.CustomEvent = class MockCustomEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
    this.bubbles = Boolean(init.bubbles);
    this.composed = Boolean(init.composed);
  }
};
globalThis.Event = class MockEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.bubbles = Boolean(init.bubbles);
    this.composed = Boolean(init.composed);
  }
};
globalThis.document = {
  documentElement: { lang: "en" },
  body: {
    appendChild() {},
    contains() {
      return false;
    },
  },
  querySelector() {
    return null;
  },
  createElement(tagName) {
    const CustomCtor = registeredElements.get(String(tagName || "").toLowerCase());
    if (CustomCtor) {
      return new CustomCtor();
    }
    return new MockHTMLElement();
  },
  addEventListener() {},
  removeEventListener() {},
};
globalThis.window = {
  customCards: [],
  location: { pathname: "/mj-home/home", hash: "" },
  history: {
    state: null,
    pushState() {},
    replaceState() {},
    back() {},
  },
  innerWidth: 1280,
  innerHeight: 800,
  matchMedia() {
    return { matches: false, addEventListener() {}, removeEventListener() {} };
  },
  localStorage: {
    getItem(key) {
      return memoryStorage.has(key) ? memoryStorage.get(key) : null;
    },
    setItem(key, value) {
      memoryStorage.set(key, String(value));
    },
    removeItem(key) {
      memoryStorage.delete(key);
    },
    clear() {
      memoryStorage.clear();
    },
  },
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  requestAnimationFrame(callback) {
    return setTimeout(callback, 0);
  },
  cancelAnimationFrame(handle) {
    clearTimeout(handle);
  },
  dispatchEvent() {
    return true;
  },
  addEventListener() {},
  removeEventListener() {},
};

const cardFiles = fs
  .readdirSync(CARDS_DIR)
  .filter((fileName) => fileName.startsWith("mj-") && fileName.endsWith(".js"))
  .sort();

for (const fileName of cardFiles) {
  await import(pathToFileURL(path.join(CARDS_DIR, fileName)).href);
}

test("custom cards: every mj-*-card registers cleanly and exposes valid getConfigForm, getStubConfig, and getGridOptions", () => {
  assert.equal(cardFiles.length, 24, `Expected 24 card files, found ${cardFiles.length}`);

  const sampleHass = {
    language: "en",
    locale: { language: "en" },
    floors: {},
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: {},
    entities: {},
    states: {
      "media_player.living_tv": { state: "off", attributes: { friendly_name: "Living TV" } },
      "cover.living_blind": { state: "closed", attributes: { friendly_name: "Living blind" } },
      "scene.evening": { state: "scening", attributes: { friendly_name: "Evening" } },
      "weather.home": { state: "sunny", attributes: { friendly_name: "Home weather" } },
      "sensor.nordpool_kwh": { state: "1.25", attributes: { friendly_name: "Energy price" } },
      "todo.shopping": { state: "2", attributes: { friendly_name: "Shopping" } },
    },
  };
  const sampleEntities = Object.keys(sampleHass.states);

  const flattenSchemaFields = (schemaList) => {
    const out = [];
    for (const field of schemaList || []) {
      if (!field || typeof field !== "object") continue;
      if (Array.isArray(field.schema)) {
        out.push(...flattenSchemaFields(field.schema));
      } else if (typeof field.name === "string" && field.name) {
        out.push(field);
      }
    }
    return out;
  };

  for (const fileName of cardFiles) {
    const tagName = fileName.replace(/\.js$/, "");
    const CardClass = registeredElements.get(tagName);
    assert.ok(CardClass, `Expected custom element <${tagName}> to be registered`);

    assert.equal(typeof CardClass.getConfigForm, "function", `${tagName}.getConfigForm must be a function`);

    for (const lang of ["en", "da"]) {
      globalThis.document.documentElement.lang = lang;
      const configForm = CardClass.getConfigForm();
      assert.ok(configForm && Array.isArray(configForm.schema), `${tagName}.getConfigForm() must return { schema: [] }`);
      assert.equal(
        typeof configForm.computeLabel,
        "function",
        `${tagName}.getConfigForm() must provide computeLabel (${lang})`
      );
      const fields = flattenSchemaFields(configForm.schema);
      for (const field of fields) {
        const label = configForm.computeLabel(field, (key) => key);
        assert.equal(typeof label, "string", `${tagName}.computeLabel(${field.name}) must return a string`);
        assert.ok(label.trim().length > 0, `${tagName}.computeLabel(${field.name}) must not be empty (${lang})`);
        assert.ok(
          !label.startsWith("editor.") && !label.startsWith("tab.") && !label.startsWith("tabs."),
          `${tagName}.computeLabel(${field.name}) returned raw translation key '${label}' (${lang})`
        );
        const selectOpts = field.selector?.select?.options;
        if (Array.isArray(selectOpts) && selectOpts.length > 0) {
          for (const opt of selectOpts) {
            assert.equal(
              typeof opt,
              "object",
              `${tagName}.${field.name} select options must use localized { value, label } objects (${lang})`
            );
            assert.ok(
              typeof opt.label === "string" &&
                opt.label.trim().length > 0 &&
                !opt.label.startsWith("editor.") &&
                !opt.label.startsWith("tab.") &&
                !opt.label.startsWith("tabs."),
              `${tagName}.${field.name} select option '${opt.value}' has invalid label '${opt.label}' (${lang})`
            );
          }
        }
      }
    }
    globalThis.document.documentElement.lang = "en";

    assert.equal(typeof CardClass.getStubConfig, "function", `${tagName}.getStubConfig must be a function`);
    const stubConfig = CardClass.getStubConfig(sampleHass, sampleEntities);
    assert.ok(stubConfig && typeof stubConfig === "object", `${tagName}.getStubConfig() must return an object`);
    assert.equal(
      "type" in stubConfig,
      false,
      `${tagName}.getStubConfig() should not redundantly include 'type'`
    );

    const instance = new CardClass();
    instance.setConfig(stubConfig);
    assert.equal(typeof instance.getCardSize, "function", `${tagName}.getCardSize must be a function`);
    assert.equal(typeof instance.getCardSize(), "number", `${tagName}.getCardSize() must return a number`);
    assert.equal(typeof instance.getGridOptions, "function", `${tagName}.getGridOptions must be a function`);
    const gridOptions = instance.getGridOptions();
    assert.ok(gridOptions && typeof gridOptions === "object", `${tagName}.getGridOptions() must return an object`);
  }

  assert.ok(Array.isArray(globalThis.window.customCards));
  assert.equal(globalThis.window.customCards.length, cardFiles.length, "Every mj-*-card must register in window.customCards");
  for (const entry of globalThis.window.customCards) {
    assert.equal(typeof entry.type, "string");
    assert.equal(typeof entry.name, "string");
    assert.equal(typeof entry.description, "string");
    assert.equal(
      typeof entry.preview,
      "boolean",
      `window.customCards entry for ${entry.type} must specify a boolean preview flag`
    );
  }
});

test("mj-tv-card: renders cleanly when TV is idle with a same-area passthrough soundbar (no Configuration error)", () => {
  const TvCard = registeredElements.get("mj-tv-card");
  assert.ok(TvCard, "mj-tv-card must be registered");
  const card = new TvCard();
  card.isConnected = true;
  card.shadowRoot.getElementById = () => null;
  card.setConfig({
    type: "custom:mj-tv-card",
    entity: "media_player.living_room_tv",
    language: "da",
  });
  card.hass = {
    language: "da",
    locale: { language: "da" },
    floors: {},
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: {},
    entities: {
      "media_player.living_room_tv": {
        entity_id: "media_player.living_room_tv",
        area_id: "living_room",
      },
      "media_player.soundbar": {
        entity_id: "media_player.soundbar",
        area_id: "living_room",
      },
      "remote.living_room_tv": {
        entity_id: "remote.living_room_tv",
        area_id: "living_room",
        platform: "androidtv_remote",
      },
    },
    states: {
      "media_player.living_room_tv": {
        state: "idle",
        attributes: {
          device_class: "tv",
          friendly_name: "Living room TV",
          source: "Google TV",
          source_list: ["HDMI 1", "Netflix", "Disney+"],
          volume_level: 0.17,
          supported_features: 23949,
        },
      },
      "media_player.soundbar": {
        state: "playing",
        attributes: {
          friendly_name: "Living room soundbar",
          source: "TV",
          volume_level: 0.28,
          is_volume_muted: false,
          supported_features: 12,
        },
      },
      "remote.living_room_tv": {
        state: "on",
        attributes: { current_activity: "com.google.android.apps.tv.launcherx" },
      },
    },
  };
  card.connectedCallback();
  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes("active-shell"), "Idle TV must render active single-surface card");
  assert.ok(!html.includes("hero-box"), "TV card must not wrap content in an inner hero-box");
  assert.ok(!html.includes("btn-stop"), "TV card must not render a redundant Stop button");
  assert.ok(html.includes("btn-open-remote"), "TV card must expose header Remote icon button");
  assert.ok(html.includes("Sluk"), "Idle TV must expose Turn off (Sluk) button");
  assert.ok(html.includes("28%"), "TV card must inherit passthrough soundbar volume (28%)");
  assert.ok(html.includes("Living room soundbar"), "TV card must show passthrough soundbar label");
  assert.ok(html.includes("mj-slider-fill"), "Volume slider fill must render");
});

test("mj-scene-card: starts fetching before mount, stays neutral while loading (no live light-on flash), and hydrates instantly from cache on subsequent mounts", async () => {
  const SceneCard = registeredElements.get("mj-scene-card");
  assert.ok(SceneCard, "mj-scene-card must be registered");

  let resolveApiCall;
  let apiCallCount = 0;
  const mockHass = {
    language: "da",
    locale: { language: "da" },
    states: {
      "scene.test_vivid_scene": {
        state: "scening",
        attributes: {
          id: "990011223344",
          friendly_name: "Evening glow",
          entity_id: ["light.room_lamp_1", "light.room_lamp_2"],
        },
      },
      "light.room_lamp_1": {
        state: "on",
        attributes: {
          rgb_color: [255, 214, 153],
          color_temp_kelvin: 2700,
        },
      },
      "light.room_lamp_2": {
        state: "on",
        attributes: {},
      },
    },
    callApi(method, apiPath) {
      assert.equal(method, "GET");
      assert.equal(apiPath, "config/scene/config/990011223344");
      apiCallCount += 1;
      return new Promise((resolve) => {
        resolveApiCall = resolve;
      });
    },
  };

  // First mount (cold cache): Lovelace calls setConfig -> set hass (detached) -> connectedCallback
  const firstCard = new SceneCard();
  firstCard.isConnected = false;
  firstCard.shadowRoot.getElementById = () => null;
  firstCard.setConfig({ type: "custom:mj-scene-card", entity: "scene.test_vivid_scene" });
  firstCard.hass = mockHass;
  assert.equal(apiCallCount, 1, "Palette API fetch must start immediately on set hass before mount");

  firstCard.isConnected = true;
  firstCard.connectedCallback();
  const loadingHtml = firstCard.shadowRoot.innerHTML;
  assert.ok(!loadingHtml.includes("255, 214, 153"), "Cold-cache scene card must never borrow live room light colors");
  assert.ok(!loadingHtml.includes("255, 193, 7"), "Cold-cache scene card must never flash fallback amber light-on color");
  assert.ok(!loadingHtml.includes('<span class="swatch-dot"'), "Cold-cache scene card must hide swatch dots until real palette resolves");
  assert.ok(!loadingHtml.includes('<span class="swatch-row"'), "Cold-cache scene card must hide swatch row until real palette resolves");

  resolveApiCall({
    entities: {
      "light.room_lamp_1": { state: "on", rgb_color: [170, 0, 255] },
      "light.room_lamp_2": { state: "on", rgb_color: [255, 0, 102] },
    },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));

  const loadedHtml = firstCard.shadowRoot.innerHTML;
  assert.ok(loadedHtml.includes("170, 0, 255"), "Resolved scene card must render first extracted RGB color");
  assert.ok(loadedHtml.includes("255, 0, 102"), "Resolved scene card must render second extracted RGB color");
  assert.ok(loadedHtml.includes("swatch-dot"), "Resolved scene card must render palette swatch dots");

  // Second mount (warm cache): must render cached RGB palette on frame 0 without waiting for another hass update
  const secondCard = new SceneCard();
  secondCard.isConnected = false;
  secondCard.shadowRoot.getElementById = () => null;
  secondCard.setConfig({ type: "custom:mj-scene-card", entity: "scene.test_vivid_scene" });
  secondCard.hass = mockHass;
  secondCard.isConnected = true;
  secondCard.connectedCallback();

  const cachedHtml = secondCard.shadowRoot.innerHTML;
  assert.ok(cachedHtml.includes("170, 0, 255"), "Cached scene card must render real scene color on first connected paint");
  assert.ok(cachedHtml.includes("255, 0, 102"), "Cached scene card must render full cached palette on first connected paint");
  assert.equal(apiCallCount, 1, "Cached scene card already revalidated this session must not duplicate API calls");
});

test("mj-vehicle-card: renders ETA status pill with high-contrast info tone instead of low-contrast indigo", () => {
  const VehicleCard = registeredElements.get("mj-vehicle-card");
  assert.ok(VehicleCard, "mj-vehicle-card must be registered");

  const card = new VehicleCard();
  card.isConnected = true;
  const headerSlot = { innerHTML: "" };
  card.shadowRoot.getElementById = (elementId) => {
    if (elementId === "vehicle-header-slot") {
      return headerSlot;
    }
    return null;
  };
  card.setConfig({
    type: "custom:mj-vehicle-card",
    name: "Test EV",
    battery_entity: "sensor.test_ev_battery",
    location_entity: "device_tracker.test_ev_location",
    time_to_arrival_entity: "sensor.test_ev_eta",
    distance_to_arrival_entity: "sensor.test_ev_distance",
  });

  const futureEtaIso = new Date(Date.now() + 45 * 60 * 1000).toISOString();
  card.hass = {
    language: "en",
    locale: { language: "en" },
    states: {
      "sensor.test_ev_battery": { state: "56", attributes: { unit_of_measurement: "%" } },
      "device_tracker.test_ev_location": { state: "not_home", attributes: {} },
      "sensor.test_ev_eta": { state: futureEtaIso, attributes: {} },
      "sensor.test_ev_distance": { state: "163", attributes: { unit_of_measurement: "km" } },
    },
  };
  card.connectedCallback();

  assert.ok(card.shadowRoot.innerHTML.includes(".status-pill.info"), "Vehicle card CSS must define .status-pill.info");
  assert.ok(!card.shadowRoot.innerHTML.includes(".status-pill.indigo"), "Vehicle card CSS must not use low-contrast .status-pill.indigo");
  assert.ok(headerSlot.innerHTML.includes("status-pill info"), "Active ETA pill must use high-contrast info class");
});

test("mj-vehicle-card: clicking an open charge-limit pill toggles it closed instead of re-opening", () => {
  const VehicleCard = registeredElements.get("mj-vehicle-card");
  assert.ok(VehicleCard, "mj-vehicle-card must be registered");

  const appendedPopovers = [];
  const originalAppendChild = globalThis.document.body.appendChild;
  const originalCreateElement = globalThis.document.createElement;
  const originalGetComputedStyle = globalThis.window.getComputedStyle;

  try {
    globalThis.document.body.appendChild = (node) => {
      appendedPopovers.push(node);
    };
    globalThis.document.createElement = () => {
      const node = new globalThis.HTMLElement();
      node.style.cssText = "";
      node.getBoundingClientRect = () => ({ left: 100, right: 200, top: 100, bottom: 130, width: 100, height: 170 });
      node.remove = () => {
        const index = appendedPopovers.indexOf(node);
        if (index >= 0) {
          appendedPopovers.splice(index, 1);
        }
      };
      const originalAttachShadow = node.attachShadow.bind(node);
      node.attachShadow = (init) => {
        const shadow = originalAttachShadow(init);
        shadow.getElementById = () => null;
        return shadow;
      };
      return node;
    };
    globalThis.window.getComputedStyle = () => ({ getPropertyValue: () => "" });

    const card = new VehicleCard();
    card.isConnected = true;
    card.setConfig({
      type: "custom:mj-vehicle-card",
      name: "Test EV",
      battery_entity: "sensor.test_ev_battery",
      charge_limit_entity: "number.test_ev_charge_limit",
      charge_limit_min_entity: "number.test_ev_charge_limit_min",
    });
    card.hass = {
      language: "en",
      locale: { language: "en" },
      states: {
        "sensor.test_ev_battery": { state: "80", attributes: { unit_of_measurement: "%" } },
        "number.test_ev_charge_limit": { state: "100", attributes: { min: 50, max: 100, step: 5 } },
        "number.test_ev_charge_limit_min": { state: "20", attributes: { min: 10, max: 80, step: 5 } },
      },
    };

    const makeTrigger = (entityId) => {
      const classes = new Set();
      return {
        classList: {
          add: (name) => classes.add(name),
          remove: (name) => classes.delete(name),
          contains: (name) => classes.has(name),
        },
        getAttribute: (attr) => (attr === "data-limit-entity" ? entityId : null),
        getBoundingClientRect: () => ({ left: 200, right: 280, top: 100, bottom: 128, width: 80, height: 28 }),
      };
    };

    const maxTrigger = makeTrigger("number.test_ev_charge_limit");
    const minTrigger = makeTrigger("number.test_ev_charge_limit_min");

    // 1. Open max charge limit popover
    card._openChargeLimitMenu(maxTrigger, "number.test_ev_charge_limit", { currentValue: 100 });
    assert.equal(appendedPopovers.length, 1, "First click on charge limit pill must open popover");
    assert.equal(card._openLimitEntityId, "number.test_ev_charge_limit");
    assert.equal(maxTrigger.classList.contains("is-open"), true);

    // 2. Click the SAME charge limit pill again -> must toggle closed, NOT re-open
    card._openChargeLimitMenu(maxTrigger, "number.test_ev_charge_limit", { currentValue: 100 });
    assert.equal(appendedPopovers.length, 0, "Second click on same charge limit pill must close popover");
    assert.equal(card._openLimitEntityId, null);
    assert.equal(maxTrigger.classList.contains("is-open"), false);

    // 3. Open max, then click min -> must switch cleanly to min popover
    card._openChargeLimitMenu(maxTrigger, "number.test_ev_charge_limit", { currentValue: 100 });
    assert.equal(appendedPopovers.length, 1);
    card._openChargeLimitMenu(minTrigger, "number.test_ev_charge_limit_min", { currentValue: 20 });
    assert.equal(appendedPopovers.length, 1, "Clicking a different charge limit pill must replace the open popover");
    assert.equal(card._openLimitEntityId, "number.test_ev_charge_limit_min");

    // Cleanup
    card.disconnectedCallback();
    assert.equal(appendedPopovers.length, 0);
  } finally {
    globalThis.document.body.appendChild = originalAppendChild;
    globalThis.document.createElement = originalCreateElement;
    globalThis.window.getComputedStyle = originalGetComputedStyle;
  }
});

test("mj-media-player-card: collapses to calm single-row TV audio mode when same-area TV is active, and expands for normal music", () => {
  const MediaPlayerCard = registeredElements.get("mj-media-player-card");
  assert.ok(MediaPlayerCard, "mj-media-player-card must be registered");

  const card = new MediaPlayerCard();
  card.isConnected = true;
  card.shadowRoot.getElementById = () => null;
  card.setConfig({
    type: "custom:mj-media-player-card",
    entity: "media_player.living_soundbar",
    name: "Soundbar",
    language: "da",
  });

  const baseEntities = {
    "media_player.living_soundbar": {
      entity_id: "media_player.living_soundbar",
      area_id: "living_room",
    },
    "media_player.living_tv": {
      entity_id: "media_player.living_tv",
      area_id: "living_room",
    },
  };

  // 1. TV playing + soundbar on TV Audio -> calm compact single-row passthrough card
  card.hass = {
    language: "da",
    locale: { language: "da" },
    entities: baseEntities,
    devices: {},
    states: {
      "media_player.living_tv": {
        state: "playing",
        attributes: { device_class: "tv", friendly_name: "TV" },
      },
      "media_player.living_soundbar": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar",
          source: "TV",
          media_title: "TV Audio",
          volume_level: 0.15,
          supported_features: 2048 + 4 + 1 + 16384,
          source_list: ["TV", "Spotify"],
        },
      },
    },
  };
  card.connectedCallback();
  const compactHtml = card.shadowRoot.innerHTML;
  assert.ok(compactHtml.includes('class="idle-row"'), "Passthrough soundbar must render calm single-row layout");
  assert.ok(compactHtml.includes("TV-lyd"), "Passthrough soundbar must display localized TV audio label");
  assert.ok(compactHtml.includes('class="passthrough-chip"'), "Passthrough soundbar must show compact TV chip");
  assert.ok(!compactHtml.includes('<div class="mj-slider-fill"'), "Passthrough soundbar must not duplicate volume slider");
  assert.ok(!compactHtml.includes('id="play-pause-btn"'), "Passthrough soundbar must not duplicate transport buttons");

  // 2. Soundbar playing real music -> expands into full active player card
  card.hass = {
    language: "da",
    locale: { language: "da" },
    entities: baseEntities,
    devices: {},
    states: {
      "media_player.living_tv": {
        state: "playing",
        attributes: { device_class: "tv", friendly_name: "TV" },
      },
      "media_player.living_soundbar": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar",
          source: "Spotify",
          media_title: "Midnight City",
          media_artist: "M83",
          volume_level: 0.35,
          supported_features: 2048 + 4 + 1 + 16384,
          source_list: ["TV", "Spotify"],
        },
      },
    },
  };
  card._evaluateAndRender(false);
  const musicHtml = card.shadowRoot.innerHTML;
  assert.ok(musicHtml.includes("active-header"), "Soundbar playing real music must expand to full active layout");
  assert.ok(musicHtml.includes("Midnight City"), "Expanded soundbar must show active track title");
});

test("openEnergyThresholdsPopover: opens anchored Top-Layer slider popover and closes cleanly on toggle", async () => {
  const { openEnergyThresholdsPopover } = await import(
    pathToFileURL(path.resolve(__dirname, "../src/cards/shared/energy_thresholds_popup.js")).href
  );

  const appendedPopovers = [];
  const originalAppendChild = globalThis.document.body.appendChild;
  const originalCreateElement = globalThis.document.createElement;
  const originalGetComputedStyle = globalThis.window.getComputedStyle;

  try {
    globalThis.document.body.appendChild = (node) => {
      appendedPopovers.push(node);
    };
    globalThis.document.createElement = () => {
      const node = new globalThis.HTMLElement();
      node.style.cssText = "";
      node.getBoundingClientRect = () => ({ left: 100, right: 380, top: 80, bottom: 320, width: 280, height: 240 });
      node.remove = () => {
        const index = appendedPopovers.indexOf(node);
        if (index >= 0) {
          appendedPopovers.splice(index, 1);
        }
      };
      return node;
    };
    globalThis.window.getComputedStyle = () => ({ getPropertyValue: () => "" });

    const classes = new Set();
    const attrs = new Map();
    const triggerEl = {
      classList: {
        toggle: (name, force) => (force ? classes.add(name) : classes.delete(name)),
        contains: (name) => classes.has(name),
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => attrs.get(k) ?? null,
      getBoundingClientRect: () => ({ left: 320, right: 354, top: 40, bottom: 74, width: 34, height: 34 }),
    };

    const mockHass = {
      language: "en",
      locale: { language: "en" },
      states: {
        "number.energy_low": {
          state: "1.5",
          attributes: { min: 0, max: 10, step: 0.05, unit_of_measurement: "DKK/kWh" },
        },
        "number.energy_medium": {
          state: "2.5",
          attributes: { min: 0, max: 10, step: 0.05, unit_of_measurement: "DKK/kWh" },
        },
        "number.energy_high": {
          state: "3.5",
          attributes: { min: 0, max: 10, step: 0.05, unit_of_measurement: "DKK/kWh" },
        },
      },
      callService() {},
    };

    let closedCount = 0;
    const controller = openEnergyThresholdsPopover({
      hostElement: null,
      triggerElement: triggerEl,
      hass: mockHass,
      thresholds: [
        { key: "low", tier: "low", entityId: "number.energy_low", label: "Low threshold" },
        { key: "medium", tier: "medium", entityId: "number.energy_medium", label: "Medium threshold" },
        { key: "high", tier: "high", entityId: "number.energy_high", label: "High threshold" },
      ],
      unit: "DKK/kWh",
      language: "en",
      onClose: () => {
        closedCount += 1;
      },
    });

    assert.ok(controller, "openEnergyThresholdsPopover must return a controller");
    assert.equal(appendedPopovers.length, 1, "Popover must mount to document.body");
    assert.equal(triggerEl.classList.contains("active"), true);
    assert.equal(attrs.get("aria-expanded"), "true");

    const html = appendedPopovers[0].shadowRoot.innerHTML;
    assert.ok(html.includes("etp-popover"), "Popover must render anchored surface");
    assert.ok(html.includes("etp-slider-low"), "Popover must render low threshold slider");
    assert.ok(html.includes("etp-slider-medium"), "Popover must render medium threshold slider");
    assert.ok(html.includes("etp-slider-high"), "Popover must render high threshold slider");
    assert.ok(html.includes("1.50 DKK/kWh"), "Popover must format threshold value cleanly");

    controller.close();
    assert.equal(appendedPopovers.length, 0, "Closing popover must remove it from DOM");
    assert.equal(triggerEl.classList.contains("active"), false);
    assert.equal(attrs.get("aria-expanded"), "false");
    assert.equal(closedCount, 1);
  } finally {
    globalThis.document.body.appendChild = originalAppendChild;
    globalThis.document.createElement = originalCreateElement;
    globalThis.window.getComputedStyle = originalGetComputedStyle;
  }
});

test("mj-nav-tile-card: hidden_nav_grid mode reports rows: 'auto' so mobile More view never overlaps", () => {
  const NavTileCard = registeredElements.get("mj-nav-tile-card");
  assert.ok(NavTileCard, "mj-nav-tile-card must be registered");

  const singleTile = new NavTileCard();
  singleTile.setConfig({ type: "custom:mj-nav-tile-card", title: "Lights", navigation_path: "lights" });
  assert.equal(singleTile.getGridOptions().rows, 1);

  const exploreGrid = new NavTileCard();
  exploreGrid.setConfig({
    type: "custom:mj-nav-tile-card",
    mode: "hidden_nav_grid",
    routes_catalog: [{ id: "lights", title: "Lights", navigation_path: "lights" }],
    default_navbar_ids: [],
  });
  const gridOpts = exploreGrid.getGridOptions();
  assert.equal(gridOpts.columns, "full");
  assert.equal(gridOpts.rows, "auto");
  assert.ok(exploreGrid.getCardSize() >= 4);
});

test("mj-tv-remote-dialog & mj-media-player-dialog: share zero-scroll mobile 3-tab layout with pinned volume and 2-column desktop split", () => {
  const TvDialog = registeredElements.get("mj-tv-remote-dialog");
  const MediaDialog = registeredElements.get("mj-media-player-dialog");
  assert.ok(TvDialog, "mj-tv-remote-dialog must be registered");
  assert.ok(MediaDialog, "mj-media-player-dialog must be registered");

  const tvDialog = new TvDialog();
  tvDialog._renderHostBase(true);
  const tvCss = tvDialog.shadowRoot.innerHTML;
  assert.ok(tvCss.includes("@container (max-width: 599px)"), "TV popup must include mobile container query");
  assert.ok(tvCss.includes(".tvp-mobile-tabs"), "TV popup must style mobile segmented tab bar");
  assert.ok(tvCss.includes('data-mobile-view="player"'), "TV popup must support mobile player view toggle");
  assert.ok(tvCss.includes("display: contents;"), "TV popup must pin volume bar at bottom across mobile tabs");
  assert.ok(tvCss.includes("@container (min-width: 600px)"), "TV popup must keep 2-column layout at >= 600px");

  const mediaDialog = new MediaDialog();
  mediaDialog._renderHostBase(true);
  const mediaCss = mediaDialog.shadowRoot.innerHTML;
  assert.ok(mediaCss.includes("@container (max-width: 599px)"), "Media popup must include mobile container query");
  assert.ok(mediaCss.includes(".mp-mobile-tabs"), "Media popup must style mobile segmented tab bar");
  assert.ok(mediaCss.includes('data-mobile-view="side"'), "Media popup must support mobile side tab toggle");
});

test("mj-nav-tile-card: hidden_nav_grid stays 2-column on mobile matching Maintenance & tools", () => {
  const NavTileCard = registeredElements.get("mj-nav-tile-card");
  const card = new NavTileCard();
  card.setConfig({
    type: "custom:mj-nav-tile-card",
    mode: "hidden_nav_grid",
    routes_catalog: [
      { id: "lights", title: "Lights", navigation_path: "lights" },
      { id: "climate", title: "Climate", navigation_path: "climate" },
    ],
    default_navbar_ids: [],
  });
  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes("repeat(2, minmax(0, 1fr))"), "Explore grid must use 2 columns");
  assert.ok(
    !html.includes("grid-template-columns: minmax(0, 1fr)"),
    "Explore grid must not collapse to 1 column on phones"
  );
});

test("mj-weather-card: renders expandable alerts with whole-card ripple and single non-duplicated description", () => {
  const WeatherCard = registeredElements.get("mj-weather-card");
  assert.ok(WeatherCard, "mj-weather-card must be registered");

  const card = new WeatherCard();
  card.setConfig({ type: "custom:mj-weather-card", mode: "compact" });

  const alertsHtml = card._buildAlertsHtml(
    [
      {
        id: "cap-test-1",
        entityId: "binary_sensor.home_weather_warning",
        level: "yellow",
        type: "wind",
        headline: "Yellow Wind Warning",
        event: "Wind",
        description: "Strong wind gusts expected across the coast.",
        impacts: "Loose items may be displaced.",
        instruction: "Secure outdoor furniture.",
        onset: null,
        expires: null,
      },
    ],
    "en"
  );

  // Ripple belongs on the whole alert card with level-matched color, not clipped inside the top button.
  assert.ok(
    alertsHtml.includes("--mj-ripple-color:#f9a825;"),
    "Expandable alert card must set --mj-ripple-color matching the alert severity"
  );
  assert.ok(
    alertsHtml.includes("alert-banner expandable has-description"),
    "Expandable alert card with description must include has-description class"
  );
  assert.ok(
    !alertsHtml.includes("alert-preview"),
    "Alert banner must not duplicate description into a separate alert-preview element"
  );
  const descOccurrences = alertsHtml.split("Strong wind gusts expected across the coast.").length - 1;
  assert.equal(descOccurrences, 1, "Alert description must be rendered exactly once");
  assert.ok(
    alertsHtml.includes('<div class="alert-extra-details" inert>'),
    "Collapsed extra alert details must be marked inert"
  );
});

test("mj-weather-card: skips forecast fetch while unavailable and refetches immediately upon entity recovery", async () => {
  const WeatherCard = registeredElements.get("mj-weather-card");
  const card = new WeatherCard();
  card.setConfig({ type: "custom:mj-weather-card", entity: "weather.dynamic_test", mode: "compact" });

  let wsCallCount = 0;
  let shouldReturnEmpty = true;
  const mockHass = {
    language: "en",
    states: {
      "weather.dynamic_test": {
        state: "unavailable",
        last_updated: "2026-12-21T06:00:00Z",
        attributes: {
          friendly_name: "Dynamic Test",
          supported_features: 3,
          latitude: 55.68,
          longitude: 12.57,
        },
      },
    },
    async callWS(msg) {
      wsCallCount += 1;
      if (shouldReturnEmpty) {
        return { response: { "weather.dynamic_test": { forecast: [] } } };
      }
      return {
        response: {
          "weather.dynamic_test": {
            forecast: [
              {
                datetime: "2026-12-21T08:00:00+01:00",
                condition: "cloudy",
                temperature: 6.2,
              },
            ],
          },
        },
      };
    },
  };

  card._hass = mockHass;
  await card._ensureForecasts();
  assert.equal(wsCallCount, 0, "Must not call weather.get_forecasts while entity is unavailable");

  // Entity comes online but momentarily returns empty forecast.
  mockHass.states["weather.dynamic_test"].state = "cloudy";
  mockHass.states["weather.dynamic_test"].last_updated = "2026-12-21T06:00:10Z";
  await card._ensureForecasts();
  assert.equal(wsCallCount, 2, "Should query hourly and daily once entity is online");
  assert.equal(card._hourlyForecast.length, 0);

  // Entity updates with fresh last_updated -> empty cache must invalidate immediately (no 45s wait).
  shouldReturnEmpty = false;
  mockHass.states["weather.dynamic_test"].last_updated = "2026-12-21T06:00:12Z";
  await card._ensureForecasts();
  assert.equal(wsCallCount, 4, "Must refetch immediately when entity last_updated changes after empty cache");
  assert.equal(card._hourlyForecast.length, 1);
  assert.equal(card._dailyForecast.length, 1);
});

test("mj-music-card: never loops queue loading on external sources or failed get_queue calls", async () => {
  const MusicCard = registeredElements.get("mj-music-card");
  const card = new MusicCard();
  const slots = new Map();
  const makeSlot = () => ({
    innerHTML: "",
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  });
  card.shadowRoot.getElementById = (id) => {
    if (!slots.has(id)) {
      slots.set(id, makeSlot());
    }
    return slots.get(id);
  };
  card.isConnected = true;
  card.setConfig({ type: "custom:mj-music-card", default_tab: "queue" });
  card._selectedEntityId = "media_player.living_room_soundbar";

  let queueCalls = 0;
  let shouldFailQueue = false;
  const mockHass = {
    language: "en",
    entities: {
      "media_player.living_room_soundbar": {
        platform: "music_assistant",
        area_id: "living_room",
      },
    },
    devices: {},
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    floors: {},
    services: { music_assistant: { get_queue: { fields: {} } } },
    states: {
      "media_player.living_room_soundbar": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar",
          source: "TV",
          media_title: "TV Audio",
          supported_features: 2048,
        },
      },
    },
    async callWS(msg) {
      if (msg?.service === "get_queue") {
        queueCalls += 1;
        if (shouldFailQueue) {
          throw new Error("Connection lost");
        }
        return {
          response: {
            "media_player.living_room_soundbar": {
              active: true,
              items: 1,
              current_item: { name: "Track A" },
            },
          },
        };
      }
      return {};
    },
  };

  card._hass = mockHass;
  await card._loadQueue(false);
  await card._loadQueue(false);
  assert.equal(queueCalls, 0, "Must skip get_queue for known external TV passthrough source");
  assert.equal(card._queueLoading, false);
  assert.equal(card._queueError, "");
  assert.ok(
    slots.get("panel-slot").innerHTML.includes("Playing via TV audio."),
    "External source must render calm source-specific external playback message instead of error"
  );

  // Switch to Music Assistant source while get_queue fails -> must attempt once and settle without looping.
  shouldFailQueue = true;
  mockHass.states["media_player.living_room_soundbar"].attributes.source = "Music Assistant";
  mockHass.states["media_player.living_room_soundbar"].attributes.media_title = "Track A";
  await card._loadQueue(false);
  await card._loadQueue(false);
  await card._loadQueue(false);
  assert.equal(queueCalls, 1, "Must not re-trigger get_queue in a loop after failure for the same queueKey");
  assert.equal(card._queueLoading, false);
  assert.ok(card._queueError.length > 0);
  assert.ok(
    slots.get("panel-slot").innerHTML.includes("queue-retry-btn"),
    "Queue error state must include a manual retry button"
  );

  // Explicit user retry (force = true) must be allowed and recover cleanly.
  shouldFailQueue = false;
  await card._loadQueue(true);
  assert.equal(queueCalls, 2, "Explicit force retry must query get_queue again");
  assert.equal(card._queueError, "");
  assert.ok(card._queueData);
});

test("mj-music-card: desktop hero confines ripple hover to the rounded artwork cover instead of the whole column", () => {
  const MusicCard = registeredElements.get("mj-music-card");
  const card = new MusicCard();
  const slots = new Map();
  const makeSlot = () => ({
    innerHTML: "",
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  });
  card.shadowRoot.getElementById = (id) => {
    if (!slots.has(id)) {
      slots.set(id, makeSlot());
    }
    return slots.get(id);
  };
  card.isConnected = true;
  card._selectedEntityId = "media_player.living_room_soundbar";
  card._hass = {
    language: "en",
    entities: {
      "media_player.living_room_soundbar": {
        platform: "music_assistant",
        area_id: "living_room",
      },
    },
    devices: {},
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    floors: {},
    services: {},
    states: {
      "media_player.living_room_soundbar": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar",
          media_title: "TV Audio",
          source: "TV",
          source_list: ["TV", "Music Assistant"],
          supported_features: 2048,
        },
      },
    },
  };
  card.setConfig({ type: "custom:mj-music-card", default_tab: "library" });

  assert.ok(
    card.shadowRoot.innerHTML.includes(".hero-main-click > ha-ripple {\n            display: none;"),
    "Desktop container query must hide the full-column ripple on .hero-main-click"
  );
  assert.ok(
    card.shadowRoot.innerHTML.includes(".hero-art-slot > ha-ripple {\n            display: block;"),
    "Desktop container query must enable ripple directly on .hero-art-slot"
  );
  assert.ok(
    slots.get("hero-slot").innerHTML.includes('<span class="hero-art-slot ') &&
      slots.get("hero-slot").innerHTML.includes("<ha-ripple></ha-ripple>\n            </span>"),
    "Hero artwork slot must include its own ha-ripple element"
  );
});

test("mj-navbar-card: defaults desktop_position to top bar with zero side or bottom clearance", () => {
  const NavbarCard = registeredElements.get("mj-navbar-card");
  const stub = NavbarCard.getStubConfig();
  assert.equal(stub.desktop_position, "top");

  const form = NavbarCard.getConfigForm();
  const posField = form.schema.find((field) => field.name === "desktop_position");
  const optionValues = posField.selector.select.options.map((opt) => opt.value);
  assert.deepEqual(optionValues, ["top", "bottom", "left", "right"]);

  const card = new NavbarCard();
  const spacer = { style: { height: "84px" } };
  card.shadowRoot.querySelector = (sel) => (sel === ".spacer" ? spacer : null);
  card.setConfig({ type: "custom:mj-navbar-card" });
  assert.equal(card._config.desktop_position, "top");

  card._applyLayoutClearance(true, "top", "docked", false);
  assert.equal(spacer.style.height, "0px");
});

test("mj-navbar-card computeTopBarLayout: centers inside panel, clamps around long titles, and switches to compact cleanly", async () => {
  const { computeTopBarLayout } = await import("../src/cards/mj-navbar-card.js");

  // Wide desktop with minimized 56px sidebar -> full pill centered in panel.
  const wideMinSidebar = computeTopBarLayout({
    panelRect: { left: 56, width: 1384 },
    headerRect: { top: 0, height: 56 },
    freeSpan: { left: 190, right: 1240 },
    routeCount: 5,
    showLabels: true,
  });
  assert.equal(wideMinSidebar.isCompact, false);
  assert.equal(wideMinSidebar.topPx, 8);
  assert.equal(wideMinSidebar.centerX, 56 + 692);

  // Expanded 256px sidebar shifts center smoothly to the right.
  const wideExpandedSidebar = computeTopBarLayout({
    panelRect: { left: 256, width: 1184 },
    headerRect: { top: 0, height: 56 },
    freeSpan: { left: 390, right: 1240 },
    routeCount: 5,
    showLabels: true,
  });
  assert.equal(wideExpandedSidebar.isCompact, false);
  assert.equal(wideExpandedSidebar.centerX, 256 + 592);

  // Long page title pushes freeLeft inward -> centerX clamps right to prevent overlap.
  const longTitleLayout = computeTopBarLayout({
    panelRect: { left: 256, width: 960 },
    headerRect: { top: 0, height: 56 },
    freeSpan: { left: 520, right: 1080 },
    routeCount: 5,
    showLabels: true,
  });
  assert.equal(longTitleLayout.isCompact, false);
  assert.ok(longTitleLayout.centerX >= 520 + 254, "Center must clamp clear of long left page title");

  // Narrow desktop window with expanded sidebar -> switches automatically to compact icon pill.
  const narrowDesktop = computeTopBarLayout({
    panelRect: { left: 256, width: 768 },
    headerRect: { top: 0, height: 56 },
    freeSpan: { left: 410, right: 830 },
    routeCount: 5,
    showLabels: true,
  });
  assert.equal(narrowDesktop.isCompact, true);
  assert.ok(narrowDesktop.centerX >= 410 + 105 && narrowDesktop.centerX <= 830 - 105);
});

test("mj-room-context-card: renders frameless dynamic tabs with native trend tiles and exact entity-present device counts", () => {
  const RoomContextCard = registeredElements.get("mj-room-context-card");
  assert.ok(RoomContextCard, "mj-room-context-card must be registered");
  const card = new RoomContextCard();
  card.isConnected = true;

  const createdTileConfigs = [];
  card._cardHelpers = {
    createCardElement(config) {
      createdTileConfigs.push(config);
      return { tagName: "HUI-TILE-CARD", config, hass: null };
    },
  };

  const slotEls = new Map();
  const makeSlot = (id) => ({
    id,
    innerHTML: "",
    textContent: "",
    hidden: false,
    offsetWidth: 0,
    children: [],
    classList: {
      add() {},
      remove() {},
    },
    appendChild(child) {
      this.children.push(child);
    },
    querySelectorAll() {
      return [];
    },
  });
  for (const id of ["tabs-slot", "pane-sensors", "pane-devices", "pane-automations", "pane-empty"]) {
    slotEls.set(id, makeSlot(id));
  }
  card.shadowRoot.getElementById = (id) => slotEls.get(id) || null;

  card.setConfig({
    area_id: "living_room",
    sensor_entities: ["sensor.living_temp", "sensor.living_lux"],
    binary_sensor_entities: ["binary_sensor.living_door"],
  });
  card.hass = {
    language: "en",
    locale: { language: "en" },
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: {
      dev_1: { id: "dev_1", area_id: "living_room", name: "Living lamp", disabled_by: null },
      dev_empty: { id: "dev_empty", area_id: "living_room", name: "Empty virtual device", disabled_by: null },
    },
    entities: {
      "light.living_lamp": { entity_id: "light.living_lamp", device_id: "dev_1", area_id: "living_room" },
      "sensor.living_temp": { entity_id: "sensor.living_temp", area_id: "living_room" },
      "sensor.living_lux": { entity_id: "sensor.living_lux", area_id: "living_room" },
      "binary_sensor.living_door": { entity_id: "binary_sensor.living_door", area_id: "living_room" },
      "automation.living_evening": { entity_id: "automation.living_evening", area_id: "living_room" },
    },
    states: {
      "light.living_lamp": { state: "on", attributes: { friendly_name: "Living lamp" } },
      "sensor.living_temp": {
        state: "21.4",
        attributes: { friendly_name: "Living room temperature", device_class: "temperature", unit_of_measurement: "°C" },
      },
      "sensor.living_lux": {
        state: "14",
        attributes: { friendly_name: "Living room illuminance", device_class: "illuminance", unit_of_measurement: "lx" },
      },
      "binary_sensor.living_door": {
        state: "on",
        attributes: { friendly_name: "Living room door", device_class: "door" },
      },
      "automation.living_evening": {
        state: "on",
        attributes: { friendly_name: "Living room evening lights", current: 1 },
      },
    },
  };

  const tabsHtml = slotEls.get("tabs-slot").innerHTML;
  assert.ok(tabsHtml.includes('data-context-tab="sensors"'), "Must include Sensors tab");
  assert.ok(tabsHtml.includes('data-context-tab="devices"'), "Must include Devices tab");
  assert.ok(tabsHtml.includes('data-context-tab="automations"'), "Must include Automations tab");
  assert.ok(tabsHtml.includes("tab-dot green"), "Must show green dot when room automation is running");
  assert.equal(tabsHtml.includes('class="tab-count"'), false, "Desktop tabs must omit count pills for a clean bar");
  // Empty virtual device must NOT inflate Devices count beyond 1.
  assert.equal(card._collectAreaDeviceSummary().count, 1);
  // Native tiles must embed trend-graph with exact HA semantic colors matching mj-sensors-card.
  const tempTile = createdTileConfigs.find((cfg) => cfg.entity === "sensor.living_temp");
  const luxTile = createdTileConfigs.find((cfg) => cfg.entity === "sensor.living_lux");
  assert.equal(tempTile?.color, "red");
  assert.deepEqual(tempTile?.features, [{ type: "trend-graph" }]);
  assert.equal(luxTile?.color, "purple");
  assert.deepEqual(luxTile?.features, [{ type: "trend-graph" }]);

  // Camera tab must NOT mount camera stream until explicitly selected (protects battery cameras).
  const cameraSlot = makeSlot("pane-cameras");
  slotEls.set("pane-cameras", cameraSlot);
  const createdCamConfigs = [];
  const camCard = new RoomContextCard();
  camCard.isConnected = true;
  camCard._cardHelpers = {
    createCardElement(config) {
      createdCamConfigs.push(config);
      return { tagName: "HUI-VERTICAL-STACK-CARD", config, hass: null };
    },
  };
  camCard.shadowRoot.getElementById = (id) => slotEls.get(id) || null;
  camCard.setConfig({
    area_id: "driveway",
    camera_cards: [{ type: "vertical-stack", cards: [{ type: "picture-entity", entity: "camera.driveway" }] }],
  });
  camCard.hass = {
    language: "en",
    locale: { language: "en" },
    areas: { driveway: { area_id: "driveway", name: "Driveway" } },
    devices: { dev_cam: { id: "dev_cam", area_id: "driveway", name: "Argus 4 Pro", disabled_by: null } },
    entities: {
      "camera.driveway": { entity_id: "camera.driveway", device_id: "dev_cam", area_id: "driveway" },
    },
    states: {
      "camera.driveway": { state: "idle", attributes: { friendly_name: "Camera" } },
    },
  };
  assert.equal(camCard._activeTab, "devices", "Default tab must stay Devices so battery cameras do not wake on room open");
  assert.equal(createdCamConfigs.length, 0, "Camera stream must remain unmounted while Devices tab is active");
});

test("mj-area-card: displays uniform bottom-right brightness percentage above the bar without extra icons", () => {
  const AreaCard = registeredElements.get("mj-area-card");
  assert.ok(AreaCard, "mj-area-card must be registered");
  const card = new AreaCard();
  card.isConnected = true;
  card.setConfig({ area_id: "living_room" });
  card._hass = {
    language: "en",
    locale: { language: "en" },
    areas: {
      living_room: {
        area_id: "living_room",
        name: "Living room",
        temperature_entity_id: "sensor.living_temp",
      },
    },
    devices: {},
    entities: {
      "light.living_sofa": { entity_id: "light.living_sofa", area_id: "living_room" },
      "sensor.living_temp": { entity_id: "sensor.living_temp", area_id: "living_room" },
    },
    states: {
      "light.living_sofa": {
        state: "on",
        attributes: {
          friendly_name: "Sofa lamp",
          brightness: 140,
          supported_color_modes: ["color_temp"],
        },
      },
      "sensor.living_temp": {
        state: "21.7",
        attributes: { friendly_name: "Temperature", device_class: "temperature", unit_of_measurement: "°C" },
      },
    },
  };
  card._evaluateAndRender(true);
  assert.ok(card.shadowRoot.innerHTML.includes("21.7 °C"), "Area card must keep temperature metric");
  assert.ok(
    card.shadowRoot.innerHTML.includes('<span class="brightness-pct">55%</span>'),
    "Area card must display clean bottom-right brightness percentage above the brightness bar"
  );
  assert.equal(
    card.shadowRoot.innerHTML.includes("mdi:brightness-6"),
    false,
    "Area card bottom row must not mix inconsistent inline metric icons"
  );

  // Mixed on/off + dimmable lights: bar width MUST match dimmable percentage (22%), not 61%.
  card._hass = {
    language: "en",
    locale: { language: "en" },
    areas: {
      bathroom: {
        area_id: "bathroom",
        name: "Bathroom",
        temperature_entity_id: "sensor.bath_temp",
      },
    },
    devices: {},
    entities: {
      "light.bath_mirror": { entity_id: "light.bath_mirror", area_id: "bathroom" },
      "light.bath_ceiling": { entity_id: "light.bath_ceiling", area_id: "bathroom" },
      "sensor.bath_temp": { entity_id: "sensor.bath_temp", area_id: "bathroom" },
    },
    states: {
      "light.bath_mirror": {
        state: "on",
        attributes: { friendly_name: "Mirror", supported_color_modes: ["onoff"] },
      },
      "light.bath_ceiling": {
        state: "on",
        attributes: { friendly_name: "Ceiling", brightness: 56, supported_color_modes: ["brightness"] },
      },
      "sensor.bath_temp": {
        state: "21.6",
        attributes: { friendly_name: "Temp", device_class: "temperature", unit_of_measurement: "°C" },
      },
    },
  };
  card.setConfig({ area_id: "bathroom" });
  card._evaluateAndRender(true);
  assert.ok(card.shadowRoot.innerHTML.includes('<span class="brightness-pct">22%</span>'));
  assert.ok(
    card.shadowRoot.innerHTML.includes('id="brightness-bar-fill" style="width: 22%;'),
    "Brightness bar width must match the displayed dimmable brightness percentage (22%)"
  );
});

test("mj-system-health-card groupUnavailableItemsByDevice: collapses multi-entity offline devices while preserving standalone entities", async () => {
  const { groupUnavailableItemsByDevice } = await import("../src/cards/mj-system-health-card.js");
  const grouped = groupUnavailableItemsByDevice([
    { entityId: "camera.driveway", deviceId: "dev_cam", deviceName: "Camera", displayName: "Camera Fluent", areaId: "driveway", areaName: "Driveway", icon: "mdi:cctv" },
    { entityId: "sensor.driveway_battery", deviceId: "dev_cam", deviceName: "Camera", displayName: "Camera Battery", areaId: "driveway", areaName: "Driveway", icon: "mdi:battery-alert" },
    { entityId: "switch.driveway_siren", deviceId: "dev_cam", deviceName: "Camera", displayName: "Camera Siren", areaId: "driveway", areaName: "Driveway", icon: "mdi:toggle-switch" },
    { entityId: "sensor.single_device_sensor", deviceId: "dev_single", deviceName: "Temp sensor", displayName: "Kitchen temperature", areaId: "kitchen", areaName: "Kitchen", icon: "mdi:thermometer" },
    { entityId: "sensor.standalone_template", deviceId: null, deviceName: "", displayName: "Template price", areaId: null, areaName: "", icon: "mdi:flash" },
  ]);

  assert.equal(grouped.length, 3);
  const camGroup = grouped.find((item) => item.deviceId === "dev_cam");
  assert.equal(camGroup?.isDeviceGroup, true);
  assert.equal(camGroup?.entityCount, 3);
  assert.equal(camGroup?.navPath, "/config/devices/device/dev_cam");
  assert.equal(camGroup?.icon, "mdi:cctv");

  const singleDev = grouped.find((item) => item.entityId === "sensor.single_device_sensor");
  assert.equal(singleDev?.isDeviceGroup, false);
  const standalone = grouped.find((item) => item.entityId === "sensor.standalone_template");
  assert.equal(standalone?.isDeviceGroup, false);
});

test("mj-room-context-card popup: positions room subtitle above category title matching native HA dialogs", () => {
  const RoomContextCard = registeredElements.get("mj-room-context-card");
  assert.ok(RoomContextCard, "mj-room-context-card must be registered");
  const prevAdaptiveDialog = registeredElements.get("ha-adaptive-dialog");
  class MockAdaptiveDialog extends MockHTMLElement {
    constructor() {
      super("ha-adaptive-dialog");
      this.attrs = new Map();
    }
    setAttribute(name, value) {
      this.attrs.set(name, String(value));
    }
    getAttribute(name) {
      return this.attrs.get(name) ?? null;
    }
  }
  registeredElements.set("ha-adaptive-dialog", MockAdaptiveDialog);
  try {
    const card = new RoomContextCard();
    card.isConnected = true;
    const popupHost = new MockHTMLElement("div");
    card.shadowRoot.getElementById = (id) => (id === "popup-host" ? popupHost : null);
    card.setConfig({ area_id: "living_room", area_name: "Living room", layout: "pills" });
    card._hass = {
      language: "en",
      locale: { language: "en" },
      areas: { living_room: { area_id: "living_room", name: "Living room" } },
      devices: {},
      entities: {},
      states: {},
    };
    card._openCategoryPopup("sensors", "Sensors", { sensors: [], binaries: [], cameraButtons: [] }, 0, "en");
    const dialogEl = card._popupDialogEl;
    assert.ok(dialogEl, "Popup dialog must be mounted");
    assert.equal(dialogEl.headerTitle, "Sensors");
    assert.equal(dialogEl.headerSubtitle, "Living room");
    assert.equal(dialogEl.headerSubtitlePosition, "above");
    assert.equal(dialogEl.getAttribute("header-subtitle-position"), "above");
    card._closePopup({ popHistory: false, animate: false });
  } finally {
    if (prevAdaptiveDialog) {
      registeredElements.set("ha-adaptive-dialog", prevAdaptiveDialog);
    } else {
      registeredElements.delete("ha-adaptive-dialog");
    }
  }
});

test("mj-nav-tile-card: system_status_pills mode renders quiet pills when healthy and semantic dots when issues exist", () => {
  const NavTileCard = registeredElements.get("mj-nav-tile-card");
  assert.ok(NavTileCard, "mj-nav-tile-card must be registered");

  const card = new NavTileCard();
  card.isConnected = true;
  card.setConfig({
    mode: "system_status_pills",
    show_updates: true,
    show_unavailable: true,
    show_repairs: true,
  });
  assert.equal(card.getGridOptions().rows, "auto");

  // Healthy state: quiet pills with zero colored attention dots.
  card.hass = {
    language: "en",
    locale: { language: "en" },
    areas: {},
    devices: {},
    entities: {},
    states: {
      "sensor.backup_last_successful_automatic_backup": { state: "2026-12-22T04:00:00Z", attributes: {} },
    },
  };
  const healthyHtml = card.shadowRoot.innerHTML;
  assert.ok(healthyHtml.includes('data-nav-path="#system-updates"'));
  assert.ok(healthyHtml.includes('data-nav-path="#system-unavailable"'));
  assert.ok(healthyHtml.includes('data-nav-path="/config/backup"'));
  assert.ok(healthyHtml.includes('data-nav-path="/config/repairs"'));
  assert.equal(healthyHtml.includes('<span class="pill-dot'), false, "Healthy status pills must stay quiet without dots");

  // Active update & unavailable: semantic blue and orange dots appear.
  card._lastSignature = "";
  card.hass = {
    language: "en",
    locale: { language: "en" },
    areas: {},
    devices: {},
    entities: {},
    states: {
      "update.core": { state: "on", attributes: { friendly_name: "Home Assistant Core" } },
      "sensor.garage_door": {
        state: "unavailable",
        last_changed: new Date(Date.now() - 3600 * 1000).toISOString(),
        attributes: { friendly_name: "Garage sensor" },
      },
    },
  };
  card._render(true);
  const activeHtml = card.shadowRoot.innerHTML;
  assert.ok(activeHtml.includes('<span class="pill-dot blue">'), "Pending update must surface blue dot on Updates pill");
  assert.ok(activeHtml.includes('<span class="pill-dot orange">'), "Unavailable entity must surface orange dot on Unavailable pill");
});

test("mj-room-context-card: renders uniform sensor category filter chips and search toggle for multi-category rooms", () => {
  const RoomContextCard = registeredElements.get("mj-room-context-card");
  assert.ok(RoomContextCard, "mj-room-context-card must be registered");

  const card = new RoomContextCard();
  card.isConnected = true;
  card.setConfig({ area_id: "living_room", area_name: "Living room", layout: "pills" });
  card._hass = {
    language: "en",
    locale: { language: "en" },
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: {},
    entities: {
      "sensor.living_temp": { entity_id: "sensor.living_temp", area_id: "living_room" },
      "sensor.living_humidity": { entity_id: "sensor.living_humidity", area_id: "living_room" },
      "binary_sensor.living_presence": { entity_id: "binary_sensor.living_presence", area_id: "living_room" },
    },
    states: {
      "sensor.living_temp": { state: "21.5", attributes: { device_class: "temperature", friendly_name: "Temperature", unit_of_measurement: "°C" } },
      "sensor.living_humidity": { state: "44", attributes: { device_class: "humidity", friendly_name: "Humidity", unit_of_measurement: "%" } },
      "binary_sensor.living_presence": { state: "on", attributes: { device_class: "occupancy", friendly_name: "Presence" } },
    },
  };

  const createdChildren = [];
  const hostEl = {
    innerHTML: "",
    appendChild(child) {
      createdChildren.push(child);
    },
  };
  const origCreateElement = document.createElement;
  document.createElement = (tag) => {
    const el = origCreateElement(tag);
    el.children = [];
    el.appendChild = (c) => {
      el.children.push(c);
      return c;
    };
    el.querySelector = () => null;
    el.querySelectorAll = () => [];
    return el;
  };
  try {
    const collection = card._collectAreaSensorEntities();
    card._mountInteractiveSensorsContainer(hostEl, collection, "en", { isPopup: true });
    assert.equal(createdChildren.length, 1);
    const toolbarHost = createdChildren[0].children[0];
    assert.ok(toolbarHost.innerHTML.includes('data-sensor-filter="all"'), "Must include All chip");
    assert.ok(toolbarHost.innerHTML.includes('data-sensor-filter="temperature"'), "Must include Temperature chip");
    assert.ok(toolbarHost.innerHTML.includes('data-sensor-filter="humidity"'), "Must include Humidity chip");
    assert.ok(toolbarHost.innerHTML.includes('data-sensor-filter="binary"'), "Must include Status chip for binary sensors");
    assert.ok(toolbarHost.innerHTML.includes('data-sensor-search-toggle="1"'), "Must include collapsible search toggle");
  } finally {
    document.createElement = origCreateElement;
  }
});

test("mj-automations-card: room-scoped mode keeps Recent and Running filter chips visible even when none are running", () => {
  const AutomationsCard = registeredElements.get("mj-automations-card");
  assert.ok(AutomationsCard, "mj-automations-card must be registered");

  const card = new AutomationsCard();
  card.isConnected = true;
  card.setConfig({
    area_id: "living_room",
    show_filters: true,
    hide_empty_filters: true,
  });
  card.hass = {
    language: "en",
    locale: { language: "en" },
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    floors: {},
    entities: {
      "automation.living_lights": { entity_id: "automation.living_lights", area_id: "living_room" },
    },
    states: {
      "automation.living_lights": {
        state: "on",
        attributes: { friendly_name: "Living room lights", current: 0, last_triggered: null },
      },
    },
  };
  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes('data-filter="recent"'), "Room automations must keep Recent filter chip");
  assert.ok(html.includes('data-filter="running"'), "Room automations must keep Running filter chip");
  assert.equal(html.includes('data-filter="disabled"'), false, "Empty Off chip stays hidden when hide_empty_filters is true");
});

test("motion & reduced-motion contract: every visual mj-*-card respects prefers-reduced-motion", () => {
  const cardCompanionStyles = {
    "mj-todo-card.js": "todo_card_styles.js",
    "mj-tv-card.js": "tv_card_styles.js",
    "mj-vehicle-card.js": "vehicle_card_styles.js",
    "mj-music-card.js": "music_card_styles.js",
    "mj-weather-card.js": "weather_card_styles.js",
    "mj-energy-price-card.js": "energy_price_styles.js",
    "mj-quick-launcher-card.js": "quick_launcher_styles.js",
    "mj-navbar-card.js": "navbar_styles.js",
  };
  for (const fileName of cardFiles) {
    if (fileName === "mj-popup-card.js") {
      continue;
    }
    let source = fs.readFileSync(path.join(CARDS_DIR, fileName), "utf8");
    if (cardCompanionStyles[fileName]) {
      source += fs.readFileSync(path.join(CARDS_DIR, "shared", cardCompanionStyles[fileName]), "utf8");
    }
    const hasReducedMotion =
      source.includes("getReducedMotionCss") || source.includes("prefers-reduced-motion");
    assert.ok(hasReducedMotion, `${fileName} must include getReducedMotionCss() or prefers-reduced-motion`);
  }
});

test("mj-vehicle-card: renders immediately on first set hass without 150ms delay and toggles charging shimmer", () => {
  const VehicleCard = registeredElements.get("mj-vehicle-card");
  assert.ok(VehicleCard, "mj-vehicle-card must be registered");

  const card = new VehicleCard();
  card.isConnected = true;
  let fillClasses = new Set();
  const batteryFill = {
    style: {},
    classList: {
      toggle(cls, force) {
        if (force) fillClasses.add(cls);
        else fillClasses.delete(cls);
      },
    },
  };
  const batteryTrack = {
    style: {},
    classList: { toggle() {} },
    setAttribute() {},
    removeAttribute() {},
  };
  const batterySlot = { style: {} };
  const batteryBlock = { classList: { toggle() {} } };
  const batteryMetrics = { innerHTML: "" };
  const headerSlot = { innerHTML: "" };
  card.shadowRoot.getElementById = (id) => {
    if (id === "vehicle-battery-slot") return batterySlot;
    if (id === "vehicle-battery-block") return batteryBlock;
    if (id === "vehicle-battery-fill") return batteryFill;
    if (id === "vehicle-battery-track") return batteryTrack;
    if (id === "vehicle-battery-metrics") return batteryMetrics;
    if (id === "vehicle-header-slot") return headerSlot;
    return null;
  };
  card.setConfig({
    type: "custom:mj-vehicle-card",
    name: "Test EV",
    battery_entity: "sensor.test_ev_battery",
    charging_entity: "binary_sensor.test_ev_charging",
    plug_entity: "binary_sensor.test_ev_plugged",
  });

  card.hass = {
    language: "en",
    locale: { language: "en" },
    states: {
      "sensor.test_ev_battery": { state: "64", attributes: { unit_of_measurement: "%" } },
      "binary_sensor.test_ev_charging": { state: "on", attributes: {} },
      "binary_sensor.test_ev_plugged": { state: "on", attributes: {} },
    },
  };

  assert.equal(card._hassThrottleTimerId, null, "First set hass must render synchronously without scheduling 150ms throttle");
  assert.ok(headerSlot.innerHTML.includes("Test EV"), "Header must render immediately on first hass");
  assert.equal(batteryFill.style.width, "64%");
  assert.equal(fillClasses.has("is-charging"), true, "Charging bar must enable subtle charging shimmer while charging");
});

test("mj-weather-card: renders matching hourly and 7-day skeleton placeholders while loading forecasts", () => {
  const WeatherCard = registeredElements.get("mj-weather-card");
  assert.ok(WeatherCard, "mj-weather-card must be registered");

  const card = new WeatherCard();
  card._forecastLoading = true;
  const hourlyHtml = card._buildHourlySection([], "°C", "mm", "m/s", "en", false);
  const dailyHtml = card._buildDailySection([], 12, "°C", "mm", "m/s", "en");

  assert.ok(hourlyHtml.includes("hourly-skeleton-wrap"), "Loading hourly section must render skeleton placeholder");
  assert.ok(dailyHtml.includes("daily-skeleton-list"), "Loading 7-day section must render skeleton placeholder");
});

test("mj-weather-card: blurs clicked card on more-info open to prevent scroll jump on dialog close", () => {
  const WeatherCard = registeredElements.get("mj-weather-card");
  assert.ok(WeatherCard, "mj-weather-card must be registered");

  const card = new WeatherCard();
  let blurred = false;
  let dispatchedEntity = null;
  card.dispatchEvent = (evt) => {
    if (evt.type === "hass-more-info") {
      dispatchedEntity = evt.detail?.entityId;
    }
    return true;
  };
  card._openMoreInfo("sensor.moon_phase", {
    blur() {
      blurred = true;
    },
  });
  assert.equal(blurred, true, "Pointer click more-info must blur trigger element before opening dialog");
  assert.equal(dispatchedEntity, "sensor.moon_phase");
});

test("mouse hover polish: TV, Media player, Vehicle, and Cover cards use full-card ha-ripple with inner-control suppression, and Music rows include ha-ripple", () => {
  const tvSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-tv-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_card_styles.js"), "utf8");
  const mediaSource = fs.readFileSync(path.join(CARDS_DIR, "mj-media-player-card.js"), "utf8");
  const vehicleSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-vehicle-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "vehicle_card_styles.js"), "utf8");
  const coverSource = fs.readFileSync(path.join(CARDS_DIR, "mj-cover-card.js"), "utf8");
  const musicSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-music-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "music_card_speakers_queue_views.js"), "utf8");

  assert.equal(tvSource.includes('getNativeRippleSurfaceCss(".hero-media-btn"'), false);
  assert.equal(mediaSource.includes('getNativeRippleSurfaceCss(".active-header"'), false);
  assert.equal(vehicleSource.includes('getNativeRippleSurfaceCss(".header-row.clickable"'), false);
  assert.ok(tvSource.includes('getNativeRippleSurfaceCss("ha-card"'), "TV card must apply native ripple to full ha-card");
  assert.ok(mediaSource.includes('getNativeRippleSurfaceCss("ha-card"'), "Media player card must apply native ripple to full ha-card");
  assert.ok(vehicleSource.includes('getNativeRippleSurfaceCss("ha-card.is-clickable"'), "Vehicle card must apply native ripple to clickable ha-card");
  assert.ok(coverSource.includes('getNativeRippleSurfaceCss("ha-card"'), "Cover card must apply native ripple to full ha-card");
  assert.ok(musicSource.includes("syncSegmentedTabIndicator"), "Music card must wire sliding segmented tab indicator");
  assert.ok(musicSource.includes('isClickable ? "<ha-ripple></ha-ripple>"'), "Music queue rows must render ha-ripple for hover/press feedback");
});

test("segmented tab indicator, Navbar header height, and Weather hero parity regressions", () => {
  const uiHelpersSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "ui_helpers.js"), "utf8");
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8");
  const weatherSource = fs.readFileSync(path.join(CARDS_DIR, "mj-weather-card.js"), "utf8");

  assert.ok(
    uiHelpersSource.includes("TAB_INDICATOR_OBSERVERS") && uiHelpersSource.includes("new ResizeObserver"),
    "syncSegmentedTabIndicator must observe track resizes so initial layout expansion and dialog opens stay aligned"
  );
  assert.ok(
    uiHelpersSource.includes("indicatorEl.animate("),
    "syncSegmentedTabIndicator must use Web Animations API for fromRect transitions across rebuilt tab tracks"
  );
  assert.equal(
    navbarSource.includes('querySelector(".toolbar, app-toolbar, .header")'),
    false,
    "Navbar must never insert #mj-top-level-menu-btn into .header above .toolbar"
  );
  assert.ok(
    navbarSource.includes('huiRoot.shadowRoot.querySelector(".toolbar")'),
    "Navbar must insert #mj-top-level-menu-btn directly inside .toolbar"
  );
  assert.ok(
    weatherSource.includes('<div class="weather-top-grid" id="weather-top-slot"></div>'),
    "Weather full view must use a top grid matching the popup hero and hourly row height"
  );
  assert.equal(
    weatherSource.includes(".compact-top-grid .hero-icon-box"),
    false,
    "Weather popup and full view must share identical hero icon and typography proportions"
  );
});

test("TV popup seek bar, Settings remote button, Energy persistent tabs, Room light-theme contrast, and More bento/dedupe regressions", () => {
  const tvPopupSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_remote_popup.js"), "utf8");
  const energySource = fs.readFileSync(path.join(CARDS_DIR, "mj-energy-price-card.js"), "utf8");
  const roomContextSource = fs.readFileSync(path.join(CARDS_DIR, "mj-room-context-card.js"), "utf8");
  const navTileSource = fs.readFileSync(path.join(CARDS_DIR, "mj-nav-tile-card.js"), "utf8");
  const healthSource = fs.readFileSync(path.join(CARDS_DIR, "mj-system-health-card.js"), "utf8");
  const popupSource = fs.readFileSync(path.join(CARDS_DIR, "mj-popup-card.js"), "utf8");
  const areaSource = fs.readFileSync(path.join(CARDS_DIR, "mj-area-card.js"), "utf8");

  assert.ok(
    tvPopupSource.includes("tvp-seek-slider") && tvPopupSource.includes("media_seek"),
    "TV popup must render seek slider and dispatch media_seek"
  );
  assert.ok(
    tvPopupSource.includes('data-remote-cmd="settings"') && !tvPopupSource.includes('data-remote-cmd="menu"'),
    "TV remote tab must expose Settings button instead of deprecated Menu button"
  );
  assert.ok(
    energySource.includes('id="mj-energy-shell"') && energySource.includes('id="energy-view-tabs"'),
    "Energy price card must keep a persistent header/tabs shell so Chart/Timeline tab animations never get destroyed"
  );
  assert.ok(
    roomContextSource.includes("background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);"),
    "Room context tabs must use a tinted track background distinct from the card-colored active pill in Light mode"
  );
  assert.equal(
    navTileSource.includes("ha-card.hidden-nav-tile.span-full"),
    false,
    "More Explore grid must not stretch odd trailing tiles to full width"
  );
  assert.ok(
    navTileSource.includes("ha-card.hidden-nav-tile.is-featured") &&
      navTileSource.includes("dedupe_with_attention"),
    "More Explore grid must support featured bento cards and deduplicated calm system status pills"
  );
  assert.ok(
    healthSource.includes("--ha-font-weight-normal, 400"),
    "Needs attention heading must match Home Assistant native non-bold heading weight"
  );
  assert.ok(
    popupSource.includes("_scheduleIdlePrewarm") && popupSource.includes("if (parsedPx <= 700) return \"medium\";"),
    "MJ Popup card must support idle prewarming and map 640px/680px popups to medium width"
  );
  assert.equal(
    areaSource.includes("backdrop-filter:"),
    false,
    "MJ Area card must not allocate hidden backdrop-filter blur layers on every room card"
  );
  const tvCardSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-tv-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_card_styles.js"), "utf8");
  assert.ok(
    tvCardSource.includes("background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);"),
    "TV card source dropdown chip must match Media player card background tint"
  );
  assert.ok(
    tvPopupSource.includes('activity: "com.android.tv.settings"'),
    "TV popup Settings button must launch com.android.tv.settings on Android TV remotes"
  );
  assert.ok(
    navTileSource.includes('"{temp} °C average"') && navTileSource.includes('"{temp} °C gennemsnit"'),
    "Climate Explore tile must spell out average/gennemsnit in full"
  );
});

test("Native Plus motion system, play/pause shadow, desktop Room filter dropdowns, and TV live elapsed time regressions", () => {
  const cardStylesSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "card_styles.js"), "utf8");
  const mediaPopupSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "media_player_popup.js"), "utf8");
  const musicSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-music-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "music_card_styles.js"), "utf8");
  const tvPopupSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_remote_popup.js"), "utf8");
  const tvCardSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-tv-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_card_styles.js"), "utf8");
  const roomContextSource = fs.readFileSync(path.join(CARDS_DIR, "mj-room-context-card.js"), "utf8");
  const devicesSource = fs.readFileSync(path.join(CARDS_DIR, "mj-devices-card.js"), "utf8");
  const automationsSource = fs.readFileSync(path.join(CARDS_DIR, "mj-automations-card.js"), "utf8");
  const coverSource = fs.readFileSync(path.join(CARDS_DIR, "mj-cover-card.js"), "utf8");
  const vehicleSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-vehicle-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "vehicle_card_styles.js"), "utf8");
  const launcherSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-quick-launcher-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "quick_launcher_resolvers.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "quick_launcher_styles.js"), "utf8");
  const thresholdsSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "energy_thresholds_popup.js"), "utf8");
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_media_player.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_styles.js"), "utf8");

  // 1. Play/pause shadow must never be clipped by overflow: hidden on media dialog stage.
  assert.ok(
    cardStylesSource.includes("--mj-press-tile: 0.985;") &&
      cardStylesSource.includes("--mj-press-pill: 0.96;") &&
      cardStylesSource.includes("--mj-press-icon: 0.92;"),
    "Shared motion tokens must define 3-tier press scale variables"
  );
  assert.ok(
    cardStylesSource.includes("overflow: visible;") && cardStylesSource.includes("padding: 8px 4px 16px;"),
    "Media dialog stage must use overflow: visible and bottom breathing room so Play/Pause shadow is not clipped"
  );

  // 2. Consolidated shared keyframes — no duplicate local spin/indeterminate/heart/popover keyframes.
  assert.equal(mediaPopupSource.includes("@keyframes mpSpin"), false);
  assert.equal(mediaPopupSource.includes("@keyframes mpHeartPop"), false);
  assert.equal(mediaPopupSource.includes("@keyframes mpIndeterminate"), false);
  assert.equal(musicSource.includes("@keyframes mjSpin"), false);
  assert.equal(musicSource.includes("@keyframes mjHeartPop"), false);
  assert.equal(musicSource.includes("@keyframes mjLibItemEnter"), false);
  assert.equal(navbarSource.includes("@keyframes mjSpin"), false);
  assert.equal(navbarSource.includes("@keyframes mjIndeterminate"), false);
  assert.equal(thresholdsSource.includes("@keyframes mjThresholdsPopIn"), false);
  assert.equal(vehicleSource.includes("@keyframes mjPopIn"), false);
  assert.equal(launcherSource.includes("@keyframes mjLauncherTileEnter"), false);

  // 3. Music card filter chips unified with shared getFilterChipCss().
  const musicStylesSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "music_card_styles.js"), "utf8");
  assert.ok(
    musicStylesSource.includes("getFilterChipCss({") && musicStylesSource.includes(".filter-chip:active"),
    "MJ Music card must use shared getFilterChipCss() for Library filter chips"
  );

  // 4. TV popup animations, keyboard navigation, and live elapsed time on both TV card and TV popup.
  assert.ok(
    tvPopupSource.includes("resolveTvPlaybackProgress") &&
      tvPopupSource.includes("is-launching") &&
      tvPopupSource.includes("is-key-pressed") &&
      tvPopupSource.includes("ArrowUp"),
    "TV popup must include live playback progress resolution, source launch pulse, D-pad press feedback, and keyboard navigation"
  );
  assert.ok(
    tvCardSource.includes("resolveTvPlaybackProgress") && tvCardSource.includes("tv-card-elapsed"),
    "MJ TV card must resolve and tick live elapsed playback time"
  );

  // 5. Desktop Room Overview sidebar uses Top-Layer filter dropdowns across Sensors, Devices, and Automations.
  assert.ok(
    roomContextSource.includes("sensor-filter-dropdown") &&
      roomContextSource.includes('compact_filter_dropdown: this._config.layout === "tabs"'),
    "Room context card must render compact desktop filter dropdown for Sensors and pass compact_filter_dropdown to Devices & Automations"
  );
  assert.ok(
    devicesSource.includes("compact_filter_dropdown") && devicesSource.includes("openTopLayerDropdownMenu"),
    "MJ Devices card must support compact_filter_dropdown via Top-Layer dropdown menu"
  );
  assert.ok(
    automationsSource.includes("compact_filter_dropdown") && automationsSource.includes("openTopLayerDropdownMenu"),
    "MJ Automations card must support compact_filter_dropdown via Top-Layer dropdown menu"
  );

  // 6. Tactile command pulse feedback & smooth popover exits.
  assert.ok(coverSource.includes("mjCommandPulse") && coverSource.includes("is-sent"));
  assert.ok(vehicleSource.includes("mjCommandPulse") && vehicleSource.includes("mjPopoverOut"));
  assert.ok(launcherSource.includes("mjCommandPulse") && launcherSource.includes("is-action-sent"));
  assert.ok(thresholdsSource.includes("mjPopoverIn") && thresholdsSource.includes("mjPopoverOut"));

  // 7. TV status pill dot spacing, safe TV volume target resolution, and flicker-free Navbar group drawer.
  assert.ok(
    tvPopupSource.includes("tvp-state-sep") && tvPopupSource.includes("resolveTvVolumeTarget"),
    "TV popup must use explicit status separator spacing and resolveTvVolumeTarget()"
  );
  assert.ok(
    tvCardSource.includes("status-sep") && tvCardSource.includes("resolveTvVolumeTarget"),
    "MJ TV card must use explicit status separator spacing and resolveTvVolumeTarget()"
  );
  assert.ok(
    navbarSource.includes("LOADED_ARTWORK_URLS") &&
      navbarSource.includes("mj-navbar-drawer-layer") &&
      navbarSource.includes("openGroupDrawerInPlace") &&
      navbarSource.includes(".media-pill:has(button:hover, button:active) > ha-ripple"),
    "MJ Navbar card must cache loaded artwork, toggle group drawer in-place, and suppress pill ripple on inner button presses"
  );
});

test("mj-vehicle-card & mj-popup-card: switch vehicle card to horizontal 2-column layout at >= 600px and keep bottom sheets full-width", () => {
  const PopupCard = registeredElements.get("mj-popup-card");
  assert.ok(PopupCard, "mj-popup-card must be registered");

  const popup = new PopupCard();
  popup.setConfig({ hash: "#vehicle-demo", name: "Demo EV", width_desktop: "680px", cards: [] });
  popup._renderHostBase();
  assert.equal(
    popup.shadowRoot.innerHTML.includes("max-width: 560px;"),
    false,
    "Popup content must remain full-width inside native bottom sheets without artificial side margins"
  );
  assert.ok(
    popup.shadowRoot.innerHTML.includes("@container (min-width: 680px)"),
    "Popup nested grids must trigger columns_lg at 680px so wide tablet bottom sheets render 3-column controls"
  );

  const vehicleSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-vehicle-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "vehicle_card_styles.js"), "utf8");
  assert.ok(
    vehicleSource.includes("container-type: inline-size;") &&
      vehicleSource.includes("@container (min-width: 600px)") &&
      vehicleSource.includes(".vehicle-card-body.has-actions") &&
      vehicleSource.includes('data-action-count="4"'),
    "MJ Vehicle card must adapt to a horizontal 2-column layout with 2x2 actions when rendered wide (>= 600px)"
  );
});

test("tv_remote_popup: switching side tabs never rebuilds hero stage and hides elapsed time when TV is off", () => {
  const tvPopupSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_remote_popup.js"), "utf8");
  const switchTabMatch = tvPopupSource.match(/_switchSideTab\([\s\S]*?\n  \}/);
  assert.ok(switchTabMatch, "_switchSideTab must exist in tv_remote_popup.js");
  assert.equal(
    switchTabMatch[0].includes("_lastPlayerSig"),
    false,
    "Switching TV popup side tabs must not invalidate or rebuild #tvp-player-slot"
  );

  const playerSigMatch = tvPopupSource.match(/const playerSig = \[[\s\S]*?\]\.join\("#"\);/);
  assert.ok(playerSigMatch, "playerSig must exist in tv_remote_popup.js");
  assert.equal(
    playerSigMatch[0].includes("this._activeTab"),
    false,
    "TV popup hero stage signature must not depend on active side tab"
  );
  assert.ok(
    tvPopupSource.includes("snap.isActive && snap.hasElapsedOnly"),
    "TV popup state pill must only display elapsed playback time while TV is active"
  );
});

test("mj-weather-card: 7-day forecast uses WAAPI height expand without padding jump and isolates radar slot", () => {
  const weatherSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-weather-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "weather_card_styles.js"), "utf8");
  assert.ok(
    weatherSource.includes("_toggleDailyItem(") && weatherSource.includes("_cancelDailyAnimations("),
    "Weather card must animate 7-day forecast rows via dedicated WAAPI helpers with lifecycle cleanup"
  );
  assert.equal(
    weatherSource.includes(".daily-item.expanded .daily-details {"),
    false,
    "7-day forecast inner details must keep constant padding instead of jumping padding-bottom on expand"
  );
  assert.ok(
    weatherSource.includes("isSwappingDays ? swapDurationMs"),
    "Switching between two forecast days must synchronize collapse and expand duration to prevent height jitter"
  );
  assert.ok(
    weatherSource.includes("#weather-radar-slot {\n          contain: layout style;") &&
      weatherSource.includes("contain: layout paint style;"),
    "Radar slot and frame wrapper must use CSS containment to isolate layout/paint during forecast expansion"
  );
});

test("mj-quick-launcher-card: renders Bento live widgets, quick scenes strip, and respects compact/hidden/order config", () => {
  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  assert.ok(LauncherCard, "mj-quick-launcher-card must be registered");

  const card = new LauncherCard();
  const makeHourIso = (hour) => new Date(2026, 11, 25, hour, 0, 0, 0).toISOString();
  const mockHass = {
    language: "da",
    areas: {
      living_room: { area_id: "living_room", name: "Stue" },
    },
    entities: {
      "light.living_spot": { entity_id: "light.living_spot", area_id: "living_room" },
      "media_player.living_sonos": { entity_id: "media_player.living_sonos", area_id: "living_room" },
      "scene.evening": { entity_id: "scene.evening", area_id: null },
    },
    devices: {},
    states: {
      "light.living_spot": { state: "on", attributes: { friendly_name: "Spot" } },
      "media_player.living_sonos": {
        state: "playing",
        attributes: {
          friendly_name: "Stue Sonos",
          media_title: "Midnight City",
          media_artist: "M83",
          supported_features: 32,
        },
      },
      "sensor.spot_price": {
        state: "1.25",
        attributes: {
          unit_of_measurement: "kr/kWh",
          raw_today: [
            { hour: makeHourIso(0), price: 1.1 },
            { hour: makeHourIso(1), price: 1.25 },
            { hour: makeHourIso(2), price: 1.9 },
            { hour: makeHourIso(3), price: 2.4 },
            { hour: makeHourIso(4), price: 0.8 },
          ],
        },
      },
      "scene.evening": { state: "scening", attributes: { friendly_name: "Aften" } },
    },
  };

  const itemsSlot = new HTMLElement();
  const scenesSlot = new HTMLElement();
  scenesSlot.hidden = true;
  card.shadowRoot.querySelector = (selector) => {
    if (selector === "[data-launcher-items]") return itemsSlot;
    if (selector === "[data-quick-scenes]") return scenesSlot;
    return null;
  };
  card.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    show_quick_scenes: true,
    quick_scenes: [{ entity: "scene.evening", color: "purple" }],
    items: [
      { kind: "active_lights", entities: ["light.living_spot"], always_show: true },
      { kind: "active_media", entities: ["media_player.living_sonos"] },
      { kind: "energy_price", entity: "sensor.spot_price" },
    ],
  });
  card.hass = mockHass;
  card.connectedCallback();

  const html = itemsSlot.innerHTML;
  assert.ok(html.includes('data-bento-size="1x2"'), "Active lights and energy price must render as 1x2 Bento pair");
  assert.ok(html.includes('data-bento-size="2x2"'), "Active media must render as 2x2 Bento hero");
  assert.ok(html.includes('data-bento-action="lights_all_off"'), "Active lights 1x2 tile must include inline All off button");
  assert.ok(html.includes('data-bento-action="media_play_pause"'), "Active media 2x2 tile must include inline Play/Pause button");
  assert.ok(html.includes("bento-sparkline-svg"), "Energy price Bento tile must include inline SVG mini-sparkline");
  assert.ok(
    scenesSlot.innerHTML.includes('data-quick-scene-index="0"') && scenesSlot.innerHTML.includes("Aften"),
    "Quick scenes strip must render configured scenes"
  );

  // Compact mode & hidden_items disable tall Bento widgets and hide excluded kinds cleanly.
  card.setConfig({
    layout: "sidebar",
    bento_style: "compact",
    hidden_items: ["energy_price"],
    show_quick_scenes: false,
    quick_scenes: [{ entity: "scene.evening" }],
    items: [
      { kind: "active_lights", entities: ["light.living_spot"], always_show: true },
      { kind: "energy_price", entity: "sensor.spot_price" },
    ],
  });
  card.hass = mockHass;
  card._evaluateAndRender(true);
  const compactHtml = itemsSlot.innerHTML;
  assert.equal(compactHtml.includes("bento-sparkline-svg"), false, "Hidden energy_price must not render");
  assert.equal(compactHtml.includes('data-bento-size="1x2"'), false, "Compact mode must not render 1x2 Bento tiles");
  assert.equal(scenesSlot.hidden, true, "show_quick_scenes: false must hide scene strip");
  card.disconnectedCallback();
});

test("mj-nav-tile-card: Explore Bento renders 2x2 Weather/Calendar with Today/Tomorrow dates, 1x2 Lights/Climate, and live Sensors/Automations", () => {
  const NavTileCard = registeredElements.get("mj-nav-tile-card");
  assert.ok(NavTileCard, "mj-nav-tile-card must be registered");

  const card = new NavTileCard();
  const todayIso = new Date().toISOString();
  const tomorrowDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = (v) => String(v).padStart(2, "0");
  const tomorrowStr = `${tomorrowDate.getFullYear()}-${pad(tomorrowDate.getMonth() + 1)}-${pad(tomorrowDate.getDate())} 09:30:00`;

  const mockHass = {
    language: "da",
    areas: { kitchen: { area_id: "kitchen", name: "Køkken" } },
    entities: {
      "light.kitchen": { entity_id: "light.kitchen", area_id: "kitchen" },
    },
    devices: {},
    states: {
      "weather.home": {
        state: "partlycloudy",
        attributes: { temperature: 6.4, apparent_temperature: 3.8, wind_speed: 5.2, wind_speed_unit: "m/s" },
      },
      "light.kitchen": { state: "on", attributes: { friendly_name: "Køkken" } },
      "climate.living": { state: "heat", attributes: { current_temperature: 21.6, hvac_action: "heating" } },
      "calendar.family": {
        state: "off",
        attributes: { message: "Tandlæge", start_time: tomorrowStr, all_day: false },
      },
      "todo.shopping": { state: "3", attributes: { friendly_name: "Indkøb" } },
      "sensor.indoor_temp": { state: "21.5", attributes: { device_class: "temperature" } },
      "sensor.indoor_hum": { state: "47", attributes: { device_class: "humidity" } },
      "automation.morning": { state: "on", attributes: { last_triggered: todayIso } },
      "automation.guest": { state: "off", attributes: {} },
    },
  };

  card.setConfig({
    mode: "hidden_nav_grid",
    explore_style: "bento",
    default_navbar_ids: [],
    routes_catalog: [
      { id: "weather", featured: true, bento_size: "2x2", title: "Vejr", icon: "mdi:weather-partly-cloudy", color: "blue", navigation_path: "weather", live_metric: "weather", live_config: { weather_entity: "weather.home" } },
      { id: "lights", bento_size: "1x2", title: "Lys", icon: "mdi:lightbulb-group-outline", color: "amber", navigation_path: "lights", live_metric: "lights", live_config: { entities: ["light.kitchen"] } },
      { id: "climate", bento_size: "1x2", title: "Klima", icon: "mdi:thermostat", color: "red", navigation_path: "climate", live_metric: "climate", live_config: { entities: ["climate.living"] } },
      { id: "calendar", bento_size: "2x2", title: "Kalender", icon: "mdi:calendar-month-outline", color: "purple", navigation_path: "calendar", live_metric: "calendar", live_config: { entities: ["calendar.family"], todo_entities: ["todo.shopping"] } },
      { id: "sensors", bento_size: "1x1", title: "Sensorer", icon: "mdi:chart-box-outline", color: "teal", navigation_path: "sensors", live_metric: "sensors", live_config: { entities: ["sensor.indoor_temp", "sensor.indoor_hum"] } },
      { id: "automations", bento_size: "1x1", title: "Automatiseringer", icon: "mdi:robot-outline", color: "primary", navigation_path: "automations", live_metric: "automations", live_config: { entities: ["automation.morning", "automation.guest"] } },
    ],
  });
  card.hass = mockHass;
  card.connectedCallback();

  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes("I morgen 09:30"), "Explore Calendar tile must display Tomorrow time instead of bare event title");
  assert.ok(html.includes("Tandlæge"), "Explore Calendar tile must display upcoming event title");
  assert.ok(html.includes("3 opgaver"), "Explore Calendar tile must display active To-do count badge");
  assert.ok(html.includes('data-bento-action="explore_lights_off"'), "Explore 1x2 Lights tile must include inline All off pill when lights are on");
  assert.ok(html.includes("21.6 °C"), "Explore 1x2 Climate tile must display big average temperature KPI");
  assert.ok(html.includes("21.5 °C · 47%"), "Explore Sensors tile must show live indoor temp and humidity");
  assert.ok(html.includes("1 aktive · 1 kørt i dag"), "Explore Automations tile must show clear enabled and ran-today counts");
  card.disconnectedCallback();
});

test("v1.7.0-beta02 regressions: customizer ripple/dropdown/header actions, Media 2x2 multi-player deck, and 2x2/4-col status pills", () => {
  const customizerSource = fs.readFileSync(
    path.join(CARDS_DIR, "shared", "right_now_customizer.js"),
    "utf8"
  );
  const editorSource = fs.readFileSync(
    path.join(CARDS_DIR, "shared", "bento_editor.js"),
    "utf8"
  );
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8");
  const navTileSource = fs.readFileSync(path.join(CARDS_DIR, "mj-nav-tile-card.js"), "utf8");

  assert.ok(
    editorSource.includes("mj-edit-style-track") &&
      editorSource.includes("mj-tab-indicator") &&
      editorSource.includes("syncSegmentedTabIndicator(styleTrack, activeStyleBtn") &&
      !customizerSource.includes("seg-home-section"),
    "Edit Mode Bento/Compact switcher must slide via syncSegmentedTabIndicator and Add sheets must be single-purpose without shared tabs"
  );
  assert.ok(
    editorSource.includes("triggerElement: sizeTrigger") &&
      editorSource.includes("openTopLayerDropdownMenu(") &&
      editorSource.includes("value: sizeOption"),
    "On-page Bento size pill must pass triggerElement and items[].value to openTopLayerDropdownMenu"
  );
  assert.ok(
    customizerSource.includes('slot", "headerActionItems"') &&
      customizerSource.includes("CUSTOMIZE_EXPLORE_HASH") &&
      navbarSource.includes('doneBtn.id = "nav-cust-done-btn"'),
    "Customizer dialogs (Add-items sheet and Navigation) must expose Done actions in headerActionItems"
  );
  assert.ok(
    navTileSource.includes("grid-template-columns: repeat(2, minmax(0, 1fr))") &&
      navTileSource.includes("@container (min-width: 440px)"),
    "Maintenance & tools status pills must switch between a flush 2x2 grid and a 4-across row with zero cut-off"
  );

  // Media 2x2 multi-player deck shows 2 active players simultaneously with individual Play/Pause toggles.
  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  const card = new LauncherCard();
  const itemsSlot = new HTMLElement();
  card.shadowRoot.querySelector = (selector) => (selector === "[data-launcher-items]" ? itemsSlot : null);
  card.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    items: [
      { kind: "active_media", entities: ["media_player.living_sonos", "media_player.kitchen_sonos"] },
    ],
  });
  card.hass = {
    language: "en",
    entities: {},
    devices: {},
    states: {
      "media_player.living_sonos": {
        state: "playing",
        attributes: {
          friendly_name: "Living room",
          media_title: "Ordinary",
          media_artist: "Alex Warren",
          media_duration: 200,
          media_position: 100,
          supported_features: 48,
        },
      },
      "media_player.kitchen_sonos": {
        state: "playing",
        attributes: {
          friendly_name: "Kitchen",
          media_title: "Levitating",
          media_artist: "Dua Lipa",
          supported_features: 32,
        },
      },
    },
  };
  card.connectedCallback();
  assert.ok(
    itemsSlot.innerHTML.includes("bento-media-deck") &&
      itemsSlot.innerHTML.includes("Ordinary") &&
      itemsSlot.innerHTML.includes("Levitating") &&
      itemsSlot.innerHTML.includes('data-bento-target="media_player.living_sonos"') &&
      itemsSlot.innerHTML.includes('data-bento-target="media_player.kitchen_sonos"'),
    "Media 2x2 card must display 2 active players simultaneously with independent Play/Pause controls"
  );

  // When forced to 1x2, Media switches cleanly to compact vertical layout.
  card.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    tile_sizes: { active_media: "1x2" },
    items: [{ kind: "active_media", entities: ["media_player.living_sonos"] }],
  });
  card._evaluateAndRender(true);
  assert.ok(
    itemsSlot.innerHTML.includes('data-bento-size="1x2"') &&
      itemsSlot.innerHTML.includes("bento-media-art compact"),
    "Media tile forced to 1x2 must render compact vertical artwork layout"
  );
  card.disconnectedCallback();
});

test("Bento 2.0: shared renderBentoTileInnerHtml covers all 4 sizes, Native Plus animations, new Right now items, and Explore parity", async () => {
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const accent = { iconBg: "rgba(255, 193, 7, 0.2)", fg: "#ffc107" };

  // 1. Lights 2x2 renders clean room chips and All off button without the thin brightness hairline bar.
  const lightsHtml = renderBentoTileInnerHtml({
    item: {
      name: "Lights",
      subtitle: "3 on",
      icon: "mdi:lightbulb-group",
      bentoSize: "2x2",
      bentoWidget: {
        type: "active_lights",
        kpiText: "3 on",
        avgBrightnessPercent: 65,
        roomsPreview: "Kitchen, Living room",
        roomChips: [{ label: "Kitchen", tone: "amber" }, { label: "Living room", tone: "amber" }],
        canTurnOff: true,
      },
    },
    accent,
  });
  assert.equal(lightsHtml.includes("bento-brightness-track"), false);
  assert.ok(lightsHtml.includes("bento-mini-chip") && lightsHtml.includes("Kitchen"));
  assert.ok(lightsHtml.includes('data-bento-action="lights_all_off"'));

  // 2. Cameras 2x2 renders 2 live snapshot thumbnails with pulsing live dots.
  const camHtml = renderBentoTileInnerHtml({
    item: {
      name: "Cameras",
      subtitle: "2 live",
      icon: "mdi:cctv",
      bentoSize: "2x2",
      bentoWidget: {
        type: "cameras",
        hasActivity: true,
        activityLabel: "Activity detected",
        cameras: [
          { entityId: "camera.front", name: "Front", pictureUrl: "/api/front.jpg", hasActivity: true },
          { entityId: "camera.garden", name: "Garden", pictureUrl: "/api/garden.jpg", hasActivity: false },
        ],
      },
    },
    accent,
  });
  assert.ok(camHtml.includes("bento-cam-grid") && camHtml.includes("/api/front.jpg") && camHtml.includes("/api/garden.jpg"));
  assert.ok(camHtml.includes("bento-live-dot is-red"));

  // 3. Heating 2x2 renders flame-breathing icon badge and active room temperature rows.
  const heatHtml = renderBentoTileInnerHtml({
    item: {
      name: "Heating",
      subtitle: "2 active",
      icon: "mdi:fire",
      bentoSize: "2x2",
      bentoWidget: {
        type: "heating",
        isHeating: true,
        heatingRooms: [
          { name: "Living room", tempSummary: "20.4° → 22.0°" },
          { name: "Bathroom", tempSummary: "21.0° → 23.0°" },
        ],
      },
    },
    accent,
  });
  assert.ok(heatHtml.includes("bento-icon-flame") && heatHtml.includes("bento-room-rows") && heatHtml.includes("20.4° → 22.0°"));

  // 4. Covers 2x1 renders inline Open and Close buttons.
  const coversHtml = renderBentoTileInnerHtml({
    item: {
      name: "Blinds",
      subtitle: "2 open",
      icon: "mdi:blinds-open",
      bentoSize: "2x1",
      bentoWidget: { type: "covers", canControl: true, roomsPreview: "Living room" },
    },
    accent,
  });
  assert.ok(coversHtml.includes('data-bento-action="covers_open"') && coversHtml.includes('data-bento-action="covers_close"'));

  // 5. Right now launcher resolves indoor_climate, security_status, weather_now, todo_list and dispatches inline actions.
  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  const launcher = new LauncherCard();
  const itemsSlot = new HTMLElement();
  launcher.shadowRoot.querySelector = (selector) => (selector === "[data-launcher-items]" ? itemsSlot : null);
  const serviceCalls = [];
  launcher.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    item_order: ["indoor_climate", "security_status", "weather_now", "todo_list", "covers"],
    tile_sizes: { indoor_climate: "1x2", security_status: "2x2", weather_now: "2x2", todo_list: "2x2", covers: "2x1" },
    items: [
      { kind: "indoor_climate", temperature_entities: ["sensor.temp_a", "sensor.temp_b"], humidity_entities: ["sensor.hum_a"], climate_entities: ["climate.living"] },
      { kind: "security_status", locks: ["lock.front"], doors_windows: ["binary_sensor.front_door"], cameras: ["camera.driveway"] },
      { kind: "weather_now", weather_entity: "weather.home" },
      { kind: "todo_list", entities: ["todo.shopping"] },
      { kind: "covers", entities: ["cover.living_blind"] },
    ],
  });
  launcher.hass = {
    language: "en",
    config: { unit_system: { temperature: "°C" } },
    areas: { living: { area_id: "living", name: "Living room" } },
    entities: { "cover.living_blind": { entity_id: "cover.living_blind", area_id: "living" } },
    devices: {},
    states: {
      "sensor.temp_a": { state: "21.0", attributes: { device_class: "temperature" } },
      "sensor.temp_b": { state: "22.2", attributes: { device_class: "temperature" } },
      "sensor.hum_a": { state: "46", attributes: { device_class: "humidity" } },
      "climate.living": { state: "heat", attributes: { current_temperature: 21.0, hvac_action: "heating" } },
      "lock.front": { state: "locked", attributes: { friendly_name: "Front lock" } },
      "binary_sensor.front_door": { state: "off", attributes: { friendly_name: "Front door", device_class: "door" } },
      "camera.driveway": { state: "idle", attributes: { friendly_name: "Driveway" } },
      "weather.home": { state: "sunny", attributes: { temperature: 14.5, apparent_temperature: 13.2, wind_speed: 3.1, wind_speed_unit: "m/s", humidity: 58 } },
      "todo.shopping": { state: "2", attributes: { friendly_name: "Shopping" } },
      "cover.living_blind": { state: "open", attributes: { friendly_name: "Living blind" } },
    },
    callService(domain, service, data) {
      serviceCalls.push({ domain, service, data });
    },
  };
  launcher.connectedCallback();
  const rnHtml = itemsSlot.innerHTML;
  assert.ok(rnHtml.includes("21.6 °C") && rnHtml.includes("bento-icon-flame"), "indoor_climate must show avg temp and flame motion when heating");
  assert.ok(rnHtml.includes("All secure") && rnHtml.includes("1 cameras"), "security_status 2x2 must show status chips");
  assert.ok(rnHtml.includes("14.5 °C") && rnHtml.includes("Feels like 13°"), "weather_now 2x2 must show outdoor temp and metadata");
  assert.ok(rnHtml.includes("2 tasks"), "todo_list 2x2 must show active task count");

  const resolvedItems = launcher._resolveItems();
  launcher._handleBentoInlineAction("covers_close", "", null, resolvedItems);
  launcher._handleBentoInlineAction("vehicle_lock", "lock.car", null, resolvedItems);
  launcher._handleBentoInlineAction("fan_start", "fan.bath", null, resolvedItems);
  launcher._handleBentoInlineAction("appliance_stop", "vacuum.bot", null, resolvedItems);
  assert.ok(serviceCalls.some((c) => c.domain === "cover" && c.service === "close_cover"));
  assert.ok(serviceCalls.some((c) => c.domain === "lock" && c.service === "lock" && c.data.entity_id === "lock.car"));
  assert.ok(serviceCalls.some((c) => c.domain === "fan" && c.service === "turn_on" && c.data.entity_id === "fan.bath"));
  assert.ok(serviceCalls.some((c) => c.domain === "vacuum" && c.service === "return_to_base" && c.data.entity_id === "vacuum.bot"));
  launcher.disconnectedCallback();

  // 6. Explore Bento 2.0 renders Sensors min-max range, Automations last triggered, and unpinned Energy sparkline + Media play/pause.
  const NavTileCard = registeredElements.get("mj-nav-tile-card");
  const exploreCard = new NavTileCard();
  const nowDate = new Date();
  const makeIso = (offsetHours) => {
    const d = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate(), nowDate.getHours() + offsetHours, 0, 0, 0);
    return d.toISOString();
  };
  const recentTriggerIso = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  exploreCard.setConfig({
    mode: "hidden_nav_grid",
    explore_style: "bento",
    default_navbar_ids: [],
    routes_catalog: [
      { id: "sensors", bento_size: "2x2", title: "Sensors", icon: "mdi:chart-box-outline", color: "teal", navigation_path: "sensors", live_metric: "sensors", live_config: { entities: ["sensor.t1", "sensor.t2", "sensor.h1"] } },
      { id: "automations", bento_size: "2x2", title: "Automations", icon: "mdi:robot-outline", color: "primary", navigation_path: "automations", live_metric: "automations", live_config: { entities: ["automation.evening_lights"] } },
      { id: "energy", bento_size: "2x2", title: "Energy", icon: "mdi:flash-outline", color: "amber", navigation_path: "energy", live_metric: "energy", live_config: { price_entity: "sensor.spot_price" } },
      { id: "media", bento_size: "2x1", title: "Media", icon: "mdi:speaker-multiple", color: "green", navigation_path: "media", live_metric: "media", live_config: { entities: ["media_player.sonos"] } },
    ],
  });
  exploreCard.hass = {
    language: "en",
    config: { unit_system: { temperature: "°C" } },
    areas: {},
    entities: {},
    devices: {},
    states: {
      "sensor.t1": { state: "19.5", attributes: { device_class: "temperature" } },
      "sensor.t2": { state: "22.5", attributes: { device_class: "temperature" } },
      "sensor.h1": { state: "45", attributes: { device_class: "humidity" } },
      "automation.evening_lights": { state: "on", attributes: { friendly_name: "Evening lights", last_triggered: recentTriggerIso } },
      "sensor.spot_price": {
        state: "1.40",
        attributes: {
          unit_of_measurement: "kr/kWh",
          raw_today: [
            { hour: makeIso(0), price: 1.4 },
            { hour: makeIso(1), price: 0.9 },
            { hour: makeIso(2), price: 2.3 },
          ],
        },
      },
      "media_player.sonos": {
        state: "playing",
        attributes: { friendly_name: "Living Sonos", media_title: "Starlight", media_artist: "Muse" },
      },
    },
  };
  exploreCard.connectedCallback();
  const expHtml = exploreCard.shadowRoot.innerHTML;
  assert.ok(expHtml.includes("19.5–22.5 °C"), "Explore Sensors 2x2 must display indoor min-max range");
  assert.ok(expHtml.includes("Last: Evening lights · 5m ago"), "Explore Automations 2x2 must display most recent triggered automation");
  assert.ok(expHtml.includes("bento-sparkline-svg") && expHtml.includes("bento-sparkline-axis"), "Unpinned Explore Energy 2x2 must display sparkline with min/max axis");
  assert.ok(expHtml.includes("Starlight") && expHtml.includes('data-bento-action="media_play_pause"'), "Unpinned Explore Media must show playing track with inline play/pause button");
  exploreCard.disconnectedCallback();
});

test("Bento 2.1 polish: interactive todo check-off, offline camera status, weather 4h strip, rain_now tile, system deduplication, and nav chevrons", async () => {
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const accent = { iconBg: "rgba(3, 169, 244, 0.16)", fg: "#03a9f4" };

  // 1. System 2x2 with chips omits duplicate header subtitle text.
  const sysHtml = renderBentoTileInnerHtml({
    item: {
      name: "System",
      subtitle: "1 low battery · 28 offline",
      icon: "mdi:alert-circle-outline",
      bentoSize: "2x2",
      bentoWidget: {
        type: "system_attention",
        badgeText: "29",
        badgeTone: "red",
        chips: [
          { icon: "mdi:battery-alert", label: "1 low battery", tone: "red" },
          { icon: "mdi:cloud-off-outline", label: "28 offline", tone: "orange" },
        ],
      },
    },
    accent,
    showChevron: true,
  });
  assert.equal(sysHtml.includes("1 low battery · 28 offline"), false, "System 2x2 must not repeat chip text in header subtitle");
  assert.ok(sysHtml.includes("1 low battery") && sysHtml.includes("28 offline") && sysHtml.includes('class="chevron"'));

  // 2. Weather 2x2 renders 4-hour mini-forecast strip and High/Low pill.
  const weatherHtml = renderBentoTileInnerHtml({
    item: {
      name: "Weather",
      subtitle: "Cloudy · 8.2 °C",
      icon: "mdi:weather-cloudy",
      bentoSize: "2x2",
      bentoWidget: {
        type: "weather_now",
        tempText: "8.2 °C",
        conditionLabel: "Cloudy",
        rangeText: "H: 10° · L: 5°",
        metaText: "Feels like 6° · 13 km/h",
        hourlySlots: [
          { timeLabel: "19:00", icon: "mdi:weather-cloudy", tempText: "8°", precipText: "", isWet: false },
          { timeLabel: "20:00", icon: "mdi:weather-rainy", tempText: "7°", precipText: "0.8 mm", isWet: true },
        ],
      },
    },
    accent,
  });
  assert.ok(weatherHtml.includes("bento-weather-hourly") && weatherHtml.includes("H: 10° · L: 5°") && weatherHtml.includes("0.8 mm"));

  // 3. Cameras 2x2 distinguishes offline camera with mdi:cctv-off and muted non-pulsing dot.
  const camHtml = renderBentoTileInnerHtml({
    item: {
      name: "Cameras",
      subtitle: "1/2 live",
      icon: "mdi:cctv",
      bentoSize: "2x2",
      bentoWidget: {
        type: "cameras",
        hasActivity: false,
        cameras: [
          { entityId: "camera.back", name: "Back yard", pictureUrl: "/back.jpg", isOnline: true, hasActivity: false },
          { entityId: "camera.driveway", name: "Driveway", pictureUrl: "", isOnline: false, hasActivity: false },
        ],
      },
    },
    accent,
  });
  assert.ok(camHtml.includes("mdi:cctv-off") && camHtml.includes("bento-live-dot is-muted"));

  // 4. Right now launcher: interactive todo_complete, dynamic rain_now, offline camera ratio, and nav chevron only on view-navigating tiles.
  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  const launcher = new LauncherCard();
  const itemsSlot = new HTMLElement();
  launcher.shadowRoot.querySelector = (selector) => (selector === "[data-launcher-items]" ? itemsSlot : null);
  const serviceCalls = [];
  launcher.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    item_order: ["rain_now", "indoor_climate", "cameras", "todo_list"],
    tile_sizes: { cameras: "2x2", todo_list: "2x2" },
    items: [
      { kind: "rain_now", weather_entity: "weather.home", navigation_path: "#weather" },
      { kind: "indoor_climate", temperature_entities: ["sensor.temp"], navigation_path: "climate" },
      { kind: "cameras", entities: ["camera.back", "camera.driveway"], navigation_path: "#cameras" },
      { kind: "todo_list", entities: ["todo.backlog"], navigation_path: "#todo" },
    ],
  });
  launcher.hass = {
    language: "en",
    config: { unit_system: { temperature: "°C" } },
    areas: {},
    entities: {},
    devices: {},
    states: {
      "weather.home": { state: "rainy", attributes: { temperature: 8.1, precipitation: 1.4, precipitation_unit: "mm" } },
      "sensor.temp": { state: "21.4", attributes: { device_class: "temperature" } },
      "camera.back": { state: "idle", attributes: { friendly_name: "Back yard", entity_picture: "/back.jpg" } },
      "camera.driveway": { state: "unavailable", attributes: { friendly_name: "Driveway" } },
      "todo.backlog": { state: "1", attributes: { friendly_name: "Backlog" } },
    },
    callService(domain, service, data) {
      serviceCalls.push({ domain, service, data });
    },
  };
  launcher.connectedCallback();
  const html = itemsSlot.innerHTML;
  assert.ok(html.includes("Rain now") && html.includes("1.4 mm"), "rain_now tile must appear when raining");
  assert.ok(html.includes("1/2 live"), "Cameras tile must count only online cameras");
  assert.ok(html.includes('class="chevron"'), "Indoor climate navigating to 'climate' must display navigation chevron");

  // Verify todo_complete inline action dispatches todo.update_item(status: 'completed').
  const resolved = launcher._resolveItems();
  launcher._handleBentoInlineAction("todo_complete", "todo.backlog||uid_42", null, resolved);
  assert.ok(
    serviceCalls.some(
      (c) => c.domain === "todo" && c.service === "update_item" && c.data.entity_id === "todo.backlog" && c.data.item === "uid_42" && c.data.status === "completed"
    ),
    "Clicking a to-do check button must complete the item via todo.update_item"
  );
  launcher.disconnectedCallback();
});

test("Bento 2.2 visual polish: Weather top-hero hierarchy, System stacked rows, centered inline pills, Lights +N overflow chip, and Customize Navigation visual parity", async () => {
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { getBentoWidgetsCss } = await import("../src/cards/shared/bento_widgets.js");
  const customizerSource = fs.readFileSync(
    path.join(CARDS_DIR, "shared", "right_now_customizer.js"),
    "utf8"
  );
  const accent = { iconBg: "rgba(3, 169, 244, 0.16)", fg: "#03a9f4" };

  // 1. Inline pill buttons center vertically on single-row and tall tiles.
  const widgetsCss = getBentoWidgetsCss();
  assert.ok(
    widgetsCss.includes(".bento-inline-action.variant-pill") &&
      widgetsCss.includes("align-self: center;"),
    "Inline pill actions (Stop, All off, etc.) must align-self: center"
  );

  // 2. Weather 2x2 places hero temperature at top above the 4-hour strip.
  const weatherHtml = renderBentoTileInnerHtml({
    item: {
      name: "Weather",
      subtitle: "Cloudy · 8.7 °C",
      icon: "mdi:weather-cloudy",
      bentoSize: "2x2",
      bentoWidget: {
        type: "weather_now",
        tempText: "8.7 °C",
        conditionLabel: "Cloudy",
        rangeText: "H: 9° · L: 5°",
        metaText: "Feels like 6° · 14.4 km/h",
        hourlySlots: [
          { timeLabel: "19:00", icon: "mdi:weather-cloudy", tempText: "9°", precipText: "", isWet: false },
          { timeLabel: "20:00", icon: "mdi:weather-cloudy", tempText: "9°", precipText: "", isWet: false },
        ],
      },
    },
    accent,
  });
  assert.ok(
    weatherHtml.indexOf("8.7 °C") < weatherHtml.indexOf("bento-weather-hourly"),
    "Weather 2x2 must place current hero temperature above the 4-hour forecast strip"
  );

  // 3. System 1x2 / 2x2 renders stacked status rows without dead space or duplicate badge.
  const systemHtml = renderBentoTileInnerHtml({
    item: {
      name: "System",
      subtitle: "1 low battery · 28 offline",
      icon: "mdi:alert-circle-outline",
      bentoSize: "1x2",
      bentoWidget: {
        type: "system_attention",
        badgeText: "29",
        badgeTone: "red",
        issueRows: [
          { icon: "mdi:battery-alert", label: "Low battery", count: "1", tone: "red" },
          { icon: "mdi:cloud-off-outline", label: "Unavailable", count: "28", tone: "orange" },
        ],
      },
    },
    accent,
    showChevron: true,
  });
  assert.ok(
    systemHtml.includes("bento-status-rows") &&
      systemHtml.includes("Low battery") &&
      systemHtml.includes("Unavailable") &&
      !systemHtml.includes(">29<"),
    "System 1x2/2x2 must render clean stacked status rows without redundant total badge"
  );

  // 4. Lights 2x2 with 5 active rooms renders 3 room chips plus '+2' overflow chip.
  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  const launcher = new LauncherCard();
  const itemsSlot = new HTMLElement();
  launcher.shadowRoot.querySelector = (selector) => (selector === "[data-launcher-items]" ? itemsSlot : null);
  launcher.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    tile_sizes: { active_lights: "2x2" },
    items: [
      {
        kind: "active_lights",
        entities: ["light.a", "light.b", "light.c", "light.d", "light.e"],
      },
    ],
  });
  launcher.hass = {
    language: "en",
    areas: {
      a: { area_id: "a", name: "Kitchen" },
      b: { area_id: "b", name: "Living room" },
      c: { area_id: "c", name: "Entrance" },
      d: { area_id: "d", name: "Bathroom" },
      e: { area_id: "e", name: "Bedroom" },
    },
    entities: {
      "light.a": { entity_id: "light.a", area_id: "a" },
      "light.b": { entity_id: "light.b", area_id: "b" },
      "light.c": { entity_id: "light.c", area_id: "c" },
      "light.d": { entity_id: "light.d", area_id: "d" },
      "light.e": { entity_id: "light.e", area_id: "e" },
    },
    devices: {},
    states: {
      "light.a": { state: "on", attributes: { brightness: 255 } },
      "light.b": { state: "on", attributes: { brightness: 255 } },
      "light.c": { state: "on", attributes: { brightness: 255 } },
      "light.d": { state: "on", attributes: { brightness: 255 } },
      "light.e": { state: "on", attributes: { brightness: 255 } },
    },
  };
  launcher.connectedCallback();
  assert.ok(
    itemsSlot.innerHTML.includes("+2") && itemsSlot.innerHTML.includes("is-overflow"),
    "Lights 2x2 with 5 active rooms must render a visible +2 overflow chip"
  );
  launcher.disconnectedCallback();

  // 5. Add-items sheet matches Customize Navigation's 54px card rows, 36px colored badges, and semantic colors.
  assert.ok(
    customizerSource.includes("min-height: 54px;") &&
      customizerSource.includes("border-radius: 14px;") &&
      customizerSource.includes("width: 36px;") &&
      customizerSource.includes("getCustomizerBadgeStyle("),
    "Add-items sheet must match Customize Navigation row/badge dimensions and semantic colors"
  );

  // 6. Quick launcher frameless wrapper has zero vertical padding and locks Bento heights to HA --row-height / --row-gap tokens.
  const launcherSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-quick-launcher-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "quick_launcher_styles.js"), "utf8");
  assert.ok(
    launcherSource.includes(".frameless-wrapper {\n          padding: 0;") &&
      launcherSource.includes("min-height: var(--row-height, 56px);") &&
      launcherSource.includes("calc(var(--row-height, 56px) * 2 + var(--row-gap, 8px))"),
    "Frameless quick launcher must have zero top padding and match HA Sections row height/gap tokens"
  );

  // 7. Climate & Indoor climate tall tiles do not duplicate humidity between top-right pill and bottom subtitle.
  const indoorHtml = renderBentoTileInnerHtml({
    item: {
      name: "Indoor climate",
      subtitle: "21.3 °C · 52%",
      icon: "mdi:home-thermometer-outline",
      bentoSize: "1x2",
      bentoWidget: {
        type: "indoor_climate",
        tempText: "21.3 °C",
        humidityText: "52%",
        heatingLabel: "",
        isHeating: false,
      },
    },
    accent,
    showChevron: true,
  });
  assert.equal(
    (indoorHtml.match(/52%/g) || []).length,
    1,
    "Indoor climate 1x2 must display humidity once (in the top-right pill) without duplicating it in the subtitle"
  );

  // 8. Bento 2.3 alignment audit: 24px optically-centered pills, Lights bottom stack, centered Weather hour cells, and Climate/Sensors 2x2 titles.
  assert.ok(
    widgetsCss.includes("height: 24px;") &&
      widgetsCss.includes("padding: 0 9px 0 7px;") &&
      widgetsCss.includes(".bento-bottom-stack") &&
      widgetsCss.includes(".bento-title-with-bars"),
    "Bento widgets CSS must use 24px optically padded pills, bottom-stack grouping, and media title bar class"
  );
  const lights1x2Html = renderBentoTileInnerHtml({
    item: {
      name: "Lights",
      subtitle: "5 on",
      icon: "mdi:lightbulb-group-outline",
      bentoSize: "1x2",
      bentoWidget: {
        type: "active_lights",
        kpiText: "5 on",
        avgBrightnessPercent: 80,
        roomsPreview: "Kitchen",
        canTurnOff: true,
      },
    },
    accent,
  });
  assert.ok(
    lights1x2Html.includes("bento-bottom-stack"),
    "Lights 1x2 must group KPI and brightness bar inside bento-bottom-stack to align with adjacent 1x2 tiles"
  );
  const sensors2x2Html = renderBentoTileInnerHtml({
    item: {
      name: "Sensors",
      subtitle: "21.4 °C · 52%",
      icon: "mdi:chart-box-outline",
      bentoSize: "2x2",
      bentoWidget: {
        type: "explore_sensors",
        kpiText: "21.4 °C · 52%",
        rangeText: "19.8–22.4 °C",
        countBadge: "120 sensors",
      },
    },
    accent,
    showChevron: true,
  });
  assert.ok(
    sensors2x2Html.includes('<span class="bento-label">Sensors</span>') &&
      sensors2x2Html.includes('<span class="bento-pill-tag"><span>120 sensors</span></span>'),
    "Sensors 2x2 must display top-left title label and wrap pill text in span for optical centering"
  );
});

test("v1.7.0-beta10: Explore Lights chevron, configurable mj-home-badges-card, and MJ Area card Native Plus motion", async () => {
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { writeBentoPrefs, resetBentoPrefs } = await import(
    "../src/cards/shared/right_now_customizer.js"
  );

  // 1. Explore Lights 1x2 renders BOTH inline All off pill AND navigation chevron.
  const exploreLightsHtml = renderBentoTileInnerHtml({
    item: {
      name: "Lights",
      subtitle: "2 on",
      icon: "mdi:lightbulb-group-outline",
      bentoSize: "1x2",
      bentoWidget: {
        type: "active_lights",
        kpiText: "2 on",
        avgBrightnessPercent: 75,
        roomsPreview: "Kitchen",
        canTurnOff: true,
      },
    },
    accent: { iconBg: "rgba(255, 193, 7, 0.2)", fg: "#ffc107" },
    showChevron: true,
    lightsOffActionName: "explore_lights_off",
    lightsOffTarget: "0",
  });
  assert.ok(
    exploreLightsHtml.includes('data-bento-action="explore_lights_off"') &&
      exploreLightsHtml.includes('class="chevron"'),
    "Explore Lights 1x2 must display navigation chevron alongside All off button"
  );

  // 2. mj-home-badges-card must never hide before hass arrives, renders immediately on set hass (before connectedCallback),
  // dispatches badge-visibility-changed when hiding/showing all chips, and reacts to device prefs.
  resetBentoPrefs();
  const HomeBadgesCard = registeredElements.get("mj-home-badges-card");
  assert.ok(HomeBadgesCard, "mj-home-badges-card must be registered");
  const badgesCard = new HomeBadgesCard();
  const visibilityEvents = [];
  badgesCard.dispatchEvent = (ev) => {
    if (ev?.type === "badge-visibility-changed") {
      visibilityEvents.push(ev.detail?.value);
    }
    return true;
  };
  badgesCard.setConfig({
    use_device_prefs: true,
    yaml_badges: {
      show_persons: true,
      show_weather: true,
      show_alarm: true,
      show_energy_price: false,
      show_indoor_climate: false,
      show_sun: false,
    },
    badge_entries: [
      { id: "persons", entities: ["person.alex"] },
      { id: "weather", entity: "weather.home" },
      { id: "alarm", entity: "alarm_control_panel.home" },
      { id: "energy_price", entity: "sensor.spot_price" },
      { id: "indoor_climate", temperature_entities: ["sensor.indoor_t"], humidity_entities: ["sensor.indoor_h"] },
      { id: "sun", entity: "sun.sun" },
    ],
  });
  assert.equal(
    Boolean(badgesCard.hidden),
    false,
    "mj-home-badges-card must stay visible (hidden=false) after setConfig before hass arrives so hui-badge never permanently hides it"
  );
  badgesCard.hass = {
    language: "en",
    config: { unit_system: { temperature: "°C" } },
    entities: {
      "person.alex": { entity_id: "person.alex", icon: "mdi:face-man-outline" },
    },
    states: {
      "person.alex": { state: "home", attributes: { friendly_name: "Alex" } },
      "weather.home": { state: "cloudy", attributes: { temperature: 8.5, temperature_unit: "°C" } },
      "alarm_control_panel.home": { state: "disarmed", attributes: {} },
      "sensor.spot_price": { state: "1.95", attributes: { unit_of_measurement: "kr/kWh" } },
      "sensor.indoor_t": { state: "21.4", attributes: { device_class: "temperature" } },
      "sensor.indoor_h": { state: "49", attributes: { device_class: "humidity" } },
      "sun.sun": { state: "above_horizon", attributes: { next_setting: "2026-12-25T15:45:00Z" } },
    },
  };
  assert.equal(badgesCard.hidden, false, "mj-home-badges-card must render visible immediately on first set hass");
  assert.ok(badgesCard.shadowRoot.innerHTML.includes("Alex"), "mj-home-badges-card must populate chips before connectedCallback");
  assert.ok(
    badgesCard.shadowRoot.innerHTML.includes('icon="mdi:face-man-outline"'),
    "Person header chips must honor custom entity/registry icons"
  );
  badgesCard.connectedCallback();
  const defaultHtml = badgesCard.shadowRoot.innerHTML;
  assert.ok(defaultHtml.includes("Alex") && defaultHtml.includes("Cloudy · 8.5 °C") && defaultHtml.includes("Disarmed"));
  assert.equal(defaultHtml.includes("1.95 kr/kWh"), false, "Opt-in energy_price chip must stay hidden by default");
  assert.equal(defaultHtml.includes("21.4 °C"), false, "Opt-in indoor_climate chip must stay hidden by default");

  // Hiding every chip notifies HA's hui-badge wrapper via badge-visibility-changed, and re-enabling restores visibility.
  writeBentoPrefs({ home_badges_hidden: ["persons", "weather", "alarm", "energy_price", "indoor_climate", "sun"] });
  badgesCard._render(true);
  assert.equal(badgesCard.hidden, true, "Hiding all chips must hide mj-home-badges-card");
  assert.equal(visibilityEvents.at(-1), false, "Hiding all chips must emit badge-visibility-changed { value: false }");

  // Enable opt-in chips via device preferences -> restores visibility and renders immediately.
  writeBentoPrefs({ home_badges_hidden: ["alarm"], home_badges_order: ["energy_price", "indoor_climate", "sun"] });
  badgesCard._render(true);
  assert.equal(badgesCard.hidden, false, "Re-enabling chips must unhide mj-home-badges-card");
  assert.equal(visibilityEvents.at(-1), true, "Re-enabling chips must emit badge-visibility-changed { value: true }");
  const customHtml = badgesCard.shadowRoot.innerHTML;
  assert.ok(customHtml.includes("1.95 kr/kWh") && customHtml.includes("21.4 °C · 49%"));
  assert.equal(customHtml.includes("Disarmed"), false, "Hidden alarm chip must be omitted");
  resetBentoPrefs();
  badgesCard.disconnectedCallback();

  // Room top context pills match Home header chip geometry & optical alignment.
  const roomContextSource = fs.readFileSync(path.join(CARDS_DIR, "mj-room-context-card.js"), "utf8");
  assert.ok(
    roomContextSource.includes("padding: 0 13px 0 10px;") &&
      roomContextSource.includes("font-size: 12.5px;") &&
      roomContextSource.includes("--mdc-icon-size: 18px;"),
    "Room top context pills must match Home header chip padding, typography, and icon sizing"
  );

  // 3. MJ Area card renders Native Plus micro-animations (fan spin, flame breath, 3-bar music indicator, static motion) and isolated light button ripple.
  const AreaCard = registeredElements.get("mj-area-card");
  const areaCard = new AreaCard();
  areaCard.isConnected = true;
  areaCard.setConfig({ area_id: "living_room" });
  areaCard._hass = {
    language: "en",
    locale: { language: "en" },
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: {},
    entities: {
      "light.living": { entity_id: "light.living", area_id: "living_room" },
      "fan.purifier": { entity_id: "fan.purifier", area_id: "living_room" },
      "climate.living": { entity_id: "climate.living", area_id: "living_room" },
      "media_player.sonos": { entity_id: "media_player.sonos", area_id: "living_room" },
      "binary_sensor.motion": { entity_id: "binary_sensor.motion", area_id: "living_room" },
    },
    states: {
      "light.living": { state: "on", attributes: { brightness: 200, supported_color_modes: ["brightness"] } },
      "fan.purifier": { state: "on", attributes: {} },
      "climate.living": { state: "heat", attributes: { hvac_action: "heating", current_temperature: 21.0 } },
      "media_player.sonos": { state: "playing", attributes: { media_title: "Song" } },
      "binary_sensor.motion": { state: "on", attributes: { device_class: "motion" } },
    },
  };
  areaCard._evaluateAndRender(true);
  const areaHtml = areaCard.shadowRoot.innerHTML;
  assert.ok(areaHtml.includes("status-dot tone-teal  is-fan") || areaHtml.includes("is-fan"), "Active fan dot must have spinning is-fan class");
  assert.ok(areaHtml.includes("is-heating"), "Active heating dot must have breathing is-heating class");
  assert.ok(areaHtml.includes("is-music") && areaHtml.includes("mj-sound-bars"), "Playing music dot must render live 3-bar sound indicator");
  assert.ok(areaHtml.includes("action-ripple-layer") && areaHtml.includes("ha-card:has(.action-circle:hover) > ha-ripple"), "Area light toggle must isolate ripple from parent card");
  assert.ok(areaHtml.includes("mjSpin") && areaHtml.includes("prefers-reduced-motion: reduce"), "Area micro-animations must respect prefers-reduced-motion");
});

test("v1.7.0-beta13: expanded 19-chip Home header catalog renders overview + contextual chips cleanly and hides quiet activity chips", async () => {
  const { resetBentoPrefs } = await import("../src/cards/shared/right_now_customizer.js");
  resetBentoPrefs();
  const HomeBadgesCard = registeredElements.get("mj-home-badges-card");
  assert.ok(HomeBadgesCard, "mj-home-badges-card must be registered");

  const card = new HomeBadgesCard();
  card.setConfig({
    use_device_prefs: false,
    yaml_badges: {
      show_persons: true,
      show_weather: true,
      show_rain: true,
      show_lights: true,
      show_security: true,
      show_media: true,
      show_calendar: true,
      show_todo: true,
      show_heating: true,
      show_covers: true,
      show_cameras: true,
      show_appliances: true,
      show_vehicles: true,
      show_system: true,
    },
    badge_entries: [
      { id: "rain", entity: "weather.home" },
      { id: "lights", entities: ["light.kitchen", "light.living"] },
      { id: "security", locks: ["lock.front"], doors_windows: ["binary_sensor.front_door"], alerts: [] },
      { id: "media", entities: ["media_player.sonos"] },
      { id: "calendar", entities: ["calendar.family"] },
      { id: "todo", entities: ["todo.tasks"] },
      { id: "heating", entities: ["climate.living"] },
      { id: "covers", entities: ["cover.living_blind"] },
      { id: "cameras", entities: ["camera.driveway"], detection_entities: ["binary_sensor.driveway_motion"] },
      { id: "appliances", entities: ["fan.bedroom_purifier"] },
      {
        id: "vehicles",
        vehicles: [
          {
            name: "EV",
            slug: "ev",
            battery: "sensor.ev_battery",
            charging: "sensor.ev_charging",
            plug: "binary_sensor.ev_plug",
          },
        ],
      },
      { id: "system", low_battery_threshold: 20, unavailable_min_minutes: 0 },
    ],
  });

  // 1. Active state: contextual chips (rain, media, heating, appliances, system) and overview chips all render.
  card.hass = {
    language: "en",
    config: { unit_system: { temperature: "°C" } },
    entities: {},
    devices: {},
    states: {
      "weather.home": { state: "rainy", attributes: { temperature: 7.2, temperature_unit: "°C" } },
      "light.kitchen": { state: "on", attributes: {} },
      "light.living": { state: "off", attributes: {} },
      "lock.front": { state: "locked", attributes: {} },
      "binary_sensor.front_door": { state: "on", attributes: { device_class: "door" } },
      "media_player.sonos": { state: "playing", attributes: { media_title: "Midnight City" } },
      "calendar.family": { state: "off", attributes: {} },
      "todo.tasks": { state: "4", attributes: { friendly_name: "Tasks" } },
      "climate.living": { state: "heat", attributes: { hvac_action: "heating" } },
      "cover.living_blind": { state: "open", attributes: {} },
      "camera.driveway": { state: "idle", attributes: {} },
      "binary_sensor.driveway_motion": { state: "off", attributes: {} },
      "fan.bedroom_purifier": { state: "on", attributes: { friendly_name: "Air purifier" } },
      "sensor.ev_battery": { state: "78", attributes: { unit_of_measurement: "%" } },
      "sensor.ev_charging": { state: "charging", attributes: {} },
      "binary_sensor.ev_plug": { state: "on", attributes: {} },
      "update.core": { state: "on", attributes: {} },
    },
  };
  const activeHtml = card.shadowRoot.innerHTML;
  assert.ok(activeHtml.includes("Rain now"), "Active rain chip must render");
  assert.ok(activeHtml.includes("1 on"), "Lights chip must render active count");
  assert.ok(activeHtml.includes("1 open"), "Security/Blinds open chips must render");
  assert.ok(activeHtml.includes("Midnight City") && activeHtml.includes("mj-sound-bars"), "Active media chip must render title and sound bars");
  assert.ok(activeHtml.includes("4 tasks"), "To-do chip must render active task count");
  assert.ok(activeHtml.includes("1 heating"), "Active heating chip must render");
  assert.ok(activeHtml.includes("1/1 live"), "Cameras chip must render live count");
  assert.ok(activeHtml.includes("Air purifier") && activeHtml.includes("is-spinning"), "Running fan appliance chip must render with spin animation");
  assert.ok(activeHtml.includes("78% · Charging"), "Charging vehicle chip must render battery and charging state");
  assert.ok(activeHtml.includes("1 updates"), "Contextual system chip must render when updates exist");

  // 2. Quiet state: contextual chips (rain, media, heating, appliances, system) hide cleanly while overview chips remain.
  card.hass = {
    language: "en",
    config: { unit_system: { temperature: "°C" } },
    entities: {},
    devices: {},
    states: {
      "weather.home": { state: "cloudy", attributes: { temperature: 8.0, temperature_unit: "°C" } },
      "light.kitchen": { state: "off", attributes: {} },
      "light.living": { state: "off", attributes: {} },
      "lock.front": { state: "locked", attributes: {} },
      "binary_sensor.front_door": { state: "off", attributes: { device_class: "door" } },
      "media_player.sonos": { state: "idle", attributes: {} },
      "calendar.family": { state: "off", attributes: {} },
      "todo.tasks": { state: "0", attributes: { friendly_name: "Tasks" } },
      "climate.living": { state: "heat", attributes: { hvac_action: "idle" } },
      "cover.living_blind": { state: "closed", attributes: {} },
      "camera.driveway": { state: "idle", attributes: {} },
      "binary_sensor.driveway_motion": { state: "off", attributes: {} },
      "fan.bedroom_purifier": { state: "off", attributes: { friendly_name: "Air purifier" } },
      "sensor.ev_battery": { state: "78", attributes: { unit_of_measurement: "%" } },
      "sensor.ev_charging": { state: "stopped", attributes: {} },
      "binary_sensor.ev_plug": { state: "off", attributes: {} },
      "update.core": { state: "off", attributes: {} },
    },
  };
  card._render(true);
  const quietHtml = card.shadowRoot.innerHTML;
  assert.equal(quietHtml.includes("Rain now"), false, "Dry weather must hide contextual rain chip");
  assert.equal(quietHtml.includes("Midnight City"), false, "Idle media must hide contextual media chip");
  assert.equal(quietHtml.includes('class="mj-sound-bars"'), false, "Idle media must not render sound indicator bars");
  assert.equal(quietHtml.includes("heating"), false, "Idle climate must hide contextual heating chip");
  assert.equal(quietHtml.includes("Air purifier"), false, "Idle appliances must hide contextual appliances chip");
  assert.equal(quietHtml.includes("updates"), false, "Healthy system must hide contextual system chip");
  assert.equal(quietHtml.includes("All off"), false, "All-off lights must auto-hide lights chip");
  assert.equal(quietHtml.includes("All closed"), false, "All-closed covers must auto-hide covers chip");
  assert.equal(quietHtml.includes("Calendar"), false, "Empty calendar must auto-hide calendar chip");
  assert.equal(quietHtml.includes("All clear"), false, "Empty todo list must auto-hide todo chip");
  assert.ok(quietHtml.includes("All secure") && quietHtml.includes("78%"));

  // Single-player 2x2 Media hero renders rich 2-zone top identity/status pill + bottom volume & transport/power dock.
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const tvHeroHtml = renderBentoTileInnerHtml({
    item: {
      name: "TV",
      subtitle: "Paused · Netflix",
      icon: "mdi:television",
      bentoSize: "2x2",
      bentoWidget: {
        type: "active_media",
        entityId: "media_player.living_tv",
        playerName: "TV",
        mediaTitle: "Netflix",
        mediaArtist: "",
        pictureUrl: "/local/netflix.png",
        isPlaying: false,
        isPaused: true,
        isTv: true,
        canTurnOff: true,
        volumeEntityId: "media_player.living_beam",
        volumeTargetLabel: "Sonos Beam",
        volumePercent: 24,
        isMuted: false,
        canVolumeSet: true,
        canVolume: true,
        canMute: true,
        statusLabel: "Paused",
        players: [{ entityId: "media_player.living_tv" }],
      },
    },
    accent: { iconBg: "rgba(76, 175, 80, 0.16)", fg: "#4caf50" },
  });
  assert.ok(
    tvHeroHtml.includes("bento-media-hero-top") &&
      tvHeroHtml.includes("bento-media-volume-row") &&
      tvHeroHtml.includes("Paused") &&
      tvHeroHtml.includes("Sonos Beam") &&
      tvHeroHtml.includes("24%") &&
      tvHeroHtml.includes('data-bento-vol-slider="media_player.living_beam"') &&
      tvHeroHtml.includes('data-bento-action="media_mute"') &&
      tvHeroHtml.includes('data-bento-action="media_power_off"') &&
      tvHeroHtml.includes('data-bento-action="media_play_pause"'),
    "Single-player 2x2 TV media tile must render native interactive volume slider, soundbar label, mute, power off, and play/pause controls"
  );

  // 2x2 Weather tile renders subtle 4-cell skeleton placeholder instead of an empty bottom gap while hourly forecast loads.
  const weatherLoadingHtml = renderBentoTileInnerHtml({
    item: {
      name: "Weather",
      subtitle: "Cloudy",
      icon: "mdi:weather-cloudy",
      bentoSize: "2x2",
      bentoWidget: {
        type: "weather_now",
        tempText: "9.5 °C",
        conditionLabel: "Cloudy",
        metaText: "Feels like 7° · 13.3 km/h · 98%",
        hourlySlots: [],
      },
    },
    accent: { iconBg: "rgba(3, 169, 244, 0.16)", fg: "#03a9f4" },
  });
  assert.ok(
    weatherLoadingHtml.includes("bento-weather-hour is-skeleton"),
    "2x2 Weather tile must display 4 skeleton hour cells instead of an empty gap while forecasts load"
  );

  // Customize dialogs use a clear text Done button, and System health preserves #system-attention history on drill-down.
  const customizerSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "right_now_customizer.js"), "utf8");
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_styles.js"), "utf8");
  const healthSource = fs.readFileSync(path.join(CARDS_DIR, "mj-system-health-card.js"), "utf8");
  assert.ok(
    customizerSource.includes('class="header-text-btn"') &&
      customizerSource.includes("padding-right: 12px;") &&
      navbarSource.includes('doneBtn.className = "header-text-btn"') &&
      navbarSource.includes("padding-right: 12px;"),
    "Customize dialogs must use the compact text Done pill button with 12px right header margin matching other popups"
  );
  assert.ok(
    healthSource.includes('window.location?.hash === "#system-attention"') &&
      healthSource.includes("{ replace: false }"),
    "System health card must preserve #system-attention in history so Back returns directly to the open popup"
  );
});

test("on-page Edit Mode: Right now, Top chips, and Explore render floating dock toolbars, standby previews, and edit overlays cleanly", async () => {
  const {
    setEditModeScope,
    getActiveEditScope,
    setShowStandbyPreviews,
    getFloatingEditDockHtml,
    teardownFloatingEditDock,
  } = await import("../src/cards/shared/bento_editor.js");
  const { resetBentoPrefs, writeBentoPrefs } = await import("../src/cards/shared/right_now_customizer.js");

  teardownFloatingEditDock();
  resetBentoPrefs("all");
  setShowStandbyPreviews(true);
  setEditModeScope("home_right_now");
  assert.equal(getActiveEditScope(), "home_right_now");

  // 1. Right now card mounts the shared floating bottom dock toolbar, edit overlays, and standby previews for idle contextual tiles.
  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  const launcher = new LauncherCard();
  const itemsSlot = new HTMLElement();
  launcher.shadowRoot.querySelector = (selector) => {
    if (selector === "[data-launcher-items]") return itemsSlot;
    return null;
  };
  launcher.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    use_device_prefs: true,
    items: [
      { kind: "active_lights", always_show: true, entities: ["light.living"] },
      { kind: "active_media", entities: ["media_player.living"] },
      { kind: "heating", entities: ["climate.living"] },
    ],
  });
  launcher.hass = {
    language: "da",
    entities: {},
    devices: {},
    areas: {},
    states: {
      "light.living": { state: "off", attributes: {} },
      "media_player.living": { state: "idle", attributes: {} },
      "climate.living": { state: "heat", attributes: { hvac_action: "idle" } },
    },
  };
  launcher.connectedCallback();
  const rightNowDockHtml = getFloatingEditDockHtml();
  assert.ok(
    rightNowDockHtml.includes("mj-edit-toolbar") &&
      rightNowDockHtml.includes("is-view-row") &&
      rightNowDockHtml.includes("is-actions-row") &&
      rightNowDockHtml.includes("mj-edit-style-track") &&
      rightNowDockHtml.includes("mj-tab-indicator") &&
      rightNowDockHtml.includes("data-edit-undo") &&
      rightNowDockHtml.includes("filter-chip mj-edit-pill") &&
      rightNowDockHtml.includes("Inaktive") &&
      rightNowDockHtml.includes("Gem") &&
      rightNowDockHtml.includes("Tilføj"),
    "Right now Edit Mode must mount the structured 2-row toolbar in the floating bottom dock with sliding Bento/Compact tabs, Inactive toggle, Undo, Add, and Save"
  );
  assert.ok(
    itemsSlot.innerHTML.includes("is-standby-preview") &&
      itemsSlot.innerHTML.includes("Demo · Når aktiv") &&
      itemsSlot.innerHTML.includes("Morgenakustik") &&
      itemsSlot.innerHTML.includes('data-edit-key="active_media"') &&
      itemsSlot.innerHTML.includes("mj-edit-resize-handle") &&
      itemsSlot.innerHTML.includes("mj-edit-size-pill") &&
      itemsSlot.innerHTML.includes("mj-edit-hide-btn"),
    "Right now Edit Mode must render realistic demo Bento widgets for idle contextual tiles with drag, hide, size pill, and corner resize overlays"
  );

  // Toggling Inactive previews off shows only currently active live tiles while keeping the toggle chip visible.
  setShowStandbyPreviews(false);
  launcher._evaluateAndRender(true);
  assert.equal(
    itemsSlot.innerHTML.includes("is-standby-preview"),
    false,
    "Turning Inactive previews off must hide idle contextual demo tiles so users see their current live setup"
  );
  assert.ok(
    getFloatingEditDockHtml().includes("data-edit-toggle-standby") &&
      getFloatingEditDockHtml().includes("mdi:eye-off-outline"),
    "Inactive toggle must remain visible in the floating bottom dock with eye-off icon so users can turn previews back on"
  );
  setShowStandbyPreviews(true);
  launcher._evaluateAndRender(true);

  // Light-mode safety & zero dark-only #1c1c1c fallback in bento_editor.js.
  const editorSource =
    fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor_styles.js"), "utf8");
  assert.equal(
    editorSource.includes("#1c1c1c"),
    false,
    "bento_editor.js must never hardcode dark-only #1c1c1c fallbacks that break Light mode"
  );
  assert.equal(
    editorSource.includes("transform: none !important"),
    false,
    "bento_editor.js must never apply transform: none !important on .is-editing (breaks floating drag ghost and FLIP animations)"
  );
  assert.ok(
    editorSource.includes("grid-auto-flow: row !important;") &&
      editorSource.includes("isolation: isolate;"),
    "Edit Mode grid must use sequential row flow (preventing distant dense-grid teleports) and isolated stacking below HA sticky headers"
  );

  // Hiding all tiles keeps card visible in Edit Mode with empty recovery hint.
  writeBentoPrefs({ right_now_hidden: ["active_lights", "active_media", "heating"] });
  launcher._evaluateAndRender(true);
  assert.equal(launcher.style.display, "block", "Right now card must stay visible when all tiles are hidden during Edit Mode");
  assert.ok(itemsSlot.innerHTML.includes("mj-edit-empty-state"), "All-hidden state must render recovery prompt");
  launcher.disconnectedCallback();
  resetBentoPrefs("all");

  // 2. Top chips card stays calm under home_right_now (with subtle edit trigger), and enters Edit Mode independently under home_chips.
  const BadgesCard = registeredElements.get("mj-home-badges-card");
  const badgesCard = new BadgesCard();
  badgesCard.setConfig({
    use_device_prefs: true,
    badge_entries: [
      { id: "persons", icon: "mdi:account-group-outline", color: "green", entities: ["person.a", "person.b"] },
      { id: "rain", icon: "mdi:weather-rainy", color: "blue", entity: "weather.home" },
      { id: "lights", icon: "mdi:lightbulb-on-outline", color: "amber", entities: ["light.living"] },
    ],
  });
  badgesCard.hass = {
    language: "da",
    entities: {},
    devices: {},
    states: {
      "person.a": { state: "home", attributes: { friendly_name: "Alex" } },
      "person.b": { state: "not_home", attributes: { friendly_name: "Sam" } },
      "weather.home": { state: "sunny", attributes: { temperature: 20 } },
      "light.living": { state: "off", attributes: {} },
    },
  };
  badgesCard.connectedCallback();
  const calmBadgesHtml = badgesCard.shadowRoot.innerHTML;
  assert.equal(
    calmBadgesHtml.includes('class="home-badges-strip is-editing-strip"'),
    false,
    "Top chips must NOT enter Edit Mode when editing Right now (independent scopes)"
  );
  assert.ok(
    calmBadgesHtml.includes("mj-chip-edit-trigger") && calmBadgesHtml.includes("mdi:pencil-outline"),
    "Top chips must expose a subtle edit trigger button when not editing"
  );

  setEditModeScope("home_chips");
  badgesCard._render(true);
  const badgesHtml = badgesCard.shadowRoot.innerHTML;
  const badgesDockHtml = getFloatingEditDockHtml();
  assert.ok(
    badgesHtml.includes("is-editing-strip") &&
      badgesHtml.includes("mj-chip-edit-trigger is-active") &&
      badgesHtml.includes("Personer (2)") &&
      badgesHtml.includes('data-edit-key="persons"') &&
      badgesHtml.includes('data-edit-key="rain"') &&
      badgesHtml.includes("is-standby-preview") &&
      !badgesHtml.includes('<div class="mj-chip-edit-controls"') &&
      badgesDockHtml.includes("mj-chip-edit-controls") &&
      badgesDockHtml.includes("mj-edit-icon-btn") &&
      badgesDockHtml.includes("data-edit-toggle-sync-scope") &&
      badgesDockHtml.includes("Tilføj"),
    "Top chips Edit Mode must mount controls in the floating bottom dock without pushing chips down, keep active Edit toggle, and render wrapped/standby chips"
  );
  badgesCard.disconnectedCallback();

  // 2b. Live vs Edit Mode Bento size parity: Energy promoted to 2x2 live stays 2x2 in Edit Mode even with Inactive demos shown.
  setEditModeScope(null);
  resetBentoPrefs("all");
  const parityCard = new LauncherCard();
  const parityToolbar = new HTMLElement();
  const parityItems = new HTMLElement();
  parityCard.shadowRoot.querySelector = (selector) => {
    if (selector === "[data-edit-toolbar]") return parityToolbar;
    if (selector === "[data-launcher-items]") return parityItems;
    return null;
  };
  const nowDate = new Date();
  const slotIso = (hOffset) =>
    new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate(), nowDate.getHours() + hOffset, 0, 0).toISOString();
  parityCard.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    use_device_prefs: true,
    items: [
      { kind: "energy_price", entity: "sensor.spot_price" },
      { kind: "active_media", entities: ["media_player.living"] },
      { kind: "heating", entities: ["climate.living"] },
      { kind: "rain_now", weather_entity: "weather.home" },
    ],
  });
  parityCard.hass = {
    language: "en",
    entities: {},
    devices: {},
    areas: {},
    states: {
      "sensor.spot_price": {
        state: "0.66",
        attributes: {
          unit_of_measurement: "DKK/kWh",
          raw_today: [
            { start: slotIso(0), value: 0.66 },
            { start: slotIso(1), value: 0.85 },
            { start: slotIso(2), value: 1.2 },
            { start: slotIso(3), value: 0.95 },
            { start: slotIso(4), value: 0.72 },
          ],
        },
      },
      "media_player.living": { state: "idle", attributes: {} },
      "climate.living": { state: "heat", attributes: { hvac_action: "idle" } },
      "weather.home": { state: "sunny", attributes: { temperature: 15 } },
    },
  };
  parityCard.connectedCallback();
  const liveEnergyTile = parityCard._resolveItems().find((it) => it.kind === "energy_price");
  assert.equal(liveEnergyTile?.bentoSize, "2x2", "Unpaired energy_price must promote to 2x2 in live mode");
  setEditModeScope("home_right_now");
  setShowStandbyPreviews(true);
  const editEnergyTile = parityCard._resolveItems().find((it) => it.kind === "energy_price");
  assert.equal(
    editEnergyTile?.bentoSize,
    "2x2",
    "Live energy_price must keep its exact 2x2 size in Edit Mode even when inactive demo tiles are visible"
  );

  // Switching Bento <-> Compact must NOT wipe shadowRoot shellSignature so sliding tab indicator animates smoothly.
  const prevShellSig = parityCard._shellSignature;
  writeBentoPrefs({ right_now_style: "compact" });
  parityCard._evaluateAndRender(true);
  assert.equal(
    parityCard._shellSignature,
    prevShellSig,
    "Switching Bento <-> Compact on Right now must preserve card shell without wiping shadowRoot"
  );
  parityCard.disconnectedCallback();
  setEditModeScope(null);
  resetBentoPrefs("all");

  // 3. Explore card enters Edit Mode only under 'explore' scope with inline toolbar + overlays.
  setEditModeScope("explore");
  const NavTileCard = registeredElements.get("mj-nav-tile-card");
  const exploreCard = new NavTileCard();
  exploreCard.setConfig({
    mode: "hidden_nav_grid",
    use_device_prefs: true,
    explore_style: "bento",
    default_navbar_ids: [],
    routes_catalog: [
      { id: "lights", title: "Lys", icon: "mdi:lightbulb-group-outline", color: "amber", bento_size: "1x2", navigation_path: "lights" },
      { id: "sensors", title: "Sensorer", icon: "mdi:chart-box-outline", color: "teal", bento_size: "1x1", navigation_path: "sensors" },
    ],
  });
  exploreCard.hass = { language: "da", states: {}, entities: {}, devices: {}, areas: {} };
  exploreCard.connectedCallback();
  const exploreHtml = exploreCard.shadowRoot.innerHTML;
  const exploreDockHtml = getFloatingEditDockHtml();
  assert.ok(
    exploreDockHtml.includes("mj-edit-toolbar") &&
      !exploreHtml.includes('<div class="mj-edit-toolbar"') &&
      exploreHtml.includes("is-editing-grid") &&
      exploreHtml.includes('data-edit-key="lights"') &&
      exploreHtml.includes("mj-edit-resize-handle") &&
      exploreHtml.includes("mj-edit-hide-btn"),
    "Explore Edit Mode must mount toolbar in floating bottom dock with drag/size overlays and corner resize handles"
  );
  exploreCard.disconnectedCallback();
  setEditModeScope(null);
  teardownFloatingEditDock();
  resetBentoPrefs("all");

  // 4. Phase 2 polish: Cameras circular icon badge, Indoor climate teal + red heating pill,
  //    Rain 1x2 optical span + attention ring, micro-animations, and Customize navigation parity.
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { getBentoWidgetsCss } = await import("../src/cards/shared/bento_widgets.js");
  const camerasHtml = renderBentoTileInnerHtml({
    item: {
      name: "Cameras",
      subtitle: "2/2 live",
      icon: "mdi:cctv",
      bentoSize: "2x2",
      bentoWidget: {
        type: "cameras",
        hasActivity: false,
        cameras: [{ entityId: "camera.front", name: "Front", isOnline: true, pictureUrl: "", hasActivity: false }],
      },
    },
    accent: { iconBg: "rgba(63,81,181,0.16)", fg: "#3f51b5" },
  });
  assert.ok(
    camerasHtml.includes('class="tile-icon-badge"'),
    "Cameras 2x2 header must use the standard 36px circular tile-icon-badge"
  );

  const climateHtml = renderBentoTileInnerHtml({
    item: {
      name: "Indoor climate",
      subtitle: "21.3 °C · 52%",
      icon: "mdi:home-thermometer-outline",
      bentoSize: "1x2",
      bentoWidget: {
        type: "indoor_climate",
        tempText: "21.3 °C",
        humidityText: "52%",
        heatingLabel: "1 active",
        isHeating: true,
      },
    },
    accent: { iconBg: "rgba(38,166,154,0.18)", fg: "#26a69a" },
  });
  assert.ok(
    climateHtml.includes("bento-mini-chip tone-red"),
    "Indoor climate heating badge must use warm red (tone-red)"
  );

  const rainTallHtml = renderBentoTileInnerHtml({
    item: {
      name: "Rain now",
      subtitle: "Continuing · 1.4 mm/h",
      icon: "mdi:weather-rainy",
      bentoSize: "1x2",
      bentoWidget: {
        type: "rain_now",
        isRainingNow: true,
        isRainSoon: false,
        intensityBadge: "1.4 mm/h",
        hourlySlots: [],
      },
    },
    accent: { iconBg: "rgba(3,169,244,0.16)", fg: "#03a9f4" },
  });
  assert.ok(
    rainTallHtml.includes("bento-live-dot is-blue") &&
      rainTallHtml.includes("<span>1.4 mm/h</span>"),
    "Rain 1x2 must wrap intensity text in <span> and show a pulsing blue live dot when raining now"
  );

  const vacuumHtml = renderBentoTileInnerHtml({
    item: {
      name: "Robot vacuum",
      subtitle: "Cleaning",
      icon: "mdi:robot-vacuum",
      bentoSize: "1x1",
      bentoWidget: { type: "active_appliances", isFan: false },
    },
    accent: { iconBg: "rgba(76,175,80,0.16)", fg: "#4caf50" },
  });
  assert.ok(
    vacuumHtml.includes("bento-icon-glide"),
    "Running non-fan appliances (vacuums/mowers) must apply the subtle bento-icon-glide animation"
  );

  const widgetsCss = getBentoWidgetsCss();
  assert.ok(
    widgetsCss.includes("mjApplianceGlide") &&
      widgetsCss.includes("mjIconSoftPulse") &&
      widgetsCss.includes("mjBadgeSoftGlow") &&
      widgetsCss.includes(".bento-icon-glow::before"),
    "bento_widgets CSS must define GPU-composited micro-animations with reduced-motion suppression"
  );

  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8");
  const navSectionRule = navbarSource.match(/\.nav-cust-section-title\s*\{[\s\S]*?\}/)?.[0] || "";
  assert.equal(
    navSectionRule.includes("text-transform: uppercase"),
    false,
    "Customize navigation section headings must follow Sentence case without text-transform: uppercase"
  );
  assert.ok(
    navbarSource.includes("nav-cust-drag-handle") &&
      navbarSource.includes("nav-cust-add-pill"),
    "Customize navigation must expose drag-and-drop handles and tonal + Add pills matching Add to Home"
  );

  // Weather warning 2x2 renders 2-line description + time/meta chips with zero duplicate text.
  const { buildDemoRightNowTile } = await import("../src/cards/shared/bento_demo.js");
  const demoWeatherAlert = buildDemoRightNowTile("weather_alerts", "en");
  const weatherAlert2x2Html = renderBentoTileInnerHtml({
    item: { ...demoWeatherAlert, bentoSize: "2x2" },
    accent: { iconBg: "rgba(255,152,0,0.16)", fg: "#ff9800" },
  });
  assert.ok(
    weatherAlert2x2Html.includes("bento-alert-desc") &&
      weatherAlert2x2Html.includes("14:00–20:00") &&
      weatherAlert2x2Html.includes("22 m/s"),
    "Weather warning 2x2 must render rich description and time/metric chips"
  );
  const subOccurrences = weatherAlert2x2Html.split("Local area").length - 1;
  assert.equal(subOccurrences, 1, "Weather warning 2x2 must never duplicate its header subtitle");

  // Strict 3-step Native Home Assistant typography scale (14px / 12px / 11px) across all Bento & Explore tiles,
  // plus multi-vehicle Bento status rows replacing oversized fallback text.
  const kpiRule = widgetsCss.match(/\.bento-kpi\s*\{[\s\S]*?\}/)?.[0] || "";
  const titleRule = widgetsCss.match(/\.bento-title\s*\{[\s\S]*?\}/)?.[0] || "";
  const labelRule = widgetsCss.match(/\.bento-label\s*\{[\s\S]*?\}/)?.[0] || "";
  const heroTitleRule = widgetsCss.match(/\.bento-media-hero-title\s*\{[\s\S]*?\}/)?.[0] || "";
  assert.ok(
    kpiRule.includes("font-size: 14px;") &&
      titleRule.includes("font-size: 14px;") &&
      labelRule.includes("font-size: 14px;") &&
      heroTitleRule.includes("font-size: 14px;"),
    "All Bento primary titles and KPI metrics must follow the unified 14px Native Home Assistant scale"
  );
  const multiVehicleHtml = renderBentoTileInnerHtml({
    item: {
      name: "2 vehicles",
      subtitle: "Charging · ETA 16:15",
      icon: "mdi:car-electric",
      bentoSize: "1x2",
      bentoWidget: {
        type: "vehicle_multi",
        rows: [
          { icon: "mdi:car-electric", label: "Car A", count: "78%", tone: "green" },
          { icon: "mdi:car-electric", label: "Car B", count: "ETA 16:15", tone: "blue" },
        ],
      },
    },
    accent: { iconBg: "rgba(76,175,80,0.16)", fg: "#4caf50" },
  });
  assert.ok(
    multiVehicleHtml.includes("bento-status-row") &&
      multiVehicleHtml.includes("Car A") &&
      multiVehicleHtml.includes("78%") &&
      multiVehicleHtml.includes("ETA 16:15"),
    "Multi-vehicle 1x2/2x2 tiles must render clean per-vehicle status rows instead of oversized fallback text"
  );
  assert.equal(
    multiVehicleHtml.includes("bento-kpi"),
    false,
    "Multi-vehicle status tile must not blow up phrases with .bento-kpi"
  );

  // 1x2 System tile must show all 3 active categories (Low battery, Unavailable, Updates) with dense row spacing
  // instead of silently dropping the 3rd row, and surface +N badge if 4+ rows exist.
  const system1x2Html = renderBentoTileInnerHtml({
    item: {
      name: "System",
      subtitle: "3 issues",
      icon: "mdi:alert-circle-outline",
      bentoSize: "1x2",
      bentoWidget: {
        type: "system_attention",
        issueRows: [
          { icon: "mdi:battery-alert", label: "Low battery", count: "1", tone: "red" },
          { icon: "mdi:cloud-off-outline", label: "Unavailable", count: "1", tone: "orange" },
          { icon: "mdi:update", label: "Updates", count: "1", tone: "blue" },
        ],
      },
    },
    accent: { iconBg: "rgba(244,67,54,0.16)", fg: "#f44336" },
  });
  assert.ok(
    system1x2Html.includes("bento-status-rows is-dense") &&
      system1x2Html.includes("Low battery") &&
      system1x2Html.includes("Unavailable") &&
      system1x2Html.includes("Updates"),
    "1x2 System tile must display all 3 active status rows (Low battery, Unavailable, Updates) cleanly"
  );
});

test("mj-navbar-card: decouples nav and media layers (no hover-like flash on pause) and keeps sliding indicator synced on mobile-to-tablet resize", () => {
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8");

  assert.ok(
    navbarSource.includes('id="mj-navbar-media-layer"') &&
      navbarSource.includes('id="mj-navbar-nav-layer"') &&
      !navbarSource.includes('id="mj-navbar-main-layer"'),
    "Navbar portal must isolate mini media player and nav bar in separate DOM layers so media updates never rebuild <nav>"
  );

  assert.ok(
    navbarSource.includes("lastNavRenderSignature") &&
      navbarSource.includes("lastMediaRenderSignature") &&
      navbarSource.includes("shouldRebuildNav") &&
      navbarSource.includes("shouldRebuildMedia"),
    "Navbar render must track nav and media signatures independently so pausing media never touches the nav DOM"
  );

  assert.ok(
    navbarSource.includes('${hasSelectedRoute ? " has-sliding-indicator" : ""}'),
    "Initial <nav> markup must include has-sliding-indicator when a route is selected to prevent double-stacked blue background flash"
  );

  assert.ok(
    navbarSource.includes("syncActiveIndicator({ animate: false })") &&
      navbarSource.includes("observeNavShell(") &&
      navbarSource.includes("navShellResizeObserver") &&
      navbarSource.includes('"orientationchange"') &&
      navbarSource.includes("visualViewport?.addEventListener"),
    "Navbar must resync the active sliding indicator in-place on resize, ResizeObserver, transitionend, and orientation/viewport changes"
  );

  assert.equal(
    navbarSource.includes("this.panelLeft") || navbarSource.includes("this.panelWidth"),
    false,
    "observePanel ResizeObserver must compare this.panelRect.left/width rather than undefined panelLeft/panelWidth"
  );
});

test("touch drag stability: Customize navigation prevents FLIP ping-pong and Right now / Explore protect touch scrolling", () => {
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_styles.js"), "utf8");
  const editorSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor.js"), "utf8");

  // Customize navigation uses untransformed offsetTop/offsetHeight slots + pure midpoint resolver.
  assert.ok(
    navbarSource.includes("resolveVerticalListDropTargetIndex(") &&
      navbarSource.includes("candidate.offsetTop") &&
      navbarSource.includes("candidate.offsetHeight") &&
      navbarSource.includes("flipCleanupTimers") &&
      navbarSource.includes("isDraggingCustomizer") &&
      navbarSource.includes("customizerBodyEl || ") &&
      navbarSource.includes(".appendChild(ghostEl)"),
    "Customize navigation drag must use untransformed layout slots, per-element FLIP timer cleanup, render guard, and Top-Layer dialog ghost mounting"
  );

  // Customize navigation CSS anchors offsetTop to .nav-cust-sortable.
  assert.ok(
    /\.nav-cust-sortable\s*\{[^}]*position:\s*relative/.test(navbarSource),
    ".nav-cust-sortable must establish offsetParent so offsetTop stays relative to the sortable list"
  );

  // Both Customize navigation and Bento Edit Mode cancel pending touch holds on scroll or secondary pointers,
  // filter events by activePointerId, and require movement slop before lifting from drag handles.
  for (const [label, source] of [
    ["mj-navbar-card.js", navbarSource],
    ["bento_editor.js", editorSource],
  ]) {
    assert.ok(
      source.includes("TOUCH_DRAG_HOLD_DELAY_MS") &&
        source.includes("TOUCH_HOLD_CANCEL_DISTANCE_PX") &&
        source.includes("HANDLE_DRAG_START_DISTANCE_PX") &&
        source.includes("TOUCH_EDGE_SWIPE_GUARD_PX") &&
        source.includes("isTouchInViewportEdgeZone(") &&
        source.includes("hasPendingScrollChanged") &&
        source.includes("onPendingScroll") &&
        source.includes("onSecondaryPointerDown") &&
        source.includes("activePointerId"),
      `${label} must use shared touch drag constants, viewport edge-swipe guard, scroll/multi-touch hold cancellation, and pointerId filtering`
    );
  }
});

test("back-swipe & history consistency: shared consumeHistoryEntryWithBack and capture-phase popstate isolation across Edit Mode and popups", () => {
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8");
  const editorSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor.js"), "utf8");
  const customizerSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "right_now_customizer.js"), "utf8");
  const popupCardSource = fs.readFileSync(path.join(CARDS_DIR, "mj-popup-card.js"), "utf8");
  const mediaPopupSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "media_player_popup.js"), "utf8");
  const tvPopupSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "tv_remote_popup.js"), "utf8");

  const dialogHostSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "dialog_host.js"), "utf8");

  // All dialogs and Edit Mode reuse consumeHistoryEntryWithBack (directly or via dialog_host.js).
  for (const [label, source] of [
    ["dialog_host.js", dialogHostSource],
    ["mj-navbar-card.js", navbarSource],
    ["bento_editor.js", editorSource],
    ["mj-popup-card.js", popupCardSource],
    ["media_player_popup.js", mediaPopupSource],
    ["tv_remote_popup.js", tvPopupSource],
  ]) {
    assert.ok(
      source.includes("consumeHistoryEntryWithBack("),
      `${label} must use shared consumeHistoryEntryWithBack() for programmatic history cleanup`
    );
  }

  // Edit Mode captures popstate and dismisses Unsaved layout changes cleanly on second back-swipe.
  assert.ok(
    editorSource.includes('window.addEventListener("popstate", handleGlobalPopState, true)') &&
      editorSource.includes("activeUnsavedDialogClose?.()") &&
      editorSource.includes("createAdaptiveDialogSession("),
    "bento_editor.js must handle popstate in capture phase and delegate its unsaved dialog to createAdaptiveDialogSession"
  );

  // + Add sheet delegates dialog lifecycle & capture-phase popstate isolation to createAdaptiveDialogSession.
  assert.ok(
    customizerSource.includes("createAdaptiveDialogSession(") &&
      dialogHostSource.includes('window.addEventListener("popstate", handlePopState, true)') &&
      dialogHostSource.includes("stopImmediatePropagation"),
    "right_now_customizer.js must delegate capture-phase popstate & history lifecycle to dialog_host.js"
  );

  // Customize navigation tracks history mode for both #customize-navbar and More long-press,
  // and top-left subview back arrow pops real browser history instead of pushing a back-loop.
  assert.ok(
    navbarSource.includes("customizerHistoryMode") &&
      navbarSource.includes("openCustomizerDialog(") &&
      navbarSource.includes("consumeCustomizerHistoryEntry(") &&
      navbarSource.includes("isSyntheticRouteHistory") &&
      navbarSource.includes("window.history.back()"),
    "mj-navbar-card.js must manage Customize navigation history cleanly and use history.back() on real subview back-arrow navigation"
  );

  // Hash popups and TV remote capture popstate and isolate propagation.
  assert.ok(
    popupCardSource.includes('window.addEventListener("popstate", this._boundPopState, true)') &&
      popupCardSource.includes("popEvent?.stopImmediatePropagation") &&
      tvPopupSource.includes("popEvent?.stopImmediatePropagation"),
    "mj-popup-card.js and tv_remote_popup.js must capture and isolate popstate on back-swipe"
  );
});

test("mj-quick-launcher-card & mj-nav-tile-card: dynamic Auto tile sizing by live state, packing toolbar dropdown, and packing=off CSS", async () => {
  const { setEditModeScope } = await import("../src/cards/shared/bento_editor.js");
  const { resetBentoPrefs } = await import("../src/cards/shared/right_now_customizer.js");

  const LauncherCard = registeredElements.get("mj-quick-launcher-card");
  assert.ok(LauncherCard, "mj-quick-launcher-card must be registered");

  const resolveSingleKind = (rawItem, states, extra = {}) => {
    const card = new LauncherCard();
    card.setConfig({
      layout: "sidebar",
      bento_style: "bento",
      packing: "off",
      item_order: [rawItem.kind],
      use_device_prefs: false,
      items: [rawItem],
    });
    card._hass = {
      language: "en",
      config: { unit_system: { temperature: "°C" } },
      entities: extra.entities || {},
      devices: extra.devices || {},
      areas: extra.areas || {},
      states,
    };
    const resolved = card._resolveItems();
    card.disconnectedCallback();
    return resolved[0] || null;
  };

  // 1. system_attention: 1 category -> 1x1; 2+ categories -> 1x2.
  const sysOne = resolveSingleKind(
    { kind: "system_attention", low_battery_threshold: 20, show_updates: true, show_unavailable: false },
    {
      "update.ha_core": { state: "on", attributes: { friendly_name: "Core" } },
    }
  );
  assert.equal(sysOne?.bentoSize, "1x1", "Single-category system_attention must default to 1x1");

  const sysMulti = resolveSingleKind(
    { kind: "system_attention", low_battery_threshold: 20, show_updates: true, show_unavailable: false },
    {
      "update.ha_core": { state: "on", attributes: { friendly_name: "Core" } },
      "sensor.hall_battery": { state: "12", attributes: { device_class: "battery", friendly_name: "Hall battery" } },
    }
  );
  assert.equal(sysMulti?.bentoSize, "1x2", "Multi-category system_attention must default to 1x2");

  // 2. heating: 1 room -> 1x1; 2+ rooms -> 1x2.
  const heatOne = resolveSingleKind(
    { kind: "heating", entities: ["climate.living", "climate.bath"] },
    {
      "climate.living": { state: "heat", attributes: { hvac_action: "heating", current_temperature: 20.5, temperature: 22 } },
      "climate.bath": { state: "heat", attributes: { hvac_action: "idle", current_temperature: 22, temperature: 22 } },
    }
  );
  assert.equal(heatOne?.bentoSize, "1x1");

  const heatMulti = resolveSingleKind(
    { kind: "heating", entities: ["climate.living", "climate.bath"] },
    {
      "climate.living": { state: "heat", attributes: { hvac_action: "heating", current_temperature: 20.5, temperature: 22 } },
      "climate.bath": { state: "heat", attributes: { hvac_action: "heating", current_temperature: 21, temperature: 23 } },
    }
  );
  assert.equal(heatMulti?.bentoSize, "1x2");

  // 3. active_media: paused -> 2x1; actively playing -> 2x2.
  const mediaPlaying = resolveSingleKind(
    { kind: "active_media", entities: ["media_player.living"] },
    {
      "media_player.living": {
        state: "playing",
        attributes: { friendly_name: "Living", media_title: "Song A", media_artist: "Artist A" },
      },
    }
  );
  assert.equal(mediaPlaying?.bentoSize, "2x2");

  const mediaPaused = resolveSingleKind(
    { kind: "active_media", entities: ["media_player.living"] },
    {
      "media_player.living": {
        state: "paused",
        last_changed: new Date().toISOString(),
        attributes: { friendly_name: "Living", media_title: "Song A", media_artist: "Artist A" },
      },
    }
  );
  assert.equal(mediaPaused?.bentoSize, "2x1");

  // 4. security_status: secure -> 1x1; open door -> 2x1; active alert -> 2x2.
  const secSecure = resolveSingleKind(
    { kind: "security_status", doors_windows: ["binary_sensor.front_door"], alerts: ["binary_sensor.smoke"] },
    {
      "binary_sensor.front_door": { state: "off", attributes: { device_class: "door" } },
      "binary_sensor.smoke": { state: "off", attributes: { device_class: "smoke" } },
    }
  );
  assert.equal(secSecure?.bentoSize, "1x1");

  const secOpen = resolveSingleKind(
    { kind: "security_status", doors_windows: ["binary_sensor.front_door"], alerts: ["binary_sensor.smoke"] },
    {
      "binary_sensor.front_door": { state: "on", attributes: { device_class: "door" } },
      "binary_sensor.smoke": { state: "off", attributes: { device_class: "smoke" } },
    }
  );
  assert.equal(secOpen?.bentoSize, "2x1");

  const secAlert = resolveSingleKind(
    { kind: "security_status", doors_windows: ["binary_sensor.front_door"], alerts: ["binary_sensor.smoke"] },
    {
      "binary_sensor.front_door": { state: "off", attributes: { device_class: "door" } },
      "binary_sensor.smoke": { state: "on", attributes: { device_class: "smoke" } },
    }
  );
  assert.equal(secAlert?.bentoSize, "2x2");

  // 5. covers: closed -> 1x1; open -> 2x1.
  const coversClosed = resolveSingleKind(
    { kind: "covers", entities: ["cover.living"] },
    { "cover.living": { state: "closed", attributes: {} } }
  );
  assert.equal(coversClosed?.bentoSize, "1x1");

  const coversOpen = resolveSingleKind(
    { kind: "covers", entities: ["cover.living"] },
    { "cover.living": { state: "open", attributes: {} } }
  );
  assert.equal(coversOpen?.bentoSize, "2x1");

  // 6. cameras: normal -> 1x2; activity detected -> 2x2.
  const camsNormal = resolveSingleKind(
    { kind: "cameras", entities: ["camera.driveway"], detection_entities: ["binary_sensor.driveway_person"] },
    {
      "camera.driveway": { state: "idle", attributes: {} },
      "binary_sensor.driveway_person": { state: "off", attributes: {} },
    }
  );
  assert.equal(camsNormal?.bentoSize, "1x2");

  const camsActive = resolveSingleKind(
    { kind: "cameras", entities: ["camera.driveway"], detection_entities: ["binary_sensor.driveway_person"] },
    {
      "camera.driveway": { state: "idle", attributes: {} },
      "binary_sensor.driveway_person": { state: "on", attributes: {} },
    }
  );
  assert.equal(camsActive?.bentoSize, "2x2");

  // 7. vehicles_attention: unlocked -> 2x1; low battery -> 1x2; charging -> 2x2; 2+ vehicles -> 1x2.
  const carA = {
    name: "Car A",
    slug: "car_a",
    battery: "sensor.car_a_bat",
    charging: "binary_sensor.car_a_chg",
    plug: "binary_sensor.car_a_plug",
    lock: "lock.car_a",
    location: "device_tracker.car_a",
  };
  const carB = {
    name: "Car B",
    slug: "car_b",
    battery: "sensor.car_b_bat",
    charging: "binary_sensor.car_b_chg",
    plug: "binary_sensor.car_b_plug",
    lock: "lock.car_b",
    location: "device_tracker.car_b",
  };
  const carUnlocked = resolveSingleKind(
    { kind: "vehicles_attention", vehicles: [carA] },
    {
      "sensor.car_a_bat": { state: "80", attributes: {} },
      "binary_sensor.car_a_chg": { state: "off", attributes: {} },
      "binary_sensor.car_a_plug": { state: "off", attributes: {} },
      "lock.car_a": { state: "unlocked", attributes: {} },
      "device_tracker.car_a": { state: "home", attributes: {} },
    }
  );
  assert.equal(carUnlocked?.bentoSize, "2x1");

  const carLowBattery = resolveSingleKind(
    { kind: "vehicles_attention", vehicles: [carA], low_battery_threshold: 35 },
    {
      "sensor.car_a_bat": { state: "24", attributes: {} },
      "binary_sensor.car_a_chg": { state: "off", attributes: {} },
      "binary_sensor.car_a_plug": { state: "off", attributes: {} },
      "lock.car_a": { state: "locked", attributes: {} },
      "device_tracker.car_a": { state: "home", attributes: {} },
    }
  );
  assert.equal(carLowBattery?.bentoSize, "1x2");

  const carCharging = resolveSingleKind(
    { kind: "vehicles_attention", vehicles: [carA] },
    {
      "sensor.car_a_bat": { state: "55", attributes: {} },
      "binary_sensor.car_a_chg": { state: "on", attributes: {} },
      "binary_sensor.car_a_plug": { state: "on", attributes: {} },
      "lock.car_a": { state: "locked", attributes: {} },
      "device_tracker.car_a": { state: "home", attributes: {} },
    }
  );
  assert.equal(carCharging?.bentoSize, "2x2");

  const carsMulti = resolveSingleKind(
    { kind: "vehicles_attention", vehicles: [carA, carB] },
    {
      "sensor.car_a_bat": { state: "55", attributes: {} },
      "binary_sensor.car_a_chg": { state: "on", attributes: {} },
      "binary_sensor.car_a_plug": { state: "on", attributes: {} },
      "lock.car_a": { state: "locked", attributes: {} },
      "device_tracker.car_a": { state: "home", attributes: {} },
      "sensor.car_b_bat": { state: "80", attributes: {} },
      "binary_sensor.car_b_chg": { state: "off", attributes: {} },
      "binary_sensor.car_b_plug": { state: "off", attributes: {} },
      "lock.car_b": { state: "unlocked", attributes: {} },
      "device_tracker.car_b": { state: "home", attributes: {} },
    }
  );
  assert.equal(carsMulti?.bentoSize, "1x2");

  // 8. alerts: 1 alert -> 2x1; 2+ alerts -> 2x2.
  const alertOne = resolveSingleKind(
    { kind: "alerts", entities: ["binary_sensor.leak", "binary_sensor.smoke"] },
    {
      "binary_sensor.leak": { state: "on", attributes: { friendly_name: "Leak" } },
      "binary_sensor.smoke": { state: "off", attributes: { friendly_name: "Smoke" } },
    }
  );
  assert.equal(alertOne?.bentoSize, "2x1");

  const alertMulti = resolveSingleKind(
    { kind: "alerts", entities: ["binary_sensor.leak", "binary_sensor.smoke"] },
    {
      "binary_sensor.leak": { state: "on", attributes: { friendly_name: "Leak" } },
      "binary_sensor.smoke": { state: "on", attributes: { friendly_name: "Smoke" } },
    }
  );
  assert.equal(alertMulti?.bentoSize, "2x2");

  // 9. indoor_air & active_appliances: 2x1 with inline button, 1x1 without.
  const airNoFan = resolveSingleKind(
    { kind: "indoor_air", entities: ["sensor.room_co2"], fan_entities: [] },
    { "sensor.room_co2": { state: "1200", attributes: { device_class: "carbon_dioxide" } } }
  );
  assert.equal(airNoFan?.bentoSize, "1x1");

  const airWithFan = resolveSingleKind(
    { kind: "indoor_air", entities: ["sensor.room_co2"], fan_entities: ["fan.room_purifier"] },
    {
      "sensor.room_co2": { state: "1200", attributes: { device_class: "carbon_dioxide" } },
      "fan.room_purifier": { state: "off", attributes: {} },
    },
    {
      entities: {
        "sensor.room_co2": { area_id: "living" },
        "fan.room_purifier": { area_id: "living" },
      },
      areas: { living: { area_id: "living", name: "Living room" } },
    }
  );
  assert.equal(airWithFan?.bentoSize, "2x1");

  const appOne = resolveSingleKind(
    { kind: "active_appliances", entities: ["vacuum.roborock", "fan.purifier"] },
    {
      "vacuum.roborock": { state: "cleaning", attributes: { friendly_name: "Roborock" } },
      "fan.purifier": { state: "off", attributes: { friendly_name: "Purifier" } },
    }
  );
  assert.equal(appOne?.bentoSize, "2x1");

  const appMulti = resolveSingleKind(
    { kind: "active_appliances", entities: ["vacuum.roborock", "fan.purifier"] },
    {
      "vacuum.roborock": { state: "cleaning", attributes: { friendly_name: "Roborock" } },
      "fan.purifier": { state: "on", attributes: { friendly_name: "Purifier" } },
    }
  );
  assert.equal(appMulti?.bentoSize, "1x1");

  // 10. Edit Mode floating dock renders packing dropdown in Bento mode and hides it in Compact mode.
  const { getFloatingEditDockHtml, teardownFloatingEditDock } = await import(
    "../src/cards/shared/bento_editor.js"
  );
  teardownFloatingEditDock();
  setEditModeScope("home_right_now");
  resetBentoPrefs("all");
  const editCard = new LauncherCard();
  const editItems = new HTMLElement();
  editCard.shadowRoot.querySelector = (selector) => {
    if (selector === "[data-launcher-items]") return editItems;
    return null;
  };
  editCard.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    packing: "smart",
    use_device_prefs: true,
    items: [{ kind: "active_lights", entities: ["light.living"], always_show: true }],
  });
  editCard.hass = {
    language: "da",
    entities: {},
    devices: {},
    areas: {},
    states: { "light.living": { state: "on", attributes: {} } },
  };
  editCard.connectedCallback();
  editCard._evaluateAndRender(true);
  assert.ok(
    getFloatingEditDockHtml().includes("data-edit-packing-trigger") &&
      getFloatingEditDockHtml().includes("Tæt"),
    "Bento Edit Mode floating dock must render the packing mode dropdown trigger with Danish label"
  );

  // Switch to compact style: packing dropdown must hide.
  editCard.setConfig({
    layout: "sidebar",
    bento_style: "compact",
    use_device_prefs: true,
    items: [{ kind: "active_lights", entities: ["light.living"], always_show: true }],
  });
  editCard._evaluateAndRender(true);
  assert.equal(
    getFloatingEditDockHtml().includes("data-edit-packing-trigger"),
    false,
    "Compact Edit Mode floating dock must hide the Bento packing mode dropdown"
  );

  // packing: "off" outside Edit Mode adds .is-packing-off to grid container.
  setEditModeScope(null);
  editCard.setConfig({
    layout: "sidebar",
    bento_style: "bento",
    packing: "off",
    use_device_prefs: false,
    items: [{ kind: "active_lights", entities: ["light.living"], always_show: true }],
  });
  editCard._evaluateAndRender(true);
  assert.ok(
    editItems.className.includes("is-packing-off"),
    "packing: 'off' must apply .is-packing-off so CSS grid-auto-flow switches to sequential row flow"
  );
  editCard.disconnectedCallback();
  resetBentoPrefs("all");
});

test("mj-navbar-card: mini player group badge is not clipped by ripple overflow and group drawer scales dynamically with viewport height", () => {
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_styles.js"), "utf8");

  assert.ok(
    navbarSource.includes('class="media-btn media-btn-badged') &&
      navbarSource.includes('<span class="media-btn-ripple-layer"><ha-ripple></ha-ripple></span>') &&
      /\.media-btn\.media-btn-badged\s*\{[^}]*overflow:\s*visible;/.test(navbarSource) &&
      /\.media-btn-ripple-layer\s*\{[^}]*border-radius:\s*50%;[^}]*overflow:\s*hidden;/.test(navbarSource),
    "Mini player group button must allow badge overflow while clipping <ha-ripple> inside .media-btn-ripple-layer"
  );

  assert.equal(
    /\.group-peer-list\s*\{[^}]*max-height:\s*230px;/.test(navbarSource),
    false,
    ".group-peer-list must not hardcode a cramped 230px max-height"
  );

  assert.ok(
    /\.group-peer-list\s*\{[^}]*max-height:\s*max\(140px,\s*min\(52dvh/.test(navbarSource) &&
      /\.media-group-drawer\.media-desktop\s+\.group-peer-list\s*\{[^}]*max-height:\s*max\(180px,\s*min\(68dvh/.test(
        navbarSource
      ) &&
      /\.group-peer-list\s*\{[^}]*overscroll-behavior:\s*contain;/.test(navbarSource),
    "Group drawer peer list must use responsive viewport-aware max-height for mobile and desktop with overscroll containment"
  );
});

test("v2.0.0: mj-energy-price-card has zero hardcoded entity IDs, EN/DA form parity, and correct locale priority", () => {
  const EnergyCard = registeredElements.get("mj-energy-price-card");
  assert.ok(EnergyCard, "mj-energy-price-card must be registered");

  const emptyStub = EnergyCard.getStubConfig({ states: {}, entities: {} }, []);
  assert.equal(
    emptyStub.entity,
    "",
    "getStubConfig must never hardcode personal/integration-specific entity IDs when none exist"
  );
  assert.equal(emptyStub.absolute_low_entity, undefined);
  assert.equal(emptyStub.absolute_medium_entity, undefined);
  assert.equal(emptyStub.absolute_high_entity, undefined);

  const prevLang = globalThis.document.documentElement.lang;
  try {
    globalThis.document.documentElement.lang = "da";
    const daForm = EnergyCard.getConfigForm();
    assert.equal(daForm.computeLabel({ name: "entity" }), "Elprissensor");
    globalThis.document.documentElement.lang = "en";
    const enForm = EnergyCard.getConfigForm();
    assert.equal(enForm.computeLabel({ name: "entity" }), "Energy price sensor");
  } finally {
    globalThis.document.documentElement.lang = prevLang;
  }
});

test("v2.0.0: mj-music-card supports radio_mode, audiobooks, library order_by + pagination, favorite badges, and drag reorder", async () => {
  const MusicCard = registeredElements.get("mj-music-card");
  assert.ok(MusicCard, "mj-music-card must be registered");

  const serviceCalls = [];
  const wsCalls = [];
  const card = new MusicCard();
  card.isConnected = true;
  const mockSlot = () => ({
    innerHTML: "",
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
  });
  const slots = new Map([
    ["hero-slot", mockSlot()],
    ["rooms-slot", mockSlot()],
    ["tabs-slot", mockSlot()],
    ["panel-slot", mockSlot()],
  ]);
  card.shadowRoot.getElementById = (id) => slots.get(id) || null;
  card.shadowRoot.querySelector = () => null;
  card.shadowRoot.querySelectorAll = () => [];
  card._hass = {
    language: "en",
    locale: { language: "en" },
    user: { name: "Alex" },
    areas: { living: { area_id: "living", name: "Living room" } },
    floors: {},
    devices: {},
    panels: { music_assistant: { url_path: "music_assistant", component_name: "custom" } },
    entities: {
      "media_player.living": {
        entity_id: "media_player.living",
        platform: "music_assistant",
        area_id: "living",
        config_entry_id: "ma_entry_1",
      },
    },
    states: {
      "media_player.living": {
        state: "playing",
        attributes: {
          friendly_name: "Living speaker",
          supported_features: 65535,
          media_title: "Track 1",
          media_artist: "Artist",
        },
      },
    },
    services: {
      music_assistant: {
        play_media: { fields: { radio_mode: {}, enqueue: {} } },
        get_library: { fields: { order_by: {}, offset: {}, favorite: {} } },
      },
    },
    callService: async (domain, service, data) => {
      serviceCalls.push({ domain, service, data });
    },
    callWS: async (payload) => {
      wsCalls.push(payload);
      if (payload.service === "get_library") {
        const items = Array.from({ length: 24 }, (_, idx) => ({
          uri: `library://track/${(payload.service_data.offset || 0) + idx + 1}`,
          name: `Song ${(payload.service_data.offset || 0) + idx + 1}`,
          media_type: "track",
          favorite: idx === 0,
        }));
        return { response: { items } };
      }
      return {};
    },
  };
  card._config = { default_tab: "library" };
  card._selectedEntityId = "media_player.living";
  card._libraryMediaType = "track";
  card._librarySortOrder = "last_played_desc";

  await card._playItem(
    { uri: "library://track/1", name: "Song 1", mediaType: "track" },
    "replace",
    { radioMode: true }
  );
  assert.equal(serviceCalls.length, 1);
  assert.equal(serviceCalls[0].service, "play_media");
  assert.equal(serviceCalls[0].data.radio_mode, true, "_playItem with radioMode must pass radio_mode: true");

  await card._loadLibrary(true);
  const firstLibCall = wsCalls.find((call) => call.service === "get_library");
  assert.equal(firstLibCall?.service_data?.order_by, "last_played_desc");
  const cacheEntry = card._libraryCache.get(card._getLibraryCacheKey());
  assert.equal(cacheEntry?.items?.length, 24);
  assert.equal(cacheEntry?.hasMore, true, "Full 24-item page with offset support must enable Load more");
  assert.equal(cacheEntry?.items?.[0]?.favorite, true);

  await card._loadLibrary(false, { loadMore: true });
  const loadMoreCall = wsCalls.filter((call) => call.service === "get_library")[1];
  assert.equal(loadMoreCall?.service_data?.offset, 24, "Load more must request next page at offset 24");
  assert.equal(card._libraryCache.get(card._getLibraryCacheKey())?.items?.length, 48);
  card.disconnectedCallback();

  const musicSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-music-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "music_card_browser_views.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "music_card_speakers_queue_views.js"), "utf8");
  assert.ok(musicSource.includes('id: "audiobook"'), "Library must expose audiobook category");
  assert.ok(musicSource.includes("lib-fav-badge") && musicSource.includes("item-fav-icon"), "Library & search must render favorite heart badges");
  assert.ok(musicSource.includes("data-speaker-drag-handle"), "Speakers reorder mode must use drag handles");
});

test("Fan rotation guard and centered icon spin animations (Issue #1)", async () => {
  const { isRotatableFanIcon } = await import("../src/cards/shared/ui_helpers.js");
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");

  assert.equal(isRotatableFanIcon("mdi:fan"), true);
  assert.equal(isRotatableFanIcon("MDI:FAN"), true);
  assert.equal(isRotatableFanIcon("mdi:propeller"), true);
  assert.equal(isRotatableFanIcon("mdi:pinwheel"), true);
  assert.equal(isRotatableFanIcon("mdi:air-purifier"), false);
  assert.equal(isRotatableFanIcon("mdi:air-humidifier"), false);
  assert.equal(isRotatableFanIcon("mdi:fan-speed-2"), false);
  assert.equal(isRotatableFanIcon("mdi:fan-auto"), false);
  assert.equal(isRotatableFanIcon("mdi:ceiling-fan"), false);
  assert.equal(isRotatableFanIcon(""), false);

  const dehumidifierHtml = renderBentoTileInnerHtml({
    item: {
      name: "Dehumidifier",
      subtitle: "Running · Garage",
      icon: "mdi:air-purifier",
      bentoSize: "2x1",
      bentoWidget: {
        type: "active_appliances",
        isFan: true,
        canSpinIcon: false,
      },
    },
    accent: { fg: "#26a69a", iconBg: "rgba(38, 166, 154, 0.18)" },
  });
  assert.ok(
    !dehumidifierHtml.includes("bento-icon-fan"),
    "Non-fan appliance icons such as mdi:air-purifier must never spin"
  );
  assert.ok(
    dehumidifierHtml.includes("bento-icon-pulse"),
    "Active non-rotatable fan/dehumidifier icons must fall back to subtle pulse animation"
  );

  const fanHtml = renderBentoTileInnerHtml({
    item: {
      name: "Bedroom fan",
      subtitle: "Running · Bedroom",
      icon: "mdi:fan",
      bentoSize: "2x1",
      bentoWidget: {
        type: "active_appliances",
        isFan: true,
        canSpinIcon: true,
      },
    },
    accent: { fg: "#26a69a", iconBg: "rgba(38, 166, 154, 0.18)" },
  });
  assert.ok(
    fanHtml.includes("bento-icon-fan"),
    "Symmetric mdi:fan icon must retain smooth spin animation"
  );

  const areaCardSource = fs.readFileSync(path.join(CARDS_DIR, "mj-area-card.js"), "utf8");
  const quickStylesSource = fs.readFileSync(
    path.join(CARDS_DIR, "shared", "quick_launcher_styles.js"),
    "utf8"
  );
  const homeBadgesSource = fs.readFileSync(
    path.join(CARDS_DIR, "mj-home-badges-card.js"),
    "utf8"
  );
  assert.ok(
    areaCardSource.includes(".status-dot ha-icon") &&
      areaCardSource.includes("transform-origin: center center"),
    "Area card status-dot ha-icon must lock square bounds and centered transform-origin"
  );
  assert.ok(
    quickStylesSource.includes(".tile-icon-badge ha-icon") &&
      quickStylesSource.includes("transform-origin: center center"),
    "Right now tile-icon-badge ha-icon must lock square bounds and centered transform-origin"
  );
  assert.ok(
    homeBadgesSource.includes("isRotatableFanIcon(icon)") &&
      homeBadgesSource.includes("transform-origin: center center"),
    "Home badges card must gate spinIcon via isRotatableFanIcon and center chip-icon"
  );
});

test("Music card speaker reorder drag-and-drop wiring and drop target calculation", async () => {
  const { resolveVerticalListDropTargetIndex } = await import(
    "../src/cards/shared/bento_editor.js"
  );

  const speakerSlots = [
    { top: 0, bottom: 56 },
    { top: 64, bottom: 120 },
    { top: 128, bottom: 184 },
  ];
  assert.equal(resolveVerticalListDropTargetIndex(speakerSlots, 0, 100), 1);
  assert.equal(resolveVerticalListDropTargetIndex(speakerSlots, 0, 165), 2);
  assert.equal(resolveVerticalListDropTargetIndex(speakerSlots, 2, 20), 0);

  const musicSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-music-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "music_card_speakers_queue_views.js"), "utf8");
  const musicStylesSource = fs.readFileSync(
    path.join(CARDS_DIR, "shared", "music_card_styles.js"),
    "utf8"
  );
  assert.ok(
    musicSource.includes("resolveVerticalListDropTargetIndex(\n              slotBoxes,\n              currentIdx,\n              draggedCenterY"),
    "Music card must pass (slotBoxes, currentIdx, draggedCenterY) to resolveVerticalListDropTargetIndex"
  );
  assert.ok(
    musicSource.includes("if (this._isDraggingSpeaker)"),
    "Music card must pause live speakers-tab re-renders while actively dragging a speaker"
  );
  assert.ok(
    musicStylesSource.includes(".speaker-row.is-draggable .speaker-toggle") &&
      musicStylesSource.includes("pointer-events: none;"),
    "Disabled speaker-toggle buttons in reorder mode must not swallow pointerdown events"
  );
});

test("mj-home-badges-card: hybrid empty state stays editable initially, stays hidden when user hides all chips, and reveals in Right now edit mode", async () => {
  await import("../src/cards/mj-home-badges-card.js");
  const { setEditModeScope } = await import("../src/cards/shared/bento_editor.js");
  const { writeBentoPrefs, resetBentoPrefs } = await import(
    "../src/cards/shared/right_now_customizer.js"
  );
  const BadgesCard = globalThis.customElements.get("mj-home-badges-card");
  assert.ok(BadgesCard);

  resetBentoPrefs("badges");
  setEditModeScope(null);

  const card = new BadgesCard();
  assert.equal(
    card.connectedWhileHidden,
    true,
    "mj-home-badges-card must set connectedWhileHidden=true so HA <hui-badge> keeps edit-mode listeners mounted while hidden"
  );
  const visibilityEvents = [];
  const originalDispatch = card.dispatchEvent?.bind(card);
  card.dispatchEvent = (event) => {
    if (event?.type === "badge-visibility-changed") {
      visibilityEvents.push(event.detail?.value);
    }
    return originalDispatch ? originalDispatch(event) : true;
  };
  card.setConfig({
    use_device_prefs: true,
    yaml_badges: { show_lights: false },
    badge_entries: [
      { id: "lights", icon: "mdi:lightbulb-group-outline", color: "amber", entities: ["light.kitchen"] },
    ],
  });
  const baseHass = {
    language: "da",
    locale: { language: "da" },
    entities: {},
    devices: {},
    areas: {},
    states: {
      "light.kitchen": { state: "off", attributes: { friendly_name: "Kitchen" } },
    },
  };
  card.hass = baseHass;

  // 1. Initial empty state (no device overrides, 0 live chips): must stay visible with Add header chips pill.
  assert.equal(card.hidden, false, "Initial empty header chips must remain visible for editing");
  assert.ok(
    card.shadowRoot.innerHTML.includes("mj-empty-add-chips-btn"),
    "Initial empty state must render the Add header chips ghost pill"
  );
  assert.ok(
    card.shadowRoot.innerHTML.includes("Tilføj top-chips"),
    "Ghost pill must render localized Danish label"
  );

  // 2. User explicitly hides all chips: normal Home view must collapse cleanly to hidden (0px).
  writeBentoPrefs({ home_badges_hidden: ["lights"] });
  card._render(true);
  assert.equal(
    card.hidden,
    true,
    "Explicitly hiding all top chips must collapse the header strip in normal Home view"
  );

  // 3. Entering Right now Edit Mode must reveal the Add header chips ghost pill again.
  setEditModeScope("home_right_now");
  card._render(true);
  assert.equal(
    card.hidden,
    false,
    "Right now Edit Mode must reveal the hidden header chips strip so users are never locked out"
  );
  assert.deepEqual(
    visibilityEvents,
    [false, true],
    "Hiding then revealing via Right now Edit Mode must emit badge-visibility-changed false -> true"
  );
  assert.ok(
    card.shadowRoot.innerHTML.includes("mj-empty-add-chips-btn"),
    "Right now Edit Mode must show the Add header chips pill when all chips are hidden"
  );

  // 4. Switching into home_chips Edit Mode with 0 visible chips shows toolbar + Add header chips pill.
  setEditModeScope("home_chips");
  card._render(true);
  assert.equal(card.hidden, false);
  assert.ok(card.shadowRoot.innerHTML.includes("mj-chip-edit-controls"));
  assert.ok(card.shadowRoot.innerHTML.includes("mj-empty-add-chips-btn"));

  // 5. User enables a conditional chip (lights) that is currently off -> quiet pencil trigger only.
  setEditModeScope(null);
  writeBentoPrefs({ home_badges_hidden: [] });
  card._render(true);
  assert.equal(card.hidden, false);
  assert.ok(
    card.shadowRoot.innerHTML.includes("mj-edit-home-chips-btn"),
    "Customized standby-only chips must keep the subtle pencil trigger accessible"
  );
  assert.ok(
    !card.shadowRoot.innerHTML.includes("mj-empty-add-chips-btn"),
    "Customized standby-only chips should not show the larger Add header chips pill"
  );

  setEditModeScope(null);
  resetBentoPrefs("badges");
  card.disconnectedCallback();
});

test("mj-navbar-card: Customize navigation dialog renders active draggable routes and available routes without throwing", async () => {
  await import("../src/cards/mj-navbar-card.js");
  const navbarSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_customizer.js"), "utf8");
  assert.ok(
    !navbarSource.includes('data-nav-drag-id="${escapeHtml(routeId)}" role="listitem" tabindex="0" aria-label="${escapeHtml(label)}"'),
    "Customize navigation draggable row must reference entry.label, never undefined label"
  );
  assert.ok(
    navbarSource.includes('data-nav-drag-id="${escapeHtml(routeId)}" role="listitem" tabindex="0" aria-label="${escapeHtml(entry.label)}"'),
    "Customize navigation draggable row must set aria-label from entry.label"
  );
});

test("v2.1.0: custom entities render in Header chips, Right now 4-size Bento, and Edit Mode overlays", async () => {
  await import("../src/cards/mj-home-badges-card.js");
  await import("../src/cards/mj-quick-launcher-card.js");
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { setEditModeScope } = await import("../src/cards/shared/bento_editor.js");
  const { writeBentoPrefs, resetBentoPrefs, resolveEffectiveHomeBadgesPrefs, resolveEffectiveRightNowPrefs } =
    await import("../src/cards/shared/right_now_customizer.js");

  resetBentoPrefs("all");
  setEditModeScope(null);

  // 1. Bento 4-size renderer for custom_entity widget
  const baseCustomItem = {
    name: "Guest Wi-Fi",
    subtitle: "On · Office",
    icon: "mdi:wifi",
    bentoWidget: {
      type: "custom_entity",
      entityId: "switch.guest_wifi",
      stateText: "On",
      areaName: "Office",
      isActive: true,
      isMissing: false,
      actionKind: "toggle",
      actionLabel: "Off",
      actionIcon: "mdi:power",
    },
  };
  const accent = { fg: "#4caf50", iconBg: "rgba(76, 175, 80, 0.16)" };
  for (const size of ["1x1", "2x1", "1x2", "2x2"]) {
    const html = renderBentoTileInnerHtml({ item: { ...baseCustomItem, bentoSize: size }, accent });
    assert.ok(html.includes("mdi:wifi"), `Custom entity ${size} tile must render icon`);
    if (size !== "1x1") {
      assert.ok(
        html.includes('data-bento-action="custom_entity_action"'),
        `Custom entity ${size} tile must render inline quick action button for toggleable entities`
      );
    }
  }

  // 2. mj-home-badges-card renders custom chip, respects when_active, keeps + Add enabled, and resets cleanly
  const BadgesCard = globalThis.customElements.get("mj-home-badges-card");
  writeBentoPrefs({
    home_badges_hidden: [],
    home_badges_custom_entities: [
      {
        entity_id: "sensor.dishwasher",
        name: "Dishwasher",
        icon: "mdi:dishwasher",
        color: "teal",
        visibility: "always",
      },
      {
        entity_id: "switch.guest_wifi",
        name: "Guest Wi-Fi",
        icon: "mdi:wifi",
        color: "green",
        visibility: "when_active",
      },
    ],
  });

  const badgesCard = new BadgesCard();
  badgesCard.setConfig({ use_device_prefs: true, badge_entries: [] });
  badgesCard.hass = {
    language: "en",
    locale: { language: "en" },
    entities: {},
    devices: {},
    areas: {},
    states: {
      "sensor.dishwasher": { state: "drying", attributes: { friendly_name: "Dishwasher" } },
      "switch.guest_wifi": { state: "off", attributes: { friendly_name: "Guest Wi-Fi" } },
    },
  };
  assert.equal(badgesCard.hidden, false);
  assert.ok(badgesCard.shadowRoot.innerHTML.includes("Dishwasher"));
  assert.ok(
    !badgesCard.shadowRoot.innerHTML.includes("Guest Wi-Fi"),
    "when_active custom chip must stay hidden in normal view while inactive"
  );

  // Enter home_chips Edit Mode: + Add must stay enabled (allowCustomEntities) and custom chip gets pencil button
  setEditModeScope("home_chips");
  badgesCard._render(true);
  assert.ok(
    badgesCard.shadowRoot.innerHTML.includes('data-edit-custom="custom:sensor.dishwasher"'),
    "Custom header chips must expose inline edit pencil button in Edit Mode"
  );
  assert.ok(
    !badgesCard.shadowRoot.innerHTML.includes('data-edit-open-add\n          disabled'),
    "+ Add pill in header chips Edit Mode must stay enabled even with 0 hidden built-in chips"
  );

  // 3. mj-quick-launcher-card renders custom entity in Right now and exposes edit pencil in Edit Mode
  const LauncherCard = globalThis.customElements.get("mj-quick-launcher-card");
  writeBentoPrefs({
    right_now_custom_entities: [
      {
        entity_id: "sensor.dishwasher",
        name: "Dishwasher",
        icon: "mdi:dishwasher",
        color: "teal",
        visibility: "when_active",
        rule_operator: "equals",
        rule_value: "drying",
      },
    ],
  });
  const launcherCard = new LauncherCard();
  const launcherItemsSlot = {
    className: "",
    innerHTML: "",
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const launcherToolbarSlot = {
    hidden: true,
    innerHTML: "",
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  launcherCard.shadowRoot.querySelector = (sel) => {
    if (sel === "[data-launcher-items]") return launcherItemsSlot;
    if (sel === "[data-edit-toolbar]") return launcherToolbarSlot;
    return null;
  };
  launcherCard.setConfig({ layout: "grid", use_device_prefs: true, items: [] });
  launcherCard.hass = {
    language: "en",
    locale: { language: "en" },
    entities: {},
    devices: {},
    areas: {},
    states: {
      "sensor.dishwasher": { state: "drying", attributes: { friendly_name: "Dishwasher" } },
    },
  };
  launcherCard.connectedCallback();
  assert.ok(launcherItemsSlot.innerHTML.includes("Dishwasher"));

  const { getFloatingEditDockHtml, teardownFloatingEditDock } = await import(
    "../src/cards/shared/bento_editor.js"
  );
  setEditModeScope("home_right_now");
  launcherCard._evaluateAndRender(true);
  assert.ok(
    launcherItemsSlot.innerHTML.includes('data-edit-custom="custom:sensor.dishwasher"'),
    "Custom Right now tiles must expose inline edit pencil button in Edit Mode"
  );
  assert.ok(
    !getFloatingEditDockHtml().includes('data-edit-open-add\n          disabled'),
    "+ Add pill in Right now Edit Mode floating dock must stay enabled even with 0 hidden built-in tiles"
  );
  teardownFloatingEditDock();

  // 4. Reset per scope clears custom entities cleanly
  resetBentoPrefs("badges");
  assert.equal(resolveEffectiveHomeBadgesPrefs({}).customEntities.length, 0);
  assert.equal(resolveEffectiveRightNowPrefs({}).customEntities.length, 1);
  resetBentoPrefs("right_now");
  assert.equal(resolveEffectiveRightNowPrefs({}).customEntities.length, 0);

  setEditModeScope(null);
  badgesCard.disconnectedCallback();
  launcherCard.disconnectedCallback();
});

test("GitHub Issue #2: mj-system-health-card resolves real device names and area subtitles on batteries and firmware updates", async () => {
  const { resolveBatteryDisplayName, resolveEntityDisplayName } = await import(
    "../src/cards/mj-system-health-card.js"
  );
  const hass = {
    language: "en",
    locale: { language: "en" },
    areas: {
      living: { area_id: "living", name: "Living room" },
      kitchen: { area_id: "kitchen", name: "Kitchen" },
    },
    devices: {
      dev_motion: { id: "dev_motion", name: "Living room Presence sensor", area_id: "living" },
      dev_switch: { id: "dev_switch", name: "Wall controller", area_id: "kitchen" },
    },
    entities: {
      "sensor.presence_battery": {
        entity_id: "sensor.presence_battery",
        device_id: "dev_motion",
        area_id: "living",
      },
      "update.wall_controller_firmware": {
        entity_id: "update.wall_controller_firmware",
        device_id: "dev_switch",
        area_id: "kitchen",
      },
    },
    states: {
      "sensor.presence_battery": {
        entity_id: "sensor.presence_battery",
        state: "15",
        attributes: { friendly_name: "Battery", device_class: "battery" },
      },
      "update.wall_controller_firmware": {
        entity_id: "update.wall_controller_firmware",
        state: "on",
        attributes: { friendly_name: "Firmware", installed_version: "1.0", latest_version: "1.1" },
      },
    },
  };

  assert.equal(
    resolveBatteryDisplayName(hass, "sensor.presence_battery", "Living room", [hass.devices.dev_motion]),
    "Presence sensor"
  );
  assert.equal(
    resolveEntityDisplayName(hass, "update.wall_controller_firmware", "Kitchen", [hass.devices.dev_switch]),
    "Wall controller"
  );

  // Rendered Needs attention card includes area name on firmware update subtitle and device name on battery title
  const HealthCardCtor = customElements.get("mj-system-health-card");
  const card = new HealthCardCtor();
  card.setConfig({ mode: "attention", low_battery_threshold: 25 });
  card.isConnected = true;
  card.hass = hass;
  card._render(true);
  const html = card.shadowRoot.innerHTML;
  assert.equal(html.includes("Presence sensor"), true);
  assert.equal(html.includes("15% · Living room"), true);
  assert.equal(html.includes("Wall controller"), true);
  assert.equal(html.includes("Kitchen · 1.0 → 1.1"), true);
});

test("v2.1.1-beta03: Sensors and Batteries render clear 2-option segmented pills with explicit active state", async () => {
  const SensorsCtor = customElements.get("mj-sensors-card");
  const BatteriesCtor = customElements.get("mj-batteries-card");
  const hass = {
    language: "da",
    locale: { language: "da" },
    areas: { living: { area_id: "living", name: "Stue" } },
    devices: {},
    entities: {
      "sensor.living_temp": { entity_id: "sensor.living_temp", area_id: "living" },
      "sensor.living_batt": { entity_id: "sensor.living_batt", area_id: "living" },
    },
    states: {
      "sensor.living_temp": {
        entity_id: "sensor.living_temp",
        state: "21.5",
        attributes: { friendly_name: "Temperatur", device_class: "temperature", unit_of_measurement: "°C" },
      },
      "sensor.living_batt": {
        entity_id: "sensor.living_batt",
        state: "45",
        attributes: { friendly_name: "Sensor batteri", device_class: "battery", unit_of_measurement: "%" },
      },
    },
  };

  const sensorsCard = new SensorsCtor();
  sensorsCard.setConfig({});
  sensorsCard.isConnected = true;
  sensorsCard.hass = hass;
  const sHtml = sensorsCard.shadowRoot.innerHTML;
  assert.equal(sHtml.includes('id="toggle-display-menu"'), true);
  assert.equal(sHtml.includes('icon="mdi:tune-variant"'), true);
  assert.equal(sHtml.includes("seg-pill"), false);

  const battCard = new BatteriesCtor();
  battCard.setConfig({});
  battCard.isConnected = true;
  battCard.hass = hass;
  const bHtml = battCard.shadowRoot.innerHTML;
  assert.equal(bHtml.includes('id="batt-sort-menu"'), true);
  assert.equal(bHtml.includes('icon="mdi:sort-variant"'), true);
  assert.equal(bHtml.includes("seg-pill"), false);
});

test("v2.2.0: native <ha-switch>, non-admin scene/devices/health/energy guards, observer survival, and dialog_host adoption", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const cardsDir = path.resolve(process.cwd(), "src/cards");

  // 1. mj-automations-card uses native <ha-switch> and disables toggles for non-admins.
  const AutoCtor = customElements.get("mj-automations-card");
  const nonAdminHass = {
    user: { is_admin: false },
    language: "en",
    locale: { language: "en" },
    areas: { living: { area_id: "living", name: "Living room" } },
    devices: { dev_1: { id: "dev_1", name: "Wall switch", area_id: "living" } },
    entities: {
      "automation.morning": { entity_id: "automation.morning", area_id: "living" },
      "sensor.wall_switch_batt": { entity_id: "sensor.wall_switch_batt", device_id: "dev_1", area_id: "living" },
      "sensor.spot_price": { entity_id: "sensor.spot_price", platform: "nordpool" },
      "scene.evening": { entity_id: "scene.evening", area_id: "living" },
    },
    states: {
      "automation.morning": {
        entity_id: "automation.morning",
        state: "on",
        attributes: { friendly_name: "Morning lights", last_triggered: "2026-12-29T07:00:00Z" },
      },
      "sensor.wall_switch_batt": {
        entity_id: "sensor.wall_switch_batt",
        state: "unavailable",
        attributes: { friendly_name: "Battery" },
      },
      "sensor.spot_price": {
        entity_id: "sensor.spot_price",
        state: "1.2",
        attributes: {
          friendly_name: "Spot",
          raw_today: [{ start: "2026-12-29T00:00:00+01:00", value: 1.2 }],
        },
      },
      "scene.evening": {
        entity_id: "scene.evening",
        state: "2026-12-29T18:00:00Z",
        attributes: { friendly_name: "Evening", id: "evening_123" },
      },
    },
    callApi: async () => {
      throw new Error("Admin-only REST API must never be called for non-admin users");
    },
    callService: async () => {},
  };

  const autoCard = new AutoCtor();
  autoCard.setConfig({ area_id: "living" });
  autoCard.isConnected = true;
  autoCard.hass = nonAdminHass;
  const autoHtml = autoCard.shadowRoot.innerHTML;
  assert.equal(autoHtml.includes("<ha-switch"), true, "mj-automations-card must use native <ha-switch>");
  assert.equal(autoHtml.includes("disabled"), true, "Non-admin automations switch must be disabled");

  // 2. mj-scene-card skips admin-only GET config/scene/config/<id> for non-admins.
  const SceneCtor = customElements.get("mj-scene-card");
  const sceneCard = new SceneCtor();
  sceneCard.setConfig({ entity: "scene.evening" });
  sceneCard.isConnected = true;
  sceneCard.hass = nonAdminHass;
  assert.equal(sceneCard.shadowRoot.innerHTML.includes("Evening"), true);

  // 3. mj-energy-price-card hides threshold tune button for non-admins and shows it for admins.
  const EnergyCtor = customElements.get("mj-energy-price-card");
  const todayIsoDate = new Date().toISOString().slice(0, 10);
  const energyStates = {
    ...nonAdminHass.states,
    "sensor.spot_price": {
      entity_id: "sensor.spot_price",
      state: "1.2",
      attributes: {
        friendly_name: "Spot",
        raw_today: [
          { start: `${todayIsoDate}T00:00:00+00:00`, value: 1.2 },
          { start: `${todayIsoDate}T01:00:00+00:00`, value: 1.4 },
        ],
      },
    },
    "number.low_threshold": {
      entity_id: "number.low_threshold",
      state: "1.5",
      attributes: { friendly_name: "Low threshold", min: 0, max: 5, step: 0.1 },
    },
  };
  const attachEnergySlots = (card) => {
    const slotMap = new Map([
      ["energy-thresholds-slot", new HTMLElement()],
      ["energy-header-left", new HTMLElement()],
      ["energy-dynamic-body", new HTMLElement()],
    ]);
    card.shadowRoot.getElementById = (id) => slotMap.get(id) || null;
    return slotMap.get("energy-thresholds-slot");
  };
  const energyNonAdmin = new EnergyCtor();
  const nonAdminThreshSlot = attachEnergySlots(energyNonAdmin);
  energyNonAdmin.setConfig({ entity: "sensor.spot_price", absolute_low_entity: "number.low_threshold" });
  energyNonAdmin.isConnected = true;
  energyNonAdmin.hass = { ...nonAdminHass, states: energyStates };
  assert.equal(
    nonAdminThreshSlot.innerHTML.includes('data-open-thresholds="true"'),
    false,
    "Non-admin energy card must hide threshold tune button"
  );
  const energyAdmin = new EnergyCtor();
  const adminThreshSlot = attachEnergySlots(energyAdmin);
  energyAdmin.setConfig({ entity: "sensor.spot_price", absolute_low_entity: "number.low_threshold" });
  energyAdmin.isConnected = true;
  energyAdmin.hass = { ...nonAdminHass, states: energyStates, user: { is_admin: true } };
  assert.equal(
    adminThreshSlot.innerHTML.includes('data-open-thresholds="true"'),
    true,
    "Admin energy card must show threshold tune button"
  );

  // 4. mj-devices-card hides /config/devices navigation affordance for non-admins.
  const DevicesCtor = customElements.get("mj-devices-card");
  const devicesCard = new DevicesCtor();
  devicesCard.setConfig({});
  devicesCard.isConnected = true;
  devicesCard.hass = nonAdminHass;
  assert.equal(
    devicesCard.shadowRoot.innerHTML.includes("mdi:chevron-right"),
    false,
    "Non-admin devices card must hide admin device-detail chevron"
  );

  // 5. mj-system-health-card suppresses /config/backup nav path for non-admins.
  const HealthCtor = customElements.get("mj-system-health-card");
  const healthCard = new HealthCtor();
  healthCard.setConfig({ mode: "attention", unavailable_min_minutes: 0 });
  healthCard.isConnected = true;
  healthCard.hass = {
    ...nonAdminHass,
    states: {
      ...nonAdminHass.states,
      "event.backup_automatic_backup": {
        entity_id: "event.backup_automatic_backup",
        state: "2026-12-29T03:00:00Z",
        attributes: { event_type: "failed", friendly_name: "Automatic backup" },
      },
    },
  };
  assert.equal(
    healthCard.shadowRoot.innerHTML.includes('data-nav-path="/config/'),
    false,
    "Non-admin system health card must not emit /config/* navigation paths"
  );

  // 6. Architectural source contracts for v2.2.0 fixes.
  const roomContextSrc = fs.readFileSync(path.join(cardsDir, "mj-room-context-card.js"), "utf8");
  assert.equal(
    roomContextSrc.includes("window.history.back()"),
    false,
    "mj-room-context-card must use createAdaptiveDialogSession instead of raw window.history.back()"
  );
  assert.equal(roomContextSrc.includes("createAdaptiveDialogSession"), true);

  const quickLauncherSrc = fs.readFileSync(path.join(cardsDir, "mj-quick-launcher-card.js"), "utf8");
  assert.equal(
    (quickLauncherSrc.match(/_containerResizeObserver\.disconnect\(/g) || []).length,
    1,
    "mj-quick-launcher-card must only disconnect _containerResizeObserver in disconnectedCallback, never in _render()"
  );

  const areaCardSrc = fs.readFileSync(path.join(cardsDir, "mj-area-card.js"), "utf8");
  assert.equal(
    areaCardSrc.includes("Math.abs(dx) >= 18 && Math.abs(dx) > Math.abs(dy) * 2.2"),
    true,
    "mj-area-card must use stricter horizontal drag axis lock"
  );
  assert.equal(
    areaCardSrc.includes("confirm.turn_off_room") && areaCardSrc.includes("confirm.turn_off_room_lights"),
    true,
    "mj-area-card hold action must include native HA confirmation"
  );

  const mediaCardSrc = fs.readFileSync(path.join(cardsDir, "mj-media-player-card.js"), "utf8");
  assert.equal(
    mediaCardSrc.includes("min-height: 56px") && mediaCardSrc.includes("width: 36px;\n          height: 36px;"),
    true,
    "mj-media-player-card idle row must match native 56px / 36px tile dimensions"
  );

  const tvPopupSrc = fs.readFileSync(path.join(cardsDir, "shared/tv_remote_popup.js"), "utf8");
  const mediaPopupSrc = fs.readFileSync(path.join(cardsDir, "shared/media_player_popup.js"), "utf8");
  assert.equal(
    tvPopupSrc.includes(".subscribeEvents(") || mediaPopupSrc.includes(".subscribeEvents("),
    false,
    "TV and media popups must use observeHomeAssistantUpdates instead of global state_changed WS subscriptions"
  );
  assert.equal(
    tvPopupSrc.includes("observeHomeAssistantUpdates(") && mediaPopupSrc.includes("observeHomeAssistantUpdates("),
    true,
    "TV and media popups must wire observeHomeAssistantUpdates"
  );

  // 7. v2.2.0-beta02 regressions: chip edit trigger CSS always loaded, zero leftover FORECAST_CACHE,
  //    2-col music card at 640px for tablets/foldables, and binary_sensor Presence collapsing.
  const badgesCard = new (customElements.get("mj-home-badges-card"))();
  badgesCard.setConfig({ badges: [{ kind: "weather", entity: "weather.home" }] });
  badgesCard.isConnected = true;
  badgesCard.hass = {
    ...nonAdminHass,
    user: { is_admin: true },
    states: {
      ...nonAdminHass.states,
      "weather.home": { entity_id: "weather.home", state: "sunny", attributes: { temperature: 20 } },
    },
  };
  assert.equal(
    badgesCard.shadowRoot.innerHTML.includes(".mj-chip-edit-trigger {"),
    true,
    "mj-home-badges-card must always include .mj-chip-edit-trigger CSS even outside Edit Mode"
  );

  const weatherSrc = fs.readFileSync(path.join(cardsDir, "mj-weather-card.js"), "utf8");
  assert.equal(
    weatherSrc.includes("FORECAST_CACHE"),
    false,
    "mj-weather-card must use getSharedWeatherForecastEntry instead of removed FORECAST_CACHE"
  );

  const musicStylesSrc = fs.readFileSync(path.join(cardsDir, "shared/music_card_styles.js"), "utf8");
  assert.equal(
    musicStylesSrc.includes("@container musiccard (min-width: 640px)"),
    true,
    "mj-music-card must switch to 2-column desktop layout at 640px for tablets and unfolded foldables"
  );

  const { collapseAggregateSensors } = await import("../src/strategy/helpers/integrations.js");
  const binaryCollapseHass = {
    entities: {
      "binary_sensor.living_presence": { entity_id: "binary_sensor.living_presence", platform: "dynamic_areas" },
      "binary_sensor.living_dark": { entity_id: "binary_sensor.living_dark", platform: "dynamic_areas" },
      "binary_sensor.presence_2_occupancy": { entity_id: "binary_sensor.presence_2_occupancy" },
      "binary_sensor.presence_2_pir": { entity_id: "binary_sensor.presence_2_pir" },
      "binary_sensor.front_door": { entity_id: "binary_sensor.front_door" },
    },
    states: {
      "binary_sensor.living_presence": {
        state: "off",
        attributes: {
          device_class: "occupancy",
          entity_id: ["binary_sensor.presence_2_occupancy", "binary_sensor.presence_2_pir"],
        },
      },
      "binary_sensor.living_dark": {
        state: "on",
        attributes: {
          entity_id: ["sensor.living_lux"],
        },
      },
      "binary_sensor.presence_2_occupancy": { state: "off", attributes: { device_class: "occupancy" } },
      "binary_sensor.presence_2_pir": { state: "off", attributes: { device_class: "motion" } },
      "binary_sensor.front_door": { state: "off", attributes: { device_class: "door" } },
    },
  };
  const collapsedBinaries = collapseAggregateSensors(
    binaryCollapseHass,
    [
      "binary_sensor.living_presence",
      "binary_sensor.presence_2_occupancy",
      "binary_sensor.presence_2_pir",
      "binary_sensor.front_door",
    ],
    { collapsed: true }
  );
  assert.deepEqual(collapsedBinaries.visibleEntityIds, [
    "binary_sensor.living_presence",
    "binary_sensor.front_door",
  ]);
  assert.equal(
    collapsedBinaries.aggregateInfoById.get("binary_sensor.living_presence")?.sourceEntityIds.length,
    2
  );
  assert.equal(
    collapsedBinaries.aggregateInfoById.has("binary_sensor.living_dark"),
    false,
    "Dark binary_sensor with sensor.* illuminance sources must not be treated as a binary aggregate"
  );

  // 8. v2.3.0 polish: Sensors aggregate titles use metric name (+ count), Dynamic Lighting Apply pill shows text,
  //    and Customize navigation icon badges center ha-icon with line-height: 0.
  const SensorsCtor = customElements.get("mj-sensors-card");
  const aggSensorsCard = new SensorsCtor();
  aggSensorsCard.setConfig({});
  aggSensorsCard._activeFilter = "all";
  const resolvedAggTitle = aggSensorsCard._resolveTileTitle(
    {
      name: "Temperature",
      deviceName: "Living room",
      areaName: "Living room",
      aggregateInfo: { sourceEntityIds: ["sensor.t1", "sensor.t2"] },
    },
    false
  );
  assert.equal(
    resolvedAggTitle,
    "Temperature · 2",
    "Sensors aggregate tiles must display metric name and source count instead of repeating the area name"
  );

  const intSettingsSrc = fs.readFileSync(path.join(cardsDir, "mj-integrations-settings-card.js"), "utf8");
  assert.equal(
    intSettingsSrc.includes('class="pill-btn" data-press-button="${escapeHtml(profile.applyNowButton)}"') &&
      intSettingsSrc.includes('translate("dl.apply", lang)'),
    true,
    "Dynamic Lighting Apply now control must render as a labeled pill button"
  );

  const navStylesSrc = fs.readFileSync(path.join(cardsDir, "shared/navbar_styles.js"), "utf8");
  assert.equal(
    navStylesSrc.includes(".nav-cust-icon-badge ha-icon"),
    true,
    "Customize navigation icon badges must flex-center ha-icon with zero line-height"
  );

  // 9. v2.4.0 Dynamic Lighting Visualizer card renders live SVG curve and comparison chips
  const DlVizCtor = customElements.get("mj-dynamic-lighting-card");
  assert.ok(DlVizCtor, "mj-dynamic-lighting-card must be registered");
  const dlCard = new DlVizCtor();
  dlCard.setConfig({ language: "da" });
  dlCard.hass = {
    language: "da",
    config: { latitude: 55.68 },
    devices: {
      dl_dev_1: { id: "dl_dev_1", name: "Dynamic lighting", model: "Dynamic Lighting" },
    },
    entities: {
      "switch.dynamic_lighting": {
        entity_id: "switch.dynamic_lighting",
        platform: "dynamic_lighting",
        device_id: "dl_dev_1",
      },
      "sensor.dl_kelvin": {
        entity_id: "sensor.dl_kelvin",
        platform: "dynamic_lighting",
        device_id: "dl_dev_1",
        translation_key: "color_temperature",
      },
      "sensor.dl_bri": {
        entity_id: "sensor.dl_bri",
        platform: "dynamic_lighting",
        device_id: "dl_dev_1",
        translation_key: "brightness",
      },
      "select.dl_mode": {
        entity_id: "select.dl_mode",
        platform: "dynamic_lighting",
        device_id: "dl_dev_1",
        entity_category: "config",
        translation_key: "calculation_mode",
      },
      "select.dl_curve": {
        entity_id: "select.dl_curve",
        platform: "dynamic_lighting",
        device_id: "dl_dev_1",
        entity_category: "config",
        translation_key: "curve_shape",
      },
    },
    states: {
      "switch.dynamic_lighting": { state: "on", attributes: {} },
      "sensor.dl_kelvin": { state: "3400", attributes: { exact_kelvin: 3400 } },
      "sensor.dl_bri": { state: "85", attributes: {} },
      "select.dl_mode": { state: "time", attributes: {} },
      "select.dl_curve": { state: "sinusoidal", attributes: {} },
    },
  };
  assert.ok(dlCard.shadowRoot.innerHTML.includes("<svg class=\"dl-svg\""));
  assert.ok(dlCard.shadowRoot.innerHTML.includes("3400 K"));
  assert.ok(dlCard.shadowRoot.innerHTML.includes("85%"));
  assert.ok(dlCard.shadowRoot.innerHTML.includes("Døgnrytmekurve"));
  // Verify equal-size .filter-chip curve buttons emit data-compare-curve and native 24h scrub slider renders
  assert.ok(dlCard.shadowRoot.innerHTML.includes('class="filter-chip active dl-curve-chip dl-curve-current"'));
  assert.ok(dlCard.shadowRoot.innerHTML.includes('data-compare-curve="sigmoid"'));
  assert.ok(dlCard.shadowRoot.innerHTML.includes('data-compare-curve="quintic"'));
  assert.ok(dlCard.shadowRoot.innerHTML.includes('id="dl-time-slider"'));
  assert.ok(dlCard.shadowRoot.innerHTML.includes("mj-seek-slider"));
  // Verify seek slider thumb renders as a direct child of .mj-slider-track (not nested in .mj-slider-fill)
  assert.ok(
    dlCard.shadowRoot.innerHTML.includes('<div class="mj-slider-rail"><div class="mj-slider-fill"></div></div><div class="mj-slider-thumb"></div>')
  );
  // Verify chart suppresses mobile tap-highlight rectangle and supports axis-locked dragging
  assert.ok(dlCard.shadowRoot.innerHTML.includes("-webkit-tap-highlight-color: transparent"));
  assert.ok(dlCard.shadowRoot.innerHTML.includes("touch-action: pan-y"));
});

test("v2.4.0-beta03: mj-popup-card hides .popup-tabs-track and .cards-grid explicitly when [hidden]", async () => {
  await import("../src/cards/mj-popup-card.js");
  const PopupCtor = customElements.get("mj-popup-card");
  const popup = new PopupCtor();
  assert.ok(popup.shadowRoot.innerHTML.includes(".popup-tabs-track[hidden]"));
  assert.ok(popup.shadowRoot.innerHTML.includes(".cards-grid[hidden]"));
});

test("v2.4.1: mj-music-card never guesses HA display name as Music Assistant username by default", async () => {
  await import("../src/cards/mj-music-card.js");
  const MusicCtor = customElements.get("mj-music-card");
  const card = new MusicCtor();
  card._config = {};
  card._hass = {
    user: { name: "Jane Doe" },
    services: {
      music_assistant: {
        get_library: { fields: { username: {} } },
        search: { fields: { username: {} } },
      },
    },
  };
  assert.equal(card._resolveMaUsername("get_library"), "");
  assert.equal(card._resolveMaUsername("search"), "");

  card._config = { username: "jane" };
  assert.equal(card._resolveMaUsername("get_library"), "jane");

  card._config = { scope_to_user: true };
  assert.equal(card._resolveMaUsername("get_library"), "Jane Doe");
});

test("v2.5.0: Smooth Edit Mode floating dock, navbar suppression, persistent edit styles, and zero-reflow morph search", async () => {
  const {
    getMorphToolbarCss,
    renderMorphSearchOverlayHtml,
  } = await import("../src/cards/shared/card_styles.js");
  const {
    setEditModeScope,
    getFloatingEditDockHtml,
    teardownFloatingEditDock,
  } = await import("../src/cards/shared/bento_editor.js");

  // 1. Zero-reflow morph toolbar CSS & overlay HTML contracts
  const morphCss = getMorphToolbarCss();
  assert.ok(morphCss.includes("min-height: 36px"));
  assert.ok(morphCss.includes("position: absolute;"));
  assert.ok(morphCss.includes("translate3d(12px, 0, 0)"));
  assert.ok(morphCss.includes(".mj-morph-filter-pill"));

  const morphHtml = renderMorphSearchOverlayHtml({
    inputId: "test-search",
    placeholder: "Search sensors...",
    value: "temp",
    activeFilterLabel: "Temperature",
    isOpen: true,
  });
  assert.ok(morphHtml.includes("data-morph-search-back"));
  assert.ok(morphHtml.includes("data-morph-clear-filter"));
  assert.ok(morphHtml.includes("Temperature"));
  assert.ok(morphHtml.includes("data-morph-search-clear"));

  // 2. All 5 search cards adopt mj-morph-toolbar without legacy search-expandable
  for (const fileName of [
    "mj-devices-card.js",
    "mj-sensors-card.js",
    "mj-automations-card.js",
    "mj-batteries-card.js",
    "mj-room-context-card.js",
  ]) {
    const cardSource = fs.readFileSync(path.join(CARDS_DIR, fileName), "utf8");
    assert.ok(
      cardSource.includes("getMorphToolbarCss") && cardSource.includes("renderMorphSearchOverlayHtml"),
      `${fileName} must use shared zero-reflow morph toolbar primitives`
    );
    assert.equal(
      cardSource.includes("getExpandablePanelCss"),
      false,
      `${fileName} must no longer use height-reflowing getExpandablePanelCss for search`
    );
  }

  // 3. Navbar suppresses bottom bar + media layer under Edit Mode while keeping desktop top bar visible
  const navbarSource = fs.readFileSync(path.join(CARDS_DIR, "mj-navbar-card.js"), "utf8");
  const navbarStylesSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "navbar_styles.js"), "utf8");
  assert.ok(navbarSource.includes("syncEditModeSuppression"));
  assert.ok(navbarSource.includes("(!isDesktop || desktopPosition === \"bottom\")"));
  assert.ok(navbarSource.includes("--mj-panel-left") && navbarSource.includes("--mj-panel-width"));
  assert.ok(navbarStylesSource.includes("#mj-navbar-nav-layer.is-edit-mode-suppressed .nav-shell:not(.desktop-top)"));
  assert.ok(navbarStylesSource.includes("translate: 0 32px;"));
  assert.ok(navbarSource.includes("currentPathname === this.lastMeasuredPathname"));

  // 4. All 3 editable cards keep persistent edit CSS and never inject/remove style[data-mj-edit-style]
  for (const fileName of [
    "mj-home-badges-card.js",
    "mj-quick-launcher-card.js",
    "mj-nav-tile-card.js",
  ]) {
    const cardSource = fs.readFileSync(path.join(CARDS_DIR, fileName), "utf8");
    assert.equal(
      cardSource.includes("data-mj-edit-style"),
      false,
      `${fileName} must not dynamically inject/remove edit <style> tags on toggle`
    );
    assert.ok(
      cardSource.includes("syncFloatingEditDock"),
      `${fileName} must mount its Edit Mode toolbar via the shared floating bottom dock`
    );
  }

  // 5. Exiting Edit Mode hides floating dock cleanly
  setEditModeScope(null);
  teardownFloatingEditDock();
  assert.equal(getFloatingEditDockHtml(), "");

  // 6. v2.5.0: Single-row desktop dock (max-content), zero-padding Top chips strip, calm WAAPI motion cadence, symmetric Persons crossfade, and preserved _wasEditMode across renders
  const editorSource =
    fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor_styles.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "bento_editor_flip.js"), "utf8");
  const badgesSource = fs.readFileSync(path.join(CARDS_DIR, "mj-home-badges-card.js"), "utf8");
  assert.ok(editorSource.includes("width: max-content;"));
  assert.ok(editorSource.includes("max-width: min(920px, calc(var(--mj-panel-width, 100vw) - 24px));"));
  assert.ok(editorSource.includes("padding: 0 !important;"));
  assert.ok(editorSource.includes("mj-edit-exit-ghost"));
  assert.ok(editorSource.includes("itemElement.animate("));
  assert.ok(editorSource.includes("durationMs = 320"));
  assert.ok(editorSource.includes("scheduleFloatingEditDockPrewarm"));
  assert.ok(editorSource.includes("primeEditModeIconCache"));
  assert.ok(editorSource.includes("syncDockThemeVars"));
  assert.ok(badgesSource.includes('entry.id === "persons"'));

  // 7. v2.5.3: mj-sensors-card mounts native trend-graph tiles directly without half-height lazy fallback swaps
  const sensorsSource = fs.readFileSync(path.join(CARDS_DIR, "mj-sensors-card.js"), "utf8");
  assert.equal(sensorsSource.includes("_tileObserver"), false);
  assert.equal(sensorsSource.includes("_pendingSlotHydrators"), false);
  assert.ok(sensorsSource.includes("SHARED_SENSOR_TILE_CACHE"));

  // Verify _wasEditMode is only reset inside disconnectedCallback (not before captureEditElementsRects in _render)
  for (const fileName of [
    "mj-quick-launcher-card.js",
    "mj-home-badges-card.js",
    "mj-nav-tile-card.js",
  ]) {
    const src = fs.readFileSync(path.join(CARDS_DIR, fileName), "utf8");
    const matches = src.match(/this\._wasEditMode = false;\s*hideFloatingEditDock\(/g) || [];
    assert.equal(
      matches.length,
      1,
      `${fileName} must only reset _wasEditMode + hideFloatingEditDock in disconnectedCallback, never at the top of _render`
    );
  }
});

test("v2.6.0: auto-detected custom entity Bento widgets (sparkline, sliders, climate, cover, lock, select) and centered fan spin CSS", async () => {
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { resolveCustomEntityCapabilities } = await import("../src/cards/shared/custom_entities.js");

  const mockHass = {
    config: { unit_system: { temperature: "°C" } },
    states: {
      "sensor.living_temp": {
        state: "21.4",
        attributes: { device_class: "temperature", state_class: "measurement", unit_of_measurement: "°C" },
      },
      "sensor.phone_battery": {
        state: "64",
        attributes: { device_class: "battery", unit_of_measurement: "%" },
      },
      "light.desk_lamp": {
        state: "on",
        attributes: { brightness: 153, supported_color_modes: ["brightness"] },
      },
      "fan.bedroom_purifier": {
        state: "on",
        attributes: { percentage: 50, percentage_step: 25, supported_features: 1, icon: "mdi:fan" },
      },
      "climate.living_room": {
        state: "heat",
        attributes: { current_temperature: 20.5, temperature: 21.5, min_temp: 10, max_temp: 28, target_temp_step: 0.5, hvac_action: "heating", supported_features: 1 },
      },
      "cover.kitchen_blind": {
        state: "open",
        attributes: { current_position: 45, supported_features: 15 },
      },
      "lock.front_door": {
        state: "unlocked",
        attributes: {},
      },
      "input_select.heating_season_mode": {
        state: "Auto",
        attributes: { options: ["Auto", "Winter", "Summer"] },
      },
    },
    entities: {},
  };

  const tempCap = resolveCustomEntityCapabilities(mockHass, { entity_id: "sensor.living_temp" }, "en");
  assert.equal(tempCap.kind, "sensor_trend");
  assert.equal(tempCap.wantsHistory, true);

  const trend2x2Html = renderBentoTileInnerHtml({
    item: {
      name: "Living temp",
      subtitle: "21.4°C",
      icon: "mdi:thermometer",
      bentoSize: "2x2",
      bentoWidget: {
        type: "custom_entity",
        entityId: "sensor.living_temp",
        stateText: "21.4°C",
        capabilities: tempCap,
        trendSeries: { points: [0.2, 0.5, 0.9], minText: "19.8°C", maxText: "22.1°C", hasVariation: true, sampleCount: 3 },
      },
    },
    accent: { fg: "#26a69a", iconBg: "rgba(38, 166, 154, 0.18)" },
  });
  assert.ok(trend2x2Html.includes("bento-trend-svg"), "2x2 numeric custom sensor must render SVG trend sparkline");
  assert.ok(trend2x2Html.includes("19.8°C") && trend2x2Html.includes("22.1°C"), "2x2 sparkline must show min/max axis");

  const battCap = resolveCustomEntityCapabilities(mockHass, { entity_id: "sensor.phone_battery" }, "en");
  assert.equal(battCap.kind, "sensor_progress");
  assert.equal(battCap.progressPercent, 64);

  const lightCap = resolveCustomEntityCapabilities(mockHass, { entity_id: "light.desk_lamp" }, "en");
  assert.equal(lightCap.kind, "light_dimmable");
  const light2x2Html = renderBentoTileInnerHtml({
    item: {
      name: "Desk lamp",
      subtitle: "60%",
      icon: "mdi:desk-lamp",
      bentoSize: "2x2",
      bentoWidget: {
        type: "custom_entity",
        entityId: "light.desk_lamp",
        stateText: "60%",
        actionKind: "toggle",
        actionLabel: "Off",
        capabilities: lightCap,
      },
    },
    accent: { fg: "#ffc107", iconBg: "rgba(255, 193, 7, 0.18)" },
  });
  assert.ok(light2x2Html.includes('data-bento-custom-slider="light.desk_lamp"'), "2x2 dimmable light must render native brightness slider");

  const climateCap = resolveCustomEntityCapabilities(mockHass, { entity_id: "climate.living_room" }, "en");
  assert.equal(climateCap.kind, "climate");
  const climate2x1Html = renderBentoTileInnerHtml({
    item: {
      name: "Living room",
      subtitle: "20.5°C",
      icon: "mdi:thermostat",
      bentoSize: "2x1",
      bentoWidget: {
        type: "custom_entity",
        entityId: "climate.living_room",
        stateText: "20.5°C",
        capabilities: climateCap,
      },
    },
    accent: { fg: "#ff9800", iconBg: "rgba(255, 152, 0, 0.18)" },
  });
  assert.ok(climate2x1Html.includes('data-bento-action="custom_climate_step"'), "2x1 custom climate tile must expose +/- temperature step actions");
  assert.ok(climate2x1Html.includes("bento-icon-flame"), "Heating custom climate tile must apply flame animation");

  const selectCap = resolveCustomEntityCapabilities(mockHass, { entity_id: "input_select.heating_season_mode" }, "en");
  assert.equal(selectCap.kind, "select");
  const select2x2Html = renderBentoTileInnerHtml({
    item: {
      name: "Heating season",
      subtitle: "Auto",
      icon: "mdi:sun-snowflake-variant",
      bentoSize: "2x2",
      bentoWidget: {
        type: "custom_entity",
        entityId: "input_select.heating_season_mode",
        stateText: "Auto",
        capabilities: selectCap,
      },
    },
    accent: { fg: "#03a9f4", iconBg: "rgba(3, 169, 244, 0.16)" },
  });
  assert.ok(select2x2Html.includes('data-bento-action="custom_select_option"'), "2x2 custom select tile must render clickable option chips");

  // Centered fan spin CSS contract across all spinning surfaces
  for (const relPath of [
    "mj-area-card.js",
    "mj-home-badges-card.js",
    "mj-nav-tile-card.js",
    "shared/bento_widgets_styles.js",
    "shared/quick_launcher_styles.js",
  ]) {
    const cssSource = fs.readFileSync(path.join(CARDS_DIR, relPath), "utf8");
    assert.ok(
      cssSource.includes("--ha-icon-display: block;") && cssSource.includes("font-size: 0;"),
      `${relPath} must force block icon display and zero font-size strut for centered rotation`
    );
  }
});

test("v2.6.0-beta02: userSizeToken overlay, Lights admin-only strips, disabled Tomorrow ripple omission, and custom entity Bento preview", async () => {
  const { renderTileEditOverlaysHtml } = await import("../src/cards/shared/bento_editor.js");
  const { generateLightsView } = await import("../src/strategy/views/secondary.js");

  // 1. Edit Mode size pill shows the saved user size even if strict packing temporarily expanded sizeToken.
  const overlayHtml = renderTileEditOverlaysHtml({
    key: "custom_entity:sensor.temp",
    label: "Temp",
    sizeToken: "2x2",
    userSizeToken: "1x2",
    isUserSized: true,
    showSizeControls: true,
    language: "en",
  });
  assert.ok(
    overlayHtml.includes("1×2") || overlayHtml.includes("1x2"),
    "Edit overlay pill must display saved userSizeToken (1×2)"
  );
  assert.ok(
    !overlayHtml.includes("2×2") && !overlayHtml.includes(">2x2<"),
    "Edit overlay pill must not show temporarily packed sizeToken"
  );

  // 2. Lights view hides Dynamic Lighting and Zones sections completely for non-admin users.
  const baseLightsHass = {
    language: "en",
    locale: { language: "en" },
    floors: { ground: { floor_id: "ground", name: "Ground" } },
    areas: { living: { area_id: "living", name: "Living room", floor_id: "ground" } },
    devices: {
      dl_dev: {
        id: "dl_dev",
        name: "Living circadian",
        identifiers: [["dynamic_lighting", "entry_dl_1"]],
      },
      zone_dev: {
        id: "zone_dev",
        name: "Open plan",
        model: "zone",
        identifiers: [["dynamic_areas", "zone_open_plan"]],
      },
    },
    entities: {
      "light.living_main": { entity_id: "light.living_main", area_id: "living" },
      "switch.living_circadian_enabled": {
        entity_id: "switch.living_circadian_enabled",
        device_id: "dl_dev",
        platform: "dynamic_lighting",
        translation_key: "enabled",
      },
      "light.open_plan_all_lights": {
        entity_id: "light.open_plan_all_lights",
        device_id: "zone_dev",
        platform: "dynamic_areas",
        translation_key: "all_lights",
      },
    },
    states: {
      "light.living_main": { state: "on", attributes: { friendly_name: "Living main" } },
      "switch.living_circadian_enabled": { state: "on", attributes: {} },
      "light.open_plan_all_lights": {
        state: "on",
        attributes: { group_role: "all", scope_type: "zone", active_lights_count: 1, total_lights_count: 1 },
      },
    },
  };
  const adminLights = generateLightsView({}, { ...baseLightsHass, user: { is_admin: true } });
  const nonAdminLights = generateLightsView({}, { ...baseLightsHass, user: { is_admin: false } });
  const adminJson = JSON.stringify(adminLights);
  const nonAdminJson = JSON.stringify(nonAdminLights);
  assert.ok(adminJson.includes("dynamic_lighting_bar"), "Admin Lights view must include Dynamic Lighting strip");
  assert.ok(adminJson.includes("zones_bar"), "Admin Lights view must include Zones strip");
  assert.ok(
    !nonAdminJson.includes("dynamic_lighting_bar"),
    "Non-admin Lights view must hide Dynamic Lighting strip"
  );
  assert.ok(!nonAdminJson.includes("zones_bar"), "Non-admin Lights view must hide Zones strip");

  // 3. mj-integrations-settings-card hides zones_bar & dynamic_lighting_bar for non-admins and renders hover styles for admins.
  const IntegrCtor = customElements.get("mj-integrations-settings-card");
  assert.ok(IntegrCtor);
  const nonAdminStrip = new IntegrCtor();
  nonAdminStrip.isConnected = true;
  nonAdminStrip.setConfig({ mode: "dynamic_lighting_bar" });
  nonAdminStrip.hass = { ...baseLightsHass, user: { is_admin: false } };
  assert.equal(nonAdminStrip.style.display, "none", "Non-admin dynamic_lighting_bar must hide itself");

  const adminStrip = new IntegrCtor();
  adminStrip.isConnected = true;
  adminStrip.setConfig({ mode: "dynamic_lighting_bar" });
  adminStrip.hass = { ...baseLightsHass, user: { is_admin: true } };
  assert.ok(
    adminStrip.shadowRoot.innerHTML.includes(".tile-icon-btn > ha-ripple, .pill-btn > ha-ripple") &&
      adminStrip.shadowRoot.innerHTML.includes(".pill-btn:focus-visible"),
    "Admin dynamic_lighting_bar must use native <ha-ripple> and inset :focus-visible rules without ad-hoc hover overrides"
  );

  // 4. Energy card disabled Tomorrow button omits <ha-ripple> to prevent unclipped circular hover artifact.
  const energySource = fs.readFileSync(path.join(CARDS_DIR, "mj-energy-price-card.js"), "utf8");
  assert.ok(
    energySource.includes('${hasTomorrow ? "<ha-ripple></ha-ripple>" : ""}'),
    "Energy card must omit <ha-ripple> when Tomorrow button is disabled"
  );

  // 5. Custom entity picker exposes live Bento preview + savable tile size controls and updates preview on tap_action.
  const pickerSource = fs.readFileSync(path.join(CARDS_DIR, "shared/custom_entity_picker.js"), "utf8");
  assert.ok(
    pickerSource.includes("renderBentoTileInnerHtml(") &&
      pickerSource.includes("data-cep-preview-size") &&
      pickerSource.includes("data-cep-tile-size") &&
      pickerSource.includes("ensureEntityHistorySparklinesCached("),
    "custom_entity_picker.js must use shared Bento renderer, sparkline cache, preview size switcher, and savable tile size"
  );
});

test("v2.7.0-beta01: To-do top-insert, drag-and-drop reorder, floating batch dock, custom entity preview & scroll, top chips pencil FLIP, and device localization", async () => {
  // 1. mj-todo-card: top-insert via todo/item/move, drag handles on page + compact, floating/sticky batch dock without add-form pop-in.
  const TodoCard = registeredElements.get("mj-todo-card");
  assert.ok(TodoCard);
  const wsCalls = [];
  const serviceCalls = [];
  let serverItems = [
    { uid: "u1", summary: "First task", status: "needs_action" },
    { uid: "u2", summary: "Second task", status: "needs_action" },
  ];
  const todoHass = {
    language: "en",
    locale: { language: "en" },
    user: { id: "usr_1", name: "Alex", is_admin: true },
    entities: {
      "todo.groceries": { entity_id: "todo.groceries", labels: [] },
      "todo.chores": { entity_id: "todo.chores", labels: [] },
    },
    states: {
      "todo.groceries": {
        state: "2",
        last_updated: "2027-01-01T10:00:00Z",
        attributes: { friendly_name: "Groceries", supported_features: 1 | 2 | 4 | 8 | 16 | 64 },
      },
      "todo.chores": {
        state: "0",
        last_updated: "2027-01-01T10:00:00Z",
        attributes: { friendly_name: "Chores", supported_features: 1 | 2 | 4 | 8 },
      },
    },
    callService: async (domain, service, data) => {
      serviceCalls.push({ domain, service, data });
      if (domain === "todo" && service === "add_item") {
        // Mimic HA local_todo appending new item at bottom of list
        serverItems = [...serverItems, { uid: "u3", summary: data.item, status: "needs_action" }];
      }
    },
    callWS: async (msg) => {
      wsCalls.push(msg);
      if (msg.type === "call_service" && msg.domain === "todo" && msg.service === "get_items") {
        return {
          response: {
            "todo.groceries": { items: serverItems },
            "todo.chores": { items: [] },
          },
        };
      }
      if (msg.type === "todo/item/move") {
        const idx = serverItems.findIndex((i) => i.uid === msg.uid);
        if (idx >= 0) {
          const [moved] = serverItems.splice(idx, 1);
          if (!msg.previous_uid) {
            serverItems.unshift(moved);
          } else {
            const prevIdx = serverItems.findIndex((i) => i.uid === msg.previous_uid);
            serverItems.splice(prevIdx + 1, 0, moved);
          }
        }
        return {};
      }
      return {};
    },
  };

  const todoPage = new TodoCard();
  todoPage.isConnected = true;
  todoPage.setConfig({ entities: ["todo.groceries", "todo.chores"], mode: "page" });
  todoPage.hass = todoHass;
  await todoPage._ensureSelectedItemsFresh(true);
  assert.ok(
    todoPage._mountEl.innerHTML.includes("data-item-drag-handle"),
    "Page mode must render drag handles when TODO_FEATURE_MOVE is supported"
  );

  // Add new item -> should move to top via todo/item/move without previous_uid
  await todoPage._handleAddItem("Fresh milk");
  const moveToTopCall = wsCalls.find((m) => m.type === "todo/item/move" && m.uid === "u3");
  assert.ok(moveToTopCall, "Adding an item on a movable list must call todo/item/move");
  assert.equal("previous_uid" in moveToTopCall, false, "Moving to top must omit previous_uid");
  assert.equal(todoPage._itemsByEntity.get("todo.groceries").active[0].uid, "u3");

  // Reorder active item -> calls todo/item/move with previous_uid
  await todoPage._handleReorderActiveItem("todo.groceries", 0, 2, "en");
  const reorderCall = wsCalls.find((m) => m.type === "todo/item/move" && m.previous_uid === "u2");
  assert.ok(reorderCall, "Reordering must persist via todo/item/move with exact previous_uid");

  // Selection mode renders sticky-top batch bar replacing the add-form slot cleanly in both page and compact modes
  todoPage._isSelectionMode = true;
  todoPage._render();
  assert.ok(
    todoPage._mountEl.innerHTML.includes("todo-batch-wrap is-sticky-top"),
    "Page mode selection must render sticky-top batch bar"
  );
  const todoSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-todo-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "todo_card_styles.js"), "utf8");
  assert.ok(
    todoSource.includes("overflow: clip;"),
    "To-do surface card must use overflow: clip so position: sticky works while preserving border-radius"
  );

  // Compact/popup mode renders drag handles, uses sticky-top batch bar, and syncs mutations across sibling views
  const todoPopup = new TodoCard();
  todoPopup.isConnected = true;
  todoPopup.setConfig({ entities: ["todo.groceries"], mode: "compact" });
  todoPopup.hass = todoHass;
  await todoPopup._ensureSelectedItemsFresh(true);
  assert.ok(
    todoPopup._mountEl.innerHTML.includes("data-item-drag-handle"),
    "Compact/popup mode must also render drag handles when TODO_FEATURE_MOVE is supported"
  );
  todoPopup._isSelectionMode = true;
  todoPopup._render();
  assert.ok(
    todoPopup._mountEl.innerHTML.includes("todo-batch-wrap is-sticky-top"),
    "Compact/popup mode selection must render sticky-top batch bar"
  );
  todoPage.disconnectedCallback();
  todoPopup.disconnectedCallback();

  // 2. custom_entity_picker: 2x2 sensor preview renders real sparkline SVG and visibility toggle preserves scroll.
  const { mountCustomEntityPicker } = await import("../src/cards/shared/custom_entity_picker.js");
  const scrollHost = document.createElement("div");
  scrollHost.className = "sheet-panel-slot";
  scrollHost.scrollTop = 240;
  const previewSlotEl = document.createElement("div");
  const ruleWrapEl = document.createElement("div");
  ruleWrapEl.hidden = true;
  const pickerContainer = document.createElement("div");
  pickerContainer.closest = (sel) => (sel === ".sheet-panel-slot" ? scrollHost : null);
  pickerContainer.querySelector = (sel) => {
    if (sel === "[data-cep-preview]") return previewSlotEl;
    if (sel === "[data-cep-rule-wrap]") return ruleWrapEl;
    return null;
  };
  scrollHost.appendChild(pickerContainer);

  const sensorHass = {
    language: "en",
    locale: { language: "en" },
    areas: { living: { area_id: "living", name: "Living room" } },
    devices: {},
    entities: { "sensor.living_temp": { entity_id: "sensor.living_temp", area_id: "living" } },
    states: {
      "sensor.living_temp": {
        entity_id: "sensor.living_temp",
        state: "21.4",
        attributes: {
          friendly_name: "Living room temperature",
          unit_of_measurement: "°C",
          device_class: "temperature",
          state_class: "measurement",
        },
      },
    },
  };
  const cleanupPicker = mountCustomEntityPicker({
    container: pickerContainer,
    hostElement: pickerContainer,
    hass: sensorHass,
    language: "en",
    mode: "right_now",
    initialEditEntityId: "sensor.living_temp",
    getExistingRecords: () => [
      { entity_id: "sensor.living_temp", name: "Temperature", color: "teal", visibility: "always" },
    ],
    getInitialTileSize: () => "2x2",
    onSaveRecord: () => {},
    onRemoveRecord: () => {},
  });
  assert.ok(
    previewSlotEl.innerHTML.includes("<svg") && previewSlotEl.innerHTML.includes("bento-2x2"),
    "Custom entity 2x2 sensor preview must render sparkline SVG graph"
  );
  assert.ok(
    pickerContainer.innerHTML.includes("data-cep-rule-wrap"),
    "Rule wrapper must remain mounted in-place for zero-jump toggling"
  );
  cleanupPicker();

  // 3. vehicle_preheat_dialog: opens native adaptive dialog cleanly with temperature stepper & presets.
  const { openVehiclePreheatDialog } = await import("../src/cards/shared/vehicle_preheat_dialog.js");
  const dialogSession = openVehiclePreheatDialog({
    hass: { language: "en", locale: { language: "en" }, states: {} },
    language: "en",
    vehicleName: "Family EV",
    vehicleKey: "ev_1",
    capabilities: {
      canPreheat: true,
      supportsTemperature: true,
      minTemp: 16,
      maxTemp: 26,
      step: 0.5,
      defaultTemp: 21,
      unit: "°C",
    },
  });
  assert.ok(dialogSession, "openVehiclePreheatDialog must return a live dialog session");
  assert.equal(typeof dialogSession.close, "function");
  dialogSession.close({ animate: false });

  // 4. mj-home-badges-card: pencil edit trigger has stable data-edit-key for FLIP animation.
  const badgesSource = fs.readFileSync(path.join(CARDS_DIR, "mj-home-badges-card.js"), "utf8");
  assert.ok(
    badgesSource.includes('data-edit-key="__edit_trigger__') &&
      badgesSource.includes('".home-chip, .mj-chip-edit-trigger"'),
    "Top chips pencil edit trigger must be included in FLIP animation selector"
  );

  // 5. mj-devices-card: applies options.localization.devices overrides.
  const DevicesCard = registeredElements.get("mj-devices-card");
  assert.ok(DevicesCard);
  const devCard = new DevicesCard();
  devCard.isConnected = true;
  devCard.setConfig({
    localization: {
      da: {
        devices: { dev_wall_1: "Stue vægkontakt" },
        areas: { living: "Stue" },
      },
    },
  });
  devCard.hass = {
    language: "da",
    locale: { language: "da" },
    user: { is_admin: true },
    floors: {},
    areas: { living: { area_id: "living", name: "Living room" } },
    devices: {
      dev_wall_1: { id: "dev_wall_1", name: "Living room wall switch", area_id: "living" },
    },
    entities: {
      "light.living_wall": { entity_id: "light.living_wall", device_id: "dev_wall_1", area_id: "living" },
    },
    states: {
      "light.living_wall": { state: "off", attributes: { friendly_name: "Wall light" } },
    },
  };
  assert.ok(
    devCard.shadowRoot.innerHTML.includes("Stue vægkontakt"),
    "mj-devices-card must apply localization.devices override"
  );
  devCard.disconnectedCallback();
});

test("v2.7.0-beta02: sticky-top To-do sync, native 42px 2x2 Bento slider, reduced-motion/theme contracts, and persistent style shells", async () => {
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { resolveCustomEntityCapabilities } = await import("../src/cards/shared/custom_entities.js");
  const { prefersReducedMotion } = await import("../src/cards/shared/ui_helpers.js");
  const { getMotionTokensCss } = await import("../src/cards/shared/card_styles.js");
  const { TODO_MUTATED_EVENT_NAME, notifyTodoItemsMutated } = await import(
    "../src/strategy/helpers/todo.js"
  );

  // 1. 2x2 custom dimmable light renders full-size native HA slider (not compact) with live KPI value attribute
  const lightHass = {
    states: {
      "light.desk_lamp": {
        state: "on",
        attributes: { brightness: 179, supported_color_modes: ["brightness"] },
      },
    },
    entities: {},
  };
  const lightCap = resolveCustomEntityCapabilities(lightHass, { entity_id: "light.desk_lamp" }, "en");
  const light2x2Html = renderBentoTileInnerHtml({
    item: {
      name: "Desk lamp",
      subtitle: "70%",
      icon: "mdi:desk-lamp",
      bentoSize: "2x2",
      bentoWidget: {
        type: "custom_entity",
        entityId: "light.desk_lamp",
        stateText: "70%",
        actionKind: "toggle",
        actionLabel: "Off",
        capabilities: lightCap,
      },
    },
    accent: { fg: "#ffc107", iconBg: "rgba(255, 193, 7, 0.18)" },
  });
  assert.ok(
    light2x2Html.includes('class="bento-kpi" data-bento-custom-slider-val="light.desk_lamp"'),
    "2x2 dimmable light must bind live slider value updates onto .bento-kpi"
  );
  assert.equal(
    light2x2Html.includes("mj-native-slider is-compact"),
    false,
    "2x2 Bento slider must use full native Home Assistant tile-feature height (not compact)"
  );
  assert.equal(
    light2x2Html.includes("bento-brightness-track"),
    false,
    "Custom light Bento tiles must not render the thin 3px brightness hairline bar"
  );

  // 2. Shared reduced-motion helper and accelerate easing token
  assert.equal(typeof prefersReducedMotion, "function");
  assert.equal(prefersReducedMotion(), false);
  assert.ok(getMotionTokensCss().includes("--mj-ease-accelerate:"));

  // 3. Cross-view To-do mutation event dispatches entity detail and invalidates sibling card digests
  let dispatchedEvent = null;
  const origDispatch = window.dispatchEvent;
  window.dispatchEvent = (event) => {
    dispatchedEvent = event;
    return true;
  };
  try {
    notifyTodoItemsMutated("todo.groceries");
  } finally {
    window.dispatchEvent = origDispatch;
  }
  assert.equal(dispatchedEvent?.type, TODO_MUTATED_EVENT_NAME);
  assert.equal(dispatchedEvent?.detail?.entityId, "todo.groceries");

  const TodoCard = registeredElements.get("mj-todo-card");
  const siblingTodo = new TodoCard();
  siblingTodo._fetchedDigestByEntity.set("todo.groceries", "2|2027-01-01T10:00:00Z");
  siblingTodo._onTodoMutated(dispatchedEvent);
  assert.equal(
    siblingTodo._fetchedDigestByEntity.has("todo.groceries"),
    false,
    "Sibling mj-todo-card must clear cached digest when TODO_MUTATED_EVENT_NAME fires"
  );

  // 4. Light/dark theme safety contracts
  const todoDialogsSource = fs.readFileSync(path.join(CARDS_DIR, "shared", "todo_dialogs.js"), "utf8");
  const weatherSource = fs.readFileSync(path.join(CARDS_DIR, "mj-weather-card.js"), "utf8");
  const batteriesSource = fs.readFileSync(path.join(CARDS_DIR, "mj-batteries-card.js"), "utf8");
  assert.equal(todoDialogsSource.includes("#1e1e1e"), false, "todo_dialogs must not hardcode dark-only #1e1e1e");
  assert.equal(weatherSource.includes("#f3d98b"), false, "mj-weather-card must not use low-contrast #f3d98b moon color");
  assert.ok(
    batteriesSource.includes("--rgb-error-color") &&
      batteriesSource.includes("--rgb-warning-color") &&
      batteriesSource.includes("--rgb-success-color"),
    "mj-batteries-card must use Home Assistant RGB theme tokens"
  );

  // 5. Persistent <style> shell adoption across migrated cards
  for (const fileName of [
    "mj-quick-launcher-card.js",
    "mj-dynamic-lighting-card.js",
    "mj-integrations-settings-card.js",
    "mj-media-player-card.js",
    "mj-tv-card.js",
    "mj-cover-card.js",
    "mj-scene-card.js",
    "mj-activity-card.js",
    "mj-system-health-card.js",
  ]) {
    const src = fs.readFileSync(path.join(CARDS_DIR, fileName), "utf8");
    assert.ok(
      src.includes("renderWithPersistentStyle("),
      `${fileName} must use renderWithPersistentStyle for persistent shadow DOM <style> shells`
    );
  }
});

test("v2.7.0-beta03: zero-jump To-do batch bar, rich task creation, bounce-free Right now completion, native Lights cards, and per-light Dynamic Lighting override controls", async () => {
  // 1. To-do batch bar height matches add-form exactly and rich creation sends due_date + description
  const TodoCard = registeredElements.get("mj-todo-card");
  const todoSource =
    fs.readFileSync(path.join(CARDS_DIR, "mj-todo-card.js"), "utf8") +
    fs.readFileSync(path.join(CARDS_DIR, "shared", "todo_card_styles.js"), "utf8");
  assert.ok(
    todoSource.includes("padding: 4px 10px;") &&
      todoSource.includes(".todo-batch-bar .todo-pill-btn") &&
      todoSource.includes("height: 34px;"),
    "To-do batch bar must match add-form 44px height (34px pills + 8px padding + 2px border) for zero vertical shift"
  );

  const serviceCalls = [];
  const wsCalls = [];
  let itemsStore = [{ uid: "u1", summary: "Existing", status: "needs_action" }];
  const richTodoHass = {
    language: "en",
    locale: { language: "en" },
    user: { id: "u", name: "Alex", is_admin: true },
    entities: { "todo.tasks": { entity_id: "todo.tasks", labels: [] } },
    states: {
      "todo.tasks": {
        state: "1",
        last_updated: "2027-01-01T12:00:00Z",
        attributes: { friendly_name: "Tasks", supported_features: 1 | 2 | 4 | 8 | 16 | 64 },
      },
    },
    callService: async (domain, service, data) => {
      serviceCalls.push({ domain, service, data });
      if (domain === "todo" && service === "add_item") {
        itemsStore = [
          ...itemsStore,
          {
            uid: "u2",
            summary: data.item,
            due: data.due_date || "",
            description: data.description || "",
            status: "needs_action",
          },
        ];
      }
    },
    callWS: async (msg) => {
      wsCalls.push(msg);
      if (msg.type === "call_service" && msg.domain === "todo" && msg.service === "get_items") {
        return { response: { "todo.tasks": { items: itemsStore } } };
      }
      if (msg.type === "todo/item/move") {
        return {};
      }
      return {};
    },
  };
  const richCard = new TodoCard();
  richCard.isConnected = true;
  richCard.setConfig({ entities: ["todo.tasks"], mode: "page" });
  richCard.hass = richTodoHass;
  await richCard._ensureSelectedItemsFresh(true);
  assert.ok(
    richCard._mountEl.innerHTML.includes('id="todo-add-details-btn"'),
    "To-do add form must render details button when list supports due dates or notes"
  );
  await richCard._handleAddItem({
    summary: "Pay invoice",
    due: "2027-01-05",
    description: "Reference #42",
  });
  const richAddCall = serviceCalls.find((c) => c.domain === "todo" && c.service === "add_item");
  assert.equal(richAddCall?.data?.item, "Pay invoice");
  assert.equal(richAddCall?.data?.due_date, "2027-01-05");
  assert.equal(richAddCall?.data?.description, "Reference #42");
  richCard.disconnectedCallback();

  // 2. Right now optimistic To-do completion tombstones the item and softInvalidation preserves preview items (zero 2x2->1x1->2x2 flash)
  const {
    clearTodoItemsCache,
    ensureTodoItemsCached,
    markTodoItemCompletedLocally,
    resolveTodoPreview,
    softInvalidateTodoItemsCache,
    unmarkTodoItemCompletedLocally,
  } = await import("../src/strategy/helpers/todo.js");
  clearTodoItemsCache();
  let staleGetItemsCount = 0;
  const staleHass = {
    states: {
      "todo.tasks": {
        state: "2",
        last_updated: "2027-01-01T12:00:00Z",
        attributes: { friendly_name: "Tasks" },
      },
    },
    callWS: async () => {
      staleGetItemsCount += 1;
      return {
        response: {
          "todo.tasks": {
            items: [
              { uid: "u1", summary: "Buy milk", status: "needs_action" },
              { uid: "u2", summary: "Walk dog", status: "needs_action" },
            ],
          },
        },
      };
    },
  };
  await new Promise((resolve) => {
    ensureTodoItemsCached(staleHass, ["todo.tasks"], { onUpdate: resolve });
  });
  assert.equal(staleGetItemsCount, 1);
  markTodoItemCompletedLocally(["todo.tasks"], "todo.tasks", "u1");
  // Subsequent ensureTodoItemsCached during the optimistic window must NOT trigger a stale bounce refetch
  ensureTodoItemsCached(staleHass, ["todo.tasks"]);
  assert.equal(staleGetItemsCount, 1, "markTodoItemCompletedLocally must not zero fetchedAtMs and trigger immediate stale bounce");
  // Soft invalidation marks cache stale while preserving itemsByEntity so tile never shrinks 2x2 -> 1x1 -> 2x2
  softInvalidateTodoItemsCache("todo.tasks");
  const afterSoftInvalidate = resolveTodoPreview(staleHass, ["todo.tasks"], { maxItems: 3 });
  assert.deepEqual(
    afterSoftInvalidate.items.map((t) => t.uid),
    ["u2"],
    "softInvalidateTodoItemsCache must preserve cached preview items while background refresh runs"
  );
  unmarkTodoItemCompletedLocally("todo.tasks", "u1");
  unmarkTodoItemCompletedLocally("todo.tasks", "Buy milk");
  clearTodoItemsCache();

  // 3. Dynamic Lighting manual overrides resolution, per-light reset service, and redesigned Lights cards
  const {
    buildManualOverridesSignature,
    resetDynamicLightingManualOverride,
    resolveDynamicLightingManualOverrides,
  } = await import("../src/cards/shared/dynamic_lighting_math.js");
  const dlCalls = [];
  const dlHass = {
    language: "en",
    locale: { language: "en" },
    user: { is_admin: true },
    areas: { kitchen: { area_id: "kitchen", name: "Kitchen" } },
    devices: {
      dl_main: {
        id: "dl_main",
        name: "Living circadian",
        identifiers: [["dynamic_lighting", "entry_dl_main"]],
      },
    },
    entities: {
      "switch.living_enabled": {
        entity_id: "switch.living_enabled",
        device_id: "dl_main",
        platform: "dynamic_lighting",
        translation_key: "enabled",
      },
      "sensor.living_manual_overrides": {
        entity_id: "sensor.living_manual_overrides",
        device_id: "dl_main",
        platform: "dynamic_lighting",
        translation_key: "manual_overrides",
      },
      "sensor.living_color_temp": {
        entity_id: "sensor.living_color_temp",
        device_id: "dl_main",
        platform: "dynamic_lighting",
        translation_key: "color_temperature",
      },
      "sensor.living_brightness": {
        entity_id: "sensor.living_brightness",
        device_id: "dl_main",
        platform: "dynamic_lighting",
        translation_key: "brightness",
      },
      "light.kitchen_spot": { entity_id: "light.kitchen_spot", area_id: "kitchen" },
      "light.kitchen_pendant": { entity_id: "light.kitchen_pendant", area_id: "kitchen" },
    },
    states: {
      "switch.living_enabled": { state: "on", attributes: {} },
      "sensor.living_color_temp": { state: "3600", attributes: {} },
      "sensor.living_brightness": { state: "78", attributes: {} },
      "sensor.living_manual_overrides": {
        state: "2",
        attributes: {
          overrides: {
            "light.kitchen_spot": { brightness: true, color: false },
            "light.kitchen_pendant": { brightness: true, color: true },
          },
        },
      },
      "light.kitchen_spot": { state: "on", attributes: { friendly_name: "Kitchen spot" } },
      "light.kitchen_pendant": { state: "on", attributes: { friendly_name: "Kitchen pendant" } },
    },
    callService: async (domain, service, data) => {
      dlCalls.push({ domain, service, data });
    },
  };

  const mockProfile = {
    deviceId: "dl_main",
    name: "Living circadian",
    manualOverridesSensor: "sensor.living_manual_overrides",
  };
  const resolvedOverrides = resolveDynamicLightingManualOverrides(dlHass, mockProfile);
  assert.equal(resolvedOverrides.length, 2);
  assert.equal(resolvedOverrides[0].entityId, "light.kitchen_pendant");
  assert.equal(resolvedOverrides[0].reasonKey, "both");
  assert.equal(resolvedOverrides[0].areaName, "Kitchen");
  assert.equal(resolvedOverrides[1].entityId, "light.kitchen_spot");
  assert.equal(resolvedOverrides[1].reasonKey, "brightness");
  assert.ok(buildManualOverridesSignature(dlHass, mockProfile).includes("light.kitchen_spot:b:on"));

  await resetDynamicLightingManualOverride(dlHass, { entityIds: ["light.kitchen_spot"] });
  assert.deepEqual(dlCalls[0], {
    domain: "dynamic_lighting",
    service: "reset_manual_control",
    data: { entity_id: ["light.kitchen_spot"], apply_after_reset: true },
  });

  // Dynamic Lighting strip uses interactive <ha-card> with full-card ripple + clickable overrides chip
  const IntegrCtor = registeredElements.get("mj-integrations-settings-card");
  const dlStrip = new IntegrCtor();
  dlStrip.isConnected = true;
  dlStrip.setConfig({ mode: "dynamic_lighting_bar" });
  dlStrip.hass = dlHass;
  assert.ok(
    dlStrip.shadowRoot.innerHTML.includes('<ha-card') &&
      dlStrip.shadowRoot.innerHTML.includes('data-open-overrides="0"') &&
      dlStrip.shadowRoot.innerHTML.includes("tile-chevron"),
    "Dynamic Lighting bar must use native interactive <ha-card>, clickable manual overrides chip, and trailing chevron"
  );
  // Manual overrides trigger opens native adaptive dialog (not cramped popover)
  const intSettingsSource = fs.readFileSync(path.join(CARDS_DIR, "mj-integrations-settings-card.js"), "utf8");
  assert.ok(
    intSettingsSource.includes("_openManualOverridesDialog(") &&
      intSettingsSource.includes("createAdaptiveDialogSession("),
    "Manual overrides must open a native adaptive dialog for full readability and reliable clicks"
  );
  dlStrip.disconnectedCallback();

  // Right now card patches unchanged sibling tiles in-place without rebuilding innerHTML
  const quickLauncherSource = fs.readFileSync(path.join(CARDS_DIR, "mj-quick-launcher-card.js"), "utf8");
  assert.ok(
    quickLauncherSource.includes("this._renderedTileSnapshots.get(desc.key) === desc.html") &&
      quickLauncherSource.includes("this._bindInnerTileControls(tileEl)"),
    "mj-quick-launcher-card must patch individual changed tiles in-place so sibling tiles never flicker"
  );

  // To-do batch bar locks pill ha-icon dimensions and avoids scale sub-pixel height snapping
  assert.ok(
    todoSource.includes(".todo-pill-btn ha-icon") &&
      todoSource.includes("width: var(--mdc-icon-size, 18px);") &&
      !todoSource.includes("scale(0.99)"),
    "To-do batch pill buttons must lock icon dimensions and avoid scale(0.99) sub-pixel height snapping"
  );

  // Dynamic Lighting Visualizer card renders inline Manual overrides section with per-light Reset + Reset all
  const DlVizCtor = registeredElements.get("mj-dynamic-lighting-card");
  const dlViz = new DlVizCtor();
  dlViz.isConnected = true;
  dlViz.setConfig({ device_id: "dl_main" });
  dlViz.hass = dlHass;
  assert.ok(
    dlViz.shadowRoot.innerHTML.includes("dl-overrides-section") &&
      dlViz.shadowRoot.innerHTML.includes('data-dl-override-reset="light.kitchen_spot"') &&
      dlViz.shadowRoot.innerHTML.includes('id="dl-override-reset-all"'),
    "mj-dynamic-lighting-card must list manually overridden lights with per-light Reset and Reset all"
  );
  dlViz.disconnectedCallback();
});

test("v2.7.0-beta06: Right now 2-stage To-do check-off animation and Blok C shared primitive deduplication", async () => {
  // 1. Right now To-do tile uses the same 2-stage checkmark pop + strikethrough + WAAPI collapse animation
  const bentoWidgetsSource = fs.readFileSync(
    path.join(CARDS_DIR, "shared", "bento_widgets_styles.js"),
    "utf8"
  );
  const quickLauncherSource = fs.readFileSync(path.join(CARDS_DIR, "mj-quick-launcher-card.js"), "utf8");
  assert.ok(
    bentoWidgetsSource.includes("@keyframes bentoTodoCheckPop") &&
      bentoWidgetsSource.includes("@keyframes bentoTodoStrikeDraw") &&
      bentoWidgetsSource.includes(".bento-todo-row.is-completing .bento-todo-row-text::after"),
    "bento_widgets.js must define 2-stage To-do checkmark pop and strikethrough draw animations"
  );
  assert.ok(
    quickLauncherSource.includes("this._completingTodoKeys") &&
      quickLauncherSource.includes('desc.key === "grid:todo_list" && this._completingTodoKeys.size > 0') &&
      quickLauncherSource.includes("createOneShotExpiryScheduler("),
    "mj-quick-launcher-card must guard completing To-do row animation and use createOneShotExpiryScheduler"
  );

  // 2. Shared helpers exported and working across ui_helpers, music_playback, and weather
  const { animateHeightReveal, getLiveHass, prefersReducedMotion } = await import(
    "../src/cards/shared/ui_helpers.js"
  );
  assert.equal(typeof animateHeightReveal, "function");
  assert.equal(typeof getLiveHass, "function");
  assert.equal(typeof prefersReducedMotion, "function");
  assert.deepEqual(getLiveHass({ ok: true }), { ok: true });

  const {
    MEDIA_FEATURES,
    doesQueueMatchPlayback,
    extractQueueItemImage,
    extractQueueItemSubtitle,
    extractQueueItemTitle,
  } = await import("../src/cards/shared/music_playback.js");
  assert.equal(MEDIA_FEATURES.GROUPING, 524288);
  assert.equal(extractQueueItemTitle({ media_item: { name: "Morning Jazz" } }), "Morning Jazz");
  assert.equal(
    extractQueueItemSubtitle({ media_item: { artists: [{ name: "Miles" }], album: { name: "Blue" } } }),
    "Miles · Blue"
  );
  assert.equal(extractQueueItemImage({ image_url: "https://example.invalid/cover.jpg" }), "https://example.invalid/cover.jpg");
  assert.equal(
    doesQueueMatchPlayback(
      { active: true, state: "playing", current_item: { name: "Morning Jazz" } },
      { isPlaying: true, mediaTitle: "Morning Jazz" }
    ),
    true
  );

  const { translateWeatherCondition } = await import("../src/strategy/helpers/weather.js");
  assert.equal(translateWeatherCondition("partlycloudy", "en"), "Partly cloudy");
  assert.equal(translateWeatherCondition("partlycloudy", "da"), "Delvist skyet");
  assert.equal(translateWeatherCondition("custom-mist", "en"), "Custom mist");
});
