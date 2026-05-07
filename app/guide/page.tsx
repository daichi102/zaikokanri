export default function GuidePage() {
  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">BCST-42 設定ガイド</h1>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
          <li>接続方式は USB または Bluetooth を使用</li>
          <li>スキャナ設定は HID キーボードモードを有効化</li>
          <li>サフィックスは Enter を設定（読み取り後自動確定）</li>
          <li>読み取り画面では日本語IMEをOFFにする</li>
          <li>商品登録時のSKUは、現場で読むバーコード値と一致させる</li>
        </ol>
        <p className="mt-4 text-sm text-slate-600">
          本システムは空白・ハイフンを除去して一致判定します。同一商品へ複数バーコードを登録できます。
        </p>
      </div>
    </div>
  );
}
