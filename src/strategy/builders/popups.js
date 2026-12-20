/**
 * First-party hash-triggered popup builders powered by custom:mj-popup-card (zero HACS dependencies).
 * Header actions ("All off", "Pause", "Open all", "Close all", "Full view") live cleanly
 * in sub_buttons inside the popup header instead of cluttering the popup body.
 */

import { t } from "../config/translations.js";
import {
  buildCameraCard,
  buildCoverCard,
  buildEmptyStateCard,
  buildEnergyChartCard,
  buildEntityTileCard,
  buildMediaPlayerCard,
} from "./cards.js";
import {
  buildAreaNavigationHeading,
  buildSectionHeading,
} from "./headings.js";
import {
  getEntitiesByDomain,
  getEntityRegistryEntry,
  getHouseSafetyMotionEntities,
  groupEntitiesByFloorAndArea,
  resolveEntityAreaId,
  resolveFloorIcon,
  resolveWeatherEntity,
  sortLightEntitiesByPriority,
} from "../helpers/registries.js";
import { buildDeviceCardUnavailableConfig } from "../helpers/system_health.js";
import {
  anyEntityActiveVisibility,
  orCondition,
  stateCondition,
} from "../helpers/visibility.js";

export function isPopupsEnabled(options) {
  return options?.navigation?.use_popups !== false;
}

function buildNativeStylePopup(hash, title, icon, contentCards, popupOptions = {}) {
  const popupConfig = {
    type: "custom:mj-popup-card",
    hash,
    name: title,
    icon,
    width_desktop: popupOptions.widthDesktop || "580px",
    cards: contentCards,
  };

  if (Array.isArray(popupOptions.subButtons) && popupOptions.subButtons.length > 0) {
    popupConfig.sub_buttons = popupOptions.subButtons;
  }

  return popupConfig;
}

export function buildOverlayFooterSection(overlayCards, columnSpan = 3) {
  const validCards = (overlayCards || []).filter(Boolean);
  if (validCards.length === 0) {
    return null;
  }

  return {
    type: "grid",
    column_span: columnSpan,
    cards: validCards,
  };
}

/**
 * Builds the #energy HA-style pop-up with clean "Full view" header action button and full chart body.
 */
export function buildEnergyPopup(hass, options, language) {
  if (!isPopupsEnabled(options)) {
    return null;
  }

  const chartCard = buildEnergyChartCard(hass, options, { fullWidth: true });
  if (!chartCard) {
    return null;
  }
  if (chartCard.type === "custom:mj-energy-price-card") {
    chartCard.show_title = false;
  }

  return buildNativeStylePopup(
    "#energy",
    t("sections.electricity_prices", language),
    "mdi:flash",
    [chartCard],
    {
      widthDesktop: "680px",
      subButtons: [
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "energy",
          },
        },
      ],
    }
  );
}

/**
 * Builds the #active-lights HA-style pop-up with a clean "All off" header action button
 * and 2-column light tiles (bottom brightness sliders) grouped in HA's exact Floor -> Area order.
 */
