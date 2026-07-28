# Club Membership Dashboard

A read-only dashboard for a club owner to monitor membership status through their Stripe account, built with Next.js (App Router), TypeScript, and Tailwind CSS. It talks to the Stripe API entirely server-side — your secret key never reaches the browser.

Its core job is surfacing what most billing systems bury: **which payments failed, why, and which members have repeated failures** that put their membership at risk.

## Pages

- **Overview** — active member count, money collected, failed payment count, and at-risk members, with a **Needs attention** list of every member who has payment issues (most severe first), a 30-day collections chart, and recent payments.
- **Members** — the full roster with plan, payment standing, membership status, and last payment. Members with failed payments sort to the top. Standing is flagged as:
  - **Good standing** — no failed payments in the recent history window
  - **1 failed payment** — a single failure (may already be recovered by a retry)
  - **At risk** — repeated (2+) failed payments
- **Payments** — recent payments with failed rows highlighted and the failure reason shown (card declined, insufficient funds, expired card).
- **Plans** — membership plans and one-time fees.

## Demo mode

Without any configuration the app runs in **demo mode**, simulating a realistic membership scenario:

- long-standing members (19–28 months) whose dues are current
- brand-new members whose dues are current
- one member with a single failed payment that a retry recovered
- one member whose latest dues payment failed and is still outstanding
- three at-risk members with 3, 4, and 5 repeated failed payments
- a former member who canceled, plus one-off charges (guest passes, bookings)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Connecting your Stripe account

1. Copy the example env file:

   ```bash
   cp .env.example .env.local
   ```

2. Set `STRIPE_SECRET_KEY` to a key from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys) (Developers → API keys). A [restricted key](https://docs.stripe.com/keys#create-restricted-api-keys) with read-only access to Charges, Customers, Subscriptions, and Products is recommended since the app only reads data.

3. Restart the dev server. The sidebar badge shows whether you're connected in **test** or **live** mode.

When connected, members are built from your Stripe customers joined with their subscriptions (plan and status) and the last 90 days of charges (capped at 500) to count failed payments and derive each member's standing.

## Notes

- All Stripe calls happen in React Server Components; no API routes or client-side keys.
- Pages are rendered dynamically (`force-dynamic`) so you always see fresh data.

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm start`     | Serve the production app |
| `npm run lint`  | Run ESLint               |
