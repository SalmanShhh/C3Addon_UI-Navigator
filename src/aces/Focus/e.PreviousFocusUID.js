export const config = {
  returnType: "number",
  description: "UID that was focused before the last focus change, or -1.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousFocusUID();
}
