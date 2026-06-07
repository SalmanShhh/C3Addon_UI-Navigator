export const config = {
  returnType: "string",
  description: "Input mode that was active before the last switch.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousInputMode();
}
