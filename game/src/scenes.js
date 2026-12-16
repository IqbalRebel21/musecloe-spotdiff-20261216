// Procedural scene generator: 18 worlds x 18 seeds = 324 scenes.
// A scene is a hero landmark on a golden plinth plus a row of big objects;
// differences are applied to the right panel's copy of chosen objects.
import { WORLDS, FAMILIES, familyByName, SCENES_PER_WORLD } from "./data.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const ALT_COLORS = ["#e63946", "#4361ee", "#06d6a0", "#ff006e", "#ffb703", "#8338ec", "#00b4d8"];

// Layout slots inside one panel (fractions of panel w/h). Big objects,
// generous spacing, and strict zones so every family sits where it
// belongs: flying things in the sky, fish/boats fully inside the sea
// band of water worlds, everything else standing on the ground with
// its base (and shadow) on the surface. Front-row slots keep a clear
// gap from the hero plinth (centre .5, half-width ~.13 of the panel)
// and from the panel edges, so no object is cropped, covers the
// plinth, or hides behind a neighbour. Nothing tiny, no clutter.
// Panel inner height is ~502px, so s values fill the taller panel.
const SLOTS = [
  { fx: .145, fy: .385, s: 96, zone: "sky" }, { fx: .50, fy: .24, s: 84, zone: "sky" },
  { fx: .855, fy: .385, s: 96, zone: "sky" },
  // back row: outer slots double as water slots on sea worlds
  { fx: .12, fy: .725, s: 92, zone: "back", waterOk: true },
  { fx: .295, fy: .705, s: 88, zone: "back" },
  { fx: .705, fy: .705, s: 88, zone: "back" },
  { fx: .88, fy: .725, s: 92, zone: "back", waterOk: true },
  // front row, clear of the plinth on both sides
  { fx: .105, fy: .968, s: 104, zone: "front" }, { fx: .26, fy: .978, s: 94, zone: "front" },
  { fx: .74, fy: .978, s: 94, zone: "front" }, { fx: .895, fy: .968, s: 104, zone: "front" },
];
export const HERO_SLOT = { fx: .50, fy: .888, s: 214 };
// Zone membership by drawer. Kites/balloons/clouds/stars fly; lanterns
// hang from a visible cord running to the top of the panel; only the
// truly flying birds (seagull, parrot, bluebird) take sky slots —
// owls perch on a stand, penguins and flamingos stand on the ground.
// Flags stand on poles; only fish and boats may enter the sea.
const FLYING = ["kite", "balloon", "cloud", "star", "lantern"];
const FLYING_BIRDS = ["Seagull", "Parrot", "Bluebird"];
const isFlying = f => FLYING.includes(f.drawer) ||
  (f.drawer === "bird" && FLYING_BIRDS.includes(f.name));
const WATER = ["fish", "boat"];
// Half-width of each drawer as a fraction of its height s, used to
// clamp objects fully inside the panel.
const HALF_W = {
  tree: .52, pine: .36, palm: .5, cactus: .37, mushroom: .44, flower: .34,
  bush: .54, rock: .46, house: .5, tower: .54, lighthouse: .54, tent: .5,
  boat: .48, balloon: .42, kite: .36, cloud: .52, bird: .45, fish: .6,
  animal: .58, lantern: .32, umbrella: .5, flag: .56, cart: .52,
  snowman: .52, igloo: .52, pumpkin: .44, bridge: .57, waterfall: .52,
  rainbow: .68, ferris: .54, fence: .54, sun: .52, moon: .5, star: .48,
};
const PANEL_W = 604; // inner panel width the fractions refer to
function clampFx(fx, fam, s) {
  const half = (HALF_W[fam.drawer] || .5) * s / PANEL_W;
  return Math.max(half + .012, Math.min(1 - half - .012, fx));
}

