import { describe, it, expect } from 'vitest';
import {
  parseTime,
  formatTime,
  validateReservation,
  initialReservations,
} from '../logic.js';
import { config } from '../config.js';

describe('parseTime', () => {
  it("'HH:MM' を 0時からの経過分に変換する", () => {
    expect(parseTime('00:00')).toBe(0);
    expect(parseTime('09:30')).toBe(570);
    expect(parseTime('18:00')).toBe(1080);
  });

  it('形式が不正な文字列は例外になる', () => {
    expect(() => parseTime('9時30分')).toThrow();
  });
});

describe('formatTime', () => {
  it('経過分を HH:MM に戻せる', () => {
    expect(formatTime(parseTime(config.openTime))).toBe(config.openTime);
  });
});

describe('validateReservation', () => {
  const reservation = {
    roomId: config.rooms[0].id,
    start: '09:30',
    end: '10:30',
    title: '定例会議',
  };

  it('正しい予約を受け付ける', () => {
    expect(validateReservation(reservation, config)).toEqual({ ok: true, message: '' });
  });

  it('会議名が空の場合は拒否する', () => {
    const result = validateReservation({ ...reservation, title: '  ' }, config);
    expect(result.ok).toBe(false);
    expect(result.message).toBeTruthy();
  });

  it('存在しない会議室を拒否する', () => {
    expect(validateReservation({ ...reservation, roomId: 'unknown' }, config).ok).toBe(false);
  });

  it('不正な時刻、営業時間外、逆順または刻み外の予約を拒否する', () => {
    expect(validateReservation({ ...reservation, start: 'invalid' }, config).ok).toBe(false);
    expect(validateReservation({ ...reservation, start: '08:30' }, config).ok).toBe(false);
    expect(validateReservation({ ...reservation, start: '10:30', end: '09:30' }, config).ok).toBe(false);
    expect(validateReservation({ ...reservation, start: '09:10' }, config).ok).toBe(false);
  });
});

describe('初期データ', () => {
  it('会議室Aの予約は3件', () => {
    const roomA = config.rooms[0];
    const count = initialReservations.filter((r) => r.roomId === roomA.id).length;
    expect(count).toBe(3);
  });
});
