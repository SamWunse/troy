import type Stripe from "stripe";
import {
  demoCustomers,
  demoOverview,
  demoPayments,
  demoProductList,
  demoSubscriptions,
} from "./demo-data";
import { isDemoMode, stripe } from "./stripe";
import type {
  Customer,
  DailyVolume,
  Overview,
  Payment,
  Product,
  Subscription,
} from "./types";

const DAY_SECONDS = 86_400;

function customerEmail(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null,
): string | null {
  if (!customer || typeof customer === "string" || customer.deleted) {
    return null;
  }
  return customer.email;
}

function toPayment(pi: Stripe.PaymentIntent): Payment {
  return {
    id: pi.id,
    amount: pi.amount,
    currency: pi.currency,
    status: pi.status,
    description: pi.description,
    customerEmail: pi.receipt_email ?? customerEmail(pi.customer),
    created: pi.created,
  };
}

export async function getPayments(limit = 25): Promise<Payment[]> {
  if (isDemoMode) return demoPayments(limit);
  const res = await stripe!.paymentIntents.list({
    limit,
    expand: ["data.customer"],
  });
  return res.data.map(toPayment);
}

export async function getCustomers(limit = 25): Promise<Customer[]> {
  if (isDemoMode) return demoCustomers();
  const res = await stripe!.customers.list({ limit });
  return res.data.map((c) => ({
    id: c.id,
    name: c.name ?? null,
    email: c.email,
    created: c.created,
    currency: c.currency ?? null,
    delinquent: c.delinquent ?? false,
  }));
}

export async function getSubscriptions(limit = 25): Promise<Subscription[]> {
  if (isDemoMode) return demoSubscriptions();
  const res = await stripe!.subscriptions.list({
    limit,
    status: "all",
    expand: ["data.customer"],
  });
  return res.data.map((sub) => {
    const item = sub.items.data[0];
    const price = item?.price;
    return {
      id: sub.id,
      status: sub.status,
      customerEmail: customerEmail(sub.customer),
      priceAmount: price?.unit_amount ?? null,
      currency: sub.currency,
      interval: price?.recurring?.interval ?? null,
      currentPeriodEnd: item?.current_period_end ?? null,
      created: sub.created,
    };
  });
}

export async function getProducts(limit = 25): Promise<Product[]> {
  if (isDemoMode) return demoProductList();
  const res = await stripe!.products.list({
    limit,
    expand: ["data.default_price"],
  });
  return res.data.map((product) => {
    const price =
      product.default_price && typeof product.default_price !== "string"
        ? product.default_price
        : null;
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      active: product.active,
      priceAmount: price?.unit_amount ?? null,
      currency: price?.currency ?? null,
      interval: price?.recurring?.interval ?? null,
      created: product.created,
    };
  });
}

export async function getOverview(): Promise<Overview> {
  if (isDemoMode) return demoOverview();

  const since = Math.floor(Date.now() / 1000) - 30 * DAY_SECONDS;
  const [balance, recent] = await Promise.all([
    stripe!.balance.retrieve(),
    getPayments(8),
  ]);

  // Aggregate succeeded charges by day for the volume chart. Pagination is
  // capped so very large accounts still render quickly.
  const byDay = new Map<string, number>();
  let paymentCount = 0;
  let fetched = 0;
  for await (const charge of stripe!.charges.list({
    created: { gte: since },
    limit: 100,
  })) {
    if (++fetched > 1000) break;
    if (charge.status !== "succeeded") continue;
    paymentCount += 1;
    const date = new Date(charge.created * 1000).toISOString().slice(0, 10);
    byDay.set(date, (byDay.get(date) ?? 0) + charge.amount);
  }

  const volume: DailyVolume[] = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * DAY_SECONDS * 1000)
      .toISOString()
      .slice(0, 10);
    return { date, amount: byDay.get(date) ?? 0 };
  });

  const primaryCurrency =
    balance.available[0]?.currency ?? balance.pending[0]?.currency ?? "usd";
  const sum = (funds: Stripe.Balance.Available[]) =>
    funds
      .filter((f) => f.currency === primaryCurrency)
      .reduce((total, f) => total + f.amount, 0);

  return {
    balance: {
      available: sum(balance.available),
      pending: sum(balance.pending),
      currency: primaryCurrency,
    },
    volume,
    grossVolume30d: volume.reduce((total, day) => total + day.amount, 0),
    paymentCount30d: paymentCount,
    recentPayments: recent,
  };
}
