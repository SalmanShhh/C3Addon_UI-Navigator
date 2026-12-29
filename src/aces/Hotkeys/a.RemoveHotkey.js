export const config = {
  listName: "Remove hotkey",
  displayText: "Remove hotkey {0}",
  description: "Remove a hotkey, with its key and gamepad button.",
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey",
      desc: "Name of the hotkey to remove.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_hotkey",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId) {
  this._removeHotkey(hotkeyId);
}
