// 電田計④「ガスくさくても、換気扇のスイッチにさわるな」の台所。x は左右、奥の壁は z=-2、手前が z=+3
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Cam, Person, Dentakei, SUIT, Post } from "../tk/Proto";
import { canvasTex, rng, Hedge, Tree } from "../tk/Park";

type V = [number, number, number];
const V3 = THREE.Vector3;
const X0 = -2.2, X1 = 2.2, Z0 = -2, Z1 = 3, H = 2.5;
export const SW: V = [1.36, 1.34, -1.97];     // 換気扇のスイッチ
export const VALVE: V = [1.1, 0.88, -1.9];    // ガスの元栓
const BURN: V = [0.42, 0.86, -1.62];          // ガスがもれているコンロ
const WIN = { z0: -0.75, z1: 0.75, y0: 0.95, y1: 2.05 };
const DOOR = { z0: 0.4, z1: 1.35, h: 2.38 };

const mat = (c: string, r = 0.6, m = 0, map?: THREE.Texture) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, map: map ?? null });
const bx = (g: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, rad = 0) => {
  const o = new THREE.Mesh(rad ? new RoundedBoxGeometry(w, h, d, 3, rad) : new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const cy = (g: THREE.Object3D, m: THREE.Material, r1: number, r2: number, h: number, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const rep = (t: THREE.Texture, a: number, b: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.anisotropy = 8; return t; };

const floorTex = () => canvasTex(1024, 1024, (c) => {
  const r = rng(3);
  for (let i = 0; i < 8; i++) {
    let y = -r() * 300;
    while (y < 1024) {
      const h = 260 + r() * 300, l = 42 + r() * 12; c.fillStyle = `hsl(${27 + r() * 5},${36 + r() * 8}%,${l}%)`; c.fillRect(i * 128, y, 128, h);
      for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(70,40,15,${0.05 + r() * 0.1})`; c.lineWidth = 1 + r() * 2; const x = i * 128 + r() * 128; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8 * (r() - 0.5), y + h / 3, x + 14 * (r() - 0.5), y + h * 0.6, x, y + h); c.stroke(); }
      c.strokeStyle = "rgba(40,22,8,0.55)"; c.lineWidth = 3; c.strokeRect(i * 128, y, 128, h); y += h;
    }
  }
});
const tileTex = () => canvasTex(512, 512, (c) => {
  const r = rng(5); c.fillStyle = "#c9c6be"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const l = 93 + r() * 4; c.fillStyle = `hsl(${165 + r() * 15},${20 + r() * 8}%,${l - 9}%)`; c.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(i * 128 + 8, j * 128 + 8, 112, 5); }
});
const wallTex = () => canvasTex(512, 512, (c) => {
  const r = rng(9); c.fillStyle = "#e9dcc0"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = r() < 0.5 ? 255 : 150; c.fillStyle = `rgba(${v},${v},${v - 10},0.10)`; c.fillRect(r() * 512, r() * 512, 2, 2); }
});
const label = (text: string, w: number, h: number, fg: string, bg: string, size: number) => canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `900 ${size}px Black, "Noto Sans JP", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 4); });
const _c: Record<string, THREE.Texture> = {}; const once = (k: string, f: () => THREE.Texture) => (_c[k] ??= f());
// すす（こげあと）
const sootTex = () => canvasTex(512, 512, (c) => {
  const r = rng(21);
  for (let i = 0; i < 150; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.8) * 190, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, q = 24 + r() * 70; const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(12,10,9,${0.34 * (1 - d / 260)})`); g.addColorStop(1, "rgba(12,10,9,0)"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); }
});
const puffTex = () => canvasTex(256, 256, (c) => {
  const r = rng(33);
  for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = r() * 62, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, q = 22 + r() * 42; const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, "rgba(255,255,255,0.13)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
});
const glowTex = () => canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,0.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
const flameTex = (seed: number) => canvasTex(256, 256, (c) => {
  const r = rng(seed); const G = 33; const gr = Array.from({ length: 4 }, () => Float32Array.from({ length: G * G }, () => r()));
  const ns = (k: number, x: number, y: number) => { const a = Math.floor(x) % (G - 1), b = Math.floor(y) % (G - 1), u = x - Math.floor(x), w = y - Math.floor(y); const U = u * u * (3 - 2 * u), Q = w * w * (3 - 2 * w); const g = gr[k]; return (g[b * G + a] * (1 - U) + g[b * G + a + 1] * U) * (1 - Q) + (g[(b + 1) * G + a] * (1 - U) + g[(b + 1) * G + a + 1] * U) * Q; };
  const im = c.createImageData(256, 256); const st: [number, number, number, number][] = [[0.0, 40, 26, 22], [0.22, 95, 30, 14], [0.4, 214, 62, 10], [0.58, 255, 138, 20], [0.76, 255, 208, 74], [1.0, 255, 248, 205]];
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const wx = ns(3, x / 40, y / 40) * 26, wy = ns(3, y / 40 + 9, x / 40 + 5) * 26; const X = x + wx, Y = y + wy;
    const n = Math.abs(ns(0, X / 52, Y / 52) - 0.5) * 1.05 + Math.abs(ns(1, X / 26, Y / 26) - 0.5) * 0.6 + Math.abs(ns(2, X / 13, Y / 13) - 0.5) * 0.32; const d = Math.hypot(x - 128, y - 128) / 128;
    const e = 1 - d * 1.02 + (n - 0.42) * 0.7; const T = Math.max(0, Math.min(1, 0.16 + n * 1.15 + (1 - d) * 0.42 - 0.12)); let k = 0; while (k < st.length - 2 && T > st[k + 1][0]) k++; const A = st[k], B = st[k + 1], q = Math.max(0, Math.min(1, (T - A[0]) / (B[0] - A[0])));
    const i = (y * 256 + x) * 4; for (let j = 0; j < 3; j++) im.data[i + j] = A[j + 1] + (B[j + 1] - A[j + 1]) * q; im.data[i + 3] = 255 * Math.max(0, Math.min(1, (e - 0.04) * 4));
  }
  c.putImageData(im, 0, 0);
});
const flame = (i: number) => once("flame" + (i % 4), () => flameTex(60 + (i % 4)));
let _p: THREE.Texture | null = null, _g: THREE.Texture | null = null;
const puff = () => (_p ??= puffTex()); const glow = () => (_g ??= glowTex());

export type KState = { valve: number; win: number; door: number; fan: number; sw: number; burnt: boolean; fish: boolean };

const R0 = Math.PI;
// 部屋（壁は厚みのある箱。窓と勝手口の所はあいている）
const makeRoom = (s: KState) => {
  const g = new THREE.Group(); const B = s.burnt;
  const dk = (c: string, k = 0.42) => (B ? "#" + new THREE.Color(c).multiplyScalar(k).getHexString() : c);
  const wall = mat(dk("#ffffff", 0.5), 0.9, 0, once("wall", () => rep(wallTex(), 3, 2))); const out = mat("#d9d2c4", 0.95);
  const wood = mat(dk("#d9b88a", 0.4), 0.45), top = mat(dk("#d5d8da", 0.5), 0.25, 0.55), steel = mat(dk("#c9cdd2"), 0.22, 0.9), black = mat("#17181a", 0.3, 0.3), dark = mat("#2b2d31", 0.5, 0.4), white = mat(dk("#f7f7f4"), 0.35);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), mat(dk("#ffffff", 0.5), 0.38, 0, once("floor", () => rep(floorTex(), 2, 2)))); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.002, (Z0 + Z1) / 2); fl.receiveShadow = true; g.add(fl);
  // 天井と手前の壁は内側だけ見える
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), mat(dk("#f6f3ec", 0.35), 0.95)); ce.rotation.x = Math.PI / 2; ce.position.set(0, H, (Z0 + Z1) / 2); g.add(ce);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, H), wall); fr.rotation.y = Math.PI; fr.position.set(0, H / 2, Z1); g.add(fr);
  const T = 0.12; const D = Z1 - Z0;
  bx(g, wall, X1 - X0 + 2 * T, H, T, 0, H / 2, Z0 - T / 2);
  // 左の壁（窓）
  const side = (x: number, z0: number, z1: number, y0: number, y1: number) => {
    if (z1 - z0 < 0.01 || y1 - y0 < 0.01) return; const sgn = Math.sign(x);
    bx(g, wall, T / 2, y1 - y0, z1 - z0, x + (sgn * T) / 4, (y0 + y1) / 2, (z0 + z1) / 2); bx(g, out, T / 2, y1 - y0, z1 - z0, x + sgn * T * 0.75, (y0 + y1) / 2, (z0 + z1) / 2);
  };
  side(X0, Z0, WIN.z0, 0, H); side(X0, WIN.z1, Z1, 0, H); side(X0, WIN.z0, WIN.z1, 0, WIN.y0); side(X0, WIN.z0, WIN.z1, WIN.y1, H);
  side(X1, Z0, DOOR.z0, 0, H); side(X1, DOOR.z1, Z1, 0, H); side(X1, DOOR.z0, DOOR.z1, DOOR.h, H);
  const eave = mat("#5b5f66", 0.7); bx(g, eave, 0.7, 0.1, D + 0.6, X1 + 0.35, H + 0.1, (Z0 + Z1) / 2); bx(g, eave, 0.7, 0.1, D + 0.6, X0 - 0.35, H + 0.1, (Z0 + Z1) / 2);
  const rs = bx(g, eave, X1 - X0 + 1.4, 0.16, D + 0.6, 0, H + 0.085, (Z0 + Z1) / 2); rs.castShadow = false; for (const z of [Z1 + 0.06]) bx(g, out, X1 - X0 + 0.24, H, 0.1, 0, H / 2, z).castShadow = false;
  // 幅木
  const base = mat(dk("#8a6a4a"), 0.6); bx(g, base, X1 - 0.98, 0.08, 0.02, (X1 + 0.98) / 2, 0.04, Z0 + 0.01);
  // タイル（コンロと流しの奥）
  const tl = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.85), mat(dk("#ffffff"), 0.18, 0.05, once("tile", () => rep(tileTex(), 5, 1.7)))); tl.position.set(-0.27, 1.24, Z0 + 0.006); tl.receiveShadow = true; g.add(tl);
  // 流し台
  const cab = (x0: number, x1: number, h: number, n: number) => {
    bx(g, dark, x1 - x0, 0.1, 0.55, (x0 + x1) / 2, 0.05, Z0 + 0.3); bx(g, wood, x1 - x0, h - 0.1, 0.6, (x0 + x1) / 2, 0.1 + (h - 0.1) / 2, Z0 + 0.3);
    const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const cx = x0 + w * (i + 0.5); bx(g, wood, w - 0.014, h - 0.16, 0.02, cx, 0.1 + (h - 0.1) / 2, Z0 + 0.612, 0.006); bx(g, steel, w * 0.5, 0.014, 0.02, cx, h - 0.1, Z0 + 0.64); }
  };
  cab(-1.4, 0.12, 0.82, 3); bx(g, top, 1.54, 0.04, 0.66, -0.64, 0.84, Z0 + 0.33); cab(0.12, 0.96, 0.62, 2); bx(g, top, 0.84, 0.03, 0.66, 0.54, 0.635, Z0 + 0.33);
  bx(g, black, 0.62, 0.01, 0.4, -0.85, 0.862, Z0 + 0.33); bx(g, steel, 0.66, 0.012, 0.44, -0.85, 0.858, Z0 + 0.33);
  cy(g, steel, 0.018, 0.022, 0.28, -0.85, 1.0, Z0 + 0.1); const sp = cy(g, steel, 0.013, 0.013, 0.24, -0.85, 1.13, Z0 + 0.21); sp.rotation.x = Math.PI / 2;
  // つり戸だな
  bx(g, wood, 1.5, 0.6, 0.34, -0.66, 2.05, Z0 + 0.17); for (let i = 0; i < 3; i++) { bx(g, wood, 0.486, 0.58, 0.018, -1.16 + i * 0.5, 2.05, Z0 + 0.352, 0.006); bx(g, steel, 0.16, 0.012, 0.018, -1.16 + i * 0.5, 1.8, Z0 + 0.37); }
  // 冷蔵庫
  bx(g, mat(dk("#dfe3e6"), 0.28, 0.35), 0.62, 1.72, 0.62, -1.82, 0.87, Z0 + 0.34, 0.025); bx(g, dark, 0.6, 0.008, 0.005, -1.82, 1.12, Z0 + 0.652); bx(g, steel, 0.022, 0.42, 0.03, -1.58, 1.38, Z0 + 0.67, 0.008); bx(g, steel, 0.022, 0.32, 0.03, -1.58, 0.9, Z0 + 0.67, 0.008);
  // ガスコンロ（2口）
  bx(g, steel, 0.6, 0.15, 0.44, 0.54, 0.735, Z0 + 0.36, 0.02); bx(g, black, 0.58, 0.012, 0.42, 0.54, 0.815, Z0 + 0.36, 0.005); bx(g, black, 0.2, 0.06, 0.01, 0.54, 0.735, Z0 + 0.583);
  for (const x of [BURN[0], 0.67]) {
    cy(g, steel, 0.055, 0.06, 0.02, x, 0.83, Z0 + 0.38); cy(g, dark, 0.036, 0.04, 0.025, x, 0.842, Z0 + 0.38);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.008, 8, 32), dark); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.855, Z0 + 0.38); ring.castShadow = true; g.add(ring);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const b = bx(g, dark, 0.06, 0.012, 0.01, x + Math.cos(a) * 0.082, 0.866, Z0 + 0.38 + Math.sin(a) * 0.082); b.rotation.y = -a; }
    const kn = cy(g, black, 0.026, 0.03, 0.035, x, 0.735, Z0 + 0.6); kn.rotation.x = Math.PI / 2; const mk = bx(g, mat("#ff5a3c", 0.4), 0.006, 0.026, 0.006, x, 0.735, Z0 + 0.619); if (x === BURN[0]) mk.rotation.z = 0.0; else mk.rotation.z = Math.PI / 2;
  }
  // 換気扇（壁の羽根つき）
  const F: V = [0.54, 1.98, Z0]; const fw = 0.46;
  bx(g, black, fw - 0.05, fw - 0.05, 0.02, F[0], F[1], Z0 + 0.012);
  for (const [w, h, x, y] of [[fw, 0.045, 0, fw / 2], [fw, 0.045, 0, -fw / 2], [0.045, fw, fw / 2, 0], [0.045, fw, -fw / 2, 0]] as const) bx(g, white, w + 0.02, h, 0.09, F[0] + x, F[1] + y, Z0 + 0.045, 0.008);
  const fan = new THREE.Group(); const bl = mat(dk("#e9edf0"), 0.35, 0.2); bl.side = THREE.DoubleSide;
  for (let i = 0; i < 5; i++) { const sh = new THREE.Shape(); sh.moveTo(0.03, -0.02); sh.quadraticCurveTo(0.12, -0.09, 0.18, -0.05); sh.quadraticCurveTo(0.2, 0.03, 0.17, 0.07); sh.quadraticCurveTo(0.09, 0.05, 0.03, 0.02); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), bl); m.rotation.order = "ZXY"; m.rotation.z = (i / 5) * Math.PI * 2; m.rotation.x = 0.3; m.castShadow = true; fan.add(m); }
  const hub = cy(fan, white, 0.04, 0.045, 0.04, 0, 0, 0.01); hub.rotation.x = Math.PI / 2; fan.position.set(F[0], F[1], Z0 + 0.06); fan.rotation.z = s.fan; g.add(fan);
  // 換気扇のスイッチ
  const sg = new THREE.Group(); bx(sg, white, 0.15, 0.22, 0.014, 0, 0, 0, 0.006); bx(sg, mat("#d8dadb", 0.5), 0.085, 0.13, 0.01, 0, -0.022, 0.008, 0.003);
  const rk = bx(sg, mat("#fdfdfb", 0.3), 0.075, 0.12, 0.018, 0, -0.022, 0.012, 0.005); rk.rotation.x = s.sw ? 0.14 : -0.14; bx(sg, mat(s.sw ? "#ff4b32" : "#5a5a58", 0.4), 0.022, 0.006, 0.004, 0, 0.016, 0.022);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.048), new THREE.MeshStandardMaterial({ map: once("lab", () => label("換気扇", 280, 96, "#1c1c1c", "#fafaf6", 74)), roughness: 0.5 })); lb.position.set(0, 0.076, 0.0085); sg.add(lb); sg.position.set(...SW); g.add(sg);
  // ガスの元栓（横向き＝とじる）とゴムホース
  const vg = new THREE.Group(); const brass = mat(dk("#c9a24a", 0.6), 0.25, 0.9);
  const pl = cy(vg, steel, 0.045, 0.045, 0.01, 0, 0, -0.085); pl.rotation.x = Math.PI / 2; const pp = cy(vg, brass, 0.017, 0.017, 0.09, 0, 0, -0.045); pp.rotation.x = Math.PI / 2; cy(vg, brass, 0.028, 0.028, 0.07, 0, 0, 0); cy(vg, brass, 0.014, 0.018, 0.06, 0, -0.06, 0);
  const lv = new THREE.Group(); const lm = mat("#e2322b", 0.35); bx(lv, lm, 0.024, 0.13, 0.016, 0, -0.035, 0, 0.006); cy(lv, steel, 0.012, 0.012, 0.03, 0, 0, -0.01).rotation.x = Math.PI / 2; lv.position.set(0, 0, 0.045); lv.rotation.z = -s.valve * Math.PI / 2; vg.add(lv); vg.position.set(...VALVE); g.add(vg);
  const cv = new THREE.CatmullRomCurve3([new V3(VALVE[0], VALVE[1] - 0.08, VALVE[2]), new V3(1.1, 0.71, -1.88), new V3(1.04, 0.675, -1.86), new V3(0.92, 0.69, -1.85), new V3(0.83, 0.73, -1.82)]);
  const hs = new THREE.Mesh(new THREE.TubeGeometry(cv, 30, 0.013, 10), mat("#d9793a", 0.55)); hs.castShadow = true; g.add(hs);
  // 窓：サッシ（左右の引き違い）
  const al = mat("#b9bec4", 0.3, 0.7); const zl = WIN.z1 - WIN.z0, ym = (WIN.y0 + WIN.y1) / 2, hh = WIN.y1 - WIN.y0;
  for (const [y, h] of [[WIN.y0, 0.05], [WIN.y1, 0.05]]) bx(g, al, 0.16, h, zl + 0.08, X0 - 0.05, y, 0); for (const z of [WIN.z0, WIN.z1]) bx(g, al, 0.16, hh, 0.05, X0 - 0.05, ym, z);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#dff0f6", transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0.1, depthWrite: false });
  const sash = (x: number, zc: number) => { const q = new THREE.Group(); const w = zl / 2 + 0.02; if (!B) { const gl = new THREE.Mesh(new THREE.BoxGeometry(0.006, hh - 0.08, w - 0.06), glass); q.add(gl); } for (const y of [-(hh / 2 - 0.045), hh / 2 - 0.045]) bx(q, al, 0.03, 0.045, w, 0, y, 0); for (const z of [-(w / 2 - 0.02), w / 2 - 0.02]) bx(q, al, 0.03, hh - 0.05, 0.04, 0, 0, z); q.position.set(x, ym, zc); g.add(q); };
  sash(X0 - 0.08, -zl / 4); sash(X0 - 0.03, zl / 4 - s.win * (zl / 2 - 0.03));
  if (B) { const r = rng(4); const sm = new THREE.MeshStandardMaterial({ color: "#bcd3dc", roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.7, side: THREE.DoubleSide }); for (let i = 0; i < 40; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.03 + r() * 0.07, r() * 0.03); sh.lineTo(r() * 0.05, 0.03 + r() * 0.07); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), sm); m.rotation.set(-Math.PI / 2 + (r() - 0.5) * 0.3, 0, r() * 6); m.position.set(X0 + 0.15 + r() * 1.3, 0.015, -0.8 + r() * 1.9); g.add(m); } }
  // 勝手口のドア（外へひらく）
  const df = mat("#6e5a45", 0.5); for (const z of [DOOR.z0, DOOR.z1]) bx(g, df, 0.16, DOOR.h, 0.05, X1 + 0.06, DOOR.h / 2, z); bx(g, df, 0.16, 0.05, DOOR.z1 - DOOR.z0, X1 + 0.06, DOOR.h, (DOOR.z0 + DOOR.z1) / 2);
  const dr = new THREE.Group(); const dw = DOOR.z1 - DOOR.z0 - 0.05; const dm = mat("#8b6b4c", 0.45); bx(dr, dm, 0.045, DOOR.h - 0.05, dw, 0, 0, -dw / 2); const dg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, dw * 0.55), new THREE.MeshStandardMaterial({ color: "#cfdde2", roughness: 0.35, metalness: 0.1 })); dg.position.set(0, 0.45, -dw / 2); dr.add(dg);
  for (const x of [-0.05, 0.05]) { const k = cy(dr, steel, 0.013, 0.013, 0.12, x, -0.19, -dw + 0.12); k.rotation.x = Math.PI / 2; } dr.position.set(X1 + 0.08, DOOR.h / 2, DOOR.z1 - 0.025); dr.rotation.y = -s.door * 1.75; g.add(dr);
  bx(g, mat("#8a6238", 0.7), 0.3, 0.03, DOOR.z1 - DOOR.z0 + 0.04, X1 + 0.1, -0.008, (DOOR.z0 + DOOR.z1) / 2, 0.004); // 敷居（床と外の芝のすき間をうめる）
  // 食卓と、なべ・まな板
  const tb = mat(dk("#9c6f45", 0.35), 0.45); bx(g, tb, 0.95, 0.035, 0.7, -1.45, 0.7, 2.2, 0.01); for (const x of [-1.87, -1.03]) for (const z of [1.9, 2.5]) bx(g, tb, 0.045, 0.69, 0.045, x, 0.345, z);
  bx(g, mat(dk("#d8b68a"), 0.6), 0.36, 0.02, 0.24, -0.22, 0.872, Z0 + 0.35, 0.006); const pot = mat(dk("#b23a2e"), 0.3, 0.2);
  void pot;
  for (let i = 0; i < 3; i++) cy(g, mat(dk(["#d9a441", "#7a4a2a", "#e8e4da"][i]), 0.35), 0.03, 0.033, 0.13 + i * 0.015, -0.42 + i * 0.075 - 0.02, 0.93, Z0 + 0.1);
  // 暮らしの物：食器だな・いす・ごみ箱・マット・時計・カレンダー・ふきん・炊飯器
  const dkw = mat(dk("#8f6844", 0.35), 0.5), cream = mat(dk("#efe9dc"), 0.5), blue = mat(dk("#6f8fa8"), 0.95), gls = mat(dk("#a9bcc2", 0.4), 0.12, 0.2);
  bx(g, dkw, 0.4, 0.85, 1.05, 1.99, 0.425, 2.15, 0.008); bx(g, dkw, 0.34, 0.85, 1.05, 2.02, 1.29, 2.15, 0.008);
  for (const z of [1.89, 2.41]) { bx(g, wood, 0.012, 0.72, 0.49, 1.786, 0.44, z, 0.005); bx(g, steel, 0.02, 0.12, 0.014, 1.775, 0.62, z + (z < 2.15 ? 0.19 : -0.19)); bx(g, wood, 0.012, 0.76, 0.49, 1.846, 1.3, z, 0.005); bx(g, gls, 0.006, 0.62, 0.36, 1.839, 1.3, z); }
  for (const [x, z, ry] of [[-1.75, 2.72, 0], [-1.15, 2.72, 0], [-0.72, 2.15, R0 / 2]] as const) { const c = new THREE.Group(); bx(c, dkw, 0.4, 0.035, 0.38, 0, 0.42, 0, 0.008); for (const i of [-0.17, 0.17]) { bx(c, dkw, 0.035, 0.42, 0.035, i, 0.21, -0.16); bx(c, dkw, 0.035, 0.84, 0.035, i, 0.42, 0.17); } bx(c, dkw, 0.36, 0.1, 0.02, 0, 0.76, 0.17); bx(c, dkw, 0.36, 0.06, 0.02, 0, 0.6, 0.17); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); }
  cy(g, cream, 0.13, 0.11, 0.42, -2.0, 0.21, -1.05); cy(g, mat(dk("#7c8b8f"), 0.5), 0.135, 0.135, 0.03, -2.0, 0.435, -1.05);
  bx(g, blue, 1.5, 0.012, 0.48, -0.35, 0.009, -1.05, 0.005); for (const z of [-1.24, -0.86]) bx(g, cream, 1.44, 0.003, 0.025, -0.35, 0.016, z);
  if (!B) { bx(g, cream, 0.006, 0.52, 0.36, X1 - 0.005, 1.5, -0.55); bx(g, blue, 0.008, 0.22, 0.34, X1 - 0.006, 1.64, -0.55); for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) bx(g, k === 0 ? mat(dk("#c94a3f"), 0.6) : dark, 0.008, 0.018, 0.02, X1 - 0.006, 1.47 - i * 0.05, -0.69 + k * 0.046); }
  bx(g, cream, 0.22, 0.3, 0.012, -0.64, 0.6, Z0 + 0.652, 0.004); bx(g, blue, 0.22, 0.03, 0.013, -0.64, 0.5, Z0 + 0.652);
  bx(g, cream, 0.24, 0.19, 0.27, -1.27, 0.955, Z0 + 0.42, 0.045); bx(g, dark, 0.1, 0.045, 0.006, -1.27, 0.93, Z0 + 0.556);
  if (B) {
    const sm = new THREE.MeshBasicMaterial({ map: once("soot", sootTex), transparent: true, depthWrite: false });
    const so = (w: number, x: number, y: number, z: number, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), sm); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); };
    so(3.4, 0.6, 1.4, Z0 + 0.02); so(2.6, -0.8, 1.9, Z0 + 0.03); so(3.4, 0.5, 0.012, -0.6, 0, -Math.PI / 2); so(3, 0.6, H - 0.01, -1, 0, Math.PI / 2); so(2.4, X1 - 0.01, 1.4, -0.9, -Math.PI / 2); so(2.2, X0 + 0.01, 1.7, -1, Math.PI / 2);
    const r = rng(8); const ch = [mat("#1d1b19", 0.9), mat("#4a3d31", 0.9), mat("#8d8a83", 0.8)]; for (let i = 0; i < 46; i++) { const q = 0.02 + r() * 0.07; const m = bx(g, ch[i % 3], q * 1.6, q * 0.6, q, -1.4 + r() * 3.3, q * 0.3, -1.2 + r() * 2.6); m.rotation.y = r() * 6; }
  }
  if (s.fish) {
    // サンマ：グリルあみの上
    const net = new THREE.Group(); for (let i = -5; i <= 5; i++) { bx(net, steel, 0.5, 0.005, 0.005, 0, 0, i * 0.022); bx(net, steel, 0.005, 0.005, 0.24, i * 0.048, 0.003, 0); } net.position.set(0.54, 0.9, Z0 + 0.38); g.add(net);
    for (const k of [-1, 1]) {
      const f = new THREE.Group(); const pts: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector2(0.024 * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.04 + u * 0.945)), 0.62) * (1 - 0.25 * u), u * 0.38)); }
      const tx = canvasTex(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 256, 0); for (const [q, k2] of [[0, "#cfd9dd"], [0.09, "#aebfc8"], [0.15, "#2f4d66"], [0.25, "#1b2f42"], [0.35, "#2f4d66"], [0.41, "#aebfc8"], [0.5, "#dfe6e8"], [1, "#cfd9dd"]] as const) gr.addColorStop(q, k2); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); const r = rng(12); for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(${150 + r() * 40},${95 + r() * 30},40,0.16)`; c.beginPath(); c.ellipse(r() * 256, 30 + r() * 190, 5 + r() * 14, 5 + r() * 14, 0, 0, 7); c.fill(); } for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(60,32,12,0.38)"; c.save(); c.translate(0, 80 + i * 45); c.rotate(0.12); c.fillRect(-20, 0, 300, 5); c.restore(); } });
      const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.25, metalness: 0.35 })); b.scale.set(1.15, 1.1, 0.7); b.castShadow = true; f.add(b);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.034, 0.05); sh.lineTo(0, 0.026); sh.lineTo(-0.034, 0.05); sh.lineTo(0, 0); const tm = mat("#3c4d59", 0.4, 0.3); tm.side = THREE.DoubleSide; const ta = new THREE.Mesh(new THREE.ShapeGeometry(sh), tm); ta.position.y = 0.405; f.add(ta);
      for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 12), mat("#f3f3ee", 0.2)); e.position.set(0.004, 0.045, 0.0145 * z); f.add(e); const e2 = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 10), mat("#111", 0.2)); e2.position.set(0.004, 0.045, 0.0185 * z); f.add(e2); }
      f.rotation.set(0, 0, Math.PI / 2); f.position.set(0.75, 0.922, Z0 + 0.38 + k * 0.05); g.add(f);
    }
  }
  return g;
};

