/**
 * MJ Devices Card
 * Native-look, human-friendly Home Assistant device directory card.
 *
 * Features:
 * - Room-scoped (area_id) or full-home mode following Home Assistant's Floor & Area order.
 * - One clean row per physical device: smart icon, name, manufacturer/model, battery pill,
 *   pending update indicator, and offline/unavailable alert (zero noise when healthy).
 * - Direct navigation to Home Assistant's native device detail page (/config/devices/device/<id>).
 * - Interactive filter pills (All / Battery / Attention) persisted per card in localStorage.
 * - Full Home Assistant visual UI editor (getConfigForm) and multilingual en / da i18n.
 */

import { localizeAreaName, localizeDeviceName } from "../strategy/helpers/localization.js";
import { pruneStaleAreaFilterKeys } from "../strategy/helpers/storage.js";
import {
  createUnavailableFilterContext,
  evaluateUnavailableCooldown,
  isHassAdminUser,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
import {
  getCardEnterCss,
  getChevronHoverCss,
  getDropdownTriggerCss,
  getFilterChipCss,
  getInteractiveTileCss,
  getMorphToolbarCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSearchToggleCss,
  getSharedKeyframesCss,
  getStripOverflowFadeCss,
  renderFilterChipHtml,
  renderMorphSearchOverlayHtml,
} from "./shared/card_styles.js";
import {
  attachStripOverflowFade,
  escapeHtml,
  navigateToDashboardPath,
  openTopLayerDropdownMenu,
  renderWithPersistentStyle,
  resolveCardLanguage as resolveLanguage,
  resolveFloorIcon,
  syncMorphToolbarState,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";
import { discoverLogicGroupMatrix } from "../strategy/helpers/integrations.js";

const TRANSLATIONS = {
  en: {
    "card.default_title": "Devices",
    "card.description": "Human-friendly native-look device list with battery, update, and health indicators.",
    "filter.all": "All",
    "filter.battery": "Battery",
    "filter.attention": "Attention",
    "status.update_available": "Update",
    "status.offline": "Offline",
    "status.unavailable": "Unavailable",
    "status.low_battery": "Low battery",
    "status.overlay_active": "Overlay active",
    "action.sync_leds": "Sync LEDs",
    "empty.no_devices": "No devices found",
    "empty.no_matches": "No devices match this filter",
    "section.unassigned": "Other devices",
    "section.other_areas": "Other areas",
    "search.placeholder": "Search devices...",
    "search.toggle": "Search devices",
    "search.close": "Close search",
    "search.clear": "Clear search",
    "search.clear_filter": "Clear filter",
    "editor.title": "Title",
    "editor.area_id": "Area (optional)",
    "editor.low_battery_threshold": "Low battery threshold (%)",
    "editor.show_filters": "Show filter pills",
    "editor.show_manufacturer": "Show model subtitle",
    "editor.show_unassigned": "Show unassigned devices",
    "editor.compact": "Compact rows",
  },
  da: {
    "card.default_title": "Enheder",
    "card.description": "Overskuelig enhedsliste i native stil med batteri-, opdaterings- og statusindikatorer.",
    "filter.all": "Alle",
    "filter.battery": "Batteri",
    "filter.attention": "Opmærksomhed",
    "status.update_available": "Opdatering",
    "status.offline": "Offline",
    "status.unavailable": "Utilgængelig",
    "status.low_battery": "Lavt batteri",
    "status.overlay_active": "Overlay aktivt",
    "action.sync_leds": "Synk. LEDs",
    "empty.no_devices": "Ingen enheder fundet",
    "empty.no_matches": "Ingen enheder matcher filteret",
    "section.unassigned": "Øvrige enheder",
    "section.other_areas": "Øvrige områder",
    "search.placeholder": "Søg i enheder...",
    "search.toggle": "Søg i enheder",
    "search.close": "Luk søgning",
    "search.clear": "Ryd søgning",
    "search.clear_filter": "Fjern filter",
    "editor.title": "Titel",
    "editor.area_id": "Område (valgfrit)",
    "editor.low_battery_threshold": "Grænse for lavt batteri (%)",
    "editor.show_filters": "Vis filterknapper",
    "editor.show_manufacturer": "Vis model som undertitel",
    "editor.show_unassigned": "Vis enheder uden område",
    "editor.compact": "Kompakte rækker",
  },
};

const DOMAIN_ICON_PRIORITY = [
  ["light", "mdi:lightbulb-outline"],
  ["climate", "mdi:thermostat"],
  ["cover", "mdi:blinds-horizontal"],
  ["fan", "mdi:air-purifier"],
  ["media_player", "mdi:speaker"],
  ["camera", "mdi:cctv"],
  ["lock", "mdi:lock-outline"],
  ["siren", "mdi:bullhorn-outline"],
  ["switch", "mdi:toggle-switch-outline"],
  ["binary_sensor", "mdi:motion-sensor"],
  ["sensor", "mdi:gauge"],
  ["button", "mdi:gesture-tap-button"],
  ["update", "mdi:package-up"],
];

function translate(translationKey, language = "en") {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  return dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
}

function getBatteryIcon(percentage, isLow) {
  if (isLow) {
    return "mdi:battery-alert";
  }
  if (percentage === null || Number.isNaN(percentage)) {
    return "mdi:battery";
  }
  const roundedStep = Math.min(100, Math.max(10, Math.round(percentage / 10) * 10));
  return roundedStep === 100 ? "mdi:battery" : `mdi:battery-${roundedStep}`;
}

function navigateToPath(navigationPath) {
  triggerHaptic("selection");
  navigateToDashboardPath(navigationPath);
}

class MjDevicesCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._activeFilter = "all";
    this._searchOpen = false;
    this._searchQuery = "";
    this._lastRenderSignature = "";
    this._hassThrottleTimer = null;
    this._unavailableExpiryTimer = null;
    this._unavailableExpiryTargetAt = 0;
    this._stripOverflowCleanup = null;
    this._hasPrunedAreaStorage = false;
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._hass && this._config) {
      this._lastRenderSignature = "";
      this._render();
    }
  }

  disconnectedCallback() {
    if (this._closeFilterDropdown) {
      this._closeFilterDropdown();
      this._closeFilterDropdown = null;
    }
    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    if (this._hassThrottleTimer !== null) {
      window.clearTimeout(this._hassThrottleTimer);
      this._hassThrottleTimer = null;
    }
    if (this._unavailableExpiryTimer !== null) {
      window.clearTimeout(this._unavailableExpiryTimer);
      this._unavailableExpiryTimer = null;
    }
    this._unavailableExpiryTargetAt = 0;
  }

  _syncUnavailableExpiryTimer(soonestExpiryMs) {
    if (!soonestExpiryMs || soonestExpiryMs <= 0 || !this.isConnected) {
      if (this._unavailableExpiryTimer !== null) {
        window.clearTimeout(this._unavailableExpiryTimer);
        this._unavailableExpiryTimer = null;
      }
      this._unavailableExpiryTargetAt = 0;
      return;
    }
    if (
      this._unavailableExpiryTimer !== null &&
      this._unavailableExpiryTargetAt === soonestExpiryMs
    ) {
      return;
    }
    if (this._unavailableExpiryTimer !== null) {
      window.clearTimeout(this._unavailableExpiryTimer);
      this._unavailableExpiryTimer = null;
    }
    this._unavailableExpiryTargetAt = soonestExpiryMs;
    const delayMs = Math.min(2147483000, Math.max(250, soonestExpiryMs - Date.now() + 150));
    this._unavailableExpiryTimer = window.setTimeout(() => {
      this._unavailableExpiryTimer = null;
      this._unavailableExpiryTargetAt = 0;
      if (this.isConnected && this._hass) {
        const nextSignature = this._computeRenderSignature();
        if (nextSignature !== this._lastRenderSignature) {
          this._lastRenderSignature = nextSignature;
          this._render();
        }
      }
    }, delayMs);
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        { name: "area_id", selector: { area: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            {
              name: "low_battery_threshold",
              selector: { number: { min: 5, max: 50, step: 5, unit_of_measurement: "%" } },
            },
            { name: "show_filters", selector: { boolean: {} } },
            { name: "show_manufacturer", selector: { boolean: {} } },
            { name: "show_unassigned", selector: { boolean: {} } },
            { name: "compact", selector: { boolean: {} } },
          ],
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
      title: "",
      low_battery_threshold: 20,
      show_filters: true,
      show_manufacturer: true,
      show_unassigned: false,
      embedded: false,
    };
  }

  setConfig(config) {
    this._config = {
      title: "",
      area_id: null,
      low_battery_threshold: 20,
      show_filters: true,
      show_manufacturer: true,
      show_unassigned: false,
      embedded: false,
      unavailable_min_minutes: 15,
      ignore_vehicle_unavailable: true,
      ignore_expected_unavailable: true,
      ignore_unavailable_label: "ignore_unavailable",
      unavailable_excluded_entities: [],
      unavailable_excluded_devices: [],
      unavailable_excluded_labels: [],
      vehicle_label: "vehicle",
      vehicle_device_ids: [],
      vehicle_device_names: [],
      vehicle_entities: [],
      excluded_devices: [],
      excluded_areas: [],
      excluded_labels: [],
      compact: false,
      ...(config || {}),
    };
    this._activeFilter = this._loadSavedFilter();
    this._lastRenderSignature = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) {
      return;
    }
    if (!this._lastRenderSignature) {
      this._lastRenderSignature = this._computeRenderSignature();
      this._render();
      return;
    }
    if (!this.isConnected) {
      return;
    }
    if (this._hassThrottleTimer !== null) {
      return;
    }
    this._hassThrottleTimer = window.setTimeout(() => {
      this._hassThrottleTimer = null;
      if (!this.isConnected || !this._hass) {
        return;
      }
      const nextSignature = this._computeRenderSignature();
      if (nextSignature !== this._lastRenderSignature) {
        this._lastRenderSignature = nextSignature;
        this._render();
      }
    }, 250);
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
    };
  }

  _storageKey() {
    const scope = this._config?.area_id || "all_areas";
    return `mj_devices_card:${scope}:filter`;
  }

  _loadSavedFilter() {
    try {
      const savedValue = window.localStorage?.getItem(this._storageKey());
      if (savedValue === "all" || savedValue === "battery" || savedValue === "attention") {
        return savedValue;
      }
    } catch {
      // Ignore storage access errors in restricted/private contexts.
    }
    return "all";
  }

  _saveFilter(filterValue) {
    try {
      window.localStorage?.setItem(this._storageKey(), filterValue);
    } catch {
      // Ignore storage access errors in restricted/private contexts.
    }
  }

  _collectDeviceRecords() {
    const hass = this._hass;
    if (!hass?.devices) {
      return [];
    }

    const excludedDevices = new Set(this._config.excluded_devices || []);
    const excludedAreas = new Set(this._config.excluded_areas || []);
    const excludedLabels = new Set(this._config.excluded_labels || []);
    const targetAreaId = this._config.area_id || null;
    const lowThreshold = Number(this._config.low_battery_threshold ?? 20);
    const minUnavailableMs = resolveUnavailableMinMs(this._config);
    const nowMs = Date.now();
    const unavailableContext = createUnavailableFilterContext(hass, this._config);
    let soonestUnavailableExpiryMs = 0;

    const devices = hass.devices || {};
    const getDeviceChain = (startDeviceId) => {
      const chain = [];
      const seen = new Set();
      let currentId = startDeviceId || null;
      let depth = 0;
      while (currentId && !seen.has(currentId) && depth < 6) {
        seen.add(currentId);
        const dev = devices[currentId];
        if (!dev) {
          break;
        }
        chain.push(dev);
        currentId = dev.parent_device_id || null;
        depth += 1;
      }
      return chain;
    };
    const resolveDeviceArea = (deviceId) => {
      for (const dev of getDeviceChain(deviceId)) {
        if (dev.area_id) {
          return dev.area_id;
        }
      }
      return null;
    };
    const resolveEffectiveDeviceId = (deviceId, visitedIds = new Set(), depth = 0) => {
      if (!deviceId || visitedIds.has(deviceId) || depth >= 6) {
        return deviceId;
      }
      visitedIds.add(deviceId);
      const dev = devices[deviceId];
      if (!dev?.parent_device_id) {
        return deviceId;
      }
      const parentArea = resolveDeviceArea(dev.parent_device_id);
      if (!dev.area_id || dev.area_id === parentArea) {
        return resolveEffectiveDeviceId(dev.parent_device_id, visitedIds, depth + 1);
      }
      return deviceId;
    };

    // Index active non-hidden entities by effective parent device_id once per registry snapshot.
    const deviceIndexCacheKey = `${targetAreaId || ""}|${(this._config.excluded_devices || []).join(",")}|${(this._config.excluded_areas || []).join(",")}|${(this._config.excluded_labels || []).join(",")}`;
    let entityIdsByDevice = null;
    if (
      this._deviceRegistryIndexCache &&
      this._deviceRegistryIndexCache.cacheKey === deviceIndexCacheKey &&
      this._deviceRegistryIndexCache.entitiesRef === hass.entities &&
      this._deviceRegistryIndexCache.devicesRef === hass.devices
    ) {
      entityIdsByDevice = this._deviceRegistryIndexCache.entityIdsByDevice;
    } else {
      entityIdsByDevice = new Map();
      for (const [entityId, entityEntry] of Object.entries(hass.entities || {})) {
        const rawDeviceId = entityEntry?.device_id;
        if (!rawDeviceId) {
          continue;
        }
        if (entityEntry.hidden === true || entityEntry.hidden_by != null || entityEntry.disabled_by != null) {
          continue;
        }
        const effectiveDeviceId = resolveEffectiveDeviceId(rawDeviceId);
        if (!entityIdsByDevice.has(effectiveDeviceId)) {
          entityIdsByDevice.set(effectiveDeviceId, []);
        }
        entityIdsByDevice.get(effectiveDeviceId).push({ entityId, entityEntry });
      }
      this._deviceRegistryIndexCache = {
        cacheKey: deviceIndexCacheKey,
        entitiesRef: hass.entities,
        devicesRef: hass.devices,
        entityIdsByDevice,
      };
    }

    const entitiesByDevice = new Map();
    for (const [deviceId, entries] of entityIdsByDevice.entries()) {
      const liveEntries = [];
      for (const { entityId, entityEntry } of entries) {
        const stateObj = hass.states?.[entityId];
        if (stateObj) {
          liveEntries.push({ entityId, entityEntry, stateObj });
        }
      }
      if (liveEntries.length > 0) {
        entitiesByDevice.set(deviceId, liveEntries);
      }
    }

    const records = [];
    for (const deviceEntry of Object.values(devices)) {
      if (!deviceEntry) {
        continue;
      }
      // Collapse child/sub-devices into their parent unless explicitly placed in a different area.
      if (deviceEntry.parent_device_id) {
        const parentArea = resolveDeviceArea(deviceEntry.parent_device_id);
        if (!deviceEntry.area_id || deviceEntry.area_id === parentArea) {
          continue;
        }
      }
      const chain = getDeviceChain(deviceEntry.id);
      if (chain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
        continue;
      }
      if (excludedLabels.size > 0) {
        const inheritedLabels = chain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : []));
        if (inheritedLabels.some((labelId) => excludedLabels.has(labelId))) {
          continue;
        }
      }

      const deviceAreaId = resolveDeviceArea(deviceEntry.id);
      if (targetAreaId) {
        if (deviceAreaId !== targetAreaId) {
          continue;
        }
      } else {
        if (deviceAreaId && excludedAreas.has(deviceAreaId)) {
          continue;
        }
        if (!deviceAreaId && !this._config.show_unassigned) {
          continue;
        }
      }

      const deviceEntities = entitiesByDevice.get(deviceEntry.id) || [];
      if (deviceEntities.length === 0) {
        continue;
      }

      let batteryPercentage = null;
      let batteryText = null;
      let isLowBattery = false;
      let hasBattery = false;
      let hasPendingUpdate = false;
      let isOffline = false;
      let hasUnavailable = false;
      const domainSet = new Set();

      for (const { entityId, entityEntry, stateObj } of deviceEntities) {
        const domain = entityId.split(".")[0];
        domainSet.add(domain);
        const stateValue = stateObj?.state;
        const deviceClass = stateObj?.attributes?.device_class;
        const lowerId = entityId.toLowerCase();

        if (
          stateValue === "unavailable" &&
          !shouldIgnoreUnavailableEntity(
            entityId,
            entityEntry,
            stateObj,
            chain,
            unavailableContext
          )
        ) {
          const cooldown = evaluateUnavailableCooldown(stateObj, minUnavailableMs, nowMs);
          if (cooldown.isEligible) {
            hasUnavailable = true;
          } else if (
            cooldown.expiresAtMs &&
            (soonestUnavailableExpiryMs === 0 || cooldown.expiresAtMs < soonestUnavailableExpiryMs)
          ) {
            soonestUnavailableExpiryMs = cooldown.expiresAtMs;
          }
        }

        if (domain === "sensor" && deviceClass === "battery") {
          hasBattery = true;
          const trimmedVal = String(stateValue ?? "").trim();
          const parsedNumber = trimmedVal !== "" ? Number(trimmedVal) : Number.NaN;
          if (!Number.isNaN(parsedNumber)) {
            const roundedPercent = Math.round(parsedNumber);
            if (batteryPercentage === null || roundedPercent < batteryPercentage) {
              batteryPercentage = roundedPercent;
              batteryText = `${batteryPercentage}%`;
            }
            if (parsedNumber <= lowThreshold) {
              isLowBattery = true;
            }
          }
        } else if (domain === "binary_sensor" && deviceClass === "battery") {
          hasBattery = true;
          if (stateValue === "on") {
            isLowBattery = true;
          }
        }

        if (domain === "update" && stateValue === "on") {
          hasPendingUpdate = true;
        }

        if (
          (domain === "binary_sensor" &&
            (deviceClass === "connectivity" || lowerId.endsWith("_online")) &&
            stateValue === "off") ||
          (domain === "sensor" &&
            lowerId.endsWith("_node_status") &&
            (stateValue === "dead" || stateValue === "unavailable"))
        ) {
          isOffline = true;
        }
      }

      let icon = "mdi:devices";
      for (const [domain, domainIcon] of DOMAIN_ICON_PRIORITY) {
        if (domainSet.has(domain)) {
          icon = domainIcon;
          break;
        }
      }

      const language = resolveLanguage(this._config, hass);
      const rawDisplayName = deviceEntry.name_by_user || deviceEntry.name || deviceEntry.id;
      const displayName = this._config.localization
        ? localizeDeviceName(deviceEntry.id, rawDisplayName, this._config.localization, language)
        : rawDisplayName;
      const subtitleParts = [];
      if (this._config.show_manufacturer) {
        const modelText = deviceEntry.model || deviceEntry.manufacturer || "";
        if (modelText && modelText.toLowerCase() !== displayName.toLowerCase()) {
          subtitleParts.push(modelText);
        }
      }

      const needsAttention = isLowBattery || hasPendingUpdate || isOffline || hasUnavailable;
      const areaEntry = deviceAreaId ? hass.areas?.[deviceAreaId] : null;
      const resolvedAreaName = areaEntry
        ? this._config.localization
          ? localizeAreaName(areaEntry, this._config.localization, language)
          : areaEntry.name || ""
        : "";

      records.push({
        id: deviceEntry.id,
        name: displayName,
        subtitle: subtitleParts.join(" · "),
        areaId: deviceAreaId,
        areaName: resolvedAreaName,
        icon,
        hasBattery,
        batteryPercentage,
        batteryText,
        isLowBattery,
        hasPendingUpdate,
        isOffline,
        hasUnavailable,
        needsAttention,
      });
    }

    this._syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);
    return records.sort((deviceA, deviceB) => {
      if (deviceA.needsAttention !== deviceB.needsAttention) {
        return deviceA.needsAttention ? -1 : 1;
      }
      return deviceA.name.localeCompare(deviceB.name);
    });
  }

  _computeRenderSignature() {
    const language = resolveLanguage(this._config, this._hass);
    const records = this._collectDeviceRecords();
    const compactDigest = records
      .map(
        (record) =>
          `${record.id}:${record.batteryText || ""}:${record.isLowBattery ? 1 : 0}:${record.hasPendingUpdate ? 1 : 0}:${record.isOffline ? 1 : 0}:${record.hasUnavailable ? 1 : 0}`
      )
      .join("|");
    return `${language}#${this._activeFilter}#${this._searchQuery}#${compactDigest}`;
  }

  _groupRecordsByFloorAndArea(records, language) {
    if (this._config.area_id) {
      return [
        {
          floorTitle: null,
          floorIcon: null,
          areaGroups: [{ groupTitle: null, areaId: this._config.area_id, items: records }],
        },
      ];
    }

    const areas = Object.values(this._hass?.areas || {});
    const floors = Object.values(this._hass?.floors || {});
    const byArea = new Map();
    const unassigned = [];

    for (const record of records) {
      if (record.areaId && this._hass?.areas?.[record.areaId]) {
        if (!byArea.has(record.areaId)) {
          byArea.set(record.areaId, []);
        }
        byArea.get(record.areaId).push(record);
      } else {
        unassigned.push(record);
      }
    }

    const seenAreaIds = new Set();
    const floorSections = [];

    for (const floorEntry of floors) {
      const areaGroups = [];
      for (const areaEntry of areas) {
        if (areaEntry.floor_id === floorEntry.floor_id && !seenAreaIds.has(areaEntry.area_id)) {
          seenAreaIds.add(areaEntry.area_id);
          const items = byArea.get(areaEntry.area_id);
          if (items && items.length > 0) {
            areaGroups.push({
              groupTitle: areaEntry.name,
              groupIcon: areaEntry.icon || "mdi:home-outline",
              areaId: areaEntry.area_id,
              items,
            });
          }
        }
      }
      if (areaGroups.length > 0) {
        floorSections.push({
          floorTitle: floorEntry.name,
          floorIcon: resolveFloorIcon(floorEntry),
          areaGroups,
        });
      }
    }

    const unassignedAreaGroups = [];
    for (const areaEntry of areas) {
      if (!seenAreaIds.has(areaEntry.area_id)) {
        seenAreaIds.add(areaEntry.area_id);
        const items = byArea.get(areaEntry.area_id);
        if (items && items.length > 0) {
          unassignedAreaGroups.push({
            groupTitle: areaEntry.name,
            groupIcon: areaEntry.icon || "mdi:home-outline",
            areaId: areaEntry.area_id,
            items,
          });
        }
      }
    }

    const hasAssignedFloors = floorSections.length > 0;
    if (unassignedAreaGroups.length > 0) {
      floorSections.push({
        floorTitle: hasAssignedFloors ? translate("section.other_areas", language) : null,
        floorIcon: hasAssignedFloors ? "mdi:home-group" : null,
        areaGroups: unassignedAreaGroups,
      });
    }

    if (unassigned.length > 0) {
      floorSections.push({
        floorTitle: hasAssignedFloors ? translate("section.unassigned", language) : null,
        floorIcon: hasAssignedFloors ? "mdi:devices" : null,
        areaGroups: [
          {
            groupTitle: hasAssignedFloors ? null : translate("section.unassigned", language),
            groupIcon: "mdi:home-group",
            areaId: null,
            items: unassigned,
          },
        ],
      });
    }

    return floorSections;
  }

  _renderDeviceRow(record, language) {
    const badgesHtml = [];

    if (record.isOffline || record.hasUnavailable) {
      const label = record.isOffline
        ? translate("status.offline", language)
        : translate("status.unavailable", language);
      badgesHtml.push(
        `<span class="pill pill-warning"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${escapeHtml(label)}</span>`
      );
    }

    if (record.hasPendingUpdate) {
      badgesHtml.push(
        `<span class="pill pill-info"><ha-icon icon="mdi:update"></ha-icon>${escapeHtml(translate("status.update_available", language))}</span>`
      );
    }

    if (record.hasBattery) {
      const batteryIcon = getBatteryIcon(record.batteryPercentage, record.isLowBattery);
      const batteryLabel = record.batteryText || (record.isLowBattery ? translate("status.low_battery", language) : "OK");
      const pillClass = record.isLowBattery ? "pill pill-danger" : "pill pill-neutral";
      badgesHtml.push(
        `<span class="${pillClass}"><ha-icon icon="${batteryIcon}"></ha-icon>${escapeHtml(batteryLabel)}</span>`
      );
    }

    const matrixBundle = discoverLogicGroupMatrix(this._hass, this._config);
    const matrixInfo = matrixBundle.enabled ? matrixBundle.byDeviceId.get(record.id) : null;
    if (
      matrixInfo?.overlayActiveBinarySensor &&
      this._hass?.states?.[matrixInfo.overlayActiveBinarySensor]?.state === "on"
    ) {
      badgesHtml.push(
        `<span class="pill pill-info"><ha-icon icon="mdi:layers-triple"></ha-icon>${escapeHtml(translate("status.overlay_active", language))}</span>`
      );
    }
    const isAdminUser = isHassAdminUser(this._hass);
    if (isAdminUser && matrixInfo?.syncLedsButton) {
      badgesHtml.push(
        `<span class="pill pill-neutral matrix-sync-pill" role="button" tabindex="0" data-matrix-sync="${escapeHtml(matrixInfo.syncLedsButton)}" title="${escapeHtml(translate("action.sync_leds", language))}"><ha-icon icon="mdi:led-on"></ha-icon>${escapeHtml(translate("action.sync_leds", language))}</span>`
      );
    }

    const rowClass = record.needsAttention ? "device-row attention" : "device-row";
    const iconClass = record.needsAttention ? "device-icon attention" : "device-icon";
    const subtitleHtml = record.subtitle
      ? `<div class="device-subtitle">${escapeHtml(record.subtitle)}</div>`
      : "";

    const rippleStyle = record.needsAttention
      ? `style="--mj-ripple-color:var(--warning-color, #ff9800);"`
      : "";

    return `
      <button
        type="button"
        class="${rowClass}"
        data-device-id="${escapeHtml(record.id)}"
        aria-label="${escapeHtml(record.name)}"
        ${isAdminUser ? "" : 'data-non-admin="true"'}
        ${rippleStyle}
      >
        <ha-ripple></ha-ripple>
        <div class="${iconClass}">
          <ha-icon icon="${escapeHtml(record.icon)}"></ha-icon>
        </div>
        <div class="device-meta">
          <div class="device-name">${escapeHtml(record.name)}</div>
          ${subtitleHtml}
        </div>
        <div class="device-badges">
          ${badgesHtml.join("")}
          ${isAdminUser ? '<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>' : ""}
        </div>
      </button>
    `;
  }

  _buildResultsHtml(allRecords, language) {
    const normalizedQuery = this._searchQuery.trim().toLowerCase();
    const filteredRecords = allRecords.filter((record) => {
      if (this._activeFilter === "battery" && !record.hasBattery) {
        return false;
      }
      if (this._activeFilter === "attention" && !record.needsAttention) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        record.name.toLowerCase().includes(normalizedQuery) ||
        (record.subtitle || "").toLowerCase().includes(normalizedQuery) ||
        (record.areaName || "").toLowerCase().includes(normalizedQuery)
      );
    });

    if (allRecords.length === 0) {
      return `<div class="empty-state">${escapeHtml(translate("empty.no_devices", language))}</div>`;
    }
    if (filteredRecords.length === 0) {
      return `<div class="empty-state">${escapeHtml(translate("empty.no_matches", language))}</div>`;
    }
    const floorSections = this._groupRecordsByFloorAndArea(filteredRecords, language);
    return floorSections
      .map((floorSection) => {
        const floorHeader = floorSection.floorTitle
          ? `<div class="floor-heading"><ha-icon icon="${escapeHtml(floorSection.floorIcon || "mdi:home-floor-a")}"></ha-icon><span>${escapeHtml(floorSection.floorTitle)}</span></div>`
          : "";
        const areaGroupsHtml = floorSection.areaGroups
          .map((group) => {
            const groupHeader = group.groupTitle
              ? `<div class="group-header"><ha-icon icon="${escapeHtml(group.groupIcon || "mdi:home-outline")}"></ha-icon><span>${escapeHtml(group.groupTitle)}</span></div>`
              : "";
            const rowsHtml = group.items
              .map((record) => this._renderDeviceRow(record, language))
              .join("");
            return `<div class="device-group">${groupHeader}<div class="device-list">${rowsHtml}</div></div>`;
          })
          .join("");
        return `<div class="floor-section">${floorHeader}${areaGroupsHtml}</div>`;
      })
      .join("");
  }

  _bindResultEvents() {
    if (!this.shadowRoot) {
      return;
    }
    this.shadowRoot.querySelectorAll("[data-matrix-sync]").forEach((syncEl) => {
      syncEl.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const buttonEntityId = syncEl.getAttribute("data-matrix-sync");
        if (buttonEntityId && this._hass) {
          triggerHaptic("light");
          this._hass.callService?.("button", "press", { entity_id: buttonEntityId });
        }
      });
    });
    this.shadowRoot.querySelectorAll(".device-row").forEach((rowElement) => {
      rowElement.addEventListener("click", () => {
        if (!isHassAdminUser(this._hass)) {
          return;
        }
        const deviceId = rowElement.getAttribute("data-device-id");
        if (deviceId) {
          navigateToPath(`/config/devices/device/${deviceId}`);
        }
      });
    });
  }

  _renderResultsOnly() {
    const container = this.shadowRoot?.querySelector(".results-container");
    if (!container) {
      return;
    }
    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectDeviceRecords();
    container.innerHTML = this._buildResultsHtml(allRecords, language);
    this._bindResultEvents();
  }

  _render() {
    if (!this.shadowRoot) {
      return;
    }

    const prevFilterScrollLeft = this.shadowRoot.querySelector(".filter-bar")?.scrollLeft || 0;
    const previousInput = this.shadowRoot.getElementById("search-input");
    const wasSearchFocused = Boolean(previousInput && this.shadowRoot.activeElement === previousInput);
    const selectionStart = previousInput?.selectionStart ?? null;
    const selectionEnd = previousInput?.selectionEnd ?? null;

    if (!this._hasPrunedAreaStorage && this._hass?.areas) {
      this._hasPrunedAreaStorage = true;
      pruneStaleAreaFilterKeys(this._hass);
    }

    const language = resolveLanguage(this._config, this._hass);
    const allRecords = this._collectDeviceRecords();
    const batteryCount = allRecords.filter((record) => record.hasBattery).length;
    const attentionCount = allRecords.filter((record) => record.needsAttention).length;

    const hasSubFilters = batteryCount > 0 || attentionCount > 0;
    const showFilters =
      this._config.show_filters !== false &&
      allRecords.length > 0 &&
      (hasSubFilters || !this._config.area_id || allRecords.length > 4);
    if (
      !showFilters ||
      (this._activeFilter === "battery" && batteryCount === 0) ||
      (this._activeFilter === "attention" && attentionCount === 0)
    ) {
      this._activeFilter = "all";
    }
    const titleText = this._config.title || "";
    const bodyHtml = this._buildResultsHtml(allRecords, language);

    const deviceFilterItems = [
      ...(hasSubFilters || !this._config.area_id
        ? [{ key: "all", label: translate("filter.all", language), count: allRecords.length, icon: "mdi:devices" }]
        : []),
      ...(batteryCount > 0
        ? [{ key: "battery", label: translate("filter.battery", language), count: batteryCount, icon: "mdi:battery-50" }]
        : []),
      ...(attentionCount > 0
        ? [{ key: "attention", label: translate("filter.attention", language), count: attentionCount, icon: "mdi:alert-circle-outline" }]
        : []),
    ];
    const useCompactDropdown = Boolean(this._config.compact_filter_dropdown) && deviceFilterItems.length > 1;
    const activeDeviceFilterItem =
      deviceFilterItems.find((item) => item.key === this._activeFilter) || deviceFilterItems[0];

    const activeFilterBadgeLabel =
      this._activeFilter !== "all" ? activeDeviceFilterItem?.label || "" : "";
    const filterBarHtml = showFilters
      ? `
        <div class="mj-morph-toolbar ${this._searchOpen ? "is-search-open" : ""}" id="search-toolbar">
        <div class="toolbar-row mj-morph-filters">
          ${
            useCompactDropdown
              ? `
                <button
                  type="button"
                  class="mj-dropdown-trigger filter-dropdown-btn"
                  id="device-filter-dropdown"
                  aria-haspopup="listbox"
                  aria-expanded="false"
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${escapeHtml(activeDeviceFilterItem.icon)}"></ha-icon>
                  <span class="mj-dropdown-label">${escapeHtml(activeDeviceFilterItem.label)}</span>
                  <span class="mj-pill-count">${activeDeviceFilterItem.count}</span>
                  <ha-icon class="mj-dropdown-chevron" icon="mdi:chevron-down"></ha-icon>
                </button>
              `
              : `
                <div class="filter-bar" role="tablist">
                  ${
                    hasSubFilters || !this._config.area_id
                      ? renderFilterChipHtml({
                          label: translate("filter.all", language),
                          count: allRecords.length,
                          isActive: this._activeFilter === "all",
                          attrs: `data-filter="all"`,
                        })
                      : ""
                  }
                  ${
                    batteryCount > 0
                      ? renderFilterChipHtml({
                          label: translate("filter.battery", language),
                          count: batteryCount,
                          isActive: this._activeFilter === "battery",
                          attrs: `data-filter="battery"`,
                        })
                      : ""
                  }
                  ${
                    attentionCount > 0
                      ? renderFilterChipHtml({
                          label: translate("filter.attention", language),
                          count: attentionCount,
                          isActive: this._activeFilter === "attention",
                          attrs: `data-filter="attention"`,
                          countClass: "chip-alert",
                        })
                      : ""
                  }
                </div>
              `
          }
          <button
            type="button"
            class="search-toggle ${this._searchOpen || this._searchQuery ? "active" : ""}"
            id="toggle-search"
            aria-expanded="${this._searchOpen ? "true" : "false"}"
            aria-label="${escapeHtml(translate("search.toggle", language))}"
          >
            <ha-ripple></ha-ripple>
            <ha-icon icon="mdi:magnify"></ha-icon>
          </button>
        </div>
        ${renderMorphSearchOverlayHtml({
          inputId: "search-input",
          backId: "close-search",
          clearId: "clear-search",
          filterPillId: "clear-active-filter",
          inputClass: "search-input",
          placeholder: translate("search.placeholder", language),
          value: this._searchQuery,
          backLabel: translate("search.close", language),
          clearLabel: translate("search.clear", language),
          activeFilterLabel: activeFilterBadgeLabel,
          clearFilterLabel: translate("search.clear_filter", language),
          isOpen: this._searchOpen,
        })}
        </div>
      `
      : "";

    const styleMarkup = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        ${getMorphToolbarCss()}
        .results-container.filter-fade {
          animation: mjFadeIn 140ms var(--mj-ease-decelerate, ease-out);
        }
        .wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .wrapper.is-embedded {
          gap: 10px;
        }
        .card-title {
          font-size: 16px;
          font-weight: 500;
          color: var(--primary-text-color);
          padding: 0 2px;
        }
        .toolbar-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        ${getDropdownTriggerCss(".filter-dropdown-btn", {
          height: "34px",
          fontSize: "13px",
          fontWeight: "500",
        })}
        .filter-dropdown-btn:active {
          transform: scale(var(--mj-press-pill, 0.96));
        }
        .filter-dropdown-btn > ha-icon:first-of-type {
          color: var(--primary-color, #03a9f4);
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
          flex: 1;
          min-width: 0;
          padding: 1px 0;
        }
        .filter-bar::-webkit-scrollbar {
          display: none;
        }
        ${getStripOverflowFadeCss(".filter-bar")}
        ${getSearchToggleCss(".search-toggle")}
        ${getChevronHoverCss(".device-row", ".row-chevron")}
        ${getFilterChipCss()}
        .chip-alert {
          color: var(--warning-color, #ff9800);
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.16);
        }
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
          contain: layout style;
        }
        .floor-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .floor-section + .floor-section {
          margin-top: 8px;
        }
        .floor-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: 0.1px;
          color: var(--primary-text-color);
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .floor-heading ha-icon {
          flex-shrink: 0;
          color: var(--primary-text-color);
        }
        .device-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .group-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: 0.1px;
          color: var(--secondary-text-color);
          padding: 4px 4px 0;
          --mdc-icon-size: 18px;
        }
        .group-header ha-icon {
          flex-shrink: 0;
          color: var(--secondary-text-color);
        }
        .device-list {
          display: grid;
          grid-template-columns: 1fr;
          gap: 8px;
        }
        ${
          this._config.embedded
            ? ""
            : `
        @container (min-width: 540px) {
          .device-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 860px) {
          .device-list {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }`
        }
        .device-row {
          appearance: none;
          box-sizing: border-box;
          width: 100%;
          min-height: ${this._config.compact ? "48px" : "56px"};
          text-align: left;
          font-family: inherit;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: ${this._config.compact ? "8px 10px" : "10px 12px"};
          border-radius: var(--ha-card-border-radius, 12px);
          border: ${this._config.embedded ? "1px solid var(--divider-color, rgba(127, 127, 127, 0.14))" : "var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.2)))"};
          box-shadow: ${this._config.embedded ? "none" : "var(--ha-card-box-shadow, none)"};
          background: ${this._config.embedded ? "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05)" : "var(--ha-card-background, var(--card-background-color))"};
          cursor: pointer;
          color: var(--primary-text-color);
          -webkit-tap-highlight-color: transparent;
          transition: transform 100ms ease, border-color 140ms ease, background-color 140ms ease;
        }
        .device-row.attention {
          border-color: rgba(255, 152, 0, 0.36);
          background:
            linear-gradient(135deg, rgba(255, 152, 0, 0.08), transparent 58%),
            ${this._config.embedded ? "rgba(var(--rgb-primary-text-color, 127, 127, 127), 0.05)" : "var(--ha-card-background, var(--card-background-color))"};
        }
        ${getInteractiveTileCss(".device-row", { hoverOpacity: "0.05", pressedOpacity: "0.12", activeScale: "0.985" })}
        .device-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
        }
        .device-icon.attention {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.16);
          color: var(--warning-color, #ff9800);
        }
        .device-meta {
          flex: 1 1 auto;
          min-width: 0;
        }
        .device-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .device-subtitle {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .device-badges {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 500;
          --mdc-icon-size: 14px;
        }
        .pill-neutral {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.09);
          color: var(--secondary-text-color);
        }
        .pill-danger {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.16);
          color: var(--error-color, #f44336);
        }
        .pill-warning {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.16);
          color: var(--warning-color, #ff9800);
        }
        .pill-info {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.16);
          color: var(--info-color, #03a9f4);
        }
        .chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          --mdc-icon-size: 18px;
        }
        .empty-state {
          text-align: center;
          padding: 28px 16px;
          border-radius: var(--ha-card-border-radius, 12px);
          border: 1px dashed var(--divider-color, rgba(127, 127, 127, 0.28));
          font-size: 14px;
          color: var(--secondary-text-color);
        }
        ${getReducedMotionCss()}
      </style>
    `;
    const bodyMarkup = `
      <div class="wrapper ${this._config.embedded ? "is-embedded" : ""}">
        ${titleText ? `<div class="card-title">${escapeHtml(titleText)}</div>` : ""}
        ${filterBarHtml}
        <div class="results-container ${this._animateNextResults ? "filter-fade" : ""}">${bodyHtml}</div>
      </div>
    `;
    renderWithPersistentStyle(this.shadowRoot, "mj-devices-root", styleMarkup, bodyMarkup);
    this._animateNextResults = false;

    if (this._stripOverflowCleanup) {
      this._stripOverflowCleanup();
      this._stripOverflowCleanup = null;
    }
    const filterBarEl = this.shadowRoot.querySelector(".filter-bar");
    if (filterBarEl) {
      if (prevFilterScrollLeft > 0) {
        filterBarEl.scrollLeft = prevFilterScrollLeft;
      }
      this._stripOverflowCleanup = attachStripOverflowFade(filterBarEl);
      if (prevFilterScrollLeft > 0) {
        window.requestAnimationFrame(() => {
          filterBarEl.scrollLeft = prevFilterScrollLeft;
        });
      }
    }

    this.shadowRoot.querySelectorAll(".filter-chip").forEach((chipElement) => {
      chipElement.addEventListener("click", () => {
        const nextFilter = chipElement.getAttribute("data-filter") || "all";
        if (nextFilter !== this._activeFilter) {
          this._animateNextResults = true;
        }
        this._activeFilter = nextFilter;
        this._saveFilter(nextFilter);
        this._lastRenderSignature = this._computeRenderSignature();
        this._render();
      });
    });

    const deviceDropdownBtn = this.shadowRoot.getElementById("device-filter-dropdown");
    if (deviceDropdownBtn) {
      deviceDropdownBtn.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        if (typeof this._closeFilterDropdown === "function") {
          const closeFn = this._closeFilterDropdown;
          this._closeFilterDropdown = null;
          closeFn();
          return;
        }
        triggerHaptic("selection");
        this._closeFilterDropdown = openTopLayerDropdownMenu({
          hostElement: this,
          triggerElement: deviceDropdownBtn,
          align: "left",
          items: deviceFilterItems.map((item) => ({
            value: item.key,
            label: item.label,
            icon: item.icon,
            badge: String(item.count),
          })),
          selectedValue: this._activeFilter,
          ariaLabel: translate("card.name", language),
          onSelect: (chosenKey) => {
            if (!chosenKey || chosenKey === this._activeFilter) {
              return;
            }
            triggerHaptic("selection");
            this._animateNextResults = true;
            this._activeFilter = chosenKey;
            this._saveFilter(chosenKey);
            this._lastRenderSignature = "";
            this._render();
          },
          onClose: () => {
            this._closeFilterDropdown = null;
          },
        });
      });
    }

    const syncSearchOpenState = (shouldFocus = false) => {
      const toolbarEl = this.shadowRoot?.getElementById("search-toolbar");
      const toggleBtn = this.shadowRoot?.getElementById("toggle-search");
      const currentFilterItem = deviceFilterItems.find((item) => item.key === this._activeFilter);
      syncMorphToolbarState(toolbarEl, {
        isOpen: this._searchOpen,
        query: this._searchQuery,
        activeFilterLabel: this._activeFilter !== "all" ? currentFilterItem?.label || "" : "",
        shouldFocus,
        toggleBtn,
      });
    };

    const closeAndClearSearch = () => {
      const hadQuery = Boolean(this._searchQuery);
      this._searchQuery = "";
      this._searchOpen = false;
      syncSearchOpenState(false);
      if (hadQuery) {
        this._lastRenderSignature = this._computeRenderSignature();
        this._renderResultsOnly();
      }
    };

    const searchToggleBtn = this.shadowRoot.getElementById("toggle-search");
    if (searchToggleBtn) {
      searchToggleBtn.addEventListener("click", () => {
        if (this._searchOpen) {
          closeAndClearSearch();
        } else {
          this._searchOpen = true;
          syncSearchOpenState(true);
        }
      });
    }

    this.shadowRoot.getElementById("close-search")?.addEventListener("click", () => {
      triggerHaptic("selection");
      closeAndClearSearch();
    });

    this.shadowRoot.getElementById("clear-active-filter")?.addEventListener("click", () => {
      if (this._activeFilter === "all") return;
      triggerHaptic("selection");
      this._activeFilter = "all";
      this._saveFilter("all");
      this._animateNextResults = true;
      this._lastRenderSignature = "";
      this._render();
    });

    const searchInput = this.shadowRoot.getElementById("search-input");
    if (searchInput) {
      if (wasSearchFocused && this._searchOpen) {
        searchInput.focus({ preventScroll: true });
        if (selectionStart !== null && selectionEnd !== null) {
          try {
            searchInput.setSelectionRange(selectionStart, selectionEnd);
          } catch {
            // Ignore selection errors on unsupported input types.
          }
        }
      }
      searchInput.addEventListener("input", () => {
        this._searchQuery = searchInput.value || "";
        syncSearchOpenState(false);
        this._lastRenderSignature = this._computeRenderSignature();
        this._renderResultsOnly();
      });
      searchInput.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Escape") {
          closeAndClearSearch();
        }
      });
    }

    const clearSearchBtn = this.shadowRoot.getElementById("clear-search");
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        if (this._searchQuery) {
          this._searchQuery = "";
          syncSearchOpenState(true);
          this._lastRenderSignature = this._computeRenderSignature();
          this._renderResultsOnly();
        } else {
          closeAndClearSearch();
        }
      });
    }

    this._bindResultEvents();
  }
}

if (!customElements.get("mj-devices-card")) {
  customElements.define("mj-devices-card", MjDevicesCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-devices-card")) {
  window.customCards.push({
    type: "mj-devices-card",
    name: "MJ Devices card",
    description:
      "Human-friendly native-look device list with battery, update, and health indicators, GUI editor, and localStorage filter persistence.",
    preview: true,
  });
}
