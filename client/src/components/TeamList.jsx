import {useApi} from '../hooks.js';
import {api} from '../api.js';
import {Chip} from '../lib/ui.jsx';

export default function TeamList({onOpen}){
  const [teams]=useApi(api.teams);
  if(!teams) return <p className="mu">Loading teams…</p>;
  const open=teams.reduce((a,t)=>a+t.openDisputes,0);
  return (
    <div className="sp">
      <div><h1>Group project reviews</h1>
        <p className="mu">Evidence from connected tools, peer feedback and correction requests, in one place. You make the final assessment.</p></div>
      <div className="grid g4">
        <div className="card"><div className="mu sm">Teams</div><h1>{teams.length}</h1></div>
        <div className="card"><div className="mu sm">Open correction requests</div><h1>{open}</h1></div>
        <div className="card"><div className="mu sm">Reviews completed</div><h1>{teams.filter(t=>t.reviewed).length}/{teams.length}</h1></div>
      </div>
      <div className="card wrap"><table><thead><tr><th>Team</th><th>Members</th><th>Sync status</th><th>Corrections</th><th>Review</th></tr></thead><tbody>
        {teams.map(t=>(
          <tr key={t.id} className="row" tabIndex={0} onClick={()=>onOpen(t.id)} onKeyDown={e=>e.key==='Enter'&&onOpen(t.id)}>
            <td><b>{t.name}</b><div className="mu sm">{t.proj}</div></td>
            <td>{t.members}</td>
            <td>{Object.values(t.sync).every(Boolean)?<Chip kind="ok">All synced</Chip>:<Chip kind="bad">Docs sync failed</Chip>}</td>
            <td>{t.openDisputes?<Chip kind="wr">{t.openDisputes} open</Chip>:<span className="mu">None</span>}</td>
            <td>{t.reviewed?<Chip kind="ok">Reviewed</Chip>:<Chip>Needs review</Chip>}</td>
          </tr>))}
      </tbody></table></div>
    </div>);
}
