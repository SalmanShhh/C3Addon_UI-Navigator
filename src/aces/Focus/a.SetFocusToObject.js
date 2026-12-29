export const config = {
  listName: "Set focus",
  displayText: "Set focus to {0}",
  highlight: true,
  description: "Focus an object, as if the player had moved to it. Uses the first picked instance that can be focused.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object to focus. Pick one instance first if there are several.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  this._setFocusToObject(objectClass);
}
