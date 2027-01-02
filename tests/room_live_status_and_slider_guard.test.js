import assert from "node:assert/strict";
import test from "node:test";

import { computeRoomLiveStatus } from "../src/cards/shared/room_live_status.js";
import {
  installBottomSheetHorizontalGuard,
  isNativeWindowTrackedSliderEvent,
} from "../src/cards/shared/ui_helpers.js";

test("isNativeWindowTrackedSliderEvent detects HA sliders and range inputs via composedPath", () => {
  assert.equal(
    isNativeWindowTrackedSliderEvent({
      composedPath: () => [{ tagName: "DIV" }, { tagName: "ha-control-slider" }],
    }),
    true
  );
  assert.equal(
    isNativeWindowTrackedSliderEvent({
      composedPath: () => [{ tagName: "INPUT", type: "range" }],
    }),
    true
  );
  assert.equal(
    isNativeWindowTrackedSliderEvent({
      composedPath: () => [{ tagName: "INPUT", type: "text" }, { tagName: "DIV" }],
    }),
    false
  );
});

test("installBottomSheetHorizontalGuard bypasses native sliders while guarding non-slider drags", () => {
  const listeners = new Map();
  const contentEl = {
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type) {
      listeners.delete(type);
    },
  };

  const cleanup = installBottomSheetHorizontalGuard(contentEl);

  // 1. Horizontal pointer drag inside <ha-control-slider> must NOT call stopPropagation
  let sliderStopped = false;
  listeners.get("pointerdown")({
    pointerType: "touch",
    pointerId: 1,
    clientX: 100,
    clientY: 100,
    composedPath: () => [{ tagName: "DIV" }, { tagName: "HA-CONTROL-SLIDER" }],
  });
  listeners.get("pointermove")({
    pointerType: "touch",
    pointerId: 1,
    clientX: 160,
    clientY: 102,
    stopPropagation() {
      sliderStopped = true;
    },
  });
  assert.equal(sliderStopped, false);

  // 2. Horizontal pointer drag inside generic content MUST still call stopPropagation
  let genericStopped = false;
  listeners.get("pointerdown")({
    pointerType: "touch",
    pointerId: 2,
    clientX: 100,
    clientY: 100,
    composedPath: () => [{ tagName: "DIV" }],
  });
  listeners.get("pointermove")({
    pointerType: "touch",
    pointerId: 2,
    clientX: 160,
    clientY: 102,
    stopPropagation() {
      genericStopped = true;
    },
  });
  assert.equal(genericStopped, true);

  cleanup();
});

test("computeRoomLiveStatus stays empty at rest and prioritizes safety > openings > occupancy", () => {
  const idleHass = {
    entities: {},
    states: {
      "binary_sensor.living_motion": { state: "off", attributes: { device_class: "motion" } },
      "binary_sensor.living_window": { state: "off", attributes: { device_class: "window" } },
    },
  };
  const idle = computeRoomLiveStatus(
    idleHass,
    ["binary_sensor.living_motion", "binary_sensor.living_window"],
    "da"
  );
  assert.deepEqual(idle.chips, []);
  assert.equal(idle.sensorsDotTone, "");

  // Active Dynamic Areas occupied + raw motion -> prefers Dynamic Areas occupied entity and Occupied label
  const occHass = {
    entities: {
      "binary_sensor.living_occupied": { platform: "dynamic_areas" },
    },
    states: {
      "binary_sensor.living_motion": { state: "on", attributes: { device_class: "motion" } },
      "binary_sensor.living_occupied": { state: "on", attributes: { device_class: "occupancy" } },
    },
  };
  const occ = computeRoomLiveStatus(
    occHass,
    ["binary_sensor.living_motion", "binary_sensor.living_occupied"],
    "da"
  );
  assert.equal(occ.chips.length, 1);
  assert.equal(occ.chips[0].id, "occupancy");
  assert.equal(occ.chips[0].label, "Optaget");
  assert.equal(occ.chips[0].primaryEntityId, "binary_sensor.living_occupied");
  assert.equal(occ.sensorsDotTone, "primary");

  // Safety + 2 open windows + motion -> 3 ordered chips, safety wins sensorsDotTone with pulsing dot
  const alertHass = {
    entities: {},
    states: {
      "binary_sensor.kitchen_leak": { state: "on", attributes: { device_class: "moisture" } },
      "binary_sensor.kitchen_win_1": { state: "on", attributes: { device_class: "window" } },
      "binary_sensor.kitchen_win_2": { state: "on", attributes: { device_class: "window" } },
      "binary_sensor.kitchen_motion": { state: "on", attributes: { device_class: "motion" } },
    },
  };
  const alertEn = computeRoomLiveStatus(
    alertHass,
    [
      "binary_sensor.kitchen_leak",
      "binary_sensor.kitchen_win_1",
      "binary_sensor.kitchen_win_2",
      "binary_sensor.kitchen_motion",
    ],
    "en"
  );
  assert.deepEqual(
    alertEn.chips.map((chip) => chip.id),
    ["safety", "openings", "occupancy"]
  );
  assert.equal(alertEn.chips[0].label, "Leak");
  assert.equal(alertEn.chips[0].isPulsing, true);
  assert.equal(alertEn.chips[1].label, "2 windows");
  assert.equal(alertEn.chips[2].label, "Motion");
  assert.equal(alertEn.sensorsDotTone, "danger");
});
