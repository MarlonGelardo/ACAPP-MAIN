# Academic Centralized App (ACAPP)

ACAPP is a web application for students, faculty, and administrators to manage academic classes, schedules, announcements, grades, assignments, and messages.

## Source code and setup

- **GitHub repository:** [https://github.com/MarlonGelardo/ACAPP-MAIN](https://github.com/MarlonGelardo/ACAPP-MAIN)
- **Frontend setup:** [`Acapp_v1/README.md`](Acapp_v1/README.md)
- **Backend setup:** [`acapp-api/README.md`](acapp-api/README.md)
- **Frontend deployment notes:** [`Acapp_v1/DEPLOYMENT.md`](Acapp_v1/DEPLOYMENT.md)
- **Frontend environment template:** [`Acapp_v1/.env.example`](Acapp_v1/.env.example)
- **Backend environment template:** [`acapp-api/.env.example`](acapp-api/.env.example)

## Run the application locally

The frontend and backend are separate projects. Start the API first, then start the frontend. Full instructions, configuration details, publishing steps, and troubleshooting are in the linked project READMEs.

1. Install the prerequisites: Node.js with npm, .NET 10 SDK, and a reachable SQL Server instance.
2. Configure `acapp-api/.env` from [`acapp-api/.env.example`](acapp-api/.env.example), including the SQL connection string and a random JWT secret of at least 32 bytes.
3. From `acapp-api/`, run `dotnet restore` and `dotnet run`. The API applies pending EF Core migrations at startup in the configured database.
4. Configure `Acapp_v1/.env.local` from [`Acapp_v1/.env.example`](Acapp_v1/.env.example), pointing `VITE_API_URL` to the running API base URL ending in `/api`.
5. From `Acapp_v1/`, run `npm ci` and `npm run dev`.

Do not commit `.env`, `.env.local`, database credentials, or production secrets. The `.env.example` files contain templates only.

### Test accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@acapp.edu` | `Admin@123456` |
| Faculty | `john@ctu.edu` | `Marlon@123456` |
| Student | `eubert@ctu.edu` | `@Eubert123456` |

## Technology

- Frontend: React, Vite, JavaScript
- Backend: ASP.NET Core Web API on .NET 10, C#
- Data: Entity Framework Core and Microsoft SQL Server
- Authentication: JWT bearer tokens and BCrypt password hashing
- Realtime messaging: SignalR

## Repository layout

```text
Acapp_v1/  React/Vite frontend
acapp-api/ ASP.NET Core API, EF Core migrations, and backend setup
```
