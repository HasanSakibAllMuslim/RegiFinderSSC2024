# ResultFinder — SSC2024 (Mymensingh Board)

React + Vite frontend with an Express server for looking up SSC2024 results by roll and registration number.

## Deploy on Render

Create a **Web Service** connected to this repository.

- Runtime: **Node**
- Root Directory: leave blank
- Build Command: `npm ci && npm run build`
- Start Command: `npm start`
- No environment variables are required for normal result lookup.
- Render supplies `PORT` automatically; the server listens on `0.0.0.0`.

## Run locally

```powershell
npm ci
npm run dev
```

## API

- `GET /api/health` — application/board connectivity check.
- `POST /api/result` — checks a user-supplied roll and optional registration number against the board portal.

Bulk registration-number discovery by roll/range is disabled in this public deployment. Use the registration number issued to the student when looking up a result.

## Notes

- Result availability depends on the Mymensingh Education Board upstream portal.
- Render free instances may sleep when idle; the first request after inactivity can take longer.
- Saved results are stored in the visitor's browser. No server-side database is configured.

## Push this prepared source to GitHub (Windows)

Extract this ZIP, open PowerShell in the extracted folder, and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\Deploy-To-GitHub.ps1
```

The script clones the configured repository, copies the deployment-ready source, commits it, and pushes to `main`. Git for Windows and an authenticated GitHub session are required.
