export const config = {
  returnType: "number",
  description: "Focused element's UID, or -1 when nothing is focused.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expFocusedUID();
}
