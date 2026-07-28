import Link from "next/link";
import { Cell, Table } from "@/components/table";
import {
  Avatar,
  Card,
  PageHeader,
  StandingBadge,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { VolumeChart } from "@/components/volume-chart";
import { getOverview } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const overview = await getOverview();

  return (
    <>
      <PageHeader
        title="Overview"
        description="Membership health and payment activity at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active members"
          value={overview.activeMembers.toLocaleString("en-US")}
          hint={`${overview.newMembers30d} joined in the last 30 days`}
        />
        <StatCard
          label="Collected"
          value={formatCurrency(overview.collected30d, overview.currency)}
          hint="Last 30 days"
        />
        <StatCard
          label="Failed payments"
          value={overview.failedPayments30d.toLocaleString("en-US")}
          hint="Last 30 days"
          tone={overview.failedPayments30d > 0 ? "warning" : undefined}
        />
        <StatCard
          label="Members at risk"
          value={overview.atRiskMembers.toLocaleString("en-US")}
          hint="Repeated failed payments"
          tone={overview.atRiskMembers > 0 ? "danger" : undefined}
        />
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Needs attention
          </h2>
          <Link
            href="/members"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            All members
          </Link>
        </div>
        {overview.needsAttention.length === 0 ? (
          <p className="px-5 pb-5 pt-3 text-sm text-slate-500">
            Every member is in good standing. Nothing to chase up.
          </p>
        ) : (
          <div className="mt-2">
            <Table headers={["Member", "Plan", "Standing", "Last failure", "Member since"]}>
              {overview.needsAttention.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50">
                  <Cell className="font-medium text-slate-900">
                    <span className="flex items-center gap-3">
                      <Avatar name={member.name ?? member.email ?? "?"} />
                      <span>
                        {member.name ?? "—"}
                        <span className="block text-xs font-normal text-slate-400">
                          {member.email}
                        </span>
                      </span>
                    </span>
                  </Cell>
                  <Cell>{member.plan ?? "—"}</Cell>
                  <Cell>
                    <StandingBadge
                      standing={member.standing}
                      failedPayments={member.failedPayments}
                    />
                  </Cell>
                  <Cell className="max-w-xs truncate text-rose-600">
                    {member.lastPayment?.failureMessage ?? "—"}
                  </Cell>
                  <Cell>{formatDate(member.memberSince)}</Cell>
                </tr>
              ))}
            </Table>
          </div>
        )}
      </Card>

      <Card className="mt-6 p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Payments collected
          </h2>
          <span className="text-xs text-slate-400">Last 30 days</span>
        </div>
        <VolumeChart volume={overview.volume} currency={overview.currency} />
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
          <Table headers={["Amount", "Status", "Member", "Description", "Date"]}>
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
