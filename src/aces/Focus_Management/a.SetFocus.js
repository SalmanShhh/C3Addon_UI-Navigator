export const config = {
  listName: "Set focus",
  displayText: "Set focus to {0}",
  description: "Set focused element by UID.",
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
  this._setFocusByUID(uid);
}
