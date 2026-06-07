export const config = {
  listName: "Is group active",
  displayText: "Group {0} is active",
  description: "True when the named group is on top of the focus stack.",
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group name to test.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (groupName) {
  return this._isFocusGroupActive(groupName);
}
