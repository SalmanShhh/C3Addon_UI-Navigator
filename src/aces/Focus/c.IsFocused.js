// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Is focused (object).
export const config = {
  isDeprecated: true,
  listName: "Is focused (deprecated)",
  displayText: "{0} is focused",
  description: "True when the given element holds focus.",
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "uid",
      name: "UID",
      desc: "UID of the element to test.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (uid) {
  return this._isElementFocused(uid);
}
