import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";
import { getUIHub } from "./uiHub.js";

// KeyboardEvent.code values (what runtime.keyboard.isKeyDown accepts) for keyboard nav.
const KEY_DIRECTIONS = [
  ["ArrowUp", "up"],
  ["ArrowDown", "down"],
  ["ArrowLeft", "left"],
  ["ArrowRight", "right"],
];
const CONFIRM_KEYS = ["Enter", "NumpadEnter", "Space"];

// Shared name-to-index mapping for the standard Web Gamepad layout.
// Keeping this at module scope makes remapping easy and avoids per-tick object creation.
const GAMEPAD_BUTTON_INDEX = {
  a: 0,
  b: 1,
  x: 2,
  y: 3,
  lb: 4,
  rb: 5,
  lt: 6,
  rt: 7,
  back: 8,
  select: 8,
  start: 9,
  l3: 10,
  r3: 11,
  up: 12,
  dpad_up: 12,
  down: 13,
  dpad_down: 13,
  left: 14,
  dpad_left: 14,
  right: 15,
  dpad_right: 15,
};

// The UIDirector addon's stable plugin/addon id (its config.caw.js `id`). Object NAMES
// can be renamed freely in the editor, but the addon id never changes — so Menu Navigator
// resolves UIDirector (and the Gamepad object, by its plugin id) this way.
const UIDIRECTOR_ADDON_ID = "salmanshh_uidirector";
const GAMEPAD_PLUGIN_ID = "gamepad";

// ButtonKit's default focus order. Objects sharing it are ordered by position.
const UNSET_FOCUS_ORDER = -1;

// Combo parameter items, in the order the actions list them.
const GAMEPAD_BUTTONS = ["a", "b", "x", "y", "lb", "rb", "lt", "rt", "back", "start", "l3", "r3"];
const SIMULATED_CONTROLS = ["up", "down", "left", "right", "next", "previous", "confirm", "back"];

