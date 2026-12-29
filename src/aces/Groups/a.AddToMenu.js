export const config = {
  listName: "Add object to menu",
  displayText: "Add {0} to menu {1}",
  description: "Let the player move focus to any object, such as a plain Sprite. ButtonKit buttons add themselves, so they only need this to change menu.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object to add. Every picked instance is added.",
      type: "object",
    },
    {
      id: "menu",
      name: "Menu",
      desc: "Name of the menu. Leave empty to use the name of the layer the object is on.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_menu",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (objectClass, menu) {
  this._addObjectToMenu(objectClass, menu);
}
