// Tintamare — affichage, doigt, menus
(() => {
const $=s=>document.querySelector(s), W=T.W, fmt=T.fmt, KEY='tintamare-v1', TAU=Math.PI*2;
const ic=(n)=>`<svg><use href="#i-${n}"/></svg>`;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let s, w, bg, old=null, fade=1, px=1, scale=2, H=600, cw=0, ch=0, qual=2, started=false, away=0;
const cv=$('#cv'), g=cv.getContext('2d');
let store=null; try{ store=window.localStorage; store.getItem(KEY); }catch(e){ store=null; }
function read(){ try{ return T.load(JSON.parse(store.getItem(KEY))); }catch(e){ return null; } }
let wiped=false;
function save(){ if(!store||wiped) return; s.saved=Date.now(); try{ store.setItem(KEY,JSON.stringify(s)); }catch(e){} }
s=read(); const isNew=!s; if(!s){ s=T.newGame(); if(reduce) s.opt.calme=1; }
w=new T.World(s,600);

// ---- Mise à l'échelle et décor ----
let sp={}, puffs=[], cl, clw;
function rebake(cross){ if(cross&&bg&&!s.opt.calme){ old=bg; fade=0; } bg=A.bake(s.valley,s.step,H,scale); const D=bg.P.deep; document.documentElement.style.setProperty('--deep',D); $('meta[name=theme-color]').content=D;
  cl=A.cloud(bg.P.cloud,scale); clw=A.cloud('#4fb4e6',scale); puffs=[1,2,3].map(i=>A.puff(A.al(bg.P.cloud,.62),scale,i*7)); }
function resize(){ const r=$('#stage').getBoundingClientRect(); if(!r.width||!r.height) return; const dpr=Math.min(window.devicePixelRatio||1,qual); px=r.width/W; const nh=Math.max(400,r.height/px), k=r.height/px<400?r.height/(400*px):1; px*=k; H=nh; scale=px*dpr; cw=r.width; ch=r.height; cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr); w.H=H; sp=A.drops(scale); old=null; fade=1; rebake(false); }
let rt; addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(resize,120); });

// ---- Effets ----
let fl=[], pa=[], rip=[], arcs=[], sq={}, face=0, shake=0;
function float(x,y,txt,size,col,big){ if(fl.length>(s.opt.calme?8:22)) { if(!big) return; fl.shift(); } fl.push({x,y,txt,size,col,t:0,big}); }
function burst(x,y,n,cols,v=90){ if(s.opt.calme) n=n>>2; for(let i=0;i<n&&pa.length<220;i++){ const a=Math.random()*TAU,k=v*(.3+Math.random()); pa.push({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k-v*.4,r:1+Math.random()*2.2,c:cols[i%cols.length],t:0,l:.5+Math.random()*.6}); } }
let lastF=0,lastA=-1;
function events(){ for(const e of w.ev){ 
  if(e.k==='hit'){ const q=sq[e.p.id]||(sq[e.p.id]={v:0,x:0,r:0,rv:0}); q.v-=5; q.rv+=(e.x-e.p.x)*.07; S.hit(e.p.t,1-e.p.fy,e.combo,e.big);
    burst(e.x,e.y,e.big?6:2,['#ffffff','#bdf0ff'],50);
    const now=w.t; if(e.chord){ if(now-lastA>.45){ lastA=now; float(e.x,e.y-14,'Accord +'+fmt(e.g),17,'#ffe14d',1); } S.chord(); burst(e.x,e.y,9,['#ffe14d','#ff9ec4','#9df0d0','#fff'],110); }
    else if(e.gold||e.big||now-lastF>.09){ lastF=now; float(e.x+(Math.random()-.5)*14,e.y-8,'+'+fmt(e.g),e.gold||e.big?16:12+Math.min(4,e.combo*.5),e.gold?'#ffe14d':e.combo>4?'#ffd0e2':'#ffffff',e.gold||e.big); }
  } else if(e.k==='splash'){ if(rip.length<34) rip.push({x:e.x,y:H-T.WATER+10+Math.random()*34,t:0,b:e.big||e.gold}); }
  else if(e.k==='spit'){ const q=sq[e.p.id]||(sq[e.p.id]={v:0,x:0,r:0,rv:0}); q.v+=9; burst(e.p.x,w.py(e.p)-26,8,['#fff','#9fe8ff'],100); if(s.opt.vibre&&navigator.vibrate) try{navigator.vibrate(8);}catch(_){} }
  else if(e.k==='arc'){ arcs.push({a:e.p,b:e.q,t:0}); const q=sq[e.q.id]||(sq[e.q.id]={v:0,x:0,r:0,rv:0}); q.v-=3; }
} w.ev.length=0; }

