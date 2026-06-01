export const config = {
  listName: "Notify touch start",
  displayText: "Notify touch start X {0} Y {1} id {2}",
  description: "Manual override input: touch start.",
  params: [
    {
      id: "touchX",
      name: "Touch X",
      desc: "Touch X coordinate.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "touchY",
      name: "Touch Y",
      desc: "Touch Y coordinate.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "touchId",
      name: "Touch ID",
      desc: "Touch identifier.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (touchX, touchY, touchId) {
  this._notifyTouchStart(touchX, touchY, touchId);
}
