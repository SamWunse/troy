export type Payment = {
  id: string;
  amount: number;
  currency: string;
  /** "succeeded" | "pending" | "failed" */
  status: string;
  description: string | null;
  customerEmail: string | null;
  failureMessage: string | null;
  created: number;
};

/**
 * Account-health flag derived from recent payment history:
 * - good: no failed payments
 * - attention: exactly one failed payment
 * - at_risk: repeated (2+) failed payments
 */
export type Standing = "good" | "attention" | "at_risk";

export type Member = {
  id: string;
  name: string | null;
  email: string | null;
  plan: string | null;
  priceAmount: number | null;
  currency: string;
  interval: string | null;
  /** Subscription status: active, past_due, canceled, none, ... */
  membershipStatus: string;
  memberSince: number;
  /** Failed payment count in the recent history window. */
  failedPayments: number;
  lastPayment: {
    amount: number;
    status: string;
    created: number;
    failureMessage: string | null;
  } | null;
  standing: Standing;
};

export type Plan = {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  priceAmount: number | null;
  currency: string | null;
  interval: string | null;
  created: number;
};

export type DailyVolume = {
  /** ISO date, e.g. "2026-07-27" */
  date: string;
  amount: number;
};

export type Overview = {
  activeMembers: number;
  newMembers30d: number;
  failedPayments30d: number;
  atRiskMembers: number;
  collected30d: number;
  currency: string;
  /** Collected (succeeded) payment volume per day, last 30 days. */
  volume: DailyVolume[];
  /** Members with payment issues, most severe first. */
  needsAttention: Member[];
  recentPayments: Payment[];
};

export function standingForFailures(failedPayments: number): Standing {
  if (failedPayments === 0) return "good";
  if (failedPayments === 1) return "attention";
  return "at_risk";
}

const STANDING_RANK: Record<Standing, number> = {
  at_risk: 0,
  attention: 1,
  good: 2,
};

/** Sorts members so payment issues surface first. */
export function byStandingSeverity(a: Member, b: Member): number {
  return (
    STANDING_RANK[a.standing] - STANDING_RANK[b.standing] ||
    b.failedPayments - a.failedPayments ||
    b.memberSince - a.memberSince
  );
}
