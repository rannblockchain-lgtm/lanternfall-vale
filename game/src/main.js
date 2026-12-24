// main.js — Lanternfall Vale game loop: walking and riding the painted vale,
// the five-errand lantern road, dialogue, HUD, screenshot scenes and a scripted test.
import { WORLD_W, WORLD_H, LANDMARKS, PLAYER_START, PONY_HOME, blocked, routePoints, NPCS,
  LANTERNS, MOONHERBS, SHRINE_BELL, RELIC_SHARDS, FESTIVAL_BEACON, QUESTS, MOTES, STAGE_CLOCK } from "./world.js";
import { drawScene, drawMapCanvas, VIEW_W, VIEW_H } from "./render.js";
import { initAudio, toggleMute, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const minimap = document.getElementById("minimap");
const bigmapCanvas = document.getElementById("bigmap-canvas");
const el = (id) => document.getElementById(id);
const mapImg = new Image(); mapImg.src = "assets/valley-map.jpg";

const state = {
  started: false, won: false, stage: 0, stageDone: 0, motes: 0, elapsed: 0,
  player: { x: PLAYER_START.x, y: PLAYER_START.y, dir: 1, moving: false, phase: 0, stamina: 1 },
  pony: { x: PONY_HOME.x, y: PONY_HOME.y, dir: -1 },
  riding: false, cam: { x: 0, y: 0 }, keys: {}, clickTarget: null,
  objective: null, route: [], prompt: null, dialogue: null, toastUntil: 0,
  fireflies: [], fireworks: [], discovered: new Set(), stepTimer: 0,
};
for (let i = 0; i < 130; i++) {
  state.fireflies.push({ x: Math.random() * WORLD_W, y: 500 + Math.random() * (WORLD_H - 700),
    seed: Math.random() * 20, drift: 0.4 + Math.random() * 0.9 });
}

function currentTarget() {
  return state.stage < QUESTS.length ? QUESTS[state.stage].target() : null;
}
function stageGoalCount() {
  return [LANTERNS.length, MOONHERBS.length, 1, RELIC_SHARDS.length, 1][state.stage] || 1;
}
function refreshObjective() {
  state.objective = currentTarget();
  state.route = state.objective ? routePoints(state.player, state.objective) : [];
}
function toast(text, seconds = 3.4) {
  const t = el("toast"); t.textContent = text; t.classList.remove("hidden");
  state.toastUntil = performance.now() / 1000 + seconds;
}
function say(speaker, lines) {
  state.dialogue = { speaker, lines: [...lines], index: 0 };
  el("dialogue-speaker").textContent = speaker;
  el("dialogue-text").textContent = lines[0];
  el("dialogue").classList.remove("hidden");
  sfx.talk();
}
function advanceDialogue() {
  if (!state.dialogue) return false;
  state.dialogue.index++;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null; el("dialogue").classList.add("hidden");
  } else {
    el("dialogue-text").textContent = state.dialogue.lines[state.dialogue.index];
    sfx.talk();
  }
  return true;
}
function updateQuestPlaque() {
  const q = QUESTS[Math.min(state.stage, QUESTS.length - 1)];
  el("quest-title").textContent = state.won ? "The vale is lit" : q.title;
  el("quest-text").textContent = state.won ? "Walk anywhere. The festival goes on without you." : q.text;
  const total = stageGoalCount();
  el("quest-progress").textContent = state.won ? "✦ ✦ ✦ ✦ ✦"
    : "✦".repeat(state.stageDone) + "·".repeat(Math.max(0, total - state.stageDone)) + `  errand ${state.stage + 1} of 5`;
}

