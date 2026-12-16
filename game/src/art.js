// Parametric object art: one bold, readable drawer per shape family.
// Origin is ground-centre; s is the object's height in pixels.
// Every solid fill gets a vertical volume gradient (lit top, shaded
// base) plus a clipped side-shade and top-left sheen, so objects read
// as rounded, sunlit volumes instead of flat stickers, while a firm
// dark outline keeps silhouettes crisp at thumbnail size.
const OUT = "rgba(34,36,62,.8)";

// Lighten (amt>0) or darken (amt<0) a #rrggbb colour.
function shade(hex, amt) {
  if (typeof hex !== "string" || hex[0] !== "#" || hex.length < 7) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  const cl = v => Math.max(0, Math.min(255, Math.round(v)));
  const r = cl((n >> 16) + amt), g = cl((n >> 8 & 255) + amt), b = cl((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}
// Vertical volume gradient across a shape's own bounding box.
function volGrad(ctx, fill, y0, y1) {
  if (typeof fill !== "string" || fill[0] !== "#" || y1 - y0 < 6) return fill;
  const n = parseInt(fill.slice(1, 7), 16);
  const lum = ((n >> 16) + (n >> 8 & 255) + (n & 255)) / 3;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, shade(fill, 34));
  g.addColorStop(.45, fill);
  // near-white fills (snow, cream roofs) shade only gently, never grey
  g.addColorStop(1, shade(fill, lum > 225 ? -14 : -30));
  return g;
}
function shape(ctx, fill, path, y0, y1) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = (y0 === undefined) ? fill : volGrad(ctx, fill, y0, y1);
  ctx.fill();
  if (y0 !== undefined && y1 - y0 > 14) {
    // clipped modelling pass: warm sheen top-left, cool shade on the
    // right flank and base — the same sun direction for every object
    const s = ctx.__s || 90;
    ctx.save();
    ctx.beginPath(); path(ctx); ctx.clip();
    const side = ctx.createLinearGradient(-s * .55, 0, s * .55, 0);
    side.addColorStop(0, "rgba(255,255,255,.2)");
    side.addColorStop(.42, "rgba(255,255,255,0)");
    side.addColorStop(1, "rgba(24,26,58,.22)");
    ctx.fillStyle = side;
    ctx.fillRect(-s * .7, y0 - 2, s * 1.4, y1 - y0 + 4);
    ctx.fillStyle = "rgba(255,255,255,.32)";
    ctx.beginPath();
    ctx.ellipse(-s * .16, y0 + (y1 - y0) * .2, s * .17, (y1 - y0) * .14, -.5, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); path(ctx);
  ctx.lineWidth = Math.max(2.2, ctx.__lw || 3); ctx.strokeStyle = OUT;
  ctx.lineJoin = "round"; ctx.stroke();
}
const circ = (ctx, x, y, r, fill) => shape(ctx, fill, c => c.arc(x, y, r, 0, 7), y - r, y + r);
const ell = (ctx, x, y, rx, ry, fill) => shape(ctx, fill, c => c.ellipse(x, y, rx, ry, 0, 0, 7), y - ry, y + ry);
const rect = (ctx, x, y, w, h, fill, r = 4) => shape(ctx, fill, c => c.roundRect(x, y, w, h, r), y, y + h);
const tri = (ctx, x1, y1, x2, y2, x3, y3, fill) =>
  shape(ctx, fill, c => { c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); },
    Math.min(y1, y2, y3), Math.max(y1, y2, y3));
// Small glossy highlight, top-left of a rounded form.
function gloss(ctx, x, y, rx, ry) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,.5)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -.6, 0, 7); ctx.fill();
  ctx.restore();
}

