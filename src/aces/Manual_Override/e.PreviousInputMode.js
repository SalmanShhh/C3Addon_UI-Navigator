export const config = {
  returnType: "string",
  description: "Previous input mode before the last change.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousInputMode();
}
