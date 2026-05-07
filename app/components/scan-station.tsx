"use client";

import { useRef, useState } from "react";

type Props = {
  action: (formData: FormData) => Promise<void>;
};

export function ScanStation({ action }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rawCode, setRawCode] = useState("");
  const [movementType, setMovementType] = useState("out");
  const [quantity, setQuantity] = useState(1);
  const [operatorName, setOperatorName] = useState("");
  const [status, setStatus] = useState("待機中");
  const [lastAccepted, setLastAccepted] = useState<{ code: string; at: number } | null>(null);

  const submit = async () => {
    const now = Date.now();
    if (lastAccepted && lastAccepted.code === rawCode && now - lastAccepted.at < 1200) {
      setStatus("同一コードの連続読取を抑止しました。");
      return;
    }

    const fd = new FormData();
    fd.append("rawCode", rawCode);
    fd.append("movementType", movementType);
    fd.append("quantity", String(quantity));
    fd.append("operatorName", operatorName);

    try {
      await action(fd);
      setLastAccepted({ code: rawCode, at: now });
      setStatus("処理成功");
      setRawCode("");
      inputRef.current?.focus();
    } catch {
      setStatus("処理失敗（未登録コード/在庫不足の可能性）");
    }
  };

  return (
    <div className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold">スキャン専用画面</h1>
      <p className="text-sm text-slate-600">BCST-42はHIDモード + Enterサフィックス推奨</p>
      <div className="grid gap-3 md:grid-cols-4">
        <select
          className="rounded border p-2"
          value={movementType}
          onChange={(e) => setMovementType(e.target.value)}
        >
          <option value="in">入庫</option>
          <option value="out">出庫</option>
        </select>
        <input
          className="rounded border p-2"
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
        />
        <input
          className="rounded border p-2"
          placeholder="担当者"
          value={operatorName}
          onChange={(e) => setOperatorName(e.target.value)}
        />
        <button className="rounded bg-slate-900 px-4 py-2 text-white" onClick={submit} type="button">
          手動確定
        </button>
      </div>
      <input
        ref={inputRef}
        autoFocus
        value={rawCode}
        onChange={(e) => setRawCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submit();
          }
        }}
        className="w-full rounded border-2 border-slate-900 p-4 text-xl"
        placeholder="ここにフォーカスしたままスキャン"
      />
      <p className="text-lg font-semibold">{status}</p>
    </div>
  );
}
