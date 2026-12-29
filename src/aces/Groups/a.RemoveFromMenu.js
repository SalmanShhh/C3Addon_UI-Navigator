export const config = {
  listName: "Remove object from menus",
  displayText: "Remove {0} from all menus",
  description: "Stop the player from moving focus to an object. Every picked instance is removed.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object to remove.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  this._removeObjectFromMenus(objectClass);
}
