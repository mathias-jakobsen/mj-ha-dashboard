/**
 * MJ Weather Card
 * Native Home Assistant-styled weather, forecast, sun arc, and astronomical moon card.
 * - Supports mode: "compact" (for #weather popup) and mode: "full" (2-column responsive Weather view).
 * - Multi-location switcher: automatically prioritizes the logged-in user's dynamic weather location
 *   followed by static locations, with per-location weather warning pairing and alert indicators.
 * - Live hourly & daily forecasts via weather.get_forecasts WebSocket service (location-aware cache).
 * - Interactive Sun path SVG arc driven by sun.sun (daylight length, countdown, dawn/rise/noon/set/dusk, elevation).
 * - Accurate Moon phase SVG + Jean Meeus (Ch. 49) exact local date & time for next Full Moon & New Moon,
 *   paired with Home Assistant's official Moon integration entity when installed.
 * - 100% generic: zero hardcoded entity IDs, floor names, or external dependencies; full EN/DA i18n.
 */

import {
  buildWeatherAlertFingerprint,
  markAttentionSeen,
} from "../strategy/helpers/attention_seen.js";
import {
  buildWindyRadarEmbedUrl,
  collectHomeRelevantWeatherAlerts,
  consumeWeatherLocationHandoff,
  discoverWeatherLocations,
  expireWeatherLocationHandoffSoon,
  getAlertIcon,
  getAlertLevelStyle,
  getWeatherDeviceChain,
  resolveLocationContextLabel,
  setWeatherLocationHandoff,
} from "../strategy/helpers/weather.js";
import {
  getCardEnterCss,
  getImageFadeCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
  getSkeletonCss,
} from "./shared/card_styles.js";
import {
  attachMouseDragScroll,
  attachStripOverflowFade,
  bindFadeImages,
  escapeHtml,
  openMoreInfo,
  resolveCardLanguage as resolveLanguage,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Weather",
    "card.description": "Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.",
    "editor.entity": "Weather entity (optional, auto-discovered)",
    "editor.mode": "Display mode",
    "weather.empty": "No weather entity found.",
    "weather.feels_like": "Feels like {temp}",
    "weather.high_low": "H: {high} · L: {low}",
    "weather.now": "Now",
    "weather.today": "Today",
    "weather.hourly": "Hourly forecast",
    "weather.scroll_left": "Scroll earlier",
    "weather.scroll_right": "Scroll later",
    "weather.daily": "7-day forecast",
    "weather.loading_forecast": "Loading forecast...",
    "weather.no_forecast": "Forecast unavailable",
    "weather.details": "Conditions",
    "weather.wind": "Wind",
    "weather.gust": "Gusts {value}",
    "weather.humidity": "Humidity",
    "weather.dew_point": "Dew point {value}",
    "weather.pressure": "Pressure",
    "weather.clouds": "Cloud cover",
    "weather.uv": "UV index",
    "weather.visibility": "Visibility",
    "weather.precipitation": "Precipitation",
    "weather.feels_like_label": "Feels like",
    "weather.measured_outside": "Measured outside",
    "weather.alert_title": "Weather alert",
    "weather.my_location": "My location",
    "weather.alert_level_yellow": "Yellow warning",
    "weather.alert_level_orange": "Orange warning",
    "weather.alert_level_red": "Red warning",
    "weather.alert_impacts": "Possible impacts",
    "weather.alert_instruction": "Recommended action",
    "weather.alert_details": "Sensor details",
    "weather.alert_until": "Until {time}",
    "weather.tomorrow": "Tomorrow",
    "weather.refresh": "Refresh weather",
    "weather.radar": "Rain radar",
    "weather.radar_forecast": "Forecast",
    "weather.radar_live_mode": "Radar",
    "weather.radar_open": "Open Windy",
    "weather.radar_live": "Live",
    "scale.uv_low": "Low",
    "scale.uv_moderate": "Moderate",
    "scale.uv_high": "High",
    "scale.uv_very_high": "Very high",
    "scale.uv_extreme": "Extreme",
    "scale.pressure_low": "Low",
    "scale.pressure_normal": "Normal",
    "scale.pressure_high": "High",
    "scale.clouds_clear": "Clear",
    "scale.clouds_few": "Mostly clear",
    "scale.clouds_partly": "Partly cloudy",
    "scale.clouds_overcast": "Overcast",
    "scale.wind_calm": "Calm",
    "scale.wind_light": "Light breeze",
    "scale.wind_gentle": "Gentle breeze",
    "scale.wind_moderate": "Moderate wind",
    "scale.wind_fresh": "Fresh wind",
    "scale.wind_strong": "Strong wind",
    "scale.wind_gale": "Gale",
    "scale.rain_chance": "{percent}% chance",
    "sun.title": "Sun",
    "sun.daylight": "Daylight",
    "sun.elevation": "Elevation",
    "sun.azimuth": "Azimuth",
    "sun.dawn": "Dawn",
    "sun.sunrise": "Sunrise",
    "sun.noon": "Solar noon",
    "sun.sunset": "Sunset",
    "sun.dusk": "Dusk",
    "sun.until_sunset": "Sunset in {duration}",
    "sun.until_sunrise": "Sunrise in {duration}",
    "sun.above_horizon": "Above horizon",
    "sun.below_horizon": "Below horizon",
    "sun.midnight_sun": "Midnight sun",
    "sun.polar_night": "Polar night",
    "moon.title": "Moon",
    "moon.illumination": "{percent}% lit",
    "moon.age": "Day {days} of 29.5",
    "moon.next_full": "Next full moon",
    "moon.next_new": "Next new moon",
    "moon.in_days": "in {days} d",
    "moon.tomorrow": "tomorrow",
    "moon.today": "today",
    "moon.phase.new_moon": "New moon",
    "moon.phase.waxing_crescent": "Waxing crescent",
    "moon.phase.first_quarter": "First quarter",
    "moon.phase.waxing_gibbous": "Waxing gibbous",
    "moon.phase.full_moon": "Full moon",
    "moon.phase.waning_gibbous": "Waning gibbous",
    "moon.phase.last_quarter": "Last quarter",
    "moon.phase.waning_crescent": "Waning crescent",
    "cond.clear-night": "Clear night",
    "cond.cloudy": "Cloudy",
    "cond.exceptional": "Exceptional",
    "cond.fog": "Fog",
    "cond.hail": "Hail",
    "cond.lightning": "Lightning",
    "cond.lightning-rainy": "Thunderstorm",
    "cond.partlycloudy": "Partly cloudy",
    "cond.pouring": "Heavy rain",
    "cond.rainy": "Rainy",
    "cond.snowy": "Snowy",
    "cond.snowy-rainy": "Sleet",
    "cond.sunny": "Sunny",
    "cond.windy": "Windy",
    "cond.windy-variant": "Windy & cloudy",
  },
  da: {
    "card.name": "MJ Vejr",
    "card.description": "Vejroversigt i native stil med timekurve, 7-dages temperatur-bars, solbue og præcise månefaser.",
    "editor.entity": "Vejrentitet (valgfri, findes automatisk)",
    "editor.mode": "Visningstilstand",
    "weather.empty": "Ingen vejrentitet fundet.",
    "weather.feels_like": "Føles som {temp}",
    "weather.high_low": "H: {high} · L: {low}",
    "weather.now": "Nu",
    "weather.today": "I dag",
    "weather.hourly": "Time for time",
    "weather.scroll_left": "Rul tilbage",
    "weather.scroll_right": "Rul frem",
    "weather.daily": "7-dages prognose",
    "weather.loading_forecast": "Henter prognose...",
    "weather.no_forecast": "Prognose ikke tilgængelig",
    "weather.details": "Vejrforhold",
    "weather.wind": "Vind",
    "weather.gust": "Vindstød {value}",
    "weather.humidity": "Luftfugtighed",
    "weather.dew_point": "Dugpunkt {value}",
    "weather.pressure": "Lufttryk",
    "weather.clouds": "Skydække",
    "weather.uv": "UV-indeks",
    "weather.visibility": "Sigtbarhed",
    "weather.precipitation": "Nedbør",
    "weather.feels_like_label": "Føles som",
    "weather.measured_outside": "Målt udendørs",
    "weather.alert_title": "Vejrvarsel",
    "weather.my_location": "Min position",
    "weather.alert_level_yellow": "Gult varsel",
    "weather.alert_level_orange": "Orange varsel",
    "weather.alert_level_red": "Rødt varsel",
    "weather.alert_impacts": "Mulige konsekvenser",
    "weather.alert_instruction": "Anbefalet handling",
    "weather.alert_details": "Sensordetaljer",
    "weather.alert_until": "Indtil {time}",
    "weather.tomorrow": "I morgen",
    "weather.refresh": "Opdater vejr",
    "weather.radar": "Regnradar",
    "weather.radar_forecast": "Prognose",
    "weather.radar_live_mode": "Radar",
    "weather.radar_open": "Åbn Windy",
    "weather.radar_live": "Live",
    "scale.uv_low": "Lav",
    "scale.uv_moderate": "Moderat",
    "scale.uv_high": "Høj",
    "scale.uv_very_high": "Meget høj",
    "scale.uv_extreme": "Ekstrem",
    "scale.pressure_low": "Lavt",
    "scale.pressure_normal": "Normalt",
    "scale.pressure_high": "Højt",
    "scale.clouds_clear": "Klart",
    "scale.clouds_few": "Let skyet",
    "scale.clouds_partly": "Delvist skyet",
    "scale.clouds_overcast": "Overskyet",
    "scale.wind_calm": "Stille",
    "scale.wind_light": "Svag vind",
    "scale.wind_gentle": "Let vind",
    "scale.wind_moderate": "Jævn vind",
    "scale.wind_fresh": "Frisk vind",
    "scale.wind_strong": "Hård vind",
    "scale.wind_gale": "Kuling",
    "scale.rain_chance": "{percent}% risiko",
    "sun.title": "Sol",
    "sun.daylight": "Dagslys",
    "sun.elevation": "Solhøjde",
    "sun.azimuth": "Retning",
    "sun.dawn": "Daggry",
    "sun.sunrise": "Solopgang",
    "sun.noon": "Middag",
    "sun.sunset": "Solnedgang",
    "sun.dusk": "Skumring",
    "sun.until_sunset": "Solnedgang om {duration}",
    "sun.until_sunrise": "Solopgang om {duration}",
    "sun.above_horizon": "Over horisonten",
    "sun.below_horizon": "Under horisonten",
    "sun.midnight_sun": "Midnatssol",
    "sun.polar_night": "Polarnat",
    "moon.title": "Måne",
    "moon.illumination": "{percent}% belyst",
    "moon.age": "Dag {days} af 29,5",
    "moon.next_full": "Næste fuldmåne",
    "moon.next_new": "Næste nymåne",
    "moon.in_days": "om {days} d",
    "moon.tomorrow": "i morgen",
    "moon.today": "i dag",
    "moon.phase.new_moon": "Nymåne",
    "moon.phase.waxing_crescent": "Tiltagende måne",
    "moon.phase.first_quarter": "Første kvarter",
    "moon.phase.waxing_gibbous": "Tiltagende gibbøs",
    "moon.phase.full_moon": "Fuldmåne",
    "moon.phase.waning_gibbous": "Aftagende gibbøs",
    "moon.phase.last_quarter": "Sidste kvarter",
    "moon.phase.waning_crescent": "Aftagende måne",
    "cond.clear-night": "Klar nat",
    "cond.cloudy": "Overskyet",
    "cond.exceptional": "Usædvanligt",
    "cond.fog": "Tåge",
    "cond.hail": "Hagl",
    "cond.lightning": "Lyn",
    "cond.lightning-rainy": "Tordenvejr",
    "cond.partlycloudy": "Delvist skyet",
    "cond.pouring": "Skybrud",
    "cond.rainy": "Regn",
    "cond.snowy": "Sne",
    "cond.snowy-rainy": "Slud",
    "cond.sunny": "Solskin",
    "cond.windy": "Blæsende",
    "cond.windy-variant": "Blæsende & skyet",
  },
};

const CONDITION_ICONS = {
  "clear-night": "mdi:weather-night",
  cloudy: "mdi:weather-cloudy",
  exceptional: "mdi:alert-circle-outline",
  fog: "mdi:weather-fog",
  hail: "mdi:weather-hail",
  lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy",
  partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring",
  rainy: "mdi:weather-rainy",
  snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy",
  sunny: "mdi:weather-sunny",
  windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

const CONDITION_ACCENTS = {
  sunny: { fg: "#ffb300", tint: "rgba(255, 179, 0, 0.16)", border: "rgba(255, 179, 0, 0.28)" },
  partlycloudy: { fg: "#42a5f5", tint: "rgba(66, 165, 245, 0.14)", border: "rgba(66, 165, 245, 0.26)" },
  cloudy: { fg: "#90a4ae", tint: "rgba(144, 164, 174, 0.14)", border: "rgba(144, 164, 174, 0.24)" },
  fog: { fg: "#90a4ae", tint: "rgba(144, 164, 174, 0.14)", border: "rgba(144, 164, 174, 0.24)" },
  rainy: { fg: "#29b6f6", tint: "rgba(41, 182, 246, 0.16)", border: "rgba(41, 182, 246, 0.28)" },
  pouring: { fg: "#1e88e5", tint: "rgba(30, 136, 229, 0.18)", border: "rgba(30, 136, 229, 0.3)" },
  "lightning-rainy": { fg: "#7e57c2", tint: "rgba(126, 87, 194, 0.18)", border: "rgba(126, 87, 194, 0.3)" },
  lightning: { fg: "#ab47bc", tint: "rgba(171, 71, 188, 0.16)", border: "rgba(171, 71, 188, 0.28)" },
  snowy: { fg: "#4fc3f7", tint: "rgba(79, 195, 247, 0.16)", border: "rgba(79, 195, 247, 0.28)" },
  "snowy-rainy": { fg: "#4fc3f7", tint: "rgba(79, 195, 247, 0.16)", border: "rgba(79, 195, 247, 0.28)" },
  hail: { fg: "#4fc3f7", tint: "rgba(79, 195, 247, 0.16)", border: "rgba(79, 195, 247, 0.28)" },
  "clear-night": { fg: "#5c6bc0", tint: "rgba(92, 107, 192, 0.18)", border: "rgba(92, 107, 192, 0.3)" },
  windy: { fg: "#26a69a", tint: "rgba(38, 166, 154, 0.15)", border: "rgba(38, 166, 154, 0.26)" },
  "windy-variant": { fg: "#26a69a", tint: "rgba(38, 166, 154, 0.15)", border: "rgba(38, 166, 154, 0.26)" },
};

const COMPASS_EN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const COMPASS_DA = ["N", "NØ", "Ø", "SØ", "S", "SV", "V", "NV"];

const OUTDOOR_KEYWORDS = [
  "outside",
  "outdoor",
  "garden",
  "yard",
  "backyard",
  "patio",
  "balcony",
  "terrace",
  "driveway",
  "exterior",
  "ude",
  "udendørs",
  "have",
  "terrasse",
  "altan",
  "indkørsel",
];

const WEATHER_ONLY_DEVICE_CLASSES = new Set([
  "wind_speed",
  "wind_direction",
  "precipitation",
  "precipitation_intensity",
  "atmospheric_pressure",
  "irradiance",
]);

const SYNODIC_MONTH_DAYS = 29.530588861;
const FORECAST_CACHE = new Map();
const FORECAST_PREFETCH_IN_FLIGHT = new Set();
const FORECAST_TTL_MS = 10 * 60 * 1000;
const FORECAST_EMPTY_RETRY_TTL_MS = 10 * 1000;
const FORECAST_CACHE_MAX_ENTRIES = 20;

function translate(translationKey, language = "en", replacements = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let result = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [tokenKey, tokenValue] of Object.entries(replacements)) {
    result = result.replaceAll(`{${tokenKey}}`, String(tokenValue));
  }
  return result;
}

function formatTemp(value, unit = "°C", decimals = 0) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return "";
  }
  const rounded = decimals > 0 ? numeric.toFixed(decimals) : String(Math.round(numeric));
  return `${rounded}${unit === "°C" || unit === "°F" ? "°" : ` ${unit}`}`;
}

function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

