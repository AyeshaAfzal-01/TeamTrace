# TeamTrace frontend – Google Docs test instructions

## Prerequisites
- Start the Express backend from the backend `server` directory on port 4000.
- Start this Vite frontend on port 5173.
- Configure the backend `.env` and add the Google account as an OAuth test user.
- The backend OAuth redirect URI must be `http://localhost:4000/api/google/callback`.

## Run
```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Test Google Docs
1. Click **Connect Google** in the header and authorize the Google account.
2. Open an instructor team report.
3. Paste that team's Google Docs URL or document ID in the Google Docs synchronization panel.
4. Click **Save document & Sync**.
5. Confirm the status and last error (if any). The backend will only mark Docs synced if both the Docs API fetch and Drive Activity API fetch succeed.

The frontend calls these backend endpoints:
- `GET /api/google/status`
- `GET /api/google/auth` (browser redirect)
- `DELETE /api/google/disconnect`
- `PUT /api/google/teams/:id/document`
- `POST /api/google/teams/:id/sync`

Vite proxies `/api` to `http://localhost:4000` (see `vite.config.js`).

## Notes
- The Google account used for OAuth must have access to the shared team document.
- This integration stores retrieved Google evidence for review. It does not automatically attribute Drive activity to individual team members or add it to scores.
- `npm install` may be needed after replacing the frontend folder. Do not copy `node_modules` from another operating system.
