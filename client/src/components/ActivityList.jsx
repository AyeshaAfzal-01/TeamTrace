import {useState} from 'react';
import {EventRow} from '../lib/ui.jsx';

export default function ActivityList({events,onFlag}){
  const [open,setOpen]=useState(null), [reason,setReason]=useState('This isn’t my work');
  return (
    <div className="card"><h2>Your activity</h2>
      <p className="mu sm">Something wrong or missing? Flag it and your instructor will review it.</p>
      <div style={{maxHeight:440,overflow:'auto'}}>
        {events.map(e=>(
          <EventRow key={e.id} e={e}>
            {open===e.id&&<>
              <select aria-label="Reason" value={reason} onChange={x=>setReason(x.target.value)}>
                <option>This isn’t my work</option><option>Duplicate record</option><option>Wrong date</option></select>
              <div className="row2" style={{justifyContent:'flex-start',marginTop:6}}>
                <button className="pr" onClick={()=>{onFlag(e.id,reason);setOpen(null)}}>Send to instructor</button>
                <button onClick={()=>setOpen(null)}>Cancel</button></div></>}
            {!e.disp&&!e.void&&open!==e.id&&<button className="sm" onClick={()=>setOpen(e.id)}>Flag</button>}
          </EventRow>))}
      </div>
    </div>);
}
