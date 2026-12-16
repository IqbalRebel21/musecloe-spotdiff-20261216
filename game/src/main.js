// SUNLIT ATLAS — a bright spot-the-difference atlas.
// 18 worlds x 18 scenes = 324 procedural scenes, 121 object families,
// 14 modes, golden markers, postcard stamps and persistent progress.
import { WORLDS, FAMILIES, MODES, TOTAL_SCENES } from "./data.js";
import { drawObject, drawBackdrop, drawPlinth } from "./art.js";
import { makeScene, leftVariant, rightVariant, mulberry32 } from "./scenes.js";
import { sfx } from "./audio.js";

const cv = document.getElementById("game");
const ctx = cv.getContext("2d");
const W = 1280, H = 720;
const PANEL_L = { x: 22, y: 102, w: 602, h: 452 };
const PANEL_R = { x: 656, y: 102, w: 602, h: 452 };
const INK = "#22223b", GOLD = "#ffb703", RED = "#e63946", TEAL = "#06d6a0";

const params = new URLSearchParams(location.search);
const save = loadSave();
const G = {
  screen: "play", modeIdx: 0, worldIdx: 0, sceneIdx: 0, scene: null,
  mistakes: 0, hintsLeft: 3, score: 0, streak: 0, elapsed: 0,
  hintDiff: null, hintUntil: 0, missMark: null, message: "", msgUntil: 0,
  mouse: { x: 640, y: 360 }, kb: { x: 320, y: 330 }, kbOn: false,
  regions: [], winStars: 0, startedAt: performance.now(),
};
const mode = () => MODES[G.modeIdx];
const remaining = () => G.scene.diffs.filter(d => !d.found).length;

function loadSave() {
  try { return JSON.parse(localStorage.getItem("sunlit-atlas-v1")) || { stamps: [], stars: {}, best: 0 }; }
  catch { return { stamps: [], stars: {}, best: 0 }; }
}
function persist() { try { localStorage.setItem("sunlit-atlas-v1", JSON.stringify(save)); } catch {} }

