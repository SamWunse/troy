<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

This repository is a **Stripe Dashboard** — a read-only Next.js (App Router) + TypeScript + Tailwind web app. All Stripe calls happen server-side in React Server Components; there are no API routes or client-side keys. Package manager is **npm** (`package-lock.json`). Node 22 is available.

- Standard scripts live in `package.json`: `npm run dev` (dev server on port 3000), `npm run build`, `npm start`, `npm run lint`. See `README.md` for full docs.
- **Demo mode:** With no `STRIPE_SECRET_KEY` set, the app runs against built-in demo data (`src/lib/demo-data.ts`) and is fully explorable — no secret is required to run or test the UI. Copy `.env.example` to `.env.local` and set `STRIPE_SECRET_KEY` only when connecting a real Stripe account.
- Pages are rendered with `force-dynamic`, so route responses are server-rendered on each request; the app has no long-lived state to reset between tests.
- Verified working: `npm install`, `npm run lint` (clean), `npm run build` (succeeds), and `npm run dev` (all routes `/`, `/payments`, `/customers`, `/subscriptions`, `/products` return HTTP 200 with demo data).
