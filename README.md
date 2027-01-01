<img src="./src/icon.svg" width="100" /><br>
# Menu Navigator
<i>Lets players use your menus with a gamepad, keyboard, mouse or touch. Works by itself with UIDirector, ButtonKit and Virtual Cursor.</i> <br>
### Version 1.4.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_UI-Forge/releases/download/salmanshh_uiforge-1.4.0.0.c3addon/salmanshh_uiforge-1.4.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_UI-Forge/releases) </sub> <br>

#### What's New in 1.4.0.0
- **Added:** New icon.
- **Added:** Screenshots of the example layouts in the guide and the README.
- **Changed:** UIForge is now called Menu Navigator. Only the name changed: projects that use UIForge keep working, and the object keeps the name it has in your project.
- **Changed:** The example project is now examples/Menu Navigator Example.c3p.
- **Fixed:** The addon's section in the Construct debugger did not work.
- **Fixed:** The Download button for the example project in the README led to a missing page.

<sub>[View full changelog](#changelog)</sub>

---
<b><u>Author:</u></b> SalmanShh <br>
<sub>Made using [CAW](https://marketplace.visualstudio.com/items?itemName=skymen.caw) </sub><br>

## Table of Contents
- [Usage](#usage)
- [Examples Files](#examples-files)
- [Properties](#properties)
- [Actions](#actions)
- [Conditions](#conditions)
- [Expressions](#expressions)
---
## Usage
To build the addon, run the following commands:

```
npm i
npm run build
```

To run the dev server, run

```
npm i
npm run dev
```

## Examples Files
| Images | Description | Download |
| --- | --- | --- |
| <img src="./examples/Menu Navigator Example 01 Start.png" width="100" /><img src="./examples/Menu Navigator Example 02 Buttons.png" width="100" /><img src="./examples/Menu Navigator Example 03 Your own sprites.png" width="100" /><img src="./examples/Menu Navigator Example 04 Pop-up menu.png" width="100" /><img src="./examples/Menu Navigator Example 05 Hotkeys and hints.png" width="100" /><img src="./examples/Menu Navigator Example 06 With UIDirector.png" width="100" /><img src="./examples/Menu Navigator Example 07 With Virtual Cursor.png" width="100" /><img src="./examples/Menu Navigator Example 08 Pause screen.png" width="100" /><img src="./examples/Menu Navigator Example 09 Settings.png" width="100" /><img src="./examples/Menu Navigator Example 10 Level select.png" width="100" /><img src="./examples/Menu Navigator Example 11 Shop.png" width="100" /><img src="./examples/Menu Navigator Example 12 Conversation.png" width="100" /><img src="./examples/Menu Navigator Example 13 Simple game title.png" width="100" /><img src="./examples/Menu Navigator Example 14 Simple game over.png" width="100" /> | Menu Navigator Example | [<img src="https://placehold.co/120x30/4493f8/FFF?text=Download&font=montserrat" width="120"/>](https://github.com/SalmanShhh/C3Addon_UI-Forge/raw/refs/heads/main/examples/Menu%20Navigator%20Example.c3p) |

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Focus |  | group |
| Move focus to | Where focus goes when the player presses a direction. Nearest object: the closest one that way. In order: the next or previous one, from top to bottom. | combo |
| Wrap around | Moving past the last object goes back to the first. | check |
| Focus first object | Focus the first object when a menu opens. | check |
| Input |  | group |
| Keyboard | Arrow keys and Tab move focus, Enter and Space choose. Turn off if your game uses these keys while a menu is open. Needs the Keyboard object. Escape always goes back. | check |
| Gamepad | The D-pad and left stick move focus, A chooses and B goes back. Needs the Gamepad object. | check |
| Touch | Notice when the player uses touch, for Is using input and On input changed. | check |
| Menus |  | group |
| Follow UIDirector | Open and close menus by itself when UIDirector opens and closes screens and popups. Does nothing if the project has no UIDirector. | check |
| Layers are menus | Objects belong to the menu named after their layer, unless you give them another menu name. | check |
| General |  | group |
| Debug mode | Write what Menu Navigator does to the browser console. | check |
| Enabled | Read input from the start. Change it later with Set enabled. | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Clear focus | Leave nothing focused. The next arrow key, D-pad or stick press focuses the first object again. |  |
| Move focus (deprecated) | Move focus one step in the given direction using the current navigation mode. | Direction             *(combo)* <br> |
| Set focus (deprecated) | Set the focused element by UID. | UID             *(number)* <br> |
| Set focus | Focus an object, as if the player had moved to it. Uses the first picked instance that can be focused. | Object             *(object)* <br> |
| Add object to menu | Let the player move focus to any object, such as a plain Sprite. ButtonKit buttons add themselves, so they only need this to change menu. | Object             *(object)* <br>Menu             *(string)* <br> |
| Clear groups (deprecated) | Remove every focus group from the stack and clear focus. |  |
| Close menu | Close the current menu and give focus back to the menu below it, or close every open menu. | Close             *(combo)* <br> |
| Pop group (deprecated) | Pop the active focus group and restore the one below it. |  |
| Open menu | Give focus to a menu: only its objects can be focused until it is closed or another menu opens on top. With UIDirector this happens by itself when a screen or popup opens. This does not show or hide layers. | Menu             *(string)* <br> |
| Register element (deprecated) | Register an object UID as focusable. Only needed for objects without a Menu Navigator-aware behavior. Blank group uses the object's layer name. | UID             *(number)* <br>Group             *(string)* <br>Order             *(number)* <br> |
| Remove object from menus | Stop the player from moving focus to an object. Every picked instance is removed. | Object             *(object)* <br> |
| Unregister element (deprecated) | Remove an object UID from every focus group. | UID             *(number)* <br> |
| Add hotkey (deprecated) | Register a hotkey bound to a keyboard key and/or gamepad button. Blank group = global. | Hotkey ID             *(string)* <br>Key             *(string)* <br>Gamepad button             *(string)* <br>Group             *(string)* <br> |
| Remove hotkey | Remove a hotkey, with its key and gamepad button. | Hotkey             *(string)* <br> |
| Set hotkey gamepad button | Make a gamepad button press a hotkey. | Hotkey             *(string)* <br>Button             *(combo)* <br>Only in menu             *(string)* <br> |
| Set hotkey key | Make a keyboard key press a hotkey. | Hotkey             *(string)* <br>Key             *(keyb)* <br>Only in menu             *(string)* <br> |
| Cancel back | Use in On back pressed to stop UIDirector from going back, so your events can do something else. |  |
| Force input mode (deprecated) | Force the active input mode regardless of detected device activity. | Mode             *(combo)* <br> |
| Notify input (deprecated) | Manually feed input when the matching auto-poll is off. Gamepad button: name = button, value > 0.5 = pressed. Analog: name = x or y, value = axis. Touch: name = start/end (or value > 0 = active). | Source             *(combo)* <br>Name             *(string)* <br>Value             *(number)* <br> |
| Set back key | Choose which keyboard key goes back. The default is Escape. | Key             *(keyb)* <br> |
| Set enabled | Turn all of Menu Navigator's input on or off, for example during a cutscene. | Enabled             *(boolean)* <br> |
| Set gamepad buttons | Choose which gamepad buttons confirm and go back. The defaults are A and B. | Confirm             *(combo)* <br>Back             *(combo)* <br> |
| Set input keys (deprecated) | Set the gamepad confirm button, gamepad back button, and keyboard back key. | Confirm button             *(string)* <br>Back button             *(string)* <br>Back key             *(string)* <br> |
| Set focus movement (advanced) | Fine-tune how focus moves while a direction is held. The defaults suit most games. | Repeat after (ms)             *(number)* <br>Repeat every (ms)             *(number)* <br>Stick dead zone             *(number)* <br>Straight-line preference             *(number)* <br> |
| Simulate control | Act as if the player pressed a menu control once. Use it for on-screen buttons, or to add your own keys such as W, A, S and D. | Control             *(combo)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is focused (deprecated) | True when the given element holds focus. | UID *(number)* <br> |
| Is focus visible | True while the player uses a gamepad or keys, so the focused object should look highlighted. False after they use the mouse or touch. |  |
| Is focused | True if the focused object is one of the picked instances of this object. | Object *(object)* <br> |
| On focus changed | Triggered when a different object is focused, or nothing is. Read FocusedUID to see which. |  |
| On focus moved | Triggered when the player moves focus with the arrow keys, Tab, D-pad or stick. Good for a move sound, because it does not trigger when a menu opens. |  |
| On chosen | Triggered when the player confirms the focused object with a gamepad or the keyboard (A, Enter or Space). Pick the instance with its Pick by unique ID condition and MenuNavigator.FocusedUID. For ButtonKit buttons, use ButtonKit's On clicked instead: it also covers mouse and touch. | Object *(object)* <br> |
| Is current menu | True if this menu is open and has focus. | Menu *(string)* <br> |
| No menu is open | True if no menu is open. Invert it to check if any menu is open, for example to pause the game. |  |
| On menu changed | Triggered when a menu opens or closes. Read CurrentMenu to see which one has focus now. |  |
| On hotkey pressed | Triggered when the player presses the key or gamepad button of a hotkey. Leave the name empty for any hotkey. | Hotkey *(string)* <br> |
| Is enabled | True if Menu Navigator is reading input. |  |
| Is using input | True if this is what the player used last. | Input *(combo)* <br> |
| On back pressed | Triggered when the player presses back (Escape or gamepad B). UIDirector then closes the top popup or goes back a screen, unless you use Cancel back. |  |
| On input changed | Triggered when the player switches between mouse/keyboard, gamepad and touch. Good for changing button hints. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| Direction | The way focus last moved: "up", "down", "left", "right", or "next" / "previous" for Tab. | string |  | 
| FocusedUID | UID of the focused object, or -1 if nothing is focused. Use it with an object's Pick by unique ID condition. | number |  | 
| PreviousFocusUID | Deprecated. UID that was focused before the last focus change, or -1. | number |  | 
| ActiveGroup | Deprecated. Name of the top focus group, or empty string when none is active. | string |  | 
| CurrentMenu | Name of the menu that has focus, or an empty string when no menu is open. | string |  | 
| GroupDepth | Deprecated. Number of focus groups currently on the stack. | number |  | 
| PreviousGroup | Deprecated. Group that was active before the last change, or empty string. Useful inside On group changed. | string |  | 
| HotkeyID | Name of the hotkey that was pressed, in On hotkey pressed. | string |  | 
| BackSource | Deprecated. Source of the last back request ("gamepad" or "keyboard"). Valid inside On back requested. | string |  | 
| InputMode | What the player used last: "mouse_keyboard", "gamepad" or "touch". | string |  | 
| PreviousInputMode | Deprecated. Input mode that was active before the last switch. | string |  | 


---
## Changelog

**1.4.0.0**
- **Added:** New icon.
- **Added:** Screenshots of the example layouts in the guide and the README.
- **Changed:** UIForge is now called Menu Navigator. Only the name changed: projects that use UIForge keep working, and the object keeps the name it has in your project.
- **Changed:** The example project is now examples/Menu Navigator Example.c3p.
- **Fixed:** The addon's section in the Construct debugger did not work.
- **Fixed:** The Download button for the example project in the README led to a missing page.

**1.3.3.0**
- **Fixed:** Loading a savegame made on another layout failed with an error and left the game stuck.

**1.3.2.0**
- **Changed:** Full guide, with 26 game use cases and a section on using UIForge with UIDirector, ButtonKit and Virtual Cursor.
- **Fixed:** Remove object from menus left the removed object focused, so the player could still choose it.
- **Fixed:** When On chosen opened or closed a menu, one press could also choose an object in the other menu.

**1.3.1.0**
- **Added:** Six more layouts in the example project: Pause screen, Settings, Level select, Shop, Conversation and a small playable game.
- **Added:** Pause screen section in the guide.
- **Fixed:** Holding a direction did not keep moving focus while the time scale was 0, such as in a pause menu.
- **Fixed:** A menu stayed open when its layout was restarted.

**1.3.0.0**
- **Added:** Example project with a layout for each feature: Examples/UIForge Example.c3p.
- **Added:** Set focus, Is focused, Add object to menu and Remove object from menus let you pick an object instead of typing a UID.
- **Added:** On chosen: triggered when the player chooses an object with a gamepad or the keyboard, so menus also work with plain Sprites.
- **Added:** Simulate control: press Up, Down, Left, Right, Next, Previous, Confirm or Back from events, for on-screen buttons or your own keys.
- **Added:** Set hotkey key and Set back key use the key picker; Set hotkey gamepad button and Set gamepad buttons use a list of buttons.
- **Added:** Menu and hotkey names autocomplete.
- **Changed:** Focus groups are now called menus: Push group is Open menu, and Close menu replaces Pop group and Clear groups.
- **Changed:** Actions, conditions, expressions and properties use plainer names and descriptions. Properties are grouped.
- **Changed:** Replaced actions, conditions and expressions are hidden in the editor. Projects that use them keep working.
- **Changed:** The UIDirector Object, Gamepad Object and Touch Object properties are gone: UIForge finds these objects by itself, whatever they are named.
- **Changed:** Menus opened by events close when their layout ends.
- **Changed:** Opening the menu that already has focus no longer opens it twice.
- **Changed:** New, shorter guide.
- **Fixed:** After changing layout, screens of the previous layout stayed on the list of open menus.
- **Fixed:** Moving focus from events did not show the focus highlight after the mouse had been used.

**1.2.0.0**
- **Added:** Keyboard navigation: arrow keys and Tab/Shift+Tab move focus, and Enter/Space activate once the player has navigated with keys. New Keyboard Navigation property (on by default) turns it off.
- **Added:** Is focus highlight visible condition: true while the player navigates with a gamepad or keys, false once they use the mouse or touch.
- **Added:** Works with UIDirector 1.4+ automatically: its screens and open popups become focus groups, including Replace, Go to first screen, Close all popups, savegames and layout changes. Groups pushed with Push group stay on top.
- **Added:** Going back restores the element that was focused on the screen below; reopening a screen starts from its first element.
- **Added:** Works with Virtual Cursor 1.3+ automatically: while a cursor is switched on, the left stick, arrow keys, Enter/Space and the confirm button drive the cursor, while UIForge keeps D-pad and Tab navigation (snapping the cursor onto the focused element), Back and hotkeys.
- **Added:** Buttons on a sublayer of a screen layer join that screen's focus group (ButtonKit with a blank focus group).
- **Added:** ButtonKit's Set nav neighbour now overrides spatial and ordered navigation.
- **Added:** Shared UI hub that UIDirector, ButtonKit and Virtual Cursor use to find each other with no event wiring.
- **Changed:** Mouse and touch input-mode switching now uses runtime pointer events. The Touch Object property is no longer used.
- **Changed:** Elements with the same focus order are ordered top-to-bottom, then left-to-right, instead of by UID.
- **Changed:** Holding a direction now fires On navigated for every repeated move.
- **Changed:** With UIDirector 1.4+, Back closes the top popup first, then goes back one screen, and never closes the root screen (On back requested still fires). Older UIDirector versions keep the previous behaviour.
- **Changed:** With UIDirector 1.4+, setting a layer's state to focused no longer pushes a focus group; use Push group for that.
- **Changed:** Direction can also be "next" or "previous" after Tab / Shift+Tab.
- **Fixed:** Focus, activation, interactivity checks and nav neighbours never reached ButtonKit (or any behavior) in a real project.
- **Fixed:** UIForge threw an error as soon as a focus group had elements.
- **Fixed:** On navigated never fired.
- **Fixed:** Moving the mouse or touching the screen never switched the input mode.
- **Fixed:** Holding the D-pad or an arrow key never repeated.
- **Fixed:** Key taps shorter than one frame were missed.
- **Fixed:** A hotkey bound to the gamepad confirm button never fired.
- **Fixed:** After going back in UIDirector, focus stayed on the closed screen and nothing could be selected.
- **Fixed:** Popups never received focus.

**1.1.0.1**

**1.1.0.0**

**1.0.1.0**

**1.0.0.1**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