export function buildActiveLightsPopup(
  hass,
  options,
  language,
  houseLightEntities,
  popupOptions = {}
) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(houseLightEntities) ||
    houseLightEntities.length === 0
  ) {
    return null;
  }

  const includeFullViewButton = popupOptions.includeFullViewButton !== false;
  const masterLightEntity = options?.lighting?.all_lights_entity;
  const turnOffTarget =
    masterLightEntity && hass?.states?.[masterLightEntity]
      ? masterLightEntity
      : houseLightEntities;

  const contentCards = [
    {
      ...buildEmptyStateCard(t("lights.all_off", language), "mdi:lightbulb-off-outline"),
      visibility: [
        {
          condition: "and",
          conditions: houseLightEntities.map((lightId) => ({
            condition: "state",
            entity: lightId,
            state_not: "on",
          })),
        },
      ],
    },
  ];
  const { floorSections, unassignedAreaGroups, unassignedEntities } =
    groupEntitiesByFloorAndArea(hass, houseLightEntities, options);

  const pushAreaLightsGroup = (areaGroup) => {
    const orderedAreaLights = sortLightEntitiesByPriority(
      hass,
      areaGroup.entities,
      options?.lighting?.priority_labels
    );
    const areaActiveVisibility = anyEntityActiveVisibility(orderedAreaLights, ["on"]);
    contentCards.push(
      buildAreaNavigationHeading(areaGroup.area, {
        headingStyle: "subtitle",
        visibility: areaActiveVisibility,
      })
    );

    contentCards.push({
      type: "grid",
      columns: 2,
      columns_md: 3,
      columns_lg: 4,
      square: false,
      visibility: areaActiveVisibility,
      cards: orderedAreaLights.map((lightEntityId) =>
        buildEntityTileCard(hass, lightEntityId, {
          useEntityNameOnly: true,
          featuresPosition: "bottom",
          visibility: [stateCondition(lightEntityId, "on")],
        })
      ),
    });
  };

  const hasFloors = floorSections.length > 0;
  for (const floorSection of floorSections) {
    const floorEntities = floorSection.areaGroups.flatMap((group) => group.entities);
    const floorActiveVisibility = anyEntityActiveVisibility(floorEntities, ["on"]);
    contentCards.push(
      buildSectionHeading(floorSection.floor.name, resolveFloorIcon(floorSection.floor), {
        headingStyle: "title",
        visibility: floorActiveVisibility,
      })
    );
    for (const areaGroup of floorSection.areaGroups) {
      pushAreaLightsGroup(areaGroup);
    }
  }

  if (unassignedAreaGroups.length > 0) {
    if (hasFloors) {
      const unassignedAreaEntities = unassignedAreaGroups.flatMap((group) => group.entities);
      contentCards.push(
        buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group", {
          headingStyle: "title",
          visibility: anyEntityActiveVisibility(unassignedAreaEntities, ["on"]),
        })
      );
    }
    for (const areaGroup of unassignedAreaGroups) {
      pushAreaLightsGroup(areaGroup);
    }
  }

  if (unassignedEntities.length > 0) {
    const unassignedActiveVisibility = anyEntityActiveVisibility(unassignedEntities, ["on"]);
    contentCards.push(
      buildSectionHeading(t("lights.unassigned", language), "mdi:lightbulb-group-outline", {
        headingStyle: hasFloors ? "title" : "subtitle",
        visibility: unassignedActiveVisibility,
      })
    );
    contentCards.push({
      type: "grid",
      columns: 2,
      columns_md: 3,
      columns_lg: 4,
      square: false,
      visibility: unassignedActiveVisibility,
      cards: unassignedEntities.map((lightEntityId) =>
        buildEntityTileCard(hass, lightEntityId, {
          featuresPosition: "bottom",
          visibility: [stateCondition(lightEntityId, "on")],
        })
      ),
    });
  }

  const subButtons = [
    {
      name: t("actions.turn_off_all", language),
      icon: "mdi:lightbulb-off-outline",
      show_name: true,
      show_icon: true,
      show_background: true,
      tap_action: {
        action: "perform-action",
        perform_action: "light.turn_off",
        target: { entity_id: turnOffTarget },
      },
    },
  ];
  if (includeFullViewButton) {
    subButtons.push({
      name: t("energy.open_full_view", language),
      icon: "mdi:open-in-new",
      show_name: false,
      show_icon: true,
      show_background: true,
      tap_action: {
        action: "navigate",
        navigation_path: "lights",
      },
    });
  }

  return buildNativeStylePopup(
    "#active-lights",
    t("sections.active_lights", language),
    "mdi:lightbulb-on",
    contentCards,
    {
      widthDesktop: "820px",
      subButtons,
    }
  );
}

/**
 * Builds the #active-media HA-style pop-up showing currently playing/paused speakers and active TVs,
 * with a clean "Pause" and "Full view" header action bar.
 */
