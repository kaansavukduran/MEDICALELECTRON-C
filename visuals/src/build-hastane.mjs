// Şekil 0 · Sanal hastane: kaidesi üstünde bir mimari maket. Dokuz oda, her odada kendi cihazları.
// Çalıştır: node visuals/src/build-hastane.mjs            (koyu tema)
//           node visuals/src/build-hastane.mjs --light    (açık tema)
// Birim: yaklaşık 1 px. x ve y zemin, z yukarı. Oda planı 130 x 100. Maket ölçeksizdir (ÖNERİ: şematik).
// Site bu modülün hastaneFigure() fonksiyonunu kullanır.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { ROOMS, MODULES } from "./hastane.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

export const WIDTH = 900;
export const HEIGHT = 560;
const RW = 130;
const RD = 100;
const X0 = -195;
const Y0 = -150;
const WALL_T = 3;
const WALL_H = 30;
const PART_H = 11;
const PLINTH = { x: X0 - 16, y: Y0 - 16, w: RW * 3 + 32, d: RD * 3 + 32, r: 6 };
const PLINTH_H = 10;
const FOOT_H = 5;

const P = k.fitProjection(
  [...k.boxCorners(PLINTH, -PLINTH_H - FOOT_H, 0), [X0, Y0, WALL_H + 8], [X0 + 3 * RW, Y0, WALL_H], [X0, Y0 + 3 * RD, WALL_H]],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 45 },
);

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
const byDepth = (pts) => [...pts].sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]));
const quad = (pts) => k.pathOf(pts.map(at), true);

// ---------- Parça tarifleri (dünya koordinatı) ----------
const box = (plan, z, h, tone = "mid", steps = 3, bevel = 0.4) => S(k.slabOf(plan, z, h, P, steps, bevel), { tone });
const post = (x, y, r, z, h, tone = "mid", steps = 16) => S(k.cylinder(x, y, r, z, h, P, steps), { tone, crease: "none" });

