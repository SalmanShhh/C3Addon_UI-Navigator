# UIForge Guide

UIForge is the input-routing layer for Construct 3 UI screens. It reads the Gamepad and Touch objects each tick, tracks whether the player is on mouse/keyboard, gamepad, or touch, and moves **focus** between your interactive UI elements (ButtonKit, ScrollCraft, SliderForge) on the active screen. Confirm presses activate the focused element; back presses ask UIDirector to go back. With UIDirector in the project, setup is essentially nothing: put your interactive objects on their screen layers, leave their focus group blank, and UIForge follows UIDirector's active screen automatically. UIForge never moves or draws anything — it only routes input and focus.

## Table of Contents
1. [Core Concepts](#1-core-concepts)
2. [Project Setup](#2-project-setup)
3. [Plugin Properties](#3-plugin-properties)
4. [Focus and Navigation](#4-focus-and-navigation)
5. [Focus Groups and the Screen Stack](#5-focus-groups-and-the-screen-stack)
6. [Input Modes and Device Routing](#6-input-modes-and-device-routing)
7. [Hotkeys](#7-hotkeys)
8. [Back Navigation and Intercepts](#8-back-navigation-and-intercepts)
9. [Setup Actions: Keys, Nav Feel, and Manual Input](#9-setup-actions-keys-nav-feel-and-manual-input)
10. [UI Suite Integration](#10-ui-suite-integration)
11. [Actions Reference](#actions-reference)
12. [Conditions Reference](#conditions-reference)
13. [Expressions Reference](#expressions-reference)
14. [Triggers Reference](#triggers-reference)
15. [System Use Cases](#15-system-use-cases)
16. [Game Use Cases](#16-game-use-cases)
17. [C3 Debugger](#17-c3-debugger)
18. [Scripting (C3 Script / JavaScript)](#18-scripting-c3-script--javascript)
19. [Feature Deep-Dive: Spatial Navigation Tuning](#19-feature-deep-dive-spatial-navigation-tuning)
20. [Tips and Common Mistakes](#20-tips-and-common-mistakes)

## 1. Core Concepts

### The problem this addon solves
Without UIForge, you hand-code all of this for every screen:
- Which UI element is currently selected
- How the D-pad and analog stick move that selection
- How confirm and back behave per screen
- How screen transitions map to selectable element sets
- How input-mode hints stay in sync with the active device

UIForge centralizes that work. You describe intent through properties and a few ACE calls while **UIDirector still owns layer visibility, transitions, and history**.

### Key design decisions
- **UIForge owns element focus; UIDirector owns screens.** UIForge pushes and pops focus groups that mirror UIDirector's screen changes. It never touches layer visibility, Z-order, or interactivity.
- **Layers are focus groups.** A behavior registered with a blank focus group uses its C3 layer name. Because UIDirector screen names *are* layer names, putting a button on the "Settings" layer puts it in the "Settings" focus group — zero configuration.
- **Auto or manual, never half-and-half.** With polling on (default) UIForge reads Gamepad/Touch itself. The **Notify input** action exists for manual feeding when polling is off — don't do both or input doubles up.
- **Compatibility is rename-proof.** UIForge finds focusable behaviors by their duck-typed methods (`_setFocused`, `_activate`, `_isInteractive`), never by plugin ID, and finds UIDirector by a configurable object name. Renaming any addon never breaks navigation.
- **Back goes through UIDirector's public surface.** On back input UIForge fires `On back requested`; if not cancelled it invokes UIDirector's *Return to previous screen* / *Go back* action (guarded by `CanGoBack`), never a private method.

### Key concepts at a glance
| Concept | Meaning | Why it matters |
|---|---|---|
| **Focus** | The single element that confirm/navigation acts on | One source of truth for "what's selected" |
| **Focus group** | A named set of focusable UIDs (usually a screen/layer) | Each screen gets independent navigation |
| **Focus stack** | Push/pop list of active groups | Supports nested screens and popups |
| **Input mode** | `mouse_keyboard`, `gamepad`, or `touch` | Drives per-device hints and glyphs |
| **Navigation mode** | `spatial` or `ordered` | Controls how the next focus target is chosen |
| **Back request** | Routed back event before delegation | Lets you intercept and override default back |
| **Enabled** | Master switch for input routing | Freeze focus/navigation without removing UIForge |

### Scenarios where this addon excels
- **Layer-driven menu systems:** You already use UIDirector to show/hide screens by layer and want focus to follow those transitions automatically.
- **Controller-first game UI:** You need D-pad and analog navigation across buttons, sliders, and scroll views without per-screen logic.
- **Hybrid input games:** You support keyboard, mouse, gamepad, and touch and want input-mode changes handled in one place.
- **Modal popup workflows:** You need confirm dialogs and nested overlays where focus is trapped to the top popup.
- **Reusable UI prefabs:** You build UI from templates and want grouping by layer name instead of hand-assigning groups.
- **Large settings panels:** You combine ScrollCraft and SliderForge and need focus, navigation, and value changes to stay stable.

## 2. Project Setup

### Step 1: Add the objects
Add these objects to your project:
- **UIForge** (this plugin — global, one instance)
- **UIDirector** (screen/layer manager)
- **Gamepad**
- **Touch**

### Step 2: Configure UIDirector screens
Use UIDirector to define your screens and popups (layer names = screen names).

```
Event: On start of layout
  Action: UIDirector.SetupScreenLayer -> "MainMenu"
  Action: UIDirector.SetupScreenLayer -> "Settings"
  Action: UIDirector.SetupPopupLayer  -> "ConfirmQuit"
  Action: UIDirector.ShowScreen       -> "MainMenu"
```

### Step 3: Place interactive objects on the screen layer
Drop ButtonKit, ScrollCraft, and SliderForge objects onto the layer for each screen. **Leave their focus-group property blank** so UIForge groups them by layer name (with **Group By Layer** on, the default).

### Step 4: That's it
With **Follow UIDirector** and **Group By Layer** on (both default), UIForge auto-pushes the "MainMenu" focus group when UIDirector shows it, focuses the first element, and starts routing the D-pad, stick, confirm, and back. No wiring required.

### Step 5: First custom hook
Anything beyond the defaults is a short event. For example, react when focus moves:

```
Event: UIForge.OnFocusChanged
  Action: SelectionSound.Play

Event: UIForge.OnNavigated
  Action: Text.SetText -> "Moved " & UIForge.Direction & " to UID " & UIForge.FocusedUID
```

## 3. Plugin Properties

Most projects only touch **Setup**. **Advanced** ships with working defaults. Confirm/back buttons, repeat timing, deadzone, and spatial bias are **not** properties — they live in the **Set input keys** and **Set nav feel** actions so the panel stays small.

### Setup
| Property | Type | Default | Description |
|---|---|---|---|
| Navigation (`navigation`) | Combo | `Spatial` | `Spatial` picks the nearest element in the pressed direction; `Ordered` follows focus order. |
| Wrap Around (`wrapAround`) | Boolean | `true` | Focus wraps from the last element back to the first. |
| Focus First Automatically (`focusFirstAuto`) | Boolean | `true` | Focus the first element when a screen (focus group) opens. |

### Advanced
| Property | Type | Default | Description |
|---|---|---|---|
| Follow UIDirector (`followUIDirector`) | Boolean | `true` | Push/pop focus groups to match UIDirector's active screen. |
| Group By Layer (`groupByLayer`) | Boolean | `true` | Behaviors registered with a blank focus group use their C3 layer name. |
| Poll Gamepad (`pollGamepad`) | Boolean | `true` | Read the Gamepad object each tick for navigation, confirm, and back. |
| Poll Touch (`pollTouch`) | Boolean | `true` | Read the Touch object each tick for input-mode switching. |
| UIDirector Object (`uidirectorObject`) | Text | `UIDirector` | Runtime object name for UIDirector. Change only if you renamed it. |
| Gamepad Object (`gamepadObject`) | Text | `Gamepad` | Runtime object name for the Gamepad object. Change only if you renamed it. |
| Touch Object (`touchObject`) | Text | `Touch` | Runtime object name for the Touch object. Change only if you renamed it. |
| Debug Mode (`debugMode`) | Boolean | `false` | Show UIForge state in the C3 debugger and log routing events. |
| Enabled (`enabled`) | Boolean | `true` | Sits at the bottom of the panel. When off, UIForge stops routing input. Toggle live with **Set enabled**. |

## 4. Focus and Navigation

UIForge tracks exactly one focused UID at a time. It fires **On focus changed** whenever that UID changes or clears, and **On navigated** when a directional move succeeds.

### When to use
- Main-menu and grid selection
- Keyboard/gamepad parity for activating buttons
- Reacting to selection with sounds, highlights, or detail panes

### How to call
- `SetEnabled(enabled)` — master switch for all input routing
- `SetFocus(uid)` — focus a specific element
- `ClearFocus()` — drop focus
- `MoveFocus(direction)` — move one step (`Up` / `Down` / `Left` / `Right`)

### Event sheet example
```
Event: UIForge.OnFocusChanged
  Action: DetailPanel.SetText -> "Selected: " & UIForge.FocusedUID

Event: On Keyboard "Down arrow" pressed
  Action: UIForge.MoveFocus -> Down

Event: UIForge.OnNavigated
  Condition: UIForge.Direction = "down"
  Action: ScrollSound.Play
```

### Gotchas
- Focus only lands on elements whose layer is **visible and interactive**. UIForge re-checks this each move, so hidden screens are skipped automatically.
- Destroyed instances are ignored and focus re-resolves to the first valid element when **Focus First Automatically** is on.
- **Set focus** to an invalid/non-interactive UID clears focus rather than forcing it.

## 5. Focus Groups and the Screen Stack

A **focus group** is a named set of selectable elements — almost always one screen. The **stack** models modal layering: pushing a group traps navigation to it; popping restores the one beneath.

### When to use
- Screen transitions
- Popups over a screen
- Multi-step dialogs and nested overlays

### How to call
- `PushGroup(groupName)` — push and activate a group
- `PopGroup()` — pop the top group, restore the one below
- `ClearGroups()` — empty the stack and clear focus
- `Register(uid, groupName, order)` — register an object **without** a UIForge-aware behavior (blank group = its layer name)
- `Unregister(uid)` — remove a UID from all groups

### Following UIDirector automatically
With **Follow UIDirector** on (default), each tick UIForge reads UIDirector's `LastChangedLayer` and `LastChangedState`. On `"focused"` it pushes that layer's group; on `"hidden"` it pops the group if it is the active one. You usually do nothing. For complex transitions you can turn it off and drive it yourself:

```
Event: UIDirector.OnAnyLayerStateChanged
  Condition: UIDirector.LastChangedState = "focused"
  Action:    UIForge.PushGroup -> UIDirector.LastChangedLayer

Event: UIDirector.OnAnyLayerStateChanged
  Condition: UIDirector.LastChangedState = "hidden"
  Action:    UIForge.PopGroup
```

### Reacting to group changes
A single trigger, **On group changed**, fires for both push and pop. Read `ActiveGroup` and `PreviousGroup` to see what happened:

```
Event: UIForge.OnGroupChanged
  Action: Text.SetText -> UIForge.PreviousGroup & " -> " & UIForge.ActiveGroup

Event: UIForge.OnGroupChanged
  Condition: UIForge.IsGroupActive("Settings")
  Action: SettingsMusic.Play
```

### Gotchas
- Group names are plain string keys — a typo silently creates a different, empty group.
- With **Group By Layer** on, blank group names resolve to the layer name *at registration time*, so keep layer names stable.
- **No groups** is true when the stack is empty; use it to detect "back at the root" states.

## 6. Input Modes and Device Routing

UIForge sets the active **input mode** from the last device that produced activity, and fires **On input mode changed** on every switch.

### What it does
- Detects gamepad button/axis activity → `gamepad`
- Detects mouse movement/clicks and keyboard → `mouse_keyboard`
- Detects touch activity → `touch`

### Event sheet example
```
Event: UIForge.OnInputModeChanged
  Condition: UIForge.IsInputMode(Gamepad)
  Action: GamepadHints.SetVisible -> true

Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "touch"
  Action: GamepadHints.SetVisible -> false
  Action: TouchHints.SetVisible   -> true
```

You can also pin the mode yourself with **Force input mode** (for example, lock a console build to gamepad):

```
Event: On start of layout
  Action: UIForge.ForceInputMode -> Gamepad
```

### Gotchas
- Last active device wins. On hardware where mouse and touch both fire, the mode can flip often — gate visual changes on **On input mode changed** rather than polling every tick.
- `InputMode` returns the raw strings `"mouse_keyboard"`, `"gamepad"`, `"touch"`. Compare against those exact values.

## 7. Hotkeys

Hotkeys map a keyboard key and/or gamepad button to a named ID. They can be global or scoped to one focus group, which keeps screen-specific shortcuts from colliding.

### How to configure
- Add on screen open, remove on screen close
- Pass a `groupName` to scope a hotkey to a single group; leave it blank for global

### Event sheet example
```
Event: UIForge.OnGroupChanged
  Condition: UIForge.IsGroupActive("Settings")
  Action: UIForge.AddHotkey -> "vol_down", "", "lb", "Settings"
  Action: UIForge.AddHotkey -> "vol_up",   "", "rb", "Settings"

Event: UIForge.OnHotkeyPressed("vol_up")
  Action: VolumeSlider.StepUp

Event: UIForge.OnGroupChanged
  Condition: UIForge.PreviousGroup = "Settings"
  Action: UIForge.RemoveHotkey -> "vol_down"
  Action: UIForge.RemoveHotkey -> "vol_up"
```

The **Add hotkey** parameter order is `ID, key, gamepad button, group`. Read which one fired with the `HotkeyID` expression inside **On hotkey pressed**.

### Gotchas
- Reusing an existing hotkey ID overwrites the old mapping.
- A group-scoped hotkey only fires while that group is on top of the stack.
- Either the key or the button can be blank — bind one, both, or use the same ID across screens with different bindings.

## 8. Back Navigation and Intercepts

Back input (gamepad back button or the back key) is centralized and cancellable. UIForge fires **On back requested**, and unless you cancel it, delegates to UIDirector.

### What it does
1. Fires **On back requested** with `BackSource` set to `"gamepad"` or `"keyboard"`.
2. If you call **Cancel back** in that same trigger, UIForge stops.
3. Otherwise it invokes UIDirector's public *Return to previous screen* / *Go back* action, guarded by UIDirector's `CanGoBack`.

Because it uses UIDirector's shipped action surface (never a private method), it keeps working across UIDirector versions.

### Event sheet example
```
Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("ConfirmQuit")
  Action: UIForge.CancelBack
  Action: UIDirector.ClosePopup -> "ConfirmQuit"

Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("MainMenu")
  Action: UIForge.CancelBack
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
```

### Gotchas
- **Cancel back** must run inside the **On back requested** trigger; it only affects the current back request.
- If UIDirector is absent or `CanGoBack` is false, UIForge fires the trigger but does not navigate — handle navigation yourself in that case.
- The keyboard back key defaults to `Escape`; change it with **Set input keys**.

## 9. Setup Actions: Keys, Nav Feel, and Manual Input

Tuning that used to be properties now lives in three runtime actions, so you can change feel per screen or per platform.

### Set input keys
Sets the gamepad confirm button, gamepad back button, and keyboard back key. Defaults are `a`, `b`, `Escape`.

```
Event: On start of layout
  Action: UIForge.SetInputKeys -> "a", "b", "Escape"
```

### Set nav feel
Tunes hold-repeat delay (ms), repeat rate (ms), analog deadzone, and spatial bias in one call. Defaults are `400, 120, 0.15, 2.0`.

```
Event: On "Radial menu" opened
  Action: UIForge.SetNavFeel -> 400, 120, 0.15, 1.2
  // looser spatial bias so diagonal radial picks feel natural
```

### Notify input (manual feed)
When you turn **Poll Gamepad** or **Poll Touch** off, feed input yourself with **Notify input**. The `source` combo chooses how `name` and `value` are read:

| Source | name | value |
|---|---|---|
| Gamepad button | button name (`a`, `b`, `up`, `lb`, ...) | `> 0.5` = pressed, else released |
| Analog | axis `x` or `y` | the axis value (the other axis keeps its last fed value) |
| Touch | `start` / `end` (optional) | `> 0` marks touch active |

```
// Poll Gamepad off; drive confirm from your own input layer
Event: MyInput.OnConfirmDown
  Action: UIForge.NotifyInput -> Gamepad button, "a", 1

Event: MyInput.OnConfirmUp
  Action: UIForge.NotifyInput -> Gamepad button, "a", 0

Event: MyInput.OnStickMoved
  Action: UIForge.NotifyInput -> Analog, "x", MyInput.StickX
  Action: UIForge.NotifyInput -> Analog, "y", MyInput.StickY
```

### Gotchas
- **Notify input** is ignored while the matching auto-poll is on, so it never doubles up — turn the relevant poll off first.
- Gamepad button presses are edge-detected: send a `value > 0.5` once for the press and a `value <= 0.5` for the release.

## 10. UI Suite Integration

UIForge is the hub of the suite and talks to the others through small, rename-proof surfaces.

### UIDirector
- Keep **Follow UIDirector** on for automatic push/pop from `LastChangedLayer` + `LastChangedState`.
- Use **On back requested** + **Cancel back** to override default back before UIForge delegates.

```
Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("MainMenu")
  Action: UIForge.CancelBack
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
```

### ButtonKit
- ButtonKit shows focus visuals through `_setFocused(bool)` — UIForge calls it automatically as focus moves.
- Confirm calls `_activate()` on the focused button, so its **On activated** trigger fires for free.

```
Event: PlayButton.OnActivated
  Action: UIDirector.ShowScreen -> "Game"
  // fired by UIForge confirm OR a mouse click — same path
```

### ScrollCraft
- Register the scroll container as focusable (or place it on the screen layer and let auto-grouping handle it).
- Route paging through hotkeys or an **Is focused** check while it holds focus.

```
Event: UIForge.OnHotkeyPressed("quest_page_down")
  Condition: UIForge.IsGroupActive("Quests")
  Action: QuestScroll.ScrollDown
```

### SliderForge
- Keep sliders focusable so navigation can land on them.
- Use bumper hotkeys to nudge the focused slider.

```
Event: UIForge.OnHotkeyPressed("slider_dec")
  Condition: UIForge.IsFocused(VolumeSlider.UID)
  Action: VolumeSlider.StepDown
```

### Layer-alignment pattern for the whole suite
- Name UIDirector layers the same as your screens.
- Leave each behavior's focus group blank so **Group By Layer** lines everything up.

```
Event: On start of layout
  Action: UIDirector.SetupScreenLayer -> "MainMenu"
  Action: UIDirector.SetupScreenLayer -> "Settings"
  // Place suite objects on the matching layers; no group config needed
```

## Actions Reference

### Focus
| Action | Description |
|---|---|
| Set enabled | Turns UIForge input routing on or off at runtime. |
| Set focus | Focuses a specific UID if it is valid and interactive. |
| Clear focus | Drops the current focus. |
| Move focus | Moves focus one step in a direction using the current navigation mode. |

### Groups
| Action | Description |
|---|---|
| Push group | Pushes a focus group onto the stack and makes it active. |
| Pop group | Pops the active group and restores the one below it. |
| Clear groups | Empties the stack and clears focus. |
| Register element | Registers a UID as focusable in a group (blank group = its layer name). For objects without a UIForge-aware behavior. |
| Unregister element | Removes a UID from every focus group. |

### Hotkeys
| Action | Description |
|---|---|
| Add hotkey | Maps a key and/or gamepad button to a hotkey ID, optionally scoped to a group. |
| Remove hotkey | Removes a hotkey mapping by ID. |

### Setup
| Action | Description |
|---|---|
| Set input keys | Sets the gamepad confirm button, gamepad back button, and keyboard back key. |
| Set nav feel | Sets repeat delay/rate, analog deadzone, and spatial bias in one call. |
| Force input mode | Forces the active input mode to mouse/keyboard, gamepad, or touch. |
| Cancel back | Cancels the current back request (call inside On back requested). |
| Notify input | Manually feeds gamepad/analog/touch input when the matching poll is off. |

## Conditions Reference
| Condition | Description |
|---|---|
| Is enabled | True while UIForge is routing input. |
| Is focused | True when the given UID currently holds focus. |
| Is input mode | True when the active input mode matches the selected one. |
| Is group active | True when the named group is on top of the stack. |
| No groups | True when the focus group stack is empty. |

## Expressions Reference
| Expression | Returns | Description |
|---|---|---|
| FocusedUID | Number | Focused element's UID, or -1. |
| PreviousFocusUID | Number | UID focused before the last change, or -1. |
| Direction | String | Last navigation direction (`up`/`down`/`left`/`right`); valid inside On navigated. |
| ActiveGroup | String | Top focus group name, or empty string. |
| PreviousGroup | String | Group active before the last change, or empty string. |
| GroupDepth | Number | Number of focus groups on the stack. |
| HotkeyID | String | Hotkey that fired; valid inside On hotkey pressed. |
| InputMode | String | Active input mode (`mouse_keyboard`/`gamepad`/`touch`). |
| PreviousInputMode | String | Input mode before the last switch. |
| BackSource | String | Source of the last back request (`gamepad`/`keyboard`); valid inside On back requested. |

## Triggers Reference
| Trigger | Description |
|---|---|
| On focus changed | Fires when focus moves or clears. |
| On navigated | Fires after a directional move changes focus. |
| On group changed | Fires when a focus group is pushed or popped (read ActiveGroup / PreviousGroup). |
| On hotkey pressed | Fires when a registered hotkey fires; optional ID filter. |
| On input mode changed | Fires when the active device changes. |
| On back requested | Fires when back is pressed, before UIDirector is told. |

## 15. System Use Cases

### Registration System
One-line: Registers and orders focusable elements inside named groups.

#### Use case 1
**Scenario:** Runtime-generated buttons need a deterministic navigation order.
```
Event: On Button instance created
  Action: UIForge.Register -> Button.UID, "Inventory", loopindex
```
Tip: Use the creation index as `order` for stable Ordered-mode behavior.

#### Use case 2
**Scenario:** Destroyed UI items must not linger in routing state.
```
Event: On Button destroyed
  Action: UIForge.Unregister -> Button.UID
```

### Focus Stack System
One-line: Manages active-screen focus with push/pop semantics.

#### Use case 1
**Scenario:** Opening settings from pause keeps pause below settings.
```
Event: SettingsButton.OnActivated
  Action: UIDirector.ShowScreen -> "Settings"
  // Follow UIDirector auto-pushes the "Settings" group
```

#### Use case 2
**Scenario:** Closing settings restores the previous menu context.
```
Event: CloseButton.OnActivated
  Action: UIDirector.ReturnToPreviousScreen
  // UIForge pops "Settings" when UIDirector hides it
```

### Input Routing System
One-line: Detects the active device and routes navigation and activation.

#### Use case 1
**Scenario:** Show controller hints only when a controller is active.
```
Event: UIForge.OnInputModeChanged
  Condition: UIForge.IsInputMode(Gamepad)
  Action: HintGamepad.SetVisible -> true
```

#### Use case 2
**Scenario:** Hide controller hints for mouse and touch.
```
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode != "gamepad"
  Action: HintGamepad.SetVisible -> false
```

### Hotkey System
One-line: Maps reusable IDs to keyboard and gamepad input, optionally per group.

#### Use case 1
**Scenario:** One ID works for both keyboard and pad.
```
Event: UIForge.OnGroupChanged
  Condition: UIForge.IsGroupActive("MainMenu")
  Action: UIForge.AddHotkey -> "confirm_main", "Enter", "a", "MainMenu"
```

#### Use case 2
**Scenario:** Clean up hotkeys when leaving a screen.
```
Event: UIForge.OnGroupChanged
  Condition: UIForge.PreviousGroup = "MainMenu"
  Action: UIForge.RemoveHotkey -> "confirm_main"
```

### Back System
One-line: Centralized, cancellable back handling.

#### Use case 1
**Scenario:** Back closes a popup before leaving the screen.
```
Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("ConfirmQuit")
  Action: UIForge.CancelBack
  Action: UIDirector.ClosePopup -> "ConfirmQuit"
```

#### Use case 2
**Scenario:** Back on the main menu opens a quit confirm instead of exiting.
```
Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("MainMenu")
  Action: UIForge.CancelBack
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
```

### Enable / Disable System
One-line: Freezes input routing without removing UIForge or losing the stack.

#### Use case 1
**Scenario:** Lock the UI during a cutscene, then restore it.
```
Event: On cutscene started
  Action: UIForge.SetEnabled -> false

Event: On cutscene finished
  Action: UIForge.SetEnabled -> true
```

#### Use case 2
**Scenario:** Gate gameplay-only events on routing state.
```
Event: Every tick
  Condition: UIForge.IsEnabled (inverted)
  Action: PlayerControls.Disable
```

## 16. Game Use Cases

### 1. Basic main menu
**Scenario:** Four buttons navigated by D-pad and activated with A.
```
Event: On start of layout
  Action: UIDirector.ShowScreen -> "MainMenu"
  // Follow UIDirector + Focus First Automatically select the first button
```

### 2. Settings submenu
**Scenario:** Enter settings and return to the previous screen state.
```
Event: SettingsButton.OnActivated
  Action: UIDirector.ShowScreen -> "Settings"
```

### 3. Confirm quit popup
**Scenario:** Quitting requires a confirmation overlay.
```
Event: QuitButton.OnActivated
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
  // Popup pushes its own focus group; navigation is trapped to it
```

### 4. Pause menu stack
**Scenario:** Pause opens a modal group over gameplay UI.
```
Event: On Keyboard "Esc" pressed
  Action: UIDirector.ShowScreen -> "PauseMenu"
```

### 5. Inventory grid
**Scenario:** Spatial navigation across slots.
```
Event: On Gamepad "D-pad right" pressed
  Action: UIForge.MoveFocus -> Right
```

### 6. Scrollable quest list
**Scenario:** Focus enters a ScrollCraft view and pages with a hotkey.
```
Event: UIForge.OnHotkeyPressed("quest_page_down")
  Action: QuestScroll.ScrollDown
```

### 7. Slider adjustment with bumpers
**Scenario:** The focused SliderForge reacts to LB/RB.
```
Event: UIForge.OnHotkeyPressed("slider_inc")
  Condition: UIForge.IsFocused(AudioSlider.UID)
  Action: AudioSlider.StepUp
```

### 8. Touch-only mobile screen
**Scenario:** Touch forces touch mode and hides gamepad hints.
```
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "touch"
  Action: HintTouch.SetVisible -> true
```

### 9. Mouse-first desktop HUD
**Scenario:** Mouse movement switches the mode back to mouse/keyboard.
```
Event: UIForge.OnInputModeChanged
  Condition: UIForge.IsInputMode(Mouse/Keyboard)
  Action: CursorHint.SetVisible -> true
```

### 10. Accessibility ordered mode
**Scenario:** Predictable linear focus order.
```
Event: On layout setup
  Action: Set UIForge "Navigation" property -> Ordered
```

### 11. Wrap-disabled puzzle menu
**Scenario:** Navigation stops at the ends instead of wrapping.
```
Event: On layout setup
  Action: Set UIForge "Wrap Around" property -> false
```

### 12. Tutorial card flow
**Scenario:** Auto-focus the first element on each pushed group.
```
Event: UIForge.OnGroupChanged
  Condition: UIForge.IsGroupActive("Tutorial")
  // Focus First Automatically selects the first card control
```

### 13. Dynamic crafting list
**Scenario:** Add and remove craft recipes at runtime.
```
Event: On recipe unlocked
  Action: UIForge.Register -> RecipeButton.UID, "Crafting", RecipeIndex
```

### 14. Photo-mode overlay
**Scenario:** An overlay traps focus and restores cleanly on close.
```
Event: PhotoModeOpen
  Action: UIDirector.OpenPopup -> "PhotoOverlay"
```

### 15. Confirm dialog with confirm/back tuning
**Scenario:** Swap confirm/back bindings for a console certification pass.
```
Event: On start of layout
  Action: UIForge.SetInputKeys -> "b", "a", "Escape"
  // swapped A/B confirm/back for a different region's convention
```

### 16. Error dialog intercept
**Scenario:** Back dismisses an error dialog first.
```
Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("ErrorDialog")
  Action: UIForge.CancelBack
  Action: UIDirector.ClosePopup -> "ErrorDialog"
```

### 17. Save-slot manager
**Scenario:** Unregister focusables when slot objects are recycled.
```
Event: On save slot recycled
  Action: UIForge.Unregister -> Slot.UID
```

### 18. Radial option panel
**Scenario:** Spatial mode with a looser bias to allow diagonal picks.
```
Event: On radial opened
  Action: UIForge.SetNavFeel -> 400, 120, 0.15, 1.2
```

### 19. In-game codex
**Scenario:** Back goes to the previous section instead of fully closing.
```
Event: UIForge.OnBackRequested
  Condition: UIForge.IsGroupActive("CodexPage")
  Action: UIForge.CancelBack
  Action: UIDirector.ShowScreen -> "CodexIndex"
```

### 20. Cutscene lockout
**Scenario:** Freeze all UI routing during a non-interactive sequence.
```
Event: On cutscene started
  Action: UIForge.SetEnabled -> false
Event: On cutscene finished
  Action: UIForge.SetEnabled -> true
```

### 21. Shop compare popup
**Scenario:** A nested popup over the shop with independent focus.
```
Event: CompareButton.OnActivated
  Action: UIDirector.OpenPopup -> "ComparePopup"
```

### 22. Achievements panel via hotkey
**Scenario:** A keyboard hotkey opens a panel from gameplay.
```
Event: On start of layout
  Action: UIForge.AddHotkey -> "open_achievements", "F1", "", ""

Event: UIForge.OnHotkeyPressed("open_achievements")
  Action: UIDirector.ShowScreen -> "Achievements"
```

### Other game genres
**RPG:** One group per menu tab; scope hotkeys by tab to avoid conflicts.
**Action platformer:** Tie pause, settings, and inventory overlays to push/pop and centralized back.
**Metroidvania:** Spatial mode for map-node selection, ordered mode for settings lists.
**Roguelike:** Register run modifiers at runtime, unregister on reroll.
**FPS:** Keep the HUD in mouse/keyboard mode while gamepad mode swaps prompt glyphs.
**Twin-stick shooter:** Use gamepad mode for the UI while gameplay stick input stays separate.
**Visual novel:** Ordered navigation for choices; back returns to the previous line panel.
**Card battler:** Separate focus groups for hand, board, and detail popup.
**Turn-based tactics:** Modal confirm groups for end-turn and target confirmation.
**Sports game:** Hotkeys for tab cycling in team-management screens.
**Racing game:** Controller-first settings with slider bumpers and wrap off.
**City builder:** Multiple panel stacks where popups trap focus over toolbars.
**Survival game:** Spatial mode for radial crafting and inventory grids.
**Puzzle game:** Strict ordered mode for deterministic hint/undo buttons.
**Rhythm game:** Force input mode to the active device and reflect timing prompts.
**Idle game:** Back-intercept to dismiss reward popups before navigating.
**Mobile casual:** Lean on touch mode; keep gamepad mappings as optional fallback.

## 17. C3 Debugger

UIForge implements `_getDebuggerProperties`, so the C3 debugger shows a UIForge section when **Debug Mode** is on.

### How to open the debugger
1. Preview your project.
2. Open the C3 debugger panel.
3. Expand the UIForge object.

### Debugger fields
| Field | Meaning |
|---|---|
| `$inputMode` | Current input mode string |
| `$focusedUID` | Focused UID, or -1 |
| `$activeGroup` | Current top focus group |
| `$groupDepth` | Number of groups on the stack |
| `$enabled` | Whether input routing is on |
| `$followingUIDirector` | Whether screen-following is on |

## 18. Scripting (C3 Script / JavaScript)

All UIForge ACEs are exposed, so action, condition, and expression methods are callable on the plugin instance in script. Exposed method names are the PascalCase ACE IDs.

### Accessing the instance
```js
const ui = runtime.objects.UIForge.getFirstInstance();
if (!ui) return;
```

### Calling actions
```js
ui.SetEnabled(true);
ui.SetFocus(1234);
ui.MoveFocus(1);              // combo index: 0 up, 1 down, 2 left, 3 right
ui.PushGroup("Settings");
ui.AddHotkey("confirm", "Enter", "a", "Settings"); // id, key, button, group
ui.ForceInputMode(1);        // combo index: 0 mouse_keyboard, 1 gamepad, 2 touch
ui.SetNavFeel(400, 120, 0.15, 2.0);
```
Combo parameters are passed as 0-based indexes in script.

### Reading state
```js
const isSettings = ui.IsGroupActive("Settings");
const isGamepad  = ui.IsInputMode(1);

const focused = ui.FocusedUID();
const mode    = ui.InputMode();        // "mouse_keyboard" | "gamepad" | "touch"
const group   = ui.ActiveGroup();
const depth   = ui.GroupDepth();
```

### Listening to triggers
```js
ui.addEventListener("OnFocusChanged", () => {
  console.log("Focus ->", ui.FocusedUID());
});

ui.addEventListener("OnGroupChanged", () => {
  console.log(ui.PreviousGroup(), "->", ui.ActiveGroup());
});

ui.addEventListener("OnBackRequested", () => {
  if (ui.ActiveGroup() === "ConfirmQuit") {
    ui.CancelBack();
  }
});
```

### Complete example
```js
function setupSettingsUI(runtime) {
  const ui = runtime.objects.UIForge.getFirstInstance();
  if (!ui) return;

  ui.PushGroup("Settings");
  ui.AddHotkey("slider_dec", "", "lb", "Settings");
  ui.AddHotkey("slider_inc", "", "rb", "Settings");

  ui.addEventListener("OnHotkeyPressed", () => {
    const id = ui.HotkeyID();
    if (id === "slider_dec") runtime.callFunction("DecVolume");
    else if (id === "slider_inc") runtime.callFunction("IncVolume");
  });
}
```

## 19. Feature Deep-Dive: Spatial Navigation Tuning

In **Spatial** navigation, a directional move scores every candidate in the pressed direction and picks the lowest score:

```
score = primaryDistance + (perpendicularDistance * spatialBias)
```

`primaryDistance` is how far the candidate is along the pressed axis; `perpendicularDistance` is how far off-axis it sits. A higher **spatial bias** punishes off-axis candidates harder, so movement stays strictly aligned. Tune it with **Set nav feel** (the 4th parameter).

### Practical presets
| UI Layout | Suggested spatial bias | Why |
|---|---|---|
| Tight vertical list | 1.5 – 2.0 | Keeps vertical movement natural |
| Grid inventory | 2.0 – 3.0 | Reduces accidental diagonal jumps |
| Radial / scattered menu | 1.0 – 1.5 | Allows looser directional transitions |

### Example tuning flow
```
Event: On settings opened
  Action: UIForge.SetNavFeel -> 400, 120, 0.15, 2.5

Event: UIForge.OnNavigated
  // watch the selected path in playtests and adjust the bias
```

When no candidate exists in the pressed direction, Spatial falls back to **Ordered** wrap behavior if **Wrap Around** is on, otherwise the move is a no-op.

## 20. Tips and Common Mistakes
- **Let the defaults work first.** With Follow UIDirector + Group By Layer + Focus First Automatically on, most menus need zero UIForge events.
- **Don't mix auto-poll and Notify input for the same device.** Turn the relevant poll off before feeding input manually, or presses double up.
- **Keep layer names stable** when relying on Group By Layer — the group name is captured from the layer at registration time.
- **One trigger for groups.** Use **On group changed** with `ActiveGroup` / `PreviousGroup`; there is no separate pushed/popped trigger.
- **Confirm/back/feel are actions, not properties.** Set them with **Set input keys** and **Set nav feel** (defaults: confirm `a`, back `b`/`Escape`, delay `400`, rate `120`, deadzone `0.15`, bias `2.0`).
- **Intercept back in the same flow.** Call **Cancel back** inside **On back requested**, before UIDirector is told.
- **Compare input modes against exact strings** (`"mouse_keyboard"`, `"gamepad"`, `"touch"`) or use **Is input mode**.
- **Use the debugger** (`$activeGroup`, `$focusedUID`, `$enabled`) during preview before assuming an event is wrong.
- **If you renamed UIDirector / Gamepad / Touch,** update the matching object-name property so lookups still resolve.
- **Disable, don't dismantle.** Use **Set enabled** to freeze routing during cutscenes instead of clearing groups.
