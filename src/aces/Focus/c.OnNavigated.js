export const config = {
  listName: "On focus moved",
  displayText: "On focus moved",
  description: "Triggered when the player moves focus with the arrow keys, Tab, D-pad or stick. Good for a move sound, because it does not trigger when a menu opens.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
