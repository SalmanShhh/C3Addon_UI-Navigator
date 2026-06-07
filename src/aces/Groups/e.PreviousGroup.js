export const config = {
  returnType: "string",
  description:
    "Group that was active before the last change, or empty string. Useful inside On group changed.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousGroup();
}