function startScene(worldIdx, sceneIdx, modeIdx) {
  G.worldIdx = ((worldIdx % WORLDS.length) + WORLDS.length) % WORLDS.length;
  G.sceneIdx = ((sceneIdx % 18) + 18) % 18;
  if (modeIdx !== undefined) G.modeIdx = modeIdx;
  const m = mode();
  let seed;
  if (m.daily) {
    const d = new Date();
    seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  G.scene = makeScene(G.worldIdx, G.sceneIdx, m, seed);
  G.mistakes = 0; G.hintsLeft = m.hints; G.streak = 0; G.elapsed = 0;
  G.hintDiff = null; G.missMark = null; G.screen = "play";
  G.startedAt = performance.now();
  say(`${G.scene.world.name} · ${m.name} — find ${m.diffs}!`);
}
function say(t) { G.message = t; G.msgUntil = performance.now() + 2600; }

function diffPos(diff, panel, right) {
  const target = diff.targetId === "hero" ? G.scene.hero
    : G.scene.objects.find(o => o.id === diff.targetId);
  let fx = target.fx;
  if (right && diff.kind === "shift") fx += target.fx > .5 ? -.085 : .085;
  if (right && mode().mirror) fx = 1 - fx;
  // inner picture rect, exactly where drawPanel paints the objects
  return {
    x: panel.x + 7 + fx * (panel.w - 14),
    y: panel.y + 7 + target.fy * (panel.h - 14) - target.s * .44,
    r: Math.max(54, target.s * .58),
  };
}

function tryFind(px, py) {
  if (G.screen !== "play") return;
  const panel = px < 640 ? PANEL_L : PANEL_R;
  const right = panel === PANEL_R;
  if (px < panel.x || px > panel.x + panel.w || py < panel.y || py > panel.y + panel.h) return;
  let best = null, bestD = 1e9;
  for (const d of G.scene.diffs) {
    if (d.found) continue;
    const p = diffPos(d, panel, right);
    const dist = Math.hypot(px - p.x, py - p.y);
    if (dist < p.r && dist < bestD) { best = d; bestD = dist; }
  }
  if (best) {
    best.found = true;
    G.streak++;
    G.score += 100 + (G.streak - 1) * 25;
    sfx.find(G.streak);
    say(remaining() ? `Found! ${remaining()} to go` : "All found!");
    if (!remaining()) winScene();
  } else {
    G.mistakes++; G.streak = 0;
    G.missMark = { x: px, y: py, until: performance.now() + 650 };
    sfx.miss();
    say(`Not there — ${Math.max(0, mode().mistakes - G.mistakes)} mistakes left`);
    if (G.mistakes >= mode().mistakes) { G.screen = "fail"; }
  }
}

function useHint() {
  if (G.screen !== "play" || G.hintsLeft <= 0) return;
  const left = G.scene.diffs.filter(d => !d.found);
  if (!left.length) return;
  G.hintsLeft--;
  G.hintDiff = left[Math.floor(Math.random() * left.length)];
  G.hintUntil = performance.now() + 2200;
  G.score = Math.max(0, G.score - 30);
  sfx.hint();
}

function winScene() {
  G.screen = "win";
  const m = mode();
  G.winStars = G.mistakes === 0 ? 3 : G.mistakes <= 2 ? 2 : 1;
  G.score += 250 + G.winStars * 100 + G.hintsLeft * 20;
  if (!save.stamps.includes(G.worldIdx)) save.stamps.push(G.worldIdx);
  const key = `${G.worldIdx}-${G.sceneIdx}`;
  save.stars[key] = Math.max(save.stars[key] || 0, G.winStars);
  save.best = Math.max(save.best || 0, G.score);
  persist();
  say("Postcard collected!");
  sfx.win();
}

function nextScene() {
  if (mode().tour || G.sceneIdx >= 17) startScene(G.worldIdx + 1, 0);
  else startScene(G.worldIdx, G.sceneIdx + 1);
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pill(x, y, w, h, fill, stroke) {
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function text(t, x, y, size, color = INK, align = "center", weight = 800) {
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = color; ctx.fillText(t, x, y);
}
function region(x, y, w, h, fn) { G.regions.push({ x, y, w, h, fn }); }

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#fff7dd"); g.addColorStop(1, "#ffe3a3");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cols = ["#ffd60a", "#ff8fab", "#90e0ef", "#caffbf", "#ffc6ff"];
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = cols[i % cols.length] + "66";
    ctx.beginPath();
    ctx.arc((i * 173) % W, (i * 97) % H, 5 + (i % 3) * 3, 0, 7);
    ctx.fill();
  }
}

function drawPanel(panel, right) {
  const sc = G.scene, m = mode();
  ctx.save();
  ctx.shadowColor = "rgba(120,72,0,.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(panel.x, panel.y, panel.w, panel.h, 26);
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.restore();
  ctx.save();
  rr(panel.x + 7, panel.y + 7, panel.w - 14, panel.h - 14, 20);
  ctx.clip();
  const ix = panel.x + 7, iy = panel.y + 7, iw = panel.w - 14, ih = panel.h - 14;
  if (right && m.mirror) { ctx.translate(panel.x + panel.w, 0); ctx.scale(-1, 1); }
  drawBackdrop(ctx, sc.world, ix, iy, iw, ih, mulberry32(sc.seed));
  const items = [...sc.objects, sc.hero].sort((a, b) => a.fy - b.fy);
  for (const obj of items) {
    const diff = sc.diffs.find(d => d.targetId === obj.id);
    const v = right ? rightVariant(obj, diff) : leftVariant(obj, diff);
    if (!v) continue;
    const ox = ix + v.fx * iw, oy = iy + v.fy * ih;
    if (obj.id === "hero")
      drawPlinth(ctx, ox, oy, v.s, v.fam.drawer === "boat" || v.fam.drawer === "fish");
    drawObject(ctx, v.fam, ox, oy, v.s,
      { ...v, noShadow: obj.sky || obj.zone === "water", hero: obj.id === "hero" });
  }
  ctx.restore();
  // lantern darkness with a light hole at the mouse
  if (m.lantern && G.screen === "play") {
    ctx.save();
    rr(panel.x + 7, panel.y + 7, panel.w - 14, panel.h - 14, 20);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(panel.x, panel.y, panel.w, panel.h);
    ctx.arc(G.mouse.x, G.mouse.y, 150, 0, 7, true);
    ctx.fillStyle = "rgba(16,16,52,.62)";
    ctx.fill("evenodd");
    ctx.restore();
  }
  // tag
  pill(panel.x + 16, panel.y + 14, 132, 34, right ? RED : TEAL);
  text(right ? "CHANGED" : "ORIGINAL", panel.x + 82, panel.y + 32, 17, "#ffffff");
  // found markers: thick golden rings on both panels
  for (const d of sc.diffs) {
    if (!d.found) continue;
    const p = diffPos(d, panel, right);
    ctx.lineWidth = 7; ctx.strokeStyle = GOLD;
    ctx.beginPath(); ctx.arc(p.x, p.y, 42, 0, 7); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(p.x, p.y, 48, 0, 7); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(p.x + 33, p.y - 33, 15, 0, 7); ctx.fill();
    text("✓", p.x + 33, p.y - 32, 19, "#ffffff");
  }
  // hint pulse
  if (G.hintDiff && performance.now() < G.hintUntil) {
    const p = diffPos(G.hintDiff, panel, right);
    const pulse = 52 + Math.sin(performance.now() / 130) * 9;
    ctx.lineWidth = 6; ctx.strokeStyle = "#ff006e";
    ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(p.x, p.y, pulse, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
  }
  rr(panel.x, panel.y, panel.w, panel.h, 26);
  ctx.lineWidth = 5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
}

function drawHUD() {
  // logo block
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(42, 30, 17, 0, 7); ctx.fill();
  text("SUNLIT ATLAS", 68, 30, 34, INK, "left", 900);
  text(`${G.scene.world.name} · Scene ${G.sceneIdx + 1}/18 · ${mode().name}`, 26, 66, 19, "#8a5a00", "left", 700);
  // giant remaining counter, centre
  const left = remaining(), total = G.scene.diffs.length;
  pill(440, 10, 400, 82, INK);
  pill(440, 10, 400, 82, "rgba(0,0,0,0)", GOLD);
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < total - left ? GOLD : "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.arc(640 - (total - 1) * 15 + i * 30, 32, 10, 0, 7);
    ctx.fill();
  }
  text(left ? `${left} LEFT TO FIND` : "ALL FOUND!", 640, 68, 30, "#ffffff", "center", 900);
  // right stats
  const m = mode();
  const timeTxt = m.time
    ? `⏱ ${Math.max(0, Math.ceil(m.time - G.elapsed))}s`
    : `⏱ ${Math.floor(G.elapsed / 60)}:${String(Math.floor(G.elapsed % 60)).padStart(2, "0")}`;
  pill(872, 12, 122, 44, "#ffffff", "#ffd60a");
  text(timeTxt, 933, 35, 22, m.time && m.time - G.elapsed < 15 ? RED : INK);
  pill(1006, 12, 122, 44, "#ffffff", "#ffd60a");
  text(`★ ${G.score}`, 1067, 35, 22, INK);
  pill(1140, 12, 118, 44, "#ffffff", "#ffd60a");
  text(`💡 ${G.hintsLeft}`, 1199, 35, 22, INK);
  const hearts = m.mistakes >= 99 ? "∞" : "♥".repeat(Math.max(0, m.mistakes - G.mistakes)) + "♡".repeat(Math.min(G.mistakes, m.mistakes));
  text(hearts, 1065, 76, 21, RED);
  if (G.streak >= 2) text(`🔥 streak x${G.streak}`, 933, 76, 18, "#e85d04");
}

function drawBottom() {
  // 14 mode chips, two rows of seven
  MODES.forEach((m, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 22 + col * 178, y = 566 + row * 40, w = 168, h = 34;
    const active = i === G.modeIdx;
    pill(x, y, w, h, active ? RED : "#ffffff", active ? "#ffffff" : "#f4c95d");
    text(m.name, x + w / 2, y + h / 2 + 1, 17, active ? "#ffffff" : INK);
    region(x, y, w, h, () => { sfx.click(); startScene(G.worldIdx, G.sceneIdx, i); });
  });
  // stamps row + buttons
  text("POSTCARDS", 24, 672, 16, "#8a5a00", "left", 900);
  WORLDS.forEach((w, i) => {
    const x = 152 + i * 32, y = 672;
    const got = save.stamps.includes(i);
    ctx.fillStyle = got ? GOLD : "rgba(255,255,255,.75)";
    ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = i === G.worldIdx ? RED : "#e0aa3e"; ctx.stroke();
    text(got ? "★" : String(i + 1), x, y + 1, got ? 16 : 12, got ? "#ffffff" : "#a67c00");
  });
  const btn = (x, label, fill, fn) => {
    pill(x, 650, 128, 46, fill);
    text(label, x + 64, 674, 19, "#ffffff");
    region(x, 650, 128, 46, fn);
  };
  btn(772, "💡 HINT", "#8338ec", useHint);
  btn(912, "ATLAS", "#4361ee", () => { G.screen = "menu"; });
  btn(1052, "NEXT ▶", TEAL, nextScene);
  if (performance.now() < G.msgUntil)
    text(G.message, 640, 708, 16, "#8a5a00");
}

function drawMenu() {
  drawBackground();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(414, 52, 24, 0, 7); ctx.fill();
  text("SUNLIT ATLAS", 660, 52, 52, INK, "center", 900);
  text(`${WORLDS.length} worlds · ${TOTAL_SCENES} scenes · ${FAMILIES.length} object families · ${MODES.length} modes — pick a postcard!`,
    640, 98, 22, "#8a5a00");
  WORLDS.forEach((w, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 34 + col * 206, y = 128 + row * 148, cw = 192, ch = 134;
    ctx.save();
    rr(x, y, cw, ch, 18); ctx.clip();
    drawBackdrop(ctx, w, x, y, cw, ch, mulberry32(i * 77 + 3));
    const heroFam = FAMILIES.find(f => f.name === w.hero);
    // hero sits fully above the name pill, never cropped by it or the card top
    if (heroFam) drawObject(ctx, heroFam, x + cw / 2, y + ch - 46, 66, {});
    ctx.restore();
    rr(x, y, cw, ch, 18);
    ctx.lineWidth = i === G.worldIdx ? 6 : 3;
    ctx.strokeStyle = i === G.worldIdx ? RED : "#ffffff"; ctx.stroke();
    pill(x + 8, y + ch - 36, cw - 16, 28, "rgba(34,34,59,.85)");
    text(`${save.stamps.includes(i) ? "★ " : ""}${w.name}`, x + cw / 2, y + ch - 21, 16, "#ffffff");
    region(x, y, cw, ch, () => { sfx.click(); startScene(i, 0); });
  });
  text("Click a world · H hint · N next scene · arrows + Enter to play by keyboard · Q/W change mode",
    640, 596, 19, "#8a5a00");
  pill(540, 622, 200, 52, TEAL);
  text("▶ KEEP PLAYING", 640, 649, 20, "#ffffff");
  region(540, 622, 200, 52, () => { G.screen = "play"; });
}

function drawWin() {
  ctx.fillStyle = "rgba(255,243,214,.38)"; ctx.fillRect(0, 0, W, H);
  const x = 340, y = 120, w = 600, h = 430;
  ctx.save();
  ctx.shadowColor = "rgba(120,72,0,.4)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(x, y, w, h, 28); ctx.fillStyle = "#fffdf5"; ctx.fill();
  ctx.restore();
  rr(x, y, w, h, 28); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.stroke();
  // confetti dots inside the card, kept clear of the text block
  const confCols = ["#ffd60a", "#ff8fab", "#90e0ef", "#caffbf", "#ffc6ff"];
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = confCols[i % confCols.length] + "88";
    ctx.beginPath();
    ctx.arc(x + 24 + (i * 197) % (w - 48), y + 288 + (i * 37) % 22, 5 + (i % 3) * 2, 0, 7);
    ctx.fill();
  }
  // postcard stamp corner: small hero fully inside the stamp, and the
  // title block left-aligned beside it so nothing ever covers the text
  const stX = x + w - 138, stY = y + 20, stW = 112, stH = 100;
  ctx.save();
  rr(stX, stY, stW, stH, 10); ctx.clip();
  drawBackdrop(ctx, G.scene.world, stX, stY, stW, stH, mulberry32(G.scene.seed));
  drawObject(ctx, G.scene.hero.fam, stX + stW / 2, stY + stH - 12, 56, {});
  ctx.restore();
  ctx.setLineDash([7, 6]); rr(stX, stY, stW, stH, 10);
  ctx.lineWidth = 3; ctx.strokeStyle = RED; ctx.stroke(); ctx.setLineDash([]);
  text("POSTCARD", x + 38, y + 52, 40, INK, "left", 900);
  text("COLLECTED!", x + 38, y + 98, 40, INK, "left", 900);
  text(`${G.scene.world.name} · Scene ${G.sceneIdx + 1}/18 · ${mode().name}`, x + 40, y + 140, 21, "#8a5a00", "left");
  text("★".repeat(G.winStars) + "☆".repeat(3 - G.winStars), x + w / 2, y + 196, 58, GOLD);
  text(`Score ${G.score}   ·   Mistakes ${G.mistakes}   ·   Time ${Math.floor(G.elapsed)}s`, x + w/2, y + 232, 24, INK);
  text(`Postcards ${save.stamps.length}/${WORLDS.length} worlds · Best score ${save.best}`, x + w/2, y + 272, 21, "#8a5a00");
  pill(x + 70, y + 322, 210, 58, "#4361ee");
  text("ATLAS", x + 175, y + 352, 22, "#ffffff");
  region(x + 70, y + 322, 210, 58, () => { G.screen = "menu"; });
  pill(x + 320, y + 322, 210, 58, TEAL);
  text("NEXT ▶", x + 425, y + 352, 24, "#ffffff");
  region(x + 320, y + 322, 210, 58, nextScene);
}

