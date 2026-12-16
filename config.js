// 予約ボードの構成設定。
// ボードの見た目・時間軸・会議室一覧は、すべてこのファイルの値から組み立てられます。
// 会議室の追加や営業時間・時間刻みの変更は、このファイルの編集だけで完結させてください。

export const config = {
  // 会議室の一覧。id は予約データとの紐付けに使う識別子（画面には表示しません）。
  rooms: [
    { id: 'room-a', name: '会議室A' },
    { id: 'room-b', name: '会議室B' },
    { id: 'room-c', name: '会議室C' },
    { id: 'room-d', name: '会議室D' },
  ],

  // 営業開始時刻（HH:MM）
  openTime: '09:00',

  // 営業終了時刻（HH:MM）
  closeTime: '18:00',

  // 時間刻み（分）。ボードの1マスの幅と、フォームの選択肢の粒度を決めます。
  slotMinutes: 30,
};

export default config;
