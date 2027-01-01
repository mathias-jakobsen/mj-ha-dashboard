/**
 * Realistic, 100% generic EN/DA demo widget payloads for Home "Right now" tiles
 * while on-page Edit Mode is active, so users can visually preview how every tile
 * (including currently idle contextual tiles or an empty calendar/to-do list) looks
 * across all four Bento sizes (`1x1`, `2x1`, `1x2`, `2x2`).
 *
 * Zero personal data, strict Sentence case, zero emojis.
 */

const DEMO_TRANSLATIONS = {
  en: {
    "media.title": "Morning acoustic",
    "media.artist": "Living room",
    "media.second_title": "Evening jazz",
    "media.second_artist": "Kitchen",
    "media.playing": "Playing",
    "calendar.title": "Calendar",
    "calendar.ev1": "Dentist appointment",
    "calendar.ev2": "Dinner with friends",
    "calendar.ev3": "Team standup",
    "calendar.when1": "14:00",
    "calendar.when2": "18:30",
    "calendar.when3": "Tomorrow 09:00",
    "calendar.todo_badge": "2 tasks",
    "rain.title": "Rain soon",
    "rain.subtitle": "From 15:00",
    "rain.badge": "1.8 mm/h",
    "vehicle.title": "Electric car",
    "vehicle.subtitle": "78% · Charging",
    "vehicle.preheat_title": "Preheat vehicle",
    "vehicle.preheat_sub": "2 °C outside",
    "heating.title": "Heating",
    "heating.sub": "2 active",
    "heating.room1": "Living room",
    "heating.room2": "Bathroom",
    "covers.title": "Blinds",
    "covers.sub": "3 open",
    "covers.rooms": "Living room, Kitchen",
    "cameras.title": "Cameras",
    "cameras.sub": "2/2 live",
    "cameras.cam1": "Front door",
    "cameras.cam2": "Garden",
    "weather.title": "Weather",
    "weather.condition": "Partly cloudy",
    "weather.range": "H: 16° · L: 9°",
    "weather.meta": "Feels like 13° · 4.2 m/s",
    "todo.title": "To-do",
    "todo.badge": "3 tasks",
    "todo.item1": "Buy milk and bread",
    "todo.item2": "Water indoor plants",
    "todo.item3": "Book car service",
    "weather_alert.title": "Strong wind gusts",
    "weather_alert.badge": "Orange",
    "weather_alert.place": "Local area",
    "weather_alert.window": "14:00–20:00",
    "weather_alert.metric": "22 m/s",
    "weather_alert.desc": "Gusts up to 22 m/s expected in exposed areas through the evening.",
    "alerts.title": "Security alerts",
    "alerts.badge": "1 active",
    "alerts.detail": "Water leak · Utility room",
    "alerts.issue_label": "Water leak",
    "alerts.issue_room": "Utility room",
    "indoor_air.title": "Indoor air",
    "indoor_air.sub": "CO2 1120 ppm",
    "appliances.title": "Robot vacuum",
    "appliances.sub": "Cleaning",
    "system.title": "System",
    "system.sub": "3 need attention",
    "system.low_battery": "Low battery",
    "system.updates": "Updates",
    "lights.title": "Lights",
    "lights.sub": "4 on",
    "lights.room1": "Living room",
    "lights.room2": "Kitchen",
    "lights.room3": "Entrance",
    "energy.title": "Electricity",
    "energy.sub": "Cheap now",
    "climate.title": "Indoor climate",
    "climate.sub": "21.4 °C · 48%",
    "security.title": "Security",
    "security.sub": "All secure",
    "security.locked": "Locked",
    "security.closed": "All closed",
  },
  da: {
    "media.title": "Morgenakustik",
    "media.artist": "Stue",
    "media.second_title": "Aftenjazz",
    "media.second_artist": "Køkken",
    "media.playing": "Afspiller",
    "calendar.title": "Kalender",
    "calendar.ev1": "Tandlæge",
    "calendar.ev2": "Middag med venner",
    "calendar.ev3": "Morgenmøde",
    "calendar.when1": "14:00",
    "calendar.when2": "18:30",
    "calendar.when3": "I morgen 09:00",
    "calendar.todo_badge": "2 opgaver",
    "rain.title": "Regn snart",
    "rain.subtitle": "Fra 15:00",
    "rain.badge": "1,8 mm/t",
    "vehicle.title": "Elbil",
    "vehicle.subtitle": "78% · Lader",
    "vehicle.preheat_title": "Forvarm bil",
    "vehicle.preheat_sub": "2 °C ude",
    "heating.title": "Varme",
    "heating.sub": "2 aktive",
    "heating.room1": "Stue",
    "heating.room2": "Badeværelse",
    "covers.title": "Gardiner",
    "covers.sub": "3 åbne",
    "covers.rooms": "Stue, Køkken",
    "cameras.title": "Kameraer",
    "cameras.sub": "2/2 live",
    "cameras.cam1": "Hoveddør",
    "cameras.cam2": "Have",
    "weather.title": "Vejr",
    "weather.condition": "Delvist skyet",
    "weather.range": "H: 16° · L: 9°",
    "weather.meta": "Føles som 13° · 4,2 m/s",
    "todo.title": "Opgaver",
    "todo.badge": "3 opgaver",
    "todo.item1": "Køb mælk og brød",
    "todo.item2": "Vand planter",
    "todo.item3": "Bestil bilservice",
    "weather_alert.title": "Kraftige vindstød",
    "weather_alert.badge": "Orange",
    "weather_alert.place": "Lokalområde",
    "weather_alert.window": "14:00–20:00",
    "weather_alert.metric": "22 m/s",
    "weather_alert.desc": "Vindstød op til 22 m/s ventes i udsatte områder gennem aftenen.",
    "alerts.title": "Sikkerhedsadvarsel",
    "alerts.badge": "1 aktiv",
    "alerts.detail": "Vandlækage · Bryggers",
    "alerts.issue_label": "Vandlækage",
    "alerts.issue_room": "Bryggers",
    "indoor_air.title": "Luftkvalitet",
    "indoor_air.sub": "CO2 1120 ppm",
    "appliances.title": "Robotstøvsuger",
    "appliances.sub": "Rengør",
    "system.title": "System",
    "system.sub": "3 kræver fokus",
    "system.low_battery": "Lavt batteri",
    "system.updates": "Opdateringer",
    "lights.title": "Lys",
    "lights.sub": "4 tændt",
    "lights.room1": "Stue",
    "lights.room2": "Køkken",
    "lights.room3": "Entré",
    "energy.title": "Elpris",
    "energy.sub": "Billig nu",
    "climate.title": "Indeklima",
    "climate.sub": "21,4 °C · 48%",
    "security.title": "Sikkerhed",
    "security.sub": "Alt sikret",
    "security.locked": "Låst",
    "security.closed": "Alt lukket",
  },
};

