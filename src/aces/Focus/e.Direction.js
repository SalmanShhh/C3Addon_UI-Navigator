export const config = {
  returnType: "string",
  description:
    'Last navigation direction ("up", "down", "left", "right", or "next"/"previous" for Tab). Valid inside On navigated.',
  params: [],
};

export const expose = true;

export default function () {
  return this._expNavDirection();
}
