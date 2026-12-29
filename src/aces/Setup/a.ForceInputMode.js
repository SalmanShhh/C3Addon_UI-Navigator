// Deprecated in 1.3: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  listName: "Force input mode (deprecated)",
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
