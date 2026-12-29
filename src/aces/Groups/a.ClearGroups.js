// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Close menu (all menus).
export const config = {
  isDeprecated: true,
  listName: "Clear groups (deprecated)",
  displayText: "Clear the focus group stack",
  description: "Remove every focus group from the stack and clear focus.",
  params: [],
};

export const expose = true;

export default function () {
  this._clearFocusStack();
}
