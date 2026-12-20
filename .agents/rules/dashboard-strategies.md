# Dashboard strategies & first-party custom cards guidelines

All Lovelace dashboard strategies (`ll-strategy-dashboard-*`, `ll-strategy-view-*`, `ll-strategy-section-*`) and first-party custom cards (`src/cards/mj-*-card.js`) in this repository MUST strictly adhere to the standards below and the Master Rulebook ([AGENTS.md](../../AGENTS.md)).

---

## 1. Core design philosophy

### 1.1 Native-first hierarchy (MANDATORY)
Every view and UI component MUST follow this two-tier priority order:

1. **Native Home Assistant first**: Always prefer built-in Home Assistant layouts, cards, badges, dialogs, and features (`type: sections`, `type: heading` with inline `badges`, `type: tile` with inline card `features`, `type: alarm-panel`, view-level `badges`, native `visibility:` conditions, and `ha-adaptive-dialog`).
2. **First-party custom cards (`src/cards/mj-*-card.js`)**: When native cards cannot deliver the required live runtime reactivity, filtering, visualization, or dynamic UX, build or extend a focused first-party custom card following Section 5 (native visual fidelity, GUI configuration via `getConfigForm()`, EN/DA i18n, and safe `localStorage` persistence).
3. **Zero third-party HACS dependencies**: Never introduce dependencies on external HACS cards.

### 1.2 Home Assistant registries as single source of truth
Strategies and live cards MUST derive layout, grouping, metadata, and behavior directly from Home Assistant's registries and state machine:

- **Floors (`hass.floors`)**: Group rooms and navigation hierarchy using `floor_id`, `level`, `name`, and `icon`.
- **Areas (`hass.areas`)**: Resolve room names, icons, pictures, floor assignment (`floor_id`), labels (`labels`), and configured primary sensors (`temperature_entity_id`, `humidity_entity_id`).
- **Devices & sub-devices (`hass.devices`)**: Always walk `parent_device_id` chains so Home Assistant 2026+ child devices (e.g. Z-Wave / Zigbee sub-devices with `area_id: null`) inherit their parent device's `area_id`, `labels`, `disabled_by`, and display name cleanly.
- **Entities (`hass.entities`)**: Resolve area assignment (entity `area_id` falling back to device chain `area_id`), `hidden`, `hidden_by`, `disabled_by`, `entity_category`, `labels`, `platform`, and `translation_key`.
- **Live state & capabilities (`hass.states`)**: Inspect `device_class`, `supported_features`, `hvac_modes`, `preset_modes`, `unit_of_measurement`, and `friendly_name` to automatically select appropriate card types and inline features.
- **Zero-config defaults**: A user must be able to deploy the entire dashboard with just 3 lines of YAML (`strategy: { type: custom:mj-home }`), with `dashboard_path` auto-detected from `window.location.pathname`.

### 1.3 Entity visibility & filtering standards
- **Standard views**: Exclude entities where `hidden === true`, `hidden_by != null`, `disabled_by != null` (entity or any device in its `parent_device_id` chain), or `entity_category` is `"diagnostic"` or `"config"`, plus user-configured exclusions (`floors`, `areas`, `devices`, `entities`, `labels`).
- **System & maintenance views**: Diagnostic entities (`entity_category === "diagnostic"`) MAY be included on dedicated maintenance views (batteries, devices, updates, unavailable, system health), while `hidden` and `disabled_by` entities MUST remain excluded.

---

## 2. Repository structure & bundling protocol

