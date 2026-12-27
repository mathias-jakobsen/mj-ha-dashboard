# MJ Home Dashboard

A self-contained, registry-driven Home Assistant Lovelace dashboard strategy and custom cards suite. Zero third-party HACS card dependencies, built for Home Assistant's native Sections design language, with automatic discovery of floors, areas, devices, lights, climate, blinds, media players, cameras, weather, vehicles, calendars, to-do lists, and system health.

## Key features

- **Zero-config auto-discovery**: Generates your entire Home, Room, Media, Energy, Vehicles, Lights, Climate, Security, Sensors, Calendar, Automations, Weather, and System views straight from Home Assistant's Floor, Area, Device, and Entity registries (including Home Assistant 2026+ `parent_device_id` sub-device inheritance).
- **Zero third-party HACS dependencies**: Ships 22 first-party custom cards bundled into a single minified ES module (`mj-ha-dashboard.js`), including a customizable bottom/side navigation bar (`mj-navbar-card`), native `ha-adaptive-dialog` popups (`mj-popup-card`), Music Assistant browser (`mj-music-card`), TV and standalone media player (`mj-media-player-card`), interactive weather with sun arc, exact moon phases, and hybrid rain radar (`mj-weather-card`), native To-do wrapper with dropdown list switcher (`mj-todo-card`), compact indoor activity monitor (`mj-activity-card`), live system health (`mj-system-health-card`), and more.
- **Native-first design**: Matches Home Assistant's native tile cards, headings, 42px sliders, and light/dark themes automatically.
- **Bilingual (English and Danish) + optional display-name localization**: Follows your Home Assistant user language automatically, and supports optional `options.localization` display-name overrides and common-term translation without renaming entities in Home Assistant.
- **Mobile, foldable, tablet, and desktop ready**: Adaptive 2 + 1 desktop layouts, bottom navigation on mobile, top bar or side rail on desktop, on-page visual edit mode with per-user cross-device sync (plus per-device override), and a floating mini media player.

## Installation via HACS

1. Open **HACS** in Home Assistant.
2. Open the top-right menu (`...`) and select **Custom repositories**.
3. Add repository URL:
   ```text
   https://github.com/mathias-jakobsen/mj-ha-dashboard
   ```
   and choose category **Dashboard** (or **Lovelace**).
4. Search for **MJ Home Dashboard** in HACS and select **Download**.
   - To receive pre-releases (`vX.Y.Z-betaNN` / `vX.Y.Z-rcNN`), enable **Show beta versions** in the download dialog.
5. Reload your browser or Home Assistant Companion App.

## Quick start (3 lines of YAML)

Create a new dashboard in **Settings -> Dashboards -> Add dashboard**, open it, click **Edit dashboard -> Raw configuration editor**, and paste:

```yaml
title: Home
strategy:
  type: custom:mj-home
```

That is all that is required. `dashboard_path`, floors, areas, entities, weather, sun, moon, and system maintenance are discovered automatically.

## Full configuration reference

All options are optional and merge recursively with defaults:

```yaml
title: Home
strategy:
  type: custom:mj-home
  options:
    dashboard_path: home-dashboard # Optional: auto-detected from URL when omitted
    title: null # Optional: custom dashboard title
    language: null # Optional: "en" | "da" (defaults to HA user language)

    navigation:
      use_navbar: true
      use_popups: true
      show_media_player: true
      media_require_area: false
      desktop_position: top # top | bottom | left | right
      desktop_min_width: 1024
      mobile_mode: docked # docked | floating
      mobile_show_labels: true

    home:
      house_mode_entity: input_select.house_mode # Optional header badge & popup
      quick_scenes: [] # Optional scene.*/script.* entity IDs shown in Right now & #house-mode popup (auto-discovers area-less house scenes when empty)
      quick_launcher: [] # Optional extra static tiles in the live Home overview
      badges:
        show_persons: true # Show person presence chips in Home header
        show_weather: true # Show primary weather chip in Home header
        show_alarm: true # Auto-discover alarm_control_panel chip in Home header
        show_house_mode: true # Show house_mode_entity chip when configured
        show_rain: true # Contextual rain & weather warning chip (shown only when raining/warning)
        show_lights: false # Opt-in active lights count chip
        show_energy_price: false # Opt-in live electricity price chip in Home header
        show_indoor_climate: false # Opt-in house average temperature & humidity chip
        show_security: false # Opt-in security, locks, and open doors/windows chip
        show_calendar: false # Opt-in next upcoming calendar event chip
        show_todo: false # Opt-in active to-do task count chip
        show_sun: false # Opt-in next sunrise / sunset chip (sun.sun)
        show_media: false # Opt-in contextual media playback chip (shown only while playing)
        show_heating: false # Opt-in contextual active heating chip (shown only while heating)
        show_covers: false # Opt-in blinds / covers open state chip
        show_cameras: false # Opt-in live cameras & activity chip
        show_appliances: false # Opt-in contextual running appliances chip (fan, vacuum, mower)
        show_vehicles: false # Opt-in vehicle battery, charging, lock, or climate status chip
        show_system: false # Opt-in contextual system health chip (shown only when issues exist)
        order: [] # Optional ordered list of header chip IDs
        extra_badges: [] # Optional extra entity IDs or { entity, name, icon, color, navigation_path }
        allow_ui_customize: true # Enable on-page edit mode for Home top chips
      right_now:
        style: bento # bento (multi-size 1x1/2x1/1x2/2x2 live widgets) | compact (uniform rows)
        packing: smart # off | smart (Dense auto tiles) | strict (Gap-free)
        order: [] # Optional ordered list of kinds, e.g. [active_media, active_lights, energy_price, calendar]
        hidden_items: [] # Optional list of kinds to hide, e.g. [cameras, covers, vehicle_preheat]
        tile_sizes: {} # Optional per-kind Bento size overrides, e.g. { energy_price: 2x2, active_lights: 1x1 }
        show_quick_scenes: true # Show compact quick scenes pill row at the bottom of Right now
        auto_discover_scenes: true # Auto-discover area-less house scenes when quick_scenes is empty
        max_quick_scenes: 6 # Maximum quick scene pills displayed in Right now
        allow_ui_customize: true # Enable on-page edit mode for Right now & Explore
      show_attention_section: true
      preheat_temp_threshold: 5 # Outside temperature threshold (C) for morning preheat
      preheat_morning_start: "05:30"
      preheat_morning_end: "09:30"
      preheat_calendar_window_minutes: 90
      vehicle_climate_min_zone_minutes: 10 # Vehicle must dwell in a defined zone >= N min before showing climate on Home
      ev_low_battery_threshold: 35
      air_quality_pm25_threshold: 25
      air_quality_co2_threshold: 1000
      high_humidity_threshold: 72

    more:
      explore_style: bento # bento | compact
      explore_packing: smart # off | smart (Dense auto tiles) | strict (Gap-free)
      explore_order: [] # Optional ordered list of Explore route IDs
      explore_hidden: [] # Optional list of Explore route IDs to hide
      explore_tile_sizes: {} # Optional per-route Bento size overrides, e.g. { weather: 2x1, calendar: 1x1 }
      extra_links: [] # Optional custom navigation shortcuts added to Explore

    lighting:
      all_lights_entity: light.all_house_lights # Optional master light group
      priority_labels: [] # Optional HA label IDs sorted first in room lighting and #active-lights

    weather:
      entity: weather.forecast_home # Optional: auto-discovered
      locations: [] # Optional extra weather locations (supports latitude, longitude, timezone)
      outdoor_entities: [] # Optional extra outdoor sensor entity IDs
      outdoor_area_ids: [] # Optional area IDs treated as outdoor (excluded from indoor air & indoor activity)
      home_alert_min_level: yellow # yellow | orange | red
      show_radar: true # Show native radar camera/image or Windy rain forecast/radar embed
      radar_entity: null # Optional explicit camera.* or image.* radar entity
      radar_url: null # Optional custom iframe radar URL

    energy:
      price_entity: null # Optional: auto-discovered along with sibling thresholds, highlights, and cheapest window
      price_level_entity: null
      remaining_lowest_entity: null
      today_lowest_entity: null
      today_highest_entity: null
      tomorrow_lowest_entity: null
      tomorrow_highest_entity: null
      cheapest_window_entity: null
      in_cheapest_window_entity: null
      threshold_entities: [] # Optional input_number.* / number.* price thresholds
      related_entities: [] # Optional related energy switches/entities shown in sidebar
      chart_card: null # Optional override (defaults to custom:mj-energy-price-card)

    vehicles:
      label: vehicle # HA label used to auto-discover EV / vehicle devices
      items: [] # Optional manual vehicle definitions

    media:
      tv_remotes: {} # Optional explicit mapping: { media_player.living_room_tv: remote.living_room_android_tv } (auto-discovered via device, Universal Media Player active_child, or same area when omitted)

    rooms:
      floor_order: [] # Optional explicit floor_id ordering
      show_device_shortcut: true

    security:
      label: security # HA label to force-include extra entities/devices in Security
      ignore_label: ignore_security # HA label to exclude noisy entities/devices from Security & alerts
      require_label: false # Set true for strict opt-in mode (only entities/devices with `label` or `include_entities`)
      include_entities: [] # Optional explicit entity IDs included in Security
      exclude_entities: [] # Optional explicit entity IDs excluded from Security
      exclude_devices: [] # Optional explicit device IDs excluded from Security
      exclude_labels: [] # Optional additional HA labels excluded from Security
      outdoor_floor_ids: [] # Optional floor IDs excluded from Indoor activity (floors with outdoor MDI icons are also auto-excluded)
      outdoor_area_ids: [] # Optional area IDs excluded from Indoor activity

    localization:
      translate_common_terms: false # Set true to auto-translate generic English HA terms (Motion, Temperature, Living room, etc.) when the active user's language is da
      da: # Recommended: per-language override blocks (applies only when the active user's language matches; falls back to default HA names otherwise)
        floors: {} # Map floor_id -> Danish display name
        areas: {} # Map area_id -> Danish display name
        entities: {} # Map entity_id -> Danish display name
        devices: {} # Map device_id -> Danish display name
        terms: {} # Danish phrase/label replacements (case-insensitive)
      floors: {} # Optional: per-entry language maps (`{ da: "...", en: "..." }`) or global plain strings
      areas: {}
      entities: {}
      devices: {}
      terms: {}

    system:
      low_battery_threshold: 20
      show_repairs: true
      show_updates: true
      show_unavailable: true
      unavailable_min_minutes: 15
      ignore_vehicle_unavailable: true
      ignore_expected_unavailable: true
      ignore_unavailable_label: ignore_unavailable
      unavailable_excluded_entities: []
      unavailable_excluded_devices: []
      unavailable_excluded_labels: []

    exclusions:
      floors: []
      areas: []
      devices: []
      entities: []
      labels: []
```