// ---- Dessin ----
const img=(c,x,y,wd,h)=>g.drawImage(c,x,y,wd??c.width/scale,h??c.height/scale);
function draw(t,dt){
  const wl=H-T.WATER, P=bg.P; g.setTransform(scale,0,0,scale,0,0); const off=(cw/px-W)/2; if(off>.5) { g.fillStyle=P.deep; g.fillRect(0,0,cw/px,H); g.translate(off,0); }
  g.globalAlpha=1; img(bg.c,0,0,W,H);
  if(fade<1){ fade=Math.min(1,fade+dt/1.6); g.globalAlpha=1-fade; img(old.c,0,0,W,H); g.globalAlpha=1; if(fade>=1) old=null; }
  const lt=s.opt.calme?t*.35:t;
  puffs.forEach((c,i)=>{ g.globalAlpha=.75; img(c,((lt*(3+i*1.4)+i*170)%520)-140,122+i*47); }); g.globalAlpha=1;
  const live=(z)=>{ bg.live.forEach((k,i)=>{ if((k in A.LZ)===z){ g.save(); if(fade<1&&i===bg.live.length-1&&A.STEPS[s.valley][s.step-1]?.l===k) g.globalAlpha=fade; A.LIVE[k](g,P,lt,wl,H,bg.near); g.restore(); } }); };
  live(true);
  // reflets qui bougent
  g.strokeStyle='rgba(255,255,255,.3)'; g.lineWidth=1.2; g.lineCap='round'; g.beginPath(); for(let i=0;i<13;i++){ const y=wl+9+(i*17)%62, x=(i*83+Math.sin(lt*.5+i)*14)%W, l=9+(i*7)%20; g.moveTo(x-l,y); g.lineTo(x+l,y); } g.stroke();
  live(false);
  for(const r of rip){ r.t+=dt; const k=r.t/.9; g.globalAlpha=Math.max(0,1-k)*.8; g.strokeStyle=r.b?'#ffe98a':'#ffffff'; g.lineWidth=1.4; g.beginPath(); g.ellipse(r.x,r.y,3+k*(r.b?26:15),(3+k*(r.b?26:15))*.3,0,0,TAU); g.stroke(); if(k<.25){ g.beginPath(); g.moveTo(r.x-3,r.y-2); g.lineTo(r.x-6,r.y-9-k*20); g.moveTo(r.x+3,r.y-2); g.lineTo(r.x+6,r.y-9-k*20); g.stroke(); } } rip=rip.filter(r=>r.t<.9); g.globalAlpha=1;
  // tiges
  const drag=ptr.p&&ptr.moved?ptr.p:null, stem=A.mix(P.leaf,'#ffffff',.12), stemD=A.mix(P.leaf,'#10303a',.45);
  for(const p of s.plants){ const y=w.py(p)+(p===drag?ptr.dy:0), x=p.x, bx=180+(x-180)*.93+Math.sin(p.id*2.4)*13, by=wl+12+(p.id*7)%26, sw=Math.sin(lt*.9+p.id)*4; for(const [c,l] of [[stemD,4.6],[stem,2.4]]){ g.strokeStyle=c; g.lineWidth=l; g.beginPath(); g.moveTo(bx,by); g.quadraticCurveTo(bx+(x-bx)*.1+sw,y+(by-y)*.45,x,y+(p.t==='feuille'?12:p.t==='campanule'?24:14)); g.stroke(); } g.fillStyle='rgba(255,255,255,.28)'; A.ell(g,bx,by,8,2.4); }
  // plantes
  const order=drag?[...s.plants.filter(p=>p!==drag),drag]:s.plants;
  for(const p of order){ const q=sq[p.id]||(sq[p.id]={v:0,x:0,r:0,rv:0,born:t}); q.v+=(-q.x*190-q.v*9)*dt; q.x+=q.v*dt; q.rv+=(-q.r*150-q.rv*8)*dt; q.r+=q.rv*dt; q.x=Math.max(-.35,Math.min(.5,q.x));
    const y=w.py(p)+(p===drag?ptr.dy:0), n=w.gauge[p.id], fat=p.t==='grenouille'&&n?n.n*.045:0; let k=1; if(q.born!==undefined){ const a=(t-q.born)/.4; k=a>=1?1:Math.max(.05,1+Math.sin(a*8)*.25*(1-a)-(1-a)**3); if(a>=1) delete q.born; }
    g.save(); g.translate(p.x,y); 
    if(drag&&p!==drag&&p.t===drag.t&&p.l===drag.l){ g.fillStyle=`rgba(255,225,77,${.4+Math.sin(t*7)*.16})`; A.ell(g,0,0,44,p.t==='feuille'?30:40); }
    if(p===drag){ k*=1.12; if(ptr.bin) g.globalAlpha=.55; }
    q.a=q.a===undefined?p.a:q.a+(p.a-q.a)*Math.min(1,dt*14);
    g.rotate((p.t==='feuille'?q.a:0)+q.r*.12+(p.t==='feuille'?0:Math.sin(lt*1.1+p.id)*.035)); g.scale(k*(1-q.x*.5+fat),k*(1+q.x+fat)); img(A.sprite(p.t,p.l,scale),-44,-44,88,88); g.restore();
    // niveau
    if(p.l>1){ const bx=p.x+(p.t==='feuille'?0:19), by=y+(p.t==='feuille'?20:19); g.fillStyle='#fffdf2'; A.ell(g,bx,by,8.4,8.4); g.fillStyle='#17404a'; g.font='800 11px Brico'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(p.l,bx,by+.6); }
  }
  for(const a of arcs){ a.t+=dt; g.globalAlpha=Math.max(0,1-a.t/.3); g.strokeStyle='#fffbd0'; g.lineWidth=2.4; const y1=w.py(a.a),y2=w.py(a.b),mx=(a.a.x+a.b.x)/2,my=Math.min(y1,y2)-22; g.beginPath(); g.moveTo(a.a.x,y1); g.quadraticCurveTo(mx,my,a.b.x,y2); g.stroke(); } arcs=arcs.filter(a=>a.t<.3); g.globalAlpha=1;
  // gouttes, étirées dans le sens de la chute
  for(const d of w.drops){ const v=Math.hypot(d.vx,d.vy), st=Math.min(.55,v/900), k=d.r/6.2, a=Math.atan2(d.vy,d.vx), c=d.gold?sp.gold:sp.n[Math.min(7,d.combo)]; g.save(); g.translate(d.x,d.y); if(d.lot.length||d.gold){ g.fillStyle='rgba(255,225,90,.35)'; A.ell(g,0,0,d.r*2.1,d.r*2.1); } if(!s.opt.calme){ g.strokeStyle=d.gold?'rgba(255,225,90,.4)':'rgba(255,255,255,.34)'; g.lineWidth=d.r*1.1; g.beginPath(); g.moveTo(0,0); g.lineTo(-d.vx*.045,-d.vy*.045); g.stroke(); } g.rotate(a); g.scale(k*(1+st),k*(1-st*.4)); img(c,-10,-10,20,20); g.restore(); }
  // nuage : l'eau dans son ventre montre combien d'averse il reste
  const cx=w.cx, cy=T.TOP-50+Math.sin(lt*1.2)*2.5, pour=w.pouring, wob=pour?Math.sin(t*22)*.018:Math.sin(lt*2)*.01; g.save(); g.translate(cx,cy); g.scale((1+wob)*.86,(1-wob)*.86); img(cl,-76,-50,150,90); g.save(); g.beginPath(); const lv=33-w.tank*52; g.moveTo(-80,60); g.lineTo(-80,lv); for(let x=-80;x<=80;x+=8) g.lineTo(x,lv+Math.sin(x*.09+t*3)*1.8); g.lineTo(80,60); g.clip(); g.globalAlpha=.8; img(clw,-76,-50,150,90); g.restore();
  g.fillStyle='#1d3f56'; if(w.dry&&!pour){ g.strokeStyle='#1d3f56'; g.lineWidth=2.6; for(const k of [-13,13]){ g.beginPath(); g.arc(k,2,4.4,.2,Math.PI-.2); g.stroke(); } A.ell(g,0,13,2.4,2); } else { const bl=(t%4.3)<.12?.15:1; A.ell(g,-13,2,3.3,4.2*bl); A.ell(g,13,2,3.3,4.2*bl); g.strokeStyle='#1d3f56'; g.lineWidth=2.6; if(pour) A.ell(g,0,12,4.6,5.4); else { g.beginPath(); g.arc(0,8,5.4,.3,Math.PI-.3); g.stroke(); } } g.fillStyle='rgba(255,130,150,.55)'; A.ell(g,-22,10,4.6,3); A.ell(g,22,10,4.6,3); g.restore();
  if(bird.on) A.bird(g,bird.x,bird.y,t,1);
  for(const p of pa){ p.t+=dt; p.vy+=170*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; g.globalAlpha=Math.max(0,1-p.t/p.l); g.fillStyle=p.c; A.ell(g,p.x,p.y,p.r,p.r); } pa=pa.filter(p=>p.t<p.l);
  g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; for(const f of fl){ f.t+=dt; const k=f.t/(f.big?1.1:.75); g.globalAlpha=k>.6?Math.max(0,(1-k)/.4):1; g.font=`800 ${f.size}px Brico`; const y=f.y-22*Math.sqrt(k), x=Math.max(34,Math.min(W-34,f.x)); g.strokeStyle='rgba(12,48,64,.62)'; g.lineWidth=3.2; g.strokeText(f.txt,x,y); g.fillStyle=f.col; g.fillText(f.txt,x,y); } fl=fl.filter(f=>f.t<(f.big?1.1:.75)); g.globalAlpha=1;
  if(drag&&s.plants.length>1){ const v=T.sellPrice(s,drag), tx=`Rendre à la mare : +${fmt(v)}`; g.font='750 14px Brico'; const m=g.measureText(tx).width+30; g.fillStyle=ptr.bin?'#ffd23f':'rgba(255,253,242,.92)'; g.beginPath(); g.roundRect(180-m/2,H-40,m,30,15); g.fill(); g.fillStyle='#17404a'; g.fillText(tx,180,H-24.5); }
}

