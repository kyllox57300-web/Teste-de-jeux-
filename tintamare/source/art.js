// Tintamare — tous les dessins (Canvas 2D, rien d'importé)
const A = (() => {
const W=360, TAU=Math.PI*2;
const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex = c => '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix = (a,b,t) => { const x=rgb(a),y=rgb(b); return hex(x.map((v,i)=>v+(y[i]-v)*t)); };
const al = (h,a) => { const c=rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const rng = s => () => (s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0, ((s^s>>>13)>>>0)/4294967296);
function canvas(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w)); c.height=Math.max(1,Math.ceil(h)); return c; }

// ---- Palettes : une par vallée (couleurs « réveillées » ; la version sèche en est dérivée) ----
const PAL = [
 { sky:['#6fc3e8','#bfe8ec','#fdf6cf'], sun:'#fffbe0', sunp:[268,150,26], far:'#a9d3d6', mid:'#83c39b', near:'#4fa36a', shore:'#2f8156', water:['#7fd0d8','#1f7d8c'], deep:'#0c4653', leaf:'#2f9a58', trunk:'#7a5a45', fl:['#ff6f91','#ffd23f','#ffffff','#b488ff'], cloud:'#ffffff', dry:'#cdbb94' },
 { sky:['#e88fb4','#f9c3c0','#fff0d6'], sun:'#fff3dc', sunp:[96,176,34], far:'#c99fc4', mid:'#9d9fc0', near:'#5fa394', shore:'#2f7d74', water:['#f3b9c4','#5a6da0'], deep:'#2b2f5e', leaf:'#3f9c7c', trunk:'#5d4256', fl:['#ffffff','#ff8fb8','#ffd6e6','#ffe28a'], cloud:'#fff8f6', dry:'#c9ab9c' },
 { sky:['#1fa9d8','#74dbe4','#e2fbe6'], sun:'#ffffff', sunp:[288,130,24], far:'#7cc8d2', mid:'#4db79c', near:'#f2dc9c', shore:'#e6c078', water:['#5fe3d6','#0a8fae'], deep:'#04506b', leaf:'#1fa06a', trunk:'#8a6242', fl:['#ff4f6d','#ff9f2e','#ffe14d','#ff7ac0'], cloud:'#ffffff', dry:'#d5c39a' },
 { sky:['#f0a24f','#f9cd83','#fff1c9'], sun:'#fffbe8', sunp:[190,196,38], far:'#d69a72', mid:'#c56b45', near:'#a5582f', shore:'#6f4527', water:['#f0b56b','#7a4a4e'], deep:'#3c2333', leaf:'#d4682c', trunk:'#54342c', fl:['#e8442e','#ffb52e','#fff0c2','#b3324c'], cloud:'#fff6e6', dry:'#bfa58a' },
 { sky:['#141b4d','#3b4d95','#9fb4dc'], sun:'#f4f7ff', sunp:[78,140,20], far:'#6478b4', mid:'#8ea6d6', near:'#d3e2f7', shore:'#eff6ff', water:['#7ea2dc','#1c2a66'], deep:'#10183f', leaf:'#2d6a78', trunk:'#4b4560', fl:['#aef4ff','#d7c4ff','#ffffff','#8fe3ff'], cloud:'#eef3ff', dry:'#8e8ea3' },
];
const DRY_K = .82;
function palette(v,t){ // t : 0 sec → 1 réveillé
  const P=PAL[v], k=(1-t)*DRY_K, o={...P};
  const f=(c,m=1)=>mix(c,P.dry,k*m);
  o.sky=P.sky.map((c,i)=>f(c,.5-.1*i)); for (const n of ['far','mid','near','shore','leaf']) o[n]=f(P[n],n==='far'?.7:.95);
  o.water=P.water.map(c=>f(c,.55)); return o;
}

// ---- Outils de dessin ----
function grad(g,y0,y1,cs){ const l=g.createLinearGradient(0,y0,0,y1); cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c)); return l; }
function ell(g,x,y,a,b,r=0){ g.beginPath(); g.ellipse(x,y,a,b,r,0,TAU); g.fill(); }
function ridge(seed,y,amp,f){ const r=rng(seed), a=r()*9,b=r()*9,c=r()*9; return x=>y+Math.sin(x*f+a)*amp+Math.sin(x*f*2.3+b)*amp*.45+Math.sin(x*f*5.1+c)*amp*.14; }
function land(g,fn,bottom,c1,c2,y0){ g.fillStyle=grad(g,y0,bottom,[c1,c2]); g.beginPath(); g.moveTo(-5,bottom); for(let x=-5;x<=W+5;x+=5) g.lineTo(x,fn(x)); g.lineTo(W+5,bottom); g.fill(); }
function mist(g,y,h,c,a){ const l=g.createLinearGradient(0,y-h,0,y+h); l.addColorStop(0,al(c,0)); l.addColorStop(.5,al(c,a)); l.addColorStop(1,al(c,0)); g.fillStyle=l; g.fillRect(0,y-h,W,h*2); }
function blob(g,x,y,r,c,seed=1,n=9,sq=.8){ const q=rng(seed); // feuillage : boules superposées, éclairées du haut
  const pts=[]; for(let i=0;i<n;i++){ const a=q()*TAU, d=Math.sqrt(q())*r*.72; pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d*sq,r*(.34+q()*.24)]); }
  g.fillStyle=mix(c,'#10203a',.28); for(const p of pts) ell(g,p[0]+r*.05,p[1]+r*.12,p[2],p[2]);
  g.fillStyle=c; for(const p of pts) ell(g,p[0],p[1],p[2]*.94,p[2]*.94);
  g.fillStyle=mix(c,'#fff6c8',.3); for(const p of pts) ell(g,p[0]-p[2]*.2,p[1]-p[2]*.32,p[2]*.52,p[2]*.46);
}
function trunk(g,x,y,w,h,c,lean=0){ g.fillStyle=c; g.beginPath(); g.moveTo(x-w,y); g.quadraticCurveTo(x-w*.4,y-h*.5,x+lean-w*.35,y-h); g.lineTo(x+lean+w*.35,y-h); g.quadraticCurveTo(x+w*.4,y-h*.5,x+w,y); g.fill(); }
const poly=(g,...p)=>{ g.beginPath(); for(let i=0;i<p.length;i+=2) i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]); g.closePath(); g.fill(); };

