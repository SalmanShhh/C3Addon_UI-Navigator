export const config = {
  listName: "On focus changed",
  displayText: "On focus changed",
  description: "Triggered when a different object is focused, or nothing is. Read FocusedUID to see which.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
