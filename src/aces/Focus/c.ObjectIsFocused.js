export const config = {
  listName: "Is focused",
  displayText: "{0} is focused",
  description: "True if the focused object is one of the picked instances of this object.",
  isInvertible: true,
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object to check.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  return this._isObjectFocused(objectClass);
}
