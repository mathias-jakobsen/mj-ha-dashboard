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
  createElement() {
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
  assert.equal(cardFiles.length >= 16, true, `Expected at least 16 card files, found ${cardFiles.length}`);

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
    },
  };
  const sampleEntities = Object.keys(sampleHass.states);

  for (const fileName of cardFiles) {
    const tagName = fileName.replace(/\.js$/, "");
    const CardClass = registeredElements.get(tagName);
    assert.ok(CardClass, `Expected custom element <${tagName}> to be registered`);

    if (typeof CardClass.getConfigForm === "function") {
      const configForm = CardClass.getConfigForm();
      assert.ok(configForm && Array.isArray(configForm.schema), `${tagName}.getConfigForm() must return { schema: [] }`);
      if (typeof configForm.computeLabel === "function") {
        for (const field of configForm.schema) {
          if (field && typeof field.name === "string") {
            const label = configForm.computeLabel(field, (key) => key);
            assert.equal(typeof label, "string", `${tagName}.computeLabel(${field.name}) must return a string`);
          }
        }
      }
    }

    if (typeof CardClass.getStubConfig === "function") {
      const stubConfig = CardClass.getStubConfig(sampleHass, sampleEntities);
      assert.ok(stubConfig && typeof stubConfig === "object", `${tagName}.getStubConfig() must return an object`);
    }

    const instance = new CardClass();
    if (typeof instance.getGridOptions === "function") {
      const gridOptions = instance.getGridOptions();
      assert.ok(gridOptions && typeof gridOptions === "object", `${tagName}.getGridOptions() must return an object`);
    }
  }

  assert.ok(Array.isArray(globalThis.window.customCards));
  assert.ok(globalThis.window.customCards.length >= cardFiles.length - 1);
  for (const entry of globalThis.window.customCards) {
    assert.equal(typeof entry.type, "string");
    assert.equal(typeof entry.name, "string");
    assert.equal(typeof entry.description, "string");
  }
});
