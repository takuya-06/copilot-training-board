// 画面（DOM）まわりの処理はすべてこのファイルにまとめています。
// 時刻の計算や判定ロジックは logic.js、ボードの構成は config.js が持ちます。

import { config } from './config.js';
import {
  parseTime,
  formatTime,
  validateReservation,
  isOverlapping,
  calcOccupancyRate,
  initialReservations,
} from './logic.js';

// 画面上の予約データ（ページを再読み込みすると初期状態に戻ります）
let reservations = initialReservations.map((item) => ({ ...item }));
let nextId = reservations.length + 1;

const boardElement = document.getElementById('board');
const boardNoteElement = document.getElementById('board-note');
const occupancyListElement = document.getElementById('occupancy-list');
const formElement = document.getElementById('reservation-form');
const roomSelect = document.getElementById('room');
const startSelect = document.getElementById('start');
const endSelect = document.getElementById('end');
const titleInput = document.getElementById('title');
const formMessageElement = document.getElementById('form-message');

// ---------------------------------------------------------------------------
// 未実装ロジックの呼び出しガード
// logic.js の未実装関数（例外を投げる）を呼んでも画面が壊れないようにするための
// ラッパーです。実装が完了すると自動的に結果が使われるようになります。
// ---------------------------------------------------------------------------

function callLogic(fn, args) {
  try {
    return { implemented: true, value: fn(...args) };
  } catch (error) {
    return { implemented: false, value: undefined, error };
  }
}

// ---------------------------------------------------------------------------
// 時間軸の組み立て（config.js の設定から算出）
// ---------------------------------------------------------------------------

function buildSlots() {
  const openMinutes = parseTime(config.openTime);
  const closeMinutes = parseTime(config.closeTime);
  const step = config.slotMinutes;
  const slots = [];
  for (let minutes = openMinutes; minutes + step <= closeMinutes; minutes += step) {
    slots.push(minutes);
  }
  return { openMinutes, closeMinutes, step, slots };
}

// ---------------------------------------------------------------------------
// ボードの描画
// ---------------------------------------------------------------------------

function renderBoard() {
  const { openMinutes, step, slots } = buildSlots();
  boardElement.textContent = '';
  boardElement.style.setProperty('--slot-count', String(slots.length));

  // 見出し行（時刻ラベル）
  const headerRow = document.createElement('div');
  headerRow.className = 'board-row board-row-header';
  const headerLabel = document.createElement('div');
  headerLabel.className = 'room-name';
  headerLabel.textContent = '会議室';
  headerRow.appendChild(headerLabel);

  const headerTrack = document.createElement('div');
  headerTrack.className = 'track';
  slots.forEach((minutes, index) => {
    const cell = document.createElement('div');
    cell.className = 'time-label';
    cell.style.gridColumn = String(index + 1);
    const showLabel = step >= 60 || minutes % 60 === 0;
    cell.textContent = showLabel ? formatTime(minutes) : '';
    headerTrack.appendChild(cell);
  });
  headerRow.appendChild(headerTrack);
  boardElement.appendChild(headerRow);

  // 会議室ごとの行
  config.rooms.forEach((room) => {
    const row = document.createElement('div');
    row.className = 'board-row';

    const name = document.createElement('div');
    name.className = 'room-name';
    name.textContent = room.name;
    row.appendChild(name);

    const track = document.createElement('div');
    track.className = 'track';

    slots.forEach((_minutes, index) => {
      const cell = document.createElement('div');
      cell.className = 'slot';
      cell.style.gridColumn = String(index + 1);
      track.appendChild(cell);
    });

    reservations
      .filter((reservation) => reservation.roomId === room.id)
      .forEach((reservation) => {
        const bar = createBar(reservation, openMinutes, step, slots.length);
        if (bar) {
          track.appendChild(bar);
        }
      });

    row.appendChild(track);
    boardElement.appendChild(row);
  });

  boardNoteElement.textContent = `${config.openTime}〜${config.closeTime} / ${config.slotMinutes}分刻み`;
}

