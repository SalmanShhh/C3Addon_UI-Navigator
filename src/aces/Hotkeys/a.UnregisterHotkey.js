export const config = {
  listName: "Unregister hotkey",
  displayText: "Unregister hotkey {0}",
  description: "Unregister a hotkey by ID.",
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey ID",
      desc: "Hotkey identifier.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId) {
  this._unregisterHotkey(hotkeyId);
}
