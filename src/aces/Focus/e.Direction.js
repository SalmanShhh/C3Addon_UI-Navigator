export const config = {
  returnType: "string",
  description: 'The way focus last moved: "up", "down", "left", "right", or "next" / "previous" for Tab.',
  params: [],
};

export const expose = true;

export default function () {
  return this._expNavDirection();
}