export function buildActiveMediaPopup(hass, options, language, houseMediaEntities) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(houseMediaEntities) ||
    houseMediaEntities.length === 0
  ) {
    return null;
  }

  const tvsByArea = new Map();
  for (const mediaEntityId of houseMediaEntities) {
    const isTv = hass?.states?.[mediaEntityId]?.attributes?.device_class === "tv";
    const areaId = resolveEntityAreaId(hass, mediaEntityId);
    if (isTv && areaId) {
      if (!tvsByArea.has(areaId)) {
        tvsByArea.set(areaId, []);
      }
      tvsByArea.get(areaId).push(mediaEntityId);
    }
  }

  const contentCards = houseMediaEntities.map((mediaEntityId) => {
    const isTv = hass?.states?.[mediaEntityId]?.attributes?.device_class === "tv";
    const areaId = !isTv ? resolveEntityAreaId(hass, mediaEntityId) : null;
    const sameAreaTvs = areaId ? tvsByArea.get(areaId) || [] : [];
    const rules = [
      {
        condition: "active_media",
        entity: mediaEntityId,
        ...(sameAreaTvs.length > 0 ? { same_area_tvs: sameAreaTvs } : {}),
      },
    ];
    return buildMediaPlayerCard(hass, mediaEntityId, {
      gridOptions: { columns: 12 },
      showGracePaused: true,
      visibility: rules,
    });
  });

  return buildNativeStylePopup(
    "#active-media",
    t("sections.playing_now", language),
    "mdi:speaker-play",
    contentCards,
    {
      widthDesktop: "580px",
      subButtons: [
        {
          name: t("actions.pause_all", language),
          icon: "mdi:pause",
          show_name: true,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "perform-action",
            perform_action: "media_player.media_pause",
            target: { entity_id: houseMediaEntities },
          },
        },
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "media",
          },
        },
      ],
    }
  );
}

/**
 * Builds the #covers HA-style pop-up for house blinds/covers with "Open all" and "Close all" header actions.
 */
export function buildCoversPopup(hass, options, language, houseCoverEntities) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(houseCoverEntities) ||
    houseCoverEntities.length === 0
  ) {
    return null;
  }

  const contentCards = [];
  const { floorSections, unassignedAreaGroups, unassignedEntities } =
    groupEntitiesByFloorAndArea(hass, houseCoverEntities, options);

  const pushAreaCoversGroup = (areaGroup) => {
    contentCards.push(
      buildAreaNavigationHeading(areaGroup.area, {
        headingStyle: "subtitle",
      })
    );
    contentCards.push({
      type: "grid",
      columns: 1,
      columns_md: 2,
      columns_lg: 2,
      square: false,
      cards: areaGroup.entities.map((coverEntityId) =>
        buildCoverCard(hass, coverEntityId, {
          useEntityNameOnly: true,
        })
      ),
    });
  };

  const hasFloors = floorSections.length > 0;
  for (const floorSection of floorSections) {
    contentCards.push(
      buildSectionHeading(floorSection.floor.name, resolveFloorIcon(floorSection.floor), {
        headingStyle: "title",
      })
    );
    for (const areaGroup of floorSection.areaGroups) {
      pushAreaCoversGroup(areaGroup);
    }
  }

  if (unassignedAreaGroups.length > 0) {
    if (hasFloors) {
      contentCards.push(
        buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group", {
          headingStyle: "title",
        })
      );
    }
    for (const areaGroup of unassignedAreaGroups) {
      pushAreaCoversGroup(areaGroup);
    }
  }

  if (unassignedEntities.length > 0) {
    if (hasFloors) {
      contentCards.push(
        buildSectionHeading(t("sections.blinds", language), "mdi:blinds", {
          headingStyle: "title",
        })
      );
    }
    contentCards.push({
      type: "grid",
      columns: 1,
      columns_md: 2,
      columns_lg: 2,
      square: false,
      cards: unassignedEntities.map((coverEntityId) =>
        buildCoverCard(hass, coverEntityId, {
          useEntityNameOnly: false,
        })
      ),
    });
  }

  return buildNativeStylePopup(
    "#covers",
    t("sections.blinds", language),
    "mdi:blinds",
    contentCards,
    {
      widthDesktop: "640px",
      subButtons: [
        {
          name: t("actions.open_all", language),
          icon: "mdi:blinds-open",
          show_name: true,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "perform-action",
            perform_action: "cover.open_cover",
            target: { entity_id: houseCoverEntities },
            confirmation: { text: t("confirm.open_all_blinds", language) },
          },
        },
        {
          name: t("actions.close_all", language),
          icon: "mdi:blinds",
          show_name: true,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "perform-action",
            perform_action: "cover.close_cover",
            target: { entity_id: houseCoverEntities },
            confirmation: { text: t("confirm.close_all_blinds", language) },
          },
        },
      ],
    }
  );
}

