import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;

/**
 * When no STRIPE_SECRET_KEY is configured the app runs in demo mode,
 * serving realistic sample data so the UI is fully browsable.
 */
export const isDemoMode = !secretKey;

export const isTestKey = secretKey?.startsWith("sk_test_") ?? false;

export const stripe = secretKey
  ? new Stripe(secretKey, { appInfo: { name: "stripe-dashboard" } })
  : null;