- **`src/strategy/`**: Modular ES modules split cleanly by responsibility (`main.js` < 100 lines, `config/`, `helpers/`, `builders/`, `views/`). Never use legacy `?v=NN` query suffixes on relative imports.
- **`src/cards/mj-*-card.js` & `src/cards/shared/`**: Self-contained first-party custom cards imported by `src/strategy/main.js` so all cards are bundled into one single HACS file. Shared UI, dialog, and media helpers live in `src/cards/shared/` (`ui_helpers.js`, `music_playback.js`, `media_player_popup.js`) and MUST be imported rather than duplicated across cards.
- **Soft file-size guideline**: When a card or view module exceeds roughly 1,500–2,000 lines, prefer extracting pure helpers, state snapshots, or sub-renderers into dedicated modules under `src/cards/shared/` or `src/strategy/helpers/`.
- **`dist/mj-ha-dashboard.js`**: Compiled, minified ES module bundle built by `esbuild` and distributed via GitHub Releases (`hacs.json` -> `"filename": "mj-ha-dashboard.js"`).
- **Idempotent registration**: Guard every `customElements.define(...)`, `window.customCards.push(...)`, and `window.customStrategies.push(...)` against duplicates.

---

## 3. Modern Home Assistant strategy API

| Level | Custom element tag | YAML `strategy.type` | Return shape |
| :--- | :--- | :--- | :--- |
| **Dashboard strategy** | `ll-strategy-dashboard-mj-home` | `custom:mj-home` | `{ title?, views: [...] }` |
| **View strategy** | `ll-strategy-view-mj-home-*` | `custom:mj-home-*` | `{ type: "sections", max_columns?, badges?, sections: [...], ... }` |
| **Section strategy** | `ll-strategy-section-*` | `custom:*` | `{ type: "grid", column_span?, visibility?, cards: [...] }` |

- **Lazy view evaluation**: The dashboard strategy returns lightweight view stubs delegating to view strategies so Home Assistant builds subviews on demand.
- **Recursive deep-merge**: Always merge user `options:` recursively against `DEFAULT_OPTIONS` so partial nested overrides preserve sibling defaults.
- **Live documentation cross-check**: Before adopting new Home Assistant schemas (Sections options, Tile `features`, `visibility:` conditions, `weather.get_forecasts`, `music_assistant` service fields, or `ha-adaptive-dialog` APIs), verify against live official Home Assistant docs or live `hass.services` metadata.

---

## 4. Build-time vs. runtime separation

Home Assistant strategies execute only at dashboard/view load time — they do NOT re-run on entity state changes.

- **Build-time (`src/strategy/`)**: Discover registries, generate responsive `type: "sections"` layouts, attach capability-aware native features, and pass filter/exclusion configs into live custom cards.
- **Runtime (`src/cards/` & native `visibility:`)**: Any counter, status summary, alert banner, attention list, weather forecast, media player overlay, or battery/device/sensor/automation directory MUST react live to `set hass(hass)` updates without requiring a page refresh.

---

## 5. First-party custom cards standard (`src/cards/mj-*-card.js`)

Every first-party custom card MUST adhere to these standards:

