export const config = {
  listName: "Set enabled",
  displayText: "Set enabled: {0}",
  description: "Turn UIForge input routing on or off at runtime.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Whether UIForge routes input.",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._setEnabled(enabled);
}
