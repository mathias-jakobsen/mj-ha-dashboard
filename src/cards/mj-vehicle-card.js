/**
 * MJ Vehicle Card (v15)
 * Native Home Assistant EV & vehicle summary card with:
 * - Visual battery bar, charge-limit tick, rounded range, and live status badges.
 * - Optional detail telemetry chip strip (inside/outside temp, mileage, doors/windows status).
 * - Full native more-info clickability on every metric, badge, and chip (+ hold on action buttons).
 * - Smart stateless preheat cooldown (prevents duplicate clicks for 15 min or while HVAC is active)
 *   paired with native Home Assistant toast notifications (hass-notification).
 *
 * 100% generic across any vehicle integration (Tesla, Renault, VW, Volvo, BMW, Kia, Polestar, etc.).
 */

import { dispatchNativeHassAction } from "./shared/ui_helpers.js";

const TRANSLATIONS = {
  en: {
    "card.name": "MJ Vehicle card",
    "card.description": "Native-look vehicle card with battery bar, status badges, and quick controls.",
    "status.home": "Home",
    "status.away": "Away",
    "status.charging": "Charging",
    "status.plugged_in": "Plugged in",
    "status.unplugged": "Unplugged",
    "status.locked": "Locked",
    "status.unlocked": "Unlocked",
    "status.limit": "Limit {percent}%",
    "status.target_range": "Target {min}–{max}%",
    "status.min_limit": "Min {percent}%",
    "status.inside": "{temp} inside",
    "status.outside": "{temp} outside",
    "status.all_closed": "All closed",
    "status.open_count": "{count} open",
    "status.eta": "ETA {time}",
    "status.eta_distance": "ETA {time} · {distance}",
    "action.lock": "Lock",
    "action.unlock": "Unlock",
    "action.climate": "Climate",
    "action.preheat": "Preheat",
    "action.preheating": "Preheating",
    "action.charge": "Charge",
    "action.stop_charge": "Stop",
    "action.trunk": "Trunk",
    "action.wake": "Wake",
    "toast.preheat_sent": "Preheat sent to {name}",
    "toast.preheat_already_active": "{name} is already preheating",
    "toast.charge_sent": "Charge command sent to {name}",
    "toast.wake_sent": "Wake sent to {name}",
    "toast.action_failed": "Could not run action for {name}",
    "confirm.unlock": "Unlock {name}?",
    "confirm.preheat": "Start preheating {name}?",
    "confirm.trunk_open": "Open trunk on {name}?",
    "confirm.trunk_close": "Close trunk on {name}?",
    "default.vehicle_name": "Vehicle",
    "unit.hour_short": "h",
    "unit.minute_short": "m",
    "editor.name": "Vehicle name",
    "editor.battery_entity": "Battery sensor",
    "editor.range_entity": "Range sensor",
    "editor.lock_entity": "Lock entity",
    "editor.climate_entity": "Climate entity",
    "editor.navigation_path": "Navigation path (optional)",
  },
  da: {
    "card.name": "MJ Bilkort",
    "card.description": "Bilkort i native stil med batteribjælke, statusmærker og hurtigknapper.",
    "status.home": "Hjemme",
    "status.away": "Ude",
    "status.charging": "Lader",
    "status.plugged_in": "Tilsluttet",
    "status.unplugged": "Frakoblet",
    "status.locked": "Låst",
    "status.unlocked": "Ulåst",
    "status.limit": "Grænse {percent}%",
    "status.target_range": "Mål {min}–{max}%",
    "status.min_limit": "Min {percent}%",
    "status.inside": "{temp} inde",
    "status.outside": "{temp} ude",
    "status.all_closed": "Alt lukket",
    "status.open_count": "{count} åbne",
    "status.eta": "Ankomst {time}",
    "status.eta_distance": "Ankomst {time} · {distance}",
    "action.lock": "Lås",
    "action.unlock": "Lås op",
    "action.climate": "Klima",
    "action.preheat": "Forvarm",
    "action.preheating": "Forvarmer",
    "action.charge": "Lad",
    "action.stop_charge": "Stop",
    "action.trunk": "Bagagerum",
    "action.wake": "Væk",
    "toast.preheat_sent": "Forvarmning sendt til {name}",
    "toast.preheat_already_active": "{name} forvarmer allerede",
    "toast.charge_sent": "Opladning sendt til {name}",
    "toast.wake_sent": "Væk-kommando sendt til {name}",
    "toast.action_failed": "Kunne ikke udføre handling for {name}",
    "confirm.unlock": "Lås {name} op?",
    "confirm.preheat": "Start forvarmning af {name}?",
    "confirm.trunk_open": "Åbn bagagerum på {name}?",
    "confirm.trunk_close": "Luk bagagerum på {name}?",
    "default.vehicle_name": "Bil",
    "unit.hour_short": "t",
    "unit.minute_short": "min",
    "editor.name": "Bilnavn",
    "editor.battery_entity": "Batterisensor",
    "editor.range_entity": "Rækkeviddesensor",
    "editor.lock_entity": "Lås-entitet",
    "editor.climate_entity": "Klima-entitet",
    "editor.navigation_path": "Navigationssti (valgfrit)",
  },
};

function resolveLanguage(config, hass) {
  const rawLanguage = config?.language || hass?.locale?.language || hass?.language || "en";
  return String(rawLanguage).split("-")[0].toLowerCase();
}

