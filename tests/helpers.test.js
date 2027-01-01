import test from "node:test";
import assert from "node:assert/strict";

// Provide a minimal browser-like localStorage and window stub for Node.js test execution.
const memoryStorage = new Map();
globalThis.window = {
  location: { pathname: "/mj-home/home", hash: "" },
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
  dispatchEvent() {
    return true;
  },
  addEventListener() {},
  removeEventListener() {},
};

const {
  getDeviceHierarchyChain,
  resolveDeviceAreaId,
  resolveEntityAreaId,
  isDeviceDisabled,
  getDeviceInheritedLabels,
  isEntityHidden,
  groupEntitiesByFloorAndArea,
} = await import("../src/strategy/helpers/registries.js");

const {
  PAUSED_GRACE_MS,
  isTvAudioPassthrough,
  recordActiveMediaPlayer,
  evaluatePausedOrIdlePlayer,
  clearPlayerActivityHistory,
  markTvPassthroughSeen,
  suppressTransferredIdlePlayers,
} = await import("../src/strategy/helpers/media_activity.js");

const {
  evaluateUnavailableCooldown,
  createUnavailableFilterContext,
  shouldIgnoreUnavailableEntity,
} = await import("../src/strategy/helpers/system_health.js");

const {
  normalizeAlertLevel,
  normalizeAlertType,
  getAlertIcon,
} = await import("../src/strategy/helpers/weather.js");

const {
  isAndroidPackageId,
  humanizeAndroidPackageId,
  resolveTvAppPresentation,
} = await import("../src/strategy/helpers/tv_apps.js");

const {
  buildTrackFavoriteKey,
  cleanSpeakerName,
  discoverGroupablePeers,
  findFavoriteCurrentSongButton,
  findSameAreaPassthroughVolumeTarget,
  formatExternalQueueNotice,
  isExternalPlaybackSource,
  isQueueUnavailableForExternalPlayback,
  isTrackLocallyFavorited,
  pressFavoriteCurrentSong,
  recordLastPlayedMusic,
  resolveExternalPlaybackSource,
  resolveMediaEntityAreaId,
  resolveMediaPlayerIcon,
  smartPlayOrPauseSpeaker,
  playQueueTrack,
} = await import("../src/cards/shared/music_playback.js");

const {
  bindNativeDialogClose,
  configureAdaptiveDialog,
  escapeHtml,
  formatMediaDuration,
  getDeviceHierarchy,
  guardHorizontalTouchGesture,
  installBottomSheetHorizontalGuard,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  resolveCardLanguage,
  resolveDashboardRouteUrl,
  resolveFloorIcon,
} = await import("../src/cards/shared/ui_helpers.js");

const {
  buildWeatherAlertFingerprint,
  createAttentionSourceId,
  registerActiveAttention,
  markAttentionSeen,
  isAttentionSeen,
  clearAttentionPrefix,
} = await import("../src/strategy/helpers/attention_seen.js");

test("registries: walks parent_device_id chains with cycle protection and inherits area, labels, and disabled state", () => {
  const hass = {
    floors: {
      ground: { floor_id: "ground", name: "Ground floor", level: 0 },
      upper: { floor_id: "upper", name: "First floor", level: 1 },
    },
    areas: {
      living_room: { area_id: "living_room", name: "Living room", floor_id: "ground" },
      bedroom: { area_id: "bedroom", name: "Bedroom", floor_id: "upper" },
    },
    devices: {
      parent_dev: {
        id: "parent_dev",
        name: "Parent hub",
        area_id: "living_room",
        labels: ["priority_light"],
        disabled_by: null,
      },
      child_dev: {
        id: "child_dev",
        name: "Child dimmer",
        parent_device_id: "parent_dev",
        area_id: null,
        labels: [],
        disabled_by: null,
      },
      disabled_parent: {
        id: "disabled_parent",
        name: "Disabled bridge",
        area_id: "bedroom",
        disabled_by: "user",
      },
      disabled_child: {
        id: "disabled_child",
        name: "Orphaned lamp",
        parent_device_id: "disabled_parent",
        area_id: null,
        disabled_by: null,
      },
      cycle_a: { id: "cycle_a", parent_device_id: "cycle_b", area_id: null },
      cycle_b: { id: "cycle_b", parent_device_id: "cycle_a", area_id: null },
    },
    entities: {
      "light.child_lamp": { entity_id: "light.child_lamp", device_id: "child_dev", area_id: null },
      "light.disabled_lamp": {
        entity_id: "light.disabled_lamp",
        device_id: "disabled_child",
        area_id: null,
      },
    },
    states: {
      "light.child_lamp": { state: "on", attributes: { friendly_name: "Child lamp" } },
      "light.disabled_lamp": { state: "off", attributes: { friendly_name: "Disabled lamp" } },
    },
  };

  assert.equal(resolveDeviceAreaId(hass, "child_dev"), "living_room");
  assert.equal(resolveEntityAreaId(hass, "light.child_lamp"), "living_room");
  assert.deepEqual(getDeviceInheritedLabels(hass, "child_dev"), ["priority_light"]);
  assert.equal(isDeviceDisabled(hass, "disabled_child"), true);
  assert.equal(isEntityHidden(hass, "light.disabled_lamp", {}), true);
  assert.equal(isEntityHidden(hass, "light.child_lamp", {}), false);

  // Cycle protection must terminate cleanly.
  const cycleChain = getDeviceHierarchyChain(hass, "cycle_a");
  assert.equal(cycleChain.length, 2);

  const grouped = groupEntitiesByFloorAndArea(hass, ["light.child_lamp"], {});
  assert.equal(grouped.floorSections.length, 1);
  assert.equal(grouped.floorSections[0].floor.floor_id, "ground");
  assert.deepEqual(grouped.floorSections[0].areaGroups[0].entities, ["light.child_lamp"]);
});

test("media_activity: enforces 3-minute pause grace window, TV passthrough suppression, and transferred idle hiding", () => {
  memoryStorage.clear();
  const baseNow = 1_700_000_000_000;
  const speakerId = "media_player.kitchen_speaker";
  clearPlayerActivityHistory(speakerId);

  recordActiveMediaPlayer(
    {
      entityId: speakerId,
      isPlaying: true,
      mediaTitle: "Track One",
      mediaArtist: "Artist A",
      pictureUrl: "/art.jpg",
    },
    baseNow
  );

  // Within 3-minute grace window -> active even after flipping to idle.
  const withinGrace = evaluatePausedOrIdlePlayer({
    entityId: speakerId,
    stateObject: {
      state: "idle",
      last_changed: new Date(baseNow + 10_000).toISOString(),
      attributes: { media_title: "Track One", media_artist: "Artist A" },
    },
    isTv: false,
    isIdleState: true,
    isTvPassthrough: false,
    mediaTitle: "Track One",
    mediaArtist: "Artist A",
    mediaDuration: 200,
    nowMs: baseNow + 60_000,
  });
  assert.equal(withinGrace.isActive, true);

  // Past 3-minute grace window -> hidden.
  const pastGrace = evaluatePausedOrIdlePlayer({
    entityId: speakerId,
    stateObject: {
      state: "idle",
      last_changed: new Date(baseNow + 10_000).toISOString(),
      attributes: { media_title: "Track One", media_artist: "Artist A" },
    },
    isTv: false,
    isIdleState: true,
    isTvPassthrough: false,
    mediaTitle: "Track One",
    mediaArtist: "Artist A",
    mediaDuration: 200,
    nowMs: baseNow + PAUSED_GRACE_MS + 30_000,
  });
  assert.equal(pastGrace.isActive, false);

  // TV audio passthrough detection and suppression.
  assert.equal(
    isTvAudioPassthrough({ isTv: false, source: "TV", mediaTitle: "TV", mediaArtist: "", mediaDuration: 0 }),
    true
  );
  assert.equal(
    isTvAudioPassthrough({
      isTv: false,
      source: "Music Assistant",
      mediaTitle: "Song",
      mediaArtist: "Singer",
      mediaDuration: 180,
    }),
    false
  );

  const soundbarId = "media_player.living_room_soundbar";
  clearPlayerActivityHistory(soundbarId);
  markTvPassthroughSeen(soundbarId, baseNow);
  const ghostAfterTv = evaluatePausedOrIdlePlayer({
    entityId: soundbarId,
    stateObject: { state: "idle", last_changed: new Date(baseNow + 5000).toISOString(), attributes: {} },
    isTv: false,
    isIdleState: true,
    isTvPassthrough: false,
    mediaTitle: "Old Song",
    mediaArtist: "",
    mediaDuration: 0,
    nowMs: baseNow + 10_000,
  });
  assert.equal(ghostAfterTv.isActive, false);

  // Transferred track suppression hides idle source speaker when another speaker plays the same track.
  const hiddenSet = new Set();
  suppressTransferredIdlePlayers(
    [
      {
        entityId: "media_player.source_speaker",
        isPlaying: false,
        isBuffering: false,
        isTvOn: false,
        isIdleState: true,
        isPaused: true,
        hasOwnMediaTitle: false,
        mediaTitle: "Same Track",
      },
      {
        entityId: "media_player.target_speaker",
        isPlaying: true,
        isBuffering: false,
        isTvOn: false,
        isIdleState: false,
        isPaused: false,
        hasOwnMediaTitle: true,
        mediaTitle: "Same Track",
      },
    ],
    hiddenSet
  );
  assert.equal(hiddenSet.has("media_player.source_speaker"), true);
  assert.equal(hiddenSet.has("media_player.target_speaker"), false);
});

test("system_health: evaluates unavailable cooldown and ignores tomorrow spot-price sensors and labeled entities", () => {
  const nowMs = 1_700_000_000_000;
  const fiveMinAgo = new Date(nowMs - 5 * 60 * 1000).toISOString();
  const twentyMinAgo = new Date(nowMs - 20 * 60 * 1000).toISOString();

  const tooFresh = evaluateUnavailableCooldown({ last_changed: fiveMinAgo }, 15 * 60 * 1000, nowMs);
  assert.equal(tooFresh.isEligible, false);
  assert.equal(tooFresh.expiresAtMs, nowMs + 10 * 60 * 1000);

  const eligible = evaluateUnavailableCooldown({ last_changed: twentyMinAgo }, 15 * 60 * 1000, nowMs);
  assert.equal(eligible.isEligible, true);

  const immediate = evaluateUnavailableCooldown({ last_changed: fiveMinAgo }, 0, nowMs);
  assert.equal(immediate.isEligible, true);

  const hass = {
    entities: {
      "sensor.energi_data_service_tomorrow": {
        entity_id: "sensor.energi_data_service_tomorrow",
        platform: "energidataservice",
        labels: [],
      },
      "sensor.ignored_plug": {
        entity_id: "sensor.ignored_plug",
        platform: "zigbee",
        labels: ["ignore_unavailable"],
      },
      "sensor.real_broken_sensor": {
        entity_id: "sensor.real_broken_sensor",
        platform: "zigbee",
        labels: [],
      },
    },
    devices: {},
    states: {
      "sensor.energi_data_service_tomorrow": {
        state: "unavailable",
        attributes: { friendly_name: "Electricity price tomorrow" },
      },
      "sensor.ignored_plug": { state: "unavailable", attributes: { friendly_name: "Guest plug" } },
      "sensor.real_broken_sensor": { state: "unavailable", attributes: { friendly_name: "Motion sensor" } },
    },
  };
  const filterCtx = createUnavailableFilterContext(hass, {
    ignore_expected_unavailable: true,
    ignore_unavailable_label: "ignore_unavailable",
  });

  assert.equal(
    shouldIgnoreUnavailableEntity(
      "sensor.energi_data_service_tomorrow",
      hass.entities["sensor.energi_data_service_tomorrow"],
      hass.states["sensor.energi_data_service_tomorrow"],
      [],
      filterCtx
    ),
    true
  );
  assert.equal(
    shouldIgnoreUnavailableEntity(
      "sensor.ignored_plug",
      hass.entities["sensor.ignored_plug"],
      hass.states["sensor.ignored_plug"],
      [],
      filterCtx
    ),
    true
  );
  assert.equal(
    shouldIgnoreUnavailableEntity(
      "sensor.real_broken_sensor",
      hass.entities["sensor.real_broken_sensor"],
      hass.states["sensor.real_broken_sensor"],
      [],
      filterCtx
    ),
    false
  );
});

test("weather and tv_apps: classifies alert severity without false escalation and humanizes Android TV apps", () => {
  assert.equal(normalizeAlertLevel("red"), "red");
  assert.equal(normalizeAlertLevel("orange"), "orange");
  assert.equal(normalizeAlertLevel("yellow"), "yellow");
  assert.equal(normalizeAlertLevel("risk"), "yellow");
  assert.equal(normalizeAlertLevel("advisory"), "yellow");
  assert.equal(normalizeAlertLevel("none"), "none");

  assert.equal(normalizeAlertType("Kraftig regn og skybrud"), "rain");
  assert.equal(getAlertIcon("wind", "orange"), "mdi:weather-windy");

  assert.equal(isAndroidPackageId("com.netflix.ninja"), true);
  assert.equal(isAndroidPackageId("Live TV"), false);
  assert.equal(humanizeAndroidPackageId("com.netflix.ninja"), "Netflix");

  const tvPres = resolveTvAppPresentation({ states: {} }, "media_player.living_room_tv", "com.netflix.ninja");
  assert.equal(tvPres.name, "Netflix");
  assert.equal(tvPres.icon, "mdi:netflix");
});

test("music_playback: discovers favorite buttons, handles smart empty-queue resume, and plays queue tracks", async () => {
  memoryStorage.clear();
  const wsCalls = [];
  const mockHass = {
    entities: {
      "media_player.kitchen": {
        entity_id: "media_player.kitchen",
        device_id: "dev_kitchen",
        platform: "music_assistant",
        config_entry_id: "ma_entry_1",
      },
      "button.kitchen_favorite_current_song": {
        entity_id: "button.kitchen_favorite_current_song",
        device_id: "dev_kitchen",
        platform: "music_assistant",
        translation_key: "favorite_now_playing",
        disabled_by: null,
      },
    },
    devices: { dev_kitchen: { id: "dev_kitchen", primary_config_entry: "ma_entry_1" } },
    states: {
      "media_player.kitchen": { state: "idle", attributes: {} },
      "button.kitchen_favorite_current_song": { state: "unknown", attributes: {} },
    },
    services: {
      music_assistant: {
        get_library: { fields: { order_by: {} } },
      },
    },
    async callWS(payload) {
      wsCalls.push(payload);
      if (payload.domain === "media_player" && payload.service === "media_play") {
        throw new Error("The queue is empty.");
      }
      if (payload.domain === "music_assistant" && payload.service === "get_library") {
        return {
          response: {
            items: [
              {
                uri: "library://playlist/42",
                media_type: "playlist",
                name: "Evening Chill",
                last_played: 1700000000,
              },
            ],
          },
        };
      }
      return { response: {} };
    },
  };

  // Favorite button discovery and press tracking.
  const favBtnId = findFavoriteCurrentSongButton(mockHass, "media_player.kitchen");
  assert.equal(favBtnId, "button.kitchen_favorite_current_song");
  const favKey = buildTrackFavoriteKey("Hello World", "The Band");
  assert.equal(isTrackLocallyFavorited(favKey), false);
  const favPressed = await pressFavoriteCurrentSong(mockHass, favBtnId, favKey);
  assert.equal(favPressed, true);
  assert.equal(isTrackLocallyFavorited(favKey), true);

  // Smart play when queue is empty falls back to last played without throwing.
  const smartResult = await smartPlayOrPauseSpeaker(mockHass, "media_player.kitchen", {
    isPlaying: false,
    isMusicAssistant: true,
    configEntryId: "ma_entry_1",
  });
  assert.equal(smartResult.action, "started_fallback");
  assert.equal(smartResult.title, "Evening Chill");

  // Stored per-speaker last played takes precedence on subsequent empty resume.
  recordLastPlayedMusic("media_player.kitchen", {
    uri: "library://track/99",
    mediaType: "track",
    title: "Saved Track",
  });
  const storedResume = await smartPlayOrPauseSpeaker(mockHass, "media_player.kitchen", {
    isPlaying: false,
    isMusicAssistant: true,
    configEntryId: "ma_entry_1",
  });
  assert.equal(storedResume.action, "started_fallback");
  assert.equal(storedResume.title, "Saved Track");

  // Queue track click plays with enqueue: "play".
  const queuePlay = await playQueueTrack(mockHass, "media_player.kitchen", {
    media_item: { uri: "spotify://track/abc", media_type: "track", name: "Next Track" },
  });
  assert.equal(queuePlay.ok, true);
  const lastCall = wsCalls[wsCalls.length - 1];
  assert.equal(lastCall.service, "play_media");
  assert.equal(lastCall.service_data.enqueue, "play");
  assert.equal(lastCall.service_data.media_id, "spotify://track/abc");
});

test("attention_seen: tracks unseen fingerprints and cleans up stale prefixes", () => {
  memoryStorage.clear();
  const sourceId = createAttentionSourceId();
  registerActiveAttention("indoor_air:kitchen", "kitchen:bad", sourceId);
  assert.equal(isAttentionSeen("indoor_air:kitchen", "kitchen:bad"), false);

  markAttentionSeen("indoor_air:kitchen", "kitchen:bad");
  assert.equal(isAttentionSeen("indoor_air:kitchen", "kitchen:bad"), true);
  // Changed fingerprint becomes unseen again.
  assert.equal(isAttentionSeen("indoor_air:kitchen", "kitchen:critical"), false);

  clearAttentionPrefix("indoor_air:", "indoor_air:bedroom");
  assert.equal(isAttentionSeen("indoor_air:kitchen", "kitchen:bad"), false);

  // Weather alert fingerprint deduplicates identical warnings across overlapping dynamic + Home regions
  // and derives highestLevel cleanly even when omitted.
  const dedupedFp = buildWeatherAlertFingerprint({
    highestLevel: "yellow",
    warnings: [{ id: "cap-1", level: "yellow" }],
  });
  const duplicateInputFp = buildWeatherAlertFingerprint({
    warnings: [
      { id: "cap-1", level: "yellow" },
      { id: "cap-1", level: "yellow" },
    ],
  });
  assert.equal(duplicateInputFp, dedupedFp);
  assert.equal(
    buildWeatherAlertFingerprint({
      warnings: [
        { id: "cap-1", level: "yellow" },
        { id: "cap-2", level: "orange" },
      ],
    }),
    "orange|cap-1:yellow,cap-2:orange"
  );

  // Clearing an inactive secondary source must not wipe seen state while another source is still active.
  const srcA = createAttentionSourceId();
  const srcB = createAttentionSourceId();
  registerActiveAttention("weather_alerts", dedupedFp, srcA);
  markAttentionSeen("weather_alerts", dedupedFp);
  registerActiveAttention("weather_alerts", "", srcB);
  assert.equal(isAttentionSeen("weather_alerts", dedupedFp), true);
  registerActiveAttention("weather_alerts", "", srcA);
  assert.equal(isAttentionSeen("weather_alerts", dedupedFp), false);
});

test("ui_helpers: escapes HTML, resolves language/floor icons, formats media duration, and walks device hierarchy", () => {
  assert.equal(escapeHtml(`<script>"a" & 'b'</script>`), "&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;");
  assert.equal(escapeHtml(null), "");

  assert.equal(resolveCardLanguage({ language: "da-DK" }, { language: "en" }), "da");
  assert.equal(resolveCardLanguage({}, { locale: { language: "da" }, language: "en" }), "da");
  assert.equal(resolveCardLanguage({}, { language: "en-US" }), "en");
  assert.equal(resolveCardLanguage({}, {}), "en");

  assert.equal(formatMediaDuration(0), "0:00");
  assert.equal(formatMediaDuration(65), "1:05");
  assert.equal(formatMediaDuration(3661), "1:01:01");
  assert.equal(formatMediaDuration(-5), "0:00");
  assert.equal(formatMediaDuration(Number.NaN), "0:00");

  assert.equal(resolveFloorIcon({ icon: "mdi:stairs" }), "mdi:stairs");
  assert.equal(resolveFloorIcon({ level: -2 }), "mdi:home-floor-b");
  assert.equal(resolveFloorIcon({ level: -1 }), "mdi:home-floor-negative-1");
  assert.equal(resolveFloorIcon({ level: 0 }), "mdi:home-floor-0");
  assert.equal(resolveFloorIcon({ level: 2 }), "mdi:home-floor-2");
  assert.equal(resolveFloorIcon({ level: 5 }), "mdi:home-floor-a");
  assert.equal(resolveFloorIcon({}), "mdi:home-floor-a");

  const hierarchyHass = {
    devices: {
      root: { id: "root", area_id: "living_room" },
      child: { id: "child", parent_device_id: "root" },
      loop_a: { id: "loop_a", parent_device_id: "loop_b" },
      loop_b: { id: "loop_b", parent_device_id: "loop_a" },
    },
  };
  assert.deepEqual(
    getDeviceHierarchy(hierarchyHass, "child").map((dev) => dev.id),
    ["child", "root"]
  );
  assert.equal(getDeviceHierarchy(hierarchyHass, "loop_a").length, 2);
});

test("ui_helpers bottom-sheet gesture guards: isolate horizontal drags while preserving vertical swipe-to-dismiss", () => {
  const createEventTarget = () => {
    const listeners = new Map();
    return {
      addEventListener(type, fn) {
        if (!listeners.has(type)) {
          listeners.set(type, new Set());
        }
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      emit(type, payload = {}) {
        let stopped = false;
        const event = {
          ...payload,
          stopPropagation() {
            stopped = true;
          },
        };
        for (const fn of listeners.get(type) || []) {
          fn(event);
        }
        return stopped;
      },
    };
  };

  // 1. Direct horizontal control guard stops touch/pointer bubbling only when horizontally active.
  let canScrollHorizontally = true;
  const stripEl = createEventTarget();
  const cleanupStripGuard = guardHorizontalTouchGesture(stripEl, {
    isHorizontallyActive: () => canScrollHorizontally,
  });
  assert.equal(stripEl.emit("touchstart"), true);
  assert.equal(stripEl.emit("touchmove"), true);
  stripEl.emit("touchend");
  assert.equal(stripEl.emit("pointerdown", { pointerType: "touch" }), true);
  assert.equal(stripEl.emit("pointermove", { pointerType: "touch" }), true);
  stripEl.emit("pointerup");
  // Mouse clicks should not be intercepted.
  assert.equal(stripEl.emit("pointerdown", { pointerType: "mouse" }), false);

  canScrollHorizontally = false;
  assert.equal(stripEl.emit("touchstart"), false);
  assert.equal(stripEl.emit("touchmove"), false);
  cleanupStripGuard();

  // 2. Popup content-level guard blocks horizontal drags but allows vertical swipe-down-to-close.
  const popupBody = createEventTarget();
  const cleanupPopupGuard = installBottomSheetHorizontalGuard(popupBody);

  // Horizontal drag -> touchstart bubbles, touchmove stops propagation once horizontal.
  assert.equal(popupBody.emit("touchstart", { touches: [{ clientX: 100, clientY: 200 }] }), false);
  assert.equal(popupBody.emit("touchmove", { touches: [{ clientX: 120, clientY: 206 }] }), true);
  // Subsequent diagonal drift after horizontal lock still stops propagation.
  assert.equal(popupBody.emit("touchmove", { touches: [{ clientX: 128, clientY: 230 }] }), true);
  popupBody.emit("touchend");

  // Vertical swipe down -> bubbles cleanly to <ha-bottom-sheet>.
  assert.equal(popupBody.emit("touchstart", { touches: [{ clientX: 100, clientY: 200 }] }), false);
  assert.equal(popupBody.emit("touchmove", { touches: [{ clientX: 102, clientY: 225 }] }), false);
  popupBody.emit("touchend");

  cleanupPopupGuard();
});

test("ui_helpers openTopLayerDropdownMenu: dismisses on outside pointerdown and swallows trailing ghost click", () => {
  const prevDocument = globalThis.document;
  const prevWindowListeners = {
    add: globalThis.window.addEventListener,
    remove: globalThis.window.removeEventListener,
    setTimeout: globalThis.window.setTimeout,
    clearTimeout: globalThis.window.clearTimeout,
    innerWidth: globalThis.window.innerWidth,
    innerHeight: globalThis.window.innerHeight,
  };

  const winListeners = new Map();
  const addWin = (type, fn) => {
    if (!winListeners.has(type)) {
      winListeners.set(type, new Set());
    }
    winListeners.get(type).add(fn);
  };
  const removeWin = (type, fn) => {
    winListeners.get(type)?.delete(fn);
  };
  const emitWin = (type, payload = {}) => {
    const event = {
      defaultPrevented: false,
      propagationStopped: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        this.propagationStopped = true;
      },
      stopImmediatePropagation() {
        this.propagationStopped = true;
      },
      composedPath() {
        return payload.path || [];
      },
      ...payload,
    };
    for (const fn of [...(winListeners.get(type) || [])]) {
      fn(event);
    }
    return event;
  };

  const createMockEl = () => {
    const elListeners = new Map();
    const attrs = new Map();
    const classes = new Set();
    return {
      parentNode: null,
      style: { cssText: "", setProperty() {} },
      classList: {
        add(name) {
          classes.add(name);
        },
        remove(name) {
          classes.delete(name);
        },
        contains(name) {
          return classes.has(name);
        },
      },
      setAttribute(k, v) {
        attrs.set(k, v);
      },
      getAttribute(k) {
        return attrs.get(k);
      },
      removeAttribute(k) {
        attrs.delete(k);
      },
      getBoundingClientRect() {
        return { left: 20, right: 160, top: 80, bottom: 112, width: 140, height: 32 };
      },
      addEventListener(type, fn) {
        if (!elListeners.has(type)) {
          elListeners.set(type, new Set());
        }
        elListeners.get(type).add(fn);
      },
      appendChild(child) {
        child.parentNode = this;
      },
      removeChild(child) {
        if (child.parentNode === this) {
          child.parentNode = null;
        }
      },
      attachShadow() {
        const backdrop = createMockEl();
        const menu = createMockEl();
        return {
          innerHTML: "",
          getElementById(id) {
            if (id === "menu-backdrop") return backdrop;
            if (id === "dropdown-menu") return menu;
            return null;
          },
          querySelectorAll() {
            return [];
          },
        };
      },
    };
  };

  try {
    globalThis.window.addEventListener = addWin;
    globalThis.window.removeEventListener = removeWin;
    globalThis.window.setTimeout = setTimeout;
    globalThis.window.clearTimeout = clearTimeout;
    globalThis.window.innerWidth = 400;
    globalThis.window.innerHeight = 800;
    globalThis.document = {
      documentElement: null,
      body: createMockEl(),
      querySelector() {
        return null;
      },
      createElement() {
        return createMockEl();
      },
    };

    const triggerEl = createMockEl();
    const otherNavEl = createMockEl();
    let closeCount = 0;
    openTopLayerDropdownMenu({
      triggerElement: triggerEl,
      items: [
        { value: "ma", label: "Music Assistant", badge: "3" },
        { value: "tv", label: "TV", badge: "0" },
      ],
      selectedValue: "ma",
      onClose: () => {
        closeCount += 1;
      },
    });
    assert.equal(triggerEl.classList.contains("is-open"), true);

    // 1. Clicking an outside element (e.g. navbar link) closes the menu WITHOUT swallowing its click!
    emitWin("pointerdown", { path: [otherNavEl] });
    assert.equal(closeCount, 1);
    assert.equal(triggerEl.classList.contains("is-open"), false);
    const outsideClick = emitWin("click", { path: [otherNavEl] });
    assert.equal(outsideClick.propagationStopped, false);
    assert.equal(outsideClick.defaultPrevented, false);

    // 2. Clicking the trigger button itself while open closes it AND suppresses only the trigger's trailing click (never reopens).
    openTopLayerDropdownMenu({
      triggerElement: triggerEl,
      items: [
        { value: "ma", label: "Music Assistant" },
        { value: "tv", label: "TV" },
      ],
      selectedValue: "ma",
      onClose: () => {
        closeCount += 1;
      },
    });
    const dismissDown = emitWin("pointerdown", { path: [triggerEl] });
    assert.equal(closeCount, 2);
    assert.equal(triggerEl.classList.contains("is-open"), false);

    const trailingTriggerClick = emitWin("click", { path: [triggerEl] });
    assert.equal(trailingTriggerClick.propagationStopped, true);
    assert.equal(trailingTriggerClick.defaultPrevented, true);

    // 3. A subsequent tap's click on the trigger is NOT swallowed.
    const nextClick = emitWin("click", { path: [triggerEl] });
    assert.equal(nextClick.propagationStopped, false);

    // 4. If a trigger pointerdown is followed by another pointerdown (no click), suppressor disarms cleanly.
    openTopLayerDropdownMenu({
      triggerElement: triggerEl,
      items: [{ value: "ma", label: "Music Assistant" }],
      selectedValue: "ma",
    });
    emitWin("pointerdown", { path: [triggerEl] });
    emitWin("pointerdown", { path: [otherNavEl] });
    const clickAfterNewTap = emitWin("click", { path: [triggerEl] });
    assert.equal(clickAfterNewTap.propagationStopped, false);
    assert.ok(dismissDown);
  } finally {
    globalThis.document = prevDocument;
    globalThis.window.addEventListener = prevWindowListeners.add;
    globalThis.window.removeEventListener = prevWindowListeners.remove;
    globalThis.window.setTimeout = prevWindowListeners.setTimeout;
    globalThis.window.clearTimeout = prevWindowListeners.clearTimeout;
    globalThis.window.innerWidth = prevWindowListeners.innerWidth;
    globalThis.window.innerHeight = prevWindowListeners.innerHeight;
  }
});

