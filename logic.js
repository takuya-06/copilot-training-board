// 予約ボードの純粋ロジック。
// このファイルは画面（DOM）に一切触れません。日付は扱わず、1日分のボードとして
// 「0時からの経過分」を表す整数だけで時刻を計算します。
//
// 予約データの形:
//   { id: string, roomId: string, start: 'HH:MM', end: 'HH:MM', title: string }
//
// 設定（config）の形:
//   { rooms: [{ id, name }], openTime: 'HH:MM', closeTime: 'HH:MM', slotMinutes: number }

/**
 * 'HH:MM' 形式の文字列を、0時からの経過分（整数）に変換する。
 * 例: '09:30' -> 570
 *
 * @param {string} str 'HH:MM' 形式の時刻文字列
 * @returns {number} 0時からの経過分
 * @throws {Error} 形式が不正な場合
 */
export function parseTime(str) {
  if (typeof str !== 'string') {
    throw new Error('時刻は文字列で指定してください');
  }
  const matched = /^(\d{1,2}):(\d{2})$/.exec(str.trim());
  if (!matched) {
    throw new Error(`時刻の形式が不正です: ${str}`);
  }
  const hours = Number(matched[1]);
  const minutes = Number(matched[2]);
  if (hours > 23 || minutes > 59) {
    throw new Error(`時刻の値が範囲外です: ${str}`);
  }
  return hours * 60 + minutes;
}

/**
 * 0時からの経過分を 'HH:MM' 形式の文字列に変換する。parseTime の逆変換。
 * 例: 570 -> '09:30'
 *
 * @param {number} totalMinutes 0時からの経過分
 * @returns {string} 'HH:MM' 形式の時刻文字列
 */
export function formatTime(totalMinutes) {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) {
    throw new Error(`分の値が不正です: ${totalMinutes}`);
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.floor(totalMinutes % 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * 予約1件の入力チェックを行う。
 *
 * 期待する戻り値: { ok: boolean, message: string }
 *   - 問題がなければ { ok: true, message: '' }
 *   - 問題があれば { ok: false, message: '<利用者に見せる日本語のメッセージ>' }
 *
 * @param {{roomId: string, start: string, end: string, title: string}} reservation 検査する予約
 * @param {{rooms: Array<{id: string, name: string}>, openTime: string, closeTime: string, slotMinutes: number}} config ボードの構成設定
 * @returns {{ok: boolean, message: string}}
 */
export function validateReservation(reservation, config) {
  if (!reservation.title || reservation.title.trim() === '') {
    return { ok: false, message: '会議名を入力してください' };
  }

  const start = parseTime(reservation.start);
  const end = parseTime(reservation.end);
  if (start > end) {
    return { ok: false, message: '開始時刻が終了時刻より後になっています' };
  }
  if (start === end) {
    return { ok: false, message: '終了時刻は開始時刻より後にしてください' };
  }

  if (start < parseTime(config.openTime) || end > parseTime(config.closeTime)) {
    return { ok: false, message: `営業時間内（${config.openTime}〜${config.closeTime}）で予約してください` };
  }

  if (!config.rooms.some((room) => room.id === reservation.roomId)) {
    return { ok: false, message: '会議室を選択してください' };
  }

  return { ok: true, message: '' };
}

/**
 * 2件の予約が時間帯として重なっているかを判定する。
 *
 * 判定の前提:
 *   - 会議室（roomId）が異なる場合は重なりとみなさない。
 *   - 時間帯は [start, end) として扱い、端点が接するだけ（例: 9:00-10:00 と 10:00-11:00）は
 *     重なりとみなさない。
 *
 * @param {{roomId: string, start: string, end: string}} a 予約A
 * @param {{roomId: string, start: string, end: string}} b 予約B
 * @returns {boolean} 重なっていれば true
 */
export function isOverlapping(a, b) {
  if (a.roomId !== b.roomId) {
    return false;
  }
  return parseTime(a.start) < parseTime(b.end) && parseTime(a.end) > parseTime(b.start);
}

/**
 * 指定した会議室の稼働率を求める。
 *
 * 期待する戻り値: 0 以上 1 以下の割合（パーセントではありません。0.25 は 25% を表します）。
 * 分母は営業時間の長さ（closeTime - openTime）、分子はその会議室の予約時間の合計です。
 *
 * @param {Array<{roomId: string, start: string, end: string}>} reservations 予約の一覧
 * @param {string} roomId 対象の会議室 id
 * @param {{openTime: string, closeTime: string}} config ボードの構成設定
 * @returns {number} 稼働率（0〜1）
 */
export function calcOccupancyRate(reservations, roomId, config) {
  const reservedMinutes = reservations
    .filter((r) => r.roomId === roomId)
    .reduce((sum, r) => sum + (parseTime(r.end) - parseTime(r.start)), 0);
  const businessMinutes = parseTime(config.closeTime) - parseTime(config.openTime);
  return reservedMinutes / businessMinutes;
}

/**
 * ボードの初期表示に使う予約データ（1日分・時刻のみ）。
 * 会議室A にはちょうど3件の予約が入っています。
 */
export const initialReservations = [
  { id: 'r1', roomId: 'room-a', start: '09:00', end: '10:00', title: '朝会' },
  { id: 'r2', roomId: 'room-a', start: '11:00', end: '12:00', title: '設計レビュー' },
  { id: 'r3', roomId: 'room-a', start: '14:00', end: '15:30', title: '顧客打ち合わせ' },
  { id: 'r4', roomId: 'room-b', start: '13:00', end: '14:00', title: '1on1' },
  { id: 'r5', roomId: 'room-c', start: '09:30', end: '10:30', title: '採用面談' },
];
