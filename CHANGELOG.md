# Changelog

All notable changes to MJ Home Dashboard are documented in this file.

The format follows a Sentence case adaptation of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and release sections are published automatically to GitHub Releases and HACS.

## [v2.8.0] - 2027-01-02

### Added
- **Live vehicle map card with person visibility toggle and single-car popup maps (`mj-vehicle-map-card`, `vehicles`, `defaults`):** Added `custom:mj-vehicle-map-card` wrapping Home Assistant's native `map` card with a live, device-persisted segmented toggle (**Cars** / **Me** / **All**, default `options.vehicles.map_persons: "me"`) synced across the Vehicles fleet map and each vehicle's `#vehicle-<slug>` control popup (which now opens with a dedicated `16:9` single-car map at the top).
- **Edit Mode focus/blur spotlight (`bento_editor`):** Softly blurs and dims non-edited sibling sections (`pointer-events: none`) when editing **Top chips**, **Right now**, or **Explore** while keeping the active edited card, its preceding section heading, fixed overlays (`mj-navbar-card`, `mj-popup-card`), and the floating Edit Mode dock sharp and responsive (with lighter blur on touch devices and opacity-only dimming under `prefers-reduced-motion`).
- **Room live status chips and Sensors status dot (`mj-room-context-card`, `room_live_status`, `room`):** Added calm-when-idle active status chips (safety alerts with pulsing indicator, open doors and windows, and active occupancy/motion prioritizing Dynamic Areas) with a subtle divider ahead of the `Sensors`, `Devices`, `Automations`, and `Cameras` pills on mobile/tablet (and as a collapsible top strip on desktop), plus a matching semantic status dot on the `Sensors` pill and desktop tab.

### Improved
- **Zero-jank mobile keyboard handling and unified popup/popover architecture (`dialog_host`, `mj-navbar-card`, `mj-todo-card`, `todo_dialogs`, `bento_editor`, `right_now_customizer`, `energy_thresholds_popup`, `mj-vehicle-card`, `ui_helpers`):** Replaced stacked bottom sheets in `#todo` with an in-place task editor and switched standalone `/todo` dialogs to native `<ha-dialog>`; paused mobile bottom navbar blur and suppressed vertical-only keyboard resize loops during open modals and text-input focus; consolidated dialogs onto `createAdaptiveDialogSession()` and anchored popovers onto `openAnchoredTopLayerPopover()` with GPU-composited scrims and touch-friendly popover surfaces.
- **Light-mode Dynamic Lighting contrast (`dynamic_lighting_math`, `mj-integrations-settings-card`):** Added `resolveDynamicLightingTileTone()` to deepen and saturate pale daytime Kelvin colors (such as 4000 K peach) and blend card borders with `--ha-card-border-color` in Light mode while preserving the luminous Kelvin glow in Dark mode.
- **Cleaner room Scenes filtering (`room`, `defaults`):** Restricted room **Scenes** to `scene.*` entities by default (matching the **Lights** view) so internal helper scripts no longer clutter room scenes, with explicit opt-in via `options.rooms.include_scripts_in_scenes` (`false`) or `options.rooms.scene_script_label` (`"scene"`), while routing room `input_boolean` and `adaptive_lighting` switches to **Controls**.

### Fixed
- **Media player popup crash (`media_player_popup`):** Restored the missing `normalizeComparableText` import from `ui_helpers.js` that caused `openMediaPlayerPopup()` to fail with a `ReferenceError`.
- **Dashboard-wide segmented tab sliding animations (`ui_helpers`):** Fixed the missing `()` invocation on `prefersReducedMotion()` inside `syncSegmentedTabIndicator()`, restoring smooth 220 ms sliding indicator animations across **Music**, **Room Overview**, **Energy**, **Media player popup**, **TV remote popup**, **Right now customizer**, and **Edit Mode** tabs.
- **Music Assistant Queue Autoplay conflict and Crossfade live sync (`music_playback`, `mj-music-card`, `music_card_speakers_queue_views`, `music_card_helpers`):** Automatically turns off active `media_player` `repeat` (`all` / `one`) before enabling **Autoplay** with localized toast feedback, and tracks live queue switch signatures so **Autoplay** and **Crossfade** chips update immediately without scroll jumps.
- **Room `Overview` single-tab vertical alignment (`mj-room-context-card`):** Hid empty `#tabs-slot` when `availableTabs.length <= 1` so single-category rooms align flush with the adjacent **Lights** column.
- **Active lights popup live brightness sliding (`ui_helpers`):** Bypassed `installBottomSheetHorizontalGuard` for native Home Assistant sliders so brightness dragging animates continuously instead of jumping on release.

## [v2.8.0-beta05] - 2027-01-02

### Improved
- **Unified dialog and Top-Layer popover architecture (`dialog_host`, `bento_editor`, `right_now_customizer`, `navbar_customizer`, `media_player_popup`, `tv_remote_popup`, `energy_thresholds_popup`, `mj-vehicle-card`, `mj-popup-card`):** Consolidated remaining custom dialog lifecycles (`bento_editor` unsaved prompt and `right_now_customizer` `+ Add` sheet) onto `createAdaptiveDialogSession()`, unified `energy_thresholds_popup` and `mj-vehicle-card`'s charge-limit popover onto `openAnchoredTopLayerPopover()`, added `acquireModalOverlayLock()` across `navbar_customizer`, `media_player_popup`, and `tv_remote_popup` so mobile navbar blur pauses behind every modal, and removed redundant nested-viewport height locking (~330 lines of duplicated overlay plumbing eliminated).
- **Touch-friendly dropdown and popover surfaces (`ui_helpers`, `energy_thresholds_popup`):** Disabled expensive `backdrop-filter: blur(20px)` on coarse-pointer touch devices in Top-Layer dropdown menus and energy threshold popovers for smoother mobile rendering.

### Fixed
- **Stabilized To-do notes field on mobile keyboard close (`todo_dialogs`):** Locked a clean minimum height on `<ha-textarea>` and avoided setting legacy `autogrow` alongside Web Awesome's native `resize="auto"`, eliminating the brief flicker in task descriptions when closing the Android keyboard.

## [v2.8.0-beta04] - 2027-01-02

### Improved
- **Zero-jank mobile keyboard suppression across all search and text inputs (`mj-navbar-card`, `navbar_helpers`):** Automatically hides the mobile bottom navbar, floating media pill, and speaker drawer the instant a text or search field receives focus (and delays restoration by 260ms on blur until the keyboard finishes retracting), while deferring background `hass` navbar renders while suppressed so typing in Music search, Devices/Automations/Sensors search, or To-do quick-add stays fluid with more vertical space.
- **Unified GPU-friendly dialog scrims and smoother in-place `#todo` transitions (`ui_helpers`, `mj-todo-card`, `todo_dialogs`, `todo_card_styles`):** Centralized GPU-composited scrim dimming inside `configureAdaptiveDialog` across all popups and dialogs, eliminated redundant task-list rebuilds when closing the in-place `#todo` editor (zero rebuilds on Cancel/Back and single optimistic rebuild on Save/Delete), blurred focused inputs before detaching for cleaner keyboard retraction, and added a compositor-only slide-in transition.

### Fixed
- **Customizer, custom entity picker, and room popup keyboard stability (`right_now_customizer`, `custom_entity_picker`, `mj-room-context-card`):** Disabled mid-typing `allowModeChange` switching on the Right now / Top chips / Explore `+ Add` dialog and Room popups, registered the customizer dialog with `acquireModalOverlayLock` to hide mobile navbar blur behind it, and upgraded custom entity name and rule fields to prefer native `<ha-input>`.

## [v2.8.0-beta03] - 2027-01-02

### Improved
- **In-place task editor inside `#todo` popup and top-anchored native `<ha-dialog>` on `/todo` (`mj-todo-card`, `todo_dialogs`, `todo_card_styles`, `dialog_host`, `ui_helpers`):** Eliminated stacked bottom sheets on mobile by switching `#todo` popup task creation and editing to an in-place view (hiding the underlying task list with zero layout/paint overhead and supporting clean Back-button/Android swipe return), and switched the standalone `/todo` page task dialog to Home Assistant's native `<ha-dialog>` so the header and task field stay anchored at the top on mobile while the keyboard animates.

### Fixed
- **Suppressed mobile navbar blur behind open popups and dialogs (`mj-navbar-card`, `mj-popup-card`, `dialog_host`):** Added a shared modal-overlay lock that hides the fixed-bottom mobile navbar, media pill, and speaker drawer (`display: none`) while any popup or dialog is open on mobile, removing invisible `backdrop-filter: blur(12px)` GPU blur passes and fixed-bottom movement during Android virtual keyboard animations.

## [v2.8.0-beta02] - 2027-01-02

### Fixed
- **Smooth Android virtual keyboard animations in Edit task and To-do popups (`mj-navbar-card`, `navbar_helpers`, `dialog_host`, `mj-popup-card`, `todo_dialogs`):** Eliminated severe frame drops when the Android touch keyboard opens and closes by stopping vertical-only viewport resizes from triggering the navbar's `ResizeObserver`, `document.documentElement` style mutations, `themeMutationObserver`, and 320ms layout-tracking loop; replacing stacked full-screen `backdrop-filter: brightness(68%)` dialog scrims with GPU-composited `rgba(0, 0, 0, 0.32)` dimming; freezing obscured parent `#todo` popup height while a nested dialog is open; upgrading task summary and notes fields to native `<ha-input>` and `<ha-textarea resize="auto">`; and removing mid-animation smooth `scrollIntoView` fighting during keyboard slide-in.

## [v2.8.0-beta01] - 2027-01-02

### Added
- **Room live status chips and Sensors status dot (`mj-room-context-card`, `room_live_status`, `room`):** Added calm-when-idle active status chips (safety alerts with pulsing indicator, open doors and windows, and active occupancy or motion prioritizing Dynamic Areas) ahead of a subtle divider and the `Sensors`, `Devices`, `Automations`, and `Cameras` pills on mobile/tablet (and as a collapsible top strip on desktop), plus a matching semantic status dot on the `Sensors` pill and desktop tab. Tapping a live chip opens native `more-info` for a single sensor or the `Sensors` popup pre-filtered to `Status` when multiple sensors are active.

### Improved
- **Edit task dialog scroll and pinned footer on mobile (`todo_dialogs`, `dialog_host`):** Switched To-do task and manage-lists dialogs to native bottom-sheet scrolling (`flexcontent: false`), pinned the Delete, Cancel, and Save action bar into the dialog's native `slot="footer"` above the mobile keyboard, disabled mid-typing dialog/sheet mode switching (`allowModeChange: false`), reduced initial description height to 2 auto-growing rows, and added smooth `scrollIntoView` on input focus.

### Fixed
- **Active lights popup live brightness sliding (`ui_helpers`):** Bypassed `installBottomSheetHorizontalGuard` for touch and pointer gestures originating inside native Home Assistant sliders (`<ha-control-slider>`, `<ha-slider>`, range inputs) so Hammer.js `window` listeners receive live move events and animate smoothly while dragging instead of jumping only on release.

## [v2.7.0] - 2027-01-01

### Added
- **To-do drag-and-drop reordering, rich one-step creation, and sticky-top batch bar (`mj-todo-card`, `todo_dialogs`):** Added native drag handles (`todo/item/move`) on both the standalone `/todo` page and the `#todo` popup with instant cross-view synchronization; added top-insertion for new tasks; added an inline **Add with date or notes** button (`mdi:calendar-plus`) opening the native task dialog in **Add task** mode (pre-filled with any typed draft and target list selector); and moved multi-select bulk actions into a zero-jump sticky-top bar that follows scroll.
- **Per-light Dynamic Lighting manual override controls & redesigned Lights cards (`mj-integrations-settings-card`, `mj-dynamic-lighting-card`, `dynamic_lighting_math`):** Redesigned the **Dynamic Lighting** and **Zones** strips on **Lights** into interactive `<ha-card>` tiles matching the native light cards below (full-card `<ha-ripple>`, warm live Kelvin / active amber tinting, `38px` circular icon badges, and trailing chevrons); tapping the **Manual overrides** chip opens a native adaptive dialog listing every manually overridden light with room and override reason (**Brightness**, **Color**, or **Brightness & color**), one-tap per-light **Reset** (`dynamic_lighting.reset_manual_control` with `apply_after_reset: true`), **Reset all**, and direct `more-info` navigation — mirrored live inside `#dl-profile-*` popups below the circadian curve.
- **2-stage To-do check-off animation in Right now (`mj-quick-launcher-card`, `bento_widgets`):** Checking off a task directly on the **Right now** Bento tile now plays the same checkmark pop, animated strikethrough sweep, and smooth WAAPI row-collapse animation as the To-do page and `#todo` popup, backed by per-tile in-place patching and non-destructive soft cache invalidation for zero sibling flicker or tile-size flash.
- **Device display-name localization (`options.localization.devices`, `mj-devices-card`):** Implemented `options.localization.devices` and per-language `options.localization.<lang>.devices` overrides across device views and room popups.

### Improved
- **Bento Lights, native `2x2` sliders, and unified dialog spacing (`bento_renderers`, `bento_widgets`, `card_styles`, all dialogs):** Removed the thin brightness hairline bar on Bento Lights tiles, upgraded `2x2` custom entity sliders to full native Home Assistant tile-feature height (`42px`, `12px` radius), standardized all adaptive dialogs and popups onto a shared `DIALOG_CONTENT_PADDING` (`20px` sides & bottom with mobile safe-area support), and included the Top chips pencil trigger in Edit mode FLIP animations.
- **Persistent `<style>` shells, motion, theme contrast, and card editor localization (`README.md`, all 24 cards):** Migrated 9 cards to persistent shadow DOM `<style>` shells (`renderWithPersistentStyle`), added `prefersReducedMotion()` guards across JS transitions, removed hardcoded dark-only and low-contrast colors, standardized inset `:focus-visible` and `<ha-ripple>` feedback, completed missing EN/DA `computeLabel()` and select option translations across card editors, and brought `README.md` into full parity with `DEFAULT_OPTIONS`.
- **Full codebase deduplication, modularization, and bundle optimization:** Removed unused exports, pruned 210 dead translation lines and orphaned CSS, centralized `animateHeightReveal`, `getLiveHass`, `prefersReducedMotion`, `openMoreInfo`, `createOneShotExpiryScheduler`, `MEDIA_FEATURES`, Music Assistant queue parsers, and weather condition labels/icons, split mega-modules cleanly behind barrel exports (`bento_widgets`, `quick_launcher_resolvers`, `bento_editor`, `mj-music-card`, `mj-navbar-card`, plus extracted `*_styles.js` modules), and enhanced `scripts/build.mjs` CSS/HTML template minification.

### Fixed
- **Performance, stability, and preview regressions:** Added `isConnected` guards, throttling, registry reference caching, in-flight WebSocket deduplication, bounded caches, and `safeCallService` wrappers across live cards; fixed Room popup `ResizeObserver` cleanup, dialog Back/route dismissal, Top-Layer popover `pointer-events`, custom entity `2x2` sparkline preview and visibility-toggle scroll jump, and To-do **Select all** button height jitter.

## [v2.7.0-beta08] - 2027-01-01

### Improved
- **Unified popup and dialog edge padding (`card_styles`, `mj-popup-card`, `mj-integrations-settings-card`, `todo_dialogs`, `vehicle_preheat_dialog`, `bento_editor`, `right_now_customizer`):** Standardized all adaptive dialogs and popups onto a shared `DIALOG_CONTENT_PADDING` token (`20px` side and bottom padding with mobile safe-area inset support), removing inconsistent bottom margins between popups such as Vehicles and Manual overrides.
- **Cleaner Manual overrides dialog footer (`mj-integrations-settings-card`):** Removed the unnecessary horizontal divider line above the **Reset all** and **Done** action buttons.

## [v2.7.0-beta07] - 2027-01-01

### Improved
- **Cohesive modularization of large dashboard modules (Blok D, zero breaking changes):**
  - Split `bento_widgets.js` (1,972 lines -> 260 lines) behind its existing barrel export into `bento_packing.js` (2D dense placement & gap-closing balancer) and `bento_widgets_styles.js` (shared Bento CSS).
  - Split `quick_launcher_resolvers.js` (2,802 lines -> 36-line dispatcher preserving all exports) into `ql_resolver_utils.js` and 4 domain modules (`ql_home_media_resolvers.js`, `ql_vehicles_cameras_resolvers.js`, `ql_weather_schedule_resolvers.js`, `ql_security_system_resolvers.js`).
  - Split `bento_editor.js` (4,264 lines -> 2,743 lines) behind its existing barrel export into `bento_editor_geometry.js` (pure drag/resize math), `bento_editor_styles.js` (Edit Mode & floating dock CSS), and `bento_editor_flip.js` (WAAPI FLIP & drag ghost utilities).
  - Split `mj-music-card.js` (5,554 lines -> 2,984 lines) into `music_card_helpers.js`, `music_card_browser_views.js` (Search, Library, Playlist detail, action menu), and `music_card_speakers_queue_views.js` (Speakers grouping/reorder & Queue tab).
  - Extracted `navbar_helpers.js` from `mj-navbar-card.js` (preserving `computeTopBarLayout` export) and extracted dedicated shadow DOM stylesheets `todo_card_styles.js`, `tv_card_styles.js`, and `vehicle_card_styles.js` from `mj-todo-card.js`, `mj-tv-card.js`, and `mj-vehicle-card.js`.

## [v2.7.0-beta06] - 2027-01-01

### Added
- **2-stage To-do check-off animation in Right now (`mj-quick-launcher-card`, `bento_widgets`):** Checking off a task directly on the **Right now** Bento tile now plays the same checkmark pop, animated strikethrough sweep (`bentoTodoStrikeDraw`), and smooth WAAPI row-collapse animation as the To-do page and `#todo` popup (while guarding the row from mid-animation re-renders and honoring `prefers-reduced-motion`).

### Improved
- **Codebase centralization and deduplication (Blok C):**
  - Centralized `animateHeightReveal()` and `getLiveHass()` in `ui_helpers.js`, and standardized `prefersReducedMotion()` across all interactive cards and popups.
  - Centralized `MEDIA_FEATURES` bitmasks and Music Assistant queue parsers (`extractQueueItemImage`, `extractQueueItemTitle`, `extractQueueItemSubtitle`, `doesQueueMatchPlayback`) in `music_playback.js` across `mj-music-card`, `media_player_popup`, `tv_remote_popup`, `mj-tv-card`, and `mj-media-player-card`.
  - Centralized weather condition translations (`WEATHER_CONDITION_LABELS`, `translateWeatherCondition`) and icon resolution (`resolveWeatherConditionIcon`) in `weather.js` across `mj-weather-card`, `mj-home-badges-card`, `mj-nav-tile-card`, `mj-quick-launcher-card`, and `quick_launcher_resolvers`.
  - Adopted `openMoreInfo()` across `mj-scene-card`, `mj-automations-card`, `mj-system-health-card`, `mj-batteries-card`, `mj-cover-card`, `media_player_popup`, and `tv_remote_popup`, and replaced 3 duplicated expiry timers in `mj-quick-launcher-card` with `createOneShotExpiryScheduler`.
- **Enhanced CSS/HTML template minification (`scripts/build.mjs`):** Extended build-time minification to cover standalone CSS helper templates, strip HTML comments, and collapse multiline CSS/HTML whitespace cleanly (reducing bundle size by 17.3 KB to 1900.9 KB).

## [v2.7.0-beta05] - 2027-01-01

### Fixed
- **Eliminated `2x2 -> 1x1 -> 2x2` To-do tile size flash in Right now (`todo.js`, `mj-quick-launcher-card`, `mj-todo-card`):** Switched runtime To-do cache invalidation from destructive `clearTodoItemsCache()` to non-destructive `softInvalidateTodoItemsCache()` so cached preview items stay intact while background `todo.get_items` refreshes run, preventing the To-do tile from momentarily collapsing to `1x1` and triggering a Bento reflow flash across Right now.
- **Manual overrides dialog hover and button contrast (`mj-integrations-settings-card`, `mj-dynamic-lighting-card`):** Made the entire override row interactive with full-row `<ha-ripple>` (and inner **Reset** button ripple suppression), switched **Reset** pill background from dark card surface to balanced translucent surface fill, and added crisp white `<ha-ripple>` hover/press feedback on the primary **Reset all** button.

## [v2.7.0-beta04] - 2027-01-01

### Improved
- **Native Manual overrides dialog on Lights (`mj-integrations-settings-card`):** Upgraded the Dynamic Lighting **Manual overrides** chip from a narrow dropdown popover to a spacious native Home Assistant adaptive dialog (`createAdaptiveDialogSession`) showing full light names, room + override reason (`Brightness`, `Color`, `Brightness & color`), working one-tap per-light **Reset** and **Reset all**, direct `more-info` navigation, and native mobile bottom-sheet support.

### Fixed
- **Zero sibling flicker on Right now live updates (`mj-quick-launcher-card`):** Replaced full container `innerHTML` rebuilds with per-tile in-place patching (keyed by tile snapshot) so checking off a To-do task or updating a single entity only updates that specific tile and never flashes or remounts sibling Bento tiles.
- **To-do Select all pill height jitter (`mj-todo-card`):** Locked explicit `<ha-icon>` dimensions on `.todo-pill-btn` and removed the `scale(0.99)` entrance transform on `.todo-batch-bar` so **Select all** renders at its final height from frame 0 without brief sub-pixel snapping.
- **Top-Layer popover click-through guard (`dialog_host`):** Ensured `openAnchoredTopLayerPopover`'s `positionPanel()` explicitly sets `pointer-events: auto` on positioned panels so clicks never fall through to background cards.

## [v2.7.0-beta03] - 2027-01-01

### Added
- **Create task with due date and notes in one step (`mj-todo-card`, `todo_dialogs`):** Added an inline **Add with date or notes** button (`mdi:calendar-plus`) beside the `+` button on lists supporting due dates or descriptions, opening the native task dialog in **Add task** mode (pre-filled with any typed draft and supporting target list selection) and inserting the rich task directly at the top of the list.
- **Per-light Dynamic Lighting manual override inspection and reset (`mj-integrations-settings-card`, `mj-dynamic-lighting-card`, `dynamic_lighting_math`):** Clicking the **Manual overrides** chip on a Dynamic Lighting card now opens an anchored Top-Layer popover listing every manually overridden light (with area and whether brightness, color, or both are overridden), offering one-tap per-light **Reset** (`dynamic_lighting.reset_manual_control` with `apply_after_reset: true`), **Reset all**, and direct `more-info` navigation; the same live per-light **Manual overrides** list is also displayed inside `#dl-profile-*` popups below the circadian curve.

### Improved
- **Lights view Dynamic Lighting and Zones cards (`mj-integrations-settings-card`):** Redesigned both strips to match the native light tiles underneath — interactive `<ha-card>` surfaces in a responsive 2-column grid with full-card `<ha-ripple>` hover highlights (with inner-control ripple suppression), warm live Kelvin / active amber surface washes, `38px` circular icon badges, and trailing chevrons that open profile or zone settings on card tap.

### Fixed
- **Zero-jump To-do selection bar (`mj-todo-card`):** Matched `.todo-batch-bar` and `.todo-batch-wrap.is-sticky-top` height and padding (`44px` bar + `14px` bottom padding = `58px`) identically to the add-task row to eliminate the 8 px vertical shift when toggling **Select**.
- **Bounce-free To-do check-off in Right now (`todo.js`, `mj-quick-launcher-card`):** Kept the shared cache fresh and tombstoned newly completed tasks while `todo.update_item` commits in Home Assistant, preventing stale background refetches from bouncing completed tasks back into the tile before synchronizing cleanly to `#todo` and `/todo`.

## [v2.7.0-beta02] - 2027-01-01

### Improved
- **Sticky-top To-do multi-select bar (`mj-todo-card`):** Moved the multi-select **Select all**, **Move to**, **Delete**, and **Done** bar to a sticky top header slot that smoothly replaces the add-task input without layout shift and follows scroll across both the `#todo` popup and the standalone `/todo` page.
- **Bento Lights tile and native `2x2` slider sizing (`bento_renderers`, `bento_widgets`):** Removed the thin bottom brightness hairline bar from Bento Lights tiles for a cleaner card surface, and upgraded `2x2` custom entity sliders (brightness, fan speed, cover position, volume) to full native Home Assistant tile-feature height (`42px`, `12px` radius) with live KPI percentage updates.
- **Persistent shadow DOM style shells (`renderWithPersistentStyle`):** Migrated `mj-quick-launcher-card`, `mj-dynamic-lighting-card`, `mj-integrations-settings-card`, `mj-media-player-card`, `mj-tv-card`, `mj-cover-card`, `mj-scene-card`, `mj-activity-card`, and `mj-system-health-card` to persistent `<style>` shells so routine state updates avoid full CSS re-parsing and animation resets.
- **Motion, reduced-motion, theme contrast, and native ripple polish:** Added shared `prefersReducedMotion()` guards to JS transitions (`mj-quick-launcher-card`, `mj-navbar-card`), defined `--mj-ease-accelerate` in shared motion tokens, switched shared dropdown/filter/search focus rings to inset `:focus-visible`, removed hardcoded dark-only `#1e1e1e` and low-contrast `#f3d98b` colors (`todo_dialogs`, `mj-weather-card`, `mj-batteries-card`), removed ad-hoc hover border overrides on Lights strips in favor of native `<ha-ripple>`, and added `<ha-ripple>` feedback on interactive buttons across `media_player_popup`, `mj-energy-price-card`, `mj-weather-card`, and `mj-activity-card`.
- **Dead code, translation, and CSS cleanup:** Removed unused exports (`getDeviceChainFromMap`, `getFloatingEditDockPortal`, `clearEntityHistorySparklineCache`, `getExpandablePanelCss`), pruned 210 unused translation lines across EN/DA dictionaries, and removed orphaned CSS rules (reducing bundle size by 13.7 KB).

### Fixed
- **Cross-view To-do drag-and-drop and mutation synchronization (`mj-todo-card`, `mj-quick-launcher-card`, `todo.js`):** Broadcast an in-app `mj-todo-items-mutated` event across all To-do mutations (reordering, adding, completing, restoring, editing, moving, deleting, and clearing), attached drag-reorder pointer listeners to both `window` and the drag handle for reliable popup persistence, and forced fresh fetches on card mount so drag-and-drop reorders in `#todo` stay synchronized immediately when navigating to `/todo` or **Right now**.

## [v2.7.0-beta01] - 2027-01-01

### Added
- **To-do drag-and-drop reordering (`mj-todo-card`):** Added drag handles on active tasks in both the standalone To-do page and the `#todo` popup for lists supporting native Home Assistant reordering (`todo/item/move`), with smooth sibling displacement and touch-scroll protection.
- **Floating multi-select action bar (`mj-todo-card`):** Moved the multi-select **Select all**, **Move to**, **Delete**, and **Done** actions into a floating bottom dock on the To-do page (and a sticky bottom bar inside the `#todo` popup) so bulk actions stay within reach without scrolling back to the top.
- **Device display-name localization (`options.localization.devices`, `mj-devices-card`):** Implemented `options.localization.devices` and per-language `options.localization.<lang>.devices` overrides across device views and room popups.

### Improved
- **To-do top insertion and zero-jump selection toggle (`mj-todo-card`):** Newly added tasks now persist at the top of movable lists via `todo/item/move` without jumping to the bottom on reload, and the task input bar remains calmly mounted in-place during selection mode to eliminate vertical layout shifts.
- **Top chips edit animation (`mj-home-badges-card`):** Included the pencil edit trigger in Edit mode FLIP animations so it glides smoothly alongside chips when adding, removing, or toggling Edit mode.
- **Runtime performance and stability across live cards:** Added `isConnected` guards and throttling to `mj-dynamic-lighting-card`, moved repeated palette checks inside the throttle in `mj-scene-card`, added registry reference caching across Room, Automations, Batteries, Devices, Sensors, and Music cards, added in-flight WebSocket deduplication for Music Assistant and batched To-do fetches, bounded in-memory caches, and wrapped fire-and-forget service calls cleanly via `safeCallService`.
- **Card editor localization and documentation (`README.md`, all 24 cards):** Added missing `computeLabel()` and Danish/English select option translations across `mj-music-card`, `mj-dynamic-lighting-card`, `mj-integrations-settings-card`, `mj-todo-card`, `mj-weather-card`, `mj-system-health-card`, and `mj-nav-tile-card`, documented all `options.integrations.*` and `options.todo.*` settings, and aligned `README.md` with all v2.6.0/v2.7.0 features.

### Fixed
- **Custom entity live Bento preview and scroll jump (`Right now`, `Top chips`):** Fixed sparkline series normalization so `2x2` / `2x1` / `1x2` sensor previews render live trend graphs and full domain widgets inside the Add / Edit dialog, and switched **Always visible** / **Only when active** to animate in-place without jumping back to the top of the dialog.
- **Room popup observer cleanup and dialog navigation dismissal (`mj-room-context-card`, `right_now_customizer`, `bento_editor`):** Fixed a `ResizeObserver` cleanup leak when reopening the Room sensors popup, ensured Add-sheet and unsaved-changes dialogs dismiss cleanly on Back and route navigation, and fixed `mj-music-card` card-editor raw translation keys (`tab.*`) and early `setConfig()` rendering.

## [v2.6.0] - 2027-01-01

### Added
- **Standalone To-do workspace separated from Calendar (`todo` view, `mj-todo-card`, `More`, `Navbar`, `Top chips`):** Added a dedicated `/todo` view with a responsive 2-column desktop workspace (grouped **Personal** and **Shared** sidebar + interactive main card), a dedicated **To-do** Explore Bento tile with inline check-off, a pinnable **To-do** Navbar shortcut, and direct links from the **To-do** header chip, `#todo` popup **Full view** button, and **Right now** tile.
- **User-scoped to-do lists, batch moving, and completed cleanup (`mj-todo-card`, `options.todo`):** Added **Manage lists** so admins can assign any `todo.*` list as **Shared (everyone)** or private to a specific household member (via native Home Assistant entity labels or `options.todo.list_owners`/`shared_lists`) while every user can also toggle per-account visibility across devices; added multi-select **Select** mode to move one or more tasks cleanly between lists (preserving due dates and notes safely); added a native **Edit task** dialog (`<ha-textfield>`, `<ha-textarea>`, localized Material 3 Top-Layer calendar picker with **Today** / **Tomorrow** / **Next week** quick chips, and instant optimistic save); and added a smooth collapsible **Completed** section with restore, single-delete, pagination, and two-tap **Clear completed**.
- **Music card inline playlists, empty-playlist hiding, and Music Assistant controls (`mj-music-card`, `media_player_popup`):** Tapping any playlist in **Library** opens its tracks inline with a **Playlists** back button, track count, **Play now**, **Shuffle play**, **Add to queue**, and track-level launch (`start_item`); confirmed empty playlists (`0` tracks) are hidden automatically; added **Remove from queue**, **Play next**, **Move up/down**, non-duplicating queue jumps, **Clear** queue, **Autoplay** / **Crossfade** toggles, and a synchronized **Sleep timer** dropdown in both the Music Hero card and the Media player popup header.
- **Vehicle preheat target temperature controls (`Vehicles`, `Right now`, `#vehicle-preheat`):** Dynamically detects target-temperature support from both standard `climate.*` entities and integration-level vehicle preheat services (such as `renault.ac_start`), presenting an optional target temperature stepper, native slider, and quick presets inside the native confirmation dialog (remembered per vehicle) plus inline temperature controls directly on the **Right now** preheat tile.
- **Rich auto-detected custom Bento tiles & live dialog preview (`Right now`, `Top chips`):** Custom entities in **Right now** automatically render 24-hour trend sparklines, brightness/volume/position bars and sliders, climate steppers, cover/lock actions, select option chips, media artwork, and alert indicators — paired with a locked, centered live Bento preview (`1x1` / `2x1` / `1x2` / `2x2`) and savable **Tile size** selector inside the **Add / Edit** dialog.

### Improved
- **Native Home Assistant UI polish & animations across the dashboard:** Added WAAPI FLIP position/scale morphing on **Right now** and **Explore** layout/size changes, matched floating Edit bar height to the navbar with smooth width transitions, stabilized **Add** dialog height across tabs, upgraded Top-Layer dropdowns with content-aware wrapping and elevated dark-mode surfaces, wired sliding segmented tabs into settings popups, added strikethrough + collapse-up task completion animations, and applied bidirectional gap-free Bento packing (including bottom-row `1x2` preservation).
- **Contextual Home header chips and complete Danish localization:** Calendar, To-do list, Lights, and Blinds top chips now auto-hide cleanly when idle/empty; added full Danish translations for **Dynamic Areas**, **Dynamic Lighting**, **Dynamic Scenes**, **Room**, and **Sensors**; stripped redundant metric suffixes from sensor titles; and decoupled embedded to-do lists from the Calendar view, `#calendar` popup, and Calendar Explore tile.
- **Admin boundaries on Lights:** Restricted **Dynamic Lighting** and **Zones** configuration strips on **Lights** to Home Assistant administrators.

### Fixed
- **Favorites heart sync during Music Assistant playback (`mj-music-card`, `mj-media-player-card`, `media_player_popup`):** Synced favorited library tracks in the background so favorited songs reliably display as favorited on the Hero card and Media player popup without opening the Queue tab first.
- **Touch, hover, and focus polish:** Added Android screen-edge back-swipe guards across interactive Home, Scene, Vehicle, and Music cards; fixed non-responsive **Lights** strip buttons caused by CSS ripple selector expansion; fixed disabled **Tomorrow** hover halos on Energy; removed sticky desktop focus outlines on pointer-opened dialogs; and fixed centered spin animations on fan/humidifier icons.
- **State reliability fixes:** Fixed cold-start paused media player ghosts (>3 minutes), cleared Renault/vehicle preheat cooldown immediately when HVAC turns `off`, required at least one resident to be home/nearby before surfacing **Preheat vehicle**, prevented `#customize-navbar` from reopening on outside tap, eliminated duplicate media subtitles (`Area · Area`), and fixed cold-reload unavailable device attention hydration.

## [v2.6.0-beta18] - 2027-01-01

### Improved
- **Smooth Completed expand inside `#todo` popup (`mj-todo-card`):** Capped initial completed items in compact/popup mode to 6 (with **Show all** right below), added composed scroll-container reveal so newly expanded completed tasks glide into view inside scrollable popups, and added cancel/zero-height guards to `animateHeightReveal()`.

## [v2.6.0-beta17] - 2027-01-01

### Fixed
- **Completed items not rendering on first expand (`mj-todo-card`):** Checked `innerEl.childElementCount === 0` instead of `!innerEl.hasChildNodes()` (which treated template whitespace as a populated child node) so expanding **Completed** populates and animates completed tasks immediately on the first tap.
- **Elevated dropdown and pill button surfaces in dark mode (`ui_helpers`, `mj-todo-card`, `todo_dialogs`):** Added a subtle Material 3 dark-theme elevation tint to Top-Layer dropdown menus and the calendar popover (keeping light mode crisp white) and switched in-card/in-dialog pill buttons and dropdown triggers to a softly lifted surface so they no longer appear darker than the card or dialog behind them.

## [v2.6.0-beta16] - 2027-01-01

### Improved
- **Full-row hover ripple and unified round checkmarks (`mj-todo-card`):** Moved `<ha-ripple>` onto the full task row (edge-to-edge hover with inner checkbox ripple suppression) and standardized round check icons (`mdi:checkbox-blank-circle-outline` / `mdi:check-circle`) across normal mode, completed items, multi-select mode, `#todo` popup, and **Right now**.
- **Animated strikethrough and smooth collapse-up on task completion (`mj-todo-card`):** Checking off an active task now animates the checkmark pop and draws a smooth strikethrough across the task title before collapsing the row height so remaining tasks glide upward smoothly.
- **Instant first-visit list switching (`mj-todo-card`, `todo` helper):** Batched all visible `todo.*` lists into a single initial `todo.get_items` fetch and added a skeleton delay guard so switching lists for the first time is instant with zero flicker.

### Fixed
- **Smooth in-place Completed expand/collapse and chevron rotation (`mj-todo-card`):** Kept the Completed header, chevron, **Clear completed** button, and list container mounted in-place instead of rebuilding card DOM on toggle, so the chevron rotates smoothly, **Clear completed** fades in sync, and the WAAPI height reveal animates from `0 px` without latency.
- **Balanced bottom spacing and multi-line notes in To-do dialogs (`todo_dialogs`):** Cleared duplicate `--dialog-content-padding` on `<ha-adaptive-dialog>` so footer buttons sit cleanly near the dialog edge, and expanded `<ha-textarea>` default rows so multi-line notes do not clip.

## [v2.6.0-beta15] - 2027-01-01

### Improved
- **Native Home Assistant controls & typography in To-do (`mj-todo-card`, `todo_dialogs`):** Upgraded **Edit task** to native `<ha-textfield>` and `<ha-textarea>` inputs plus a localized Material 3 Top-Layer calendar date picker with quick chips (**Today**, **Tomorrow**, **Next week**, **Clear**) replacing the raw browser HTML date input; switched **Manage lists** visibility toggles to native `<ha-switch>` with **Done** in the dialog header; increased button heights (`38–40 px`), card title (`20 px`), and row proportions to match native Home Assistant cards; hid the quick-add bar during multi-select mode; made the header access pill clickable to open **Manage lists**; and paginated large **Completed** sections (first 15 items with **Show all**) with smooth WAAPI height+opacity expand/collapse animations.
- **Instant optimistic save, move, and delete (`mj-todo-card`, `todo_dialogs`):** Closing **Edit task** on **Save**, **Move**, or **Delete** now updates the list optimistically and dismisses the dialog immediately while syncing with Home Assistant in the background.