test("ui_helpers navigateToDashboardPath: resolves routes, tags popup hashes, and replaces hash entries when navigating away", () => {
  const prevHistory = globalThis.window.history;
  const prevLocation = globalThis.window.location;
  const prevDispatch = globalThis.window.dispatchEvent;
  const prevCustomEvent = globalThis.CustomEvent;

  const historyCalls = [];
  const dispatched = [];
  const mockLocation = { pathname: "/mj-home/home", search: "", hash: "" };
  const mockHistory = {
    state: null,
    pushState(state, _title, url) {
      historyCalls.push({ op: "push", state, url });
      mockHistory.state = state;
      const hashIdx = String(url).indexOf("#");
      if (hashIdx >= 0) {
        mockLocation.pathname = String(url).slice(0, hashIdx);
        mockLocation.hash = String(url).slice(hashIdx);
      } else {
        mockLocation.pathname = String(url);
        mockLocation.hash = "";
      }
    },
    replaceState(state, _title, url) {
      historyCalls.push({ op: "replace", state, url });
      mockHistory.state = state;
      const hashIdx = String(url).indexOf("#");
      if (hashIdx >= 0) {
        mockLocation.pathname = String(url).slice(0, hashIdx);
        mockLocation.hash = String(url).slice(hashIdx);
      } else {
        mockLocation.pathname = String(url);
        mockLocation.hash = "";
      }
    },
  };

  try {
    globalThis.CustomEvent = class TestCustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    };
    globalThis.window.location = mockLocation;
    globalThis.window.history = mockHistory;
    globalThis.window.dispatchEvent = (event) => {
      dispatched.push(event);
      return true;
    };

    assert.equal(resolveDashboardRouteUrl("system_batteries"), "/mj-home/system_batteries");
    assert.equal(resolveDashboardRouteUrl("/config/devices/device/123"), "/config/devices/device/123");
    assert.equal(resolveDashboardRouteUrl("#weather"), "#weather");

    // 1. Opening a hash popup pushes a tagged state and emits mj-open-popup + location-changed.
    navigateToDashboardPath("#weather");
    assert.equal(historyCalls[0].op, "push");
    assert.equal(historyCalls[0].url, "/mj-home/home#weather");
    assert.deepEqual(historyCalls[0].state, { __mjPopupHash: "#weather" });
    assert.equal(dispatched.some((ev) => ev.type === "mj-open-popup" && ev.detail?.hash === "#weather"), true);
    assert.equal(dispatched.some((ev) => ev.type === "location-changed" && ev.detail?.replace === false), true);

    // 2. Navigating to a real route while a tagged hash popup is active replaces the hash entry cleanly.
    dispatched.length = 0;
    navigateToDashboardPath("weather");
    assert.equal(historyCalls[1].op, "replace");
    assert.equal(historyCalls[1].url, "/mj-home/weather");
    assert.equal(dispatched[0].type, "location-changed");
    assert.equal(dispatched[0].detail.replace, true);

    // 3. Normal route-to-route navigation pushes cleanly.
    dispatched.length = 0;
    navigateToDashboardPath("system_batteries");
    assert.equal(historyCalls[2].op, "push");
    assert.equal(historyCalls[2].url, "/mj-home/system_batteries");
    assert.equal(dispatched[0].detail.replace, false);
  } finally {
    globalThis.window.history = prevHistory;
    globalThis.window.location = prevLocation;
    globalThis.window.dispatchEvent = prevDispatch;
    globalThis.CustomEvent = prevCustomEvent;
  }
});

test("music_playback shared media helpers: cleans names, resolves icons/areas, finds TV passthrough target, and discovers groupable peers", () => {
  assert.equal(cleanSpeakerName("Kitchen (Music Assistant)"), "Kitchen");
  assert.equal(cleanSpeakerName("Living Room Music Assistant"), "Living Room");
  assert.equal(cleanSpeakerName("Office Speaker"), "Office Speaker");

  assert.equal(resolveMediaPlayerIcon({ attributes: { device_class: "tv" } }, null, true), "mdi:television");
  assert.equal(resolveMediaPlayerIcon({ attributes: { device_class: "tv" } }, null, false), "mdi:television-off");
  assert.equal(resolveMediaPlayerIcon({ attributes: { device_class: "receiver" } }, null, false), "mdi:audio-video");
  assert.equal(resolveMediaPlayerIcon({ attributes: {} }, { platform: "cast" }, true), "mdi:cast-connected");
  assert.equal(resolveMediaPlayerIcon({ attributes: { icon: "mdi:boombox" } }, null, false), "mdi:boombox");

  const hass = {
    devices: {
      tv_dev: { id: "tv_dev", area_id: "living_room" },
      bar_dev: { id: "bar_dev", area_id: "living_room" },
      kitchen_dev: { id: "kitchen_dev", area_id: "kitchen" },
      disabled_dev: { id: "disabled_dev", area_id: "bedroom", disabled_by: "user" },
    },
    entities: {
      "media_player.living_tv": { device_id: "tv_dev", platform: "androidtv" },
      "media_player.soundbar": { device_id: "bar_dev", platform: "music_assistant" },
      "media_player.kitchen": { device_id: "kitchen_dev", platform: "music_assistant" },
      "media_player.disabled_speaker": { device_id: "disabled_dev", platform: "music_assistant" },
    },
    states: {
      "media_player.living_tv": {
        state: "on",
        attributes: { device_class: "tv", friendly_name: "Living TV", supported_features: 4 },
      },
      "media_player.soundbar": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar (Music Assistant)",
          source: "HDMI 1",
          volume_level: 0.35,
          supported_features: 524288 | 4 | 8,
        },
      },
      "media_player.kitchen": {
        state: "idle",
        attributes: {
          friendly_name: "Kitchen (Music Assistant)",
          volume_level: 0.2,
          supported_features: 524288 | 4,
        },
      },
      "media_player.disabled_speaker": {
        state: "idle",
        attributes: {
          friendly_name: "Disabled Speaker",
          supported_features: 524288 | 4,
        },
      },
    },
  };

  assert.equal(resolveMediaEntityAreaId(hass, "media_player.living_tv"), "living_room");
  assert.equal(findSameAreaPassthroughVolumeTarget(hass, "media_player.living_tv"), "media_player.soundbar");

  const maPeers = discoverGroupablePeers(hass, "music_assistant");
  assert.deepEqual(
    maPeers.map((peer) => [peer.entityId, peer.friendlyName, peer.volumePercent]),
    [
      ["media_player.kitchen", "Kitchen", 20],
      ["media_player.soundbar", "Soundbar", 35],
    ]
  );

  const filteredPeers = discoverGroupablePeers(hass, "music_assistant", {
    isExcluded: (entityId) => entityId === "media_player.kitchen",
    stripMaSuffix: false,
  });
  assert.deepEqual(
    filteredPeers.map((peer) => [peer.entityId, peer.friendlyName]),
    [["media_player.soundbar", "Soundbar (Music Assistant)"]]
  );
});

test("vehicles: enforces 10-minute zone dwell filter, tri-state plug/charging detection, and charge limit discovery", async () => {
  const {
    discoverVehicles,
    evaluateVehicleClimateZoneEligibility,
    resolveVehiclePlugAndChargeState,
  } = await import("../src/strategy/helpers/vehicles.js");

  const nowMs = Date.parse("2026-12-20T10:00:00Z");
  const twelveMinAgo = new Date(nowMs - 12 * 60 * 1000).toISOString();
  const fourMinAgo = new Date(nowMs - 4 * 60 * 1000).toISOString();
  const thirtyMinAgo = new Date(nowMs - 30 * 60 * 1000).toISOString();

  const hass = {
    devices: {
      dev_renault: { id: "dev_renault", name: "Renault Megane", labels: ["vehicle"], disabled_by: null },
      dev_tesla: { id: "dev_tesla", name: "Tesla Model Y", labels: ["vehicle"], disabled_by: null },
    },
    entities: {
      "device_tracker.renault_location": { entity_id: "device_tracker.renault_location", device_id: "dev_renault" },
      "climate.renault_hvac": { entity_id: "climate.renault_hvac", device_id: "dev_renault" },
      "sensor.renault_plug_state": { entity_id: "sensor.renault_plug_state", device_id: "dev_renault" },
      "sensor.renault_charging_state": { entity_id: "sensor.renault_charging_state", device_id: "dev_renault" },
      "number.renault_charge_current_limit": { entity_id: "number.renault_charge_current_limit", device_id: "dev_renault" },
      "select.renault_charge_limit": {
        entity_id: "select.renault_charge_limit",
        device_id: "dev_renault",
        entity_category: "config",
      },
      "button.renault_start_charge": { entity_id: "button.renault_start_charge", device_id: "dev_renault" },
      "button.renault_stop_charge": { entity_id: "button.renault_stop_charge", device_id: "dev_renault" },
      "device_tracker.tesla_location": { entity_id: "device_tracker.tesla_location", device_id: "dev_tesla" },
      "binary_sensor.tesla_charge_cable": { entity_id: "binary_sensor.tesla_charge_cable", device_id: "dev_tesla" },
      "sensor.tesla_charging": { entity_id: "sensor.tesla_charging", device_id: "dev_tesla" },
      "cover.tesla_front_trunk": { entity_id: "cover.tesla_front_trunk", device_id: "dev_tesla" },
      "cover.tesla_rear_trunk": { entity_id: "cover.tesla_rear_trunk", device_id: "dev_tesla" },
    },
    states: {
      "device_tracker.renault_location": { state: "home", last_changed: twelveMinAgo, attributes: {} },
      "climate.renault_hvac": { state: "heat", attributes: {} },
      "sensor.renault_plug_state": { state: "unplugged", attributes: {} },
      "sensor.renault_charging_state": { state: "not_in_charge", attributes: {} },
      "number.renault_charge_current_limit": { state: "16", attributes: { unit_of_measurement: "A" } },
      "select.renault_charge_limit": { state: "80%", attributes: { options: ["60%", "80%", "100%"] } },
      "button.renault_start_charge": { state: "unknown", attributes: {} },
      "button.renault_stop_charge": { state: "unknown", attributes: {} },
      "device_tracker.tesla_location": { state: "not_home", last_changed: thirtyMinAgo, attributes: {} },
      "binary_sensor.tesla_charge_cable": { state: "on", attributes: { device_class: "plug" } },
      "sensor.tesla_charging": { state: "Charging", attributes: {} },
      "cover.tesla_front_trunk": { state: "closed", attributes: {} },
      "cover.tesla_rear_trunk": { state: "closed", attributes: {} },
    },
  };

  // Vehicle climate zone dwell filter:
  assert.deepEqual(
    evaluateVehicleClimateZoneEligibility(hass, "device_tracker.renault_location", 10 * 60 * 1000, nowMs),
    { isEligible: true, expiresAtMs: 0 }
  );
  // Driving ("not_home") for 30 min must NEVER show climate on Home overview!
  assert.deepEqual(
    evaluateVehicleClimateZoneEligibility(hass, "device_tracker.tesla_location", 10 * 60 * 1000, nowMs),
    { isEligible: false, expiresAtMs: 0 }
  );
  // Recently arrived in a zone (4 min ago) must wait and return exact wake-up timestamp:
  hass.states["device_tracker.renault_location"].last_changed = fourMinAgo;
  const pendingResult = evaluateVehicleClimateZoneEligibility(
    hass,
    "device_tracker.renault_location",
    10 * 60 * 1000,
    nowMs
  );
  assert.equal(pendingResult.isEligible, false);
  assert.equal(pendingResult.expiresAtMs, Date.parse(fourMinAgo) + 10 * 60 * 1000);

  // Tri-state plug & charging detection across Renault sensor and Tesla binary_sensor:
  assert.deepEqual(
    resolveVehiclePlugAndChargeState(hass, {
      plugEntityId: "sensor.renault_plug_state",
      chargingEntityId: "sensor.renault_charging_state",
    }),
    { isCharging: false, isPluggedIn: false, plugStatus: "unplugged" }
  );
  assert.deepEqual(
    resolveVehiclePlugAndChargeState(hass, {
      plugEntityId: "binary_sensor.tesla_charge_cable",
      chargingEntityId: "sensor.tesla_charging",
    }),
    { isCharging: true, isPluggedIn: true, plugStatus: "plugged" }
  );
  hass.states["sensor.renault_plug_state"].state = "unknown";
  assert.deepEqual(
    resolveVehiclePlugAndChargeState(hass, {
      plugEntityId: "sensor.renault_plug_state",
      chargingEntityId: "sensor.renault_charging_state",
    }),
    { isCharging: false, isPluggedIn: false, plugStatus: "unknown" }
  );

  // Discovery: select charge limit, exclude Ampere limit, separate start/stop buttons, rear trunk vs frunk:
  const { vehicles } = discoverVehicles(hass, { vehicles: { label: "vehicle", items: [] } });
  const renault = vehicles.find((v) => v.deviceId === "dev_renault");
  const tesla = vehicles.find((v) => v.deviceId === "dev_tesla");
  assert.equal(renault.slots.plug, "sensor.renault_plug_state");
  assert.equal(renault.slots.charging, "sensor.renault_charging_state");
  assert.equal(renault.slots.chargeLimitMax, "select.renault_charge_limit");
  assert.equal(renault.slots.chargeStartButton, "button.renault_start_charge");
  assert.equal(renault.slots.chargeStopButton, "button.renault_stop_charge");
  assert.equal(tesla.slots.trunkCover, "cover.tesla_rear_trunk");
  assert.equal(tesla.slots.frunkCover, "cover.tesla_front_trunk");
});

test("storage & weather helpers: batteries filter handoff, Dynamic Weather refresh button, and radar camera detection", async () => {
  const { setBatteriesFilterHandoff, consumeBatteriesFilterHandoff } = await import(
    "../src/strategy/helpers/storage.js"
  );
  const {
    buildWindyRadarEmbedUrl,
    discoverWeatherLocations,
    isWeatherRadarCameraEntity,
    isWeatherRefreshButtonCandidate,
  } = await import("../src/strategy/helpers/weather.js");
  const { formatDurationMinutes, resolveEntityDisplayName } = await import(
    "../src/cards/shared/ui_helpers.js"
  );

  setBatteriesFilterHandoff("low", { ttlMs: 5000 });
  assert.equal(consumeBatteriesFilterHandoff(), "low");
  assert.equal(consumeBatteriesFilterHandoff(), null);

  setBatteriesFilterHandoff("low", { ttlMs: 1000 });
  assert.equal(consumeBatteriesFilterHandoff(Date.now() + 10000), null);

  const weatherHass = {
    config: { latitude: 55.676, longitude: 12.568, time_zone: "Europe/Copenhagen" },
    user: { name: "Test" },
    devices: {
      dev_dw: { id: "dev_dw", name: "Dynamic Weather Home", disabled_by: null },
      dev_cam: { id: "dev_cam", name: "Front Door", disabled_by: null },
      dev_sensor: { id: "dev_sensor", name: "Motion Sensor", area_id: "hallway", disabled_by: null },
    },
    entities: {
      "weather.home": { entity_id: "weather.home", device_id: "dev_dw", platform: "dynamic_weather" },
      "button.home_refresh_weather": {
        entity_id: "button.home_refresh_weather",
        device_id: "dev_dw",
        platform: "dynamic_weather",
        translation_key: "refresh",
      },
      "button.home_restart": {
        entity_id: "button.home_restart",
        device_id: "dev_dw",
        platform: "dynamic_weather",
      },
      "camera.dmi_rain_radar": {
        entity_id: "camera.dmi_rain_radar",
        platform: "generic",
      },
      "camera.front_door": {
        entity_id: "camera.front_door",
        device_id: "dev_cam",
        platform: "reolink",
      },
      "sensor.hallway_battery": {
        entity_id: "sensor.hallway_battery",
        device_id: "dev_sensor",
        area_id: "hallway",
      },
    },
    states: {
      "weather.home": {
        state: "cloudy",
        attributes: { friendly_name: "Home", latitude: 55.676, longitude: 12.568 },
      },
      "button.home_refresh_weather": { state: "unknown", attributes: { friendly_name: "Refresh weather" } },
      "button.home_restart": { state: "unknown", attributes: { friendly_name: "Restart" } },
      "camera.dmi_rain_radar": { state: "idle", attributes: { friendly_name: "Rain radar" } },
      "camera.front_door": { state: "idle", attributes: { friendly_name: "Front door camera" } },
      "sensor.hallway_battery": { state: "12", attributes: { friendly_name: "Hallway Motion Sensor Battery" } },
    },
  };

  assert.equal(isWeatherRefreshButtonCandidate(weatherHass, "button.home_refresh_weather"), true);
  assert.equal(isWeatherRefreshButtonCandidate(weatherHass, "button.home_restart"), false);
  assert.equal(isWeatherRadarCameraEntity(weatherHass, "camera.dmi_rain_radar"), true);
  assert.equal(isWeatherRadarCameraEntity(weatherHass, "camera.front_door"), false);

  const discovered = discoverWeatherLocations(weatherHass, {});
  assert.equal(discovered.locations.length, 1);
  assert.equal(discovered.locations[0].refreshButtonEntityId, "button.home_refresh_weather");
  assert.equal(discovered.locations[0].radarEntityId, "camera.dmi_rain_radar");

  const windyForecastUrl = buildWindyRadarEmbedUrl(55.676, 12.568);
  assert.ok(windyForecastUrl.includes("embed.windy.com/embed2.html"));
  assert.ok(windyForecastUrl.includes("lat=55.676"));
  assert.ok(windyForecastUrl.includes("overlay=rain"));
  assert.ok(windyForecastUrl.includes("product=ecmwf"));

  const windyLiveRadarUrl = buildWindyRadarEmbedUrl(55.676, 12.568, "radar");
  assert.ok(windyLiveRadarUrl.includes("overlay=radar"));
  assert.ok(windyLiveRadarUrl.includes("product=radar"));

  assert.equal(
    resolveEntityDisplayName(weatherHass, "sensor.hallway_battery", "Hallway", {
      stripBatterySuffix: true,
      preferDeviceName: true,
    }),
    "Motion Sensor"
  );
  assert.equal(formatDurationMinutes(85, "da"), "1t 25m");
  assert.equal(formatDurationMinutes(85, "en"), "1h 25m");

  // Multilingual warning resolution: uses per-user language from translations when present, falls back cleanly.
  const multilingualHass = {
    locale: { language: "da" },
    devices: { dev_dw: { id: "dev_dw", name: "Dynamic Weather Home", disabled_by: null } },
    entities: {
      "weather.home": { entity_id: "weather.home", device_id: "dev_dw", platform: "dynamic_weather" },
      "binary_sensor.home_weather_warning": {
        entity_id: "binary_sensor.home_weather_warning",
        device_id: "dev_dw",
        platform: "dynamic_weather",
      },
    },
    states: {
      "weather.home": {
        state: "windy",
        attributes: { friendly_name: "Home", latitude: 55.676, longitude: 12.568 },
      },
      "binary_sensor.home_weather_warning": {
        state: "on",
        attributes: {
          device_class: "safety",
          highest_level: "yellow",
          region_code: "DK008",
          region_name: "København og Nordsjælland",
          warnings: [
            {
              id: "2.49.0.1.208.0.20261221",
              headline: "Yellow Wind Warning",
              event: "Wind",
              level: "yellow",
              level_rank: 2,
              type: "wind",
              description: "Strong wind gusts expected.",
              impacts: "Loose objects may blow away.",
              instruction: "Secure outdoor furniture.",
              translations: {
                en: {
                  headline: "Yellow Wind Warning",
                  event: "Wind",
                  description: "Strong wind gusts expected.",
                  impacts: "Loose objects may blow away.",
                  instruction: "Secure outdoor furniture.",
                },
                da: {
                  headline: "Gult varsel om blæst",
                  event: "Blæst",
                  description: "Kraftige vindstød forventes.",
                  impacts: "Løse genstande kan blæse væk.",
                  instruction: "Fastgør havemøbler.",
                },
              },
            },
          ],
        },
      },
    },
  };

  const danishDiscovery = discoverWeatherLocations(multilingualHass, {});
  assert.equal(danishDiscovery.locations[0].activeAlerts[0].headline, "Gult varsel om blæst");
  assert.equal(danishDiscovery.locations[0].activeAlerts[0].description, "Kraftige vindstød forventes.");
  assert.equal(danishDiscovery.locations[0].activeAlerts[0].impacts, "Løse genstande kan blæse væk.");
  assert.equal(danishDiscovery.locations[0].activeAlerts[0].instruction, "Fastgør havemøbler.");

  const englishDiscovery = discoverWeatherLocations(
    { ...multilingualHass, locale: { language: "en" } },
    {}
  );
  assert.equal(englishDiscovery.locations[0].activeAlerts[0].headline, "Yellow Wind Warning");
  assert.equal(englishDiscovery.locations[0].activeAlerts[0].description, "Strong wind gusts expected.");
});

test("localization helper: resolves per-language overrides, language maps, global strings, and fallback", async () => {
  const {
    localizeAreaName,
    localizeEntityName,
    localizeFloorName,
    localizeTerm,
    pickCardLocalizationConfig,
  } = await import("../src/strategy/helpers/localization.js");

  // 1. Language-grouped blocks apply strictly to the matching language and fall back cleanly for others.
  const perLanguageOptions = {
    localization: {
      translate_common_terms: true,
      da: {
        floors: { ground_floor: "Stueplan" },
        areas: { victuals_room: "Viktualierum" },
        entities: { "light.special": "Hygge-lampe" },
        terms: { "PIR detection": "PIR-sensor" },
      },
      en: {
        areas: { victuals_room: "Pantry" },
      },
    },
  };

  assert.equal(localizeFloorName({ floor_id: "ground_floor", name: "Ground floor" }, perLanguageOptions, "da"), "Stueplan");
  assert.equal(localizeFloorName({ floor_id: "ground_floor", name: "Ground floor" }, perLanguageOptions, "en"), "Ground floor");
  assert.equal(localizeFloorName({ floor_id: "first_floor", name: "First floor" }, perLanguageOptions, "da"), "1. sal");
  assert.equal(localizeFloorName({ floor_id: "first_floor", name: "First floor" }, perLanguageOptions, "en"), "First floor");
  assert.equal(localizeAreaName({ area_id: "victuals_room", name: "Victuals room" }, perLanguageOptions, "da"), "Viktualierum");
  assert.equal(localizeAreaName({ area_id: "victuals_room", name: "Victuals room" }, perLanguageOptions, "en"), "Pantry");
  assert.equal(localizeAreaName({ area_id: "victuals_room", name: "Victuals room" }, perLanguageOptions, "de"), "Victuals room");
  assert.equal(localizeAreaName({ area_id: "living_room", name: "Living room" }, perLanguageOptions, "da"), "Stue");
  assert.equal(localizeAreaName({ area_id: "living_room", name: "Living room" }, perLanguageOptions, "en"), "Living room");
  assert.equal(localizeEntityName("light.special", "Special", perLanguageOptions, "da"), "Hygge-lampe");
  assert.equal(localizeEntityName("light.special", "Special", perLanguageOptions, "en"), "Special");
  assert.equal(localizeEntityName("binary_sensor.pir", "PIR detection", perLanguageOptions, "da"), "PIR-sensor");
  assert.equal(localizeEntityName("binary_sensor.pir", "PIR detection", perLanguageOptions, "en"), "PIR detection");
  assert.equal(localizeEntityName("sensor.temp", "Temperature", perLanguageOptions, "da"), "Temperatur");
  assert.equal(localizeTerm("Living room · Vibration", perLanguageOptions, "da"), "Stue · Vibration");
  assert.equal(localizeTerm("Living room · Vibration", perLanguageOptions, "en"), "Living room · Vibration");

  // 2. Per-entry language maps & backwards-compatible global plain strings.
  const mixedOptions = {
    localization: {
      areas: {
        victuals_room: { da: "Viktualierum", en: "Pantry" },
        kitchen: { da: "Køkken" },
        global_room: "Always Renamed",
      },
      terms: {
        "Camera Pre-siren": { da: "For-sirene" },
      },
    },
  };

  assert.equal(localizeAreaName({ area_id: "victuals_room", name: "Victuals room" }, mixedOptions, "da"), "Viktualierum");
  assert.equal(localizeAreaName({ area_id: "victuals_room", name: "Victuals room" }, mixedOptions, "en"), "Pantry");
  assert.equal(localizeAreaName({ area_id: "kitchen", name: "Kitchen" }, mixedOptions, "da"), "Køkken");
  assert.equal(localizeAreaName({ area_id: "kitchen", name: "Kitchen" }, mixedOptions, "en"), "Kitchen");
  assert.equal(localizeAreaName({ area_id: "global_room", name: "Original" }, mixedOptions, "en"), "Always Renamed");
  assert.equal(localizeTerm("Camera Pre-siren", mixedOptions, "da"), "For-sirene");
  assert.equal(localizeTerm("Camera Pre-siren", mixedOptions, "en"), "Camera Pre-siren");
  assert.equal(localizeAreaName({ area_id: "living_room", name: "Living room" }, {}, "da"), "Living room");

  // 3. pickCardLocalizationConfig detects language-grouped blocks as well as top-level buckets.
  assert.ok(pickCardLocalizationConfig({ localization: { da: { areas: { kitchen: "Køkken" } } } }));
  assert.ok(pickCardLocalizationConfig(perLanguageOptions));
  assert.equal(pickCardLocalizationConfig({}), undefined);
});

