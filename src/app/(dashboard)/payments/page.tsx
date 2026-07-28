import { Cell, Table } from "@/components/table";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getPayments } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const payments = await getPayments(60);
  const failedCount = payments.filter((p) => p.status === "failed").length;

  return (
    <>
      <PageHeader
        title="Payments"
        description={
          failedCount > 0
            ? `Recent payments, including ${failedCount} failed payment${failedCount === 1 ? "" : "s"} with the reason each one failed.`
            : "Recent payments across all members."
        }
      />
      <Card>
        {payments.length === 0 ? (
          <EmptyState
            title="No payments yet"
            hint="Payments will appear here as soon as your account processes its first charge."
          />
        ) : (
          <Table
            headers={[
              "Amount",
              "Status",
              "Member",
              "Description",
              "Failure reason",
              "Date",
            ]}
          >
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className={
                  payment.status === "failed"
                    ? "bg-rose-50/40 hover:bg-rose-50"
                    : "hover:bg-slate-50"
                }
              >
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
                <Cell className="max-w-xs truncate text-rose-600">
                  {payment.failureMessage ?? "—"}
                </Cell>
                <Cell>{formatDate(payment.created)}</Cell>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
