// The Clockmaker's Vault — input, hotspot logic and the three-lock chain.
import { sfx } from './audio.js';
import {
  CLOCK_TARGET, ITEM_INFO, SAFE_CODE, freshState, give, has, nextHint, say,
} from './state.js';
import { drawRoom, rr } from './room-art.js';
import {
  BEGIN_BTN, CLOSE_BTN, DIAL_BUTTONS, HUD_BUTTONS, KEYPAD_KEYS,
  drawHud, drawInventory, drawMessage, drawOverlay, drawTooltip, inside, slotRect,
} from './overlays.js';

const canvas = document.getElementById('room');
const c = canvas.getContext('2d');
let s = freshState();
s.overlay = 'intro';

// Clickable regions of the single room, in draw order of importance.
const HOTSPOTS = [
  { id: 'rug', x: 300, y: 622, w: 660, h: 76, name: 'the rug — its corner curls' },
  { id: 'desk', x: 356, y: 486, w: 400, h: 150, name: 'the desk and its locked drawer' },
  { id: 'painting', x: 462, y: 106, w: 228, h: 216, name: 'painting: “The Tower, Stopped”' },
  { id: 'clock', x: 700, y: 96, w: 124, h: 486, name: 'the grandfather clock' },
  { id: 'books', x: 46, y: 112, w: 200, h: 452, name: 'the bookshelf' },
  { id: 'window', x: 258, y: 98, w: 188, h: 316, name: 'a rainy window — barred' },
  { id: 'safe', x: 846, y: 170, w: 144, h: 170, name: 'the wall safe — keypad lock' },
  { id: 'door', x: 1012, y: 106, w: 220, h: 500, name: 'the vault door' },
  { id: 'lamp', x: 596, y: 84, w: 92, h: 52, name: 'the hanging lamp' },
];
function hotspotAt(p) {
  // the desk sits in front of the rug, so it wins where they overlap
  for (const id of ['desk', 'painting', 'clock', 'safe', 'door', 'books', 'window', 'lamp', 'rug']) {
    const h = HOTSPOTS.find((v) => v.id === id);
    if (inside(p, h)) return h;
  }
  return null;
}

function restart() { s = freshState(); say(s, 'Midnight again. The rug corner curls…'); }
function useHint() {
  s.hintsUsed++; sfx.click();
  say(s, '💡 ' + nextHint(s), 6500);
}
function openOverlay(name) { s.overlay = name; sfx.click(); }

