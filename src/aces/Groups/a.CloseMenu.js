export const config = {
  listName: "Close menu",
  displayText: "Close {0}",
  highlight: true,
  description: "Close the current menu and give focus back to the menu below it, or close every open menu.",
  params: [
    {
      id: "which",
      name: "Close",
      desc: "Close only the current menu, or all of them.",
      type: "combo",
      initialValue: "current",
      items: [
        { current: "current menu" },
        { all: "all menus" },
      ],
    },
  ],
};

export const expose = true;

export default function (which) {
  this._closeMenu(which);
}
