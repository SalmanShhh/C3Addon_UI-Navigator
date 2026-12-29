export const config = {
  returnType: "string",
  description: "Name of the hotkey that was pressed, in On hotkey pressed.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveHotkeyID();
}
