export const config = {
  returnType: "string",
  description: 'Active input mode: "mouse_keyboard", "gamepad", or "touch".',
  params: [],
};

export const expose = true;

export default function () {
  return this._expInputMode();
}