// ---- Doigt ----
const ptr={id:null,p:null,moved:false,dy:0};
const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/px-(r.width/px-W)/2,(e.clientY-r.top)/px]; };
cv.addEventListener('pointerdown',e=>{ if(ptr.id!==null||!started) return; S.init(); closeSheet(); const [x,y]=pos(e); 
  if(bird.on&&Math.hypot(bird.x-x,bird.y-y)<44){ catchBird(); return; }
  try{ cv.setPointerCapture(e.pointerId); }catch(_){} ptr.id=e.pointerId; ptr.x0=x; ptr.y0=y; ptr.moved=false; ptr.bin=false; ptr.dy=0; let b=null,bd=37; for(const p of s.plants){ const d=Math.hypot(p.x-x,w.py(p)-y); if(d<bd){ bd=d; b=p; } } ptr.p=b; if(b){ ptr.ox=b.x-x; ptr.oy=w.py(b)-y; ptr.fx=b.x; ptr.fy=b.fy; } else { w.hold=true; w.tx=Math.max(34,Math.min(W-34,x)); } });
cv.addEventListener('pointermove',e=>{ if(e.pointerId!==ptr.id) return; const [x,y]=pos(e); if(!ptr.p){ w.tx=Math.max(34,Math.min(W-34,x)); return; } if(!ptr.moved&&Math.hypot(x-ptr.x0,y-ptr.y0)<7) return; if(!ptr.moved){ ptr.moved=true; w.drag=ptr.p; }
  const p=ptr.p; p.x=Math.max(30,Math.min(W-30,x+ptr.ox)); const yy=y+ptr.oy; p.fy=w.fyOf(yy); ptr.dy=Math.max(-40,Math.min(110,yy-w.py(p))); ptr.bin=yy>H-T.WATER+16&&s.plants.length>1; });