test("tv_remote helper: discovers explicit, device, Universal Media Player active_child, and same-area remotes plus sources/apps", async () => {
  const {
    collectTvSourcesAndApps,
    discoverTvRemoteEntity,
    isTvMediaPlayer,
    resolveRemotePlatformCommands,
  } = await import("../src/strategy/helpers/tv_remote.js");

  const hass = {
    devices: {
      dev_atv: { id: "dev_atv", name: "Android TV", area_id: "living_room" },
      dev_bedroom: { id: "dev_bedroom", name: "Bedroom TV", area_id: "bedroom" },
    },
    entities: {
      "media_player.living_room_tv": {
        entity_id: "media_player.living_room_tv",
        area_id: "living_room",
        platform: "universal",
      },
      "media_player.living_room_android_tv": {
        entity_id: "media_player.living_room_android_tv",
        device_id: "dev_atv",
        area_id: "living_room",
        platform: "androidtv_remote",
      },
      "remote.living_room_android_tv": {
        entity_id: "remote.living_room_android_tv",
        device_id: "dev_atv",
        area_id: "living_room",
        platform: "androidtv_remote",
      },
      "remote.custom_override": {
        entity_id: "remote.custom_override",
        platform: "apple_tv",
      },
      "media_player.bedroom_tv": {
        entity_id: "media_player.bedroom_tv",
        device_id: "dev_bedroom",
        area_id: "bedroom",
        platform: "braviatv",
      },
      "remote.bedroom_bravia": {
        entity_id: "remote.bedroom_bravia",
        device_id: "dev_bedroom",
        area_id: "bedroom",
        platform: "braviatv",
      },
      "media_player.kitchen_speaker": {
        entity_id: "media_player.kitchen_speaker",
        platform: "sonos",
      },
    },
    states: {
      "media_player.living_room_tv": {
        state: "on",
        attributes: {
          device_class: "tv",
          friendly_name: "Living room TV",
          active_child: "media_player.living_room_android_tv",
          source: "HDMI 1",
          source_list: ["HDMI 1", "Netflix", "dk.dr.drtv"],
        },
      },
      "remote.living_room_android_tv": {
        state: "on",
        attributes: {
          current_activity: "dk.dr.drtv",
          activity_list: ["com.netflix.ninja", "com.google.android.youtube.tv"],
        },
      },
      "remote.custom_override": {
        state: "on",
        attributes: {},
      },
      "media_player.bedroom_tv": {
        state: "off",
        attributes: { device_class: "tv" },
      },
      "remote.bedroom_bravia": {
        state: "on",
        attributes: {},
      },
      "media_player.kitchen_speaker": {
        state: "idle",
        attributes: { device_class: "speaker" },
      },
    },
  };

  assert.equal(isTvMediaPlayer(hass, "media_player.living_room_tv"), true);
  assert.equal(isTvMediaPlayer(hass, "media_player.kitchen_speaker"), false);

  // 1. Explicit override wins unconditionally.
  const explicit = discoverTvRemoteEntity(hass, "media_player.living_room_tv", {
    "media_player.living_room_tv": "remote.custom_override",
  });
  assert.equal(explicit.entityId, "remote.custom_override");
  assert.equal(explicit.platform, "apple_tv");
  assert.equal(explicit.source, "configured");

  // 2. Universal Media Player discovers via active_child device hierarchy.
  const viaChild = discoverTvRemoteEntity(hass, "media_player.living_room_tv");
  assert.equal(viaChild.entityId, "remote.living_room_android_tv");
  assert.equal(viaChild.source, "active_child");

  // 3. Same-area fallback when active_child is absent (e.g. TV off).
  delete hass.states["media_player.living_room_tv"].attributes.active_child;
  const viaArea = discoverTvRemoteEntity(hass, "media_player.living_room_tv");
  assert.equal(viaArea.entityId, "remote.living_room_android_tv");
  assert.equal(viaArea.source, "area");

  // 4. Same-device discovery.
  const viaDevice = discoverTvRemoteEntity(hass, "media_player.bedroom_tv");
  assert.equal(viaDevice.entityId, "remote.bedroom_bravia");
  assert.equal(viaDevice.source, "device");

  // 5. Platform command mappings.
  assert.equal(resolveRemotePlatformCommands("androidtv_remote").select, "DPAD_CENTER");
  assert.equal(resolveRemotePlatformCommands("apple_tv").back, "menu");
  assert.equal(resolveRemotePlatformCommands("braviatv").select, "Confirm");

  // 6. Sources + activities deduplication, humanization, and categorization.
  const catalog = collectTvSourcesAndApps(
    hass,
    "media_player.living_room_tv",
    "remote.living_room_android_tv"
  );
  // "Netflix" (source) and "com.netflix.ninja" (activity) deduplicate into one item.
  assert.equal(catalog.filter((item) => item.label === "Netflix").length, 1);
  const hdmi = catalog.find((item) => item.value === "HDMI 1");
  assert.equal(hdmi?.category, "input");
  assert.equal(hdmi?.isActive, true);
  const drtv = catalog.find((item) => item.label === "DRTV");
  assert.equal(drtv?.category, "app");
  assert.equal(drtv?.isActive, true);
  const youtube = catalog.find((item) => item.label === "YouTube");
  assert.equal(youtube?.launchKind, "activity");
  assert.equal(youtube?.icon, "mdi:youtube");

  // 7. Brand icons/SVGs & Danish input labels (Disney+, Netflix, Lydsystem, Spil, AV) must resolve cleanly
  //    without leaking the active app's icon to unrelated sources.
  hass.states["media_player.living_room_tv"].attributes.source_list = [
    "HDMI 1",
    "Lydsystem",
    "Spil",
    "AV",
    "Disney+",
    "Netflix",
  ];
  const enrichedCatalog = collectTvSourcesAndApps(
    hass,
    "media_player.living_room_tv",
    "remote.living_room_android_tv"
  );
  assert.equal(enrichedCatalog.find((i) => i.value === "HDMI 1")?.icon, "mdi:hdmi-port");
  assert.equal(enrichedCatalog.find((i) => i.value === "Lydsystem")?.icon, "mdi:soundbar");
  assert.equal(enrichedCatalog.find((i) => i.value === "Lydsystem")?.category, "input");
  assert.equal(enrichedCatalog.find((i) => i.value === "Spil")?.icon, "mdi:controller-classic-outline");
  assert.equal(enrichedCatalog.find((i) => i.value === "Spil")?.category, "input");
  assert.equal(enrichedCatalog.find((i) => i.value === "AV")?.icon, "mdi:video-input-component");
  assert.equal(enrichedCatalog.find((i) => i.value === "Netflix")?.icon, "mdi:netflix");
  assert.ok(enrichedCatalog.find((i) => i.value === "Disney+")?.customSvg.includes("D+"));

  // Cached TV sources remain available when the TV turns off and clears live source_list.
  const tvOffHass = {
    ...hass,
    states: {
      "media_player.living_room_tv": {
        state: "off",
        attributes: { device_class: "tv" },
      },
      "remote.living_room_android_tv": {
        state: "unavailable",
        attributes: {},
      },
    },
  };
  const cachedOffCatalog = collectTvSourcesAndApps(
    tvOffHass,
    "media_player.living_room_tv",
    "remote.living_room_android_tv"
  );
  assert.equal(cachedOffCatalog.length, enrichedCatalog.length);
  assert.ok(cachedOffCatalog.some((i) => i.value === "Netflix"));
  assert.ok(cachedOffCatalog.some((i) => i.value === "HDMI 1"));
});

test("card_styles shared primitives: normalizes raw CSS var names in slider CSS, nests thumb inside fill, and exports full design system", async () => {
  const {
    getNativeSliderCss,
    renderNativeSliderHtml,
    getNativeRippleSurfaceCss,
    getInteractiveTileCss,
    getIconButtonCss,
    getDialogHeaderActionCss,
    getSegmentedTabsCss,
    getMotionTokensCss,
    getSharedKeyframesCss,
    getDropdownTriggerCss,
    renderFilterChipHtml,
  } = await import("../src/cards/shared/card_styles.js");

  const css = getNativeSliderCss({ accentVar: "--tv-accent", accentRgbVar: "--tv-accent-rgb" });
  assert.ok(css.includes("--mj-slider-accent: var(--tv-accent);"));
  assert.ok(css.includes("--mj-slider-rail-bg: rgba(var(--tv-accent-rgb), 0.2);"));

  const sliderHtml = renderNativeSliderHtml({ id: "vol", value: 40, ariaLabel: "Volume" });
  assert.ok(sliderHtml.includes(`<div class="mj-slider-fill">\n          <div class="mj-slider-thumb"></div>\n        </div>`));
  assert.ok(getNativeRippleSurfaceCss("ha-card").includes("--ha-ripple-hover-opacity"));
  assert.ok(getInteractiveTileCss(".row").includes("scale(0.985)"));
  assert.ok(getIconButtonCss(".btn").includes("border-radius: 50%"));
  assert.ok(getDialogHeaderActionCss().includes(".header-icon-btn"));
  const segmentedCss = getSegmentedTabsCss(".tabs", ".tab");
  assert.ok(segmentedCss.includes(".tab.active"));
  assert.ok(segmentedCss.includes(".tab.active > ha-ripple"));
  assert.ok(segmentedCss.includes("transition: none;"));
  assert.ok(getMotionTokensCss().includes("--mj-ease-standard"));
  assert.ok(getSharedKeyframesCss().includes("@keyframes mjSpin"));
  assert.ok(getDropdownTriggerCss(".picker").includes(".mj-dropdown-chevron"));
  assert.ok(
    getNativeSliderCss().includes("var(--feature-border-radius, var(--ha-border-radius-lg, 12px))"),
    "Native slider border-radius must default to Home Assistant's 12px feature token"
  );

  const chipHtml = renderFilterChipHtml({ label: "All", count: 7, isActive: true, attrs: 'data-filter="all"' });
  assert.ok(chipHtml.includes("<ha-ripple></ha-ripple>"));
  assert.ok(chipHtml.includes("filter-chip-label"));
  assert.ok(chipHtml.includes(`<span class="chip-count ">7</span>`));

  const {
    getCardEnterCss,
    getChevronHoverCss,
    getImageFadeCss,
    getSearchToggleCss,
    getSkeletonCss,
    getSoundIndicatorCss,
    renderSoundIndicatorHtml,
  } = await import("../src/cards/shared/card_styles.js");

  assert.ok(getSharedKeyframesCss().includes("@keyframes mjFadeIn"));
  assert.ok(getSharedKeyframesCss().includes("@keyframes mjChargingShimmer"));
  assert.ok(getSharedKeyframesCss().includes("@keyframes mjSoundBar"));
  assert.ok(getCardEnterCss().includes("mjFadeIn"));
  assert.ok(getImageFadeCss().includes(".is-loaded"));
  assert.ok(getSkeletonCss().includes("mjSkeletonPulse"));
  assert.ok(getSoundIndicatorCss().includes("mjSoundBar"));
  assert.ok(renderSoundIndicatorHtml({ isPaused: true }).includes("is-paused"));
  const searchCss = getSearchToggleCss(".search-toggle");
  assert.ok(searchCss.includes("width: 34px;") && searchCss.includes("height: 34px;"));
  assert.ok(searchCss.includes("padding: 0;") && searchCss.includes("box-sizing: border-box;"));
  assert.ok(getChevronHoverCss(".tile", ".chevron").includes("translateX(2px)"));

  const { triggerCardMountFade, bindFadeImages } = await import("../src/cards/shared/ui_helpers.js");
  const addedClasses = new Set();
  const mockHost = {
    classList: {
      add(c) { addedClasses.add(c); },
      remove(c) { addedClasses.delete(c); },
    },
  };
  const origWindow = globalThis.window;
  globalThis.window = {
    __mjHomeIsRestoringScroll: true,
    matchMedia: () => ({ matches: false }),
    setTimeout: () => 1,
  };
  try {
    assert.equal(triggerCardMountFade(mockHost), false, "Must skip mount fade while restoring scroll");
    assert.equal(addedClasses.size, 0);

    const freshHost = {
      classList: {
        add(c) { addedClasses.add(c); },
        remove(c) { addedClasses.delete(c); },
      },
    };
    globalThis.window.__mjHomeIsRestoringScroll = false;
    assert.equal(triggerCardMountFade(freshHost), true, "Must apply mount fade on normal first mount");
    assert.equal(addedClasses.has("mj-card-enter"), true);

    let loadedAdded = false;
    const cachedImg = {
      complete: true,
      naturalWidth: 200,
      classList: {
        contains: () => loadedAdded,
        add: (cls) => { if (cls === "is-loaded") loadedAdded = true; },
      },
    };
    bindFadeImages({ querySelectorAll: () => [cachedImg] });
    assert.equal(loadedAdded, true, "Cached complete image must reveal immediately");
  } finally {
    globalThis.window = origWindow;
  }
});

test("music_playback: detects external playback sources and missing-queue errors cleanly", () => {
  assert.equal(
    isExternalPlaybackSource({
      isTv: false,
      currentSource: "TV",
      title: "TV Audio",
      artist: "",
      mediaDuration: 0,
    }),
    true
  );
  assert.equal(
    isExternalPlaybackSource({
      isTv: false,
      currentSource: "AirPlay",
      title: "Some Song",
      artist: "Some Artist",
      mediaDuration: 210,
    }),
    true
  );
  assert.equal(
    isExternalPlaybackSource({
      isTv: false,
      currentSource: "Music Assistant",
      title: "Some Song",
      artist: "Some Artist",
      mediaDuration: 210,
    }),
    false
  );
  assert.equal(
    isExternalPlaybackSource({
      isTv: false,
      currentSource: "",
      title: "Some Song",
      artist: "Some Artist",
      mediaDuration: 210,
    }),
    false
  );
  assert.equal(
    isQueueUnavailableForExternalPlayback(
      { currentSource: "Music Assistant", title: "Track", artist: "Artist", mediaDuration: 180 },
      new Error("Queue not found for player")
    ),
    true
  );
  assert.equal(
    isExternalPlaybackSource({
      isTv: false,
      currentSource: "Bluetooth",
      title: "",
      artist: "",
      mediaDuration: 0,
    }),
    true
  );
  assert.equal(
    resolveExternalPlaybackSource(
      { isTv: false, currentSource: "", title: "Bluetooth", artist: "", mediaDuration: 0 },
      "da"
    )?.label,
    "Bluetooth"
  );
  assert.equal(
    formatExternalQueueNotice(
      { isTv: false, currentSource: "Bluetooth", title: "", artist: "", mediaDuration: 0 },
      "da"
    ),
    "Afspiller via Bluetooth. Kommende numre i køen vises kun ved afspilning via Music Assistant."
  );
  assert.equal(
    formatExternalQueueNotice(
      { isTv: false, currentSource: "TV", title: "TV Audio", artist: "", mediaDuration: 0 },
      "en"
    ),
    "Playing via TV audio. Upcoming queue items are only available for Music Assistant playback."
  );
  assert.equal(
    isExternalPlaybackSource({
      isTv: false,
      currentSource: "Music Assistant",
      title: "Bluetooth",
      artist: "Some Artist",
      mediaDuration: 210,
    }),
    false
  );
  assert.equal(
    isQueueUnavailableForExternalPlayback(
      { currentSource: "Music Assistant", title: "Track", artist: "Artist", mediaDuration: 180 },
      new Error("Connection lost")
    ),
    false
  );
});

test("resolveTvPlaybackProgress: resolves direct, active_child, and companion playback_state sensor (including duplicated area prefix)", async () => {
  const { resolveTvPlaybackProgress } = await import("../src/strategy/helpers/tv_remote.js");

  // 1. Direct media_player attributes win first.
  const directHass = {
    states: {
      "media_player.bedroom_tv": {
        state: "playing",
        attributes: {
          media_position: 120,
          media_duration: 600,
          media_position_updated_at: "2026-12-25T10:00:00Z",
        },
      },
    },
  };
  const directProgress = resolveTvPlaybackProgress(directHass, "media_player.bedroom_tv");
  assert.equal(directProgress.hasProgress, true);
  assert.equal(directProgress.hasElapsedOnly, false);
  assert.equal(directProgress.mediaPosition, 120);
  assert.equal(directProgress.mediaDuration, 600);

  // 2. Universal player delegates to active_child when available.
  const childHass = {
    states: {
      "media_player.family_tv": {
        state: "playing",
        attributes: { active_child: "media_player.family_tv_cast" },
      },
      "media_player.family_tv_cast": {
        state: "playing",
        attributes: {
          media_position: 45,
          media_duration: 1800,
          media_position_updated_at: "2026-12-25T10:05:00Z",
        },
      },
    },
  };
  const childProgress = resolveTvPlaybackProgress(childHass, "media_player.family_tv");
  assert.equal(childProgress.hasProgress, true);
  assert.equal(childProgress.mediaPosition, 45);
  assert.equal(childProgress.mediaDuration, 1800);

  // 3. Native TV app with duplicated area prefix resolves companion sensor.*_playback_state.
  const companionHass = {
    states: {
      "media_player.den_den_tv": {
        state: "playing",
        attributes: { active_child: "media_player.den_tv_android" },
      },
      "media_player.den_tv_android": {
        state: "playing",
        attributes: {},
      },
      "sensor.den_tv_playback_state": {
        state: "playing",
        last_updated: "2026-12-25T10:10:00Z",
        attributes: {
          media_position: 842,
          media_position_updated_at: "2026-12-25T10:10:00Z",
        },
      },
    },
  };
  const companionProgress = resolveTvPlaybackProgress(companionHass, "media_player.den_den_tv");
  assert.equal(companionProgress.hasProgress, false);
  assert.equal(companionProgress.hasElapsedOnly, true);
  assert.equal(companionProgress.mediaPosition, 842);
  assert.equal(companionProgress.mediaDuration, 0);

  // 4. Returns empty fallback cleanly when TV is off even if companion sensor retains stale media_position.
  const offTvHass = {
    states: {
      "media_player.den_den_tv": {
        state: "off",
        attributes: {},
      },
      "sensor.den_tv_playback_state": {
        state: "off",
        attributes: {
          media_position: 1374,
          media_position_updated_at: "2026-12-25T10:10:00Z",
        },
      },
    },
  };
  const offTvProgress = resolveTvPlaybackProgress(offTvHass, "media_player.den_den_tv");
  assert.equal(offTvProgress.hasProgress, false);
  assert.equal(offTvProgress.hasElapsedOnly, false);
  assert.equal(offTvProgress.mediaPosition, 0);
  assert.equal(offTvProgress.mediaDuration, 0);

  // 5. Returns empty fallback cleanly when no position is available.
  const emptyProgress = resolveTvPlaybackProgress({ states: {} }, "media_player.missing_tv");
  assert.equal(emptyProgress.hasProgress, false);
  assert.equal(emptyProgress.hasElapsedOnly, false);
  assert.equal(emptyProgress.mediaPosition, 0);
  assert.equal(emptyProgress.mediaDuration, 0);
});

test("tv_apps & tv_remote: never leak active app icon onto unrelated sources like Sonos Beam and classify soundbars as inputs", async () => {
  const { resolveTvAppPresentation } = await import("../src/strategy/helpers/tv_apps.js");
  const { collectTvSourcesAndApps } = await import("../src/strategy/helpers/tv_remote.js");

  const hass = {
    entities: {},
    devices: {},
    states: {
      "media_player.living_tv": {
        state: "playing",
        attributes: {
          device_class: "tv",
          app_id: "com.netflix.ninja",
          app_name: "Netflix",
          source: "Netflix",
          source_list: ["Sonos Beam", "HDMI 1", "Netflix"],
        },
      },
    },
  };

  // Unrelated source must NOT inherit currently playing Netflix icon.
  const sonosPres = resolveTvAppPresentation(hass, "media_player.living_tv", "Sonos Beam");
  assert.equal(sonosPres.icon, null);
  const netflixPres = resolveTvAppPresentation(hass, "media_player.living_tv", "Netflix");
  assert.equal(netflixPres.icon, "mdi:netflix");

  const sources = collectTvSourcesAndApps(hass, "media_player.living_tv");
  const sonosItem = sources.find((s) => s.label === "Sonos Beam");
  const netflixItem = sources.find((s) => s.label === "Netflix");
  assert.equal(sonosItem?.category, "input");
  assert.equal(sonosItem?.icon, "mdi:soundbar");
  assert.equal(netflixItem?.category, "app");
  assert.equal(netflixItem?.icon, "mdi:netflix");
});

test("resolveTvVolumeTarget: prefers native hardware soundbar over music_assistant wrapper and falls back to TV volume_set", async () => {
  const { findSameAreaPassthroughVolumeTarget, resolveTvVolumeTarget } = await import(
    "../src/cards/shared/music_playback.js"
  );

  const hassWithNative = {
    devices: {
      tv_dev: { id: "tv_dev", area_id: "living_room" },
      sonos_dev: { id: "sonos_dev", area_id: "living_room" },
      ma_dev: { id: "ma_dev", area_id: "living_room" },
    },
    entities: {
      "media_player.living_tv": { device_id: "tv_dev", area_id: "living_room", platform: "universal" },
      "media_player.soundbar_ma": { device_id: "ma_dev", area_id: "living_room", platform: "music_assistant" },
      "media_player.soundbar_sonos": {
        device_id: "sonos_dev",
        area_id: "living_room",
        platform: "sonos",
        hidden_by: "user",
      },
    },
    states: {
      "media_player.living_tv": {
        state: "playing",
        attributes: { device_class: "tv", volume_level: 0.3, supported_features: 4 | 8 },
      },
      // MA entity appears BEFORE native Sonos in hass.states on purpose.
      "media_player.soundbar_ma": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar (Music Assistant)",
          source: "TV",
          volume_level: 0.3,
          supported_features: 4 | 8,
        },
      },
      "media_player.soundbar_sonos": {
        state: "playing",
        attributes: {
          friendly_name: "Soundbar",
          source: "TV",
          volume_level: 0.3,
          supported_features: 4 | 8,
        },
      },
    },
  };

  assert.equal(
    findSameAreaPassthroughVolumeTarget(hassWithNative, "media_player.living_tv"),
    "media_player.soundbar_sonos"
  );
  // Universal Media Player with explicit volume_set keeps its own routing while showing Soundbar label.
  const universalResolved = resolveTvVolumeTarget(hassWithNative, "media_player.living_tv", { isActive: true });
  assert.equal(universalResolved.volumeEntityId, "media_player.living_tv");
  assert.equal(universalResolved.volumeTargetLabel, "Soundbar");

  // Standard (non-universal) TV inherits native hardware soundbar over music_assistant wrapper.
  hassWithNative.entities["media_player.living_tv"].platform = "braviatv";
  const nativeResolved = resolveTvVolumeTarget(hassWithNative, "media_player.living_tv", { isActive: true });
  assert.equal(nativeResolved.volumeEntityId, "media_player.soundbar_sonos");
  assert.equal(nativeResolved.volumeTargetLabel, "Soundbar");

  // When only MA passthrough is present and TV already supports volume_set,
  // keep volume_set routed to the TV entity instead of the failing MA wrapper.
  delete hassWithNative.states["media_player.soundbar_sonos"];
  const fallbackResolved = resolveTvVolumeTarget(hassWithNative, "media_player.living_tv", { isActive: true });
  assert.equal(fallbackResolved.volumeEntityId, "media_player.living_tv");
  assert.equal(fallbackResolved.volumeTargetLabel, "Soundbar");

  // When a Universal Media Player TV is off, Home Assistant Core strips its volume_level attribute.
  // Borrow live volume_level and mute attributes from the same-area TV-passthrough soundbar while
  // keeping volume_set commands routed to the Universal TV entity.
  const hassOffUniversal = {
    devices: {
      tv_dev: { id: "tv_dev", area_id: "living_room" },
      sonos_dev: { id: "sonos_dev", area_id: "living_room" },
    },
    entities: {
      "media_player.living_tv": { device_id: "tv_dev", area_id: "living_room", platform: "universal" },
      "media_player.soundbar_sonos": {
        device_id: "sonos_dev",
        area_id: "living_room",
        platform: "sonos",
        hidden_by: "user",
      },
    },
    states: {
      "media_player.living_tv": {
        state: "off",
        attributes: { device_class: "tv", supported_features: 4 | 8 | 1024 },
      },
      "media_player.soundbar_sonos": {
        state: "paused",
        attributes: {
          friendly_name: "Soundbar",
          source: "TV",
          volume_level: 0.28,
          is_volume_muted: false,
          supported_features: 4 | 8,
        },
      },
    },
  };
  const offUniversalResolved = resolveTvVolumeTarget(hassOffUniversal, "media_player.living_tv", {
    isActive: false,
  });
  assert.equal(offUniversalResolved.volumeEntityId, "media_player.living_tv");
  assert.equal(offUniversalResolved.volumeTargetLabel, "Soundbar");
  assert.equal(offUniversalResolved.volumeAttrs.volume_level, 0.28);
  assert.equal(offUniversalResolved.volumeAttrs.is_volume_muted, false);

  // If the same-area soundbar is playing music (not TV passthrough) while TV is off,
  // do not hijack its volume attributes for the off TV.
  hassOffUniversal.states["media_player.soundbar_sonos"].attributes.source = "Spotify";
  const offMusicResolved = resolveTvVolumeTarget(hassOffUniversal, "media_player.living_tv", {
    isActive: false,
  });
  assert.equal(offMusicResolved.volumeEntityId, "media_player.living_tv");
  assert.equal(offMusicResolved.volumeTargetLabel, "");
  assert.equal(offMusicResolved.volumeAttrs.volume_level, undefined);
});

test("ui_helpers: configureAdaptiveDialog enables live mode switching and bindNativeDialogClose guards close events", () => {
  const createMockDialog = (tagName) => {
    const attributes = new Map();
    const listeners = new Map();
    return {
      tagName: tagName.toUpperCase(),
      attributes,
      listeners,
      setAttribute(name, value) {
        attributes.set(name, value);
      },
      addEventListener(name, handler) {
        if (!listeners.has(name)) {
          listeners.set(name, new Set());
        }
        listeners.get(name).add(handler);
      },
      removeEventListener(name, handler) {
        listeners.get(name)?.delete(handler);
      },
      emit(name, event = {}) {
        for (const handler of listeners.get(name) || []) {
          handler(event);
        }
      },
    };
  };

  // <ha-adaptive-dialog> gets allow-mode-change attribute and allowModeChange property.
  const adaptiveDialog = createMockDialog("ha-adaptive-dialog");
  configureAdaptiveDialog(adaptiveDialog);
  assert.equal(adaptiveDialog.attributes.get("allow-mode-change"), "");
  assert.equal(adaptiveDialog.allowModeChange, true);

  // Explicit opt-out leaves <ha-adaptive-dialog> static.
  const staticAdaptiveDialog = createMockDialog("ha-adaptive-dialog");
  configureAdaptiveDialog(staticAdaptiveDialog, { allowModeChange: false });
  assert.equal(staticAdaptiveDialog.attributes.has("allow-mode-change"), false);
  assert.equal(staticAdaptiveDialog.allowModeChange, undefined);

  // Legacy <ha-dialog> fallback is untouched by configureAdaptiveDialog.
  const legacyDialog = createMockDialog("ha-dialog");
  configureAdaptiveDialog(legacyDialog);
  assert.equal(legacyDialog.attributes.has("allow-mode-change"), false);
  assert.equal(legacyDialog.allowModeChange, undefined);

  // bindNativeDialogClose on <ha-adaptive-dialog> listens only to `closed` (ignoring `after-hide`
  // and bubbled events from nested child elements).
  let adaptiveClosedCount = 0;
  const unbindAdaptive = bindNativeDialogClose(adaptiveDialog, () => {
    adaptiveClosedCount += 1;
  });
  assert.equal(adaptiveDialog.listeners.has("closed"), true);
  assert.equal(adaptiveDialog.listeners.has("after-hide"), false);

  const nestedChild = {};
  adaptiveDialog.emit("closed", { target: nestedChild });
  assert.equal(adaptiveClosedCount, 0);

  adaptiveDialog.emit("closed", { target: adaptiveDialog });
  assert.equal(adaptiveClosedCount, 1);

  unbindAdaptive();
  adaptiveDialog.emit("closed", { target: adaptiveDialog });
  assert.equal(adaptiveClosedCount, 1);

  // bindNativeDialogClose on legacy <ha-dialog> supports both `closed` and `after-hide`.
  let legacyClosedCount = 0;
  bindNativeDialogClose(legacyDialog, () => {
    legacyClosedCount += 1;
  });
  assert.equal(legacyDialog.listeners.has("closed"), true);
  assert.equal(legacyDialog.listeners.has("after-hide"), true);
  legacyDialog.emit("after-hide", { target: legacyDialog });
  assert.equal(legacyClosedCount, 1);
});

test("calendar helper: formats Now, Today, Tomorrow, All day, and future weekday/date in EN and DA", async () => {
  const {
    parseCalendarBoundary,
    formatCalendarEventWhen,
    resolveCalendarAgenda,
    clearCalendarEventsCache,
  } = await import("../src/strategy/helpers/calendar.js");

  clearCalendarEventsCache();

  const baseNow = new Date(2026, 11, 25, 12, 0, 0, 0).getTime(); // Fri 25 Dec 2026 12:00
  const allDayBoundary = parseCalendarBoundary("2026-12-26");
  assert.equal(allDayBoundary.isAllDay, true);
  assert.equal(new Date(allDayBoundary.timestampMs).getDate(), 26);

  const nowEvent = {
    startMs: new Date(2026, 11, 25, 11, 30, 0, 0).getTime(),
    endMs: new Date(2026, 11, 25, 12, 30, 0, 0).getTime(),
    isAllDay: false,
  };
  const todayLater = {
    startMs: new Date(2026, 11, 25, 15, 45, 0, 0).getTime(),
    endMs: new Date(2026, 11, 25, 16, 45, 0, 0).getTime(),
    isAllDay: false,
  };
  const tomorrowMorning = {
    startMs: new Date(2026, 11, 26, 9, 0, 0, 0).getTime(),
    endMs: new Date(2026, 11, 26, 10, 0, 0, 0).getTime(),
    isAllDay: false,
  };
  const tomorrowAllDay = {
    startMs: new Date(2026, 11, 26, 0, 0, 0, 0).getTime(),
    endMs: new Date(2026, 11, 27, 0, 0, 0, 0).getTime(),
    isAllDay: true,
  };
  const futureEvent = {
    startMs: new Date(2026, 11, 28, 10, 15, 0, 0).getTime(),
    endMs: new Date(2026, 11, 28, 11, 15, 0, 0).getTime(),
    isAllDay: false,
  };

  assert.equal(formatCalendarEventWhen(nowEvent, baseNow, "en"), "Now");
  assert.equal(formatCalendarEventWhen(nowEvent, baseNow, "da"), "Nu");
  assert.equal(formatCalendarEventWhen(todayLater, baseNow, "en"), "Today 15:45");
  assert.equal(formatCalendarEventWhen(todayLater, baseNow, "da"), "I dag 15:45");
  assert.equal(formatCalendarEventWhen(todayLater, baseNow, "da", { compactToday: true }), "15:45");
  assert.equal(formatCalendarEventWhen(tomorrowMorning, baseNow, "en"), "Tomorrow 09:00");
  assert.equal(formatCalendarEventWhen(tomorrowMorning, baseNow, "da"), "I morgen 09:00");
  assert.equal(formatCalendarEventWhen(tomorrowAllDay, baseNow, "da"), "I morgen · Hele dagen");
  assert.match(formatCalendarEventWhen(futureEvent, baseNow, "en"), /28.*10:15/);
  assert.match(formatCalendarEventWhen(futureEvent, baseNow, "da"), /28\..*10:15/);

  // resolveCalendarAgenda sorts ongoing -> upcoming today -> tomorrow -> future and falls back to hass.states cleanly.
  const mockHass = {
    states: {
      "calendar.family": {
        state: "off",
        attributes: {
          message: "Dentist",
          start_time: "2026-12-26 09:00:00",
          end_time: "2026-12-26 10:00:00",
          all_day: false,
        },
      },
    },
  };
  const fallbackAgenda = resolveCalendarAgenda(mockHass, ["calendar.family"], {
    language: "da",
    lookaheadDays: 14,
    nowMs: baseNow,
  });
  assert.equal(fallbackAgenda.events.length, 1);
  assert.equal(fallbackAgenda.events[0].summary, "Dentist");
  assert.equal(fallbackAgenda.events[0].whenLabel, "I morgen 09:00");

  const multiAgenda = resolveCalendarAgenda(mockHass, ["calendar.family"], {
    language: "da",
    lookaheadDays: 14,
    maxEvents: 3,
    nowMs: baseNow,
    overrideEvents: [
      { ...futureEvent, summary: "Work", calendarId: "calendar.family" },
      { ...todayLater, summary: "Dinner", calendarId: "calendar.family" },
      { ...nowEvent, summary: "Lunch", calendarId: "calendar.family" },
      { ...tomorrowMorning, summary: "Dentist", calendarId: "calendar.family" },
    ],
  });
  assert.deepEqual(
    multiAgenda.events.map((e) => e.summary),
    ["Lunch", "Dinner", "Dentist"]
  );
  assert.equal(multiAgenda.remainingTodayCount, 2);
  assert.equal(multiAgenda.extraTodayLabel, "+1 i dag");
});