// ---- Décors fixes. (g, palette, wl = ligne d'eau, near = fonction de la colline proche) ----
const FIX = {
  reeds(g,P,wl){ const q=rng(5); for(let i=0;i<46;i++){ const s=i%2?1:-1, x=s>0?W-q()*74:q()*74, h=26+q()*44; g.strokeStyle=mix(P.leaf,q()<.5?'#ffffff':'#103040',.12+q()*.16); g.lineWidth=1.6+q()*1.2; g.lineCap='round'; g.beginPath(); g.moveTo(x,wl+6); const b=(q()-.5)*22; g.quadraticCurveTo(x+b*.2,wl-h*.6,x+b,wl-h); g.stroke(); if(q()<.3){ g.strokeStyle=P.trunk; g.lineWidth=4.4; g.beginPath(); g.moveTo(x+b*.75,wl-h*.84); g.lineTo(x+b,wl-h); g.stroke(); } } },
  flowers(g,P,wl,near){ const q=rng(8); for(let i=0;i<84;i++){ const x=q()*W, y0=near(x), y=y0+8+q()*(wl-y0-12), r=1.4+2.1*(y-y0)/(wl-y0+1)+.5; g.strokeStyle=al(P.leaf,.8); g.lineWidth=1; g.beginPath(); g.moveTo(x,y+r*3); g.lineTo(x,y); g.stroke(); g.fillStyle=P.fl[i%4]; for(let k=0;k<5;k++) ell(g,x+Math.cos(k*1.257)*r,y+Math.sin(k*1.257)*r*.8,r*.72,r*.6); g.fillStyle=i%4===1?'#e8762c':'#ffd95e'; ell(g,x,y,r*.5,r*.45); } },
  willow(g,P,wl,near){ const x=52,y=near(52)+16,q=rng(4); trunk(g,x,y,8,84,P.trunk,8); blob(g,x+8,y-92,40,P.leaf,12,12,.55); g.lineCap='round'; for(let i=0;i<42;i++){ const a=(i/41-.5)*2, x0=x+8+a*42, y0=y-94+a*a*20-q()*14, l=34+q()*42; g.strokeStyle=mix(P.leaf,q()<.55?'#fff3b0':'#0f3b3a',.12+q()*.22); g.lineWidth=2.2; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(x0+a*12,y0+l*.4,x0+a*9,y0+l); g.stroke(); } },
  cabin(g,P,wl,near){ const x=292,y=near(292)+12; g.fillStyle='#f7ead0'; g.fillRect(x-24,y-28,48,30); g.fillStyle='#e2cda6'; g.fillRect(x+8,y-28,16,30); g.fillStyle='#d9573f'; poly(g,x-31,y-26,x-18,y-50,x+20,y-50,x+31,y-26); g.fillStyle='#b8432f'; poly(g,x+6,y-26,x+20,y-50,x+31,y-26); g.fillStyle='#8a5138'; g.fillRect(x-5,y-18,10,20); g.fillStyle='#ffe28a'; g.fillRect(x-19,y-20,9,9); g.fillRect(x+12,y-20,8,9); g.fillStyle='#a88'; g.fillRect(x+10,y-58,7,14); },
  rainbow(g,P,wl){ g.save(); g.globalAlpha=.5; const c=['#ff7a7a','#ffb35c','#ffe873','#8fe38a','#74c8ff','#b79bff']; g.lineWidth=7; c.forEach((k,i)=>{ g.strokeStyle=k; g.beginPath(); g.arc(180,wl-60,214-i*7,Math.PI*1.03,Math.PI*1.97); g.stroke(); }); g.restore(); },
  terraces(g,P,wl,near){ for(let i=0;i<5;i++){ const y=near(230)+8+i*13, x=150+i*9; g.fillStyle=mix(P.near,'#184c48',.3); g.beginPath(); g.ellipse(272,y+4,136-i*9,13,0,Math.PI,TAU); g.ellipse(272,y+4,136-i*9,5,0,0,Math.PI); g.fill(); g.fillStyle=mix(P.water[0],'#ffffff',.35); ell(g,272,y+2,128-i*9,8); g.strokeStyle=mix(P.leaf,'#d8f58a',.35); g.lineWidth=1.5; g.lineCap='round'; for(let k=0;k<11;k++){ const a=272+(k-5+(i%2)*.5)*(20-i*1.4); for(const [d,h] of [[-3,5],[0,7.5],[3,5]]){ g.beginPath(); g.moveTo(a,y+5); g.quadraticCurveTo(a+d*.2,y+1,a+d,y+5-h); g.stroke(); } } } },
  cherry(g,P,wl,near){ for(const [x,s,k] of [[40,1,3],[108,.62,9]]){ const y=near(x)+12*s; trunk(g,x,y,8*s,66*s,P.trunk,7*s); g.strokeStyle=P.trunk; g.lineWidth=4*s; g.beginPath(); g.moveTo(x+3*s,y-40*s); g.quadraticCurveTo(x+16*s,y-54*s,x+32*s,y-66*s); g.moveTo(x+2*s,y-34*s); g.quadraticCurveTo(x-14*s,y-46*s,x-24*s,y-62*s); g.stroke(); blob(g,x-20*s,y-72*s,25*s,'#ff9cc2',k,8); blob(g,x+30*s,y-76*s,23*s,'#ffb0cf',k+1,8); blob(g,x+5*s,y-92*s,30*s,'#ffc0d8',k+2,10); } },
  bridge(g,P,wl){ const c='#d9402f'; g.strokeStyle=mix(c,'#000000',.25); g.lineWidth=6; g.beginPath(); g.moveTo(92,wl+3); g.quadraticCurveTo(160,wl-32,228,wl+3); g.stroke(); g.strokeStyle=c; g.lineWidth=3; g.beginPath(); g.moveTo(92,wl-12); g.quadraticCurveTo(160,wl-47,228,wl-12); g.stroke(); for(let i=0;i<=8;i++){ const t=i/8,x=92+136*t,y=wl+3-4*t*(1-t)*17.5; g.lineWidth=i%4?2:4; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-(i%4?15:19)); g.stroke(); } },
  pagoda(g,P,wl,near){ const x=304,y=near(304)+4; for(let i=0;i<4;i++){ const w=25-i*4.5, b=y-i*20; g.fillStyle='#f6e3cf'; g.fillRect(x-w*.7,b-14,w*1.4,15); g.fillStyle='#ffcf6a'; g.fillRect(x-3,b-11,6,8); g.fillStyle='#8d2f45'; g.beginPath(); g.moveTo(x-w-7,b-10); g.quadraticCurveTo(x-w*.6,b-14,x-w*.5,b-22); g.lineTo(x+w*.5,b-22); g.quadraticCurveTo(x+w*.6,b-14,x+w+7,b-10); g.quadraticCurveTo(x,b-15,x-w-7,b-10); g.fill(); } g.fillStyle='#ffcf6a'; g.fillRect(x-1.2,y-96,2.4,16); },
  corals(g,P,wl,near,H){ const q=rng(6),c=['#ff7f8e','#ffb25e','#c98bff','#ff9fd0']; for(let i=0;i<9;i++){ const x=16+i*41+q()*12, y=H+4; g.strokeStyle=al(c[i%4],.9); g.lineCap='round'; for(let k=0;k<5;k++){ const a=-Math.PI/2+(k-2)*.36, l=20+q()*20; g.lineWidth=5-Math.abs(k-2); g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(a)*l*.3,y-l*.7,x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); } } },
  palms(g,P,wl,near){ for(const [x,s,l] of [[46,1,18],[78,.78,-10],[326,.9,-24]]){ const y=near(x)+16, X=x+l*s, Y=y-104*s; g.strokeStyle=P.trunk; g.lineWidth=7*s; g.lineCap='round'; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x-l*.4,y-60*s,X,Y); g.stroke(); g.strokeStyle=al('#ffffff',.18); g.lineWidth=2; for(let i=1;i<9;i++){ const t=i/9, u=1-t, px=u*u*x+2*u*t*(x-l*.4)+t*t*X, py=u*u*y+2*u*t*(y-60*s)+t*t*Y; g.beginPath(); g.moveTo(px-3*s,py); g.lineTo(px+3*s,py-1); g.stroke(); }
    for(let i=0;i<9;i++){ const a=-Math.PI+(i/8)*Math.PI*1.0, L=46*s, ex=X+Math.cos(a)*L, ey=Y+Math.sin(a)*L*.55+20*s*Math.abs(Math.cos(a))+(i===4?-6:0); g.fillStyle=i%2?P.leaf:mix(P.leaf,'#d9f27a',.32); g.beginPath(); g.moveTo(X,Y); g.quadraticCurveTo(X+Math.cos(a)*L*.55,Y+Math.sin(a)*L*.7-10*s,ex,ey); g.quadraticCurveTo(X+Math.cos(a)*L*.45,Y+Math.sin(a)*L*.4+5*s,X,Y); g.fill(); } g.fillStyle='#6d4426'; ell(g,X-4*s,Y+5*s,4*s,4.4*s); ell(g,X+4*s,Y+6*s,4*s,4.4*s); } },
  hut(g,P,wl,near){ const x=262,y=near(262)+10; g.strokeStyle='#9a6d44'; g.lineWidth=3; for(const d of [-20,-7,7,20]){ g.beginPath(); g.moveTo(x+d,y+8); g.lineTo(x+d,y-12); g.stroke(); } g.fillStyle='#c9965f'; g.fillRect(x-23,y-28,46,20); g.fillStyle='#7b4e30'; g.fillRect(x-6,y-26,12,18); g.fillStyle='#e7c377'; poly(g,x-34,y-24,x,y-56,x+34,y-24); g.strokeStyle='#b98f48'; g.lineWidth=1.4; for(let i=-4;i<=4;i++){ g.beginPath(); g.moveTo(x+i*1.5,y-54); g.lineTo(x+i*7.6,y-23); g.stroke(); } },
  pumpkins(g,P,wl,near){ const q=rng(21); for(let i=0;i<9;i++){ const x=16+i*41+q()*16,y=near(x)+20+q()*Math.max(4,wl-near(x)-32), r=6+q()*6; g.fillStyle='#c9541a'; ell(g,x,y,r*1.25,r); g.fillStyle='#f07f27'; ell(g,x,y-.5,r*.86,r*.96); g.fillStyle='#ffa547'; ell(g,x-r*.1,y-r*.15,r*.38,r*.78); g.fillStyle='#5a7a34'; g.fillRect(x-1.2,y-r-4,2.6,5); } },
  maples(g,P,wl,near){ for(const [x,s,c,k] of [[36,1.05,'#e0432d',3],[92,.66,'#f39a2b',7],[330,.95,'#ec6a26',5],[284,.55,'#cf3246',11]]){ const y=near(x)+12*s; trunk(g,x,y,7*s,64*s,P.trunk,3*s); blob(g,x+2*s,y-76*s,38*s,c,k,14,.95); } },
  boat(g,P,wl){ const x=226,y=wl+22; g.fillStyle=al('#000000',.15); ell(g,x,y+7,34,4); g.fillStyle='#8c4a2f'; g.beginPath(); g.moveTo(x-34,y-6); g.quadraticCurveTo(x,y+2,x+34,y-8); g.quadraticCurveTo(x+22,y+10,x,y+9); g.quadraticCurveTo(x-24,y+9,x-34,y-6); g.fill(); g.strokeStyle='#e8b06a'; g.lineWidth=2; g.beginPath(); g.moveTo(x-34,y-6); g.quadraticCurveTo(x,y+2,x+34,y-8); g.moveTo(x-8,y+2); g.lineTo(x+30,y-22); g.stroke(); },
  firs(g,P,wl,near){ const q=rng(3); const L=[]; for(let i=0;i<15;i++){ const s=i%2?1:0; L.push([s?W-q()*92:q()*100,.5+q()*.62]); } L.sort((a,b)=>a[1]-b[1]); for(const [x,s] of L){ const y=near(x)+10*s; g.fillStyle=P.trunk; g.fillRect(x-2.5*s,y-8*s,5*s,10*s); for(let k=0;k<4;k++){ const w=(24-k*5)*s, b=y-(6+k*16)*s; g.fillStyle=mix(P.leaf,'#0e2146',.25-.05*k); poly(g,x-w,b,x,b-27*s,x+w,b); g.fillStyle='#eef6ff'; poly(g,x-w*.62,b-10*s,x,b-27*s,x+w*.5,b-13*s,x+w*.1,b-9*s,x-w*.2,b-13*s); } } },
  crystals(g,P,wl){ for(const [x,s] of [[24,1],[340,1.15],[120,.6],[252,.7]]){ for(const [d,h,c] of [[-9,28,'#8fd8ff'],[9,24,'#b9b6ff'],[0,42,'#d3f6ff']]){ const X=x+d*s,w=7*s,b=wl+5; g.fillStyle=c; poly(g,X-w,b,X-w*.8,b-h*s*.75,X,b-h*s,X+w*.8,b-h*s*.75,X+w,b); g.fillStyle=al('#ffffff',.45); poly(g,X-w,b,X-w*.8,b-h*s*.75,X,b-h*s,X-w*.1,b); } } },
  chalet(g,P,wl,near){ const x=236,y=near(236)+10; g.fillStyle='#7d4a3a'; g.fillRect(x-24,y-24,48,26); g.strokeStyle='#643729'; g.lineWidth=1.4; for(let i=1;i<5;i++){ g.beginPath(); g.moveTo(x-24,y-24+i*5.4); g.lineTo(x+24,y-24+i*5.4); g.stroke(); } g.fillStyle='#ffd873'; g.fillRect(x-17,y-17,10,9); g.fillRect(x+8,y-17,10,9); g.fillStyle='#3f2430'; g.fillRect(x-4,y-15,9,17); g.fillStyle='#ffffff'; g.beginPath(); g.moveTo(x-34,y-20); g.lineTo(x,y-50); g.lineTo(x+34,y-20); g.quadraticCurveTo(x+26,y-17,x+20,y-23); g.lineTo(x,y-38); g.lineTo(x-20,y-23); g.quadraticCurveTo(x-26,y-17,x-34,y-20); g.fill(); },
  stars(g,P,wl){ const q=rng(77); for(let i=0;i<120;i++){ const y=q()*q()*(wl-140); g.fillStyle=al('#ffffff',.35+q()*.6); const r=.5+q()*1.2; ell(g,q()*W,y,r,r); } },
};
// ---- Habitants animés. (g, P, t, wl, H, near) ----
function wingBug(g,x,y,s,t,c1,c2,long){ g.save(); g.translate(x,y); g.rotate(Math.sin(t*2)*.25); const f=Math.abs(Math.sin(t*(long?26:9))); g.fillStyle=al(c1,.85); if(long){ for(const k of [-1,1]) for(const d of [-2.5,2.5]) ell(g,d*s,k*5*s*(.5+f*.5),1.9*s,5.5*s,d*.12); g.strokeStyle=c2; g.lineWidth=2*s; g.lineCap='round'; g.beginPath(); g.moveTo(-10*s,0); g.lineTo(6*s,0); g.stroke(); g.fillStyle=c2; ell(g,7*s,0,2.2*s,2.2*s); } else { for(const k of [-1,1]){ ell(g,k*4*s*(.3+f*.7),-1.5*s,4.4*s*(.3+f*.7),4.6*s,k*.5); ell(g,k*3*s*(.3+f*.7),3.6*s,3*s*(.3+f*.7),3.2*s,-k*.5); } g.fillStyle=c2; ell(g,0,0,1*s,4.6*s); } g.restore(); }
function fish(g,x,y,s,dir,t,c1,c2){ g.save(); g.translate(x,y); g.scale(dir*s,s); g.globalAlpha*=.8; const w=Math.sin(t*6)*2.6; g.fillStyle=c1; g.beginPath(); g.moveTo(13,0); g.quadraticCurveTo(4,-7,-9,w*.3); g.lineTo(-18,-5+w); g.quadraticCurveTo(-14,w*.6,-18,5+w); g.lineTo(-9,w*.3); g.quadraticCurveTo(4,7,13,0); g.fill(); g.fillStyle=c2; ell(g,4,-1.5,4,2.4); ell(g,-5,.6,2.6,1.8); g.restore(); }
function duck(g,x,y,s,dir,t,body,head,bill){ g.save(); g.translate(x,y+Math.sin(t*2+x)*1.2); g.scale(dir*s,s); g.fillStyle=body; g.beginPath(); g.moveTo(-15,-6); g.quadraticCurveTo(-10,6,2,6); g.quadraticCurveTo(13,5,12,-4); g.quadraticCurveTo(2,-9,-15,-6); g.fill(); g.fillStyle=mix(body,'#5a4a3a',.3); ell(g,-2,-2,7,3.4,.1); g.fillStyle=head; g.fillRect(6,-13,5,10); ell(g,9,-14,5.2,4.8); g.fillStyle=bill; poly(g,13,-15,20,-12.5,13,-11.5); g.fillStyle='#1a1a2a'; ell(g,10.5,-15,1,1); g.restore(); }
const LIVE = {
  lilies(g,P,t,wl,H){ for(let i=0;i<7;i++){ const x=(i*57+24)%W, y=wl+16+(i*23)%48, r=11+(i*7)%8, b=Math.sin(t*1.1+i)*1; g.fillStyle=al('#06323a',.25); ell(g,x+2,y+3+b,r,r*.36); g.fillStyle=mix(P.leaf,'#ffffff',.08+(i%3)*.07); g.beginPath(); g.moveTo(x,y+b); g.ellipse(x,y+b,r,r*.38,0,.25,TAU-.2); g.fill(); if(i%2===0){ g.fillStyle='#ffb3cd'; for(let k=-2;k<=2;k++) ell(g,x+k*2.6,y-4+b+Math.abs(k),2.1,5.2,k*.4); g.fillStyle='#fff'; for(let k=-1;k<=1;k++) ell(g,x+k*2,y-3.6+b,1.6,4.4,k*.35); g.fillStyle='#ffd23f'; ell(g,x,y-3+b,1.6,1.4); } } },
  ducks(g,P,t,wl){ const x=((t*9)%440)-40; duck(g,x,wl+24,.9,1,t,'#f7f1e4','#1f7a55','#ffb52e'); for(let i=0;i<3;i++) duck(g,x-28-i*17,wl+26,.48,1,t+i,'#ffe07a','#ffd84f','#f08a24'); },
  geese(g,P,t,wl){ const x=400-((t*8)%460); for(let i=0;i<3;i++) duck(g,x+i*30,wl+20+i*8,.85,-1,t+i,'#fffaf0','#fffaf0','#f0862a'); },
  dragonflies(g,P,t,wl){ for(let i=0;i<5;i++) wingBug(g,180+Math.sin(t*.31+i*2.1)*150,wl-60-i*34+Math.sin(t*.9+i*3)*26,.85,t+i,'#e4fbff',['#1c8fc4','#e0457b','#2aa37a'][i%3],true); },
  butterflies(g,P,t,wl){ for(let i=0;i<7;i++) wingBug(g,180+Math.sin(t*.27+i*1.7)*155,wl-50-i*36+Math.sin(t*1.1+i*2)*22,.95,t+i,P.fl[i%4],'#3a2a3a',false); },
  koi(g,P,t,wl){ const c=[['#ff7b3a','#fff'],['#fff','#ff5a3a'],['#ffd25a','#fff'],['#fff','#3a3a50']]; for(let i=0;i<6;i++){ const d=i%2?1:-1, x=((t*(11+i*2)+i*71)%440)-40; fish(g,d>0?x:W-x,wl+30+(i*13)%46+Math.sin(t+i)*3,.95,d,t+i,...c[i%4]); } },
  tropical(g,P,t,wl){ const c=[['#ffd21f','#1d5fd0'],['#ff5f7a','#fff'],['#7a5cff','#ffd21f'],['#ff9130','#fff']]; for(let i=0;i<8;i++){ const d=i%2?1:-1, x=((t*(13+i*2)+i*53)%440)-40; fish(g,d>0?x:W-x,wl+24+(i*11)%46+Math.sin(t*1.4+i)*3,.75,d,t+i,...c[i%4]); } },
  lanterns(g,P,t,wl){ g.strokeStyle=al('#4a2a44',.6); g.lineWidth=1; g.beginPath(); g.moveTo(0,wl-150); g.quadraticCurveTo(180,wl-96,360,wl-150); g.stroke(); for(let i=0;i<7;i++){ const x=30+i*50,u=x/360,y=wl-150+4*u*(1-u)*27, s=Math.sin(t*1.3+i)*.12; g.save(); g.translate(x,y); g.rotate(s); g.fillStyle=al('#ffb648',.22); ell(g,0,11,17,17); g.fillStyle=i%2?'#ff5b4a':'#ffc14d'; ell(g,0,11,7.5,9); g.fillStyle=al('#fff6cf',.65); ell(g,-1,11,3,6.5); g.fillStyle='#5a2a3c'; g.fillRect(-3.4,1.5,6.8,2); g.fillRect(-3.4,18.5,6.8,2); g.restore(); } },
  petals(g,P,t,wl,H){ g.fillStyle='#ffd1e2'; for(let i=0;i<26;i++){ const x=((i*67+t*(16+i%5*5))%400)-20, y=(i*91+t*(20+i%4*7))%(H-60); ell(g,x+Math.sin(t+i)*12,y,3.3,2,t*1.3+i); } },
  leaves(g,P,t,wl,H){ const c=['#e8442e','#f6a02c','#ffd26a','#b3324c']; for(let i=0;i<24;i++){ const x=((i*67+t*(18+i%5*6))%400)-20, y=(i*91+t*(24+i%4*7))%(H-60); g.fillStyle=c[i%4]; ell(g,x+Math.sin(t+i)*14,y,4.4,2.3,t*1.6+i); } },
  snow(g,P,t,wl,H){ g.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<46;i++){ const r=.9+(i%4)*.5; ell(g,(i*61+Math.sin(t*.6+i)*16+t*4)%364,(i*83+t*(16+i%5*6))%(H-50),r,r); } },
  dugout(g,P,t,wl){ const x=96+Math.sin(t*.13)*44,y=wl+24+Math.sin(t*1.5); g.fillStyle='#a5512e'; g.beginPath(); g.moveTo(x-32,y-9); g.quadraticCurveTo(x,y+4,x+32,y-9); g.quadraticCurveTo(x+20,y+8,x,y+8); g.quadraticCurveTo(x-20,y+8,x-32,y-9); g.fill(); g.strokeStyle='#ffd06a'; g.lineWidth=1.6; g.beginPath(); g.moveTo(x-24,y-2); g.quadraticCurveTo(x,y+5,x+24,y-2); g.stroke(); },
  sail(g,P,t,wl,H,near){ const x=((t*3)%420)-30,y=wl-94+Math.sin(t)*.8; g.fillStyle='#fff'; poly(g,x,y-34,x,y-4,x+21,y-4); g.fillStyle='#ff6b57'; poly(g,x-2,y-29,x-2,y-4,x-16,y-4); g.fillStyle='#7a4630'; poly(g,x-19,y-2,x+23,y-2,x+15,y+5,x-13,y+5); },
  mill(g,P,t,wl,H,near){ const x=246,y=near(246)+6; g.fillStyle='#f3e2c3'; poly(g,x-15,y,x-10,y-46,x+10,y-46,x+15,y); g.fillStyle='#d9c29a'; poly(g,x+2,y,x+3,y-46,x+10,y-46,x+15,y); g.fillStyle='#93392c'; poly(g,x-13,y-44,x,y-60,x+13,y-44); g.fillStyle='#6a3b2a'; g.fillRect(x-4,y-13,8,13); g.save(); g.translate(x,y-45); g.rotate(t*.55); for(let i=0;i<4;i++){ g.rotate(TAU/4); g.fillStyle='#7a4a34'; g.fillRect(-1,0,2,34); g.fillStyle='rgba(255,248,228,.93)'; g.fillRect(1,8,8,25); } g.restore(); g.fillStyle='#5a2f24'; ell(g,x,y-45,2.6,2.6); },
  balloons(g,P,t,wl){ for(const [i,x0,y0,s,c] of [[0,66,190,1,'#e8442e'],[1,300,150,.7,'#3f87b8'],[2,214,236,.5,'#ffc23a']]){ const x=x0+Math.sin(t*.12+i*2)*22,y=y0+Math.sin(t*.4+i)*7; g.strokeStyle='#6a4632'; g.lineWidth=1; g.beginPath(); g.moveTo(x-9*s,y+14*s); g.lineTo(x-4*s,y+32*s); g.moveTo(x+9*s,y+14*s); g.lineTo(x+4*s,y+32*s); g.stroke(); g.fillStyle=c; g.beginPath(); g.arc(x,y,21*s,Math.PI*.85,Math.PI*.15); g.quadraticCurveTo(x+13*s,y+18*s,x+6*s,y+24*s); g.lineTo(x-6*s,y+24*s); g.quadraticCurveTo(x-13*s,y+18*s,x-19*s,y+9*s); g.fill(); g.fillStyle='rgba(255,246,220,.85)'; ell(g,x,y+1*s,6*s,21*s); g.fillStyle='#8a5534'; g.fillRect(x-5*s,y+31*s,10*s,7*s); } },
  penguins(g,P,t,wl){ g.fillStyle='#f4faff'; ell(g,182,wl+30,66,8); g.fillStyle='#b8d4f2'; ell(g,182,wl+34,60,6); g.fillStyle='#f4faff'; ell(g,182,wl+29,63,6.5); for(let i=0;i<4;i++){ const h=Math.max(0,Math.sin(t*2.4+i*1.6))*5, x=142+i*26, y=wl+28-h, r=Math.sin(t*2.4+i)*.09, s=i===2?.72:1; g.save(); g.translate(x,y); g.rotate(r); g.scale(s,s); g.fillStyle='#ffab3a'; ell(g,-3,0,3.4,1.6); ell(g,3,0,3.4,1.6); g.fillStyle='#2a2f55'; ell(g,0,-12,8,12.5); ell(g,-8,-12,2.2,7,.3); ell(g,8,-12,2.2,7,-.3); g.fillStyle='#fff'; ell(g,0,-9.5,5.6,9); ell(g,-2.6,-19,2.4,2.6); ell(g,2.6,-19,2.4,2.6); g.fillStyle='#171a35'; ell(g,-2.4,-19,1,1.2); ell(g,2.4,-19,1,1.2); g.fillStyle='#ffab3a'; poly(g,-2,-17,2,-17,0,-14); g.restore(); } },
  aurora(g,P,t,wl){ g.save(); g.globalCompositeOperation='lighter'; for(let k=0;k<3;k++){ const c=['#3dffb0','#5ac8ff','#b77bff'][k]; for(let x=0;x<=W;x+=12){ const y=130+k*30+Math.sin(x*.014+t*.35+k*2)*34+Math.sin(x*.037-t*.5)*9, h=74+Math.sin(x*.03+t*.8+k)*24; const l=g.createLinearGradient(0,y-h,0,y+8); l.addColorStop(0,al(c,0)); l.addColorStop(.85,al(c,.17)); l.addColorStop(1,al(c,0)); g.fillStyle=l; g.fillRect(x-6,y-h,12,h+8); } } g.restore(); },
};
const F=k=>({f:k}), L=(k,o)=>({l:k,...o});
const STEPS = [
 [F('reeds'),F('flowers'),L('lilies'),L('ducks'),F('willow'),L('dragonflies'),F('cabin'),F('rainbow')],
 [F('reeds'),F('terraces'),L('koi'),F('cherry'),F('bridge'),L('lanterns'),F('pagoda'),L('petals')],
 [F('corals'),F('flowers'),L('tropical'),F('palms'),L('dugout'),F('hut'),L('butterflies'),L('sail')],
 [F('reeds'),F('pumpkins'),F('maples'),L('geese'),L('mill'),L('leaves'),F('boat'),L('balloons')],
 [F('firs'),F('crystals'),F('stars'),L('penguins'),F('chalet'),L('snow'),L('lanterns'),L('aurora')],
];
const Z = { rainbow:0, stars:0, terraces:2, firs:2, willow:2.5, cherry:2.5, maples:2.5, palms:2.5, cabin:3, pagoda:3, chalet:3, hut:3, flowers:4, pumpkins:4, bridge:6, reeds:6, crystals:6, boat:6, corals:7 };
const LZ = { aurora:0, sail:0, mill:0, balloons:0, koi:0, tropical:0 };

