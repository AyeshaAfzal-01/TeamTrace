export default function ExportModal({members,onClose}){
  const csv='member,github,docs,tasks,share_pct,peer_avg,flag\n'+members.map(m=>
    [m.name,m.c.GitHub,m.c.Docs,m.c.Tasks,Math.round(m.share*100),m.peer.toFixed(1),m.flag?'review':''].join(',')).join('\n');
  return (
    <div className="mod" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="card sp"><h2>Report export (CSV preview)</h2>
        <textarea readOnly aria-label="CSV" value={csv}/>
        <button className="pr" onClick={onClose}>Close</button></div>
    </div>);
}
