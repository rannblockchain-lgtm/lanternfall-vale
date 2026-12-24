// render.js — painting the vale: the generated oil-painting map as the world itself,
// with the traveller, pony, villagers, lanterns and fireflies blended into its light.
import { WORLD_W, WORLD_H, LANDMARKS, LANTERNS, MOONHERBS, RELIC_SHARDS, SHRINE_BELL, FESTIVAL_BEACON, MOTES, NPCS, STAGE_TINTS } from "./world.js";

export const VIEW_W = 1280, VIEW_H = 720;

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

export function drawTraveller(ctx, x, y, dir, phase, moving, cloak = "#1f5f5b", scarf = "#e8a83e", scale = 1) {
  const bob = moving ? Math.abs(Math.sin(phase)) * 3.2 : Math.sin(phase * 0.4) * 0.8;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * scale, scale);
  ctx.fillStyle = "rgba(10,14,10,0.38)";
  ctx.beginPath(); ctx.ellipse(0, 2, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -bob);
  // boots
  ctx.strokeStyle = "#3a2a1c"; ctx.lineWidth = 5; ctx.lineCap = "round";
  const swing = moving ? Math.sin(phase) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-4 + swing, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -14); ctx.lineTo(5 - swing, -1); ctx.stroke();
  // cloak, lit from the lantern side
  const cloakGrad = ctx.createLinearGradient(-16, -52, 18, -8);
  cloakGrad.addColorStop(0, cloak); cloakGrad.addColorStop(0.75, cloak); cloakGrad.addColorStop(1, "#f7c873");
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.quadraticCurveTo(15, -50, 14, -30);
  ctx.quadraticCurveTo(16, -12, 11, -6);
  ctx.quadraticCurveTo(0, -11, -12, -6);
  ctx.quadraticCurveTo(-16, -26, -13, -42);
  ctx.quadraticCurveTo(-10, -53, 0, -54);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,26,22,0.55)"; ctx.lineWidth = 1.4; ctx.stroke();
  // belt and satchel
  ctx.strokeStyle = "#5a3d22"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-11, -27); ctx.lineTo(12, -29); ctx.stroke();
  ctx.fillStyle = "#8a5a30"; ctx.fillRect(-14, -25, 10, 9);
  // scarf
  ctx.fillStyle = scarf;
  ctx.beginPath(); ctx.ellipse(1, -46, 9, 4.6, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -45); ctx.quadraticCurveTo(-16, -38 + Math.sin(phase * 1.3) * 2, -13, -28);
  ctx.quadraticCurveTo(-8, -34, -3, -42); ctx.fill();
  // hood and face in shadow
  const hoodGrad = ctx.createRadialGradient(4, -58, 2, 0, -56, 13);
  hoodGrad.addColorStop(0, "#f7c873"); hoodGrad.addColorStop(0.45, cloak); hoodGrad.addColorStop(1, "#12302d");
  ctx.fillStyle = hoodGrad;
  ctx.beginPath(); ctx.arc(0, -56, 11.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2c99a";
  ctx.beginPath(); ctx.arc(4.5, -55, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b1c12";
  ctx.beginPath(); ctx.arc(7.6, -56, 1.25, 0, Math.PI * 2); ctx.fill();
  // arm and lantern
  ctx.strokeStyle = cloak; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(8, -40); ctx.lineTo(17, -30 + Math.sin(phase) * 1.6); ctx.stroke();
  const lx = 19, ly = -24 + Math.sin(phase) * 1.6;
  glow(ctx, lx, ly, 46, "rgba(255,190,90,0.85)", 0.5);
  ctx.fillStyle = "#3a2a1c"; ctx.fillRect(lx - 4.5, ly - 7, 9, 13);
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(lx - 3, ly - 5, 6, 9);
  ctx.fillStyle = "#fff3cf"; ctx.fillRect(lx - 1.4, ly - 3.4, 2.8, 5.6);
  ctx.restore();
}

export function drawPony(ctx, x, y, dir, phase, moving, rider = null) {
  const bob = moving ? Math.abs(Math.sin(phase)) * 2.6 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = "rgba(10,14,10,0.4)";
  ctx.beginPath(); ctx.ellipse(0, 3, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -bob);
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 6; ctx.lineCap = "round";
  const s = moving ? Math.sin(phase) * 11 : 0;
  for (const [lx, off] of [[-22, s], [-14, -s], [18, -s], [26, s]]) {
    ctx.beginPath(); ctx.moveTo(lx, -22); ctx.lineTo(lx + off * 0.7, -1); ctx.stroke();
  }
  const body = ctx.createLinearGradient(-34, -52, 30, -18);
  body.addColorStop(0, "#8a5a34"); body.addColorStop(0.6, "#a06a3c"); body.addColorStop(1, "#e8b878");
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, -34, 35, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(40,24,12,0.5)"; ctx.lineWidth = 1.4; ctx.stroke();
  // neck, head, ears, mane
  ctx.fillStyle = "#96653a";
  ctx.beginPath(); ctx.moveTo(24, -44); ctx.quadraticCurveTo(40, -58, 47, -52);
  ctx.quadraticCurveTo(56, -44, 52, -38); ctx.quadraticCurveTo(40, -34, 30, -30); ctx.fill();
  ctx.fillStyle = "#c99a68";
  ctx.beginPath(); ctx.ellipse(51, -41, 7, 5.4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b1c12"; ctx.beginPath(); ctx.arc(43, -50, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3a20";
  ctx.beginPath(); ctx.moveTo(38, -58); ctx.lineTo(42, -67); ctx.lineTo(45, -57); ctx.fill();
  ctx.beginPath(); ctx.moveTo(30, -52); ctx.quadraticCurveTo(20, -38, 24, -24);
  ctx.quadraticCurveTo(30, -36, 36, -48); ctx.fill();
  // tail
  ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-33, -42);
  ctx.quadraticCurveTo(-46, -30 + Math.sin(phase * 0.9) * 3, -42, -12); ctx.stroke();
  // saddle blanket and saddle
  ctx.fillStyle = "#8c2f39"; ctx.fillRect(-13, -50, 27, 15);
  ctx.fillStyle = "#d8a441"; ctx.fillRect(-13, -38, 27, 3);
  ctx.fillStyle = "#5a3d22";
  ctx.beginPath(); ctx.ellipse(1, -51, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (rider) drawTraveller(ctx, x - dir * 2, y - 44, dir, phase, false, rider.cloak, rider.scarf, 0.96);
}

function drawLanternPost(ctx, x, y, lit, time) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(10,14,10,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 2, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#33241a"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -58); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.quadraticCurveTo(12, -62, 17, -54); ctx.stroke();
  if (lit) glow(ctx, 17, -44, 78, "rgba(255,186,84,0.9)", 0.55 + Math.sin(time * 7 + x) * 0.07);
  ctx.fillStyle = "#241812"; ctx.fillRect(11, -54, 12, 17);
  ctx.fillStyle = lit ? "#ffd98a" : "#4d4238"; ctx.fillRect(13, -52, 8, 13);
  if (lit) { ctx.fillStyle = "#fff3cf"; ctx.fillRect(15.4, -49, 3.2, 7); }
  ctx.restore();
}

function sparkle(ctx, x, y, time, color, r = 4) {
  const pulse = 0.65 + Math.sin(time * 3.4 + x * 0.05) * 0.35;
  glow(ctx, x, y, 30 * pulse, color, 0.5);
  ctx.save(); ctx.translate(x, y); ctx.rotate(time * 1.4 + x);
  ctx.fillStyle = "#fff6da";
  ctx.beginPath();
  ctx.moveTo(0, -r * 2.1 * pulse); ctx.lineTo(r * 0.55, 0); ctx.lineTo(0, r * 2.1 * pulse); ctx.lineTo(-r * 0.55, 0);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

export function drawScene(ctx, state, mapImg, time) {
  const { cam, player, pony, riding } = state;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(mapImg, cam.x / 2, cam.y / 2, VIEW_W / 2, VIEW_H / 2, 0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = STAGE_TINTS[Math.min(state.stage, 5)];
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const sx = (wx) => wx - cam.x, sy = (wy) => wy - cam.y;
  const onScreen = (wx, wy, m = 140) => sx(wx) > -m && sx(wx) < VIEW_W + m && sy(wy) > -m && sy(wy) < VIEW_H + m;

  // dotted route trail toward the objective
  if (state.route && state.route.length > 1 && !state.won) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,214,130,0.75)"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.setLineDash([0.1, 15]); ctx.lineDashOffset = -time * 26;
    ctx.beginPath();
    state.route.forEach((p, i) => i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y)));
    ctx.stroke(); ctx.restore();
  }
  // objective beacon of light
  if (state.objective && !state.won && onScreen(state.objective.x, state.objective.y, 400)) {
    const ox = sx(state.objective.x), oy = sy(state.objective.y);
    const beam = ctx.createLinearGradient(0, oy - 330, 0, oy);
    beam.addColorStop(0, "rgba(255,205,110,0)"); beam.addColorStop(1, "rgba(255,205,110,0.34)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(ox - 15, oy); ctx.lineTo(ox - 4, oy - 330); ctx.lineTo(ox + 4, oy - 330); ctx.lineTo(ox + 15, oy); ctx.fill();
    glow(ctx, ox, oy - 8, 62, "rgba(255,196,92,0.9)", 0.5 + Math.sin(time * 2.6) * 0.12);
    ctx.save(); ctx.translate(ox, oy - 64 + Math.sin(time * 2.2) * 6); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffd98a"; ctx.strokeStyle = "#9a6a1e"; ctx.lineWidth = 1.6;
    ctx.fillRect(-8, -8, 16, 16); ctx.strokeRect(-8, -8, 16, 16); ctx.restore();
  }

  for (const l of LANTERNS) if (onScreen(l.x, l.y)) drawLanternPost(ctx, sx(l.x), sy(l.y), !!l.done || state.stage > 0, time);
  if (state.stage === 1) for (const h of MOONHERBS) if (!h.done && onScreen(h.x, h.y)) sparkle(ctx, sx(h.x), sy(h.y) - 10, time, "rgba(190,220,255,0.9)");
  if (state.stage === 2 && onScreen(SHRINE_BELL.x, SHRINE_BELL.y)) sparkle(ctx, sx(SHRINE_BELL.x), sy(SHRINE_BELL.y) - 26, time, "rgba(255,205,110,0.95)", 5);
  if (state.stage === 3) for (const s of RELIC_SHARDS) if (!s.done && onScreen(s.x, s.y)) sparkle(ctx, sx(s.x), sy(s.y) - 12, time, "rgba(255,170,90,0.95)", 5);
  if (state.stage >= 4 && onScreen(FESTIVAL_BEACON.x, FESTIVAL_BEACON.y)) {
    glow(ctx, sx(FESTIVAL_BEACON.x), sy(FESTIVAL_BEACON.y) - 30, 130, "rgba(255,180,80,0.95)", 0.65);
  }
  for (const m of MOTES) if (!m.taken && onScreen(m.x, m.y, 60)) sparkle(ctx, sx(m.x), sy(m.y) - 14 + Math.sin(time * 2 + m.id) * 4, time, "rgba(255,170,80,0.85)", 3.2);

  // waterfall mist
  if (onScreen(700, 950, 500)) {
    for (let i = 0; i < 26; i++) {
      const mx = 620 + ((i * 173 + time * 22) % 260), my = 900 + ((i * 97) % 170) - Math.sin(time + i) * 8;
      glow(ctx, sx(mx), sy(my), 44, "rgba(220,240,245,0.5)", 0.10);
    }
  }

  // figures sorted by depth
  const figures = [];
  for (const npc of NPCS) if (onScreen(npc.x, npc.y)) figures.push({ y: npc.y, draw: () => {
    drawTraveller(ctx, sx(npc.x), sy(npc.y), npc.id === "maren" ? -1 : 1, time * 2.2 + npc.x, false, npc.cloak, "#d8c9a3", 0.97);
    ctx.save(); ctx.font = "600 13px Georgia"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(10,8,5,0.55)";
    const w = ctx.measureText(npc.name).width + 16;
    ctx.beginPath(); ctx.roundRect(sx(npc.x) - w / 2, sy(npc.y) - 92, w, 20, 10); ctx.fill();
    ctx.fillStyle = "#ffe9b8"; ctx.fillText(npc.name, sx(npc.x), sy(npc.y) - 78); ctx.restore();
  }});
  if (!riding && onScreen(pony.x, pony.y)) figures.push({ y: pony.y, draw: () =>
    drawPony(ctx, sx(pony.x), sy(pony.y), pony.dir, time * 2, false) });
  figures.push({ y: player.y, draw: () => {
    if (riding) drawPony(ctx, sx(player.x), sy(player.y), player.dir, player.phase, player.moving, { cloak: "#1f5f5b", scarf: "#e8a83e" });
    else drawTraveller(ctx, sx(player.x), sy(player.y), player.dir, player.phase, player.moving);
  }});
  figures.sort((a, b) => a.y - b.y).forEach((f) => f.draw());

  // fireflies
  for (const f of state.fireflies) {
    if (!onScreen(f.x, f.y, 40)) continue;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.7 + f.seed));
    glow(ctx, sx(f.x), sy(f.y), 13, "rgba(255,205,110,0.9)", 0.5 * tw);
    ctx.fillStyle = `rgba(255,232,170,${tw})`;
    ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y), 1.9, 0, Math.PI * 2); ctx.fill();
  }
  // festival fireworks
  for (const fw of state.fireworks) {
    for (const p of fw.particles) {
      ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // interact prompt
  if (state.prompt) {
    ctx.save(); ctx.font = "600 15px Georgia"; ctx.textAlign = "center";
    const label = state.prompt, w = ctx.measureText(label).width + 30;
    const px = sx(player.x), py = sy(player.y) - (riding ? 128 : 96);
    ctx.fillStyle = "rgba(24,17,10,0.92)"; ctx.strokeStyle = "rgba(216,164,65,0.8)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(px - w / 2, py - 17, w, 30, 15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffe9b8"; ctx.fillText(label, px, py + 4); ctx.restore();
  }
  // vignette
  const v = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(4,8,14,0.42)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawMapCanvas(ctx, state, mapImg, w, h, labels) {
  ctx.drawImage(mapImg, 0, 0, w, h);
  ctx.fillStyle = "rgba(16,20,34,0.16)"; ctx.fillRect(0, 0, w, h);
  const mx = (wx) => (wx / WORLD_W) * w, my = (wy) => (wy / WORLD_H) * h;
  if (state.route && state.route.length > 1 && !state.won) {
    ctx.save(); ctx.strokeStyle = "rgba(255,220,150,0.95)"; ctx.lineWidth = labels ? 3.4 : 2.2;
    ctx.setLineDash([1, labels ? 10 : 6]); ctx.lineCap = "round";
    ctx.beginPath();
    state.route.forEach((p, i) => i === 0 ? ctx.moveTo(mx(p.x), my(p.y)) : ctx.lineTo(mx(p.x), my(p.y)));
    ctx.stroke(); ctx.restore();
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = "#ffe9b8"; ctx.strokeStyle = "rgba(60,38,10,0.9)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(mx(lm.x), my(lm.y), labels ? 5 : 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (labels) {
      ctx.save(); ctx.font = "600 19px Georgia"; ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.9)"; ctx.shadowBlur = 6;
      ctx.fillStyle = "#fff3cf"; ctx.fillText(lm.name, mx(lm.x), my(lm.y) - 13); ctx.restore();
    }
  }
  for (const m of MOTES) if (!m.taken) {
    ctx.fillStyle = "rgba(255,190,100,0.95)";
    ctx.beginPath(); ctx.arc(mx(m.x), my(m.y), labels ? 3.4 : 2, 0, Math.PI * 2); ctx.fill();
  }
  if (state.objective && !state.won) {
    const ox = mx(state.objective.x), oy = my(state.objective.y);
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffb84d"; ctx.strokeStyle = "#7a4d10"; ctx.lineWidth = 1.6;
    const s = labels ? 9 : 6; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.strokeRect(-s, -s, s * 2, s * 2); ctx.restore();
  }
  // pony and player markers
  ctx.fillStyle = "#c99a68"; ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(mx(state.pony.x), my(state.pony.y), labels ? 6 : 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const px = mx(state.player.x), py = my(state.player.y);
  glow(ctx, px, py, labels ? 30 : 17, "rgba(255,205,110,0.95)", 0.65);
  ctx.fillStyle = "#fff3cf"; ctx.strokeStyle = "#9a6a1e"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, labels ? 8 : 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7a4d10";
  ctx.beginPath(); ctx.arc(px, py, labels ? 3.2 : 2.2, 0, Math.PI * 2); ctx.fill();
  if (labels) {
    ctx.save(); ctx.font = "600 20px Georgia"; ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.9)"; ctx.shadowBlur = 6; ctx.fillStyle = "#fff3cf";
    ctx.fillText("Wren", px, py - 16);
    ctx.font = "15px Georgia"; ctx.fillText("Biscuit", mx(state.pony.x), my(state.pony.y) - 12);
    ctx.restore();
  }
}
