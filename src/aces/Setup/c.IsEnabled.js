export const config = {
  listName: "Is enabled",
  displayText: "Is enabled",
  description: "True if Menu Navigator is reading input.",
  isTrigger: false,
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._isEnabled();
}