// ---- Fond complet d'une vallée ----
function bake(v, step, H, scale){
  const c=canvas(W*scale,H*scale), g=c.getContext('2d'); g.scale(scale,scale);
  const P=palette(v,step/8), wl=H-84, near=ridge(v*7+3,wl-46,9,.013), items=STEPS[v].slice(0,step).filter(o=>o.f).map(o=>o.f).sort((a,b)=>Z[a]-Z[b]);
  const paint=z0=>z1=>items.filter(k=>Z[k]>=z0&&Z[k]<z1).forEach(k=>{ g.save(); FIX[k](g,P,wl,near,H); g.restore(); });
  g.fillStyle=grad(g,0,wl,P.sky); g.fillRect(0,0,W,wl+2);
  const [sx,sy,sr]=P.sunp, h=g.createRadialGradient(sx,sy,0,sx,sy,sr*5.5); h.addColorStop(0,al(P.sun,.85)); h.addColorStop(.2,al(P.sun,.38)); h.addColorStop(1,al(P.sun,0)); g.fillStyle=h; g.fillRect(0,0,W,wl); g.fillStyle=P.sun; ell(g,sx,sy,sr,sr);
  paint(0)(1);
  // montagnes lointaines
  const m0=ridge(v*11+1,wl-168,v===2?9:24,v===2?.02:.017), m1=ridge(v*13+5,wl-128,17,.021), m2=ridge(v*5+9,wl-88,15,.015);
  if (v===2){ land(g,()=>wl-92,wl,mix(P.water[0],P.sky[2],.4),P.water[0],wl-92); for(const [x,w,hh] of [[70,86,38],[318,74,52]]){ g.fillStyle=P.far; g.beginPath(); g.moveTo(x-w,wl-90); g.quadraticCurveTo(x-w*.3,wl-92-hh*1.4,x,wl-92-hh); g.quadraticCurveTo(x+w*.4,wl-92-hh*.6,x+w,wl-90); g.fill(); } mist(g,wl-88,12,'#ffffff',.5); }
  else { land(g,m0,wl,mix(P.far,P.sky[1],.35),mix(P.far,P.sky[2],.7),wl-200); mist(g,wl-134,34,P.sky[2],.6); land(g,m1,wl,mix(P.far,P.mid,.45),mix(P.mid,P.sky[2],.5),wl-145);
    const q=rng(v+31); g.fillStyle=al(mix(P.mid,P.shore,.4),.5); if(v<4) for(let i=0;i<70;i++){ const x=q()*W,y=m1(x)+2+q()*20; ell(g,x,y,3+q()*3,3+q()*4); } mist(g,wl-98,26,P.sky[2],.5); }
  land(g,m2,wl,P.mid,mix(P.mid,P.near,.6),wl-105);
  land(g,near,wl+3,P.near,mix(P.near,P.shore,.75),wl-58);
  // touches de pinceau sur l'herbe
  const q=rng(v*3+17); g.lineCap='round'; for(let i=0;i<260;i++){ const x=q()*W,y0=near(x),y=y0+4+q()*(wl-y0-4); g.strokeStyle=al(q()<.5?mix(P.near,'#ffffff',.35):P.shore,.34); g.lineWidth=.9+q(); g.beginPath(); g.moveTo(x,y); g.lineTo(x+(q()-.5)*3,y-3-q()*4); g.stroke(); }
  paint(1)(6);
  // rive
  const sh=ridge(v+40,wl-3,2.6,.05); land(g,sh,wl+6,P.shore,mix(P.shore,P.water[1],.35),wl-6);
  // eau : reflet du paysage, puis teinte
  g.fillStyle=P.water[0]; g.fillRect(0,wl+2,W,H-wl);
  g.save(); g.beginPath(); g.rect(0,wl+2,W,H-wl); g.clip(); g.globalAlpha=.55; g.translate(0,wl+2); g.scale(1,-.62); g.drawImage(c,0,(wl-150)*scale,W*scale,150*scale,0,-0,W,0.01); g.drawImage(c,0,(wl-150)*scale,W*scale,150*scale,0,-150,W,150); g.restore();
  const wg=g.createLinearGradient(0,wl,0,H); wg.addColorStop(0,al(P.water[0],.25)); wg.addColorStop(.55,al(P.water[1],.72)); wg.addColorStop(1,P.deep); g.fillStyle=wg; g.fillRect(0,wl+2,W,H-wl);
  g.strokeStyle=al('#ffffff',.55); g.lineWidth=1.3; g.beginPath(); for(let x=0;x<=W;x+=6) g.lineTo(x,wl+3+Math.sin(x*.11)*.7); g.stroke();
  paint(6)(9);
  // grain léger, façon gouache
  const gr=canvas(128,128), gg=gr.getContext('2d'), id=gg.createImageData(128,128), z=rng(99); for(let i=0;i<id.data.length;i+=4){ const n=z()*255; id.data[i]=id.data[i+1]=id.data[i+2]=n; id.data[i+3]=9; } gg.putImageData(id,0,0); g.setTransform(1,0,0,1,0,0); g.fillStyle=g.createPattern(gr,'repeat'); g.fillRect(0,0,c.width,c.height);
  return { c, P, wl, near, live:STEPS[v].slice(0,step).filter(o=>o.l).map(o=>o.l) };
}