/**
 * Builds the #cameras HA-style pop-up matching the Security view's integrated camera presentation:
 * clickable area heading + live detection badges + optional siren trigger above each live camera feed.
 */
export function buildCamerasPopup(hass, options, language, houseCameraEntities) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(houseCameraEntities) ||
    houseCameraEntities.length === 0
  ) {
    return null;
  }

  const cameraDeviceIds = new Set(
    houseCameraEntities
      .map((cameraId) => getEntityRegistryEntry(hass, cameraId)?.device_id)
      .filter(Boolean)
  );
  const cameraDeviceToSensors = new Map();
  const cameraDeviceToSirenButton = new Map();

  if (hass && cameraDeviceIds.size > 0) {
    const safetyMotionEntities = getHouseSafetyMotionEntities(hass, options);
    for (const sensorId of safetyMotionEntities) {
      const deviceId = getEntityRegistryEntry(hass, sensorId)?.device_id;
      if (deviceId && cameraDeviceIds.has(deviceId)) {
        if (!cameraDeviceToSensors.has(deviceId)) {
          cameraDeviceToSensors.set(deviceId, []);
        }
        cameraDeviceToSensors.get(deviceId).push(sensorId);
      }
    }

    const allVisibleButtons = getEntitiesByDomain(hass, "button", options);
    for (const buttonId of allVisibleButtons) {
      const deviceId = getEntityRegistryEntry(hass, buttonId)?.device_id;
      if (deviceId && cameraDeviceIds.has(deviceId) && buttonId.toLowerCase().includes("siren")) {
        cameraDeviceToSirenButton.set(deviceId, buttonId);
      }
    }
  }

  const cameraBlockCards = [];
  for (const cameraId of houseCameraEntities) {
    const cameraEntry = getEntityRegistryEntry(hass, cameraId);
    const deviceId = cameraEntry?.device_id;
    const areaId = resolveEntityAreaId(hass, cameraId);
    const areaEntry = areaId ? hass?.areas?.[areaId] : null;
    const cameraTitle =
      areaEntry?.name || hass?.states?.[cameraId]?.attributes?.friendly_name || cameraId;

    const detectionIds = (deviceId ? cameraDeviceToSensors.get(deviceId) : null) || [];
    const headingBadges = detectionIds.slice(0, 4).map((sensorId) => ({
      type: "entity",
      entity: sensorId,
      show_state: false,
      tap_action: { action: "more-info" },
    }));

    const sirenButtonId = deviceId ? cameraDeviceToSirenButton.get(deviceId) : null;
    if (sirenButtonId) {
      const sirenLabel =
        hass?.states?.[sirenButtonId]?.attributes?.friendly_name || t("security.siren", language);
      headingBadges.push({
        type: "button",
        icon: "mdi:bullhorn-outline",
        text: sirenLabel,
        tap_action: {
          action: "perform-action",
          perform_action: "button.press",
          target: { entity_id: sirenButtonId },
          confirmation: {
            text: t("confirm.siren", language, { name: sirenLabel }),
          },
        },
      });
    }

    cameraBlockCards.push({
      type: "vertical-stack",
      cards: [
        buildSectionHeading(cameraTitle, "mdi:cctv", {
          headingStyle: "subtitle",
          navigationPath: areaEntry ? `room_${areaEntry.area_id}` : undefined,
          badges: headingBadges,
        }),
        buildCameraCard(cameraId),
      ],
    });
  }

  const hasMultipleCameras = cameraBlockCards.length > 1;
  const contentCards = [
    {
      type: "grid",
      columns: 1,
      columns_md: hasMultipleCameras ? 2 : 1,
      columns_lg: hasMultipleCameras ? 2 : 1,
      square: false,
      cards: cameraBlockCards,
    },
  ];

  return buildNativeStylePopup(
    "#cameras",
    t("sections.cameras", language),
    "mdi:cctv",
    contentCards,
    {
      widthDesktop: hasMultipleCameras ? "860px" : "680px",
      subButtons: [
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "security",
          },
        },
      ],
    }
  );
}