function drawFail() {
  ctx.fillStyle = "rgba(34,34,59,.45)"; ctx.fillRect(0, 0, W, H);
  const x = 390, y = 210, w = 500, h = 300;
  rr(x, y, w, h, 28); ctx.fillStyle = "#fffdf5"; ctx.fill();
  rr(x, y, w, h, 28); ctx.lineWidth = 6; ctx.strokeStyle = RED; ctx.stroke();
  text(mode().time && G.elapsed >= mode().time ? "⏱ TIME UP!" : "OUT OF MISTAKES", 640, y + 70, 40, RED, "center", 900);
  text(`${remaining()} difference${remaining() === 1 ? "" : "s"} still hiding in ${G.scene.world.name}`, 640, y + 122, 21, INK);
  text(`Score ${G.score}`, 640, y + 162, 24, "#8a5a00");
  pill(x + 55, y + 202, 180, 56, "#4361ee");
  text("ATLAS", x + 145, y + 231, 21, "#ffffff");
  region(x + 55, y + 202, 180, 56, () => { G.screen = "menu"; });
  pill(x + 265, y + 202, 180, 56, TEAL);
  text("RETRY ↻", x + 355, y + 231, 22, "#ffffff");
  region(x + 265, y + 202, 180, 56, () => startScene(G.worldIdx, G.sceneIdx));
}

