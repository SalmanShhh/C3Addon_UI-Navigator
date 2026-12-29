// Deprecated in 1.3: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "string",
  description: "Deprecated. Input mode that was active before the last switch.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPreviousInputMode();
}
