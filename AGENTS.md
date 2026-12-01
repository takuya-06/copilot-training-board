# AGENTS.md

## 概要

研修用の会議室予約ボード（HTML/CSS/JavaScript、ES Modules）。ビルドは不要。

## コマンド

| コマンド | 説明 |
|----------|------|
| `npm test` | テストを実行する（Vitest） |
| `python3 -m http.server 3000` | プレビュー用のサーバーを起動する |

## 構成

- `logic.js`：時刻の変換・入力チェック・重複判定・稼働率（DOM に触れない）
- `app.js`：描画とフォーム処理
- `config.js`：会議室一覧・営業時間・時間刻み
- `tests/`：テスト

## 開発の進め方

- 仕様は `PRD.md`、完成の基準は `AC.md`、設計は `overview.md`、作業の分解は `Tasks.md` にある
- 実装は `Tasks.md` の Task 単位で、`testing-conventions.md` の RED → GREEN に従う
- `tests/` のテストは変更しない
- TDD の手順は、Copilot では `/tdd`（`.github/prompts/tdd.prompt.md`）、Claude では `/tdd`（`.claude/commands/tdd.md`）で呼び出す
