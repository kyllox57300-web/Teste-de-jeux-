// ---------- Outils communs ----------
const $ = (s, r = document) => r.querySelector(s), stage = $('#stage'), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const hasard = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const virg = (n, d = 2) => n.toFixed(d).replace('.', ',');
const plur = (n, m) => n + ' ' + m + (Math.abs(n) > 1 ? 's' : '');
app.style.backgroundImage = `url(${FOND.toDataURL()})`; app.style.backgroundSize = FOND.cw + 'px';

// Tirage sans répétition, gardé d'une partie à l'autre
let vus = {}; try { vus = JSON.parse(localStorage.getItem('pm-vus')) || {}; } catch (e) {}
function pioche(nom, liste, n) {
  let v = vus[nom] || [], libres = liste.map((_, i) => i).filter(i => !v.includes(i));
  if (libres.length < n) { v = []; libres = liste.map((_, i) => i); }
  const p = melange(libres).slice(0, n); vus[nom] = v.concat(p); localStorage.setItem('pm-vus', JSON.stringify(vus));
  return p.map(i => liste[i]);
}

let pauseOn = false;
// Un « Scope » regroupe tout ce qu'un mini-jeu a lancé, pour pouvoir l'arrêter net
class Scope {
  constructor() { this.alive = true; this.off = []; }
  kill() { this.alive = false; this.off.forEach(f => f()); this.off = []; }
  on(el, ev, fn, o) { const f = e => { if (this.alive && !pauseOn) fn(e); }; el.addEventListener(ev, f, o); this.off.push(() => el.removeEventListener(ev, f, o)); }
  loop(fn) { // fn(dt, t) ; s'arrête si fn renvoie true ; le temps ne passe pas pendant la pause
    let last = 0, t = 0, id; const step = now => {
      if (!this.alive) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      if (!pauseOn && !document.hidden) { t += dt; if (fn(dt, t) === true) return; } id = requestAnimationFrame(step);
    }; id = requestAnimationFrame(step); this.off.push(() => cancelAnimationFrame(id));
  }
  wait(s) { return new Promise(r => this.loop((dt, t) => { if (t >= s) { r(); return true; } })); }
  // écran HTML
  screen(html, cls = '', lock = .35) {
    if (!this.alive) return document.createElement('div');
    stage.innerHTML = `<div class="${cls}">${html}</div>`; stage.classList.add('lock');
    clearTimeout(Scope.lk); Scope.lk = setTimeout(() => stage.classList.remove('lock'), lock * 1000);
    return stage.firstChild;
  }
  tap(el) { return new Promise(r => this.on(el, 'click', () => { son('clic'); r(); }, { once: false })); }
  choix(els) { return new Promise(r => [...els].forEach((el, i) => this.on(el, 'click', () => { son('clic'); r(i); }))); }
  canvas(parent) {
    const c = document.createElement('canvas'); c.className = 'g'; parent.prepend(c);
    const W = parent.clientWidth, H = parent.clientHeight; c.width = W * DPR; c.height = H * DPR; const g = c.getContext('2d'); g.scale(DPR, DPR);
    return { c, g, W, H };
  }
  async rebours(el) {
    for (const n of ['3', '2', '1']) { const d = document.createElement('div'); d.className = 'count'; d.append(titre(n, 130, { max: 14 })); el.append(d); son('bip'); await this.wait(.7); d.remove(); }
    son('go');
  }
}
const dessine = (g, c, x, y, w, rot = 0, ax = .5, ay = .5) => { const h = w * c.height / c.width; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(c, -w * ax, -h * ay, w, h); g.restore(); };
const rond = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
const txt = (g, s, x, y, px, col, al = 'center') => { g.font = `800 ${px}px G,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
// petits textes et bouts de laine qui volent
class Effets {
  constructor() { this.a = []; }
  mot(x, y, s, col = '#fff') { this.a.push({ x, y, vx: 0, vy: -70, t: .9, s, col }); }
  laine(x, y, n = 12, cols = ['#c4283b', '#eeb02c', '#f6e9cf'], v = 240) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, k = rnd(.3, 1) * v; this.a.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 90, t: rnd(.5, 1), col: cols[i % cols.length], r: Math.random() * 6 }); } }
  draw(g, dt) {
    this.a = this.a.filter(p => (p.t -= dt) > 0);
    for (const p of this.a) {
      p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.t * 2.5);
      if (p.s) { g.lineWidth = 5; g.strokeStyle = '#2b1c17'; g.font = '800 24px G,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeText(p.s, p.x, p.y); g.fillStyle = p.col; g.fillText(p.s, p.x, p.y); }
      else { p.vy += 520 * dt; p.r += dt * 8; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.strokeStyle = p.col; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 6, 0, 3.4); g.stroke(); g.restore(); }
    } g.globalAlpha = 1;
  }
}
