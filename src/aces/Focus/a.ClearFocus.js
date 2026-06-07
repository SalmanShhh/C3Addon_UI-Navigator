export const config = {
  listName: "Clear focus",
  displayText: "Clear focus",
  description: "Clear the currently focused element.",
  params: [],
};

export const expose = true;

export default function () {
  this._clearFocus();
}
