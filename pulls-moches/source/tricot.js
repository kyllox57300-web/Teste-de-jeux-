// ---------- Tricot : tout le dessin du jeu est fait de mailles ----------
const DPR = Math.min(2, window.devicePixelRatio || 1);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const shade = (c, k) => '#' + hex(c).map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join('');
const RATIO = .84; // hauteur d'une maille / largeur
const mailles = new Map();
function maille(col, w) { // une maille en V
  const k = col + w; let c = mailles.get(k); if (c) return c;
  const h = w * RATIO; c = mk(w + 2, h * 1.7 + 2);
  const g = c.getContext('2d'); g.translate(1, 1);
  for (const s of [-1, 1]) {
    g.save(); g.translate(w / 2 + s * w * .235, h * .78); g.rotate(s * .5);
    g.beginPath(); g.ellipse(0, 0, w * .245, h * .74, 0, 0, 7); g.fillStyle = shade(col, -.34); g.fill();
    g.beginPath(); g.ellipse(-w * .015, -h * .04, w * .2, h * .66, 0, 0, 7); g.fillStyle = col; g.fill();
    if (w > 7) { g.beginPath(); g.ellipse(-w * .05, -h * .14, w * .07, h * .42, 0, 0, 7); g.fillStyle = shade(col, .22); g.fill(); }
    g.restore();
  }
  mailles.set(k, c); return c;
}
// grille = lignes de couleurs (ou null) → canvas. s = largeur d'une maille en px écran
function tricote(grid, s, wrap) {
  const w = Math.max(2, Math.round(s * DPR)), h = w * RATIO, R = grid.length, C = grid[0].length;
  const c = mk(C * w, R * h + (wrap ? 0 : h * .7)), g = c.getContext('2d');
  if (wrap) { for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { g.fillStyle = shade(grid[y][x], -.45); g.fillRect(x * w, y * h, w + 1, h + 1); } }
  for (let y = wrap ? -1 : 0; y < R; y++) for (let x = 0; x < C; x++) {
    const col = grid[(y + R) % R][x]; if (col) g.drawImage(maille(col, w), x * w - 1, y * h - 1);
  }
  c.cw = c.width / DPR; c.ch = c.height / DPR; c.style.width = c.cw + 'px';
  return c;
}
const uni = (n, m, f) => Array.from({ length: m }, (_, y) => Array.from({ length: n }, (_, x) => typeof f === 'function' ? f(x, y) : f));

// ---------- Alphabet 5×7 ----------
const ABC = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111',
  D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
  G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111',
  J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
  M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110',
  P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
  V: '10001100011000110001100010101000100', W: '10001100011000110101101011101110001', X: '10001100010101000100010101000110001',
  Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111', '0': '01110100011001110101110011000101110',
  '1': '00100011000010000100001000010001110', '2': '01110100010000100110010001000011111', '3': '11110000010000101110000010000111110',
  '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110', '6': '01110100001000011110100011000101110',
  '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010000101110',
  '!': '00100001000010000100001000000000100', '?': '01110100010000100110001000000000100', "'": '00100001000100000000000000000000000',
  '-': '00000000000000011111000000000000000', ' ': '00000000000000000000000000000000000', '+': '00000001000010011111001000010000000'
};
// texte tricoté sur une bande, largeur max en px écran
function titre(txt, maxW, opt = {}) {
  const lines = txt.split('\n'), n = Math.max(...lines.map(l => l.length)) * 6 + 5;
  const { a = '#f6e9cf', b = '#c4283b', c = '#eeb02c' } = opt;
  const H = lines.length * 10 + 3, g = uni(n, H, (x, y) => y === 0 || y === H - 1 ? ((x & 1) ? c : a) : b);
  lines.forEach((l, i) => {
    const ox = Math.round((n - l.length * 6 + 1) / 2), oy = 3 + i * 10;
    [...l].forEach((ch, k) => {
      const acc = { 'É': 'E', 'È': 'E', 'Ê': 'E', 'À': 'A', 'Ô': 'O', 'Û': 'U', 'Ë': 'E', 'Î': 'I' }[ch], m = ABC[acc || ch] || ABC[' '];
      for (let j = 0; j < 35; j++) if (m[j] === '1') g[oy + (j / 5 | 0)][ox + k * 6 + j % 5] = a;
      if (acc) { const q = 'ÈÀ'.includes(ch) ? [1, 2] : 'ËÎ'.includes(ch) ? [1, 3] : [3, 2]; g[oy - 2][ox + k * 6 + q[0]] = a; g[oy - 2][ox + k * 6 + q[1]] = a; }
    });
  });
  return tricote(g, Math.min(opt.max || 9, maxW / n));
}

