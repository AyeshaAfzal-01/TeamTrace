import {useState,useCallback} from 'react';
import {useApi} from '../hooks.js';
import {api} from '../api.js';
import {Legend} from '../lib/ui.jsx';
import MemberCard from './MemberCard.jsx';
import EvidenceLog from './EvidenceLog.jsx';
import Corrections from './Corrections.jsx';
import ReviewPanel from './ReviewPanel.jsx';
import ExportModal from './ExportModal.jsx';

export default function TeamReport({id,onBack,toast}){
  const fetchTeam=useCallback(()=>api.team(id),[id]);
  const [t,reload]=useApi(fetchTeam);
  const [exporting,setExporting]=useState(false);
  if(!t) return <p className="mu">Loading report…</p>;
  const resolve=async(did,remove)=>{await api.resolve(did,remove);toast('Correction resolved');reload()};
  const save=async b=>{await api.review(id,b);toast('Review saved');reload()};
  return (
    <div className="sp">
      <button onClick={onBack}>← All teams</button>
      <div className="row2"><div><h1>{t.name}</h1><span className="mu">{t.proj} · due 28 Nov</span></div>
        <button className="pr" onClick={()=>setExporting(true)}>Export report</button></div>
      <div className="sm mu">{Object.entries(t.sync).map(([s,ok])=>
        <span key={s} className={'chip '+(ok?'ok':'bad')} style={{marginRight:6}}>{s==='Docs'?'Google Docs':s==='Tasks'?'Task board':s} {ok?'synced 10:42':'failed'}</span>)}</div>
      {t.paused&&<div className="ban er"><b>Scoring paused.</b> Google Docs did not sync, so document edits are missing. TeamTrace won’t estimate missing activity. Retry the sync or review the evidence log manually.</div>}
      <div className="ban wr">This is decision support, not a grade. Activity counts don’t measure quality or effort.</div>
      <div className="grid g4">{t.members.map(m=><MemberCard key={m.name} m={m} paused={t.paused}/>)}</div>
      <Legend/>
      <div className="grid g2">
        <EvidenceLog members={t.members} events={t.events}/>
        <div className="sp"><Corrections disputes={t.disputes} onResolve={resolve}/>
          <ReviewPanel key={t.review.reviewed} review={t.review} onSave={save}/></div>
      </div>
      {exporting&&<ExportModal members={t.members} onClose={()=>setExporting(false)}/>}
    </div>);
}