function clickRug() {
  if (!has(s, 'brassKey')) {
    s.rugLifted = true; give(s, 'brassKey'); s.selected = 'brassKey'; sfx.pickup();
    say(s, '🔑 Under the rug: a brass key! (added to inventory)');
  } else say(s, 'Just dust and a pale rectangle where the key lay.');
}
function clickDesk() {
  if (s.drawerOpen) { say(s, 'The drawer is open and empty. The crank and note are yours.'); return; }
  if (!has(s, 'brassKey')) { sfx.denied(); say(s, '🔒 The desk drawer is locked. A small key would fit.'); return; }
  s.drawerOpen = true; give(s, 'crank'); give(s, 'note'); s.selected = 'note'; sfx.unlock();
  say(s, '🔓 Lock 1 open! Inside: a winding crank and a torn note. Click the note below to read it.', 6000);
}
function clickClock() {
  if (!has(s, 'crank') && !s.clockSolved) {
    sfx.denied();
    say(s, 'The grandfather clock has stopped. Its winding square wants a crank.');
    return;
  }
  openOverlay('clock');
}
function windClock() {
  if (s.clockSolved) { say(s, 'It ticks contentedly now.'); return; }
  if (s.clockH === CLOCK_TARGET.h && s.clockM === CLOCK_TARGET.m) {
    s.clockSolved = true; give(s, 'magnifier'); s.selected = 'magnifier'; sfx.chime();
    s.overlay = null;
    say(s, '🔔 Lock 2 open! The clock chimes 8:35 and a compartment springs open: a magnifier!', 6500);
  } else {
    sfx.denied();
    say(s, 'It groans and refuses. That is not the hour the tower stopped.');
  }
}
function clickBooks() {
  if (has(s, 'magnifier') && !s.booksRead) {
    s.booksRead = true; sfx.pickup();
    say(s, '🔍 Through the magnifier: red 2 · gold 9 · teal 5 · violet 1.', 6000);
  }
  openOverlay('books');
}
function keypadPress(d) {
  if (s.safeOpen) return;
  if (d === 'C') { s.keypadEntry = ''; sfx.click(); return; }
  if (d === '⌫') { s.keypadEntry = s.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (s.keypadEntry.length >= 4) return;
  s.keypadEntry += d; sfx.keypad(Number(d));
  if (s.keypadEntry.length === 4) {
    if (s.keypadEntry === SAFE_CODE) {
      s.safeOpen = true; give(s, 'silverKey'); s.selected = 'silverKey'; sfx.unlock();
      s.overlay = null;
      say(s, '🔓 Lock 3 open! Inside the safe: a heavy silver door key!', 6500);
    } else {
      s.keypadShake = performance.now() + 420; sfx.denied();
      say(s, '✖ Wrong code. The shelf knows the order: red, gold, teal, violet.');
      setTimeout(() => { s.keypadEntry = ''; }, 450);
    }
  }
}
function clickDoor() {
  if (s.won) { s.overlay = 'win'; return; }
  if (!has(s, 'silverKey')) {
    sfx.denied();
    say(s, '🔒 The vault door. Its great lock wants a heavy silver key.');
    return;
  }
  s.won = true; s.finishedMs = performance.now() - s.startedAt; sfx.creak(); sfx.win();
  s.overlay = 'win';
}
function clickRoom(p) {
  const h = hotspotAt(p);
  if (!h) { say(s, 'Wallpaper, wainscot, dust. The interesting things glow on hover.'); return; }
  if (h.id === 'rug') clickRug();
  else if (h.id === 'desk') clickDesk();
  else if (h.id === 'painting') openOverlay('painting');
  else if (h.id === 'clock') clickClock();
  else if (h.id === 'books') clickBooks();
  else if (h.id === 'window') { sfx.click(); say(s, 'Rain, rooftops, and iron bars. Not this way out.'); }
  else if (h.id === 'safe') {
    if (s.safeOpen) say(s, 'The safe stands open, its silver key already yours.');
    else openOverlay('keypad');
  } else if (h.id === 'door') clickDoor();
  else if (h.id === 'lamp') {
    s.lampOn = !s.lampOn; sfx.click();
    say(s, s.lampOn ? 'The lamp blooms warm again.' : 'Darkness — moonlight only. The painting still shows its hour…');
  }
}
function clickInventory(p) {
  const items = ['brassKey', 'crank', 'note', 'magnifier', 'silverKey'];
  for (let i = 0; i < items.length; i++) {
    if (!inside(p, slotRect(i))) continue;
    const item = items[i];
    if (!has(s, item)) { say(s, 'An empty slot, waiting for something useful.'); return true; }
    s.selected = item; sfx.click();
    if (item === 'note') s.overlay = 'note';
    else say(s, ITEM_INFO[item].name + ' — ' + ITEM_INFO[item].desc, 5200);
    return true;
  }
  return false;
}
function onClick(p) {
  for (const b of HUD_BUTTONS) if (inside(p, b)) {
    if (b.id === 'hint') useHint(); else restart();
    return;
  }
  if (s.overlay === 'intro') { if (inside(p, BEGIN_BTN)) { s.overlay = null; s.startedAt = performance.now(); sfx.click(); say(s, 'Find a way out. Start by looking around — hover names things.'); } return; }
  if (s.overlay === 'win') return;
  if (s.overlay) {
    if (inside(p, CLOSE_BTN)) { s.overlay = null; sfx.click(); return; }
    if (s.overlay === 'keypad') {
      for (const k of KEYPAD_KEYS) if (inside(p, k)) { keypadPress(k.d); return; }
    }
    if (s.overlay === 'clock') {
      for (const b of DIAL_BUTTONS) if (inside(p, b)) { dialPress(b.id); return; }
    }
    return;
  }
  if (p.y >= 704 && clickInventory(p)) return;
  if (p.y > 64 && p.y < 704) clickRoom(p);
}
function dialPress(id) {
  sfx.click();
  if (id === 'h+') s.clockH = s.clockH % 12 + 1;
  else if (id === 'h-') s.clockH = (s.clockH + 10) % 12 + 1;
  else if (id === 'm+') s.clockM = (s.clockM + 5) % 60;
  else if (id === 'm-') s.clockM = (s.clockM + 55) % 60;
  else if (id === 'wind') windClock();
}
function onKey(e) {
  const k = e.key;
  if (k === 'h' || k === 'H') { useHint(); return; }
  if (k === 'r' || k === 'R') { restart(); return; }
  if (k === 'Escape') { if (s.overlay && s.overlay !== 'intro' && s.overlay !== 'win') s.overlay = null; return; }
  if (s.overlay === 'intro' && (k === 'Enter' || k === ' ')) { onClick({ x: BEGIN_BTN.x + 5, y: BEGIN_BTN.y + 5 }); return; }
  if (s.overlay === 'keypad') {
    if (/^[0-9]$/.test(k)) keypadPress(k);
    else if (k === 'Backspace') keypadPress('⌫');
    else if (k === 'c' || k === 'C') keypadPress('C');
    return;
  }
  if (s.overlay === 'clock') {
    if (k === 'ArrowRight') dialPress('m+');
    else if (k === 'ArrowLeft') dialPress('m-');
    else if (k === 'ArrowUp') dialPress('h+');
    else if (k === 'ArrowDown') dialPress('h-');
    else if (k === 'Enter') windClock();
  }
}
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 800 / r.height };
}
canvas.addEventListener('pointermove', (e) => {
  s.mouse = toGame(e);
  const h = s.overlay ? null : hotspotAt(s.mouse);
  s.hover = h && s.mouse.y > 64 && s.mouse.y < 704 ? h.name : null;
  canvas.style.cursor = h || s.overlay ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (e) => { s.mouse = toGame(e); onClick(s.mouse); });
window.addEventListener('keydown', onKey);
function fit() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(800 * scale) + 'px';
}
window.addEventListener('resize', fit); fit();

