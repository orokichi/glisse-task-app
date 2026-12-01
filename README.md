# Glisse Tasks

[Glisse](https://glisse.kelvinzhang.com/)（iOS風 Liquid Glass を React で実装する MIT ライブラリ、`glisse` パッケージ）の実際のコンポーネントを使って作ったタスク管理アプリです。

## 技術スタック

- React 19 + TypeScript + Vite
- `glisse` パッケージをそのまま使用（`npm install glisse` 相当）。ガラス風見た目の CSS 自作はしていません。

## 使われている Glisse コンポーネント

- `Glass` — コンポーザー・タスクカードの面
- `Button` — 追加 / 保存 / 削除（`variant="filled"`、`destructive`）
- `Input` / `SearchField` — タイトル入力・検索
- `SegmentedControl` — すべて / 未完了 / 完了 の切替
- `Select` — 優先度・優先度絞り込み
- `Switch` — ダークモード切替と完了切替
- `Checkbox` — タスク完了チェック
- `Menu` — 各タスクの編集 / 削除メニュー
- `Modal` — 編集フォーム
- `Dialog` — 削除確認
- `Progress` — 完了率バー

## 機能

- タスクの追加 / 編集 / 削除 / 完了切替
- 表示切替（すべて / 未完了 / 完了）、優先度絞り込み、検索
- 優先度（高 / 中 / 低）、期限（期限過ぎ表示あり）
- localStorage への保存（リロードしても残ります）
- ダーク / ライト切替

## 実行

```sh
pnpm install
pnpm dev      # 開発サーバー
pnpm build    # 本番ビルド
pnpm preview  # ビルドのプレビュー
```

## Glisse について

- 公式サイト: https://glisse.kelvinzhang.com/
- リポジトリ: https://github.com/0kzh/glisse （MIT ライセンス）

本アプリは Glisse 1.0.0 を npm 経由で使っています。
