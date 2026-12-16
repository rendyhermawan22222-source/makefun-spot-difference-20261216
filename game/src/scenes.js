// scenes.js — the eight dawn worlds of Semburat Fajar.
// Each scene paints itself twice: variant 0 (left panel, the original)
// and variant 1 (right panel, the twin). The painter receives the variant
// and changes exactly the seven things its `differences` list declares —
// each with a fair click radius and a name the game speaks when found.
// Differences are designed to be findable, never pixel-hunting: a missing
// lantern, a recoloured canopy, a flipped crescent, a clock that jumped.

import {
  PANEL_W, PANEL_H, wash, circle, ring, rect, roundRect, tri, line,
  glowDisc, crescent, cloud, bird, lantern, lanternString, house,
  marketBoat, sailBoat, tree, pine, pottedPlant, fish, coral, seaweed,
  starfish, lampPost, crate, butterfly, cat, ripples, speckle,
} from './art.js';

// ---------------------------------------------------------------- scene 1
function paintFloatingMarket(g, v) {
  wash(g, [[0, '#2e2a5e'], [0.42, '#b5506e'], [0.68, '#f2a65a'], [1, '#f7c873']]);
  speckle(g, 26, 8, 120, 'rgba(255,240,210,0.8)', 1.8, 31);
  glowDisc(g, 505, 105, 34, '#ffe9a8', 'rgba(255,180,80,0.55)');
  cloud(g, 130, 74, 0.9, 'rgba(255,205,180,0.85)');
  cloud(g, 330, 52, 0.7, 'rgba(255,190,170,0.7)');
  bird(g, 210, 96, 1);
  bird(g, 258, 76, 0.8);
  if (v === 0) bird(g, 120, 128, 1.15); // difference: the third dawn bird
  // far bank: stilt houses and palms
  rect(g, 0, 252, PANEL_W, 52, '#4a3560');
  house(g, 26, 196, 92, 72, '#7a4a52', '#3c2a4e', v === 0); // diff: lit windows
  house(g, 150, 210, 76, 58, '#8a5a4a', '#453058', true);
  house(g, 452, 204, 84, 64, '#6e4458', '#38284a', true);
  tree(g, 268, 268, 0.85, '#2e5e4e', '#ffb347');
  tree(g, 398, 270, 0.75, '#356854', null);
  line(g, 40, 268, 40, 300, '#3a2a3a', 5);
  line(g, 560, 268, 560, 300, '#3a2a3a', 5);
  // river
  washRiver(g, 300);
  if (v === 0) { // difference: the sun's golden road on the water
    for (let i = 0; i < 6; i++) {
      rect(g, 478 + (i % 2) * 14, 322 + i * 21, 58 - i * 5, 7, 'rgba(255,205,90,0.75)');
    }
  }
  ripples(g, 322, 'rgba(255,220,170,0.55)', 4, 41);
  lanternString(g, 40, 150, 560, 140, 6,
    ['#ff6b4a', '#ffb347', '#ff4d6d', '#ffd94d', '#ff8c42', '#ff6b4a'],
    v === 1 ? 2 : -1); // difference: one lantern missing from the string
  // the two market boats
  marketBoat(g, 196, 372, 1.12, v === 0 ? '#0e7c7b' : '#c2185b', '#ffd94d',
    v === 0 ? '#ff8c42' : '#7ac74f'); // diffs: canopy colour, crate fruit
  marketBoat(g, 408, 398, 0.78, '#7b2d8b', v === 0 ? '#e63946' : '#1d6fb8', '#ff4d6d');
  // dock crates in the near corner
  rect(g, 0, 438, 190, 32, '#5a3a26');
  for (let i = 0; i < 6; i++) line(g, i * 34, 438, i * 34, 470, '#46301f', 3);
  crate(g, 44, 440, 0.95, '#9c6b3f', '#ffd94d');
  crate(g, 102, 440, 0.95, '#8a5a34', '#ff6b4a');
  lantern(g, 152, 402, 0.95, '#ffb347');
  line(g, 152, 438, 152, 384, '#3a2a3a', 4);
}

function washRiver(g, y) {
  const grad = g.createLinearGradient(0, y, 0, PANEL_H);
  grad.addColorStop(0, '#7a4a72');
  grad.addColorStop(0.35, '#4a3a72');
  grad.addColorStop(1, '#2c2a5e');
  g.fillStyle = grad;
  g.fillRect(0, y, PANEL_W, PANEL_H - y);
  rect(g, 0, y, PANEL_W, 4, 'rgba(255,205,140,0.8)');
}

