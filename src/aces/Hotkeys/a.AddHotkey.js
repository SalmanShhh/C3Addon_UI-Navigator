// Deprecated in 1.3: hidden in the editor, kept so existing projects still work. Replaced by Set hotkey key / Set hotkey gamepad button.
export const config = {
  isDeprecated: true,
  listName: "Add hotkey (deprecated)",
  displayText: "Add hotkey {0}: key {1}, button {2}, in group {3}",
  description:
    "Register a hotkey bound to a keyboard key and/or gamepad button. Blank group = global.",
  params: [
    {
      id: "hotkeyId",
      name: "Hotkey ID",
      desc: "Identifier reported by On hotkey pressed.",
      type: "string",
      initialValue: '""',
    },
    {
      id: "key",
      name: "Key",
      desc: "Keyboard key name (blank for none).",
      type: "string",
      initialValue: '""',
    },
    {
      id: "gamepadButton",
      name: "Gamepad button",
      desc: "Gamepad button name (blank for none).",
      type: "string",
      initialValue: '""',
    },
    {
      id: "groupName",
      name: "Group",
      desc: "Focus group scope. Blank = global.",
      type: "string",
      initialValue: '""',
    },
  ],
};

export const expose = true;

export default function (hotkeyId, key, gamepadButton, groupName) {
  this._addHotkey(hotkeyId, key, gamepadButton, groupName);
}
