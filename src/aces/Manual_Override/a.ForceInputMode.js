export const config = {
  listName: "Force input mode",
  displayText: "Force input mode to {0}",
  description: "Force active input mode.",
  params: [
    {
      id: "mode",
      name: "Mode",
      desc: "Input mode.",
      type: "combo",
      initialValue: "mouse_keyboard",
      items: [
        { mouse_keyboard: "Mouse/Keyboard" },
        { gamepad: "Gamepad" },
        { touch: "Touch" }
      ],
    },
  ],
};

export const expose = true;

export default function (mode) {
  this._forceInputMode(mode);
}
