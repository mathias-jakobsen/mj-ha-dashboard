/**
 * Unit tests for optional custom-integration auto-discovery, opt-out, admin-gated settings,
 * Dynamic Areas light-group deduplication, aggregate sensor collapsing, and view integration.
 */

import test from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_OPTIONS, resolveStrategyOptions } from "../src/strategy/config/defaults.js";
import {
  canViewIntegrationSettings,
  collapseAggregateSensors,
  discoverDynamicAreas,
  discoverDynamicLighting,
  discoverEcosystemIntegrations,
  isDynamicAreasLightGroup,
  isIntegrationEnabled,
  isRollupDynamicAreasAggregate,
  resolveSensorEffectiveAreaId,
  setIntegrationUiOverride,
} from "../src/strategy/helpers/integrations.js";
import {
  buildEntitiesCardConfig,
  buildScopeDynamicAreasSections,
  countCustomConfigEntities,
  isDarknessModeUsingLuxSensor,
} from "../src/cards/shared/integration_settings_popup.js";
import { renderFilterChipHtml } from "../src/cards/shared/card_styles.js";
import { computeNavbarSpacerHeight } from "../src/cards/shared/navbar_styles.js";
import { groupLightsByBrightnessSupport } from "../src/strategy/helpers/capabilities.js";
import {
  getHouseLightEntities,
  resolveMasterLightEntity,
} from "../src/strategy/helpers/registries.js";
import { evaluateSystemAttentionSnapshot } from "../src/strategy/helpers/system_health.js";
import { generateLightsView } from "../src/strategy/views/secondary.js";
import { generateHomeView } from "../src/strategy/views/home.js";
import { generateMoreView } from "../src/strategy/views/more.js";
import { generateRoomView } from "../src/strategy/views/room.js";
import { generateIntegrationsSettingsView } from "../src/strategy/views/system.js";
import { resetDashboardPrefsSyncStateForTests } from "../src/cards/shared/dashboard_prefs_sync.js";

function installMockStorage() {
  const store = new Map();
  globalThis.window = globalThis.window || {};
  globalThis.window.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
  resetDashboardPrefsSyncStateForTests();
}

