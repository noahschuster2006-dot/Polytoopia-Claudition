// Shardlands desktop shell: runs the game in its own window, fully offline.
// Saves and settings live in the app's own data folder (%APPDATA%\Shardlands on Windows).
const { app, BrowserWindow, Menu, session, shell } = require('electron');
const path = require('path');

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
  createWindow();
});
app.on('window-all-closed', () => app.quit());
