# MJ Home Dashboard

A self-contained, registry-driven Home Assistant Lovelace dashboard strategy and custom cards suite. Zero third-party HACS card dependencies, built for Home Assistant's native Sections design language, with automatic discovery of floors, areas, devices, lights, climate, blinds, media players, cameras, weather, vehicles, and system health.

## Key features

- **Zero-config auto-discovery**: Generates your entire Home, Room, Media, Energy, Vehicles, Lights, Climate, Security, Sensors, Calendar, Automations, Weather, and System views straight from Home Assistant's Floor, Area, Device, and Entity registries (including Home Assistant 2026+ `parent_device_id` sub-device inheritance).
- **Zero third-party HACS dependencies**: Ships 17 first-party custom cards bundled into a single minified ES module (`mj-ha-dashboard.js`), including a custom bottom/side navigation bar (`mj-navbar-card`), native `ha-adaptive-dialog` popups (`mj-popup-card`), Music Assistant browser (`mj-music-card`), TV and standalone media player (`mj-media-player-card`), interactive weather with sun arc and exact Jean Meeus moon phases (`mj-weather-card`), live system health (`mj-system-health-card`), and more.
- **Native-first design**: Matches Home Assistant's native tile cards, headings, sliders, and light/dark themes automatically.
- **Bilingual (English and Danish)**: Follows your Home Assistant user language automatically.
- **Mobile, foldable, tablet, and desktop ready**: Adaptive layouts with bottom navigation on mobile, side rail on desktop, and swipe-enabled floating mini media player.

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

## Optional configuration

All options are optional and use sensible defaults:

```yaml
title: Home
strategy:
  type: custom:mj-home
  options:
    dashboard_path: home-dashboard # Optional: auto-detected from URL when omitted
    navigation:
      use_navbar: true
      use_popups: true
      show_media_player: true
      media_require_area: false
      desktop_position: left # left | right | bottom
      desktop_min_width: 1024
      mobile_mode: docked # docked | floating
      mobile_show_labels: true
    home:
      house_mode_entity: input_select.house_mode # Optional badge
      show_attention_section: true
      preheat_temp_threshold: 5
      ev_low_battery_threshold: 35
    lighting:
      all_lights_entity: light.all_house_lights # Optional master light group
      priority_labels: [] # Optional label IDs sorted first in room lighting
    weather:
      entity: weather.forecast_home # Optional: auto-discovered
      locations: [] # Optional extra weather locations (supports optional latitude, longitude, and timezone)
      outdoor_entities: [] # Optional extra outdoor sensor entity IDs
      outdoor_area_ids: [] # Optional area IDs treated as outdoor
      home_alert_min_level: yellow # yellow | orange | red
    energy:
      price_entity: null # Optional: auto-discovered from electricity price devices along with sibling thresholds, highlights, and cheapest window
      chart_card: null # Optional: defaults automatically to custom:mj-energy-price-card when hourly/15-min price data is available
    vehicles:
      label: vehicle # Label used to auto-discover EV / vehicle devices
      items: []
    rooms:
      floor_order: []
      show_device_shortcut: true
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

## Included custom cards

All cards are bundled automatically and can also be used standalone on any dashboard:

- `custom:mj-area-card` — Room summary card with multi-badge indicators and horizontal brightness slide
- `custom:mj-automations-card` — Live searchable and area-grouped automations directory
- `custom:mj-batteries-card` — Live battery health grid with threshold filters
- `custom:mj-cover-card` — Compact native cover control card
- `custom:mj-devices-card` — Live device browser grouped by area
- `custom:mj-energy-price-card` — Interactive hourly spot price chart and cheapest-window planner
- `custom:mj-media-player-card` — Calm single-row TV, smart display, and standalone media player card
- `custom:mj-music-card` — Music Assistant player, library, search, speaker grouping, and queue
- `custom:mj-nav-tile-card` — Native tile-matched navigation and live-metric status card
- `custom:mj-navbar-card` — Adaptive navigation bar with swipeable mini media player
- `custom:mj-popup-card` — Hash-triggered native `ha-adaptive-dialog` popup host
- `custom:mj-quick-launcher-card` — Contextual live home status and action launcher grid
- `custom:mj-scene-card` — Compact scene trigger tile
- `custom:mj-sensors-card` — Filterable sensor overview with grouped multi-sensor device cards
- `custom:mj-system-health-card` — Live Needs attention, Updates, and Unavailable views
- `custom:mj-vehicle-card` — Generic EV and vehicle status card
- `custom:mj-weather-card` — Current weather, 24-hour curve, 7-day temperature bars, sun arc, and exact moon phases

## Development and releases

- Source modules live under `src/cards/` and `src/strategy/`.
- Run `python3 scripts/validate.py` locally to verify JS syntax balance, imports, and manifests.
- Push a tag `vX.Y.Z-beta.N` to publish a HACS beta pre-release via GitHub Actions.
- Push a tag `vX.Y.Z` to publish a stable HACS release.

## License

Licensed under the [MIT License](LICENSE).