// ---------------------------------------------------------------- scene 2
function paintGreenhouse(g, v) {
  wash(g, [[0, '#ffe3b3'], [0.5, '#cdeac0'], [1, '#7fb069']]);
  glowDisc(g, 300, 86, 40, '#fff3c4', 'rgba(255,215,120,0.6)');
  // glass dome: arcs and pane lines over everything
  g.strokeStyle = 'rgba(90,130,110,0.55)';
  g.lineWidth = 4;
  for (const r of [150, 230, 310]) {
    g.beginPath();
    g.arc(300, 470, r, Math.PI, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(g, 300 + Math.cos(a) * 150, 470 + Math.sin(a) * 150,
      300 + Math.cos(a) * 310, 470 + Math.sin(a) * 310, 'rgba(90,130,110,0.45)', 3);
  }
  if (v === 0) bird(g, 516, 84, 1.05, '#5a6e52'); // diff: bird outside the glass
  cloud(g, 110, 66, 0.75, 'rgba(255,255,255,0.75)');
  // hanging lamps
  for (const [x, lit] of [[120, true], [300, v === 0], [480, true]]) {
    line(g, x, 0, x, 128, '#5a6e52', 3);
    if (lit) glowDisc(g, x, 148, 15, '#ffe9a8', 'rgba(255,205,90,0.45)');
    else circle(g, x, 148, 15, '#8a9a8a');
    tri(g, x - 24, 136, x + 24, 136, x, 112, '#3e6b4f');
  } // difference: the middle lamp is out
  butterfly(g, 428, 196, 1.05, v === 0 ? '#ff8c42' : '#9b5de5', '#fff3c4');
  butterfly(g, 168, 226, 0.8, '#00b4d8', '#ffffff');
  // back shelf of small pots
  rect(g, 36, 322, 528, 10, '#6b4a2f');
  const shelfPots = ['#c96f4a', '#4a7c59', '#b5506e', '#e0a458', '#5e8c61', '#c96f4a', '#7b2d8b'];
  shelfPots.forEach((c, i) => pottedPlant(g, 78 + i * 74, 322, 0.52, c, '#3e7c4f', i % 2 ? '#ffd94d' : null));
  // floor and the three hero plants
  rect(g, 0, 446, PANEL_W, 24, '#5e8c61');
  pottedPlant(g, 112, 452, 1.18, '#b5502e', '#2e7c4f', v === 0 ? '#ff4d6d' : '#4361ee');
  pottedPlant(g, 300, 456, 1.05, '#8a5a34', '#35704a', '#ffb347');
  if (v === 0) rect(g, 276, 424, 48, 9, '#ffd94d'); // diff: gold stripe on the pot
  pottedPlant(g, 488, 452, 1.12, '#4a7c59', '#2e7c4f', v === 0 ? '#ffd94d' : null);
  // watering can by the right plant
  const can = v === 0 ? '#0e7c7b' : '#d90429'; // difference: can colour
  roundRect(g, 532, 404, 46, 38, 8, can);
  tri(g, 532, 414, 506, 392, 532, 432, can);
  circle(g, 504, 390, 8, can);
  g.strokeStyle = can;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(555, 402, 17, Math.PI, Math.PI * 2);
  g.stroke();
  speckle(g, 30, 380, 446, 'rgba(255,255,220,0.5)', 1.6, 53);
}

// ---------------------------------------------------------------- scene 3
function paintHarbour(g, v) {
  wash(g, [[0, '#232946'], [0.45, '#5e548e'], [0.72, '#e08e6d'], [1, '#f2a65a']]);
  speckle(g, 34, 8, 130, 'rgba(255,240,210,0.85)', 1.8, 67);
  crescent(g, 532, 68, 27, '#f4f1de', '#3a3a66', v === 0 ? 1 : -1); // diff: moon flips
  cloud(g, 300, 66, 0.8, 'rgba(70,60,110,0.85)');
  bird(g, 356, 108, 0.9, '#1c1c34');
  if (v === 0) bird(g, 418, 84, 1.1, '#1c1c34'); // difference: the extra gull
  // lighthouse on its rock
  tri(g, 30, 330, 168, 330, 120, 262, '#3a3454');
  tri(g, 30, 330, 76, 262, 120, 262, '#453e63');
  const towerX = 99;
  rect(g, towerX - 26, 128, 52, 150, '#f4f1de');
  rect(g, towerX - 26, 168, 52, 34, v === 0 ? '#e63946' : '#0e7c7b'); // diff: stripe
  rect(g, towerX - 26, 232, 52, 34, '#e63946');
  rect(g, towerX - 32, 118, 64, 12, '#2c2440');
  if (v === 0) glowDisc(g, towerX, 100, 16, '#ffe9a8', 'rgba(255,205,90,0.55)');
  else circle(g, towerX, 100, 16, '#4a4a66'); // difference: lamp dark
  tri(g, towerX - 24, 86, towerX + 24, 86, towerX, 58, '#e63946');
  rect(g, towerX - 8, 272, 16, 26, '#2c2440');
  // warehouse on the quay
  rect(g, 428, 238, 146, 96, '#5e4a63');
  tri(g, 418, 238, 584, 238, 501, 196, '#3c2a4e');
  rect(g, 452, 262, 34, 34, v === 0 ? '#ffd94d' : '#2e3448'); // diff: warehouse window
  rect(g, 516, 262, 34, 34, '#ffd94d');
  line(g, 469, 262, 469, 296, '#6b4429', 3);
  line(g, 533, 262, 533, 296, '#6b4429', 3);
  rect(g, 486, 300, 30, 34, '#3a2a3a');
  // sea and boats
  washRiver(g, 334);
  ripples(g, 352, 'rgba(255,220,170,0.5)', 4, 71);
  sailBoat(g, 296, 362, 1.12, '#7a3b2e', '#f4f1de', v === 0 ? '#ff8c42' : null);
  sailBoat(g, 168, 404, 0.72, '#2e5e7c', '#ffe3b3', null);
  // buoy riding the swell
  const buoy = v === 0 ? '#e63946' : '#ffd60a'; // difference: buoy colour
  tri(g, 452, 428, 486, 428, 469, 392, buoy);
  rect(g, 458, 410, 22, 8, '#f4f1de');
  circle(g, 469, 388, 7, buoy);
  line(g, 469, 395, 469, 388, '#2c2440', 3);
  // quay crates and a lamp
  rect(g, 0, 440, 240, 30, '#46365a');
  crate(g, 52, 442, 0.95, '#9c6b3f', '#ff6b4a');
  crate(g, 112, 442, 0.95, '#8a5a34', null);
  crate(g, 82, 398, 0.85, '#a8763f', '#ffd94d');
  lampPost(g, 196, 442, 0.95, true);
}

// ---------------------------------------------------------------- scene 4
function paintClocktower(g, v) {
  wash(g, [[0, '#3a3a72'], [0.5, '#c65d7b'], [0.8, '#f2a65a'], [1, '#f7c873']]);
  speckle(g, 22, 8, 110, 'rgba(255,240,210,0.8)', 1.7, 83);
  glowDisc(g, 84, 92, 30, '#ffe9a8', 'rgba(255,180,80,0.5)');
  cloud(g, 452, 58, 0.8, 'rgba(255,205,180,0.8)');
  bird(g, 150, 140, 0.9);
  // neighbouring rooftops behind
  rect(g, 0, 268, 170, 202, '#5e4460');
  tri(g, -8, 268, 178, 268, 85, 206, '#3c2a4e');
  rect(g, 430, 252, 170, 218, '#63486a');
  tri(g, 422, 252, 608, 252, 515, 188, '#453058');
  // chimney with dawn smoke
  rect(g, 92, 196, 26, 52, '#7a4a52');
  if (v === 0) { // difference: three smoke puffs
    circle(g, 105, 176, 13, 'rgba(244,241,222,0.9)');
    circle(g, 122, 150, 17, 'rgba(244,241,222,0.8)');
    circle(g, 146, 120, 22, 'rgba(244,241,222,0.65)');
  } else {
    circle(g, 105, 176, 13, 'rgba(244,241,222,0.9)');
  }
  // the clocktower
  rect(g, 228, 128, 96, 342, '#8a5a6e');
  rect(g, 218, 116, 116, 16, '#5e3a52');
  tri(g, 222, 116, 330, 116, 276, 52, '#2e5e7c');
  // weather vane: arrow points with the wind
  line(g, 276, 52, 276, 26, '#2c2440', 4);
  const dir = v === 0 ? 1 : -1; // difference: vane swings round
  line(g, 276 - dir * 24, 32, 276 + dir * 24, 32, '#ffd94d', 4);
  tri(g, 276 + dir * 24, 24, 276 + dir * 24, 40, 276 + dir * 40, 32, '#ffd94d');
  tri(g, 276 - dir * 24, 24, 276 - dir * 24, 40, 276 - dir * 36, 32, '#ffb347');
  // clock face; the hands jump between panels
  circle(g, 276, 182, 40, '#f4f1de');
  ring(g, 276, 182, 40, '#2c2440', 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(g, 276 + Math.sin(a) * 32, 182 - Math.cos(a) * 32, i % 3 === 0 ? 3.4 : 2, '#2c2440');
  }
  const hourA = (v === 0 ? 6.1 : 7.35) / 12 * Math.PI * 2; // difference: the time
  const minA = (v === 0 ? 5 : 21) / 60 * Math.PI * 2;
  line(g, 276, 182, 276 + Math.sin(hourA) * 20, 182 - Math.cos(hourA) * 20, '#2c2440', 6);
  line(g, 276, 182, 276 + Math.sin(minA) * 30, 182 - Math.cos(minA) * 30, '#c2185b', 4);
  circle(g, 276, 182, 5, '#2c2440');
  rect(g, 260, 256, 32, 44, v === 0 ? '#ffd94d' : '#2e3448'); // diff: tower window
  line(g, 276, 256, 276, 300, '#6b4429', 3);
  rect(g, 254, 402, 44, 68, '#3a2a3a');
  // laundry line strung to the right roof
  line(g, 324, 150, 560, 128, '#2c2440', 2.5);
  const shirts = ['#00b4d8', v === 0 ? '#e63946' : '#0e7c7b', '#ffd94d', '#f4f1de'];
  shirts.forEach((c, i) => { // difference: the red shirt turned teal
    const x = 356 + i * 56;
    const y = 150 - i * 5 + Math.sin(i * 1.7) * 4;
    rect(g, x, y, 34, 40, c);
    rect(g, x - 8, y + 2, 10, 18, c);
    rect(g, x + 32, y + 2, 10, 18, c);
    line(g, x + 6, y, x + 6, y - 8, '#2c2440', 2.5);
    line(g, x + 28, y, x + 28, y - 8, '#2c2440', 2.5);
  });
  // foreground roofs, windows, pigeons and the cat
  rect(g, 0, 372, 228, 98, '#4a3454');
  tri(g, -6, 372, 234, 372, 114, 318, '#33244a');
  rect(g, 372, 356, 228, 114, '#523a5e');
  tri(g, 366, 356, 606, 356, 486, 300, '#3c2a4e');
  for (const [x, y, lit] of [[36, 404, 1], [96, 404, 0], [156, 404, 1], [420, 396, 1], [486, 396, 0], [540, 396, 1]]) {
    rect(g, x, y, 30, 38, lit ? '#ffd94d' : '#2e3448');
    line(g, x + 15, y, x + 15, y + 38, '#33244a', 3);
  }
  pigeon(g, 66, 344, 1);
  if (v === 0) pigeon(g, 122, 332, 1.05); // difference: second pigeon
  pigeon(g, 176, 346, 0.9);
  cat(g, 462, 338, 1.05, v === 0 ? '#2c2440' : '#e07a2e'); // difference: cat colour
}

function pigeon(g, x, y, s) {
  g.fillStyle = '#8a93a8';
  g.beginPath();
  g.ellipse(x, y - 12 * s, 17 * s, 12 * s, -0.25, 0, Math.PI * 2);
  g.fill();
  circle(g, x + 15 * s, y - 24 * s, 8 * s, '#5e8c7c');
  tri(g, x + 22 * s, y - 25 * s, x + 31 * s, y - 22 * s, x + 22 * s, y - 20 * s, '#ffb347');
  tri(g, x - 14 * s, y - 16 * s, x - 32 * s, y - 24 * s, x - 28 * s, y - 6 * s, '#6e7890');
  line(g, x - 3 * s, y - 2 * s, x - 3 * s, y + 4 * s, '#e07a2e', 2.4 * s);
  line(g, x + 5 * s, y - 2 * s, x + 5 * s, y + 4 * s, '#e07a2e', 2.4 * s);
}

// ---------------------------------------------------------------- scene 5
function paintReef(g, v) {
  wash(g, [[0, '#7fd4c1'], [0.4, '#2a9d8f'], [1, '#14586e']]);
  // morning light rays slanting through the shallows
  g.fillStyle = 'rgba(255,243,196,0.20)';
  for (const x of [60, 190, 330, 470]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 52, 0);
    g.lineTo(x + 150, 400);
    g.lineTo(x + 66, 400);
    g.closePath();
    g.fill();
  }
  speckle(g, 46, 20, 400, 'rgba(255,255,255,0.45)', 1.7, 97);
  // jellyfish drifting top-left
  g.fillStyle = 'rgba(255,183,213,0.85)';
  g.beginPath();
  g.arc(84, 74, 30, Math.PI, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,183,213,0.8)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(62 + i * 11, 76);
    g.quadraticCurveTo(56 + i * 11, 104, 64 + i * 11, 128);
    g.stroke();
  }
  // the big fish and its school
  fish(g, 138, 168, 1.25, v === 0 ? '#ff8c42' : '#9b5de5'); // diff: fish colour
  fish(g, 236, 118, 0.8, '#ffd60a');
  fish(g, 292, 146, 0.7, '#4cc9f0');
  fish(g, 196, 222, 0.65, '#f72585', -1);
  fish(g, 452, 128, 0.85, '#ffd60a', -1);
  fish(g, 508, 168, 0.65, '#4cc9f0', -1);
  // turtle cruising the middle
  turtle(g, 338, 252, v);
  // bubbles rising on the right
  const bubbleCount = v === 0 ? 6 : 2; // difference: the bubble column
  for (let i = 0; i < bubbleCount; i++) {
    const bx = 522 + Math.sin(i * 1.9) * 13;
    const by = 292 - i * 34;
    ring(g, bx, by, 7 + (i % 3) * 3, 'rgba(255,255,255,0.85)', 2.4);
    circle(g, bx - 3, by - 3, 2.2, 'rgba(255,255,255,0.9)');
  }
  // sandy floor
  g.fillStyle = '#e9d8a6';
  g.beginPath();
  g.moveTo(0, 412);
  g.quadraticCurveTo(150, 392, 300, 408);
  g.quadraticCurveTo(460, 424, 600, 404);
  g.lineTo(600, 470);
  g.lineTo(0, 470);
  g.closePath();
  g.fill();
  speckle(g, 40, 420, 466, 'rgba(180,150,90,0.6)', 2, 103);
  coral(g, 78, 452, 1.12, v === 0 ? '#ff6b9d' : '#06d6a0'); // diff: coral colour
  coral(g, 150, 458, 0.8, '#ff9e5e');
  coral(g, 560, 460, 0.72, '#c77dff');
  seaweed(g, 252, 458, 0.95, '#2a9d5f', 5);
  seaweed(g, 548, 458, 1.0, '#1f7a4d', v === 0 ? 5 : 2); // diff: seaweed thins
  // treasure chest on the sand
  chest(g, 196, 448, v);
  starfish(g, 452, 428, 1.05, v === 0 ? '#ff8c42' : '#ff4d8d'); // diff: starfish
  starfish(g, 330, 448, 0.7, '#e07a2e');
  for (const [x, y] of [[110, 446], [392, 456], [500, 452]]) {
    g.fillStyle = '#f4f1de';
    g.beginPath();
    g.arc(x, y, 13, Math.PI, Math.PI * 2);
    g.fill();
    line(g, x, y, x - 9, y - 11, '#c9b896', 2);
    line(g, x, y, x, y - 13, '#c9b896', 2);
    line(g, x, y, x + 9, y - 11, '#c9b896', 2);
  }
}

