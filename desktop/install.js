// Running straight from the downloaded zip. When Shardlands.exe is double-clicked inside the zip,
// Windows unpacks the zip into a temporary folder and runs it from there; that folder is wiped
// later, so a shortcut to it would break. Instead the game installs itself: it copies its folder to
// %LOCALAPPDATA%\Programs\Shardlands (no administrator rights needed), and the shortcuts and the
// next launch use that copy.
const path = require('path');

// is this exe running from a temporary unzip (Windows' own zip folders, WinRAR or 7-Zip)?
function tempRun(exePath, tmpDir, fs) {
  const real = p => { try { return fs.realpathSync.native(p); } catch (e) { return p; } };
  const low = p => String(p || '').replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();
  const exe = low(real(exePath)), tmp = low(real(tmpDir));
  if (tmp && exe.startsWith(tmp + '\\')) return true;
  return /\\temp\\(temp\d+_[^\\]*|rar\$[^\\]*|7z[^\\]*)\\/.test(exe);
}

// where the game installs itself for this Windows user
function installDir(localAppData) {
  return path.join(localAppData, 'Programs', 'Shardlands');
}

// copy the whole app folder next to its final place, then swap it in, so a failed copy never
// leaves a half-installed game behind
async function copyApp(src, dest, fsp, join) {
  join = join || path.join;
  const fresh = dest + '.new', old = dest + '.old';
  await fsp.rm(fresh, { recursive: true, force: true });
  await fsp.mkdir(join(fresh, '..'), { recursive: true });
  await fsp.cp(src, fresh, { recursive: true, force: true });
  await fsp.rm(old, { recursive: true, force: true });
  let hadOld = false;
  try { await fsp.rename(dest, old); hadOld = true; } catch (e) { if (e.code !== 'ENOENT') throw e; }
  try { await fsp.rename(fresh, dest); } catch (e) { if (hadOld) await fsp.rename(old, dest).catch(() => {}); throw e; }
  if (hadOld) await fsp.rm(old, { recursive: true, force: true }).catch(() => {});
  return dest;
}

module.exports = { tempRun, installDir, copyApp };
