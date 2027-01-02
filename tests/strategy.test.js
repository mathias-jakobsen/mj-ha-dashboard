import test from "node:test";
import assert from "node:assert/strict";

globalThis.window = globalThis.window || {
  location: { pathname: "/mj-home/home", hash: "" },
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};

const { resolveStrategyOptions } = await import("../src/strategy/config/defaults.js");
const { generateDashboardConfig } = await import("../src/strategy/views/dashboard.js");
const { generateHomeView } = await import("../src/strategy/views/home.js");
const { generateRoomView } = await import("../src/strategy/views/room.js");
const { generateVehiclesView } = await import("../src/strategy/views/vehicles.js");
const { buildCoversPopup } = await import("../src/strategy/builders/popups.js");
const { resolveRemotePlatformCommands } = await import("../src/strategy/helpers/tv_remote.js");
const {
  generateCalendarView,
  generateClimateView,
  generateMediaView,
  generateSecurityView,
  generateTodoView,
  generateWeatherView,
} = await import("../src/strategy/views/secondary.js");
const {
  buildCalendarPopup,
  buildEnergyPopup,
  buildTodoPopup,
  buildWeatherPopup,
} = await import("../src/strategy/builders/popups.js");
const { buildHomeHeaderBadges } = await import("../src/strategy/builders/badges.js");
const { generateSystemDetailView, generateSystemView } = await import("../src/strategy/views/system.js");
const { generateMoreView } = await import("../src/strategy/views/more.js");

function createMockHass() {
  return {
    locale: { language: "en" },
    language: "en",
    user: { name: "Test User" },
    floors: {
      ground: { floor_id: "ground", name: "Ground floor", level: 0, icon: "mdi:home-floor-0" },
    },
    areas: {
      living_room: {
        area_id: "living_room",
        name: "Living room",
        floor_id: "ground",
        icon: "mdi:sofa",
        temperature_entity_id: "sensor.living_room_temp",
      },
      kitchen: {
        area_id: "kitchen",
        name: "Kitchen",
        floor_id: "ground",
        icon: "mdi:silverware-fork-knife",
      },
    },
    devices: {
      dev_speaker: {
        id: "dev_speaker",
        name: "Kitchen speaker",
        area_id: "kitchen",
        primary_config_entry: "ma_cfg_1",
        disabled_by: null,
      },
      dev_tv: {
        id: "dev_tv",
        name: "Living room TV",
        area_id: "living_room",
        disabled_by: null,
      },
      dev_lamp: {
        id: "dev_lamp",
        name: "Sofa lamp",
        area_id: "living_room",
        disabled_by: null,
      },
    },
    entities: {
      "light.sofa_lamp": { entity_id: "light.sofa_lamp", device_id: "dev_lamp", area_id: "living_room" },
      "sensor.living_room_temp": {
        entity_id: "sensor.living_room_temp",
        device_id: "dev_lamp",
        area_id: "living_room",
      },
      "media_player.kitchen_speaker": {
        entity_id: "media_player.kitchen_speaker",
        device_id: "dev_speaker",
        area_id: "kitchen",
        platform: "music_assistant",
        config_entry_id: "ma_cfg_1",
      },
      "button.kitchen_speaker_favorite_current_song": {
        entity_id: "button.kitchen_speaker_favorite_current_song",
        device_id: "dev_speaker",
        area_id: "kitchen",
        platform: "music_assistant",
        translation_key: "favorite_now_playing",
      },
      "media_player.living_room_tv": {
        entity_id: "media_player.living_room_tv",
        device_id: "dev_tv",
        area_id: "living_room",
        platform: "androidtv",
      },
      "weather.home": { entity_id: "weather.home", platform: "met" },
      "person.test_user": { entity_id: "person.test_user", platform: "person" },
      "update.core": { entity_id: "update.core", platform: "hassio" },
    },
    states: {
      "light.sofa_lamp": {
        state: "on",
        attributes: { friendly_name: "Sofa lamp", supported_color_modes: ["brightness"] },
      },
      "sensor.living_room_temp": {
        state: "21.5",
        attributes: {
          friendly_name: "Living room temperature",
          device_class: "temperature",
          unit_of_measurement: "°C",
        },
      },
      "media_player.kitchen_speaker": {
        state: "playing",
        attributes: {
          friendly_name: "Kitchen speaker",
          media_title: "Test Track",
          supported_features: 524288 | 16384 | 4 | 1,
          volume_level: 0.35,
        },
      },
      "button.kitchen_speaker_favorite_current_song": {
        state: "unknown",
        attributes: { friendly_name: "Kitchen speaker favorite current song" },
      },
      "media_player.living_room_tv": {
        state: "off",
        attributes: { friendly_name: "Living room TV", device_class: "tv", supported_features: 384 },
      },
      "weather.home": {
        state: "partlycloudy",
        attributes: { friendly_name: "Home", temperature: 12 },
      },
      "person.test_user": {
        state: "home",
        attributes: { friendly_name: "Test User" },
      },
      "update.core": {
        state: "off",
        attributes: { friendly_name: "Home Assistant Core" },
      },
    },
  };
}

