// Parametric object art: one bold, readable drawer per shape family.
// Origin is ground-centre; s is the object's height in pixels.
const OUT = "rgba(43,45,66,.55)";
function shape(ctx, fill, path) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = Math.max(2, ctx.__lw || 3); ctx.strokeStyle = OUT; ctx.stroke();
}
const circ = (ctx, x, y, r, fill) => shape(ctx, fill, c => c.arc(x, y, r, 0, 7));
const ell = (ctx, x, y, rx, ry, fill) => shape(ctx, fill, c => c.ellipse(x, y, rx, ry, 0, 0, 7));
const rect = (ctx, x, y, w, h, fill, r = 4) => shape(ctx, fill, c => c.roundRect(x, y, w, h, r));
const tri = (ctx, x1, y1, x2, y2, x3, y3, fill) => shape(ctx, fill, c => { c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); });
function stripes(ctx, x, y, w, h, color) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = color;
  for (let i = -2; i < 6; i++) { ctx.save(); ctx.translate(x + i * w / 3, y); ctx.rotate(.5); ctx.fillRect(0, -h, w / 6, h * 3); ctx.restore(); }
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
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.09; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s*.1, -s*.5, s*.22, -s*.78); ctx.stroke();
    ctx.strokeStyle = f.c; ctx.lineWidth = s*.07;
    for (const a of [-2.6, -2.0, -1.35, -.7, -.15]) {
      ctx.beginPath(); ctx.moveTo(s*.22, -s*.78);
      ctx.quadraticCurveTo(s*.22 + Math.cos(a)*s*.34, -s*.78 + Math.sin(a)*s*.3 - s*.12, s*.22 + Math.cos(a)*s*.48, -s*.78 + Math.sin(a)*s*.34 + s*.1);
      ctx.stroke();
    }
    circ(ctx, s*.16, -s*.72, s*.06, "#8a5a2b"); circ(ctx, s*.3, -s*.7, s*.06, "#8a5a2b");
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
    shape(ctx, f.c, c => { c.moveTo(-s*.42, 0); c.lineTo(-s*.3, -s*.5); c.lineTo(0, -s*.72); c.lineTo(s*.34, -s*.48); c.lineTo(s*.44, 0); c.closePath(); });
    shape(ctx, f.a, c => { c.moveTo(-s*.3, -s*.5); c.lineTo(0, -s*.72); c.lineTo(s*.1, -s*.34); c.lineTo(-s*.12, -s*.2); c.closePath(); });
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
    ctx.fillStyle = "rgba(255,214,10,.38)";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s*.08, -s*.92); ctx.lineTo(dir * s*.64, -s*1.08); ctx.lineTo(dir * s*.64, -s*.72);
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
    shape(ctx, f.c, c => { c.moveTo(-s*.46, -s*.22); c.lineTo(s*.46, -s*.22); c.lineTo(s*.32, 0); c.lineTo(-s*.32, 0); c.closePath(); });
    rect(ctx, -s*.03, -s*.95, s*.06, s*.75, "#8a5a2b", 3);
    tri(ctx, s*.04, -s*.92, s*.04, -s*.3, s*.42, -s*.3, f.a);
    tri(ctx, -s*.04, -s*.82, -s*.04, -s*.3, -s*.34, -s*.3, f.a === "#111111" ? "#ffffff" : "#ffffff");
    tri(ctx, 0, -s*.95, s*.2, -s*.88, 0, -s*.8, "#e63946");
  },
  balloon(ctx, f, s) {
    circ(ctx, 0, -s*.68, s*.4, f.c);
    ctx.save(); ctx.beginPath(); ctx.arc(0, -s*.68, s*.4, 0, 7); ctx.clip();
    ctx.fillStyle = f.a; ctx.fillRect(-s*.13, -s*1.1, s*.26, s*.85); ctx.restore();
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
    ell(ctx, 0, -s*.42, s*.3, s*.36, f.c);
    ell(ctx, 0, -s*.34, s*.19, s*.24, f.a === "#264653" ? "#ffffff" : "#ffffff");
    circ(ctx, 0, -s*.82, s*.21, f.c);
    tri(ctx, -s*.07, -s*.8, s*.07, -s*.8, 0, -s*.68, "#ffb703");
    eyes(ctx, 0, -s*.86, s*.08, s*.032);
    ell(ctx, -s*.32, -s*.48, s*.11, s*.22, f.c); ell(ctx, s*.32, -s*.48, s*.11, s*.22, f.c);
    ctx.strokeStyle = "#fb8500"; ctx.lineWidth = s*.045; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s*.1, -s*.08); ctx.lineTo(-s*.1, 0); ctx.moveTo(s*.1, -s*.08); ctx.lineTo(s*.1, 0); ctx.stroke();
  },
  fish(ctx, f, s) {
    ell(ctx, -s*.05, -s*.45, s*.42, s*.26, f.c);
    tri(ctx, s*.3, -s*.45, s*.58, -s*.72, s*.58, -s*.18, f.a);
    tri(ctx, -s*.05, -s*.68, s*.14, -s*.68, s*.02, -s*.86, f.a);
    circ(ctx, -s*.28, -s*.52, s*.055, "#22223b");
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.05;
    ctx.beginPath(); ctx.arc(s*.05, -s*.45, s*.16, -1.1, 1.1); ctx.stroke();
    circ(ctx, -s*.42, -s*.78, s*.05, "#caf0f8"); circ(ctx, -s*.34, -s*.92, s*.035, "#caf0f8");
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
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s*1.05); ctx.lineTo(0, -s*.88); ctx.stroke();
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
    shape(ctx, f.c, c => { c.moveTo(-s*.55, 0); c.quadraticCurveTo(0, -s*.62, s*.55, 0); c.lineTo(s*.55, -s*.16); c.quadraticCurveTo(0, -s*.78, -s*.55, -s*.16); c.closePath(); });
    ctx.strokeStyle = f.a; ctx.lineWidth = s*.05;
    ctx.beginPath(); ctx.moveTo(-s*.55, -s*.2); ctx.quadraticCurveTo(0, -s*.82, s*.55, -s*.2); ctx.stroke();
    for (const dx of [-.36, -.18, 0, .18, .36]) rect(ctx, dx*s - s*.025, -s*(.52 - Math.abs(dx)*.5), s*.05, s*.3, f.a, 2);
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

