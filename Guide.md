# UIForge Guide
UIForge is the input routing layer for Construct 3 UI screens. It gives you automatic focus management, gamepad and touch navigation, hotkeys, and back handling that stays in sync with UIDirector layer flow. You get a cleaner event sheet, less manual wiring, and a reliable way to make ButtonKit, ScrollCraft, SliderForge, and ToastBeam work together in one UI stack.

## Table of Contents
1. [Scenarios Where This Addon Excels](#1-scenarios-where-this-addon-excels)
2. [Core Concepts](#2-core-concepts)
3. [Project Setup](#3-project-setup)
4. [Plugin Properties](#4-plugin-properties)
5. [Focus and Navigation](#5-focus-and-navigation)
6. [Focus Groups and Screen Stack](#6-focus-groups-and-screen-stack)
7. [Input Modes and Device Routing](#7-input-modes-and-device-routing)
8. [Hotkeys and Quick Actions](#8-hotkeys-and-quick-actions)
9. [Back Navigation and Intercepts](#9-back-navigation-and-intercepts)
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

## 1. Scenarios Where This Addon Excels
- **Layer-driven menu systems:** You already use UIDirector to show and hide screens by layer, and you want focus to follow those transitions automatically.
- **Controller-first game UI:** You need D-pad and analog navigation between buttons, sliders, and scroll views without custom per-screen logic.
- **Hybrid input games:** Your game supports keyboard, mouse, gamepad, and touch, and you want input mode changes handled in one place.
- **Modal popup workflows:** You need confirm dialogs and nested overlays where focus should be trapped to the top popup.
- **Reusable UI prefabs:** You create UI from templates and want auto grouping by layer name instead of hand assigning groups every time.
- **Large settings panels:** You combine ScrollCraft and SliderForge and need focus + navigation + value changes to stay stable.

## 2. Core Concepts
### The problem this addon solves
Without UIForge, developers often hand-code all of this:
- Which UI element is currently selected
- How D-pad and stick move selection
- How back/escape behaves per screen
- How to map screen transitions to focus groups
- How to keep input mode hints and controls in sync

UIForge centralizes that work, so you describe intent in properties and ACE calls while UIDirector still owns layer state and transitions.

### Key design decisions
- **UIForge owns element focus; UIDirector owns screens.** UIForge does not change layer visibility.
- **Focus groups can auto-match layer names.** If `autoLayerGrouping` is on and group is blank, layer name is used.
- **Device polling is source-adaptive.** Runtime objects are preferred first, addon objects are fallback, browser APIs are final fallback.
- **Confirm activation is duck-typed.** Focused behaviors are activated through `_activate()` when present.
- **Focus visuals are duck-typed.** `_setFocused(true/false)` is called when available.

### Key concepts at a glance
| Concept | Meaning | Why it matters |
|---|---|---|
| **Focus group** | Named collection of focusable UIDs | Lets each screen have independent navigation |
| **Focus stack** | Push/pop list of active groups | Supports nested screens and popups |
| **Input mode** | `mouse_keyboard`, `gamepad`, or `touch` | Enables per-device UX hints |
| **Navigation mode** | `spatial` or `ordered` | Controls how next focus target is chosen |
| **Back request** | Routed back action before auto back | Lets you intercept and override default back |
| **Hotkey scope** | Optional group filter per hotkey | Prevents global hotkey conflicts |

## 3. Project Setup
### Step 1: Add required objects
Add these objects to your project:
- UIDirector
- UIForge
- Gamepad
- Touch

### Step 2: Configure UIDirector layers
Use UIDirector to define screens and popups.

```text
Event: On start of layout
  Action: UIDirector.SetupScreenLayer -> "MainMenu"
  Action: UIDirector.SetupScreenLayer -> "Settings"
  Action: UIDirector.SetupPopupLayer -> "ConfirmQuit"
  Action: UIDirector.ShowScreen -> "MainMenu"
```

### Step 3: Place interactive objects on the correct layer
Attach ButtonKit, ScrollCraft, SliderForge. Leave `focusGroup` blank when you want auto layer grouping.

### Step 4: Back navigation wiring
If UIDirector already exposes `Go back` in event sheet, wire it once:

```text
Event: UIForge.OnBackRequested
  Action: UIDirector.GoBack
```

### Step 5: First working focus example
```text
Event: UIForge.OnFocusGroupPushed("MainMenu")
  Action: UIForge.SetFocus -> PlayButton.UID

Event: UIForge.OnNavigationMoved
  // Focused UID changed due to D-pad or stick
```

## 4. Plugin Properties
| Property | Type | Default | Description |
|---|---|---|---|
| Auto-Sync UIDirector (`autoSyncUIDirector`) | Boolean | true | Poll UIDirector `LastChangedLayer` + `LastChangedState` each tick and auto push/pop focus groups. |
| Auto Layer Grouping (`autoLayerGrouping`) | Boolean | true | If group is blank during registration, use the instance layer name. |
| Gamepad Auto-Poll (`gamepadAutoPoll`) | Boolean | true | Poll gamepad every tick for navigation, confirm, and back. |
| Touch Auto-Poll (`touchAutoPoll`) | Boolean | true | Poll touch and mouse state for mode switching and touch routing. |
| Confirm Button (`confirmButton`) | Text | a | Gamepad button name that activates focused element. |
| Auto Back (`autoBack`) | Boolean | true | On back request, call UIDirector `_goBack()` unless canceled. |
| Back Button (`backButton`) | Text | b | Gamepad back button name. |
| Back Key (`backKey`) | Text | Escape | Keyboard key used for back. |
| Navigation Mode (`navigationMode`) | Combo | spatial | `spatial` chooses nearest by direction. `ordered` uses focus order list. |
| Spatial Bias (`spatialBias`) | Float | 2.0 | Penalty factor for perpendicular offset in spatial mode. |
| Auto-Focus First (`autoFocusFirst`) | Boolean | true | Focus first valid element when group becomes active. |
| Wrap Navigation (`wrapNavigation`) | Boolean | true | Wrap navigation when reaching ends. |
| Repeat Delay (ms) (`repeatDelayMs`) | Float | 400 | Hold delay before repeated navigation starts. |
| Repeat Rate (ms) (`repeatRateMs`) | Float | 120 | Interval between repeated navigation moves. |
| Gamepad Deadzone (`gamepadDeadzone`) | Float | 0.15 | Stick values below this are ignored. |
| UIDirector Object (`uidirectorObject`) | Text | UIDirector | Runtime object name for UIDirector lookup. |
| Gamepad Object (`gamepadObject`) | Text | Gamepad | Runtime object name for gamepad object lookup. |
| Gamepad Index (`gamepadIndex`) | Integer | 0 | Which connected gamepad to read. |
| Touch Object (`touchObject`) | Text | Touch | Runtime object name for touch object lookup. |
| Debug Mode (`debugMode`) | Boolean | false | Logs focus, mode, group, and touch edge activity. |

## 5. Focus and Navigation
UIForge tracks one focused UID at a time and emits events whenever focus changes.

### When to use
- Main menu selection
- Grid navigation
- Keyboard/gamepad parity for button activation

### How to call
- `SetFocus(uid)`
- `ClearFocus()`
- `MoveFocusInDirection(direction)`

### Event sheet example
```text
Event: UIForge.OnFocusChanged
  Action: Text.SetText -> "Focused UID: " & UIForge.FocusedUID

Event: Key pressed ArrowDown
  Action: UIForge.MoveFocusInDirection -> down
```

### Gotchas
- Focus only moves to visible and interactive layer elements.
- Destroyed instances are ignored, and focus can clear automatically.

## 6. Focus Groups and Screen Stack
Groups let each screen own its own selectable elements. The stack models modal layering.

### When to use
- Screen transitions
- Popup over screen
- Multi-step dialogs

### How to call
- `PushFocusGroup(groupName)`
- `PopFocusGroup()`
- `ClearFocusStack()`
- `RegisterFocusable(uid, groupName, order)`
- `UnregisterFocusable(uid)`

### Event sheet example
```text
Event: UIDirector.OnScreenShown("Settings")
  Action: UIForge.PushFocusGroup -> "Settings"

Event: UIDirector.OnScreenHidden("Settings")
  Action: UIForge.PopFocusGroup
```

### Gotchas
- If `autoLayerGrouping=true`, blank group names resolve by layer name during registration.
- Group names are string keys, so typo mismatches create silent no-op behavior.

## 7. Input Modes and Device Routing
UIForge switches input mode based on detected activity.

### What it does
- Detects gamepad button/axis activity
- Detects keyboard and mouse activity
- Detects touch activity
- Fires `OnInputModeChanged`

### Event sheet example
```text
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "gamepad"
  Action: GamepadHintPanel.SetVisible -> true

Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "mouse_keyboard"
  Action: GamepadHintPanel.SetVisible -> false
```

### Gotchas
- Last active device wins mode.
- Mixed touch + mouse hardware may switch modes often if both are active.

## 8. Hotkeys and Quick Actions
Hotkeys can be global or scoped to a focus group.

### What it does
Maps key and gamepad button combinations to a named hotkey event.

### How to configure
- Register on screen open
- Unregister on screen close
- Use optional `groupName` to scope

### Event sheet example
```text
Event: UIForge.OnFocusGroupPushed("Settings")
  Action: UIForge.RegisterHotkey -> "", "lb", "slider_dec", "Settings"
  Action: UIForge.RegisterHotkey -> "", "rb", "slider_inc", "Settings"

Event: UIForge.OnHotkeyPressed("slider_inc")
  Action: VolumeSlider.NotifyGamepadInput -> step_up, 0
```

### Gotchas
- Reusing an existing `hotkeyId` overwrites old mapping.
- Group-scoped hotkeys only fire when that group is active.

## 9. Back Navigation and Intercepts
Back routing is centralized and cancellable.

### What it does
- Fires `OnBackRequested` with source context
- Lets event sheet cancel default behavior
- Calls UIDirector `_goBack()` when enabled

### Event sheet example
```text
Event: UIForge.OnBackRequested
  Condition: UIForge.ActiveGroupName = "ConfirmQuit"
  Action: UIForge.CancelBack
  Action: UIDirector.ClosePopup -> "ConfirmQuit"
```

### Gotchas
- If UIDirector does not expose `_goBack()`, auto back will not navigate by itself.
- CancelBack must run inside the same back request event flow.

## 10. UI Suite Integration
This section focuses on practical integration with UIDirector, ButtonKit, ScrollCraft, SliderForge, and ToastBeam.

### UIDirector integration
- Keep `autoSyncUIDirector = true` for automatic push/pop from `LastChangedLayer` + `LastChangedState`.
- Use `OnBackRequested` to override default back before UIForge calls `_goBack()`.

```text
Event: UIForge.OnBackRequested
  Condition: UIForge.ActiveGroupName = "MainMenu"
  Action: UIForge.CancelBack
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
```

### ButtonKit integration
- ButtonKit participates in focus visuals through `_setFocused(bool)`.
- Confirm activation calls `_activate()` when focused.

```text
Event: UIForge.OnFocusChanged
  // ButtonKit behavior updates visuals automatically via _setFocused
```

### ScrollCraft integration
- Register scroll container as focusable and give it order in group.
- Use hotkeys or focused checks to route step scroll actions.

```text
Event: UIForge.OnHotkeyPressed("scroll_down")
  Condition: UIForge.ActiveGroupName = "Inventory"
  Action: InventoryScroll.NotifyGamepadInput -> step_down, 0
```

### SliderForge integration
- Keep sliders focusable so D-pad can select them.
- Use hotkeys for increment/decrement while focused.

```text
Event: UIForge.OnHotkeyPressed("slider_dec")
  Condition: UIForge.IsElementFocused(VolumeSlider.UID)
  Action: VolumeSlider.NotifyGamepadInput -> step_down, 0
```

### ToastBeam integration
- Use InputModeChanged to adapt dismiss hints and glyphs.
- Keep toast UI on separate layer and do not register it in core focus groups unless interactive.

```text
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "touch"
  Action: ToastDismissHint.SetText -> "Swipe to dismiss"
```

### Layer alignment pattern for the suite
- UIDirector layer names should match UIForge focus group names.
- Leave behavior focusGroup blank when `autoLayerGrouping=true`.

```text
Event: On start of layout
  Action: UIDirector.SetupScreenLayer -> "MainMenu"
  Action: UIDirector.SetupScreenLayer -> "Settings"
  // Place suite behaviors on matching layer names
```

## Actions Reference
### Focus
| Action | Description |
|---|---|
| Set focus | Sets focus to a specific UID if valid and interactable. |
| Clear focus | Clears the current focused element. |
| Move focus | Moves focus in a direction using current navigation mode. |

### Focus Groups
| Action | Description |
|---|---|
| Push group | Pushes a focus group and optionally auto-focuses the first entry. |
| Pop group | Pops current group and restores previous group focus context. |
| Clear stack | Clears all groups and focus state. |
| Register element | Registers a UID into a group with an order index. |
| Unregister element | Removes a UID from all groups. |

### Hotkeys
| Action | Description |
|---|---|
| Register hotkey | Maps keyboard key and gamepad button to a hotkey ID. |
| Unregister hotkey | Removes a hotkey mapping by ID. |

### Manual Override
| Action | Description |
|---|---|
| Notify btn pressed | Manually injects a gamepad button press event. |
| Notify btn released | Manually injects a gamepad button release event. |
| Notify analog axis | Manually injects analog stick values. |
| Notify touch start | Manually injects touch start data. |
| Notify touch end | Manually injects touch end data. |
| Cancel back | Cancels auto back behavior for current back request. |
| Force input mode | Forces input mode to mouse/keyboard, gamepad, or touch. |

### Config
| Action | Description |
|---|---|
| Set input bindings | Updates confirm, back button, and back key bindings at runtime. |
| Set nav timing | Updates repeat delay, repeat rate, and gamepad deadzone at runtime. |

## Conditions Reference
| Condition | Description |
|---|---|
| On focus changed | Triggered whenever focused UID changes or clears. |
| On navigation moved | Triggered when directional navigation successfully moves focus. |
| On hotkey pressed | Triggered when a registered hotkey fires, optional ID filter. |
| On input mode changed | Triggered when active input mode switches. |
| On back requested | Triggered before automatic back delegation occurs. |
| On focus group pushed | Triggered after a group is pushed, optional group filter. |
| On focus group popped | Triggered after a group is popped, optional group filter. |
| Is element focused | True when given UID is currently focused. |
| Is in input mode | True when active mode matches selected mode. |
| Is focus group active | True when given group is top of focus stack. |
| Is focus stack empty | True when no groups are pushed. |

## Expressions Reference
| Expression | Returns | Description |
|---|---|---|
| FocusedUID | Number | Currently focused UID, or -1. |
| PreviousFocusUID | Number | Previously focused UID before last change. |
| InputMode | String | Current input mode string. |
| PreviousInputMode | String | Previous input mode string. |
| ActiveGroupName | String | Top group name, or empty string. |
| PoppedGroupName | String | Last popped group name. |
| ActiveHotkeyID | String | Last fired hotkey ID. |
| NavDirection | String | Last successful navigation direction. |
| BackSource | String | Last back source (`keyboard` or `gamepad`). |
| FocusStackDepth | Number | Number of groups currently on stack. |

## Triggers Reference
| Trigger | Description |
|---|---|
| OnFocusChanged | Fires when focus changes or clears. |
| OnNavigationMoved | Fires after a successful navigation move. |
| OnHotkeyPressed | Fires when a mapped hotkey is pressed. |
| OnInputModeChanged | Fires when active input mode changes. |
| OnBackRequested | Fires when back is requested, before auto back handling. |
| OnFocusGroupPushed | Fires after pushing a focus group. |
| OnFocusGroupPopped | Fires after popping a focus group. |

## 15. System Use Cases
### Registration System
One-line: Registers and orders focusable elements inside named groups.

#### Use case 1
**Scenario:** Runtime-generated buttons need deterministic navigation order.
```text
Event: On button instance created
  Action: UIForge.RegisterFocusable -> Button.UID, "Inventory", loopindex
```
Tip: Use creation index as `order` for stable ordered mode behavior.

#### Use case 2
**Scenario:** Destroyed UI items should not remain in routing state.
```text
Event: On button destroyed
  Action: UIForge.UnregisterFocusable -> Button.UID
```

### Focus Stack System
One-line: Manages active screen focus with push and pop semantics.

#### Use case 1
**Scenario:** Entering settings from pause should keep pause below settings.
```text
Event: PauseMenu.SettingsButton.OnActivated
  Action: UIForge.PushFocusGroup -> "Settings"
```

#### Use case 2
**Scenario:** Closing settings should restore previous menu context.
```text
Event: Settings.CloseButton.OnActivated
  Action: UIForge.PopFocusGroup
```

### Input Routing System
One-line: Detects active device and routes navigation and activation behavior.

#### Use case 1
**Scenario:** Show controller hints only when controller is active.
```text
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "gamepad"
  Action: HintGamepad.SetVisible -> true
```

#### Use case 2
**Scenario:** Hide controller hints for mouse and touch.
```text
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode != "gamepad"
  Action: HintGamepad.SetVisible -> false
```

### Hotkey System
One-line: Maps reusable action IDs to keyboard and gamepad input.

#### Use case 1
**Scenario:** One hotkey ID should work with both keyboard and pad.
```text
Event: UIForge.OnFocusGroupPushed("MainMenu")
  Action: UIForge.RegisterHotkey -> "Enter", "a", "confirm_main", "MainMenu"
```

#### Use case 2
**Scenario:** Clean up hotkeys when leaving a screen.
```text
Event: UIForge.OnFocusGroupPopped("MainMenu")
  Action: UIForge.UnregisterHotkey -> "confirm_main"
```

### Back System
One-line: Centralized back handling with cancellation support.

#### Use case 1
**Scenario:** Back should close popup before leaving screen.
```text
Event: UIForge.OnBackRequested
  Condition: UIForge.ActiveGroupName = "ConfirmQuit"
  Action: UIForge.CancelBack
  Action: UIDirector.ClosePopup -> "ConfirmQuit"
```

#### Use case 2
**Scenario:** Back on main menu opens quit confirm instead of exiting directly.
```text
Event: UIForge.OnBackRequested
  Condition: UIForge.ActiveGroupName = "MainMenu"
  Action: UIForge.CancelBack
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
```

### Save and Debug System
One-line: Preserves stack and mappings across save/load and exposes debugger state.

#### Use case 1
**Scenario:** Validate active group and mode during preview.
```text
Event: During preview testing
  // Open C3 debugger and inspect $activeGroup, $inputMode, $stackDepth
```

#### Use case 2
**Scenario:** Confirm post-load state is valid before gameplay resumes.
```text
Event: After load complete
  Condition: UIForge.FocusStackDepth = 0
  Action: UIForge.PushFocusGroup -> "MainMenu"
```

## 16. Game Use Cases
### 1. Basic main menu
**Scenario:** Four buttons navigated by D-pad and activated with A.
```text
Event: On start of layout
  Action: UIDirector.ShowScreen -> "MainMenu"
  Action: UIForge.PushFocusGroup -> "MainMenu"
```

### 2. Settings submenu
**Scenario:** Enter settings and return to previous screen state.
```text
Event: SettingsButton.OnActivated
  Action: UIDirector.ShowScreen -> "Settings"
  Action: UIForge.PushFocusGroup -> "Settings"
```

### 3. Confirm quit popup
**Scenario:** Quit requires confirmation overlay.
```text
Event: QuitButton.OnActivated
  Action: UIDirector.OpenPopup -> "ConfirmQuit"
```

### 4. Pause menu stack
**Scenario:** Pause opens modal group and blocks gameplay UI.
```text
Event: PauseRequested
  Action: UIDirector.ShowScreen -> "PauseMenu"
  Action: UIForge.PushFocusGroup -> "PauseMenu"
```

### 5. Inventory grid
**Scenario:** Spatial navigation through slots.
```text
Event: Key pressed DPadDown
  Action: UIForge.MoveFocusInDirection -> down
```

### 6. Scrollable quest list
**Scenario:** Focus moves into ScrollCraft item and uses hotkeys for paging.
```text
Event: UIForge.OnHotkeyPressed("quest_page_down")
  Action: QuestScroll.NotifyGamepadInput -> step_down, 0
```

### 7. Slider adjustment with bumpers
**Scenario:** Focused SliderForge reacts to LB/RB.
```text
Event: UIForge.OnHotkeyPressed("slider_inc")
  Action: AudioSlider.NotifyGamepadInput -> step_up, 0
```

### 8. Touch-only mobile screen
**Scenario:** Touch should force touch mode and hide gamepad hints.
```text
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "touch"
  Action: HintTouch.SetVisible -> true
```

### 9. Mouse-first desktop HUD
**Scenario:** Mouse movement switches mode back to mouse_keyboard.
```text
Event: UIForge.OnInputModeChanged
  Condition: UIForge.InputMode = "mouse_keyboard"
  Action: CursorHint.SetVisible -> true
```

### 10. Accessibility ordered mode
**Scenario:** Predictable linear focus order for accessibility.
```text
Event: On layout setup
  Action: Set UIForge.NavigationMode property -> ordered
```

### 11. Wrap disabled puzzle menu
**Scenario:** Navigation should stop at ends.
```text
Event: On layout setup
  Action: Set UIForge.WrapNavigation property -> false
```

### 12. Tutorial card flow
**Scenario:** Auto-focus first element each pushed group.
```text
Event: UIForge.OnFocusGroupPushed("Tutorial")
  // first valid element becomes focused automatically
```

### 13. Dynamic crafting list
**Scenario:** Add and remove craft recipes at runtime.
```text
Event: On recipe unlocked
  Action: UIForge.RegisterFocusable -> RecipeButton.UID, "Crafting", RecipeIndex
```

### 14. Photo mode overlay
**Scenario:** Overlay steals focus and restores cleanly when closed.
```text
Event: PhotoModeOpen
  Action: UIForge.PushFocusGroup -> "PhotoOverlay"
```

### 15. Multiplayer profile picker
**Scenario:** Each panel uses same hotkey IDs but separate groups.
```text
Event: On panel open
  Action: UIForge.RegisterHotkey -> "Enter", "a", "accept", "ProfilePicker"
```

### 16. Error dialog intercept
**Scenario:** Back should dismiss error dialog first.
```text
Event: UIForge.OnBackRequested
  Condition: UIForge.ActiveGroupName = "ErrorDialog"
  Action: UIForge.CancelBack
  Action: UIDirector.ClosePopup -> "ErrorDialog"
```

### 17. Save slot manager
**Scenario:** Unregister focusables when slot objects are recycled.
```text
Event: On save slot recycled
  Action: UIForge.UnregisterFocusable -> Slot.UID
```

### 18. Radial option panel
**Scenario:** Spatial mode with higher bias to prevent diagonal jumps.
```text
Event: On layout setup
  Action: Set UIForge.SpatialBias property -> 3.0
```

### 19. In-game codex
**Scenario:** Back goes to previous section rather than full close.
```text
Event: UIForge.OnBackRequested
  Condition: UIForge.ActiveGroupName = "CodexPage"
  Action: UIForge.CancelBack
  Action: UIDirector.ShowScreen -> "CodexIndex"
```

### 20. Console certification flow
**Scenario:** Unified confirm/back behavior across all menus.
```text
Event: UIForge.OnBackRequested
  Action: UIDirector.GoBack
```

### 21. Shop compare popup
**Scenario:** Nested popup over shop with independent focus.
```text
Event: CompareButton.OnActivated
  Action: UIForge.PushFocusGroup -> "ComparePopup"
```

### 22. Achievements panel
**Scenario:** Keyboard hotkey opens panel from gameplay.
```text
Event: UIForge.OnHotkeyPressed("open_achievements")
  Action: UIDirector.ShowScreen -> "Achievements"
```

### Other game use cases
**RPG:** Use groups per menu tab and keep hotkeys scoped by tab to avoid conflicts.

**Action platformer:** Tie pause, settings, and inventory overlays to stack push/pop and auto back.

**Metroidvania:** Use spatial mode for map node selection and ordered mode for settings lists.

**Roguelike:** Register dynamic run modifiers at runtime and unregister on reroll.

**FPS:** Keep HUD in mouse_keyboard mode while controller mode swaps prompt glyphs.

**Twin-stick shooter:** Use gamepad mode for UI while gameplay stick input remains separate.

**Visual novel:** Drive choice buttons with ordered navigation and back to previous line panel.

**Card battler:** Use focus groups for hand, board, and detail popup layers.

**Turn-based tactics:** Use modal confirm groups for end turn and target confirmation.

**Sports game:** Use hotkeys for tab cycling in team management screens.

**Racing game:** Use controller-first settings with slider hotkeys and wrap off.

**City builder:** Use multiple panel stacks where popups trap focus over toolbars.

**Factory sim:** Use dynamic registries for machine lists and detail drawers.

**Survival game:** Route radial crafting and inventory grids in spatial mode.

**Puzzle game:** Keep strict ordered mode for deterministic hint and undo buttons.

**Rhythm game:** Force input mode based on active device and reflect timing prompts.

**Idle game:** Use back intercept to dismiss reward popups before navigation.

**Board game:** Use per-player group scopes for controller pass-and-play flows.

**Party game:** Use group-specific hotkeys for local mini-game menus.

**MMO UI:** Use UIDirector for layered windows and UIForge for consistent focus behavior.

**Educational game:** Use ordered mode and low complexity hotkeys for accessibility.

**Mobile casual:** Lean on touch mode and keep gamepad mappings as optional fallback.

## 17. C3 Debugger
UIForge implements `_getDebuggerProperties`, so C3 debugger shows a UIForge section.

### How to open debugger
1. Preview your project.
2. Open the C3 debugger panel.
3. Expand the UIForge object.

### Debugger fields
| Field | Meaning |
|---|---|
| `$inputMode` | Current input mode string |
| `$focusedUID` | Focused UID, or -1 |
| `$activeGroup` | Current top focus group |
| `$stackDepth` | Current focus stack size |
| `$gamepadAutoPoll` | Whether gamepad polling is enabled |
| `$touchAutoPoll` | Whether touch polling is enabled |
| `$autoLayerGrouping` | Whether blank group resolves by layer |
| `$uidirectorSynced` | Whether UIDirector poll source was found recently |

## 18. Scripting (C3 Script / JavaScript)
UIForge ACEs are exposed. That means action, condition, and expression methods are available on the plugin instance in script.

### Accessing the plugin instance
Use the object name from your C3 project.

```js
const uiForge = runtime.objects.UIForge.getFirstInstance();
if (!uiForge) return;
```

### Calling actions from script
Exposed action methods are PascalCase and map directly to ACE function behavior.

```js
uiForge.SetFocus(1234);
uiForge.MoveFocusInDirection(0); // combo index: up
uiForge.PushFocusGroup("Settings");
uiForge.RegisterHotkey("Enter", "a", "confirm_settings", "Settings");
uiForge.ForceInputMode(1); // combo index: gamepad
```

Combo parameter note:
- Combo values are passed as 0-based indexes in script when using numeric form.

### Reading state from script
Exposed condition and expression methods are also callable.

```js
const isSettings = uiForge.IsFocusGroupActive("Settings");
const isGamepad = uiForge.IsInInputMode(1);

const focusedUid = uiForge.FocusedUID();
const prevUid = uiForge.PreviousFocusUID();
const mode = uiForge.InputMode();
const group = uiForge.ActiveGroupName();
const depth = uiForge.FocusStackDepth();
```

### Listening to events from script
```js
uiForge.addEventListener("OnFocusChanged", () => {
  console.log("Focus ->", uiForge.FocusedUID());
});

uiForge.addEventListener("OnInputModeChanged", () => {
  console.log("Mode ->", uiForge.InputMode());
});

uiForge.addEventListener("OnBackRequested", () => {
  if (uiForge.ActiveGroupName() === "ConfirmQuit") {
    uiForge.CancelBack();
  }
});
```

### Looping patterns
UIForge does not currently expose Count + Index expressions for focusables. For script iteration, keep your own registration list or query your own UI object sets.

### Complete example
```js
function setupSettingsUI(runtime) {
  const ui = runtime.objects.UIForge.getFirstInstance();
  if (!ui) return;

  ui.PushFocusGroup("Settings");
  ui.RegisterHotkey("", "lb", "slider_dec", "Settings");
  ui.RegisterHotkey("", "rb", "slider_inc", "Settings");

  ui.addEventListener("OnHotkeyPressed", () => {
    const id = ui.ActiveHotkeyID();
    if (id === "slider_dec") {
      runtime.callFunction("DecVolume");
    } else if (id === "slider_inc") {
      runtime.callFunction("IncVolume");
    }
  });
}
```

## 19. Feature Deep-Dive: Spatial Navigation Tuning
Spatial mode picks the nearest valid element in the requested direction using score:

$score = primaryDistance + (perpendicularDistance * spatialBias)$

### Practical tuning presets
| UI Layout | Suggested spatialBias | Why |
|---|---|---|
| Tight vertical list | 1.5 to 2.0 | Keeps vertical movement natural |
| Grid inventory | 2.0 to 3.0 | Reduces accidental diagonal picks |
| Radial menu | 1.0 to 1.5 | Allows looser directional transitions |

### Example tuning flow
```text
Event: On settings opened
  Action: Set UIForge.SpatialBias property -> 2.5

Event: UIForge.OnNavigationMoved
  // Observe selected path and adjust bias in playtests
```

### Integration detail with ScrollCraft and SliderForge
- Use spatial mode for entering controls.
- Use hotkeys for step changes once focused.
- Keep wrap enabled for cyclical rows, disable for strict workflows.

## 20. Tips and Common Mistakes
- **Do not mix automatic and manual polling for the same device path** unless you intentionally merge flows.
- **Keep layer names stable** when relying on auto layer grouping.
- **Register and unregister dynamic elements** to prevent stale navigation references.
- **Use group-scoped hotkeys** to avoid global collisions.
- **Intercept back in the same event flow** using `CancelBack` before UIDirector auto back runs.
- **Test with wrap on and off** because user expectation differs by screen type.
- **Tune `spatialBias` per screen family** instead of using one global value for everything.
- **Use debugger fields during preview** before assuming logic is wrong.
- **If UIDirector object name differs, update `uidirectorObject` property**.
- **If Gamepad or Touch object names differ, update their properties** to match project names.
