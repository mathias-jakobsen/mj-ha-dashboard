/**
 * Pure astronomical (Jean Meeus lunar phases + solar geometry/arc) and meteorological
 * calculation helpers for custom:mj-weather-card.
 */

const COMPASS_EN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const COMPASS_DA = ["N", "NØ", "Ø", "SØ", "S", "SV", "V", "NV"];
const SYNODIC_MONTH_DAYS = 29.530588861;

export function formatCompassDirection(bearingDegrees, language) {
  const numeric = Number(bearingDegrees);
  if (Number.isNaN(numeric)) {
    return "";
  }
  const normalized = ((numeric % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return (language === "da" ? COMPASS_DA : COMPASS_EN)[index];
}

export function windSpeedToKmh(windSpeedValue, windUnit) {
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


export function tempToRangeColor(tempValue, tempUnit = "°C") {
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

export function computeFeelsLikeCelsius(tempC, windSpeedValue, windUnit, humidity) {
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
export function computeMeeusPhaseDate(lunationIndex, phaseOffset) {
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

export function computeMoonAstronomy(nowDate = new Date()) {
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
export function buildMoonDiscSvg(phaseFraction, size = 48, isSouthernHemisphere = false) {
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


export const HOME_SUN_DISTANCE_KM = 15;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function computeDistanceKm(latA, lonA, latB, lonB) {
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
export function computeSolarGeometry(unixMs) {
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
export function computeSolarPositionAt(unixMs, latitudeDeg, longitudeDeg) {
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
export function computeSolarDayEvents(approxNoonMs, latitudeDeg, longitudeDeg) {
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
export function computeSolarInfoForCoordinates(latitudeDeg, longitudeDeg, nowDate = new Date()) {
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