function legs(plan, z, h, r = 1.1, inset = 2.2) {
  return byDepth(k.corners(plan, inset)).map(([x, y]) => post(x, y, r, z, h, "mid", 12)).join("");
}
function casters(plan, inset = 2.5) {
  return byDepth(k.corners(plan, inset)).map(([x, y]) => post(x, y, 1.6, 0, 2.2, "lo", 14)).join("");
}
// Bir yüzeye çizilen dikdörtgen (ekran, çekmece, kapak). face: "x" (+x yüzü) veya "y" (+y yüzü).
function panel(face, c, a0, a1, z0, z1, tone = "lo") {
  const pts = face === "x"
    ? [[c, a0, z0], [c, a1, z0], [c, a1, z1], [c, a0, z1]]
    : [[a0, c, z0], [a1, c, z0], [a1, c, z1], [a0, c, z1]];
  return L(quad(pts), { tone });
}
function table(plan, h, tone = "mid") {
  return legs(plan, 0, h - 2) + box(plan, h - 2, 2, tone, 3, 0.4);
}
function chair(x, y) {
  return post(x, y, 3.2, 0, 0.8, "lo", 16) + post(x, y, 0.8, 0.8, 6, "mid", 10) +
    box({ x: x - 4, y: y - 4, w: 8, d: 8, r: 1.5 }, 6.8, 1.6, "mid", 3) +
    box({ x: x - 4.6, y: y - 4, w: 1.4, d: 8, r: 0.5 }, 8.4, 6, "mid", 2, 0.2);
}
// Hasta yatağı: tekerlekli şase, şilte, yastık, yan korkuluk. Uzun kenar y yönünde.
function bed(x, y, w = 20, d = 40) {
  const plan = { x, y, w, d, r: 1.5 };
  return casters(plan) + box({ ...plan }, 2.2, 3, "mid", 3) +
    box({ x: x - 0.5, y: y - 1.5, w: w + 1, d: 2, r: 0.6 }, 2.2, 12, "mid", 2) +
    box(k.insetPlan(plan, 1), 5.2, 3.4, "hi", 4, 0.6) +
    box({ x: x + 3, y: y + 2, w: w - 6, d: 7, r: 2.5 }, 8.6, 2, "hi", 4) +
    box({ x: x + w - 0.4, y: y + 10, w: 1.2, d: 18, r: 0.5 }, 8.6, 4, "mid", 2) +
    box({ x: x - 0.5, y: y + d - 1, w: w + 1, d: 2, r: 0.6 }, 2.2, 9, "mid", 2);
}
// Cihaz arabası: tekerlek, gövde, çekmece çizgileri, tutamak.
function cart(plan, h, drawers = 3) {
  const top = 2.2 + h;
  const out = [casters(plan), box(plan, 2.2, h, "mid", 3, 0.5)];
  const fx = plan.x + plan.w;
  for (let i = 1; i < drawers; i++) {
    const z = 2.2 + (h * i) / drawers;
    out.push(L(k.segment([fx, plan.y, z], [fx, plan.y + plan.d, z], P), { tone: "lo" }));
  }
  for (let i = 0; i < drawers; i++) {
    const z = 2.2 + (h * (i + 0.5)) / drawers;
    out.push(D([at([fx, plan.y + plan.d / 2, z])], { size: 0.55, tone: "mid" }));
  }
  out.push(box({ x: plan.x - 1, y: plan.y - 1, w: plan.w + 2, d: plan.d + 2, r: 1 }, top, 1.2, "mid", 3, 0.3));
  return out.join("");
}
// Ayaklı monitör: taban, direk, ekran kutusu, ekran camı (+x yüzü).
function monitorPole(x, y, h = 34, sw = 12, sh = 9) {
  return post(x, y, 4, 0, 1, "lo", 20) + post(x, y, 0.9, 1, h - 1, "mid", 10) +
    box({ x: x - 2, y: y - sw / 2, w: 4, d: sw, r: 0.8 }, h, sh, "mid", 3, 0.4) +
    panel("x", x + 2, y - sw / 2 + 1.2, y + sw / 2 - 1.2, h + 1.2, h + sh - 1.2, "lo") +
    L(k.segment([x + 2, y - sw / 2 + 2, h + sh * 0.45], [x + 2, y + sw / 2 - 2, h + sh * 0.45], P), { tone: "mid" });
}
// Yuvarlak halka cihazı (BT, MRI, PET): kaide, halka gövde, delikten geçen masa. Eksen y yönünde.
function gantry(cx, cy, { rIn, rOut, len, cz, tableLen, tableW = 10 }) {
  const F = G.frameAlong([cx, cy, cz], [0, 1, 0]);
  const base = { x: cx - rOut * 0.8, y: cy - len / 2, w: rOut * 1.6, d: len, r: 2 };
  const tz = cz - rIn * 0.35;
  const back = { x: cx - tableW / 2, y: cy - tableLen * 0.25, w: tableW, d: tableLen * 0.25 + len / 2, r: 1 };
  const front = { x: cx - tableW / 2, y: cy + len / 2, w: tableW, d: tableLen * 0.75, r: 1 };
  const out = [];
  out.push(box(base, 0, cz - rOut + 4, "mid", 3, 0.5));
  out.push(box({ x: cx - tableW / 2 + 1, y: back.y, w: tableW - 2, d: 3, r: 0.8 }, 0, tz - 1.5, "mid", 2));
  out.push(box(back, tz - 1.5, 1.5, "mid", 3));
  out.push(S(G.ringBand(-len / 2, len / 2, rIn, rOut, F, P), { tone: "hi" }));
  out.push(L(G.circleOf(F, len / 2, rOut - 2.5, P), { tone: "faint" }));
  out.push(L(G.circleOf(F, len / 2, rIn + 2, P), { tone: "faint" }));
  out.push(box({ x: cx - tableW / 2 + 1.5, y: front.y + front.d - 12, w: tableW - 3, d: 8, r: 1.5 }, 0, tz - 1.5, "mid", 3));
  out.push(box(front, tz - 1.5, 1.5, "mid", 3, 0.3));
  out.push(box({ x: cx - tableW / 2 + 1, y: front.y + 1, w: tableW - 2, d: front.d - 2, r: 1 }, tz, 1.4, "hi", 3, 0.3));
  return out.join("");
}

