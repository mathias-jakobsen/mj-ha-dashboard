/**
 * Native Home Assistant view header badges for the minimalist Home view.
 * Ambient context only (persons, weather, house mode) — System attention lives prominently
 * in Zone 1 and as a live navbar dot so it never hides off-screen in horizontal mobile scroll.
 */

import {
  getEntitiesByDomain,
  getPersonEntities,
  resolveWeatherEntity,
} from "../helpers/registries.js";

/**
 * Builds the Home view top header badges list using native HA entity badges.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Merged strategy options.
 * @param {string} language - Resolved UI language code.
 * @returns {Array<Object>} Array of native badge configurations.
 */
export function buildHomeHeaderBadges(hass, options, language) {
  void language;
  const badges = [];
  const usePopups = options?.navigation?.use_popups !== false;
  const badgeOptions = options?.home?.badges || {};

  // 1. Person presence badges (auto-discovered).
  if (badgeOptions.show_persons !== false) {
    const personEntities = getPersonEntities(hass, options);
    for (const personEntityId of personEntities) {
      badges.push({
        type: "entity",
        entity: personEntityId,
        show_name: true,
        show_state: true,
        show_entity_picture: true,
        tap_action: { action: "more-info" },
      });
    }
  }

  // 2. Primary weather badge (configured or auto-discovered) — tap opens compact #weather popup, hold opens full Weather view.
  if (badgeOptions.show_weather !== false) {
    const weatherEntityId = resolveWeatherEntity(hass, options);
    if (weatherEntityId) {
      badges.push({
        type: "entity",
        entity: weatherEntityId,
        color: "blue",
        show_name: false,
        show_state: true,
        state_content: ["state", "temperature"],
        tap_action: usePopups
          ? { action: "navigate", navigation_path: "#weather" }
          : { action: "navigate", navigation_path: "weather" },
        hold_action: { action: "navigate", navigation_path: "weather" },
      });
    }
  }

  // 3. Auto-discovered alarm control panel badge (shown only when a visible alarm panel exists).
  if (badgeOptions.show_alarm !== false) {
    const alarmEntities = getEntitiesByDomain(hass, "alarm_control_panel", options);
    if (alarmEntities.length > 0) {
      badges.push({
        type: "entity",
        entity: alarmEntities[0],
        show_name: false,
        show_state: true,
        tap_action: { action: "more-info" },
        hold_action: { action: "navigate", navigation_path: "security" },
      });
    }
  }

  // 4. Optional house mode badge (direct native more-info unless quick_scenes are configured).
  if (badgeOptions.show_house_mode !== false) {
    const houseModeEntityId = options?.home?.house_mode_entity;
    const hasQuickScenes =
      Array.isArray(options?.home?.quick_scenes) && options.home.quick_scenes.length > 0;
    if (houseModeEntityId && hass?.states?.[houseModeEntityId]) {
      badges.push({
        type: "entity",
        entity: houseModeEntityId,
        color: "purple",
        show_name: false,
        show_state: true,
        tap_action:
          usePopups && hasQuickScenes
            ? { action: "navigate", navigation_path: "#house-mode" }
            : { action: "more-info" },
      });
    }
  }

  return badges;
}
