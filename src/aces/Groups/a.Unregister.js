// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Remove object from menus.
export const config = {
  isDeprecated: true,
  listName: "Unregister element (deprecated)",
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
