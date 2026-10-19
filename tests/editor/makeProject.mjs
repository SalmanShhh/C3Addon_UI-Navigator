// Builds the UI-suite test project (a folder project) from a blank project the editor made.
// Layers: Background, UI (container: Menu > MenuButtons, Settings, Confirm), Top (cursor).
// Objects: Keyboard, Mouse, Touch, Gamepad, UIForge, UIDirector, Btn (ButtonKit) and a
// Cursor (Virtual Cursor, initially disabled, Controls = Arrow keys + Gamepad).
import fs from "node:fs";
import path from "node:path";

export function makeProject(blankDir, outDir, { dom = false, spritePng }) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.cpSync(blankDir, outDir, { recursive: true });

  let sid = 100000000000000;
  const nextSid = () => ++sid;
  let uid = 0;
  let imageSpriteId = 4100000;
  const write = (rel, data) => {
    const p = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, typeof data === "string" || Buffer.isBuffer(data) ? data : JSON.stringify(data, null, "\t"));
  };

  // ── Object types ──
  const singleGlobal = (name, pluginId, properties = {}) => ({
    name, "plugin-id": pluginId, sid: nextSid(),
    "singleglobal-inst": { type: name, properties, uid: uid++, sid: nextSid(), tags: "" },
  });
  const sprite = (name, behaviorTypes) => ({
    name, "plugin-id": "Sprite", sid: nextSid(), isGlobal: false, editorNewInstanceIsReplica: true,
    instanceVariables: [], behaviorTypes, effectTypes: [],
    animations: { items: [{ frames: [{
      width: 16, height: 16, originX: 0.5, originY: 0.5, originalSource: "", exportFormat: "lossless",
      exportQuality: 0.8, fileType: "image/png", imageSpriteId: ++imageSpriteId,
      collisionPoly: { points: [0, 0, 1, 0, 1, 1, 0, 1] }, useCollisionPoly: true, duration: 1, tag: "" }],
      sid: nextSid(), name: "Animation 1", isLooping: false, isPingPong: false, repeatCount: 1, repeatTo: 0, speed: 0 }],
      subfolders: [] },
  });
  const types = [
    singleGlobal("Keyboard", "Keyboard"),
    singleGlobal("Mouse", "Mouse"),
    singleGlobal("Touch", "Touch"),
    singleGlobal("Gamepad", "gamepad", { "analog-deadzone": 25 }),
    singleGlobal("UIForge", "salmanshh_uiforge"),
    singleGlobal("UIDirector", "salmanshh_uidirector"),
    sprite("Btn", [{ behaviorId: "salmanshh_buttonkit", name: "ButtonKit", sid: nextSid() }]),
    sprite("Cursor", [{ behaviorId: "salmanshh_virtual_cursor", name: "VirtualCursor", sid: nextSid() }]),
  ];
  for (const t of types) write(`objectTypes/${t.name}.json`, t);
  const png = fs.readFileSync(spritePng);
  write("images/btn-animation 1-000.png", png);
  write("images/cursor-animation 1-000.png", png);

  // ── Layout ──
  const layer = (name, subLayers = [], instances = []) => ({
    name, overriden: 0, subLayers, instances, sid: nextSid(), effectTypes: [],
    isInitiallyVisible: true, isInitiallyInteractive: true, isHTMLElementsLayer: false,
    color: [1, 1, 1, 1], backgroundColor: [1, 1, 1, 1], isTransparent: true, sampling: "auto",
    parallaxX: 1, parallaxY: 1, scaleRate: 1, forceOwnTexture: false, renderingMode: "3d",
    drawOrder: "z-order", useRenderCells: false, blendMode: "normal", zElevation: 0, global: false,
  });
  const inst = (type, x, y, w, h, behaviors = {}) => ({
    type, properties: { "initially-visible": true, "initial-animation": "Animation 1", "initial-frame": 0,
      "enable-collisions": true, "live-preview": false },
    uid: uid++, sid: nextSid(), tags: "", instanceVariables: {}, behaviors, showing: true, locked: false,
    world: { x, y, width: w, height: h, originX: 0.5, originY: 0.5, color: [1, 1, 1, 1], z: 0, angle: 0 },
  });
  const btn = (x, y) => inst("Btn", x, y, 160, 48);
  const layoutFile = path.join(outDir, "layouts/Layout 1.json");
  const layout = JSON.parse(fs.readFileSync(layoutFile, "utf8"));
  const bg = layout.layers[0];
  bg.name = "Background";
  layout.layers = [
    bg,
    layer("UI", [
      layer("Menu", [layer("MenuButtons", [], [btn(200, 120), btn(200, 200), btn(200, 280)])]),
      layer("Settings", [], [btn(500, 120), btn(500, 200)]),
      layer("Confirm", [], [btn(700, 300)]),
    ]),
    layer("Top", [], [inst("Cursor", 60, 60, 16, 16, { VirtualCursor: { properties: {
      enabled: false, defaultControls: true, controlScheme: "arrows_gamepad" } } })]),
  ];
  layout.width = 854;
  layout.height = 480;
  write("layouts/Layout 1.json", layout);
  fs.rmSync(path.join(outDir, "layouts/Layout 1.uistate.json"), { force: true });

  // ── Project ──
  const projFile = path.join(outDir, "project.c3proj");
  const proj = JSON.parse(fs.readFileSync(projFile, "utf8"));
  proj.name = "UISuiteTest";
  proj.objectTypes.items = types.map((t) => t.name);
  proj.firstLayout = "Layout 1";
  if (dom) proj.useWorker = false; // a boolean: "auto" or true/false
  const scirra = (type, id, name) => ({ type, id, name, author: "Scirra", bundled: false });
  const mine = (type, id, name) => ({ type, id, name, author: "SalmanShh", bundled: false });
  proj.usedAddons = [
    scirra("plugin", "Keyboard", "Keyboard"), scirra("plugin", "Mouse", "Mouse"),
    scirra("plugin", "Touch", "Touch"), scirra("plugin", "gamepad", "Gamepad"),
    scirra("plugin", "Sprite", "Sprite"),
    mine("plugin", "salmanshh_uiforge", "UIForge"), mine("plugin", "salmanshh_uidirector", "UIDirector"),
    mine("behavior", "salmanshh_buttonkit", "ButtonKit"), mine("behavior", "salmanshh_virtual_cursor", "Virtual Cursor"),
  ];
  write("project.c3proj", proj);
  return outDir;
}
