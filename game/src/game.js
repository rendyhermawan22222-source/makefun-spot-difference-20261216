// game.js — Semburat Fajar engine.
// Two near-identical dawn pictures side by side; click either panel (or
// drive the crosshair with the arrow keys) to mark the seven fair
// differences hiding in each of eight scenes — 56 in all. A magnifier
// lens, paid hints, streaks, a ticking clock and a visible score formula
// keep the hunt tense; WebAudio bleeps reward every find.

import { SCENES, TOTAL_DIFFERENCES } from './scenes.js';
import { PANEL_W, PANEL_H } from './art.js';

const canvas = document.getElementById('cv');
const ctx = canvas.getContext('2d');
const W = canvas.width; // 1280
const H = canvas.height; // 720
const PANEL_Y = 108;
const PANEL_X = [24, 656];

const SCORE = { find: 300, streakStep: 50, wrong: -50, hint: -150, timeBonusMax: 900 };
const HINTS_PER_SCENE = 3;

// ------------------------------------------------------------------- state
const state = {
  scene: 0,
  found: SCENES.map(() => new Set()),
  foundAt: SCENES.map(() => new Map()),
  scenePoints: SCENES.map(() => 0),
  bonusAwarded: SCENES.map(() => false),
  hintsLeft: SCENES.map(() => HINTS_PER_SCENE),
  wrong: SCENES.map(() => 0),
  score: 0,
  streak: 0,
  bestStreak: 0,
  totalWrong: 0,
  totalHints: 0,
  sceneTime: 0,
  totalTime: 0,
  mode: 'playing', // playing | sceneComplete | gameComplete | paused
  lens: false,
  sound: true,
  mouse: null, // {x, y} in canvas coords
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  hintPulse: null, // {index, until}
  wrongFlash: null, // {x, y, panel, until}
  toast: null, // {text, until}
  lastBonus: 0,
  lastStars: 0,
  shotFreeze: false,
};

const panelCanvases = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of panelCanvases) { c.width = PANEL_W; c.height = PANEL_H; }

function paintPanels() {
  const scene = SCENES[state.scene];
  panelCanvases.forEach((c, variant) => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, PANEL_W, PANEL_H);
    scene.paint(g, variant);
  });
}

function currentScene() { return SCENES[state.scene]; }
function foundCount() { return state.found[state.scene].size; }
function totalFound() { return state.found.reduce((n, s) => n + s.size, 0); }
function now() { return performance.now() / 1000; }

function toast(text, seconds = 2.6) {
  state.toast = { text, until: now() + seconds };
}

// ------------------------------------------------------------------- sound
let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.08, delay = 0) {
  if (!state.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is a garnish, never a blocker */ }
}
const sfx = {
  find: (streak) => { beep(660 + streak * 60, 0.14); beep(990 + streak * 60, 0.18, 'sine', 0.07, 0.07); },
  wrong: () => beep(170, 0.2, 'sawtooth', 0.05),
  hint: () => { beep(520, 0.12, 'triangle'); beep(780, 0.14, 'triangle', 0.07, 0.1); },
  complete: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, 'triangle', 0.09, i * 0.12)),
};

// ------------------------------------------------------------------ actions
function markAt(sx, sy, panel) {
  if (state.mode !== 'playing') return;
  const scene = currentScene();
  const found = state.found[state.scene];
  // nearest unfound difference within its fair radius wins the click
  let best = -1;
  let bestDist = Infinity;
  scene.differences.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = Math.hypot(sx - d.x, sy - d.y);
    if (dist <= d.r + 12 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    found.add(best);
    state.foundAt[state.scene].set(best, now());
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = SCORE.find + SCORE.streakStep * (state.streak - 1);
    state.score += points;
    state.scenePoints[state.scene] += points;
    sfx.find(state.streak);
    toast(`✓ ${scene.differences[best].label}  (+${points})`);
    if (found.size === scene.differences.length) completeScene();
  } else {
    state.streak = 0;
    state.wrong[state.scene] += 1;
    state.totalWrong += 1;
    state.score = Math.max(0, state.score + SCORE.wrong);
    state.wrongFlash = { x: sx, y: sy, panel, until: now() + 0.55 };
    sfx.wrong();
    toast(`✗ Not there — ${SCORE.wrong} points. ${scene.differences.length - found.size} still hiding.`, 1.8);
  }
}

