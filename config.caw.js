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
export const name = "UIForge ";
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
  Focus_Management: "Focus",
  Focus_Groups: "Focus Groups",
  Hotkeys: "Hotkeys",
  Manual_Override: "Manual Override",
  Config: "Config",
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

export const properties = [
  {
    type: PROPERTY_TYPE.CHECK,
    id: "autoSyncUIDirector",
    options: {
      initialValue: true,
    },
    name: "Auto-Sync UIDirector",
    desc: "Polls UIDirector LastChangedLayer/State each tick and auto-pushes/pops focus groups.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "autoLayerGrouping",
    options: {
      initialValue: true,
    },
    name: "Auto Layer Grouping",
    desc: "If focusGroup is blank, use the instance C3 layer name as the focus group.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "gamepadAutoPoll",
    options: {
      initialValue: true,
    },
    name: "Gamepad Auto-Poll",
    desc: "Reads gamepad input every tick for navigation, confirm, and back.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "touchAutoPoll",
    options: {
      initialValue: true,
    },
    name: "Touch Auto-Poll",
    desc: "Reads touch/mouse state for mode switching and hover simulation.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "confirmButton",
    options: {
      initialValue: "a",
    },
    name: "Confirm Button",
    desc: "Gamepad button name that activates the focused element.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "autoBack",
    options: {
      initialValue: true,
    },
    name: "Auto Back",
    desc: "On back input, fire OnBackRequested then call UIDirector._goBack() when available.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "backButton",
    options: {
      initialValue: "b",
    },
    name: "Back Button",
    desc: "Gamepad button name used for back navigation.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "backKey",
    options: {
      initialValue: "Escape",
    },
    name: "Back Key",
    desc: "Keyboard key used for back navigation.",
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "navigationMode",
    options: {
      initialValue: "spatial",
      items: [{ spatial: "Spatial" }, { ordered: "Ordered" }],
    },
    name: "Navigation Mode",
    desc: "Spatial chooses nearest in direction. Ordered follows focus order.",
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "spatialBias",
    options: {
      initialValue: 2.0,
    },
    name: "Spatial Bias",
    desc: "Penalty multiplier for perpendicular offset during spatial navigation.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "autoFocusFirst",
    options: {
      initialValue: true,
    },
    name: "Auto-Focus First",
    desc: "Focus the lowest-order enabled element when a group is pushed.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "wrapNavigation",
    options: {
      initialValue: true,
    },
    name: "Wrap Navigation",
    desc: "When no forward candidate exists, wrap to start/end.",
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "repeatDelayMs",
    options: {
      initialValue: 400,
    },
    name: "Repeat Delay (ms)",
    desc: "Hold delay before gamepad analog navigation auto-repeat begins.",
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "repeatRateMs",
    options: {
      initialValue: 120,
    },
    name: "Repeat Rate (ms)",
    desc: "Time between repeated navigation moves while held.",
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id: "gamepadDeadzone",
    options: {
      initialValue: 0.15,
    },
    name: "Gamepad Deadzone",
    desc: "Stick input below this magnitude is ignored.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "uidirectorObject",
    options: {
      initialValue: "UIDirector",
    },
    name: "UIDirector Object",
    desc: "Runtime object name used to locate UIDirector.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "gamepadObject",
    options: {
      initialValue: "Gamepad",
    },
    name: "Gamepad Object",
    desc: "Runtime object name for the C3 Gamepad object.",
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "gamepadIndex",
    options: {
      initialValue: 0,
      minValue: 0,
    },
    name: "Gamepad Index",
    desc: "Connected gamepad index to poll.",
  },
  {
    type: PROPERTY_TYPE.TEXT,
    id: "touchObject",
    options: {
      initialValue: "Touch",
    },
    name: "Touch Object",
    desc: "Runtime object name for the C3 Touch object.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "debugMode",
    options: {
      initialValue: false,
    },
    name: "Debug Mode",
    desc: "Log focus and routing events to the browser console.",
  },
];
