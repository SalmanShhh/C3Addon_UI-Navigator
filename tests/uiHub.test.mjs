// Tests for the shared UI hub (src/runtime/uiHub.js).
//
// The hub must stay compatible with the released Virtual Cursor addon, which publishes
// cursors in its own global Set and re-reads that global on every add/delete. The
// "live Virtual Cursor" cases below run a verbatim copy of that addon's registry code
// against the hub in both creation orders.
//
// Run: npm test   (or: node tests/uiHub.test.mjs). Exits non-zero on any failure.

import assert from "node:assert/strict";
import fs from "node:fs";
import { getUIHub, HUB_KEY, HUB_VERSION, CURSOR_REGISTRY_KEY } from "../src/runtime/uiHub.js";

// ── Verbatim copy of virtual_cursor/src/runtime/instance.js registry (v1.2.2.0) ──────
const VC_CURSOR_REGISTRY_KEY = "__salmanshh_virtual_cursor_pointers__";
function vcGetCursorRegistry() {
  let registry = globalThis[VC_CURSOR_REGISTRY_KEY];
  if (!registry) {
    registry = new Set();
    globalThis[VC_CURSOR_REGISTRY_KEY] = registry;
  }
  return registry;
}
// Mirrors the released cursor contract: { getPosition, isInteracting, isEnabled }.
function vcCreateCursor() {
  const state = { enabled: true, x: 10, y: 20, interacting: false };
  const contract = {
    getPosition: () => [state.x, state.y],
    isInteracting: () => state.interacting,
    isEnabled: () => state.enabled !== false,
  };
  vcGetCursorRegistry().add(contract); // constructor
  return { state, contract, release: () => vcGetCursorRegistry().delete(contract) };
}