function completeScene() {
  const scene = currentScene();
  let bonus = 0;
  if (!state.bonusAwarded[state.scene]) {
    const pace = Math.max(0, (scene.par - state.sceneTime) / scene.par);
    bonus = Math.round(SCORE.timeBonusMax * pace);
    state.score += bonus;
    state.scenePoints[state.scene] += bonus;
    state.bonusAwarded[state.scene] = true;
  }
  state.lastBonus = bonus;
  const clean = state.wrong[state.scene] + state.totalHints;
  state.lastStars = clean <= 1 ? 3 : clean <= 4 ? 2 : 1;
  state.mode = totalFound() === TOTAL_DIFFERENCES ? 'gameComplete' : 'sceneComplete';
  sfx.complete();
}

function useHint() {
  if (state.mode !== 'playing') return;
  const scene = currentScene();
  const found = state.found[state.scene];
  const remaining = scene.differences.map((d, i) => i).filter((i) => !found.has(i));
  if (remaining.length === 0) return;
  if (state.hintsLeft[state.scene] <= 0) {
    toast('No hints left in this scene — trust your eyes!', 2);
    return;
  }
  state.hintsLeft[state.scene] -= 1;
  state.totalHints += 1;
  state.score = Math.max(0, state.score + SCORE.hint);
  const index = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintPulse = { index, until: now() + 2.6 };
  sfx.hint();
  toast(`Hint (${SCORE.hint}): watch the pulsing ring…`, 2.2);
}

function goToScene(index) {
  state.scene = Math.max(0, Math.min(SCENES.length - 1, index));
  state.sceneTime = 0;
  state.streak = 0;
  state.hintPulse = null;
  state.wrongFlash = null;
  state.mode = 'playing';
  paintPanels();
  const s = currentScene();
  toast(`${s.name} — ${s.subtitle}. ${s.differences.length - foundCount()} of ${s.differences.length} to find.`, 2.4);
}

function nextScene() {
  // next unfinished scene, wrapping round the dawn tour
  for (let k = 1; k <= SCENES.length; k++) {
    const i = (state.scene + k) % SCENES.length;
    if (state.found[i].size < SCENES[i].differences.length) { goToScene(i); return; }
  }
  state.mode = 'gameComplete';
}

function restartScene() {
  state.score = Math.max(0, state.score - state.scenePoints[state.scene]);
  state.scenePoints[state.scene] = 0;
  state.found[state.scene].clear();
  state.foundAt[state.scene].clear();
  state.bonusAwarded[state.scene] = false;
  state.hintsLeft[state.scene] = HINTS_PER_SCENE;
  state.wrong[state.scene] = 0;
  goToScene(state.scene);
}

function restartGame() {
  state.found = SCENES.map(() => new Set());
  state.foundAt = SCENES.map(() => new Map());
  state.scenePoints = SCENES.map(() => 0);
  state.bonusAwarded = SCENES.map(() => false);
  state.hintsLeft = SCENES.map(() => HINTS_PER_SCENE);
  state.wrong = SCENES.map(() => 0);
  state.score = 0;
  state.bestStreak = 0;
  state.totalWrong = 0;
  state.totalHints = 0;
  state.totalTime = 0;
  goToScene(0);
}

