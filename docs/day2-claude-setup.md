# Day2：Claude エージェントの準備

Day2 は、Copilot のチャット画面から **Claude エージェント** を使います。
API キーは研修当日の朝に講師から受け取ります。

## 1. API キーを Codespaces の Secrets に登録する

1. ブラウザで https://github.com/settings/codespaces を開く
2. ［Codespaces secrets］の［New secret］を押す
3. Name に `ANTHROPIC_API_KEY`、Value に受け取ったキーを入れる
4. ［Repository access］で、研修用に Fork したリポジトリを選び、［Add secret］を押す

キーはチャット欄・ファイル・画面共有に出さない。Secrets 以外の場所には書かない。

## 2. Codespace に反映する

- 開いている Codespace の右下に「シークレットが更新された」旨の通知が出たら、再読み込みする
- 通知が出なければ、github.com/codespaces の一覧から Codespace を停止し、もう一度開く
- ターミナルで次を実行し、`set` と出れば反映できている（キーそのものは表示しない）

```bash
test -n "$ANTHROPIC_API_KEY" && echo set || echo missing
```

## 3. チャットを Claude に切り替える

**必ず `feat/day2` に切り替えてから**行う。`CLAUDE.md` と `.claude/` は `day2-start` にしかなく、
Claude のチャットは始めた時点のファイルしか読まない。

1. ターミナルでブランチが `feat/day2` になっていることを確かめる（`git branch --show-current`）
2. `F1` →「Developer: Reload Window」で再読み込みする
3. チャットの **＋（新しいチャット）** を押し、エージェントを **Claude**、モデルを **Sonnet** にする
4. 「CLAUDE.md のルールを3つ挙げて」と聞き、ルールが答えられれば準備完了
5. 入力欄に `/` と打ち、一覧に `tdd` が出ることを確かめる

ルールを答えられない、`/tdd` が出ない、`tests/` を書き換えようとする、`day1-start` に移ろうとする
ときは、ルールが読み込まれていない。手順 1〜3 をやり直す。

## Copilot との違い

| 項目 | Day1（Copilot） | Day2（Claude） |
|------|-----------------|----------------|
| いつも効くルール | `.github/copilot-instructions.md` | `CLAUDE.md` |
| 定型の依頼 | `.github/prompts/*.prompt.md` | `.claude/commands/*.md` |
| 許可するコマンドなど | VS Code の設定 | `.claude/settings.json` |
| 料金 | Copilot の契約 | API キーの従量課金 |
