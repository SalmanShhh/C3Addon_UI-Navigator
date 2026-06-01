export const config = {
  listName: "On focus group pushed",
  displayText: "On focus group {0} pushed",
  description: "Triggered after a focus group is pushed.",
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
  return this._onFocusGroupPushedFilter(groupName);
}