// Fisher-Yates with the seeded rng: identical scenes in every JS
// engine (a random-comparator sort is engine-dependent).
function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeScene(worldIdx, sceneIdx, mode, seedOverride) {
  const world = WORLDS[worldIdx % WORLDS.length];
  const seed = seedOverride ?? (worldIdx * 1000 + sceneIdx * 37 + 11);
  const rng = mulberry32(seed);
  const pool = FAMILIES.filter(f => world.pool.includes(f.drawer));
  const shuffled = shuffle(pool, rng);
  const flying = shuffled.filter(isFlying);
  const waterFams = shuffled.filter(f => WATER.includes(f.drawer));
  // Land families only: fish/boats never stand on sand or grass, and
  // sky families never stand on the ground. Owls/penguins/flamingos
  // are grounded birds (perch stand / standing), so they belong here.
  const grounded = shuffled.filter(f => !isFlying(f) && !WATER.includes(f.drawer));
  const fallbackBirds = shuffle(FAMILIES.filter(f => FLYING_BIRDS.includes(f.name)), rng);
  // On sea worlds the two outer back slots become water slots: one boat
  // and one fish when both exist, so the sea always reads as a sea.
  const waterPick = [];
  if (world.back === "waves" && waterFams.length) {
    const boat = waterFams.find(f => f.drawer === "boat");
    const fish = waterFams.find(f => f.drawer === "fish");
    if (boat) waterPick.push(boat);
    if (fish) waterPick.push(fish);
    for (const f of waterFams) if (waterPick.length < 2 && !waterPick.includes(f)) waterPick.push(f);
  }
  let fi = 0, gi = 0, wi = 0;
  const objects = SLOTS.map((slot, i) => {
    let fam, zone = slot.zone, fy = slot.fy, sMul = 1;
    if (slot.zone === "sky") {
      fam = flying[fi++] || fallbackBirds[fi % fallbackBirds.length];
    } else if (slot.waterOk && wi < waterPick.length) {
      fam = waterPick[wi++];
      zone = "water";
      // Sea band is y .42–.685 of the panel. Fish swim well inside it
      // (whole body + bubbles below the surface, clear of the foam
      // shoreline); boats float with the hull bottom in the water,
      // never beached on the sand.
      fy = fam.drawer === "fish" ? .565 : .632;
      sMul = fam.drawer === "boat" ? 1.08 : .96;
    } else {
      fam = grounded[gi++] || shuffled[gi % shuffled.length];
      if (WATER.includes(fam.drawer)) fam = grounded[0] || fam; // never on land
      if (isFlying(fam)) fam = grounded[1] || fam;
    }
    const s = slot.s * sMul * (mode.big ? 1.05 : mode.small ? .84 : 1);
    const fx = clampFx(slot.fx + (rng() - .5) * .014, fam, s);
    // Asymmetric families face outward, away from the hero, so palm
    // fronds / flag cloth never reach over the plinth.
    let flip = rng() < .3;
    if (fam.drawer === "palm" || fam.drawer === "flag") flip = fx < .5;
    if (fam.drawer === "fish" || fam.drawer === "animal") flip = fx > .5;
    return { id: i, fam, sky: zone === "sky", zone, fx, fy, s, flip };
  });
  const hero = { id: "hero", fam: familyByName[world.hero] || FAMILIES[0], ...HERO_SLOT, flip: false };

  // Unique difference targets (11 objects + hero >= the 12-diff modes);
  // the hero is always one of them when there are 5+ differences.
  const kinds = mode.patterns
    ? ["stripe", "flip", "grow", "hat"]
    : ["recolor", "vanish", "appear", "grow", "flip", "stripe", "shift", "hat"];
  const targets = shuffle(objects, rng);
  if (mode.diffs >= 5) targets.splice(1, 0, hero); else targets.push(hero);
  // Fairness guards: a difference must always be visible and must
  // never break the zone rules. Flipping a symmetric object (flower,
  // mushroom, lantern…) is invisible, striping a cloud/rainbow reads
  // as scribble, shifting a grounded object upward makes it float,
  // and the hero never vanishes, shifts off its plinth, or grows
  // over the front row.
  const FLIPPABLE = ["palm", "flag", "boat", "kite", "bird", "fish",
    "animal", "cart", "tree", "house", "tent", "umbrella"];
  const STRIPABLE = ["tree", "pine", "palm", "cactus", "mushroom",
    "flower", "bush", "rock", "house", "tower", "lighthouse", "tent",
    "boat", "balloon", "kite", "bird", "fish", "animal", "lantern",
    "umbrella", "flag", "cart", "snowman", "igloo", "pumpkin",
    "bridge", "fence", "star", "sun", "moon"];
  const diffs = [];
  for (let i = 0; i < mode.diffs; i++) {
    const target = targets[i];
    let kind = kinds[Math.floor(rng() * kinds.length)];
    if (target === hero && ["vanish", "appear", "shift", "grow"].includes(kind)) kind = "recolor";
    if (target.sky && kind === "appear") kind = "recolor";
    if (kind === "flip" && !FLIPPABLE.includes(target.fam.drawer)) kind = "recolor";
    if (kind === "stripe" && !STRIPABLE.includes(target.fam.drawer)) kind = "recolor";
    if (kind === "hat" && ["boat", "bridge", "rainbow", "waterfall", "ferris", "fence"].includes(target.fam.drawer)) kind = "recolor";
    const alts = ALT_COLORS.filter(c => c !== target.fam.c && c !== target.fam.a);
    // "appear" extras obey the target's zone too: a fish may appear in
    // the sea, never a flower in the water or a boat on the grass.
    const zonePool = target.zone === "water" && waterFams.length
      ? waterFams
      : grounded.length ? grounded : shuffled;
    diffs.push({
      id: i, targetId: target.id, kind,
      alt: alts[Math.floor(rng() * alts.length)],
      extraFam: zonePool[(i + 5) % zonePool.length] || shuffled[0],
      found: false,
    });
  }
  return { world, worldIdx, sceneIdx, seed, objects, hero, diffs };
}

// Left-panel state: an "appear" difference is absent on the left.
export function leftVariant(obj, diff) {
  if (diff && diff.kind === "appear") return null;
  return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip };
}

// Right-panel rendering state for one object given its difference (if any).
export function rightVariant(obj, diff) {
  if (!diff) return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip };
  switch (diff.kind) {
    case "recolor": return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip, alt: diff.alt };
    case "vanish":  return null;
    case "appear":  return { fam: diff.extraFam, fx: obj.fx, fy: obj.fy, s: obj.s * .92, flip: obj.flip };
    case "grow":    return { fam: obj.fam, fx: clampFx(obj.fx, obj.fam, obj.s * 1.3), fy: obj.fy, s: obj.s * 1.3, flip: obj.flip };
    case "flip":    return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: !obj.flip };
    case "stripe":  return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip, stripe: diff.alt };
    case "hat":     return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip, hat: diff.alt };
    // shift is purely horizontal (inward, so nothing slides off the
    // edge): a grounded object keeps its feet/shadow on the ground
    // and a fish stays at swimming depth — nothing ever floats.
    case "shift":   return { fam: obj.fam, fx: obj.fx + (obj.fx > .5 ? -.08 : .08), fy: obj.fy, s: obj.s, flip: obj.flip };
    default:        return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip };
  }
}

export function sceneCount() { return WORLDS.length * SCENES_PER_WORLD; }
