export const config = {
  listName: "Is element focused",
  displayText: "Element {0} is focused",
  description: "True if the given UID is currently focused.",
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "Element UID.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid) {
  return this._isElementFocused(uid);
}
