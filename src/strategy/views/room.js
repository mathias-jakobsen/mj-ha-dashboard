/**
 * Dynamic Area subview generator (room_<area_id>, native history back navigation).
 * - 2-column native light tiles (features_position: "bottom", columns: 6).
 * - Room scenes/scripts rendered in full tile-height launcher grid (no tiny stray pills mid-page).
 * - RTS/stateless-aware cover cards (mj-cover-card) integrating sibling My position buttons directly
 *   into [Open] [My] [Stop] [Close] controls.
 * - Remaining visible room buttons routed into uniform 2-column native tiles in their parent section.
 * - Uniform custom:mj-nav-tile-card for Devices opening #room-devices HA-style popup (mj-devices-card).
 */

import { resolveLanguage, t } from "../config/translations.js";
import { groupLightsByBrightnessSupport } from "../helpers/capabilities.js";
import { localizeAreaName, pickCardLocalizationConfig } from "../helpers/localization.js";
import { isTvMediaPlayer } from "../helpers/tv_remote.js";
import {
  buildCoverCard,
  buildEmptyStateCard,
  buildEntityTileCard,
  buildIntegratedCameraCard,
  buildMediaPlayerCard,
  buildTvCard,
  collectCameraDeviceExtras,
  resolveCoverMyPositionButton,
} from "../builders/cards.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard } from "../builders/navbar.js";
import {
  buildDynamicLightingProfilePopup,
  buildOverlayFooterSection,
  buildScopeSettingsPopup,
} from "../builders/popups.js";
import {
  getAreaEntities,
  getDevicesByArea,
  getEntityDomain,
  getEntityLabels,
  getEntityRegistryEntry,
  hasEnergyView,
  isRoomGraphSensor,
  isRoomStatusBinarySensor,
  resolveMasterLightEntity,
  sortLightEntitiesByPriority,
} from "../helpers/registries.js";
import {
  canViewIntegrationSettings,
  findDynamicLightingProfilesForLights,
  isDynamicAreasLightGroup,
  resolveAreaDynamicAreasBundle,
} from "../helpers/integrations.js";
import {
  buildDeviceCardUnavailableConfig,
  canViewSystemAdmin,
} from "../helpers/system_health.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { orCondition, screenCondition, stateCondition } from "../helpers/visibility.js";

function buildRoomSceneAndModeCards(hass, entityIds) {
  return entityIds.map((entityId) => {
    if (entityId.startsWith("scene.") || entityId.startsWith("script.")) {
      return {
        type: "custom:mj-scene-card",
        entity: entityId,
        grid_options: { columns: 6 },
      };
    }
    return buildEntityTileCard(hass, entityId, {
      useEntityNameOnly: true,
      compact: true,
      gridOptions: { columns: 6 },
    });
  });
}

