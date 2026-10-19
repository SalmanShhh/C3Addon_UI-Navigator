// Regression suite for the UIForge runtime (src/runtime/instance.js).
//
// Runs the real instance class against a small fake of the Construct runtime: layers,
// instances with UIForge-aware behaviors, keyboard state, runtime pointer events and a
// Gamepad object type that fires "gamepadinputupdate".
//
// Run: npm test   (or: node tests/runtime.test.mjs). Exits non-zero on any failure.

import createInstanceClass from "../src/runtime/instance.js";
import { HUB_KEY } from "../src/runtime/uiHub.js";

// ── Fake Construct environment ─────────────────────────────────────────────────────

globalThis.self = globalThis;
// Each condition method is a named function so _trigger calls can be recorded by name.
globalThis.C3 = {
  Plugins: {
    salmanshh_uiforge: {
      Cnds: new Proxy({}, { get: (_, name) => Object.assign(() => true, { cndName: name }) }),
    },
  },
};

function mkLayer(name, parentLayer = null) {
  return { name, parentLayer, isSelfAndParentsInteractive: true, isSelfAndParentsVisible: true };
}

// A ButtonKit-like behavior exposing the duck-typed UIForge contract.
function mkButtonBehavior() {
  return {
    focused: false,
    activations: 0,
    neighbours: {},
    _setFocused(v) { this.focused = v; },
    _activate() { this.activations++; },
    _isInteractive() { return true; },
    _getNavNeighbour(dir) { return this.neighbours[dir] ?? -1; },
  };
}

let nextUid = 1;
function mkButton(layer, x, y) {
  return { uid: nextUid++, x, y, layer, behaviors: { Button: mkButtonBehavior() } };
}

// Property values in config.caw.js order.
function props(overrides = {}) {
  const p = {
    navigation: 0, wrapAround: true, focusFirstAuto: true, followUIDirector: false,
    groupByLayer: true, pollGamepad: true, pollTouch: true, uidirectorObject: "UIDirector",
    gamepadObject: "Gamepad", touchObject: "Touch", debugMode: false, enabled: true,
    keyboardNavigation: true, ...overrides,
  };
  return Object.values(p);
}

function world({ instances = [], propOverrides = {}, withGamepad = false } = {}) {
  const keys = new Set();
  const listeners = {};
  const gamepadListeners = {};
  const gamepadType = {
    deadZone: 0.25,
    addEventListener(ev, cb) { (gamepadListeners[ev] ??= []).push(cb); },
    removeEventListener(ev, cb) { gamepadListeners[ev] = (gamepadListeners[ev] ?? []).filter((f) => f !== cb); },
  };
  const runtime = {
    dt: 1 / 60,
    tickCount: 0,
    objects: withGamepad ? { Gamepad: gamepadType } : {},
    keyboard: { isKeyDown: (code) => keys.has(code) },
    getInstanceByUid: (u) => instances.find((i) => i.uid === u) ?? null,
    addEventListener(ev, cb) { (listeners[ev] ??= []).push(cb); },
    removeEventListener(ev, cb) { listeners[ev] = (listeners[ev] ?? []).filter((f) => f !== cb); },
  };
  const triggered = [];
  class FakeBase {
    _getInitProperties() { return props(propOverrides); }
    _setTicking(v) { this._ticking = v; }
    _setTicking2(v) { this._ticking2 = v; }
    _trigger(cnd) { triggered.push(cnd?.cndName); }
    _release() {}
    get runtime() { return runtime; }
  }
  const inst = new (createInstanceClass(FakeBase))();
  inst.onCreate();

  const env = {
    inst, runtime, keys, triggered, listeners, instances,
    tick(frames = 1) {
      for (let f = 0; f < frames; f++) {
        runtime.tickCount++;
        inst._tick();
        inst._tick2();
      }
    },
    press(code) { keys.add(code); env.tick(); },
    release(code) { keys.delete(code); env.tick(); },
    tap(code) { env.press(code); env.release(code); },
    pointer(type, pointerType, extra = {}) {
      for (const cb of listeners[type] ?? []) cb({ type, pointerType, pointerId: 1, movementX: 3, movementY: 0, ...extra });
    },
    pad(buttons = [], axes = [0, 0]) {
      const b = Array.from({ length: 17 }, (_, i) => ({ pressed: buttons.includes(i), value: buttons.includes(i) ? 1 : 0 }));
      for (const cb of gamepadListeners.gamepadinputupdate ?? []) cb({ gamepads: [{ index: 0, axes, buttons: b }] });
    },
    count(name) { return triggered.filter((t) => t === name).length; },
  };
  return env;
}

// Three buttons in a column on layer "Menu" (spatial: down moves to the next one).
function menu(extra = {}) {
  const layer = mkLayer("Menu");
  const buttons = [mkButton(layer, 100, 100), mkButton(layer, 100, 200), mkButton(layer, 100, 300)];
  const env = world({ instances: buttons, ...extra });
  for (const b of buttons) env.inst._register(b.uid, "", -1);
  env.inst._pushFocusGroup("Menu");
  return { env, buttons, layer };
}