function demoText(key, language = "en") {
  const dict = DEMO_TRANSLATIONS[language] || DEMO_TRANSLATIONS.en;
  return dict[key] ?? DEMO_TRANSLATIONS.en[key] ?? key;
}

/**
 * Builds a realistic demo tile spec (with rich `bentoWidget` data) for any Right now `kind`
 * so users editing layouts can accurately judge all 4 Bento sizes even for idle/empty tiles.
 *
 * @param {string} kind - Right now tile kind.
 * @param {string} [language="en"] - UI language code.
 * @returns {Object|null} Demo tile payload matching `_resolveDynamicItem()` output shape.
 */
export function buildDemoRightNowTile(kind, language = "en") {
  if (kind === "active_media") {
    const primary = {
      entityId: "media_player.demo_living",
      isPlaying: true,
      isPaused: false,
      isTv: false,
      mediaTitle: demoText("media.title", language),
      mediaArtist: demoText("media.artist", language),
      playerName: demoText("media.artist", language),
      pictureUrl: "",
      progressPercent: 48,
      volumePercent: 42,
      isMuted: false,
      supportsVolume: true,
      supportsNext: true,
      supportsPrevious: true,
      statusLabel: demoText("media.playing", language),
    };
    const secondary = {
      entityId: "media_player.demo_kitchen",
      isPlaying: true,
      isPaused: false,
      isTv: false,
      mediaTitle: demoText("media.second_title", language),
      mediaArtist: demoText("media.second_artist", language),
      playerName: demoText("media.second_artist", language),
      pictureUrl: "",
      progressPercent: 26,
      volumePercent: 30,
      isMuted: false,
      supportsVolume: true,
      supportsNext: false,
      supportsPrevious: false,
      statusLabel: demoText("media.playing", language),
    };
    return {
      name: primary.mediaTitle,
      subtitle: primary.mediaArtist,
      icon: "mdi:speaker-play",
      color: "green",
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "active_media",
        ...primary,
        totalPlayers: 2,
        extraCount: 1,
        extraDeckCount: 0,
        players: [primary, secondary],
      },
    };
  }

  if (kind === "calendar") {
    return {
      name: demoText("calendar.title", language),
      subtitle: `${demoText("calendar.when1", language)} · ${demoText("calendar.ev1", language)}`,
      icon: "mdi:calendar-clock",
      color: "purple",
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "calendar",
        headerLabel: demoText("calendar.title", language),
        todoBadge: demoText("calendar.todo_badge", language),
        events: [
          { summary: demoText("calendar.ev1", language), whenLabel: demoText("calendar.when1", language), isOngoing: false, isToday: true },
          { summary: demoText("calendar.ev2", language), whenLabel: demoText("calendar.when2", language), isOngoing: false, isToday: true },
          { summary: demoText("calendar.ev3", language), whenLabel: demoText("calendar.when3", language), isOngoing: false, isToday: false },
        ],
      },
    };
  }

  if (kind === "rain_now") {
    return {
      name: demoText("rain.title", language),
      subtitle: demoText("rain.subtitle", language),
      icon: "mdi:weather-rainy",
      color: "blue",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "rain_now",
        isRainingNow: false,
        intensityBadge: demoText("rain.badge", language),
        hourlySlots: [
          { timeLabel: "15:00", icon: "mdi:weather-rainy", tempText: "12°", precipText: "1.2 mm", isWet: true },
          { timeLabel: "16:00", icon: "mdi:weather-pouring", tempText: "11°", precipText: "2.4 mm", isWet: true },
          { timeLabel: "17:00", icon: "mdi:weather-rainy", tempText: "11°", precipText: "0.8 mm", isWet: true },
          { timeLabel: "18:00", icon: "mdi:weather-cloudy", tempText: "10°", precipText: "", isWet: false },
        ],
      },
    };
  }

  if (kind === "vehicles_attention") {
    return {
      name: demoText("vehicle.title", language),
      subtitle: demoText("vehicle.subtitle", language),
      icon: "mdi:car-electric-outline",
      color: "blue",
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "vehicle_active",
        batteryPercent: 78,
        targetPercent: 80,
        isCharging: true,
        rightText: "11.0 kW · 340 km",
      },
    };
  }

  if (kind === "vehicle_preheat") {
    return {
      name: demoText("vehicle.preheat_title", language),
      subtitle: demoText("vehicle.preheat_sub", language),
      icon: "mdi:car-defrost-front",
      color: "blue",
      isActive: false,
      defaultBentoSize: "2x1",
      bentoWidget: {
        type: "vehicle_preheat",
        preheatSlug: "demo",
        supportsTemperature: true,
        targetTemp: 21,
        targetTempText: "21 °C",
        tempUnit: "°C",
      },
    };
  }

  if (kind === "heating") {
    return {
      name: demoText("heating.title", language),
      subtitle: demoText("heating.sub", language),
      icon: "mdi:fire",
      color: "red",
      isActive: false,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "heating",
        heatingRooms: [
          { name: demoText("heating.room1", language), tempSummary: "21.0° → 22.0°" },
          { name: demoText("heating.room2", language), tempSummary: "21.5° → 23.0°" },
        ],
      },
    };
  }

  if (kind === "covers") {
    return {
      name: demoText("covers.title", language),
      subtitle: demoText("covers.sub", language),
      icon: "mdi:blinds-open",
      color: "blue",
      isActive: false,
      defaultBentoSize: "2x1",
      bentoWidget: {
        type: "covers",
        canControl: true,
        isAnyOpen: true,
        roomsPreview: demoText("covers.rooms", language),
      },
    };
  }

  if (kind === "cameras") {
    return {
      name: demoText("cameras.title", language),
      subtitle: demoText("cameras.sub", language),
      icon: "mdi:cctv",
      color: "indigo",
      isActive: false,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "cameras",
        hasActivity: false,
        cameras: [
          { entityId: "camera.demo_1", name: demoText("cameras.cam1", language), isOnline: true, pictureUrl: "", hasActivity: false },
          { entityId: "camera.demo_2", name: demoText("cameras.cam2", language), isOnline: true, pictureUrl: "", hasActivity: false },
        ],
      },
    };
  }

  if (kind === "weather_now") {
    return {
      name: demoText("weather.title", language),
      subtitle: `${demoText("weather.condition", language)} · 14.2 °C`,
      icon: "mdi:weather-partly-cloudy",
      color: "blue",
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "weather_now",
        tempText: "14.2 °C",
        conditionLabel: demoText("weather.condition", language),
        rangeText: demoText("weather.range", language),
        metaText: demoText("weather.meta", language),
        hourlySlots: [
          { timeLabel: "13:00", icon: "mdi:weather-partly-cloudy", tempText: "15°", precipText: "", isWet: false },
          { timeLabel: "14:00", icon: "mdi:weather-sunny", tempText: "16°", precipText: "", isWet: false },
          { timeLabel: "15:00", icon: "mdi:weather-partly-cloudy", tempText: "15°", precipText: "", isWet: false },
          { timeLabel: "16:00", icon: "mdi:weather-cloudy", tempText: "13°", precipText: "", isWet: false },
        ],
      },
    };
  }

  if (kind === "todo_list") {
    return {
      name: demoText("todo.title", language),
      subtitle: demoText("todo.badge", language),
      icon: "mdi:checkbox-marked-outline",
      color: "primary",
      isActive: false,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "todo_list",
        countBadge: demoText("todo.badge", language),
        items: [
          { uid: "demo-1", summary: demoText("todo.item1", language) },
          { uid: "demo-2", summary: demoText("todo.item2", language) },
          { uid: "demo-3", summary: demoText("todo.item3", language) },
        ],
      },
    };
  }

  if (kind === "weather_alerts") {
    return {
      name: demoText("weather_alert.title", language),
      subtitle: `${demoText("weather_alert.place", language)} · ${demoText("weather_alert.window", language)}`,
      icon: "mdi:weather-windy",
      color: "orange",
      isActive: false,
      defaultBentoSize: "2x2",
      bentoWidget: {
        type: "weather_alerts",
        headerSubtitle: demoText("weather_alert.place", language),
        badgeText: demoText("weather_alert.badge", language),
        badgeTone: "orange",
        description: demoText("weather_alert.desc", language),
        chips: [
          { icon: "mdi:clock-outline", label: demoText("weather_alert.window", language), tone: "orange" },
          { icon: "mdi:weather-windy", label: demoText("weather_alert.metric", language) },
        ],
      },
    };
  }

  if (kind === "alerts") {
    return {
      name: demoText("alerts.title", language),
      subtitle: demoText("alerts.detail", language),
      icon: "mdi:shield-alert-outline",
      color: "red",
      isActive: false,
      defaultBentoSize: "2x1",
      bentoWidget: {
        type: "alerts",
        headerSubtitle: demoText("alerts.badge", language),
        badgeText: demoText("alerts.badge", language),
        badgeTone: "red",
        issueRows: [
          {
            icon: "mdi:water-alert-outline",
            label: demoText("alerts.issue_label", language),
            count: demoText("alerts.issue_room", language),
            tone: "red",
          },
        ],
      },
    };
  }

  if (kind === "indoor_air") {
    return {
      name: demoText("indoor_air.title", language),
      subtitle: demoText("indoor_air.sub", language),
      icon: "mdi:air-filter",
      color: "teal",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "indoor_air",
        fanEntityId: "",
      },
    };
  }

  if (kind === "active_appliances") {
    return {
      name: demoText("appliances.title", language),
      subtitle: demoText("appliances.sub", language),
      icon: "mdi:robot-vacuum",
      color: "green",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "active_appliances",
        isFan: false,
        stopEntityId: "",
      },
    };
  }

  if (kind === "system_attention") {
    return {
      name: demoText("system.title", language),
      subtitle: demoText("system.sub", language),
      icon: "mdi:heart-pulse",
      color: "red",
      isActive: false,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "system_attention",
        issueRows: [
          { icon: "mdi:battery-alert", label: demoText("system.low_battery", language), count: "1", tone: "red" },
          { icon: "mdi:update", label: demoText("system.updates", language), count: "2", tone: "primary" },
        ],
      },
    };
  }

  if (kind === "active_lights") {
    return {
      name: demoText("lights.title", language),
      subtitle: demoText("lights.sub", language),
      icon: "mdi:lightbulb-on",
      color: "amber",
      isActive: false,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "active_lights",
        canTurnOff: false,
        activeCount: 4,
        avgBrightnessPercent: 72,
        roomsPreview: `${demoText("lights.room1", language)}, ${demoText("lights.room2", language)}`,
        roomChips: [
          { label: demoText("lights.room1", language), tone: "amber" },
          { label: demoText("lights.room2", language), tone: "amber" },
          { label: demoText("lights.room3", language), tone: "amber" },
        ],
      },
    };
  }

  if (kind === "energy_price") {
    const demoSlots = [
      { ratio: 0.25, isCurrent: true, level: "low", label: "09:00", price: 0.62 },
      { ratio: 0.35, isCurrent: false, level: "low", label: "10:00", price: 0.78 },
      { ratio: 0.45, isCurrent: false, level: "medium", label: "11:00", price: 1.05 },
      { ratio: 0.6, isCurrent: false, level: "medium", label: "12:00", price: 1.32 },
      { ratio: 0.9, isCurrent: false, level: "high", label: "17:00", price: 2.15 },
      { ratio: 0.82, isCurrent: false, level: "high", label: "18:00", price: 1.92 },
      { ratio: 0.52, isCurrent: false, level: "medium", label: "19:00", price: 1.24 },
      { ratio: 0.3, isCurrent: false, level: "low", label: "20:00", price: 0.72 },
    ];
    return {
      name: demoText("energy.title", language),
      subtitle: demoText("energy.sub", language),
      icon: "mdi:leaf",
      color: "green",
      isActive: false,
      defaultBentoSize: "1x2",
      bentoWidget: {
        type: "energy_price",
        formattedPrice: "0.62 kr",
        slots: demoSlots,
        axisSummary: { minText: "0.62", maxText: "2.15", endTime: "20:00" },
      },
    };
  }

  if (kind === "indoor_climate") {
    return {
      name: demoText("climate.title", language),
      subtitle: demoText("climate.sub", language),
      icon: "mdi:home-thermometer-outline",
      color: "teal",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "indoor_climate",
        tempText: "21.4 °C",
        humidityText: "48%",
        rangeText: "20.2–22.1 °C",
      },
    };
  }

  if (kind === "security_status") {
    return {
      name: demoText("security.title", language),
      subtitle: demoText("security.sub", language),
      icon: "mdi:shield-check-outline",
      color: "green",
      isActive: false,
      defaultBentoSize: "1x1",
      bentoWidget: {
        type: "security_status",
        detailText: demoText("security.sub", language),
        chips: [
          { icon: "mdi:lock-outline", label: demoText("security.locked", language), tone: "green" },
          { icon: "mdi:door-closed", label: demoText("security.closed", language), tone: "" },
        ],
      },
    };
  }

  return null;
}
