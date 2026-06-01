export const config = {
  listName: "Is focus group active",
  displayText: "Focus group {0} is active",
  description: "True when the given group is currently at top of stack.",
  params: [
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group name.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (groupName) {
  return this._isFocusGroupActive(groupName);
}
