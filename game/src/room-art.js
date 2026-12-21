// All room art is drawn in canvas: wallpaper, moonlit window, bookshelf,
// the painting that hides the stopped hour, grandfather clock, desk, safe, door.
import { BOOKS, has } from './state.js';

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [p, col] of stops) g.addColorStop(p, col);
  return g;
}
function label(c, text, x, y, size, color, align = 'center', weight = '600') {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(text, x, y);
}

function drawWalls(c) {
  c.fillStyle = grad(c, 0, 64, 0, 580, [[0, '#2c3350'], [0.6, '#232a44'], [1, '#1a2036']]);
  c.fillRect(0, 64, 1280, 516);
  c.strokeStyle = 'rgba(201,162,90,0.10)'; c.lineWidth = 1;
  for (let x = -40; x < 1320; x += 56) for (let y = 84; y < 470; y += 56) {
    c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + 14, y); c.lineTo(x + 28, y + 14); c.lineTo(x + 14, y + 28); c.closePath(); c.stroke();
    circ(c, x + 14, y + 14, 2); c.fillStyle = 'rgba(201,162,90,0.16)'; c.fill();
  }
  c.fillStyle = '#171d30'; c.fillRect(0, 468, 1280, 112);
  c.fillStyle = '#c9a25a'; c.fillRect(0, 466, 1280, 3);
  c.strokeStyle = 'rgba(120,140,190,0.25)';
  for (let x = 24; x < 1280; x += 128) { rr(c, x, 486, 96, 76, 4); c.stroke(); }
  // floor with perspective planks
  c.fillStyle = grad(c, 0, 580, 0, 704, [[0, '#4a3421'], [1, '#2e1f13']]);
  c.fillRect(0, 580, 1280, 124);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let i = 0; i <= 14; i++) { c.beginPath(); c.moveTo(i * 96 - 120, 704); c.lineTo(180 + i * 68, 580); c.stroke(); }
  for (const y of [606, 640, 676]) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }
  c.fillStyle = 'rgba(255,210,140,0.05)'; c.fillRect(0, 580, 1280, 10);
}

function drawWindow(c, t) {
  const x = 268, y = 108, w = 168, h = 286;
  c.fillStyle = '#0e1428'; rr(c, x - 10, y - 10, w + 20, h + 20, 70); c.fill();
  c.save(); rr(c, x, y, w, h, 62); c.clip();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#101c3f'], [0.7, '#1d2c55'], [1, '#2a3a63']]);
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 42; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 41) % 190);
    c.fillStyle = `rgba(255,255,240,${0.35 + 0.5 * Math.abs(Math.sin(t / 900 + i))})`;
    circ(c, sx, sy, i % 5 === 0 ? 2 : 1.2); c.fill();
  }
  const mg = c.createRadialGradient(x + 118, y + 66, 6, x + 118, y + 66, 70);
  mg.addColorStop(0, 'rgba(250,244,214,0.95)'); mg.addColorStop(0.35, 'rgba(240,230,190,0.35)'); mg.addColorStop(1, 'rgba(240,230,190,0)');
  c.fillStyle = mg; circ(c, x + 118, y + 66, 70); c.fill();
  c.fillStyle = '#f6efce'; circ(c, x + 118, y + 66, 27); c.fill();
  c.fillStyle = 'rgba(200,190,160,0.5)';
  circ(c, x + 108, y + 56, 5); c.fill(); circ(c, x + 128, y + 78, 4); c.fill(); circ(c, x + 120, y + 48, 3); c.fill();
  c.fillStyle = '#0c1226';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 238); c.lineTo(x + 46, y + 208); c.lineTo(x + 88, y + 232);
  c.lineTo(x + 126, y + 200); c.lineTo(x + w, y + 228); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a';
  for (let i = 0; i < 9; i++) c.fillRect(x + 14 + (i * 37) % 140, y + 232 + (i * 13) % 34, 5, 7);
  c.strokeStyle = 'rgba(180,205,255,0.35)'; c.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 53 + t / 6) % (w + 30)) - 15, ry = y + ((i * 89 + t / 3.2) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 13); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#5a4326'; c.lineWidth = 7; rr(c, x, y, w, h, 62); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x + 3, y + 150); c.lineTo(x + w - 3, y + 150); c.stroke();
  c.fillStyle = '#3d2c18'; c.fillRect(x - 18, y + h + 8, w + 36, 12);
  // moonlight spill
  const spill = grad(c, x, y + h, x + 260, 704, [[0, 'rgba(170,195,255,0.14)'], [1, 'rgba(170,195,255,0)']]);
  c.fillStyle = spill;
  c.beginPath(); c.moveTo(x + 10, y + h); c.lineTo(x + w, y + h); c.lineTo(x + 330, 704); c.lineTo(x + 90, 704); c.closePath(); c.fill();
}

