export const config = {
  listName: "On hotkey pressed",
  displayText: "On hotkey {0} pressed",
  description: "Triggered when the player presses the key or gamepad button of a hotkey. Leave the name empty for any hotkey.",
  isTrigger: true,
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey",
      desc: "Name of the hotkey. Empty = any hotkey.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_hotkey",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId) {
  return this._onHotkeyPressedFilter(hotkeyId);
}
