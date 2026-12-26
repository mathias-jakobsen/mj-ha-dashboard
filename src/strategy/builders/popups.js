/**
 * First-party hash-triggered popup builders powered by custom:mj-popup-card (zero HACS dependencies).
 * Header actions ("All off", "Pause", "Open all", "Close all", "Full view") live cleanly
 * in sub_buttons inside the popup header instead of cluttering the popup body.
 */

import { t } from "../config/translations.js";
import {
  buildCoverCard,
  buildEmptyStateCard,
  buildEnergyChartCard,
  buildEntityTileCard,
  buildIntegratedCameraCard,
  buildMediaPlayerCard,
  buildTvCard,
  collectCameraDeviceExtras,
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
import { localizeAreaName, pickCardLocalizationConfig } from "../helpers/localization.js";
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

  if (popupOptions.prewarm === true) {
    popupConfig.prewarm = true;
  }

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
      prewarm: true,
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
      visibility: anyEntityActiveVisibility(houseLightEntities, ["on"]),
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
    if (isTv) {
      return buildTvCard(hass, mediaEntityId, {
        gridOptions: { columns: 12 },
        visibility: rules,
        options,
        language,
      });
    }
    return buildMediaPlayerCard(hass, mediaEntityId, {
      gridOptions: { columns: 12 },
      showGracePaused: true,
      visibility: rules,
      options,
      language,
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
          visibility: anyEntityActiveVisibility(houseMediaEntities, ["playing", "buffering"]),
          tap_action: {
            action: "perform-action",
            perform_action: "media_player.media_pause",
            only_active_states: ["playing", "buffering"],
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

  const buildSingleAreaCoverCard = (areaGroup) => {
    const coverEntityId = areaGroup.entities[0];
    const entityEntry = getEntityRegistryEntry(hass, coverEntityId);
    const stateObj = hass?.states?.[coverEntityId];
    const rawCoverLabel = String(
      entityEntry?.name ||
        entityEntry?.original_name ||
        stateObj?.attributes?.friendly_name ||
        ""
    ).trim();
    const areaDisplayName = localizeAreaName(areaGroup.area, options, language);
    const normalizedArea = String(areaDisplayName || "").trim().toLowerCase();
    const subtitlePrefix =
      rawCoverLabel && rawCoverLabel.toLowerCase() !== normalizedArea ? rawCoverLabel : "";
    return buildCoverCard(hass, coverEntityId, {
      name: areaDisplayName,
      subtitlePrefix,
      useEntityNameOnly: false,
      options,
      language,
    });
  };

  const pushAreaGroupsCompactly = (areaGroups) => {
    const singleCoverCards = [];
    const flushSingleCoverGrid = () => {
      if (singleCoverCards.length === 0) {
        return;
      }
      const colsDesktop = singleCoverCards.length === 1 ? 1 : 2;
      contentCards.push({
        type: "grid",
        columns: 1,
        columns_md: colsDesktop,
        columns_lg: colsDesktop,
        square: false,
        cards: singleCoverCards.splice(0, singleCoverCards.length),
      });
    };

    for (const areaGroup of areaGroups) {
      if (areaGroup.entities.length === 1) {
        singleCoverCards.push(buildSingleAreaCoverCard(areaGroup));
        continue;
      }
      flushSingleCoverGrid();
      contentCards.push(
        buildAreaNavigationHeading(areaGroup.area, {
          headingStyle: "subtitle",
          options,
          language,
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
            options,
            language,
          })
        ),
      });
    }
    flushSingleCoverGrid();
  };

  const hasFloors = floorSections.length > 0;
  for (const floorSection of floorSections) {
    contentCards.push(
      buildSectionHeading(floorSection.floor.name, resolveFloorIcon(floorSection.floor), {
        headingStyle: "title",
      })
    );
    pushAreaGroupsCompactly(floorSection.areaGroups);
  }

  if (unassignedAreaGroups.length > 0) {
    if (hasFloors) {
      contentCards.push(
        buildSectionHeading(t("rooms.other_areas", language), "mdi:home-group", {
          headingStyle: "title",
        })
      );
    }
    pushAreaGroupsCompactly(unassignedAreaGroups);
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
          options,
          language,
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
      prewarm: true,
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

  const cameraExtras = collectCameraDeviceExtras(hass, options, houseCameraEntities);
  const cameraBlockCards = houseCameraEntities.map((cameraId) =>
    buildIntegratedCameraCard(hass, cameraId, options, language, {
      extras: cameraExtras,
    })
  );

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
 * Builds the #security-perimeter native popup powered by custom:mj-activity-card (mode: "perimeter")
 * with Active / All filtering and native Floor -> Area grouping.
 */
/**
 * Builds the unified `#security` native popup for Home (triggered from Security & Security alerts tiles),
 * combining alarm panels, locks, doors/windows, critical safety alerts, and any label-included
 * security entities with a header action button linking to the full Security view.
 */
export function buildSecurityPopup(hass, options, language, securityCollections = {}) {
  if (!isPopupsEnabled(options)) {
    return null;
  }

  const alarms = Array.isArray(securityCollections.alarms) ? securityCollections.alarms : [];
  const locks = Array.isArray(securityCollections.locks) ? securityCollections.locks : [];
  const doorsWindows = Array.isArray(securityCollections.doorsWindows)
    ? securityCollections.doorsWindows
    : [];
  const alerts = Array.isArray(securityCollections.alerts) ? securityCollections.alerts : [];
  const extraEntities = Array.isArray(securityCollections.extraEntities)
    ? securityCollections.extraEntities
    : [];

  const perimeterEntities = Array.from(
    new Set([...locks, ...doorsWindows, ...alerts, ...extraEntities])
  );
  if (alarms.length === 0 && perimeterEntities.length === 0) {
    return null;
  }

  const cardLocalization = pickCardLocalizationConfig(options);
  const contentCards = [
    ...alarms.map((alarmId) => ({
      type: "alarm-panel",
      entity: alarmId,
      grid_options: { columns: "full" },
    })),
    ...(perimeterEntities.length > 0
      ? [
          {
            type: "custom:mj-activity-card",
            mode: "perimeter",
            entities: perimeterEntities,
            floor_order: options?.rooms?.floor_order || [],
            language,
            ...(cardLocalization ? { localization: cardLocalization } : {}),
            grid_options: { columns: "full" },
          },
        ]
      : []),
  ];

  return buildNativeStylePopup(
    "#security",
    t("views.security", language),
    "mdi:shield-home-outline",
    contentCards,
    {
      widthDesktop: "720px",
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

export function buildSecurityPerimeterPopup(hass, options, language, perimeterSafetyIds) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(perimeterSafetyIds) ||
    perimeterSafetyIds.length === 0
  ) {
    return null;
  }

  const cardLocalization = pickCardLocalizationConfig(options);

  return buildNativeStylePopup(
    "#security-perimeter",
    t("security.doors_and_safety", language),
    "mdi:shield-home-outline",
    [
      {
        type: "custom:mj-activity-card",
        mode: "perimeter",
        entities: perimeterSafetyIds,
        floor_order: options?.rooms?.floor_order || [],
        language,
        ...(cardLocalization ? { localization: cardLocalization } : {}),
        grid_options: { columns: "full" },
      },
    ],
    { widthDesktop: "720px" }
  );
}

/**
 * Builds the #security-activity native popup powered by custom:mj-activity-card (mode: "activity")
 * with an Active / All segmented filter bar and native Floor -> Area grouping.
 */
export function buildSecurityActivityPopup(hass, options, language, activitySensorIds) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(activitySensorIds) ||
    activitySensorIds.length === 0
  ) {
    return null;
  }

  const cardLocalization = pickCardLocalizationConfig(options);

  return buildNativeStylePopup(
    "#security-activity",
    t("security.indoor_activity", language),
    "mdi:motion-sensor",
    [
      {
        type: "custom:mj-activity-card",
        mode: "activity",
        entities: activitySensorIds,
        floor_order: options?.rooms?.floor_order || [],
        language,
        ...(cardLocalization ? { localization: cardLocalization } : {}),
        grid_options: { columns: "full" },
      },
    ],
    { widthDesktop: "720px" }
  );
}

/**
 * Builds the #security-outdoor native popup powered by custom:mj-activity-card (mode: "outdoor")
 * displaying camera AI detections and outdoor motion/presence sensors grouped by Floor -> Area.
 */
export function buildSecurityOutdoorPopup(hass, options, language, outdoorSensorIds) {
  if (
    !isPopupsEnabled(options) ||
    !Array.isArray(outdoorSensorIds) ||
    outdoorSensorIds.length === 0
  ) {
    return null;
  }

  const cardLocalization = pickCardLocalizationConfig(options);

  return buildNativeStylePopup(
    "#security-outdoor",
    t("security.outdoor_activity", language),
    "mdi:cctv",
    [
      {
        type: "custom:mj-activity-card",
        mode: "outdoor",
        entities: outdoorSensorIds,
        floor_order: options?.rooms?.floor_order || [],
        language,
        ...(cardLocalization ? { localization: cardLocalization } : {}),
        grid_options: { columns: "full" },
      },
    ],
    { widthDesktop: "720px" }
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
        show_radar: false,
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
      prewarm: true,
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

/**
 * Builds the #system-attention native popup opened from Home Right now ("System") and the
 * optional System Home header chip, showing live Needs attention immediately without scrolling
 * past More -> Explore on mobile, with a header button to open the full System view.
 */
export function buildSystemAttentionPopup(options, language, liveHealthConfig = {}) {
  if (!isPopupsEnabled(options)) {
    return null;
  }

  return buildNativeStylePopup(
    "#system-attention",
    t("system.attention_needed", language),
    "mdi:alert-circle-outline",
    [
      {
        type: "custom:mj-system-health-card",
        mode: "attention",
        max_items_per_group: 6,
        show_heading: false,
        ...liveHealthConfig,
        grid_options: { columns: "full" },
      },
    ],
    {
      widthDesktop: "560px",
      subButtons: [
        {
          name: t("views.system", language),
          icon: "mdi:cog-outline",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "system",
          },
        },
      ],
    }
  );
}

/**
 * Builds the #system-updates native popup showing live pending updates (or a compact
 * healthy status card) inside a right-sized dialog instead of an empty full-width view.
 */
export function buildSystemUpdatesPopup(options, language, liveHealthConfig = {}) {
  if (options?.system?.show_updates === false) {
    return null;
  }

  return buildNativeStylePopup(
    "#system-updates",
    t("views.updates", language),
    "mdi:update",
    [
      {
        type: "custom:mj-system-health-card",
        mode: "updates",
        show_heading: false,
        ...liveHealthConfig,
        grid_options: { columns: "full" },
      },
    ],
    { widthDesktop: "560px" }
  );
}

/**
 * Builds the #system-unavailable native popup showing live device-grouped unavailable
 * entities (or a compact healthy status card) inside a right-sized dialog.
 */
export function buildSystemUnavailablePopup(options, language, liveHealthConfig = {}) {
  if (options?.system?.show_unavailable === false) {
    return null;
  }

  return buildNativeStylePopup(
    "#system-unavailable",
    t("views.unavailable", language),
    "mdi:cloud-off-outline",
    [
      {
        type: "custom:mj-system-health-card",
        mode: "unavailable",
        show_heading: false,
        ...liveHealthConfig,
        grid_options: { columns: "full" },
      },
    ],
    { widthDesktop: "560px" }
  );
}

/**
 * Builds the #calendar native quick popup showing the upcoming week agenda alongside
 * active to-do lists (when present) and a header button to jump to the full Calendar view.
 */
export function buildCalendarPopup(
  hass,
  options,
  language,
  calendarEntities = [],
  todoEntities = []
) {
  void hass;
  if (
    !isPopupsEnabled(options) ||
    (!Array.isArray(calendarEntities) || calendarEntities.length === 0) &&
      (!Array.isArray(todoEntities) || todoEntities.length === 0)
  ) {
    return null;
  }

  const contentCards = [];
  if (Array.isArray(calendarEntities) && calendarEntities.length > 0) {
    contentCards.push({
      type: "calendar",
      initial_view: "listWeek",
      entities: calendarEntities,
      grid_options: { columns: "full", rows: 6 },
    });
  }
  if (Array.isArray(todoEntities) && todoEntities.length > 0) {
    contentCards.push(
      buildSectionHeading(t("calendar.todo_lists", language), "mdi:checkbox-marked-outline", {
        headingStyle: "subtitle",
      }),
      {
        type: "custom:mj-todo-card",
        entities: todoEntities,
        hide_completed: true,
        grid_options: { columns: "full" },
      }
    );
  }

  return buildNativeStylePopup(
    "#calendar",
    t("views.calendar", language),
    "mdi:calendar-month-outline",
    contentCards,
    {
      widthDesktop: "680px",
      prewarm: true,
      subButtons: [
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "calendar",
          },
        },
      ],
    }
  );
}

/**
 * Builds the dedicated #todo native quick popup displaying ONLY active to-do lists
 * via custom:mj-todo-card (without mixing in the calendar widget).
 */
export function buildTodoPopup(hass, options, language, todoEntities = []) {
  void hass;
  if (!isPopupsEnabled(options) || !Array.isArray(todoEntities) || todoEntities.length === 0) {
    return null;
  }

  return buildNativeStylePopup(
    "#todo",
    t("calendar.todo_lists", language),
    "mdi:checkbox-marked-outline",
    [
      {
        type: "custom:mj-todo-card",
        entities: todoEntities,
        hide_completed: true,
        grid_options: { columns: "full" },
      },
    ],
    {
      widthDesktop: "560px",
      prewarm: true,
      subButtons: [
        {
          name: t("energy.open_full_view", language),
          icon: "mdi:open-in-new",
          show_name: false,
          show_icon: true,
          show_background: true,
          tap_action: {
            action: "navigate",
            navigation_path: "calendar",
          },
        },
      ],
    }
  );
}