// ---------- Images tricotées à partir d'émojis ----------
const emGrids = new Map();
function emGrid(e, n) {
  const k = e + n; if (emGrids.has(k)) return emGrids.get(k);
  const c = mk(200, 200), g = c.getContext('2d', { willReadFrequently: true });
  g.font = '140px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c4283b'; g.fillText(e, 100, 104);
  const d = g.getImageData(0, 0, 200, 200).data; let x0 = 200, y0 = 200, x1 = 0, y1 = 0;
  for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const sz = Math.max(x1 - x0, (y1 - y0) * 1, 1) + 1, cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, rows = Math.round(n / RATIO);
  const out = uni(n, rows, (x, y) => {
    let r = 0, gg = 0, b = 0, a = 0, m = 0;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      const px = Math.floor(cx - sz / 2 + (x + (i + .5) / 5) * sz / n), py = Math.floor(cy - sz / 2 + (y + (j + .5) / 5) * sz / rows); m++;
      if (px < 0 || py < 0 || px > 199 || py > 199) continue;
      const q = (py * 200 + px) * 4, al = d[q + 3] / 255; r += d[q] * al; gg += d[q + 1] * al; b += d[q + 2] * al; a += al;
    }
    if (a / m < .42) return null;
    const v = [r / a, gg / a, b / a], mo = (v[0] + v[1] + v[2]) / 3;
    return '#' + v.map(z => Math.max(0, Math.min(255, Math.round((mo + (z - mo) * 1.18) / 12) * 12)).toString(16).padStart(2, '0')).join('');
  });
  emGrids.set(k, out); return out;
}
const sprites = new Map();
function sprite(e, n, s) { const k = e + n + '/' + s; if (!sprites.has(k)) sprites.set(k, tricote(emGrid(e, n), s)); return sprites.get(k); }
function pixels(rows, pal, s) { return tricote(rows.map(r => [...r].map(ch => pal[ch] || null)), s); }
function copie(c) { const o = mk(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); o.style.width = c.style.width; return o; }
const MITE = ['..n.....n..', '...n...n...', '.aa.nnn.aa.', 'aaaaonoaaaa', 'abbaannabba', 'abbbannbbba', 'aaaaannaaaa', '.aaannnaaa.', '..aa.n.aa..', '.....n.....'];

