export const config = {
  returnType: "string",
  description: "Name of the top focus group, or empty string when none is active.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expActiveGroupName();
}
