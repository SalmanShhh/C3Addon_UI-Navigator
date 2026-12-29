// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Set focus (object).
export const config = {
  isDeprecated: true,
  listName: "Set focus (deprecated)",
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
