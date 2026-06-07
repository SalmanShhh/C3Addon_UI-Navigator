export const config = {
  listName: "On input mode changed",
  displayText: "On input mode changed",
  description: "Triggered when the player switches between mouse/keyboard, gamepad, and touch.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
