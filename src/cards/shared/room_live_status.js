/**
 * Shared pure room live-status helper for MJ Home Dashboard.
 *
 * Classifies active room binary sensors into concise, calm-when-idle live status chips
 * and derives the matching semantic dot tone for the `Sensors` pill/tab.
 */

const SAFETY_CLASSES = new Set([
  "moisture",
  "smoke",
  "carbon_monoxide",
  "gas",
  "tamper",
  "safety",
  "problem",
]);

const OPENING_CLASSES = new Set(["door", "window", "garage_door", "opening"]);
const OCCUPANCY_CLASSES = new Set(["occupancy", "motion", "presence"]);

const LIVE_STATUS_LABELS = {
  en: {
    "safety.moisture": "Leak",
    "safety.smoke": "Smoke",
    "safety.carbon_monoxide": "CO alert",
    "safety.gas": "Gas alert",
    "safety.tamper": "Tamper",
    "safety.default": "Alert",
    "safety.many": "{count} alerts",
    "opening.door": "Door open",
    "opening.window": "Window open",
    "opening.garage_door": "Garage open",
    "opening.default": "Open",
    "opening.doors_many": "{count} doors",
    "opening.windows_many": "{count} windows",
    "opening.many": "{count} open",
    "occupancy.occupied": "Occupied",
    "occupancy.motion": "Motion",
  },
  da: {
    "safety.moisture": "Lækage",
    "safety.smoke": "Røg",
    "safety.carbon_monoxide": "CO-alarm",
    "safety.gas": "Gasalarm",
    "safety.tamper": "Sabotage",
    "safety.default": "Alarm",
    "safety.many": "{count} alarmer",
    "opening.door": "Dør åben",
    "opening.window": "Vindue åbent",
    "opening.garage_door": "Port åben",
    "opening.default": "Åben",
    "opening.doors_many": "{count} døre",
    "opening.windows_many": "{count} vinduer",
    "opening.many": "{count} åbne",
    "occupancy.occupied": "Optaget",
    "occupancy.motion": "Bevægelse",
  },
};

function translateLiveStatus(key, language = "en", vars = null) {
  const normalizedLang = String(language || "en").toLowerCase().startsWith("da") ? "da" : "en";
  let text =
    LIVE_STATUS_LABELS[normalizedLang]?.[key] || LIVE_STATUS_LABELS.en[key] || key;
  if (vars) {
    for (const [varName, value] of Object.entries(vars)) {
      text = text.replace(`{${varName}}`, String(value));
    }
  }
  return text;
}

function getSafetyIcon(deviceClass) {
  switch (deviceClass) {
    case "moisture":
      return "mdi:water-alert";
    case "smoke":
      return "mdi:smoke-detector-variant-alert";
    case "carbon_monoxide":
      return "mdi:molecule-co";
    case "gas":
      return "mdi:gas-cylinder";
    case "tamper":
      return "mdi:shield-alert-outline";
    default:
      return "mdi:alert-circle-outline";
  }
}

function getOpeningIcon(deviceClass) {
  switch (deviceClass) {
    case "window":
      return "mdi:window-open-variant";
    case "garage_door":
      return "mdi:garage-open-variant";
    default:
      return "mdi:door-open";
  }
}

function isDynamicAreasOccupiedEntity(hass, entityId, stateObj) {
  const registryEntry = hass?.entities?.[entityId];
  if (registryEntry?.platform === "dynamic_areas") {
    return true;
  }
  const attrs = stateObj?.attributes || {};
  return Boolean(attrs.scope_type && Array.isArray(attrs.turn_on_only_entities));
}

/**
 * Computes active-only room status chips and the semantic status dot tone for `Sensors`.
 *
 * Priority order:
 * 1. Safety alerts (`danger`, pulsing)
 * 2. Open doors/windows (`orange`)
 * 3. Active occupancy/motion/presence (`primary`)
 *
 * @param {Object} hass - Home Assistant object.
 * @param {string[]} binaryEntityIds - Visible room binary sensor entity IDs.
 * @param {string} [language="en"] - Active UI language.
 * @returns {{ chips: Array<Object>, sensorsDotTone: string, signature: string }}
 */
