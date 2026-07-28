import type { Metadata } from "next";
import { JoinForm } from "./join-form";

export const metadata: Metadata = {
  title: "Join — Cedar Ridge Club",
  description: "Create your Cedar Ridge Club account",
};

export default function JoinPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-indigo-100/80 to-transparent"
      />
      <div className="relative mx-auto flex min-h-screen w-full max-w-lg flex-col px-4 py-10 sm:py-14">
        <header className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-200">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
              <path d="M13.5 2.25l-9 10.5h6l-1.5 9 9-10.5h-6l1.5-9z" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
            Join Cedar Ridge Club
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create your account in a minute. Payment is set up securely with
            Stripe.
          </p>
        </header>
        <JoinForm />
        <p className="mt-8 text-center text-xs text-slate-400">
          Cedar Ridge Club · 12 Ridgeway Lane · hello@cedarridge.club
        </p>
      </div>
    </div>
  );
}
