/**
 * Native Home Assistant section and area heading builders.
 */

import { localizeAreaName } from "../helpers/localization.js";

/**
 * Builds a standard native heading card with optional icon, navigation path, and inline badges.
 *
 * @param {string} headingText - Localized Sentence case heading text.
 * @param {string} [icon] - Optional MDI icon.
 * @param {Object} [headingOptions={}] - Style, navigation, tapAction, badges, visibility.
 * @returns {Object} Native heading card configuration.
 */
export function buildSectionHeading(headingText, icon = undefined, headingOptions = {}) {
  const {
    headingStyle = "title",
    navigationPath = undefined,
    tapAction = undefined,
    badges = undefined,
    visibility = undefined,
  } = headingOptions;

  const headingConfig = {
    type: "heading",
    heading: headingText,
    heading_style: headingStyle,
  };

  if (icon) {
    headingConfig.icon = icon;
  }
  if (tapAction) {
    headingConfig.tap_action = tapAction;
  } else if (navigationPath) {
    headingConfig.tap_action = {
      action: "navigate",
      navigation_path: navigationPath,
    };
  }
  if (Array.isArray(badges) && badges.length > 0) {
    headingConfig.badges = badges;
  }
  if (Array.isArray(visibility) && visibility.length > 0) {
    headingConfig.visibility = visibility;
  }

  return headingConfig;
}

/**
 * Builds a clickable Area subtitle heading that navigates directly to room_<area_id>.
 *
 * @param {Object} areaEntry - Home Assistant area registry object.
 * @param {Object} [headingOptions={}] - Optional badges, headingStyle, visibility.
 * @returns {Object} Native heading card configuration.
 */
export function buildAreaNavigationHeading(areaEntry, headingOptions = {}) {
  const displayName = headingOptions.options
    ? localizeAreaName(areaEntry, headingOptions.options, headingOptions.language || "en")
    : areaEntry.name;
  return buildSectionHeading(displayName, areaEntry.icon || "mdi:home-outline", {
    headingStyle: headingOptions.headingStyle || "subtitle",
    navigationPath: `room_${areaEntry.area_id}`,
    badges: headingOptions.badges,
    visibility: headingOptions.visibility,
  });
}