// ---- Plantes ----
const LV=['#35b56a','#19b3a6','#2f8fe6','#7a62f0','#c74fe0','#f04f94','#f4622f','#f2a01e','#c9b01a','#5d6b86'];
const lvCol = l => LV[(l-1)%LV.length];
function plant(g,t,l){ // centré en 0,0, taille du monde
  const c=lvCol(l), dk=mix(c,'#10203a',.38), lt=mix(c,'#ffffff',.45);
  const tier=Math.floor((l-1)/LV.length);
  if (t==='feuille'){
    g.fillStyle=dk; g.beginPath(); g.moveTo(-37,-4); g.quadraticCurveTo(-24,17,0,17); g.quadraticCurveTo(24,17,37,-4); g.quadraticCurveTo(0,9,-37,-4); g.fill();
    g.fillStyle=c; g.beginPath(); g.moveTo(-37,-4); g.quadraticCurveTo(0,-9,37,-4); g.quadraticCurveTo(22,11,0,11); g.quadraticCurveTo(-22,11,-37,-4); g.fill();
    g.strokeStyle=lt; g.lineWidth=1.3; g.lineCap='round'; for(const k of [-26,-14,0,14,26]){ g.beginPath(); g.moveTo(k*.15,9); g.quadraticCurveTo(k*.7,4,k,-3.4); g.stroke(); }
    g.lineWidth=2.4; g.beginPath(); g.moveTo(-36,-4.4); g.quadraticCurveTo(0,-9,36,-4.4); g.stroke();
  } else if (t==='champi'){
    g.fillStyle='#fff3df'; g.beginPath(); g.moveTo(-8,2); g.quadraticCurveTo(-6,16,-10,25); g.lineTo(10,25); g.quadraticCurveTo(6,16,8,2); g.fill(); g.fillStyle='#e6cfae'; g.beginPath(); g.moveTo(2,2); g.quadraticCurveTo(3,16,2,25); g.lineTo(10,25); g.quadraticCurveTo(6,16,8,2); g.fill();
    g.fillStyle=dk; ell(g,0,5,25,7); g.fillStyle=c; g.beginPath(); g.moveTo(-26,5); g.bezierCurveTo(-27,-33,27,-33,26,5); g.quadraticCurveTo(0,-1,-26,5); g.fill();
    g.fillStyle=lt; g.globalAlpha=.5; g.beginPath(); g.moveTo(-22,0); g.bezierCurveTo(-21,-24,-4,-24,4,-23); g.bezierCurveTo(-10,-18,-16,-10,-18,0); g.fill(); g.globalAlpha=1;
    g.fillStyle='#fffaf0'; ell(g,-2,-15,5,4); ell(g,-15,-5,3.4,3.8); ell(g,13,-9,4,4.2); ell(g,4,-3,3,2.2); ell(g,20,0,2,2.6);
  } else if (t==='campanule'){
    g.strokeStyle='#4d8a52'; g.lineWidth=3; g.lineCap='round'; g.beginPath(); g.moveTo(20,26); g.bezierCurveTo(32,0,22,-30,0,-24); g.stroke(); g.fillStyle='#4d8a52'; ell(g,0,-21,7,4);
    g.fillStyle='#ffd95e'; ell(g,0,20,3.4,4.4);
    g.fillStyle=dk; ell(g,0,14,19,5); g.fillStyle=c; g.beginPath(); g.moveTo(-6,-21); g.bezierCurveTo(-17,-17,-12,6,-22,14); g.quadraticCurveTo(-15,20,-11,13); g.quadraticCurveTo(-6,21,0,14); g.quadraticCurveTo(6,21,11,13); g.quadraticCurveTo(15,20,22,14); g.bezierCurveTo(12,6,17,-17,6,-21); g.fill();
    g.fillStyle=lt; g.globalAlpha=.65; g.beginPath(); g.moveTo(-5,-18); g.bezierCurveTo(-12,-12,-8,4,-14,12); g.bezierCurveTo(-5,6,-6,-8,-1,-18); g.fill(); g.globalAlpha=1;
  } else if (t==='grenouille'){
    g.fillStyle='#2b7a53'; ell(g,0,21,31,7); g.fillStyle='#49a268'; ell(g,0,19,31,6.4);
    g.fillStyle=dk; ell(g,-19,14,8,6,.4); ell(g,19,14,8,6,-.4); g.fillStyle=c; ell(g,0,4,23,17); g.fillStyle=mix(c,'#fffbe0',.72); ell(g,0,10,15,9.5);
    g.fillStyle=c; ell(g,-12,-13,8.5,8.5); ell(g,12,-13,8.5,8.5); g.fillStyle='#fff'; ell(g,-12,-14,5.8,5.8); ell(g,12,-14,5.8,5.8); g.fillStyle='#1b1b30'; ell(g,-11,-15,3,3.6); ell(g,11,-15,3,3.6); g.fillStyle='#fff'; ell(g,-10,-16.4,1.1,1.1); ell(g,12,-16.4,1.1,1.1);
    g.strokeStyle=mix(c,'#10203a',.6); g.lineWidth=2; g.lineCap='round'; g.beginPath(); g.moveTo(-12,1); g.quadraticCurveTo(0,8,12,1); g.stroke(); g.fillStyle='#ff9aa8'; g.globalAlpha=.7; ell(g,-17,2,3.4,2.2); ell(g,17,2,3.4,2.2); g.globalAlpha=1;
  } else if (t==='pissenlit'){
    g.fillStyle=al('#ffffff',.38); ell(g,0,0,23,23); g.strokeStyle=al(dk,.55); g.lineWidth=.9; for(let i=0;i<22;i++){ const a=i/22*TAU; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a)*19,Math.sin(a)*19); g.stroke(); }
    for(const [n,r,s] of [[11,12,2.6],[20,20.5,3.3]]) for(let i=0;i<n;i++){ const a=i/n*TAU+(n>12?.1:0),x=Math.cos(a)*r,y=Math.sin(a)*r; g.fillStyle=i%2?'#ffffff':lt; for(let k=-1;k<=1;k++) ell(g,x+Math.cos(a+k*.8)*s*.6,y+Math.sin(a+k*.8)*s*.6,s*.62,s*.62); }
    g.fillStyle=dk; ell(g,0,0,6,6); g.fillStyle=c; ell(g,-1,-1.2,4.4,4.4);
  } else if (t==='lotus'){
    const pet=(n,r,w,col,sp,y)=>{ g.fillStyle=col; for(let i=0;i<n;i++){ const a=(i/(n-1)-.5)*sp; g.save(); g.translate(0,y); g.rotate(a); g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-w,-r*.55,0,-r); g.quadraticCurveTo(w,-r*.55,0,0); g.fill(); g.restore(); } };
    pet(9,31,11,dk,3.5,14); pet(7,31,10,c,2.7,14); pet(5,29,9.5,lt,1.6,15); pet(3,25,8,'#fff3bf',.7,15); g.fillStyle='#ffc22e'; ell(g,0,10,9,5); g.fillStyle='#fff0a0'; for(let i=-2;i<=2;i++) ell(g,i*3,8-Math.abs(i)*-.6,1.2,2);
  } else {
    for(const [n,r,w,col,o] of [[8,25,7,dk,.39],[8,24,6.4,c,0],[8,17,5,'#ffffff',.39]]){ g.fillStyle=col; for(let i=0;i<n;i++){ g.save(); g.rotate(i/n*TAU+o); g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-w,-r*.55,0,-r); g.quadraticCurveTo(w,-r*.55,0,0); g.fill(); g.restore(); } }
    g.fillStyle='#ffe06a'; for(let i=0;i<6;i++) ell(g,Math.cos(i*1.047)*4,Math.sin(i*1.047)*4,2.3,2.3); g.fillStyle='#fff6c0'; ell(g,0,0,2.6,2.6);
  }
  if (tier>0){ g.strokeStyle='#ffd95e'; g.lineWidth=1.6; g.setLineDash([3,5]); g.beginPath(); g.arc(0,0,t==='feuille'?38:30,0,TAU); g.stroke(); g.setLineDash([]); }
}
const cache=new Map();
function sprite(t,l,scale){ const k=t+l+'@'+scale; let c=cache.get(k); if(!c){ if(cache.size>90) cache.clear(); c=canvas(88*scale,88*scale); const g=c.getContext('2d'); g.scale(scale,scale); g.translate(44,44); g.shadowColor='rgba(12,40,60,.35)'; g.shadowBlur=5*scale; g.shadowOffsetY=2.5*scale; const o=canvas(88*scale,88*scale), h=o.getContext('2d'); h.scale(scale,scale); h.translate(44,44); plant(h,t,l); g.setTransform(1,0,0,1,0,0); g.drawImage(o,0,0); cache.set(k,c); } return c; }