function draw() {
  G.regions = [];
  drawBackground();
  drawPanel(PANEL_L, false);
  drawPanel(PANEL_R, true);
  // versus badge between panels
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.arc(640, 328, 30, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  text("VS", 640, 330, 22, "#ffffff", "center", 900);
  drawHUD();
  drawBottom();
  if (G.missMark && performance.now() < G.missMark.until) {
    ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineCap = "round";
    const { x, y } = G.missMark;
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y + 20);
    ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y + 20);
    ctx.stroke();
  }
  if (G.kbOn && G.screen === "play") {
    ctx.lineWidth = 5; ctx.strokeStyle = "#4361ee";
    ctx.beginPath(); ctx.arc(G.kb.x, G.kb.y, 30, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(G.kb.x, G.kb.y, 4, 0, 7); ctx.fillStyle = "#4361ee"; ctx.fill();
  }
  if (G.screen === "menu") drawMenu();
  if (G.screen === "win") drawWin();
  if (G.screen === "fail") drawFail();
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000);
  lastT = now;
  if (G.screen === "play" && !params.get("shot")) {
    G.elapsed += dt;
    if (mode().time && G.elapsed >= mode().time) { G.screen = "fail"; sfx.miss(); }
  }
  draw();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
cv.addEventListener("pointermove", e => { G.mouse = toGame(e); G.kbOn = false; });
cv.addEventListener("pointerdown", e => {
  const p = toGame(e); G.mouse = p;
  for (let i = G.regions.length - 1; i >= 0; i--) {
    const r = G.regions[i];
    if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { r.fn(); return; }
  }
  tryFind(p.x, p.y);
});
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "n") nextScene();
  else if (k === "m" || k === "escape") G.screen = G.screen === "menu" ? "play" : "menu";
  else if (k === "q") startScene(G.worldIdx, G.sceneIdx, (G.modeIdx + MODES.length - 1) % MODES.length);
  else if (k === "w") startScene(G.worldIdx, G.sceneIdx, (G.modeIdx + 1) % MODES.length);
  else if (k.startsWith("arrow")) {
    G.kbOn = true;
    const step = e.shiftKey ? 60 : 24;
    if (k === "arrowleft") G.kb.x -= step;
    if (k === "arrowright") G.kb.x += step;
    if (k === "arrowup") G.kb.y -= step;
    if (k === "arrowdown") G.kb.y += step;
    G.kb.x = Math.max(20, Math.min(W - 20, G.kb.x));
    G.kb.y = Math.max(100, Math.min(560, G.kb.y));
    e.preventDefault();
  } else if (k === "enter" || k === " ") {
    if (G.screen === "win" || G.screen === "fail") nextScene();
    else tryFind(G.kb.x, G.kb.y);
    e.preventDefault();
  }
});