1. **Native visual fidelity**: Render using Shadow DOM and Home Assistant CSS custom properties (`--ha-card-background`, `--ha-card-border-radius`, `--ha-card-border-color`, `--primary-text-color`, `--secondary-text-color`, `--primary-color`, `--divider-color`, `--state-*-color`, `--green-color`, etc.). Never hardcode dark-only fallbacks like `#1c1c1c` that break Light mode.
2. **Matching native controls & standardized MJ Native UI Design System (`src/cards/shared/card_styles.js` & `ui_helpers.js`)**:
   - **Typography & motion tokens**: Always include `getMotionTokensCss()` on `:host` (sets `HA_FONT_FAMILY` + Material 3 `--mj-ease-*` / `--mj-dur-*` tokens) and import `getSharedKeyframesCss()` (`mjSpin`, `mjHeartPop`, `mjAttentionRing`, `mjIndeterminateBar`, `mjFadeSlideIn`) instead of duplicating `@keyframes`.
   - **Native hover & ripple**: Always use Home Assistant's built-in `<ha-ripple></ha-ripple>` with `getNativeRippleSurfaceCss()`, `getInteractiveTileCss()`, `getIconButtonCss()`, `getSegmentedTabsCss()`, or `getDialogHeaderActionCss()` (setting `--mj-ripple-color` to the active accent/light color on colored cards and `--primary-text-color` on neutral cards). Never use ad-hoc `translateY(-1px)` hover lifts, artificial hover drop shadows, or darkened borders on interactive surfaces.
   - **Dropdown triggers & menus**: Always pair `getDropdownTriggerCss()` + `HA_FONT_FAMILY` with `openTopLayerDropdownMenu()` (never invent custom dropdown portals). `openTopLayerDropdownMenu()` uses a non-blocking Top-Layer popover (`pointer-events: none` wrapper) so outside clicks close the menu while still executing clicks on navigation/other controls, supports `align: "auto" | "left" | "right"`, and renders optional `badge`, `subtitle`, `icon`, `customSvg`, `iconColor`, and `iconBg`.
   - **Filter pills & count badges**: Always use `getFilterChipCss()` + `renderFilterChipHtml()` (or `getDirectoryToolbarCss()`) so `<ha-ripple>`, label text, and numeric counts share the exact same optical vertical centerline (`line-height: 1`, `text-box-trim: trim-both`).
   - **Volume/level sliders**: Always use `getNativeSliderCss()` + `renderNativeSliderHtml()` + `bindAxisLockedSlider()` so `.mj-slider-thumb` always mounts inside `.mj-slider-fill` (rounded bar, minimum 18px filled cap with centered vertical white handle, axis-locked vertical scroll protection on touch).
   - **Area subheadings**: MUST match native `heading_style: subtitle` with `hass.areas[areaId].icon`.
   - **Horizontal scroll strips**: MUST include dynamic edge overflow fades (`.has-more-left` / `.has-more-right` with `ResizeObserver`).
   - **Mixed-height grids**: CSS Grid containers mixing different tile heights MUST use `align-items: start` (never `height: 100%` stretching short tiles to tall neighbors).
   - **Gesture safety**: Never leave `animation-fill-mode: both` / `forwards` on elements whose `transform` or `opacity` is driven by inline pointer gestures.
3. **Full GUI configurability**: Implement `static getConfigForm()`, `static getStubConfig()`, and guarded `window.customCards` registration.
4. **Sections grid compatibility**: Implement both `getCardSize()` and `getGridOptions()`.
5. **Multilingual i18n**: Maintain complete `"en"` and `"da"` translation tables with Sentence case and zero emojis.
6. **Safe `localStorage` persistence**: Wrap all `window.localStorage` reads/writes in `try/catch` with scoped keys.
7. **Adaptive dialogs & Top-Layer popovers (`<ha-adaptive-dialog>`)**:
   - Use Home Assistant's native `<ha-adaptive-dialog>` for modal popups and bottom sheets; mount a fresh dialog instance on open when reusing cached content containers so Lit's `.open` state never goes stale.
   - Mount Top-Layer dropdown menus (`openTopLayerDropdownMenu`) inside a slotted container of `<ha-adaptive-dialog>` (rather than `document.body`) so native modal `inert` behavior never blocks clicks inside the menu.
   - Dismiss open dropdown menus immediately on outside `pointerdown` and `touchmove` so menus never remain floating while dragging a bottom sheet closed.
   - Wait for native `closed` / `after-hide` completion (with a bounded timeout fallback) before removing a closing dialog from the DOM so native slide-down animations play smoothly.
   - For non-hash dialogs, push a scoped `window.history.pushState` entry on open and handle `popstate` so Android edge back-swipe and browser Back close the dialog cleanly with native animation instead of navigating the underlying page.
8. **Performance, lifecycle & accessibility**:
   - Implement `connectedCallback()` and `disconnectedCallback()` cleanly (always clear timers, observers, and `window` listeners).
   - Throttle `set hass(hass)` updates and diff render signatures so unchanged state ticks do zero DOM work.
   - Keep toolbars/scroll containers persistent or update selections in-place so scroll positions never jump.
   - Support touch, mouse, and keyboard interaction (`Enter`/`Space`, `role`, `aria-label`).
   - Run `npm run check` (including `npm test` card-contract and helper unit tests) before every commit.