function buildEcosystemHass({ isAdmin = true } = {}) {
  return {
    language: "da",
    locale: { language: "da" },
    user: { id: "user_1", is_admin: isAdmin },
    floors: {
      ground: { floor_id: "ground", name: "Ground floor", level: 0 },
    },
    areas: {
      living: { area_id: "living", name: "Living room", floor_id: "ground", icon: "mdi:sofa" },
    },
    devices: {
      da_house: { id: "da_house", name: "House", model: "House" },
      da_living: { id: "da_living", name: "Living room", model: "Area", area_id: "living" },
      dl_house: { id: "dl_house", name: "House circadian", model: "Dynamic Lighting" },
      tpk_srv: { id: "tpk_srv", name: "Tesla public key server" },
    },
    entities: {
      "light.living_lamp": { entity_id: "light.living_lamp", area_id: "living", platform: "zha" },
      "light.house_lights": {
        entity_id: "light.house_lights",
        device_id: "da_house",
        platform: "dynamic_areas",
        translation_key: "lights",
      },
      "light.living_lights": {
        entity_id: "light.living_lights",
        device_id: "da_living",
        area_id: "living",
        platform: "dynamic_areas",
        translation_key: "lights",
      },
      "sensor.living_temp_1": { entity_id: "sensor.living_temp_1", area_id: "living", platform: "esphome" },
      "sensor.living_temp_2": { entity_id: "sensor.living_temp_2", area_id: "living", platform: "zha" },
      "sensor.living_temperature": {
        entity_id: "sensor.living_temperature",
        device_id: "da_living",
        area_id: "living",
        platform: "dynamic_areas",
        translation_key: "temperature",
      },
      "switch.living_automatic_lighting": {
        entity_id: "switch.living_automatic_lighting",
        device_id: "da_living",
        area_id: "living",
        platform: "dynamic_areas",
        translation_key: "auto_lighting",
      },
      "switch.living_keep_lights_on": {
        entity_id: "switch.living_keep_lights_on",
        device_id: "da_living",
        area_id: "living",
        platform: "dynamic_areas",
        translation_key: "presence_hold",
      },
      "number.living_dark_threshold_low": {
        entity_id: "number.living_dark_threshold_low",
        device_id: "da_living",
        area_id: "living",
        platform: "dynamic_areas",
        entity_category: "config",
        translation_key: "dark_threshold_low",
      },
      "switch.house_circadian": {
        entity_id: "switch.house_circadian",
        device_id: "dl_house",
        platform: "dynamic_lighting",
      },
      "sensor.house_circadian_color_temperature": {
        entity_id: "sensor.house_circadian_color_temperature",
        device_id: "dl_house",
        platform: "dynamic_lighting",
        translation_key: "color_temperature",
      },
      "sensor.house_circadian_manual_overrides": {
        entity_id: "sensor.house_circadian_manual_overrides",
        device_id: "dl_house",
        platform: "dynamic_lighting",
        entity_category: "diagnostic",
        translation_key: "manual_overrides",
      },
      "number.house_circadian_min_kelvin": {
        entity_id: "number.house_circadian_min_kelvin",
        device_id: "dl_house",
        platform: "dynamic_lighting",
        entity_category: "config",
        translation_key: "min_kelvin",
      },
      "binary_sensor.tesla_public_key_server_status": {
        entity_id: "binary_sensor.tesla_public_key_server_status",
        device_id: "tpk_srv",
        platform: "tesla_public_key",
        entity_category: "diagnostic",
        translation_key: "server_status",
      },
    },
    states: {
      "light.living_lamp": { entity_id: "light.living_lamp", state: "on", attributes: { friendly_name: "Living lamp" } },
      "light.house_lights": {
        entity_id: "light.house_lights",
        state: "on",
        attributes: {
          friendly_name: "House lights",
          entity_id: ["light.living_lamp"],
          is_dynamic_areas_group: true,
          group_scope: "house",
          group_role: "all",
          scope_id: "house",
        },
      },
      "light.living_lights": {
        entity_id: "light.living_lights",
        state: "on",
        attributes: {
          friendly_name: "Living room lights",
          entity_id: ["light.living_lamp"],
          is_dynamic_areas_group: true,
          group_scope: "area",
          group_role: "all",
          scope_id: "living",
        },
      },
      "sensor.living_temp_1": { entity_id: "sensor.living_temp_1", state: "21.0", attributes: { device_class: "temperature", unit_of_measurement: "°C" } },
      "sensor.living_temp_2": { entity_id: "sensor.living_temp_2", state: "22.0", attributes: { device_class: "temperature", unit_of_measurement: "°C" } },
      "sensor.living_temperature": {
        entity_id: "sensor.living_temperature",
        state: "21.5",
        attributes: {
          friendly_name: "Living room temperature",
          device_class: "temperature",
          unit_of_measurement: "°C",
          entity_id: ["sensor.living_temp_1", "sensor.living_temp_2"],
          is_dynamic_areas_aggregate: true,
          aggregation_method: "median",
          min_value: 21.0,
          max_value: 22.0,
          source_count: 2,
          scope_type: "area",
          scope_id: "living",
        },
      },
      "switch.living_automatic_lighting": { entity_id: "switch.living_automatic_lighting", state: "on", attributes: { friendly_name: "Automatic lighting" } },
      "switch.living_keep_lights_on": { entity_id: "switch.living_keep_lights_on", state: "off", attributes: { friendly_name: "Keep lights on" } },
      "number.living_dark_threshold_low": { entity_id: "number.living_dark_threshold_low", state: "150", attributes: { min: 0, max: 10000, step: 10, unit_of_measurement: "lx", is_inherited: true } },
      "switch.house_circadian": { entity_id: "switch.house_circadian", state: "on", attributes: { friendly_name: "House circadian" } },
      "sensor.house_circadian_color_temperature": { entity_id: "sensor.house_circadian_color_temperature", state: "3400", attributes: { unit_of_measurement: "K" } },
      "sensor.house_circadian_manual_overrides": { entity_id: "sensor.house_circadian_manual_overrides", state: "0", attributes: { managed_lights: ["light.living_lamp"] } },
      "number.house_circadian_min_kelvin": { entity_id: "number.house_circadian_min_kelvin", state: "2200", attributes: { min: 1800, max: 4000, step: 50, unit_of_measurement: "K" } },
      "binary_sensor.tesla_public_key_server_status": { entity_id: "binary_sensor.tesla_public_key_server_status", state: "off", attributes: { friendly_name: "Tesla public key server status" } },
    },
  };
}

