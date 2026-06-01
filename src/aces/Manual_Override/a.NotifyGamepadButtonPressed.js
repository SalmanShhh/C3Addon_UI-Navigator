export const config = {
  listName: "Notify btn pressed",
  displayText: "Notify gamepad button {0} pressed",
  description: "Manual override input: gamepad button pressed.",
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
  this._notifyGamepadButtonPressed(button);
}
