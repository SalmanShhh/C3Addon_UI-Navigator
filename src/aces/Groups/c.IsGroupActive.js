export const config = {
  listName: "Is current menu",
  displayText: "{0} is the current menu",
  description: "True if this menu is open and has focus.",
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "groupName",
      name: "Menu",
      desc: "Name of the menu to check.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_menu",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (groupName) {
  return this._isFocusGroupActive(groupName);
}
