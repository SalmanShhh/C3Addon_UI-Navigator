export const config = {
  listName: "Notify touch end",
  displayText: "Notify touch end id {0}",
  description: "Manual override input: touch end.",
  params: [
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

export default function (touchId) {
  this._notifyTouchEnd(touchId);
}