// ── Test runner ────────────────────────────────────────────────────────────────────

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
function assert(cond, msg) { if (!cond) throw new Error(msg); }

// ── Focus basics ───────────────────────────────────────────────────────────────────

test("an active group with entries works (getInstanceByUid, not getInstanceByUID)", () => {
  const { env, buttons } = menu();
  assert(env.inst._focusedUID === buttons[0].uid, "first button should be auto-focused");
  assert(buttons[0].behaviors.Button.focused, "behavior should be told it is focused");
});

test("arrow keys move focus and fire On navigated", () => {
  const { env, buttons } = menu();
  env.tap("ArrowDown");
  assert(env.inst._focusedUID === buttons[1].uid, "down should focus the second button");
  assert(env.count("OnNavigated") === 1, `OnNavigated fired ${env.count("OnNavigated")} times`);
  assert(env.inst._expNavDirection() === "down", "Direction should be down");
});

test("holding an arrow key repeats after the delay (no gamepad connected)", () => {
  const { env, buttons } = menu({ propOverrides: { wrapAround: false } });
  env.press("ArrowDown"); // first move immediately
  assert(env.inst._focusedUID === buttons[1].uid, "first move");
  env.tick(20); // 333 ms < 400 ms delay
  assert(env.inst._focusedUID === buttons[1].uid, "no repeat before the delay");
  env.tick(6); // past 400 ms
  assert(env.inst._focusedUID === buttons[2].uid, "repeat after the delay");
});

test("Tab / Shift+Tab step through reading order when orders tie", () => {
  const layer = mkLayer("Grid");
  // Created out of order on purpose: UIDs must not decide the order.
  const b = [mkButton(layer, 200, 100), mkButton(layer, 100, 200), mkButton(layer, 100, 100)];
  const env = world({ instances: b });
  for (const x of b) env.inst._register(x.uid, "", -1);
  env.inst._pushFocusGroup("Grid");
  assert(env.inst._focusedUID === b[2].uid, "top-left first");
  env.tap("Tab");
  assert(env.inst._focusedUID === b[0].uid, "then top-right");
  env.tap("Tab");
  assert(env.inst._focusedUID === b[1].uid, "then second row");
  env.keys.add("ShiftLeft");
  env.tap("Tab");
  assert(env.inst._focusedUID === b[0].uid, "shift+tab goes back");
  assert(env.inst._expNavDirection() === "previous", "Direction is previous");
});

test("an explicit nav neighbour overrides spatial navigation", () => {
  const { env, buttons } = menu();
  buttons[0].behaviors.Button.neighbours.down = buttons[2].uid;
  env.tap("ArrowDown");
  assert(env.inst._focusedUID === buttons[2].uid, "neighbour should win");
});

test("buttons on a sublayer join the screen layer's group when registered from their layer", () => {
  const screen = mkLayer("Menu");
  const sub = mkLayer("Buttons", screen);
  const btn = mkButton(sub, 100, 100);
  const other = mkButton(sub, 100, 200);
  const env = world({ instances: [btn, other] });
  env.inst._register(btn.uid, "Buttons", -1, { fromLayer: true });
  env.inst._register(other.uid, "Buttons", -1); // explicit group, no layer flag
  env.inst._pushFocusGroup("Menu");
  assert(env.inst._focusedUID === btn.uid, "sublayer button should be focused");
  assert(env.inst._isInActiveGroup(btn.uid), "in active group");
  assert(!env.inst._isInActiveGroup(other.uid), "explicitly grouped element stays in its own group");
});

// ── Confirm and highlight ──────────────────────────────────────────────────────────

test("Enter/Space only activate after keyboard navigation", () => {
  const { env, buttons } = menu();
  env.tap("Space");
  env.tap("Enter");
  assert(buttons[0].behaviors.Button.activations === 0, "no activation before navigating");
  env.tap("ArrowDown");
  env.tap("Enter");
  assert(buttons[1].behaviors.Button.activations === 1, "activates after navigating");
});

test("mouse movement switches to mouse mode, hides the highlight and disarms Enter", () => {
  const { env, buttons } = menu();
  env.tap("ArrowDown");
  assert(env.inst._navVisible, "highlight visible after keys");
  env.pointer("pointermove", "mouse");
  env.tick();
  assert(env.inst._inputMode === "mouse_keyboard", "mouse mode");
  assert(!env.inst._navVisible, "highlight hidden");
  env.tap("Enter");
  assert(buttons[1].behaviors.Button.activations === 0, "Enter disarmed by pointing");
  assert(env.inst._focusedUID === buttons[1].uid, "focus is kept");
});

test("a pointermove without movement does not count", () => {
  const { env } = menu();
  env.tap("ArrowDown");
  env.pointer("pointermove", "mouse", { movementX: 0, movementY: 0 });
  env.tick();
  assert(env.inst._navVisible, "still visible");
});