## Display-name localization (`options.localization`)

If your Home Assistant instance uses English floor, area, or entity names (for example for clean automation IDs) but you want localized labels per user language without renaming entities in Home Assistant, configure `options.localization`.

> Leave `options.language` unset in your dashboard YAML so menus, built-in labels, and per-language `localization` overrides automatically follow each logged-in Home Assistant user's own language preference.

### Option A: Language-grouped blocks (recommended for multi-language households)

Overrides nested under a language key (`da`, `en`, etc.) apply **only** when the active user's language matches. Users running another language automatically see the default Home Assistant names (or their own language block if configured):

```yaml
strategy:
  type: custom:mj-home
  options:
    localization:
      # Auto-translate standard English HA sensor, room, and floor terms when active language is da
      translate_common_terms: true

      da:
        # Override specific floors by floor_id (Settings -> Areas, labels & zones -> Floors)
        floors:
          ground_floor: Stueetage
          first_floor: 1. sal
          outside: Udendørs

        # Override specific areas by area_id
        areas:
          living_room: Stue
          pantry: Spisekammer
          hallway: Gang

        # Override specific entities by entity_id (tiles, covers, media players, sensors, cameras)
        entities:
          light.living_room_table_lamp: Spisebordslampe
          cover.living_room_roller_blind: Rullegardin
          media_player.living_room_tv: Stue TV
          binary_sensor.front_door_contact: Hoveddør

        # Optional custom phrase replacements applied wherever the phrase appears
        terms:
          "Front door": Hoveddør
          "Wall lamp": Væglampe
```

### Option B: Per-entry language maps (or global plain strings)

You can also place `{ da: "...", en: "..." }` maps directly under top-level `floors`, `areas`, `entities`, or `terms` (and freely combine both styles). If a map omits the active user's language, it falls back cleanly to the default Home Assistant name. Plain string values on top-level buckets act as intentional global overrides across all languages.

```yaml
strategy:
  type: custom:mj-home
  options:
    localization:
      areas:
        pantry:
          da: Spisekammer
          en: Pantry
      entities:
        light.living_room_table_lamp:
          da: Spisebordslampe
```

