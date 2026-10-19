<img src="./src/icon.svg" width="100" /><br>
# UIForge
<i>Unified UI input router for UIDirector screens with automatic focus groups, gamepad/keyboard/mouse/touch mode switching, spatial or ordered navigation, hotkeys, and back-navigation handling.</i> <br>
### Version 1.2.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_UI-Forge/releases/download/salmanshh_uiforge-1.2.0.0.c3addon/salmanshh_uiforge-1.2.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_UI-Forge/releases) </sub> <br>

#### What's New in 1.2.0.0
- **Added:** Keyboard navigation: arrow keys and Tab/Shift+Tab move focus; Enter/Space activate after the player has navigated with keys (new Keyboard Navigation property, on by default).
- **Added:** Is focus highlight visible condition: true while navigating with a gamepad or keys, off once the mouse or touch is used.
- **Added:** Shared UI hub so ButtonKit, UIDirector and Virtual Cursor can find UIForge with no event wiring.
- **Added:** Buttons on a sublayer of a screen layer join that screen focus group automatically (ButtonKit with a blank focus group).
- **Added:** Set nav neighbour (ButtonKit) now overrides spatial/ordered navigation.
- **Added:** Follows UIDirector 1.4+ through the shared hub: screens and open popups become focus groups automatically, including Replace, Go to first screen, Close all popups, load and layout changes. Groups pushed with Push group stay on top.
- **Added:** Going back restores the element that was focused on the screen below; reopening a screen starts from its first element.
- **Added:** Works with Virtual Cursor automatically: while a cursor is switched on, the left stick, arrow keys, Enter/Space and the confirm button drive the cursor, and UIForge keeps D-pad and Tab focus navigation (snapping the cursor onto the focused element), Back and hotkeys.
- **Changed:** Input mode switching for mouse and touch now uses runtime pointer events; the Touch Object property is no longer used.
- **Changed:** Elements with equal focus order are ordered top-to-bottom, then left-to-right, instead of by UID.
- **Changed:** Held-direction repeat now fires On navigated for every repeated move.
- **Changed:** With UIDirector 1.4+, Back closes the top popup first, then goes back one screen, and never closes the root screen (On back requested still fires). Older UIDirector versions keep the previous behaviour.
- **Changed:** With UIDirector 1.4+, setting a layer state to focused no longer pushes a focus group; use Push group for that.
- **Fixed:** UIForge threw an error as soon as a focus group had elements (wrong runtime method name).
- **Fixed:** On navigated never fired.
- **Fixed:** Moving the mouse or touching the screen never switched the input mode.
- **Fixed:** Holding the D-pad or an arrow key never repeated.
- **Fixed:** A hotkey bound to the gamepad confirm button never fired.
- **Fixed:** After going back in UIDirector, focus stayed on the closed screen and nothing could be selected.
- **Fixed:** Popups never received focus.
- **Fixed:** Focus, activation, interactivity checks and nav neighbours never reached ButtonKit (or any behavior) in a real project, because the runtime defines behaviors as non-enumerable properties.
- **Fixed:** Key taps shorter than one frame (key down and up between two ticks) were missed; key presses now also come from runtime keydown events.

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

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Navigation | Spatial chooses the nearest element in the pressed direction. Ordered follows focus order. | combo |
| Wrap Around | Focus wraps from the last element back to the first. | check |
| Focus First Automatically | Focus the first element when a screen (focus group) opens. | check |
| Follow UIDirector | Push/pop focus groups to match UIDirector's active screen. | check |
| Group By Layer | Behaviors registered with a blank focus group use their C3 layer name. | check |
| Poll Gamepad | Read the Gamepad object each tick for navigation, confirm, and back. | check |
| Poll Touch | Switch to touch input mode when the screen is touched (uses pointer events). | check |
| UIDirector Object | Optional fallback object name for UIDirector. UIForge auto-detects UIDirector by its addon id, so renaming the object no longer breaks the link — leave this at the default unless auto-detection ever fails. | text |
| Gamepad Object | Runtime object name for the C3 Gamepad object. Change only if you renamed it. | text |
| Touch Object | No longer used: touch is detected from pointer events, so renaming the Touch object is safe. Kept for compatibility. | text |
| Debug Mode | Expose UIForge state ($inputMode, $focusedUID, ...) in the C3 debugger and log routing events. | check |
| Enabled | When off, UIForge stops routing input. Toggle live with Set enabled. | check |
| Keyboard Navigation | Arrow keys and Tab/Shift+Tab move focus; Enter/Space activate while the focus highlight is showing. Turn off if your game uses these keys while a screen is active. | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Clear focus | Clear the currently focused element. |  |
| Move focus | Move focus one step in the given direction using the current navigation mode. | Direction             *(combo)* <br> |
| Set enabled | Turn UIForge input routing on or off at runtime. | Enabled             *(boolean)* <br> |
| Set focus | Set the focused element by UID. | UID             *(number)* <br> |
| Clear groups | Remove every focus group from the stack and clear focus. |  |
| Pop group | Pop the active focus group and restore the one below it. |  |
| Push group | Push a focus group onto the stack and make it the active group. | Group             *(string)* <br> |
| Register element | Register an object UID as focusable. Only needed for objects without a UIForge-aware behavior. Blank group uses the object's layer name. | UID             *(number)* <br>Group             *(string)* <br>Order             *(number)* <br> |
| Unregister element | Remove an object UID from every focus group. | UID             *(number)* <br> |
| Add hotkey | Register a hotkey bound to a keyboard key and/or gamepad button. Blank group = global. | Hotkey ID             *(string)* <br>Key             *(string)* <br>Gamepad button             *(string)* <br>Group             *(string)* <br> |
| Remove hotkey | Remove a previously added hotkey by its ID. | Hotkey ID             *(string)* <br> |
| Cancel back | Call inside On back requested to stop UIForge from delegating back to UIDirector. |  |
| Force input mode | Force the active input mode regardless of detected device activity. | Mode             *(combo)* <br> |
| Notify input | Manually feed input when the matching auto-poll is off. Gamepad button: name = button, value > 0.5 = pressed. Analog: name = x or y, value = axis. Touch: name = start/end (or value > 0 = active). | Source             *(combo)* <br>Name             *(string)* <br>Value             *(number)* <br> |
| Set input keys | Set the gamepad confirm button, gamepad back button, and keyboard back key. | Confirm button             *(string)* <br>Back button             *(string)* <br>Back key             *(string)* <br> |
| Set nav feel | Tune navigation timing and spatial bias: hold-repeat delay/rate, analog deadzone, and the perpendicular penalty used by spatial navigation. | Repeat delay (ms)             *(number)* <br>Repeat rate (ms)             *(number)* <br>Deadzone             *(number)* <br>Spatial bias             *(number)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is enabled | True while UIForge is routing input. |  |
| Is focused | True when the given element holds focus. | UID *(number)* <br> |
| Is focus highlight visible | True while the player navigates with a gamepad or keys, so the focused element should look highlighted. Turns off when they use the mouse or touch. |  |
| On focus changed | Triggered when focus moves to another element or is cleared. |  |
| On navigated | Triggered when a directional navigation move changes focus. |  |
| Is group active | True when the named group is on top of the focus stack. | Group *(string)* <br> |
| No groups | True when the focus group stack is empty. |  |
| On group changed | Triggered when a focus group is pushed or popped. Read ActiveGroup and PreviousGroup for details. |  |
| On hotkey pressed | Triggered when a registered hotkey fires. Leave the ID blank to match any hotkey. | Hotkey ID *(string)* <br> |
| Is input mode | True when the active input mode matches the selected one. | Mode *(combo)* <br> |
| On back requested | Triggered when back is pressed, before UIDirector is told. Call Cancel back to intercept. |  |
| On input mode changed | Triggered when the player switches between mouse/keyboard, gamepad, and touch. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| Direction | Last navigation direction ("up", "down", "left", "right", or "next"/"previous" for Tab). Valid inside On navigated. | string |  | 
| FocusedUID | Focused element's UID, or -1 when nothing is focused. | number |  | 
| PreviousFocusUID | UID that was focused before the last focus change, or -1. | number |  | 
| ActiveGroup | Name of the top focus group, or empty string when none is active. | string |  | 
| GroupDepth | Number of focus groups currently on the stack. | number |  | 
| PreviousGroup | Group that was active before the last change, or empty string. Useful inside On group changed. | string |  | 
| HotkeyID | ID of the hotkey that fired. Valid inside On hotkey pressed. | string |  | 
| BackSource | Source of the last back request ("gamepad" or "keyboard"). Valid inside On back requested. | string |  | 
| InputMode | Active input mode: "mouse_keyboard", "gamepad", or "touch". | string |  | 
| PreviousInputMode | Input mode that was active before the last switch. | string |  | 


