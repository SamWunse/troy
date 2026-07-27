import type {
  Customer,
  DailyVolume,
  Overview,
  Payment,
  Product,
  Subscription,
} from "./types";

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

const people = [
  ["Ada Lovelace", "ada@analytical.dev"],
  ["Grace Hopper", "grace@compiler.io"],
  ["Alan Turing", "alan@enigma.co"],
  ["Katherine Johnson", "katherine@orbital.space"],
  ["Linus Torvalds", "linus@kernel.sh"],
  ["Margaret Hamilton", "margaret@apollo.systems"],
  ["Tim Berners-Lee", "tim@www.example"],
  ["Radia Perlman", "radia@spanning.tree"],
  ["Donald Knuth", "don@taocp.press"],
  ["Barbara Liskov", "barbara@substitution.dev"],
] as const;

const demoProducts: Array<[string, string, number, string | null]> = [
  ["Starter Plan", "For individuals getting started", 900, "month"],
  ["Pro Plan", "For growing teams that need more", 2900, "month"],
  ["Enterprise Plan", "Advanced controls and support", 9900, "month"],
  ["Annual Pro", "Pro plan billed yearly", 29000, "year"],
  ["Setup Fee", "One-time onboarding service", 15000, null],
  ["Usage Credits", "Prepaid metered usage credits", 5000, null],
];

const paymentStatuses = [
  "succeeded",
  "succeeded",
  "succeeded",
  "succeeded",
  "succeeded",
  "succeeded",
  "processing",
  "requires_payment_method",
  "canceled",
];

const subscriptionStatuses = [
  "active",
  "active",
  "active",
  "trialing",
  "past_due",
  "canceled",
];

export function demoPayments(count = 25): Payment[] {
  const rand = mulberry32(42);
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const [, email] = people[Math.floor(rand() * people.length)];
    const [name, , amount] =
      demoProducts[Math.floor(rand() * demoProducts.length)];
    return {
      id: `pi_demo_${(1000 + i).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
      amount,
      currency: "usd",
      status: paymentStatuses[Math.floor(rand() * paymentStatuses.length)],
      description: `Subscription — ${name}`,
      customerEmail: email,
      created: Math.floor((now - rand() * 30 * DAY) / 1000),
    };
  }).sort((a, b) => b.created - a.created);
}

export function demoCustomers(): Customer[] {
  const rand = mulberry32(7);
  const now = Date.now();
  return people
    .map(([name, email], i) => ({
      id: `cus_demo_${(2000 + i).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
      name,
      email,
      created: Math.floor((now - rand() * 400 * DAY) / 1000),
      currency: "usd",
      delinquent: rand() < 0.1,
    }))
    .sort((a, b) => b.created - a.created);
}

export function demoSubscriptions(): Subscription[] {
  const rand = mulberry32(11);
  const now = Date.now();
  return Array.from({ length: 9 }, (_, i) => {
    const [, email] = people[i % people.length];
    const recurring = demoProducts.filter(([, , , interval]) => interval);
    const [, , amount, interval] =
      recurring[Math.floor(rand() * recurring.length)];
    return {
      id: `sub_demo_${(3000 + i).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
      status:
        subscriptionStatuses[Math.floor(rand() * subscriptionStatuses.length)],
      customerEmail: email,
      priceAmount: amount,
      currency: "usd",
      interval,
      currentPeriodEnd: Math.floor((now + rand() * 30 * DAY) / 1000),
      created: Math.floor((now - rand() * 300 * DAY) / 1000),
    };
  }).sort((a, b) => b.created - a.created);
}

export function demoProductList(): Product[] {
  const rand = mulberry32(23);
  const now = Date.now();
  return demoProducts.map(([name, description, amount, interval], i) => ({
    id: `prod_demo_${(4000 + i).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
    name,
    description,
    active: i !== demoProducts.length - 1,
    priceAmount: amount,
    currency: "usd",
    interval,
    created: Math.floor((now - (500 - i * 30) * DAY) / 1000),
  }));
}

export function demoOverview(): Overview {
  const rand = mulberry32(99);
  const now = new Date();
  const volume: DailyVolume[] = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now.getTime() - (29 - i) * DAY);
    // Gentle upward trend with weekly seasonality.
    const weekday = d.getUTCDay();
    const weekendDip = weekday === 0 || weekday === 6 ? 0.55 : 1;
    const trend = 60_000 + i * 2_400;
    return {
      date: d.toISOString().slice(0, 10),
      amount: Math.round((trend + rand() * 45_000) * weekendDip),
    };
  });
  const grossVolume30d = volume.reduce((sum, day) => sum + day.amount, 0);
  return {
    balance: { available: 1_284_550, pending: 96_420, currency: "usd" },
    volume,
    grossVolume30d,
    paymentCount30d: 342,
    recentPayments: demoPayments(8),
  };
}
