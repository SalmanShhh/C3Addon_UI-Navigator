export const config = {
  listName: "On hotkey pressed",
  displayText: "On hotkey {0} pressed",
  description: "Triggered when a registered hotkey fires. Leave the ID blank to match any hotkey.",
  isTrigger: true,
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey ID",
      desc: "Hotkey ID filter (blank = any).",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId) {
  return this._onHotkeyPressedFilter(hotkeyId);
}
