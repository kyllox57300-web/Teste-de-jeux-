// ---------- Déroulé de la partie ----------
const LONG = [['Courte', 4], ['Normale', 7], ['Longue', 10]];
const TYPES = { solo: 'Chacun son tour', duel: 'Duels face à face', table: 'Tous ensemble' };
const lit = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, ecrit = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let joueurs = lit('pm-joueurs', null) || [{ nom: '', l: 0, m: 0 }, { nom: '', l: 1, m: 1 }, { nom: '', l: 2, m: 2 }], duree = lit('pm-duree', 1), S = new Scope(), partie = null, sauteMini = null;
const larg = () => Math.min(app.clientWidth, 520);
const boutonPause = (v, m) => { const b = $('#pause'); b.hidden = !v; b.classList.toggle('m', !!m); };
function neuf() { S.kill(); S = new Scope(); pauseOn = false; $('#over').hidden = true; sauteMini = null; return S; }
const noms = () => joueurs.map((j, i) => ({ ...j, nom: j.nom.trim() || 'Joueur ' + (i + 1) }));

async function menu() {
  const s = neuf(); boutonPause(false); musique('vent'); partie = lit('pm-partie', null);
  const el = s.screen(`<div class="grow"></div><div id="t"></div><p class="c big" style="font-size:21px">Le jeu du réveillon, à plusieurs sur un seul téléphone. Le premier pull fini gagne.</p><div id="p" style="display:flex;justify-content:center"></div><div class="grow"></div>
  ${partie ? '<button class="btn miel" data-a="r">Reprendre la partie</button>' : ''}<button class="btn" data-a="j">${partie ? 'Nouvelle partie' : 'Jouer'}</button><button class="btn pin pt" data-a="l">Faire un seul mini-jeu</button><button class="link" data-a="s"></button>`, 'scr in');
  $('#t', el).append(titre('PULLS\nMOCHES', larg() - 44, { max: 10 }));
  const ps = noms().slice(0, 3), sz = Math.min(3.4, (larg() - 40) / 35 / ps.length * 1.12, innerHeight / 230); ps.forEach((p, i) => { const c = copie(pull(p, sz)); c.style.margin = '0 -6px'; c.style.transform = `rotate(${(i - (ps.length - 1) / 2) * 7}deg)`; $('#p', el).append(c); });
  const m = $('[data-a=s]', el), ms = () => { m.textContent = muet ? 'Son coupé' : 'Son activé'; }; ms(); s.on(m, 'click', () => { setMuet(!muet); ms(); son('clic'); });
  const go = (a, f) => { const b = $(`[data-a=${a}]`, el); if (b) s.on(b, 'click', () => { son('clic'); f(); }); };
  go('r', () => jouer(partie)); go('j', () => equipe(false)); go('l', () => equipe(true));
}
function equipe(libre) {
  const s = neuf(); boutonPause(false);
  const rendu = foc => {
    s.off.splice(0).forEach(f => f()); const y = stage.firstChild?.scrollTop || 0;
    const el = s.screen(`<p class="big c">Qui joue ?</p><p class="c sm dim" style="margin-top:-8px">Mettez les noms dans l’ordre de la table. Touche un pull pour en changer.</p>${joueurs.map((j, i) => `<div class="pl"><button class="ic" style="width:66px;height:58px" aria-label="Changer de pull"></button><input maxlength="12" placeholder="Joueur ${i + 1}" value="${esc(j.nom)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="ic x" aria-label="Retirer" ${joueurs.length < 3 ? 'hidden' : ''}>×</button></div>`).join('')}
    ${joueurs.length < 12 ? '<button class="btn pin pt" id="aj">Ajouter un joueur</button>' : ''}
    ${libre ? '' : `<div class="seg">${LONG.map(([n, k], i) => `<button class="${i === duree ? 'on' : ''}">${n}<small>${k} jeux</small></button>`).join('')}</div>`}<button class="btn" id="go">${libre ? 'Choisir le mini-jeu' : 'C’est parti !'}</button><button class="link" id="re">Retour</button>`, 'scr', .1);
    el.scrollTop = y; el.querySelectorAll('.pl').forEach((r, i) => {
      const b = $('.ic', r); b.append(copie(pull(joueurs[i], 2))); s.on(b, 'click', () => { son('clic'); const libreL = LAINES.map((_, k) => k).filter(k => !joueurs.some(j => j.l === k)); joueurs[i].l = libreL.length ? melange(libreL)[0] : joueurs[i].l; const lm = MOTIFS.map((_, k) => k).filter(k => !joueurs.some(j => j.m === k)); joueurs[i].m = melange(lm)[0]; ecrit('pm-joueurs', joueurs); b.replaceChildren(copie(pull(joueurs[i], 2))); });
      const inp = $('input', r); s.on(inp, 'input', () => { joueurs[i].nom = inp.value; ecrit('pm-joueurs', joueurs); }); s.on(inp, 'keydown', e => { if (e.key === 'Enter') inp.blur(); }); s.on($('.x', r), 'click', () => { son('clic'); joueurs.splice(i, 1); ecrit('pm-joueurs', joueurs); rendu(); });
    });
    const aj = $('#aj', el); if (aj) s.on(aj, 'click', () => { son('clic'); const l = LAINES.findIndex((_, k) => !joueurs.some(j => j.l === k)), m = MOTIFS.findIndex((_, k) => !joueurs.some(j => j.m === k)); joueurs.push({ nom: '', l, m }); ecrit('pm-joueurs', joueurs); rendu(); el.isConnected || (stage.firstChild.scrollTop = 1e5); });
    el.querySelectorAll('.seg button').forEach((b, i) => s.on(b, 'click', () => { son('clic'); duree = i; ecrit('pm-duree', i); el.querySelectorAll('.seg button').forEach((q, k) => q.classList.toggle('on', k === i)); }));
    s.on($('#re', el), 'click', () => { son('clic'); menu(); });
    s.on($('#go', el), 'click', () => { son('clic'); if (libre) return catalogue(); partie = { J: noms().map(j => ({ ...j, pts: 0 })), n: LONG[duree][1], tour: 0, faits: [] }; ecrit('pm-partie', partie); jouer(partie); });
  }; rendu();
}
const carte = id => { const j = JEUX[id]; return `<button class="cat" data-id="${id}"><span class="i"></span><span><b>${j.titre}</b><small>${TYPES[j.type]}</small></span></button>`; };
const icones = el => el.querySelectorAll('.cat').forEach(c => $('.i', c).append(copie(sprite(JEUX[c.dataset.id].em, 16, 4))));
async function catalogue() {
  const s = neuf(), J = noms().map(j => ({ ...j, pts: 0 })), ids = Object.keys(JEUX).filter(i => (JEUX[i].min || 2) <= J.length); boutonPause(false); musique('houx', 1, .7);
  const el = s.screen(`<p class="big c">Quel mini-jeu ?</p>${ids.map(carte).join('')}<button class="link">Retour</button>`, 'scr'); icones(el);
  const bs = [...el.querySelectorAll('.cat'), $('.link', el)], i = await s.choix(bs); if (i === ids.length) return menu();
  const r = await mini(s, J, ids[i]); if (r) await resultat(s, J, ids[i], r, 0); catalogue();
}
// points d'un mini-jeu : 5 / 3 / 2 / 1 selon la place, à égalité même place
function bareme(sc, bas) { return sc.map(v => { const mieux = sc.filter(w => bas ? w < v : w > v).length; return [5, 3, 2][mieux] || 1; }); }

// Joue un mini-jeu complet. Renvoie {sc, pts, txt} ou null si on l'a passé
async function mini(s, J, id) {
  const G = JEUX[id], z = new Scope(); s.off.push(() => z.kill());
  const saut = new Promise(r => { sauteMini = () => { z.kill(); r(null); }; });
  const run = async () => {
    musique('houx', 1, .6); boutonPause(true);
    let el = z.screen(`<div id="t"></div><p class="c dim">${TYPES[G.type]}</p><div id="i"></div><div class="tag"><p style="font-size:19px">${G.regle}</p></div><button class="btn">On y va</button>`, 'scr mid in');
    $('#t', el).append(titre(G.nom, larg() - 120)); $('#i', el).append(copie(sprite(G.em, 20, 7))); await z.tap($('.btn', el));
    if (G.type === 'table') { musique(null); boutonPause(true, G.bz); const sc = await G.joue(z, J); return { sc, pts: bareme(sc, G.bas), txt: sc.map(G.fmt) }; }
    if (G.type === 'solo') {
      const graine = Math.random() * 1e9 | 0, x = G.prep?.(), sc = []; let ordre = melange(J.map((_, i) => i));
      for (const i of ordre) {
        musique('houx', 1, .5); const faits = ordre.filter(k => sc[k] !== undefined), m = faits.length ? faits.reduce((a, b) => (G.bas ? sc[b] < sc[a] : sc[b] > sc[a]) ? b : a) : -1;
        await passe(z, J[i], m >= 0 ? `À battre : ${esc(J[m].nom)}, ${G.fmt(sc[m])}` : 'À toi d’ouvrir le bal.');
        musique(null); el = z.screen('', 'full', .1); await z.rebours(el); if (id !== 'chrono') musique('vent', 1.15, .7); sc[i] = await G.joue(z, el, J[i], graine, x); musique(null);
        el = z.screen(`<div class="pu"></div><p class="big c">${esc(J[i].nom)}</p><p class="huge c">${G.fmt(sc[i])}</p><button class="btn miel">Suite</button>`, 'scr mid in', .8); $('.pu', el).append(copie(pull(J[i], 5))); son('bon'); await z.tap($('.btn', el));
      }
      return { sc, pts: bareme(sc, G.bas), txt: sc.map(G.fmt) };
    }
    // duels : tout le monde joue une fois ; si impair, quelqu'un rejoue pour l'honneur
    const o = melange(J.map((_, i) => i)), pts = J.map(() => 0), tx = [];
    for (let k = 0; k < o.length; k += 2) {
      const a = o[k], extra = k + 1 >= o.length, b = extra ? melange(o.slice(0, k))[0] : o[k + 1]; musique('houx', 1, .5); boutonPause(true);
      el = z.screen(`<div class="up pu"></div><p class="big c up">${esc(J[b].nom)}</p><div id="v"></div><p class="big c">${esc(J[a].nom)}</p><div class="pu"></div><p class="c sm">Asseyez-vous face à face, le téléphone à plat entre vous.${extra ? ` ${esc(J[b].nom)} rejoue pour l’honneur, sans points.` : ''}</p><button class="btn">Prêts</button>`, 'scr mid in', .7);
      const pu = el.querySelectorAll('.pu'); pu[0].append(copie(pull(J[b], 4))); pu[1].append(copie(pull(J[a], 4))); $('#v', el).append(titre('VS', 110)); await z.tap($('.btn', el)); boutonPause(true, true);
      musique(null); el = z.screen('', 'full', .1); await z.rebours(el); if (id !== 'hoho') musique('vent', 1.25, .7); const g = await G.joue(z, el, [J[a], J[b]]); musique(null); boutonPause(true);
      pts[a] = g === 0 ? 4 : g < 0 ? 2 : 1; tx[a] = g === 0 ? 'gagne contre ' + J[b].nom : g < 0 ? 'égalité' : 'battu par ' + J[b].nom; if (!extra) { pts[b] = g === 1 ? 4 : g < 0 ? 2 : 1; tx[b] = g === 1 ? 'gagne contre ' + J[a].nom : g < 0 ? 'égalité' : 'battu par ' + J[a].nom; }
      el = z.screen(`<div class="pu"></div><p class="huge c">${g < 0 ? 'Égalité !' : esc(J[g ? b : a].nom) + ' gagne !'}</p><button class="btn miel">Suite</button>`, 'scr mid in', 1.1); $('.pu', el).append(copie(pull(J[g === 1 ? b : a], 6))); son('mieux'); await z.tap($('.btn', el));
    }
    return { sc: pts, pts, txt: tx };
  };
  const r = await Promise.race([run(), saut]); z.kill(); sauteMini = null; musique(null); return r;
}
async function resultat(s, J, id, r, mult) {
  musique('voeux', 1, .6); const o = J.map((_, i) => i).sort((a, b) => r.pts[b] - r.pts[a]);
  const el = s.screen(`<div id="t"></div>${mult > 1 ? '<p class="big" style="color:var(--miel)">Points doublés !</p>' : ''}${o.map(i => `<div class="rk"><b>${esc(J[i].nom)}<br><i>${esc(r.txt[i])}</i></b>${mult ? `<em>+${r.pts[i] * mult}</em>` : ''}</div>`).join('')}<button class="btn miel">Suite</button>`, 'scr in', .7);
  $('#t', el).append(titre('RÉSULTAT', larg() - 90)); el.querySelectorAll('.rk').forEach((d, k) => d.prepend(copie(pull(J[o[k]], 2)))); son('mieux'); boutonPause(false); await s.tap($('.btn', el));
}
const avance = (P, pts, tour) => { const mx = Math.max(1, ...pts); return pts.map(v => clamp(v / mx * tour / P.n, 0, 1)); };
async function jouer(P) {
  const s = neuf(); let avant = P.J.map(j => j.pts), tA = P.tour, montre = P.tour > 0;
  while (P.tour < P.n) {
    // tableau : les pulls avancent
    musique('houx', 1, .6); boutonPause(true); const n = P.J.length, c = n <= 2 ? 2 : n <= 9 ? 3 : 4, sz = Math.min(5, Math.floor((larg() - 40 - (c - 1) * 8) / c / 35 * 2) / 2);
    const dernier = P.tour === P.n - 1; if (montre) {
      const el = s.screen(`<div id="t"></div><div class="board" style="grid-template-columns:repeat(${c},1fr)">${P.J.map(j => `<div><canvas></canvas><b>${esc(j.nom)}</b><span></span></div>`).join('')}</div><p class="c dim">Encore ${plur(P.n - P.tour, 'mini-jeu').replace('jeus', 'jeux')}</p><button class="btn">Suite</button>`, 'scr mid in');
      $('#t', el).append(titre('LES PULLS', larg() - 120)); const cs = [...el.querySelectorAll('.board canvas')], sp = [...el.querySelectorAll('.board span')], f0 = avance(P, avant, tA), f1 = avance(P, P.J.map(j => j.pts), P.tour); let pr = 0;
      s.loop((dt, t) => { const k = clamp((t - .35) / 1.6, 0, 1), e = 1 - (1 - k) ** 2; if (k > 0 && k < 1 && t > pr) { son('maille'); pr = t + .05; } cs.forEach((v, i) => { pullPartiel(v, P.J[i], f0[i] + (f1[i] - f0[i]) * e, sz); sp[i].textContent = plur(Math.round(avant[i] + (P.J[i].pts - avant[i]) * e), 'point'); }); return k >= 1; });
      await s.tap($('.btn', el));
    }
    // le dernier choisit entre deux mini-jeux
    const ok = Object.keys(JEUX).filter(i => (JEUX[i].min || 2) <= n); let lib = ok.filter(i => !P.faits.includes(i)); if (lib.length < 2) lib = ok.filter(i => i !== P.faits[P.faits.length - 1]);
    const dt = P.faits.length ? JEUX[P.faits[P.faits.length - 1]].type : ''; lib = melange(lib).sort((a, b) => (JEUX[a].type === dt) - (JEUX[b].type === dt)); const a = lib[0], b = lib.find(i => JEUX[i].type !== JEUX[a].type) || lib[1];
    const mn = Math.min(...P.J.map(j => j.pts)), q = P.J.filter(j => j.pts === mn), qui = P.tour ? `<b>${esc(melange(q)[0].nom)}</b>, tu es à la traîne : à toi de choisir !` : 'La plus jeune personne de la table choisit.';
    const el = s.screen(`<div id="t"></div><p class="c" style="font-size:20px">${qui}</p>${carte(a)}${carte(b)}${dernier ? '<p class="c big" style="color:var(--miel)">Dernier jeu : les points comptent double !</p>' : ''}`, 'scr mid in'); $('#t', el).append(titre(dernier ? 'LE FINAL' : 'JEU ' + (P.tour + 1), larg() - 110)); icones(el);
    const id = [a, b][await s.choix(el.querySelectorAll('.cat'))], r = await mini(s, P.J, id); avant = P.J.map(j => j.pts); tA = P.tour; P.faits.push(id);
    if (r) { const m = dernier ? 2 : 1; P.J.forEach((j, i) => { j.pts += r.pts[i] * m; }); P.tour++; ecrit('pm-partie', P); await resultat(s, P.J, id, r, m); montre = true; } else montre = false;
  }
  await finale(s, P);
}
async function finale(s, P) {
  boutonPause(false); localStorage.removeItem('pm-partie'); musique('vent', 1.1); const o = P.J.slice().sort((a, b) => b.pts - a.pts), top = o.filter(j => j.pts === o[0].pts), bas = o.filter(j => j.pts === o[o.length - 1].pts), perdu = melange(bas)[0], gage = o[0].pts > perdu.pts;
  const el = s.screen(`<div id="t"></div><div class="pu"></div><p class="huge c" style="overflow-wrap:anywhere">${top.map(j => esc(j.nom)).join(' et ')}</p><p class="big c" style="color:var(--miel)">${top.length > 1 ? 'se partagent' : 'remporte'} le Pull d’Or</p>
  <div style="width:100%;display:grid;gap:7px">${o.map(j => `<div class="rk"><b>${esc(j.nom)}</b><em>${j.pts}</em></div>`).join('')}</div>${gage ? `<div class="tag"><p class="big" style="font-size:20px">Gage pour ${esc(perdu.nom)}</p><p>${esc(pioche('gages', GAGES, 1)[0])}.</p></div>` : ''}<button class="btn" data-a="r">Revanche</button><button class="link" data-a="m">Menu</button>`, 'scr in', 1);
  $('#t', el).append(titre('JOYEUX\nNOËL !', larg() - 120, { max: 6 })); $('.pu', el).append(copie(pull({ ...top[0], or: 1 }, 6))); el.querySelectorAll('.rk').forEach((d, i) => d.prepend(copie(pull(o[i], 2)))); son('mieux');
  const { c, g, W, H } = s.canvas(stage); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'; const fx = new Effets(); let pr = .2; s.loop((dt, t) => { g.clearRect(0, 0, W, H); if (t > pr && t < 6) { fx.laine(rnd(.1, .9) * W, rnd(.1, .5) * H, 24, LAINES.map(l => l[0]), 330); pr = t + .5; } fx.draw(g, dt); });
  const i = await s.choix([$('[data-a=r]', el), $('[data-a=m]', el)]); if (i) return menu(); partie = { J: P.J.map(j => ({ ...j, pts: 0 })), n: P.n, tour: 0, faits: [] }; ecrit('pm-partie', partie); jouer(partie);
}
// ---------- Pause ----------
$('#pause').addEventListener('click', () => {
  if (pauseOn) return; pauseOn = true; son('clic'); const o = $('#over'); o.hidden = false;
  o.innerHTML = `<p class="huge c">Pause</p><button class="btn miel" data-a="r">Reprendre</button>${sauteMini ? '<button class="btn" data-a="s">Passer ce mini-jeu</button>' : ''}<button class="btn pin" data-a="m">Retour au menu</button><button class="link" data-a="v">${muet ? 'Remettre le son' : 'Couper le son'}</button>`;
  o.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; son('clic'); if (a === 'v') { setMuet(!muet); e.target.textContent = muet ? 'Remettre le son' : 'Couper le son'; return; } o.hidden = true; pauseOn = false; if (a === 's') sauteMini?.(); if (a === 'm') menu(); };
});
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.target.closest('.full,.qz')) e.preventDefault(); }, { passive: false });
let ecran; const veille = async () => { try { if (!ecran || ecran.released) ecran = await navigator.wakeLock.request('screen'); } catch (e) {} }; document.addEventListener('click', veille);
document.fonts.load('800 20px G').finally(menu);
