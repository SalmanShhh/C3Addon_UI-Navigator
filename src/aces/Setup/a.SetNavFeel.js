export const config = {
  listName: "Set focus movement (advanced)",
  displayText: "Set focus movement: repeat after {0} ms, then every {1} ms, dead zone {2}, straight-line preference {3}",
  description: "Fine-tune how focus moves while a direction is held. The defaults suit most games.",
  params: [
    {
      id: "delayMs",
      name: "Repeat after (ms)",
      desc: "How long to hold a direction before focus keeps moving.",
      type: "number",
      initialValue: "400",
    },
    {
      id: "rateMs",
      name: "Repeat every (ms)",
      desc: "Time between moves while the direction is held.",
      type: "number",
      initialValue: "120",
    },
    {
      id: "deadzone",
      name: "Stick dead zone",
      desc: "How far the stick must move to count, from 0 to 1.",
      type: "number",
      initialValue: "0.15",
    },
    {
      id: "spatialBias",
      name: "Straight-line preference",
      desc: "Higher prefers objects straight ahead; lower also reaches diagonal ones.",
      type: "number",
      initialValue: "2.0",
    },
  ],
};

export const expose = true;

export default function (delayMs, rateMs, deadzone, spatialBias) {
  this._setNavFeel(delayMs, rateMs, deadzone, spatialBias);
}