// Approximate silhouette of each drawer, used to clip the "stripe"
// difference so the pattern is painted ON the object (thin pinstripes
// following its form) instead of thick bars scribbled over it.
function silhouette(ctx, drawer, s) {
  ctx.beginPath();
  switch (drawer) {
    case "tree": // canopy blobs + trunk
      ctx.arc(0, -s*.72, s*.34, 0, 7); ctx.arc(-s*.27, -s*.55, s*.24, 0, 7);
      ctx.arc(s*.27, -s*.55, s*.24, 0, 7); ctx.rect(-s*.07, -s*.45, s*.14, s*.45); break;
    case "pine":
      ctx.moveTo(-s*.34, -s*.12); ctx.lineTo(0, -s*1.04); ctx.lineTo(s*.34, -s*.12); ctx.closePath(); break;
    case "palm":
      ctx.arc(0, -s*.78, s*.44, 0, 7); ctx.rect(-s*.07, -s*.78, s*.14, s*.78); break;
    case "house":
      ctx.rect(-s*.38, -s*.55, s*.76, s*.55);
      ctx.moveTo(-s*.48, -s*.5); ctx.lineTo(s*.48, -s*.5); ctx.lineTo(0, -s*.95); ctx.closePath(); break;
    case "tower": case "lighthouse":
      ctx.moveTo(-s*.34, 0); ctx.lineTo(-s*.2, -s*1.05); ctx.lineTo(s*.2, -s*1.05); ctx.lineTo(s*.34, 0); ctx.closePath(); break;
    case "boat":
      ctx.moveTo(-s*.46, -s*.2); ctx.lineTo(s*.46, -s*.2); ctx.lineTo(s*.32, 0); ctx.lineTo(-s*.32, 0); ctx.closePath();
      ctx.moveTo(-s*.36, -s*.28); ctx.lineTo(0, -s*.95); ctx.lineTo(s*.44, -s*.28); ctx.closePath(); break;
    case "balloon":
      ctx.arc(0, -s*.68, s*.4, 0, 7); ctx.rect(-s*.15, -s*.2, s*.3, s*.2); break;
    case "kite":
      ctx.moveTo(0, -s*1.0); ctx.lineTo(s*.34, -s*.62); ctx.lineTo(0, -s*.24); ctx.lineTo(-s*.34, -s*.62); ctx.closePath(); break;
    case "bird":
      ctx.ellipse(0, -s*.42, s*.34, s*.38, 0, 0, 7); ctx.arc(0, -s*.82, s*.21, 0, 7); break;
    case "fish":
      ctx.ellipse(-s*.05, -s*.45, s*.44, s*.27, 0, 0, 7);
      ctx.moveTo(s*.28, -s*.45); ctx.lineTo(s*.58, -s*.72); ctx.lineTo(s*.58, -s*.18); ctx.closePath(); break;
    case "animal":
      ctx.ellipse(0, -s*.34, s*.38, s*.32, 0, 0, 7); ctx.arc(-s*.3, -s*.68, s*.25, 0, 7); break;
    case "bridge": // only the arch band, never the opening under it
      ctx.moveTo(-s*.55, 0); ctx.quadraticCurveTo(0, -s*.62, s*.55, 0);
      ctx.lineTo(s*.55, -s*.18); ctx.quadraticCurveTo(0, -s*.8, -s*.55, -s*.18); ctx.closePath(); break;
    case "flower":
      ctx.arc(0, -s*.78, s*.32, 0, 7); ctx.rect(-s*.06, -s*.62, s*.12, s*.62); break;
    case "mushroom":
      ctx.arc(0, -s*.42, s*.42, Math.PI, 0); ctx.closePath(); ctx.rect(-s*.13, -s*.45, s*.26, s*.45); break;
    case "cloud":
      ctx.arc(-s*.28, -s*.5, s*.26, 0, 7); ctx.arc(s*.28, -s*.5, s*.26, 0, 7); ctx.arc(0, -s*.68, s*.34, 0, 7); break;
    case "tent":
      ctx.moveTo(-s*.48, 0); ctx.lineTo(s*.48, 0); ctx.lineTo(0, -s*.78); ctx.closePath(); break;
    case "umbrella":
      ctx.arc(0, -s*.55, s*.48, Math.PI, 0); ctx.closePath(); ctx.rect(-s*.05, -s*.55, s*.1, s*.5); break;
    case "lantern":
      ctx.ellipse(0, -s*.58, s*.3, s*.36, 0, 0, 7); break;
    case "igloo":
      ctx.arc(0, 0, s*.5, Math.PI, 0); ctx.closePath(); break;
    case "rainbow":
      ctx.arc(0, 0, s*.6, Math.PI, 0); ctx.arc(0, 0, s*.18, 0, Math.PI, true); ctx.closePath(); break;
    case "ferris":
      ctx.arc(0, -s*.62, s*.46, 0, 7); break;
    case "waterfall":
      ctx.rect(-s*.46, -s*.98, s*.92, s*.98); break;
    case "fence":
      ctx.rect(-s*.52, -s*.76, s*1.04, s*.76); break;
    case "cart":
      ctx.rect(-s*.5, -s*1.0, s*1.0, s*.85); break;
    case "flag":
      ctx.moveTo(0, -s*1.02); ctx.lineTo(s*.54, -s*1.02); ctx.lineTo(s*.54, -s*.62); ctx.lineTo(0, -s*.62); ctx.closePath(); break;
    case "cactus":
      ctx.rect(-s*.36, -s*1.0, s*.72, s*1.0); break;
    case "snowman":
      ctx.arc(0, -s*.26, s*.3, 0, 7); ctx.arc(0, -s*.68, s*.21, 0, 7); break;
    case "pumpkin":
      ctx.ellipse(0, -s*.34, s*.42, s*.35, 0, 0, 7); break;
    case "rock":
      ctx.moveTo(-s*.44, 0); ctx.lineTo(-s*.3, -s*.52); ctx.lineTo(0, -s*.74); ctx.lineTo(s*.36, -s*.48); ctx.lineTo(s*.45, 0); ctx.closePath(); break;
    case "bush":
      ctx.arc(-s*.26, -s*.28, s*.27, 0, 7); ctx.arc(s*.26, -s*.28, s*.27, 0, 7); ctx.arc(0, -s*.46, s*.32, 0, 7); break;
    case "star": case "sun": case "moon":
      ctx.arc(0, -s*.55, s*.46, 0, 7); break;
    default:
      ctx.ellipse(0, -s*.5, s*.38, s*.5, 0, 0, 7);
  }
}
function stripes(ctx, drawer, s, color) {
  ctx.save();
  silhouette(ctx, drawer, s);
  ctx.clip();
  ctx.translate(0, -s * .5);
  ctx.rotate(.38);
  // fine pinstripes only: the object's own colours, face and silhouette
  // stay dominant — a striped owl still reads as an owl, a striped
  // toadstool as a toadstool. Wide bars would erase the identity.
  for (let i = -6; i <= 6; i++) {
    ctx.fillStyle = color;
    ctx.globalAlpha = .72;
    ctx.fillRect(i * s * .17, -s * .95, s * .042, s * 1.9);
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = .4;
    ctx.fillRect(i * s * .17 + s * .042, -s * .95, s * .014, s * 1.9);
  }
  ctx.restore();
  // redraw the silhouette edge so the outline stays crisp over stripes
  ctx.save();
  silhouette(ctx, drawer, s);
  ctx.lineWidth = Math.max(2.2, ctx.__lw || 3); ctx.strokeStyle = OUT;
  ctx.lineJoin = "round"; ctx.stroke();
  ctx.restore();
}
function eyes(ctx, x, y, d, r = 3.2) {
  ctx.fillStyle = "#22223b";
  ctx.beginPath(); ctx.arc(x - d, y, r, 0, 7); ctx.arc(x + d, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#22223b"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y + r * 1.6, d * .55, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
}

const DRAW = {
  tree(ctx, f, s) {
    rect(ctx, -s*.06, -s*.42, s*.12, s*.42, f.a, 5);
    circ(ctx, 0, -s*.72, s*.34, f.c); circ(ctx, -s*.27, -s*.55, s*.24, f.c); circ(ctx, s*.27, -s*.55, s*.24, f.c);
    // shaded underside + lit crown give the canopy volume
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -s*.72, s*.34, 0, 7); ctx.arc(-s*.27, -s*.55, s*.24, 0, 7); ctx.arc(s*.27, -s*.55, s*.24, 0, 7);
    ctx.clip();
    ctx.fillStyle = "rgba(0,60,20,.18)";
    ctx.beginPath(); ctx.ellipse(0, -s*.38, s*.55, s*.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.beginPath(); ctx.ellipse(-s*.14, -s*.88, s*.24, s*.13, -.4, 0, 7); ctx.fill();
    ctx.restore();
    for (const [dx, dy] of [[-.18,-.78],[.14,-.88],[.24,-.6],[-.3,-.58],[0,-.62]]) circ(ctx, dx*s, dy*s, s*.055, f.a === "#8a5a2b" ? "#ffd60a" : f.a);
  },
  pine(ctx, f, s) {
    rect(ctx, -s*.05, -s*.18, s*.1, s*.18, f.a, 4);
    tri(ctx, -s*.34, -s*.14, s*.34, -s*.14, 0, -s*.58, f.c);
    tri(ctx, -s*.28, -s*.42, s*.28, -s*.42, 0, -s*.82, f.c);
    tri(ctx, -s*.2, -s*.68, s*.2, -s*.68, 0, -s*1.02, f.c);
    circ(ctx, 0, -s*1.02, s*.05, "#ffd60a");
  },
  palm(ctx, f, s) {
    // symmetric crown: fronds stay within +-0.48s, so a palm never
    // reaches over the plinth, a neighbour, or the panel edge
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.1; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s*.05, -s*.45, 0, -s*.74); ctx.stroke();
    ctx.strokeStyle = shade(f.a, -30); ctx.lineWidth = s*.035;
    for (const t of [.22, .42, .6]) {
      ctx.beginPath(); ctx.moveTo(-s*.045, -s*t); ctx.lineTo(s*.055, -s*(t + .05)); ctx.stroke();
    }
    ctx.strokeStyle = f.c; ctx.lineWidth = s*.1;
    for (const a of [-2.85, -2.35, -1.85, -1.3, -.8, -.3]) {
      ctx.beginPath(); ctx.moveTo(0, -s*.74);
      ctx.quadraticCurveTo(Math.cos(a)*s*.3, -s*.74 + Math.sin(a)*s*.26 - s*.1,
        Math.cos(a)*s*.47, -s*.74 + Math.sin(a)*s*.3 + s*.13);
      ctx.stroke();
    }
    circ(ctx, -s*.07, -s*.68, s*.065, "#8a5a2b"); circ(ctx, s*.08, -s*.66, s*.065, "#8a5a2b");
    circ(ctx, 0, -s*.6, s*.055, "#a9713a");
  },
  cactus(ctx, f, s) {
    rect(ctx, -s*.13, -s*.95, s*.26, s*.95, f.c, s*.13);
    rect(ctx, -s*.34, -s*.62, s*.15, s*.34, f.c, s*.07); rect(ctx, -s*.34, -s*.36, s*.24, s*.13, f.c, s*.06);
    rect(ctx, s*.2, -s*.78, s*.15, s*.4, f.c, s*.07); rect(ctx, s*.1, -s*.48, s*.24, s*.13, f.c, s*.06);
    circ(ctx, 0, -s*.98, s*.09, f.a); circ(ctx, 0, -s*.98, s*.04, "#ffd60a");
  },
  mushroom(ctx, f, s) {
    rect(ctx, -s*.13, -s*.45, s*.26, s*.45, "#fff8e7", s*.08);
    shape(ctx, f.c, c => { c.arc(0, -s*.42, s*.42, Math.PI, 0); c.closePath(); });
    circ(ctx, -s*.2, -s*.62, s*.07, f.a); circ(ctx, s*.16, -s*.72, s*.09, f.a); circ(ctx, s*.3, -s*.5, s*.05, f.a);
    eyes(ctx, 0, -s*.28, s*.07, s*.03);
  },
  flower(ctx, f, s) {
    ctx.strokeStyle = "#2d9d4e"; ctx.lineWidth = s*.06; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s*.06, -s*.35, 0, -s*.62); ctx.stroke();
    ell(ctx, -s*.14, -s*.3, s*.14, s*.06, "#38b000"); ell(ctx, s*.14, -s*.42, s*.14, s*.06, "#38b000");
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ell(ctx, Math.cos(a)*s*.17, -s*.78 + Math.sin(a)*s*.17, s*.14, s*.1, f.c); }
    circ(ctx, 0, -s*.78, s*.13, f.a); eyes(ctx, 0, -s*.8, s*.05, s*.025);
  },
  bush(ctx, f, s) {
    circ(ctx, -s*.26, -s*.28, s*.27, f.c); circ(ctx, s*.26, -s*.28, s*.27, f.c); circ(ctx, 0, -s*.46, s*.32, f.c);
    for (const [dx, dy] of [[-.3,-.4],[.05,-.62],[.32,-.38],[0,-.3]]) circ(ctx, dx*s, dy*s, s*.05, f.a);
  },
  rock(ctx, f, s) {
    // flat planted base, facet shading, pebbles at the foot so the
    // boulder sits IN the ground instead of hovering over it
    ell(ctx, -s*.4, -s*.02, s*.13, s*.05, f.a); ell(ctx, s*.42, -s*.02, s*.11, s*.045, f.a);
    shape(ctx, f.c, c => { c.moveTo(-s*.44, 0); c.lineTo(-s*.32, -s*.48); c.lineTo(-s*.05, -s*.74); c.lineTo(s*.3, -s*.56); c.lineTo(s*.45, 0); c.closePath(); },
      -s*.74, 0);
    shape(ctx, f.a, c => { c.moveTo(-s*.32, -s*.48); c.lineTo(-s*.05, -s*.74); c.lineTo(s*.08, -s*.36); c.lineTo(-s*.14, -s*.18); c.closePath(); },
      -s*.74, -s*.18);
    ctx.strokeStyle = "rgba(34,36,62,.35)"; ctx.lineWidth = Math.max(2, s*.028); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s*.3, -s*.56); ctx.lineTo(s*.16, -s*.3); ctx.lineTo(s*.3, -s*.12); ctx.stroke();
    gloss(ctx, -s*.16, -s*.58, s*.1, s*.045);
  },
  house(ctx, f, s) {
    rect(ctx, -s*.38, -s*.55, s*.76, s*.55, f.c, 6);
    tri(ctx, -s*.48, -s*.52, s*.48, -s*.52, 0, -s*.95, f.a);
    rect(ctx, -s*.1, -s*.34, s*.2, s*.34, "#8a5a2b", 8);
    rect(ctx, -s*.3, -s*.44, s*.16, s*.16, "#caf0f8", 3); rect(ctx, s*.14, -s*.44, s*.16, s*.16, "#caf0f8", 3);
    rect(ctx, s*.2, -s*.92, s*.12, s*.24, "#adb5bd", 3);
  },
  tower(ctx, f, s) {
    if (f.name === "Pagoda") {
      rect(ctx, -s*.2, -s*.4, s*.4, s*.4, f.c, 5);
      rect(ctx, -s*.16, -s*.72, s*.32, s*.3, f.c, 5);
      rect(ctx, -s*.12, -s*.98, s*.24, s*.24, f.c, 5);
      for (const [ry, rw] of [[-.4, .52], [-.72, .44], [-.98, .36]])
        shape(ctx, f.a, c => { c.moveTo(-rw*s, ry*s); c.quadraticCurveTo(0, (ry-.2)*s, rw*s, ry*s); c.quadraticCurveTo(0, (ry-.07)*s, -rw*s, ry*s); c.closePath(); });
      rect(ctx, -s*.08, -s*.26, s*.16, s*.26, "#8a5a2b", 7);
      circ(ctx, 0, -s*1.16, s*.05, "#ffd60a");
      return;
    }
    if (f.name.includes("Castle")) {
      rect(ctx, -s*.3, -s*.66, s*.6, s*.66, f.c, 6);
      rect(ctx, -s*.44, -s*.92, s*.24, s*.92, f.c, 6);
      rect(ctx, s*.2, -s*.92, s*.24, s*.92, f.c, 6);
      tri(ctx, -s*.5, -s*.9, -s*.14, -s*.9, -s*.32, -s*1.2, f.a);
      tri(ctx, s*.14, -s*.9, s*.5, -s*.9, s*.32, -s*1.2, f.a);
      for (const dx of [-.24, -.08, .08, .24]) rect(ctx, dx*s - s*.05, -s*.78, s*.1, s*.13, f.c, 2);
      shape(ctx, "#8a5a2b", c => { c.arc(0, 0, s*.14, Math.PI, 0); c.closePath(); });
      rect(ctx, -s*.07, -s*.52, s*.14, s*.18, "#caf0f8", 6);
      tri(ctx, 0, -s*.78, s*.22, -s*.71, 0, -s*.64, f.a);
      return;
    }
    rect(ctx, -s*.24, -s*.72, s*.48, s*.72, f.c, 6);
    rect(ctx, -s*.34, -s*.84, s*.68, s*.14, f.a, 5);
    tri(ctx, -s*.3, -s*.84, s*.3, -s*.84, 0, -s*1.18, f.a);
    circ(ctx, 0, -s*.58, s*.13, "#ffffff");
    ctx.strokeStyle = "#22223b"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s*.58); ctx.lineTo(0, -s*.68); ctx.moveTo(0, -s*.58); ctx.lineTo(s*.07, -s*.54); ctx.stroke();
    rect(ctx, -s*.09, -s*.3, s*.18, s*.3, "#8a5a2b", 8);
    circ(ctx, 0, -s*1.18, s*.045, "#ffd60a");
  },
  lighthouse(ctx, f, s) {
    shape(ctx, f.c, c => { c.moveTo(-s*.2, 0); c.lineTo(-s*.13, -s*.82); c.lineTo(s*.13, -s*.82); c.lineTo(s*.2, 0); c.closePath(); });
    ctx.save(); ctx.beginPath(); ctx.moveTo(-s*.2, 0); ctx.lineTo(-s*.13, -s*.82); ctx.lineTo(s*.13, -s*.82); ctx.lineTo(s*.2, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = f.a; ctx.fillRect(-s*.22, -s*.66, s*.44, s*.17); ctx.fillRect(-s*.22, -s*.32, s*.44, s*.17); ctx.restore();
    ctx.fillStyle = "rgba(255,214,10,.16)";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s*.08, -s*.92); ctx.lineTo(dir * s*.52, -s*1.04); ctx.lineTo(dir * s*.52, -s*.76);
      ctx.closePath(); ctx.fill();
    }
    rect(ctx, -s*.14, -s*1.0, s*.28, s*.2, "#ffd60a", 4);
    tri(ctx, -s*.2, -s*1.0, s*.2, -s*1.0, 0, -s*1.18, f.a);
    circ(ctx, 0, -s*.9, s*.055, "#ffffff");
    rect(ctx, -s*.07, -s*.24, s*.14, s*.24, "#264653", 6);
  },
  tent(ctx, f, s) {
    tri(ctx, -s*.48, 0, s*.48, 0, 0, -s*.78, f.c);
    tri(ctx, -s*.18, 0, s*.18, 0, 0, -s*.5, f.a);
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.045;
    ctx.beginPath(); ctx.moveTo(-s*.48, 0); ctx.lineTo(0, -s*.78); ctx.lineTo(s*.48, 0); ctx.stroke();
    circ(ctx, 0, -s*.84, s*.05, f.a);
  },
  boat(ctx, f, s) {
    shape(ctx, f.c, c => { c.moveTo(-s*.46, -s*.22); c.lineTo(s*.46, -s*.22); c.lineTo(s*.32, 0); c.lineTo(-s*.32, 0); c.closePath(); },
      -s*.22, 0);
    // hull waterline stripe + portholes
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-s*.46, -s*.22); ctx.lineTo(s*.46, -s*.22); ctx.lineTo(s*.32, 0); ctx.lineTo(-s*.32, 0); ctx.closePath();
    ctx.clip();
    ctx.fillStyle = f.a; ctx.fillRect(-s*.48, -s*.13, s*.96, s*.055);
    ctx.restore();
    for (const dx of [-.22, 0, .22]) circ(ctx, dx*s, -s*.17, s*.032, "#caf0f8");
    rect(ctx, -s*.03, -s*.95, s*.06, s*.75, "#8a5a2b", 3);
    tri(ctx, s*.04, -s*.92, s*.04, -s*.3, s*.42, -s*.3, f.a);
    tri(ctx, -s*.04, -s*.82, -s*.04, -s*.3, -s*.34, -s*.3, f.a === "#111111" ? "#ffffff" : "#ffffff");
    tri(ctx, 0, -s*.95, s*.2, -s*.88, 0, -s*.8, "#e63946");
  },
  balloon(ctx, f, s) {
    circ(ctx, 0, -s*.68, s*.4, f.c);
    ctx.save(); ctx.beginPath(); ctx.arc(0, -s*.68, s*.4, 0, 7); ctx.clip();
    ctx.fillStyle = f.a; ctx.fillRect(-s*.13, -s*1.1, s*.26, s*.85);
    // gore seams + shaded rim + gloss: a round envelope, not a disc
    ctx.strokeStyle = "rgba(43,45,66,.35)"; ctx.lineWidth = Math.max(2, s*.022);
    for (const dx of [-.27, -.13, .13, .27]) {
      ctx.beginPath(); ctx.ellipse(dx*s, -s*.68, s*.13, s*.4, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = "rgba(43,45,66,.14)";
    ctx.beginPath(); ctx.ellipse(s*.3, -s*.62, s*.16, s*.38, 0, 0, 7); ctx.fill();
    ctx.restore();
    gloss(ctx, -s*.18, -s*.88, s*.11, s*.06);
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-s*.2, -s*.36); ctx.lineTo(-s*.13, -s*.16); ctx.moveTo(s*.2, -s*.36); ctx.lineTo(s*.13, -s*.16); ctx.stroke();
    rect(ctx, -s*.15, -s*.18, s*.3, s*.18, "#bc6c25", 4);
  },
  kite(ctx, f, s) {
    shape(ctx, f.c, c => { c.moveTo(0, -s*1.0); c.lineTo(s*.34, -s*.62); c.lineTo(0, -s*.24); c.lineTo(-s*.34, -s*.62); c.closePath(); });
    tri(ctx, 0, -s*1.0, s*.34, -s*.62, 0, -s*.62, f.a);
    ctx.strokeStyle = "#6c757d"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -s*.24); ctx.quadraticCurveTo(s*.18, -s*.1, s*.05, 0); ctx.stroke();
    for (const t of [.35, .6, .85]) circ(ctx, s*.1*t, -s*.24 + s*.24*t, s*.045, f.a);
  },
  cloud(ctx, f, s) {
    circ(ctx, -s*.28, -s*.5, s*.26, f.c); circ(ctx, s*.28, -s*.5, s*.26, f.c); circ(ctx, 0, -s*.68, s*.34, f.c);
    rect(ctx, -s*.5, -s*.58, s*1.0, s*.3, f.c, s*.15);
    eyes(ctx, 0, -s*.62, s*.1, s*.035);
    circ(ctx, -s*.24, -s*.52, s*.06, "#ffc8dd"); circ(ctx, s*.24, -s*.52, s*.06, "#ffc8dd");
  },
  bird(ctx, f, s) {
    // Species read at a glance and sit in the right zone: owls perch
    // on a wooden stand planted in the ground, penguins/flamingos
    // stand on their own legs, flying birds spread raised wings.
    if (f.name === "Owl") {
      rect(ctx, -s*.035, -s*.3, s*.07, s*.3, "#8a5a2b", 3);
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s*.07; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-s*.34, -s*.3); ctx.quadraticCurveTo(0, -s*.24, s*.34, -s*.3); ctx.stroke();
      ell(ctx, -s*.3, -s*.34, s*.09, s*.045, "#38b000"); ell(ctx, s*.3, -s*.34, s*.09, s*.045, "#38b000");
    }
    ell(ctx, 0, -s*.46, s*.3, s*.34, f.c);
    ell(ctx, 0, -s*.38, s*.19, s*.23, "#ffffff");
    circ(ctx, 0, -s*.84, s*.21, f.c);
    if (f.name === "Owl") {
      tri(ctx, -s*.2, -s*.98, -s*.08, -s*.94, -s*.18, -s*1.12, f.c);
      tri(ctx, s*.2, -s*.98, s*.08, -s*.94, s*.18, -s*1.12, f.c);
      circ(ctx, -s*.085, -s*.86, s*.085, "#fff8e7"); circ(ctx, s*.085, -s*.86, s*.085, "#fff8e7");
      circ(ctx, -s*.085, -s*.86, s*.038, "#22223b"); circ(ctx, s*.085, -s*.86, s*.038, "#22223b");
      tri(ctx, -s*.045, -s*.78, s*.045, -s*.78, 0, -s*.7, "#fb8500");
    } else {
      tri(ctx, -s*.07, -s*.82, s*.07, -s*.82, 0, -s*.7, "#ffb703");
      eyes(ctx, 0, -s*.88, s*.08, s*.032);
    }
    if (f.name === "Flamingo") {
      ctx.strokeStyle = "#e63946"; ctx.lineWidth = s*.04; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-s*.08, -s*.16); ctx.lineTo(-s*.08, 0);
      ctx.moveTo(s*.1, -s*.16); ctx.lineTo(s*.1, -s*.07); ctx.lineTo(s*.2, -s*.07); ctx.stroke();
    } else if (f.name !== "Owl") {
      ctx.strokeStyle = "#fb8500"; ctx.lineWidth = s*.045; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-s*.1, -s*.14); ctx.lineTo(-s*.1, -s*.02); ctx.moveTo(s*.1, -s*.14); ctx.lineTo(s*.1, -s*.02); ctx.stroke();
      ell(ctx, -s*.11, -s*.015, s*.09, s*.03, "#fb8500"); ell(ctx, s*.11, -s*.015, s*.09, s*.03, "#fb8500");
    }
    const flying = ["Seagull", "Parrot", "Bluebird"].includes(f.name);
    if (flying) { // raised wings, clearly airborne
      ctx.save(); ctx.translate(-s*.3, -s*.58); ctx.rotate(-.65);
      ell(ctx, 0, 0, s*.1, s*.24, f.c); ctx.restore();
      ctx.save(); ctx.translate(s*.3, -s*.58); ctx.rotate(.65);
      ell(ctx, 0, 0, s*.1, s*.24, f.c); ctx.restore();
    } else {
      ell(ctx, -s*.32, -s*.5, s*.11, s*.22, f.c); ell(ctx, s*.32, -s*.5, s*.11, s*.22, f.c);
    }
  },
  fish(ctx, f, s) {
    tri(ctx, s*.3, -s*.45, s*.58, -s*.72, s*.58, -s*.18, f.a);
    tri(ctx, -s*.05, -s*.68, s*.14, -s*.68, s*.02, -s*.86, f.a);
    ell(ctx, -s*.05, -s*.45, s*.42, s*.26, f.c);
    // scale arcs + pale belly + gloss, clipped to the body
    ctx.save();
    ctx.beginPath(); ctx.ellipse(-s*.05, -s*.45, s*.42, s*.26, 0, 0, 7); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath(); ctx.ellipse(-s*.08, -s*.24, s*.36, s*.13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(43,45,66,.3)"; ctx.lineWidth = Math.max(2, s*.026);
    for (const dx of [-.16, .0, .16]) {
      ctx.beginPath(); ctx.arc(dx*s, -s*.45, s*.13, -1.15, 1.15); ctx.stroke();
    }
    ctx.restore();
    circ(ctx, -s*.28, -s*.52, s*.055, "#22223b");
    circ(ctx, -s*.3, -s*.55, s*.02, "#ffffff");
    ctx.strokeStyle = "rgba(43,45,66,.5)"; ctx.lineWidth = s*.04; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-s*.36, -s*.42, s*.07, .4, 2.2); ctx.stroke();
    circ(ctx, -s*.44, -s*.76, s*.045, "#e8fbff"); circ(ctx, -s*.36, -s*.9, s*.032, "#e8fbff");
  },
  animal(ctx, f, s) {
    ell(ctx, 0, -s*.34, s*.36, s*.3, f.c);
    circ(ctx, -s*.3, -s*.68, s*.24, f.c);
    tri(ctx, -s*.48, -s*.84, -s*.34, -s*.84, -s*.44, -s*1.02, f.c);
    tri(ctx, -s*.24, -s*.88, -s*.1, -s*.86, -s*.16, -s*1.04, f.c);
    ell(ctx, -s*.3, -s*.6, s*.13, s*.1, f.a === "#111111" ? "#ffffff" : "#fff8e7");
    eyes(ctx, -s*.3, -s*.72, s*.08, s*.032);
    for (const dx of [-.24, -.05, .16, .3]) rect(ctx, dx*s - s*.05, -s*.16, s*.1, s*.16, f.c, 4);
    ctx.strokeStyle = f.c; ctx.lineWidth = s*.08; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s*.34, -s*.44); ctx.quadraticCurveTo(s*.55, -s*.6, s*.5, -s*.82); ctx.stroke();
    circ(ctx, s*.08, -s*.44, s*.09, f.a); circ(ctx, -s*.12, -s*.3, s*.07, f.a);
  },
  lantern(ctx, f, s) {
    // warm halo + a long visible cord running up out of the panel:
    // the lantern clearly hangs, it never floats unsupported
    const halo = ctx.createRadialGradient(0, -s*.58, s*.1, 0, -s*.58, s*.62);
    halo.addColorStop(0, "rgba(255,214,10,.4)"); halo.addColorStop(1, "rgba(255,214,10,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -s*.58, s*.62, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(90,58,20,.85)"; ctx.lineWidth = Math.max(2.4, s*.032);
    ctx.beginPath(); ctx.moveTo(0, -s*3.2); ctx.lineTo(0, -s*.88); ctx.stroke();
    for (let i = 1; i <= 3; i++) circ(ctx, 0, -s*(.94 + i*.17), s*.032, f.a);
    ell(ctx, 0, -s*.58, s*.3, s*.34, f.c);
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.04;
    for (const dx of [-.18, 0, .18]) { ctx.beginPath(); ctx.ellipse(dx*s, -s*.58, s*.1, s*.32, 0, 0, 7); ctx.stroke(); }
    rect(ctx, -s*.14, -s*.94, s*.28, s*.08, f.a, 3); rect(ctx, -s*.14, -s*.3, s*.28, s*.08, f.a, 3);
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.04;
    ctx.beginPath(); ctx.moveTo(0, -s*.22); ctx.lineTo(0, -s*.02); ctx.stroke();
  },
  umbrella(ctx, f, s) {
    shape(ctx, f.c, c => { c.arc(0, -s*.55, s*.48, Math.PI, 0); c.closePath(); });
    ctx.save(); ctx.beginPath(); ctx.arc(0, -s*.55, s*.48, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = f.a; ctx.fillRect(-s*.16, -s*1.05, s*.32, s*.55); ctx.restore();
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s*.05; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -s*.55); ctx.lineTo(0, -s*.1);
    ctx.quadraticCurveTo(0, 0, s*.11, -s*.02); ctx.stroke();
    circ(ctx, 0, -s*1.05, s*.045, f.a);
  },
  flag(ctx, f, s) {
    rect(ctx, -s*.03, -s*1.0, s*.06, s*1.0, "#8a5a2b", 3);
    shape(ctx, f.c, c => { c.moveTo(s*.03, -s*1.0); c.quadraticCurveTo(s*.3, -s*.92, s*.52, -s*1.0); c.lineTo(s*.52, -s*.68); c.quadraticCurveTo(s*.3, -s*.6, s*.03, -s*.68); c.closePath(); });
    circ(ctx, s*.27, -s*.84, s*.09, f.a);
    circ(ctx, 0, -s*1.03, s*.05, "#ffd60a");
  },
  cart(ctx, f, s) {
    rect(ctx, -s*.44, -s*.52, s*.88, s*.34, f.c, 6);
    for (const [dx, col] of [[-.3,"#e63946"],[-.1,"#ffb703"],[.1,"#70e000"],[.3,"#fb8500"]]) circ(ctx, dx*s, -s*.56, s*.11, col);
    circ(ctx, -s*.28, -s*.12, s*.13, "#264653"); circ(ctx, s*.28, -s*.12, s*.13, "#264653");
    circ(ctx, -s*.28, -s*.12, s*.05, "#ffffff"); circ(ctx, s*.28, -s*.12, s*.05, "#ffffff");
    tri(ctx, -s*.5, -s*.72, s*.5, -s*.72, 0, -s*1.0, f.a);
  },
  snowman(ctx, f, s) {
    circ(ctx, 0, -s*.26, s*.3, "#ffffff"); circ(ctx, 0, -s*.68, s*.21, "#ffffff");
    rect(ctx, -s*.2, -s*.92, s*.4, s*.07, f.a, 3); rect(ctx, -s*.13, -s*1.1, s*.26, s*.2, f.a, 4);
    tri(ctx, 0, -s*.7, s*.22, -s*.64, 0, -s*.6, "#fb8500");
    eyes(ctx, -s*.04, -s*.74, s*.07, s*.028);
    circ(ctx, 0, -s*.34, s*.04, "#22223b"); circ(ctx, 0, -s*.2, s*.04, "#22223b");
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = s*.045; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s*.26, -s*.44); ctx.lineTo(-s*.5, -s*.66); ctx.moveTo(s*.26, -s*.44); ctx.lineTo(s*.5, -s*.6); ctx.stroke();
  },
  igloo(ctx, f, s) {
    shape(ctx, f.c, c => { c.arc(0, 0, s*.5, Math.PI, 0); c.closePath(); });
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.04;
    for (const r of [.18, .32, .44]) { ctx.beginPath(); ctx.arc(0, 0, s*r, Math.PI, 0); ctx.stroke(); }
    shape(ctx, "#264653", c => { c.arc(0, 0, s*.17, Math.PI, 0); c.closePath(); });
  },
  pumpkin(ctx, f, s) {
    ell(ctx, 0, -s*.34, s*.42, s*.34, f.c);
    ctx.strokeStyle = "rgba(120,40,0,.35)"; ctx.lineWidth = s*.04;
    for (const dx of [-.22, 0, .22]) { ctx.beginPath(); ctx.ellipse(dx*s, -s*.34, s*.16, s*.32, 0, 0, 7); ctx.stroke(); }
    rect(ctx, -s*.05, -s*.78, s*.1, s*.16, f.a, 4);
    tri(ctx, -s*.2, -s*.42, -s*.06, -s*.42, -s*.13, -s*.3, "#370617");
    tri(ctx, s*.06, -s*.42, s*.2, -s*.42, s*.13, -s*.3, "#370617");
    shape(ctx, "#370617", c => { c.arc(0, -s*.26, s*.18, .15*Math.PI, .85*Math.PI); c.closePath(); });
  },
  bridge(ctx, f, s) {
    // stream under the arch + solid stone abutments planted in the
    // ground: the bridge is anchored, never hovering
    ell(ctx, 0, -s*.015, s*.52, s*.075, "#48cae4");
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = Math.max(2, s*.03); ctx.lineCap = "round";
    for (const dx of [-.28, .05, .32]) {
      ctx.beginPath(); ctx.arc(dx*s, -s*.02, s*.07, Math.PI*1.1, Math.PI*1.9); ctx.stroke();
    }
    rect(ctx, -s*.58, -s*.3, s*.2, s*.3, "#adb5bd", 4);
    rect(ctx, s*.38, -s*.3, s*.2, s*.3, "#adb5bd", 4);
    shape(ctx, f.c, c => { c.moveTo(-s*.55, -s*.08); c.quadraticCurveTo(0, -s*.66, s*.55, -s*.08); c.lineTo(s*.55, -s*.24); c.quadraticCurveTo(0, -s*.82, -s*.55, -s*.24); c.closePath(); },
      -s*.82, -s*.08);
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.05;
    ctx.beginPath(); ctx.moveTo(-s*.55, -s*.28); ctx.quadraticCurveTo(0, -s*.86, s*.55, -s*.28); ctx.stroke();
    for (const dx of [-.36, -.18, 0, .18, .36]) rect(ctx, dx*s - s*.025, -s*(.56 - Math.abs(dx)*.5), s*.05, s*.3, f.a, 2);
    circ(ctx, -s*.5, -s*.34, s*.045, "#ffd60a"); circ(ctx, s*.5, -s*.34, s*.045, "#ffd60a");
  },
  waterfall(ctx, f, s) {
    shape(ctx, "#95a5a6", c => { c.moveTo(-s*.5, 0); c.lineTo(-s*.42, -s*.95); c.lineTo(s*.42, -s*.95); c.lineTo(s*.5, 0); c.closePath(); });
    rect(ctx, -s*.18, -s*.95, s*.36, s*.82, f.c, 8);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = s*.05; ctx.lineCap = "round";
    for (const dx of [-.09, .02, .11]) { ctx.beginPath(); ctx.moveTo(dx*s, -s*.9); ctx.lineTo(dx*s, -s*.2); ctx.stroke(); }
    ell(ctx, 0, -s*.06, s*.4, s*.1, "#caf0f8");
    circ(ctx, -s*.34, -s*.98, s*.14, "#38b000"); circ(ctx, s*.34, -s*.98, s*.14, "#38b000");
  },
  rainbow(ctx, f, s) {
    const cols = ["#ef476f", "#fb8500", "#ffd60a", "#06d6a0", "#4361ee"];
    cols.forEach((col, i) => {
      ctx.strokeStyle = col; ctx.lineWidth = s*.11;
      ctx.beginPath(); ctx.arc(0, 0, s*(.52 - i*.105), Math.PI, 0); ctx.stroke();
    });
    circ(ctx, -s*.52, -s*.04, s*.14, "#ffffff"); circ(ctx, s*.52, -s*.04, s*.14, "#ffffff");
  },
  ferris(ctx, f, s) {
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.05;
    ctx.beginPath(); ctx.arc(0, -s*.62, s*.44, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, x = Math.cos(a)*s*.44, y = -s*.62 + Math.sin(a)*s*.44;
      ctx.beginPath(); ctx.moveTo(0, -s*.62); ctx.lineTo(x, y); ctx.stroke();
      circ(ctx, x, y, s*.085, ["#ef476f","#ffd60a","#06d6a0","#4361ee"][i % 4]);
    }
    circ(ctx, 0, -s*.62, s*.08, "#ffd60a");
    ctx.lineWidth = s*.06;
    ctx.beginPath(); ctx.moveTo(0, -s*.62); ctx.lineTo(-s*.3, 0); ctx.moveTo(0, -s*.62); ctx.lineTo(s*.3, 0); ctx.stroke();
  },
  fence(ctx, f, s) {
    for (const dx of [-.4, -.2, 0, .2, .4]) {
      rect(ctx, dx*s - s*.055, -s*.62, s*.11, s*.62, f.c, 4);
      tri(ctx, dx*s - s*.07, -s*.62, dx*s + s*.07, -s*.62, dx*s, -s*.76, f.c);
    }
    rect(ctx, -s*.52, -s*.5, s*1.04, s*.09, f.c, 3); rect(ctx, -s*.52, -s*.24, s*1.04, s*.09, f.c, 3);
  },
  sun(ctx, f, s) {
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.07; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a)*s*.34, -s*.55 + Math.sin(a)*s*.34);
      ctx.lineTo(Math.cos(a)*s*.5, -s*.55 + Math.sin(a)*s*.5); ctx.stroke();
    }
    circ(ctx, 0, -s*.55, s*.32, f.c); eyes(ctx, 0, -s*.6, s*.1, s*.035);
    circ(ctx, -s*.18, -s*.48, s*.06, "#ff8fab"); circ(ctx, s*.18, -s*.48, s*.06, "#ff8fab");
  },
  moon(ctx, f, s) {
    shape(ctx, f.c, c => { c.arc(0, -s*.55, s*.38, .6, 5.7); c.quadraticCurveTo(s*.28, -s*.55, Math.cos(.6)*s*.38, -s*.55 + Math.sin(.6)*s*.38); c.closePath(); });
    circ(ctx, s*.34, -s*.88, s*.07, "#ffd60a"); circ(ctx, s*.44, -s*.5, s*.05, "#ffd60a");
  },
  star(ctx, f, s) {
    shape(ctx, f.c, c => {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI/2 + i * Math.PI/5, r = i % 2 ? s*.2 : s*.46;
        const x = Math.cos(a)*r, y = -s*.55 + Math.sin(a)*r;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath();
    });
    eyes(ctx, 0, -s*.6, s*.08, s*.03);
  },
};

