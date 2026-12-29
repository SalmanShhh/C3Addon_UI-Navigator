// Deprecated in 1.3: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "string",
  description:
    "Deprecated. Group that was active before the last change, or empty string. Useful inside On group changed.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousGroup();
}
