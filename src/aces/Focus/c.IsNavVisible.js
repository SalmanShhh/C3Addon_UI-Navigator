export const config = {
  listName: "Is focus highlight visible",
  displayText: "Is focus highlight visible",
  description:
    "True while the player navigates with a gamepad or keys, so the focused element should look highlighted. Turns off when they use the mouse or touch.",
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._navVisible;
}