test("integrations: auto-discovers Dynamic Areas & Dynamic Lighting, deduplicates light groups, and respects opt-out", () => {
  installMockStorage();
  const hass = buildEcosystemHass({ isAdmin: true });
  const options = resolveStrategyOptions({});

  assert.equal(isDynamicAreasLightGroup(hass, "light.living_lights"), true);
  assert.equal(isDynamicAreasLightGroup(hass, "light.living_lamp"), false);

  // Auto-discovers Dynamic Areas house group as master all_lights_entity and excludes synthetic groups from bulbs
  assert.equal(resolveMasterLightEntity(hass, options), "light.house_lights");
  assert.deepEqual(getHouseLightEntities(hass, options), ["light.living_lamp"]);

  const eco = discoverEcosystemIntegrations(hass, options);
  assert.equal(eco.dynamicAreas.enabled, true);
  assert.equal(eco.dynamicLighting.enabled, true);
  assert.equal(eco.teslaPublicKey.enabled, true);
  assert.equal(eco.dynamicLighting.profiles.length, 1);

  // UI opt-out disables Dynamic Areas cleanly without YAML changes
  setIntegrationUiOverride("dynamic_areas", false, null);
  assert.equal(isIntegrationEnabled("dynamic_areas", options), false);
  assert.equal(discoverDynamicAreas(hass, options).enabled, false);

  // Reset UI override; YAML false still disables strictly
  setIntegrationUiOverride("dynamic_areas", null, null);
  const yamlDisabled = resolveStrategyOptions({ integrations: { dynamic_lighting: false } });
  assert.equal(discoverDynamicLighting(hass, yamlDisabled).enabled, false);
});

test("integrations: collapses underlying source sensors visually behind aggregate sensors", () => {
  installMockStorage();
  const hass = buildEcosystemHass();
  const allSensors = [
    "sensor.living_temp_1",
    "sensor.living_temp_2",
    "sensor.living_temperature",
  ];

  const grouped = collapseAggregateSensors(hass, allSensors, { collapsed: true });
  assert.deepEqual(grouped.visibleEntityIds, ["sensor.living_temperature"]);
  assert.equal(grouped.aggregateInfoById.get("sensor.living_temperature")?.sourceCount, 2);

  const expanded = collapseAggregateSensors(hass, allSensors, { collapsed: false });
  assert.deepEqual(expanded.visibleEntityIds, allSensors);
});

test("integrations: gates settings UI to admins by default and surfaces views/health cleanly", () => {
  installMockStorage();
  const adminHass = buildEcosystemHass({ isAdmin: true });
  const parentHass = buildEcosystemHass({ isAdmin: false });
  const options = resolveStrategyOptions(DEFAULT_OPTIONS);

  assert.equal(canViewIntegrationSettings(adminHass, options), true);
  assert.equal(canViewIntegrationSettings(parentHass, options), false);
  assert.equal(
    canViewIntegrationSettings(parentHass, { integrations: { settings_visibility: "all" } }),
    true
  );

  // More view includes Integrations & settings tile for admin, hides it for non-admin parents
  const adminMore = generateMoreView(options, adminHass);
  const parentMore = generateMoreView(options, parentHass);
  const adminHasSettingsTile = JSON.stringify(adminMore).includes("integrations_settings");
  const parentHasSettingsTile = JSON.stringify(parentMore).includes("integrations_settings");
  assert.equal(adminHasSettingsTile, true);
  assert.equal(parentHasSettingsTile, false);

  // Lights view embeds dynamic_lighting_bar; Room view embeds integrated room_lights_header without duplicate smart lights
  const lightsView = generateLightsView(options, adminHass);
  assert.equal(JSON.stringify(lightsView).includes("dynamic_lighting_bar"), true);

  const roomView = generateRoomView(options, adminHass, "living");
  const roomJson = JSON.stringify(roomView);
  assert.equal(roomJson.includes("#room-settings"), true);
  assert.equal(roomJson.includes("room_settings_popup"), true);
  assert.equal(roomJson.includes("light.living_lamp"), true);

  // Integrations settings view renders native HA Sections with headings, scope lists, and opt_out_grid
  const settingsView = generateIntegrationsSettingsView(options, adminHass);
  assert.equal(settingsView.path, "integrations_settings");
  const settingsJson = JSON.stringify(settingsView);
  assert.equal(settingsJson.includes("da_scope_list"), true);
  assert.equal(settingsJson.includes("dl_profile_list"), true);
  assert.equal(settingsJson.includes("opt_out_grid"), true);

  // Tesla Public Key Server offline surfaces in Needs attention
  const health = evaluateSystemAttentionSnapshot(adminHass, options);
  assert.equal(health.hasAttention, true);
  assert.equal(
    health.unavailableEntityIds.includes("binary_sensor.tesla_public_key_server_status"),
    true
  );
});

