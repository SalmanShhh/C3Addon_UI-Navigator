export const config = {
  listName: "On focus group popped",
  displayText: "On focus group {0} popped",
  description: "Triggered after a focus group is popped.",
  isTrigger: true,
  params: [
    {
      id: "groupName",
      name: "Group",
      desc: "Optional group name filter.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (groupName) {
  return this._onFocusGroupPoppedFilter(groupName);
}
