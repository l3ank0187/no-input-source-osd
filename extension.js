const { Gio, Meta, Shell } = imports.gi;
const Main = imports.ui.main;
const KeyboardUI = imports.ui.status.keyboard;

let _inputSourceManager = null;

function _switchNoPopup(direction) {
    const mgr = _inputSourceManager;
    const sourceIndexes = Object.keys(mgr._inputSources);
    if (sourceIndexes.length < 2) return;

    const is = mgr._currentSource;
    let nextIndex = 0;
    if (is) {
        const i = sourceIndexes.indexOf(is.index.toString());
        nextIndex = (i + direction + sourceIndexes.length) % sourceIndexes.length;
    }
    // activate(false) = switch without showing InputSourcePopup
    mgr._inputSources[sourceIndexes[nextIndex]].activate(false);
}

function enable() {
    try {
        _inputSourceManager = KeyboardUI.getInputSourceManager();

        // The keybinding in keyboard.js was registered with .bind(this) at constructor
        // time, so patching _switchInputSource has no effect. We must remove and
        // re-register the keybinding to bypass InputSourcePopup entirely.
        const kbSettings = new Gio.Settings({ schema_id: 'org.gnome.desktop.wm.keybindings' });

        Main.wm.removeKeybinding('switch-input-source');
        Main.wm.removeKeybinding('switch-input-source-backward');

        Main.wm.addKeybinding(
            'switch-input-source',
            kbSettings,
            Meta.KeyBindingFlags.NONE,
            Shell.ActionMode.ALL,
            () => _switchNoPopup(1)
        );
        Main.wm.addKeybinding(
            'switch-input-source-backward',
            kbSettings,
            Meta.KeyBindingFlags.IS_REVERSED,
            Shell.ActionMode.ALL,
            () => _switchNoPopup(-1)
        );

        log('[no-input-source-osd] enabled');
    } catch (e) {
        log(`[no-input-source-osd] enable error: ${e}`);
    }
}

function disable() {
    try {
        Main.wm.removeKeybinding('switch-input-source');
        Main.wm.removeKeybinding('switch-input-source-backward');

        if (_inputSourceManager) {
            const kbSettings = new Gio.Settings({ schema_id: 'org.gnome.desktop.wm.keybindings' });
            Main.wm.addKeybinding(
                'switch-input-source',
                kbSettings,
                Meta.KeyBindingFlags.NONE,
                Shell.ActionMode.ALL,
                _inputSourceManager._switchInputSource.bind(_inputSourceManager)
            );
            Main.wm.addKeybinding(
                'switch-input-source-backward',
                kbSettings,
                Meta.KeyBindingFlags.IS_REVERSED,
                Shell.ActionMode.ALL,
                _inputSourceManager._switchInputSource.bind(_inputSourceManager)
            );
            _inputSourceManager = null;
        }
    } catch (e) {
        log(`[no-input-source-osd] disable error: ${e}`);
    }

    log('[no-input-source-osd] disabled');
}

function init() {}
