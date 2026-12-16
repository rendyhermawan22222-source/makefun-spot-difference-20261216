// art.js — Semburat Fajar drawing primitives.
// Every scene is painted with these small vector helpers on a 600x470
// panel: dawn gradients, lanterns, boats, houses, trees, birds, fish and
// the other props the eight dawn worlds are built from. No images, no
// fonts, no network — pure canvas code, so both panels render identically
// except for the seven deliberate differences each scene declares.

export const PANEL_W = 600;
export const PANEL_H = 470;

// Vertical gradient sky/water wash filling the whole panel.
export function wash(g, stops) {
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

export function ring(g, x, y, r, color, width = 3) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
}

export function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

export function roundRect(g, x, y, w, h, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

export function tri(g, x1, y1, x2, y2, x3, y3, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.lineTo(x3, y3);
  g.closePath();
  g.fill();
}

export function line(g, x1, y1, x2, y2, color, width = 3) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

// A soft glowing disc: sun, moon or a lit lamp, with a halo.
export function glowDisc(g, x, y, r, core, halo) {
  const grad = g.createRadialGradient(x, y, r * 0.3, x, y, r * 3.2);
  grad.addColorStop(0, halo);
  grad.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r * 3.2, 0, Math.PI * 2);
  g.fill();
  circle(g, x, y, r, core);
}

// Crescent moon: bright disc with a sky-coloured bite taken out.
export function crescent(g, x, y, r, color, biteColor, flip = 1) {
  circle(g, x, y, r, color);
  circle(g, x + flip * r * 0.55, y - r * 0.25, r * 0.85, biteColor);
}

export function cloud(g, x, y, s, color) {
  g.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 6, 21], [-12, -10, 18], [14, -8, 16]]) {
    g.beginPath();
    g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    g.fill();
  }
  g.fillRect(x - 48 * s, y, 96 * s, 12 * s);
}

// A distant bird: two arcs, the classic dawn "m" silhouette.
export function bird(g, x, y, s, color = '#2c2440') {
  g.strokeStyle = color;
  g.lineWidth = 2.6 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  g.stroke();
  g.beginPath();
  g.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  g.stroke();
}

// Paper lantern with ribs, cap and tassel; lit ones glow.
export function lantern(g, x, y, s, color, lit = true) {
  if (lit) glowDisc(g, x, y, 13 * s, color, 'rgba(255,170,60,0.35)');
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, 15 * s, 18 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(90,30,20,0.45)';
  g.lineWidth = 1.6 * s;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    g.beginPath();
    g.ellipse(x, y, Math.max(2, 15 * s * Math.cos(k * 1.4)), 18 * s, 0, 0, Math.PI * 2);
    g.stroke();
  }
  rect(g, x - 7 * s, y - 22 * s, 14 * s, 5 * s, '#7a3b1e');
  rect(g, x - 7 * s, y + 17 * s, 14 * s, 5 * s, '#7a3b1e');
  line(g, x, y + 22 * s, x, y + 34 * s, '#d94f30', 2.4 * s);
}

// String of lanterns sagging between two poles.
export function lanternString(g, x1, y1, x2, y2, count, colors, skipIndex = -1) {
  g.strokeStyle = 'rgba(40,26,40,0.8)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x1, y1);
  g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 42, x2, y2);
  g.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 42) + t * t * y2;
    line(g, x, y, x, y + 10, '#3a2a3a', 2);
    lantern(g, x, y + 28, 0.85, colors[i % colors.length]);
  }
}

// Stilt house / hut with a pitched roof and one window.
export function house(g, x, y, w, h, wall, roof, windowLit = true) {
  rect(g, x, y, w, h, wall);
  tri(g, x - 10, y, x + w + 10, y, x + w / 2, y - h * 0.55, roof);
  rect(g, x + w * 0.38, y + h * 0.42, w * 0.24, h * 0.58, '#4a2f22');
  rect(g, x + w * 0.1, y + h * 0.22, w * 0.2, h * 0.26, windowLit ? '#ffd94d' : '#33415e');
  rect(g, x + w * 0.7, y + h * 0.22, w * 0.2, h * 0.26, windowLit ? '#ffca3a' : '#33415e');
  line(g, x + w * 0.2, y + h * 0.22, x + w * 0.2, y + h * 0.48, '#6b4429', 2);
  line(g, x + w * 0.8, y + h * 0.22, x + w * 0.8, y + h * 0.48, '#6b4429', 2);
}

