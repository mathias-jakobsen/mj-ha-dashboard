/**
 * Native Home Assistant heading and rich device-block builders.
 * Device headings automatically show domain-appropriate icons, battery badges, connectivity badges,
 * and clickable links to /config/devices/device/<id>, paired with compact live entity tiles.
 */

import {
  getDeviceDisplayName,
  getDeviceKeyEntities,
  resolveDeviceAreaId,
  resolveDeviceBatteryEntity,
  resolveDeviceIcon,
  resolveDeviceStatusEntity,
} from "../helpers/registries.js";
import { buildEntityTileCard, resolveSensorDeviceClassColor } from "./cards.js";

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
  return buildSectionHeading(areaEntry.name, areaEntry.icon || "mdi:home-outline", {
    headingStyle: headingOptions.headingStyle || "subtitle",
    navigationPath: `room_${areaEntry.area_id}`,
    badges: headingOptions.badges,
    visibility: headingOptions.visibility,
  });
}

/**
 * Builds a clickable Device heading navigating to /config/devices/device/<device_id>.
 * Automatically displays a smart icon, inline battery badge, optional connectivity badge,
 * and optional Area badge when rendered outside a room subview.
 *
 * @param {Object} deviceEntry - Home Assistant device registry object.
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [headingOptions={}] - Set includeAreaBadge=false inside room subviews.
 * @returns {{ headingCard: Object, badgeEntityIds: Set<string> }} Heading card and badge entity set.
 */
export function buildDeviceHeadingWithMetadata(deviceEntry, hass, headingOptions = {}) {
  const { includeAreaBadge = true, headingStyle = "subtitle", options = {} } = headingOptions;
  const badges = [];
  const badgeEntityIds = new Set();

  const batteryEntityId = resolveDeviceBatteryEntity(hass, deviceEntry?.id, options);
  if (batteryEntityId) {
    badgeEntityIds.add(batteryEntityId);
    const batteryBadge = {
      type: "entity",
      entity: batteryEntityId,
      tap_action: { action: "more-info" },
    };
    const batteryColor = resolveSensorDeviceClassColor(hass, batteryEntityId);
    if (batteryColor) {
      batteryBadge.color = batteryColor;
    }
    badges.push(batteryBadge);
  }

  const statusEntityId = resolveDeviceStatusEntity(hass, deviceEntry?.id, options);
  if (statusEntityId) {
    badgeEntityIds.add(statusEntityId);
    badges.push({
      type: "entity",
      entity: statusEntityId,
      tap_action: { action: "more-info" },
    });
  }

  const resolvedAreaId = resolveDeviceAreaId(hass, deviceEntry?.id);
  if (includeAreaBadge && resolvedAreaId && hass?.areas?.[resolvedAreaId]) {
    const areaEntry = hass.areas[resolvedAreaId];
    badges.push({
      type: "button",
      text: areaEntry.name,
      icon: areaEntry.icon || "mdi:home-outline",
      tap_action: {
        action: "navigate",
        navigation_path: `room_${areaEntry.area_id}`,
      },
    });
  }

  const deviceIcon = resolveDeviceIcon(hass, deviceEntry?.id, options);
  const headingCard = buildSectionHeading(getDeviceDisplayName(deviceEntry), deviceIcon, {
    headingStyle,
    navigationPath: `/config/devices/device/${deviceEntry.id}`,
    badges,
  });

  return { headingCard, badgeEntityIds };
}

/**
 * Builds a rich native Device block: clickable Device heading (with smart icon, battery badge,
 * and connectivity badge) followed by compact 2-column tiles of its key live entities.
 *
 * @param {Object} deviceEntry - Home Assistant device registry object.
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} [blockOptions={}] - includeAreaBadge, options, maxTiles.
 * @returns {Array<Object>} Array of cards (heading + compact entity tiles).
 */
export function buildDeviceBlockCards(deviceEntry, hass, blockOptions = {}) {
  const { includeAreaBadge = false, options = {}, maxTiles = 4 } = blockOptions;
  const { headingCard, badgeEntityIds } = buildDeviceHeadingWithMetadata(deviceEntry, hass, {
    includeAreaBadge,
    headingStyle: "subtitle",
    options,
  });

  const keyEntityIds = getDeviceKeyEntities(hass, deviceEntry?.id, options, {
    excludeEntityIds: badgeEntityIds,
    maxCount: maxTiles,
  });

  const entityTileCards = keyEntityIds.map((entityId) =>
    buildEntityTileCard(hass, entityId, {
      useEntityNameOnly: true,
      compact: true,
      gridOptions: { columns: 6 },
    })
  );

  return [headingCard, ...entityTileCards];
}
