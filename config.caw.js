import {
  ADDON_CATEGORY,
  ADDON_TYPE,
  PLUGIN_TYPE,
  PROPERTY_TYPE,
} from "./template/enums.js";
import _version from "./version.js";
export const addonType = ADDON_TYPE.PLUGIN;
export const type = PLUGIN_TYPE.OBJECT;
export const id = "salmanshh_uiforge";
export const name = "UIForge";
export const version = _version;
export const minConstructVersion = undefined;
export const author = "SalmanShh";
export const website = "https://www.construct.net";
export const documentation = "https://www.construct.net";
export const description = "Unified UI input router for UIDirector screens with automatic focus groups, gamepad/keyboard/mouse/touch mode switching, spatial or ordered navigation, hotkeys, and back-navigation handling.";
export const category = ADDON_CATEGORY.GENERAL;

export const hasDomside = false;
export const files = {
  extensionScript: {
    enabled: false, // set to false to disable the extension script
    watch: true, // set to true to enable live reload on changes during development
    targets: ["x86", "x64"],
    // you don't need to change this, the build step will rename the dll for you. Only change this if you change the name of the dll exported by Visual Studio
    name: "MyExtension",
  },
  fileDependencies: [],
  remoteFileDependencies: [
    // {
    //   src: "https://example.com/api.js", // Must use https:// or same-protocol // URLs. http:// is not allowed.
    //   type: "" // Optional: "" or "module". Empty string or omit for classic script.
    // }
  ],
  cordovaPluginReferences: [],
  cordovaResourceFiles: [],
};

// categories that are not filled will use the folder name
export const aceCategories = {
  Focus: "Focus",
  Groups: "Groups",
  Hotkeys: "Hotkeys",
  Setup: "Setup",
};

export const info = {
  // icon: "icon.svg",
  // PLUGIN world only
  // defaultImageUrl: "default-image.png",
  Set: {
    // COMMON to all
    CanBeBundled: true,
    IsDeprecated: false,
    GooglePlayServicesEnabled: false,

    // BEHAVIOR only
    IsOnlyOneAllowed: false,

    // PLUGIN world only
    IsResizable: false,
    IsRotatable: false,
    Is3D: false,
    HasImage: false,
    IsTiled: false,
    SupportsZElevation: false,
    SupportsColor: false,
    SupportsEffects: false,
    MustPreDraw: false,

    // PLUGIN object only
    IsSingleGlobal: true,
  },
  // PLUGIN only
  AddCommonACEs: {
    Position: false,
    SceneGraph: false,
    Size: false,
    Angle: false,
    Appearance: false,
    ZOrder: false,
  },
};

// Keyboard Navigation (index 12) is appended at the end for compatibility.
// Most projects only touch Setup. Advanced has working defaults. Confirm/back
// buttons, repeat timing, deadzone, and spatial bias live in Set input keys /
// Set nav feel so the panel stays small. Property order here must stay in sync
// with the index reads in src/runtime/instance.js (no value-less group/info/link
// properties are used, so each entry maps 1:1 to a _getInitProperties() slot).
export const properties = [
  // --- Setup ---
  {
    type: PROPERTY_TYPE.COMBO,
    id: "navigation",
    options: {
      initialValue: "spatial",
      items: [{ spatial: "Spatial" }, { ordered: "Ordered" }],
    },
    name: "Navigation",
    desc: "Spatial chooses the nearest element in the pressed direction. Ordered follows focus order.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "wrapAround",
    options: {
      initialValue: true,
    },
    name: "Wrap Around",
    desc: "Focus wraps from the last element back to the first.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "focusFirstAuto",
    options: {
      initialValue: true,
    },
    name: "Focus First Automatically",
    desc: "Focus the first element when a screen (focus group) opens.",
  },
  // --- Advanced ---
  {
    type: PROPERTY_TYPE.CHECK,
    id: "followUIDirector",
    options: {
      initialValue: true,
    },
    name: "Follow UIDirector",
    desc: "Push/pop focus groups to match UIDirector's active screen.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "groupByLayer",
    options: {
      initialValue: true,
    },
    name: "Group By Layer",
    desc: "Behaviors registered with a blank focus group use their C3 layer name.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "pollGamepad",
    options: {
      initialValue: true,
    },
    name: "Poll Gamepad",
    desc: "Read the Gamepad object each tick for navigation, confirm, and back.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "pollTouch",
    options: {
      initialValue: true,
    },
    name: "Poll Touch",
    desc: "Switch to touch input mode when the screen is touched (uses pointer events).",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "uidirectorObject",
    options: {
      initialValue: "UIDirector",
    },
    name: "UIDirector Object",
    desc: "Optional fallback object name for UIDirector. UIForge auto-detects UIDirector by its addon id, so renaming the object no longer breaks the link — leave this at the default unless auto-detection ever fails.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "gamepadObject",
    options: {
      initialValue: "Gamepad",
    },
    name: "Gamepad Object",
    desc: "Runtime object name for the C3 Gamepad object. Change only if you renamed it.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "touchObject",
    options: {
      initialValue: "Touch",
    },
    name: "Touch Object",
    desc: "No longer used: touch is detected from pointer events, so renaming the Touch object is safe. Kept for compatibility.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "debugMode",
    options: {
      initialValue: false,
    },
    name: "Debug Mode",
    desc: "Expose UIForge state ($inputMode, $focusedUID, ...) in the C3 debugger and log routing events.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "enabled",
    options: {
      initialValue: true,
    },
    name: "Enabled",
    desc: "When off, UIForge stops routing input. Toggle live with Set enabled.",
  },
  // Appended after Enabled so existing projects keep their property indices.
  {
    type: PROPERTY_TYPE.CHECK,
    id: "keyboardNavigation",
    options: {
      initialValue: true,
    },
    name: "Keyboard Navigation",
    desc: "Arrow keys and Tab/Shift+Tab move focus; Enter/Space activate while the focus highlight is showing. Turn off if your game uses these keys while a screen is active.",
  },
];
