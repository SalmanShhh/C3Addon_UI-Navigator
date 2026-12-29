export const config = {
  listName: "On back pressed",
  displayText: "On back pressed",
  description: "Triggered when the player presses back (Escape or gamepad B). UIDirector then closes the top popup or goes back a screen, unless you use Cancel back.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
