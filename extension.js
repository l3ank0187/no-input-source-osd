import Gio from 'gi://Gio';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Keyboard from 'resource:///org/gnome/shell/ui/status/keyboard.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

export default class NoInputSourceOSD extends Extension {
    _inputSourceManager = null;

    _switchNoPopup(direction) {
        const mgr = this._inputSourceManager;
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

    enable() {
        try {
            this._inputSourceManager = Keyboard.getInputSourceManager();

            const kbSettings = new Gio.Settings({ schema_id: 'org.gnome.desktop.wm.keybindings' });

            Main.wm.removeKeybinding('switch-input-source');
            Main.wm.removeKeybinding('switch-input-source-backward');

            Main.wm.addKeybinding(
                'switch-input-source',
                kbSettings,
                Meta.KeyBindingFlags.NONE,
                Shell.ActionMode.ALL,
                () => this._switchNoPopup(1)
            );
            Main.wm.addKeybinding(
                'switch-input-source-backward',
                kbSettings,
                Meta.KeyBindingFlags.IS_REVERSED,
                Shell.ActionMode.ALL,
                () => this._switchNoPopup(-1)
            );

            console.log('[no-input-source-osd] enabled');
        } catch (e) {
            console.error(`[no-input-source-osd] enable error: ${e}`);
        }
    }

    disable() {
        try {
            Main.wm.removeKeybinding('switch-input-source');
            Main.wm.removeKeybinding('switch-input-source-backward');

            if (this._inputSourceManager) {
                const kbSettings = new Gio.Settings({ schema_id: 'org.gnome.desktop.wm.keybindings' });
                Main.wm.addKeybinding(
                    'switch-input-source',
                    kbSettings,
                    Meta.KeyBindingFlags.NONE,
                    Shell.ActionMode.ALL,
                    this._inputSourceManager._switchInputSource.bind(this._inputSourceManager)
                );
                Main.wm.addKeybinding(
                    'switch-input-source-backward',
                    kbSettings,
                    Meta.KeyBindingFlags.IS_REVERSED,
                    Shell.ActionMode.ALL,
                    this._inputSourceManager._switchInputSource.bind(this._inputSourceManager)
                );
                this._inputSourceManager = null;
            }
        } catch (e) {
            console.error(`[no-input-source-osd] disable error: ${e}`);
        }

        console.log('[no-input-source-osd] disabled');
    }
}
