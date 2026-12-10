# ACAPP frontend

React and Vite single-page frontend for the Academic Centralized App.

## Requirements

- Node.js and npm (use a current LTS release)
- The ACAPP API running locally or reachable online

## Local setup

From this directory:

```powershell
npm ci
Copy-Item .env.example .env.local
```

Set `VITE_API_URL` in `.env.local` to the API base URL, including `/api`:

```text
VITE_API_URL=https://acapp.runasp.net/api
```

Run the development server:

```powershell
npm run dev
```

Create a production build with:

```powershell
npm run build
```

Vite writes the deployable frontend to `dist/`. The API URL is embedded at build time, so rebuild after changing `VITE_API_URL`.

## Deployment

The production frontend is hosted at [https://acappmain.vercel.app](https://acappmain.vercel.app). See [`DEPLOYMENT.md`](DEPLOYMENT.md) for frontend and API hosting configuration.

## Test accounts

Create demo accounts through the deployed app and have an administrator approve the Student and Faculty accounts before demonstrating sign-in. Share demo login credentials privately with evaluators; never put passwords in this repository or in `.env.example`.
