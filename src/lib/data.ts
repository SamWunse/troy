import type Stripe from "stripe";
import {
  demoMembers,
  demoOverview,
  demoPayments,
  demoPlans,
} from "./demo-data";
import { isDemoMode, stripe } from "./stripe";
import type { DailyVolume, Member, Overview, Payment, Plan } from "./types";
import { byStandingSeverity, standingForFailures } from "./types";

const DAY_SECONDS = 86_400;
/** How far back to look when counting failed payments per member. */
const HISTORY_DAYS = 90;
const MAX_CHARGES = 500;

function toPayment(charge: Stripe.Charge): Payment {
  return {
    id: charge.id,
    amount: charge.amount,
    currency: charge.currency,
    status: charge.status,
    description: charge.description,
    customerEmail: charge.billing_details?.email ?? charge.receipt_email,
    failureMessage: charge.failure_message,
    created: charge.created,
  };
}

export async function getPayments(limit = 50): Promise<Payment[]> {
  if (isDemoMode) return demoPayments(limit);
  const res = await stripe!.charges.list({ limit });
  return res.data.map(toPayment);
}

export async function getPlans(limit = 25): Promise<Plan[]> {
  if (isDemoMode) return demoPlans();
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

async function recentCharges(): Promise<Stripe.Charge[]> {
  const since = Math.floor(Date.now() / 1000) - HISTORY_DAYS * DAY_SECONDS;
  const charges: Stripe.Charge[] = [];
  for await (const charge of stripe!.charges.list({
    created: { gte: since },
    limit: 100,
  })) {
    charges.push(charge);
    if (charges.length >= MAX_CHARGES) break;
  }
  return charges;
}

/**
 * Builds the member roster from Stripe: customers joined with their
 * subscription (plan, status) and recent charge history (failed payment
 * count, last payment).
 */
export async function getMembers(): Promise<Member[]> {
  if (isDemoMode) return demoMembers();

  const [customers, subscriptions, products, charges] = await Promise.all([
    stripe!.customers.list({ limit: 100 }),
    stripe!.subscriptions.list({ status: "all", limit: 100 }),
    stripe!.products.list({ limit: 100 }),
    recentCharges(),
  ]);

  const productNames = new Map(products.data.map((p) => [p.id, p.name]));

  const subByCustomer = new Map<string, Stripe.Subscription>();
  for (const sub of subscriptions.data) {
    const customerId =
      typeof sub.customer === "string" ? sub.customer : sub.customer.id;
    const existing = subByCustomer.get(customerId);
    // Prefer the most billable subscription per customer.
    if (!existing || (existing.status === "canceled" && sub.status !== "canceled")) {
      subByCustomer.set(customerId, sub);
    }
  }

  const chargesByCustomer = new Map<string, Stripe.Charge[]>();
  for (const charge of charges) {
    const customerId =
      typeof charge.customer === "string"
        ? charge.customer
        : charge.customer?.id;
    if (!customerId) continue;
    const list = chargesByCustomer.get(customerId) ?? [];
    list.push(charge);
    chargesByCustomer.set(customerId, list);
  }

  const members = customers.data.map((customer): Member => {
    const sub = subByCustomer.get(customer.id);
    const price = sub?.items.data[0]?.price;
    const productId =
      typeof price?.product === "string" ? price.product : price?.product?.id;
    const history = chargesByCustomer.get(customer.id) ?? [];
    const failedPayments = history.filter((c) => c.status === "failed").length;
    const last = history.reduce<Stripe.Charge | null>(
      (a, b) => (!a || b.created > a.created ? b : a),
      null,
    );

    return {
      id: customer.id,
      name: customer.name ?? null,
      email: customer.email,
      plan: (productId && productNames.get(productId)) || price?.nickname || null,
      priceAmount: price?.unit_amount ?? null,
      currency: price?.currency ?? customer.currency ?? "usd",
      interval: price?.recurring?.interval ?? null,
      membershipStatus: sub?.status ?? "none",
      memberSince: customer.created,
      failedPayments,
      lastPayment: last
        ? {
            amount: last.amount,
            status: last.status,
            created: last.created,
            failureMessage: last.failure_message,
          }
        : null,
      standing: standingForFailures(failedPayments),
    };
  });

  return members.sort(byStandingSeverity);
}

export async function getOverview(): Promise<Overview> {
  if (isDemoMode) return demoOverview();

  const [members, charges] = await Promise.all([getMembers(), recentCharges()]);

  const cutoff = Math.floor(Date.now() / 1000) - 30 * DAY_SECONDS;
  const recent = charges.filter((c) => c.created >= cutoff);

  const byDay = new Map<string, number>();
  for (const charge of recent) {
    if (charge.status !== "succeeded") continue;
    const date = new Date(charge.created * 1000).toISOString().slice(0, 10);
    byDay.set(date, (byDay.get(date) ?? 0) + charge.amount);
  }
  const volume: DailyVolume[] = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * DAY_SECONDS * 1000)
      .toISOString()
      .slice(0, 10);
    return { date, amount: byDay.get(date) ?? 0 };
  });

  const currency = recent[0]?.currency ?? "usd";

  return {
    activeMembers: members.filter(
      (m) => m.membershipStatus !== "canceled" && m.membershipStatus !== "none",
    ).length,
    newMembers30d: members.filter((m) => m.memberSince >= cutoff).length,
    failedPayments30d: recent.filter((c) => c.status === "failed").length,
    atRiskMembers: members.filter((m) => m.standing === "at_risk").length,
    collected30d: volume.reduce((sum, day) => sum + day.amount, 0),
    currency,
    volume,
    needsAttention: members.filter((m) => m.standing !== "good"),
    recentPayments: recent.slice(0, 8).map(toPayment),
  };
}
