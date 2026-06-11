# 家づくり対話室(ベータ版)

施主と住宅会社のマッチングアプリ。Next.js + Supabase 製。

## 機能
- 施主/住宅会社の登録・ログイン
- 施主:テーマ選択 → プロフィール公開
- 住宅会社:施主一覧から「いいね!」送信
- 施主のいいね返しでマッチ成立 → リアルタイムチャット

## デプロイ(Vercel)
1. このフォルダの中身を GitHub リポジトリにアップロード
2. Vercel で「Add New > Project」→ リポジトリを Import
3. Environment Variables に以下2つを設定
   - NEXT_PUBLIC_SUPABASE_URL = SupabaseのProject URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY = Supabaseのanon public キー
4. Deploy を押す