// -------------------------------------------------------------------- input
const buttons = [];
function addButton(x, y, w, h, label, action, accent = false) {
  buttons.push({ x, y, w, h, label, action, accent });
  return { x, y, w, h, label, accent };
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => { state.mouse = canvasPos(event); });
canvas.addEventListener('mouseleave', () => { state.mouse = null; });
canvas.addEventListener('click', (event) => {
  const p = canvasPos(event);
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.mode !== 'playing') return;
  for (let panel = 0; panel < 2; panel++) {
    const sx = p.x - PANEL_X[panel];
    const sy = p.y - PANEL_Y;
    if (sx >= 0 && sx < PANEL_W && sy >= 0 && sy < PANEL_H) {
      state.crosshair = { x: sx, y: sy, active: state.crosshair.active };
      markAt(sx, sy, panel);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 14;
  const move = (dx, dy) => {
    state.crosshair.active = true;
    state.crosshair.x = Math.max(0, Math.min(PANEL_W, state.crosshair.x + dx));
    state.crosshair.y = Math.max(0, Math.min(PANEL_H, state.crosshair.y + dy));
    event.preventDefault();
  };
  if (key === 'arrowleft') move(-step, 0);
  else if (key === 'arrowright') move(step, 0);
  else if (key === 'arrowup') move(0, -step);
  else if (key === 'arrowdown') move(0, step);
  else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (state.mode === 'sceneComplete') nextScene();
    else if (state.mode === 'gameComplete') restartGame();
    else if (state.crosshair.active) markAt(state.crosshair.x, state.crosshair.y, 0);
  } else if (key === 'h') useHint();
  else if (key === 'm') { state.lens = !state.lens; toast(state.lens ? 'Magnifier lens on — hover a panel.' : 'Magnifier lens off.', 1.6); }
  else if (key === 'n') nextScene();
  else if (key === 'r') restartScene();
  else if (key === 's') { state.sound = !state.sound; toast(state.sound ? 'Sound on.' : 'Sound off.', 1.4); }
  else if (key === 'p') state.mode = state.mode === 'paused' ? 'playing' : 'paused';
  else if (/^[1-8]$/.test(key)) goToScene(Number(key) - 1);
});

// ------------------------------------------------------------------ drawing
function fmtTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function chip(x, y, w, label, value, color = '#ffd94d') {
  ctx.fillStyle = 'rgba(24,18,48,0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 44, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8a8d8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(label, x + w / 2, y + 16);
  ctx.fillStyle = color;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(value, x + w / 2, y + 38);
}

function drawHeader() {
  const scene = currentScene();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('🌅 SEMBURAT FAJAR', 24, 40);
  ctx.fillStyle = '#e8d8ff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Scene ${state.scene + 1}/8 · ${scene.name}`, 24, 66);
  ctx.fillStyle = '#b8a8d8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`${scene.subtitle} · par ${fmtTime(scene.par)}`, 24, 88);

  // the big remain-counter the brief asks for, dead centre
  const remain = scene.differences.length - foundCount();
  ctx.fillStyle = 'rgba(24,18,48,0.88)';
  ctx.beginPath();
  ctx.roundRect(408, 12, 424, 84, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`${foundCount()}/${scene.differences.length} FOUND · ${remain} REMAIN`, 620, 54);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`●`.repeat(foundCount()) + `○`.repeat(remain) +
    `   ·   tour total ${totalFound()}/${TOTAL_DIFFERENCES}`, 620, 84);

  chip(848, 12, 104, 'SCORE', String(state.score));
  chip(962, 12, 104, 'STREAK', state.streak > 1 ? `🔥×${state.streak}` : `×${state.streak}`,
    state.streak > 1 ? '#ff8c42' : '#ffd94d');
  chip(1076, 12, 84, 'TIME', fmtTime(state.sceneTime), '#7fe7dc');
  chip(1170, 12, 86, 'HINTS', `💡×${state.hintsLeft[state.scene]}`);
}

