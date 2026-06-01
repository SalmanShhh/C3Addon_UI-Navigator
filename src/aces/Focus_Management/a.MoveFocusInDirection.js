export const config = {
  listName: "Move focus",
  displayText: "Move focus {0}",
  description: "Move focus in the given direction.",
  params: [
    {
      id: "direction",
      name: "Direction",
      desc: "Navigation direction.",
      type: "combo",
      initialValue: "up",
      items: [{ up: "Up" }, { down: "Down" }, { left: "Left" }, { right: "Right" }],
    },
  ],
};

export const expose = true;

export default function (direction) {
  this._moveFocusInDirectionAction(direction);
}
