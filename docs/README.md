# 在庫管理システム - ドキュメント

このディレクトリには、在庫管理システムの詳細なドキュメントが含まれています。

## 📋 ドキュメント一覧

### 1. [REQUIREMENTS.md](./REQUIREMENTS.md) - 要件定義書
**読むべき人**: すべての開発者、ステークホルダー

システムの全体像、ビジネス要件、ユーザー要件、技術スタックなどを記載しています。

**主な内容**:
- プロジェクト概要
- ビジネス要件（主な機能）
- ユーザー要件（ロール、認証）
- データ要件（在庫の状態、案件とのリンク）
- 非機能要件

### 2. [SCHEMA.md](./SCHEMA.md) - データモデル設計
**読むべき人**: バックエンド開発者、DB設計者

データベーススキーマの詳細設計、ER図、テーブル仕様、データフロー、制約ルールなどを記載しています。

**主な内容**:
- ER図
- テーブル詳細（Company, Store, User, Product, InventoryMovement, Case, CaseProduct）
- データフロー（入出庫、案件確保、案件キャンセル）
- 制約・ルール
- インデックス戦略

### 3. [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) - 実装計画
**読むべき人**: フロントエンド・バックエンド開発者

6つのフェーズに分けた実装計画、各フェーズのタスク、ファイル構成などを記載しています。

**主な内容**:
- フェーズ一覧
- 各フェーズの詳細タスク
- API仕様
- UI コンポーネント設計
- 最終ファイル構成
- 開発チェックリスト

---

## 🎯 クイックナビゲーション

### プロジェクト全体の流れを知りたい
→ [REQUIREMENTS.md](./REQUIREMENTS.md) の「プロジェクト概要」を読む

### データ構造を理解したい
→ [SCHEMA.md](./SCHEMA.md) の「ER図」と「テーブル詳細」を読む

### 実装の進め方を知りたい
→ [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) の「フェーズ一覧」を読む

### 具体的なAPIを実装したい
→ [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) の「Phase 2: API ルート実装」を読む

### UI ページを実装したい
→ [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) の「Phase 3-6」を読む

---

## 🔑 重要な概念

### 在庫の分類
```
商品の在庫 (Quantity) = reserved (受注分) + available (在庫分)

- reserved: 配送案件で確保された在庫（配送待ち）
- available: 自由に使える在庫（未割り当て）
```

### 案件とのリンク
```
1つの案件 → 複数の商品を使用可能

例）新築一軒家配送案件
  - 洗濯機 3台 (reserved に移行)
  - 冷蔵庫 2台 (reserved に移行)
  - エアコン 5台 (reserved に移行)
```

### キャンセル時の処理
```
案件がキャンセルされた場合、reserved から available に戻す
これにより、その在庫は他の案件で利用可能になります
```

### 複数企業・複数店舗対応
```
Company (企業)
  ├── Store (店舗A)
  │   └── User (ユーザー)
  │   └── Case (案件)
  └── Store (店舗B)
      └── User (ユーザー)
      └── Case (案件)

Product (商品) は全社で共有の在庫
```

---

## 📱 モバイル対応

### 対応デバイス
- **スマートフォン** (< 640px) - 優先度 🔴 高
- **タブレット** (640px - 1024px)
- **デスクトップ** (≥ 1024px)

### 特に重視する点
- **入庫読み取り機能**: モバイル優先設計
  - タッチ操作に最適化（ボタン 44px 以上）
  - カメラで QR コード・バーコード読み取り
  - 大きな入力フォーム

- **全ページレスポンシブ対応**
  - Tailwind CSS ブレークポイント活用
  - モバイルではカードレイアウト
  - タッチターゲット 44px × 44px 確保

詳細は [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) の「Phase 4: モバイル対応」を参照。

---

## 📚 参考資料

### 技術スタック
- **Next.js**: https://nextjs.org/
- **Prisma**: https://www.prisma.io/
- **Neon**: https://neon.tech/
- **Clerk**: https://clerk.com/
- **shadcn/ui**: https://ui.shadcn.com/
- **Tailwind CSS**: https://tailwindcss.com/
- **Zod**: https://zod.dev/

### モバイル開発
- **html5-qrcode**: https://github.com/mebjas/html5-qrcode
- **Tailwind レスポンシブ**: https://tailwindcss.com/docs/responsive-design
- **Web タッチイベント**: https://developer.mozilla.org/ja/docs/Web/API/Touch_events

---

## ✅ チェックリスト（開発前）

開発を始める前に、以下を確認してください：

- [ ] Neon で PostgreSQL を作成した
- [ ] DATABASE_URL を `.env.local` に設定した
- [ ] Clerk プロジェクトを作成した
- [ ] Clerk の認証キーを `.env.local` に設定した
- [ ] REQUIREMENTS.md を読んだ
- [ ] SCHEMA.md でデータ構造を理解した
- [ ] IMPLEMENTATION_PLAN.md で実装計画を確認した

---

## 📞 質問がある場合

各ドキュメントに不明な点がある場合は、以下の順序で確認してください：

1. REQUIREMENTS.md で要件を再確認
2. SCHEMA.md でデータ設計を再確認
3. IMPLEMENTATION_PLAN.md で実装方法を再確認
4. 上記で解決しない場合は、担当者に相談

---

**Last Updated**: 2026-05-01  
**System**: 在庫管理システム (zaikokanri-app)
