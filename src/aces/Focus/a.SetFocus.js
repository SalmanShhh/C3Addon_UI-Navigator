export const config = {
  listName: "Set focus",
  displayText: "Set focus to {0}",
  description: "Set the focused element by UID.",
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "UID of the element to focus.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid) {
  this._setFocusByUID(uid);
}