Resolution priority (highest first):
1. Language-grouped ID overrides (`localization.<lang>.{floors,areas,entities}[id]`).
2. Per-entry localized ID maps (`localization.{floors,areas,entities}[id][<lang>]`) or global top-level strings.
3. Language-grouped or per-entry `terms` replacements (case-insensitive, also splits `"Area · Label"` composite titles).
4. Built-in common Home Assistant vocabulary (`translate_common_terms: true`, when the active language is `da`).
5. Original Home Assistant registry/state name unchanged.

Applies across floors, areas, rooms, entity tiles, trend sensors, covers (`mj-cover-card`), TVs (`mj-tv-card`), media players (`mj-media-player-card`), cameras, and Security activity cards.

## Customizing layouts and cross-device sync

You can customize **Home -> Right now**, **Home -> Top chips**, **More -> Explore**, and the **navigation bar** directly inside the dashboard without editing YAML:

### Visual on-page edit mode

- **Right now (Home)**: Tap **Edit** above the **Right now** section to enter edit mode for Right now tiles.
  - Drag tiles directly on the grid to reorder with smooth live reflow.
  - Drag the bottom-right corner handle (or tap the top-right `Auto` / size pill) to switch between `Auto`, `1×1`, `2×1`, `1×2`, and `2×2` in **Bento** mode.
  - Switch between **Bento** and **Compact** views, select packing mode (**Off**, **Dense**, or **Gap-free**), toggle **Inactive** previews on/off to plan contextual tiles (such as Rain, Media, Vehicles, or Alerts), toggle quick scenes, or open **+ Add** to restore hidden tiles.
  - Use **Undo** (`Ctrl+Z` / `Cmd+Z`) to step back one edit at a time, **Reset** to restore YAML defaults, or **Save** to finish. Navigating away with unsaved edits pauses navigation and asks whether to **Keep editing**, **Discard changes**, or **Save changes**.
- **Top chips (Home)**: Tap the subtle pencil icon at the end of the **Top chips** strip to enter independent edit mode for header chips.
  - Drag chips to reorder, tap `×` to hide a chip, toggle **Inactive** chips, open **+ Add chip** for the full 19-chip catalog, or use **Undo**, **Reset**, and **Save**.
- **Explore (More)**: Tap **Edit** above **Explore** on the **More** view to reorder, resize, hide, add, or switch **Bento / Compact** on Explore tiles.
- **Navigation bar**: Open **More -> Customize navigation** (`Mere -> Tilpas menu`), or **hold the More button** in the navigation bar. **Home** and **More** remain pinned while up to **4 middle shortcuts** can be dragged to reorder or added/removed cleanly.

### Per-user sync vs per-device override

Layout customizations across **Right now**, **Top chips**, **Explore**, and **Customize navigation** follow a two-mode storage model:

| Mode | Icon | Behavior |
| :--- | :--- | :--- |
| **Synced** *(default)* | Cloud check (`mdi:cloud-check-outline`) | Automatically synced to your signed-in Home Assistant user account via Home Assistant's native `frontend/user_data` store (cached in `localStorage` for instant zero-flicker startup). Edits on one phone or computer automatically appear on your other devices. |
| **This device** | Phone (`mdi:cellphone`) | Stores an isolated layout locally on that browser/device only without touching your synced account layout (ideal for wall tablets or dedicated displays). |

Tap the sync button inside any edit mode toolbar or the **Customize navigation** header to toggle a device between **Synced** and **This device**. Switching to **This device** starts from a copy of your current visible layout so nothing disappears unexpectedly; switching back to **Synced** immediately restores your account layout.

## Configuring security and built-in Home Assistant labels

### Security vs Security alerts

- **Security (`security_status`)**: Always-available access and perimeter summary tracking alarm panels, locks, doors/windows, cameras, critical alerts, and any label-included entities. Turns green when all secure, orange when doors/windows are open or locks are unlocked, and red (with pulsing attention ring) on critical alerts.
  - **Tap** opens the unified `#security` popup (alarm panels, interactive lock controls, Active / All perimeter filter, and a header button to the full **Security** view).
  - **Hold** navigates directly to the full **Security** view.
- **Security alerts (`alerts`)**: Contextual high-priority alert tile that surfaces only when a critical safety sensor triggers (`smoke`, `gas`, `carbon_monoxide`, `moisture`, `safety`, `tamper`, or `problem`), avoiding duplicate alerts for everyday open doors and windows.