function turtle(g, x, y, v) {
  g.fillStyle = '#5e8c61';
  for (const [dx, dy, a] of [[-34, 22, 0.7], [30, 24, -0.7], [-40, -16, -0.6], [36, -18, 0.6]]) {
    g.beginPath();
    g.ellipse(x + dx, y + dy, 22, 10, a, 0, Math.PI * 2);
    g.fill();
  }
  circle(g, x + 62, y - 6, 15, '#7fb069');
  circle(g, x + 68, y - 10, 3.2, '#14202e');
  g.fillStyle = '#3e7c4f';
  g.beginPath();
  g.ellipse(x, y, 56, 38, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2e5e3a';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(x, y, 56, 38, 0, 0, Math.PI * 2);
  g.stroke();
  // shell pattern: five pale spots, or only two
  const spots = v === 0
    ? [[-30, -14], [0, -22], [30, -14], [-18, 14], [20, 14]]
    : [[-30, -14], [30, -14]];
  for (const [dx, dy] of spots) {
    g.fillStyle = '#a7c957';
    g.beginPath();
    g.ellipse(x + dx, y + dy, 13, 10, 0, 0, Math.PI * 2);
    g.fill();
  }
}

function chest(g, x, y, v) {
  rect(g, x - 42, y - 34, 84, 34, '#7a4a26');
  rect(g, x - 42, y - 34, 84, 8, '#5e3a1e');
  rect(g, x - 6, y - 34, 12, 34, '#ffd60a');
  if (v === 0) { // difference: lid open, gems spilling light
    g.save();
    g.translate(x - 42, y - 34);
    g.rotate(-0.85);
    rect(g, 0, -20, 84, 20, '#8a5a30');
    rect(g, 36, -20, 12, 20, '#ffd60a');
    g.restore();
    glowDisc(g, x, y - 40, 13, '#fff3c4', 'rgba(255,215,90,0.55)');
    circle(g, x - 20, y - 40, 8, '#f72585');
    circle(g, x + 2, y - 46, 9, '#4cc9f0');
    circle(g, x + 22, y - 39, 8, '#06d6a0');
  } else {
    g.fillStyle = '#8a5a30';
    g.beginPath();
    g.arc(x, y - 34, 42, Math.PI, Math.PI * 2);
    g.fill();
    rect(g, x - 6, y - 66, 12, 32, '#ffd60a');
  }
  circle(g, x, y - 22, 8, '#ffd60a');
  circle(g, x, y - 22, 3.4, '#7a4a26');
}

// ---------------------------------------------------------------- scene 6
function paintDawnTrain(g, v) {
  wash(g, [[0, '#3a3a72'], [0.48, '#c65d7b'], [0.78, '#f2a65a'], [1, '#f7c873']]);
  glowDisc(g, 540, 84, 32, '#ffe9a8', 'rgba(255,180,80,0.55)');
  cloud(g, 150, 62, 0.85, 'rgba(255,205,180,0.8)');
  bird(g, 300, 84, 0.9);
  bird(g, 348, 64, 0.75);
  // layered mountains
  tri(g, -20, 268, 190, 268, 85, 128, '#5e548e');
  tri(g, 120, 268, 380, 268, 250, 108, '#4a4478');
  tri(g, 330, 268, 620, 268, 480, 140, '#5e548e');
  tri(g, 228, 138, 272, 138, 250, 108, '#f4f1de');
  tri(g, 66, 152, 104, 152, 85, 128, '#f4f1de');
  rect(g, 0, 262, PANEL_W, 208, '#6e5a72');
  // station sign with its dawn emblem
  line(g, 52, 262, 52, 150, '#3a2a3a', 6);
  line(g, 158, 262, 158, 150, '#3a2a3a', 6);
  roundRect(g, 30, 118, 150, 48, 8, '#2c2440');
  ring(g, 30, 118, 1, '#ffd94d', 0);
  g.strokeStyle = '#ffd94d';
  g.lineWidth = 3;
  g.strokeRect(36, 124, 138, 36);
  if (v === 0) { // difference: sun emblem on the sign
    circle(g, 62, 142, 11, '#ffd94d');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(g, 62 + Math.cos(a) * 14, 142 + Math.sin(a) * 14,
        62 + Math.cos(a) * 19, 142 + Math.sin(a) * 19, '#ffd94d', 2.6);
    }
  } else {
    crescent(g, 62, 142, 12, '#f4f1de', '#2c2440', 1);
  }
  g.fillStyle = '#f4f1de';
  g.font = 'bold 25px system-ui, sans-serif';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('FAJAR', 88, 144);
  // the train: two cars and the locomotive
  trainCar(g, 84, 252, '#2e5e7c', v === 0);
  trainCar(g, 262, 252, v === 0 ? '#0e7c7b' : '#c2185b', false); // diff: stripe
  locomotive(g, 452, 252, v);
  // tracks and platform
  rect(g, 0, 368, PANEL_W, 10, '#3a2a3a');
  for (let i = 0; i < 16; i++) rect(g, 8 + i * 38, 366, 20, 14, '#5a3a26');
  line(g, 0, 368, PANEL_W, 368, '#c9c9d4', 3);
  rect(g, 0, 396, PANEL_W, 74, '#8a6e7c');
  rect(g, 0, 396, PANEL_W, 8, '#ffd94d');
  for (let i = 0; i < 10; i++) line(g, i * 64, 404, i * 64, 470, 'rgba(60,40,60,0.35)', 3);
  // luggage stack waiting on the platform
  roundRect(g, 84, 416, 66, 34, 7, v === 0 ? '#e63946' : '#4361ee'); // diff: case
  rect(g, 110, 416, 12, 34, '#f4f1de');
  roundRect(g, 96, 388, 46, 30, 6, '#ffb347');
  rect(g, 114, 388, 10, 30, '#7a4a26');
  crate(g, 196, 452, 0.9, '#9c6b3f', '#ff6b4a');
  lampPost(g, 44, 452, 1.0, v === 0); // difference: platform lamp out
  lampPost(g, 330, 452, 1.0, true);
  // signal gantry at the far end
  line(g, 552, 396, 552, 196, '#2c2440', 7);
  roundRect(g, 534, 188, 36, 64, 8, '#2c2440');
  circle(g, 552, 206, 11, v === 0 ? '#3a2a3a' : '#ff2e2e'); // difference: signal
  circle(g, 552, 234, 11, v === 0 ? '#2ee66b' : '#3a2a3a');
  if (v === 0) glowDisc(g, 552, 234, 8, '#b8ffd0', 'rgba(60,255,140,0.4)');
  else glowDisc(g, 552, 206, 8, '#ffd0d0', 'rgba(255,60,60,0.4)');
}

