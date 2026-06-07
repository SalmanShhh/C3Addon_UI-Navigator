export const config = {
  returnType: "string",
  description:
    'Source of the last back request ("gamepad" or "keyboard"). Valid inside On back requested.',
  params: [],
};

export const expose = true;

export default function () {
  return this._expBackSource();
}
