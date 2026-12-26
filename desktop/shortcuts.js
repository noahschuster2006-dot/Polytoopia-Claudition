// First-launch shortcuts on Windows: the first time Shardlands.exe runs from a folder it puts two
// shortcuts on the Desktop and in the Start menu (and when it installs itself from the zip, see
// install.js, it puts them there again, pointing at the installed copy):
//   Shardlands            - opens the app
//   Shardlands (Browser)  - opens the same game's home page in the default web browser
// Shortcuts the player deletes are left deleted. If the game folder is moved, the shortcuts that
// still exist are pointed at the new place on the next launch.
const path = require('path');

const STATE = 'shortcuts.json';

// d: { platform, exePath, gameIndex, desktopDir, startMenuDir, tempDir, dataDir, fs, shell, appId, install }
function ensureShortcuts(d) {
  if (d.platform !== 'win32') return { skipped: 'not windows' };
  const low = p => path.win32.normalize(p).toLowerCase();
  // run straight out of the zip, Windows unpacks it into a temp folder that is wiped later
  if (d.tempDir && low(d.exePath).startsWith(low(d.tempDir) + '\\')) return { skipped: 'running from a temporary folder' };

  const statePath = path.join(d.dataDir, STATE);
  let state = null;
  try { state = JSON.parse(d.fs.readFileSync(statePath, 'utf8')); } catch (e) { /* first launch */ }

  const appDir = path.win32.dirname(d.exePath);
  const links = [];
  for (const dir of [d.desktopDir, d.startMenuDir]) {
    if (!dir) continue;
    links.push({
      file: path.win32.join(dir, 'Shardlands.lnk'),
      opts: { target: d.exePath, cwd: appDir, description: 'Play Shardlands', icon: d.exePath, iconIndex: 0, appUserModelId: d.appId },
    });
    links.push({
      file: path.win32.join(dir, 'Shardlands (Browser).lnk'),
      opts: { target: d.gameIndex, cwd: path.win32.dirname(d.gameIndex), description: 'Play Shardlands in your web browser', icon: d.exePath, iconIndex: 0 },
    });
  }

  const made = [];
  if (!state || d.install) {
    // first launch, or a fresh install from the downloaded zip: make them all
    for (const l of links) {
      try { if (d.shell.writeShortcutLink(l.file, d.fs.existsSync(l.file) ? 'replace' : 'create', l.opts)) made.push(l.file); } catch (e) { /* keep going */ }
    }
  } else if (low(state.exe || '') !== low(d.exePath)) {
    // the folder moved: repoint the shortcuts that are still there, never bring back deleted ones
    const had = new Set((state.links || []).map(low));
    for (const l of links) {
      if (!had.has(low(l.file)) || !d.fs.existsSync(l.file)) continue;
      try { if (d.shell.writeShortcutLink(l.file, 'replace', l.opts)) made.push(l.file); } catch (e) { /* keep going */ }
    }
  } else {
    return { skipped: 'already set up' };
  }

  if (!state && !made.length) return { made }; // nothing could be made: try again next launch
  const keep = state && !d.install ? (state.links || []).filter(f => d.fs.existsSync(f)) : [];
  const all = [...new Set([...keep, ...made])];
  try {
    d.fs.mkdirSync(d.dataDir, { recursive: true });
    d.fs.writeFileSync(statePath, JSON.stringify({ v: 1, exe: d.exePath, links: all }, null, 2));
  } catch (e) { /* not fatal */ }
  return { made };
}

module.exports = { ensureShortcuts };