/**
 * Builds the #vehicle-preheat HA-style pop-up for multi-vehicle homes so users can pick
 * which vehicle to preheat on cold mornings without guessing.
 */
export function buildVehiclePreheatPopup(hass, options, language, vehicles) {
  if (!isPopupsEnabled(options) || !Array.isArray(vehicles)) {
    return null;
  }

  const climateCapableVehicles = vehicles.filter((vehicleRecord) => {
    const slots = vehicleRecord?.slots || {};
    const preheatButton = (slots.climateControls || []).find(
      (entityId) => entityId.startsWith("button.") && hass?.states?.[entityId]
    );
    return Boolean((slots.climate && hass?.states?.[slots.climate]) || preheatButton);
  });

  if (climateCapableVehicles.length < 2) {
    return null;
  }

  const contentCards = [];
  for (const vehicleRecord of climateCapableVehicles) {
    const slots = vehicleRecord.slots;
    contentCards.push(
      buildSectionHeading(vehicleRecord.name, vehicleRecord.icon, {
        headingStyle: "subtitle",
        navigationPath: `vehicle_${vehicleRecord.slug}`,
      })
    );

    if (slots.climate && hass?.states?.[slots.climate]) {
      contentCards.push(
        buildEntityTileCard(hass, slots.climate, {
          useEntityNameOnly: true,
          featuresPosition: "bottom",
          gridOptions: { columns: 6 },
        })
      );
    } else {
      const preheatButton = (slots.climateControls || []).find(
        (entityId) => entityId.startsWith("button.") && hass?.states?.[entityId]
      );
      if (preheatButton) {
        const preheatConfirmText = t("confirm.preheat_vehicle", language, {
          name: vehicleRecord.name,
        });
        contentCards.push({
          ...buildEntityTileCard(hass, preheatButton, {
            useEntityNameOnly: true,
            compact: true,
          }),
          tap_action: {
            action: "perform-action",
            perform_action: "button.press",
            target: { entity_id: preheatButton },
            confirmation: { text: preheatConfirmText },
          },
          icon_tap_action: {
            action: "perform-action",
            perform_action: "button.press",
            target: { entity_id: preheatButton },
            confirmation: { text: preheatConfirmText },
          },
        });
      }
    }
  }

  return buildNativeStylePopup(
    "#vehicle-preheat",
    t("sections.preheat_vehicles", language),
    "mdi:car-defrost-front",
    contentCards,
    {
      widthDesktop: "540px",
      subButtons: [
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "vehicles",
          },
        },
      ],
    }
  );
}

export function buildHouseModePopup(hass, options, language) {
  if (!isPopupsEnabled(options)) {
    return null;
  }

  const houseModeEntityId = options?.home?.house_mode_entity;
  const quickScenes = Array.isArray(options?.home?.quick_scenes)
    ? options.home.quick_scenes.filter((entityId) => Boolean(hass?.states?.[entityId]))
    : [];

  if (!houseModeEntityId || !hass?.states?.[houseModeEntityId] || quickScenes.length === 0) {
    return null;
  }

  const contentCards = [
    buildEntityTileCard(hass, houseModeEntityId, {
      inlineControl: true,
      gridOptions: { columns: 12 },
    }),
    buildSectionHeading(t("sections.quick_scenes", language), "mdi:palette-outline", {
      headingStyle: "subtitle",
    }),
    {
      type: "grid",
      columns: 2,
      columns_md: 3,
      columns_lg: 3,
      square: false,
      cards: quickScenes.map((sceneEntityId) => ({
        type: "custom:mj-scene-card",
        entity: sceneEntityId,
      })),
    },
  ];

  return buildNativeStylePopup(
    "#house-mode",
    t("sections.house_mode", language),
    "mdi:home-switch-outline",
    contentCards,
    { widthDesktop: "520px" }
  );
}

