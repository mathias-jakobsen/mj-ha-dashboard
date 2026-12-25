/**
 * Shared Home Assistant calendar event fetching, caching, and EN/DA relative formatting.
 * Used by both Home ("Right now" in mj-quick-launcher-card) and More ("Explore" in mj-nav-tile-card)
 * so upcoming events always show accurate Now / Today / Tomorrow / Weekday + date labels.
 */

const CALENDAR_CACHE = new Map();
const CALENDAR_IN_FLIGHT = new Map();
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const CALENDAR_STRINGS = {
  en: {
    now: "Now",
    all_day: "All day",
    today_time: "Today {time}",
    tomorrow_time: "Tomorrow {time}",
    tomorrow_all_day: "Tomorrow · All day",
    date_time: "{date} · {time}",
    date_all_day: "{date} · All day",
    more_today: "+{count} today",
  },
  da: {
    now: "Nu",
    all_day: "Hele dagen",
    today_time: "I dag {time}",
    tomorrow_time: "I morgen {time}",
    tomorrow_all_day: "I morgen · Hele dagen",
    date_time: "{date} · {time}",
    date_all_day: "{date} · Hele dagen",
    more_today: "+{count} i dag",
  },
};

function formatTemplate(language, key, replacements = {}) {
  const dictionary = CALENDAR_STRINGS[language] || CALENDAR_STRINGS.en;
  let resolved = dictionary[key] ?? CALENDAR_STRINGS.en[key] ?? key;
  for (const [tokenKey, tokenValue] of Object.entries(replacements)) {
    resolved = resolved.replaceAll(`{${tokenKey}}`, String(tokenValue));
  }
  return resolved;
}

/**
 * Parses a calendar start/end boundary string (YYYY-MM-DD or ISO timestamp) into local epoch ms.
 *
 * @param {string|null|undefined} rawBoundary - Raw boundary value from HA calendar state or get_events.
 * @returns {{ timestampMs: number, isAllDay: boolean }} Parsed boundary metadata.
 */
export function parseCalendarBoundary(rawBoundary) {
  if (!rawBoundary) {
    return { timestampMs: Number.NaN, isAllDay: false };
  }
  const text = String(rawBoundary).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const [year, month, day] = text.split("-").map(Number);
    return {
      timestampMs: new Date(year, month - 1, day, 0, 0, 0, 0).getTime(),
      isAllDay: true,
    };
  }
  const parsedDate = new Date(text.includes("T") ? text : text.replace(" ", "T"));
  return {
    timestampMs: parsedDate.getTime(),
    isAllDay: false,
  };
}

/**
 * Formats a timestamp or date string as 24-hour HH:MM in local time.
 *
 * @param {string|number|Date} value - Timestamp value.
 * @returns {string} Formatted HH:MM string or empty string.
 */
