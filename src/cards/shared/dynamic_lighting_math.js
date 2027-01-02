/**
 * Pure circadian lighting calculation engine mirroring Dynamic Lighting (`circadian.py`) 1:1.
 * Used by `mj-dynamic-lighting-card` for exact 24-hour curve previews across all 5 curve shapes,
 * `time` / `sun` / `hybrid_winter` modes, winter afternoon hold, and sleep mode.
 */

import { kelvinToRgb, safeCallService } from "./ui_helpers.js";

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  } else if (max === gn) {
    h = ((bn - rn) / d + 2) / 6;
  } else {
    h = ((rn - gn) / d + 4) / 6;
  }
  return [h * 360, s, l];
}

function hslToRgb(hDeg, s, l) {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p, q, t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

/**
 * Adapts a circadian Kelvin RGB tuple into contrast-safe accent/tint/border CSS values
 * for both Light mode and Dark mode. Pale daytime Kelvin colors (e.g. 4000 K peach) are
 * deepened and saturated in Light mode so icons, badges, and card borders stay legible
 * on white surfaces while Dark mode preserves the luminous Kelvin glow.
 *
 * @param {number[]} kelvinRgb - `[r, g, b]` tuple in 0..255.
 * @param {boolean} [isDarkMode=true] - Whether the active Home Assistant theme is dark.
 * @returns {{ rgb: number[], accentRgb: string, tintStart: string, tintEnd: string, borderColor: string, iconBg: string, iconColor: string }}
 */
export function resolveDynamicLightingTileTone(kelvinRgb = [255, 200, 130], isDarkMode = true) {
  const safeRgb =
    Array.isArray(kelvinRgb) && kelvinRgb.length === 3
      ? kelvinRgb.map((v) => Math.max(0, Math.min(255, Math.round(Number(v) || 0))))
      : [255, 200, 130];

  if (isDarkMode) {
    const accentRgb = `${safeRgb[0]}, ${safeRgb[1]}, ${safeRgb[2]}`;
    return {
      rgb: safeRgb,
      accentRgb,
      tintStart: `rgba(${accentRgb}, 0.12)`,
      tintEnd: `rgba(${accentRgb}, 0.02)`,
      borderColor: `rgba(${accentRgb}, 0.26)`,
      iconBg: `rgba(${accentRgb}, 0.22)`,
      iconColor: `rgb(${accentRgb})`,
    };
  }

  const [rawH, rawS, rawL] = rgbToHsl(safeRgb[0], safeRgb[1], safeRgb[2]);
  const isCool = safeRgb[2] > safeRgb[0] + 6;
  const targetH = rawS < 0.22 ? (isCool ? 208 : 36) : isCool ? 208 : Math.min(44, Math.max(22, rawH));
  const targetS = rawS < 0.22 ? 0.72 : Math.min(0.88, Math.max(0.74, rawS));
  const targetL = Math.min(0.44, Math.max(0.36, rawL * 0.55));
  const adapted = hslToRgb(targetH, targetS, targetL);
  const accentRgb = `${adapted[0]}, ${adapted[1]}, ${adapted[2]}`;

  return {
    rgb: adapted,
    accentRgb,
    tintStart: `rgba(${accentRgb}, 0.14)`,
    tintEnd: `rgba(${accentRgb}, 0.04)`,
    borderColor: `color-mix(in srgb, rgb(${accentRgb}) 34%, var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.16))))`,
    iconBg: `rgba(${accentRgb}, 0.2)`,
    iconColor: `rgb(${accentRgb})`,
  };
}

export const CURVE_SHAPES = ["sinusoidal", "sigmoid", "linear", "logarithmic", "quintic"];
export const CALCULATION_MODES = ["time", "hybrid_winter", "sun"];

// Match circadian.py winter hold constants (in minutes)
const WINTER_RAMP_START_OFFSET_MIN = 420; // 7 hours before hold_until
const WINTER_RAMP_END_OFFSET_MIN = 300; // 5 hours before hold_until
const WINTER_RAMP_DURATION_MIN = 120; // 2-hour smooth ramp
const WINTER_DECAY_DURATION_MIN = 150; // 2.5-hour smooth wind-down

export const SEASON_DAY_OF_YEAR = {
  summer: 172, // June 21
  equinox: 80, // March 21
  winter: 355, // December 21
};

/**
 * Parses an HH:MM or HH:MM:SS time string into minutes since midnight [0, 1440).
 *
 * @param {string|null|undefined} rawTime
 * @param {number} fallbackMinutes
 * @returns {number}
 */
export function parseTimeToMinutes(rawTime, fallbackMinutes = 0) {
  if (!rawTime || typeof rawTime !== "string") {
    return fallbackMinutes;
  }
  const parts = rawTime.trim().split(":");
  if (parts.length < 2) {
    return fallbackMinutes;
  }
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  const seconds = parts.length >= 3 ? Number(parts[2]) : 0;
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return fallbackMinutes;
  }
  const total = (((hours % 24) + 24) % 24) * 60 + (((minutes % 60) + 60) % 60) + (Number.isFinite(seconds) ? seconds / 60 : 0);
  return Math.max(0, Math.min(1440, total));
}

