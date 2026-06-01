export const config = {
  returnType: "string",
  description: "Hotkey ID that most recently triggered.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveHotkeyID();
}
