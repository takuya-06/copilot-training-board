---
description: Tasks.md の Task を1件、TDD（RED → GREEN）で実装する
argument-hint: Task-001-1
---

`Tasks.md` の **$ARGUMENTS** を、`testing-conventions.md` の RED → GREEN の原則で実装する。

## 手順

1. `Tasks.md` の該当 Task に「説明」「関連AC」「詳細」がそろっているか確かめる。
   足りなければ実装せず、何が足りないかを報告して止まる。
2. `npm test` を実行し、関連 AC のテストが失敗する（RED）ことを確かめる。
   すでに通っている場合は、実装済みと報告して止まる。
3. Task の「詳細」に沿って実装する。対象の Task 以外の変更はしない。
4. `npm test` を実行し、すべてのテストが通る（GREEN）ことを確かめる。
5. 変更したファイルと、`Tests` 行の結果を報告する。

`npm test` は単体で実行する（`| grep` や `; git status` など、ほかのコマンドとつなげない）。
単体なら確認なしで実行できる設定にしてある。

## 禁止事項

- `tests/` のテストを変更しない。変更が必要だと考えたら、理由と変更案を報告して止まる。
- 依存パッケージを追加しない。