// ふわふわした粒（ガス・けむり・炎）
export type Puff = { p: V; s: number; o: number; c: string; r?: number };
const Puffs: React.FC<{ items: Puff[]; add?: boolean; soft?: boolean; fire?: boolean }> = ({ items, add, soft, fire }) => (
  <>{items.map((q, i) => <sprite key={i} position={q.p} scale={[q.s, q.s, 1]} renderOrder={5 + (add ? 2 : 0)}><spriteMaterial map={fire ? flame(i) : soft ? glow() : puff()} color={q.c} opacity={q.o} rotation={q.r ?? 0} transparent depthWrite={false} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} toneMapped={!add && !fire} /></sprite>)}</>
);
// 部屋にたまるガス（ほんとうは見えない。うすい黄みどりで見せる）。amt 0〜1、out：窓・ドアから出ていく量
export const gasPuffs = (t: number, amt: number, out = 0): Puff[] => {
  const r = rng(40); const a: Puff[] = [];
  for (let i = 0; i < 34; i++) {
    const x = -2 + r() * 4, y = 1.15 + Math.pow(r(), 0.7) * 1.25, z = -1.8 + r() * 3.4, sp = 0.05 + r() * 0.08, ph = r() * 6;
    const k = Math.min(1, out * 1.5 * (0.4 + r())); const px = x + Math.sin(t * sp * 6 + ph) * 0.12, pz = z + Math.cos(t * sp * 5 + ph) * 0.1;
    a.push({ p: [px + (-3.2 - r() * 1.6 - px) * k, y + (1.2 + (i % 7) * 0.12 - y) * k, pz + (0.35 + ((i % 5) - 2) * 0.22 - pz) * k], s: 0.9 + r() * 0.8, o: 0.22 * amt * (1 - k * 0.9), c: "#b9d81f", r: ph + t * sp });
  }
  return a;
};
export const leakPuffs = (t: number, on: number): Puff[] => Array.from({ length: 16 }, (_, i) => { const u = (t * 0.9 + i / 16) % 1; return { p: [BURN[0] + Math.sin(i * 2.3 + t * 3) * 0.05 * (0.4 + u * 2), BURN[1] + u * 0.75, BURN[2] + Math.cos(i * 1.7) * 0.05], s: 0.09 + u * 0.34, o: 0.95 * (1 - u) * on, c: "#b5d615", r: i } as Puff; });
export const smokePuffs = (t: number): Puff[] => Array.from({ length: 44 }, (_, i) => { const u = (t * 0.5 + i / 44) % 1; const x = 0.54 + Math.sin(i * 2.1) * 0.15 * (1 - u * 0.6); return { p: [x + Math.sin(t * 2 + i + u * 5) * 0.04, 0.95 + u * 1.02, -1.62 - u * u * 0.3], s: 0.2 + u * 0.38, o: 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.05)), c: "#a3a19c", r: i + t } as Puff; });
// 爆発の火の玉：k は火がついてからの秒数
export const firePuffs = (k: number, c: V, cam: V, behind = false): Puff[] => {
  if (k < 0 || k > 1.6) return []; const r = rng(51); const a: Puff[] = []; const e = 1 - Math.exp(-k * 7);
  for (let i = 0; i < 38; i++) {
    const th = r() * 6.28, d = (0.15 + Math.sqrt(r()) * 1.35) * e, q = r(), sp = r(); const w = Math.max(0, 1 - k / 1.6);
    const y = Math.min(2.4, c[1] + Math.sin(th) * d * 0.95 + k * 0.35 * q); const x = c[0] + Math.cos(th) * d * 1.15;
    const p: V = behind ? [Math.min(2.12, x), y, -1.88 + q * (0.25 + 0.5 * Math.min(1, d)) * Math.max(0.12, Math.min(1, (1.2 - x) / 0.5))] : [Math.min(2.1, x), y, c[2] + (q - 0.35) * d * 1.1];
    const sz = (0.45 + sp * 0.6) * (0.35 + e * 0.95); p[1] = Math.max(sz * 0.4, Math.min(2.46 - sz * 0.46, p[1])); p[0] = Math.max(0.42, Math.min(2.16 - sz * 0.42, p[0])); if (p[0] < 1.1) p[1] = Math.max(p[1], 0.8 + sz * 0.36);
    const L = Math.max(0.12, 1 - k * (0.5 + sp * 0.6)); const cl = new THREE.Color(L, L * (0.72 + 0.28 * L), L * (0.55 + 0.45 * L)); a.push({ p, s: sz, o: Math.min(1, w * 1.8), c: "#" + cl.getHexString(), r: th + k * (sp - 0.5) * 2 });
  }
  const D = (q: Puff) => Math.hypot(q.p[0] - cam[0], q.p[1] - cam[1], q.p[2] - cam[2]); return a.sort((x, y) => D(y) - D(x));
};
const Spark: React.FC<{ p: V; k: number; s?: number }> = ({ p, k, s = 1 }) => {
  if (k <= 0) return null; const r = rng(Math.round(k * 97)); const ls = Array.from({ length: 18 }, () => { const a = r() * 6.28, l = (0.03 + r() * 0.085) * s; return [Math.cos(a), Math.sin(a), l, a]; });
  return <group position={p}><Puffs add soft items={[{ p: [0, 0, 0.03], s: 0.2 * s * k, o: 0.45, c: "#5aa8ff" }, { p: [0, 0, 0.035], s: 0.075 * s, o: 1, c: "#ffffff" }]} />{ls.map(([x, y, l, a], i) => <mesh key={i} position={[(x as number) * (l as number) * 0.6, (y as number) * (l as number) * 0.6, 0.03]} rotation={[0, 0, a as number]}><planeGeometry args={[l as number, 0.0026 * s]} /><meshBasicMaterial color={i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#ffb52e" : "#4a9dff"} toneMapped={false} side={THREE.DoubleSide} /></mesh>)}<pointLight intensity={0.7 * k * s} distance={2.5} color="#cfe4ff" position={[0, 0, 0.2]} /></group>;
};

// 手を目あての所へのばす（2本の骨の角度を逆算）。tip：手首から指先までを足す
const W = (b: THREE.Object3D) => b.getWorldPosition(new V3());
const aimW = (o: THREE.Object3D, b: THREE.Bone, ch: THREE.Bone, dir: THREE.Vector3) => {
  o.updateMatrixWorld(true); const cur = W(ch).sub(W(b)).normalize(); const dq = new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize());
  const bw = b.getWorldQuaternion(new THREE.Quaternion()), pw = b.parent!.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.copy(pw.invert().multiply(dq).multiply(bw)); o.updateMatrixWorld(true);
};
const reach = (o: THREE.Object3D, B: Record<string, THREE.Bone>, sd: "l" | "r", T: THREE.Vector3, pole: THREE.Vector3, handDir?: THREE.Vector3, wt = 1) => {
  const up = B["upperarm_" + sd], lo = B["lowerarm_" + sd], ha = B["hand_" + sd], mi = B["middle_01_" + sd]; o.updateMatrixWorld(true);
  const T2 = W(ha).lerp(T, wt); const S = W(up), L1 = W(lo).distanceTo(S), L2 = W(ha).distanceTo(W(lo)); const dv = T2.clone().sub(S); const d = Math.min(dv.length(), (L1 + L2) * 0.995); const dir = dv.normalize();
  const pp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize(); const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); const E = S.clone().addScaledVector(dir, a).addScaledVector(pp, h);
  aimW(o, up, lo, E.clone().sub(S)); aimW(o, lo, ha, S.clone().addScaledVector(dir, d).sub(W(lo))); if (handDir && wt > 0.4) aimW(o, ha, mi, handDir);
};
const curl = (B: Record<string, THREE.Bone>, sd: string, names: string[], k: number) => { for (const n of names) for (const i of ["01", "02", "03"]) B[`${n}_${i}_${sd}`]?.rotateX(k); };
const v = (x: number, y: number, z: number) => new V3(x, y, z);
const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

type Shot = { pos: V; look: V; fov: number };
export const SHOTS: Record<string, Shot> = {
  hook: { pos: [-0.9, 1.45, -0.4], look: [1.5, 1.3, -1.6], fov: 62 },
  hookIn: { pos: [0.92, 1.42, -1.25], look: [1.38, 1.33, -1.97], fov: 38 },
  room: { pos: [1.15, 1.6, 1.75], look: [0.0, 1.32, -1.6], fov: 58 },
  leak: { pos: [-0.1, 1.25, -0.72], look: [0.56, 0.8, -1.72], fov: 47 },
  swOn: { pos: [1.2, 1.41, -1.45], look: [1.375, 1.362, -1.97], fov: 45 },
  swOff: { pos: [1.16, 1.45, -1.5], look: [1.37, 1.365, -1.97], fov: 51 },
  hook2: { pos: [1.2, 1.95, 2.7], look: [1.45, 0.82, -0.8], fov: 54 },
  boom: { pos: [0.95, 1.55, 2.75], look: [1.45, 0.85, -0.8], fov: 54 },
  doorOpen: { pos: [5.1, 1.55, -0.55], look: [2.25, 1.42, 0.9], fov: 50 },
  swZoom: { pos: [1.2, 1.38, -1.62], look: [1.365, 1.335, -1.97], fov: 38 },
  fishUp: { pos: [0.16, 1.7, -0.85], look: [0.54, 1.93, -1.95], fov: 48 },
  fanStop: { pos: [0.95, 1.6, -0.75], look: [0.56, 1.92, -1.95], fov: 46 },
  dkWide: { pos: [1.5, 1.75, 2.75], look: [0.25, 1.25, -0.8], fov: 54 },
  boomCard: { pos: [0.45, 1.5, -0.7], look: [1.3, 1.36, -1.97], fov: 48 },
  fish: { pos: [0.99, 1.17, -1.18], look: [0.52, 0.94, -1.65], fov: 46 },
  fishFan: { pos: [0.1, 1.15, -0.35], look: [0.56, 1.7, -1.9], fov: 52 },
  enter: { pos: [-0.9, 1.45, -1.2], look: [0.9, 1.2, 0.7], fov: 50 },
  sniff: { pos: [-0.5, 1.56, -0.72], look: [0.72, 1.54, 0.1], fov: 34 },
  press: { pos: [-0.25, 1.5, -0.75], look: [1.48, 1.49, -1.7], fov: 51 },
  after: { pos: [-1.3, 1.0, 1.5], look: [1.3, 0.35, -0.2], fov: 62 },
  after2: { pos: [-0.1, 0.45, 0.75], look: [1.45, 0.14, 0.3], fov: 48 },
  afterSide: { pos: [-1.6, 0.12, -0.3], look: [1.5, 0.12, -0.3], fov: 62 }, // 確認用（本編では使わない）
  dkFace: { pos: [0.35, 1.75, 1.75], look: [0.1, 1.67, -0.6], fov: 40 },
  dkFace2: { pos: [0.75, 1.7, 1.0], look: [0.1, 1.62, -0.6], fov: 46 },
  dkNo: { pos: [0.15, 1.6, -0.25], look: [1.45, 1.58, -1.5], fov: 66 },
  dkNo2: { pos: [1.02, 1.47, -1.3], look: [1.375, 1.27, -1.97], fov: 56 },
  stove: { pos: [0.1, 1.2, -0.9], look: [0.52, 0.8, -1.65], fov: 40 },
  winIn: { pos: [-1.45, 1.62, -1.32], look: [-1.82, 1.66, 0.1], fov: 67 },
  winOut: { pos: [-4.5, 1.25, 0.95], look: [-1.9, 1.56, 0.36], fov: 44 },
  valve: { pos: [-0.45, 1.66, -0.35], look: [1.26, 1.74, -1.62], fov: 66 },
  valveIn: { pos: [0.72, 0.96, -1.24], look: [1.06, 0.84, -1.9], fov: 39 },
  exit: { pos: [6.1, 1.5, 2.35], look: [3.0, 1.42, 0.9], fov: 56 },
  phone: { pos: [8.85, 1.45, 3.0], look: [6.6, 1.62, 1.35], fov: 50 },
  phone2: { pos: [8.15, 1.62, 2.5], look: [6.6, 1.8, 1.35], fov: 50 },
};
const R = Math.PI;
// 冒頭の飛び方：最初の8コマで一気に、そのあとは少しずつ
const hookK = (t: number) => 0.85 * (1 - Math.exp(-t / 0.14)) + 0.15 * Math.min(1, t / 1.3);
// スイッチが画面のどこに写るか（✕の印を重ねるため）
export const swXY = (shot: string): [number, number] => { const S = SHOTS[shot]; const c = new THREE.PerspectiveCamera(S.fov, 1080 / 1920, 0.01, 100); c.position.set(...S.pos); c.lookAt(...S.look); c.updateMatrixWorld(true); const q = new V3(SW[0], SW[1], SW[2]).project(c); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
const Sky: React.FC<{ inside: boolean; burnt: boolean; dim?: boolean }> = ({ inside, burnt, dim }) => {
  const { gl, scene } = useThree();
  useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  gl.toneMappingExposure = burnt ? 0.95 : dim ? 0.55 : 0.8; (scene as any).environmentIntensity = burnt ? 0.25 : inside ? 0.45 : 0.4;
  const tex = useMemo(() => canvasTex(512, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#4b93d6"); g.addColorStop(0.5, "#cfe6f5"); g.addColorStop(1, "#cfe6f5"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); const r = rng(6); for (let i = 0; i < 60; i++) { const x = r() * 512, y = 130 + r() * 100, q = 10 + r() * 26; const k = c.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, "rgba(255,255,255,0.5)"); k.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = k; c.fillRect(0, 0, 512, 512); } }), []);
  return <mesh><sphereGeometry args={[60, 24, 16]} /><meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} /></mesh>;
};
const Outside: React.FC<{ plants: boolean }> = ({ plants }) => {
  const g = useMemo(() => {
    const o = new THREE.Group(); const gr = canvasTex(512, 512, (c) => { const r = rng(2); c.fillStyle = "#5f8a3c"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = `hsla(${85 + r() * 25},45%,${24 + r() * 26}%,0.5)`; c.fillRect(r() * 512, r() * 512, 2, 5); } });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat("#ffffff", 1, 0, rep(gr, 30, 30))); a.rotation.x = -R / 2; a.position.y = -0.02; a.receiveShadow = true; o.add(a);
    const st = mat("#b9b4a9", 0.9); bx(o, st, 0.75, 0.05, 6.2, 2.62, -0.005, 0.5, 0.01); for (let i = 0; i < 10; i++) bx(o, st, 0.62, 0.04, 0.95, 3.4 + i * 0.72, 0, 0.9, 0.015);
    const asp = mat("#55575a", 0.95), met = mat("#c9ccc6", 0.5, 0.2), dkm = mat("#3a3d42", 0.5, 0.4); bx(o, asp, 4, 0.03, 60, 12.9, -0.01, 0); bx(o, mat("#e8e8e2", 0.8), 0.12, 0.032, 60, 11.2, -0.009, 0);
    for (const z of [0.1, 1.7]) { bx(o, mat("#a59f94", 0.9), 0.3, 1.35, 0.3, 10.5, 0.67, z); bx(o, mat("#8d877c", 0.9), 0.36, 0.05, 0.36, 10.5, 1.37, z); }
    bx(o, met, 0.18, 0.34, 0.26, 2.4, 1.05, 1.85, 0.02); bx(o, dkm, 0.01, 0.07, 0.16, 2.495, 1.12, 1.85); for (const z of [1.78, 1.92]) cy(o, met, 0.016, 0.016, 0.9, 2.36, 0.45, z);
    bx(o, met, 0.3, 0.58, 0.8, 2.62, 0.36, -1.1, 0.02); const fn = cy(o, dkm, 0.22, 0.22, 0.01, 2.775, 0.37, -1.0); fn.rotation.z = R / 2;
    const bw = mat("#b7b2a8", 0.95); for (const x of [-7.5, 10.5]) for (let i = -6; i <= 6; i++) for (let k = 0; k < 4; k++) if (x < 0 || Math.abs(i * 0.8 + (k % 2) * 0.4 - 0.9) > 1.1) bx(o, bw, 0.12, 0.19, 0.78, x, 0.1 + k * 0.2, i * 0.8 + (k % 2) * 0.4); for (let i = 0; i < 18; i++) for (let k = 0; k < 4; k++) bx(o, bw, 0.78, 0.19, 0.12, -6 + i * 0.8 + (k % 2) * 0.4, 0.1 + k * 0.2, -5.5);
    for (let i = 0; i < 20; i++) for (let k = 0; k < 4; k++) bx(o, bw, 0.78, 0.19, 0.12, -7 + i * 0.8 + (k % 2) * 0.4, 0.1 + k * 0.2, 7.2);
    const h = mat("#e6dccb", 0.9), rf = mat("#6b4a3c", 0.8), wd = mat("#7f97a6", 0.2, 0.4); for (const [x, z] of [[-14, -4], [-14, 6], [-7.5, 14.5], [0.5, 15.5], [17, -3], [17, 7], [6, -13]]) { bx(o, h, 6, 5, 6, x, 2.5, z); const c = new THREE.Mesh(new THREE.ConeGeometry(5, 2, 4), rf); c.position.set(x, 6, z); c.rotation.y = R / 4; o.add(c); for (const dz of [-1.5, 1.5]) for (const y of [1.5, 3.8]) bx(o, wd, 6.06, 1, 1.1, x, y, z + dz); }
    return o;
  }, []);
  return <group><primitive object={g} />{plants && <><Hedge p={[-4.6, 0, 6.5]} size={[4.6, 0.75, 0.7]} seed={38} /><Hedge p={[-6.9, 0, 0]} size={[0.7, 1.1, 8]} seed={33} /><Hedge p={[9.8, 0, -2.6]} size={[0.7, 1.1, 4.4]} seed={35} /><Hedge p={[9.8, 0, 4.2]} size={[0.7, 1.1, 4]} seed={36} /><Tree p={[7.6, 0, -3.6]} seed={8} h={4.6} /></>}</group>;
};

// なべ：爆発で飛び、床にころがる（k は火がついてからの秒数）
const Pot: React.FC<{ k: number; down: boolean }> = ({ k, down }) => {
  const g = useMemo(() => { const o = new THREE.Group(); const m = mat(down ? "#5a2a22" : "#b23a2e", 0.3, 0.2), b = mat("#17181a", 0.3, 0.3); cy(o, m, 0.105, 0.095, 0.12, 0, 0, 0); cy(o, m, 0.108, 0.108, 0.012, 0, 0.065, 0); cy(o, b, 0.014, 0.018, 0.025, 0, 0.082, 0); for (const x of [-0.12, 0.12]) bx(o, b, 0.05, 0.014, 0.05, x, 0.035, 0, 0.005); return o; }, [down]);
  const q = Math.max(0, k); const p: V = down ? [0.35, 0.11, -0.75] : [0.67 - 0.75 * q, Math.max(0.11, 0.93 + 2.6 * q - 5.2 * q * q), Z0 + 0.38 + 1.5 * q];
  return <primitive object={g} position={p} rotation={down ? [0.2, 0.5, 1.55] : [3.2 * q, 0, 4.2 * q]} />;
};

export const Quality = React.createContext(0.8);
export const KitchenScene: React.FC<{ shot: string; f: number; len?: number; mode?: string; width?: number; height?: number; dpr?: number }> = ({ shot, f, len = 60, mode = "", width = 1080, height = 1920, dpr: dpr0 }) => {
  const qc = React.useContext(Quality); const dpr = dpr0 ?? qc;
  const t = f / 30; const u = Math.min(1, f / Math.max(1, len - 1)); const S0 = SHOTS[shot] ?? SHOTS.room; const S: Shot = mode === "low" ? { ...S0, look: [S0.look[0], S0.look[1] - (shot === "swZoom" ? 0.025 : 0.045), S0.look[2]] } : height < 1200 && shot.startsWith("phone") ? { ...S0 } : shot === "hook" ? { ...S0, look: [S0.look[0], S0.look[1] - 0.12 * hookK(t), S0.look[2] + 0.92 * hookK(t)] } : S0;
  if (height < 1200 && shot.startsWith("phone")) { S.look = [S0.look[0] - 0.26, 1.5, S0.look[2] + 0.36]; } // 比べ画面では、顔を字より上に
  const burnt = shot.startsWith("after"); const outside = ["winOut", "doorOpen", "exit", "phone", "phone2"].includes(shot);
  // 爆発の時刻（秒）。hook は最初から火がついている
  const boom = shot === "hook" ? t * 0.55 + 0.1 : shot === "boomCard" ? (t < 0.75 ? t - 0.75 : (t - 0.75) * 0.6 + 0.02) : shot === "hook2" ? t * 0.42 + 0.12 : shot === "boom" ? t * 0.6 + 0.12 : mode === "boom" ? t - 0.23 : -1;
  const pressed = shot === "hook" || (shot === "boomCard" && t > 0.35) || (shot === "press" && mode === "spark" && t > 0.7) || shot === "hook2" || shot === "boom" || (shot === "swOn" && t > 0.35) || (shot === "swOff" && t < 0.35) || (mode === "boom" && t > 0.13);
  const win = shot === "winIn" ? ease((t - 0.12) / 0.75) : shot === "winOut" ? 0.68 + 0.32 * ease(t / 0.6) : ["valve", "valveIn", "doorOpen", "exit", "phone", "phone2"].includes(shot) ? 1 : 0;
  const valve = shot === "valveIn" ? ease((t - 0.32) / 0.55) : ["exit", "phone", "phone2"].includes(shot) ? 1 : 0;
  const door = shot === "doorOpen" ? ease((t - 0.12) / 0.45) : ["exit", "phone", "phone2"].includes(shot) ? 1 : 0; const fish = shot.startsWith("fish"); const fan = fish ? t * 9 : 0.3;
  const st = useMemo(() => makeRoom({ valve, win, door, fan, sw: pressed ? 1 : 0, burnt, fish }), [valve, win, door, fan, pressed, burnt, fish]);
  const gas = burnt || fish || boom >= 0 || shot === "doorOpen" ? 0 : shot === "room" ? 0.5 + 1.0 * u : ["exit", "phone", "phone2"].includes(shot) ? 0 : ["valve", "valveIn"].includes(shot) ? 0.3 : ["enter", "sniff"].includes(shot) ? 0.6 : shot === "dkWide" ? 1.2 : 0.8;
  const leak = !burnt && !fish && !outside && boom < 0 && !(shot === "valveIn" && valve > 0.6);
  // 倒れた人の下にできる影
  const under = useMemo(() => { const o = new THREE.Group(); const tx = canvasTex(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(0,0,0,0.95)"); q.addColorStop(0.5, "rgba(0,0,0,0.7)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }); const m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }); for (const [w, d, x, z] of [[0.75, 1.5, 1.5, -0.1], [0.65, 1.5, 1.5, -1.2], [0.42, 0.5, 1.45, 0.62], [1.9, 0.42, 1.45, 0.3]]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); a.rotation.x = -Math.PI / 2; a.position.set(x, 0.016 + 0.0005 * w, z); a.renderOrder = 1; o.add(a); } return o; }, []);
  // 男
  let man: React.ReactNode = null; const mk = (clip: string, tt: number, p: V, ry: number, post?: Post, look = 0) => <Person url="tk/char/Superhero_Male_FullBody.gltf" clip={clip} t={tt} p={p} ry={ry} look={look} post={post} hair="#1d1a18" hairUrl="tk/hair/Hair_SimpleParted.fbx" outfit={SUIT} slim />;
  const mp: V = [1.69, 0, -1.46], mry = Math.atan2(-0.93, -0.36);
  const pushPost = (w: number, dx = 0): Post => (o, B) => { curl(B, "r", ["middle", "ring", "pinky"], 0.55); B["index_01_r"]?.rotateX(-0.2); B["index_02_r"]?.rotateX(-0.8); B["index_03_r"]?.rotateX(-0.45); const T = v(SW[0] + dx, SW[1] - 0.02, SW[2] + 0.02); const d = v(-0.55, 0.05, -0.83).normalize(); reach(o, B, "r", T.clone().addScaledVector(d, -0.165), v(0.2, -1, 0.3), d, w); };
  const legs = (w: number): Post => (o, B) => { const L = (x: number, y: number, z: number) => v(x, y, z).transformDirection(o.matrixWorld);
    for (const [a, b, d] of [["thigh_l", "calf_l", [0.1, -0.9, 0.42]], ["calf_l", "foot_l", [0.08, -0.98, 0.12]], ["thigh_r", "calf_r", [-0.14, -0.97, 0.14]], ["calf_r", "foot_r", [-0.1, -0.98, -0.04]]] as [string, string, V][]) { o.updateMatrixWorld(true); const cur = W(B[b]).sub(W(B[a])).normalize(); aimW(o, B[a], B[b], cur.lerp(L(...d), w).normalize()); } };
  if (shot === "hook2" || shot === "boom") { const q = Math.min(1, (t + 0.14) / 0.6), k = Math.pow(q, 0.8); const after = Math.max(0, t - 0.46); const bo = after > 0 ? 0.05 * Math.abs(Math.sin(after * 11)) * Math.exp(-after * 7) : 0;
    man = <group position={[1.5, 0.13 * k + 0.2 * Math.sin(Math.PI * q) + bo, -1.5 + 0.45 * k]} rotation={[1.5 * k, 0, 0.12 * k]}>{mk("Jump_Loop", 0.2 + 0.4 * q, [0, 0, 0], Math.PI + 0.25, legs(1))}</group>; }
  // 冒頭：押した瞬間に爆風でのけぞり、足が浮く（ゆっくり見せる）。足元を軸に回すので、手は最初スイッチに合う
  else if (shot === "hook") { const k = hookK(t);
    man = <group position={[mp[0], 0.28 * Math.sin(R * 0.85 * Math.min(1, t / 1.25)), mp[2] + 0.42 * k]} rotation={[0.8 * k, 0, 0]}><group position={[-mp[0], 0, -mp[2]]}>{mk("Jump_Loop", 0.2 + 0.3 * Math.min(1, t / 1.3), mp, mry + (-R - mry) * 0.6 * k, (o, B) => { pushPost(Math.max(0, 1 - t * 6))(o, B); legs(0.5 * k)(o, B); })}</group></group>; }
  else if (shot === "press" || shot === "hookIn") man = boom > 0.02 ? mk("Hit_Chest", boom, mp, mry, pushPost(Math.max(0, 1 - boom * 2))) : mk("Idle_Loop", t, mp, mry, pushPost(mode === "boom" || mode === "hold" ? 1 : shot === "hookIn" ? 0.965 * ease(t / 0.95) : ease((t - 0.1) / 0.45)));
  else if (shot === "swOn" || shot === "swOff") man = mk("Idle_Loop", t, mp, mry, pushPost((0.9 + 0.1 * ease(t / 0.32)) * (1 - 0.03 * ease((t - 0.42) / 0.3)), shot === "swOff" ? -0.05 : 0));
  else if (shot === "enter") { const x = 1.75 - t * 0.85; man = mk("Walk_Loop", t, [Math.max(0.75, x), 0, 0.75 - t * 0.35], Math.atan2(-0.85, -0.35)); }
  else if (shot === "sniff") man = mk("Idle_Loop", t, [0.75, 0, 0.1], Math.atan2(-0.85, -0.45), (o, B) => { const f0 = v(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)), l0 = v(f0.z, 0, -f0.x); B["Head"].rotateZ(Math.sin(t * 5) * 0.05); const T = W(B["Head"]).addScaledVector(f0, 0.27).addScaledVector(l0, -0.07 + 0.06 * Math.sin(t * 15)).add(v(0, -0.035, 0)); reach(o, B, "r", T, v(0, -1, 0).addScaledVector(l0, -0.6), v(0, 1, 0).addScaledVector(l0, 0.35 + 0.25 * Math.sin(t * 15)).normalize(), ease(t / 0.25)); }, 0.12);
  // 倒れた男：飛ばされて落ちた形のまま（あおむけ、頭は手前）。骨を床と平らにそろえて、頭・手・足が浮かないようにする
  else if (burnt) man = <group position={[1.5, 0.095, -1.05]} rotation={[1.5, 0, 0.12]}>{mk("Jump_Loop", 0.6, [0, 0, 0], Math.PI + 0.25, (o, B) => {
    const ch: [string, string, number][] = [["spine_02", "spine_03", -0.02], ["spine_03", "neck_01", -0.04], ["neck_01", "Head", -0.12], ["thigh_l", "calf_l", -0.05], ["calf_l", "foot_l", -0.04], ["thigh_r", "calf_r", -0.03], ["calf_r", "foot_r", -0.04], ["upperarm_l", "lowerarm_l", -0.1], ["lowerarm_l", "hand_l", 0.06], ["upperarm_r", "lowerarm_r", -0.1], ["lowerarm_r", "hand_r", 0.06]];
    for (const [n] of ch) { const b = B[n]; b.userData.q0 ??= b.quaternion.clone(); b.quaternion.copy(b.userData.q0); } B["Head"].userData.q0 ??= B["Head"].quaternion.clone(); B["Head"].quaternion.copy(B["Head"].userData.q0);
    // 「上」の向き：親の回転がまだ反映されていない時もあるので、いまの親の向きから逆算する
    const up = v(0, 1, 0).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.5, 0, 0.12)).invert()); if (o.parent) up.applyQuaternion(o.parent.getWorldQuaternion(new THREE.Quaternion()));
    for (const [n, c, y] of ch) { o.updateMatrixWorld(true); const d = W(B[c]).sub(W(B[n])).normalize(); d.addScaledVector(up, -d.dot(up)).normalize().addScaledVector(up, y); aimW(o, B[n], B[c], d.normalize()); }
    B["neck_01"].rotateY(-0.3); B["Head"].rotateY(-0.75); })}</group>;
  // 電田計
  let dk: React.ReactNode = null; const D = (clip: string, tt: number, p: V, ry: number, post?: Post) => <Dentakei clip={clip} t={tt} p={p} ry={ry + R} post={(o, B) => { B["Head"].children.forEach((c: any) => { if (!c.isBone) c.visible = shot !== "valveIn"; }); post?.(o, B); }} />;
  const noNo: Post = (o, B) => { B["Head"].rotateY(0.09 * Math.sin(t * 7)); };
  const phonePost: Post = (o, B) => { const f0 = v(-Math.sin(o.rotation.y), 0, -Math.cos(o.rotation.y)), l0 = v(f0.z, 0, -f0.x); const hb = B["Head"]; const hm = hb.children.find((c: any) => c.name === "dentakei_head") as THREE.Mesh; hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox!.clone().applyMatrix4(hm.matrix); const cc = bb.getCenter(new V3()); const T = hb.localToWorld(cc.clone()).addScaledVector(l0, -0.34).addScaledVector(f0, 0.1).add(v(0, 0.02, 0)); reach(o, B, "r", T, v(0, -1, 0).addScaledVector(l0, -0.9), v(0, 1, 0).addScaledVector(l0, 0.15).normalize(), 1);
    let ph = B["hand_r"].getObjectByName("phone") as THREE.Mesh | undefined; if (!ph) { ph = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.19, 0.014, 3, 0.006), mat("#1e8fe0", 0.25, 0.1)); ph.name = "phone"; ph.castShadow = true; B["hand_r"].add(ph); } o.updateMatrixWorld(true); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f0, v(0, 1, 0), f0.clone().cross(v(0, 1, 0)))); const hq = B["hand_r"].getWorldQuaternion(new THREE.Quaternion()).invert(); const ws = B["hand_r"].getWorldScale(new V3()).x; ph.quaternion.copy(hq.multiply(q)); ph.scale.setScalar(1 / ws); ph.position.copy(B["hand_r"].worldToLocal(W(B["hand_r"]).addScaledVector(l0, 0.03).addScaledVector(f0, 0.12).add(v(0, 0.09, 0)))); };
  if (shot.startsWith("dkFace")) dk = D("Idle_Talking_Loop", t, [0.1, 0, -0.6], 0.08);
  else if (shot === "dkWide") dk = D("Walk_Loop", t, [-0.1 + t * 0.75, 0, -0.75 + t * 0.55], Math.atan2(0.75, 0.55) - 0.15);
  else if (shot === "dkNo") dk = D("Idle_Loop", t, [1.72, 0, -1.3], Math.atan2(-0.85, 0.5), noNo);
  else if (shot === "winIn") dk = D("Idle_Loop", t, [-1.38, 0, 0.36], Math.atan2(-0.75, -0.66), (o, B) => { reach(o, B, "l", v(X0 + 0.13, 1.42, 0.7 - win * 0.66), v(0, -1, -0.15), v(-1, 0.1, 0).normalize()); });
  else if (shot === "winOut") dk = D("Idle_Loop", t, [-1.6, 0, 0.4], -R / 2, (o, B) => { const z = 0.72 - win * 0.7; reach(o, B, "r", v(X0 + 0.12, 1.45, z), v(0.2, -1, 0), v(-1, 0.3, 0).normalize()); reach(o, B, "l", v(X0 + 0.12, 1.25, z - 0.05), v(0.2, -1, 0), v(-1, 0.3, 0).normalize()); });
  else if (shot === "valve" || shot === "valveIn") dk = D("Idle_Loop", t, shot === "valve" ? [1.38, 0, -1.46] : [1.47, -0.3, -1.52], shot === "valve" ? Math.atan2(-0.8, 0.32) : Math.atan2(-0.8, -0.35), (o, B) => { const bow = shot === "valve" ? 1.1 : 1.6; B["spine_01"].rotateX(0.2 * bow); B["spine_02"].rotateX(0.16 * bow); const a = -valve * R / 2; const near = shot === "valveIn" ? 0.09 * (1 - ease(t / 0.28)) - 0.055 : 0; if (shot === "valveIn") { const gl = B["hand_r"].children.find((c: any) => /glove/.test(c.name)); if (gl) { gl.userData.s0 ??= gl.scale.clone(); gl.scale.copy(gl.userData.s0).multiplyScalar(0.7); } } reach(o, B, "r", v(VALVE[0] + 0.1 + near - 0.07 * Math.sin(-a), VALVE[1] - 0.07 + 0.05 * Math.sin(-a), VALVE[2] + 0.17), v(0.3, -1, 0.5), v(-0.75, -0.1, -0.5).normalize(), shot === "valve" ? ease(t / 0.4) : 1); });
  else if (shot === "doorOpen") dk = D("Idle_Loop", t, [1.75 + door * 0.35, 0, 0.86], R / 2 - 0.12, (o, B) => { reach(o, B, "l", v(2.06 + door * 0.68, 1.18, 0.62 + door * 0.45), v(0, -1, -0.4), v(1, 0.3, 0).normalize(), 0.95); });
  else if (shot === "exit") dk = D("Walk_Loop", t, [2.0 + t * 1.15, 0.02, 0.9], R / 2 - 0.05);
  else if (shot.startsWith("phone")) dk = D("Idle_Loop", t, [6.6, 0.02, 1.35], Math.atan2(1.65, 1.25) - 0.1, phonePost);
  const fc: V = [0.8, 1.45, -1.45]; const fp = boom >= 0 ? firePuffs(boom, shot === "hook" ? [1.35, 1.45, -1.9] : shot === "hook2" || shot === "boom" ? [0.85, 1.35, -1.85] : shot === "boomCard" ? [1.35, 1.35, -1.85] : fc, S.pos, true) : [];
  const cam: Shot = boom > 0 ? { ...S, pos: [S.pos[0] + Math.sin(f * 7) * 0.02, S.pos[1] + Math.cos(f * 9) * 0.02, S.pos[2]] } : S;
  return (
    <ThreeCanvas width={width} height={height} shadows linear={false} dpr={dpr}>
      <Sky inside={!outside} burnt={burnt} dim={shot.startsWith("sw") || (shot === "boomCard" && boom < 0)} />
      <Cam {...cam} />
      <hemisphereLight args={["#eaf2fb", "#b59a78", burnt ? 0.6 : boom >= 0 ? 0.35 : outside ? 1.0 : 0.85]} />
      <directionalLight position={outside && shot !== "winOut" ? [9, 9, 7] : [-9, 6.5, 4]} intensity={burnt ? 1.1 : boom >= 0 ? 0.7 : 2.4} color="#fff1d8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      {!outside && <pointLight position={[-0.2, 2.2, 0.9]} intensity={burnt ? 1.6 : boom >= 0 ? 0.8 : 3.4} distance={7} color="#fff6e6" />}
      <primitive object={st} />
      <Outside plants={outside || shot === "winIn" || shot === "doorOpen"} />
      {man}{dk}{!fish && <Pot k={boom} down={burnt} />}{burnt && <primitive object={under} />}
      {leak && <Puffs items={leakPuffs(t, 1)} />}
      {gas > 0 && <Puffs items={gasPuffs(t, gas * (shot === "winOut" ? 0.95 : 1), shot === "winIn" ? win * 0.6 : shot === "winOut" ? 0.3 + 0.6 * u : 0)} />}
      {fish && <Puffs items={smokePuffs(t + 3)} />}
      {fish && <Puffs add soft items={Array.from({ length: 14 }, (_, i) => ({ p: [BURN[0] + (i > 6 ? 0.25 : 0) + Math.cos(i * 0.9) * 0.06, 0.868 + 0.006 * Math.sin(t * 20 + i), Z0 + 0.38 + Math.sin(i * 0.9) * 0.06] as V, s: 0.05, o: 0.9, c: "#4a8dff" }))} />}
      {burnt && <Puffs items={Array.from({ length: 18 }, (_, i) => { const q = (t * 0.25 + i / 18) % 1; return { p: [0.5 + Math.sin(i * 2.4) * 1.1, 0.3 + q * 2.1, -1.5 + Math.cos(i * 1.9) * 0.5] as V, s: 0.5 + q * 0.9, o: 0.32 * (1 - q), c: "#3a3734", r: i + t * 0.3 }; })} />}
      {pressed && !shot.startsWith("sw") && boom < (shot === "boomCard" ? 0.04 : 0.3) && <Spark p={[SW[0], SW[1] - 0.02, SW[2] + 0.03]} k={1 - Math.max(0, boom) * 2} s={shot === "boomCard" && boom < 0 ? 0.6 : 1} />}
      {shot === "swZoom" && t > 0.08 && t < 1 && <Spark p={[SW[0], SW[1] - 0.03, SW[2] + 0.03]} k={0.55 + 0.45 * Math.abs(Math.sin(f * 2.3))} s={0.55} />}
      {(shot === "swOn" || shot === "swOff") && t >= 0.35 && t < 0.75 && <Spark p={[SW[0], SW[1] - 0.05, SW[2] + 0.03]} k={1 - (t - 0.35) * 2.2} s={0.62} />}
      {fp.length > 0 && <Puffs items={fp} fire />}
      {fp.length > 0 && <Puffs add soft items={[{ p: shot === "hook" ? [1.5, 1.4, -1.8] : fc, s: 3.2, o: Math.max(0, 0.32 - boom * 0.35), c: "#ff7a1a" }]} />}
      {boom >= 0 && <pointLight position={[0.6, 1.4, -0.9]} intensity={Math.max(0, 7 * (1 - boom))} distance={9} color="#ff9a3c" />}
    </ThreeCanvas>
  );
};

export const GasShot: React.FC<{ shot: string; mode?: string; len?: number; q?: number }> = ({ shot, mode, len, q }) => { const f = useCurrentFrame(); return <AbsoluteFill><KitchenScene shot={shot} f={f} mode={mode} len={len} dpr={q ?? 0.8} /></AbsoluteFill>; };
