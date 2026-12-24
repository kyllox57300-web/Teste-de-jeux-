// Tintamare — règles du jeu, sans affichage (utilisable aussi dans node pour l'équilibrage)
const T = (() => {
const W = 360, TOP = 134, WATER = 84, MAXHITS = 16, MAXDROPS = 130;

// ---- Contenu ----
const PLANTS = {
  feuille:   { n:'Feuille', v:1, c:10, r:0, half:35, kick:190, e:.55, d:'Fait rebondir les gouttes. Touche-la pour l’incliner.' },
  champi:    { n:'Champignon', v:1.6, c:70, r:25, kick:395, e:.8, d:'Un tremplin : renvoie les gouttes très haut.' },
  campanule: { n:'Campanule', v:4.5, c:700, r:21, kick:170, e:.4, d:'Rebond mou, mais une note qui rapporte gros.' },
  grenouille:{ n:'Grenouille', v:4, c:6000, r:24, kick:300, e:.5, d:'Avale 5 gouttes, puis en recrache une énorme.' },
  pissenlit: { n:'Pissenlit', v:4, c:50000, r:23, kick:250, e:.5, d:'Sépare chaque goutte en deux.' },
  lotus:     { n:'Lotus d’or', v:8, c:4e5, r:24, kick:210, e:.5, d:'Double la valeur de la goutte pour la suite.' },
  etoile:    { n:'Étoile des neiges', v:10, c:3e6, r:23, kick:230, e:.5, d:'Fait aussi sonner ses deux voisines.' },
};
const ORDER = Object.keys(PLANTS);

const VALLEYS = [
  { n:'La Mare aux Libellules', cost0:120, ratio:6, pearls:6, gift:null,
    steps:['Roseaux','Fleurs des prés','Nénuphars','Canards','Saule pleureur','Libellules','Cabane','Arc-en-ciel'] },
  { n:'Les Rizières Roses', cost0:5000, ratio:7.2, pearls:14, gift:'grenouille',
    steps:['Herbes hautes','Rizières','Carpes','Cerisiers','Pont rouge','Lanternes','Pagode','Pétales au vent'] },
  { n:'Le Lagon Turquoise', cost0:2e5, ratio:8.2, pearls:32, gift:'pissenlit',
    steps:['Coraux','Hibiscus','Poissons','Palmiers','Pirogue','Paillote','Papillons','Voilier'] },
  { n:'Le Bois Roux', cost0:5e6, ratio:8.6, pearls:75, gift:'lotus',
    steps:['Herbes rousses','Citrouilles','Érables','Oies','Moulin','Feuilles au vent','Barque','Montgolfières'] },
  { n:'Le Lac Boréal', cost0:6e7, ratio:8.5, pearls:170, gift:'etoile',
    steps:['Sapins','Cristaux de glace','Ciel étoilé','Pingouins','Chalet','Flocons','Lampions','Aurore boréale'] },
];
const CYCLE_COST = 2e7, STEP_MUL = 1.25;

const UPS = {
  pluie:  { n:'Pluie', c:60, k:2.3, max:22, d:'Plus de gouttes tombent du nuage.', f:s=>fr1(rain(s))+' gouttes/s' },
  taille: { n:'Grosses gouttes', c:250, k:3.2, max:999, d:'Chaque note rapporte 20 % de plus.', f:s=>'×'+fmt(1.2**s.ups.taille) },
  place:  { n:'Terre fertile', c:400, k:10, max:8, d:'Une plante de plus dans la vallée.', f:s=>slots(s)+' places' },
  combo:  { n:'Ricochets', c:1200, k:4.6, max:15, d:'Changer de plante rapporte encore plus.', f:s=>'+'+Math.round(comboStep(s)*100)+' % par rebond' },
  graine: { n:'Belles graines', c:8000, k:30, max:40, d:'Les plantes s’achètent un niveau plus haut. Les petites grandissent aussi.', f:s=>'niveau '+seed(s) },
  averse: { n:'Averse', c:800, k:4.5, max:10, d:'Le nuage tient plus longtemps sous ton doigt.', f:s=>fr1(averseTime(s))+' s' },
  or:     { n:'Gouttes dorées', c:9000, k:5, max:12, d:'Plus de gouttes dorées, qui valent 10 fois plus.', f:s=>Math.round(goldChance(s)*100)+' % des gouttes' },
};
const PERKS = {
  nacre:  { n:'Nacre', c:2, k:1.55, max:99, d:'Tous les gains ×1,5, pour toujours.', f:l=>'×'+fmt(1.5**l) },
  bagage: { n:'Bagage', c:2, k:3, max:6, d:'Commence chaque vallée avec des notes en poche.', f:l=>l?fmt(bagage(l))+' ♪':'rien' },
  sac:    { n:'Jardinière', c:4, k:2.6, max:4, d:'Une place de plante en plus.', f:l=>'+'+l },
  accord: { n:'Oreille absolue', c:3, k:2, max:10, d:'Les accords rapportent davantage.', f:l=>'×'+(3+l) },
  source: { n:'Source vive', c:3, k:1.9, max:8, d:'Le nuage se remplit plus vite.', f:l=>'+'+l*20+' %' },
  reve:   { n:'Pluie de nuit', c:3, k:2.2, max:5, d:'Gagne plus quand le jeu est fermé.', f:l=>(40+l*12)+' %, '+(4+l*4)+' h max' },
  oiseau: { n:'Graines d’oiseau', c:4, k:2.2, max:5, d:'Le martin-pêcheur passe plus souvent.', f:l=>'toutes les '+Math.round(birdEvery(l))+' s' },
  vent:   { n:'Vent complice', c:12, k:1, max:1, d:'Le nuage lance ses averses tout seul.', f:l=>l?'actif':'inactif' },
};
const GOALS = [
  ['Première goutte','Joue 10 notes',s=>s.st.hits>=10],
  ['Petite musique','Joue 1 000 notes',s=>s.st.hits>=1e3],
  ['Concert','Joue 20 000 notes',s=>s.st.hits>=2e4],
  ['Symphonie','Joue 200 000 notes',s=>s.st.hits>=2e5],
  ['Greffe','Fusionne deux plantes',s=>s.st.merges>=1],
  ['Main verte','Fusionne 40 fois',s=>s.st.merges>=40],
  ['Pépiniériste','Fusionne 250 fois',s=>s.st.merges>=250],
  ['Ricochet','Un ricochet sur 5 plantes',s=>s.st.best>=5],
  ['Grand ricochet','Un ricochet sur 9 plantes',s=>s.st.best>=9],
  ['Ricochet parfait','Un ricochet sur 14 plantes',s=>s.st.best>=14],
  ['Accord','Réussis un accord',s=>s.st.chords>=1],
  ['Harmonie','Réussis 500 accords',s=>s.st.chords>=500],
  ['Orchestre','Réussis 10 000 accords',s=>s.st.chords>=1e4],
  ['Belle plante','Une plante de niveau 5',s=>s.st.top>=5],
  ['Plante géante','Une plante de niveau 10',s=>s.st.top>=10],
  ['Plante de légende','Une plante de niveau 16',s=>s.st.top>=16],
  ['Ami des oiseaux','Attrape 5 martins-pêcheurs',s=>s.st.birds>=5],
  ['Ornithologue','Attrape 50 martins-pêcheurs',s=>s.st.birds>=50],
  ['Ruée vers l’or','200 gouttes dorées',s=>s.st.golds>=200],
  ['Premier réveil','Réveille une vallée',s=>s.st.valleys>=1],
  ['Grand voyage','Réveille 3 vallées',s=>s.st.valleys>=3],
  ['Tour du monde','Réveille les 5 vallées',s=>s.st.valleys>=5],
  ['Deuxième tour','Réveille 10 vallées',s=>s.st.valleys>=10],
  ['Millionnaire','Gagne 1 M ♪ en tout',s=>s.st.total>=1e6],
];

// ---- Nombres ----
const UNITS = ['','k','M','Md','Bn','Bd','Tn','Td','Qa','Qd'];
function fmt(x){
  if (!isFinite(x)) return '∞';
  if (x < 9.95) return x.toFixed(1).replace('.0','').replace('.', ',');
  if (x < 1000) return String(Math.floor(x));
  let u = Math.min(UNITS.length-1, Math.floor(Math.log10(x)/3 + 1e-9)), y = x / 1000**u;
  if (y >= 1000) return x.toExponential(1).replace('.', ',').replace('e+','e');
  const dec = y < 10 ? 2 : y < 100 ? 1 : 0, p = 10**dec;
  return (Math.floor(y*p + 1e-6)/p).toFixed(dec).replace(/\.?0+$/, m => dec ? '' : m).replace('.', ',') + ' ' + UNITS[u];
}
const fr1 = x => x.toFixed(1).replace('.', ',');

// ---- État ----
function fresh(){
  return { v:1, notes:0, valley:0, cycle:0, step:0, pearls:0, plants:[], nid:1,
    ups:Object.fromEntries(Object.keys(UPS).map(k=>[k,0])), perks:Object.fromEntries(Object.keys(PERKS).map(k=>[k,0])),
    bought:{}, seen:['feuille'], goals:[], tuto:0, rate:0, time:0,
    st:{ hits:0, merges:0, best:0, chords:0, top:1, birds:0, golds:0, valleys:0, total:0 },
    opt:{ son:1, musique:1, vibre:1, calme:0 } };
}
function newGame(){ const s = fresh(); addPlant(s,'feuille',1,180,.52); return s; }
const perk = (s,k)=>s.perks[k]||0;
const rain = s => 1.1 + .36*s.ups.pluie;
const slots = s => 5 + s.ups.place + perk(s,'sac');
const comboStep = s => .3 + .08*s.ups.combo;
const seed = s => 1 + s.ups.graine;
const averseTime = s => 3 + .6*s.ups.averse;
const refill = s => averseTime(s) / (13 / (1 + .2*perk(s,'source')));   // secondes d'averse regagnées par seconde
const goldChance = s => .02 + .01*s.ups.or;
const birdEvery = l => 95 / (1 + .22*l);
const bagage = l => 120 * 12**(l-1);
const goalMul = s => 1 + .03*s.goals.length;
const globalMul = s => 1.2**s.ups.taille * STEP_MUL**s.step * 1.5**perk(s,'nacre') * goalMul(s);
const plantVal = p => PLANTS[p.t].v * 2.3**(p.l-1);
const upCost = (s,k) => Math.ceil(UPS[k].c * UPS[k].k**s.ups[k]);
const perkCost = (s,k) => Math.ceil(PERKS[k].c * PERKS[k].k**perk(s,k));
const plantCost = (s,t) => Math.ceil(PLANTS[t].c * 6**(seed(s)-1) * 1.36**(s.bought[t]||0));
const stepCost = (s,i=s.step) => { const v = VALLEYS[s.valley]; return Math.ceil((v.cost0 * v.ratio**i)**(s.cycle ? .85 : 1) * CYCLE_COST**s.cycle); };
const pearlGain = s => Math.round(VALLEYS[s.valley].pearls * 4**s.cycle);
// Plantes en vente : la vallée 1 les débloque une à une, chaque vallée suivante en apporte une.
function unlocked(s){
  const far = s.cycle > 0 ? 4 : s.valley, out = ['feuille'];
  if (far > 0 || s.step >= 1) out.push('champi');
  if (far > 0 || s.step >= 3) out.push('campanule');
  for (let i = 1; i <= far; i++) out.push(VALLEYS[i].gift);
  return out;
}

function addPlant(s,t,l,x,fy){ const p = { id:s.nid++, t, l, x, fy, a:0 }; s.plants.push(p); s.st.top = Math.max(s.st.top,l); return p; }
function freeSpot(s, rnd=Math.random){
  let best = null, bd = -1;
  for (let i=0;i<60;i++){
    const x = 50+rnd()*260, fy = .06+rnd()*.88;
    let d = 1e9; for (const p of s.plants) d = Math.min(d, Math.hypot(p.x-x,(p.fy-fy)*400));
    d = Math.min(d,130) - Math.abs(x-180)*.12;
    if (d>bd){ bd=d; best=[x,fy]; }
  }
  return best;
}
// Achat : pose dans un coin libre ; si la vallée est pleine, fusionne avec une jumelle s'il y en a une.
function canBuy(s,t){
  if (s.notes < plantCost(s,t)) return 'cher';
  if (s.plants.length < slots(s)) return 'ok';
  return s.plants.some(p=>p.t===t && p.l===seed(s)) ? 'fusion' : 'plein';
}
function buyPlant(s,t){
  const c = canBuy(s,t); if (c!=='ok' && c!=='fusion') return null;
  s.notes -= plantCost(s,t); s.bought[t] = (s.bought[t]||0)+1;
  if (c==='ok') return { plant:addPlant(s,t,seed(s),...freeSpot(s)), merged:false };
  const p = s.plants.find(p=>p.t===t && p.l===seed(s)); levelUp(s,p); return { plant:p, merged:true };
}
function levelUp(s,p){ p.l++; s.st.merges++; s.st.top = Math.max(s.st.top,p.l); }
function merge(s,a,b){ // a disparaît dans b
  if (a===b || a.t!==b.t || a.l!==b.l) return false;
  s.plants.splice(s.plants.indexOf(a),1); levelUp(s,b); return true;
}
const sellPrice = (s,p) => Math.floor(PLANTS[p.t].c * 6**(p.l-1) * .1);
function sell(s,p){ const i=s.plants.indexOf(p); if(i<0||s.plants.length<2) return 0; s.plants.splice(i,1); const g=sellPrice(s,p); s.notes+=g; return g; }
function buyUp(s,k){
  if (s.ups[k]>=UPS[k].max || s.notes<upCost(s,k)) return false;
  s.notes -= upCost(s,k); s.ups[k]++;
  if (k==='graine'){ for (const p of s.plants) p.l = Math.max(p.l, seed(s)); for (const t in s.bought) s.bought[t] = Math.floor(s.bought[t]*.3); s.st.top=Math.max(s.st.top,seed(s)); }
  return true;
}
function buyPerk(s,k){ if (perk(s,k)>=PERKS[k].max || s.pearls<perkCost(s,k)) return false; s.pearls-=perkCost(s,k); s.perks[k]=perk(s,k)+1; return true; }
function grow(s){ if (s.step>=8 || s.notes<stepCost(s)) return false; s.notes-=stepCost(s); s.step++; return true; }
function travel(s){
  if (s.step<8) return false;
  const g = pearlGain(s); s.pearls += g; s.st.valleys++;
  s.valley++; if (s.valley>=VALLEYS.length){ s.valley=0; s.cycle++; }
  s.step=0; s.plants=[]; s.bought={}; for (const k in s.ups) s.ups[k]=0;
  s.notes = perk(s,'bagage') ? bagage(perk(s,'bagage')) : 0; s.rate=0;
  addPlant(s,'feuille',1,180,.52); return g;
}
function checkGoals(s){ const out=[]; GOALS.forEach((g,i)=>{ if(!s.goals.includes(i)&&g[2](s)){ s.goals.push(i); out.push(i);} }); return out; }
function offline(s,sec){ const l=perk(s,'reve'); return Math.floor(s.rate * Math.min(sec,(4+l*4)*3600) * (.4+.12*l)); }

// ---- Monde physique ----
class World {
  constructor(s, H=640){ this.s=s; this.H=H; this.drops=[]; this.cx=180; this.tx=180; this.hold=false; this.tank=1; this.acc=0; this.t=0; this.ev=[];
    this.gauge={}; this.boost=0; this.goldRain=0; this.win=[]; this.winSum=0; this.auto=false; this.sil=false; this.drag=null; }
  py(p){ return TOP + 34 + p.fy*(this.H-WATER-TOP-34-48); }
  fyOf(y){ return Math.max(0,Math.min(1,(y-TOP-34)/(this.H-WATER-TOP-34-48))); }
  get pouring(){ return (this.hold||this.auto) && this.tank>0 && !this.dry; }
  spawn(x,o={}){
    const gold = o.gold ?? (this.goldRain>0 ? Math.random()<.6 : Math.random()<goldChance(this.s));
    if (gold) this.s.st.golds++;
    const d = { x, y:o.y??TOP-26, vx:o.vx??(Math.random()-.5)*26, vy:o.vy??60, r:o.r??5, mul:(o.mul??1)*(gold&&!o.raw?10:1), gold, combo:o.combo||0, hits:o.hits||0, types:o.types||0, last:o.last??-1, lot:o.lot||[], chord:o.chord||0, spat:o.spat||0, sp:o.sp||0, life:0, cd:0 };
    this.drops.push(d); return d;
  }
  pay(p, d, k=1){
    const s=this.s, g = plantVal(p)*globalMul(s)*k*(this.boost>0?2:1);
    s.notes+=g; s.st.total+=g; s.st.hits++; this.sec=(this.sec||0)+g;
    return g;
  }
  hit(p,d,nx,ny){
    const s=this.s, P=PLANTS[p.t], bit=1<<ORDER.indexOf(p.t);
    if (d.last!==p.id){ d.combo++; d.last=p.id; if (d.combo>s.st.best) s.st.best=d.combo; }
    d.hits++; d.types|=bit; d.cd=.05;
    const mult = d.mul*(1+comboStep(s)*(d.combo-1));
    let g = this.pay(p,d,mult), chord=false;
    let n=0; for(let b=d.types;b;b&=b-1) n++;
    if (n>=3 && !d.chord){ d.chord=1; chord=true; s.st.chords++; g += this.pay(p,d,mult*(2+perk(s,'accord'))); s.st.hits--; }
    this.ev.push({ k:'hit', p, x:d.x, y:d.y, g, combo:d.combo, gold:d.gold, chord, big:d.r>6 });
    if (p.t==='grenouille' && !d.spat){
      const q=this.gauge[p.id]||(this.gauge[p.id]={n:0,m:0,h:0,c:0,ty:0,go:0}); q.n++; q.m+=d.mul; q.h+=d.hits/5; q.c=Math.max(q.c,d.combo); q.ty|=d.types; q.go=q.go||d.gold;
      d.dead=true;
      if (q.n>=5){ this.ev.push({k:'spit',p}); const y=this.py(p);
        this.spawn(p.x,{ y:y-34, vy:-470, vx:(180-p.x)*.35+(Math.random()-.5)*110, r:8.5, mul:q.m*2, raw:true, spat:1, gold:q.go, combo:q.c, hits:Math.round(q.h)+1, types:q.ty, last:p.id }); delete this.gauge[p.id]; }
      return;
    }
    // rebond : vitesse minimale garantie pour que ça danse toujours
    const vn = d.vx*nx+d.vy*ny, out=Math.max(P.kick,-vn*P.e);
    d.vx += (out-vn)*nx; d.vy += (out-vn)*ny; d.vx = d.vx*.96+(Math.random()-.5)*34;
    if (p.t==='pissenlit'){
      if (d.sp<3 && this.drops.length<MAXDROPS){ d.sp++; const sp=70+Math.random()*50; this.spawn(d.x,{ y:d.y, vx:d.vx+sp, vy:d.vy, r:d.r, mul:d.mul, raw:true, gold:d.gold, combo:d.combo, hits:d.hits+1, types:d.types, last:d.last, lot:d.lot.slice(), chord:d.chord, spat:d.spat, sp:d.sp }).cd=.12; d.vx-=sp; if(d.gold) s.st.golds--; }
      d.hits++;
    } else if (p.t==='lotus' && d.lot.length<3 && !d.lot.includes(p.id)){ d.lot.push(p.id); d.mul*=2; d.lit=1; }
    else if (p.t==='etoile'){
      const near=s.plants.filter(q=>q!==p&&q.t!=='etoile').sort((a,b)=>this.dist2(a,p)-this.dist2(b,p)).slice(0,2);
      for (const q of near){ const g2=this.pay(q,d,mult); this.ev.push({k:'arc',p,q,g:g2}); }
    }
  }
  dist2(a,b){ return (a.x-b.x)**2+(this.py(a)-this.py(b))**2; }
  step(dt){
    const s=this.s, H=this.H; this.t+=dt; s.time+=dt;
    if (this.boost>0) this.boost-=dt; if (this.goldRain>0) this.goldRain-=dt;
    // nuage
    if (perk(s,'vent') && !this.hold){ if (this.tank>=1) this.auto=true; } else this.auto=false;
    const full=averseTime(s);
    if (this.pouring){ this.tank-=dt/full; if (this.tank<=0){ this.tank=0; this.dry=true; this.auto=false; } }
    else { this.tank=Math.min(1,this.tank+dt*refill(s)/full); if (this.tank>.12 && !this.hold) this.dry=false; }
    const goal = this.hold ? this.tx : 180+Math.sin(this.t*.33)*62;
    this.cx += (goal-this.cx)*Math.min(1,dt*(this.hold?9:1.6));
    this.acc += dt*rain(s)*(this.pouring?2.6:1)*(this.goldRain>0?1.5:1);
    while (this.acc>=1){ this.acc--; if (this.drops.length<MAXDROPS) this.spawn(this.cx+(Math.random()-.5)*(this.pouring?58:72)); }
    // gouttes
    const pl=s.plants, wl=H-WATER+14;
    for (const p of pl) p._y=this.py(p);
    for (const d of this.drops.slice()){
      if (d.dead) continue;
      d.life+=dt; d.vy+=430*dt; if (d.vy>560) d.vy=560; d.x+=d.vx*dt; d.y+=d.vy*dt; if (d.cd>0) d.cd-=dt;
      if (d.x<d.r){ d.x=d.r; d.vx=Math.abs(d.vx)*.8; } else if (d.x>W-d.r){ d.x=W-d.r; d.vx=-Math.abs(d.vx)*.8; }
      if (d.y>wl){ d.dead=true; this.ev.push({k:'splash',x:d.x,combo:d.combo,big:d.r>6,gold:d.gold}); continue; }
      if (d.cd>0 || d.hits>=MAXHITS || d.life>16) continue;
      for (const p of pl){
        if (p===this.drag) continue;
        const dx=d.x-p.x, dy=d.y-p._y; if (dx>46||dx<-46||dy>46||dy<-46) continue;
        if (p.t==='feuille'){
          const c=Math.cos(p.a), n=Math.sin(p.a), u=Math.max(-35,Math.min(35,dx*c+dy*n)), ex=dx-u*c, ey=dy-u*n, q=Math.hypot(ex,ey), R=d.r+4;
          if (q<R){ let nx=n, ny=-c; const side=ex*nx+ey*ny; if (side<0){ nx=-nx; ny=-ny; }
            if (d.vx*nx+d.vy*ny<0){ d.x+=nx*(R-q); d.y+=ny*(R-q); this.hit(p,d,nx,ny); break; } }
        } else {
          const R=PLANTS[p.t].r+d.r, q=Math.hypot(dx,dy)||1;
          if (q<R){ const nx=dx/q, ny=dy/q; if (d.vx*nx+d.vy*ny<0){ d.x=p.x+nx*R; d.y=p._y+ny*R; this.hit(p,d,nx,ny); break; } }
        }
      }
    }
    if (this.drops.some(d=>d.dead)) this.drops=this.drops.filter(d=>!d.dead);
    // rythme de gain (moyenne glissante de 15 s)
    this.st=(this.st||0)+dt;
    if (this.st>=1){ this.st-=1; const g=this.sec||0; this.sec=0; this.win.push(g); this.winSum+=g; if (this.win.length>15) this.winSum-=this.win.shift(); s.rate=Math.max(0,this.winSum/this.win.length); }
  }
}
// Vérifie une sauvegarde lue ; renvoie null si elle est inutilisable
function load(o){
  if (!o || typeof o!=='object' || o.v!==1 || !Array.isArray(o.plants)) return null;
  const s=fresh(), num=(x,d)=>typeof x==='number'&&isFinite(x)&&x>=0?x:d;
  for (const k of ['notes','valley','cycle','step','pearls','nid','tuto','rate','time','saved']) s[k]=num(o[k],s[k]||0);
  s.valley=Math.min(4,s.valley|0); s.step=Math.min(8,s.step|0); s.cycle|=0;
  for (const g of ['ups','perks','st','opt']) for (const k in s[g]) s[g][k]=num(o[g]&&o[g][k],s[g][k]);
  for (const t of ORDER) if (o.bought&&num(o.bought[t],0)) s.bought[t]=o.bought[t];
  s.seen=ORDER.filter(t=>Array.isArray(o.seen)&&o.seen.includes(t)); s.goals=[...new Set((o.goals||[]).filter(i=>GOALS[i]))];
  s.plants=o.plants.filter(p=>p&&PLANTS[p.t]).map((p,i)=>({id:i+1,t:p.t,l:Math.max(1,num(p.l,1)|0),x:Math.min(330,Math.max(30,num(p.x,180))),fy:Math.min(1,num(p.fy,.5)),a:typeof p.a==='number'&&isFinite(p.a)?p.a:0}));
  s.nid=s.plants.length+1; if (!s.plants.length) addPlant(s,'feuille',1,180,.52);
  return s;
}
return { W,TOP,WATER,PLANTS,ORDER,VALLEYS,UPS,PERKS,GOALS,STEP_MUL,fmt,newGame,load,rain,slots,seed,globalMul,plantVal,upCost,perkCost,plantCost,stepCost,pearlGain,unlocked,canBuy,buyPlant,merge,sell,sellPrice,buyUp,buyPerk,grow,travel,checkGoals,offline,birdEvery,World };
})();
if (typeof module!=='undefined') module.exports=T;
