export const config = {
  listName: "Set hotkey gamepad button",
  displayText: "Set hotkey {0} to gamepad button {1} (menu: {2})",
  description: "Make a gamepad button press a hotkey.",
  params: [
    {
      id: "hotkey",
      name: "Hotkey",
      desc: "A name for this hotkey, used by On hotkey pressed. Use the same name to give one hotkey both a key and a gamepad button.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_hotkey",
      initialValue: '""',
    },
    {
      id: "button",
      name: "Button",
      desc: "The gamepad button.",
      type: "combo",
      initialValue: "x",
      items: [
        { a: "A" },
        { b: "B" },
        { x: "X" },
        { y: "Y" },
        { lb: "Left shoulder button" },
        { rb: "Right shoulder button" },
        { lt: "Left shoulder trigger" },
        { rt: "Right shoulder trigger" },
        { back: "Back" },
        { start: "Start" },
        { l3: "Left analog button" },
        { r3: "Right analog button" },
      ],
    },
    {
      id: "menu",
      name: "Only in menu",
      desc: "Only works while this menu has focus. Leave empty to always work.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_menu",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkey, button, menu) {
  this._bindHotkey(hotkey, "gamepadBtn", button, menu);
}
