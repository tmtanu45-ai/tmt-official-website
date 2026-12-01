# TMT OFFICIAL — Cloudflare Pages Deployment

## Cloudflare Pages (production frontend)

1. Open Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Select `Sidduhack/tmt-official`.
3. Production branch: `main` (use `cloudflare-fixes` to test this repair branch first).
4. Framework preset: Vite.
5. Root directory: `/`.
6. Build command: `npm run build`.
7. Build output directory: `dist`.
8. Set the build environment variable `NODE_VERSION=22`.
9. Deploy.

### Supabase environment variables

In Pages → Settings → Environment variables, add these for Production and Preview:

- `VITE_SUPABASE_URL` — Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` — Supabase publishable/anon key.

These are browser-visible public values. Never use a Supabase service-role key in a `VITE_*` variable or frontend code. The site can render before Supabase is connected, but database-backed features, login, subscriptions, and admin functions will not work until Supabase is configured.

After adding or changing variables, trigger a new deployment.

## Single-page application routing

The repository includes `public/_redirects` with:

```text
/* /index.html 200
```

This lets React Router handle direct visits and refreshes on nested routes.

## Custom domain

In Cloudflare Pages → your project → Custom domains, add:

- `play.tmtofficial.in` (primary production hostname)
- `tmtofficial.in` (optional redirect/secondary hostname)

Add `play.tmtofficial.in` under Pages → Custom domains. Cloudflare will validate the hostname and create or request the required DNS record in the `tmtofficial.in` zone. If DNS is managed elsewhere, create a CNAME record named `play` pointing to the exact `<project>.pages.dev` hostname shown by your Cloudflare Pages project. Do not guess the Pages target. Wait for the domain status to become Active and confirm HTTPS is enabled.

Keep DNS for the Pages domain managed in Cloudflare. Do not point the domain back to Vercel.

## Supabase backend (when ready)

The Supabase SQL migrations are in `supabase/migrations/`. Apply them in order using the Supabase SQL Editor or Supabase CLI. Deploy the Edge Functions from `supabase/functions/` separately; Cloudflare Pages does not deploy Supabase Edge Functions.

Set server-side secrets in Supabase, not in Cloudflare's frontend build variables:

- `RESEND_API_KEY`
- `ADMIN_NOTIFICATION_EMAIL`
- `SITE_URL`

## Local verification

```bash
npm install
npm run typecheck
npm run build
npm run preview
```

The successful production build creates the `dist/` directory.
