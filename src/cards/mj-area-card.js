/**
 * MJ Area Card (v9 Dynamic Color, Multi-Color Scene Gradient & Brightness Engine)
 * Sleek, Apple Home / native Home Assistant Tile-inspired Area card.
 *
 * Features:
 * - True RGB & Kelvin color extraction from every active light in the room.
 * - Multi-color ambient gradient when a multi-color lighting scene is active (up to 3 distinct hues).
 * - Ambient glow intensity + subtle hairline bottom bar scaled smoothly by average room brightness.
 * - Active climate heating indicator (subtle red flame icon next to temperature when heating).
 * - Symmetric 36px circular top-row icons, full-width room name, balanced secondary status,
 *   native Companion App haptic feedback, scroll-memory hook, full getConfigForm(), and en / da i18n.
 */

import {
  getCardEnterCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getSoundIndicatorCss,
  renderSoundIndicatorHtml,
} from "./shared/card_styles.js";
import {
  colorDistance,
  dispatchNativeHassAction,
  escapeHtml,
  kelvinToRgb,
  navigateToDashboardPath,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  triggerCardMountFade,
  triggerHaptic,
  safeCallService,
} from "./shared/ui_helpers.js";
import { localizeAreaName } from "../strategy/helpers/localization.js";
import { isTvAudioPassthrough } from "../strategy/helpers/media_activity.js";
import {
  isDynamicAreasLightGroup,
  resolveAreaDynamicAreasBundle,
} from "../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Area card",
    "card.description": "Dynamic native tile-style area card with true light color/scene gradients, brightness scaling, climate, and 1-tap light control.",
    "status.lights_on": "{count} on",
    "status.light_on": "1 on",
    "status.lights_off": "All off",
    "status.motion": "Motion",
    "status.open": "Open",
    "status.alert": "Alert",
    "status.playing": "Playing",
    "status.heating": "Heating",
    "status.fan": "Fan active",
    "status.keep_on": "Lights held on",
    "action.toggle_lights": "Toggle lights",
    "confirm.turn_off_room": "Turn off lights and media in {name}?",
    "confirm.turn_off_room_lights": "Turn off all lights in {name}?",
    "confirm.pause_room_media": "Pause media in {name}?",
    "editor.area_id": "Area",
    "editor.navigation_path": "Navigation path",
    "editor.show_light_toggle": "Show light toggle button",
    "editor.show_alerts": "Show active status tags",
    "editor.show_color_glow": "Dynamic light color background",
    "editor.show_brightness_bar": "Show subtle brightness bar",
    "editor.enable_brightness_slide": "Horizontal slide to adjust brightness",
    "editor.enable_hold_action": "Hold to turn off room lights & media",
  },
  da: {
    "card.name": "MJ Områdekort",
    "card.description": "Dynamisk områdekort i native tile-stil med lysfarve-/scene-gradient, lysstyrkeskalering, klima og 1-tryk lysstyring.",
    "status.lights_on": "{count} tændt",
    "status.light_on": "1 tændt",
    "status.lights_off": "Slukket",
    "status.motion": "Bevægelse",
    "status.open": "Åben",
    "status.alert": "Alarm",
    "status.playing": "Afspiller",
    "status.heating": "Opvarmer",
    "status.fan": "Blæser aktiv",
    "status.keep_on": "Lys holdes tændt",
    "action.toggle_lights": "Skift lys",
    "confirm.turn_off_room": "Sluk lys og medier i {name}?",
    "confirm.turn_off_room_lights": "Sluk alt lys i {name}?",
    "confirm.pause_room_media": "Sæt medier på pause i {name}?",
    "editor.area_id": "Område",
    "editor.navigation_path": "Navigationssti",
    "editor.show_light_toggle": "Vis lysknap",
    "editor.show_alerts": "Vis aktive statusmærker",
    "editor.show_color_glow": "Dynamisk baggrundsfarve fra lys",
    "editor.show_brightness_bar": "Vis diskret lysstyrkelinje",
    "editor.enable_brightness_slide": "Træk vandret for at justere lysstyrke",
    "editor.enable_hold_action": "Hold inde for at slukke lys & medier i rummet",
  },
};

const DEFAULT_AMBER_RGB = [255, 193, 7];

const ALERT_CLASS_GROUPS = [
  {
    key: "alert",
    deviceClasses: ["moisture", "smoke", "gas", "carbon_monoxide", "tamper", "problem"],
    labelKey: "status.alert",
    icon: "mdi:alert-circle",
    tone: "danger",
    pulse: true,
  },
  {
    key: "open",
    deviceClasses: ["door", "window", "garage_door", "opening"],
    labelKey: "status.open",
    icon: "mdi:door-open",
    tone: "orange",
    pulse: false,
  },
  {
    key: "motion",
    deviceClasses: ["motion", "occupancy", "presence"],
    labelKey: "status.motion",
    icon: "mdi:motion-sensor",
    tone: "warning",
    pulse: false,
  },
];

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolvedText = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [parameterKey, parameterValue] of Object.entries(parameters)) {
    resolvedText = resolvedText.replace(
      new RegExp(`\\{${parameterKey}\\}`, "g"),
      String(parameterValue)
    );
  }
  return resolvedText;
}

function clampByte(numericValue) {
  return Math.max(0, Math.min(255, Math.round(numericValue)));
}

/**
 * Extracts an RGB tuple and whether the light explicitly reports color or color temperature
 * (distinguishing real RGB/Kelvin lights from colorless on/off or brightness-only lights).
 */
function extractLightColorInfo(stateObject) {
  const attributes = stateObject?.attributes || {};
  if (Array.isArray(attributes.rgb_color) && attributes.rgb_color.length === 3) {
    return {
      rgb: attributes.rgb_color.map((channel) => clampByte(channel)),
      hasExplicitColor: true,
    };
  }
  if (attributes.color_temp_kelvin) {
    return {
      rgb: kelvinToRgb(attributes.color_temp_kelvin),
      hasExplicitColor: true,
    };
  }
  if (attributes.color_temp) {
    return {
      rgb: kelvinToRgb(Math.round(1000000 / Number(attributes.color_temp))),
      hasExplicitColor: true,
    };
  }
  return {
    rgb: DEFAULT_AMBER_RGB,
    hasExplicitColor: false,
  };
}

function colorSaturation(rgbTuple) {
  const maxChannel = Math.max(rgbTuple[0], rgbTuple[1], rgbTuple[2]);
  const minChannel = Math.min(rgbTuple[0], rgbTuple[1], rgbTuple[2]);
  return maxChannel === 0 ? 0 : (maxChannel - minChannel) / maxChannel;
}

