# Heeben backend MVP deployment

This repository contains two ways to serve the website:

- The root HTML/CSS/JS files are the existing static site (currently suitable for Vercel).
- `server.py` is the Python application server. It serves the matching customer/garage web app from `public/` and provides the `/api/*` endpoints used for accounts, garage listings and bookings.

## What works in this backend MVP

- Customer sign-up, login, logout and profile.
- Garage-owner sign-up, login and garage profile creation.
- Garage service and vehicle listings.
- Customer booking requests with date/time slots.
- Garage owners can view requests, accept/reject them, send quotations and mark jobs complete.
- Customers can track/cancel bookings and review completed jobs.
- SQLite database with password hashing, session cookies, validation and basic rate limiting.

Online payments, email/SMS notifications, password reset and an admin verification console are not implemented in this version. The customer pays the garage directly; do not advertise online payments until a payment provider has been integrated and tested.

## Deploy the full application on Render

The included `render.yaml` and `Dockerfile` are configured for Render:

1. Push/merge this branch into the repository's deployment branch.
2. In Render, create a **Blueprint** and select this GitHub repository.
3. Render reads `render.yaml`, builds the Docker image and starts `python3 server.py`.
4. Keep `HEEBEN_DEMO=0`. This prevents demo accounts and sample garages from being created.
5. The service uses `HEEBEN_DB=/data/heeben.db`. Keep the persistent disk mounted at `/data`; without persistent storage, customer accounts and bookings can disappear on redeploy/restart.
6. Wait for the service health check at `/` to pass. Test customer signup, garage-owner signup, garage creation and a booking before inviting real users.
7. For a custom domain, add it under the Render service's **Settings → Custom Domains**, then apply the DNS records Render gives you at your registrar.

The frontend calls relative `/api/*` URLs and uses same-origin HttpOnly session cookies. You can either serve the full application from Render, or keep the frontend on Vercel and use the included `api/[...path].js` serverless proxy. For the Vercel option:
1. Deploy the Python backend on Render and keep its persistent disk mounted at `/data`.
2. In Vercel → Project → Settings → Environment Variables, set `HEEBEN_API_URL` to the Render service origin (for example `https://your-service.onrender.com`, with no trailing slash) for Production, Preview and Development as required.
3. Redeploy Vercel after saving the variable. The Vercel catch-all function forwards `/api/*` requests and the HttpOnly session cookie to Render, then relays the response cookie back to the browser.
4. Verify `https://YOUR-DOMAIN/api/me` returns `{"user":null}` when logged out, then test customer signup/login, garage-owner signup/login, garage creation and a booking.
Do not set the variable to a guessed Render URL: use the exact service URL shown in your Render dashboard.

## Local testing

```bash
HEEBEN_DEMO=0 HEEBEN_DB=./data/heeben.db python3 server.py
```

Open `http://localhost:8000`. Use two separate browser sessions to test the customer and garage-owner journeys. Never commit the live database, credentials or provider secrets.
