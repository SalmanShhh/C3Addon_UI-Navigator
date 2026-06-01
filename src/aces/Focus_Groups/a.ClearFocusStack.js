export const config = {
  listName: "Clear stack",
  displayText: "Clear focus stack",
  description: "Clear all pushed focus groups.",
  params: [],
};

export const expose = true;

export default function () {
  this._clearFocusStack();
}
