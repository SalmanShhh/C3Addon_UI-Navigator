export const config = {
  returnType: "string",
  description: "Source of the most recent back request: gamepad or keyboard.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expBackSource();
}
