export const config = {
  returnType: "string",
  description: "Last popped group name.",
  params: [],
};

export const expose = true;

export default function () {
  return this._expPoppedGroupName();
}
