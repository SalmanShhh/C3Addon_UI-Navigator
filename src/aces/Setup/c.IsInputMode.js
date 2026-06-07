export const config = {
  listName: "Is input mode",
  displayText: "Input mode is {0}",
  description: "True when the active input mode matches the selected one.",
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "mode",
      name: "Mode",
      desc: "Input mode to test.",
      type: "combo",
      initialValue: "mouse_keyboard",
      items: [
        { mouse_keyboard: "Mouse/Keyboard" },
        { gamepad: "Gamepad" },
        { touch: "Touch" },
      ],
    },
  ],
};

export const expose = true;

export default function (mode) {
  return this._isInInputMode(mode);
}
