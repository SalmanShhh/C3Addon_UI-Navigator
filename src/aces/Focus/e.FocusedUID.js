export const config = {
  returnType: "number",
  description: "UID of the focused object, or -1 if nothing is focused. Use it with an object's Pick by unique ID condition.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expFocusedUID();
}
