export const config = {
  listName: "Notify btn released",
  displayText: "Notify gamepad button {0} released",
  description: "Manual override input: gamepad button released.",
  params: [
    {
      id: "button",
      name: "Button",
      desc: "Gamepad button name.",
      type: "string",
      initialValue: '"a"',
    },
  ],
};

export const expose = true;

export default function (button) {
  this._notifyGamepadButtonReleased(button);
}