// ---------- curated screenshot states + self test ----------
function applyShot(n) {
  if (n === 1) {           // cover: Coral Beach, 3 found, 4 left
    startScene(0, 2, 0);
    G.scene.diffs.slice(0, 3).forEach(d => d.found = true);
    G.score = 425; G.streak = 3; G.elapsed = 47; G.hintsLeft = 2;
    say("Found! 4 to go");
  } else if (n === 2) {    // Sakura Town, Timed Rush, hint ring showing
    startScene(4, 5, 1);
    G.scene.diffs.slice(0, 2).forEach(d => d.found = true);
    G.score = 300; G.streak = 2; G.elapsed = 31.4; G.hintsLeft = 1;
    G.hintDiff = G.scene.diffs.find(d => !d.found);
    G.hintUntil = performance.now() + 60000;
    say("Timed Rush — 59s left!");
  } else if (n === 3) {    // atlas of 18 worlds
    startScene(11, 0, 0);
    save.stamps = [0, 1, 2, 4, 5, 7, 11];
    G.screen = "menu";
  } else if (n === 4) {    // Balloon Valley postcard win over ringed panels
    startScene(11, 3, 13);
    G.scene.diffs.forEach(d => d.found = true);
    G.mistakes = 1; G.elapsed = 84; G.hintsLeft = 2; G.score = 780;
    save.stamps = [0, 1, 2, 4, 5, 7, 11];
    winScene();
  }
  G.msgUntil = performance.now() + 60000;
}

