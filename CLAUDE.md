# CLAUDE.md

## プロジェクト概要

**在庫管理システム (zaikokanri-app)** - 小売業向けの完全な在庫管理 Web アプリケーション

**技術スタック**:
- フロントエンド/バックエンド: Next.js 15 (App Router)
- データベース: Neon (PostgreSQL)
- ORM: Prisma
- UI: shadcn/ui + Tailwind CSS
- バリデーション: Zod + react-hook-form
- デプロイ: Vercel

## アーキテクチャと主要機能

### モデル設計
- **Product**: 商品情報（名前、SKU、数量、価格）
- **InventoryMovement**: 在庫の入出庫記録（追跡用）
- **Order**: 発注レコード（ステータス管理）

### 実装予定機能
1. 在庫の CRUD 操作
2. 在庫警告・アラート（最小/最大数量チェック）
3. 発注管理とステータス追跡
4. 在庫レポート・分析

## ファイル構成

```
template-project/
├── app/                   # Next.js App Router
│   ├── page.tsx          # ホームページ
│   ├── layout.tsx        # ルートレイアウト
│   └── globals.css       # グローバルスタイル
├── prisma/
│   └── schema.prisma     # Prisma スキーマ定義
├── public/               # 静的ファイル
├── components/           # React コンポーネント
├── package.json          # 依存関係
├── tsconfig.json         # TypeScript 設定
├── next.config.js        # Next.js 設定
├── tailwind.config.js    # Tailwind CSS 設定
├── postcss.config.js     # PostCSS 設定
├── .env.local            # ローカル環境変数（Git 除外）
└── .env.example          # 環境変数テンプレート
```

## よく使うコマンド

| コマンド | 説明 |
|---------|------|
| `npm run dev` | 開発サーバー起動（localhost:3000） |
| `npm run build` | 本番ビルド |
| `npm start` | 本番サーバー起動 |
| `npm run lint` | ESLint チェック |
| `npx prisma studio` | Prisma Studio（DB ビューアー） |
| `npx prisma migrate dev --name <name>` | DB マイグレーション作成・実行 |
| `npx prisma generate` | Prisma クライアント再生成 |
| `npm install` | 依存パッケージをインストール |

## セットアップガイド

### 1. 環境変数の設定

`.env.local` ファイルに以下を設定してください：

```
DATABASE_URL="postgresql://user:password@ep-xxxxx.neon.tech/zaikokanri?sslmode=require"
```

Neon から接続文字列を取得する手順：
1. https://console.neon.tech にアクセス
2. プロジェクトを作成
3. Connection string をコピー
4. `.env.local` に貼り付け

### 2. Prisma マイグレーション

```bash
npx prisma migrate dev --name init
```

これにより、`Product`, `InventoryMovement`, `Order` テーブルが作成されます。

### 3. 開発サーバー起動

```bash
npm run dev
```

http://localhost:3000 でアプリケーションが起動します。

## 開発ワークフロー

### 新しいテーブルやカラムを追加する場合

1. `prisma/schema.prisma` を編集
2. `npx prisma migrate dev --name <migration_name>` 実行
3. `npx prisma generate` で クライアント再生成

### コンポーネントを追加する場合

1. `components/` ディレクトリに `.tsx` ファイルを作成
2. `app/` の該当ページでインポートして使用

## 環境変数

- `DATABASE_URL` - Neon PostgreSQL 接続文字列（**必須**）
- `NEXT_PUBLIC_API_URL` - API ベース URL（オプション、開発時は不要）
