export const config = {
  returnType: "string",
  description: 'What the player used last: "mouse_keyboard", "gamepad" or "touch".',
  params: [],
};

export const expose = true;

export default function () {
  return this._expInputMode();
}
