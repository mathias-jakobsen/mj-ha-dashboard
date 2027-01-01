/**
 * MJ Scene Card (v13)
 * Native Home Assistant scene card that dynamically extracts each scene's real light colors
 * (RGB, HS, or Kelvin) from Home Assistant's Scene Config API and renders a refined multi-color
 * ambient gradient background with palette swatch dots.
 *
 * - Caches extracted palettes in memory & localStorage keyed by scene ID (with entity ID lookup)
 *   for instant frame-0 rendering and silent background revalidation.
 * - Never falls back to live room light colors while loading; renders a neutral surface on cold cache.
 * - Gracefully falls back for non-admin users or YAML scenes without errors.
 * - Short-tap activates scene (with visual confirmation pulse + haptic); long-press opens more-info.
 * - Native getConfigForm(), getStubConfig(), getGridOptions(), and en / da i18n.
 */

import {
  TOUCH_EDGE_SWIPE_GUARD_PX,
  isTouchInViewportEdgeZone,
} from "./shared/bento_editor.js";
import {
  getCardEnterCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import { readStorageJson, writeStorageJson } from "../strategy/helpers/storage.js";
import {
  colorDistance,
  escapeHtml,
  kelvinToRgb,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "meta.lights_count": "{count} lights",
    "meta.activated": "Activated",
    "toast.activated": "Scene activated: {name}",
    "editor.entity": "Scene entity",
    "editor.name": "Name (optional)",
    "editor.subtitle": "Subtitle (optional)",
    "editor.icon": "Icon (optional)",
  },
  da: {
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
const PALETTE_REVALIDATE_TTL_MS = 5 * 60 * 1000;
const PALETTE_MEMORY_CACHE = new Map();
const PALETTE_ENTITY_CACHE = new Map();
const PALETTE_IN_FLIGHT = new Map();
const PALETTE_REVALIDATED_SESSION = new Set();

function setBoundedCacheEntry(cacheMap, key, value, maxSize = PALETTE_MAX_STORED_SCENES) {
  if (cacheMap.has(key)) {
    cacheMap.delete(key);
  }
  cacheMap.set(key, value);
  while (cacheMap.size > maxSize) {
    const oldestKey = cacheMap.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    cacheMap.delete(oldestKey);
  }
}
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

function xyToRgb(xCoord, yCoord) {
  const x = Number(xCoord);
  const y = Number(yCoord);
  if (!Number.isFinite(x) || !Number.isFinite(y) || y <= 0) {
    return null;
  }
  const z = 1 - x - y;
  const luminanceY = 1;
  const cieX = (luminanceY / y) * x;
  const cieZ = (luminanceY / y) * z;

  let red = cieX * 1.656492 - luminanceY * 0.354851 - cieZ * 0.255038;
  let green = -cieX * 0.707196 + luminanceY * 1.655397 + cieZ * 0.036152;
  let blue = cieX * 0.051713 - luminanceY * 0.121364 + cieZ * 1.01153;

  const maxChannel = Math.max(red, green, blue);
  if (maxChannel > 1) {
    red /= maxChannel;
    green /= maxChannel;
    blue /= maxChannel;
  }

  const gammaCorrect = (channel) => {
    const clamped = Math.max(0, Math.min(1, channel));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : (1 + 0.055) * Math.pow(clamped, 1 / 2.4) - 0.055;
  };

  return [
    Math.round(gammaCorrect(red) * 255),
    Math.round(gammaCorrect(green) * 255),
    Math.round(gammaCorrect(blue) * 255),
  ];
}

function extractColorFromLightData(lightData) {
  if (!lightData || lightData.state !== "on") {
    return null;
  }
  const rgb = lightData.rgb_color;
  if (Array.isArray(rgb) && rgb.length === 3) {
    return {
      rgb: [Number(rgb[0]), Number(rgb[1]), Number(rgb[2])],
      priority: 2,
    };
  }
  const hs = lightData.hs_color;
  if (Array.isArray(hs) && hs.length === 2) {
    return {
      rgb: hsToRgb(hs[0], hs[1]),
      priority: 2,
    };
  }
  const xy = lightData.xy_color;
  if (Array.isArray(xy) && xy.length === 2) {
    const converted = xyToRgb(xy[0], xy[1]);
    if (converted) {
      return {
        rgb: converted,
        priority: 2,
      };
    }
  }
  const kelvin = lightData.color_temp_kelvin;
  if (kelvin !== undefined && kelvin !== null && kelvin !== "" && Number(kelvin) > 0) {
    return {
      rgb: kelvinToRgb(kelvin),
      priority: 1,
    };
  }
  const mireds = lightData.color_temp;
  if (mireds !== undefined && mireds !== null && mireds !== "" && Number(mireds) > 0) {
    return {
      rgb: kelvinToRgb(Math.round(1000000 / Number(mireds))),
      priority: 1,
    };
  }
  return {
    rgb: [255, 193, 7],
    priority: 0,
  };
}

function colorVibrance(rgbTuple) {
  return Math.max(rgbTuple[0], rgbTuple[1], rgbTuple[2]) - Math.min(rgbTuple[0], rgbTuple[1], rgbTuple[2]);
}

function selectDistinctPalette(rawColorEntries, maxColors = 4) {
  const normalizedEntries = rawColorEntries.map((entry) =>
    Array.isArray(entry) ? { rgb: entry, priority: 2 } : entry
  );
  const sorted = [...normalizedEntries].sort((entryA, entryB) => {
    if (entryB.priority !== entryA.priority) {
      return entryB.priority - entryA.priority;
    }
    return colorVibrance(entryB.rgb) - colorVibrance(entryA.rgb);
  });
  const picked = [];
  for (const entry of sorted) {
    if (!picked.some((existing) => colorDistance(existing, entry.rgb) < 46)) {
      picked.push(entry.rgb);
      if (picked.length >= maxColors) {
        break;
      }
    }
  }
  return picked;
}

function arePalettesEqual(paletteA, paletteB) {
  if (!Array.isArray(paletteA) || !Array.isArray(paletteB)) {
    return paletteA === paletteB;
  }
  if (paletteA.length !== paletteB.length) {
    return false;
  }
  for (let index = 0; index < paletteA.length; index += 1) {
    const colorA = paletteA[index];
    const colorB = paletteB[index];
    if (
      !Array.isArray(colorA) ||
      !Array.isArray(colorB) ||
      colorA[0] !== colorB[0] ||
      colorA[1] !== colorB[1] ||
      colorA[2] !== colorB[2]
    ) {
      return false;
    }
  }
  return true;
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
    setBoundedCacheEntry(PALETTE_MEMORY_CACHE, sceneId, entry);
    if (entry.entityId) {
      setBoundedCacheEntry(PALETTE_ENTITY_CACHE, entry.entityId, entry);
    }
    return entry;
  }
  return null;
}

function readCachedPaletteByEntity(entityId) {
  if (!entityId) {
    return null;
  }
  if (PALETTE_ENTITY_CACHE.has(entityId)) {
    return PALETTE_ENTITY_CACHE.get(entityId);
  }
  const storedMap = loadStoredPaletteMap();
  for (const [sceneId, entry] of Object.entries(storedMap)) {
    if (entry && entry.entityId === entityId && Array.isArray(entry.colors)) {
      setBoundedCacheEntry(PALETTE_MEMORY_CACHE, sceneId, entry);
      setBoundedCacheEntry(PALETTE_ENTITY_CACHE, entityId, entry);
      return entry;
    }
  }
  return null;
}

function writeCachedPalette(sceneId, payload, entityId = "") {
  const stampedPayload = {
    colors: payload.colors,
    onCount: payload.onCount,
    entityId: entityId || payload.entityId || "",
    savedAt: Date.now(),
  };
  setBoundedCacheEntry(PALETTE_MEMORY_CACHE, sceneId, stampedPayload);
  if (stampedPayload.entityId) {
    setBoundedCacheEntry(PALETTE_ENTITY_CACHE, stampedPayload.entityId, stampedPayload);
  }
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
    this._isLoadingPalette = false;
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
    this._isLoadingPalette = false;
    this._loadedSceneId = "";
    this._lastRenderSignature = "";

    if (Array.isArray(this._config.colors) && this._config.colors.length > 0) {
      this._palette = this._config.colors;
    } else {
      const entityCached = readCachedPaletteByEntity(this._config.entity);
      if (entityCached) {
        this._palette = entityCached.colors;
        this._onLightsCount = entityCached.onCount;
      }
    }

    if (this._hass) {
      this._syncPaletteWithHass();
    }
    this._render();
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._hass && this._config?.entity) {
      this._syncPaletteWithHass();
      const nextSignature = this._computeSignature();
      if (nextSignature !== this._lastRenderSignature) {
        this._render();
      }
    }
  }

  set hass(hass) {
    const isFirstHass = !this._hasInitializedHass;
    this._hass = hass;
    if (!this._config?.entity) {
      return;
    }
    if (isFirstHass) {
      this._hasInitializedHass = true;
      this._syncPaletteWithHass();
    }
    if (!this.isConnected) {
      return;
    }
    if (!this._lastRenderSignature) {
      if (!isFirstHass) {
        this._syncPaletteWithHass();
      }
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
      this._syncPaletteWithHass();
      const nextSignature = this._computeSignature();
      if (nextSignature !== this._lastRenderSignature) {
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

  _syncPaletteWithHass() {
    const hass = this._hass;
    const entityId = this._config?.entity;
    const stateObj = hass?.states?.[entityId];
    if (!stateObj) {
      return;
    }

    if (Array.isArray(this._config.colors) && this._config.colors.length > 0) {
      this._palette = this._config.colors;
      this._isLoadingPalette = false;
      return;
    }

    const sceneId = stateObj.attributes?.id;
    if (!sceneId || !entityId.startsWith("scene.") || typeof hass.callApi !== "function") {
      this._isLoadingPalette = false;
      return;
    }

    const cacheKey = String(sceneId);
    const cached = readCachedPalette(cacheKey);
    if (cached) {
      if (!cached.entityId) {
        writeCachedPalette(cacheKey, cached, entityId);
      }
      const hasPaletteChanged =
        !arePalettesEqual(this._palette, cached.colors) ||
        this._onLightsCount !== cached.onCount ||
        this._isLoadingPalette;
      this._loadedSceneId = cacheKey;
      this._palette = cached.colors;
      this._onLightsCount = cached.onCount;
      this._isLoadingPalette = false;
      if (hasPaletteChanged && this.isConnected && this._lastRenderSignature) {
        this._render();
      }
      const isStale = Date.now() - (Number(cached.savedAt) || 0) > PALETTE_REVALIDATE_TTL_MS;
      if (!PALETTE_REVALIDATED_SESSION.has(cacheKey) || isStale) {
        this._fetchScenePalette(cacheKey, entityId, { isBackgroundRevalidate: true });
      }
      return;
    }

    if (this._loadedSceneId !== cacheKey && !this._isLoadingPalette) {
      this._isLoadingPalette = true;
      this._fetchScenePalette(cacheKey, entityId, { isBackgroundRevalidate: false });
    }
  }

  async _fetchScenePalette(cacheKey, entityId, { isBackgroundRevalidate = false } = {}) {
    const hass = this._hass;
    if (!hass || typeof hass.callApi !== "function") {
      this._isLoadingPalette = false;
      return;
    }
    // Home Assistant's scene config REST endpoint requires admin privileges; skip it for
    // non-admin household members to prevent 401/403 console errors and render a clean neutral card.
    if (hass.user && hass.user.is_admin === false) {
      this._isLoadingPalette = false;
      this._loadedSceneId = cacheKey;
      this._palette = [];
      this._onLightsCount = null;
      return;
    }

    let fetchPromise = PALETTE_IN_FLIGHT.get(cacheKey);
    if (!fetchPromise) {
      fetchPromise = (async () => {
        try {
          const sceneConfig = await hass.callApi("GET", `config/scene/config/${cacheKey}`);
          const entitiesMap = sceneConfig?.entities || {};
          const extractedColors = [];
          let onLightsCount = 0;

          for (const [memberEntityId, memberData] of Object.entries(entitiesMap)) {
            if (!memberEntityId.startsWith("light.")) {
              continue;
            }
            if (memberData?.state === "on") {
              onLightsCount += 1;
              const colorEntry = extractColorFromLightData(memberData);
              if (colorEntry) {
                extractedColors.push(colorEntry);
              }
            }
          }

          const distinctColors = selectDistinctPalette(extractedColors, 4);
          const payload = {
            colors: distinctColors.length > 0 ? distinctColors : DEFAULT_FALLBACK_PALETTE,
            onCount: onLightsCount,
          };
          PALETTE_REVALIDATED_SESSION.add(cacheKey);
          writeCachedPalette(cacheKey, payload, entityId);
          return payload;
        } catch {
          // Non-admin user or YAML-only scene: silently fall back without error.
          PALETTE_REVALIDATED_SESSION.add(cacheKey);
          const existing = readCachedPalette(cacheKey);
          if (existing) {
            return existing;
          }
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
    }

    const resolved = await fetchPromise;
    if (!resolved || this._config.entity !== entityId) {
      return;
    }

    const hasChanged =
      !arePalettesEqual(this._palette, resolved.colors) ||
      this._onLightsCount !== resolved.onCount ||
      this._isLoadingPalette;

    this._loadedSceneId = cacheKey;
    this._palette = resolved.colors;
    this._onLightsCount = resolved.onCount;
    this._isLoadingPalette = false;

    if (this.isConnected && (hasChanged || !isBackgroundRevalidate)) {
      this._render();
    }
  }

  _resolvePalette() {
    if (this._palette && this._palette.length > 0) {
      return this._palette;
    }
    if (
      this._isLoadingPalette ||
      (!this._hass && this._config?.entity && this._config.entity.startsWith("scene."))
    ) {
      return null;
    }
    return DEFAULT_FALLBACK_PALETTE;
  }

  _computeSignature() {
    const language = resolveLanguage(this._config, this._hass);
    const stateObj = this._hass?.states?.[this._config.entity];
    const paletteKey = (this._palette || []).map((c) => c.join(",")).join("|");
    return `${language}|${stateObj?.attributes?.friendly_name || ""}|${stateObj?.attributes?.icon || ""}|${paletteKey}|${this._onLightsCount}|${this._isLoadingPalette ? 1 : 0}|${this._activatedFlash ? 1 : 0}`;
  }

  _activateScene() {
    if (!this._hass || !this._config.entity) {
      return;
    }
    triggerHaptic("light");
    const domain = this._config.entity.split(".")[0];
    void safeCallService(this._hass, domain === "script" ? "script" : "scene", "turn_on", {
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
    this._syncActivatedStateInPlace();

    if (this._flashTimer !== null) {
      window.clearTimeout(this._flashTimer);
    }
    this._flashTimer = window.setTimeout(() => {
      this._flashTimer = null;
      this._activatedFlash = false;
      this._syncActivatedStateInPlace();
    }, 1400);
  }

  _syncActivatedStateInPlace() {
    const surfaceEl = this.shadowRoot?.getElementById("scene-surface");
    if (!surfaceEl) {
      this._lastRenderSignature = "";
      this._render();
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const stateObj = this._hass?.states?.[this._config.entity] || null;
    const baseIcon =
      this._config.icon ||
      stateObj?.attributes?.icon ||
      (this._config.entity.startsWith("script.") ? "mdi:play-circle-outline" : "mdi:palette-outline");
    const displayIcon = this._activatedFlash ? "mdi:check" : baseIcon;
    const palette = this._resolvePalette();
    const isNeutralLoading = palette === null;
    const primaryColor = isNeutralLoading ? null : palette[0] || DEFAULT_FALLBACK_PALETTE[0];
    const borderColor = isNeutralLoading
      ? "var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)))"
      : rgba(primaryColor, this._activatedFlash ? 0.68 : 0.34);
    const iconBadgeBg = isNeutralLoading
      ? "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)"
      : rgba(primaryColor, this._activatedFlash ? 0.34 : 0.24);

    surfaceEl.classList.toggle("is-activated", Boolean(this._activatedFlash));
    surfaceEl.style.setProperty("--scene-border", borderColor);
    surfaceEl.style.setProperty("--scene-icon-bg", iconBadgeBg);

    const iconEl = this.shadowRoot.getElementById("scene-icon");
    if (iconEl) {
      iconEl.setAttribute("icon", displayIcon);
    }

    let subtitle = this._config.subtitle || "";
    if (this._activatedFlash) {
      subtitle = translate("meta.activated", language);
    } else if (!subtitle && this._onLightsCount !== null && this._onLightsCount > 0) {
      subtitle = translate("meta.lights_count", language, { count: this._onLightsCount });
    }
    const subtitleEl = this.shadowRoot.getElementById("scene-subtitle");
    if (subtitleEl) {
      subtitleEl.textContent = subtitle;
      subtitleEl.hidden = !subtitle;
    }
    if (this._hass) {
      this._lastRenderSignature = this._computeSignature();
    }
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
    const baseIcon =
      this._config.icon ||
      stateObj?.attributes?.icon ||
      (this._config.entity.startsWith("script.") ? "mdi:play-circle-outline" : "mdi:palette-outline");
    const displayIcon = this._activatedFlash ? "mdi:check" : baseIcon;

    const palette = this._resolvePalette();
    const isNeutralLoading = palette === null;
    const primaryColor = isNeutralLoading ? null : palette[0] || DEFAULT_FALLBACK_PALETTE[0];
    const ambientBg = isNeutralLoading ? "none" : buildAmbientBackground(palette);
    const borderColor = isNeutralLoading
      ? "var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)))"
      : rgba(primaryColor, this._activatedFlash ? 0.68 : 0.34);
    const rippleColor = isNeutralLoading
      ? "var(--primary-text-color)"
      : `rgb(${primaryColor[0]}, ${primaryColor[1]}, ${primaryColor[2]})`;
    const iconBadgeBg = isNeutralLoading
      ? "rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1)"
      : rgba(primaryColor, this._activatedFlash ? 0.34 : 0.24);
    const iconBadgeColor = isNeutralLoading
      ? "var(--secondary-text-color)"
      : `rgb(${primaryColor[0]}, ${primaryColor[1]}, ${primaryColor[2]})`;
    const glowRing = isNeutralLoading
      ? "rgba(var(--rgb-primary-color, 3, 169, 244), 0.42)"
      : rgba(primaryColor, 0.45);
    const glowSoft = isNeutralLoading
      ? "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)"
      : rgba(primaryColor, 0.2);

    if (this._hass) {
      this._lastRenderSignature = this._computeSignature();
    }

    let subtitle = this._config.subtitle || "";
    if (this._activatedFlash) {
      subtitle = translate("meta.activated", language);
    } else if (!subtitle && this._onLightsCount !== null && this._onLightsCount > 0) {
      subtitle = translate("meta.lights_count", language, { count: this._onLightsCount });
    }

    const swatchDotsHtml = isNeutralLoading
      ? ""
      : palette
          .slice(0, 4)
          .map(
            (rgbTuple) =>
              `<span class="swatch-dot" style="background: rgb(${rgbTuple[0]}, ${rgbTuple[1]}, ${rgbTuple[2]}); box-shadow: 0 0 6px ${rgba(rgbTuple, 0.55)};"></span>`
          )
          .join("");

    const styleMarkup = `
      <style>
        :host {
          display: block;
          height: 100%;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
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
          border-color: var(--scene-border);
          background-image: var(--scene-bg);
          transition: transform 110ms ease, border-color 240ms ease, box-shadow 260ms ease;
        }
        ha-card.is-activated {
          box-shadow: 0 0 0 1px var(--scene-glow-ring), 0 6px 18px var(--scene-glow-soft);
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
          background: var(--scene-icon-bg);
          color: var(--scene-icon-color);
          flex-shrink: 0;
          transition: background-color 220ms ease, color 220ms ease, transform 220ms var(--mj-ease-decelerate, ease-out);
        }
        ha-card.is-activated .icon-badge {
          transform: scale(1.08);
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
          transition: color 180ms ease;
        }
        .scene-subtitle[hidden] {
          display: none;
        }
        ha-card.is-activated .scene-subtitle {
          color: var(--scene-icon-color);
          font-weight: 500;
        }
        ${getReducedMotionCss()}
      </style>
    `;
    const sceneVars = `--scene-border: ${borderColor}; --scene-bg: ${ambientBg}; --mj-ripple-color: ${rippleColor}; --scene-glow-ring: ${glowRing}; --scene-glow-soft: ${glowSoft}; --scene-icon-bg: ${iconBadgeBg}; --scene-icon-color: ${iconBadgeColor};`;
    const bodyMarkup = `
      <ha-card id="scene-surface" class="${this._activatedFlash ? "is-activated" : ""}" style="${sceneVars}" role="button" tabindex="0">
        <ha-ripple></ha-ripple>
        <div class="top-row">
          <span class="icon-badge">
            <ha-icon id="scene-icon" icon="${escapeHtml(displayIcon)}"></ha-icon>
          </span>
          ${swatchDotsHtml ? `<span class="swatch-row" aria-hidden="true">${swatchDotsHtml}</span>` : ""}
        </div>
        <div class="text-block">
          <span class="scene-name">${escapeHtml(name)}</span>
          <span class="scene-subtitle" id="scene-subtitle" ${subtitle ? "" : "hidden"}>${escapeHtml(subtitle)}</span>
        </div>
      </ha-card>
    `;
    renderWithPersistentStyle(this.shadowRoot, "mj-scene-root", styleMarkup, bodyMarkup);

    const surfaceEl = this.shadowRoot.getElementById("scene-surface");
    if (!surfaceEl) {
      return;
    }

    let holdFired = false;
    let edgeSwipeIgnored = false;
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
      if (
        event.pointerType === "touch" &&
        isTouchInViewportEdgeZone(
          event.clientX,
          window.innerWidth || 0,
          TOUCH_EDGE_SWIPE_GUARD_PX
        )
      ) {
        edgeSwipeIgnored = true;
        cancelHold();
        return;
      }
      edgeSwipeIgnored = false;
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
      if (edgeSwipeIgnored) {
        edgeSwipeIgnored = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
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
