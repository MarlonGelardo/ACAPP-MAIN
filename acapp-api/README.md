# ACAPP backend API setup

This folder contains the ASP.NET Core REST API for ACAPP. It uses C# and .NET 10, Entity Framework Core, and Microsoft SQL Server. The API also hosts the SignalR chat hub and integrations for email verification, Gmail, backups, and the optional AI assistant.

## Prerequisites

- .NET 10 SDK
- Microsoft SQL Server database (local or hosted)
- Network access from the API process to that database

Check that the SDK is installed:

```powershell
dotnet --version
```

The project targets `net10.0`. If your SDK is older, install the .NET 10 SDK before restoring or publishing.

## Configure local environment

The API reads a `.env` file from its current working directory. From `acapp-api/`, copy the template:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and configure at least:

| Setting | Purpose |
| --- | --- |
| `ConnectionStrings__DefaultConnection` | SQL Server host, database, and credentials |
| `Jwt__SecretKey` | Random signing secret of at least 32 bytes |
| `Jwt__Issuer` | JWT issuer; must match the API token validation configuration |
| `Jwt__Audience` | JWT audience; must match the API token validation configuration |
| `Cors__AllowedOrigins__0` | Frontend origin allowed to call the API |

The double underscores map environment variable names to nested .NET configuration keys. For example, `ConnectionStrings__DefaultConnection` maps to `ConnectionStrings:DefaultConnection`.

Optional integrations:

- Gmail/email features require valid `GoogleOAuth__ClientId`, `GoogleOAuth__ClientSecret`, `GoogleOAuth__RedirectUri`, and `GoogleOAuth__FrontendSettingsUrl` values.
- The AI assistant requires `OpenRouter__ApiKey`; `OpenRouter__Model` is optional.
- For durable Gmail OAuth credentials between restarts, set `DataProtection__KeysPath` to a persistent writable folder.
- Database export files require `DatabaseBackups__Directory` to point to private writable storage outside the public web root.

Keep `.env` private. It is ignored by Git. Never place backend secrets in the frontend's `VITE_*` variables.

## Restore and prepare the database

From this directory:

```powershell
dotnet restore
```

The API runs EF Core migrations automatically during startup. Make sure the configured database exists and the SQL login has permissions to create or alter the application's tables. To apply migrations manually, install the EF CLI if needed, then run:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.15
dotnet ef database update
```

The `Migrations/` directory contains the schema history. Run migrations against the intended database; verify the connection string before applying them to any shared or production database.

## Run the API locally

Run from `acapp-api/` so the `.env` file is loaded:

```powershell
dotnet run
```

The HTTP launch profile listens on `http://localhost:5286`; the HTTPS profile also listens on `https://localhost:7284`. In Development, Swagger is enabled at the `/swagger` route. The frontend should use the API base URL ending in `/api` (for example, `http://localhost:5286/api`).

If using VS Code, open the repository folder, open a terminal in `acapp-api/`, and run the commands above. The C# Dev Kit extension is optional; the .NET CLI is sufficient to restore, run, build, and publish.

## Build and publish

Build locally:

```powershell
dotnet build acapp-api.csproj -c Release
```

Publish deployment files:

```powershell
dotnet publish acapp-api.csproj -c Release -o publish
```

Deploy the contents of `publish/` to an ASP.NET Core host that supports .NET 10. Set `ASPNETCORE_ENVIRONMENT=Production` and configure the SQL connection, JWT settings, CORS origin, and any integrations in the hosting provider's secure environment settings. Do not upload local `.env`, database files, or development secrets.

When using WebDeploy on IIS hosting, a locked API DLL can be handled by enabling the `AppOffline` deployment rule so the application temporarily stops while files are synchronized.

## Connect the frontend

Set the frontend `VITE_API_URL` to the API base URL ending in `/api`. CORS must allow the frontend's origin exactly (scheme and host, without a path). See [`../Acapp_v1/DEPLOYMENT.md`](../Acapp_v1/DEPLOYMENT.md) for deployment configuration details.

## Troubleshooting

- **Startup says the database connection is missing:** Run the API from this folder and confirm `.env` exists with `ConnectionStrings__DefaultConnection` set.
- **Startup rejects JWT configuration:** Set `Jwt__SecretKey` to a private random value at least 32 bytes long, and set matching issuer and audience values.
- **Browser reports a CORS error:** Add the frontend's exact origin to `Cors__AllowedOrigins__0`, then restart/redeploy the API.
- **Database migration fails:** Confirm the database exists, the connection string targets the intended server/database, and the SQL account can create and alter schema objects.
- **Hosted API returns 404 at `/api`:** The API base path may not serve a page. Requests use concrete routes under `/api`; Swagger is enabled only in Development unless configured otherwise.
- **WebDeploy reports a DLL is in use:** Republish with the AppOffline rule enabled, then verify the host has brought the app back online.
