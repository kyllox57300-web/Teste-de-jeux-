// ---------- Les 12 mini-jeux ----------
// type solo  : joue(S, el, joueur, graine) → score        (chacun son tour)
// type duel  : joue(S, el, [bas, haut]) → 0, 1 ou -1       (face à face, -1 = égalité)
// type table : joue(S, joueurs) → tableau de scores        (tous ensemble)
const JEUX = {
  pile: {
    nom: 'LA PILE', em: '🎁', type: 'solo', titre: 'La pile de cadeaux', regle: "Touche l'écran pour poser chaque cadeau sur la pile. Ce qui dépasse tombe ! Tu as 30 secondes.",
    fmt: n => plur(n, 'cadeau').replace('cadeaus', 'cadeaux'),
    joue: (S, el) => new Promise(fini => {
      const { g, W, H } = S.canvas(el), hud = document.createElement('div'); hud.className = 'hud'; hud.innerHTML = '<b>0</b><b>30</b>'; el.append(hud);
      const bh = 38, base = H - 90, cols = ['#c4283b', '#eeb02c', '#2f7fa8', '#ee7f9b', '#5aa845', '#7b4a9e'], fx = new Effets();
      const pile = [{ x: W * .28, w: W * .44, c: '#f6e9cf' }], chute = []; let cur, dir = 1, cam = 0, n = 0, mort = false, t = 0, fin = 0;
      const neuf = () => { const p = pile[pile.length - 1]; dir = n % 2 ? -1 : 1; cur = { x: dir > 0 ? -p.w : W, w: p.w, c: cols[n % cols.length] }; }; neuf();
      const boite = (b, y) => { g.save(); g.translate(b.x, y); g.fillStyle = motif(g, b.c, 9); rond(g, 0, 0, b.w, bh - 2, 5); g.fill(); g.fillStyle = shade(b.c, b.c === '#f6e9cf' ? -.6 : .62); const r = Math.min(12, b.w * .3); g.fillRect(b.w / 2 - r / 2, 0, r, bh - 2); g.restore(); };
      const stop = () => { if (!mort) { mort = true; son('fin'); } };
      S.on(el, 'pointerdown', () => {
        if (mort) return; const p = pile[pile.length - 1]; let x0 = Math.max(p.x, cur.x), x1 = Math.min(p.x + p.w, cur.x + cur.w); const y = base - pile.length * bh;
        if (Math.abs(cur.x - p.x) < 6) { x0 = p.x; x1 = Math.min(W * .44 + p.x, p.x + p.w + 7); fx.mot(p.x + p.w / 2, y - 26 + cam, 'Parfait !', '#ffd76a'); son('cloche'); } else son('pose');
        if (x1 - x0 < 3) { chute.push({ ...cur, y, vy: 0 }); cur = null; stop(); son('rate'); return; }
        if (x0 !== p.x || x1 < p.x + p.w) { const g2 = cur.x < p.x; const w = cur.w - (x1 - x0); if (w > 0) chute.push({ x: g2 ? cur.x : x1, w, c: cur.c, y, vy: 0 }); }
        pile.push({ x: x0, w: x1 - x0, c: cur.c }); n++; hud.children[0].textContent = n; neuf();
      });
      S.loop(dt => {
        if (!mort) { t += dt; if (t >= 30) { stop(); cur = null; } hud.children[1].textContent = Math.ceil(Math.max(0, 30 - t)); }
        else if ((fin += dt) > 1.3) { fini(n); return true; }
        const v = W * (.62 + n * .035); if (cur) { cur.x += v * dir * dt; if (cur.x > W + 4) dir = -1; if (cur.x + cur.w < -4) dir = 1; }
        cam += (Math.max(0, pile.length * bh - H * .5) - cam) * Math.min(1, dt * 6);
        g.clearRect(0, 0, W, H); g.fillStyle = motif(g, '#f6e9cf', 11); g.fillRect(0, base + bh + cam, W, 200);
        pile.forEach((b, i) => boite(b, base - i * bh + cam)); if (cur) boite(cur, base - pile.length * bh + cam);
        for (const c of chute) { c.vy += 1500 * dt; c.y += c.vy * dt; boite(c, c.y + cam); } fx.draw(g, dt);
      });
    })
  },
  mites: {
    nom: 'LES MITES', em: '🐛', type: 'solo', titre: 'Chasse aux mites', regle: 'Des mites mangent le pull ! Écrase-les (dorée = 3 points). Ne touche pas le chat : −2 points.',
    fmt: n => plur(n, 'point'),
    joue: (S, el, p, graine) => new Promise(fini => {
      const { g, W, H } = S.canvas(el), hud = document.createElement('div'); hud.className = 'hud'; hud.innerHTML = '<b>0</b><b>20</b>'; el.append(hud);
      const R = hasard(graine), ev = [], D = 20; let q = .4; while (q < D - .7) { const k = q / D, z = R(); ev.push({ t: q, h: R() * 12 | 0, d: 1.15 - k * .42, k: z < .23 ? 2 : z < .32 ? 1 : 0 }); q += .62 - k * .3; }
      const spr = [pixels(MITE, { a: '#b9a184', b: '#e9dcc0', n: '#5b4636', o: '#c4283b' }, 7), pixels(MITE, { a: '#eeb02c', b: '#fff0b0', n: '#8c5a08', o: '#c4283b' }, 7), sprite('🐱', 12, 6)];
      const top = 78, cw = W / 3, ch = (H - top - 14) / 4, trous = Array(12).fill(null), fx = new Effets(), col = coul(p); let n = 0, fin = 0, i = 0;
      const pos = h => [cw * (h % 3 + .5), top + ch * ((h / 3 | 0) + .55)];
      const fond = mk(W * DPR, H * DPR), f = fond.getContext('2d'); f.scale(DPR, DPR); f.fillStyle = motif(f, col, 12); f.fillRect(0, 0, W, H);
      for (let h = 0; h < 12; h++) { const [x, y] = pos(h), rx = cw * .37, ry = Math.min(ch * .34, rx); f.fillStyle = shade(col, -.45); f.beginPath(); f.ellipse(x, y, rx + 6, ry + 6, 0, 0, 7); f.fill(); f.fillStyle = '#1c1210'; f.beginPath(); f.ellipse(x, y, rx, ry, 0, 0, 7); f.fill(); f.strokeStyle = col; f.lineWidth = 3; f.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k * .9 + h; f.beginPath(); f.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); f.quadraticCurveTo(x + Math.cos(a) * rx * .8, y + Math.sin(a + .3) * ry * .9, x + Math.cos(a + .2) * rx * .72, y + Math.sin(a + .1) * ry * .7); f.stroke(); } }
      S.on(el, 'pointerdown', e => {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < top) return; const h = clamp(y - top, 0, ch * 4 - 1) / ch | 0, k = h * 3 + clamp(x / cw | 0, 0, 2), m = trous[k];
        if (!m || m.pris || fin) return; m.pris = .22; const [a, b] = pos(k), pt = [1, 3, -2][m.k]; n += pt; hud.children[0].textContent = n; fx.mot(a, b - 30, (pt > 0 ? '+' : '−') + Math.abs(pt), pt < 0 ? '#ff9c9c' : pt > 1 ? '#ffd76a' : '#fff');
        if (m.k === 2) son('miaou'); else { son(m.k ? 'cloche' : 'paf'); fx.laine(a, b, 9, m.k ? ['#eeb02c', '#fff0b0'] : ['#b9a184', '#e9dcc0']); }
      });
      S.loop((dt, t) => {
        g.drawImage(fond, 0, 0, W, H);
        while (i < ev.length && ev[i].t <= t) { const e = ev[i++]; let h = e.h; while (trous[h]) h = (h + 5) % 12; trous[h] = { t0: t, d: e.d, k: e.k, pris: 0 }; }
        trous.forEach((m, h) => {
          if (!m) return; const [x, y] = pos(h), a = t - m.t0; let s = Math.min(1, a / .12, (m.d - a) / .12); if (m.pris) { m.pris -= dt; s = 1; if (m.pris <= 0) { trous[h] = null; return; } } else if (a > m.d) { trous[h] = null; return; }
          const w = Math.min(cw * .74, ch * .72) * Math.max(.05, s); g.save(); g.translate(x, y); if (m.pris) g.scale(1.25, .35); dessine(g, spr[m.k], 0, 0, w, m.k === 2 ? 0 : Math.sin(t * 22 + h) * .13); g.restore();
        });
        fx.draw(g, dt); hud.children[1].textContent = Math.max(0, Math.ceil(D - t)); if (t > D) { if (!fin) son('fin'); fin += dt || .01; if (fin > .9) { fini(n); return true; } }
      });
    })
  },
  chrono: {
    nom: 'PILE POIL', em: '⏰', type: 'solo', titre: 'Pile poil', bas: true, regle: "Arrête le chrono pile au bon moment. Il se cache après 2 secondes, alors compte dans ta tête. Les autres ont le droit de te déconcentrer !",
    fmt: n => virg(n) + " s d'écart",
    prep: () => 7 + (Math.random() * 7 | 0),
    joue: async (S, el, p, graine, cible) => {
      el.classList.add('scr', 'mid'); el.innerHTML = `<p class="c dim">Objectif</p><p class="huge">${cible} secondes</p><p class="huge" id="ch" style="font-size:76px;font-variant-numeric:tabular-nums">0,0</p><button class="btn miel" style="min-height:150px;font-size:38px">Démarrer</button><p class="c sm" id="nt">&nbsp;</p>`;
      const b = $('.btn', el), ch = $('#ch', el); await new Promise(r => S.on(b, 'pointerdown', r)); son('go'); const t0 = performance.now(); b.textContent = 'Stop !'; b.classList.remove('miel');
      let stop = false, nb = 0; S.loop(() => { if (stop) return true; const t = (performance.now() - t0) / 1000; ch.textContent = t < 2 ? virg(t, 1) : '?'; if (t > 40) b.dispatchEvent(new Event('pointerdown')); });
      const t = await new Promise(r => S.on(b, 'pointerdown', () => { const v = (performance.now() - t0) / 1000; if (v > .6) r(v); })); stop = true;
      const e = Math.abs(t - cible); ch.textContent = virg(t); b.disabled = true; son(e < .5 ? 'mieux' : e < 1.5 ? 'bon' : 'rate');
      $('#nt', el).textContent = e < .1 ? 'Incroyable !' : e < .5 ? 'Presque parfait !' : t < cible ? 'Trop tôt !' : 'Trop tard !'; await S.wait(1.9); return Math.round(e * 100) / 100;
    }
  },
  traineau: {
    nom: 'TRAÎNEAU', em: '🛷', type: 'solo', titre: 'Traîneau fou', regle: 'Glisse ton doigt de gauche à droite pour attraper les cadeaux. Un sapin ou un bonhomme de neige te fait perdre 2 cadeaux.',
    fmt: n => JEUX.pile.fmt(n),
    joue: (S, el, p, graine) => new Promise(fini => {
      const { g, W, H } = S.canvas(el), hud = document.createElement('div'); hud.className = 'hud'; hud.innerHTML = '<b>0</b><b>25</b>'; el.append(hud);
      const D = 25, R = hasard(graine), obj = [], sp = [sprite('🎁', 14, 4), sprite('🎄', 18, 5), sprite('⛄', 16, 5)], tr = sprite('🛷', 18, 5), fx = new Effets(), traces = []; let x = W / 2, vx = 0, n = 0, choc = 0, dist = 0, pr = .6, fin = 0, px = null, cx = W / 2;
      const neige = motif(g, '#eef1ee', 13), Y = H * .74, tile = 13 * 8 * RATIO;
      S.on(el, 'pointerdown', e => { px = e.clientX; }); S.on(el, 'pointermove', e => { if (px === null) return; x = clamp(x + (e.clientX - px) * 1.35, 26, W - 26); px = e.clientX; }); S.on(el, 'pointerup', () => { px = null; }); S.on(el, 'pointercancel', () => { px = null; });
      S.loop((dt, t) => {
        const k = Math.min(1, t / D), v = H * (.5 + k * .5); dist += v * dt; const ox = x - cx; cx += ox * Math.min(1, dt * 20); choc = Math.max(0, choc - dt);
        if (t > pr && t < D - 1) { // une ligne : 1 cadeau et 1 à 2 obstacles sur 5 couloirs
          const c = [0, 1, 2, 3, 4]; const prend = () => c.splice(R() * c.length | 0, 1)[0]; obj.push({ k: 0, x: (prend() + .5) * W / 5, y: -40 }); const m = R() < .35 + k * .4 ? 2 : 1; for (let i = 0; i < m; i++) obj.push({ k: 1 + (R() < .4 ? 1 : 0), x: (prend() + .5) * W / 5, y: -40 - R() * 60 }); pr += .62 - k * .16;
        }
        const o = dist % tile; g.save(); g.translate(0, o); g.fillStyle = neige; g.fillRect(0, -o, W, H); g.restore();
        traces.push([cx, 0]); for (const q of traces) q[1] += v * dt; while (traces.length && traces[0][1] > H * .4) traces.shift();
        g.strokeStyle = '#a9bcc4'; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-13, 13]) { g.beginPath(); traces.forEach((q, i) => i ? g.lineTo(q[0] + s, Y + 14 + q[1]) : g.moveTo(q[0] + s, Y + 14 + q[1])); g.stroke(); }
        for (const b of obj) {
          b.y += v * dt; if (b.pris) continue; const dx = Math.abs(b.x - cx), dy = Math.abs(b.y - Y);
          if (!fin && b.k === 0 && dx < 46 && dy < 40) { b.pris = 1; n++; son('bon'); fx.mot(b.x, Y - 40, '+1', '#ffd76a'); fx.laine(b.x, Y - 10, 6); }
          else if (!fin && b.k && !choc && dx < 34 && dy < 26) { b.pris = 1; const pe = Math.min(2, n); n -= pe; choc = .9; son('rate'); fx.mot(cx, Y - 46, pe ? '−' + pe : 'Aïe !', '#ff8d8d'); fx.laine(b.x, Y, 16, b.k === 1 ? ['#2e6b55', '#5aa845'] : ['#fff', '#cfdde2']); }
          else dessine(g, sp[b.k], b.x, b.y, b.k ? 62 : 46);
        }
        while (obj.length && obj[0].y > H + 120) obj.shift(); if (!choc || (t * 12 | 0) % 2) dessine(g, tr, cx, Y, 68, clamp(ox * .04, -.5, .5) + (choc ? Math.sin(t * 30) * .3 : 0));
        fx.draw(g, dt); hud.children[0].textContent = n; hud.children[1].textContent = Math.max(0, Math.ceil(D - t)); if (t > D) { if (!fin) son('fin'); fin += dt || .01; if (fin > .9) { fini(n); return true; } }
      });
    })
  },
  hockey: {
    nom: 'HOCKEY', em: '⛸️', type: 'duel', titre: 'Hockey sur verglas', regle: 'Chacun son côté du téléphone. Pousse ton pompon avec le doigt pour marquer. Le premier à 3 buts gagne.',
    joue: (S, el, [A, B]) => new Promise(fini => {
      const { g, W, H } = S.canvas(el), but = W * .42, rm = W * .095, rp = W * .055, cols = [coul(A), coul(B)], fx = new Effets(), sc = [0, 0];
      const m = [0, 1].map(i => ({ x: W / 2, y: i ? H * .16 : H * .84, tx: W / 2, ty: i ? H * .16 : H * .84, vx: 0, vy: 0, id: null })), p = { x: W / 2, y: H / 2, vx: 0, vy: 0 }; let gel = 0, fin = 0, gagne = -1, lent = 0, tps = 0;
      const pom = cols.map(c => { const s = mk(rm * 2.4 * DPR, rm * 2.4 * DPR), q = s.getContext('2d'); q.scale(DPR, DPR); q.translate(rm * 1.2, rm * 1.2); q.lineCap = 'round'; q.fillStyle = shade(c, -.3); q.beginPath(); q.arc(0, 0, rm * .9, 0, 7); q.fill(); for (let i = 0; i < 420; i++) { const a = i * 2.4, r = Math.sqrt(i / 420) * rm * .88; q.strokeStyle = shade(c, rnd(-.25, .35)); q.lineWidth = 2.6; q.beginPath(); q.moveTo(Math.cos(a) * r, Math.sin(a) * r); q.lineTo(Math.cos(a) * r * 1.14 + rnd(-3, 3), Math.sin(a) * r * 1.14 + rnd(-3, 3)); q.stroke(); } return s; });
      const glace = mk(W * DPR, H * DPR), f = glace.getContext('2d'); f.scale(DPR, DPR); f.fillStyle = motif(f, '#d3e6ea', 12); f.fillRect(0, 0, W, H); f.lineWidth = 6; f.strokeStyle = '#c4283b99'; f.beginPath(); f.moveTo(0, H / 2); f.lineTo(W, H / 2); f.stroke(); f.beginPath(); f.arc(W / 2, H / 2, W * .16, 0, 7); f.stroke();
      [[H, 0], [0, 1]].forEach(([y, i]) => { f.fillStyle = cols[i]; f.fillRect(0, i ? 0 : H - 10, W, 10); f.fillStyle = '#12312a'; f.fillRect(W / 2 - but / 2, i ? 0 : H - 12, but, 12); });
      const loc = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const vise = (k, x, y) => { k.tx = clamp(x, rm, W - rm); k.ty = k === m[0] ? clamp(y, H / 2 + rm, H - rm) : clamp(y, rm, H / 2 - rm); };
      S.on(el, 'pointerdown', e => { const [x, y] = loc(e), k = m[y > H / 2 ? 0 : 1]; if (k.id === null) { k.id = e.pointerId; vise(k, x, y); } });
      S.on(el, 'pointermove', e => { const [x, y] = loc(e); for (const k of m) if (k.id === e.pointerId) vise(k, x, y); });
      for (const n of ['pointerup', 'pointercancel']) S.on(el, n, e => { for (const k of m) if (k.id === e.pointerId) k.id = null; });
      const pas = h => {
        for (const k of m) { const ox = k.x, oy = k.y, dx = k.tx - k.x, dy = k.ty - k.y, d = Math.hypot(dx, dy), mx = H * 3.2 * h, q = d > mx ? mx / d : 1; k.x += dx * q; k.y += dy * q; k.vx = (k.x - ox) / h; k.vy = (k.y - oy) / h; }
        if (gel > 0) return; p.x += p.vx * h; p.y += p.vy * h; const fr = Math.pow(.72, h); p.vx *= fr; p.vy *= fr;
        if (p.x < rp) { p.x = rp; p.vx = Math.abs(p.vx) * .95; son('clic'); } if (p.x > W - rp) { p.x = W - rp; p.vx = -Math.abs(p.vx) * .95; son('clic'); }
        const dans = Math.abs(p.x - W / 2) < but / 2 - rp * .5; if (!dans) { if (p.y < rp) { p.y = rp; p.vy = Math.abs(p.vy) * .95; son('clic'); } if (p.y > H - rp) { p.y = H - rp; p.vy = -Math.abs(p.vy) * .95; son('clic'); } }
        for (const k of m) { const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || .01, r = rm + rp; if (d < r) { const nx = dx / d, ny = dy / d; p.x = k.x + nx * r; p.y = k.y + ny * r; const rv = (p.vx - k.vx) * nx + (p.vy - k.vy) * ny; if (rv < 0) { p.vx -= 1.8 * rv * nx; p.vy -= 1.8 * rv * ny; son('paf'); } p.x = clamp(p.x, rp, W - rp); } }
        const v = Math.hypot(p.vx, p.vy), mx = H * 1.35; if (v > mx) { p.vx *= mx / v; p.vy *= mx / v; }
        if (p.y < -rp || p.y > H + rp) { const i = p.y < 0 ? 0 : 1; sc[i]++; son('mieux'); fx.laine(p.x, clamp(p.y, 20, H - 20), 30, [cols[i], '#fff'], 420); p.x = W / 2; p.y = H / 2 + (i ? 1 : -1) * H * .1; p.vx = p.vy = 0; gel = 1; if (sc[i] >= 3) gagne = i; }
      };
      S.loop((dt, t) => {
        for (let i = 0; i < 4; i++) if (dt) pas(dt / 4); gel -= dt; if (!gel) gel = -.001; if (gagne < 0) tps += dt;
        lent = Math.hypot(p.vx, p.vy) < 12 && gel <= 0 ? lent + dt : 0; if (lent > 6) { p.x = W / 2; p.y = H / 2; lent = 0; }
        if (tps > 75 && gagne < 0) gagne = sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -2;
        g.drawImage(glace, 0, 0, W, H); [0, 1].forEach(i => { g.save(); g.translate(W * .1, H / 2 + (i ? -44 : 44)); if (i) g.rotate(Math.PI); txt(g, sc[i], 0, 0, 52, '#2b1c17'); g.restore(); });
        if (gel <= 0 || (t * 8 | 0) % 2) { g.fillStyle = '#2b1c17'; g.beginPath(); g.arc(p.x, p.y, rp, 0, 7); g.fill(); g.strokeStyle = '#eeb02c'; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, rp * .62, 0, 7); g.stroke(); }
        m.forEach((k, i) => g.drawImage(pom[i], k.x - rm * 1.2, k.y - rm * 1.2, rm * 2.4, rm * 2.4)); fx.draw(g, dt);
        if (gagne !== -1) { fin += dt; if (fin > 1.2) { fini(gagne === -2 ? -1 : gagne); return true; } }
      });
    })
  },
  laine: {
    nom: 'TIR LAINE', em: '🧶', type: 'duel', titre: 'Tir à la laine', regle: 'Tapote ton côté le plus vite possible pour envahir le camp adverse. Tous les doigts sont permis !',
    joue: (S, el, [A, B]) => new Promise(fini => {
      const { g, W, H } = S.canvas(el), c = [coul(A), coul(B)], pu = [pull(A, 4), pull(B, 4)], fx = new Effets(); let p = .5, vu = .5, fin = 0, g0 = -1, bump = [0, 0]; const D = 15;
      S.on(el, 'pointerdown', e => { if (g0 !== -1) return; const r = el.getBoundingClientRect(), y = e.clientY - r.top, i = y > H / 2 ? 0 : 1; p += i ? -.0125 : .0125; bump[i] = 1; son('maille'); fx.laine(e.clientX - r.left, y, 3, [shade(c[i], .4), '#fff'], 160); });
      const pat = c.map(q => motif(g, q, 13));
      S.loop((dt, t) => {
        vu += (p - vu) * Math.min(1, dt * 14); const y = H * (1 - clamp(vu, 0, 1)); // p = part du joueur du bas
        if (g0 === -1 && (p >= .92 || p <= .08 || t > D)) { g0 = p > .5 ? 0 : p < .5 ? 1 : -2; if (g0 >= 0) p = g0 ? 0 : 1; son('fin'); }
        g.fillStyle = pat[1]; g.fillRect(0, 0, W, y); g.fillStyle = pat[0]; g.fillRect(0, y, W, H - y); g.strokeStyle = '#f6e9cf'; g.lineWidth = 12; g.beginPath(); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, y + Math.sin(x * .09 + t * 9) * 7); g.stroke();
        [0, 1].forEach(i => { bump[i] = Math.max(0, bump[i] - dt * 7); if (g0 >= 0 && g0 !== i) return; dessine(g, pu[i], W / 2, i ? H * .16 : H * .84, W * .36 * (1 + bump[i] * .12), i ? Math.PI : 0); });
        for (const i of [0, 1]) { g.save(); g.translate(W * .1, H / 2 + (i ? -30 : 30)); if (i) g.rotate(Math.PI); g.fillStyle = '#12312a'; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); txt(g, Math.max(0, Math.ceil(D - t)), 0, 1, 24, '#f6e9cf'); g.restore(); }
        fx.draw(g, dt); if (g0 !== -1 && (fin += dt) > 1.4) { fini(g0 === -2 ? -1 : g0); return true; }
      });
    })
  },
  hoho: {
    nom: 'HO HO HO', em: '🎅', type: 'duel', titre: 'Ho ho ho !', regle: 'Tape ton côté seulement quand le Père Noël apparaît. Trop tôt, le point va à l’autre ! Le premier à 3 gagne.',
    joue: async (S, el, [A, B]) => {
      const { g, W, H } = S.canvas(el), c = [coul(A), coul(B)], pat = c.map(q => motif(g, q, 13)), sc = [0, 0], fx = new Effets(), leurres = ['🤶', '🍓', '🦞', '⛄', '🍅', '🧣', '🎁', '🦃', '🍎']; let im = null, pop = 0, info = ['', ''], tape = null;
      S.on(el, 'pointerdown', e => { const r = el.getBoundingClientRect(); if (tape) { const f = tape; tape = null; f(e.clientY - r.top > H / 2 ? 0 : 1); } });
      S.loop(dt => {
        pop = Math.min(1, pop + dt * 9); const z = H * .13; g.fillStyle = pat[1]; g.fillRect(0, 0, W, H / 2); g.fillStyle = pat[0]; g.fillRect(0, H / 2, W, H / 2); g.fillStyle = '#f6e9cf'; g.fillRect(0, H / 2 - z, W, z * 2); g.fillStyle = '#2b1c1733'; g.fillRect(0, H / 2 - 1, W, 2);
        [0, 1].forEach(i => { g.save(); g.translate(W / 2, H / 2); if (i) g.rotate(Math.PI); if (im) dessine(g, sprite(im, 20, 6), 0, z / 2, z * .82 * (.6 + pop * .4)); const k = encre(c[i]); txt(g, sc[i], 0, H * .25, 90, k); txt(g, info[i], 0, H * .37, 24, k); g.restore(); }); fx.draw(g, dt);
      });
      while (Math.max(...sc) < 3) {
        info = ['', '']; im = null; await S.wait(.7); const n = 2 + (Math.random() * 6 | 0); let r = null, der;
        for (let k = 0; k <= n && r === null; k++) {
          const v = k === n ? '🎅' : melange(leurres.filter(q => q !== der))[0]; der = im = v; pop = 0; if (k < n) son('tic'); else son('cloche');
          r = await new Promise(res => { let ok = true; const f = i => { if (ok) { ok = false; res({ i, bon: k === n }); } }; tape = f; S.wait(k === n ? 2.5 : rnd(.55, 1)).then(() => { if (ok) { ok = false; if (tape === f) tape = null; res(null); } }); });
        }
        if (!r) { info = ['Personne ?', 'Personne ?']; await S.wait(1); continue; }
        const w = r.bon ? r.i : 1 - r.i; sc[w]++; info[w] = r.bon ? 'Bien vu !' : 'Merci, cadeau !'; info[1 - w] = r.bon ? 'Trop lent !' : 'Perdu, ce n’est pas lui !'; son(r.bon ? 'bon' : 'rate'); fx.laine(W / 2, w ? H * .2 : H * .8, 22); await S.wait(1.5);
      }
      await S.wait(.3); return sc[0] > sc[1] ? 0 : 1;
    }
  },
  quiz: {
    nom: 'LE QUIZ', em: '🔔', type: 'table', titre: 'Le quiz du réveillon', bz: true, regle: 'Posez le téléphone au milieu de la table. Quelqu’un lit la question à voix haute, le premier qui appuie sur son nom répond. 5 questions.',
    fmt: n => plur(n, 'bonne réponse').replace('bonne réponses', 'bonnes réponses'),
    joue: async (S, J) => {
      const sc = J.map(() => 0); let k = 0;
      for (const q of pioche('quiz', QUIZ, 5)) { const w = await buzz(S, J, { no: `${++k} sur 5`, bon: q[1], choix: q.slice(1), monte: z => { z.innerHTML = `<p class="big c" style="font-size:${q[0].length > 60 ? 22 : 25}px">${esc(q[0])}</p>`; } }); if (w >= 0) sc[w]++; }
      return sc;
    }
  },
  mystere: {
    nom: 'MYSTÈRE', em: '❓', type: 'table', titre: 'Tricot mystère', bz: true, regle: 'Une image se tricote maille par maille. Le premier qui la reconnaît appuie sur son nom. 4 images, téléphone au milieu de la table.',
    fmt: n => plur(n, 'image trouvée').replace('image trouvées', 'images trouvées'),
    joue: async (S, J) => {
      const sc = J.map(() => 0); let k = 0;
      for (const q of pioche('mystere', MYSTERE, 4)) {
        const autres = melange(MYSTERE.filter(a => a !== q)).slice(0, 3).map(a => a[1]);
        const w = await buzz(S, J, {
          no: `${++k} sur 4`, bon: q[1], choix: [q[1], ...autres], monte: (z, etat) => {
            const N = 22, G = emGrid(q[0], N), R = G.length, s = Math.max(5, Math.min((z.clientWidth - 4) / (N + 2), (z.clientHeight - 6) / ((R + 2) * RATIO))), vide = uni(N + 2, R + 2, '#f6e9cf'), cv = copie(tricote(vide, s)), g = cv.getContext('2d'), w = Math.round(s * DPR), h = w * RATIO;
            z.append(cv); const ord = melange(G.flatMap((l, y) => l.map((c, x) => c && [x, y, c]).filter(Boolean))); let i = 0, t = 0; const pose = n => { while (i < n && i < ord.length) { const [x, y, c] = ord[i++]; g.drawImage(maille(c, w), (x + 1) * w - 1, (y + 1) * h - 1); if (i % 5 === 0) son('maille'); } };
            S.loop(dt => { if (etat.fini) { pose(ord.length); return true; } if (etat.pause) return; t += dt; pose(ord.length * Math.pow(Math.min(1, t / 32), 1.5)); });
          }
        }); if (w >= 0) sc[w]++;
      }
      return sc;
    }
  },
  dinde: {
    nom: 'LA DINDE', em: '🦃', type: 'table', titre: 'La dinde brûlante', regle: 'Dis un mot du thème, tape l’écran, passe vite le téléphone à la personne indiquée. Celui qui le tient quand la dinde explose a perdu ! 3 manches.',
    fmt: n => n === 0 ? 'jamais brûlé' : n === 1 ? '1 explosion' : n + ' explosions', bas: true,
    joue: async (S, J) => {
      const sc = J.map(() => 0); let k = Math.random() * J.length | 0; const th = pioche('themes', THEMES, 3);
      for (let m = 0; m < 3; m++) {
        let el = S.screen(`<p class="dim">Manche ${m + 1} sur 3</p><div class="tag"><p>Chacun son tour, dites</p><p class="huge" style="font-size:34px;margin-top:6px">${esc(th[m])}</p></div><p class="c">C’est <b>${esc(J[k].nom)}</b> qui commence.</p><button class="btn">Allumer le four</button>`, 'scr mid in');
        await S.tap($('.btn', el));
        el = S.screen(`<div class="scr mid" style="position:absolute;inset:0;pointer-events:none"><p class="big c">${esc(th[m])}</p><div id="d"></div><p class="huge c" id="n"></p><p class="c big" style="font-size:21px">Touche l’écran quand c’est dit</p></div>`, 'full', .1);
        const d = copie(sprite('🦃', 22, 9)), nom = $('#n', el); $('#d', el).append(d); const duree = rnd(14, 34) + J.length; let der = 0, prt = 0;
        const maj = () => { el.style.background = coul(J[k]); el.style.color = encre(coul(J[k])); nom.textContent = J[k].nom; }; maj();
        let tt = 0; S.on(el, 'pointerdown', () => { if (tt - der < .45 || tt > duree) return; der = tt; k = (k + 1) % J.length; son('clic'); maj(); });
        await new Promise(r => S.loop((dt, t) => { tt = t; const f = t / duree; if (t > prt) { son('tic'); prt = t + Math.max(.11, .85 - f * .75); } d.style.transform = `rotate(${Math.sin(t * (8 + f * 34)) * (3 + f * 9)}deg) scale(${1 + f * .22})`; if (t > duree) { r(); return true; } }));
        son('boum'); navigator.vibrate?.(400); sc[k]++;
        const { g, W, H } = S.canvas(el), fx = new Effets(); $('.scr', el).innerHTML = `<div id="b"></div><p class="huge c">${esc(J[k].nom)}</p><p class="big c">a la dinde sur les genoux</p>`; $('#b', el).append(titre('BOUM !', el.clientWidth - 50)); fx.laine(W / 2, H * .4, 70, ['#8a5a3c', '#eeb02c', '#f6e9cf', '#c4283b'], 620); S.loop(dt => { g.clearRect(0, 0, W, H); fx.draw(g, dt); }); await S.wait(2.6);
      }
      return sc;
    }
  },
  mime: {
    nom: 'LE MIME', em: '🤫', type: 'table', titre: 'Mime sous le sapin', min: 3, regle: 'Chacun mime pendant 45 secondes, sans parler. Quand quelqu’un trouve, touche son nom : un point pour lui et un point pour toi.',
    fmt: n => plur(n, 'point'),
    joue: async (S, J) => {
      const sc = J.map(() => 0);
      for (let i = 0; i < J.length; i++) {
        await passe(S, J[i], 'Garde l’écran pour toi : tu vas mimer.');
        const mots = pioche('mimes', MIMES, 12); let m = 0, trouve = 0; const au = J.map((_, j) => j).filter(j => j !== i);
        const el = S.screen(`<div class="row" style="padding-right:52px"><p class="big" id="t">45</p><p class="big" id="s" style="text-align:right">0 trouvé</p></div><div class="tag grow" style="display:flex;align-items:center;justify-content:center"><p class="huge" id="m"></p></div><p class="c">Qui a trouvé ?</p><div class="pick ${au.length > 6 ? 'n3' : ''}">${au.map(j => `<button data-j="${j}" style="background:${coul(J[j])};color:${encre(coul(J[j]))}">${esc(J[j].nom)}</button>`).join('')}</div><button class="btn pin pt" id="z">Passer ce mot</button>`, 'scr');
        const mot = () => { $('#m', el).textContent = mots[m++ % mots.length]; }; mot(); let fin = false;
        au.forEach((j, q) => S.on(el.querySelectorAll('[data-j]')[q], 'click', () => { if (fin) return; sc[j]++; sc[i]++; $('#s', el).textContent = plur(++trouve, 'trouvé'); son('bon'); mot(); })); S.on($('#z', el), 'click', () => { son('clic'); mot(); });
        let d = 45; await new Promise(r => S.loop((dt, t) => { const v = Math.max(0, Math.ceil(45 - t)); if (v !== d) { d = v; $('#t', el).textContent = v; if (v < 6 && v) son('tic'); } if (t >= 45) { r(); return true; } })); fin = true; son('fin');
        await S.wait(.7);
      }
      return sc;
    }
  },
  qui: {
    nom: 'QUI DE NOUS', em: '👉', type: 'table', titre: 'Qui de nous ?', min: 3, regle: 'Lisez la question. À zéro, tout le monde montre quelqu’un du doigt. La personne la plus montrée marque un point : ici, le ridicule paie ! 5 questions.',
    fmt: n => n ? 'désigné ' + n + ' fois' : 'jamais désigné',
    joue: async (S, J) => {
      const sc = J.map(() => 0); let k = 0;
      for (const q of pioche('qui', QUI, 5)) {
        let el = S.screen(`<p class="dim">${++k} sur 5</p><p class="big c">Qui est le plus capable de…</p><div class="tag"><p class="huge" style="font-size:33px;padding:16px 4px">${esc(q)}&nbsp;?</p></div><button class="btn">Prêts ? Lancer le décompte</button>`, 'scr mid in');
        await S.tap($('.btn', el)); await S.rebours(el);
        el = S.screen(`<p class="big c">Pointez !</p><p class="c">Touche la personne la plus montrée. En cas d’égalité, touches-en plusieurs.</p><div class="pick ${J.length > 8 ? 'n3' : ''}">${J.map(j => `<button style="background:${coul(j)};color:${encre(coul(j))}">${esc(j.nom)}</button>`).join('')}</div><button class="btn miel" disabled>Valider</button>`, 'scr mid', .8);
        const bs = [...el.querySelectorAll('.pick button')], ok = $('.btn', el); bs.forEach(b => S.on(b, 'click', () => { son('clic'); b.classList.toggle('on'); ok.disabled = !bs.some(x => x.classList.contains('on')); })); await S.tap(ok);
        bs.forEach((b, i) => { if (b.classList.contains('on')) sc[i]++; });
      }
      return sc;
    }
  }
};

