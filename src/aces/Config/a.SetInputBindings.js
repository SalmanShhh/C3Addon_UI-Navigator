export const config = {
  listName: "Set input bindings",
  displayText: "Set confirm {0} back {1} back key {2}",
  description: "Set confirm, back button, and back key bindings at runtime.",
  params: [
    {
      id: "confirmBtn",
      name: "Confirm button",
      desc: "Gamepad button used for confirm.",
      type: "string",
      initialValue: '"a"',
    },
    {
      id: "backBtn",
      name: "Back button",
      desc: "Gamepad button used for back.",
      type: "string",
      initialValue: '"b"',
    },
    {
      id: "backKey",
      name: "Back key",
      desc: "Keyboard key used for back.",
      type: "string",
      initialValue: '"Escape"',
    },
  ],
};

export const expose = true;

export default function (confirmBtn, backBtn, backKey) {
  this._setInputBindings(confirmBtn, backBtn, backKey);
}
