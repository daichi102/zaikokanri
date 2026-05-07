"use client";

import { useState } from "react";

type ProductOption = { id: string; name: string; sku: string };

type Props = {
  products: ProductOption[];
  action: (formData: FormData) => Promise<void>;
};

export function MovementForm({ products, action }: Props) {
  const [rawCode, setRawCode] = useState("");
  const [productId, setProductId] = useState("");

  return (
    <form action={action} className="space-y-3 rounded-xl bg-white p-5 shadow">
      <h2 className="text-xl font-semibold">入出庫登録</h2>
      <input
        name="rawCode"
        value={rawCode}
        onChange={(e) => setRawCode(e.target.value)}
        placeholder="SKU/バーコードを入力またはスキャン"
        className="w-full rounded border p-2"
      />
      <input name="operatorName" placeholder="担当者（任意）" className="w-full rounded border p-2" />
      <select
        name="productId"
        className="w-full rounded border p-2"
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
      >
        <option value="">商品を手動選択</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} ({p.sku})
          </option>
        ))}
      </select>
      <select name="movementType" className="w-full rounded border p-2" required>
        <option value="in">入庫</option>
        <option value="out">出庫</option>
      </select>
      <input name="quantity" type="number" min="1" defaultValue="1" className="w-full rounded border p-2" required />
      <input name="note" placeholder="メモ（任意）" className="w-full rounded border p-2" />
      <button className="rounded bg-blue-600 px-4 py-2 text-white">反映</button>
    </form>
  );
}
