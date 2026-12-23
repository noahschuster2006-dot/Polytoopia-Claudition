// Shardlands desktop shell: runs the game in its own window, fully offline.
// Saves and settings live in the app's own data folder (%APPDATA%\Shardlands on Windows).
const { app, BrowserWindow, Menu, session, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { ensureShortcuts } = require('./shortcuts');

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

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});
app.whenReady().then(() => {
  // fully offline: no spell-check dictionary downloads
  session.defaultSession.setSpellCheckerEnabled(false);
  if (process.platform === 'win32') app.setAppUserModelId(APP_ID);
  createWindow();
  // first launch on Windows: Desktop and Start menu shortcuts for the app and for the browser version
  if (app.isPackaged && process.platform === 'win32') {
    setTimeout(() => {
      try {
        ensureShortcuts({
          platform: process.platform, exePath: process.execPath, appId: APP_ID,
          gameIndex: path.join(__dirname, 'game', 'index.html'),
          desktopDir: app.getPath('desktop'),
          startMenuDir: path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
          tempDir: os.tmpdir(), dataDir: app.getPath('userData'), fs, shell,
        });
      } catch (e) { /* shortcuts are a nicety; never stop the game over them */ }
    }, 1500);
  }
});
app.on('window-all-closed', () => app.quit());