export function computeRoomLiveStatus(hass, binaryEntityIds = [], language = "en") {
  if (!hass?.states || !Array.isArray(binaryEntityIds) || binaryEntityIds.length === 0) {
    return { chips: [], sensorsDotTone: "", signature: "none" };
  }

  const activeSafety = [];
  const activeOpenings = [];
  const activeOccupancy = [];

  for (const entityId of binaryEntityIds) {
    const stateObj = hass.states[entityId];
    if (!stateObj || stateObj.state !== "on") {
      continue;
    }
    const deviceClass = String(stateObj.attributes?.device_class || "").toLowerCase();
    if (SAFETY_CLASSES.has(deviceClass)) {
      activeSafety.push({ entityId, deviceClass, stateObj });
    } else if (OPENING_CLASSES.has(deviceClass)) {
      activeOpenings.push({ entityId, deviceClass, stateObj });
    } else if (OCCUPANCY_CLASSES.has(deviceClass)) {
      activeOccupancy.push({
        entityId,
        deviceClass,
        stateObj,
        isDynamicAreas: isDynamicAreasOccupiedEntity(hass, entityId, stateObj),
      });
    }
  }

  const chips = [];

  if (activeSafety.length > 0) {
    const uniqueClasses = new Set(activeSafety.map((item) => item.deviceClass));
    const singleClass = uniqueClasses.size === 1 ? activeSafety[0].deviceClass : "";
    const labelKey = singleClass && LIVE_STATUS_LABELS.en[`safety.${singleClass}`]
      ? `safety.${singleClass}`
      : "safety.default";
    const label =
      activeSafety.length === 1
        ? translateLiveStatus(labelKey, language)
        : translateLiveStatus("safety.many", language, { count: activeSafety.length });
    chips.push({
      id: "safety",
      tone: "danger",
      isPulsing: true,
      icon: getSafetyIcon(singleClass),
      label,
      entityIds: activeSafety.map((item) => item.entityId),
      primaryEntityId: activeSafety[0].entityId,
    });
  }

  if (activeOpenings.length > 0) {
    const uniqueClasses = new Set(activeOpenings.map((item) => item.deviceClass));
    const singleClass = uniqueClasses.size === 1 ? activeOpenings[0].deviceClass : "";
    let label = "";
    if (activeOpenings.length === 1) {
      const key = singleClass && LIVE_STATUS_LABELS.en[`opening.${singleClass}`]
        ? `opening.${singleClass}`
        : "opening.default";
      label = translateLiveStatus(key, language);
    } else if (singleClass === "window") {
      label = translateLiveStatus("opening.windows_many", language, {
        count: activeOpenings.length,
      });
    } else if (singleClass === "door") {
      label = translateLiveStatus("opening.doors_many", language, {
        count: activeOpenings.length,
      });
    } else {
      label = translateLiveStatus("opening.many", language, {
        count: activeOpenings.length,
      });
    }
    chips.push({
      id: "openings",
      tone: "orange",
      isPulsing: false,
      icon: getOpeningIcon(singleClass),
      label,
      entityIds: activeOpenings.map((item) => item.entityId),
      primaryEntityId: activeOpenings[0].entityId,
    });
  }

  if (activeOccupancy.length > 0) {
    const daPrimary = activeOccupancy.find((item) => item.isDynamicAreas);
    const hasOccupancyOrPresence = activeOccupancy.some(
      (item) =>
        item.isDynamicAreas ||
        item.deviceClass === "occupancy" ||
        item.deviceClass === "presence"
    );
    const primaryItem = daPrimary || activeOccupancy[0];
    chips.push({
      id: "occupancy",
      tone: "primary",
      isPulsing: false,
      icon: hasOccupancyOrPresence ? "mdi:account-check-outline" : "mdi:motion-sensor",
      label: translateLiveStatus(
        hasOccupancyOrPresence ? "occupancy.occupied" : "occupancy.motion",
        language
      ),
      entityIds: activeOccupancy.map((item) => item.entityId),
      primaryEntityId: primaryItem.entityId,
    });
  }

  const sensorsDotTone =
    activeSafety.length > 0
      ? "danger"
      : activeOpenings.length > 0
        ? "orange"
        : activeOccupancy.length > 0
          ? "primary"
          : "";

  const signature =
    chips.length === 0
      ? "none"
      : `${sensorsDotTone}|${chips
          .map((chip) => `${chip.id}:${chip.icon}:${chip.label}:${chip.entityIds.join(",")}`)
          .join(";")}`;

  return { chips, sensorsDotTone, signature };
}
