export const config = {
  listName: "On chosen",
  displayText: "On {0} chosen",
  highlight: true,
  description: "Triggered when the player confirms the focused object with a gamepad or the keyboard (A, Enter or Space). Pick the instance with its Pick by unique ID condition and MenuNavigator.FocusedUID. For ButtonKit buttons, use ButtonKit's On clicked instead: it also covers mouse and touch.",
  isTrigger: true,
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object the player chose.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  return this._isObjectChosen(objectClass);
}
