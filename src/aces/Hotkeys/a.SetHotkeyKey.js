export const config = {
  listName: "Set hotkey key",
  displayText: "Set hotkey {0} to key {1} (menu: {2})",
  description: "Make a keyboard key press a hotkey.",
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
      id: "key",
      name: "Key",
      desc: "The keyboard key.",
      type: "keyb",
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

export default function (hotkey, key, menu) {
  this._bindHotkey(hotkey, "key", key, menu);
}
