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
export const name = "Menu Navigator";
export const version = _version;
export const minConstructVersion = undefined;
export const author = "SalmanShh";
export const website = "https://www.construct.net";
export const documentation = "https://www.construct.net";
export const description = "Lets players use your menus with a gamepad, keyboard, mouse or touch. Works by itself with UIDirector, ButtonKit and Virtual Cursor.";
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
  Groups: "Menus",
  Hotkeys: "Hotkeys",
  Setup: "Input",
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

// Construct saves property values by id, so entries may be reordered but an id must never
// change. The runtime reads them by position: keep src/runtime/instance.js in sync.
// Group rows only split the panel and take no value slot.
export const properties = [
  { type: PROPERTY_TYPE.GROUP, id: "groupFocus", options: {}, name: "Focus", desc: "" },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "navigation",
    options: {
      initialValue: "spatial",
      items: [{ spatial: "Nearest object" }, { ordered: "In order" }],
    },
    name: "Move focus to",
    desc: "Where focus goes when the player presses a direction. Nearest object: the closest one that way. In order: the next or previous one, from top to bottom.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "wrapAround",
    options: { initialValue: true },
    name: "Wrap around",
    desc: "Moving past the last object goes back to the first.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "focusFirstAuto",
    options: { initialValue: true },
    name: "Focus first object",
    desc: "Focus the first object when a menu opens.",
  },
  { type: PROPERTY_TYPE.GROUP, id: "groupInput", options: {}, name: "Input", desc: "" },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "keyboardNavigation",
    options: { initialValue: true },
    name: "Keyboard",
    desc: "Arrow keys and Tab move focus, Enter and Space choose. Turn off if your game uses these keys while a menu is open. Needs the Keyboard object. Escape always goes back.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "pollGamepad",
    options: { initialValue: true },
    name: "Gamepad",
    desc: "The D-pad and left stick move focus, A chooses and B goes back. Needs the Gamepad object.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "pollTouch",
    options: { initialValue: true },
    name: "Touch",
    desc: "Notice when the player uses touch, for Is using input and On input changed.",
  },
  { type: PROPERTY_TYPE.GROUP, id: "groupMenus", options: {}, name: "Menus", desc: "" },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "followUIDirector",
    options: { initialValue: true },
    name: "Follow UIDirector",
    desc: "Open and close menus by itself when UIDirector opens and closes screens and popups. Does nothing if the project has no UIDirector.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "groupByLayer",
    options: { initialValue: true },
    name: "Layers are menus",
    desc: "Objects belong to the menu named after their layer, unless you give them another menu name.",
  },
  { type: PROPERTY_TYPE.GROUP, id: "groupGeneral", options: {}, name: "General", desc: "" },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "debugMode",
    options: { initialValue: false },
    name: "Debug mode",
    desc: "Write what Menu Navigator does to the browser console.",
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "enabled",
    options: { initialValue: true },
    name: "Enabled",
    desc: "Read input from the start. Change it later with Set enabled.",
  },
];