### Fixed
- **Selection bar background flicker (`mj-todo-card`):** Updated multi-select row checkboxes, selection count, and action button states in-place instead of rebuilding and re-animating the batch toolbar on every click, and fixed disabled button contrast in the selection bar.

## [v2.6.0-beta14] - 2027-01-01

### Added
- **Standalone To-do page separated from Calendar (`todo` view, `More`, `Navbar`, `Top chips`):** Added a dedicated `/todo` view with a responsive 2-column desktop workspace (grouped **Personal** and **Shared** sidebar + interactive main pane), a dedicated **To-do** Explore Bento tile (with inline task completion), a pinnable **To-do** Navbar shortcut, and direct navigation from the **To-do** header chip, `#todo` popup **Full view** button, and **Right now** To-do tile.
- **User-scoped private vs. shared lists (`mj-todo-card`, `todo_dialogs`, `options.todo`):** Added **Manage lists** so admins can assign any `todo.*` list as **Shared (everyone)** or private to a specific household member (persisted globally via native Home Assistant entity labels or configured via `options.todo.list_owners` / `options.todo.shared_lists`), while every user can also show/hide lists for their own account across devices. Private lists are consistently filtered out of the To-do page, `#todo` popup, header chip, **Right now**, and **Explore** for other users.
- **Batch move between lists and item editing (`mj-todo-card`, `todo_dialogs`):** Added multi-select mode (**Select** -> **Select all** / pick tasks -> **Move to** or **Delete**) to move one or more tasks cleanly between lists while preserving due dates and notes based on each target list's supported features (with add-before-remove safety), plus a native **Edit task** dialog supporting rename, due date/time, notes, single-item move, and delete.
- **Completed items view and cleanup (`mj-todo-card`):** Added a collapsible **Completed** section directly inside the To-do card where users can inspect completed tasks, restore individual tasks back to active, delete individual completed items, or clear all completed items with a two-tap **Clear completed** action.

### Improved
- **Focused Calendar view and popup (`calendar`, `#calendar`):** Decoupled embedded to-do lists from the Calendar view, `#calendar` popup, and Calendar Explore tile now that To-do has its own dedicated view, tile, and popup.

## [v2.6.0-beta13] - 2027-01-01

### Added
- **Shared Sleep timer and synced favorites in Media player popup (`media_player_popup`):** Added the Music Assistant **Sleep timer** button right beside **Favorite** in the Media player popup header using shared menu items and per-speaker timer state in `music_playback.js` (so active timers stay synchronized between **Music** and the Media player popup), and wired `ensureFavoriteTracksSynced()` into the popup header.

## [v2.6.0-beta12] - 2027-01-01

### Added
- **Inline playlist drill-in and empty-playlist hiding (`mj-music-card`):** Tapping any playlist in **Library** (or choosing **View tracks** from the item menu) now opens its tracks inline inside the Music card with a **Playlists** back button, track count, **Play now**, **Shuffle play**, and **Add to queue** actions, and starts playlists directly from tapped tracks (`start_item` when supported). Empty playlists (`0` tracks via `browse_media`) are automatically hidden, and non-empty playlists display their track count.
- **Expanded Music Assistant queue and playback actions (`mj-music-card`):** Added direct **Remove from queue** (`music_assistant.remove_queue_item`), **Play next** / **Move up** / **Move down** (`music_assistant.move_queue_item`), direct non-duplicating queue jumps (`music_assistant.play_queue_item`), **Clear** queue (`media_player.clear_playlist`), **Autoplay** / **Crossfade** quick toggles, **Shuffle play** / **Replace up next**, and a **Sleep timer** dropdown (`music_assistant.set_sleep_timer` / `clear_sleep_timer`) on the Hero card.

### Fixed
- **Favorited library tracks missing the heart icon on Hero card during playback (`mj-music-card`, `mj-media-player-card`):** Added background favorite-track syncing (`music_assistant.get_library` with `favorite: true`) and ingested favorite metadata from Library, Search, and Queue responses into the shared favorites cache so favorited tracks always display as favorited on the Hero card without needing to open the Queue tab first.

## [v2.6.0-beta11] - 2027-01-01

### Improved
- **Cleaner vehicle preheat dialog:** Removed the redundant `"Start preheating {name}?"` prompt row when temperature controls are shown (the vehicle name and title are already in the dialog header and the action is on the primary button), keeping the prompt only for simple button-only confirmation dialogs.

## [v2.6.0-beta10] - 2027-01-01

### Fixed
- **Vehicle preheat dialog native slider and spacing:** Switched the temperature slider to the canonical `renderNativeSliderHtml()` markup (with `.mj-slider-rail`, `--slider-ratio`, and `min`/`max`/`step` bindings for `bindAxisLockedSlider`) so the full blue track and handle render cleanly instead of a standalone vertical handle, widened the dialog to comfortable `medium` (`440 px`) proportions, placed all 5 temperature presets on a single balanced row, and kept footer buttons on one line.

## [v2.6.0-beta09] - 2027-01-01

### Fixed
- **Empty vehicle preheat confirmation dialog:** Passed the expected singular `contentNode` property (instead of `contentNodes`) to `createAdaptiveDialogSession.open()` so the confirmation prompt, temperature controls, and action buttons mount cleanly inside the dialog.

## [v2.6.0-beta08] - 2027-01-01

### Added
- **Optional target temperature when preheating vehicles (`Vehicles`, `Right now`, `#vehicle-preheat`):** Dynamically detects target-temperature support from both standard `climate.*` entities and integration-level vehicle preheat services in `hass.services` (such as `renault.ac_start`), presenting an optional target temperature stepper, native slider, and quick presets inside the native preheat confirmation dialog and remembering the last chosen temperature per vehicle.
- **Inline temperature controls on `Right now` preheat tile:** Shows the selected target temperature on `2x1` tiles (e.g. `Preheat · 21°`) and inline `−` / `+` temperature controls on `1x2` and `2x2` tiles whenever the vehicle supports target temperature, while degrading cleanly to simple confirmation for button-only vehicles.

## [v2.6.0-beta07] - 2027-01-01

### Improved
- **Stable tabbed height in Add dialog (`Right now` and `Top chips`):** Kept the **Add** dialog shell and tab bar persistent with a consistent tabbed height (`min(620px, calc(100dvh - 180px))` on desktop, `min(72dvh, 580px)` on mobile) and an independently scrollable content pane with a soft fade-in, eliminating abrupt dialog height jumps when switching between **Built-in**, **Custom entity**, and entity configuration.

### Fixed
- **Desktop Edit bar momentarily shrinking when adding or removing custom entities:** Reserved explicit intrinsic icon dimensions (`width`/`height`) on Edit bar `<ha-icon>` buttons so synchronous dock width measurement never collapses before Lit renders SVG icons, and skipped redundant dock DOM rebuilds via live callback delegation when toolbar HTML is unchanged.

## [v2.6.0-beta06] - 2027-01-01

### Improved
- **Locked, centered 2x2 Bento preview stage (`Right now` custom entity dialog):** Locked the preview stage height to full `2x2` proportions (`136 px` desktop, `118 px` mobile) and centered smaller `1x1`, `2x1`, and `1x2` tiles inside it with center-origin WAAPI FLIP morphing so switching preview or tile sizes never shifts the dialog controls underneath.

## [v2.6.0-beta05] - 2027-01-01

### Improved
- **Native Home Assistant inputs and animated Bento preview in custom entity dialog:** Upgraded **Display name** and **Active condition** value inputs in the custom entity picker (`Right now` and `Top chips`) to mount Home Assistant's native `<ha-textfield>` (with Material-matched `56 px` filled fallback) aligned with `<ha-icon-picker>` and the **Active condition** dropdown, cleared sticky dropdown focus borders on close, and added smooth WAAPI height/scale morphing plus a sliding indicator on the `1x1` / `2x1` / `1x2` / `2x2` Bento preview switcher.
- **Complete Danish translations for Room settings, Dynamic Lighting, Dynamic Scenes, and Sensors:** Added full Danish and English translations for all **Dynamic Areas**, **Dynamic Lighting**, and **Dynamic Scenes** settings tiles inside settings popups, localized room titles and zone member area names, translated common sensor labels (such as `Illuminance` to `Lysstyrke` and `Humidity` to `Luftfugtighed`) in **Room** and **Sensors** views, and refined the Danish energy breakdown label to `System & transport`.

### Fixed
- **Localized area prefix stripping (`Room` TV & sensors, `Sensors`):** Fixed a parameter bug in `stripAreaPrefixFromEntityName()` and extended `stripAreaPrefix()` to accept both localized and raw Home Assistant area names so entities like `"Stue-TV"` and `"Living room Illuminance"` cleanly display as `"TV"` and `"Lysstyrke"` when the dashboard language is Danish.
- **Duplicate media subtitle (`Living room · Living room`, `Kitchen · Kitchen`):** Deduplicated identical artist and speaker/area names when rendering **Playing now** and custom media Bento tiles.

## [v2.6.0-beta04] - 2027-01-01

### Improved
- **Edit bar height and smooth width animation (`Right now`, `Explore`, `Top chips`):** Aligned the floating Edit Mode dock height and pill proportions with the navigation bar, and added smooth WAAPI width/height transitions whenever controls such as the **Dense** packing button appear or hide while switching between **Bento** and **Compact**.
- **WAAPI FLIP tile animations on layout and size changes:** Extended the Edit Mode WAAPI FLIP engine with smooth position and scale morphing so tiles glide naturally when toggling between **Bento** and **Compact**, changing individual tile sizes (`1x1` / `2x1` / `1x2` / `2x2` / `Auto`), switching **Dense** packing modes, or toggling inactive previews.
- **Non-redundant Right now sensor tile titles (with and without Dynamic Areas):** Resolved **Dynamic Areas** aggregate sensor areas via `scope_type`/`scope_id` (enabling direct room navigation and same-room fan quick-start) and stripped redundant metric suffixes (such as `Humidity`, `Luftfugtighed`, `CO2`, `PM2.5`, `AQI`) from standalone sensor titles so tiles never repeat `"Bathroom Humidity"` above `"76% humidity"`.

## [v2.6.0-beta03] - 2027-01-01

### Improved
- **Native dropdown, ripple feedback, and state preservation in custom entity dialog:** Replaced the raw HTML select for **Active condition** with Home Assistant's native top-layer dropdown, added native `<ha-ripple>` feedback to all buttons (including **Remove**, **Save**, segmented choices, and color swatches), added sliding tabs to the **Add** sheet, and preserved search, filters, and in-progress entity edits when switching between **Built-in** and **Custom entity** tabs (for both **Right now** and **Top chips**).
- **Readable top-layer dropdown descriptions (`Edit bar`, `Sensors`, `Devices`, `Batteries`):** Upgraded the shared top-layer dropdown menu to size cleanly to content and wrap option descriptions naturally instead of truncating them to narrow single lines.
- **Sliding segmented tab animation across popups and Edit bar:** Wired the shared sliding tab indicator into **Room settings**, **Zone settings**, and **Dynamic Lighting** popups (`mj-popup-card`), and prevented hidden responsive sibling cards from overwriting the floating Edit bar dock and interrupting the **Bento** / **Compact** tab slide animation.

### Fixed
- **Sticky and clipped desktop focus rings:** Tracked pointer versus keyboard interactions so mouse-opened popups, menus, and dialogs (including the **Dynamic Lighting** button in room **Lights** headers) never leave a lingering focus outline after closing, and switched shared button and tab focus styles to non-clipped inset `:focus-visible` rings.

## [v2.6.0-beta02] - 2027-01-01

### Added
- **Live Bento preview and initial tile size in custom entity dialog:** Adding or editing a custom entity for **Right now** now renders an authentic live Bento preview (including auto-detected 24-hour trend sparklines, sliders, toggles, climate step buttons, cover/lock actions, select chips, and live updates across all fields including **Tap action**), paired with a compact `1x1` / `2x1` / `1x2` / `2x2` preview switcher and a savable **Tile size** selector (`Auto`, `1x1`, `2x1`, `1x2`, `2x2`).

### Improved
- **Lights view admin boundaries and interactive polish:** **Dynamic Lighting** and **Zones** strips on **Lights** are now hidden for non-admin users, and all buttons on both strips now display crisp hover states and responsive native ripple feedback.
- **Standby custom entity previews in Edit Mode:** Inactive **Only when active** custom tiles shown in **Right now** Edit Mode now retain their real inline controls, toggles, and sparklines instead of reverting to plain info tiles.

