/**
 * Weather, climate & schedule Right now resolvers: calendar, indoor_climate, weather_now,
 * rain_now, todo_list, and weather_alerts.
 */

import { readEffectiveCardPref } from "./dashboard_prefs_sync.js";
import {
  buildWeatherAlertFingerprint,
  clearAttentionPrefix,
  registerActiveAttention,
} from "../../strategy/helpers/attention_seen.js";
import { resolveCalendarAgenda } from "../../strategy/helpers/calendar.js";
import {
  ensureTodoItemsCached,
  resolveTodoPreview,
  resolveVisibleTodoEntitiesForUser,
} from "../../strategy/helpers/todo.js";
import {
  collectHomeRelevantWeatherAlerts,
  ensureWeatherForecastsCached,
  getAlertIcon,
  getAlertLevelStyle,
  resolveWeatherConditionIcon,
  resolveWeatherTileForecast,
  translateWeatherCondition,
} from "../../strategy/helpers/weather.js";
import {
  isQuickLauncherEntityVisible,
} from "./ql_resolver_utils.js";

export function resolveWeatherScheduleQuickLauncherItem(host, rawItem, language, excludedSet, translate) {
  const isEntityVisible = isQuickLauncherEntityVisible;
  const hass = host._hass;
  const kind = rawItem.kind;

  if (kind === "calendar") {
    const calendarIds = (rawItem.entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    if (calendarIds.length === 0) {
      return null;
    }

    host._ensureCalendarEventsFresh(calendarIds);
    const agenda = resolveCalendarAgenda(hass, calendarIds, {
      language,
      lookaheadDays: 2,
      maxEvents: 3,
      horizonHours: 18,
      compactToday: true,
    });

    if (agenda.events.length === 0) {
      return null;
    }

    const todoIds = (rawItem.todo_entities || []).filter((entityId) =>
      isEntityVisible(hass, entityId, excludedSet)
    );
    let todoCount = 0;
    for (const tid of todoIds) {
      const val = Number(hass.states?.[tid]?.state);
      if (Number.isFinite(val) && val > 0) todoCount += Math.round(val);
    }
    const todoBadge =
      todoCount > 0
        ? todoCount === 1
          ? translate("live.todo_count_one", language)
          : translate("live.todo_count_many", language, { count: todoCount })
        : "";

    const primaryEvent = agenda.events[0];
    const compactSubtitle =
      agenda.extraTodayLabel && primaryEvent.isToday
        ? `${primaryEvent.whenLabel} · ${agenda.extraTodayLabel}`
        : primaryEvent.whenLabel || translate("live.calendar", language);

    return {
      name: primaryEvent.summary,
      subtitle: compactSubtitle,
      icon: "mdi:calendar-clock",
      color: "indigo",
      isActive: Boolean(primaryEvent.isOngoing || (primaryEvent.isToday && primaryEvent.isAllDay)),
      defaultBentoSize: agenda.events.length >= 2 ? "2x2" : "2x1",
      bentoWidget: {
        type: "calendar",
        headerLabel: translate("live.calendar", language),
        events: agenda.events,
        extraTodayLabel: agenda.extraTodayLabel,
        todoBadge,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "calendar",
      },
      holdAction: rawItem.hold_navigation_path
        ? {
            type: "navigate",
            navigationPath: rawItem.hold_navigation_path,
          }
        : undefined,
    };
  }

  if (kind === "indoor_climate") {
    const tempIds = (rawItem.temperature_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const humIds = (rawItem.humidity_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const climateIds = (rawItem.climate_entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const temps = [];
    for (const id of tempIds) {
      const val = Number(hass.states[id]?.state);
      if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
    }
    if (temps.length === 0) {
      for (const id of climateIds) {
        const val = Number(hass.states[id]?.attributes?.current_temperature);
        if (Number.isFinite(val) && val > -30 && val < 50) temps.push(val);
      }
    }
    const humidities = [];
    for (const id of humIds) {
      const val = Number(hass.states[id]?.state);
      if (Number.isFinite(val) && val >= 0 && val <= 100) humidities.push(val);
    }
    if (temps.length === 0 && humidities.length === 0) {
      return null;
    }
    const heatingCount = climateIds.filter(
      (id) => hass.states[id]?.attributes?.hvac_action === "heating"
    ).length;
    const unit = hass.config?.unit_system?.temperature || "°C";
    const avgTemp = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
    const avgHum =
      humidities.length > 0
        ? Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length)
        : null;
    const tempText = avgTemp !== null ? `${avgTemp.toFixed(1)} ${unit}` : "";
    const humidityText = avgHum !== null ? `${avgHum}%` : "";
    const minT = temps.length >= 2 ? Math.min(...temps) : null;
    const maxT = temps.length >= 2 ? Math.max(...temps) : null;
    const rangeText =
      minT !== null && maxT !== null && maxT - minT >= 0.4
        ? `${minT.toFixed(1)}–${maxT.toFixed(1)} ${unit}`
        : "";
    const heatingLabel =
      heatingCount > 0
        ? translate("live.heating_rooms_count", language, { count: heatingCount })
        : "";
    return {
      name: rawItem.name || translate("live.indoor_climate", language),
      subtitle: [tempText, humidityText].filter(Boolean).join(" · "),
      icon: "mdi:home-thermometer-outline",
      color: "teal",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "indoor_climate",
        tempText: tempText || humidityText,
        humidityText,
        rangeText,
        heatingLabel,
        isHeating: heatingCount > 0,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "climate",
      },
    };
  }


  if (kind === "weather_now") {
    const weatherId =
      (rawItem.home_weather_entity && hass.states?.[rawItem.home_weather_entity]
        ? rawItem.home_weather_entity
        : null) ||
      (rawItem.weather_entity && hass.states?.[rawItem.weather_entity]
        ? rawItem.weather_entity
        : null) ||
      Object.keys(hass.states || {}).find((id) => id.startsWith("weather."));
    const weatherState = weatherId ? hass.states?.[weatherId] : null;
    if (!weatherState) {
      return null;
    }
    ensureWeatherForecastsCached(hass, weatherId, {
      onUpdate: () => {
        if (host.isConnected && host._hass) {
          host._evaluateAndRender(true);
        }
      },
    });
    const forecastSummary = resolveWeatherTileForecast(hass, weatherId, { maxHours: 4 });
    const cond = String(weatherState.state || "").toLowerCase();
    const conditionLabel = translateWeatherCondition(cond, language);
    const tempVal = weatherState.attributes?.temperature;
    const tempUnit = weatherState.attributes?.temperature_unit || "°C";
    const tempText =
      tempVal != null && !Number.isNaN(Number(tempVal))
        ? `${Number(tempVal).toFixed(1)} ${tempUnit}`
        : "";
    const rangeText =
      forecastSummary.highTemp !== null && forecastSummary.lowTemp !== null
        ? translate("live.weather_high_low", language, {
            high: forecastSummary.highTemp,
            low: forecastSummary.lowTemp,
          })
        : "";
    const metaParts = [];
    const appTemp = weatherState.attributes?.apparent_temperature;
    if (appTemp != null && !Number.isNaN(Number(appTemp))) {
      metaParts.push(
        translate("live.weather_feels_like", language, { temp: `${Math.round(Number(appTemp))}°` })
      );
    }
    const windVal = weatherState.attributes?.wind_speed;
    const windUnit = weatherState.attributes?.wind_speed_unit || "m/s";
    if (windVal != null && !Number.isNaN(Number(windVal))) {
      metaParts.push(`${Number(windVal).toFixed(1)} ${windUnit}`);
    }
    const humVal = weatherState.attributes?.humidity;
    if (humVal != null && !Number.isNaN(Number(humVal))) {
      metaParts.push(`${Math.round(Number(humVal))}%`);
    }
    const alertSummary = collectHomeRelevantWeatherAlerts(hass, {
      home_weather_entity: rawItem.home_weather_entity || null,
      locations: rawItem.locations || [],
      home_alert_min_level: rawItem.min_level || "yellow",
      excluded_entities: rawItem.excluded_entities || host._config.excluded_entities || [],
      excluded_labels: rawItem.excluded_labels || [],
      vehicle_label: rawItem.vehicle_label || "vehicle",
      language,
    });
    const hasAlert = alertSummary.warnings.length > 0;
    const alertTone = hasAlert
      ? alertSummary.highestLevel === "red"
        ? "red"
        : alertSummary.highestLevel === "orange"
          ? "orange"
          : "amber"
      : "";
    const color = cond === "sunny" ? "amber" : cond === "clear-night" ? "purple" : "blue";

    return {
      name: rawItem.name || translate("live.weather_now", language),
      subtitle: [conditionLabel, tempText].filter(Boolean).join(" · ") || cond,
      icon: resolveWeatherConditionIcon(cond),
      color,
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "weather_now",
        tempText,
        conditionLabel,
        rangeText,
        hourlySlots: forecastSummary.hourlySlots,
        metaText: metaParts.slice(0, 3).join(" · "),
        alertLabel: hasAlert ? translate("live.weather_alert", language) : "",
        alertTone,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#weather",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "weather",
      },
    };
  }

  if (kind === "rain_now") {
    const weatherId =
      (rawItem.home_weather_entity && hass.states?.[rawItem.home_weather_entity]
        ? rawItem.home_weather_entity
        : null) ||
      (rawItem.weather_entity && hass.states?.[rawItem.weather_entity]
        ? rawItem.weather_entity
        : null) ||
      Object.keys(hass.states || {}).find((id) => id.startsWith("weather."));
    const weatherState = weatherId ? hass.states?.[weatherId] : null;
    if (!weatherState) {
      return null;
    }
    ensureWeatherForecastsCached(hass, weatherId, {
      onUpdate: () => {
        if (host.isConnected && host._hass) {
          host._evaluateAndRender(true);
        }
      },
    });
    const forecastSummary = resolveWeatherTileForecast(hass, weatherId, { maxHours: 4 });
    const rain = forecastSummary.rainSummary;
    if (!rain.isRainingNow && !rain.isRainSoon) {
      registerActiveAttention("rain_now", "", host._attentionSourceId);
      return null;
    }
    const rainAttentionFingerprint = `${rain.isRainingNow ? "now" : "soon"}:${rain.isSnow ? "snow" : "rain"}:${rain.startsAtTime || ""}`;
    registerActiveAttention("rain_now", rainAttentionFingerprint, host._attentionSourceId);
    const isSnow = rain.isSnow;
    const titleKey = rain.isRainingNow
      ? isSnow
        ? "live.snow_now"
        : "live.rain_now"
      : isSnow
        ? "live.snow_soon"
        : "live.rain_soon";
    const intensityText =
      rain.precipMm !== null
        ? `${rain.precipMm < 1 ? rain.precipMm.toFixed(1) : Math.round(rain.precipMm * 10) / 10} ${forecastSummary.precipUnit}`
        : rain.precipProb !== null
          ? `${rain.precipProb}%`
          : "";
    const timingText = rain.isRainingNow
      ? rain.endsAtTime
        ? translate("live.rain_stops_at", language, { time: rain.endsAtTime })
        : translate("live.rain_continuing", language)
      : rain.startsAtTime
        ? translate("live.rain_from", language, { time: rain.startsAtTime })
        : "";
    const subtitle = [timingText, intensityText].filter(Boolean).join(" · ");
    const icon = isSnow
      ? "mdi:weather-snowy"
      : String(weatherState.state || "").toLowerCase() === "pouring"
        ? "mdi:weather-pouring"
        : "mdi:weather-rainy";
    return {
      name: rawItem.name || translate(titleKey, language),
      subtitle: subtitle || translate(titleKey, language),
      icon,
      color: "blue",
      isActive: rain.isRainingNow,
      defaultBentoSize: rain.isRainingNow
        ? Array.isArray(rain.wetHours) && rain.wetHours.length >= 2
          ? "2x2"
          : "2x1"
        : "1x1",
      attentionKey: "rain_now",
      attentionFingerprint: rainAttentionFingerprint,
      bentoWidget: {
        type: "rain_now",
        isRainingNow: rain.isRainingNow,
        isRainSoon: rain.isRainSoon,
        intensityBadge: intensityText,
        hourlySlots: rain.wetHours,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#weather",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "weather",
      },
    };
  }

  if (kind === "todo_list") {
    const candidateTodoIds = (rawItem.entities || []).filter((id) =>
      isEntityVisible(hass, id, excludedSet)
    );
    const hiddenLists = readEffectiveCardPref("todo_hidden_lists", []);
    const todoIds = resolveVisibleTodoEntitiesForUser(hass, candidateTodoIds, {
      todoOptions: rawItem.todo_options,
      hiddenListIds: hiddenLists,
    });
    if (todoIds.length === 0) {
      return null;
    }
    ensureTodoItemsCached(hass, todoIds, {
      onUpdate: () => {
        if (host.isConnected && host._hass) {
          host._evaluateAndRender(true);
        }
      },
    });
    const preview = resolveTodoPreview(hass, todoIds, { maxItems: 3 });
    const countBadge =
      preview.totalActiveCount > 0
        ? preview.totalActiveCount === 1
          ? translate("live.todo_count_one", language)
          : translate("live.todo_count_many", language, { count: preview.totalActiveCount })
        : "";
    const resolvedTitle =
      rawItem.name ||
      (todoIds.length === 1 ? preview.listName : translate("live.todo_list", language)) ||
      translate("live.todo_list", language);
    return {
      name: resolvedTitle,
      subtitle: countBadge || translate("live.todo_all_done", language),
      icon: "mdi:checkbox-marked-outline",
      color: preview.totalActiveCount > 0 ? "primary" : "neutral",
      isActive: preview.totalActiveCount > 0,
      defaultBentoSize: preview.items.length >= 2 ? "2x2" : "1x1",
      bentoWidget: {
        type: "todo_list",
        todoIds,
        countBadge,
        items: preview.items,
      },
      tapAction: {
        type: "navigate",
        navigationPath: rawItem.navigation_path || "#todo",
      },
      holdAction: {
        type: "navigate",
        navigationPath: rawItem.hold_navigation_path || "todo",
      },
    };
  }


  if (kind === "weather_alerts") {
    const alertSummary = collectHomeRelevantWeatherAlerts(hass, {
      home_weather_entity: rawItem.home_weather_entity || null,
      locations: rawItem.locations || [],
      home_alert_min_level: rawItem.min_level || "yellow",
      excluded_entities: rawItem.excluded_entities || host._config.excluded_entities || [],
      excluded_labels: rawItem.excluded_labels || [],
      vehicle_label: rawItem.vehicle_label || "vehicle",
      language,
    });
    if (alertSummary.warnings.length === 0) {
      registerActiveAttention("weather_alerts", "", host._attentionSourceId);
      return null;
    }

    const weatherFingerprint = buildWeatherAlertFingerprint(alertSummary);
    registerActiveAttention("weather_alerts", weatherFingerprint, host._attentionSourceId);

    const topWarning = alertSummary.warnings[0];
    const levelStyle = getAlertLevelStyle(alertSummary.highestLevel);
    const levelText = translate(`live.weather_level_${alertSummary.highestLevel}`, language);
    const placeLabel = topWarning.regionName || topWarning.locationName || "";
    let tileTitle = translate("live.weather_alert", language);
    let tileSubtitle = "";

    if (alertSummary.warnings.length === 1) {
      tileTitle = topWarning.event || topWarning.headline || tileTitle;
      tileSubtitle = [placeLabel, levelText].filter(Boolean).join(" · ");
    } else {
      const countLabel = translate("live.weather_alerts_count", language, {
        count: alertSummary.warnings.length,
      });
      tileSubtitle = [placeLabel, countLabel].filter(Boolean).join(" · ");
    }

    const formatWarningWindow = (onsetRaw, expiresRaw) => {
      const formatClock = (iso) => {
        if (!iso) return "";
        const parsed = new Date(iso);
        if (Number.isNaN(parsed.getTime())) return "";
        return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
      };
      const startClock = formatClock(onsetRaw);
      const endClock = formatClock(expiresRaw);
      if (startClock && endClock) {
        return `${startClock}–${endClock}`;
      }
      if (endClock) {
        return language === "da" ? `Indtil ${endClock}` : `Until ${endClock}`;
      }
      if (startClock) {
        return language === "da" ? `Fra ${startClock}` : `From ${startClock}`;
      }
      return "";
    };

    const badgeTone =
      alertSummary.highestLevel === "red"
        ? "red"
        : alertSummary.highestLevel === "orange"
          ? "orange"
          : "amber";

    const topTimeWindow = formatWarningWindow(topWarning.onset, topWarning.expires);
    const descriptionCandidate = [
      topWarning.description,
      topWarning.headline,
      topWarning.impacts,
      topWarning.instruction,
    ]
      .map((text) => String(text || "").trim())
      .find((text) => text && text.toLowerCase() !== tileTitle.toLowerCase());

    const weatherAlertRows =
      alertSummary.warnings.length >= 2
        ? alertSummary.warnings.slice(0, 3).map((warningItem) => {
            const rowTone =
              warningItem.level === "red"
                ? "red"
                : warningItem.level === "orange"
                  ? "orange"
                  : "amber";
            return {
              icon: getAlertIcon(warningItem.type, warningItem.level),
              label:
                warningItem.event ||
                warningItem.headline ||
                translate("live.weather_alert", language),
              count:
                formatWarningWindow(warningItem.onset, warningItem.expires) ||
                translate(`live.weather_level_${warningItem.level}`, language),
              tone: rowTone,
            };
          })
        : [];

    const weatherAlertChips = [];
    if (weatherAlertRows.length === 0) {
      if (topTimeWindow) {
        weatherAlertChips.push({
          icon: "mdi:clock-outline",
          label: topTimeWindow,
          tone: badgeTone,
        });
      }
      if (placeLabel) {
        weatherAlertChips.push({
          icon: "mdi:map-marker-outline",
          label: placeLabel,
        });
      }
    }

    const isElevatedWeatherAlert =
      alertSummary.warnings.length >= 2 ||
      alertSummary.highestLevel === "orange" ||
      alertSummary.highestLevel === "red";

    return {
      name: tileTitle,
      subtitle: tileSubtitle,
      icon: getAlertIcon(topWarning.type, alertSummary.highestLevel),
      color: levelStyle.launcherColor,
      isActive: true,
      defaultBentoSize: isElevatedWeatherAlert ? "2x2" : "2x1",
      bentoWidget: {
        type: "weather_alerts",
        headerSubtitle: placeLabel || levelText,
        badgeText: levelText,
        badgeTone,
        description: weatherAlertRows.length === 0 ? descriptionCandidate || "" : "",
        issueRows: weatherAlertRows,
        chips: weatherAlertChips,
        detailLine: topTimeWindow || placeLabel,
      },
      attentionKey: "weather_alerts",
      attentionFingerprint: weatherFingerprint,
      tapAction: {
        type: "navigate_weather",
        navigationPath: rawItem.navigation_path || "#weather",
        weatherEntityId: alertSummary.targetLocationEntityId,
      },
      holdAction: {
        type: "navigate_weather",
        navigationPath: rawItem.hold_navigation_path || "weather",
        weatherEntityId: alertSummary.targetLocationEntityId,
      },
    };
  }


  return undefined;
}
