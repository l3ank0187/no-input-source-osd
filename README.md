# No Input Source OSD

GNOME Shell extension that suppresses the popup shown in the center of the screen when switching keyboard input sources (e.g. EN ↔ TH).

## The Problem

When pressing `Super+Space` or a custom keybinding to switch input source, GNOME Shell shows an `InputSourcePopup` in the center of the screen with a noticeable delay. There is no built-in setting to disable it.

## How It Works

GNOME Shell's `keyboard.js` registers the `switch-input-source` keybinding at constructor time using `.bind(this)`, so monkey-patching `_switchInputSource` after the fact has no effect. This extension:

1. Removes the original `switch-input-source` and `switch-input-source-backward` keybindings
2. Re-registers them with a custom handler that calls `activate(false)` directly — switching the input source silently with no popup and no delay
3. Restores the original keybindings on disable

## Compatibility

- GNOME Shell 42 (Ubuntu 22.04)

## Installation

```bash
git clone https://github.com/l3ank0187/no-input-source-osd.git \
  ~/.local/share/gnome-shell/extensions/no-input-source-osd@local

gsettings set org.gnome.shell disable-user-extensions false
gnome-extensions enable no-input-source-osd@local
```

## Note

If the popup reappears, check that `disable-user-extensions` has not been reset to `true` (can happen after a GNOME crash/safe mode):

```bash
gsettings get org.gnome.shell disable-user-extensions
# should be 'false'
```