export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();
      const properties = this._getInitProperties();

      // Same order as config.caw.js, whose group rows take no value slot.
      this._navigationMode = this._combo(properties[0], ["spatial", "ordered"]);
      this._wrapNavigation = !!properties[1];
      this._autoFocusFirst = !!properties[2];
      this._keyboardNavigation = !!properties[3];
      this._gamepadAutoPoll = !!properties[4];
      this._touchAutoPoll = !!properties[5];
      this._followUIDirector = !!properties[6];
      this._autoLayerGrouping = !!properties[7];
      this._debugMode = !!properties[8];
      this._enabled = !!properties[9];

      // Input bindings and nav feel ship with sensible defaults and are tuned at
      // runtime via Set gamepad buttons / Set back key / Set focus movement rather than through properties.
      this._confirmButton = "a";
      this._backButton = "b";
      this._backKey = "Escape";
      this._repeatDelayMs = 400;
      this._repeatRateMs = 120;
      this._gamepadDeadzone = 0.15;
      this._spatialBias = 2.0;
      this._gamepadIndex = 0;
      this._keyboardObjectName = "Keyboard";

      // Object-type adapters for plugins that expose global interfaces (Gamepad/Touch).
      this._gamepadObjectTypeRef = null;
      this._gamepadEventPads = null;
      this._gamepadAddonDeadZone = null;
      this._onGamepadInputUpdate = null;
      this._onGamepadDisconnected = null;

      // Focus state and registration cache.
      this._focusGroups = new Map();
      this._focusStack = [];
      this._focusedUID = -1;
      this._previousFocusUID = -1;
      // The object being chosen while On chosen runs, or -1 (see _activateFocused).
      this._chosenUID = -1;
      // The focused object, once it is taken out of its menus (see _leaveRemovedFocus).
      this._removedFocusUID = -1;
      this._activeGroupName = "";
      this._previousGroupName = "";

      // Input mode transition state.
      this._inputMode = "mouse_keyboard";
      this._previousInputMode = "mouse_keyboard";

      // Event-context values exposed by conditions/expressions.
      this._activeHotkeyID = "";
      this._navDirection = "";
      this._backSource = "";

      // Hotkey and per-frame input edge-tracking.
      this._hotkeys = new Map();
      this._pressedButtons = new Set();
      this._previousButtons = new Map();
      this._previousKeys = new Set();

      this._axisX = 0;
      this._axisY = 0;
      // Held direction is combined once per tick from every source (gamepad, keyboard,
      // Notify input) so one idle source can't keep resetting another's repeat timer.
      this._gamepadHeldDirection = "";
      this._gamepadAxisDirection = "";
      this._keyboardHeldDirection = "";
      this._keyboardConfirmArmed = false;
      this._manualHeldDirection = "";
      this._heldDirection = "";
      this._nextRepeatAtMs = 0;
      this._elapsedMs = 0;

      this._lastUIDirectorLayer = "";
      this._lastUIDirectorState = "";
      this._uidirectorSynced = false;
      // Object types found by plugin id (see _findObjectTypeByPlugin).
      this._objectTypesByPlugin = new Map();

      this._cancelBackRequested = false;

      // Pointer activity (mouse/pen/touch) arrives as runtime events; it is queued here
      // and applied at the start of the next tick so triggers fire in tick order.
      this._pendingMouseActivity = false;
      this._pendingTouchActivity = false;
      this._touchCountPrev = 0;
      this._activeTouchIds = new Set();
      this._lastTouchEdge = "none";

      // Whether the focus highlight should show (gamepad/keyboard navigation in use).
      // Separate from InputMode, whose three values are a public contract. Starts on so
      // a controller-only player sees where focus is before their first input.
      this._navVisible = true;

      // Key presses also arrive as runtime "keydown" events and are queued per tick, so a
      // tap shorter than one frame (down and up between two ticks) still counts as a press.
      this._pendingKeyPresses = new Set();
      this._tickKeyPresses = new Set();
      this._onRuntimeKeyDown = (e) => {
        if (e?.repeat) {
          return;
        }
        if (e?.code) {
          this._pendingKeyPresses.add(String(e.code));
        }
        const which = e?.which ?? e?.keyCode;
        if (which) {
          this._pendingKeyPresses.add(String(which));
        }
      };

      this._onRuntimePointer = (e) => this._handlePointerEvent(e);
      this._pointerEventNames = ["pointerdown", "pointermove", "pointerup", "pointercancel"];
      this._listenToRuntimePointers(true);

      // Cross-addon hub: Menu Navigator owns the "router" slot (see uiHub.js).
      this._hub = getUIHub();
      this._routerApi = this._createRouterApi();
      this._hub["setSlot"]("router", this._routerApi);

      // UIDirector publishes its screen/popup stack on the hub. Snapshots and "ready"
      // notices are queued and applied at the start of the next tick, so group and focus
      // triggers never fire from inside another addon's action.
      // _directorGroupCount = how many groups at the bottom of _focusStack mirror
      // UIDirector; groups pushed with Push group sit above them and are kept.
      this._directorGroupCount = 0;
      this._pendingDirectorSnapshot = null;
      this._pendingReadyLayers = new Set();
      // Last focused UID per group still on the stack, restored when it is on top again.
      this._groupFocusMemory = new Map();
      this._hubUnsubscribers = [
        this._hub["on"]("stack", (snapshot) => {
          this._pendingDirectorSnapshot = snapshot;
        }),
        this._hub["on"]("ready", (payload) => {
          this._pendingReadyLayers.add(String(payload?.["layer"] ?? ""));
        }),
        this._hub["on"]("slot:director", (api) => {
          if (api && typeof api["getSnapshot"] === "function") {
            this._pendingDirectorSnapshot = api["getSnapshot"]();
          }
        }),
      ];

      // Menu Navigator is global, so without this a menu opened by events would stay open after its
      // layout ends. A menu closes when none of its objects survive into the next layout;
      // menus with global objects stay open, and so do names that never had any objects.
      this._menusWithObjects = new Set();
      this._onLayoutEnd = () => this._rememberMenusWithObjects();
      this._closeMenusAfterLoad = false;
      this._onLayoutStart = () => {
        // A savegame made on another layout changes the layout while it loads.
        if (this._isLoadingSavegame()) {
          this._closeMenusAfterLoad = true;
        } else {
          this._closeMenusOfEndedLayout();
        }
      };
      this._onAfterLoad = () => {
        // Still set only when the savegame has no Menu Navigator data, because it was made before
        // the game used Menu Navigator. No menu was open then, so close them all.
        if (this._closeMenusAfterLoad) {
          this._closeMenusAfterLoad = false;
          for (const name of this._focusStack.slice(this._directorGroupCount)) {
            this._menusWithObjects.add([name, []]);
          }
          this._closeMenusOfEndedLayout();
          this._ensureValidFocus();
        }
      };
      this.runtime.addEventListener("beforeanylayoutend", this._onLayoutEnd);
      this.runtime.addEventListener("beforeanylayoutstart", this._onLayoutStart);
      this.runtime.addEventListener("afterload", this._onAfterLoad);

      // _tick drives polling/sync and _tick2 handles held-direction repeat.
      this._setTicking(true);
      this._setTicking2(true);
    }

    _listenToRuntimePointers(listen) {
      const runtime = this.runtime;
      const method = listen ? "addEventListener" : "removeEventListener";
      if (!runtime || typeof runtime[method] !== "function") {
        return;
      }
      for (const name of this._pointerEventNames) {
        runtime[method](name, this._onRuntimePointer);
      }
      runtime[method]("keydown", this._onRuntimeKeyDown);
    }

    _createRouterApi() {
      // Quoted keys: this object is read by other addon bundles.
      return {
        "getInputMode": () => this._inputMode,
        "isNavVisible": () => this._navVisible,
        "setFocusByUid": (uid) => this._setFocusByUID(uid),
        "isInActiveGroup": (uid) => this._isInActiveGroup(uid),
        "register": (uid, group, order, opts) => this._register(uid, group, order, opts),
        "unregister": (uid) => this._unregister(uid),
      };
    }

    _ensureRouterSlot() {
      if (this._hub["getSlot"]("router") !== this._routerApi) {
        this._hub["setSlot"]("router", this._routerApi);
      }
    }

    _trigger(method) {
      // Opening a menu inside On chosen runs other triggers: those see the new focus.
      const chosenUID = this._chosenUID;
      if (method !== "OnObjectChosen") {
        this._chosenUID = -1;
      }
      try {
        super._trigger(self.C3[AddonTypeMap[addonType]][id].Cnds[method]);
      } finally {
        this._chosenUID = chosenUID;
      }
    }

    onCreate() {
      this._uidirectorSynced = false;
      this._bindGamepadObjectEvents();
    }

    _tick() {
      // Real time, so holding a direction also repeats in a pause menu at time scale 0.
      this._elapsedMs += this.runtime.dtRaw * 1000;
      this._ensureRouterSlot();
      this._leaveRemovedFocus();

      // Screen-following mirrors UIDirector's stack and is independent of input
      // routing, so it keeps running even while Menu Navigator is disabled. A UIDirector that
      // publishes on the hub is followed from its snapshots; older versions are polled.
      if (this._followUIDirector) {
        if (this._getDirectorApi()) {
          this._applyDirectorUpdates();
        } else {
          this._pollUIDirector();
        }
      } else {
        this._pendingDirectorSnapshot = null;
        this._pendingReadyLayers.clear();
      }

      // When disabled, Menu Navigator stops routing input entirely.
      if (!this._enabled) {
        this._pendingMouseActivity = false;
        this._pendingTouchActivity = false;
        this._pendingKeyPresses.clear();
        this._gamepadHeldDirection = "";
        this._keyboardHeldDirection = "";
        this._manualHeldDirection = "";
        this._setHeldDirection("");
        return;
      }

      this._applyPointerActivity();
      this._tickKeyPresses = this._pendingKeyPresses;
      this._pendingKeyPresses = new Set();

      if (this._gamepadAutoPoll) {
        this._pollGamepad();
      } else {
        this._gamepadHeldDirection = "";
      }

      this._pollKeyboard();

      this._setHeldDirection(
        this._gamepadHeldDirection || this._keyboardHeldDirection || this._manualHeldDirection
      );
    }

    _tick2() {
      if (!this._enabled || !this._heldDirection) {
        return;
      }

      if (this._elapsedMs < this._nextRepeatAtMs) {
        return;
      }

      this._triggerNavigation(this._heldDirection);
      this._nextRepeatAtMs = this._elapsedMs + this._repeatRateMs;
    }

    _release() {
      this._unbindGamepadObjectEvents();
      this._listenToRuntimePointers(false);
      this.runtime.removeEventListener("beforeanylayoutend", this._onLayoutEnd);
      this.runtime.removeEventListener("beforeanylayoutstart", this._onLayoutStart);
      this.runtime.removeEventListener("afterload", this._onAfterLoad);
      for (const unsubscribe of this._hubUnsubscribers ?? []) {
        unsubscribe();
      }
      this._hub?.["clearSlot"]("router", this._routerApi);
      super._release();
      this._focusGroups.clear();
      this._focusStack.length = 0;
      this._hotkeys.clear();
      this._pressedButtons.clear();
      this._previousButtons.clear();
      this._previousKeys.clear();
    }

    _saveToJson() {
      // Persist only data that can be reconstructed safely across layouts.
      return {
        focusGroups: Array.from(this._focusGroups.entries()).map(
          ([groupName, map]) => [
            groupName,
            Array.from(map.values()).map((entry) => ({ ...entry })),
          ]
        ),
        focusStack: [...this._focusStack],
        directorGroupCount: this._directorGroupCount,
        focusedUID: this._focusedUID,
        previousFocusUID: this._previousFocusUID,
        previousGroup: this._previousGroupName,
        enabled: this._enabled,
        inputMode: this._inputMode,
        previousInputMode: this._previousInputMode,
        hotkeys: Array.from(this._hotkeys.entries()).map(([k, v]) => [k, { ...v }]),
      };
    }

    _loadFromJson(o) {
      // The loaded menus replace the ones that were open.
      this._closeMenusAfterLoad = false;
      this._menusWithObjects.clear();
      this._removedFocusUID = -1;

      // Save data can come from older versions, so every read has a fallback.
      this._focusGroups.clear();
      for (const [groupName, entries] of o.focusGroups ?? []) {
        const groupMap = new Map();
        for (const entry of entries ?? []) {
          groupMap.set(entry.uid, {
            uid: entry.uid,
            order: this._toNumber(entry.order, 0),
            fromLayer: !!entry.fromLayer,
          });
        }
        this._focusGroups.set(groupName, groupMap);
      }

      this._focusStack = Array.isArray(o.focusStack) ? [...o.focusStack] : [];
      // Saves from before 1.2 mirrored UIDirector by polling, so their whole stack came
      // from it; the next UIDirector snapshot (sent on afterload) replaces that part.
      this._directorGroupCount = Math.min(
        this._focusStack.length,
        Math.max(0, Math.floor(this._toNumber(o.directorGroupCount, this._focusStack.length)))
      );
      this._groupFocusMemory.clear();
      this._activeGroupName = this._focusStack[this._focusStack.length - 1] ?? "";
      this._previousGroupName = String(o.previousGroup ?? "");
      this._focusedUID = this._toNumber(o.focusedUID, -1);
      this._previousFocusUID = this._toNumber(o.previousFocusUID, -1);
      this._enabled = o.enabled === undefined ? this._enabled : !!o.enabled;
      this._inputMode = this._normalizeInputMode(o.inputMode);
      this._previousInputMode = this._normalizeInputMode(o.previousInputMode);

      this._hotkeys.clear();
      for (const [hotkeyId, data] of o.hotkeys ?? []) {
        this._hotkeys.set(String(hotkeyId), {
          key: this._normalizeKey(data?.key),
          gamepadBtn: this._normalizeGamepadBindingName(data?.gamepadBtn, ""),
          groupName: String(data?.groupName ?? ""),
        });
      }
    }

    _combo(value, keys) {
      return keys[value] ?? keys[0];
    }

    _toNumber(value, fallback) {
      const n = Number(value);
      return Number.isFinite(n) ? n : fallback;
    }

    _normalizeButtonName(value, fallback) {
      const normalized = String(value ?? fallback).trim().toLowerCase();
      return normalized || fallback;
    }

    _normalizeGamepadBindingName(value, fallback) {
      const b = this._normalizeButtonName(value, fallback);
      if (b === "dpad_up") return "up";
      if (b === "dpad_down") return "down";
      if (b === "dpad_left") return "left";
      if (b === "dpad_right") return "right";
      return b;
    }

    _normalizeInputMode(mode) {
      const s = String(mode ?? "").toLowerCase();
      if (s === "gamepad" || s === "touch" || s === "mouse_keyboard") {
        return s;
      }
      return "mouse_keyboard";
    }

    _normalizeDirectionParam(direction) {
      const map = ["up", "down", "left", "right"];
      if (typeof direction === "number") {
        return map[direction] ?? "";
      }

      const d = String(direction ?? "").toLowerCase();
      return map.includes(d) ? d : "";
    }

    _normalizeInputModeParam(mode) {
      const map = ["mouse_keyboard", "gamepad", "touch"];
      if (typeof mode === "number") {
        return map[mode] ?? "mouse_keyboard";
      }

      return this._normalizeInputMode(mode);
    }

    _getActiveGroupEntries() {
      if (!this._activeGroupName) {
        return [];
      }

      // Build a sorted, live-only list once, then share it with nav/focus methods.
      // Members are the active group's own entries plus layer-grouped entries whose
      // layer sits under a layer named like the group (buttons on a screen's sublayer).
      const entries = this._getMenuMembers(this._activeGroupName).filter((entry) =>
        this._isFocusableInteractive(entry.uid)
      );

      // Equal order values (e.g. every ButtonKit default of -1) fall back to reading
      // order: top-to-bottom, then left-to-right, then UID for full determinism.
      const pos = new Map(entries.map((e) => [e.uid, this._getInstancePos(e.uid)]));
      entries.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        const pa = pos.get(a.uid);
        const pb = pos.get(b.uid);
        if (pa && pb) {
          if (pa.y !== pb.y) return pa.y - pb.y;
          if (pa.x !== pb.x) return pa.x - pb.x;
        }
        return a.uid - b.uid;
      });
      return entries;
    }

    // Every entry of a group, focusable right now or not.
    _getMenuMembers(menuName) {
      const members = new Map();
      for (const [groupName, groupMap] of this._focusGroups) {
        const direct = groupName === menuName;
        for (const entry of groupMap.values()) {
          if (members.has(entry.uid)) {
            continue;
          }
          if (direct || (entry.fromLayer && this._isUnderLayerNamed(entry.uid, menuName))) {
            members.set(entry.uid, entry);
          }
        }
      }
      return [...members.values()];
    }

    // True when the instance's layer has an ancestor (not itself) named layerName.
    _isUnderLayerNamed(uid, layerName) {
      const instance = this.runtime.getInstanceByUid(uid);
      let layer = instance?.layer?.parentLayer ?? null;
      while (layer) {
        if (layer.name === layerName) {
          return true;
        }
        layer = layer.parentLayer ?? null;
      }
      return false;
    }

    _isInActiveGroup(uid) {
      const uidNum = Math.floor(this._toNumber(uid, -1));
      return uidNum >= 0 && this._getActiveGroupEntries().some((e) => e.uid === uidNum);
    }

    _getBehaviorWith(uid, methodName) {
      return this._findBehaviorWith(this.runtime.getInstanceByUid(uid), methodName);
    }

    // Duck-typed lookup of a behavior exposing methodName. The runtime defines each
    // behavior on instance.behaviors as a non-enumerable property, so Object.values()
    // sees none of them: read the own property names instead.
    _findBehaviorWith(instance, methodName) {
      const behaviors = instance?.behaviors;
      if (!behaviors) {
        return null;
      }
      for (const name of Object.getOwnPropertyNames(behaviors)) {
        const behavior = behaviors[name];
        if (typeof behavior?.[methodName] === "function") {
          return behavior;
        }
      }
      return null;
    }

    _isFocusableInteractive(uid) {
      const instance = this.runtime.getInstanceByUid(uid);
      if (!instance) {
        return false;
      }

      const layer = instance.layer;
      if (!layer) {
        return false;
      }

      const isInteractive =
        typeof layer.isSelfAndParentsInteractive === "boolean"
          ? layer.isSelfAndParentsInteractive
          : !!layer.isInteractive;

      const isVisible =
        typeof layer.isSelfAndParentsVisible === "boolean"
          ? layer.isSelfAndParentsVisible
          : !!layer.isVisible;

      if (!isInteractive || !isVisible) {
        return false;
      }

      // Respect a focusable behavior's own disabled state, duck-typed via
      // _isInteractive() so an individually disabled element is skipped even on
      // an interactive layer. Renaming the behavior never breaks this.
      const behavior = this._findBehaviorWith(instance, "_isInteractive");
      if (behavior && !behavior._isInteractive()) {
        return false;
      }

      return true;
    }

    _setBehaviorFocused(uid, isFocused) {
      this._getBehaviorWith(uid, "_setFocused")?._setFocused(!!isFocused);
    }

    _setFocusInternal(uid) {
      const nextUID = this._toNumber(uid, -1);
      if (nextUID === this._focusedUID) {
        return;
      }

      if (this._focusedUID >= 0) {
        this._setBehaviorFocused(this._focusedUID, false);
      }

      this._previousFocusUID = this._focusedUID;
      this._focusedUID = nextUID >= 0 ? nextUID : -1;

      if (this._focusedUID >= 0) {
        this._setBehaviorFocused(this._focusedUID, true);
        if (this._activeGroupName) {
          this._groupFocusMemory.set(this._activeGroupName, this._focusedUID);
        }
      }

      // Fire trigger only after state is committed so conditions/expressions see current data.
      this._debug(
        "focus changed",
        `prev=${this._previousFocusUID} next=${this._focusedUID}`
      );
      this._trigger("OnFocusChanged");
    }

    // Until a savegame has finished loading ("afterload"), Construct throws from
    // getInstanceByUid(). An error there aborts the load and leaves the game stuck, and
    // Construct has no event for when loading starts, so ask it directly.
    _isLoadingSavegame() {
      try {
        this.runtime.getInstanceByUid(0);
        return false;
      } catch (e) {
        return true;
      }
    }

    _ensureValidFocus() {
      // Loading creates and removes objects, which register and unregister here. The saved
      // focus is restored afterwards.
      if (this._isLoadingSavegame()) {
        return;
      }
      if (this._focusedUID >= 0 && this._isFocusableInteractive(this._focusedUID)) {
        return;
      }
      this._focusFirstOrNothing();
    }

    _focusFirstOrNothing() {
      const first = this._autoFocusFirst ? this._getActiveGroupEntries()[0] : null;
      this._setFocusInternal(first?.uid ?? -1);
    }

    // Moves focus off an object that was taken out of its menus. Not done by _unregister
    // itself, because ButtonKit changes a button's menu or order by removing it and adding
    // it back: a button that is in the current menu again keeps its focus.
    _leaveRemovedFocus() {
      const uid = this._removedFocusUID;
      this._removedFocusUID = -1;
      if (uid >= 0 && uid === this._focusedUID && !this._isInActiveGroup(uid)) {
        this._focusFirstOrNothing();
      }
    }

    _directionFromAxis(x, y) {
      return this._directionFromAxisWithDeadzone(x, y, this._gamepadDeadzone);
    }

    _directionFromAxisWithDeadzone(x, y, deadzone) {
      const ax = Math.abs(x);
      const ay = Math.abs(y);
      if (ax < deadzone && ay < deadzone) {
        return "";
      }

      if (ax >= ay) {
        return x < 0 ? "left" : "right";
      }
      return y < 0 ? "up" : "down";
    }

    _triggerNavigation(direction) {
      if (!direction) {
        return;
      }

      // OnNavigated is emitted only when focus actually changed.
      if (this._moveFocus(direction)) {
        this._navDirection = direction;
        this._snapCursorsToFocus();
        this._trigger("OnNavigated");
      }
    }

    // True while any Virtual Cursor is switched on by the user (auto-hide included).
    _isCursorActive() {
      return !!this._hub["hasActiveCursor"]();
    }

    // Moves every active Virtual Cursor onto the focused element after a D-pad/Tab move,
    // so the cursor's hover and Menu Navigator's focus highlight the same button.
    _snapCursorsToFocus() {
      if (this._focusedUID < 0 || !this._isCursorActive()) {
        return;
      }
      const focused = this.runtime.getInstanceByUid(this._focusedUID);
      if (!focused) {
        return;
      }
      for (const cursor of this._hub["getCursors"]()) {
        const userEnabled =
          typeof cursor?.["isUserEnabled"] === "function"
            ? cursor["isUserEnabled"]()
            : typeof cursor?.["isEnabled"] === "function" && cursor["isEnabled"]();
        if (userEnabled && typeof cursor["snapTo"] === "function") {
          cursor["snapTo"](focused.x, focused.y, focused.layer);
        }
      }
    }

    _setHeldDirection(direction) {
      if (!direction) {
        this._heldDirection = "";
        this._nextRepeatAtMs = 0;
        return;
      }

      if (this._heldDirection !== direction) {
        this._heldDirection = direction;
        this._nextRepeatAtMs = this._elapsedMs + this._repeatDelayMs;
      }
    }

    _moveFocus(direction) {
      // Navigation always operates on the active group and ignores stale/missing UIDs.
      const entries = this._getActiveGroupEntries();
      if (!entries.length) {
        return false;
      }

      if (this._focusedUID < 0 || !entries.some((e) => e.uid === this._focusedUID)) {
        this._setFocusInternal(entries[0].uid);
        return true;
      }

      // An explicit neighbour (ButtonKit's Set nav neighbour) wins over the nav mode,
      // as long as it is a live member of the active group.
      const neighbourSource = this._getBehaviorWith(this._focusedUID, "_getNavNeighbour");
      if (neighbourSource) {
        const neighbourUID = Math.floor(this._toNumber(neighbourSource._getNavNeighbour(direction), -1));
        if (neighbourUID >= 0 && neighbourUID !== this._focusedUID && entries.some((e) => e.uid === neighbourUID)) {
          this._setFocusInternal(neighbourUID);
          return true;
        }
      }

      if (this._navigationMode === "ordered") {
        return this._moveFocusOrdered(entries, direction);
      }

      return this._moveFocusSpatial(entries, direction);
    }

    // Tab / Shift+Tab: step through focus order whatever the navigation mode.
    _triggerSequentialNavigation(delta) {
      const entries = this._getActiveGroupEntries();
      if (!entries.length) {
        return;
      }
      let moved = true;
      if (this._focusedUID < 0 || !entries.some((e) => e.uid === this._focusedUID)) {
        this._setFocusInternal(entries[0].uid);
      } else {
        moved = this._moveFocusOrdered(entries, delta < 0 ? "up" : "down");
      }
      if (moved) {
        this._navDirection = delta < 0 ? "previous" : "next";
        this._snapCursorsToFocus();
        this._trigger("OnNavigated");
      }
    }

    _moveFocusOrdered(entries, direction) {
      const currentIndex = entries.findIndex((e) => e.uid === this._focusedUID);
      if (currentIndex < 0) {
        this._setFocusInternal(entries[0].uid);
        return true;
      }

      const delta = direction === "up" || direction === "left" ? -1 : 1;
      let nextIndex = currentIndex + delta;

      if (nextIndex < 0 || nextIndex >= entries.length) {
        if (!this._wrapNavigation) {
          return false;
        }
        nextIndex = nextIndex < 0 ? entries.length - 1 : 0;
      }

      this._setFocusInternal(entries[nextIndex].uid);
      return true;
    }

    _getInstancePos(uid) {
      const instance = this.runtime.getInstanceByUid(uid);
      if (!instance) {
        return null;
      }

      const x = this._toNumber(instance.x, 0);
      const y = this._toNumber(instance.y, 0);
      return { x, y };
    }

    _moveFocusSpatial(entries, direction) {
      // Spatial routing uses a directional primary distance plus perpendicular penalty.
      // Lower score wins, with _spatialBias controlling strictness of alignment.
      const current = this._getInstancePos(this._focusedUID);
      if (!current) {
        this._setFocusInternal(entries[0].uid);
        return true;
      }

      let bestUID = -1;
      let bestScore = Number.POSITIVE_INFINITY;

      for (const entry of entries) {
        if (entry.uid === this._focusedUID) {
          continue;
        }

        const pos = this._getInstancePos(entry.uid);
        if (!pos) {
          continue;
        }

        const dx = pos.x - current.x;
        const dy = pos.y - current.y;

        let primary = 0;
        let perpendicular = 0;

        if (direction === "up") {
          if (dy >= 0) continue;
          primary = -dy;
          perpendicular = Math.abs(dx);
        } else if (direction === "down") {
          if (dy <= 0) continue;
          primary = dy;
          perpendicular = Math.abs(dx);
        } else if (direction === "left") {
          if (dx >= 0) continue;
          primary = -dx;
          perpendicular = Math.abs(dy);
        } else if (direction === "right") {
          if (dx <= 0) continue;
          primary = dx;
          perpendicular = Math.abs(dy);
        }

        const score = primary + perpendicular * this._spatialBias;
        if (score < bestScore) {
          bestScore = score;
          bestUID = entry.uid;
        }
      }

      if (bestUID < 0) {
        if (!this._wrapNavigation) {
          return false;
        }
        return this._moveFocusOrdered(entries, direction);
      }

      this._setFocusInternal(bestUID);
      return true;
    }

    _activateFocused() {
      if (this._focusedUID < 0) {
        return;
      }

      // On chosen fires first: a button's own click events may open another menu. Every
      // On chosen event sees the object that was chosen, even if an earlier one moved focus,
      // so one press never chooses two objects.
      const uid = this._focusedUID;
      const outerChosenUID = this._chosenUID;
      this._chosenUID = uid;
      try {
        this._trigger("OnObjectChosen");
      } finally {
        this._chosenUID = outerChosenUID;
      }
      this._getBehaviorWith(uid, "_activate")?._activate();
    }

    _setFocusToObject(objectClass) {
      const target = this._pickedInstances(objectClass).find((i) => this._isFocusableInteractive(i.uid));
      if (target) {
        this._setFocusInternal(target.uid);
      } else {
        this._debug("set focus", "no picked instance can be focused");
      }
    }

    _isObjectFocused(objectClass) {
      return this._pickedInstances(objectClass).some((i) => i.uid === this._focusedUID);
    }

    _isObjectChosen(objectClass) {
      const uid = this._expFocusedUID();
      return (objectClass?.getAllInstances() ?? []).some((i) => i.uid === uid);
    }

    _pickedInstances(objectClass) {
      return objectClass?.getPickedInstances() ?? [];
    }

    _addObjectToMenu(objectClass, menu) {
      for (const instance of this._pickedInstances(objectClass)) {
        this._unregister(instance.uid);
        this._register(instance.uid, menu, UNSET_FOCUS_ORDER);
      }
      this._leaveRemovedFocus();
    }

    _removeObjectFromMenus(objectClass) {
      for (const instance of this._pickedInstances(objectClass)) {
        this._unregister(instance.uid);
      }
      this._leaveRemovedFocus();
    }

    // The project's object type for a plugin, whatever it is named. Each is searched for
    // once: object types never change while the project runs.
    _findObjectTypeByPlugin(pluginId) {
      if (!this._objectTypesByPlugin.has(pluginId)) {
        const type = Object.values(this.runtime.objects).find(
          (t) => String(t?.plugin?.id ?? "").toLowerCase() === pluginId
        );
        this._objectTypesByPlugin.set(pluginId, type ?? null);
      }
      return this._objectTypesByPlugin.get(pluginId);
    }

    _resolveGamepadType() {
      return this._findObjectTypeByPlugin(GAMEPAD_PLUGIN_ID);
    }

    _resolveObjectInstance(objectName) {
      const type = this.runtime.objects?.[objectName];
      if (!type || typeof type.getAllInstances !== "function") {
        return null;
      }
      const instances = type.getAllInstances();
      return instances[0] ?? null;
    }

    _resolveUIDirectorInstance() {
      return this._findObjectTypeByPlugin(UIDIRECTOR_ADDON_ID)?.getFirstInstance() ?? null;
    }

    _readExternalExpression(instance, key) {
      if (!instance) {
        return "";
      }

      if (typeof instance.getExpression === "function") {
        return instance.getExpression(key);
      }

      if (typeof instance[key] === "function") {
        return instance[key]();
      }

      return instance[key] ?? "";
    }

    _extractEventPayload(eventLike) {
      if (!eventLike) {
        return null;
      }
      return eventLike.detail ?? eventLike;
    }

    _updateGamepadAddonDeadzone(gamepadType) {
      if (!gamepadType) {
        return;
      }

      const dz = this._toNumber(gamepadType.deadZone, Number.NaN);
      if (Number.isFinite(dz)) {
        this._gamepadAddonDeadZone = dz;
      }
    }

    _ensureGamepadObjectBinding() {
      const gamepadType = this._resolveGamepadType();
      if (gamepadType === this._gamepadObjectTypeRef) {
        this._updateGamepadAddonDeadzone(gamepadType);
        return gamepadType;
      }

      this._unbindGamepadObjectEvents();

      if (!gamepadType) {
        return null;
      }

      this._gamepadObjectTypeRef = gamepadType;
      this._updateGamepadAddonDeadzone(gamepadType);

      if (typeof gamepadType.addEventListener !== "function") {
        return gamepadType;
      }

      this._onGamepadInputUpdate = (eventLike) => {
        const payload = this._extractEventPayload(eventLike);
        if (Array.isArray(payload?.gamepads)) {
          this._gamepadEventPads = payload.gamepads;
        }
      };

      this._onGamepadDisconnected = () => {
        this._gamepadEventPads = null;
      };

      gamepadType.addEventListener("gamepadinputupdate", this._onGamepadInputUpdate);
      gamepadType.addEventListener("gamepaddisconnected", this._onGamepadDisconnected);

      return gamepadType;
    }

    _bindGamepadObjectEvents() {
      this._ensureGamepadObjectBinding();
    }

    _unbindGamepadObjectEvents() {
      const gamepadType = this._gamepadObjectTypeRef;
      if (gamepadType && typeof gamepadType.removeEventListener === "function") {
        if (this._onGamepadInputUpdate) {
          gamepadType.removeEventListener("gamepadinputupdate", this._onGamepadInputUpdate);
        }
        if (this._onGamepadDisconnected) {
          gamepadType.removeEventListener("gamepaddisconnected", this._onGamepadDisconnected);
        }
      }

      this._onGamepadInputUpdate = null;
      this._onGamepadDisconnected = null;
      this._gamepadObjectTypeRef = null;
      this._gamepadEventPads = null;
    }

    // UIDirector 1.4+ registers this API on the shared hub (see uiHub.js).
    _getDirectorApi() {
      const api = this._hub["getSlot"]("director");
      return api && typeof api["getSnapshot"] === "function" ? api : null;
    }

    _applyDirectorUpdates() {
      const snapshot = this._pendingDirectorSnapshot;
      this._pendingDirectorSnapshot = null;
      if (snapshot) {
        this._reconcileDirectorSnapshot(snapshot);
      }

      // A layer finished opening (or became interactive again after a screen above it
      // closed): its elements can take focus now.
      if (this._pendingReadyLayers.size) {
        const ready = this._pendingReadyLayers.has(this._activeGroupName);
        this._pendingReadyLayers.clear();
        if (ready && !this._isInActiveGroup(this._focusedUID)) {
          this._applyAutoFocusPolicy();
        }
      }
    }

    // Rebuilds the UIDirector-owned bottom of the group stack from a snapshot: screens
    // (bottom to top), then open popups. Groups pushed with Push group stay on top.
    // OnGroupChanged fires once, and only when the active group actually changes.
    _reconcileDirectorSnapshot(snapshot) {
      const screens = Array.isArray(snapshot?.["screens"]) ? snapshot["screens"] : [];
      const popups = Array.isArray(snapshot?.["popups"]) ? snapshot["popups"] : [];

      const directorGroups = [];
      for (const name of screens) {
        const layerName = String(name ?? "");
        // UIDirector keeps its stack across layouts; skip screens this layout lacks.
        if (layerName && this._layerExists(layerName)) {
          directorGroups.push(layerName);
        }
      }
      for (const popup of popups) {
        const layerName = String(popup?.["name"] ?? "");
        // Closing popups and timed toasts never take focus.
        if (layerName && !popup["closing"] && !popup["timed"] && this._layerExists(layerName)) {
          directorGroups.push(layerName);
        }
      }

      const manualGroups = this._focusStack.slice(this._directorGroupCount);
      const nextStack = [...directorGroups, ...manualGroups];
      const nextTop = nextStack[nextStack.length - 1] ?? "";
      const previousTop = this._activeGroupName;

      this._focusStack = nextStack;
      this._directorGroupCount = directorGroups.length;
      this._pruneFocusMemory();

      if (nextTop === previousTop) {
        return;
      }

      this._previousGroupName = previousTop;
      this._activeGroupName = nextTop;
      this._debug("director sync", `${previousTop} -> ${nextTop} (${snapshot?.["reason"] ?? ""})`);
      this._applyAutoFocusPolicy();
      this._trigger("OnGroupChanged");
    }

    _layerExists(layerName) {
      const layout = this.runtime.layout;
      if (!layout || typeof layout.getLayer !== "function") {
        return true;
      }
      return !!layout.getLayer(layerName);
    }

    _pollUIDirector() {
      const uiDirector = this._resolveUIDirectorInstance();
      if (!uiDirector) {
        this._uidirectorSynced = false;
        return;
      }

      const layer = String(
        this._readExternalExpression(uiDirector, "LastChangedLayer") ?? ""
      );
      const state = String(
        this._readExternalExpression(uiDirector, "LastChangedState") ?? ""
      ).toLowerCase();

      const changed = layer !== this._lastUIDirectorLayer || state !== this._lastUIDirectorState;
      if (!changed || !layer || !state) {
        this._uidirectorSynced = true;
        return;
      }

      this._lastUIDirectorLayer = layer;
      this._lastUIDirectorState = state;
      this._uidirectorSynced = true;

      // Mirror UIDirector stack changes without taking ownership of screen visibility.
      if (state === "focused") {
        this._pushFocusGroup(layer);
      } else if (state === "hidden" && this._activeGroupName === layer) {
        this._popFocusGroup();
      }
    }

    _toBooleanArray(values) {
      if (!Array.isArray(values)) {
        return [];
      }
      return values.map((v) => !!v);
    }

    _toNumberArray(values) {
      if (!Array.isArray(values)) {
        return [];
      }
      return values.map((v) => this._toNumber(v, 0));
    }

    _normalizeWebGamepadSnapshot(gp) {
      if (!gp) {
        return null;
      }

      const buttons = Array.isArray(gp.buttons)
        ? gp.buttons.map((b) => !!(b && (b.pressed || b.value > 0.5)))
        : [];

      const buttonValues = Array.isArray(gp.buttons)
        ? gp.buttons.map((b) => this._toNumber(b?.value, b?.pressed ? 1 : 0))
        : [];

      const axes = this._toNumberArray(gp.axes);

      return {
        buttons,
        buttonValues,
        axes,
      };
    }

    _snapshotFromGamepadObjectEvents() {
      if (!Array.isArray(this._gamepadEventPads)) {
        return null;
      }

      return this._normalizeWebGamepadSnapshot(this._gamepadEventPads[this._gamepadIndex]);
    }

    _snapshotFromRuntimeGamepads() {
      const pads = this.runtime?.gamepads;
      if (!Array.isArray(pads)) {
        return null;
      }

      return this._normalizeWebGamepadSnapshot(pads[this._gamepadIndex]);
    }

    _snapshotFromGamepadObject() {
      const gamepadObj = this._resolveGamepadType();
      if (!gamepadObj) {
        return null;
      }

      // Some runtimes expose a direct getGamepad(index) wrapper returning Web Gamepad data.
      if (typeof gamepadObj.getGamepad === "function") {
        const gp = gamepadObj.getGamepad(this._gamepadIndex);
        const snap = this._normalizeWebGamepadSnapshot(gp);
        if (snap) {
          return snap;
        }
      }

      // Fallback duck-typed extraction for addon wrappers that expose arrays directly.
      const buttons = this._toBooleanArray(gamepadObj.buttons);
      const buttonValues = this._toNumberArray(gamepadObj.buttonValues);
      const axes = this._toNumberArray(gamepadObj.axes);

      if (buttons.length || buttonValues.length || axes.length) {
        return {
          buttons,
          buttonValues,
          axes,
        };
      }

      return null;
    }

    _snapshotFromNavigatorFallback() {
      const pads =
        typeof navigator?.getGamepads === "function" ? navigator.getGamepads() : null;
      if (!pads) {
        return null;
      }

      return this._normalizeWebGamepadSnapshot(pads[this._gamepadIndex]);
    }

    _getGamepadSnapshot() {
      // Priority order: runtime-managed gamepads -> configured Gamepad object -> browser fallback.
      // This keeps behavior aligned with Construct's input layer when available.
      return (
        this._snapshotFromGamepadObjectEvents() ||
        this._snapshotFromRuntimeGamepads() ||
        this._snapshotFromGamepadObject() ||
        this._snapshotFromNavigatorFallback()
      );
    }

    _getEffectiveGamepadDeadzone() {
      const addonDeadzone = this._toNumber(this._gamepadAddonDeadZone, Number.NaN);
      if (Number.isFinite(addonDeadzone)) {
        // Respect both addon-level dead zone and plugin-level dead zone settings.
        return Math.max(this._gamepadDeadzone, addonDeadzone);
      }
      return this._gamepadDeadzone;
    }

    _snapshotFromRuntimeKeyboard() {
      const keyboard = this.runtime?.keyboard;
      if (!keyboard || typeof keyboard.isKeyDown !== "function") {
        return null;
      }

      return {
        isKeyDown: (key) => !!keyboard.isKeyDown(key),
      };
    }

    _snapshotFromKeyboardObject() {
      const keyboardObj = this._resolveObjectInstance(this._keyboardObjectName);
      if (!keyboardObj) {
        return null;
      }

      if (typeof keyboardObj.isKeyDown === "function") {
        return {
          isKeyDown: (key) => !!keyboardObj.isKeyDown(key),
        };
      }

      return null;
    }

    _getKeyboardSnapshot() {
      // Prefer runtime keyboard, then Keyboard addon object when available.
      return this._snapshotFromRuntimeKeyboard() || this._snapshotFromKeyboardObject();
    }

    // Runtime pointer events cover mouse, pen and touch in both DOM and worker mode
    // (runtime.mouse / runtime.touch expose no per-tick pointer state to poll).
    _handlePointerEvent(e) {
      const kind = e?.type ?? "";
      const pointerType = String(e?.pointerType ?? "mouse");

      if (pointerType === "touch") {
        if (kind === "pointerdown") {
          this._activeTouchIds.add(e.pointerId);
          this._pendingTouchActivity = true;
        } else if (kind === "pointerup" || kind === "pointercancel") {
          this._activeTouchIds.delete(e.pointerId);
        } else if (kind === "pointermove" && this._activeTouchIds.has(e.pointerId)) {
          this._pendingTouchActivity = true;
        }
        return;
      }

      // Mouse/pen: a press or a real movement means the player is pointing.
      if (kind === "pointerdown") {
        this._pendingMouseActivity = true;
      } else if (kind === "pointermove") {
        const still = e.movementX === 0 && e.movementY === 0;
        if (!still) {
          this._pendingMouseActivity = true;
        }
      }
    }

    // Applies pointer activity queued since the last tick, so mode triggers fire in tick order.
    _applyPointerActivity() {
      if (this._touchAutoPoll) {
        const touchCount = this._activeTouchIds.size;
        if (this._touchCountPrev <= 0 && touchCount > 0) {
          this._onTouchStartEdge(touchCount);
        } else if (this._touchCountPrev > 0 && touchCount <= 0) {
          this._onTouchEndEdge();
        }
        this._touchCountPrev = touchCount;

        if (this._pendingTouchActivity) {
          this._notePointerInput("touch");
        }
      }

      if (this._pendingMouseActivity) {
        this._notePointerInput("mouse_keyboard");
      }

      this._pendingTouchActivity = false;
      this._pendingMouseActivity = false;
    }

    // Pointing hides the focus highlight; focus itself is kept for the next nav input.
    _notePointerInput(mode) {
      this._keyboardConfirmArmed = false;
      this._setInputMode(mode);
      this._setNavVisible(false);
    }

    // Directional/confirm input from a gamepad or keys shows the focus highlight.
    _noteNavInput(mode) {
      this._setInputMode(mode);
      this._setNavVisible(true);
    }

    _setNavVisible(visible) {
      const next = !!visible;
      if (next === this._navVisible) {
        return;
      }
      this._navVisible = next;
      this._debug("nav visible", next);
      this._hub["emit"]("navvisible", next);
    }

    _onTouchStartEdge(count) {
      // Internal edge hook reserved for future touch trigger ACEs.
      this._lastTouchEdge = "start";
      this._debug("touch", `start count=${count}`);
    }

    _onTouchEndEdge() {
      // Internal edge hook reserved for future touch trigger ACEs.
      this._lastTouchEdge = "end";
      this._debug("touch", "end");
    }

    _pollGamepad() {
      this._ensureGamepadObjectBinding();

      const snapshot = this._getGamepadSnapshot();
      if (!snapshot) {
        this._gamepadHeldDirection = "";
        this._gamepadAxisDirection = "";
        return;
      }

      const isDown = (name) => {
        const index = GAMEPAD_BUTTON_INDEX[this._normalizeButtonName(name, "")] ?? -1;
        if (index < 0) {
          return false;
        }
        return (
          !!snapshot.buttons?.[index] || this._toNumber(snapshot.buttonValues?.[index], 0) > 0.5
        );
      };

      // Edges are computed once per button per tick, so the confirm button and a hotkey
      // bound to the same button both see the press.
      const edges = new Map();
      const justPressed = (name) => {
        const normalized = this._normalizeButtonName(name, "");
        if (edges.has(normalized)) {
          return edges.get(normalized);
        }
        const pressed = isDown(normalized);
        const wasPressed = !!this._previousButtons.get(normalized);
        this._previousButtons.set(normalized, pressed);
        const edge = pressed && !wasPressed;
        edges.set(normalized, edge);
        return edge;
      };

      // While a Virtual Cursor is switched on, the stick and the confirm button belong to
      // it: Menu Navigator still notes gamepad mode but leaves movement and clicks to the cursor.
      const cursorActive = this._isCursorActive();

      if (justPressed(this._confirmButton)) {
        if (cursorActive) {
          this._setInputMode("gamepad");
        } else {
          this._noteNavInput("gamepad");
          this._activateFocused();
        }
      }

      if (justPressed(this._backButton)) {
        this._setInputMode("gamepad");
        this._requestBack("gamepad");
      }

      let dpadHeld = "";
      for (const direction of ["up", "down", "left", "right"]) {
        if (justPressed(direction)) {
          this._noteNavInput("gamepad");
          this._triggerNavigation(direction);
        }
        if (!dpadHeld && isDown(direction)) {
          dpadHeld = direction;
        }
      }

      const axisX = this._toNumber(snapshot.axes?.[0], 0);
      const axisY = this._toNumber(snapshot.axes?.[1], 0);
      const axisDirection = this._directionFromAxisWithDeadzone(
        axisX,
        axisY,
        this._getEffectiveGamepadDeadzone()
      );
      this._axisX = axisX;
      this._axisY = axisY;

      if (axisDirection && cursorActive) {
        // The cursor is moving: its hover is the highlight now, not Menu Navigator's focus.
        this._setInputMode("gamepad");
        this._setNavVisible(false);
      } else if (axisDirection) {
        this._noteNavInput("gamepad");
        if (!dpadHeld && axisDirection !== this._gamepadAxisDirection) {
          this._triggerNavigation(axisDirection);
        }
      }
      this._gamepadAxisDirection = cursorActive ? "" : axisDirection;
      this._gamepadHeldDirection = dpadHeld || this._gamepadAxisDirection;

      this._pollHotkeysFromGamepad(justPressed);
    }

    _pollHotkeysFromGamepad(justPressed) {
      for (const [hotkeyId, def] of this._hotkeys.entries()) {
        if (!this._isHotkeyInActiveGroup(def.groupName)) {
          continue;
        }
        if (!def.gamepadBtn) {
          continue;
        }
        if (justPressed(def.gamepadBtn)) {
          this._setInputMode("gamepad");
          this._activeHotkeyID = hotkeyId;
          this._trigger("OnHotkeyPressed");
        }
      }
    }

    _isHotkeyInActiveGroup(groupName) {
      return !groupName || groupName === this._activeGroupName;
    }

    // A press is a keydown event since the last tick, or the key going down between two
    // ticks (for runtimes or callers that do not deliver keydown events).
    _readKey(keyboard, code, marker = code) {
      const down = !!keyboard.isKeyDown(code);
      const wasDown = this._previousKeys.has(marker);
      if (down) {
        this._previousKeys.add(marker);
      } else {
        this._previousKeys.delete(marker);
      }
      return { down, pressed: this._tickKeyPresses.has(String(code)) || (down && !wasDown) };
    }

    _pollKeyboard() {
      const keyboard = this._getKeyboardSnapshot();
      if (!keyboard) {
        this._keyboardHeldDirection = "";
        return;
      }

      if (this._readKey(keyboard, this._backKey, `back:${this._backKey}`).pressed) {
        this._setInputMode("mouse_keyboard");
        this._requestBack("keyboard");
      }

      if (this._keyboardNavigation) {
        this._pollKeyboardNavigation(keyboard);
      } else {
        this._keyboardHeldDirection = "";
      }

      for (const [hotkeyId, def] of this._hotkeys.entries()) {
        if (!def.key) {
          continue;
        }
        if (!this._isHotkeyInActiveGroup(def.groupName)) {
          continue;
        }

        if (this._readKey(keyboard, def.key, `hk:${hotkeyId}`).pressed) {
          this._setInputMode("mouse_keyboard");
          this._activeHotkeyID = hotkeyId;
          this._trigger("OnHotkeyPressed");
        }
      }
    }

    _pollKeyboardNavigation(keyboard) {
      // Arrow keys and Enter/Space belong to an active Virtual Cursor; Tab stays here.
      const cursorActive = this._isCursorActive();
      let held = "";
      for (const [code, direction] of KEY_DIRECTIONS) {
        const key = this._readKey(keyboard, code, `nav:${code}`);
        if (cursorActive) {
          continue;
        }
        if (key.pressed) {
          this._keyboardConfirmArmed = true;
          this._noteNavInput("mouse_keyboard");
          this._triggerNavigation(direction);
        }
        if (!held && key.down) {
          held = direction;
        }
      }
      this._keyboardHeldDirection = held;

      if (this._readKey(keyboard, "Tab", "nav:Tab").pressed) {
        const shift = !!(keyboard.isKeyDown("ShiftLeft") || keyboard.isKeyDown("ShiftRight"));
        this._keyboardConfirmArmed = true;
        this._noteNavInput("mouse_keyboard");
        this._triggerSequentialNavigation(shift ? -1 : 1);
      }

      // Enter/Space only activate once the player has navigated with keys since they
      // last pointed, so Space-to-jump on a HUD screen never clicks a button.
      let confirmed = false;
      for (const code of CONFIRM_KEYS) {
        const key = this._readKey(keyboard, code, `nav:${code}`);
        if (key.pressed && !confirmed && !cursorActive && this._keyboardConfirmArmed && this._navVisible) {
          confirmed = true;
          this._setInputMode("mouse_keyboard");
          this._activateFocused();
        }
      }
    }

    // Runs when the active group changes. A group returning to the top (e.g. after
    // closing the screen above it) gets back the element it last had focused.
    _applyAutoFocusPolicy() {
      const entries = this._getActiveGroupEntries();
      const remembered = this._groupFocusMemory.get(this._activeGroupName);
      if (remembered !== undefined && entries.some((e) => e.uid === remembered)) {
        this._setFocusInternal(remembered);
        return;
      }
      if (this._autoFocusFirst) {
        this._setFocusInternal(entries[0]?.uid ?? -1);
        return;
      }
      this._ensureValidFocus();
    }

    // Forget focus for groups that left the stack, so reopening a screen starts fresh.
    _pruneFocusMemory() {
      for (const groupName of this._groupFocusMemory.keys()) {
        if (!this._focusStack.includes(groupName)) {
          this._groupFocusMemory.delete(groupName);
        }
      }
    }

    _setInputMode(mode) {
      const next = this._normalizeInputMode(mode);
      if (next === this._inputMode) {
        return;
      }

      this._previousInputMode = this._inputMode;
      this._inputMode = next;
      this._debug("input mode", `${this._previousInputMode} -> ${this._inputMode}`);
      this._hub["emit"]("mode", { "mode": this._inputMode, "previous": this._previousInputMode });
      this._trigger("OnInputModeChanged");
    }

    _requestBack(source) {
      this._cancelBackRequested = false;
      this._backSource = source;
      this._trigger("OnBackRequested");

      // Allow event sheets to intercept back (via Cancel back) before delegating.
      if (this._cancelBackRequested) {
        return;
      }

      this._invokeUIDirectorBack();
    }

    _invokeUIDirectorBack() {
      // UIDirector 1.4+: close the top popup first, then go back a screen, but never
      // close the root screen (On back requested has already fired for pause menus).
      const director = this._getDirectorApi();
      if (director) {
        const snapshot = director["getSnapshot"]();
        const popups = (snapshot?.["popups"] ?? []).filter((p) => !p["closing"] && !p["timed"]);
        const top = popups[popups.length - 1];
        if (top) {
          director["closePopup"](top["name"]);
        } else if (director["screenDepth"]() > 1) {
          director["goBack"]();
        }
        return;
      }

      const uiDirector = this._resolveUIDirectorInstance();
      if (!uiDirector) {
        return;
      }

      // Respect UIDirector's own guard when it exposes the CanGoBack condition.
      if (typeof uiDirector.CanGoBack === "function") {
        try {
          if (!uiDirector.CanGoBack()) {
            return;
          }
        } catch (e) {
          // Fall through and still attempt the action if the guard throws.
        }
      }

      // Drive back-navigation through UIDirector's shipped public action surface,
      // never a private method. Try the documented action names in order, with
      // legacy fallbacks so navigation keeps working across UIDirector versions.
      const candidates = [
        "ReturnToPreviousScreen",
        "GoBack",
        "Return",
        "Back",
        "goBack",
        "_goBack",
      ];

      for (const name of candidates) {
        if (typeof uiDirector[name] === "function") {
          try {
            uiDirector[name]();
          } catch (e) {
            this._debug("uidirector back failed", name);
          }
          return;
        }
      }

      this._debug("uidirector back", "no compatible action found");
    }

    _debug(topic, value) {
      if (!this._debugMode) {
        return;
      }
      console.log(`[Menu Navigator] ${topic}: ${value}`);
    }

    // opts.fromLayer marks a group name that is just the element's own layer name (sent
    // by ButtonKit when its focus group is blank). Such entries also join any active group
    // named after an ancestor layer, so buttons on a screen's sublayer still belong to it.
    _register(uid, groupName, order, opts) {
      const uidNum = Math.floor(this._toNumber(uid, -1));
      if (uidNum < 0) {
        return;
      }

      // Blank group names optionally resolve to the instance layer for zero-config setup.
      let resolvedGroup = String(groupName ?? "").trim();
      let fromLayer = !!opts?.fromLayer;
      if (!resolvedGroup && this._autoLayerGrouping) {
        fromLayer = true;
        const inst = this.runtime.getInstanceByUid(uidNum);
        resolvedGroup = String(inst?.layer?.name ?? "").trim();
      }

      if (!resolvedGroup) {
        return;
      }

      if (!this._focusGroups.has(resolvedGroup)) {
        this._focusGroups.set(resolvedGroup, new Map());
      }

      const group = this._focusGroups.get(resolvedGroup);
      group.set(uidNum, {
        uid: uidNum,
        order: this._toNumber(order, 0),
        fromLayer,
      });

      this._ensureValidFocus();
    }

    _unregister(uid) {
      const uidNum = Math.floor(this._toNumber(uid, -1));
      if (uidNum < 0) {
        return;
      }

      for (const [groupName, group] of this._focusGroups.entries()) {
        if (!group.has(uidNum)) {
          continue;
        }

        group.delete(uidNum);
        if (group.size === 0) {
          this._focusGroups.delete(groupName);
        }
      }

      if (this._focusedUID === uidNum) {
        this._removedFocusUID = uidNum;
        this._ensureValidFocus();
      }
    }

    _setFocusByUID(uid) {
      const uidNum = Math.floor(this._toNumber(uid, -1));
      if (uidNum < 0 || !this._isFocusableInteractive(uidNum)) {
        this._setFocusInternal(-1);
        return;
      }
      this._setFocusInternal(uidNum);
    }

    _clearFocus() {
      this._setFocusInternal(-1);
    }

    _moveFocusInDirectionAction(direction) {
      const d = this._normalizeDirectionParam(direction);
      if (!d) {
        return;
      }
      this._setNavVisible(true);
      this._triggerNavigation(d);
    }

    // One press of a menu control. Shows the focus, like the real control would, and lets
    // Enter/Space choose afterwards (e.g. when W/A/S/D are mapped to the arrows).
    _simulateControl(control) {
      if (!this._enabled) {
        return;
      }
      const name = this._combo(control, SIMULATED_CONTROLS);
      if (name === "back") {
        this._requestBack("event");
        return;
      }
      this._setNavVisible(true);
      if (name === "confirm") {
        this._activateFocused();
        return;
      }
      this._keyboardConfirmArmed = true;
      if (name === "next" || name === "previous") {
        this._triggerSequentialNavigation(name === "next" ? 1 : -1);
      } else {
        this._triggerNavigation(name);
      }
    }

    _closeMenu(which) {
      if (this._combo(which, ["current", "all"]) === "all") {
        this._clearFocusStack();
      } else {
        this._popFocusGroup();
      }
    }

    _pushFocusGroup(groupName) {
      const name = String(groupName ?? "").trim();
      if (!name) {
        return;
      }

      // Opening the menu that already has focus changes nothing.
      if (name === this._activeGroupName) {
        this._ensureValidFocus();
        return;
      }

      this._previousGroupName = this._activeGroupName;
      this._focusStack.push(name);
      this._activeGroupName = name;
      this._debug("group push", `${this._previousGroupName} -> ${name}`);

      this._applyAutoFocusPolicy();

      this._trigger("OnGroupChanged");
    }

    _popFocusGroup() {
      if (!this._focusStack.length) {
        return;
      }

      this._previousGroupName = this._focusStack.pop() ?? "";
      this._directorGroupCount = Math.min(this._directorGroupCount, this._focusStack.length);
      this._activeGroupName = this._focusStack[this._focusStack.length - 1] ?? "";
      this._debug("group pop", `${this._previousGroupName} -> ${this._activeGroupName}`);
      this._pruneFocusMemory();

      this._applyAutoFocusPolicy();

      this._trigger("OnGroupChanged");
    }

    _rememberMenusWithObjects() {
      this._menusWithObjects.clear();
      for (const name of this._focusStack.slice(this._directorGroupCount)) {
        const objects = this._getMenuMembers(name)
          .map((entry) => this.runtime.getInstanceByUid(entry.uid))
          .filter(Boolean);
        if (objects.length) {
          this._menusWithObjects.add([name, objects]);
        }
      }
    }

    _closeMenusOfEndedLayout() {
      // Compare the objects, not their UIDs: a layout that starts again gives its objects the
      // same UIDs as before.
      const survived = (instance) => this.runtime.getInstanceByUid(instance.uid) === instance;
      const ended = new Set();
      for (const [name, objects] of this._menusWithObjects) {
        if (!objects.some(survived)) {
          ended.add(name);
        }
      }
      this._menusWithObjects.clear();

      // Forget objects that no longer exist.
      for (const [groupName, group] of this._focusGroups) {
        for (const uid of group.keys()) {
          if (!this.runtime.getInstanceByUid(uid)) {
            group.delete(uid);
          }
        }
        if (group.size === 0) {
          this._focusGroups.delete(groupName);
        }
      }

      // UIDirector keeps its screens when the layout changes: drop those this layout lacks.
      const screens = this._focusStack
        .slice(0, this._directorGroupCount)
        .filter((name) => this._layerExists(name));
      const menus = this._focusStack
        .slice(this._directorGroupCount)
        .filter((name) => !ended.has(name));
      if (screens.length + menus.length === this._focusStack.length) {
        return;
      }

      const previousTop = this._activeGroupName;
      this._focusStack = [...screens, ...menus];
      this._directorGroupCount = screens.length;
      this._activeGroupName = this._focusStack[this._focusStack.length - 1] ?? "";
      this._pruneFocusMemory();
      this._applyAutoFocusPolicy();
      // Not announced with On menu changed: the layout that opened the menu is gone.
      if (this._activeGroupName !== previousTop) {
        this._previousGroupName = previousTop;
        this._debug("menus closed with their layout", `${previousTop} -> ${this._activeGroupName}`);
      }
    }

    _clearFocusStack() {
      const had = this._activeGroupName !== "" || this._focusStack.length > 0;
      this._previousGroupName = this._activeGroupName;
      this._focusStack.length = 0;
      this._directorGroupCount = 0;
      this._activeGroupName = "";
      this._setFocusInternal(-1);
      this._groupFocusMemory.clear();
      this._debug("groups cleared", this._previousGroupName);

      // Clearing collapses the stack to no active group; surface it as a change.
      if (had) {
        this._trigger("OnGroupChanged");
      }
    }

    _registerFocusable(uid, groupName, order) {
      this._register(uid, groupName, order);
    }

    _unregisterFocusable(uid) {
      this._unregister(uid);
      this._leaveRemovedFocus();
    }

    _addHotkey(hotkeyId, key, gamepadBtn, groupName) {
      const idKey = String(hotkeyId ?? "").trim();
      if (!idKey) {
        return;
      }
      this._hotkeys.set(idKey, {
        key: String(key ?? "").trim(),
        gamepadBtn: this._normalizeGamepadBindingName(gamepadBtn, ""),
        groupName: String(groupName ?? "").trim(),
      });
      this._debug("hotkey added", idKey);
    }

    // Gives a hotkey a key or a gamepad button, keeping the other one if it has it.
    _bindHotkey(hotkeyId, slot, value, menu) {
      const idKey = String(hotkeyId ?? "").trim();
      if (!idKey) {
        return;
      }
      const hotkey = this._hotkeys.get(idKey) ?? { key: "", gamepadBtn: "", groupName: "" };
      hotkey[slot] = slot === "key" ? this._normalizeKey(value) : this._combo(value, GAMEPAD_BUTTONS);
      hotkey.groupName = String(menu ?? "").trim();
      this._hotkeys.set(idKey, hotkey);
      this._debug("hotkey set", `${idKey} ${slot}=${hotkey[slot]}`);
    }

    // Keys are either a key code number (key picker) or a KeyboardEvent.code string.
    _normalizeKey(key) {
      return typeof key === "number" ? key : String(key ?? "").trim();
    }

    _removeHotkey(hotkeyId) {
      this._hotkeys.delete(String(hotkeyId ?? "").trim());
    }

    // Manual input feed. Used when the matching auto-poll is off so event sheets
    // (or other plugins) can drive Menu Navigator. source: 0 Gamepad button, 1 Analog,
    // 2 Touch. name/value are interpreted per source.
    _notifyInput(source, name, value) {
      const src = this._combo(source, ["gamepad_button", "analog", "touch"]);
      const v = this._toNumber(value, 0);
      const n = String(name ?? "").trim();

      if (src === "gamepad_button") {
        if (v > 0.5) {
          this._notifyGamepadButtonPressed(n);
        } else {
          this._notifyGamepadButtonReleased(n);
        }
      } else if (src === "analog") {
        this._notifyAnalogAxis(n, v);
      } else if (src === "touch") {
        const lower = n.toLowerCase();
        const active = lower === "start" || (lower !== "end" && v > 0);
        if (active) {
          this._notifyTouchStart();
        } else {
          this._notifyTouchEnd();
        }
      }
    }

    _notifyGamepadButtonPressed(button) {
      if (this._gamepadAutoPoll) {
        return;
      }

      const b = this._normalizeGamepadBindingName(button, "");
      if (!b) {
        return;
      }

      this._pressedButtons.add(b);
      this._setInputMode("gamepad");

      if (b === this._confirmButton) {
        this._noteNavInput("gamepad");
        this._activateFocused();
      }
      if (b === this._backButton) {
        this._requestBack("gamepad");
      }
      if (b === "up" || b === "down" || b === "left" || b === "right") {
        this._noteNavInput("gamepad");
        this._triggerNavigation(b);
        this._manualHeldDirection = b;
      }

      for (const [hotkeyId, def] of this._hotkeys.entries()) {
        if (!this._isHotkeyInActiveGroup(def.groupName)) {
          continue;
        }
        if (def.gamepadBtn === b) {
          this._activeHotkeyID = hotkeyId;
          this._trigger("OnHotkeyPressed");
        }
      }
    }

    _notifyGamepadButtonReleased(button) {
      if (this._gamepadAutoPoll) {
        return;
      }

      const b = this._normalizeGamepadBindingName(button, "");
      this._pressedButtons.delete(b);
      if (this._manualHeldDirection === b) {
        this._manualHeldDirection = "";
      }
    }

    // axisName picks which stick axis the value updates ("x" / "y"); the other
    // axis keeps its last fed value so a diagonal can be built across two calls.
    _notifyAnalogAxis(axisName, value) {
      if (this._gamepadAutoPoll) {
        return;
      }

      const v = this._toNumber(value, 0);
      if (String(axisName).toLowerCase().includes("y")) {
        this._axisY = v;
      } else {
        this._axisX = v;
      }

      const direction = this._directionFromAxisWithDeadzone(
        this._axisX,
        this._axisY,
        this._getEffectiveGamepadDeadzone()
      );
      if (direction) {
        this._noteNavInput("gamepad");
        if (direction !== this._manualHeldDirection) {
          this._triggerNavigation(direction);
        }
      }
      this._manualHeldDirection = direction;
    }

    _notifyTouchStart() {
      if (this._touchAutoPoll) {
        return;
      }
      if (this._touchCountPrev <= 0) {
        this._onTouchStartEdge(1);
      }
      this._touchCountPrev = 1;
      this._notePointerInput("touch");
    }

    _notifyTouchEnd() {
      if (this._touchAutoPoll) {
        return;
      }
      if (this._touchCountPrev > 0) {
        this._onTouchEndEdge();
      }
      this._touchCountPrev = 0;
      this._setInputMode("mouse_keyboard");
    }

    _setEnabled(enabled) {
      const next = !!enabled;
      if (next === this._enabled) {
        return;
      }
      this._enabled = next;
      if (!this._enabled) {
        this._manualHeldDirection = "";
        this._setHeldDirection("");
      }
      this._debug("enabled", this._enabled);
    }

    _setInputKeys(confirmBtn, backBtn, backKey) {
      this._confirmButton = this._normalizeGamepadBindingName(confirmBtn, this._confirmButton);
      this._backButton = this._normalizeGamepadBindingName(backBtn, this._backButton);
      this._backKey = String(backKey ?? this._backKey) || this._backKey;
      this._debug(
        "input keys",
        `confirm=${this._confirmButton} back=${this._backButton} key=${this._backKey}`
      );
    }

    _setGamepadButtons(confirm, back) {
      this._confirmButton = this._combo(confirm, GAMEPAD_BUTTONS);
      this._backButton = this._combo(back, GAMEPAD_BUTTONS);
      this._debug("gamepad buttons", `confirm=${this._confirmButton} back=${this._backButton}`);
    }

    _setBackKey(key) {
      this._backKey = this._normalizeKey(key) || this._backKey;
      this._debug("back key", this._backKey);
    }

    _setNavFeel(delayMs, rateMs, deadzone, spatialBias) {
      this._repeatDelayMs = Math.max(0, this._toNumber(delayMs, this._repeatDelayMs));
      this._repeatRateMs = Math.max(1, this._toNumber(rateMs, this._repeatRateMs));
      this._gamepadDeadzone = Math.max(0, this._toNumber(deadzone, this._gamepadDeadzone));
      this._spatialBias = Math.max(0, this._toNumber(spatialBias, this._spatialBias));
      this._debug(
        "nav feel",
        `delay=${this._repeatDelayMs} rate=${this._repeatRateMs} deadzone=${this._gamepadDeadzone} bias=${this._spatialBias}`
      );
    }

    _cancelBack() {
      this._cancelBackRequested = true;
    }

    _forceInputMode(mode) {
      this._setInputMode(this._normalizeInputModeParam(mode));
    }

    _isEnabled() {
      return this._enabled;
    }

    _isElementFocused(uid) {
      return this._focusedUID === Math.floor(this._toNumber(uid, -1));
    }

    _isInInputMode(mode) {
      return this._inputMode === this._normalizeInputModeParam(mode);
    }

    _isFocusGroupActive(groupName) {
      return this._activeGroupName === String(groupName ?? "");
    }

    _isFocusStackEmpty() {
      return this._focusStack.length === 0;
    }

    _onHotkeyPressedFilter(hotkeyId) {
      const filter = String(hotkeyId ?? "").trim();
      return !filter || filter === this._activeHotkeyID;
    }

    // In On chosen this is the chosen object, also after an action there has moved focus.
    _expFocusedUID() {
      return this._chosenUID >= 0 ? this._chosenUID : this._focusedUID;
    }

    _expPreviousFocusUID() {
      return this._previousFocusUID;
    }

    _expInputMode() {
      return this._inputMode;
    }

    _expPreviousInputMode() {
      return this._previousInputMode;
    }

    _expActiveGroupName() {
      return this._activeGroupName;
    }

    _expPreviousGroup() {
      return this._previousGroupName;
    }

    _expActiveHotkeyID() {
      return this._activeHotkeyID;
    }

    _expNavDirection() {
      return this._navDirection;
    }

    _expBackSource() {
      return this._backSource;
    }

    _expFocusStackDepth() {
      return this._focusStack.length;
    }

    _getDebuggerProperties() {
      // Keep debugger fields compact and stable for quick inspection in preview.
      return [
        {
          title: `$${this.objectType.name} - Menu Navigator`,
          properties: [
            { name: "$inputMode", value: this._inputMode },
            { name: "$focusedUID", value: this._focusedUID },
            { name: "$activeGroup", value: this._activeGroupName },
            { name: "$groupDepth", value: this._focusStack.length },
            { name: "$enabled", value: this._enabled },
            { name: "$followingUIDirector", value: this._followUIDirector },
            { name: "$navVisible", value: this._navVisible },
          ],
        },
      ];
    }
  };
}
