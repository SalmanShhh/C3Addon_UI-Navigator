export const config = {
  listName: "No menu is open",
  displayText: "No menu is open",
  description: "True if no menu is open. Invert it to check if any menu is open, for example to pause the game.",
  isTrigger: false,
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._isFocusStackEmpty();
}
