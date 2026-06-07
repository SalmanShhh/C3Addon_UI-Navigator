export const config = {
  listName: "Clear groups",
  displayText: "Clear the focus group stack",
  description: "Remove every focus group from the stack and clear focus.",
  params: [],
};

export const expose = true;

export default function () {
  this._clearFocusStack();
}