// Screenshot staging: ?shot=cover|keypad|books|win renders real game states.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  s.overlay = null; s.startedAt = performance.now() - 147000;
  if (shot === 'cover') {
    give(s, 'brassKey'); give(s, 'crank'); give(s, 'note');
    s.rugLifted = true; s.drawerOpen = true; s.selected = 'crank';
    s.mouse = { x: 576, y: 214 };
    say(s, '🔓 Lock 1 open! A crank, a torn note — and a painting that remembers an hour…', 999999);
  } else if (shot === 'books') {
    give(s, 'brassKey'); give(s, 'crank'); give(s, 'note'); give(s, 'magnifier');
    s.drawerOpen = true; s.clockSolved = true; s.booksRead = true; s.clockH = 8; s.clockM = 35;
    s.overlay = 'books';
  } else if (shot === 'keypad') {
    give(s, 'brassKey'); give(s, 'crank'); give(s, 'note'); give(s, 'magnifier');
    s.drawerOpen = true; s.clockSolved = true; s.booksRead = true; s.clockH = 8; s.clockM = 35;
    s.keypadEntry = '295'; s.overlay = 'keypad';
  } else if (shot === 'win') {
    for (const it of ['brassKey', 'crank', 'note', 'magnifier', 'silverKey']) give(s, it);
    s.drawerOpen = true; s.clockSolved = true; s.booksRead = true; s.safeOpen = true;
    s.clockH = 8; s.clockM = 35; s.won = true; s.finishedMs = 272000; s.hintsUsed = 1;
    s.overlay = 'win';
  }
}

// After 45 quiet seconds the next objective hotspot breathes a soft glow,
// so a stalled player is nudged by the room itself, not by a popup.
function objectiveHotspot() {
  if (!has(s, 'brassKey')) return 'rug';
  if (!s.drawerOpen) return 'desk';
  if (!s.clockSolved) return 'clock';
  if (!s.booksRead) return 'books';
  if (!s.safeOpen) return 'safe';
  return 'door';
}
function frame(t) {
  c.clearRect(0, 0, 1280, 800);
  drawRoom(c, s, t);
  if (!s.overlay && !s.won && performance.now() - s.startedAt > 45000) {
    const h = HOTSPOTS.find((v) => v.id === objectiveHotspot());
    const a = 0.25 + 0.2 * Math.sin(t / 420);
    c.strokeStyle = `rgba(255,217,138,${a})`; c.lineWidth = 3;
    rr(c, h.x, h.y, h.w, h.h, 14); c.stroke();
  }
  if (!s.overlay && s.hover) {
    const h = hotspotAt(s.mouse);
    if (h) {
      c.strokeStyle = 'rgba(255,217,138,0.85)'; c.lineWidth = 2.4; c.setLineDash([8, 6]);
      rr(c, h.x, h.y, h.w, h.h, 12); c.stroke(); c.setLineDash([]);
    }
  }
  drawHud(c, s);
  drawInventory(c, s);
  drawMessage(c, s, performance.now());
  drawTooltip(c, s);
  drawOverlay(c, s, performance.now());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
