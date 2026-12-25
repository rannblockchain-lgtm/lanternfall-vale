// audio.js — synthesized WebAudio: a slow pentatonic pluck over a warm pad,
// lantern chimes, the shrine bell and festival pops. Starts on first input, M mutes.
let ctx = null, master = null, muted = false, melodyTimer = 0;
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

export function initAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    pad(); scheduleMelody();
    // Rest the pad and melody while the tab is hidden; wake them on return.
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (!muted) ctx.resume();
    });
  } catch { /* sound is a garnish, never a blocker */ }
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
function tone(freq, dur, type = "sine", vol = 0.2, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain); gain.connect(master); osc.start(t); osc.stop(t + dur + 0.05);
}
function pad() {
  if (!ctx) return;
  for (const f of [110, 164.81, 220]) {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    osc.type = "triangle"; osc.frequency.value = f;
    gain.gain.value = 0.028;
    lfo.frequency.value = 0.07 + f / 4000; lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    osc.connect(gain); gain.connect(master); osc.start(); lfo.start();
  }
}
function scheduleMelody() {
  melodyTimer = setInterval(() => {
    if (!ctx || muted || Math.random() < 0.35) return;
    const note = SCALE[Math.floor(Math.random() * SCALE.length)];
    tone(note, 2.4, "sine", 0.07);
    if (Math.random() < 0.3) tone(note * 2, 1.6, "sine", 0.025, 0.18);
  }, 2600);
}
export const sfx = {
  step: () => tone(90 + Math.random() * 30, 0.08, "triangle", 0.03),
  hoof: () => tone(70 + Math.random() * 20, 0.07, "triangle", 0.05),
  chime: () => { tone(880, 1.2, "sine", 0.14); tone(1318.5, 1.4, "sine", 0.08, 0.09); },
  gather: () => { tone(659.25, 0.9, "sine", 0.12); tone(987.77, 1.1, "sine", 0.07, 0.1); },
  mote: () => tone(1567.98, 0.8, "sine", 0.09, 0, 2093),
  bell: () => { for (const [f, v] of [[196, 0.3], [392, 0.18], [587.33, 0.1], [783.99, 0.05]]) tone(f, 4.5, "sine", v); },
  talk: () => tone(523.25, 0.35, "triangle", 0.06),
  pop: () => tone(300 + Math.random() * 500, 0.25, "sine", 0.06, 0, 90),
  fanfare: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 1.6, "triangle", 0.13, i * 0.16)),
};