/**
 * Selects up to 3 perceptually distinct active light colors (most vibrant first)
 * so multi-color scenes produce a clean ambient gradient while similar warm whites stay unified.
 */
function selectDistinctSceneColors(lightColorEntries) {
  if (!lightColorEntries.length) {
    return [];
  }

  // Prefer lights with explicit RGB/Kelvin over fallback amber from onoff/brightness-only lights.
  const explicitEntries = lightColorEntries.filter((entry) => entry.hasExplicitColor);
  const candidateEntries = explicitEntries.length > 0 ? explicitEntries : lightColorEntries;

  const sortedByVibrance = [...candidateEntries].sort((entryA, entryB) => {
    const vibranceA = colorSaturation(entryA.rgb) * 0.7 + entryA.brightnessRatio * 0.3;
    const vibranceB = colorSaturation(entryB.rgb) * 0.7 + entryB.brightnessRatio * 0.3;
    return vibranceB - vibranceA;
  });

  const distinctColors = [];
  for (const entry of sortedByVibrance) {
    const isDuplicate = distinctColors.some(
      (existingRgb) => colorDistance(existingRgb, entry.rgb) < 52
    );
    if (!isDuplicate) {
      distinctColors.push(entry.rgb);
      if (distinctColors.length === 3) {
        break;
      }
    }
  }

  return distinctColors;
}

function isLightDimmable(stateObject) {
  const attributes = stateObject?.attributes || {};
  if (attributes.brightness !== undefined && attributes.brightness !== null) {
    return true;
  }
  const modes = Array.isArray(attributes.supported_color_modes)
    ? attributes.supported_color_modes
    : [];
  if (modes.length === 0) {
    return false;
  }
  return modes.some((mode) => mode && mode !== "onoff" && mode !== "unknown");
}

function rgbaString(rgbTuple, alphaValue) {
  return `rgba(${rgbTuple[0]}, ${rgbTuple[1]}, ${rgbTuple[2]}, ${Number(alphaValue).toFixed(3)})`;
}

function formatNumericSensor(stateObject, fallbackUnit = "") {
  if (!stateObject || stateObject.state === "unavailable" || stateObject.state === "unknown") {
    return null;
  }
  const numericValue = Number(stateObject.state);
  if (Number.isNaN(numericValue)) {
    return null;
  }
  const unit = stateObject.attributes?.unit_of_measurement || fallbackUnit;
  const roundedValue = unit === "%" ? Math.round(numericValue) : Number(numericValue.toFixed(1));
  return unit === "%" ? `${roundedValue}%` : `${roundedValue} ${unit}`.trim();
}

function navigateToPath(navigationPath) {
  navigateToDashboardPath(navigationPath);
}

class MjAreaCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastRenderSignature = "";
    this._holdTimerId = null;
    this._hassThrottleTimerId = null;
    this._isDraggingBrightness = false;
    this._dragThrottleTimerId = null;
    this._dragPostSettleTimerId = null;
    this._suppressNextClick = false;
    this._cachedEntitiesRef = null;
    this._cachedDevicesRef = null;
    this._cachedExcludedKey = "";
    this._cachedAreaId = "";
    this._cachedAreaEntityIds = [];
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._config?.area_id && this._hass) {
      this._evaluateAndRender(false);
    }
  }

  disconnectedCallback() {
    if (this._hassThrottleTimerId !== null) {
      window.clearTimeout(this._hassThrottleTimerId);
      this._hassThrottleTimerId = null;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._dragThrottleTimerId !== null) {
      window.clearTimeout(this._dragThrottleTimerId);
      this._dragThrottleTimerId = null;
    }
    if (this._dragPostSettleTimerId !== null) {
      window.clearTimeout(this._dragPostSettleTimerId);
      this._dragPostSettleTimerId = null;
    }
    this._isDraggingBrightness = false;
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "area_id", required: true, selector: { area: {} } },
        { name: "navigation_path", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "show_light_toggle", selector: { boolean: {} } },
            { name: "show_alerts", selector: { boolean: {} } },
            { name: "show_color_glow", selector: { boolean: {} } },
            { name: "show_brightness_bar", selector: { boolean: {} } },
            { name: "enable_brightness_slide", selector: { boolean: {} } },
            { name: "enable_hold_action", selector: { boolean: {} } },
          ],
        },
      ],
      computeLabel: (schema, localize) => {
        const language = (document?.documentElement?.lang || "en").split("-")[0].toLowerCase();
        return (
          translate(`editor.${schema.name}`, language) ||
          (typeof localize === "function" ? localize(schema.name) : schema.name)
        );
      },
    };
  }

  static getStubConfig(hass) {
    const firstAreaId = Object.keys(hass?.areas || {})[0] || "";
    return {
      area_id: firstAreaId,
      navigation_path: firstAreaId ? `room_${firstAreaId}` : "",
      show_light_toggle: true,
      show_alerts: true,
      show_color_glow: true,
      show_brightness_bar: true,
    };
  }

  setConfig(config) {
    if (!config?.area_id && !config?.area) {
      throw new Error("area_id is required");
    }
    const resolvedAreaId = config.area_id || config.area;
    this._config = {
      ...(config || {}),
      area_id: resolvedAreaId,
      navigation_path: config.navigation_path || `room_${resolvedAreaId}`,
      show_light_toggle: config.show_light_toggle !== false,
      show_alerts: config.show_alerts !== false,
      show_color_glow: config.show_color_glow !== false,
      show_brightness_bar: config.show_brightness_bar !== false,
      enable_brightness_slide: config.enable_brightness_slide !== false,
      enable_hold_action: config.enable_hold_action !== false,
      excluded_entities: config.excluded_entities || [],
    };
    this._cachedAreaId = "";
    this._lastRenderSignature = "";
    this._evaluateAndRender(true);
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config?.area_id || this._isDraggingBrightness || !this.isConnected) {
      return;
    }
    if (!this._lastRenderSignature) {
      this._evaluateAndRender(true);
      return;
    }
    if (this._hassThrottleTimerId !== null) {
      return;
    }
    this._hassThrottleTimerId = window.setTimeout(() => {
      this._hassThrottleTimerId = null;
      if (this.isConnected && !this._isDraggingBrightness) {
        this._evaluateAndRender(false);
      }
    }, 150);
  }

  _evaluateAndRender(force = false) {
    const snapshot = this._computeSnapshot();
    if (!force && snapshot.signature === this._lastRenderSignature) {
      return;
    }
    this._lastRenderSignature = snapshot.signature;
    this._render(snapshot);
  }

  _getAreaCandidateEntityIds(hass, areaId) {
    const entitiesRegistry = hass?.entities || null;
    const devicesRegistry = hass?.devices || null;
    const excludedList = this._config.excluded_entities || [];
    const excludedKey = excludedList.join(",");
    if (
      this._cachedEntitiesRef === entitiesRegistry &&
      this._cachedDevicesRef === devicesRegistry &&
      this._cachedAreaId === areaId &&
      this._cachedExcludedKey === excludedKey
    ) {
      return this._cachedAreaEntityIds;
    }

    const excludedSet = new Set(excludedList);
    const devices = devicesRegistry || {};
    const resolveDeviceHierarchy = (startDeviceId) => {
      let area = null;
      let disabled = false;
      let currentId = startDeviceId || null;
      let depth = 0;
      const seen = new Set();
      while (currentId && !seen.has(currentId) && depth < 6) {
        seen.add(currentId);
        const dev = devices[currentId];
        if (!dev) {
          break;
        }
        if (dev.disabled_by != null) {
          disabled = true;
        }
        if (!area && dev.area_id) {
          area = dev.area_id;
        }
        currentId = dev.parent_device_id || null;
        depth += 1;
      }
      return { area, disabled };
    };

    const matchedIds = [];
    if (entitiesRegistry) {
      for (const [entityId, entityEntry] of Object.entries(entitiesRegistry)) {
        if (excludedSet.has(entityId)) {
          continue;
        }
        if (
          entityEntry?.hidden === true ||
          entityEntry?.hidden_by != null ||
          entityEntry?.disabled_by != null
        ) {
          continue;
        }
        if (
          entityEntry?.entity_category === "diagnostic" ||
          entityEntry?.entity_category === "config"
        ) {
          continue;
        }
        const deviceInfo = entityEntry?.device_id
          ? resolveDeviceHierarchy(entityEntry.device_id)
          : { area: null, disabled: false };
        if (deviceInfo.disabled) {
          continue;
        }
        const resolvedArea = entityEntry?.area_id || deviceInfo.area || null;
        if (resolvedArea === areaId) {
          matchedIds.push(entityId);
        }
      }
    }

    this._cachedEntitiesRef = entitiesRegistry;
    this._cachedDevicesRef = devicesRegistry;
    this._cachedAreaId = areaId;
    this._cachedExcludedKey = excludedKey;
    this._cachedAreaEntityIds = matchedIds;
    return matchedIds;
  }

  getCardSize() {
    return 2;
  }

  getGridOptions() {
    return {
      columns: 6,
      rows: 2,
      min_columns: 6,
      min_rows: 2,
    };
  }

  _computeSnapshot() {
    const hass = this._hass;
    const areaId = this._config.area_id;
    const language = resolveLanguage(this._config, hass);
    const rawAreaEntry = hass?.areas?.[areaId] || {
      area_id: areaId,
      name: areaId,
      icon: "mdi:home-outline",
    };
    const resolvedAreaName =
      (typeof this._config.name === "string" && this._config.name.trim()) ||
      localizeAreaName(rawAreaEntry, this._config, language);
    const areaEntry = {
      ...rawAreaEntry,
      name: resolvedAreaName || rawAreaEntry.name,
    };

    const excludedSet = new Set(this._config.excluded_entities || []);
    const lightEntityIds = [];
    const activeDimmableLightIds = [];
    const activeMediaEntityIds = [];
    const areaMediaCandidates = [];
    const areaTvStates = [];
    const activeLightColors = [];
    let brightnessSum = 0;
    let dimmableBrightnessSum = 0;
    let isMediaPlaying = false;
    let isTvPlaying = false;
    let isHeating = false;
    let isFanActive = false;
    const matchedAlertKeys = new Set();

    if (hass?.entities && hass?.states) {
      const areaEntityIds = this._getAreaCandidateEntityIds(hass, areaId);
      for (const entityId of areaEntityIds) {
        const stateObject = hass.states[entityId];
        if (!stateObject) {
          continue;
        }

        const domain = entityId.split(".")[0];
        if (domain === "light") {
          if (isDynamicAreasLightGroup(hass, entityId)) {
            continue;
          }
          lightEntityIds.push(entityId);
          if (stateObject.state === "on") {
            const rawBrightness = stateObject.attributes?.brightness;
            const brightnessRatio =
              rawBrightness !== undefined && rawBrightness !== null
                ? Math.max(0.01, Math.min(1, Number(rawBrightness) / 255))
                : 1;
            brightnessSum += brightnessRatio;
            if (isLightDimmable(stateObject)) {
              activeDimmableLightIds.push(entityId);
              dimmableBrightnessSum += brightnessRatio;
            }
            const colorInfo = extractLightColorInfo(stateObject);
            activeLightColors.push({
              rgb: colorInfo.rgb,
              hasExplicitColor: colorInfo.hasExplicitColor,
              brightnessRatio,
            });
          }
        } else if (domain === "climate" && stateObject.attributes?.hvac_action === "heating") {
          isHeating = true;
        } else if (domain === "fan" && stateObject.state === "on") {
          isFanActive = true;
        } else if (domain === "media_player") {
          const isTvPlayer = stateObject.attributes?.device_class === "tv";
          if (isTvPlayer) {
            areaTvStates.push(String(stateObject.state || ""));
          }
          if (
            stateObject.state === "playing" ||
            (isTvPlayer && stateObject.state === "on")
          ) {
            areaMediaCandidates.push({
              entityId,
              isTv: isTvPlayer,
              title: String(stateObject.attributes?.media_title || stateObject.attributes?.app_name || "").trim(),
              source: String(stateObject.attributes?.source || "").trim(),
            });
          }
        } else if (domain === "binary_sensor" && stateObject.state === "on" && this._config.show_alerts) {
          const deviceClass = stateObject.attributes?.device_class;
          for (const alertRule of ALERT_CLASS_GROUPS) {
            if (alertRule.deviceClasses.includes(deviceClass)) {
              matchedAlertKeys.add(alertRule.key);
            }
          }
        }
      }
    }

    const awakeTvStates = new Set(["on", "playing", "paused", "buffering", "idle"]);
    const allAreaTvsOff =
      areaTvStates.length > 0 && !areaTvStates.some((tvState) => awakeTvStates.has(tvState));
    for (const candidate of areaMediaCandidates) {
      if (
        !candidate.isTv &&
        allAreaTvsOff &&
        isTvAudioPassthrough({
          isTv: false,
          source: candidate.source || "",
          mediaTitle: candidate.title || "",
        })
      ) {
        continue;
      }
      isMediaPlaying = true;
      if (candidate.isTv) {
        isTvPlaying = true;
      }
      activeMediaEntityIds.push(candidate.entityId);
    }

    const activeLightsCount = activeLightColors.length;
    const averageBrightnessRatio =
      activeLightsCount > 0 ? brightnessSum / activeLightsCount : 0;
    const averageBrightnessPercent = Math.round(averageBrightnessRatio * 100);
    const dimmableAverageBrightnessPercent =
      activeDimmableLightIds.length > 0
        ? Math.max(1, Math.min(100, Math.round((dimmableBrightnessSum / activeDimmableLightIds.length) * 100)))
        : averageBrightnessPercent;
    const sceneColors = selectDistinctSceneColors(activeLightColors);

    const daBundle = resolveAreaDynamicAreasBundle(hass, this._config, areaId);
    const smartLightEntity =
      daBundle?.smartLightEntity && hass?.states?.[daBundle.smartLightEntity]
        ? daBundle.smartLightEntity
        : null;
    const isPresenceHoldActive = Boolean(
      daBundle?.controllerScope?.presenceHoldSwitch &&
        hass?.states?.[daBundle.controllerScope.presenceHoldSwitch]?.state === "on"
    );

    const effectiveTempEntityId = areaEntry.temperature_entity_id || daBundle?.temperatureSensor || null;
    const effectiveHumidityEntityId = areaEntry.humidity_entity_id || daBundle?.humiditySensor || null;

    const tempText = effectiveTempEntityId
      ? formatNumericSensor(hass?.states?.[effectiveTempEntityId], "°C")
      : null;
    const humidityText = effectiveHumidityEntityId
      ? formatNumericSensor(hass?.states?.[effectiveHumidityEntityId], "%")
      : null;

    const metricSegments = [];
    if (tempText) {
      metricSegments.push(tempText);
    }
    if (humidityText) {
      metricSegments.push(humidityText);
    }

    const hasClimateMetrics = metricSegments.length > 0;
    const showBrightnessPct = activeLightsCount > 0 && activeDimmableLightIds.length > 0;

    if (!hasClimateMetrics) {
      if (activeLightsCount > 0) {
        const countText =
          activeLightsCount === 1
            ? translate("status.light_on", language)
            : translate("status.lights_on", language, { count: activeLightsCount });
        metricSegments.push(countText);
      } else if (isMediaPlaying) {
        metricSegments.push(translate("status.playing", language));
      } else if (lightEntityIds.length > 0) {
        metricSegments.push(translate("status.lights_off", language));
      }
    }

    // Build multi-signal status indicator badges so Motion + Playing + Heating + Open can all appear simultaneously.
    const statusBadges = [];
    if (this._config.show_alerts) {
      for (const alertRule of ALERT_CLASS_GROUPS) {
        if (matchedAlertKeys.has(alertRule.key)) {
          statusBadges.push({
            key: alertRule.key,
            icon: alertRule.icon,
            label: translate(alertRule.labelKey, language),
            tone: alertRule.tone,
            pulse: alertRule.pulse,
          });
        }
      }
      if (isMediaPlaying) {
        statusBadges.push({
          key: "playing",
          icon: isTvPlaying ? "mdi:television-play" : "mdi:music-note",
          label: translate("status.playing", language),
          tone: "success",
          pulse: false,
          motion: isTvPlaying ? "tv" : "music",
        });
      }
      if (isHeating) {
        statusBadges.push({
          key: "heating",
          icon: "mdi:fire",
          label: translate("status.heating", language),
          tone: "danger",
          pulse: false,
          motion: "heating",
        });
      }
      if (isFanActive) {
        statusBadges.push({
          key: "fan",
          icon: "mdi:fan",
          label: translate("status.fan", language),
          tone: "teal",
          pulse: false,
          motion: "fan",
        });
      }
      if (isPresenceHoldActive) {
        statusBadges.push({
          key: "keep_on",
          icon: "mdi:hand-back-right",
          label: translate("status.keep_on", language),
          tone: "warning",
          pulse: false,
        });
      }
    }

    const visibleBadges = statusBadges.slice(0, 4);
    const badgeSig = visibleBadges.map((badge) => `${badge.key}:${badge.icon}`).join(",");
    const colorSignature = sceneColors.map((rgb) => rgb.join(",")).join(";");
    const signature = `${language}|${areaEntry.name}|${areaEntry.icon}|${metricSegments.join("·")}|${lightEntityIds.length}|${activeLightsCount}|${activeDimmableLightIds.length}|${averageBrightnessPercent}|${dimmableAverageBrightnessPercent}|${colorSignature}|${isHeating ? 1 : 0}|${badgeSig}|${smartLightEntity || ""}`;

    return {
      language,
      areaEntry,
      lightEntityIds,
      smartLightEntity,
      activeDimmableLightIds,
      activeMediaEntityIds,
      activeLightsCount,
      isAnyLightOn: activeLightsCount > 0,
      averageBrightnessRatio,
      averageBrightnessPercent,
      dimmableAverageBrightnessPercent,
      sceneColors,
      isHeating,
      tempText,
      humidityText,
      showBrightnessPct,
      metricText: metricSegments.join(" · "),
      statusBadges: visibleBadges,
      signature,
    };
  }

  _buildLightingStyles(snapshot) {
    if (!snapshot.isAnyLightOn || !this._config.show_color_glow) {
      return {
        cardBackground: "",
        cardBorder: "",
        iconBackground: "",
        iconForeground: "",
        barGradient: "",
        slideFill: "",
        slideEdge: "",
      };
    }

    const colors = snapshot.sceneColors.length > 0 ? snapshot.sceneColors : [DEFAULT_AMBER_RGB];
    const primaryRgb = colors[0];
    const brightnessFactor = Math.max(0.15, Math.min(1, snapshot.averageBrightnessRatio));

    // Scale ambient tint smoothly with average brightness (subtle cozy glow at low dim, rich wash at 100%).
    const bgAlphaStrong = 0.06 + brightnessFactor * 0.14;
    const bgAlphaSoft = 0.03 + brightnessFactor * 0.07;
    const borderAlpha = 0.16 + brightnessFactor * 0.24;
    const iconBgAlpha = 0.14 + brightnessFactor * 0.16;

    let cardBackground;
    let barGradient;

    if (colors.length === 1) {
      cardBackground = `linear-gradient(135deg, ${rgbaString(primaryRgb, bgAlphaStrong)} 0%, ${rgbaString(primaryRgb, bgAlphaSoft)} 100%), var(--ha-card-background, var(--card-background-color))`;
      barGradient = `linear-gradient(90deg, ${rgbaString(primaryRgb, 0.55)}, ${rgbaString(primaryRgb, 0.92)})`;
    } else if (colors.length === 2) {
      cardBackground = `linear-gradient(125deg, ${rgbaString(colors[0], bgAlphaStrong)} 0%, ${rgbaString(colors[1], bgAlphaStrong)} 100%), var(--ha-card-background, var(--card-background-color))`;
      barGradient = `linear-gradient(90deg, ${rgbaString(colors[0], 0.85)}, ${rgbaString(colors[1], 0.85)})`;
    } else {
      cardBackground = `linear-gradient(120deg, ${rgbaString(colors[0], bgAlphaStrong)} 0%, ${rgbaString(colors[1], bgAlphaStrong * 0.9)} 50%, ${rgbaString(colors[2], bgAlphaStrong)} 100%), var(--ha-card-background, var(--card-background-color))`;
      barGradient = `linear-gradient(90deg, ${rgbaString(colors[0], 0.85)} 0%, ${rgbaString(colors[1], 0.85)} 50%, ${rgbaString(colors[2], 0.85)} 100%)`;
    }

    const cardBorder = rgbaString(primaryRgb, borderAlpha);
    const iconBackground = rgbaString(primaryRgb, iconBgAlpha);
    const iconForeground = `rgb(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]})`;
    const slideFill = `linear-gradient(90deg, ${rgbaString(primaryRgb, 0.18)} 0%, ${rgbaString(primaryRgb, 0.34)} 100%)`;
    const slideEdge = rgbaString(primaryRgb, 0.82);

    return {
      cardBackground,
      cardBorder,
      iconBackground,
      iconForeground,
      barGradient,
      slideFill,
      slideEdge,
    };
  }

  _turnOffRoomLightsAndMedia(snapshot) {
    if (!this._hass) {
      return;
    }
    const hasLights = Boolean(snapshot.isAnyLightOn && snapshot.lightEntityIds.length > 0);
    const hasMedia = snapshot.activeMediaEntityIds.length > 0;
    if (!hasLights && !hasMedia) {
      return;
    }
    const areaLabel = snapshot.areaEntry?.name || "";
    triggerHaptic("medium");
    if (hasLights && hasMedia) {
      const lightTargets = snapshot.smartLightEntity
        ? [snapshot.smartLightEntity]
        : snapshot.lightEntityIds;
      dispatchNativeHassAction(this, {
        action: "perform-action",
        perform_action: "homeassistant.turn_off",
        target: { entity_id: [...lightTargets, ...snapshot.activeMediaEntityIds] },
        confirmation: {
          text: translate("confirm.turn_off_room", snapshot.language, { name: areaLabel }),
        },
      });
      return;
    }
    if (hasLights) {
      dispatchNativeHassAction(this, {
        action: "perform-action",
        perform_action: "light.turn_off",
        target: { entity_id: snapshot.smartLightEntity || snapshot.lightEntityIds },
        confirmation: {
          text: translate("confirm.turn_off_room_lights", snapshot.language, { name: areaLabel }),
        },
      });
      return;
    }
    dispatchNativeHassAction(this, {
      action: "perform-action",
      perform_action: "media_player.media_pause",
      target: { entity_id: snapshot.activeMediaEntityIds },
      confirmation: {
        text: translate("confirm.pause_room_media", snapshot.language, { name: areaLabel }),
      },
    });
  }

  _toggleAreaLights(event, snapshot) {
    event.stopPropagation();
    if (!this._hass || snapshot.lightEntityIds.length === 0) {
      return;
    }
    triggerHaptic("light");
    const buttonEl = event.currentTarget;
    if (buttonEl?.classList) {
      buttonEl.classList.remove("is-toggling");
      void buttonEl.offsetWidth;
      buttonEl.classList.add("is-toggling");
      window.setTimeout(() => buttonEl.classList?.remove("is-toggling"), 280);
    }
    const targetService = snapshot.isAnyLightOn ? "turn_off" : "turn_on";
    void safeCallService(this._hass, "light", targetService, {
      entity_id: snapshot.smartLightEntity || snapshot.lightEntityIds,
    });
  }

  _render(precomputedSnapshot = null) {
    if (!this.shadowRoot || !this._config?.area_id) {
      return;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }

    const snapshot = precomputedSnapshot || this._computeSnapshot();
    const {
      areaEntry,
      isAnyLightOn,
      activeLightsCount,
      lightEntityIds,
      activeDimmableLightIds,
      averageBrightnessPercent,
      dimmableAverageBrightnessPercent,
      isHeating,
      showBrightnessPct,
      metricText,
      statusBadges,
      language,
    } = snapshot;

    const lightingStyles = this._buildLightingStyles(snapshot);
    const showLightButton = this._config.show_light_toggle && lightEntityIds.length > 0;
    const canSlideBrightness =
      this._config.enable_brightness_slide !== false && activeDimmableLightIds.length > 0;
    const displayedBrightnessPercent =
      activeDimmableLightIds.length > 0
        ? dimmableAverageBrightnessPercent
        : averageBrightnessPercent;
    const showBrightnessBar =
      isAnyLightOn && this._config.show_brightness_bar && displayedBrightnessPercent > 0;

    const prevActiveLightsCount = this._prevActiveLightsCount;
    const isCountPopping =
      typeof prevActiveLightsCount === "number" &&
      activeLightsCount > 1 &&
      activeLightsCount !== prevActiveLightsCount;
    this._prevActiveLightsCount = activeLightsCount;

    const lightCountHtml =
      activeLightsCount > 1
        ? `<span class="light-count-dot ${isCountPopping ? "is-popping" : ""}">${activeLightsCount}</span>`
        : "";

    const lightButtonHtml = showLightButton
      ? `
        <button
          type="button"
          class="action-circle ${isAnyLightOn ? "on" : ""}"
          aria-label="${escapeHtml(translate("action.toggle_lights", language))}"
          aria-pressed="${isAnyLightOn ? "true" : "false"}"
        >
          <span class="action-ripple-layer"><ha-ripple></ha-ripple></span>
          <ha-icon icon="${isAnyLightOn ? "mdi:lightbulb" : "mdi:lightbulb-outline"}"></ha-icon>
          ${lightCountHtml}
        </button>
      `
      : "";

    const prevStatusKeys = this._prevStatusKeys || null;
    const nextStatusKeys = new Set(statusBadges.map((badge) => `${badge.icon}|${badge.tone}`));
    this._prevStatusKeys = nextStatusKeys;

    const statusClusterHtml =
      statusBadges.length > 0
        ? `
          <div class="status-cluster">
            ${statusBadges
              .map((badge) => {
                const badgeKey = `${badge.icon}|${badge.tone}`;
                const isEnteringDot = Boolean(prevStatusKeys && !prevStatusKeys.has(badgeKey));
                const motionClass = badge.motion ? `is-${badge.motion}` : "";
                const innerIconHtml =
                  badge.motion === "music"
                    ? renderSoundIndicatorHtml({ isPaused: false })
                    : `<ha-icon icon="${escapeHtml(badge.icon)}"></ha-icon>`;
                return `
                  <span
                    class="status-dot tone-${badge.tone} ${badge.pulse ? "is-pulse" : ""} ${motionClass} ${isEnteringDot ? "is-entering" : ""}"
                    title="${escapeHtml(badge.label)}"
                    aria-label="${escapeHtml(badge.label)}"
                  >
                    ${innerIconHtml}
                  </span>
                `;
              })
              .join("")}
          </div>
        `
        : "";

    const cardInlineStyle =
      isAnyLightOn && lightingStyles.cardBackground
        ? `background: ${lightingStyles.cardBackground}; border-color: ${lightingStyles.cardBorder}; --mj-ripple-color: ${lightingStyles.iconForeground};`
        : "";

    const activeIconInlineStyle =
      isAnyLightOn && lightingStyles.iconBackground
        ? `background: ${lightingStyles.iconBackground}; color: ${lightingStyles.iconForeground};`
        : "";

    const slideOverlayHtml = canSlideBrightness
      ? `
        <div
          class="slide-fill"
          id="brightness-slide-fill"
          aria-hidden="true"
          style="width: ${dimmableAverageBrightnessPercent}%; background: ${lightingStyles.slideFill || "rgba(255, 193, 7, 0.24)"}; box-shadow: inset -2px 0 0 ${lightingStyles.slideEdge || "rgba(255, 193, 7, 0.85)"};"
        ></div>
        <div
          class="slide-pill"
          id="brightness-slide-pill"
          aria-hidden="true"
          style="${activeIconInlineStyle}"
        >${dimmableAverageBrightnessPercent}%</div>
      `
      : "";

    const prevBrightnessPct = this._lastDisplayedBrightnessPct;
    const shouldGlideBrightness =
      showBrightnessBar &&
      typeof prevBrightnessPct === "number" &&
      prevBrightnessPct !== displayedBrightnessPercent;
    this._lastDisplayedBrightnessPct = showBrightnessBar ? displayedBrightnessPercent : null;

    const brightnessBarHtml = showBrightnessBar
      ? `
        <div class="brightness-track" aria-hidden="true">
          <div class="brightness-fill" id="brightness-bar-fill" style="width: ${shouldGlideBrightness ? prevBrightnessPct : displayedBrightnessPercent}%; background: ${lightingStyles.barGradient || "var(--state-light-active-color, #ffc107)"};"></div>
        </div>
      `
      : "";

    const styleMarkup = `
      <style>
        :host {
          display: block;
          height: 100%;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        #mj-area-root {
          display: block;
          height: 100%;
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ha-card {
          position: relative;
          overflow: hidden;
          height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 12px;
          cursor: pointer;
          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
          transition: background 220ms var(--mj-ease-standard, ease), border-color 220ms var(--mj-ease-standard, ease), transform 100ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss("ha-card", { hoverOpacity: "0.05", pressedOpacity: "0.12", includePosition: false })}
        ${getNativeRippleSurfaceCss(".action-ripple-layer", { hoverOpacity: "0.1", pressedOpacity: "0.18", includePosition: false })}
        ${getSoundIndicatorCss(".mj-sound-bars")}
        ha-card:has(.action-circle:hover) > ha-ripple,
        ha-card:has(.action-circle:active) > ha-ripple {
          opacity: 0 !important;
          pointer-events: none;
        }
        @media (hover: hover) {
          ha-card:hover .room-icon {
            transform: scale(1.04);
          }
        }
        ha-card:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .slide-fill {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 0%;
          opacity: 0;
          pointer-events: none;
          z-index: 0;
          transition: opacity 140ms ease;
        }
        .slide-pill {
          position: absolute;
          top: 12px;
          right: 12px;
          height: 36px;
          padding: 0 12px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.25)));
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
          pointer-events: none;
          opacity: 0;
          transform: scale(0.92);
          z-index: 3;
          transition: opacity 130ms ease, transform 130ms ease;
        }
        ha-card.is-sliding .slide-fill {
          opacity: 1;
        }
        ha-card.is-sliding .slide-pill {
          opacity: 1;
          transform: scale(1);
        }
        ha-card.is-sliding .top-right {
          opacity: 0;
        }
        ha-card.is-sliding .brightness-track {
          height: 5px;
        }
        ha-card.is-sliding .brightness-fill {
          transition: none;
        }
        .top-row {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          min-width: 0;
        }
        .top-right {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
          min-width: 0;
          transition: opacity 120ms ease;
        }
        .status-cluster {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          flex-wrap: nowrap;
        }
        .status-dot {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 0;
          line-height: 0;
          --mdc-icon-size: 14px;
        }
        .status-dot ha-icon {
          --ha-icon-display: block;
          display: block;
          width: var(--mdc-icon-size, 14px);
          height: var(--mdc-icon-size, 14px);
          font-size: 0;
          line-height: 0;
          transform-origin: center center;
        }
        .status-dot.is-entering {
          animation: mjDotEnter 180ms var(--mj-ease-decelerate, ease-out);
        }
        .status-dot.is-pulse {
          animation: mj-badge-pulse 1.8s ease-in-out infinite;
        }
        .status-dot.is-fan ha-icon {
          animation: mjSpin 3.4s linear infinite;
        }
        .status-dot.is-heating ha-icon {
          animation: mjAreaFlameBreath 2.8s ease-in-out infinite;
        }
        .status-dot.is-tv ha-icon {
          animation: mjAreaTvBreath 3s ease-in-out infinite;
        }
        .status-dot.is-music .mj-sound-bars {
          height: 10px;
          gap: 1.5px;
        }
        .status-dot.is-music .mj-sound-bars span {
          width: 2px;
        }
        @keyframes mj-badge-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.08); opacity: 0.78; }
        }
        @keyframes mjAreaFlameBreath {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.1); opacity: 1; }
        }
        @keyframes mjAreaTvBreath {
          0%, 100% { opacity: 0.84; }
          50% { opacity: 1; }
        }
        @keyframes mjAreaBulbPop {
          0% { transform: scale(1); }
          45% { transform: scale(1.14); }
          100% { transform: scale(1); }
        }
        .room-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
          transition: background-color 200ms var(--mj-ease-standard, ease), color 200ms var(--mj-ease-standard, ease), transform 180ms var(--mj-ease-standard, ease);
        }
        .action-circle {
          position: relative;
          appearance: none;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
          transition: background-color 180ms var(--mj-ease-standard, ease), color 180ms var(--mj-ease-standard, ease), transform 100ms ease;
        }
        .action-ripple-layer {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          overflow: hidden;
        }
        .action-circle ha-icon {
          position: relative;
          z-index: 1;
          pointer-events: none;
        }
        .action-circle.is-toggling ha-icon {
          animation: mjAreaBulbPop 260ms var(--mj-ease-standard, ease);
        }
        .light-count-dot {
          position: absolute;
          top: -3px;
          right: -3px;
          z-index: 2;
          pointer-events: none;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          box-sizing: border-box;
          border-radius: 999px;
          background: var(--primary-text-color);
          color: var(--card-background-color);
          font-size: 10px;
          font-weight: 700;
          line-height: 16px;
          text-align: center;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
        }
        .light-count-dot.is-popping {
          animation: mjDotEnter 200ms var(--mj-ease-decelerate, ease-out);
        }
        .action-circle:active {
          transform: scale(var(--mj-press-icon, 0.92));
        }
        .bottom-block {
          position: relative;
          z-index: 1;
          margin-top: 10px;
          min-width: 0;
        }
        .room-name {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .meta-line {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 2px;
          min-height: 18px;
          min-width: 0;
        }
        .metrics {
          font-size: 12px;
          font-weight: 400;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-variant-numeric: tabular-nums;
          min-width: 0;
        }
        .brightness-pct {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          flex-shrink: 0;
          transition: opacity 120ms ease;
        }
        ha-card.is-sliding .brightness-pct {
          opacity: 0;
        }
        .metrics.heating {
          color: color-mix(in srgb, var(--secondary-text-color) 65%, var(--error-color, #f44336) 35%);
        }
        .tone-warning {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .tone-orange {
          background: rgba(var(--rgb-deep-orange-color, 255, 112, 67), 0.2);
          color: var(--deep-orange-color, var(--orange-color, #ff7043));
        }
        .tone-danger {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.18);
          color: var(--error-color, #f44336);
        }
        .tone-success {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .tone-teal {
          background: rgba(var(--rgb-teal-color, 38, 166, 154), 0.2);
          color: var(--teal-color, #26a69a);
        }
        .brightness-track {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          z-index: 2;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          transition: height 140ms ease;
        }
        .brightness-fill {
          height: 100%;
          border-radius: 0 2px 2px 0;
          transition: width 240ms ease, background 240ms ease;
        }
        @container (max-width: 185px) {
          ha-card {
            padding: 10px;
          }
          .slide-pill {
            top: 10px;
            right: 10px;
          }
          .room-name {
            font-size: 13px;
          }
          .status-dot {
            width: 20px;
            height: 20px;
            --mdc-icon-size: 12px;
          }
        }
        ${getReducedMotionCss()}
        @media (prefers-reduced-motion: reduce) {
          .status-dot.is-fan ha-icon,
          .status-dot.is-heating ha-icon,
          .status-dot.is-tv ha-icon,
          .action-circle.is-toggling ha-icon,
          .light-count-dot.is-popping {
            animation: none !important;
          }
          ha-card:hover .room-icon {
            transform: none !important;
          }
        }
      </style>
    `;

    const bodyMarkup = `
      <ha-card
        style="${cardInlineStyle}"
        tabindex="0"
        role="button"
        aria-label="${escapeHtml(areaEntry.name)}"
      >
        <ha-ripple></ha-ripple>
        ${slideOverlayHtml}
        <div class="top-row">
          <div class="room-icon" style="${activeIconInlineStyle}">
            <ha-icon icon="${escapeHtml(areaEntry.icon || "mdi:home-outline")}"></ha-icon>
          </div>
          <div class="top-right">
            ${statusClusterHtml}
            ${lightButtonHtml}
          </div>
        </div>
        <div class="bottom-block">
          <div class="room-name">${escapeHtml(areaEntry.name)}</div>
          <div class="meta-line">
            ${metricText ? `<span class="metrics ${isHeating ? "heating" : ""}">${escapeHtml(metricText)}</span>` : "<span></span>"}
            ${showBrightnessPct ? `<span class="brightness-pct">${dimmableAverageBrightnessPercent}%</span>` : ""}
          </div>
        </div>
        ${brightnessBarHtml}
      </ha-card>
    `;

    renderWithPersistentStyle(this.shadowRoot, "mj-area-root", styleMarkup, bodyMarkup);

    if (shouldGlideBrightness) {
      const barFillEl = this.shadowRoot.getElementById("brightness-bar-fill");
      if (barFillEl) {
        window.requestAnimationFrame(() => {
          if (barFillEl.isConnected && !this._isDraggingBrightness) {
            barFillEl.style.width = `${displayedBrightnessPercent}%`;
          }
        });
      }
    }

    const cardElement = this.shadowRoot.querySelector("ha-card");
    if (cardElement) {
      let holdTriggered = false;
      let pointerStartX = 0;
      let pointerStartY = 0;
      let activePointerId = null;
      let dragMode = "idle"; // idle | pending | sliding | cancelled
      let dragStartPct = dimmableAverageBrightnessPercent;
      let currentDragPct = dimmableAverageBrightnessPercent;
      let lastSentPct = null;

      const slideFillEl = this.shadowRoot.getElementById("brightness-slide-fill");
      const slidePillEl = this.shadowRoot.getElementById("brightness-slide-pill");
      const barFillEl = this.shadowRoot.getElementById("brightness-bar-fill");

      const cancelHold = () => {
        if (this._holdTimerId !== null) {
          window.clearTimeout(this._holdTimerId);
          this._holdTimerId = null;
        }
      };

      const sendRoomBrightness = (targetPct) => {
        if (!this._hass || activeDimmableLightIds.length === 0) {
          return;
        }
        const clampedPct = Math.max(1, Math.min(100, Math.round(targetPct)));
        if (clampedPct === lastSentPct) {
          return;
        }
        lastSentPct = clampedPct;
        void safeCallService(this._hass, "light", "turn_on", {
          entity_id: snapshot.smartLightEntity || activeDimmableLightIds,
          brightness_pct: clampedPct,
        });
      };

      const applyVisualBrightness = (targetPct) => {
        const clampedPct = Math.max(1, Math.min(100, Math.round(targetPct)));
        currentDragPct = clampedPct;
        if (slideFillEl) {
          slideFillEl.style.width = `${clampedPct}%`;
        }
        if (barFillEl) {
          barFillEl.style.width = `${clampedPct}%`;
        }
        if (slidePillEl) {
          slidePillEl.textContent = `${clampedPct}%`;
        }
      };

      const finishPointer = (event, cancelled) => {
        cancelHold();
        if (activePointerId !== null && event.pointerId !== activePointerId) {
          return;
        }
        const prevMode = dragMode;
        dragMode = "idle";
        activePointerId = null;

        if (prevMode === "sliding") {
          cardElement.classList.remove("is-sliding");
          if (this._dragThrottleTimerId !== null) {
            window.clearTimeout(this._dragThrottleTimerId);
            this._dragThrottleTimerId = null;
          }
          if (!cancelled) {
            sendRoomBrightness(currentDragPct);
            triggerHaptic("light");
          }
          if (this._dragPostSettleTimerId !== null) {
            window.clearTimeout(this._dragPostSettleTimerId);
          }
          // Brief settle window so Home Assistant light state echoes back before resuming full re-render.
          this._dragPostSettleTimerId = window.setTimeout(() => {
            this._dragPostSettleTimerId = null;
            this._isDraggingBrightness = false;
            if (this.isConnected && this._hass) {
              const nextSig = this._computeSnapshot().signature;
              if (nextSig !== this._lastRenderSignature) {
                this._lastRenderSignature = nextSig;
                this._render();
              }
            }
          }, 320);
          window.setTimeout(() => {
            this._suppressNextClick = false;
          }, 60);
        }
      };

      cardElement.addEventListener("pointerdown", (event) => {
        if (event.button > 0 || event.target?.closest?.(".action-circle")) {
          return;
        }
        holdTriggered = false;
        this._suppressNextClick = false;
        pointerStartX = event.clientX;
        pointerStartY = event.clientY;
        activePointerId = event.pointerId;
        dragStartPct = dimmableAverageBrightnessPercent;
        currentDragPct = dragStartPct;
        lastSentPct = null;
        dragMode = canSlideBrightness ? "pending" : "idle";

        cancelHold();
        if (this._config.enable_hold_action !== false) {
          this._holdTimerId = window.setTimeout(() => {
            this._holdTimerId = null;
            if (dragMode === "sliding") {
              return;
            }
            dragMode = "cancelled";
            holdTriggered = true;
            this._turnOffRoomLightsAndMedia(snapshot);
          }, 520);
        }
      });

      cardElement.addEventListener("pointermove", (event) => {
        if (activePointerId === null || event.pointerId !== activePointerId) {
          return;
        }
        const dx = event.clientX - pointerStartX;
        const dy = event.clientY - pointerStartY;

        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
          cancelHold();
        }

        if (dragMode === "pending") {
          if (Math.abs(dy) >= 10 && Math.abs(dy) >= Math.abs(dx) * 0.7) {
            dragMode = "cancelled";
            return;
          }
          if (Math.abs(dx) >= 18 && Math.abs(dx) > Math.abs(dy) * 2.2) {
            dragMode = "sliding";
            this._isDraggingBrightness = true;
            this._suppressNextClick = true;
            cardElement.classList.add("is-sliding");
            triggerHaptic("selection");
            try {
              cardElement.setPointerCapture(event.pointerId);
            } catch {
              // Ignore capture failures.
            }
          } else {
            return;
          }
        }

        if (dragMode === "sliding") {
          event.stopPropagation();
          const cardWidth = Math.max(120, cardElement.getBoundingClientRect().width);
          const effectiveDx = dx - Math.sign(dx) * 10;
          const deltaPct = Math.round((effectiveDx / (cardWidth * 0.85)) * 100);
          const nextPct = Math.max(1, Math.min(100, dragStartPct + deltaPct));
          applyVisualBrightness(nextPct);
          if (this._dragThrottleTimerId === null) {
            this._dragThrottleTimerId = window.setTimeout(() => {
              this._dragThrottleTimerId = null;
              if (this._isDraggingBrightness) {
                sendRoomBrightness(currentDragPct);
              }
            }, 140);
          }
        }
      });

      cardElement.addEventListener("pointerup", (event) => finishPointer(event, false));
      cardElement.addEventListener("pointercancel", (event) => finishPointer(event, true));
      cardElement.addEventListener("contextmenu", (event) => {
        if (holdTriggered || dragMode === "sliding") {
          event.preventDefault();
        }
      });

      cardElement.addEventListener("click", () => {
        if (holdTriggered || this._suppressNextClick) {
          holdTriggered = false;
          this._suppressNextClick = false;
          return;
        }
        triggerHaptic("selection");
        navigateToPath(this._config.navigation_path);
      });

      cardElement.addEventListener("keydown", (event) => {
        if (event.target?.closest?.(".action-circle")) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          triggerHaptic("selection");
          navigateToPath(this._config.navigation_path);
        }
      });
    }

    const lightButton = this.shadowRoot.querySelector(".action-circle");
    lightButton?.addEventListener("click", (event) => this._toggleAreaLights(event, snapshot));
    if (lightButton && isAnyLightOn && activeIconInlineStyle) {
      lightButton.setAttribute("style", activeIconInlineStyle);
    }
  }
}

if (!customElements.get("mj-area-card")) {
  customElements.define("mj-area-card", MjAreaCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-area-card")) {
  window.customCards.push({
    type: "mj-area-card",
    name: "MJ Area card",
    description:
      "Dynamic native tile-style area card with true light color/scene gradients, brightness scaling, heating indicator, and 1-tap light control.",
    preview: true,
  });
}
