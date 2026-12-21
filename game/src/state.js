// Puzzle state for The Clockmaker's Vault: three locks, chained clues.
// Chain: brass key (under rug) -> desk drawer -> winding crank + note ->
// painting hides the stopped hour 8:35 -> set the grandfather clock dial ->
// magnifier -> numbered book spines (red gold teal violet = 2 9 5 1) ->
// keypad safe -> silver door key -> the vault door.
export const CLOCK_TARGET = { h: 8, m: 35 };
export const SAFE_CODE = '2951';
export const BOOKS = [
  { color: '#8e2f35', name: 'red', digit: '2', title: 'Escapements' },
  { color: '#c9973f', name: 'gold', digit: '9', title: 'Pendulums' },
  { color: '#2e6f6a', name: 'teal', digit: '5', title: 'Mainsprings' },
  { color: '#5b4a8a', name: 'violet', digit: '1', title: 'Moonphases' },
];
export const ITEM_INFO = {
  brassKey: { name: 'Brass key', desc: 'A small brass key, warm from the rug. It smells of cedar.' },
  crank: { name: 'Winding crank', desc: 'A crank that fits the grandfather clock. The note came with it.' },
  note: { name: 'Torn note', desc: '“Wind me back to the hour the tower stopped. Then read the shelf by colour: red, gold, teal, violet.”' },
  magnifier: { name: 'Magnifier', desc: 'A jeweller’s loupe on a chain. Tiny print stands no chance.' },
  silverKey: { name: 'Silver door key', desc: 'Heavy, cold, and shaped like a tiny tower. This is the way out.' },
};
export function freshState() {
  return {
    startedAt: performance.now(), finishedMs: null, hintsUsed: 0, hintStage: 0,
    inventory: [], selected: null, overlay: null, message: '', messageUntil: 0,
    rugLifted: false, drawerOpen: false, clockSolved: false, booksRead: false,
    safeOpen: false, won: false, lampOn: true, keypadEntry: '', keypadShake: 0,
    clockH: 11, clockM: 5, hover: null, mouse: { x: -99, y: -99 }, sparkle: 0,
  };
}
export function has(s, item) { return s.inventory.includes(item); }
export function give(s, item) { if (!has(s, item)) s.inventory.push(item); }
export function locksDone(s) {
  return (s.drawerOpen ? 1 : 0) + (s.clockSolved ? 1 : 0) + (s.safeOpen ? 1 : 0);
}
export function say(s, text, ms = 4200) { s.message = text; s.messageUntil = performance.now() + ms; }
export function nextHint(s) {
  if (!has(s, 'brassKey')) return 'Something glints where the rug curls. Lift its corner.';
  if (!s.drawerOpen) return 'The brass key is small — like the desk drawer’s lock.';
  if (!s.clockSolved) return 'Read the note, then look at the painting: the tower clock stopped at 8:35. Wind the grandfather clock to that hour.';
  if (!s.booksRead) return 'The magnifier can read the tiny numbers on the book spines. The note gives the colour order.';
  if (!s.safeOpen) return 'Red, gold, teal, violet — the spines read 2, 9, 5, 1. Try the safe’s keypad.';
  if (!s.won) return 'The silver key fits the great door. Go.';
  return 'You are out. Press R to play again.';
}
export function elapsedMs(s) {
  return s.finishedMs !== null ? s.finishedMs : performance.now() - s.startedAt;
}
export function fmtTime(ms) {
  const t = Math.floor(ms / 1000);
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
