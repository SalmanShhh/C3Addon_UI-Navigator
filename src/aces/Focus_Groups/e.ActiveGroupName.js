export const config = {
  returnType: "string",
  description: "Current active focus group name, or empty string.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveGroupName();
}