test("energy helper: extractUpcomingPriceSlots normalizes raw_today/raw_tomorrow for mini-sparklines", async () => {
  const { extractUpcomingPriceSlots } = await import("../src/strategy/helpers/energy.js");
  const nowDate = new Date(2026, 11, 25, 10, 15, 0, 0);
  const makeHourIso = (hour) => new Date(2026, 11, 25, hour, 0, 0, 0).toISOString();
  const mockHass = {
    states: {
      "sensor.spot_price": {
        state: "1.85",
        attributes: {
          raw_today: [
            { hour: makeHourIso(9), price: 2.1 },
            { hour: makeHourIso(10), price: 1.85 },
            { hour: makeHourIso(11), price: 1.4 },
            { hour: makeHourIso(12), price: 0.95 },
            { hour: makeHourIso(13), price: 2.6 },
            { hour: makeHourIso(14), price: 2.9 },
          ],
        },
      },
    },
  };
  const slots = extractUpcomingPriceSlots(mockHass, "sensor.spot_price", {
    maxHours: 12,
    nowMs: nowDate.getTime(),
  });
  assert.equal(slots.length, 5, "Should slice from current hour (10:00) onward");
  assert.equal(slots[0].isCurrent, true);
  assert.equal(slots[2].isCheapest, true, "12:00 at 0.95 must be marked cheapest");
  assert.equal(slots[2].level, "low");
  assert.equal(slots[4].level, "high");
  assert.deepEqual(extractUpcomingPriceSlots(mockHass, "sensor.missing"), []);
});

test("bento_widgets & right_now_customizer: balances unpaired 1x2 tiles and merges localStorage over YAML defaults", async () => {
  const {
    balanceBentoGridSizes,
    renderEnergySparklineSvg,
    renderCalendarAgendaRowsHtml,
    renderVehicleBatteryBarHtml,
  } = await import("../src/cards/shared/bento_widgets.js");
  const {
    resolveEffectiveRightNowPrefs,
    resolveEffectiveExplorePrefs,
    applyPreferredItemOrder,
    writeBentoPrefs,
    resetBentoPrefs,
  } = await import("../src/cards/shared/right_now_customizer.js");

  // Unpaired 1x2 + single 1x1 stretches the 1x1 to 1x2 so both sit side-by-side at compact height.
  const tallPlusOne = [
    { kind: "energy_price", bentoSize: "1x2", canPromoteTo2x2: true, isUserSized: false },
    { kind: "cameras", bentoSize: "1x1", isUserSized: false },
  ];
  balanceBentoGridSizes(tallPlusOne);
  assert.equal(tallPlusOne[0].bentoSize, "1x2");
  assert.equal(tallPlusOne[1].bentoSize, "1x2");

  // Lone unpaired 1x2 tile without any 1x1 beside it promotes cleanly to 2x2.
  const loneTall = [
    { kind: "energy_price", bentoSize: "1x2", canPromoteTo2x2: true, isUserSized: false },
  ];
  balanceBentoGridSizes(loneTall);
  assert.equal(loneTall[0].bentoSize, "2x2");

  // Paired 1x2 lights + 1x2 energy stays side-by-side 1x2 + 1x2.
  const paired = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: false },
    { kind: "energy_price", bentoSize: "1x2", canPromoteTo2x2: true, isUserSized: false },
  ];
  balanceBentoGridSizes(paired);
  assert.equal(paired[0].bentoSize, "1x2");
  assert.equal(paired[1].bentoSize, "1x2");

  const svg = renderEnergySparklineSvg([
    { ratio: 0.5, isCurrent: true, level: "medium" },
    { ratio: 0.2, isCheapest: true, level: "low" },
    { ratio: 0.9, level: "high" },
  ]);
  assert.ok(svg.includes("<svg") && svg.includes("<rect"), "Sparkline must render inline SVG bars");
  assert.ok(
    renderCalendarAgendaRowsHtml([{ summary: "Meeting", whenLabel: "I dag 14:00", isToday: true }]).includes(
      "I dag 14:00"
    )
  );
  assert.ok(
    renderVehicleBatteryBarHtml({ percent: 68, targetPercent: 80, isCharging: true }).includes(
      "is-charging"
    )
  );

  // Preferences precedence: localStorage > YAML > zero-config defaults.
  resetBentoPrefs();
  const yamlPrefs = resolveEffectiveRightNowPrefs({
    bento_style: "compact",
    hidden_items: ["cameras"],
    tile_sizes: { energy_price: "2x2" },
    item_order: ["calendar", "active_lights"],
    show_quick_scenes: false,
  });
  assert.equal(yamlPrefs.style, "compact");
  assert.equal(yamlPrefs.hiddenItems.has("cameras"), true);
  assert.equal(yamlPrefs.tileSizes.energy_price, "2x2");
  assert.equal(yamlPrefs.showQuickScenes, false);

  writeBentoPrefs({
    right_now_style: "bento",
    explore_style: "compact",
    right_now_hidden: ["covers"],
    right_now_tile_sizes: { energy_price: "auto", active_lights: "1x1" },
    show_quick_scenes: true,
  });
  const overridden = resolveEffectiveRightNowPrefs({
    bento_style: "compact",
    hidden_items: ["cameras"],
    tile_sizes: { energy_price: "2x2" },
    show_quick_scenes: false,
  });
  assert.equal(overridden.style, "bento");
  assert.equal(overridden.hiddenItems.has("covers"), true);
  assert.equal(overridden.hiddenItems.has("cameras"), false);
  assert.equal(overridden.tileSizes.energy_price, undefined, "'auto' must clear YAML fixed size");
  assert.equal(overridden.tileSizes.active_lights, "1x1");
  assert.equal(overridden.showQuickScenes, true);

  const exploreOverridden = resolveEffectiveExplorePrefs({ explore_style: "bento" });
  assert.equal(exploreOverridden.exploreStyle, "compact");

  // Independent Explore order/hidden/sizes and scoped reset leave Right now preferences untouched.
  writeBentoPrefs({
    right_now_style: "compact",
    explore_style: "bento",
    explore_order: ["calendar", "weather"],
    explore_hidden: ["sensors"],
    explore_tile_sizes: { weather: "1x2", automations: "2x2" },
  });
  const exploreFull = resolveEffectiveExplorePrefs({ explore_style: "compact" });
  assert.equal(exploreFull.exploreStyle, "bento");
  assert.deepEqual(exploreFull.exploreOrder, ["calendar", "weather"]);
  assert.equal(exploreFull.exploreHidden.has("sensors"), true);
  assert.equal(exploreFull.exploreTileSizes.weather, "1x2");
  assert.equal(exploreFull.exploreTileSizes.automations, "2x2");

  resetBentoPrefs("explore");
  assert.equal(resolveEffectiveExplorePrefs({ explore_style: "compact" }).exploreStyle, "compact");
  assert.equal(
    resolveEffectiveRightNowPrefs({ bento_style: "bento" }).style,
    "compact",
    "Scoped resetBentoPrefs('explore') must preserve Right now device overrides"
  );

  const sorted = applyPreferredItemOrder(
    [{ k: "a" }, { k: "b" }, { k: "c" }],
    ["c", "a"],
    (entry) => entry.k
  );
  assert.deepEqual(sorted.map((entry) => entry.k), ["c", "a", "b"]);
  resetBentoPrefs();
});

test("Bento 2.0 helpers: todo preview cache, sparkline axis summary, and opt-in defaultHidden items", async () => {
  const {
    ensureTodoItemsCached,
    resolveTodoPreview,
    clearTodoItemsCache,
  } = await import("../src/strategy/helpers/todo.js");
  const { summarizeSparklineSlots } = await import("../src/strategy/helpers/energy.js");
  const {
    RIGHT_NOW_DEFAULT_HIDDEN_KINDS,
    resolveEffectiveRightNowPrefs,
    writeBentoPrefs,
    resetBentoPrefs,
  } = await import("../src/cards/shared/right_now_customizer.js");

  // 1. Todo preview falls back to hass.states count before cache hydrates, then reads cached items after callWS.
  clearTodoItemsCache();
  const todoHass = {
    states: {
      "todo.shopping": { state: "2", attributes: { friendly_name: "Shopping" } },
    },
    async callWS(msg) {
      if (msg?.domain === "todo" && msg?.service === "get_items") {
        return {
          response: {
            "todo.shopping": {
              items: [
                { summary: "Milk", status: "needs_action" },
                { summary: "Coffee beans", status: "needs_action" },
                { summary: "Done item", status: "completed" },
              ],
            },
          },
        };
      }
      return {};
    },
  };
  const beforeCache = resolveTodoPreview(todoHass, ["todo.shopping"]);
  assert.equal(beforeCache.totalActiveCount, 2);
  assert.equal(beforeCache.listName, "Shopping");
  assert.deepEqual(beforeCache.items, []);

  let updated = false;
  ensureTodoItemsCached(todoHass, ["todo.shopping"], {
    onUpdate: () => {
      updated = true;
    },
  });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(updated, true);
  const afterCache = resolveTodoPreview(todoHass, ["todo.shopping"], { maxItems: 3 });
  assert.equal(afterCache.items.length, 2);
  assert.equal(afterCache.items[0].summary, "Milk");
  assert.equal(afterCache.items[1].summary, "Coffee beans");
  clearTodoItemsCache();

  // 2. Sparkline axis summary computes min/max prices and cheapest hour label.
  const baseDate = new Date(2026, 11, 25, 10, 0, 0, 0).getTime();
  const axis = summarizeSparklineSlots([
    { startMs: baseDate, price: 1.85, isCurrent: true, isCheapest: false },
    { startMs: baseDate + 3600000, price: 0.92, isCurrent: false, isCheapest: true },
    { startMs: baseDate + 7200000, price: 2.64, isCurrent: false, isCheapest: false },
  ]);
  assert.equal(axis.minText, "0.92");
  assert.equal(axis.maxText, "2.64");
  assert.equal(axis.cheapestTime, "11:00");

  // 3. weather_now and todo_list default to hidden until explicitly opted in.
  resetBentoPrefs();
  assert.equal(RIGHT_NOW_DEFAULT_HIDDEN_KINDS.includes("weather_now"), true);
  assert.equal(RIGHT_NOW_DEFAULT_HIDDEN_KINDS.includes("todo_list"), true);
  const defaults = resolveEffectiveRightNowPrefs({});
  assert.equal(defaults.hiddenItems.has("weather_now"), true);
  assert.equal(defaults.hiddenItems.has("todo_list"), true);
  const yamlOptIn = resolveEffectiveRightNowPrefs({ item_order: ["weather_now", "active_lights"] });
  assert.equal(yamlOptIn.hiddenItems.has("weather_now"), false);
  assert.equal(yamlOptIn.hiddenItems.has("todo_list"), true);
  writeBentoPrefs({ right_now_hidden: [] });
  const deviceOptIn = resolveEffectiveRightNowPrefs({});
  assert.equal(deviceOptIn.hiddenItems.has("weather_now"), false);
  assert.equal(deviceOptIn.hiddenItems.has("todo_list"), false);
  resetBentoPrefs();
});

test("Bento 2.1 helpers: weather tile 4h forecast + rain detection, optimistic todo completion, and customizer categories", async () => {
  const {
    ensureWeatherForecastsCached,
    resolveWeatherTileForecast,
    clearWeatherForecastCache,
  } = await import("../src/strategy/helpers/weather.js");
  const {
    ensureTodoItemsCached,
    markTodoItemCompletedLocally,
    resolveTodoPreview,
    clearTodoItemsCache,
  } = await import("../src/strategy/helpers/todo.js");
  const {
    RIGHT_NOW_CATALOG,
    RIGHT_NOW_CATEGORIES,
  } = await import("../src/cards/shared/right_now_customizer.js");

  // 1. Weather forecast cache extracts 4-hour micro-forecast, High/Low, and rain timing.
  clearWeatherForecastCache();
  const baseMs = new Date(2026, 11, 25, 18, 0, 0, 0).getTime();
  const isoAt = (offsetHours) => new Date(baseMs + offsetHours * 3600000).toISOString();
  const weatherHass = {
    states: {
      "weather.home": {
        state: "rainy",
        attributes: { temperature: 8.2, precipitation_unit: "mm", supported_features: 3 },
      },
    },
    async callWS(msg) {
      if (msg?.service === "get_forecasts" && msg?.service_data?.type === "hourly") {
        return {
          response: {
            "weather.home": {
              forecast: [
                { datetime: isoAt(0), condition: "rainy", temperature: 8.2, precipitation: 1.2 },
                { datetime: isoAt(1), condition: "rainy", temperature: 7.9, precipitation: 0.8 },
                { datetime: isoAt(2), condition: "cloudy", temperature: 7.4, precipitation: 0 },
                { datetime: isoAt(3), condition: "partlycloudy", temperature: 6.8, precipitation: 0 },
              ],
            },
          },
        };
      }
      if (msg?.service === "get_forecasts" && msg?.service_data?.type === "daily") {
        return {
          response: {
            "weather.home": {
              forecast: [{ datetime: isoAt(0), temperature: 10.4, templow: 4.7 }],
            },
          },
        };
      }
      return {};
    },
  };
  ensureWeatherForecastsCached(weatherHass, "weather.home");
  await new Promise((resolve) => setTimeout(resolve, 10));
  const summary = resolveWeatherTileForecast(weatherHass, "weather.home", {
    maxHours: 4,
    nowMs: baseMs,
  });
  assert.equal(summary.hourlySlots.length, 4);
  assert.equal(summary.hourlySlots[0].isWet, true);
  assert.equal(summary.hourlySlots[0].precipText, "1.2 mm");
  assert.equal(summary.highTemp, 10);
  assert.equal(summary.lowTemp, 5);
  assert.equal(summary.rainSummary.isRainingNow, true);
  assert.equal(summary.rainSummary.endsAtTime, "20:00");
  clearWeatherForecastCache();

  // Transient failed/empty WS response must not poison the 10-minute forecast cache.
  let wsAttempts = 0;
  const flakyWeatherHass = {
    states: { "weather.flaky": { state: "cloudy", attributes: { supported_features: 3 } } },
    async callWS({ service_data }) {
      wsAttempts += 1;
      if (wsAttempts <= 2) {
        throw new Error("socket warming up");
      }
      if (service_data?.type === "hourly") {
        return { response: { "weather.flaky": { forecast: [{ datetime: isoAt(1), condition: "cloudy", temperature: 9 }] } } };
      }
      return { response: { "weather.flaky": { forecast: [{ datetime: isoAt(0), temperature: 11, templow: 5 }] } } };
    },
  };
  ensureWeatherForecastsCached(flakyWeatherHass, "weather.flaky", { ttlMs: 600000 });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(resolveWeatherTileForecast(flakyWeatherHass, "weather.flaky", { nowMs: baseMs }).hourlySlots.length, 0);
  // With a 5s ttlMs override, the 10s retry cooldown is already past -> retries immediately instead of staying stuck for 10m.
  ensureWeatherForecastsCached(flakyWeatherHass, "weather.flaky", { ttlMs: 5000 });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(wsAttempts, 4, "Empty weather forecast response must allow retry instead of poisoning 10-minute cache");
  clearWeatherForecastCache();

  // 2. Optimistic todo completion removes the checked item immediately from the cache.
  clearTodoItemsCache();
  const todoHass = {
    states: { "todo.backlog": { state: "2", attributes: { friendly_name: "Backlog" } } },
    async callWS() {
      return {
        response: {
          "todo.backlog": {
            items: [
              { uid: "u1", summary: "Fix camera dot", status: "needs_action" },
              { uid: "u2", summary: "Add rain tile", status: "needs_action" },
            ],
          },
        },
      };
    },
  };
  ensureTodoItemsCached(todoHass, ["todo.backlog"]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  markTodoItemCompletedLocally(["todo.backlog"], "todo.backlog", "u1");
  const afterComplete = resolveTodoPreview(todoHass, ["todo.backlog"]);
  assert.equal(afterComplete.items.length, 1);
  assert.equal(afterComplete.items[0].uid, "u2");
  clearTodoItemsCache();

  // 3. Every Right now & Home header badge catalog item belongs to a valid category, and default hidden sets match curated defaults.
  const {
    HOME_BADGES_CATALOG,
    HOME_BADGES_DEFAULT_HIDDEN_IDS,
    RIGHT_NOW_DEFAULT_HIDDEN_KINDS,
    resolveEffectiveHomeBadgesPrefs,
    writeBentoPrefs,
    resetBentoPrefs,
  } = await import("../src/cards/shared/right_now_customizer.js");
  const { balanceBentoGridSizes } = await import("../src/cards/shared/bento_widgets.js");

  assert.ok(RIGHT_NOW_CATALOG.some((entry) => entry.kind === "rain_now"));
  assert.ok(
    RIGHT_NOW_CATALOG.every((entry) => RIGHT_NOW_CATEGORIES.includes(entry.category)),
    "Every RIGHT_NOW_CATALOG entry must declare a valid category"
  );
  assert.deepEqual(
    RIGHT_NOW_DEFAULT_HIDDEN_KINDS,
    ["weather_now", "todo_list", "covers", "cameras"],
    "Right now opt-in defaults must keep Weather, To-do, Blinds, and Cameras hidden until enabled"
  );

  // 4. Home header badges catalog (19 chips) & preferences: 5 calm defaults visible, 14 opt-ins hidden, YAML and localStorage override cleanly.
  resetBentoPrefs();
  assert.equal(HOME_BADGES_CATALOG.length, 19, "HOME_BADGES_CATALOG must expose all 19 built-in header chips");
  assert.ok(
    HOME_BADGES_CATALOG.every((entry) => RIGHT_NOW_CATEGORIES.includes(entry.category)),
    "Every HOME_BADGES_CATALOG entry must declare a valid category"
  );
  assert.deepEqual(HOME_BADGES_DEFAULT_HIDDEN_IDS, [
    "lights",
    "energy_price",
    "indoor_climate",
    "security",
    "calendar",
    "todo",
    "sun",
    "media",
    "heating",
    "covers",
    "cameras",
    "appliances",
    "vehicles",
    "system",
  ]);
  const defaultBadgePrefs = resolveEffectiveHomeBadgesPrefs({});
  assert.equal(defaultBadgePrefs.hiddenIds.has("rain"), false, "Contextual rain chip must be enabled by default");
  assert.equal(defaultBadgePrefs.hiddenIds.has("energy_price"), true);
  assert.equal(defaultBadgePrefs.hiddenIds.has("indoor_climate"), true);
  assert.equal(defaultBadgePrefs.hiddenIds.has("lights"), true);
  assert.equal(defaultBadgePrefs.hiddenIds.has("media"), true);
  assert.equal(defaultBadgePrefs.hiddenIds.has("sun"), true);
  assert.equal(defaultBadgePrefs.hiddenIds.has("persons"), false);

  const yamlBadgePrefs = resolveEffectiveHomeBadgesPrefs({
    show_alarm: false,
    show_energy_price: true,
    show_lights: true,
    order: ["weather", "energy_price"],
  });
  assert.equal(yamlBadgePrefs.hiddenIds.has("alarm"), true);
  assert.equal(yamlBadgePrefs.hiddenIds.has("energy_price"), false);
  assert.equal(yamlBadgePrefs.hiddenIds.has("lights"), false);
  assert.deepEqual(yamlBadgePrefs.order, ["weather", "energy_price"]);

  writeBentoPrefs({ home_badges_hidden: ["persons"], home_badges_order: ["sun", "weather"] });
  const deviceBadgePrefs = resolveEffectiveHomeBadgesPrefs({ show_persons: true });
  assert.equal(deviceBadgePrefs.hiddenIds.has("persons"), true);
  assert.equal(deviceBadgePrefs.hiddenIds.has("sun"), false);
  assert.deepEqual(deviceBadgePrefs.order, ["sun", "weather"]);
  resetBentoPrefs("right_now");
  assert.equal(
    resolveEffectiveHomeBadgesPrefs({}).hiddenIds.has("persons"),
    true,
    "Resetting Right now must preserve Top chips preferences"
  );
  resetBentoPrefs("badges");
  assert.equal(resolveEffectiveHomeBadgesPrefs({}).hiddenIds.has("persons"), false);

  // 5. balanceBentoGridSizes promotes a trailing unpaired auto-sized 1x1 tile to 2x1 without overriding user-sized tiles.
  const oddCompact = [
    { id: "a", bentoSize: "1x2", isUserSized: false },
    { id: "b", bentoSize: "1x2", isUserSized: false },
    { id: "c", bentoSize: "1x1", isUserSized: false },
    { id: "d", bentoSize: "1x1", isUserSized: false },
    { id: "e", bentoSize: "1x1", isUserSized: false },
  ];
  balanceBentoGridSizes(oddCompact);
  assert.equal(oddCompact[4].bentoSize, "2x1", "Trailing unpaired auto-sized 1x1 must promote to 2x1");

  const userSizedCompact = [
    { id: "a", bentoSize: "1x1", isUserSized: true },
  ];
  balanceBentoGridSizes(userSizedCompact);
  assert.equal(userSizedCompact[0].bentoSize, "1x1", "Explicitly user-sized 1x1 must never be auto-promoted");
});

test("bento_editor: reorders keys, snaps corner resize deltas, resolves 2D drop targets, and manages edit scopes", async () => {
  const {
    EDIT_MODE_EVENT_NAME,
    canUndoEditSession,
    commitEditMode,
    computeReorderedKeys,
    computeSnappedBentoSize,
    discardEditSessionChanges,
    getActiveEditScope,
    getShowStandbyPreviews,
    hasUnsavedEditChanges,
    mergeVisibleOrderPreservingUnlisted,
    resolveDropTargetKey,
    setEditModeScope,
    setShowStandbyPreviews,
    shouldAllowGridSwap,
    toggleEditModeScope,
    toggleShowStandbyPreviews,
    undoLastEditStep,
  } = await import("../src/cards/shared/bento_editor.js");
  const { readBentoPrefs, resetBentoPrefs, writeBentoPrefs } = await import(
    "../src/cards/shared/right_now_customizer.js"
  );

  // 1. Key reordering preserves hidden keys after visible order.
  assert.deepEqual(
    computeReorderedKeys(["a", "b", "c", "d"], ["x", "y"], "a", "c"),
    ["b", "c", "a", "d", "x", "y"]
  );
  assert.deepEqual(
    computeReorderedKeys(["a", "b", "c", "d"], ["x"], "d", "b"),
    ["a", "d", "b", "c", "x"]
  );
  assert.deepEqual(
    computeReorderedKeys(["a", "b"], ["x"], "a", "a"),
    ["a", "b", "x"]
  );

  // 2. Corner resize snapping across 1x1, 2x1, 1x2, 2x2 with 42% threshold hysteresis.
  assert.equal(
    computeSnappedBentoSize({ startSize: "1x1", deltaX: 30, deltaY: 15, colWidth: 150, rowHeight: 56 }),
    "1x1",
    "Small drag below 42% threshold stays 1x1"
  );
  assert.equal(
    computeSnappedBentoSize({ startSize: "1x1", deltaX: 80, deltaY: 10, colWidth: 150, rowHeight: 56 }),
    "2x1",
    "Horizontal drag past threshold expands 1x1 -> 2x1"
  );
  assert.equal(
    computeSnappedBentoSize({ startSize: "1x1", deltaX: 10, deltaY: 35, colWidth: 150, rowHeight: 56 }),
    "1x2",
    "Vertical drag past threshold expands 1x1 -> 1x2"
  );
  assert.equal(
    computeSnappedBentoSize({ startSize: "1x1", deltaX: 90, deltaY: 40, colWidth: 150, rowHeight: 56 }),
    "2x2",
    "Diagonal drag past both thresholds expands 1x1 -> 2x2"
  );
  assert.equal(
    computeSnappedBentoSize({ startSize: "2x2", deltaX: -80, deltaY: -35, colWidth: 150, rowHeight: 56 }),
    "1x1",
    "Inward diagonal drag shrinks 2x2 -> 1x1"
  );
  assert.equal(
    computeSnappedBentoSize({ startSize: "1x1", deltaX: 120, deltaY: 40, colWidth: 150, rowHeight: 56, maxCols: 1 }),
    "1x2",
    "Single-column layout clamps horizontal span to 1 column"
  );

  // 3. 2D drop target resolution (direct hit + nearest center fallback, ignoring self).
  const rects = [
    { key: "lights", left: 0, right: 150, top: 0, bottom: 120 },
    { key: "energy", left: 160, right: 310, top: 0, bottom: 56 },
    { key: "climate", left: 160, right: 310, top: 64, bottom: 120 },
  ];
  assert.equal(resolveDropTargetKey(rects, "lights", 200, 30), "energy");
  assert.equal(resolveDropTargetKey(rects, "lights", 200, 90), "climate");
  assert.equal(resolveDropTargetKey(rects, "lights", 50, 50), null, "Hovering over self returns null");
  assert.equal(resolveDropTargetKey(rects, "lights", 220, 60), "energy", "Gap falls back to nearest center");

  // 4. Edit scope state machine + event dispatch.
  let observedScopes = [];
  const listener = (event) => observedScopes.push(event.detail?.scope ?? null);
  globalThis.window?.addEventListener?.(EDIT_MODE_EVENT_NAME, listener);
  setEditModeScope(null);
  assert.equal(getActiveEditScope(), null);
  toggleEditModeScope("home");
  assert.equal(getActiveEditScope(), "home_right_now");
  toggleEditModeScope("home_chips");
  assert.equal(getActiveEditScope(), "home_chips");
  toggleEditModeScope("explore");
  assert.equal(getActiveEditScope(), "explore");
  toggleEditModeScope("explore");
  assert.equal(getActiveEditScope(), null);
  globalThis.window?.removeEventListener?.(EDIT_MODE_EVENT_NAME, listener);

  // 5. Realistic demo widget generator provides rich EN & DA payloads for standby/empty tiles.
  const { buildDemoRightNowTile } = await import("../src/cards/shared/bento_demo.js");
  const demoCalendarDa = buildDemoRightNowTile("calendar", "da");
  assert.equal(demoCalendarDa?.bentoWidget?.type, "calendar");
  assert.equal(demoCalendarDa?.bentoWidget?.events?.length, 3);
  const demoMediaEn = buildDemoRightNowTile("active_media", "en");
  assert.equal(demoMediaEn?.bentoWidget?.type, "active_media");
  assert.equal(demoMediaEn?.bentoWidget?.players?.length, 2);
  const demoRainDa = buildDemoRightNowTile("rain_now", "da");
  assert.equal(demoRainDa?.bentoWidget?.hourlySlots?.length, 4);
  const demoHeating = buildDemoRightNowTile("heating", "da");
  assert.equal(demoHeating?.color, "red", "Heating demo tile must use warm red distinct from amber Lights");

  // 6. Anti-ping-pong mixed-size swap guard blocks oscillation right after swapping with a taller tile.
  const tallRect = { key: "media", left: 0, right: 310, top: 0, bottom: 120 };
  assert.equal(
    shouldAllowGridSwap({
      targetKey: "media",
      targetRect: tallRect,
      lastSwappedKey: "media",
      hasLeftLastSwapped: false,
      lastSwapX: 150,
      lastSwapY: 95,
      pointerX: 152,
      pointerY: 96,
    }),
    false,
    "Must block immediate swap-back when pointer barely moved inside the newly swapped taller tile"
  );
  assert.equal(
    shouldAllowGridSwap({
      targetKey: "media",
      targetRect: tallRect,
      lastSwappedKey: "media",
      hasLeftLastSwapped: false,
      lastSwapX: 150,
      lastSwapY: 110,
      pointerX: 150,
      pointerY: 55,
    }),
    true,
    "Must allow intentional swap-back after moving >= 32px toward the tile center"
  );

  // 7. Standby previews toggle and unlisted-key order preservation.
  assert.equal(getShowStandbyPreviews(), true);
  toggleShowStandbyPreviews();
  assert.equal(getShowStandbyPreviews(), false);
  setShowStandbyPreviews(true);
  assert.equal(getShowStandbyPreviews(), true);
  assert.deepEqual(
    mergeVisibleOrderPreservingUnlisted(
      ["active_lights", "active_media", "energy_price", "heating", "indoor_climate"],
      ["active_lights", "heating", "energy_price", "indoor_climate"],
      ["covers"]
    ),
    ["active_lights", "active_media", "heating", "energy_price", "indoor_climate", "covers"],
    "Reordering active tiles while inactive previews are hidden must preserve inactive tiles in place"
  );

  // 8. Edit session Undo stack, dirty detection, and Discard restoration.
  resetBentoPrefs("all");
  setEditModeScope("home");
  assert.equal(canUndoEditSession(), false);
  assert.equal(hasUnsavedEditChanges(), false);

  writeBentoPrefs({ right_now_style: "compact" });
  assert.equal(canUndoEditSession(), true);
  assert.equal(hasUnsavedEditChanges(), true);

  writeBentoPrefs({ right_now_style: "compact", right_now_hidden: ["covers"] });
  assert.equal(undoLastEditStep(), true, "First Undo must step back to compact-only snapshot");
  assert.deepEqual(readBentoPrefs(), { right_now_style: "compact" });
  assert.equal(hasUnsavedEditChanges(), true);

  assert.equal(undoLastEditStep(), true, "Second Undo must step back to initial empty prefs");
  assert.deepEqual(readBentoPrefs(), {});
  assert.equal(canUndoEditSession(), false);
  assert.equal(hasUnsavedEditChanges(), false);

  // Discard restores full initial snapshot and exits Edit Mode cleanly.
  writeBentoPrefs({ right_now_order: ["energy_price", "active_lights"] });
  assert.equal(hasUnsavedEditChanges(), true);
  discardEditSessionChanges();
  assert.equal(getActiveEditScope(), null);
  assert.deepEqual(readBentoPrefs(), {});

  // Commit preserves session changes and clears dirty state.
  setEditModeScope("home");
  writeBentoPrefs({ right_now_style: "compact" });
  commitEditMode();
  assert.equal(getActiveEditScope(), null);
  assert.deepEqual(readBentoPrefs(), { right_now_style: "compact" });
  resetBentoPrefs("all");

  // 9. setNavigationGuard pauses non-hash route changes until proceed() is called, while allowing #hash popups.
  const { navigateToDashboardPath, setNavigationGuard } = await import(
    "../src/cards/shared/ui_helpers.js"
  );
  const prevHistory = globalThis.window.history;
  const prevLocation = globalThis.window.location;
  const prevDispatch = globalThis.window.dispatchEvent;
  const prevCustomEvent = globalThis.CustomEvent;
  const guardHistoryCalls = [];
  const guardLocation = { pathname: "/mj-home/home", search: "", hash: "" };
  try {
    globalThis.CustomEvent = class TestCustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    };
    globalThis.window.location = guardLocation;
    globalThis.window.history = {
      state: null,
      pushState(state, _title, url) {
        guardHistoryCalls.push({ op: "push", state, url });
      },
      replaceState(state, _title, url) {
        guardHistoryCalls.push({ op: "replace", state, url });
      },
    };
    globalThis.window.dispatchEvent = () => true;

    let interceptedUrl = "";
    let resumeFn = null;
    setNavigationGuard((targetUrl, proceed) => {
      interceptedUrl = targetUrl;
      resumeFn = proceed;
      return true;
    });
    const blockedResult = navigateToDashboardPath("/mj-home/media");
    assert.equal(blockedResult, false, "Navigation guard returning true must pause route change");
    assert.equal(interceptedUrl, "/mj-home/media");
    assert.equal(typeof resumeFn, "function", "Navigation guard must receive a resume proceed() closure");
    assert.equal(guardHistoryCalls.length, 0, "Blocked navigation must not mutate window.history");

    const hashResult = navigateToDashboardPath("#weather");
    assert.equal(hashResult, true, "Hash popups must not be blocked by route navigation guard");
    assert.equal(guardHistoryCalls.length, 1);
    assert.equal(guardHistoryCalls[0].url, "/mj-home/home#weather");

    // Calling proceed() bypasses the guard and completes the deferred navigation.
    const resumedResult = resumeFn();
    assert.equal(resumedResult, true, "Calling proceed() must complete deferred navigation");
    assert.equal(guardHistoryCalls.at(-1)?.url, "/mj-home/media");
  } finally {
    setNavigationGuard(null);
    globalThis.window.history = prevHistory;
    globalThis.window.location = prevLocation;
    globalThis.window.dispatchEvent = prevDispatch;
    globalThis.CustomEvent = prevCustomEvent;
  }

  // 10. Popping a child sheet (Add -> Done) back to mjEditMode must stay cleanly in Edit Mode without prompting.
  const prevWinHistory = globalThis.window.history;
  const listenersByType = new Map();
  const prevAddEvt = globalThis.window.addEventListener;
  try {
    const mockStateHistory = {
      state: null,
      pushState(st) {
        this.state = st;
      },
      replaceState(st) {
        this.state = st;
      },
      back() {},
    };
    globalThis.window.history = mockStateHistory;
    setEditModeScope("home_right_now");
    writeBentoPrefs({ right_now_style: "compact" });
    // Simulate closing Add dialog: history returns to { mjEditMode: "home_right_now" } and fires popstate.
    mockStateHistory.state = { mjEditMode: "home_right_now" };
    globalThis.window.dispatchEvent?.(new Event("popstate"));
    assert.equal(
      getActiveEditScope(),
      "home_right_now",
      "Returning from Add dialog popstate must remain in Edit Mode without exiting"
    );

    // 11. Switching edit scopes with unsaved changes (e.g. Right now -> Top chips) must NOT trigger
    //     an async history.back() that immediately closes the newly entered Top chips Edit Mode.
    let historyBackCalls = 0;
    mockStateHistory.back = () => {
      historyBackCalls += 1;
    };
    toggleEditModeScope("home_chips");
    assert.equal(
      getActiveEditScope(),
      "home_chips",
      "Confirming Save when switching from Right now to Top chips must enter home_chips cleanly"
    );
    assert.equal(
      historyBackCalls,
      0,
      "Switching directly into another Edit Mode scope must reuse history entry instead of calling history.back()"
    );
    assert.deepEqual(mockStateHistory.state, { mjEditMode: "home_chips" });

    commitEditMode();
    resetBentoPrefs("all");
  } finally {
    globalThis.window.history = prevWinHistory;
    globalThis.window.addEventListener = prevAddEvt;
    listenersByType.clear();
  }
});