export function buildRoomDevicesPopup(hass, areaEntry, areaDevices, options, language) {
  if (!isPopupsEnabled(options)) {
    return null;
  }

  const contentCards =
    areaDevices.length > 0
      ? [
          {
            type: "custom:mj-devices-card",
            area_id: areaEntry.area_id,
            low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
            show_filters: true,
            show_manufacturer: true,
            ...buildDeviceCardUnavailableConfig(options),
            excluded_devices: options?.exclusions?.devices || [],
            excluded_labels: options?.exclusions?.labels || [],
            grid_options: { columns: 12 },
          },
        ]
      : [buildEmptyStateCard(t("rooms.no_devices", language), "mdi:devices")];

  return buildNativeStylePopup(
    "#room-devices",
    t("rooms.devices_in_area", language, { area: areaEntry.name }),
    "mdi:devices",
    contentCards,
    { widthDesktop: "820px" }
  );
}

/**
 * Builds area-grouped active sensor cards for security popups (matching #active-lights Floor -> Area order).
 */
function buildAreaGroupedSecurityCards(hass, options, language, entityIds, activeStates, tileColor) {
  const { floorSections, unassignedAreaGroups, unassignedEntities } =
    groupEntitiesByFloorAndArea(hass, entityIds, options);
  const cards = [];

  const buildActiveTile = (entityId, useEntityNameOnly) => {
    const isActionableControl = entityId.startsWith("lock.") || entityId.startsWith("valve.");
    return buildEntityTileCard(hass, entityId, {
      useEntityNameOnly,
      compact: !isActionableControl,
      inlineControl: isActionableControl,
      color: tileColor,
      visibility: [
        activeStates.length === 1
          ? stateCondition(entityId, activeStates[0])
          : { condition: "state", entity: entityId, state: activeStates },
      ],
    });
  };

  const pushAreaSecurityGroup = (areaGroup) => {
    const areaActiveVisibility = anyEntityActiveVisibility(areaGroup.entities, activeStates);
    cards.push(
      buildAreaNavigationHeading(areaGroup.area, {
        headingStyle: "subtitle",
        visibility: areaActiveVisibility,
      })
    );
    cards.push({
      type: "grid",
      columns: 1,
      columns_md: 2,
      columns_lg: 2,
      square: false,
      visibility: areaActiveVisibility,
      cards: areaGroup.entities.map((entityId) => buildActiveTile(entityId, true)),
    });
  };

  const hasFloors = floorSections.length > 0;
  for (const floorSection of floorSections) {
    const floorEntities = floorSection.areaGroups.flatMap((group) => group.entities);
    const floorActiveVisibility = anyEntityActiveVisibility(floorEntities, activeStates);
    cards.push(
      buildSectionHeading(floorSection.floor.name, resolveFloorIcon(floorSection.floor), {
        headingStyle: "title",
        visibility: floorActiveVisibility,
      })
    );
    for (const areaGroup of floorSection.areaGroups) {
      pushAreaSecurityGroup(areaGroup);
    }
  }

  if (unassignedAreaGroups.length > 0) {
    if (hasFloors) {
      const unassignedAreaEntities = unassignedAreaGroups.flatMap((group) => group.entities);
      cards.push(
        buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group", {
          headingStyle: "title",
          visibility: anyEntityActiveVisibility(unassignedAreaEntities, activeStates),
        })
      );
    }
    for (const areaGroup of unassignedAreaGroups) {
      pushAreaSecurityGroup(areaGroup);
    }
  }

  if (unassignedEntities.length > 0) {
    const unassignedActiveVisibility = anyEntityActiveVisibility(unassignedEntities, activeStates);
    cards.push(
      buildSectionHeading(t("rooms.other_areas", language), "mdi:home-outline", {
        headingStyle: hasFloors ? "title" : "subtitle",
        visibility: unassignedActiveVisibility,
      })
    );
    cards.push({
      type: "grid",
      columns: 1,
      columns_md: 2,
      columns_lg: 2,
      square: false,
      visibility: unassignedActiveVisibility,
      cards: unassignedEntities.map((entityId) => buildActiveTile(entityId, false)),
    });
  }

  return cards;
}

