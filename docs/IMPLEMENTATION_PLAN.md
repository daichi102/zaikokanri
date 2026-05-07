# 在庫管理システム - 実装計画

## フェーズ一覧

| フェーズ | 内容 | 優先度 | 想定工数 |
|---------|------|--------|---------|
| Phase 1 | Prisma スキーマ修正 & Clerk 認証 | 🔴 高 | 小 |
| Phase 2 | API ルート実装 | 🔴 高 | 中 |
| Phase 3 | ダッシュボード画面 | 🟠 中 | 小 |
| Phase 4 | **入庫読み取り機能** | 🔴 高 | 中 |
| Phase 5 | 商品管理機能 | 🔴 高 | 中 |
| Phase 6 | 案件管理機能 | 🔴 高 | 大 |
| Phase 7 | レポート & 高度な機能 | 🟡 低 | 中 |

---

## Phase 1: Prisma スキーマ修正 & Clerk 認証統合

### 目標
- Prisma スキーマを新しいデータモデルに更新
- Clerk との認証統合
- マイグレーション実行

### タスク

#### 1.1 Prisma スキーマ更新
- [ ] `prisma/schema.prisma` を新スキーマに修正
  - Company, Store, User, Product, InventoryMovement, Case, CaseProduct
- [ ] インデックスを追加
- [ ] リレーションシップを確認

#### 1.2 マイグレーション実行
```bash
npx prisma migrate dev --name init
```

#### 1.3 Clerk 統合
- [ ] `package.json` に `@clerk/nextjs` 追加
- [ ] Clerk プロジェクトを作成（https://clerk.com）
- [ ] 環境変数設定
  ```
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
  CLERK_SECRET_KEY=
  NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
  NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
  ```
- [ ] `app/layout.tsx` に ClerkProvider 追加
- [ ] ログイン・サインアップページを実装

#### 1.4 認証ガード実装
- [ ] ミドルウェア作成（認証ガード）
- [ ] 保護されたルートの設定

---

## Phase 2: API ルート実装

### 目標
- すべての CRUD 操作の API を実装
- エラーハンドリングとバリデーション

### タスク

#### 2.1 商品 API
```
GET    /api/products           # 全商品取得
GET    /api/products/[id]      # 商品詳細取得
POST   /api/products           # 商品作成
PUT    /api/products/[id]      # 商品更新
DELETE /api/products/[id]      # 商品削除
```

#### 2.2 在庫移動 API
```
GET  /api/inventory-movements          # 移動履歴一覧
POST /api/inventory-movements          # 在庫移動記録作成
```

#### 2.3 案件 API
```
GET    /api/cases                      # 案件一覧
GET    /api/cases/[id]                 # 案件詳細
POST   /api/cases                      # 案件作成
PUT    /api/cases/[id]                 # 案件更新
DELETE /api/cases/[id]                 # 案件削除
POST   /api/cases/[id]/products        # 案件に商品を追加
DELETE /api/cases/[id]/products/[pid]  # 案件から商品を削除
PUT    /api/cases/[id]/cancel          # 案件キャンセル（在庫を戻す）
```

#### 2.4 ユーザー API
```
GET  /api/users           # ユーザー一覧（管理者のみ）
POST /api/users           # ユーザー追加（Clerk との連携）
```

### バリデーション（Zod）
- [ ] ProductSchema
- [ ] CaseSchema
- [ ] CaseProductSchema
- [ ] InventoryMovementSchema

---

## Phase 3: ダッシュボード画面

### 目標
- システムの全体像を一目で把握できるホームページ

### UI コンポーネント
- [ ] Header（ナビゲーション、ユーザーメニュー）
- [ ] Sidebar（ナビゲーション）
- [ ] 在庫サマリーカード（total, reserved, available）
- [ ] 警告アラート（在庫不足の商品）
- [ ] 最近の案件リスト
- [ ] グラフ（在庫推移など）

### 実装内容
```
/app/dashboard/page.tsx
  ├── InventorySummary コンポーネント
  ├── AlertsList コンポーネント
  ├── RecentCases コンポーネント
  └── StockChart コンポーネント
```

---

## Phase 4: 入庫読み取り機能

### 目標
- バーコード（JANコード）読み取りによる簡単な入庫処理
- スキャナーとカメラの両方に対応

### ワークフロー

```
[入庫読み取り画面]
  ①JANコード 読み取り（スキャナー or カメラ）
    ↓
  ②商品が自動検出
    ↓
  ③数量を入力
    ↓
  ④[入庫確定]
    ↓
  ⑤Product.available に加算
    ↓
  ⑥在庫一覧ページに自動反映 ✅
```

### ページ

#### 4.1 入庫読み取りページ
```
/app/inventory/receive/page.tsx
  - JANコード入力フォーム
    - フォーカス自動キープ（複数読み取り対応）
  - 読み取り中の商品リスト表示
    - 商品名、SKU、読み取った数量
  - [カメラで読み取る] ボタン（モーダル）
  - [入庫確定] ボタン
```

### API