test("strategy smoke tests: builds dashboard, home, room, media, system, and more views cleanly", () => {
  const hass = createMockHass();
  const options = resolveStrategyOptions({});

  const dashboard = generateDashboardConfig(options, hass);
  assert.ok(Array.isArray(dashboard.views));
  assert.ok(dashboard.views.some((view) => view.path === "home"));
  assert.ok(dashboard.views.some((view) => view.path === "media"));
  assert.ok(dashboard.views.some((view) => view.path === "room_kitchen"));

  const homeView = generateHomeView(options, hass);
  assert.equal(homeView.type, "sections");
  assert.equal(homeView.max_columns, 3);
  assert.ok(Array.isArray(homeView.sections) && homeView.sections.length >= 3);

  // Verify responsive Home view layout: mobile, Fold & tablet full-width top bar (<1280px) above 4-col Floors,
  // and balanced 2+1 wide desktop layout (>=1280px) with Floors left and Right now sidebar right.
  const homeMobileLauncher = homeView.sections[0];
  assert.equal(homeMobileLauncher.column_span, 3);
  assert.equal(homeMobileLauncher.visibility?.[0]?.media_query, "(max-width: 1279px)");
  assert.equal(homeMobileLauncher.cards?.[0]?.type, "heading");
  assert.equal(homeMobileLauncher.cards?.[1]?.type, "custom:mj-quick-launcher-card");
  assert.equal(homeMobileLauncher.cards?.[1]?.layout, "grid");
  assert.equal(homeMobileLauncher.cards?.[1]?.card_surface, false);

  const homeFloorsSection = homeView.sections[1];
  assert.equal(homeFloorsSection.column_span, 2);
  assert.ok(homeFloorsSection.cards.some((card) => card.type === "custom:mj-area-card"));

  const homeDesktopSidebar = homeView.sections[2];
  assert.equal(homeDesktopSidebar.column_span, 1);
  assert.equal(homeDesktopSidebar.visibility?.[0]?.media_query, "(min-width: 1280px)");
  assert.equal(homeDesktopSidebar.cards?.[0]?.type, "heading");
  assert.equal(homeDesktopSidebar.cards?.[1]?.type, "custom:mj-quick-launcher-card");
  assert.equal(homeDesktopSidebar.cards?.[1]?.layout, "sidebar");
  assert.equal(homeDesktopSidebar.cards?.[1]?.card_surface, false);

  const mediaView = generateMediaView(options, hass);
  assert.equal(mediaView.type, "sections");
  const allMediaCards = mediaView.sections.flatMap((section) => section.cards || []);
  assert.ok(allMediaCards.some((card) => card.type === "custom:mj-music-card"));
  const mediaTvSections = mediaView.sections.filter((section) =>
    section.cards?.some((card) => card.type === "custom:mj-tv-card")
  );
  assert.ok(mediaTvSections.length >= 2, "Media view must emit responsive desktop + mobile/tablet TV sections");
  const desktopTvSection = mediaTvSections.find(
    (section) => section.visibility?.[0]?.media_query === "(min-width: 1280px)"
  );
  const mobileTvSection = mediaTvSections.find(
    (section) => section.visibility?.[0]?.media_query === "(max-width: 1279px)"
  );
  assert.equal(desktopTvSection?.column_span, 2);
  assert.equal(mobileTvSection?.column_span, 3);
  assert.equal(
    desktopTvSection?.cards?.find((card) => card.type === "custom:mj-tv-card")?.grid_options?.columns,
    "full"
  );
  assert.equal(
    mobileTvSection?.cards?.find((card) => card.type === "custom:mj-tv-card")?.grid_options?.columns,
    "full"
  );

  // Room view must deduplicate Music Assistant "Favorite current song" button entities.
  const kitchenView = generateRoomView(options, hass, "kitchen");
  assert.equal(kitchenView.type, "sections");
  const kitchenCardsJson = JSON.stringify(kitchenView.sections);
  assert.equal(kitchenCardsJson.includes("button.kitchen_speaker_favorite_current_song"), false);
  assert.equal(kitchenCardsJson.includes("media_player.kitchen_speaker"), true);

  const systemView = generateSystemView(options, hass);
  assert.equal(systemView.type, "sections");
  assert.ok(systemView.sections.length > 0);

  const moreView = generateMoreView(options, hass);
  assert.equal(moreView.type, "sections");
  assert.ok(moreView.sections.length > 0);
  const moreExploreGridCard = moreView.sections
    .flatMap((section) => section.cards || [])
    .find((card) => card.type === "custom:mj-nav-tile-card" && card.mode === "hidden_nav_grid");
  assert.equal(moreExploreGridCard?.grid_options?.columns, "full");
  assert.equal(moreExploreGridCard?.grid_options?.rows, "auto");

  // Verify all subviews omit static back_path so Home Assistant's top-left back arrow uses
  // native history.back() and always returns to whichever view the user navigated from.
  for (const view of dashboard.views) {
    assert.equal(
      view.back_path,
      undefined,
      `View "${view.path}" must omit static back_path for dynamic history navigation`
    );
  }

  const batteriesDetail = generateSystemDetailView(options, hass, "batteries");
  assert.equal(batteriesDetail.title, "Batteries");
  assert.equal(batteriesDetail.subview, true);
  assert.equal(batteriesDetail.back_path, undefined);
  assert.equal(batteriesDetail.sections[0].cards[0].type, "custom:mj-batteries-card");

  const devicesDetail = generateSystemDetailView(options, hass, "devices");
  assert.equal(devicesDetail.title, "Devices");
  assert.equal(devicesDetail.back_path, undefined);
  assert.equal(devicesDetail.sections[0].cards[0].type, "custom:mj-devices-card");
  assert.equal(systemView.title, "System");
  assert.equal(systemView.back_path, undefined);
  assert.equal(kitchenView.back_path, undefined);

  // Verify More view features the quiet system_status_pills strip, clean Devices/Batteries tiles,
  // and native #system-updates / #system-unavailable popups without redundant full-page tabs.
  const moreRightCards = moreView.sections[1].cards;
  assert.ok(
    moreRightCards.some(
      (card) => card.type === "custom:mj-nav-tile-card" && card.mode === "system_status_pills"
    ),
    "More view must render compact system_status_pills strip"
  );
  assert.ok(moreRightCards.some((card) => card.navigation_path === "system_devices"));
  assert.ok(moreRightCards.some((card) => card.navigation_path === "system_batteries"));
  const moreOverlayCards = moreView.sections[moreView.sections.length - 1].cards;
  assert.ok(moreOverlayCards.some((card) => card.type === "custom:mj-popup-card" && card.hash === "#system-updates"));
  assert.ok(moreOverlayCards.some((card) => card.type === "custom:mj-popup-card" && card.hash === "#system-unavailable"));

  const updatesDetail = generateSystemDetailView(options, hass, "updates");
  assert.equal(updatesDetail.title, "Updates");
  assert.equal(updatesDetail.sections[0].cards[0].type, "custom:mj-system-health-card");
  assert.equal(updatesDetail.sections[0].cards[0].mode, "updates");
  const unavailableDetail = generateSystemDetailView(options, hass, "unavailable");
  assert.equal(unavailableDetail.title, "Unavailable");
  assert.equal(unavailableDetail.sections[0].cards[0].type, "custom:mj-system-health-card");
  assert.equal(unavailableDetail.sections[0].cards[0].mode, "unavailable");

  // Verify climate cards are identical across Room and Climate views (columns: 6, features_position: bottom).
  hass.entities["climate.living_room_thermostat"] = {
    entity_id: "climate.living_room_thermostat",
    area_id: "living_room",
  };
  hass.states["climate.living_room_thermostat"] = {
    state: "heat",
    attributes: { friendly_name: "Living room thermostat", supported_features: 1 },
  };
  const livingRoomView = generateRoomView(options, hass, "living_room");
  const climateView = generateClimateView(options, hass);
  const findClimateCard = (view) =>
    view.sections
      .flatMap((section) => section.cards || [])
      .find((card) => card.entity === "climate.living_room_thermostat");
  const roomClimateCard = findClimateCard(livingRoomView);
  const climateViewCard = findClimateCard(climateView);
  assert.equal(roomClimateCard.features_position, "bottom");
  assert.deepEqual(roomClimateCard.grid_options, { columns: 6 });
  assert.equal(climateViewCard.features_position, roomClimateCard.features_position);
  assert.deepEqual(climateViewCard.grid_options, { columns: 12 });

  // Verify full weather view enables show_radar while compact #weather popup disables heavy radar iframe for jank-free opens.
  const weatherView = generateWeatherView(options, hass);
  const weatherCard = weatherView.sections[0].cards[0];
  assert.equal(weatherCard.type, "custom:mj-weather-card");
  assert.equal(weatherCard.show_radar, true);
  const weatherPopup = buildWeatherPopup(hass, options, "en");
  assert.equal(weatherPopup?.cards?.[0]?.show_radar, false);

  // Verify room view emits mobile top pills (<1280px), full-width controls on <1280px (no 50% empty right half),
  // and balanced 1 + 1 wide desktop layout (>=1280px) for compact rooms.
  assert.equal(livingRoomView.max_columns, 2);
  const mobilePillsSection = livingRoomView.sections.find(
    (section) =>
      section.visibility?.[0]?.media_query === "(max-width: 1279px)" &&
      section.cards?.[0]?.type === "custom:mj-room-context-card"
  );
  const mobileControlsSection = livingRoomView.sections.find(
    (section) =>
      section.column_span === 2 &&
      section.visibility?.[0]?.media_query === "(max-width: 1279px)" &&
      section.cards?.[0]?.type !== "custom:mj-room-context-card"
  );
  const desktopControlsSection = livingRoomView.sections.find(
    (section) =>
      section.column_span === 1 &&
      section.visibility?.[0]?.media_query === "(min-width: 1280px)" &&
      !section.cards?.some((c) => c.type === "custom:mj-room-context-card")
  );
  const desktopSidebarSection = livingRoomView.sections.find(
    (section) =>
      section.column_span === 1 &&
      section.visibility?.[0]?.media_query === "(min-width: 1280px)" &&
      section.cards?.some((c) => c.type === "custom:mj-room-context-card")
  );
  assert.equal(mobilePillsSection?.cards?.[0]?.type, "custom:mj-room-context-card");
  assert.equal(mobilePillsSection?.cards?.[0]?.layout, "pills");
  assert.ok(mobileControlsSection);
  assert.ok(desktopControlsSection);
  assert.ok(desktopSidebarSection);
  const kitchenCards = kitchenView.sections.flatMap((section) => section.cards || []);
  assert.ok(kitchenCards.some((card) => card.type === "heading" && card.icon === "mdi:view-dashboard-outline"));
  assert.ok(kitchenCards.some((card) => card.type === "custom:mj-room-context-card" && card.area_id === "kitchen"));

  // Verify Weather and System use 3-column desktop canvas while merged More hub uses balanced 1 + 1 (max_columns: 2).
  assert.equal(weatherView.max_columns, 3);
  assert.equal(systemView.max_columns, 3);
  assert.equal(moreView.max_columns, 2);
  assert.equal(moreView.sections[0].column_span, 1);
  assert.equal(moreView.sections[1].column_span, 1);

  // Verify #energy popup suppresses duplicate card title and uses passive icon button for Full view.
  hass.entities["sensor.electricity_price"] = { entity_id: "sensor.electricity_price" };
  hass.states["sensor.electricity_price"] = {
    state: "1.45",
    attributes: {
      unit_of_measurement: "kr/kWh",
      raw_today: [{ start: "2026-12-20T00:00:00Z", value: 1.45 }],
    },
  };
  const energyPopup = buildEnergyPopup(hass, resolveStrategyOptions({ energy: { price_entity: "sensor.electricity_price" } }), "en");
  assert.equal(energyPopup?.cards?.[0]?.show_title, false);
  assert.equal(energyPopup?.sub_buttons?.[0]?.show_name, false);

  // Verify Calendar view sets desktop height (rows: 10) and stays cleanly decoupled from To-do.
  hass.entities["calendar.family"] = { entity_id: "calendar.family" };
  hass.states["calendar.family"] = { state: "off", attributes: { friendly_name: "Family" } };
  hass.entities["todo.shopping"] = { entity_id: "todo.shopping" };
  hass.states["todo.shopping"] = { state: "2", attributes: { friendly_name: "Shopping" } };
  const calendarView = generateCalendarView(options, hass);
  const calendarCard = calendarView?.sections
    ?.flatMap((section) => section.cards || [])
    ?.find((card) => card.type === "calendar");
  assert.equal(calendarCard?.grid_options?.rows, 10);
  const todoSectionsInCalendar = calendarView.sections.filter((section) =>
    (section.cards || []).some((card) => card.type === "custom:mj-todo-card")
  );
  assert.equal(todoSectionsInCalendar.length, 0);
  const standaloneTodoView = generateTodoView(options, hass);
  assert.ok(
    standaloneTodoView.sections.some((section) =>
      (section.cards || []).some(
        (card) => card.type === "custom:mj-todo-card" && card.mode === "page"
      )
    )
  );

  // Verify More view exposes #customize-navbar shortcut and Navbar card passes available_routes catalog.
  const moreCards = moreView.sections.flatMap((section) => section.cards || []);
  assert.ok(moreCards.some((card) => card.navigation_path === "#customize-navbar"));
  const navbarCard = moreCards.find((card) => card.type === "custom:mj-navbar-card");
  assert.ok(Array.isArray(navbarCard?.available_routes) && navbarCard.available_routes.length >= 6);
  assert.equal(navbarCard.routes[0]?.locked, true);
  assert.equal(navbarCard.routes[navbarCard.routes.length - 1]?.locked, true);

  // Verify per-language localization applies to covers (mj-cover-card) and media players (mj-media-player-card)
  // only for the matching active user language and falls back cleanly for English users.
  hass.entities["cover.living_room_blind"] = {
    entity_id: "cover.living_room_blind",
    area_id: "living_room",
    original_name: "Roller blind",
  };
  hass.states["cover.living_room_blind"] = {
    state: "unknown",
    attributes: { friendly_name: "Living room Roller blind", assumed_state: true, supported_features: 11 },
  };
  const localizedOptions = resolveStrategyOptions({
    media: {
      tv_remotes: {
        "media_player.living_room_tv": "remote.living_room_android_tv",
      },
    },
    localization: {
      translate_common_terms: true,
      da: {
        areas: { living_room: "Stue" },
        entities: {
          "cover.living_room_blind": "Stue rullegardin",
          "media_player.living_room_tv": "Stue TV",
        },
      },
    },
  });

  const daHass = { ...hass, locale: { language: "da" }, language: "da" };
  const daRoom = generateRoomView(localizedOptions, daHass, "living_room");
  const daRoomCards = daRoom.sections.flatMap((section) => section.cards || []);
  const daCover = daRoomCards.find((card) => card.entity === "cover.living_room_blind");
  const daTv = daRoomCards.find((card) => card.entity === "media_player.living_room_tv");
  assert.equal(daCover?.type, "custom:mj-cover-card");
  assert.equal(daCover?.name, "Stue rullegardin");
  assert.equal(daTv?.type, "custom:mj-tv-card");
  assert.equal(daTv?.name, "Stue TV");
  assert.equal(daTv?.remote_entity, "remote.living_room_android_tv");

  const enRoom = generateRoomView(localizedOptions, hass, "living_room");
  const enRoomCards = enRoom.sections.flatMap((section) => section.cards || []);
  const enCover = enRoomCards.find((card) => card.entity === "cover.living_room_blind");
  const enTv = enRoomCards.find((card) => card.entity === "media_player.living_room_tv");
  assert.equal(enCover?.type, "custom:mj-cover-card");
  assert.equal(enCover?.name, "Roller blind");
  assert.equal(enTv?.type, "custom:mj-tv-card");
  assert.equal(enTv?.name, "TV");
  assert.equal(enTv?.grid_options?.columns, 12);

  // Verify room Media section orders TVs before speakers and balances odd/even spans.
  const mediaHass = {
    ...hass,
    entities: {
      ...hass.entities,
      "media_player.living_nest_hub": {
        entity_id: "media_player.living_nest_hub",
        area_id: "living_room",
      },
      "media_player.living_soundbar": {
        entity_id: "media_player.living_soundbar",
        area_id: "living_room",
      },
    },
    states: {
      ...hass.states,
      "media_player.living_nest_hub": {
        state: "off",
        attributes: { friendly_name: "Nest hub" },
      },
      "media_player.living_soundbar": {
        state: "playing",
        attributes: { friendly_name: "Soundbar", source: "TV", media_title: "TV Audio" },
      },
    },
  };
  const balancedRoom = generateRoomView(localizedOptions, mediaHass, "living_room");
  const balancedMediaCards = balancedRoom.sections
    .flatMap((section) => section.cards || [])
    .filter(
      (card) => card.type === "custom:mj-tv-card" || card.type === "custom:mj-media-player-card"
    );
  assert.equal(balancedMediaCards.length, 3);
  assert.equal(balancedMediaCards[0].type, "custom:mj-tv-card");
  assert.equal(balancedMediaCards[0].grid_options?.columns, 12);
  assert.equal(balancedMediaCards[1].type, "custom:mj-media-player-card");
  assert.equal(balancedMediaCards[1].grid_options?.columns, 12);
  assert.equal(balancedMediaCards[2].type, "custom:mj-media-player-card");
  assert.equal(balancedMediaCards[2].grid_options?.columns, 12);
  const roomRightContextSection = balancedRoom.sections.find((section) => section.column_span === 1);
  assert.ok(
    roomRightContextSection?.cards?.some((card) => card.type === "custom:mj-room-context-card"),
    "Room view must render the tabbed mj-room-context-card in the 1/3 right column"
  );

  // Verify Security view omits duplicate inline Doors, locks & safety tiles when popups are enabled,
  // and keeps them as fallback only when popups are disabled.
  hass.entities["binary_sensor.kitchen_door"] = {
    entity_id: "binary_sensor.kitchen_door",
    area_id: "kitchen",
  };
  hass.states["binary_sensor.kitchen_door"] = {
    state: "off",
    attributes: { friendly_name: "Kitchen door", device_class: "door" },
  };
  const securityPopupView = generateSecurityView(options, hass);
  const securityPopupCards = securityPopupView.sections.flatMap((section) => section.cards || []);
  assert.equal(
    securityPopupCards.some((card) => card.entity === "binary_sensor.kitchen_door"),
    false
  );
  const securityNoPopupView = generateSecurityView(
    resolveStrategyOptions({ navigation: { use_popups: false } }),
    hass
  );
  const securityNoPopupCards = securityNoPopupView.sections.flatMap((section) => section.cards || []);
  assert.equal(
    securityNoPopupCards.some((card) => card.entity === "binary_sensor.kitchen_door"),
    true
  );

  // Security desktop Overview matches Home Right now (frameless card_surface: false) and shows 2 cameras/row when 2+ cameras exist.
  hass.entities["camera.front_door"] = { entity_id: "camera.front_door", area_id: "kitchen" };
  hass.states["camera.front_door"] = { state: "idle", attributes: { friendly_name: "Front door" } };
  hass.entities["camera.backyard"] = { entity_id: "camera.backyard", area_id: "kitchen" };
  hass.states["camera.backyard"] = { state: "idle", attributes: { friendly_name: "Backyard" } };
  const multiCamSecurity = generateSecurityView(options, hass);
  const secCards = multiCamSecurity.sections.flatMap((section) => section.cards || []);
  const desktopOverviewCard = secCards.find(
    (card) => card.type === "custom:mj-quick-launcher-card" && card.layout === "sidebar"
  );
  assert.equal(desktopOverviewCard?.card_surface, false, "Security Overview sidebar must be frameless like Home Right now");
  const camCards = secCards.filter((card) =>
    card.cards?.some?.((child) => child.type === "picture-entity" && child.entity?.startsWith("camera."))
  );
  assert.equal(camCards.length, 2);
  assert.equal(camCards[0].grid_options?.columns, 12, "Multiple cameras on Security must render 2 per row on desktop");

  // Covers popup packs single-cover areas under a floor into a compact 2-column grid with area titles.
  hass.floors = {
    first_floor: { floor_id: "first_floor", name: "First floor", level: 1, icon: "mdi:home-floor-1" },
  };
  hass.areas.bedroom = { area_id: "bedroom", name: "Bedroom", floor_id: "first_floor", icon: "mdi:bed" };
  hass.areas.wardrobe = { area_id: "wardrobe", name: "Wardrobe", floor_id: "first_floor", icon: "mdi:wardrobe" };
  hass.entities["cover.bedroom_blind"] = { entity_id: "cover.bedroom_blind", area_id: "bedroom", original_name: "Roller blind" };
  hass.entities["cover.wardrobe_blind"] = { entity_id: "cover.wardrobe_blind", area_id: "wardrobe", original_name: "Roller blind" };
  hass.states["cover.bedroom_blind"] = { state: "open", attributes: { friendly_name: "Bedroom Roller blind", assumed_state: true } };
  hass.states["cover.wardrobe_blind"] = { state: "open", attributes: { friendly_name: "Wardrobe Roller blind", assumed_state: true } };
  const coversPopup = buildCoversPopup(hass, options, "en", ["cover.bedroom_blind", "cover.wardrobe_blind"]);
  const coverGrids = coversPopup.cards.filter((card) => card.type === "grid");
  assert.equal(coverGrids.length, 1, "Single-cover areas on the same floor must share one compact 2-column grid");
  assert.equal(coverGrids[0].cards.length, 2);
  assert.equal(coverGrids[0].cards[0].name, "Bedroom");
  assert.equal(coverGrids[0].cards[0].subtitle_prefix, "Roller blind");

  // Vehicles unified view places 2/3 map left + 1/3 stacked vehicles right and attaches native control popups without empty sections.
  hass.devices["dev_ev_renault"] = { id: "dev_ev_renault", name: "Renault Megane E-Tech", labels: ["vehicle"] };
  hass.entities["sensor.renault_battery"] = { entity_id: "sensor.renault_battery", device_id: "dev_ev_renault" };
  hass.entities["device_tracker.renault_location"] = { entity_id: "device_tracker.renault_location", device_id: "dev_ev_renault" };
  hass.entities["binary_sensor.renault_plug"] = { entity_id: "binary_sensor.renault_plug", device_id: "dev_ev_renault" };
  hass.entities["sensor.renault_charge_power"] = { entity_id: "sensor.renault_charge_power", device_id: "dev_ev_renault" };
  hass.states["sensor.renault_battery"] = { state: "72", attributes: { device_class: "battery", unit_of_measurement: "%" } };
  hass.states["device_tracker.renault_location"] = { state: "home", attributes: { latitude: 55.6, longitude: 12.5 } };
  hass.states["binary_sensor.renault_plug"] = { state: "off", attributes: { device_class: "plug" } };
  hass.states["sensor.renault_charge_power"] = { state: "0", attributes: { device_class: "power", unit_of_measurement: "kW" } };
  const vehiclesView = generateVehiclesView(options, hass);
  assert.equal(vehiclesView.max_columns, 3);
  const desktopMapSection = vehiclesView.sections.find(
    (s) => s.column_span === 2 && s.cards?.some((c) => c.type === "custom:mj-vehicle-map-card")
  );
  const desktopCarsSection = vehiclesView.sections.find(
    (s) => s.column_span === 1 && s.cards?.some((c) => c.type === "custom:mj-vehicle-card")
  );
  assert.ok(desktopMapSection, "Vehicles desktop view must include 2/3 map section");
  const desktopMapCard = desktopMapSection.cards.find((c) => c.type === "custom:mj-vehicle-map-card");
  assert.ok(
    Number(desktopMapCard?.grid_options?.rows) >= 7,
    "Vehicles desktop map must set explicit grid_options.rows to match stacked vehicle cards height"
  );
  assert.ok(desktopCarsSection, "Vehicles desktop view must include 1/3 stacked vehicle cards section");
  const singleMobileSection = vehiclesView.sections.find(
    (s) =>
      s.column_span === 3 &&
      s.visibility?.some((v) => v.media_query === "(max-width: 1279px)")
  );
  assert.ok(singleMobileSection, "Vehicles view must include mobile/tablet section");
  assert.equal(
    singleMobileSection.cards.find((c) => c.type === "custom:mj-vehicle-card")?.grid_options?.columns,
    12,
    "Single vehicle card must use 12 sub-columns so it pairs beside the map on tablet and stacks on mobile"
  );
  assert.equal(
    singleMobileSection.cards.find((c) => c.type === "custom:mj-vehicle-map-card")?.grid_options?.columns,
    12,
    "Single vehicle map must use 12 sub-columns so vehicle + map pair 50/50 on tablet"
  );

  // Add a second vehicle and verify tablet uses 2 cars per row (12+12) above full-width map while desktop keeps 1/3 stack.
  hass.devices["dev_ev_tesla"] = { id: "dev_ev_tesla", name: "Tesla Model Y", labels: ["vehicle"] };
  hass.entities["sensor.tesla_battery"] = { entity_id: "sensor.tesla_battery", device_id: "dev_ev_tesla" };
  hass.entities["device_tracker.tesla_location"] = { entity_id: "device_tracker.tesla_location", device_id: "dev_ev_tesla" };
  hass.entities["switch.tesla_seat_front_left"] = { entity_id: "switch.tesla_seat_front_left", device_id: "dev_ev_tesla" };
  hass.entities["switch.tesla_seat_front_right"] = { entity_id: "switch.tesla_seat_front_right", device_id: "dev_ev_tesla" };
  hass.entities["switch.tesla_steering_wheel_heater"] = { entity_id: "switch.tesla_steering_wheel_heater", device_id: "dev_ev_tesla" };
  hass.states["sensor.tesla_battery"] = { state: "80", attributes: { device_class: "battery", unit_of_measurement: "%" } };
  hass.states["device_tracker.tesla_location"] = { state: "home", attributes: { latitude: 55.6, longitude: 12.5 } };
  hass.states["switch.tesla_seat_front_left"] = { state: "off", attributes: { friendly_name: "Tesla Model Y Seat heater front left" } };
  hass.states["switch.tesla_seat_front_right"] = { state: "off", attributes: { friendly_name: "Tesla Model Y Seat heater front right" } };
  hass.states["switch.tesla_steering_wheel_heater"] = { state: "off", attributes: { friendly_name: "Tesla Model Y Steering wheel heater" } };
  const multiVehiclesView = generateVehiclesView(options, hass);
  const multiMobileSection = multiVehiclesView.sections.find(
    (s) =>
      s.column_span === 3 &&
      s.visibility?.some((v) => v.media_query === "(max-width: 1279px)")
  );
  const multiMobileVehicleCards = (multiMobileSection?.cards || []).filter(
    (c) => c.type === "custom:mj-vehicle-card"
  );
  assert.equal(multiMobileVehicleCards.length, 2, "Multi-vehicle tablet/mobile section must include both vehicle cards");
  assert.ok(
    multiMobileVehicleCards.every((c) => c.grid_options?.columns === 12),
    "Multi-vehicle tablet/mobile cards must each use 12 sub-columns (2 per row on 24-col tablet, 1 per row on 12-col mobile)"
  );
  assert.equal(
    multiMobileSection?.cards?.find((c) => c.type === "custom:mj-vehicle-map-card")?.grid_options?.columns,
    "full",
    "Multi-vehicle map must span full width underneath the 2-column tablet vehicle cards"
  );
  const multiDesktopCarsSection = multiVehiclesView.sections.find(
    (s) => s.column_span === 1 && s.cards?.some((c) => c.type === "custom:mj-vehicle-card")
  );
  assert.ok(
    multiDesktopCarsSection?.cards?.every((c) => c.grid_options?.columns === "full"),
    "Desktop 1/3 vehicle cards must remain full width within their 1-column section"
  );
  const teslaPopup = multiVehiclesView.sections
    .flatMap((s) => s.cards || [])
    .find((c) => c.type === "custom:mj-popup-card" && c.hash === "#vehicle-tesla_model_y");
  const teslaClimateGrid = (teslaPopup?.cards || []).find((c) => c.type === "grid" && c.cards?.length === 3);
  assert.equal(
    teslaClimateGrid?.columns_lg,
    3,
    "Vehicle popup compact control grids with 3+ items must expand to 3 columns on wide tablet bottom sheets"
  );

  const vehiclePopup = vehiclesView.sections
    .flatMap((s) => s.cards || [])
    .find((c) => c.type === "custom:mj-popup-card" && c.hash?.startsWith("#vehicle-"));
  assert.ok(vehiclePopup, "Vehicles view must generate a native #vehicle-<slug> control popup");
  const chargingHeading = vehiclePopup.cards.find((c) => c.type === "heading" && c.icon === "mdi:ev-station");
  if (chargingHeading) {
    assert.ok(
      Array.isArray(chargingHeading.visibility) && chargingHeading.visibility.length > 0,
      "Charging heading with only conditional sensors must be visibility-gated so it never renders empty"
    );
  }

  // Remote platform mapping uses SETTINGS on Android TV instead of deprecated MENU.
  assert.equal(resolveRemotePlatformCommands("androidtv_remote").settings, "SETTINGS");
  assert.equal(resolveRemotePlatformCommands("braviatv").settings, "Options");

  // Home view: auto-discovered alarm badge, #calendar popup, auto-discovered area-less quick scenes,
  // Customize Right now heading button, and configurable home.badges / home.right_now / more.explore_* options.
  const bentoHass = {
    ...hass,
    entities: {
      ...hass.entities,
      "alarm_control_panel.home_alarm": { entity_id: "alarm_control_panel.home_alarm", area_id: null },
      "calendar.family": { entity_id: "calendar.family", area_id: null },
      "todo.shopping": { entity_id: "todo.shopping", area_id: null },
      "scene.goodnight": { entity_id: "scene.goodnight", area_id: null },
    },
    states: {
      ...hass.states,
      "alarm_control_panel.home_alarm": { state: "disarmed", attributes: { friendly_name: "Home alarm" } },
      "calendar.family": { state: "off", attributes: { friendly_name: "Family", message: "Dinner" } },
      "todo.shopping": { state: "2", attributes: { friendly_name: "Shopping" } },
      "scene.goodnight": { state: "scening", attributes: { friendly_name: "Goodnight" } },
    },
  };
  const bentoHome = generateHomeView(
    resolveStrategyOptions({
      language: "en",
      home: {
        right_now: { style: "bento", hidden_items: ["cameras"] },
      },
    }),
    bentoHass
  );
  const homeBadgesCard = bentoHome.badges.find(
    (badge) => badge.type === "custom:mj-home-badges-card"
  );
  assert.ok(homeBadgesCard, "Home view must emit custom:mj-home-badges-card in view.badges");
  assert.ok(
    homeBadgesCard.badge_entries.some(
      (entry) => entry.id === "alarm" && entry.entity === "alarm_control_panel.home_alarm"
    ),
    "Home header badges must auto-discover visible alarm_control_panel entities"
  );
  const calendarPopup = bentoHome.sections
    .flatMap((section) => section.cards || [])
    .find((card) => card.type === "custom:mj-popup-card" && card.hash === "#calendar");
  assert.ok(calendarPopup, "Home view must build native #calendar popup when calendar entities exist");
  assert.ok(
    calendarPopup.cards.some((card) => card.type === "calendar"),
    "#calendar popup must include the native calendar card"
  );
  const todoPopupOnHome = bentoHome.sections
    .flatMap((section) => section.cards || [])
    .find((card) => card.type === "custom:mj-popup-card" && card.hash === "#todo");
  assert.ok(
    todoPopupOnHome?.cards?.some((card) => card.type === "custom:mj-todo-card"),
    "Home view must build dedicated #todo popup with mj-todo-card when to-do lists exist"
  );
  const desktopLauncherCard = bentoHome.sections
    .flatMap((section) => section.cards || [])
    .find((card) => card.type === "custom:mj-quick-launcher-card" && card.layout === "sidebar");
  assert.equal(desktopLauncherCard?.bento_style, "bento");
  assert.deepEqual(desktopLauncherCard?.hidden_items, ["cameras"]);
  assert.ok(
    desktopLauncherCard?.quick_scenes?.some((scene) => scene.entity === "scene.goodnight"),
    "Right now must auto-discover area-less house scenes when options.home.quick_scenes is empty"
  );
  const rightNowHeadings = bentoHome.sections
    .flatMap((section) => section.cards || [])
    .filter((card) => card.type === "heading" && card.icon === "mdi:lightning-bolt-outline");
  assert.equal(
    rightNowHeadings.length,
    2,
    "Both mobile and desktop Right now sections must render the Right now heading"
  );
  assert.ok(
    rightNowHeadings.every((heading) =>
      heading.badges?.some(
        (badge) =>
          badge.tap_action?.navigation_path === "#customize-right-now" &&
          badge.icon === "mdi:pencil-outline" &&
          badge.text === "Edit"
      )
    ),
    "Both mobile and desktop Right now headings must include the Edit button targeting #customize-right-now"
  );

  // Respects options.home.badges opt-out & opt-in flags cleanly.
  const quietBadgesHome = generateHomeView(
    resolveStrategyOptions({
      language: "en",
      home: {
        badges: {
          show_alarm: false,
          show_weather: false,
          show_indoor_climate: true,
          allow_ui_customize: false,
        },
      },
    }),
    bentoHass
  );
  const quietBadgesCard = quietBadgesHome.badges.find(
    (badge) => badge.type === "custom:mj-home-badges-card"
  );
  assert.equal(
    quietBadgesCard?.badge_entries?.some((entry) => entry.id === "alarm"),
    false,
    "options.home.badges.show_alarm: false must suppress the alarm chip when UI customize is off"
  );
  assert.equal(
    quietBadgesCard?.yaml_badges?.show_alarm,
    false,
    "yaml_badges must carry show_alarm: false"
  );
  assert.equal(
    quietBadgesCard?.yaml_badges?.show_indoor_climate,
    true,
    "yaml_badges must carry opt-in show_indoor_climate: true"
  );
  const fullBadgesCard = bentoHome.badges.find(
    (badge) => badge.type === "custom:mj-home-badges-card"
  );
  const discoveredBadgeIds = new Set((fullBadgesCard?.badge_entries || []).map((entry) => entry.id));
  assert.ok(
    discoveredBadgeIds.has("rain") &&
      discoveredBadgeIds.has("lights") &&
      discoveredBadgeIds.has("calendar") &&
      discoveredBadgeIds.has("system"),
    "buildHomeHeaderBadges must discover expanded catalog entries (rain, lights, calendar, system) when UI customization is enabled"
  );
  const homeAllCards = bentoHome.sections.flatMap((section) => section.cards || []);
  const systemAttentionPopup = homeAllCards.find(
    (card) => card.type === "custom:mj-popup-card" && card.hash === "#system-attention"
  );
  assert.ok(systemAttentionPopup, "Home view must mount #system-attention popup for direct mobile Needs attention access");
  assert.equal(systemAttentionPopup.name, "Needs attention", "#system-attention popup must resolve localized Needs attention title");
  assert.ok(
    systemAttentionPopup.sub_buttons?.some((btn) => btn.tap_action?.navigation_path === "system"),
    "#system-attention popup must expose a header sub_button navigating to the full system view"
  );
  const launcherCard = homeAllCards.find((card) => card.type === "custom:mj-quick-launcher-card");
  const systemLauncherItem = (launcherCard?.items || []).find((item) => item.kind === "system_attention");
  assert.equal(
    systemLauncherItem?.navigation_path,
    "#system-attention",
    "Home Right now System tile must open #system-attention popup on tap"
  );
  assert.equal(
    systemLauncherItem?.hold_navigation_path,
    "system",
    "Home Right now System tile must navigate to full system view on hold"
  );

  // More view includes Explore Customize heading badge, full-width Maintenance customize tiles, and Bento Explore catalog.
  const bentoMore = generateMoreView(resolveStrategyOptions({ language: "en" }), bentoHass);
  const bentoMoreCards = bentoMore.sections.flatMap((section) => section.cards || []);
  const exploreCard = bentoMoreCards.find((card) => card.type === "custom:mj-nav-tile-card" && card.mode === "hidden_nav_grid");
  const energyExploreRoute = (exploreCard?.routes || []).find((route) => route.id === "energy");
  if (energyExploreRoute) {
    assert.equal(energyExploreRoute.bento_size, "1x2", "Unpinned Explore Energy tile must default to 1x2 sparkline");
    assert.equal(energyExploreRoute.can_promote_to_2x2, true, "Unpinned Explore Energy tile must support promotion to 2x2");
  }
  const exploreHeading = bentoMoreCards.find((card) => card.type === "heading" && card.icon === "mdi:view-grid-outline");
  assert.ok(
    exploreHeading?.badges?.some(
      (badge) =>
        badge.tap_action?.navigation_path === "#customize-explore" &&
        badge.icon === "mdi:pencil-outline" &&
        badge.text === "Edit"
    ),
    "Explore heading must include Edit badge targeting #customize-explore"
  );
  const customizeNavTile = bentoMoreCards.find((card) => card.navigation_path === "#customize-navbar");
  const customizeRnTile = bentoMoreCards.find((card) => card.navigation_path === "#customize-right-now");
  assert.equal(customizeNavTile?.grid_options?.columns, 12, "Customize navigation tile must span full width");
  assert.equal(
    customizeRnTile,
    undefined,
    "Maintenance & tools should not duplicate Customize Right now now that mobile & desktop Home both have the Right now Customize heading button"
  );
  const exploreGridCard = bentoMoreCards.find((card) => card.mode === "hidden_nav_grid");
  assert.equal(exploreGridCard?.explore_style, "bento");
  assert.equal(
    exploreGridCard?.routes_catalog?.find((r) => r.id === "calendar")?.bento_size,
    "2x2"
  );
  assert.equal(
    exploreGridCard?.routes_catalog?.find((r) => r.id === "sensors")?.live_metric,
    "sensors"
  );
  assert.equal(
    exploreGridCard?.routes_catalog?.find((r) => r.id === "automations")?.live_metric,
    "automations"
  );

  // Bento 2.0: Home emits new auto-discovered Right now items (indoor_climate, security_status, weather_now, todo_list)
  // and passes todo_entities into calendar; More passes enriched climate/security/energy/vehicles live_config.
  const desktopKinds = (desktopLauncherCard?.items || []).map((item) => item.kind);
  assert.ok(desktopKinds.includes("indoor_climate"), "Home Right now must emit indoor_climate item");
  assert.ok(desktopKinds.includes("security_status"), "Home Right now must emit security_status item");
  assert.ok(desktopKinds.includes("weather_now"), "Home Right now must emit opt-in weather_now item");
  assert.ok(desktopKinds.includes("rain_now"), "Home Right now must emit contextual rain_now item");
  assert.ok(desktopKinds.includes("todo_list"), "Home Right now must emit opt-in todo_list item");
  const todoItem = (desktopLauncherCard?.items || []).find((item) => item.kind === "todo_list");
  assert.equal(todoItem?.navigation_path, "#todo", "Home todo_list tile must open dedicated #todo popup");
  assert.equal(todoItem?.hold_navigation_path, "todo", "Home todo_list tile hold action must navigate to standalone todo view");
  const todoPopup = bentoHome.sections
    .flatMap((section) => section.cards || [])
    .find((card) => card.type === "custom:mj-popup-card" && card.hash === "#todo");
  assert.ok(
    todoPopup &&
      todoPopup.cards.some((card) => card.type === "custom:mj-todo-card") &&
      !todoPopup.cards.some((card) => card.type === "calendar"),
    "#todo popup must display only to-do lists without mixing in calendar cards"
  );
  const calendarItem = (desktopLauncherCard?.items || []).find((item) => item.kind === "calendar");
  assert.equal(
    calendarItem?.todo_entities,
    undefined,
    "Home Right now calendar item stays focused on calendars now that To-do has its own view and tile"
  );
  const moreClimate = exploreGridCard?.routes_catalog?.find((r) => r.id === "climate");
  const moreSecurity = exploreGridCard?.routes_catalog?.find((r) => r.id === "security");
  assert.ok(Array.isArray(moreClimate?.live_config?.humidity_entities), "Explore Climate must receive humidity_entities");
  assert.ok(Array.isArray(moreSecurity?.live_config?.cameras), "Explore Security must receive cameras");
  assert.ok(Array.isArray(moreSecurity?.live_config?.alarms), "Explore Security must receive alarms");
});

