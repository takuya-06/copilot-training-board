# 設計メモ（overview）

PRD の機能を、どのファイルのどの関数で実現するかをまとめる。

## 構成

| 層 | ファイル | 役割 |
|----|----------|------|
| 設定 | `config.js` | 会議室一覧・営業時間（09:00〜18:00）・時間刻み（30分） |
| ロジック | `logic.js` | 時刻の変換・入力チェック・重複判定・稼働率。DOM に触れない |
| 画面 | `app.js` | 描画とフォーム処理。`logic.js` の関数を呼び、結果を表示する |
| テスト | `tests/*.test.js` | `logic.js` を対象にする（Vitest） |

## ロジックの関数

| 関数 | 入力 | 出力 | 状態 |
|------|------|------|------|
| `parseTime` | `'HH:MM'` | 0時からの経過分（例: `'09:30'` → 570） | 実装済み |
| `formatTime` | 経過分 | `'HH:MM'` | 実装済み |
| `validateReservation` | `reservation`, `config` | `{ ok: boolean, message: string }`。正常なら `{ ok: true, message: '' }` | 未実装（FR-001） |
| `calcOccupancyRate` | `reservations`, `roomId`, `config` | 0〜1 の割合（0.44 は 44%） | 未実装（FR-002） |
| `isOverlapping` | 予約 `a`, `b` | 重なっていれば `true` | 未実装（FR-003） |

## 画面とのつなぎ（app.js に実装済み）

- 予約の追加時に `validateReservation` → `isOverlapping`（既存の全予約と比較）の順に呼ぶ
- `validateReservation` が `ok: false` なら、その `message` をフォームの下に表示する
- 重複があれば「同じ会議室で時間帯が重複しています。」を表示する
- 稼働率は `Math.round(割合 × 100)` に「%」を付けて表示する
- 関数が未実装（例外を投げる）のあいだは、チェックをせずに追加し、稼働率は「—（未実装）」と表示する

## 予約データの形

```js
{ id: 'r1', roomId: 'room-a', start: '09:00', end: '10:00', title: '朝会' }
```
