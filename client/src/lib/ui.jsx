export const SRC={GitHub:'var(--gh)',Docs:'var(--dc)',Tasks:'var(--tk)'};
export const LABEL={GitHub:'GitHub',Docs:'Google Docs',Tasks:'Task board'};
export const dateOf=d=>new Date(2026,10,d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
export const Chip=({kind='',children})=><span className={'chip '+kind}>{children}</span>;
export const Bar=({sh})=>(
  <div className="bar" title="Share of team evidence by source">
    {Object.keys(SRC).map((s,i)=><span key={s} style={{width:sh[i]/3*100+'%',background:SRC[s]}}/>)}
  </div>);
export const Legend=()=>(
  <div className="lg">{Object.keys(SRC).map(s=><span key={s}><b style={{background:SRC[s]}}/>{LABEL[s]}</span>)}</div>);
export const EventRow=({e,showWho,children})=>(
  <div className="ev">
    <span className="dot" style={{background:SRC[e.src]}}/>
    <div className="t">
      <div>{e.text}</div>
      <div className="mu sm">{showWho&&e.who+' · '}{LABEL[e.src]} · {dateOf(e.day)}
        {e.disp?<> · <span style={{color:'var(--wr)'}}>under review</span></>:null}
        {e.void?<> · <s>removed after review</s></>:null}</div>
      {children}
    </div>
  </div>);