test("dashboard_prefs_sync: hydrates HA user data, migrates local prefs, and isolates device-only mode", async () => {
  const {
    DASHBOARD_USER_DATA_KEY,
    ensureDashboardPrefsSynced,
    flushPendingUserDataSync,
    getPrefsSyncScope,
    readEffectiveBentoPrefs,
    readEffectiveNavbarRoutes,
    resetDashboardPrefsSyncStateForTests,
    setPrefsSyncScope,
    writeEffectiveBentoPrefs,
    writeEffectiveNavbarRoutes,
  } = await import("../src/cards/shared/dashboard_prefs_sync.js");

  resetDashboardPrefsSyncStateForTests();
  globalThis.window.localStorage.clear();
  assert.equal(getPrefsSyncScope(), "user");

  // 1. Remote HA user data hydrates local cache cleanly on first sync.
  const wsCalls = [];
  const remoteHass = {
    user: { id: "user_1" },
    async callWS(msg) {
      wsCalls.push(msg);
      if (msg.type === "frontend/get_user_data" && msg.key === DASHBOARD_USER_DATA_KEY) {
        return {
          value: {
            version: 1,
            bento: { right_now_style: "compact", right_now_order: ["energy_price", "active_lights"] },
            navbar_routes: ["media", "energy"],
          },
        };
      }
      return {};
    },
  };
  await ensureDashboardPrefsSynced(remoteHass);
  assert.deepEqual(readEffectiveBentoPrefs(), {
    right_now_style: "compact",
    right_now_order: ["energy_price", "active_lights"],
  });
  assert.deepEqual(readEffectiveNavbarRoutes(), ["media", "energy"]);

  // 2. Switching to device-only scope clones current layout and does NOT push device edits to HA user data.
  setPrefsSyncScope("device", remoteHass);
  assert.equal(getPrefsSyncScope(), "device");
  assert.equal(readEffectiveBentoPrefs().right_now_style, "compact");
  const wsCountBeforeDeviceWrite = wsCalls.length;
  writeEffectiveBentoPrefs({ right_now_style: "bento" }, { hass: remoteHass, flush: true });
  writeEffectiveNavbarRoutes(["lights"], { hass: remoteHass, flush: true });
  assert.equal(wsCalls.length, wsCountBeforeDeviceWrite, "Device-only edits must not call frontend/set_user_data");
  assert.equal(readEffectiveBentoPrefs().right_now_style, "bento");
  assert.deepEqual(readEffectiveNavbarRoutes(), ["lights"]);

  // 3. Switching back to user scope restores synced account layout and flushes edits to frontend/set_user_data.
  setPrefsSyncScope("user", remoteHass);
  assert.equal(readEffectiveBentoPrefs().right_now_style, "compact");
  assert.deepEqual(readEffectiveNavbarRoutes(), ["media", "energy"]);
  writeEffectiveBentoPrefs({ right_now_style: "bento" }, { hass: remoteHass });
  await flushPendingUserDataSync(remoteHass);
  assert.ok(
    wsCalls.some((c) => c.type === "frontend/set_user_data" && c.value?.bento?.right_now_style === "bento"),
    "User-scoped writes must persist via frontend/set_user_data"
  );

  // 4. First-run migration: empty remote user_data seeds from existing localStorage customizations.
  resetDashboardPrefsSyncStateForTests();
  globalThis.window.localStorage.clear();
  writeEffectiveBentoPrefs({ explore_style: "compact" });
  const migrationCalls = [];
  await ensureDashboardPrefsSynced({
    user: { id: "user_new" },
    async callWS(msg) {
      migrationCalls.push(msg);
      if (msg.type === "frontend/get_user_data") {
        return { value: null };
      }
      return {};
    },
  });
  assert.ok(
    migrationCalls.some(
      (c) => c.type === "frontend/set_user_data" && c.value?.bento?.explore_style === "compact"
    ),
    "First sync with empty remote user_data must migrate existing local prefs up to HA user"
  );

  resetDashboardPrefsSyncStateForTests();
  globalThis.window.localStorage.clear();
});

test("security hybrid label discovery & #security popup: critical-only alerts, security/ignore_security labels, require_label, and popup output", async () => {
  const { getHouseSecurityCollections, getHouseAlertEntities } = await import(
    "../src/strategy/helpers/registries.js"
  );
  const { buildSecurityPopup } = await import("../src/strategy/builders/popups.js");

  const hass = {
    devices: {
      dev_noisy: { id: "dev_noisy", labels: ["ignore_security"], disabled_by: null },
      dev_custom: { id: "dev_custom", labels: ["security"], disabled_by: null },
      dev_weather: { id: "dev_weather", labels: [], disabled_by: null },
    },
    entities: {
      "lock.front": { entity_id: "lock.front", labels: [] },
      "alarm_control_panel.home": { entity_id: "alarm_control_panel.home", labels: [] },
      "binary_sensor.front_door": { entity_id: "binary_sensor.front_door", labels: [] },
      "binary_sensor.smoke_kitchen": { entity_id: "binary_sensor.smoke_kitchen", labels: [] },
      "binary_sensor.cabinet_door": { entity_id: "binary_sensor.cabinet_door", device_id: "dev_noisy", labels: [] },
      "binary_sensor.mailbox_vibration": { entity_id: "binary_sensor.mailbox_vibration", device_id: "dev_custom", labels: [] },
      "input_boolean.panic_mode": { entity_id: "input_boolean.panic_mode", labels: ["security"] },
      "weather.home": { entity_id: "weather.home", device_id: "dev_weather", platform: "dynamic_weather", labels: [] },
      "binary_sensor.home_weather_warning": {
        entity_id: "binary_sensor.home_weather_warning",
        device_id: "dev_weather",
        platform: "dynamic_weather",
        translation_key: "weather_warning",
        labels: [],
      },
      "binary_sensor.meteoalarm_region": {
        entity_id: "binary_sensor.meteoalarm_region",
        platform: "meteoalarm",
        labels: [],
      },
    },
    states: {
      "lock.front": { state: "locked", attributes: {} },
      "alarm_control_panel.home": { state: "disarmed", attributes: {} },
      "binary_sensor.front_door": { state: "on", attributes: { device_class: "door" } },
      "binary_sensor.smoke_kitchen": { state: "off", attributes: { device_class: "smoke" } },
      "binary_sensor.cabinet_door": { state: "on", attributes: { device_class: "door" } },
      "binary_sensor.mailbox_vibration": { state: "off", attributes: { device_class: "vibration" } },
      "input_boolean.panic_mode": { state: "off", attributes: {} },
      "weather.home": { state: "cloudy", attributes: {} },
      "binary_sensor.home_weather_warning": { state: "on", attributes: { device_class: "safety" } },
      "binary_sensor.meteoalarm_region": { state: "on", attributes: { device_class: "safety" } },
    },
  };

  // Default hybrid mode: doors separated from critical alerts, weather warnings auto-excluded, ignore_security excluded (inherited from device), security label force-included.
  const defaultSec = getHouseSecurityCollections(hass, {});
  assert.deepEqual(defaultSec.locks, ["lock.front"]);
  assert.deepEqual(defaultSec.alarms, ["alarm_control_panel.home"]);
  assert.deepEqual(defaultSec.doorsWindows, ["binary_sensor.front_door"], "Noisy cabinet_door with ignore_security device label must be excluded");
  assert.deepEqual(defaultSec.alerts, ["binary_sensor.smoke_kitchen"], "Critical alerts must include smoke and exclude everyday doors and weather warnings");
  assert.deepEqual(getHouseAlertEntities(hass, {}), ["binary_sensor.smoke_kitchen"]);
  assert.ok(
    defaultSec.extraEntities.includes("binary_sensor.mailbox_vibration") &&
      defaultSec.extraEntities.includes("input_boolean.panic_mode"),
    "Entities or devices labeled 'security' must be force-included in extraEntities"
  );

  // Strict opt-in mode (`require_label: true`): only explicitly labeled/included entities are returned.
  const optInSec = getHouseSecurityCollections(hass, { security: { require_label: true } });
  assert.deepEqual(optInSec.locks, []);
  assert.deepEqual(optInSec.doorsWindows, []);
  assert.deepEqual(optInSec.alerts, []);
  assert.deepEqual(optInSec.extraEntities, ["binary_sensor.mailbox_vibration", "input_boolean.panic_mode"]);

  // Unified #security popup includes alarm panel, mj-activity-card perimeter, and header link to full Security view.
  const popupCard = buildSecurityPopup(hass, { navigation: { use_popups: true } }, "da", defaultSec);
  assert.equal(popupCard?.type, "custom:mj-popup-card");
  assert.equal(popupCard?.hash, "#security");
  assert.equal(popupCard?.sub_buttons?.[0]?.tap_action?.navigation_path, "security");
  assert.ok(popupCard?.cards?.some((c) => c.type === "alarm-panel" && c.entity === "alarm_control_panel.home"));
  const activityCard = popupCard?.cards?.find((c) => c.type === "custom:mj-activity-card");
  assert.equal(activityCard?.mode, "perimeter");
  assert.ok(
    activityCard?.entities?.includes("lock.front") &&
      activityCard?.entities?.includes("binary_sensor.front_door") &&
      activityCard?.entities?.includes("binary_sensor.smoke_kitchen") &&
      activityCard?.entities?.includes("binary_sensor.mailbox_vibration")
  );

  // countGroupedUnavailableItems collapses multi-entity offline devices to 1 while counting standalone entities individually.
  const { countGroupedUnavailableItems } = await import("../src/strategy/helpers/system_health.js");
  const groupedCount = countGroupedUnavailableItems(
    {
      entities: {
        "sensor.cam_a": { device_id: "dev_cam" },
        "sensor.cam_b": { device_id: "dev_cam" },
        "binary_sensor.cam_c": { device_id: "dev_cam" },
        "sensor.standalone_1": {},
      },
    },
    ["sensor.cam_a", "sensor.cam_b", "binary_sensor.cam_c", "sensor.standalone_1"]
  );
  assert.equal(groupedCount, 2, "3 entities on 1 offline device + 1 standalone entity must count as 2");
});

test("bento_editor: resolveVerticalListDropTargetIndex prevents ping-pong oscillation and touch drag thresholds protect scrolling", async () => {
  const {
    HANDLE_DRAG_START_DISTANCE_PX,
    MOUSE_DRAG_START_DISTANCE_PX,
    TOUCH_DRAG_HOLD_DELAY_MS,
    TOUCH_HOLD_CANCEL_DISTANCE_PX,
    resolveVerticalListDropTargetIndex,
  } = await import("../src/cards/shared/bento_editor.js");

  // Touch drag thresholds: deliberate hold delay + tight scroll-cancellation slop.
  assert.ok(
    TOUCH_DRAG_HOLD_DELAY_MS >= 400 && TOUCH_DRAG_HOLD_DELAY_MS <= 600,
    "Touch long-press drag delay should be >= 400ms so normal scrolling never triggers accidental drag"
  );
  assert.ok(
    TOUCH_HOLD_CANCEL_DISTANCE_PX >= 5 && TOUCH_HOLD_CANCEL_DISTANCE_PX <= 10,
    "Touch hold cancellation threshold should quickly abort when a user starts scrolling"
  );
  assert.ok(HANDLE_DRAG_START_DISTANCE_PX >= 3 && MOUSE_DRAG_START_DISTANCE_PX >= 5);

  // Uniform 54px rows with 6px gap: [0..54] (mid 27), [60..114] (mid 87), [120..174] (mid 147), [180..234] (mid 207).
  const uniformSlots = [
    { top: 0, bottom: 54 },
    { top: 60, bottom: 114 },
    { top: 120, bottom: 174 },
    { top: 180, bottom: 234 },
  ];

  // Dragging item 0 downward does not swap before crossing slot 1's midpoint (87).
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 0, 86), 0);
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 0, 87), 0);
  // Crossing slot 1's midpoint swaps to index 1.
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 0, 88), 1);

  // Immediately after swapping to index 1, keeping the finger at 88 (or jittering +/- 20px)
  // MUST stay at index 1 with zero ping-pong back to 0 or forward to 2.
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 1, 88), 1);
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 1, 68), 1);
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 1, 108), 1);
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 1, 28), 1);
  // Moving all the way back above slot 0's midpoint (27) cleanly swaps back up to index 0.
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 1, 26), 0);

  // Fast downward sweep jumps directly to the final crossed row.
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 0, 220), 3);
  assert.equal(resolveVerticalListDropTargetIndex(uniformSlots, 3, 10), 0);

  // Variable-height rows: short item 0 [0..54] dragged past tall item 1 [60..140] (mid 100).
  const variableBefore = [
    { top: 0, bottom: 54 },
    { top: 60, bottom: 140 },
  ];
  assert.equal(resolveVerticalListDropTargetIndex(variableBefore, 0, 99), 0);
  assert.equal(resolveVerticalListDropTargetIndex(variableBefore, 0, 101), 1);
  // After swap: tall item is now [0..80] (mid 40), short dragged item is [86..140] (mid 113).
  const variableAfter = [
    { top: 0, bottom: 80 },
    { top: 86, bottom: 140 },
  ];
  assert.equal(
    resolveVerticalListDropTargetIndex(variableAfter, 1, 101),
    1,
    "Variable-height rows must remain stable immediately after swap without bouncing back"
  );

  // Edge cases: single item or invalid index returns draggedIndex unchanged.
  assert.equal(resolveVerticalListDropTargetIndex([{ top: 0, bottom: 54 }], 0, 200), 0);
  assert.equal(resolveVerticalListDropTargetIndex([], 0, 50), 0);
});

test("edge-swipe guard & consumeHistoryEntryWithBack: blocks screen-edge touch drags and suppresses programmatic popstate", async () => {
  const {
    TOUCH_EDGE_SWIPE_GUARD_PX,
    TOUCH_HANDLE_EDGE_GUARD_PX,
    isTouchInViewportEdgeZone,
  } = await import("../src/cards/shared/bento_editor.js");
  const { consumeHistoryEntryWithBack } = await import("../src/cards/shared/ui_helpers.js");

  assert.ok(TOUCH_EDGE_SWIPE_GUARD_PX >= 24 && TOUCH_EDGE_SWIPE_GUARD_PX <= 36);
  assert.ok(TOUCH_HANDLE_EDGE_GUARD_PX >= 16 && TOUCH_HANDLE_EDGE_GUARD_PX <= TOUCH_EDGE_SWIPE_GUARD_PX);

  // Left and right viewport edges on a 390px mobile screen must be protected for OS edge back-swipe.
  assert.equal(isTouchInViewportEdgeZone(0, 390), true);
  assert.equal(isTouchInViewportEdgeZone(24, 390), true);
  assert.equal(isTouchInViewportEdgeZone(28, 390), true);
  assert.equal(isTouchInViewportEdgeZone(29, 390), false);
  assert.equal(isTouchInViewportEdgeZone(195, 390), false);
  assert.equal(isTouchInViewportEdgeZone(361, 390), false);
  assert.equal(isTouchInViewportEdgeZone(362, 390), true);
  assert.equal(isTouchInViewportEdgeZone(390, 390), true);

  // Narrower handle inset still protects extreme edges while allowing grips near the card margin.
  assert.equal(isTouchInViewportEdgeZone(18, 390, TOUCH_HANDLE_EDGE_GUARD_PX), true);
  assert.equal(isTouchInViewportEdgeZone(24, 390, TOUCH_HANDLE_EDGE_GUARD_PX), false);
  assert.equal(isTouchInViewportEdgeZone(372, 390, TOUCH_HANDLE_EDGE_GUARD_PX), true);

  // Invalid or ultra-narrow widths fail open safely.
  assert.equal(isTouchInViewportEdgeZone(Number.NaN, 390), false);
  assert.equal(isTouchInViewportEdgeZone(10, 40), false);

  // consumeHistoryEntryWithBack suppresses the resulting popstate and invokes onAfterPop.
  let backCalls = 0;
  let afterPopCalls = 0;
  let suppressedEvent = false;
  const originalWindow = globalThis.window;
  const listeners = new Map();
  globalThis.window = {
    history: {
      back() {
        backCalls += 1;
        const popListeners = [...(listeners.get("popstate") || [])];
        for (const fn of popListeners) {
          fn({
            stopImmediatePropagation() {
              suppressedEvent = true;
            },
          });
        }
      },
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };
  try {
    consumeHistoryEntryWithBack({
      onAfterPop: () => {
        afterPopCalls += 1;
      },
    });
    assert.equal(backCalls, 1);
    assert.equal(suppressedEvent, true);
    assert.equal(afterPopCalls, 1);
    assert.equal(listeners.get("popstate")?.size || 0, 0, "popstate suppressor must clean up after firing");
  } finally {
    globalThis.window = originalWindow;
  }
});

test("bento 2D dense packing: supports off/smart/strict modes, 2-col & 4-col tablet layouts, and per-scope packing preferences", async () => {
  const {
    balanceBentoGridSizes,
    normalizeBentoPackingMode,
    simulateDenseBentoPlacement,
  } = await import("../src/cards/shared/bento_widgets.js");
  const {
    resetBentoPrefs,
    resolveEffectiveExplorePrefs,
    resolveEffectiveRightNowPrefs,
    writeBentoPrefs,
  } = await import("../src/cards/shared/right_now_customizer.js");

  // 1. Mode normalization.
  assert.equal(normalizeBentoPackingMode("off"), "off");
  assert.equal(normalizeBentoPackingMode("SMART"), "smart");
  assert.equal(normalizeBentoPackingMode("strict"), "strict");
  assert.equal(normalizeBentoPackingMode("unknown"), "smart");
  assert.equal(normalizeBentoPackingMode("", "off"), "off");

  // 2. packingMode: "off" leaves all sizes untouched.
  const offItems = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: false },
    { kind: "indoor_climate", bentoSize: "1x1", isUserSized: false },
  ];
  balanceBentoGridSizes(offItems, { columns: 2, packingMode: "off" });
  assert.deepEqual(
    offItems.map((i) => i.bentoSize),
    ["1x2", "1x1"]
  );

  // 3. 2-column "smart" mode: closes holes for any Auto 1x2 tile (not only energy_price) and pulls up later tiles.
  const loneLights = [{ kind: "active_lights", bentoSize: "1x2", isUserSized: false }];
  balanceBentoGridSizes(loneLights, { columns: 2, packingMode: "smart" });
  assert.equal(loneLights[0].bentoSize, "2x2");
  assert.equal(simulateDenseBentoPlacement(loneLights, 2).holes.length, 0);

  const midGridPullUp = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: false },
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
    { kind: "indoor_climate", bentoSize: "1x1", isUserSized: false },
  ];
  balanceBentoGridSizes(midGridPullUp, { columns: 2, packingMode: "smart" });
  assert.equal(midGridPullUp[2].bentoSize, "1x2");
  assert.equal(simulateDenseBentoPlacement(midGridPullUp, 2).holes.length, 0);

  // 4. 2-column "smart" respects user-locked tiles, while "strict" closes all remaining gaps.
  const lockedSmart = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: true },
    { kind: "indoor_climate", bentoSize: "1x1", isUserSized: true },
  ];
  balanceBentoGridSizes(lockedSmart, { columns: 2, packingMode: "smart" });
  assert.deepEqual(
    lockedSmart.map((i) => i.bentoSize),
    ["1x2", "1x1"],
    "smart mode must never alter user-locked tiles"
  );

  const lockedStrict = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: true },
    { kind: "indoor_climate", bentoSize: "1x1", isUserSized: true },
  ];
  balanceBentoGridSizes(lockedStrict, { columns: 2, packingMode: "strict" });
  assert.deepEqual(
    lockedStrict.map((i) => i.bentoSize),
    ["1x2", "1x2"],
    "strict mode must close gaps even when adjacent tiles are user-locked"
  );
  assert.equal(simulateDenseBentoPlacement(lockedStrict, 2).holes.length, 0);

  // 5. 4-column tablet layouts converge to 0 holes cleanly.
  const tabletHeroPlusWide = [
    { kind: "active_media", bentoSize: "2x2", isUserSized: false },
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
  ];
  balanceBentoGridSizes(tabletHeroPlusWide, { columns: 4, packingMode: "smart" });
  assert.equal(tabletHeroPlusWide[1].bentoSize, "2x2");
  assert.equal(simulateDenseBentoPlacement(tabletHeroPlusWide, 4).holes.length, 0);

  const tabletTrailingWide = [
    { kind: "active_media", bentoSize: "2x2", isUserSized: false },
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
    { kind: "covers", bentoSize: "2x1", isUserSized: false },
    { kind: "rain_now", bentoSize: "2x1", isUserSized: false },
  ];
  balanceBentoGridSizes(tabletTrailingWide, { columns: 4, packingMode: "smart" });
  assert.equal(tabletTrailingWide[3].bentoFullRow, true, "Dangling 2x1 on 4-col tablet must span full row");
  assert.equal(simulateDenseBentoPlacement(tabletTrailingWide, 4).holes.length, 0);

  const tabletThreeCompact = [
    { kind: "a", bentoSize: "1x1", isUserSized: false },
    { kind: "b", bentoSize: "1x1", isUserSized: false },
    { kind: "c", bentoSize: "1x1", isUserSized: false },
  ];
  balanceBentoGridSizes(tabletThreeCompact, { columns: 4, packingMode: "smart" });
  assert.equal(tabletThreeCompact[2].bentoSize, "2x1");
  assert.equal(simulateDenseBentoPlacement(tabletThreeCompact, 4).holes.length, 0);

  const tabletMixed = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: false },
    { kind: "indoor_climate", bentoSize: "1x1", isUserSized: false },
    { kind: "covers", bentoSize: "2x1", isUserSized: false },
  ];
  balanceBentoGridSizes(tabletMixed, { columns: 4, packingMode: "smart" });
  assert.equal(simulateDenseBentoPlacement(tabletMixed, 4).holes.length, 0);

  const tabletSingleCompact = [{ kind: "indoor_climate", bentoSize: "1x1", isUserSized: false }];
  balanceBentoGridSizes(tabletSingleCompact, { columns: 4, packingMode: "smart" });
  assert.equal(tabletSingleCompact[0].bentoSize, "2x1");
  assert.equal(tabletSingleCompact[0].bentoFullRow, true);
  assert.equal(simulateDenseBentoPlacement(tabletSingleCompact, 4).holes.length, 0);

  // 6. Per-scope packing preference resolution & reset isolation.
  const originalWindow = globalThis.window;
  const memStore = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v)),
      removeItem: (k) => memStore.delete(k),
    },
    dispatchEvent: () => true,
  };
  try {
    assert.equal(resolveEffectiveRightNowPrefs({}).packing, "smart");
    assert.equal(resolveEffectiveRightNowPrefs({ packing: "off" }).packing, "off");
    assert.equal(resolveEffectiveExplorePrefs({ explore_packing: "strict" }).explorePacking, "strict");

    writeBentoPrefs({ right_now_packing: "strict", explore_packing: "off" });
    assert.equal(resolveEffectiveRightNowPrefs({ packing: "smart" }).packing, "strict");
    assert.equal(resolveEffectiveExplorePrefs({ explore_packing: "smart" }).explorePacking, "off");
    assert.equal(resolveEffectiveRightNowPrefs({}).hasDeviceOverrides, true);

    resetBentoPrefs("right_now");
    assert.equal(resolveEffectiveRightNowPrefs({}).packing, "smart");
    assert.equal(
      resolveEffectiveExplorePrefs({}).explorePacking,
      "off",
      "Resetting Right now must preserve Explore packing preference"
    );
    resetBentoPrefs("explore");
    assert.equal(resolveEffectiveExplorePrefs({}).explorePacking, "smart");
  } finally {
    globalThis.window = originalWindow;
  }
});

