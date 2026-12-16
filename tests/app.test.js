// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const html = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8');

function clickReservation(title) {
  const bar = [...document.querySelectorAll('.reservation-bar')]
    .find((element) => element.textContent === title);
  expect(bar).toBeDefined();
  bar.click();
}

function submitEdit() {
  document.getElementById('edit-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

beforeEach(async () => {
  vi.resetModules();
  document.body.innerHTML = new DOMParser().parseFromString(html, 'text/html').body.innerHTML;
  const dialog = document.getElementById('reservation-dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  await import('../app.js');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('予約の変更・削除', () => {
  it('更新画面では新規予約と同じ時刻の選択肢から予約済みの時刻を表示する', () => {
    clickReservation('顧客打ち合わせ');
    for (const [editId, addId, selected] of [
      ['edit-start', 'start', '14:00'],
      ['edit-end', 'end', '15:30'],
    ]) {
      const edit = document.getElementById(editId);
      const add = document.getElementById(addId);
      expect(edit.tagName).toBe('SELECT');
      expect([...edit.options].map((option) => [option.value, option.textContent]))
        .toEqual([...add.options].map((option) => [option.value, option.textContent]));
      expect(edit.value).toBe(selected);
    }
  });

  it('確認を取り消すと予約を残し、確認すると対象だけ削除して稼働率を更新する', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    clickReservation('朝会');
    const dialog = document.getElementById('reservation-dialog');
    expect(dialog.open).toBe(true);
    expect(document.getElementById('edit-start').value).toBe('09:00');
    expect(document.getElementById('edit-end').value).toBe('10:00');
    const occupancy = document.getElementById('occupancy-list');
    expect(occupancy.textContent).toContain('会議室A: 39%');
    const roomAChart = occupancy.querySelector('[aria-label="会議室Aの稼働率"]');
    expect(roomAChart.getAttribute('role')).toBe('meter');
    expect(roomAChart.getAttribute('aria-valuenow')).toBe('39');
    expect(roomAChart.querySelector('.occupancy-fill').style.width).toBe('39%');

    document.getElementById('delete-reservation').click();
    expect(confirm).toHaveBeenCalledWith('「朝会」（09:00〜10:00）を削除しますか？');
    expect(dialog.open).toBe(true);
    expect(document.querySelectorAll('.reservation-bar')).toHaveLength(5);
    expect(occupancy.textContent).toContain('会議室A: 39%');

    document.getElementById('delete-reservation').click();
    expect(dialog.open).toBe(false);
    expect([...document.querySelectorAll('.reservation-bar')].map((bar) => bar.textContent))
      .toEqual(['設計レビュー', '顧客打ち合わせ', '1on1', '採用面談']);
    expect(occupancy.textContent).toContain('会議室A: 28%');
    expect(occupancy.querySelector('[aria-label="会議室Aの稼働率"]').getAttribute('aria-valuenow')).toBe('28');
    expect(document.getElementById('form-message').textContent).toContain('削除しました');
  });

  it('キャンセルは変更や削除を行わず、次に開く予約の時刻を表示する', () => {
    clickReservation('朝会');
    document.getElementById('edit-title').value = '変更しない会議名';
    document.getElementById('edit-start').value = '10:00';
    document.getElementById('cancel-edit').click();
    expect(document.querySelectorAll('.reservation-bar')).toHaveLength(5);

    clickReservation('設計レビュー');
    expect(document.getElementById('edit-title').value).toBe('設計レビュー');
    expect(document.getElementById('edit-start').value).toBe('11:00');
    expect(document.getElementById('edit-end').value).toBe('12:00');
  });

  it('会議名と時刻を更新し、再度開いたときにも変更を表示する', () => {
    clickReservation('朝会');
    const title = document.getElementById('edit-title');
    expect(title.value).toBe('朝会');
    expect(title.maxLength).toBe(document.getElementById('title').maxLength);
    title.value = '  新しい会議名  ';
    document.getElementById('edit-end').value = '12:00';
    submitEdit();
    expect(document.getElementById('edit-message').textContent).toContain('重複');
    expect(document.querySelector('.reservation-bar').textContent).toBe('朝会');
    document.getElementById('edit-end').value = '10:30';
    submitEdit();

    const bar = [...document.querySelectorAll('.reservation-bar')]
      .find((element) => element.textContent === '新しい会議名');
    expect(bar.title).toBe('新しい会議名（09:00〜10:30）');
    expect(document.getElementById('form-message').textContent).toContain('新しい会議名');
    clickReservation('新しい会議名');
    expect(title.value).toBe('新しい会議名');
    expect(document.getElementById('edit-end').value).toBe('10:30');
  });

  it('空白の会議名は新規予約と同様に「空」として更新する', () => {
    clickReservation('朝会');
    document.getElementById('edit-title').value = '  ';
    submitEdit();

    clickReservation('空');
    expect(document.getElementById('edit-title').value).toBe('空');
  });

  it('更新時に逆順の時刻と他の予約との重複を拒否し、有効な変更を反映する', () => {
    clickReservation('朝会');
    const start = document.getElementById('edit-start');
    const end = document.getElementById('edit-end');
    const message = document.getElementById('edit-message');
    start.value = '10:00';
    end.value = '09:30';
    submitEdit();
    expect(message.textContent).toContain('終了時刻は開始時刻より後');

    start.value = '11:00';
    end.value = '12:00';
    submitEdit();
    expect(message.textContent).toContain('重複');

    start.value = '09:00';
    end.value = '10:30';
    submitEdit();
    expect(document.getElementById('reservation-dialog').open).toBe(false);
    expect(document.querySelector('.reservation-bar').title).toBe('朝会（09:00〜10:30）');
    expect(document.getElementById('occupancy-list').textContent).toContain('会議室A: 44%');
    clickReservation('朝会');
    expect(start.value).toBe('09:00');
    expect(end.value).toBe('10:30');
  });
});

describe('ボードからの予約追加', () => {
  it('空き枠をドラッグした時間帯と選択した会議名で予約を追加する', () => {
    document.getElementById('title').value = 'ドラッグ予約';
    const startSlot = document.querySelector('.slot[data-room-id="room-a"][data-slot-index="6"]');
    const endSlot = document.querySelector('.slot[data-room-id="room-a"][data-slot-index="7"]');

    startSlot.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
    endSlot.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0 }));

    const bar = [...document.querySelectorAll('.reservation-bar')]
      .find((element) => element.textContent === 'ドラッグ予約');
    expect(bar).toBeDefined();
    expect(bar.title).toBe('ドラッグ予約（12:00〜13:00）');
    expect(document.getElementById('room').value).toBe('room-a');
    expect(document.getElementById('form-message').textContent).toContain('12:00〜13:00');
    expect(document.querySelectorAll('.slot.is-selected')).toHaveLength(0);
  });

  it('予約と重なるドラッグは追加せず、エラーを表示する', () => {
    const startSlot = document.querySelector('.slot[data-room-id="room-a"][data-slot-index="0"]');
    const endSlot = document.querySelector('.slot[data-room-id="room-a"][data-slot-index="1"]');

    startSlot.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
    endSlot.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0 }));

    expect(document.querySelectorAll('.reservation-bar')).toHaveLength(5);
    expect(document.getElementById('form-message').textContent).toContain('重複');
    expect(document.getElementById('form-message').classList.contains('is-error')).toBe(true);
  });
});