// ---- Gouttes ----
const DROPCOL=['#ffffff','#e6fbff','#c8f4ff','#a6f0e4','#fff2a0','#ffd08a','#ffb0c8','#e3b8ff'];
function drops(scale){ const mk=(c1,c2)=>{ const c=canvas(20*scale,20*scale),g=c.getContext('2d'); g.scale(scale,scale); g.translate(10,10); g.fillStyle=al(c2,.9); ell(g,0,0,7.4,7.4); g.fillStyle=c1; ell(g,0,-.3,6.1,6.1); g.fillStyle='#fff'; ell(g,-2,-2.3,1.8,1.5); return c; };
  return { n:DROPCOL.map((c,i)=>mk(c,i<4?'#2c8fc4':mix(c,'#7a2a6a',.55))), gold:mk('#ffd21f','#b86a00') }; }

// ---- Nuage ----
function cloud(col,scale){ const c=canvas(150*scale,90*scale),g=c.getContext('2d'); g.scale(scale,scale); const B=[[38,54,21],[62,40,27],[92,42,25],[114,56,19],[76,58,26]];
  g.fillStyle=mix(col,'#5a7fa8',.3); for(const b of B) ell(g,b[0],b[1]+4,b[2],b[2]*.9); g.fillStyle=col; for(const b of B) ell(g,b[0],b[1],b[2],b[2]*.9); return c; }