export function drawObject(ctx, fam, x, y, s, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (opts.flip) ctx.scale(-1, 1);
  ctx.__lw = Math.max(2.4, s * .028);
  // soft ground shadow (not for sky objects)
  if (!opts.noShadow) {
    ctx.fillStyle = "rgba(43,45,66,.16)";
    ctx.beginPath(); ctx.ellipse(0, 2, s * .34, s * .07, 0, 0, 7); ctx.fill();
  }
  const f = opts.alt ? { ...fam, c: opts.alt, a: fam.a } : fam;
  (DRAW[fam.drawer] || DRAW.tree)(ctx, f, s);
  if (opts.stripe) stripes(ctx, -s*.42, -s*.95, s*.84, s*.95, opts.stripe);
  if (opts.hat) {
    tri(ctx, -s*.2, -s*.92, s*.2, -s*.92, 0, -s*1.28, opts.hat);
    circ(ctx, 0, -s*1.28, s*.06, "#ffffff");
  }
  ctx.restore();
}

// Layered bright backdrop inside a panel: sky, sun, far layer, ground.
export function drawBackdrop(ctx, world, x, y, w, h, rng) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, world.sky[0]); sky.addColorStop(1, world.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // sun with rays, top corner
  const sx = x + w * .86, sy = y + h * .16;
  ctx.strokeStyle = "rgba(255,183,3,.85)"; ctx.lineWidth = 6; ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + .4;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 44, sy + Math.sin(a) * 44);
    ctx.lineTo(sx + Math.cos(a) * 60, sy + Math.sin(a) * 60); ctx.stroke();
  }
  circ(ctx, sx, sy, 38, "#ffd60a");
  eyes(ctx, sx, sy - 4, 11, 3.6);
  // clouds
  for (const [cx, cy, cs] of [[.16, .14, 34], [.45, .1, 26], [.66, .2, 30]]) {
    ctx.fillStyle = "rgba(255,255,255,.95)";
    ctx.beginPath();
    ctx.arc(x + w*cx, y + h*cy, cs, 0, 7);
    ctx.arc(x + w*cx + cs, y + h*cy + 6, cs*.75, 0, 7);
    ctx.arc(x + w*cx - cs, y + h*cy + 7, cs*.7, 0, 7);
    ctx.fill();
  }
  const horizon = y + h * .62;
  ctx.fillStyle = world.hill;
  const B = world.back;
  if (B === "peaks") {
    for (let i = 0; i < 4; i++) {
      const bx = x + w * (i * .27 - .05), bw = w * .42, bh = h * (.34 + (i % 2) * .12);
      tri(ctx, bx, horizon + 6, bx + bw, horizon + 6, bx + bw/2, horizon - bh, world.hill);
      tri(ctx, bx + bw/2 - bw*.13, horizon - bh + bh*.3, bx + bw/2 + bw*.13, horizon - bh + bh*.3, bx + bw/2, horizon - bh, "#ffffff");
    }
  } else if (B === "skyline") {
    let bx = x - 6;
    while (bx < x + w) {
      const bw = 52 + rng() * 46, bh = h * (.2 + rng() * .26);
      rect(ctx, bx, horizon - bh, bw, bh + 8, world.hill, 5);
      tri(ctx, bx - 3, horizon - bh, bx + bw + 3, horizon - bh, bx + bw/2, horizon - bh - 26, world.accent);
      ctx.fillStyle = "rgba(255,255,255,.9)";
      for (let wy = horizon - bh + 16; wy < horizon - 14; wy += 24)
        for (let wx = bx + 9; wx < bx + bw - 12; wx += 20) ctx.fillRect(wx, wy, 10, 12);
      ctx.fillStyle = world.hill;
      bx += bw + 8;
    }
  } else if (B === "waves") {
    ctx.fillStyle = world.hill; ctx.fillRect(x, horizon - h*.16, w, h*.2);
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const wx = x + 30 + i * w/6 + (r % 2) * 26, wy = horizon - h*.12 + r * 26;
      ctx.beginPath(); ctx.arc(wx, wy, 17, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  } else if (B === "forest") {
    for (let i = 0; i < 9; i++) {
      const tx = x + w * (i / 8) + (rng() - .5) * 22, th = h * (.3 + rng() * .16);
      tri(ctx, tx - 34, horizon + 8, tx + 34, horizon + 8, tx, horizon - th, world.hill);
      tri(ctx, tx - 25, horizon - th*.42, tx + 25, horizon - th*.42, tx, horizon - th*1.14, world.hill);
    }
  } else if (B === "arches") {
    for (let i = 0; i < 3; i++) {
      const ax = x + w * (.2 + i * .3), aw = w * .24, ah = h * (.3 + (i % 2) * .1);
      ctx.strokeStyle = world.hill; ctx.lineWidth = 30;
      ctx.beginPath(); ctx.arc(ax, horizon + 4, aw/2, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = world.accent; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ax, horizon + 4, aw/2 + 18, Math.PI, 0); ctx.stroke();
    }
  } else if (B === "clouds") {
    for (let i = 0; i < 7; i++) {
      const cx = x + w * (i / 6), cy = horizon - h * (.06 + (i % 3) * .07);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, 7); ctx.arc(cx + 40, cy + 8, 32, 0, 7); ctx.arc(cx - 40, cy + 9, 30, 0, 7); ctx.fill();
    }
  } else { // hills / dunes
    ctx.beginPath(); ctx.moveTo(x, horizon + 10);
    for (let i = 0; i <= 4; i++)
      ctx.quadraticCurveTo(x + w*(i/4 + .06), horizon - h*(.16 + (i % 2) * .13), x + w*((i + 1)/4), horizon + 6);
    ctx.lineTo(x + w, horizon + 14); ctx.lineTo(x, horizon + 14); ctx.closePath();
    ctx.fillStyle = world.hill; ctx.fill();
  }
  // ground band with dotted pattern
  const gy = y + h * .66;
  ctx.fillStyle = world.ground; ctx.fillRect(x, gy, w, y + h - gy);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  for (let i = 0; i < 46; i++) {
    const dx = x + ((i * 137) % Math.max(1, w - 16)) + 8;
    const dy = gy + 12 + ((i * 61) % Math.max(1, h * .3));
    ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, 7); ctx.fill();
  }
  ctx.fillStyle = world.accent; ctx.fillRect(x, gy, w, 6);
}

// Golden hero plinth: the landmark stands on a glowing dais.
export function drawPlinth(ctx, x, y, s) {
  const g = ctx.createRadialGradient(x, y - s*.4, 10, x, y - s*.4, s*.95);
  g.addColorStop(0, "rgba(255,214,10,.5)"); g.addColorStop(1, "rgba(255,214,10,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - s*.4, s*.95, 0, 7); ctx.fill();
  ell(ctx, x, y + 4, s*.52, s*.13, "#ffb703");
  ell(ctx, x, y - 2, s*.44, s*.105, "#ffd60a");
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + i / 6 * Math.PI;
    ctx.beginPath(); ctx.arc(x + Math.cos(a)*s*.5, y + Math.sin(a)*s*.11, 4, 0, 7); ctx.fill();
  }
}
