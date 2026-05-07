import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { addBarcodeToProduct, createMovement, createProduct } from "./actions";
import { MovementForm } from "./components/movement-form";

export default async function Home() {
  const [products, movements] = await Promise.all([
    prisma.product.findMany({ include: { barcodes: true }, orderBy: { createdAt: "desc" } }),
    prisma.inventoryMovement.findMany({ include: { product: true }, orderBy: { createdAt: "desc" }, take: 15 }),
  ]);

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">在庫管理システム（BCST-42対応）</h1>
            <p className="text-slate-600">登録・入出庫・スキャン運用のメイン画面</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/scan" className="rounded bg-slate-900 px-4 py-2 text-white">スキャン画面</Link>
            <Link href="/inventory" className="rounded bg-slate-900 px-4 py-2 text-white">在庫一覧</Link>
            <Link href="/guide" className="rounded bg-white px-4 py-2 text-slate-900">設定ガイド</Link>
            <a href="/api/backup" className="rounded bg-white px-4 py-2 text-slate-900">JSONバックアップ</a>
            <a href="/api/export-products-csv" className="rounded bg-white px-4 py-2 text-slate-900">商品CSV</a>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <form action={createProduct} className="space-y-3 rounded-xl bg-white p-5 shadow">
            <h2 className="text-xl font-semibold">商品登録</h2>
            <input name="name" placeholder="商品名" className="w-full rounded border p-2" required />
            <input name="sku" placeholder="主SKU（バーコード値）" className="w-full rounded border p-2" required />
            <input name="category" placeholder="カテゴリ" className="w-full rounded border p-2" />
            <div className="grid grid-cols-2 gap-2">
              <input name="minQuantity" type="number" min="0" defaultValue="5" className="rounded border p-2" />
              <input name="unitPrice" type="number" step="0.01" min="0" defaultValue="0" className="rounded border p-2" />
            </div>
            <button className="rounded bg-slate-900 px-4 py-2 text-white">登録</button>
          </form>
          <MovementForm action={createMovement} products={products.map((p) => ({ id: p.id, name: p.name, sku: p.sku }))} />
        </section>

        <section className="rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-xl font-semibold">バーコード追加（同一商品に複数コード）</h2>
          <form action={addBarcodeToProduct} className="grid gap-2 md:grid-cols-4">
            <select name="productId" className="rounded border p-2" required>
              <option value="">商品を選択</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
            <input name="code" placeholder="追加バーコード値" className="rounded border p-2" required />
            <input name="label" placeholder="用途ラベル（任意）" className="rounded border p-2" />
            <button className="rounded bg-blue-600 px-4 py-2 text-white">追加</button>
          </form>
        </section>

        <section className="rounded-xl bg-white p-5 shadow">
          <h2 className="mb-3 text-xl font-semibold">最新履歴</h2>
          <ul className="space-y-2 text-sm">
            {movements.length === 0 && <li className="text-slate-500">履歴はまだありません。</li>}
            {movements.map((m) => (
              <li key={m.id} className="rounded border p-3">
                <span className="font-semibold">{m.movementType === "in" ? "入庫" : "出庫"}</span> {m.quantity} 個 / {m.product.name}
                {m.rawCode ? ` / code:${m.rawCode}` : ""}
                {m.operatorName ? ` / 担当:${m.operatorName}` : ""}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
