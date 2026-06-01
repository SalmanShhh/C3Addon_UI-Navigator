export const config = {
  listName: "Cancel back",
  displayText: "Cancel back navigation",
  description: "Cancel automatic back handling inside OnBackRequested.",
  params: [],
};

export const expose = true;

export default function () {
  this._cancelBack();
}
