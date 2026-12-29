export const config = {
  listName: "Is enabled",
  displayText: "Is enabled",
  description: "True if UIForge is reading input.",
  isTrigger: false,
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._isEnabled();
}
