export const config = {
  listName: "Is focus stack empty",
  displayText: "Focus stack is empty",
  description: "True when no focus groups are pushed.",
  params: [],
};

export const expose = true;

export default function () {
  return this._isFocusStackEmpty();
}