function end(e){ if(e.pointerId!==ptr.id) return; const p=ptr.p; ptr.id=null; w.hold=false; w.drag=null; ptr.p=null; if(!p||!s.plants.includes(p)) return;
  if(e.type==='pointercancel'){ if(ptr.moved){ p.x=ptr.fx; p.fy=ptr.fy; } return; }
  if(!ptr.moved){ if(p.t==='feuille'){ const L=[0,.36,.72,-.72,-.36]; let i=L.findIndex(a=>Math.abs(a-p.a)<.05); p.a=L[(i+1)%5]; tut(3); S.buy(); } const P=T.PLANTS[p.t]; toast(`${P.n}, niveau ${p.l}`,`${fmt(T.plantVal(p)*T.globalMul(s))} ♪ par note. ${p.t==='feuille'?'':P.d}`,1900,'info'); return; }
  if(ptr.bin){ const x=p.x, v=T.sell(s,p); burst(x,H-60,18,['#fff','#9fe8ff']); float(x,H-80,'+'+fmt(v),18,'#ffe14d',1); S.buy(); ui(true); return; }
  let twin=null,bd=46; for(const q of s.plants){ if(q===p||q.t!==p.t||q.l!==p.l) continue; const d=Math.hypot(q.x-p.x,w.py(q)-w.py(p)); if(d<bd){ bd=d; twin=q; } }
  if(twin){ T.merge(s,p,twin); delete w.gauge[p.id]; delete sq[p.id]; merged(twin); } else { settle(p); tut(2); }
  ui(true); save(); }
cv.addEventListener('pointerup',end); cv.addEventListener('pointercancel',end); cv.addEventListener('contextmenu',e=>e.preventDefault());
// évite que deux plantes se chevauchent
function settle(p){ for(let n=0;n<24;n++){ let hit=false; for(const q of s.plants){ if(q===p) continue; let dx=p.x-q.x, dy=w.py(p)-w.py(q), d=Math.hypot(dx,dy), m=p.t==='feuille'&&q.t==='feuille'?34:44; if(d<m){ if(d<1){ dx=1; dy=.3; d=1; } p.x=Math.max(30,Math.min(W-30,p.x+dx/d*(m-d+1))); p.fy=w.fyOf(w.py(p)+dy/d*(m-d+1)+(n>12?6:0)); hit=true; } } if(!hit) break; } }
function merged(p){ const c=A.lvCol(p.l); burst(p.x,w.py(p),26,[c,'#fff','#ffe14d'],150); float(p.x,w.py(p)-34,'Niveau '+p.l,19,'#ffffff',1); (sq[p.id]||(sq[p.id]={v:0,x:0,r:0,rv:0})).v=9; S.merge(); buzz(15); }
const buzz=n=>{ if(s.opt.vibre&&navigator.vibrate) try{ navigator.vibrate(n); }catch(_){} };

