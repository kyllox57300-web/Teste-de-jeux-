// Tintamare — sons et musique, fabriqués en direct (Web Audio)
const S = (() => {
let ac, master, sfx, mus, rev, rainG, timer, valley=0, opt={son:1,musique:1}, grid=new Map(), nextPad=0, ci=0;
const SCALES=[[0,2,4,7,9],[0,2,5,7,9],[0,4,5,7,11],[0,3,5,7,10],[0,2,3,7,8]], ROOT=[261.6,233.1,293.7,220,246.9];
const CH=[[0,2,4],[3,5,7],[1,3,5],[2,4,6]];
const note=i=>{ const s=SCALES[valley]; return ROOT[valley]*2**(Math.floor(i/5)+s[((i%5)+5)%5]/12); };
function init(){
  if (ac){ if (ac.state==='suspended') ac.resume(); return; }
  const C=window.AudioContext||window.webkitAudioContext; if(!C) return; ac=new C();
  const comp=ac.createDynamicsCompressor(); comp.threshold.value=-16; comp.ratio.value=5; comp.connect(ac.destination);
  master=ac.createGain(); master.gain.value=.8; master.connect(comp); sfx=ac.createGain(); mus=ac.createGain(); sfx.connect(master); mus.connect(master);
  rev=ac.createConvolver(); const n=ac.sampleRate*1.9|0,b=ac.createBuffer(2,n,ac.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n)**3.2; } rev.buffer=b; const rg=ac.createGain(); rg.gain.value=.34; sfx.connect(rev); mus.connect(rev); rev.connect(rg); rg.connect(master);
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1; const ns=ac.createBufferSource(); ns.buffer=nb; ns.loop=true; const f=ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=2600; f.Q.value=.4; rainG=ac.createGain(); rainG.gain.value=0; ns.connect(f); f.connect(rainG); rainG.connect(sfx); ns.start();
  apply(); clearInterval(timer); timer=setInterval(pad,500);
}
function apply(o){ if(o) opt=o; if(!ac) return; sfx.gain.setTargetAtTime(opt.son?.9:0,ac.currentTime,.05); mus.gain.setTargetAtTime(opt.musique?.5:0,ac.currentTime,.3); }
function osc(type,f,t,a,d,v,out=sfx,f2){ const o=ac.createOscillator(),g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d*.7); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+a); g.gain.exponentialRampToValueAtTime(.0004,t+a+d); o.connect(g); g.connect(out); o.start(t); o.stop(t+a+d+.05); return o; }
function pad(){ if(!ac||ac.state!=='running'||!opt.musique) return; if(ac.currentTime<nextPad-1) return; const t=Math.max(ac.currentTime+.05,nextPad); nextPad=t+7.2; const c=CH[ci++%4];
  for(const i of c) for(const dt of [-1.5,1.5]){ const o=ac.createOscillator(),g=ac.createGain(); o.type='triangle'; o.frequency.value=note(i-5); o.detune.value=dt*4; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.045,t+2.6); g.gain.linearRampToValueAtTime(0,t+8.4); o.connect(g); g.connect(mus); o.start(t); o.stop(t+8.5); }
  osc('sine',note(c[0]-10),t,.8,6,.13,mus);
}
// Les notes tombent sur une grille régulière : même une averse reste musicale.
const Q=.085;
function hit(kind,h,combo,big){ if(!ac||!opt.son||ac.state!=='running') return; const i=Math.round(h*11), st=Math.ceil((ac.currentTime+.005)/Q), key=st+kind+i, n=grid.get(st)||0; if(n>=5||grid.has(key)) return; grid.set(st,n+1); grid.set(key,1); if(grid.size>300) grid.clear();
  const t=st*Q, f=note(i), v=(.13+Math.min(combo,8)*.009)*(big?1.5:1)/(1+n*.3);
  if(kind==='feuille'){ osc('sine',f,t,.003,.42,v); osc('sine',f*4,t,.002,.08,v*.3); }
  else if(kind==='champi'){ osc('sine',f*.75,t,.003,.3,v*1.5,sfx,f*.5); osc('triangle',f*1.5,t,.002,.06,v*.3); }
  else if(kind==='campanule'){ osc('sine',f*2,t,.002,1.5,v*.7); osc('sine',f*5.4,t,.002,.5,v*.18); osc('sine',f*2.01,t,.002,1.1,v*.3); }
  else if(kind==='grenouille'){ osc('square',150+h*60,t,.01,.11,v*.22,sfx,95); osc('sine',f*.5,t,.004,.2,v*.8); }
  else if(kind==='pissenlit'){ osc('triangle',f*2,t,.012,.3,v*.7); osc('triangle',f*3,t+.04,.01,.22,v*.3); }
  else if(kind==='lotus'){ osc('triangle',f,t,.003,.9,v*.8); osc('sine',f*1.5,t+Q/2,.003,.8,v*.5); osc('sine',f*2,t+Q,.003,.8,v*.4); }
  else { osc('sine',f*4,t,.002,.7,v*.5); osc('sine',f*8.02,t,.002,.25,v*.2); osc('sine',f*2,t,.002,.5,v*.4); }
}
let lastC=0;
function chord(){ if(!ac||!opt.son||ac.currentTime-lastC<.7) return; lastC=ac.currentTime; const t=ac.currentTime+.03; [5,7,9,12].forEach((i,k)=>osc('sine',note(i),t+k*.05,.004,1,.075)); }
function seq(a,type='triangle',v=.12,g=.09,d=.5){ if(!ac||!opt.son) return; const t=ac.currentTime+.01; a.forEach((i,k)=>osc(type,note(i),t+k*g,.005,d,v)); }
return { init, apply, hit, chord, setValley(v){ valley=v; }, rain(v){ if(rainG) rainG.gain.setTargetAtTime(v,ac.currentTime,.2); },
  buy(){ seq([5,8],'sine',.12,.06,.25); }, merge(){ seq([3,5,8,10]); }, grow(){ seq([0,2,4,5,7,9,12],'triangle',.12,.08,.9); }, no(){ seq([-3],'sine',.1,.1,.15); }, bird(){ seq([14,16,14,17],'sine',.07,.07,.12); }, travel(){ seq([0,4,5,7,9,10,12,14,15],'sine',.12,.13,1.6); },
  sleep(){ if(ac) ac.suspend(); }, wake(){ if(ac) ac.resume(); } };
})();
