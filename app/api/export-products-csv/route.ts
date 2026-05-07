import { prisma } from "@/lib/prisma";

export async function GET() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "asc" } });
  const header = "sku,name,category,quantity,minQuantity,unitPrice";
  const rows = products.map((p) =>
    [p.sku, p.name, p.category || "", p.quantity, p.minQuantity, p.unitPrice]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const csv = [header, ...rows].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="products-${Date.now()}.csv"`,
    },
  });
}
