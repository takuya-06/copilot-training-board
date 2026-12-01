# CLAUDE.md

Day2 で使う Claude エージェント向けのルール。
プロジェクトの概要とコマンドは AGENTS.md を読む。

@AGENTS.md

## このリポジトリのルール

- 日本語で答える
- `logic.js` は DOM に触れない。画面の処理は `app.js` に書く
- エラーメッセージは日本語で、`AC.md` の文言と一字一句そろえる
- 依存パッケージを追加しない
- `tests/` のテストは変更しない。変更が必要だと考えたら、理由を報告して止まる
- 変更したら `npm test` を実行し、`Tests` 行の結果を報告する

Day1 で使った Copilot 向けの同じルールは `.github/copilot-instructions.md` にある。
ルールを変えるときは両方をそろえる。
