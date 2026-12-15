import {useState} from 'react';
import {Chip} from '../lib/ui.jsx';

export default function ReviewPanel({review,onSave}){
  const [notes,setNotes]=useState(review.notes||'');
  return (
    <div className="card sp"><h2>Your review</h2>
      <textarea aria-label="Review notes" placeholder="Notes for your own marking decision" value={notes} onChange={e=>setNotes(e.target.value)}/>
      {review.reviewed?<Chip kind="ok">Marked as reviewed</Chip>
        :<button className="pr" onClick={()=>onSave({notes,reviewed:true})}>Mark review complete</button>}
    </div>);
}
