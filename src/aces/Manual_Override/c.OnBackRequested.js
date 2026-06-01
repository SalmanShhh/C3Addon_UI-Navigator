export const config = {
  listName: "On back requested",
  displayText: "On back requested",
  description: "Triggered before automatic back behavior is applied.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