export function formatCalendarShortTime(value) {
  if (value === null || value === undefined || value === "") {
    return "";
  }
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Formats a future date as short localized weekday + day + short month (Sentence case).
 *
 * @param {number} timestampMs - Event start epoch ms.
 * @param {string} language - Resolved UI language ("en" or "da").
 * @returns {string} Formatted date string (e.g. "Mon 28 Dec" or "Man 28. dec").
 */
export function formatCalendarShortDate(timestampMs, language = "en") {
  const dateObj = new Date(timestampMs);
  if (Number.isNaN(dateObj.getTime())) {
    return "";
  }
  const locale = language === "da" ? "da-DK" : "en-GB";
  try {
    const weekdayRaw = dateObj
      .toLocaleDateString(locale, { weekday: "short" })
      .replace(/\.$/, "");
    const weekday = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);
    const monthRaw = dateObj
      .toLocaleDateString(locale, { month: "short" })
      .replace(/\.$/, "");
    const dayNum = dateObj.getDate();
    return language === "da"
      ? `${weekday} ${dayNum}. ${monthRaw.toLowerCase()}`
      : `${weekday} ${dayNum} ${monthRaw}`;
  } catch {
    return `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;
  }
}

/**
 * Formats an event's relative timing label in English or Danish.
 *
 * @param {Object} eventItem - Normalized calendar event ({ startMs, endMs, isAllDay, isOngoing }).
 * @param {number} nowMs - Current epoch timestamp.
 * @param {string} [language="en"] - UI language code.
 * @param {Object} [options={}] - Formatting options ({ compactToday }).
 * @returns {string} Human-readable timing label.
 */
export function formatCalendarEventWhen(eventItem, nowMs, language = "en", options = {}) {
  const compactToday = Boolean(options?.compactToday);
  const nowDate = new Date(nowMs);
  const startOfTodayMs = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  const startOfTomorrowMs = startOfTodayMs + DAY_MS;
  const startOfDayAfterTomorrowMs = startOfTomorrowMs + DAY_MS;

  if (eventItem.isAllDay) {
    if (eventItem.startMs <= startOfTodayMs && eventItem.endMs > startOfTodayMs) {
      return formatTemplate(language, "all_day");
    }
    if (eventItem.startMs >= startOfTomorrowMs && eventItem.startMs < startOfDayAfterTomorrowMs) {
      return formatTemplate(language, "tomorrow_all_day");
    }
    if (eventItem.startMs >= startOfTodayMs && eventItem.startMs < startOfTomorrowMs) {
      return formatTemplate(language, "all_day");
    }
    return formatTemplate(language, "date_all_day", {
      date: formatCalendarShortDate(eventItem.startMs, language),
    });
  }

  if (eventItem.isOngoing || (eventItem.startMs <= nowMs && eventItem.endMs > nowMs)) {
    return formatTemplate(language, "now");
  }

  const timeText = formatCalendarShortTime(eventItem.startRaw || eventItem.startMs);
  if (eventItem.startMs < startOfTomorrowMs) {
    return compactToday
      ? timeText
      : formatTemplate(language, "today_time", { time: timeText });
  }
  if (eventItem.startMs < startOfDayAfterTomorrowMs) {
    return formatTemplate(language, "tomorrow_time", { time: timeText });
  }
  return formatTemplate(language, "date_time", {
    date: formatCalendarShortDate(eventItem.startMs, language),
    time: timeText,
  });
}

function buildCalendarCacheKey(calendarIds, lookaheadDays) {
  const normalizedIds = [...calendarIds].sort().join(",");
  return `${normalizedIds}|${Math.max(1, Math.round(lookaheadDays))}`;
}

function buildCalendarStateDigest(hass, calendarIds) {
  return [...calendarIds]
    .sort()
    .map((calendarId) => {
      const stateObj = hass?.states?.[calendarId];
      return `${calendarId}:${stateObj?.state || ""}:${stateObj?.attributes?.message || ""}:${stateObj?.attributes?.start_time || ""}`;
    })
    .join("|");
}

function formatLocalIsoDateTime(dateObj) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}:${pad(dateObj.getSeconds())}`;
}

/**
 * Ensures the shared calendar.get_events cache is fresh for the given calendar entities.
 * Deduplicates concurrent WebSocket requests and invokes `onUpdate` when fresh data arrives.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} calendarIds - Visible calendar.* entity IDs.
 * @param {Object} [options={}] - Cache options ({ lookaheadDays, ttlMs, onUpdate }).
 */
export function ensureCalendarEventsCached(hass, calendarIds, options = {}) {
  if (!hass || typeof hass.callWS !== "function" || !Array.isArray(calendarIds) || calendarIds.length === 0) {
    return;
  }
  const lookaheadDays = Math.max(1, Number(options.lookaheadDays ?? 2));
  const ttlMs = Math.max(15000, Number(options.ttlMs ?? DEFAULT_CACHE_TTL_MS));
  const cacheKey = buildCalendarCacheKey(calendarIds, lookaheadDays);
  const stateDigest = buildCalendarStateDigest(hass, calendarIds);
  const nowMs = Date.now();
  const cachedEntry = CALENDAR_CACHE.get(cacheKey);
  const isFresh =
    cachedEntry &&
    cachedEntry.stateDigest === stateDigest &&
    nowMs - cachedEntry.fetchedAtMs < ttlMs;

  if (isFresh) {
    return;
  }

  let pendingEntry = CALENDAR_IN_FLIGHT.get(cacheKey);
  if (pendingEntry) {
    if (typeof options.onUpdate === "function") {
      pendingEntry.listeners.add(options.onUpdate);
    }
    return;
  }

  const listeners = new Set();
  if (typeof options.onUpdate === "function") {
    listeners.add(options.onUpdate);
  }
  pendingEntry = { listeners };
  CALENDAR_IN_FLIGHT.set(cacheKey, pendingEntry);

  const startDate = new Date(nowMs);
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(startDate.getTime() + (lookaheadDays + 1) * DAY_MS);

  hass
    .callWS({
      type: "call_service",
      domain: "calendar",
      service: "get_events",
      service_data: {
        start_date_time: formatLocalIsoDateTime(startDate),
        end_date_time: formatLocalIsoDateTime(endDate),
      },
      target: { entity_id: calendarIds },
      return_response: true,
    })
    .then((result) => {
      const responseMap = result?.response || result || {};
      const parsedEvents = [];
      for (const calendarId of calendarIds) {
        const calendarPayload = responseMap?.[calendarId];
        const rawEvents = Array.isArray(calendarPayload?.events) ? calendarPayload.events : [];
        for (const rawEvent of rawEvents) {
          const summary = String(rawEvent?.summary || rawEvent?.message || "").trim();
          if (!summary) {
            continue;
          }
          const startMeta = parseCalendarBoundary(rawEvent?.start);
          const endMeta = parseCalendarBoundary(rawEvent?.end);
          if (Number.isNaN(startMeta.timestampMs)) {
            continue;
          }
          const isAllDay = startMeta.isAllDay || endMeta.isAllDay;
          const fallbackEndMs = isAllDay ? startMeta.timestampMs + DAY_MS : startMeta.timestampMs + 3600000;
          parsedEvents.push({
            summary,
            calendarId,
            startRaw: rawEvent?.start || "",
            startMs: startMeta.timestampMs,
            endMs: Number.isNaN(endMeta.timestampMs) ? fallbackEndMs : endMeta.timestampMs,
            isAllDay,
          });
        }
      }
      CALENDAR_CACHE.set(cacheKey, {
        fetchedAtMs: Date.now(),
        stateDigest,
        events: parsedEvents,
      });
    })
    .catch(() => {
      // Fall back silently to hass.states attributes when get_events is unsupported.
      CALENDAR_CACHE.set(cacheKey, {
        fetchedAtMs: Date.now(),
        stateDigest,
        events: null,
      });
    })
    .finally(() => {
      const completed = CALENDAR_IN_FLIGHT.get(cacheKey);
      CALENDAR_IN_FLIGHT.delete(cacheKey);
      if (completed) {
        for (const callback of completed.listeners) {
          try {
            callback();
          } catch {
            // Ignore disconnected component callbacks.
          }
        }
      }
    });
}

/**
 * Reads cached calendar events for the requested lookahead (falling back to any broader cached lookahead).
 *
 * @param {Array<string>} calendarIds - Visible calendar.* entity IDs.
 * @param {number} [lookaheadDays=2] - Desired lookahead window in days.
 * @returns {Array<Object>|null} Cached normalized events array, or null if not yet cached.
 */
export function getCachedCalendarEvents(calendarIds, lookaheadDays = 2) {
  if (!Array.isArray(calendarIds) || calendarIds.length === 0) {
    return null;
  }
  const exactKey = buildCalendarCacheKey(calendarIds, lookaheadDays);
  const exactEntry = CALENDAR_CACHE.get(exactKey);
  if (exactEntry && Array.isArray(exactEntry.events)) {
    return exactEntry.events;
  }
  const normalizedPrefix = `${[...calendarIds].sort().join(",")}|`;
  for (const [key, entry] of CALENDAR_CACHE.entries()) {
    if (key.startsWith(normalizedPrefix) && Array.isArray(entry.events)) {
      const cachedDays = Number(key.slice(normalizedPrefix.length));
      if (cachedDays >= lookaheadDays) {
        return entry.events;
      }
    }
  }
  return null;
}

/**
 * Clears the shared calendar cache (used by unit tests).
 */
export function clearCalendarEventsCache() {
  CALENDAR_CACHE.clear();
  CALENDAR_IN_FLIGHT.clear();
}

/**
 * Resolves a prioritized, formatted upcoming calendar agenda from cache or hass.states fallback.
 *
 * @param {Object} hass - Home Assistant state object.
 * @param {Array<string>} calendarIds - Visible calendar.* entity IDs.
 * @param {Object} [options={}] - Resolution options.
 * @returns {{
 *   events: Array<{
 *     summary: string,
 *     whenLabel: string,
 *     isOngoing: boolean,
 *     isToday: boolean,
 *     isTomorrow: boolean,
 *     isAllDay: boolean,
 *     startMs: number,
 *     endMs: number,
 *     calendarId: string
 *   }>,
 *   remainingTodayCount: number,
 *   extraTodayCount: number,
 *   extraTodayLabel: string,
 *   isFromCache: boolean
 * }} Structured agenda summary.
 */
export function resolveCalendarAgenda(hass, calendarIds, options = {}) {
  if (!hass || !Array.isArray(calendarIds) || calendarIds.length === 0) {
    return {
      events: [],
      remainingTodayCount: 0,
      extraTodayCount: 0,
      extraTodayLabel: "",
      isFromCache: false,
    };
  }

  const language = options.language || "en";
  const lookaheadDays = Math.max(1, Number(options.lookaheadDays ?? 2));
  const maxEvents = Math.max(1, Number(options.maxEvents ?? 3));
  const horizonMs =
    options.horizonHours != null ? Number(options.horizonHours) * 3600000 : lookaheadDays * DAY_MS;
  const nowMs = Number(options.nowMs ?? Date.now());
  const compactToday = Boolean(options.compactToday);

  const nowDate = new Date(nowMs);
  const startOfTodayMs = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  const startOfTomorrowMs = startOfTodayMs + DAY_MS;
  const startOfDayAfterTomorrowMs = startOfTomorrowMs + DAY_MS;
  const endWindowMs = startOfTodayMs + (lookaheadDays + 1) * DAY_MS;

  const cachedEvents = Array.isArray(options.overrideEvents)
    ? options.overrideEvents
    : getCachedCalendarEvents(calendarIds, lookaheadDays);
  const isFromCache = cachedEvents !== null;

  let rawCandidates = [];

  if (cachedEvents !== null) {
    rawCandidates = cachedEvents;
  } else {
    // Instantaneous fallback from hass.states attributes before get_events completes.
    for (const calendarId of calendarIds) {
      const stateObj = hass.states?.[calendarId];
      if (!stateObj) {
        continue;
      }
      const summary = String(stateObj.attributes?.message || "").trim();
      if (!summary) {
        continue;
      }
      const startTimeRaw = stateObj.attributes?.start_time || "";
      const endTimeRaw = stateObj.attributes?.end_time || "";
      const isAllDayAttr = stateObj.attributes?.all_day === true;
      const startMeta = parseCalendarBoundary(startTimeRaw);
      const endMeta = parseCalendarBoundary(endTimeRaw);
      const isActiveNow = stateObj.state === "on";
      const isAllDay = isAllDayAttr || startMeta.isAllDay || endMeta.isAllDay;

      let startMs = startMeta.timestampMs;
      if (Number.isNaN(startMs)) {
        if (!isActiveNow) {
          continue;
        }
        startMs = isAllDay ? startOfTodayMs : nowMs;
      }
      let endMs = endMeta.timestampMs;
      if (Number.isNaN(endMs)) {
        endMs = isAllDay ? startMs + DAY_MS : Math.max(startMs + 3600000, nowMs + 1800000);
      }

      rawCandidates.push({
        summary,
        calendarId,
        startRaw: startTimeRaw,
        startMs,
        endMs,
        isAllDay,
        isOngoingHint: isActiveNow && !isAllDay,
      });
    }
  }

  const ongoingTimed = [];
  const upcomingTimedToday = [];
  const allDayToday = [];
  const upcomingLater = [];
  const seenSignatures = new Set();

  for (const item of rawCandidates) {
    const dedupeSig = `${item.summary.toLowerCase()}|${item.startMs}|${item.isAllDay ? 1 : 0}`;
    if (seenSignatures.has(dedupeSig)) {
      continue;
    }
    seenSignatures.add(dedupeSig);

    if (item.isAllDay) {
      if (item.startMs <= startOfTodayMs && item.endMs > startOfTodayMs) {
        allDayToday.push({ ...item, isOngoing: true, isToday: true, isTomorrow: false });
      } else if (
        item.startMs >= startOfTomorrowMs &&
        item.startMs <= endWindowMs &&
        (options.horizonHours == null || item.startMs - nowMs <= horizonMs)
      ) {
        upcomingLater.push({
          ...item,
          isOngoing: false,
          isToday: false,
          isTomorrow: item.startMs < startOfDayAfterTomorrowMs,
        });
      }
    } else {
      if (item.endMs <= nowMs && !item.isOngoingHint) {
        continue;
      }
      const isOngoing = Boolean(item.isOngoingHint || (item.startMs <= nowMs && item.endMs > nowMs));
      if (isOngoing) {
        ongoingTimed.push({ ...item, isOngoing: true, isToday: true, isTomorrow: false });
      } else if (item.startMs > nowMs && item.startMs < startOfTomorrowMs) {
        upcomingTimedToday.push({ ...item, isOngoing: false, isToday: true, isTomorrow: false });
      } else if (
        item.startMs >= startOfTomorrowMs &&
        item.startMs <= endWindowMs &&
        (options.horizonHours == null || item.startMs - nowMs <= horizonMs)
      ) {
        upcomingLater.push({
          ...item,
          isOngoing: false,
          isToday: false,
          isTomorrow: item.startMs < startOfDayAfterTomorrowMs,
        });
      }
    }
  }

  ongoingTimed.sort((a, b) => a.endMs - b.endMs || a.startMs - b.startMs);
  upcomingTimedToday.sort((a, b) => a.startMs - b.startMs);
  upcomingLater.sort(
    (a, b) =>
      a.startMs - b.startMs || (a.isAllDay === b.isAllDay ? 0 : a.isAllDay ? 1 : -1)
  );

  const ordered = [
    ...ongoingTimed,
    ...upcomingTimedToday,
    ...allDayToday,
    ...upcomingLater,
  ];
  const remainingTodayCount =
    ongoingTimed.length + upcomingTimedToday.length + allDayToday.length;
  const extraTodayCount = Math.max(0, remainingTodayCount - 1);
  const extraTodayLabel =
    extraTodayCount > 0
      ? formatTemplate(language, "more_today", { count: extraTodayCount })
      : "";

  const formattedEvents = ordered.slice(0, maxEvents).map((eventItem) => ({
    summary: eventItem.summary,
    whenLabel: formatCalendarEventWhen(eventItem, nowMs, language, { compactToday }),
    isOngoing: Boolean(eventItem.isOngoing),
    isToday: Boolean(eventItem.isToday),
    isTomorrow: Boolean(eventItem.isTomorrow),
    isAllDay: Boolean(eventItem.isAllDay),
    startMs: eventItem.startMs,
    endMs: eventItem.endMs,
    calendarId: eventItem.calendarId || "",
  }));

  return {
    events: formattedEvents,
    remainingTodayCount,
    extraTodayCount,
    extraTodayLabel,
    isFromCache,
  };
}
