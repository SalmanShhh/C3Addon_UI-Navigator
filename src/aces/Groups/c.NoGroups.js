export const config = {
  listName: "No groups",
  displayText: "No focus group is active",
  description: "True when the focus group stack is empty.",
  isTrigger: false,
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._isFocusStackEmpty();
}
