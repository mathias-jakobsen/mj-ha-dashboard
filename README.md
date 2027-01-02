# MJ Home Dashboard

[![Latest release](https://img.shields.io/github/v/release/mathias-jakobsen/mj-ha-dashboard)](https://github.com/mathias-jakobsen/mj-ha-dashboard/releases)
[![Validate](https://github.com/mathias-jakobsen/mj-ha-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/mathias-jakobsen/mj-ha-dashboard/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/mathias-jakobsen/mj-ha-dashboard)](LICENSE)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mathias-jakobsen&repository=mj-ha-dashboard&category=plugin)

Create a complete, polished Home Assistant dashboard in three lines of YAML — with zero third-party card dependencies. Your floors, rooms, lights, climate, blinds, media players, cameras, weather, vehicles, calendars, to-do lists, and system health are discovered automatically from Home Assistant and can be customized visually right on the page.

## Features

- **Automatic discovery**: Builds your Home, Room, Media, Energy, Vehicles, Lights, Climate, Security, Sensors, Calendar, To-do, Automations, Weather, and System views straight from Home Assistant's floors, areas, devices, and entities (including sub-device inheritance).
- **Zero third-party HACS dependencies**: Bundles 24 first-party custom cards into a single file (`mj-ha-dashboard.js`), matching Home Assistant's native Sections layout, tile cards, sliders, and light/dark themes.
- **Customize directly on screen**: Drag, resize, hide, or add Home tiles, top status chips, Explore cards, and navigation bar shortcuts visually — synced to your Home Assistant user account or overridden per device.
- **Built for every screen**: Adaptive desktop layouts with top bar or side rail, docked or floating mobile bottom navigation, native adaptive popups, and a floating mini media player.
- **English and Danish built in**: Follows each logged-in user's Home Assistant language automatically, with optional display-name localization without renaming entities.

## Installation

### Install with HACS (recommended)

1. Click the **Open in HACS** button above (or open **HACS -> Custom repositories**, add `https://github.com/mathias-jakobsen/mj-ha-dashboard`, and choose category **Dashboard**).
2. Search for **MJ Home Dashboard** in HACS and click **Download**.
   - To try pre-releases (`vX.Y.Z-betaNN`), enable **Show beta versions** in the download dialog.
3. Reload your browser or Home Assistant Companion App.

<details>
<summary>Manual installation</summary>

1. Download `mj-ha-dashboard.js` from the latest [GitHub release](https://github.com/mathias-jakobsen/mj-ha-dashboard/releases) and copy it into `/config/www/`.
2. In Home Assistant, go to **Settings -> Dashboards -> Resources -> Add resource**.
3. Set URL to `/local/mj-ha-dashboard.js` and resource type to **JavaScript module**.
4. Reload your browser or Home Assistant Companion App.

</details>

## Quick start

1. Go to **Settings -> Dashboards -> Add dashboard** and create a new dashboard.
2. Open the dashboard, click **Edit dashboard -> Raw configuration editor**, and paste these three lines:

```yaml
title: Home
strategy:
  type: custom:mj-home
```

3. Click **Save** and close the editor. Everything — floors, rooms, entities, weather, sun, moon, and system maintenance — is discovered automatically.

## Customizing in the UI

You can customize **Home -> Right now**, **Home -> Top chips**, **More -> Explore**, and the **navigation bar** directly inside the dashboard without editing YAML.

### Visual on-page edit mode

- **Right now (Home)**: Tap **Edit** above the **Right now** section to drag tiles to reorder, drag the bottom-right corner (or tap the size pill) to switch between `Auto`, `1x1`, `2x1`, `1x2`, and `2x2` in **Bento** mode, switch between **Bento** and **Compact** views, change packing mode (**Off**, **Dense**, or **Gap-free**), preview **Inactive** contextual tiles, or open **+ Add** to add built-in tiles or rich custom entity widgets with a live Bento preview and savable **Tile size**, plus **Undo**, **Reset**, and **Save**.
- **Top chips (Home)**: Tap the pencil icon at the end of the **Top chips** strip to drag chips to reorder, hide chips, preview **Inactive** chips, or open **+ Add chip** for the full 19-chip catalog and custom entities.
- **Explore (More)**: Tap **Edit** above **Explore** on the **More** view to reorder, resize, hide, add, or switch **Bento / Compact** on Explore tiles.
- **Navigation bar**: Open **More -> Customize navigation** (`Mere -> Tilpas menu`), or **hold the More button** in the navigation bar. **Home** and **More** stay pinned while up to **4 middle shortcuts** can be dragged, added, or removed.

### Per-user sync vs. per-device override

| Mode | Icon | Behavior |
| :--- | :--- | :--- |
| **Synced** *(default)* | Cloud check (`mdi:cloud-check-outline`) | Automatically synced to your signed-in Home Assistant user account via Home Assistant's native `frontend/user_data` store (cached in `localStorage` for instant zero-flicker startup). Edits on one phone or computer automatically appear on your other devices. |
| **This device** | Phone (`mdi:cellphone`) | Stores an isolated layout locally on that browser/device only without touching your synced account layout (ideal for wall tablets or dedicated displays). |

Tap the sync button inside any edit toolbar or the **Customize navigation** header to toggle between **Synced** and **This device**.

## Configuration

Most everyday adjustments can be made without YAML using built-in Home Assistant labels in **Settings -> Areas, labels & zones -> Labels** (labels work on both entities and devices, including sub-devices).

### Built-in Home Assistant labels (no YAML required)

| Label ID | Default option | Effect |
| :--- | :--- | :--- |
| `vehicle` | `vehicles.label` | Marks a device as a vehicle/EV for the Vehicles view, Home attention tiles, and exclusion from house batteries/sensors. |
| `security` | `security.label` | Force-includes an entity or device in Security and the `#security` popup (required when `security.require_label: true`). |
| `ignore_security` | `security.ignore_label` | Excludes an entity or device from Security status, Security alerts, and perimeter views (useful for noisy interior sensors). |
| `ignore_unavailable` | `system.ignore_unavailable_label` | Excludes an entity or device from System health unavailable alerts. |
| `todo_owner_<slug>` | Managed automatically by **Manage lists** | Scopes a `todo.*` list privately to a specific household member (or `todo_owner_uid_<id>` when no `person.*` entity exists). |

### Security vs. security alerts

- **Security (`security_status`)**: Always-available access and perimeter summary tracking alarm panels, locks, doors/windows, cameras, critical alerts, and label-included entities. Tap to open the `#security` popup; hold to open the full **Security** view.
- **Security alerts (`alerts`)**: Contextual high-priority alert tile shown only when a critical safety sensor triggers (`smoke`, `gas`, `carbon_monoxide`, `moisture`, `safety`, `tamper`, or `problem`).

<details>
<summary>Full YAML configuration reference (all options are optional)</summary>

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
      page_transitions: true # Subtle direction-aware transitions between dashboard views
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
        show_lights: false # Opt-in contextual active lights count chip (auto-hides when all lights are off)
        show_energy_price: false # Opt-in live electricity price chip in Home header
        show_indoor_climate: false # Opt-in house average temperature & humidity chip
        show_security: false # Opt-in security, locks, and open doors/windows chip
        show_calendar: false # Opt-in contextual next upcoming calendar event chip (auto-hides when empty)
        show_todo: false # Opt-in contextual active to-do task count chip (auto-hides when empty)
        show_sun: false # Opt-in next sunrise / sunset chip (sun.sun)
        show_media: false # Opt-in contextual media playback chip (shown only while playing)
        show_heating: false # Opt-in contextual active heating chip (shown only while heating)
        show_covers: false # Opt-in contextual blinds / covers open state chip (auto-hides when all closed)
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

    integrations:
      settings_visibility: admin # admin | all | hidden (visibility of integration settings UI)
      dynamic_areas: auto # auto | true | false
      dynamic_lighting: auto # auto | true | false
      danish_energy_prices: auto # auto | true | false
      dynamic_weather: auto # auto | true | false
      logic_group_matrix: auto # auto | true | false
      tesla_public_key: auto # auto | true | false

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
      map_persons: me # me | all | none (default person visibility on vehicle maps; toggleable live)
      items: [] # Optional manual vehicle definitions

    media:
      tv_remotes: {} # Optional explicit mapping: { media_player.living_room_tv: remote.living_room_android_tv } (auto-discovered via device, Universal Media Player active_child, or same area when omitted)

    todo:
      shared_lists: [] # Optional explicit list of shared todo.* entity IDs visible to everyone
      list_owners: {} # Optional map of todo.* entity ID -> person slug or user ID for private scoping
      default_show_completed: false # Keep completed tasks collapsed by default

    rooms:
      floor_order: [] # Optional explicit floor_id ordering
      show_device_shortcut: true
      include_scripts_in_scenes: false # Set true to include all room scripts under Scenes (otherwise only scene.* or labeled scripts)
      scene_script_label: scene # HA label to opt-in individual room scripts under Scenes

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
      admin_only: true # Hide technical maintenance, devices, automations, and /config/* links from non-admin users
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

</details>

<details>
<summary>Display-name localization (`options.localization`)</summary>

If your Home Assistant instance uses English floor, area, or entity names (for example for clean automation IDs) but you want localized labels per user language without renaming entities in Home Assistant, configure `options.localization`.

Leave `options.language` unset in your dashboard YAML so menus, built-in labels, and per-language `localization` overrides automatically follow each logged-in Home Assistant user's own language preference.

**Option A: Language-grouped blocks (recommended for multi-language households)**

```yaml
strategy:
  type: custom:mj-home
  options:
    localization:
      translate_common_terms: true

      da:
        floors:
          ground_floor: Stueetage
          first_floor: 1. sal
          outside: Udendørs

        areas:
          living_room: Stue
          pantry: Spisekammer
          hallway: Gang

        entities:
          light.living_room_table_lamp: Spisebordslampe
          cover.living_room_roller_blind: Rullegardin
          media_player.living_room_tv: Stue TV
          binary_sensor.front_door_contact: Hoveddør

        terms:
          "Front door": Hoveddør
          "Wall lamp": Væglampe
```

**Option B: Per-entry language maps (or global plain strings)**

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

</details>

## Included custom cards

All 25 custom cards are bundled automatically and can also be used standalone on any Home Assistant dashboard:

<details>
<summary>View all 25 bundled custom cards</summary>

- `custom:mj-activity-card` — Compact active / all floor -> area sensor overview for Indoor activity, Outdoor activity, and Perimeter safety popups
- `custom:mj-area-card` — Room summary card with multi-badge indicators and horizontal brightness slide
- `custom:mj-automations-card` — Live searchable and area-grouped automations directory
- `custom:mj-batteries-card` — Live battery health grid with threshold filters
- `custom:mj-cover-card` — Native 2-row cover control card with optional My position support
- `custom:mj-devices-card` — Live device browser grouped by area
- `custom:mj-dynamic-lighting-card` — Interactive 24-hour circadian lighting curve visualizer synced live to Dynamic Lighting entities across all 5 curve shapes, time/sun/hybrid winter modes, winter hold, and sleep mode
- `custom:mj-energy-price-card` — Responsive 1:1 hourly spot price chart, cheapest-window planner, and inline price threshold steppers
- `custom:mj-home-badges-card` — Configurable 19-chip Home header status strip with on-page edit mode
- `custom:mj-integrations-settings-card` — Admin-gated Integrations & settings hub with UI opt-out toggles plus contextual Dynamic Lighting and Dynamic Areas control bars
- `custom:mj-media-player-card` — Calm single-row smart display, receiver, and standalone media player card
- `custom:mj-music-card` — Music Assistant player with inline playlist drill-in, automatic empty-playlist hiding, synchronized favorites and sleep timer, global search, speaker grouping, and full queue controls
- `custom:mj-nav-tile-card` — Native tile-matched navigation and live-metric status card
- `custom:mj-navbar-card` — Adaptive per-device customizable navigation bar with floating mini media player
- `custom:mj-popup-card` — Hash-triggered native `ha-adaptive-dialog` popup host
- `custom:mj-quick-launcher-card` — Contextual live Right now Bento/Compact widgets, rich custom entity tiles, vehicle preheat temperature controls, and quick scenes strip
- `custom:mj-room-context-card` — Frameless dynamic room tabs and popup triggers for sensors, devices, automations, and cameras
- `custom:mj-scene-card` — Compact scene trigger tile
- `custom:mj-sensors-card` — Filterable sensor overview embedding native trend-graph tiles
- `custom:mj-system-health-card` — Live Needs attention, Updates, and Unavailable views
- `custom:mj-todo-card` — Standalone interactive to-do workspace with Personal/Shared list scoping, drag-and-drop reordering, floating multi-select batch move/delete bar, native Edit task dialog with Material 3 calendar picker, and collapsible Completed cleanup
- `custom:mj-tv-card` — State-aware TV controller with passthrough soundbar volume, expandable tactile D-pad remote, and categorized Sources & apps browser
- `custom:mj-vehicle-card` — Generic EV and vehicle status card with interactive charge-limit slider popover, preheat target temperature controls, and dynamic quick controls
- `custom:mj-vehicle-map-card` — Native Home Assistant map wrapper with live vehicle and person visibility toggle (`Cars` / `Me` / `All`)
- `custom:mj-weather-card` — Current weather, 24-hour curve, 7-day temperature bars, sun arc, exact moon phases, Dynamic Weather refresh, and hybrid rain forecast/radar

</details>

## Troubleshooting

- **Dashboard shows "Custom element doesn't exist" after installing or updating**: Perform a hard refresh in your browser (`Ctrl+Shift+R` / `Cmd+Shift+R`) or clear the frontend cache in the Home Assistant Companion App (**Settings -> Companion app -> Troubleshooting -> Reset frontend cache**).
- **A room, vehicle, or sensor is missing or misclassified**: Verify the device/entity is assigned to an area and floor in Home Assistant, and use the built-in labels (`vehicle`, `security`, `ignore_security`, `ignore_unavailable`) to fine-tune classification.
- **Layout edits do not appear on another device**: Check that the edit toolbar sync toggle is set to **Synced** (cloud icon) rather than **This device** (phone icon).

## Removal

1. Delete the dashboard under **Settings -> Dashboards** (or replace its YAML strategy).
2. Uninstall **MJ Home Dashboard** in HACS (or remove `/local/mj-ha-dashboard.js` from **Settings -> Dashboards -> Resources** and delete the file from `/config/www/`).
3. Reload your browser or Companion App.

## Development and releases

- Source modules live under `src/cards/` and `src/strategy/`.
- Run `npm run check` locally to run `scripts/validate.py`, Node and Python unit tests, `esbuild` bundling (`dist/mj-ha-dashboard.js`), and syntax verification.
- Publish a HACS beta pre-release via `python3 scripts/release.py beta` or a stable release via `python3 scripts/release.py stable`.

## License

Licensed under the [MIT License](LICENSE).
