// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Close menu.
export const config = {
  isDeprecated: true,
  listName: "Pop group (deprecated)",
  displayText: "Pop focus group",
  description: "Pop the active focus group and restore the one below it.",
  params: [],
};

export const expose = true;

export default function () {
  this._popFocusGroup();
}
