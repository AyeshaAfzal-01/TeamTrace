import { useEffect, useState } from 'react';
import TeamList from './components/TeamList.jsx';
import TeamReport from './components/TeamReport.jsx';
import StudentView from './components/StudentView.jsx';
import { api } from './api.js';

export default function App() {
  const [role, setRole] = useState('instructor');
  const [team, setTeam] = useState(null);
  const [msg, setMsg] = useState('');
  const [googleConnected, setGoogleConnected] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(true);
  const toast = (message) => { setMsg(message); setTimeout(() => setMsg(''), 3000); };
  const pick = (nextRole) => { setRole(nextRole); setTeam(null); };

  const refreshGoogleStatus = async () => {
    try {
      const result = await api.googleStatus();
      setGoogleConnected(Boolean(result.connected));
    } catch (error) {
      toast(`Could not check Google connection: ${error.message}`);
    } finally {
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    refreshGoogleStatus();
    const params = new URLSearchParams(window.location.search);
    const authResult = params.get('googleAuth');
    if (authResult === 'connected') toast('Google account connected successfully.');
    if (authResult === 'denied') toast('Google authorization was denied.');
    if (authResult === 'failed') toast('Google connection failed. Check backend logs.');
    if (authResult) {
      params.delete('googleAuth');
      const query = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
      if (authResult === 'connected') refreshGoogleStatus();
    }
  }, []);

  const disconnectGoogle = async () => {
    try {
      await api.disconnectGoogle();
      setGoogleConnected(false);
      toast('Google account disconnected.');
    } catch (error) {
      toast(`Disconnect failed: ${error.message}`);
    }
  };

  return (<>
    <header>
      <div className="logo"><i/>TeamTrace</div>
      <div className="row2 header-actions">
        <span className={`chip ${googleConnected ? 'ok' : 'wr'}`}>
          {googleLoading ? 'Checking Google…' : googleConnected ? 'Google connected' : 'Google not connected'}
        </span>
        {googleConnected
          ? <button onClick={disconnectGoogle}>Disconnect Google</button>
          : <a className="google-connect" href="http://localhost:4000/api/google/auth">Connect Google</a>}
        <div className="seg" role="group" aria-label="Demo role">
          <button className={role==='instructor'?'on':''} onClick={()=>pick('instructor')}>Instructor view</button>
          <button className={role==='student'?'on':''} onClick={()=>pick('student')}>Student view</button>
        </div>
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