// Écran « passe le téléphone »
async function passe(S, p, note = '') {
  const el = S.screen(`<p class="big c">Passe le téléphone à</p><div class="pu"></div><p class="huge c" style="overflow-wrap:anywhere">${esc(p.nom)}</p><p class="c dim">${note}</p><button class="btn">C’est moi, je suis prêt</button>`, 'scr mid in', .7);
  $('.pu', el).append(copie(pull(p, 6))); await S.tap($('.btn', el));
}
// Une manche au buzzer. Renvoie l'indice du gagnant ou -1
async function buzz(S, J, o) {
  const n = J.length, haut = Math.floor(n / 2), etat = { pause: false, fini: false }, bt = i => `<button class="bz" data-i="${i}" style="background:${coul(J[i])};color:${encre(coul(J[i]))}">${esc(J[i].nom)}</button>`;
  const cols = k => Math.min(3, k), ran = k => k ? `style="grid-template-columns:repeat(${cols(k)},1fr)"` : 'hidden';
  const el = S.screen(`<div class="buzzers up" ${ran(haut)}>${J.slice(0, haut).map((_, i) => bt(i)).join('')}</div><div class="qm"><p class="dim sm">${o.no}</p><div id="z" style="flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;flex-direction:column"></div><button class="link sm" id="np">Personne ne sait</button></div><div class="buzzers" ${ran(n - haut)}>${J.slice(haut).map((_, i) => bt(i + haut)).join('')}</div>`, 'qz', .1);
  const z = $('#z', el), qm = $('.qm', el), np = $('#np', el), bs = [...el.querySelectorAll('.bz')], hors = new Set(); o.monte(z, etat);
  let rep = null; bs.forEach(b => S.on(b, 'pointerdown', () => { const i = +b.dataset.i; if (!etat.pause && !hors.has(i)) rep?.(i); })); S.on(np, 'click', () => { if (!etat.pause) rep?.(-1); });
  const choix = melange(o.choix);
  const revele = async w => {
    etat.fini = etat.pause = true; qm.style.transform = ''; np.style.visibility = 'hidden'; const d = document.createElement('div'); d.className = 'tag'; d.innerHTML = `<p class="big">${esc(o.bon)}</p><p>${w >= 0 ? '+1 pour ' + esc(J[w].nom) : 'Personne ne marque'}</p>`; qm.append(d); await S.wait(2.7); return w;
  };
  while (hors.size < n) {
    const i = await new Promise(r => { rep = r; }); rep = null; if (i < 0) { son('rate'); return revele(-1); }
    etat.pause = true; son('buzz'); bs.forEach(b => b.classList.toggle('off', +b.dataset.i !== i)); z.style.display = np.style.display = $('.dim', qm).style.display = 'none'; if (i < haut) qm.style.transform = 'rotate(180deg)';
    const c = document.createElement('div'); c.className = 'ch'; c.innerHTML = `<p class="big c"><span>${esc(J[i].nom)}</span>, ta réponse ? <span id="cd">8</span></p>` + choix.map(x => `<button class="btn miel">${esc(x)}</button>`).join(''); qm.append(c);
    const bb = [...c.querySelectorAll('.btn')]; await S.wait(.25);
    const v = await new Promise(r => { let ok = true; bb.forEach((b, q) => S.on(b, 'click', () => { if (ok) { ok = false; r(q); } })); S.loop((dt, t) => { if (!ok) return true; const s = Math.max(0, Math.ceil(8 - t)); $('#cd', c).textContent = s; if (t > 8) { ok = false; r(-1); return true; } }); });
    const bon = choix[v] === o.bon; son(bon ? 'mieux' : 'rate'); if (v >= 0) bb[v].classList.add(bon ? 'ok' : 'ko'); if (!bon) $('p', c).textContent = v < 0 ? 'Trop tard !' : 'Raté !'; await S.wait(bon ? .7 : 1);
    c.remove(); z.style.display = 'flex'; np.style.display = $('.dim', qm).style.display = ''; qm.style.transform = ''; if (bon) return revele(i); hors.add(i); bs.forEach(b => b.classList.toggle('off', hors.has(+b.dataset.i))); etat.pause = false;
  }
  return revele(-1);
}