test("v2.0.0: Energy view surfaces house power/energy sensors alongside price chart and Dashboard gates legacy system detail routes", async () => {
  const { generateDashboardConfig } = await import("../src/strategy/views/dashboard.js");
  const { generateEnergyView } = await import("../src/strategy/views/energy.js");
  const { resolveStrategyOptions } = await import("../src/strategy/config/defaults.js");

  const mockHass = {
    language: "en",
    locale: { language: "en" },
    floors: {},
    areas: { utility: { area_id: "utility", name: "Utility room" } },
    devices: {},
    entities: {
      "sensor.spot_price": { entity_id: "sensor.spot_price", platform: "nordpool" },
      "sensor.house_power": { entity_id: "sensor.house_power", area_id: "utility" },
    },
    states: {
      "sensor.spot_price": {
        state: "1.25",
        attributes: {
          friendly_name: "Spot price",
          raw_today: [{ start: "2026-12-27T00:00:00+01:00", value: 1.25 }],
        },
      },
      "sensor.house_power": {
        state: "840",
        attributes: {
          friendly_name: "House power",
          device_class: "power",
          unit_of_measurement: "W",
        },
      },
    },
  };

  const popupsOnOptions = resolveStrategyOptions({ navigation: { use_popups: true } });
  const energyView = generateEnergyView(popupsOnOptions, mockHass);
  const allEnergyCards = energyView.sections.flatMap((section) => section.cards || []);
  assert.ok(
    allEnergyCards.some((card) => card.type === "custom:mj-energy-price-card"),
    "Energy view must render price chart card"
  );
  assert.ok(
    allEnergyCards.some((card) => card.entity === "sensor.house_power"),
    "Energy view must also surface live house power/energy sensors alongside the price chart"
  );

  const dashWithPopups = generateDashboardConfig(popupsOnOptions, mockHass);
  const pathsWithPopups = dashWithPopups.views.map((view) => view.path);
  assert.ok(pathsWithPopups.includes("system_devices") && pathsWithPopups.includes("system_batteries"));
  assert.equal(
    pathsWithPopups.includes("system_updates"),
    false,
    "Legacy system_updates subview must be omitted when use_popups is true"
  );
  assert.equal(
    pathsWithPopups.includes("system_unavailable"),
    false,
    "Legacy system_unavailable subview must be omitted when use_popups is true"
  );

  const popupsOffOptions = resolveStrategyOptions({ navigation: { use_popups: false } });
  const dashWithoutPopups = generateDashboardConfig(popupsOffOptions, mockHass);
  const pathsWithoutPopups = dashWithoutPopups.views.map((view) => view.path);
  assert.ok(
    pathsWithoutPopups.includes("system_updates") &&
      pathsWithoutPopups.includes("system_unavailable"),
    "Legacy system_updates and system_unavailable subviews must remain registered when use_popups is false"
  );
});