// ---------- Odaların içi (oda yerel koordinatı: 0..RW, 0..RD) ----------
const FURNISH = {
  goruntuleme(o) {
    return [
      [o(34, 46), gantry(o(34, 0)[0], o(0, 40)[1], { rIn: 13, rOut: 27, len: 34, cz: 29, tableLen: 66, tableW: 11 })],
      [o(92, 40), gantry(o(92, 0)[0], o(0, 34)[1], { rIn: 10, rOut: 19, len: 11, cz: 21, tableLen: 56, tableW: 9 })],
      [o(108, 82), cart({ ...o2(o, 102, 76), w: 12, d: 10, r: 1 }, 12, 2) + monitorPole(o(112, 0)[0], o(0, 81)[1], 16, 8, 6)],
    ];
  },
  nukleer(o) {
    const [gx, gy] = o(40, 30);
    const frame = [
      box({ x: gx - 14, y: gy - 3, w: 6, d: 26, r: 1 }, 0, 4, "mid"),
      post(gx - 11, gy + 2, 2, 4, 34, "mid", 14),
      post(gx - 11, gy + 18, 2, 4, 34, "mid", 14),
      box({ x: gx - 13, y: gy - 1, w: 4, d: 22, r: 1 }, 38, 4, "mid"),
      box({ x: gx - 9, y: gy + 1, w: 18, d: 18, r: 1.5 }, 26, 7, "hi", 3, 0.5),
      L(quad([[gx - 7, gy + 3, 26], [gx + 7, gy + 3, 26], [gx + 7, gy + 17, 26], [gx - 7, gy + 17, 26]]), { tone: "faint" }),
    ].join("");
    return [
      [o(38, 40), frame],
      [o(44, 52), table({ x: gx - 6, y: gy + 22, w: 12, d: 38, r: 1 }, 13, "hi")],
      [o(98, 44), gantry(o(98, 0)[0], o(0, 34)[1], { rIn: 9, rOut: 18, len: 10, cz: 20, tableLen: 52, tableW: 9 })],
    ];
  },
  ameliyathane(o) {
    const [lx, ly] = o(62, 44);
    const lamp = [
      post(lx, ly, 5, 0, 1, "lo", 20),
      post(lx, ly, 1.2, 1, 46, "mid", 12),
      box({ x: lx - 1.2, y: ly - 1.2, w: 2.4, d: 20, r: 0.8 }, 46, 2.4, "mid", 2),
      post(lx, ly + 19, 0.8, 40, 6, "mid", 10),
      S(k.cylinder(lx, ly + 19, 9, 37, 3.4, P, 40, 0.6), { tone: "hi" }),
      L(k.ring(lx, ly + 19, 6, 40.4, P, 32), { tone: "faint" }),
    ].join("");
    const [tx, ty] = o(56, 50);
    const orTable = post(tx + 6, ty + 18, 6, 0, 1.4, "lo", 20) + post(tx + 6, ty + 18, 2.6, 1.4, 11, "mid", 14) +
      box({ x: tx, y: ty, w: 13, d: 36, r: 1.2 }, 12.4, 2, "mid", 3) + box({ x: tx + 0.8, y: ty + 0.8, w: 11.4, d: 34.4, r: 1 }, 14.4, 2, "hi", 3, 0.4);
    const [ax, ay] = o(18, 22);
    const anesthesia = cart({ x: ax, y: ay, w: 16, d: 20, r: 1.2 }, 22, 3) +
      monitorPole(ax + 8, ay + 10, 25.4, 12, 9) +
      post(ax + 18, ay + 4, 1.6, 12, 10, "hi", 12) + post(ax + 18, ay + 9, 1.6, 12, 10, "hi", 12);
    const [cx, cy] = o(106, 70);
    const cautery = cart({ x: cx, y: cy, w: 12, d: 12, r: 1 }, 10, 2) + box({ x: cx + 2, y: cy + 2, w: 8, d: 8, r: 1 }, 13.4, 4, "mid", 3);
    return [[o(20, 30), anesthesia], [o(62, 66), orTable], [o(62, 64), lamp], [o(110, 76), cautery]];
  },
  laboratuvar(o) {
    const [bx, by] = o(6, 8);
    const bench = { x: bx, y: by, w: 18, d: 84, r: 1 };
    const out = [table(bench, 14)];
    const [cx, cy] = [bx + 9, by + 16];
    out.push(S(k.cylinder(cx, cy, 6, 14, 5, P, 32, 0.4), { tone: "mid" }), S(k.cylinder(cx, cy, 5, 19, 1.4, P, 32, 0.3), { tone: "hi" }));
    out.push(L(k.sideArc(cx, cy, 6, 16.5, P, 24), { tone: "faint" }));
    const inc = { x: bx + 2, y: by + 34, w: 14, d: 16, r: 1 };
    out.push(box(inc, 14, 14, "mid", 3, 0.5), panel("x", inc.x + inc.w, inc.y + 1.5, inc.y + inc.d - 1.5, 15.5, 26.5, "lo"));
    out.push(D([at([inc.x + inc.w, inc.y + inc.d - 3, 21])], { size: 0.6, tone: "mid" }));
    out.push(post(bx + 7, by + 62, 2, 14, 6, "hi", 12), post(bx + 12, by + 64, 1.6, 14, 4.5, "hi", 12), post(bx + 8, by + 70, 1.6, 14, 5, "hi", 12));
    const [ax, ay] = o(70, 26);
    const autoclave = box({ x: ax - 12, y: ay - 10, w: 24, d: 22, r: 2 }, 0, 4, "lo") +
      box({ x: ax - 11, y: ay - 9, w: 22, d: 20, r: 3 }, 4, 22, "mid", 4, 0.6) +
      S(G.disc(11, 13, 8, G.frameAlong([ax, ay, 15], [1, 0, 0]), P), { tone: "hi" }) +
      L(G.circleOf(G.frameAlong([ax, ay, 15], [1, 0, 0]), 13, 5.5, P), { tone: "lo" });
    return [[o(15, 50), out.join("")], [o(70, 26), autoclave], [o(76, 70), chair(o(76, 0)[0], o(0, 70)[1])]];
  },
  "yogun-bakim"(o) {
    const [bx, by] = o(48, 28);
    return [
      [o(28, 30), monitorPole(o(28, 0)[0], o(0, 30)[1], 30, 14, 10)],
      [o(30, 62), cart({ ...o2(o, 22, 58), w: 14, d: 18, r: 1.2 }, 16, 2) + box({ ...o2(o, 24, 60), w: 10, d: 14, r: 1.5 }, 19.4, 9, "hi", 3, 0.5)],
      [o(58, 48), bed(bx, by, 20, 42)],
      [o(86, 36), post(o(86, 0)[0], o(0, 36)[1], 4, 0, 1, "lo", 20) + post(o(86, 0)[0], o(0, 36)[1], 0.7, 1, 40, "mid", 10) +
        box({ x: o(86, 0)[0] - 3, y: o(0, 36)[1] - 4, w: 6, d: 8, r: 0.8 }, 22, 4, "hi", 3, 0.3) +
        box({ x: o(86, 0)[0] - 3, y: o(0, 36)[1] - 4, w: 6, d: 8, r: 0.8 }, 27, 4, "hi", 3, 0.3)],
      [o(100, 76), chair(o(100, 0)[0], o(0, 76)[1])],
    ];
  },
  acil(o) {
    const [sx, sy] = o(50, 22);
    return [
      [o(22, 30), cart({ ...o2(o, 14, 20), w: 16, d: 20, r: 1.2 }, 16, 4) + box({ ...o2(o, 16, 23), w: 12, d: 14, r: 1.5 }, 19.4, 6, "hi", 3, 0.5) +
        panel("x", o(28, 0)[0], o(0, 25)[1], o(0, 35)[1], 20.6, 24.4, "lo")],
      [o(60, 44), bed(sx, sy, 18, 44)],
      [o(98, 30), monitorPole(o(98, 0)[0], o(0, 30)[1], 30, 13, 9)],
      [o(104, 74), cart({ ...o2(o, 96, 66), w: 16, d: 16, r: 1.2 }, 14, 3)],
    ];
  },
  solunum(o) {
    const desk = { ...o2(o, 14, 20), w: 26, d: 56, r: 1 };
    const [sx, sy] = o(26, 34);
    const spiro = box({ x: sx - 5, y: sy - 4, w: 10, d: 8, r: 1 }, 16, 5, "hi", 3, 0.4) +
      S(G.disc(4, 16, 1.8, G.frameAlong([sx, sy, 19], [0, 1, 0]), P), { tone: "mid" }) +
      S(G.disc(16, 19, 2.6, G.frameAlong([sx, sy, 19], [0, 1, 0]), P), { tone: "hi" });
    return [
      [o(27, 48), table(desk, 16) + spiro + box({ ...o2(o, 22, 52), w: 10, d: 14, r: 1 }, 16, 0.8, "lo", 3)],
      [o(52, 52), chair(o(52, 0)[0], o(0, 52)[1])],
      [o(92, 40), box({ ...o2(o, 80, 26), w: 24, d: 28, r: 2 }, 0, 4, "lo") + post(o(92, 0)[0], o(0, 40)[1], 9, 4, 30, "mid", 32) +
        S(k.cylinder(o(92, 0)[0], o(0, 40)[1], 9.6, 34, 2, P, 40, 0.4), { tone: "hi" })],
    ];
  },
  poliklinik(o) {
    const desk = { ...o2(o, 12, 16), w: 24, d: 40, r: 1 };
    const [cx, cy] = o(70, 18);
    const couch = legs({ x: cx, y: cy, w: 18, d: 44, r: 1 }, 0, 10) + box({ x: cx, y: cy, w: 18, d: 44, r: 1.2 }, 10, 2, "mid", 3) +
      box({ x: cx + 1, y: cy + 1, w: 16, d: 42, r: 1.5 }, 12, 2.6, "hi", 3, 0.4) +
      box({ x: cx + 2, y: cy + 1.5, w: 14, d: 8, r: 2.5 }, 14.6, 1.6, "hi", 3);
    const [dx, dy] = [desk.x + 6, desk.y + 10];
    const onDesk = box({ x: dx, y: dy, w: 8, d: 10, r: 1 }, 16, 4, "hi", 3, 0.4) +
      panel("x", dx + 8, dy + 2, dy + 8, 17, 19, "lo") +
      post(desk.x + 14, desk.y + 30, 1, 16, 4.5, "hi", 10);
    return [
      [o(24, 36), table(desk, 16) + onDesk],
      [o(44, 40), chair(o(44, 0)[0], o(0, 40)[1])],
      [o(79, 40), couch],
      [o(112, 80), monitorPole(o(112, 0)[0], o(0, 80)[1], 24, 8, 7)],
    ];
  },
  atolye(o) {
    const bench = { ...o2(o, 20, 18), w: 30, d: 64, r: 1 };
    const [bx, by] = [bench.x, bench.y];
    const top = 16;
    const out = [table(bench, top)];
    const bb = { x: bx + 8, y: by + 8, w: 14, d: 22, r: 0.8 };
    out.push(box(bb, top, 1.2, "hi", 3, 0.3));
    out.push(L(k.lineOnTop([bb.x + 7, bb.y], [bb.x + 7, bb.y + bb.d], top + 1.2, P), { tone: "faint" }));
    out.push(box({ x: bb.x + 3, y: bb.y + 5, w: 8, d: 12, r: 0.4 }, top + 1.2, 1, "mid", 2));
    out.push(box({ x: bx + 6, y: by + 36, w: 10, d: 7, r: 1 }, top, 2.4, "mid", 3, 0.3));
    out.push(S(k.cylinder(bx + 11, by + 39.5, 2, top + 2.4, 1, P, 18), { tone: "hi" }));
    out.push(box({ x: bx + 18, y: by + 38, w: 8, d: 10, r: 1 }, top, 5, "mid", 3, 0.4));
    out.push(post(bx + 22, by + 50, 2.6, top, 1, "lo", 16), post(bx + 22, by + 50, 0.6, top + 1, 7, "hi", 10));
    return [
      [o(35, 50), out.join("")],
      [o(60, 52), chair(o(60, 0)[0], o(0, 52)[1])],
      [o(100, 30), box({ ...o2(o, 88, 14), w: 24, d: 30, r: 1 }, 0, 30, "mid", 3, 0.6) +
        panel("x", o(112, 0)[0], o(0, 16)[1], o(0, 28)[1], 2, 28, "lo") + panel("x", o(112, 0)[0], o(0, 30)[1], o(0, 42)[1], 2, 28, "lo") +
        D([at([o(112, 0)[0], o(0, 27)[1], 15]), at([o(112, 0)[0], o(0, 31)[1], 15])], { size: 0.55 })],
    ];
  },
};
// Oda yerel koordinatından dünya planına: { x, y } döndürür.
function o2(o, lx, ly) {
  const [x, y] = o(lx, ly);
  return { x, y };
}