const SPINE_COLORS = ['#6d4a2f', '#44557a', '#71563a', '#54406e', '#3f6157', '#7a3b3b', '#2f4a63', '#66512e'];
function drawBookshelf(c, s) {
  const x = 52, y = 118, w = 188, h = 438;
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#4c3520'], [0.5, '#5f4228'], [1, '#3d2a17']]);
  rr(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = '#c9a25a'; c.lineWidth = 2; rr(c, x + 5, y + 5, w - 10, h - 10, 4); c.stroke();
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 26 + shelf * 106;
    c.fillStyle = '#241809'; c.fillRect(x + 14, sy, w - 28, 84);
    let bx = x + 20;
    for (let i = 0; i < 9 && bx < x + w - 34; i++) {
      const bw = 13 + ((i * 7 + shelf * 3) % 8), bh = 62 + ((i * 11 + shelf) % 16);
      const special = shelf === 1 && i >= 2 && i <= 5 ? BOOKS[i - 2] : null;
      c.fillStyle = special ? special.color : SPINE_COLORS[(i + shelf * 3) % SPINE_COLORS.length];
      c.fillRect(bx, sy + 84 - bh, bw, bh);
      c.fillStyle = 'rgba(255,225,160,0.75)';
      c.fillRect(bx + 2, sy + 84 - bh + 7, bw - 4, 2); c.fillRect(bx + 2, sy + 76, bw - 4, 2);
      if (special) label(c, s.booksRead ? special.digit : '·', bx + bw / 2, sy + 44, 15, '#ffe9b0');
      bx += bw + 3;
    }
    c.fillStyle = '#6b4c2a'; c.fillRect(x + 10, sy + 84, w - 20, 8);
  }
}

export function drawTowerPainting(c, x, y, w, h) {
  c.save(); rr(c, x, y, w, h, 4); c.clip();
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, '#31406e'], [0.62, '#7a5a68'], [1, '#c98a5a']]);
  c.fillRect(x, y, w, h);
  c.fillStyle = '#f2d492'; circ(c, x + w * 0.8, y + h * 0.24, w * 0.07); c.fill();
  c.fillStyle = '#232c4a';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.78); c.lineTo(x + w * 0.34, y + h * 0.66);
  c.lineTo(x + w * 0.62, y + h * 0.8); c.lineTo(x + w, y + h * 0.7); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  // clock tower, stopped at 8:35 — the clue in plain sight
  const tx = x + w * 0.42, tw = w * 0.17;
  c.fillStyle = '#1b2340'; c.fillRect(tx, y + h * 0.3, tw, h * 0.62);
  c.beginPath(); c.moveTo(tx - tw * 0.18, y + h * 0.3); c.lineTo(tx + tw / 2, y + h * 0.1); c.lineTo(tx + tw * 1.18, y + h * 0.3); c.closePath(); c.fill();
  const cx = tx + tw / 2, cy = y + h * 0.42, r = tw * 0.42;
  c.fillStyle = '#f4e8c4'; circ(c, cx, cy, r); c.fill();
  c.strokeStyle = '#8a6a34'; c.lineWidth = Math.max(2, r * 0.1); circ(c, cx, cy, r); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.strokeStyle = '#4a3a1c'; c.lineWidth = Math.max(1, r * 0.06);
    c.beginPath(); c.moveTo(cx + Math.sin(a) * r * 0.8, cy - Math.cos(a) * r * 0.8);
    c.lineTo(cx + Math.sin(a) * r * 0.94, cy - Math.cos(a) * r * 0.94); c.stroke();
  }
  const ha = ((8 + 35 / 60) / 12) * Math.PI * 2, ma = (35 / 60) * Math.PI * 2;
  c.strokeStyle = '#2c2110'; c.lineCap = 'round';
  c.lineWidth = Math.max(2, r * 0.13);
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * r * 0.55, cy - Math.cos(ha) * r * 0.55); c.stroke();
  c.lineWidth = Math.max(1.5, r * 0.09);
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * r * 0.82, cy - Math.cos(ma) * r * 0.82); c.stroke();
  c.fillStyle = '#ffd98a';
  c.fillRect(tx + tw * 0.38, y + h * 0.6, tw * 0.24, h * 0.09);
  c.fillRect(x + w * 0.12, y + h * 0.8, w * 0.035, h * 0.05);
  c.fillRect(x + w * 0.78, y + h * 0.84, w * 0.035, h * 0.05);
  c.restore();
  c.strokeStyle = '#a87f3e'; c.lineWidth = 9; rr(c, x - 5, y - 5, w + 10, h + 10, 5); c.stroke();
  c.strokeStyle = '#e5c47c'; c.lineWidth = 2; rr(c, x - 10, y - 10, w + 20, h + 20, 6); c.stroke();
}

