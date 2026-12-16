import { useState, useCallback, useEffect } from 'react';
import { useApi } from '../hooks.js';
import { api } from '../api.js';
import { Legend } from '../lib/ui.jsx';
import MemberCard from './MemberCard.jsx';
import EvidenceLog from './EvidenceLog.jsx';
import Corrections from './Corrections.jsx';
import ReviewPanel from './ReviewPanel.jsx';
import ExportModal from './ExportModal.jsx';

export default function TeamReport({ id, onBack, toast }) {
  const fetchTeam = useCallback(() => api.team(id), [id]);
  const [t, reload] = useApi(fetchTeam);
  const [exporting, setExporting] = useState(false);
  const [documentId, setDocumentId] = useState('');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (t) setDocumentId(t.googleDocId || '');
  }, [t?.googleDocId, id]);

  if (!t) return <p className="mu">Loading report…</p>;

  const resolve = async (did, remove) => {
    try { await api.resolve(did, remove); toast('Correction resolved'); reload(); }
    catch (error) { toast(error.message); }
  };
  const save = async (body) => {
    try { await api.review(id, body); toast('Review saved'); reload(); }
    catch (error) { toast(error.message); }
  };

  const syncGoogleDoc = async () => {
    const rawValue = documentId.trim();
    if (!rawValue) { toast('Paste this team’s Google Docs document ID first.'); return; }
    const match = rawValue.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
    const cleanId = match ? match[1] : rawValue;
    setSyncing(true);
    try {
      if (cleanId !== t.googleDocId) await api.setGoogleDocument(id, cleanId);
      const result = await api.syncGoogle(id);
      toast(result.message || 'Google Docs synchronized.');
      await reload();
    } catch (error) {
      toast(`Google Docs sync failed: ${error.message}`);
      await reload();
    } finally {
      setSyncing(false);
    }
  };

  const googleSync = t.googleSync || { status: t.googleDocId ? 'pending' : 'not_configured' };
  const statusLabel = {
    not_configured: 'Document not configured', pending: 'Ready to sync', syncing: 'Syncing…',
    synced: 'Google Docs synced', failed: 'Sync failed', not_connected: 'Google account not connected'
  }[googleSync.status] || googleSync.status;

  return (
    <div className="sp">
      <button onClick={onBack}>← All teams</button>
      <div className="row2"><div><h1>{t.name}</h1><span className="mu">{t.proj} · due 28 Nov</span></div>
        <button className="pr" onClick={() => setExporting(true)}>Export report</button></div>

      <section className="card google-sync-panel">
        <div className="row2">
          <div>
            <h2>Google Docs synchronization</h2>
            <p className="mu sm">Connect the shared document used by this team. The connected Google account must have access to it.</p>
          </div>
          <span className={`chip ${googleSync.status === 'synced' ? 'ok' : googleSync.status === 'failed' ? 'bad' : 'wr'}`}>{statusLabel}</span>
        </div>
        <label className="sm" htmlFor="google-doc-id">Google Docs document ID or URL</label>
        <input
          id="google-doc-id"
          value={documentId}
          onChange={(event) => setDocumentId(event.target.value)}
          placeholder="Paste the Google Docs URL or document ID"
          aria-describedby="google-doc-help"
        />
        <p id="google-doc-help" className="mu sm">You can paste the full URL. TeamTrace extracts the document ID from it.</p>
        <div className="row2" style={{ justifyContent: 'flex-start' }}>
          <button className="pr" disabled={syncing} onClick={syncGoogleDoc}>
            {syncing ? 'Synchronizing…' : googleSync.status === 'synced' ? 'Retry / Sync again' : 'Save document & Sync'}
          </button>
          {googleSync.lastSyncedAt && <span className="mu sm">Last synced: {new Date(googleSync.lastSyncedAt).toLocaleString()}</span>}
        </div>
        {googleSync.lastError && <p className="sm" style={{ color: 'var(--er)' }}>Last error: {googleSync.lastError}</p>}
      </section>

      <div className="sm mu">{Object.entries(t.sync).map(([source, ok]) =>
        <span key={source} className={'chip ' + (ok ? 'ok' : 'bad')} style={{ marginRight: 6 }}>
          {source === 'Docs' ? 'Google Docs' : source === 'Tasks' ? 'Task board' : source} {ok ? 'synced' : 'failed'}
        </span>)}
      </div>
      {t.paused && <div className="ban er"><b>Scoring paused.</b> Google Docs did not sync, so document edits are missing. TeamTrace won’t estimate missing activity. Retry the sync or review the evidence log manually.</div>}
      <div className="ban wr">This is decision support, not a grade. Activity counts don’t measure quality or effort.</div>
      <div className="grid g4">{t.members.map(member => <MemberCard key={member.name} m={member} paused={t.paused}/>)}</div>
      <Legend/>
      <div className="grid g2">
        <EvidenceLog members={t.members} events={t.events}/>
        <div className="sp"><Corrections disputes={t.disputes} onResolve={resolve}/>
          <ReviewPanel key={t.review.reviewed} review={t.review} onSave={save}/></div>
      </div>
      {exporting && <ExportModal members={t.members} onClose={() => setExporting(false)}/>}
    </div>
  );
}