export function generateRoomView(options, hass, areaId) {
  const language = resolveLanguage(options, hass);
  const areaEntry = hass?.areas?.[areaId] || {
    area_id: areaId,
    name: areaId,
    icon: "mdi:home-outline",
  };

  const { vehicles, vehicleEntityIdSet } = discoverVehicles(hass, options);
  const hasEnergy = hasEnergyView(hass, options, vehicleEntityIdSet);
  const hasVehicles = vehicles.length > 0;

  const masterLightEntity = resolveMasterLightEntity(hass, options);
  const dynamicAreasBundle = resolveAreaDynamicAreasBundle(hass, options, areaId);
  const dynamicAreasHandledSwitches = new Set(
    [
      dynamicAreasBundle?.controllerScope?.autoLightingSwitch,
      dynamicAreasBundle?.controllerScope?.presenceHoldSwitch,
      dynamicAreasBundle?.areaScope?.autoLightingSwitch,
      dynamicAreasBundle?.areaScope?.presenceHoldSwitch,
    ].filter(Boolean)
  );
  const areaEntities = getAreaEntities(hass, areaId, options, {
    excludedVehicleEntitySet: vehicleEntityIdSet,
  }).filter(
    (entityId) =>
      entityId !== masterLightEntity &&
      !isDynamicAreasLightGroup(hass, entityId) &&
      !dynamicAreasHandledSwitches.has(entityId)
  );

  const lightEntities = [];
  const sceneAndModeEntities = [];
  const climateEntities = [];
  const coverEntities = [];
  const fanEntities = [];
  const mediaEntities = [];
  const cameraEntities = [];
  const graphSensorEntities = [];
  const statusBinaryEntities = [];
  const buttonEntities = [];
  const controlEntities = [];

  const includeScriptsInScenes = Boolean(options?.rooms?.include_scripts_in_scenes);
  const sceneScriptLabel = String(options?.rooms?.scene_script_label || "scene")
    .trim()
    .toLowerCase();

  for (const entityId of areaEntities) {
    const domain = getEntityDomain(entityId);

    if (domain === "light") {
      lightEntities.push(entityId);
    } else if (domain === "scene") {
      sceneAndModeEntities.push(entityId);
    } else if (domain === "script") {
      const hasSceneLabel =
        Boolean(sceneScriptLabel) && getEntityLabels(hass, entityId, false).has(sceneScriptLabel);
      if (includeScriptsInScenes || hasSceneLabel) {
        sceneAndModeEntities.push(entityId);
      }
    } else if (domain === "climate" || domain === "humidifier" || domain === "water_heater") {
      climateEntities.push(entityId);
    } else if (domain === "cover") {
      coverEntities.push(entityId);
    } else if (domain === "fan") {
      fanEntities.push(entityId);
    } else if (domain === "media_player") {
      mediaEntities.push(entityId);
    } else if (domain === "camera") {
      cameraEntities.push(entityId);
    } else if (domain === "button") {
      buttonEntities.push(entityId);
    } else if (isRoomGraphSensor(hass, entityId)) {
      graphSensorEntities.push(entityId);
    } else if (isRoomStatusBinarySensor(hass, entityId)) {
      statusBinaryEntities.push(entityId);
    } else if (
      domain === "switch" ||
      domain === "input_boolean" ||
      domain === "lock" ||
      domain === "valve" ||
      domain === "vacuum" ||
      domain === "lawn_mower" ||
      domain === "select" ||
      domain === "number" ||
      domain === "timer"
    ) {
      controlEntities.push(entityId);
    }
  }

  // Ensure this area's own Dynamic Areas aggregate sensors (temperature, humidity, illuminance,
  // and occupied binary sensor) are included in room sensors even when Dynamic Areas service
  // devices are not assigned to an HA area. Always use areaScope (never zone/controllerScope)
  // so rooms belonging to a Zone still show and collapse strictly their own area sensors.
  const areaDynamicScope = dynamicAreasBundle?.areaScope || null;
  if (areaDynamicScope) {
    for (const aggSensorId of [
      areaDynamicScope.temperatureSensor,
      areaDynamicScope.humiditySensor,
      areaDynamicScope.illuminanceSensor,
    ]) {
      if (aggSensorId && hass?.states?.[aggSensorId] && !graphSensorEntities.includes(aggSensorId)) {
        graphSensorEntities.unshift(aggSensorId);
      }
    }
    const areaOccupiedId = areaDynamicScope.occupiedSensor;
    if (
      areaOccupiedId &&
      hass?.states?.[areaOccupiedId] &&
      !statusBinaryEntities.includes(areaOccupiedId)
    ) {
      statusBinaryEntities.unshift(areaOccupiedId);
    }
  }

  // Track sibling My position buttons already embedded directly inside mj-cover-card.
  const embeddedCoverButtons = new Set();
  for (const coverEntityId of coverEntities) {
    const myButtonId = resolveCoverMyPositionButton(hass, coverEntityId);
    if (myButtonId) {
      embeddedCoverButtons.add(myButtonId);
    }
  }

  // Contextually route remaining visible button.* entities as uniform 2-column native tiles.
  const deviceIdsOf = (entityList) =>
    new Set(
      entityList
        .map((entityId) => getEntityRegistryEntry(hass, entityId)?.device_id)
        .filter(Boolean)
    );
  const climateCoverDeviceIds = deviceIdsOf([...climateEntities, ...coverEntities, ...fanEntities]);
  const mediaDeviceIds = deviceIdsOf(mediaEntities);
  const cameraDeviceIds = deviceIdsOf(cameraEntities);

  // Exclude Music Assistant "Favorite current song" sibling buttons already embedded inside
  // custom:mj-music-card, custom:mj-media-player-card, and the media player popup.
  const embeddedMediaButtons = new Set();
  for (const buttonId of buttonEntities) {
    const entry = getEntityRegistryEntry(hass, buttonId);
    if (!entry?.device_id || !mediaDeviceIds.has(entry.device_id)) {
      continue;
    }
    const translationKey = String(entry.translation_key || "").toLowerCase();
    const lowerButtonId = buttonId.toLowerCase();
    if (
      (entry.platform === "music_assistant" || lowerButtonId.includes("song")) &&
      (translationKey.includes("favorite") || lowerButtonId.includes("favorite"))
    ) {
      embeddedMediaButtons.add(buttonId);
    }
  }

  const climateButtons = [];
  const mediaButtons = [];
  const cameraButtons = [];
  const otherButtons = [];

  const cameraExtras = collectCameraDeviceExtras(hass, options, cameraEntities, {
    excludedVehicleEntitySet: vehicleEntityIdSet,
  });

  for (const buttonId of buttonEntities) {
    if (
      embeddedCoverButtons.has(buttonId) ||
      embeddedMediaButtons.has(buttonId) ||
      cameraExtras.assignedSirenIds.has(buttonId)
    ) {
      continue;
    }
    const deviceId = getEntityRegistryEntry(hass, buttonId)?.device_id;
    const lowerId = buttonId.toLowerCase();
    if ((deviceId && climateCoverDeviceIds.has(deviceId)) || lowerId.includes("blind") || lowerId.includes("cover")) {
      climateButtons.push(buttonId);
    } else if ((deviceId && mediaDeviceIds.has(deviceId)) || lowerId.includes("song") || lowerId.includes("media")) {
      mediaButtons.push(buttonId);
    } else if ((deviceId && cameraDeviceIds.has(deviceId)) || lowerId.includes("siren") || lowerId.includes("camera")) {
      cameraButtons.push(buttonId);
    } else {
      otherButtons.push(buttonId);
    }
  }

  // Also pull sibling select/switch/number controls belonging to a climate/fan device (e.g. air purifier modes)
  // directly into Climate & comfort so the device's controls stay unified instead of splitting into Controls.
  const climateSiblingControls = [];
  const remainingControlEntities = [];
  for (const ctrlEntityId of controlEntities) {
    const deviceId = getEntityRegistryEntry(hass, ctrlEntityId)?.device_id;
    if (deviceId && climateCoverDeviceIds.has(deviceId)) {
      climateSiblingControls.push(ctrlEntityId);
    } else {
      remainingControlEntities.push(ctrlEntityId);
    }
  }

  // Deduplicate scripts that share the exact object ID of a scene in the same room (e.g. scene.x + script.x).
  const sceneObjectIds = new Set(
    sceneAndModeEntities
      .filter((entityId) => entityId.startsWith("scene."))
      .map((entityId) => entityId.split(".")[1])
  );
  const deduplicatedSceneAndModeEntities = sceneAndModeEntities.filter((entityId) => {
    if (entityId.startsWith("script.")) {
      return !sceneObjectIds.has(entityId.split(".")[1]);
    }
    return true;
  });

  const orderedLightEntities = groupLightsByBrightnessSupport(
    hass,
    sortLightEntitiesByPriority(hass, lightEntities, options?.lighting?.priority_labels)
  );

  // Organize desktop into a balanced 2 + 1 layout (max_columns: 3):
  // - Left section (column_span: 2): Interactive Controls (Lights, Climate & comfort, Media, Switches).
  // - Right section (column_span: 1): Monitoring & Context (Cameras, Environment sensors, Devices).
  // On mobile (1 column), Controls render first followed cleanly by Environment and Devices.
  const leftControlCards = [];
  const rightContextCards = [];

  let roomSettingsPopupCard = null;
  const roomDlProfilePopups = [];

  if (orderedLightEntities.length > 0) {
    const turnOffAreaTarget =
      dynamicAreasBundle?.smartLightEntity && hass?.states?.[dynamicAreasBundle.smartLightEntity]
        ? dynamicAreasBundle.smartLightEntity
        : orderedLightEntities;

    const ctrl = dynamicAreasBundle?.controllerScope || null;
    const matchingDlProfiles = findDynamicLightingProfilesForLights(
      hass,
      options,
      orderedLightEntities
    );
    const canConfigSettings = canViewIntegrationSettings(hass, options);
    const hasAreaSettings =
      canConfigSettings &&
      Boolean(ctrl && (ctrl.configEntities.length > 0 || ctrl.autoLightingSwitch));

    const lightHeadingBadges = [];

    // Everyday "Keep lights on" native heading toggle (two conditional button badges so HA renders
    // neutral outline when off and amber filled when on, running 100 % through HA's native action engine).
    if (ctrl?.presenceHoldSwitch && hass?.states?.[ctrl.presenceHoldSwitch]) {
      lightHeadingBadges.push(
        {
          type: "button",
          text: t("rooms.keep_lights_on", language),
          icon: "mdi:hand-back-right-outline",
          visibility: [stateCondition(ctrl.presenceHoldSwitch, "off")],
          tap_action: {
            action: "perform-action",
            perform_action: "switch.turn_on",
            target: { entity_id: ctrl.presenceHoldSwitch },
          },
        },
        {
          type: "button",
          text: t("rooms.keep_lights_on", language),
          icon: "mdi:hand-back-right",
          color: "amber",
          visibility: [stateCondition(ctrl.presenceHoldSwitch, "on")],
          tap_action: {
            action: "perform-action",
            perform_action: "switch.turn_off",
            target: { entity_id: ctrl.presenceHoldSwitch },
          },
        }
      );
    }

    if (orderedLightEntities.length > 1) {
      lightHeadingBadges.push({
        type: "button",
        text: t("rooms.turn_off_area_lights", language),
        icon: "mdi:lightbulb-off-outline",
        visibility: [
          orCondition(orderedLightEntities.map((lightId) => stateCondition(lightId, "on"))),
        ],
        tap_action: {
          action: "perform-action",
          perform_action: "light.turn_off",
          target: { entity_id: turnOffAreaTarget },
        },
      });
    }

    if (hasAreaSettings) {
      lightHeadingBadges.push({
        type: "button",
        icon: "mdi:cog-outline",
        tap_action: {
          action: "navigate",
          navigation_path: "#room-settings",
        },
      });
      roomSettingsPopupCard = buildScopeSettingsPopup(hass, options, language, ctrl, {
        hash: "#room-settings",
      });
    }

    if (canConfigSettings && matchingDlProfiles.length > 0) {
      const activeDlProfiles = matchingDlProfiles.filter(
        (profile) => profile.configEntities?.length > 0 || profile.enabledSwitch
      );
      if (activeDlProfiles.length > 0) {
        lightHeadingBadges.push({
          type: "button",
          icon: "mdi:sun-clock-outline",
          tap_action: {
            action: "navigate",
            navigation_path: "#room-dl-profile-0",
          },
        });
        activeDlProfiles.forEach((profile, idx) => {
          roomDlProfilePopups.push(
            buildDynamicLightingProfilePopup(hass, options, language, profile, {
              hash: `#room-dl-profile-${idx}`,
            })
          );
        });
      }
    }

    leftControlCards.push(
      buildSectionHeading(t("rooms.lights", language), "mdi:lightbulb-group-outline", {
        badges: lightHeadingBadges.length > 0 ? lightHeadingBadges : undefined,
      }),
      ...orderedLightEntities.map((entityId) =>
        buildEntityTileCard(hass, entityId, {
          useEntityNameOnly: true,
          featuresPosition: "bottom",
          gridOptions: { columns: 6 },
          options,
          language,
        })
      )
    );

    if (deduplicatedSceneAndModeEntities.length > 0) {
      leftControlCards.push(
        buildSectionHeading(t("lights.scenes", language), "mdi:palette-outline", {
          headingStyle: "subtitle",
        }),
        ...buildRoomSceneAndModeCards(hass, deduplicatedSceneAndModeEntities)
      );
    }
  } else if (deduplicatedSceneAndModeEntities.length > 0) {
    leftControlCards.push(
      buildSectionHeading(t("lights.scenes", language), "mdi:palette-outline"),
      ...buildRoomSceneAndModeCards(hass, deduplicatedSceneAndModeEntities)
    );
  }

  if (
    climateEntities.length +
      coverEntities.length +
      fanEntities.length +
      climateSiblingControls.length +
      climateButtons.length >
    0
  ) {
    const climateTileOptions = {
      useEntityNameOnly: true,
      featuresPosition: "bottom",
      gridOptions: { columns: 6 },
      options,
      language,
    };

    leftControlCards.push(
      buildSectionHeading(t("rooms.climate_and_comfort", language), "mdi:thermostat"),
      ...climateEntities.map((entityId) => buildEntityTileCard(hass, entityId, climateTileOptions)),
      ...coverEntities.map((entityId) =>
        buildCoverCard(hass, entityId, {
          useEntityNameOnly: true,
          gridOptions: { columns: 12 },
          options,
          language,
        })
      ),
      ...fanEntities.map((entityId) => buildEntityTileCard(hass, entityId, climateTileOptions)),
      ...climateSiblingControls.map((entityId) => {
        const isSelect = entityId.startsWith("select.");
        return buildEntityTileCard(hass, entityId, {
          useEntityNameOnly: true,
          compact: !isSelect,
          featuresPosition: isSelect ? "bottom" : undefined,
          gridOptions: { columns: 6 },
        });
      }),
      ...climateButtons.map((entityId) =>
        buildEntityTileCard(hass, entityId, {
          useEntityNameOnly: true,
          compact: true,
          gridOptions: { columns: 6 },
        })
      )
    );
  }

  if (mediaEntities.length + mediaButtons.length > 0) {
    const tvMediaEntities = [];
    const speakerMediaEntities = [];
    for (const entityId of mediaEntities) {
      if (isTvMediaPlayer(hass, entityId)) {
        tvMediaEntities.push(entityId);
      } else {
        speakerMediaEntities.push(entityId);
      }
    }

    const tvMediaCards = tvMediaEntities.map((entityId) =>
      buildTvCard(hass, entityId, {
        useEntityNameOnly: true,
        gridOptions: { columns: 12 },
        options,
        language,
      })
    );

    const speakerMediaCards = speakerMediaEntities.map((entityId) =>
      buildMediaPlayerCard(hass, entityId, {
        useEntityNameOnly: true,
        gridOptions: { columns: 12 },
        options,
        language,
      })
    );

    leftControlCards.push(
      buildSectionHeading(t("rooms.media", language), "mdi:speaker"),
      ...tvMediaCards,
      ...speakerMediaCards,
      ...mediaButtons.map((entityId) =>
        buildEntityTileCard(hass, entityId, {
          useEntityNameOnly: true,
          compact: true,
          gridOptions: { columns: 6 },
        })
      )
    );
  }

  if (remainingControlEntities.length > 0 || otherButtons.length > 0) {
    leftControlCards.push(
      buildSectionHeading(t("rooms.switches_and_controls", language), "mdi:toggle-switch-outline"),
      ...remainingControlEntities.map((entityId) =>
        buildEntityTileCard(hass, entityId, { useEntityNameOnly: true, inlineControl: true })
      ),
      ...otherButtons.map((entityId) =>
        buildEntityTileCard(hass, entityId, {
          useEntityNameOnly: true,
          compact: true,
          gridOptions: { columns: 6 },
        })
      )
    );
  }

  const visibleStatusBinaryEntities = statusBinaryEntities.filter(
    (entityId) => !cameraExtras.assignedSensorIds.has(entityId)
  );

  const cameraCards = cameraEntities.map((entityId) =>
    buildIntegratedCameraCard(hass, entityId, options, language, {
      extras: cameraExtras,
      includeNavigation: false,
      preferEntityName: cameraEntities.length > 1,
    })
  );

  const showSystemAdmin = canViewSystemAdmin(hass, options);
  const displayAreaName = localizeAreaName(areaEntry, options, language);
  const areaDevices =
    showSystemAdmin && options?.rooms?.show_device_shortcut !== false
      ? getDevicesByArea(hass, areaId, options)
      : [];
  const excludedEntitySet = new Set(options?.exclusions?.entities || []);
  const hasAreaAutomations =
    showSystemAdmin &&
    Object.keys(hass?.states || {}).some((entityId) => {
      if (!entityId.startsWith("automation.") || excludedEntitySet.has(entityId)) {
        return false;
      }
      const entry = hass?.entities?.[entityId];
      if (entry && (entry.hidden === true || entry.hidden_by != null || entry.disabled_by != null)) {
        return false;
      }
      return entry?.area_id === areaId;
    });

  const hasContextSensors =
    cameraButtons.length > 0 ||
    graphSensorEntities.length > 0 ||
    visibleStatusBinaryEntities.length > 0;
  const hasContextPanel =
    hasContextSensors || areaDevices.length > 0 || hasAreaAutomations || cameraCards.length > 0;

  const sharedRoomContextConfig = hasContextPanel
    ? {
        type: "custom:mj-room-context-card",
        area_id: areaEntry.area_id,
        area_name: displayAreaName,
        language,
        ...(pickCardLocalizationConfig(options)
          ? { localization: pickCardLocalizationConfig(options) }
          : {}),
        admin_only: options?.system?.admin_only !== false,
        default_tab: "sensors",
        sensor_entities: graphSensorEntities,
        binary_sensor_entities: visibleStatusBinaryEntities,
        camera_button_entities: cameraButtons,
        camera_cards: cameraCards,
        low_battery_threshold: Number(options?.system?.low_battery_threshold ?? 20),
        ...buildDeviceCardUnavailableConfig(options),
        excluded_entities: options?.exclusions?.entities || [],
        excluded_devices: options?.exclusions?.devices || [],
        excluded_labels: options?.exclusions?.labels || [],
      }
    : null;

  if (sharedRoomContextConfig) {
    rightContextCards.push(
      buildSectionHeading(t("rooms.overview", language), "mdi:view-dashboard-outline"),
      {
        ...sharedRoomContextConfig,
        layout: "tabs",
        grid_options: { columns: 12 },
      }
    );
  }

  const sections = [];
  const hasLeftColumn = leftControlCards.length > 0;
  const hasRightColumn = rightContextCards.length > 0;
  const climateTotalCount =
    climateEntities.length +
    coverEntities.length +
    fanEntities.length +
    climateSiblingControls.length +
    climateButtons.length;
  const hasWideLeftGroup =
    orderedLightEntities.length > 2 ||
    deduplicatedSceneAndModeEntities.length > 2 ||
    climateTotalCount > 2 ||
    mediaEntities.length > 1 ||
    remainingControlEntities.length + otherButtons.length > 2;
  const isCompactTwoColumnRoom = hasLeftColumn && hasRightColumn && !hasWideLeftGroup;
  const viewMaxColumns = isCompactTwoColumnRoom ? 2 : 3;

  // Mobile, Fold & tablet (< 1280px): compact top pills (live status chips + category popups).
  // Desktop (>= 1280px): calm-when-idle live status chips strip (collapses completely when idle).
  if (sharedRoomContextConfig) {
    sections.push({
      type: "grid",
      column_span: viewMaxColumns,
      visibility: [screenCondition("(max-width: 1279px)")],
      cards: [
        {
          ...sharedRoomContextConfig,
          layout: "pills",
          grid_options: { columns: "full" },
        },
      ],
    });
    if (visibleStatusBinaryEntities.length > 0) {
      sections.push({
        type: "grid",
        column_span: viewMaxColumns,
        visibility: [screenCondition("(min-width: 1280px)")],
        cards: [
          {
            ...sharedRoomContextConfig,
            layout: "live_chips",
            grid_options: { columns: "full" },
          },
        ],
      });
    }
  }

  if (hasLeftColumn) {
    if (isCompactTwoColumnRoom) {
      // Compact rooms span full width below 1280px (preventing a 50% empty right half on Fold inner / tablet)
      // and sit cleanly in a balanced 1 + 1 split alongside Overview on desktop (>= 1280px).
      sections.push({
        type: "grid",
        column_span: viewMaxColumns,
        visibility: [screenCondition("(max-width: 1279px)")],
        cards: leftControlCards,
      });
      sections.push({
        type: "grid",
        column_span: 1,
        visibility: [screenCondition("(min-width: 1280px)")],
        cards: leftControlCards,
      });
    } else {
      sections.push({
        type: "grid",
        column_span: hasRightColumn ? 2 : viewMaxColumns,
        cards: leftControlCards,
      });
    }
  }
  if (hasRightColumn) {
    sections.push({
      type: "grid",
      column_span: hasLeftColumn ? 1 : viewMaxColumns,
      visibility: [screenCondition("(min-width: 1280px)")],
      cards: rightContextCards,
    });
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      column_span: viewMaxColumns,
      cards: [
        buildEmptyStateCard(t("rooms.no_entities", language), areaEntry.icon || "mdi:home-outline"),
      ],
    });
  }

  const overlayFooterSection = buildOverlayFooterSection(
    [roomSettingsPopupCard, ...roomDlProfilePopups, buildNavbarCard(options, language, { hasEnergy, hasVehicles })],
    viewMaxColumns
  );
  if (overlayFooterSection) {
    sections.push(overlayFooterSection);
  }

  return {
    title: displayAreaName,
    path: `room_${areaId}`,
    icon: areaEntry.icon || "mdi:home-outline",
    subview: true,
    type: "sections",
    max_columns: viewMaxColumns,
    dense_section_placement: true,
    sections,
  };
}
