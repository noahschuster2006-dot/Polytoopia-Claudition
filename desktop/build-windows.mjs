// Builds the Windows download: a portable folder with Shardlands.exe, zipped.
//   cd desktop && npm install && npm run build:win
// Output: desktop/dist/win32-x64/Shardlands-Windows.zip (unzip anywhere, double-click Shardlands.exe)
// (node build-windows.mjs x64 linux builds the same app for Linux, handy for testing)
import { packager } from '@electron/packager';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const arch = process.argv[2] || 'x64';
const platform = process.argv[3] || 'win32';
const dist = path.join(here, 'dist', platform + '-' + arch);
const stage = path.join(dist, 'stage');
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(stage, 'game'), { recursive: true });

// the app: the desktop shell plus a copy of the game
fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({
  name: pkg.name, productName: pkg.productName, version: pkg.version, description: pkg.description, main: 'main.js',
}, null, 2));
for (const f of ['main.js', 'shortcuts.js', 'install.js', 'icon.png']) fs.copyFileSync(path.join(here, f), path.join(stage, f));
for (const f of ['index.html', 'wiki.html', 'manifest.webmanifest']) fs.copyFileSync(path.join(root, f), path.join(stage, 'game', f));
for (const d of ['css', 'js', 'icons']) fs.cpSync(path.join(root, d), path.join(stage, 'game', d), { recursive: true });

const [appDir] = await packager({
  dir: stage,
  out: dist,
  name: 'Shardlands',
  executableName: 'Shardlands',
  platform,
  arch,
  electronVersion: pkg.devDependencies.electron.replace(/^[^\d]*/, ''),
  appVersion: pkg.version,
  buildVersion: pkg.version,
  appCopyright: 'Shardlands',
  icon: path.join(here, 'icon.ico'),
  asar: false, // keep the game files readable so "Play in browser.html" can open them
  overwrite: true,
  prune: false,
  win32metadata: { ProductName: 'Shardlands', FileDescription: 'Shardlands', InternalName: 'Shardlands', OriginalFilename: 'Shardlands.exe', CompanyName: 'Shardlands' },
});

// keep only the English UI strings of the runtime (the game has its own text)
const loc = path.join(appDir, 'locales');
if (fs.existsSync(loc)) for (const f of fs.readdirSync(loc)) if (f !== 'en-US.pak') fs.rmSync(path.join(loc, f));

// a backup way to play: open the same game in the normal web browser
fs.writeFileSync(path.join(appDir, 'Play in browser.html'),
  '<!DOCTYPE html><meta charset="utf-8"><title>Shardlands</title>' +
  '<meta http-equiv="refresh" content="0; url=resources/app/game/index.html">' +
  '<p>Opening Shardlands&hellip; <a href="resources/app/game/index.html">click here</a> if nothing happens.</p>\n');
// the game wiki, readable in the browser without starting the game
fs.writeFileSync(path.join(appDir, 'Game Wiki.html'),
  '<!DOCTYPE html><meta charset="utf-8"><title>Shardlands Wiki</title>' +
  '<meta http-equiv="refresh" content="0; url=resources/app/game/wiki.html">' +
  '<p>Opening the Shardlands wiki&hellip; <a href="resources/app/game/wiki.html">click here</a> if nothing happens.</p>\n');
fs.writeFileSync(path.join(appDir, 'README.txt'), [
  'SHARDLANDS for Windows',
  '======================',
  '',
  'How to play (either way works)',
  '  A. Quickest: open the zip and double-click Shardlands.exe. The game sets itself up in',
  '     your own Programs folder (%LOCALAPPDATA%\\Programs\\Shardlands, no administrator',
  '     needed), puts a Shardlands shortcut on your Desktop and in the Start menu, and opens.',
  '     From then on, play from the Desktop shortcut.',
  '  B. Or unzip this whole folder anywhere (right-click the zip, Extract All) and',
  '     double-click Shardlands.exe there. The first time, it puts the shortcuts on your',
  '     Desktop and in the Start menu, pointing at that folder.',
  '',
  'Shortcuts',
  '  The game makes two shortcuts, on your Desktop and in the Start menu:',
  '    Shardlands            - opens the game app',
  '    Shardlands (Browser)  - opens the game in your web browser',
  '  Delete any you do not want; they will not come back (unless you set the game up',
  '  again from the zip). If you move the game folder, open Shardlands.exe from the new',
  '  place once and the shortcuts follow it.',
  '',
  'Removing the game',
  '  Delete the shortcuts and the game folder (for way A: %LOCALAPPDATA%\\Programs\\Shardlands).',
  '  Saves are in %APPDATA%\\Shardlands.',
  '',
  'First launch',
  '  Windows may show "Windows protected your PC", because the game is not from a',
  '  registered publisher. Click "More info", then "Run anyway". It only asks once.',
  '',
  'Game wiki',
  '  Every rule, unit, tech and faction is explained in the wiki. Press F1 or the',
  '  book button in the game, or open "Game Wiki.html" in this folder.',
  '',
  'Tips',
  '  F11 switches full screen on and off.',
  '  The game runs offline. Saves and settings are kept in %APPDATA%\\Shardlands.',
  '',
  'Backup',
  '  If the app will not start, double-click "Play in browser.html" to play the same',
  '  game in your web browser (saves there are kept by the browser).',
  '',
  'Needs Windows 10 or 11, 64-bit.',
  '',
].join('\r\n'));

// zip it
const zipName = platform === 'win32' ? 'Shardlands-Windows.zip' : `Shardlands-${platform}-${arch}.zip`;
const zip = path.join(dist, zipName);
const folder = path.basename(appDir), target = 'Shardlands';
fs.renameSync(appDir, path.join(dist, target));
if (process.platform === 'win32') {
  execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${path.join(dist, target)}' -DestinationPath '${zip}' -Force`], { stdio: 'inherit' });
} else {
  execFileSync('zip', ['-qry9', zip, target], { cwd: dist, stdio: 'inherit' });
}
fs.rmSync(stage, { recursive: true, force: true });
console.log('built', folder, '->', zip, (fs.statSync(zip).size / 1048576).toFixed(1) + ' MB');
