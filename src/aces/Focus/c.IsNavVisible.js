export const config = {
  listName: "Is focus visible",
  displayText: "Focus is visible",
  description: "True while the player uses a gamepad or keys, so the focused object should look highlighted. False after they use the mouse or touch.",
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._navVisible;
}
