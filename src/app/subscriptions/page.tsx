import { Cell, Table } from "@/components/table";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getSubscriptions } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage() {
  const subscriptions = await getSubscriptions(50);

  return (
    <>
      <PageHeader
        title="Subscriptions"
        description="Recurring revenue across all subscription statuses."
      />
      <Card>
        {subscriptions.length === 0 ? (
          <EmptyState
            title="No subscriptions yet"
            hint="Subscriptions will appear here once customers subscribe to your products."
          />
        ) : (
          <Table
            headers={["Customer", "Status", "Price", "Renews", "Started"]}
          >
            {subscriptions.map((sub) => (
              <tr key={sub.id} className="hover:bg-slate-50">
                <Cell className="font-medium text-slate-900">
                  {sub.customerEmail ?? "—"}
                </Cell>
                <Cell>
                  <StatusBadge status={sub.status} />
                </Cell>
                <Cell>
                  {sub.priceAmount != null
                    ? `${formatCurrency(sub.priceAmount, sub.currency)}${
                        sub.interval ? ` / ${sub.interval}` : ""
                      }`
                    : "—"}
                </Cell>
                <Cell>
                  {sub.status === "canceled"
                    ? "—"
                    : sub.currentPeriodEnd
                      ? formatDate(sub.currentPeriodEnd)
                      : "—"}
                </Cell>
                <Cell>{formatDate(sub.created)}</Cell>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