// ---------- Bina ----------
const roomPlan = (room) => ({ x: X0 + room.col * RW, y: Y0 + room.row * RD, w: RW, d: RD, r: 0 });

function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLINTH, -PLINTH_H - FOOT_H, PLINTH_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLINTH, 26))) {
    out.push(S(k.cylinder(x, y, 8, -PLINTH_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 6.2, -PLINTH_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLINTH, -PLINTH_H, PLINTH_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLINTH, -4, P, 8), { tone: "faint" }) }));
  const screws = k.corners(PLINTH, 7);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // Ön kenarda cetvel şeridi (x yönünde) ve etiket plakası.
  const strip = { x: X0 + 10, y: PLINTH.y + PLINTH.d - 10, w: RW * 3 - 120, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 5, 5, strip.y + 0.8, 0.6, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  const label = { x: strip.x + strip.w + 14, y: strip.y - 1, w: 76, d: 8, r: 1 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.4), 0.8, P, 3), { tone: "faint" }));
  out.push(L(k.lineOnTop([label.x + 6, label.y + 3], [label.x + 48, label.y + 3], 0.8, P), { tone: "lo", free: true }));
  out.push(L(k.lineOnTop([label.x + 6, label.y + 5.2], [label.x + 34, label.y + 5.2], 0.8, P), { tone: "lo", free: true }));
  out.push(D([at([label.x + 2.6, label.y + 4, 0.8]), at([label.x + label.w - 2.6, label.y + 4, 0.8])], { size: 0.45 }));
  return out.join("");
}

