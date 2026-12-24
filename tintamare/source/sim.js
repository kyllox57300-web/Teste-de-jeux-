// Équilibrage : un robot joue avec le vrai moteur. node source/sim.js [vallées] [parties]
const T=require('./core.js');
const nv=+process.argv[2]||5, runs=+process.argv[3]||1;
for(let r=0;r<runs;r++){
  const s=T.newGame(), w=new T.World(s,640); let t0=0, dt=1/90, think=0, bird=60, stepT=[];
  while(s.st.valleys<nv && s.time<3600*(+process.argv[4]||5)){
    w.hold = !w.dry; w.tx=180; w.step(dt); w.ev.length=0; bird-=dt;
    if(bird<0){ bird=T.birdEvery(s.perks.oiseau)*1.3; s.st.birds++; const g=s.rate*30; s.notes+=g; }
    if((think-=dt)>0) continue; think=1.2;
    T.checkGoals(s);
    if(s.notes>=T.stepCost(s)&&s.step<8){ T.grow(s); stepT.push(Math.round((s.time-t0)/60)); }
    if(s.step>=8){ const v=s.valley; console.log(`v${v+1}c${s.cycle}: ${((s.time-t0)/60).toFixed(1)} min | étapes ${stepT} | rate ${T.fmt(s.rate)}/s | niv ${s.st.top} graine ${T.seed(s)} plantes ${s.plants.length} | best ${s.st.best} hits ${T.fmt(s.st.hits)} | ups ${JSON.stringify(s.ups)}`);
      T.travel(s); t0=s.time; stepT=[]; w.drops=[];
      let ok=true; while(ok){ ok=false; for(const k of ['nacre','vent','sac','bagage','accord','source','oiseau'].sort((a,b)=>T.perkCost(s,a)-T.perkCost(s,b))) if(T.buyPerk(s,k)){ ok=true; break; } } continue; }
    // n'épargne pas : achète la chose la moins chère, si elle coûte moins que la moitié de la prochaine étape
    let opts=[]; for(const k in T.UPS) if(s.ups[k]<T.UPS[k].max) opts.push([T.upCost(s,k)*(k==='graine'?.5:1),()=>T.buyUp(s,k),T.upCost(s,k)]);
    for(const t of T.unlocked(s)){ const c=T.canBuy(s,t); if(c!=='plein') opts.push([T.plantCost(s,t)*.8*(s.plants.filter(p=>p.t===t).length>2?3:1),()=>T.buyPlant(s,t),T.plantCost(s,t)]); }
    opts.sort((a,b)=>a[0]-b[0]);
    if(opts[0]&&opts[0][2]<=s.notes&&(opts[0][2]<T.stepCost(s)*.5)) opts[0][1]();
    for(const a of s.plants.slice()){ const b=s.plants.find(b=>b!==a&&b.t===a.t&&b.l===a.l); if(b&&s.plants.includes(a)&&s.plants.length>=T.slots(s)-1) T.merge(s,a,b); }
  }
  console.log('total',(s.time/3600).toFixed(2),'h');
}