test("v2.0.0: unified evaluateSystemAttentionSnapshot, v2 card pref sync, weather astronomy, and shared UI helpers", async () => {
  const { evaluateSystemAttentionSnapshot } = await import("../src/strategy/helpers/system_health.js");
  const {
    ensureDashboardPrefsSynced,
    readEffectiveCardPref,
    resetDashboardPrefsSyncStateForTests,
    setPrefsSyncScope,
    writeEffectiveCardPref,
  } = await import("../src/cards/shared/dashboard_prefs_sync.js");
  const {
    buildMoonDiscSvg,
    computeFeelsLikeCelsius,
    computeMoonAstronomy,
    computeSolarInfoForCoordinates,
    formatCompassDirection,
  } = await import("../src/cards/shared/weather_astronomy.js");
  const {
    colorDistance,
    isArtworkUrlFailed,
    kelvinToRgb,
    markArtworkUrlFailed,
    normalizeComparableText,
  } = await import("../src/cards/shared/ui_helpers.js");

  // 1. evaluateSystemAttentionSnapshot memoizes per hass.states and respects vehicle battery exclusion.
  const oldIso = new Date(Date.now() - 40 * 60 * 1000).toISOString();
  const mockHass = {
    areas: { living: { area_id: "living", name: "Living room" } },
    devices: {
      dev_car: { id: "dev_car", name: "EV", labels: ["vehicle"] },
      dev_sensor: { id: "dev_sensor", name: "Door sensor", area_id: "living", labels: [] },
    },
    entities: {
      "sensor.car_battery": { entity_id: "sensor.car_battery", device_id: "dev_car" },
      "sensor.door_battery": { entity_id: "sensor.door_battery", device_id: "dev_sensor" },
      "update.core": { entity_id: "update.core" },
      "sensor.offline_a": { entity_id: "sensor.offline_a", device_id: "dev_sensor" },
      "sensor.offline_b": { entity_id: "sensor.offline_b", device_id: "dev_sensor" },
    },
    states: {
      "sensor.car_battery": { state: "12", attributes: { device_class: "battery" } },
      "sensor.door_battery": { state: "15", attributes: { device_class: "battery" } },
      "update.core": { state: "on", attributes: { friendly_name: "Core update" } },
      "sensor.offline_a": { state: "unavailable", last_changed: oldIso, attributes: {} },
      "sensor.offline_b": { state: "unavailable", last_changed: oldIso, attributes: {} },
    },
  };
  const cfg = {
    low_battery_threshold: 20,
    unavailable_min_minutes: 15,
    vehicle_label: "vehicle",
    ignore_vehicle_unavailable: true,
  };
  const snap1 = evaluateSystemAttentionSnapshot(mockHass, cfg);
  const snap2 = evaluateSystemAttentionSnapshot(mockHass, cfg);
  assert.equal(snap1, snap2, "Repeated calls with identical hass.states and config must return memoized snapshot");
  assert.equal(snap1.lowBatteryCount, 1, "Vehicle battery must be excluded from house low battery count");
  assert.equal(snap1.pendingUpdatesCount, 1);
  assert.equal(snap1.unavailableCount, 1, "Two offline entities on the same device must group to count 1");
  assert.equal(snap1.hasAttention, true);

  // 2. dashboard_prefs_sync v2 syncs card preferences and isolates device-only scope.
  const originalWindow = globalThis.window;
  const memStore = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v)),
      removeItem: (k) => memStore.delete(k),
    },
    dispatchEvent: () => true,
  };
  try {
    resetDashboardPrefsSyncStateForTests();
    const wsCalls = [];
    const syncHass = {
      user: { id: "user_v2" },
      callWS: async (msg) => {
        wsCalls.push(msg);
        if (msg.type === "frontend/get_user_data") {
          return {
            value: {
              version: 2,
              bento: {},
              navbar_routes: null,
              preferences: { music_library_view: "list", todo_selected_list: "todo.shopping" },
            },
          };
        }
        return {};
      },
    };
    await ensureDashboardPrefsSynced(syncHass);
    assert.equal(readEffectiveCardPref("music_library_view"), "list");
    assert.equal(readEffectiveCardPref("todo_selected_list"), "todo.shopping");

    writeEffectiveCardPref("music_speaker_order", ["media_player.kitchen", "media_player.living"], {
      hass: syncHass,
      flush: true,
    });
    const setCall = wsCalls.find((c) => c.type === "frontend/set_user_data");
    assert.equal(setCall?.value?.version, 2);
    assert.deepEqual(setCall?.value?.preferences?.music_speaker_order, [
      "media_player.kitchen",
      "media_player.living",
    ]);

    setPrefsSyncScope("device", syncHass);
    writeEffectiveCardPref("music_library_view", "grid", { hass: syncHass, flush: true });
    assert.equal(readEffectiveCardPref("music_library_view"), "grid");
    setPrefsSyncScope("user", syncHass);
    assert.equal(readEffectiveCardPref("music_library_view"), "list");
  } finally {
    resetDashboardPrefsSyncStateForTests();
    globalThis.window = originalWindow;
  }

  // 3. weather_astronomy pure math helpers.
  const moon = computeMoonAstronomy(new Date("2026-06-15T12:00:00Z"));
  assert.ok(moon.illuminationPercent >= 0 && moon.illuminationPercent <= 100);
  assert.ok(moon.nextFullMoon instanceof Date && !Number.isNaN(moon.nextFullMoon.getTime()));
  assert.ok(buildMoonDiscSvg(0.5, 48, false).includes("<svg"));
  assert.ok(computeFeelsLikeCelsius(0, 20, "km/h", 60) < 0, "Wind chill must feel colder than 0 C");
  assert.ok(computeFeelsLikeCelsius(32, 5, "km/h", 70) > 32, "Heat index must feel hotter than 32 C");
  const solar = computeSolarInfoForCoordinates(55.6761, 12.5683, new Date("2026-06-21T10:00:00Z"));
  assert.ok(solar.daylightMinutes > 900, "Copenhagen midsummer daylight must exceed 15 hours");
  assert.equal(formatCompassDirection(45, "da"), "NØ");
  assert.equal(formatCompassDirection(45, "en"), "NE");

  // 4. Shared UI helpers (kelvinToRgb, artwork failure cache, text normalizer).
  const warmRgb = kelvinToRgb(2700);
  const coolRgb = kelvinToRgb(6500);
  assert.ok(colorDistance(warmRgb, coolRgb) > 50);
  markArtworkUrlFailed("https://example.invalid/art.jpg");
  assert.equal(isArtworkUrlFailed("https://example.invalid/art.jpg"), true);
  assert.equal(normalizeComparableText("Stue-TV (HDMI 1)!"), "stuetvhdmi1");
});

test("v2.1.0: custom_entities search, multi-facet filters, active rules, and domain defaults", async () => {
  const {
    buildCustomEntityKey,
    evaluateCustomEntityActive,
    extractCustomEntityId,
    formatCustomEntityState,
    isCustomEntityKey,
    normalizeCustomEntityList,
    queryCustomEntityCandidates,
    resolveCustomEntityAction,
    resolveCustomEntityDefaults,
  } = await import("../src/cards/shared/custom_entities.js");

  // 1. Namespace & normalization
  assert.equal(buildCustomEntityKey("switch.guest_wifi"), "custom:switch.guest_wifi");
  assert.equal(isCustomEntityKey("custom:switch.guest_wifi"), true);
  assert.equal(isCustomEntityKey("active_lights"), false);
  assert.equal(extractCustomEntityId("custom:switch.guest_wifi"), "switch.guest_wifi");

  const normalized = normalizeCustomEntityList([
    { entity_id: "switch.guest_wifi", color: "green", visibility: "when_active" },
    { entity_id: "switch.guest_wifi", color: "red" }, // duplicate should be dropped
    { entity_id: "invalid" }, // invalid entity id dropped
  ]);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].color, "green");
  assert.equal(normalized[0].visibility, "when_active");

  // 2. Mock Home Assistant state + registries
  const mockHass = {
    floors: {
      ground: { floor_id: "ground", name: "Ground floor", level: 0 },
    },
    areas: {
      kitchen: { area_id: "kitchen", name: "Kitchen", floor_id: "ground" },
      utility: { area_id: "utility", name: "Utility", floor_id: "ground" },
    },
    labels: {
      appliances: { label_id: "appliances", name: "Appliances" },
    },
    devices: {
      dev_washer: { id: "dev_washer", name: "Washer", area_id: "utility", labels: ["appliances"] },
      dev_plug: { id: "dev_plug", name: "Coffee plug", parent_device_id: "dev_washer" },
    },
    entities: {
      "sensor.washer_state": { entity_id: "sensor.washer_state", device_id: "dev_washer" },
      "sensor.washer_power": { entity_id: "sensor.washer_power", device_id: "dev_washer" },
      "switch.guest_wifi": { entity_id: "switch.guest_wifi", area_id: "kitchen", labels: [] },
      "script.goodnight": { entity_id: "script.goodnight" },
      "sensor.hidden_diag": {
        entity_id: "sensor.hidden_diag",
        area_id: "utility",
        entity_category: "diagnostic",
      },
      "sensor.offline_temp": { entity_id: "sensor.offline_temp", area_id: "kitchen" },
    },
    states: {
      "sensor.washer_state": { state: "running", attributes: { friendly_name: "Washer status" } },
      "sensor.washer_power": {
        state: "850",
        attributes: { friendly_name: "Washer power", unit_of_measurement: "W", device_class: "power" },
      },
      "switch.guest_wifi": { state: "off", attributes: { friendly_name: "Guest Wi-Fi" } },
      "script.goodnight": { state: "off", attributes: { friendly_name: "Goodnight" } },
      "sensor.hidden_diag": { state: "ok", attributes: { friendly_name: "Washer RSSI" } },
      "sensor.offline_temp": { state: "unavailable", attributes: { friendly_name: "Offline sensor" } },
    },
  };

  // 3. Active evaluation (smart + explicit sensor rules)
  assert.equal(
    evaluateCustomEntityActive(mockHass, { entity_id: "sensor.washer_state", rule_operator: "smart" }),
    true
  );
  assert.equal(
    evaluateCustomEntityActive(mockHass, { entity_id: "switch.guest_wifi", rule_operator: "smart" }),
    false
  );
  assert.equal(
    evaluateCustomEntityActive(mockHass, {
      entity_id: "sensor.washer_power",
      rule_operator: "above",
      rule_value: "500",
    }),
    true
  );
  assert.equal(
    evaluateCustomEntityActive(mockHass, {
      entity_id: "sensor.washer_power",
      rule_operator: "below",
      rule_value: "500",
    }),
    false
  );
  assert.equal(
    evaluateCustomEntityActive(mockHass, {
      entity_id: "sensor.washer_state",
      rule_operator: "equals",
      rule_value: "running",
    }),
    true
  );

  // 4. Actions & state formatting
  assert.equal(
    resolveCustomEntityAction(mockHass, { entity_id: "switch.guest_wifi", tap_action: "smart" }).kind,
    "toggle"
  );
  assert.equal(
    resolveCustomEntityAction(mockHass, { entity_id: "script.goodnight", tap_action: "smart" }).kind,
    "run"
  );
  assert.equal(
    resolveCustomEntityAction(mockHass, { entity_id: "sensor.washer_power", tap_action: "smart" }).kind,
    "more_info"
  );
  assert.equal(formatCustomEntityState(mockHass, "sensor.washer_power", "da"), "850 W");
  assert.equal(formatCustomEntityState(mockHass, "switch.guest_wifi", "da"), "Fra");
  assert.equal(resolveCustomEntityDefaults(mockHass, "sensor.washer_power").icon, "mdi:flash");

  // 5. Multi-facet search & quality filtering
  const defaultQuery = queryCustomEntityCandidates(
    mockHass,
    {},
    { existingEntityIds: ["switch.guest_wifi"], language: "en" }
  );
  assert.equal(
    defaultQuery.items.some((i) => i.entityId === "sensor.hidden_diag"),
    false,
    "Diagnostic entities must be hidden by default"
  );
  assert.equal(
    defaultQuery.items.some((i) => i.entityId === "sensor.offline_temp"),
    false,
    "Unavailable entities must be hidden by default"
  );
  assert.equal(
    defaultQuery.items.find((i) => i.entityId === "switch.guest_wifi")?.isAlreadyAdded,
    true
  );

  const withHidden = queryCustomEntityCandidates(
    mockHass,
    { includeHiddenOrDiagnostic: true },
    { language: "en" }
  );
  assert.equal(
    withHidden.items.some((i) => i.entityId === "sensor.hidden_diag"),
    true,
    "Enabling includeHiddenOrDiagnostic must surface diagnostic entities"
  );

  const byLabel = queryCustomEntityCandidates(mockHass, { labelId: "appliances" });
  assert.deepEqual(
    byLabel.items.map((i) => i.entityId).sort(),
    ["sensor.washer_power", "sensor.washer_state"]
  );

  const byFloor = queryCustomEntityCandidates(mockHass, { areaId: "floor:ground", domainGroup: "switch" });
  assert.deepEqual(
    byFloor.items.map((i) => i.entityId),
    ["switch.guest_wifi"]
  );

  const byStateToken = queryCustomEntityCandidates(mockHass, { query: "utility running" });
  assert.deepEqual(
    byStateToken.items.map((i) => i.entityId),
    ["sensor.washer_state"]
  );
});

test("v2.2.0: WeakMap caching (discoverDynamicAreas, system_health), dialog_host, and admin boundary helpers", async () => {
  const { discoverDynamicAreas } = await import("../src/strategy/helpers/integrations.js");
  const {
    canViewSystemAdmin,
    isHassAdminUser,
    evaluateSystemAttentionSnapshot,
  } = await import("../src/strategy/helpers/system_health.js");
  const {
    createAdaptiveDialogSession,
    observeHomeAssistantUpdates,
  } = await import("../src/cards/shared/dialog_host.js");
  const {
    supportsLightColorTemp,
    supportsClimateTargetHumidity,
  } = await import("../src/strategy/helpers/capabilities.js");
  const {
    getSharedWeatherForecastEntry,
    setSharedWeatherForecastEntry,
    deleteSharedWeatherForecastEntry,
  } = await import("../src/strategy/helpers/weather.js");

  // 1. Admin boundary helpers: default-on admin_only, explicit non-admin restriction, and opt-out override.
  assert.equal(isHassAdminUser({ user: { is_admin: true } }), true);
  assert.equal(isHassAdminUser({ user: { is_admin: false } }), false);
  assert.equal(isHassAdminUser({}), true, "Legacy mocks without hass.user default to admin");
  assert.equal(canViewSystemAdmin({ user: { is_admin: false } }, { system: { admin_only: true } }), false);
  assert.equal(canViewSystemAdmin({ user: { is_admin: false } }, { admin_only: true }), false);
  assert.equal(canViewSystemAdmin({ user: { is_admin: false } }, { system: { admin_only: false } }), true);
  assert.equal(canViewSystemAdmin({ user: { is_admin: true } }, { system: { admin_only: true } }), true);

  // 2. WeakMap caching for discoverDynamicAreas returns cached bundle and invalidates on in-place entity mutation.
  const entities = {
    "binary_sensor.living_presence": {
      entity_id: "binary_sensor.living_presence",
      platform: "dynamic_areas",
      area_id: "living",
      device_id: "dev_da_living",
    },
  };
  const states = {
    "binary_sensor.living_presence": { state: "on", attributes: { friendly_name: "Living presence" } },
  };
  const cachedHass = {
    areas: { living: { area_id: "living", name: "Living room" } },
    devices: { dev_da_living: { id: "dev_da_living", name: "Living room" } },
    entities,
    states,
  };
  const firstDiscovery = discoverDynamicAreas(cachedHass);
  const secondDiscovery = discoverDynamicAreas(cachedHass);
  assert.strictEqual(firstDiscovery, secondDiscovery, "Repeated discoverDynamicAreas calls must hit WeakMap cache");
  entities["light.living_group"] = {
    entity_id: "light.living_group",
    platform: "dynamic_areas",
    area_id: "living",
    device_id: "dev_da_living",
  };
  states["light.living_group"] = { state: "off", attributes: { friendly_name: "Living lights" } };
  const afterMutation = discoverDynamicAreas(cachedHass);
  assert.notStrictEqual(afterMutation, firstDiscovery, "In-place hass.entities mutation must invalidate WeakMap cache");

  // 3. Shared weather forecast cache read/write/delete.
  const cacheEntity = "weather.test_v220";
  setSharedWeatherForecastEntry(cacheEntity, { hourly: [{ temperature: 18 }], fetchedAt: Date.now() });
  assert.equal(getSharedWeatherForecastEntry(cacheEntity)?.hourly?.[0]?.temperature, 18);
  deleteSharedWeatherForecastEntry(cacheEntity);
  assert.equal(getSharedWeatherForecastEntry(cacheEntity), null);

  // 4. HA 2026.12 capability helpers (CCT light & climate target humidity).
  const capHass = {
    states: {
      "light.cct": { attributes: { supported_color_modes: ["color_temp"] } },
      "light.dim": { attributes: { supported_color_modes: ["brightness"] } },
      "climate.humid": { attributes: { supported_features: 4 } },
      "climate.temp": { attributes: { supported_features: 1 } },
    },
  };
  assert.equal(supportsLightColorTemp(capHass, "light.cct"), true);
  assert.equal(supportsLightColorTemp(capHass, "light.dim"), false);
  assert.equal(supportsClimateTargetHumidity(capHass, "climate.humid"), true);
  assert.equal(supportsClimateTargetHumidity(capHass, "climate.temp"), false);

  // 5. Shared dialog_host helpers: observeHomeAssistantUpdates and createAdaptiveDialogSession lifecycle.
  let observedCount = 0;
  const stopObs = observeHomeAssistantUpdates(() => {
    observedCount += 1;
  }, { intervalMs: 120 });
  assert.equal(typeof stopObs, "function");
  stopObs();
  assert.equal(observedCount, 0);

  let fallbackOpened = false;
  let fallbackClosed = false;
  let closedCount = 0;
  const session = createAdaptiveDialogSession({
    historyStateKey: "__testDialogSession",
    onFallbackOpen: () => {
      fallbackOpened = true;
    },
    onFallbackClose: () => {
      fallbackClosed = true;
    },
    onClosed: () => {
      closedCount += 1;
    },
  });
  session.open({ hass: {} });
  assert.equal(session.isOpen(), true);
  assert.equal(fallbackOpened, true);
  session.close({ animate: false, popHistory: false });
  assert.equal(session.isOpen(), false);
  assert.equal(fallbackClosed, true);
  assert.equal(closedCount, 1);

  // 6. System health snapshot stays resilient with empty hass.
  const snap = evaluateSystemAttentionSnapshot({ states: {}, entities: {}, devices: {}, areas: {} }, {});
  assert.equal(
    snap.updateEntries.length + snap.lowBatteryEntries.length + snap.unavailableEntries.length,
    0
  );
});

test("v2.3.0: classifyPageTransition direction awareness, scroll-restore fade downgrade, and card mount fade suppression", async () => {
  const {
    classifyPageTransition,
    isViewTransitionActive,
    normalizePathname,
  } = await import("../src/strategy/helpers/page_transitions.js");
  const { triggerCardMountFade } = await import("../src/cards/shared/ui_helpers.js");

  const routeUrls = [
    "/mj-home/home",
    "/mj-home/media",
    "/mj-home/energy",
    "/mj-home/vehicles",
    "/mj-home/more",
  ];
  const baseCtx = { enabled: true, basePath: "/mj-home", routeUrls };

  // 1. Top-level tab forward & backward transitions match navbar order.
  const fwd = classifyPageTransition("/mj-home/home", "/mj-home/energy", baseCtx);
  assert.equal(fwd.kind, "tab-forward");
  assert.ok(fwd.translateX > 0 && fwd.translateY === 0);

  const bwd = classifyPageTransition("/mj-home/more", "/mj-home/media", baseCtx);
  assert.equal(bwd.kind, "tab-backward");
  assert.ok(bwd.translateX < 0 && bwd.translateY === 0);

  // Base dashboard root matches home route cleanly.
  assert.equal(
    classifyPageTransition("/mj-home", "/mj-home/media", baseCtx).kind,
    "tab-forward"
  );

  // 2. Drill-in to room/subview vs. Back to parent (with scroll-restore pure-fade downgrade).
  const drillIn = classifyPageTransition("/mj-home/home", "/mj-home/room_living", baseCtx);
  assert.equal(drillIn.kind, "drill-in");
  assert.ok(drillIn.translateY > 0 && drillIn.translateX === 0);

  const backNormal = classifyPageTransition("/mj-home/room_living", "/mj-home/home", baseCtx);
  assert.equal(backNormal.kind, "back");
  assert.ok(backNormal.translateY < 0);

  const backRestoring = classifyPageTransition("/mj-home/room_living", "/mj-home/home", {
    ...baseCtx,
    isRestoringScroll: true,
  });
  assert.equal(backRestoring.kind, "back");
  assert.equal(backRestoring.translateY, 0, "Scroll restoration must downgrade back transition to pure opacity fade");

  const fromPopup = classifyPageTransition("/mj-home/home", "/mj-home/weather", {
    ...baseCtx,
    fromPopup: true,
  });
  assert.equal(fromPopup.kind, "popup-to-view");
  assert.equal(fromPopup.startOpacity, 0);
  assert.equal(fromPopup.translateX, 0);

  // 3. Guards: same path (including hash-only changes), disabled flag, and outside dashboard paths return none.
  assert.equal(classifyPageTransition("/mj-home/home#weather", "/mj-home/home", baseCtx).kind, "none");
  assert.equal(classifyPageTransition("/mj-home/home", "/mj-home/media", { ...baseCtx, enabled: false }).kind, "none");
  assert.equal(classifyPageTransition("/mj-home/more", "/config/dashboard", baseCtx).kind, "none");
  assert.equal(normalizePathname("/mj-home/home/?edit=1#weather"), "/mj-home/home");

  // 4. Active whole-view transition suppresses redundant per-card mount fade.
  const prevUntil = globalThis.window?.__mjHomeViewTransitionUntil;
  if (globalThis.window) {
    globalThis.window.__mjHomeViewTransitionUntil = Date.now() + 500;
    assert.equal(isViewTransitionActive(), true);
    const fakeCard = { classList: { add() {}, remove() {} } };
    assert.equal(
      triggerCardMountFade(fakeCard),
      false,
      "triggerCardMountFade must skip during an active view transition to avoid double-fading"
    );
    globalThis.window.__mjHomeViewTransitionUntil = prevUntil;
  }
});

