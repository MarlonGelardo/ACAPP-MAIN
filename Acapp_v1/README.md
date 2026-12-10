# ACAPP frontend setup

This folder contains the ACAPP browser application, built with React and Vite. The frontend calls the ACAPP ASP.NET Core API; it does not connect to SQL Server directly.

## Prerequisites

- Node.js current LTS release and npm
- The ACAPP API running locally or an API host you are authorized to use

Check versions:

```powershell
node --version
npm --version
```

## Install and configure

Run these commands from `Acapp_v1/`:

```powershell
npm ci
Copy-Item .env.example .env.local
```

Edit `.env.local` and set `VITE_API_URL` to the API base URL, including its `/api` suffix. For the default local API profile, use:

```text
VITE_API_URL=http://localhost:5286/api
```

For a hosted API, replace that local value with the API host URL ending in `/api`. Do not put database connection strings, JWT signing keys, email provider credentials, or other server secrets in the frontend environment; Vite values are included in browser assets.

## Start the development server

```powershell
npm run dev
```

Vite prints the local frontend address in the terminal (normally port `5173`). Open that address while the API is running. The API's Development CORS configuration allows the local Vite origin.

## Build and preview

Create an optimized build:

```powershell
npm run build
```

The deployable static site is written to `dist/`. To preview the build locally:

```powershell
npm run preview
```

`VITE_API_URL` is embedded when Vite builds the app. Set the correct API base URL in the hosting build environment before running the production build. Rebuild after changing it.

## Useful scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production files in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint checks |

## Troubleshooting

- **API requests fail:** Confirm the API is running, `VITE_API_URL` ends with `/api`, and the API allows the frontend origin through CORS.
- **A changed API URL has no effect:** Restart Vite after changing `.env.local`; for hosted deployments, rebuild and redeploy the frontend.
- **Login or approval changes do not appear online:** The frontend and backend deploy separately. Publish the API for server changes and rebuild/redeploy `dist/` for frontend changes.
- **`npm ci` fails:** Use a supported current Node.js LTS release, then retry from this directory.

## Test accounts

The sample Admin, Faculty, and Student accounts are listed in the repository root README. Accounts must exist in the database; newly registered Student and Faculty accounts require admin approval before they can sign in.