// ---- Martin-pêcheur ----
const bird={on:false,wait:45,x:0,y:0};
function birdStep(dt){ if(!bird.on){ bird.wait-=dt; if(bird.wait<=0&&s.step+s.st.valleys>0){ bird.on=true; bird.dir=Math.random()<.5?1:-1; bird.t=0; bird.y0=190+Math.random()*(H-420>0?H-420:40); S.bird(); } return; } bird.t+=dt; bird.x=bird.dir>0?-40+bird.t*52:W+40-bird.t*52; bird.y=bird.y0+Math.sin(bird.t*1.7)*30; if(bird.t>8.6){ bird.on=false; bird.wait=T.birdEvery(s.perks.oiseau); } }
function catchBird(){ bird.on=false; bird.wait=T.birdEvery(s.perks.oiseau); s.st.birds++; burst(bird.x,bird.y,26,['#1b93d8','#ff8c32','#fff'],150); S.merge(); buzz(20); const r=Math.random(); if(r<.34){ w.goldRain=12; toast('Pluie dorée !','Pendant 12 secondes'); } else if(r<.67){ w.boost=30; toast('Gains doublés !','Pendant 30 secondes'); } else { const n=Math.max(40,Math.ceil(s.rate*60)); s.notes+=n; s.st.total+=n; toast('+'+fmt(n)+' ♪','Cadeau du martin-pêcheur'); } }

// ---- Messages ----
function toast(a,b,ms=2600,cls=''){ const box=$('#toasts'); if(cls) box.querySelectorAll('.'+cls).forEach(x=>x.remove()); const d=document.createElement('div'); d.className='toast '+cls; const h=document.createElement('b'); h.textContent=a; d.append(h,b||''); box.append(d); while(box.children.length>2) box.firstChild.remove(); setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),400); },ms); }
function modal(html,btns){ const b=$('#box'); b.innerHTML=html; for(const [txt,fn,cls] of btns){ const e=document.createElement('button'); e.className='btn '+(cls||''); e.textContent=txt; e.onclick=()=>{ if(fn&&fn()===false) return; $('#modal').classList.remove('on'); }; b.append(e); } b.scrollTop=0; $('#modal').classList.add('on'); }

// ---- Premiers pas ----
let held=0;
const TUT=[()=>'Garde le doigt dans le ciel : le nuage vient et verse une averse.',()=>s.plants.length>1?'':'Achète une deuxième feuille, juste en bas.',()=>'Glisse une plante pour la placer sous la pluie.',()=>'Touche une feuille pour l’incliner.',()=>s.plants.some((p,i)=>s.plants.some((q,j)=>j>i&&q.t===p.t&&q.l===p.l))?'Pose une plante sur sa jumelle : elles fusionnent.':'Achète encore une feuille, tu pourras fusionner.',()=>'Remplis la barre, puis touche-la pour faire pousser la vallée.'];
function tut(i){ if(s.tuto===i){ s.tuto++; save(); } }
function tutStep(){ if(s.tuto===1&&(s.plants.length>1||s.st.merges)) tut(1); if(s.tuto===4&&s.st.merges) tut(4); if(s.tuto<=5&&s.step>0) s.tuto=6; const e=$('#tip'); let m=s.tuto<TUT.length&&started?TUT[s.tuto]():''; if(ptr.p&&ptr.moved) m=''; if(m){ if(e.textContent!==m) e.textContent=m; } e.classList.toggle('on',!!m); }