test("v2.2.0: 1280px form-factor splits, HA 2026.12 tile features, and admin vs. everyday boundaries", async () => {
  const { generateHomeView } = await import("../src/strategy/views/home.js");
  const { generateMoreView } = await import("../src/strategy/views/more.js");
  const { generateRoomView } = await import("../src/strategy/views/room.js");
  const { generateLightsView } = await import("../src/strategy/views/secondary.js");
  const { generateEnergyView } = await import("../src/strategy/views/energy.js");
  const { buildEntityTileCard } = await import("../src/strategy/builders/cards.js");
  const {
    buildEnergyPopup,
    buildWeatherPopup,
    buildCalendarPopup,
    buildCoversPopup,
  } = await import("../src/strategy/builders/popups.js");
  const { buildNavbarCard } = await import("../src/strategy/builders/navbar.js");
  const { resolveStrategyOptions } = await import("../src/strategy/config/defaults.js");

  // 1. HA 2026.12 tile features preserving 1-row rhythm.
  const tileOptions = resolveStrategyOptions({});
  const cctOnlyTile = buildEntityTileCard(
    {
      states: {
        "light.hall_cct": {
          state: "on",
          attributes: { friendly_name: "Hall CCT", color_temp_kelvin: 3200 },
        },
      },
    },
    "light.hall_cct",
    { options: tileOptions }
  );
  assert.deepEqual(cctOnlyTile.features, [{ type: "light-color-temp" }]);

  const fanTile = buildEntityTileCard(
    {
      states: {
        "fan.bathroom": {
          state: "on",
          attributes: { friendly_name: "Bathroom fan", supported_features: 1 },
        },
      },
    },
    "fan.bathroom",
    { options: tileOptions }
  );
  assert.deepEqual(fanTile.features, [{ type: "fan-speed", style: "slider" }]);

  const humidClimateTile = buildEntityTileCard(
    {
      states: {
        "climate.dehumidifier": {
          state: "dry",
          attributes: { friendly_name: "Dehumidifier", supported_features: 4 },
        },
      },
    },
    "climate.dehumidifier",
    { options: tileOptions }
  );
  assert.deepEqual(humidClimateTile.features, [{ type: "target-humidity" }]);

  const timerTile = buildEntityTileCard(
    {
      states: {
        "timer.pasta": {
          state: "active",
          attributes: { friendly_name: "Pasta timer" },
        },
      },
    },
    "timer.pasta",
    { options: tileOptions }
  );
  assert.deepEqual(timerTile.features, [
    { type: "timer-actions", actions: ["start", "pause", "cancel"] },
  ]);

  // 2. Primary Home popups (#weather, #energy, #calendar, #covers) stay prewarmed for jank-free first open.
  const options = resolveStrategyOptions({});
  const popupHass = {
    language: "en",
    locale: { language: "en" },
    floors: {},
    areas: { living: { area_id: "living", name: "Living room" } },
    devices: {},
    entities: {
      "weather.home": { entity_id: "weather.home" },
      "sensor.spot_price": { entity_id: "sensor.spot_price", platform: "nordpool" },
      "calendar.family": { entity_id: "calendar.family" },
      "cover.blind": { entity_id: "cover.blind", area_id: "living" },
    },
    states: {
      "weather.home": { state: "sunny", attributes: { friendly_name: "Home" } },
      "sensor.spot_price": {
        state: "1.2",
        attributes: { friendly_name: "Spot", raw_today: [{ start: "2026-12-29T00:00:00+01:00", value: 1.2 }] },
      },
      "calendar.family": { state: "off", attributes: { friendly_name: "Family" } },
      "cover.blind": { state: "open", attributes: { friendly_name: "Blind", supported_features: 3 } },
    },
  };
  const energyPopup = buildEnergyPopup(popupHass, options, "en");
  const weatherPopup = buildWeatherPopup(popupHass, options, "en");
  const calendarPopup = buildCalendarPopup(popupHass, options, "en", ["calendar.family"]);
  const coversPopup = buildCoversPopup(popupHass, options, "en", ["cover.blind"]);
  assert.equal(weatherPopup?.prewarm, true);
  assert.equal(energyPopup?.prewarm, true);
  assert.equal(calendarPopup?.prewarm, true);
  assert.equal(coversPopup?.prewarm, true);

  // 3. Lights uses max_columns: 2 and Energy power trend tiles span 12 columns.
  const lightsHass = {
    ...popupHass,
    user: { is_admin: false },
    entities: {
      ...popupHass.entities,
      "light.living_main": { entity_id: "light.living_main", area_id: "living" },
      "sensor.house_power": { entity_id: "sensor.house_power", area_id: "living" },
      "automation.night_lights": { entity_id: "automation.night_lights", area_id: "living" },
      "timer.kitchen": { entity_id: "timer.kitchen", area_id: "living" },
      "sensor.motion_battery": { entity_id: "sensor.motion_battery", area_id: "living" },
    },
    states: {
      ...popupHass.states,
      "light.living_main": { state: "on", attributes: { friendly_name: "Main light", supported_color_modes: ["brightness"] } },
      "sensor.house_power": { state: "450", attributes: { friendly_name: "House power", device_class: "power", unit_of_measurement: "W" } },
      "automation.night_lights": { state: "on", attributes: { friendly_name: "Night lights" } },
      "timer.kitchen": { state: "idle", attributes: { friendly_name: "Kitchen timer" } },
      "sensor.motion_battery": { state: "82", attributes: { friendly_name: "Motion battery", device_class: "battery", unit_of_measurement: "%" } },
    },
  };
  const lightsView = generateLightsView(options, lightsHass);
  assert.equal(lightsView.max_columns, 2, "Lights view must cap at 2 columns");

  const energyView = generateEnergyView(options, lightsHass);
  const powerCard = energyView.sections
    .flatMap((s) => s.cards || [])
    .find((c) => c.entity === "sensor.house_power");
  assert.equal(powerCard?.grid_options?.columns, 12, "Energy power trend tile must span 12 columns");

  // 4. Non-admin vs. admin boundaries on More, Home, Room, and Navbar.
  const nonAdminMore = generateMoreView(options, lightsHass);
  const nonAdminMoreCards = nonAdminMore.sections.flatMap((s) => s.cards || []);
  const exploreCard = nonAdminMoreCards.find((c) => c.mode === "explore_bento");
  assert.equal(
    (exploreCard?.items || []).some((i) => i.key === "automations"),
    false,
    "Non-admin More view must hide Automations from Explore"
  );
  assert.equal(
    nonAdminMoreCards.some((c) => c.mode === "system_status_pills"),
    false,
    "Non-admin More view must hide System status pills"
  );
  assert.equal(
    nonAdminMoreCards.some((c) => c.type === "custom:mj-system-health-card"),
    false,
    "Non-admin More view must hide Needs attention"
  );
  const navTilePaths = nonAdminMoreCards
    .filter((c) => c.type === "custom:mj-nav-tile-card" && c.navigation_path)
    .map((c) => c.navigation_path);
  assert.equal(
    navTilePaths.includes("system_devices") || navTilePaths.includes("/config/dashboard"),
    false,
    "Non-admin More view must hide Devices and Settings tiles"
  );
  assert.equal(
    navTilePaths.includes("system_batteries") && navTilePaths.includes("#customize-navbar"),
    true,
    "Non-admin More view must keep everyday Batteries and Customize navigation tiles"
  );

  // Explicit admin_only: false restores full system tools for non-admin users.
  const openOptions = resolveStrategyOptions({ system: { admin_only: false } });
  const openMore = generateMoreView(openOptions, lightsHass);
  assert.equal(
    openMore.sections.flatMap((s) => s.cards || []).some((c) => c.type === "custom:mj-system-health-card"),
    true,
    "system.admin_only: false must restore Needs attention for non-admins"
  );

  // Non-admin Home hides system_attention launcher tile & system header badge; admin sees them.
  const nonAdminHome = generateHomeView(options, lightsHass);
  const nonAdminLaunchers = nonAdminHome.sections
    .flatMap((s) => s.cards || [])
    .filter((c) => c.type === "custom:mj-quick-launcher-card");
  assert.equal(
    nonAdminLaunchers.every((l) => !(l.items || []).some((i) => i.kind === "system_attention")),
    true,
    "Non-admin Home must omit system_attention launcher item"
  );

  // Non-admin Room forwards admin_only on mj-room-context-card and renders timer.* tiles.
  const nonAdminRoom = generateRoomView(options, lightsHass, "living");
  const roomCards = nonAdminRoom.sections.flatMap((s) => s.cards || []);
  const roomContext = roomCards.find((c) => c.type === "custom:mj-room-context-card");
  assert.equal(roomContext?.admin_only, true, "Room context card must forward admin_only: true");
  assert.equal(
    roomCards.some((c) => c.entity === "timer.kitchen"),
    true,
    "Room view must surface timer.* entities"
  );

  // Navbar builder forwards admin_only and page_transitions flags.
  const navbarCfg = buildNavbarCard(options, "en", {});
  assert.equal(navbarCfg.admin_only, true);
  assert.equal(navbarCfg.page_transitions, true);
  const noTransitionsNavbar = buildNavbarCard(
    resolveStrategyOptions({ navigation: { page_transitions: false } }),
    "en",
    {}
  );
  assert.equal(noTransitionsNavbar.page_transitions, false);

  // 5. Room in a Dynamic Areas Zone injects strictly areaScope occupied/illuminance sensors (not zoneScope).
  const zonedRoomHass = {
    language: "en",
    locale: { language: "en" },
    floors: {},
    areas: {
      living: { area_id: "living", name: "Living room" },
      kitchen: { area_id: "kitchen", name: "Kitchen" },
    },
    devices: {
      da_area_living: { id: "da_area_living", name: "Living room", model: "area" },
      da_zone_open: { id: "da_zone_open", name: "Living area", model: "zone" },
    },
    entities: {
      "binary_sensor.living_occupied": {
        entity_id: "binary_sensor.living_occupied",
        platform: "dynamic_areas",
        device_id: "da_area_living",
        translation_key: "occupied",
      },
      "binary_sensor.living_area_occupied": {
        entity_id: "binary_sensor.living_area_occupied",
        platform: "dynamic_areas",
        device_id: "da_zone_open",
        translation_key: "occupied",
      },
      "sensor.living_area_lux": {
        entity_id: "sensor.living_area_lux",
        platform: "dynamic_areas",
        device_id: "da_zone_open",
        translation_key: "illuminance",
      },
      "switch.living_area_auto_lighting": {
        entity_id: "switch.living_area_auto_lighting",
        platform: "dynamic_areas",
        device_id: "da_zone_open",
        translation_key: "auto_lighting",
      },
      "binary_sensor.living_pir": { entity_id: "binary_sensor.living_pir", area_id: "living" },
      "binary_sensor.living_mmwave": { entity_id: "binary_sensor.living_mmwave", area_id: "living" },
    },
    states: {
      "binary_sensor.living_occupied": {
        state: "off",
        attributes: {
          friendly_name: "Living room Occupied",
          device_class: "occupancy",
          scope_type: "area",
          scope_id: "living",
          entity_id: ["binary_sensor.living_pir", "binary_sensor.living_mmwave"],
        },
      },
      "binary_sensor.living_area_occupied": {
        state: "off",
        attributes: {
          friendly_name: "Living area Occupied",
          device_class: "occupancy",
          scope_type: "zone",
          scope_id: "living_area",
          entity_id: ["binary_sensor.living_pir", "binary_sensor.living_mmwave"],
        },
      },
      "sensor.living_area_lux": {
        state: "12",
        attributes: {
          friendly_name: "Living area Illuminance",
          device_class: "illuminance",
          unit_of_measurement: "lx",
          scope_type: "zone",
          scope_id: "living_area",
        },
      },
      "switch.living_area_auto_lighting": {
        state: "on",
        attributes: { friendly_name: "Living area Auto lighting", scope_type: "zone", scope_id: "living_area" },
      },
      "binary_sensor.living_pir": { state: "off", attributes: { friendly_name: "PIR", device_class: "motion" } },
      "binary_sensor.living_mmwave": { state: "off", attributes: { friendly_name: "Presence", device_class: "occupancy" } },
    },
  };
  const zonedRoomView = generateRoomView(options, zonedRoomHass, "living");
  const zonedContext = zonedRoomView.sections
    .flatMap((s) => s.cards || [])
    .find((c) => c.type === "custom:mj-room-context-card");
  assert.equal(
    zonedContext?.binary_sensor_entities?.includes("binary_sensor.living_occupied"),
    true,
    "Room Sensors must include areaScope.occupiedSensor even when the room belongs to a Zone"
  );
  assert.equal(
    zonedContext?.binary_sensor_entities?.includes("binary_sensor.living_area_occupied"),
    false,
    "Room Sensors must never inject zoneScope.occupiedSensor"
  );
  assert.equal(
    zonedContext?.sensor_entities?.includes("sensor.living_area_lux"),
    false,
    "Room Sensors must never inject zoneScope illuminance sensor into an area room view"
  );

  // 6. Lights view: Active lights heading has no duplicate All off badge, and standalone rooms get Keep lights on.
  const lightsPolishHass = {
    language: "en",
    locale: { language: "en" },
    floors: { ground: { floor_id: "ground", name: "Ground floor" } },
    areas: {
      living: { area_id: "living", name: "Living room", floor_id: "ground" },
      office: { area_id: "office", name: "Office", floor_id: "ground" },
    },
    devices: {
      da_zone_living: { id: "da_zone_living", name: "Living zone", model: "zone" },
      da_area_office: { id: "da_area_office", name: "Office", model: "area" },
    },
    entities: {
      "light.living_lamp": { entity_id: "light.living_lamp", area_id: "living" },
      "light.office_lamp": { entity_id: "light.office_lamp", area_id: "office" },
      "light.living_zone_all": {
        entity_id: "light.living_zone_all",
        platform: "dynamic_areas",
        device_id: "da_zone_living",
        translation_key: "all",
      },
      "switch.living_zone_hold": {
        entity_id: "switch.living_zone_hold",
        platform: "dynamic_areas",
        device_id: "da_zone_living",
        translation_key: "presence_hold",
      },
      "switch.office_hold": {
        entity_id: "switch.office_hold",
        platform: "dynamic_areas",
        device_id: "da_area_office",
        translation_key: "presence_hold",
      },
    },
    states: {
      "light.living_lamp": { state: "on", attributes: { friendly_name: "Lamp" } },
      "light.office_lamp": { state: "on", attributes: { friendly_name: "Desk lamp" } },
      "light.living_zone_all": {
        state: "on",
        attributes: { scope_type: "zone", scope_id: "living_zone", entity_id: ["light.living_lamp"] },
      },
      "switch.living_zone_hold": { state: "off", attributes: { scope_type: "zone", scope_id: "living_zone" } },
      "switch.office_hold": { state: "off", attributes: { scope_type: "area", scope_id: "office" } },
    },
  };
  const lightsPolishView = generateLightsView(options, lightsPolishHass);
  const lightsAllCards = lightsPolishView.sections.flatMap((s) => s.cards || []);
  const activeLightsHeading = lightsAllCards.find(
    (c) => c.type === "heading" && c.heading === "Active lights"
  );
  assert.equal(
    activeLightsHeading?.badges,
    undefined,
    "Active lights heading must not duplicate the All off button already inside the Active lights card"
  );
  const officeHeading = lightsAllCards.find(
    (c) => c.type === "heading" && c.heading === "Office"
  );
  assert.equal(
    (officeHeading?.badges || []).some((b) => b.tap_action?.target?.entity_id === "switch.office_hold"),
    true,
    "Standalone rooms on Lights view must show Keep lights on heading badge"
  );
  const livingHeading = lightsAllCards.find(
    (c) => c.type === "heading" && c.heading === "Living room"
  );
  assert.equal(
    (livingHeading?.badges || []).some((b) => b.tap_action?.target?.entity_id === "switch.living_zone_hold"),
    true,
    "Zoned rooms on Lights view must expose the shared Zone Keep lights on button right beside the room's lights"
  );
});

