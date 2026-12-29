export const config = {
  listName: "Set back key",
  displayText: "Set back key to {0}",
  description: "Choose which keyboard key goes back. The default is Escape.",
  params: [
    {
      id: "key",
      name: "Key",
      desc: "The keyboard key that goes back.",
      type: "keyb",
    },
  ],
};

export const expose = true;

export default function (key) {
  this._setBackKey(key);
}
