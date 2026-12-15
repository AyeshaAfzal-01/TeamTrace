import {useState} from 'react';
import TeamList from './components/TeamList.jsx';
import TeamReport from './components/TeamReport.jsx';
import StudentView from './components/StudentView.jsx';

export default function App(){
  const [role,setRole]=useState('instructor');
  const [team,setTeam]=useState(null);
  const [msg,setMsg]=useState('');
  const toast=m=>{setMsg(m);setTimeout(()=>setMsg(''),2200)};
  const pick=r=>{setRole(r);setTeam(null)};
  return (<>
    <header>
      <div className="logo"><i/>TeamTrace</div>
      <div className="seg" role="group" aria-label="Demo role">
        <button className={role==='instructor'?'on':''} onClick={()=>pick('instructor')}>Instructor view</button>
        <button className={role==='student'?'on':''} onClick={()=>pick('student')}>Student view</button>
      </div>
    </header>
    <main>
      {role==='student'?<StudentView toast={toast}/>
        :team?<TeamReport id={team} onBack={()=>setTeam(null)} toast={toast}/>
        :<TeamList onOpen={setTeam}/>}
    </main>
    {msg&&<div className="toast" role="status">{msg}</div>}
  </>);
}