function selfTest() {
  const log = [];
  startScene(0, 0, 0);
  log.push(`diffs=${G.scene.diffs.length}`);
  const d0 = G.scene.diffs[0];
  const p = diffPos(d0, PANEL_R, true);
  tryFind(p.x, p.y);
  log.push(`found1=${d0.found} remaining=${remaining()} score=${G.score}`);
  tryFind(PANEL_L.x + 40, PANEL_L.y + 40);
  log.push(`mistakes=${G.mistakes}`);
  const hintsBefore = G.hintsLeft;
  useHint();
  log.push(`hint=${G.hintsLeft === hintsBefore - 1 && !!G.hintDiff}`);
  for (const d of [...G.scene.diffs]) {
    if (d.found) continue;
    const q = diffPos(d, PANEL_L, false);
    tryFind(q.x, q.y);
  }
  log.push(`screen=${G.screen} stars=${G.winStars} stamps=${save.stamps.length}`);
  startScene(3, 4, 4); // mirror mode
  const md = G.scene.diffs[0];
  const mp = diffPos(md, PANEL_R, true);
  tryFind(mp.x, mp.y);
  log.push(`mirrorFound=${md.found}`);
  startScene(2, 1, 3); // hardcore: one mistake fails
  tryFind(PANEL_L.x + 40, PANEL_L.y + 40);
  log.push(`hardcoreFail=${G.screen}`);
  log.push(`worlds=${WORLDS.length} scenes=${TOTAL_SCENES} families=${FAMILIES.length} modes=${MODES.length}`);
  window.__test = log.join(" ");
  document.title = "TEST " + window.__test;
  startScene(0, 2, 0);
  G.scene.diffs.slice(0, 3).forEach(d => d.found = true);
}

startScene(0, 0, 0);
const shot = Number(params.get("shot"));
if (shot >= 1 && shot <= 4) applyShot(shot);
if (params.get("test")) selfTest();
window.__game = G;
requestAnimationFrame(frame);
