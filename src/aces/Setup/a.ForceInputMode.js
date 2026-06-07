export const config = {
  listName: "Force input mode",
  displayText: "Force input mode to {0}",
  description: "Force the active input mode regardless of detected device activity.",
  params: [
    {
      id: "mode",
      name: "Mode",
      desc: "Input mode to force.",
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
  this._forceInputMode(mode);
}
