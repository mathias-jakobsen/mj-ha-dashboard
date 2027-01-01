/**
 * Secondary domain views reachable from the More hub:
 * Lights, Climate, Media, Security & cameras, Calendar & to-do lists, Sensors, and Automations.
 * All domain views are grouped by Home Assistant's exact Floor -> Area order for effortless orientation.
 */

import { resolveLanguage, t } from "../config/translations.js";
import {
  buildCoverCard,
  buildEmptyStateCard,
  buildEntityTileCard,
  buildIntegratedCameraCard,
  buildMediaPlayerCard,
  buildTvCard,
  collectCameraDeviceExtras,
} from "../builders/cards.js";
import { buildAreaNavigationHeading, buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard, buildNavbarSection } from "../builders/navbar.js";
import {
  buildActiveLightsPopup,
  buildDynamicLightingProfilePopup,
  buildOverlayFooterSection,
  buildScopeSettingsPopup,
  buildSecurityActivityPopup,
  buildSecurityOutdoorPopup,
  buildSecurityPerimeterPopup,
  isPopupsEnabled,
} from "../builders/popups.js";
import {
  getEntitiesByDomain,
  getEntityRegistryEntry,
  getHouseLightEntities,
  getHouseMediaEntities,
  getHouseSafetyMotionEntities,
  getHouseSecurityCollections,
  groupEntitiesByFloorAndArea,
  hasEnergyView,
  resolveEntityAreaId,
  resolveFloorIcon,
  resolveMasterLightEntity,
  sortLightEntitiesByPriority,
} from "../helpers/registries.js";
import {
  canViewIntegrationSettings,
  discoverDynamicAreas,
  discoverDynamicLighting,
  findDynamicLightingProfilesForLights,
} from "../helpers/integrations.js";
import { groupLightsByBrightnessSupport } from "../helpers/capabilities.js";
import {
  localizeAreaName,
  localizeFloorName,
  localizeTerm,
  pickCardLocalizationConfig,
} from "../helpers/localization.js";
import { isHassAdminUser } from "../helpers/system_health.js";
import { isTvMediaPlayer } from "../helpers/tv_remote.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { OUTDOOR_FLOOR_ICONS, isWeatherRadarCameraEntity } from "../helpers/weather.js";
import { orCondition, screenCondition, stateCondition } from "../helpers/visibility.js";

function getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet = null) {
  return {
    hasEnergy: hasEnergyView(hass, options, vehicleEntityIdSet),
    hasVehicles: vehicles.length > 0,
  };
}

/**
 * Shared Floor -> Area section builder for any domain view.
 * Produces one clean section per Floor containing clickable Area headers and area-scoped cards.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} entityIds - Entities to group.
 * @param {Object} options - Merged strategy options.
 * @param {string} language - Resolved UI language.
 * @param {Function} renderEntityCard - Callback (entityId, isInsideArea) -> card config.
 * @param {Object} [fallbackConfig={}] - Fallback heading text & icon for unassigned entities.
 * @returns {Array<Object>} Array of sections.
 */
