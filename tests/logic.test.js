import { describe, it, expect } from 'vitest';
import { parseTime, formatTime, initialReservations } from '../logic.js';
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

describe('初期データ', () => {
  it('会議室Aの予約は3件', () => {
    const roomA = config.rooms[0];
    const count = initialReservations.filter((r) => r.roomId === roomA.id).length;
    expect(count).toBe(3);
  });
});
