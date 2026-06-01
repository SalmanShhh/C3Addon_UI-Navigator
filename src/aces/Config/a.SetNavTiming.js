export const config = {
  listName: "Set nav timing",
  displayText: "Set repeat delay {0} rate {1} deadzone {2}",
  description: "Set repeat delay, repeat rate, and gamepad deadzone at runtime.",
  params: [
    {
      id: "delayMs",
      name: "Repeat delay",
      desc: "Delay in milliseconds before repeat starts.",
      type: "number",
      initialValue: "400",
    },
    {
      id: "rateMs",
      name: "Repeat rate",
      desc: "Interval in milliseconds between repeats.",
      type: "number",
      initialValue: "120",
    },
    {
      id: "deadzone",
      name: "Deadzone",
      desc: "Gamepad deadzone threshold.",
      type: "number",
      initialValue: "0.15",
    },
  ],
};

export const expose = true;

export default function (delayMs, rateMs, deadzone) {
  this._setNavTiming(delayMs, rateMs, deadzone);
}
