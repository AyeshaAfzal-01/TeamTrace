import {Bar,Chip} from '../lib/ui.jsx';

export default function MemberCard({m,paused}){
  return (
    <div className="card sp">
      <div className="row2"><h3>{m.name}</h3>{m.flag&&<Chip kind="wr">Review flag</Chip>}</div>
      {paused?<div className="mu sm">Share unavailable while sync is incomplete</div>:<>
        <Bar sh={m.sh}/>
        <div className="row2"><span className="big">{Math.round(m.share*100)}%</span><span className="mu sm">of team evidence</span></div></>}
      <div className="sm">{m.n} events · Peer score <b>{m.peer.toFixed(1)}</b>/5</div>
      <div className="sm mu">{m.tags.length?'Peers credit: '+m.tags.join(', '):'No work-type credits yet'}</div>
      {m.flag&&<div className="sm" style={{color:'var(--wr)'}}>{Math.round(m.late*100)}% of activity came in the final 3 days. Check the log before concluding anything.</div>}
    </div>);
}