function drawClockFace(c, cx, cy, r, hh, mm) {
  c.fillStyle = '#f4e8c4'; circ(c, cx, cy, r); c.fill();
  c.strokeStyle = '#a87f3e'; c.lineWidth = 5; circ(c, cx, cy, r); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    label(c, String(i === 0 ? 12 : i), cx + Math.sin(a) * r * 0.78, cy - Math.cos(a) * r * 0.78, r * 0.24, '#4a3a1c');
  }
  const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2;
  c.strokeStyle = '#2c2110'; c.lineCap = 'round'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * r * 0.5, cy - Math.cos(ha) * r * 0.5); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * r * 0.74, cy - Math.cos(ma) * r * 0.74); c.stroke();
  c.fillStyle = '#a87f3e'; circ(c, cx, cy, 5); c.fill();
}
export { drawClockFace };

function drawGrandfather(c, s, t) {
  const x = 706, y = 104, w = 112, h = 472;
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#543a20'], [0.5, '#6b4c2a'], [1, '#402c16']]);
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#c9a25a'; c.lineWidth = 2; rr(c, x + 6, y + 6, w - 12, h - 12, 8); c.stroke();
  c.fillStyle = '#c9a25a';
  circ(c, x + 16, y + 2, 9); c.fill(); circ(c, x + w / 2, y - 6, 11); c.fill(); circ(c, x + w - 16, y + 2, 9); c.fill();
  drawClockFace(c, x + w / 2, y + 74, 42, s.clockH, s.clockM);
  c.fillStyle = 'rgba(16,20,38,0.88)'; rr(c, x + 20, y + 138, w - 40, 238, 30); c.fill();
  c.strokeStyle = '#8a6a34'; c.lineWidth = 3; rr(c, x + 20, y + 138, w - 40, 238, 30); c.stroke();
  const swing = s.clockSolved ? Math.sin(t / 480) * 0.34 : 0.1;
  const px = x + w / 2, py = y + 150, len = 168;
  c.strokeStyle = '#d9b96a'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.sin(swing) * len, py + Math.cos(swing) * len); c.stroke();
  const bob = c.createRadialGradient(px + Math.sin(swing) * len - 6, py + Math.cos(swing) * len - 6, 3, px + Math.sin(swing) * len, py + Math.cos(swing) * len, 26);
  bob.addColorStop(0, '#ffe9a8'); bob.addColorStop(1, '#a87f3e');
  c.fillStyle = bob; circ(c, px + Math.sin(swing) * len, py + Math.cos(swing) * len, 23); c.fill();
  if (s.clockSolved) label(c, 'the hour is kept', x + w / 2, y + 356, 13, '#ffe9b0');
  else label(c, 'stopped…', x + w / 2, y + 356, 14, '#b9c2e0');
  c.fillStyle = '#33220f'; rr(c, x + 14, y + h - 44, w - 28, 32, 4); c.fill();
  c.fillStyle = '#c9a25a'; circ(c, x + w / 2, y + h - 28, 5); c.fill();
}

