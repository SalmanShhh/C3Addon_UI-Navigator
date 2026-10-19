// End-to-end checks of UIForge + UIDirector + ButtonKit + Virtual Cursor in a real Construct 3
// editor preview, driven by c3cli: real key presses, mouse clicks and touches against the
// running addons. Used by run.mjs.
import path from "node:path";

export async function runSuite(editor, projectDir, addonsDir, shots) {
  const results = [];
  const errors = [];
  let preview;

  // Runtime helpers, installed as globals inside the runtime (page or worker).
  const INSTALL = `
    const g = globalThis;
    g.__t = {
      forge: () => runtime.objects.UIForge.getFirstInstance(),
      director: () => runtime.objects.UIDirector.getFirstInstance(),
      btns: () => runtime.objects.Btn.getAllInstances().sort((a, b) => a.uid - b.uid),
      btnsOn: (layer) => __t.btns().filter((b) => b.layer.name === layer).sort((a, b) => a.y - b.y || a.x - b.x),
      kit: (b) => b.behaviors.ButtonKit,
      cursor: () => runtime.objects.Cursor.getFirstInstance(),
      vc: () => __t.cursor().behaviors.VirtualCursor,
      clicks: [],
      trig: {},
      state() {
        const f = __t.forge();
        return { group: f._activeGroupName, stack: [...f._focusStack], focused: f._focusedUID,
          mode: f._inputMode, nav: f._navVisible, dir: f._navDirection };
      },
      css(inst) { return inst.layer.layerToCssPx(inst.x, inst.y); },
    };
    // Count UIForge triggers by name.
    { const f = __t.forge(); if (!f.__wrapped) { f.__wrapped = true; const t = f._trigger.bind(f); f._trigger = (m) => { __t.trig[m] = (__t.trig[m] ?? 0) + 1; return t(m); }; } }
    // Count ButtonKit activations per button.
    for (const b of __t.btns()) {
      const k = __t.kit(b);
      if (k.__wrapped) continue;
      k.__wrapped = true;
      const orig = k._activateInternal.bind(k);
      k._activateInternal = (...a) => { __t.clicks.push(b.uid); return orig(...a); };
    }
    return true;
  `;

  async function ev(body, arg) {
    return preview.eval(`const __arg = ${JSON.stringify(arg ?? null)};\n${body}`);
  }
  async function waitFor(body, label, timeoutMs = 3000) {
    const t0 = Date.now();
    let last;
    while (Date.now() - t0 < timeoutMs) {
      last = await ev(body);
      if (last === true) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error(`timed out waiting for ${label}; last=${JSON.stringify(last)}`);
  }
  const state = () => ev("return __t.state();");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function key(k) { await preview.keyboard.press(k); await sleep(80); }

  async function test(name, fn) {
    const before = errors.length;
    try {
      await fn();
      if (errors.length > before) throw new Error("runtime errors: " + errors.slice(before).join(" | "));
      results.push(["ok  ", name]);
    } catch (e) {
      results.push(["FAIL", name, e.message]);
      try { await preview.screenshot({ path: path.join(shots, `fail-${results.length}.png`) }); } catch {}
    }
  }
  function assert(c, msg) { if (!c) throw new Error(msg); }

  const project = await editor.open(projectDir, { addons: [addonsDir] });
  assert(project.report.outcome === "opened",
    "project did not open: " + project.report.outcome + " " + JSON.stringify(project.report.dialogs ?? project.report.consoleErrors ?? ""));
  preview = await project.preview();
  preview.on("pageError", (e) => errors.push(String(e?.message ?? e)));
  preview.on("consoleError", (e) => errors.push(String(e?.text ?? e?.message ?? e)));
  await sleep(500);
  await ev(INSTALL);
  const runtimeIn = preview.runtimeIn;

  await test("UIDirector screen -> UIForge group; sublayer buttons focused", async () => {
    await ev(`const d = __t.director();
      d._actTrackLayer("Menu", "normal", true, false);
      d._actTrackLayer("Settings", "normal", true, false);
      d._actTrackLayer("Confirm", "popup", true, false);
      d._actSetLayerState("Settings", "hidden");
      d._actSetLayerState("Confirm", "hidden");
      d._actFocusLayer("Menu"); return true;`);
    await waitFor(`const s = __t.state(); return (s.group === "Menu" && s.focused === __t.btnsOn("MenuButtons")[0].uid) || s;`, "Menu focused");
    const kitFocused = await ev(`const k = __t.kit(__t.btnsOn("MenuButtons")[0]); return k._focused ?? k._isFocused;`);
    assert(kitFocused === true, "ButtonKit not told it is focused: " + kitFocused);
  });

  await test("K3/K4: arrow keys move focus (spatial), Direction = down", async () => {
    await key("ArrowDown");
    await waitFor(`return __t.state().focused === __t.btnsOn("MenuButtons")[1].uid || __t.state();`, "second button");
    const s = await state();
    assert(s.dir === "down" && s.mode === "mouse_keyboard" && s.nav === true, JSON.stringify(s));
  });

  await test("K3: holding an arrow key repeats", async () => {
    await ev(`__t.forge()._setFocusByUID(__t.btnsOn("MenuButtons")[0].uid); __t.trig.OnNavigated = 0; return true;`);
    await preview.keyboard.down("ArrowDown");
    await sleep(700); // 400 ms delay, then repeats every 120 ms
    await preview.keyboard.up("ArrowDown");
    const r = await ev(`return __t.trig.OnNavigated;`);
    assert(r >= 3, "held key navigated " + r + " times in 700 ms (expected 1 + repeats)");
  });

  await test("K3: Tab then Enter activates the focused button", async () => {
    await ev(`__t.clicks.length = 0; __t.forge()._setFocusByUID(__t.btnsOn("MenuButtons")[0].uid); return true;`);
    await key("Tab");
    await key("Enter");
    const r = await ev(`return { clicks: [...__t.clicks], focused: __t.state().focused, second: __t.btnsOn("MenuButtons")[1].uid };`);
    assert(r.focused === r.second && r.clicks.length === 1 && r.clicks[0] === r.second, JSON.stringify(r));
  });

  await test("K1/B1: real mouse move switches mode, hides highlight; click activates the button", async () => {
    await ev(`__t.clicks.length = 0; return true;`);
    const [x, y] = await ev(`return __t.css(__t.btnsOn("MenuButtons")[2]);`);
    await preview.mouse.move(x - 30, y + 2);
    await preview.mouse.move(x, y);
    await sleep(150);
    const s = await state();
    assert(s.mode === "mouse_keyboard" && s.nav === false, "mode/nav " + JSON.stringify(s));
    await preview.mouse.click(x, y);
    await sleep(150);
    const r = await ev(`return { clicks: [...__t.clicks], target: __t.btnsOn("MenuButtons")[2].uid, focused: __t.state().focused };`);
    assert(r.clicks.includes(r.target), "click did not reach ButtonKit: " + JSON.stringify(r));
    assert(r.focused === r.target, "hover did not move UIForge focus: " + JSON.stringify(r));
  });

  await test("K2/B2: a touch tap switches to touch mode and clicks", async () => {
    await ev(`__t.clicks.length = 0; return true;`);
    const [x, y] = await ev(`return __t.css(__t.btnsOn("MenuButtons")[0]);`);
    await preview.window.evaluate(([x, y]) => {
      const canvas = document.querySelector("canvas");
      const opts = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, button: 0, buttons: 1 };
      canvas.dispatchEvent(new PointerEvent("pointerdown", opts));
      setTimeout(() => canvas.dispatchEvent(new PointerEvent("pointerup", { ...opts, buttons: 0 })), 120);
    }, [x, y]);
    await sleep(400);
    const r = await ev(`return { mode: __t.state().mode, clicks: [...__t.clicks], target: __t.btnsOn("MenuButtons")[0].uid };`);
    assert(r.mode === "touch", "mode " + JSON.stringify(r));
    assert(r.clicks.includes(r.target), "tap did not click: " + JSON.stringify(r));
  });

  await test("D3: Escape on the root screen closes nothing", async () => {
    await key("Escape");
    await sleep(300);
    const r = await ev(`return { screens: __t.director()._focusStack.map((f) => f.layerName), s: __t.state() };`);
    assert(r.s.group === "Menu" && r.screens.join() === "Menu", JSON.stringify(r));
  });

  await test("D1/D2: open Settings (fade) -> focus after transition; Escape -> back with focus restored", async () => {
    const second = await ev(`return __t.btnsOn("MenuButtons")[1].uid;`);
    await ev(`__t.forge()._setFocusByUID(__arg); __t.director()._actFocusLayer("Settings"); return true;`, second);
    await waitFor(`const s = __t.state(); return (s.group === "Settings" && s.focused === __t.btnsOn("Settings")[0].uid) || s;`, "Settings focused", 3000);
    await key("Escape");
    await waitFor(`const s = __t.state(); return (s.group === "Menu" && s.focused === __arg) || s;`.replace("__arg", String(second)), "back on Menu with second button", 3000);
  });

  await test("D4: popup takes focus; Escape closes it and returns to Menu", async () => {
    await ev(`__t.director()._actShowPopup("Confirm"); return true;`);
    await waitFor(`const s = __t.state(); return (s.group === "Confirm" && s.focused === __t.btnsOn("Confirm")[0].uid) || s;`, "popup focused", 3000);
    await key("Escape");
    await key("Escape"); // a second press during the close must not restart it or go back a screen
    await waitFor(`return __t.state().group === "Menu" || __t.state();`, "Menu again", 3000);
    const screens = await ev(`return __t.director()._focusStack.map((f) => f.layerName);`);
    assert(screens.join() === "Menu", "screens " + JSON.stringify(screens));
  });

  await test("D5: Replace screen -> one group change, depth matches", async () => {
    await ev(`__t.trig.OnGroupChanged = 0; __t.director()._actReplaceScreen("Settings"); return true;`);
    await waitFor(`return __t.state().group === "Settings" || __t.state();`, "Settings", 3000);
    await sleep(400);
    const r = await ev(`return { gc: __t.trig.OnGroupChanged, stack: __t.state().stack };`);
    assert(r.gc === 1 && r.stack.join() === "Settings", JSON.stringify(r));
    await ev(`__t.director()._actReplaceScreen("Menu"); return true;`);
    await waitFor(`return __t.state().group === "Menu" || __t.state();`, "Menu", 3000);
  });

  await test("D6: save -> change -> load restores the groups", async () => {
    const saved = await ev(`return runtime.saveToJSONString();`);
    await ev(`__t.director()._actFocusLayer("Settings"); return true;`);
    await waitFor(`return __t.state().group === "Settings" || __t.state();`, "Settings", 3000);
    await ev(`return runtime.loadFromJSONString(__arg).then(() => true);`, saved);
    await sleep(600);
    await ev(INSTALL);
    const s = await state();
    assert(s.group === "Menu" && s.stack.join() === "Menu", JSON.stringify(s));
  });

  await test("C1/C2: with the cursor on, arrows move the cursor, Tab moves focus and snaps the cursor", async () => {
    await ev(`__t.vc()._enabled = true; __t.forge()._setFocusByUID(__t.btnsOn("MenuButtons")[0].uid); return true;`);
    const before = await ev(`return { f: __t.state().focused, x: __t.cursor().x, y: __t.cursor().y };`);
    await preview.keyboard.down("ArrowRight");
    await sleep(300);
    await preview.keyboard.up("ArrowRight");
    const mid = await ev(`return { f: __t.state().focused, x: __t.cursor().x, y: __t.cursor().y };`);
    assert(mid.f === before.f, "arrow moved UIForge focus while cursor active: " + JSON.stringify([before, mid]));
    assert(mid.x > before.x, "cursor did not move: " + JSON.stringify([before, mid]));
    await key("Tab");
    await sleep(100);
    const after = await ev(`const b = __t.btnsOn("MenuButtons")[1]; return { f: __t.state().focused, want: b.uid, x: __t.cursor().x, y: __t.cursor().y, bx: b.x, by: b.y };`);
    assert(after.f === after.want, "Tab did not move focus: " + JSON.stringify(after));
    assert(Math.abs(after.x - after.bx) < 1 && Math.abs(after.y - after.by) < 1, "cursor not snapped: " + JSON.stringify(after));
  });

  await test("C1: Enter interacts through the cursor and clicks the button under it", async () => {
    await ev(`__t.clicks.length = 0; return true;`);
    await preview.keyboard.down("Enter"); await sleep(100); await preview.keyboard.up("Enter"); // a human-length press
    await sleep(150);
    const held = await ev(`return { clicks: [...__t.clicks], under: __t.btnsOn("MenuButtons")[1].uid };`);
    assert(held.clicks.length === 1 && held.clicks[0] === held.under, "held press: " + JSON.stringify(held));
    await ev(`__t.clicks.length = 0; return true;`);
    await key("Enter"); // a tap shorter than a frame
    await sleep(150);
    const r = await ev(`return { clicks: [...__t.clicks], under: __t.btnsOn("MenuButtons")[1].uid };`);
    assert(r.clicks.length === 1 && r.clicks[0] === r.under, JSON.stringify(r));
  });

  await test("C4: disabling the cursor gives arrows back to UIForge", async () => {
    await ev(`__t.vc()._enabled = false; return true;`);
    const before = (await state()).focused;
    await key("ArrowDown");
    const s = await state();
    assert(s.focused !== before, "arrows still yielded: " + JSON.stringify(s));
  });

  await preview.close();
  await project.close();
  return { results, errors, runtimeIn };
}
