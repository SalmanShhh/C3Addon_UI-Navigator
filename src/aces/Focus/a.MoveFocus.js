// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Simulate control.
export const config = {
  isDeprecated: true,
  listName: "Move focus (deprecated)",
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