/**
 * Formats a minute-of-day [0..1440] into HH:MM.
 *
 * @param {number} minuteOfDay
 * @returns {string}
 */
export function formatMinuteOfDay(minuteOfDay) {
  const clamped = Math.max(0, Math.min(1440, Math.round(minuteOfDay)));
  if (clamped === 1440) {
    return "24:00";
  }
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/**
 * Returns day-of-year (1..366) for a local Date.
 *
 * @param {Date} date
 * @returns {number}
 */
export function getDayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start + (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60000;
  return Math.max(1, Math.min(366, Math.floor(diff / 86400000)));
}

/**
 * Applies the selected Dynamic Lighting curve shape to linear progress in [0, 1].
 * Mirrors `circadian.py:apply_curve` identically.
 *
 * @param {number} progress
 * @param {string} curveShape
 * @returns {number}
 */
export function applyCurve(progress, curveShape = "sinusoidal") {
  const p = Math.max(0, Math.min(1, Number(progress) || 0));
  if (curveShape === "linear") {
    return p;
  }
  if (curveShape === "sigmoid") {
    return p * p * (3 - 2 * p);
  }
  if (curveShape === "logarithmic") {
    return Math.log(1 + 9 * p) / Math.log(10);
  }
  if (curveShape === "quintic") {
    return 6 * Math.pow(p, 5) - 15 * Math.pow(p, 4) + 10 * Math.pow(p, 3);
  }
  return (1 - Math.cos(p * Math.PI)) / 2;
}

/**
 * Computes approximate local solar elevation in degrees at `minuteOfDay` for a latitude and day-of-year.
 * Assumes local solar noon near 12:30 (reasonable visual match for Central/Northern Europe & general use).
 *
 * @param {number} minuteOfDay
 * @param {number} [latitudeDeg=55.68]
 * @param {number} [dayOfYear=80]
 * @returns {number}
 */
export function computeSolarElevationAtMinute(minuteOfDay, latitudeDeg = 55.68, dayOfYear = 80) {
  const latRad = (Math.max(-85, Math.min(85, Number(latitudeDeg) || 55.68)) * Math.PI) / 180;
  const declinationDeg = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const decRad = (declinationDeg * Math.PI) / 180;
  const solarNoonMin = 12.5 * 60;
  const hourAngleDeg = ((minuteOfDay - solarNoonMin) / 60) * 15;
  const hourAngleRad = (hourAngleDeg * Math.PI) / 180;
  const sinAlt =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(hourAngleRad);
  const clampedSin = Math.max(-1, Math.min(1, sinAlt));
  return (Math.asin(clampedSin) * 180) / Math.PI;
}

/**
 * Computes linear circadian progress [0, 1] for `time` mode at `minuteOfDay`.
 * Mirrors `circadian.py:_calculate_time_progress` including overnight evening wind-down.
 *
 * @param {number} minuteOfDay
 * @param {Object} params
 * @returns {number}
 */
export function calculateTimeProgressAtMinute(minuteOfDay, params) {
  const morning = parseTimeToMinutes(params.timeMorningStart, 6 * 60);
  const peakStart = parseTimeToMinutes(params.timePeakStart, 7 * 60 + 30);
  const peakEnd = parseTimeToMinutes(params.timePeakEnd, 20 * 60);
  const eveningRaw = parseTimeToMinutes(params.timeEveningEnd, 22 * 60 + 30);
  const isOvernightEvening = eveningRaw < peakEnd;

  if (isOvernightEvening && minuteOfDay < eveningRaw) {
    const decayStart = peakEnd - 1440;
    const decaySpan = Math.max(eveningRaw - decayStart, 0.01);
    return 1 - (minuteOfDay - decayStart) / decaySpan;
  }

  if (minuteOfDay < morning) {
    return 0;
  }
  if (minuteOfDay < peakStart) {
    const riseSpan = Math.max(peakStart - morning, 0.01);
    return (minuteOfDay - morning) / riseSpan;
  }
  if (minuteOfDay <= peakEnd) {
    return 1;
  }

  const evening = isOvernightEvening ? eveningRaw + 1440 : eveningRaw;
  if (minuteOfDay <= evening) {
    const decaySpan = Math.max(evening - peakEnd, 0.01);
    return 1 - (minuteOfDay - peakEnd) / decaySpan;
  }
  return 0;
}

/**
 * Computes linear circadian progress [0, 1] for `sun` and `hybrid_winter` modes.
 * Mirrors `circadian.py:_calculate_sun_progress`.
 *
 * @param {number} minuteOfDay
 * @param {number} sunElevation
 * @param {boolean} winterHoldActive
 * @param {Object} params
 * @returns {number}
 */
export function calculateSunProgressAtMinute(minuteOfDay, sunElevation, winterHoldActive, params) {
  const minElev = Number.isFinite(Number(params.minElevation)) ? Number(params.minElevation) : -6;
  const maxElev = Number.isFinite(Number(params.maxElevation)) ? Number(params.maxElevation) : 45;
  const clamped = Math.max(minElev, Math.min(maxElev, Number(sunElevation) || 0));
  const span = Math.max(maxElev - minElev, 0.01);
  const sunProgress = (clamped - minElev) / span;

  if (params.mode === "hybrid_winter" || (params.mode === "sun" && winterHoldActive)) {
    const holdUntil = parseTimeToMinutes(params.winterHoldUntil, 17 * 60 + 30);
    const rampStart = holdUntil - WINTER_RAMP_START_OFFSET_MIN;
    const rampEnd = holdUntil - WINTER_RAMP_END_OFFSET_MIN;
    const decayEnd = holdUntil + WINTER_DECAY_DURATION_MIN;

    if (minuteOfDay < rampStart) {
      return sunProgress;
    }
    if (minuteOfDay < rampEnd) {
      const rampProgress = (minuteOfDay - rampStart) / WINTER_RAMP_DURATION_MIN;
      return Math.max(sunProgress, rampProgress);
    }
    if (minuteOfDay <= holdUntil) {
      return 1;
    }
    if (minuteOfDay < decayEnd) {
      const decayFactor = 1 - (minuteOfDay - holdUntil) / WINTER_DECAY_DURATION_MIN;
      const blended = sunProgress + decayFactor * (1 - sunProgress);
      return Math.max(sunProgress, blended);
    }
    return sunProgress;
  }

  return sunProgress;
}

/**
 * Evaluates Kelvin, brightness, progress factor, and RGB preview at a given minute of the day.
 *
 * @param {number} minuteOfDay
 * @param {Object} params
 * @param {Object} [opts={}]
 * @returns {{ minute: number, kelvin: number, brightnessPct: number, progressFactor: number, elevationDeg: number, rgb: number[] }}
 */
export function evaluateCircadianAtMinute(
  minuteOfDay,
  params,
  { curveOverride = null, latitudeDeg = 55.68, dayOfYear = 80, winterHoldActive = false } = {}
) {
  const mode = params.mode || "time";
  const curve = curveOverride || params.curve || "sinusoidal";
  const minKelvin = Number.isFinite(Number(params.minKelvin)) ? Number(params.minKelvin) : 2200;
  const maxKelvin = Number.isFinite(Number(params.maxKelvin)) ? Number(params.maxKelvin) : 4000;
  const minBri = Number.isFinite(Number(params.minBrightnessPct)) ? Number(params.minBrightnessPct) : 10;
  const maxBri = Number.isFinite(Number(params.maxBrightnessPct)) ? Number(params.maxBrightnessPct) : 100;

  const elevationDeg = computeSolarElevationAtMinute(minuteOfDay, latitudeDeg, dayOfYear);
  const rawProgress =
    mode === "time"
      ? calculateTimeProgressAtMinute(minuteOfDay, params)
      : calculateSunProgressAtMinute(minuteOfDay, elevationDeg, winterHoldActive, params);

  const clamped = Math.max(0, Math.min(1, rawProgress));
  const factor = applyCurve(clamped, curve);
  const kelvin = Math.round(minKelvin + factor * (maxKelvin - minKelvin));
  const brightnessPct = Math.max(1, Math.min(100, Math.round(minBri + factor * (maxBri - minBri))));

  return {
    minute: minuteOfDay,
    kelvin,
    brightnessPct,
    progressFactor: factor,
    elevationDeg: Math.round(elevationDeg * 10) / 10,
    rgb: kelvinToRgb(kelvin),
  };
}

/**
 * Samples a complete 24-hour circadian curve (`00:00` to `24:00`) at fixed minute increments.
 *
 * @param {Object} params
 * @param {Object} [opts={}]
 * @returns {Array<Object>}
 */
export function sampleCircadianDay(params, opts = {}) {
  const stepMinutes = Math.max(5, Math.min(60, Number(opts.stepMinutes) || 10));
  const points = [];
  for (let minute = 0; minute <= 1440; minute += stepMinutes) {
    points.push(evaluateCircadianAtMinute(minute, params, opts));
  }
  return points;
}

/**
 * Reads live Dynamic Lighting profile parameters directly from Home Assistant state objects.
 *
 * @param {Object} hass
 * @param {Object|null} profile - Profile descriptor from `discoverDynamicLighting()`.
 * @returns {Object} Normalized circadian parameter bundle + live readings.
 */
export function extractProfileParamsFromHass(hass, profile) {
  const byKey = new Map();
  for (const item of profile?.configEntities || []) {
    if (item?.translationKey && item?.entityId) {
      byKey.set(item.translationKey, item.entityId);
    }
  }

  const readState = (entityId) => {
    if (!entityId) return null;
    const st = hass?.states?.[entityId];
    if (!st || st.state === "unknown" || st.state === "unavailable") {
      return null;
    }
    return st.state;
  };

  const readNumber = (key, fallback) => {
    const raw = readState(byKey.get(key));
    const parsed = raw !== null ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const readString = (key, fallback) => {
    const raw = readState(byKey.get(key));
    return raw !== null ? String(raw) : fallback;
  };

  const colorTempState = profile?.colorTempSensor ? hass?.states?.[profile.colorTempSensor] : null;
  const brightnessState = profile?.brightnessSensor ? hass?.states?.[profile.brightnessSensor] : null;
  const progressState = profile?.circadianProgressSensor
    ? hass?.states?.[profile.circadianProgressSensor]
    : null;
  const sleepSwitchState = profile?.sleepModeSwitch ? hass?.states?.[profile.sleepModeSwitch] : null;
  const pausedState = profile?.pausedBinarySensor ? hass?.states?.[profile.pausedBinarySensor] : null;

  const liveKelvinRaw = Number(
    colorTempState?.attributes?.exact_kelvin ?? colorTempState?.state ?? NaN
  );
  const liveBriRaw = Number(brightnessState?.state ?? NaN);
  const liveProgressRaw = Number(progressState?.state ?? NaN);
  const isSleepActive =
    sleepSwitchState?.state === "on" || Boolean(colorTempState?.attributes?.sleep_mode);
  const isSleepRgb = Boolean(colorTempState?.attributes?.sleep_rgb_active);
  const rawSleepRgb = colorTempState?.attributes?.sleep_rgb_color;
  const sleepRgbColor =
    Array.isArray(rawSleepRgb) && rawSleepRgb.length >= 3
      ? [Number(rawSleepRgb[0]) || 255, Number(rawSleepRgb[1]) || 0, Number(rawSleepRgb[2]) || 0]
      : [255, 0, 0];

  const mode = readString("calculation_mode", "time");
  const curve = readString("curve_shape", "sinusoidal");
  const minKelvin = readNumber("min_kelvin", 2200);
  const maxKelvin = readNumber("max_kelvin", 4000);
  const minBrightnessPct = readNumber("min_brightness_pct", 10);
  const maxBrightnessPct = readNumber("max_brightness_pct", 100);
  const sleepKelvin = readNumber("sleep_kelvin", 1800);
  const sleepBrightnessPct = readNumber("sleep_brightness_pct", 5);
  const timeMorningStart = readString("time_morning_start", "06:00:00");
  const timePeakStart = readString("time_peak_start", "07:30:00");
  const timePeakEnd = readString("time_peak_end", "20:00:00");
  const timeEveningEnd = readString("time_evening_end", "22:30:00");
  const winterHoldUntil = readString("winter_hold_until", "17:30:00");

  const latitudeDeg = Number.isFinite(Number(hass?.config?.latitude))
    ? Number(hass.config.latitude)
    : 55.68;

  return {
    name: profile?.name || "Dynamic Lighting",
    mode: CALCULATION_MODES.includes(mode) ? mode : "time",
    curve: CURVE_SHAPES.includes(curve) ? curve : "sinusoidal",
    minKelvin,
    maxKelvin: Math.max(minKelvin + 50, maxKelvin),
    minBrightnessPct,
    maxBrightnessPct: Math.max(minBrightnessPct, maxBrightnessPct),
    sleepKelvin,
    sleepBrightnessPct,
    sleepRgbColor,
    timeMorningStart,
    timePeakStart,
    timePeakEnd,
    timeEveningEnd,
    winterHoldUntil,
    minElevation: -6,
    maxElevation: 45,
    latitudeDeg,
    isSleepActive,
    isSleepRgb,
    isPaused: pausedState?.state === "on",
    liveKelvin: Number.isFinite(liveKelvinRaw) ? Math.round(liveKelvinRaw) : null,
    liveBrightnessPct: Number.isFinite(liveBriRaw) ? Math.round(liveBriRaw) : null,
    liveProgressPct: Number.isFinite(liveProgressRaw) ? Math.round(liveProgressRaw) : null,
  };
}

/**
 * Resolves the list of lights currently locked by manual overrides on a Dynamic Lighting profile
 * from `manual_overrides` sensor's `attributes.overrides` (`{ [entity_id]: { brightness, color } }`).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object|null} profile - Discovered Dynamic Lighting profile descriptor.
 * @returns {Array<{
 *   entityId: string,
 *   name: string,
 *   areaName: string,
 *   icon: string,
 *   isOn: boolean,
 *   brightness: boolean,
 *   color: boolean,
 *   reasonKey: "both" | "brightness" | "color"
 * }>}
 */
export function resolveDynamicLightingManualOverrides(hass, profile) {
  const sensorId = profile?.manualOverridesSensor;
  const sensorState = sensorId ? hass?.states?.[sensorId] : null;
  const rawOverrides = sensorState?.attributes?.overrides;
  if (!rawOverrides || typeof rawOverrides !== "object") {
    return [];
  }

  const entries = [];
  for (const [entityId, rawFlags] of Object.entries(rawOverrides)) {
    if (!entityId || typeof entityId !== "string") {
      continue;
    }
    const flags = rawFlags && typeof rawFlags === "object" ? rawFlags : {};
    const brightness = Boolean(flags.brightness);
    const color = Boolean(flags.color);
    const reasonKey =
      brightness && color ? "both" : color && !brightness ? "color" : "brightness";
    const stateObj = hass?.states?.[entityId];
    const entityReg = hass?.entities?.[entityId];
    const deviceReg = entityReg?.device_id ? hass?.devices?.[entityReg.device_id] : null;
    const areaId = entityReg?.area_id || deviceReg?.area_id || "";
    const areaName = areaId ? String(hass?.areas?.[areaId]?.name || "").trim() : "";
    const fallbackName = entityId.replace(/^light\./, "").replace(/_/g, " ");
    const name = String(
      stateObj?.attributes?.friendly_name ||
        entityReg?.name ||
        entityReg?.original_name ||
        fallbackName
    ).trim();
    const icon = String(stateObj?.attributes?.icon || "mdi:lightbulb").trim();

    entries.push({
      entityId,
      name,
      areaName,
      icon,
      isOn: stateObj?.state === "on",
      brightness,
      color,
      reasonKey,
    });
  }

  entries.sort((a, b) => a.name.localeCompare(b.name));
  return entries;
}

/**
 * Builds a deterministic render-cache signature for a profile's manual overrides map
 * so UI surfaces re-render whenever any individual light's override status changes.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object|null} profile - Discovered Dynamic Lighting profile descriptor.
 * @returns {string}
 */
export function buildManualOverridesSignature(hass, profile) {
  const sensorId = profile?.manualOverridesSensor;
  const sensorState = sensorId ? hass?.states?.[sensorId] : null;
  if (!sensorState) {
    return "";
  }
  const rawOverrides = sensorState.attributes?.overrides;
  if (!rawOverrides || typeof rawOverrides !== "object") {
    return String(sensorState.state ?? "");
  }
  const details = Object.keys(rawOverrides)
    .sort()
    .map((eid) => {
      const f = rawOverrides[eid] || {};
      const st = hass?.states?.[eid]?.state || "";
      return `${eid}:${f.brightness ? "b" : ""}${f.color ? "c" : ""}:${st}`;
    })
    .join(",");
  return `${sensorState.state ?? ""}|${details}`;
}

/**
 * Resets manual control for one or more specific lights (via `dynamic_lighting.reset_manual_control`),
 * or resets all manual overrides on a profile (via `resetOverridesButton` or service fallback).
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Object} options - Target specification.
 * @param {Array<string>} [options.entityIds] - Specific `light.*` entity IDs to reset.
 * @param {string} [options.resetButtonEntityId] - Profile `button.*` entity for resetting all overrides.
 * @param {boolean} [options.applyAfterReset=true] - Immediately re-apply circadian targets after reset.
 * @returns {Promise<boolean>}
 */
export async function resetDynamicLightingManualOverride(
  hass,
  { entityIds = null, resetButtonEntityId = "", applyAfterReset = true } = {}
) {
  if (!hass) {
    return false;
  }
  const cleanIds = Array.isArray(entityIds)
    ? entityIds.map((id) => String(id || "").trim()).filter(Boolean)
    : [];
  if (cleanIds.length > 0) {
    return safeCallService(hass, "dynamic_lighting", "reset_manual_control", {
      entity_id: cleanIds,
      apply_after_reset: Boolean(applyAfterReset),
    });
  }
  if (resetButtonEntityId) {
    return safeCallService(hass, "button", "press", {
      entity_id: resetButtonEntityId,
    });
  }
  return false;
}
