# UIForge Guide

UIForge lets players use your menus with a gamepad, keyboard, mouse or touch, without you writing separate events for each one. It remembers which object the player is on, moves to the next one when they press a direction, and chooses it when they press Enter, Space or gamepad A. You open a menu with one action, and get gamepad and keyboard support, pop-ups that keep focus inside, a back button, hotkeys and button hints that change with the player's device.

UIForge does not draw anything, and it does not show or hide layers. Your events do that, or UIDirector does it for you.

**See it working:** open `Examples/UIForge Example.c3p`. Install UIForge, UIDirector, ButtonKit and Virtual Cursor first. Each layout has its own short event sheet, so you can copy the part you need.

## Table of Contents

1. [Scenarios Where This Addon Excels](#1-scenarios-where-this-addon-excels)
2. [Core Concepts](#2-core-concepts)
3. [Project Setup](#3-project-setup)
4. [Plugin Properties](#4-plugin-properties)
5. [Moving Focus](#5-moving-focus)
6. [Choosing an Object](#6-choosing-an-object)
7. [Menus and Pop-ups](#7-menus-and-pop-ups)
8. [Going Back](#8-going-back)
9. [Hotkeys](#9-hotkeys)
10. [Highlights and Button Hints](#10-highlights-and-button-hints)
11. [Using Your Own Sprites](#11-using-your-own-sprites)
12. [Working with UIDirector, ButtonKit and Virtual Cursor](#12-working-with-uidirector-buttonkit-and-virtual-cursor)
13. [Actions Reference](#13-actions-reference)
14. [Conditions Reference](#14-conditions-reference)
15. [Expressions Reference](#15-expressions-reference)
16. [Triggers Reference](#16-triggers-reference)
17. [System Use Cases](#17-system-use-cases)
18. [Game Use Cases](#18-game-use-cases)
19. [C3 Debugger](#19-c3-debugger)
20. [Scripting](#20-scripting)
21. [Saving and Loading](#21-saving-and-loading)
22. [Tips and Common Mistakes](#22-tips-and-common-mistakes)
23. [Troubleshooting](#23-troubleshooting)
24. [Coming from an Earlier Version](#24-coming-from-an-earlier-version)

---

## 1. Scenarios Where This Addon Excels

- **A menu that works on every device.** The same Play, Settings and Quit buttons work with a mouse, a finger, arrow keys or a gamepad.
- **Pop-ups that keep the player inside.** When a pause screen or an "Are you sure?" box opens, the arrow keys and D-pad only reach its buttons. When it closes, the player is back on the button they came from.
- **Grids of things to pick.** Inventories, shops, level maps and character screens, where a direction should go to the nearest object that way.
- **Shortcuts with both a key and a gamepad button.** One named hotkey opens the map with M or Y, and can be limited to one menu.
- **Hints that match the player's device.** Show "Press A" to a gamepad player and "Press Enter" to a keyboard player, and swap them the moment the player changes.
- **Menus made of plain Sprites.** Cards, tiles and battle targets can be part of a menu without any button behavior.
- **A complete UI with the sister addons.** UIDirector opens the screens, ButtonKit makes the buttons, Virtual Cursor adds a pointer for gamepads, and UIForge follows all three by itself.

---

## 2. Core Concepts

### The problem this addon solves

Construct has Keyboard, Mouse, Touch and Gamepad objects, but none of them know about your menus. To support a gamepad by hand, you need a variable for the selected button, events for every direction, a rule for what is next to what, a repeat timer for held directions, a way to stop a pop-up's input reaching the menu below, and all of it again for the keyboard.

UIForge does that work. This is a complete menu:

```
Event: System: On start of layout
  Action: UIForge: Open menu -> "Menu"

Event: PlayButton: On clicked
  Action: System: Go to layout -> "Level 1"
```

### Key design decisions

- **UIForge only handles input.** It never shows, hides or moves your objects. You show a layer, then tell UIForge to open its menu.
- **There is one UIForge for the whole project.** Hotkeys and settings you change stay when the layout changes, so set them once.
- **A menu is named after its layer.** Buttons on the layer `Pause` belong to the menu `"Pause"`. You can choose another name if you need to.
- **Menus stack.** Opening a menu puts it on top of the one before. Only the top one gets input. Closing it returns to the one below.
- **Only usable objects can be focused.** An object on an invisible or non-interactive layer is skipped, and so is a disabled ButtonKit button.
- **UIForge ignores the time scale.** A pause menu works while the game is stopped at time scale 0.

### Key concepts at a glance

| Term | What it means |
|---|---|
| **Focus** | The one object that Enter, Space or gamepad A will choose |
| **Menu** | A group of objects the player can move between |
| **Current menu** | The menu on top, which is the only one that gets input |
| **Choose** | Press the focused object, like a click |
| **Hotkey** | A named shortcut with a key, a gamepad button or both |
| **Input** | What the player used last: mouse or keyboard, gamepad, or touch |

---

## 3. Project Setup

### Step 1: Install and add the objects

Install the UIForge addon, then add these objects to your project:

- **UIForge**
- **Keyboard**, so UIForge can read keys
- **Gamepad**, so UIForge can read gamepads

UIForge finds them by itself. You don't need any Keyboard or Gamepad events.

### Step 2: Make a menu layer

Put your buttons on a layer called `Menu`, and give each one the **ButtonKit** behavior.

```
Layout
  Menu          <- PlayButton, SettingsButton, QuitButton
  Background
```

No ButtonKit? Any object works. See [Using Your Own Sprites](#11-using-your-own-sprites).

### Step 3: Open the menu

```
Event: System: On start of layout
  Action: UIForge: Open menu -> "Menu"
  // the same name as the layer the buttons are on
```

### Step 4: React to the buttons

```
Event: PlayButton: On clicked
  Action: System: Go to layout -> "Level 1"

Event: SettingsButton: On clicked
  Action: System: Go to layout -> "Settings"
```

ButtonKit's **On clicked** runs for the mouse, touch, keyboard and gamepad, so this is all you need.

### Step 5: Try it

Preview the project and press the arrow keys, then Enter. Plug in a gamepad and use the D-pad and A. A browser only reports a gamepad after the player has pressed a button on it.

### Default controls

| | Keyboard | Gamepad |
|---|---|---|
| Move focus | Arrow keys, Tab, Shift+Tab | D-pad, left stick |
| Choose | Enter, Space | A |
| Go back | Escape | B |

---

## 4. Plugin Properties

| Property | Type | Default | Description |
|---|---|---|---|
| Move focus to | Combo | Nearest object | **Nearest object** goes to the closest one in the pressed direction. **In order** goes to the next or previous one, from top to bottom. |
| Wrap around | Check | On | Moving past the last object goes back to the first. |
| Focus first object | Check | On | Focus the first object when a menu opens. |
| Keyboard | Check | On | Arrow keys and Tab move focus, Enter and Space choose. Needs the Keyboard object. Escape goes back even when this is off. |
| Gamepad | Check | On | The D-pad and left stick move focus, A chooses and B goes back. Needs the Gamepad object. |
| Touch | Check | On | Notice when the player uses touch, for **Is using input** and **On input changed**. |
| Follow UIDirector | Check | On | Open and close menus by itself when UIDirector opens and closes screens and pop-ups. Does nothing without UIDirector. |
| Layers are menus | Check | On | Objects belong to the menu named after their layer, unless you give them another menu name. |
| Debug mode | Check | Off | Write what UIForge does to the browser console. |
| Enabled | Check | On | Read input from the start. Change it later with **Set enabled**. |

---

## 5. Moving Focus

**Focus** is the object the player is on. It moves when they press a direction, and it stays inside the current menu.

### Nearest object or in order

Choose with the **Move focus to** property:

- **Nearest object** suits grids, maps and free layouts. Pressing Right goes to the closest object on the right, and prefers ones that are straight ahead.
- **In order** suits simple lists. Down and Right go to the next object, Up and Left go to the previous one.

Tab and Shift+Tab always go in order, whichever you choose. The order is top to bottom, then left to right.

### React when focus moves

```
Event: UIForge: On focus moved
  Action: Audio: Play "tick"
  // only when the player moves, so it stays quiet when a menu opens

Event: UIForge: On focus changed
  Condition: ShopItem: Pick by unique ID UIForge.FocusedUID
  Action: InfoText: Set text -> ShopItem.description
  // every change, including when the menu opens
```

### Set focus yourself

```
Event: System: On start of layout
  Action: UIForge: Open menu -> "Menu"
  Action: UIForge: Set focus -> ContinueButton
  // after Open menu, because opening a menu focuses its first object
```

If the object has several instances, pick one first. **Clear focus** leaves nothing focused, and the next direction focuses the first object again.

### Change how it feels

```
Event: System: On start of layout
  Action: UIForge: Set focus movement (advanced) -> 300, 80, 0.25, 2
  // start repeating after 300 ms, then every 80 ms; ignore small stick movements
```

| Value | Default | What it does |
|---|---|---|
| Repeat after | 400 ms | How long to hold a direction before focus keeps moving |
| Repeat every | 120 ms | Time between moves while the direction is held |
| Stick dead zone | 0.15 | How far the stick must move to count. The Gamepad object's own dead zone is used if it is larger. |
| Straight-line preference | 2 | Higher prefers objects straight ahead. Lower also reaches diagonal ones. |

### Good to know

- With **Wrap around** on, a direction with nothing that way goes to the next or previous object instead. In a vertical list, that means Right moves down one. Turn **Wrap around** off if Left and Right should do nothing there.
- Positions come from each object's origin. Give the objects in a menu similar origins, such as the center.

---

## 6. Choosing an Object

The player chooses the focused object with Enter, Space or gamepad A.

### ButtonKit buttons

Use ButtonKit's **On clicked**. It covers every input:

```
Event: BuyButton: On clicked
  Action: System: Subtract 10 from Coins
```

### Any other object

Use **On chosen**, and pick the instance:

```
Event: UIForge: On Card chosen
  Condition: Card: Pick by unique ID UIForge.FocusedUID
  Action: Card: Set animation -> "Flipped"
```

**On chosen** is for the gamepad, the keyboard and **Simulate control**. It does not run for a mouse click or a tap.

### Why Enter sometimes does nothing

Enter and Space only choose after the player has moved focus with the keyboard. Many games use Space to jump, and without this rule a jump could press a button. Moving the mouse or touching the screen resets it.

The gamepad's A button has no such rule. It works as soon as something is focused.

### Changing menu when a Sprite is chosen

**On chosen** can open or close a menu:

```
Event: UIForge: On Command chosen
  Condition: Command: Pick by unique ID UIForge.FocusedUID
  Action: UIForge: Open menu -> "Targets"

Event: UIForge: On Enemy chosen
  Condition: Enemy: Pick by unique ID UIForge.FocusedUID
  Action: Enemy: Subtract 10 from health
  // needs a press of its own, although the first event already moved focus to an enemy
```

One press chooses one object. In **On chosen**, `UIForge.FocusedUID` is the chosen object, even after an action there has moved focus.

---

## 7. Menus and Pop-ups

A **menu** is a group of objects. Its name is the name of the layer they are on.

### Open and close

Show the layer first, then open its menu:

```
Event: OptionsButton: On clicked
  Action: System: Set layer "Options" visible
  Action: UIForge: Open menu -> "Options"

Event: CloseButton: On clicked
  Action: System: Set layer "Options" invisible
  Action: UIForge: Close menu -> current menu
  // focus returns to OptionsButton
```

### Block clicks to the menu below

UIForge keeps the gamepad and keyboard inside the pop-up. The mouse and touch can still click through to the layer below, unless you make it non-interactive:

```
Event: OptionsButton: On clicked
  Action: System: Set layer "Options" visible
  Action: System: Set layer "Menu" non-interactive
  Action: UIForge: Open menu -> "Options"

Event: CloseButton: On clicked
  Action: System: Set layer "Options" invisible
  Action: System: Set layer "Menu" interactive
  Action: UIForge: Close menu -> current menu
  // "Menu" must be interactive before Close menu, or its button can't be focused
```

### Is a menu open?

```
Event: UIForge: (inverted) No menu is open
  Action: Player: Set 8Direction ignoring input

Event: System: Else
  Action: Player: Set 8Direction not ignoring input
```

### Good to know

- Opening the menu that is already current changes nothing.
- A menu closes by itself when its layout ends or restarts. **On menu changed** does not run for that. A menu with a global object in it stays open.
- Layers keep their visibility when a layout restarts. Hide your pop-up layers in **On start of layout**.
- Buttons on a sub-layer belong to the parent layer's menu too. Buttons on `Options > Audio` are part of the menu `"Options"`.

---

## 8. Going Back

**On back pressed** runs when the player presses Escape or gamepad B. You decide what it does:

```
Event: UIForge: On back pressed
  Condition: UIForge: "Options" is the current menu
  Action: System: Set layer "Options" invisible
  Action: UIForge: Close menu -> current menu
```

It also runs when no menu is open, so one button can both pause and continue.

### Several menus: use Else

Closing a menu makes the one below current at once. If each menu has its own **On back pressed** event, one press can close two of them. Put them in one event with **Else**:

```
Event: UIForge: On back pressed
  Condition: UIForge: "Options" is the current menu
    Action: System: Set layer "Options" invisible
    Action: UIForge: Close menu -> current menu
  Condition: System: Else
  Condition: UIForge: "Pause" is the current menu
    Action: System: Set layer "Pause" invisible
    Action: System: Set time scale -> 1
    Action: UIForge: Close menu -> current menu
```

### Change the buttons

```
Event: System: On start of layout
  Action: UIForge: Set gamepad buttons -> Confirm: B, Back: A
  Action: UIForge: Set back key -> Backspace
```

In a browser, Escape also leaves full screen, and a game can't prevent that. If your web game runs in full screen, give the player another key for pausing.

### With UIDirector

UIDirector goes back by itself after **On back pressed**. Use **Cancel back** to do something else:

```
Event: UIForge: On back pressed
  Condition: UIForge: "Editor" is the current menu
  Condition: System: UnsavedChanges = 1
  Action: UIForge: Cancel back
  Action: UIDirector: Show popup "SaveFirst" for 0 seconds
```

---

## 9. Hotkeys

A **hotkey** is a named shortcut. Give it a key, a gamepad button or both, then react to its name:

```
Event: System: On start of layout
  Action: UIForge: Set hotkey key -> "map", M, menu ""
  Action: UIForge: Set hotkey gamepad button -> "map", Y, menu ""

Event: UIForge: On hotkey "map" pressed
  Action: System: Toggle layer "Map" visible
```

### Only in one menu

Fill in **Only in menu** to make a hotkey work in one menu:

```
Event: System: On start of layout
  Action: UIForge: Set hotkey key -> "delete", Delete, menu "Saves"
  Action: UIForge: Set hotkey gamepad button -> "delete", X, menu "Saves"
```

### Good to know

- The menu belongs to the hotkey, not to the key. Use the same menu in both actions, because the last one counts.
- Leave the name empty in **On hotkey pressed** to react to all of them, and read `UIForge.HotkeyID` to see which.
- A hotkey does not replace the normal controls. A hotkey on A also chooses the focused object.
- The D-pad is not in the button list. Use the Gamepad object's **On button pressed** for those.
- Hotkeys do nothing while UIForge is turned off with **Set enabled**.

---

## 10. Highlights and Button Hints

### Show where focus is

ButtonKit's Focused look appears and disappears by itself. For your own highlight, use **Is focus visible**. It is true while the player uses a gamepad or keys, and false after they use the mouse or touch:

```
Event: UIForge: Focus is visible
Condition: Card: Pick by unique ID UIForge.FocusedUID
  Action: Selector: Set visible
  Action: Selector: Set position to Card

Event: System: Else
  Action: Selector: Set invisible
```

### Show the right button

**On input changed** runs when the player picks up another device:

```
Event: UIForge: On input changed
  Condition: UIForge: Player is using Gamepad
    Action: HintText: Set text -> "A: Choose   B: Back"
  Condition: System: Else
  Condition: UIForge: Player is using Touch
    Action: HintText: Set text -> "Tap to choose"
  Condition: System: Else
    Action: HintText: Set text -> "Enter: Choose   Esc: Back"
```

### Good to know

- The keyboard and mouse count as one input. To show something only while the player uses the arrow keys, combine **Player is using Mouse/Keyboard** with **Focus is visible**.
- The input is Mouse/Keyboard until the player does something else. Set your hints in **On start of layout** too, because **On input changed** only runs on a change.

---

## 11. Using Your Own Sprites

Any object can be in a menu. Add it, then open the menu:

```
Event: System: On start of layout
  Action: UIForge: Add object to menu -> Card, menu ""
  Action: UIForge: Open menu -> "Menu"
  // an empty menu name uses the layer the card is on
```

Add the objects before you open the menu. If the menu is already open, the first object you add gets focus, even if it isn't the first one on screen.

### Choose with every input

**On chosen** covers the gamepad and keyboard. Add an event for the mouse and touch, and send both to one function:

```
Event: UIForge: On Card chosen
  Condition: Card: Pick by unique ID UIForge.FocusedUID
  Action: Functions: Call PlayCard (Card.UID)

Event: Touch: On tapped Card
  Action: Functions: Call PlayCard (Card.UID)
  // the Touch object also reads mouse clicks if its "Use mouse input" property is on
```

### Let the mouse move focus

This keeps the mouse and gamepad on the same object, so switching between them feels natural:

```
Event: Mouse: Cursor is over Card
  Condition: UIForge: (inverted) Focus is visible
  Condition: UIForge: (inverted) Card is focused
  Action: UIForge: Set focus -> Card
```

ButtonKit buttons already do this.

### Objects you create and destroy

New objects are not in a menu until you add them. Take an object out of its menu before you destroy it, so focus moves on to the first object:

```
Event: Function UseItemCard (uid)
  Condition: ItemCard: Pick by unique ID uid
  Action: UIForge: Remove object from menus -> ItemCard
  Action: ItemCard: Destroy
```

To move focus to another object instead, use **Set focus** after **Remove object from menus**. If the **Focus first object** property is off, nothing is focused until the player presses a direction. ButtonKit buttons leave their menu by themselves when they are destroyed.

---

## 12. Working with UIDirector, ButtonKit and Virtual Cursor

The four addons find each other when the project starts. There is nothing to connect, and no names to type in. Rename the objects as you like.

| Addon | Its job |
|---|---|
| **UIDirector** | Opens and closes screens, pop-ups and tooltips, with animations |
| **ButtonKit** | Makes an object a button, with hover, pressed and focused looks |
| **Virtual Cursor** | Adds a pointer the player moves with a stick or keys |
| **UIForge** | Reads the player's input and keeps track of focus and menus |

Each one works without the others. Add only what your game needs.

### Versions

| Addon | Works by itself with UIForge from |
|---|---|
| UIDirector | 1.4.0.0 |
| ButtonKit | 1.1.0.0 |
| Virtual Cursor | 1.3.0.0 |

This guide uses the names in the newest versions. Some were different before:

| This guide | Before |
|---|---|
| UIDirector 1.4: Set up layer | Setup layer |
| UIDirector 1.4: Set up layer as HUD | Set layer state |
| UIDirector 1.4: Show popup, Hide popup | Popup (Show, Hide) |
| UIDirector 1.4: Show notification | Popup (Show timed) |
| UIDirector 1.4: Set game time scale while open | Set timescale |
| ButtonKit 1.2: On hovered or focused | On hovered, On focused |
| ButtonKit 1.2: Set menu | Set focus group, Set focus order |
| ButtonKit 1.2: Set next focus | Set nav neighbour |

### With UIDirector

Every screen and pop-up UIDirector opens becomes a menu with the same name. You don't use **Open menu** or **Close menu** for them.

```
Event: System: On start of layout
  Action: UIDirector: Set up layer "Main" as Screen
  Action: UIDirector: Set up layer "Options" as Screen
  Action: UIDirector: Set up layer "Quit" as Popup
  Action: UIDirector: Go to screen "Main"

Event: OptionsButton: On clicked
  Action: UIDirector: Go to screen "Options"

Event: QuitButton: On clicked
  Action: UIDirector: Show popup "Quit" for 0 seconds
  // 0 = stay open until hidden
```

| When | UIForge does this |
|---|---|
| A screen or pop-up opens | Focuses its first object, when it is ready |
| The player presses back | Closes the top pop-up. If there is none, goes back one screen. The first screen never closes. |
| A screen or pop-up closes | Gives focus back to the object it came from |
| A notification, or a pop-up shown for a set time, appears | Nothing, so the player isn't interrupted |

**Good to know**

- Don't use **Close menu** on a UIDirector screen, and avoid **Close all menus**. UIDirector would still have the screen open. Use its own **Go back** and **Hide popup**.
- You can open your own menu on top of a UIDirector screen. Use **Cancel back** in **On back pressed** while it is open, or UIDirector goes back as well.

```
Event: UIForge: On back pressed
  Condition: UIForge: "ColorPicker" is the current menu
  Action: UIForge: Cancel back
  Action: System: Set layer "ColorPicker" invisible
  Action: UIForge: Close menu -> current menu
```

### With ButtonKit

ButtonKit buttons join the menu named after their layer when they are created. That includes buttons you create while the game runs.

```
Event: System: On start of layout
  Action: UIForge: Open menu -> "Menu"

Event: Button: On clicked
  Condition: Button: action = "play"
  Action: System: Go to layout -> "Level 1"
```

| ButtonKit | With UIForge |
|---|---|
| On clicked | Also runs for Enter, Space and gamepad A |
| Focused look | Shows only while the player uses a gamepad or keys |
| Set enabled: off | The button is skipped when focus moves |
| Hover with the mouse | Moves focus to that button, so the gamepad continues from there |
| Set next focus | Chooses the button in one direction, instead of the nearest one |
| Set menu | Puts a button in a menu that isn't named after its layer |

Use **Set next focus** when the nearest button isn't the one you want:

```
Event: System: On start of layout
  Action: PlayButton: Set next focus -> Up, ProfileButton
  Action: ProfileButton: Set next focus -> Down, PlayButton
  // set both ways, because each button only knows its own directions
```

### With Virtual Cursor

While a cursor is enabled, it takes over pointing and clicking. UIForge keeps the rest:

| Input | Cursor enabled | Cursor disabled |
|---|---|---|
| Left stick, arrow keys | Move the cursor | Move focus |
| Enter, Space, gamepad A | Click with the cursor | Choose the focused object |
| D-pad, Tab | Move focus, and take the cursor along | Move focus |
| Escape, gamepad B | Go back | Go back |
| Hotkeys | Work | Work |

Set the cursor's **Controls** property to one that also presses its button, such as **Arrow keys + Gamepad**. The default, **Arrow keys (move only)**, does not click, and UIForge leaves Enter and A to the cursor.

Turn the cursor on only where it helps:

```
Event: UIForge: On menu changed
  Condition: UIForge: "WorldMap" is the current menu
    Action: Cursor: Set VirtualCursor enabled
    Action: Cursor: Set visible
  Condition: System: Else
    Action: Cursor: Set VirtualCursor disabled
    Action: Cursor: Set invisible
  // a pointer on the map, normal button movement everywhere else
```

### All four together

```
Layout
  UI
    Quit        <- YesButton, NoButton (ButtonKit)
    Map         <- pins (ButtonKit), Cursor (Virtual Cursor)
    Main        <- PlayButton, MapButton, QuitButton (ButtonKit)
  Background
```

```
Event: System: On start of layout
  Action: UIDirector: Set up layer "Main" as Screen
  Action: UIDirector: Set up layer "Map" as Screen
  Action: UIDirector: Set up layer "Quit" as Popup
  Action: Cursor: Set VirtualCursor disabled
  Action: UIDirector: Go to screen "Main"

Event: MapButton: On clicked
  Action: UIDirector: Go to screen "Map"

Event: QuitButton: On clicked
  Action: UIDirector: Show popup "Quit" for 0 seconds

Event: UIForge: On menu changed
  Condition: UIForge: "Map" is the current menu
    Action: Cursor: Set VirtualCursor enabled
  Condition: System: Else
    Action: Cursor: Set VirtualCursor disabled

Event: Pin: On clicked
  Action: System: Go to layout -> Pin.levelName
  // runs for the mouse, touch and the cursor
```

Back works everywhere here, with no event for it.

---

## 13. Actions Reference

### Focus

| Action | Description |
|---|---|
| Set focus | Focus an object, as if the player had moved to it. Uses the first picked instance that can be focused. |
| Clear focus | Leave nothing focused. The next direction focuses the first object again. |

### Menus

| Action | Description |
|---|---|
| Open menu | Give focus to a menu. Only its objects can be focused until it closes or another menu opens on top. |
| Close menu | Close the current menu and return to the one below, or close all of them. |
| Add object to menu | Let the player move focus to any object, such as a Sprite. The object leaves the menu it was in. |
| Remove object from menus | Stop the player from moving focus to an object. If it is focused, focus moves to the first object. |

### Hotkeys

| Action | Description |
|---|---|
| Set hotkey key | Make a keyboard key press a hotkey. Creates the hotkey if it is new. |
| Set hotkey gamepad button | Make a gamepad button press a hotkey. Creates the hotkey if it is new. |
| Remove hotkey | Remove a hotkey, with its key and gamepad button. |

### Input

| Action | Description |
|---|---|
| Simulate control | Act as if the player pressed Up, Down, Left, Right, Next, Previous, Confirm or Back once. |
| Set gamepad buttons | Choose which gamepad buttons confirm and go back. |
| Set back key | Choose which keyboard key goes back. |
| Cancel back | Use in **On back pressed** to stop UIDirector from going back. |
| Set enabled | Turn all of UIForge's input on or off. |
| Set focus movement (advanced) | Change the repeat speed, stick dead zone and how strictly focus moves in a straight line. |

---

## 14. Conditions Reference

| Condition | Description |
|---|---|
| Is focused | True if the focused object is one of the picked instances of this object. |
| Is focus visible | True while the player uses a gamepad or keys. False after they use the mouse or touch. |
| Is current menu | True if this menu is open and has focus. |
| No menu is open | True if no menu is open. Invert it to check if any menu is. |
| Is using input | True if Mouse/Keyboard, Gamepad or Touch is what the player used last. |
| Is enabled | True if UIForge is reading input. |

---

## 15. Expressions Reference

| Expression | Returns | Description |
|---|---|---|
| `FocusedUID` | Number | UID of the focused object, or -1 if nothing is focused. In **On chosen**, the chosen object. |
| `Direction` | String | The way focus last moved: `"up"`, `"down"`, `"left"`, `"right"`, or `"next"` and `"previous"` for Tab |
| `CurrentMenu` | String | Name of the menu that has focus, or `""` when no menu is open |
| `HotkeyID` | String | Name of the hotkey that was pressed, in **On hotkey pressed** |
| `InputMode` | String | What the player used last: `"mouse_keyboard"`, `"gamepad"` or `"touch"` |

---

## 16. Triggers Reference

| Trigger | Description |
|---|---|
| On focus changed | A different object is focused, or nothing is. Also runs when a menu opens. |
| On focus moved | The player moved focus with a direction or Tab. Does not run when a menu opens. |
| On chosen | The player chose the focused object with a gamepad or the keyboard. |
| On menu changed | A menu opened or closed. |
| On hotkey pressed | The player pressed the key or gamepad button of a hotkey. |
| On input changed | The player switched between mouse/keyboard, gamepad and touch. |
| On back pressed | The player pressed Escape or gamepad B, or the ones you chose. |

---

## 17. System Use Cases

Small examples of one part of UIForge at a time.

### Focus

Keeps track of the object the player is on.

**Start on the button the player will want**

**Scenario:** If there is a save, the menu starts on Continue instead of New game.

```
Event: System: On start of layout
  Action: UIForge: Open menu -> "Menu"
  Condition: System: HasSave = 1
    Action: UIForge: Set focus -> ContinueButton
```

**Describe the focused object**

**Scenario:** A line at the bottom explains the setting the player is on.

```
Event: UIForge: On focus changed
  Action: HelpText: Set text -> ""
  Condition: SettingButton: Pick by unique ID UIForge.FocusedUID
    Action: HelpText: Set text -> SettingButton.help
```

Clear the text first, because nothing may be focused.

**A different sound for each direction**

**Scenario:** The move sound is higher going up and lower going down.

```
Event: UIForge: On focus moved
  Condition: System: UIForge.Direction = "up"
    Action: Audio: Play "tickHigh"
  Condition: System: Else
    Action: Audio: Play "tickLow"
```

### Menus

Decides which objects can be focused.

**Know when any menu is open**

**Scenario:** The music gets quieter while a menu is open.

```
Event: UIForge: On menu changed
  Condition: UIForge: No menu is open
    Action: Audio: Set master volume -> 0 dB
  Condition: System: Else
    Action: Audio: Set master volume -> -10 dB
```

**One menu across two layers**

**Scenario:** Buttons on the layers `Left` and `Right` should act as one menu.

```
Event: System: On start of layout
  Action: UIForge: Add object to menu -> LeftButton, menu "Both"
  Action: UIForge: Add object to menu -> RightButton, menu "Both"
  Action: UIForge: Open menu -> "Both"
```

You can also put both layers inside one parent layer, and open a menu with the parent's name. ButtonKit buttons then need no **Add object to menu**.

### Input

Reads the player's devices.

**Move with W, A, S and D**

**Scenario:** The menu also works with the keys the player uses to walk.

```
Event: Keyboard: On W pressed
  Action: UIForge: Simulate control -> Up
Event: Keyboard: On S pressed
  Action: UIForge: Simulate control -> Down
```

One press is one move. Holding the key does not repeat.

**Ignore input for a moment**

**Scenario:** Nothing should react while the screen fades.

```
Event: FadeOut: On finished
  Action: UIForge: Set enabled -> No
  Action: System: Wait 0.5 seconds
  Action: UIForge: Set enabled -> Yes
```

This also stops back and hotkeys. A button the player still holds when you turn it back on counts as a new press.

It turns off UIForge only. ButtonKit buttons can still be clicked with the mouse or touch, so make their layer non-interactive too.

### Hotkeys

Named shortcuts.

**One event for every hotkey**

**Scenario:** Number keys select tools.

```
Event: System: On start of layout
  Action: UIForge: Set hotkey key -> "sword", 1, menu ""
  Action: UIForge: Set hotkey key -> "bow", 2, menu ""

Event: UIForge: On hotkey "" pressed
  Action: Player: Set tool -> UIForge.HotkeyID
```

**Let the player change a key**

**Scenario:** The player picks a new key for the map.

```
Event: Keyboard: On any key pressed
  Condition: System: WaitingForKey = 1
  Action: System: Set WaitingForKey -> 0
  Action: System: Set MapKey -> Keyboard.LastKeyCode
  Script: runtime.objects.UIForge.getFirstInstance().SetHotkeyKey("map", runtime.globalVars.MapKey, "");
```

**Set hotkey key** picks a fixed key, so a key the player chooses needs this one line of script.

---

## 18. Game Use Cases

Each example stands alone. They use ButtonKit buttons unless they say otherwise.

### 1. Title screen

**Scenario:** The simplest possible menu, with Play and Quit.

```
Event: System: On start of layout
  Action: UIForge: Open menu -> "Menu"

Event: PlayButton: On clicked
  Action: System: Go to layout -> "Level 1"

Event: QuitButton: On clicked
  Action: Browser: Close
```

### 2. Pause screen

**Scenario:** Escape or gamepad B pauses the game, and pressing it again continues.

```
Layout
  Pause         <- ContinueButton, QuitButton (starts invisible)
  Game
```

```
Event: System: On start of layout
  Action: System: Set time scale -> 1
  Action: System: Set layer "Pause" invisible

Event: UIForge: On back pressed
  Condition: UIForge: No menu is open
    Action: System: Set time scale -> 0
    Action: System: Set layer "Pause" visible
    Action: UIForge: Open menu -> "Pause"
  Condition: System: Else
    Action: System: Set time scale -> 1
    Action: System: Set layer "Pause" invisible
    Action: UIForge: Close menu -> current menu
```

The time scale and layer visibility stay as they were when a layout restarts, so the first event puts them back. To pause with gamepad Start, make it a hotkey and run the same events.

### 3. Options inside the pause screen

**Scenario:** Options opens on top of the pause screen, and back returns to it.

```
Event: OptionsButton: On clicked
  Action: System: Set layer "Options" visible
  Action: System: Set layer "Pause" non-interactive
  Action: UIForge: Open menu -> "Options"

Event: UIForge: On back pressed
  Condition: UIForge: "Options" is the current menu
    Action: System: Set layer "Options" invisible
    Action: System: Set layer "Pause" interactive
    Action: UIForge: Close menu -> current menu
  Condition: System: Else
  Condition: UIForge: "Pause" is the current menu
    Action: Functions: Call ContinueGame
```

Keep both in one event with **Else**. In two separate events, one press would close both menus.

### 4. Volume with left and right

**Scenario:** Up and Down move between settings, and Left and Right change the one the player is on.

```
Event: System: On start of layout
  Action: UIForge: Set hotkey key -> "less", Left arrow, menu "Settings"
  Action: UIForge: Set hotkey key -> "more", Right arrow, menu "Settings"
  Action: UIForge: Set hotkey gamepad button -> "less", Left shoulder button, menu "Settings"
  Action: UIForge: Set hotkey gamepad button -> "more", Right shoulder button, menu "Settings"
  Action: UIForge: Open menu -> "Settings"

Event: UIForge: On hotkey "less" pressed
  Condition: UIForge: VolumeRow is focused
  Action: System: Set Volume -> max(0, Volume - 10)

Event: UIForge: On hotkey "more" pressed
  Condition: UIForge: VolumeRow is focused
  Action: System: Set Volume -> min(100, Volume + 10)
```

Turn the **Wrap around** property off, and line the rows up below each other. With it on, Left and Right would also move to the previous or next row.

### 5. Level select with locked levels

**Scenario:** The player can only move to levels they have unlocked.

```
Event: System: On start of layout
  Action: LevelButton: Set enabled -> No
  Condition: LevelButton: number <= UnlockedLevels
    Action: LevelButton: Set enabled -> Yes
  Action: UIForge: Open menu -> "Levels"

Event: LevelButton: On clicked
  Action: System: Go to layout by name -> "Level " & LevelButton.number
```

A disabled ButtonKit button is skipped when focus moves, and shows its Disabled look.

### 6. Shop

**Scenario:** The panel shows the item the player is on, and buying checks the price.

```
Event: UIForge: On focus changed
  Condition: ShopItem: Pick by unique ID UIForge.FocusedUID
  Action: NameText: Set text -> ShopItem.itemName
  Action: PriceText: Set text -> ShopItem.price & " coins"

Event: ShopItem: On clicked
  Condition: System: Coins >= ShopItem.price
    Action: System: Subtract ShopItem.price from Coins
    Action: Audio: Play "buy"
  Condition: System: Else
    Action: Audio: Play "error"
```

On touch there is no hover, so the panel shows the item the player last moved to. If you need it there, update the panel in **On clicked** as well.

### 7. Inventory grid with Sprites

**Scenario:** Slots are plain Sprites, and a frame shows the one the player is on.

```
Event: System: On start of layout
  Action: UIForge: Add object to menu -> Slot, menu "Inventory"
  // before opening, so the top left slot gets focus

Event: UIForge: On hotkey "inventory" pressed
  Condition: UIForge: No menu is open
  Action: System: Set layer "Inventory" visible
  Action: UIForge: Open menu -> "Inventory"

Event: UIForge: On focus changed
  Condition: Slot: Pick by unique ID UIForge.FocusedUID
  Action: Frame: Set position to Slot

Event: UIForge: On Slot chosen
  Condition: Slot: Pick by unique ID UIForge.FocusedUID
  Action: Functions: Call UseItem (Slot.item)
```

### 8. Selling the last item in a list

**Scenario:** The focused item disappears, and focus must not stay on something that is gone.

```
Event: UIForge: On hotkey "sell" pressed
  Condition: ItemCard: Pick by unique ID UIForge.FocusedUID
  Action: System: Add ItemCard.price to Coins
  Action: UIForge: Remove object from menus -> ItemCard
  Action: ItemCard: Destroy
```

**Remove object from menus** moves focus to the first item. To stay close to the sold one, use **Set focus** on another card after it.

### 9. Conversation choices

**Scenario:** A conversation creates two to four answers while the game runs.

```
Event: Function ShowChoices
  Condition: System: Repeat AnswerCount times
    Action: System: Create object Choice on layer "Talk" at (200, 300 + loopindex * 60)
    Action: Choice: Set answer -> loopindex
    Action: UIForge: Add object to menu -> Choice, menu "Talk"
  Action: UIForge: Open menu -> "Talk"

Event: UIForge: On Choice chosen
  Condition: Choice: Pick by unique ID UIForge.FocusedUID
  Action: System: Set Picked -> Choice.answer
  Action: UIForge: Close menu -> current menu
  Action: Functions: Call Reply (Picked)

Event: Function Reply
  Action: UIForge: Remove object from menus -> Choice
  Action: Choice: Destroy
```

`Choice` is a Sprite here. With ButtonKit on it, leave out **Add object to menu** and use **On clicked**.

### 10. "Are you sure?" with a safe answer

**Scenario:** Deleting a save asks first, and starts on No.

```
Event: DeleteButton: On clicked
  Action: System: Set layer "Confirm" visible
  Action: System: Set layer "Saves" non-interactive
  Action: UIForge: Open menu -> "Confirm"
  Action: UIForge: Set focus -> NoButton
  // pressing A twice by accident now does nothing bad

Event: NoButton: On clicked
  Action: System: Set layer "Confirm" invisible
  Action: System: Set layer "Saves" interactive
  Action: UIForge: Close menu -> current menu
```

### 11. Save slots with a delete button

**Scenario:** A loads a slot, and X or the Delete key removes it, only on this screen.

```
Event: System: On start of layout
  Action: UIForge: Set hotkey key -> "deleteSlot", Delete, menu "Saves"
  Action: UIForge: Set hotkey gamepad button -> "deleteSlot", X, menu "Saves"
  Action: UIForge: Open menu -> "Saves"

Event: SlotButton: On clicked
  Action: System: Load game from slot SlotButton.slot

Event: UIForge: On hotkey "deleteSlot" pressed
  Condition: SlotButton: Pick by unique ID UIForge.FocusedUID
  Action: System: Set SlotToDelete -> SlotButton.slot
  Action: Functions: Call AskToDelete
```

While the confirm box is open, `"Saves"` is not the current menu, so the hotkey does nothing.

### 12. Tabs with the shoulder buttons

**Scenario:** LB and RB switch between Items, Skills and Quests.

```
Event: System: On start of layout
  Action: UIForge: Set hotkey gamepad button -> "nextTab", Right shoulder button, menu ""
  Action: UIForge: Set hotkey key -> "nextTab", E, menu ""
  Action: Functions: Call ShowTab (0)

Event: UIForge: On hotkey "nextTab" pressed
  Action: UIForge: Close menu -> current menu
  Action: Functions: Call ShowTab ((Tab + 1) % 3)

Event: Function ShowTab (index)
  Action: System: Set Tab -> index
  Action: System: Set layer "Items" visible if Tab = 0, else invisible
  Action: System: Set layer "Skills" visible if Tab = 1, else invisible
  Action: System: Set layer "Quests" visible if Tab = 2, else invisible
  Action: UIForge: Open menu -> tokenat("Items,Skills,Quests", Tab, ",")
```

Close the old tab before opening the next one. Otherwise the menus pile up, and the last **Close menu** goes to an old tab.

### 13. Game over screen

**Scenario:** The player is still pressing buttons when they lose, and must not restart by accident.

```
Event: Player: On destroyed
  Action: System: Set layer "GameOver" visible
  Action: System: Set layer "GameOver" non-interactive
  Action: System: Wait 0.7 seconds
  Action: System: Set layer "GameOver" interactive
  Action: UIForge: Open menu -> "GameOver"
  // until the menu opens, there is nothing to choose

Event: RestartButton: On clicked
  Action: System: Restart layout
  // the menu closes by itself
```

If you also set the time scale to 0, turn off **Use time scale** in the Wait action, or it never ends.

### 14. Battle commands and targets

**Scenario:** In a turn-based battle, the player picks Attack, then an enemy.

```
Event: System: On start of layout
  Action: UIForge: Add object to menu -> Enemy, menu "Targets"
  Action: UIForge: Open menu -> "Commands"

Event: AttackButton: On clicked
  Action: UIForge: Open menu -> "Targets"

Event: UIForge: On Enemy chosen
  Condition: Enemy: Pick by unique ID UIForge.FocusedUID
  Action: Enemy: Subtract Player.attack from health
  Action: UIForge: Close menu -> current menu

Event: UIForge: On back pressed
  Condition: UIForge: "Targets" is the current menu
  Action: UIForge: Close menu -> current menu
```

`AttackButton` is a ButtonKit button and `Enemy` is a Sprite. The press that chooses Attack does not also choose an enemy.

### 15. A hand of cards

**Scenario:** Left and Right go through the hand, and the focused card lifts up.

```
Event: UIForge: On focus changed
  Action: Card: Set Y -> 600

Event: UIForge: On focus changed
  Condition: Card: Pick by unique ID UIForge.FocusedUID
  Action: Card: Set Y -> 560

Event: UIForge: On Card chosen
  Condition: Card: Pick by unique ID UIForge.FocusedUID
  Action: Functions: Call PlayCard (Card.UID)
```

Keep **Move focus to** on Nearest object for a hand like this. In order sorts by height first, so the lifted card would count as the first one.

### 16. Name entry with a gamepad

**Scenario:** The player types their name on letter tiles on screen.

```
Event: System: On start of layout
  Action: UIForge: Add object to menu -> Letter, menu "Keyboard"
  Action: UIForge: Set hotkey gamepad button -> "erase", X, menu "Keyboard"
  Action: UIForge: Open menu -> "Keyboard"

Event: UIForge: On Letter chosen
  Condition: Letter: Pick by unique ID UIForge.FocusedUID
  Condition: System: len(PlayerName) < 8
  Action: System: Set PlayerName -> PlayerName & Letter.char

Event: UIForge: On hotkey "erase" pressed
  Action: System: Set PlayerName -> left(PlayerName, len(PlayerName) - 1)
```

### 17. Skill tree

**Scenario:** Skills are placed freely, and some are at an angle from each other.

```
Event: System: On start of layout
  Action: UIForge: Set focus movement (advanced) -> 400, 120, 0.15, 0.8
  // a lower last number reaches diagonal skills more easily
  Action: UIForge: Open menu -> "Skills"

Event: Skill: On clicked
  Condition: System: SkillPoints > 0
  Action: System: Subtract 1 from SkillPoints
  Action: Skill: Set boolean learned -> true
```

If one connection still goes to the wrong skill, fix it with ButtonKit's **Set next focus**. This setting stays when the layout changes, so set it back to 2 for your other menus.

### 18. Map that opens and closes with one button

**Scenario:** M or Y opens the map during play, and closes it again.

```
Event: System: On start of layout
  Action: UIForge: Set hotkey key -> "map", M, menu ""
  Action: UIForge: Set hotkey gamepad button -> "map", Y, menu ""

Event: UIForge: On hotkey "map" pressed
  Condition: UIForge: No menu is open
    Action: System: Set layer "Map" visible
    Action: UIForge: Open menu -> "Map"
    Action: Player: Set Platform ignoring input
  Condition: System: Else
  Condition: UIForge: "Map" is the current menu
    Action: System: Set layer "Map" invisible
    Action: UIForge: Close menu -> current menu
    Action: Player: Set Platform not ignoring input
```

Because of **No menu is open**, the map can't open on top of the pause screen.

### 19. Crafting table

**Scenario:** The player walks up to a table, presses a button, and crafts from a list.

```
Event: UIForge: On hotkey "use" pressed
  Condition: UIForge: No menu is open
  Condition: Player: Is overlapping CraftingTable
  Action: System: Set layer "Crafting" visible
  Action: UIForge: Open menu -> "Crafting"

Event: Recipe: On clicked
  Condition: System: Wood >= Recipe.wood
  Action: System: Subtract Recipe.wood from Wood
  Action: Functions: Call GiveItem (Recipe.item)

Event: UIForge: On back pressed
  Condition: UIForge: "Crafting" is the current menu
  Action: System: Set layer "Crafting" invisible
  Action: UIForge: Close menu -> current menu
```

### 20. Any player can use the menu

**Scenario:** In a local multiplayer game, the second gamepad also works in the menu.

```
Event: Gamepad: On gamepad 1 button D-pad up pressed
  Action: UIForge: Simulate control -> Up

Event: Gamepad: On gamepad 1 button D-pad down pressed
  Action: UIForge: Simulate control -> Down

Event: Gamepad: On gamepad 1 button A pressed
  Action: UIForge: Simulate control -> Confirm

Event: Gamepad: On gamepad 1 button B pressed
  Action: UIForge: Simulate control -> Back
```

UIForge reads the first gamepad, which is number 0. **Simulate control** does not change what **Is using input** says.

### 21. Swap A and B

**Scenario:** An option for players who are used to confirming with the other button.

```
Event: SwapButton: On clicked
  Action: System: Set Swapped -> 1 - Swapped
  Action: Functions: Call ApplyButtons
  Action: Local storage: Set item "swapped" to Swapped

Event: Function ApplyButtons
  Condition: System: Swapped = 1
    Action: UIForge: Set gamepad buttons -> Confirm: B, Back: A
  Condition: System: Else
    Action: UIForge: Set gamepad buttons -> Confirm: A, Back: B
```

Call `ApplyButtons` when the game starts, after reading Local storage. Remember to change your button hints too.

### 22. Hints with button pictures

**Scenario:** The pictures at the bottom match the device in the player's hands.

```
Event: System: On start of layout
  Action: Functions: Call UpdateHints

Event: UIForge: On input changed
  Action: Functions: Call UpdateHints

Event: Function UpdateHints
  Action: HintIcon: Set animation -> UIForge.InputMode
  // three animations: mouse_keyboard, gamepad and touch
```

### 23. Tile puzzle

**Scenario:** The player moves over the board itself, picks up a tile and swaps it with another.

```
Event: System: On start of layout
  Action: UIForge: Add object to menu -> Tile, menu "Board"
  Action: UIForge: Open menu -> "Board"

Event: UIForge: On Tile chosen
  Condition: System: FirstTile = -1
    Action: System: Set FirstTile -> UIForge.FocusedUID
  Condition: System: Else
    Action: Functions: Call SwapTiles (FirstTile, UIForge.FocusedUID)
    Action: System: Set FirstTile -> -1
```

Focus is useful for more than menus. Anything the player selects from a group can use it.

### 24. Cutscene

**Scenario:** A cutscene plays without reacting to the menu controls, and one button skips it.

```
Event: Function StartCutscene
  Action: UIForge: Close menu -> all menus
  Action: UIForge: Set hotkey key -> "skip", Enter, menu ""
  Action: UIForge: Set hotkey gamepad button -> "skip", A, menu ""

Event: UIForge: On hotkey "skip" pressed
  Action: Functions: Call EndCutscene

Event: Function EndCutscene
  Action: UIForge: Remove hotkey -> "skip"
  Action: System: Go to layout -> "Level 1"
```

With no menu open, there is nothing to choose. Don't use **Set enabled** here, because it also stops hotkeys.

### 25. Buttons for touch players

**Scenario:** On a phone, on-screen arrows move through a menu made for gamepads.

```
Event: Touch: On touched UpArrow
  Action: UIForge: Simulate control -> Up

Event: Touch: On touched DownArrow
  Action: UIForge: Simulate control -> Down

Event: Touch: On touched OkArrow
  Action: UIForge: Simulate control -> Confirm
```

Keep the arrows on a layer that is not a menu, so they can't be focused themselves.

### 26. Pause pop-up with UIDirector

**Scenario:** UIDirector shows the HUD and the pause pop-up, and stops the game while the pop-up is open.

```
Event: System: On start of layout
  Action: UIDirector: Set up layer "HUD" as HUD
  Action: UIDirector: Set up layer "Pause" as Popup
  Action: UIDirector: Set game time scale to 0 while "Pause" is open

Event: UIForge: On back pressed
  Condition: UIForge: No menu is open
  Action: UIForge: Cancel back
  Action: UIDirector: Show popup "Pause" for 0 seconds

Event: ContinueButton: On clicked
  Action: UIDirector: Hide popup "Pause"
```

Back closes the pause pop-up by itself. **Cancel back** is needed when it opens, or the same press would close it again. A layer set up as HUD is not a menu, so the arrow keys and A stay free for the game.

### Other game use cases

**Platformer.** Open no menu while the player runs and jumps, so the arrow keys and A belong to the game. Use **On back pressed** for the pause screen, and a level map with **Nearest object** so the player can walk from world to world with the stick.

**Top-down action.** A quick weapon menu opens with a hotkey, slows time and closes when the player chooses. UIForge ignores the time scale, so the menu stays fast while the world is slow.

**Turn-based RPG.** Commands, spells, items and targets are menus on top of each other. Back goes one step at a time, and each menu remembers where the player was while it stays open.

**Action RPG.** An inventory grid, equipment slots and a skill page share one screen, with LB and RB to change tabs. A hotkey limited to the inventory drops the focused item.

**Visual novel.** Answers appear as the story runs, and join the menu as they are created. Tab goes through them from top to bottom, and a hotkey shows the text log.

**Deck builder.** The hand, the rewards and the shop are separate menus. **On focus changed** makes the focused card larger, and **On chosen** plays it.

**Tower defense.** Building spots are Sprites in a menu, so a gamepad player can jump from spot to spot. Choosing one opens a small menu of towers on top.

**Real-time strategy.** Use Virtual Cursor for units on the map, and turn it off when the build menu opens. Number keys and shoulder buttons become hotkeys for unit groups.

**Match-3 and tile puzzles.** The board is a menu. Focus moves between tiles, the first press picks one up and the second swaps it. Holding a direction moves quickly across the board.

**Point-and-click adventure.** Virtual Cursor explores the scene, and the D-pad jumps between the things that can be used. The item bar at the bottom opens as its own menu.

**Fighting game.** A character grid where Up, Down, Left and Right go to the nearest portrait. **On focus changed** shows the large picture and stats of the fighter the player is on.

**Racing game.** Car and track selection as a row with **Wrap around**, so the last car leads back to the first. Hotkeys change the paint color without leaving the car.

**Sports game.** Team selection, tactics and substitutions as nested menus. The pause menu works while the match is stopped at time scale 0.

**Survival and crafting.** Bags, boxes and workbenches are pop-ups that open near the player. **No menu is open** decides whether the player can walk.

**Farming and life sim.** A hotbar with number keys, a shop that shows the focused seed's price, and gifts chosen from the inventory when talking to someone.

**Roguelike.** Three upgrade cards appear after each room. Create them, then wait a moment before you open the menu, so a player who is still shooting doesn't pick by accident.

**Metroidvania.** A map on one hotkey and an ability list on another. Abilities the player hasn't found are disabled buttons, so focus skips them.

**Horror.** A small inventory that does not stop the game. Keep it short with **In order** movement, so the player can use it without looking for long.

**Idle and clicker.** A long list of upgrades with **Wrap around** off, so it has a clear top and bottom. Holding Down goes through it quickly.

**Management and tycoon.** Many windows, each with its own menu name. The last opened one gets the controls, and closing it returns to the one below.

**Rhythm game.** A song list with a preview that starts in **On focus changed**. During the song no menu is open, so the note buttons can't choose anything.

**Quiz and trivia.** Four answers in a two-by-two grid, with the number keys 1 to 4 as hotkeys for a direct answer. Give the hotkeys the quiz menu's name, so they only work there.

**Board and chess games.** Pieces that can move are added to a menu, and the others are removed. After picking a piece, its possible squares become the next menu.

**Educational games for children.** Large buttons, a slower repeat with **Set focus movement**, and a spoken name in **On focus changed** for children who can't read yet.

**Party and local multiplayer.** Every gamepad can use the lobby through **Simulate control**. On-screen hints change if someone picks up the mouse.

**Stealth.** A gadget menu with hotkeys for the favorites. The world slows down while it is open, and back closes it without using anything.

---

## 19. C3 Debugger

Choose **Debug layout** in the preview menu, next to the Preview button, and click **UIForge** in the list of objects.

| Field | What it means |
|---|---|
| inputMode | What the player used last: `mouse_keyboard`, `gamepad` or `touch` |
| focusedUID | UID of the focused object, or -1 |
| activeGroup | Name of the current menu, or empty |
| groupDepth | How many menus are open |
| enabled | Whether UIForge reads input |
| followingUIDirector | Whether the **Follow UIDirector** property is on |
| navVisible | Whether the focus highlight should show |

To see things as they happen, turn on the **Debug mode** property and open the browser console with F12:

```
[UIForge] group push: Menu -> Pause
[UIForge] focus changed: prev=3 next=12
[UIForge] input mode: mouse_keyboard -> gamepad
```

Turn it off before you publish the game.

---

## 20. Scripting

### Get UIForge

```js
const ui = runtime.objects.UIForge.getFirstInstance();
```

`UIForge` is the object's name in your project. If you rename the object, use the new name.

### Call actions

Every action can be called as a method and does the same as in the event sheet. Three have a different name in scripts:

| In the event sheet | In a script |
|---|---|
| Open menu | `PushGroup` |
| Set focus | `SetFocusToObject` |
| Set focus movement (advanced) | `SetNavFeel` |

```js
ui.PushGroup("Menu");
ui.CloseMenu(0);                                   // 0 = current menu, 1 = all menus
ui.AddToMenu(runtime.objects.Card, "Hand");
ui.RemoveFromMenu(runtime.objects.Card);
ui.SetFocusToObject(runtime.objects.PlayButton);
ui.ClearFocus();

ui.SetHotkeyKey("map", "KeyM", "");                // key code name or number
ui.SetHotkeyButton("map", 3, "");                  // 3 = Y
ui.RemoveHotkey("map");

ui.SimulateControl(6);                             // 6 = Confirm
ui.SetGamepadButtons(0, 1);                        // confirm A, back B
ui.SetBackKey("Backspace");
ui.SetNavFeel(400, 120, 0.15, 2);
ui.SetEnabled(false);
```

List parameters are numbers, counting from 0:

| List | Numbers |
|---|---|
| Gamepad button | 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Back, 9 Start, 10 left stick button, 11 right stick button |
| Simulate control | 0 Up, 1 Down, 2 Left, 3 Right, 4 Next, 5 Previous, 6 Confirm, 7 Back |
| Input | 0 Mouse/Keyboard, 1 Gamepad, 2 Touch |

Object parameters take an object class, such as `runtime.objects.Card`. A script in an event uses the instances that event picked. A script file has nothing picked, so all instances are used. To work with one instance there, use the UID methods:

```js
const card = runtime.objects.Card.getFirstInstance();
ui.Register(card.uid, "Hand", 0);                  // UID, menu, order
ui.SetFocus(card.uid);
ui.Unregister(card.uid);
```

These are hidden in the event sheet but keep working in scripts.

### Read the state

Conditions and expressions are methods too:

```js
// Focus
ui.FocusedUID();                                   // -1 if nothing is focused
ui.Direction();
ui.IsNavVisible();                                 // Is focus visible
ui.ObjectIsFocused(runtime.objects.PlayButton);

// Menus
ui.CurrentMenu();
ui.IsGroupActive("Pause");                         // Is current menu
ui.NoGroups();                                     // No menu is open

// Input
ui.InputMode();
ui.IsInputMode(1);                                 // 1 = Gamepad
ui.IsEnabled();
```

### React to triggers

UIForge does not send its triggers to scripts, so `addEventListener` does not work on it. Use the trigger in an event sheet and call your function from there:

```
Event: UIForge: On hotkey "map" pressed
  Script: toggleMap(runtime);
```

Or compare the state every tick:

```js
let lastFocus = -1;

runtime.addEventListener("tick", () => {
  const focus = ui.FocusedUID();
  if (focus !== lastFocus) {
    lastFocus = focus;
    showDetails(runtime.getInstanceByUid(focus));  // null when nothing is focused
  }
});
```

### A complete example

A pause menu in a script file:

```js
runOnStartup((runtime) => {
  runtime.addEventListener("beforeprojectstart", () => {
    globalThis.pause = new PauseMenu(runtime);
  });
});

class PauseMenu {
  constructor(runtime) {
    this.runtime = runtime;
    this.ui = runtime.objects.UIForge.getFirstInstance();
    this.ui.SetHotkeyKey("pause", "KeyP", "");
    this.ui.SetHotkeyButton("pause", 9, "");       // Start
  }

  toggle() {
    if (this.ui.NoGroups()) {
      this.setOpen(true);
    } else if (this.ui.IsGroupActive("Pause")) {
      this.setOpen(false);
    }
  }

  setOpen(open) {
    this.runtime.layout.getLayer("Pause").isVisible = open;
    this.runtime.timeScale = open ? 0 : 1;
    if (open) {
      this.ui.PushGroup("Pause");
      this.ui.SetFocusToObject(this.runtime.objects.ContinueButton);
    } else {
      this.ui.CloseMenu(0);
    }
  }
}
```

```
Event: UIForge: On hotkey "pause" pressed
  Script: globalThis.pause.toggle();
```

---

## 21. Saving and Loading

UIForge is part of Construct's own savegames. There is nothing to add.

| Saved | Not saved |
|---|---|
| Open menus | Set gamepad buttons |
| The objects in each menu | Set back key |
| The focused object | Set focus movement |
| Hotkeys | |
| Whether UIForge is enabled | |
| What the player used last | |

Settings that are not saved keep the value they have when the game is loaded. If the player can change them, keep them in Local storage and apply them when the game starts:

```
Event: System: On start of layout
  Action: Local storage: Get item "swapped"

Event: Local storage: On item "swapped" get
  Action: System: Set Swapped -> LocalStorage.ItemValue
  Action: Functions: Call ApplyButtons
```

A game saved while the pause screen is open loads with its menu open. If the player should start in the game, close it:

```
Event: System: On load complete
  Condition: UIForge: "Pause" is the current menu
  Action: System: Set layer "Pause" invisible
  Action: System: Set time scale -> 1
  Action: UIForge: Close menu -> current menu
```

---

## 22. Tips and Common Mistakes

- **Spell the menu like the layer.** `"menu"` and `"Menu"` are different names.
- **Show the layer before Open menu.** Objects on an invisible or non-interactive layer can't be focused.
- **Add Sprites before Open menu.** Otherwise the first one you add gets focus, not the first one on screen.
- **Use Set focus after Open menu.** Opening a menu focuses its first object, or the last one the player was on.
- **Close as many menus as you open.** If you switch tabs or pages, close the old one first.
- **Use Else when several menus share On back pressed.** Separate events can close two menus with one press.
- **Take Sprites out of the menu before you destroy them.** Use Remove object from menus, so focus moves to another object.
- **Don't leave a menu open during play.** The arrow keys and A would control the menu as well as the player.
- **Let UIDirector close its own screens.** Use Close menu only for menus you opened with Open menu.

---

## 23. Troubleshooting

| Problem | What to check |
|---|---|
| Nothing is focused | Is the menu open, and spelled like the layer? Is the layer visible and interactive? |
| The keyboard or gamepad does nothing | Is the Keyboard or Gamepad object in the project? Has the player pressed a button on the gamepad yet? |
| Enter does nothing | Move focus with an arrow key or Tab first. With Virtual Cursor on, Enter belongs to the cursor. |
| The highlight does not show | It hides while the player uses the mouse or touch. For your own highlight, check **Is focus visible**. |
| Right moves down in a vertical list | Turn off **Wrap around**. |
| Focus goes to the wrong object | Check that origins are similar. Use ButtonKit's **Set next focus**, or change the straight-line preference. |
| One press of back closes two menus | Put the menus in one event, with **Else** between them. |
| The controls stop working after a while | Is **Set enabled** off, or is a menu you forgot still open? Look at `activeGroup` in the debugger. |
| Something else | Turn on **Debug mode** and look at the browser console. |

---

## 24. Coming from an Earlier Version

Your projects keep working. Some actions, conditions and expressions were replaced by simpler ones. The old ones no longer appear in the list, but events that use them run as before.

| Before | Now |
|---|---|
| Push group, Pop group, Clear groups | Open menu, Close menu |
| Register element, Unregister element | Add object to menu, Remove object from menus |
| Set focus and Is focused, with a UID | Set focus and Is focused, with an object |
| Move focus, Notify input | Simulate control |
| Add hotkey | Set hotkey key, Set hotkey gamepad button |
| Set input keys | Set gamepad buttons, Set back key |
| `ActiveGroup` | `CurrentMenu` |
| Force input mode, `GroupDepth`, `PreviousGroup`, `PreviousFocusUID`, `PreviousInputMode`, `BackSource` | Not replaced |

```
Before:
  Action: UIForge: Push group -> "Pause"

Now:
  Action: UIForge: Open menu -> "Pause"
```
