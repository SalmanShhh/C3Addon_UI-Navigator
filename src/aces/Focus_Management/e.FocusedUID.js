export const config = {
  returnType: "number",
  description: "Current focused element UID, or -1.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expFocusedUID();
}