### Fixed
- **Bottom-row `1x2` custom tile jumping to `2x2`:** Extended the Auto-only Bento packing pass to adapt adjacent Auto tiles above a bottom-row gap before touching user-locked tiles, and separated the saved user size from the packed layout size so the Edit Mode size pill and menu always show the user's chosen size.
- **Lights view non-responsive buttons on Dynamic Lighting and Zones:** Fixed a CSS selector expansion bug in shared native ripple styles where comma-separated selectors accidentally applied `pointer-events: none` to preceding buttons.
- **Android edge back-swipe triggering tile taps or holds:** Added touch viewport edge-zone protection across **Right now**, **Top chips**, **Scene**, **Vehicle**, and **Music** cards so Android's edge back gesture never triggers accidental presses or long-press holds on tiles underneath.
- **Energy card disabled Tomorrow button hover artifact:** Omitted the ripple surface on the disabled **Tomorrow** button and preserved overflow clipping so hovering or tapping before tomorrow's prices publish never produces an oversized circular hover halo.
- **Vehicle preheat status stuck active after stopping:** Cleared preheat button cooldown immediately when the vehicle's HVAC sensor transitions back to `off` after the button press so preheating can be started again right away.
- **Preheat vehicle tile appearing when nobody is home:** Required at least one resident to be home (or in the vehicle's zone) before surfacing the **Preheat vehicle** shortcut in **Right now**.
- **Customize navigation popup briefly reappearing on outside tap:** Prevented the `#customize-navbar` hash sync from reopening the dialog on the intermediate render frame while `history.back()` completes.
- **Cold-reload unavailable device attention:** Invalidated the system attention cache when Home Assistant's entity, device, and area registries finish hydrating on cold load, added per-device offline identities to the attention fingerprint so a new offline device at the same count still triggers attention, and added an unavailable cooldown expiry timer to **Top chips**.

## [v2.6.0-beta01] - 2026-12-30

### Added
- **Auto-detected graphs and inline controls for custom entities in Right now:** Custom entities added to **Right now** now automatically adapt to their domain, device class, state class, and supported features — rendering cached 24-hour SVG trend sparklines (with min/max axis on `2x2`) or battery/percentage progress bars for numeric sensors, hairline brightness bars and native `2x2` sliders for dimmable lights, fans, humidifiers, and number helpers, inline temperature step controls and heating flame indicators for climate entities, open/close/stop controls and position bars for covers, direct Lock/Unlock actions for locks, clickable option chips for select helpers, media artwork with play/pause controls, and pulsing alert indicators for active binary sensors.

### Improved
- **Contextual auto-hide for Home header chips (`mj-home-badges-card`):** Calendar, To-do list, Lights, and Blinds top chips now automatically hide when idle or empty (no upcoming events, zero tasks, all lights off, or all blinds closed) while remaining accessible as standby previews in Edit Mode, and active appliances now also include humidifiers/dehumidifiers.
- **Gap-free Bento packing (`Right now`, `Explore`):** Upgraded the 2D dense Bento packer with bidirectional Auto-tile adaptation (`2x1` to `1x2`/`1x1`, `2x2` to `1x2`, `1x2` to `1x1`) and a bounded 2-step lookahead fallback so grids stay gap-free even when only a single tile has a custom locked size.

### Fixed
- **Cold-start >3 min paused media player ghosts:** Stabilized persisted pause tracking keys against volatile `media_position_updated_at` refreshes, clamped cold-start pause records against Home Assistant's `last_changed`, and suppressed 0-second restarted queue ghosts so players paused for more than 3 minutes never reappear in the floating mini player on cold dashboard loads.
- **Centered fan and humidifier spin animation:** Enforced block icon layout (`--ha-icon-display: block`), zero font-size line-box struts, and explicit `0%` to `100%` rotation across **Area**, **Top chips**, **Right now**, and **Explore** cards (including two-line custom fan chips) so rotating fan icons spin around their exact geometric center.

## [v2.5.3] - 2026-12-30

### Improved
- **Direct native trend-graph rendering on Sensors (`mj-sensors-card`):** Removed the scroll-deferred `IntersectionObserver` fallback swap so sensor tiles mount genuine native Home Assistant `<hui-tile-card>` elements with `trend-graph` footers directly (matching the Room view and keeping `SHARED_SENSOR_TILE_CACHE`), eliminating the awkward half-height tile placeholder while scrolling.

## [v2.5.2] - 2026-12-30

### Fixed
- **Cold-start mobile Edit Mode animation jank (`mj-navbar-card`, `bento_editor`):** Skipped redundant panel measurement and the 280 ms rAF layout-tracking loop in `mj-navbar-card` on same-view `#customize-*` hash changes, animated individual compact `.nav-shell` / `.media-pill` / `.media-fab` GPU surfaces (`translate` + `opacity`) instead of promoting full-screen `inset: 0` wrapper layers over `backdrop-filter`, and accelerated idle pre-warming to `350 ms` with Edit Mode MDI icon priming so the very first Edit Mode open on a freshly launched mobile app stays smooth.

## [v2.5.1] - 2026-12-30

### Improved
- **Smooth first Edit Mode opening on cold mobile launches (`bento_editor`, `Top chips`, `Right now`, `Explore`):** Pre-warms the empty floating bottom dock portal and theme variables during browser idle time after initial load, caches theme variable syncing across opens, and uses a double-`requestAnimationFrame` commit before sliding the dock up so the very first Edit Mode open after a cold Companion App start glides as smoothly as subsequent opens.

## [v2.5.0] - 2026-12-30

### Improved
- **Smooth Edit Mode with floating bottom dock (`Top chips`, `Right now`, `Explore`):** Replaced the inline 2-row edit toolbars with a single GPU-animated floating bottom dock portal that sits cleanly on one row on desktop (`width: max-content` centered inside the Lovelace panel) and docks cleanly at the bottom on mobile with zero toolbar layout shift. Bottom navigation and the mini-player perform a calm baton-pass fade out and in while a top-positioned desktop navigation bar remains visible, persistent shells and stylesheets eliminate toggle teardown flashes, and tiles/chips glide smoothly on both enter and exit using Web Animations API (WAAPI) FLIP and in-place standby ghost dissolve.
- **Symmetrical Top chips editing transition (`mj-home-badges-card`):** Removed extra vertical strip padding in Edit Mode so single-row chips keep exact `36 px` height without shifting content below, and crossfade individual resident chips symmetrically with the grouped **Persons** chip while sibling chips glide smoothly into place.
- **Zero-reflow inline search bar morph (`Devices`, `Sensors`, `Automations`, `Batteries`, `Room`):** Replaced the expanding second-row search bar with an inline toolbar morph inside the exact same `36 px` toolbar row (0 px vertical shift across all screen sizes), keeping any active filter chip visible as a removable badge inside the search field and cleanly clearing the query when closing with Back or Escape.

## [v2.5.0-beta03] - 2026-12-30

### Fixed
- **Edit Mode close transition (`Right now`, `Top chips`, `Explore`):** Removed a duplicate `this._wasEditMode = false` reset at the start of `_render()` in all three editable cards that was preventing `didEditModeChange` from firing on exit, restoring the full WAAPI FLIP glide and standby ghost dissolve when closing Edit Mode (and preventing dock flicker on live ticks during editing).

## [v2.5.0-beta02] - 2026-12-30

### Fixed
- **Single-row desktop Edit Mode dock (`Right now`):** Switched the floating bottom dock on desktop (`>= 780 px`) from a fixed `680 px` cap to `width: max-content` (up to `920 px` within the Lovelace panel width) with `flex-wrap: nowrap`, so **Right now** (including the **Inactive** pill) stays on one crisp row matching **Explore** and **Top chips**.
- **Top chips Edit Mode height shift:** Removed the extra `4 px` vertical padding on `.is-editing-strip` so entering Edit Mode on **Top chips** adds zero vertical jump when chips stay on one row.
- **Smooth Edit Mode close animation (`Right now`, `Top chips`, `Explore`):** Upgraded Edit Mode enter/exit transitions to GPU-composited Web Animations API (WAAPI) FLIP gliding for surviving tiles/chips (up to `900 px` travel) combined with in-place ghost dissolve for exiting standby previews, so closing Edit Mode glides cleanly instead of snapping.

## [v2.5.0-beta01] - 2026-12-30

### Improved
- **Smooth Edit Mode with floating bottom dock (`Top chips`, `Right now`, `Explore`):** Replaced the inline 2-row edit toolbars with a single GPU-animated floating bottom dock portal that slides up over the bottom navigation bar on mobile and docks centered at the bottom on desktop with zero toolbar layout shift. Bottom navigation and the mini-player fade discreetly out during editing while a top-positioned desktop navigation bar remains visible, persistent shells and edit stylesheets eliminate toggle teardown flashes, and existing tiles and chips glide smoothly into place with FLIP transitions.
- **Zero-reflow inline search bar morph (`Devices`, `Sensors`, `Automations`, `Batteries`, `Room`):** Replaced the expanding second-row search bar with an inline toolbar morph inside the exact same 36 px toolbar row (0 px vertical shift across all screen sizes), keeping any active filter chip visible as a removable badge inside the search field and cleanly clearing the query when closing with Back or Escape.

## [v2.4.2] - 2026-12-30

### Improved
- **Sectioned Sensors view-and-sort menu (`mj-sensors-card`):** Added clean **View** and **Sort** section headers with a subtle divider inside `openTopLayerDropdownMenu` so the two independent settings in the Sensors toolbar menu are immediately distinguishable at a glance.
- **Silky-smooth search bar expand animation (`Devices`, `Sensors`, `Automations`, `Batteries`, `Room`):** Removed synchronous full-registry signature rescans and list rebuilds on search toggle, isolated results layout with `contain: layout style`, unified the expand animation to a single `grid-template-rows` transition with a soft inner slide, and switched focus handling to `focus({ preventScroll: true })`.

## [v2.4.1] - 2026-12-30

### Fixed
- **Music Assistant unknown username log error (`mj-music-card`):** Stopped automatically forwarding Home Assistant's display name (`hass.user.name`) as the Music Assistant login `username` on `music_assistant.get_library` and `music_assistant.search` calls (eliminating recurring `The username ... does not exist on the Music Assistant server` errors in Home Assistant logs). Explicit `username` configuration and opt-in `scope_to_user: true` remain supported.

## [v2.4.0] - 2026-12-30

### Added
- **Dynamic Lighting Visualizer (`custom:mj-dynamic-lighting-card`):** Added a native, zero-CDN interactive 24-hour circadian curve visualizer synced live to `Dynamic Lighting` profile entities (all 5 curve shapes, `time`, `sun`, and `hybrid_winter` modes, winter afternoon hold band, sleep mode indicator, equal-size curve comparison chips, seasonal solar presets, direct axis-locked touch/mouse scrubbing across the SVG chart, and a 1:1 24-hour seek slider beneath the graph). Mounted automatically at the top of `#dl-profile-*` popups and available standalone in the dashboard card picker.
- **Native segmented tabs in popups (`mj-popup-card`):** Added `tabs` and pinned `header_cards` support to `mj-popup-card` using Home Assistant's native segmented tab bar with in-place panel switching and zero scroll jumps.
- **Dedicated Dynamic Lighting trigger and Dynamic Scenes controls:** Decoupled Dynamic Lighting from `#room-settings` by placing a dedicated `mdi:sun-clock-outline` button directly in each room's **Lights** heading, added a dedicated **Dynamic scenes** tab inside `#dl-profile-*` popups whenever Dynamic Scene subentries exist, and added a subtle active scene pill on the **Lights** view's Dynamic Lighting strip while a scene is animating.

### Improved
- **Single-row mobile filter toolbars on Sensors and Batteries:** Consolidated the wide `Grouped | All` and `By area | Highest` segmented controls on **Sensors** (`mj-sensors-card`) and `Lowest | By area` on **Batteries** (`mj-batteries-card`) into compact `34px` view-and-sort menu buttons next to Search, giving device-class and health filter chips almost the full screen width on mobile and matching **Devices** and **Automations** visually.
- **Cleaner, uniform 2-column settings popups:** Reorganized `#room-settings` and `#zone-settings` into two balanced tabs (**Controls** and **Darkness & schedule**) with pinned live status badges, and `#dl-profile-*` into three tabs (**Circadian**, **Sleep & transitions**, and **Dynamic scenes**).
- **Consistent Lights view actions and Keep lights on access:** Matched the settings gear buttons on the **Zones** and **Dynamic Lighting** strips to the exact height, background, and subtle border of the adjacent action pills, and added the native **Keep lights on** heading button to every room on **Lights** (including rooms belonging to a custom zone, wired directly to the shared zone switch).
- **Calmer, more perceptible page transitions on mobile:** Tuned view transition durations (`230–280 ms`) and glide distance (`14–18 px`) so tab switches, drill-ins, and popup navigations read smoothly on phones.

### Fixed
- **Empty grey bar at top of non-tabbed popups (`#active-lights`):** Explicitly forced `[hidden] { display: none !important; }` on `.popup-tabs-track`, `.popup-tab-panels`, `.cards-grid`, and `.empty-state` in `mj-popup-card`.
- **Seek slider thumb tracking (`renderNativeSliderHtml`):** Placed `.mj-slider-thumb` as a direct sibling of `.mj-slider-rail` for `mj-seek-slider` bars so the thumb tracks pointer and touch position 1:1 across the full track width (fixing both the Dynamic Lighting 24-hour scrubber and the TV media seek bar).
- **Dynamic Scenes subentry discovery:** Separated `Dynamic Lighting` v2.2+ **Dynamic Scene** subentry devices from circadian profiles in `discoverDynamicLighting()`.

## [v2.4.0-beta03] - 2026-12-30

### Improved
- **Direct touch and mouse scrubbing on Dynamic Lighting Visualizer:** Added axis-locked horizontal touch dragging and mouse dragging directly across the 24-hour circadian SVG chart (yielding cleanly to vertical scrolling and suppressing mobile tap-highlight rectangles), while keeping the 24-hour seek slider below the chart for precise mouse and touch scrubbing.
- **Calmer, more perceptible page transitions on mobile:** Tuned dashboard view transition durations (`230–280 ms`) and subtle glide distance (`14–18 px`) so tab switches, drill-ins, and popup navigations read smoothly on mobile screens without feeling sluggish.

### Fixed
- **Empty grey bar at top of non-tabbed popups (`#active-lights`):** Explicitly forced `[hidden] { display: none !important; }` on `.popup-tabs-track`, `.popup-tab-panels`, `.cards-grid`, and `.empty-state` in `mj-popup-card` so the hidden tab bar never renders on non-tabbed popups.
- **Seek slider thumb tracking (`renderNativeSliderHtml`):** Placed `.mj-slider-thumb` as a direct sibling of `.mj-slider-rail` when rendering `mj-seek-slider` bars so the circular thumb tracks pointer and touch position 1:1 across the full track width (fixing both the Dynamic Lighting 24-hour scrubber and the TV media seek bar).

## [v2.4.0-beta02] - 2026-12-30

### Added
- **Native segmented tabs in popups (`mj-popup-card`):** Added `tabs` and pinned `header_cards` support to `mj-popup-card` using Home Assistant's native segmented tab bar with in-place panel switching and zero scroll jumps.
- **Dedicated Dynamic Lighting button in room Lights header:** Separated Dynamic Lighting from room settings by adding a dedicated `mdi:sun-clock-outline` button directly in each room's **Lights** heading (opening `#room-dl-profile-0`), keeping `#room-settings` focused strictly on room/zone automation.
- **Dynamic Scenes controls and active indicator:** Added a dedicated **Dynamic scenes** tab inside `#dl-profile-*` popups (visible whenever Dynamic Scene subentries exist) with auto-animate toggle, live active badge, stop button, animation mode, direction, timing, and variation controls, plus a subtle active scene pill on the **Lights** view's Dynamic Lighting strip while a scene is animating.
- **Touch-safe 24-hour preview slider in Dynamic Lighting Visualizer:** Added a dedicated axis-locked 24-hour seek slider beneath the circadian SVG chart (with mobile bottom-sheet horizontal drag protection) plus tap-to-jump on the chart itself.

### Improved
- **Cleaner, uniform 2-column settings popups:** Reorganized `#room-settings` and `#zone-settings` into two balanced tabs (**Controls** and **Darkness & schedule**) with live status badges pinned above the tabs, and reorganized `#dl-profile-*` into three clean tabs (**Circadian**, **Sleep & transitions**, and **Dynamic scenes**) so live curve edits remain directly visible alongside the visualizer.

### Fixed
- **Dynamic Lighting Visualizer curve and season chips:** Fixed `renderFilterChipHtml` argument names (`isActive` and `attrs`) so curve comparison chips and season preset chips respond properly on tap, and unified all five curve chips to identical sizing and alignment.

## [v2.4.0-beta01] - 2026-12-30

### Added
- **Dynamic Lighting Visualizer (`custom:mj-dynamic-lighting-card`):** Added a native, zero-CDN interactive 24-hour circadian curve visualizer synced live to `Dynamic Lighting` profile entities (all 5 curve shapes, `time`, `sun`, and `hybrid_winter` modes, winter afternoon hold band, sleep mode indicator, curve overlay comparison chips, seasonal solar presets, and touch/pointer scrubbing across all 24 hours). Mounted automatically at the top of each Dynamic Lighting profile settings popup (`#dl-profile-*`) and available standalone in the dashboard card picker.

### Fixed
- **Dynamic Scenes subentry discovery:** Separated `Dynamic Lighting` v2.2+ **Dynamic Scene** subentry devices from circadian profiles in `discoverDynamicLighting()` so Dynamic Scene subentries never appear as duplicate circadian profiles.

## [v2.3.0] - 2026-12-30

### Added
- **Subtle direction-aware page transitions:** Added unified GPU-composited view transitions when switching between dashboard views (`options.navigation.page_transitions: true` by default). Top-level navbar switches glide gently in the direction of the active tab indicator, drill-ins into rooms and subviews rise softly, popup-to-full-view navigation dissolves cleanly into the target page, and Back navigation downgrades to pure opacity fade whenever scroll restoration is active. Transitions animate both native Home Assistant cards and custom cards as one cohesive unit, suppress duplicate per-card mount fades, ignore `#popup` hash changes, keep the navbar stationary, and respect `prefers-reduced-motion`.
- **Standalone room Keep lights on badges on Lights view:** Standalone rooms with a `Dynamic Areas` **Keep lights on** switch now display the same native heading toggle on the **Lights** view as on individual room views (while zoned rooms continue to use the **Zones** strip above without duplication).

### Improved
- **Dynamic Lighting Apply now pill:** Added a clear text label (**Apply now** / **Anvend nu**) alongside the wand icon on the **Dynamic Lighting** strip on **Lights**.
- **Faster above-the-fold Sensors trend graphs:** Prioritized the first 8 visible graph tiles with a tighter `220px` lazy-load margin so above-the-fold trend graphs finish faster without competing against large batches of off-screen recorder queries.
- **Refined Edit Mode toolbar layout:** Raised the single-row toolbar breakpoint to `720px` and balanced row spacing so narrow desktop sidebars (**Right now**) present a clean, uncramped 2-row toolbar.
- **Modularized navbar customizer:** Extracted the **Customize navigation** dialog and drag-and-drop reorder engine out of `mj-navbar-card.js` into a dedicated shared module (`navbar_customizer.js`), trimming nearly 750 lines from the navbar runtime file.

### Fixed
- **Sensors aggregate tile titles:** Fixed `Dynamic Areas` aggregate tiles on **Sensors** displaying the area name (e.g. `Living room`, `Kitchen`) instead of the metric name and source count (`Temperature · 2`, `Illuminance · 2`, `Humidity`).
- **Duplicate All off button on Lights view:** Removed the redundant `All off` badge from the **Active lights** heading since the live card directly underneath already includes an **All off** button.
- **Customize navigation icon alignment:** Added optical flex centering (`line-height: 0` + `display: inline-flex` on `<ha-icon>`) to `.nav-cust-icon-badge`, `.nav-cust-pill`, and `.nav-cust-add-pill`.
- **Horizontal scrollbar flash during tab transitions:** Temporarily clips horizontal overflow (`overflow-x: clip`) during horizontal tab slides so wide views like **Media** never flash a brief scrollbar.

## [v2.3.0-beta02] - 2026-12-30

### Fixed
- **Horizontal scrollbar flash during tab transitions:** Temporarily clips horizontal overflow (`overflow-x: clip`) on `#view` and `document.documentElement` while horizontal tab transitions run, preventing brief horizontal scrollbars on **Media** and other wide views.
- **Smooth popup-to-full-view navigation:** Dissolves the open popup cleanly before navigating to full views (such as **Weather**, **Energy**, or **Calendar**) and observes `<hui-view>` inner view swaps (`<hui-sections-view>`) so lazy strategy views animate cleanly as they mount instead of cutting in hard.

## [v2.3.0-beta01] - 2026-12-30

### Added
- **Subtle direction-aware page transitions:** Added unified GPU-composited view transitions when switching between dashboard views (`options.navigation.page_transitions: true` by default). Top-level navbar switches glide gently in the direction of the active tab indicator, drill-ins into rooms and subviews rise softly, and Back navigation uses a calm fade that downgrades to pure opacity whenever scroll position is being restored. Transitions cover both native Home Assistant cards and custom cards as one cohesive unit, suppress duplicate per-card mount fades, ignore `#popup` hash changes, keep the navbar stationary, and respect `prefers-reduced-motion`.

### Improved
- **Modularized navbar customizer:** Extracted the **Customize navigation** dialog and drag-and-drop reorder engine out of `mj-navbar-card.js` into a dedicated shared module (`navbar_customizer.js`), trimming nearly 750 lines from the navbar runtime file.

## [v2.2.0] - 2026-12-29

### Added
- **Everyday-user vs. admin boundaries:** Added `options.system.admin_only` (enabled by default) so non-admin household members get a calm, clutter-free dashboard while keeping personal layout customization (**Header chips**, **Right now**, **Explore**, and **Customize navigation**). Technical surfaces (**Automations**, **Needs attention**, **System status**, **Devices**, **Integrations**, **Settings**, the orange **More** dot, **Energy** threshold tuning, room **Devices**/**Automations** tabs, and `/config/*` links) are hidden for non-admins while everyday tools (**Batteries**, **Explore**, and navigation shortcuts) stay available.
- **Home Assistant 2026.12 native tile features:** Added automatic `light-color-temp` fallback sliders, slider-style `fan-speed` controls, `target-humidity` climate fallback controls, and native `timer-actions` tiles with room discovery for `timer.*` entities.
- **Area-scoped occupancy aggregation in room Sensors:** Room views now include strictly the room's own `Dynamic Areas` **Occupied** binary sensor (never falling back to a parent Zone) and collapse underlying room occupancy and PIR sensors behind a clean `Occupied · N` tile alongside matching **Sensors** pill counts.

### Improved
- **Responsive form-factor overhaul across phones, foldables, tablets, and desktops:**
  - Raised the desktop `2 + 1` split breakpoint from `1024px` to `1280px` across **Home**, **Room**, **Media**, **Energy**, **System**, **Vehicles**, **Security**, and **Calendar** so tablets and unfolded foldables avoid squeezed 3-column layouts when the Home Assistant sidebar is open.
  - Fixed compact room views leaving half the screen empty on foldables and tablets, gave single-TV **Media** views a clean desktop span, capped **Lights** at 2 balanced columns, widened **Climate**, 4-button covers, and **Energy** power trend tiles to full section width, and kept the **Music** card's 2-column hero + library layout from `640px` upward for unfolded foldables and tablets.
  - Added single-column fallbacks for `320–360px` foldable cover screens across **Sensors**, **Batteries**, **Activity**, **Weather** 7-day rows, **Room** context tiles, and the compact **Navbar** mini-player; migrated card `@media` rules to `@container`; and refined the **Navbar** to use actual panel width with a centered floating pill on tablets and automatic mini-player stacking above bottom-docked desktop bars.
- **Runtime performance and modular architecture:** Added WeakMap caching for `Dynamic Areas` and `System health` registry lookups, unified weather forecast caches, throttled integration settings updates, replaced global WebSocket `state_changed` listeners in media and TV popups with throttled DOM reactivity via the new shared `dialog_host.js`, stopped 300 ms panel layout reflows in the navbar, lazy-injected Edit Mode CSS only while editing, and extracted modular helpers for navbar media playback and **Right now** item resolution.
- **Native controls, Light-mode contrast, and touch safety:** Replaced custom toggle pills in **Automations** with native `<ha-switch>`, aligned the idle **Media player** row height (`56px`) and icon (`36px`) with native tiles, replaced remaining hardcoded dark-theme hex colors with HA theme CSS variables, added native Home Assistant confirmation prompts on destructive hold actions (area lights/media off and covers all open/close), and tightened horizontal brightness-drag gesture locking on room cards.

### Fixed
- **Non-admin scene card 403 errors:** Skipped admin-only scene configuration API calls for non-admin users so room scene cards render cleanly without authorization errors.
- **Room popup Back-button history:** Migrated room context popups onto the shared adaptive dialog session helper, eliminating double-back navigation glitches after closing a room sheet.
- **Right now resize observer lifecycle:** Prevented `mj-quick-launcher-card` from disconnecting its width `ResizeObserver` on re-render.

## [v2.2.0-beta03] - 2026-12-29

### Fixed
- **Area-scoped Dynamic Areas Occupied sensor in room Sensors (including zoned rooms):** Room views now inject strictly the room's own `areaScope` Dynamic Areas aggregate sensors (temperature, humidity, illuminance, and `occupied` binary sensor — never falling back to a parent Zone's sensors), so underlying room presence and PIR sensors cleanly collapse behind the area's **Occupied** aggregate even when the room is part of a Zone.
- **Smooth first-open Weather, Energy, and Calendar popups:** Re-enabled `prewarm` on `#weather`, `#energy`, and `#calendar` popups to eliminate first-tap open jank.

## [v2.2.0-beta02] - 2026-12-29

### Improved
- **Music card 2-column layout on tablets and unfolded foldables:** Restored the 2-column desktop hero + library layout at `>= 640px` container width (with refined column proportions at `640px`, `860px`, and `960px`) so unfolded foldables and tablets enjoy the full side-by-side **Media** experience.
- **Collapse room occupancy/motion sources behind Dynamic Areas Presence:** Extended aggregate sensor collapsing to `binary_sensor` aggregates (Dynamic Areas `Presence` and Home Assistant `group` binary sensors) in room **Sensors** popups and tabs, hiding redundant underlying occupancy/PIR sensors behind a clean `Presence · N` tile and keeping the room **Sensors** pill count aligned.

### Fixed
- **Home header chips edit pencil styling:** Always load `.mj-chip-edit-trigger` CSS outside Edit Mode so the header chips pencil button renders as a clean subtle icon button instead of an unstyled rectangular browser button.
- **Instant Weather location tab switching:** Replaced a leftover removed `FORECAST_CACHE` reference inside the Weather location pill click handler with `getSharedWeatherForecastEntry`, restoring instant tab switching in both the **Weather** popup and full **Weather** view.

## [v2.2.0-beta01] - 2026-12-29

### Added
- **Everyday-user vs. admin boundaries:** Added `options.system.admin_only` (enabled by default) so non-admin household members get a calm, clutter-free experience while keeping personal layout customization (**Header chips**, **Right now**, **Explore**, and **Customize navigation**). For non-admin users, technical views and maintenance cues (**Automations**, **Needs attention**, **System status**, **Devices**, **Integrations**, **Settings**, the orange **More** dot, **Energy** threshold tuning, and `/config/*` links) are automatically hidden while everyday tools (**Batteries**, **Explore**, and navigation shortcuts) stay available.
- **Home Assistant 2026.12 native tile features:** Added automatic `light-color-temp` sliders on color-temperature-only lights, slider-style `fan-speed` controls, `target-humidity` controls on humidity-only climate entities, and native `timer-actions` tiles with room discovery for `timer.*` entities.
- **Shared adaptive dialog and popover host:** Introduced a unified `dialog_host.js` foundation for adaptive dialog history cleanup, anchored top-layer popovers, and throttled Home Assistant reactivity.

### Improved
- **Responsive form-factor overhaul across phones, foldables, tablets, and desktops:**
  - Raised the desktop `2 + 1` split breakpoint from `1024px` to `1280px` across **Home**, **Room**, **Media**, **Energy**, **System**, **Vehicles**, **Security**, and **Calendar** so tablets and unfolded foldables never get squeezed 3-column layouts when the Home Assistant sidebar is open.
  - Fixed compact room views leaving half the screen empty on foldables and tablets, gave single-TV **Media** views a clean desktop span, capped **Lights** at 2 balanced columns, and widened **Climate**, 4-button cover tiles, and **Energy** power trends to full section width.
  - Added clean single-column fallbacks for `320–360px` foldable cover screens across **Sensors**, **Batteries**, **Activity**, **Weather** 7-day rows, **Room** context tiles, and the compact **Navbar** mini-player.
  - Raised multi-column Bento thresholds (**Right now** 4-col at `760px`, **Weather** 2-col at `760px`, **Music** 2-col at `780px`), migrated remaining `@media` rules to `@container` queries, and refined **Navbar** layout to use actual panel width with a centered floating pill on tablets and automatic mini-player stacking above bottom-docked desktop bars.
- **Runtime performance and targeted modularization:**
  - Added WeakMap caching for `Dynamic Areas` and `System health` registry lookups, throttled integration settings card updates, unified weather forecast caches, disabled eager `prewarm` on heavy **Home** popups (**Weather**, **Energy**, **Calendar**), replaced global WebSocket `state_changed` listeners in media/TV popups with throttled DOM reactivity, stopped synchronous 300 ms panel layout reflows in the navbar, lazy-injected Edit Mode CSS only when editing, and extracted modular helpers for navbar media playback and Right now item resolution.
- **Native controls, Light-mode contrast, and touch safety:**
  - Replaced custom CSS toggle pills in **Automations** with native `<ha-switch>`, aligned the idle **Media player** row height (`56px`) and icon (`36px`) with native Home Assistant tiles, and replaced remaining hardcoded dark-theme hex colors with HA theme CSS variables for crisp Light-mode rendering.
  - Added native Home Assistant confirmation prompts on destructive hold actions (toggling all lights in an area or opening/closing all blinds) and tightened horizontal brightness-drag gesture locking on room cards to prevent accidental changes while scrolling.

### Fixed
- **Non-admin scene card 403 errors:** Skipped admin-only scene configuration API calls for non-admin users so room scene cards render cleanly without authorization errors.
- **Room popup Back-button history:** Migrated room context popups onto the shared adaptive dialog session helper, fixing double-back navigation glitches after closing a room sheet.
- **Right now resize observer lifecycle:** Prevented `mj-quick-launcher-card` from disconnecting its own width `ResizeObserver` on re-render.

## [v2.1.1] - 2026-12-29

### Added
- **Home floor heading badges:** Added native `type: "heading"` badges on every floor heading (including outdoor floors) displaying `Dynamic Areas` floor temperature and humidity aggregates alongside a contextual **All off** button visible only when at least one light on that floor is on.

### Improved
- **Unified native `mj-popup-card` settings dialogs:** Retired the separate custom settings and aggregate-sensor popup engines in favor of prewarmed `mj-popup-card` dialogs built with native HA `type: "heading"` (`title` style with icons and status badges) and native `type: "tile"` cards, compact 2-column **Dynamic Lighting** shortcuts and profile popups, native confirmation on **Reset**, direct **Open device in Home Assistant** header navigation, and native HA `More info` on collapsed aggregate sensors.
- **Streamlined contextual integration controls:** Retired the standalone `integrations_settings` view; **House defaults** is accessible directly from **Lights** (`#house-settings`), room lighting controls use native HA `type: "heading"` badges (`Keep lights on`, contextual **All off**, and `#room-settings`), and admin integration opt-out toggles live in a compact `#dashboard-integrations` popup under **More** with native `<ha-switch>` controls and hover feedback.
- **Balanced room grids across form factors:** Compact rooms (`<= 2` tiles per control group) now use a balanced `1 + 1` (`max_columns: 2`) desktop grid while larger rooms stay `2 + 1` (`max_columns: 3`); dimmable (2-row) lights are grouped before on/off-only (1-row) lights and room **Scenes** sit cleanly under their own subtitle heading.
- **Faster Sensors trend graphs and explicit segmented filters:** Eagerly hydrates the first 12 visible graph tiles on **Sensors** with `600px` look-ahead lazy loading, and replaces ambiguous single-label toggle buttons on **Sensors** and **Batteries** with explicit 2-option segmented pills (**Grouped | All**, **By area | Highest**, and **Lowest | By area**).

### Fixed
- **Needs attention device and area labels (fixes #2):** Fixed `resolveDeviceDisplayName` argument order so low-battery and firmware-update tiles always show the real device name and include the area name on update subtitles across **Needs attention**, **Updates**, and **More**.
- **Global desktop mini-player bottom clearance:** Added `96px` bottom scroll clearance on desktop views whenever the floating Now Playing mini-player is active.
- **Customize navigation remove button centering:** Reset button padding and line height on `.nav-cust-icon-btn` so the close icon centers optically inside its circle.

## [v2.1.1-beta05] - 2026-12-29

### Improved
- **Balanced 1 + 1 desktop layout for compact rooms (`room.js`):** Rooms with `<= 2` tiles per control group (such as Kitchen, Toilet, Wardrobe, or Entrance) now use a balanced `1 + 1` (`max_columns: 2`) desktop grid instead of `2 + 1`, eliminating empty middle whitespace and aligning the **Lights** heading badges (**Keep lights on**, **All off**, settings gear) flush above the light tiles. Larger rooms (`> 2` lights/controls) automatically stay `2 + 1` (`max_columns: 3`).
- **Dynamic Lighting shortcut button hover (`popups.js`):** Replaced the 3 icon-only heading badges on the Dynamic Lighting shortcut inside room popups with a clickable heading plus a native pill **Settings** button with full hover feedback (reset and device actions live inside the profile popup header).

## [v2.1.1-beta04] - 2026-12-29

### Improved
- **Settings popup heading parity & dark status badge (`popups.js`):** Upgraded section headings inside `#room-settings`, `#house-settings`, and `#zone-settings-*` from `subtitle` to `title` so their color and weight match the rest of the dashboard, and set `show_state: false` on the `dark` sensor badge so it renders as a clean glowing icon without raw `On`/`Off` text.
- **Compact Dynamic Lighting shortcut in room popups & 2-column profile popup (`popups.js`, `room.js`):** Reduced the Dynamic Lighting section inside room/zone popups to a compact 2-column shortcut (**Dynamic lighting** + **Sleep mode** with a 1-tap `mdi:tune-variant` button opening `#room-dl-profile-*`), and packed numeric and time pairs inside the full Dynamic Lighting profile popup into clean 2-column tiles.

## [v2.1.1-beta03] - 2026-12-29

### Improved
- **Unified `mj-popup-card` settings popups with native HA `heading` and `tile` cards (`popups.js`, `room.js`, `secondary.js`, `mj-popup-card.js`):** Deleted the separate custom `integration_settings_popup.js` engine and rebuilt `#room-settings`, `#house-settings`, `#zone-settings-*`, and `#dl-profile-*` directly on `mj-popup-card` using genuine native HA `type: "heading"` (`subtitle` with icons and live status badges) and native `type: "tile"` cards (2-column switches and time pickers, full-width `numeric-input` buttons/sliders and `select-options`, plus HA native `visibility` conditions). Enables instant prewarmed open speed, clean Back-button history pop, native confirmation on **Reset**, and `header-subtitle` support in `mj-popup-card`.
- **Streamlined contextual settings without a separate Integrations & settings view (`more.js`, `secondary.js`, `dashboard.js`, `system.js`, `mj-integrations-settings-card.js`):** Retired the separate `integrations_settings` view; **House defaults** is now accessible directly on the **Lights** view (`#house-settings`), and dashboard integration opt-out controls live inside a compact admin-only **Integrations** popup (`#dashboard-integrations`) under **More**, shrinking the bundle by ~25 KB.
- **Faster Sensors trend graphs and explicit 2-option segmented pills (`mj-sensors-card.js`, `mj-batteries-card.js`):** Eagerly hydrates the first 12 visible graph tiles immediately on render (widening below-the-fold lazy-load margin to `600px`) and replaces ambiguous single-label toggle buttons with explicit 2-option segmented pills (**Grouped | All**, **By area | Highest**, and **Lowest | By area**).

### Fixed
- **Open device in Home Assistant navigation (`popups.js`, `mj-integrations-settings-card.js`):** Fixed `navigateToDashboardPath` argument order so **Open device in Home Assistant** (`mdi:devices`) and integration opt-out cards navigate directly to `/config/devices/device/<id>` and `/config/integrations/integration/<domain>` instead of falling back to Home.
- **Room Back arrow after closing settings popup (`room.js`, `mj-popup-card.js`):** Switching `#room-settings` to `mj-popup-card` restores `consumeHistoryEntryWithBack` cleanup so pressing Back after closing room settings leaves the room on the first tap.

## [v2.1.1-beta02] - 2026-12-29

### Added
- **Home floor heading badges (`home.js`):** Added native `type: "heading"` badges on each floor heading (including outdoor floors) showing `Dynamic Areas` floor temperature and humidity aggregates alongside a contextual **All off** button visible only when at least one light on that floor is on.

### Improved
- **Native Sections redesign of Integrations & settings (`system.js`, `mj-integrations-settings-card.js`):** Rebuilt **Integrations & settings** using genuine Home Assistant Sections and native `type: "heading"` (`title` and `subtitle`) cards for **Dynamic Areas** (`House defaults`, `Zones`, `Areas`), **Dynamic Lighting**, and **Energy prices** (native `entities` card), removing redundant filter chips and empty/noisy tabs, and moving **Active dashboard integrations** opt-out controls cleanly to the bottom with wider cards (no truncated titles), full `<ha-ripple>` + mouse hover feedback, and 1-tap navigation to each integration in Home Assistant.
- **Native Room lights heading with `#room-settings` (`room.js`, `mj-integrations-settings-card.js`):** Replaced the custom `room_lights_header` card with Home Assistant's native `type: "heading"` card using native **Keep lights on**, contextual **All off**, and admin-only `#room-settings` gear badges powered by HA's built-in action engine.
- **Settings dialog header actions and sliding tabs (`integration_settings_popup.js`):** Added borderless native `slot="headerActionItems"` actions for **Reset** (with inline confirmation before pressing) and **Open device in Home Assistant** (`/config/devices/device/<id>`), removed bulky footer buttons, and added the sliding `.mj-tab-indicator` animation between **Area / Zone** and **Dynamic Lighting** tabs.
- **Direct native More info for aggregate sensors (`mj-sensors-card.js`, `mj-room-context-card.js`):** Retired the custom aggregate sensor popup so tapping collapsed aggregate sensors (such as `Illuminance · 2`) opens Home Assistant's native **More info** directly while preserving visual grouping and the **Grouped / All sensors** toggle.

### Fixed
- **Missing switches and broken More info inside settings popups (`integration_settings_popup.js`):** Mounted `<ha-adaptive-dialog>` inside `hostElement.shadowRoot` (inside `<home-assistant>`) instead of `document.body`, fixing missing `<ha-switch>` toggles in embedded `entities` cards and restoring 1-tap `hass-more-info` on all popup entities.
- **Needs attention device and area labels (`mj-system-health-card.js`, fixes #2):** Fixed `resolveDeviceDisplayName` argument order so low-battery and firmware-update tiles always resolve the real device name (never bare `Battery` or `Firmware`) and show the area name in firmware update subtitles across **Needs attention**, **Updates**, and **More**.
- **Customize navigation remove icon centering (`navbar_styles.js`):** Added `padding: 0; line-height: 0;` to `.nav-cust-icon-btn` so the close `X` icon centers optically inside its circular button.

## [v2.1.1-beta01] - 2026-12-29

### Improved
- **100 % native Home Assistant settings and aggregate sensor popups (`integration_settings_popup.js`, `aggregate_sensor_popup.js`):** Replaced hand-built HTML controls (raw `<select>`, AM/PM `<input type="time">`, custom toggles, steppers, and green media sliders) with genuine embedded Home Assistant `type: "entities"` cards (`<ha-switch>`, Material 3 `<ha-select>`, 24-hour `<ha-time-input>`, native `number` controls, live `hass` reactivity, and native validation toasts). Added a clean 2-tab segmented switcher (**Area / Zone** | **Dynamic Lighting**) when both integrations apply, removed the duplicate zone info banner, and replaced aggregate sensor source lists and illuminance thresholds with embedded native `entities` cards.
- **Native `<ha-switch>`, inline native cards, and tile-matched strips (`mj-integrations-settings-card.js`):** Replaced custom `.cfg-toggle` buttons with native `<ha-switch>`, embedded inline native HA `entities` cards for simple companion integration tabs (`Energy prices`, `Weather`, `Matrix`, `Tesla key`), aligned the **Zones** and **Dynamic Lighting** strips to Home Assistant native tile proportions across mobile, fold, and desktop, and compacted the **Room lights** header on narrow phones (`<= 420px`).
- **Clean Lights and Scenes grid alignment (`capabilities.js`, `room.js`, `secondary.js`):** Grouped dimmable (2-row) lights before on/off-only (1-row) lights while preserving label priority within each group, and separated room **Scenes** under a clean native subtitle heading to eliminate ragged CSS Grid holes.

### Fixed
- **Integrations & settings filter-chip tab switching (`mj-integrations-settings-card.js`):** Fixed `renderFilterChipHtml` argument name (`attrs` instead of `dataAttrs`) so clicking integration chips switches tabs reliably.
- **Global desktop mini-player bottom clearance (`mj-navbar-card.js`, `navbar_styles.js`):** Updated `_applyLayoutClearance` to add `96px` bottom scroll clearance on desktop views whenever the floating Now Playing mini-player is active so bottom cards are never covered.

## [v2.1.0] - 2026-12-29

### Added
- **Custom entities for Home header chips and Right now:** Added a rich multi-facet entity picker inside the **+ Add** dialog with multi-token search, domain filter chips, Area/Floor and Label filters, hidden/diagnostic filtering, custom display names and icons, 9 theme accent colors, smart active-only visibility rules, domain-smart tap actions, full 4-size Bento layouts, inline Edit Mode re-editing, and cross-device Home Assistant user sync.
- **Optional custom-integration auto-discovery and admin settings hub:** Auto-discovers Dynamic Areas, Dynamic Lighting, Danish Energy Prices, Dynamic Weather, Logic Group Matrix, and Tesla Public Key Server with YAML and live UI opt-out toggles, plus an admin-only **Integrations & settings** hub under **More** for live adjustment of configuration entities.
- **Integrated Room lights header, custom Zones strip, and unified settings popup:** Replaced boxed room lighting controls with a native-style Lights header combining **Keep lights on**, contextual **All off**, and an admin settings gear opening a grouped adaptive popup for Dynamic Areas and Dynamic Lighting, plus a compact **Zones** strip on the **Lights** view.
- **Aggregate sensor grouping and drill-down popup:** Visually collapses underlying source sensors per area behind Dynamic Areas and Home Assistant `min_max` aggregate sensors, with a native adaptive drill-down popup showing 24-hour trends, source sensors, and admin threshold controls alongside a **Grouped / All sensors** toggle on the Sensors view.
- **System and Devices companion cues:** Surfaces Tesla Public Key Server outages in **Needs attention** and shows Logic Group Matrix active overlay badges and one-tap **Sync LEDs** controls on wall controller device rows.

### Improved
- **Compact popup-driven Integrations & settings hub:** Upgraded to a single-row chip strip, compact clickable scope and profile summary cards, translated select states, hybrid numeric steppers and native sliders, and clean per-area Dynamic Areas sensor placement.
- **HACS plugin CI validation and standardized documentation:** Added `hacs/action` (`category: plugin`) validation to GitHub Actions and aligned `README.md` with the unified GitHub documentation standard.

### Fixed
- **Settings icon sizing and numeric sliders:** Fixed icon button CSS sizing units and unified native slider and stepper controls across both settings and aggregate sensor popups.

## [v2.1.0-beta04] - 2026-12-29

### Added
- **Integrated Room lights header & unified Room/Zone settings popup (`room.js`, `mj-integrations-settings-card.js`, `integration_settings_popup.js`):** Replaced the separate boxed controls card below room lights with a frameless native-style Lights header row combining everyday **Keep lights on**, contextual **All off**, and a crisp admin-only settings gear button. Tapping the gear opens a grouped `<ha-adaptive-dialog>` showing live status, zone ownership notice, **Automatic lighting** / **Keep lights on**, conditionally shown `Dynamic Areas` sections (hiding lux thresholds under Always dark / Follow sun and hiding time pickers unless Time window is active), and matching `Dynamic Lighting` profile settings.
- **Custom Zones strip on Lights view (`secondary.js`, `mj-integrations-settings-card.js`):** Added a compact **Zones** section below **Dynamic Lighting** on the **Lights** view showing each custom `Dynamic Areas` zone with member rooms, live active light counts, 1-tap toggle, **Keep lights on**, and admin settings popup.

### Improved
- **Compact popup-driven Integrations & settings hub (`mj-integrations-settings-card.js`, `integration_settings_popup.js`):** Replaced the broken 2-column tab bar with a single-row horizontal chip strip, replaced the 100-row inline form wall with compact clickable scope and profile summary cards that open the unified settings popup, translated `select` options via Home Assistant's `formatEntityState`, stripped redundant scope name prefixes, suppressed `Custom` badges on `House` root defaults, and added hybrid numeric controls (native `- / input / +` steppers for seconds/lux/prices and native sliders for `%` / `K`).
- **Per-area Dynamic Areas sensor placement & collapsing (`mj-sensors-card.js`, `mj-room-context-card.js`, `integrations.js`):** Mapped `Dynamic Areas` single-area aggregate sensors cleanly into their own Floor -> Area sections via `scope_id`, excluded `house`/`floor`/`zone` roll-up aggregates from **Other sensors**, scoped aggregate collapsing strictly per area, and rendered area aggregates as standalone metric tiles rather than synthetic lightbulb device cards.

### Fixed
- **Giant settings gear icon & collapsed number sliders (`mj-integrations-settings-card.js`, `integration_settings_popup.js`, `aggregate_sensor_popup.js`):** Fixed missing `"px"` units in `getIconButtonCss` calls (`"34px"`, `"18px"`) and replaced invalid `renderNativeSliderHtml({ percent })` calls with `{ value, min, max }` and shared native steppers across both settings and aggregate sensor popups.

## [v2.1.0-beta03] - 2026-12-29

### Improved
- **Dynamic Areas `v1.0.0-beta04` parity (`integrations.js`, `room.js`):** Categorized `EntityCategory.CONFIG` switches (such as **Block turn-on when any light is on**) and new `time` / `select` configuration entities (`Darkness mode`, `Sleep lighting behavior`, `Active schedule`, `Active after`, `Active before`) in logical order inside the admin settings hub and popups, and injected Dynamic Areas aggregate sensors into room views by `scope_id` so collapsing and drill-down popups work even when Dynamic Areas devices are not assigned to Home Assistant areas.

## [v2.1.0-beta02] - 2026-12-29

### Added
- **Optional custom-integration auto-discovery & opt-out:** Added generic auto-discovery across Dynamic Areas, Dynamic Lighting, Danish Energy Prices, Dynamic Weather, Logic Group Matrix, and Tesla Public Key Server with both YAML (`options.integrations`) and live UI opt-out toggles synced via Home Assistant user data.
- **Admin-gated Integrations & settings hub (`custom:mj-integrations-settings-card`):** Added a calm, admin-only **Integrations & settings** view under **More** (and contextual gear dialogs on Rooms and Lights) for live adjustment of `EntityCategory.CONFIG` thresholds while keeping everyday surfaces clutter-free for non-admin household members.
- **Dynamic Areas & Dynamic Lighting integration:** Auto-discovers Dynamic Areas' house smart light group as default `all_lights_entity`, deduplicates synthetic smart light groups from bulb counts, uses area smart groups behind Area card and Room actions, adds everyday **Keep lights on** and **Automatic lighting** room controls, and surfaces live circadian Kelvin, brightness, sleep mode, and override controls on the Lights view.
- **Aggregate sensor grouping & drill-down popup:** Visually collapses underlying source sensors behind aggregate sensors (both Dynamic Areas and Home Assistant Core `min_max`) with a native adaptive drill-down popup showing the 24-hour trend, source sensors, and live dark/illuminance threshold sliders for admins, plus a **Grouped / All sensors** toggle on the Sensors view.
- **System & Devices companion cues:** Surfaces Tesla Public Key Server outages in **Needs attention** and shows Logic Group Matrix active overlay badges and one-tap **Sync LEDs** controls on wall controller device rows.

## [v2.1.0-beta01] - 2026-12-28

### Added
- **Custom entities for Home header chips & Right now (`+ Add` -> `Custom entity`):** Added a feature-rich entity picker directly inside the **+ Add** dialog for both **Home header chips** and **Right now**, enabling users to pin any Home Assistant entity without YAML and without clashing with built-in dashboard discovery (`custom:<entity_id>` namespace).
- **Rich multi-facet entity search & filtering:** Supports multi-token search across display name, entity ID, area, floor, device name, labels, and live state; horizontal domain filter chips with live counts; native Top-Layer **Area / Floor** and **Label** dropdown filters; a **Show hidden & diagnostic** quality toggle (hiding unavailable, hidden, and diagnostic entities by default); and live state pills with **Added** indicators.
- **Inline custom entity configuration, active rules & 4-size Bento support:** Includes live chip/tile previews, customizable display name, native `<ha-icon-picker>` (with `mdi:` fallback and quick icons), 9 theme accent colors, **Always visible** vs. **Only when active** visibility rules (automatic smart active detection plus optional `Equals` / `Not equals` / `Above` / `Below` sensor rules), domain-smart tap actions (`Toggle`, `Run`, `More info`), full `1x1` / `2x1` / `1x2` / `2x2` Bento tile layouts, inline Edit Mode pencil buttons for re-editing, and automatic Undo/Reset + cross-device Home Assistant user sync.

## [v2.0.1] - 2026-12-28

### Fixed
- **Customize navigation dialog blank body:** Fixed an undefined `label` variable (`entry.label`) in `mj-navbar-card` that threw a `ReferenceError` when rendering draggable middle routes, leaving the **Customize navigation** dialog body empty.
- **Home header chips reveal in Right now Edit Mode:** Set Home Assistant's `connectedWhileHidden = true` contract on `mj-home-badges-card` and `mj-nav-tile-card` so `<hui-badge>` keeps hidden elements connected in the DOM and immediately reveals **Add header chips** when opening **Right now** Edit Mode after hiding all top chips.

## [v2.0.1-beta02] - 2026-12-28

### Fixed
- **Customize navigation dialog blank body:** Fixed an undefined `label` variable (`entry.label`) in `mj-navbar-card` that threw a `ReferenceError` when rendering draggable middle routes, leaving the **Customize navigation** dialog body empty.

## [v2.0.1-beta01] - 2026-12-27

### Fixed
- **Home header chips reveal in Right now Edit Mode:** Set Home Assistant's `connectedWhileHidden = true` contract on `mj-home-badges-card` (and `mj-nav-tile-card`) so `<hui-badge>` no longer detaches the hidden chip strip from the DOM and tears down its Edit Mode and preference-sync listeners, ensuring **Add header chips** appears immediately when opening **Right now** Edit Mode after hiding all top chips.

## [v2.0.0] - 2026-12-27

### Added
- **2D Bento grid packing modes (Off / Dense / Gap-free):** Added a 3-state packing selector directly in **Right now** and **Explore** Edit Mode toolbars (plus `options.home.right_now.packing` and `options.more.explore_packing`) backed by a 2D dense placement solver supporting both 2-column (phone/sidebar) and 4-column (tablet) grids.
- **Music Assistant 2.0 browser & speaker management:** Added **Start radio** (`radio_mode: true`) to Library and Search action menus, **Library sorting** (`Recently played`, `Recently added`, `Most played`, `Name (A-Z)`, `Random`), **Load more** pagination (`offset`) beyond the first 24 items, an **Audiobooks** category, visual favorite heart badges, a **Manage in Music Assistant** menu shortcut, and smooth pointer/touch/keyboard drag-and-drop speaker reordering in the Speakers tab.
- **Expanded per-user cross-device preference sync (v2):** Extended Home Assistant `frontend/user_data` syncing (with per-device override) beyond Bento layouts and Navigation to also sync Music speaker order, Library view mode and sort order, selected To-do list, and Energy price chart view/range/window preferences across devices.
- **Live house power & energy section on Energy view:** Surfaced discovered house power and energy sensors in a dedicated **Power & energy** trend-tile section alongside the electricity price chart.
- **Build-time CSS/HTML template minification:** Added a zero-dependency esbuild template minifier (`scripts/build.mjs`) that strips template-literal CSS whitespace and comments during bundling, trimming the single-file HACS bundle by ~200 KB (~12%).

### Improved
- **Dynamic state-driven Auto tile sizing in Right now:** Expanded automatic sizing (`1x1`, `2x1`, `1x2`, `2x2`) across System status, Media, Heating, Security & access, Vehicles, Rain & precipitation, Blinds, Cameras, Weather warnings, Indoor air, Active appliances, and Preheat vehicle based on live state and severity, with matching Edit Mode standby previews.
- **Smart hybrid empty state for Home header chips:** Kept initial empty header chips editable via a subtle **Add header chips** ghost pill, collapsed deliberately hidden chip strips cleanly to 0 px in normal Home view while automatically revealing the **Add header chips** trigger whenever **Right now** Edit Mode is opened, and kept the quiet pencil trigger accessible when only conditional standby chips are enabled.
- **Performance, memory, and modular architecture:** Consolidated 5 duplicated system-attention scans into a single `WeakMap`-memoized evaluator, added persistent stylesheet shells (`renderWithPersistentStyle`) across Area, Top chips, Automations, Devices, and Sensors cards, paused background media progress tickers when hidden, extracted shared stylesheets and weather astronomy helpers into `src/cards/shared/`, and pruned unused translation keys and dead exports.
- **Mini player speaker group drawer & viewport edge-swipe guard:** Replaced the fixed `230 px` speaker group list cap with a viewport-aware height ceiling and ignored touch drag/resize gestures starting inside OS screen-edge back-swipe margins.
- **Light-mode parity, localization, and accessibility:** Removed dark-only CSS fallbacks, un-nested interactive buttons inside card headers, localized all Energy price card editor labels and dropdown options in English and Danish, replaced hardcoded outdoor room-name keywords in Weather with generic icon/ID discovery, and updated `README.md` to document all 22 cards.

### Fixed
- **Edge back-swipe navigation across Edit Mode, popups, and subviews:** Added capture-phase `popstate` isolation and real `history.back()` subview navigation so screen-edge back-swipes dismiss Edit Mode, popups, and subviews cleanly without leaking into Home Assistant's router or looping subviews.
- **Animated fan and dehumidifier icon alignment (#1):** Locked square `--mdc-icon-size` bounds, `line-height: 0`, and `transform-origin: center center` on spinning icons in Area cards, Right now tiles, and Home header chips so rotating fan icons stay dead-center, and restricted continuous 360-degree spin animation to symmetric rotor icons (`mdi:fan`, `mdi:propeller`, `mdi:pinwheel`) so dehumidifiers and air purifiers (`mdi:air-purifier`, `mdi:air-humidifier`) use a subtle pulse animation instead of rotating upside down.
- **Music card speaker reordering & playback edge cases:** Fixed speaker drag-and-drop drop-target geometry, pointer capture, disabled-button event swallowing, FLIP transitions, stale queue favorite highlighting, `transfer_queue`/`unjoin` cleanup, unified TV volume routing, and shared `smartPlayOrPauseSpeaker` behavior across cards.
- **Mini player group counter badge, vehicle battery exclusions, and Energy card defaults:** Fixed ripple clipping on the mini player speaker group counter badge, fixed custom vehicle label/exclusion forwarding in Right now and Explore system metrics, removed hardcoded entity IDs from `mj-energy-price-card` `getStubConfig()`, and aligned language priority (`hass.locale.language` before `hass.language`).

### Breaking changes
- **Legacy system detail routes gated on `use_popups: false`:** `system_updates` and `system_unavailable` fallback subviews are now registered only when `options.navigation.use_popups` is `false` (default popup navigation uses `#system-updates` and `#system-unavailable` on More).
- **Removed deprecated unused YAML options:** Removed unused `options.localization.devices` and `options.home.right_now.mobile_style` defaults (existing YAML containing those keys is safely ignored without errors).

## [v2.0.0-beta02] - 2026-12-27

### Fixed
- **Music card speaker drag-and-drop reordering:** Fixed swapped drop-target geometry arguments and missing `{ top, bottom }` bounds in `mj-music-card` that prevented speaker rows from reordering, disabled pointer interception on inactive toggle buttons during reorder mode so dragging works from both the drag handle and the row, added transform-safe floating ghost positioning with smooth FLIP sibling transitions, and paused live Speakers tab re-renders during active drags.
- **Animated fan and dehumidifier icon alignment (Issue #1):** Locked square icon bounds (`--mdc-icon-size`), `line-height: 0`, and `transform-origin: center center` on spinning icons in Area cards, Right now tiles, and Home header chips so rotating fan icons stay dead-center without orbiting off-axis, and restricted continuous 360-degree spin animation to symmetric rotor icons (`mdi:fan`, `mdi:propeller`, `mdi:pinwheel`) so non-fan appliance icons such as dehumidifiers and air purifiers (`mdi:air-purifier`, `mdi:air-humidifier`) use a subtle pulse animation instead of rotating upside down.

## [v2.0.0-beta01] - 2026-12-27

### Added
- **Music Assistant 2.0 browser upgrades:** Added **Start radio** (`radio_mode: true`) to Library and Search action menus, **Library sorting** (`Recently played`, `Recently added`, `Most played`, `Name (A-Z)`, and `Random`), **Load more** pagination (`offset`) beyond the first 24 items, an **Audiobooks** category in Library and Search, visual favorite heart badges on Library and Search items, a **Manage in Music Assistant** menu shortcut, and smooth touch/keyboard drag-and-drop speaker reordering in the Speakers tab.
- **Expanded per-user cross-device preference sync (v2):** Extended Home Assistant `frontend/user_data` syncing (with per-device override) beyond Bento layouts and Navigation to also sync Music speaker order, Library view mode and sort order, selected To-do list, and Energy price chart view/range/window preferences across devices.
- **Live house power & energy section on Energy view:** Surfaced discovered house power and energy sensors in a dedicated **Power & energy** trend-tile section alongside the electricity price chart instead of hiding them as an empty-state fallback.
- **Build-time CSS/HTML template minification:** Added a zero-dependency esbuild template minifier (`scripts/build.mjs`) that strips template-literal CSS whitespace and comments during bundling, trimming the single-file HACS bundle by ~200 KB (~12%) while keeping source modules readable.

### Improved
- **Unified memoized system health scanning & hot-path optimization:** Consolidated 5 duplicated `hass.states` system-attention loops into a single `WeakMap`-memoized evaluator, added persistent stylesheet shells (`renderWithPersistentStyle`) to Area, Top chips, Automations, Devices, and Sensors cards so live state updates no longer tear down and re-parse `<style>` blocks, throttled `mj-todo-card`, gated sensor metric updates by state-object identity, scoped Room context updates to active tabs, paused background media progress tickers when `document.hidden`, and disconnected detached tab-indicator `ResizeObserver`s.
- **Modular architecture & shared-first deduplication:** Extracted stylesheets and pure weather astronomy/meteorology calculations from the 5 largest cards into focused `src/cards/shared/` modules (`weather_astronomy.js`, `weather_card_styles.js`, `music_card_styles.js`, `energy_price_styles.js`, `navbar_styles.js`, `quick_launcher_styles.js`), consolidated shared color, artwork-cache, dialog-detection, toast, and device-hierarchy helpers, pruned 62 unused strategy translation keys and dead exports, and hardened `scripts/validate.py` and card-contract unit tests.
- **Light-mode parity, localization, and accessibility:** Removed dark-only CSS color fallbacks in popup and navbar fallbacks, removed the darkened hover border on Area cards and uppercase CSS transforms in Music queue headers, un-nested interactive `<button>` controls inside `role="button"` headers, added missing `aria-label` and `role="tab"` attributes, localized all Energy price card editor labels and dropdown options across card editors in English and Danish, replaced hardcoded outdoor room-name keywords in Weather with generic icon/ID discovery, and updated `README.md` to document all 22 cards and current options.

### Fixed
- **Vehicle battery exclusion in Home and Explore system metrics:** Fixed a two-argument mismatch calling `createVehicleUnavailableMatcher` in Right now and Explore tiles that previously caused custom vehicle labels and device exclusions to be ignored.
- **Music & media popup edge cases:** Fixed stale queue data falsely highlighting the favorite heart in the media player popup, added `auto_play: true` and departed-speaker history cleanup to popup `transfer_queue`/`unjoin`, aligned popup TV volume routing with shared `resolveTvVolumeTarget`, adopted `smartPlayOrPauseSpeaker` across Media player, Navbar mini player, and Right now tiles, passed `speaker.supportsPause` cleanly in Music card, and added multi-user `username` support to library fallback resume.
- **Energy price card defaults & language priority:** Removed hardcoded personal/integration entity IDs from `mj-energy-price-card` `getStubConfig()` and aligned its language resolution order with `hass.locale.language` before `hass.language`.

### Breaking changes
- **Legacy system detail routes gated on `use_popups: false`:** `system_updates` and `system_unavailable` fallback subviews are now registered only when `options.navigation.use_popups` is `false` (default popup navigation uses `#system-updates` and `#system-unavailable` on More).
- **Removed deprecated unused YAML options:** Removed unused `options.localization.devices` and `options.home.right_now.mobile_style` defaults (existing YAML containing those keys is safely ignored without errors).

## [v1.9.0-beta02] - 2026-12-27

### Improved
- **Mini player speaker group drawer:** Replaced the fixed `230 px` list height cap with a responsive viewport-aware height ceiling on both desktop and mobile so speaker groups with 5+ players expand naturally without forcing unnecessary scrolling, and added native ripple feedback to the drawer close button with contained overscroll.

### Fixed
- **Mini player speaker group counter badge:** Prevented the circular ripple mask on the speaker group button from clipping the active member count badge at the top-right corner, keeping both the ripple effect and counter badge crisp and fully visible.

## [v1.9.0-beta01] - 2026-12-27

### Added
- **Bento grid packing modes (Off / Dense / Gap-free):** Added a 3-state packing selector directly in the **Right now** and **Explore** Edit Mode toolbars (as well as `options.home.right_now.packing` and `options.more.explore_packing`, defaulting to **Dense**). **Off** preserves exact order and tile sizes without dense reflow, **Dense** fills empty cells using Auto-sized tiles while leaving manually sized tiles untouched, and **Gap-free** eliminates every remaining gap even when neighboring tiles are manually locked.
- **2D Bento packing engine with 4-column tablet awareness:** Replaced global tile counting with a 2D dense placement solver supporting both 2-column (phone, desktop sidebar, Explore) and 4-column (tablet) grids. Unpaired `1x2` + `1x1` pairs stretch the `1x1` to `1x2` for compact height, any lone `1x2` promotes cleanly to `2x2`, and dangling wide tiles on 4-column tablets expand cleanly to full row width.

### Improved
- **Dynamic state-driven Auto tile sizing in Right now:** Expanded automatic sizing across **Right now** tiles so their footprint adapts to live state and severity:
  - **System status:** Scales from `1x1` (single attention category) to `1x2` (2+ categories with multi-row breakdown).
  - **Media:** Shows `2x2` while actively playing and shrinks to `2x1` when paused.
  - **Heating:** Scales from `1x1` (1 room heating) to `1x2` (2+ rooms heating).
  - **Security & access:** Scales from `1x1` (all secure) to `2x1` (open door/window or unlocked lock) to `2x2` (active alert).
  - **Vehicles:** Uses `2x2` for active charging or ETA, `1x2` for 2+ vehicles (multi-vehicle rows) or low-battery alerts (battery bar), and `2x1` for unlocked/open/climate alerts.
  - **Rain & precipitation:** Uses `1x1` for upcoming rain/snow and `2x2` with an hourly strip when actively raining or snowing.
  - **Blinds, Cameras, Weather warnings, Security alerts, Indoor air, Active appliances, and Preheat vehicle:** Adapt automatically between `1x1`, `2x1`, `1x2`, and `2x2` based on active controls, detection activity, and warning severity, with matching Edit Mode standby previews.

## [v1.8.7-beta01] - 2026-12-26

### Fixed
- **Edge back-swipe navigation across Edit Mode, popups, and subviews (`ui_helpers.js`, `bento_editor.js`, `right_now_customizer.js`, `mj-navbar-card.js`, `mj-popup-card.js`, `media_player_popup.js`, `tv_remote_popup.js`):** Added a shared `consumeHistoryEntryWithBack()` helper and capture-phase `popstate` isolation across Edit Mode, **Unsaved layout changes**, **+ Add** sheets, **Customize navigation** (including long-press on **More**), hash popups, and the TV remote dialog so edge back-swipes dismiss overlays cleanly without leaking into Home Assistant's router, stranding duplicate history entries, or locking the unsaved-changes prompt.
- **Subview back-arrow history loop (`mj-navbar-card.js`):** Updated the top-left subview back arrow to pop real browser history (`history.back()`) instead of pushing a duplicate parent entry so mixing the back arrow with screen-edge back-swipes never bounces back into previously closed subviews.

### Improved
- **Viewport edge-swipe guard during touch editing (`bento_editor.js`, `mj-navbar-card.js`):** Ignored touch drag and corner-resize starts within the left and right OS edge-swipe margins (`28 px` on tiles/rows, `20 px` on edge grips) so swiping from the side of the screen to navigate back never accidentally picks up or resizes a tile in **Right now**, **Explore**, **Top chips**, or **Customize navigation**.

## [v1.8.6] - 2026-12-26

### Improved
- **Top chips Edit Mode layout and toolbar:** Constrained **Top chips** editing to the visible Home Assistant header width so chips wrap cleanly on mobile instead of overflowing off-screen, moved the compact edit toolbar above the chips with matching `+ Add`, `Inactive`, `Sync`, `Undo`, `Reset`, and `Save` controls, and kept the active **Edit** button clickable to exit.
- **Touch scroll protection in Edit Mode:** Raised the touch long-press lift delay to 450 ms, tightened scroll-cancel tolerance to 8 px with live scroll and multi-touch cancellation, and added a 4 px movement threshold on drag and corner-resize handles so scrolling across **Right now**, **Explore**, **Top chips**, and **Customize navigation** no longer triggers accidental drags.

### Fixed
- **Customize navigation touch drag-and-drop:** Replaced live transformed bounding-box hit testing with untransformed slot-midpoint reordering, Top-Layer dialog ghost mounting, bottom-sheet swipe isolation, and an active drag render guard so touch-dragging navigation rows never bounces back and forth with neighboring items.
- **System `1x2` tile status rows:** Increased `1x2` status-row capacity to 3 rows (and 4 on `2x2`, with a `+N` header pill if overflow occurs) using dense spacing so **Low battery**, **Unavailable**, and **Updates** all appear together without silently dropping the third row.
- **Navbar sliding indicator and mini player transitions:** Realigned the active navigation indicator in-place across resizes, orientation changes, and foldable screen transitions, and isolated the floating Now Playing mini player from the navigation bar DOM so pausing or updating media never flashes a double highlight on the active tab.

## [v1.8.6-beta04] - 2026-12-26

### Fixed
- **Customize navigation touch drag-and-drop bounce (`mj-navbar-card.js`, `bento_editor.js`):** Replaced live transformed bounding-box hit testing with untransformed slot-midpoint resolution (`resolveVerticalListDropTargetIndex`), smooth per-element FLIP timer cleanup, Top-Layer dialog ghost mounting, bottom-sheet swipe isolation, and an active drag render guard so touch-dragging navigation rows never bounces back and forth with the neighboring item.

### Improved
- **Touch scroll protection during Edit Mode (`bento_editor.js`, `mj-navbar-card.js`):** Raised the touch long-press lift delay from 180–200 ms to 450 ms, tightened scroll-cancel movement tolerance to 8 px with live scroll and multi-touch cancellation, required a 4 px drag movement before activating drag or corner-resize handles, and filtered drag events by active `pointerId` so scrolling in **Right now**, **Explore**, **Top chips**, and **Customize navigation** no longer triggers accidental drags.

## [v1.8.6-beta03] - 2026-12-26

### Fixed
- **Missing 3rd status row (Updates) on `1x2` System tile (`bento_renderers.js`, `bento_widgets.js`):** Increased `1x2` status-row capacity from 2 to 3 rows (and 4 on `2x2`, with a `+N` header pill if overflow ever occurs) and added compact `.bento-status-rows.is-dense` vertical spacing so **Low battery**, **Unavailable**, and **Updates** all appear together inside `1x2` **System** tiles without silently dropping the third row.

## [v1.8.6-beta02] - 2026-12-26

### Improved
- **Viewport-constrained, unified Top chips Edit Mode toolbar (`mj-home-badges-card.js`, `bento_editor.js`):** Measured the visible Home Assistant header container via `ResizeObserver` while editing **Top chips** so chips wrap cleanly within the viewport instead of overflowing past the right edge of the screen. Moved the compact edit toolbar **above** the chips, aligned its buttons 1:1 with **Right now** and **Explore** (`+ Add`, `Inactive`, compact 32 px `Sync` / `Undo` / `Reset` icon buttons, and `Save`), and kept the active pencil button visible so tapping **Edit** again exits (or opens the **Unsaved layout changes** dialog) identically to **Right now** and **Explore**.

## [v1.8.6-beta01] - 2026-12-26

### Fixed
- **Navbar sliding indicator on foldable and viewport transitions:** Realigned the active navigation pill in-place whenever the navigation bar resizes, changes orientation, or finishes a width transition (such as unfolding a foldable phone from mobile to tablet layout), and fixed panel bounds change tracking so the active highlight always stays locked onto the active item.
- **Navbar active item flash when pausing the mini player:** Isolated the floating Now Playing mini player and the navigation bar into independent portal DOM layers with separate render signatures, and pre-applied the sliding-indicator class on initial navigation markup so pausing, playing, or updating media never rebuilds the navigation bar or flashes a double-stacked highlight on the active tab.

## [v1.8.5] - 2026-12-26

### Improved
- **Device-grouped Unavailable counts across Home and More (`system_health.js`, `mj-quick-launcher-card.js`, `mj-home-badges-card.js`, `mj-nav-tile-card.js`):** Grouped unavailable entities by `device_id` on the Home **System** tile, Home **System** header chip, and **Maintenance & tools** status pills so a single offline multi-entity device (such as a camera exposing 28 entities) counts as `1` — matching **More -> Needs attention** consistently.
- **Exact baseline alignment between adjacent `1x2` Lights and Climate tiles (`bento_widgets.js`):** Anchored `.bento-brightness-track` cleanly along the bottom inset of active **Lights** Bento tiles (matching **MJ Area card**) so `9 on` and `21.2 °C` sit on the exact same horizontal baseline when placed side-by-side.
- **Updated Customize navigation subtitle (`translations.js`):** Updated the **More -> Customize navigation** subtitle to **Pin and reorder navigation tabs** / **Fastgør og sortér menufaner** to reflect per-user cross-device sync.

## [v1.8.4] - 2026-12-26

### Improved
- **Unified 3-step Native Home Assistant typography scale across all tiles (`bento_widgets.js`, `mj-nav-tile-card.js`):** Standardized every Bento tile size (`1x1`, `2x1`, `1x2`, `2x2`) and Explore card to a single calm 3-step type scale matching Home Assistant's native room and tile cards — `14px` for all primary titles and numeric metrics (`font-weight: 500` for names/phrases, `600` + `tabular-nums` for numeric values like Lights `9 on`, Electricity `0.57 DKK/kWh`, Indoor climate `21.4 °C`, Weather, and featured Explore values), `12px` for all subtitles, rows, and metadata, and `11px` for all inline pills, badges, and row counts.

## [v1.8.3] - 2026-12-26

### Improved
- **Calm, unified Bento typography hierarchy (`bento_widgets.js`, `bento_renderers.js`):** Harmonized tall Bento tile headers (`.bento-label`) to Home Assistant's native `14px` title scale and `.bento-sub` to `12px`, introduced a dedicated `14px` `.bento-title` for status phrases and fallback tiles (eliminating oversized, truncated text inside `1x2` tiles), refined `.bento-kpi.compact` (e.g. electricity prices and battery percentages) to `15px`, and reserved `.bento-kpi` at a calmer `18px` strictly for short numeric metrics (`21.4 °C`, `9 on`).
- **Multi-vehicle Bento status rows (`mj-quick-launcher-card.js`, `bento_renderers.js`):** When 2 or more vehicles need attention simultaneously (such as one charging and another with an active ETA), `1x2` and `2x2` **Vehicles** tiles now render each vehicle on its own compact status row (matching **System** and **Heating**) instead of falling back to an oversized concatenated sentence.

## [v1.8.2] - 2026-12-26

### Improved
- **Rich, non-duplicated `2x2` and `1x2` Weather warning Bento tile (`bento_renderers.js`, `bento_widgets.js`, `mj-quick-launcher-card.js`, `bento_demo.js`):** Replaced the empty, duplicated bottom text on tall **Weather warning** tiles with a clean 2-line warning description plus time-window and location/metric chips (or stacked multi-warning rows with per-alert icons and times when 2+ warnings are active), and upgraded the **Security alerts** demo preview to match critical safety rows.

## [v1.8.1] - 2026-12-26

### Fixed
- **Switching Edit Mode scopes after saving or discarding unsaved changes (`bento_editor.js`):** Prevented an asynchronous `history.back()` call during the **Unsaved layout changes** dialog from immediately closing the newly opened **Top chips** (or **Right now**) Edit Mode right after you tap **Save changes** or **Discard changes**, reusing the single Edit Mode history entry cleanly via `replaceState`.

## [v1.8.0] - 2026-12-26

### Added
- **Visual on-page Edit Mode for Right now, Top chips, and Explore:** Replaced the row-based Customize popups with direct WYSIWYG on-page editing featuring hybrid drag-and-drop reordering with smooth FLIP sibling reflow and anti-ping-pong mixed-size handling, curved bottom-right corner resize handles with elastic preview frames and live Bento morphing (`Auto`, `1x1`, `2x1`, `1x2`, `2x2`), one-tap hide controls, realistic localized **Demo · When active** previews for idle contextual tiles, an **Inactive** toggle chip with live counts (preserving hidden standby order when reordering active items), step-by-step **Undo** (`Ctrl/Cmd+Z`), and a blocking 3-option **Unsaved layout changes** dialog (**Keep editing**, **Discard changes**, **Save changes**) that pauses route navigation and resumes automatically after confirmation.
- **Independent Edit Modes and dedicated `+ Add` sheets:** Split Home editing into independent **Right now** (via **Edit** above Right now) and **Top chips** (via a subtle pencil button at the end of the Top chips strip with inline edit controls), each paired with its own clean, tab-free `+ Add` sheet (**Add to Right now**, **Add top chip**, **Add to Explore**).
- **Per-user cross-device layout sync with per-device override:** Layout preferences for **Right now**, **Top chips**, **Explore**, and **Customize navigation** now sync automatically across all devices signed into the same Home Assistant user via native `frontend/get_user_data` and `frontend/set_user_data` (backed by instant `localStorage` caching and automatic one-time migration of existing local layouts). A **Synced / This device** toggle in every Edit toolbar and **Customize navigation** lets wall tablets or dedicated displays opt into an isolated device-local layout.
- **Unified `#security` popup and hybrid Home Assistant label configuration:** Tapping **Security** (or **Security alerts** / the Security header chip) now opens a native `#security` popup with alarm panels, interactive locks, Active / All perimeter filtering, and a header link to the full **Security** view (hold navigates straight to **Security**). Added native Home Assistant label support (`security` to force-include extra devices/entities, `ignore_security` to exclude noisy sensors across sub-devices, plus optional `security.require_label: true` and YAML include/exclude lists).
- **Drag-and-drop reordering in Customize navigation:** Replaced up/down arrow buttons on pinned navigation tabs with smooth pointer drag-and-drop reordering (`mdi:drag-vertical` grip + live FLIP reflow + keyboard `Alt+ArrowUp/Down`) and tonal `+ Add` row pills matching all other Customize dialogs.
- **Attention rings and calm Bento micro-animations:** Wired **Rain & precipitation** and urgent **Security** alerts into the `attention_seen` pulsing ring system, and added subtle GPU-composited animations (`prefers-reduced-motion` safe) for active robot vacuums/mowers, urgent alert and active rain live dots, EV charging/preheat/rain-soon icons, and soft radial breathing glow for active Lights and cheapest Electricity windows.

### Improved
- **Bento tile visual parity and color separation:** Distinguished active **Heating** in warm `red` from golden-amber **Lights**, kept **Indoor climate** calm `teal` with a warm-red breathing flame heating pill in `1x2`/`2x2`, upgraded **Cameras** to the standard 36 px circular icon badge, balanced live tiles independently from standby previews so live and Edit Mode sizes always match identically, and refined sliding `Bento | Compact` tab indicators and centered pill count badges across Light and Dark themes.
- **Sharper Security alerts and automatic weather-warning exclusion:** Restricted **Security alerts** (`alerts`) to critical safety sensors (`smoke`, `gas`, `carbon_monoxide`, `moisture`, `safety`, `tamper`, `problem`) and automatically excluded weather warning `binary_sensor` entities (Dynamic Weather, MeteoAlarm, DMI, DWD, NWS, CAP-attributed, and `weather.*` sibling devices) from all Security and perimeter discovery.
- **Unified Customize popup typography & structured README documentation:** Standardized Sentence case headings, padding, and hint styling across all Customize dialogs, and added dedicated `README.md` guides for visual Edit Mode, per-user vs per-device sync, Security configuration, and all built-in Home Assistant labels.

## [v1.8.0-beta09] - 2026-12-26

### Fixed
- **Automatic exclusion of weather warnings from Security (`weather.js`, `registries.js`):** Excluded weather alert `binary_sensor` entities (such as Dynamic Weather, MeteoAlarm, DMI, DWD, NWS, CAP-attributed sensors, and `device_class: safety` siblings of `weather.*` devices) from house Security, Security alerts, `#security` popup, and perimeter/safety discovery automatically so meteorological warnings appear only in Weather and Weather warnings without requiring manual `ignore_security` labels.

## [v1.8.0-beta08] - 2026-12-26

### Added
- **Per-user cross-device layout sync with per-device override (`dashboard_prefs_sync.js`, `bento_editor.js`, `mj-navbar-card.js`):** Layout customizations for **Right now**, **Top chips**, **Explore**, and **Customize navigation** now sync automatically across all devices signed into the same Home Assistant user via native `frontend/get_user_data` and `frontend/set_user_data` (backed by instant `localStorage` caching and automatic one-time migration of existing local layouts). Tap the **Synced / This device** toggle inside any Edit Mode toolbar or **Customize navigation** to isolate a wall tablet or dedicated device to its own local layout.
- **Unified `#security` popup and hybrid Home Assistant label configuration (`popups.js`, `registries.js`, `defaults.js`, `home.js`, `secondary.js`, `more.js`, `badges.js`):** Tapping **Security** (or **Security alerts** / the Security header chip) now opens a native `#security` popup featuring alarm panels, interactive lock controls, Active / All perimeter filtering, and a header link to the full **Security** view (hold still jumps straight to **Security**). Added native HA label support (`security` to force-include extra devices/entities, `ignore_security` to exclude noisy sensors, plus optional `security.require_label: true` and YAML include/exclude lists).
- **Independent Edit Modes and tab-free `+ Add` popups for Right now vs Top chips (`mj-home-badges-card.js`, `mj-quick-launcher-card.js`, `right_now_customizer.js`, `bento_editor.js`):** **Edit** above **Right now** now edits only Right now tiles, while a subtle pencil button at the end of **Top chips** opens independent inline Top chips editing (`+ Add chip`, `Inactive`, `Synced / This device`, `Undo`, `Reset`, `Save`), each with its own dedicated tab-free `+ Add` popup.
- **Structured documentation in `README.md`:** Added dedicated reference guides for visual on-page Edit Mode, per-user vs per-device sync, Security configuration, and all built-in Home Assistant labels (`vehicle`, `security`, `ignore_security`, `ignore_unavailable`).

### Fixed
- **Closing `+ Add` via `Done` no longer triggers Unsaved layout changes (`bento_editor.js`):** Ignored child-sheet `popstate` transitions that return straight back to the active Edit Mode history state.
- **Live vs Edit Mode Bento size consistency (`mj-quick-launcher-card.js`):** Balanced live active tiles independently from inactive demo previews so promoted tiles (such as `2x2` Electricity) always preserve their exact live size in Edit Mode.
- **Smooth sliding `Bento | Compact` pill animation on Right now (`mj-quick-launcher-card.js`, `bento_editor.js`):** Kept the Right now card shell mounted across style toggles and prevented hidden responsive siblings from consuming the pending tab transition rect.
- **Centered count badge on `+ Add` pills (`bento_editor.js`):** Matched `.mj-edit-pill-count` font metrics (`11px`, `line-height: normal`) to `.chip-count` for crisp optical centering.
- **Sharper separation of Security alerts vs Security (`registries.js`):** Restricted **Security alerts** (`alerts`) to critical safety sensors (`smoke`, `gas`, `carbon_monoxide`, `moisture`, `safety`, `tamper`, `problem`) so everyday open doors and windows surface cleanly via **Security** without duplicate red alert tiles.

## [v1.8.0-beta07] - 2026-12-26

### Added
- **Blocking navigation guard with 3-option Unsaved Changes dialog (`ui_helpers.js`, `bento_editor.js`):** Leaving Edit Mode with unsaved layout changes now pauses dashboard navigation before switching views (and bounces back cleanly on Home Assistant left-sidebar clicks), presenting **Keep editing**, **Discard changes**, and **Save changes** in a mobile-friendly `<ha-adaptive-dialog>` and automatically resuming the pending route once you choose Save or Discard.
- **Drag-and-drop reordering in Customize navigation (`mj-navbar-card.js`):** Replaced the up/down arrows on pinned navigation tabs with smooth pointer drag-and-drop reordering (`mdi:drag-vertical` handle + live FLIP reflow + keyboard `Alt+ArrowUp/Down`) and tonal `+ Add` row pills matching **Add to Home / Explore**.
- **Attention ring on Rain & Security alerts + calm Bento micro-animations (`mj-quick-launcher-card.js`, `bento_renderers.js`, `bento_widgets.js`):** Wired **Rain & precipitation** (and urgent **Security** alerts) into the `attention_seen` pulsing ring system, and added subtle GPU-composited animations (`prefers-reduced-motion` safe) for active robot vacuums/mowers (gentle glide), urgent alert live dots, EV charging/preheat pulse, active rain live dot, and calm radial glow breathing for active Lights and cheapest Electricity windows.

### Improved
- **Bento tile visual parity & Indoor climate separation (`mj-quick-launcher-card.js`, `bento_renderers.js`):** Kept **Indoor climate** consistently calm `teal` with a warm-red heating pill in `1x2`/`2x2` (eliminating visual collision with active red **Heating** tiles), upgraded **Cameras** to the standard 36 px circular icon badge, and fixed optical `<span>` centering on **Rain** `1x2` chips.
- **Unified Sentence case typography across Customize popups (`mj-navbar-card.js`, `right_now_customizer.js`, `bento_editor.js`):** Removed `text-transform: uppercase` from **Customize navigation** section headings and aligned padding, hint sizes, and action buttons across all Customize dialogs.

## [v1.8.0-beta06] - 2026-12-26

### Added
- **Step-by-step Undo (`mdi:undo` & `Ctrl/Cmd+Z`) in Edit Mode (`bento_editor.js`, `right_now_customizer.js`):** Every layout edit (drag reorder, resize, hide, add, layout style switch, scenes toggle, and even Reset) is recorded on a per-session Undo stack so you can step backward one action at a time live.
- **Unsaved changes confirmation dialog on exit/navigation (`bento_editor.js`):** Leaving Edit Mode without tapping **Save** (via route navigation, `Escape`, browser Back, or clicking **Edit** again) now opens a native `<ha-adaptive-dialog>` asking whether to **Save changes** or **Discard changes** (restoring the exact pre-edit layout), plus a browser reload warning when edits are unsaved.

### Improved
- **Balanced responsive Edit Mode toolbar & sliding `Bento | Compact` tabs (`bento_editor.js`):** Replaced the ragged wrapping toolbar with two clean, edge-to-edge aligned rows on mobile and desktop sidebars (expanding smoothly into a single row on wide tablets `>= 560 px`), and upgraded the **Bento | Compact** selector to the dashboard's native sliding `.mj-tab-indicator` pill animation.

## [v1.8.0-beta05] - 2026-12-26

### Added
- **Toggle for inactive dynamic previews in Edit Mode (`bento_editor.js`, `mj-quick-launcher-card.js`, `mj-home-badges-card.js`):** Added an **Inactive** (**Inaktive**) toggle chip with a live count badge to the Home Edit Mode toolbar so you can hide idle contextual demo tiles and header chips to inspect your exact current live setup, or show them again to plan dynamic tiles — while preserving the saved order of hidden inactive items whenever you reorder active ones.

## [v1.8.0-beta04] - 2026-12-26

### Fixed
- **Distant tiles teleporting during drag-and-drop (`bento_editor.js`):** Switched Edit Mode grids to sequential `grid-auto-flow: row` (still pairing adjacent `1x2` + `1x1` tiles flush side-by-side while preventing `dense` auto-placement from sucking unrelated tiles like Electricity up 10 rows across full-width barriers during drag) and capped extreme FLIP travel distances to subtle fades for consistently smooth reordering.
- **Truncated tile titles & header z-index overlap in Edit Mode (`bento_editor.js`):** Positioned the frosted drag/size pill cleanly along the top border of each tile with extra Edit Mode row spacing so narrow `1x1` and `1x2` tiles keep 100% of their inner text width unobstructed, and added `isolation: isolate` on Edit Mode grids/toolbars so edit badges stay cleanly below Home Assistant's sticky header bar when scrolling.

## [v1.8.0-beta03] - 2026-12-26

### Fixed
- **Floating drag ghost jumping to top-left & missing drag animations (`bento_editor.js`):** Removed `transform: none !important` from Edit Mode tiles and chips, which previously overrode both the floating drag ghost's viewport transform (pinning it to `(0, 0)`) and every sibling FLIP reflow transition during drag and resize.
- **Mixed-size tile drag oscillation & touch drag reliability (`bento_editor.js`):** Added an anti-ping-pong swap guard (`shouldAllowGridSwap`) with FLIP settle cooldown, inner-core hit-testing when dragging smaller tiles across larger `1x2`/`2x2` tiles, smooth drop-settle animation, viewport edge auto-scroll, wider touch drag handles on coarse pointers, and long-press context-menu suppression.

### Improved
- **Distinct warm red accent for Heating (`mj-quick-launcher-card.js`, `mj-home-badges-card.js`, `bento_demo.js`, `badges.js`):** Switched active Heating tiles, active heating state on Indoor climate, and the Heating header chip from orange to warm red (`red`, matching Explore Climate and room heating badges) so Heating stands out clearly from golden-amber Lights.

## [v1.8.0-beta02] - 2026-12-26

### Added
- **Realistic demo previews during Edit Mode (`bento_demo.js`):** Idle contextual tiles and empty Calendar / To-do tiles now render rich localized demo Bento widgets (such as a 3-row Calendar agenda, active Media deck, hourly Rain strip, EV charging bar, Heating rooms, and System rows) marked with a subtle **Demo · When active** badge so you can visually judge `1x1`, `2x1`, `1x2`, and `2x2` layouts in real time.

### Improved
- **Smooth elastic corner resizing & live Bento morphing:** Dragging a tile's curved bottom-right corner handle now displays a smooth elastic preview frame following the pointer, live-morphs the tile's Bento widget content as it snaps across `1x1` / `2x1` / `1x2` / `2x2` with a spring-popping size indicator and `240 ms` FLIP sibling transitions, and settles cleanly into the snapped slot on release.
- **Native Light & Dark Edit Mode polish:** Replaced dark-only fallbacks on tile edit pills and remove badges with proper Home Assistant theme tokens, switched Edit Mode toolbar buttons to native rounded `.filter-chip` pills (eliminating hover ripple overflow across the toolbar), moved Home Header chip remove buttons cleanly to the right side so chip icons are never obscured, and reserved safe right-side padding on edited tiles so controls never overlap text or inline actions.

### Fixed
- **First-click size dropdown auto-closing:** Switched Edit Mode tiles and chips from nested `<button>` elements to accessible `<div>` containers, suppressed focus-scroll on size pill `pointerdown`, and paused live `set hass` re-renders while the size menu is open so the size dropdown stays open reliably on the very first click.

## [v1.8.0-beta01] - 2026-12-26

### Added
- **Visual on-page Edit Mode for Right now, Header chips, and Explore:** Replaced the row-based Customize popups with direct WYSIWYG on-page editing featuring hybrid drag-and-drop reordering with smooth FLIP reflow (instant drag on desktop or drag handles, 200 ms lift hold on touch so page scrolling stays effortless), curved bottom-right corner resize handles that snap live between `1x1`, `2x1`, `1x2`, and `2x2` with haptic feedback, quick per-tile size menus (`Auto`, `1x1`, `2x1`, `1x2`, `2x2`), and one-tap circular hide buttons.
- **Standby previews for contextual tiles and chips:** Enabled contextual tiles and header chips (such as Media, Heating, Rain, Vehicles, Appliances, and System health) now appear as dimmed dashed **When active** previews during Edit Mode so you can position, resize, or hide them anytime without waiting for them to trigger.
- **Inline Edit Toolbar & streamlined Add sheet:** Added a compact inline toolbar directly above Right now and Explore for switching **Bento / Compact** layouts, toggling **Scenes** on Home, resetting to defaults, exiting Edit Mode (**Done**, **Escape**, or browser Back), and opening a focused one-tap **Add** sheet for hidden or optional tiles and header chips (plus an inline **Add chip** button at the end of Home Header chips).

### Improved
- **Unified Home Edit trigger:** Updated the Right now and Explore heading buttons to **Edit** (`mdi:pencil-outline`), activating unified Home Edit Mode across both Header chips (temporarily wrapping on mobile for effortless dragging) and Right now simultaneously while preserving full backwards compatibility with existing device preferences and YAML options.

## [v1.7.2] - 2026-12-26

### Improved
- **Restored full-width tablet Home layout (`home.js`):** Restored the full-width 4-column **Right now** top grid above 4-rooms-per-row **Floors & Areas** on tablets (`< 1024px`) to eliminate empty right-column space beneath **Right now**, while keeping the balanced 2+1 desktop layout (`>= 1024px`) with **Floors & Areas** on the left and **Right now** on the right.

## [v1.7.1] - 2026-12-26

### Improved
- **Tablet side-by-side Home layout (`home.js`):** Upgraded the Home view to a 3-tier responsive layout so tablets (`768px`–`1119px`, 2 Home Assistant section columns) display **Floors & Areas** on the left (`column_span: 1`, 2 room cards per row) with **Right now** positioned on the right side (`column_span: 1`, 2-column Bento sidebar) — keeping phones (`<= 767px`) with **Right now** on top and desktops (`>= 1120px`) with the 2+1 layout (4 room cards left + **Right now** right).

## [v1.7.0] - 2026-12-26

### Added
- **Bento 2.0 multi-size widget system across Home Right now & More Explore:** Introduced a shared 4-size Bento engine (`1x1`, `2x1`, `1x2`, `2x2`) covering all 19 Home **Right now** tiles and all 10 **More -> Explore** routes with automatic grid balancing (`balanceBentoGridSizes`), semantic gradients, inline controls (Lights **All off** + brightness bar, Media native interactive volume slider + multi-player `2x2` deck, Electricity mini-sparkline, Calendar 3-row agenda with Now/Today/Tomorrow formatting, interactive To-do check-off, Weather 4-hour forecast strip + High/Low, contextual **Rain & precipitation**, Camera live thumbnails, Blinds Open/Close, Vehicles charging telemetry + Lock/Preheat, Appliances Stop/Dock, and System stacked issue rows).
- **Configurable 19-chip Home header strip (`custom:mj-home-badges-card`):** Added a native-matched Home header chip strip with 5 calm defaults (**Persons** with custom entity/registry icons, **Weather**, **Alarm**, **House mode**, and contextual **Rain & warnings**) plus 14 opt-in chips (**Lights**, **Electricity price**, **Indoor climate**, **Security & access**, **Calendar**, **To-do list**, **Sun**, contextual **Media** with sound bars, contextual **Heating**, **Blinds**, **Cameras**, contextual **Active appliances**, **Vehicles**, contextual **System health**) and custom YAML `options.home.badges.extra_badges`.
- **Per-device customization dialogs (`#customize-right-now` & `#customize-explore`):** Added native `<ha-adaptive-dialog>` customizers with sliding **Right now | Header chips** tabs, categorized opt-in sections, per-tile Bento size pickers, **Bento / Compact** mode toggle, **Reset** + **Done** header actions, and `localStorage` persistence overriding YAML defaults.
- **Dedicated Home popups (`#calendar`, `#todo`, `#system-attention`):** Added clean native popups directly on Home so Calendar, To-do lists, and **Needs attention** open immediately without leaving Home or scrolling past **More -> Explore** on mobile (preserving `#system-attention` history on Back navigation from unavailable device pages).
- **MJ Area card Native Plus micro-animations & ripple isolation:** Added calm GPU-composited status indicators (spinning active fan, breathing warm heating flame, live 3-bar music sound indicator, gentle TV pulse) plus an isolated light toggle `<ha-ripple>` with parent-card ripple suppression and full `prefers-reduced-motion` compliance.

### Improved
- **Curated, gap-free defaults & optical alignment:** Standardized optical centering across all Bento pills, chips, inline buttons, Maintenance status pills (responsive 2x2 / 4-column grid), and Room top context pills; aligned Home Right now row heights directly to Home Assistant's `--row-height` / `--row-gap` tokens; matched Customize dialog header button spacing (`padding-right: 12px`) across all popups.
- **Smooth 7-day weather forecast expansion & resilient forecast caching:** Upgraded **MJ Weather card** 7-day forecast expansion to measured WAAPI height animation without padding jumps, prevented empty WebSocket responses from poisoning the 10-minute tile forecast cache, and added subtle 4-cell loading placeholders on `2x2` Weather tiles.

## [v1.7.0-beta17] - 2026-12-26

### Fixed
- **`#system-attention` popup header title & System shortcut (`popups.js`):** Fixed the raw `sections.needs_attention` title key to the proper localized `system.attention_needed` (**Needs attention** / **Kræver opmærksomhed**) and added the matching `sub_buttons` header shortcut to open the full **System** view.
- **Back navigation from unavailable devices inside `#system-attention` (`mj-system-health-card.js`):** Preserved `#system-attention` / `#system-unavailable` in browser history (`replace: false`) when drilling into a device or batteries detail page, so pressing **Back** re-opens the attention list right where you left off.

### Improved
- **Clear "Done" text pill in Customize dialog headers (`right_now_customizer.js` & `mj-navbar-card.js`):** Replaced the checkmark-only icon button in **Customize Home**, **Customize Explore**, and **Customize navigation** with the compact `.header-text-btn` (**Done** / **Færdig**) pill beside the Reset icon.

## [v1.7.0-beta16] - 2026-12-25

### Fixed
- **Empty bottom half on `2x2` Weather Bento tile (`weather.js`, `mj-home-badges-card.js`, `bento_renderers.js`):** Stopped `ensureWeatherForecastsCached()` from caching transient empty/failed WebSocket responses for the full 10-minute TTL (now uses a short `10s` retry backoff and supports `twice_daily` fallback), prevented `mj-home-badges-card` from firing WebSocket forecast calls before DOM mount, and added 4 subtle skeleton forecast cells while forecasts load so `2x2` Weather never renders an empty bottom gap.

### Added
- **Direct `#system-attention` Home popup (`popups.js`, `home.js`, `badges.js`, `mj-quick-launcher-card.js`):** Tapping **System** in Home **Right now** (or the optional **System** Home header chip) now opens a dedicated native **`#system-attention`** popup showing the live **Needs attention** list immediately on Home — avoiding scrolling past **More -> Explore** on mobile — with a header button (and long-press) to open the full **System** view.

## [v1.7.0-beta15] - 2026-12-25

### Improved
- **Single-player `2x2` Media Bento tile redesigned to match MJ Media Player & MJ TV cards (`bento_renderers.js`, `bento_widgets.js`, `mj-quick-launcher-card.js`):**
  - Top row places `46px` artwork, inline sound-bar indicator + title, and subtitle on the left with **Power + Play/Pause** (TV) or **Prev + Play/Pause + Next** (music) cleanly on the right — removing the broken floating status pill.
  - Bottom row embeds the exact same native interactive **Volume Slider** (`renderNativeSliderHtml` + `bindAxisLockedSlider`) with **Mute** toggle and live percentage used in **MJ Media player** and **MJ TV** cards, automatically controlling the active soundbar for TVs via `resolveTvVolumeTarget`.

### Fixed
- **Sound indicator bars inside Bento pills (`bento_widgets.js`):** Excluded `.mj-sound-bars` from the `.bento-pill-tag > span` inline-block text centering rule so animated equalizer bars never stretch vertically inside pills.

## [v1.7.0-beta14] - 2026-12-25

### Improved
- **Rich 2-zone single-player `2x2` Media Bento tile (`bento_renderers.js` & `mj-quick-launcher-card.js`):** Replaced the sparse single horizontal row inside single-player `2x2` **Media** tiles with a balanced 2-zone hero layout — `48px` cover artwork, bold title, artist/device/soundbar subtitle, and top-right live status pill (**Playing** with 3-bar sound indicator / **Paused** / **On**) above a full-width bottom control dock with inline **Volume − / Mute + % / Volume +** (automatically targeting the active soundbar for TVs via `resolveTvVolumeTarget`) alongside **Prev / Play-Pause / Next** for music or **Power off / Play-Pause** for TVs.

## [v1.7.0-beta13] - 2026-12-25

### Added
- **Expanded 19-chip Home header catalog (`mj-home-badges-card` & `badges.js`):** Added 12 new registry-driven Home header chips — **Rain & warnings** (`rain`, contextual), **Lights** (`lights`), **Security & access** (`security`), **Calendar** (`calendar`), **To-do list** (`todo`), **Media** (`media`, contextual with live 3-bar sound indicator), **Heating** (`heating`, contextual), **Blinds** (`covers`), **Cameras** (`cameras`), **Active appliances** (`appliances`, contextual with fan spin), **Vehicles** (`vehicles`), and **System health** (`system`, contextual) — so users can freely choose what lives in the header strip vs. **Right now**.
- **Categorized Header chips tab in Customize Home:** Grouped hidden and optional header chips into the same 3 clear categories as **Right now** (*Status & overview*, *Live activity*, and *Alerts, weather & vehicles*).

### Improved
- **Curated, gap-free defaults across Home Top chips, Right now, and More -> Explore:**
  - **Home Top chips** default to a calm 3–5 pill ambient header (**Persons**, **Weather**, **Alarm**, **House mode**, plus contextual **Rain & warnings**), with all other 14 chips 1 click away in **Customize Home -> Header chips**.
  - **Home Right now** defaults to a balanced live overview (**Lights `1x2` + Electricity `1x2`**, **Indoor climate `1x1` + Security `1x1`**, **Calendar `2x1`/`2x2`**, plus active-only live/alert tiles with `2x1` System health), moving static **Blinds** and **Cameras** (`2x1` thumbnail strip when enabled) alongside **Weather** and **To-do** into 1-click opt-ins.
  - **Unified Bento grid balancing (`balanceBentoGridSizes`):** Automatically promotes a trailing unpaired auto-sized `1x1` tile to `2x1` across both **Right now** and **Explore**, and upgrades unpinned **Explore -> Energy** to smart `1x2` (`can_promote_to_2x2`) sizing so every layout stays flush with zero holes.

## [v1.7.0-beta12] - 2026-12-25

### Fixed
- **Person & entity custom icons on Home header chips (`mj-home-badges-card`):** Resolved each `person.*`, house mode, and extra chip's configured icon from both `state.attributes.icon` and `hass.entities[entityId].icon` instead of overriding person chips with a hardcoded generic icon, and tinted the avatar badge circle with the chip's semantic tone to match native Home Assistant person badges.

## [v1.7.0-beta11] - 2026-12-25

### Fixed
- **Home header chips visibility inside Home Assistant `hui-badge`:** Prevented `mj-home-badges-card` from setting `hidden = true` inside `setConfig()` before `hass` arrives (which caused Home Assistant's `<hui-badge>` and `<hui-view-badges>` containers to permanently hide the entire header chip row), rendered chips immediately on first `set hass`, and dispatched `badge-visibility-changed` / `card-visibility-changed` whenever all chips are hidden or re-enabled.

### Improved
- **Visual parity between Room view top pills and Home header chips:** Aligned `.context-pill` in **MJ Room context card** (`padding: 0 13px 0 10px`, `12.5px` text with optical centering, `18px` icons, `0.14` pressed ripple) to match the new Home header chips pixel-for-pixel, and kept Home header chips on a clean single horizontal scroll row on mobile (`< 768px`) with desktop wrapping.

## [v1.7.0-beta10] - 2026-12-25

### Added
- **Configurable Home header chips (`mj-home-badges-card`) & Header chips tab:** Added a native-matched Home header chip strip supporting default ambient chips (**Persons**, **Weather**, **Alarm**, **House mode**), opt-in chips (**Electricity price**, **Indoor climate**, **Sun**), and custom YAML `options.home.badges.extra_badges`, with live per-device visibility and ordering inside a new **Header chips** (`Top-chips`) tab in **Customize Home** (`#customize-right-now`).
- **MJ Area card Native Plus micro-animations & ripple isolation:** Added calm GPU-composited status micro-animations to **MJ Area card** — slow spin on active **Fans**, warm flame breath on active **Heating**, live 3-bar sound indicator on playing **Music** (keeping **Motion** calm/static) — plus a dedicated `<ha-ripple>` on the room light toggle button with parent-card ripple suppression, tactile bulb toggle pop, and subtle desktop hover polish (all strictly respecting `prefers-reduced-motion`).

### Fixed
- **Explore Lights navigation chevron:** Restored the animated `>` navigation chevron beside the inline **All off** pill on active `1x2` / `2x2` **More -> Explore -> Lights** tiles so every Explore tile displays consistent navigation cues.

## [v1.7.0-beta09] - 2026-12-25

### Improved
- **Optical pill & chip alignment across all Bento tiles and status strips:** Upgraded `.bento-pill-tag` and `.bento-mini-chip` to `24px` height with `14px` icons, added `box-sizing: border-box`, explicit `<ha-icon>` flex centering, optical asymmetric horizontal padding on leading-icon pills, and vertical text optical centering across all Bento badges, inline action pills (`All off`, `Stop`, `Lock`, `Preheat`, `Start fan`), Maintenance status pills, and quick scene pills.
- **Side-by-side 1x2 & 2x2 vertical balance:** Grouped **Lights** KPI and brightness hairline into `.bento-bottom-stack` so `1x2` **Lights** aligns evenly beside `1x2` **Climate**, vertically centered multi-row lists (**Calendar**, **To-do**, **System**, **Heating**) so 1–3 rows stay evenly balanced, centered `.bento-weather-hour` cells for mixed dry/wet forecasts, and scaled compact KPIs cleanly under `380px` containers.
- **Consistent 2x2 headers, chevrons & typography:** Added top-left title labels to `2x2` **Climate** (steady state) and **Sensors**, grouped `2x1` **Weather** right-side temperature and chevron cleanly, preserved navigation chevrons alongside inline buttons on tall **Vehicles**, **Preheat**, **Indoor air**, and **Appliances** tiles, extracted `.bento-title-with-bars` for non-shrinking **Media** sound bars, and unified single-row title/subtitle line-heights between Home and Explore.

## [v1.7.0-beta08] - 2026-12-25

### Fixed
- **Deduplicated Climate & Indoor climate humidity display:** Removed redundant humidity percentage from the bottom subtitle of tall **Explore -> Climate** and **Home -> Indoor climate** Bento tiles when humidity is already shown in the top-right pill, and added the matching `mdi:water-percent` icon to the Explore Climate humidity pill.

## [v1.7.0-beta07] - 2026-12-25

### Fixed
- **Home Right now top-edge & row-height alignment with Floor area tiles:** Removed the extra `2px` vertical padding on `.frameless-wrapper` in **MJ Quick launcher** (and `.status-pill-strip` in **MJ Navigation tile**) and bound Bento tile heights and gaps directly to Home Assistant's native `--row-height` (`56px`) and `--row-gap` (`8px`) grid tokens so the first **Right now** tiles align pixel-for-pixel with the first floor's area cards.

## [v1.7.0-beta06] - 2026-12-25

### Improved
- **Customize Right now & Customize Explore visual parity with Customize navigation:** Upgraded both customization dialogs to match **Customize navigation** with separate `54px` rounded card rows (`border-radius: 14px`, `6px` spacing), `36px` semantic-colored circular icon badges, `34px` circular reorder buttons, `34px` size dropdown pills, and larger `44x26px` toggles.
- **Redesigned `2x2` Weather hierarchy:** Moved the current hero temperature (`8.7 °C`), condition, `H/L` badge, and feels-like/wind/humidity summary to the top of `2x2` **Weather** tiles (matching **Electricity**) with the 4-hour mini-forecast strip anchored cleanly at the bottom.
- **Stacked status rows for `1x2` / `2x2` System & Alerts tiles:** Replaced cramped bottom chips and empty middle space in `1x2` and `2x2` **System** and **Alerts** tiles with clean stacked status rows (`Low battery · 1`, `Unavailable · 28`, `Updates · 2`) matching Calendar and To-do visual density.
- **Consistent navigation chevrons & Camera polish:** Ensured navigation chevrons remain visible alongside badges/controls on all view-navigating tiles (`Climate`, `Sensors`, `Covers`, `Rain`, `Vehicles`), added a subtle `mdi:cctv` icon beside the `Cameras` title, improved `1x2` `rain_now` layout, and optically nudged the camera overlay dot.

### Fixed
- **Inline action pill vertical centering:** Fixed `.bento-inline-action.variant-pill` alignment (`align-self: center`) so inline pill buttons like **Stop** on `2x1` **Air purifier** and **All off** on **Lights** are vertically centered with icons and text.
- **Lights `2x2` room overflow chip:** Fixed `active_lights` `2x2` room chip generation to render up to 3 active rooms plus a non-shrinking `+N` overflow chip on a single crisp row whenever 4+ rooms are lit.

## [v1.7.0-beta05] - 2026-12-25

### Added
- **Dynamic Rain & precipitation Right now tile (`rain_now`):** Added an auto-discovered contextual precipitation tile powered by a shared `weather.get_forecasts` WebSocket cache that appears automatically when it is raining/snowing now or forecast within the next 2 hours — displaying precipitation intensity, expected start/end time, hourly wet-slot preview in `2x2`, and a subtle raindrop pulse — and stays hidden when dry.
- **Dedicated `#todo` popup & interactive To-do check-off:** Added a focused `#todo` quick popup on **Home** displaying only to-do lists (without mixing in the calendar widget), and turned each circle on the `1x2`/`2x2` **To-do** Bento tile into an interactive check-off button (`todo.update_item` with instant optimistic removal and toast feedback).
- **4-hour mini-forecast strip & High/Low on `2x2` Weather tiles:** Upgraded both **Home -> Weather** and **More -> Explore -> Weather** `2x2` tiles with a compact 4-hour forecast strip (time, condition icon, temperature, and rain indicator) plus today's High/Low temperature badge.

### Improved
- **Categorized Customize Right now dialog:** Split **Customize Right now** into **Visible tiles** at the top (freely reorderable with size pickers) and **Hidden & optional tiles** grouped cleanly by category below (**Status & overview**, **Live activity**, and **Alerts, weather & vehicles**).
- **Animated navigation chevrons on view-navigating Right now tiles:** Added the subtle hover-gliding chevron (`>`) to Right now tiles that navigate away to another full view (such as **Indoor climate**, **Security**, **Heating**, and **System**), while keeping popup-opening tiles clean without a chevron.
- **Deduplicated System & Alerts Bento headers:** Suppressed redundant header subtitle text in `1x2`/`2x2` **System** and **Alerts** tiles when semantic breakdown chips are already displayed below.

### Fixed
- **Camera live dot alignment & offline camera status:** Fixed vertical optical alignment of the live indicator dot inside camera pills and thumbnail overlays, counted only online cameras in `live` status (showing `1/2 live` when partially offline), and rendered `mdi:cctv-off` with a muted non-pulsing dot on unavailable cameras instead of a glowing green live dot.

## [v1.7.0-beta04] - 2026-12-25

### Added
- **Four new auto-discovered Right now tiles:** Added **Indoor climate** (`indoor_climate`, `1x1` default with average temperature, humidity, and heating badge) and **Security** (`security_status`, `1x1` default with lock/door/alert status and `2x2` breakdown chips), plus opt-in **Weather** (`weather_now`) and **To-do** (`todo_list`, backed by a shared `todo.get_items` WebSocket preview cache) available in **Customize Right now**.
- **Shared 4-size Bento renderer across all 18 Right now and 10 Explore tiles:** Extracted `src/cards/shared/bento_renderers.js` so every tile in **Home -> Right now** and **More -> Explore** renders a tailored layout across `1x1`, `2x1`, `1x2`, and `2x2` sizes — including live **Camera** snapshot thumbnails (`1x2`/`2x2`), **Blinds** inline Open/Close controls, **Heating** room temperature breakdowns, **Lights** average brightness hairline bars and active room chips, **Electricity** `2x2` sparkline min/max/cheapest-hour axis labels, **Calendar** to-do count badges, **Indoor air** Start fan pills, **Appliances** Stop/Dock pills, **Vehicle** Lock and confirmed Preheat pills, and **System/Alerts** breakdown chips.
- **Native Plus semantic tints & subtle state micro-animations:** Added calm semantic wash gradients (`.bento-tinted`) and GPU-composited state micro-animations — 3-bar sound indicator on playing **Media**, gentle flame breath on active **Heating**/**Climate**, slow spin on active **Fans**, pulsing live dots on ongoing **Now** calendar events and live **Cameras**, charging shimmer on **Vehicles**, and brightness hairline bars on active **Lights** — all strictly respecting `prefers-reduced-motion`.

### Improved
- **Full Explore Bento 2.0 parity:** Enriched all 10 **More -> Explore** routes with shared Bento widgets — adding indoor min–max temperature range on **Sensors**, most recently triggered automation name and relative time on **Automations**, average humidity and active heating room rows on **Climate**, lock/door/camera breakdown chips on **Security**, and live sparkline, inline Play/Pause, and charging telemetry on unpinned **Energy**, **Media**, and **Vehicles** routes.

## [v1.7.0-beta03] - 2026-12-25

### Improved
- **Mobile Home Right now heading & Customize shortcut:** Added the **Right now** section heading with its **Customize** button (`#customize-right-now`) to mobile Home as well as desktop, and removed the redundant **Customize Right now** tile from **More -> Maintenance & tools**.

### Fixed
- **Customize dialog sliding tab indicator:** Fixed `syncSegmentedTabIndicator()` invocation in **Customize Right now** and **Customize Explore** (passing the active button element and previous tab rect) so switching between **Bento** and **Compact** smoothly slides the indicator pill.

## [v1.7.0-beta02] - 2026-12-25

### Added
- **Independent Customize Explore dialog & Explore heading badge:** Separated **Customize Right now** (`#customize-right-now`) and **Customize Explore** (`#customize-explore`) into dedicated per-device dialogs with independent layout styles, tile visibility, ordering, per-tile Bento sizes (`Auto` / `1x1` / `2x1` / `1x2` / `2x2`) on every tile, and scoped reset, and added a **Customize** button badge directly on the **More -> Explore** heading.
- **Multi-player Media 2x2 deck & universal 4-size Bento layouts:** Upgraded the **Right now** `2x2` **Media** card to display up to 2 active players simultaneously with individual Play/Pause toggles (or Previous, Play/Pause, Next, and a bottom playback progress bar when 1 player is active), and added size-aware layouts across all 4 Bento sizes (`1x1`, `2x1`, `1x2`, `2x2`) for every tile in **Right now** and **Explore**.

### Improved
- **Dialog header Reset & Done actions:** Moved **Reset to defaults** and **Done** into the top header across **Customize Right now**, **Customize Explore**, and **Customize navigation** for instant access without scrolling, and expanded the Maintenance & tools **Customize navigation** and **Customize Right now** tiles to full width so titles are never truncated.
- **Responsive Maintenance & tools status pills:** Replaced the horizontally overflowing status pill strip (`Updates`, `Unavailable`, `Backup`, `Repairs`) with a container-responsive grid (4 equal columns on wide containers `>= 440px`, symmetric `2x2` grid on narrower tablet and mobile widths) so no pill is ever clipped or requires horizontal mouse scrolling.
- **Clearer Explore Automations summary:** Updated the live **Automations** tile subtitle to show `"running"` when automations are currently executing and clearer `"ran today"` (`"kørt i dag"`) wording instead of `"today"`.

### Fixed
- **Customize dialog hover ripple & size dropdown:** Fixed `getSegmentedTabsCss()` selector arguments so hovering **Bento** / **Compact** only ripples the hovered button instead of the entire dialog, and fixed `openTopLayerDropdownMenu()` parameters so the per-tile size dropdown opens reliably inside the adaptive dialog.

## [v1.7.0-beta01] - 2026-12-25

### Added
- **Home Right now Bento live widgets & quick scenes:** Upgraded **MJ Quick launcher** into an adaptive multi-size Bento grid (`1x1`, `2x1`, `1x2`, `2x2`) on both desktop and mobile featuring `2x2` active **Media** with artwork and inline Play/Pause/Next buttons, `1x2`/`2x2` **Electricity** with an inline hourly mini-sparkline, `1x2` active **Lights** with active room previews and an inline **All off** pill (collapsing to `1x1` when off), `2x2` **Calendar** showing up to 3 upcoming events, `2x2` active **Vehicle** with live battery progress bar and charging/ETA telemetry, and a compact bottom **Quick scenes** pill strip (explicit `options.home.quick_scenes` with automatic fallback to area-less house scenes).
- **Quick #calendar popup & Home alarm badge:** Added a native `#calendar` popup on **Home** combining the upcoming schedule with **MJ To-do** lists and a **Full view** header shortcut, and auto-discovered visible `alarm_control_panel` entities as a native Home header badge.
- **Full Right now & Explore configurability:** Added optional YAML options (`options.home.badges`, `options.home.right_now`, and `options.more.explore_*`), GUI card editor controls, and a native per-device **Customize Right now** dialog (`#customize-right-now`, stored in `localStorage`) accessible from both the desktop **Right now** heading and **More -> Maintenance & tools** to switch Bento/Compact styles, toggle quick scenes, show/hide tiles, reorder items, pick fixed tile sizes, or reset to defaults.

### Improved
- **More -> Explore Bento grid & live metrics:** Upgraded **Explore** to a curated Bento layout with a `2x2` **Weather** hero (temperature, condition, feels-like/wind/humidity metadata, and alert pill), side-by-side `1x2` **Lights** (with inline **All off** when active) and `1x2` **Climate** cards, a `2x2` **Calendar** agenda with active **To-do** count badge, and live runtime metrics across **Sensors**, **Automations**, and unpinned **Media**, **Energy**, and **Vehicles** routes.

### Fixed
- **Explore Calendar timing & date labels:** Extracted a shared calendar event cache and EN/DA formatter so the **Explore -> Calendar** tile displays exact `Now`, `Today HH:MM`, `Tomorrow HH:MM`, `All day`, and upcoming weekday/date labels instead of only the raw event title.

## [v1.6.1-beta05] - 2026-12-25

### Fixed
- **Weather 7-day forecast expand animation:** Replaced the `grid-template-rows` transition and frame-0 padding jump on **MJ Weather card** with measured Web Animations API height animations, constant inner padding, synchronized collapse/expand timing when switching days, and CSS layout/paint containment on the rain radar container below.

## [v1.6.1-beta04] - 2026-12-25

### Improved
- **Live responsive popup mode switching:** Enabled Home Assistant's native `allow-mode-change` behavior across all adaptive popups (**MJ Popup card**, **Media player popup**, **TV popup**, **MJ Room context card**, and **MJ Navbar card** customizer) so open popups automatically transition between bottom sheets and centered dialogs when resizing the browser window or rotating a tablet across Home Assistant's responsive breakpoint, while guarding close listeners against nested or internal mode-switch events.

## [v1.6.1-beta03] - 2026-12-25

### Fixed
- **TV popup hero stability on tab switch:** Stopped switching between **Sources & apps** and **Remote** tabs from rebuilding the left player stage DOM, eliminating the initial height shift across hero elements after opening the popup.
- **TV elapsed playback time while off:** Prevented stale elapsed playback timestamps from appearing on the **TV popup** status pill when the TV is powered off or inactive.
- **TV popup volume slider while off:** Kept the volume slider available for off Universal Media Player TVs paired with a same-area TV-passthrough soundbar by borrowing live soundbar volume attributes while preserving Universal `volume_set` routing.

## [v1.6.1-beta02] - 2026-12-25

### Improved
- **Responsive tablet vehicle popup layout:** Removed the artificial `560px` side margins inside wide tablet bottom sheets so popups remain full-bleed like native Home Assistant sheets; **MJ Vehicle card** now automatically switches to a horizontal 2-column layout at `>= 600px` (status, battery bar, and telemetry chips on the left; compact 2x2 or right-column quick actions on the right), and vehicle popup control grids expand to 3 columns at `>= 680px`.

## [v1.6.1-beta01] - 2026-12-25

### Improved
- **Vehicles tablet layout:** Arranged **Vehicles** cards into a balanced 2-per-row grid (`columns: 12`) above the full-width Fleet map on tablet screens (pairing a single vehicle 50/50 beside the map on tablet), while keeping mobile stacked 1-per-row and desktop unchanged (2/3 map + 1/3 stacked vehicles).
- **Tablet bottom-sheet popup width:** Centered inner content inside wide tablet bottom sheets for `medium` (`560px`) and `small` (`480px`) popups (including vehicle control popups, **Media**, **Blinds**, and **Energy**) so they match desktop proportions while keeping the native `<ha-bottom-sheet>` chrome and full-width `large` grid popups intact.

## [v1.6.0] - 2026-12-25

### Added
- **Unified Vehicles view & native vehicle control popup:** Redesigned **Vehicles** into a single responsive view (2/3 Fleet map on the left + 1/3 stacked rich vehicle cards on the right on desktop; stacked vehicle cards above the map on mobile) where tapping any vehicle opens a native `#vehicle-<slug>` control popup with strictly visibility-gated Charging, Climate, Security, and Remote sections.
- **TV popup seek scrubber, live elapsed time & desktop keyboard navigation:** Added an interactive progress scrubber and `-15s` / `+15s` seek or remote rewind/fast-forward controls to **TV popup**, replaced the deprecated `Menu` remote button with cross-platform `Settings` (launching `com.android.tv.settings` on Android TV / Sony Bravia), added generic `resolveTvPlaybackProgress()` live elapsed playback timers across **MJ TV card** and **TV popup** (including native streaming apps without total duration), and added desktop keyboard navigation (`Arrow` keys, `Enter`, `Backspace`, `Space`) with D-pad press flashes.
- **Desktop Room Overview filter dropdowns:** Replaced overflowing horizontal filter chip strips inside the narrow desktop Room **Overview** sidebar (**Sensors**, **Devices**, and **Automations**) with a compact 1-line Top-Layer dropdown selector displaying the active filter icon, label, and count while keeping swipeable chips on mobile popups and wide directory views.

### Improved
- **Unified Native Plus motion system & sliding indicators:** Consolidated shared keyframes, 3-tier press scale tokens (`--mj-press-tile`, `--mj-press-pill`, `--mj-press-icon`), skeleton loaders, image fade-in, and expandable panels into `card_styles.js` and `ui_helpers.js`; added smooth sliding active indicator pills to **MJ Navbar card** and all segmented tab bars (**MJ Music**, **MJ Energy price**, **MJ Room context**, **Media player popup**, and **TV popup**); unified **MJ Music card** filter chips to `getFilterChipCss()`; added tactile command pulses on **MJ Cover**, **MJ Vehicle**, **MJ Quick launcher**, and TV Source launches; added `100ms` popover exit animations; and verified `prefers-reduced-motion` compliance across every card.
- **Zero-jank popups & faster views:** Added idle pre-warming for non-camera popups (**Weather**, **Energy**, **Blinds**, and **Vehicles**), removed the heavy Windy radar iframe from the compact `#weather` popup while preserving rendered DOM across reopens, added viewport-prioritized lazy trend-graph loading in **MJ Sensors card**, prefetched Weather locations silently, and grouped single-cover floors into a balanced 2-column grid in `#covers` (`medium` dialog width).
- **Bento Explore, frameless sidebars & full-card hover polish:** Upgraded **More** -> **Explore** with a featured bento Weather card, live subtitles, and deduplicated `Needs attention` / `System status` pills; aligned **Security** desktop `Overview` to frameless styling with 2 cameras per row; extended full-card `<ha-ripple>` hover tint and click-to-open across **MJ TV**, **MJ Media player**, **MJ Vehicle**, and **MJ Cover** cards; and hardened mobile WebView / foldable GPU performance by removing idle blur layers and permanent `will-change` hints.
- **Smart TV soundbar volume routing:** Added `resolveTvVolumeTarget()` and improved `findSameAreaPassthroughVolumeTarget()` so `universal` TV media players keep their explicit user-configured `volume_set` routing while non-universal TVs prefer native hardware soundbars (such as `sonos`) over `music_assistant` wrappers during TV audio passthrough.

### Fixed
- **Header stability, Energy tabs & Room light-theme contrast:** Fixed **MJ Navbar card** top-level header height (`56px`) and atomic subview-to-top-level transitions, fixed **MJ Energy price card** Chart/Timeline sliding tab animation via a persistent shell, and restored crisp Light-theme contrast on **MJ Room context card** segmented tabs.
- **Mini media player flicker, grouping animation & button ripple isolation:** Moved the speaker-grouping drawer into a dedicated portal layer with in-place open/close transitions, cached loaded cover artwork URLs to eliminate cover flicker, and suppressed `.media-pill > ha-ripple` when hovering or pressing inner control buttons.
- **TV popup visual polish & source icons:** Fixed clipped Play/Pause circular button shadows in **TV popup** and **Media player popup**, balanced `Playing · 4:20` status pill spacing, and prevented active TV app icons (such as Netflix) from leaking onto unrelated sources like `Sonos Beam` (now classified under **Inputs** with `mdi:soundbar`).
- **Weather popup scroll jump & empty vehicle headings:** Blurred clicked Weather cards before opening more-info dialogs to prevent scroll jumps on close, and visibility-gated empty vehicle sections when unplugged.

## [v1.6.0-beta10] - 2026-12-25

### Improved
- **Respect Universal Media Player custom volume routing:** Updated `resolveTvVolumeTarget()` so a `universal` TV media player that defines its own `volume_set` always keeps its explicit user-configured volume routing (while still showing the same-area soundbar label beneath the slider), and standard non-universal TVs continue to prefer native hardware soundbars over `music_assistant` wrappers.

### Fixed
- **Mini media player card ripple on inner button taps:** Suppressed `.media-pill > ha-ripple` hover/press overlays when hovering or clicking inner `.media-btn` controls in **MJ Navbar card** so pressing grouping, volume, play/pause, next, or minimize only ripples the pressed button itself.

## [v1.6.0-beta09] - 2026-12-25

### Fixed
- **TV volume control error on Sonos / Music Assistant soundbars:** Updated `findSameAreaPassthroughVolumeTarget()` and added `resolveTvVolumeTarget()` so **MJ TV card**, **TV popup**, and **MJ Navbar card** prefer native hardware soundbar integrations (such as `sonos`) over `music_assistant` wrapper entities during TV audio passthrough, and fall back cleanly to the TV's own `volume_set` (such as a Universal Media Player) instead of sending failing `volume_set` commands to a Music Assistant wrapper.
- **Wrong icons on TV sources (such as Sonos Beam showing Netflix icon):** Fixed `resolveTvAppPresentation()` leaking the currently active TV app's icon onto unrelated source names, and added soundbar/speaker matching (`Sonos`, `Beam`, `Arc`, `Bose`, `Denon`, etc.) under **Inputs** with `mdi:soundbar`.
- **Mini media player cover flicker and asymmetric grouping button animation:** Moved the **MJ Navbar card** speaker-grouping drawer into its own dedicated portal layer (`openGroupDrawerInPlace()` / `dismissGroupDrawerInPlace()`) and cached loaded cover artwork URLs (`LOADED_ARTWORK_URLS`) so toggling the grouping button smoothly transitions green <-> neutral in both directions without rebuilding the mini-player or flickering cover artwork.

### Improved
- **TV Playing + elapsed time pill spacing:** Wrapped status label, separator dot, and elapsed timer in explicit flex spans with clean spacing (`gap: 6px` in **TV popup**, `gap: 5px` in **MJ TV card**) and `tabular-nums` so `Playing · 4:20` has balanced breathing room.

## [v1.6.0-beta08] - 2026-12-25

### Added
- **Desktop Room Overview filter dropdowns:** Replaced overflowing horizontal filter chip strips inside the narrow desktop Room **Overview** sidebar (**Sensors**, **Devices**, and **Automations** tabs) with a compact 1-line Top-Layer dropdown selector displaying the active filter icon, label, and live count while preserving swipeable chip strips on mobile popups and full directory views.
- **Live TV elapsed time for native streaming apps:** Added generic `resolveTvPlaybackProgress()` resolution across `media_player`, `active_child`, and companion `sensor.<object_id>_playback_state` entities so **MJ TV card** and **TV popup** tick live elapsed playback time (such as Netflix or TV 2 Play via ADB MediaSession) even when total media duration is unavailable.
- **Desktop TV popup keyboard navigation:** Added keyboard support (`Arrow` keys for D-pad, `Enter` for OK, `Backspace` for Back, `Space` for Play/Pause) alongside subtle green D-pad press flashes when **TV popup** is open on desktop.

### Improved
- **Unified Native Plus motion language:** Consolidated duplicate local `@keyframes` across **MJ Music card**, **MJ Navbar card**, **Media player popup**, **MJ Vehicle card**, **MJ Quick launcher card**, and **Energy thresholds popover** into shared Material 3 primitives (`getSharedKeyframesCss()` and 3-tier `--mj-press-tile` / `--mj-press-pill` / `--mj-press-icon` tokens), unified **MJ Music card** filter chips to `getFilterChipCss()`, capped list-item stagger to 7 items across Music and TV Sources, added tactile command pulses on **MJ Cover**, **MJ Vehicle**, **MJ Quick launcher**, and TV Source launches, added smooth `100ms` popover exit animations, and refined **MJ Area**, **MJ To-do**, **MJ Weather**, and **MJ Energy price** micro-transitions (all respecting `prefers-reduced-motion`).

### Fixed
- **Clipped Play/Pause button shadow in TV and Media popups:** Changed `.tvp-stage` and `.mp-stage` in shared `getMediaDialogLayoutCss()` to `overflow: visible` with proper bottom padding so the circular Play/Pause button shadow is no longer sliced off at the bottom.

## [v1.6.0-beta07] - 2026-12-25

### Improved
- **Zero-jank Weather popup:** Removed the heavy embedded Windy rain radar iframe from the compact `#weather` popup (keeping full Rain radar on the dedicated **Weather** view) and preserved **MJ Weather card**'s rendered DOM across reopens so the popup opens smoothly every time.
- **Vehicles desktop map proportions:** Added explicit `grid_options.rows` sizing to the 2/3 Fleet map on **Vehicles** so the map height aligns cleanly with the stacked vehicle cards beside it on desktop while staying compact on mobile.
- **Unified TV & Media card source chips & transport icons:** Matched **MJ TV card**'s source dropdown chip background with **MJ Media player card**, switched TV card transport buttons to rewind/fast-forward (`-15s`/`+15s` when seeking is supported), and showed live elapsed playback time on TV popups even when native TV apps do not expose total duration.
- **Climate Explore subtitle:** Replaced abbreviated `avg` / `snit` with full words (`average` / `gennemsnit`) on the **More** -> **Explore** Climate tile.

### Fixed
- **Android TV / Sony Bravia Settings remote button:** Switched the **TV popup** `Settings` remote button on `androidtv_remote` / `androidtv` platforms to launch `com.android.tv.settings` via `remote.turn_on` so Settings opens reliably on Sony Bravia and Google TV devices where `KEYCODE_SETTINGS` is ignored.

## [v1.6.0-beta06] - 2026-12-25

### Added
- **TV popup seek & progress bar:** Added a live interactive progress scrubber (when media duration is available) and `-15s` / `+15s` seek or remote rewind/fast-forward transport controls to **TV popup**, alongside replacing the deprecated `Menu` remote button with a cross-platform `Settings` button (`SETTINGS` on Android TV / Google TV, `Options` on Sony Bravia, `MENU` on webOS, `KEY_MENU` on Samsung).
- **Unified Vehicles view & native vehicle control popup:** Redesigned **Vehicles** into a single responsive page (2/3 Fleet map on the left + 1/3 stacked rich vehicle cards on the right on desktop; stacked vehicle cards above the map on mobile) where tapping any vehicle opens a native `#vehicle-<slug>` control popup with strictly non-empty, visibility-gated Charging, Climate, Security, and Remote sections.

### Improved
- **Compact Blinds popup (`#covers`) layout:** Single-cover areas on the same floor now group cleanly into a balanced 2-column grid showing each room name and blind subtitle directly inside the card, and `640px`–`680px` popups now map to Home Assistant's `medium` dialog width instead of ballooning to `large`.
- **Faster first-load popups:** Added idle pre-warming for heavy non-camera popups (**Weather**, **Energy**, **Blinds**, and **Vehicle** popups) so the very first open animates smoothly without main-thread jank while keeping camera popups strictly on-demand.
- **Bento Explore & cleaner More maintenance hub:** Upgraded **More** -> **Explore** with a featured bento Weather card and live status subtitles on Lights, Climate, Security, and Calendar tiles without ever stretching an odd trailing tile to full width. Matched `Needs attention` heading weight to Home Assistant's native non-bold headings and eliminated duplicate alert badges between `Needs attention` and the `System status` pills / `Batteries` tile below.
- **Uniform frameless sidebars & 2-column Security cameras:** Made the **Security** desktop `Overview` sidebar frameless (`card_surface: false`) to match **Home** -> **Right now**, and arranged Security cameras 2 per row on desktop when multiple cameras are present.
- **Mobile WebView / foldable GPU hardening & design system alignment:** Removed idle `backdrop-filter` blur layers on hidden **MJ Area card** badges, removed permanent `will-change` flags and reduced heavy stacked blur radii in **MJ Navbar card**, debounced foldable resize/sidebar observers, extracted shared `getSeekSliderCss()` into `card_styles.js`, and aligned pill/chip heights (`34px`) across **MJ Energy price**, **MJ Nav tile**, and directory cards.

### Fixed
- **Energy card Chart/Timeline tab animation:** Refactored **MJ Energy price card** to a persistent header and segmented-tab shell (and prevented `ResizeObserver` in `syncSegmentedTabIndicator()` from cancelling active indicator animations) so switching between **Chart** and **Timeline** glides smoothly every time.
- **Room page tabs contrast in Light theme:** Removed the white-on-white background override on **MJ Room context card** tabs so the segmented track and sliding active indicator keep crisp contrast in both Light and Dark themes.
- **Empty vehicle sections when unplugged:** Visibility-gated conditional charging and open-door/window headings so sections like `Charging control` never render empty headings when no entities are visible.

## [v1.6.0-beta05] - 2026-12-22

### Improved
- **Cleaner media card status pill:** Removed the 3-bar playback indicator from the **MJ Media player card** `Playing` badge so media player and TV cards keep identical, clean text status pills while keeping the live playback bars on the floating mini-player in **MJ Navbar card**.

## [v1.6.0-beta04] - 2026-12-22

### Fixed
- **Top header bar height on non-Home top-level views:** Fixed **MJ Navbar card** inserting `#mj-top-level-menu-btn` into `hui-root`'s outer `.header` container instead of inside `.toolbar`, and hid the injected button on desktop when the sidebar is docked so every top-level view (**Home**, **Media**, **Energy**, **Vehicles**, **More**) keeps Home Assistant's exact standard `56px` header height.
- **Music card initial active tab pill alignment:** Added automatic `ResizeObserver` tracking inside `syncSegmentedTabIndicator()` so **MJ Music card**'s active tab pill (`Library`) automatically re-aligns as soon as the container layout settles on initial mount.
- **TV popup first tab switch & Energy card Chart/Timeline animation:** Ensured `syncSegmentedTabIndicator()` measures newly opened dialogs as soon as they gain layout width (so the very first tab click in **TV popup** and **Media player popup** glides immediately) and switched rebuilt-track `fromRect` transitions (**MJ Energy price card** `Chart`/`Timeline` and desktop **Media player popup** tabs) to Web Animations API so they animate reliably after DOM rebuilds.
- **Weather popup and Weather view hero tile height parity:** Unified the top `[Hero | Hourly forecast]` row and hero pill styling across both **Weather popup** and the full **Weather** view so the top-left current-conditions tile keeps identical height, icon size, and typography in both places.

## [v1.6.0-beta03] - 2026-12-22

### Improved
- **Sliding segmented tab pill everywhere:** Extended the smooth sliding active pill indicator to **MJ Music card** (`Library`, `Search`, `Speakers`, `Queue`), desktop **Media player popup** tabs (`Speakers`, `Queue`), and **MJ Energy price card** (`Chart`, `Timeline`).
- **Full-card native hover ripple & click-to-open:** Switched **MJ TV card**, **MJ Media player card**, **MJ Vehicle card** (on overview), and **MJ Cover card** to Home Assistant's native full-card `<ha-ripple>` hover tint in each card's semantic color (automatically suppressing card tint while hovering inner buttons or sliders) and made the entire card area outside controls clickable to open its popup or detail view.
- **Music Search & Queue row highlight:** Added native `<ha-ripple>` hover and press feedback to clickable Search, Library list, and Queue rows in **MJ Music card** (suppressing row tint while hovering row action buttons).

### Fixed
- **Atomic subview-to-top-level header transition:** Replaced manual JS `hidden` toggling of the injected top-level menu button in **MJ Navbar card** with pure CSS `:has()` visibility rules so transitioning between subviews (such as **Climate**) and top-level views (such as **More** or **Home**) swaps atomically without 0-button/2-button title jumps or back-arrow flashes.

## [v1.6.0-beta02] - 2026-12-22

### Improved
- **Sliding active pill in Navbar & segmented tabs:** Added a smooth sliding active indicator pill to **MJ Navbar card** (across desktop top bar, bottom bar, side rails, and mobile bottom bar) as well as segmented tab tracks in **MJ Room context**, **Media player popup**, and **TV popup**.
- **Faster Sensors view trend graphs:** Added viewport-prioritized `IntersectionObserver` lazy mounting and a bounded module-level tile cache in **MJ Sensors card** so visible trend graphs load first without recorder queue contention and revisit loads stay instant.
- **Instant Weather location switching:** Prefetched all discovered weather locations silently into the forecast cache after the primary location loads, eliminating loading skeletons and layout shifts when switching locations.
- **Refined desktop mouse hover effects & uniform Room toolbars:** Removed cropped partial hover rectangles on active **MJ TV**, **MJ Media player**, **MJ Vehicle**, and **MJ Cover** headers (moving calm-TV ripple to the full card and using crisp icon/title hover cues), added subtle desktop chevron nudges (`translateX(2px)`) across navigation and health tiles, subtle cover artwork zoom on **MJ Music** library tiles, bar hover highlights on **MJ Energy price**, and unified `34x34px` search toggles and `8px` filter-strip spacing across Room **Sensors**, **Devices**, **Automations**, and **Batteries**.

### Fixed
- **Weather popup close scroll jump:** Blurred pointer-clicked cards (Moon, Sun, Radar, and metric cards) before opening Home Assistant's native more-info dialog so closing the dialog no longer scrolls the page down when at `scrollTop: 0`.
- **Top-level view back-arrow flash:** Moved `location-changed` and `popstate` header synchronization in **MJ Navbar card** to capture phase and pre-synced header state inside `navigateToDashboardPath()` to prevent a split-second back arrow next to top-level view titles.

## [v1.6.0-beta01] - 2026-12-22

### Improved
- **First-load stability & subtle card mount fade:** Eliminated the 150 ms initial render delay on **MJ Vehicle card**, pre-warmed Home Assistant's `loadCardHelpers()` once at startup across **MJ Room context**, **MJ Sensors**, **MJ To-do**, and **MJ Popup** cards, added realistic-height shimmer skeletons while loading Weather forecasts and To-do lists, stabilized initial **MJ Energy price** chart sizing, added smooth 180 ms artwork and radar image fade-in (instant when cached), and introduced a subtle first-mount opacity fade that automatically skips during back-navigation scroll restoration.
- **Smooth search, filter, tab, and dropdown transitions:** Added smooth `grid-template-rows` expand/collapse transitions for collapsible search bars without DOM rebuilds across **MJ Batteries**, **MJ Devices**, **MJ Automations**, **MJ Sensors**, and **MJ Room context**, crisp filter-switch fades, uniform tab-panel entrance animations across **MJ Energy price**, **MJ Music**, **Media player popup**, and **TV popup**, gentle active icon transitions in **MJ Navbar**, and a fast non-blocking close animation on all Top-Layer dropdown menus.
- **Subtle living status micro-animations:** Added a calm horizontal shimmer along the **MJ Vehicle card** battery bar while actively charging, smooth in-place confirmation glow and check feedback on **MJ Scene card**, gliding external brightness-bar updates and entering status-dot animations on **MJ Area card**, a discreet 3-bar active playback indicator on **MJ Media player card** and the floating mini media player, and smooth active-dot transitions on the **MJ Weather** hourly curve.
- **Unified motion system & accessibility:** Consolidated shared keyframes, skeleton, image-fade, and expandable-panel primitives into `card_styles.js` and `ui_helpers.js`, and ensured every visual card strictly honors `prefers-reduced-motion`.

## [v1.5.0] - 2026-12-22

### Added
- **Desktop top-bar navigation pill (`desktop_position: "top"`):** Added a centered pill navigation bar integrated directly into Home Assistant's top header as the new desktop default—freeing full dashboard width, automatically collapsing to an icon-only pill on narrower windows, shifting smoothly to the bottom dock during Lovelace edit mode (`?edit=1`), and eliminating subview back-arrow flashes on top-level route transitions.
- **Responsive Room context companion (`custom:mj-room-context-card`):** Replaced stacked Environment, Cameras, and Devices blocks on Room views with a frameless 1/3 right-hand tabbed sidebar on desktop (**Sensors**, **Devices**, **Automations**, and on-demand **Cameras**) and a compact top-pill strip opening native `<ha-adaptive-dialog>` bottom sheets on mobile and tablet—complete with genuine Home Assistant `<hui-tile-card>` 24-hour trend-graph tiles, uniform category filter chips and search bars across Sensors, Devices, and Automations (including **Recent** and **Running** filters in room Automations), and lazy camera mounting that protects battery-powered cameras.
- **Streamlined `More` maintenance hub with quiet status pills & native health popups:** Replaced the four heavy **Updates**, **Unavailable**, **Backup**, and **Repairs** cards on **More** with a single calm 36 px native status pill strip (`mode: "system_status_pills"`) that stays neutral when healthy and lights up with semantic dots only when action is needed. **Updates** (`#system-updates`) and **Unavailable** (`#system-unavailable`) now open directly in right-sized native popups from **More** and **Home**, while **Devices** and **Batteries** remain clean full-width views.
- **Weather hourly forecast desktop scroll arrows:** Added pointer-only (`hover: hover` and `pointer: fine`) horizontal scroll arrows on the hourly forecast strip across both the Weather view and `#weather` popup.

### Improved
- **Device-grouped unavailable reporting & wider health grids:** Collapsed multi-entity offline devices (such as an offline camera) into a single device tile linking directly to `/config/devices/device/<id>` in **Needs attention** and **Unavailable** while keeping single-entity and standalone sensors separate, and expanded desktop grids up to 4 columns.
- **Native 12 px sliders & unified design rhythm:** Aligned shared custom sliders with Home Assistant's 12 px corner radius and flat handle, standardized `8 px` tile gaps, `56 px` tile heights, `4 px` heading insets, and `18 px` primary-colored section icons across all cards and views, and moved **MJ Area card** dimmable brightness percentage cleanly above the bottom-right brightness bar.
- **Coherent external audio handling & compact desktop TV layout:** Extended external playback source detection across Bluetooth, AirPlay, Line-in, Spotify Connect, and TV audio, hid the favorite heart button during external playback, and balanced desktop TV proportions on both **Media** and Room views.
- **Weather warning banner polish & per-user language support:** Smooth whole-card ripple and height transitions on expandable weather warnings plus automatic per-user UI language selection for translated warning entities.

### Fixed
- **Room mobile popup header hierarchy:** Set `header-subtitle-position="above"` on room category popups so the smaller room subtitle sits above the bold category title matching native Home Assistant More Info dialogs.
- **Area card brightness bar accuracy:** Matched the bottom brightness bar width to `dimmableAverageBrightnessPercent` so rooms mixing on/off and dimmable lights display consistent percentage and fill width.
- **Music card desktop volume slider & external queue loop:** Prevented bottom volume slider clipping on shorter desktop viewports and stopped repeated `music_assistant.get_queue` requests during external playback or errors.
- **Pill vertical alignment & vehicle charge-limit chevron:** Removed `text-box-trim` vertical shifts on filter chips and badges, animated the charge-limit dropdown chevron smoothly across both `select` and `number` popovers, fixed weather alert attention-pulse re-triggering, and eliminated false "Forecast unavailable" caching after restart.

## [v1.5.0-beta09] - 2026-12-22

### Improved
- **Streamlined `More` maintenance hub with quiet status pills:** Replaced the four heavy **Updates**, **Unavailable**, **Backup**, and **Repairs** cards on **More** with a single calm 36 px native status pill strip (`mode: "system_status_pills"` in **MJ Navigation tile**) that stays quiet when healthy, lights up with semantic status dots only when action is needed, and opens `#system-updates` / `#system-unavailable` directly in native popups—leaving **Maintenance & tools** focused on **Devices**, **Batteries**, **Customize navigation**, and **Home Assistant settings**.
- **Clean dedicated `Devices` and `Batteries` views:** Removed the redundant tabbed System wrapper (`mj-system-tabs-card`) so **Devices** and **Batteries** each open as a clean full-width directory with exact matching top-bar titles and zero duplicated status chrome.
- **Uniform filters and search inside room popups & sidebars:** Added native category filter chips (**All**, **Temperature**, **Humidity**, **Illuminance**, **Air quality**, **Power & energy**, **Status**, **Other**) and a collapsible search bar to **Sensors** inside **MJ Room context card** (both mobile popups and desktop sidebar), and lowered the area-scoped filter/search toolbar threshold in **MJ Devices card** and **MJ Automations card** (`> 4` items or any active sub-filter) for consistent filtering everywhere.

## [v1.5.0-beta08] - 2026-12-21

### Fixed
- **Uniform heading-to-tile & section spacing across all views:** Matched custom section and floor headings (**MJ System health**, **MJ Devices**, **MJ Batteries**, **MJ Automations**, **MJ Sensors**, **MJ Activity**, and shared card styles) 1:1 with Home Assistant's native `hui-heading-card` (`4px` inline inset, `18px` primary-colored icon, `8px` heading-to-tile and tile-to-tile grid gap), added matching bottom section separation below **Needs attention** on **More**, and locked **Explore** tiles in **MJ Navigation tile** to the exact `56px` height and typography of standalone tiles.

## [v1.5.0-beta07] - 2026-12-21

### Improved
- **Redesigned unified System hub (`custom:mj-system-tabs-card` & `system` view):** Replaced the 4-tab layout with a coherent **System** view (always displaying **System** in the header) featuring a compact live status row at the top (**Updates**, **Unavailable**, **Backup**, **Repairs** — 4-up on desktop, 2x2 on tablet/mobile) above a full-width 2-tab **Devices** / **Batteries** catalog.
- **Native Updates & Unavailable popups (`#system-updates`, `#system-unavailable`):** Moved transient **Updates** and **Unavailable** lists into right-sized native `<ha-adaptive-dialog>` popups mounted on **System**, **More**, and **Home**—eliminating empty full-width status pages while allowing 1-tap inspection without leaving the current view.
- **Seamless System tab handoff:** Navigating to **Devices** or **Batteries** from **More**, **Needs attention**, or **Quick actions** opens the unified **System** view straight onto the requested tab.

### Fixed
- **Room mobile popup header hierarchy:** Set `header-subtitle-position="above"` on room category `<ha-adaptive-dialog>` popups in **MJ Room context card** so the smaller room subtitle appears above the bold category title, matching Home Assistant's native More Info dialog.

## [v1.5.0-beta06] - 2026-12-21

### Added
- **Unified tabbed System maintenance view (`custom:mj-system-tabs-card`):** Consolidated **Devices**, **Batteries**, **Updates**, and **Unavailable** into a single frameless tabbed workspace with live status dots—keeping direct deep-link routes (`system_devices`, `system_batteries`, `system_updates`, `system_unavailable`) opening straight onto the requested tab.
- **Mobile & tablet Room top-pills popups:** Replaced the bottom Overview section on phones and tablets (`< 1024px`) with a compact top pill strip (**Sensors**, **Devices**, **Automations**, **Cameras**) that opens each category in a native `<ha-adaptive-dialog>` bottom sheet (unmounting camera streams immediately on close).

### Improved
- **Device-grouped unavailable items & 3–4 column System health grid:** Grouped multi-entity unavailable devices (such as an offline camera) into a single device tile linking directly to `/config/devices/device/<id>` in both **Needs attention** and **Unavailable** while keeping single-entity and device-less sensors standalone, and expanded desktop grids up to 4 columns.
- **Cleaner Room desktop tabs:** Removed numeric count pills from desktop **Overview** tabs so labels (**Sensors**, **Devices**, **Automations**, **Cameras**) breathe cleanly alongside live status dots.

### Fixed
- **Area card brightness bar mismatch:** Aligned the bottom brightness bar width with `dimmableAverageBrightnessPercent` whenever dimmable lights are on so mixed on/off + dimmable rooms (e.g., 22% dimmed) always match the displayed percentage and slider.
- **Navbar active highlight on System views:** Preserved the `/system` match prefix on the **More** route in **MJ Navbar card** so **More** stays highlighted across Devices, Batteries, Updates, and Unavailable views.

## [v1.5.0-beta05] - 2026-12-21

### Improved
- **Room overview Cameras tab & 2-column Sensors grid:** Moved room cameras into an on-demand **Cameras** tab inside **MJ Room context card** that only mounts live streams when explicitly opened (and unmounts them on tab switch or navigation to protect battery-powered cameras), and arranged room sensor trend tiles in a balanced 2-column grid matching left-hand room controls.
- **Uniform Area card brightness percentage:** Placed dimmable lighting brightness percentage cleanly at the bottom-right above the brightness bar on every room card—keeping left-hand climate/status text free of mixed icons and leaving top-right status badges uncluttered.
- **Weather card refresh button spacing:** Added generous vertical spacing in the Weather hero card so the refresh button sits cleanly in the top-right corner clear of the high/low temperature line.

### Fixed
- **Segmented tab count-badge vertical centering:** Scoped `getSegmentedTabsCss()` label rules away from `.tab-count` and `.tab-dot` so tab count badges keep flexbox centering instead of being pushed to the top of the pill.

## [v1.5.0-beta04] - 2026-12-21

### Improved
- **Frameless native Room overview & Home Right now sidebars:** Rebuilt **MJ Room context card** without an outer wrapper box—embedding genuine Home Assistant `<hui-tile-card>` sensor tiles with 24-hour trend graphs, native 14 px typography, and the exact Sensors-view color palette (red temperature, light-blue humidity, purple illuminance, teal air quality, amber power)—and switched the desktop **Home** *Right now* sidebar to the same frameless canvas style for visual consistency.
- **Cleaner room Devices & Automations tabs:** Aligned the **Devices** tab badge count 1:1 with entity-bearing devices shown in **MJ Devices card**, and suppressed empty `0`-count filter chips (`Running 0`, `Off 0`) and redundant single-chip toolbars inside room sidebars.
- **Area card inline brightness percentage:** Displayed dimmable lighting brightness alongside temperature/humidity metrics with a subtle brightness icon on **MJ Area card** whenever dimmable lights are on, preventing any ambiguity with humidity percentages.

### Fixed
- **Pill & count-badge vertical text alignment:** Removed `text-box-trim: trim-both` from shared filter chips, count badges, dropdown badges, and status pills across all cards so labels and numbers sit centered on every browser and operating system.
- **Favorite button hidden on external playback sources:** Hid the Music Assistant favorite heart button across **MJ Music card**, **Media player popup**, and **MJ Media player card** whenever a speaker plays from an external source such as TV audio, Bluetooth, AirPlay, or Line-in.

## [v1.5.0-beta03] - 2026-12-21

### Added
- **Room view tabbed context sidebar (`custom:mj-room-context-card`):** Replaced the stacked right-hand Environment and Devices blocks on Room views with a single native `<ha-card>` featuring segmented tabs (**Sensors**, **Devices**, and **Automations**) with live item counts, attention and running indicator dots, automatic hiding of empty tabs, and zero-jump in-place tab switching.
- **Area-scoped automations support:** Added `area_id` and `embedded` options to **MJ Automations card** (and `embedded` styling to **MJ Devices card**) so room-scoped devices and automations integrate seamlessly inside tabbed sidebars and standalone cards.
- **Weather hourly forecast desktop scroll arrows:** Added subtle pointer-only (`hover: hover` and `pointer: fine`) left/right chevron buttons on the hourly forecast strip in both the Weather view and `#weather` popup, automatically shown or hidden based on scroll position.

### Improved
- **Native slider corner radius & handle fidelity:** Updated shared custom sliders to follow Home Assistant's 12 px `--feature-border-radius` / `--ha-border-radius-lg` token with a crisp flat handle and clean rounded ends across all cards and popups.
- **Unified external audio source queue messaging:** Extended external playback source detection to recognize Bluetooth, AirPlay, Line-in, Spotify Connect, and TV audio consistently across `source`, `media_title`, and `app_name`, displaying coherent source-specific queue notices in both **MJ Music card** and the **Media player popup** even when no track title is reported.
- **Compact desktop TV card proportions:** Balanced the **Media** view so a TV pairs 50/50 alongside a single other player (or takes 1/3 width alongside multiple players / alone), and sized room TV and speaker cards to sit side by side cleanly instead of stretching across 2/3 width on desktop.

### Fixed
- **Music card desktop volume slider clipping:** Made the desktop album cover height-responsive and switched the deck/browser split to natural height sizing with an inner scrolling browser container so the bottom volume slider is never clipped on shorter desktop viewports.
- **Vehicle card charge-limit chevron animation:** Animated the charge-limit dropdown chevron smoothly (`150ms` 180-degree rotation matching all other dropdown triggers) and preserved its open state for both `select` menus and `number` slider popovers.
- **Navbar subview back-arrow flash:** Kept top-level header suppression active on **Home** and synced header state pre-emptively before navigation so Home Assistant's subview back arrow no longer flashes briefly when switching between top-level views.

## [v1.5.0-beta02] - 2026-12-21

### Fixed
- **Desktop top-bar navbar sidebar & window resize tracking:** Observed Home Assistant's `ha-sidebar`, `ha-drawer`, `home-assistant-main`, and `.toolbar` directly (with synchronized animation-frame tracking and in-place coordinate updates instead of rebuilding the portal DOM on every pixel change), measured the actual free corridor between the page title and header action buttons so the pill centers smoothly and switches cleanly to compact mode without ever overlapping, and refined the attention-dot ring on the **More** icon.

## [v1.5.0-beta01] - 2026-12-21

### Added
- **Desktop top-bar navigation pill (`desktop_position: "top"`):** Added a centered pill navigation bar integrated directly into Home Assistant's top header as the new desktop default (removing the double-sidebar conflict with Home Assistant's left menu and freeing full dashboard width). Automatically switches to a compact icon-only pill on narrower desktop windows to avoid overlapping page titles or header actions, shifts cleanly to the bottom dock during Lovelace edit mode (`?edit=1`), and keeps `bottom`, `left`, and `right` fully configurable.

### Improved
- **Music card desktop hero hover:** Confined the desktop hero hover ripple directly to the rounded album artwork cover (with full-cover shadow preservation) instead of a rectangular hover box spanning the entire text and status-pill column, while keeping the cover and title clickable to open player details.

## [v1.4.2-beta03] - 2026-12-21

### Fixed
- **Music card & Media player popup infinite queue reload loop:** Prevented `music_assistant.get_queue` from re-triggering on every Home Assistant state update when a speaker plays an external source (such as TV Audio passthrough on a soundbar) or when a queue request fails, eliminating the continuous preload skeleton flicker. External sources now display the calm external-source notice immediately, and genuine queue errors include a manual **Try again** button.

## [v1.4.2-beta02] - 2026-12-21

### Fixed
- **Weather alert attention pulse re-triggering after viewing:** Used the deduplicated `collectHomeRelevantWeatherAlerts()` summary inside the Weather card when marking `weather_alerts` as seen (and hardened `buildWeatherAlertFingerprint()` and multi-source `registerActiveAttention()`), fixing a bug where overlapping dynamic + Home locations overwrote the seen fingerprint with duplicate warning IDs and caused the yellow warning tile to keep pulsing after clicking through.
- **Dynamic weather "Forecast unavailable" after restart:** Skipped fetching or negatively caching forecasts while a weather entity is `unavailable`/`unknown`, invalidated empty forecast cache entries immediately when the entity's `last_updated` changes, and added a 10-second automatic retry instead of waiting 45–60 seconds.

## [v1.4.2-beta01] - 2026-12-21

### Improved
- **Weather warning banner animation & ripple:** Moved `<ha-ripple>` onto the full expandable alert card with severity-matched ripple tinting (removing the clipped top-half ripple band), eliminated duplicated description preview text so the header icon, title, and first two lines stay rock-solid in place while expanding, and replaced the abrupt padding/preview snap with a smooth height and fade transition in both the Weather view and `#weather` popup.
- **Per-user weather warning language support:** Resolved warning headlines, descriptions, impacts, and instructions in the logged-in user's Home Assistant UI language whenever a warning entity provides per-language `translations` metadata, falling back cleanly to the default warning text otherwise.

## [v1.4.1] - 2026-12-20

### Improved
- **Zero-scroll mobile 3-tab TV & Media player popups:** Redesigned mobile (`< 600px`) bottom-sheet layouts in both the TV popup (`Player` | `Sources` | `Remote`) and Media player popup (`Player` | `Speakers` | `Queue`) with a top segmented tab bar and a permanently pinned bottom volume slider, eliminating outer scrolling on both Android and iOS while keeping the 2-column tablet/desktop layout (`>= 600px`) unchanged.
- **2-column Explore grid on mobile More view:** Kept *Explore* tiles in 2 columns on phones matching *Maintenance & tools* right below (with consistent right-hand chevron arrows on every tile and any trailing odd tile spanning full width).

### Fixed
- **Mobile TV popup empty Sources & Remote panel:** Fixed a flexbox collapse bug that made the TV popup's side panel collapse to 0 px on mobile below the tab bar.
- **Mobile TV popup default tab:** Ensured opening the TV popup from the TV card, active media popup, or mini media player always opens on the **Player** tab on mobile, while tapping the dedicated Remote icon button opens directly on **Remote**.

## [v1.4.1-beta04] - 2026-12-20

### Fixed
- **Mobile TV popup default tab:** Opening the TV popup from the TV card, active media popup, or mini media player now always opens on the **Player** tab on mobile (while tapping the dedicated Remote icon button still opens directly on **Remote**), keeping desktop's right-hand panel defaulting to **Sources & apps**.

## [v1.4.1-beta03] - 2026-12-20

### Fixed
- **Eliminated residual outer scrollbar on mobile TV & Media popups:** Removed duplicate bottom safe-area padding on the popup body and accounted for `env(safe-area-inset-bottom)` in the mobile layout height so the 3-tab bottom sheet fits cleanly with zero outer scroll on both Android and iOS.
- **Consistent chevron arrows on all Explore tiles:** Restored the right-hand chevron indicator on every 2-column *Explore* tile on mobile so all *Explore* tiles match *Weather* and *Maintenance & tools* identically.

## [v1.4.1-beta02] - 2026-12-20

### Improved
- **Zero-scroll mobile 3-tab TV & Media player popups:** Redesigned mobile (`< 600px`) bottom-sheet layouts in both the TV popup (`Player` | `Sources` | `Remote`) and Media player popup (`Player` | `Speakers` | `Queue`) with a top segmented tab bar and a permanently pinned bottom volume slider, eliminating outer scrolling while keeping the 2-column tablet/desktop layout (`>= 600px`) completely unchanged.
- **2-column Explore grid on mobile More view:** Removed the 520px single-column collapse on `hidden_nav_grid` in `mj-nav-tile-card` so *Explore* tiles render cleanly in 2 columns on phones matching *Maintenance & tools* right below (with any trailing odd tile spanning full width).

## [v1.4.1-beta01] - 2026-12-20

### Fixed
- **Mobile TV popup empty Sources & Remote panel:** Scoped `flex: 1 1 0` height locking on `.tvp-panel`, `.tvp-sources-stage`, and `.sources-list` strictly to `@container (min-width: 600px)` so the side panel renders at full natural height on mobile bottom sheets instead of collapsing to 0 px below the tab bar.

## [v1.4.0] - 2026-12-20

### Added
- **Anchored Top-Layer popover for Energy price thresholds:** Replaced the inline threshold stepper panel on the Energy price card with an anchored Top-Layer popover (matching the Vehicle card's charge-limit slider popover) featuring semantic-colored 36px axis-locked native sliders with fractional step support and fine-step minus/plus buttons—with no dimmed backdrop so the chart and dotted threshold lines update live in view.
- **Cached TV sources & 1-tap wake-and-launch when TV is off:** Cached each TV's discovered **Sources & apps** catalog locally so apps and HDMI inputs remain available in the TV popup even when the TV is powered off and clears `source_list`. Tapping any app or input while the TV is off automatically turns the TV on and launches it once awake, while the **Remote** tab and a clear **Turn on** button stay accessible when a remote entity is linked.

### Improved
- **Calm TV-audio passthrough mode on soundbars & balanced room Media layout:** When a soundbar or speaker plays TV audio passthrough alongside an active TV in the same room, the Media player card now collapses into a calm single-row `TV audio` card (with a compact TV/volume chip and 1-tap popup access) instead of duplicating the TV's controls and volume slider. Room views now place TVs first with full-width single/odd spans and balanced 2-column speaker rows underneath to eliminate mixed-height grid gaps.
- **Balanced Media view TV & Other players layout:** Expanded the TV card to full width on mobile and tablet/foldable (`<= 1023px`) matching Room views and the Music card above it, while pairing TV (2/3 left) and Other players (1/3 right) side by side on wide desktop monitors (`>= 1024px`).

### Fixed
- **Mobile More view overlapping Explore tiles:** Returned `rows: "auto"` for `hidden_nav_grid` in `mj-nav-tile-card` and `More` view so Home Assistant's Sections grid allocates the full height of the Explore list on mobile instead of locking it to 1 row and rendering *Needs attention* and *Maintenance & tools* on top of it.
- **TV popup tab switch color flash:** Suppressed lingering `<ha-ripple>` overlays and background fade transitions on newly active segmented tabs so switching between `Sources & apps` and `Remote` snaps cleanly into the dark active pill identically to the Media player popup.

## [v1.4.0-beta03] - 2026-12-20

### Improved
- **Balanced Media view TV & Other players layout:** Expanded the TV card to full width on mobile and tablet/foldable (`<= 1023px`) matching Room views and the Music card above it, while pairing TV (2/3 left) and Other players (1/3 right) side by side on wide desktop monitors (`>= 1024px`) with zero empty gap.

### Fixed
- **TV popup tab switch color flash:** Suppressed lingering `<ha-ripple>` overlays and background fade transitions on newly active segmented tabs in `getSegmentedTabsCss()` so switching between `Sources & apps` and `Remote` snaps cleanly into the dark active pill identically to the Media player popup.

## [v1.4.0-beta02] - 2026-12-20

### Improved
- **Consistent anchored Top-Layer popover for Energy price thresholds:** Switched the Energy price thresholds adjuster from a full modal dialog to an anchored Top-Layer popover (matching the Vehicle card's charge-limit slider popover and Top-Layer dropdowns) with no dimmed backdrop so the electricity price chart and dotted threshold lines update live in view while sliding.

### Fixed
- **Energy price thresholds button not opening:** Fixed a click-handler error in `mj-energy-price-card` when resolving the active language and wired clean trigger toggling and live state sync.

## [v1.4.0-beta01] - 2026-12-20

### Added
- **Native Energy price thresholds slider popup:** Replaced the cramped inline threshold stepper panel on `mj-energy-price-card` with a native Home Assistant `<ha-adaptive-dialog>` popup (bottom sheet on mobile/tablet, centered dialog on desktop) featuring a live Cheap / Normal / Expensive color-spectrum preview bar, semantic-colored 42px axis-locked native sliders with fractional step support, and fine-step minus/plus buttons with zero label overlap.

### Improved
- **Calm TV-audio passthrough mode on soundbars & balanced room Media layout:** When a soundbar or speaker plays TV audio passthrough alongside an active TV in the same room, `mj-media-player-card` now collapses into a calm single-row `TV audio` card (with a compact TV/volume chip and 1-tap popup access) instead of duplicating the TV's controls and volume slider. Room views now place TVs first with full-width single/odd spans and balanced 2-column speaker rows underneath to eliminate mixed-height grid gaps.

## [v1.3.0] - 2026-12-20

### Added
- **First-party TV controller card & unified TV popup:** Added a dedicated state-aware TV card (`custom:mj-tv-card`) for all TV media players across the Media view, Room views, and the active media popup, paired with a unified 2-column native popup featuring a circular tactile D-pad remote, **Sources & apps** browser (`All`, `Apps`, `Inputs`), recognizable streaming/input brand icons, 42px axis-locked volume slider with passthrough soundbar/AVR inheritance, and flexible automatic or manual (`options.media.tv_remotes`) remote linking.
- **Unified More & System hub:** Merged the System overview directly into the More view in a balanced 2-column layout (*Explore* on the left, conditional *Needs attention* and *Maintenance & tools* on the right), with support for user-defined extra tiles (`options.more.extra_links`) and a dynamic zero-duplicate *Explore* grid that automatically hides pinned navbar routes and surfaces unpinned ones live.
- **Mini media player switcher dropdown:** Turned the active-player counter badge (`1/2`) on the floating mini media player into a clickable button opening a Top-Layer switcher menu above the player listing all active players with icon, name, and current track or app.
- **Standardized MJ Native UI Design System:** Introduced shared native Home Assistant primitives across all custom cards and popups for `<ha-ripple>` hover/press state layers, motion tokens, dropdown triggers and Top-Layer menus, optically centered filter chips, native sliders, circular icon buttons, segmented tabs, and desktop mouse drag-to-scroll on Weather strips.

### Improved
- **Live top-level vs. subview navigation headers:** Active navbar shortcuts now automatically behave as true top-level views (showing Home Assistant's native sidebar button without a redundant back arrow), while all subviews dynamically return to the exact previous dashboard view via Home Assistant's top-left back arrow.
- **Native Home Assistant visual polish & consistency:** Upgraded *Customize navigation* to Home Assistant's native `<ha-adaptive-dialog>`, moved Power and Favorite actions into passive borderless popup headers with native area-above-title ordering, aligned TV and Media player cards to the same unified green media accent and button styling, made the Weather popup rain radar more compact with native 2-line metric tiles, tightened mobile mini media player typography, aligned Security cameras to full-width rows, matched Scene card height to native light tiles, and added full-height mobile bottom-sheet popups.
- **Non-blocking dropdowns & To-do counts:** Clicking outside any Top-Layer dropdown menu now closes the menu while letting the target click execute immediately, with native typography (zero clipped descenders) and active item counts shown on every To-do list option.
- **Vehicle card ETA pill readability:** Switched the active navigation ETA pill on vehicle cards from low-contrast indigo to high-contrast sky-blue info styling so arrival time and remaining distance are clearly legible in both Dark and Light mode.

### Fixed
- **Scene card instant palette loading and flash prevention:** Fixed a lifecycle race condition where scene cards waited for a later Home Assistant state update before loading cached colors or fetching scene configs, and stopped borrowing live room light colors while loading. Cached scenes now paint their true colors immediately on frame 0 with silent background refresh, while cold-cache loads show a clean neutral surface until real colors arrive.
- **Vehicle card charge-limit pill toggle:** Fixed tapping an already-open charge-limit pill closing and immediately reopening its popover; tapping the active pill now cleanly toggles it closed while tapping another limit pill switches directly to it.
- **TV card & popup reliability:** Fixed a configuration error when paired with same-area passthrough soundbars, fixed source dropdown/icon leakage and volume slider rendering, and locked the popup side-panel height so switching tabs or filtering sources never stretches rows or triggers outer scroll jumps.
- **Mini media player stability:** Fixed the `1/2` switcher dropdown mounting inside the visible navbar portal, kept the minimize button hidden on touch devices without a mouse/trackpad, prevented stale state flashes on view switches, and stopped re-animating the pill when switching views.
- **Energy price card `Best` label alignment:** Centered the `Best` badge directly above 1-hour edge slots across the full chart header lane.

## [v1.3.0-beta11] - 2026-12-20

### Fixed
- **Vehicle card charge-limit pill toggle:** Fixed tapping an already-open charge-limit pill closing and immediately reopening its popover; tapping the active pill now cleanly toggles it closed (even after live state re-renders), while tapping another limit pill switches directly to it.

## [v1.3.0-beta10] - 2026-12-20

### Improved
- **Vehicle card ETA pill readability:** Switched the active navigation ETA pill on vehicle cards from low-contrast indigo to high-contrast sky-blue info styling so arrival time and remaining distance are clearly legible in both Dark and Light mode.

### Fixed
- **Scene card instant palette loading and flash prevention:** Fixed a lifecycle timing issue where scene cards waited for a subsequent Home Assistant state update before reading cached scene colors or fetching scene configurations, and stopped borrowing current live room light colors while loading. Cached scenes now paint their true colors on frame 0 with silent background refresh, while cold-cache loads display a clean neutral surface until the real scene colors arrive.

## [v1.3.0-beta09] - 2026-12-20

### Improved
- **Live top-level vs. subview navigation headers:** Active navbar views (*Home*, *More*, and whichever 1–4 shortcuts are pinned in *Customize navigation*) now automatically act as true top-level views—displaying Home Assistant's native sidebar menu button (`≡` on mobile, clean title on desktop) with no redundant back arrow and resetting the navigation history stack—without enabling Home Assistant's native top tab bar. Changing shortcuts in *Customize navigation* updates both the header mode and *Explore* tiles live with zero reload.
- **Zero-duplicate dynamic Explore grid on More:** All *Explore* pages (*Lights*, *Climate*, *Security*, *Sensors*, *Calendar*, *Automations*, *Weather* with live condition/temperature/alerts, *Media*, *Energy*, *Vehicles*, plus `options.more.extra_links`) now dynamically hide whichever routes are currently pinned to the navbar and immediately surface unpinned routes while keeping odd counts visually balanced.
- **Mini media player `1/2` dropdown opens above the player:** Added explicit `placement: "top"` and `anchorElement` support to `openTopLayerDropdownMenu()` so the active-player switcher menu always opens cleanly above the mini media player pill.

## [v1.3.0-beta08] - 2026-12-20

### Improved
- **Balanced 1 + 1 More hub on foldable, tablet, and desktop:** Switched the merged More view to `max_columns: 2` with two equal `column_span: 1` columns (*Explore* on the left, *Needs attention* + *Maintenance & tools* on the right) so foldables and tablets render symmetrically with full-width readable tiles and zero empty right-hand gap.
- **Spacious mobile mini media player title:** Compacted artwork, button sizes, and gaps below `480px` width in `mj-navbar-card.js` so track titles remain readable even when multiple players and controls are active.
- **1:1 TV and Media player card button & source colors:** Matched `mj-tv-card` source dropdown icon color and soft-green Play/Pause button styling identically to `mj-media-player-card`.

### Fixed
- **Mini media player `1/2` switcher dropdown not opening:** Mounted the Top-Layer dropdown inside the visible navbar portal shadow root (`mountContainer: this.shadowRoot`) instead of the hidden host card so clicking `1/2` opens the player picker immediately.
- **Mini media player minimize button showing on touch devices:** Fixed CSS specificity so `.media-btn.media-btn-minimize` stays hidden by default and only appears when a real mouse or touchpad is connected (`@media (hover: hover) and (pointer: fine)` in desktop mode).

## [v1.3.0-beta07] - 2026-12-20

### Added
- **Unified More & System hub (2/3 + 1/3 desktop layout):** Merged the System overview directly into the More view so maintenance tools (*Devices*, *Batteries*, *Updates*, *Unavailable*, *Backup*, *Repairs*, *Customize navigation*, and *Home Assistant settings*) live in the right 1/3 sidebar alongside a conditional top *Needs attention* card (`hide_when_healthy: true`), while *Explore* navigation occupies the left 2/3 column.
- **Extensible `options.more.extra_links` and automatic hidden-navbar links:** Added support for user-defined extra navigation tiles via `options.more.extra_links` and a reactive `hidden_nav_grid` mode in `mj-nav-tile-card.js` that automatically surfaces primary navbar routes (*Media*, *Energy*, *Vehicles*) under *Explore* whenever the user removes them in *Customize navigation*.
- **Desktop mini media player switcher dropdown:** Turned the `1/2` active-player badge on `mj-navbar-card` into a clickable button opening a Top-Layer dropdown listing all currently playing media players (with icon, player name, and active track/app) so desktop mouse users can switch players in one click.

### Fixed
- **Reliable dynamic subview back-arrow navigation:** Attached a capture-phase click handler on `hui-root`'s `<ha-icon-button-arrow-prev>` backed by `NavbarPortalManager.routeHistory` so clicking Home Assistant's top-left back arrow reliably returns to the actual previous dashboard view (e.g. `More -> Sensors -> Back` returns to `More`).
- **Mini media player minimize button hidden on mobile/tablet views:** Removed the `@media (any-hover: hover)` fallback on `.media-btn-minimize` so the minimize button only appears in desktop mode (`.media-pill.media-desktop`), never on mobile/tablet layouts where swipe-down handles minimizing.

## [v1.3.0-beta06] - 2026-12-20

### Added
- **Shared 2-column media/TV dialog layout (`getMediaDialogLayoutCss`):** Extracted the responsive 2-column dialog shell, header actions, locked side-panel height, and segmented tabs into `card_styles.js` so `media_player_popup.js` and `tv_remote_popup.js` share identical geometry, scroll behavior, and animations.

### Improved
- **Clean popup headers for Power and Favorite:** Moved Power (on both TV and Media player popups) and Favorite/Heart (on Media player popup) into `slot="headerActionItems"` as passive borderless native header icon buttons, removed the redundant Remote button above the TV artwork, and eliminated floating buttons over artwork covers.
- **Native `<ha-adaptive-dialog>` for Customize navigation:** Upgraded the Customize navigation modal in `mj-navbar-card.js` to Home Assistant's native `<ha-adaptive-dialog>` with smooth native open/close animations (modal on desktop, draggable bottom sheet on mobile/tablet), native `<ha-ripple>` icon buttons, and a passive borderless Reset button (`mdi:restore`) in the dialog header.
- **Compact Weather popup rain radar & native HA metric tiles:** Constrained the Rain radar frame height inside the compact Weather popup (`220px`) so the whole dialog fits comfortably without excessive vertical dominance, and redesigned Weather metric tiles (UV, Wind, Humidity, Rain, etc.) to match native Home Assistant 2-line tiles (`56px` height, `36px` icon circle, `14px`/`12px` typography).

### Fixed
- **TV popup outer scroll jump and stretched filtered source rows:** Locked the desktop/tablet side-panel height so switching between `Sources & apps` and `Remote` never shifts the player column or creates an outer popup scrollbar, and switched `.sources-list` to fixed-height (`46px`) flex rows so filtering (`Apps` / `Inputs`) never stretches items vertically.
- **Dynamic subview back-arrow navigation:** Updated `navigateToDashboardPath()` to push non-null Home Assistant history state objects (`{ root: false }`) and added dynamic in-dashboard route history tracking in `mj-navbar-card.js` to keep each subview's `back_path` synced to the actual previous view (e.g. `More -> System -> Back` returns to `More`).

## [v1.3.0-beta05] - 2026-12-20

### Improved
- **Unified 2-column TV popup matching Media player popup:** Rebuilt `tv_remote_popup.js` into the exact same responsive 2-column architecture as `media_player_popup.js` (left column: TV artwork/brand icon, title, live status badge, quick Remote and Power stage buttons, transport controls, and 42px volume slider with passthrough soundbar inheritance; right column: framed panel with `Sources & apps` and `Remote` tabs). Opening any TV entity from `mj-tv-card`, `#active-media`, or the floating mini media player now routes directly to this unified TV popup, with a 1-tap Remote shortcut available both on the card and inside the popup.
- **Unified green media accent across all TV and audio controls:** Aligned `mj-tv-card` and `tv_remote_popup.js` to the same green media accent (`--green-color` / `#4caf50`) used by `mj-music-card`, `mj-media-player-card`, `media_player_popup.js`, and the mini media player.
- **Dynamic back-arrow navigation on all subviews:** Removed hardcoded static `back_path` values across all subviews so Home Assistant's top-left back arrow natively uses `history.back()` and always returns to the exact page you came from.

## [v1.3.0-beta04] - 2026-12-20

### Added
- **Desktop mouse drag-to-scroll on Weather forecast (`attachMouseDragScroll`):** Added a reusable desktop mouse click-and-drag horizontal scrolling helper in `ui_helpers.js` and enabled it on `mj-weather-card` hourly forecast and location strips with `grab`/`grabbing` cursors and click-guard protection.

### Improved
- **Native Home Assistant dropdown typography & descender fix:** Upgraded `openTopLayerDropdownMenu()` and `getDropdownTriggerCss()` to Home Assistant's native typography tokens (`14px` / `400`, selected `500`, `line-height: 1.35`) and removed `text-box-trim` clipping on truncated labels so letters like `g`, `p`, and `y` never get cut off.
- **Native popup header ordering (`header-subtitle-position="above"`):** Aligned `media_player_popup.js` and `tv_remote_popup.js` headers with Home Assistant's native entity more-info dialog so the area subtitle sits above the entity title.
- **Streamlined TV card and TV Remote popup:** Removed the nested inner card box from `mj-tv-card` to match `mj-media-player-card`'s clean single-surface look, moved the Remote trigger to a header icon button next to Power, removed the redundant Stop button so transport and Source stay on one line, stripped redundant area prefixes in Room views (e.g. `Living room TV` -> `TV`), and redesigned `tv_remote_popup.js` with passive borderless header actions, centered tab text, and clean divider-free volume spacing.
- **Security view desktop camera layout:** Placed each camera in the Security view on its own full row (`columns: "full"`) within the left 2/3 desktop column while keeping Overview in the right 1/3 sidebar.
- **Scene card height alignment:** Matched `mj-scene-card` height (`rows: 2`, `height: 100%`) to native light tiles so scenes and lights sit flush in Room grids.
- **Consistent pointer cursor and native `<ha-ripple>` hover audit:** Added missing `cursor: pointer` and `<ha-ripple>` feedback to clickable headers, artwork surfaces, queue rows, and buttons across `mj-media-player-card`, `mj-music-card`, `mj-tv-card`, `mj-vehicle-card`, `mj-weather-card`, `mj-navbar-card`, and `media_player_popup.js`.

### Fixed
- **Energy price card `Best` label offset on 1-hour edge slots:** Centered the `Best` badge directly above the highlight cap across the full SVG header lane so 1-hour slots near the left or right chart edge no longer shift off-center.
- **Mini media player stale flash on view navigation:** Always read live `hass` from Home Assistant's root element when mounting/reconnecting cached dashboard views in `mj-navbar-card` and render route changes immediately without waiting for the 300ms throttle timer.

## [v1.3.0-beta03] - 2026-12-20

### Added
- **Complete MJ Native UI Design System (`card_styles.js`):** Expanded shared primitives with unified motion tokens (`getMotionTokensCss`), shared keyframe animations (`getSharedKeyframesCss` for spin, heart-pop, attention ring, indeterminate bar, and fade-slide-in), interactive tile surfaces (`getInteractiveTileCss`), circular icon buttons (`getIconButtonCss`), dialog header actions (`getDialogHeaderActionCss`), segmented tabs (`getSegmentedTabsCss`), and unified filter chip markup (`renderFilterChipHtml`).

### Improved
- **Consistent native `<ha-ripple>` hover across every card, pill, and popup:** Rolled out the shared MJ Native UI Design System across all remaining cards and popups—including Batteries, Devices, Automations, Sensors, Activity, Weather (location pills, Forecast/Radar toggle, hourly pills, daily rows, and refresh button), Energy price (KPI tiles, period/chart/duration/threshold controls), Covers, Media player, Music, Vehicle, Popups, and Navigation bar—replacing ad-hoc `:hover` lift/border/opacity tweaks with Home Assistant's native `<ha-ripple>` state-layer tint and unified micro-animations.
- **Unified media player controls:** Aligned `mj-media-player-card` source selector triggers, sliders, icon buttons, and favorite animations with the shared design system primitives.

### Fixed
- **TV card Configuration error with passthrough soundbars:** Fixed a runtime crash in `mj-tv-card` and `tv_remote_popup.js` where `findSameAreaPassthroughVolumeTarget` returned a string entity ID that was read as an object, causing a Configuration error whenever a TV was active or idle in the same area as a passthrough soundbar or receiver.

## [v1.3.0-beta02] - 2026-12-20

### Added
- **Dedicated native TV remote & sources popup:** Tapping **Remote** on any TV card now opens a native `<ha-adaptive-dialog>` popup (bottom sheet on mobile/tablet, centered dialog on desktop) with a tactile circular D-pad featuring round directional buttons, `Back`/`Home`/`Menu` navigation, transport controls, a pinned 42px native volume slider, and a **Sources & apps** tab.
- **Standardized shared UI primitives:** Introduced reusable native Home Assistant primitives in `card_styles.js` and `ui_helpers.js` for `<ha-ripple>` hover/press state layers, dropdown trigger pills, optically centered filter chips, and native volume sliders so all cards share identical styling and interaction behavior.
- **TV brand icons for popular streaming services and inputs:** Added recognizable brand icons and badges for Netflix, YouTube, Disney+, Prime Video, Max, Apple TV, Spotify, Plex, Kodi, Twitch, DRTV, TV 2 Play, Viaplay, SkyShowtime, Discovery+, Steam, Chromecast, HDMI, Soundbar/Lydsystem, Game/Spil, and AV inputs.

### Improved
- **Native Home Assistant hover across all cards and tiles:** Replaced custom lift, border-darken, and drop-shadow hover effects on Area cards, Right now tiles, Navigation tiles, Scene cards, System health tiles, Weather cards, and TV controls with Home Assistant's native `<ha-ripple>` state-layer tint.
- **Revamped compact TV card:** Aligned `mj-tv-card` visually with `mj-music-card` using an inset rounded hero box, treated `idle` as an active awake TV state (showing **Turn off** instead of **Turn on**), and aligned desktop width to 1/3 (`columns: 12`).
- **Non-blocking Top-Layer dropdowns and To-do list counts:** Clicking outside any dropdown menu (such as on navigation items or other cards) now closes the menu while letting the click execute immediately. Aligned `mj-todo-card` trigger styling and typography with Home Assistant and displayed active item count badges on every list option in the dropdown.
- **Desktop Media view proportions:** Limited single non-TV players under **Other players** to 1/3 width (`columns: 12`) on desktop instead of stretching across the full viewport.

### Fixed
- **TV card volume slider, source dropdown, and icon leakage:** Fixed invisible TV volume slider styling and misplaced handle markup, fixed the non-functional hero source dropdown, and stopped the currently active TV app's icon from overriding unrelated sources in `source_list`.
- **Filter pill text alignment:** Optically centered text labels and numeric count badges on the same vertical centerline across filter chips.
- **Mini media player re-animating on view switches:** Prevented `mj-navbar-card` from tearing down and replaying the pop-in animation when switching between lazy views inside the same dashboard.

## [v1.3.0-beta01] - 2026-12-20

### Added
- **First-party TV controller card (`custom:mj-tv-card`):** Added a state-aware TV card designed as the visual counterpart to `custom:mj-music-card` for all `media_player.*` entities with `device_class: tv`, deployed consistently across the Media view (dedicated full-width TV section with multi-TV switcher pills), Room views, and the `#active-media` popup.
- **Expandable tactile D-pad remote & Sources/Apps browser:** Starts calm when off and clean when active (artwork/app icon, source dropdown, transport controls, and 42px axis-locked volume slider with automatic passthrough soundbar/AVR volume inheritance). Tapping **Remote** expands a 2-column desktop/tablet deck (stacked on mobile) with a circular tactile D-pad (`Up`, `Down`, `Left`, `Right`, `OK`), navigation buttons (`Back`, `Home`, `Menu`), and a categorized **Sources & apps** browser (`All`, `Apps`, `Inputs`) matching `mj-music-card`.
- **Flexible TV remote linking (`options.media.tv_remotes`):** Automatically discovers matching `remote.*` entities via device hierarchy, Universal Media Player `active_child`, or same-area TV remote platforms (`androidtv_remote`, `apple_tv`, `braviatv`, `webostv`, `samsungtv`, `roku`, `philips_js`), and supports explicit manual linking via `options.media.tv_remotes` (or `remote_entity` / `remotes` on standalone cards).

## [v1.2.1-beta01] - 2026-12-20

### Improved
- **Cleaner Security view sidebar:** Removed the duplicate inline `Doors, locks & safety` tile block below Overview on Security when popups are enabled, since `Doors & safety` now opens its unified Floor -> Area popup (`#security-perimeter`), matching `Indoor activity` and `Outdoor activity`.
- **Full-height mobile bottom-sheet popups:** Set `--ha-bottom-sheet-height` on `mj-popup-card` so mobile bottom sheets consistently open at full available sheet height without jumping up and down when toggling filters (such as `Active` vs `All`) or searching.
- **Consistent pill filters on Security activity cards:** Replaced the full-width segmented toggle in `mj-activity-card` with the same rounded `.filter-chip` pills and inline counts used across `mj-devices-card`, `mj-batteries-card`, `mj-sensors-card`, and `mj-automations-card`.

## [v1.2.0] - 2026-12-20

### Added
- **Per-device customizable navigation bar:** Customize the bottom/side navigation bar directly in the dashboard via **More -> Customize navigation** (or by holding the More button). Home and More stay pinned while each device picks and reorders up to 4 shortcuts saved locally in `localStorage`.
- **Per-language display-name localization (`options.localization`):** Localize English floor, area, entity, device, and sensor names per active Home Assistant user language via language-grouped blocks (`localization.da.{floors,areas,entities,devices,terms}`), per-entry `{ da, en }` maps, or built-in Danish vocabulary (`translate_common_terms: true`) without renaming entities in Home Assistant. Covers floors, areas, rooms, entity tiles, covers, media players, cameras, and Security activity cards.
- **First-party To-do list wrapper (`custom:mj-todo-card`):** Wraps Home Assistant's native `todo-list` card beneath a Top-Layer list switcher dropdown so full native item editing, due dates, and drag-and-drop reordering work seamlessly alongside Calendar on desktop (`2 + 1`) and full-width on tablets and phones.
- **Direct Vehicle charge-limit controls:** Added a compact charge-limit badge on `mj-vehicle-card` opening a Top-Layer popover with 3 vehicle-aware quick presets (Tesla, Renault, and generic EVs), an axis-locked native slider, and a `Custom / More info` shortcut, plus dynamic Charge/Wake/Trunk/Defrost/Frunk buttons.
- **Weather rain forecast, live radar, and manual refresh:** Added a persistent hybrid rain map on both the Weather view and `#weather` popup (auto-discovered native radar camera/image entities or Windy ECMWF forward-looking rain `Forecast` with 1-tap `Radar` toggle), automatic 60-second live refresh for Sun/Moon/alerts/forecasts, and auto-discovered Dynamic Weather manual refresh buttons.
- **Unified Floor -> Area Security popups (`custom:mj-activity-card`):** Added a dedicated `Outdoor activity` overview tile and `#security-outdoor` popup alongside `#security-activity` and `#security-perimeter`, with `Active` / `All` filtering and native Floor -> Area grouping while excluding outdoor floors/areas and camera sensors from Indoor activity.
- **Music Assistant per-user library & private playlist scoping:** Passes the active Home Assistant user's `username` to `music_assistant.get_library` and `music_assistant.search` when supported (with per-user cache isolation and graceful fallback) so private playlists appear automatically.
- **Inline Energy price thresholds:** Added a collapsible `Price thresholds` stepper panel directly inside `mj-energy-price-card` so Low, Medium, and High thresholds can be adjusted in-place.
- **Vehicle climate 10-minute zone dwell filter:** Home overview only shows active vehicle climate after a vehicle stays in a zone for at least 10 minutes (`options.home.vehicle_climate_min_zone_minutes`), hiding driving climate and clearing immediately on zone change.
- **Mouse minimize button on the mini media player:** Added a compact 1-click minimize button on mouse-equipped desktop and tablet devices.

### Improved
- **Balanced 2 + 1 desktop layouts across the entire dashboard:** Upgraded Home, Room, Weather, Energy, Security, Calendar, System, More, Updates, and Unavailable views to a cohesive 3-column desktop canvas, moving Home's "Right now" status into a whisper-subtle smart 2-column sidebar, pairing Room controls (left) with sensors/cameras/devices (right), and widening `#room-devices` into a multi-column grid.
- **Responsive 1:1 Energy price chart & unified surfaces:** Replaced stretched SVG scaling with `ResizeObserver`-driven 1:1 coordinate rendering, aligned internal Energy card surfaces with the dashboard palette, removed duplicate sidebar cards, and aligned mobile Chart/Timeline/Thresholds controls cleanly.
- **Unified camera, cover, and climate consistency:** Standardized integrated camera cards (heading, AI badges, Pre-siren, and live feed) across Room, Security, and `#cameras` popup, standardized 2-row roller blind cards (`mj-cover-card`) and climate cards across all views, aligned popup header "Full view" shortcuts to passive grey icon buttons, and removed redundant page headings.
- **Smooth Music card loading and desktop proportions:** Added shimmer skeletons, locked artwork geometry with fade-in reveals, widened the desktop player hero with in-flow action buttons, added hover tooltips, and widened the tablet 2-player layout to full width.
- **100% native Home Assistant visual fidelity and touch feel:** Standardized sliders (`42px` / `36px`), tile heights (`56px`), typography, theme tokens, smooth axis-locked touch sliding across every slider, low-battery filter handoff from Home/System tiles, device/area context on single-item Home tiles, and native `history.back()` navigation on multi-entry views.

### Fixed
- **Home "Right now" flash/unfold on track updates:** Kept a persistent `<ha-card>` shell on `mj-quick-launcher-card` and locked dynamic tile widths by kind so track changes never flash or jump height.
- **Active media popup Pause button and Cast error:** Added live `visibility` and `only_active_states` filtering to `mj-popup-card` header buttons so `Pause` hides when all players are paused and never sends pause commands to idle Cast devices.
- **Energy card hover height jump & mobile `Best` badge offset:** Locked the chart inspection bar to a single-line fixed height and edge-aligned the mobile `Best` window label.
- **Music card thumbnails, pill alignment, tablet volume clipping, and speaker auto-scroll:** Fixed fade-in thumbnail specificity, optical vertical text centering in pills, tablet player deck height, and active speaker chip scrolling.
- **Mouse hover contrast and touch-tablet hover feedback:** Switched hover rules to `@media (any-hover: hover)` and fixed light-theme off-state icon washout on `mj-area-card`.
- **Vehicle charge-limit slider visibility, Renault presets, and 1-tap dismiss:** Fixed slider rail variables, guaranteed 3 valid presets within each vehicle's `min..max` range, removed double-tap dismissal friction, prioritized `Unlocked` over `Charging`, and excluded Ampere limits.
- **Media player Source dropdown and Battery filter persistence:** Fixed `mj-media-player-card` Source dropdown error, Batteries card `Healthy` filter persistence, and consistent vehicle battery exclusion.

## [v1.2.0-beta13] - 2026-12-20

### Added
- **Outdoor activity overview and popup on Security:** Added a dedicated `Outdoor activity` (`Udendørs aktivitet`) live status tile on Security aggregating camera AI detections and outdoor motion sensors, opening `#security-outdoor` powered by `mj-activity-card`.

### Improved
- **Unified Floor -> Area Security popups with native HA typography:** Upgraded `mj-activity-card` to group sensors across the full Floor -> Area hierarchy using Home Assistant's exact native heading typography (`16px` title / `14px` subtitle) and native `56px` tile sizing across `#security-perimeter`, `#security-activity`, and `#security-outdoor`.
- **Polished Customize navigation dialog:** Standardized all rows (`Pinned`, active, and available) to an equal `52px` height with colored circular semantic icon badges matching the More hub, a live `N / 4` counter badge, lock indicator on pinned items, and clean round action buttons.
- **Unified Vehicle charge-limit popover styling:** Aligned the charge-limit popover (`14px` radius, matching shadow, and full-width left-aligned `Custom / More info` row separated by a hairline divider) with `openTopLayerDropdownMenu`.

### Fixed
- **Active media popup Pause button visibility and Cast error:** Added live `visibility` evaluation and `only_active_states` target filtering to `mj-popup-card` header action buttons so the `Pause` button hides automatically when no player is playing/buffering (and `All off` hides when all lights are off), and `media_player.media_pause` is sent strictly to actively playing players so idle Cast devices never throw errors.

## [v1.2.0-beta12] - 2026-12-20

### Added
- **Generic display-name localization (`options.localization`):** Added opt-in dashboard localization supporting explicit `floors`, `areas`, `entities`, and `devices` ID overrides, custom `terms` replacements, and automatic Danish translation of standard English Home Assistant sensor/room terms (`translate_common_terms: true`) without renaming entities in Home Assistant. Documented with full YAML examples in `README.md`.
- **Compact Indoor activity popup (`custom:mj-activity-card`):** Replaced the stacked multi-heading sensor list inside `#security-activity` with a clean `Active` / `All` segmented filter and compact 2/3-column area-grouped grid.

### Improved
- **Indoor activity outdoor exclusion:** Excluded camera AI detection sensors and outdoor areas/floors (`options.security.outdoor_floor_ids`, `options.security.outdoor_area_ids`, `options.weather.outdoor_area_ids`, and floors with outdoor MDI icons) from Security's `Indoor activity` overview and popup.
- **Full-width 2-player layout on tablet Media view:** Split 2-player `TV & other players` layout cleanly across desktop (`columns: 18`, 50/50) and tablet/mobile (`columns: 12`, 50/50 on tablet and full-width stacked on phone), eliminating the 2/3-width gap on tablets.
- **Updated README documentation:** Added a full YAML configuration reference covering all options (`localization`, `security`, `weather`, `home`, `navigation`, `energy`, `vehicles`, `system`, `exclusions`) and all 19 first-party custom cards.

### Fixed
- **Vehicle charge-limit slider visibility, Renault 3-preset support, and 1-tap dismiss:** Fixed `--slider-ratio` and `.mj-slider-rail` nesting in the charge-limit popover so the native 42px slider matches all other dashboard sliders (committing only on release), ensured all vehicles display 3 valid presets within their own `min..max` bounds (e.g. `50%/80%/100%` on Tesla and `min%/80%/100%` on Renault), and removed outside click swallowing so tapping another pill or navigation button works on the very first click.

## [v1.2.0-beta11] - 2026-12-20

### Added
- **Music Assistant per-user library & private playlist scoping:** Automatically passes the logged-in Home Assistant user's `username` to `music_assistant.get_library` and `music_assistant.search` whenever the installed Music Assistant integration exposes the `username` parameter (isolating library caches per user), with automatic graceful fallback if a username is not matched on the Music Assistant server.
- **Interactive Vehicle charge-limit slider & quick presets popover:** Replaced the text-only charge-limit menu for `number.*` limits with a Top-Layer popover featuring 3 horizontal quick-preset pills (`50%`, `80%`, `100%`), a smooth axis-locked percentage slider, and a compact "Custom / More info" shortcut.

### Improved
- **Native To-do list wrapper (`custom:mj-todo-card`):** Rebuilt `mj-todo-card` to wrap Home Assistant's native `todo-list` card directly beneath a sleek Top-Layer list switcher dropdown, preserving 100% native typography, item editing, due dates, and drag-and-drop reordering.
- **Compact Vehicle charge-limit pill:** Shortened the charge-limit pill on `mj-vehicle-card` to a compact icon + percentage badge (e.g. `80%`) with full tooltip text.
- **Mobile Energy card header alignment:** Expanded `Chart` and `Timeline` buttons 50/50 across full width on narrow mobile screens (`<= 480px`) with the `Price thresholds` toggle button anchored neatly on the right.

### Fixed
- **To-do list dropdown menu opening:** Fixed the `openTopLayerDropdownMenu` options call in `mj-todo-card` so tapping the list switcher opens the dropdown reliably.

## [v1.2.0-beta10] - 2026-12-20

### Added
- **Customizable navigation bar per device:** Added a built-in "Customize navigation" (`Tilpas menu`) dialog accessible from the More view or by holding the More button in the navigation bar. Home and More remain pinned while each device can pick and reorder up to 4 middle shortcuts (`Media`, `Energy`, `Vehicles`, `Lights`, `Climate`, `Security`, `Weather`, `Calendar`, `Sensors`, `Automations`, `System`) persisted in `localStorage` with automatic active-route highlighting.
- **First-party To-do list card (`custom:mj-todo-card`):** Added a native-look to-do card with a Top-Layer dropdown list switcher, live WebSocket item sync, inline item creation, completion toggling, and collapsible completed items. On the Calendar view, To-do sits in the 1/3 right sidebar beside the Calendar on desktop and spans full width below the Calendar on tablets and phones.
- **Forward-looking rain forecast toggle on Windy radar:** Defaulted the Windy weather map to forward-looking ECMWF rain forecast (`Forecast` / `Prognose`) with a 1-tap toggle to live Doppler `Radar` right in the card header.
- **Inline Price threshold steppers in the Energy card:** Added a collapsible `Price thresholds` (`mdi:tune-vertical`) panel directly inside `mj-energy-price-card` for adjusting Low, Medium, and High `input_number`/`number` thresholds in-place, and removed duplicate Daily highlights and Price thresholds cards from the Energy view when `mj-energy-price-card` is active.
- **Mouse minimize button on the mini media player:** Added a compact minimize button (`mdi:chevron-down`) on desktop and mouse-equipped tablets so users can minimize the floating Now Playing bar with one click instead of dragging.

### Improved
- **Unified integrated camera cards across Room, Security, and Cameras popup:** Extracted a shared camera builder pairing each camera's heading, AI detection badges, and optional Pre-siren button directly above its live feed on Room views, Security view, and `#cameras` popup (removing separate loose Pre-siren tiles on Room views).
- **Decluttered Security 2 + 1 desktop view:** Moved the live Security overview status (`Doors & safety` and `Indoor activity`) into the right 1/3 sidebar above Doors, locks & safety on desktop (and top strip on mobile), keeping cameras cleanly 50/50 on the left and moving the full passive indoor sensor list inside the `#security-activity` popup.
- **Music card desktop width, hover tooltips, and row padding:** Widened the desktop hero column (`392-456px`) with larger artwork (`240px`), added localized hover tooltips to all Search, Library, and action buttons, and increased right padding on list rows.
- **Coherent soft surfaces on Energy card and tighter mini player shadow:** Updated internal Energy card panels (`inspect-bar`, KPI tiles, breakdown, period chips, segmented control) to use the dashboard's soft unified surface tint and tightened the floating mini player drop-shadow.

### Fixed
- **Mouse hover on Right now tiles and Area cards:** Switched hover media queries to `@media (any-hover: hover)` so touch-enabled tablets/desktops with a connected mouse show crisp hover feedback, and replaced `filter: brightness(1.04)` on `mj-area-card` so grey off-state icons keep full contrast in light themes.
- **Music card volume slider clipping on tablets:** Increased the `640-959px` tablet player deck height (`544px`) and tuned spacing so the volume slider is never clipped when the seek bar is visible.
- **Energy card `Best` badge offset on mobile:** Adjusted edge alignment (`text-anchor="end"` / `"start"`) so the `Best` window label sits directly above its highlighted bars on narrow mobile screens.

## [v1.2.0-beta09] - 2026-12-20

### Improved
- **Whisper-subtle desktop "Right now" panel and tactile tile hover:** Replaced the heavy grey sidebar panel background with an almost-transparent subtle surface (`2.5%` tint + delicate border), layered active tile tints over the solid card background so colors stay crisp and luminous, and upgraded mouse hover on launcher tiles from ineffective `brightness()` to a smooth lift, shadow, and crisp border highlight.

### Fixed
- **Optical vertical centering of Music card pills:** Wrapped filter chip labels in `<span>` and applied `text-box-trim: trim-both; text-box-edge: cap alphabetic;` (with fallback optical nudge for older browsers) across `.filter-chip` and `.hero-pill` so text sits dead-center vertically inside Search, Recent, and status pills.

## [v1.2.0-beta08] - 2026-12-20

### Improved
- **Desktop Music card hero proportions and spacing:** Widened the desktop player column (`348-404px`) with larger album artwork (`228px`), added clean spacing between the top-right action buttons (Favorite, Music Assistant, Power) and the cover image, and replaced stretched `space-between` vertical gaps with natural spacing and a bottom-anchored volume bar.

### Fixed
- **Pill vertical alignment in Music card:** Standardized `.filter-chip`, `.hero-pill`, and `.type-tag` to explicit fixed heights (`30px`, `24px`, `18px`) with `line-height: 1` and centered flex alignment so Search filter chips, Recent search chips, and status pills align cleanly across both text-only and icon pills.

## [v1.2.0-beta07] - 2026-12-20

### Improved
- **Desktop Calendar card height:** Set `rows: 10` on the native Calendar card in the Calendar view so the schedule fills desktop height cleanly instead of rendering as a short strip.
- **Security view camera pairing across all screen sizes:** Wrapped each camera's heading, AI detection badges, and optional Pre-siren button together with its live feed in a single `vertical-stack` (`columns: 12` for 2+ cameras so pairs sit cleanly 50/50 side-by-side on desktop and stack on mobile, `columns: "full"` for a single camera), keeping sensors and Pre-siren directly above their own feed.
- **Consistent 2-row roller blind cards:** Standardized `mj-cover-card` and stateful cover tiles to a uniform 2-row native tile layout (header row on top, full-width 42px control bar below) and `columns: 6` on Room and Climate views so covers match lights and thermostats side-by-side.
- **Tinted desktop "Right now" sidebar panel:** Styled the desktop Home live overview sidebar with a soft tinted panel surface (subtle cool neutral in light mode and matching recessed surface in dark mode) containing standard card-colored tiles for clear visual separation from room cards.
- **Consistent popup header navigation icons:** Standardized all "Full view" (`mdi:open-in-new`) popup header shortcuts (`#energy`, `#cameras`, `#vehicle-preheat`, `#active-lights`, `#active-media`, `#weather`) to passive grey icon buttons while keeping direct action buttons (`All off`, `Pause`, `Open all`, `Close all`) highlighted as blue pills.

### Fixed
- **Home desktop "Right now" flash and height jump on track updates:** Upgraded `mj-quick-launcher-card` to keep a persistent `<ha-card>` and `<style>` shell across updates, locked dynamic tile widths by kind in sidebar layout, and disabled height-clipping unfold transitions on in-place content updates so changing tracks never flashes or unfolds the sidebar card.

## [v1.2.0-beta06] - 2026-12-20

### Fixed
- **Energy card height jump when hovering lowest/highest hours:** Locked `.inspect-bar`, `.inspect-main`, `.inspect-tag`, and `.reset-btn` to a fixed single-line height (`38px` bar with `22px` pills/buttons) so showing or hiding the "Lowest", "Highest", "Best window", or "Now" badges while hovering the chart never shifts the height of the Energy card.

## [v1.2.0-beta05] - 2026-12-20

### Improved
- **Desktop Home 2 + 1 layout with framed live overview sidebar:** On desktop (`>= 1024px`), Floors & Areas flow continuously in the primary 2/3 left column (4 room cards per row) while the live overview moves into a dedicated framed "Right now" card (`Lige nu`) in the 1/3 right sidebar. Mobile and tablet keep the frameless live overview bar at the top above Floors & Areas.
- **Smart 2-column dense sidebar grid on Quick launcher:** Added a new `sidebar` layout mode for `mj-quick-launcher-card` that pairs compact status tiles (`Lights`, `Blinds`, `Cameras`, `Electricity`) 2-by-2 side-by-side inside a native card surface while automatically spanning longer-text tiles (now playing media, system alerts, long calendar events) across full width to avoid text truncation.
- **Responsive 1:1 Energy price chart scaling:** Replaced the fixed `640x244` stretched SVG coordinate system in `mj-energy-price-card` with live `ResizeObserver`-driven 1:1 coordinate scaling and aspect-ratio preservation (`xMidYMid meet`), keeping typography, extreme-price dots, and rounded bar corners crisp and undistorted across phone, foldable, popup, and wide desktop screens.

## [v1.2.0-beta04] - 2026-12-20

### Improved
- **Multi-column Room devices popup on desktop:** Widened the `#room-devices` popup on desktop (`820px`) and tuned `mj-devices-card` container breakpoints (`540px` for 2 columns, `860px` for 3 columns) so room devices display cleanly in multiple columns on desktop and foldables instead of a single narrow list.

## [v1.2.0-beta03] - 2026-12-20

### Improved
- **Balanced 2 + 1 desktop layout on Room views:** Grouped each Room view into two cohesive Home Assistant sections across a 3-column canvas: interactive Controls (Lights, Climate & comfort, Media, Switches) in a 2/3 left column and Monitoring & Context (Cameras, Environment sensors, and Devices) in a 1/3 right column, eliminating sparse gaps on desktop while keeping Controls first on mobile.
- **Unified wide 3-column desktop canvas across secondary views:** Upgraded Weather, Energy, System, More, Security, Calendar, Updates, and Unavailable views to `max_columns: 3` with balanced 2 + 1 primary/sidebar layouts so desktop screens use horizontal space consistently across every page.
- **Desktop Media view proportions:** Increased Music card desktop height responsively (`clamp(540px, calc(100dvh - 250px), 740px)`) and balanced "TV & other players" evenly across the full 3-column width (50/50 for 2 players, 3-across for 3+).

### Fixed
- **Music card desktop header actions overlapping album artwork:** Moved the hero top-right action buttons (Favorite, Open Music Assistant, Power) into an in-flow header row above the cover image on tablet and desktop so they never overlap the artwork.

## [v1.2.0-beta02] - 2026-12-20

### Added
- **Rain radar in the Weather popup:** Enabled the persistent hybrid rain radar card inside the compact `#weather` popup as well as the full Weather view.

### Improved
- **Cleaner Vehicle detail views:** Removed redundant charge-limit sliders from individual vehicle detail views now that charge limits can be adjusted directly from the vehicle card.
- **Room view Devices heading:** Restored the "Devices" section heading above the "Devices in {area}" shortcut tile on Room views for clearer visual separation.
- **Smooth touch sliding across all volume and seek sliders:** Reworked axis-locked slider touch handling to lock horizontal drags cleanly with non-passive touch prevention and `pointer-events: none` on slider rails/fills, eliminating mid-slide stuttering and browser cancellation in the mini player grouping drawer, media player cards, Music card, and media player popup while preserving vertical page scrolling.

### Fixed
- **Missing Music card Library and Search thumbnails:** Fixed CSS specificity ordering on fade-in list thumbnails (`.item-thumb[data-fade-img]`) that left loaded artwork invisible in Library list and Search views.
- **Vehicle charge-limit preset menu and tap highlight:** Fixed the charge-limit dropdown selection callback so picking a preset immediately updates the vehicle's charge limit (or opens More info), and suppressed Android's full-width tap highlight flash on the battery block when tapping the limit pill.
- **Media player card Source button dropdown:** Removed stray leftover code inside `_openSourceMenu` on `mj-media-player-card` that threw an error when opening the Source dropdown.
- **Weather and multi-entry subview back arrow:** Removed static `back_path` overrides from multi-entry views reachable from both Home and More/System (Weather, Lights, Climate, Security, Calendar, Batteries, Updates, and Unavailable) so tapping Home Assistant's top-left back arrow returns to Home when opened from Home (such as `#weather` popup -> Full view).

## [v1.2.0-beta01] - 2026-12-20

### Added
- **Direct charge-limit preset menu on vehicle cards:** Charge limits are now always accessible from a tappable pill on the vehicle card (including while actively charging) that opens a native Top-Layer preset menu for 1-tap `number.*` and `select.*` charge-limit changes without shifting card height.
- **Dynamic Weather manual refresh button:** Automatically discovers sibling weather refresh `button.*` entities on the weather device, surfaces a subtle refresh button on the weather hero card, and invalidates forecast caches so hourly and daily forecasts refresh immediately.
- **Hybrid rain radar on the Weather view:** Displays auto-discovered or configured native Home Assistant `camera.*`/`image.*` radar entities (automatically excluding radar cameras from Security), or falls back to a coordinate-locked interactive Windy rain radar embed in the right column (configurable via `options.weather.show_radar`, `radar_entity`, and `radar_url`) inside a persistent slot that never reloads on state ticks.
- **Vehicle climate 10-minute zone filter on Home overview:** Active vehicle climate only surfaces on Home overview once the vehicle has remained inside a defined zone for at least 10 minutes (`options.home.vehicle_climate_min_zone_minutes`), hiding climate while driving (`not_home`) and removing it immediately when the vehicle leaves or changes zone.

### Improved
- **Low battery navigation and Home overview tile clarity:** Tapping the low battery tile on Home overview (or System shortcuts) now opens the Batteries view pre-filtered to low batteries without overwriting your saved filter preference, and single-item Home overview tiles (low battery, unavailable, updates, alerts, heating, appliances, and camera activity) now display the device name and/or area cleanly.
- **Dynamic vehicle card buttons and multi-brand EV detection:** Automatically hides the Charge button when the vehicle is reliably known to be unplugged across Tesla, Renault (`sensor.*_plug_state`), and generic EV integrations, surfaces Wake dynamically when asleep, supports separate Start/Stop charge buttons, and fills spare slots with Trunk, Defrost, or Frunk.
- **Live auto-updates on the Weather view:** Added a 60-second live refresh timer and tab-visibility sync so the Sun arc (elevation, azimuth, progress), Moon card, active alerts, and hourly forecast slots stay continuously up to date while remaining on the Weather view, with smooth expand/collapse animations on daily rows and alert banners.
- **Smooth Music card loading:** Added shimmer skeleton placeholders for Library, Search, and Queue, locked tile/image geometry with smooth artwork fade-in and subtle staggered reveals, and switched play-spinner feedback to in-place updates so all 24 covers no longer flash or jump when starting a track.
- **Consistent views and cleaner page headers:** Standardized climate, fan, humidifier, and water heater cards across Room, Climate, Vehicle detail, and popup views to 2-column bottom-control tiles, aligned cover widths and short names, upgraded `#house-mode` scenes and `#security-perimeter` lock controls, and removed redundant headings on Updates, Unavailable, Security overview, Room devices shortcut, and the `#energy` popup.
- **100% native Home Assistant visual fidelity and optimization:** Standardized sliders (`42px` standard / `36px` compact), control buttons, tile heights (`56px`), card border radii (`12px`), shadows, theme color variables, tactile press feedback, and `prefers-reduced-motion` across custom cards; eliminated permanent dual polling in the media player popup, added `set hass` throttling on cover/vehicle/scene cards, and removed unused legacy strategy helpers.

### Fixed
- **Batteries card filter persistence and vehicle battery alignment:** Fixed the "Healthy" filter failing to persist on reload and excluded vehicle batteries consistently from Home overview and System shortcut battery counters.
- **Vehicle card safety priority and layout:** Prioritized the "Unlocked" status pill above "Charging" so an unlocked charging car is never hidden, excluded Ampere current limits from charge-limit discovery, prevented false "Unplugged" labels when plug sensors are unknown, and fixed single-vehicle overview column widths and build-time charging telemetry filtering.
- **Music card speaker strip auto-scroll:** Fixed the selected speaker chip class lookup (`.room-chip.selected`) so auto-scrolling the active speaker chip into view works reliably.

## [v1.1.1-beta01] - 2026-12-14

### Fixed
- **Subview back arrow hierarchy:** Added explicit Home Assistant `back_path` routes across all subviews so tapping the header back arrow on Batteries, Devices, Updates, and Unavailable returns cleanly to System, Vehicle details return to Vehicles, Room views return to Home, and secondary views (System, Lights, Climate, Security, Sensors, Calendar, Automations, Weather) return to More instead of jumping straight back to Home.
- **Duplicate browser history entries after closing popups:** Consumed pushed `#hash` popup history entries via `history.back()` (with a safe fallback for deep-linked URLs) when closing `#weather`, `#energy`, `#active-lights`, `#active-media`, `#room-devices`, and other popups via the close button, backdrop tap, or swipe-down, so the next Back gesture works on the first try without dead duplicate history entries.
- **Clean back navigation when jumping out of popups:** Replaced active popup hash entries directly when navigating to "Full view", tapping a room/device inside a popup, or opening the Media view or Device info from a media player popup launched inside `#active-media`, preventing Back from unexpectedly reopening the closed popup.

### Improved
- **Unified Home Assistant navigation helper:** Consolidated card route navigation into a shared helper using Home Assistant's native `location-changed` CustomEvent contract (`detail: { replace }`) with automatic scroll-memory preservation.

## [v1.1.0] - 2026-12-14

### Added
- **Smart resume on empty Music Assistant queues:** Tapping Play on an idle Music Assistant speaker in the Music card or media player popup silently attempts native resume and, when the queue is empty, automatically resumes the speaker's last played music (falling back to Music Assistant's `last_played_desc` library history or global last played) instead of showing an empty-queue error.
- **Clickable Queue tracks:** Every track in the Queue tab of both the Music card and the media player popup can be tapped (with an inline Play button, animated loading feedback, and keyboard support) to start playing immediately via `enqueue: "play"` without clearing upcoming tracks.
- **Favorite current track button across media controls:** Automatically discovers each Music Assistant speaker's sibling `favorite` button entity via Home Assistant's device registry and embeds a heart button with a subtle pop animation into the Music card hero, the media player popup, and active media player tiles.
- **Automated unit tests and CI checks:** Added a zero-dependency Node.js and Python test suite covering strategy view generation, registry/activity/health/weather/playback/UI helpers, all 17 custom card contracts (`getConfigForm`, `getStubConfig`, `getGridOptions`), and release scripts, running automatically on every build.

### Improved
- **Unified optimistic loading states:** Replaced noisy start/resume toast notifications with consistent in-place visual feedback across the Music card and media player popup, showing the top indeterminate progress bar, Play button spinner, loading title, and highlighted row spinner immediately on track selection or resume.
- **Cleaner Room views:** Deduplicated Music Assistant "Favorite current song" button entities from Room view Media sections now that the favorite action is built directly into the media player controls.
- **Smaller, shared-first card bundle:** Consolidated duplicated UI and media helpers (axis-locked volume and seek sliders, duration formatting, speaker discovery, TV-passthrough soundbar lookup, floor icons, HTML escaping, language resolution, haptic feedback, and device hierarchy traversal) across all 17 custom cards into shared modules.

### Fixed
- **Popups sliding during horizontal swipes and sliders:** Prevented bottom-sheet popups (`#weather`, `#energy`, `#active-media`, `#active-lights`, `#room-devices`, and the media player popup) from sliding down when scrolling horizontal strips (such as the Weather hourly forecast or location chips), scrubbing the electricity price chart, or dragging volume, seek, and brightness sliders, while preserving normal vertical scrolling and swipe-down-to-close.
- **Top-Layer dropdown menus reopening on dismiss or lingering on drag:** Swallowed the trailing synthetic `click` after outside `pointerdown` dismissal so dropdown menus (Music card source, media player card source, and media player popup menus) never reopen or click through to controls underneath when dismissed, and ensured menus close immediately on bottom-sheet slide-down gestures.
- **Playing now popup and pause grace alignment:** Aligned `#active-media` popup visibility and card state with the same 3-minute pause grace window used by the Home overview tile and floating mini player, so recently paused speakers that flip to `idle` remain controllable until the grace window expires everywhere together.
- **Media player popup mobile layout and Queue scroll stability:** Fixed mobile flex container overflow around the Speakers and Queue tabs, kept Queue refreshes silent and in-place so scroll position never resets when picking a track, and fixed stray reference errors in the media player card editor/grid helpers and popup source picker.

## [v1.1.0-beta06] - 2026-12-14

### Fixed
- **Dropdown menus reopening when dismissed:** Swallowed the trailing synthetic `click` after outside `pointerdown` dismissal in shared Top-Layer dropdown menus (Music card hero source selector, media player card source selector, and media player popup menus), preventing menus from immediately reopening or triggering buttons underneath when tapped away while still closing instantly on bottom-sheet drag-down gestures.

## [v1.1.0-beta05] - 2026-12-14

### Fixed
- **Popups sliding during horizontal swipes and sliders:** Prevented bottom-sheet popups (`#weather`, `#energy`, `#active-media`, `#active-lights`, `#room-devices`, and the media player popup) from accidentally sliding down when scrolling the Weather hourly forecast or location strip, scrubbing the electricity price chart, dragging volume/seek/brightness sliders, or scrolling horizontal filter strips, while keeping normal vertical scrolling and swipe-down-to-close intact.

## [v1.1.0-beta04] - 2026-12-14

### Fixed
- **Media player card editor and grid layout:** Fixed an accidental stray code injection introduced in `v1.1.0-beta02` inside `getConfigForm()`, `getStubConfig()`, and `getGridOptions()` on the media player card that could throw a reference error when opening the visual card editor or placing the card in a Sections grid.
- **Media player popup source picker:** Fixed a matching stray reference error inside the Source dropdown menu handler of the media player popup so switching sources works reliably for TVs and speakers.

### Improved
- **Smaller bundle and shared card helpers:** Consolidated duplicated UI and media helpers (axis-locked volume and seek sliders, duration formatting, speaker discovery, TV-passthrough soundbar lookup, floor icons, HTML escaping, language resolution, haptic feedback, and device hierarchy traversal) across all 17 custom cards into shared modules, reducing the compiled bundle by ~16.6 KB (~4.8 KB gzipped).
- **Automated unit tests and CI checks:** Added a zero-dependency Node.js and Python unit test suite covering strategy view generation, registry/activity/health/weather/playback helpers, all 17 custom card contracts (`getConfigForm`, `getStubConfig`, `getGridOptions`), and release scripts, running automatically on every `npm run check` and CI build.

## [v1.1.0-beta03] - 2026-12-14

### Fixed
- **Music card Queue play spinner:** Fixed the spinner CSS class on Queue track play buttons (`mj-spin-green`) so tapping a track in the Queue immediately displays the same animated green spinner as Search and Library.
- **Playing now popup empty on paused speakers:** Unified the `#active-media` popup visibility and card state with the same 3-minute pause grace window used by the Home overview tile and floating mini player, so recently paused speakers that flip to `idle` still appear inside Playing now with artwork, Play button, and volume controls until the 3-minute window expires everywhere together.

## [v1.1.0-beta02] - 2026-12-14

### Added
- **Favorite current track button across media controls:** Automatically discovers each Music Assistant speaker's sibling `favorite` button entity via Home Assistant's device registry and embeds a heart button with a subtle pop animation into the Music card hero, the media player popup stage, and active media player tiles (reflecting existing favorite status when available from the queue).

### Improved
- **Cleaner Room views:** Deduplicated Music Assistant "Favorite current song" button entities from Room view Media sections now that the favorite action is integrated directly into the media player controls.

## [v1.1.0-beta01] - 2026-12-14

### Improved
- **Unified optimistic loading animations across media controls:** Replaced noisy start/resume toast notifications with consistent in-place visual feedback across the Music card and the media player popup—displaying the top indeterminate progress bar, Play button spinner, optimistic loading title, and highlighted row spinner immediately when tapping any Queue track or resuming playback.

### Fixed
- **Media player popup mobile box overflow:** Fixed flex sizing on mobile screens so the Speakers and Queue card container always expands cleanly around its contents instead of overflowing past its bottom border.
- **Queue scroll jump on track selection:** Refreshed the Queue tab silently in-place after selecting a track (and preserved side-panel scroll position in the media player popup) so the list no longer collapses or jumps back to the top.
- **Popup header dropdown lingering on slide-down:** Dismissed Top-Layer dropdown menus immediately on outside pointer-down and swipe/drag gestures so the header overflow menu disappears as soon as you start sliding a bottom sheet down.

## [v1.0.1-beta01] - 2026-12-14

### Added
- **Smart resume on empty Music Assistant queues:** Tapping Play on an idle Music Assistant speaker in either the Music card or the media player popup now silently attempts native resume and, if the queue is empty, automatically resumes the speaker's last played music (falling back to Music Assistant's native `last_played_desc` library history or global last played) instead of showing a "The queue is empty" error.
- **Clickable Queue tracks:** Every track in the Queue tab of both the Music card and the media player popup can now be tapped (with an inline Play button and keyboard support) to start playing immediately via `enqueue: "play"` without clearing upcoming tracks.

## [v1.0.0] - 2026-12-14

### Added
- **Zero-config Lovelace dashboard strategy (`custom:mj-home`):** Generates Home, Room, Media, Energy, Vehicles, Lights, Climate, Security, Sensors, Calendar, Automations, Weather, and System views directly from Home Assistant's Floor, Area, Device (including `parent_device_id` sub-device chains), and Entity registries with full English and Danish localization and zero third-party HACS card dependencies.
- **17 bundled first-party custom cards:** Ships a single-file HACS bundle containing area, automations, batteries, cover, devices, energy price, TV and standalone media player, Music Assistant, navigation tile, adaptive navbar with floating mini player, native adaptive-dialog popups, quick launcher, scene, sensors, system health, vehicle, and weather cards.
- **Native-style media player popup and floating mini player:** Unified media controls across rooms, Media view, Active media popup, Music card, Quick launcher, and the swipeable floating mini player, featuring artwork, seekable timeline, full-pill wash volume slider (with automatic TV-passthrough soundbar volume and grouped speaker volume/mute), Top-Layer source and sound mode pickers, inline multi-room speaker grouping with queue transfer, full Music Assistant queue browsing, 3-minute pause grace window, Android TV app artwork and icons, and native back-gesture dismissal.
- **Multi-location weather and astronomy:** Prioritizes dynamic user weather locations and static locations with a chip switcher, severity-colored weather warning banners and Home warning tile, paired UV index fallback, container-responsive wide-screen layouts, NOAA/Meeus location-aware solar ephemeris, and exact Jean Meeus moon phases with Southern Hemisphere support.
- **Zero-config electricity price and cheapest-window planner:** Automatically discovers electricity price devices across major Nordic and European integrations, pairs sibling price-level, min/max, cheapest-window, and threshold controls, renders 15-minute and hourly price charts with component cost breakdowns, and highlights active cheap windows on Home and Energy views.
- **Smart attention alerts, confirmations, and unavailable filtering:** Adds subtle motion-safe attention pulses with automatic seen tracking for unseen Home alerts, native Home Assistant confirmation dialogs before sensitive actions (vehicle preheat, unlock, trunk, camera siren, and bulk blind actions), and configurable unavailable-entity cooldowns (`system.unavailable_min_minutes`) alongside vehicle, expected-unavailable, and label-based exclusions.

### Improved
- **Responsive layouts and hierarchy:** Consistent Floor and Area registry grouping across popups and views, adaptive multi-column container-query layouts across phone, unfolded foldable, tablet, and desktop, theme-aware light and dark mode contrast, keyboard accessibility, and clean browser-history Back navigation.
- **Runtime performance and polish:** Registry-cached room discovery, throttled single-pass card rendering, non-blocking in-place updates during playback, automatic browser storage maintenance, and clean right-arrow version labels (`→`) on system updates.

### Breaking changes
- **Strategy option names (when upgrading from `v1.0.0-beta.1`–`v1.0.0-rc07`):** Consolidated legacy option names before the stable release: `navigation.use_navbar_card` → `navigation.use_navbar`, `navigation.use_bubble_popups` → `navigation.use_popups`, `home.weather_entity` → `weather.entity`, and `home.all_lights_entity` → `lighting.all_lights_entity`.

## [v1.0.0-rc32] - 2026-12-14

### Improved
- **System update version labels:** Replaced the ASCII `->` separator with a right arrow (`→`) between installed and latest versions in both the Needs attention card and the Updates view.

## [v1.0.0-rc31] - 2026-12-14

### Fixed
- **Preselecting speaker when jumping to Media view:** Synced the Music card's active speaker selection on reconnect and via a live `mj-music-select-speaker` event (and scrolled the chosen speaker pill into view), so tapping the Media view shortcut in any Music Assistant speaker popup always lands on that exact speaker even when Home Assistant reuses the cached Media view.

## [v1.0.0-rc30] - 2026-12-14

### Fixed
- **Idle media player popup empty-queue play error:** Hid playback transport buttons when a speaker is idle with no loaded media or queue items so tapping Play can no longer trigger a "The queue is empty" error, while keeping transport controls visible whenever media or an active Music Assistant queue item is present.
- **Native slide-down animation on Back gestures:** Kept `<ha-adaptive-dialog>` mounted until its native `closed` / `after-hide` event finishes (with a safety cleanup timer) when dismissing both the media player popup and hash popups via Android back swipe or browser Back, matching Home Assistant's native More Info close animation.

## [v1.0.0-rc29] - 2026-12-14

### Fixed
- **Media player popup Android back-swipe and browser Back button:** Added history-stack state management to the media player popup so Android edge back-swipe and browser Back cleanly close the popup while staying on the underlying view, while manual dismissals, Device info, Media view navigation, and native Details handoffs keep browser history clean without double-back steps.

## [v1.0.0-rc28] - 2026-12-14

### Fixed
- **Media player popup overflow menu and dropdown interaction:** Mounted Top-Layer popover menus inside the open adaptive dialog's slotted subtree instead of outside its modal boundary so clicks on Device info, Details, Source, and Sound mode options are never blocked by browser modal inertness.
- **Native header menu styling and labels:** Styled the header overflow dropdown to match Home Assistant's native menu surface, spacing, and typography with native labels (`Device info` / `Details` in English, `Enhedsinfo` / `Detaljer` in Danish).
- **Speaker grouping checkbox and volume slider alignment:** Matched the rounded-square green checkbox (`border-radius: 8px`) and full-width left-aligned volume slider directly underneath the checkbox to stay consistent with the Music card and floating mini player.

## [v1.0.0-rc27] - 2026-12-14

### Improved
- **Media player popup responsive layout and full-height sheet:** Configured the media player popup with `flexcontent`, area `header-subtitle`, and full bottom-sheet height on mobile and tablet to match Home Assistant's native More Info proportions. On tablets and desktops, players with speaker grouping or Music Assistant queues now display a balanced 2-column layout (player controls on the left, Speakers and Queue tabs on the right), while standalone players stay cleanly centered instead of stretching edge-to-edge.
- **Media player popup header navigation:** Replaced the standalone info button with a native overflow menu (`Device info` jumping directly to the Home Assistant device page, plus `Entity details` for native More Info) alongside the Music Assistant Media view shortcut.

### Fixed
- **Idle and paused media controls and volume:** Kept the volume slider, mute toggle, source/sound mode pickers, artwork, track metadata, seek timeline, and Play/resume controls visible when a speaker transitions from paused to idle while retaining loaded media or playback capability.

## [v1.0.0-rc26] - 2026-12-14

### Added
- **Native-style media player popup:** Added a cohesive first-party media player popup built on Home Assistant's native adaptive dialog and bottom sheet. Tapping any media player across rooms, Media view, Active media popup, Music card, Quick launcher, or the floating mini player now opens live controls with artwork, seekable timeline, capability-aware transport buttons, native-matched volume slider (including automatic TV-passthrough soundbar volume), top-layer source and sound mode pickers, inline multi-room speaker grouping with per-speaker volume and queue transfer, a quick jump to the Media view for Music Assistant speakers, and a subtle header button to open Home Assistant's standard entity details when needed.

### Improved
- **Music card full queue view:** Removed the 20-track cutoff in the Queue tab so all tracks in the playback queue load automatically via pagination (with a Load more control for very large queues), added a collapsible Previously played section above Now playing, and highlighted the active track row while preserving scroll position.

### Fixed
- **Music card queue item spacing:** Wrapped queue sections in the standard list container so every track row has consistent vertical spacing matching Search and Library list views.
- **Mini player pop-in animation:** Stopped redundant forced portal rebuilds when switching views from Media to another page and protected active enter animations from mid-flight state updates so the floating mini player smoothly slides and fades in every time.

## [v1.0.0-rc25] - 2026-12-14

### Fixed
- **Attention seen-state cleanup:** Added prefix cleanup for per-room indoor air quality keys (`indoor_air:*`) when air quality returns to normal or shifts rooms, cleared `system_attention` in navigation tiles when only non-urgent updates remain, expired disconnected in-memory attention fingerprints after 5 minutes off Home so externally resolved alerts are not falsely persisted, and pruned expired `mj_attention_seen_v1` entries immediately on dashboard startup.

## [v1.0.0-rc24] - 2026-12-14

### Improved
- **Mini player grouped volume and mute:** When multiple speakers are grouped, the floating mini player volume slider now displays the group average, applies relative delta-preserving volume adjustments across all grouped speakers (while snapping all speakers to 0% or 100% at the endpoints), and mutes or unmutes the entire group together.
- **Wider mini player on tablet and desktop:** Increased the floating mini player and speaker-group drawer width on desktop (up to 520 px with side-rail clearance) and tablets/unfolded foldables (up to 480 px) so longer track titles stay readable.

### Fixed
- **Ghost paused speaker after queue transfer or unjoin:** Immediately cleared departed speaker activity snapshots on Music Assistant queue transfers and speaker unjoins, and added generic transferred-track suppression so an idle speaker whose queue was moved to another player never reappears as paused in the mini player or Home media tile.

## [v1.0.0-rc23] - 2026-12-14

### Fixed
- **Music card tab switching ghosting:** Removed excessive per-tile `backdrop-filter` GPU layers on library tiles, isolated the tab panel slot with an opaque card surface, updated tab button active states in-place, rendered target tabs synchronously on click, and stopped redundant 320 ms Queue panel rebuilds so the previous tab never lingers in the background during switches.

## [v1.0.0-rc22] - 2026-12-14

### Fixed
- **Active media popup source dropdown interaction:** Mounted Top-Layer popover dropdowns inside the host card's Shadow DOM instead of `document.body` so Home Assistant's modal dialog inertness never blocks clicks on the dropdown backdrop or source options, fixed the trigger toggle check, and deferred background card re-renders while a source dropdown is open.

## [v1.0.0-rc21] - 2026-12-14

### Added
- **Home overview attention animations with seen tracking:** Added a subtle, motion-safe breathing pulse around the icon badge on important unseen alerts (weather warnings, safety/problem alerts, active camera detections, open or unlocked vehicles, critical indoor air quality, and system health issues). Alerts are automatically marked as seen when tapping the tile or visiting the destination popup or view, re-animate if a warning escalates or changes, and clean up automatically once resolved.
- **Native confirmation dialogs for sensitive actions:** Added native Home Assistant confirmation popups before preheating a vehicle from the Home overview or vehicle card, unlocking a vehicle or operating its trunk, triggering a camera siren, and running bulk "Open all" or "Close all" blind actions.
- **Music card source selector:** Added a clickable source pill in the Music card hero bar for speakers that support source selection (such as switching a soundbar between TV and Music Assistant Queue).

### Improved
- **Dashboard runtime performance:** Cached room entity discovery per registry snapshot in area cards, added throttling and single-pass rendering across Home quick launcher, media player, weather, and energy price cards, pre-indexed device siblings in the sensors directory, stopped 2–5 second full DOM rebuilds during playback in the mini player and music card, and scoped global scroll memory listeners to view containers.
- **Automatic browser storage hygiene:** Added centralized storage maintenance that cleans up legacy per-activation scene palette keys, consolidates scene palettes into one bounded entry, validates stored filter preferences, caps scroll history, and prunes stale per-area device filters.
- **Light mode contrast and keyboard accessibility:** Replaced dark-only green and indigo accent colors and brightness-based hovers with theme-aware styles, and added keyboard support and focus indicators across scene, cover, area, navbar, and vehicle cards.

### Fixed
- **Active media popup source dropdown:** Rendered media player and music source dropdowns in the browser Top Layer using the native Popover API so menus always appear above Home Assistant dialogs such as the Active media popup.
- **Blinds bulk actions safety:** Excluded garage doors, gates, and door covers from Home Blinds quick-launcher and popup bulk open/close actions.
- **Weather warnings and forecast reliability:** Fixed substring misclassifications in weather warning icons and levels (preventing words like "risk", "advisory", "cleared", or city names containing brand substrings from misbehaving), stopped caching transient forecast fetch failures for 10 minutes, capped the forecast cache, and displayed wind gusts on the wind metric tile.
- **Home indoor air quality filtering:** Excluded outdoor sensors, outdoor areas, and weather-device sensors from triggering false Home indoor air alerts.
- **Music card queue and search stability:** Fixed automatic queue refreshes when tracks change, prevented background library/queue requests from clearing active search input focus, preserved scroll position on the Speakers tab, and added missing Audiobook translations.
- **Strategy and card bug fixes:** Wrapped the Lights view popup inside a proper section, fixed missing vehicle exclusions on navbar Energy detection across secondary and system views, excluded vehicle batteries from System health low-battery alerts, stopped healthy binary battery sensors from showing "Low battery" on Devices, fixed persisted Sensors filter resets on initial load, fixed energy price empty-array discovery and multi-touch scrubbing, fixed stuck volume drag state on forced renders, and fixed `ResizeObserver` leaks across filter strips.

## [v1.0.0-rc20] - 2026-12-14

### Added
- **Expected-unavailable and unavailable-only exclusions:** Automatically ignores tomorrow/next-day electricity price sensors (`system.ignore_expected_unavailable: true`) that are normally unavailable before daily spot-price publication (~13:00 CET) while still monitoring primary current-price sensors. Also adds unavailable-only opt-out controls via the `ignore_unavailable` Home Assistant label (`system.ignore_unavailable_label`) and `system.unavailable_excluded_entities`, `system.unavailable_excluded_devices`, and `system.unavailable_excluded_labels`, keeping tagged entities visible everywhere else in the dashboard.

## [v1.0.0-rc19] - 2026-12-14

### Added
- **Unavailable alert cooldown (`system.unavailable_min_minutes`):** Added a configurable cooldown (default `15` minutes, set `0` for immediate alerts) requiring an entity to stay `unavailable` continuously before surfacing in Needs attention, Unavailable, Devices, Home quick launcher, More summary, or the More navigation badge, with automatic timers that wake up as soon as the cooldown elapses.

## [v1.0.0-rc18] - 2026-12-13

### Fixed
- **Weather view two-column layout on wide screens:** Moved the CSS container query root from `:host` to an internal `.weather-root` wrapper (avoiding Shadow DOM `:host` container-name issues) and lowered the full-view two-column threshold to `660px` so unfolded foldables, tablets, and desktop screens consistently show the side-by-side two-column weather layout.

## [v1.0.0-rc17] - 2026-12-13

### Improved
- **Weather navigation tile alert badge:** Replaced the numeric count badge (`1`) on the Weather tile with an exclamation icon badge colored to match the active warning severity level (yellow with high-contrast dark icon, orange, or red).

## [v1.0.0-rc16] - 2026-12-13

### Improved
- **System health and unavailable alerts:** Ignored unavailable entities belonging to discovered vehicle devices by default (`system.ignore_vehicle_unavailable: true`) across Needs attention, Unavailable, Devices, Home quick launcher, More summary, and the More navigation badge, preventing sleeping or conditional EV sensors (such as time to arrival or time to full charge) from creating permanent unavailable noise while keeping vehicle software updates and battery alerts active.

## [v1.0.0-rc15] - 2026-12-13

### Improved
- **Weather popup wide-screen layout:** Upgraded the compact Weather popup to a balanced 2x2 container-responsive grid on tablets and desktop (current conditions beside hourly forecast, Sun beside Moon), capped the Sun arc height so Sun and Moon match cleanly, expanded the desktop Weather popup width, and switched weather card breakpoints to CSS container queries so layouts adapt to their actual container width.

## [v1.0.0-rc14] - 2026-12-13

### Improved
- **Mini player exit animations:** Added a persistent Shadow DOM exit-animation layer so leaving animations play smoothly to completion without being cut short by view switches or Home Assistant updates, matching the expanded bar's reverse slide-down exit and adding a matching shrink-out exit animation for the minimized corner button when playback ends or when entering the Media view.

## [v1.0.0-rc13] - 2026-12-13

### Fixed
- **Energy price threshold naming:** Removed redundant device name prefixes (such as integration device names) from the Energy view's price threshold controls, displaying concise localized labels ("Low threshold", "Medium threshold", and "High threshold" in English; "Lav grænse", "Mellem grænse", and "Høj grænse" in Danish) for auto-discovered thresholds and stripping leading device names from manually configured threshold entities.

## [v1.0.0-rc12] - 2026-12-13

### Improved
- **Home media launcher tile:** Unified the Home quick launcher's "Media" tile with the mini player's shared media-activity engine so both apply the exact same 3-minute pause grace window, speaker group leader deduplication, Sonos/soundbar TV-audio passthrough suppression, and automatic expiry timer when paused playback times out.

## [v1.0.0-rc11] - 2026-12-13

### Fixed
- **Mini player Sonos soundbar TV-audio handoff:** Stopped caching playing snapshots for TV-audio passthrough soundbars and tracks recent TV-audio passthrough state across reloads, so a Sonos soundbar leaving TV audio into `idle` or `paused` 15–30 minutes after the TV turns off no longer re-appears as a phantom paused player.
- **Mini player paused TV & pause-expiry persistence:** Suppresses same-area TV-audio passthrough soundbars once the TV's 3-minute pause grace expires, and persists pause timestamps in `localStorage` so expired paused players do not reappear after page reloads or transient `off`/`standby`/`unavailable` reconnects.

## [v1.0.0-rc10] - 2026-12-13

### Added
- **Location-aware sun and moon astronomy:** Dynamically calculates dawn, sunrise, solar noon, sunset, dusk, daylight duration, live solar elevation, and azimuth using NOAA/Meeus solar ephemeris whenever the selected weather location is away from Home (including midnight sun and polar night handling), mirrors the moon disc automatically on the Southern Hemisphere, and supports optional `latitude`, `longitude`, and `timezone` fields on `weather.locations`.

### Improved
- **Weather card missing-coordinate and timezone handling:** Keeps Home Assistant's `sun.sun` entity when at or near Home, hides the Sun card cleanly for remote static locations that expose no coordinates (expanding the Moon card to full width in compact mode), and formats hourly, solar, and lunar timestamps in the selected location's timezone when available.

## [v1.0.0-rc09] - 2026-12-13

### Fixed
- **Mini player minimized state:** Preserves the minimized corner button across all dashboard view switches (including visiting the Media view and page reloads), retains live Home Assistant state during view transitions to prevent flicker, and only resets once all active media playback actually stops.

## [v1.0.0-rc08] - 2026-12-13

### Improved
- **Strategy configuration defaults:** Added `navigation.media_require_area` explicitly to the default strategy configuration and updated the README configuration reference to match all supported sections.

### Fixed
- **Media view exclusions:** Passed `exclusions.entities` and `exclusions.labels` properly to the Music Assistant card on the Media view instead of undefined top-level keys.

### Breaking changes
- **Strategy option naming cleanup:** Replaced legacy third-party card names and consolidated domain options before the 1.0.0 stable release:
  - `navigation.use_navbar_card` is now `navigation.use_navbar`
  - `navigation.use_bubble_popups` is now `navigation.use_popups`
  - `home.weather_entity` is now `weather.entity`
  - `home.all_lights_entity` is now `lighting.all_lights_entity`

## [v1.0.0-rc07] - 2026-12-13

### Added
- **Zero-config electricity price discovery:** Automatically discovers electricity price devices across integrations (including Danish Energy Prices, Energi Data Service, Nordpool, Stromligning, Tibber, and EPEX Spot) and pairs sibling entities on the same Home Assistant device for price level, daily min/max highlights, cheapest continuous window, and editable low/medium/high threshold controls without manual YAML.
- **Energy price breakdown:** Automatically displays a color-coded current price breakdown bar and component chips (spot price, grid tariff with charge owner, system and transmission tariffs, electricity tax, and surcharge, plus price area and VAT status) inside the interactive energy price card whenever breakdown attributes are present.
- **Cheapest window live highlights:** Adds the cheapest continuous window to Energy daily highlights, highlights the planner bar with an "Active now" badge when the cheapest window is active, and surfaces live "Cheapest window now" status and EV cheap-power hints on the Home quick launcher.

### Improved
- **Energy price card standalone discovery and 15-minute resolution:** Automatically resolves sibling threshold numbers, price level, and cheapest window entities directly from the sensor's Home Assistant device even when used standalone, updates chart colors and threshold lines immediately when threshold sliders change, and scales x-axis hour labels and bar spacing cleanly for 15-minute (96/192-slot) price data.
- **Weather card UV index and region labels:** Automatically pairs sibling UV index sensors on the same weather device (such as Dynamic Weather's UV index sensor) as a fallback when UV is not exposed as a weather entity attribute, and filters raw out-of-region codes from location subtitles.

## [v1.0.0-rc06] - 2026-12-13

### Fixed
- **Subview back navigation:** Removed hardcoded `back_path` overrides across Weather, Lights, Climate, Security, Sensors, Calendar, Automations, System, Room, and Vehicle subviews so the top-left back arrow always returns to the actual previous view via browser history instead of jumping to More.
- **Popup-to-full-view back history:** Clears active popup URL hashes (such as `#weather` or `#active-lights`) before navigating to a full view from popup header buttons, so pressing Back returns cleanly to the previous view without re-opening the popup.

## [v1.0.0-rc05] - 2026-12-13

### Added
- **Multi-location weather switcher:** Automatically prioritizes the logged-in user's dynamic weather location followed by static locations across the Home weather badge, Weather popup, Weather view, and More overview, with a scrollable chip switcher, per-location alert dots, and optional manual configuration under `weather.locations`.
- **Home weather warning tile:** Surfaces a live, severity-colored weather warning tile (yellow, orange, or red) in the Home quick launcher whenever the active user's location or Home has an active alert, deduplicating shared region warnings and opening directly on the affected location when tapped.

### Improved
- **Weather warnings and dynamic caching:** Automatically pairs weather warning sensors on the same Home Assistant device (with fallback matching for standalone alert integrations such as MeteoAlarm), displays multi-warning severity banners with expandable descriptions, impacts, and instructions, scopes measured outdoor sensors to Home, and refreshes cached forecasts automatically when a dynamic location moves.

## [v1.0.0-rc04] - 2026-12-13

### Improved
- **Music card queue list:** Automatically loads up to 20 upcoming queue items (starting from the current track index) when supported by Home Assistant's Music Assistant integration, and resolves nested album artwork on queued tracks.

### Fixed
- **Music card queue accuracy:** Queries the active group leader instead of a follower's stale queue, prevents out-of-order responses and stale caches when skipping tracks or toggling shuffle/repeat, retries automatically on brief Music Assistant sync lag, and stops showing an old inactive Music Assistant queue as "Now playing" when playback comes from an external source such as Spotify Connect or the Sonos app.

## [v1.0.0-rc03] - 2026-12-13

### Improved
- **Mini player volume slider:** Added tap-versus-slide gesture disambiguation across the mute and close buttons so sliding horizontally anywhere on the volume pill—including over the mute icon at low volumes—always grabs the volume slider without accidentally muting or closing, while clean taps still mute or close as expected.

### Fixed
- **Home overview launcher tiles:** Cleared prior tile tracking on view navigation and suppressed entrance fade-in animations during initial page load so contextual tiles such as Media render immediately alongside all other Home tiles instead of fading in solo.

## [v1.0.0-rc02] - 2026-12-13

### Fixed
- **Mini player stale paused and idle speakers:** Stopped surfacing idle speakers that were not actively observed playing, prevented background wake-ups or `paused` to `idle` state timeouts from resetting the 3-minute pause countdown, cross-checked track position timestamps against reconnects, and immediately re-evaluated expired pause timers when returning to the app.

## [v1.0.0-rc01] - 2026-12-13

### Improved
- **Mini player pause grace window:** Keeps recently paused players (including Music Assistant and Sonos players that report `idle` on pause) visible in the mini player for 3 minutes with cached track details and a one-tap Play button, then automatically animates the bar away once the grace period expires.

### Fixed
- **HACS beta update detection:** Switched pre-release tags to 2-digit alphanumeric suffixes (`-rc01`, `-beta01`) so every new pre-release always sorts first in GitHub's Releases API and appears immediately in HACS.

## [v1.0.0-beta.10] - 2026-12-13

### Improved
- **Mini player pause grace window:** Keeps recently paused players (including Music Assistant and Sonos players that report `idle` on pause) visible in the mini player for 3 minutes with cached track details and a one-tap Play button, then automatically animates the bar away once the grace period expires.

## [v1.0.0-beta.9] - 2026-12-13

### Improved
- **Speaker grouping layout:** Centered check and plus icons cleanly inside their checkboxes across both the mini player and music card, and aligned the mini player's per-speaker volume slider flush under the checkbox to match the music card.

### Fixed
- **Mini player speaker group:** Replaced the invisible blocking backdrop with a non-blocking outside interaction listener that animates the drawer closed in-place, so tapping the navigation bar or scrolling works on the very first tap.

## [v1.0.0-beta.8] - 2026-12-13

### Improved
- **Mini player minimized icon:** Always uses a consistent `mdi:speaker-play` icon on the minimized corner button regardless of the active TV app or speaker so it is always recognizable as the mini player.
- **Volume icons:** Replaced the wave-less low-volume icon with sound-wave speaker icons (`mdi:volume-medium` / `mdi:volume-high`) across the mini player, TV media card, and music card.
- **Mini player swipe precision:** Made the `1/2` player count a non-clickable indicator, added an 18 px directional touch-slop deadzone, and switched to proportional 25% drag thresholds with instantaneous release-velocity detection so taps reliably open more-info without accidental player switches.

## [v1.0.0-beta.7] - 2026-12-13

### Improved
- **Mini player volume:** Replaced the narrow bar with a full-pill wash slider inspired by the Area card, letting you slide anywhere across the pill with a live percentage pill, hairline fill, and Escape-to-close support.
- **Mini player speaker group:** Added spring open and smooth exit animations to the speaker group drawer, and automatically dismiss it when swiping the mini player.
- **Mini player transitions:** Keeps the mini player stationary across normal dashboard views while animating smoothly out when entering Media and back in when leaving Media.

### Fixed
- **Mini player swipe:** Eliminated deadzone sign-flip jitter and batched pointer frames with `requestAnimationFrame` and GPU `translate3d` for smooth 120 Hz swiping.
- **Mini player tap reliability:** Raised touch slop and swipe velocity thresholds so tapping the mini player for more-info no longer triggers accidental player switches.

## [v1.0.0-beta.6] - 2026-12-13

### Improved
- **TV media card & mini player:** Automatically reads configured app artwork (`entity_picture`) and friendly app names from sibling Android TV Remote entities on the same device or area, with resilient fallback to Material Design Icons whenever no valid image is available or an image fails to load.

## [v1.0.0-beta.5] - 2026-12-13

### Added
- **Android TV apps:** Added built-in app name and icon mapping for common global, Nordic, Google TV, and Sony TV package IDs, with automatic lookup in sibling Android TV Remote entities and readable fallback humanization for unknown packages.
- **Music player:** Added instant spinner and loading status feedback when pressing Play after a pause so speaker wake-up is immediately visible.

### Fixed
- **Mini player:** Fixed the volume slider collapsing to 0 px height inside the volume bar and prioritized active passthrough soundbar volume when controlling TVs.
- **Mini player:** Prevented the pop-in animation from replaying during page navigation so enter and exit transitions only trigger when playback actually starts or stops.

## [v1.0.0-beta.4] - 2026-12-13

### Added
- **Calendar tile:** Upgraded Home overview calendar discovery to Home Assistant's `calendar.get_events` service with smart same-day prioritization, dedicated "All day" labels, and "+N today" counts when timed and all-day events share the same day.
- **Mini player:** Added smooth appear, exit, and speaker-group drawer animations, and included active TVs in `on` state with automatic soundbar passthrough deduplication and speaker grouping inheritance.

### Improved
- **TV media card:** Deduplicated repeated app and source labels and replaced the browser `<select>` with a compact, theme-native source popover menu.
- **Blinds & Climate view:** Matched cover card width and 2-row height to thermostat and air purifier tiles on Climate, and locked the Blinds popup to a balanced 2-column grid on wider screens.
- **Automations view:** Made "By area" with Floor and Area headings the default view while keeping quick filter chips for Recent, Running, and Off.

## [v1.0.0-beta.3] - 2026-12-13

### Added
- **TV media card:** Introduced the first-party `custom:mj-media-player-card` for TVs, smart displays, and standalone players across Media, Room views, and the Active media popup — calm single-row layout with a power button when off, full playback, source picker, and volume controls when active.
- **Floor grouping:** Added Floor headings in Home Assistant's registry order to Active lights, Blinds, and Security popups as well as the Devices, Batteries, Sensors, and Automations views.

### Improved
- **Responsive popups:** Added container-query column grids in `custom:mj-popup-card` so Active lights scales 2 -> 3 -> 4 columns, Cameras display side-by-side on wide screens, and Blinds and Security popups scale cleanly across phone, unfolded foldable, tablet, and desktop.
- **Blinds card:** Added responsive container layouts so buttons no longer stretch across wide screens.
- **Quick launcher:** Switched wide-screen launcher grids from `auto-fit` to `auto-fill` so single active tiles (such as Active lights on the Lights view) keep a compact card width.
- **Energy view:** Removed the redundant "Electricity prices" heading above the energy price card when a custom price card renders its own header.

## [v1.0.0-beta.2] - 2026-12-13

### Improved
- **Mini player:** Dismissed the speaker group popup automatically when clicking outside it, clicking the mini player bar, or pressing Escape, without triggering underlying dashboard cards.
- **Release workflow:** Added local Node.js 22 and `esbuild` build verification plus `scripts/release.py` for one-command HACS beta and stable releases.

## [v1.0.0-beta.1] - 2026-12-13

### Added
- **Initial HACS release:** Registry-driven Home Assistant Lovelace dashboard strategy (`custom:mj-home`) with zero third-party HACS dependencies, single-file `esbuild` bundle, full English and Danish localization, and first-party custom cards suite.
