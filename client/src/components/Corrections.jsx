import {Chip} from '../lib/ui.jsx';

export default function Corrections({disputes,onResolve}){
  return (
    <div className="card sp"><h2>Correction requests</h2>
      {disputes.length?disputes.map(d=>(
        <div className="ev" style={{display:'block'}} key={d.id}>
          <div className="sm"><b>{d.who}</b> flagged: “{d.text}”</div>
          <div className="mu sm">Reason: {d.reason}</div>
          {d.done?<Chip kind="ok">{d.done}</Chip>:
            <div className="row2" style={{justifyContent:'flex-start',marginTop:8}}>
              <button onClick={()=>onResolve(d.id,true)}>Remove record</button>
              <button onClick={()=>onResolve(d.id,false)}>Keep record</button></div>}
        </div>)):<p className="mu sm">None yet. Students can flag a wrong or missing record from their view.</p>}
    </div>);
}