// ---------- Pulls ----------
const LAINES = [['#c4283b', '#f6e9cf', '#eeb02c'], ['#2f7fa8', '#f6e9cf', '#f08a4b'], ['#e9a21f', '#8c1728', '#f6e9cf'], ['#7b4a9e', '#f3c6d4', '#a6d36a'],
['#ee7f9b', '#7d1f43', '#f6e9cf'], ['#5aa845', '#f6e9cf', '#c4283b'], ['#e8703a', '#2a3f66', '#f6e9cf'], ['#3aa79a', '#f7d85c', '#a02b5c'],
['#8a5a3c', '#f6e9cf', '#e3a0a8'], ['#d8d2c4', '#c4283b', '#1d4d3d'], ['#2d3f78', '#eeb02c', '#e8e2f2'], ['#a9c437', '#6b2a7a', '#f6e9cf']];
const MOTIFS = ['🎄', '⛄', '🎅', '🎁', '🐧', '🦃', '🐱', '🍪', '⭐', '🔔', '🦊', '🍕', '🐻', '🦄', '🧀', '🐸'];
function pullGrid(p) {
  const [a, b, c] = p.or ? ['#eeb02c', '#fff3c9', '#c4283b'] : LAINES[p.l], W = 35, H = 30, m = emGrid(MOTIFS[p.m], 13), mr = m.length;
  return uni(W, H, (x, y) => {
    const dx = Math.abs(x - 17);
    if (y < 3) return dx <= 5 - (y ? 0 : 0) ? (y === 0 && dx <= 3 ? shade(c, -.35) : (x & 1 ? c : shade(c, -.14))) : null;
    const body = dx <= 9, out = y < 11 ? Math.min(17, 7 + (y - 3) * 1.5) : 17, sl = !body && dx <= out && (y < 9 || dx >= 11) && y < 26;
    if (!body && !sl) return null;
    if (sl && y > 22) return x & 1 ? c : shade(c, -.14);
    if (body && y > 26) return x & 1 ? c : shade(c, -.14);
    if (y === 3 && dx < 4) return c;
    if (sl && y > 12) { const z = y - 14; if (z === 0 || z === 6) return b; if (z > 0 && z < 6 && (dx + z) % 4 === 0) return c; return a; }
    if (body && y > 8 && y < 9 + mr) { const v = m[y - 9] && m[y - 9][x - 11]; if (v) return v; }
    if (y === 5 || y === 8) return (x + y) % 2 ? b : a;
    if (y === 6 || y === 7) return (x + (y === 7 ? 2 : 0)) % 4 < 2 ? b : c;
    if (y === 25 || y === 26) return (x + (y & 1) * 2) % 4 < 2 ? b : a;
    if (body && (dx === 9 || dx === 8) && y > 9 && y % 4 < 2) return c;
    return a;
  });
}
const pulls = new Map();
function pull(p, s = 3) { const k = [p.l, p.m, p.or ? 1 : 0, s].join(); if (!pulls.has(k)) pulls.set(k, tricote(pullGrid(p), s)); return pulls.get(k); }
// pull en cours de tricotage (f de 0 à 1, du bas vers le haut)
function pullPartiel(cv, p, f, s) {
  const full = pull(p, s), g = cv.getContext('2d');
  if (cv.width !== full.width) { cv.width = full.width; cv.height = full.height + 6 * DPR; cv.style.aspectRatio = cv.width + '/' + cv.height; }
  const h = full.height, y = Math.round(h * (1 - f));
  g.clearRect(0, 0, cv.width, cv.height); g.globalAlpha = .17; g.drawImage(full, 0, 6 * DPR); g.globalAlpha = 1;
  if (f > 0) g.drawImage(full, 0, y, full.width, h - y, 0, y + 6 * DPR, full.width, h - y);
  if (f > 0 && f < .995) {
    g.lineCap = 'round'; g.lineWidth = 3 * DPR; g.strokeStyle = '#b98348'; g.beginPath(); g.moveTo(3 * DPR, y + 6 * DPR); g.lineTo(cv.width - 8 * DPR, y + 5 * DPR); g.stroke();
    g.fillStyle = '#c4283b'; g.beginPath(); g.arc(cv.width - 5 * DPR, y + 5 * DPR, 4 * DPR, 0, 7); g.fill();
  }
}
const coul = p => LAINES[p.l][0];
const encre = c => { const [r, g, b] = hex(c); return r * .3 + g * .59 + b * .11 > 140 ? '#2b1c17' : '#fff8e8'; };

// fond : jersey vert avec petits flocons
const FLOCON = ['0001000', '0101010', '0011100', '1111111', '0011100', '0101010', '0001000'];
const FOND = tricote(uni(28, 28, (x, y) => {
  for (const [ox, oy] of [[3, 3], [17, 17]]) { const r = FLOCON[y - oy]; if (r && r[x - ox] === '1') return '#2f6b56'; }
  return '#1d4d3d';
}), 8, true);
const laine = new Map(); // motif uni, pour remplir des formes dans les mini-jeux
function motif(g, col, s = 8) { const k = col + s; if (!laine.has(k)) laine.set(k, tricote(uni(8, 8, col), s, true)); const p = g.createPattern(laine.get(k), 'repeat'); p.setTransform(new DOMMatrix().scale(1 / DPR)); return p; }
