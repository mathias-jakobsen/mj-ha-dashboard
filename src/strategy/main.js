/**
 * MJ Home Dashboard Strategy entrypoint (< 100 lines).
 * Loads all first-party custom cards and registers dashboard + lazy view strategies.
 */
import "../cards/mj-activity-card.js";
import "../cards/mj-area-card.js";
import "../cards/mj-automations-card.js";
import "../cards/mj-batteries-card.js";
import "../cards/mj-cover-card.js";
import "../cards/mj-devices-card.js";
import "../cards/mj-dynamic-lighting-card.js";
import "../cards/mj-energy-price-card.js";
import "../cards/mj-home-badges-card.js";
import "../cards/mj-integrations-settings-card.js";
import "../cards/mj-media-player-card.js";
import "../cards/mj-music-card.js";
import "../cards/mj-nav-tile-card.js";
import "../cards/mj-navbar-card.js";
import "../cards/mj-popup-card.js";
import "../cards/mj-quick-launcher-card.js";
import "../cards/mj-room-context-card.js";
import "../cards/mj-scene-card.js";
import "../cards/mj-sensors-card.js";
import "../cards/mj-system-health-card.js";
import "../cards/mj-todo-card.js";
import "../cards/mj-tv-card.js";
import "../cards/mj-vehicle-card.js";
import "../cards/mj-vehicle-map-card.js";
import "../cards/mj-weather-card.js";
import { loadSharedCardHelpers } from "../cards/shared/ui_helpers.js";
import { resolveStrategyOptions } from "./config/defaults.js";
import { installAttentionAutoSeen } from "./helpers/attention_seen.js";
import { installPageTransitions } from "./helpers/page_transitions.js";
import { installScrollMemory } from "./helpers/scroll_memory.js";
import { runStorageMaintenance } from "./helpers/storage.js";
import { generateDashboardConfig } from "./views/dashboard.js";
import { generateEnergyView } from "./views/energy.js";
import { generateHomeView } from "./views/home.js";
import { generateMoreView } from "./views/more.js";
import { generateRoomView } from "./views/room.js";
import * as secondaryViews from "./views/secondary.js";
import { generateSystemDetailView, generateSystemView } from "./views/system.js";
import { generateVehicleDetailView, generateVehiclesView } from "./views/vehicles.js";

function defineStrategyElement(tagName, generateCallback) {
  if (customElements.get(tagName)) {
    return;
  }
  class StrategyElement extends HTMLElement {
    static async generate(config, hass) {
      return generateCallback(config, hass);
    }
  }
  customElements.define(tagName, StrategyElement);
}

const STRATEGY_REGISTRATIONS = [
  ["ll-strategy-dashboard-mj-home", (config, hass) => generateDashboardConfig(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-home", (config, hass) => generateHomeView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-room", (config, hass) => generateRoomView(resolveStrategyOptions(config), hass, config.area_id)],
  ["ll-strategy-view-mj-home-energy", (config, hass) => generateEnergyView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-vehicles", (config, hass) => generateVehiclesView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-vehicle", (config, hass) => generateVehicleDetailView(resolveStrategyOptions(config), hass, config.vehicle_slug)],
  ["ll-strategy-view-mj-home-more", (config, hass) => generateMoreView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-lights", (config, hass) => secondaryViews.generateLightsView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-climate", (config, hass) => secondaryViews.generateClimateView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-media", (config, hass) => secondaryViews.generateMediaView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-security", (config, hass) => secondaryViews.generateSecurityView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-sensors", (config, hass) => secondaryViews.generateSensorsView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-calendar", (config, hass) => secondaryViews.generateCalendarView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-todo", (config, hass) => secondaryViews.generateTodoView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-automations", (config, hass) => secondaryViews.generateAutomationsView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-weather", (config, hass) => secondaryViews.generateWeatherView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-system", (config, hass) => generateSystemView(resolveStrategyOptions(config), hass)],
  ["ll-strategy-view-mj-home-system-detail", (config, hass) => generateSystemDetailView(resolveStrategyOptions(config), hass, config.detail_mode)],
];

for (const [tagName, generateCallback] of STRATEGY_REGISTRATIONS) {
  defineStrategyElement(tagName, generateCallback);
}

runStorageMaintenance();
installAttentionAutoSeen();
installScrollMemory();
installPageTransitions();
loadSharedCardHelpers();

window.customStrategies = window.customStrategies || [];
if (!window.customStrategies.some((item) => item.type === "mj-home" && item.strategyType === "dashboard")) {
  window.customStrategies.push({
    type: "mj-home",
    strategyType: "dashboard",
    name: "MJ Home dashboard",
    description: "Unified, minimalist, registry-driven dashboard with native tile-style cards and HA popups.",
  });
}
