// Deprecated in 1.3: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Deprecated. Number of focus groups currently on the stack.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expFocusStackDepth();
}
