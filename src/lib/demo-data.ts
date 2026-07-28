import type { Member, Overview, Payment, Plan } from "./types";
import { byStandingSeverity, standingForFailures } from "./types";

/** Deterministic pseudo-random generator so demo data is stable across renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86_400_000;
const MONTH = 30 * DAY;

const PLANS = {
  full: {
    name: "Full Membership",
    description: "Unlimited access to all club facilities",
    amount: 8900,
    interval: "month" as string | null,
  },
  family: {
    name: "Family Membership",
    description: "Full access for up to two adults and children",
    amount: 14900,
    interval: "month" as string | null,
  },
  social: {
    name: "Social Membership",
    description: "Clubhouse, events, and dining access",
    amount: 4500,
    interval: "month" as string | null,
  },
  junior: {
    name: "Junior Membership",
    description: "Members under 18, off-peak access",
    amount: 2500,
    interval: "month" as string | null,
  },
  joining: {
    name: "Joining Fee",
    description: "One-time fee for new members",
    amount: 25000,
    interval: null as string | null,
  },
};

type PlanKey = keyof typeof PLANS;

const FAILURE_REASONS = [
  "Your card was declined.",
  "Your card has insufficient funds.",
  "Your card has expired.",
];

/**
 * Simulated membership scenarios, covering the cases the club owner cares
 * about:
 * - long-standing members whose dues are current
 * - brand-new members whose dues are current
 * - members with a single failed payment (one recovered, one outstanding)
 * - members with repeated failed payments (flagged at-risk)
 * - a former member who canceled
 */
type MemberProfile = {
  name: string;
  email: string;
  plan: PlanKey;
  /** How long ago they joined, in ~months. */
  monthsAgo: number;
  /** Staggers each member's billing day so dues don't all land on the same date. */
  dayOffset: number;
  pattern: "clean" | "one_failed_recovered" | "one_failed_open" | "many_failed";
  /** Total failed attempts for the "many_failed" pattern. */
  failures?: number;
  canceled?: boolean;
};

const PROFILES: MemberProfile[] = [
  // Long-standing, dues current.
  { name: "Ada Lovelace", email: "ada.lovelace@example.com", plan: "full", monthsAgo: 28, dayOffset: 3, pattern: "clean" },
  { name: "Donald Knuth", email: "don.knuth@example.com", plan: "family", monthsAgo: 24, dayOffset: 11, pattern: "clean" },
  { name: "Barbara Liskov", email: "barbara.liskov@example.com", plan: "full", monthsAgo: 19, dayOffset: 19, pattern: "clean" },
  // New members, dues current.
  { name: "Grace Hopper", email: "grace.hopper@example.com", plan: "full", monthsAgo: 2, dayOffset: 6, pattern: "clean" },
  { name: "Tim Berners-Lee", email: "tim.bl@example.com", plan: "social", monthsAgo: 0.7, dayOffset: 0, pattern: "clean" },
  // Exactly one failed payment.
  { name: "Alan Turing", email: "alan.turing@example.com", plan: "full", monthsAgo: 14, dayOffset: 14, pattern: "one_failed_recovered" },
  { name: "Katherine Johnson", email: "katherine.j@example.com", plan: "family", monthsAgo: 9, dayOffset: 2, pattern: "one_failed_open" },
  // Repeated failed payments — at risk.
  { name: "Linus Torvalds", email: "linus.t@example.com", plan: "full", monthsAgo: 16, dayOffset: 9, pattern: "many_failed", failures: 3 },
  { name: "Margaret Hamilton", email: "margaret.h@example.com", plan: "social", monthsAgo: 22, dayOffset: 22, pattern: "many_failed", failures: 5 },
  { name: "Radia Perlman", email: "radia.p@example.com", plan: "full", monthsAgo: 6, dayOffset: 5, pattern: "many_failed", failures: 4 },
  // Former member.
  { name: "Edsger Dijkstra", email: "edsger.d@example.com", plan: "social", monthsAgo: 12, dayOffset: 16, pattern: "clean", canceled: true },
];

type Simulation = { members: Member[]; payments: Payment[] };

let cached: { at: number; sim: Simulation } | null = null;

function paymentId(rand: () => number): string {
  return `py_demo_${Math.floor(rand() * 36 ** 8)
    .toString(36)
    .padStart(8, "0")}`;
}

/** Generates the full payment history for one member. */
function historyFor(
  profile: MemberProfile,
  now: number,
  rand: () => number,
): Payment[] {
  const plan = PLANS[profile.plan];
  const joined = now - profile.monthsAgo * MONTH - profile.dayOffset * DAY;
  const dues = `${plan.name} — monthly dues`;
  const payments: Payment[] = [];

  const base = (created: number): Payment => ({
    id: paymentId(rand),
    amount: plan.amount,
    currency: "usd",
    status: "succeeded",
    description: dues,
    customerEmail: profile.email,
    failureMessage: null,
    created: Math.floor(created / 1000),
  });

  payments.push({
    ...base(joined),
    amount: PLANS.joining.amount,
    description: PLANS.joining.name,
  });

  // Monthly dues from the join date; canceled members stopped 2 months ago.
  const monthsBilled = profile.canceled
    ? Math.floor(profile.monthsAgo) - 2
    : Math.floor(profile.monthsAgo);
  for (let k = 0; k <= monthsBilled; k++) {
    const created = joined + k * MONTH;
    if (created > now) break;
    payments.push(base(created));
  }

  const fail = (payment: Payment, reason: string): Payment => ({
    ...payment,
    status: "failed",
    failureMessage: reason,
  });

  if (profile.pattern === "one_failed_open") {
    // The most recent dues payment failed and has not been retried yet.
    const last = payments[payments.length - 1];
    payments[payments.length - 1] = fail(last, FAILURE_REASONS[0]);
  } else if (profile.pattern === "one_failed_recovered") {
    // A dues payment ~2 months ago failed; a retry 3 days later succeeded.
    const idx = payments.length - 3;
    const failed = fail(payments[idx], FAILURE_REASONS[2]);
    payments[idx] = failed;
    payments.splice(idx + 1, 0, {
      ...base(failed.created * 1000 + 3 * DAY),
      description: `${dues} (retry)`,
    });
  } else if (profile.pattern === "many_failed") {
    // The current dues payment failed and every ~weekly retry failed too.
    const attempts = profile.failures ?? 3;
    const reason = FAILURE_REASONS[Math.floor(rand() * FAILURE_REASONS.length)];
    const firstAttempt = now - (attempts - 1) * 7 * DAY - 2 * DAY;
    payments.pop();
    for (let a = 0; a < attempts; a++) {
      payments.push(
        fail(
          {
            ...base(firstAttempt + a * 7 * DAY),
            description: a === 0 ? dues : `${dues} (retry ${a})`,
          },
          reason,
        ),
      );
    }
  }

  return payments;
}

