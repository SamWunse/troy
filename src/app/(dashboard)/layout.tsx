import type { Metadata } from "next";
import { Sidebar } from "@/components/sidebar";
import { isDemoMode, isTestKey } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Club Membership Dashboard — Cedar Ridge Club",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mode = isDemoMode ? "demo" : isTestKey ? "test" : "live";
  return (
    <div className="flex min-h-screen">
      <Sidebar mode={mode} />
      <div className="flex min-w-0 flex-1 flex-col">
        {isDemoMode ? (
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-center text-xs text-amber-800">
            Showing demo data — set{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
              STRIPE_SECRET_KEY
            </code>{" "}
            in <code className="font-mono">.env.local</code> to connect your
            Stripe account.
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
