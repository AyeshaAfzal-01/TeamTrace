# TeamTrace Google Docs Sync (backend)

This is an updated version of the supplied Express backend. It preserves the existing team, report, dispute, feedback and review endpoints and adds a single shared Google account connection plus per-team Google Doc IDs.

## Important behavior / limitation

- The shared Google account must have access to each team's shared document.
- Google Docs API retrieves the current document content and revision ID.
- Drive Activity API retrieves available activity records for the document.
- Activity actor IDs are not guaranteed to map to your `team.m` member names. This implementation stores the raw activity evidence but deliberately does **not** convert it into scored member events. Do not treat document text or an activity record as proof of individual contribution without reliable identity matching.
- The starter project uses seed data and JSON files, not MongoDB. OAuth tokens are stored in a local ignored file for development. For production, use encrypted persistent token storage, authenticated admin-only routes, HTTPS, and a database.
- In-memory disputes, reviews and seed events still reset when the server restarts, as in the original project.

## 1. Install dependencies

From the `server` directory:

```bash
npm install
```

## 2. Configure Google Cloud

1. Create/select a Google Cloud project.
2. Enable **Google Docs API** and **Google Drive Activity API**.
3. Configure the OAuth consent screen.
4. Create an OAuth Client ID of type **Web application**.
5. Add this authorized redirect URI exactly:

   `http://localhost:4000/api/google/callback`

6. Copy `.env.example` to `.env` and fill in the client ID, client secret, and a long random `APP_SESSION_SECRET`.
7. Set `FRONTEND_URL` to the origin where your frontend runs.

Requested scopes:

- `documents.readonly`
- `drive.activity.readonly`

Google may require OAuth app verification or additional review before external users can authorize these scopes.

## 3. Start the API

```bash
npm run dev
```

Health check: `GET http://localhost:4000/api/health`

## 4. Connect the shared Google account

Open this URL in a browser while the backend is running:

`http://localhost:4000/api/google/auth`

Sign in with the Google account that has access to the shared team documents and grant the requested permissions. The callback returns the browser to `${FRONTEND_URL}/?googleAuth=connected`.

## 5. Assign a Google Doc to a team

Extract the document ID from:

`https://docs.google.com/document/d/DOCUMENT_ID/edit`

Then call:

```bash
curl -X PUT http://localhost:4000/api/google/teams/orbit/document \
  -H "Content-Type: application/json" \
  -d '{"documentId":"DOCUMENT_ID"}'
```

Repeat for each team using its own ID (`orbit`, `lumen`, `kite`). This endpoint is not protected in this development starter; protect it with admin authentication before deployment.

## 6. Retry synchronization

```bash
curl -X POST http://localhost:4000/api/google/teams/orbit/sync
```

Check status:

```bash
curl http://localhost:4000/api/google/teams/orbit/sync-status
```

Read stored evidence:

```bash
curl http://localhost:4000/api/google/teams/orbit/evidence
```

Check connection:

```bash
curl http://localhost:4000/api/google/status
```

Disconnect the locally stored account tokens:

```bash
curl -X DELETE http://localhost:4000/api/google/disconnect
```

## New API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/google/auth` | Begin Google OAuth |
| GET | `/api/google/callback` | OAuth callback |
| GET | `/api/google/status` | Check local connection state |
| DELETE | `/api/google/disconnect` | Remove local tokens |
| PUT | `/api/google/teams/:id/document` | Assign a shared document to a team |
| POST | `/api/google/teams/:id/sync` | Retry sync |
| GET | `/api/google/teams/:id/sync-status` | Get sync status |
| GET | `/api/google/teams/:id/evidence` | Read saved document/activity evidence |

## Frontend retry button example

```js
async function retryGoogleSync(teamId) {
  const response = await fetch(`http://localhost:4000/api/google/teams/${teamId}/sync`, {
    method: 'POST'
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Sync failed');
  return result;
}
```

The frontend should refresh the team's details/status after this request and show the server's actual result. Do not optimistically display `Synced` before the API returns success.
