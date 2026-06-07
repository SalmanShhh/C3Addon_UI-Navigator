export const config = {
  listName: "Is focused",
  displayText: "{0} is focused",
  description: "True when the given element holds focus.",
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "UID of the element to test.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid) {
  return this._isElementFocused(uid);
}