/**
 * Builds the #security-perimeter native popup listing all currently open doors/windows,
 * unlocked locks, or active safety alerts grouped by area — with a clean secured empty state.
 */
export function buildSecurityPerimeterPopup(hass, options, language, perimeterSafetyIds) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(perimeterSafetyIds) ||
    perimeterSafetyIds.length === 0
  ) {
    return null;
  }

  const activeStates = ["on", "open", "unlocked"];
  const activeCards = buildAreaGroupedSecurityCards(
    hass,
    options,
    language,
    perimeterSafetyIds,
    activeStates,
    "red"
  );

  const allClearCard = {
    ...buildEmptyStateCard(t("security.all_secured", language), "mdi:shield-check"),
    visibility: [
      {
        condition: "and",
        conditions: perimeterSafetyIds.map((entityId) => ({
          condition: "state",
          entity: entityId,
          state_not: activeStates,
        })),
      },
    ],
  };

  return buildNativeStylePopup(
    "#security-perimeter",
    t("security.doors_and_safety", language),
    "mdi:shield-home-outline",
    [allClearCard, ...activeCards],
    { widthDesktop: "680px" }
  );
}

/**
 * Builds the #security-activity native popup listing all currently active indoor presence,
 * motion, and camera detection sensors grouped by area — with a clean quiet empty state.
 */
export function buildSecurityActivityPopup(hass, options, language, activitySensorIds) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(activitySensorIds) ||
    activitySensorIds.length === 0
  ) {
    return null;
  }

  const activeCards = buildAreaGroupedSecurityCards(
    hass,
    options,
    language,
    activitySensorIds,
    ["on"],
    "amber"
  );

  const allQuietCard = {
    ...buildEmptyStateCard(t("security.all_quiet", language), "mdi:motion-sensor-off"),
    visibility: [
      {
        condition: "and",
        conditions: activitySensorIds.map((entityId) => ({
          condition: "state",
          entity: entityId,
          state_not: "on",
        })),
      },
    ],
  };

  return buildNativeStylePopup(
    "#security-activity",
    t("security.indoor_activity", language),
    "mdi:motion-sensor",
    [allQuietCard, ...activeCards],
    { widthDesktop: "680px" }
  );
}

/**
 * Builds the #weather compact popup (current hero, hourly curve, compact sun arc & moon card)
 * with a header shortcut to open the full 2-column Weather view.
 */
export function buildWeatherPopup(hass, options, language) {
  if (!isPopupsEnabled(options)) {
    return null;
  }
  const weatherEntityId = resolveWeatherEntity(hass, options);
  if (!weatherEntityId) {
    return null;
  }

  return buildNativeStylePopup(
    "#weather",
    t("views.weather", language),
    "mdi:weather-partly-cloudy",
    [
      {
        type: "custom:mj-weather-card",
        entity: "",
        home_weather_entity: options?.weather?.entity || null,
        locations: options?.weather?.locations || [],
        mode: "compact",
        show_radar: options?.weather?.show_radar !== false,
        radar_entity: options?.weather?.radar_entity || null,
        radar_url: options?.weather?.radar_url || null,
        outdoor_entities: options?.weather?.outdoor_entities || [],
        outdoor_area_ids: options?.weather?.outdoor_area_ids || [],
        excluded_entities: options?.exclusions?.entities || [],
        excluded_labels: options?.exclusions?.labels || [],
        vehicle_label: options?.vehicles?.label || "vehicle",
        grid_options: { columns: 12 },
      },
    ],
    {
      widthDesktop: "780px",
      subButtons: [
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "weather",
          },
        },
      ],
    }
  );
}