function buildFloorAndAreaSections(
  hass,
  entityIds,
  options,
  language,
  renderEntityCard,
  fallbackConfig = {}
) {
  const { floorSections, unassignedAreaGroups, unassignedEntities } =
    groupEntitiesByFloorAndArea(hass, entityIds, options);
  const columnSpan = Number(fallbackConfig.columnSpan ?? 3);

  const sections = [];

  for (const floorSection of floorSections) {
    const cards = [
      buildSectionHeading(
        localizeFloorName(floorSection.floor, options, language),
        resolveFloorIcon(floorSection.floor)
      ),
    ];
    for (const areaGroup of floorSection.areaGroups) {
      cards.push(
        buildAreaNavigationHeading(areaGroup.area, {
          headingStyle: "subtitle",
          options,
          language,
        })
      );
      for (const entityId of areaGroup.entities) {
        cards.push(renderEntityCard(entityId, true));
      }
    }
    sections.push({ type: "grid", column_span: columnSpan, cards });
  }

  if (unassignedAreaGroups.length > 0) {
    const cards = [buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group")];
    for (const areaGroup of unassignedAreaGroups) {
      cards.push(
        buildAreaNavigationHeading(areaGroup.area, {
          headingStyle: "subtitle",
          options,
          language,
        })
      );
      for (const entityId of areaGroup.entities) {
        cards.push(renderEntityCard(entityId, true));
      }
    }
    sections.push({ type: "grid", column_span: columnSpan, cards });
  }

  if (unassignedEntities.length > 0) {
    sections.push({
      type: "grid",
      column_span: columnSpan,
      cards: [
        buildSectionHeading(
          fallbackConfig.title || t("rooms.other_areas", language),
          fallbackConfig.icon || "mdi:home-outline"
        ),
        ...unassignedEntities.map((entityId) => renderEntityCard(entityId, false)),
      ],
    });
  }

  return sections;
}

/**
 * Generates the dedicated Lights & Scenes view:
 * - Top full-width Scenes grid (auto-discovered visible scene.* entities with room subtitles).
 * - All house lights grouped vertically by Floor -> Area (column_span: 3, 2-col bottom-slider tiles).
 */
export function generateLightsView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const filterOptions = { excludedVehicleEntitySet: vehicleEntityIdSet };

  const houseLightEntities = getHouseLightEntities(hass, options, vehicleEntityIdSet);
  const houseSceneEntities = getEntitiesByDomain(hass, "scene", options, filterOptions);
  const masterLightEntity = resolveMasterLightEntity(hass, options);
  const dynamicAreasBundle = discoverDynamicAreas(hass, options);
  const dynamicLightingBundle = discoverDynamicLighting(hass, options);
  const isAdminUser = isHassAdminUser(hass);
  const canConfigSettings = canViewIntegrationSettings(hass, options);
  const houseScope = dynamicAreasBundle.enabled
    ? dynamicAreasBundle.scopesByKey.get("house") || null
    : null;
  const hasHouseDefaults =
    canConfigSettings && Boolean(houseScope && houseScope.configEntities.length > 0);
  const customZoneScopes = dynamicAreasBundle.enabled
    ? dynamicAreasBundle.allScopes.filter((scope) => scope.scopeType === "zone" && scope.lights?.all)
    : [];
  const lightsSettingsPopups = [];
  if (hasHouseDefaults) {
    lightsSettingsPopups.push(
      buildScopeSettingsPopup(hass, options, language, houseScope, { hash: "#house-settings" })
    );
  }
  if (canConfigSettings && dynamicLightingBundle.enabled) {
    dynamicLightingBundle.profiles.forEach((profile, idx) => {
      if (profile.configEntities.length > 0 || profile.enabledSwitch) {
        lightsSettingsPopups.push(
          buildDynamicLightingProfilePopup(hass, options, language, profile, {
            hash: `#dl-profile-${idx}`,
          })
        );
      }
    });
  }
  if (canConfigSettings && customZoneScopes.length > 0) {
    customZoneScopes.forEach((zone, idx) => {
      if (zone.configEntities.length > 0 || zone.autoLightingSwitch) {
        lightsSettingsPopups.push(
          buildScopeSettingsPopup(hass, options, language, zone, {
            hash: `#zone-settings-${idx}`,
          })
        );
      }
    });
  }
  const houseDefaultsBadge = hasHouseDefaults
    ? {
        type: "button",
        text: t("integrations.house_defaults", language),
        icon: "mdi:cog-outline",
        tap_action: {
          action: "navigate",
          navigation_path: "#house-settings",
        },
      }
    : null;
  const turnOffAllTarget =
    masterLightEntity && hass?.states?.[masterLightEntity]
      ? masterLightEntity
      : houseLightEntities;

  const sections = [];

  // 1. Live Lights overview bar (visible when >= 1 light is on; tap opens area-grouped #active-lights popup).
  if (houseLightEntities.length > 0) {
    const activeLightConditions = houseLightEntities.map((lightId) => stateCondition(lightId, "on"));
    sections.push({
      type: "grid",
      column_span: 2,
      visibility: [orCondition(activeLightConditions)],
      cards: [
        buildSectionHeading(t("sections.active_lights", language), "mdi:lightbulb-on-outline"),
        {
          type: "custom:mj-quick-launcher-card",
          layout: "grid",
          card_surface: false,
          excluded_entities: options?.exclusions?.entities || [],
          items: [
            {
              kind: "active_lights",
              entities: houseLightEntities,
              master_entity: masterLightEntity || "",
              navigation_path: isPopupsEnabled(options) ? "#active-lights" : "lights",
            },
          ],
          grid_options: { columns: "full" },
        },
      ],
    });
  }

  let placedHouseDefaultsBadge = false;

  // 1b. Optional Dynamic Lighting live circadian profiles strip (admins only, opt-outable).
  if (isAdminUser && dynamicLightingBundle.enabled && dynamicLightingBundle.profiles.length > 0) {
    const dlHeadingBadges =
      houseDefaultsBadge && customZoneScopes.length === 0 ? [houseDefaultsBadge] : undefined;
    if (dlHeadingBadges) {
      placedHouseDefaultsBadge = true;
    }
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        buildSectionHeading(t("lights.dynamic_lighting", language), "mdi:sun-clock-outline", {
          badges: dlHeadingBadges,
        }),
        {
          type: "custom:mj-integrations-settings-card",
          mode: "dynamic_lighting_bar",
          settings_visibility: options?.integrations?.settings_visibility || "admin",
          integrations: options?.integrations || {},
          grid_options: { columns: "full", rows: "auto" },
        },
      ],
    });
  }

  // 1c. Optional Dynamic Areas custom Zones strip (admins only, shared open-plan room controllers).
  if (isAdminUser && customZoneScopes.length > 0) {
    const zoneHeadingBadges = houseDefaultsBadge ? [houseDefaultsBadge] : undefined;
    if (zoneHeadingBadges) {
      placedHouseDefaultsBadge = true;
    }
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        buildSectionHeading(t("lights.zones", language), "mdi:floor-plan", {
          badges: zoneHeadingBadges,
        }),
        {
          type: "custom:mj-integrations-settings-card",
          mode: "zones_bar",
          settings_visibility: options?.integrations?.settings_visibility || "admin",
          integrations: options?.integrations || {},
          grid_options: { columns: "full", rows: "auto" },
        },
      ],
    });
  }

  if (houseDefaultsBadge && !placedHouseDefaultsBadge) {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        buildSectionHeading(t("integrations.dynamic_areas", language), "mdi:floor-plan", {
          badges: [houseDefaultsBadge],
        }),
      ],
    });
  }

  // 2. Scenes right below overview so they are always immediately visible without drowning under active lights.
  if (houseSceneEntities.length > 0) {
    const sceneCards = houseSceneEntities.map((sceneEntityId) => {
      const areaId = resolveEntityAreaId(hass, sceneEntityId);
      const areaName = areaId && hass?.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      const cardConfig = {
        type: "custom:mj-scene-card",
        entity: sceneEntityId,
        grid_options: { columns: 6 },
      };
      if (areaName) {
        cardConfig.subtitle = areaName;
      }
      return cardConfig;
    });

    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        buildSectionHeading(t("lights.scenes", language), "mdi:palette-outline"),
        ...sceneCards,
      ],
    });
  }

  const { floorSections, unassignedAreaGroups, unassignedEntities } =
    groupEntitiesByFloorAndArea(hass, houseLightEntities, options);

  const buildAreaLightsCards = (areaGroup) => {
    const orderedAreaLights = groupLightsByBrightnessSupport(
      hass,
      sortLightEntitiesByPriority(hass, areaGroup.entities, options?.lighting?.priority_labels)
    );
    const areaId = areaGroup.area?.area_id || null;
    const areaScope =
      dynamicAreasBundle.enabled && areaId
        ? dynamicAreasBundle.areaScopeByAreaId.get(areaId) || null
        : null;
    const zoneScope =
      dynamicAreasBundle.enabled && areaId
        ? dynamicAreasBundle.zoneScopeByAreaId.get(areaId) || null
        : null;
    const effectiveHoldSwitch =
      areaScope?.presenceHoldSwitch || zoneScope?.presenceHoldSwitch || null;
    const areaBadges = [];

    // Show the same native "Keep lights on" heading toggle on every room with automatic lighting
    // (including zoned rooms, wired to the shared zone switch for easy access in place).
    if (effectiveHoldSwitch && hass?.states?.[effectiveHoldSwitch]) {
      areaBadges.push(
        {
          type: "button",
          text: t("rooms.keep_lights_on", language),
          icon: "mdi:hand-back-right-outline",
          visibility: [stateCondition(effectiveHoldSwitch, "off")],
          tap_action: {
            action: "perform-action",
            perform_action: "switch.turn_on",
            target: { entity_id: effectiveHoldSwitch },
          },
        },
        {
          type: "button",
          text: t("rooms.keep_lights_on", language),
          icon: "mdi:hand-back-right",
          color: "amber",
          visibility: [stateCondition(effectiveHoldSwitch, "on")],
          tap_action: {
            action: "perform-action",
            perform_action: "switch.turn_off",
            target: { entity_id: effectiveHoldSwitch },
          },
        }
      );
    }

    if (orderedAreaLights.length > 1) {
      areaBadges.push({
        type: "button",
        text: t("rooms.turn_off_area_lights", language),
        icon: "mdi:lightbulb-off-outline",
        visibility: [
          orCondition(orderedAreaLights.map((lightId) => stateCondition(lightId, "on"))),
        ],
        tap_action: {
          action: "perform-action",
          perform_action: "light.turn_off",
          target: { entity_id: orderedAreaLights },
        },
      });
    }

    return [
      buildAreaNavigationHeading(areaGroup.area, {
        headingStyle: "subtitle",
        badges: areaBadges.length > 0 ? areaBadges : undefined,
        options,
        language,
      }),
      ...orderedAreaLights.map((lightId) =>
        buildEntityTileCard(hass, lightId, {
          useEntityNameOnly: true,
          featuresPosition: "bottom",
          gridOptions: { columns: 6 },
          options,
          language,
        })
      ),
    ];
  };

  for (const floorSection of floorSections) {
    const cards = [
      buildSectionHeading(
        localizeFloorName(floorSection.floor, options, language),
        resolveFloorIcon(floorSection.floor)
      ),
      ...floorSection.areaGroups.flatMap(buildAreaLightsCards),
    ];
    sections.push({ type: "grid", column_span: 2, cards });
  }

  if (unassignedAreaGroups.length > 0) {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group"),
        ...unassignedAreaGroups.flatMap(buildAreaLightsCards),
      ],
    });
  }

  if (unassignedEntities.length > 0) {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [
        buildSectionHeading(t("lights.unassigned", language), "mdi:lightbulb-group-outline"),
        ...unassignedEntities.map((lightId) =>
          buildEntityTileCard(hass, lightId, {
            featuresPosition: "bottom",
            gridOptions: { columns: 6 },
          })
        ),
      ],
    });
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      column_span: 2,
      cards: [buildEmptyStateCard(t("lights.no_lights", language), "mdi:lightbulb-off-outline")],
    });
  }

  const activeLightsPopup = buildActiveLightsPopup(
    hass,
    options,
    language,
    houseLightEntities,
    { includeFullViewButton: false }
  );
  const overlayFooterSection = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet)),
      activeLightsPopup,
      ...lightsSettingsPopups,
    ],
    2
  );
  if (overlayFooterSection) {
    sections.push(overlayFooterSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.lights", language),
    path: "lights",
    icon: "mdi:lightbulb-group-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 2,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the Climate view grouped cleanly by Floor -> Area (thermostats, blinds, fans together per room).
 */
export function generateClimateView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const filterOptions = { excludedVehicleEntitySet: vehicleEntityIdSet };

  const climateEntities = [
    ...getEntitiesByDomain(hass, "climate", options, filterOptions),
    ...getEntitiesByDomain(hass, "cover", options, filterOptions),
    ...getEntitiesByDomain(hass, "fan", options, filterOptions),
    ...getEntitiesByDomain(hass, "humidifier", options, filterOptions),
    ...getEntitiesByDomain(hass, "water_heater", options, filterOptions),
  ];

  const sections = buildFloorAndAreaSections(
    hass,
    climateEntities,
    options,
    language,
    (entityId, isInsideArea) => {
      if (entityId.startsWith("cover.")) {
        return buildCoverCard(hass, entityId, {
          useEntityNameOnly: isInsideArea,
          gridOptions: { columns: 12 },
          options,
          language,
        });
      }
      return buildEntityTileCard(hass, entityId, {
        useEntityNameOnly: isInsideArea,
        featuresPosition: "bottom",
        gridOptions: { columns: 12 },
        options,
        language,
      });
    },
    { title: t("climate.thermostats", language), icon: "mdi:thermostat" }
  );

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      cards: [buildEmptyStateCard(t("climate.no_devices", language), "mdi:thermostat-off")],
    });
  }

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.climate", language),
    path: "climate",
    icon: "mdi:thermostat",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the Media view:
 * - When Music Assistant speakers are detected: renders the unified first-party `custom:mj-music-card`
 *   (player, global provider search, library browser, speaker grouping, transfer queue, queue view)
 *   plus a clean section below for non-Music Assistant players (TVs, Cast, etc.) with zero duplication.
 * - Without Music Assistant: falls back to conditional Playing now + Floor -> Area media tiles.
 */