test("a touch switches to touch mode", () => {
  const { env } = menu();
  env.pointer("pointerdown", "touch");
  env.tick();
  assert(env.inst._inputMode === "touch", `mode ${env.inst._inputMode}`);
  assert(env.count("OnInputModeChanged") === 1, "OnInputModeChanged fired");
  env.pointer("pointerup", "touch");
  env.tick();
  assert(env.inst._touchCountPrev === 0, "touch released");
});

test("Poll Touch off ignores touch pointers", () => {
  const { env } = menu({ propOverrides: { pollTouch: false } });
  env.pointer("pointerdown", "touch");
  env.tick();
  assert(env.inst._inputMode === "mouse_keyboard", "mode unchanged");
});

test("Keyboard Navigation off leaves arrows/Enter alone but keeps Escape back", () => {
  const { env, buttons } = menu({ propOverrides: { keyboardNavigation: false } });
  env.tap("ArrowDown");
  assert(env.inst._focusedUID === buttons[0].uid, "arrows ignored");
  env.tap("Escape");
  assert(env.count("OnBackRequested") === 1, "back still works");
});

// ── Gamepad ────────────────────────────────────────────────────────────────────────

test("gamepad D-pad navigates and repeats while held", () => {
  const { env, buttons } = menu({ withGamepad: true, propOverrides: { wrapAround: false } });
  env.tick(); // binds the Gamepad listener
  env.pad([13]); // D-pad down
  env.tick();
  assert(env.inst._focusedUID === buttons[1].uid, "first move");
  assert(env.inst._inputMode === "gamepad", "gamepad mode");
  env.tick(26); // past 400 ms delay while held
  assert(env.inst._focusedUID === buttons[2].uid, "D-pad hold repeats");
});

test("gamepad A activates and a hotkey bound to A still fires", () => {
  const { env, buttons } = menu({ withGamepad: true });
  env.tick();
  env.inst._addHotkey("ok", "", "a", "");
  env.pad([0]);
  env.tick();
  assert(buttons[0].behaviors.Button.activations === 1, "A activated");
  assert(env.count("OnHotkeyPressed") === 1, "hotkey on A fired");
});

test("left stick navigates past the Gamepad object's dead zone", () => {
  const { env, buttons } = menu({ withGamepad: true });
  env.tick();
  env.pad([], [0, 0.2]); // inside the object's 0.25 dead zone
  env.tick();
  assert(env.inst._focusedUID === buttons[0].uid, "dead zone respected");
  env.pad([], [0, 0.9]);
  env.tick();
  assert(env.inst._focusedUID === buttons[1].uid, "stick moved focus");
});

// ── Hub ────────────────────────────────────────────────────────────────────────────

test("publishes the router slot and mode events on the shared hub", () => {
  const { env, buttons } = menu();
  const hub = globalThis[HUB_KEY];
  const router = hub["getSlot"]("router");
  assert(router && router["getInputMode"]() === "mouse_keyboard", "router slot");
  const modes = [];
  hub["on"]("mode", (p) => modes.push(p["mode"]));
  env.pointer("pointerdown", "touch");
  env.tick();
  assert(modes.join() === "touch", `modes ${modes}`);
  assert(router["isInActiveGroup"](buttons[1].uid), "isInActiveGroup");
  router["setFocusByUid"](buttons[2].uid);
  assert(env.inst._focusedUID === buttons[2].uid, "setFocusByUid");
  env.inst._release();
  assert(hub["getSlot"]("router") === null, "slot cleared on release");
  assert((env.listeners.pointermove ?? []).length === 0, "pointer listeners removed");
});

test("Notify input still drives navigation with auto-poll off", () => {
  const { env, buttons } = menu({ propOverrides: { pollGamepad: false } });
  env.inst._notifyInput(0, "down", 1);
  assert(env.inst._focusedUID === buttons[1].uid, "notify moved focus");
  env.tick(30);
  assert(env.inst._focusedUID !== buttons[1].uid, "notify hold repeats");
  env.inst._notifyInput(0, "down", 0);
  const at = env.inst._focusedUID;
  env.tick(30);
  assert(env.inst._focusedUID === at, "released stops repeating");
});

test("save/load keeps the from-layer flag", () => {
  const screen = mkLayer("Menu");
  const sub = mkLayer("Buttons", screen);
  const btn = mkButton(sub, 100, 100);
  const env = world({ instances: [btn] });
  env.inst._register(btn.uid, "Buttons", -1, { fromLayer: true });
  const data = JSON.parse(JSON.stringify(env.inst._saveToJson()));
  env.inst._loadFromJson(data);
  env.inst._pushFocusGroup("Menu");
  assert(env.inst._focusedUID === btn.uid, "still joins the screen group after load");
});

// ── Runner ─────────────────────────────────────────────────────────────────────────

let failed = 0;
for (const { name, fn } of tests) {
  delete globalThis[HUB_KEY];
  try {
    fn();
    console.log(`  ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`  FAIL ${name}`);
    console.log(`       ${error?.stack ?? error}`);
  }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
if (failed) {
  process.exit(1);
}
