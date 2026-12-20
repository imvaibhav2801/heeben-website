# Heeben Vercel + Render API connection

The browser app uses same-origin `/api/*` requests. The Vercel catch-all function at
`api/[...path].js` forwards those requests to the Python backend on Render and
preserves the HttpOnly session cookie. This keeps login, signup and authenticated
booking requests on the same site without browser CORS configuration.

## Required Vercel setting

1. Deploy this repository to Vercel.
2. Deploy the Python backend on Render using the included `render.yaml`.
3. In Vercel → Project → Settings → Environment Variables, add:
   - Name: `HEEBEN_API_URL`
   - Value: the exact Render service origin, e.g. `https://your-service.onrender.com`
   - Do not add a trailing slash.
   - Enable Production, Preview and Development as needed.
4. Save and redeploy the Vercel project so the function receives the variable.
5. Open `https://YOUR-HEEBEN-DOMAIN/api/me`. Logged out, it should return
   `{"user":null}`. A 503 means the environment variable is missing; a 502 means
   Vercel cannot reach the Render backend.
6. Test both account types with separate email addresses, then test garage
   creation and a customer booking.

## Persistent data

Keep `HEEBEN_DEMO=0` and `HEEBEN_DB=/data/heeben.db` on Render. The SQLite
database must remain on the persistent disk mounted at `/data`; an ephemeral
filesystem can erase customer accounts and bookings after a restart or deploy.
Do not enable demo mode on the public production service.

The Render service must be live and its `/healthz` endpoint must return `ok`.
Use the exact Render URL from the service dashboard rather than guessing it.
