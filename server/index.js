import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { TEAMS } from './data.js';
import { report } from './report.js';
import googleRoutes from './routes/googleRoutes.js';

const app = express();
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({ origin: frontendUrl }));
app.use(express.json({ limit: '1mb' }));

const disputes = [];
const reviews = {};
const find = id => TEAMS.find(team => team.id === id);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'TeamTrace API' }));
app.use('/api/google', googleRoutes);

app.get('/api/teams', (_req, res) => res.json(TEAMS.map(team => ({
  id: team.id,
  name: team.name,
  proj: team.proj,
  sync: team.sync,
  googleSync: team.googleSync || { status: team.googleDocId ? 'pending' : 'not_configured' },
  members: team.m.length,
  openDisputes: disputes.filter(dispute => dispute.team === team.id && !dispute.done).length,
  reviewed: !!reviews[team.id]?.reviewed
}))));

app.get('/api/teams/:id', (req, res) => {
  const team = find(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  res.json({
    id: team.id,
    name: team.name,
    proj: team.proj,
    sync: team.sync,
    googleDocId: team.googleDocId || null,
    googleSync: team.googleSync || { status: team.googleDocId ? 'pending' : 'not_configured' },
    ...report(team),
    events: team.ev,
    disputes: disputes.filter(dispute => dispute.team === team.id),
    review: reviews[team.id] || { notes: '', reviewed: false }
  });
});

app.post('/api/disputes', (req, res) => {
  const { eventId, reason } = req.body;
  const team = TEAMS.find(item => item.ev.some(event => event.id === eventId));
  if (!team) return res.status(404).json({ error: 'Event not found' });
  const event = team.ev.find(item => item.id === eventId);
  event.disp = 1;
  const dispute = { id: Date.now(), eventId, team: team.id, who: event.who, text: event.text, reason, done: '' };
  disputes.push(dispute);
  res.json(dispute);
});

app.post('/api/disputes/:id/resolve', (req, res) => {
  const dispute = disputes.find(item => item.id == req.params.id);
  if (!dispute) return res.status(404).json({ error: 'Request not found' });
  const team = find(dispute.team);
  const event = team?.ev.find(item => item.id === dispute.eventId);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  event.disp = 0;
  if (req.body.remove) event.void = 1;
  dispute.done = req.body.remove ? 'Record removed' : 'Record kept';
  res.json(dispute);
});

app.post('/api/teams/:id/feedback', (req, res) => {
  const team = find(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  for (const [name, { score, tags = [] }] of Object.entries(req.body.ratings || {})) {
    const peer = team.peer[name];
    if (!peer || !score) continue;
    peer.sum += score;
    peer.n++;
    tags.forEach(tag => peer.tags.includes(tag) || peer.tags.push(tag));
  }
  res.json({ ok: true });
});

app.put('/api/teams/:id/review', (req, res) => {
  if (!find(req.params.id)) return res.status(404).json({ error: 'Team not found' });
  reviews[req.params.id] = { ...reviews[req.params.id], ...req.body };
  res.json(reviews[req.params.id]);
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`TeamTrace API running at http://localhost:${port}`));
