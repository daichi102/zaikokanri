# 在庫管理システム - データモデル設計

## ER 図（論理モデル）

```
┌─────────────┐
│   Company   │ (企業・組織)
├─────────────┤
│ id (PK)     │
│ name        │
└─────────────┘
      │
      │ 1:N
      │
      ▼
┌─────────────┐
│    Store    │ (店舗)
├─────────────┤
│ id (PK)     │
│ name        │
│ companyId   │ (FK)
└─────────────┘
      │
      │ 1:N
      │
      ▼
┌─────────────────┐
│      User       │ (ユーザー)
├─────────────────┤
│ id (PK)         │
│ clerkId         │ (Clerk認証ID)
│ email           │
│ role            │ (admin, user)
│ storeId         │ (FK)
│ name            │
└─────────────────┘


┌─────────────┐
│   Product   │ (商品)
├─────────────┤
│ id (PK)     │
│ name        │
│ sku         │
│ quantity    │ (total)
│ reserved    │ (案件に確保された分)
│ available   │ (自由に使える分)
│ minQty      │
│ maxQty      │
└─────────────┘
      │
      │ 1:N
      │
      ▼
┌──────────────────────┐
│InventoryMovement    │ (在庫移動履歴)
├──────────────────────┤
│ id (PK)              │
│ productId (FK)       │
│ type                 │ (in, out, reserve, release)
│ quantity             │
│ reason               │
│ caseId (FK, optional)│
│ createdAt            │
└──────────────────────┘


┌──────────────┐
│    Case      │ (案件)
├──────────────┤
│ id (PK)      │
│ name         │ (案件名)
│ status       │ (pending, confirmed, cancelled)
│ storeId (FK) │
│ createdAt    │
│ updatedAt    │
└──────────────┘
      │
      │ 1:N (多対多)
      │
      ▼
┌──────────────────────┐
│   CaseProduct        │ (案件と商品の関連)
├──────────────────────┤
│ id (PK)              │
│ caseId (FK)          │
│ productId (FK)       │
│ quantity             │ (この案件で使用する数)
│ createdAt            │
└──────────────────────┘
```

---

## テーブル詳細

### 1. Company（企業）
```prisma
model Company {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  stores Store[]
}
```
- **目的**: 複数企業がシステムを利用することに対応

### 2. Store（店舗）
```prisma
model Store {
  id        String   @id @default(cuid())
  name      String
  companyId String
  company   Company  @relation(fields: [companyId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  users  User[]
  cases  Case[]
}
```
- **目的**: 企業配下の複数店舗を管理

### 3. User（ユーザー）
```prisma
model User {
  id      String  @id @default(cuid())
  clerkId String  @unique
  email   String
  name    String
  role    String  // "admin" or "user"
  storeId String
  store   Store   @relation(fields: [storeId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```
- **役割**: Clerk ID を保存、ロール管理
- **role**: "admin" または "user"

### 4. Product（商品）
```prisma
model Product {
  id        String   @id @default(cuid())
  name      String   // 例："洗濯機 8kg"
  sku       String   @unique
  janCode   String?  @unique // JANコード（バーコード読み取り用）
  reserved  Int      @default(0)   // 案件で確保された在庫
  available Int      @default(0)   // 自由に使える在庫
  minQty    Int      @default(5)   // 最小在庫数（警告用）
  maxQty    Int      @default(100) // 最大在庫数
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  movements  InventoryMovement[]
  caseProducts CaseProduct[]
}
```
- **quantity = reserved + available**
- 在庫は「受注分」と「在庫分」で分類
- **janCode**: バーコード読み取り用フィールド（オプション、一意）

### 5. InventoryMovement（在庫移動履歴）
```prisma
model InventoryMovement {
  id        String   @id @default(cuid())
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  type      String   // "in", "out", "reserve", "release"
  quantity  Int
  reason    String?  // 例："案件123で確保", "配送完了"
  caseId    String?  // 関連する案件
  createdAt DateTime @default(now())
}
```
- **type の種類**:
  - `in`: 在庫入荷 → available に加算
  - `out`: 在庫出荷 → available から減算
  - `reserve`: 案件確保 → available → reserved に移行
  - `release`: 案件キャンセル → reserved → available に戻す

