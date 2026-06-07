export const config = {
  listName: "Cancel back",
  displayText: "Cancel back navigation",
  description:
    "Call inside On back requested to stop UIForge from delegating back to UIDirector.",
  params: [],
};

export const expose = true;

export default function () {
  this._cancelBack();
}
