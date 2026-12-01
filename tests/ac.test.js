import { describe, it, expect } from 'vitest';
import { validateReservation, isOverlapping, calcOccupancyRate } from '../logic.js';
import { config } from '../config.js';

const valid = { roomId: 'room-a', start: '09:00', end: '10:00', title: 'テスト会議' };

describe('AC-001-1: 会議名が空の場合', () => {
  it('ok: false と「会議名を入力してください」を返す', () => {
    expect(validateReservation({ ...valid, title: '' }, config)).toEqual({ ok: false, message: '会議名を入力してください' });
  });
  it('空白だけの会議名も空とみなす', () => {
    expect(validateReservation({ ...valid, title: '   ' }, config).ok).toBe(false);
  });
});

describe('AC-001-2: 開始時刻が終了時刻より後の場合', () => {
  it('ok: false と「開始時刻が終了時刻より後になっています」を返す', () => {
    expect(validateReservation({ ...valid, start: '14:00', end: '10:00' }, config))
      .toEqual({ ok: false, message: '開始時刻が終了時刻より後になっています' });
  });
});

describe('AC-001-3: 正常な入力の場合', () => {
  it('ok: true と空のメッセージを返す', () => {
    expect(validateReservation(valid, config)).toEqual({ ok: true, message: '' });
  });
});

describe('AC-001-4: 開始時刻と終了時刻が同じ場合', () => {
  it('ok: false と「終了時刻は開始時刻より後にしてください」を返す', () => {
    expect(validateReservation({ ...valid, start: '10:00', end: '10:00' }, config))
      .toEqual({ ok: false, message: '終了時刻は開始時刻より後にしてください' });
  });
});

describe('AC-001-5: 営業時間外の場合', () => {
  it('営業開始より前にかかる予約は ok: false', () => {
    expect(validateReservation({ ...valid, start: '08:00', end: '09:30' }, config))
      .toEqual({ ok: false, message: '営業時間内（09:00〜18:00）で予約してください' });
  });
  it('営業終了より後にかかる予約は ok: false', () => {
    expect(validateReservation({ ...valid, start: '17:30', end: '18:30' }, config).ok).toBe(false);
  });
  it('営業時間ちょうど（09:00〜18:00）は ok: true', () => {
    expect(validateReservation({ ...valid, start: '09:00', end: '18:00' }, config).ok).toBe(true);
  });
});

describe('AC-001-6: 存在しない会議室の場合', () => {
  it('ok: false と「会議室を選択してください」を返す', () => {
    expect(validateReservation({ ...valid, roomId: 'room-z' }, config))
      .toEqual({ ok: false, message: '会議室を選択してください' });
  });
});

describe('AC-002-2: 稼働率の計算', () => {
  const reservations = [
    { roomId: 'room-a', start: '09:00', end: '10:00' },
    { roomId: 'room-a', start: '11:00', end: '12:00' },
    { roomId: 'room-a', start: '14:00', end: '16:00' },
    { roomId: 'room-b', start: '09:00', end: '18:00' },
  ];
  it('9時間のうち4時間なら 4/9 を返す（表示は 44%）', () => {
    const rate = calcOccupancyRate(reservations, 'room-a', config);
    expect(rate).toBeCloseTo(4 / 9);
    expect(Math.round(rate * 100)).toBe(44);
  });
  it('他の会議室の予約は集計に含めない', () => {
    expect(calcOccupancyRate(reservations, 'room-b', config)).toBe(1);
  });
});

describe('AC-002-3: 予約がない場合の稼働率', () => {
  it('予約がない会議室は 0 を返す', () => {
    expect(calcOccupancyRate([], 'room-c', config)).toBe(0);
  });
});

describe('AC-003-1: 完全に重なる場合', () => {
  it('true を返す', () => {
    expect(isOverlapping({ roomId: 'room-a', start: '09:00', end: '10:00' }, { roomId: 'room-a', start: '09:00', end: '10:00' })).toBe(true);
  });
});

describe('AC-003-2: 一部が重なる場合', () => {
  it('true を返す', () => {
    expect(isOverlapping({ roomId: 'room-a', start: '10:00', end: '12:00' }, { roomId: 'room-a', start: '09:00', end: '11:00' })).toBe(true);
  });
  it('一方が他方を含む場合も true を返す', () => {
    expect(isOverlapping({ roomId: 'room-a', start: '10:00', end: '10:30' }, { roomId: 'room-a', start: '09:00', end: '11:00' })).toBe(true);
  });
});

describe('AC-003-3: 終了と開始が接する場合（重複なし）', () => {
  it('false を返す', () => {
    expect(isOverlapping({ roomId: 'room-a', start: '10:00', end: '11:00' }, { roomId: 'room-a', start: '09:00', end: '10:00' })).toBe(false);
  });
});

describe('AC-003-4: 会議室が異なる場合', () => {
  it('false を返す', () => {
    expect(isOverlapping({ roomId: 'room-b', start: '09:00', end: '10:00' }, { roomId: 'room-a', start: '09:00', end: '10:00' })).toBe(false);
  });
});
