import { Cell, Table } from "@/components/table";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { getPlans } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PlansPage() {
  const plans = await getPlans();

  return (
    <>
      <PageHeader
        title="Plans"
        description="Membership plans and one-time fees offered by the club."
      />
      <Card>
        {plans.length === 0 ? (
          <EmptyState
            title="No plans yet"
            hint="Plans will appear here once products are created in your Stripe account."
          />
        ) : (
          <Table headers={["Plan", "Description", "Price", "Status", "Created"]}>
            {plans.map((plan) => (
              <tr key={plan.id} className="hover:bg-slate-50">
                <Cell className="font-medium text-slate-900">{plan.name}</Cell>
                <Cell className="max-w-sm truncate">
                  {plan.description ?? "—"}
                </Cell>
                <Cell>
                  {plan.priceAmount != null && plan.currency
                    ? `${formatCurrency(plan.priceAmount, plan.currency)}${
                        plan.interval ? ` / ${plan.interval}` : ""
                      }`
                    : "—"}
                </Cell>
                <Cell>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      plan.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {plan.active ? "active" : "archived"}
                  </span>
                </Cell>
                <Cell>{formatDate(plan.created)}</Cell>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
