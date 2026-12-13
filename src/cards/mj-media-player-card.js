/**
 * MJ Media Player Card
 * State-aware first-party card for TVs, smart displays, receivers, and standalone media players.
 *
 * - Calm single-row card with a single Power button when off/standby/idle (zero dead controls).
 * - Rich active card matching custom:mj-music-card when on/playing/paused: resilient artwork fallback,
 *   source/app pill selector, capability-aware playback buttons, and native-matched axis-locked
 *   volume slider (with automatic same-area TV-passthrough soundbar volume inheritance).
 */

import { resolveTvAppPresentation } from "../strategy/helpers/tv_apps.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Media player card",
    "card.description": "State-aware native-style card for TVs, smart displays, and standalone media players.",
    "state.off": "Off",
    "state.standby": "Standby",
    "state.idle": "Idle",
    "state.on": "On",
    "state.playing": "Playing",
    "state.paused": "Paused",
    "state.buffering": "Buffering",
    "state.unavailable": "Unavailable",
    "state.unknown": "Unknown",
    "action.turn_on": "Turn on",
    "action.turn_off": "Turn off",
    "action.play": "Play",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Previous",
    "action.next": "Next",
    "action.mute": "Mute",
    "action.unmute": "Unmute",
    "action.volume": "Volume",
    "action.volume_down": "Volume down",
    "action.volume_up": "Volume up",
    "action.source": "Source",
    "editor.entity": "Media player entity",
    "editor.name": "Name (optional)",
    "editor.show_source_picker": "Show source selector",
  },
  da: {
    "card.name": "MJ Medieafspiller-kort",
    "card.description": "Tilstandsbevidst kort til TV, smart displays og medieafspillere.",
    "state.off": "Slukket",
    "state.standby": "Standby",
    "state.idle": "Inaktiv",
    "state.on": "Tændt",
    "state.playing": "Afspiller",
    "state.paused": "Sat på pause",
    "state.buffering": "Indlæser",
    "state.unavailable": "Utilgængelig",
    "state.unknown": "Ukendt",
    "action.turn_on": "Tænd",
    "action.turn_off": "Sluk",
    "action.play": "Afspil",
    "action.pause": "Pause",
    "action.stop": "Stop",
    "action.previous": "Forrige",
    "action.next": "Næste",
    "action.mute": "Slå lyd fra",
    "action.unmute": "Slå lyd til",
    "action.volume": "Lydstyrke",
    "action.volume_down": "Skru ned",
    "action.volume_up": "Skru op",
    "action.source": "Kilde",
    "editor.entity": "Medieafspiller-entitet",
    "editor.name": "Navn (valgfrit)",
    "editor.show_source_picker": "Vis kildevælger",
  },
};

const FEATURE_PAUSE = 1;
const FEATURE_VOLUME_SET = 4;
const FEATURE_VOLUME_MUTE = 8;
const FEATURE_PREVIOUS_TRACK = 16;
const FEATURE_NEXT_TRACK = 32;
const FEATURE_TURN_ON = 128;
const FEATURE_TURN_OFF = 256;
const FEATURE_VOLUME_STEP = 1024;
const FEATURE_SELECT_SOURCE = 2048;
const FEATURE_STOP = 4096;
const FEATURE_PLAY = 16384;

const TV_PASSTHROUGH_PATTERN =
  /^(tv|tv\s*audio|tv\s*input|tv\s*sound|hdmi(\s*\d+)?|e?arc|optical|line[- ]?in|spdif|aux|external(\s*source)?)$/i;

const FAILED_ARTWORK_URLS = new Set();

function resolveLanguage(config, hass) {
  const rawLanguage = config?.language || hass?.locale?.language || hass?.language || "en";
  return String(rawLanguage).split("-")[0].toLowerCase();
}

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

const THEME_CSS_VARS = [
  "--ha-card-background",
  "--card-background-color",
  "--primary-background-color",
  "--secondary-background-color",
  "--primary-text-color",
  "--secondary-text-color",
  "--primary-color",
  "--divider-color",
  "--ha-card-border-color",
  "--green-color",
  "--rgb-primary-text-color",
];

function normalizeComparableText(rawText) {
  return String(rawText ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9æøå]+/g, "");
}

