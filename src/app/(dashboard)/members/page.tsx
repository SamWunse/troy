import { Cell, Table } from "@/components/table";
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  StandingBadge,
  StatusBadge,
} from "@/components/ui";
import { getMembers } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const members = await getMembers();

  return (
    <>
      <PageHeader
        title="Members"
        description="Every member with their plan, payment standing, and membership status. Members with payment issues are listed first."
      />
      <Card>
        {members.length === 0 ? (
          <EmptyState
            title="No members yet"
            hint="Members will appear here once customers are created in your Stripe account."
          />
        ) : (
          <Table
            headers={[
              "Member",
              "Plan",
              "Standing",
              "Membership",
              "Last payment",
              "Member since",
            ]}
          >
            {members.map((member) => (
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
                <Cell>
                  {member.plan ?? "—"}
                  {member.priceAmount != null ? (
                    <span className="block text-xs text-slate-400">
                      {formatCurrency(member.priceAmount, member.currency)}
                      {member.interval ? ` / ${member.interval}` : ""}
                    </span>
                  ) : null}
                </Cell>
                <Cell>
                  <StandingBadge
                    standing={member.standing}
                    failedPayments={member.failedPayments}
                  />
                </Cell>
                <Cell>
                  <StatusBadge status={member.membershipStatus} />
                </Cell>
                <Cell>
                  {member.lastPayment ? (
                    <span>
                      {formatCurrency(
                        member.lastPayment.amount,
                        member.currency,
                      )}
                      <span
                        className={`block text-xs ${
                          member.lastPayment.status === "failed"
                            ? "text-rose-600"
                            : "text-slate-400"
                        }`}
                      >
                        {member.lastPayment.status === "failed"
                          ? `failed ${formatDate(member.lastPayment.created)}`
                          : formatDate(member.lastPayment.created)}
                      </span>
                    </span>
                  ) : (
                    "—"
                  )}
                </Cell>
                <Cell>{formatDate(member.memberSince)}</Cell>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
