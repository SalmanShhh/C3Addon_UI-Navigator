export const config = {
  listName: "Notify analog axis",
  displayText: "Notify analog axis X {0} Y {1}",
  description: "Manual override input: analog axis values.",
  params: [
    {
      id: "axisX",
      name: "Axis X",
      desc: "Horizontal axis value.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "axisY",
      name: "Axis Y",
      desc: "Vertical axis value.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (axisX, axisY) {
  this._notifyAnalogAxis(axisX, axisY);
}