test("integrations v2.1.0-beta05: native entities popup config, conditional sections, filter chips, light grouping, and desktop clearance", () => {
  installMockStorage();
  const hass = buildEcosystemHass({ isAdmin: true });
  // Simulate Dynamic Areas v1.0.0-beta04+ where service devices have NO area_id
  hass.devices.da_living.area_id = null;
  hass.entities["sensor.living_temperature"].area_id = null;
  hass.entities["sensor.house_temperature"] = {
    entity_id: "sensor.house_temperature",
    device_id: "da_house",
    platform: "dynamic_areas",
    translation_key: "temperature",
  };
  hass.states["sensor.house_temperature"] = {
    entity_id: "sensor.house_temperature",
    state: "21.2",
    attributes: {
      friendly_name: "House temperature",
      device_class: "temperature",
      unit_of_measurement: "°C",
      entity_id: ["sensor.living_temp_1", "sensor.living_temp_2"],
      is_dynamic_areas_aggregate: true,
      scope_type: "house",
      scope_id: "house",
    },
  };
  hass.entities["select.living_darkness_mode"] = {
    entity_id: "select.living_darkness_mode",
    device_id: "da_living",
    platform: "dynamic_areas",
    entity_category: "config",
    translation_key: "darkness_mode",
  };
  hass.entities["select.living_schedule_mode"] = {
    entity_id: "select.living_schedule_mode",
    device_id: "da_living",
    platform: "dynamic_areas",
    entity_category: "config",
    translation_key: "schedule_mode",
  };
  hass.entities["time.living_active_after"] = {
    entity_id: "time.living_active_after",
    device_id: "da_living",
    platform: "dynamic_areas",
    entity_category: "config",
    translation_key: "active_after",
  };
  hass.states["select.living_darkness_mode"] = {
    entity_id: "select.living_darkness_mode",
    state: "sensor_fallback_dark",
    attributes: {
      friendly_name: "Living room Darkness mode",
      options: ["sensor_fallback_dark", "always_dark", "follow_sun"],
      is_inherited: false,
    },
  };
  hass.states["select.living_schedule_mode"] = {
    entity_id: "select.living_schedule_mode",
    state: "always",
    attributes: {
      friendly_name: "Living room Active schedule",
      options: ["always", "time_window"],
      is_inherited: true,
    },
  };
  hass.states["time.living_active_after"] = {
    entity_id: "time.living_active_after",
    state: "07:00:00",
    attributes: {
      friendly_name: "Living room Active after",
      is_inherited: true,
    },
  };

  // Area aggregate without device area_id still resolves to 'living'; house roll-up is flagged
  assert.equal(resolveSensorEffectiveAreaId(hass, "sensor.living_temperature"), "living");
  assert.equal(isRollupDynamicAreasAggregate(hass, "sensor.living_temperature"), false);
  assert.equal(isRollupDynamicAreasAggregate(hass, "sensor.house_temperature"), true);

  // Filter chip attrs render data-tab cleanly for Integrations & settings tab switching
  const chipHtml = renderFilterChipHtml({
    label: "Dynamic Lighting",
    icon: "mdi:sun-clock-outline",
    isActive: false,
    attrs: 'data-tab="dynamic_lighting" role="tab"',
  });
  assert.equal(chipHtml.includes('data-tab="dynamic_lighting"'), true);

  // Native entities card builder strips redundant scope prefix and filters missing entities
  const entitiesCard = buildEntitiesCardConfig(
    hass,
    ["select.living_darkness_mode", "number.living_dark_threshold_low", "sensor.does_not_exist"],
    { scopePrefix: "Living room" }
  );
  assert.equal(entitiesCard.type, "entities");
  assert.equal(entitiesCard.show_header_toggle, false);
  assert.equal(entitiesCard.state_color, true);
  assert.equal(entitiesCard.entities.length, 2);
  assert.equal(entitiesCard.entities[0].name, "Darkness mode");

  // Conditional scope sections hide lux thresholds under always_dark and hide time window unless selected
  const da = discoverDynamicAreas(hass, resolveStrategyOptions({}));
  const livingScope = da.scopesByKey.get("area:living");
  assert.ok(livingScope);
  const planSensor = buildScopeDynamicAreasSections(hass, livingScope, "da");
  assert.equal(planSensor.showLuxRows, true);
  assert.equal(planSensor.showTimeRows, false);
  assert.equal(planSensor.customCount, 1);
  assert.equal(countCustomConfigEntities(hass, livingScope).customCount, 1);
  const darknessSec = planSensor.sections.find((s) => s.key === "darkness");
  assert.equal(darknessSec.entities.some((e) => e.translationKey === "dark_threshold_low"), true);
  const scheduleSec = planSensor.sections.find((s) => s.key === "schedule");
  assert.equal(scheduleSec.entities.some((e) => e.translationKey === "active_after"), false);

  // Switch to always_dark + time_window -> lux hides, time window appears
  assert.equal(isDarknessModeUsingLuxSensor("always_dark"), false);
  hass.states["select.living_darkness_mode"].state = "always_dark";
  hass.states["select.living_schedule_mode"].state = "time_window";
  const planAlwaysDark = buildScopeDynamicAreasSections(hass, livingScope, "da");
  assert.equal(planAlwaysDark.showLuxRows, false);
  assert.equal(planAlwaysDark.showTimeRows, true);
  const darknessSec2 = planAlwaysDark.sections.find((s) => s.key === "darkness");
  assert.equal(darknessSec2.entities.some((e) => e.translationKey === "dark_threshold_low"), false);
  const scheduleSec2 = planAlwaysDark.sections.find((s) => s.key === "schedule");
  assert.equal(scheduleSec2.entities.some((e) => e.translationKey === "active_after"), true);

  // Light brightness grouping puts dimmable (2-row) lights before on/off-only (1-row) lights
  hass.entities["light.living_candles"] = { entity_id: "light.living_candles", area_id: "living", platform: "zha" };
  hass.entities["light.living_table"] = { entity_id: "light.living_table", area_id: "living", platform: "zha" };
  hass.entities["scene.living_gaming"] = { entity_id: "scene.living_gaming", area_id: "living", platform: "homeassistant" };
  hass.states["light.living_candles"] = {
    entity_id: "light.living_candles",
    state: "off",
    attributes: { friendly_name: "Candles", supported_color_modes: ["onoff"] },
  };
  hass.states["light.living_table"] = {
    entity_id: "light.living_table",
    state: "on",
    attributes: { friendly_name: "Table lamp", supported_color_modes: ["color_temp"], brightness: 200 },
  };
  hass.states["light.living_lamp"].attributes.supported_color_modes = ["brightness"];
  hass.states["scene.living_gaming"] = {
    entity_id: "scene.living_gaming",
    state: "scening",
    attributes: { friendly_name: "Gaming" },
  };

  assert.deepEqual(
    groupLightsByBrightnessSupport(hass, [
      "light.living_candles",
      "light.living_table",
      "light.living_lamp",
    ]),
    ["light.living_table", "light.living_lamp", "light.living_candles"]
  );

  // Room view uses native heading with Keep lights on + All off + #room-settings gear badges,
  // and separates Scenes under a subtitle heading after grouped lights
  const roomView = generateRoomView(resolveStrategyOptions(DEFAULT_OPTIONS), hass, "living");
  const lightsSection = roomView.sections.find((sec) =>
    (sec.cards || []).some(
      (c) => c.type === "heading" && c.icon === "mdi:lightbulb-group-outline"
    )
  );
  assert.ok(lightsSection);
  const leftCards = lightsSection.cards;
  const lightsHeading = leftCards[0];
  assert.equal(lightsHeading.type, "heading");
  assert.equal(
    lightsHeading.badges.some((b) => b.tap_action?.navigation_path === "#room-settings"),
    true
  );
  assert.equal(
    lightsHeading.badges.some((b) => b.tap_action?.perform_action === "switch.turn_on"),
    true
  );
  const lightIdsInOrder = leftCards
    .filter((c) => c.type === "tile" && String(c.entity || "").startsWith("light."))
    .map((c) => c.entity);
  assert.equal(lightIdsInOrder[lightIdsInOrder.length - 1], "light.living_candles");
  const sceneHeadingIdx = leftCards.findIndex(
    (c) => c.type === "heading" && c.heading_style === "subtitle" && c.icon === "mdi:palette-outline"
  );
  const sceneCardIdx = leftCards.findIndex((c) => c.type === "custom:mj-scene-card");
  assert.ok(sceneHeadingIdx > 0 && sceneCardIdx === sceneHeadingIdx + 1);

  // Home view floor headings include Dynamic Areas temperature/humidity badges and contextual All off
  hass.devices.da_ground = { id: "da_ground", name: "Ground floor", model: "Floor" };
  hass.entities["sensor.ground_floor_temperature"] = {
    entity_id: "sensor.ground_floor_temperature",
    device_id: "da_ground",
    platform: "dynamic_areas",
    translation_key: "temperature",
  };
  hass.entities["sensor.ground_floor_humidity"] = {
    entity_id: "sensor.ground_floor_humidity",
    device_id: "da_ground",
    platform: "dynamic_areas",
    translation_key: "humidity",
  };
  hass.entities["light.ground_floor_lights"] = {
    entity_id: "light.ground_floor_lights",
    device_id: "da_ground",
    platform: "dynamic_areas",
    translation_key: "lights",
  };
  hass.states["sensor.ground_floor_temperature"] = {
    entity_id: "sensor.ground_floor_temperature",
    state: "21.4",
    attributes: { device_class: "temperature", scope_type: "floor", scope_id: "ground" },
  };
  hass.states["sensor.ground_floor_humidity"] = {
    entity_id: "sensor.ground_floor_humidity",
    state: "43",
    attributes: { device_class: "humidity", scope_type: "floor", scope_id: "ground" },
  };
  hass.states["light.ground_floor_lights"] = {
    entity_id: "light.ground_floor_lights",
    state: "on",
    attributes: { is_dynamic_areas_group: true, group_scope: "floor", group_role: "all", scope_id: "ground" },
  };
  const homeView = generateHomeView(resolveStrategyOptions(DEFAULT_OPTIONS), hass);
  const floorHeading = homeView.sections
    .flatMap((sec) => sec.cards || [])
    .find((c) => c.type === "heading" && c.heading === "Ground floor");
  assert.ok(floorHeading);
  assert.equal(
    floorHeading.badges.some((b) => b.entity === "sensor.ground_floor_temperature"),
    true
  );
  assert.equal(
    floorHeading.badges.some((b) => b.entity === "sensor.ground_floor_humidity"),
    true
  );
  assert.equal(
    floorHeading.badges.some(
      (b) => b.tap_action?.perform_action === "light.turn_off" && b.tap_action?.target?.entity_id === "light.ground_floor_lights"
    ),
    true
  );

  // Desktop bottom spacer accounts for floating mini-player across all navbar positions
  assert.equal(
    computeNavbarSpacerHeight({ isDesktop: true, desktopPosition: "top", hasMediaOverlay: false }),
    0
  );
  assert.equal(
    computeNavbarSpacerHeight({ isDesktop: true, desktopPosition: "top", hasMediaOverlay: true }),
    96
  );
  assert.equal(
    computeNavbarSpacerHeight({ isDesktop: true, desktopPosition: "bottom", hasMediaOverlay: true }),
    180
  );
  assert.equal(
    computeNavbarSpacerHeight({ isDesktop: false, mobileMode: "docked", hasMediaOverlay: true }),
    184
  );
});