function trainCar(g, x, y, stripe, passenger) {
  roundRect(g, x, y, 168, 92, 12, '#f4f1de');
  rect(g, x, y + 62, 168, 30, stripe);
  rect(g, x - 4, y - 12, 176, 16, '#5e3a52');
  for (let i = 0; i < 4; i++) {
    const wx = x + 16 + i * 40;
    roundRect(g, wx, y + 16, 30, 34, 5, '#ffd94d');
    if (passenger && i === 2) { // difference: a passenger waves
      circle(g, wx + 15, y + 34, 9, '#7a4a3a');
      g.fillStyle = '#c2185b';
      g.beginPath();
      g.arc(wx + 15, y + 52, 11, Math.PI, Math.PI * 2);
      g.fill();
      line(g, wx + 22, y + 42, wx + 30, y + 26, '#7a4a3a', 5);
    }
  }
  for (const dx of [30, 138]) {
    circle(g, x + dx, y + 104, 17, '#2c2440');
    circle(g, x + dx, y + 104, 7, '#8a93a8');
  }
}

function locomotive(g, x, y, v) {
  roundRect(g, x, y + 22, 118, 70, 12, '#7a2e4e');
  rect(g, x, y + 62, 118, 30, '#5e2140');
  roundRect(g, x + 66, y - 26, 52, 66, 8, '#8a3a5e');
  roundRect(g, x + 76, y - 16, 32, 30, 5, '#ffd94d');
  rect(g, x + 8, y - 8, 20, 34, '#2c2440');
  rect(g, x + 2, y - 16, 32, 10, '#2c2440');
  // steam: a full plume, or a single puff
  const puffs = v === 0 ? [[18, -44, 15], [34, -74, 20], [58, -102, 26]] : [[18, -44, 15]];
  for (const [dx, dy, r] of puffs) circle(g, x + dx, y + dy, r, 'rgba(244,241,222,0.92)');
  circle(g, x + 12, y + 40, 12, '#ffe9a8');
  glowDisc(g, x + 12, y + 40, 7, '#fff3c4', 'rgba(255,215,90,0.5)');
  for (const dx of [26, 92]) {
    circle(g, x + dx, y + 104, 19, '#2c2440');
    circle(g, x + dx, y + 104, 8, '#8a93a8');
  }
  tri(g, x - 4, y + 92, x + 26, y + 92, x - 4, y + 66, '#ffb347');
}

