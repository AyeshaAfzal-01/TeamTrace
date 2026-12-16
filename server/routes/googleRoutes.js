import { Router } from 'express';
import {
  startGoogleAuth,
  googleCallback,
  googleConnectionStatus,
  disconnectGoogle,
  setTeamGoogleDocument,
  getTeamSyncStatus,
  syncTeamGoogleDoc,
  getTeamGoogleEvidence
} from '../controllers/googleController.js';

const router = Router();
router.get('/auth', startGoogleAuth);
router.get('/callback', googleCallback);
router.get('/status', googleConnectionStatus);
router.delete('/disconnect', disconnectGoogle);
router.put('/teams/:id/document', setTeamGoogleDocument);
router.get('/teams/:id/sync-status', getTeamSyncStatus);
router.post('/teams/:id/sync', syncTeamGoogleDoc);
router.get('/teams/:id/evidence', getTeamGoogleEvidence);

export default router;