function floors() {
  const out = [];
  for (const room of ROOMS) {
    const plan = k.insetPlan(roomPlan(room), 2);
    plan.r = 1;
    const lines = [];
    for (let gx = plan.x + 10; gx < plan.x + plan.w - 4; gx += 10) lines.push(k.lineOnTop([gx, plan.y], [gx, plan.y + plan.d], 0.6, P));
    for (let gy = plan.y + 10; gy < plan.y + plan.d - 4; gy += 10) lines.push(k.lineOnTop([plan.x, gy], [plan.x + plan.w, gy], 0.6, P));
    out.push(`<g data-floor="${room.id}">${S(k.slabOf(plan, 0, 0.6, P, 3), { tone: "lo", flat: true, inner: L(lines.join(""), { tone: "faint" }) })}</g>`);
  }
  return out.join("");
}

// Dış arka duvarlar: x = X0 boyunca ve y = Y0 boyunca. Pencere boşlukları kapalı çerçeve olarak çizilir.
function backWalls() {
  const out = [];
  const wallY = { x: X0 - WALL_T, y: Y0 - WALL_T, w: RW * 3 + WALL_T, d: WALL_T, r: 0 };
  const wallX = { x: X0 - WALL_T, y: Y0, w: WALL_T, d: RD * 3, r: 0 };
  out.push(S(k.slabOf(wallY, 0, WALL_H, P, 1, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf(wallX, 0, WALL_H, P, 1, 0.4), { tone: "mid" }));
  for (let c = 0; c < 3; c++) {
    for (const f of [0.22, 0.62]) {
      const a = X0 + c * RW + f * RW;
      out.push(L(quad([[a, Y0, 12], [a + 20, Y0, 12], [a + 20, Y0, 24], [a, Y0, 24]]), { tone: "lo" }));
      out.push(L(k.segment([a + 10, Y0, 12], [a + 10, Y0, 24], P), { tone: "faint" }));
    }
  }
  for (let r = 0; r < 3; r++) {
    for (const f of [0.25, 0.6]) {
      const a = Y0 + r * RD + f * RD;
      out.push(L(quad([[X0, a, 12], [X0, a + 18, 12], [X0, a + 18, 24], [X0, a, 24]]), { tone: "lo" }));
      out.push(L(k.segment([X0, a + 9, 12], [X0, a + 9, 24], P), { tone: "faint" }));
    }
  }
  return out.join("");
}

// Bir odanın arka kenarlarındaki alçak bölme duvarlar (kapı boşluklu).
function partitions(room) {
  const { x, y } = roomPlan(room);
  const out = [];
  const door = [0.36, 0.64];
  if (room.col > 0) {
    for (const [a, b] of [[0, door[0]], [door[1], 1]]) out.push(S(k.slabOf({ x: x - WALL_T / 2, y: y + a * RD, w: WALL_T, d: (b - a) * RD, r: 0 }, 0, PART_H, P, 1, 0.3), { tone: "mid" }));
  }
  if (room.row > 0) {
    for (const [a, b] of [[0, door[0]], [door[1], 1]]) out.push(S(k.slabOf({ x: x + a * RW, y: y - WALL_T / 2, w: (b - a) * RW, d: WALL_T, r: 0 }, 0, PART_H, P, 1, 0.3), { tone: "mid" }));
  }
  return out.join("");
}

function rooms() {
  const ordered = [...ROOMS].sort((a, b) => (a.col + a.row) - (b.col + b.row) || a.col - b.col);
  return ordered
    .map((room) => {
      const { x, y } = roomPlan(room);
      const o = (lx, ly) => [x + lx, y + ly];
      const items = FURNISH[room.id](o).sort((a, b) => depth(a[0][0], a[0][1]) - depth(b[0][0], b[0][1]));
      return `<g data-room="${room.id}">${partitions(room)}${items.map(([, svg]) => svg).join("")}</g>`;
    })
    .join("");
}

function hits() {
  return ROOMS.map((room) => {
    const p = roomPlan(room);
    const d = quad([[p.x, p.y, 0], [p.x + p.w, p.y, 0], [p.x + p.w, p.y + p.d, 0], [p.x, p.y + p.d, 0]]);
    return `<a href="#oda-${room.id}" data-hit="${room.id}" aria-label="${room.ad}"><path d="${d}" fill="transparent" stroke="none"/></a>`;
  }).join("");
}

export const ROOM_ORDER = ["atolye", "poliklinik", "acil", "yogun-bakim", "solunum", "laboratuvar", "ameliyathane", "goruntuleme", "nukleer"];

export function roomLine(room) {
  const nos = [...new Set(room.cihazlar.map((c) => c.modul))].sort((a, b) => a - b);
  return `${room.ad} · modül ${nos.join(", ")}`;
}

export function hastaneFigure() {
  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "Bir hastanenin kaidesi üstündeki mimari maketi. Dokuz oda üç sıra hâlinde dizilir: görüntüleme, nükleer tıp, ameliyathane; laboratuvar, yoğun bakım, acil; solunum laboratuvarı, poliklinik ve klinik mühendislik atölyesi. Her odada kendi cihazları durur. Bir odanın üstüne gelince oda aydınlanır ve adı görünür.",
    body: [plinth(), floors(), backWalls(), rooms(), `<g class="hits">${hits()}</g>`],
  });
  const lines = Object.fromEntries(ROOMS.map((r) => [r.id, roomLine(r)]));
  const live = `
const ORDER = ${JSON.stringify(ROOM_ORDER)};
const LINES = ${JSON.stringify(lines)};
const stage = document.querySelector("[data-hastane]");
const readout = stage.closest(".iso-plate").querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let current = null, touring = !still.matches, index = 0, timer = 0, idle = 0, visible = false;
function show(id) {
  if (current === id) return;
  if (current) stage.querySelector('[data-floor="' + current + '"]').removeAttribute("data-on");
  current = id;
  if (id) {
    stage.querySelector('[data-floor="' + id + '"]').setAttribute("data-on", "");
    readout.textContent = LINES[id];
    stage.setAttribute("aria-valuetext", LINES[id]);
  }
}
function tour() { if (!touring || !visible) return; show(ORDER[index % ORDER.length]); index++; timer = setTimeout(tour, 2600); }
function hold() { touring = false; clearTimeout(timer); clearTimeout(idle); idle = setTimeout(() => { touring = !still.matches; tour(); }, 5000); }
stage.querySelectorAll("[data-hit]").forEach((a) => {
  a.addEventListener("pointerenter", () => { hold(); show(a.dataset.hit); });
  a.addEventListener("focus", () => { hold(); show(a.dataset.hit); });
});
stage.addEventListener("keydown", (e) => {
  const i = Math.max(0, ORDER.indexOf(current));
  let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") to = (i + 1) % ORDER.length;
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = (i + ORDER.length - 1) % ORDER.length;
  if (e.key === "Enter" && current) { location.hash = "oda-" + current; return; }
  if (to === null) return;
  e.preventDefault(); hold(); show(ORDER[to]);
});
new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; clearTimeout(timer); if (visible && touring) tour(); }).observe(stage);
show(ORDER[0]);
`;
  const css = `
[data-floor][data-on] .iso-fill{fill:color-mix(in srgb,var(--anatomy-lit) 9%,var(--anatomy-top))}
[data-floor][data-on] .iso-edge{stroke:var(--anatomy-lit);stroke-width:1.4px}
[data-floor] .iso-fill{transition:fill .5s var(--anatomy-ease)}
[data-hit]{cursor:pointer}
[data-hit]:focus{outline:none}
`;
  return { svg, live, css };
}

