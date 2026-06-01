export const config = {
  listName: "Pop group",
  displayText: "Pop focus group",
  description: "Pop the current focus group.",
  params: [],
};

export const expose = true;

export default function () {
  this._popFocusGroup();
}
