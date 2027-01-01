export const config = {
  listName: "Set enabled",
  displayText: "Set enabled: {0}",
  description: "Turn all of Menu Navigator's input on or off, for example during a cutscene.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Tick to read input.",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._setEnabled(enabled);
}
