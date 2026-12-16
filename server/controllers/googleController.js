import crypto from 'node:crypto';
import { createOAuthClient, GOOGLE_SCOPES } from '../config/google.js';
import { readTokens, saveTokens, clearTokens } from '../services/tokenStore.js';
import { fetchGoogleDocument } from '../services/googleDocsService.js';
import { fetchDocumentActivity } from '../services/googleActivityService.js';
import { getTeamEvidence, saveTeamEvidence } from '../services/evidenceStore.js';
import { TEAMS } from '../data.js';

const secret = () => process.env.APP_SESSION_SECRET;
const frontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:5173';
const findTeam = id => TEAMS.find(team => team.id === id);

function signState(value) {
  if (!secret()) throw new Error('APP_SESSION_SECRET is missing from .env.');
  const signature = crypto.createHmac('sha256', secret()).update(value).digest('hex');
  return `${value}.${signature}`;
}

function verifyState(state) {
  if (!state || !secret()) return false;
  const splitAt = state.lastIndexOf('.');
  if (splitAt < 1) return false;
  const value = state.slice(0, splitAt);
  const signature = state.slice(splitAt + 1);
  const expected = crypto.createHmac('sha256', secret()).update(value).digest('hex');
  return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export function startGoogleAuth(req, res) {
  try {
    const oauth = createOAuthClient();
    const state = signState(`${Date.now()}`);
    const url = oauth.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: GOOGLE_SCOPES,
      state
    });
    res.redirect(url);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function googleCallback(req, res) {
  try {
    if (req.query.error) {
      return res.redirect(`${frontendUrl()}/?googleAuth=denied`);
    }
    if (!verifyState(req.query.state)) {
      return res.status(400).send('Invalid OAuth state. Please try connecting again.');
    }
    if (!req.query.code) return res.status(400).send('Google authorization code is missing.');

    const oauth = createOAuthClient();
    const { tokens } = await oauth.getToken(req.query.code);
    const previous = await readTokens();
    await saveTokens({ ...previous, ...tokens, refresh_token: tokens.refresh_token || previous?.refresh_token });
    res.redirect(`${frontendUrl()}/?googleAuth=connected`);
  } catch (error) {
    console.error('Google OAuth callback failed:', error);
    res.redirect(`${frontendUrl()}/?googleAuth=failed`);
  }
}

export async function googleConnectionStatus(_req, res) {
  try {
    const tokens = await readTokens();
    res.json({ connected: Boolean(tokens?.refresh_token || tokens?.access_token) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function disconnectGoogle(_req, res) {
  try {
    await clearTokens();
    res.json({ success: true, message: 'Google account disconnected from TeamTrace.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function setTeamGoogleDocument(req, res) {
  const team = findTeam(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const documentId = String(req.body.documentId || '').trim();
  if (!documentId) return res.status(400).json({ error: 'documentId is required' });
  if (!/^[a-zA-Z0-9_-]+$/.test(documentId)) {
    return res.status(400).json({ error: 'Invalid Google Docs document ID' });
  }

  team.googleDocId = documentId;
  team.googleSync = { status: 'pending', lastSyncedAt: null, lastError: null };
  team.sync.Docs = 0;
  res.json({ success: true, teamId: team.id, documentId, status: 'pending' });
}

export async function getTeamSyncStatus(req, res) {
  const team = findTeam(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  const evidence = await getTeamEvidence(team.id);
  res.json({
    status: team.googleSync?.status || (team.googleDocId ? 'pending' : 'not_configured'),
    documentId: team.googleDocId || null,
    lastSyncedAt: evidence?.lastSyncedAt || null,
    lastError: team.googleSync?.lastError || null,
    activityCount: evidence?.activities?.length || 0,
    documentTitle: evidence?.document?.title || null
  });
}

export async function syncTeamGoogleDoc(req, res) {
  const team = findTeam(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  if (!team.googleDocId) {
    return res.status(400).json({ error: 'This team does not have a Google Docs document configured.' });
  }

  team.googleSync = { ...team.googleSync, status: 'syncing', lastError: null };
  try {
    const tokens = await readTokens();
    if (!tokens?.refresh_token && !tokens?.access_token) {
      team.googleSync.status = 'not_connected';
      return res.status(401).json({ error: 'Connect the shared Google account before syncing.' });
    }

    const oauth = createOAuthClient();
    oauth.setCredentials(tokens);
    oauth.on('tokens', async updated => {
      try { await saveTokens({ ...tokens, ...updated }); }
      catch (error) { console.error('Could not persist refreshed Google tokens:', error); }
    });

    // Both requests must succeed before the sync is marked successful.
    const [document, activities] = await Promise.all([
      fetchGoogleDocument(oauth, team.googleDocId),
      fetchDocumentActivity(oauth, team.googleDocId)
    ]);

    const previous = await getTeamEvidence(team.id);
    const evidence = {
      teamId: team.id,
      documentId: team.googleDocId,
      document,
      activities,
      lastSyncedAt: new Date().toISOString(),
      // This is deliberately not converted into scored events. Drive Activity
      // actor IDs are not necessarily member names or email addresses.
      scoringNote: 'Google evidence is stored for review. It is not added to member scores until actors can be reliably matched to team members.',
      syncCount: (previous?.syncCount || 0) + 1
    };

    await saveTeamEvidence(team.id, evidence);
    team.sync.Docs = 1;
    team.googleSync = { status: 'synced', lastSyncedAt: evidence.lastSyncedAt, lastError: null };
    res.json({
      success: true,
      status: 'synced',
      message: 'Google Doc and available activity evidence synchronized.',
      document: { title: document.title, revisionId: document.revisionId, textLength: document.text.length },
      activityCount: activities.length,
      lastSyncedAt: evidence.lastSyncedAt,
      scoringNote: evidence.scoringNote
    });
  } catch (error) {
    console.error(`Google Docs sync failed for team ${team.id}:`, error);
    team.sync.Docs = 0;
    team.googleSync = { status: 'failed', lastSyncedAt: team.googleSync?.lastSyncedAt || null, lastError: error.message };
    res.status(502).json({ success: false, status: 'failed', error: error.message });
  }
}

export async function getTeamGoogleEvidence(req, res) {
  const team = findTeam(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  const evidence = await getTeamEvidence(team.id);
  if (!evidence) return res.status(404).json({ error: 'No Google Docs evidence has been synchronized yet.' });
  res.json(evidence);
}
