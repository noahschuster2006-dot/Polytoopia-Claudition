// Draws the home-screen icons from the game's own art: node tools/make_icons.js (needs Playwright)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(root, 'index.html')); await p.waitForTimeout(800);
  const out = await p.evaluate(() => {
    const A = SL.Art;
    const make = (size, pad) => {
      const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, size);
      g.addColorStop(0, '#f2569c'); g.addColorStop(0.45, '#f9a58e'); g.addColorStop(0.8, '#fbc48c'); g.addColorStop(1, '#7fd2e0');
      x.fillStyle = g; x.fillRect(0, 0, size, size);
      const k = size / 512 * (1 - pad * 2);
      x.save(); x.translate(size / 2, size / 2 + 58 * k); x.scale(k * 2.45, k * 2.45);
      // a little floating shard: a ring of land blocks round a town, water at the front
      const iso = (i, j) => [(i - j) * A.TW / 2, (i + j) * A.TH / 2];
      const tiles = [[-1, -1], [0, -1], [-1, 0], [1, -1], [-1, 1], [0, 0], [1, 0], [0, 1], [1, 1]];
      for (const [i, j] of tiles) { const [cx, cy] = iso(i, j); A.drawLandBlock(x, cx, cy - 16, 1, (i + j) % 2 ? '#6cc04a' : '#7ccf56', i * 7 + j * 3 + 11); }
      const [tx, ty] = iso(0, 0);
      A.drawCity(x, tx, ty - 16, 1, { faction: 'valdren', level: 4, style: SL.FACTIONS.valdren.city, primary: '#3a8ee8', secondary: '#f4f0e0', t: 0, ground: '#7ccf56', seed: 5, capital: true });
      x.restore();
      // a crystal shard above the town
      const sx = size / 2, sy = size * (0.5 - (0.5 - pad) * 0.66), sh = size * (1 - pad * 2) * 0.1;
      x.save(); x.shadowColor = 'rgba(255,255,255,.9)'; x.shadowBlur = size * 0.05;
      const face = (pts, col) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fillStyle = col; x.fill(); };
      face([sx, sy - sh, sx + sh * 0.42, sy, sx, sy + sh * 0.9], '#8fe8ff');
      x.shadowBlur = 0;
      face([sx, sy - sh, sx - sh * 0.42, sy, sx, sy + sh * 0.9], '#d6f8ff');
      face([sx, sy - sh, sx + sh * 0.42, sy, sx + sh * 0.12, sy - sh * 0.1], '#5ad0ff');
      x.restore();
      return c.toDataURL('image/png');
    };
    return { i192: make(192, 0.02), i512: make(512, 0.02), apple: make(180, 0.02), mask: make(512, 0.12) };
  });
  const save = (n, d) => fs.writeFileSync(path.join(root, 'icons', n), Buffer.from(d.split(',')[1], 'base64'));
  save('icon-192.png', out.i192); save('icon-512.png', out.i512); save('apple-touch-icon.png', out.apple); save('icon-maskable-512.png', out.mask);
  await b.close(); console.log('icons written');
})();
