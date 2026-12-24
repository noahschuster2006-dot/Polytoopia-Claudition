// Shardlands desktop shell: runs the game in its own window, fully offline.
// Saves and settings live in the app's own data folder (%APPDATA%\Shardlands on Windows).
const { app, BrowserWindow, Menu, Notification, session, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');
const { ensureShortcuts } = require('./shortcuts');
const { tempRun, installDir, copyApp } = require('./install');

const APP_ID = 'Shardlands.Game';

if (!app.requestSingleInstanceLock()) app.quit();

// draw with the graphics card even on drivers Chromium is unsure about, for a smooth frame rate
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1366,
    height: 840,
    minWidth: 800,
    minHeight: 560,
    show: false,
    title: 'Shardlands',
    backgroundColor: '#10243a',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, 'game', 'index.html'));

  // F11 toggles full screen
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    }
  });
  // the game never leaves its own pages; any web link opens in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    // the wiki's ↗ button: open the game's own wiki page in the system browser
    else if (/^file:/i.test(url) && /\/game\/wiki\.html(#|$)/i.test(url)) shell.openExternal(url.split('#')[0]);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:')) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });
  win.on('closed', () => { win = null; });
}

// the Desktop and Start menu shortcuts for the copy of the game at exePath
function shortcutsFor(exePath, install) {
  const appDir = path.dirname(process.execPath);
  const gameIndex = path.join(path.dirname(exePath), path.relative(appDir, __dirname), 'game', 'index.html');
  const r = ensureShortcuts({
    platform: process.platform, exePath, appId: APP_ID, gameIndex, install,
    desktopDir: app.getPath('desktop'),
    startMenuDir: path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    tempDir: install ? null : os.tmpdir(), dataDir: app.getPath('userData'), fs, shell,
  });
  return r && r.made ? r.made : [];
}

// double-clicked inside the downloaded zip: install into the user's own Programs folder, put the
// shortcuts there, and start the installed copy. If anything goes wrong the game just runs from
// here: the caller opens the game window, then closes the note (closing the last window first
// would end the app).
async function installFromZip() {
  const src = path.dirname(process.execPath);
  const dest = installDir(process.env.LOCALAPPDATA || path.join(app.getPath('home'), 'AppData', 'Local'));
  const note = new BrowserWindow({ width: 440, height: 200, frame: false, resizable: false, center: true, backgroundColor: '#10243a', title: 'Shardlands', icon: path.join(__dirname, 'icon.png'), webPreferences: { sandbox: true, contextIsolation: true } });
  note.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<body style="margin:0;height:100vh;display:grid;place-items:center;background:#10243a;color:#fff;font:600 17px Segoe UI,sans-serif;text-align:center">' +
    '<div><div style="font:900 30px Segoe UI,sans-serif;letter-spacing:3px;color:#8fe0ff">SHARDLANDS</div><p>Setting up the game and a Desktop shortcut&hellip;</p><p style="opacity:.7;font-size:13px">This takes a few seconds, once.</p></div></body>'));
  try {
    await copyApp(src, dest, fs.promises);
    const exe = path.join(dest, path.basename(process.execPath));
    const made = shortcutsFor(exe, true);
    app.releaseSingleInstanceLock();
    spawn(exe, made.length ? ['--shortcuts-made'] : [], { cwd: dest, detached: true, stdio: 'ignore' }).unref();
    setTimeout(() => app.exit(0), 300);
    return { ok: true, note };
  } catch (e) {
    return { ok: false, note };
  }
}

// a one-time note that the shortcuts are there
function toldShortcuts() {
  try { if (Notification.isSupported()) new Notification({ title: 'Shardlands', body: 'A Shardlands shortcut is now on your Desktop and in the Start menu.', icon: path.join(__dirname, 'icon.png') }).show(); } catch (e) { /* not important */ }
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});
app.whenReady().then(async () => {
  // fully offline: no spell-check dictionary downloads
  session.defaultSession.setSpellCheckerEnabled(false);
  if (process.platform === 'win32') app.setAppUserModelId(APP_ID);
  const win32 = app.isPackaged && process.platform === 'win32';
  // started from inside the zip: install, make the shortcuts and hand over to the installed copy
  let setup = null;
  if ((win32 || process.env.SHARDLANDS_TEST_INSTALL) && tempRun(process.execPath, os.tmpdir(), fs)) {
    setup = await installFromZip();
    if (setup.ok) return;
  }
  createWindow();
  if (setup && !setup.note.isDestroyed()) setup.note.close();
  if (process.argv.includes('--shortcuts-made')) setTimeout(toldShortcuts, 2500);
  // first launch from a folder on Windows: Desktop and Start menu shortcuts for the app and for the
  // browser version
  if (win32) {
    setTimeout(() => {
      try { if (shortcutsFor(process.execPath, false).length) toldShortcuts(); } catch (e) { /* shortcuts are a nicety; never stop the game over them */ }
    }, 1500);
  }
});
app.on('window-all-closed', () => app.quit());