function translate(translationKey, language = "en", parameters = {}) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS.en;
  let resolved = dictionary[translationKey] ?? TRANSLATIONS.en[translationKey] ?? translationKey;
  for (const [paramKey, paramValue] of Object.entries(parameters)) {
    resolved = resolved.replaceAll(`{${paramKey}}`, String(paramValue));
  }
  return resolved;
}

function escapeHtml(rawText) {
  return String(rawText ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function triggerHaptic(hapticType = "light") {
  try {
    window.dispatchEvent(new CustomEvent("haptic", { detail: hapticType }));
  } catch {
    // Ignore when haptic bridge is unavailable.
  }
}

function showHassToast(hostElement, message, duration = 4000) {
  if (!message) {
    return;
  }
  hostElement.dispatchEvent(
    new CustomEvent("hass-notification", {
      detail: { message, duration },
      bubbles: true,
      composed: true,
    })
  );
}

function openMoreInfo(hostElement, entityId) {
  if (!entityId) {
    return;
  }
  triggerHaptic("light");
  hostElement.dispatchEvent(
    new CustomEvent("hass-more-info", {
      detail: { entityId },
      bubbles: true,
      composed: true,
    })
  );
}

function navigateToTarget(navigationPath) {
  if (!navigationPath) {
    return;
  }
  if (typeof window.__mjHomeSaveScroll === "function") {
    window.__mjHomeSaveScroll();
  }
  let targetUrl = navigationPath;
  if (!navigationPath.startsWith("/") && !navigationPath.startsWith("#")) {
    const pathSegments = window.location.pathname.split("/").filter(Boolean);
    const dashboardPrefix = pathSegments.length > 0 ? `/${pathSegments[0]}` : "";
    targetUrl = `${dashboardPrefix}/${navigationPath}`;
  }
  window.history.pushState(null, "", targetUrl);
  window.dispatchEvent(new Event("location-changed", { bubbles: true, composed: true }));
}

function readNumericState(hass, entityId) {
  if (!entityId || !hass?.states?.[entityId]) {
    return null;
  }
  const rawState = hass.states[entityId].state;
  if (rawState === "unknown" || rawState === "unavailable" || rawState === "" || rawState === null) {
    return null;
  }
  const parsed = Number(rawState);
  return Number.isNaN(parsed) ? null : parsed;
}

function isTimestampWithinMinutes(rawState, windowMinutes) {
  if (!rawState || rawState === "unknown" || rawState === "unavailable") {
    return false;
  }
  const parsedMs = new Date(rawState).getTime();
  if (Number.isNaN(parsedMs)) {
    return false;
  }
  const ageMs = Date.now() - parsedMs;
  return ageMs >= 0 && ageMs < windowMinutes * 60 * 1000;
}

function formatDurationMinutes(totalMinutes, language = "en") {
  const rounded = Math.round(totalMinutes);
  if (rounded <= 0) {
    return "";
  }
  const hourUnit = translate("unit.hour_short", language);
  const minuteUnit = translate("unit.minute_short", language);
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours}${hourUnit} ${minutes}${minuteUnit}`;
  }
  if (hours > 0) {
    return `${hours}${hourUnit}`;
  }
  return `${minutes}${minuteUnit}`;
}

class MjVehicleCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._localPreheatUntilMs = 0;
    this._preheatExpiryTimerId = null;
    this._holdTimerId = null;
    this._lastRenderSignature = "";
  }

  connectedCallback() {
    if (this._hass && this._config) {
      this._evaluateAndRender(false);
    }
  }

  disconnectedCallback() {
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }
    if (this._preheatExpiryTimerId !== null) {
      window.clearTimeout(this._preheatExpiryTimerId);
      this._preheatExpiryTimerId = null;
    }
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "name", selector: { text: {} } },
        { name: "battery_entity", selector: { entity: { domain: "sensor" } } },
        { name: "range_entity", selector: { entity: { domain: "sensor" } } },
        { name: "lock_entity", selector: { entity: { domain: "lock" } } },
        { name: "climate_entity", selector: { entity: { domain: "climate" } } },
        { name: "navigation_path", selector: { text: {} } },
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
      name: "Vehicle",
      icon: "mdi:car-electric",
    };
  }

  setConfig(config) {
    this._config = {
      name: "",
      icon: "mdi:car-electric",
      navigation_path: "",
      preheat_cooldown_minutes: 15,
      ...(config || {}),
    };
    this._lastRenderSignature = "";
    this._evaluateAndRender(true);
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config || !this.isConnected) {
      return;
    }
    this._evaluateAndRender(false);
  }

  _evaluateAndRender(force = false) {
    const snapshot = this._collectSnapshot();
    const nextSignature = this._computeSignature(snapshot);
    if (!force && nextSignature === this._lastRenderSignature) {
      return;
    }
    this._lastRenderSignature = nextSignature;
    this._render(snapshot);
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
    };
  }

  _collectSnapshot() {
    const hass = this._hass;
    const cfg = this._config;
    const language = resolveLanguage(cfg, hass);
    const vehicleName = cfg.name || translate("default.vehicle_name", language);
    const cooldownMinutes = Number(cfg.preheat_cooldown_minutes ?? 15);

    const batteryLevel = readNumericState(hass, cfg.battery_entity);
    const clampedBattery =
      batteryLevel !== null ? Math.max(0, Math.min(100, Math.round(batteryLevel))) : null;
    const rangeNumeric = readNumericState(hass, cfg.range_entity);
    const rangeUnit = hass?.states?.[cfg.range_entity]?.attributes?.unit_of_measurement || "km";
    const rangeText = rangeNumeric !== null ? `${Math.round(rangeNumeric)} ${rangeUnit}` : "";

    const chargeLimitNumeric = readNumericState(hass, cfg.charge_limit_entity);
    const chargeLimit =
      chargeLimitNumeric !== null
        ? Math.max(0, Math.min(100, Math.round(chargeLimitNumeric)))
        : null;

    const chargeLimitMinNumeric = readNumericState(hass, cfg.charge_limit_min_entity);
    const chargeLimitMin =
      chargeLimitMinNumeric !== null
        ? Math.max(0, Math.min(100, Math.round(chargeLimitMinNumeric)))
        : null;

    const chargingRaw = cfg.charging_entity ? hass?.states?.[cfg.charging_entity]?.state : null;
    const isCharging =
      chargingRaw === "on" || String(chargingRaw || "").toLowerCase() === "charging";

    const plugRaw = cfg.plug_entity ? hass?.states?.[cfg.plug_entity]?.state : null;
    const isPluggedIn =
      isCharging ||
      plugRaw === "on" ||
      String(plugRaw || "").toLowerCase() === "plugged" ||
      String(plugRaw || "").toLowerCase() === "connected";

    const chargePower = readNumericState(hass, cfg.charge_power_entity);
    const chargePowerUnit =
      hass?.states?.[cfg.charge_power_entity]?.attributes?.unit_of_measurement || "kW";
    const chargeTimeMinutes = readNumericState(hass, cfg.charge_time_entity);

    const locationRaw = cfg.location_entity ? hass?.states?.[cfg.location_entity]?.state : null;
    let locationText = "";
    if (locationRaw && locationRaw !== "unknown" && locationRaw !== "unavailable") {
      if (locationRaw === "home") {
        locationText = translate("status.home", language);
      } else if (locationRaw === "not_home") {
        locationText = translate("status.away", language);
      } else {
        locationText = locationRaw;
      }
    }

    const lockState = cfg.lock_entity ? hass?.states?.[cfg.lock_entity]?.state : null;
    const isUnlocked = lockState === "unlocked";
    const isLocked = lockState === "locked";

    const climateState = cfg.climate_entity ? hass?.states?.[cfg.climate_entity]?.state : null;
    const isClimateOn = Boolean(
      climateState && !["off", "unavailable", "unknown"].includes(climateState)
    );
    const isHvacBinaryOn = Boolean(cfg.hvac_entity && hass?.states?.[cfg.hvac_entity]?.state === "on");
    const preheatButtonState = cfg.preheat_button_entity
      ? hass?.states?.[cfg.preheat_button_entity]?.state
      : null;
    const isPreheatCooldownActive =
      isHvacBinaryOn ||
      Date.now() < this._localPreheatUntilMs ||
      isTimestampWithinMinutes(preheatButtonState, cooldownMinutes);

    const insideTemp = readNumericState(hass, cfg.inside_temp_entity);
    const insideTempUnit =
      hass?.states?.[cfg.inside_temp_entity]?.attributes?.unit_of_measurement || "°C";
    const insideTempText =
      insideTemp !== null ? `${Number(insideTemp.toFixed(1))} ${insideTempUnit}` : "";

    const outsideTemp = readNumericState(hass, cfg.outside_temp_entity);
    const outsideTempUnit =
      hass?.states?.[cfg.outside_temp_entity]?.attributes?.unit_of_measurement || "°C";
    const outsideTempText =
      outsideTemp !== null ? `${Number(outsideTemp.toFixed(1))} ${outsideTempUnit}` : "";

    const mileageNumeric = readNumericState(hass, cfg.mileage_entity);
    const mileageUnit =
      hass?.states?.[cfg.mileage_entity]?.attributes?.unit_of_measurement || "km";
    const mileageText =
      mileageNumeric !== null
        ? `${Math.round(mileageNumeric).toLocaleString(language === "da" ? "da-DK" : "en-US")} ${mileageUnit}`
        : "";

    const detailChips = [];
    if (cfg.show_details) {
      if (insideTempText) {
        detailChips.push({
          icon: "mdi:thermometer",
          text: translate("status.inside", language, { temp: insideTempText }),
          tone: "neutral",
          entityId: cfg.inside_temp_entity,
        });
      }
      if (outsideTempText) {
        detailChips.push({
          icon: "mdi:weather-partly-cloudy",
          text: translate("status.outside", language, { temp: outsideTempText }),
          tone: "neutral",
          entityId: cfg.outside_temp_entity,
        });
      }
      if (mileageText) {
        detailChips.push({
          icon: "mdi:counter",
          text: mileageText,
          tone: "neutral",
          entityId: cfg.mileage_entity,
        });
      }
      const doorWindowIds = Array.isArray(cfg.doors_windows_entities)
        ? cfg.doors_windows_entities.filter((id) => Boolean(hass?.states?.[id]))
        : [];
      if (doorWindowIds.length > 0) {
        const openIds = doorWindowIds.filter((id) => hass.states[id]?.state === "on");
        detailChips.push({
          icon: openIds.length > 0 ? "mdi:car-door-lock-open" : "mdi:car-door-lock",
          text:
            openIds.length > 0
              ? translate("status.open_count", language, { count: openIds.length })
              : translate("status.all_closed", language),
          tone: openIds.length > 0 ? "red" : "green",
          entityId: openIds[0] || doorWindowIds[0],
        });
      }
    }

    const chargeSwitchState = cfg.charge_switch_entity
      ? hass?.states?.[cfg.charge_switch_entity]?.state
      : null;
    const trunkState = cfg.trunk_entity ? hass?.states?.[cfg.trunk_entity]?.state : null;
    const isTrunkOpen = trunkState === "open" || trunkState === "opening";

    // Dynamic battery color: red <= 20%, amber <= 45%, green > 45% (or green when charging).
    let batteryColor = "var(--primary-color, #03a9f4)";
    let batteryAccentBg = "rgba(var(--rgb-primary-color, 3, 169, 244), 0.16)";
    if (isCharging) {
      batteryColor = "var(--success-color, #4caf50)";
      batteryAccentBg = "rgba(var(--rgb-success-color, 76, 175, 80), 0.16)";
    } else if (clampedBattery !== null) {
      if (clampedBattery <= 20) {
        batteryColor = "var(--error-color, #f44336)";
        batteryAccentBg = "rgba(var(--rgb-error-color, 244, 67, 54), 0.16)";
      } else if (clampedBattery <= 45) {
        batteryColor = "var(--warning-color, #ff9800)";
        batteryAccentBg = "rgba(var(--rgb-warning-color, 255, 152, 0), 0.16)";
      } else {
        batteryColor = "var(--success-color, #4caf50)";
        batteryAccentBg = "rgba(var(--rgb-success-color, 76, 175, 80), 0.16)";
      }
    }

    // Build up to 4 capability-aware quick-action buttons (with native HA confirmation for sensitive actions).
    const actions = [];
    if (cfg.lock_entity && hass?.states?.[cfg.lock_entity]) {
      actions.push({
        id: "lock",
        entityId: cfg.lock_entity,
        label: isUnlocked ? translate("action.lock", language) : translate("action.unlock", language),
        icon: isUnlocked ? "mdi:lock-open-variant-outline" : "mdi:lock-outline",
        active: isUnlocked,
        tone: isUnlocked ? "orange" : "neutral",
        run: () => {
          if (!isUnlocked) {
            dispatchNativeHassAction(this, {
              action: "perform-action",
              perform_action: "lock.unlock",
              target: { entity_id: cfg.lock_entity },
              confirmation: { text: translate("confirm.unlock", language, { name: vehicleName }) },
            });
            return;
          }
          Promise.resolve(
            this._hass?.callService("lock", "lock", { entity_id: cfg.lock_entity })
          ).catch(() => {
            showHassToast(
              this,
              translate("toast.action_failed", language, { name: vehicleName }),
              3500
            );
          });
        },
      });
    }

    if (cfg.climate_entity && hass?.states?.[cfg.climate_entity]) {
      actions.push({
        id: "climate",
        entityId: cfg.climate_entity,
        label: translate("action.climate", language),
        icon: isClimateOn ? "mdi:fan" : "mdi:air-conditioner",
        active: isClimateOn,
        tone: "blue",
        run: () => {
          if (!isClimateOn) {
            dispatchNativeHassAction(this, {
              action: "perform-action",
              perform_action: "climate.turn_on",
              target: { entity_id: cfg.climate_entity },
              confirmation: { text: translate("confirm.preheat", language, { name: vehicleName }) },
            });
            return;
          }
          Promise.resolve(
            this._hass?.callService("climate", "turn_off", { entity_id: cfg.climate_entity })
          ).catch(() => {
            showHassToast(
              this,
              translate("toast.action_failed", language, { name: vehicleName }),
              3500
            );
          });
        },
      });
    } else if (cfg.preheat_button_entity && hass?.states?.[cfg.preheat_button_entity]) {
      actions.push({
        id: "preheat",
        entityId: cfg.hvac_entity || cfg.preheat_button_entity,
        label: isPreheatCooldownActive
          ? translate("action.preheating", language)
          : translate("action.preheat", language),
        icon: isPreheatCooldownActive ? "mdi:fan" : "mdi:air-conditioner",
        active: isPreheatCooldownActive,
        tone: "blue",
        run: () => {
          if (isPreheatCooldownActive) {
            showHassToast(
              this,
              translate("toast.preheat_already_active", language, { name: vehicleName }),
              3000
            );
            return;
          }
          dispatchNativeHassAction(this, {
            action: "perform-action",
            perform_action: "button.press",
            target: { entity_id: cfg.preheat_button_entity },
            confirmation: { text: translate("confirm.preheat", language, { name: vehicleName }) },
          });
        },
      });
    }

    if (cfg.charge_switch_entity && hass?.states?.[cfg.charge_switch_entity]) {
      const isChargeSwitchOn = chargeSwitchState === "on" || isCharging;
      actions.push({
        id: "charge",
        entityId: cfg.charge_switch_entity,
        label: isChargeSwitchOn
          ? translate("action.stop_charge", language)
          : translate("action.charge", language),
        icon: isChargeSwitchOn ? "mdi:ev-station" : "mdi:lightning-bolt-outline",
        active: isChargeSwitchOn,
        tone: "green",
        run: () => {
          Promise.resolve(
            this._hass?.callService("switch", isChargeSwitchOn ? "turn_off" : "turn_on", {
              entity_id: cfg.charge_switch_entity,
            })
          ).catch(() => {
            showHassToast(
              this,
              translate("toast.action_failed", language, { name: vehicleName }),
              3500
            );
          });
        },
      });
    } else if (cfg.charge_button_entity && hass?.states?.[cfg.charge_button_entity]) {
      actions.push({
        id: "charge_btn",
        entityId: cfg.charging_entity || cfg.charge_button_entity,
        label: translate("action.charge", language),
        icon: "mdi:lightning-bolt-outline",
        active: isCharging,
        tone: "green",
        run: () => {
          Promise.resolve(
            this._hass?.callService("button", "press", { entity_id: cfg.charge_button_entity })
          )
            .then(() => {
              showHassToast(
                this,
                translate("toast.charge_sent", language, { name: vehicleName }),
                3500
              );
            })
            .catch(() => {
              showHassToast(
                this,
                translate("toast.action_failed", language, { name: vehicleName }),
                3500
              );
            });
        },
      });
    }

    if (actions.length < 4 && cfg.trunk_entity && hass?.states?.[cfg.trunk_entity]) {
      actions.push({
        id: "trunk",
        entityId: cfg.trunk_entity,
        label: translate("action.trunk", language),
        icon: "mdi:car-back",
        active: isTrunkOpen,
        tone: "primary",
        run: () => {
          dispatchNativeHassAction(this, {
            action: "perform-action",
            perform_action: isTrunkOpen ? "cover.close_cover" : "cover.open_cover",
            target: { entity_id: cfg.trunk_entity },
            confirmation: {
              text: translate(isTrunkOpen ? "confirm.trunk_close" : "confirm.trunk_open", language, {
                name: vehicleName,
              }),
            },
          });
        },
      });
    } else if (actions.length < 4 && cfg.wake_button_entity && hass?.states?.[cfg.wake_button_entity]) {
      actions.push({
        id: "wake",
        entityId: cfg.wake_button_entity,
        label: translate("action.wake", language),
        icon: "mdi:power-standby",
        active: false,
        tone: "primary",
        run: () => {
          Promise.resolve(
            this._hass?.callService("button", "press", { entity_id: cfg.wake_button_entity })
          )
            .then(() => {
              showHassToast(
                this,
                translate("toast.wake_sent", language, { name: vehicleName }),
                3000
              );
            })
            .catch(() => {
              showHassToast(
                this,
                translate("toast.action_failed", language, { name: vehicleName }),
                3500
              );
            });
        },
      });
    }

    const subtitleParts = [];
    if (locationText) {
      subtitleParts.push(locationText);
    }
    if (isCharging) {
      const powerText =
        chargePower !== null && chargePower > 0
          ? ` ${Number(chargePower.toFixed(1))} ${chargePowerUnit}`
          : "";
      subtitleParts.push(`${translate("status.charging", language)}${powerText}`);
    } else if (isPluggedIn) {
      subtitleParts.push(translate("status.plugged_in", language));
    } else if (cfg.plug_entity) {
      subtitleParts.push(translate("status.unplugged", language));
    }

    let rightMetricText = "";
    let rightMetricEntity = null;
    if (isCharging && chargeTimeMinutes !== null && chargeTimeMinutes > 0) {
      rightMetricText = formatDurationMinutes(chargeTimeMinutes, language);
      rightMetricEntity = cfg.charge_time_entity;
    } else if (chargeLimitMin !== null && chargeLimit !== null) {
      rightMetricText = translate("status.target_range", language, {
        min: chargeLimitMin,
        max: chargeLimit,
      });
      rightMetricEntity = cfg.charge_limit_entity;
    } else if (chargeLimit !== null) {
      rightMetricText = translate("status.limit", language, { percent: chargeLimit });
      rightMetricEntity = cfg.charge_limit_entity;
    } else if (chargeLimitMin !== null) {
      rightMetricText = translate("status.min_limit", language, { percent: chargeLimitMin });
      rightMetricEntity = cfg.charge_limit_min_entity;
    }

    let etaText = "";
    const isAway =
      cfg.location_entity &&
      hass?.states?.[cfg.location_entity] &&
      hass.states[cfg.location_entity].state !== "home";
    if (isAway && cfg.time_to_arrival_entity && hass?.states?.[cfg.time_to_arrival_entity]) {
      const rawEta = hass.states[cfg.time_to_arrival_entity].state;
      if (rawEta && !["unknown", "unavailable", "none", ""].includes(String(rawEta).toLowerCase())) {
        const etaDate = new Date(rawEta);
        const etaMs = etaDate.getTime();
        const nowMs = Date.now();
        if (!Number.isNaN(etaMs) && etaMs > nowMs && etaMs - nowMs <= 6 * 60 * 60 * 1000) {
          const etaClock = `${String(etaDate.getHours()).padStart(2, "0")}:${String(
            etaDate.getMinutes()
          ).padStart(2, "0")}`;
          let distText = "";
          if (cfg.distance_to_arrival_entity && hass?.states?.[cfg.distance_to_arrival_entity]) {
            const distVal = Number(hass.states[cfg.distance_to_arrival_entity].state);
            const distUnit =
              hass.states[cfg.distance_to_arrival_entity].attributes?.unit_of_measurement || "km";
            if (!Number.isNaN(distVal) && distVal > 0) {
              distText = `${Math.round(distVal)} ${distUnit}`;
            }
          }
          etaText = distText
            ? translate("status.eta_distance", language, { time: etaClock, distance: distText })
            : translate("status.eta", language, { time: etaClock });
        }
      }
    }

    return {
      language,
      name: vehicleName,
      icon: cfg.icon || "mdi:car-electric",
      navigationPath: cfg.navigation_path || "",
      subtitle: subtitleParts.join(" · "),
      subtitleEntity: cfg.location_entity || cfg.plug_entity || null,
      etaText,
      etaEntity: cfg.time_to_arrival_entity || null,
      clampedBattery,
      batteryEntity: cfg.battery_entity || null,
      rangeText,
      rangeEntity: cfg.range_entity || null,
      chargeLimit,
      chargeLimitMin,
      rightMetricText,
      rightMetricEntity,
      isCharging,
      chargingEntity: cfg.charging_entity || cfg.charge_power_entity || null,
      isLocked,
      isUnlocked,
      lockEntity: cfg.lock_entity || null,
      batteryColor,
      batteryAccentBg,
      detailChips,
      actions: actions.slice(0, 4),
    };
  }

  _computeSignature(precomputedSnap = null) {
    const snap = precomputedSnap || this._collectSnapshot();
    const actionSig = snap.actions.map((a) => `${a.id}:${a.label}:${a.active ? 1 : 0}`).join(",");
    const detailSig = snap.detailChips.map((c) => `${c.text}:${c.tone}`).join(",");
    return `${snap.language}|${snap.name}|${snap.subtitle}|${snap.etaText}|${snap.clampedBattery}|${snap.rangeText}|${snap.chargeLimitMin}|${snap.chargeLimit}|${snap.rightMetricText}|${snap.isLocked}|${snap.isUnlocked}|${detailSig}|${actionSig}`;
  }

  _render(precomputedSnap = null) {
    if (!this.shadowRoot) {
      return;
    }
    if (this._holdTimerId !== null) {
      window.clearTimeout(this._holdTimerId);
      this._holdTimerId = null;
    }

    const snap = precomputedSnap || this._collectSnapshot();
    const isDetailView = !snap.navigationPath;

    let statusPillHtml = "";
    if (snap.etaText) {
      statusPillHtml = `<button type="button" class="status-pill indigo" data-more-info="${escapeHtml(snap.etaEntity || "")}"><ha-icon icon="mdi:navigation-variant"></ha-icon>${escapeHtml(snap.etaText)}</button>`;
    } else if (snap.isCharging) {
      statusPillHtml = `<button type="button" class="status-pill green" data-more-info="${escapeHtml(snap.chargingEntity || "")}"><ha-icon icon="mdi:lightning-bolt"></ha-icon>${escapeHtml(translate("status.charging", snap.language))}</button>`;
    } else if (snap.isUnlocked) {
      statusPillHtml = `<button type="button" class="status-pill orange" data-more-info="${escapeHtml(snap.lockEntity || "")}"><ha-icon icon="mdi:lock-open-variant"></ha-icon>${escapeHtml(translate("status.unlocked", snap.language))}</button>`;
    } else if (snap.isLocked) {
      statusPillHtml = `<button type="button" class="status-pill neutral" data-more-info="${escapeHtml(snap.lockEntity || "")}"><ha-icon icon="mdi:lock"></ha-icon>${escapeHtml(translate("status.locked", snap.language))}</button>`;
    }

    const chevronHtml = snap.navigationPath
      ? `<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>`
      : "";

    const batterySectionHtml =
      snap.clampedBattery !== null || snap.rangeText
        ? `
          <div class="battery-block ${snap.navigationPath ? "clickable" : ""}">
            <div class="battery-metrics">
              <div class="battery-primary">
                ${
                  snap.clampedBattery !== null
                    ? `<span class="battery-pct ${isDetailView && snap.batteryEntity ? "tappable-metric" : ""}" ${isDetailView && snap.batteryEntity ? `data-more-info="${escapeHtml(snap.batteryEntity)}"` : ""}>${snap.clampedBattery}%</span>`
                    : ""
                }
                ${
                  snap.rangeText
                    ? `<span class="battery-range ${isDetailView && snap.rangeEntity ? "tappable-metric" : ""}" ${isDetailView && snap.rangeEntity ? `data-more-info="${escapeHtml(snap.rangeEntity)}"` : ""}>${escapeHtml(snap.rangeText)}</span>`
                    : ""
                }
              </div>
              ${
                snap.rightMetricText
                  ? `<span class="battery-meta ${isDetailView && snap.rightMetricEntity ? "tappable-metric" : ""}" ${isDetailView && snap.rightMetricEntity ? `data-more-info="${escapeHtml(snap.rightMetricEntity)}"` : ""}>${escapeHtml(snap.rightMetricText)}</span>`
                  : ""
              }
            </div>
            ${
              snap.clampedBattery !== null
                ? `
                  <div class="battery-track ${isDetailView && snap.batteryEntity ? "tappable-metric" : ""}" ${isDetailView && snap.batteryEntity ? `data-more-info="${escapeHtml(snap.batteryEntity)}"` : ""}>
                    <div class="battery-fill" style="width: ${snap.clampedBattery}%; background: ${snap.batteryColor};"></div>
                    ${
                      snap.chargeLimitMin !== null
                        ? `<div class="limit-tick limit-tick-min" style="left: ${snap.chargeLimitMin}%;"></div>`
                        : ""
                    }
                    ${
                      snap.chargeLimit !== null
                        ? `<div class="limit-tick" style="left: ${snap.chargeLimit}%;"></div>`
                        : ""
                    }
                  </div>
                `
                : ""
            }
          </div>
        `
        : "";

    const detailChipsHtml =
      snap.detailChips.length > 0
        ? `
          <div class="detail-strip">
            ${snap.detailChips
              .map(
                (chip) => `
                  <button
                    type="button"
                    class="detail-chip tone-${chip.tone}"
                    data-more-info="${escapeHtml(chip.entityId || "")}"
                  >
                    <ha-icon icon="${escapeHtml(chip.icon)}"></ha-icon>
                    <span>${escapeHtml(chip.text)}</span>
                  </button>
                `
              )
              .join("")}
          </div>
        `
        : "";

    const actionsHtml =
      snap.actions.length > 0
        ? `
          <div class="actions-grid" style="grid-template-columns: repeat(${snap.actions.length}, minmax(0, 1fr));">
            ${snap.actions
              .map(
                (actionItem, idx) => `
                  <button
                    type="button"
                    class="action-btn tone-${actionItem.tone} ${actionItem.active ? "active" : ""}"
                    data-action-index="${idx}"
                  >
                    <ha-icon icon="${escapeHtml(actionItem.icon)}"></ha-icon>
                    <span>${escapeHtml(actionItem.label)}</span>
                  </button>
                `
              )
              .join("")}
          </div>
        `
        : "";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
        }
        ha-card {
          padding: 14px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          min-width: 0;
        }
        .header-row.clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .identity {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .vehicle-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .vehicle-badge ha-icon {
          --mdc-icon-size: 22px;
        }
        .title-stack {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 2px;
        }
        .vehicle-name {
          font-size: 16px;
          font-weight: 600;
          line-height: 1.2;
          color: var(--primary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vehicle-subtitle {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tappable-metric {
          cursor: pointer;
          border-radius: 6px;
          transition: opacity 120ms ease;
        }
        .tappable-metric:hover {
          opacity: 0.8;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .status-pill {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 24px;
          padding: 0 9px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .status-pill ha-icon {
          --mdc-icon-size: 13px;
        }
        .status-pill.green {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          color: var(--success-color, #4caf50);
        }
        .status-pill.indigo {
          background: rgba(63, 81, 181, 0.16);
          color: var(--indigo-color, #3f51b5);
        }
        .status-pill.orange {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          color: var(--warning-color, #ff9800);
        }
        .status-pill.neutral {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
          color: var(--secondary-text-color);
        }
        .chevron {
          --mdc-icon-size: 20px;
          color: var(--secondary-text-color);
        }

        .battery-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .battery-block.clickable {
          cursor: pointer;
        }
        .battery-metrics {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px;
        }
        .battery-primary {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }
        .battery-pct {
          font-size: 24px;
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.02em;
          color: var(--primary-text-color);
        }
        .battery-range {
          font-size: 14px;
          font-weight: 500;
          color: var(--secondary-text-color);
        }
        .battery-meta {
          font-size: 12px;
          color: var(--secondary-text-color);
          white-space: nowrap;
        }
        .battery-track {
          position: relative;
          height: 8px;
          border-radius: 999px;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.12);
          overflow: visible;
        }
        .battery-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 260ms ease, background-color 260ms ease;
        }
        .limit-tick {
          position: absolute;
          top: -2px;
          bottom: -2px;
          width: 2px;
          border-radius: 2px;
          background: var(--primary-text-color);
          opacity: 0.72;
          transform: translateX(-50%);
        }
        .limit-tick-min {
          background: var(--warning-color, #ff9800);
          opacity: 0.85;
        }

        .detail-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .detail-chip {
          appearance: none;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 28px;
          padding: 0 10px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.08);
          color: var(--secondary-text-color);
          cursor: pointer;
          transition: background-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .detail-chip:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.14);
        }
        .detail-chip:active {
          transform: scale(0.96);
        }
        .detail-chip ha-icon {
          --mdc-icon-size: 14px;
        }
        .detail-chip.tone-green {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.14);
          color: var(--success-color, #4caf50);
        }
        .detail-chip.tone-red {
          background: rgba(var(--rgb-error-color, 244, 67, 54), 0.16);
          color: var(--error-color, #f44336);
        }

        .actions-grid {
          display: grid;
          gap: 8px;
        }
        .action-btn {
          appearance: none;
          border: 1px solid var(--ha-card-border-color, var(--divider-color, rgba(127, 127, 127, 0.18)));
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.05);
          color: var(--primary-text-color);
          border-radius: 10px;
          height: 46px;
          padding: 0 8px;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
          font-weight: 500;
          min-width: 0;
          user-select: none;
          -webkit-user-select: none;
          transition: background-color 140ms ease, border-color 140ms ease, transform 90ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .action-btn ha-icon {
          --mdc-icon-size: 18px;
        }
        .action-btn span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        .action-btn:hover {
          background: rgba(var(--rgb-primary-text-color, 150, 150, 150), 0.1);
        }
        .action-btn:active {
          transform: scale(0.96);
        }
        .action-btn.tone-orange.active {
          background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.18);
          border-color: rgba(var(--rgb-warning-color, 255, 152, 0), 0.45);
          color: var(--warning-color, #ff9800);
        }
        .action-btn.tone-blue.active {
          background: rgba(var(--rgb-info-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-info-color, 3, 169, 244), 0.45);
          color: var(--info-color, #03a9f4);
        }
        .action-btn.tone-green.active {
          background: rgba(var(--rgb-success-color, 76, 175, 80), 0.18);
          border-color: rgba(var(--rgb-success-color, 76, 175, 80), 0.45);
          color: var(--success-color, #4caf50);
        }
        .action-btn.tone-primary.active {
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.18);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.45);
          color: var(--primary-color, #03a9f4);
        }
      </style>
      <ha-card>
        <div
          class="header-row ${snap.navigationPath ? "clickable" : ""}"
          id="vehicle-header"
          ${snap.navigationPath ? 'role="button" tabindex="0"' : ""}
        >
          <div class="identity">
            <span class="vehicle-badge" style="background: ${snap.batteryAccentBg}; color: ${snap.batteryColor};">
              <ha-icon icon="${escapeHtml(snap.icon)}"></ha-icon>
            </span>
            <div class="title-stack">
              <span class="vehicle-name">${escapeHtml(snap.name)}</span>
              ${
                snap.subtitle
                  ? `<span class="vehicle-subtitle ${isDetailView && snap.subtitleEntity ? "tappable-metric" : ""}" ${isDetailView && snap.subtitleEntity ? `data-more-info="${escapeHtml(snap.subtitleEntity)}"` : ""}>${escapeHtml(snap.subtitle)}</span>`
                  : ""
              }
            </div>
          </div>
          <div class="header-right">
            ${statusPillHtml}
            ${chevronHtml}
          </div>
        </div>
        ${batterySectionHtml}
        ${detailChipsHtml}
        ${actionsHtml}
      </ha-card>
    `;

    // Bind all direct more-info targets (status pills, detail chips, detail metrics).
    this.shadowRoot.querySelectorAll("[data-more-info]").forEach((element) => {
      const targetEntityId = element.getAttribute("data-more-info");
      if (!targetEntityId) {
        return;
      }
      element.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        openMoreInfo(this, targetEntityId);
      });
    });

    if (snap.navigationPath) {
      const headerEl = this.shadowRoot.getElementById("vehicle-header");
      const batteryEl = this.shadowRoot.querySelector(".battery-block");
      const openVehicle = () => {
        triggerHaptic("light");
        navigateToTarget(snap.navigationPath);
      };
      if (headerEl) {
        headerEl.addEventListener("click", openVehicle);
        headerEl.addEventListener("keydown", (keyEvent) => {
          if (keyEvent.target?.closest?.("button")) {
            return;
          }
          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
            keyEvent.preventDefault();
            openVehicle();
          }
        });
      }
      if (batteryEl) {
        batteryEl.addEventListener("click", openVehicle);
      }
    }

    // Bind quick-action buttons with tap -> execute and hold (520ms) -> more-info.
    this.shadowRoot.querySelectorAll(".action-btn").forEach((btnElement) => {
      const idx = Number(btnElement.getAttribute("data-action-index"));
      const actionItem = snap.actions[idx];
      if (!actionItem) {
        return;
      }

      let holdTriggered = false;
      let startX = 0;
      let startY = 0;
      const cancelHold = () => {
        if (this._holdTimerId !== null) {
          window.clearTimeout(this._holdTimerId);
          this._holdTimerId = null;
        }
      };

      btnElement.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !actionItem.entityId) {
          return;
        }
        holdTriggered = false;
        startX = event.clientX;
        startY = event.clientY;
        cancelHold();
        this._holdTimerId = window.setTimeout(() => {
          this._holdTimerId = null;
          holdTriggered = true;
          triggerHaptic("medium");
          openMoreInfo(this, actionItem.entityId);
        }, 520);
      });
      btnElement.addEventListener("pointermove", (event) => {
        if (this._holdTimerId === null) {
          return;
        }
        if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) {
          cancelHold();
        }
      });
      btnElement.addEventListener("pointerup", cancelHold);
      btnElement.addEventListener("pointercancel", cancelHold);
      btnElement.addEventListener("pointerleave", cancelHold);
      btnElement.addEventListener("contextmenu", (event) => event.preventDefault());

      btnElement.addEventListener("click", (clickEvent) => {
        clickEvent.stopPropagation();
        if (holdTriggered) {
          holdTriggered = false;
          return;
        }
        if (typeof actionItem.run === "function") {
          triggerHaptic("light");
          actionItem.run();
        }
      });
    });
  }
}

if (!customElements.get("mj-vehicle-card")) {
  customElements.define("mj-vehicle-card", MjVehicleCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "mj-vehicle-card")) {
  window.customCards.push({
    type: "mj-vehicle-card",
    name: "MJ Vehicle card",
    description:
      "Native-look vehicle card with battery bar, status badges, clickable more-info, and quick controls.",
    preview: true,
  });
}
