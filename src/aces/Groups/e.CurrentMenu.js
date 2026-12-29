export const config = {
  returnType: "string",
  description: "Name of the menu that has focus, or an empty string when no menu is open.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveGroupName();
}
