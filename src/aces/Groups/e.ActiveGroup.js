// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by CurrentMenu.
export const config = {
  isDeprecated: true,
  returnType: "string",
  description: "Deprecated. Name of the top focus group, or empty string when none is active.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveGroupName();
}
