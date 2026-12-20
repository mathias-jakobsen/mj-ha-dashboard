/**
 * MJ Scene Card (v13)
 * Native Home Assistant scene card that dynamically extracts each scene's real light colors
 * (RGB, HS, or Kelvin) from Home Assistant's Scene Config API and renders a refined multi-color
 * ambient gradient background with palette swatch dots.
 *
 * - Caches extracted palettes in memory & localStorage keyed by scene ID + last_updated.
 * - Gracefully falls back for non-admin users or YAML scenes without errors.
 * - Short-tap activates scene (with visual confirmation pulse + haptic); long-press opens more-info.
 * - Native getConfigForm(), getStubConfig(), getGridOptions(), and en / da i18n.
 */

import { getNativeRippleSurfaceCss } from "./shared/card_styles.js";
import { readStorageJson, writeStorageJson } from "../strategy/helpers/storage.js";
import {
  escapeHtml,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Scene card",
    "card.description": "Native scene card with live extracted light-color gradient and palette dots.",
    "meta.lights_count": "{count} lights",
    "meta.activated": "Activated",
    "toast.activated": "Scene activated: {name}",
    "editor.entity": "Scene entity",
    "editor.name": "Name (optional)",
    "editor.subtitle": "Subtitle (optional)",
    "editor.icon": "Icon (optional)",
  },
  da: {
    "card.name": "MJ Scenekort",
    "card.description": "Scenekort i native stil med automatisk farvegradient og farvepalet fra scenens lys.",
    "meta.lights_count": "{count} lys",
    "meta.activated": "Aktiveret",
    "toast.activated": "Scene aktiveret: {name}",
    "editor.entity": "Scene-entitet",
    "editor.name": "Navn (valgfrit)",
    "editor.subtitle": "Undertitel (valgfrit)",
    "editor.icon": "Ikon (valgfrit)",
  },
};

const PALETTE_STORAGE_KEY = "mj_scene_palettes_v2";
const PALETTE_MAX_STORED_SCENES = 100;
const PALETTE_MEMORY_CACHE = new Map();
const PALETTE_IN_FLIGHT = new Map();
let cachedStoredPalettes = null;
const DEFAULT_FALLBACK_PALETTE = [
  [156, 39, 176],
  [92, 107, 192],
];

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function kelvinToRgb(kelvinValue) {
  const clamped = Math.max(1500, Math.min(8000, Number(kelvinValue) || 3000)) / 100;
  let red;
  let green;
  let blue;

  if (clamped <= 66) {
    red = 255;
    green = 99.4708025861 * Math.log(clamped) - 161.1195681661;
    blue = clamped <= 19 ? 0 : 138.5177312231 * Math.log(clamped - 10) - 305.0447927307;
  } else {
    red = 329.698727446 * Math.pow(clamped - 60, -0.1332047592);
    green = 288.1221695283 * Math.pow(clamped - 60, -0.0755148492);
    blue = 255;
  }

  return [
    Math.round(Math.max(0, Math.min(255, red))),
    Math.round(Math.max(0, Math.min(255, green))),
    Math.round(Math.max(0, Math.min(255, blue))),
  ];
}

function hsToRgb(hueDegrees, saturationPercent) {
  const h = ((Number(hueDegrees) % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, Number(saturationPercent))) / 100;
  const v = 1;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (h < 60) {
    [rPrime, gPrime, bPrime] = [c, x, 0];
  } else if (h < 120) {
    [rPrime, gPrime, bPrime] = [x, c, 0];
  } else if (h < 180) {
    [rPrime, gPrime, bPrime] = [0, c, x];
  } else if (h < 240) {
    [rPrime, gPrime, bPrime] = [0, x, c];
  } else if (h < 300) {
    [rPrime, gPrime, bPrime] = [x, 0, c];
  } else {
    [rPrime, gPrime, bPrime] = [c, 0, x];
  }

  return [
    Math.round((rPrime + m) * 255),
    Math.round((gPrime + m) * 255),
    Math.round((bPrime + m) * 255),
  ];
}

function extractColorFromLightData(lightData) {
  if (!lightData || lightData.state !== "on") {
    return null;
  }
  const rgb = lightData.rgb_color;
  if (Array.isArray(rgb) && rgb.length === 3) {
    return [Number(rgb[0]), Number(rgb[1]), Number(rgb[2])];
  }
  const hs = lightData.hs_color;
  if (Array.isArray(hs) && hs.length === 2) {
    return hsToRgb(hs[0], hs[1]);
  }
  const kelvin = lightData.color_temp_kelvin;
  if (kelvin !== undefined && kelvin !== null && !Number.isNaN(Number(kelvin))) {
    return kelvinToRgb(kelvin);
  }
  return [255, 193, 7];
}