export function generateMediaView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const mediaEntities = getHouseMediaEntities(hass, options, vehicleEntityIdSet);
  const entitiesRegistry = hass?.entities || {};

  const maMediaEntities = mediaEntities.filter(
    (entityId) => entitiesRegistry[entityId]?.platform === "music_assistant"
  );
  const nonMaMediaEntities = mediaEntities.filter(
    (entityId) => entitiesRegistry[entityId]?.platform !== "music_assistant"
  );
  const tvMediaEntities = nonMaMediaEntities.filter((entityId) => isTvMediaPlayer(hass, entityId));
  const otherMediaEntities = nonMaMediaEntities.filter(
    (entityId) => !isTvMediaPlayer(hass, entityId)
  );

  const sections = [];

  if (maMediaEntities.length > 0) {
    const devicesRegistry = hass?.devices || {};
    let maConfigEntryId = null;
    for (const maEntityId of maMediaEntities) {
      const entityEntry = entitiesRegistry[maEntityId];
      const deviceEntry = entityEntry?.device_id ? devicesRegistry[entityEntry.device_id] : null;
      const candidateId =
        entityEntry?.config_entry_id ||
        deviceEntry?.primary_config_entry ||
        (Array.isArray(deviceEntry?.config_entries) ? deviceEntry.config_entries[0] : null) ||
        null;
      if (candidateId) {
        maConfigEntryId = candidateId;
        break;
      }
    }

    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-music-card",
          language,
          default_tab: "library",
          entities: maMediaEntities,
          ...(maConfigEntryId ? { config_entry_id: maConfigEntryId } : {}),
          excluded_entities: options?.exclusions?.entities || [],
          excluded_labels: options?.exclusions?.labels || [],
          grid_options: { columns: "full", rows: "auto" },
        },
      ],
    });

    if (tvMediaEntities.length > 0 && otherMediaEntities.length > 0) {
      const otherHeading = t("media.other_non_tv_players", language);
      if (otherMediaEntities.length === 1) {
        // Wide desktop (>= 1280px, 3-col = 36 sub-cols): pair TV + single other player evenly at 50/50 (18+18).
        sections.push({
          type: "grid",
          column_span: 3,
          visibility: [screenCondition("(min-width: 1280px)")],
          cards: [
            buildSectionHeading(t("media.other_players", language), "mdi:television-speaker"),
            buildTvCard(hass, tvMediaEntities, {
              gridOptions: { columns: 18 },
              options,
              language,
            }),
            buildMediaPlayerCard(hass, otherMediaEntities[0], {
              gridOptions: { columns: 18 },
              options,
              language,
            }),
          ],
        });
      } else {
        // Wide desktop (>= 1280px, 3-col): TV takes 1/3 left column, Other players take 2/3 right column.
        sections.push({
          type: "grid",
          column_span: 1,
          visibility: [screenCondition("(min-width: 1280px)")],
          cards: [
            buildSectionHeading(t("media.tv", language), "mdi:television"),
            buildTvCard(hass, tvMediaEntities, {
              gridOptions: { columns: "full" },
              options,
              language,
            }),
          ],
        });
        sections.push({
          type: "grid",
          column_span: 2,
          visibility: [screenCondition("(min-width: 1280px)")],
          cards: [
            buildSectionHeading(otherHeading, "mdi:cast-audio"),
            ...otherMediaEntities.map((entityId) =>
              buildMediaPlayerCard(hass, entityId, {
                gridOptions: { columns: 12 },
                options,
                language,
              })
            ),
          ],
        });
      }
      // Mobile, Fold, tablet & narrow desktop (< 1280px): TV spans full width above, Other players balanced underneath.
      sections.push({
        type: "grid",
        column_span: 3,
        visibility: [screenCondition("(max-width: 1279px)")],
        cards: [
          buildSectionHeading(t("media.tv", language), "mdi:television"),
          buildTvCard(hass, tvMediaEntities, {
            gridOptions: { columns: "full" },
            options,
            language,
          }),
        ],
      });
      sections.push({
        type: "grid",
        column_span: 3,
        visibility: [screenCondition("(max-width: 1279px)")],
        cards: [
          buildSectionHeading(otherHeading, "mdi:cast-audio"),
          ...otherMediaEntities.map((entityId, index) => {
            const isTrailingOdd =
              otherMediaEntities.length % 2 === 1 && index === otherMediaEntities.length - 1;
            return buildMediaPlayerCard(hass, entityId, {
              gridOptions: { columns: isTrailingOdd ? "full" : 12 },
              options,
              language,
            });
          }),
        ],
      });
    } else if (tvMediaEntities.length > 0) {
      // Single TV section without other non-MA players spans 2/3 cleanly on wide desktop (no cramped 1/3 orphan)
      // and full width on mobile/Fold/tablet.
      sections.push({
        type: "grid",
        column_span: 2,
        visibility: [screenCondition("(min-width: 1280px)")],
        cards: [
          buildSectionHeading(t("media.tv", language), "mdi:television"),
          buildTvCard(hass, tvMediaEntities, {
            gridOptions: { columns: "full" },
            options,
            language,
          }),
        ],
      });
      sections.push({
        type: "grid",
        column_span: 3,
        visibility: [screenCondition("(max-width: 1279px)")],
        cards: [
          buildSectionHeading(t("media.tv", language), "mdi:television"),
          buildTvCard(hass, tvMediaEntities, {
            gridOptions: { columns: "full" },
            options,
            language,
          }),
        ],
      });
    } else if (otherMediaEntities.length > 0) {
      const otherHeading = t("media.other_players", language);
      if (otherMediaEntities.length === 2) {
        // Wide desktop (>= 1280px, 3-col = 36 sub-cols): 18+18 = 50/50 full width.
        sections.push({
          type: "grid",
          column_span: 3,
          visibility: [screenCondition("(min-width: 1280px)")],
          cards: [
            buildSectionHeading(otherHeading, "mdi:cast-audio"),
            ...otherMediaEntities.map((entityId) =>
              buildMediaPlayerCard(hass, entityId, {
                gridOptions: { columns: 18 },
                options,
                language,
              })
            ),
          ],
        });
        // Tablet/Fold (2-col = 24 sub-cols) & mobile (1-col = 12 sub-cols): 12+12 = 50/50 on 2-col, stacked on phone.
        sections.push({
          type: "grid",
          column_span: 3,
          visibility: [screenCondition("(max-width: 1279px)")],
          cards: [
            buildSectionHeading(otherHeading, "mdi:cast-audio"),
            ...otherMediaEntities.map((entityId) =>
              buildMediaPlayerCard(hass, entityId, {
                gridOptions: { columns: 12 },
                options,
                language,
              })
            ),
          ],
        });
      } else {
        sections.push({
          type: "grid",
          column_span: 3,
          cards: [
            buildSectionHeading(otherHeading, "mdi:cast-audio"),
            ...otherMediaEntities.map((entityId, index) => {
              const isTrailingOdd =
                otherMediaEntities.length === 1 ||
                (otherMediaEntities.length % 2 === 1 && index === otherMediaEntities.length - 1);
              return buildMediaPlayerCard(hass, entityId, {
                gridOptions: { columns: isTrailingOdd ? "full" : 12 },
                options,
                language,
              });
            }),
          ],
        });
      }
    }
  } else {
    // Fallback when Music Assistant is not installed: conditional Playing now + Floor -> Area grid.
    if (mediaEntities.length > 0) {
      const activeConditions = [];
      const activeCards = [];
      for (const mediaEntityId of mediaEntities) {
        const isTv = hass?.states?.[mediaEntityId]?.attributes?.device_class === "tv";
        const statesToMatch = isTv
          ? ["on", "playing", "paused", "buffering"]
          : ["playing", "paused", "buffering"];
        const perEntityConditions = statesToMatch.map((st) => stateCondition(mediaEntityId, st));
        activeConditions.push(...perEntityConditions);
        activeCards.push(
          isTv
            ? buildTvCard(hass, mediaEntityId, {
                gridOptions: { columns: 12 },
                visibility: [orCondition(perEntityConditions)],
                options,
                language,
              })
            : buildMediaPlayerCard(hass, mediaEntityId, {
                gridOptions: { columns: 12 },
                visibility: [orCondition(perEntityConditions)],
                options,
                language,
              })
        );
      }

      sections.push({
        type: "grid",
        column_span: 3,
        visibility: [orCondition(activeConditions)],
        cards: [
          buildSectionHeading(t("sections.playing_now", language), "mdi:speaker-play", {
            badges: [
              {
                type: "button",
                text: t("actions.pause_all", language),
                icon: "mdi:pause",
                tap_action: {
                  action: "perform-action",
                  perform_action: "media_player.media_pause",
                  target: { entity_id: mediaEntities },
                },
              },
            ],
          }),
          ...activeCards,
        ],
      });
    }

    sections.push(
      ...buildFloorAndAreaSections(
        hass,
        mediaEntities,
        options,
        language,
        (entityId, isInsideArea) =>
          isTvMediaPlayer(hass, entityId)
            ? buildTvCard(hass, entityId, {
                useEntityNameOnly: isInsideArea,
                gridOptions: { columns: 12 },
                options,
                language,
              })
            : buildMediaPlayerCard(hass, entityId, {
                useEntityNameOnly: isInsideArea,
                gridOptions: { columns: 12 },
                options,
                language,
              }),
        { title: t("media.unassigned", language), icon: "mdi:speaker-multiple" }
      )
    );
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      cards: [buildEmptyStateCard(t("media.no_players", language), "mdi:speaker-off")],
    });
  }

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.media", language),
    path: "media",
    icon: "mdi:speaker-multiple",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

