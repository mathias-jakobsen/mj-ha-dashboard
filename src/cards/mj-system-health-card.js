/**
 * MJ System Health Card
 * Live runtime system health card for Needs attention, Updates, and Unavailable views.
 * - Evaluates pending updates, low batteries, unavailable entities, and backup errors live from hass.
 * - Matches native Home Assistant tile cards 1:1 (frameless grid of ha-card tiles + native headings).
 * - Walks Home Assistant parent_device_id chains so sub-devices inherit areas and exclusions cleanly.
 * - Zero hardcoded entity IDs, zero external dependencies, EN/DA i18n.
 */

import {
  getCardEnterCss,
  getChevronHoverCss,
  getMotionTokensCss,
  getNativeRippleSurfaceCss,
  getReducedMotionCss,
  getSharedKeyframesCss,
} from "./shared/card_styles.js";
import {
  createUnavailableFilterContext,
  createVehicleUnavailableMatcher,
  evaluateUnavailableCooldown,
  isVehicleEntityForUnavailable,
  resolveUnavailableMinMs,
  shouldIgnoreUnavailableEntity,
} from "../strategy/helpers/system_health.js";
import { setBatteriesFilterHandoff } from "../strategy/helpers/storage.js";
import {
  escapeHtml,
  getDeviceHierarchy as getDeviceChain,
  navigateToDashboardPath,
  resolveCardLanguage as resolveLanguage,
  triggerCardMountFade,
  triggerHaptic,
} from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ System health",
    "card.description": "Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.",
    "editor.mode": "Display mode",
    "editor.low_battery_threshold": "Low battery threshold (%)",
    "editor.max_items_per_group": "Max items per group (attention mode)",
    "editor.show_heading": "Show section heading",
    "editor.unavailable_min_minutes": "Unavailable cooldown (minutes)",
    "editor.ignore_vehicle_unavailable": "Ignore unavailable vehicle entities",
    "editor.ignore_expected_unavailable": "Ignore expected unavailable sensors",
    "heading.attention": "Needs attention",
    "heading.updates": "Updates",
    "heading.unavailable": "Unavailable",
    "heading.other_area": "Other",
    "status.all_healthy": "All systems healthy",
    "status.all_healthy_sub": "No pending updates, low batteries, or unavailable entities.",
    "status.no_updates": "No pending updates",
    "status.no_updates_sub": "Everything is up to date.",
    "status.no_unavailable": "No unavailable entities",
    "status.no_unavailable_sub": "All monitored devices are responding.",
    "status.unavailable": "Unavailable",
    "status.device_entities_unavailable": "{count} entities unavailable",
    "status.low_battery": "Low battery",
    "status.update_available": "Update available",
    "status.installing": "Installing...",
    "status.backup_error": "Backup error",
    "status.backup_attention": "Attention needed",
    "action.more_batteries": "+{count} more low batteries",
    "action.more_updates": "+{count} more updates",
    "action.more_unavailable": "+{count} more unavailable",
    "action.view_all": "View all",
  },
  da: {
    "card.name": "MJ Systemstatus",
    "card.description": "Live overblik over ventende opdateringer, lave batterier, utilgængelige enheder og backupstatus.",
    "editor.mode": "Visningstilstand",
    "editor.low_battery_threshold": "Grænse for lavt batteri (%)",
    "editor.max_items_per_group": "Maks elementer pr. gruppe",
    "editor.show_heading": "Vis sektionsoverskrift",
    "editor.unavailable_min_minutes": "Ventetid før utilgængelig (minutter)",
    "editor.ignore_vehicle_unavailable": "Ignorer utilgængelige bil-entiteter",
    "editor.ignore_expected_unavailable": "Ignorer forventet utilgængelige sensorer",
    "heading.attention": "Kræver opmærksomhed",
    "heading.updates": "Opdateringer",
    "heading.unavailable": "Utilgængelige",
    "heading.other_area": "Øvrige",
    "status.all_healthy": "Alt kører normalt",
    "status.all_healthy_sub": "Ingen ventende opdateringer, lave batterier eller utilgængelige enheder.",
    "status.no_updates": "Ingen ventende opdateringer",
    "status.no_updates_sub": "Alt er opdateret.",
    "status.no_unavailable": "Ingen utilgængelige enheder",
    "status.no_unavailable_sub": "Alle overvågede enheder svarer.",
    "status.unavailable": "Utilgængelig",
    "status.device_entities_unavailable": "{count} entiteter utilgængelige",
    "status.low_battery": "Lavt batteri",
    "status.update_available": "Opdatering klar",
    "status.installing": "Installerer...",
    "status.backup_error": "Backup-fejl",
    "status.backup_attention": "Kræver opmærksomhed",
    "action.more_batteries": "+{count} flere lave batterier",
    "action.more_updates": "+{count} flere opdateringer",
    "action.more_unavailable": "+{count} flere utilgængelige",
    "action.view_all": "Vis alle",
  },
};

