# UIForge guide

UIForge lets players use your menus with a gamepad, keyboard, mouse or touch. It remembers which object has **focus**, moves focus when the player presses a direction, and chooses the focused object when they press Enter, Space or gamepad A.

It does not draw anything or show and hide layers. Your events do that, or UIDirector does.

**See it working:** open `Examples/UIForge Example.c3p`. Install UIForge, UIDirector, ButtonKit and Virtual Cursor first. Every layout has its own short event sheet, so you can copy the part you need:

| One feature each | In a game |
|---|---|
| Buttons | Pause screen |
| Your own sprites | Settings |
| Pop-up menu | Level select |
| Hotkeys and hints | Shop |
| With UIDirector | Conversation |
| With Virtual Cursor | Simple game, with a title, pause and game over menu |

## Quick start

1. Add these objects to your project: **UIForge**, **Keyboard** and **Gamepad**.
2. Put your buttons on a layer, for example `Menu`. Give each button the **ButtonKit** behavior.
3. Add one event:

| Event | Action |
|---|---|
| System: On start of layout | UIForge: Open menu `"Menu"` |

The menu now works with every kind of input. React to buttons with ButtonKit's **On clicked**, whichever input the player used.

## Two words to know

- **Focus**: the one object that Enter, Space or gamepad A will choose.
- **Menu**: a group of objects the player can move between. A menu has the same name as the layer its objects are on. Only the menu opened last has focus.

## Default controls

| | Keyboard | Gamepad |
|---|---|---|
| Move focus | Arrow keys, Tab, Shift+Tab | D-pad, left stick |
| Choose | Enter, Space (after moving focus with the keyboard) | A |
| Go back | Escape | B |

Change them with **Set gamepad buttons** and **Set back key**. To add your own, such as W, A, S and D, use **Simulate control**:

| Event | Action |
|---|---|
| Keyboard: On W pressed | UIForge: Simulate pressing Up |

## Pop-up menus

Show the layer and open its menu. Focus stays inside until you close it, then returns to the object it came from.

| Event | Action |
|---|---|
| PauseButton: On clicked | System: Set layer `"Pause"` visible |
| | UIForge: Open menu `"Pause"` |
| UIForge: On back pressed | System: Set layer `"Pause"` invisible |
| + UIForge: `"Pause"` is the current menu | UIForge: Close current menu |

To stop clicks reaching the menu below, also set its layer to not interactive. Set it back to interactive **before** Close menu, so its objects can be focused again.

Menus you open close by themselves when the layout ends.

## Pause screen

While the game is running no menu is open, so one button can both pause and continue:

| Event | Action |
|---|---|
| UIForge: On back pressed | |
| . . . UIForge: No menu is open | System: Set time scale to `0` |
| | System: Set layer `"Pause"` visible |
| | UIForge: Open menu `"Pause"` |
| . . . System: Else | System: Set time scale to `1` |
| | System: Set layer `"Pause"` invisible |
| | UIForge: Close current menu |

UIForge ignores the time scale, so the menu still works while the game is stopped. The time scale stays the same when the layout changes: set it back to `1` if the player quits from the pause menu.

## Your own sprites

Any object can be in a menu, not only ButtonKit buttons:

| Event | Action |
|---|---|
| System: On start of layout | UIForge: Add `Card` to menu `"Menu"` |
| UIForge: On focus changed | Highlight: Set position to the focused card |
| + Card: Pick by unique ID `UIForge.FocusedUID` | |
| UIForge: On `Card` chosen | Your actions |
| + Card: Pick by unique ID `UIForge.FocusedUID` | |

**On chosen** is for the gamepad and keyboard. If you also want mouse and touch, ButtonKit's **On clicked** covers all of them.

## Hotkeys

A hotkey has a name, and can have a key, a gamepad button or both.

| Event | Action |
|---|---|
| System: On start of layout | UIForge: Set hotkey `"map"` to key M |
| | UIForge: Set hotkey `"map"` to gamepad button Y |
| UIForge: On hotkey `"map"` pressed | Your actions |

Fill in **Only in menu** if the hotkey should work in one menu only.

## Button hints

**On input changed** triggers when the player picks up another device. **Player is using** and `UIForge.InputMode` tell you which one: `"mouse_keyboard"`, `"gamepad"` or `"touch"`.

## With the other UI addons

These work together by themselves. There is nothing to connect.

- **UIDirector**: every screen and pop-up it opens becomes a menu with the same name, so you don't need Open menu or Close menu. Back closes the top pop-up, then goes back one screen. Use **Cancel back** in On back pressed to do something else.
- **ButtonKit**: buttons join the menu of their layer. Leave their focus group empty. The Focused look shows only while the player uses a gamepad or keys.
- **Virtual Cursor**: while a cursor is enabled it gets the arrow keys, left stick, Enter, Space and gamepad A. Tab and the D-pad still move focus, and take the cursor along.

## Properties

| Property | What it does |
|---|---|
| Move focus to | *Nearest object* in the pressed direction, or *In order* from top to bottom |
| Wrap around | Moving past the last object goes back to the first |
| Focus first object | Focus the first object when a menu opens |
| Keyboard, Gamepad, Touch | Which inputs UIForge reads |
| Follow UIDirector | Open and close menus along with UIDirector |
| Layers are menus | Objects belong to the menu named after their layer |
| Debug mode | Write what UIForge does to the browser console |
| Enabled | Read input from the start |

## If something doesn't work

- **Nothing is focused.** Open the menu, and check its name is spelled like the layer. The layer must be visible and interactive.
- **The keyboard or gamepad does nothing.** Add the Keyboard or Gamepad object to the project.
- **Enter does nothing.** Enter and Space only choose after the player has moved focus with the keyboard, so a jump key can't press a button by accident.
- **The focused button isn't highlighted.** The highlight hides while the player uses the mouse or touch. For your own highlight, check **Focus is visible**.
- **Still stuck?** Turn on **Debug mode** and look at the browser console.

## Coming from an earlier version

Your projects keep working. Some actions, conditions and expressions were replaced by simpler ones. The old ones no longer appear in the list, but events that use them run as before.

| Before | Now |
|---|---|
| Push group / Pop group / Clear groups | Open menu / Close menu |
| Register element / Unregister element | Add object to menu / Remove object from menus |
| Set focus and Is focused, with a UID | Set focus and Is focused, with an object |
| Move focus, Notify input | Simulate control |
| Add hotkey | Set hotkey key, Set hotkey gamepad button |
| Set input keys | Set gamepad buttons, Set back key |
| ActiveGroup | CurrentMenu |
| Force input mode, GroupDepth, PreviousGroup, PreviousFocusUID, PreviousInputMode, BackSource | Not replaced |

## Scripting

Every action, condition and expression can be called on the instance. Combo parameters are numbers, counting from 0. Object parameters take an object class.

```js
const ui = runtime.objects.UIForge.getFirstInstance();
ui.PushGroup("Settings");                       // Open menu
ui.SetFocusToObject(runtime.objects.PlayButton);
ui.CloseMenu(0);                                // 0 = current menu, 1 = all menus
console.log(ui.CurrentMenu(), ui.FocusedUID(), ui.InputMode());
```
