export const config = {
  listName: "Remove hotkey",
  displayText: "Remove hotkey {0}",
  description: "Remove a previously added hotkey by its ID.",
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey ID",
      desc: "Hotkey identifier to remove.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId) {
  this._removeHotkey(hotkeyId);
}
