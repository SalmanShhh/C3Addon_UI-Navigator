export const config = {
  listName: "Unregister element",
  displayText: "Unregister {0}",
  description: "Remove an object UID from every focus group.",
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "Object UID to remove.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid) {
  this._unregisterFocusable(uid);
}
