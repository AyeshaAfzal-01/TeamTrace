// Turns raw events + peer feedback into the per-member evidence summary.
export function report(t){
  const live=t.ev.filter(e=>!e.void), tot={GitHub:0,Docs:0,Tasks:0};
  live.forEach(e=>tot[e.src]++);
  const members=t.m.map(([name])=>{
    const mine=live.filter(e=>e.who===name), c={GitHub:0,Docs:0,Tasks:0};
    mine.forEach(e=>c[e.src]++);
    const sh=Object.keys(c).map(s=>tot[s]?c[s]/tot[s]:0);
    const late=mine.length?mine.filter(e=>e.day>=26).length/mine.length:0;
    const p=t.peer[name];
    return {name,c,sh,share:sh.reduce((a,b)=>a+b,0)/3,n:mine.length,late,peer:p.sum/p.n,tags:p.tags,flag:mine.length>=4&&late>.5};
  });
  return {members,paused:Object.values(t.sync).some(v=>!v)};
}