const PERIMETER_SAFETY_CLASSES = new Set([
  "door",
  "window",
  "garage_door",
  "opening",
  "moisture",
  "smoke",
  "gas",
  "carbon_monoxide",
  "tamper",
  "vibration",
  "problem",
]);

function buildAreaQualifiedTileName(hass, entityId, options = null, language = "en") {
  const stateObject = hass?.states?.[entityId];
  const rawFriendly = String(stateObject?.attributes?.friendly_name || entityId).trim();
  const areaId = resolveEntityAreaId(hass, entityId);
  const areaEntry = areaId ? hass?.areas?.[areaId] : null;
  const areaName = areaEntry?.name ? String(areaEntry.name).trim() : "";

  const entityEntry = getEntityRegistryEntry(hass, entityId);
  let deviceName = "";
  if (entityEntry?.device_id) {
    let currentDeviceId = entityEntry.device_id;
    const visited = new Set();
    while (currentDeviceId && !visited.has(currentDeviceId)) {
      visited.add(currentDeviceId);
      const dev = hass?.devices?.[currentDeviceId];
      if (!dev) break;
      const candidate = String(dev.name_by_user || dev.name || "").trim();
      if (candidate) {
        deviceName = candidate;
      }
      currentDeviceId = dev.parent_device_id || dev.via_device_id_parent || null;
    }
  }

  let label = rawFriendly;
  if (
    deviceName &&
    !label.toLowerCase().includes(deviceName.toLowerCase()) &&
    label.toLowerCase() !== areaName.toLowerCase()
  ) {
    label = `${deviceName} ${label}`;
  }

  if (!areaName) {
    return options ? localizeTerm(label, options, language) : label;
  }

  const localizedAreaName = options
    ? localizeAreaName(areaEntry, options, language)
    : areaName;

  // Strip area prefix if already present so we can format cleanly as "Area · Label".
  if (label.toLowerCase().startsWith(areaName.toLowerCase())) {
    const rest = label.slice(areaName.length).replace(/^[\s\-–—·:]+/, "").trim();
    if (rest.length >= 2) {
      label = rest.charAt(0).toUpperCase() + rest.slice(1);
    } else {
      return localizedAreaName;
    }
  }

  // Trim trailing generic "sensor" word when qualified with room name so half-width tiles stay crisp.
  const compactLabel = label.replace(/\s+sensor$/i, "").trim();
  const finalLabel = compactLabel.length >= 2 ? compactLabel : label;
  const localizedLabel = options ? localizeTerm(finalLabel, options, language) : finalLabel;
  return `${localizedAreaName} · ${localizedLabel}`;
}