export function hastanePlate() {
  const { svg, live, css } = hastaneFigure();
  const body = k.plateHtml({
    fig: "Şekil 0",
    title: "Sanal hastane",
    hint: "Bir odanın üstüne gel · tıkla",
    readout: roomLine(ROOMS.find((r) => r.id === ROOM_ORDER[0])),
    keys: [
      { mark: "lit", label: "Aydınlanan oda: seçili oda" },
      { mark: "raised", label: "Odadaki cihazlar: her biri bir modülde anlatılır" },
    ],
    caption: `Hastanenin şematik maketi. Dokuz oda, ${MODULES.length} modül. Öğrenme sağ öndeki klinik mühendislik atölyesinden (MODÜL 0) başlar. Bir odaya tıkla: odadaki cihazların listesi açılır.`,
    body: `<div class="iso-stage" data-hastane tabindex="0" role="group" aria-label="Sanal hastane. Ok tuşları odalar arasında gezer, Enter odayı açar.">${svg}</div>`,
  });
  return { body, live, css };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { kitScript } = await import("../../tools/inline-kit.mjs");
  const theme = process.argv.includes("--light") ? "light" : "dark";
  const { body, live, css } = hastanePlate();
  const name = theme === "light" ? "00-hastane-acik.html" : "00-hastane.html";
  const html = k.pageHtml({ title: "Şekil 0 · Sanal hastane", theme, body: `<style>${css}</style>${body}`, script: kitScript() + live, width: 980 }).replace('lang="en"', 'lang="tr"');
  writeFileSync(join(HERE, "..", name), html);
  console.log("wrote visuals/" + name);
}
