# Frontend Deployment Guide (Vercel)

## Prerequisites

- A deployed backend on Render (see `backend/DEPLOYMENT.md`)
- The GitHub repo `Naufalrazani/portfolio-frontend`

---

## 1. Vercel Project Setup

1. Connect the GitHub repo `Naufalrazani/portfolio-frontend` to Vercel.
2. Vercel auto-detects the Vite framework.
3. Configure:
   - **Root Directory**: `./` (repo root)
   - **Build Command**: `vite build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

---

## 2. Vercel Environment Variables

Set these in Vercel → your project → **Settings → Environment Variables**:

| Variable | Required | Value |
|---|---|---|
| `VITE_API_URL` | Yes | `https://<RENDER_BACKEND_URL>/api/v1` |

### Exact expected value

The `VITE_API_URL` must include the full base URL **with the `/api/v1` path prefix**.

The API client (`src/services/api/client.js`) constructs URLs as:

```
fetch(`${BASE_URL}${endpoint}`)
```

Where `endpoint` starts with `/` (e.g., `/profile`, `/auth/login`). Since routes are mounted at `/api/v1` on the backend, the base URL must include it:

```
VITE_API_URL = https://your-backend.onrender.com/api/v1
```

**No trailing slash.** The correct format is:

```
https://your-backend.onrender.com/api/v1
```

Not:

```
https://your-backend.onrender.com/api/v1/    ← wrong (double slash)
https://your-backend.onrender.com             ← wrong (missing /api/v1)
```

This variable is embedded into the JS bundle at build time. After changing it, you must **redeploy** the Vercel project for changes to take effect.

If `VITE_API_URL` is not set, the frontend crashes on load with: `"VITE_API_URL is not set."` — this is intentional.

---

## 3. SPA Routing (vercel.json)

The file `vercel.json` at the project root handles SPA client-side routing:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

This ensures all routes (e.g., `/admin/login`, `/projects/my-slug`) are handled by React Router rather than returning 404 from Vercel.

---

## 4. Verify the Deploy

After deployment completes:

```bash
# Homepage loads
curl -I https://<VERCEL_PRODUCTION_URL>
# Expected: 200 OK

# SPA route works
curl -I https://<VERCEL_PRODUCTION_URL>/admin/login
# Expected: 200 OK (serves index.html, React Router takes over)
```

**Test the backend separately** (not through Vercel):

```bash
# Health check
curl https://<RENDER_BACKEND_URL>/healthz
# Expected: {"status":"ok"}

# Public API
curl https://<RENDER_BACKEND_URL>/api/v1/profile
# Expected: 404 with {"error":{"code":"NOT_FOUND","message":"Profile not found."}} (if no profile exists yet)
```

To test the full flow:
1. Open `https://<VERCEL_PRODUCTION_URL>` — public portfolio should load
2. Navigate to `https://<VERCEL_PRODUCTION_URL>/admin/login`
3. Log in with admin credentials
4. Verify admin dashboard loads

---

## 5. How the Frontend Handles

| Concern | Implementation |
|---|---|
| **API base URL** | `VITE_API_URL` env var (includes `/api/v1`), injected at build time |
| **Missing env var** | Fail-fast error thrown on module load: `"VITE_API_URL is not set"` |
| **Auth token** | Stored in `sessionStorage` (key: `portfolio_admin_token`) |
| **Token expiry** | Backend returns 401 → `handleAuthError()` calls `logout()` → redirects to `/admin/login` |
| **SPA routing** | React Router + Vercel rewrites to `index.html` |
| **Code splitting** | All admin pages + project detail + 404 are lazy-loaded |
| **File upload UX** | ImageUploadField and ResumeUploadField are commit-on-submit (staged upload pattern) |
| **Data fetching** | All fetch effects use `AbortController` for cleanup |
| **Form validation** | Client-side validation before API calls |
| **Error display** | API errors shown inline, generic 500 fallback |

---

## 6. Free Tier Considerations (Vercel)

- Vercel Hobby (free) plan: 100GB bandwidth/month, 10s serverless function timeout.
- This app is entirely static (client-side rendered SPA) — no serverless functions are used.
- No cold start issues — Vercel serves static files from edge.
- Bandwidth usage is negligible for a portfolio site.

---

## 7. Architecture

```
Vercel Edge Network
  → static files (index.html, JS, CSS, images)
    → React SPA (client-side rendering)
      → BrowserRouter (React Router)
        → Public routes: /, /projects/:slug
        → Admin routes: /admin/* (ProtectedRoute + AuthProvider)
      → fetch(VITE_API_URL + "/api/v1/...")
        → HTTPS to Render backend
```

---

## 8. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Blank page / crash on load | `VITE_API_URL` not set | Add env var in Vercel, redeploy |
| 404 on `/admin/login` | Missing `vercel.json` rewrite | Ensure `vercel.json` is committed and deployed |
| API calls fail with CORS error | Backend `CORS_ORIGIN` doesn't include Vercel URL | Add Vercel URL to backend's `CORS_ORIGIN` env var, redeploy backend |
| `VITE_API_URL` changes not taking effect | Stale build cache | Trigger a new deploy in Vercel (Settings → Deployments → redeploy) |
| Admin login loop | Token expired or not stored | Token expires after 1 hour; re-login required |
| Images not loading | Cloudinary URLs in DB but images deleted | Check Cloudinary account status |
