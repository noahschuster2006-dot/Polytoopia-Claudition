#!/usr/bin/env node
/* Builds the Chromebook download: a zip with the game, a launcher page, the wiki and an
   illustrated read-me. Chromebooks run the game in Chrome itself (with its GPU and touchpad
   gestures), so nothing needs installing: unzip in the Files app and open "Play Shardlands".

     node tools/build_chromebook.js [out.zip]     (default: dist/Shardlands-Chromebook.zip)

   No dependencies: the zip is written with Node's own zlib. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'dist', 'Shardlands-Chromebook.zip'));

// ---- the files: the game goes in game/, the pages you open sit on top ----
const files = [];
const add = (name, data) => files.push({ name: 'Shardlands/' + name, data: Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8') });
const addTree = (dir, as) => {
  for (const f of fs.readdirSync(path.join(root, dir)).sort()) {
    const p = path.join(dir, f), st = fs.statSync(path.join(root, p));
    if (st.isDirectory()) addTree(p, as + '/' + f); else add(as + '/' + f, fs.readFileSync(path.join(root, p)));
  }
};
for (const f of ['index.html', 'wiki.html', 'manifest.webmanifest']) add('game/' + f, fs.readFileSync(path.join(root, f)));
for (const d of ['css', 'js', 'icons']) addTree(d, 'game/' + d);

const opener = (title, to, what) => '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>' + title + '</title>' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<meta http-equiv="refresh" content="0; url=' + to + '">' +
  '<style>body{margin:0;height:100vh;display:grid;place-items:center;font:600 18px system-ui,sans-serif;color:#fff;background:linear-gradient(#ff8fb1,#ffb86b)}a{color:#fff}</style>' +
  '</head><body><p>Opening ' + what + '&hellip; <a href="' + to + '">click here</a> if nothing happens.</p></body></html>\n';
add('Play Shardlands.html', opener('Shardlands', 'game/index.html', 'Shardlands'));
add('Game Wiki.html', opener('Shardlands Wiki', 'game/wiki.html', 'the Shardlands wiki'));

const key = k => '<kbd>' + k + '</kbd>';
const row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
add('Read me - Chromebook.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shardlands for Chromebook</title>
<link rel="icon" href="game/icons/icon-192.png">
<style>
  body { margin: 0; font: 16px/1.55 system-ui, 'Segoe UI', Roboto, sans-serif; color: #e9f3ff; background: #10243a; }
  header { padding: 34px 24px 26px; text-align: center; background: linear-gradient(#ff8fb1, #ffb86b); color: #fff; }
  header img { width: 96px; height: 96px; border-radius: 22px; box-shadow: 0 8px 24px rgba(120, 30, 80, .35); }
  header h1 { margin: 12px 0 2px; font-weight: 300; letter-spacing: 8px; font-size: 38px; }
  header p { margin: 0; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; font-size: 13px; }
  main { max-width: 780px; margin: 0 auto; padding: 8px 20px 40px; }
  h2 { margin: 30px 0 10px; font-size: 22px; color: #ffd45a; }
  ol, ul { padding-left: 22px; } li { margin: 6px 0; }
  .play { display: inline-block; margin: 14px 0 4px; padding: 14px 30px; border-radius: 16px; font-size: 20px; font-weight: 800; color: #fff; text-decoration: none;
    background: linear-gradient(#5ee07a, #2eb84e); box-shadow: 0 5px 0 #1e8a38, 0 10px 20px rgba(0,0,0,.3); }
  table { width: 100%; border-collapse: collapse; margin: 6px 0; }
  td { padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,.1); vertical-align: top; } td:first-child { width: 42%; font-weight: 700; }
  kbd { display: inline-block; min-width: 1.4em; padding: 1px 7px; border-radius: 6px; text-align: center; font: 700 14px system-ui, sans-serif; color: #10243a; background: #e9f3ff; box-shadow: 0 2px 0 #8aa4c0; }
  .note { padding: 12px 16px; border-radius: 14px; background: rgba(255, 212, 90, .12); border: 1px solid rgba(255, 212, 90, .35); }
  .dim { color: #a9c1da; }
</style></head><body>
<header><img src="game/icons/icon-192.png" alt=""><h1>SHARDLANDS</h1><p>for Chromebook</p></header>
<main>
  <p style="text-align:center"><a class="play" href="game/index.html">&#9654; Play Shardlands</a><br><span class="dim">Runs in Chrome, offline, no install needed.</span></p>

  <h2>1. Unzip it</h2>
  <ol>
    <li>Open the <b>Files</b> app and go to <b>Downloads</b>.</li>
    <li>Right-click <b>Shardlands-Chromebook.zip</b> (tap the touchpad with two fingers) and choose <b>Extract all</b>.
      <span class="dim">On an older Chromebook without Extract all: double-click the zip, then drag the <b>Shardlands</b> folder into <b>My files</b>.</span></li>
    <li>You can delete the zip afterwards. Keep the <b>Shardlands</b> folder: it is the game.</li>
  </ol>

  <h2>2. Play</h2>
  <ol>
    <li>Open the <b>Shardlands</b> folder and double-click <b>Play Shardlands</b>. It opens in Chrome.</li>
    <li>Press the <b>full-screen key</b> on the top row of the keyboard (the rectangle, where F4 would be), or ${key('F')} during a match, to fill the screen.</li>
    <li>Press ${key('Ctrl')} + ${key('D')} to bookmark the game, so next time it is one click away on the bookmarks bar.</li>
  </ol>

  <h2>Touchpad</h2>
  <table>
    ${row('Move the map', 'Swipe with two fingers, the way you scroll a page')}
    ${row('Zoom', 'Pinch with two fingers, or ' + key('+') + ' / ' + key('-'))}
    ${row('Select, move, attack', 'Tap (or click) a unit, a town, a tile or a white dot')}
    ${row('Let go of a selection', 'Tap with two fingers (right-click)')}
    ${row('Read what a button does', 'Rest the pointer on it')}
    ${row('City hub', 'Zoom all the way into one of your cities')}
  </table>
  <p class="dim">A mouse works too: drag to move the map and scroll the wheel to zoom. Settings &rarr; <i>Two-finger swipe / scroll wheel</i> changes what swiping does.</p>

  <h2>Keyboard</h2>
  <table>
    ${row(key('&larr;') + ' ' + key('&uarr;') + ' ' + key('&darr;') + ' ' + key('&rarr;'), 'Move the map')}
    ${row(key('Space') + ' or ' + key('Enter'), 'End turn')}
    ${row(key('N'), 'Next unit that can still act')}
    ${row(key('T') + ' &middot; ' + key('D') + ' &middot; ' + key('L'), 'Tech tree &middot; Diplomacy &middot; Message log')}
    ${row(key('W'), 'Game wiki (Chromebook keyboards have no F1)')}
    ${row(key('R'), 'Realistic Army on or off')}
    ${row(key('F'), 'Full screen on or off')}
    ${row(key('Esc'), 'Menu, or close a window')}
  </table>

  <h2>Your saves</h2>
  <p>Saves, unlocked skins and records are kept by Chrome on this Chromebook, wherever the folder sits. They stay when you update the game folder, but clearing Chrome's <i>Cookies and other site data</i> erases them, and they do not move to other devices. The game autosaves at the end of each of your turns; <b>Save Game</b> in the menu has six named slots.</p>

  <h2>If something is not right</h2>
  <ul>
    <li><b>The file opens in another app or as text:</b> right-click <b>Play Shardlands</b> &rarr; <b>Open with</b> &rarr; <b>Chrome</b>.</li>
    <li><b>Nothing opens on a school or work Chromebook:</b> some managed Chromebooks block pages saved on the device. Only the administrator can allow it.</li>
    <li><b>It feels slow:</b> on a Chromebook the game runs in <i>Performance mode</i> by itself (Settings &rarr; Performance mode): the map redraws 30 times a second while nothing moves, with lighter mist and weather. It also lowers its own resolution when frames come slowly. You can also turn off <i>Skin particle effects</i>, turn on <i>Skip AI animations</i>, close other tabs, and plug in the charger (battery saver slows a Chromebook down).</li>
    <li><b>Swiping zooms instead of moving the map:</b> Settings &rarr; <i>Two-finger swipe / scroll wheel</i> &rarr; <i>Moves the map</i>.</li>
  </ul>
  <p class="note">Shardlands is an original strategy game. Open <b>Game Wiki</b> in the folder (or press ${key('W')} in the game) for every rule, unit, tech and faction.</p>
</main></body></html>
`);

// ---- a plain zip (deflate), written by hand ----
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = b => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const now = new Date(), dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
const parts = [], central = [];
let offset = 0;
for (const f of files) {
  const name = Buffer.from(f.name, 'utf8'), crc = crc32(f.data), def = zlib.deflateRawSync(f.data, { level: 9 });
  const store = def.length >= f.data.length, body = store ? f.data : def, method = store ? 0 : 8;
  const lh = Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(method, 8);
  lh.writeUInt16LE(dosTime, 10); lh.writeUInt16LE(dosDate, 12); lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(f.data.length, 22);
  lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
  const ch = Buffer.alloc(46);
  ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(0x0314, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(method, 10);
  ch.writeUInt16LE(dosTime, 12); ch.writeUInt16LE(dosDate, 14); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(f.data.length, 24);
  ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE((0o100644 << 16) >>> 0, 38); ch.writeUInt32LE(offset, 42);
  parts.push(lh, name, body); central.push(ch, name);
  offset += lh.length + name.length + body.length;
}
const cd = Buffer.concat(central), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat([...parts, cd, end]));
console.log('built', out, files.length, 'files', (fs.statSync(out).size / 1048576).toFixed(2) + ' MB');