function resetGlobals() {
  delete globalThis[HUB_KEY];
  delete globalThis[CURSOR_REGISTRY_KEY];
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

// ── Hub basics ───────────────────────────────────────────────────────────────────

test("creates one hub on globalThis and reuses it", () => {
  const a = getUIHub();
  const b = getUIHub();
  assert.equal(a, b);
  assert.equal(globalThis[HUB_KEY], a);
  assert.equal(a["version"], HUB_VERSION);
});

test("on/emit/off deliver payloads and unsubscribe", () => {
  const hub = getUIHub();
  const seen = [];
  const cb = (p) => seen.push(p);
  const unsubscribe = hub["on"]("stack", cb);
  hub["emit"]("stack", 1);
  unsubscribe();
  hub["emit"]("stack", 2);
  hub["on"]("stack", cb);
  hub["off"]("stack", cb);
  hub["emit"]("stack", 3);
  assert.deepEqual(seen, [1]);
  assert.equal(hub["listeners"].has("stack"), false);
});

test("a throwing listener does not stop the others", () => {
  const hub = getUIHub();
  const seen = [];
  const originalError = console.error;
  let reported = 0;
  console.error = () => reported++;
  try {
    hub["on"]("mode", () => { throw new Error("boom"); });
    hub["on"]("mode", (p) => seen.push(p));
    hub["emit"]("mode", "gamepad");
  } finally {
    console.error = originalError;
  }
  assert.deepEqual(seen, ["gamepad"]);
  assert.equal(reported, 1);
});

test("listeners may unsubscribe while being called", () => {
  const hub = getUIHub();
  const seen = [];
  let unsubscribe = null;
  unsubscribe = hub["on"]("t", () => { seen.push("a"); unsubscribe(); });
  hub["on"]("t", () => seen.push("b"));
  hub["emit"]("t");
  hub["emit"]("t");
  assert.deepEqual(seen, ["a", "b", "b"]);
});

test("setSlot is last-writer-wins and announces itself", () => {
  const hub = getUIHub();
  const announced = [];
  hub["on"]("slot:director", (api) => announced.push(api));
  const first = { name: "first" };
  const second = { name: "second" };
  hub["setSlot"]("director", first);
  hub["setSlot"]("director", second);
  assert.equal(hub["getSlot"]("director"), second);
  assert.deepEqual(announced, [first, second]);
});

test("clearSlot only clears for the current owner", () => {
  const hub = getUIHub();
  const stale = {};
  const current = {};
  hub["setSlot"]("router", stale);
  hub["setSlot"]("router", current);
  assert.equal(hub["clearSlot"]("router", stale), false);
  assert.equal(hub["getSlot"]("router"), current);
  assert.equal(hub["clearSlot"]("router", current), true);
  assert.equal(hub["getSlot"]("router"), null);
  assert.equal(hub["getSlot"]("never-set"), null);
});

// ── Versioning ───────────────────────────────────────────────────────────────────

test("upgrades an older hub in place and keeps its data", () => {
  const director = { tag: "director" };
  const listener = () => {};
  const old = { version: 0, slots: { director }, listeners: new Map([["stack", new Set([listener])]]) };
  globalThis[HUB_KEY] = old;
  const hub = getUIHub();
  assert.equal(hub, old);
  assert.equal(hub["version"], HUB_VERSION);
  assert.equal(hub["getSlot"]("director"), director);
  assert.equal(hub["listeners"].get("stack").has(listener), true);
  assert.equal(typeof hub["hasActiveCursor"], "function");
});

test("never downgrades a newer hub", () => {
  const newerEmit = () => "newer";
  globalThis[HUB_KEY] = { version: HUB_VERSION + 1, emit: newerEmit };
  const hub = getUIHub();
  assert.equal(hub["version"], HUB_VERSION + 1);
  assert.equal(hub["emit"], newerEmit);
});

test("replaces a non-object global", () => {
  globalThis[HUB_KEY] = 42;
  const hub = getUIHub();
  assert.equal(typeof hub, "object");
  assert.equal(hub["version"], HUB_VERSION);
});

// ── Live Virtual Cursor compatibility ─────────────────────────────────────────────

test("registry key matches the released Virtual Cursor source", () => {
  assert.equal(CURSOR_REGISTRY_KEY, VC_CURSOR_REGISTRY_KEY);
  const vcSource = new URL("../../virtual_cursor/src/runtime/instance.js", import.meta.url);
  if (fs.existsSync(vcSource)) {
    const text = fs.readFileSync(vcSource, "utf8");
    assert.ok(text.includes(`"${CURSOR_REGISTRY_KEY}"`), "Virtual Cursor no longer uses this key");
  }
});

test("Virtual Cursor first, hub second: same Set, add/release still work", () => {
  const cursor = vcCreateCursor();
  const registry = globalThis[CURSOR_REGISTRY_KEY];
  const hub = getUIHub();
  assert.equal(hub["getCursors"](), registry);
  assert.equal(globalThis[CURSOR_REGISTRY_KEY], registry, "hub must not replace the global");
  assert.equal(hub["hasActiveCursor"](), true);
  cursor.state.enabled = false;
  assert.equal(hub["hasActiveCursor"](), false);
  cursor.release();
  assert.equal(registry.size, 0);
});

test("hub first, Virtual Cursor second: cursor lands in the hub's Set", () => {
  const hub = getUIHub();
  const registry = hub["getCursors"]();
  assert.equal(hub["hasActiveCursor"](), false);
  const cursor = vcCreateCursor();
  assert.equal(globalThis[CURSOR_REGISTRY_KEY], registry);
  assert.equal(registry.has(cursor.contract), true);
  assert.equal(hub["hasActiveCursor"](), true);
  cursor.release();
  assert.equal(registry.size, 0);
  assert.equal(hub["hasActiveCursor"](), false);
});

test("hub never mutates cursor entries", () => {
  const cursor = vcCreateCursor();
  const keysBefore = Object.keys(cursor.contract).join(",");
  const hub = getUIHub();
  hub["hasActiveCursor"]();
  hub["getCursors"]();
  assert.equal(Object.keys(cursor.contract).join(","), keysBefore);
  assert.deepEqual(cursor.contract.getPosition(), [10, 20]);
});

test("ButtonKit still reads the same registry after the hub exists", () => {
  // ButtonKit reads globalThis[key] directly each frame (buttonkit instance.js _readCursorSample).
  getUIHub();
  const cursor = vcCreateCursor();
  const seenByButtonKit = Array.from(globalThis["__salmanshh_virtual_cursor_pointers__"]);
  assert.deepEqual(seenByButtonKit, [cursor.contract]);
});

test("isUserEnabled wins over isEnabled; missing both counts as enabled; throwing entry is skipped", () => {
  const hub = getUIHub();
  const registry = hub["getCursors"]();
  registry.add({ isUserEnabled: () => true, isEnabled: () => false });
  assert.equal(hub["hasActiveCursor"](), true);
  registry.clear();
  registry.add({ isEnabled: () => { throw new Error("broken"); } });
  assert.equal(hub["hasActiveCursor"](), false);
  registry.add({});
  assert.equal(hub["hasActiveCursor"](), true);
});

// ── Runner ────────────────────────────────────────────────────────────────────────

let failed = 0;
for (const { name, fn } of tests) {
  resetGlobals();
  try {
    fn();
    console.log(`  ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`  FAIL ${name}`);
    console.log(`       ${error?.message ?? error}`);
  }
}
resetGlobals();
console.log(`\n${tests.length - failed}/${tests.length} passed`);
if (failed) {
  process.exit(1);
}