### Customizing security with Home Assistant labels (no YAML required)

By default, Security auto-discovers all visible locks, alarm panels, door/window sensors, and critical safety sensors. You can fine-tune what is included directly in **Settings -> Areas, labels & zones -> Labels** (labels work on both entities and devices, including sub-devices):

- Add label **`security`** to any extra device or entity (for example a custom `binary_sensor`, `valve`, `input_boolean`, or `switch`) to include it in Security and the `#security` popup.
- Add label **`ignore_security`** to any noisy device or entity (for example an interior cabinet or mailbox sensor) to exclude it from Security, Security alerts, and perimeter status.
- For strict opt-in control where **only** explicitly labeled devices/entities appear in Security, set `options.security.require_label: true` in your dashboard YAML.

### Built-in Home Assistant label reference

| Label ID | Default option | Effect |
| :--- | :--- | :--- |
| `vehicle` | `vehicles.label` | Marks a device as a vehicle/EV for the Vehicles view, Home attention tiles, and exclusion from house batteries/sensors. |
| `security` | `security.label` | Force-includes an entity or device in Security and the `#security` popup (required when `security.require_label: true`). |
| `ignore_security` | `security.ignore_label` | Excludes an entity or device from Security status, Security alerts, and perimeter views. |
| `ignore_unavailable` | `system.ignore_unavailable_label` | Excludes an entity or device from System health unavailable alerts. |

## Included custom cards

All cards are bundled automatically and can also be used standalone on any dashboard:

- `custom:mj-activity-card` — Compact active / all floor -> area sensor overview for Indoor activity, Outdoor activity, and Perimeter safety popups
- `custom:mj-area-card` — Room summary card with multi-badge indicators and horizontal brightness slide
- `custom:mj-automations-card` — Live searchable and area-grouped automations directory
- `custom:mj-batteries-card` — Live battery health grid with threshold filters
- `custom:mj-cover-card` — Native 2-row cover control card with optional My position support
- `custom:mj-devices-card` — Live device browser grouped by area
- `custom:mj-energy-price-card` — Responsive 1:1 hourly spot price chart, cheapest-window planner, and inline price threshold steppers
- `custom:mj-home-badges-card` — Configurable 19-chip Home header status strip with on-page edit mode
- `custom:mj-media-player-card` — Calm single-row smart display, receiver, and standalone media player card
- `custom:mj-music-card` — Music Assistant player, per-user library/private playlist scoping, global search, speaker grouping, and queue
- `custom:mj-nav-tile-card` — Native tile-matched navigation and live-metric status card
- `custom:mj-navbar-card` — Adaptive per-device customizable navigation bar with floating mini media player
- `custom:mj-popup-card` — Hash-triggered native `ha-adaptive-dialog` popup host
- `custom:mj-quick-launcher-card` — Contextual live home status, pills, and smart 2-column sidebar launcher
- `custom:mj-room-context-card` — Frameless dynamic room tabs and popup triggers for sensors, devices, automations, and cameras
- `custom:mj-scene-card` — Compact scene trigger tile
- `custom:mj-sensors-card` — Filterable sensor overview embedding native trend-graph tiles
- `custom:mj-system-health-card` — Live Needs attention, Updates, and Unavailable views
- `custom:mj-todo-card` — Native Home Assistant `todo-list` card wrapper with Top-Layer dropdown list switcher
- `custom:mj-tv-card` — State-aware TV controller with passthrough soundbar volume, expandable tactile D-pad remote, and categorized Sources & apps browser
- `custom:mj-vehicle-card` — Generic EV and vehicle status card with interactive charge-limit slider popover and dynamic quick controls
- `custom:mj-weather-card` — Current weather, 24-hour curve, 7-day temperature bars, sun arc, exact moon phases, Dynamic Weather refresh, and hybrid rain forecast/radar

## Development and releases

- Source modules live under `src/cards/` and `src/strategy/`.
- Run `npm run check` locally to run `scripts/validate.py`, Node and Python unit tests, esbuild bundling (`dist/mj-ha-dashboard.js`), and syntax verification.
- Push a `vX.Y.Z-betaNN` tag via `python3 scripts/release.py beta` to publish a HACS beta pre-release via GitHub Actions.
- Push a `vX.Y.Z` tag via `python3 scripts/release.py stable` to publish a stable HACS release.

## License

Licensed under the [MIT License](LICENSE).