/** One-off charges (guest passes, bookings) to round out recent activity. */
function extrasFor(now: number, rand: () => number): Payment[] {
  const kinds: Array<[string, number]> = [
    ["Guest pass", 1500],
    ["Court booking", 3000],
    ["Personal training session", 6000],
    ["Café credit top-up", 2000],
    ["Pro shop purchase", 2800],
  ];
  const active = PROFILES.filter((p) => !p.canceled);
  return Array.from({ length: 40 }, () => {
    const [description, amount] = kinds[Math.floor(rand() * kinds.length)];
    const failed = rand() < 0.05;
    return {
      id: paymentId(rand),
      amount,
      currency: "usd",
      status: failed ? "failed" : "succeeded",
      description,
      customerEmail: active[Math.floor(rand() * active.length)].email,
      failureMessage: failed ? FAILURE_REASONS[0] : null,
      created: Math.floor((now - rand() * 29 * DAY) / 1000),
    };
  });
}

function simulate(): Simulation {
  const now = Date.now();
  // Regenerate at most hourly so data is stable within a browsing session.
  if (cached && now - cached.at < 3_600_000) return cached.sim;

  const rand = mulberry32(2026);
  const payments: Payment[] = [];
  const members: Member[] = [];

  for (const [i, profile] of PROFILES.entries()) {
    const history = historyFor(profile, now, rand);
    payments.push(...history);

    const plan = PLANS[profile.plan];
    const failedPayments = history.filter((p) => p.status === "failed").length;
    const last = history.reduce((a, b) => (b.created > a.created ? b : a));
    const lastDue = history[history.length - 1];
    const pastDue = !profile.canceled && lastDue.status === "failed";

    members.push({
      id: `cus_demo_${(5000 + i).toString(36)}`,
      name: profile.name,
      email: profile.email,
      plan: plan.name,
      priceAmount: plan.amount,
      currency: "usd",
      interval: plan.interval,
      membershipStatus: profile.canceled
        ? "canceled"
        : pastDue
          ? "past_due"
          : "active",
      memberSince: Math.floor(
        (now - profile.monthsAgo * MONTH - profile.dayOffset * DAY) / 1000,
      ),
      failedPayments,
      lastPayment: {
        amount: last.amount,
        status: last.status,
        created: last.created,
        failureMessage: last.failureMessage,
      },
      standing: standingForFailures(failedPayments),
    });
  }

  payments.push(...extrasFor(now, rand));
  payments.sort((a, b) => b.created - a.created);
  members.sort(byStandingSeverity);

  const sim = { members, payments };
  cached = { at: now, sim };
  return sim;
}

export function demoMembers(): Member[] {
  return simulate().members;
}

export function demoPayments(limit = 50): Payment[] {
  return simulate().payments.slice(0, limit);
}

export function demoPlans(): Plan[] {
  const now = Date.now();
  return Object.entries(PLANS).map(([key, plan], i) => ({
    id: `prod_demo_${key}`,
    name: plan.name,
    description: plan.description,
    active: true,
    priceAmount: plan.amount,
    currency: "usd",
    interval: plan.interval,
    created: Math.floor((now - (900 - i * 30) * DAY) / 1000),
  }));
}

export function demoOverview(): Overview {
  const { members, payments } = simulate();
  const now = Date.now();
  const cutoff = Math.floor((now - 30 * DAY) / 1000);
  const recent = payments.filter((p) => p.created >= cutoff);

  const byDay = new Map<string, number>();
  for (const p of recent) {
    if (p.status !== "succeeded") continue;
    const date = new Date(p.created * 1000).toISOString().slice(0, 10);
    byDay.set(date, (byDay.get(date) ?? 0) + p.amount);
  }
  const volume = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now - (29 - i) * DAY).toISOString().slice(0, 10);
    return { date, amount: byDay.get(date) ?? 0 };
  });

  return {
    activeMembers: members.filter((m) => m.membershipStatus !== "canceled")
      .length,
    newMembers30d: members.filter((m) => m.memberSince >= cutoff).length,
    failedPayments30d: recent.filter((p) => p.status === "failed").length,
    atRiskMembers: members.filter((m) => m.standing === "at_risk").length,
    collected30d: volume.reduce((sum, day) => sum + day.amount, 0),
    currency: "usd",
    volume,
    needsAttention: members.filter((m) => m.standing !== "good"),
    recentPayments: payments.slice(0, 8),
  };
}
