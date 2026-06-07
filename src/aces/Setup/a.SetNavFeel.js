export const config = {
  listName: "Set nav feel",
  displayText: "Set repeat delay {0} ms, rate {1} ms, deadzone {2}, spatial bias {3}",
  description:
    "Tune navigation timing and spatial bias: hold-repeat delay/rate, analog deadzone, and the perpendicular penalty used by spatial navigation.",
  params: [
    {
      id: "delayMs",
      name: "Repeat delay (ms)",
      desc: "Hold delay before auto-repeat begins.",
      type: "number",
      initialValue: "400",
    },
    {
      id: "rateMs",
      name: "Repeat rate (ms)",
      desc: "Time between repeated moves while held.",
      type: "number",
      initialValue: "120",
    },
    {
      id: "deadzone",
      name: "Deadzone",
      desc: "Analog stick magnitude below this is ignored.",
      type: "number",
      initialValue: "0.15",
    },
    {
      id: "spatialBias",
      name: "Spatial bias",
      desc: "Penalty multiplier for perpendicular offset during spatial navigation.",
      type: "number",
      initialValue: "2.0",
    },
  ],
};

export const expose = true;

export default function (delayMs, rateMs, deadzone, spatialBias) {
  this._setNavFeel(delayMs, rateMs, deadzone, spatialBias);
}
