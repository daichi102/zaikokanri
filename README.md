# 在庫管理システム (zaikokanri-app)

小売業向けの完全な在庫管理 Web アプリケーション

## 技術スタック

- **フロントエンド/バックエンド**: [Next.js 15](https://nextjs.org) (App Router)
- **データベース**: [Neon](https://neon.tech) (PostgreSQL)
- **ORM**: [Prisma](https://prisma.io)
- **UI**: [shadcn/ui](https://ui.shadcn.com) + [Tailwind CSS](https://tailwindcss.com)
- **フォーム・バリデーション**: [react-hook-form](https://react-hook-form.com) + [Zod](https://zod.dev)
- **デプロイ**: [Vercel](https://vercel.com)

## 主な機能

- ✅ 在庫の CRUD 操作
- ✅ 在庫警告・アラート（最小/最大数量チェック）
- ✅ 発注管理とステータス追跡
- ✅ 在庫レポート・分析

## クイックスタート

### 前提条件

- Node.js 18 以上
- npm または yarn

### セットアップ

1. **依存パッケージをインストール**
   ```bash
   npm install
   ```

2. **環境変数を設定** (`.env.local`)
   ```
   DATABASE_URL="postgresql://user:password@ep-xxxxx.neon.tech/zaikokanri?sslmode=require"
   ```

3. **Prisma マイグレーションを実行**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **開発サーバーを起動**
   ```bash
   npm run dev
   ```

アプリケーションは [http://localhost:3000](http://localhost:3000) で利用可能になります。

## プロジェクト構造

```
template-project/
├── app/                    # Next.js App Router
│   ├── page.tsx           # ホームページ
│   ├── layout.tsx         # ルートレイアウト
│   └── globals.css        # グローバルスタイル
├── components/            # React コンポーネント
├── prisma/
│   └── schema.prisma      # データベーススキーマ
├── public/                # 静的ファイル
└── ...
```

## コマンド一覧

| コマンド | 説明 |
|---------|------|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | 本番ビルド |
| `npm start` | 本番サーバー起動 |
| `npm run lint` | コード品質チェック |
| `npx prisma studio` | Prisma Studio（DB 管理 UI） |

詳細は [CLAUDE.md](./CLAUDE.md) を参照してください。
