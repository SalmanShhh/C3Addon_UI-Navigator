<img src="./src/icon.svg" width="100" /><br>
# UIForge 
<i>Unified UI input router for UIDirector screens with automatic focus groups, gamepad/keyboard/mouse/touch mode switching, spatial or ordered navigation, hotkeys, and back-navigation handling.</i> <br>
### Version 1.0.1.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_UI-Forge/releases/download/salmanshh_uiforge-1.0.1.0.c3addon/salmanshh_uiforge-1.0.1.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_UI-Forge/releases) </sub> <br>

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
| Auto-Sync UIDirector | Polls UIDirector LastChangedLayer/State each tick and auto-pushes/pops focus groups. | check |
| Auto Layer Grouping | If focusGroup is blank, use the instance C3 layer name as the focus group. | check |
| Gamepad Auto-Poll | Reads gamepad input every tick for navigation, confirm, and back. | check |
| Touch Auto-Poll | Reads touch/mouse state for mode switching and hover simulation. | check |
| Confirm Button | Gamepad button name that activates the focused element. | text |
| Auto Back | On back input, fire OnBackRequested then call UIDirector._goBack() when available. | check |
| Back Button | Gamepad button name used for back navigation. | text |
| Back Key | Keyboard key used for back navigation. | text |
| Navigation Mode | Spatial chooses nearest in direction. Ordered follows focus order. | combo |
| Spatial Bias | Penalty multiplier for perpendicular offset during spatial navigation. | float |
| Auto-Focus First | Focus the lowest-order enabled element when a group is pushed. | check |
| Wrap Navigation | When no forward candidate exists, wrap to start/end. | check |
| Repeat Delay (ms) | Hold delay before gamepad analog navigation auto-repeat begins. | float |
| Repeat Rate (ms) | Time between repeated navigation moves while held. | float |
| Gamepad Deadzone | Stick input below this magnitude is ignored. | float |
| UIDirector Object | Runtime object name used to locate UIDirector. | text |
| Gamepad Object | Runtime object name for the C3 Gamepad object. | text |
| Gamepad Index | Connected gamepad index to poll. | integer |
| Touch Object | Runtime object name for the C3 Touch object. | text |
| Debug Mode | Log focus and routing events to the browser console. | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Set input bindings | Set confirm, back button, and back key bindings at runtime. | Confirm button             *(string)* <br>Back button             *(string)* <br>Back key             *(string)* <br> |
| Set nav timing | Set repeat delay, repeat rate, and gamepad deadzone at runtime. | Repeat delay             *(number)* <br>Repeat rate             *(number)* <br>Deadzone             *(number)* <br> |
| Clear stack | Clear all pushed focus groups. |  |
| Pop group | Pop the current focus group. |  |
| Push group | Push a focus group on top of the stack. | Group             *(string)* <br> |
| Register element | Register a focusable UID in a group and order. | UID             *(number)* <br>Group             *(string)* <br>Order             *(number)* <br> |
| Unregister element | Unregister a focusable UID from all groups. | UID             *(number)* <br> |
| Clear focus | Clear the currently focused element. |  |
| Move focus | Move focus in the given direction. | Direction             *(combo)* <br> |
| Set focus | Set focused element by UID. | UID             *(number)* <br> |
| Register hotkey | Register a keyboard/gamepad hotkey for a focus group. | Key             *(string)* <br>Gamepad button             *(string)* <br>Hotkey ID             *(string)* <br>Group             *(string)* <br> |
| Unregister hotkey | Unregister a hotkey by ID. | Hotkey ID             *(string)* <br> |
| Cancel back | Cancel automatic back handling inside OnBackRequested. |  |
| Force input mode | Force active input mode. | Mode             *(combo)* <br> |
| Notify analog axis | Manual override input: analog axis values. | Axis X             *(number)* <br>Axis Y             *(number)* <br> |
| Notify btn pressed | Manual override input: gamepad button pressed. | Button             *(string)* <br> |
| Notify btn released | Manual override input: gamepad button released. | Button             *(string)* <br> |
| Notify touch end | Manual override input: touch end. | Touch ID             *(number)* <br> |
| Notify touch start | Manual override input: touch start. | Touch X             *(number)* <br>Touch Y             *(number)* <br>Touch ID             *(number)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is focus group active | True when the given group is currently at top of stack. | Group *(string)* <br> |
| Is focus stack empty | True when no focus groups are pushed. |  |
| On focus group popped | Triggered after a focus group is popped. | Group *(string)* <br> |
| On focus group pushed | Triggered after a focus group is pushed. | Group *(string)* <br> |
| Is element focused | True if the given UID is currently focused. | UID *(number)* <br> |
| On focus changed | Triggered when focused UID changes or is cleared. |  |
| On navigation moved | Triggered on each successful focus navigation move. |  |
| On hotkey pressed | Triggered when a registered hotkey fires. | Hotkey ID *(string)* <br> |
| Is in input mode | True if current input mode matches. | Mode *(combo)* <br> |
| On back requested | Triggered before automatic back behavior is applied. |  |
| On input mode changed | Triggered when active input mode changes. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| ActiveGroupName | Current active focus group name, or empty string. | string |  | 
| FocusStackDepth | Current focus stack depth. | number |  | 
| PoppedGroupName | Last popped group name. | string |  | 
| FocusedUID | Current focused element UID, or -1. | number |  | 
| NavDirection | Last navigation direction: up, down, left, or right. | string |  | 
| PreviousFocusUID | Previous focused UID before the last focus change. | number |  | 
| ActiveHotkeyID | Hotkey ID that most recently triggered. | string |  | 
| BackSource | Source of the most recent back request: gamepad or keyboard. | string |  | 
| InputMode | Current input mode: mouse_keyboard, gamepad, or touch. | string |  | 
| PreviousInputMode | Previous input mode before the last change. | string |  | 


---
## Changelog

**1.0.1.0**

**1.0.0.1**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