function drawDesk(c, s, t) {
  const x = 356, y = 512, w = 400, h = 118;
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 26, w * 0.55, 18, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#6b4c2a'], [1, '#453015']]);
  rr(c, x, y, w, h, 6); c.fill();
  c.fillStyle = '#7d5a33'; rr(c, x - 8, y - 12, w + 16, 20, 5); c.fill();
  c.strokeStyle = '#2e1f0e'; c.lineWidth = 2; rr(c, x - 8, y - 12, w + 16, 20, 5); c.stroke();
  // drawer (lock 1)
  const dx = x + 26, dy = y + 30, dw = 196, dh = 62;
  if (s.drawerOpen) {
    c.fillStyle = '#1c1206'; rr(c, dx, dy, dw, dh, 4); c.fill();
    c.fillStyle = '#8a683c'; rr(c, dx - 6, dy + dh - 16, dw + 12, 30, 4); c.fill();
    c.strokeStyle = '#2e1f0e'; rr(c, dx - 6, dy + dh - 16, dw + 12, 30, 4); c.stroke();
    label(c, 'drawer open — empty now', dx + dw / 2, dy + 24, 14, '#d9c491');
  } else {
    c.fillStyle = '#5f4228'; rr(c, dx, dy, dw, dh, 4); c.fill();
    c.strokeStyle = '#c9a25a'; c.lineWidth = 2; rr(c, dx + 6, dy + 6, dw - 12, dh - 12, 3); c.stroke();
    c.fillStyle = '#c9a25a'; circ(c, dx + dw / 2, dy + dh / 2 - 4, 10); c.fill();
    c.fillStyle = '#2c2110'; circ(c, dx + dw / 2, dy + dh / 2 - 6, 4); c.fill(); c.fillRect(dx + dw / 2 - 2, dy + dh / 2 - 4, 4, 10);
    label(c, 'LOCK 1 · drawer', dx + dw / 2, dy + dh - 11, 12, '#e8cf96');
  }
  // papers, ink, gears on the desk
  c.save(); c.translate(x + 268, y - 16); c.rotate(-0.06);
  c.fillStyle = '#e9dfc4'; c.fillRect(-52, -8, 104, 40);
  c.strokeStyle = 'rgba(90,70,40,0.6)';
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-42, 2 + i * 8); c.lineTo(38 - i * 9, 2 + i * 8); c.stroke(); }
  c.restore();
  for (const [gx, gy, gr] of [[x + 330, y - 22, 17], [x + 362, y - 14, 12]]) {
    c.save(); c.translate(gx, gy); c.rotate(t / 2400 + gx);
    c.fillStyle = '#b08a44';
    for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-3, -gr - 4, 6, 9); }
    circ(c, 0, 0, gr); c.fill(); c.fillStyle = '#3a2a14'; circ(c, 0, 0, gr * 0.38); c.fill();
    c.restore();
  }
  // desk lamp
  const lx = x + 62;
  c.strokeStyle = '#2c2c34'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(lx, y - 12); c.lineTo(lx + 6, y - 74); c.lineTo(lx + 40, y - 92); c.stroke();
  c.fillStyle = '#2e6f6a';
  c.beginPath(); c.moveTo(lx + 18, y - 108); c.lineTo(lx + 66, y - 108); c.lineTo(lx + 56, y - 80); c.lineTo(lx + 28, y - 80); c.closePath(); c.fill();
  if (s.lampOn) {
    const lg = c.createRadialGradient(lx + 42, y - 78, 8, lx + 42, y - 78, 270);
    lg.addColorStop(0, 'rgba(255,214,140,0.42)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = lg; circ(c, lx + 42, y - 78, 270); c.fill();
    c.fillStyle = '#ffe6ae'; circ(c, lx + 42, y - 82, 9); c.fill();
  }
}

function drawSafe(c, s) {
  const x = 852, y = 176, w = 132, h = 158;
  c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, x + 8, y + 10, w, h, 10); c.fill();
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#3d465e'], [0.5, '#2c3449'], [1, '#1f2638']]);
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#8fa0c4'; c.lineWidth = 2; rr(c, x + 7, y + 7, w - 14, h - 14, 8); c.stroke();
  if (s.safeOpen) {
    c.fillStyle = '#0d1120'; rr(c, x + 16, y + 16, w - 32, h - 32, 6); c.fill();
    c.fillStyle = '#ffd98a';
    for (let i = 0; i < 4; i++) c.fillRect(x + 30, y + h - 44 - i * 12, w - 60 - i * 8, 9);
    label(c, 'SAFE OPEN', x + w / 2, y + 44, 16, '#ffe9b0');
    c.fillStyle = '#46536f'; rr(c, x + w - 26, y + 20, 34, h - 40, 6); c.fill();
  } else {
    label(c, 'LOCK 3 · SAFE', x + w / 2, y + 28, 14, '#cfdaf5');
    c.fillStyle = '#121828'; rr(c, x + 26, y + 42, w - 52, 30, 5); c.fill();
    c.strokeStyle = '#5a6c94'; rr(c, x + 26, y + 42, w - 52, 30, 5); c.stroke();
    label(c, '• • • •', x + w / 2, y + 58, 20, '#7fe0c3');
    for (let r2 = 0; r2 < 3; r2++) for (let col = 0; col < 3; col++) {
      c.fillStyle = '#46536f'; rr(c, x + 30 + col * 28, y + 84 + r2 * 22, 22, 17, 4); c.fill();
      label(c, String(r2 * 3 + col + 1), x + 41 + col * 28, y + 93 + r2 * 22, 12, '#e6edff');
    }
  }
}