/**
 * Generates the redesigned Security view (v15, balanced max_columns: 2):
 * 1. Live Security overview status band (Doors & safety, Camera activity, Indoor activity).
 * 2. Integrated Camera sections (50/50 side-by-side for 2 cameras) pairing each live feed
 *    with its own AI detection badges (Person, Vehicle, Animal, Motion) and optional Pre-siren button.
 * 3. Dedicated Doors, locks & safety section (separated cleanly from everyday motion sensors).
 * 4. Vertical Floor -> Area Indoor activity & presence overview (excluding camera sensors already shown).
 */
export function generateSecurityView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const filterOptions = { excludedVehicleEntitySet: vehicleEntityIdSet };

  const cameraEntities = getEntitiesByDomain(hass, "camera", options, filterOptions).filter(
    (cameraId) => !isWeatherRadarCameraEntity(hass, cameraId)
  );
  const securityCollections = getHouseSecurityCollections(hass, options, vehicleEntityIdSet);
  const lockEntities = securityCollections.locks;
  const alarmEntities = securityCollections.alarms;
  const doorWindowEntities = securityCollections.doorsWindows;
  const safetyMotionEntities = getHouseSafetyMotionEntities(hass, options, vehicleEntityIdSet);

  // Map camera AI detection binary_sensors and siren buttons directly onto their parent camera device.
  const cameraExtras = collectCameraDeviceExtras(hass, options, cameraEntities, filterOptions);
  const cameraAssignedSensorSet = cameraExtras.assignedSensorIds;

  // Separate perimeter/safety sensors (doors, windows, valves, smoke, leak, vibration, tamper) from indoor motion/presence.
  const valveEntities = getEntitiesByDomain(hass, "valve", options, filterOptions);
  const perimeterSafetyIds = Array.from(
    new Set([
      ...lockEntities,
      ...valveEntities,
      ...doorWindowEntities,
      ...securityCollections.alerts,
      ...securityCollections.extraEntities,
      ...safetyMotionEntities.filter((sensorId) => {
        if (cameraAssignedSensorSet.has(sensorId)) {
          return false;
        }
        const dc = hass?.states?.[sensorId]?.attributes?.device_class || "";
        return PERIMETER_SAFETY_CLASSES.has(dc);
      }),
    ])
  );

  const outdoorEntitySet = new Set(options?.weather?.outdoor_entities || []);
  const outdoorAreaIdSet = new Set([
    ...(options?.weather?.outdoor_area_ids || []),
    ...(options?.security?.outdoor_area_ids || []),
  ]);
  const outdoorFloorIdSet = new Set(options?.security?.outdoor_floor_ids || []);
  for (const [floorId, floorEntry] of Object.entries(hass?.floors || {})) {
    const floorIcon = String(floorEntry?.icon || "").toLowerCase();
    if (floorIcon && OUTDOOR_FLOOR_ICONS.has(floorIcon)) {
      outdoorFloorIdSet.add(floorId);
    }
  }

  const isOutdoorSensor = (sensorId) => {
    if (outdoorEntitySet.has(sensorId)) {
      return true;
    }
    const areaId = resolveEntityAreaId(hass, sensorId);
    if (!areaId) {
      return false;
    }
    if (outdoorAreaIdSet.has(areaId)) {
      return true;
    }
    const floorId = hass?.areas?.[areaId]?.floor_id;
    return Boolean(floorId && outdoorFloorIdSet.has(floorId));
  };

  // Indoor activity strictly excludes camera AI sensors and outdoor areas/floors.
  const indoorPresenceIds = safetyMotionEntities.filter(
    (sensorId) =>
      !cameraAssignedSensorSet.has(sensorId) &&
      !perimeterSafetyIds.includes(sensorId) &&
      !isOutdoorSensor(sensorId)
  );

  // Outdoor activity gathers camera AI detections and any standalone outdoor motion/presence sensors.
  const outdoorActivitySensorIds = Array.from(
    new Set([
      ...Array.from(cameraAssignedSensorSet),
      ...safetyMotionEntities.filter(
        (sensorId) => !perimeterSafetyIds.includes(sensorId) && isOutdoorSensor(sensorId)
      ),
    ])
  );

  const sections = [];

  // Live Security overview status tiles (shared between mobile top strip and desktop right sidebar).
  const usePopups = isPopupsEnabled(options);
  const overviewItems = [];
  if (perimeterSafetyIds.length > 0) {
    overviewItems.push({
      kind: "security_perimeter",
      entities: perimeterSafetyIds,
      ...(usePopups ? { navigation_path: "#security-perimeter" } : {}),
    });
  }
  const allActivitySensorIds = indoorPresenceIds;
  if (allActivitySensorIds.length > 0) {
    overviewItems.push({
      kind: "security_presence",
      entities: allActivitySensorIds,
      ...(usePopups ? { navigation_path: "#security-activity" } : {}),
    });
  }
  if (outdoorActivitySensorIds.length > 0) {
    overviewItems.push({
      kind: "security_outdoor",
      entities: outdoorActivitySensorIds,
      ...(usePopups ? { navigation_path: "#security-outdoor" } : {}),
    });
  }

  // 1. Mobile, Fold & tablet (< 1280px): compact frameless status strip at top.
  if (overviewItems.length > 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      visibility: [screenCondition("(max-width: 1279px)")],
      cards: [
        {
          type: "custom:mj-quick-launcher-card",
          layout: "grid",
          card_surface: false,
          excluded_entities: options?.exclusions?.entities || [],
          items: overviewItems,
          grid_options: { columns: "full" },
        },
      ],
    });
  }

  // 2. Primary left column (column_span: 2 on desktop): Alarm panel (if present) + Integrated Camera feeds (2 per row on desktop when 2+ cameras).
  const primaryCards = [
    ...alarmEntities.map((alarmId) => ({
      type: "alarm-panel",
      entity: alarmId,
      grid_options: { columns: "full" },
    })),
  ];
  const cameraGridColumns = cameraEntities.length >= 2 ? 12 : "full";
  for (const cameraId of cameraEntities) {
    primaryCards.push(
      buildIntegratedCameraCard(hass, cameraId, options, language, {
        extras: cameraExtras,
        gridOptions: { columns: cameraGridColumns },
      })
    );
  }

  const showInlinePerimeter = !usePopups && perimeterSafetyIds.length > 0;
  const hasRightSidebar = overviewItems.length > 0 || showInlinePerimeter;
  if (primaryCards.length > 0) {
    sections.push({
      type: "grid",
      column_span: hasRightSidebar ? 2 : 3,
      cards: primaryCards,
    });
  }

  // 3. Right sidebar (column_span: 1 on desktop, matching Home 2+1 rhythm):
  //    Desktop framed Overview panel (Doors & safety, Indoor activity, Outdoor activity popups).
  //    Inline Doors, locks & safety tiles are only rendered as fallback when popups are disabled.
  if (hasRightSidebar) {
    const rightSidebarCards = [];
    if (overviewItems.length > 0) {
      rightSidebarCards.push(
        buildSectionHeading(t("sections.home_overview", language), "mdi:shield-check-outline", {
          ...(showInlinePerimeter ? { visibility: [screenCondition("(min-width: 1280px)")] } : {}),
        }),
        {
          type: "custom:mj-quick-launcher-card",
          layout: "sidebar",
          card_surface: false,
          excluded_entities: options?.exclusions?.entities || [],
          items: overviewItems,
          ...(showInlinePerimeter ? { visibility: [screenCondition("(min-width: 1280px)")] } : {}),
          grid_options: { columns: "full" },
        }
      );
    }
    if (showInlinePerimeter) {
      rightSidebarCards.push(
        buildSectionHeading(t("security.doors_and_safety", language), "mdi:shield-lock-outline"),
        ...perimeterSafetyIds.map((entityId) => {
          const isControl = entityId.startsWith("lock.") || entityId.startsWith("valve.");
          return buildEntityTileCard(hass, entityId, {
            name: buildAreaQualifiedTileName(hass, entityId, options, language),
            compact: !isControl,
            inlineControl: isControl,
            gridOptions: isControl ? { columns: 12 } : { columns: 6 },
            options,
            language,
          });
        })
      );
    }
    sections.push({
      type: "grid",
      column_span: primaryCards.length > 0 ? 1 : 3,
      ...(!showInlinePerimeter ? { visibility: [screenCondition("(min-width: 1280px)")] } : {}),
      cards: rightSidebarCards,
    });
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [buildEmptyStateCard(t("security.no_devices", language), "mdi:shield-check-outline")],
    });
  }

  const securityPopups = [
    buildSecurityPerimeterPopup(hass, options, language, perimeterSafetyIds),
    buildSecurityActivityPopup(hass, options, language, allActivitySensorIds),
    buildSecurityOutdoorPopup(hass, options, language, outdoorActivitySensorIds),
  ].filter(Boolean);
  const securityOverlayFooter = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet)),
      ...securityPopups,
    ],
    3
  );
  if (securityOverlayFooter) {
    sections.push(securityOverlayFooter);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.security", language),
    path: "security",
    icon: "mdi:shield-home-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the Calendar view from discovered calendar.* entities.
 */
export function generateCalendarView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const calendarEntities = getEntitiesByDomain(hass, "calendar", options);

  const sections = [];

  if (calendarEntities.length > 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        buildSectionHeading(t("calendar.schedule", language), "mdi:calendar-month-outline"),
        {
          type: "calendar",
          initial_view: "listWeek",
          entities: calendarEntities,
          grid_options: { columns: "full", rows: 10 },
        },
      ],
    });
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        buildEmptyStateCard(t("calendar.no_calendars", language), "mdi:calendar-blank-outline"),
      ],
    });
  }

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.calendar", language),
    path: "calendar",
    icon: "mdi:calendar-month-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the standalone To-do view powered by custom:mj-todo-card with user-scoping,
 * multi-select batch moving between lists, and completed item cleanup.
 */