#### 4.2 入庫 API
```
POST /api/inventory/receive
  リクエスト:
    {
      "items": [
        { "productId": "xxx", "quantity": 3 },
        { "productId": "yyy", "quantity": 2 }
      ]
    }

  レスポンス:
    {
      "success": true,
      "movements": [InventoryMovement[], ...]
    }
```

#### 4.3 JANコード検索 API
```
GET /api/products/by-jan-code?janCode=4549413141234

レスポンス:
  {
    "id": "prod_xxx",
    "name": "洗濯機 8kg",
    "sku": "WM-8K-001",
    "janCode": "4549413141234"
  }
```

### UI コンポーネント

- [ ] **BarcodeInput** - JANコード入力フォーム
  - キーボード入力と Enter キーでトリガー
  - スキャナー自動フォーカス
  
- [ ] **ReceiveItemList** - 読み取った商品リスト
  - 商品情報表示
  - 数量入力フィールド
  - 削除ボタン

- [ ] **CameraReader** - カメラ読み取りモーダル
  - html5-qrcode ライブラリ使用
  - バーコード・QRコード 対応
  - スキャン成功時に JANコード を入力フォームに反映

- [ ] **InventoryReceiveForm** - 全体フォーム
  - BarcodeInput
  - ReceiveItemList
  - CameraReader（モーダル）
  - [入庫確定] ボタン

### 実装詳細

#### バーコードスキャナー対応
```html
<input
  type="text"
  ref={janCodeInputRef}
  onKeyPress={(e) => {
    if (e.key === 'Enter') {
      handleJanCodeSubmit(e.target.value)
    }
  }}
  autoFocus
  placeholder="JANコードを読み取ってください"
/>
```

#### カメラ読み取り対応
```javascript
// html5-qrcode ライブラリ
import Html5QrcodeScanner from "html5-qrcode/esm/html5-qrcode-scanner.js"

// QRコード・バーコード読み取り
const onScanSuccess = (decodedText) => {
  // decodedText = JANコード
  handleJanCodeSubmit(decodedText)
}
```

### Zod スキーマ
```typescript
const InventoryReceiveSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().min(1)
    })
  )
})
```

### 追加依存パッケージ
```bash
npm install html5-qrcode
```

### モバイル対応（レスポンシブデザイン）

#### Phase 4 のモバイル優先設計

```tsx
// 入庫読み取り画面（モバイル優先）
<div className="flex flex-col h-screen">
  {/* ヘッダー */}
  <header className="bg-blue-600 text-white p-4">
    <h1 className="text-lg font-bold">入庫読み取り</h1>
  </header>

  {/* メインコンテンツ */}
  <main className="flex-1 overflow-y-auto p-4">
    {/* JANコード入力フォーム */}
    <div className="mb-4">
      <input
        type="text"
        className="w-full p-3 border-2 border-gray-300 rounded-lg text-lg"
        placeholder="JANコードを読み取る"
        autoFocus
      />
    </div>

    {/* カメラ読み取りボタン */}
    <button className="w-full bg-green-500 text-white py-3 rounded-lg font-bold text-lg mb-4 active:bg-green-600">
      📷 カメラで読み取る
    </button>

    {/* 読み取った商品リスト */}
    <div className="space-y-3">
      {/* 各商品カード */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <h3 className="font-bold text-base">洗濯機 8kg</h3>
            <p className="text-sm text-gray-600">SKU: WM-8K-001</p>
          </div>
          <button className="text-red-500 text-lg">✕</button>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">数量:</label>
          <input
            type="number"
            className="flex-1 p-2 border border-gray-300 rounded text-center"
            min="1"
          />
        </div>
      </div>
    </div>
  </main>

  {/* フッター */}
  <footer className="border-t p-4 bg-white">
    <button className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-lg active:bg-blue-700">
      入庫確定（合計: 3個）
    </button>
  </footer>
</div>
```

#### レスポンシブブレークポイント戦略

| デバイス | ブレークポイント | レイアウト |
|---------|-----------------|-----------|
| **スマートフォン** | < 640px | 1カラム、フルスクリーン |
| **タブレット** | 640px - 1024px | 2カラムまたは調整 |
| **デスクトップ** | ≥ 1024px | マルチカラムレイアウト |

#### タッチ操作の最適化
- **ボタンサイズ**: 最小 44px × 44px（タッチターゲット）
- **入力フィールド**: 最小 48px の高さ
- **スペーシング**: 指での操作を考慮した余裕
- **フォントサイズ**: モバイルでは 16px 以上（ズーム防止）

#### Tailwind CSS 設定
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      spacing: {
        'touch': '3rem', // 44px タッチターゲット
      }
    }
  }
}
```

#### 全ページでのモバイル対応
- [ ] ナビゲーションをモバイル用にハンバーガーメニュー化
- [ ] テーブルはモバイルではカード形式に変換
- [ ] モーダル・ダイアログをモバイルスクリーン全体に表示
- [ ] 入力フォームは1カラムレイアウト
- [ ] ダッシュボードのグラフは責任のある幅で表示

---

## Phase 5: 商品管理機能

### 目標
- 商品の CRUD 操作を UI で実現

### ページ

#### 5.1 商品一覧ページ
```
/app/products/page.tsx
  - 商品一覧表（テーブル）
  - フィルター & 検索
  - ソート機能
  - [新規追加] ボタン