function drawDoor(c, s, t) {
  const x = 1024, y = 118, w = 196, h = 486;
  c.fillStyle = '#141a2e'; rr(c, x - 12, y - 12, w + 24, h + 12, 90); c.fill();
  if (s.won) {
    const g = grad(c, x, y, x, y + h, [[0, '#ffe9b0'], [0.6, '#f7c873'], [1, '#d99a4e']]);
    c.fillStyle = g; rr(c, x, y, w, h, 84); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 16; i++) circ(c, x + 24 + (i * 47) % (w - 40), y + 40 + ((i * 83 + t / 14) % (h - 80)), 2.4), c.fill();
    label(c, 'MORNING', x + w / 2, y + 120, 26, '#7a4d16');
  } else {
    c.fillStyle = grad(c, x, y, x + w, y, [[0, '#4c3520'], [0.5, '#63462a'], [1, '#3d2a17']]);
    rr(c, x, y, w, h, 84); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * w / 4, y + 66); c.lineTo(x + i * w / 4, y + h - 8); c.stroke(); }
    c.strokeStyle = '#c9a25a'; c.lineWidth = 2.5; rr(c, x + 16, y + 52, w - 32, 170, 60); c.stroke();
    rr(c, x + 16, y + 252, w - 32, 190, 8); c.stroke();
    // great lock plate
    c.fillStyle = '#8a6a34'; circ(c, x + w / 2, y + 300, 34); c.fill();
    c.fillStyle = '#c9a25a'; circ(c, x + w / 2, y + 300, 27); c.fill();
    c.fillStyle = '#2c2110'; circ(c, x + w / 2, y + 292, 8); c.fill(); c.fillRect(x + w / 2 - 4, y + 292, 8, 22);
    label(c, 'THE VAULT DOOR', x + w / 2, y + 366, 15, '#e8cf96');
    c.fillStyle = '#2c2c34'; circ(c, x + w - 30, y + 300, 9); c.fill();
  }
  c.strokeStyle = '#a87f3e'; c.lineWidth = 5; rr(c, x, y, w, h, 84); c.stroke();
}

function drawRugAndPlant(c, s, t) {
  c.fillStyle = '#5e2430';
  c.beginPath(); c.ellipse(620, 668, 360, 42, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a25a'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(620, 668, 336, 34, 0, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(201,162,90,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(620, 668, 250, 24, 0, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 9; i++) {
    const dx = 380 + i * 60;
    c.beginPath(); c.moveTo(dx, 652); c.lineTo(dx + 16, 668); c.lineTo(dx, 684); c.lineTo(dx - 16, 668); c.closePath(); c.stroke();
  }
  if (!has(s, 'brassKey')) {
    // curled corner with a glinting key beneath
    c.fillStyle = '#7a3040';
    c.beginPath(); c.moveTo(880, 640); c.lineTo(962, 652); c.lineTo(920, 686); c.closePath(); c.fill();
    c.strokeStyle = '#c9a25a'; c.stroke();
    drawItemIcon(c, 'brassKey', 912, 656, 0.9);
    const tw = 0.5 + 0.5 * Math.sin(t / 260);
    c.strokeStyle = `rgba(255,240,190,${0.4 + 0.6 * tw})`; c.lineWidth = 2;
    c.beginPath(); c.moveTo(912, 632); c.lineTo(912, 644); c.moveTo(900, 638); c.lineTo(924, 638); c.stroke();
  } else if (s.rugLifted) {
    c.fillStyle = '#7a3040';
    c.beginPath(); c.moveTo(880, 640); c.lineTo(962, 652); c.lineTo(920, 686); c.closePath(); c.fill();
  }
  // plant by the door
  c.fillStyle = '#8a4a2e';
  c.beginPath(); c.moveTo(966, 660); c.lineTo(1006, 660); c.lineTo(998, 700); c.lineTo(974, 700); c.closePath(); c.fill();
  c.strokeStyle = '#2e6f4e'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.36, sway = Math.sin(t / 1400 + i) * 4;
    c.beginPath(); c.moveTo(986, 662);
    c.quadraticCurveTo(986 + Math.cos(a) * 34, 662 + Math.sin(a) * 44, 986 + Math.cos(a) * 58 + sway, 662 + Math.sin(a) * 78);
    c.stroke();
  }
}