function translate(translationKey, language = "en", replacements = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let result = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [tokenKey, tokenValue] of Object.entries(replacements)) {
    result = result.replaceAll(`{${tokenKey}}`, String(tokenValue));
  }
  return result;
}

function navigateToTarget(navigationPath) {
  if (!navigationPath) {
    return;
  }
  triggerHaptic("selection");
  // Preserve #system-attention / #system-unavailable in browser history when drilling into a
  // device or batteries detail page so pressing Back returns directly to the open attention list.
  const preservePopupHistory =
    typeof window !== "undefined" &&
    (window.location?.hash === "#system-attention" ||
      window.location?.hash === "#system-unavailable");
  navigateToDashboardPath(
    navigationPath,
    preservePopupHistory ? { replace: false } : {}
  );
}

function resolveEntityAreaId(hass, entityId) {
  const entityEntry = hass?.entities?.[entityId];
  if (entityEntry?.area_id) {
    return entityEntry.area_id;
  }
  const deviceChain = getDeviceChain(hass, entityEntry?.device_id);
  for (const deviceEntry of deviceChain) {
    if (deviceEntry.area_id) {
      return deviceEntry.area_id;
    }
  }
  return null;
}

function stripAreaPrefix(rawName, areaName = "") {
  let text = String(rawName || "").trim();
  if (!text) {
    return "";
  }
  if (areaName) {
    const areaLower = areaName.trim().toLowerCase();
    const textLower = text.toLowerCase();
    if (textLower.startsWith(areaLower) && text.length > areaLower.length) {
      const stripped = text
        .slice(areaLower.length)
        .replace(/^[\s\-–—·:]+/, "")
        .trim();
      if (stripped.length >= 2) {
        text = stripped.charAt(0).toUpperCase() + stripped.slice(1);
      }
    }
  }
  return text;
}

function resolveDeviceDisplayName(deviceChain) {
  if (!Array.isArray(deviceChain) || deviceChain.length === 0) {
    return "";
  }
  const directDevice = deviceChain[0];
  const rootDevice = deviceChain[deviceChain.length - 1];
  return (
    rootDevice?.name_by_user ||
    rootDevice?.name ||
    directDevice?.name_by_user ||
    directDevice?.name ||
    ""
  ).trim();
}

function resolveEntityDisplayName(hass, entityId, areaName = "", deviceChain = []) {
  const stateObject = hass?.states?.[entityId];
  const friendlyName = String(stateObject?.attributes?.friendly_name || entityId).trim();
  const deviceName = resolveDeviceDisplayName(deviceChain);
  let combined = friendlyName;
  if (
    deviceName &&
    !friendlyName.toLowerCase().includes(deviceName.toLowerCase()) &&
    friendlyName.toLowerCase() !== areaName.toLowerCase()
  ) {
    combined = `${deviceName} ${friendlyName}`;
  }
  return stripAreaPrefix(combined, areaName) || friendlyName;
}

function resolveBatteryDisplayName(hass, entityId, areaName = "", deviceChain = []) {
  const stateObject = hass?.states?.[entityId];
  const friendlyName = String(stateObject?.attributes?.friendly_name || entityId).trim();
  const deviceName = resolveDeviceDisplayName(deviceChain);
  const baseName = stripAreaPrefix(deviceName || friendlyName, areaName);
  const withoutBatterySuffix = baseName
    .replace(/[\s\-–—·:]+(battery(\s+level)?|batteri(niveau)?)$/i, "")
    .trim();
  return withoutBatterySuffix || baseName || friendlyName;
}

function resolveBatteryIcon(level, isCharging = false) {
  if (level === null || Number.isNaN(level)) {
    return "mdi:battery-alert";
  }
  if (level <= 10) {
    return isCharging ? "mdi:battery-charging-10" : "mdi:battery-alert-variant-outline";
  }
  const bucket = Math.min(100, Math.max(10, Math.round(level / 10) * 10));
  if (isCharging) {
    return `mdi:battery-charging-${bucket}`;
  }
  return bucket === 100 ? "mdi:battery" : `mdi:battery-${bucket}`;
}

