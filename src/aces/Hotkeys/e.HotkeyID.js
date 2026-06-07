export const config = {
  returnType: "string",
  description: "ID of the hotkey that fired. Valid inside On hotkey pressed.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveHotkeyID();
}
