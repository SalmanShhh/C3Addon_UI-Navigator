export const config = {
  listName: "Is in input mode",
  displayText: "Input mode is {0}",
  description: "True if current input mode matches.",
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
  return this._isInInputMode(mode);
}
