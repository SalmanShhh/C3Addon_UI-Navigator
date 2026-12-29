export const config = {
  listName: "Cancel back",
  displayText: "Cancel back",
  description: "Use in On back pressed to stop UIDirector from going back, so your events can do something else.",
  params: [],
};

export const expose = true;

export default function () {
  this._cancelBack();
}
