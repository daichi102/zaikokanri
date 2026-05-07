import { prisma } from "@/lib/prisma";

export async function GET() {
  const [products, barcodes, movements, scanLogs] = await Promise.all([
    prisma.product.findMany(),
    prisma.productBarcode.findMany(),
    prisma.inventoryMovement.findMany(),
    prisma.scanLog.findMany(),
  ]);

  return new Response(
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        products,
        barcodes,
        movements,
        scanLogs,
      },
      null,
      2,
    ),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="zaiko-backup-${Date.now()}.json"`,
      },
    },
  );
}