---
## Changelog

**1.2.0.0**
- **Added:** Keyboard navigation: arrow keys and Tab/Shift+Tab move focus; Enter/Space activate after the player has navigated with keys (new Keyboard Navigation property, on by default).
- **Added:** Is focus highlight visible condition: true while navigating with a gamepad or keys, off once the mouse or touch is used.
- **Added:** Shared UI hub so ButtonKit, UIDirector and Virtual Cursor can find UIForge with no event wiring.
- **Added:** Buttons on a sublayer of a screen layer join that screen focus group automatically (ButtonKit with a blank focus group).
- **Added:** Set nav neighbour (ButtonKit) now overrides spatial/ordered navigation.
- **Added:** Follows UIDirector 1.4+ through the shared hub: screens and open popups become focus groups automatically, including Replace, Go to first screen, Close all popups, load and layout changes. Groups pushed with Push group stay on top.
- **Added:** Going back restores the element that was focused on the screen below; reopening a screen starts from its first element.
- **Added:** Works with Virtual Cursor automatically: while a cursor is switched on, the left stick, arrow keys, Enter/Space and the confirm button drive the cursor, and UIForge keeps D-pad and Tab focus navigation (snapping the cursor onto the focused element), Back and hotkeys.
- **Changed:** Input mode switching for mouse and touch now uses runtime pointer events; the Touch Object property is no longer used.
- **Changed:** Elements with equal focus order are ordered top-to-bottom, then left-to-right, instead of by UID.
- **Changed:** Held-direction repeat now fires On navigated for every repeated move.
- **Changed:** With UIDirector 1.4+, Back closes the top popup first, then goes back one screen, and never closes the root screen (On back requested still fires). Older UIDirector versions keep the previous behaviour.
- **Changed:** With UIDirector 1.4+, setting a layer state to focused no longer pushes a focus group; use Push group for that.
- **Fixed:** UIForge threw an error as soon as a focus group had elements (wrong runtime method name).
- **Fixed:** On navigated never fired.
- **Fixed:** Moving the mouse or touching the screen never switched the input mode.
- **Fixed:** Holding the D-pad or an arrow key never repeated.
- **Fixed:** A hotkey bound to the gamepad confirm button never fired.
- **Fixed:** After going back in UIDirector, focus stayed on the closed screen and nothing could be selected.
- **Fixed:** Popups never received focus.
- **Fixed:** Focus, activation, interactivity checks and nav neighbours never reached ButtonKit (or any behavior) in a real project, because the runtime defines behaviors as non-enumerable properties.
- **Fixed:** Key taps shorter than one frame (key down and up between two ticks) were missed; key presses now also come from runtime keydown events.

**1.1.0.1**

**1.1.0.0**

**1.0.1.0**

**1.0.0.1**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
