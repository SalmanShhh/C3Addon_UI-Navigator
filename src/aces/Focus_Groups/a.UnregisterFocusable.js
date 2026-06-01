export const config = {
  listName: "Unregister element",
  displayText: "Unregister {0} from focus",
  description: "Unregister a focusable UID from all groups.",
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "Instance UID.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid) {
  this._unregisterFocusable(uid);
}
