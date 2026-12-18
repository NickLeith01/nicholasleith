# Nicholas Leith — studio gallery

Artist site (Inter, 1700×960 design language) with originals, prints, cart, and Stripe-ready checkout stub.

## Develop

```bash
npm install
npm run dev
```

## Deploy (Vercel)

1. Push this repo to GitHub and import the project in Vercel (Hobby is fine).
2. Add a Postgres database (Vercel Storage → Neon, or Neon directly) and set `DATABASE_URL` (+ `DATABASE_URL_UNPOOLED` if Neon shows one).
3. Set the env vars listed in `env.example` (same Stripe / Zoho values as today; `SITE_URL=https://nicholasleith.com`).
4. Attach custom domain `nicholasleith.com` / `www` in Vercel → Domains, then update Cloudflare DNS as Vercel shows.
5. Point the Stripe webhook to `https://nicholasleith.com/api/webhooks/stripe` (same events as now).

`npm run build` runs DB migrations automatically when `DATABASE_URL` is set.

## Content

Edit products in `src/data/catalog.ts`. Replace images / hero video in `public/art/`.

## Routes

- `/` home (sticky section headers)
- `/originals`, `/originals/[slug]`
- `/prints`, `/prints/[slug]`
- `/cart`, `/checkout`
- `/video`, `/about`