function resolveEntityIcon(hass, entityId, fallbackIcon = "mdi:alert-circle-outline") {
  const stateObject = hass?.states?.[entityId];
  const entityEntry = hass?.entities?.[entityId];
  if (stateObject?.attributes?.icon) {
    return stateObject.attributes.icon;
  }
  if (entityEntry?.icon) {
    return entityEntry.icon;
  }
  const domain = entityId.split(".")[0];
  const deviceClass = stateObject?.attributes?.device_class;
  if (domain === "update") return "mdi:package-up";
  if (domain === "light") return "mdi:lightbulb";
  if (domain === "switch") return "mdi:toggle-switch";
  if (domain === "climate") return "mdi:thermostat";
  if (domain === "media_player") return "mdi:speaker";
  if (domain === "camera") return "mdi:cctv";
  if (domain === "cover") return "mdi:window-shutter";
  if (domain === "lock") return "mdi:lock";
  if (domain === "binary_sensor") {
    if (deviceClass === "motion" || deviceClass === "occupancy") return "mdi:motion-sensor";
    if (deviceClass === "door" || deviceClass === "window") return "mdi:door";
    if (deviceClass === "battery") return "mdi:battery-alert";
    return "mdi:radiobox-marked";
  }
  if (domain === "sensor") {
    if (deviceClass === "battery") return "mdi:battery-alert";
    if (deviceClass === "temperature") return "mdi:thermometer";
    if (deviceClass === "humidity") return "mdi:water-percent";
    if (deviceClass === "power" || deviceClass === "energy") return "mdi:flash";
    if (deviceClass === "timestamp" || deviceClass === "duration") return "mdi:clock-outline";
    return "mdi:eye-outline";
  }
  return fallbackIcon;
}

const DEVICE_DOMAIN_ICON_PRIORITY = [
  ["camera", "mdi:cctv"],
  ["light", "mdi:lightbulb"],
  ["climate", "mdi:thermostat"],
  ["cover", "mdi:blinds-horizontal"],
  ["fan", "mdi:air-purifier"],
  ["media_player", "mdi:speaker"],
  ["lock", "mdi:lock"],
  ["switch", "mdi:toggle-switch"],
  ["binary_sensor", "mdi:motion-sensor"],
  ["sensor", "mdi:gauge"],
];

function resolveGroupedDeviceIcon(items) {
  const domainSet = new Set(items.map((entry) => String(entry.entityId || "").split(".")[0]));
  for (const [domain, icon] of DEVICE_DOMAIN_ICON_PRIORITY) {
    if (domainSet.has(domain)) {
      return icon;
    }
  }
  return items[0]?.icon || "mdi:devices";
}

export function groupUnavailableItemsByDevice(unavailableItems) {
  const byDevice = new Map();
  const standalone = [];

  for (const item of unavailableItems || []) {
    if (item?.deviceId) {
      if (!byDevice.has(item.deviceId)) {
        byDevice.set(item.deviceId, []);
      }
      byDevice.get(item.deviceId).push(item);
    } else if (item) {
      standalone.push({ ...item, isDeviceGroup: false, entityCount: 1 });
    }
  }

  const grouped = [...standalone];
  for (const [deviceId, items] of byDevice.entries()) {
    if (items.length === 1) {
      grouped.push({ ...items[0], isDeviceGroup: false, entityCount: 1 });
      continue;
    }
    const lead = items[0];
    grouped.push({
      isDeviceGroup: true,
      deviceId,
      navPath: `/config/devices/device/${deviceId}`,
      entityId: "",
      displayName: lead.deviceName || lead.displayName,
      entityCount: items.length,
      areaId: lead.areaId || null,
      areaName: lead.areaName || "",
      areaIcon: lead.areaIcon || "",
      icon: resolveGroupedDeviceIcon(items),
    });
  }

  grouped.sort((a, b) => a.displayName.localeCompare(b.displayName));
  return grouped;
}

class MjSystemHealthCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastSignature = "";
    this._throttleTimer = null;
    this._unavailableExpiryTimer = null;
    this._unavailableExpiryTargetAt = 0;
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: "mode",
          selector: {
            select: {
              mode: "dropdown",
              options: ["attention", "updates", "unavailable"],
            },
          },
        },
        {
          name: "low_battery_threshold",
          selector: { number: { min: 5, max: 50, step: 1, mode: "slider" } },
        },
        {
          name: "max_items_per_group",
          selector: { number: { min: 2, max: 20, step: 1, mode: "box" } },
        },
        {
          name: "unavailable_min_minutes",
          selector: { number: { min: 0, max: 120, step: 1, mode: "box" } },
        },
        { name: "show_heading", selector: { boolean: {} } },
        { name: "ignore_vehicle_unavailable", selector: { boolean: {} } },
        { name: "ignore_expected_unavailable", selector: { boolean: {} } },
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
      mode: "attention",
      low_battery_threshold: 20,
      max_items_per_group: 6,
      show_heading: true,
      unavailable_min_minutes: 15,
      ignore_vehicle_unavailable: true,
      ignore_expected_unavailable: true,
    };
  }

  setConfig(config) {
    this._config = {
      mode: "attention",
      low_battery_threshold: 20,
      max_items_per_group: 6,
      show_heading: true,
      show_updates: true,
      show_unavailable: true,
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
      excluded_entities: [],
      excluded_devices: [],
      excluded_areas: [],
      excluded_labels: [],
      ...(config || {}),
    };
    this._lastSignature = "";
    if (this._hass) {
      this._render(true);
    }
  }

  connectedCallback() {
    triggerCardMountFade(this);
    if (this._hass) {
      this._render(true);
    }
  }

  disconnectedCallback() {
    if (this._throttleTimer !== null) {
      window.clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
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
        this._render(false);
      }
    }, delayMs);
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.isConnected) {
      return;
    }
    if (!this._lastSignature) {
      this._render(true);
      return;
    }
    if (this._throttleTimer !== null) {
      return;
    }
    this._throttleTimer = window.setTimeout(() => {
      this._throttleTimer = null;
      if (this.isConnected) {
        this._render(false);
      }
    }, 250);
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return {
      columns: "full",
    };
  }

  _collectHealthData() {
    const hass = this._hass;
    const config = this._config;
    const mode = config.mode || "attention";
    const needUpdates = mode === "attention" || mode === "updates";
    const needBatteries = mode === "attention";
    const needUnavailable = mode === "attention" || mode === "unavailable";
    const lowThreshold = Number(config.low_battery_threshold ?? 20);
    const checkUpdates = needUpdates && config.show_updates !== false;
    const checkUnavailable = needUnavailable && config.show_unavailable !== false;
    const minUnavailableMs = resolveUnavailableMinMs(config);
    const nowMs = Date.now();
    const unavailableContext = checkUnavailable
      ? createUnavailableFilterContext(hass, config)
      : null;
    const vehicleMatcher = needBatteries ? createVehicleUnavailableMatcher(config) : null;

    const excludedEntities = new Set(config.excluded_entities || []);
    const excludedDevices = new Set(config.excluded_devices || []);
    const excludedAreas = new Set(config.excluded_areas || []);
    const excludedLabels = new Set(config.excluded_labels || []);

    const updates = [];
    const lowBatteries = [];
    const unavailable = [];
    let soonestUnavailableExpiryMs = 0;
    let backupErrorEntity = null;

    for (const [entityId, stateObject] of Object.entries(hass?.states || {})) {
      if (excludedEntities.has(entityId)) {
        continue;
      }
      const currentState = stateObject?.state;
      const deviceClass = stateObject?.attributes?.device_class;
      const isCandidateUpdate = checkUpdates && entityId.startsWith("update.") && currentState === "on";
      const isCandidateBattery =
        needBatteries &&
        deviceClass === "battery" &&
        (entityId.startsWith("sensor.") || entityId.startsWith("binary_sensor."));
      const isCandidateUnavailable = checkUnavailable && currentState === "unavailable";
      const isCandidateBackup =
        mode === "attention" &&
        entityId.startsWith("sensor.") &&
        entityId.includes("backup") &&
        entityId.includes("manager_state") &&
        currentState === "error";
      if (
        !isCandidateUpdate &&
        !isCandidateBattery &&
        !isCandidateUnavailable &&
        !isCandidateBackup
      ) {
        continue;
      }

      const entityEntry = hass.entities?.[entityId];
      if (
        entityEntry &&
        (entityEntry.hidden === true ||
          entityEntry.hidden_by != null ||
          entityEntry.disabled_by != null)
      ) {
        continue;
      }
      const deviceChain = getDeviceChain(hass, entityEntry?.device_id);
      if (deviceChain.some((dev) => dev.disabled_by != null || excludedDevices.has(dev.id))) {
        continue;
      }
      const areaId =
        entityEntry?.area_id || deviceChain.find((dev) => dev.area_id)?.area_id || null;
      if (areaId && excludedAreas.has(areaId)) {
        continue;
      }
      if (excludedLabels.size > 0) {
        const allLabels = [
          ...(Array.isArray(entityEntry?.labels) ? entityEntry.labels : []),
          ...deviceChain.flatMap((dev) => (Array.isArray(dev.labels) ? dev.labels : [])),
        ];
        if (allLabels.some((labelId) => excludedLabels.has(labelId))) {
          continue;
        }
      }

      const areaName = areaId && hass?.areas?.[areaId]?.name ? hass.areas[areaId].name : "";
      const areaIcon = areaId && hass?.areas?.[areaId]?.icon ? hass.areas[areaId].icon : "";
      const displayName = resolveEntityDisplayName(hass, entityId, areaName, deviceChain);
      const batteryDisplayName = isCandidateBattery
        ? resolveBatteryDisplayName(hass, entityId, areaName, deviceChain)
        : displayName;

      if (isCandidateUpdate) {
        const installedVersion = stateObject?.attributes?.installed_version || "";
        const latestVersion = stateObject?.attributes?.latest_version || "";
        const inProgress = Boolean(stateObject?.attributes?.in_progress);
        updates.push({
          entityId,
          displayName,
          areaId,
          areaName,
          installedVersion,
          latestVersion,
          inProgress,
          picture: stateObject?.attributes?.entity_picture || "",
        });
      }

      if (
        isCandidateBattery &&
        !isVehicleEntityForUnavailable(entityId, entityEntry, deviceChain, vehicleMatcher)
      ) {
        if (entityId.startsWith("sensor.")) {
          const trimmedVal = String(currentState ?? "").trim();
          const numericLevel = trimmedVal !== "" ? Number(trimmedVal) : Number.NaN;
          if (!Number.isNaN(numericLevel) && numericLevel <= lowThreshold) {
            lowBatteries.push({
              entityId,
              displayName: batteryDisplayName,
              areaId,
              areaName,
              level: Math.round(numericLevel),
              icon: resolveBatteryIcon(numericLevel, false),
            });
          }
        } else if (entityId.startsWith("binary_sensor.") && currentState === "on") {
          lowBatteries.push({
            entityId,
            displayName: batteryDisplayName,
            areaId,
            areaName,
            level: null,
            icon: "mdi:battery-alert",
          });
        }
      }

      if (
        isCandidateUnavailable &&
        !shouldIgnoreUnavailableEntity(
          entityId,
          entityEntry,
          stateObject,
          deviceChain,
          unavailableContext
        )
      ) {
        const cooldown = evaluateUnavailableCooldown(stateObject, minUnavailableMs, nowMs);
        if (cooldown.isEligible) {
          // Resolve effective parent device so child sub-devices in the same area group cleanly.
          let effectiveDevice = deviceChain[0] || null;
          if (effectiveDevice && deviceChain.length > 1) {
            const parentDevice = deviceChain[deviceChain.length - 1];
            const parentArea =
              deviceChain
                .slice(1)
                .find((dev) => dev.area_id)?.area_id || null;
            if (!effectiveDevice.area_id || effectiveDevice.area_id === parentArea) {
              effectiveDevice = parentDevice;
            }
          }
          const rawDeviceName = effectiveDevice
            ? String(effectiveDevice.name_by_user || effectiveDevice.name || "").trim()
            : "";
          const deviceName = rawDeviceName ? stripAreaPrefix(rawDeviceName, areaName) || rawDeviceName : "";
          unavailable.push({
            entityId,
            deviceId: effectiveDevice?.id || null,
            deviceName,
            displayName,
            areaId,
            areaName,
            areaIcon,
            icon: resolveEntityIcon(hass, entityId, "mdi:cloud-off-outline"),
          });
        } else if (
          cooldown.expiresAtMs &&
          (soonestUnavailableExpiryMs === 0 || cooldown.expiresAtMs < soonestUnavailableExpiryMs)
        ) {
          soonestUnavailableExpiryMs = cooldown.expiresAtMs;
        }
      }

      if (
        entityId.startsWith("sensor.") &&
        entityId.includes("backup") &&
        entityId.includes("manager_state") &&
        currentState === "error"
      ) {
        backupErrorEntity = {
          entityId,
          displayName,
        };
      }
    }

    updates.sort((a, b) => a.displayName.localeCompare(b.displayName));
    lowBatteries.sort((a, b) => {
      const levelA = a.level === null ? -1 : a.level;
      const levelB = b.level === null ? -1 : b.level;
      if (levelA !== levelB) {
        return levelA - levelB;
      }
      return a.displayName.localeCompare(b.displayName);
    });
    const groupedUnavailable = groupUnavailableItemsByDevice(unavailable);

    return {
      updates,
      lowBatteries,
      unavailable: groupedUnavailable,
      rawUnavailableCount: unavailable.length,
      backupErrorEntity,
      soonestUnavailableExpiryMs,
    };
  }

  _openMoreInfo(entityId) {
    if (!entityId) {
      return;
    }
    triggerHaptic("selection");
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      })
    );
  }

  _render(force = false) {
    if (!this.shadowRoot || !this._hass) {
      return;
    }

    const language = resolveLanguage(this._config, this._hass);
    const mode = this._config.mode || "attention";
    const maxPerGroup = Math.max(2, Number(this._config.max_items_per_group ?? 6));
    const showHeading = this._config.show_heading !== false;
    const {
      updates,
      lowBatteries,
      unavailable,
      backupErrorEntity,
      soonestUnavailableExpiryMs,
    } = this._collectHealthData();
    this._syncUnavailableExpiryTimer(soonestUnavailableExpiryMs);

    const signature = [
      language,
      mode,
      maxPerGroup,
      showHeading ? 1 : 0,
      updates.map((u) => `${u.entityId}:${u.latestVersion}:${u.inProgress ? 1 : 0}`).join(","),
      lowBatteries.map((b) => `${b.entityId}:${b.level}`).join(","),
      unavailable.map((u) => (u.isDeviceGroup ? `dev:${u.deviceId}:${u.entityCount}` : u.entityId)).join(","),
      backupErrorEntity ? backupErrorEntity.entityId : "",
    ].join("|");

    if (!force && signature === this._lastSignature) {
      return;
    }
    this._lastSignature = signature;

    const renderTileHtml = ({
      entityId = "",
      navPath = "",
      title,
      subtitle,
      icon,
      tone = "neutral",
      showAlertDot = false,
      fullWidth = false,
    }) => `
      <ha-card
        class="health-tile tone-${tone} ${fullWidth ? "full-span" : ""}"
        tabindex="0"
        role="button"
        ${entityId ? `data-entity-id="${escapeHtml(entityId)}"` : ""}
        ${navPath ? `data-nav-path="${escapeHtml(navPath)}"` : ""}
        aria-label="${escapeHtml(title)}"
      >
        <ha-ripple></ha-ripple>
        <div class="tile-icon">
          <ha-icon icon="${escapeHtml(icon)}"></ha-icon>
          ${showAlertDot ? `<span class="alert-badge"><ha-icon icon="mdi:exclamation"></ha-icon></span>` : ""}
        </div>
        <div class="tile-body">
          <div class="tile-title">${escapeHtml(title)}</div>
          ${subtitle ? `<div class="tile-subtitle">${escapeHtml(subtitle)}</div>` : ""}
        </div>
        ${navPath ? `<ha-icon class="tile-chevron" icon="mdi:chevron-right"></ha-icon>` : ""}
      </ha-card>
    `;

    const renderEmptyHealthyHtml = (title, subtitle) => `
      <ha-card class="healthy-card">
        <div class="tile-icon tone-green-icon">
          <ha-icon icon="mdi:shield-check-outline"></ha-icon>
        </div>
        <div class="tile-body">
          <div class="tile-title">${escapeHtml(title)}</div>
          <div class="tile-subtitle">${escapeHtml(subtitle)}</div>
        </div>
      </ha-card>
    `;

    let headingText = "";
    let headingIcon = "mdi:alert-circle-outline";
    let headingCount = 0;
    let contentHtml = "";

    if (mode === "updates") {
      headingText = translate("heading.updates", language);
      headingIcon = "mdi:update";
      headingCount = updates.length;
      if (updates.length === 0) {
        contentHtml = renderEmptyHealthyHtml(
          translate("status.no_updates", language),
          translate("status.no_updates_sub", language)
        );
      } else {
        contentHtml = `
          <div class="health-grid single-col-mobile">
            ${updates
              .map((item) => {
                const versionText = item.inProgress
                  ? translate("status.installing", language)
                  : item.installedVersion && item.latestVersion
                    ? `${item.installedVersion} → ${item.latestVersion}`
                    : translate("status.update_available", language);
                return renderTileHtml({
                  entityId: item.entityId,
                  title: item.displayName,
                  subtitle: versionText,
                  icon: "mdi:update",
                  tone: "blue",
                });
              })
              .join("")}
          </div>
        `;
      }
    } else if (mode === "unavailable") {
      headingText = translate("heading.unavailable", language);
      headingIcon = "mdi:cloud-off-outline";
      headingCount = unavailable.length;
      if (unavailable.length === 0) {
        contentHtml = renderEmptyHealthyHtml(
          translate("status.no_unavailable", language),
          translate("status.no_unavailable_sub", language)
        );
      } else {
        // Group cleanly by Area (native subtitle headings with area icons).
        const byArea = new Map();
        const unassigned = [];
        for (const item of unavailable) {
          if (item.areaId && item.areaName) {
            if (!byArea.has(item.areaId)) {
              byArea.set(item.areaId, {
                areaName: item.areaName,
                areaIcon: item.areaIcon || "mdi:home-outline",
                items: [],
              });
            }
            byArea.get(item.areaId).items.push(item);
          } else {
            unassigned.push(item);
          }
        }
        const sortedAreas = Array.from(byArea.values()).sort((a, b) =>
          a.areaName.localeCompare(b.areaName)
        );
        const renderUnavailableTile = (item) =>
          renderTileHtml({
            entityId: item.isDeviceGroup ? "" : item.entityId,
            navPath: item.isDeviceGroup ? item.navPath : "",
            title: item.displayName,
            subtitle: item.isDeviceGroup
              ? translate("status.device_entities_unavailable", language, { count: item.entityCount })
              : translate("status.unavailable", language),
            icon: item.icon,
            tone: "orange",
            showAlertDot: true,
          });

        const sectionsHtml = [];
        for (const group of sortedAreas) {
          sectionsHtml.push(`
            <div class="area-group">
              <div class="area-subheading">
                <ha-icon icon="${escapeHtml(group.areaIcon)}"></ha-icon>
                <span>${escapeHtml(group.areaName)}</span>
              </div>
              <div class="health-grid">
                ${group.items.map(renderUnavailableTile).join("")}
              </div>
            </div>
          `);
        }
        if (unassigned.length > 0) {
          sectionsHtml.push(`
            <div class="area-group">
              ${
                sortedAreas.length > 0
                  ? `
                    <div class="area-subheading">
                      <ha-icon icon="mdi:dots-horizontal-circle-outline"></ha-icon>
                      <span>${escapeHtml(translate("heading.other_area", language))}</span>
                    </div>
                  `
                  : ""
              }
              <div class="health-grid">
                ${unassigned.map(renderUnavailableTile).join("")}
              </div>
            </div>
          `);
        }
        contentHtml = sectionsHtml.join("");
      }
    } else {
      // mode === "attention"
      const totalIssues =
        updates.length + lowBatteries.length + unavailable.length + (backupErrorEntity ? 1 : 0);
      headingText = translate("heading.attention", language);
      headingIcon = "mdi:alert-circle-outline";
      headingCount = totalIssues;

      if (totalIssues === 0) {
        if (this._config.hide_when_healthy) {
          this.hidden = true;
          this.style.display = "none";
          this.shadowRoot.innerHTML = "";
          return;
        }
        this.hidden = false;
        this.style.display = "";
        contentHtml = renderEmptyHealthyHtml(
          translate("status.all_healthy", language),
          translate("status.all_healthy_sub", language)
        );
      } else {
        this.hidden = false;
        this.style.display = "";
        const tilesHtml = [];

        if (backupErrorEntity) {
          tilesHtml.push(
            renderTileHtml({
              navPath: "/config/backup",
              title: translate("status.backup_error", language),
              subtitle: translate("status.backup_attention", language),
              icon: "mdi:cloud-alert-outline",
              tone: "red",
              fullWidth: true,
            })
          );
        }

        const shownUpdates = updates.slice(0, maxPerGroup);
        for (const item of shownUpdates) {
          const versionText = item.inProgress
            ? translate("status.installing", language)
            : item.installedVersion && item.latestVersion
              ? `${item.installedVersion} → ${item.latestVersion}`
              : translate("status.update_available", language);
          tilesHtml.push(
            renderTileHtml({
              entityId: item.entityId,
              title: item.displayName,
              subtitle: versionText,
              icon: "mdi:update",
              tone: "blue",
              fullWidth: true,
            })
          );
        }
        if (updates.length > maxPerGroup) {
          tilesHtml.push(
            renderTileHtml({
              navPath: "#system-updates",
              title: translate("action.more_updates", language, {
                count: updates.length - maxPerGroup,
              }),
              subtitle: translate("action.view_all", language),
              icon: "mdi:update",
              tone: "blue",
            })
          );
        }

        const shownBatteries = lowBatteries.slice(0, maxPerGroup);
        for (const item of shownBatteries) {
          const levelText =
            item.level !== null ? `${item.level}%` : translate("status.low_battery", language);
          const subtitle = item.areaName ? `${levelText} · ${item.areaName}` : levelText;
          tilesHtml.push(
            renderTileHtml({
              entityId: item.entityId,
              title: item.displayName,
              subtitle,
              icon: item.icon,
              tone: "red",
            })
          );
        }
        if (lowBatteries.length > maxPerGroup) {
          tilesHtml.push(
            renderTileHtml({
              navPath: "system_batteries",
              title: translate("action.more_batteries", language, {
                count: lowBatteries.length - maxPerGroup,
              }),
              subtitle: translate("action.view_all", language),
              icon: "mdi:battery-alert",
              tone: "red",
            })
          );
        }

        const shownUnavailable = unavailable.slice(0, maxPerGroup);
        for (const item of shownUnavailable) {
          const baseStatus = item.isDeviceGroup
            ? translate("status.device_entities_unavailable", language, { count: item.entityCount })
            : translate("status.unavailable", language);
          const subtitle = item.areaName ? `${baseStatus} · ${item.areaName}` : baseStatus;
          tilesHtml.push(
            renderTileHtml({
              entityId: item.isDeviceGroup ? "" : item.entityId,
              navPath: item.isDeviceGroup ? item.navPath : "",
              title: item.displayName,
              subtitle,
              icon: item.icon,
              tone: "orange",
              showAlertDot: true,
            })
          );
        }
        if (unavailable.length > maxPerGroup) {
          tilesHtml.push(
            renderTileHtml({
              navPath: "#system-unavailable",
              title: translate("action.more_unavailable", language, {
                count: unavailable.length - maxPerGroup,
              }),
              subtitle: translate("action.view_all", language),
              icon: "mdi:cloud-off-outline",
              tone: "orange",
            })
          );
        }

        contentHtml = `<div class="health-grid">${tilesHtml.join("")}</div>`;
      }
    }

    const headingHtml =
      showHeading && (mode !== "attention" || headingCount > 0)
        ? `
          <div class="section-heading">
            <ha-icon icon="${escapeHtml(headingIcon)}"></ha-icon>
            <span>${escapeHtml(headingText)}</span>
            ${headingCount > 0 ? `<span class="heading-count">${headingCount}</span>` : ""}
          </div>
        `
        : "";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          container-type: inline-size;
          ${getMotionTokensCss()}
        }
        ${getSharedKeyframesCss()}
        ${getCardEnterCss()}
        .wrap {
          display: flex;
          flex-direction: column;
          gap: 8px;
          ${this._config.compact_sidebar && showHeading ? "padding-bottom: 16px;" : ""}
        }
        .section-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 4px 0;
          color: var(--primary-text-color);
          font-size: var(--ha-heading-card-title-font-size, 16px);
          font-weight: var(--ha-heading-card-title-font-weight, var(--ha-font-weight-normal, 400));
          line-height: 24px;
          --mdc-icon-size: 18px;
        }
        .section-heading ha-icon {
          color: var(--primary-text-color);
          flex-shrink: 0;
        }
        .heading-count {
          margin-left: 2px;
          padding: 1px 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          color: var(--secondary-text-color);
          font-size: 12px;
          font-weight: 600;
          line-height: 18px;
          font-variant-numeric: tabular-nums;
        }
        .area-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .area-subheading {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 4px 0;
          color: var(--secondary-text-color);
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          --mdc-icon-size: 18px;
        }
        .health-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 8px;
          align-items: start;
        }
        ${
          this._config.compact_sidebar
            ? ""
            : `
        @container (min-width: 560px) {
          .health-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @container (min-width: 860px) {
          .health-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @container (min-width: 1180px) {
          .health-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }`
        }
        .full-span {
          grid-column: 1 / -1;
        }
        ha-card.health-tile,
        ha-card.healthy-card {
          min-height: 56px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        ha-card.health-tile {
          cursor: pointer;
        }
        ${getNativeRippleSurfaceCss("ha-card.health-tile", { hoverOpacity: "0.05", pressedOpacity: "0.12" })}
        ha-card.health-tile:active {
          transform: scale(0.985);
        }
        ha-card.health-tile:focus-visible {
          outline: 2px solid var(--primary-color, #03a9f4);
          outline-offset: 2px;
        }
        .tile-icon {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          --mdc-icon-size: 20px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .tone-red .tile-icon {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.18);
          color: var(--error-color, #f44336);
        }
        .tone-orange .tile-icon {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .tone-blue .tile-icon {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          color: var(--info-color, #03a9f4);
        }
        .tone-green-icon {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .alert-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--warning-color, #ff9800);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          --mdc-icon-size: 12px;
          box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color));
        }
        .tile-body {
          flex: 1 1 auto;
          min-width: 0;
        }
        .tile-title {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.3;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tile-subtitle {
          font-size: 12px;
          font-weight: 400;
          line-height: 1.3;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .tile-chevron {
          color: var(--secondary-text-color);
          opacity: 0.55;
          flex-shrink: 0;
          --mdc-icon-size: 18px;
        }
        ${getChevronHoverCss("ha-card.health-tile", ".tile-chevron")}
        ${getReducedMotionCss()}
      </style>
      <div class="wrap">
        ${headingHtml}
        ${contentHtml}
      </div>
    `;

    this.shadowRoot.querySelectorAll("ha-card.health-tile").forEach((tileEl) => {
      const entityId = tileEl.getAttribute("data-entity-id");
      const navPath = tileEl.getAttribute("data-nav-path");
      const activate = () => {
        if (navPath) {
          if (navPath === "system_batteries") {
            setBatteriesFilterHandoff("low", { ttlMs: 5000 });
          }
          navigateToTarget(navPath);
        } else if (entityId) {
          this._openMoreInfo(entityId);
        }
      };
      tileEl.addEventListener("click", activate);
      tileEl.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "Enter" || keyEvent.key === " ") {
          keyEvent.preventDefault();
          activate();
        }
      });
    });
  }
}

if (!customElements.get("mj-system-health-card")) {
  customElements.define("mj-system-health-card", MjSystemHealthCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-system-health-card")) {
  window.customCards.push({
    type: "mj-system-health-card",
    name: "MJ System health",
    description: "Live runtime overview of pending updates, low batteries, unavailable entities, and backup health.",
  });
}
