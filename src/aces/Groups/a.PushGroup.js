export const config = {
  listName: "Push group",
  displayText: "Push focus group {0}",
  description: "Push a focus group onto the stack and make it the active group.",
  params: [
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group name (usually a layer/screen name).",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (groupName) {
  this._pushFocusGroup(groupName);
}
