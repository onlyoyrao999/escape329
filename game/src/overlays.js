// HUD, inventory bar, message toast, and the close-up overlays:
// painting, clock dial, bookshelf, keypad safe, note, intro and win.
import { BOOKS, ITEM_INFO, elapsedMs, fmtTime, has, locksDone } from './state.js';
import { circ, drawClockFace, drawItemIcon, drawTowerPainting, label, rr } from './room-art.js';

export const HUD_BUTTONS = [
  { id: 'hint', x: 1052, y: 13, w: 96, h: 38, text: 'HINT  (H)' },
  { id: 'restart', x: 1158, y: 13, w: 104, h: 38, text: 'RESTART (R)' },
];
export const CLOSE_BTN = { x: 906, y: 108, w: 40, h: 40 };
export const KEYPAD_KEYS = [];
for (let i = 0; i < 9; i++) KEYPAD_KEYS.push({ d: String(i + 1), x: 548 + (i % 3) * 68, y: 356 + Math.floor(i / 3) * 62, w: 58, h: 52 });
KEYPAD_KEYS.push({ d: 'C', x: 548, y: 542, w: 58, h: 52 });
KEYPAD_KEYS.push({ d: '0', x: 616, y: 542, w: 58, h: 52 });
KEYPAD_KEYS.push({ d: '⌫', x: 684, y: 542, w: 58, h: 52 });
export const DIAL_BUTTONS = [
  { id: 'h-', x: 470, y: 470, w: 62, h: 52, text: 'H −' },
  { id: 'h+', x: 542, y: 470, w: 62, h: 52, text: 'H +' },
  { id: 'm-', x: 676, y: 470, w: 62, h: 52, text: 'M −' },
  { id: 'm+', x: 748, y: 470, w: 62, h: 52, text: 'M +' },
  { id: 'wind', x: 560, y: 540, w: 160, h: 54, text: 'WIND IT' },
];
export const BEGIN_BTN = { x: 540, y: 540, w: 200, h: 56 };
const SLOT_ITEMS = ['brassKey', 'crank', 'note', 'magnifier', 'silverKey'];
export function slotRect(i) { return { x: 356 + i * 118, y: 714, w: 106, h: 74 }; }

function button(c, b, hot, fill = '#2c3a5e') {
  c.fillStyle = hot ? '#3d5080' : fill; rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
  c.strokeStyle = '#c9a25a'; c.lineWidth = 1.6; rr(c, b.x, b.y, b.w, b.h, 9); c.stroke();
  label(c, b.text, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, '#f2e7c8');
}
function padlock(c, x, y, open) {
  c.strokeStyle = open ? '#7fe0c3' : '#e8cf96'; c.lineWidth = 4;
  c.beginPath(); c.arc(x, y - 4, 10, Math.PI, open ? Math.PI * 1.55 : Math.PI * 2); c.stroke();
  c.fillStyle = open ? '#2e6f6a' : '#8a6a34'; rr(c, x - 14, y - 4, 28, 24, 4); c.fill();
  c.fillStyle = '#141a2e'; circ(c, x, y + 6, 4); c.fill(); c.fillRect(x - 2, y + 6, 4, 8);
}

