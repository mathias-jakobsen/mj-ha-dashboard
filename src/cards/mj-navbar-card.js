/**
 * MJ Navbar Card (v29)
 * First-party responsive Home Assistant navigation bar (zero HACS dependencies).
 *
 * Features:
 * - Viewport-fixed Shadow DOM portal on document.body (immune to ancestor transforms & zero flash between views).
 * - Automatically tracks Home Assistant's Lovelace panel bounds via ResizeObserver so the desktop rail
 *   and mobile bottom bar never overlap Home Assistant's collapsible sidebar.
 * - Mobile (< desktop_min_width): docked full-width (or floating pill) bottom bar with safe-area cushion
 *   and automatic bottom scroll clearance.
 * - Desktop (>= desktop_min_width): floating vertical left/right rail with automatic view side clearance.
 * - Floating Now Playing mini-player with resilient artwork fallback, live progress bar, inline volume slider,
 *   swipe / pill multi-player switcher, swipe-down / button minimize to corner FAB, smart group deduplication,
 *   inline speaker grouping drawer with per-speaker volume, tap for more-info, and hold for #active-media popup.
 * - Pure JS route matching (zero eval templates), live system-attention badge dot, tap-active-to-scroll-top,
 *   Companion App haptics, scroll-memory hook, full getConfigForm(), and en / da i18n.
 */

import {
  clearPlayerActivityHistory,
  deletePausedMediaRecord,
  deletePlayingSnapshot,
  evaluatePausedOrIdlePlayer,
  getPlayingSnapshot,
  isTvAudioPassthrough,
  markTvPassthroughSeen,
  recordActiveMediaPlayer,
  resolveSoonestPausedExpiry,
  setPausedMediaRecord,
  suppressTransferredIdlePlayers,
} from "../strategy/helpers/media_activity.js";
import {
  createUnavailableFilterContext,
  evaluateUnavailableCooldown,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
import { resolveTvAppPresentation } from "../strategy/helpers/tv_apps.js";
import { openMediaPlayerPopup } from "./shared/media_player_popup.js";
import {
  discoverGroupablePeers as discoverSharedGroupablePeers,
  resolveTvVolumeTarget,
} from "./shared/music_playback.js";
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
  renderSoundIndicatorHtml,
} from "./shared/card_styles.js";
import {
  THEME_CSS_VARS,
  bindAxisLockedSlider,
  bindFadeImages,
  bindNativeDialogClose,
  configureAdaptiveDialog,
  consumeHistoryEntryWithBack,
  escapeHtml,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  resolveCardLanguage as resolveLanguage,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import {
  ensureDashboardPrefsSynced,
  isPrefsSyncedToUser,
  readEffectiveNavbarRoutes,
  togglePrefsSyncScope,
  writeEffectiveNavbarRoutes,
} from "./shared/dashboard_prefs_sync.js";
import {
  HANDLE_DRAG_START_DISTANCE_PX,
  MOUSE_DRAG_START_DISTANCE_PX,
  TOUCH_DRAG_HOLD_DELAY_MS,
  TOUCH_EDGE_SWIPE_GUARD_PX,
  TOUCH_HANDLE_EDGE_GUARD_PX,
  TOUCH_HOLD_CANCEL_DISTANCE_PX,
  findScrollableAncestor,
  isTouchInViewportEdgeZone,
  resolveVerticalListDropTargetIndex,
  translateEditor,
} from "./shared/bento_editor.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Navbar card",
    "card.description": "Responsive docked bottom bar and desktop top-bar pill with live attention badges.",
    "editor.base_path": "Dashboard base path",
    "editor.desktop_position": "Desktop position",
    "editor.desktop_min_width": "Desktop breakpoint (px)",
    "editor.mobile_mode": "Mobile style",
    "editor.mobile_show_labels": "Show labels on mobile",
    "editor.show_media_player": "Show floating Now Playing bar",
    "media.pause": "Pause",
    "media.play": "Play",
    "media.turn_off": "Turn off",
    "media.paused_state": "Paused",
    "media.buffering_state": "Loading...",
    "media.next": "Next track",
    "media.volume": "Volume",
    "media.mute": "Toggle mute",
    "media.switch_player": "Switch active player",
    "media.close_volume": "Close volume controls",
    "media.minimize": "Minimize player",
    "media.expand": "Show Now Playing bar",
    "media.group": "Speaker group",
    "media.group_close": "Close speaker group",
    "media.group_leader": "Main",
    "media.group_error": "Could not update speaker group for {name}.",
    "nav.customize_title": "Customize navigation",
    "nav.customize_hint": "Home and More stay pinned. Choose up to 4 shortcuts for this device.",
    "nav.active_section": "Active menu items",
    "nav.available_section": "Available views",
    "nav.pinned": "Pinned",
    "nav.move_up": "Move up",
    "nav.move_down": "Move down",
    "nav.remove": "Remove",
    "nav.add": "Add",
    "nav.reset": "Reset to default",
    "nav.done": "Done",
    "editor.position_top": "Top bar",
    "editor.position_left": "Left rail",
    "editor.position_right": "Right rail",
    "editor.position_bottom": "Bottom bar",
    "editor.mode_docked": "Docked full-width",
    "editor.mode_floating": "Floating pill",
  },
  da: {
    "card.name": "MJ Navigationsbar",
    "card.description": "Responsiv bundbar på mobil og topbjælke på desktop med live statusprik.",
    "editor.base_path": "Dashboard basissti",
    "editor.desktop_position": "Desktop-placering",
    "editor.desktop_min_width": "Desktop-skillepunkt (px)",
    "editor.mobile_mode": "Mobil-stil",
    "editor.mobile_show_labels": "Vis tekst på mobil",
    "editor.show_media_player": "Vis svævende Afspiller nu-bar",
    "media.pause": "Pause",
    "media.play": "Afspil",
    "media.turn_off": "Sluk",
    "media.paused_state": "Sat på pause",
    "media.buffering_state": "Indlæser...",
    "media.next": "Næste nummer",
    "media.volume": "Lydstyrke",
    "media.mute": "Slå lyd til eller fra",
    "media.switch_player": "Skift aktiv afspiller",
    "media.close_volume": "Luk lydstyrkekontrol",
    "media.minimize": "Minimér afspiller",
    "media.expand": "Vis Afspiller nu-bar",
    "media.group": "Højttalergruppe",
    "media.group_close": "Luk højttalergruppe",
    "media.group_leader": "Hoved",
    "media.group_error": "Kunne ikke opdatere højttalergruppe for {name}.",
    "nav.customize_title": "Tilpas menu",
    "nav.customize_hint": "Hjem og Mere er altid faste. Vælg op til 4 genveje til denne enhed.",
    "nav.active_section": "Aktive menupunkter",
    "nav.available_section": "Tilgængelige sider",
    "nav.pinned": "Fast",
    "nav.move_up": "Flyt op",
    "nav.move_down": "Flyt ned",
    "nav.remove": "Fjern",
    "nav.add": "Tilføj",
    "nav.reset": "Nulstil til standard",
    "nav.done": "Færdig",
    "editor.position_top": "Topbjælke",
    "editor.position_left": "Venstre sidebjælke",
    "editor.position_right": "Højre sidebjælke",
    "editor.position_bottom": "Bundbar",
    "editor.mode_docked": "Fuld bredde i bund",
    "editor.mode_floating": "Svævende pille",
  },
};

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replace(new RegExp(`\\{${paramKey}\\}`, "g"), String(paramValue));
  }
  return resolved;
}

function findHomeAssistantMainElement() {
  try {
    return (
      document
        .querySelector("home-assistant")
        ?.shadowRoot?.querySelector("home-assistant-main") || null
    );
  } catch {
    return null;
  }
}

function findLovelacePanelElement() {
  try {
    return (
      findHomeAssistantMainElement()?.shadowRoot?.querySelector("ha-panel-lovelace") || null
    );
  } catch {
    return null;
  }
}

function measureTextContentRightEdge(element) {
  if (!element) {
    return 0;
  }
  try {
    if (typeof document.createRange === "function") {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let maxRight = 0;
      let currentNode = walker.nextNode();
      while (currentNode) {
        if (currentNode.nodeValue && currentNode.nodeValue.trim()) {
          const range = document.createRange();
          range.selectNodeContents(currentNode);
          const rect = range.getBoundingClientRect();
          if (rect.width > 0 && rect.right > maxRight) {
            maxRight = rect.right;
          }
        }
        currentNode = walker.nextNode();
      }
      if (maxRight > 0) {
        return Math.ceil(maxRight);
      }
    }
    const fallbackRect = element.getBoundingClientRect();
    return fallbackRect.width > 0 ? Math.ceil(fallbackRect.right) : 0;
  } catch {
    return 0;
  }
}

export function computeTopBarLayout({
  panelRect,
  headerRect,
  freeSpan = null,
  routeCount = 5,
  showLabels = true,
}) {
  const safeLeft = Number(panelRect?.left ?? 0);
  const safeWidth = Math.max(0, Number(panelRect?.width ?? 0));
  const safeHeaderTop = Math.max(0, Number(headerRect?.top ?? 0));
  const safeHeaderHeight = Math.max(36, Number(headerRect?.height ?? 56));
  const count = Math.max(1, Number(routeCount || 5));

  const defaultFreeLeft = safeLeft + 184;
  const defaultFreeRight = safeLeft + safeWidth - 196;
  const freeLeft =
    freeSpan && Number.isFinite(freeSpan.left)
      ? Math.max(safeLeft + 12, Math.round(freeSpan.left))
      : defaultFreeLeft;
  const freeRight =
    freeSpan && Number.isFinite(freeSpan.right)
      ? Math.min(safeLeft + safeWidth - 12, Math.round(freeSpan.right))
      : defaultFreeRight;

  const estimatedFullWidth = count * 98 + 18;
  const estimatedCompactWidth = count * 40 + 10;
  const availableWidth = Math.max(0, freeRight - freeLeft);
  const isCompact = !showLabels || availableWidth < estimatedFullWidth + 12;
  const activeWidth = isCompact ? estimatedCompactWidth : estimatedFullWidth;

  const idealCenterX = safeLeft + Math.round(safeWidth / 2);
  const minCenterX = freeLeft + Math.ceil(activeWidth / 2);
  const maxCenterX = freeRight - Math.ceil(activeWidth / 2);
  const centerX =
    minCenterX <= maxCenterX
      ? Math.max(minCenterX, Math.min(maxCenterX, idealCenterX))
      : Math.round((freeLeft + freeRight) / 2);

  const pillHeight = 40;
  const topPx = safeHeaderTop + Math.max(4, Math.round((safeHeaderHeight - pillHeight) / 2));

  return {
    isCompact,
    centerX,
    topPx,
    availableWidth,
  };
}

function findEnclosingSectionsContainer(startNode) {
  try {
    let currentRoot = startNode?.getRootNode?.();
    let safetyCounter = 0;
    while (currentRoot && safetyCounter < 12) {
      const hostEl = currentRoot.host;
      if (!hostEl) {
        break;
      }
      if (hostEl.tagName === "HUI-SECTIONS-VIEW") {
        return hostEl.shadowRoot?.querySelector(".wrapper, .container") || hostEl;
      }
      currentRoot = hostEl.getRootNode?.();
      safetyCounter += 1;
    }
  } catch {
    // Ignore shadow DOM traversal errors.
  }
  return null;
}

function scrollDashboardToTop() {
  try {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const panel = findLovelacePanelElement();
    const huiRoot = panel?.shadowRoot?.querySelector("hui-root");
    const viewEl = huiRoot?.shadowRoot?.querySelector("#view");
    if (viewEl && typeof viewEl.scrollTo === "function") {
      viewEl.scrollTo({ top: 0, behavior: "smooth" });
    }
  } catch {
    // Ignore scroll errors.
  }
}

function getDeviceChainFromMap(devices, startDeviceId) {
  const chain = [];
  const seen = new Set();
  let currentId = startDeviceId || null;
  let depth = 0;
  while (currentId && !seen.has(currentId) && depth < 6) {
    seen.add(currentId);
    const dev = devices?.[currentId];
    if (!dev) break;
    chain.push(dev);
    currentId = dev.parent_device_id || null;
    depth += 1;
  }
  return chain;
}

function evaluateSystemAttentionBadge(hass, routeConfig) {
  if (!hass?.states) {
    return { hasAttention: false, soonestUnavailableExpiryMs: 0 };
  }
  const lowThreshold = Number(routeConfig.low_battery_threshold ?? 20);
  const checkUpdates = routeConfig.show_updates !== false;
  const checkUnavailable = routeConfig.show_unavailable !== false;
  const minUnavailableMs = resolveUnavailableMinMs(routeConfig);
  const nowMs = Date.now();
  const unavailableContext = createUnavailableFilterContext(hass, routeConfig);
  const excludedEntities = new Set(routeConfig.excluded_entities || []);
  const excludedDevices = new Set(routeConfig.excluded_devices || []);
  const excludedAreas = new Set(routeConfig.excluded_areas || []);
  const excludedLabels = new Set(routeConfig.excluded_labels || []);
  const entities = hass.entities || {};
  const devices = hass.devices || {};
  let soonestUnavailableExpiryMs = 0;

  for (const [entityId, stateObject] of Object.entries(hass.states)) {
    if (excludedEntities.has(entityId)) {
      continue;
    }
    const entityEntry = entities[entityId];
    if (
      entityEntry &&
      (entityEntry.hidden === true ||
        entityEntry.hidden_by != null ||
        entityEntry.disabled_by != null)
    ) {
      continue;
    }
    const deviceChain = getDeviceChainFromMap(devices, entityEntry?.device_id);
    if (deviceChain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
      continue;
    }
    const areaId =
      entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
    if (areaId && excludedAreas.has(areaId)) {
      continue;
    }
    if (excludedLabels.size > 0) {
      const labels = [
        ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
        ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
      ];
      if (labels.some((labelId) => excludedLabels.has(labelId))) {
        continue;
      }
    }

    const currentState = stateObject?.state;
    const deviceClass = stateObject?.attributes?.device_class;

    if (checkUpdates && entityId.startsWith("update.") && currentState === "on") {
      return { hasAttention: true, soonestUnavailableExpiryMs: 0 };
    }
    if (entityId.startsWith("sensor.") && deviceClass === "battery") {
      const parsedLevel = Number(currentState);
      if (!Number.isNaN(parsedLevel) && parsedLevel <= lowThreshold) {
        return { hasAttention: true, soonestUnavailableExpiryMs: 0 };
      }
    }
    if (
      entityId.startsWith("binary_sensor.") &&
      deviceClass === "battery" &&
      currentState === "on"
    ) {
      return { hasAttention: true, soonestUnavailableExpiryMs: 0 };
    }
    if (
      checkUnavailable &&
      currentState === "unavailable" &&
      !shouldIgnoreUnavailableEntity(
        entityId,
        entityEntry,
        stateObject,
        deviceChain,
        unavailableContext
      )
    ) {
      const cooldown = evaluateUnavailableCooldown(stateObject, minUnavailableMs, nowMs);
      if (cooldown.isEligible) {
        return { hasAttention: true, soonestUnavailableExpiryMs: 0 };
      }
      if (
        cooldown.expiresAtMs &&
        (soonestUnavailableExpiryMs === 0 || cooldown.expiresAtMs < soonestUnavailableExpiryMs)
      ) {
        soonestUnavailableExpiryMs = cooldown.expiresAtMs;
      }
    }
    if (
      entityId.startsWith("sensor.") &&
      entityId.includes("backup") &&
      entityId.includes("manager_state") &&
      currentState === "error"
    ) {
      return { hasAttention: true, soonestUnavailableExpiryMs: 0 };
    }
  }

  return { hasAttention: false, soonestUnavailableExpiryMs };
}

const MEDIA_FEATURE_PAUSE = 1;
const MEDIA_FEATURE_VOLUME_SET = 4;
const MEDIA_FEATURE_VOLUME_MUTE = 8;
const MEDIA_FEATURE_NEXT_TRACK = 32;
const MEDIA_FEATURE_TURN_OFF = 256;
const MEDIA_FEATURE_STOP = 4096;
const MEDIA_FEATURE_PLAY = 16384;
const MEDIA_FEATURE_GROUPING = 524288;

const FAILED_ARTWORK_URLS = new Set();
const LOADED_ARTWORK_URLS = new Set();

function showHostNotification(host, message) {
  if (!message) {
    return;
  }
  try {
    const target = host?.isConnected ? host : document.querySelector("home-assistant");
    target?.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message },
        bubbles: true,
        composed: true,
      })
    );
  } catch {
    // Ignore notification errors.
  }
}

function buildMediaExclusionContext(hass, config) {
  const entities = hass?.entities || {};
  const devices = hass?.devices || {};
  const states = hass?.states || {};
  const excludedEntities = new Set(config?.excluded_entities || []);
  const excludedDevices = new Set(config?.excluded_devices || []);
  const excludedAreas = new Set(config?.excluded_areas || []);
  const excludedLabels = new Set(config?.excluded_labels || []);
  const vehicleLabel = String(config?.vehicle_label || "vehicle").trim().toLowerCase();
  const vehicleDeviceIds = new Set(config?.vehicle_device_ids || []);
  const vehicleDeviceNames = new Set(
    (config?.vehicle_device_names || []).map((name) => String(name).trim().toLowerCase()).filter(Boolean)
  );
  const requireArea = config?.media_require_area === true;

  // Generic detection of mobile/vehicle devices: devices that own a GPS device_tracker.
  const gpsDeviceIds = new Set();
  for (const [trackerEntityId, stateObj] of Object.entries(states)) {
    if (!trackerEntityId.startsWith("device_tracker.")) {
      continue;
    }
    const attrs = stateObj?.attributes || {};
    const isGpsTracker =
      attrs.source_type === "gps" ||
      (typeof attrs.latitude === "number" && typeof attrs.longitude === "number");
    if (!isGpsTracker) {
      continue;
    }
    const deviceId = entities[trackerEntityId]?.device_id;
    if (deviceId) {
      gpsDeviceIds.add(deviceId);
    }
  }

  return {
    entities,
    devices,
    excludedEntities,
    excludedDevices,
    excludedAreas,
    excludedLabels,
    vehicleLabel,
    vehicleDeviceIds,
    vehicleDeviceNames,
    gpsDeviceIds,
    requireArea,
  };
}

function isMediaEntityExcluded(entityId, exclusionContext) {
  const {
    entities,
    devices,
    excludedEntities,
    excludedDevices,
    excludedAreas,
    excludedLabels,
    vehicleLabel,
    vehicleDeviceIds,
    vehicleDeviceNames,
    gpsDeviceIds,
    requireArea,
  } = exclusionContext;

  if (excludedEntities.has(entityId)) {
    return true;
  }
  const entityEntry = entities[entityId];
  if (
    entityEntry &&
    (entityEntry.hidden === true ||
      entityEntry.hidden_by != null ||
      entityEntry.disabled_by != null)
  ) {
    return true;
  }

  const deviceId = entityEntry?.device_id || "";
  const deviceChain = getDeviceChainFromMap(devices, deviceId);
  if (deviceChain.some((dev) => dev.disabled_by != null)) {
    return true;
  }
  if (
    deviceId &&
    (excludedDevices.has(deviceId) ||
      vehicleDeviceIds.has(deviceId) ||
      deviceChain.some((dev) => excludedDevices.has(dev.id) || vehicleDeviceIds.has(dev.id)))
  ) {
    return true;
  }
  if (deviceChain.length > 0 && vehicleDeviceNames.size > 0) {
    const matchesVehicleName = deviceChain.some((dev) => {
      const rawName = String(dev.name || "").trim().toLowerCase();
      const userName = String(dev.name_by_user || "").trim().toLowerCase();
      return (
        (rawName && vehicleDeviceNames.has(rawName)) ||
        (userName && vehicleDeviceNames.has(userName))
      );
    });
    if (matchesVehicleName) {
      return true;
    }
  }

  const inheritedArea = deviceChain.find((dev) => dev.area_id)?.area_id || "";
  const areaId = entityEntry?.area_id || inheritedArea;
  if (areaId && excludedAreas.has(areaId)) {
    return true;
  }
  if (requireArea && !areaId) {
    return true;
  }

  // Exclude vehicles / mobile devices carrying GPS trackers unless explicitly assigned to a home area.
  if (
    deviceId &&
    (gpsDeviceIds.has(deviceId) || deviceChain.some((dev) => gpsDeviceIds.has(dev.id))) &&
    !areaId
  ) {
    return true;
  }

  const labels = [
    ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
    ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
  ];
  for (const labelId of labels) {
    if (excludedLabels.has(labelId)) {
      return true;
    }
    const normalizedLabel = String(labelId || "").trim().toLowerCase();
    if (vehicleLabel && (normalizedLabel === vehicleLabel || normalizedLabel.includes("vehicle"))) {
      return true;
    }
  }
  return false;
}

function discoverGroupablePeers(hass, config, targetPlatform) {
  const exclusionContext = buildMediaExclusionContext(hass, config);
  return discoverSharedGroupablePeers(hass, targetPlatform, {
    isExcluded: (entityId) => isMediaEntityExcluded(entityId, exclusionContext),
    stripMaSuffix: false,
  });
}

function computeMediaProgressPercent(mediaPlayer) {
  if (!mediaPlayer || !(mediaPlayer.mediaDuration > 0)) {
    return null;
  }
  const elapsedSeconds =
    mediaPlayer.isPlaying !== false && mediaPlayer.mediaPositionUpdatedAt
      ? Math.max(0, (Date.now() - mediaPlayer.mediaPositionUpdatedAt) / 1000)
      : 0;
  const currentPosition = Math.min(
    mediaPlayer.mediaDuration,
    Math.max(0, mediaPlayer.mediaPosition + elapsedSeconds)
  );
  return Math.max(0, Math.min(100, (currentPosition / mediaPlayer.mediaDuration) * 100));
}