// ---------------------------------------------------------------- scene 7
function paintTeaTerraces(g, v) {
  wash(g, [[0, '#ffe3b3'], [0.4, '#f2c48d'], [1, '#a7c957']]);
  glowDisc(g, 96, 84, 34, '#fff3c4', 'rgba(255,215,120,0.6)');
  cloud(g, 300, 58, 0.8, 'rgba(255,255,255,0.8)');
  if (v === 0) bird(g, 424, 82, 1.05, '#5a6e52'); // difference: the extra bird
  bird(g, 486, 106, 0.85, '#5a6e52');
  // bamboo grove on the left
  for (const [x, h] of [[34, 250], [58, 290], [118, 262]]) bamboo(g, x, 330, h);
  if (v === 0) bamboo(g, 88, 330, 306); // difference: one more bamboo stalk
  // terraced bands stepping down the hill
  const bands = [
    [196, '#7fb069'], [244, '#6aa84f'], [292, '#588157'],
    [340, '#4a7c59'], [388, '#3e6b4f'], [436, '#2e5e4e'],
  ];
  bands.forEach(([y, color], i) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, y + 34);
    g.quadraticCurveTo(200, y - 16, 400, y + 10);
    g.quadraticCurveTo(520, y + 24, 600, y + 6);
    g.lineTo(600, 470);
    g.lineTo(0, 470);
    g.closePath();
    g.fill();
    // tea bushes dotted along each terrace lip
    for (let k = 0; k < 11; k++) {
      const bx = 36 + k * 54 + (i % 2) * 22;
      const by = y + 22 + Math.sin(k * 1.3 + i) * 7;
      circle(g, bx, by, 13, 'rgba(30,80,50,0.55)');
      circle(g, bx - 5, by - 5, 4, 'rgba(190,240,170,0.8)');
    }
  });
  // a band of flowers along the fourth terrace
  for (let k = 0; k < 9; k++) { // difference: flower colour
    const fx = 120 + k * 34;
    const fy = 404 + Math.sin(k * 1.1) * 6;
    circle(g, fx, fy, 7, v === 0 ? '#ff4d8d' : '#ffffff');
    circle(g, fx, fy, 2.8, '#ffd94d');
  }
  // dawn mist lying across the middle terraces
  if (v === 0) { // difference: the mist band
    g.fillStyle = 'rgba(255,250,235,0.55)';
    g.beginPath();
    g.ellipse(196, 262, 168, 24, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(330, 276, 130, 18, 0, 0, Math.PI * 2);
    g.fill();
  }
  // pickers' hut on the upper right terrace
  house(g, 448, 168, 98, 74, '#a8763f', '#5e3a1e', true);
  rect(g, 512, 186, 20, 26, v === 0 ? '#ffd94d' : '#2e3448'); // diff: hut window
  tree(g, 420, 252, 0.8, '#2e7c4f', '#ffb347');
  // two tea pickers at work
  picker(g, 292, 372, v === 0 ? '#f2d492' : '#e63946'); // diff: hat colour
  picker(g, 452, 412, '#f2d492');
  // the harvest basket beside the first picker
  basket(g, 356, 384, v === 0); // difference: basket full or empty
  basket(g, 512, 424, true);
  speckle(g, 26, 420, 466, 'rgba(255,255,220,0.5)', 1.8, 113);
}

