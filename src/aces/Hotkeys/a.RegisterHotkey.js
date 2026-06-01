export const config = {
  listName: "Register hotkey",
  displayText: "Register key {0} btn {1} as {2} in {3}",
  description: "Register a keyboard/gamepad hotkey for a focus group.",
  params: [
    {
      id: "key",
      name: "Key",
      desc: "Keyboard key.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "gamepadBtn",
      name: "Gamepad button",
      desc: "Gamepad button name.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "hotkeyId",
      name: "Hotkey ID",
      desc: "Hotkey identifier.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group where the hotkey is active.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (key, gamepadBtn, hotkeyId, groupName) {
  this._registerHotkey(key, gamepadBtn, hotkeyId, groupName);
}
