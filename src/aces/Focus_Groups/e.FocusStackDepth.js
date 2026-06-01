export const config = {
  returnType: "number",
  description: "Current focus stack depth.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expFocusStackDepth();
}
