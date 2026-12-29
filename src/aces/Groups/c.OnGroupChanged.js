export const config = {
  listName: "On menu changed",
  displayText: "On menu changed",
  description: "Triggered when a menu opens or closes. Read CurrentMenu to see which one has focus now.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
