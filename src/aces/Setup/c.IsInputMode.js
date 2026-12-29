export const config = {
  listName: "Is using input",
  displayText: "Player is using {0}",
  description: "True if this is what the player used last.",
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "mode",
      name: "Input",
      desc: "The input to check.",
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