// Market boat: hull, canopy on poles, crates of produce, a flag.
export function marketBoat(g, x, y, s, canopy, flagColor, crateColor) {
  g.fillStyle = '#6b3a24';
  g.beginPath();
  g.moveTo(x - 78 * s, y);
  g.lineTo(x + 78 * s, y);
  g.lineTo(x + 56 * s, y + 30 * s);
  g.lineTo(x - 56 * s, y + 30 * s);
  g.closePath();
  g.fill();
  rect(g, x - 78 * s, y - 7 * s, 156 * s, 8 * s, '#8a532f');
  line(g, x - 52 * s, y - 4 * s, x - 52 * s, y - 62 * s, '#4a2f22', 4 * s);
  line(g, x + 52 * s, y - 4 * s, x + 52 * s, y - 62 * s, '#4a2f22', 4 * s);
  g.fillStyle = canopy;
  g.beginPath();
  g.moveTo(x - 68 * s, y - 58 * s);
  g.quadraticCurveTo(x, y - 92 * s, x + 68 * s, y - 58 * s);
  g.lineTo(x + 60 * s, y - 48 * s);
  g.quadraticCurveTo(x, y - 76 * s, x - 60 * s, y - 48 * s);
  g.closePath();
  g.fill();
  for (let i = -2; i <= 2; i++) {
    rect(g, x + i * 26 * s - 11 * s, y - 26 * s, 22 * s, 20 * s, '#9c6b3f');
    circle(g, x + i * 26 * s - 5 * s, y - 28 * s, 6 * s, crateColor);
    circle(g, x + i * 26 * s + 5 * s, y - 29 * s, 6 * s, crateColor);
    circle(g, x + i * 26 * s, y - 34 * s, 6 * s, crateColor);
  }
  line(g, x + 66 * s, y - 4 * s, x + 66 * s, y - 66 * s, '#4a2f22', 3 * s);
  tri(g, x + 66 * s, y - 66 * s, x + 66 * s, y - 50 * s, x + 92 * s, y - 58 * s, flagColor);
}

// Sail boat with a patched sail.
export function sailBoat(g, x, y, s, hull, sail, patch) {
  line(g, x, y, x, y - 118 * s, '#4a2f22', 4 * s);
  tri(g, x + 4 * s, y - 114 * s, x + 4 * s, y - 12 * s, x + 62 * s, y - 12 * s, sail);
  tri(g, x - 4 * s, y - 104 * s, x - 4 * s, y - 12 * s, x - 46 * s, y - 12 * s, sail);
  if (patch) rect(g, x + 18 * s, y - 58 * s, 20 * s, 20 * s, patch);
  g.fillStyle = hull;
  g.beginPath();
  g.moveTo(x - 58 * s, y);
  g.lineTo(x + 66 * s, y);
  g.lineTo(x + 44 * s, y + 26 * s);
  g.lineTo(x - 38 * s, y + 26 * s);
  g.closePath();
  g.fill();
  rect(g, x - 58 * s, y - 6 * s, 124 * s, 7 * s, '#8a532f');
}

// Round-canopy tree with fruit dots.
export function tree(g, x, y, s, leaf, fruit) {
  rect(g, x - 5 * s, y - 44 * s, 10 * s, 46 * s, '#5a3a26');
  for (const [dx, dy, r] of [[0, -78, 38], [-32, -56, 27], [32, -56, 27], [0, -48, 30]]) {
    circle(g, x + dx * s, y + dy * s, r * s, leaf);
  }
  if (fruit) {
    for (const [dx, dy] of [[-24, -70], [8, -92], [26, -58], [-6, -52], [18, -80]]) {
      circle(g, x + dx * s, y + dy * s, 5 * s, fruit);
    }
  }
}

