# Academic Centralized App (ACAPP)

ACAPP is a web application for students, faculty, and administrators to manage academic classes, schedules, announcements, grades, assignments, and messages.

## Source code and setup

- **GitHub repository:** [https://github.com/MarlonGelardo/ACAPP-MAIN](https://github.com/MarlonGelardo/ACAPP-MAIN)
- **Frontend setup:** [`Acapp_v1/README.md`](Acapp_v1/README.md)
- **Backend setup:** [`acapp-api/README.md`](acapp-api/README.md)
- **Frontend deployment notes:** [`Acapp_v1/DEPLOYMENT.md`](Acapp_v1/DEPLOYMENT.md)
- **Frontend environment template:** [`Acapp_v1/.env.example`](Acapp_v1/.env.example)
- **Backend environment template:** [`acapp-api/.env.example`](acapp-api/.env.example)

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