export function drawHud(c, s) {
  c.fillStyle = '#10162a'; c.fillRect(0, 0, 1280, 64);
  c.fillStyle = '#c9a25a'; c.fillRect(0, 62, 1280, 2);
  label(c, 'THE CLOCKMAKER’S VAULT', 22, 33, 24, '#f2e7c8', 'left');
  label(c, 'one room · three locks · get out before morning', 24, 53, 12.5, '#93a3c9', 'left', '400');
  label(c, '⏱ ' + fmtTime(elapsedMs(s)), 560, 33, 26, '#ffe9b0');
  const done = locksDone(s);
  for (let i = 0; i < 3; i++) padlock(c, 690 + i * 52, 30, i < done);
  label(c, done + ' / 3 locks', 690 + 52, 55, 12, '#93a3c9');
  label(c, 'hints ' + s.hintsUsed, 950, 33, 15, '#93a3c9');
  for (const b of HUD_BUTTONS) button(c, b, inside(s.mouse, b));
}
export function inside(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

export function drawInventory(c, s) {
  c.fillStyle = '#10162a'; c.fillRect(0, 704, 1280, 96);
  c.fillStyle = '#c9a25a'; c.fillRect(0, 704, 1280, 2);
  label(c, 'INVENTORY', 30, 736, 17, '#f2e7c8', 'left');
  label(c, 'click an item to inspect · click the room to use what you carry', 30, 762, 12.5, '#93a3c9', 'left', '400');
  SLOT_ITEMS.forEach((item, i) => {
    const r = slotRect(i), owned = has(s, item);
    c.fillStyle = owned ? '#1d2745' : '#141b31'; rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = s.selected === item ? '#ffd98a' : owned ? '#5a6c94' : '#2a3358';
    c.lineWidth = s.selected === item ? 3 : 1.6;
    if (!owned) c.setLineDash([5, 5]);
    rr(c, r.x, r.y, r.w, r.h, 10); c.stroke(); c.setLineDash([]);
    if (owned) {
      drawItemIcon(c, item, r.x + r.w / 2, r.y + 30, 1.05);
      label(c, ITEM_INFO[item].name, r.x + r.w / 2, r.y + 60, 13, '#f2e7c8');
    } else label(c, '?', r.x + r.w / 2, r.y + 38, 22, '#3d4a70');
  });
  label(c, 'Esc close · H hint · R restart', 1252, 752, 12.5, '#93a3c9', 'right', '400');
}

export function drawMessage(c, s, t) {
  if (!s.message || t > s.messageUntil) return;
  c.font = '600 19px Georgia, serif';
  const w = Math.min(1080, c.measureText(s.message).width + 56);
  const x = (1280 - w) / 2, y = 644;
  c.fillStyle = 'rgba(10,14,28,0.92)'; rr(c, x, y, w, 48, 12); c.fill();
  c.strokeStyle = '#c9a25a'; c.lineWidth = 1.6; rr(c, x, y, w, 48, 12); c.stroke();
  label(c, s.message, 640, y + 25, 19, '#f6ecd2');
}
export function drawTooltip(c, s) {
  if (!s.hover || s.overlay) return;
  c.font = '600 15px Georgia, serif';
  const w = c.measureText(s.hover).width + 28;
  const x = Math.min(1264 - w, Math.max(16, s.mouse.x + 16)), y = Math.max(76, s.mouse.y - 42);
  c.fillStyle = 'rgba(10,14,28,0.9)'; rr(c, x, y, w, 32, 8); c.fill();
  c.strokeStyle = 'rgba(201,162,90,0.7)'; rr(c, x, y, w, 32, 8); c.stroke();
  label(c, s.hover, x + w / 2, y + 17, 15, '#f6ecd2');
}

function panel(c, title, sub) {
  c.fillStyle = 'rgba(5,8,18,0.72)'; c.fillRect(0, 64, 1280, 640);
  c.fillStyle = '#18203c'; rr(c, 330, 96, 620, 540, 18); c.fill();
  c.strokeStyle = '#c9a25a'; c.lineWidth = 2.4; rr(c, 330, 96, 620, 540, 18); c.stroke();
  c.strokeStyle = 'rgba(201,162,90,0.35)'; c.lineWidth = 1; rr(c, 342, 108, 596, 516, 14); c.stroke();
  label(c, title, 640, 140, 30, '#f2e7c8');
  if (sub) label(c, sub, 640, 172, 16, '#aebadd', 'center', '400');
  c.fillStyle = '#2c3a5e'; rr(c, CLOSE_BTN.x, CLOSE_BTN.y, 40, 40, 10); c.fill();
  c.strokeStyle = '#c9a25a'; rr(c, CLOSE_BTN.x, CLOSE_BTN.y, 40, 40, 10); c.stroke();
  label(c, '✕', CLOSE_BTN.x + 20, CLOSE_BTN.y + 21, 19, '#f2e7c8');
}

function drawPaintingOverlay(c) {
  panel(c, '“The Tower, Stopped”', 'oil on board · the clockmaker’s own hand');
  drawTowerPainting(c, 430, 196, 420, 320);
  label(c, 'The painted tower clock stopped at 8:35 —', 640, 556, 20, '#ffe9b0');
  label(c, 'a clue hidden in plain sight, hanging over the desk.', 640, 586, 17, '#cfdaf5', 'center', '400');
}
function drawClockOverlay(c, s) {
  panel(c, 'The Grandfather Clock', has(s, 'crank') ? 'fit the crank and set the dial — arrows or buttons' : 'it has stopped. Something must wind it.');
  drawClockFace(c, 640, 322, 108, s.clockH, s.clockM);
  label(c, String(s.clockH).padStart(2, '0') + ' : ' + String(s.clockM).padStart(2, '0'),
    640, 452, 30, s.clockSolved ? '#7fe0c3' : '#ffe9b0');
  for (const b of DIAL_BUTTONS) button(c, b, inside(s.mouse, b), b.id === 'wind' ? '#2e6f6a' : '#2c3a5e');
}
function drawBooksOverlay(c, s) {
  panel(c, 'The Shelf, Up Close', s.booksRead ? 'through the magnifier, the spines confess their numbers' : 'tiny gilt numbers… too small to read bare-eyed');
  BOOKS.forEach((b, i) => {
    const x = 420 + i * 118, y = 214;
    c.fillStyle = b.color; rr(c, x, y, 92, 300, 6); c.fill();
    c.fillStyle = 'rgba(255,225,160,0.85)';
    c.fillRect(x + 10, y + 22, 72, 3); c.fillRect(x + 10, y + 272, 72, 3);
    c.save(); c.translate(x + 34, y + 150); c.rotate(-Math.PI / 2);
    label(c, b.title.toUpperCase(), 0, 0, 19, '#f6ecd2'); c.restore();
    c.fillStyle = '#10162a'; circ(c, x + 62, y + 240, 24); c.fill();
    c.strokeStyle = '#ffd98a'; c.lineWidth = 2; circ(c, x + 62, y + 240, 24); c.stroke();
    label(c, s.booksRead ? b.digit : '?', x + 62, y + 241, 30, '#ffe9b0');
    label(c, b.name, x + 46, y + 332, 16, '#cfdaf5');
  });
  label(c, s.booksRead ? 'red 2 · gold 9 · teal 5 · violet 1' : 'find a way to read them',
    640, 592, 20, s.booksRead ? '#7fe0c3' : '#aebadd');
}
function drawKeypadOverlay(c, s, t) {
  panel(c, 'The Safe Keypad', 'four digits · type them or tap the keys');
  const shake = t < s.keypadShake ? Math.sin(t / 18) * 7 : 0;
  c.save(); c.translate(shake, 0);
  c.fillStyle = '#0a2018'; rr(c, 520, 226, 240, 78, 12); c.fill();
  c.strokeStyle = '#2e6f6a'; c.lineWidth = 2.4; rr(c, 520, 226, 240, 78, 12); c.stroke();
  const shown = (s.keypadEntry + '····').slice(0, 4).split('').join('  ');
  label(c, shown, 640, 266, 44, '#7fe0c3');
  label(c, s.safeOpen ? 'OPEN' : 'LOCKED', 640, 330, 15, s.safeOpen ? '#7fe0c3' : '#93a3c9');
  c.restore();
  for (const k of KEYPAD_KEYS) {
    c.fillStyle = inside(s.mouse, k) ? '#3d5080' : '#24304f'; rr(c, k.x, k.y, k.w, k.h, 10); c.fill();
    c.strokeStyle = '#5a6c94'; c.lineWidth = 1.6; rr(c, k.x, k.y, k.w, k.h, 10); c.stroke();
    label(c, k.d, k.x + k.w / 2, k.y + k.h / 2 + 1, 24, '#f2e7c8');
  }
}
function drawNoteOverlay(c) {
  panel(c, 'The Torn Note', 'in the clockmaker’s cramped hand');
  c.save(); c.translate(640, 386); c.rotate(-0.02);
  c.fillStyle = '#e9dfc4'; rr(c, -230, -150, 460, 300, 6); c.fill();
  c.strokeStyle = 'rgba(90,70,40,0.5)'; rr(c, -230, -150, 460, 300, 6); c.stroke();
  label(c, '“Wind me back to the hour', 0, -92, 27, '#4a3a1c');
  label(c, 'the tower stopped.', 0, -52, 27, '#4a3a1c');
  label(c, 'Then read the shelf by colour:', 0, 8, 25, '#4a3a1c');
  label(c, 'red, gold, teal, violet.”', 0, 50, 27, '#8e2f35');
  label(c, '— E. Vane, clockmaker', 90, 116, 19, '#7a6238');
  c.restore();
}
function drawIntro(c, s) {
  panel(c, 'The Clockmaker’s Vault', 'you woke on the rug at midnight. the door is locked three ways.');
  const lines = [
    'One room. Three locks. Every clue is already in sight —',
    'in a painting, on a shelf, under your feet.',
    '',
    '🖱  Click things to examine, take and use them.',
    '⌨  Digits work the keypad · arrows set the clock · H hints · R restarts.',
    '🎒  What you find rides in the inventory bar below.',
  ];
  lines.forEach((ln, i) => label(c, ln, 640, 268 + i * 40, 20, i < 2 ? '#f6ecd2' : '#cfdaf5', 'center', i < 2 ? '600' : '400'));
  button(c, { ...BEGIN_BTN, text: 'BEGIN  ▶' }, inside(s.mouse, BEGIN_BTN), '#2e6f6a');
}
function drawWin(c, s) {
  c.fillStyle = 'rgba(20,14,4,0.45)'; c.fillRect(0, 64, 1280, 640);
  c.fillStyle = 'rgba(24,32,60,0.96)'; rr(c, 370, 170, 540, 380, 20); c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 3; rr(c, 370, 170, 540, 380, 20); c.stroke();
  label(c, '🔓  YOU ESCAPED!', 640, 248, 46, '#ffe9b0');
  label(c, 'The vault door swings into morning.', 640, 302, 20, '#f6ecd2', 'center', '400');
  label(c, 'Every lock answered the room itself:', 640, 342, 17, '#cfdaf5', 'center', '400');
  label(c, 'a key under the rug · a stopped hour in a painting', 640, 374, 17, '#cfdaf5', 'center', '400');
  label(c, '· four coloured spines · one silver key.', 640, 402, 17, '#cfdaf5', 'center', '400');
  label(c, '⏱  ' + fmtTime(elapsedMs(s)) + '      hints used: ' + s.hintsUsed, 640, 458, 24, '#7fe0c3');
  label(c, 'press R or RESTART to play again', 640, 508, 16, '#93a3c9', 'center', '400');
}
export function drawOverlay(c, s, t) {
  if (!s.overlay) return;
  if (s.overlay === 'painting') drawPaintingOverlay(c);
  else if (s.overlay === 'clock') drawClockOverlay(c, s);
  else if (s.overlay === 'books') drawBooksOverlay(c, s);
  else if (s.overlay === 'keypad') drawKeypadOverlay(c, s, t);
  else if (s.overlay === 'note') drawNoteOverlay(c);
  else if (s.overlay === 'intro') drawIntro(c, s);
  else if (s.overlay === 'win') drawWin(c, s);
}