// Harmonious accent paired with each recolour alt, so a recoloured
// hero (e.g. blue pagoda) gets clean cream roofs instead of clashing
// with its original accent.
const ALT_PAIR = {
  "#e63946": "#fff3b0", "#4361ee": "#ffffff", "#06d6a0": "#ffffff",
  "#ff006e": "#fff0f6", "#ffb703": "#8a5a2b", "#8338ec": "#ffc8dd",
  "#00b4d8": "#ffffff",
};

export function drawObject(ctx, fam, x, y, s, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (opts.flip) ctx.scale(-1, 1);
  ctx.__lw = Math.max(2.6, s * .034) * (opts.hero ? 1.2 : 1);
  ctx.__s = s;
  if (opts.water) {
    // ripples + sparkle at the waterline: fish and boats visibly sit
    // IN the sea, with a wake trailing behind the hull/body
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2.4, s * .04);
    for (const [dx, dy, r] of [[-.34, -.04, .14], [0, .015, .2], [.36, -.04, .14]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for (const [dx, dy] of [[-.48, -.1], [.5, -.12], [.18, -.16]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, dy * s, s * .07, s * .022, 0, 0, 7); ctx.fill();
    }
  } else if (!opts.noShadow) {
    // every grounded object gets a layered contact shadow: wide soft
    // halo + darker core right under its base, so nothing floats
    ctx.fillStyle = "rgba(43,45,66,.16)";
    ctx.beginPath(); ctx.ellipse(0, 4, s * .46, s * .09, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(43,45,66,.26)";
    ctx.beginPath(); ctx.ellipse(0, 2, s * .32, s * .06, 0, 0, 7); ctx.fill();
  }
  const f = opts.alt
    ? { ...fam, c: opts.alt, a: ALT_PAIR[opts.alt] || fam.a }
    : fam;
  (DRAW[fam.drawer] || DRAW.tree)(ctx, f, s);
  if (opts.stripe) stripes(ctx, fam.drawer, s, opts.stripe);
  if (opts.hat) {
    tri(ctx, -s*.2, -s*.92, s*.2, -s*.92, 0, -s*1.28, opts.hat);
    circ(ctx, 0, -s*1.28, s*.06, "#ffffff");
  }
  ctx.restore();
}

// Layered bright backdrop inside a panel: saturated gradient sky,
// compact glowing sun, shaded clouds, far + mid silhouette layers per
// world, then textured ground with a wavy horizon, a winding path and
// foreground corner tufts (no flat empty slabs, no straight rules).
// Water worlds get a real blue sea band (y .42h-.685h) so fish and
// boats sit fully in water, with a foamy shoreline where sand begins.
export function drawBackdrop(ctx, world, x, y, w, h, rng) {
  const u = Math.min(1, h / 502); // scale details down for menu cards/stamps
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, shade(world.sky[0], -22));
  sky.addColorStop(.45, world.sky[0]);
  sky.addColorStop(.78, shade(world.sky[0], 34));
  sky.addColorStop(1, world.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // sun with glow + rays, tucked into the top corner so it frames the
  // scene instead of eating play space (shrinks on small cards so its
  // face never crops into a stray dot at the card edge)
  const sx = x + w * (h > 200 ? .905 : .8), sy = y + h * (h > 200 ? .115 : .16), sr = 30 * u + 5;
  const glow = ctx.createRadialGradient(sx, sy, sr * .4, sx, sy, sr * 2.6);
  glow.addColorStop(0, "rgba(255,214,10,.55)"); glow.addColorStop(1, "rgba(255,214,10,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(sx, sy, sr * 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,183,3,.9)"; ctx.lineWidth = Math.max(3, 6 * u); ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + .4;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * sr * 1.18, sy + Math.sin(a) * sr * 1.18);
    ctx.lineTo(sx + Math.cos(a) * sr * 1.58, sy + Math.sin(a) * sr * 1.58); ctx.stroke();
  }
  circ(ctx, sx, sy, sr, "#ffd60a");
  if (h > 200) {
    eyes(ctx, sx, sy - sr * .1, sr * .3, Math.max(2.4, sr * .095));
    ctx.fillStyle = "rgba(255,143,171,.75)";
    ctx.beginPath(); ctx.arc(sx - sr * .52, sy + sr * .28, sr * .16, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + sr * .52, sy + sr * .28, sr * .16, 0, 7); ctx.fill();
  }
  // distant birds: two tiny wing arcs, pure depth cue
  if (h > 200) {
    ctx.strokeStyle = "rgba(38,40,64,.45)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    for (const [bx, by, bs] of [[.3, .2, 11], [.38, .16, 8], [.58, .24, 9]]) {
      ctx.beginPath();
      ctx.arc(x + w*bx - bs, y + h*by, bs, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(x + w*bx + bs, y + h*by, bs, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  // layered clouds: shaded underside first, bright puffs on top —
  // kept high and compact so the sky belongs to the flying objects
  for (const [cx, cy, cs0] of [[.15, .1, 27], [.44, .075, 21], [.68, .14, 24]]) {
    const cs = cs0 * u + 5;
    for (const [dy, col] of [[cs * .22, "rgba(160,190,220,.5)"], [0, "rgba(255,255,255,.96)"]]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + w*cx, y + h*cy + dy, cs, 0, 7);
      ctx.arc(x + w*cx + cs, y + h*cy + dy + 6 * u, cs*.75, 0, 7);
      ctx.arc(x + w*cx - cs, y + h*cy + dy + 7 * u, cs*.7, 0, 7);
      ctx.fill();
    }
  }
  const horizon = y + h * .62;
  ctx.fillStyle = world.hill;
  const B = world.back;
  if (B === "peaks") {
    // far range (pale, high) behind the near range (saturated)
    for (const [lift, col, off] of [[.14, shade(world.hill, 46), .13], [0, world.hill, 0]]) {
      for (let i = 0; i < 4; i++) {
        const bx = x + w * (i * .27 - .05 + off), bw = w * .42, bh = h * (.34 + (i % 2) * .12 + lift);
        tri(ctx, bx, horizon + 6, bx + bw, horizon + 6, bx + bw/2, horizon - bh, col);
        tri(ctx, bx + bw/2 - bw*.13, horizon - bh + bh*.3, bx + bw/2 + bw*.13, horizon - bh + bh*.3, bx + bw/2, horizon - bh, "#ffffff");
      }
    }
    // pine speckle on the near slopes
    ctx.fillStyle = "rgba(20,90,60,.5)";
    for (let i = 0; i < 22; i++) {
      const dx = x + ((i * 149) % Math.max(1, w - 24)) + 12;
      const dy = horizon - 6 - ((i * 53) % Math.max(1, h * .16));
      ctx.beginPath();
      ctx.moveTo(dx - 6 * u - 2, dy); ctx.lineTo(dx + 6 * u + 2, dy); ctx.lineTo(dx, dy - 13 * u - 4);
      ctx.closePath(); ctx.fill();
    }
  } else if (B === "skyline") {
    // far rooftops (pale) behind the near street of houses
    for (const [lift, col, roof] of [[.13, shade(world.hill, 52), shade(world.accent, 46)], [0, world.hill, world.accent]]) {
      let bx = x - 6 - lift * 90;
      while (bx < x + w) {
        const bw = 52 + rng() * 46, bh = h * (.2 + rng() * .26 + lift);
        rect(ctx, bx, horizon - bh, bw, bh + 8, col, 5);
        tri(ctx, bx - 3, horizon - bh, bx + bw + 3, horizon - bh, bx + bw/2, horizon - bh - 26, roof);
        ctx.fillStyle = "rgba(255,255,255,.9)";
        for (let wy = horizon - bh + 16; wy < horizon - 14; wy += 24)
          for (let wx = bx + 9; wx < bx + bw - 12; wx += 20) ctx.fillRect(wx, wy, 10, 12);
        ctx.fillStyle = col;
        bx += bw + 8;
      }
    }
  } else if (B === "waves") {
    // real sea: deep-to-shallow blue gradient band, sparkle + wave
    // crests, foam scallops along the shoreline at the ground edge
    const seaTop = y + h * .42, seaBot = y + h * .685;
    const sea = ctx.createLinearGradient(0, seaTop, 0, seaBot);
    sea.addColorStop(0, "#1fb6e8"); sea.addColorStop(.45, "#0e9fd6"); sea.addColorStop(1, "#63e2f2");
    ctx.fillStyle = sea; ctx.fillRect(x, seaTop, w, seaBot - seaTop);
    // sun glitter path on the water
    ctx.fillStyle = "rgba(255,240,170,.5)";
    for (let i = 0; i < 16; i++) {
      const dy = seaTop + 6 + i * (seaBot - seaTop - 14) / 16;
      const dx = x + w * .88 + Math.sin(i * 2.3) * w * .035;
      ctx.beginPath(); ctx.ellipse(dx, dy, (16 - i * .5) * u + 4, 2.4, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < 34; i++) {
      const dx = x + ((i * 173) % Math.max(1, w - 20)) + 10;
      const dy = seaTop + 8 + ((i * 47) % Math.max(1, seaBot - seaTop - 18));
      ctx.beginPath(); ctx.ellipse(dx, dy, 9 * u + 3, 2.6, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = Math.max(3, 5 * u); ctx.lineCap = "round";
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const wx = x + 30 + i * w/6 + (r % 2) * 26, wy = seaTop + h * .045 + r * h * .062;
      ctx.beginPath(); ctx.arc(wx, wy, 17 * u + 4, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    // distant headland silhouettes on the sea horizon
    ctx.fillStyle = "rgba(21,120,160,.4)";
    ctx.beginPath();
    ctx.moveTo(x, seaTop + 2);
    ctx.quadraticCurveTo(x + w * .14, seaTop - h * .05, x + w * .3, seaTop + 2);
    ctx.quadraticCurveTo(x + w * .72, seaTop - h * .04, x + w * .88, seaTop + 2);
    ctx.lineTo(x + w, seaTop + 2); ctx.closePath(); ctx.fill();
  } else if (B === "forest") {
    // far treeline (pale) behind the near dark pines
    for (const [lift, col, sc] of [[.12, shade(world.hill, 58), .8], [0, world.hill, 1]]) {
      for (let i = 0; i < 9; i++) {
        const tx = x + w * (i / 8) + (rng() - .5) * 22 + lift * 120, th = h * (.3 + rng() * .16 + lift);
        tri(ctx, tx - 34 * sc, horizon + 8, tx + 34 * sc, horizon + 8, tx, horizon - th, col);
        tri(ctx, tx - 25 * sc, horizon - th*.42, tx + 25 * sc, horizon - th*.42, tx, horizon - th*1.14, col);
      }
    }
  } else if (B === "arches") {
    for (const [lift, col, lw] of [[.1, shade(world.hill, 54), 22], [0, world.hill, 30]]) {
      for (let i = 0; i < 3; i++) {
        const ax = x + w * (.2 + i * .3 + lift * .5), aw = w * .24, ah = h * (.3 + (i % 2) * .1 + lift);
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(ax, horizon + 4, aw/2, Math.PI, 0); ctx.stroke();
        if (!lift) {
          ctx.strokeStyle = world.accent; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(ax, horizon + 4, aw/2 + 18, Math.PI, 0); ctx.stroke();
        }
      }
    }
  } else if (B === "clouds") {
    for (const [lift, alpha] of [[.16, .55], [0, .95]]) {
      for (let i = 0; i < 7; i++) {
        const cx = x + w * (i / 6) + lift * 140, cy = horizon - h * (.06 + (i % 3) * .07 + lift);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath(); ctx.arc(cx, cy, 42, 0, 7); ctx.arc(cx + 40, cy + 8, 32, 0, 7); ctx.arc(cx - 40, cy + 9, 30, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(190,170,240,${alpha * .45})`;
        ctx.beginPath(); ctx.ellipse(cx, cy + 26, 52, 13, 0, 0, 7); ctx.fill();
      }
    }
  } else { // hills / dunes: three rolling layers, far ones paler
    for (const [lift, col] of [[.2, shade(world.hill, 66)], [.1, shade(world.hill, 36)], [0, world.hill]]) {
      ctx.beginPath(); ctx.moveTo(x, horizon + 10);
      for (let i = 0; i <= 4; i++)
        ctx.quadraticCurveTo(x + w*(i/4 + .06), horizon - h*(.16 + lift + (i % 2) * .13), x + w*((i + 1)/4), horizon + 6 - lift * h * .4);
      ctx.lineTo(x + w, horizon + 14); ctx.lineTo(x, horizon + 14); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
    }
    if (B === "dunes") { // wind ripples on the sand hills
      ctx.strokeStyle = "rgba(160,90,20,.35)"; ctx.lineWidth = Math.max(2, 3.4 * u); ctx.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const ry = horizon - h * (.05 + i * .045);
        ctx.beginPath();
        ctx.moveTo(x + w * (.06 + (i % 2) * .12), ry);
        ctx.quadraticCurveTo(x + w * .5, ry - h * .035, x + w * (.94 - (i % 2) * .1), ry);
        ctx.stroke();
      }
    }
  }
  // ground: wavy natural horizon edge (foam line on water worlds,
  // soft shaded lip elsewhere), gradient fill, speckled texture with
  // tiny tufts/pebbles so the foreground never reads as a flat slab
  const gy = y + h * .66;
  const waveAmp = Math.max(2.5, h * .012);
  ctx.beginPath();
  ctx.moveTo(x, gy + waveAmp);
  for (let i = 0; i < 6; i++)
    ctx.quadraticCurveTo(
      x + w * (i / 6 + 1 / 12), gy - waveAmp * (i % 2 ? .4 : 1.4),
      x + w * ((i + 1) / 6), gy + waveAmp * .6);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
  const gg = ctx.createLinearGradient(0, gy, 0, y + h);
  gg.addColorStop(0, shade(world.ground, 20));
  gg.addColorStop(.55, world.ground);
  gg.addColorStop(1, shade(world.ground, -38));
  ctx.fillStyle = gg; ctx.fill();
  ctx.save();
  ctx.clip();
  // soft mown stripes / sand bands for depth
  ctx.fillStyle = "rgba(255,255,255,.15)";
  for (let i = 0; i < 4; i++) ctx.fillRect(x, gy + (y + h - gy) * (i / 4), w, (y + h - gy) / 8);
  // winding path from the foreground to the hero plinth: instant depth
  ctx.beginPath();
  ctx.moveTo(x + w * .415, y + h);
  ctx.quadraticCurveTo(x + w * .47, gy + (y + h - gy) * .45, x + w * .475, gy + 4);
  ctx.lineTo(x + w * .525, gy + 4);
  ctx.quadraticCurveTo(x + w * .55, gy + (y + h - gy) * .45, x + w * .6, y + h);
  ctx.closePath();
  ctx.fillStyle = B === "waves" ? "rgba(255,255,255,.34)" : "rgba(255,248,225,.42)";
  ctx.fill();
  ctx.strokeStyle = "rgba(140,95,35,.3)"; ctx.lineWidth = Math.max(2, 3 * u);
  ctx.stroke();
  // stepping stones along the path
  ctx.fillStyle = "rgba(160,150,140,.55)";
  for (let i = 0; i < 4; i++) {
    const t = .18 + i * .24;
    ctx.beginPath();
    ctx.ellipse(x + w * (.5 + Math.sin(t * 5) * .012), gy + (y + h - gy) * t,
      w * (.018 + t * .03), (y + h - gy) * .045, 0, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 84; i++) {
    const dx = x + ((i * 137) % Math.max(1, w - 16)) + 8;
    const dy = gy + 8 + ((i * 61) % Math.max(1, h * .31));
    ctx.fillStyle = i % 5 === 0 ? world.accent + "66"
      : i % 3 ? "rgba(255,255,255,.5)" : "rgba(120,80,20,.22)";
    ctx.beginPath(); ctx.arc(dx, dy, (3.2 + (i % 3)) * u + 1, 0, 7); ctx.fill();
  }
  // grass tufts (land) / shells (beach): three little strokes each
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const dx = x + ((i * 211) % Math.max(1, w - 24)) + 12;
    const dy = gy + 16 + ((i * 83) % Math.max(1, h * .28));
    const th = (9 + (i % 3) * 3) * u + 3;
    ctx.strokeStyle = B === "waves" ? "rgba(230,140,90,.65)" : "rgba(30,130,60,.55)";
    ctx.lineWidth = Math.max(2, 2.6 * u);
    for (const lean of [-.45, 0, .45]) {
      ctx.beginPath(); ctx.moveTo(dx, dy);
      ctx.quadraticCurveTo(dx + lean * th * .6, dy - th * .6, dx + lean * th, dy - th);
      ctx.stroke();
    }
  }
  ctx.restore();
  // horizon lip: foam scallops on water worlds, shaded edge elsewhere
  ctx.strokeStyle = B === "waves" ? "rgba(255,255,255,.95)" : "rgba(90,60,20,.28)";
  ctx.lineWidth = Math.max(3, 5 * u); ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const cx0 = x + w * (i / 12), cx1 = x + w * ((i + 1) / 12);
    ctx.moveTo(cx0, gy + waveAmp * .8);
    ctx.quadraticCurveTo((cx0 + cx1) / 2, gy - waveAmp * 1.5, cx1, gy + waveAmp * .8);
  }
  ctx.stroke();
  // foreground framing: flower/grass clusters hugging the bottom
  // corners (clear of the front-row objects) for near-layer depth
  if (h > 200) {
    for (const side of [0, 1]) {
      const bx = side ? x + w - 14 : x + 14, dir = side ? -1 : 1;
      for (let i = 0; i < 7; i++) {
        const dx = bx + dir * i * 11, dy = y + h - 4 - (i % 3) * 7;
        ctx.strokeStyle = B === "waves" ? "rgba(220,130,80,.8)" : "rgba(24,120,55,.75)";
        ctx.lineWidth = 3.4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(dx, dy + 8);
        ctx.quadraticCurveTo(dx + dir * 5, dy - 14, dx + dir * 11, dy - 24 - (i % 2) * 8);
        ctx.stroke();
        if (i % 2 === 0) circ(ctx, dx + dir * 12, dy - 27 - (i % 2) * 8, 5.5,
          [world.accent, "#ffd60a", "#ffffff"][i % 3]);
      }
    }
  }
}

// Golden hero plinth: the landmark stands on a glowing dais. Kept
// narrower than the front row's inner objects so nothing overlaps it.
// Water heroes (ships) float on a little lagoon inside the dais.
export function drawPlinth(ctx, x, y, s, water = false) {
  const g = ctx.createRadialGradient(x, y - s*.42, 10, x, y - s*.42, s*.92);
  g.addColorStop(0, "rgba(255,214,10,.45)"); g.addColorStop(1, "rgba(255,214,10,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - s*.42, s*.92, 0, 7); ctx.fill();
  ell(ctx, x, y + 5, s*.375, s*.095, "#f59e0b");
  ell(ctx, x, y, s*.325, s*.078, "#ffd60a");
  if (water) {
    ell(ctx, x, y - 1, s*.28, s*.062, "#19b6dd");
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (const dx of [-.18, .02, .2]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + 1, s * .045, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
  }
  // gems around the rim
  const gemCols = ["#ef476f", "#06d6a0", "#4361ee", "#ff8fab", "#06d6a0", "#ef476f"];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (1.08 + i / 6 * .84);
    ctx.fillStyle = gemCols[i];
    ctx.beginPath();
    ctx.arc(x + Math.cos(a)*s*.35, y + 3 + Math.sin(a)*s*.082, Math.max(3, s*.02), 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath();
    ctx.arc(x + Math.cos(a)*s*.35 - 1.5, y + 1.5 + Math.sin(a)*s*.082, Math.max(1.2, s*.007), 0, 7);
    ctx.fill();
  }
}