```

#### 5.2 商品詳細・編集ページ
```
/app/products/[id]/page.tsx
  - 商品情報表示
  - 編集フォーム
  - 在庫移動履歴表示
  - 関連する案件表示
```

#### 5.3 商品作成ページ
```
/app/products/new/page.tsx
  - フォーム
    - 名前
    - SKU
    - 最小/最大在庫数
```

### UI コンポーネント
- [ ] ProductTable
- [ ] ProductForm
- [ ] ProductCard
- [ ] InventoryMovementHistory

---

## Phase 6: 案件管理機能

### 目標
- 案件と商品のリンク、在庫確保・解放を実現

### ページ

#### 6.1 案件一覧ページ
```
/app/cases/page.tsx
  - 案件一覧表
  - フィルター（status: pending, confirmed, cancelled）
  - [新規案件] ボタン
```

#### 6.2 案件詳細・編集ページ
```
/app/cases/[id]/page.tsx
  - 案件情報表示
  - 関連商品一覧
  - 在庫確保状況
  - キャンセルボタン（→在庫を戻す）
```

#### 6.3 案件作成ページ
```
/app/cases/new/page.tsx
  - フォーム
    - 案件名
    - 店舗選択
    - 商品選択（複数選択）
      - 各商品の数量入力
```

### ビジネスロジック
- [ ] 案件作成時：available → reserved に移行
  ```javascript
  // 例：洗濯機を3台確保
  available -= 3
  reserved += 3
  InventoryMovement 記録（type: 'reserve'）
  ```

- [ ] 案件キャンセル時：reserved → available に戻す
  ```javascript
  // 例：案件をキャンセル
  reserved -= 3
  available += 3
  InventoryMovement 記録（type: 'release'）
  ```

### UI コンポーネント
- [ ] CaseTable
- [ ] CaseForm
- [ ] CaseProductSelector（商品と数量を選択）
- [ ] CaseProductList

---

## Phase 7: レポート & 高度な機能

### 目標
- 在庫状況の可視化と分析

### 実装予定
- [ ] 在庫レポート
  - グラフ表示（棒グラフ、折れ線グラフ）
  - 在庫推移（日別、週別、月別）
  - 警告商品リスト

- [ ] CSVエクスポート（オプション）
  - 商品一覧
  - 在庫移動履歴
  - 案件詳細

---

## ファイル構成（最終系）

```
app/
├── layout.tsx                  # ルートレイアウト（認証ガード）
├── page.tsx                    # ホームページ
├── dashboard/
│   └── page.tsx               # ダッシュボード
├── auth/
│   ├── sign-in/page.tsx       # ログイン
│   └── sign-up/page.tsx       # サインアップ
├── products/
│   ├── page.tsx               # 商品一覧
│   ├── new/page.tsx           # 商品作成
│   └── [id]/
│       └── page.tsx           # 商品詳細・編集
├── cases/
│   ├── page.tsx               # 案件一覧
│   ├── new/page.tsx           # 案件作成
│   └── [id]/
│       └── page.tsx           # 案件詳細・編集
└── api/
    ├── products/
    ├── cases/
    ├── inventory-movements/
    └── users/

components/
├── layout/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   └── Footer.tsx
├── dashboard/
│   ├── InventorySummary.tsx
│   ├── AlertsList.tsx
│   └── RecentCases.tsx
├── products/
│   ├── ProductTable.tsx
│   ├── ProductForm.tsx
│   └── ProductCard.tsx
├── cases/
│   ├── CaseTable.tsx
│   ├── CaseForm.tsx
│   └── CaseProductSelector.tsx
└── ui/
    └── [shadcn/ui components]
```

---

## 開発チェックリスト

### 準備段階
- [ ] Neon で PostgreSQL を作成
- [ ] `.env.local` に DATABASE_URL を設定
- [ ] Clerk プロジェクトを作成（https://clerk.com）
- [ ] Clerk の認証キーを `.env.local` に設定

### Phase 1
- [ ] Prisma スキーマを修正
- [ ] マイグレーション実行
- [ ] Clerk 統合
- [ ] 認証ガード実装

### Phase 2
- [ ] すべての API ルートを実装
- [ ] Zod でバリデーション

### Phase 3
- [ ] ダッシュボード画面を実装

### Phase 4
- [ ] 入庫読み取り機能を実装
- [ ] html5-qrcode ライブラリをインストール
- [ ] バーコード＆カメラ読み取り対応

### Phase 5-7
- [ ] UI ページを順次実装
- [ ] テストを実施

---

## 依存関係

```
Phase 1 (Prisma & Clerk)
  ↓
Phase 2 (API)
  ↓
Phase 3 (ダッシュボード)
  ↓
Phase 4 (入庫読み取り機能) ⭐ 高優先度
  ↓
Phase 5-7 (その他 UI & ビジネスロジック)
```

**Phase 1 → Phase 2 → Phase 3 → Phase 4 の順で進めます**  
**Phase 4 は入庫の基本機能のため、優先度が高いです**
