import {useState} from 'react';
const KINDS=['Research','Testing','Design','Coordination'];

export default function PeerFeedback({mates,onSubmit}){
  const [r,setR]=useState({}), [sent,setSent]=useState(false);
  const set=(n,k,v)=>setR(p=>({...p,[n]:{...p[n],[k]:v}}));
  const tog=(n,g)=>{const a=r[n]?.tags||[];set(n,'tags',a.includes(g)?a.filter(x=>x!==g):[...a,g])};
  return (
    <div className="card sp"><h2>Weekly peer feedback</h2>
      <p className="mu sm">For work tools can’t see, like research, testing and coordination. Only your instructor sees individual answers.</p>
      {mates.map(n=>(
        <div className="sp" key={n} style={{borderTop:'1px solid var(--ln)',paddingTop:10}}><b>{n}</b>
          {sent?<> <span className="chip ok">Sent</span></>:<>
            <div className="stars" role="group" aria-label={'Rating for '+n}>
              {[1,2,3,4,5].map(i=><button key={i} className={r[n]?.score===i?'on':''} onClick={()=>set(n,'score',i)}>{i}</button>)}</div>
            <div className="tags">{KINDS.map(g=><button key={g} className={'sm '+((r[n]?.tags||[]).includes(g)?'on':'')} onClick={()=>tog(n,g)}>{g}</button>)}</div></>}
        </div>))}
      {!sent&&<button className="pr" onClick={async()=>{if(await onSubmit(r))setSent(true)}}>Submit feedback</button>}
    </div>);
}
