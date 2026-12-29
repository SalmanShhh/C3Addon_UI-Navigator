// Deprecated in 1.3: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Deprecated. UID that was focused before the last focus change, or -1.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousFocusUID();
}
