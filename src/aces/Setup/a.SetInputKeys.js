// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Set gamepad buttons / Set back key.
export const config = {
  isDeprecated: true,
  listName: "Set input keys (deprecated)",
  displayText: "Set confirm {0}, back button {1}, back key {2}",
  description:
    "Set the gamepad confirm button, gamepad back button, and keyboard back key.",
  params: [
    {
      id: "confirmButton",
      name: "Confirm button",
      desc: "Gamepad button that activates the focused element.",
      type: "string",
      initialValue: '"a"',
    },
    {
      id: "backButton",
      name: "Back button",
      desc: "Gamepad button used for back navigation.",
      type: "string",
      initialValue: '"b"',
    },
    {
      id: "backKey",
      name: "Back key",
      desc: "Keyboard key used for back navigation.",
      type: "string",
      initialValue: '"Escape"',
    },
  ],
};

export const expose = true;

export default function (confirmButton, backButton, backKey) {
  this._setInputKeys(confirmButton, backButton, backKey);
}
