import Link from "next/link";
import { Cell, Table } from "@/components/table";
import { Card, PageHeader, StatCard, StatusBadge } from "@/components/ui";
import { VolumeChart } from "@/components/volume-chart";
import { getOverview } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const overview = await getOverview();
  const { balance } = overview;

  return (
    <>
      <PageHeader
        title="Overview"
        description="A snapshot of your Stripe account activity."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Available balance"
          value={formatCurrency(balance.available, balance.currency)}
          hint="Funds ready to pay out"
        />
        <StatCard
          label="Pending balance"
          value={formatCurrency(balance.pending, balance.currency)}
          hint="Settling to your balance"
        />
        <StatCard
          label="Gross volume"
          value={formatCurrency(overview.grossVolume30d, balance.currency)}
          hint="Last 30 days"
        />
        <StatCard
          label="Successful payments"
          value={overview.paymentCount30d.toLocaleString("en-US")}
          hint="Last 30 days"
        />
      </div>

      <Card className="mt-6 p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Gross volume
          </h2>
          <span className="text-xs text-slate-400">Last 30 days</span>
        </div>
        <VolumeChart volume={overview.volume} currency={balance.currency} />
      </Card>

      <Card className="mt-6">
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent payments
          </h2>
          <Link
            href="/payments"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all
          </Link>
        </div>
        <div className="mt-2">
          <Table headers={["Amount", "Status", "Customer", "Description", "Date"]}>
            {overview.recentPayments.map((payment) => (
              <tr key={payment.id} className="hover:bg-slate-50">
                <Cell className="font-medium text-slate-900">
                  {formatCurrency(payment.amount, payment.currency)}
                </Cell>
                <Cell>
                  <StatusBadge status={payment.status} />
                </Cell>
                <Cell>{payment.customerEmail ?? "—"}</Cell>
                <Cell className="max-w-xs truncate">
                  {payment.description ?? "—"}
                </Cell>
                <Cell>{formatDate(payment.created)}</Cell>
              </tr>
            ))}
          </Table>
        </div>
      </Card>
    </>
  );
}