function bamboo(g, x, y, h) {
  line(g, x, y, x + 6, y - h, '#3e7c4f', 9);
  for (let i = 1; i < 6; i++) {
    const yy = y - (h / 6) * i;
    line(g, x + i, yy, x + i + 8, yy, '#2e5e3a', 3);
  }
  g.fillStyle = '#4a9d5f';
  for (const [dx, dy, a] of [[-26, -h + 26, -0.7], [30, -h + 10, 0.7], [-20, -h + 66, -0.9], [26, -h + 52, 0.9], [2, -h - 6, 0]]) {
    g.beginPath();
    g.ellipse(x + dx, y + dy, 26, 8, a, 0, Math.PI * 2);
    g.fill();
  }
}

function picker(g, x, y, hat) {
  line(g, x, y - 34, x - 12, y, '#3a4a6e', 9);
  line(g, x, y - 34, x + 13, y, '#3a4a6e', 9);
  g.fillStyle = '#c65d7b';
  g.beginPath();
  g.moveTo(x - 15, y - 30);
  g.lineTo(x + 15, y - 30);
  g.lineTo(x + 10, y - 66);
  g.lineTo(x - 10, y - 66);
  g.closePath();
  g.fill();
  line(g, x + 10, y - 58, x + 32, y - 40, '#c65d7b', 8);
  line(g, x - 10, y - 58, x - 28, y - 42, '#c65d7b', 8);
  circle(g, x, y - 76, 11, '#a8765a');
  tri(g, x - 26, y - 82, x + 26, y - 82, x, y - 104, hat);
  rect(g, x - 26, y - 85, 52, 5, hat);
}

function basket(g, x, y, full) {
  tri(g, x - 26, y - 30, x + 26, y - 30, x + 17, y, '#9c6b3f');
  tri(g, x - 26, y - 30, x - 17, y, x + 17, y, '#9c6b3f');
  rect(g, x - 28, y - 36, 56, 9, '#7a4a26');
  line(g, x - 20, y - 16, x + 20, y - 16, 'rgba(70,42,22,0.6)', 3);
  if (full) {
    for (const [dx, dy] of [[-15, -40], [0, -46], [15, -40], [-7, -36], [8, -36]]) {
      circle(g, x + dx, y + dy, 9, '#4a9d5f');
    }
  }
}

