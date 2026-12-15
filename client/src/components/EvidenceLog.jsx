import {useState} from 'react';
import {EventRow,LABEL} from '../lib/ui.jsx';

export default function EvidenceLog({members,events}){
  const [fm,setFm]=useState('all'), [fs,setFs]=useState('all');
  const list=events.filter(e=>(fm==='all'||e.who===fm)&&(fs==='all'||e.src===fs));
  return (
    <div className="card">
      <div className="row2"><h2>Evidence log</h2>
        <div className="row2">
          <select aria-label="Filter by member" style={{width:'auto'}} value={fm} onChange={e=>setFm(e.target.value)}>
            <option value="all">All members</option>{members.map(m=><option key={m.name}>{m.name}</option>)}</select>
          <select aria-label="Filter by source" style={{width:'auto'}} value={fs} onChange={e=>setFs(e.target.value)}>
            <option value="all">All sources</option>{Object.entries(LABEL).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        </div></div>
      <div style={{maxHeight:420,overflow:'auto'}}>
        {list.length?list.map(e=><EventRow key={e.id} e={e} showWho/>):<p className="mu">No events match these filters.</p>}
      </div>
    </div>);
}