function puff(col,scale,seed){ const c=canvas(130*scale,50*scale),g=c.getContext('2d'),q=rng(seed); g.scale(scale,scale); g.fillStyle=col; for(let i=0;i<7;i++) ell(g,22+i*14,32-Math.sin(i/6*Math.PI)*10+q()*4,14+q()*7,9+q()*6); g.globalCompositeOperation='destination-out'; g.fillStyle=grad(g,24,48,['rgba(0,0,0,0)','rgba(0,0,0,1)']); g.fillRect(0,24,130,26); return c; }
function bird(g,x,y,t,s=1){ g.save(); g.translate(x,y); g.scale(s,s); g.rotate(Math.sin(t*3)*.08); const f=Math.sin(t*17); g.fillStyle=al('#ffffff',.3); ell(g,0,0,27,27); g.fillStyle='#0e6fb0'; poly(g,-10,-2,-27,-6,-25,3,-8,6); g.fillStyle='#1b93d8'; ell(g,-1,0,13,8.6); g.fillStyle='#ff8c32'; ell(g,2,3.4,10,5.6); g.fillStyle='#1b93d8'; ell(g,11,-6,7.4,6.8); g.fillStyle='#fff'; ell(g,8,-1.6,3,2.2); g.fillStyle='#26304a'; poly(g,16,-8,33,-3.6,16,-2.8); g.fillStyle='#15152a'; ell(g,13,-7.4,1.6,1.7); g.fillStyle='#0b5a98'; g.beginPath(); g.moveTo(-7,-2); g.quadraticCurveTo(-10,-22*f-2,-15,-25*f); g.quadraticCurveTo(6,-14*f,6,-2); g.fill(); g.restore(); }
return { W,PAL,palette,bake,LIVE,LZ,STEPS,plant,sprite,lvCol,drops,cloud,puff,bird,ell,al,mix,canvas,ridge };
})();