// ---------------------------------------------------------------- scene 8
function paintObservatory(g, v) {
  wash(g, [[0, '#141432'], [0.52, '#3a3a72'], [0.8, '#c65d7b'], [1, '#f2a65a']]);
  speckle(g, 90, 6, 250, 'rgba(255,244,214,0.9)', 1.9, 127);
  crescent(g, 522, 74, 28, '#f4f1de', '#23234e', v === 0 ? 1 : -1); // diff: moon
  if (v === 0) { // difference: the dawn comet
    const grad = g.createLinearGradient(96, 62, 196, 122);
    grad.addColorStop(0, 'rgba(160,230,255,0.95)');
    grad.addColorStop(1, 'rgba(160,230,255,0)');
    g.strokeStyle = grad;
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(100, 66);
    g.lineTo(198, 124);
    g.stroke();
    glowDisc(g, 98, 64, 11, '#e8fbff', 'rgba(160,230,255,0.6)');
  }
  if (v === 0) sparkle(g, 392, 112, 17); // difference: the bright morning star
  sparkle(g, 250, 66, 10);
  sparkle(g, 452, 168, 9);
  // rolling hills
  g.fillStyle = '#2e3a5e';
  g.beginPath();
  g.moveTo(0, 348);
  g.quadraticCurveTo(180, 292, 360, 332);
  g.quadraticCurveTo(500, 360, 600, 330);
  g.lineTo(600, 470);
  g.lineTo(0, 470);
  g.closePath();
  g.fill();
  g.fillStyle = '#22304e';
  g.beginPath();
  g.moveTo(0, 404);
  g.quadraticCurveTo(220, 362, 430, 396);
  g.quadraticCurveTo(540, 412, 600, 398);
  g.lineTo(600, 470);
  g.lineTo(0, 470);
  g.closePath();
  g.fill();
  // the observatory: drum wall, dome, slit and telescope
  rect(g, 196, 300, 150, 96, '#8a93a8');
  rect(g, 196, 300, 150, 14, '#6e7890');
  for (const wx of [220, 262, 304]) rect(g, wx, 336, 24, 30, '#ffd94d');
  rect(g, 256, 366, 30, 30, '#2c2440');
  g.fillStyle = '#c9d2e0';
  g.beginPath();
  g.arc(271, 300, 84, Math.PI, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(90,104,130,0.7)';
  g.lineWidth = 3;
  for (const a of [0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8]) {
    line(g, 271, 300, 271 + Math.cos(Math.PI + a) * 84, 300 + Math.sin(Math.PI + a) * 84,
      'rgba(90,104,130,0.45)', 2.4);
  }
  // open slit, and the telescope swung between panels
  rect(g, 292, 216, 26, 84, '#141432');
  const angle = v === 0 ? -0.92 : -0.38; // difference: telescope aim
  const px = 305;
  const py = 262;
  const tx = px + Math.cos(angle) * 104;
  const ty = py + Math.sin(angle) * 104;
  line(g, px, py, tx, ty, '#e8c872', 17);
  line(g, px, py, tx, ty, '#b8912e', 7);
  circle(g, tx, ty, 12, '#f4f1de');
  ring(g, tx, ty, 12, '#8a6e1e', 4);
  circle(g, px, py, 11, '#5e3a52');
  // astronomer's cabin
  house(g, 446, 316, 98, 74, '#7a4a52', '#3c2a4e', true);
  rect(g, 514, 332, 20, 26, v === 0 ? '#ffd94d' : '#2e3448'); // diff: cabin window
  // pines, the owl's branch, path lanterns
  pine(g, 66, 420, 1.25, '#1e4d3a');
  pine(g, 128, 438, 1.0, '#256149');
  pine(g, 566, 428, 1.15, '#1e4d3a');
  pine(g, 408, 404, 0.85, '#256149');
  line(g, 66, 330, 118, 318, '#3a2a3a', 6);
  if (v === 0) owl(g, 102, 318); // difference: the owl on its branch
  // winding path with two lanterns
  g.strokeStyle = 'rgba(233,216,166,0.75)';
  g.lineWidth = 17;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(271, 470);
  g.quadraticCurveTo(320, 432, 366, 440);
  g.quadraticCurveTo(420, 448, 486, 396);
  g.stroke();
  pathLantern(g, 366, 436, v === 0); // difference: path lantern out
  pathLantern(g, 452, 420, true);
  speckle(g, 34, 420, 466, 'rgba(255,214,150,0.7)', 2, 131);
}

function sparkle(g, x, y, s) {
  g.fillStyle = '#fff3c4';
  g.beginPath();
  g.moveTo(x, y - s);
  g.quadraticCurveTo(x, y, x + s, y);
  g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y);
  g.quadraticCurveTo(x, y, x, y - s);
  g.fill();
  circle(g, x, y, s * 0.22, '#ffffff');
}

function owl(g, x, y) {
  g.fillStyle = '#7a5a3a';
  g.beginPath();
  g.ellipse(x, y - 20, 17, 22, 0, 0, Math.PI * 2);
  g.fill();
  tri(g, x - 15, y - 34, x - 5, y - 36, x - 14, y - 48, '#7a5a3a');
  tri(g, x + 15, y - 34, x + 5, y - 36, x + 14, y - 48, '#7a5a3a');
  circle(g, x - 7, y - 28, 7.5, '#f4f1de');
  circle(g, x + 7, y - 28, 7.5, '#f4f1de');
  circle(g, x - 7, y - 28, 3.6, '#2c2440');
  circle(g, x + 7, y - 28, 3.6, '#2c2440');
  tri(g, x - 4, y - 20, x + 4, y - 20, x, y - 13, '#ffb347');
  g.fillStyle = '#a8845a';
  g.beginPath();
  g.ellipse(x, y - 6, 10, 12, 0, 0, Math.PI * 2);
  g.fill();
}

function pathLantern(g, x, y, lit) {
  line(g, x, y, x, y - 34, '#2c2440', 5);
  if (lit) glowDisc(g, x, y - 44, 10, '#ffe9a8', 'rgba(255,205,90,0.45)');
  else circle(g, x, y - 44, 10, '#5a6478');
  tri(g, x - 15, y - 50, x + 15, y - 50, x, y - 64, '#2c2440');
  rect(g, x - 8, y - 2, 16, 5, '#2c2440');
}

