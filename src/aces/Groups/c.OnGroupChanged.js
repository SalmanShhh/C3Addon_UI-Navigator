export const config = {
  listName: "On group changed",
  displayText: "On group changed",
  description:
    "Triggered when a focus group is pushed or popped. Read ActiveGroup and PreviousGroup for details.",
  isTrigger: true,
  params: [],
};

export const expose = true;

export default function () {
  return true;
}
