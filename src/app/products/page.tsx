import { Cell, Table } from "@/components/table";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { getProducts } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProducts(50);

  return (
    <>
      <PageHeader
        title="Products"
        description="Everything you sell, with default pricing."
      />
      <Card>
        {products.length === 0 ? (
          <EmptyState
            title="No products yet"
            hint="Products will appear here once they are created in your Stripe account."
          />
        ) : (
          <Table headers={["Product", "Description", "Price", "Status", "Created"]}>
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50">
                <Cell className="font-medium text-slate-900">
                  {product.name}
                </Cell>
                <Cell className="max-w-sm truncate">
                  {product.description ?? "—"}
                </Cell>
                <Cell>
                  {product.priceAmount != null && product.currency
                    ? `${formatCurrency(product.priceAmount, product.currency)}${
                        product.interval ? ` / ${product.interval}` : ""
                      }`
                    : "—"}
                </Cell>
                <Cell>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      product.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {product.active ? "active" : "archived"}
                  </span>
                </Cell>
                <Cell>{formatDate(product.created)}</Cell>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