// ---------------------------------------------------------------- registry
// par: seconds a sharp eye needs; beating par earns the time bonus.
export const SCENES = [
  {
    name: 'Pasar Terapung Fajar',
    subtitle: 'Floating market at first light',
    par: 75,
    paint: paintFloatingMarket,
    differences: [
      { x: 120, y: 128, r: 30, label: 'The third dawn bird is gone' },
      { x: 257, y: 207, r: 34, label: 'A lantern is missing from the string' },
      { x: 44, y: 222, r: 32, label: 'The stilt-house windows went dark' },
      { x: 196, y: 296, r: 38, label: 'The boat canopy changed colour' },
      { x: 196, y: 342, r: 34, label: 'Oranges became green mangoes' },
      { x: 462, y: 353, r: 30, label: 'The little boat flies a blue flag' },
      { x: 505, y: 392, r: 40, label: "The sun's golden road vanished" },
    ],
  },
  {
    name: 'Rumah Kaca Fajar',
    subtitle: 'Greenhouse at first light',
    par: 80,
    paint: paintGreenhouse,
    differences: [
      { x: 516, y: 84, r: 30, label: 'The bird outside the glass flew off' },
      { x: 300, y: 148, r: 32, label: 'The middle hanging lamp is out' },
      { x: 428, y: 196, r: 36, label: 'The butterfly turned violet' },
      { x: 112, y: 338, r: 38, label: 'Pink blooms became blue' },
      { x: 300, y: 428, r: 32, label: 'The gold stripe left the pot' },
      { x: 488, y: 344, r: 38, label: 'The yellow flowers never opened' },
      { x: 548, y: 412, r: 36, label: 'The watering can turned red' },
    ],
  },
  {
    name: 'Pelabuhan Lentera Padam',
    subtitle: 'Harbour as the lanterns go out',
    par: 85,
    paint: paintHarbour,
    differences: [
      { x: 99, y: 100, r: 32, label: 'The lighthouse lamp is dark' },
      { x: 532, y: 68, r: 34, label: 'The crescent moon flipped' },
      { x: 418, y: 84, r: 30, label: 'One gull wheeled away' },
      { x: 99, y: 185, r: 34, label: 'A lighthouse stripe turned teal' },
      { x: 327, y: 308, r: 32, label: 'The sail lost its orange patch' },
      { x: 469, y: 279, r: 32, label: 'The warehouse window went dark' },
      { x: 469, y: 410, r: 34, label: 'The buoy turned yellow' },
    ],
  },
  {
    name: 'Atap Menara Jam',
    subtitle: 'Clocktower rooftops at dawn',
    par: 85,
    paint: paintClocktower,
    differences: [
      { x: 276, y: 32, r: 36, label: 'The weather vane swung round' },
      { x: 128, y: 142, r: 42, label: 'The chimney smoke thinned out' },
      { x: 276, y: 182, r: 46, label: 'The clock jumped an hour' },
      { x: 429, y: 165, r: 34, label: 'The red shirt turned teal' },
      { x: 276, y: 278, r: 32, label: 'The tower window went dark' },
      { x: 122, y: 318, r: 32, label: 'A pigeon left the roof' },
      { x: 462, y: 308, r: 40, label: 'The roof cat turned ginger' },
    ],
  },
  {
    name: 'Terumbu Pagi',
    subtitle: 'Coral shallows in morning light',
    par: 90,
    paint: paintReef,
    differences: [
      { x: 138, y: 168, r: 40, label: 'The big fish turned violet' },
      { x: 338, y: 252, r: 44, label: 'The turtle lost three shell spots' },
      { x: 522, y: 214, r: 40, label: 'The bubble column dwindled' },
      { x: 78, y: 392, r: 40, label: 'The coral turned green' },
      { x: 196, y: 424, r: 42, label: 'The treasure chest snapped shut' },
      { x: 452, y: 428, r: 36, label: 'The starfish turned pink' },
      { x: 548, y: 398, r: 38, label: 'The seaweed thinned out' },
    ],
  },
  {
    name: 'Kereta Fajar Tiba',
    subtitle: 'The dawn train arrives',
    par: 90,
    paint: paintDawnTrain,
    differences: [
      { x: 62, y: 142, r: 34, label: 'The sign lost its sun emblem' },
      { x: 470, y: 168, r: 44, label: 'The steam plume shrank to one puff' },
      { x: 196, y: 286, r: 34, label: 'The waving passenger vanished' },
      { x: 346, y: 330, r: 38, label: 'A carriage stripe turned magenta' },
      { x: 552, y: 220, r: 38, label: 'The signal flipped to red' },
      { x: 74, y: 364, r: 32, label: 'The platform lamp went out' },
      { x: 117, y: 433, r: 38, label: 'The red suitcase turned blue' },
    ],
  },
  {
    name: 'Teras Teh Berkabut',
    subtitle: 'Tea terraces in the mist',
    par: 95,
    paint: paintTeaTerraces,
    differences: [
      { x: 424, y: 82, r: 30, label: 'A dawn bird slipped away' },
      { x: 92, y: 150, r: 40, label: 'A bamboo stalk is missing' },
      { x: 196, y: 262, r: 48, label: 'The mist band lifted' },
      { x: 522, y: 199, r: 30, label: "The hut window went dark" },
      { x: 292, y: 282, r: 36, label: "The picker's hat turned red" },
      { x: 356, y: 356, r: 36, label: 'The harvest basket is empty' },
      { x: 256, y: 404, r: 44, label: 'The terrace flowers turned white' },
    ],
  },
  {
    name: 'Observatorium Subuh',
    subtitle: 'Observatory before sunrise',
    par: 95,
    paint: paintObservatory,
    differences: [
      { x: 130, y: 92, r: 46, label: 'The dawn comet faded away' },
      { x: 522, y: 74, r: 34, label: 'The crescent moon flipped' },
      { x: 392, y: 112, r: 32, label: 'The morning star went out' },
      { x: 338, y: 212, r: 48, label: 'The telescope swung to a new star' },
      { x: 102, y: 292, r: 36, label: 'The owl left its branch' },
      { x: 524, y: 345, r: 32, label: "The cabin window went dark" },
      { x: 366, y: 392, r: 32, label: 'A path lantern went out' },
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((n, s) => n + s.differences.length, 0);
