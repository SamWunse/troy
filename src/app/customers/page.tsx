import { Cell, Table } from "@/components/table";
import { Avatar, Card, EmptyState, PageHeader } from "@/components/ui";
import { getCustomers } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await getCustomers(50);

  return (
    <>
      <PageHeader
        title="Customers"
        description="People and businesses that have paid you."
      />
      <Card>
        {customers.length === 0 ? (
          <EmptyState
            title="No customers yet"
            hint="Customers will appear here once they are created in your Stripe account."
          />
        ) : (
          <Table headers={["Customer", "Email", "Currency", "Status", "Created"]}>
            {customers.map((customer) => (
              <tr key={customer.id} className="hover:bg-slate-50">
                <Cell className="font-medium text-slate-900">
                  <span className="flex items-center gap-3">
                    <Avatar
                      name={customer.name ?? customer.email ?? customer.id}
                    />
                    {customer.name ?? "—"}
                  </span>
                </Cell>
                <Cell>{customer.email ?? "—"}</Cell>
                <Cell className="uppercase">{customer.currency ?? "—"}</Cell>
                <Cell>
                  {customer.delinquent ? (
                    <span className="inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
                      delinquent
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      in good standing
                    </span>
                  )}
                </Cell>
                <Cell>{formatDate(customer.created)}</Cell>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
