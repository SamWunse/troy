import { Cell, Table } from "@/components/table";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getPayments } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const payments = await getPayments(50);

  return (
    <>
      <PageHeader
        title="Payments"
        description="Your most recent payments and their status."
      />
      <Card>
        {payments.length === 0 ? (
          <EmptyState
            title="No payments yet"
            hint="Payments will appear here as soon as your account processes its first charge."
          />
        ) : (
          <Table
            headers={["Amount", "Status", "Customer", "Description", "ID", "Date"]}
          >
            {payments.map((payment) => (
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
                <Cell className="font-mono text-xs text-slate-400">
                  {payment.id}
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