function formatTimeZoneShort(dateValue, timeZone, language) {
  if (!timeZone || !dateValue || Number.isNaN(dateValue.getTime())) {
    return "";
  }
  const browserTimeZone = getBrowserTimeZone();
  if (browserTimeZone && browserTimeZone === timeZone) {
    return "";
  }
  try {
    const locale = language === "da" ? "da-DK" : "en-GB";
    const parts = new Intl.DateTimeFormat(locale, {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(dateValue);
    return parts.find((part) => part.type === "timeZoneName")?.value || "";
  } catch {
    return "";
  }
}

function formatTimeHHMM(dateValue, timeZone = null) {
  if (!dateValue || Number.isNaN(dateValue.getTime())) {
    return "--:--";
  }
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone,
      }).formatToParts(dateValue);
      const hourPart = parts.find((part) => part.type === "hour")?.value;
      const minutePart = parts.find((part) => part.type === "minute")?.value;
      if (hourPart && minutePart) {
        return `${hourPart.padStart(2, "0")}:${minutePart.padStart(2, "0")}`;
      }
    } catch {
      // Fall back to local browser time if the timezone identifier is unsupported.
    }
  }
  const hh = String(dateValue.getHours()).padStart(2, "0");
  const mm = String(dateValue.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function formatDurationMinutes(totalMinutes, language) {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  const hUnit = language === "da" ? "t" : "h";
  if (hours <= 0) {
    return `${mins}m`;
  }
  return `${hours}${hUnit} ${String(mins).padStart(2, "0")}m`;
}

function formatCompassDirection(bearingDegrees, language) {
  const numeric = Number(bearingDegrees);
  if (Number.isNaN(numeric)) {
    return "";
  }
  const normalized = ((numeric % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return (language === "da" ? COMPASS_DA : COMPASS_EN)[index];
}

function windSpeedToKmh(windSpeedValue, windUnit) {
  const numeric = Number(windSpeedValue);
  if (Number.isNaN(numeric)) {
    return 0;
  }
  const unitLower = String(windUnit || "km/h").toLowerCase();
  if (unitLower === "m/s") return numeric * 3.6;
  if (unitLower === "mph") return numeric * 1.60934;
  if (unitLower === "kn" || unitLower === "kt") return numeric * 1.852;
  return numeric;
}

function describeWindBeaufort(windSpeedValue, windUnit, language) {
  const kmh = windSpeedToKmh(windSpeedValue, windUnit);
  if (kmh < 2) return translate("scale.wind_calm", language);
  if (kmh < 12) return translate("scale.wind_light", language);
  if (kmh < 20) return translate("scale.wind_gentle", language);
  if (kmh < 29) return translate("scale.wind_moderate", language);
  if (kmh < 39) return translate("scale.wind_fresh", language);
  if (kmh < 50) return translate("scale.wind_strong", language);
  return translate("scale.wind_gale", language);
}

function describeUvIndex(uvValue, language) {
  const uv = Number(uvValue);
  if (Number.isNaN(uv) || uv < 3) {
    return { label: translate("scale.uv_low", language), color: "#66bb6a" };
  }
  if (uv < 6) {
    return { label: translate("scale.uv_moderate", language), color: "#ffb300" };
  }
  if (uv < 8) {
    return { label: translate("scale.uv_high", language), color: "#ff9800" };
  }
  if (uv < 11) {
    return { label: translate("scale.uv_very_high", language), color: "#f44336" };
  }
  return { label: translate("scale.uv_extreme", language), color: "#ab47bc" };
}

function describePressure(pressureValue, pressureUnit, language) {
  const numeric = Number(pressureValue);
  if (Number.isNaN(numeric)) {
    return "";
  }
  const hpa = String(pressureUnit || "hPa").toLowerCase().includes("inhg")
    ? numeric * 33.8639
    : numeric;
  if (hpa < 1005) return translate("scale.pressure_low", language);
  if (hpa > 1022) return translate("scale.pressure_high", language);
  return translate("scale.pressure_normal", language);
}

function describeClouds(cloudPercent, language) {
  const pct = Number(cloudPercent);
  if (Number.isNaN(pct)) return "";
  if (pct < 15) return translate("scale.clouds_clear", language);
  if (pct < 45) return translate("scale.clouds_few", language);
  if (pct < 80) return translate("scale.clouds_partly", language);
  return translate("scale.clouds_overcast", language);
}

function tempToRangeColor(tempValue, tempUnit = "°C") {
  let tempC = Number(tempValue);
  if (Number.isNaN(tempC)) {
    return "#42a5f5";
  }
  if (String(tempUnit).includes("F")) {
    tempC = (tempC - 32) / 1.8;
  }
  if (tempC <= -2) return "#4fc3f7";
  if (tempC <= 3) return "#29b6f6";
  if (tempC <= 8) return "#26c6da";
  if (tempC <= 13) return "#4db6ac";
  if (tempC <= 18) return "#66bb6a";
  if (tempC <= 23) return "#ffb300";
  if (tempC <= 28) return "#ff7043";
  return "#ef5350";
}

function computeFeelsLikeCelsius(tempC, windSpeedValue, windUnit, humidity) {
  if (Number.isNaN(tempC)) {
    return null;
  }
  // Convert wind speed to km/h for standard Wind Chill calculation.
  let windKmh = 0;
  if (!Number.isNaN(windSpeedValue)) {
    const unitLower = String(windUnit || "km/h").toLowerCase();
    if (unitLower === "m/s") {
      windKmh = windSpeedValue * 3.6;
    } else if (unitLower === "mph") {
      windKmh = windSpeedValue * 1.60934;
    } else if (unitLower === "kn" || unitLower === "kt") {
      windKmh = windSpeedValue * 1.852;
    } else {
      windKmh = windSpeedValue;
    }
  }
  if (tempC <= 10 && windKmh > 4.8) {
    const vPow = Math.pow(windKmh, 0.16);
    return 13.12 + 0.6215 * tempC - 11.37 * vPow + 0.3965 * tempC * vPow;
  }
  if (tempC >= 27 && !Number.isNaN(humidity) && humidity >= 40) {
    const tempF = tempC * 1.8 + 32;
    const rh = humidity;
    const hiF =
      -42.379 +
      2.04901523 * tempF +
      10.14333127 * rh -
      0.22475541 * tempF * rh -
      0.00683783 * tempF * tempF -
      0.05481717 * rh * rh +
      0.00122874 * tempF * tempF * rh +
      0.00085282 * tempF * rh * rh -
      0.00000199 * tempF * tempF * rh * rh;
    return (hiF - 32) / 1.8;
  }
  return tempC;
}

/**
 * Jean Meeus (Astronomical Algorithms, Chapter 49) exact lunar phase calculation.
 * Returns a Date (UTC, rendered in local timezone) accurate to ~1-2 minutes.
 * phaseOffset: 0 = New Moon, 0.25 = First Quarter, 0.5 = Full Moon, 0.75 = Last Quarter.
 */
function computeMeeusPhaseDate(lunationIndex, phaseOffset) {
  const k = lunationIndex + phaseOffset;
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  let jde =
    2451550.09766 +
    SYNODIC_MONTH_DAYS * k +
    0.00015437 * T2 -
    0.00000015 * T3 +
    0.00000000073 * T4;

  const deg2rad = Math.PI / 180;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const sunAnomaly = (2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * deg2rad;
  const moonAnomaly =
    (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * deg2rad;
  const argLatitude =
    (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * deg2rad;
  const omega = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * deg2rad;

  let correction = 0;
  if (phaseOffset === 0) {
    correction =
      -0.4072 * Math.sin(moonAnomaly) +
      0.17241 * E * Math.sin(sunAnomaly) +
      0.01608 * Math.sin(2 * moonAnomaly) +
      0.01039 * Math.sin(2 * argLatitude) +
      0.00739 * E * Math.sin(moonAnomaly - sunAnomaly) -
      0.00514 * E * Math.sin(moonAnomaly + sunAnomaly) +
      0.00208 * E * E * Math.sin(2 * sunAnomaly) -
      0.00111 * Math.sin(moonAnomaly - 2 * argLatitude) -
      0.00057 * Math.sin(moonAnomaly + 2 * argLatitude) +
      0.00056 * E * Math.sin(2 * moonAnomaly + sunAnomaly) -
      0.00042 * Math.sin(3 * moonAnomaly) +
      0.00042 * E * Math.sin(sunAnomaly + 2 * argLatitude) +
      0.00038 * E * Math.sin(sunAnomaly - 2 * argLatitude) -
      0.00024 * E * Math.sin(2 * moonAnomaly - sunAnomaly) -
      0.00017 * Math.sin(omega);
  } else if (phaseOffset === 0.5) {
    correction =
      -0.40614 * Math.sin(moonAnomaly) +
      0.17302 * E * Math.sin(sunAnomaly) +
      0.01614 * Math.sin(2 * moonAnomaly) +
      0.01043 * Math.sin(2 * argLatitude) +
      0.00734 * E * Math.sin(moonAnomaly - sunAnomaly) -
      0.00515 * E * Math.sin(moonAnomaly + sunAnomaly) +
      0.00209 * E * E * Math.sin(2 * sunAnomaly) -
      0.00111 * Math.sin(moonAnomaly - 2 * argLatitude) -
      0.00057 * Math.sin(moonAnomaly + 2 * argLatitude) +
      0.00056 * E * Math.sin(2 * moonAnomaly + sunAnomaly) -
      0.00042 * Math.sin(3 * moonAnomaly) +
      0.00042 * E * Math.sin(sunAnomaly + 2 * argLatitude) +
      0.00038 * E * Math.sin(sunAnomaly - 2 * argLatitude) -
      0.00024 * E * Math.sin(2 * moonAnomaly - sunAnomaly) -
      0.00017 * Math.sin(omega);
  } else {
    correction =
      -0.62801 * Math.sin(moonAnomaly) +
      0.17172 * E * Math.sin(sunAnomaly) -
      0.01183 * E * Math.sin(moonAnomaly + sunAnomaly) +
      0.00862 * Math.sin(2 * moonAnomaly) +
      0.00804 * Math.sin(2 * argLatitude) +
      0.00454 * E * Math.sin(moonAnomaly - sunAnomaly) +
      0.00204 * E * E * Math.sin(2 * sunAnomaly) -
      0.0018 * Math.sin(moonAnomaly - 2 * argLatitude) -
      0.0007 * Math.sin(moonAnomaly + 2 * argLatitude) -
      0.0004 * Math.sin(3 * moonAnomaly);
    const wCorrection =
      0.00306 -
      0.00038 * E * Math.cos(sunAnomaly) +
      0.00026 * Math.cos(moonAnomaly) -
      0.00002 * Math.cos(moonAnomaly - sunAnomaly) +
      0.00002 * Math.cos(moonAnomaly + sunAnomaly) +
      0.00002 * Math.cos(2 * argLatitude);
    correction += phaseOffset === 0.25 ? wCorrection : -wCorrection;
  }

  jde += correction;
  // Convert JDE to Unix ms (Unix epoch JD = 2440587.5; deltaT ~69s in 2020s).
  const unixMs = (jde - 2440587.5) * 86400000 - 69000;
  return new Date(unixMs);
}

function computeMoonAstronomy(nowDate = new Date()) {
  const nowMs = nowDate.getTime();
  const decimalYear = nowDate.getUTCFullYear() + (nowDate.getUTCMonth() + nowDate.getUTCDate() / 31) / 12;
  const approxLunation = Math.floor((decimalYear - 2000) * 12.3685);

  const findNextPhase = (phaseOffset) => {
    for (let k = approxLunation - 2; k <= approxLunation + 3; k += 1) {
      const candidate = computeMeeusPhaseDate(k, phaseOffset);
      if (candidate.getTime() > nowMs) {
        return candidate;
      }
    }
    return computeMeeusPhaseDate(approxLunation + 1, phaseOffset);
  };

  let prevNewMoon = computeMeeusPhaseDate(approxLunation - 2, 0);
  let nextNewMoon = computeMeeusPhaseDate(approxLunation + 2, 0);
  for (let k = approxLunation - 2; k <= approxLunation + 3; k += 1) {
    const candidate = computeMeeusPhaseDate(k, 0);
    if (candidate.getTime() <= nowMs) {
      prevNewMoon = candidate;
    } else {
      nextNewMoon = candidate;
      break;
    }
  }

  const nextFullMoon = findNextPhase(0.5);
  const cycleLengthMs = Math.max(1, nextNewMoon.getTime() - prevNewMoon.getTime());
  const phaseFraction = Math.max(0, Math.min(1, (nowMs - prevNewMoon.getTime()) / cycleLengthMs));
  const ageDays = (nowMs - prevNewMoon.getTime()) / 86400000;
  const illuminationPercent = Math.round(((1 - Math.cos(phaseFraction * 2 * Math.PI)) / 2) * 100);

  let computedPhaseKey = "new_moon";
  if (phaseFraction < 0.03 || phaseFraction >= 0.97) computedPhaseKey = "new_moon";
  else if (phaseFraction < 0.22) computedPhaseKey = "waxing_crescent";
  else if (phaseFraction < 0.28) computedPhaseKey = "first_quarter";
  else if (phaseFraction < 0.47) computedPhaseKey = "waxing_gibbous";
  else if (phaseFraction < 0.53) computedPhaseKey = "full_moon";
  else if (phaseFraction < 0.72) computedPhaseKey = "waning_gibbous";
  else if (phaseFraction < 0.78) computedPhaseKey = "last_quarter";
  else computedPhaseKey = "waning_crescent";

  return {
    phaseFraction,
    ageDays,
    illuminationPercent,
    computedPhaseKey,
    nextFullMoon,
    nextNewMoon,
  };
}

/**
 * Renders a crisp, astronomically accurate SVG moon disc (automatically mirrored on the Southern Hemisphere).
 */
function buildMoonDiscSvg(phaseFraction, size = 48, isSouthernHemisphere = false) {
  const r = 20;
  const cx = 24;
  const cy = 24;
  const angle = phaseFraction * 2 * Math.PI;
  const cosPhase = Math.cos(angle); // +1 new, 0 quarter, -1 full
  const rx = Math.abs(cosPhase) * r;
  const isWaxing = phaseFraction <= 0.5;

  let litPath = "";
  if (phaseFraction <= 0.01 || phaseFraction >= 0.99) {
    litPath = "";
  } else if (phaseFraction >= 0.49 && phaseFraction <= 0.51) {
    litPath = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#mjMoonLit)" />`;
  } else if (isWaxing) {
    // Waxing: right semicircle is lit; terminator curves left (gibbous) or right (crescent).
    const innerSweep = cosPhase > 0 ? 0 : 1;
    litPath = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z" fill="url(#mjMoonLit)" />`;
  } else {
    // Waning: left semicircle is lit; terminator curves right (gibbous) or left (crescent).
    const innerSweep = cosPhase > 0 ? 1 : 0;
    litPath = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z" fill="url(#mjMoonLit)" />`;
  }

  const discContents = `
    ${litPath}
    <circle cx="19" cy="18" r="2.2" fill="rgba(120, 100, 50, 0.14)" />
    <circle cx="29" cy="28" r="3" fill="rgba(120, 100, 50, 0.12)" />
    <circle cx="26" cy="16" r="1.4" fill="rgba(120, 100, 50, 0.12)" />
  `;

  return `
    <svg viewBox="0 0 48 48" width="${size}" height="${size}" class="moon-svg" aria-hidden="true">
      <defs>
        <radialGradient id="mjMoonLit" cx="38%" cy="34%" r="72%">
          <stop offset="0%" stop-color="#fff8dc" />
          <stop offset="68%" stop-color="#f3d98b" />
          <stop offset="100%" stop-color="#d4b15d" />
        </radialGradient>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(127, 138, 165, 0.22)" stroke="rgba(243, 217, 139, 0.35)" stroke-width="1" />
      ${isSouthernHemisphere ? `<g transform="translate(48, 0) scale(-1, 1)">${discContents}</g>` : discContents}
    </svg>
  `;
}

function formatPhaseDateShort(targetDate, nowDate, language, timeZone = null) {
  if (!targetDate || Number.isNaN(targetDate.getTime())) {
    return { dateTime: "--", relative: "" };
  }
  const locale = language === "da" ? "da-DK" : "en-GB";
  let datePart = "";
  try {
    datePart = targetDate.toLocaleDateString(
      locale,
      timeZone ? { day: "numeric", month: "short", timeZone } : { day: "numeric", month: "short" }
    );
  } catch {
    datePart = targetDate.toLocaleDateString(locale, { day: "numeric", month: "short" });
  }
  const timePart = formatTimeHHMM(targetDate, timeZone);
  const diffDays = Math.round((targetDate.getTime() - nowDate.getTime()) / 86400000);
  let rel = "";
  if (diffDays <= 0) rel = translate("moon.today", language);
  else if (diffDays === 1) rel = translate("moon.tomorrow", language);
  else rel = translate("moon.in_days", language, { days: diffDays });
  return {
    dateTime: `${datePart} · ${timePart}`,
    relative: rel,
  };
}

const HOME_SUN_DISTANCE_KM = 15;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function computeDistanceKm(latA, lonA, latB, lonB) {
  const deltaLat = (latB - latA) * DEG_TO_RAD;
  const deltaLon = (lonB - lonA) * DEG_TO_RAD;
  const sinHalfLat = Math.sin(deltaLat / 2);
  const sinHalfLon = Math.sin(deltaLon / 2);
  const haversine =
    sinHalfLat * sinHalfLat +
    Math.cos(latA * DEG_TO_RAD) * Math.cos(latB * DEG_TO_RAD) * sinHalfLon * sinHalfLon;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(Math.max(0, haversine))));
}

/**
 * Computes NOAA / Jean Meeus solar ephemeris parameters at a given UTC timestamp.
 */
function computeSolarGeometry(unixMs) {
  const julianDay = unixMs / 86400000 + 2440587.5;
  const julianCentury = (julianDay - 2451545.0) / 36525.0;

  const meanLongitudeDeg =
    ((280.46646 + julianCentury * (36000.76983 + 0.0003032 * julianCentury)) % 360 + 360) % 360;
  const meanAnomalyDeg =
    357.52911 + julianCentury * (35999.05029 - 0.0001537 * julianCentury);
  const meanAnomalyRad = meanAnomalyDeg * DEG_TO_RAD;
  const earthEccentricity =
    0.016708634 - julianCentury * (0.000042037 + 0.0000001267 * julianCentury);

  const equationOfCenterDeg =
    Math.sin(meanAnomalyRad) * (1.914602 - julianCentury * (0.004817 + 0.000014 * julianCentury)) +
    Math.sin(2 * meanAnomalyRad) * (0.019993 - 0.000101 * julianCentury) +
    Math.sin(3 * meanAnomalyRad) * 0.000289;

  const trueLongitudeDeg = meanLongitudeDeg + equationOfCenterDeg;
  const omegaRad = (125.04 - 1934.136 * julianCentury) * DEG_TO_RAD;
  const apparentLongitudeRad = (trueLongitudeDeg - 0.00569 - 0.00478 * Math.sin(omegaRad)) * DEG_TO_RAD;

  const meanObliquityDeg =
    23 +
    (26 +
      (21.448 - julianCentury * (46.815 + julianCentury * (0.00059 - 0.001813 * julianCentury))) /
        60) /
      60;
  const obliquityRad = (meanObliquityDeg + 0.00256 * Math.cos(omegaRad)) * DEG_TO_RAD;

  const declinationRad = Math.asin(
    Math.max(-1, Math.min(1, Math.sin(obliquityRad) * Math.sin(apparentLongitudeRad)))
  );

  const tanHalfObliquity = Math.tan(obliquityRad / 2);
  const yFactor = tanHalfObliquity * tanHalfObliquity;
  const meanLongitudeRad = meanLongitudeDeg * DEG_TO_RAD;
  const equationOfTimeMinutes =
    4 *
    RAD_TO_DEG *
    (yFactor * Math.sin(2 * meanLongitudeRad) -
      2 * earthEccentricity * Math.sin(meanAnomalyRad) +
      4 * earthEccentricity * yFactor * Math.sin(meanAnomalyRad) * Math.cos(2 * meanLongitudeRad) -
      0.5 * yFactor * yFactor * Math.sin(4 * meanLongitudeRad) -
      1.25 * earthEccentricity * earthEccentricity * Math.sin(2 * meanAnomalyRad));

  return {
    declinationRad,
    equationOfTimeMinutes,
  };
}

/**
 * Computes instantaneous solar elevation (with NOAA atmospheric refraction) and azimuth.
 */
function computeSolarPositionAt(unixMs, latitudeDeg, longitudeDeg) {
  const { declinationRad, equationOfTimeMinutes } = computeSolarGeometry(unixMs);
  const utcDate = new Date(unixMs);
  const utcMinutes =
    utcDate.getUTCHours() * 60 + utcDate.getUTCMinutes() + utcDate.getUTCSeconds() / 60;
  const trueSolarMinutes = ((utcMinutes + equationOfTimeMinutes + 4 * longitudeDeg) % 1440 + 1440) % 1440;
  const hourAngleDeg = trueSolarMinutes / 4 - 180;
  const hourAngleRad = hourAngleDeg * DEG_TO_RAD;
  const latitudeRad = latitudeDeg * DEG_TO_RAD;

  const cosZenith = Math.max(
    -1,
    Math.min(
      1,
      Math.sin(latitudeRad) * Math.sin(declinationRad) +
        Math.cos(latitudeRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad)
    )
  );
  const zenithRad = Math.acos(cosZenith);
  const rawElevationDeg = 90 - zenithRad * RAD_TO_DEG;

  let refractionDeg = 0;
  if (rawElevationDeg > 85) {
    refractionDeg = 0;
  } else if (rawElevationDeg > 5) {
    const tanElev = Math.tan(rawElevationDeg * DEG_TO_RAD);
    refractionDeg = (58.1 / tanElev - 0.07 / (tanElev ** 3) + 0.000086 / (tanElev ** 5)) / 3600;
  } else if (rawElevationDeg > -0.575) {
    refractionDeg =
      (1735 +
        rawElevationDeg *
          (-518.2 + rawElevationDeg * (103.4 + rawElevationDeg * (-12.79 + rawElevationDeg * 0.711)))) /
      3600;
  } else {
    const tanElev = Math.tan(rawElevationDeg * DEG_TO_RAD);
    refractionDeg = tanElev !== 0 ? -20.774 / tanElev / 3600 : 0;
  }

  const elevationDeg = rawElevationDeg + refractionDeg;
  const sinZenith = Math.sin(zenithRad);
  let azimuthDeg = 180;
  if (sinZenith > 1e-6 && Math.abs(Math.cos(latitudeRad)) > 1e-6) {
    const cosAzimuth = Math.max(
      -1,
      Math.min(
        1,
        (Math.sin(latitudeRad) * cosZenith - Math.sin(declinationRad)) /
          (Math.cos(latitudeRad) * sinZenith)
      )
    );
    const rawAzimuthDeg = Math.acos(cosAzimuth) * RAD_TO_DEG;
    azimuthDeg = hourAngleDeg > 0 ? (rawAzimuthDeg + 180) % 360 : (540 - rawAzimuthDeg) % 360;
  }

  return {
    rawElevationDeg,
    elevationDeg,
    azimuthDeg,
    isAboveHorizon: rawElevationDeg >= -0.833,
  };
}

/**
 * Computes solar noon, sunrise/sunset (90.833 deg), and civil dawn/dusk (96 deg) for one solar day.
 */
function computeSolarDayEvents(approxNoonMs, latitudeDeg, longitudeDeg) {
  const dayMs = 86400000;
  const latitudeRad = latitudeDeg * DEG_TO_RAD;

  // Refine local solar noon near approxNoonMs using 2 iterations of Equation of Time.
  let solarNoonMs = approxNoonMs;
  for (let iteration = 0; iteration < 2; iteration += 1) {
    const { equationOfTimeMinutes } = computeSolarGeometry(solarNoonMs);
    const utcDayStartMs = Math.floor(solarNoonMs / dayMs) * dayMs;
    let candidateNoonMs = utcDayStartMs + (720 - 4 * longitudeDeg - equationOfTimeMinutes) * 60000;
    while (candidateNoonMs - approxNoonMs > dayMs / 2) {
      candidateNoonMs -= dayMs;
    }
    while (candidateNoonMs - approxNoonMs < -dayMs / 2) {
      candidateNoonMs += dayMs;
    }
    solarNoonMs = candidateNoonMs;
  }

  const computeCrossingPair = (zenithDeg) => {
    const zenithRad = zenithDeg * DEG_TO_RAD;
    const evaluateCosHourAngle = (timestampMs) => {
      const { declinationRad } = computeSolarGeometry(timestampMs);
      const denominator = Math.cos(latitudeRad) * Math.cos(declinationRad);
      if (Math.abs(denominator) < 1e-10) {
        return Math.sin(latitudeRad) * Math.sin(declinationRad) >= Math.cos(zenithRad) ? -2 : 2;
      }
      return (Math.cos(zenithRad) - Math.sin(latitudeRad) * Math.sin(declinationRad)) / denominator;
    };

    const initialCosHa = evaluateCosHourAngle(solarNoonMs);
    if (initialCosHa < -1) {
      return { riseMs: null, setMs: null, polarState: "midnight_sun" };
    }
    if (initialCosHa > 1) {
      return { riseMs: null, setMs: null, polarState: "polar_night" };
    }

    const initialHalfSpanMs = Math.acos(initialCosHa) * RAD_TO_DEG * 4 * 60000;
    let riseMs = solarNoonMs - initialHalfSpanMs;
    let setMs = solarNoonMs + initialHalfSpanMs;

    // Refine sunrise and sunset using solar declination & EoT at each crossing instant.
    for (let iteration = 0; iteration < 2; iteration += 1) {
      const riseCosHa = evaluateCosHourAngle(riseMs);
      if (riseCosHa >= -1 && riseCosHa <= 1) {
        const { equationOfTimeMinutes } = computeSolarGeometry(riseMs);
        const utcDayStartMs = Math.floor(solarNoonMs / dayMs) * dayMs;
        let refinedNoonMs = utcDayStartMs + (720 - 4 * longitudeDeg - equationOfTimeMinutes) * 60000;
        while (refinedNoonMs - solarNoonMs > dayMs / 2) refinedNoonMs -= dayMs;
        while (refinedNoonMs - solarNoonMs < -dayMs / 2) refinedNoonMs += dayMs;
        riseMs = refinedNoonMs - Math.acos(riseCosHa) * RAD_TO_DEG * 4 * 60000;
      }
      const setCosHa = evaluateCosHourAngle(setMs);
      if (setCosHa >= -1 && setCosHa <= 1) {
        const { equationOfTimeMinutes } = computeSolarGeometry(setMs);
        const utcDayStartMs = Math.floor(solarNoonMs / dayMs) * dayMs;
        let refinedNoonMs = utcDayStartMs + (720 - 4 * longitudeDeg - equationOfTimeMinutes) * 60000;
        while (refinedNoonMs - solarNoonMs > dayMs / 2) refinedNoonMs -= dayMs;
        while (refinedNoonMs - solarNoonMs < -dayMs / 2) refinedNoonMs += dayMs;
        setMs = refinedNoonMs + Math.acos(setCosHa) * RAD_TO_DEG * 4 * 60000;
      }
    }

    return { riseMs, setMs, polarState: "normal" };
  };

  const horizonCrossing = computeCrossingPair(90.833);
  const civilTwilight = computeCrossingPair(96.0);

  return {
    solarNoonMs,
    riseMs: horizonCrossing.riseMs,
    setMs: horizonCrossing.setMs,
    dawnMs: civilTwilight.riseMs,
    duskMs: civilTwilight.setMs,
    polarState: horizonCrossing.polarState,
  };
}

/**
 * Computes complete solar schedule and live sky position for arbitrary coordinates.
 */
function computeSolarInfoForCoordinates(latitudeDeg, longitudeDeg, nowDate = new Date()) {
  const nowMs = nowDate.getTime();
  const dayMs = 86400000;
  const solarOffsetMs = (longitudeDeg / 15) * 3600000;
  const localSolarMidnightMs =
    Math.floor((nowMs + solarOffsetMs) / dayMs) * dayMs - solarOffsetMs;
  const approxTodayNoonMs = localSolarMidnightMs + dayMs / 2;

  const todayEvents = computeSolarDayEvents(approxTodayNoonMs, latitudeDeg, longitudeDeg);
  const tomorrowEvents = computeSolarDayEvents(approxTodayNoonMs + dayMs, latitudeDeg, longitudeDeg);
  const positionNow = computeSolarPositionAt(nowMs, latitudeDeg, longitudeDeg);

  if (todayEvents.polarState === "midnight_sun") {
    const cycleProgress = Math.max(
      0,
      Math.min(1, ((nowMs - (todayEvents.solarNoonMs - dayMs / 2)) % dayMs + dayMs) % dayMs / dayMs)
    );
    return {
      entityId: null,
      isComputed: true,
      polarState: "midnight_sun",
      isAboveHorizon: true,
      isPreDawn: false,
      elevation: positionNow.elevationDeg,
      azimuth: positionNow.azimuthDeg,
      todayRise: null,
      todaySet: null,
      nextRising: null,
      nextSetting: null,
      nextDawn: null,
      nextDusk: null,
      nextNoon: new Date(todayEvents.solarNoonMs),
      daylightMinutes: 1440,
      dayProgress: cycleProgress,
      minutesToTransition: null,
    };
  }

  if (todayEvents.polarState === "polar_night") {
    return {
      entityId: null,
      isComputed: true,
      polarState: "polar_night",
      isAboveHorizon: false,
      isPreDawn: nowMs < todayEvents.solarNoonMs,
      elevation: positionNow.elevationDeg,
      azimuth: positionNow.azimuthDeg,
      todayRise: null,
      todaySet: null,
      nextRising: null,
      nextSetting: null,
      nextDawn: todayEvents.dawnMs !== null ? new Date(todayEvents.dawnMs) : null,
      nextDusk: todayEvents.duskMs !== null ? new Date(todayEvents.duskMs) : null,
      nextNoon: new Date(todayEvents.solarNoonMs),
      daylightMinutes: 0,
      dayProgress: 0,
      minutesToTransition: null,
    };
  }

  const todayRise = todayEvents.riseMs !== null ? new Date(todayEvents.riseMs) : null;
  const todaySet = todayEvents.setMs !== null ? new Date(todayEvents.setMs) : null;
  const isAboveHorizon =
    todayRise && todaySet
      ? nowMs >= todayRise.getTime() && nowMs < todaySet.getTime()
      : positionNow.isAboveHorizon;
  const isPreDawn = Boolean(todayRise && nowMs < todayRise.getTime());

  const nextRising =
    todayRise && nowMs < todayRise.getTime()
      ? todayRise
      : tomorrowEvents.riseMs !== null
        ? new Date(tomorrowEvents.riseMs)
        : todayRise;
  const nextSetting =
    todaySet && nowMs < todaySet.getTime()
      ? todaySet
      : tomorrowEvents.setMs !== null
        ? new Date(tomorrowEvents.setMs)
        : todaySet;

  let daylightMinutes = null;
  let dayProgress = isAboveHorizon ? 0.5 : 0;
  if (todayRise && todaySet && todaySet.getTime() > todayRise.getTime()) {
    const spanMs = todaySet.getTime() - todayRise.getTime();
    daylightMinutes = Math.round(spanMs / 60000);
    if (isAboveHorizon) {
      dayProgress = Math.max(0, Math.min(1, (nowMs - todayRise.getTime()) / spanMs));
    } else {
      dayProgress = isPreDawn ? 0 : 1;
    }
  }

  const nextTransitionMs = isAboveHorizon
    ? nextSetting
      ? nextSetting.getTime() - nowMs
      : null
    : nextRising
      ? nextRising.getTime() - nowMs
      : null;

  return {
    entityId: null,
    isComputed: true,
    polarState: "normal",
    isAboveHorizon,
    isPreDawn,
    elevation: positionNow.elevationDeg,
    azimuth: positionNow.azimuthDeg,
    todayRise,
    todaySet,
    nextRising,
    nextSetting,
    nextDawn: todayEvents.dawnMs !== null ? new Date(todayEvents.dawnMs) : null,
    nextDusk: todayEvents.duskMs !== null ? new Date(todayEvents.duskMs) : null,
    nextNoon: new Date(todayEvents.solarNoonMs),
    daylightMinutes,
    dayProgress,
    minutesToTransition:
      nextTransitionMs !== null ? Math.max(0, Math.round(nextTransitionMs / 60000)) : null,
  };
}

function computeSunInfoFromEntity(hass, nowDate = new Date()) {
  const sunState = hass?.states?.["sun.sun"];
  if (!sunState) {
    return null;
  }
  const attrs = sunState.attributes || {};
  const isAboveHorizon = sunState.state === "above_horizon";
  const elevation = Number(attrs.elevation);
  const azimuth = Number(attrs.azimuth);

  const parseAttrDate = (rawValue) => {
    if (!rawValue) return null;
    const parsed = new Date(rawValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const nextRising = parseAttrDate(attrs.next_rising);
  const nextSetting = parseAttrDate(attrs.next_setting);
  const nextDawn = parseAttrDate(attrs.next_dawn);
  const nextDusk = parseAttrDate(attrs.next_dusk);
  const nextNoon = parseAttrDate(attrs.next_noon);

  const nowMs = nowDate.getTime();
  // Derive today's sunrise & sunset pair cleanly regardless of current time of day.
  let todayRise = nextRising;
  let todaySet = nextSetting;
  const dayMs = 86400000;

  if (nextRising && nextSetting) {
    if (isAboveHorizon) {
      // Currently daytime: nextSetting is today, nextRising is tomorrow -> subtract 24h for today's sunrise.
      todaySet = nextSetting;
      todayRise = new Date(nextRising.getTime() - dayMs);
    } else if (nextRising.getTime() < nextSetting.getTime()) {
      // Before today's sunrise (early morning) or late evening after sunset: both belong to the next daylight cycle.
      todayRise = nextRising;
      todaySet = nextSetting;
    } else {
      todayRise = new Date(nextRising.getTime() - dayMs);
      todaySet = nextSetting;
    }
  }

  let daylightMinutes = null;
  let dayProgress = isAboveHorizon ? 0.5 : 0;
  if (todayRise && todaySet && todaySet.getTime() > todayRise.getTime()) {
    const spanMs = todaySet.getTime() - todayRise.getTime();
    daylightMinutes = Math.round(spanMs / 60000);
    if (isAboveHorizon) {
      dayProgress = Math.max(0, Math.min(1, (nowMs - todayRise.getTime()) / spanMs));
    } else {
      dayProgress = nowMs < todayRise.getTime() ? 0 : 1;
    }
  }

  const nextTransitionMs = isAboveHorizon
    ? nextSetting
      ? nextSetting.getTime() - nowMs
      : null
    : nextRising
      ? nextRising.getTime() - nowMs
      : null;

  const isPreDawn = Boolean(
    !isAboveHorizon &&
      (nextNoon
        ? nextNoon.getTime() - nowMs < 12 * 3600000
        : todayRise && nowMs < todayRise.getTime())
  );

  return {
    entityId: "sun.sun",
    isComputed: false,
    polarState: "normal",
    isAboveHorizon,
    isPreDawn,
    elevation: Number.isNaN(elevation) ? null : elevation,
    azimuth: Number.isNaN(azimuth) ? null : azimuth,
    todayRise,
    todaySet,
    nextRising,
    nextSetting,
    nextDawn,
    nextDusk,
    nextNoon,
    daylightMinutes,
    dayProgress,
    minutesToTransition: nextTransitionMs !== null ? Math.max(0, Math.round(nextTransitionMs / 60000)) : null,
  };
}

/**
 * Resolves Sun data for the active location:
 * - Home (or within 15 km of Home): uses Home Assistant's sun.sun entity.
 * - Away / remote location with coordinates: dynamically calculates solar ephemeris.
 * - Non-Home location without coordinates: returns null so the Sun card is hidden cleanly.
 */
function computeSunInfoForLocation(hass, activeLocation, nowDate = new Date()) {
  const hasLocationCoords =
    activeLocation?.latitude != null && activeLocation?.longitude != null;
  if (activeLocation?.isHome) {
    const entitySunInfo = computeSunInfoFromEntity(hass, nowDate);
    if (entitySunInfo) {
      return entitySunInfo;
    }
    return hasLocationCoords
      ? computeSolarInfoForCoordinates(activeLocation.latitude, activeLocation.longitude, nowDate)
      : null;
  }

  if (!hasLocationCoords) {
    return null;
  }

  const homeLatitude =
    hass?.config?.latitude != null
      ? Number(hass.config.latitude)
      : hass?.states?.["zone.home"]?.attributes?.latitude != null
        ? Number(hass.states["zone.home"].attributes.latitude)
        : null;
  const homeLongitude =
    hass?.config?.longitude != null
      ? Number(hass.config.longitude)
      : hass?.states?.["zone.home"]?.attributes?.longitude != null
        ? Number(hass.states["zone.home"].attributes.longitude)
        : null;

  if (
    homeLatitude !== null &&
    homeLongitude !== null &&
    Number.isFinite(homeLatitude) &&
    Number.isFinite(homeLongitude) &&
    computeDistanceKm(
      activeLocation.latitude,
      activeLocation.longitude,
      homeLatitude,
      homeLongitude
    ) <= HOME_SUN_DISTANCE_KM
  ) {
    const entitySunInfo = computeSunInfoFromEntity(hass, nowDate);
    if (entitySunInfo) {
      return entitySunInfo;
    }
  }

  return computeSolarInfoForCoordinates(activeLocation.latitude, activeLocation.longitude, nowDate);
}

function buildSunArcSvg(sunInfo, compact = false, timeZone = null) {
  const width = 260;
  const height = compact ? 76 : 94;
  const horizonY = compact ? 54 : 66;
  const startX = 22;
  const endX = width - 22;
  const spanX = endX - startX;
  const peakHeight = compact ? 40 : 50;

  // Build smooth cosine daylight curve above horizon (t in [0..1]).
  const pointAt = (t) => {
    const x = startX + t * spanX;
    const y = horizonY - Math.sin(t * Math.PI) * peakHeight;
    return { x, y };
  };

  const samples = 36;
  const arcPoints = [];
  for (let i = 0; i <= samples; i += 1) {
    arcPoints.push(pointAt(i / samples));
  }
  const fullArcD = arcPoints
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");
  const fillAreaD = `${fullArcD} L ${endX} ${horizonY} L ${startX} ${horizonY} Z`;

  let progressArcD = "";
  let sunDotX = startX;
  let sunDotY = horizonY + 8;

  if (sunInfo.isAboveHorizon) {
    const t = Math.max(0.02, Math.min(0.98, sunInfo.dayProgress));
    const currentPt = pointAt(t);
    sunDotX = currentPt.x;
    sunDotY = currentPt.y;
    const activeSteps = Math.max(2, Math.round(t * samples));
    const activePts = [];
    for (let i = 0; i <= activeSteps; i += 1) {
      activePts.push(pointAt((i / activeSteps) * t));
    }
    progressArcD = activePts
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(" ");
  } else {
    // Below horizon: place subtle dimmed marker on left (before sunrise) or right (after sunset).
    const isPreDawn = Boolean(sunInfo.isPreDawn);
    sunDotX = isPreDawn ? startX - 6 : endX + 6;
    sunDotY = horizonY + 10;
  }

  const riseLabel =
    sunInfo.polarState === "midnight_sun"
      ? "00:00"
      : formatTimeHHMM(sunInfo.todayRise || sunInfo.nextRising, timeZone);
  const setLabel =
    sunInfo.polarState === "midnight_sun"
      ? "24:00"
      : formatTimeHHMM(sunInfo.todaySet || sunInfo.nextSetting, timeZone);

  return `
    <svg viewBox="0 0 ${width} ${height}" class="sun-arc-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mjSunArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255, 179, 0, 0.28)" />
          <stop offset="100%" stop-color="rgba(255, 179, 0, 0.02)" />
        </linearGradient>
      </defs>
      <path d="${fillAreaD}" fill="url(#mjSunArea)" />
      <line x1="8" y1="${horizonY}" x2="${width - 8}" y2="${horizonY}" stroke="rgba(127, 127, 127, 0.3)" stroke-width="1" stroke-dasharray="3 3" />
      <path d="${fullArcD}" fill="none" stroke="rgba(255, 179, 0, 0.32)" stroke-width="2" stroke-linecap="round" />
      ${
        progressArcD
          ? `<path d="${progressArcD}" fill="none" stroke="#ffb300" stroke-width="2.6" stroke-linecap="round" />`
          : ""
      }
      <circle cx="${startX}" cy="${horizonY}" r="2.6" fill="rgba(255, 179, 0, 0.7)" />
      <circle cx="${endX}" cy="${horizonY}" r="2.6" fill="rgba(255, 138, 101, 0.7)" />
      ${
        sunInfo.isAboveHorizon
          ? `
            <circle cx="${sunDotX.toFixed(1)}" cy="${sunDotY.toFixed(1)}" r="8.5" fill="rgba(255, 179, 0, 0.26)" />
            <circle cx="${sunDotX.toFixed(1)}" cy="${sunDotY.toFixed(1)}" r="4.5" fill="#ffb300" stroke="#ffffff" stroke-width="1.4" />
          `
          : `
            <circle cx="${sunDotX.toFixed(1)}" cy="${sunDotY.toFixed(1)}" r="4" fill="#7986cb" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" />
          `
      }
      <text x="${startX}" y="${height - 2}" text-anchor="start" class="sun-svg-label">${escapeHtml(riseLabel)}</text>
      <text x="${endX}" y="${height - 2}" text-anchor="end" class="sun-svg-label">${escapeHtml(setLabel)}</text>
    </svg>
  `;
}

function formatAlertDateTime(dateObj, nowDate, language) {
  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return "";
  }
  const sameDay =
    dateObj.getFullYear() === nowDate.getFullYear() &&
    dateObj.getMonth() === nowDate.getMonth() &&
    dateObj.getDate() === nowDate.getDate();
  const timePart = formatTimeHHMM(dateObj);
  if (sameDay) {
    return timePart;
  }
  const tomorrow = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() + 1);
  const isTomorrow =
    dateObj.getFullYear() === tomorrow.getFullYear() &&
    dateObj.getMonth() === tomorrow.getMonth() &&
    dateObj.getDate() === tomorrow.getDate();
  if (isTomorrow) {
    return `${translate("weather.tomorrow", language)} ${timePart}`;
  }
  const locale = language === "da" ? "da-DK" : "en-GB";
  let weekday = dateObj.toLocaleDateString(locale, { weekday: "short" });
  weekday = weekday.charAt(0).toUpperCase() + weekday.slice(1).replace(/\.$/, "");
  return `${weekday} ${timePart}`;
}

function formatAlertTimeRange(onsetIso, expiresIso, language) {
  const nowDate = new Date();
  const onsetDate = onsetIso ? new Date(onsetIso) : null;
  const expiresDate = expiresIso ? new Date(expiresIso) : null;
  const hasValidOnset = onsetDate && !Number.isNaN(onsetDate.getTime());
  const hasValidExpires = expiresDate && !Number.isNaN(expiresDate.getTime());

  if (hasValidOnset && hasValidExpires) {
    if (onsetDate.getTime() <= nowDate.getTime()) {
      return translate("weather.alert_until", language, {
        time: formatAlertDateTime(expiresDate, nowDate, language),
      });
    }
    return `${formatAlertDateTime(onsetDate, nowDate, language)} – ${formatAlertDateTime(
      expiresDate,
      nowDate,
      language
    )}`;
  }
  if (hasValidExpires) {
    return translate("weather.alert_until", language, {
      time: formatAlertDateTime(expiresDate, nowDate, language),
    });
  }
  if (hasValidOnset) {
    return formatAlertDateTime(onsetDate, nowDate, language);
  }
  return "";
}

function isOutdoorAreaOrFloor(hass, areaId) {
  if (!areaId) {
    return false;
  }
  const areaEntry = hass?.areas?.[areaId];
  const floorEntry = areaEntry?.floor_id ? hass?.floors?.[areaEntry.floor_id] : null;
  const haystacks = [areaEntry?.name || "", floorEntry?.name || ""]
    .map((s) => s.toLowerCase())
    .filter(Boolean);
  return haystacks.some((text) => OUTDOOR_KEYWORDS.some((kw) => text.includes(kw)));
}

function discoverMoonEntity(hass) {
  for (const [entityId, entityEntry] of Object.entries(hass?.entities || {})) {
    if (
      entityEntry?.platform === "moon" &&
      !entityEntry.disabled_by &&
      !entityEntry.hidden_by &&
      hass?.states?.[entityId]
    ) {
      return entityId;
    }
  }
  for (const entityId of Object.keys(hass?.states || {})) {
    if (entityId.startsWith("sensor.") && entityId.includes("moon_phase")) {
      return entityId;
    }
  }
  return null;
}

function discoverOutdoorSensors(hass, config) {
  const excludedEntities = new Set(config?.excluded_entities || []);
  const excludedLabels = new Set(config?.excluded_labels || []);
  const explicitOutdoorEntities = new Set(config?.outdoor_entities || []);
  const explicitOutdoorAreas = new Set(config?.outdoor_area_ids || []);
  const vehicleLabel = String(config?.vehicle_label || "vehicle").toLowerCase();

  const outdoorSensors = [];

  for (const [entityId, stateObject] of Object.entries(hass?.states || {})) {
    if (!entityId.startsWith("sensor.") || excludedEntities.has(entityId)) {
      continue;
    }
    const currentState = stateObject?.state;
    if (!currentState || currentState === "unavailable" || currentState === "unknown") {
      continue;
    }
    const entityEntry = hass.entities?.[entityId];
    if (
      entityEntry &&
      (entityEntry.hidden === true ||
        entityEntry.hidden_by != null ||
        entityEntry.disabled_by != null)
    ) {
      continue;
    }
    const deviceChain = getWeatherDeviceChain(hass, entityEntry?.device_id);
    if (deviceChain.some((dev) => dev.disabled_by != null)) {
      continue;
    }
    const allLabels = [
      ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
      ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
    ];
    if (
      allLabels.some(
        (labelId) => excludedLabels.has(labelId) || String(labelId).toLowerCase() === vehicleLabel
      )
    ) {
      continue;
    }
    // Exclude vehicle/car outside temperature sensors generically using token boundaries.
    const platformLower = String(entityEntry?.platform || "").toLowerCase();
    const idLower = entityId.toLowerCase();
    const idSlugTokens = new Set((idLower.split(".")[1] || "").split(/[^a-z0-9]+/).filter(Boolean));
    if (
      ["tesla", "tesla_fleet", "renault", "volvo", "bmw", "vw", "audi", "ford", "kia", "hyundai"].some(
        (brand) => platformLower === brand || platformLower.startsWith(`${brand}_`) || idSlugTokens.has(brand)
      )
    ) {
      continue;
    }
    // Skip built-in sun/moon/weather-alert sensors.
    if (platformLower === "sun" || platformLower === "moon" || platformLower === "dynamic_weather") {
      continue;
    }

    const deviceClass = stateObject?.attributes?.device_class || "";
    const areaId =
      entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;

    const isExplicit =
      explicitOutdoorEntities.has(entityId) || (areaId && explicitOutdoorAreas.has(areaId));
    const isWeatherOnlyClass = WEATHER_ONLY_DEVICE_CLASSES.has(deviceClass);
    const isOutdoorTempOrHum =
      (deviceClass === "temperature" || deviceClass === "humidity") &&
      (isOutdoorAreaOrFloor(hass, areaId) ||
        idLower.includes("outdoor") ||
        idLower.includes("outside"));

    if (isExplicit || isWeatherOnlyClass || isOutdoorTempOrHum) {
      const unit = stateObject?.attributes?.unit_of_measurement || "";
      const areaName = areaId && hass?.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      const friendlyName = stateObject?.attributes?.friendly_name || entityId;
      outdoorSensors.push({
        entityId,
        name: areaName && !friendlyName.toLowerCase().includes(areaName.toLowerCase())
          ? `${areaName} · ${friendlyName}`
          : friendlyName,
        value: unit ? `${currentState} ${unit}` : currentState,
        deviceClass,
      });
    }
  }

  return outdoorSensors.slice(0, 6);
}

class MjWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._hourlyForecast = [];
    this._dailyForecast = [];
    this._forecastLoading = false;
    this._loadingCacheKey = null;
    this._selectedEntityId = null;
    this._selectedHourIndex = 0;
    this._expandedDayIndex = null;
    this._dailyAnimations = new Map();
    this._expandedAlertIds = new Set();
    this._alertAnimations = new Map();
    this._lastSignature = "";
    this._throttleTimer = null;
    this._liveTickTimer = null;
    this._forecastRetryTimer = null;
    this._refreshSpinnerTimer = null;
    this._refreshRefetchTimer = null;
    this._isRefreshing = false;
    this._refreshBaselineUpdated = "";
    this._shellMode = null;
    this._mountedRadarKey = "";
    this._mountedRadarEntityPicture = "";
    this._overflowObservers = [];
    this._onVisibilityChange = () => {
      if (!document.hidden && this.isConnected && this._hass) {
        this._ensureForecasts();
        this._render(false);
      }
    };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", selector: { entity: { domain: "weather" } } },
        {
          name: "mode",
          selector: {
            select: {
              mode: "dropdown",
              options: ["full", "compact"],
            },
          },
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

  static getStubConfig() {
    return {
      mode: "full",
    };
  }

  setConfig(config) {
    this._config = {
      entity: "",
      home_weather_entity: null,
      locations: [],
      mode: "full",
      show_radar: true,
      radar_entity: null,
      radar_url: null,
      outdoor_entities: [],
      outdoor_area_ids: [],
      excluded_entities: [],
      excluded_labels: [],
      vehicle_label: "vehicle",
      ...(config || {}),
    };
    this._lastSignature = "";
    if (this._hass && this.isConnected) {
      this._ensureForecasts();
      this._render(true);
    }
  }

  connectedCallback() {
    const cardMode = this._config.mode === "compact" ? "compact" : "full";
    const handoffEntityId = consumeWeatherLocationHandoff(cardMode);
    const hasWarmShell = Boolean(
      this._shellMode === cardMode &&
        this._lastSignature &&
        !handoffEntityId
    );
    if (!hasWarmShell) {
      this._selectedEntityId = handoffEntityId || null;
      this._selectedHourIndex = 0;
      this._expandedDayIndex = null;
      this._expandedAlertIds.clear();
      this._lastSignature = "";
      this._wasHourlySkeleton = false;
      this._wasDailySkeleton = false;
      this._pendingLocationFade = false;
      triggerCardMountFade(this);
    }
    document.addEventListener("visibilitychange", this._onVisibilityChange);
    if (this._liveTickTimer === null) {
      this._liveTickTimer = window.setInterval(() => {
        if (this.isConnected && !document.hidden && this._hass) {
          this._ensureForecasts();
          this._render(false);
        }
      }, 60 * 1000);
    }
    if (this._hass) {
      this._ensureForecasts();
      if (!hasWarmShell) {
        this._render(false);
      } else {
        window.requestAnimationFrame(() => {
          if (this.isConnected && this._hass) {
            this._render(false);
          }
        });
      }
    }
  }

  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this._onVisibilityChange);
    if (this._throttleTimer !== null) {
      window.clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
    if (this._liveTickTimer !== null) {
      window.clearInterval(this._liveTickTimer);
      this._liveTickTimer = null;
    }
    if (this._forecastRetryTimer !== null) {
      window.clearTimeout(this._forecastRetryTimer);
      this._forecastRetryTimer = null;
    }
    if (this._refreshSpinnerTimer !== null) {
      window.clearTimeout(this._refreshSpinnerTimer);
      this._refreshSpinnerTimer = null;
    }
    if (this._refreshRefetchTimer !== null) {
      window.clearTimeout(this._refreshRefetchTimer);
      this._refreshRefetchTimer = null;
    }
    if (this._config.mode === "compact") {
      expireWeatherLocationHandoffSoon("full", 1500);
    }
    this._cancelAlertAnimations();
    this._cancelDailyAnimations();
    this._cleanupOverflowObservers();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.isConnected) {
      return;
    }
    if (!this._lastSignature) {
      this._ensureForecasts();
      this._render(true);
      return;
    }
    if (this._throttleTimer !== null) {
      return;
    }
    this._throttleTimer = window.setTimeout(() => {
      this._throttleTimer = null;
      if (this.isConnected) {
        this._ensureForecasts();
        this._render(false);
      }
    }, 350);
  }

  getCardSize() {
    return this._config.mode === "compact" ? 6 : 10;
  }

  getGridOptions() {
    return {
      columns: "full",
    };
  }

  _cleanupOverflowObservers() {
    for (const cleanup of this._overflowObservers) {
      if (typeof cleanup === "function") {
        cleanup();
      } else {
        cleanup?.disconnect?.();
      }
    }
    this._overflowObservers = [];
  }

  _bindHorizontalOverflowFade(scrollEl) {
    if (!scrollEl) {
      return;
    }
    this._overflowObservers.push(attachStripOverflowFade(scrollEl));
    this._overflowObservers.push(attachMouseDragScroll(scrollEl));
  }

  _resolveLocationsModel() {
    if (!this._hass) {
      return { locations: [], activeLocation: null };
    }
    const discovery = discoverWeatherLocations(this._hass, this._config);
    const locations = discovery.locations;

    let activeLocation = null;
    if (this._selectedEntityId) {
      activeLocation = locations.find((loc) => loc.entityId === this._selectedEntityId) || null;
    }
    if (!activeLocation && this._config.entity) {
      activeLocation = locations.find((loc) => loc.entityId === this._config.entity) || null;
    }
    if (!activeLocation) {
      activeLocation = discovery.defaultLocation || locations[0] || null;
    }

    // Fallback when a standalone user explicitly configured a weather entity that was filtered out.
    if (!activeLocation && this._config.entity && this._hass.states?.[this._config.entity]) {
      const stateObj = this._hass.states[this._config.entity];
      const attrs = stateObj.attributes || {};
      activeLocation = {
        entityId: this._config.entity,
        name: attrs.friendly_name || this._config.entity,
        configName: null,
        isDynamic: false,
        isCurrentUserDynamic: false,
        isHome: true,
        includeOutdoorSensors: true,
        regionCode: String(attrs.region_code || ""),
        regionName: String(attrs.region_name || ""),
        latitude: attrs.latitude != null ? Number(attrs.latitude) : null,
        longitude: attrs.longitude != null ? Number(attrs.longitude) : null,
        activeAlerts: [],
        highestAlertLevel: "none",
        highestAlertRank: 1,
      };
    }

    return { locations, activeLocation };
  }

  _getForecastCacheKey(location) {
    if (!location?.entityId) {
      return null;
    }
    const stateAttrs = this._hass?.states?.[location.entityId]?.attributes || {};
    const lat = stateAttrs.latitude;
    const lon = stateAttrs.longitude;
    if (lat != null && lon != null && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lon))) {
      return `${location.entityId}@${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}`;
    }
    return location.entityId;
  }

  async _fetchLocationForecastIntoCache(location) {
    const entityId = location?.entityId || null;
    const cacheKey = this._getForecastCacheKey(location);
    if (!entityId || !cacheKey || !this._hass) {
      return null;
    }
    const stateObj = this._hass.states?.[entityId];
    const entityState = String(stateObj?.state || "").toLowerCase();
    const entityLastUpdated = String(stateObj?.last_updated || "");
    if (!stateObj || entityState === "unavailable" || entityState === "unknown") {
      return null;
    }

    const supportedFeatures = Number(stateObj?.attributes?.supported_features || 0);
    const supportsDaily = supportedFeatures === 0 || (supportedFeatures & 1) !== 0;
    const supportsHourly = supportedFeatures === 0 || (supportedFeatures & 2) !== 0;
    const supportsTwiceDaily = (supportedFeatures & 4) !== 0;

    const fetchType = async (forecastType) => {
      try {
        const wsResult = await this._hass.callWS({
          type: "call_service",
          domain: "weather",
          service: "get_forecasts",
          service_data: { type: forecastType },
          target: { entity_id: entityId },
          return_response: true,
        });
        const responseObj = wsResult?.response ?? wsResult;
        const list = responseObj?.[entityId]?.forecast;
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    };

    const [hourly, daily] = await Promise.all([
      supportsHourly ? fetchType("hourly") : Promise.resolve([]),
      supportsDaily
        ? fetchType("daily")
        : supportsTwiceDaily
          ? fetchType("twice_daily")
          : Promise.resolve([]),
    ]);

    // Legacy fallback if integration still stores forecast in attributes.
    const legacyForecast = Array.isArray(this._hass?.states?.[entityId]?.attributes?.forecast)
      ? this._hass.states[entityId].attributes.forecast
      : [];

    const entry = {
      hourly: hourly.length > 0 ? hourly : [],
      daily: daily.length > 0 ? daily : legacyForecast,
      fetchedAt: Date.now(),
      entityLastUpdated,
    };

    if (FORECAST_CACHE.size >= FORECAST_CACHE_MAX_ENTRIES && !FORECAST_CACHE.has(cacheKey)) {
      const oldestKey = FORECAST_CACHE.keys().next().value;
      if (oldestKey !== undefined) {
        FORECAST_CACHE.delete(oldestKey);
      }
    }
    FORECAST_CACHE.set(cacheKey, entry);
    return entry;
  }

  _prefetchOtherLocations(locations, activeEntityId) {
    if (!Array.isArray(locations) || locations.length <= 1 || !this._hass || !this.isConnected) {
      return;
    }
    const nowMs = Date.now();
    for (const loc of locations) {
      if (!loc?.entityId || loc.entityId === activeEntityId) {
        continue;
      }
      const cacheKey = this._getForecastCacheKey(loc);
      if (!cacheKey || FORECAST_PREFETCH_IN_FLIGHT.has(cacheKey)) {
        continue;
      }
      const existing = FORECAST_CACHE.get(cacheKey);
      if (
        existing &&
        (existing.hourly.length > 0 || existing.daily.length > 0) &&
        nowMs - existing.fetchedAt < FORECAST_TTL_MS
      ) {
        continue;
      }
      const st = this._hass.states?.[loc.entityId];
      const stVal = String(st?.state || "").toLowerCase();
      if (!st || stVal === "unavailable" || stVal === "unknown") {
        continue;
      }
      FORECAST_PREFETCH_IN_FLIGHT.add(cacheKey);
      this._fetchLocationForecastIntoCache(loc)
        .catch(() => null)
        .finally(() => {
          FORECAST_PREFETCH_IN_FLIGHT.delete(cacheKey);
        });
    }
  }

  async _ensureForecasts({ force = false } = {}) {
    const { locations, activeLocation } = this._resolveLocationsModel();
    const entityId = activeLocation?.entityId || null;
    const cacheKey = this._getForecastCacheKey(activeLocation);
    if (!entityId || !cacheKey || !this._hass) {
      return;
    }

    const stateObj = this._hass.states?.[entityId];
    const entityState = String(stateObj?.state || "").toLowerCase();
    const entityLastUpdated = String(stateObj?.last_updated || "");
    if (!stateObj || entityState === "unavailable" || entityState === "unknown") {
      if (this._forecastLoading) {
        this._forecastLoading = false;
        this._loadingCacheKey = null;
        if (this.isConnected) {
          this._render(false);
        }
      }
      return;
    }

    if (force) {
      FORECAST_CACHE.delete(cacheKey);
    }

    const nowMs = Date.now();
    const cached = FORECAST_CACHE.get(cacheKey);
    const hasCachedForecast = Boolean(
      cached && (cached.hourly.length > 0 || cached.daily.length > 0)
    );
    const didEntityRecoverSinceEmptyCache = Boolean(
      cached &&
        !hasCachedForecast &&
        entityLastUpdated &&
        cached.entityLastUpdated !== entityLastUpdated
    );
    if (didEntityRecoverSinceEmptyCache) {
      FORECAST_CACHE.delete(cacheKey);
    }

    const activeCached = didEntityRecoverSinceEmptyCache ? null : cached;
    const cacheTtlMs = hasCachedForecast
      ? FORECAST_TTL_MS
      : FORECAST_EMPTY_RETRY_TTL_MS;
    if (!force && activeCached && nowMs - activeCached.fetchedAt < cacheTtlMs) {
      if (
        activeCached.hourly !== this._hourlyForecast ||
        activeCached.daily !== this._dailyForecast ||
        this._forecastLoading
      ) {
        this._hourlyForecast = activeCached.hourly;
        this._dailyForecast = activeCached.daily;
        this._forecastLoading = false;
        this._loadingCacheKey = null;
        this._render(true);
      }
      this._prefetchOtherLocations(locations, entityId);
      return;
    }
    if (!force && this._loadingCacheKey === cacheKey) {
      return;
    }

    if (this._forecastRetryTimer !== null) {
      window.clearTimeout(this._forecastRetryTimer);
      this._forecastRetryTimer = null;
    }

    this._loadingCacheKey = cacheKey;
    this._forecastLoading = true;

    const entry = await this._fetchLocationForecastIntoCache(activeLocation);
    const resolvedHourly = entry?.hourly || [];
    const resolvedDaily = entry?.daily || [];

    // Discard out-of-order response if the user already switched to another location.
    const currentKey = this._getForecastCacheKey(this._resolveLocationsModel().activeLocation);
    if (currentKey !== cacheKey) {
      if (this._loadingCacheKey === cacheKey) {
        this._loadingCacheKey = null;
      }
      return;
    }

    this._hourlyForecast = resolvedHourly;
    this._dailyForecast = resolvedDaily;
    this._forecastLoading = false;
    this._loadingCacheKey = null;
    if (resolvedHourly.length === 0 && resolvedDaily.length === 0 && this.isConnected) {
      this._forecastRetryTimer = window.setTimeout(() => {
        this._forecastRetryTimer = null;
        if (this.isConnected && !document.hidden && this._hass) {
          this._ensureForecasts({ force: true });
        }
      }, FORECAST_EMPTY_RETRY_TTL_MS);
    }
    if (this.isConnected) {
      this._render(true);
      this._prefetchOtherLocations(locations, entityId);
    }
  }

  _openMoreInfo(entityId, blurElement = null) {
    if (blurElement) {
      try {
        blurElement.blur?.();
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur?.();
        }
      } catch {
        // Ignore focus blur errors.
      }
    }
    openMoreInfo(this, entityId, { haptic: "selection", blurElement });
  }

  _triggerManualRefresh(activeLocation, stateObj) {
    const buttonEntityId = activeLocation?.refreshButtonEntityId;
    if (!buttonEntityId || !this._hass) {
      return;
    }
    triggerHaptic("light");
    const cacheKey = this._getForecastCacheKey(activeLocation);
    if (cacheKey) {
      FORECAST_CACHE.delete(cacheKey);
    }
    this._isRefreshing = true;
    this._refreshBaselineUpdated = String(stateObj?.last_updated || "");
    this._lastSignature = "";
    this._render(false);

    Promise.resolve(
      this._hass.callService("button", "press", { entity_id: buttonEntityId })
    ).catch(() => {});

    if (this._refreshRefetchTimer !== null) {
      window.clearTimeout(this._refreshRefetchTimer);
    }
    this._refreshRefetchTimer = window.setTimeout(() => {
      this._refreshRefetchTimer = null;
      if (this.isConnected && this._hass) {
        this._ensureForecasts({ force: true });
      }
    }, 1500);

    if (this._refreshSpinnerTimer !== null) {
      window.clearTimeout(this._refreshSpinnerTimer);
    }
    this._refreshSpinnerTimer = window.setTimeout(() => {
      this._refreshSpinnerTimer = null;
      if (this._isRefreshing) {
        this._isRefreshing = false;
        this._refreshBaselineUpdated = "";
        if (this.isConnected && this._hass) {
          this._render(false);
        }
      }
    }, 2800);
  }

  _buildHourlySection(hours, tempUnit, precipUnit, windUnit, language, isCompact, displayTimeZone = null) {
    if (hours.length === 0) {
      if (this._forecastLoading) {
        this._wasHourlySkeleton = true;
        const skeletonPillsHtml = Array.from({ length: 8 })
          .map(
            () => `
              <div class="hour-skeleton-pill">
                <span class="mj-skeleton hour-skeleton-line" style="width:28px;height:10px;"></span>
                <span class="mj-skeleton hour-skeleton-circle"></span>
                <span class="mj-skeleton hour-skeleton-line" style="width:24px;height:12px;"></span>
              </div>
            `
          )
          .join("");
        return `
          <ha-card class="section-card" aria-busy="true">
            <div class="card-header">
              <ha-icon icon="mdi:clock-outline"></ha-icon>
              <span>${escapeHtml(translate("weather.hourly", language))}</span>
            </div>
            <div class="hourly-skeleton-wrap" aria-hidden="true">
              <div class="mj-skeleton hourly-skeleton-curve"></div>
              <div class="hourly-skeleton-row">${skeletonPillsHtml}</div>
            </div>
          </ha-card>
        `;
      }
      this._wasHourlySkeleton = false;
      return `
        <ha-card class="section-card">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${escapeHtml(translate("weather.hourly", language))}</span>
          </div>
          <div class="empty-msg">
            ${escapeHtml(translate("weather.no_forecast", language))}
          </div>
        </ha-card>
      `;
    }
    const animateHourlyReveal = this._wasHourlySkeleton || this._pendingLocationFade;
    this._wasHourlySkeleton = false;

    // Filter out elapsed hourly slots so staying on the page across an hour boundary stays accurate.
    const cutoffMs = Date.now() - 45 * 60 * 1000;
    const upcomingHours = hours.filter((slot) => {
      const slotMs = slot?.datetime ? Date.parse(slot.datetime) : NaN;
      return Number.isNaN(slotMs) || slotMs >= cutoffMs;
    });
    const sliced = (upcomingHours.length > 0 ? upcomingHours : hours).slice(0, 24);
    const temps = sliced.map((h) => Number(h.temperature)).filter((v) => !Number.isNaN(v));
    const minT = temps.length ? Math.min(...temps) : 0;
    const maxT = temps.length ? Math.max(...temps) : 10;
    const spanT = Math.max(2, maxT - minT);

    const precips = sliced.map((h) => Math.max(0, Number(h.precipitation || 0)));
    const maxPrecip = Math.max(1, ...precips);
    const hasAnyPrecip = precips.some((p) => p > 0);

    // Build SVG temperature curve + subtle precipitation bars aligned to each hour slot.
    const slotW = 58;
    const svgW = sliced.length * slotW;
    const svgH = 56;
    const padTop = 10;
    const padBottom = 10;
    const usableH = svgH - padTop - padBottom;

    const points = sliced.map((h, idx) => {
      const tVal = Number(h.temperature);
      const norm = Number.isNaN(tVal) ? 0.5 : (tVal - minT) / spanT;
      return {
        x: idx * slotW + slotW / 2,
        y: padTop + (1 - norm) * usableH,
      };
    });

    let lineD = "";
    for (let i = 0; i < points.length; i += 1) {
      const pt = points[i];
      if (i === 0) {
        lineD = `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      } else {
        const prev = points[i - 1];
        const midX = (prev.x + pt.x) / 2;
        lineD += ` C ${midX.toFixed(1)} ${prev.y.toFixed(1)}, ${midX.toFixed(1)} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      }
    }
    const areaD = `${lineD} L ${points[points.length - 1].x.toFixed(1)} ${svgH} L ${points[0].x.toFixed(1)} ${svgH} Z`;

    const precipBarsSvg = hasAnyPrecip
      ? sliced
          .map((h, idx) => {
            const val = Math.max(0, Number(h.precipitation || 0));
            if (val <= 0) return "";
            const barH = Math.max(4, (val / maxPrecip) * 20);
            const x = idx * slotW + slotW / 2 - 8;
            return `<rect x="${x.toFixed(1)}" y="${(svgH - barH).toFixed(1)}" width="16" height="${barH.toFixed(1)}" rx="3" fill="rgba(41, 182, 246, 0.35)" />`;
          })
          .join("")
      : "";

    const formatHourMeta = (hour) => {
      const condText = translate(`cond.${hour?.condition || ""}`, language);
      const windText =
        hour?.wind_speed != null
          ? `${Number(hour.wind_speed).toFixed(1)} ${windUnit}${
              hour.wind_bearing != null
                ? ` ${formatCompassDirection(hour.wind_bearing, language)}`
                : ""
            }`
          : "";
      const precipText =
        Number(hour?.precipitation || 0) >= 0.1
          ? `${Number(hour.precipitation).toFixed(1)} ${precipUnit}`
          : hour?.precipitation_probability >= 40
            ? `${Math.round(hour.precipitation_probability)}%`
            : "";
      return [condText, precipText, windText].filter(Boolean).join(" · ");
    };

    const activeIdx = Math.max(0, Math.min(sliced.length - 1, this._selectedHourIndex));
    const activeMetaText = formatHourMeta(sliced[activeIdx]);

    return `
      <ha-card class="section-card ${animateHourlyReveal ? "weather-reveal" : ""}">
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:clock-outline"></ha-icon>
            <span>${escapeHtml(translate("weather.hourly", language))}</span>
          </div>
          <span class="header-meta" id="hourly-meta">${escapeHtml(activeMetaText)}</span>
        </div>
        <div class="hourly-scroll-wrap" id="hourly-scroll-wrap">
          <button
            type="button"
            class="hourly-nav-btn prev"
            id="hourly-nav-prev"
            aria-label="${escapeHtml(translate("weather.scroll_left", language))}"
            title="${escapeHtml(translate("weather.scroll_left", language))}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
          <div class="hourly-scroll" id="hourly-scroll">
            <div class="hourly-inner" style="width:${svgW}px;">
            <svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" class="hourly-curve-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mjTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(66, 165, 245, 0.28)" />
                  <stop offset="100%" stop-color="rgba(66, 165, 245, 0.01)" />
                </linearGradient>
              </defs>
              ${precipBarsSvg}
              <path d="${areaD}" fill="url(#mjTempGrad)" />
              <path d="${lineD}" fill="none" stroke="#42a5f5" stroke-width="2.2" stroke-linecap="round" />
              ${points
                .map(
                  (pt, idx) => `
                    <circle
                      data-hour-dot-idx="${idx}"
                      cx="${pt.x.toFixed(1)}"
                      cy="${pt.y.toFixed(1)}"
                      r="${idx === activeIdx ? "4.4" : "2.4"}"
                      fill="${idx === activeIdx ? "#42a5f5" : "var(--ha-card-background, var(--card-background-color))"}"
                      stroke="#42a5f5"
                      stroke-width="2"
                    />
                  `
                )
                .join("")}
            </svg>
            <div class="hourly-strip">
              ${sliced
                .map((hour, idx) => {
                  const dt = new Date(hour.datetime);
                  const label =
                    idx === 0 ? translate("weather.now", language) : formatTimeHHMM(dt, displayTimeZone);
                  const icon = CONDITION_ICONS[hour.condition] || "mdi:weather-cloudy";
                  const precipVal = Number(hour.precipitation || 0);
                  const precipProb = Number(hour.precipitation_probability || 0);
                  const precipText =
                    precipVal >= 0.1
                      ? `${precipVal.toFixed(1)} ${precipUnit}`
                      : precipProb >= 40
                        ? `${Math.round(precipProb)}%`
                        : "";
                  return `
                    <button
                      type="button"
                      class="hour-pill ${idx === activeIdx ? "selected" : ""}"
                      data-hour-idx="${idx}"
                      data-hour-meta="${escapeHtml(formatHourMeta(hour))}"
                    >
                      <ha-ripple></ha-ripple>
                      <span class="hour-time">${escapeHtml(label)}</span>
                      <ha-icon class="hour-icon" icon="${icon}"></ha-icon>
                      <span class="hour-temp">${escapeHtml(formatTemp(hour.temperature, tempUnit))}</span>
                      <span class="hour-precip">${escapeHtml(precipText)}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>
          </div>
          <button
            type="button"
            class="hourly-nav-btn next"
            id="hourly-nav-next"
            aria-label="${escapeHtml(translate("weather.scroll_right", language))}"
            title="${escapeHtml(translate("weather.scroll_right", language))}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>
      </ha-card>
    `;
  }

  _buildDailySection(days, currentTemp, tempUnit, precipUnit, windUnit, language) {
    if (days.length === 0) {
      if (this._forecastLoading) {
        this._wasDailySkeleton = true;
        const skeletonRowsHtml = Array.from({ length: 7 })
          .map(
            (_, idx) => `
              <div class="daily-skeleton-row">
                <span class="mj-skeleton" style="width:38px;height:12px;border-radius:999px;"></span>
                <span class="mj-skeleton" style="width:20px;height:20px;border-radius:50%;"></span>
                <span class="mj-skeleton" style="width:26px;height:12px;border-radius:999px;"></span>
                <span class="mj-skeleton" style="flex:1;height:6px;border-radius:999px;margin:0 ${idx % 2 === 0 ? "8px" : "14px"};"></span>
                <span class="mj-skeleton" style="width:26px;height:12px;border-radius:999px;"></span>
              </div>
            `
          )
          .join("");
        return `
          <ha-card class="section-card" aria-busy="true">
            <div class="card-header">
              <ha-icon icon="mdi:calendar-week"></ha-icon>
              <span>${escapeHtml(translate("weather.daily", language))}</span>
            </div>
            <div class="daily-skeleton-list" aria-hidden="true">${skeletonRowsHtml}</div>
          </ha-card>
        `;
      }
      this._wasDailySkeleton = false;
      return "";
    }
    const animateDailyReveal = this._wasDailySkeleton || this._pendingLocationFade;
    this._wasDailySkeleton = false;
    const sliced = days.slice(0, 7);
    const allLows = sliced
      .map((d) => Number(d.templow ?? d.temperature))
      .filter((v) => !Number.isNaN(v));
    const allHighs = sliced
      .map((d) => Number(d.temperature))
      .filter((v) => !Number.isNaN(v));
    const weekMin = allLows.length ? Math.min(...allLows) : 0;
    const weekMax = allHighs.length ? Math.max(...allHighs) : 15;
    const weekSpan = Math.max(1, weekMax - weekMin);
    const locale = language === "da" ? "da-DK" : "en-GB";

    const rowsHtml = sliced
      .map((day, idx) => {
        const dt = new Date(day.datetime);
        let dayLabel =
          idx === 0
            ? translate("weather.today", language)
            : dt.toLocaleDateString(locale, { weekday: "short" });
        dayLabel = dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1).replace(/\.$/, "");

        const icon = CONDITION_ICONS[day.condition] || "mdi:weather-cloudy";
        const condText = translate(`cond.${day.condition || ""}`, language);
        const highVal = Number(day.temperature);
        const lowVal = Number(day.templow ?? day.temperature);
        const startPct = Math.max(0, Math.min(100, ((lowVal - weekMin) / weekSpan) * 100));
        const endPct = Math.max(startPct + 6, Math.min(100, ((highVal - weekMin) / weekSpan) * 100));
        const widthPct = Math.max(6, endPct - startPct);

        const lowColor = tempToRangeColor(lowVal, tempUnit);
        const highColor = tempToRangeColor(highVal, tempUnit);

        const precipVal = Number(day.precipitation || 0);
        const precipProb = Number(day.precipitation_probability || 0);
        const precipText =
          precipVal >= 0.1
            ? `${precipVal.toFixed(1)} ${precipUnit}`
            : precipProb >= 40
              ? `${Math.round(precipProb)}%`
              : "";

        let nowDotHtml = "";
        if (idx === 0 && !Number.isNaN(currentTemp)) {
          const nowPct = Math.max(startPct, Math.min(endPct, ((currentTemp - weekMin) / weekSpan) * 100));
          nowDotHtml = `<span class="range-now-dot" style="left:${nowPct.toFixed(1)}%;"></span>`;
        }

        const detailPills = [
          `<span class="daily-detail-chip"><ha-icon icon="${icon}"></ha-icon><span>${escapeHtml(condText)}</span></span>`,
        ];
        if (precipVal >= 0.1 || precipProb >= 15) {
          const rainParts = [];
          if (precipVal >= 0.1) rainParts.push(`${precipVal.toFixed(1)} ${precipUnit}`);
          if (precipProb >= 15) {
            rainParts.push(translate("scale.rain_chance", language, { percent: Math.round(precipProb) }));
          }
          detailPills.push(
            `<span class="daily-detail-chip"><ha-icon icon="mdi:weather-rainy"></ha-icon><span>${escapeHtml(rainParts.join(" · "))}</span></span>`
          );
        }
        if (day.wind_speed != null) {
          const windDir =
            day.wind_bearing != null ? ` ${formatCompassDirection(day.wind_bearing, language)}` : "";
          detailPills.push(
            `<span class="daily-detail-chip"><ha-icon icon="mdi:weather-windy"></ha-icon><span>${escapeHtml(`${Number(day.wind_speed).toFixed(1)} ${windUnit}${windDir}`)}</span></span>`
          );
        }
        if (day.humidity != null) {
          detailPills.push(
            `<span class="daily-detail-chip"><ha-icon icon="mdi:water-percent"></ha-icon><span>${Math.round(Number(day.humidity))}%</span></span>`
          );
        }

        const isExpanded = this._expandedDayIndex === idx;

        return `
          <div class="daily-item ${isExpanded ? "expanded" : ""}" data-day-item="${idx}">
            <button type="button" class="daily-row" data-day-idx="${idx}" aria-expanded="${isExpanded ? "true" : "false"}">
              <ha-ripple></ha-ripple>
              <span class="daily-day">${escapeHtml(dayLabel)}</span>
              <div class="daily-icon-col">
                <ha-icon icon="${icon}"></ha-icon>
                <span class="daily-precip">${escapeHtml(precipText)}</span>
              </div>
              <span class="daily-low">${escapeHtml(formatTemp(lowVal, tempUnit))}</span>
              <div class="daily-range-track">
                <div
                  class="daily-range-fill"
                  style="left:${startPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%;background:linear-gradient(90deg, ${lowColor} 0%, ${highColor} 100%);"
                ></div>
                ${nowDotHtml}
              </div>
              <span class="daily-high">${escapeHtml(formatTemp(highVal, tempUnit))}</span>
              <ha-icon class="daily-chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
            <div class="daily-details-wrap" ${isExpanded ? "" : "inert"}>
              <div class="daily-details">${detailPills.join("")}</div>
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <ha-card class="section-card ${animateDailyReveal ? "weather-reveal" : ""}">
        <div class="card-header">
          <ha-icon icon="mdi:calendar-week"></ha-icon>
          <span>${escapeHtml(translate("weather.daily", language))}</span>
        </div>
        <div class="daily-list">${rowsHtml}</div>
      </ha-card>
    `;
  }

  _buildSunCard(sunInfo, language, isCompact, displayTimeZone = null) {
    if (!sunInfo) {
      return "";
    }
    const statusText =
      sunInfo.polarState === "midnight_sun"
        ? translate("sun.midnight_sun", language)
        : sunInfo.polarState === "polar_night"
          ? translate("sun.polar_night", language)
          : sunInfo.minutesToTransition !== null
            ? sunInfo.isAboveHorizon
              ? translate("sun.until_sunset", language, {
                  duration: formatDurationMinutes(sunInfo.minutesToTransition, language),
                })
              : translate("sun.until_sunrise", language, {
                  duration: formatDurationMinutes(sunInfo.minutesToTransition, language),
                })
            : sunInfo.isAboveHorizon
              ? translate("sun.above_horizon", language)
              : translate("sun.below_horizon", language);

    const timeZoneTag = formatTimeZoneShort(new Date(), displayTimeZone, language);
    const daylightText =
      sunInfo.daylightMinutes !== null
        ? formatDurationMinutes(sunInfo.daylightMinutes, language)
        : "--";

    const scheduleHtml = isCompact
      ? `
        <div class="astro-foot-row">
          <span>${escapeHtml(translate("sun.daylight", language))}: <strong>${escapeHtml(daylightText)}</strong></span>
          ${
            sunInfo.elevation !== null
              ? `<span>${sunInfo.elevation.toFixed(1)}°</span>`
              : ""
          }
        </div>
      `
      : `
        <div class="sun-schedule">
          <div class="sun-step">
            <span class="sun-step-label">${escapeHtml(translate("sun.dawn", language))}</span>
            <span class="sun-step-time">${escapeHtml(formatTimeHHMM(sunInfo.nextDawn, displayTimeZone))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${escapeHtml(translate("sun.sunrise", language))}</span>
            <span class="sun-step-time">${escapeHtml(formatTimeHHMM(sunInfo.todayRise || sunInfo.nextRising, displayTimeZone))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${escapeHtml(translate("sun.noon", language))}</span>
            <span class="sun-step-time">${escapeHtml(formatTimeHHMM(sunInfo.nextNoon, displayTimeZone))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${escapeHtml(translate("sun.sunset", language))}</span>
            <span class="sun-step-time">${escapeHtml(formatTimeHHMM(sunInfo.todaySet || sunInfo.nextSetting, displayTimeZone))}</span>
          </div>
          <div class="sun-step">
            <span class="sun-step-label">${escapeHtml(translate("sun.dusk", language))}</span>
            <span class="sun-step-time">${escapeHtml(formatTimeHHMM(sunInfo.nextDusk, displayTimeZone))}</span>
          </div>
        </div>
        <div class="astro-foot-row">
          <span>${escapeHtml(translate("sun.daylight", language))}: <strong>${escapeHtml(daylightText)}</strong></span>
          ${
            sunInfo.elevation !== null
              ? `<span>${escapeHtml(translate("sun.elevation", language))}: <strong>${sunInfo.elevation.toFixed(1)}°</strong></span>`
              : ""
          }
          ${
            sunInfo.azimuth !== null
              ? `<span>${escapeHtml(translate("sun.azimuth", language))}: <strong>${Math.round(sunInfo.azimuth)}° ${escapeHtml(formatCompassDirection(sunInfo.azimuth, language))}</strong></span>`
              : ""
          }
        </div>
      `;

    const isClickable = Boolean(sunInfo.entityId);
    const titleLabel = timeZoneTag
      ? `${translate("sun.title", language)} · ${timeZoneTag}`
      : translate("sun.title", language);

    return `
      <ha-card
        class="section-card astro-card ${isClickable ? "clickable" : ""}"
        ${isClickable ? `data-more-info="${escapeHtml(sunInfo.entityId)}" tabindex="0" role="button"` : ""}
      >
        ${isClickable ? `<ha-ripple></ha-ripple>` : ""}
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:weather-sunny" style="color:#ffb300;"></ha-icon>
            <span>${escapeHtml(titleLabel)}</span>
          </div>
          <span class="header-meta">${escapeHtml(statusText)}</span>
        </div>
        ${buildSunArcSvg(sunInfo, isCompact, displayTimeZone)}
        ${scheduleHtml}
      </ha-card>
    `;
  }

  _buildMoonCard(hass, activeLocation, language, isCompact) {
    const nowDate = new Date();
    const moonEntityId = discoverMoonEntity(hass);
    const moonAstro = computeMoonAstronomy(nowDate);
    const officialState = moonEntityId ? hass?.states?.[moonEntityId]?.state : null;
    const phaseKey =
      officialState && TRANSLATIONS.en[`moon.phase.${officialState}`]
        ? officialState
        : moonAstro.computedPhaseKey;
    const phaseLabel = translate(`moon.phase.${phaseKey}`, language);
    const displayTimeZone = activeLocation?.timezone || null;
    const isSouthernHemisphere =
      activeLocation?.latitude != null && Number(activeLocation.latitude) < 0;

    const nextFullFmt = formatPhaseDateShort(moonAstro.nextFullMoon, nowDate, language, displayTimeZone);
    const nextNewFmt = formatPhaseDateShort(moonAstro.nextNewMoon, nowDate, language, displayTimeZone);
    const ageFormatted =
      language === "da"
        ? moonAstro.ageDays.toFixed(1).replace(".", ",")
        : moonAstro.ageDays.toFixed(1);

    return `
      <ha-card
        class="section-card astro-card ${moonEntityId ? "clickable" : ""}"
        ${moonEntityId ? `data-more-info="${escapeHtml(moonEntityId)}" tabindex="0" role="button"` : ""}
      >
        ${moonEntityId ? `<ha-ripple></ha-ripple>` : ""}
        <div class="card-header-row">
          <div class="card-header">
            <ha-icon icon="mdi:moon-waning-crescent" style="color:#f3d98b;"></ha-icon>
            <span>${escapeHtml(translate("moon.title", language))}</span>
          </div>
          <span class="header-meta">${escapeHtml(translate("moon.illumination", language, { percent: moonAstro.illuminationPercent }))}</span>
        </div>
        <div class="moon-main">
          ${buildMoonDiscSvg(moonAstro.phaseFraction, isCompact ? 46 : 56, isSouthernHemisphere)}
          <div class="moon-info">
            <div class="moon-phase-name">${escapeHtml(phaseLabel)}</div>
            <div class="moon-age">${escapeHtml(translate("moon.age", language, { days: ageFormatted }))}</div>
          </div>
        </div>
        <div class="moon-events ${isCompact ? "compact" : ""}">
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-full" style="color:#f3d98b;"></ha-icon>
              <span>${escapeHtml(translate("moon.next_full", language))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${escapeHtml(nextFullFmt.dateTime)}</strong>
              <span class="moon-rel">${escapeHtml(nextFullFmt.relative)}</span>
            </span>
          </div>
          <div class="moon-event-row">
            <span class="moon-event-label">
              <ha-icon icon="mdi:moon-new" style="color:var(--secondary-text-color);"></ha-icon>
              <span>${escapeHtml(translate("moon.next_new", language))}</span>
            </span>
            <span class="moon-event-val">
              <strong>${escapeHtml(nextNewFmt.dateTime)}</strong>
              <span class="moon-rel">${escapeHtml(nextNewFmt.relative)}</span>
            </span>
          </div>
        </div>
      </ha-card>
    `;
  }

  _buildLocationSwitcherHtml(locations, activeEntityId, language) {
    if (!Array.isArray(locations) || locations.length <= 1) {
      return "";
    }
    const chipsHtml = locations
      .map((loc) => {
        const isSelected = loc.entityId === activeEntityId;
        const label =
          loc.isCurrentUserDynamic && !loc.configName
            ? translate("weather.my_location", language)
            : loc.name;
        const hasAlert = loc.highestAlertRank >= 2;
        const alertStyle = hasAlert ? getAlertLevelStyle(loc.highestAlertLevel) : null;
        return `
          <button
            type="button"
            class="loc-chip ${isSelected ? "selected" : ""}"
            data-location-entity="${escapeHtml(loc.entityId)}"
            aria-pressed="${isSelected ? "true" : "false"}"
          >
            <ha-ripple></ha-ripple>
            ${
              loc.isCurrentUserDynamic
                ? `<ha-icon class="loc-chip-icon" icon="mdi:crosshairs-gps"></ha-icon>`
                : ""
            }
            <span class="loc-chip-label">${escapeHtml(label)}</span>
            ${
              hasAlert && alertStyle
                ? `<span class="loc-alert-dot" style="background:${alertStyle.fg};" aria-hidden="true"></span>`
                : ""
            }
          </button>
        `;
      })
      .join("");

    return `
      <div class="location-switcher-scroll" id="location-switcher-scroll" role="tablist">
        <div class="location-switcher-strip">${chipsHtml}</div>
      </div>
    `;
  }

  _cancelDailyAnimations(dayIndex = null) {
    if (dayIndex !== null) {
      const runningAnimations = this._dailyAnimations.get(dayIndex);
      if (Array.isArray(runningAnimations)) {
        for (const animation of runningAnimations) {
          try {
            animation?.cancel?.();
          } catch {
            // Ignore already-finished animations.
          }
        }
      }
      this._dailyAnimations.delete(dayIndex);
      return;
    }
    for (const runningAnimations of this._dailyAnimations.values()) {
      if (Array.isArray(runningAnimations)) {
        for (const animation of runningAnimations) {
          try {
            animation?.cancel?.();
          } catch {
            // Ignore already-finished animations.
          }
        }
      }
    }
    this._dailyAnimations.clear();
  }

  _toggleDailyItem(nextIndex) {
    const previousIndex = this._expandedDayIndex;
    const resolvedNextIndex = previousIndex === nextIndex ? null : nextIndex;
    this._expandedDayIndex = resolvedNextIndex;

    const itemElements = Array.from(this.shadowRoot?.querySelectorAll("[data-day-item]") || []);
    if (itemElements.length === 0) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isSwappingDays =
      previousIndex !== null &&
      resolvedNextIndex !== null &&
      previousIndex !== resolvedNextIndex;

    // Collect items whose visual state needs to transition (or has an in-flight animation).
    const transitions = [];
    for (const itemElement of itemElements) {
      const itemIndex = Number(itemElement.getAttribute("data-day-item"));
      const shouldExpand = itemIndex === resolvedNextIndex;
      const toggleButton = itemElement.querySelector("[data-day-idx]");
      toggleButton?.setAttribute("aria-expanded", shouldExpand ? "true" : "false");

      const wasExpanded = itemElement.classList.contains("expanded");
      const hasRunningAnimation = this._dailyAnimations.has(itemIndex);
      if (wasExpanded === shouldExpand && !hasRunningAnimation) {
        continue;
      }

      const detailsWrap = itemElement.querySelector(".daily-details-wrap");
      const detailsInner = itemElement.querySelector(".daily-details");
      if (!detailsWrap) {
        itemElement.classList.toggle("expanded", shouldExpand);
        itemElement.classList.remove("is-collapsing");
        continue;
      }

      // Measure current visual height before cancelling any mid-flight animation (prevents jumps on rapid taps).
      const startHeight = detailsWrap.getBoundingClientRect().height;
      transitions.push({
        itemIndex,
        itemElement,
        detailsWrap,
        detailsInner,
        shouldExpand,
        startHeight,
      });
    }

    if (transitions.length === 0) {
      return;
    }

    for (const transition of transitions) {
      this._cancelDailyAnimations(transition.itemIndex);
      transition.detailsWrap.style.height = "";

      if (prefersReducedMotion || typeof transition.detailsWrap.animate !== "function") {
        transition.itemElement.classList.remove("is-collapsing");
        transition.itemElement.classList.toggle("expanded", transition.shouldExpand);
        if (transition.shouldExpand) {
          transition.detailsWrap.removeAttribute("inert");
        } else {
          transition.detailsWrap.setAttribute("inert", "");
        }
        transition.skipAnimation = true;
        continue;
      }

      if (transition.shouldExpand) {
        transition.itemElement.classList.remove("is-collapsing");
        transition.itemElement.classList.add("expanded");
        transition.detailsWrap.removeAttribute("inert");
      } else {
        transition.itemElement.classList.remove("expanded");
        transition.itemElement.classList.add("is-collapsing");
      }
    }

    // Batch target-height reads after class mutations so switching days triggers only one layout pass.
    for (const transition of transitions) {
      if (transition.skipAnimation) {
        continue;
      }
      transition.endHeight = transition.shouldExpand
        ? (transition.detailsInner?.getBoundingClientRect().height ||
            transition.detailsWrap.scrollHeight ||
            0)
        : 0;
    }

    // Use matching duration & easing when swapping days so collapsing + expanding cancel out net height shift.
    const swapDurationMs = 210;
    for (const transition of transitions) {
      if (transition.skipAnimation) {
        continue;
      }
      const { itemIndex, itemElement, detailsWrap, detailsInner, shouldExpand, startHeight, endHeight } =
        transition;

      if (Math.abs(endHeight - startHeight) < 0.5) {
        itemElement.classList.remove("is-collapsing");
        detailsWrap.style.height = "";
        if (!shouldExpand) {
          detailsWrap.setAttribute("inert", "");
        }
        continue;
      }

      const durationMs = isSwappingDays ? swapDurationMs : shouldExpand ? 220 : 185;
      detailsWrap.style.height = `${endHeight}px`;
      const heightAnimation = detailsWrap.animate(
        [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
        {
          duration: durationMs,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        }
      );

      const activeAnimations = [heightAnimation];
      if (detailsInner && typeof detailsInner.animate === "function") {
        const innerAnimation = shouldExpand
          ? detailsInner.animate(
              [
                { opacity: 0, transform: "translateY(-4px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              {
                duration: 185,
                delay: 25,
                easing: "cubic-bezier(0.2, 0, 0, 1)",
                fill: "backwards",
              }
            )
          : detailsInner.animate(
              [
                { opacity: 1, transform: "translateY(0)" },
                { opacity: 0, transform: "translateY(-3px)" },
              ],
              {
                duration: 130,
                easing: "ease",
                fill: "forwards",
              }
            );
        activeAnimations.push(innerAnimation);
      }

      this._dailyAnimations.set(itemIndex, activeAnimations);

      const finalize = () => {
        if (this._dailyAnimations.get(itemIndex) !== activeAnimations) {
          return;
        }
        this._dailyAnimations.delete(itemIndex);
        for (const animation of activeAnimations) {
          try {
            animation?.cancel?.();
          } catch {
            // Ignore cleanup errors.
          }
        }
        detailsWrap.style.height = "";
        itemElement.classList.remove("is-collapsing");
        if (!shouldExpand) {
          detailsWrap.setAttribute("inert", "");
        }
      };

      if (heightAnimation?.finished && typeof heightAnimation.finished.then === "function") {
        heightAnimation.finished.then(finalize, finalize);
      } else {
        window.setTimeout(finalize, durationMs + 30);
      }
    }
  }

  _cancelAlertAnimations(alertKey = null) {
    if (alertKey !== null) {
      const running = this._alertAnimations.get(alertKey);
      if (Array.isArray(running)) {
        for (const anim of running) {
          try {
            anim?.cancel?.();
          } catch {
            // Ignore already-finished animations.
          }
        }
      }
      this._alertAnimations.delete(alertKey);
      return;
    }
    for (const running of this._alertAnimations.values()) {
      if (Array.isArray(running)) {
        for (const anim of running) {
          try {
            anim?.cancel?.();
          } catch {
            // Ignore already-finished animations.
          }
        }
      }
    }
    this._alertAnimations.clear();
  }

  _toggleAlertCard(cardEl, toggleBtn, alertKey) {
    if (!cardEl || !alertKey) {
      return;
    }
    triggerHaptic("selection");
    const isNowExpanded = !this._expandedAlertIds.has(alertKey);
    if (isNowExpanded) {
      this._expandedAlertIds.add(alertKey);
    } else {
      this._expandedAlertIds.delete(alertKey);
    }
    toggleBtn?.setAttribute("aria-expanded", isNowExpanded ? "true" : "false");

    const contentWrap = cardEl.querySelector(".alert-content-wrap");
    const extraDetails = cardEl.querySelector(".alert-extra-details");
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this._cancelAlertAnimations(alertKey);

    if (
      !contentWrap ||
      prefersReducedMotion ||
      typeof contentWrap.animate !== "function"
    ) {
      cardEl.classList.remove("is-collapsing");
      cardEl.classList.toggle("expanded", isNowExpanded);
      if (contentWrap) {
        contentWrap.style.height = "";
      }
      if (extraDetails) {
        if (isNowExpanded) {
          extraDetails.removeAttribute("inert");
        } else {
          extraDetails.setAttribute("inert", "");
        }
      }
      return;
    }

    // Measure current rendered height (works seamlessly even mid-flight on rapid taps).
    const startHeight = contentWrap.getBoundingClientRect().height;
    contentWrap.style.height = "";

    let endHeight = 0;
    if (isNowExpanded) {
      cardEl.classList.remove("is-collapsing");
      cardEl.classList.add("expanded");
      extraDetails?.removeAttribute("inert");
      endHeight = contentWrap.getBoundingClientRect().height;
    } else {
      cardEl.classList.remove("is-collapsing");
      cardEl.classList.remove("expanded");
      // Measure the natural collapsed target height (2-line description or 0px).
      endHeight = contentWrap.getBoundingClientRect().height;
      // Keep full description + extra details laid out during slide-up so nothing snaps early.
      cardEl.classList.add("is-collapsing");
    }

    if (Math.abs(endHeight - startHeight) < 0.5) {
      cardEl.classList.remove("is-collapsing");
      if (!isNowExpanded) {
        extraDetails?.setAttribute("inert", "");
      }
      return;
    }

    contentWrap.style.height = `${endHeight}px`;
    const durationMs = isNowExpanded ? 240 : 210;
    const heightAnim = contentWrap.animate(
      [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
      {
        duration: durationMs,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      }
    );

    const activeAnims = [heightAnim];
    if (extraDetails && typeof extraDetails.animate === "function") {
      const detailsAnim = isNowExpanded
        ? extraDetails.animate(
            [
              { opacity: 0, transform: "translateY(-4px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 200,
              delay: 35,
              easing: "cubic-bezier(0.2, 0, 0, 1)",
              fill: "backwards",
            }
          )
        : extraDetails.animate(
            [
              { opacity: 1, transform: "translateY(0)" },
              { opacity: 0, transform: "translateY(-3px)" },
            ],
            {
              duration: 145,
              easing: "ease",
              fill: "forwards",
            }
          );
      activeAnims.push(detailsAnim);
    }

    this._alertAnimations.set(alertKey, activeAnims);

    const finalize = () => {
      if (this._alertAnimations.get(alertKey) !== activeAnims) {
        return;
      }
      this._alertAnimations.delete(alertKey);
      for (const anim of activeAnims) {
        try {
          anim?.cancel?.();
        } catch {
          // Ignore cleanup errors.
        }
      }
      contentWrap.style.height = "";
      cardEl.classList.remove("is-collapsing");
      if (!isNowExpanded) {
        extraDetails?.setAttribute("inert", "");
      }
    };

    heightAnim.onfinish = finalize;
  }

  _buildAlertsHtml(activeAlerts, language) {
    if (!Array.isArray(activeAlerts) || activeAlerts.length === 0) {
      return "";
    }
    return `
      <div class="alerts-stack">
        ${activeAlerts
          .map((alertItem, idx) => {
            const alertKey = String(alertItem.id || `${alertItem.entityId}:${idx}`);
            const levelStyle = getAlertLevelStyle(alertItem.level);
            const alertIcon = getAlertIcon(alertItem.type, alertItem.level);
            const levelLabel = translate(`weather.alert_level_${alertItem.level}`, language);
            const timeRange = formatAlertTimeRange(alertItem.onset, alertItem.expires, language);
            const hasDescription = Boolean(alertItem.description);
            const hasExtraDetails = Boolean(
              alertItem.description || alertItem.impacts || alertItem.instruction
            );
            const isExpanded = this._expandedAlertIds.has(alertKey);
            const metaLine = [levelLabel, timeRange].filter(Boolean).join(" · ");

            if (!hasExtraDetails) {
              return `
                <ha-card
                  class="alert-banner clickable"
                  data-more-info="${escapeHtml(alertItem.entityId)}"
                  tabindex="0"
                  role="button"
                  style="--alert-fg:${levelStyle.fg};--alert-bg:${levelStyle.bg};--alert-border:${levelStyle.border};--mj-ripple-color:${levelStyle.fg};"
                >
                  <ha-ripple></ha-ripple>
                  <div class="alert-main-row">
                    <div class="alert-icon"><ha-icon icon="${escapeHtml(alertIcon)}"></ha-icon></div>
                    <div class="alert-body">
                      <div class="alert-meta">${escapeHtml(metaLine)}</div>
                      <div class="alert-title">${escapeHtml(alertItem.headline || alertItem.event)}</div>
                    </div>
                  </div>
                </ha-card>
              `;
            }

            return `
              <ha-card
                class="alert-banner expandable ${hasDescription ? "has-description" : ""} ${isExpanded ? "expanded" : ""}"
                data-alert-card="${escapeHtml(alertKey)}"
                style="--alert-fg:${levelStyle.fg};--alert-bg:${levelStyle.bg};--alert-border:${levelStyle.border};--mj-ripple-color:${levelStyle.fg};"
              >
                <ha-ripple></ha-ripple>
                <button
                  type="button"
                  class="alert-toggle-btn"
                  data-alert-toggle="${escapeHtml(alertKey)}"
                  aria-expanded="${isExpanded ? "true" : "false"}"
                >
                  <div class="alert-icon"><ha-icon icon="${escapeHtml(alertIcon)}"></ha-icon></div>
                  <div class="alert-body">
                    <div class="alert-meta">${escapeHtml(metaLine)}</div>
                    <div class="alert-title">${escapeHtml(alertItem.headline || alertItem.event)}</div>
                  </div>
                  <ha-icon class="alert-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
                <div class="alert-content-shell">
                  <div class="alert-content-wrap">
                    <div class="alert-content-inner">
                      ${
                        hasDescription
                          ? `<p class="alert-paragraph alert-description">${escapeHtml(alertItem.description)}</p>`
                          : ""
                      }
                      <div class="alert-extra-details" ${isExpanded ? "" : "inert"}>
                        ${
                          alertItem.impacts
                            ? `
                              <div class="alert-subblock">
                                <div class="alert-sublabel">${escapeHtml(translate("weather.alert_impacts", language))}</div>
                                <p class="alert-paragraph">${escapeHtml(alertItem.impacts)}</p>
                              </div>
                            `
                            : ""
                        }
                        ${
                          alertItem.instruction
                            ? `
                              <div class="alert-subblock">
                                <div class="alert-sublabel">${escapeHtml(translate("weather.alert_instruction", language))}</div>
                                <p class="alert-paragraph">${escapeHtml(alertItem.instruction)}</p>
                              </div>
                            `
                            : ""
                        }
                        <div class="alert-footer-actions">
                          <button
                            type="button"
                            class="alert-more-btn"
                            data-more-info="${escapeHtml(alertItem.entityId)}"
                          >
                            <ha-ripple></ha-ripple>
                            <ha-icon icon="mdi:information-outline"></ha-icon>
                            <span>${escapeHtml(translate("weather.alert_details", language))}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </ha-card>
            `;
          })
          .join("")}
      </div>
    `;
  }

  _render(force = false) {
    if (!this.shadowRoot || !this._hass) {
      return;
    }

    const language = resolveLanguage(this._config, this._hass);
    const { locations, activeLocation } = this._resolveLocationsModel();
    const weatherEntityId = activeLocation?.entityId || null;
    const stateObj = weatherEntityId ? this._hass.states?.[weatherEntityId] : null;

    if (this.isConnected && !document.hidden) {
      const alertSummary = collectHomeRelevantWeatherAlerts(this._hass, this._config);
      if (alertSummary.warnings.length > 0) {
        markAttentionSeen("weather_alerts", buildWeatherAlertFingerprint(alertSummary));
      }
    }

    if (!stateObj || !activeLocation) {
      this._shellMode = null;
      this._mountedRadarKey = "";
      this.shadowRoot.innerHTML = `
        <ha-card style="padding:20px;text-align:center;color:var(--secondary-text-color);">
          ${escapeHtml(translate("weather.empty", language))}
        </ha-card>
      `;
      return;
    }

    // If a manual refresh was triggered and the weather entity just updated, refetch forecasts immediately.
    if (
      this._isRefreshing &&
      this._refreshBaselineUpdated &&
      stateObj.last_updated &&
      String(stateObj.last_updated) !== this._refreshBaselineUpdated
    ) {
      this._isRefreshing = false;
      this._refreshBaselineUpdated = "";
      if (this._refreshSpinnerTimer !== null) {
        window.clearTimeout(this._refreshSpinnerTimer);
        this._refreshSpinnerTimer = null;
      }
      if (this._refreshRefetchTimer !== null) {
        window.clearTimeout(this._refreshRefetchTimer);
        this._refreshRefetchTimer = null;
      }
      this._ensureForecasts({ force: true });
    }

    const isCompact = this._config.mode === "compact";
    const attrs = stateObj.attributes || {};
    const condition = String(stateObj.state || "cloudy");
    const currentTemp = Number(attrs.temperature);
    const tempUnit = attrs.temperature_unit || "°C";
    const windUnit = attrs.wind_speed_unit || "km/h";
    const precipUnit = attrs.precipitation_unit || "mm";
    const pressureUnit = attrs.pressure_unit || "hPa";
    const visibilityUnit = attrs.visibility_unit || "km";
    const displayTimeZone = activeLocation.timezone || null;
    const sunInfo = computeSunInfoForLocation(this._hass, activeLocation);
    const moonEntityId = discoverMoonEntity(this._hass);
    const moonStateVal = moonEntityId ? this._hass.states?.[moonEntityId]?.state : "";
    const outdoorSensors = activeLocation.includeOutdoorSensors
      ? discoverOutdoorSensors(this._hass, this._config)
      : [];
    const activeAlerts = activeLocation.activeAlerts || [];
    const locationContextLabel = resolveLocationContextLabel(this._hass, activeLocation);
    let resolvedUvIndex = null;
    if (attrs.uv_index != null && !Number.isNaN(Number(attrs.uv_index))) {
      resolvedUvIndex = Number(attrs.uv_index);
    } else if (activeLocation.uvEntityId && this._hass.states?.[activeLocation.uvEntityId]) {
      const siblingUvRaw = this._hass.states[activeLocation.uvEntityId].state;
      const siblingUvNum = Number(siblingUvRaw);
      if (
        siblingUvRaw !== "unavailable" &&
        siblingUvRaw !== "unknown" &&
        siblingUvRaw !== "" &&
        !Number.isNaN(siblingUvNum) &&
        Number.isFinite(siblingUvNum)
      ) {
        resolvedUvIndex = siblingUvNum;
      }
    }

    const nowDate = new Date();
    const localDayKey = `${nowDate.getFullYear()}-${nowDate.getMonth() + 1}-${nowDate.getDate()}`;
    const moonAstro = computeMoonAstronomy(nowDate);
    const sunSig = sunInfo
      ? [
          sunInfo.isComputed ? "C" : "E",
          sunInfo.polarState,
          sunInfo.isAboveHorizon ? 1 : 0,
          sunInfo.elevation != null ? Math.round(sunInfo.elevation * 10) : "",
          sunInfo.azimuth != null ? Math.round(sunInfo.azimuth) : "",
          sunInfo.dayProgress != null ? Math.round(sunInfo.dayProgress * 200) : "",
          sunInfo.minutesToTransition ?? "",
          sunInfo.todayRise ? sunInfo.todayRise.getTime() : "",
          sunInfo.todaySet ? sunInfo.todaySet.getTime() : "",
        ].join(":")
      : "none";
    const moonSig = `${moonStateVal}:${moonAstro.illuminationPercent.toFixed(1)}:${moonAstro.ageDays.toFixed(1)}:${localDayKey}`;
    const coordSig =
      activeLocation.latitude != null && activeLocation.longitude != null
        ? `${activeLocation.latitude.toFixed(3)},${activeLocation.longitude.toFixed(3)}`
        : "";
    const hourlyWindowKey = `${this._hourlyForecast.length}:${this._hourlyForecast[0]?.datetime || ""}:${Math.floor(nowDate.getTime() / (15 * 60 * 1000))}`;
    const dailyWindowKey = `${this._dailyForecast.length}:${this._dailyForecast[0]?.datetime || ""}`;
    const alertTimeBucket =
      activeAlerts.length > 0 ? Math.floor(nowDate.getTime() / (5 * 60 * 1000)) : 0;
    const radarEntityPic =
      activeLocation.radarEntityId && this._hass.states?.[activeLocation.radarEntityId]
        ? String(this._hass.states[activeLocation.radarEntityId]?.attributes?.entity_picture || "")
        : "";

    const signature = [
      language,
      this._config.mode,
      weatherEntityId,
      locationContextLabel,
      coordSig,
      displayTimeZone || "",
      locations.map((loc) => `${loc.entityId}:${loc.name}:${loc.highestAlertLevel}`).join(","),
      condition,
      attrs.temperature,
      attrs.humidity,
      attrs.wind_speed,
      attrs.wind_bearing,
      attrs.pressure,
      attrs.cloud_coverage,
      resolvedUvIndex,
      sunSig,
      moonSig,
      hourlyWindowKey,
      dailyWindowKey,
      this._forecastLoading ? 1 : 0,
      this._isRefreshing ? 1 : 0,
      activeLocation.refreshButtonEntityId || "",
      activeLocation.radarEntityId || "",
      radarEntityPic,
      this._config.show_radar !== false ? 1 : 0,
      outdoorSensors.map((s) => `${s.entityId}:${s.value}`).join(","),
      activeAlerts
        .map((a) => `${a.id}:${a.level}:${a.headline}:${a.description}:${a.expires || ""}`)
        .join(","),
      alertTimeBucket,
    ].join("|");

    if (!force && signature === this._lastSignature) {
      return;
    }
    this._lastSignature = signature;

    const prevHourlyScroll = this.shadowRoot.getElementById("hourly-scroll")?.scrollLeft || 0;
    const prevSwitcherScroll =
      this.shadowRoot.getElementById("location-switcher-scroll")?.scrollLeft || 0;
    this._cleanupOverflowObservers();

    const accent = CONDITION_ACCENTS[condition] || CONDITION_ACCENTS.partlycloudy;
    const condIcon = CONDITION_ICONS[condition] || "mdi:weather-partly-cloudy";
    const condLabel = translate(`cond.${condition}`, language);

    const apparentRaw =
      attrs.apparent_temperature != null
        ? Number(attrs.apparent_temperature)
        : tempUnit === "°C"
          ? computeFeelsLikeCelsius(currentTemp, Number(attrs.wind_speed), windUnit, Number(attrs.humidity))
          : null;
    const showFeelsLike =
      apparentRaw !== null &&
      !Number.isNaN(apparentRaw) &&
      Math.abs(apparentRaw - currentTemp) >= 0.8;

    const todayForecast = this._dailyForecast[0] || null;
    const todayHigh = todayForecast?.temperature != null ? formatTemp(todayForecast.temperature, tempUnit) : "";
    const todayLow = todayForecast?.templow != null ? formatTemp(todayForecast.templow, tempUnit) : "";
    const todayPrecip =
      todayForecast?.precipitation != null && Number(todayForecast.precipitation) > 0
        ? `${Number(todayForecast.precipitation).toFixed(1)} ${precipUnit}`
        : "";

    const windBearing = attrs.wind_bearing != null ? Number(attrs.wind_bearing) : null;
    const windDirText = windBearing !== null ? formatCompassDirection(windBearing, language) : "";
    const windDisplay =
      attrs.wind_speed != null
        ? `${Number(attrs.wind_speed).toFixed(1)} ${windUnit}${windDirText ? ` · ${windDirText}` : ""}`
        : "";

    const hasHeroPills = Boolean(
      windDisplay || attrs.humidity != null || todayPrecip || attrs.pressure != null
    );
    const heroPillsHtml = hasHeroPills
      ? `
        <div class="hero-pills">
          ${
            windDisplay
              ? `
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-windy"></ha-icon>
                  <span>${escapeHtml(windDisplay)}</span>
                </span>
              `
              : ""
          }
          ${
            attrs.humidity != null
              ? `
                <span class="hero-pill">
                  <ha-icon icon="mdi:water-percent"></ha-icon>
                  <span>${Math.round(Number(attrs.humidity))}%</span>
                </span>
              `
              : ""
          }
          ${
            todayPrecip
              ? `
                <span class="hero-pill">
                  <ha-icon icon="mdi:weather-rainy"></ha-icon>
                  <span>${escapeHtml(todayPrecip)}</span>
                </span>
              `
              : attrs.pressure != null
                ? `
                  <span class="hero-pill">
                    <ha-icon icon="mdi:gauge"></ha-icon>
                    <span>${Math.round(Number(attrs.pressure))} ${escapeHtml(pressureUnit)}</span>
                  </span>
                `
                : ""
          }
        </div>
      `
      : "";

    const heroLocationHtml = locationContextLabel
      ? `
        <div class="hero-location">
          <ha-icon icon="${activeLocation.isCurrentUserDynamic ? "mdi:crosshairs-gps" : "mdi:map-marker-outline"}"></ha-icon>
          <span>${escapeHtml(locationContextLabel)}</span>
        </div>
      `
      : "";

    const refreshBtnHtml = activeLocation.refreshButtonEntityId
      ? `
        <button
          type="button"
          class="hero-refresh-btn ${this._isRefreshing ? "is-refreshing" : ""}"
          id="weather-refresh-btn"
          title="${escapeHtml(translate("weather.refresh", language))}"
          aria-label="${escapeHtml(translate("weather.refresh", language))}"
        >
          <ha-ripple></ha-ripple>
          <ha-icon icon="mdi:refresh"></ha-icon>
        </button>
      `
      : "";

    const heroCardHtml = `
      <ha-card
        class="hero-card clickable"
        data-more-info="${escapeHtml(weatherEntityId)}"
        tabindex="0"
        role="button"
        style="--hero-fg:${accent.fg};--hero-tint:${accent.tint};--hero-border:${accent.border};--mj-ripple-color:${accent.fg};"
      >
        <ha-ripple></ha-ripple>
        <div class="hero-top">
          <div class="hero-icon-box">
            <ha-icon icon="${condIcon}"></ha-icon>
          </div>
          <div class="hero-temp-block">
            <div class="hero-temp">${escapeHtml(formatTemp(currentTemp, tempUnit, 1))}</div>
            <div class="hero-cond">${escapeHtml(condLabel)}</div>
            ${heroLocationHtml}
          </div>
          <div class="hero-right">
            ${refreshBtnHtml}
            <div class="hero-right-meta">
              ${
                todayHigh && todayLow
                  ? `<div class="hero-hl">${escapeHtml(translate("weather.high_low", language, { high: todayHigh, low: todayLow }))}</div>`
                  : ""
              }
              ${
                showFeelsLike
                  ? `<div class="hero-feels">${escapeHtml(translate("weather.feels_like", language, { temp: formatTemp(apparentRaw, tempUnit) }))}</div>`
                  : ""
              }
            </div>
          </div>
        </div>
        ${heroPillsHtml}
      </ha-card>
    `;

    // Build detailed clickable metric tiles for full mode with human-readable descriptors.
    let metricsCardHtml = "";
    if (!isCompact) {
      const findOutdoorSensorForClass = (targetClass) =>
        outdoorSensors.find((s) => s.deviceClass === targetClass)?.entityId || weatherEntityId;

      const metricTiles = [];
      if (attrs.wind_speed != null) {
        const arrowRotation = windBearing !== null ? (windBearing + 180) % 360 : 0;
        const beaufortText = describeWindBeaufort(attrs.wind_speed, windUnit, language);
        const windSubParts = [
          windDirText ? `${windDirText} · ${beaufortText}` : beaufortText,
          attrs.wind_gust_speed != null
            ? translate("weather.gust", language, {
                value: `${Number(attrs.wind_gust_speed).toFixed(1)} ${windUnit}`,
              })
            : "",
        ].filter(Boolean);
        metricTiles.push({
          label: translate("weather.wind", language),
          value: `${Number(attrs.wind_speed).toFixed(1)} ${windUnit}`,
          sub: windSubParts.join(" · "),
          icon: windBearing !== null ? "mdi:navigation" : "mdi:weather-windy",
          iconRotate: windBearing !== null ? arrowRotation : null,
          color: "#26a69a",
          targetEntityId: findOutdoorSensorForClass("wind_speed"),
        });
      }
      if (attrs.humidity != null) {
        metricTiles.push({
          label: translate("weather.humidity", language),
          value: `${Math.round(Number(attrs.humidity))}%`,
          sub:
            attrs.dew_point != null
              ? translate("weather.dew_point", language, {
                  value: formatTemp(attrs.dew_point, tempUnit, 1),
                })
              : "",
          icon: "mdi:water-percent",
          color: "#29b6f6",
          targetEntityId: findOutdoorSensorForClass("humidity"),
        });
      }
      if (attrs.pressure != null) {
        metricTiles.push({
          label: translate("weather.pressure", language),
          value: `${Math.round(Number(attrs.pressure))} ${pressureUnit}`,
          sub: describePressure(attrs.pressure, pressureUnit, language),
          icon: "mdi:gauge",
          color: "#7e57c2",
          targetEntityId: findOutdoorSensorForClass("atmospheric_pressure"),
        });
      }
      if (attrs.cloud_coverage != null) {
        metricTiles.push({
          label: translate("weather.clouds", language),
          value: `${Math.round(Number(attrs.cloud_coverage))}%`,
          sub: describeClouds(attrs.cloud_coverage, language),
          icon: "mdi:cloud-outline",
          color: "#90a4ae",
          targetEntityId: weatherEntityId,
        });
      }
      if (resolvedUvIndex != null) {
        const uvMeta = describeUvIndex(resolvedUvIndex, language);
        metricTiles.push({
          label: translate("weather.uv", language),
          value: resolvedUvIndex.toFixed(1),
          sub: uvMeta.label,
          icon: "mdi:sun-wireless-outline",
          color: uvMeta.color,
          targetEntityId:
            activeLocation.uvEntityId ||
            findOutdoorSensorForClass("uv_index") ||
            weatherEntityId,
        });
      }
      if (attrs.visibility != null) {
        metricTiles.push({
          label: translate("weather.visibility", language),
          value: `${Number(attrs.visibility).toFixed(1)} ${visibilityUnit}`,
          sub: "",
          icon: "mdi:eye-outline",
          color: "#42a5f5",
          targetEntityId: weatherEntityId,
        });
      }
      if (showFeelsLike) {
        metricTiles.push({
          label: translate("weather.feels_like_label", language),
          value: formatTemp(apparentRaw, tempUnit, 1),
          sub: "",
          icon: "mdi:thermometer",
          color: tempToRangeColor(apparentRaw, tempUnit),
          targetEntityId: weatherEntityId,
        });
      }
      if (todayPrecip) {
        metricTiles.push({
          label: translate("weather.precipitation", language),
          value: todayPrecip,
          sub: translate("weather.today", language),
          icon: "mdi:weather-rainy",
          color: "#29b6f6",
          targetEntityId: findOutdoorSensorForClass("precipitation"),
        });
      }

      if (metricTiles.length > 0) {
        metricsCardHtml = `
          <div class="metrics-grid">
            ${metricTiles
              .map(
                (m) => `
                  <ha-card
                    class="metric-tile clickable"
                    data-more-info="${escapeHtml(m.targetEntityId || weatherEntityId)}"
                    tabindex="0"
                    role="button"
                  >
                    <ha-ripple></ha-ripple>
                    <div class="metric-icon" style="color:${m.color};background:color-mix(in srgb, ${m.color} 16%, transparent);">
                      <ha-icon icon="${m.icon}" ${m.iconRotate !== null && m.iconRotate !== undefined ? `style="transform:rotate(${m.iconRotate}deg);"` : ""}></ha-icon>
                    </div>
                    <div class="metric-body">
                      <div class="metric-label">${escapeHtml(m.label)}</div>
                      <div class="metric-value">${escapeHtml([m.value, m.sub].filter(Boolean).join(" · "))}</div>
                    </div>
                  </ha-card>
                `
              )
              .join("")}
          </div>
        `;
      }
    }

    const switcherHtml = this._buildLocationSwitcherHtml(locations, weatherEntityId, language);
    const alertsHtml = this._buildAlertsHtml(activeAlerts, language);

    const outdoorCardHtml =
      !isCompact && outdoorSensors.length > 0
        ? `
          <ha-card class="section-card">
            <div class="card-header">
              <ha-icon icon="mdi:thermometer-lines"></ha-icon>
              <span>${escapeHtml(translate("weather.measured_outside", language))}</span>
            </div>
            <div class="outdoor-list">
              ${outdoorSensors
                .map(
                  (sensor) => `
                    <button type="button" class="outdoor-row" data-more-info="${escapeHtml(sensor.entityId)}">
                      <span class="outdoor-name">${escapeHtml(sensor.name)}</span>
                      <span class="outdoor-val">${escapeHtml(sensor.value)}</span>
                    </button>
                  `
                )
                .join("")}
            </div>
          </ha-card>
        `
        : "";

    const hourlyHtml = this._buildHourlySection(
      this._hourlyForecast,
      tempUnit,
      precipUnit,
      windUnit,
      language,
      isCompact,
      displayTimeZone
    );
    const dailyHtml = isCompact
      ? ""
      : this._buildDailySection(
          this._dailyForecast,
          currentTemp,
          tempUnit,
          precipUnit,
          windUnit,
          language
        );
    const sunCardHtml = this._buildSunCard(sunInfo, language, isCompact, displayTimeZone);
    const moonCardHtml = this._buildMoonCard(this._hass, activeLocation, language, isCompact);

    const targetShellMode = isCompact ? "compact" : "full";
    if (this._shellMode !== targetShellMode) {
      this._shellMode = targetShellMode;
      this._mountedRadarKey = "";
      this._mountedRadarEntityPicture = "";
      const shellStructureHtml = isCompact
        ? `
          <div class="weather-stack compact">
            <div id="weather-switcher-slot"></div>
            <div id="weather-alerts-slot"></div>
            <div id="weather-compact-body-slot"></div>
            <div id="weather-radar-slot"></div>
          </div>
        `
        : `
          <div class="weather-full-root">
            <div id="weather-switcher-slot"></div>
            <div id="weather-alerts-slot"></div>
            <div class="weather-top-grid" id="weather-top-slot"></div>
            <div class="weather-columns">
              <div class="weather-col" id="weather-left-slot"></div>
              <div class="weather-col">
                <div class="weather-col" id="weather-right-top-slot"></div>
                <div id="weather-radar-slot"></div>
              </div>
            </div>
          </div>
        `;

      this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getSkeletonCss()}
        ${getImageFadeCss("img.radar-img")}
        .weather-reveal {
          animation: mjFadeSlideIn var(--mj-dur-base, 180ms) var(--mj-ease-decelerate, ease-out);
        }
        .hourly-skeleton-wrap {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 4px 0 2px;
        }
        .hourly-skeleton-curve {
          height: 52px;
          border-radius: 12px;
          width: 100%;
        }
        .hourly-skeleton-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(44px, 1fr));
          gap: 8px;
          padding: 4px 2px;
        }
        .hour-skeleton-pill {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 6px 2px;
        }
        .hour-skeleton-line {
          border-radius: 999px;
        }
        .hour-skeleton-circle {
          width: 20px;
          height: 20px;
          border-radius: 50%;
        }
        .daily-skeleton-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .daily-skeleton-row {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 38px;
          border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .daily-skeleton-row:last-child {
          border-bottom: none;
        }
        .hourly-curve-svg circle[data-hour-dot-idx] {
          transition: r 150ms var(--mj-ease-decelerate, ease-out), fill 150ms ease;
        }
        .hero-refresh-btn {
          appearance: none;
          border: none;
          width: 30px;
          height: 30px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          margin-bottom: 8px;
          transition: background-color 140ms ease, color 140ms ease, transform 90ms ease;
          --mdc-icon-size: 17px;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".hero-refresh-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .hero-refresh-btn:active {
          transform: scale(0.92);
        }
        .hero-refresh-btn.is-refreshing ha-icon {
          animation: mjSpin 0.9s linear infinite;
          color: var(--primary-color, #03a9f4);
        }
        .loc-chip:focus-visible,
        .hour-pill:focus-visible,
        .daily-row:focus-visible,
        .hero-refresh-btn:focus-visible,
        .radar-open-link:focus-visible,
        ha-card.clickable:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .radar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .radar-header-right {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .radar-mode-toggle {
          display: inline-flex;
          align-items: center;
          padding: 2px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.08);
          gap: 2px;
        }
        .radar-mode-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--secondary-text-color);
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          height: 24px;
          padding: 0 9px;
          border-radius: 999px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: background-color 140ms ease, color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss(".radar-mode-btn", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        .radar-mode-btn.active {
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
        }
        .radar-header-left {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          --mdc-icon-size: 18px;
        }
        .radar-header-left ha-icon {
          color: var(--primary-color, #03a9f4);
        }
        .radar-open-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          text-decoration: none;
          font-size: 11.5px;
          font-weight: 500;
          --mdc-icon-size: 13px;
          transition: background-color 140ms ease, color 140ms ease;
        }
        ${getNativeRippleSurfaceCss(".radar-open-link", { hoverOpacity: "0.08", pressedOpacity: "0.14" })}
        #weather-radar-slot {
          contain: layout style;
        }
        .radar-frame-wrap {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          max-height: 360px;
          border-radius: 10px;
          overflow: hidden;
          contain: layout paint style;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
        }
        .weather-stack.compact .radar-frame-wrap {
          aspect-ratio: auto;
          height: 220px;
        }
        .radar-iframe {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
          display: block;
        }
        .radar-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .weather-root {
          width: 100%;
          container-type: inline-size;
          container-name: weather-root;
        }
        .weather-stack,
        .weather-full-root {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .compact-top-grid,
        .weather-top-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          align-items: start;
        }
        .weather-columns {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
          align-items: start;
        }
        @container weather-root (min-width: 660px) {
          .weather-full-root {
            gap: 12px;
          }
          .weather-top-grid {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
            gap: 12px;
            align-items: stretch;
          }
          .weather-top-grid > ha-card {
            height: 100%;
            box-sizing: border-box;
          }
          .weather-top-grid > ha-card.hero-card {
            justify-content: space-between;
          }
          .weather-top-grid .hero-top {
            flex: 1;
          }
          .weather-top-grid .hero-pills {
            padding-top: 10px;
            border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          }
          .weather-top-grid .empty-msg {
            margin: auto 0;
          }
          .weather-columns {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
            gap: 12px;
          }
        }
        .weather-col {
          container-type: inline-size;
          container-name: weather-col;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        ha-card.clickable {
          cursor: pointer;
          transition: background-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss("ha-card.clickable", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        ha-card.hero-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background:
            linear-gradient(135deg, var(--hero-tint) 0%, transparent 68%),
            var(--ha-card-background, var(--card-background-color));
          border-color: var(--hero-border);
        }
        .hero-top {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .hero-icon-box {
          width: 56px;
          height: 56px;
          border-radius: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--hero-tint);
          color: var(--hero-fg);
          --mdc-icon-size: 34px;
          flex-shrink: 0;
        }
        .hero-temp-block {
          flex: 1;
          min-width: 0;
        }
        .hero-temp {
          font-size: 32px;
          font-weight: 600;
          line-height: 1.08;
          letter-spacing: -0.02em;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .hero-cond {
          font-size: 14px;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin-top: 2px;
        }
        .hero-location {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-top: 3px;
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          --mdc-icon-size: 13px;
          max-width: 100%;
        }
        .hero-location span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .location-switcher-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          overscroll-behavior-x: contain;
          touch-action: pan-x pan-y;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          margin: 0 -2px;
          padding: 2px;
        }
        .location-switcher-scroll::-webkit-scrollbar {
          display: none;
        }
        .location-switcher-scroll.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 24px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 24px), transparent 100%);
        }
        .location-switcher-scroll.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 100%);
        }
        .location-switcher-scroll.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 24px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 24px, #000 calc(100% - 24px), transparent 100%);
        }
        .location-switcher-strip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .loc-chip {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.22)));
          background: var(--ha-card-background, var(--card-background-color));
          color: var(--primary-text-color);
          border-radius: 999px;
          height: 34px;
          padding: 0 13px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
        }
        ${getNativeRippleSurfaceCss(".loc-chip", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".hour-pill", { hoverOpacity: "0.06", pressedOpacity: "0.12" })}
        ${getNativeRippleSurfaceCss(".daily-row", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        .loc-chip-label {
          line-height: normal;
        }
        .loc-chip.selected {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.52);
          color: var(--primary-color, #03a9f4);
          font-weight: 600;
          --mj-ripple-color: var(--primary-color, #03a9f4);
        }
        .loc-chip-icon {
          --mdc-icon-size: 15px;
          color: var(--primary-color, #03a9f4);
          flex-shrink: 0;
        }
        .loc-alert-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .hero-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          justify-content: space-between;
          align-self: stretch;
          gap: 10px;
          flex-shrink: 0;
          text-align: right;
        }
        .hero-right-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 3px;
        }
        .hero-hl {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .hero-feels {
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .hero-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          font-size: 12px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          --mdc-icon-size: 15px;
        }
        .hero-pill ha-icon {
          color: var(--secondary-text-color);
        }
        ha-card.section-card {
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .card-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }
        .card-header {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-text-color);
          --mdc-icon-size: 18px;
          flex-shrink: 0;
        }
        .card-header ha-icon {
          color: var(--secondary-text-color);
        }
        .header-meta {
          font-size: 12px;
          font-weight: 500;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: right;
          min-width: 0;
        }
        .empty-msg {
          padding: 16px 8px;
          text-align: center;
          font-size: 13px;
          color: var(--secondary-text-color);
        }
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @container weather-col (min-width: 520px) {
          .metrics-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        ha-card.metric-tile {
          min-height: 56px;
          box-sizing: border-box;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .metric-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .metric-body {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
        }
        .metric-label {
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .metric-value {
          font-size: 12px;
          font-weight: 400;
          line-height: 16px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hourly-scroll-wrap {
          position: relative;
        }
        .hourly-nav-btn {
          display: none;
        }
        @media (hover: hover) and (pointer: fine) {
          .hourly-nav-btn {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            z-index: 2;
            appearance: none;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.24)));
            background: var(--ha-card-background, var(--card-background-color));
            color: var(--primary-text-color);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            cursor: pointer;
            opacity: 0;
            pointer-events: none;
            --mdc-icon-size: 18px;
            --ha-ripple-color: var(--primary-text-color);
            --ha-ripple-hover-opacity: 0.08;
            --ha-ripple-pressed-opacity: 0.16;
            -webkit-tap-highlight-color: transparent;
            transition: opacity 150ms ease, transform 120ms ease, background-color 120ms ease;
          }
          .hourly-nav-btn.prev {
            left: 2px;
          }
          .hourly-nav-btn.next {
            right: 2px;
          }
          .hourly-scroll-wrap.can-scroll-left .hourly-nav-btn.prev,
          .hourly-scroll-wrap.can-scroll-right .hourly-nav-btn.next {
            opacity: 0.92;
            pointer-events: auto;
          }
          .hourly-nav-btn:hover {
            opacity: 1 !important;
          }
          .hourly-nav-btn:active {
            transform: translateY(-50%) scale(0.92);
          }
          .hourly-nav-btn:focus-visible {
            outline: 2px solid var(--primary-color, #03a9f4);
            outline-offset: 2px;
          }
        }
        .hourly-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          overscroll-behavior-x: contain;
          touch-action: pan-x pan-y;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          margin: 0 -4px;
          padding: 0 4px;
          cursor: grab;
          user-select: none;
          -webkit-user-select: none;
        }
        .hourly-scroll.is-dragging {
          cursor: grabbing;
        }
        .hourly-scroll.is-dragging * {
          cursor: grabbing !important;
        }
        .hourly-scroll::-webkit-scrollbar {
          display: none;
        }
        .hourly-scroll.has-more-right {
          -webkit-mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 26px), transparent 100%);
          mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 26px), transparent 100%);
        }
        .hourly-scroll.has-more-left {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 100%);
        }
        .hourly-scroll.has-more-left.has-more-right {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 calc(100% - 26px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 26px, #000 calc(100% - 26px), transparent 100%);
        }
        .hourly-inner {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 100%;
        }
        .hourly-curve-svg {
          display: block;
        }
        .hourly-strip {
          display: flex;
        }
        .hour-pill {
          appearance: none;
          border: 1px solid transparent;
          background: transparent;
          width: 58px;
          padding: 6px 2px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          font-family: inherit;
          color: var(--primary-text-color);
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, border-color 120ms ease;
        }
        .hour-pill.selected {
          background: rgba(66, 165, 245, 0.14);
          border-color: rgba(66, 165, 245, 0.32);
        }
        .hour-time {
          font-size: 11px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .hour-icon {
          --mdc-icon-size: 20px;
          color: var(--primary-text-color);
        }
        .hour-temp {
          font-size: 13px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }
        .hour-precip {
          font-size: 10px;
          font-weight: 600;
          color: #29b6f6;
          min-height: 12px;
          font-variant-numeric: tabular-nums;
        }
        .daily-list {
          display: flex;
          flex-direction: column;
        }
        .daily-item {
          border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .daily-item:last-child {
          border-bottom: none;
        }
        .daily-row {
          appearance: none;
          border: none;
          background: transparent;
          width: 100%;
          font-family: inherit;
          text-align: left;
          cursor: pointer;
          display: grid;
          grid-template-columns: 48px 76px 32px minmax(56px, 1fr) 32px 16px;
          align-items: center;
          gap: 6px;
          padding: 9px 2px;
          -webkit-tap-highlight-color: transparent;
        }
        .daily-day {
          font-size: 13.5px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
        }
        .daily-icon-col {
          display: flex;
          align-items: center;
          gap: 5px;
          --mdc-icon-size: 20px;
          color: var(--primary-text-color);
          min-width: 0;
        }
        .daily-precip {
          font-size: 11px;
          font-weight: 600;
          color: #29b6f6;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .daily-low,
        .daily-high {
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        .daily-low {
          color: var(--secondary-text-color);
        }
        .daily-high {
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .daily-range-track {
          position: relative;
          height: 6px;
          border-radius: 999px;
          background: rgba(127, 127, 127, 0.2);
          overflow: visible;
        }
        .daily-range-fill {
          position: absolute;
          top: 0;
          bottom: 0;
          border-radius: 999px;
        }
        .daily-chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          --mdc-icon-size: 16px;
          transition: transform var(--mj-dur-base, 180ms) var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1));
        }
        .daily-item.expanded .daily-chevron {
          transform: rotate(180deg);
          opacity: 0.9;
        }
        .daily-details-wrap {
          overflow: hidden;
          height: 0;
          contain: layout style;
        }
        .daily-item.expanded .daily-details-wrap,
        .daily-item.is-collapsing .daily-details-wrap {
          height: auto;
        }
        .daily-details {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 2px 2px 10px;
        }
        .daily-detail-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 9px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--primary-text-color);
          font-size: 11.5px;
          font-weight: 500;
          --mdc-icon-size: 14px;
          font-variant-numeric: tabular-nums;
        }
        .daily-detail-chip ha-icon {
          color: var(--secondary-text-color);
        }
        .range-now-dot {
          position: absolute;
          top: 50%;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: #ffffff;
          border: 2px solid var(--ha-card-background, var(--card-background-color));
          box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
        }
        .astro-pair {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 10px;
        }
        .astro-pair > ha-card.astro-card {
          height: 100%;
          box-sizing: border-box;
        }
        @container weather-root (min-width: 500px) {
          .astro-pair {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .astro-pair.single {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @container weather-root (min-width: 640px) {
          .weather-stack.compact {
            gap: 12px;
          }
          .compact-top-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            align-items: stretch;
          }
          .compact-top-grid > ha-card {
            height: 100%;
            box-sizing: border-box;
          }
          .compact-top-grid > ha-card.hero-card {
            justify-content: space-between;
          }
          .compact-top-grid .hero-top {
            flex: 1;
          }
          .compact-top-grid .hero-pills {
            padding-top: 10px;
            border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
          }
          .compact-top-grid .empty-msg {
            margin: auto 0;
          }
          .weather-stack.compact .astro-pair {
            gap: 12px;
          }
        }
        .sun-arc-svg {
          width: 100%;
          max-width: 360px;
          max-height: 112px;
          height: auto;
          display: block;
          margin: 0 auto;
        }
        .weather-stack.compact .sun-arc-svg {
          max-width: 300px;
          max-height: 86px;
        }
        .weather-stack.compact .astro-foot-row,
        .weather-stack.compact .moon-events {
          margin-top: auto;
        }
        .sun-svg-label {
          fill: var(--secondary-text-color);
          font-size: 11px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }
        .sun-schedule {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 4px;
          padding-top: 4px;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .sun-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .sun-step-label {
          font-size: 10.5px;
          color: var(--secondary-text-color);
        }
        .sun-step-time {
          font-size: 12px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .astro-foot-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 6px 10px;
          font-size: 12px;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .astro-foot-row strong {
          color: var(--primary-text-color);
          font-weight: 600;
        }
        .moon-main {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .moon-svg {
          flex-shrink: 0;
          display: block;
        }
        .moon-info {
          min-width: 0;
          flex: 1;
        }
        .moon-phase-name {
          font-size: 15px;
          font-weight: 600;
          color: var(--primary-text-color);
        }
        .moon-age {
          font-size: 12px;
          color: var(--secondary-text-color);
          margin-top: 2px;
          font-variant-numeric: tabular-nums;
        }
        .moon-events {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-top: 6px;
          border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.14));
        }
        .moon-event-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12.5px;
        }
        .moon-event-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--secondary-text-color);
          --mdc-icon-size: 15px;
        }
        .moon-event-val {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        .moon-rel {
          font-size: 11px;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .outdoor-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .outdoor-row {
          appearance: none;
          border: none;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          padding: 8px 10px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          width: 100%;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
        }
        .outdoor-name {
          font-size: 13px;
          color: var(--primary-text-color);
        }
        .outdoor-val {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .alerts-stack {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        ha-card.alert-banner {
          padding: 0;
          display: flex;
          flex-direction: column;
          background: var(--alert-bg, rgba(var(--rgb-error-color, 244, 67, 54), 0.14));
          border-color: var(--alert-border, rgba(var(--rgb-error-color, 244, 67, 54), 0.35));
          overflow: hidden;
        }
        ha-card.alert-banner.expandable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        ${getNativeRippleSurfaceCss("ha-card.alert-banner.expandable", { hoverOpacity: "0.05", pressedOpacity: "0.11" })}
        ha-card.alert-banner.expandable:has(.alert-toggle-btn:focus-visible) {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .alert-main-row,
        .alert-toggle-btn {
          appearance: none;
          border: none;
          background: transparent;
          width: 100%;
          padding: 12px 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
          font-family: inherit;
          color: inherit;
          box-sizing: border-box;
        }
        .alert-toggle-btn {
          cursor: pointer;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card.alert-banner.has-description .alert-toggle-btn {
          padding: 12px 14px 4px;
        }
        .alert-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: color-mix(in srgb, var(--alert-fg, #f44336) 20%, transparent);
          color: var(--alert-fg, var(--error-color, #f44336));
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
        }
        .alert-body {
          min-width: 0;
          flex: 1;
        }
        .alert-meta {
          font-size: 11px;
          font-weight: 600;
          color: var(--alert-fg, var(--error-color, #f44336));
          line-height: 1.25;
        }
        .alert-title {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--primary-text-color);
          margin-top: 1px;
        }
        .alert-chevron {
          color: var(--secondary-text-color);
          --mdc-icon-size: 18px;
          flex-shrink: 0;
          transition: transform 240ms var(--mj-ease-standard, cubic-bezier(0.2, 0, 0, 1));
        }
        ha-card.alert-banner.expanded .alert-chevron {
          transform: rotate(180deg);
        }
        .alert-content-shell {
          padding: 0 14px 0 62px;
        }
        ha-card.alert-banner.has-description .alert-content-shell {
          padding: 0 14px 12px 62px;
        }
        .alert-content-wrap {
          overflow: hidden;
        }
        ha-card.alert-banner.expandable:not(.has-description):not(.expanded):not(.is-collapsing) .alert-content-wrap {
          height: 0;
        }
        .alert-content-inner {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        ha-card.alert-banner.expandable:not(.has-description) .alert-content-inner {
          padding-bottom: 12px;
        }
        .alert-paragraph {
          margin: 0;
          font-size: 12.5px;
          line-height: 1.45;
          color: var(--primary-text-color);
          white-space: pre-line;
        }
        .alert-description {
          color: var(--secondary-text-color);
          transition: color 200ms ease;
        }
        ha-card.alert-banner.expandable:not(.expanded):not(.is-collapsing) .alert-description {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        ha-card.alert-banner.expanded .alert-description {
          color: var(--primary-text-color);
        }
        .alert-extra-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        ha-card.alert-banner.expandable:not(.expanded):not(.is-collapsing) .alert-extra-details {
          display: none;
        }
        .alert-subblock {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .alert-sublabel {
          font-size: 11px;
          font-weight: 600;
          color: var(--secondary-text-color);
        }
        .alert-footer-actions {
          display: flex;
          justify-content: flex-start;
          padding-top: 2px;
        }
        .alert-more-btn {
          appearance: none;
          border: 1px solid var(--alert-border, rgba(127, 127, 127, 0.3));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.06);
          color: var(--primary-text-color);
          border-radius: 999px;
          min-height: 30px;
          padding: 4px 12px;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          --mdc-icon-size: 14px;
          --mj-ripple-color: var(--alert-fg, var(--primary-text-color));
          -webkit-tap-highlight-color: transparent;
          transition: background-color 120ms ease, transform 90ms ease;
        }
        ${getNativeRippleSurfaceCss(".alert-more-btn", { hoverOpacity: "0.08", pressedOpacity: "0.16" })}
        .alert-more-btn:active {
          transform: scale(0.96);
        }
        .alert-more-btn:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        ${getReducedMotionCss()}
      </style>
      <div class="weather-root">${shellStructureHtml}</div>
    `;
    }

    const switcherSlot = this.shadowRoot.getElementById("weather-switcher-slot");
    if (switcherSlot) {
      switcherSlot.style.display = switcherHtml ? "" : "none";
      switcherSlot.innerHTML = switcherHtml;
    }

    const alertsSlot = this.shadowRoot.getElementById("weather-alerts-slot");
    if (alertsSlot) {
      this._cancelAlertAnimations();
      alertsSlot.style.display = alertsHtml ? "" : "none";
      alertsSlot.innerHTML = alertsHtml;
    }

    if (isCompact) {
      const compactBodySlot = this.shadowRoot.getElementById("weather-compact-body-slot");
      if (compactBodySlot) {
        compactBodySlot.innerHTML = `
          <div class="weather-stack compact">
            <div class="compact-top-grid">
              ${heroCardHtml}
              ${hourlyHtml}
            </div>
            <div class="astro-pair ${sunCardHtml ? "" : "single"}">
              ${sunCardHtml}
              ${moonCardHtml}
            </div>
          </div>
        `;
      }
      this._syncRadarSlot(activeLocation, language);
    } else {
      const topSlot = this.shadowRoot.getElementById("weather-top-slot");
      if (topSlot) {
        topSlot.innerHTML = `${heroCardHtml}${hourlyHtml}`;
      }
      const leftSlot = this.shadowRoot.getElementById("weather-left-slot");
      if (leftSlot) {
        leftSlot.innerHTML = `${metricsCardHtml}${outdoorCardHtml}${sunCardHtml}${moonCardHtml}`;
      }
      const rightTopSlot = this.shadowRoot.getElementById("weather-right-top-slot");
      if (rightTopSlot) {
        this._cancelDailyAnimations();
        rightTopSlot.innerHTML = `${dailyHtml}`;
      }
      this._syncRadarSlot(activeLocation, language);
    }

    this._pendingLocationFade = false;

    const refreshBtn = this.shadowRoot.getElementById("weather-refresh-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        this._triggerManualRefresh(activeLocation, stateObj);
      });
    }

    const switcherScroll = this.shadowRoot.getElementById("location-switcher-scroll");
    if (switcherScroll) {
      if (prevSwitcherScroll > 0) {
        window.requestAnimationFrame(() => {
          switcherScroll.scrollLeft = prevSwitcherScroll;
        });
      }
      this._bindHorizontalOverflowFade(switcherScroll);
    }

    // Location switcher click handlers.
    this.shadowRoot.querySelectorAll("[data-location-entity]").forEach((locBtn) => {
      locBtn.addEventListener("click", () => {
        const nextEntityId = locBtn.getAttribute("data-location-entity");
        if (!nextEntityId || nextEntityId === weatherEntityId) {
          return;
        }
        triggerHaptic("selection");
        this._selectedEntityId = nextEntityId;
        this._selectedHourIndex = 0;
        this._expandedDayIndex = null;
        this._expandedAlertIds.clear();
        const nextModel = this._resolveLocationsModel();
        const nextCacheKey = this._getForecastCacheKey(nextModel.activeLocation);
        const warmCached = nextCacheKey ? FORECAST_CACHE.get(nextCacheKey) : null;
        if (warmCached && (warmCached.hourly.length > 0 || warmCached.daily.length > 0)) {
          this._hourlyForecast = warmCached.hourly;
          this._dailyForecast = warmCached.daily;
          this._forecastLoading = false;
        } else {
          this._hourlyForecast = [];
          this._dailyForecast = [];
        }
        this._lastSignature = "";
        this._pendingLocationFade = true;
        if (this._config.mode === "compact") {
          setWeatherLocationHandoff(nextEntityId, { targetMode: "full", ttlMs: 60000 });
        }
        this._ensureForecasts();
        this._render(false);
      });
    });

    // In-place alert expand/collapse with smooth height animation and whole-card tap target.
    this.shadowRoot.querySelectorAll("[data-alert-card]").forEach((cardEl) => {
      const alertKey = cardEl.getAttribute("data-alert-card");
      const toggleBtn = cardEl.querySelector("[data-alert-toggle]");
      if (!alertKey) {
        return;
      }
      cardEl.addEventListener("click", (clickEvent) => {
        if (clickEvent.target?.closest?.("[data-more-info]")) {
          return;
        }
        const selectionText =
          typeof window !== "undefined" && typeof window.getSelection === "function"
            ? String(window.getSelection()?.toString() || "")
            : "";
        if (selectionText.trim().length > 0) {
          return;
        }
        this._toggleAlertCard(cardEl, toggleBtn, alertKey);
      });
    });

    this.shadowRoot.querySelectorAll(".alert-more-btn").forEach((moreBtn) => {
      moreBtn.addEventListener("pointerdown", (pointerEvent) => {
        pointerEvent.stopPropagation();
      });
      moreBtn.addEventListener("mousedown", (mouseEvent) => {
        mouseEvent.stopPropagation();
      });
      moreBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
      });
      moreBtn.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.stopPropagation();
        }
      });
    });

    const hourlyScroll = this.shadowRoot.getElementById("hourly-scroll");
    const hourlyScrollWrap = this.shadowRoot.getElementById("hourly-scroll-wrap");
    if (hourlyScroll) {
      const syncHourlyNavButtons = () => {
        if (!hourlyScrollWrap) {
          return;
        }
        const maxLeft = Math.max(0, hourlyScroll.scrollWidth - hourlyScroll.clientWidth);
        hourlyScrollWrap.classList.toggle("can-scroll-left", hourlyScroll.scrollLeft > 4);
        hourlyScrollWrap.classList.toggle(
          "can-scroll-right",
          maxLeft > 4 && hourlyScroll.scrollLeft < maxLeft - 4
        );
      };
      if (prevHourlyScroll > 0) {
        window.requestAnimationFrame(() => {
          hourlyScroll.scrollLeft = prevHourlyScroll;
          syncHourlyNavButtons();
        });
      }
      this._bindHorizontalOverflowFade(hourlyScroll);
      hourlyScroll.addEventListener("scroll", syncHourlyNavButtons, { passive: true });
      if (typeof ResizeObserver === "function") {
        const navObserver = new ResizeObserver(syncHourlyNavButtons);
        navObserver.observe(hourlyScroll);
        this._overflowObservers.push(navObserver);
      }
      this._overflowObservers.push(() => {
        hourlyScroll.removeEventListener("scroll", syncHourlyNavButtons);
      });
      window.requestAnimationFrame(syncHourlyNavButtons);

      const stepPx = 58 * 4;
      this.shadowRoot.getElementById("hourly-nav-prev")?.addEventListener("click", (evt) => {
        evt.stopPropagation();
        hourlyScroll.scrollBy({ left: -stepPx, behavior: "smooth" });
      });
      this.shadowRoot.getElementById("hourly-nav-next")?.addEventListener("click", (evt) => {
        evt.stopPropagation();
        hourlyScroll.scrollBy({ left: stepPx, behavior: "smooth" });
      });
    }

    // In-place hour selection so horizontal scroll NEVER jumps or resets.
    const hourButtons = this.shadowRoot.querySelectorAll("[data-hour-idx]");
    const hourDots = this.shadowRoot.querySelectorAll("[data-hour-dot-idx]");
    const hourlyMetaEl = this.shadowRoot.getElementById("hourly-meta");
    hourButtons.forEach((hourBtn) => {
      hourBtn.addEventListener("click", () => {
        const nextIdx = Number(hourBtn.getAttribute("data-hour-idx"));
        if (Number.isNaN(nextIdx) || nextIdx === this._selectedHourIndex) {
          return;
        }
        triggerHaptic("selection");
        this._selectedHourIndex = nextIdx;
        hourButtons.forEach((btn) => {
          btn.classList.toggle("selected", Number(btn.getAttribute("data-hour-idx")) === nextIdx);
        });
        hourDots.forEach((dot) => {
          const isSelected = Number(dot.getAttribute("data-hour-dot-idx")) === nextIdx;
          dot.setAttribute("r", isSelected ? "4.4" : "2.4");
          dot.setAttribute(
            "fill",
            isSelected ? "#42a5f5" : "var(--ha-card-background, var(--card-background-color))"
          );
        });
        if (hourlyMetaEl) {
          hourlyMetaEl.textContent = hourBtn.getAttribute("data-hour-meta") || "";
        }
      });
    });

    // In-place 7-day expand/collapse with measured WAAPI height animation (zero padding jump).
    this.shadowRoot.querySelectorAll("[data-day-idx]").forEach((dayButton) => {
      dayButton.addEventListener("click", () => {
        const dayIndex = Number(dayButton.getAttribute("data-day-idx"));
        if (Number.isNaN(dayIndex)) {
          return;
        }
        triggerHaptic("selection");
        this._toggleDailyItem(dayIndex);
      });
    });

    this.shadowRoot.querySelectorAll("[data-more-info]").forEach((el) => {
      const entityId = el.getAttribute("data-more-info");
      if (!entityId || el.closest("#weather-radar-slot")) return;
      el.addEventListener("click", () => this._openMoreInfo(entityId, el));
      el.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          this._openMoreInfo(entityId);
        }
      });
    });
  }

  _syncRadarSlot(activeLocation, language) {
    const radarSlot = this.shadowRoot?.getElementById("weather-radar-slot");
    if (!radarSlot) {
      return;
    }

    if (this._config.show_radar === false) {
      if (this._mountedRadarKey !== "") {
        radarSlot.innerHTML = "";
        radarSlot.style.display = "none";
        this._mountedRadarKey = "";
        this._mountedRadarEntityPicture = "";
      }
      return;
    }

    // Priority 1: Native Home Assistant camera.* or image.* radar entity.
    const radarEntityId = activeLocation?.radarEntityId || null;
    const radarStateObj = radarEntityId ? this._hass?.states?.[radarEntityId] : null;
    if (radarEntityId && radarStateObj) {
      const rawPic = String(radarStateObj.attributes?.entity_picture || "");
      const resolvedUrl =
        rawPic && typeof this._hass?.hassUrl === "function"
          ? this._hass.hassUrl(rawPic)
          : rawPic;
      const entityKey = `entity:${radarEntityId}:${language}`;
      if (this._mountedRadarKey === entityKey) {
        if (resolvedUrl && resolvedUrl !== this._mountedRadarEntityPicture) {
          const imgEl = radarSlot.querySelector(".radar-img");
          if (imgEl) {
            imgEl.setAttribute("src", resolvedUrl);
          }
          this._mountedRadarEntityPicture = resolvedUrl;
        }
        return;
      }

      this._mountedRadarKey = entityKey;
      this._mountedRadarEntityPicture = resolvedUrl;
      radarSlot.style.display = "";
      radarSlot.innerHTML = `
        <ha-card class="section-card clickable radar-card" tabindex="0" role="button">
          <div class="radar-header">
            <div class="radar-header-left">
              <ha-icon icon="mdi:radar"></ha-icon>
              <span>${escapeHtml(translate("weather.radar", language))}</span>
            </div>
            <span class="radar-open-link">${escapeHtml(translate("weather.radar_live", language))}</span>
          </div>
          <div class="radar-frame-wrap">
            ${
              resolvedUrl
                ? `<img class="radar-img mj-fade-img" src="${escapeHtml(resolvedUrl)}" alt="${escapeHtml(translate("weather.radar", language))}" loading="lazy" decoding="async" />`
                : ""
            }
          </div>
        </ha-card>
      `;
      bindFadeImages(radarSlot, "img.radar-img");
      const radarCard = radarSlot.querySelector(".radar-card");
      if (radarCard) {
        radarCard.addEventListener("click", () => this._openMoreInfo(radarEntityId, radarCard));
        radarCard.addEventListener("keydown", (keyEvent) => {
          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
            keyEvent.preventDefault();
            this._openMoreInfo(radarEntityId);
          }
        });
      }
      return;
    }

    // Priority 2: Explicit custom radar_url or coordinate-locked Windy radar embed.
    const customRadarUrl =
      typeof this._config.radar_url === "string" && this._config.radar_url.trim()
        ? this._config.radar_url.trim()
        : "";
    const hasCoords =
      activeLocation?.latitude != null &&
      activeLocation?.longitude != null &&
      Number.isFinite(Number(activeLocation.latitude)) &&
      Number.isFinite(Number(activeLocation.longitude));
    const radarMode = this._radarMode === "radar" ? "radar" : "rain";
    const iframeUrl = customRadarUrl
      ? customRadarUrl
      : hasCoords
        ? buildWindyRadarEmbedUrl(activeLocation.latitude, activeLocation.longitude, radarMode)
        : "";

    if (!iframeUrl) {
      if (this._mountedRadarKey !== "") {
        radarSlot.innerHTML = "";
        radarSlot.style.display = "none";
        this._mountedRadarKey = "";
        this._mountedRadarEntityPicture = "";
      }
      return;
    }

    const iframeKey = customRadarUrl
      ? `url:${customRadarUrl}:${language}`
      : `windy:${radarMode}:${Number(activeLocation.latitude).toFixed(2)},${Number(activeLocation.longitude).toFixed(2)}:${language}`;

    // Never recreate the iframe if the location and layer mode have not changed!
    if (this._mountedRadarKey === iframeKey) {
      return;
    }

    this._mountedRadarKey = iframeKey;
    this._mountedRadarEntityPicture = "";
    const externalUrl = customRadarUrl
      ? customRadarUrl
      : `https://www.windy.com/?${radarMode === "radar" ? "radar" : "rain"},${Number(activeLocation.latitude).toFixed(3)},${Number(activeLocation.longitude).toFixed(3)},8`;

    const modeToggleHtml = customRadarUrl
      ? ""
      : `
        <div class="radar-mode-toggle" role="tablist">
          <button type="button" class="radar-mode-btn ${radarMode === "rain" ? "active" : ""}" data-radar-mode="rain"><ha-ripple></ha-ripple><span>${escapeHtml(translate("weather.radar_forecast", language))}</span></button>
          <button type="button" class="radar-mode-btn ${radarMode === "radar" ? "active" : ""}" data-radar-mode="radar"><ha-ripple></ha-ripple><span>${escapeHtml(translate("weather.radar_live_mode", language))}</span></button>
        </div>
      `;

    radarSlot.style.display = "";
    radarSlot.innerHTML = `
      <ha-card class="section-card radar-card">
        <div class="radar-header">
          <div class="radar-header-left">
            <ha-icon icon="mdi:radar"></ha-icon>
            <span>${escapeHtml(translate("weather.radar", language))}</span>
          </div>
          <div class="radar-header-right">
            ${modeToggleHtml}
            <a
              class="radar-open-link"
              href="${escapeHtml(externalUrl)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ha-ripple></ha-ripple>
              <span>${escapeHtml(translate("weather.radar_open", language))}</span>
              <ha-icon icon="mdi:open-in-new"></ha-icon>
            </a>
          </div>
        </div>
        <div class="radar-frame-wrap">
          <iframe
            class="radar-iframe"
            src="${escapeHtml(iframeUrl)}"
            title="${escapeHtml(translate("weather.radar", language))}"
            loading="lazy"
            referrerpolicy="no-referrer"
          ></iframe>
        </div>
      </ha-card>
    `;
    radarSlot.querySelectorAll("[data-radar-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-radar-mode");
        if (!nextMode || nextMode === this._radarMode) {
          return;
        }
        triggerHaptic("selection");
        this._radarMode = nextMode;
        this._syncRadarSlot(activeLocation, language);
      });
    });
  }
}

if (!customElements.get("mj-weather-card")) {
  customElements.define("mj-weather-card", MjWeatherCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-weather-card")) {
  window.customCards.push({
    type: "mj-weather-card",
    name: "MJ Weather",
    description: "Native weather overview with hourly curve, 7-day range bars, sun arc, and exact moon phases.",
  });
}
