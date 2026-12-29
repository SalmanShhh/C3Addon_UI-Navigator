export const config = {
  listName: "Open menu",
  displayText: "Open menu {0}",
  description: "Give focus to a menu: only its objects can be focused until it is closed or another menu opens on top. With UIDirector this happens by itself when a screen or popup opens. This does not show or hide layers.",
  params: [
    {
      id: "groupName",
      name: "Menu",
      desc: "Name of the menu, usually the name of the layer its buttons are on.",
      type: "string",
      autocompleteId: "salmanshh_uiforge_menu",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (groupName) {
  this._pushFocusGroup(groupName);
}
