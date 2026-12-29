// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by InputMode.
export const config = {
  isDeprecated: true,
  returnType: "string",
  description:
    'Deprecated. Source of the last back request ("gamepad" or "keyboard"). Valid inside On back requested.',
  params: [],
};

export const expose = true;

export default function () {
  return this._expBackSource();
}