### 6. Case（案件）
```prisma
model Case {
  id        String   @id @default(cuid())
  name      String   // 案件名 例："○○町新築一軒家配送"
  status    String   @default("pending") // "pending", "confirmed", "cancelled"
  storeId   String
  store     Store    @relation(fields: [storeId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  products  CaseProduct[]
}
```
- **status の遷移**:
  - `pending` → `confirmed` → (完了時に自動削除 or status='completed')
  - `pending` / `confirmed` → `cancelled` (在庫を戻す)

### 7. CaseProduct（案件と商品の紐づけ）
```prisma
model CaseProduct {
  id        String   @id @default(cuid())
  caseId    String
  case      Case     @relation(fields: [caseId], references: [id], onDelete: Cascade)
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  quantity  Int      // この案件で使用する数
  createdAt DateTime @default(now())

  @@unique([caseId, productId])
}
```
- **目的**: 案件と商品の多対多関係を管理

---

## データフロー

### 1. 通常の在庫入出庫
```
入庫: available += 1 → InventoryMovement(type:'in') 作成
出庫: available -= 1 → InventoryMovement(type:'out') 作成
```

### 2. 案件作成時の在庫確保
```
Case 作成
  ↓
CaseProduct 追加（商品 A, 数量 3）
  ↓
Product A の available -= 3, reserved += 3
  ↓
InventoryMovement 作成（type:'reserve'）
```

### 3. 案件キャンセル時の在庫戻し
```
Case.status = 'cancelled'
  ↓
CaseProduct から商品と数量を取得
  ↓
各商品の reserved -= qty, available += qty
  ↓
InventoryMovement 作成（type:'release'）
```

---

## 制約・ルール

| ルール | 説明 |
|--------|------|
| **quantity ≥ 0** | 在庫は負の数にならない |
| **reserved + available = quantity** | 常に整合性を保つ |
| **reserved ≤ quantity** | 確保分は総量を超えない |
| **available ≥ 0** | 自由在庫は0以上 |
| **案件キャンセル時の戻し** | 在庫を元に戻す必須 |

---

## インデックス戦略

```prisma
// ユーザーの高速検索
model User {
  @@index([clerkId])
  @@index([storeId])
}

// 案件の高速フィルタリング
model Case {
  @@index([storeId])
  @@index([status])
}

// 在庫移動履歴の検索
model InventoryMovement {
  @@index([productId])
  @@index([caseId])
  @@index([createdAt])
}

// JANコード検索
model Product {
  @@index([janCode])
}
```

---

## 入庫読み取り機能のデータフロー

### 4. 入庫読み取り時のワークフロー

```
入庫読み取り画面
  ↓
① JANコード を読み取る（バーコードスキャナー or カメラ）
  ├─ スキャナー: キーボード入力として JANコード を送信
  └─ カメラ: html5-qrcode ライブラリでバーコード/QRコード を認識
  ↓
② Product.janCode から商品を検索
  ↓
③ 数量を入力
  ↓
④ [入庫確定] ボタン
  ↓
⑤ InventoryMovement 作成（type:'in'）
  ↓
⑥ Product.available += qty
  ↓
⑦ UI に自動反映
```

### 読み取りロジック

```prisma
// JANコード から商品を検索
const product = await prisma.product.findUnique({
  where: { janCode: scannedJanCode }
})

// 商品が見つかった場合、入庫処理
if (product) {
  // 在庫を追加
  await prisma.product.update({
    where: { id: product.id },
    data: { available: product.available + quantity }
  })

  // 移動履歴を記録
  await prisma.inventoryMovement.create({
    data: {
      productId: product.id,
      type: 'in',
      quantity: quantity,
      reason: '入庫読み取り'
    }
  })
}
```