export function generateTodoView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const todoEntities = getEntitiesByDomain(hass, "todo", options);
  const todoOptions = options?.todo || {};

  const sections = [];

  if (todoEntities.length > 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-todo-card",
          mode: "page",
          language,
          entities: todoEntities,
          todo_options: todoOptions,
          hide_completed: todoOptions.default_show_completed !== true,
          grid_options: { columns: "full" },
        },
      ],
    });
  } else {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        buildEmptyStateCard(t("todo.no_lists", language), "mdi:checkbox-marked-outline"),
      ],
    });
  }

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.todo", language),
    path: "todo",
    icon: "mdi:checkbox-marked-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}

/**
 * Generates the filterable Sensors directory view powered by custom:mj-sensors-card.
 */
export function generateSensorsView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);

  const excludedEntities = Array.from(
    new Set([...(options?.exclusions?.entities || []), ...Array.from(vehicleEntityIdSet)])
  );

  const sections = [
    {
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-sensors-card",
          language,
          ...(pickCardLocalizationConfig(options)
            ? { localization: pickCardLocalizationConfig(options) }
            : {}),
          show_filters: true,
          excluded_entities: excludedEntities,
          excluded_areas: options?.exclusions?.areas || [],
          excluded_labels: options?.exclusions?.labels || [],
          grid_options: { columns: "full" },
        },
      ],
    },
  ];

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.sensors", language),
    path: "sensors",
    icon: "mdi:chart-box-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    sections,
  };
}

