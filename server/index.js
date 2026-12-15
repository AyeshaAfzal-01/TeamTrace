import express from 'express';
import cors from 'cors';
import {TEAMS} from './data.js';
import {report} from './report.js';

const app=express();
app.use(cors(),express.json());
const disputes=[], reviews={};
const find=id=>TEAMS.find(t=>t.id===id);

app.get('/api/teams',(_,res)=>res.json(TEAMS.map(t=>({
  id:t.id,name:t.name,proj:t.proj,sync:t.sync,members:t.m.length,
  openDisputes:disputes.filter(d=>d.team===t.id&&!d.done).length,
  reviewed:!!reviews[t.id]?.reviewed}))));

app.get('/api/teams/:id',(req,res)=>{
  const t=find(req.params.id); if(!t) return res.status(404).json({error:'Team not found'});
  res.json({id:t.id,name:t.name,proj:t.proj,sync:t.sync,...report(t),events:t.ev,
    disputes:disputes.filter(d=>d.team===t.id),review:reviews[t.id]||{notes:'',reviewed:false}});
});

app.post('/api/disputes',(req,res)=>{
  const {eventId,reason}=req.body;
  const t=TEAMS.find(t=>t.ev.some(e=>e.id===eventId)); if(!t) return res.status(404).json({error:'Event not found'});
  const e=t.ev.find(e=>e.id===eventId); e.disp=1;
  const d={id:Date.now(),eventId,team:t.id,who:e.who,text:e.text,reason,done:''};
  disputes.push(d); res.json(d);
});

app.post('/api/disputes/:id/resolve',(req,res)=>{
  const d=disputes.find(d=>d.id==req.params.id); if(!d) return res.status(404).json({error:'Request not found'});
  const e=find(d.team).ev.find(e=>e.id===d.eventId);
  e.disp=0; if(req.body.remove) e.void=1;
  d.done=req.body.remove?'Record removed':'Record kept'; res.json(d);
});

app.post('/api/teams/:id/feedback',(req,res)=>{
  const t=find(req.params.id); if(!t) return res.status(404).json({error:'Team not found'});
  for(const [name,{score,tags=[]}] of Object.entries(req.body.ratings)){
    const p=t.peer[name]; if(!p||!score) continue;
    p.sum+=score; p.n++; tags.forEach(g=>p.tags.includes(g)||p.tags.push(g));
  }
  res.json({ok:true});
});

app.put('/api/teams/:id/review',(req,res)=>{
  reviews[req.params.id]={...reviews[req.params.id],...req.body}; res.json(reviews[req.params.id]);
});

app.listen(4000,()=>console.log('TeamTrace API on http://localhost:4000'));
