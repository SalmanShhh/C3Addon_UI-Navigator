export const config = {
  listName: "Clear focus",
  displayText: "Clear focus",
  description: "Leave nothing focused. The next arrow key, D-pad or stick press focuses the first object again.",
  params: [],
};

export const expose = true;

export default function () {
  this._clearFocus();
}
