# GenAds Studio — Frontend

Standalone React (Vite) app for GenAds Studio. Deploy this folder to Vercel; point `VITE_API_URL` at your backend.

## Local development

```bash
cp .env.example .env
# Set VITE_API_URL=http://localhost:3000 when the API runs locally
npm install
npm run dev
```

App: http://localhost:5173

## Deploy on Vercel

1. Push this folder to its own GitHub repo (or import this directory).
2. In Vercel: **Add New Project** → select that repo.
3. Framework preset: **Vite** (or leave auto-detect).
4. Build settings (defaults are fine):
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Environment variables (Production):
   - `VITE_API_URL` = your public backend URL (e.g. `https://api.example.com`)
   - Optional: `VITE_META_APP_ID`, `VITE_META_WHATSAPP_EMBEDDED_CONFIG_ID`
6. Deploy.

Client-side routes are handled via `vercel.json` rewrites to `index.html`.

## Backend CORS

On the API, set `FRONTEND_URL` to your Vercel URL (e.g. `https://genads-studio.vercel.app`) so cookies/CORS work.

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Vite dev server          |
| `npm run build`| Typecheck + production build |
| `npm run preview` | Preview production build |