test("v2.6.0: cold-start >3 min paused media suppression, bidirectional gap-free Bento packing, and entity history sparkline downsampling", async () => {
  const { balanceBentoGridSizes, simulateDenseBentoPlacement } = await import(
    "../src/cards/shared/bento_widgets.js"
  );
  const { buildSparklineSeriesFromHistory } = await import(
    "../src/strategy/helpers/entity_history.js"
  );

  const nowMs = Date.UTC(2026, 11, 30, 21, 0, 0);

  // 1. Cold-start paused media > 3 min old must never surface even if a stale pause record exists.
  const staleSpeaker = "media_player.cold_start_stale_speaker";
  clearPlayerActivityHistory(staleSpeaker);
  const staleResult = evaluatePausedOrIdlePlayer({
    entityId: staleSpeaker,
    stateObject: {
      state: "paused",
      last_changed: new Date(nowMs - PAUSED_GRACE_MS - 60_000).toISOString(),
      attributes: {
        media_title: "Podcast Episode",
        media_artist: "Host",
        media_position: 300,
        media_duration: 3600,
        media_position_updated_at: new Date(nowMs - PAUSED_GRACE_MS - 60_000).toISOString(),
      },
    },
    isTv: false,
    isIdleState: false,
    isTvPassthrough: false,
    mediaTitle: "Podcast Episode",
    mediaArtist: "Host",
    mediaDuration: 3600,
    nowMs,
  });
  assert.equal(staleResult.isActive, false, "Paused media older than 3 minutes on cold start must be hidden");

  // 2. Cold-start paused speaker with volatile media_position_updated_at refresh on reconnect must stay suppressed.
  const reconnectSpeaker = "media_player.cold_start_reconnect_speaker";
  clearPlayerActivityHistory(reconnectSpeaker);
  evaluatePausedOrIdlePlayer({
    entityId: reconnectSpeaker,
    stateObject: {
      state: "paused",
      last_changed: new Date(nowMs - 10 * 60_000).toISOString(),
      attributes: {
        media_title: "Old Song",
        media_artist: "Artist",
        media_position: 42,
        media_duration: 240,
        media_position_updated_at: new Date(nowMs - 10 * 60_000).toISOString(),
      },
    },
    isTv: false,
    isIdleState: false,
    isTvPassthrough: false,
    mediaTitle: "Old Song",
    mediaArtist: "Artist",
    mediaDuration: 240,
    nowMs,
  });
  const afterReconnect = evaluatePausedOrIdlePlayer({
    entityId: reconnectSpeaker,
    stateObject: {
      state: "paused",
      last_changed: new Date(nowMs - 20_000).toISOString(),
      attributes: {
        media_title: "Old Song",
        media_artist: "Artist",
        media_position: 42,
        media_duration: 240,
        media_position_updated_at: new Date(nowMs - 15_000).toISOString(),
      },
    },
    isTv: false,
    isIdleState: false,
    isTvPassthrough: false,
    mediaTitle: "Old Song",
    mediaArtist: "Artist",
    mediaDuration: 240,
    nowMs,
  });
  assert.equal(
    afterReconnect.isActive,
    false,
    "Reconnect bumping media_position_updated_at and last_changed must not resurrect an expired paused song"
  );

  // 3. Cold-start Sonos/MA restart ghost at position 0 with duration > 0 must be suppressed.
  const zeroPosSpeaker = "media_player.cold_start_zero_pos_speaker";
  clearPlayerActivityHistory(zeroPosSpeaker);
  const zeroPosResult = evaluatePausedOrIdlePlayer({
    entityId: zeroPosSpeaker,
    stateObject: {
      state: "paused",
      last_changed: new Date(nowMs - 30_000).toISOString(),
      attributes: {
        media_title: "Queued Song",
        media_artist: "Singer",
        media_position: 0,
        media_duration: 240,
        media_position_updated_at: new Date(nowMs - 25_000).toISOString(),
      },
    },
    isTv: false,
    isIdleState: false,
    isTvPassthrough: false,
    mediaTitle: "Queued Song",
    mediaArtist: "Singer",
    mediaDuration: 240,
    nowMs,
  });
  assert.equal(zeroPosResult.isActive, false, "Cold-start paused queue restored at position 0 must not ghost-appear");

  // 4. Genuine recent pause (< 3 min ago, mid-track) on cold start still surfaces within grace window.
  const recentSpeaker = "media_player.cold_start_recent_pause";
  clearPlayerActivityHistory(recentSpeaker);
  const recentResult = evaluatePausedOrIdlePlayer({
    entityId: recentSpeaker,
    stateObject: {
      state: "paused",
      last_changed: new Date(nowMs - 45_000).toISOString(),
      attributes: {
        media_title: "Active Track",
        media_artist: "Band",
        media_position: 95,
        media_duration: 220,
        media_position_updated_at: new Date(nowMs - 45_000).toISOString(),
      },
    },
    isTv: false,
    isIdleState: false,
    isTvPassthrough: false,
    mediaTitle: "Active Track",
    mediaArtist: "Band",
    mediaDuration: 220,
    nowMs,
  });
  assert.equal(recentResult.isActive, true, "Genuine <3 min mid-track pause on cold start must still appear");

  // 5. Gap-free Bento packing when only ONE tile is user-locked and remaining tiles are Auto.
  const oneLockedTallPlusWides = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: true },
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
    { kind: "weather_now", bentoSize: "2x1", isUserSized: false },
  ];
  balanceBentoGridSizes(oneLockedTallPlusWides, { columns: 2, packingMode: "smart" });
  assert.equal(oneLockedTallPlusWides[0].bentoSize, "1x2", "User-locked tile must never change in smart mode");
  assert.equal(
    simulateDenseBentoPlacement(oneLockedTallPlusWides, 2).holes.length,
    0,
    "Auto 2x1 tiles must adapt to close the 1x2 pocket beside a single user-locked 1x2 tile"
  );

  const oneLockedCompactPlusWides = [
    { kind: "indoor_climate", bentoSize: "1x1", isUserSized: true },
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
    { kind: "energy_price", bentoSize: "2x1", isUserSized: false },
  ];
  balanceBentoGridSizes(oneLockedCompactPlusWides, { columns: 2, packingMode: "smart" });
  assert.equal(oneLockedCompactPlusWides[0].bentoSize, "1x1");
  assert.equal(
    simulateDenseBentoPlacement(oneLockedCompactPlusWides, 2).holes.length,
    0,
    "Auto 2x1 tile must adapt to 1x1 beside a single user-locked 1x1 tile"
  );

  const tabletOneLockedTallPlusWides = [
    { kind: "active_lights", bentoSize: "1x2", isUserSized: true },
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
    { kind: "weather_now", bentoSize: "2x1", isUserSized: false },
    { kind: "energy_price", bentoSize: "2x1", isUserSized: false },
  ];
  balanceBentoGridSizes(tabletOneLockedTallPlusWides, { columns: 4, packingMode: "smart" });
  assert.equal(tabletOneLockedTallPlusWides[0].bentoSize, "1x2");
  assert.equal(
    simulateDenseBentoPlacement(tabletOneLockedTallPlusWides, 4).holes.length,
    0,
    "4-column tablet smart packer must close gaps around a single user-locked 1x2 tile"
  );

  // 6. Entity history sparkline builder downsampling and formatting.
  const series = buildSparklineSeriesFromHistory(
    [
      { s: "18.0" },
      { s: "unavailable" },
      { s: "20.0" },
      { s: "22.0" },
    ],
    { unit: "°C", maxPoints: 12, currentNumericValue: 21.0 }
  );
  assert.ok(series);
  assert.equal(series.minText, "18°C");
  assert.equal(series.maxText, "22°C");
  assert.equal(series.hasVariation, true);
  assert.equal(series.points[0], 0);
  assert.equal(series.points[series.points.length - 1], 0.75);
});

test("v2.6.0-beta02: bottom-row locked 1x2 packing, Renault preheat stop, resident preheat guard, ripple selector safety, and cold-reload unavailable cache", async () => {
  const { balanceBentoGridSizes, simulateDenseBentoPlacement } = await import(
    "../src/cards/shared/bento_widgets.js"
  );
  const { getNativeRippleSurfaceCss } = await import("../src/cards/shared/card_styles.js");
  const { isAnyResidentHomeOrNearVehicle, isVehiclePreheatActive } = await import(
    "../src/strategy/helpers/vehicles.js"
  );
  const { buildSystemAttentionFingerprint, evaluateSystemAttentionSnapshot } = await import(
    "../src/strategy/helpers/system_health.js"
  );

  // 1. Bottom-row user-locked 1x2 must stay 1x2 in strict (Gap-free) mode by adapting the closest Auto tile above it.
  const bottomLockedItems = [
    { kind: "calendar", bentoSize: "2x1", isUserSized: false },
    { kind: "weather_now", bentoSize: "2x1", isUserSized: false },
    { kind: "custom_entity:sensor.power", bentoSize: "1x2", isUserSized: true },
  ];
  balanceBentoGridSizes(bottomLockedItems, { columns: 2, packingMode: "strict" });
  assert.equal(
    bottomLockedItems[2].bentoSize,
    "1x2",
    "Bottom-row user-locked 1x2 must not be overwritten to 2x2 when an Auto tile above can pair with it"
  );
  assert.equal(
    bottomLockedItems[1].bentoSize,
    "1x2",
    "The Auto 2x1 closest to the bottom hole should adapt to 1x2"
  );
  assert.equal(
    bottomLockedItems[0].bentoSize,
    "2x1",
    "Upper unrelated Auto 2x1 should remain untouched"
  );
  assert.equal(
    simulateDenseBentoPlacement(bottomLockedItems, 2).holes.length,
    0,
    "Resulting grid must remain strictly gap-free"
  );

  // 2. Renault preheat button cooldown clears immediately once hvac_entity transitions back to off after the press.
  const nowMs = Date.parse("2027-01-01T12:10:00Z");
  const pressed5MinAgo = "2027-01-01T12:05:00Z";
  assert.equal(
    isVehiclePreheatActive({
      hvacStateObj: { state: "off", last_changed: "2027-01-01T10:00:00Z" },
      preheatButtonStateObj: { state: pressed5MinAgo },
      cooldownMinutes: 15,
      nowMs,
    }),
    true,
    "Within cooldown before HVAC updates, preheat should still appear active"
  );
  assert.equal(
    isVehiclePreheatActive({
      hvacStateObj: { state: "off", last_changed: "2027-01-01T12:09:00Z" },
      preheatButtonStateObj: { state: pressed5MinAgo },
      cooldownMinutes: 15,
      nowMs,
    }),
    false,
    "Once HVAC transitions back to off after the button press, preheat must clear immediately"
  );
  assert.equal(
    isVehiclePreheatActive({
      hvacStateObj: { state: "on", last_changed: "2027-01-01T12:06:00Z" },
      preheatButtonStateObj: { state: pressed5MinAgo },
      cooldownMinutes: 15,
      nowMs,
    }),
    true,
    "Active HVAC binary sensor must always report preheating"
  );

  // 3. Preheat vehicle tile requires at least one resident home or near the vehicle when person.* entities exist.
  const awayHass = {
    states: {
      "person.alex": { state: "not_home" },
      "person.sam": { state: "work" },
    },
    entities: {},
  };
  assert.equal(
    isAnyResidentHomeOrNearVehicle(awayHass, "home"),
    false,
    "Must not surface preheat vehicle tile when all residents are away from home"
  );
  const oneHomeHass = {
    states: {
      "person.alex": { state: "home" },
      "person.sam": { state: "work" },
    },
    entities: {},
  };
  assert.equal(isAnyResidentHomeOrNearVehicle(oneHomeHass, "home"), true);
  assert.equal(
    isAnyResidentHomeOrNearVehicle({ states: {}, entities: {} }, "home"),
    true,
    "Generic fallback must allow preheat when no person.* entities are configured"
  );

  // 4. getNativeRippleSurfaceCss must scope `> ha-ripple` onto EVERY comma-separated selector.
  const multiSelectorCss = getNativeRippleSurfaceCss(".tile-icon-btn, .pill-btn, .icon-btn");
  assert.ok(
    multiSelectorCss.includes(
      ".tile-icon-btn > ha-ripple, .pill-btn > ha-ripple, .icon-btn > ha-ripple"
    ),
    "Every comma-separated selector must target its own > ha-ripple child instead of setting pointer-events: none on sibling buttons"
  );

  // 5. SYSTEM_ATTENTION_SNAPSHOT_CACHE invalidates cleanly when hass.entities / hass.devices hydrate on cold reload.
  const sharedStates = {
    "sensor.offline_a": { state: "unavailable", last_changed: "2027-01-01T10:00:00Z", attributes: {} },
    "sensor.offline_b": { state: "unavailable", last_changed: "2027-01-01T10:00:00Z", attributes: {} },
  };
  const coldPreHydrateHass = { states: sharedStates, entities: {}, devices: {}, areas: {} };
  const snapBefore = evaluateSystemAttentionSnapshot(
    coldPreHydrateHass,
    { unavailable_min_minutes: 15 },
    nowMs
  );
  assert.equal(snapBefore.unavailableCount, 2, "Before entity registry hydrates, standalone entities count separately");

  const coldPostHydrateHass = {
    states: sharedStates,
    entities: {
      "sensor.offline_a": { entity_id: "sensor.offline_a", device_id: "dev_cam_1" },
      "sensor.offline_b": { entity_id: "sensor.offline_b", device_id: "dev_cam_1" },
    },
    devices: { dev_cam_1: { id: "dev_cam_1", name: "Driveway camera" } },
    areas: {},
  };
  const snapAfter = evaluateSystemAttentionSnapshot(
    coldPostHydrateHass,
    { unavailable_min_minutes: 15 },
    nowMs
  );
  assert.equal(
    snapAfter.unavailableCount,
    1,
    "After hass.entities/devices hydrate on the same states ref, cache must invalidate and group by device_id"
  );

  // 6. System attention fingerprint distinguishes different offline devices at the same count.
  const fpA = buildSystemAttentionFingerprint({
    lowBatteryCount: 0,
    unavailableCount: 1,
    hasBackupError: false,
    unavailableEntries: [{ entityId: "sensor.a", entityEntry: { device_id: "dev_a" } }],
  });
  const fpB = buildSystemAttentionFingerprint({
    lowBatteryCount: 0,
    unavailableCount: 1,
    hasBackupError: false,
    unavailableEntries: [{ entityId: "sensor.b", entityEntry: { device_id: "dev_b" } }],
  });
  assert.notEqual(fpA, fpB, "Different offline devices at count=1 must yield distinct attention fingerprints");
});

test("v2.6.0-beta03: shared UI primitives (dropdown wrapping/width, createOneShotExpiryScheduler, inset focus-visible, custom entity native dropdown & persisted state)", async () => {
  const { createOneShotExpiryScheduler } = await import("../src/cards/shared/ui_helpers.js");
  const { getDialogHeaderActionCss, getIconButtonCss, getSegmentedTabsCss } = await import(
    "../src/cards/shared/card_styles.js"
  );
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const sharedDir = path.resolve(__dirname, "../src/cards/shared");

  // 1. Shared one-shot scheduler schedules and clears cleanly.
  let firedCount = 0;
  const scheduler = createOneShotExpiryScheduler(() => {
    firedCount += 1;
  });
  scheduler.schedule(Date.now() + 60000);
  scheduler.clear();
  assert.equal(firedCount, 0);

  // 2. Shared button & tab CSS use non-clipped inset :focus-visible rings and suppress plain :focus outline.
  for (const css of [
    getIconButtonCss(".test-icon-btn"),
    getDialogHeaderActionCss(),
    getSegmentedTabsCss(".test-tabs", ".test-tab"),
  ]) {
    assert.ok(
      css.includes("box-shadow: inset 0 0 0 2px") && !css.includes("outline-offset: 2px"),
      "Shared button and tab primitives must use inset :focus-visible rings so overflow:hidden never clips them"
    );
  }

  // 3. openTopLayerDropdownMenu wraps subtitles cleanly instead of single-line ellipsis truncation.
  const uiHelpersSrc = fs.readFileSync(path.join(sharedDir, "ui_helpers.js"), "utf8");
  assert.ok(
    uiHelpersSrc.includes("white-space: normal;") &&
      uiHelpersSrc.includes("overflow-wrap: anywhere;") &&
      uiHelpersSrc.includes("hasSubtitles ? 256 : 180"),
    "openTopLayerDropdownMenu must wrap descriptions cleanly and widen menus that carry subtitles"
  );

  // 4. custom_entity_picker.js uses native top-layer dropdown (no raw <select>) + ha-ripple on Remove/Save + persistedState.
  const pickerSrc = fs.readFileSync(path.join(sharedDir, "custom_entity_picker.js"), "utf8");
  assert.ok(!pickerSrc.includes("<select "), "custom_entity_picker.js must not render raw HTML <select> elements");
  assert.ok(
    pickerSrc.includes("data-cep-rule-op-btn") &&
      pickerSrc.includes("persistedState") &&
      pickerSrc.includes('class="cep-danger-btn" data-cep-remove><ha-ripple></ha-ripple>'),
    "custom_entity_picker.js must use native dropdown for active condition, ha-ripple on Remove, and support persistedState"
  );

  // 5. right_now_customizer.js preserves picker state across Built-in <-> Custom tab switches and slides sheet tabs.
  const customizerSrc = fs.readFileSync(path.join(sharedDir, "right_now_customizer.js"), "utf8");
  assert.ok(
    customizerSrc.includes("const customPickerState = {};") &&
      customizerSrc.includes("persistedState: customPickerState") &&
      customizerSrc.includes('getSegmentedTabsCss(".sheet-tabs", ".sheet-tab-btn")') &&
      customizerSrc.includes("syncSegmentedTabIndicator(sheetTabsTrack"),
    "right_now_customizer.js must persist custom entity picker state across tab switches and slide sheet tabs"
  );

  // 6. mj-popup-card.js slides tabs via syncSegmentedTabIndicator and blurs pointer triggers on open/close.
  const popupSrc = fs.readFileSync(
    path.resolve(__dirname, "../src/cards/mj-popup-card.js"),
    "utf8"
  );
  assert.ok(
    popupSrc.includes("syncSegmentedTabIndicator(this._tabsTrackEl") &&
      popupSrc.includes("blurDeepActiveElementIfPointer()"),
    "mj-popup-card.js must animate segmented tabs and clear pointer focus rings on dialog open/close"
  );
});

test("v2.6.0-beta04: Right now sensor naming (with & without Dynamic Areas), Edit dock height/width anim, and FLIP size morphing", async () => {
  const { resolveRightNowSensorTileTitle, stripRedundantMetricSuffix } = await import(
    "../src/cards/shared/quick_launcher_resolvers.js"
  );
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const cardsDir = path.resolve(__dirname, "../src/cards");

  // 1. Dynamic Areas aggregate humidity sensor (no entity/device area_id, uses scope_type/scope_id).
  const daHass = {
    areas: { bathroom: { area_id: "bathroom", name: "Bathroom" } },
    devices: { da_bath: { id: "da_bath", name: "Bathroom" } },
    entities: {
      "sensor.bathroom_humidity": {
        entity_id: "sensor.bathroom_humidity",
        device_id: "da_bath",
        platform: "dynamic_areas",
      },
    },
    states: {
      "sensor.bathroom_humidity": {
        state: "76",
        attributes: {
          friendly_name: "Bathroom Humidity",
          device_class: "humidity",
          is_dynamic_areas_aggregate: true,
          scope_type: "area",
          scope_id: "bathroom",
        },
      },
    },
  };
  const daResolvedEn = resolveRightNowSensorTileTitle(
    daHass,
    "sensor.bathroom_humidity",
    "humidity",
    "Indoor air",
    "en"
  );
  assert.equal(daResolvedEn.areaId, "bathroom", "Dynamic Areas aggregate sensor must resolve areaId via scope_id");
  assert.equal(daResolvedEn.title, "Bathroom", "Title must be clean area name without duplicated 'Humidity'");

  const daResolvedDa = resolveRightNowSensorTileTitle(
    daHass,
    "sensor.bathroom_humidity",
    "humidity",
    "Indeklima",
    "da",
    { localization: { areas: { bathroom: { da: "Badeværelse" } } } }
  );
  assert.equal(daResolvedDa.title, "Badeværelse", "Configured area localization overrides must apply cleanly");

  // 2. Non-Dynamic Areas standalone sensor without area strips redundant metric suffix (EN & DA).
  const standaloneHass = {
    areas: {},
    devices: {},
    entities: {},
    states: {
      "sensor.bath_hum": {
        state: "78",
        attributes: { friendly_name: "Bathroom Humidity", device_class: "humidity" },
      },
      "sensor.office_co2": {
        state: "1250",
        attributes: { friendly_name: "Kontor CO2 sensor", device_class: "carbon_dioxide" },
      },
    },
  };
  assert.equal(
    resolveRightNowSensorTileTitle(standaloneHass, "sensor.bath_hum", "humidity", "Indoor air", "en").title,
    "Bathroom"
  );
  assert.equal(
    resolveRightNowSensorTileTitle(standaloneHass, "sensor.office_co2", "carbon_dioxide", "Indeklima", "da").title,
    "Kontor"
  );
  assert.equal(stripRedundantMetricSuffix("Stue luftfugtighed", "humidity"), "Stue");

  // 3. Edit dock matches navbar height, animates width changes, and FLIP handles tile size morphing.
  const editorSrc =
    fs.readFileSync(path.join(cardsDir, "shared/bento_editor.js"), "utf8") +
    fs.readFileSync(path.join(cardsDir, "shared/bento_editor_styles.js"), "utf8") +
    fs.readFileSync(path.join(cardsDir, "shared/bento_editor_flip.js"), "utf8");
  assert.ok(
    editorSrc.includes("min-height: 46px;") &&
      editorSrc.includes("border-radius: 999px;") &&
      editorSrc.includes("__mjDockSizeAnim") &&
      editorSrc.includes("scale(${scaleX}, ${scaleY})"),
    "bento_editor.js must align dock height/radius with navbar, animate dock width changes, and FLIP scale morph tiles"
  );

  const qlSrc = fs.readFileSync(path.join(cardsDir, "mj-quick-launcher-card.js"), "utf8");
  const navTileSrc = fs.readFileSync(path.join(cardsDir, "mj-nav-tile-card.js"), "utf8");
  assert.ok(
    qlSrc.includes("didEditLayoutChange") && navTileSrc.includes("didEditLayoutChange"),
    "Both Right now and Explore grids must run WAAPI FLIP on Bento/Compact and tile-size changes inside Edit Mode"
  );
});

test("v2.6.0-beta05: Danish translations, area prefix stripping, media deduplication, and native custom entity picker polish", async () => {
  const { stripAreaPrefix } = await import("../src/cards/shared/ui_helpers.js");
  const { localizeCommonSensorLabel } = await import("../src/strategy/helpers/localization.js");
  const { buildTvCard } = await import("../src/strategy/builders/cards.js");
  const { buildScopeSettingsPopup, buildDynamicLightingProfilePopup } = await import(
    "../src/strategy/builders/popups.js"
  );
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { buildDemoRightNowTile } = await import("../src/cards/shared/bento_demo.js");
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const cardsDir = path.resolve(__dirname, "../src/cards");

  // 1. Dual raw + localized area prefix stripping & Danish common sensor label translation.
  assert.equal(stripAreaPrefix("Living room Illuminance", ["Stue", "Living room"]), "Illuminance");
  assert.equal(stripAreaPrefix("Stue-TV", ["Stue", "Living room"]), "TV");
  assert.equal(localizeCommonSensorLabel("Illuminance", "da"), "Lysstyrke");
  assert.equal(localizeCommonSensorLabel("Humidity", "da"), "Luftfugtighed");
  assert.equal(localizeCommonSensorLabel("Illuminance", "en"), "Illuminance");

  // 2. buildTvCard strips localized Danish area prefix cleanly ("Stue-TV" -> "TV").
  const tvHass = {
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    devices: {},
    entities: {
      "media_player.living_room_tv": {
        entity_id: "media_player.living_room_tv",
        area_id: "living_room",
      },
    },
    states: {
      "media_player.living_room_tv": {
        state: "off",
        attributes: { friendly_name: "Stue-TV", device_class: "tv" },
      },
    },
  };
  const tvCard = buildTvCard(tvHass, "media_player.living_room_tv", {
    useEntityNameOnly: true,
    options: { localization: { areas: { living_room: { da: "Stue" } } } },
    language: "da",
  });
  assert.equal(tvCard.name, "TV", "TV card in Living room localized to Stue must strip 'Stue-'");

  // 3. Room settings & Dynamic Lighting / Dynamic Scenes popups translate tile labels and room title to Danish.
  const settingsHass = {
    areas: { living_room: { area_id: "living_room", name: "Living room" } },
    states: {
      "switch.living_room_auto_lighting": { state: "on", attributes: { friendly_name: "Living room Auto lighting" } },
      "switch.living_room_presence_hold": { state: "off", attributes: { friendly_name: "Living room Keep lights on" } },
      "number.living_room_clear_delay": { state: "120", attributes: { friendly_name: "Living room Clear delay", min: 0, max: 3600 } },
      "select.living_room_darkness_mode": { state: "auto", attributes: { friendly_name: "Living room Darkness mode" } },
      "select.living_room_sleep_behavior": { state: "dim", attributes: { friendly_name: "Living room Sleep behavior" } },
      "select.dl_curve_shape": { state: "bell", attributes: { friendly_name: "Main Curve shape" } },
      "number.dl_sleep_kelvin": { state: "2200", attributes: { friendly_name: "Main Sleep Kelvin", unit_of_measurement: "K", min: 2000, max: 4000 } },
      "select.scene_anim_mode": { state: "wave", attributes: { friendly_name: "Sunset Animation mode" } },
    },
  };
  const scopePopup = buildScopeSettingsPopup(
    settingsHass,
    { localization: { areas: { living_room: { da: "Stue" } } } },
    "da",
    {
      scopeType: "area",
      areaId: "living_room",
      name: "Living room",
      autoLightingSwitch: "switch.living_room_auto_lighting",
      presenceHoldSwitch: "switch.living_room_presence_hold",
      configEntities: [
        { translationKey: "clear_delay", entityId: "number.living_room_clear_delay" },
        { translationKey: "darkness_mode", entityId: "select.living_room_darkness_mode" },
        { translationKey: "sleep_behavior", entityId: "select.living_room_sleep_behavior" },
      ],
    }
  );
  assert.equal(scopePopup.name, "Stue", "Room settings popup title must localize to Danish area name");
  const scopeTileNames = scopePopup.cards.filter((c) => c.type === "tile").map((c) => c.name);
  assert.ok(scopeTileNames.includes("Automatisk lys"));
  assert.ok(scopeTileNames.includes("Slukningsforsinkelse"));
  assert.ok(scopeTileNames.includes("Mørketilstand"));
  assert.ok(scopeTileNames.includes("Nattilstand"));

  const dlPopup = buildDynamicLightingProfilePopup(settingsHass, {}, "da", {
    name: "Main",
    deviceId: "dev_dl",
    configEntities: [
      { translationKey: "curve_shape", entityId: "select.dl_curve_shape" },
      { translationKey: "sleep_kelvin", entityId: "number.dl_sleep_kelvin" },
    ],
    dynamicScenes: [
      {
        name: "Sunset",
        configEntities: [{ translationKey: "animation_mode", entityId: "select.scene_anim_mode" }],
      },
    ],
  });
  const dlTileNames = dlPopup.cards.filter((c) => c.type === "tile").map((c) => c.name);
  assert.ok(dlTileNames.includes("Kurveform"));
  assert.ok(dlTileNames.includes("Søvn-farvetemperatur"));
  assert.ok(dlTileNames.includes("Animationstilstand"));

  // 4. Demo & live media Bento tiles deduplicate identical artist/player subtitles.
  const mediaDemo = buildDemoRightNowTile("active_media", "en");
  const mediaHtml = renderBentoTileInnerHtml({
    item: { ...mediaDemo, bentoSize: "2x2" },
    accent: { iconBg: "rgba(0,0,0,0.1)", fg: "#4caf50" },
  });
  assert.ok(!mediaHtml.includes("Living room · Living room"), "Duplicate room subtitle must be deduplicated");
  assert.ok(!mediaHtml.includes("Kitchen · Kitchen"), "Duplicate kitchen subtitle must be deduplicated");

  // 5. Custom entity picker mounts native <ha-textfield>, styles 56px dropdown, locks centered 2x2 preview stage, and animates preview size.
  const pickerSrc = fs.readFileSync(path.join(cardsDir, "shared/custom_entity_picker.js"), "utf8");
  assert.ok(
    pickerSrc.includes('customElements.get("ha-textfield")') &&
      pickerSrc.includes("animateSize = false") &&
      pickerSrc.includes("height: 136px;") &&
      pickerSrc.includes('transformOrigin: "center center"') &&
      pickerSrc.includes("syncSegmentedTabIndicator(previewSwitcherEl") &&
      pickerSrc.includes("triggerEl.blur()"),
    "custom_entity_picker.js must mount native ha-textfield, lock centered 2x2 preview stage, animate Bento preview size changes, and blur dropdown on close"
  );

  // 6. Energy price Danish breakdown uses natural Danish label.
  const energySrc = fs.readFileSync(path.join(cardsDir, "mj-energy-price-card.js"), "utf8");
  assert.ok(
    energySrc.includes('"breakdown.system_transmission": "System & transport"'),
    "Danish energy breakdown must translate 'System & transmission' to 'System & transport'"
  );

  // 7. Tabbed Add sheet uses a persistent shell with locked height (zero tab-switch jump) and
  //    floating Edit dock reserves icon dimensions & skips identical HTML teardown.
  const customizerSrc = fs.readFileSync(path.join(cardsDir, "shared/right_now_customizer.js"), "utf8");
  assert.ok(
    customizerSrc.includes(".sheet-body.is-tabbed") &&
      customizerSrc.includes("data-sheet-panel-slot") &&
      customizerSrc.includes("isShellMounted"),
    "right_now_customizer.js must keep a persistent tabbed shell with stable height across Built-in and Custom entity tabs"
  );
  const editorSrc =
    fs.readFileSync(path.join(cardsDir, "shared/bento_editor.js"), "utf8") +
    fs.readFileSync(path.join(cardsDir, "shared/bento_editor_styles.js"), "utf8");
  assert.ok(
    editorSrc.includes("width: var(--mdc-icon-size, 16px);") &&
      editorSrc.includes("editDockLastHtml") &&
      editorSrc.includes("createDockCallbackProxy"),
    "bento_editor.js must reserve explicit ha-icon dimensions and skip innerHTML rebuilds when toolbar HTML is unchanged"
  );
});

