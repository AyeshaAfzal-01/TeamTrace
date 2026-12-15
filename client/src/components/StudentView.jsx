import {useApi} from '../hooks.js';
import {api} from '../api.js';
import {Chip} from '../lib/ui.jsx';
import ActivityList from './ActivityList.jsx';
import PeerFeedback from './PeerFeedback.jsx';

const TEAM='orbit', ME='Sana Riaz'; // demo persona; real app would read this from login

export default function StudentView({toast}){
  const [t,reload]=useApi(()=>api.team(TEAM));
  if(!t) return <p className="mu">Loading…</p>;
  const me=t.members.find(m=>m.name===ME);
  const mine=t.events.filter(e=>e.who===ME);
  const mineD=t.disputes.filter(d=>d.who===ME);
  const flag=async(id,reason)=>{await api.flag(id,reason);toast('Sent to your instructor');reload()};
  const submit=async r=>{
    if(!Object.values(r).some(x=>x.score)){toast('Pick a rating first');return false}
    await api.feedback(TEAM,r);toast('Feedback submitted');reload();return true};
  return (
    <div className="sp">
      <div><h1>Hi Sana</h1><p className="mu">Team Orbit · Hospital queue app. This is the evidence your instructor can see about you.</p></div>
      <div className="grid g4">
        <div className="card"><div className="mu sm">Your recorded events</div><h1>{me.n}</h1></div>
        <div className="card"><div className="mu sm">Share of team evidence</div><h1>{Math.round(me.share*100)}%</h1></div>
        <div className="card"><div className="mu sm">Sources connected</div><h1>3 of 3</h1></div>
      </div>
      <div className="grid g2">
        <ActivityList events={mine} onFlag={flag}/>
        <div className="sp">
          <PeerFeedback mates={t.members.map(m=>m.name).filter(n=>n!==ME)} onSubmit={submit}/>
          <div className="card"><h2>Your correction requests</h2>
            {mineD.length?mineD.map(d=><div className="sm" style={{padding:'6px 0'}} key={d.id}>“{d.text}” — {d.done?<Chip kind="ok">{d.done}</Chip>:<Chip kind="wr">Waiting for instructor</Chip>}</div>):<p className="mu sm">None sent.</p>}
          </div>
        </div>
      </div>
    </div>);
}