export function drawItemIcon(c, item, x, y, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  if (item === 'brassKey' || item === 'silverKey') {
    const col = item === 'brassKey' ? '#e3b959' : '#d7dee9';
    c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    circ(c, -14, 0, 10); c.stroke();
    c.beginPath(); c.moveTo(-5, 0); c.lineTo(24, 0); c.stroke();
    c.beginPath(); c.moveTo(16, 0); c.lineTo(16, 10); c.moveTo(24, 0); c.lineTo(24, 13); c.stroke();
    c.fillStyle = col; circ(c, -14, 0, 3); c.fill();
  } else if (item === 'crank') {
    c.strokeStyle = '#c9a25a'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, 12); c.lineTo(-4, 12); c.lineTo(-4, -8); c.lineTo(16, -8); c.stroke();
    c.fillStyle = '#7d5a33'; rr(c, 12, -14, 16, 12, 5); c.fill();
    c.fillStyle = '#8a6a34'; circ(c, -20, 12, 6); c.fill();
  } else if (item === 'note') {
    c.fillStyle = '#e9dfc4'; rr(c, -16, -20, 32, 40, 3); c.fill();
    c.strokeStyle = 'rgba(90,70,40,0.7)'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-10, -10 + i * 8); c.lineTo(10 - i * 3, -10 + i * 8); c.stroke(); }
  } else if (item === 'magnifier') {
    c.strokeStyle = '#c9a25a'; c.lineWidth = 5;
    circ(c, -6, -8, 15); c.stroke();
    c.fillStyle = 'rgba(180,220,255,0.35)'; circ(c, -6, -8, 13); c.fill();
    c.strokeStyle = '#7d5a33'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(4, 3); c.lineTo(20, 20); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-14, -16); c.lineTo(-6, -20); c.stroke();
  }
  c.restore();
}

export function drawRoom(c, s, t) {
  drawWalls(c);
  drawWindow(c, t);
  drawBookshelf(c, s);
  drawTowerPainting(c, 472, 116, 208, 196);
  label(c, '“The Tower, Stopped”', 576, 334, 15, '#d9c491');
  drawGrandfather(c, s, t);
  drawSafe(c, s);
  drawDoor(c, s, t);
  drawRugAndPlant(c, s, t);
  drawDesk(c, s, t);
  // hanging lamp
  c.strokeStyle = '#22222a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(640, 64); c.lineTo(640, 78); c.stroke();
  c.fillStyle = '#8a6a34';
  c.beginPath(); c.moveTo(614, 104); c.lineTo(666, 104); c.lineTo(652, 78); c.lineTo(628, 78); c.closePath(); c.fill();
  if (s.lampOn) {
    const hg = c.createRadialGradient(640, 108, 10, 640, 108, 340);
    hg.addColorStop(0, 'rgba(255,220,150,0.30)'); hg.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = hg; circ(c, 640, 108, 340); c.fill();
    c.fillStyle = '#ffe6ae'; circ(c, 640, 106, 7); c.fill();
  }
  // dust motes
  c.fillStyle = 'rgba(255,240,200,0.35)';
  for (let i = 0; i < 26; i++) {
    const dx = (i * 173 + t / 60 * (1 + i % 3)) % 1280, dy = 110 + ((i * 97 + t / 90) % 520);
    circ(c, dx, dy, 1.6); c.fill();
  }
  // vignette
  const v = c.createRadialGradient(640, 400, 380, 640, 400, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,6,14,0.55)');
  c.fillStyle = v; c.fillRect(0, 64, 1280, 640);
}
export { label };