// Pine tree, three stacked triangles.
export function pine(g, x, y, s, color) {
  rect(g, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#4a2f22');
  tri(g, x - 30 * s, y - 12 * s, x + 30 * s, y - 12 * s, x, y - 58 * s, color);
  tri(g, x - 24 * s, y - 42 * s, x + 24 * s, y - 42 * s, x, y - 84 * s, color);
  tri(g, x - 17 * s, y - 68 * s, x + 17 * s, y - 68 * s, x, y - 106 * s, color);
}

// Potted plant with leaves and optional flowers.
export function pottedPlant(g, x, y, s, pot, leaf, flower) {
  tri(g, x - 20 * s, y - 34 * s, x + 20 * s, y - 34 * s, x + 13 * s, y, pot);
  tri(g, x - 20 * s, y - 34 * s, x - 13 * s, y, x + 13 * s, y, pot);
  rect(g, x - 23 * s, y - 42 * s, 46 * s, 10 * s, pot);
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    const tipX = x + Math.sin(a) * 44 * s;
    const tipY = y - 42 * s - Math.cos(a) * 52 * s;
    line(g, x, y - 40 * s, tipX, tipY, leaf, 5 * s);
    g.fillStyle = leaf;
    g.beginPath();
    g.ellipse(tipX, tipY, 9 * s, 16 * s, a, 0, Math.PI * 2);
    g.fill();
  }
  if (flower) {
    for (const [dx, dy] of [[-26, -78], [0, -96], [26, -78]]) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(g, x + dx * s + Math.cos(a) * 7 * s, y + dy * s + Math.sin(a) * 7 * s, 6 * s, flower);
      }
      circle(g, x + dx * s, y + dy * s, 5 * s, '#ffd94d');
    }
  }
}

// Simple fish facing right (dir = -1 flips it).
export function fish(g, x, y, s, color, dir = 1) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, 26 * s, 13 * s, 0, 0, Math.PI * 2);
  g.fill();
  tri(g, x - dir * 22 * s, y, x - dir * 42 * s, y - 15 * s, x - dir * 42 * s, y + 15 * s, color);
  tri(g, x - 2 * s, y - 10 * s, x + 12 * s, y - 10 * s, x + 4 * s, y - 22 * s, color);
  circle(g, x + dir * 15 * s, y - 3 * s, 3.4 * s, '#14202e');
  g.strokeStyle = 'rgba(20,32,46,0.5)';
  g.lineWidth = 2 * s;
  g.beginPath();
  g.arc(x + dir * 6 * s, y, 10 * s, -1.1, 1.1, dir < 0);
  g.stroke();
}

// Branching coral.
export function coral(g, x, y, s, color) {
  g.strokeStyle = color;
  g.lineCap = 'round';
  const branch = (bx, by, angle, len, w, depth) => {
    const ex = bx + Math.sin(angle) * len;
    const ey = by - Math.cos(angle) * len;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(ex, ey);
    g.stroke();
    circle(g, ex, ey, w * 0.62, color);
    if (depth <= 0) return;
    branch(ex, ey, angle - 0.5, len * 0.72, w * 0.72, depth - 1);
    branch(ex, ey, angle + 0.45, len * 0.78, w * 0.72, depth - 1);
  };
  branch(x, y, 0, 44 * s, 11 * s, 3);
}

// Wavy seaweed / grass blades.
export function seaweed(g, x, y, s, color, blades = 5) {
  g.strokeStyle = color;
  g.lineWidth = 6 * s;
  g.lineCap = 'round';
  for (let i = 0; i < blades; i++) {
    const bx = x + (i - (blades - 1) / 2) * 13 * s;
    const h = (64 + (i % 3) * 22) * s;
    g.beginPath();
    g.moveTo(bx, y);
    g.quadraticCurveTo(bx + 14 * s, y - h * 0.55, bx - 6 * s, y - h);
    g.stroke();
  }
}

// Five-armed starfish.
export function starfish(g, x, y, s, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 30 * s : 13 * s;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
  for (const [dx, dy] of [[0, 0], [-12, -8], [12, -8], [-8, 12], [8, 12]]) {
    circle(g, x + dx * s, y + dy * s, 3 * s, 'rgba(255,255,255,0.75)');
  }
}

