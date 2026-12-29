export const config = {
  listName: "Simulate control",
  displayText: "Simulate pressing {0}",
  highlight: true,
  description: "Act as if the player pressed a menu control once. Use it for on-screen buttons, or to add your own keys such as W, A, S and D.",
  params: [
    {
      id: "control",
      name: "Control",
      desc: "The control to press.",
      type: "combo",
      initialValue: "up",
      items: [
        { up: "Up" },
        { down: "Down" },
        { left: "Left" },
        { right: "Right" },
        { next: "Next (Tab)" },
        { previous: "Previous (Shift+Tab)" },
        { confirm: "Confirm" },
        { back: "Back" },
      ],
    },
  ],
};

export const expose = true;

export default function (control) {
  this._simulateControl(control);
}
