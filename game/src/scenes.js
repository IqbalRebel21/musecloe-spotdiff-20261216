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
// generous spacing: three sky slots for flying things, a back row, a front
// row, and the hero clear in the middle. Nothing tiny, no clutter.
const SLOTS = [
  { fx: .15, fy: .44, s: 92, sky: true }, { fx: .50, fy: .32, s: 82, sky: true },
  { fx: .79, fy: .44, s: 92, sky: true },
  { fx: .12, fy: .73, s: 88 }, { fx: .30, fy: .71, s: 84 },
  { fx: .70, fy: .71, s: 84 }, { fx: .88, fy: .73, s: 88 },
  { fx: .20, fy: .96, s: 116 }, { fx: .38, fy: .98, s: 100 },
  { fx: .62, fy: .98, s: 100 }, { fx: .80, fy: .96, s: 116 },
];
export const HERO_SLOT = { fx: .50, fy: .90, s: 212 };
const FLYING = ["bird", "kite", "balloon", "cloud", "star", "flag"];

export function makeScene(worldIdx, sceneIdx, mode, seedOverride) {
  const world = WORLDS[worldIdx % WORLDS.length];
  const seed = seedOverride ?? (worldIdx * 1000 + sceneIdx * 37 + 11);
  const rng = mulberry32(seed);
  const pool = FAMILIES.filter(f => world.pool.includes(f.drawer));
  const shuffled = [...pool].sort(() => rng() - .5);
  const flying = shuffled.filter(f => FLYING.includes(f.drawer));
  const grounded = shuffled.filter(f => !FLYING.includes(f.drawer));
  const fallbackBirds = FAMILIES.filter(f => f.drawer === "bird").sort(() => rng() - .5);
  let fi = 0, gi = 0;
  const objects = SLOTS.map((slot, i) => {
    const fam = slot.sky
      ? (flying[fi++] || fallbackBirds[fi % fallbackBirds.length])
      : (grounded[gi++] || shuffled[gi % shuffled.length]);
    return {
      id: i, fam, sky: !!slot.sky,
      fx: slot.fx + (rng() - .5) * .02,
      fy: fam.drawer === "fish" ? .58 : slot.fy,
      s: slot.s * (mode.big ? 1.18 : mode.small ? .82 : 1),
      flip: rng() < .3,
    };
  });
  const hero = { id: "hero", fam: familyByName[world.hero] || FAMILIES[0], ...HERO_SLOT, flip: false };

  // Unique difference targets (11 objects + hero >= the 12-diff modes);
  // the hero is always one of them when there are 5+ differences.
  const kinds = mode.patterns
    ? ["stripe", "flip", "grow", "hat"]
    : ["recolor", "vanish", "appear", "grow", "flip", "stripe", "shift", "hat"];
  const targets = [...objects].sort(() => rng() - .5);
  if (mode.diffs >= 5) targets.splice(1, 0, hero); else targets.push(hero);
  const diffs = [];
  for (let i = 0; i < mode.diffs; i++) {
    const target = targets[i];
    let kind = kinds[Math.floor(rng() * kinds.length)];
    if (target === hero && (kind === "vanish" || kind === "appear")) kind = "recolor";
    if (target.sky && kind === "appear") kind = "recolor";
    const alts = ALT_COLORS.filter(c => c !== target.fam.c && c !== target.fam.a);
    diffs.push({
      id: i, targetId: target.id, kind,
      alt: alts[Math.floor(rng() * alts.length)],
      extraFam: grounded[(i + 5) % grounded.length] || shuffled[0],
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
    case "grow":    return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s * 1.42, flip: obj.flip };
    case "flip":    return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: !obj.flip };
    case "stripe":  return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip, stripe: diff.alt };
    case "hat":     return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip, hat: diff.alt };
    case "shift":   return { fam: obj.fam, fx: obj.fx + .085, fy: obj.fy - .045, s: obj.s, flip: obj.flip };
    default:        return { fam: obj.fam, fx: obj.fx, fy: obj.fy, s: obj.s, flip: obj.flip };
  }
}

export function sceneCount() { return WORLDS.length * SCENES_PER_WORLD; }
