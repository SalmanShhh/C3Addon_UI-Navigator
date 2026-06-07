export const config = {
  listName: "Move focus",
  displayText: "Move focus {0}",
  description: "Move focus one step in the given direction using the current navigation mode.",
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