// Street / platform lamp post.
export function lampPost(g, x, y, s, lit = true) {
  line(g, x, y, x, y - 96 * s, '#2e3448', 6 * s);
  line(g, x, y - 96 * s, x + 26 * s, y - 96 * s, '#2e3448', 5 * s);
  if (lit) glowDisc(g, x + 30 * s, y - 88 * s, 10 * s, '#ffe9a8', 'rgba(255,205,90,0.4)');
  else circle(g, x + 30 * s, y - 88 * s, 10 * s, '#5a6478');
  tri(g, x + 14 * s, y - 96 * s, x + 46 * s, y - 96 * s, x + 30 * s, y - 112 * s, '#2e3448');
  rect(g, x - 10 * s, y - 4 * s, 20 * s, 6 * s, '#2e3448');
}

// Wooden crate with a stencilled mark.
export function crate(g, x, y, s, color, mark) {
  rect(g, x - 26 * s, y - 44 * s, 52 * s, 44 * s, color);
  g.strokeStyle = 'rgba(70,42,22,0.7)';
  g.lineWidth = 3 * s;
  g.strokeRect(x - 26 * s, y - 44 * s, 52 * s, 44 * s);
  line(g, x - 26 * s, y - 44 * s, x + 26 * s, y, 'rgba(70,42,22,0.45)', 3 * s);
  line(g, x + 26 * s, y - 44 * s, x - 26 * s, y, 'rgba(70,42,22,0.45)', 3 * s);
  if (mark) circle(g, x, y - 22 * s, 9 * s, mark);
}

// Butterfly with two wing pairs.
export function butterfly(g, x, y, s, wing, spot) {
  g.fillStyle = wing;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + d * 16 * s, y - 8 * s, 17 * s, 12 * s, d * -0.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(x + d * 13 * s, y + 10 * s, 13 * s, 10 * s, d * 0.5, 0, Math.PI * 2);
    g.fill();
    if (spot) circle(g, x + d * 18 * s, y - 10 * s, 5 * s, spot);
  }
  g.fillStyle = '#2c2440';
  g.beginPath();
  g.ellipse(x, y, 4.5 * s, 17 * s, 0, 0, Math.PI * 2);
  g.fill();
  line(g, x, y - 15 * s, x - 10 * s, y - 28 * s, '#2c2440', 2 * s);
  line(g, x, y - 15 * s, x + 10 * s, y - 28 * s, '#2c2440', 2 * s);
}

// Sitting cat silhouette with tail; eye colour is a parameter.
export function cat(g, x, y, s, fur, eye = '#ffd94d') {
  g.fillStyle = fur;
  g.beginPath();
  g.ellipse(x, y - 20 * s, 20 * s, 24 * s, 0, 0, Math.PI * 2);
  g.fill();
  circle(g, x, y - 52 * s, 15 * s, fur);
  tri(g, x - 14 * s, y - 60 * s, x - 4 * s, y - 62 * s, x - 13 * s, y - 76 * s, fur);
  tri(g, x + 14 * s, y - 60 * s, x + 4 * s, y - 62 * s, x + 13 * s, y - 76 * s, fur);
  g.strokeStyle = fur;
  g.lineWidth = 7 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + 16 * s, y - 6 * s);
  g.quadraticCurveTo(x + 44 * s, y - 4 * s, x + 40 * s, y - 34 * s);
  g.stroke();
  circle(g, x - 6 * s, y - 54 * s, 2.6 * s, eye);
  circle(g, x + 6 * s, y - 54 * s, 2.6 * s, eye);
}

// Water ripple arcs on a river / harbour surface.
export function ripples(g, y, color, rows = 3, seed = 7) {
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  let n = seed;
  const rand = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 9; i++) {
      const x = 30 + rand() * 540;
      const yy = y + r * 26 + rand() * 10;
      const w = 16 + rand() * 30;
      g.beginPath();
      g.moveTo(x - w / 2, yy);
      g.quadraticCurveTo(x, yy - 5, x + w / 2, yy);
      g.stroke();
    }
  }
}

// Deterministic speckle: stars, sparkles, flowers in a band.
export function speckle(g, count, y0, y1, color, rMax = 2.4, seed = 13) {
  let n = seed;
  const rand = () => { n = (n * 48271) % 2147483647; return n / 2147483647; };
  for (let i = 0; i < count; i++) {
    circle(g, rand() * PANEL_W, y0 + rand() * (y1 - y0), 0.9 + rand() * rMax, color);
  }
}
