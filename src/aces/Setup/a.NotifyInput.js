// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Simulate control.
export const config = {
  isDeprecated: true,
  listName: "Notify input (deprecated)",
  displayText: "Notify {0} input {1} value {2}",
  description:
    "Manually feed input when the matching auto-poll is off. Gamepad button: name = button, value > 0.5 = pressed. Analog: name = x or y, value = axis. Touch: name = start/end (or value > 0 = active).",
  params: [
    {
      id: "source",
      name: "Source",
      desc: "Input source being fed.",
      type: "combo",
      initialValue: "gamepad_button",
      items: [
        { gamepad_button: "Gamepad button" },
        { analog: "Analog" },
        { touch: "Touch" },
      ],
    },
    {
      id: "name",
      name: "Name",
      desc: "Button name, analog axis (x/y), or start/end for touch.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "value",
      name: "Value",
      desc: "Press/axis value, or > 0 to mark touch active.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (source, name, value) {
  this._notifyInput(source, name, value);
}
