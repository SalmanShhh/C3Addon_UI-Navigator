export const config = {
  listName: "Set gamepad buttons",
  displayText: "Set gamepad confirm button to {0}, back button to {1}",
  description: "Choose which gamepad buttons confirm and go back. The defaults are A and B.",
  params: [
    {
      id: "confirm",
      name: "Confirm",
      desc: "Chooses the focused object.",
      type: "combo",
      initialValue: "a",
      items: [
        { a: "A" },
        { b: "B" },
        { x: "X" },
        { y: "Y" },
        { lb: "Left shoulder button" },
        { rb: "Right shoulder button" },
        { lt: "Left shoulder trigger" },
        { rt: "Right shoulder trigger" },
        { back: "Back" },
        { start: "Start" },
        { l3: "Left analog button" },
        { r3: "Right analog button" },
      ],
    },
    {
      id: "back",
      name: "Back",
      desc: "Goes back.",
      type: "combo",
      initialValue: "b",
      items: [
        { a: "A" },
        { b: "B" },
        { x: "X" },
        { y: "Y" },
        { lb: "Left shoulder button" },
        { rb: "Right shoulder button" },
        { lt: "Left shoulder trigger" },
        { rt: "Right shoulder trigger" },
        { back: "Back" },
        { start: "Start" },
        { l3: "Left analog button" },
        { r3: "Right analog button" },
      ],
    },
  ],
};

export const expose = true;

export default function (confirm, back) {
  this._setGamepadButtons(confirm, back);
}
