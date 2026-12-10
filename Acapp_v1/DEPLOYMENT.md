# ACAPP deployment setup

The frontend is a Vite React app. The API is an ASP.NET Core .NET 10 app. They must both be hosted, and the API must connect to an online SQL Server database.

## Configure the frontend

Set `VITE_API_URL` in the frontend hosting build environment to the API URL ending in `/api`, for example:

```text
VITE_API_URL=https://YOUR_API_HOST/api
```

Then build the frontend with `npm ci` and `npm run build`. Publish the generated `dist` directory. Vite embeds this value at build time, so rebuild after changing it.

## Configure the API

Set the API environment variables shown in the backend `.env.example` on the API host. Keep database credentials, JWT secret, and Google OAuth client secret server-side; never put them in the frontend variables.

Set `Cors__AllowedOrigins__0` to `https://acappmain.vercel.app` (the frontend origin, without a path or trailing slash). Production API startup now requires at least one configured CORS origin. Localhost origins are used automatically only in Development.

For the Messages AI assistant, create an API key in OpenRouter and set `OpenRouter__ApiKey` in the API host's secret/environment settings. Optionally set `OpenRouter__Model` (default: `openai/gpt-4o-mini`). Never add the OpenRouter key to Vercel frontend variables or browser code. The assistant endpoint requires a signed-in Student, Faculty, or Admin account and limits each account to 20 requests per minute.

Use HTTPS for both the website and API. Configure `GoogleOAuth__RedirectUri` to the exact production callback URL and add that same URL to the Google OAuth client's authorized redirect URIs. Set `GoogleOAuth__FrontendSettingsUrl` to `https://acappmain.vercel.app/admin/settings`. Reconnect the Gmail sender after deploying.

Persist `DataProtection__KeysPath` across API restarts so the encrypted Gmail refresh token remains decryptable. Configure `DatabaseBackups__Directory` as private writable storage outside the public web root and grant the API process write access. App-created backups are BACPAC exports generated through the API's SQL connection, so the SQL Server service account does not need access to the API's files.

## Prepare the database and publish the API

1. Create the production SQL Server database and configure `ConnectionStrings__DefaultConnection` on the API host.
2. Apply the existing EF Core migrations to that database with `dotnet ef database update` from `acapp-api`.
3. Publish the API with `dotnet publish acapp-api.csproj -c Release -o publish` and run it behind an HTTPS reverse proxy or hosting service that supports ASP.NET Core .NET 10.
4. Set `ASPNETCORE_ENVIRONMENT=Production` and configure the secrets and paths in the API host's environment settings.
5. Build and publish the frontend after setting `VITE_API_URL`.

Do not copy the local development database or `.bak` files automatically as part of frontend publishing. Move database backups separately and restore them into the production SQL Server only when intended.
