# ACAPP backend API

ASP.NET Core REST API for ACAPP, targeting .NET 10 and backed by Microsoft SQL Server through Entity Framework Core.

## Requirements

- .NET 10 SDK
- SQL Server database

## Local setup

1. Create a SQL Server database for ACAPP.
2. Copy [`.env.example`](.env.example) to `.env` and fill in local values. The API loads `.env` from its current working directory; never commit the populated `.env` file.
3. From this directory, restore and apply the EF Core migrations:

   ```powershell
   dotnet restore
   dotnet ef database update
   ```

4. Start the API:

   ```powershell
   dotnet run
   ```

The local API URL is printed in the terminal. Set the frontend `VITE_API_URL` to that URL with `/api` appended.

## Publish

```powershell
dotnet publish acapp-api.csproj -c Release -o publish
```

Deploy the contents of `publish/` to the API host. The production API base URL is [https://acapp.runasp.net/api](https://acapp.runasp.net/api). API routes are below that base URL; it is not a browser UI.

## Configuration and secrets

Use [`../Acapp_v1/DEPLOYMENT.md`](../Acapp_v1/DEPLOYMENT.md) for deployment guidance. Configure the SQL connection string, JWT secret, CORS origins, Google OAuth credentials, persistent data-protection key path, backup directory, and optional OpenRouter key in the host's secure settings. Do not commit production secrets.

The `Migrations/` directory contains the EF Core schema history. Apply migrations to the intended database before running a newly deployed API version when schema changes require it.