/**
 * Generates the filterable Automations directory view powered by custom:mj-automations-card.
 */
export function generateAutomationsView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);

  const sections = [
    {
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-automations-card",
          show_filters: true,
          excluded_entities: options?.exclusions?.entities || [],
          grid_options: { columns: "full" },
        },
      ],
    },
  ];

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.automations", language),
    path: "automations",
    icon: "mdi:robot-outline",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    sections,
  };
}

/**
 * Generates the dedicated full Weather, Sun & Moon view powered by custom:mj-weather-card.
 */
export function generateWeatherView(options, hass) {
  const language = resolveLanguage(options, hass);
  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);

  const sections = [
    {
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:mj-weather-card",
          entity: "",
          home_weather_entity: options?.weather?.entity || null,
          locations: options?.weather?.locations || [],
          mode: "full",
          show_radar: options?.weather?.show_radar !== false,
          radar_entity: options?.weather?.radar_entity || null,
          radar_url: options?.weather?.radar_url || null,
          outdoor_entities: options?.weather?.outdoor_entities || [],
          outdoor_area_ids: options?.weather?.outdoor_area_ids || [],
          excluded_entities: options?.exclusions?.entities || [],
          excluded_labels: options?.exclusions?.labels || [],
          vehicle_label: options?.vehicles?.label || "vehicle",
          grid_options: { columns: "full" },
        },
      ],
    },
  ];

  const navbarSection = buildNavbarSection(
    options,
    language,
    getNavbarFlags(hass, options, vehicles, vehicleEntityIdSet),
    3
  );
  if (navbarSection) {
    sections.push(navbarSection);
  }

  const useNavbar = options?.navigation?.use_navbar !== false;

  return {
    title: t("views.weather", language),
    path: "weather",
    icon: "mdi:weather-partly-cloudy",
    ...(useNavbar ? { subview: true } : {}),
    type: "sections",
    max_columns: 3,
    sections,
  };
}