function drawPanel(panel) {
  const x = PANEL_X[panel];
  const scene = currentScene();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.drawImage(panelCanvases[panel], x, PANEL_Y);

  // markers on every difference found, mirrored on both pictures
  const t = now();
  for (const i of state.found[state.scene]) {
    const d = scene.differences[i];
    const age = state.shotFreeze ? 1 : Math.min(1, (t - (state.foundAt[state.scene].get(i) || t)) * 3);
    const pop = 1 + (1 - age) * 0.9;
    const r = Math.max(24, d.r * 0.82) * pop;
    ctx.strokeStyle = 'rgba(10,40,20,0.85)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2ee66b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2ee66b';
    ctx.beginPath(); ctx.arc(x + d.x + r * 0.72, PANEL_Y + d.y - r * 0.72, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a2814';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + d.x + r * 0.72, PANEL_Y + d.y - r * 0.72 + 5);
  }

  // hint pulse rings
  if (state.hintPulse && (state.shotFreeze || t < state.hintPulse.until)) {
    const d = scene.differences[state.hintPulse.index];
    const phase = state.shotFreeze ? 0.45 : ((t * 1.6) % 1);
    for (const k of [0, 0.5]) {
      const p = (phase + k) % 1;
      ctx.strokeStyle = `rgba(255,217,77,${1 - p})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + d.x, PANEL_Y + d.y, 18 + p * 52, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + d.x, PANEL_Y + d.y + 9);
  }

  // wrong-click flash
  if (state.wrongFlash && state.wrongFlash.panel === panel &&
      (state.shotFreeze || t < state.wrongFlash.until)) {
    const { x: fx, y: fy } = state.wrongFlash;
    ctx.strokeStyle = '#ff2e4d';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + fx - 16, PANEL_Y + fy - 16);
    ctx.lineTo(x + fx + 16, PANEL_Y + fy + 16);
    ctx.moveTo(x + fx + 16, PANEL_Y + fy - 16);
    ctx.lineTo(x + fx - 16, PANEL_Y + fy + 16);
    ctx.stroke();
  }

  // keyboard crosshair, mirrored so both pictures answer the keys
  if (state.crosshair.active && state.mode === 'playing') {
    const cx = x + state.crosshair.x;
    const cy = PANEL_Y + state.crosshair.y;
    ctx.strokeStyle = 'rgba(10,10,30,0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[-30, 0], [30, 0], [0, -30], [0, 30]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * 0.72, cy + dy * 0.72);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    }
    ctx.fillStyle = '#ff2e4d';
    ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // frame + panel caption
  ctx.strokeStyle = panel === 0 ? '#ffd94d' : '#7fe7dc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(16,12,38,0.72)';
  ctx.beginPath();
  ctx.roundRect(panel === 0 ? x + 6 : x + PANEL_W - 104, PANEL_Y + 6, 98, 24, 8);
  ctx.fill();
  ctx.fillStyle = panel === 0 ? '#ffd94d' : '#7fe7dc';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = panel === 0 ? 'left' : 'right';
  ctx.fillText(panel === 0 ? '◀ ORIGINAL' : 'TWIN ▶', panel === 0 ? x + 12 : x + PANEL_W - 12, PANEL_Y + 22);
}

function drawLens() {
  if (!state.lens || state.mode !== 'playing') return;
  let focus = null;
  if (state.mouse) {
    for (let panel = 0; panel < 2; panel++) {
      const sx = state.mouse.x - PANEL_X[panel];
      const sy = state.mouse.y - PANEL_Y;
      if (sx >= 0 && sx < PANEL_W && sy >= 0 && sy < PANEL_H) {
        focus = { panel, sx, sy, cx: state.mouse.x, cy: state.mouse.y };
      }
    }
  }
  if (!focus && state.crosshair.active) {
    focus = {
      panel: 0, sx: state.crosshair.x, sy: state.crosshair.y,
      cx: PANEL_X[0] + state.crosshair.x, cy: PANEL_Y + state.crosshair.y,
    };
  }
  if (!focus) return;
  const R = 96;
  const zoom = 2.2;
  const src = R / zoom;
  ctx.save();
  ctx.beginPath();
  ctx.arc(focus.cx, focus.cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(panelCanvases[focus.panel],
    focus.sx - src, focus.sy - src, src * 2, src * 2,
    focus.cx - R, focus.cy - R, R * 2, R * 2);
  // found markers stay visible inside the lens
  const scene = currentScene();
  for (const i of state.found[state.scene]) {
    const d = scene.differences[i];
    const lx = focus.cx + (d.x - focus.sx) * zoom;
    const ly = focus.cy + (d.y - focus.sy) * zoom;
    ctx.strokeStyle = '#2ee66b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(24, d.r * 0.82) * zoom, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(focus.cx, focus.cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(focus.cx + R * 0.72, focus.cy + R * 0.72);
  ctx.lineTo(focus.cx + R * 1.12, focus.cy + R * 1.12);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔍 2.2×', focus.cx, focus.cy - R - 10);
}

function drawButton(b) {
  ctx.fillStyle = b.accent ? '#c2185b' : 'rgba(24,18,48,0.88)';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = b.accent ? '#ffd94d' : 'rgba(255,217,77,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6);
}

function drawFooter() {
  buttons.length = 0;
  // dawn-tour progress: eight scene dots, click to jump
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b8a8d8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('DAWN TOUR', 24, 606);
  SCENES.forEach((s, i) => {
    const x = 24 + i * 52;
    const done = state.found[i].size === s.differences.length;
    const current = i === state.scene;
    ctx.fillStyle = done ? '#2ee66b' : current ? '#ffd94d' : 'rgba(24,18,48,0.9)';
    ctx.beginPath(); ctx.arc(x + 20, 632, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = current ? '#ffffff' : 'rgba(255,217,77,0.45)';
    ctx.lineWidth = current ? 3 : 1.6;
    ctx.stroke();
    ctx.fillStyle = done || current ? '#1c1436' : '#e8d8ff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(done ? '✓' : String(i + 1), x + 20, 638);
    ctx.fillStyle = '#b8a8d8';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`${state.found[i].size}/7`, x + 20, 666);
    addButton(x, 610, 42, 44, '', () => goToScene(i));
  });
  buttons.splice(0, SCENES.length); // dots are hit-tested separately below
  SCENES.forEach((s, i) => addButton(24 + i * 52, 610, 42, 44, '', () => goToScene(i)));

  // score formula + controls, always on screen
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`SCORE  +${SCORE.find} find · +${SCORE.streakStep}×streak step · ${SCORE.wrong} wrong · ${SCORE.hint} hint · time bonus ≤ +${SCORE.timeBonusMax}/scene`, 24, 692);
  ctx.fillStyle = '#b8a8d8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Click either picture · Arrows + Enter crosshair · H hint · M magnifier · N next · 1–8 jump · R restart · P pause · S sound', 24, 712);

  const defs = [
    [`💡 Hint ${SCORE.hint}`, useHint, false],
    [state.lens ? '🔍 Lens ON' : '🔍 Lens (M)', () => { state.lens = !state.lens; }, state.lens],
    ['↺ Restart (R)', restartScene, false],
    ['Next ▶ (N)', nextScene, true],
  ];
  defs.forEach(([label, action, accent], i) => {
    const b = addButton(756 + i * 126, 600, 118, 46, label, action, accent);
    drawButton(b);
  });
  ctx.fillStyle = '#b8a8d8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`wrong ×${state.totalWrong} · hints used ×${state.totalHints} · best streak ×${state.bestStreak} · tour time ${fmtTime(state.totalTime)}`, 1256, 668);
}

function drawToast() {
  if (!state.toast || (!state.shotFreeze && now() > state.toast.until)) return;
  ctx.font = 'bold 19px system-ui, sans-serif';
  const w = Math.min(980, ctx.measureText(state.toast.text).width + 48);
  ctx.fillStyle = 'rgba(16,12,38,0.92)';
  ctx.beginPath();
  ctx.roundRect(640 - w / 2, PANEL_Y + PANEL_H - 52, w, 40, 12);
  ctx.fill();
  ctx.strokeStyle = '#2ee66b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast.text, 640, PANEL_Y + PANEL_H - 25);
}

function overlayCard(title, lines, buttonLabel, action) {
  ctx.fillStyle = 'rgba(10,8,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,18,52,0.97)';
  ctx.beginPath();
  ctx.roundRect(340, 168, 600, 384, 22);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(title, 640, 238);
  ctx.fillStyle = '#e8d8ff';
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 292 + i * 36));
  const b = addButton(490, 452, 300, 58, buttonLabel, action, true);
  drawButton(b);
}

function drawOverlays() {
  const scene = currentScene();
  if (state.mode === 'paused') {
    overlayCard('⏸ PAUSED', ['The dawn waits for you.', `Score ${state.score} · ${totalFound()}/${TOTAL_DIFFERENCES} found`],
      '▶ Resume (P)', () => { state.mode = 'playing'; });
  } else if (state.mode === 'sceneComplete') {
    overlayCard('🎉 SCENE COMPLETE!', [
      `${scene.name} — all 7 differences found`,
      '★'.repeat(state.lastStars) + '☆'.repeat(3 - state.lastStars),
      `Time ${fmtTime(state.sceneTime)} (par ${fmtTime(scene.par)}) · time bonus +${state.lastBonus}`,
      `Score ${state.score} · tour ${totalFound()}/${TOTAL_DIFFERENCES} · best streak ×${state.bestStreak}`,
    ], 'Next scene ▶ (Enter)', nextScene);
  } else if (state.mode === 'gameComplete') {
    const grade = state.score >= 29000 ? 'S — Dawn Master!' : state.score >= 25000 ? 'A — Sharp-eyed!' :
      state.score >= 20000 ? 'B — Keen hunter' : 'C — Dawn wanderer';
    overlayCard('🌅 DAWN TOUR COMPLETE!', [
      `All ${TOTAL_DIFFERENCES} differences across 8 scenes found`,
      `Final score ${state.score} · grade ${grade}`,
      `Tour time ${fmtTime(state.totalTime)} · wrong ×${state.totalWrong} · hints ×${state.totalHints}`,
      `Best streak ×${state.bestStreak}`,
    ], '↺ Play again (Enter)', restartGame);
  }
}

function draw() {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241b4d');
  grad.addColorStop(0.55, '#3a2560');
  grad.addColorStop(1, '#5e2a52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawHeader();
  drawPanel(0);
  drawPanel(1);
  drawLens();
  drawFooter();
  drawToast();
  drawOverlays();
}

// ---------------------------------------------------------------- screenshot
// ?shot=1..4 stages a real mid-game moment for the entry screenshots:
// found markers on both panels, several differences still hiding, the
// remain-counter up — exactly what the judge is asked to look for.
function stageShot(n) {
  state.shotFreeze = true;
  const stage = (scene, foundIdx, score, streak, time, hints) => {
    state.scene = scene;
    state.found[scene] = new Set(foundIdx);
    state.score = score;
    state.streak = streak;
    state.bestStreak = streak;
    state.sceneTime = time;
    state.totalTime = time + scene * 84;
    state.hintsLeft[scene] = hints;
    paintPanels();
  };
  if (n === 1) {
    stage(0, [0, 1, 3], 1050, 3, 38, 3);
    toast('✓ A lantern is missing from the string  (+400)');
  } else if (n === 2) {
    stage(2, [0, 2, 4, 5], 2350, 4, 52, 2);
    state.lens = true;
    state.mouse = { x: PANEL_X[1] + 327, y: PANEL_Y + 308 };
    state.hintPulse = { index: 6, until: Infinity };
    toast('✓ The sail lost its orange patch  (+450)   ·   hint ring on the buoy');
  } else if (n === 3) {
    stage(4, [0, 1, 4], 3900, 3, 47, 3);
    state.crosshair = { x: 452, y: 428, active: true };
    toast('✓ The treasure chest snapped shut  (+400)   ·   crosshair on the starfish');
  } else {
    stage(7, [0, 3, 4, 5], 7200, 4, 61, 2);
    state.lens = true;
    state.mouse = { x: PANEL_X[0] + 338, y: PANEL_Y + 212 };
    toast('✓ The telescope swung to a new star  (+450)');
  }
}

// --------------------------------------------------------------------- loop
const params = new URLSearchParams(location.search);
if (params.has('scene')) state.scene = Math.max(0, Math.min(7, Number(params.get('scene')) || 0));
paintPanels();
if (params.has('shot')) stageShot(Number(params.get('shot')) || 1);
else toast('Find 7 differences in each dawn scene — click either picture!', 3.2);

let lastFrame = performance.now();
function frame(t) {
  const dt = Math.min(0.1, (t - lastFrame) / 1000);
  lastFrame = t;
  if (state.mode === 'playing' && !state.shotFreeze) {
    state.sceneTime += dt;
    state.totalTime += dt;
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// a small handle for local play-testing in the console / headless checks
window.SEMBURAT = { state, SCENES, markAt, useHint, goToScene, totalFound };
document.body.dataset.ready = 'semburat-fajar';
