export const config = {
  returnType: "number",
  description: "Previous focused UID before the last focus change.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousFocusUID();
}
