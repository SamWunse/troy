"use client";

import { useActionState, useState } from "react";
import { createSignup, type SignupState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required = true,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {!required && (
          <span className="ml-1 font-normal text-slate-400">optional</span>
        )}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        className={inputClass}
      />
    </label>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
      {children}
    </h2>
  );
}

const initialState: SignupState = { status: "idle" };

export function JoinForm() {
  const [state, formAction, pending] = useActionState(
    createSignup,
    initialState,
  );
  const [isGuardian, setIsGuardian] = useState(false);

  if (state.status === "success") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-6 w-6 text-emerald-600"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Welcome to Cedar Ridge Club
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Your account has been created
          {state.demo ? " (demo mode — no Stripe call was made)" : ""}.
          We&#8217;ve emailed you a link to complete your payment setup.
        </p>
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-500">
          {state.customerId}
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <section className="space-y-4">
        <SectionTitle>Student details</SectionTitle>
        <Field label="Full name" name="studentName" placeholder="Jamie Carter" autoComplete="name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date of birth" name="dob" type="date" autoComplete="bday" />
          <Field label="Email" name="email" type="email" placeholder="jamie@example.com" autoComplete="email" />
        </div>
        <Field label="Address" name="line1" placeholder="Street address" autoComplete="address-line1" />
        <Field label="Address line 2" name="line2" placeholder="Apartment, unit (optional)" required={false} autoComplete="address-line2" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City" name="city" autoComplete="address-level2" />
          <Field label="Postal code" name="postalCode" autoComplete="postal-code" />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">
            Choose a product
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="cursor-pointer rounded-xl border border-slate-200 p-4 transition-colors has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50/50 has-[:checked]:ring-1 has-[:checked]:ring-indigo-600">
              <input type="radio" name="product" value="session" required className="sr-only" />
              <span className="block text-sm font-semibold text-slate-900">
                One-time session
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Single visit, no commitment
              </span>
              <span className="mt-3 block text-lg font-semibold text-slate-900">
                $30
              </span>
            </label>
            <label className="cursor-pointer rounded-xl border border-slate-200 p-4 transition-colors has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50/50 has-[:checked]:ring-1 has-[:checked]:ring-indigo-600">
              <input type="radio" name="product" value="membership" defaultChecked className="sr-only" />
              <span className="block text-sm font-semibold text-slate-900">
                Ongoing membership
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Unlimited access, cancel anytime
              </span>
              <span className="mt-3 block text-lg font-semibold text-slate-900">
                $89
                <span className="text-xs font-normal text-slate-400"> /month</span>
              </span>
            </label>
          </div>
        </fieldset>
      </section>

      <section className="space-y-4">
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition-colors has-[:checked]:border-indigo-300 has-[:checked]:bg-indigo-50/40">
          <input
            type="checkbox"
            name="isGuardian"
            checked={isGuardian}
            onChange={(e) => setIsGuardian(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 accent-indigo-600"
          />
          <span>
            <span className="block text-sm font-medium text-slate-900">
              I&#8217;m a parent or guardian
            </span>
            <span className="block text-xs text-slate-500">
              Signing up on behalf of the student — billing goes to you
            </span>
          </span>
        </label>

        {isGuardian && (
          <div className="space-y-4 rounded-xl bg-slate-50 p-4">
            <SectionTitle>Guardian details</SectionTitle>
            <Field label="Full name" name="guardianName" placeholder="Alex Carter" autoComplete="name" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" name="guardianEmail" type="email" placeholder="alex@example.com" autoComplete="email" />
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Relationship
                </span>
                <select name="guardianRelationship" className={inputClass} defaultValue="Parent">
                  <option>Parent</option>
                  <option>Guardian</option>
                  <option>Other</option>
                </select>
              </label>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <SectionTitle>Payment method</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-medium text-slate-700 transition-colors has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50/50 has-[:checked]:text-indigo-700 has-[:checked]:ring-1 has-[:checked]:ring-indigo-600">
            <input type="radio" name="paymentMethod" value="card" defaultChecked className="sr-only" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M3.75 5.25h16.5a1.5 1.5 0 011.5 1.5v10.5a1.5 1.5 0 01-1.5 1.5H3.75a1.5 1.5 0 01-1.5-1.5V6.75a1.5 1.5 0 011.5-1.5z" />
            </svg>
            Card
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-medium text-slate-700 transition-colors has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50/50 has-[:checked]:text-indigo-700 has-[:checked]:ring-1 has-[:checked]:ring-indigo-600">
            <input type="radio" name="paymentMethod" value="direct_debit" className="sr-only" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6M4.5 10.5v9.75h15V10.5" />
            </svg>
            Direct debit
          </label>
        </div>
        <p className="text-xs text-slate-400">
          You&#8217;ll add your payment details on the next step via
          Stripe&#8217;s secure checkout.
        </p>
      </section>

      {state.status === "error" && (
        <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Creating your account…" : "Create account & continue"}
      </button>
    </form>
  );
}