test("v2.6.0-beta08: vehicle preheat capability discovery, target temperature execution, optimistic cooldown, and Right now tile controls", async () => {
  const {
    executeVehiclePreheat,
    getVehiclePreheatTriggeredMs,
    isVehiclePreheatActive,
    resolveVehiclePreheatCapabilities,
  } = await import("../src/strategy/helpers/vehicles.js");
  const { renderBentoTileInnerHtml } = await import("../src/cards/shared/bento_renderers.js");
  const { buildDemoRightNowTile } = await import("../src/cards/shared/bento_demo.js");

  const serviceCalls = [];
  const vehicleHass = {
    config: { unit_system: { temperature: "°C" } },
    devices: {
      dev_ev_a: { id: "dev_ev_a", identifiers: [["renault", "vf1-demo"]] },
      dev_ev_b: { id: "dev_ev_b", identifiers: [["generic_ev", "ev-b"]] },
    },
    entities: {
      "climate.ev_climate": { entity_id: "climate.ev_climate", device_id: "dev_ev_c", platform: "tesla_fleet" },
      "button.ev_a_ac": { entity_id: "button.ev_a_ac", device_id: "dev_ev_a", platform: "renault" },
      "binary_sensor.ev_a_hvac": { entity_id: "binary_sensor.ev_a_hvac", device_id: "dev_ev_a", platform: "renault" },
      "button.ev_b_ac": { entity_id: "button.ev_b_ac", device_id: "dev_ev_b", platform: "generic_ev" },
    },
    services: {
      renault: {
        ac_start: {
          fields: {
            vehicle: { required: true, selector: { device: { integration: "renault" } } },
            temperature: {
              required: true,
              selector: { number: { min: 15, max: 25, step: 0.5, unit_of_measurement: "°C" } },
            },
          },
        },
      },
    },
    states: {
      "climate.ev_climate": {
        state: "off",
        attributes: { supported_features: 1, min_temp: 16, max_temp: 28, target_temp_step: 0.5, temperature: 21.5 },
      },
      "button.ev_a_ac": { state: "unknown", attributes: {} },
      "binary_sensor.ev_a_hvac": { state: "off", last_changed: "2027-01-01T06:00:00Z", attributes: {} },
      "button.ev_b_ac": { state: "unknown", attributes: {} },
    },
    callService: async (domain, service, data, target) => {
      serviceCalls.push({ domain, service, data, target });
    },
  };

  // 1. Standard climate.* entity supports target temperature and executes turn_on + set_temperature.
  const climateCap = resolveVehiclePreheatCapabilities(vehicleHass, {
    climateEntityId: "climate.ev_climate",
  });
  assert.equal(climateCap.mode, "climate");
  assert.equal(climateCap.supportsTemperature, true);
  assert.equal(climateCap.minTemp, 16);
  assert.equal(climateCap.maxTemp, 28);
  assert.equal(climateCap.defaultTemp, 21.5);

  await executeVehiclePreheat(vehicleHass, climateCap, { temperature: 22.5, vehicleKey: "dev_ev_c" });
  assert.equal(serviceCalls.length, 2);
  assert.equal(serviceCalls[0].domain, "climate");
  assert.equal(serviceCalls[0].service, "turn_on");
  assert.equal(serviceCalls[1].service, "set_temperature");
  assert.equal(serviceCalls[1].data.temperature, 22.5);

  // 2. Platform service (e.g. renault.ac_start) discovered dynamically from hass.services with min/max bounds.
  serviceCalls.length = 0;
  const platformCap = resolveVehiclePreheatCapabilities(vehicleHass, {
    preheatButtonEntityId: "button.ev_a_ac",
    hvacEntityId: "binary_sensor.ev_a_hvac",
  });
  assert.equal(platformCap.mode, "platform_service");
  assert.equal(platformCap.supportsTemperature, true);
  assert.equal(platformCap.platformDomain, "renault");
  assert.equal(platformCap.serviceName, "ac_start");
  assert.equal(platformCap.minTemp, 15);
  assert.equal(platformCap.maxTemp, 25);

  await executeVehiclePreheat(vehicleHass, platformCap, { temperature: 21.5, vehicleKey: "dev_ev_a" });
  assert.equal(serviceCalls.length, 1);
  assert.equal(serviceCalls[0].domain, "renault");
  assert.equal(serviceCalls[0].service, "ac_start");
  assert.equal(serviceCalls[0].data.vehicle, "dev_ev_a");
  assert.equal(serviceCalls[0].data.temperature, 21.5);

  // Optimistic trigger timestamp makes isVehiclePreheatActive true immediately until HVAC stops after trigger.
  const triggeredMs = getVehiclePreheatTriggeredMs("dev_ev_a");
  assert.ok(triggeredMs > 0);
  assert.equal(
    isVehiclePreheatActive({
      hvacStateObj: { state: "off", last_changed: new Date(triggeredMs - 60_000).toISOString() },
      lastTriggeredMs: triggeredMs,
      nowMs: triggeredMs + 5_000,
    }),
    true
  );
  assert.equal(
    isVehiclePreheatActive({
      hvacStateObj: { state: "off", last_changed: new Date(triggeredMs + 10_000).toISOString() },
      lastTriggeredMs: triggeredMs,
      nowMs: triggeredMs + 15_000,
    }),
    false
  );

  // 3. Plain button vehicle without platform temperature service falls back cleanly to supportsTemperature = false.
  const buttonCap = resolveVehiclePreheatCapabilities(vehicleHass, {
    preheatButtonEntityId: "button.ev_b_ac",
  });
  assert.equal(buttonCap.mode, "button");
  assert.equal(buttonCap.supportsTemperature, false);

  // 4. Right now vehicle_preheat Bento tiles render compact temp on 2x1 and inline stepper on 1x2/2x2.
  const demoPreheat = buildDemoRightNowTile("vehicle_preheat", "da");
  const html2x1 = renderBentoTileInnerHtml({
    item: { ...demoPreheat, bentoSize: "2x1" },
    accent: { iconBg: "rgba(3,169,244,0.16)", fg: "#03a9f4" },
    labels: { preheat: "Forvarm" },
  });
  assert.ok(html2x1.includes("Forvarm · 21°"), "2x1 vehicle_preheat tile must surface target temperature in pill");

  const html1x2 = renderBentoTileInnerHtml({
    item: { ...demoPreheat, bentoSize: "1x2" },
    accent: { iconBg: "rgba(3,169,244,0.16)", fg: "#03a9f4" },
    labels: { preheat: "Forvarm" },
  });
  assert.ok(
    html1x2.includes('data-bento-action="vehicle_preheat_step"') && html1x2.includes("21 °C"),
    "Tall vehicle_preheat Bento tile must render inline temperature stepper when supported"
  );

  // 5. Vehicle preheat dialog passes singular contentNode to createAdaptiveDialogSession.open().
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const dialogSrc = fs.readFileSync(
    path.resolve(__dirname, "../src/cards/shared/vehicle_preheat_dialog.js"),
    "utf8"
  );
  assert.ok(
    dialogSrc.includes("contentNode: bodyHost") &&
      !dialogSrc.includes("contentNodes") &&
      dialogSrc.includes("renderNativeSliderHtml({") &&
      dialogSrc.includes("grid-template-columns: repeat(5") &&
      dialogSrc.includes('width: "medium"'),
    "vehicle_preheat_dialog.js must pass singular contentNode, render canonical native slider markup, and use comfortable medium dialog proportions"
  );
});

test("v2.6.0-beta12: Music card favorites sync, playlist browse parsing, queue actions, and sleep timer helpers", async () => {
  const {
    buildTrackFavoriteKey,
    clearSpeakerSleepTimer,
    ensureFavoriteTracksSynced,
    findSpeakerQueueControlSwitches,
    isTrackLocallyFavorited,
    moveQueueItem,
    parsePlaylistTrackTitle,
    playQueueTrack,
    registerFavoritedTracksFromItems,
    removeQueueItem,
    setSpeakerSleepTimer,
  } = await import("../src/cards/shared/music_playback.js");
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const cardsDir = path.resolve(__dirname, "../src/cards");

  // 1. Favorite track sync registers multi-artist tracks and matches Hero card title/artist & URI.
  registerFavoritedTracksFromItems([
    {
      media_type: "track",
      uri: "library://track/777",
      name: "Northern Lights",
      favorite: true,
      artists: [{ name: "Aurora Band" }, { name: "Guest Vocalist" }],
    },
  ]);
  assert.equal(
    isTrackLocallyFavorited(buildTrackFavoriteKey("Northern Lights", "Aurora Band")),
    true,
    "Favorited track must match primary artist on Hero card"
  );
  assert.equal(
    isTrackLocallyFavorited(buildTrackFavoriteKey("Northern Lights", "Aurora Band, Guest Vocalist")),
    true,
    "Favorited track must match full artist list"
  );
  assert.equal(isTrackLocallyFavorited("", "library://track/777"), true, "Favorited track must match by URI");

  const wsCalls = [];
  const mockHass = {
    entities: {
      "media_player.kitchen_ma": { entity_id: "media_player.kitchen_ma", device_id: "dev_k", platform: "music_assistant", config_entry_id: "entry_ma_1" },
      "switch.kitchen_autoplay": { entity_id: "switch.kitchen_autoplay", device_id: "dev_k", platform: "music_assistant" },
      "switch.kitchen_crossfade": { entity_id: "switch.kitchen_crossfade", device_id: "dev_k", platform: "music_assistant" },
      "switch.kitchen_tv_autoplay": { entity_id: "switch.kitchen_tv_autoplay", device_id: "dev_k", platform: "sonos" },
    },
    states: {
      "switch.kitchen_autoplay": { state: "on" },
      "switch.kitchen_crossfade": { state: "off" },
      "switch.kitchen_tv_autoplay": { state: "off" },
    },
    services: {
      music_assistant: {
        get_library: { fields: { favorite: {} } },
        play_queue_item: { fields: { queue_item_id: {} } },
        remove_queue_item: { fields: { queue_item_id: {} } },
        move_queue_item: { fields: { queue_item_id: {}, shift: {}, play_next: {} } },
        set_sleep_timer: { fields: { mode: {}, duration: {} } },
        clear_sleep_timer: { fields: {} },
      },
    },
    callWS: async (payload) => {
      wsCalls.push(payload);
      if (payload.service === "get_library") {
        return {
          response: {
            items: [
              {
                media_type: "track",
                uri: "library://track/888",
                name: "Synced Favorite Track",
                favorite: true,
                artists: [{ name: "Studio Collective" }],
              },
            ],
          },
        };
      }
      return { response: {} };
    },
  };

  let favSyncedNotified = false;
  await ensureFavoriteTracksSynced(mockHass, {
    configEntryId: "entry_ma_1",
    force: true,
    onUpdate: () => {
      favSyncedNotified = true;
    },
  });
  assert.equal(favSyncedNotified, true);
  assert.equal(
    isTrackLocallyFavorited(buildTrackFavoriteKey("Synced Favorite Track", "Studio Collective")),
    true
  );

  // 2. Playlist track title parsing.
  assert.deepEqual(parsePlaylistTrackTitle("Hans Zimmer - Time"), {
    title: "Time",
    artist: "Hans Zimmer",
  });
  assert.deepEqual(parsePlaylistTrackTitle("Untitled Instrumental"), {
    title: "Untitled Instrumental",
    artist: "",
  });

  // 3. Queue switches discovery ignores non-MA TV autoplay switches.
  const switches = findSpeakerQueueControlSwitches(mockHass, "media_player.kitchen_ma");
  assert.equal(switches.autoplay, "switch.kitchen_autoplay");
  assert.equal(switches.crossfade, "switch.kitchen_crossfade");

  // 4. Queue actions use official play_queue_item, remove_queue_item, move_queue_item, and sleep timer.
  wsCalls.length = 0;
  const playRes = await playQueueTrack(mockHass, "media_player.kitchen_ma", {
    queue_item_id: "qi_42",
    media_item: { uri: "library://track/42", name: "Track 42", media_type: "track" },
  });
  assert.equal(playRes.ok, true);
  assert.equal(wsCalls[0].service, "play_queue_item");
  assert.equal(wsCalls[0].service_data.queue_item_id, "qi_42");

  assert.equal(await removeQueueItem(mockHass, "media_player.kitchen_ma", "qi_42"), true);
  assert.equal(wsCalls[1].service, "remove_queue_item");

  assert.equal(await moveQueueItem(mockHass, "media_player.kitchen_ma", "qi_43", { playNext: true }), true);
  assert.equal(wsCalls[2].service, "move_queue_item");
  assert.equal(wsCalls[2].service_data.play_next, true);

  assert.equal(await moveQueueItem(mockHass, "media_player.kitchen_ma", "qi_43", { shift: -1 }), true);
  assert.equal(wsCalls[3].service_data.shift, -1);

  assert.equal(await setSpeakerSleepTimer(mockHass, "media_player.kitchen_ma", { mode: "duration", minutes: 30 }), true);
  assert.equal(wsCalls[4].service, "set_sleep_timer");
  assert.deepEqual(wsCalls[4].service_data, { mode: "duration", duration: { minutes: 30 } });

  assert.equal(await clearSpeakerSleepTimer(mockHass, "media_player.kitchen_ma"), true);
  assert.equal(wsCalls[5].service, "clear_sleep_timer");

  // 5. Music card wires inline playlist drill-in, empty-playlist filter, sleep timer, and queue remove/move.
  const musicSrc =
    fs.readFileSync(path.join(cardsDir, "mj-music-card.js"), "utf8") +
    fs.readFileSync(path.join(cardsDir, "shared/music_card_browser_views.js"), "utf8") +
    fs.readFileSync(path.join(cardsDir, "shared/music_card_speakers_queue_views.js"), "utf8");
  assert.ok(
    musicSrc.includes("_probeEmptyPlaylists") &&
      musicSrc.includes("_openPlaylistDetail") &&
      musicSrc.includes("_renderPlaylistDetailView") &&
      musicSrc.includes("hero-sleep-timer-btn") &&
      musicSrc.includes("data-queue-remove-id") &&
      musicSrc.includes("ensureFavoriteTracksSynced"),
    "mj-music-card.js must wire empty playlist filtering, inline playlist drill-in, sleep timer, queue removal, and favorite sync"
  );

  const popupSrc = fs.readFileSync(path.join(cardsDir, "shared/media_player_popup.js"), "utf8");
  assert.ok(
    popupSrc.includes("buildSleepTimerMenuItems") &&
      popupSrc.includes("_headerSleepTimerBtn") &&
      popupSrc.includes("ensureFavoriteTracksSynced"),
    "media_player_popup.js must expose shared Sleep timer header button and favorite track sync"
  );
});

test("To-do user-scoping, batch move between lists, and completed item cleanup work safely", async () => {
  const {
    TODO_FEATURE_CREATE,
    TODO_FEATURE_DELETE,
    TODO_FEATURE_SET_DESCRIPTION,
    TODO_FEATURE_SET_DUE_DATE,
    TODO_FEATURE_SET_DUE_DATETIME,
    TODO_FEATURE_UPDATE,
    buildTodoItemServicePayload,
    clearCompletedTodoItems,
    discoverTodoOwnerCandidates,
    isTodoListAccessibleToUser,
    moveTodoItemsBetweenLists,
    resolveTodoListAccess,
    resolveVisibleTodoEntitiesForUser,
    setTodoListOwnerLabels,
  } = await import("../src/strategy/helpers/todo.js");

  const baseStates = {
    "person.alex": {
      state: "home",
      attributes: { friendly_name: "Alex", user_id: "uid_alex" },
    },
    "person.sam": {
      state: "home",
      attributes: { friendly_name: "Sam", user_id: "uid_sam" },
    },
    "todo.shared_groceries": {
      state: "3",
      attributes: { friendly_name: "Groceries", supported_features: 127 },
    },
    "todo.alex_private": {
      state: "2",
      attributes: { friendly_name: "Alex tasks", supported_features: 127 },
    },
    "todo.sam_private": {
      state: "4",
      attributes: { friendly_name: "Sam tasks", supported_features: 95 },
    },
    "todo.yaml_scoped": {
      state: "1",
      attributes: { friendly_name: "Work", supported_features: 95 },
    },
  };
  const baseEntities = {
    "todo.shared_groceries": { entity_id: "todo.shared_groceries", labels: [] },
    "todo.alex_private": { entity_id: "todo.alex_private", labels: ["todo_owner_alex"] },
    "todo.sam_private": { entity_id: "todo.sam_private", labels: ["todo_owner_sam"] },
    "todo.yaml_scoped": { entity_id: "todo.yaml_scoped", labels: [] },
  };
  const allListIds = [
    "todo.shared_groceries",
    "todo.alex_private",
    "todo.sam_private",
    "todo.yaml_scoped",
  ];
  const todoOptions = {
    list_owners: {
      "todo.yaml_scoped": "person.alex",
    },
  };

  // 1. User A (Alex) sees shared + Alex label-scoped + Alex YAML-scoped, never Sam's private list.
  const alexHass = {
    user: { id: "uid_alex", name: "Alex", is_admin: true },
    states: baseStates,
    entities: baseEntities,
  };
  assert.deepEqual(
    resolveVisibleTodoEntitiesForUser(alexHass, allListIds, { todoOptions }),
    ["todo.shared_groceries", "todo.alex_private", "todo.yaml_scoped"]
  );
  assert.equal(isTodoListAccessibleToUser(alexHass, "todo.sam_private", todoOptions), false);

  // 2. User B (Sam) sees shared + Sam's private list, never Alex's private or YAML-scoped lists.
  const samHass = {
    user: { id: "uid_sam", name: "Sam", is_admin: false },
    states: baseStates,
    entities: baseEntities,
  };
  assert.deepEqual(
    resolveVisibleTodoEntitiesForUser(samHass, allListIds, { todoOptions }),
    ["todo.shared_groceries", "todo.sam_private"]
  );

  // 3. Per-user hidden list preference filters cleanly without mutating cross-user ownership.
  assert.deepEqual(
    resolveVisibleTodoEntitiesForUser(samHass, allListIds, {
      todoOptions,
      hiddenListIds: ["todo.shared_groceries"],
    }),
    ["todo.sam_private"]
  );

  // 4. Explicit YAML shared_lists overrides label privacy cleanly.
  assert.equal(
    resolveTodoListAccess(samHass, "todo.alex_private", {
      shared_lists: ["todo.alex_private"],
    }).scope,
    "shared"
  );

  // 5. setTodoListOwnerLabels creates deterministic owner label and updates entity registry cleanly.
  const wsCalls = [];
  const adminHass = {
    user: { id: "uid_alex", name: "Alex", is_admin: true },
    states: baseStates,
    entities: {
      "todo.shared_groceries": { entity_id: "todo.shared_groceries", labels: ["important"] },
    },
    callWS: async (payload) => {
      wsCalls.push(payload);
      if (payload.type === "config/label_registry/list") {
        return [];
      }
      if (payload.type === "config/label_registry/create") {
        return { label_id: payload.name };
      }
      return {};
    },
  };
  const candidates = discoverTodoOwnerCandidates(adminHass);
  const alexCandidate = candidates.find((c) => c.personEntityId === "person.alex");
  assert.ok(alexCandidate);
  const updatedLabels = await setTodoListOwnerLabels(adminHass, "todo.shared_groceries", [
    alexCandidate,
  ]);
  assert.deepEqual(updatedLabels, ["important", "todo_owner_alex"]);
  assert.ok(wsCalls.some((c) => c.type === "config/label_registry/create" && c.name === "todo_owner_alex"));
  assert.ok(wsCalls.some((c) => c.type === "config/entity_registry/update" && c.entity_id === "todo.shared_groceries"));

  // Clearing owner labels restores shared access while preserving unrelated labels.
  const restoredLabels = await setTodoListOwnerLabels(adminHass, "todo.shared_groceries", []);
  assert.deepEqual(restoredLabels, ["important"]);

  // 6. Capability-safe payload downgrades due_datetime -> due_date when target lacks SET_DUE_DATETIME.
  const dateOnlyFeatures =
    TODO_FEATURE_CREATE | TODO_FEATURE_DELETE | TODO_FEATURE_UPDATE | TODO_FEATURE_SET_DUE_DATE;
  assert.deepEqual(
    buildTodoItemServicePayload(
      {
        summary: "Call plumber",
        due: "2027-02-10T14:30:00+01:00",
        description: "Ask about radiator",
      },
      dateOnlyFeatures
    ),
    {
      item: "Call plumber",
      due_date: "2027-02-10",
    }
  );
  const fullFeatures =
    dateOnlyFeatures | TODO_FEATURE_SET_DUE_DATETIME | TODO_FEATURE_SET_DESCRIPTION;
  assert.deepEqual(
    buildTodoItemServicePayload(
      {
        summary: "Call plumber",
        due: "2027-02-10T14:30:00+01:00",
        description: "Ask about radiator",
      },
      fullFeatures
    ),
    {
      item: "Call plumber",
      due_datetime: "2027-02-10T14:30:00+01:00",
      description: "Ask about radiator",
    }
  );

  // 7. Batch move adds to target before removing from source and never deletes on add failure.
  const serviceCalls = [];
  const moveHass = {
    states: baseStates,
    callService: async (domain, service, data) => {
      serviceCalls.push({ domain, service, data });
      if (service === "add_item" && data.item === "Reject me") {
        throw new Error("Target rejected item");
      }
    },
  };
  const moveResult = await moveTodoItemsBetweenLists(
    moveHass,
    "todo.alex_private",
    "todo.sam_private",
    [
      { uid: "u1", summary: "Buy milk", due: "2027-02-12T10:00:00", description: "Whole milk" },
      { uid: "u2", summary: "Reject me" },
    ]
  );
  assert.equal(moveResult.movedCount, 1);
  assert.equal(moveResult.failedCount, 1);
  assert.deepEqual(
    serviceCalls.filter((c) => c.service === "remove_item").map((c) => c.data.item),
    ["u1"],
    "Only successfully added items may be removed from the source list"
  );
  assert.equal(
    serviceCalls[0].data.due_date,
    "2027-02-12",
    "Target list without SET_DUE_DATETIME receives downgraded due_date cleanly"
  );

  // 8. Completed cleanup uses bulk todo.remove_completed_items when present, else per-item remove_item.
  const clearCalls = [];
  const bulkHass = {
    services: { todo: { remove_completed_items: {} } },
    callService: async (domain, service, data) => {
      clearCalls.push({ domain, service, data });
    },
  };
  const bulkResult = await clearCompletedTodoItems(bulkHass, "todo.alex_private", [
    { uid: "c1", summary: "Done 1" },
  ]);
  assert.equal(bulkResult.usedBulkService, true);
  assert.equal(clearCalls[0].service, "remove_completed_items");

  clearCalls.length = 0;
  const fallbackHass = {
    services: { todo: {} },
    callService: async (domain, service, data) => {
      clearCalls.push({ domain, service, data });
    },
  };
  const fallbackResult = await clearCompletedTodoItems(fallbackHass, "todo.alex_private", [
    { uid: "c1", summary: "Done 1" },
    { uid: "c2", summary: "Done 2" },
  ]);
  assert.equal(fallbackResult.usedBulkService, false);
  assert.equal(fallbackResult.clearedCount, 2);
  assert.deepEqual(
    clearCalls.map((c) => c.data.item),
    ["c1", "c2"]
  );

  // 9. Native HA controls, zero-flicker in-place selection, WAAPI reveal, and Material date picker regressions.
  const fs = await import("node:fs");
  const path = await import("node:path");
  const cardsDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../src/cards");
  const todoCardSrc =
    fs.readFileSync(path.join(cardsDir, "mj-todo-card.js"), "utf8") +
    fs.readFileSync(path.join(cardsDir, "shared/todo_card_styles.js"), "utf8");
  const todoDialogsSrc = fs.readFileSync(path.join(cardsDir, "shared/todo_dialogs.js"), "utf8");
  assert.ok(
    todoCardSrc.includes("_syncSelectionDomInPlace") &&
      todoCardSrc.includes("_toggleCompletedInPlace") &&
      todoCardSrc.includes("_handleCompleteActiveItem") &&
      todoCardSrc.includes("todoStrikeDraw") &&
      todoCardSrc.includes("fetchMultipleTodoListsItems") &&
      todoCardSrc.includes("todo-row-ripple") &&
      todoCardSrc.includes("COMPLETED_INITIAL_PAGE_SIZE"),
    "mj-todo-card.js must support full-row hover ripple, in-place Completed/Select animations, strikethrough completion collapse, and batched list pre-fetching"
  );
  assert.ok(
    todoDialogsSrc.includes("ha-textfield") &&
      todoDialogsSrc.includes("ha-switch") &&
      todoDialogsSrc.includes("--dialog-content-padding") &&
      todoDialogsSrc.includes("openMaterialDatePickerPopover") &&
      !todoDialogsSrc.includes('type="date"'),
    "todo_dialogs.js must use native <ha-textfield>, <ha-switch>, zero double bottom padding, and Material 3 Top-Layer date picker"
  );
});

test("v2.7.0-beta01 helpers: safeCallService, moveTodoItem, in-flight WS dedup, localization.devices, and DEFAULT_OPTIONS <-> README parity", async () => {
  const { safeCallService } = await import("../src/cards/shared/ui_helpers.js");
  const { moveTodoItem, fetchMultipleTodoListsItems } = await import("../src/strategy/helpers/todo.js");
  const { resolveMusicAssistantConfigEntryId } = await import("../src/cards/shared/music_playback.js");
  const { localizeDeviceName, pickCardLocalizationConfig } = await import("../src/strategy/helpers/localization.js");
  const { DEFAULT_OPTIONS } = await import("../src/strategy/config/defaults.js");
  const fs = await import("node:fs");
  const path = await import("node:path");

  // 1. safeCallService handles sync undefined returns and rejected promises without throwing
  assert.equal(
    await safeCallService({ callService: () => undefined }, "light", "turn_on", { entity_id: "light.a" }),
    true
  );
  assert.equal(
    await safeCallService({ callService: () => Promise.reject(new Error("offline")) }, "light", "turn_on", {}),
    false
  );
  assert.equal(await safeCallService(null, "light", "turn_on", {}), false);

  // 2. moveTodoItem omits previous_uid for top and includes previous_uid when reordering
  const sentWs = [];
  const wsHass = {
    callWS: async (payload) => {
      sentWs.push(payload);
      return {};
    },
  };
  assert.equal(await moveTodoItem(wsHass, "todo.a", "u2", null), true);
  assert.deepEqual(sentWs[0], { type: "todo/item/move", entity_id: "todo.a", uid: "u2" });
  assert.equal(await moveTodoItem(wsHass, "todo.a", "u2", "u1"), true);
  assert.deepEqual(sentWs[1], {
    type: "todo/item/move",
    entity_id: "todo.a",
    uid: "u2",
    previous_uid: "u1",
  });

  // 3. fetchMultipleTodoListsItems deduplicates concurrent identical calls and catches failures
  let multiCalls = 0;
  const dedupHass = {
    callWS: async () => {
      multiCalls += 1;
      await new Promise((r) => setTimeout(r, 15));
      return { response: { "todo.a": { items: [{ uid: "1", summary: "Task", status: "needs_action" }] } } };
    },
  };
  const [resA, resB] = await Promise.all([
    fetchMultipleTodoListsItems(dedupHass, ["todo.a"]),
    fetchMultipleTodoListsItems(dedupHass, ["todo.a"]),
  ]);
  assert.equal(multiCalls, 1, "Concurrent fetchMultipleTodoListsItems calls must deduplicate into 1 WS request");
  assert.equal(resA["todo.a"].active.length, 1);
  assert.equal(resB["todo.a"].active.length, 1);
  assert.deepEqual(
    await fetchMultipleTodoListsItems({ callWS: () => Promise.reject(new Error("fail")) }, ["todo.b"]),
    {}
  );

  // 4. resolveMusicAssistantConfigEntryId caches and deduplicates config_entries/get WS lookups
  let maWsCalls = 0;
  const maHass = {
    entities: {},
    devices: {},
    callWS: async () => {
      maWsCalls += 1;
      await new Promise((r) => setTimeout(r, 10));
      return [{ entry_id: "ma_entry_42" }];
    },
  };
  const [ma1, ma2] = await Promise.all([
    resolveMusicAssistantConfigEntryId(maHass),
    resolveMusicAssistantConfigEntryId(maHass),
  ]);
  assert.equal(ma1, "ma_entry_42");
  assert.equal(ma2, "ma_entry_42");
  assert.equal(maWsCalls, 1, "resolveMusicAssistantConfigEntryId must deduplicate and cache WS lookups");

  // 5. localizeDeviceName + pickCardLocalizationConfig support localization.devices
  const locOptions = {
    localization: {
      da: { devices: { dev_1: "Køkken sensor" } },
      devices: { dev_2: { da: "Stue lampe", en: "Living lamp" } },
    },
  };
  assert.equal(localizeDeviceName("dev_1", "Kitchen sensor", locOptions, "da"), "Køkken sensor");
  assert.equal(localizeDeviceName("dev_1", "Kitchen sensor", locOptions, "en"), "Kitchen sensor");
  assert.equal(localizeDeviceName("dev_2", "Raw lamp", locOptions, "da"), "Stue lampe");
  assert.equal(localizeDeviceName("dev_2", "Raw lamp", locOptions, "en"), "Living lamp");
  assert.ok(
    pickCardLocalizationConfig({ localization: { devices: { dev_1: "Test" } } }),
    "pickCardLocalizationConfig must recognize non-empty localization.devices"
  );

  // 6. Every leaf option in DEFAULT_OPTIONS is documented in README.md
  const readmePath = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../README.md");
  const readmeText = fs.readFileSync(readmePath, "utf8");
  const flattenLeafKeys = (obj, prefix = "") => {
    const out = [];
    for (const [k, v] of Object.entries(obj)) {
      const full = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0) {
        out.push(...flattenLeafKeys(v, full));
      } else {
        out.push({ path: full, leaf: k });
      }
    }
    return out;
  };
  const missingInReadme = flattenLeafKeys(DEFAULT_OPTIONS)
    .filter((entry) => !new RegExp(`\\b${entry.leaf}\\b`).test(readmeText))
    .map((entry) => entry.path);
  assert.deepEqual(
    missingInReadme,
    [],
    `All DEFAULT_OPTIONS keys must be documented in README.md (missing: ${missingInReadme.join(", ")})`
  );
});
