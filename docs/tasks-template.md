# Tasks.md の書き方

`Tasks.md` はリポジトリの直下に作る。Task は「説明・関連AC・詳細」の3つで1件。
関連 AC が書けない Task は、AC が足りないサイン。

## 形式

```markdown
## FR-003: 予約の重複判定

関連テスト: `tests/ac.test.js` の "AC-003-" で始まる describe

### Task-003-1: isOverlapping 関数の実装
- **説明**: logic.js に isOverlapping を実装する
- **関連AC**: AC-003-1, AC-003-2, AC-003-3, AC-003-4
- **詳細**:
  - roomId が異なる場合は false を返す
  - （判定の条件を、AC と overview.md から具体的に書く）
```

## 実装の順番

最後に「実装順序」の節を置き、Task ID を上から並べる。
画面とのつなぎ（app.js）は実装済みなので、画面側の Task は「ボードで確認する」だけでよい。
