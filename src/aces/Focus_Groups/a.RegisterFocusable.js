export const config = {
  listName: "Register element",
  displayText: "Register {0} in group {1} at order {2}",
  description: "Register a focusable UID in a group and order.",
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "Instance UID.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group name.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "order",
      name: "Order",
      desc: "Focus order value.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid, groupName, order) {
  this._registerFocusable(uid, groupName, order);
}