// ---- Menus ----
let tab=null, upd=[], sig='';
const setT=(e,t)=>{ if(e.textContent!==t) e.textContent=t; };
function row(name,desc,o){ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<div><b></b><em></em><p></p></div>`; r.querySelector('b').textContent=name; r.querySelector('p').textContent=desc; const b=document.createElement('button'); b.className='price'; b.innerHTML=ic(o.i)+'<span></span>'; b.setAttribute('aria-label','Acheter '+name); r.append(b); const sp=b.lastChild,em=r.querySelector('em'),sv=b.firstChild; const f=()=>{ setT(em,o.val()); const mx=o.max(); sv.style.display=mx?'none':''; setT(sp,mx?'Max':fmt(o.cost())); b.classList.toggle('ok',!mx&&o.can()); }; let tm; const go=()=>{ if(o.buy()){ S.buy(); buzz(8); ui(true); } else { S.no(); stop(); } }; const stop=()=>{ clearTimeout(tm); clearInterval(tm); }; b.onclick=e=>{ if(e.detail===0) go(); }; let sy; b.onpointerdown=e=>{ S.init(); sy=e.clientY; b._l=false; tm=setTimeout(()=>{ b._l=true; go(); tm=setInterval(go,130); },420); }; b.onpointerup=()=>{ stop(); if(!b._l) go(); }; b.onpointercancel=b.onpointerleave=()=>{ stop(); }; f(); upd.push(f); return r; }
const lead=t=>{ const p=document.createElement('p'); p.className='lead'; p.textContent=t; return p; };
function openSheet(t){ tab=t; upd=[]; const B=$('#body'); B.innerHTML=''; 
  if(t==='nuage'){ $('#sh').textContent='Nuage et jardinage'; for(const k in T.UPS){ const U=T.UPS[k]; B.append(row(U.n,U.d,{i:'note',val:()=>U.f(s),max:()=>s.ups[k]>=U.max,cost:()=>T.upCost(s,k),can:()=>s.notes>=T.upCost(s,k),buy:()=>T.buyUp(s,k)})); } }
  else if(t==='perles'){ $('#sh').textContent='Perles'; B.append(lead(s.st.valleys?'Ces bonus restent pour toujours, de vallée en vallée.':'Réveille une vallée entière pour gagner des perles. Ces bonus resteront pour toujours.')); for(const k in T.PERKS){ const U=T.PERKS[k]; B.append(row(U.n,U.d,{i:'pearl',val:()=>U.f(s.perks[k]),max:()=>s.perks[k]>=U.max,cost:()=>T.perkCost(s,k),can:()=>s.pearls>=T.perkCost(s,k),buy:()=>T.buyPerk(s,k)})); } }
  else if(t==='vallee'){ const V=T.VALLEYS[s.valley]; $('#sh').textContent=V.n; B.append(lead(`Vallée ${s.valley+1} sur 5${s.cycle?', cycle '+(s.cycle+1):''}. Chaque pousse redonne des couleurs au paysage et rapporte 25 % de plus.`)); V.steps.forEach((n,i)=>{ const r=document.createElement('div'); r.className='row'+(i<s.step?' done':''); r.innerHTML=`<span class="st">${ic(i<s.step?'ok':'o')}</span><div><b></b></div>`; r.querySelector('b').textContent=n; if(i>=s.step){ const p=document.createElement('span'); p.className='price'; p.innerHTML=ic('note')+fmt(T.stepCost(s,i)); r.append(p); } B.append(r); }); }
  else { $('#sh').textContent='Carnet'; const st=s.st, rows=[['Notes jouées',fmt(st.hits)],['Accords',fmt(st.chords)],['Fusions',fmt(st.merges)],['Meilleur ricochet',st.best],['Plus haut niveau',st.top],['Vallées réveillées',st.valleys]]; B.insertAdjacentHTML('beforeend','<div class="stats">'+rows.map(r=>`<div>${r[0]}<b>${r[1]}</b></div>`).join('')+'</div>'); B.append(lead(`${s.goals.length} exploits sur ${T.GOALS.length}. Chacun rapporte 3 % de gains en plus.`)); T.GOALS.forEach((G,i)=>{ const ok=s.goals.includes(i),r=document.createElement('div'); r.className='row'+(ok?' done':''); r.innerHTML=`<span class="st">${ic(ok?'ok':'o')}</span><div><b></b><p></p></div>`; r.querySelector('b').textContent=G[0]; r.querySelector('p').textContent=G[1]; B.append(r); }); }
  B.scrollTop=0; $('#sheet').classList.add('on'); document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t)); }
function closeSheet(){ if(!tab) return; tab=null; upd=[]; $('#sheet').classList.remove('on'); document.querySelectorAll('#nav button').forEach(b=>b.classList.remove('on')); }
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{ S.init(); tab===b.dataset.t?closeSheet():openSheet(b.dataset.t); }); $('#shx').onclick=closeSheet;

let cards=[];
function buildShop(){ const un=T.unlocked(s), box=$('#shop'), sl=box.scrollLeft; box.innerHTML=''; cards=[];
  for(const t of un){ const b=document.createElement('button'); b.className='card'; b.innerHTML=`<canvas width="150" height="150"></canvas><i></i><span></span><div class="price">${ic('note')}<span style="margin:0;font:inherit"></span></div>`; b.children[2].textContent=T.PLANTS[t].n.replace(' des neiges','').replace(' d’or',''); const c=b.firstChild.getContext('2d'); c.translate(75,75); c.scale(1.72,1.72); A.plant(c,t,T.seed(s)); b.onclick=()=>buy(t); b.setAttribute('aria-label','Acheter : '+T.PLANTS[t].n); box.append(b); cards.push({t,b,p:b.querySelector('.price span'),i:b.querySelector('i')}); }
  const nx=!un.includes('champi')?'Champignon après la 1re pousse':!un.includes('campanule')?'Campanule après la 3e pousse':un.length<7?'Nouvelle plante à la prochaine vallée':''; if(nx){ const d=document.createElement('div'); d.className='card lock'; d.textContent=nx; box.append(d); }
  box.scrollLeft=sl; for(const t of un) if(!s.seen.includes(t)){ s.seen.push(t); setTimeout(()=>toast('Nouvelle plante : '+T.PLANTS[t].n,T.PLANTS[t].d,4200),1300); } }
function buy(t){ S.init(); const c=T.canBuy(s,t); if(c==='cher'){ S.no(); return; } if(c==='plein'){ S.no(); toast('Plus de place','Fusionne deux plantes, ou achète « Terre fertile » dans Nuage.',3000,'info'); return; } const r=T.buyPlant(s,t); if(r.merged) merged(r.plant); else { settle(r.plant); burst(r.plant.x,w.py(r.plant),12,[A.lvCol(r.plant.l),'#fff']); S.buy(); } buzz(8); ui(true); save(); }
$('#grow').onclick=()=>{ S.init(); if(s.step>=8){ leave(); return; } const n=T.VALLEYS[s.valley].steps[s.step]; if(!T.grow(s)){ S.no(); return; } S.grow(); buzz(30); rebake(true); const f=bg.P.fl; for(let i=0;i<6;i++) burst(30+i*60,H-T.WATER-30-Math.random()*70,9,f.concat('#fff'),120); toast(n,s.step>=8?'La vallée est réveillée !':'Gains +25 %'); closeSheet(); ui(true); save(); };
function leave(){ const nx=T.VALLEYS[(s.valley+1)%5], p=T.pearlGain(s), last=s.valley===4; modal(`<h2>${T.VALLEYS[s.valley].n} chante à nouveau</h2><p>Le nuage peut partir vers <b>${nx.n}</b>${last?', pour un nouveau tour plus riche':''}.</p><div class="big" style="color:#6d4a9a">${ic('pearl')}+${fmt(p)} perles</div><p>Tu gardes tes perles, leurs bonus et ton carnet. Les notes, les plantes et les améliorations du nuage repartent de zéro.</p>`,[['Partir',()=>{ T.travel(s); w=new T.World(s,H); sq={}; fl=[]; S.setValley(s.valley); S.travel(); rebake(true); bird.on=false; closeSheet(); ui(true); save(); setTimeout(()=>{ toast(nx.n,`Vallée ${s.valley+1} sur 5`,3600); openSheet('perles'); },900); }],['Rester encore',null,'alt']]); }
$('#gear').onclick=()=>{ const sw=[['son','Sons'],['musique','Musique'],['vibre','Vibrations'],['calme','Effets réduits']]; modal(`<h2>Réglages</h2><div style="height:12px"></div>`+sw.map(([k,n])=>`<button class="sw ${s.opt[k]?'on':''}" data-k="${k}" role="switch" aria-checked="${!!s.opt[k]}"><span>${n}</span><i></i></button>`).join(''),[['Fermer'],['Copier ou reprendre une partie',()=>{ setTimeout(transfer); },'alt'],['Tout recommencer',()=>{ setTimeout(()=>modal('<h2>Tout effacer ?</h2><p>Tes vallées, tes perles et ton carnet seront perdus. On ne peut pas revenir en arrière.</p>',[['Non, je garde ma partie'],['Oui, tout effacer',()=>{ wiped=true; try{ store.removeItem(KEY); }catch(e){} location.reload(); },'bad']])); },'alt']]); document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; s.opt[k]=s.opt[k]?0:1; b.classList.toggle('on',!!s.opt[k]); b.setAttribute('aria-checked',!!s.opt[k]); S.apply(s.opt); save(); }); };
function transfer(){ save(); modal('<h2>Changer de téléphone</h2><p>Copie ce code et colle-le dans le jeu sur l’autre appareil. Pour reprendre une partie, colle son code ici.</p><textarea spellcheck="false" aria-label="Code de sauvegarde"></textarea>',[['Copier le code',()=>{ const a=$('textarea'); a.value=btoa(JSON.stringify(s)); a.select(); if(navigator.clipboard) navigator.clipboard.writeText(a.value).then(()=>toast('Code copié',''),()=>{}); return false; }],['Reprendre cette partie',()=>{ let o=null; try{ o=T.load(JSON.parse(atob($('textarea').value.trim()))); }catch(e){} if(!o){ toast('Code non reconnu','Vérifie que tu l’as copié en entier.'); return false; } s=o; s.saved=0; wiped=false; w=new T.World(s,H); save(); wiped=true; location.reload(); },'alt'],['Fermer',null,'alt']]); }

function ui(force){ setT($('#notes'),fmt(s.notes)); setT($('#rate'),fmt(s.rate)+' par seconde'); setT($('#pearls'),fmt(s.pearls)); $('#pearlb').style.display=s.st.valleys?'':'none';
  const n=T.unlocked(s).join()+T.seed(s)+s.valley; if(n!==sig){ sig=n; buildShop(); }
  for(const c of cards){ const k=T.canBuy(s,c.t); c.b.classList.toggle('ok',k==='ok'||k==='fusion'); setT(c.p,fmt(T.plantCost(s,c.t))); setT(c.i,T.seed(s)>1?String(T.seed(s)):''); }
  const G=$('#grow'); if(s.step<8){ const c=T.stepCost(s); setT($('#gs'),s.notes>=c?'Prêt à pousser':`À faire pousser, ${s.step+1} sur 8`); setT($('#gn'),T.VALLEYS[s.valley].steps[s.step]); const h=ic('note')+fmt(c); if(G._h!==h) $('#gp').innerHTML=G._h=h; $('#growf').style.transform=`scaleX(${Math.min(1,s.notes/c)})`; G.classList.toggle('ok',s.notes>=c); } else { setT($('#gs'),'Vallée réveillée'); setT($('#gn'),'Partir plus loin'); const h=ic('pearl')+'+'+fmt(T.pearlGain(s)); if(G._h!==h) $('#gp').innerHTML=G._h=h; $('#growf').style.transform='scaleX(1)'; G.classList.add('ok'); }
  for(const f of upd) f(); if(force&&tab==='vallee') openSheet('vallee');
  $('[data-t=nuage]').classList.toggle('dot',Object.keys(T.UPS).some(k=>s.ups[k]<T.UPS[k].max&&s.notes>=T.upCost(s,k))); $('[data-t=perles]').classList.toggle('dot',Object.keys(T.PERKS).some(k=>s.perks[k]<T.PERKS[k].max&&s.pearls>=T.perkCost(s,k)));
  const b=$('#boost'), m=[w.boost>0?`Gains ×2, ${Math.ceil(w.boost)} s`:'',w.goldRain>0?`Pluie dorée, ${Math.ceil(w.goldRain)} s`:''].filter(Boolean).join(' · '); b.style.display=m?'block':'none'; setT(b,m); }

// ---- Boucle ----
let last=0, acc=0, uiT=0, slow=0, frames=0;
function frame(ts){ requestAnimationFrame(frame); if(document.hidden) { last=ts; return; } const raw=(ts-last)/1000; last=ts; const dt=Math.min(.05,raw); acc+=dt; while(acc>=1/120){ w.step(1/120); acc-=1/120; } events(); if(started) birdStep(dt); if(w.hold&&started){ held+=dt; if(held>1.1) tut(0); } draw(w.t,dt);
  S.rain(w.pouring?.05:.014); uiT-=raw; if(uiT<=0){ uiT=.2; ui(); tutStep(); for(const i of T.checkGoals(s)) if(started) toast('Exploit : '+T.GOALS[i][0],'Gains +3 %',2600); }
  if(started&&raw<.2){ frames++; slow+=raw; if(frames>=150){ if(slow/frames>.026&&qual>1.2){ qual=qual>1.6?1.5:1.2; resize(); } frames=0; slow=0; } } }
function back(sec){ if(sec<60||s.rate<=0) return; const n=T.offline(s,sec); if(n<1) return; s.notes+=n; s.st.total+=n; const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60); modal(`<h2>Il a plu sans toi</h2><p>Pendant ${h?h+' h'+(m?' '+m+' min':''):m+' min'}, les plantes ont continué à jouer.</p><div class="big">${ic('note')}+${fmt(n)}</div>`,[['Récolter',()=>S.init()]]); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ away=Date.now(); save(); S.sleep(); w.hold=false; } else { S.wake(); if(away&&started) back((Date.now()-away)/1000); away=0; } });
addEventListener('pagehide',save); setInterval(()=>{ if(started&&!document.hidden) save(); },5000);
document.querySelector('#title h1').innerHTML=[...'Tintamare'].map((c,i)=>`<span aria-hidden="true" style="animation-delay:${-i*.31}s">${c}</span>`).join('');
$('#play').textContent=isNew?'Jouer':'Continuer';
$('#play').onclick=()=>{ started=true; S.init(); S.apply(s.opt); S.setValley(s.valley); $('#title').classList.add('off'); document.body.classList.remove('titre'); if(!isNew&&s.saved) back((Date.now()-s.saved)/1000); ui(true); };
if(/[?&]test/.test(location.search)) window.__t={ get s(){return s;}, get w(){return w;}, T, rebake:()=>rebake(false), ui, bird, leave };
ui(true); resize(); (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(t=>{ last=t; frame(t); }));
if('serviceWorker' in navigator&&location.protocol==='https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