function colorVibrance(rgbTuple) {
  return Math.max(rgbTuple[0], rgbTuple[1], rgbTuple[2]) - Math.min(rgbTuple[0], rgbTuple[1], rgbTuple[2]);
}

function colorDistance(rgbA, rgbB) {
  return Math.hypot(rgbA[0] - rgbB[0], rgbA[1] - rgbB[1], rgbA[2] - rgbB[2]);
}

function selectDistinctPalette(rawRgbList, maxColors = 4) {
  const sorted = [...rawRgbList].sort((a, b) => colorVibrance(b) - colorVibrance(a));
  const picked = [];
  for (const rgb of sorted) {
    if (!picked.some((existing) => colorDistance(existing, rgb) < 46)) {
      picked.push(rgb);
      if (picked.length >= maxColors) {
        break;
      }
    }
  }
  return picked;
}

function rgba(rgbTuple, alphaValue) {
  return `rgba(${rgbTuple[0]}, ${rgbTuple[1]}, ${rgbTuple[2]}, ${Number(alphaValue).toFixed(3)})`;
}

function buildAmbientBackground(palette) {
  const colors = palette && palette.length > 0 ? palette : DEFAULT_FALLBACK_PALETTE;
  if (colors.length === 1) {
    return `radial-gradient(circle at 18% 20%, ${rgba(colors[0], 0.28)} 0%, ${rgba(colors[0], 0.08)} 60%, transparent 100%)`;
  }
  if (colors.length === 2) {
    return [
      `radial-gradient(circle at 12% 18%, ${rgba(colors[0], 0.30)} 0%, transparent 65%)`,
      `radial-gradient(circle at 88% 82%, ${rgba(colors[1], 0.28)} 0%, transparent 65%)`,
      `linear-gradient(135deg, ${rgba(colors[0], 0.14)} 0%, ${rgba(colors[1], 0.14)} 100%)`,
    ].join(", ");
  }
  if (colors.length === 3) {
    return [
      `radial-gradient(circle at 12% 18%, ${rgba(colors[0], 0.30)} 0%, transparent 58%)`,
      `radial-gradient(circle at 88% 22%, ${rgba(colors[1], 0.26)} 0%, transparent 58%)`,
      `radial-gradient(circle at 52% 92%, ${rgba(colors[2], 0.26)} 0%, transparent 62%)`,
    ].join(", ");
  }
  return [
    `radial-gradient(circle at 10% 15%, ${rgba(colors[0], 0.30)} 0%, transparent 54%)`,
    `radial-gradient(circle at 90% 15%, ${rgba(colors[1], 0.28)} 0%, transparent 54%)`,
    `radial-gradient(circle at 88% 90%, ${rgba(colors[2], 0.26)} 0%, transparent 54%)`,
    `radial-gradient(circle at 12% 90%, ${rgba(colors[3], 0.26)} 0%, transparent 54%)`,
  ].join(", ");
}

function loadStoredPaletteMap() {
  if (cachedStoredPalettes !== null) {
    return cachedStoredPalettes;
  }
  const raw = readStorageJson(PALETTE_STORAGE_KEY, {});
  cachedStoredPalettes = raw && typeof raw === "object" ? { ...raw } : {};
  return cachedStoredPalettes;
}

function readCachedPalette(sceneId) {
  if (PALETTE_MEMORY_CACHE.has(sceneId)) {
    return PALETTE_MEMORY_CACHE.get(sceneId);
  }
  const storedMap = loadStoredPaletteMap();
  const entry = storedMap[sceneId];
  if (entry && Array.isArray(entry.colors)) {
    PALETTE_MEMORY_CACHE.set(sceneId, entry);
    return entry;
  }
  return null;
}

function writeCachedPalette(sceneId, payload) {
  const stampedPayload = {
    colors: payload.colors,
    onCount: payload.onCount,
    savedAt: Date.now(),
  };
  PALETTE_MEMORY_CACHE.set(sceneId, stampedPayload);
  const storedMap = loadStoredPaletteMap();
  storedMap[sceneId] = stampedPayload;
  const keys = Object.keys(storedMap);
  if (keys.length > PALETTE_MAX_STORED_SCENES) {
    const sortedKeys = keys.sort(
      (keyA, keyB) => (storedMap[keyB]?.savedAt || 0) - (storedMap[keyA]?.savedAt || 0)
    );
    for (const staleKey of sortedKeys.slice(PALETTE_MAX_STORED_SCENES)) {
      delete storedMap[staleKey];
    }
  }
  writeStorageJson(PALETTE_STORAGE_KEY, storedMap);
}

class MjSceneCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._palette = null;
    this._onLightsCount = null;
    this._activatedFlash = false;
    this._flashTimer = null;
    this._holdTimerId = null;
    this._lastRenderSignature = "";
    this._loadedSceneId = "";
  }

  disconnectedCallback() {
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._flashTimer !== null) {
      window.clearTimeout(this._flashTimer);
      this._flashTimer = null;
    }
    if (this._hassThrottleTimer !== null && this._hassThrottleTimer !== undefined) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: ["scene", "script"] } } },
        { name: "name", selector: { text: {} } },
        { name: "subtitle", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
      ],
      computeLabel: (schema, localize) => {
        const language = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
        return (
          translate(`editor.${schema.name}`, language) ||
          (typeof localize === "function" ? localize(schema.name) : schema.name)
        );
      },
    };
  }

  static getStubConfig(hass, entities = []) {
    const sampleScene = entities.find((entityId) => entityId.startsWith("scene.")) || "";
    return {
      entity: sampleScene,
      name: "",
      subtitle: "",
    };
  }

  setConfig(config) {
    if (!config || !config.entity) {
      throw new Error("entity is required for mj-scene-card");
    }
    this._config = {
      name: "",
      subtitle: "",
      icon: "",
      colors: null,
      ...config,
    };
    this._palette = null;
    this._onLightsCount = null;
    this._loadedSceneId = "";
    this._lastRenderSignature = "";
    this._render();
  }

  connectedCallback() {
    if (this._hass && this._config?.entity) {
      const nextSignature = this._computeSignature();
      if (nextSignature !== this._lastRenderSignature) {
        this._lastRenderSignature = nextSignature;
        this._render();
      }
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config?.entity || !this.isConnected) {
      return;
    }
    const stateObj = hass?.states?.[this._config.entity];
    const sceneId = stateObj?.attributes?.id || "";
    if (sceneId && sceneId !== this._loadedSceneId) {
      this._ensurePaletteLoaded();
    }
    if (!this._lastRenderSignature) {
      this._lastRenderSignature = this._computeSignature();
      this._render();
      return;
    }
    if (this._hassThrottleTimer !== null && this._hassThrottleTimer !== undefined) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (!this.isConnected || !this._hass || !this._config?.entity) {
        return;
      }
      const nextSignature = this._computeSignature();
      if (nextSignature !== this._lastRenderSignature) {
        this._lastRenderSignature = nextSignature;
        this._render();
      }
    }, 150);
  }

  getCardSize() {
    return 2;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 4,
      rows: 2,
      min_rows: 2,
    };
  }

  async _ensurePaletteLoaded() {
    const hass = this._hass;
    const entityId = this._config.entity;
    const stateObj = hass?.states?.[entityId];
    if (!stateObj) {
      return;
    }

    if (Array.isArray(this._config.colors) && this._config.colors.length > 0) {
      this._palette = this._config.colors;
      return;
    }

    const sceneId = stateObj.attributes?.id;
    if (!sceneId || !entityId.startsWith("scene.") || typeof hass.callApi !== "function") {
      return;
    }

    const cacheKey = String(sceneId);
    const cached = readCachedPalette(cacheKey);
    if (cached) {
      this._loadedSceneId = cacheKey;
      if (this._palette !== cached.colors || this._onLightsCount !== cached.onCount) {
        this._palette = cached.colors;
        this._onLightsCount = cached.onCount;
        this._lastRenderSignature = "";
        this._render();
      }
      return;
    }

    if (PALETTE_IN_FLIGHT.has(cacheKey)) {
      const sharedResult = await PALETTE_IN_FLIGHT.get(cacheKey);
      if (sharedResult && this.isConnected && this._config.entity === entityId) {
        this._loadedSceneId = cacheKey;
        this._palette = sharedResult.colors;
        this._onLightsCount = sharedResult.onCount;
        this._lastRenderSignature = "";
        this._render();
      }
      return;
    }

    const fetchPromise = (async () => {
      try {
        const sceneConfig = await hass.callApi("GET", `config/scene/config/${sceneId}`);
        const entitiesMap = sceneConfig?.entities || {};
        const extractedColors = [];
        let onLightsCount = 0;

        for (const [memberEntityId, memberData] of Object.entries(entitiesMap)) {
          if (!memberEntityId.startsWith("light.")) {
            continue;
          }
          if (memberData?.state === "on") {
            onLightsCount += 1;
            const rgb = extractColorFromLightData(memberData);
            if (rgb) {
              extractedColors.push(rgb);
            }
          }
        }

        const distinctColors = selectDistinctPalette(extractedColors, 4);
        const payload = {
          colors: distinctColors.length > 0 ? distinctColors : DEFAULT_FALLBACK_PALETTE,
          onCount: onLightsCount,
        };
        writeCachedPalette(cacheKey, payload);
        return payload;
      } catch {
        // Non-admin user or YAML-only scene: silently fall back without error.
        const fallbackPayload = {
          colors: DEFAULT_FALLBACK_PALETTE,
          onCount: null,
        };
        PALETTE_MEMORY_CACHE.set(cacheKey, fallbackPayload);
        return fallbackPayload;
      } finally {
        PALETTE_IN_FLIGHT.delete(cacheKey);
      }
    })();

    PALETTE_IN_FLIGHT.set(cacheKey, fetchPromise);
    const resolved = await fetchPromise;
    if (resolved && this.isConnected && this._config.entity === entityId) {
      this._loadedSceneId = cacheKey;
      this._palette = resolved.colors;
      this._onLightsCount = resolved.onCount;
      this._lastRenderSignature = "";
      this._render();
    }
  }

  _resolvePaletteFallback() {
    if (this._palette && this._palette.length > 0) {
      return this._palette;
    }
    const stateObj = this._hass?.states?.[this._config.entity];
    const memberIds = Array.isArray(stateObj?.attributes?.entity_id)
      ? stateObj.attributes.entity_id
      : [];
    const liveColors = [];
    for (const memberId of memberIds) {
      if (!memberId.startsWith("light.")) {
        continue;
      }
      const lightState = this._hass?.states?.[memberId];
      if (lightState?.state === "on") {
        const rgb = extractColorFromLightData({
          state: "on",
          rgb_color: lightState.attributes?.rgb_color,
          hs_color: lightState.attributes?.hs_color,
          color_temp_kelvin: lightState.attributes?.color_temp_kelvin,
        });
        if (rgb) {
          liveColors.push(rgb);
        }
      }
    }
    const distinctLive = selectDistinctPalette(liveColors, 4);
    return distinctLive.length > 0 ? distinctLive : DEFAULT_FALLBACK_PALETTE;
  }

  _computeSignature() {
    const language = resolveLanguage(this._config, this._hass);
    const stateObj = this._hass?.states?.[this._config.entity];
    const paletteKey = (this._palette || []).map((c) => c.join(",")).join("|");
    return `${language}|${stateObj?.attributes?.friendly_name || ""}|${stateObj?.attributes?.icon || ""}|${paletteKey}|${this._onLightsCount}|${this._activatedFlash ? 1 : 0}`;
  }

  _activateScene() {
    if (!this._hass || !this._config.entity) {
      return;
    }
    triggerHaptic("light");
    const domain = this._config.entity.split(".")[0];
    this._hass.callService(domain === "script" ? "script" : "scene", "turn_on", {
      entity_id: this._config.entity,
    });

    const language = resolveLanguage(this._config, this._hass);
    const sceneName =
      this._config.name ||
      this._hass.states?.[this._config.entity]?.attributes?.friendly_name ||
      this._config.entity;
    this.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: {
          message: translate("toast.activated", language, { name: sceneName }),
          duration: 3000,
        },
        bubbles: true,
        composed: true,
      })
    );

    this._activatedFlash = true;
    this._lastRenderSignature = "";
    this._render();

    if (this._flashTimer !== null) {
      window.clearTimeout(this._flashTimer);
    }
    this._flashTimer = window.setTimeout(() => {
      this._flashTimer = null;
      this._activatedFlash = false;
      this._lastRenderSignature = "";
      this._render();
    }, 1400);
  }

  _openMoreInfo() {
    triggerHaptic("medium");
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: this._config.entity },
        bubbles: true,
        composed: true,
      })
    );
  }

  _render() {
    if (!this.shadowRoot) {
      return;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }

    const language = resolveLanguage(this._config, this._hass);
    const stateObj = this._hass?.states?.[this._config.entity] || null;
    const name = this._config.name || stateObj?.attributes?.friendly_name || this._config.entity;
    const icon =
      this._config.icon ||
      stateObj?.attributes?.icon ||
      (this._config.entity.startsWith("script.") ? "mdi:play-circle-outline" : "mdi:palette-outline");

    const palette = this._resolvePaletteFallback();
    const primaryColor = palette[0] || DEFAULT_FALLBACK_PALETTE[0];
    const ambientBg = buildAmbientBackground(palette);
    const borderColor = rgba(primaryColor, this._activatedFlash ? 0.65 : 0.34);

    let subtitle = this._config.subtitle || "";
    if (this._activatedFlash) {
      subtitle = translate("meta.activated", language);
    } else if (!subtitle && this._onLightsCount !== null && this._onLightsCount > 0) {
      subtitle = translate("meta.lights_count", language, { count: this._onLightsCount });
    }

    const swatchDotsHtml = palette
      .slice(0, 4)
      .map(
        (rgbTuple) =>
          `<span class="swatch-dot" style="background: rgb(${rgbTuple[0]}, ${rgbTuple[1]}, ${rgbTuple[2]}); box-shadow: 0 0 6px ${rgba(rgbTuple, 0.55)};"></span>`
      )
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100%;
        }
        ha-card {
          position: relative;
          overflow: hidden;
          height: 100%;
          padding: 12px 14px;
          min-height: 112px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          border-color: ${borderColor};
          background-image: ${ambientBg};
          --mj-ripple-color: rgb(${primaryColor[0]}, ${primaryColor[1]}, ${primaryColor[2]});
          transition: transform 110ms ease, border-color 180ms ease;
        }
        ${getNativeRippleSurfaceCss("ha-card", { hoverOpacity: "0.06", pressedOpacity: "0.14", includePosition: false })}
        ha-card:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        ha-card:active {
          transform: scale(0.97);
        }
        .top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .icon-badge {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: ${rgba(primaryColor, 0.24)};
          color: rgb(${primaryColor[0]}, ${primaryColor[1]}, ${primaryColor[2]});
          flex-shrink: 0;
        }
        .icon-badge ha-icon {
          --mdc-icon-size: 19px;
        }
        .swatch-row {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 7px;
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(4px);
        }
        .swatch-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.35);
        }
        .text-block {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .scene-name {
          font-size: 14px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .scene-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.2;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      </style>
      <ha-card id="scene-surface" role="button" tabindex="0">
        <ha-ripple></ha-ripple>
        <div class="top-row">
          <span class="icon-badge">
            <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
          </span>
          <span class="swatch-row" aria-hidden="true">${swatchDotsHtml}</span>
        </div>
        <div class="text-block">
          <span class="scene-name">${escapeHtml(name)}</span>
          ${subtitle ? `<span class="scene-subtitle">${escapeHtml(subtitle)}</span>` : ""}
        </div>
      </ha-card>
    `;

    const surfaceEl = this.shadowRoot.getElementById("scene-surface");
    if (!surfaceEl) {
      return;
    }

    let holdFired = false;
    let startX = 0;
    let startY = 0;

    const cancelHold = () => {
      if (this._holdTimerId !== null) {
        window.clearTimeout(this._holdTimerId);
        this._holdTimerId = null;
      }
    };

    surfaceEl.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) {
        return;
      }
      holdFired = false;
      startX = event.clientX;
      startY = event.clientY;
      cancelHold();
      this._holdTimerId = window.setTimeout(() => {
        this._holdTimerId = null;
        holdFired = true;
        this._openMoreInfo();
      }, 520);
    });

    surfaceEl.addEventListener("pointermove", (event) => {
      if (this._holdTimerId !== null) {
        if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) {
          cancelHold();
        }
      }
    });

    surfaceEl.addEventListener("pointerup", cancelHold);
    surfaceEl.addEventListener("pointercancel", cancelHold);
    surfaceEl.addEventListener("pointerleave", cancelHold);
    surfaceEl.addEventListener("contextmenu", (event) => event.preventDefault());

    surfaceEl.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Enter" || keyEvent.key === " ") {
        keyEvent.preventDefault();
        this._activateScene();
      }
    });

    surfaceEl.addEventListener("click", (event) => {
      if (holdFired) {
        event.preventDefault();
        event.stopPropagation();
        holdFired = false;
        return;
      }
      this._activateScene();
    });
  }
}

if (!customElements.get("mj-scene-card")) {
  customElements.define("mj-scene-card", MjSceneCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-scene-card")) {
  window.customCards.push({
    type: "mj-scene-card",
    name: "MJ Scene card",
    description:
      "Native scene card with live extracted light-color gradient background and palette dots.",
    preview: true,
  });
}