function discoverPlayingMedia(hass, config) {
  if (!hass?.states || config.show_media_player === false) {
    return [];
  }
  const exclusionContext = buildMediaExclusionContext(hass, config);
  const entities = exclusionContext.entities;
  const devices = exclusionContext.devices;
  const rawPlaying = [];
  const tvStatesByArea = new Map();
  const nowMs = Date.now();

  for (const [entityId, stateObject] of Object.entries(hass.states)) {
    if (!entityId.startsWith("media_player.")) {
      continue;
    }
    if (isMediaEntityExcluded(entityId, exclusionContext)) {
      continue;
    }
    const attributes = stateObject?.attributes || {};
    const entityEntry = entities[entityId];
    const deviceChain = getDeviceChainFromMap(devices, entityEntry?.device_id);
    const areaId = entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || "";
    const rawState = stateObject?.state;
    if (attributes.device_class === "tv" && areaId) {
      if (!tvStatesByArea.has(areaId)) {
        tvStatesByArea.set(areaId, []);
      }
      tvStatesByArea.get(areaId).push(String(rawState || ""));
    }
    const isTv = attributes.device_class === "tv";
    const isPlaying = rawState === "playing";
    const isBuffering = rawState === "buffering";
    const isPausedState = rawState === "paused";
    const isIdleState = rawState === "idle";
    const isTvOn = isTv && rawState === "on";
    if (!isPlaying && !isBuffering && !isPausedState && !isIdleState && !isTvOn) {
      deletePlayingSnapshot(entityId);
      continue;
    }

    const cachedSnapshot = getPlayingSnapshot(entityId);
    const liveMediaTitle =
      attributes.media_title ||
      attributes.app_name ||
      (isTv ? attributes.source || "" : "");
    const hasOwnMediaTitle = Boolean(String(liveMediaTitle || "").trim());
    const rawMediaTitle =
      liveMediaTitle ||
      ((isPausedState || isIdleState) && cachedSnapshot ? cachedSnapshot.mediaTitle : "");
    const tvPresentation = isTv
      ? resolveTvAppPresentation(hass, entityId, rawMediaTitle)
      : null;
    const mediaTitle = tvPresentation?.name || rawMediaTitle;
    const appName = attributes.app_name || "";
    const rawMediaArtist = attributes.media_artist || attributes.media_series_title || "";
    const mediaDuration = Number(attributes.media_duration || 0);
    const isTvPassthrough =
      !isTv &&
      isTvAudioPassthrough({
        isTv,
        source: attributes.source || "",
        mediaTitle,
        appName,
        mediaArtist: rawMediaArtist,
        mediaDuration,
      });

    // Never keep playing snapshots for TV-audio passthrough soundbars, and remember that they were on TV audio
    // so when Sonos/soundbar later leaves TV audio into idle/paused it does not ghost-appear in the mini player.
    if (isTvPassthrough) {
      deletePlayingSnapshot(entityId);
      markTvPassthroughSeen(entityId, nowMs);
    }

    let isPaused = isPausedState;
    let pausedExpiresAt = 0;
    if (isPausedState || isIdleState) {
      const pauseEvaluation = evaluatePausedOrIdlePlayer({
        entityId,
        stateObject,
        isTv,
        isIdleState,
        isTvPassthrough,
        mediaTitle,
        mediaArtist: rawMediaArtist,
        mediaDuration,
        nowMs,
      });
      if (!pauseEvaluation.isActive) {
        continue;
      }
      isPaused = true;
      pausedExpiresAt = pauseEvaluation.pausedExpiresAt;
    }

    const platform = entityEntry?.platform || "";
    const friendlyName = attributes.friendly_name || entityId;
    const mediaArtist =
      rawMediaArtist || (isPaused && cachedSnapshot ? cachedSnapshot.mediaArtist : "");
    const rawPictureUrl =
      attributes.entity_picture_local ||
      attributes.entity_picture ||
      (isTv ? tvPresentation?.pictureUrl || "" : "") ||
      (isPaused && cachedSnapshot ? cachedSnapshot.pictureUrl : "");
    const cleanPictureUrl = String(rawPictureUrl || "").trim();
    const pictureUrl =
      cleanPictureUrl &&
      cleanPictureUrl.toLowerCase() !== "none" &&
      !FAILED_ARTWORK_URLS.has(cleanPictureUrl)
        ? cleanPictureUrl
        : "";
    const isHdmiInput =
      isTv &&
      (/\bhdmi\b/i.test(String(mediaTitle)) || /\bhdmi\b/i.test(String(attributes.source || "")));
    const supportedFeatures = Number(attributes.supported_features || 0);
    const mediaPosition = Number(attributes.media_position || 0);
    const mediaPositionUpdatedAt = attributes.media_position_updated_at
      ? Date.parse(attributes.media_position_updated_at)
      : 0;
    const rawVolumeLevel =
      typeof attributes.volume_level === "number" ? attributes.volume_level : null;
    const volumePercent =
      rawVolumeLevel !== null ? Math.round(Math.max(0, Math.min(1, rawVolumeLevel)) * 100) : 50;
    const isMuted = attributes.is_volume_muted === true;
    const supportsPause = (supportedFeatures & MEDIA_FEATURE_PAUSE) !== 0;
    const supportsPlay = (supportedFeatures & MEDIA_FEATURE_PLAY) !== 0;
    const supportsStop = (supportedFeatures & MEDIA_FEATURE_STOP) !== 0;
    const supportsTurnOff = (supportedFeatures & MEDIA_FEATURE_TURN_OFF) !== 0;
    const supportsGrouping = (supportedFeatures & MEDIA_FEATURE_GROUPING) !== 0;
    const groupMembers = Array.isArray(attributes.group_members)
      ? attributes.group_members.filter((memberId) => typeof memberId === "string")
      : [];
    const usePowerPrimary = isTvOn && supportsTurnOff;
    const pauseService = usePowerPrimary
      ? "turn_off"
      : supportsPause
        ? "media_pause"
        : supportsStop
          ? "media_stop"
          : "media_play_pause";
    const playService = supportsPlay ? "media_play" : "media_play_pause";
    const pauseIcon = usePowerPrimary
      ? "mdi:power"
      : !supportsPause && supportsStop
        ? "mdi:stop"
        : "mdi:pause";

    const priorityScore =
      (isPlaying ? 6 : isBuffering ? 5 : isTvOn ? 2 : 0) +
      (isTv ? 0 : 4) +
      (mediaArtist ? 3 : 0) +
      (mediaDuration > 0 ? 2 : 0) +
      (pictureUrl ? 2 : 0) +
      (mediaTitle && !isHdmiInput ? 2 : 0) -
      (isHdmiInput ? 3 : 0);

    rawPlaying.push({
      entityId,
      areaId,
      platform,
      isTv,
      isTvOn,
      isTvPassthrough,
      usePowerPrimary,
      appName,
      playerState: rawState,
      isPlaying,
      isPaused,
      isIdleState,
      hasOwnMediaTitle,
      pausedExpiresAt,
      isBuffering,
      friendlyName,
      mediaTitle,
      mediaArtist,
      source: attributes.source || "",
      pictureUrl,
      icon:
        attributes.icon ||
        tvPresentation?.icon ||
        (isTv ? "mdi:television-play" : "mdi:music-note"),
      supportsNext: !isTvOn && !isHdmiInput && (supportedFeatures & MEDIA_FEATURE_NEXT_TRACK) !== 0,
      supportsVolume: (supportedFeatures & MEDIA_FEATURE_VOLUME_SET) !== 0,
      supportsMute: (supportedFeatures & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
      supportsGrouping,
      groupMembers,
      volumePercent,
      isMuted,
      pauseService,
      playService,
      pauseIcon,
      mediaDuration: Number.isFinite(mediaDuration) && mediaDuration > 0 ? mediaDuration : 0,
      mediaPosition: Number.isFinite(mediaPosition) && mediaPosition >= 0 ? mediaPosition : 0,
      mediaPositionUpdatedAt: Number.isFinite(mediaPositionUpdatedAt) ? mediaPositionUpdatedAt : 0,
      score: priorityScore,
    });
  }

  // Collapse secondary members of active speaker groups under their group leader so grouped music appears once.
  const playingById = new Map(rawPlaying.map((player) => [player.entityId, player]));
  const hiddenFollowers = new Set();
  for (const player of rawPlaying) {
    if (player.groupMembers.length > 1) {
      const leaderId = player.groupMembers[0];
      if (leaderId && playingById.has(leaderId)) {
        for (const memberId of player.groupMembers) {
          if (memberId !== leaderId) {
            hiddenFollowers.add(memberId);
          }
        }
      }
    }
  }

  // Generic same-area TV + soundbar deduplication:
  // 1. Collapse a soundbar playing TV audio into the active TV (inheriting volume & speaker grouping).
  // 2. Suppress phantom TV-audio passthrough on a soundbar whenever every TV in that area is off, standby, idle, or paused past grace.
  const activeTvByArea = new Map();
  for (const player of rawPlaying) {
    if (player.isTv && player.areaId && !hiddenFollowers.has(player.entityId)) {
      if (!activeTvByArea.has(player.areaId)) {
        activeTvByArea.set(player.areaId, player);
      }
    }
  }
  const pairedSoundbarByTvId = new Map();
  for (const player of rawPlaying) {
    if (hiddenFollowers.has(player.entityId) || player.isTv || !player.areaId) {
      continue;
    }
    if (!player.isTvPassthrough) {
      continue;
    }
    const matchingTv = activeTvByArea.get(player.areaId);
    if (matchingTv) {
      hiddenFollowers.add(player.entityId);
      if (!pairedSoundbarByTvId.has(matchingTv.entityId)) {
        pairedSoundbarByTvId.set(matchingTv.entityId, player);
      }
      continue;
    }
    const areaTvStates = tvStatesByArea.get(player.areaId);
    if (Array.isArray(areaTvStates) && areaTvStates.length > 0) {
      hiddenFollowers.add(player.entityId);
    }
  }

  // Suppress idle/paused players whose title was only resurrected from a cached snapshot
  // while another active player is playing the exact same track (e.g. after queue transfer).
  suppressTransferredIdlePlayers(rawPlaying, hiddenFollowers);

  // Only record playing snapshots and clear pause/TV-passthrough history for genuinely active non-hidden players.
  for (const player of rawPlaying) {
    if (!hiddenFollowers.has(player.entityId)) {
      recordActiveMediaPlayer(player, nowMs);
    }
  }

  const peerCacheByPlatform = new Map();
  const playing = [];
  for (const player of rawPlaying) {
    if (hiddenFollowers.has(player.entityId)) {
      continue;
    }
    const pairedSoundbar = pairedSoundbarByTvId.get(player.entityId) || null;
    const effectiveGroupingSource =
      !player.supportsGrouping && pairedSoundbar?.supportsGrouping ? pairedSoundbar : player;
    let effectiveVolumeSource = player;
    if (pairedSoundbar?.supportsVolume) {
      const resolvedTvVol = resolveTvVolumeTarget(hass, player.entityId, { isActive: true });
      if (resolvedTvVol.volumeEntityId === player.entityId && player.supportsVolume) {
        effectiveVolumeSource = player;
      } else if (resolvedTvVol.volumeEntityId && resolvedTvVol.volumeEntityId !== pairedSoundbar.entityId) {
        const nativeAttrs = resolvedTvVol.volumeAttrs || {};
        const nativeRawVol = typeof nativeAttrs.volume_level === "number" ? nativeAttrs.volume_level : null;
        effectiveVolumeSource = {
          entityId: resolvedTvVol.volumeEntityId,
          supportsVolume: (resolvedTvVol.volumeFeatures & MEDIA_FEATURE_VOLUME_SET) !== 0,
          supportsMute: (resolvedTvVol.volumeFeatures & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
          volumePercent:
            nativeRawVol !== null
              ? Math.round(Math.max(0, Math.min(1, nativeRawVol)) * 100)
              : pairedSoundbar.volumePercent,
          isMuted: nativeAttrs.is_volume_muted === true,
        };
      } else {
        effectiveVolumeSource = pairedSoundbar;
      }
    }
    const effectiveGroupMembers = effectiveGroupingSource.groupMembers || [];
    const groupedMembersCount = Math.max(1, effectiveGroupMembers.length);
    const displayDeviceName =
      groupedMembersCount > 1
        ? `${player.friendlyName} +${groupedMembersCount - 1}`
        : player.friendlyName;
    const groupVolumeTargets = [];
    if (effectiveGroupMembers.length > 1) {
      for (const memberId of effectiveGroupMembers) {
        const memberState = hass.states?.[memberId];
        if (!memberState) {
          continue;
        }
        const memberAttributes = memberState.attributes || {};
        const memberFeatures = Number(memberAttributes.supported_features || 0);
        if ((memberFeatures & MEDIA_FEATURE_VOLUME_SET) === 0) {
          continue;
        }
        const memberRawVolume =
          typeof memberAttributes.volume_level === "number"
            ? memberAttributes.volume_level
            : null;
        if (memberRawVolume === null) {
          continue;
        }
        groupVolumeTargets.push({
          entityId: memberId,
          volumePercent: Math.round(Math.max(0, Math.min(1, memberRawVolume)) * 100),
          isMuted: memberAttributes.is_volume_muted === true,
          supportsMute: (memberFeatures & MEDIA_FEATURE_VOLUME_MUTE) !== 0,
        });
      }
    }
    const hasGroupedVolume = groupVolumeTargets.length > 1;
    const effectiveVolumePercent = hasGroupedVolume
      ? Math.round(
          groupVolumeTargets.reduce((sum, member) => sum + member.volumePercent, 0) /
            groupVolumeTargets.length
        )
      : effectiveVolumeSource.volumePercent;
    const effectiveIsMuted = hasGroupedVolume
      ? groupVolumeTargets.every((member) => member.isMuted)
      : effectiveVolumeSource.isMuted;
    const effectiveSupportsVolume = hasGroupedVolume || effectiveVolumeSource.supportsVolume;
    const effectiveSupportsMute = hasGroupedVolume
      ? groupVolumeTargets.some((member) => member.supportsMute)
      : effectiveVolumeSource.supportsMute;
    let groupPeers = [];
    if (effectiveGroupingSource.supportsGrouping && effectiveGroupingSource.platform) {
      if (!peerCacheByPlatform.has(effectiveGroupingSource.platform)) {
        peerCacheByPlatform.set(
          effectiveGroupingSource.platform,
          discoverGroupablePeers(hass, config, effectiveGroupingSource.platform)
        );
      }
      groupPeers = peerCacheByPlatform.get(effectiveGroupingSource.platform) || [];
    }
    playing.push({
      ...player,
      volumeEntityId: effectiveVolumeSource.entityId,
      volumeDisplayName: displayDeviceName,
      groupVolumeTargets,
      supportsVolume: effectiveSupportsVolume,
      supportsMute: effectiveSupportsMute,
      volumePercent: effectiveVolumePercent,
      isMuted: effectiveIsMuted,
      supportsGrouping: effectiveGroupingSource.supportsGrouping,
      groupMembers: effectiveGroupMembers,
      title: player.mediaTitle || displayDeviceName,
      subtitle: player.mediaTitle
        ? [player.mediaArtist, displayDeviceName].filter(Boolean).join(" · ")
        : player.source || (groupedMembersCount > 1 ? displayDeviceName : ""),
      groupedMembersCount,
      groupLeaderId:
        effectiveGroupMembers.length > 0
          ? effectiveGroupMembers[0]
          : effectiveGroupingSource.entityId,
      groupPeers,
      canGroup: effectiveGroupingSource.supportsGrouping && groupPeers.length > 1,
    });
  }

  return playing.sort(
    (playerA, playerB) =>
      playerB.score - playerA.score || playerA.friendlyName.localeCompare(playerB.friendlyName)
  );
}

function isRouteSelected(route, pathname, basePath) {
  const cleanPath = String(pathname || "").replace(/\/+$/, "") || "/";
  const cleanUrl = String(route.url || "").replace(/\/+$/, "");

  if (cleanUrl && cleanPath === cleanUrl) {
    return true;
  }
  if (route.match_root && basePath && cleanPath === basePath.replace(/\/+$/, "")) {
    return true;
  }
  if (Array.isArray(route.match_prefixes)) {
    for (const prefix of route.match_prefixes) {
      if (prefix && cleanPath.includes(prefix)) {
        return true;
      }
    }
  }
  return false;
}

const MEDIA_MINIMIZED_STORAGE_KEY = "mj_navbar_media_minimized_v1";
const CUSTOM_ROUTES_STORAGE_KEY = "mj_navbar_custom_routes_v1";
const CUSTOMIZE_NAVBAR_HASH = "#customize-navbar";
const MAX_CUSTOM_MIDDLE_ROUTES = 4;

const ROUTE_ACCENT_COLORS = {
  home: { fg: "var(--primary-color, #03a9f4)", bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.15)" },
  media: { fg: "var(--green-color, var(--success-color, #4caf50))", bg: "rgba(var(--rgb-green-color, 76, 175, 80), 0.16)" },
  energy: { fg: "var(--amber-color, var(--warning-color, #ff9800))", bg: "rgba(var(--rgb-amber-color, 255, 193, 7), 0.18)" },
  vehicles: { fg: "var(--info-color, #03a9f4)", bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.15)" },
  lights: { fg: "var(--amber-color, var(--warning-color, #ff9800))", bg: "rgba(var(--rgb-amber-color, 255, 193, 7), 0.18)" },
  climate: { fg: "var(--error-color, #f44336)", bg: "rgba(var(--rgb-error-color, 244, 67, 54), 0.15)" },
  security: { fg: "var(--blue-color, #2196f3)", bg: "rgba(var(--rgb-blue-color, 33, 150, 243), 0.15)" },
  weather: { fg: "var(--info-color, #03a9f4)", bg: "rgba(var(--rgb-info-color, 3, 169, 244), 0.15)" },
  calendar: { fg: "var(--purple-color, #9c27b0)", bg: "rgba(var(--rgb-purple-color, 156, 39, 176), 0.15)" },
  sensors: { fg: "#26a69a", bg: "rgba(38, 166, 154, 0.16)" },
  automations: { fg: "var(--primary-color, #03a9f4)", bg: "rgba(var(--rgb-primary-color, 3, 169, 244), 0.15)" },
  system: { fg: "var(--green-color, var(--success-color, #4caf50))", bg: "rgba(var(--rgb-green-color, 76, 175, 80), 0.16)" },
  more: { fg: "var(--secondary-text-color)", bg: "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.1)" },
};

function getRouteAccentStyle(routeId) {
  const accent = ROUTE_ACCENT_COLORS[routeId] || ROUTE_ACCENT_COLORS.more;
  return `background:${accent.bg};color:${accent.fg};`;
}

function readStoredCustomRouteIds() {
  return readEffectiveNavbarRoutes();
}

function writeStoredCustomRouteIds(routeIds) {
  const capped = Array.isArray(routeIds) ? routeIds.slice(0, MAX_CUSTOM_MIDDLE_ROUTES) : null;
  writeEffectiveNavbarRoutes(capped, { hass: NavbarPortalManager?.lastHass || null });
}

function resolveEffectiveRoutes(config) {
  const defaultRoutes = Array.isArray(config?.routes) ? config.routes : [];
  const availableRoutes = Array.isArray(config?.available_routes) ? config.available_routes : [];
  if (defaultRoutes.length === 0 || availableRoutes.length === 0) {
    return {
      routes: defaultRoutes,
      middleIds: [],
      availableById: new Map(),
      canCustomize: false,
    };
  }

  const homeRoute = defaultRoutes.find((r) => r.id === "home") || defaultRoutes[0];
  const moreRoute =
    defaultRoutes.find((r) => r.id === "more") || defaultRoutes[defaultRoutes.length - 1];
  const defaultMiddleRoutes = defaultRoutes.filter((r) => r !== homeRoute && r !== moreRoute);
  const availableById = new Map(availableRoutes.map((r) => [r.id, r]));

  const storedIds = readStoredCustomRouteIds();
  let chosenMiddleRoutes = defaultMiddleRoutes;
  if (storedIds !== null) {
    const uniqueValid = [];
    for (const id of storedIds) {
      if (availableById.has(id) && !uniqueValid.includes(id)) {
        uniqueValid.push(id);
      }
      if (uniqueValid.length >= MAX_CUSTOM_MIDDLE_ROUTES) {
        break;
      }
    }
    chosenMiddleRoutes = uniqueValid.map((id) => availableById.get(id));
  }

  const pinnedRouteIds = new Set(chosenMiddleRoutes.map((r) => r.id).filter(Boolean));
  const unpinnedMorePrefixes = [];
  for (const availRoute of availableRoutes) {
    if (pinnedRouteIds.has(availRoute.id)) {
      continue;
    }
    const cleanSlug = String(availRoute.url || "").split("/").pop();
    if (cleanSlug) {
      unpinnedMorePrefixes.push(`/${cleanSlug}`);
    }
    if (Array.isArray(availRoute.match_prefixes)) {
      for (const prefix of availRoute.match_prefixes) {
        if (prefix && !unpinnedMorePrefixes.includes(prefix)) {
          unpinnedMorePrefixes.push(prefix);
        }
      }
    }
  }

  const adjustedMoreRoute = {
    ...moreRoute,
    match_prefixes: Array.from(new Set([...unpinnedMorePrefixes, "/system"])),
  };

  return {
    routes: [homeRoute, ...chosenMiddleRoutes, adjustedMoreRoute],
    middleIds: chosenMiddleRoutes.map((r) => r.id).filter(Boolean),
    availableById,
    canCustomize: availableRoutes.length > 0,
  };
}

function readStoredMediaMinimized() {
  try {
    return window.localStorage?.getItem(MEDIA_MINIMIZED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeStoredMediaMinimized(isMinimized) {
  try {
    if (isMinimized) {
      window.localStorage?.setItem(MEDIA_MINIMIZED_STORAGE_KEY, "1");
    } else {
      window.localStorage?.removeItem(MEDIA_MINIMIZED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function hasLoadedHassStates(hass) {
  if (!hass?.states || typeof hass.states !== "object") {
    return false;
  }
  for (const _ in hass.states) {
    return true;
  }
  return false;
}

/**
 * Shared singleton viewport portal so switching views inside the dashboard never flashes or duplicates the bar.
 */
const NavbarPortalManager = {
  portalEl: null,
  shadowRoot: null,
  styleEl: null,
  exitLayerEl: null,
  drawerLayerEl: null,
  mediaLayerEl: null,
  navLayerEl: null,
  stylesInstalled: false,
  activeHosts: new Set(),
  currentHost: null,
  lastHass: null,
  hasRenderedWithHass: false,
  resizeObserver: null,
  navShellResizeObserver: null,
  observedNavShellEl: null,
  sidebarMutationObserver: null,
  themeMutationObserver: null,
  colorSchemeMediaQuery: null,
  observedPanel: null,
  observedElements: new Set(),
  transitionBoundElements: new Set(),
  layoutTrackRafId: null,
  layoutTrackUntil: 0,
  listenersInstalled: false,
  lastNavRenderSignature: "",
  lastMediaRenderSignature: "",
  lastNavPositionInlineStyle: "",
  lastThemeKey: "",
  panelRect: { left: 0, width: window.innerWidth },
  headerRect: { top: 0, height: 56 },
  topBarFreeSpan: null,
  selectedMediaEntityId: null,
  mediaMinimized: readStoredMediaMinimized(),
  volumeOpen: false,
  groupOpen: false,
  isDraggingVolume: false,
  isSwipingMedia: false,
  isDraggingCustomizer: false,
  pendingDeferredRender: false,
  activeSwipeCleanup: null,
  activeCustomizerDragCleanup: null,
  pendingGroupPeers: new Map(),
  lastSwipeDirection: null,
  lastMediaTransition: null,
  hadActiveMedia: false,
  wasOnMediaRoute: false,
  wasMediaPillVisible: false,
  wasMediaFabVisible: false,
  wasGroupDrawerOpen: false,
  lastRenderedPathname: "",
  lastBasePath: "",
  routeHistory: [],
  isSyntheticRouteHistory: false,
  lastLayoutClearanceArgs: null,
  customizerOpen: false,
  customizerHistoryMode: null,
  customizerDialogEl: null,
  customizerBodyEl: null,
  customizerCloseTimer: null,
  customizerLayerEl: null,
  closeSwitcherDropdown: null,
  navHoldTimer: null,
  appearAnimUntil: 0,
  appearAnimTimer: null,
  swipeAnimTimer: null,
  pausedExpiryTimer: null,
  pausedExpiryTargetAt: 0,
  unavailableExpiryTimer: null,
  unavailableExpiryTargetAt: 0,
  unmountHideTimer: null,
  volumeAutoCloseTimer: null,
  volumeCommitTimer: null,
  mediaHoldTimer: null,
  progressInterval: null,
  activeProgressMeta: null,

  setMediaMinimized(isMinimized) {
    const nextValue = Boolean(isMinimized);
    if (this.mediaMinimized === nextValue) {
      return;
    }
    this.mediaMinimized = nextValue;
    writeStoredMediaMinimized(nextValue);
  },

  spawnExitAnimation(sourceElement, exitClassName, classesToRemove = [], durationMs = 240) {
    if (!sourceElement || !this.exitLayerEl) {
      return;
    }
    const cloneElement = sourceElement.cloneNode(true);
    cloneElement.removeAttribute("id");
    cloneElement.querySelectorAll("[id]").forEach((childEl) => childEl.removeAttribute("id"));
    if (Array.isArray(classesToRemove) && classesToRemove.length > 0) {
      cloneElement.classList.remove(...classesToRemove);
    }
    cloneElement.classList.add(exitClassName);
    cloneElement.setAttribute("aria-hidden", "true");
    cloneElement.style.pointerEvents = "none";
    this.exitLayerEl.appendChild(cloneElement);

    let isRemoved = false;
    const removeClone = () => {
      if (isRemoved) {
        return;
      }
      isRemoved = true;
      cloneElement.remove();
    };
    cloneElement.addEventListener("animationend", removeClone, { once: true });
    window.setTimeout(removeClone, durationMs + 70);
  },

  clearExitLayer(selector = null) {
    if (!this.exitLayerEl) {
      return;
    }
    if (selector) {
      this.exitLayerEl.querySelectorAll(selector).forEach((el) => el.remove());
      return;
    }
    this.exitLayerEl.replaceChildren();
  },

  clearMediaTimers() {
    if (this.appearAnimTimer !== null) {
      window.clearTimeout(this.appearAnimTimer);
      this.appearAnimTimer = null;
    }
    this.appearAnimUntil = 0;
    if (this.swipeAnimTimer !== null) {
      window.clearTimeout(this.swipeAnimTimer);
      this.swipeAnimTimer = null;
    }
    if (this.pausedExpiryTimer !== null) {
      window.clearTimeout(this.pausedExpiryTimer);
      this.pausedExpiryTimer = null;
    }
    this.pausedExpiryTargetAt = 0;
    if (this.unavailableExpiryTimer !== null) {
      window.clearTimeout(this.unavailableExpiryTimer);
      this.unavailableExpiryTimer = null;
    }
    this.unavailableExpiryTargetAt = 0;
    if (this.unmountHideTimer !== null) {
      window.clearTimeout(this.unmountHideTimer);
      this.unmountHideTimer = null;
    }
    if (typeof this.activeSwipeCleanup === "function") {
      const cleanup = this.activeSwipeCleanup;
      this.activeSwipeCleanup = null;
      cleanup();
    }
    this.isSwipingMedia = false;
    this.pendingDeferredRender = false;
    if (this.volumeAutoCloseTimer !== null) {
      window.clearTimeout(this.volumeAutoCloseTimer);
      this.volumeAutoCloseTimer = null;
    }
    if (this.volumeCommitTimer !== null) {
      window.clearTimeout(this.volumeCommitTimer);
      this.volumeCommitTimer = null;
    }
    if (this.mediaHoldTimer !== null) {
      window.clearTimeout(this.mediaHoldTimer);
      this.mediaHoldTimer = null;
    }
    if (this.progressInterval !== null) {
      window.clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
    this.activeProgressMeta = null;
  },

  scheduleVolumeAutoClose() {
    if (this.volumeAutoCloseTimer !== null) {
      window.clearTimeout(this.volumeAutoCloseTimer);
    }
    this.volumeAutoCloseTimer = window.setTimeout(() => {
      this.volumeAutoCloseTimer = null;
      if (this.volumeOpen && !this.isDraggingVolume) {
        this.volumeOpen = false;
        this.render(true);
      }
    }, 6000);
  },

  syncUnavailableExpiryTimer(soonestExpiryMs) {
    if (!soonestExpiryMs || soonestExpiryMs <= 0) {
      if (this.unavailableExpiryTimer !== null) {
        window.clearTimeout(this.unavailableExpiryTimer);
        this.unavailableExpiryTimer = null;
      }
      this.unavailableExpiryTargetAt = 0;
      return;
    }
    if (this.unavailableExpiryTimer !== null && this.unavailableExpiryTargetAt === soonestExpiryMs) {
      return;
    }
    if (this.unavailableExpiryTimer !== null) {
      window.clearTimeout(this.unavailableExpiryTimer);
      this.unavailableExpiryTimer = null;
    }
    this.unavailableExpiryTargetAt = soonestExpiryMs;
    const delayMs = Math.min(2147483000, Math.max(250, soonestExpiryMs - Date.now() + 150));
    this.unavailableExpiryTimer = window.setTimeout(() => {
      this.unavailableExpiryTimer = null;
      this.unavailableExpiryTargetAt = 0;
      this.render(true);
    }, delayMs);
  },

  syncPausedExpiryTimer(players) {
    const soonestExpiry = resolveSoonestPausedExpiry(players);
    if (soonestExpiry === 0) {
      if (this.pausedExpiryTimer !== null) {
        window.clearTimeout(this.pausedExpiryTimer);
        this.pausedExpiryTimer = null;
      }
      this.pausedExpiryTargetAt = 0;
      return;
    }
    if (this.pausedExpiryTimer !== null && this.pausedExpiryTargetAt === soonestExpiry) {
      return;
    }
    if (this.pausedExpiryTimer !== null) {
      window.clearTimeout(this.pausedExpiryTimer);
      this.pausedExpiryTimer = null;
    }
    this.pausedExpiryTargetAt = soonestExpiry;
    const delayMs = Math.max(250, soonestExpiry - Date.now() + 150);
    this.pausedExpiryTimer = window.setTimeout(() => {
      this.pausedExpiryTimer = null;
      this.pausedExpiryTargetAt = 0;
      this.render(true);
    }, delayMs);
  },

  syncProgressTicker(primaryPlayer) {
    if (
      primaryPlayer &&
      primaryPlayer.isPlaying &&
      primaryPlayer.mediaDuration > 0 &&
      !this.volumeOpen &&
      !this.mediaMinimized
    ) {
      this.activeProgressMeta = {
        mediaDuration: primaryPlayer.mediaDuration,
        mediaPosition: primaryPlayer.mediaPosition,
        mediaPositionUpdatedAt: primaryPlayer.mediaPositionUpdatedAt,
      };
      if (this.progressInterval === null) {
        this.progressInterval = window.setInterval(() => {
          if (!this.activeProgressMeta || !this.shadowRoot) {
            return;
          }
          const fillEl = this.shadowRoot.getElementById("media-progress-fill");
          if (!fillEl) {
            return;
          }
          const percent = computeMediaProgressPercent(this.activeProgressMeta);
          if (percent !== null) {
            fillEl.style.width = `${percent.toFixed(1)}%`;
          }
        }, 2000);
      }
      return;
    }
    this.activeProgressMeta = null;
    if (this.progressInterval !== null) {
      window.clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  },

  buildGroupDrawerHtml(primaryPlayer, groupDrawerStyle, positionClass, language, { animateIn = false } = {}) {
    if (!primaryPlayer || !primaryPlayer.canGroup) {
      return "";
    }
    const groupMemberSet = new Set(
      primaryPlayer.groupMembers.length > 0
        ? primaryPlayer.groupMembers
        : [primaryPlayer.entityId]
    );
    const drawerAnimClass = animateIn ? "drawer-pop-in" : "";
    return `
      <div
        class="media-group-drawer ${positionClass} ${drawerAnimClass}"
        style="${groupDrawerStyle}"
        id="media-group-drawer"
      >
        <div class="group-drawer-header">
          <div class="group-drawer-title">
            <ha-icon icon="mdi:speaker-multiple"></ha-icon>
            <span>${escapeHtml(translate("media.group", language))}</span>
            <span class="group-count-pill">${groupMemberSet.size}/${primaryPlayer.groupPeers.length}</span>
          </div>
          <button
            type="button"
            class="media-btn media-btn-sm"
            id="media-group-close-btn"
            aria-label="${escapeHtml(translate("media.group_close", language))}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="group-peer-list">
          ${primaryPlayer.groupPeers
            .map((peer) => {
              const isLeader = peer.entityId === primaryPlayer.groupLeaderId;
              const isMember = isLeader || groupMemberSet.has(peer.entityId);
              const isPending = this.pendingGroupPeers.has(peer.entityId);
              return `
                <div class="group-peer-row ${isMember ? "is-member" : ""} ${isPending ? "is-pending" : ""}">
                  <button
                    type="button"
                    class="group-peer-toggle"
                    data-peer-id="${escapeHtml(peer.entityId)}"
                    data-peer-name="${escapeHtml(peer.friendlyName)}"
                    data-member="${isMember ? "1" : "0"}"
                    data-leader="${isLeader ? "1" : "0"}"
                    ${isLeader || isPending ? "disabled" : ""}
                  >
                    <span class="group-check ${isMember && !isPending ? "checked" : ""}">
                      ${
                        isPending
                          ? `<span class="mj-spin-sm"></span>`
                          : `<ha-icon icon="${isMember ? "mdi:check" : "mdi:plus"}"></ha-icon>`
                      }
                    </span>
                    <span class="group-peer-name">${escapeHtml(peer.friendlyName)}</span>
                    ${
                      isLeader
                        ? `<span class="group-leader-tag">${escapeHtml(translate("media.group_leader", language))}</span>`
                        : ""
                    }
                  </button>
                  ${
                    isMember && peer.supportsVolume
                      ? `
                        <div class="group-peer-vol">
                          <div
                            class="mj-slider-track group-vol-slider"
                            role="slider"
                            tabindex="0"
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-valuenow="${peer.volumePercent}"
                            aria-label="${escapeHtml(peer.friendlyName)}"
                            data-peer-vol-id="${escapeHtml(peer.entityId)}"
                            data-value="${peer.volumePercent}"
                            style="--slider-pct:${peer.volumePercent}%;--slider-ratio:${(peer.volumePercent / 100).toFixed(4)};"
                          >
                            <div class="mj-slider-rail">
                              <div class="mj-slider-fill"><div class="mj-slider-thumb"></div></div>
                            </div>
                          </div>
                          <span class="group-vol-pct">${peer.volumePercent}%</span>
                        </div>
                      `
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  },

  bindGroupDrawerEvents(primaryPlayer, language, hass, host) {
    const drawerRoot = this.drawerLayerEl || this.shadowRoot;
    if (!drawerRoot || !primaryPlayer) {
      return;
    }
    drawerRoot.querySelector("#media-group-close-btn")?.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      triggerHaptic("selection");
      this.dismissGroupDrawerInPlace();
    });

    drawerRoot.querySelectorAll(".group-peer-toggle").forEach((toggleBtn) => {
      toggleBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const peerId = toggleBtn.getAttribute("data-peer-id");
        const peerName = toggleBtn.getAttribute("data-peer-name") || peerId;
        const isLeader = toggleBtn.getAttribute("data-leader") === "1";
        const isMember = toggleBtn.getAttribute("data-member") === "1";
        if (!peerId || isLeader || !hass || this.pendingGroupPeers.has(peerId)) {
          return;
        }
        triggerHaptic("light");
        this.pendingGroupPeers.set(peerId, {
          targetInGroup: !isMember,
          startedAt: Date.now(),
        });
        this.render(true);
        if (isMember) {
          clearPlayerActivityHistory(peerId);
        }
        const callPromise = isMember
          ? hass.callService("media_player", "unjoin", { entity_id: peerId })
          : hass.callService("media_player", "join", {
              entity_id: primaryPlayer.groupLeaderId || primaryPlayer.entityId,
              group_members: [peerId],
            });
        Promise.resolve(callPromise)
          .then(() => {
            if (isMember) {
              clearPlayerActivityHistory(peerId);
            }
          })
          .catch(() => {
            this.pendingGroupPeers.delete(peerId);
            this.render(true);
            showHostNotification(
              host,
              translate("media.group_error", language, { name: peerName })
            );
          });
      });
    });

    drawerRoot.querySelectorAll(".group-vol-slider").forEach((peerSlider) => {
      const peerId = peerSlider.getAttribute("data-peer-vol-id");
      const pctLabel = peerSlider.parentElement?.querySelector(".group-vol-pct");
      let peerCommitTimer = null;
      const sendPeerVol = (percentValue) => {
        if (!peerId) {
          return;
        }
        const normalized = Math.max(0, Math.min(1, Number(percentValue) / 100));
        hass?.callService("media_player", "volume_set", {
          entity_id: peerId,
          volume_level: Number(normalized.toFixed(2)),
        });
      };
      bindAxisLockedSlider(peerSlider, {
        min: 0,
        max: 100,
        onDragStart: () => {
          this.isDraggingVolume = true;
        },
        onInput: (nextPercent) => {
          if (pctLabel) {
            pctLabel.textContent = `${nextPercent}%`;
          }
          if (peerCommitTimer === null) {
            peerCommitTimer = window.setTimeout(() => {
              peerCommitTimer = null;
              sendPeerVol(Number(peerSlider.getAttribute("data-value") ?? nextPercent));
            }, 120);
          }
        },
        onCommit: (nextPercent) => {
          if (peerCommitTimer !== null) {
            window.clearTimeout(peerCommitTimer);
            peerCommitTimer = null;
          }
          sendPeerVol(nextPercent);
        },
        onDragEnd: () => {
          this.isDraggingVolume = false;
          if (this.pendingDeferredRender) {
            window.setTimeout(() => {
              if (this.pendingDeferredRender && !this.isDraggingVolume && !this.isSwipingMedia) {
                this.pendingDeferredRender = false;
                this.render(false);
              }
            }, 320);
          }
        },
      });
    });
  },

  openGroupDrawerInPlace() {
    const ctx = this.lastGroupDrawerContext;
    if (!ctx || !ctx.primaryPlayer?.canGroup || !this.drawerLayerEl) {
      this.groupOpen = true;
      this.volumeOpen = false;
      this.render(true);
      return;
    }
    this.groupOpen = true;
    this.wasGroupDrawerOpen = true;
    this.volumeOpen = false;
    this.clearExitLayer(".drawer-pop-out");
    this.drawerLayerEl.innerHTML = this.buildGroupDrawerHtml(
      ctx.primaryPlayer,
      ctx.groupDrawerStyle,
      ctx.positionClass,
      ctx.language,
      { animateIn: true }
    );
    this.bindGroupDrawerEvents(ctx.primaryPlayer, ctx.language, ctx.hass, ctx.host);
    const groupBtnEl = this.shadowRoot?.getElementById("media-group-btn");
    groupBtnEl?.classList.add("media-btn-active");
    this.lastMediaRenderSignature = "";
  },

  dismissGroupDrawerInPlace() {
    if (!this.groupOpen) {
      return;
    }
    this.groupOpen = false;
    this.wasGroupDrawerOpen = false;
    const drawerEl = this.shadowRoot?.getElementById("media-group-drawer");
    if (drawerEl) {
      this.spawnExitAnimation(drawerEl, "drawer-pop-out", ["drawer-pop-in"], 175);
      drawerEl.remove();
    }
    if (this.drawerLayerEl) {
      this.drawerLayerEl.innerHTML = "";
    }
    const groupBtnEl = this.shadowRoot?.getElementById("media-group-btn");
    if (groupBtnEl && !groupBtnEl.querySelector(".btn-mini-badge")) {
      groupBtnEl.classList.remove("media-btn-active");
    }
    this.lastMediaRenderSignature = "";
  },

  ensurePortal() {
    if (!this.portalEl) {
      this.portalEl = document.createElement("div");
      this.portalEl.id = "mj-navbar-portal";
      this.portalEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:5;";
      this.shadowRoot = this.portalEl.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `
        <style id="mj-navbar-styles"></style>
        <div id="mj-navbar-exit-layer"></div>
        <div id="mj-navbar-drawer-layer"></div>
        <div id="mj-navbar-media-layer"></div>
        <div id="mj-navbar-nav-layer"></div>
        <div id="mj-navbar-customizer-layer"></div>
      `;
      this.styleEl = this.shadowRoot.getElementById("mj-navbar-styles");
      this.exitLayerEl = this.shadowRoot.getElementById("mj-navbar-exit-layer");
      this.drawerLayerEl = this.shadowRoot.getElementById("mj-navbar-drawer-layer");
      this.mediaLayerEl = this.shadowRoot.getElementById("mj-navbar-media-layer");
      this.navLayerEl = this.shadowRoot.getElementById("mj-navbar-nav-layer");
      this.customizerLayerEl = this.shadowRoot.getElementById("mj-navbar-customizer-layer");
      this.stylesInstalled = false;
      document.body.appendChild(this.portalEl);
    }
    if (!this.listenersInstalled) {
      this.listenersInstalled = true;
      const onLocationOrResize = (event) => {
        const isResize =
          event?.type === "resize" || event?.type === "orientationchange";
        if (!isResize && this.lastBasePath) {
          this.syncDynamicSubviewBackPath(
            window.location.pathname || "/",
            this.lastBasePath,
            this.lastEffective,
            this.getLiveHass()
          );
        }
        this.observePanel(false);
        this.measurePanelBounds();
        if (event?.type === "popstate" && this.customizerOpen) {
          const poppedHashCustomizer =
            this.customizerHistoryMode === "hash" &&
            window.location.hash !== CUSTOMIZE_NAVBAR_HASH;
          const poppedStateCustomizer =
            this.customizerHistoryMode === "state" &&
            !window.history.state?.__mjNavbarCustomizer;
          const poppedFallbackCustomizer =
            this.customizerHistoryMode === null &&
            window.location.hash !== CUSTOMIZE_NAVBAR_HASH;
          if (poppedHashCustomizer || poppedStateCustomizer || poppedFallbackCustomizer) {
            if (typeof event.stopImmediatePropagation === "function") {
              event.stopImmediatePropagation();
            }
            this.closeCustomizerDialog({ fromPopState: true });
            return;
          }
        }
        if (window.location.hash === CUSTOMIZE_NAVBAR_HASH && !this.customizerOpen) {
          this.openCustomizerDialog({ fromHash: true });
          return;
        }
        if (
          window.location.hash !== CUSTOMIZE_NAVBAR_HASH &&
          this.customizerOpen &&
          this.customizerHistoryMode === "hash"
        ) {
          this.closeCustomizerDialog({ fromPopState: true });
          return;
        }
        this.render(false);
        if (isResize || event?.type === "location-changed") {
          this.startLayoutTransitionTracking(isResize ? 320 : 280);
        }
      };
      const onSidebarAction = () => {
        this.observePanel(false);
        this.startLayoutTransitionTracking(380);
      };
      const onThemeEnvironmentChange = () => {
        window.requestAnimationFrame(() => {
          this.lastThemeKey = "";
          if (this.currentHost) {
            this.syncThemeVars(this.currentHost);
            this.render(false);
          }
        });
      };
      const onKeyDown = (keyEvent) => {
        if (keyEvent.key === "Escape") {
          if (this.groupOpen) {
            this.dismissGroupDrawerInPlace();
          } else if (this.volumeOpen) {
            this.volumeOpen = false;
            this.isDraggingVolume = false;
            this.render(true);
          }
        }
      };
      const onGlobalPointerDown = (pointerEvent) => {
        if (!this.groupOpen || this.isDraggingVolume) {
          return;
        }
        const path =
          typeof pointerEvent.composedPath === "function" ? pointerEvent.composedPath() : [];
        const drawerEl = this.shadowRoot?.getElementById("media-group-drawer");
        const mediaPillEl = this.shadowRoot?.getElementById("media-pill");
        if ((drawerEl && path.includes(drawerEl)) || (mediaPillEl && path.includes(mediaPillEl))) {
          return;
        }
        this.dismissGroupDrawerInPlace();
      };
      const onAppForeground = () => {
        if (!document.hidden && this.currentHost) {
          this.render(false);
        }
      };
      window.addEventListener("location-changed", onLocationOrResize, true);
      window.addEventListener("popstate", onLocationOrResize, true);
      window.addEventListener("hashchange", onLocationOrResize, true);
      window.addEventListener("resize", onLocationOrResize);
      window.addEventListener("orientationchange", onLocationOrResize);
      window.visualViewport?.addEventListener?.("resize", onLocationOrResize);
      window.__mjSyncTopLevelHeader = (targetPath) => {
        if (!this.lastBasePath) {
          return;
        }
        this.syncDynamicSubviewBackPath(
          targetPath || window.location.pathname || "/",
          this.lastBasePath,
          this.lastEffective,
          this.getLiveHass()
        );
      };
      window.addEventListener("hass-toggle-menu", onSidebarAction, true);
      window.addEventListener("hass-dock-sidebar", onSidebarAction, true);
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("focus", onAppForeground);
      document.addEventListener("visibilitychange", onAppForeground);
      window.addEventListener("pointerdown", onGlobalPointerDown, {
        capture: true,
        passive: true,
      });
      if (typeof window.matchMedia === "function") {
        this.colorSchemeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        this.colorSchemeMediaQuery?.addEventListener?.("change", onThemeEnvironmentChange);
      }
      this._onThemeEnvironmentChange = onThemeEnvironmentChange;
    }
    if (!this.themeMutationObserver && typeof MutationObserver === "function" && document.documentElement) {
      this.themeMutationObserver = new MutationObserver(this._onThemeEnvironmentChange || (() => {}));
      this.themeMutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["style", "class"],
      });
    }
    this.observePanel();
  },

  startLayoutTransitionTracking(durationMs = 360) {
    const targetUntil = Date.now() + Math.max(80, Number(durationMs || 360));
    this.layoutTrackUntil = Math.max(this.layoutTrackUntil, targetUntil);
    if (this.layoutTrackRafId !== null) {
      return;
    }
    const tick = () => {
      this.layoutTrackRafId = null;
      if (this.activeHosts.size === 0 || !this.portalEl || this.portalEl.style.display === "none") {
        this.layoutTrackUntil = 0;
        return;
      }
      this.observePanel(false);
      this.measurePanelBounds();
      this.render(false);
      if (Date.now() < this.layoutTrackUntil) {
        this.layoutTrackRafId = window.requestAnimationFrame(tick);
      }
    };
    this.layoutTrackRafId = window.requestAnimationFrame(tick);
  },

  stopLayoutTransitionTracking() {
    if (this.layoutTrackRafId !== null) {
      window.cancelAnimationFrame(this.layoutTrackRafId);
      this.layoutTrackRafId = null;
    }
    this.layoutTrackUntil = 0;
  },

  observePanel(shouldMeasure = true) {
    const haMain = findHomeAssistantMainElement();
    const panel = findLovelacePanelElement();
    const drawer = haMain?.shadowRoot?.querySelector("ha-drawer") || null;
    const sidebar = haMain?.shadowRoot?.querySelector("ha-sidebar") || null;
    const huiRoot = panel?.shadowRoot?.querySelector("hui-root") || null;
    const toolbar =
      huiRoot?.shadowRoot?.querySelector(".toolbar") ||
      huiRoot?.shadowRoot?.querySelector(".header") ||
      huiRoot?.shadowRoot?.querySelector("app-toolbar") ||
      null;

    if (panel && panel !== this.observedPanel) {
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
      }
      this.observedElements.clear();
      this.observedPanel = panel;
    }

    if (typeof ResizeObserver === "function") {
      if (!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(() => {
          const prevLeft = this.panelRect.left;
          const prevWidth = this.panelRect.width;
          this.measurePanelBounds();
          const boundsChanged =
            this.panelRect.left !== prevLeft || this.panelRect.width !== prevWidth;
          this.render(false);
          if (boundsChanged) {
            this.startLayoutTransitionTracking(320);
          }
        });
      }
      for (const candidate of [panel, sidebar, drawer, toolbar]) {
        if (candidate && !this.observedElements.has(candidate)) {
          this.observedElements.add(candidate);
          this.resizeObserver.observe(candidate);
        }
      }
    }

    if (typeof MutationObserver === "function" && (haMain || drawer)) {
      if (!this.sidebarMutationObserver) {
        this.sidebarMutationObserver = new MutationObserver(() => {
          this.startLayoutTransitionTracking(260);
        });
      }
      for (const target of [haMain, drawer, sidebar]) {
        if (target && !target.__mjNavbarMutObserved) {
          target.__mjNavbarMutObserved = true;
          this.sidebarMutationObserver.observe(target, {
            attributes: true,
            attributeFilter: ["expanded", "narrow", "open", "type"],
          });
        }
      }
    }

    for (const animatedTarget of [drawer, sidebar, panel]) {
      if (animatedTarget && !this.transitionBoundElements.has(animatedTarget)) {
        this.transitionBoundElements.add(animatedTarget);
        const onTransition = () => this.startLayoutTransitionTracking(340);
        animatedTarget.addEventListener("transitionstart", onTransition, { passive: true });
        animatedTarget.addEventListener("transitionend", onTransition, { passive: true });
      }
    }

    if (shouldMeasure) {
      this.measurePanelBounds();
    }
  },

  disconnectNavShellObserver() {
    if (this.navShellResizeObserver) {
      this.navShellResizeObserver.disconnect();
      this.navShellResizeObserver = null;
    }
    this.observedNavShellEl = null;
  },

  observeNavShell(navShellElement) {
    if (!navShellElement) {
      this.disconnectNavShellObserver();
      return;
    }
    if (this.observedNavShellEl === navShellElement) {
      return;
    }
    this.observedNavShellEl = navShellElement;
    if (typeof ResizeObserver === "function") {
      if (!this.navShellResizeObserver) {
        this.navShellResizeObserver = new ResizeObserver(() => {
          this.syncActiveIndicator({ animate: false });
        });
      } else {
        this.navShellResizeObserver.disconnect();
      }
      this.navShellResizeObserver.observe(navShellElement);
    }
    if (!navShellElement.__mjIndicatorTransitionBound) {
      navShellElement.__mjIndicatorTransitionBound = true;
      navShellElement.addEventListener(
        "transitionend",
        (transitionEvent) => {
          if (transitionEvent.target === navShellElement) {
            this.syncActiveIndicator({ animate: false });
          }
        },
        { passive: true }
      );
    }
  },

  syncActiveIndicator({ animate = false, previousSnapshot = null } = {}) {
    const navShellElement = this.shadowRoot?.getElementById("mj-nav-shell");
    const navIndicatorElement = this.shadowRoot?.getElementById("mj-nav-indicator");
    if (!navShellElement || !navIndicatorElement) {
      return;
    }

    const isDesktopTop = navShellElement.classList.contains("desktop-top");
    const modeClass = this.lastIndicatorModeClass || "";
    const selectedButton = navShellElement.querySelector(".nav-btn.selected");
    const targetElement = selectedButton
      ? isDesktopTop
        ? selectedButton
        : selectedButton.querySelector(".icon-pill") || selectedButton
      : null;

    if (!selectedButton || !targetElement) {
      navShellElement.classList.remove("has-sliding-indicator");
      navIndicatorElement.classList.remove("is-visible");
      this.lastActiveIndicatorTarget = null;
      return;
    }

    const shellRect = navShellElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    if (!(targetRect.width > 0 && targetRect.height > 0)) {
      navShellElement.classList.remove("has-sliding-indicator");
      navIndicatorElement.classList.remove("is-visible");
      return;
    }

    const nextRouteId = selectedButton.getAttribute("data-route-id") || "";
    const nextRect = {
      modeClass,
      routeId: nextRouteId,
      left: targetRect.left - shellRect.left - (navShellElement.clientLeft || 0),
      top: targetRect.top - shellRect.top - (navShellElement.clientTop || 0),
      width: targetRect.width,
      height: targetRect.height,
    };

    navShellElement.classList.add("has-sliding-indicator");

    if (!animate) {
      const previousTarget = this.lastActiveIndicatorTarget;
      const isAlreadyAligned =
        Boolean(previousTarget) &&
        navIndicatorElement.classList.contains("is-visible") &&
        previousTarget.modeClass === nextRect.modeClass &&
        previousTarget.routeId === nextRect.routeId &&
        Math.abs(previousTarget.left - nextRect.left) < 0.5 &&
        Math.abs(previousTarget.top - nextRect.top) < 0.5 &&
        Math.abs(previousTarget.width - nextRect.width) < 0.5 &&
        Math.abs(previousTarget.height - nextRect.height) < 0.5;
      if (isAlreadyAligned) {
        return;
      }
    }

    const canSlide =
      animate &&
      Boolean(previousSnapshot) &&
      previousSnapshot.modeClass === modeClass &&
      Boolean(previousSnapshot.routeId) &&
      Boolean(nextRouteId) &&
      previousSnapshot.routeId !== nextRouteId;

    if (canSlide) {
      navIndicatorElement.classList.add("no-anim", "is-visible");
      navIndicatorElement.style.width = `${previousSnapshot.width.toFixed(1)}px`;
      navIndicatorElement.style.height = `${previousSnapshot.height.toFixed(1)}px`;
      navIndicatorElement.style.transform = `translate3d(${previousSnapshot.left.toFixed(1)}px, ${previousSnapshot.top.toFixed(1)}px, 0)`;
      void navIndicatorElement.offsetWidth;
      navIndicatorElement.classList.remove("no-anim");
      navIndicatorElement.style.width = `${nextRect.width.toFixed(1)}px`;
      navIndicatorElement.style.height = `${nextRect.height.toFixed(1)}px`;
      navIndicatorElement.style.transform = `translate3d(${nextRect.left.toFixed(1)}px, ${nextRect.top.toFixed(1)}px, 0)`;
    } else {
      navIndicatorElement.classList.add("no-anim", "is-visible");
      navIndicatorElement.style.width = `${nextRect.width.toFixed(1)}px`;
      navIndicatorElement.style.height = `${nextRect.height.toFixed(1)}px`;
      navIndicatorElement.style.transform = `translate3d(${nextRect.left.toFixed(1)}px, ${nextRect.top.toFixed(1)}px, 0)`;
      void navIndicatorElement.offsetWidth;
      navIndicatorElement.classList.remove("no-anim");
    }
    this.lastActiveIndicatorTarget = nextRect;
  },

  measurePanelBounds() {
    const panel = findLovelacePanelElement();
    let headerTop = 0;
    let headerHeight = 56;
    let measuredPanelLeft = null;
    let measuredPanelWidth = null;
    let freeSpan = null;

    if (panel) {
      const panelBounds = panel.getBoundingClientRect();
      if (panelBounds.width > 0) {
        measuredPanelLeft = Math.max(0, Math.round(panelBounds.left));
        measuredPanelWidth = Math.round(panelBounds.width);
      }
      try {
        const huiRoot = panel.shadowRoot?.querySelector("hui-root");
        const injectedMenuBtn = huiRoot?.shadowRoot?.getElementById("mj-top-level-menu-btn");
        if (injectedMenuBtn) {
          const isNarrow = "narrow" in huiRoot ? Boolean(huiRoot.narrow) : false;
          if ("narrow" in huiRoot) {
            injectedMenuBtn.narrow = isNarrow;
          }
          const liveHass = this.getLiveHass();
          if (liveHass) {
            injectedMenuBtn.hass = liveHass;
          }
          injectedMenuBtn.hidden = !(
            isNarrow || liveHass?.dockedSidebar === "always_hidden"
          );
        }
        const headerEl =
          huiRoot?.shadowRoot?.querySelector(".toolbar") ||
          huiRoot?.shadowRoot?.querySelector(".header") ||
          huiRoot?.shadowRoot?.querySelector("app-toolbar");
        if (headerEl) {
          const headerBounds = headerEl.getBoundingClientRect();
          if (headerBounds.height >= 36 && headerBounds.height <= 96) {
            headerTop = Math.max(0, Math.round(headerBounds.top));
            headerHeight = Math.round(headerBounds.height);
          }
          if (headerBounds.width > 0) {
            measuredPanelLeft = Math.max(0, Math.round(headerBounds.left));
            measuredPanelWidth = Math.round(headerBounds.width);
          }

          if (measuredPanelLeft !== null && measuredPanelWidth !== null && measuredPanelWidth > 0) {
            const barRight = measuredPanelLeft + measuredPanelWidth;
            const barMidX = measuredPanelLeft + measuredPanelWidth / 2;
            let freeLeft = measuredPanelLeft + 16;
            let freeRight = barRight - 16;

            const navLeftCandidates = headerEl.querySelectorAll(
              "ha-menu-button, ha-icon-button-arrow-prev, [slot='navigationIcon']"
            );
            navLeftCandidates.forEach((el) => {
              const rect = el.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0 && rect.right < barMidX) {
                freeLeft = Math.max(freeLeft, Math.ceil(rect.right) + 12);
              }
            });

            const titleEl = headerEl.querySelector("[main-title], .main-title");
            if (titleEl) {
              const textRight = measureTextContentRightEdge(titleEl);
              if (textRight > 0 && textRight < barRight - 80) {
                freeLeft = Math.max(freeLeft, textRight + 16);
              }
            }

            const actionContainer = headerEl.querySelector(".action-items");
            if (actionContainer) {
              const actRect = actionContainer.getBoundingClientRect();
              if (actRect.width > 0 && actRect.left > measuredPanelLeft + 80) {
                freeRight = Math.min(freeRight, Math.floor(actRect.left) - 14);
              }
            } else {
              const rightCandidates = headerEl.querySelectorAll(
                "ha-icon-button, ha-button-menu, ha-assist-chip, [slot='actionItems']"
              );
              rightCandidates.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0 && rect.left > barMidX) {
                  freeRight = Math.min(freeRight, Math.floor(rect.left) - 14);
                }
              });
            }

            if (freeRight > freeLeft + 40) {
              freeSpan = { left: freeLeft, right: freeRight };
            }
          }
        }
      } catch {
        // Fall back to Home Assistant's default 56px header dimensions.
      }
    }

    this.headerRect = { top: headerTop, height: headerHeight };
    this.topBarFreeSpan = freeSpan;
    if (measuredPanelLeft !== null && measuredPanelWidth !== null && measuredPanelWidth > 0) {
      this.panelRect = { left: measuredPanelLeft, width: measuredPanelWidth };
    } else {
      this.panelRect = { left: 0, width: window.innerWidth };
    }
  },

  getLiveHass(hostElement = this.currentHost) {
    try {
      const haRoot = document.querySelector("home-assistant");
      if (haRoot?.hass?.states) {
        return haRoot.hass;
      }
    } catch {
      // Ignore DOM access errors.
    }
    return this.lastHass || hostElement?._hass || null;
  },

  clearTopLevelHeaderOverride() {
    try {
      const panel = findLovelacePanelElement();
      const huiRoot = panel?.shadowRoot?.querySelector("hui-root");
      if (huiRoot) {
        huiRoot.removeAttribute("data-mj-top-level");
        const menuBtn = huiRoot.shadowRoot?.getElementById("mj-top-level-menu-btn");
        if (menuBtn) {
          menuBtn.hidden = true;
        }
      }
    } catch {
      // Ignore shadow DOM access errors.
    }
  },

  syncDynamicSubviewBackPath(pathname, basePath, effective = null, hass = null) {
    const cleanBase = String(basePath || "").replace(/\/+$/, "");
    const cleanPath = String(pathname || "").replace(/\/+$/, "") || "/";
    if (cleanBase) {
      this.lastBasePath = cleanBase;
    }
    if (effective) {
      this.lastEffective = effective;
    }
    if (!cleanBase || (cleanPath !== cleanBase && !cleanPath.startsWith(`${cleanBase}/`))) {
      this.clearTopLevelHeaderOverride();
      return;
    }
    const homePath = `${cleanBase}/home`;
    const normalizedPath = cleanPath === cleanBase ? homePath : cleanPath;
    const viewSlug = normalizedPath.startsWith(`${cleanBase}/`)
      ? normalizedPath.slice(cleanBase.length + 1)
      : "";

    const activeTopLevelSlugs = new Set(["home", "more"]);
    if (Array.isArray(effective?.middleIds)) {
      for (const routeId of effective.middleIds) {
        if (routeId) {
          activeTopLevelSlugs.add(routeId);
        }
      }
    } else if (Array.isArray(effective?.routes)) {
      for (const route of effective.routes) {
        if (route?.id) {
          activeTopLevelSlugs.add(route.id);
        }
      }
    }

    const isTopLevelNavbarView = !viewSlug || activeTopLevelSlugs.has(viewSlug);

    if (isTopLevelNavbarView) {
      this.routeHistory = [normalizedPath];
      this.isSyntheticRouteHistory = false;
    } else {
      const history = this.routeHistory;
      const top = history[history.length - 1];
      if (top !== normalizedPath) {
        if (history.length >= 2 && history[history.length - 2] === normalizedPath) {
          history.pop();
        } else {
          if (history.length === 0) {
            history.push(homePath);
            this.isSyntheticRouteHistory = true;
          }
          history.push(normalizedPath);
          if (history.length > 24) {
            history.splice(1, history.length - 24);
          }
        }
      }
    }

    const previousPath =
      this.routeHistory.length >= 2
        ? this.routeHistory[this.routeHistory.length - 2]
        : homePath;

    try {
      const panel = findLovelacePanelElement();
      const huiRoot = panel?.shadowRoot?.querySelector("hui-root");
      if (huiRoot?.shadowRoot) {
        // Ensure top-level header style + native hamburger button exist for pinned navbar views.
        // Using CSS :has() makes the native vs injected menu button swap 100% atomic across
        // Home (subview: false), pinned top-level views (subview: true), and detail subviews,
        // preventing 0-button or 2-button title jumps and back-arrow flashes on any transition.
        let styleEl = huiRoot.shadowRoot.getElementById("mj-top-level-header-style");
        if (!styleEl) {
          styleEl = document.createElement("style");
          styleEl.id = "mj-top-level-header-style";
          huiRoot.shadowRoot.appendChild(styleEl);
        }
        const expectedHeaderCss = `
          :host([data-mj-top-level="1"]) ha-icon-button-arrow-prev {
            display: none !important;
          }
          #mj-top-level-menu-btn {
            display: none !important;
          }
          :host([data-mj-top-level="1"]) .toolbar:not(:has(> ha-menu-button:not(#mj-top-level-menu-btn))) > #mj-top-level-menu-btn:not([hidden]),
          :host([data-mj-top-level="1"]) app-toolbar:not(:has(> ha-menu-button:not(#mj-top-level-menu-btn))) > #mj-top-level-menu-btn:not([hidden]) {
            display: inline-flex !important;
          }
        `;
        if (styleEl.textContent !== expectedHeaderCss) {
          styleEl.textContent = expectedHeaderCss;
        }

        const ensureInjectedMenuBtn = () => {
          const backBtn = huiRoot.shadowRoot.querySelector("ha-icon-button-arrow-prev");
          const toolbarEl =
            huiRoot.shadowRoot.querySelector(".toolbar") ||
            huiRoot.shadowRoot.querySelector("app-toolbar") ||
            backBtn?.parentNode ||
            null;
          let btn = huiRoot.shadowRoot.getElementById("mj-top-level-menu-btn");
          if (!btn && toolbarEl) {
            btn = document.createElement("ha-menu-button");
            btn.id = "mj-top-level-menu-btn";
            btn.setAttribute("slot", "navigationIcon");
            toolbarEl.insertBefore(btn, toolbarEl.firstChild);
          } else if (btn && toolbarEl && btn.parentNode !== toolbarEl) {
            toolbarEl.insertBefore(btn, toolbarEl.firstChild);
          }
          if (btn) {
            const effectiveHass = hass || this.getLiveHass();
            if (effectiveHass) {
              btn.hass = effectiveHass;
            }
            const isNarrow = "narrow" in huiRoot ? Boolean(huiRoot.narrow) : false;
            if ("narrow" in huiRoot) {
              btn.narrow = isNarrow;
            }
            btn.hidden = !(
              isNarrow || effectiveHass?.dockedSidebar === "always_hidden"
            );
          }
          return btn;
        };

        // Always keep the injected menu button mounted and hydrated; CSS :has() decides visibility atomically.
        ensureInjectedMenuBtn();
        if (isTopLevelNavbarView) {
          huiRoot.setAttribute("data-mj-top-level", "1");
        } else {
          huiRoot.removeAttribute("data-mj-top-level");
        }

        if (!huiRoot.shadowRoot.__mjDynamicBackBound) {
          huiRoot.shadowRoot.__mjDynamicBackBound = true;
          huiRoot.shadowRoot.addEventListener(
            "click",
            (clickEvent) => {
              const path =
                typeof clickEvent.composedPath === "function" ? clickEvent.composedPath() : [];
              const backBtn = path.find(
                (node) => node?.tagName === "HA-ICON-BUTTON-ARROW-PREV"
              );
              if (!backBtn) {
                return;
              }
              if (this.routeHistory.length >= 2) {
                clickEvent.preventDefault();
                clickEvent.stopImmediatePropagation();
                clickEvent.stopPropagation();
                this.routeHistory.pop();
                const targetBackPath = this.routeHistory[this.routeHistory.length - 1];
                if (targetBackPath) {
                  if (this.lastBasePath) {
                    this.syncDynamicSubviewBackPath(
                      targetBackPath,
                      this.lastBasePath,
                      this.lastEffective,
                      this.getLiveHass()
                    );
                  }
                  if (!this.isSyntheticRouteHistory && window.history.length > 1) {
                    triggerHaptic("selection");
                    if (typeof window.__mjHomeSaveScroll === "function") {
                      window.__mjHomeSaveScroll();
                    }
                    try {
                      window.history.back();
                    } catch {
                      navigateToDashboardPath(targetBackPath, { replace: true });
                    }
                  } else {
                    this.isSyntheticRouteHistory = false;
                    navigateToDashboardPath(targetBackPath, {
                      replace: true,
                      haptic: "selection",
                    });
                  }
                }
              } else if (this.lastBasePath) {
                const currentSlug = (window.location.pathname || "")
                  .replace(/\/+$/, "")
                  .slice(this.lastBasePath.length + 1);
                const views = huiRoot?.lovelace?.config?.views;
                const matchedView = Array.isArray(views)
                  ? views.find((v) => String(v?.path || "") === currentSlug)
                  : null;
                const fallbackBack = matchedView?.back_path || `${this.lastBasePath}/home`;
                this.syncDynamicSubviewBackPath(
                  fallbackBack,
                  this.lastBasePath,
                  this.lastEffective,
                  this.getLiveHass()
                );
              }
            },
            true
          );
        }
      }

      if (!isTopLevelNavbarView && viewSlug) {
        const views = huiRoot?.lovelace?.config?.views;
        if (Array.isArray(views)) {
          const currentView = views.find((v) => String(v?.path || "") === viewSlug);
          if (currentView && currentView.subview && currentView.back_path !== previousPath) {
            currentView.back_path = previousPath;
            if (typeof huiRoot.requestUpdate === "function") {
              huiRoot.requestUpdate();
            }
          }
        }
      }
    } catch {
      // Ignore shadow DOM access errors.
    }
  },

  openCustomizerDialog({ fromHash = false } = {}) {
    if (this.customizerOpen) {
      return;
    }
    this.customizerOpen = true;
    if (fromHash || window.location.hash === CUSTOMIZE_NAVBAR_HASH) {
      this.customizerHistoryMode =
        window.history.state?.__mjPopupHash === CUSTOMIZE_NAVBAR_HASH ? "hash" : null;
    } else {
      try {
        const existingState =
          window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {};
        window.history.pushState(
          { ...existingState, __mjNavbarCustomizer: true },
          "",
          window.location.href
        );
        this.customizerHistoryMode = "state";
      } catch {
        this.customizerHistoryMode = null;
      }
    }
    this.render(true);
  },

  consumeCustomizerHistoryEntry() {
    const mode = this.customizerHistoryMode;
    this.customizerHistoryMode = null;
    if (mode === "hash") {
      if (window.location.hash === CUSTOMIZE_NAVBAR_HASH) {
        if (window.history.state?.__mjPopupHash === CUSTOMIZE_NAVBAR_HASH) {
          consumeHistoryEntryWithBack({ suppressHashchange: true });
        } else {
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`
          );
        }
      }
      return;
    }
    if (mode === "state") {
      if (window.history.state?.__mjNavbarCustomizer) {
        consumeHistoryEntryWithBack();
      }
      return;
    }
    if (window.location.hash === CUSTOMIZE_NAVBAR_HASH) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }
  },

  closeCustomizerDialog({ fromPopState = false } = {}) {
    this.customizerOpen = false;
    if (fromPopState) {
      this.customizerHistoryMode = null;
    } else {
      this.consumeCustomizerHistoryEntry();
    }
    this.teardownCustomizerDialog(true);
    this.render(true);
  },

  teardownCustomizerDialog(animate = false) {
    if (typeof this.activeCustomizerDragCleanup === "function") {
      const cleanup = this.activeCustomizerDragCleanup;
      this.activeCustomizerDragCleanup = null;
      cleanup();
    }
    this.isDraggingCustomizer = false;
    if (this.customizerCloseTimer !== null) {
      window.clearTimeout(this.customizerCloseTimer);
      this.customizerCloseTimer = null;
    }
    const dialogEl = this.customizerDialogEl;
    if (!dialogEl) {
      if (this.customizerLayerEl) {
        this.customizerLayerEl.innerHTML = "";
      }
      this.customizerBodyEl = null;
      return;
    }
    if (animate && dialogEl.tagName === "HA-ADAPTIVE-DIALOG") {
      dialogEl.open = false;
      this.customizerCloseTimer = window.setTimeout(() => {
        this.customizerCloseTimer = null;
        if (!this.customizerOpen && this.customizerDialogEl === dialogEl) {
          dialogEl.remove();
          this.customizerDialogEl = null;
          this.customizerBodyEl = null;
        }
      }, 360);
    } else {
      dialogEl.remove();
      this.customizerDialogEl = null;
      this.customizerBodyEl = null;
    }
  },

  syncCustomizerDialog(config, effective, routes, language, hass) {
    if (!this.customizerLayerEl) {
      return;
    }
    if (!this.customizerOpen || !effective.canCustomize) {
      if (this.customizerDialogEl) {
        this.teardownCustomizerDialog(true);
      }
      return;
    }

    if (this.customizerCloseTimer !== null) {
      window.clearTimeout(this.customizerCloseTimer);
      this.customizerCloseTimer = null;
    }

    const titleText = translate("nav.customize_title", language);
    const resetLabel = translate("nav.reset", language);

    if (!this.customizerDialogEl) {
      const hasAdaptiveDialog =
        typeof customElements !== "undefined" && Boolean(customElements.get("ha-adaptive-dialog"));

      if (hasAdaptiveDialog) {
        const dialogEl = document.createElement("ha-adaptive-dialog");
        configureAdaptiveDialog(dialogEl, { tagName: "ha-adaptive-dialog" });
        dialogEl.setAttribute("width", "medium");
        dialogEl.setAttribute("flexcontent", "");
        dialogEl.setAttribute("header-title", titleText);
        dialogEl.headerTitle = titleText;
        dialogEl.width = "medium";
        dialogEl.flexcontent = true;
        dialogEl.style.setProperty("--dialog-content-padding", "0");
        if (hass) {
          dialogEl.hass = hass;
        }

        const actionsSlot = document.createElement("div");
        actionsSlot.setAttribute("slot", "headerActionItems");
        actionsSlot.className = "dialog-header-actions";

        const syncBtn = document.createElement("button");
        syncBtn.type = "button";
        syncBtn.className = "header-icon-btn";
        syncBtn.id = "nav-cust-sync-btn";
        const updateSyncBtnState = () => {
          const synced = isPrefsSyncedToUser();
          const label = translateEditor(synced ? "toolbar.sync_user" : "toolbar.sync_device", language);
          const tip = translateEditor(
            synced ? "toolbar.sync_user_tooltip" : "toolbar.sync_device_tooltip",
            language
          );
          syncBtn.title = tip;
          syncBtn.setAttribute("aria-label", `${label}: ${tip}`);
          syncBtn.setAttribute("aria-pressed", synced ? "true" : "false");
          syncBtn.style.color = synced ? "var(--primary-color, #03a9f4)" : "";
          syncBtn.innerHTML = `<ha-ripple></ha-ripple><ha-icon icon="${synced ? "mdi:cloud-check-outline" : "mdi:cellphone"}"></ha-icon>`;
        };
        updateSyncBtnState();
        syncBtn.addEventListener("click", () => {
          triggerHaptic("selection");
          togglePrefsSyncScope(this.getLiveHass());
          updateSyncBtnState();
          this.render(true);
        });
        actionsSlot.appendChild(syncBtn);

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "header-icon-btn";
        resetBtn.id = "nav-cust-reset-btn";
        resetBtn.title = resetLabel;
        resetBtn.setAttribute("aria-label", resetLabel);
        resetBtn.innerHTML = `<ha-ripple></ha-ripple><ha-icon icon="mdi:restore"></ha-icon>`;
        resetBtn.addEventListener("click", () => {
          triggerHaptic("selection");
          writeStoredCustomRouteIds(null);
          this.render(true);
        });
        actionsSlot.appendChild(resetBtn);

        const doneLabel = translate("nav.done", language);
        const doneBtn = document.createElement("button");
        doneBtn.type = "button";
        doneBtn.className = "header-text-btn";
        doneBtn.id = "nav-cust-done-btn";
        doneBtn.setAttribute("aria-label", doneLabel);
        doneBtn.innerHTML = `<ha-ripple></ha-ripple><span>${escapeHtml(doneLabel)}</span>`;
        doneBtn.addEventListener("click", () => {
          triggerHaptic("selection");
          this.closeCustomizerDialog();
        });
        actionsSlot.appendChild(doneBtn);
        dialogEl.appendChild(actionsSlot);

        const bodyEl = document.createElement("div");
        bodyEl.className = "nav-cust-body";
        dialogEl.appendChild(bodyEl);

        const onNativeClosed = () => {
          if (this.customizerDialogEl !== dialogEl) {
            return;
          }
          const wasOpen = this.customizerOpen;
          this.customizerOpen = false;
          if (wasOpen) {
            this.consumeCustomizerHistoryEntry();
          } else {
            this.customizerHistoryMode = null;
          }
          dialogEl.remove();
          this.customizerDialogEl = null;
          this.customizerBodyEl = null;
          this.render(true);
        };
        bindNativeDialogClose(dialogEl, onNativeClosed, { tagName: "ha-adaptive-dialog" });

        this.customizerLayerEl.innerHTML = "";
        this.customizerLayerEl.appendChild(dialogEl);
        this.customizerDialogEl = dialogEl;
        this.customizerBodyEl = bodyEl;

        window.requestAnimationFrame(() => {
          if (this.customizerDialogEl === dialogEl && this.customizerOpen) {
            dialogEl.open = true;
          }
        });
      } else {
        const backdrop = document.createElement("div");
        backdrop.className = "nav-customizer-backdrop";
        backdrop.id = "nav-customizer-backdrop";
        backdrop.innerHTML = `
          <div class="nav-customizer-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(titleText)}">
            <div class="nav-cust-header">
              <span class="nav-cust-title">${escapeHtml(titleText)}</span>
              <div class="dialog-header-actions">
                <button type="button" class="header-icon-btn" id="nav-cust-reset-btn" title="${escapeHtml(resetLabel)}" aria-label="${escapeHtml(resetLabel)}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:restore"></ha-icon>
                </button>
                <button type="button" class="header-icon-btn" id="nav-cust-close-btn" aria-label="${escapeHtml(translate("nav.done", language))}">
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              </div>
            </div>
            <div class="nav-cust-body" id="nav-cust-fallback-body"></div>
          </div>
        `;
        backdrop.addEventListener("click", (evt) => {
          if (evt.target?.id === "nav-customizer-backdrop") {
            this.closeCustomizerDialog();
          }
        });
        backdrop.querySelector("#nav-cust-close-btn")?.addEventListener("click", () => {
          this.closeCustomizerDialog();
        });
        backdrop.querySelector("#nav-cust-reset-btn")?.addEventListener("click", () => {
          triggerHaptic("selection");
          writeStoredCustomRouteIds(null);
          this.render(true);
        });
        this.customizerLayerEl.innerHTML = "";
        this.customizerLayerEl.appendChild(backdrop);
        this.customizerDialogEl = backdrop;
        this.customizerBodyEl = backdrop.querySelector("#nav-cust-fallback-body");
      }
    } else if (this.customizerDialogEl.tagName === "HA-ADAPTIVE-DIALOG") {
      this.customizerDialogEl.setAttribute("header-title", titleText);
      this.customizerDialogEl.headerTitle = titleText;
      if (hass) {
        this.customizerDialogEl.hass = hass;
      }
    }

    if (!this.customizerBodyEl) {
      return;
    }

    const activeMiddleSet = new Set(effective.middleIds);
    const availableCatalog = Array.isArray(config.available_routes) ? config.available_routes : [];
    const unselectedRoutes = availableCatalog.filter((route) => !activeMiddleSet.has(route.id));
    const homeEntry = routes[0];
    const moreEntry = routes[routes.length - 1];
    const canAddMore = effective.middleIds.length < MAX_CUSTOM_MIDDLE_ROUTES;

    this.customizerBodyEl.innerHTML = `
      <div class="nav-cust-hint">${escapeHtml(translate("nav.customize_hint", language))}</div>
      <div class="nav-cust-section-row">
        <span class="nav-cust-section-title">${escapeHtml(translate("nav.active_section", language))}</span>
        <span class="nav-cust-counter">${effective.middleIds.length} / ${MAX_CUSTOM_MIDDLE_ROUTES}</span>
      </div>
      <div class="nav-cust-list">
        <div class="nav-cust-row is-locked">
          <span class="nav-cust-row-left">
            <span class="nav-cust-icon-badge" style="${getRouteAccentStyle("home")}">
              <ha-icon icon="${escapeHtml(homeEntry.icon_selected || homeEntry.icon)}"></ha-icon>
            </span>
            <span>${escapeHtml(homeEntry.label)}</span>
          </span>
          <span class="nav-cust-pill">
            <ha-icon icon="mdi:lock-outline"></ha-icon>
            <span>${escapeHtml(translate("nav.pinned", language))}</span>
          </span>
        </div>
        <div class="nav-cust-sortable" id="nav-cust-sortable">
          ${effective.middleIds
            .map((routeId) => {
              const entry = effective.availableById.get(routeId);
              if (!entry) return "";
              return `
                <div class="nav-cust-row is-draggable" data-nav-drag-id="${escapeHtml(routeId)}" tabindex="0">
                  <span class="nav-cust-row-left">
                    <span class="nav-cust-drag-handle" data-nav-drag-handle="${escapeHtml(routeId)}" aria-hidden="true">
                      <ha-icon icon="mdi:drag-vertical"></ha-icon>
                    </span>
                    <span class="nav-cust-icon-badge" style="${getRouteAccentStyle(routeId)}">
                      <ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon>
                    </span>
                    <span class="nav-cust-row-label">${escapeHtml(entry.label)}</span>
                  </span>
                  <span class="nav-cust-row-actions">
                    <button type="button" class="nav-cust-icon-btn" data-nav-remove="${escapeHtml(routeId)}" title="${escapeHtml(translate("nav.remove", language))}" aria-label="${escapeHtml(translate("nav.remove", language))}">
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="mdi:close"></ha-icon>
                    </button>
                  </span>
                </div>
              `;
            })
            .join("")}
        </div>
        <div class="nav-cust-row is-locked">
          <span class="nav-cust-row-left">
            <span class="nav-cust-icon-badge" style="${getRouteAccentStyle("more")}">
              <ha-icon icon="${escapeHtml(moreEntry.icon_selected || moreEntry.icon)}"></ha-icon>
            </span>
            <span>${escapeHtml(moreEntry.label)}</span>
          </span>
          <span class="nav-cust-pill">
            <ha-icon icon="mdi:lock-outline"></ha-icon>
            <span>${escapeHtml(translate("nav.pinned", language))}</span>
          </span>
        </div>
      </div>
      ${
        unselectedRoutes.length > 0
          ? `
            <div class="nav-cust-section-row">
              <span class="nav-cust-section-title">${escapeHtml(translate("nav.available_section", language))}</span>
            </div>
            <div class="nav-cust-list">
              ${unselectedRoutes
                .map(
                  (entry) => `
                    <button type="button" class="nav-cust-row is-add-row" data-nav-add="${escapeHtml(entry.id)}" ${canAddMore ? "" : "disabled"} aria-label="${escapeHtml(`${translate("nav.add", language)}: ${entry.label}`)}">
                      <ha-ripple></ha-ripple>
                      <span class="nav-cust-row-left">
                        <span class="nav-cust-icon-badge" style="${getRouteAccentStyle(entry.id)}">
                          <ha-icon icon="${escapeHtml(entry.icon)}"></ha-icon>
                        </span>
                        <span class="nav-cust-row-label">${escapeHtml(entry.label)}</span>
                      </span>
                      <span class="nav-cust-add-pill">
                        <ha-icon icon="mdi:plus"></ha-icon>
                        <span>${escapeHtml(translate("nav.add", language))}</span>
                      </span>
                    </button>
                  `
                )
                .join("")}
            </div>
          `
          : ""
      }
    `;

    this.customizerBodyEl.querySelectorAll("[data-nav-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const routeId = btn.getAttribute("data-nav-add");
        if (!routeId || effective.middleIds.length >= MAX_CUSTOM_MIDDLE_ROUTES) {
          return;
        }
        triggerHaptic("light");
        writeStoredCustomRouteIds([...effective.middleIds, routeId]);
        this.render(true);
      });
    });
    this.customizerBodyEl.querySelectorAll("[data-nav-remove]").forEach((btn) => {
      btn.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.stopPropagation();
      });
      btn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        const routeId = btn.getAttribute("data-nav-remove");
        if (!routeId) {
          return;
        }
        triggerHaptic("light");
        writeStoredCustomRouteIds(effective.middleIds.filter((id) => id !== routeId));
        this.render(true);
      });
    });

    const sortableList = this.customizerBodyEl.querySelector("#nav-cust-sortable");
    if (sortableList) {
      const reducedMotion = Boolean(
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
      );
      const flipCleanupTimers = new WeakMap();
      let isActiveListTouchDrag = false;
      const getCurrentOrder = () =>
        Array.from(sortableList.querySelectorAll("[data-nav-drag-id]"))
          .map((row) => row.getAttribute("data-nav-drag-id"))
          .filter(Boolean);

      // Prevent enclosing <ha-adaptive-dialog> / <ha-bottom-sheet> swipe-to-dismiss
      // from hijacking touch drags inside the sortable list, while keeping OS screen-edge
      // back swipes completely unblocked.
      sortableList.addEventListener(
        "touchstart",
        (touchEvent) => {
          const firstTouch = touchEvent.touches?.[0];
          if (
            firstTouch &&
            isTouchInViewportEdgeZone(
              firstTouch.clientX,
              window.innerWidth || 0,
              TOUCH_HANDLE_EDGE_GUARD_PX
            )
          ) {
            return;
          }
          if (touchEvent.target?.closest?.("[data-nav-drag-handle]")) {
            touchEvent.stopPropagation();
          }
        },
        { passive: true }
      );
      sortableList.addEventListener(
        "touchmove",
        (touchEvent) => {
          if (isActiveListTouchDrag) {
            if (touchEvent.cancelable) {
              touchEvent.preventDefault();
            }
            touchEvent.stopPropagation();
          }
        },
        { passive: false }
      );

      sortableList.querySelectorAll("[data-nav-drag-id]").forEach((rowEl) => {
        const routeId = rowEl.getAttribute("data-nav-drag-id");
        if (!routeId) return;

        rowEl.addEventListener("contextmenu", (ev) => ev.preventDefault());
        rowEl.addEventListener("keydown", (keyEvent) => {
          if (keyEvent.target !== rowEl) return;
          if (keyEvent.key === "Delete" || keyEvent.key === "Backspace") {
            keyEvent.preventDefault();
            triggerHaptic("light");
            writeStoredCustomRouteIds(effective.middleIds.filter((id) => id !== routeId));
            this.render(true);
            return;
          }
          if (!keyEvent.altKey) return;
          const dir =
            keyEvent.key === "ArrowUp" ? -1 : keyEvent.key === "ArrowDown" ? 1 : 0;
          if (!dir) return;
          const ids = getCurrentOrder();
          const idx = ids.indexOf(routeId);
          const nextIdx = idx + dir;
          if (idx < 0 || nextIdx < 0 || nextIdx >= ids.length) return;
          keyEvent.preventDefault();
          const nextIds = [...ids];
          [nextIds[idx], nextIds[nextIdx]] = [nextIds[nextIdx], nextIds[idx]];
          triggerHaptic("selection");
          writeStoredCustomRouteIds(nextIds);
          this.render(true);
        });

        rowEl.addEventListener("pointerdown", (startEvent) => {
          if (startEvent.button !== 0) return;
          if (startEvent.target?.closest?.("[data-nav-remove]")) return;
          if (typeof this.activeCustomizerDragCleanup === "function") {
            const previousCleanup = this.activeCustomizerDragCleanup;
            this.activeCustomizerDragCleanup = null;
            previousCleanup();
          }

          const activePointerId = startEvent.pointerId;
          const isHandle = Boolean(startEvent.target?.closest?.("[data-nav-drag-handle]"));
          const isTouch = startEvent.pointerType === "touch";
          if (
            isTouch &&
            isTouchInViewportEdgeZone(
              startEvent.clientX,
              window.innerWidth || 0,
              isHandle ? TOUCH_HANDLE_EDGE_GUARD_PX : TOUCH_EDGE_SWIPE_GUARD_PX
            )
          ) {
            return;
          }
          const startX = startEvent.clientX;
          const startY = startEvent.clientY;
          let latestClientX = startX;
          let latestClientY = startY;
          let isDragging = false;
          let didReorder = false;
          let liftTimer = null;
          let ghostEl = null;
          let ghostOffsetX = 0;
          let ghostOffsetY = 0;
          let grabOffsetY = 0;
          let draggedHeight = 0;
          let rowLeft = 0;
          const scrollContainer = findScrollableAncestor(sortableList);
          const initialScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
          const initialWindowScrollY = typeof window !== "undefined" ? window.scrollY || 0 : 0;
          let arePendingGuardsAttached = false;

          const hasPendingScrollChanged = () =>
            (scrollContainer && Math.abs(scrollContainer.scrollTop - initialScrollTop) > 1) ||
            Math.abs((window.scrollY || 0) - initialWindowScrollY) > 1;

          const onPendingScroll = () => {
            if (!isDragging) {
              finishDrag(false);
            }
          };

          const onSecondaryPointerDown = (otherEvent) => {
            if (!isDragging && otherEvent.pointerId !== activePointerId) {
              finishDrag(false);
            }
          };

          const detachPendingGuards = () => {
            if (!arePendingGuardsAttached) return;
            arePendingGuardsAttached = false;
            window.removeEventListener("scroll", onPendingScroll, true);
            if (scrollContainer && scrollContainer !== window) {
              scrollContainer.removeEventListener("scroll", onPendingScroll);
            }
            window.removeEventListener("pointerdown", onSecondaryPointerDown, true);
          };

          const positionGhost = (viewportLeft, viewportTop, scale = 1.02) => {
            if (!ghostEl) return;
            ghostEl.style.transform = `translate3d(${viewportLeft - ghostOffsetX}px, ${viewportTop - ghostOffsetY}px, 0) scale(${scale})`;
          };

          const startDrag = (clientY, anchorY = clientY) => {
            if (isDragging) return;
            isDragging = true;
            isActiveListTouchDrag = isTouch;
            this.isDraggingCustomizer = true;
            detachPendingGuards();
            triggerHaptic(isTouch ? "medium" : "light");

            const rect = rowEl.getBoundingClientRect();
            rowLeft = rect.left;
            draggedHeight = rect.height;
            grabOffsetY = anchorY - rect.top;

            ghostEl = rowEl.cloneNode(true);
            ghostEl.classList.remove("is-dragging-source");
            ghostEl.classList.add("nav-cust-drag-ghost");
            ghostEl.style.transition = "none";
            ghostEl.style.width = `${rect.width}px`;
            ghostEl.style.height = `${rect.height}px`;
            ghostEl.style.transform = "translate3d(0, 0, 0)";
            // Mount inside customizerBodyEl (slotted in <ha-adaptive-dialog>) so Top-Layer
            // modal backdrops never occlude the floating drag ghost.
            (this.customizerBodyEl || this.shadowRoot).appendChild(ghostEl);
            const baseRect = ghostEl.getBoundingClientRect();
            ghostOffsetX = baseRect.left;
            ghostOffsetY = baseRect.top;
            positionGhost(rowLeft, clientY - grabOffsetY, 1.02);
            rowEl.classList.add("is-dragging-source");
            try {
              rowEl.setPointerCapture(activePointerId);
            } catch {
              // Ignore unsupported pointer capture.
            }
          };

          const onMove = (moveEvent) => {
            if (moveEvent.pointerId !== activePointerId) return;
            latestClientX = moveEvent.clientX;
            latestClientY = moveEvent.clientY;
            const dy = moveEvent.clientY - startY;
            const dx = moveEvent.clientX - startX;
            if (!isDragging) {
              if (isTouch && !isHandle) {
                if (Math.hypot(dx, dy) > TOUCH_HOLD_CANCEL_DISTANCE_PX || hasPendingScrollChanged()) {
                  finishDrag(false);
                }
                return;
              }
              const startThreshold = isHandle
                ? HANDLE_DRAG_START_DISTANCE_PX
                : MOUSE_DRAG_START_DISTANCE_PX;
              if (Math.hypot(dx, dy) < startThreshold) {
                return;
              }
              startDrag(moveEvent.clientY, startY);
            }
            if (moveEvent.cancelable) {
              moveEvent.preventDefault();
            }
            const ghostViewportTop = moveEvent.clientY - grabOffsetY;
            positionGhost(rowLeft, ghostViewportTop, 1.02);

            const siblings = Array.from(sortableList.querySelectorAll("[data-nav-drag-id]"));
            const dragIdx = siblings.indexOf(rowEl);
            if (dragIdx < 0 || siblings.length < 2) return;

            // Use untransformed offsetTop/offsetHeight layout slots so in-flight FLIP
            // transforms can never bounce items back and forth under the finger.
            const listRect = sortableList.getBoundingClientRect();
            const listOriginY = listRect.top + sortableList.clientTop;
            const slotBoxes = siblings.map((candidate) => ({
              top: candidate.offsetTop,
              bottom: candidate.offsetTop + candidate.offsetHeight,
            }));
            const draggedCenterY = ghostViewportTop + draggedHeight / 2 - listOriginY;
            const targetIdx = resolveVerticalListDropTargetIndex(
              slotBoxes,
              dragIdx,
              draggedCenterY
            );
            if (targetIdx === dragIdx) return;

            const targetRow = siblings[targetIdx];
            if (!targetRow || targetRow === rowEl) return;

            const beforeVisualTops = new Map();
            if (!reducedMotion) {
              siblings.forEach((sibling) => {
                if (sibling !== rowEl) {
                  beforeVisualTops.set(sibling, sibling.getBoundingClientRect().top);
                }
              });
            }
            if (dragIdx < targetIdx) {
              targetRow.after(rowEl);
            } else {
              targetRow.before(rowEl);
            }
            didReorder = true;
            triggerHaptic("selection");
            if (!reducedMotion) {
              const updatedListRect = sortableList.getBoundingClientRect();
              const updatedListOriginY = updatedListRect.top + sortableList.clientTop;
              beforeVisualTops.forEach((beforeTop, sibling) => {
                const afterLayoutTop = updatedListOriginY + sibling.offsetTop;
                const deltaY = beforeTop - afterLayoutTop;
                if (Math.abs(deltaY) < 1) return;
                const previousTimer = flipCleanupTimers.get(sibling);
                if (previousTimer !== undefined) {
                  window.clearTimeout(previousTimer);
                }
                sibling.style.transition = "none";
                sibling.style.transform = `translate3d(0, ${deltaY}px, 0)`;
                void sibling.offsetHeight;
                sibling.style.transition = "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)";
                sibling.style.transform = "";
                const timerId = window.setTimeout(() => {
                  flipCleanupTimers.delete(sibling);
                  sibling.style.transition = "";
                }, 210);
                flipCleanupTimers.set(sibling, timerId);
              });
            }
          };

          const onTouchMove = (ev) => {
            if (isDragging && ev.cancelable) ev.preventDefault();
          };

          const finishDrag = (shouldCommit) => {
            if (liftTimer !== null) {
              window.clearTimeout(liftTimer);
              liftTimer = null;
            }
            detachPendingGuards();
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("touchmove", onTouchMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onCancel);
            isActiveListTouchDrag = false;
            if (this.activeCustomizerDragCleanup === cancelDrag) {
              this.activeCustomizerDragCleanup = null;
            }
            if (!isDragging) {
              return;
            }
            isDragging = false;
            const settledGhost = ghostEl;
            ghostEl = null;
            const finalOrder = shouldCommit && didReorder ? getCurrentOrder() : null;

            const finalizeState = () => {
              settledGhost?.remove();
              rowEl.classList.remove("is-dragging-source");
              this.isDraggingCustomizer = false;
              if (finalOrder) {
                writeStoredCustomRouteIds(finalOrder);
                this.render(true);
              } else if (this.pendingDeferredRender && this.customizerOpen) {
                this.render(false);
              }
            };

            if (settledGhost && !reducedMotion && shouldCommit && settledGhost.isConnected) {
              const landRect = rowEl.getBoundingClientRect();
              settledGhost.style.transition =
                "transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease";
              settledGhost.style.transform = `translate3d(${landRect.left - ghostOffsetX}px, ${landRect.top - ghostOffsetY}px, 0) scale(1)`;
              settledGhost.style.opacity = "0.95";
              window.setTimeout(finalizeState, 155);
            } else {
              finalizeState();
            }
          };

          const cancelDrag = () => finishDrag(false);
          const onUp = (upEvent) => {
            if (upEvent.pointerId !== activePointerId) return;
            finishDrag(true);
          };
          const onCancel = (cancelEvent) => {
            if (cancelEvent.pointerId !== activePointerId) return;
            finishDrag(false);
          };
          this.activeCustomizerDragCleanup = cancelDrag;
          window.addEventListener("pointermove", onMove, { passive: false });
          window.addEventListener("touchmove", onTouchMove, { passive: false });
          window.addEventListener("pointerup", onUp);
          window.addEventListener("pointercancel", onCancel);

          if (isHandle) {
            isActiveListTouchDrag = isTouch;
            startEvent.stopPropagation();
            if (!isTouch && startEvent.cancelable) startEvent.preventDefault();
          } else if (isTouch) {
            arePendingGuardsAttached = true;
            window.addEventListener("scroll", onPendingScroll, { passive: true, capture: true });
            if (scrollContainer && scrollContainer !== window) {
              scrollContainer.addEventListener("scroll", onPendingScroll, { passive: true });
            }
            window.addEventListener("pointerdown", onSecondaryPointerDown, { passive: true, capture: true });
            liftTimer = window.setTimeout(() => {
              liftTimer = null;
              if (
                Math.hypot(latestClientX - startX, latestClientY - startY) > TOUCH_HOLD_CANCEL_DISTANCE_PX ||
                hasPendingScrollChanged()
              ) {
                finishDrag(false);
                return;
              }
              startDrag(latestClientY);
            }, TOUCH_DRAG_HOLD_DELAY_MS);
          }
        });
      });
    }
  },

  registerHost(hostElement) {
    if (this.unmountHideTimer !== null) {
      window.clearTimeout(this.unmountHideTimer);
      this.unmountHideTimer = null;
    }
    const liveHass = this.getLiveHass(hostElement);
    if (liveHass) {
      this.lastHass = liveHass;
      if (hostElement) {
        hostElement._hass = liveHass;
      }
    }
    this.activeHosts.add(hostElement);
    this.currentHost = hostElement;
    this.ensurePortal();
    this.syncThemeVars(hostElement);
    this.render(false);
  },

  unregisterHost(hostElement) {
    this.activeHosts.delete(hostElement);
    if (this.currentHost === hostElement) {
      const remaining = Array.from(this.activeHosts);
      this.currentHost = remaining[remaining.length - 1] || null;
    }
    if (this.activeHosts.size === 0 && this.portalEl) {
      // Defer portal teardown so lazy dashboard view switches (>140ms) never blink or replay
      // mini-player enter animations while staying inside the same dashboard.
      if (this.unmountHideTimer !== null) {
        window.clearTimeout(this.unmountHideTimer);
      }
      const currentPath = window.location.pathname || "/";
      const isStillInsideDashboard =
        !this.lastBasePath ||
        currentPath === this.lastBasePath ||
        currentPath.startsWith(`${this.lastBasePath}/`);
      const hideDelayMs = isStillInsideDashboard ? 1800 : 140;
      this.unmountHideTimer = window.setTimeout(() => {
        this.unmountHideTimer = null;
        if (this.activeHosts.size === 0 && this.portalEl) {
          this.portalEl.style.display = "none";
          this.lastNavRenderSignature = "";
          this.lastMediaRenderSignature = "";
          this.lastNavPositionInlineStyle = "";
          this.lastActiveIndicatorTarget = null;
          this.lastHass = null;
          this.hasRenderedWithHass = false;
          this.volumeOpen = false;
          this.groupOpen = false;
          this.isDraggingVolume = false;
          this.hadActiveMedia = false;
          this.wasOnMediaRoute = false;
          this.wasMediaPillVisible = false;
          this.wasMediaFabVisible = false;
          this.wasGroupDrawerOpen = false;
          this.clearExitLayer();
          this.clearMediaTimers();
          this.stopLayoutTransitionTracking();
          this.disconnectNavShellObserver();
          if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
            this.observedPanel = null;
            this.observedElements.clear();
          }
          if (this.sidebarMutationObserver) {
            this.sidebarMutationObserver.disconnect();
            this.sidebarMutationObserver = null;
          }
          this.transitionBoundElements.clear();
          if (this.themeMutationObserver) {
            this.themeMutationObserver.disconnect();
            this.themeMutationObserver = null;
          }
        }
      }, hideDelayMs);
    } else {
      this.render(false);
    }
  },

  syncThemeVars(hostElement) {
    if (!this.portalEl) {
      return;
    }
    try {
      const hostComputed = hostElement ? window.getComputedStyle(hostElement) : null;
      const haRootElement = document.querySelector("home-assistant");
      const haComputed = haRootElement ? window.getComputedStyle(haRootElement) : null;
      const rootComputed = document.documentElement ? window.getComputedStyle(document.documentElement) : null;

      for (const cssVar of THEME_CSS_VARS) {
        const value =
          hostComputed?.getPropertyValue(cssVar)?.trim() ||
          haComputed?.getPropertyValue(cssVar)?.trim() ||
          rootComputed?.getPropertyValue(cssVar)?.trim() ||
          "";
        if (value) {
          this.portalEl.style.setProperty(cssVar, value);
        } else {
          this.portalEl.style.removeProperty(cssVar);
        }
      }
    } catch {
      // Ignore computed style failures.
    }
  },

  render(force = false) {
    if (!this.portalEl || !this.shadowRoot || !this.currentHost) {
      return;
    }
    if ((this.isDraggingVolume || this.isSwipingMedia || this.isDraggingCustomizer) && !force) {
      this.pendingDeferredRender = true;
      return;
    }
    if (force && typeof this.activeCustomizerDragCleanup === "function") {
      const dragCleanup = this.activeCustomizerDragCleanup;
      this.activeCustomizerDragCleanup = null;
      dragCleanup();
      this.isDraggingCustomizer = false;
    }
    if (force && typeof this.activeSwipeCleanup === "function") {
      const cleanup = this.activeSwipeCleanup;
      this.activeSwipeCleanup = null;
      cleanup();
      this.isSwipingMedia = false;
    }
    if (force && typeof this.activeVolumeCleanup === "function") {
      const volCleanup = this.activeVolumeCleanup;
      this.activeVolumeCleanup = null;
      volCleanup();
      this.isDraggingVolume = false;
    } else if (force) {
      this.isDraggingVolume = false;
    }
    this.pendingDeferredRender = false;

    const host = this.currentHost;
    const config = host._config || {};
    const hass = this.getLiveHass(host);
    if (hass) {
      this.lastHass = hass;
    }
    const effective = resolveEffectiveRoutes(config);
    const routes = effective.routes;
    const basePath = String(config.base_path || "").replace(/\/+$/, "");
    if (basePath) {
      this.lastBasePath = basePath;
    }
    const pathname = window.location.pathname || "/";
    if (window.location.hash === CUSTOMIZE_NAVBAR_HASH && effective.canCustomize && !this.customizerOpen) {
      this.customizerOpen = true;
      this.customizerHistoryMode =
        window.history.state?.__mjPopupHash === CUSTOMIZE_NAVBAR_HASH ? "hash" : null;
    }

    // Protect an active pop-in animation from being interrupted by unrelated hass ticks on the same route.
    if (!force && this.appearAnimUntil > Date.now() && pathname === this.lastRenderedPathname) {
      if (this.lastLayoutClearanceArgs) {
        for (const activeHost of this.activeHosts) {
          activeHost._applyLayoutClearance(...this.lastLayoutClearanceArgs);
        }
      }
      this.pendingDeferredRender = true;
      return;
    }

    // Hide automatically when outside the dashboard (e.g. Settings, Device details, Developer tools).
    const isInsideDashboard = !basePath || pathname === basePath || pathname.startsWith(`${basePath}/`);
    if (!isInsideDashboard || routes.length === 0) {
      this.portalEl.style.display = "none";
      this.lastNavRenderSignature = "";
      this.lastMediaRenderSignature = "";
      this.lastNavPositionInlineStyle = "";
      this.lastActiveIndicatorTarget = null;
      this.disconnectNavShellObserver();
      this.volumeOpen = false;
      this.groupOpen = false;
      this.customizerOpen = false;
      this.customizerHistoryMode = null;
      this.teardownCustomizerDialog(false);
      if (typeof this.closeSwitcherDropdown === "function") {
        const closeFn = this.closeSwitcherDropdown;
        this.closeSwitcherDropdown = null;
        closeFn();
      }
      this.wasMediaPillVisible = false;
      this.wasMediaFabVisible = false;
      this.wasGroupDrawerOpen = false;
      this.clearTopLevelHeaderOverride();
      this.clearExitLayer();
      this.clearMediaTimers();
      return;
    }
    this.portalEl.style.display = "block";
    this.syncDynamicSubviewBackPath(pathname, basePath, effective, hass);

    this.observePanel(false);
    this.measurePanelBounds();
    const desktopMinWidth = Number(config.desktop_min_width ?? 1024);
    const isDesktop = window.innerWidth >= desktopMinWidth;
    const configuredDesktopPosition = config.desktop_position || "top";
    const isLovelaceEditMode = /(?:^|[?&])edit=1(?:&|$)/.test(window.location.search || "");
    const desktopPosition =
      configuredDesktopPosition === "top" && isLovelaceEditMode
        ? "bottom"
        : configuredDesktopPosition;
    const mobileMode = config.mobile_mode || "docked";
    const showLabels = isDesktop
      ? config.desktop_show_labels !== false
      : config.mobile_show_labels !== false;
    const isDesktopTop = isDesktop && desktopPosition === "top";
    const topBarLayout = isDesktopTop
      ? computeTopBarLayout({
          panelRect: this.panelRect,
          headerRect: this.headerRect,
          freeSpan: this.topBarFreeSpan,
          routeCount: routes.length,
          showLabels,
        })
      : null;
    const isDesktopTopCompact = Boolean(topBarLayout?.isCompact);
    const language = resolveLanguage(config, hass);
    const prefersDark = Boolean(window.matchMedia?.("(prefers-color-scheme: dark)")?.matches);
    const themeKey = `${hass?.themes?.theme || ""}|${hass?.themes?.darkMode ? 1 : 0}|${prefersDark ? 1 : 0}`;
    if (themeKey !== this.lastThemeKey) {
      this.lastThemeKey = themeKey;
      this.syncThemeVars(host);
    }

    let soonestUnavailableExpiryMs = 0;
    const evaluatedRoutes = routes.map((route, index) => {
      const selected = isRouteSelected(route, pathname, basePath);
      let hasBadge = Boolean(route.badge_show);
      if (route.badge_kind === "system_attention") {
        const badgeResult = evaluateSystemAttentionBadge(hass, route);
        hasBadge = badgeResult.hasAttention;
        if (
          badgeResult.soonestUnavailableExpiryMs > 0 &&
          (soonestUnavailableExpiryMs === 0 ||
            badgeResult.soonestUnavailableExpiryMs < soonestUnavailableExpiryMs)
        ) {
          soonestUnavailableExpiryMs = badgeResult.soonestUnavailableExpiryMs;
        }
      }
      return {
        index,
        id: route.id || "",
        locked: Boolean(route.locked),
        url: route.url || "",
        label: route.label || "",
        icon: selected && route.icon_selected ? route.icon_selected : route.icon || "mdi:circle",
        selected,
        hasBadge,
        badgeColor: route.badge_color || "var(--warning-color, #ff9800)",
      };
    });
    this.syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);

    const isMediaRoute = pathname.replace(/\/+$/, "").endsWith("/media");
    const hasStatesLoaded = hasLoadedHassStates(hass);
    if (hasStatesLoaded) {
      this.hasRenderedWithHass = true;
    }
    const rawPlayingPlayers = discoverPlayingMedia(hass, config);
    const hasActiveMedia = rawPlayingPlayers.length > 0;
    const playingPlayers = isMediaRoute ? [] : rawPlayingPlayers;

    let activePlayerIndex = 0;
    if (this.selectedMediaEntityId && playingPlayers.length > 0) {
      const foundIndex = playingPlayers.findIndex(
        (player) => player.entityId === this.selectedMediaEntityId
      );
      if (foundIndex >= 0) {
        activePlayerIndex = foundIndex;
      } else {
        this.selectedMediaEntityId = null;
      }
    }
    const primaryPlayer = playingPlayers[activePlayerIndex] || null;
    if (hasStatesLoaded && config.show_media_player !== false && !hasActiveMedia) {
      this.setMediaMinimized(false);
    }
    if (!primaryPlayer) {
      this.volumeOpen = false;
      this.groupOpen = false;
      this.pendingGroupPeers.clear();
    } else {
      if (!primaryPlayer.supportsVolume) {
        this.volumeOpen = false;
      }
      if (!primaryPlayer.canGroup) {
        this.groupOpen = false;
      }
      if (this.pendingGroupPeers.size > 0) {
        const nowMs = Date.now();
        const currentMemberSet = new Set(
          primaryPlayer.groupMembers.length > 0
            ? primaryPlayer.groupMembers
            : [primaryPlayer.groupLeaderId || primaryPlayer.entityId]
        );
        for (const [peerId, pendingMeta] of Array.from(this.pendingGroupPeers.entries())) {
          const isNowMember = currentMemberSet.has(peerId);
          if (isNowMember === pendingMeta.targetInGroup || nowMs - pendingMeta.startedAt > 8000) {
            this.pendingGroupPeers.delete(peerId);
          }
        }
      }
    }

    const progressPercent = primaryPlayer ? computeMediaProgressPercent(primaryPlayer) : null;
    const roundedProgress = progressPercent !== null ? Math.round(progressPercent) : -1;
    const groupPeerSig =
      this.groupOpen && primaryPlayer?.groupPeers
        ? primaryPlayer.groupPeers
            .map((peer) => `${peer.entityId}:${peer.volumePercent}:${peer.isMuted ? 1 : 0}`)
            .join(",")
        : "";
    const groupVolumeSig =
      this.volumeOpen && primaryPlayer?.groupVolumeTargets?.length > 1
        ? primaryPlayer.groupVolumeTargets
            .map((member) => `${member.entityId}:${member.volumePercent}:${member.isMuted ? 1 : 0}`)
            .join(",")
        : "";
    const pendingGroupSig = Array.from(this.pendingGroupPeers.keys()).sort().join(",");

    const mediaSig = primaryPlayer
      ? [
          primaryPlayer.entityId,
          primaryPlayer.playerState,
          primaryPlayer.title,
          primaryPlayer.subtitle,
          primaryPlayer.pictureUrl,
          primaryPlayer.volumePercent,
          primaryPlayer.isMuted ? 1 : 0,
          primaryPlayer.supportsNext ? 1 : 0,
          primaryPlayer.supportsVolume ? 1 : 0,
          primaryPlayer.canGroup ? 1 : 0,
          primaryPlayer.groupMembers.join(","),
          activePlayerIndex,
          playingPlayers.length,
          this.mediaMinimized ? 1 : 0,
          this.volumeOpen ? 1 : 0,
          this.groupOpen ? 1 : 0,
          groupPeerSig,
          groupVolumeSig,
          pendingGroupSig,
        ].join("|")
      : "";

    let positionInlineStyle = "";
    if (isDesktop && desktopPosition === "top" && topBarLayout) {
      positionInlineStyle = `top: ${topBarLayout.topPx}px; left: ${topBarLayout.centerX}px; transform: translateX(-50%);`;
    } else if (isDesktop && desktopPosition === "left") {
      positionInlineStyle = `left: ${this.panelRect.left + 12}px;`;
    } else if (isDesktop && desktopPosition === "right") {
      positionInlineStyle = `right: 12px;`;
    } else if (isDesktop && desktopPosition === "bottom") {
      positionInlineStyle = `left: ${this.panelRect.left + Math.round(this.panelRect.width / 2)}px; transform: translateX(-50%);`;
    } else if (!isDesktop && mobileMode === "docked") {
      positionInlineStyle = `left: ${this.panelRect.left}px; width: ${this.panelRect.width}px;`;
    } else if (!isDesktop && mobileMode === "floating") {
      positionInlineStyle = `left: ${this.panelRect.left + Math.round(this.panelRect.width / 2)}px; transform: translateX(-50%); max-width: ${Math.max(260, this.panelRect.width - 24)}px;`;
    }

    let mediaBarStyle = "";
    let groupDrawerStyle = "";
    let mediaFabStyle = "";
    let mediaPositionProps = null;
    if (primaryPlayer) {
      if (isDesktop) {
        const desktopWidth =
          desktopPosition === "bottom" || desktopPosition === "top"
            ? Math.min(520, Math.max(420, Math.round(this.panelRect.width * 0.42)))
            : Math.min(
                520,
                Math.max(
                  420,
                  Math.min(Math.round(this.panelRect.width * 0.44), this.panelRect.width - 124)
                )
              );
        if (desktopPosition === "right") {
          const leftPx = `${this.panelRect.left + 20}px`;
          const widthPx = `${desktopWidth}px`;
          mediaBarStyle = `left: ${leftPx}; bottom: 20px; width: ${widthPx};`;
          groupDrawerStyle = `left: ${leftPx}; bottom: 106px; width: ${widthPx};`;
          mediaFabStyle = `left: ${leftPx}; bottom: 20px;`;
          mediaPositionProps = { left: leftPx, right: "", bottom: "20px", drawerBottom: "106px", width: widthPx };
        } else {
          const widthPx = `${desktopWidth}px`;
          mediaBarStyle = `right: 20px; bottom: 20px; width: ${widthPx};`;
          groupDrawerStyle = `right: 20px; bottom: 106px; width: ${widthPx};`;
          mediaFabStyle = `right: 20px; bottom: 20px;`;
          mediaPositionProps = { left: "", right: "20px", bottom: "20px", drawerBottom: "106px", width: widthPx };
        }
      } else if (this.panelRect.width >= 600) {
        const compactWidth = Math.min(480, Math.max(360, this.panelRect.width - 32));
        const widthPx = `${compactWidth}px`;
        mediaBarStyle = `right: 16px; width: ${widthPx};`;
        groupDrawerStyle = `right: 16px; width: ${widthPx};`;
        mediaFabStyle = `right: 16px;`;
        mediaPositionProps = { left: "", right: "16px", bottom: "", drawerBottom: "", width: widthPx };
      } else {
        const barWidth = Math.max(240, this.panelRect.width - 24);
        const leftPx = `${this.panelRect.left + 12}px`;
        const widthPx = `${barWidth}px`;
        mediaBarStyle = `left: ${leftPx}; width: ${widthPx};`;
        groupDrawerStyle = `left: ${leftPx}; width: ${widthPx};`;
        mediaFabStyle = `right: 14px;`;
        mediaPositionProps = { left: leftPx, right: "", bottom: "", drawerBottom: "", width: widthPx, fabRight: "14px" };
      }
    }

    const navSignature = [
      language,
      themeKey,
      pathname,
      isDesktop ? "D" : "M",
      desktopPosition,
      isDesktopTopCompact ? 1 : 0,
      mobileMode,
      showLabels ? 1 : 0,
      effective.canCustomize ? 1 : 0,
      this.customizerOpen ? 1 : 0,
      effective.middleIds.join(","),
      evaluatedRoutes
        .map(
          (route) =>
            `${route.id}:${route.url}:${route.icon}:${route.selected ? 1 : 0}:${route.hasBadge ? 1 : 0}:${route.label}`
        )
        .join("|"),
    ].join("#");

    const mediaRenderSignature = [
      language,
      themeKey,
      isDesktop ? "D" : "M",
      desktopPosition,
      mobileMode,
      isMediaRoute ? 1 : 0,
      mediaSig,
    ].join("#");

    const mediaPositionClass = isDesktop
      ? "media-desktop"
      : mobileMode === "floating"
        ? "media-mobile-floating"
        : "media-mobile-docked";

    // Update spacer / side padding on all active host views even when portal DOM signature is unchanged.
    const hasExpandedMediaBar = Boolean(primaryPlayer) && !this.mediaMinimized;
    this.lastLayoutClearanceArgs = [isDesktop, desktopPosition, mobileMode, hasExpandedMediaBar];
    for (const activeHost of this.activeHosts) {
      activeHost._applyLayoutClearance(isDesktop, desktopPosition, mobileMode, hasExpandedMediaBar);
    }

    const existingNavShellEl = this.shadowRoot?.getElementById("mj-nav-shell") || null;
    const shouldRebuildNav = !existingNavShellEl || navSignature !== this.lastNavRenderSignature;
    const shouldRebuildMedia =
      mediaRenderSignature !== this.lastMediaRenderSignature ||
      (Boolean(force) && Boolean(this.lastMediaTransition || this.lastSwipeDirection));
    const shouldSyncCustomizer = Boolean(force) || shouldRebuildNav;

    const applyMediaBoxCoordinates = () => {
      if (!mediaPositionProps) {
        return;
      }
      const applyBoxCoords = (element, useDrawerBottom = false) => {
        if (!element) return;
        element.style.left = mediaPositionProps.left;
        element.style.right = mediaPositionProps.right;
        element.style.width = mediaPositionProps.width;
        const nextBottom = useDrawerBottom ? mediaPositionProps.drawerBottom : mediaPositionProps.bottom;
        if (nextBottom) {
          element.style.bottom = nextBottom;
        } else {
          element.style.removeProperty("bottom");
        }
      };
      applyBoxCoords(this.shadowRoot?.getElementById("media-pill"), false);
      applyBoxCoords(this.shadowRoot?.getElementById("media-swipe-hint"), false);
      applyBoxCoords(this.shadowRoot?.getElementById("media-group-drawer"), true);
      const fabEl = this.shadowRoot?.getElementById("media-fab");
      if (fabEl) {
        fabEl.style.left = mediaPositionProps.fabRight ? "" : mediaPositionProps.left;
        fabEl.style.right = mediaPositionProps.fabRight || mediaPositionProps.right;
        if (mediaPositionProps.bottom) {
          fabEl.style.bottom = mediaPositionProps.bottom;
        } else {
          fabEl.style.removeProperty("bottom");
        }
      }
    };

    const refreshGroupDrawerContext = () => {
      if (primaryPlayer && !this.mediaMinimized) {
        this.lastGroupDrawerContext = {
          primaryPlayer,
          groupDrawerStyle,
          positionClass: mediaPositionClass,
          language,
          hass,
          host,
        };
      } else {
        this.lastGroupDrawerContext = null;
      }
    };

    const syncExistingNavShellInPlace = () => {
      if (!existingNavShellEl) {
        return;
      }
      if (this.lastNavPositionInlineStyle !== positionInlineStyle) {
        existingNavShellEl.style.cssText = positionInlineStyle;
        this.lastNavPositionInlineStyle = positionInlineStyle;
      }
      this.observeNavShell(existingNavShellEl);
      this.syncActiveIndicator({ animate: false });
    };

    this.lastRenderedPathname = pathname;

    if (!shouldRebuildNav && !shouldRebuildMedia && !shouldSyncCustomizer && this.stylesInstalled) {
      // Update coordinates in-place so sidebar toggles, fold/unfold transitions, and window resizes
      // track smoothly at 60fps without destroying and rebuilding the portal DOM.
      syncExistingNavShellInPlace();
      applyMediaBoxCoordinates();
      refreshGroupDrawerContext();
      if (hasStatesLoaded) {
        this.hadActiveMedia = hasActiveMedia;
      }
      this.wasOnMediaRoute = isMediaRoute;
      this.syncPausedExpiryTimer(rawPlayingPlayers);
      this.syncProgressTicker(primaryPlayer);
      return;
    }

    const modeClass = isDesktop
      ? desktopPosition === "top"
        ? isDesktopTopCompact
          ? "desktop-top desktop-top-compact"
          : "desktop-top"
        : desktopPosition === "bottom"
          ? "desktop-bottom"
          : desktopPosition === "right"
            ? "desktop-rail rail-right"
            : "desktop-rail rail-left"
      : mobileMode === "floating"
        ? "mobile-floating"
        : "mobile-docked";

    let mediaOverlayHtml = "";
    let groupDrawerHtml = "";
    let isGroupDrawerNowOpen = Boolean(
      primaryPlayer && !this.mediaMinimized && this.groupOpen && primaryPlayer.canGroup
    );

    if (shouldRebuildMedia) {
      const prevHadActiveMedia = this.hadActiveMedia;
      const prevWasOnMediaRoute = this.wasOnMediaRoute;
      const wasMediaPillVisible = this.wasMediaPillVisible;
      const wasMediaFabVisible = this.wasMediaFabVisible;
      const wasGroupDrawerOpen = this.wasGroupDrawerOpen;
      const isMediaExiting =
        !primaryPlayer &&
        ((prevHadActiveMedia && !hasActiveMedia) || (!prevWasOnMediaRoute && isMediaRoute));
      const shouldAnimatePillExit = wasMediaPillVisible && isMediaExiting;
      const shouldAnimateFabExit = wasMediaFabVisible && isMediaExiting;
      const shouldAnimateAppear =
        hasStatesLoaded &&
        !wasMediaPillVisible &&
        !wasMediaFabVisible &&
        ((!prevHadActiveMedia && hasActiveMedia) ||
          (prevWasOnMediaRoute && !isMediaRoute && hasActiveMedia));

      if (primaryPlayer) {
        this.clearExitLayer(".pill-exit-out, .fab-exit-out");
        if (shouldAnimateAppear) {
          this.appearAnimUntil = Date.now() + 350;
          if (this.appearAnimTimer !== null) {
            window.clearTimeout(this.appearAnimTimer);
          }
          this.appearAnimTimer = window.setTimeout(() => {
            this.appearAnimTimer = null;
            this.appearAnimUntil = 0;
            if (this.pendingDeferredRender && !this.isDraggingVolume && !this.isSwipingMedia) {
              this.pendingDeferredRender = false;
              this.render(false);
            }
          }, 360);
        }
      } else {
        this.appearAnimUntil = 0;
        if (this.appearAnimTimer !== null) {
          window.clearTimeout(this.appearAnimTimer);
          this.appearAnimTimer = null;
        }
        if (shouldAnimatePillExit) {
          const existingPillEl = this.shadowRoot.getElementById("media-pill");
          if (existingPillEl) {
            this.spawnExitAnimation(
              existingPillEl,
              "pill-exit-out",
              ["slide-in-right", "slide-in-left", "pill-expand-in", "pill-appear-in"],
              240
            );
          }
        }
        if (shouldAnimateFabExit) {
          const existingFabEl = this.shadowRoot.getElementById("media-fab");
          if (existingFabEl) {
            this.spawnExitAnimation(existingFabEl, "fab-exit-out", ["fab-pop-in"], 220);
          }
        }
      }

      if (wasGroupDrawerOpen && !isGroupDrawerNowOpen) {
        const existingDrawerEl = this.shadowRoot.getElementById("media-group-drawer");
        if (existingDrawerEl) {
          this.spawnExitAnimation(existingDrawerEl, "drawer-pop-out", ["drawer-pop-in"], 175);
        }
      }

      this.lastGroupDrawerContext = null;
      if (primaryPlayer) {
        const volumeIcon = primaryPlayer.isMuted
          ? "mdi:volume-off"
          : primaryPlayer.volumePercent > 50
            ? "mdi:volume-high"
            : "mdi:volume-medium";
        const positionClass = mediaPositionClass;

      if (this.mediaMinimized) {
        const fabAnimClass =
          this.lastMediaTransition === "minimize" || shouldAnimateAppear ? "fab-pop-in" : "";
        this.lastMediaTransition = null;
        mediaOverlayHtml = `
          <button
            type="button"
            class="media-fab ${positionClass} ${fabAnimClass}"
            style="${mediaFabStyle}"
            id="media-fab"
            aria-label="${escapeHtml(translate("media.expand", language))}"
            title="${escapeHtml(primaryPlayer.title)}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:speaker-play"></ha-icon>
            ${
              playingPlayers.length > 1
                ? `<span class="media-fab-badge">${playingPlayers.length}</span>`
                : `<span class="media-fab-dot"></span>`
            }
          </button>
        `;
      } else {
        this.lastGroupDrawerContext = {
          primaryPlayer,
          groupDrawerStyle,
          positionClass,
          language,
          hass,
          host,
        };
        groupDrawerHtml =
          this.groupOpen && primaryPlayer.canGroup
            ? this.buildGroupDrawerHtml(
                primaryPlayer,
                groupDrawerStyle,
                positionClass,
                language,
                { animateIn: !wasGroupDrawerOpen && this.groupOpen }
              )
            : "";

        if (this.volumeOpen) {
          mediaOverlayHtml = `
            <div
              class="media-pill media-volume-open ${positionClass}"
              style="${mediaBarStyle} --vol-pct:${primaryPlayer.volumePercent}%;"
              id="media-pill"
              role="slider"
              tabindex="0"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${primaryPlayer.volumePercent}"
              aria-label="${escapeHtml(translate("media.volume", language))}"
              data-value="${primaryPlayer.volumePercent}"
            >
              <div class="volume-wash-fill" id="media-volume-wash" aria-hidden="true"></div>
              <div class="volume-hairline" aria-hidden="true">
                <div class="volume-hairline-fill" id="media-volume-hairline"></div>
              </div>
              ${
                primaryPlayer.supportsMute
                  ? `
                    <button
                      type="button"
                      class="media-btn volume-pill-control ${primaryPlayer.isMuted ? "media-btn-muted" : ""}"
                      id="media-mute-btn"
                      aria-label="${escapeHtml(translate("media.mute", language))}"
                    >
                      <ha-ripple></ha-ripple>
                      <ha-icon icon="${volumeIcon}"></ha-icon>
                    </button>
                  `
                  : `
                    <span class="media-icon media-icon-compact volume-pill-control">
                      <ha-icon icon="${volumeIcon}"></ha-icon>
                    </span>
                  `
              }
              <div class="volume-wash-meta">
                <span class="volume-device">${escapeHtml(primaryPlayer.volumeDisplayName || primaryPlayer.friendlyName)}</span>
                <span class="volume-pct-pill" id="media-volume-value">${primaryPlayer.volumePercent}%</span>
              </div>
              <button
                type="button"
                class="media-btn volume-pill-control"
                id="media-volume-close-btn"
                aria-label="${escapeHtml(translate("media.close_volume", language))}"
              >
                <ha-ripple></ha-ripple>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
          `;
        } else {
          const displaySubtitle = primaryPlayer.isBuffering
            ? [translate("media.buffering_state", language), primaryPlayer.friendlyName].filter(Boolean).join(" · ")
            : primaryPlayer.isPaused
              ? [translate("media.paused_state", language), primaryPlayer.subtitle || primaryPlayer.friendlyName]
                  .filter(Boolean)
                  .join(" · ")
              : primaryPlayer.subtitle;
          const primaryControlLabel = primaryPlayer.usePowerPrimary
            ? translate("media.turn_off", language)
            : primaryPlayer.isPaused
              ? translate("media.play", language)
              : translate("media.pause", language);
          const primaryControlInner = primaryPlayer.isBuffering
            ? `<span class="mj-spin"></span>`
            : `<ha-icon icon="${escapeHtml(primaryPlayer.isPaused ? "mdi:play" : primaryPlayer.pauseIcon)}"></ha-icon>`;
          const swipeAnimClass =
            this.lastSwipeDirection === "left"
              ? "slide-in-right"
              : this.lastSwipeDirection === "right"
                ? "slide-in-left"
                : this.lastMediaTransition === "expand"
                  ? "pill-expand-in"
                  : shouldAnimateAppear
                    ? "pill-appear-in"
                    : "";
          this.lastSwipeDirection = null;
          this.lastMediaTransition = null;
          const prevPlayer =
            playingPlayers.length > 1
              ? playingPlayers[(activePlayerIndex - 1 + playingPlayers.length) % playingPlayers.length]
              : null;
          const nextPlayer =
            playingPlayers.length > 1
              ? playingPlayers[(activePlayerIndex + 1) % playingPlayers.length]
              : null;
          const swipeHintHtml = `
            <div class="media-swipe-hint ${positionClass}" style="${mediaBarStyle}" id="media-swipe-hint" aria-hidden="true">
              <div class="swipe-hint-side swipe-hint-left" id="swipe-hint-left">
                ${
                  prevPlayer
                    ? `<ha-icon icon="mdi:chevron-left"></ha-icon><ha-icon icon="${escapeHtml(prevPlayer.icon)}"></ha-icon><span>${escapeHtml(prevPlayer.friendlyName)}</span>`
                    : ""
                }
              </div>
              <div class="swipe-hint-down" id="swipe-hint-down">
                <ha-icon icon="mdi:chevron-down"></ha-icon>
                <span>${escapeHtml(translate("media.minimize", language))}</span>
              </div>
              <div class="swipe-hint-side swipe-hint-right" id="swipe-hint-right">
                ${
                  nextPlayer
                    ? `<span>${escapeHtml(nextPlayer.friendlyName)}</span><ha-icon icon="${escapeHtml(nextPlayer.icon)}"></ha-icon><ha-icon icon="mdi:chevron-right"></ha-icon>`
                    : ""
                }
              </div>
            </div>
          `;
          mediaOverlayHtml = `
            ${swipeHintHtml}
            <div
              class="media-pill ${positionClass} ${primaryPlayer.isPaused ? "media-paused" : ""} ${swipeAnimClass}"
              style="${mediaBarStyle}"
              id="media-pill"
              role="button"
              tabindex="0"
              aria-label="${escapeHtml(primaryPlayer.title)}"
            >
              <ha-ripple></ha-ripple>
              <span class="media-art-slot" id="media-art-slot">
                ${
                  primaryPlayer.pictureUrl
                    ? `<img class="media-art mj-fade-img ${LOADED_ARTWORK_URLS.has(primaryPlayer.pictureUrl) ? "is-loaded" : ""}" id="media-art-img" src="${escapeHtml(primaryPlayer.pictureUrl)}" alt="" />`
                    : `<span class="media-icon"><ha-icon icon="${escapeHtml(primaryPlayer.icon)}"></ha-icon></span>`
                }
              </span>
              <div class="media-meta">
                <div class="media-title-row">
                  ${
                    !primaryPlayer.usePowerPrimary && !primaryPlayer.isBuffering
                      ? renderSoundIndicatorHtml({ isPaused: primaryPlayer.isPaused })
                      : ""
                  }
                  <span class="media-title">${escapeHtml(primaryPlayer.title)}</span>
                  ${
                    playingPlayers.length > 1
                      ? `<button
                          type="button"
                          class="media-switcher"
                          id="media-switcher-btn"
                          aria-haspopup="listbox"
                          aria-expanded="false"
                          title="${escapeHtml(translate("media.open_all_players", language))}"
                        >
                          <ha-ripple></ha-ripple>
                          <span>${activePlayerIndex + 1}/${playingPlayers.length}</span>
                          <ha-icon class="media-switcher-chevron" icon="mdi:chevron-down"></ha-icon>
                        </button>`
                      : ""
                  }
                </div>
                ${
                  displaySubtitle
                    ? `<span class="media-subtitle">${escapeHtml(displaySubtitle)}</span>`
                    : ""
                }
              </div>
              <div class="media-controls">
                ${
                  primaryPlayer.canGroup
                    ? `
                      <button
                        type="button"
                        class="media-btn media-btn-badged ${this.groupOpen || primaryPlayer.groupedMembersCount > 1 ? "media-btn-active" : ""}"
                        id="media-group-btn"
                        title="${escapeHtml(translate("media.group", language))}"
                        aria-label="${escapeHtml(translate("media.group", language))}"
                      >
                        <span class="media-btn-ripple-layer"><ha-ripple></ha-ripple></span>
                        <ha-icon icon="mdi:speaker-multiple"></ha-icon>
                        ${
                          primaryPlayer.groupedMembersCount > 1
                            ? `<span class="btn-mini-badge">${primaryPlayer.groupedMembersCount}</span>`
                            : ""
                        }
                      </button>
                    `
                    : ""
                }
                ${
                  primaryPlayer.supportsVolume
                    ? `
                      <button
                        type="button"
                        class="media-btn ${primaryPlayer.isMuted ? "media-btn-muted" : ""}"
                        id="media-volume-btn"
                        title="${escapeHtml(translate("media.volume", language))}"
                        aria-label="${escapeHtml(translate("media.volume", language))}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${volumeIcon}"></ha-icon>
                      </button>
                    `
                    : ""
                }
                <button
                  type="button"
                  class="media-btn media-btn-primary"
                  id="media-pause-btn"
                  title="${escapeHtml(primaryControlLabel)}"
                  aria-label="${escapeHtml(primaryControlLabel)}"
                >
                  <ha-ripple></ha-ripple>
                  ${primaryControlInner}
                </button>
                ${
                  primaryPlayer.supportsNext
                    ? `
                      <button
                        type="button"
                        class="media-btn"
                        id="media-next-btn"
                        title="${escapeHtml(translate("media.next", language))}"
                        aria-label="${escapeHtml(translate("media.next", language))}"
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="mdi:skip-next"></ha-icon>
                      </button>
                    `
                    : ""
                }
                <button
                  type="button"
                  class="media-btn media-btn-minimize"
                  id="media-minimize-btn"
                  title="${escapeHtml(translate("media.minimize", language))}"
                  aria-label="${escapeHtml(translate("media.minimize", language))}"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="mdi:chevron-down"></ha-icon>
                </button>
              </div>
              ${
                primaryPlayer.isBuffering
                  ? `<div class="media-progress"><div class="media-progress-indeterminate"></div></div>`
                  : progressPercent !== null
                    ? `
                      <div class="media-progress">
                        <div class="media-progress-fill" id="media-progress-fill" style="width:${progressPercent.toFixed(1)}%;"></div>
                      </div>
                    `
                    : ""
              }
            </div>
          `;
        }
      }
    }
    }

    if (!this.stylesInstalled && this.styleEl) {
      this.styleEl.textContent = `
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
        .volume-track-wrap .mj-slider-track {
          touch-action: none;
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
          color: var(--primary-text-color, #ffffff);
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
          color: var(--primary-text-color, #ffffff);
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
          color: #0b1f0d;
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
          color: #0b1f0d;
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
          color: var(--primary-text-color, #ffffff);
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
          color: var(--primary-text-color, #ffffff);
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
          color: #0b1f0d;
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
          --mdc-icon-size: 19px;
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
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          --mdc-icon-size: 18px;
          transition: transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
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
      `;
      this.stylesInstalled = true;
    }

    if (shouldSyncCustomizer) {
      this.syncCustomizerDialog(config, effective, routes, language, hass);
    }

    if (shouldRebuildNav) {
      // Snapshot previous active pill geometry before DOM rebuild so the indicator glides smoothly to the new route.
      let previousIndicatorSnapshot = this.lastActiveIndicatorTarget || null;
      const prevShellEl = this.shadowRoot?.getElementById("mj-nav-shell");
      if (prevShellEl) {
        const prevSelectedBtn = prevShellEl.querySelector(".nav-btn.selected");
        if (prevSelectedBtn) {
          const prevIsTop = prevShellEl.classList.contains("desktop-top");
          const prevTargetEl = prevIsTop
            ? prevSelectedBtn
            : prevSelectedBtn.querySelector(".icon-pill") || prevSelectedBtn;
          const prevShellRect = prevShellEl.getBoundingClientRect();
          const prevTargetRect = prevTargetEl.getBoundingClientRect();
          if (prevTargetRect.width > 0 && prevTargetRect.height > 0) {
            previousIndicatorSnapshot = {
              modeClass: this.lastIndicatorModeClass || modeClass,
              routeId: prevSelectedBtn.getAttribute("data-route-id") || "",
              left: prevTargetRect.left - prevShellRect.left - (prevShellEl.clientLeft || 0),
              top: prevTargetRect.top - prevShellRect.top - (prevShellEl.clientTop || 0),
              width: prevTargetRect.width,
              height: prevTargetRect.height,
            };
          }
        }
      }

      const hasSelectedRoute = evaluatedRoutes.some((route) => route.selected);
      if (this.navLayerEl) {
        this.navLayerEl.innerHTML = `
      <nav class="nav-shell ${modeClass}${hasSelectedRoute ? " has-sliding-indicator" : ""}" id="mj-nav-shell" style="${positionInlineStyle}" aria-label="Dashboard navigation">
        <span class="nav-active-indicator" id="mj-nav-indicator" aria-hidden="true"></span>
        ${evaluatedRoutes
          .map(
            (route) => `
              <button
                type="button"
                class="nav-btn ${route.selected ? "selected" : ""}"
                data-route-id="${escapeHtml(route.id)}"
                data-url="${escapeHtml(route.url)}"
                data-selected="${route.selected ? "1" : "0"}"
                aria-current="${route.selected ? "page" : "false"}"
                aria-label="${escapeHtml(route.label)}"
                ${isDesktopTopCompact || !showLabels ? `title="${escapeHtml(route.label)}"` : ""}
              >
                ${isDesktopTop ? "<ha-ripple></ha-ripple>" : ""}
                <span class="icon-pill">
                  ${isDesktopTop ? "" : "<ha-ripple></ha-ripple>"}
                  <ha-icon icon="${escapeHtml(route.icon)}"></ha-icon>
                  ${route.hasBadge ? `<span class="badge-dot" style="background:${escapeHtml(route.badgeColor)};"></span>` : ""}
                </span>
                ${showLabels && !isDesktopTopCompact && route.label ? `<span class="nav-label">${escapeHtml(route.label)}</span>` : ""}
              </button>
            `
          )
          .join("")}
      </nav>
    `;
      }

      this.lastNavRenderSignature = navSignature;
      this.lastNavPositionInlineStyle = positionInlineStyle;
      this.lastIndicatorModeClass = modeClass;
      const navShellEl = this.shadowRoot?.getElementById("mj-nav-shell");
      this.observeNavShell(navShellEl);
      this.syncActiveIndicator({ animate: true, previousSnapshot: previousIndicatorSnapshot });

      this.shadowRoot.querySelectorAll(".nav-btn").forEach((buttonEl) => {
        const routeId = buttonEl.getAttribute("data-route-id");
        let holdTriggered = false;
        const cancelNavHold = () => {
          if (this.navHoldTimer !== null) {
            window.clearTimeout(this.navHoldTimer);
            this.navHoldTimer = null;
          }
        };

        if (routeId === "more" && effective.canCustomize) {
          buttonEl.addEventListener("pointerdown", (pointerEvent) => {
            if (pointerEvent.pointerType === "mouse" && pointerEvent.button !== 0) {
              return;
            }
            holdTriggered = false;
            cancelNavHold();
            this.navHoldTimer = window.setTimeout(() => {
              this.navHoldTimer = null;
              holdTriggered = true;
              triggerHaptic("medium");
              this.openCustomizerDialog({ fromHash: false });
            }, 520);
          });
          buttonEl.addEventListener("pointerup", cancelNavHold);
          buttonEl.addEventListener("pointercancel", cancelNavHold);
          buttonEl.addEventListener("pointerleave", cancelNavHold);
          buttonEl.addEventListener("contextmenu", (ctxEvent) => ctxEvent.preventDefault());
        }

        buttonEl.addEventListener("click", (clickEvent) => {
          if (holdTriggered) {
            clickEvent.preventDefault();
            holdTriggered = false;
            return;
          }
          const targetUrl = buttonEl.getAttribute("data-url");
          if (!targetUrl) {
            return;
          }
          triggerHaptic("selection");
          const cleanCurrent = (window.location.pathname || "").replace(/\/+$/, "");
          const cleanTarget = targetUrl.replace(/\/+$/, "");
          if (cleanCurrent === cleanTarget && !window.location.hash) {
            scrollDashboardToTop();
            return;
          }
          // Pre-emptively sync header state before HA switches views so subview back arrows never flash.
          this.syncDynamicSubviewBackPath(targetUrl, basePath, effective, hass);
          navigateToDashboardPath(targetUrl);
        });
      });
    } else {
      syncExistingNavShellInPlace();
    }

    if (shouldRebuildMedia) {
      if (this.drawerLayerEl) {
        this.drawerLayerEl.innerHTML = groupDrawerHtml;
      }
      if (this.mediaLayerEl) {
        this.mediaLayerEl.innerHTML = mediaOverlayHtml;
      }
      this.lastMediaRenderSignature = mediaRenderSignature;
      this.wasMediaPillVisible = Boolean(primaryPlayer) && !this.mediaMinimized;
      this.wasMediaFabVisible = Boolean(primaryPlayer) && this.mediaMinimized;
      this.wasGroupDrawerOpen = isGroupDrawerNowOpen;
    } else {
      applyMediaBoxCoordinates();
      refreshGroupDrawerContext();
    }

    if (hasStatesLoaded) {
      this.hadActiveMedia = hasActiveMedia;
    }
    this.wasOnMediaRoute = isMediaRoute;

    this.syncPausedExpiryTimer(rawPlayingPlayers);
    this.syncProgressTicker(primaryPlayer);

    if (shouldRebuildMedia && primaryPlayer) {
      if (this.mediaMinimized) {
        this.shadowRoot.getElementById("media-fab")?.addEventListener("click", () => {
          triggerHaptic("selection");
          this.lastMediaTransition = "expand";
          this.setMediaMinimized(false);
          this.render(true);
        });
      } else {
        const openMediaPopup = () => {
          if (!config.media_popup_hash) {
            return false;
          }
          if (this.groupOpen) {
            this.groupOpen = false;
            this.render(true);
          }
          return navigateToDashboardPath(config.media_popup_hash, { saveScroll: false });
        };

        const openPlayerMoreInfo = () => {
          if (this.groupOpen) {
            this.groupOpen = false;
            this.render(true);
          }
          openMediaPlayerPopup(host, hass, primaryPlayer.entityId, {
            language: config.language,
          });
        };

        const cycleActivePlayer = (step) => {
          if (playingPlayers.length <= 1) {
            this.isSwipingMedia = false;
            return;
          }
          const nextIndex = (activePlayerIndex + step + playingPlayers.length) % playingPlayers.length;
          this.selectedMediaEntityId = playingPlayers[nextIndex].entityId;
          this.groupOpen = false;
          this.volumeOpen = false;
          this.isSwipingMedia = false;
          triggerHaptic("selection");
          this.render(true);
        };

        const minimizeMediaBar = () => {
          triggerHaptic("selection");
          this.lastMediaTransition = "minimize";
          this.setMediaMinimized(true);
          this.groupOpen = false;
          this.volumeOpen = false;
          this.isDraggingVolume = false;
          this.isSwipingMedia = false;
          this.render(true);
        };

        if (this.groupOpen && primaryPlayer.canGroup) {
          this.bindGroupDrawerEvents(primaryPlayer, language, hass, host);
        }

        if (this.volumeOpen) {
          const volumeTargetId = primaryPlayer.volumeEntityId || primaryPlayer.entityId;
          const groupVolumeTargets = Array.isArray(primaryPlayer.groupVolumeTargets)
            ? primaryPlayer.groupVolumeTargets
            : [];
          const hasGroupedVolume = groupVolumeTargets.length > 1;
          const baseGroupPercent = primaryPlayer.volumePercent;
          const baseMemberLevels = hasGroupedVolume
            ? groupVolumeTargets.map((member) => ({
                entityId: member.entityId,
                startPercent: member.volumePercent,
              }))
            : [];
          const muteBtn = this.shadowRoot.getElementById("media-mute-btn");
          const closeVolumeBtn = this.shadowRoot.getElementById("media-volume-close-btn");
          const volumePillEl = this.shadowRoot.getElementById("media-pill");
          const valueEl = this.shadowRoot.getElementById("media-volume-value");
          let suppressNextButtonClick = false;

          muteBtn?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            if (suppressNextButtonClick) {
              clickEvent.preventDefault();
              suppressNextButtonClick = false;
              return;
            }
            triggerHaptic("light");
            this.scheduleVolumeAutoClose();
            const muteEntityTarget = hasGroupedVolume
              ? groupVolumeTargets
                  .filter((member) => member.supportsMute)
                  .map((member) => member.entityId)
              : volumeTargetId;
            if (Array.isArray(muteEntityTarget) && muteEntityTarget.length === 0) {
              return;
            }
            hass?.callService("media_player", "volume_mute", {
              entity_id: muteEntityTarget,
              is_volume_muted: !primaryPlayer.isMuted,
            });
          });

          closeVolumeBtn?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            if (suppressNextButtonClick) {
              clickEvent.preventDefault();
              suppressNextButtonClick = false;
              return;
            }
            triggerHaptic("selection");
            this.volumeOpen = false;
            this.isDraggingVolume = false;
            if (this.volumeAutoCloseTimer !== null) {
              window.clearTimeout(this.volumeAutoCloseTimer);
              this.volumeAutoCloseTimer = null;
            }
            this.render(true);
          });

          const sendVolume = (percentValue) => {
            const clampedPercent = Math.max(0, Math.min(100, Math.round(Number(percentValue))));
            if (hasGroupedVolume) {
              const delta = clampedPercent - baseGroupPercent;
              for (const member of baseMemberLevels) {
                const targetPercent =
                  clampedPercent <= 0
                    ? 0
                    : clampedPercent >= 100
                      ? 100
                      : Math.max(0, Math.min(100, Math.round(member.startPercent + delta)));
                hass?.callService("media_player", "volume_set", {
                  entity_id: member.entityId,
                  volume_level: Number((targetPercent / 100).toFixed(2)),
                });
              }
              return;
            }
            const normalized = clampedPercent / 100;
            hass?.callService("media_player", "volume_set", {
              entity_id: volumeTargetId,
              volume_level: Number(normalized.toFixed(2)),
            });
          };

          if (volumePillEl) {
            let activeVolPointerId = null;
            let volRafId = null;
            let latestVolClientX = 0;
            let volStartX = 0;
            let isDragEngaged = false;
            const BUTTON_SLIDE_THRESHOLD = 8;

            const percentFromPillClientX = (clientX) => {
              const rect = volumePillEl.getBoundingClientRect();
              if (rect.width <= 0) {
                return 0;
              }
              // Map the full pill width cleanly to 0-100% with small edge padding so 0% and 100% are effortless to hit.
              const edgePad = 14;
              const usableWidth = Math.max(1, rect.width - edgePad * 2);
              const ratio = Math.max(0, Math.min(1, (clientX - (rect.left + edgePad)) / usableWidth));
              return Math.round(ratio * 100);
            };

            const applyVolumeVisual = (nextPercent) => {
              const clamped = Math.max(0, Math.min(100, Number(nextPercent)));
              volumePillEl.style.setProperty("--vol-pct", `${clamped}%`);
              volumePillEl.setAttribute("aria-valuenow", String(clamped));
              volumePillEl.setAttribute("data-value", String(clamped));
              if (valueEl) {
                valueEl.textContent = `${clamped}%`;
              }
              return clamped;
            };

            const queueThrottledVolumeCommit = (nextPercent) => {
              this.scheduleVolumeAutoClose();
              if (this.volumeCommitTimer === null) {
                this.volumeCommitTimer = window.setTimeout(() => {
                  this.volumeCommitTimer = null;
                  sendVolume(Number(volumePillEl.getAttribute("data-value") ?? nextPercent));
                }, 110);
              }
            };

            const engageVolumeDrag = (pointerId, clientX) => {
              isDragEngaged = true;
              this.isDraggingVolume = true;
              this.activeVolumeCleanup = () => {
                if (volRafId !== null) {
                  window.cancelAnimationFrame(volRafId);
                  volRafId = null;
                }
                activeVolPointerId = null;
                isDragEngaged = false;
                this.isDraggingVolume = false;
              };
              volumePillEl.classList.add("is-dragging-volume");
              try {
                volumePillEl.setPointerCapture(pointerId);
              } catch {
                // Ignore capture failures.
              }
              const nextPercent = applyVolumeVisual(percentFromPillClientX(clientX));
              queueThrottledVolumeCommit(nextPercent);
            };

            const flushVolRaf = () => {
              volRafId = null;
              if (activeVolPointerId === null || !isDragEngaged) {
                return;
              }
              const nextPercent = applyVolumeVisual(percentFromPillClientX(latestVolClientX));
              queueThrottledVolumeCommit(nextPercent);
            };

            volumePillEl.addEventListener("pointerdown", (pointerEvent) => {
              if (pointerEvent.pointerType === "mouse" && pointerEvent.button !== 0) {
                return;
              }
              suppressNextButtonClick = false;
              const startedOnButton = Boolean(pointerEvent.target.closest("button"));
              activeVolPointerId = pointerEvent.pointerId;
              volStartX = pointerEvent.clientX;
              latestVolClientX = pointerEvent.clientX;
              if (startedOnButton) {
                // Allow a clean tap on mute/close, but promote to volume sliding the instant the finger slides horizontally.
                isDragEngaged = false;
                return;
              }
              pointerEvent.stopPropagation();
              engageVolumeDrag(pointerEvent.pointerId, pointerEvent.clientX);
            });

            volumePillEl.addEventListener("pointermove", (pointerEvent) => {
              if (pointerEvent.pointerId !== activeVolPointerId) {
                return;
              }
              latestVolClientX = pointerEvent.clientX;
              if (!isDragEngaged) {
                if (Math.abs(pointerEvent.clientX - volStartX) < BUTTON_SLIDE_THRESHOLD) {
                  return;
                }
                suppressNextButtonClick = true;
                pointerEvent.stopPropagation();
                engageVolumeDrag(pointerEvent.pointerId, pointerEvent.clientX);
                return;
              }
              pointerEvent.stopPropagation();
              if (volRafId === null) {
                volRafId = window.requestAnimationFrame(flushVolRaf);
              }
            });

            const finishVolumeDrag = (pointerEvent, isCancelled) => {
              if (pointerEvent.pointerId !== activeVolPointerId) {
                return;
              }
              const wasDragging = isDragEngaged;
              activeVolPointerId = null;
              isDragEngaged = false;
              if (volRafId !== null) {
                window.cancelAnimationFrame(volRafId);
                volRafId = null;
              }
              if (!wasDragging) {
                return;
              }
              volumePillEl.classList.remove("is-dragging-volume");
              this.isDraggingVolume = false;
              if (this.volumeCommitTimer !== null) {
                window.clearTimeout(this.volumeCommitTimer);
                this.volumeCommitTimer = null;
              }
              if (!isCancelled) {
                const finalPercent = applyVolumeVisual(
                  percentFromPillClientX(pointerEvent.clientX)
                );
                sendVolume(finalPercent);
              }
              if (suppressNextButtonClick) {
                window.setTimeout(() => {
                  suppressNextButtonClick = false;
                }, 0);
              }
              this.scheduleVolumeAutoClose();
            };

            volumePillEl.addEventListener("pointerup", (pointerEvent) =>
              finishVolumeDrag(pointerEvent, false)
            );
            volumePillEl.addEventListener("pointercancel", (pointerEvent) =>
              finishVolumeDrag(pointerEvent, true)
            );
            volumePillEl.addEventListener("keydown", (keyEvent) => {
              const current = Number(volumePillEl.getAttribute("data-value") ?? primaryPlayer.volumePercent);
              if (keyEvent.key === "ArrowRight" || keyEvent.key === "ArrowUp") {
                keyEvent.preventDefault();
                const next = applyVolumeVisual(current + 5);
                sendVolume(next);
                this.scheduleVolumeAutoClose();
              } else if (keyEvent.key === "ArrowLeft" || keyEvent.key === "ArrowDown") {
                keyEvent.preventDefault();
                const next = applyVolumeVisual(current - 5);
                sendVolume(next);
                this.scheduleVolumeAutoClose();
              }
            });
          }
        } else {
          bindFadeImages(this.shadowRoot, "img.media-art");
          const artImgEl = this.shadowRoot.getElementById("media-art-img");
          if (artImgEl && primaryPlayer.pictureUrl) {
            const recordLoadedArtwork = () => {
              if (LOADED_ARTWORK_URLS.size > 100) {
                LOADED_ARTWORK_URLS.clear();
              }
              LOADED_ARTWORK_URLS.add(primaryPlayer.pictureUrl);
            };
            if (artImgEl.complete && artImgEl.naturalWidth > 0) {
              recordLoadedArtwork();
            } else {
              artImgEl.addEventListener("load", recordLoadedArtwork, { once: true });
            }
            artImgEl.addEventListener("error", () => {
              if (FAILED_ARTWORK_URLS.size > 100) {
                FAILED_ARTWORK_URLS.clear();
              }
              FAILED_ARTWORK_URLS.add(primaryPlayer.pictureUrl);
              LOADED_ARTWORK_URLS.delete(primaryPlayer.pictureUrl);
              const artSlot = this.shadowRoot?.getElementById("media-art-slot");
              if (artSlot) {
                artSlot.innerHTML = `<span class="media-icon"><ha-icon icon="${escapeHtml(primaryPlayer.icon)}"></ha-icon></span>`;
              }
            });
          }

          let gestureConsumed = false;

          const switcherBtn = this.shadowRoot.getElementById("media-switcher-btn");
          switcherBtn?.addEventListener("pointerdown", (ev) => ev.stopPropagation());
          switcherBtn?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            if (typeof this.closeSwitcherDropdown === "function") {
              const closeFn = this.closeSwitcherDropdown;
              this.closeSwitcherDropdown = null;
              closeFn();
              return;
            }
            if (playingPlayers.length <= 1) {
              return;
            }
            triggerHaptic("selection");
            const pillAnchor = this.shadowRoot?.getElementById("media-pill") || switcherBtn;
            this.closeSwitcherDropdown = openTopLayerDropdownMenu({
              hostElement: host,
              mountContainer: this.shadowRoot,
              triggerElement: switcherBtn,
              anchorElement: pillAnchor,
              placement: "top",
              align: "left",
              selectedValue: primaryPlayer.entityId,
              minWidth: 230,
              maxWidth: 300,
              ariaLabel: translate("media.open_all_players", language),
              items: playingPlayers.map((player) => ({
                value: player.entityId,
                label: player.friendlyName,
                subtitle:
                  player.title && player.title !== player.friendlyName
                    ? player.title
                    : player.subtitle || "",
                icon: player.icon,
                selected: player.entityId === primaryPlayer.entityId,
              })),
              onSelect: (chosenEntityId) => {
                triggerHaptic("selection");
                this.selectedMediaEntityId = chosenEntityId;
                this.lastMediaTransition = "switch";
                this.render(true);
              },
              onClose: () => {
                this.closeSwitcherDropdown = null;
              },
            });
          });

          this.shadowRoot.getElementById("media-minimize-btn")?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            triggerHaptic("selection");
            this.mediaMinimized = true;
            writeStoredMediaMinimized(true);
            this.groupOpen = false;
            this.volumeOpen = false;
            this.lastMediaTransition = "minimize";
            this.render(true);
          });

          const groupBtn = this.shadowRoot.getElementById("media-group-btn");
          groupBtn?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            triggerHaptic("selection");
            if (this.groupOpen) {
              this.dismissGroupDrawerInPlace();
            } else {
              this.openGroupDrawerInPlace();
            }
          });

          const volumeBtn = this.shadowRoot.getElementById("media-volume-btn");
          volumeBtn?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            triggerHaptic("selection");
            this.groupOpen = false;
            this.volumeOpen = true;
            this.scheduleVolumeAutoClose();
            this.render(true);
          });

          this.shadowRoot.getElementById("media-pause-btn")?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            triggerHaptic("light");
            if (primaryPlayer.usePowerPrimary) {
              hass?.callService("media_player", "turn_off", {
                entity_id: primaryPlayer.entityId,
              });
              return;
            }
            if (primaryPlayer.isPaused) {
              deletePausedMediaRecord(primaryPlayer.entityId);
              hass?.callService("media_player", primaryPlayer.playService, {
                entity_id: primaryPlayer.entityId,
              });
            } else {
              setPausedMediaRecord(primaryPlayer.entityId, Date.now(), "");
              hass?.callService("media_player", primaryPlayer.pauseService, {
                entity_id: primaryPlayer.entityId,
              });
            }
          });

          this.shadowRoot.getElementById("media-next-btn")?.addEventListener("click", (clickEvent) => {
            clickEvent.stopPropagation();
            triggerHaptic("light");
            hass?.callService("media_player", "media_next_track", {
              entity_id: primaryPlayer.entityId,
            });
          });

          const mediaPillEl = this.shadowRoot.getElementById("media-pill");
          const swipeHintEl = this.shadowRoot.getElementById("media-swipe-hint");
          const SWIPE_DEADZONE = 18;
          const SWIPE_X_FLICK_DIST = 56;
          const SWIPE_X_FLICK_VELOCITY = 0.75;
          const SWIPE_Y_THRESHOLD = 52;
          const SWIPE_Y_FLICK_DIST = 34;
          const SWIPE_Y_FLICK_VELOCITY = 0.55;
          const fabDirectionSign = isDesktop && desktopPosition === "right" ? -1 : 1;
          const getSwipeXThreshold = () =>
            Math.max(72, Math.min(104, Math.round((mediaPillEl?.clientWidth || 340) * 0.25)));

          let activePointerId = null;
          let pointerStartX = 0;
          let pointerStartY = 0;
          let latestPointerX = 0;
          let latestPointerY = 0;
          let pointerStartTime = 0;
          let recentSamples = [];
          let trackingGesture = false;
          let gestureAxis = null;
          let thresholdReached = false;
          let swipeRafId = null;

          const dismissOpenGroupDrawerInPlace = () => this.dismissGroupDrawerInPlace();

          const clearSwipeHint = () => {
            swipeHintEl?.classList.remove(
              "is-active",
              "dir-left",
              "dir-right",
              "dir-down",
              "swipe-ready"
            );
            mediaPillEl?.classList.remove("swipe-ready");
          };

          const resetPillTransform = () => {
            clearSwipeHint();
            if (!mediaPillEl) {
              return;
            }
            mediaPillEl.style.transition =
              "transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 200ms ease";
            mediaPillEl.style.transform = "";
            mediaPillEl.style.opacity = "";
          };

          const computeSoftShift = (rawDelta, softLimit = 130) => {
            const abs = Math.abs(rawDelta);
            if (abs <= softLimit) {
              return rawDelta;
            }
            return Math.sign(rawDelta) * (softLimit + (abs - softLimit) * 0.28);
          };

          const flushDeferredRender = (delayMs = 0) => {
            if (!this.pendingDeferredRender) {
              return;
            }
            if (delayMs > 0) {
              window.setTimeout(() => {
                if (!this.isSwipingMedia && this.pendingDeferredRender) {
                  this.render(false);
                }
              }, delayMs);
            } else {
              this.render(false);
            }
          };

          const applySwipeFrame = () => {
            swipeRafId = null;
            if (!trackingGesture || !mediaPillEl) {
              return;
            }
            const deltaX = latestPointerX - pointerStartX;
            const deltaY = latestPointerY - pointerStartY;
            if (gestureAxis === "x") {
              const effectiveDx =
                Math.abs(deltaX) <= SWIPE_DEADZONE
                  ? 0
                  : deltaX - Math.sign(deltaX) * SWIPE_DEADZONE;
              if (playingPlayers.length > 1) {
                const swipeXThreshold = getSwipeXThreshold();
                const shiftX = computeSoftShift(effectiveDx, 130);
                const isReady = Math.abs(deltaX) >= swipeXThreshold;
                mediaPillEl.style.transition = "none";
                mediaPillEl.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
                mediaPillEl.style.opacity = String(
                  Math.max(0.45, 1 - Math.abs(shiftX) / 260).toFixed(2)
                );
                mediaPillEl.classList.toggle("swipe-ready", isReady);
                if (swipeHintEl) {
                  swipeHintEl.classList.add("is-active");
                  swipeHintEl.classList.toggle("dir-left", deltaX < -SWIPE_DEADZONE);
                  swipeHintEl.classList.toggle("dir-right", deltaX > SWIPE_DEADZONE);
                  swipeHintEl.classList.remove("dir-down");
                  swipeHintEl.classList.toggle("swipe-ready", isReady);
                }
                if (isReady !== thresholdReached) {
                  thresholdReached = isReady;
                  if (isReady) {
                    triggerHaptic("light");
                  }
                }
              } else {
                const shiftX = computeSoftShift(effectiveDx * 0.25, 28);
                mediaPillEl.style.transition = "none";
                mediaPillEl.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
              }
            } else if (gestureAxis === "y") {
              if (deltaY > SWIPE_DEADZONE) {
                const effectiveDy = deltaY - SWIPE_DEADZONE;
                const shiftY = computeSoftShift(effectiveDy, 86);
                const pullProgress = Math.min(1, effectiveDy / SWIPE_Y_THRESHOLD);
                const shiftToFabX = fabDirectionSign * pullProgress * 22;
                const scaleVal = Math.max(0.84, 1 - shiftY / 380);
                const isReady = deltaY >= SWIPE_Y_THRESHOLD;
                mediaPillEl.style.transition = "none";
                mediaPillEl.style.transform = `translate3d(${shiftToFabX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(${scaleVal.toFixed(3)})`;
                mediaPillEl.style.opacity = String(Math.max(0.32, 1 - shiftY / 135).toFixed(2));
                mediaPillEl.classList.toggle("swipe-ready", isReady);
                if (swipeHintEl) {
                  swipeHintEl.classList.add("is-active", "dir-down");
                  swipeHintEl.classList.remove("dir-left", "dir-right");
                  swipeHintEl.classList.toggle("swipe-ready", isReady);
                }
                if (isReady !== thresholdReached) {
                  thresholdReached = isReady;
                  if (isReady) {
                    triggerHaptic("light");
                  }
                }
              } else if (deltaY < -SWIPE_DEADZONE) {
                const upwardShift = Math.max(-12, (deltaY + SWIPE_DEADZONE) * 0.16);
                mediaPillEl.style.transition = "none";
                mediaPillEl.style.transform = `translate3d(0, ${upwardShift.toFixed(1)}px, 0)`;
                mediaPillEl.style.opacity = "1";
                clearSwipeHint();
                thresholdReached = false;
              } else {
                mediaPillEl.style.transition = "none";
                mediaPillEl.style.transform = "translate3d(0, 0, 0)";
                mediaPillEl.style.opacity = "1";
                clearSwipeHint();
                thresholdReached = false;
              }
            }
          };

          const handleWindowPointerMove = (pointerEvent) => {
            if (!trackingGesture || pointerEvent.pointerId !== activePointerId || !mediaPillEl) {
              return;
            }
            const nowMs = performance.now();
            latestPointerX = pointerEvent.clientX;
            latestPointerY = pointerEvent.clientY;
            recentSamples.push({ x: latestPointerX, y: latestPointerY, t: nowMs });
            while (recentSamples.length > 2 && nowMs - recentSamples[0].t > 95) {
              recentSamples.shift();
            }

            const deltaX = latestPointerX - pointerStartX;
            const deltaY = latestPointerY - pointerStartY;
            const absX = Math.abs(deltaX);
            const absY = Math.abs(deltaY);
            if ((absX > 12 || absY > 12) && this.mediaHoldTimer !== null) {
              window.clearTimeout(this.mediaHoldTimer);
              this.mediaHoldTimer = null;
            }
            if (!gestureAxis) {
              if (absX > SWIPE_DEADZONE && absX > absY * 1.5) {
                gestureAxis = "x";
              } else if (absY > SWIPE_DEADZONE && absY > absX * 1.35) {
                gestureAxis = "y";
              }
              if (gestureAxis) {
                dismissOpenGroupDrawerInPlace();
                try {
                  mediaPillEl.setPointerCapture(pointerEvent.pointerId);
                } catch {
                  // Ignore capture failures; window listeners guarantee tracking continues.
                }
              }
            }
            if (gestureAxis && swipeRafId === null) {
              swipeRafId = window.requestAnimationFrame(applySwipeFrame);
            }
          };

          const detachWindowSwipeListeners = () => {
            if (swipeRafId !== null) {
              window.cancelAnimationFrame(swipeRafId);
              swipeRafId = null;
            }
            window.removeEventListener("pointermove", handleWindowPointerMove);
            window.removeEventListener("pointerup", handleWindowPointerUp);
            window.removeEventListener("pointercancel", handleWindowPointerCancel);
            if (this.activeSwipeCleanup === detachWindowSwipeListeners) {
              this.activeSwipeCleanup = null;
            }
          };

          const handleWindowPointerUp = (pointerEvent) => {
            if (!trackingGesture || pointerEvent.pointerId !== activePointerId) {
              return;
            }
            if (this.mediaHoldTimer !== null) {
              window.clearTimeout(this.mediaHoldTimer);
              this.mediaHoldTimer = null;
            }
            detachWindowSwipeListeners();
            trackingGesture = false;
            activePointerId = null;

            const deltaX = pointerEvent.clientX - pointerStartX;
            const deltaY = pointerEvent.clientY - pointerStartY;
            const nowMs = performance.now();
            const refSample = recentSamples[0] || {
              x: pointerStartX,
              y: pointerStartY,
              t: pointerStartTime,
            };
            const sampleDt = Math.max(16, nowMs - refSample.t);
            const releaseVelocityX = (pointerEvent.clientX - refSample.x) / sampleDt;
            const releaseVelocityY = (pointerEvent.clientY - refSample.y) / sampleDt;
            const swipeXThreshold = getSwipeXThreshold();
            recentSamples = [];

            if (
              gestureAxis === "y" &&
              (deltaY >= SWIPE_Y_THRESHOLD ||
                (deltaY >= SWIPE_Y_FLICK_DIST && releaseVelocityY >= SWIPE_Y_FLICK_VELOCITY))
            ) {
              gestureConsumed = true;
              gestureAxis = null;
              thresholdReached = false;
              clearSwipeHint();
              if (mediaPillEl) {
                mediaPillEl.style.transition =
                  "transform 175ms cubic-bezier(0.32, 0, 0.2, 1), opacity 165ms ease";
                mediaPillEl.style.transform = `translate3d(${fabDirectionSign * 56}px, 58px, 0) scale(0.42)`;
                mediaPillEl.style.opacity = "0";
                this.swipeAnimTimer = window.setTimeout(() => {
                  this.swipeAnimTimer = null;
                  minimizeMediaBar();
                }, 170);
              } else {
                minimizeMediaBar();
              }
              return;
            }

            if (
              gestureAxis === "x" &&
              playingPlayers.length > 1 &&
              (Math.abs(deltaX) >= swipeXThreshold ||
                (Math.abs(deltaX) >= SWIPE_X_FLICK_DIST &&
                  Math.abs(releaseVelocityX) >= SWIPE_X_FLICK_VELOCITY &&
                  Math.sign(releaseVelocityX) === Math.sign(deltaX)))
            ) {
              gestureConsumed = true;
              gestureAxis = null;
              thresholdReached = false;
              const direction = deltaX < 0 ? "left" : "right";
              const exitShift = deltaX < 0 ? "-115%" : "115%";
              const step = deltaX < 0 ? 1 : -1;
              this.lastSwipeDirection = direction;
              clearSwipeHint();
              if (mediaPillEl) {
                mediaPillEl.style.transition =
                  "transform 170ms cubic-bezier(0.2, 0, 0.2, 1), opacity 160ms ease";
                mediaPillEl.style.transform = `translate3d(${exitShift}, 0, 0)`;
                mediaPillEl.style.opacity = "0";
                this.swipeAnimTimer = window.setTimeout(() => {
                  this.swipeAnimTimer = null;
                  cycleActivePlayer(step);
                }, 165);
              } else {
                cycleActivePlayer(step);
              }
              return;
            }

            const hadDrag =
              Boolean(gestureAxis) &&
              (Math.abs(deltaX) > SWIPE_DEADZONE || Math.abs(deltaY) > SWIPE_DEADZONE);
            if (hadDrag) {
              gestureConsumed = true;
            }
            if (gestureAxis) {
              resetPillTransform();
            } else {
              clearSwipeHint();
            }
            gestureAxis = null;
            thresholdReached = false;
            this.isSwipingMedia = false;
            flushDeferredRender(hadDrag ? 250 : 0);
          };

          const handleWindowPointerCancel = (pointerEvent) => {
            if (!trackingGesture || pointerEvent.pointerId !== activePointerId) {
              return;
            }
            if (this.mediaHoldTimer !== null) {
              window.clearTimeout(this.mediaHoldTimer);
              this.mediaHoldTimer = null;
            }
            detachWindowSwipeListeners();
            trackingGesture = false;
            activePointerId = null;
            gestureAxis = null;
            thresholdReached = false;
            resetPillTransform();
            this.isSwipingMedia = false;
            flushDeferredRender(250);
          };

          mediaPillEl?.querySelectorAll(".media-btn").forEach((btn) => {
            btn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
          });

          mediaPillEl?.addEventListener("animationend", () => {
            mediaPillEl.classList.remove("slide-in-right", "slide-in-left", "pill-expand-in", "pill-appear-in");
          });

          mediaPillEl?.addEventListener("pointerdown", (pointerEvent) => {
            if (pointerEvent.pointerType === "mouse" && pointerEvent.button !== 0) {
              return;
            }
            if (pointerEvent.target.closest(".media-btn")) {
              return;
            }
            if (trackingGesture || this.swipeAnimTimer !== null) {
              return;
            }
            mediaPillEl.classList.remove("slide-in-right", "slide-in-left", "pill-expand-in", "pill-appear-in");
            activePointerId = pointerEvent.pointerId;
            pointerStartX = pointerEvent.clientX;
            pointerStartY = pointerEvent.clientY;
            latestPointerX = pointerStartX;
            latestPointerY = pointerStartY;
            pointerStartTime = performance.now();
            recentSamples = [{ x: pointerStartX, y: pointerStartY, t: pointerStartTime }];
            gestureConsumed = false;
            trackingGesture = true;
            gestureAxis = null;
            thresholdReached = false;
            this.isSwipingMedia = true;

            window.addEventListener("pointermove", handleWindowPointerMove, { passive: true });
            window.addEventListener("pointerup", handleWindowPointerUp);
            window.addEventListener("pointercancel", handleWindowPointerCancel);
            this.activeSwipeCleanup = detachWindowSwipeListeners;

            if (this.mediaHoldTimer !== null) {
              window.clearTimeout(this.mediaHoldTimer);
              this.mediaHoldTimer = null;
            }
            if (config.media_popup_hash) {
              this.mediaHoldTimer = window.setTimeout(() => {
                this.mediaHoldTimer = null;
                gestureConsumed = true;
                trackingGesture = false;
                activePointerId = null;
                gestureAxis = null;
                thresholdReached = false;
                detachWindowSwipeListeners();
                clearSwipeHint();
                this.isSwipingMedia = false;
                triggerHaptic("medium");
                openMediaPopup();
              }, 520);
            }
          });

          mediaPillEl?.addEventListener("click", (clickEvent) => {
            if (clickEvent.target.closest("button")) {
              return;
            }
            if (gestureConsumed) {
              gestureConsumed = false;
              return;
            }
            if (this.groupOpen) {
              triggerHaptic("selection");
              this.groupOpen = false;
              this.render(true);
              return;
            }
            triggerHaptic("selection");
            openPlayerMoreInfo();
          });

          mediaPillEl?.addEventListener("keydown", (keyEvent) => {
            if (keyEvent.target?.closest?.("button")) {
              return;
            }
            if (keyEvent.key === "Enter" || keyEvent.key === " ") {
              keyEvent.preventDefault();
              triggerHaptic("selection");
              openPlayerMoreInfo();
            }
          });
        }
      }
    }
  },
};

class MjNavbarCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._hassThrottleTimer = null;
    this._styledSectionsContainer = null;
    this.shadowRoot.innerHTML = `<style>:host{display:block;pointer-events:none;}.spacer{height:0;}</style><div class="spacer"></div>`;
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "base_path", selector: { text: {} } },
        {
          name: "desktop_position",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "top", label: "Top bar" },
                { value: "bottom", label: "Bottom bar" },
                { value: "left", label: "Left rail" },
                { value: "right", label: "Right rail" },
              ],
            },
          },
        },
        {
          name: "desktop_min_width",
          selector: { number: { min: 600, max: 1600, step: 16, unit_of_measurement: "px" } },
        },
        {
          name: "mobile_mode",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "docked", label: "Docked full-width" },
                { value: "floating", label: "Floating pill" },
              ],
            },
          },
        },
        { name: "mobile_show_labels", selector: { boolean: {} } },
        { name: "show_media_player", selector: { boolean: {} } },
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

  static getStubConfig() {
    return {
      base_path: "/lovelace",
      desktop_position: "top",
      desktop_min_width: 1024,
      mobile_mode: "docked",
      mobile_show_labels: true,
      routes: [],
    };
  }

  setConfig(config) {
    this._config = {
      base_path: "",
      desktop_position: "top",
      desktop_min_width: 1024,
      desktop_show_labels: true,
      mobile_mode: "docked",
      mobile_show_labels: true,
      routes: [],
      ...(config || {}),
    };
    if (this.isConnected) {
      NavbarPortalManager.registerHost(this);
    }
  }

  connectedCallback() {
    NavbarPortalManager.registerHost(this);
  }

  disconnectedCallback() {
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    this._clearDesktopPadding();
    NavbarPortalManager.unregisterHost(this);
  }

  set hass(hass) {
    const isFirstHass = !this._hass && Boolean(hass);
    this._hass = hass;
    if (hass) {
      NavbarPortalManager.lastHass = hass;
      void ensureDashboardPrefsSynced(hass);
    }
    if (!this.isConnected) {
      return;
    }
    const pathnameChanged =
      (window.location.pathname || "/") !== NavbarPortalManager.lastRenderedPathname;
    if ((isFirstHass && !NavbarPortalManager.hasRenderedWithHass) || pathnameChanged) {
      if (this._hassThrottleTimer !== null) {
        window.clearTimeout(this._hassThrottleTimer);
        this._hassThrottleTimer = null;
      }
      NavbarPortalManager.render(false);
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (this.isConnected) {
        NavbarPortalManager.render(false);
      }
    }, 300);
  }

  _clearDesktopPadding() {
    if (this._styledSectionsContainer) {
      this._styledSectionsContainer.style.removeProperty("padding-left");
      this._styledSectionsContainer.style.removeProperty("padding-right");
      this._styledSectionsContainer = null;
    }
  }

  _applyLayoutClearance(isDesktop, desktopPosition, mobileMode, hasMediaOverlay = false) {
    const spacer = this.shadowRoot?.querySelector(".spacer");
    if (!isDesktop) {
      this._clearDesktopPadding();
      if (spacer) {
        const baseHeight = mobileMode === "floating" ? 96 : 90;
        spacer.style.height = `${baseHeight + (hasMediaOverlay ? 94 : 0)}px`;
      }
      return;
    }

    if (desktopPosition === "top") {
      this._clearDesktopPadding();
      if (spacer) {
        spacer.style.height = "0px";
      }
      return;
    }

    if (desktopPosition === "bottom") {
      this._clearDesktopPadding();
      if (spacer) {
        spacer.style.height = "84px";
      }
      return;
    }

    if (spacer) {
      spacer.style.height = "0px";
    }
    const container = findEnclosingSectionsContainer(this);
    if (container) {
      if (this._styledSectionsContainer && this._styledSectionsContainer !== container) {
        this._clearDesktopPadding();
      }
      this._styledSectionsContainer = container;
      if (desktopPosition === "right") {
        container.style.paddingRight = "96px";
        container.style.removeProperty("padding-left");
      } else {
        container.style.paddingLeft = "96px";
        container.style.removeProperty("padding-right");
      }
    }
  }

  getCardSize() {
    return 0;
  }

  getGridOptions() {
    return {
      columns: "full",
      rows: "auto",
    };
  }
}

if (!customElements.get("mj-navbar-card")) {
  customElements.define("mj-navbar-card", MjNavbarCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-navbar-card")) {
  window.customCards.push({
    type: "mj-navbar-card",
    name: "MJ Navbar card",
    description: "First-party responsive bottom bar and desktop rail with live badges and zero HACS dependencies.",
    preview: false,
  });
}
