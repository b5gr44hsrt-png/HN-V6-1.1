# Deployment

## Lokal

Ein Kommando für Frontend und API:

```powershell
npm run dev
```

Falls PowerShell `npm` blockiert:

```powershell
npm.cmd run dev
```

Nur Frontend ohne API:

```powershell
npm run dev:web
```

## Umgebungsvariablen

Siehe `.env.example`.

- `PORT`: Port der API
- `ALLOWED_ORIGIN`: erlaubte Frontend-Origin für CORS
- `VITE_API_BASE`: vollständige API-Basis-URL für das Frontend

## Render

`render.yaml` legt zwei Services an:

- `hilfe-nebenan-api`
- `hilfe-nebenan-web`

Setze dort:

- im API-Service `ALLOWED_ORIGIN=https://deine-frontend-url`
- im Web-Service `VITE_API_BASE=https://deine-api-url/api`

## Vercel + API extern

Wenn das Frontend auf Vercel liegt:

- deploye das Frontend mit `vercel.json`
- setze in Vercel `VITE_API_BASE=https://deine-api-url/api`
- setze im API-Host `ALLOWED_ORIGIN=https://deine-vercel-domain`

## Hinweise

- SQLite ist für kleine Tests okay, aber nur wenn der Host persistente Disk unterstützt.
- Für mehrere Tester oder häufige Deploys ist Postgres die stabilere nächste Ausbaustufe.
