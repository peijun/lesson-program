# はじめてのプログラミング体験（ミニ占いジェネレータ）

プログラミング初心者が、**会員登録なし**で・**約30分**で・ステップ式に JavaScript を体験できる Web サイトです。
学習者はブラウザ上でコードを書いて実行し、最後に自分だけの「ミニ占いアプリ」を完成させます。

- 学ぶ言語: JavaScript（ブラウザ内で完結。サーバーでユーザーコードは実行しません）
- スタック: Next.js 16 (App Router / TypeScript)
- UI: 日本語
- 8 ステップ: console.log → 変数 → 文字列連結 → 計算 → 配列 → ランダム → if 分岐 → 動くアプリ完成

## 安全なコード実行の仕組み

- console 出力のステップ: **Web Worker** で実行。別スレッドなので無限ループでも UI が固まらず、
  2 秒で `worker.terminate()` してタイムアウト表示します（`lib/runner.ts`）。
- 最終ステップの DOM 操作: `sandbox="allow-scripts"`（same-origin なし）の **iframe** で隔離実行します。

## ローカル開発

```bash
npm install
npm run dev      # http://localhost:3000
```

本番ビルドと起動:

```bash
npm run build
npm run start
```

## Docker（Cloud Run 用）

`next.config.ts` で `output: "standalone"` を指定済み。マルチステージ Dockerfile を同梱しています。

```bash
docker build -t coding-trial .
docker run -p 8080:8080 -e PORT=8080 coding-trial
# http://localhost:8080
```

## Cloud Run へのデプロイ

ソースから直接デプロイ（Cloud Build がコンテナをビルド）:

```bash
gcloud run deploy coding-trial \
  --source . \
  --region asia-northeast1 \
  --allow-unauthenticated
```

> プロジェクトは `gcloud config set project <PROJECT_ID>` で設定してください。
> 公開サイトにする場合は `--allow-unauthenticated` を付けます。

## 主要ファイル

| パス | 役割 |
| --- | --- |
| `lib/steps.ts` | 各ステップの説明・初期コード・ヒント・合格判定 |
| `lib/runner.ts` | Web Worker 実行 / サンドボックス iframe の HTML 生成 |
| `components/ExperienceApp.tsx` | 全体の状態管理・進捗（localStorage 保存） |
| `components/CodeEditor.tsx` | CodeMirror エディタ |
| `components/OutputConsole.tsx` | console 出力の表示 |
| `components/SandboxRunner.tsx` | 最終ステップの iframe 表示 |