function createBar(reservation, openMinutes, step, slotCount) {
  const startMinutes = parseTime(reservation.start);
  const endMinutes = parseTime(reservation.end);
  const startIndex = Math.floor((startMinutes - openMinutes) / step);
  const endIndex = Math.ceil((endMinutes - openMinutes) / step);
  const clampedStart = Math.max(0, startIndex);
  const clampedEnd = Math.min(slotCount, endIndex);
  if (clampedEnd <= clampedStart) {
    return null;
  }

  const bar = document.createElement('div');
  bar.className = 'reservation-bar';
  bar.style.gridColumn = `${clampedStart + 1} / ${clampedEnd + 1}`;
  bar.textContent = reservation.title;
  bar.title = `${reservation.title}（${reservation.start}〜${reservation.end}）`;
  return bar;
}

// ---------------------------------------------------------------------------
// 稼働率の表示
// ---------------------------------------------------------------------------

function renderOccupancy() {
  occupancyListElement.textContent = '';
  config.rooms.forEach((room) => {
    const item = document.createElement('li');
    const value = document.createElement('span');
    value.className = 'occupancy-value';

    // 【フック】calcOccupancyRate が実装されると、ここに稼働率が表示されます。
    const result = callLogic(calcOccupancyRate, [reservations, room.id, config]);
    value.textContent = result.implemented
      ? `${Math.round(result.value * 100)}%`
      : '—（未実装）';

    item.textContent = `${room.name}: `;
    item.appendChild(value);
    occupancyListElement.appendChild(item);
  });
}

// ---------------------------------------------------------------------------
// フォーム
// ---------------------------------------------------------------------------

function renderFormOptions() {
  const { openMinutes, closeMinutes, step } = buildSlots();

  roomSelect.textContent = '';
  config.rooms.forEach((room) => {
    const option = document.createElement('option');
    option.value = room.id;
    option.textContent = room.name;
    roomSelect.appendChild(option);
  });

  startSelect.textContent = '';
  for (let minutes = openMinutes; minutes + step <= closeMinutes; minutes += step) {
    startSelect.appendChild(createTimeOption(minutes));
  }

  endSelect.textContent = '';
  for (let minutes = openMinutes + step; minutes <= closeMinutes; minutes += step) {
    endSelect.appendChild(createTimeOption(minutes));
  }
}

function createTimeOption(minutes) {
  const option = document.createElement('option');
  const label = formatTime(minutes);
  option.value = label;
  option.textContent = label;
  return option;
}

function showMessage(text, kind) {
  formMessageElement.textContent = text;
  formMessageElement.className = 'form-message';
  if (kind) {
    formMessageElement.classList.add(kind === 'error' ? 'is-error' : 'is-success');
  }
}

function handleSubmit(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const candidate = {
    id: `r${nextId}`,
    roomId: roomSelect.value,
    start: startSelect.value,
    end: endSelect.value,
    title: title || '空',
  };

  // 【フック】validateReservation が実装されると、ここで入力チェックが働きます。
  const validation = callLogic(validateReservation, [candidate, config]);
  if (validation.implemented && validation.value && validation.value.ok === false) {
    showMessage(validation.value.message || '入力内容を確認してください。', 'error');
    return;
  }

  // 【フック】isOverlapping が実装されると、ここで重複チェックが働きます。
  const conflict = reservations.some((existing) => {
    const overlap = callLogic(isOverlapping, [candidate, existing]);
    return overlap.implemented && overlap.value === true;
  });
  if (conflict) {
    showMessage('同じ会議室で時間帯が重複しています。', 'error');
    return;
  }

  reservations = reservations.concat(candidate);
  nextId += 1;

  renderBoard();
  renderOccupancy();
  showMessage(
    `${roomSelect.options[roomSelect.selectedIndex].textContent} ${candidate.start}〜${candidate.end}「${candidate.title}」を追加しました。`,
    'success',
  );
  titleInput.value = '';
}

// ---------------------------------------------------------------------------
// 初期化
// ---------------------------------------------------------------------------

renderFormOptions();
renderBoard();
renderOccupancy();
formElement.addEventListener('submit', handleSubmit);
