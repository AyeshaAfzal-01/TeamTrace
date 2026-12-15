# TeamTrace prototype (React + Express)

    npm run setup   # installs root, server and client deps
    npm run dev     # API on :4000, web on http://localhost:5173

- `server/`  Express API. `data.js` is seed data, `report.js` computes evidence summaries, `index.js` has the routes.
- `client/`  React (Vite). `components/` has one file per UI piece, `api.js` talks to the server.
- Data is in memory and resets when the server restarts. To use MongoDB, replace the arrays in `server/index.js` and `data.js` with Mongoose models.
- Demo story: as Sana (Student view) flag a record, then as Instructor open Team Orbit and remove it.