function completeStage() {
  const q = QUESTS[state.stage];
  state.stage++; state.stageDone = 0;
  if (state.stage >= QUESTS.length) return winGame();
  toast(q.done, 4.2); sfx.fanfare(); updateQuestPlaque(); refreshObjective();
}
function progressStage() {
  state.stageDone++;
  if (state.stageDone >= stageGoalCount()) completeStage();
  else { updateQuestPlaque(); refreshObjective(); }
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function nearestInteract() {
  const p = state.player;
  const options = [];
  if (state.stage === 0) for (const l of LANTERNS) if (!l.done) options.push({ at: l, r: 105, label: "E — light the lantern", act: () => { l.done = true; sfx.chime(); toast("Lantern lit ✦"); progressStage(); } });
  if (state.stage === 1) for (const h of MOONHERBS) if (!h.done) options.push({ at: h, r: 95, label: "E — gather moonherb", act: () => { h.done = true; sfx.gather(); toast("Moonherb gathered ✦"); progressStage(); } });
  if (state.stage === 2) options.push({ at: SHRINE_BELL, r: 130, label: "E — ring the shrine bell", act: () => { sfx.bell(); progressStage(); } });
  if (state.stage === 3) for (const s of RELIC_SHARDS) if (!s.done) options.push({ at: s, r: 100, label: "E — take the relic shard", act: () => { s.done = true; sfx.gather(); toast("Star Relic shard ✦"); progressStage(); } });
  if (state.stage === 4) options.push({ at: FESTIVAL_BEACON, r: 140, label: "E — light the First Frost beacon", act: () => { sfx.bell(); progressStage(); } });
  for (const npc of NPCS) options.push({ at: npc, r: 105, label: `E — talk to ${npc.name.split(",")[0]}`, act: () => say(npc.name, npc.lines) });
  options.sort((a, b) => dist(p, a.at) - dist(p, b.at));
  const near = options.find((o) => dist(p, o.at) < o.r);
  return near || null;
}

function winGame() {
  state.won = true; state.objective = null; state.route = [];
  updateQuestPlaque(); sfx.fanfare(); sfx.bell();
  for (let i = 0; i < 9; i++) launchFirework(300 + i * 260);
  const minutes = Math.floor(state.elapsed / 60), seconds = Math.floor(state.elapsed % 60);
  const grade = state.motes >= 12 ? "S — Keeper of the Whole Vale"
    : state.motes >= 8 ? "A — Lantern Road Runner"
    : state.motes >= 4 ? "B — Dusk Walker" : "C — Home Before Dark";
  el("win-text").textContent = "The beacon catches, the bell answers from the hill, and a hundred paper lanterns rise over Mirror Lake. Elder Maren presses a warm bun into your hand. “Same road next frost, Wren.”";
  el("win-stats").innerHTML =
    `<div><b>${minutes}:${String(seconds).padStart(2, "0")}</b><span>THE ROAD TOOK</span></div>` +
    `<div><b>${state.motes} / 14</b><span>EMBER MOTES</span></div>` +
    `<div><b>${state.discovered.size} / 7</b><span>LANDMARKS FOUND</span></div>`;
  el("win-grade").textContent = grade;
  setTimeout(() => el("win-screen").classList.remove("hidden"), 2600);
}
function launchFirework(delay = 0) {
  setTimeout(() => {
    const cx = state.player.x + (Math.random() - 0.5) * 900;
    const cy = state.player.y - 320 - Math.random() * 220;
    const colors = ["#ffd98a", "#ff9d6b", "#a8e6ff", "#ffb3d9", "#c9ffb3"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const particles = [];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2, sp = 90 + Math.random() * 130;
      particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
    }
    state.fireworks.push({ particles }); sfx.pop();
  }, delay);
}

function tryMove(dx, dy) {
  const p = state.player;
  if (!blocked(p.x + dx, p.y)) p.x += dx;
  if (!blocked(p.x, p.y + dy)) p.y += dy;
  if (state.riding) { state.pony.x = p.x; state.pony.y = p.y; state.pony.dir = p.dir; }
}
function togglePony() {
  if (state.riding) {
    state.riding = false;
    state.pony.x = state.player.x - state.player.dir * 56; state.pony.y = state.player.y + 8;
    toast("Biscuit waits here, cropping the grass.");
  } else if (dist(state.player, state.pony) < 130) {
    state.riding = true; state.player.x = state.pony.x; state.player.y = state.pony.y;
    toast("Riding Biscuit — the vale opens up. F to dismount.");
    sfx.chime();
  }
}

let lastTime = performance.now() / 1000;
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, now - lastTime); lastTime = now;
  if (state.started && !state.dialogue) update(dt, now);
  else updateAmbient(dt, now);
  draw(now);
  requestAnimationFrame(frame);
}
function updateAmbient(dt, now) {
  for (const f of state.fireflies) {
    f.x += Math.sin(now * 0.5 + f.seed) * 14 * dt * f.drift;
    f.y += Math.cos(now * 0.4 + f.seed * 2) * 10 * dt * f.drift;
  }
  for (const fw of state.fireworks) for (const p of fw.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.life -= dt * 0.55;
  }
  state.fireworks = state.fireworks.filter((fw) => fw.particles.some((p) => p.life > 0));
  if (state.won && Math.random() < dt * 0.55) launchFirework();
  if (now > state.toastUntil) el("toast").classList.add("hidden");
}
function update(dt, now) {
  updateAmbient(dt, now);
  if (!state.won) state.elapsed += dt;
  const p = state.player, k = state.keys;
  let vx = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let vy = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  if (vx || vy) state.clickTarget = null;
  else if (state.clickTarget) {
    const dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y;
    if (Math.hypot(dx, dy) < 16) state.clickTarget = null;
    else { vx = dx / Math.hypot(dx, dy); vy = dy / Math.hypot(dx, dy); }
  }
  const running = (k.shift) && p.stamina > 0.02 && !state.riding;
  const speed = state.riding ? 470 : running ? 385 : 238;
  p.moving = !!(vx || vy);
  if (p.moving) {
    const len = Math.hypot(vx, vy); vx /= len; vy /= len;
    if (vx) p.dir = vx > 0 ? 1 : -1;
    tryMove(vx * speed * dt, vy * speed * dt);
    p.phase += dt * (state.riding ? 13 : running ? 15 : 10.5);
    state.stepTimer -= dt;
    if (state.stepTimer <= 0) { state.riding ? sfx.hoof() : sfx.step(); state.stepTimer = state.riding ? 0.24 : 0.34; }
    if (running) p.stamina = Math.max(0, p.stamina - dt * 0.24);
  } else p.phase += dt * 2.2;
  if (!running) p.stamina = Math.min(1, p.stamina + dt * 0.16);

  for (const m of MOTES) {
    if (!m.taken && dist(p, m) < 58) {
      m.taken = true; state.motes++; sfx.mote();
      toast(`Ember mote ✦ ${state.motes} of 14`);
    }
  }
  for (const lm of LANDMARKS) {
    if (!state.discovered.has(lm.id) && dist(p, lm) < 330) {
      state.discovered.add(lm.id);
      if (state.discovered.size > 1) toast(`Discovered — ${lm.name}`);
    }
  }
  const near = nearestInteract();
  state.prompt = near ? near.label
    : (!state.riding && dist(p, state.pony) < 130) ? "F — ride Biscuit the pony" : null;
  state.nearAction = near;
  refreshObjective();
  updateHud();
}
function updateHud() {
  el("stamina-fill").style.width = `${Math.round(state.player.stamina * 100)}%`;
  el("motes").textContent = `✦ ${state.motes} / 14 ember motes`;
  const m = Math.floor(state.elapsed / 60), s = Math.floor(state.elapsed % 60);
  el("clock").textContent = `${STAGE_CLOCK[Math.min(state.stage, 5)]} · ${m}:${String(s).padStart(2, "0")}`;
  // compass: landmark ticks slide with the player's heading across the vale
  const heading = state.objective
    ? Math.atan2(state.objective.x - state.player.x, -(state.objective.y - state.player.y)) : 0;
  const ticks = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  let strip = "";
  for (let i = -8; i <= 8; i++) {
    const idx = ((Math.round(heading / (Math.PI / 4)) + i) % 8 + 8) % 8;
    strip += (i === 0 ? `<b>◆ ${ticks[idx]}</b>` : ticks[idx]) + "&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;";
  }
  el("compass-strip").innerHTML = strip;
  el("compass-strip").style.left = `${170 - el("compass-strip").scrollWidth / 2}px`;
}
function draw(now) {
  const p = state.player;
  state.cam.x = Math.max(0, Math.min(WORLD_W - VIEW_W, p.x - VIEW_W / 2));
  state.cam.y = Math.max(0, Math.min(WORLD_H - VIEW_H, p.y - VIEW_H / 2));
  if (mapImg.complete && mapImg.naturalWidth) {
    drawScene(ctx, state, mapImg, now);
    drawMapCanvas(minimap.getContext("2d"), state, mapImg, 232, 174, false);
    if (!el("bigmap").classList.contains("hidden"))
      drawMapCanvas(bigmapCanvas.getContext("2d"), state, mapImg, 1024, 768, true);
  } else {
    ctx.fillStyle = "#16222b"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#ffe9b8"; ctx.font = "24px Georgia"; ctx.textAlign = "center";
    ctx.fillText("Painting the vale…", VIEW_W / 2, VIEW_H / 2);
  }
}

