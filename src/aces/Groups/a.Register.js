// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Add object to menu.
export const config = {
  isDeprecated: true,
  listName: "Register element (deprecated)",
  displayText: "Register {0} in group {1}, order {2}",
  description:
    "Register an object UID as focusable. Only needed for objects without a Menu Navigator-aware behavior. Blank group uses the object's layer name.",
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "Object UID to register.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group name. Blank = the object's layer name.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "order",
      name: "Order",
      desc: "Focus order within the group (lower comes first).",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid, groupName, order) {
  this._registerFocusable(uid, groupName, order);
}
