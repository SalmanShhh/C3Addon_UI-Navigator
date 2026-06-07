export const config = {
  returnType: "number",
  description: "Number of focus groups currently on the stack.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expFocusStackDepth();
}