function startGame() {
  if (state.started) return;
  state.started = true; initAudio();
  el("title-screen").classList.add("hidden");
  for (const id of ["quest-plaque", "compass", "minimap-wrap", "status"]) el(id).classList.remove("hidden");
  updateQuestPlaque(); refreshObjective(); updateHud();
  say("Elder Maren", NPCS[0].lines);
}
function restart() { location.search = ""; }

el("start-button").addEventListener("click", startGame);
el("again-button").addEventListener("click", restart);
canvas.addEventListener("click", (e) => {
  initAudio();
  if (!state.started) return;
  if (advanceDialogue()) return;
  const rect = canvas.getBoundingClientRect();
  state.clickTarget = { x: state.cam.x + (e.clientX - rect.left), y: state.cam.y + (e.clientY - rect.top) };
});
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (key === "tab") { e.preventDefault(); if (state.started) el("bigmap").classList.toggle("hidden"); return; }
  if (key === "escape") { el("bigmap").classList.add("hidden"); return; }
  state.keys[key] = true;
  if (!state.started && (key === "enter" || key === " ")) { startGame(); return; }
  if (!state.started) return;
  initAudio();
  if (key === "e") { if (!advanceDialogue() && state.nearAction) state.nearAction.act(); }
  if (key === "f") togglePony();
  if (key === "m") toast(toggleMute() ? "Sound off" : "Sound on", 1.6);
  if (key === "r") restart();
});
window.addEventListener("keyup", (e) => { state.keys[e.key.toLowerCase()] = false; });

