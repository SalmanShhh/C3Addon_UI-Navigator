export const config = {
  listName: "On input changed",
  displayText: "On input changed",
  description: "Triggered when the player switches between mouse/keyboard, gamepad and touch. Good for changing button hints.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