function escapeHtml(rawText) {
  return String(rawText ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function triggerHaptic(hapticType = "light") {
  try {
    window.dispatchEvent(new CustomEvent("haptic", { detail: hapticType }));
  } catch {
    // Ignore when haptic bridge is unavailable.
  }
}

function resolveEntityAreaId(hass, entityId) {
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  let currentDeviceId = entityEntry?.device_id || null;
  const visitedDeviceIds = new Set();
  while (currentDeviceId && !visitedDeviceIds.has(currentDeviceId)) {
    visitedDeviceIds.add(currentDeviceId);
    const deviceEntry = hass?.devices?.[currentDeviceId];
    if (!deviceEntry) {
      break;
    }
    if (deviceEntry.area_id) {
      return deviceEntry.area_id;
    }
    currentDeviceId = deviceEntry.parent_device_id || deviceEntry.via_device_id || null;
  }
  return null;
}

function resolvePlayerIcon(stateObject, entityEntry, isActive) {
  const attributes = stateObject?.attributes || {};
  if (attributes.icon) {
    return attributes.icon;
  }
  const deviceClass = String(attributes.device_class || "").toLowerCase();
  if (deviceClass === "tv") {
    return isActive ? "mdi:television" : "mdi:television-off";
  }
  if (deviceClass === "receiver") {
    return "mdi:audio-video";
  }
  if (entityEntry?.platform === "cast") {
    return isActive ? "mdi:cast-connected" : "mdi:cast";
  }
  return isActive ? "mdi:speaker" : "mdi:speaker-off";
}

function findSameAreaPassthroughVolumeTarget(hass, tvEntityId) {
  const tvAreaId = resolveEntityAreaId(hass, tvEntityId);
  if (!tvAreaId || !hass?.states) {
    return null;
  }
  for (const [candidateId, candidateState] of Object.entries(hass.states)) {
    if (!candidateId.startsWith("media_player.") || candidateId === tvEntityId || !candidateState) {
      continue;
    }
    const candidateAttrs = candidateState.attributes || {};
    if (candidateAttrs.device_class === "tv") {
      continue;
    }
    if (resolveEntityAreaId(hass, candidateId) !== tvAreaId) {
      continue;
    }
    const features = Number(candidateAttrs.supported_features || 0);
    if ((features & FEATURE_VOLUME_SET) === 0) {
      continue;
    }
    const sourceText = String(candidateAttrs.source || "").trim();
    const titleText = String(candidateAttrs.media_title || candidateAttrs.app_name || "").trim();
    if (
      (sourceText && TV_PASSTHROUGH_PATTERN.test(sourceText)) ||
      (titleText && TV_PASSTHROUGH_PATTERN.test(titleText))
    ) {
      return candidateId;
    }
  }
  return null;
}

function bindAxisLockedSlider(trackElement, options = {}) {
  if (!trackElement) {
    return;
  }
  const min = Number(options.min ?? 0);
  const max = Number(options.max ?? 100);
  const disabled = Boolean(options.disabled);
  let interactionMode = "idle";
  let activePointerId = null;
  let startX = 0;
  let startY = 0;

  const valueFromClientX = (clientX) => {
    const rect = trackElement.getBoundingClientRect();
    const ratio =
      rect.width > 0
        ? Math.max(0, Math.min(1, (clientX - (rect.left + 9)) / Math.max(1, rect.width - 18)))
        : 0;
    return Math.round(min + ratio * (max - min));
  };

  const applyVisual = (rawValue) => {
    const clamped = Math.max(min, Math.min(max, Number(rawValue)));
    const ratio = max > min ? (clamped - min) / (max - min) : 0;
    const percent = ratio * 100;
    trackElement.style.setProperty("--slider-pct", `${percent.toFixed(1)}%`);
    trackElement.style.setProperty("--slider-ratio", ratio.toFixed(4));
    trackElement.setAttribute("aria-valuenow", String(clamped));
    trackElement.setAttribute("data-value", String(clamped));
    return clamped;
  };

  trackElement.addEventListener("pointerdown", (pointerEvent) => {
    if (disabled || pointerEvent.button > 0) {
      return;
    }
    pointerEvent.stopPropagation();
    activePointerId = pointerEvent.pointerId;
    startX = pointerEvent.clientX;
    startY = pointerEvent.clientY;
    if (pointerEvent.pointerType === "mouse") {
      interactionMode = "dragging";
      trackElement.classList.add("dragging");
      try {
        trackElement.setPointerCapture(pointerEvent.pointerId);
      } catch {
        // Ignore capture failures.
      }
      options.onDragStart?.();
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
    } else {
      interactionMode = "pending";
    }
  });

  trackElement.addEventListener("pointermove", (pointerEvent) => {
    if (
      pointerEvent.pointerId !== activePointerId ||
      interactionMode === "idle" ||
      interactionMode === "cancelled"
    ) {
      return;
    }
    const deltaX = pointerEvent.clientX - startX;
    const deltaY = pointerEvent.clientY - startY;
    if (interactionMode === "pending") {
      if (Math.abs(deltaY) >= 8 && Math.abs(deltaY) > Math.abs(deltaX)) {
        interactionMode = "cancelled";
        return;
      }
      if (Math.abs(deltaX) >= 8 && Math.abs(deltaX) >= Math.abs(deltaY)) {
        interactionMode = "dragging";
        trackElement.classList.add("dragging");
        try {
          trackElement.setPointerCapture(pointerEvent.pointerId);
        } catch {
          // Ignore capture failures.
        }
        options.onDragStart?.();
      } else {
        return;
      }
    }
    if (interactionMode === "dragging") {
      pointerEvent.stopPropagation();
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
    }
  });

  const endInteraction = (pointerEvent, isCancelled) => {
    if (pointerEvent.pointerId !== activePointerId) {
      return;
    }
    const previousMode = interactionMode;
    interactionMode = "idle";
    activePointerId = null;
    trackElement.classList.remove("dragging");
    if (previousMode === "dragging") {
      if (!isCancelled) {
        const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
        options.onCommit?.(nextValue);
      }
      options.onDragEnd?.();
    } else if (previousMode === "pending" && !isCancelled) {
      const nextValue = applyVisual(valueFromClientX(pointerEvent.clientX));
      options.onInput?.(nextValue);
      options.onCommit?.(nextValue);
    }
  };

  trackElement.addEventListener("pointerup", (pointerEvent) => endInteraction(pointerEvent, false));
  trackElement.addEventListener("pointercancel", (pointerEvent) =>
    endInteraction(pointerEvent, true)
  );
  trackElement.addEventListener("click", (clickEvent) => clickEvent.stopPropagation());
  trackElement.addEventListener("keydown", (keyEvent) => {
    if (disabled) {
      return;
    }
    const current = Number(trackElement.getAttribute("data-value") ?? min);
    const step = Math.max(1, Math.round((max - min) / 20));
    if (keyEvent.key === "ArrowRight" || keyEvent.key === "ArrowUp") {
      keyEvent.preventDefault();
      const next = applyVisual(current + step);
      options.onInput?.(next);
      options.onCommit?.(next);
    } else if (keyEvent.key === "ArrowLeft" || keyEvent.key === "ArrowDown") {
      keyEvent.preventDefault();
      const next = applyVisual(current - step);
      options.onInput?.(next);
      options.onCommit?.(next);
    }
  });
}

class MjMediaPlayerCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastRenderSignature = "";
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
    this._volumeCommitTimer = null;
    this._sourceMenuPortal = null;
    this._boundMenuKeyDown = (keyEvent) => {
      if (keyEvent.key === "Escape") {
        this._closeSourceMenu();
      }
    };
    this._boundMenuResize = () => this._closeSourceMenu();
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "media_player" } } },
        { name: "name", selector: { text: {} } },
        { name: "show_source_picker", selector: { boolean: {} } },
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
    const samplePlayer = entities.find((entityId) => entityId.startsWith("media_player.")) || "";
    return {
      entity: samplePlayer,
      name: "",
      show_source_picker: true,
    };
  }

  setConfig(config) {
    if (!config || !config.entity) {
      throw new Error("entity is required for mj-media-player-card");
    }
    this._config = {
      name: "",
      show_source_picker: true,
      ...config,
    };
    this._lastRenderSignature = "";
    this._render();
  }

  connectedCallback() {
    if (this._config?.entity && this._hass) {
      this._render();
    }
  }

  disconnectedCallback() {
    this._closeSourceMenu();
    if (this._volumeCommitTimer !== null) {
      window.clearTimeout(this._volumeCommitTimer);
      this._volumeCommitTimer = null;
    }
    this._isDraggingVolume = false;
    this._hasPendingRender = false;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config?.entity) {
      return;
    }
    if (this._isDraggingVolume) {
      this._hasPendingRender = true;
      return;
    }
    const nextSignature = this._computeSignature();
    if (nextSignature !== this._lastRenderSignature) {
      this._lastRenderSignature = nextSignature;
      this._render();
    }
  }

  getCardSize() {
    const stateValue = this._hass?.states?.[this._config?.entity]?.state || "off";
    return ["on", "playing", "paused", "buffering"].includes(stateValue) ? 3 : 1;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 6,
      rows: "auto",
    };
  }

  _collectSnapshot() {
    const hass = this._hass;
    const config = this._config;
    const language = resolveLanguage(config, hass);
    const entityId = config.entity;
    const stateObject = hass?.states?.[entityId] || null;
    const entityEntry = hass?.entities?.[entityId] || null;
    const attributes = stateObject?.attributes || {};
    const rawState = String(stateObject?.state || "unavailable").toLowerCase();

    const isUnavailable = rawState === "unavailable" || rawState === "unknown";
    const isPlaying = rawState === "playing";
    const isPaused = rawState === "paused";
    const isBuffering = rawState === "buffering";
    const isActive = isPlaying || isPaused || isBuffering || rawState === "on";
    const isTv = String(attributes.device_class || "").toLowerCase() === "tv";

    const features = Number(attributes.supported_features || 0);
    const supportsTurnOn = (features & FEATURE_TURN_ON) !== 0;
    const supportsTurnOff = (features & FEATURE_TURN_OFF) !== 0;
    const supportsPlay = (features & FEATURE_PLAY) !== 0;
    const supportsPause = (features & FEATURE_PAUSE) !== 0;
    const supportsStop = (features & FEATURE_STOP) !== 0;
    const supportsPrevious = (features & FEATURE_PREVIOUS_TRACK) !== 0;
    const supportsNext = (features & FEATURE_NEXT_TRACK) !== 0;
    const supportsSelectSource = (features & FEATURE_SELECT_SOURCE) !== 0;

    let volumeEntityId = entityId;
    let volumeStateObject = stateObject;
    let volumeFeatures = features;
    if (isActive && isTv) {
      const passthroughTargetId = findSameAreaPassthroughVolumeTarget(hass, entityId);
      if (passthroughTargetId && hass?.states?.[passthroughTargetId]) {
        volumeEntityId = passthroughTargetId;
        volumeStateObject = hass.states[passthroughTargetId];
        volumeFeatures = Number(volumeStateObject.attributes?.supported_features || 0);
      }
    }

    const volumeAttributes = volumeStateObject?.attributes || {};
    const supportsVolumeSet = (volumeFeatures & FEATURE_VOLUME_SET) !== 0;
    const supportsVolumeStep = (volumeFeatures & FEATURE_VOLUME_STEP) !== 0;
    const supportsVolumeMute = (volumeFeatures & FEATURE_VOLUME_MUTE) !== 0;
    const rawVolume = Number(volumeAttributes.volume_level);
    const hasNumericVolume =
      volumeAttributes.volume_level !== undefined &&
      volumeAttributes.volume_level !== null &&
      !Number.isNaN(rawVolume);
    const volumePercent = hasNumericVolume ? Math.max(0, Math.min(100, Math.round(rawVolume * 100))) : 0;
    const isMuted = Boolean(volumeAttributes.is_volume_muted);

    const rawMediaTitle = String(attributes.media_title || "").trim();
    const rawAppName = String(attributes.app_name || "").trim();
    const rawCurrentSource = String(attributes.source || "").trim();
    const titlePresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawMediaTitle)
      : { name: rawMediaTitle, icon: null };
    const appPresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawAppName)
      : { name: rawAppName, icon: null };
    const sourcePresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawCurrentSource)
      : { name: rawCurrentSource, icon: null };

    const displayName = config.name || attributes.friendly_name || entityId;
    const baseIcon = resolvePlayerIcon(stateObject, entityEntry, isActive);
    const icon =
      isActive && !attributes.icon
        ? titlePresentation.icon || appPresentation.icon || sourcePresentation.icon || baseIcon
        : baseIcon;
    const stateLabel = translate(`state.${rawState}`, language);

    const rawPicture =
      attributes.entity_picture_local ||
      attributes.entity_picture ||
      (isTv ? titlePresentation.pictureUrl || appPresentation.pictureUrl || sourcePresentation.pictureUrl || "" : "");
    const cleanPicture = String(rawPicture || "").trim();
    const pictureUrl =
      cleanPicture && cleanPicture.toLowerCase() !== "none" && !FAILED_ARTWORK_URLS.has(cleanPicture)
        ? cleanPicture
        : "";

    const mediaTitle = titlePresentation.name || rawMediaTitle;
    const mediaArtist = String(
      attributes.media_artist || attributes.media_series_title || attributes.media_album_name || ""
    ).trim();
    const appName = appPresentation.name || rawAppName;
    const currentSource = rawCurrentSource;
    const currentSourceLabel = sourcePresentation.name || rawCurrentSource;
    const sourceList = Array.isArray(attributes.source_list)
      ? attributes.source_list.filter((item) => typeof item === "string" && item.trim())
      : [];

    const canControlPlayback = supportsPlay || supportsPause || supportsStop;
    const showSourcePicker =
      config.show_source_picker !== false && supportsSelectSource && sourceList.length > 0;

    const normalizedTitle = normalizeComparableText(mediaTitle);
    const normalizedArtist = normalizeComparableText(mediaArtist);
    const normalizedApp = normalizeComparableText(appName);
    const normalizedSource = normalizeComparableText(currentSourceLabel);
    const normalizedDisplayName = normalizeComparableText(displayName);

    const isTitleSameAsSourceOrApp =
      !normalizedTitle ||
      (normalizedSource && normalizedTitle === normalizedSource) ||
      (normalizedApp && normalizedTitle === normalizedApp) ||
      (normalizedDisplayName && normalizedTitle === normalizedDisplayName);

    // Only show a subtle status chip for playback state (never repeat the source name already shown in the picker).
    const activeBadge =
      isPlaying || isPaused || isBuffering
        ? stateLabel
        : !showSourcePicker && currentSourceLabel && normalizedSource !== normalizedDisplayName
          ? currentSourceLabel
          : "";

    let primaryLine = "";
    let secondaryLine = "";

    if (!isTitleSameAsSourceOrApp) {
      primaryLine = mediaTitle;
      const secondaryParts = [];
      if (mediaArtist && normalizedArtist !== normalizedTitle) {
        secondaryParts.push(mediaArtist);
      }
      if (
        !showSourcePicker &&
        appName &&
        normalizedApp !== normalizedTitle &&
        normalizedApp !== normalizedArtist
      ) {
        secondaryParts.push(appName);
      } else if (
        !showSourcePicker &&
        currentSourceLabel &&
        normalizedSource !== normalizedTitle &&
        normalizedSource !== normalizedArtist
      ) {
        secondaryParts.push(currentSourceLabel);
      }
      secondaryLine = secondaryParts.join(" · ");
    } else if (showSourcePicker) {
      // Source picker pill already displays the active app/input; keep header calm with a single status line.
      primaryLine = "";
      secondaryLine = activeBadge ? "" : stateLabel;
    } else {
      primaryLine = currentSourceLabel || appName || "";
      secondaryLine = primaryLine && primaryLine !== stateLabel ? stateLabel : !primaryLine ? stateLabel : "";
    }

    return {
      language,
      entityId,
      isTv,
      displayName,
      icon,
      rawState,
      stateLabel,
      isUnavailable,
      isActive,
      isPlaying,
      isPaused,
      isBuffering,
      pictureUrl,
      activeBadge,
      primaryLine,
      secondaryLine,
      supportsTurnOn,
      supportsTurnOff,
      supportsPlay,
      supportsPause,
      supportsStop,
      supportsPrevious,
      supportsNext,
      canControlPlayback,
      showSourcePicker,
      currentSource,
      currentSourceLabel,
      sourceList,
      volumeEntityId,
      supportsVolumeSet,
      supportsVolumeStep,
      supportsVolumeMute,
      hasNumericVolume,
      volumePercent,
      isMuted,
    };
  }

  _computeSignature() {
    const snap = this._collectSnapshot();
    return [
      snap.language,
      snap.displayName,
      snap.icon,
      snap.rawState,
      snap.pictureUrl,
      snap.activeBadge,
      snap.primaryLine,
      snap.secondaryLine,
      snap.supportsTurnOn ? 1 : 0,
      snap.supportsTurnOff ? 1 : 0,
      snap.canControlPlayback ? 1 : 0,
      snap.supportsPrevious ? 1 : 0,
      snap.supportsNext ? 1 : 0,
      snap.showSourcePicker ? 1 : 0,
      snap.currentSource,
      snap.sourceList.join(","),
      snap.volumeEntityId,
      snap.supportsVolumeSet ? 1 : 0,
      snap.supportsVolumeStep ? 1 : 0,
      snap.supportsVolumeMute ? 1 : 0,
      snap.hasNumericVolume ? snap.volumePercent : -1,
      snap.isMuted ? 1 : 0,
    ].join("|");
  }

  _closeSourceMenu() {
    window.removeEventListener("keydown", this._boundMenuKeyDown);
    window.removeEventListener("resize", this._boundMenuResize);
    window.removeEventListener("location-changed", this._boundMenuResize);
    if (this._sourceMenuPortal) {
      if (this._sourceMenuPortal.parentNode) {
        this._sourceMenuPortal.parentNode.removeChild(this._sourceMenuPortal);
      }
      this._sourceMenuPortal = null;
    }
    const triggerButton = this.shadowRoot?.getElementById("source-trigger-btn");
    if (triggerButton) {
      triggerButton.classList.remove("is-open");
      triggerButton.setAttribute("aria-expanded", "false");
    }
  }

  _openSourceMenu(triggerElement, snap) {
    this._closeSourceMenu();
    if (!triggerElement || !Array.isArray(snap.sourceList) || snap.sourceList.length === 0) {
      return;
    }

    triggerElement.classList.add("is-open");
    triggerElement.setAttribute("aria-expanded", "true");

    const portalElement = document.createElement("div");
    portalElement.style.cssText = "position:fixed;inset:0;z-index:20;pointer-events:auto;";

    try {
      const hostComputed = window.getComputedStyle(this);
      const haRoot = document.querySelector("home-assistant");
      const haComputed = haRoot ? window.getComputedStyle(haRoot) : null;
      const rootComputed = document.documentElement
        ? window.getComputedStyle(document.documentElement)
        : null;
      for (const cssVar of THEME_CSS_VARS) {
        const resolvedValue =
          hostComputed?.getPropertyValue(cssVar)?.trim() ||
          haComputed?.getPropertyValue(cssVar)?.trim() ||
          rootComputed?.getPropertyValue(cssVar)?.trim() ||
          "";
        if (resolvedValue) {
          portalElement.style.setProperty(cssVar, resolvedValue);
        }
      }
    } catch {
      // Ignore computed style errors.
    }

    const triggerRect = triggerElement.getBoundingClientRect();
    const menuWidth = Math.max(200, Math.min(270, Math.round(triggerRect.width + 48)));
    const estimatedHeight = Math.min(288, snap.sourceList.length * 42 + 16);
    const spaceBelow = window.innerHeight - triggerRect.bottom - 16;
    const spaceAbove = triggerRect.top - 16;
    const shouldOpenUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const clampedLeft = Math.max(
      12,
      Math.min(window.innerWidth - menuWidth - 12, Math.round(triggerRect.right - menuWidth))
    );
    const positionCss = shouldOpenUpward
      ? `left:${clampedLeft}px;bottom:${Math.max(12, Math.round(window.innerHeight - triggerRect.top + 6))}px;width:${menuWidth}px;`
      : `left:${clampedLeft}px;top:${Math.max(12, Math.round(triggerRect.bottom + 6))}px;width:${menuWidth}px;`;

    const shadow = portalElement.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        :host {
          all: initial;
          font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
        }
        .menu-backdrop {
          position: fixed;
          inset: 0;
          background: transparent;
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }
        .source-menu {
          position: fixed;
          box-sizing: border-box;
          max-height: 288px;
          overflow-y: auto;
          padding: 6px;
          border-radius: 16px;
          background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 96%, transparent);
          -webkit-backdrop-filter: blur(20px);
          backdrop-filter: blur(20px);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
          display: flex;
          flex-direction: column;
          gap: 3px;
          transform-origin: ${shouldOpenUpward ? "bottom right" : "top right"};
          animation: mjSourceMenuIn 160ms cubic-bezier(0.2, 0.9, 0.3, 1);
        }
        @keyframes mjSourceMenuIn {
          from {
            opacity: 0;
            transform: scale(0.94) translateY(${shouldOpenUpward ? "6px" : "-6px"});
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .source-option {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.25;
          text-align: left;
          width: 100%;
          min-height: 38px;
          padding: 8px 10px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease;
        }
        .source-option:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        }
        .source-option.is-selected {
          background: rgba(76, 175, 80, 0.15);
          color: var(--green-color, #4caf50);
          font-weight: 600;
        }
        .source-option-label {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .source-option ha-icon {
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
      </style>
      <div class="menu-backdrop" id="menu-backdrop" aria-hidden="true"></div>
      <div class="source-menu" role="listbox" style="${positionCss}" aria-label="${escapeHtml(translate("action.source", snap.language))}">
        ${snap.sourceList
          .map((sourceName) => {
            const isSelected = sourceName === snap.currentSource;
            const mapped = snap.isTv
              ? resolveTvAppPresentation(this._hass, snap.entityId, sourceName)
              : { name: sourceName, icon: null };
            const optionLabel = mapped.name || sourceName;
            return `
              <button
                type="button"
                role="option"
                aria-selected="${isSelected ? "true" : "false"}"
                class="source-option ${isSelected ? "is-selected" : ""}"
                data-source="${escapeHtml(sourceName)}"
              >
                <span class="source-option-label">${escapeHtml(optionLabel)}</span>
                ${isSelected ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    shadow.getElementById("menu-backdrop")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      this._closeSourceMenu();
    });

    shadow.querySelectorAll(".source-option").forEach((optionButton) => {
      optionButton.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const selectedSource = optionButton.getAttribute("data-source");
        this._closeSourceMenu();
        if (!selectedSource || selectedSource === snap.currentSource) {
          return;
        }
        triggerHaptic("selection");
        this._hass?.callService("media_player", "select_source", {
          entity_id: snap.entityId,
          source: selectedSource,
        });
      });
    });

    document.body.appendChild(portalElement);
    this._sourceMenuPortal = portalElement;
    window.addEventListener("keydown", this._boundMenuKeyDown);
    window.addEventListener("resize", this._boundMenuResize);
    window.addEventListener("location-changed", this._boundMenuResize);
  }

  _openMoreInfo() {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: this._config.entity },
        bubbles: true,
        composed: true,
      })
    );
  }

  _render() {
    if (!this.shadowRoot || !this._config?.entity) {
      return;
    }

    const snap = this._collectSnapshot();
    const volumeIcon = snap.isMuted
      ? "mdi:volume-off"
      : snap.volumePercent <= 35
        ? "mdi:volume-low"
        : snap.volumePercent <= 70
          ? "mdi:volume-medium"
          : "mdi:volume-high";

    const playbackButtonIcon = snap.isPlaying
      ? snap.supportsPause
        ? "mdi:pause"
        : "mdi:stop"
      : "mdi:play";
    const playbackButtonLabel = snap.isPlaying
      ? snap.supportsPause
        ? translate("action.pause", snap.language)
        : translate("action.stop", snap.language)
      : translate("action.play", snap.language);

    const cardBodyHtml = !snap.isActive
      ? `
        <div class="idle-row" id="player-header" role="button" tabindex="0" aria-label="${escapeHtml(snap.displayName)}">
          <span class="idle-icon ${snap.isUnavailable ? "is-unavailable" : ""}">
            <ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon>
          </span>
          <div class="idle-meta">
            <span class="player-name">${escapeHtml(snap.displayName)}</span>
            <span class="player-state">${escapeHtml(snap.stateLabel)}</span>
          </div>
          ${
            snap.supportsTurnOn && !snap.isUnavailable
              ? `
                <button
                  type="button"
                  class="icon-btn power-on-btn"
                  id="power-on-btn"
                  aria-label="${escapeHtml(translate("action.turn_on", snap.language))}"
                  title="${escapeHtml(translate("action.turn_on", snap.language))}"
                >
                  <ha-icon icon="mdi:power"></ha-icon>
                </button>
              `
              : ""
          }
        </div>
      `
      : `
        <div class="active-header" id="player-header" role="button" tabindex="0" aria-label="${escapeHtml(snap.displayName)}">
          <span class="art-slot" id="art-slot">
            ${
              snap.pictureUrl
                ? `<img class="art-img" id="art-img" src="${escapeHtml(snap.pictureUrl)}" alt="" />`
                : `<span class="active-icon"><ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon></span>`
            }
          </span>
          <div class="active-meta">
            <div class="active-title-row">
              <span class="player-name">${escapeHtml(snap.displayName)}</span>
              ${
                snap.activeBadge
                  ? `<span class="state-chip ${snap.isPlaying ? "is-playing" : ""}">${escapeHtml(snap.activeBadge)}</span>`
                  : ""
              }
            </div>
            ${
              snap.primaryLine
                ? `<span class="media-primary">${escapeHtml(snap.primaryLine)}</span>`
                : ""
            }
            ${
              snap.secondaryLine
                ? `<span class="media-secondary">${escapeHtml(snap.secondaryLine)}</span>`
                : ""
            }
          </div>
          ${
            snap.supportsTurnOff
              ? `
                <button
                  type="button"
                  class="icon-btn power-off-btn"
                  id="power-off-btn"
                  aria-label="${escapeHtml(translate("action.turn_off", snap.language))}"
                  title="${escapeHtml(translate("action.turn_off", snap.language))}"
                >
                  <ha-icon icon="mdi:power"></ha-icon>
                </button>
              `
              : ""
          }
        </div>
        ${
          snap.canControlPlayback || snap.showSourcePicker
            ? `
              <div class="controls-row">
                ${
                  snap.canControlPlayback
                    ? `
                      <div class="transport-group">
                        ${
                          snap.supportsPrevious
                            ? `
                              <button
                                type="button"
                                class="icon-btn"
                                id="prev-btn"
                                aria-label="${escapeHtml(translate("action.previous", snap.language))}"
                              >
                                <ha-icon icon="mdi:skip-previous"></ha-icon>
                              </button>
                            `
                            : ""
                        }
                        <button
                          type="button"
                          class="icon-btn play-btn"
                          id="play-pause-btn"
                          aria-label="${escapeHtml(playbackButtonLabel)}"
                        >
                          <ha-icon icon="${playbackButtonIcon}"></ha-icon>
                        </button>
                        ${
                          snap.supportsNext
                            ? `
                              <button
                                type="button"
                                class="icon-btn"
                                id="next-btn"
                                aria-label="${escapeHtml(translate("action.next", snap.language))}"
                              >
                                <ha-icon icon="mdi:skip-next"></ha-icon>
                              </button>
                            `
                            : ""
                        }
                      </div>
                    `
                    : ""
                }
                ${
                  snap.showSourcePicker
                    ? `
                      <button
                        type="button"
                        class="source-trigger"
                        id="source-trigger-btn"
                        aria-haspopup="listbox"
                        aria-expanded="false"
                        aria-label="${escapeHtml(translate("action.source", snap.language))}"
                      >
                        <ha-icon class="source-lead-icon" icon="mdi:import"></ha-icon>
                        <span class="source-trigger-label">${escapeHtml(snap.currentSourceLabel || translate("action.source", snap.language))}</span>
                        <ha-icon class="source-chevron" icon="mdi:chevron-down"></ha-icon>
                      </button>
                    `
                    : ""
                }
              </div>
            `
            : ""
        }
        ${
          snap.supportsVolumeSet
            ? `
              <div class="volume-row">
                ${
                  snap.supportsVolumeMute
                    ? `
                      <button
                        type="button"
                        class="icon-btn icon-btn-sm ${snap.isMuted ? "is-muted" : ""}"
                        id="mute-btn"
                        aria-label="${escapeHtml(translate(snap.isMuted ? "action.unmute" : "action.mute", snap.language))}"
                      >
                        <ha-icon icon="${volumeIcon}"></ha-icon>
                      </button>
                    `
                    : `<span class="vol-static-icon"><ha-icon icon="${volumeIcon}"></ha-icon></span>`
                }
                <div
                  class="mj-slider-track"
                  id="volume-slider"
                  role="slider"
                  tabindex="0"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${snap.volumePercent}"
                  aria-label="${escapeHtml(translate("action.volume", snap.language))}"
                  data-value="${snap.volumePercent}"
                  style="--slider-pct:${snap.volumePercent}%;--slider-ratio:${(snap.volumePercent / 100).toFixed(4)};"
                >
                  <div class="mj-slider-rail">
                    <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                  </div>
                </div>
                <span class="vol-pct" id="vol-pct">${snap.volumePercent}%</span>
              </div>
            `
            : snap.supportsVolumeStep
              ? `
                <div class="volume-step-row">
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-down-btn"
                    aria-label="${escapeHtml(translate("action.volume_down", snap.language))}"
                  >
                    <ha-icon icon="mdi:volume-minus"></ha-icon>
                  </button>
                  ${
                    snap.supportsVolumeMute
                      ? `
                        <button
                          type="button"
                          class="step-btn ${snap.isMuted ? "is-muted" : ""}"
                          id="mute-btn"
                          aria-label="${escapeHtml(translate(snap.isMuted ? "action.unmute" : "action.mute", snap.language))}"
                        >
                          <ha-icon icon="${snap.isMuted ? "mdi:volume-off" : "mdi:volume-mute"}"></ha-icon>
                        </button>
                      `
                      : ""
                  }
                  <button
                    type="button"
                    class="step-btn"
                    id="vol-up-btn"
                    aria-label="${escapeHtml(translate("action.volume_up", snap.language))}"
                  >
                    <ha-icon icon="mdi:volume-plus"></ha-icon>
                  </button>
                </div>
              `
              : ""
        }
      `;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
        }
        ha-card {
          padding: 12px 14px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: border-color 180ms ease, background 180ms ease;
        }
        ha-card.is-active {
          background:
            linear-gradient(135deg, rgba(76, 175, 80, 0.11) 0%, rgba(76, 175, 80, 0.02) 55%, transparent 100%),
            var(--ha-card-background, var(--card-background-color));
          border-color: rgba(76, 175, 80, 0.28);
        }
        .idle-row,
        .active-header {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .idle-icon,
        .active-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 22px;
        }
        .idle-icon {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
        }
        .idle-icon.is-unavailable {
          opacity: 0.5;
        }
        .active-icon {
          width: 48px;
          height: 48px;
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 24px;
        }
        .art-slot {
          display: inline-flex;
          flex-shrink: 0;
        }
        .art-img {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          object-fit: cover;
          display: block;
          background: rgba(76, 175, 80, 0.14);
        }
        .idle-meta,
        .active-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
          gap: 2px;
        }
        .active-title-row {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .player-name {
          font-size: 14px;
          font-weight: 600;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .player-state,
        .media-secondary {
          font-size: 12px;
          line-height: 1.25;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .media-primary {
          font-size: 13px;
          font-weight: 500;
          line-height: 1.25;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .state-chip {
          font-size: 10.5px;
          font-weight: 600;
          line-height: 1;
          padding: 3px 7px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          white-space: nowrap;
          max-width: 110px;
          overflow: hidden;
          text-overflow: ellipsis;
          flex-shrink: 0;
        }
        .state-chip.is-playing {
          background: rgba(76, 175, 80, 0.18);
          color: var(--green-color, #4caf50);
        }
        .icon-btn {
          appearance: none;
          border: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease, color 140ms ease;
        }
        .icon-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.15);
        }
        .icon-btn:active {
          transform: scale(0.92);
        }
        .icon-btn-sm {
          width: 34px;
          height: 34px;
          --mdc-icon-size: 18px;
        }
        .power-on-btn {
          color: var(--primary-text-color);
        }
        .power-off-btn {
          background: rgba(76, 175, 80, 0.16);
          color: var(--green-color, #4caf50);
        }
        .power-off-btn:hover {
          background: rgba(244, 67, 54, 0.16);
          color: var(--error-color, #ef5350);
        }
        .play-btn {
          width: 40px;
          height: 40px;
          background: rgba(76, 175, 80, 0.2);
          color: var(--green-color, #4caf50);
          --mdc-icon-size: 22px;
        }
        .play-btn:hover {
          background: rgba(76, 175, 80, 0.3);
        }
        .icon-btn.is-muted,
        .step-btn.is-muted {
          background: rgba(244, 67, 54, 0.18);
          color: var(--error-color, #ef5350);
        }
        .controls-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .transport-group {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .source-trigger {
          appearance: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 36px;
          padding: 0 10px 0 11px;
          border-radius: 999px;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 500;
          max-width: 100%;
          min-width: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
        }
        .source-trigger:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
        }
        .source-trigger:active {
          transform: scale(0.96);
        }
        .source-trigger.is-open {
          border-color: rgba(76, 175, 80, 0.45);
          background: rgba(76, 175, 80, 0.14);
        }
        .source-lead-icon {
          --mdc-icon-size: 16px;
          color: var(--green-color, #4caf50);
          flex-shrink: 0;
        }
        .source-trigger-label {
          max-width: 148px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .source-chevron {
          --mdc-icon-size: 16px;
          color: var(--secondary-text-color);
          flex-shrink: 0;
          transition: transform 160ms ease;
        }
        .source-trigger.is-open .source-chevron {
          transform: rotate(180deg);
        }
        .volume-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .vol-static-icon {
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .mj-slider-track {
          position: relative;
          flex: 1;
          width: 100%;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .mj-slider-rail {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          background: rgba(76, 175, 80, 0.2);
          overflow: hidden;
          pointer-events: none;
        }
        .mj-slider-fill {
          position: relative;
          height: 100%;
          width: calc(18px + (100% - 18px) * var(--slider-ratio, 0));
          background: var(--green-color, #4caf50);
          border-radius: 0 8px 8px 0;
        }
        .mj-slider-thumb {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 4px;
          height: 50%;
          max-height: 18px;
          border-radius: 999px;
          transform: translateY(-50%);
          background: #ffffff;
          pointer-events: none;
          transition: height 110ms ease, transform 110ms ease;
        }
        .mj-slider-track.dragging .mj-slider-thumb {
          height: 60%;
          transform: translateY(-50%) scaleX(1.15);
        }
        .vol-pct {
          font-size: 12px;
          font-weight: 600;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 34px;
          text-align: right;
          flex-shrink: 0;
        }
        .volume-step-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(54px, 1fr));
          gap: 8px;
        }
        .step-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          height: 36px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 19px;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, transform 90ms ease;
        }
        .step-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.13);
        }
        .step-btn:active {
          transform: scale(0.95);
        }
      </style>
      <ha-card class="${snap.isActive ? "is-active" : ""}">
        ${cardBodyHtml}
      </ha-card>
    `;

    this._bindEvents(snap);
  }

  _bindEvents(snap) {
    const headerElement = this.shadowRoot.getElementById("player-header");
    headerElement?.addEventListener("click", (clickEvent) => {
      if (clickEvent.target.closest("button")) {
        return;
      }
      triggerHaptic("selection");
      this._openMoreInfo();
    });
    headerElement?.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Enter" || keyEvent.key === " ") {
        keyEvent.preventDefault();
        triggerHaptic("selection");
        this._openMoreInfo();
      }
    });

    const artImgElement = this.shadowRoot.getElementById("art-img");
    if (artImgElement && snap.pictureUrl) {
      artImgElement.addEventListener("error", () => {
        if (FAILED_ARTWORK_URLS.size > 100) {
          FAILED_ARTWORK_URLS.clear();
        }
        FAILED_ARTWORK_URLS.add(snap.pictureUrl);
        const artSlot = this.shadowRoot?.getElementById("art-slot");
        if (artSlot) {
          artSlot.innerHTML = `<span class="active-icon"><ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon></span>`;
        }
      });
    }

    this.shadowRoot.getElementById("power-on-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "turn_on", { entity_id: snap.entityId });
    });

    this.shadowRoot.getElementById("power-off-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "turn_off", { entity_id: snap.entityId });
    });

    this.shadowRoot.getElementById("prev-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "media_previous_track", {
        entity_id: snap.entityId,
      });
    });

    this.shadowRoot.getElementById("play-pause-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      const serviceName = snap.isPlaying
        ? snap.supportsPause
          ? "media_pause"
          : "media_stop"
        : snap.supportsPlay
          ? "media_play"
          : "media_play_pause";
      this._hass?.callService("media_player", serviceName, { entity_id: snap.entityId });
    });

    this.shadowRoot.getElementById("next-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "media_next_track", { entity_id: snap.entityId });
    });

    const sourceTriggerElement = this.shadowRoot.getElementById("source-trigger-btn");
    sourceTriggerElement?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      if (this._sourceMenuPortal) {
        this._closeSourceMenu();
      } else {
        this._openSourceMenu(sourceTriggerElement, snap);
      }
    });

    this.shadowRoot.getElementById("mute-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "volume_mute", {
        entity_id: snap.volumeEntityId,
        is_volume_muted: !snap.isMuted,
      });
    });

    this.shadowRoot.getElementById("vol-down-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "volume_down", {
        entity_id: snap.volumeEntityId,
      });
    });

    this.shadowRoot.getElementById("vol-up-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("light");
      this._hass?.callService("media_player", "volume_up", {
        entity_id: snap.volumeEntityId,
      });
    });

    const sliderElement = this.shadowRoot.getElementById("volume-slider");
    const percentLabelElement = this.shadowRoot.getElementById("vol-pct");
    if (sliderElement) {
      const sendVolume = (percentValue) => {
        const normalized = Math.max(0, Math.min(1, Number(percentValue) / 100));
        this._hass?.callService("media_player", "volume_set", {
          entity_id: snap.volumeEntityId,
          volume_level: Number(normalized.toFixed(2)),
        });
      };

      bindAxisLockedSlider(sliderElement, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this._isDraggingVolume = true;
        },
        onInput: (nextPercent) => {
          if (percentLabelElement) {
            percentLabelElement.textContent = `${nextPercent}%`;
          }
          if (this._volumeCommitTimer === null) {
            this._volumeCommitTimer = window.setTimeout(() => {
              this._volumeCommitTimer = null;
              sendVolume(Number(sliderElement.getAttribute("data-value") ?? nextPercent));
            }, 120);
          }
        },
        onCommit: (nextPercent) => {
          if (this._volumeCommitTimer !== null) {
            window.clearTimeout(this._volumeCommitTimer);
            this._volumeCommitTimer = null;
          }
          sendVolume(nextPercent);
        },
        onDragEnd: () => {
          this._isDraggingVolume = false;
          if (this._hasPendingRender) {
            this._hasPendingRender = false;
            this._lastRenderSignature = this._computeSignature();
            this._render();
          }
        },
      });
    }
  }
}

if (!customElements.get("mj-media-player-card")) {
  customElements.define("mj-media-player-card", MjMediaPlayerCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-media-player-card")) {
  window.customCards.push({
    type: "mj-media-player-card",
    name: "MJ Media player card",
    description:
      "State-aware native-style card for TVs, smart displays, and standalone media players.",
    preview: true,
  });
}