test("Standalone To-do view is separated from Calendar and wired across dashboard, Explore, chips, and popups", () => {
  const hass = createMockHass();
  hass.states["calendar.family"] = {
    state: "off",
    attributes: { friendly_name: "Family calendar" },
  };
  hass.states["todo.shopping"] = {
    state: "2",
    attributes: { friendly_name: "Shopping", supported_features: 127 },
  };
  hass.entities["calendar.family"] = { entity_id: "calendar.family" };
  hass.entities["todo.shopping"] = { entity_id: "todo.shopping" };

  const options = resolveStrategyOptions({
    dashboard_path: "mj-home",
    todo: {
      list_owners: { "todo.shopping": "person.alex" },
      default_show_completed: false,
    },
  });

  // 1. Dashboard registers standalone `todo` view next to `calendar`.
  const dashboard = generateDashboardConfig(options, hass);
  const todoManifest = dashboard.views.find((v) => v.path === "todo");
  assert.ok(todoManifest, "Dashboard manifest must include standalone todo view");
  assert.equal(todoManifest.strategy.type, "custom:mj-home-todo");

  // 2. Standalone To-do view mounts custom:mj-todo-card in full-page mode with todo_options.
  const todoView = generateTodoView(options, hass);
  assert.equal(todoView.path, "todo");
  const todoCards = todoView.sections.flatMap((s) => s.cards || []);
  const todoCard = todoCards.find((c) => c.type === "custom:mj-todo-card");
  assert.ok(todoCard, "Standalone To-do view must mount custom:mj-todo-card");
  assert.equal(todoCard.mode, "page");
  assert.deepEqual(todoCard.entities, ["todo.shopping"]);
  assert.deepEqual(todoCard.todo_options.list_owners, { "todo.shopping": "person.alex" });

  // 3. Calendar view is decoupled and contains no embedded mj-todo-card.
  const calendarView = generateCalendarView(options, hass);
  const calendarCards = calendarView.sections.flatMap((s) => s.cards || []);
  assert.equal(
    calendarCards.some((c) => c.type === "custom:mj-todo-card"),
    false,
    "Calendar view must no longer embed mj-todo-card"
  );

  // 4. More Explore catalog includes a dedicated todo tile with navigation_path "todo" and pure calendar tile.
  const moreView = generateMoreView(options, hass);
  const navGridCard = moreView.sections
    .flatMap((s) => s.cards || [])
    .find((c) => c.type === "custom:mj-nav-tile-card" && c.mode === "hidden_nav_grid");
  const todoExplore = navGridCard.routes_catalog.find((r) => r.id === "todo");
  const calExplore = navGridCard.routes_catalog.find((r) => r.id === "calendar");
  assert.ok(todoExplore, "More Explore catalog must include dedicated todo tile");
  assert.equal(todoExplore.navigation_path, "todo");
  assert.equal(todoExplore.live_metric, "todo");
  assert.equal(calExplore.live_config.todo_entities, undefined);

  // 5. To-do top chip links directly to standalone "todo" view; #todo popup Full view button links to "todo".
  const homeBadges = buildHomeHeaderBadges(hass, options, "en");
  const badgesCard = homeBadges.find((b) => b.type === "custom:mj-home-badges-card");
  const todoBadge = badgesCard.badge_entries.find((e) => e.id === "todo");
  assert.equal(todoBadge.tap_action.navigationPath, "todo");

  const todoPopup = buildTodoPopup(hass, options, "en", ["todo.shopping"]);
  assert.equal(todoPopup.sub_buttons[0].tap_action.navigation_path, "todo");

  const calendarPopup = buildCalendarPopup(hass, options, "en", ["calendar.family"]);
  assert.equal(
    calendarPopup.cards.some((c) => c.type === "custom:mj-todo-card"),
    false,
    "#calendar popup must stay focused on calendars without embedding mj-todo-card"
  );
});
