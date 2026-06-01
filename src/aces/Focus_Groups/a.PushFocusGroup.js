export const config = {
  listName: "Push group",
  displayText: "Push focus group {0}",
  description: "Push a focus group on top of the stack.",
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
  this._pushFocusGroup(groupName);
}
