// world.js — the vale itself: landmarks, the lantern-road quest chain, terrain that
// stops your feet (river, lake, cliffs), hidden ember motes and the people who live here.
// Coordinates are world pixels; the painted map is drawn at twice its file size.
export const WORLD_W = 4096;
export const WORLD_H = 3072;
const at = (fx, fy) => ({ x: Math.round(fx * WORLD_W), y: Math.round(fy * WORLD_H) });

export const LANDMARKS = [
  { id: "village", name: "Emberfall Village", ...at(0.310, 0.630) },
  { id: "waterfall", name: "Sorrow Falls", ...at(0.165, 0.300) },
  { id: "bridge", name: "Old Stone Bridge", ...at(0.465, 0.512) },
  { id: "shrine", name: "Hill Shrine", ...at(0.790, 0.185) },
  { id: "ruins", name: "Sunken Court Ruins", ...at(0.680, 0.405) },
  { id: "lake", name: "Mirror Lake", ...at(0.800, 0.730) },
  { id: "fields", name: "Wheat Fields", ...at(0.530, 0.715) },
];

export const PLAYER_START = at(0.318, 0.652);
export const PONY_HOME = at(0.405, 0.672);
export const BRIDGE = at(0.465, 0.512);

// Ellipses your feet cannot enter: the river (with a gap at the bridge), the lake,
// the falls pool and the high mountain wall. Crossing the vale means choosing a route.
export const BLOCKERS = [
  { ...at(0.150, 0.205), rx: 300, ry: 210 },           // falls cliffs
  { ...at(0.205, 0.360), rx: 210, ry: 120 },           // river, upper bend
  { ...at(0.275, 0.425), rx: 220, ry: 115 },           // river, west reach
  { ...at(0.370, 0.478), rx: 210, ry: 105 },           // river, above bridge
  { ...at(0.548, 0.572), rx: 215, ry: 110 },           // river, below bridge
  { ...at(0.645, 0.640), rx: 220, ry: 115 },           // river, lower reach
  { ...at(0.845, 0.800), rx: 640, ry: 430 },           // mirror lake
  { ...at(0.500, 0.045), rx: 2100, ry: 300 },          // mountain wall
  { ...at(0.845, 0.150), rx: 210, ry: 130 },           // shrine building
];

export function blocked(x, y) {
  if (x < 60 || y < 60 || x > WORLD_W - 60 || y > WORLD_H - 60) return true;
  for (const b of BLOCKERS) {
    const dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

// The road home crosses the river at the bridge; route hints bend through it.
export function routePoints(from, to) {
  const crosses = (from.x < BRIDGE.x - 120) !== (to.x < BRIDGE.x - 120)
    && Math.abs(from.y - BRIDGE.y) < 1500 && Math.abs(to.y - BRIDGE.y) < 1500;
  return crosses ? [from, BRIDGE, to] : [from, to];
}

export const NPCS = [
  { id: "maren", name: "Elder Maren", cloak: "#7a3b2e", ...at(0.332, 0.640),
    lines: ["Wren. First frost tonight, and the vale still dark.",
            "Light the three lantern posts, then fetch moonherb from Sorrow Falls.",
            "Ring the hill shrine bell, and bring the Star Relic out of the Sunken Court.",
            "Biscuit is saddled by the wheat fields if your legs give out. F, mind you."] },
  { id: "fisher", name: "Old Tam, fisher", cloak: "#33566b", ...at(0.648, 0.768),
    lines: ["Mirror Lake keeps the sky's spare lanterns, see?",
            "Ember motes drift where the road bends. Fourteen of them, if you're counting."] },
  { id: "keeper", name: "Shrine keeper Yuna", cloak: "#8c2f39", ...at(0.812, 0.205),
    lines: ["You climbed the pine hill. The bell has waited all autumn.",
            "Ring it true, and the ruins below will hear you coming."] },
  { id: "miller", name: "Miller Bram", cloak: "#5d6136", ...at(0.512, 0.688),
    lines: ["Wheat's in, frost can come. Mind the bridge stones, they're slick at dusk."] },
];

// Interactable points, grouped by the quest stage that needs them.
export const LANTERNS = [at(0.262, 0.612), at(0.318, 0.598), at(0.372, 0.640)];
export const MOONHERBS = [at(0.228, 0.392), at(0.268, 0.352), at(0.205, 0.452)];
export const SHRINE_BELL = at(0.765, 0.212);
export const RELIC_SHARDS = [at(0.632, 0.428), at(0.688, 0.382), at(0.728, 0.442)];
export const FESTIVAL_BEACON = at(0.318, 0.632);

export const QUESTS = [
  { title: "Light the village lanterns", target: () => LANTERNS.find((l) => !l.done) || LANTERNS[0],
    text: "Emberfall is dark. Press E beside each of the three lantern posts.",
    done: "The village glows. Elder Maren nods toward the falls." },
  { title: "Gather moonherb at Sorrow Falls", target: () => MOONHERBS.find((l) => !l.done) || MOONHERBS[0],
    text: "Follow the river north-west. Three pale moonherb clumps grow by the falls pool.",
    done: "Moonherb, cold and silver. Now the long road east." },
  { title: "Ring the hill shrine bell", target: () => SHRINE_BELL,
    text: "Cross the Old Stone Bridge, pass the ruins, climb the pine hill to the shrine.",
    done: "The bell rolls over the vale. Something in the ruins wakes." },
  { title: "Recover the Star Relic shards", target: () => RELIC_SHARDS.find((l) => !l.done) || RELIC_SHARDS[0],
    text: "Three shards of the Star Relic lie among the Sunken Court columns.",
    done: "The relic hums warm in your pack. Home, before full dark." },
  { title: "Light the First Frost beacon", target: () => FESTIVAL_BEACON,
    text: "Carry the relic back across the bridge to the village square.",
    done: "First frost, and every lantern in the vale is lit." },
];

// Fourteen ember motes for walkers who leave the road.
export const MOTES = [
  [0.120, 0.560], [0.185, 0.700], [0.240, 0.820], [0.330, 0.300], [0.415, 0.385],
  [0.465, 0.512], [0.555, 0.450], [0.610, 0.300], [0.735, 0.300], [0.880, 0.420],
  [0.920, 0.600], [0.700, 0.820], [0.520, 0.860], [0.140, 0.880],
].map(([fx, fy], i) => ({ id: i, ...at(fx, fy), taken: false }));

// Sky tint per quest stage: golden dusk deepening to festival night.
export const STAGE_TINTS = [
  "rgba(255,170,80,0.05)", "rgba(255,140,70,0.08)", "rgba(120,90,180,0.10)",
  "rgba(50,60,140,0.16)", "rgba(20,30,90,0.22)", "rgba(10,18,70,0.26)",
];
export const STAGE_CLOCK = ["golden dusk", "amber dusk", "violet dusk", "blue hour", "first dark", "festival night"];
