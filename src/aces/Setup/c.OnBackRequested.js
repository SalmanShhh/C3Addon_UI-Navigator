export const config = {
  listName: "On back requested",
  displayText: "On back requested",
  description:
    "Triggered when back is pressed, before UIDirector is told. Call Cancel back to intercept.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
