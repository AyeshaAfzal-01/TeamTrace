// Seed data (stands in for MongoDB until the real model is wired in)
const POOL={GitHub:['Pushed login form and validation','Merged pull request: patient queue API','Fixed bug in appointment sorting','Added unit tests for triage rules','Refactored database models'],
Docs:['Edited project report: requirements','Added interview notes to research doc','Wrote test plan section','Revised system design document','Formatted references'],
Tasks:['Completed task: wireframes reviewed','Completed task: demo script','Completed task: usability test round 1','Moved card to Done: deployment checklist','Completed task: collect sample data']};
const TEAMS=[
 {id:'orbit',name:'Team Orbit',proj:'Hospital queue app',seed:7,sync:{GitHub:1,Docs:0,Tasks:1},googleDocId:null,googleSync:{status:'not_configured',lastSyncedAt:null,lastError:null},
  m:[['Hamza Ali',[14,3,4,.15],4.0,['Coordination']],['Sana Riaz',[6,11,8,.1],4.5,['Research','Design']],['Bilal Ahmed',[2,3,3,.1],4.8,['Testing','Research']],['Maryam Khan',[4,2,2,.85],3.1,[]]]},
 {id:'lumen',name:'Team Lumen',proj:'Library booking portal',seed:21,sync:{GitHub:1,Docs:0,Tasks:1},googleDocId:null,googleSync:{status:'not_configured',lastSyncedAt:null,lastError:null},
  m:[['Areeba Sheikh',[9,6,6,.1],4.2,['Design']],['Usman Tariq',[8,5,7,.15],4.0,['Testing']],['Zainab Qureshi',[7,7,5,.1],4.3,['Research']]]},
 {id:'kite',name:'Team Kite',proj:'Campus event planner',seed:33,sync:{GitHub:1,Docs:0,Tasks:1},googleDocId:null,googleSync:{status:'not_configured',lastSyncedAt:null,lastError:null},
  m:[['Daniyal Malik',[10,4,5,.2],3.9,['Coordination']],['Hiba Noor',[5,8,6,.1],4.4,['Research']],['Faizan Rauf',[6,3,4,.2],3.6,['Testing']]]}];
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let eid=1;
TEAMS.forEach(t=>{const r=rng(t.seed);t.ev=[];t.peer={};
 t.m.forEach(([n,w,p,tags])=>{t.peer[n]={sum:p*3,n:3,tags};
  ['GitHub','Docs','Tasks'].forEach((s,k)=>{for(let i=0;i<w[k];i++){const late=r()<w[3];const d=late?26+Math.floor(r()*3):1+Math.floor(r()*25);
   t.ev.push({id:eid++,who:n,src:s,text:POOL[s][Math.floor(r()*5)],day:d,void:0,disp:0})}})});
 t.ev.sort((a,b)=>b.day-a.day)});

export {TEAMS};
