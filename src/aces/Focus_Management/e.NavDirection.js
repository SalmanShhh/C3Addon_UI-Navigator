export const config = {
  returnType: "string",
  description: "Last navigation direction: up, down, left, or right.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expNavDirection();
}
