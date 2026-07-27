export type Payment = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  customerEmail: string | null;
  created: number;
};

export type Customer = {
  id: string;
  name: string | null;
  email: string | null;
  created: number;
  currency: string | null;
  delinquent: boolean;
};

export type Subscription = {
  id: string;
  status: string;
  customerEmail: string | null;
  priceAmount: number | null;
  currency: string;
  interval: string | null;
  currentPeriodEnd: number | null;
  created: number;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  priceAmount: number | null;
  currency: string | null;
  interval: string | null;
  created: number;
};

export type BalanceSummary = {
  available: number;
  pending: number;
  currency: string;
};

export type DailyVolume = {
  /** ISO date, e.g. "2026-07-27" */
  date: string;
  amount: number;
};

export type Overview = {
  balance: BalanceSummary;
  /** Gross volume of succeeded charges over the last 30 days. */
  volume: DailyVolume[];
  grossVolume30d: number;
  paymentCount30d: number;
  recentPayments: Payment[];
};
