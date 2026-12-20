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
import { localizeAreaName } from "../helpers/localization.js";
import { isTvMediaPlayer } from "../helpers/tv_remote.js";
import {
  buildCoverCard,
  buildEmptyStateCard,
  buildEntityTileCard,
  buildIntegratedCameraCard,
  buildMediaPlayerCard,
  buildSensorTrendTileCard,
  buildTvCard,
  collectCameraDeviceExtras,
  resolveCoverMyPositionButton,
} from "../builders/cards.js";
import { buildSectionHeading } from "../builders/headings.js";
import { buildNavbarCard } from "../builders/navbar.js";
import {
  buildOverlayFooterSection,
  buildRoomDevicesPopup,
  isPopupsEnabled,
} from "../builders/popups.js";
import {
  getAreaEntities,
  getDevicesByArea,
  getEntityDomain,
  getEntityRegistryEntry,
  hasEnergyView,
  isRoomGraphSensor,
  isRoomStatusBinarySensor,
  sortLightEntitiesByPriority,
} from "../helpers/registries.js";
import { buildDeviceCardUnavailableConfig } from "../helpers/system_health.js";
import { discoverVehicles } from "../helpers/vehicles.js";
import { orCondition, stateCondition } from "../helpers/visibility.js";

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

  const masterLightEntity = options?.lighting?.all_lights_entity || null;
  const areaEntities = getAreaEntities(hass, areaId, options, {
    excludedVehicleEntitySet: vehicleEntityIdSet,
  }).filter((entityId) => entityId !== masterLightEntity);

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

  for (const entityId of areaEntities) {
    const domain = getEntityDomain(entityId);
    const lowerId = entityId.toLowerCase();

    if (domain === "light") {
      lightEntities.push(entityId);
    } else if (
      domain === "scene" ||
      domain === "script" ||
      domain === "input_boolean" ||
      (domain === "switch" && lowerId.includes("adaptive_lighting"))
    ) {
      sceneAndModeEntities.push(entityId);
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
      domain === "lock" ||
      domain === "valve" ||
      domain === "vacuum" ||
      domain === "lawn_mower" ||
      domain === "select" ||
      domain === "number"
    ) {
      controlEntities.push(entityId);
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

  const orderedLightEntities = sortLightEntitiesByPriority(
    hass,
    lightEntities,
    options?.lighting?.priority_labels
  );

  // Organize desktop into a balanced 2 + 1 layout (max_columns: 3):
  // - Left section (column_span: 2): Interactive Controls (Lights, Climate & comfort, Media, Switches).
  // - Right section (column_span: 1): Monitoring & Context (Cameras, Environment sensors, Devices).
  // On mobile (1 column), Controls render first followed cleanly by Environment and Devices.
  const leftControlCards = [];
  const rightContextCards = [];

  if (orderedLightEntities.length > 0) {
    const lightHeadingBadges =
      orderedLightEntities.length > 1
        ? [
            {
              type: "button",
              text: t("rooms.turn_off_area_lights", language),
              icon: "mdi:lightbulb-off-outline",
              visibility: [
                orCondition(orderedLightEntities.map((lightId) => stateCondition(lightId, "on"))),
              ],
              tap_action: {
                action: "perform-action",
                perform_action: "light.turn_off",
                target: { entity_id: orderedLightEntities },
              },
            },
          ]
        : undefined;

    leftControlCards.push(
      buildSectionHeading(t("rooms.lights", language), "mdi:lightbulb-group-outline", {
        badges: lightHeadingBadges,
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
      leftControlCards.push(...buildRoomSceneAndModeCards(hass, deduplicatedSceneAndModeEntities));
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
          gridOptions: { columns: 6 },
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

    const tvMediaCards = tvMediaEntities.map((entityId, index) => {
      const isTrailingOdd =
        tvMediaEntities.length % 2 === 1 && index === tvMediaEntities.length - 1;
      return buildTvCard(hass, entityId, {
        useEntityNameOnly: true,
        gridOptions: { columns: isTrailingOdd ? "full" : 12 },
        options,
        language,
      });
    });

    const speakerMediaCards = speakerMediaEntities.map((entityId, index) => {
      const isTrailingOdd =
        speakerMediaEntities.length % 2 === 1 && index === speakerMediaEntities.length - 1;
      return buildMediaPlayerCard(hass, entityId, {
        useEntityNameOnly: true,
        gridOptions: { columns: isTrailingOdd ? "full" : 12 },
        options,
        language,
      });
    });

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

  if (
    cameraEntities.length > 0 ||
    cameraButtons.length > 0 ||
    graphSensorEntities.length > 0 ||
    visibleStatusBinaryEntities.length > 0
  ) {
    const hasEnvironmentMetrics =
      cameraButtons.length > 0 ||
      graphSensorEntities.length > 0 ||
      visibleStatusBinaryEntities.length > 0;

    if (cameraEntities.length > 0) {
      rightContextCards.push(
        ...cameraEntities.map((entityId) =>
          buildIntegratedCameraCard(hass, entityId, options, language, {
            extras: cameraExtras,
            includeNavigation: false,
            preferEntityName: cameraEntities.length > 1,
            gridOptions: { columns: 12 },
          })
        )
      );
    }

    if (hasEnvironmentMetrics) {
      rightContextCards.push(
        buildSectionHeading(t("rooms.environment", language), "mdi:chart-line"),
        ...cameraButtons.map((entityId) =>
          buildEntityTileCard(hass, entityId, {
            useEntityNameOnly: true,
            compact: true,
            color: "orange",
            gridOptions: { columns: 6 },
          })
        ),
        ...graphSensorEntities.map((entityId) =>
          buildSensorTrendTileCard(hass, entityId, {
            useEntityNameOnly: true,
            options,
            language,
          })
        ),
        ...visibleStatusBinaryEntities.map((entityId) =>
          buildEntityTileCard(hass, entityId, {
            useEntityNameOnly: true,
            compact: true,
            gridOptions: { columns: 6 },
            options,
            language,
          })
        )
      );
    }
  }

  const displayAreaName = localizeAreaName(areaEntry, options, language);
  // Uniform tile-style Devices entry anchored cleanly at the bottom of the right context column.
  const areaDevices = getDevicesByArea(hass, areaId, options);
  const usePopups = isPopupsEnabled(options);
  if (options?.rooms?.show_device_shortcut !== false && areaDevices.length > 0) {
    if (usePopups) {
      rightContextCards.push(
        buildSectionHeading(t("rooms.devices", language), "mdi:devices"),
        {
          type: "custom:mj-nav-tile-card",
          title: t("rooms.devices_in_area", language, { area: displayAreaName }),
          subtitle: t("system.devices_count", language, { count: areaDevices.length }),
          icon: "mdi:devices",
          color: "primary",
          navigation_path: "#room-devices",
          grid_options: { columns: 12 },
        }
      );
    } else {
      rightContextCards.push(
        buildSectionHeading(t("rooms.devices", language), "mdi:devices"),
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
        }
      );
    }
  }

  const sections = [];
  const hasLeftColumn = leftControlCards.length > 0;
  const hasRightColumn = rightContextCards.length > 0;

  if (hasLeftColumn) {
    sections.push({
      type: "grid",
      column_span: hasRightColumn ? 2 : 3,
      cards: leftControlCards,
    });
  }
  if (hasRightColumn) {
    sections.push({
      type: "grid",
      column_span: hasLeftColumn ? 1 : 3,
      cards: rightContextCards,
    });
  }

  if (sections.length === 0) {
    sections.push({
      type: "grid",
      column_span: 3,
      cards: [
        buildEmptyStateCard(t("rooms.no_entities", language), areaEntry.icon || "mdi:home-outline"),
      ],
    });
  }

  const overlayFooterSection = buildOverlayFooterSection(
    [
      buildNavbarCard(options, language, { hasEnergy, hasVehicles }),
      usePopups && options?.rooms?.show_device_shortcut !== false && areaDevices.length > 0
        ? buildRoomDevicesPopup(
            hass,
            { ...areaEntry, name: displayAreaName },
            areaDevices,
            options,
            language
          )
        : null,
    ],
    3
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
    max_columns: 3,
    dense_section_placement: true,
    sections,
  };
}
