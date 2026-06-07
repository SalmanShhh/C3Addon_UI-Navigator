export const config = {
  listName: "Pop group",
  displayText: "Pop focus group",
  description: "Pop the active focus group and restore the one below it.",
  params: [],
};

export const expose = true;

export default function () {
  this._popFocusGroup();
}
