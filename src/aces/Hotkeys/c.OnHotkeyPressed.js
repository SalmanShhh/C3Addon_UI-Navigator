export const config = {
  listName: "On hotkey pressed",
  displayText: "On hotkey {0} pressed",
  description: "Triggered when a registered hotkey fires.",
  isTrigger: true,
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey ID",
      desc: "Optional hotkey ID filter.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId) {
  return this._onHotkeyPressedFilter(hotkeyId);
}
