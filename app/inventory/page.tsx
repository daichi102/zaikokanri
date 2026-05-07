import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function InventoryPage() {
  const products = await prisma.product.findMany({
    include: { barcodes: true },
    orderBy: [{ quantity: "asc" }, { name: "asc" }],
  });

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">在庫一覧</h1>
            <p className="text-slate-600">現在庫と補充アラートの確認画面</p>
          </div>
          <Link href="/" className="rounded bg-slate-900 px-4 py-2 text-white">
            メインへ戻る
          </Link>
        </header>

        <section className="rounded-xl bg-white p-5 shadow">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-600">
                  <th className="p-2">SKU</th>
                  <th className="p-2">商品名</th>
                  <th className="p-2">カテゴリ</th>
                  <th className="p-2">バーコード数</th>
                  <th className="p-2">在庫数</th>
                  <th className="p-2">最小在庫</th>
                  <th className="p-2">状態</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const low = p.quantity <= p.minQuantity;
                  return (
                    <tr key={p.id} className="border-b">
                      <td className="p-2">{p.sku}</td>
                      <td className="p-2">{p.name}</td>
                      <td className="p-2">{p.category || "-"}</td>
                      <td className="p-2">{p.barcodes.length}</td>
                      <td className="p-2">{p.quantity}</td>
                      <td className="p-2">{p.minQuantity}</td>
                      <td className="p-2">
                        {low ? (
                          <span className="font-semibold text-red-600">要補充</span>
                        ) : (
                          <span className="text-emerald-600">正常</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