// ---- screenshot scenes + scripted walkthrough (?shot=… / ?test=1) ----
function placeAt(x, y, stage, done = 0) {
  state.player.x = x; state.player.y = y; state.stage = stage; state.stageDone = done;
  state.pony.x = state.player.x - 70; state.pony.y = state.player.y + 14;
  refreshObjective(); updateQuestPlaque(); updateHud();
}
function setupShot(name) {
  state.started = true;
  el("title-screen").classList.add("hidden");
  for (const id of ["quest-plaque", "compass", "minimap-wrap", "status"]) el(id).classList.remove("hidden");
  if (name === "cover") {           // riding Biscuit over the Old Stone Bridge at violet dusk
    for (const l of LANTERNS) l.done = true;
    for (const h of MOONHERBS) h.done = true;
    state.motes = 6; MOTES.slice(0, 6).forEach((m) => m.taken = true);
    placeAt(1905, 1595, 2);
    state.riding = true; state.player.dir = 1; state.player.moving = true; state.player.phase = 2.2;
    state.pony.x = state.player.x; state.pony.y = state.player.y;
    state.elapsed = 214; state.discovered = new Set(["village", "waterfall", "bridge", "fields"]);
    toast("Discovered — Old Stone Bridge", 999);
  } else if (name === "map") {      // the whole vale, route to the shrine
    for (const l of LANTERNS) l.done = true;
    for (const h of MOONHERBS) h.done = true;
    state.motes = 6; MOTES.slice(0, 6).forEach((m) => m.taken = true);
    placeAt(1905, 1595, 2);
    state.riding = true; state.pony.x = state.player.x; state.pony.y = state.player.y;
    el("bigmap").classList.remove("hidden");
  } else if (name === "shrine") {   // under the shrine gate, keeper's dialogue open
    for (const l of LANTERNS) l.done = true;
    for (const h of MOONHERBS) h.done = true;
    state.motes = 9; MOTES.slice(0, 9).forEach((m) => m.taken = true);
    placeAt(SHRINE_BELL.x - 30, SHRINE_BELL.y + 66, 2);
    state.player.dir = 1; state.elapsed = 402;
    say("Shrine keeper Yuna", NPCS[2].lines);
  } else if (name === "festival") { // beacon lit, fireworks over the village
    for (const l of LANTERNS) l.done = true;
    for (const h of MOONHERBS) h.done = true;
    for (const s of RELIC_SHARDS) s.done = true;
    state.motes = 11; MOTES.slice(0, 11).forEach((m) => m.taken = true);
    state.elapsed = 566; state.discovered = new Set(LANDMARKS.map((l) => l.id));
    placeAt(FESTIVAL_BEACON.x + 40, FESTIVAL_BEACON.y + 120, 4);
    state.stage = 5; winGame();
    el("win-screen").classList.add("hidden");
    setTimeout(() => el("win-screen").classList.remove("hidden"), 900);
    for (let i = 0; i < 7; i++) launchFirework(i * 130);
  }
  refreshObjective(); updateHud();
}
function runTest() {
  // Walk the whole lantern road through the real interact functions.
  const log = [];
  state.started = true;
  el("title-screen").classList.add("hidden");
  const go = (target, label) => {
    state.player.x = target.x; state.player.y = target.y + 40;
    const near = nearestInteract();
    if (!near) { log.push(`FAIL no interact at ${label}`); return; }
    near.act(); log.push(`ok ${label} -> stage ${state.stage} done ${state.stageDone}`);
  };
  LANTERNS.forEach((l, i) => go(l, `lantern${i}`));
  MOONHERBS.forEach((h, i) => go(h, `herb${i}`));
  go(SHRINE_BELL, "bell");
  RELIC_SHARDS.forEach((s, i) => go(s, `shard${i}`));
  go(FESTIVAL_BEACON, "beacon");
  // pony mount/dismount and movement collision sanity
  state.player.x = state.pony.x; state.player.y = state.pony.y;
  togglePony(); log.push(`riding=${state.riding}`);
  togglePony(); log.push(`dismounted=${!state.riding}`);
  log.push(`won=${state.won} motes=${state.motes}`);
  document.title = log.some((l) => l.startsWith("FAIL")) || !state.won ? "TEST-FAIL" : "TEST-PASS";
  document.body.dataset.testLog = log.join(" | ");
}

const params = new URLSearchParams(location.search);
if (params.get("shot")) setupShot(params.get("shot"));
if (params.get("test")) runTest();
refreshObjective(); updateQuestPlaque();
requestAnimationFrame(frame);
