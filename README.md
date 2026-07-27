# Stripe Dashboard

A clean, read-only front end for your Stripe account, built with Next.js (App Router), TypeScript, and Tailwind CSS. It talks to the Stripe API entirely server-side — your secret key never reaches the browser.

## Pages

- **Overview** — available and pending balance, 30-day gross volume with a daily chart, successful payment count, and recent payments.
- **Payments** — the latest payment intents with amount, status, customer, and description.
- **Customers** — customers with email, currency, and delinquency status.
- **Subscriptions** — subscriptions across all statuses with price, interval, and renewal date.
- **Products** — your catalog with default pricing and active/archived status.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without any configuration the app runs in **demo mode** with realistic sample data, so you can explore the UI immediately.

## Connecting your Stripe account

1. Copy the example env file:

   ```bash
   cp .env.example .env.local
   ```

2. Set `STRIPE_SECRET_KEY` to a key from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys) (Developers → API keys). A [restricted key](https://docs.stripe.com/keys#create-restricted-api-keys) with read-only access to Balance, Charges, PaymentIntents, Customers, Subscriptions, and Products is recommended since the app only reads data.

3. Restart the dev server. The sidebar badge shows whether you're connected in **test** or **live** mode.

## Notes

- All Stripe calls happen in React Server Components; no API routes or client-side keys.
- Pages are rendered dynamically (`force-dynamic`) so you always see fresh data.
- The volume chart aggregates succeeded charges from the last 30 days (capped at 1,000 charges for fast rendering on large accounts).

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm start`     | Serve the production app |
| `npm run lint`  | Run ESLint               |
