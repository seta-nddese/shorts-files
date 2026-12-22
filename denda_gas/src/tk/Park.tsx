// 雷の回：雨の公園（木・草・空・雨・稲妻）。木と草はすべてコードで作る（外の素材なし）
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cam, Person, Dentakei, SUIT, Car } from "./Proto";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// 決まった乱数（毎回同じ絵になる）
export const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

// ===== 公園の図面 =====
// 遊歩道の上の点：al＝道にそった位置、of＝道の右へのずれ（m）
export const PATH_RY = 0.35;
const onPath = (al: number, of = 0): [number, number] => [6.57 + Math.sin(PATH_RY) * al + Math.cos(PATH_RY) * of, 4.7 + Math.cos(PATH_RY) * al - Math.sin(PATH_RY) * of];
// 枝道：入口→木のよこ→すべり台／遊歩道→トイレ／遊歩道→ブランコ／遊歩道→すべり台
const LANES: { w: number; pts: [number, number][] }[] = [
  { w: 1.5, pts: [[-7.8, 1.8], [-4.9, 1.5], [-4.0, -4.0], [-3.4, -7.4]] },
  { w: 1.5, pts: [[-7.8, 4.5], [-6.2, 4.3], [-4.9, 1.5]] },
  { w: 1.6, pts: [onPath(-10.5, 1.0), [12.85, -7.9]] },
  { w: 1.4, pts: [onPath(-17, 1.0), [6.6, -14.0]] },
  { w: 1.4, pts: [onPath(-15, -1.0), [-2.0, -9.2]] },
];
// 土の広場（遊具の下）とトイレの前のたたき
const PADS: { p: [number, number]; ry: number; w: number; d: number; soil: boolean }[] = [
  { p: [-3.05, -8.95], ry: 0.4, w: 3.6, d: 5.6, soil: true },
  { p: [8.4, -14.6], ry: 0.1, w: 5.4, d: 4.2, soil: true },
  { p: [13.0, -8.15], ry: -0.5, w: 4.8, d: 1.6, soil: false },
];
// 縁石の切れ目（枝道がつながる所）：[al の中心, 半分の幅]
const CURB_R: [number, number][] = [[-10.5, 0.85], [-17, 0.8]], CURB_L: [number, number][] = [[-15, 0.8]];
const onHard = (x: number, z: number) => {
  for (const l of LANES) for (let i = 0; i < l.pts.length - 1; i++) {
    const [ax, az] = l.pts[i], [bx, bz] = l.pts[i + 1]; const L2 = (bx - ax) ** 2 + (bz - az) ** 2; const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L2));
    if (Math.hypot(x - ax - (bx - ax) * k, z - az - (bz - az) * k) < l.w / 2 + 0.03) return true;
  }
  return PADS.some((q) => { const dx = x - q.p[0], dz = z - q.p[1], c = Math.cos(q.ry), n = Math.sin(q.ry); return Math.abs(dx * c - dz * n) < q.w / 2 && Math.abs(dx * n + dz * c) < q.d / 2; });
};

// 木の皮
const barkTex = () => canvasTex(256, 512, (c) => {
  const r = rng(7); c.fillStyle = "#4a3f36"; c.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 256, y = r() * 512, l = 10 + r() * 60, v = 40 + r() * 50;
    c.strokeStyle = `rgba(${v},${v * 0.85},${v * 0.72},${0.35 + r() * 0.4})`; c.lineWidth = 1 + r() * 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y + l); c.stroke();
  }
});
// 葉のかたまり（1枚の板に小さな葉をたくさん描く。すき間は透明）
const leafTex = () => canvasTex(256, 256, (c) => {
  const r = rng(11); c.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 110;
    const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d;
    const g = 70 + r() * 60, rr = 25 + r() * 35;
    c.fillStyle = `rgb(${rr},${g},${20 + r() * 25})`;
    c.save(); c.translate(x, y); c.rotate(r() * Math.PI); c.beginPath(); c.ellipse(0, 0, 9 + r() * 5, 4 + r() * 2, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(20,40,10,0.5)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); c.restore();
  }
});
// 芝生
const grassTex = () => canvasTex(512, 512, (c) => {
  const r = rng(3); c.fillStyle = "#3d5228"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const x = r() * 512, y = r() * 512, g = 60 + r() * 50;
    c.strokeStyle = `rgba(${30 + r() * 30},${g},${20 + r() * 15},0.6)`; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 6); c.stroke();
  }
});

// 木：枝を重ねて作る
export const Tree: React.FC<{ p?: [number, number, number]; seed?: number; h?: number; far?: boolean }> = ({ p = [0, 0, 0], seed = 5, h = 9, far = false }) => {
  const obj = useMemo(() => {
    const r = rng(seed); const g = new THREE.Group();
    const bark = new THREE.MeshStandardMaterial({ map: barkTex(), roughness: 0.95, color: "#cfc6bc" });
    const leafM = new THREE.MeshStandardMaterial({ map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, color: "#9fb08a" });
    const tips: THREE.Vector3[] = [];
    let first = true;
    const branch = (start: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
      const pts = [start.clone()]; let cur = start.clone(); const d = dir.clone();
      for (let i = 1; i <= 4; i++) {
        d.add(new THREE.Vector3((r() - 0.5) * 0.25, (r() - 0.3) * 0.12, (r() - 0.5) * 0.25)).normalize();
        cur = cur.clone().addScaledVector(d, len / 4); pts.push(cur);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      if (first) { first = false; TRUNK[seed] = curve.getPoints(12).map((v) => v.clone()); }
      const trunk = depth === 3 && start.y < 0; const TS = trunk ? 40 : 10, RS = trunk ? 20 : 10;
      const geo = new THREE.TubeGeometry(curve, TS, rad, RS, false);
      // 先へ行くほど細く
      const pos = geo.attributes.position as THREE.BufferAttribute; const segs = TS + 1, rs = RS + 1;
      for (let i = 0; i < segs; i++) {
        const k = i / (segs - 1); const c = curve.getPoint(k); const s = 1 - k * 0.55; const fl = trunk ? Math.exp(-Math.max(0, c.y) / (h * 0.032)) : 0;
        for (let j = 0; j < rs; j++) { const idx = i * rs + j; const v = new THREE.Vector3().fromBufferAttribute(pos, idx).sub(c).multiplyScalar(s * (1 + fl * (0.75 + 0.22 * Math.cos((j / RS) * Math.PI * 2 * 5)))).add(c); pos.setXYZ(idx, v.x, v.y, v.z); }
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, bark); m.castShadow = true; m.receiveShadow = true; g.add(m);
      if (depth === 0) { tips.push(cur); return; }
      const n = depth >= 3 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const k = 0.45 + r() * 0.55; const sp = curve.getPoint(k);
        const nd = d.clone().add(new THREE.Vector3((r() - 0.5) * 1.6, 0.35 + r() * 0.5, (r() - 0.5) * 1.6)).normalize();
        branch(sp, nd, len * (0.55 + r() * 0.2), rad * 0.5, depth - 1);
      }
      if (depth <= 1) tips.push(cur);
    };
    // 幹
    branch(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0, 1, 0), h * 0.42, h * 0.035, 3);
    // 葉
    CANOPY[seed] = Math.max(...tips.map((v) => Math.hypot(v.x, v.z))) + 0.9;
    const per = 34; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 1.1), leafM, tips.length * per);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
    const col = new THREE.Color();
    for (const tp of tips) for (let i = 0; i < per; i++) {
      const v = new THREE.Vector3(r() - 0.5, (r() - 0.35) * 0.8, r() - 0.5).normalize().multiplyScalar(Math.pow(r(), 0.5) * 1.3);
      e.set(r() * Math.PI, r() * Math.PI, r() * Math.PI); q.setFromEuler(e);
      const s = 0.7 + r() * 0.7;
      M.compose(tp.clone().add(v), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(k, M);
      const sh = 0.65 + 0.35 * Math.min(1, Math.max(0, (v.y + 0.6)));
      im.setColorAt(k, col.setRGB(sh, sh, sh)); k++;
    }
    im.castShadow = true; im.receiveShadow = true; g.add(im);
    // 影の計算の範囲（中心から14m）の外の木は、影の計算をしない（見た目は同じで速い）
    if (far && !(globalThis as any).__noopt) g.traverse((m: any) => { m.castShadow = false; });
    return g;
  }, [seed, h]);
  return <primitive object={obj} position={p} />;
};

// 草の葉（カメラの近くだけ）
const GrassBlades: React.FC<{ n?: number; area?: number }> = ({ n = 57000, area = 18 }) => {
  const obj = useMemo(() => {
    const r = rng(21); const pos: number[] = [], col: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = (r() - 0.5) * area + 1.5, z = (r() - 0.5) * area + 5, h = 0.04 + r() * 0.06, w = 0.008, a = r() * Math.PI;
      // 遊歩道（中心 [3,6]、向き0.35、幅2.2）の上には生やさない
      const dx0 = x - 6.57, dz0 = z - 4.7; const across = Math.abs(dx0 * Math.cos(0.35) - dz0 * Math.sin(0.35)); if (across < 1.25 || onHard(x, z)) continue;
      const dx = Math.cos(a) * w, dz = Math.sin(a) * w, bx = (r() - 0.5) * 0.04, bz = (r() - 0.5) * 0.04;
      pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + bx, h, z + bz);
      const g = 0.22 + r() * 0.14, c0 = [0.09, g * 0.5, 0.05], c1 = [0.14, g * 0.8, 0.08];
      col.push(...c0, ...c0, ...c1);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 })); m.receiveShadow = true; return m;
  }, [n, area]);
  return <primitive object={obj} />;
};

// 雨（線を落とす。時刻で位置が決まる）
const Rain: React.FC<{ t: number; n?: number; c: [number, number, number] }> = ({ t, n = 5000, c }) => {
  const { geo, base } = useMemo(() => {
    const r = rng(99); const base = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { base[i * 4] = (r() - 0.5) * 30; base[i * 4 + 1] = r() * 14; base[i * 4 + 2] = (r() - 0.5) * 30; base[i * 4 + 3] = 0.8 + r() * 0.4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3)); return { geo, base };
  }, [n]);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const x = base[i * 4] + c[0], z = base[i * 4 + 2] + c[2]; const sp = 9 * base[i * 4 + 3];
    const y = ((base[i * 4 + 1] - t * sp) % 14 + 14) % 14;
    p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.03, y + 0.35, z);
  }
  p.needsUpdate = true;
  return <lineSegments geometry={geo}><lineBasicMaterial color="#c9d2dc" transparent opacity={0.35} /></lineSegments>;
};

// 稲妻（ギザギザの線を光らせる）
export const TRUNK: Record<number, THREE.Vector3[]> = {};
export const CANOPY: Record<number, number> = {};
export const Bolt: React.FC<{ from: [number, number, number]; to: [number, number, number]; seed?: number; on: number; depth?: number; rad?: number; wig?: number; light?: boolean; path?: THREE.Vector3[] }> = ({ from, to, seed = 1, on, depth = 1, rad = 0.045, wig = 1, light = true, path }) => {
  const meshes = useMemo(() => {
    const r = rng(seed); const out: THREE.Mesh[] = [];
    const core = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, depthTest: false });
    const glow1 = new THREE.MeshBasicMaterial({ color: "#cdd6ff", transparent: true, opacity: 0.28, toneMapped: false, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    const glow2 = new THREE.MeshBasicMaterial({ color: "#8c9cff", transparent: true, opacity: 0.07, toneMapped: false, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    // 中点をずらして、角ばったギザギザにする（本物の稲妻の形）
    const jag = (a: THREE.Vector3, b: THREE.Vector3, amp: number, lv: number): THREE.Vector3[] => {
      if (lv === 0) return [a, b];
      const L = a.distanceTo(b); const d = b.clone().sub(a).normalize();
      const p1 = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(d).normalize();
      const m = a.clone().lerp(b, 0.35 + r() * 0.3).addScaledVector(p1, (r() - 0.5) * L * amp);
      const left = jag(a, m, amp, lv - 1); const right = jag(m, b, amp, lv - 1);
      return [...left.slice(0, -1), ...right];
    };
    const tube = (pts: THREE.Vector3[], rr: number, bright: number) => {
      const cp = new THREE.CurvePath<THREE.Vector3>(); for (let i = 0; i < pts.length - 1; i++) cp.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
      const n = (pts.length - 1) * 2;
      out.push(new THREE.Mesh(new THREE.TubeGeometry(cp as any, n, rr, 4), core));
      const g1 = glow1.clone(); g1.opacity *= bright; out.push(new THREE.Mesh(new THREE.TubeGeometry(cp as any, n, rr * 4, 5), g1));
      const g2 = glow2.clone(); g2.opacity *= bright; out.push(new THREE.Mesh(new THREE.TubeGeometry(cp as any, n, rr * 12, 6), g2));
    };
    const bolt = (a: THREE.Vector3, b: THREE.Vector3, rr: number, lv: number, bright: number) => {
      // 目的地へ向かいながら向きを変えて進む。大きな折れ→その間を細かく折る（2段）
      const walk = (p0: THREE.Vector3, p1: THREE.Vector3, seg: number, nmin: number, nmax: number, k: number) => {
        const L = p0.distanceTo(p1); const N = Math.min(nmax, Math.max(nmin, Math.round(L / seg))); const st = L / N;
        const ps = [p0.clone()]; let cur = p0.clone();
        for (let i = 1; i < N; i++) {
          const d = p1.clone().sub(cur).normalize();
          const rnd = new THREE.Vector3(r() - 0.5, (r() - 0.5) * 0.5, r() - 0.5).multiplyScalar(k * wig);
          cur = cur.clone().addScaledVector(d.add(rnd).normalize(), st * (0.6 + r() * 0.8)); ps.push(cur);
        }
        ps.push(p1.clone()); return ps;
      };
      const Lb = a.distanceTo(b); const coarse = walk(a, b, Math.min(1.6, Lb / 5), 4, 34, 1.8);
      const pts: THREE.Vector3[] = [coarse[0]];
      for (let i = 0; i < coarse.length - 1; i++) pts.push(...walk(coarse[i], coarse[i + 1], Math.min(0.3, Lb / 40), 4, 8, 2.6).slice(1));
      tube(pts, rr, bright);
      if (lv <= 0) return;
      const nb = lv >= 3 ? 9 : lv >= 2 ? 5 : 3;
      for (let i = 0; i < nb; i++) {
        const k = Math.floor((0.1 + r() * 0.7) * (pts.length - 1)); const s0 = pts[k];
        const rest = s0.distanceTo(b); const dir = b.clone().sub(s0).normalize();
        const side = new THREE.Vector3(r() - 0.5, (r() - 0.5) * 0.4, r() - 0.5).normalize();
        const e = s0.clone().addScaledVector(dir.add(side.multiplyScalar(1.1)).normalize(), rest * (0.15 + r() * 0.25));
        bolt(s0, e, rr * 0.55, lv - 1, bright * 0.75);
      }
    };
    if (path) { for (let i = 0; i < path.length - 1; i++) tube(jag(path[i], path[i + 1], 0.45, 3), rad, 1); }
    else bolt(new THREE.Vector3(...from), new THREE.Vector3(...to), rad, depth + 1, 1);
    out.forEach((m) => (m.renderOrder = 10));
    return out;
  }, [seed, from.join(), to.join(), depth, rad, wig, path ? path.length : 0]);
  if (on <= 0) return null;
  return <group>{meshes.map((m, i) => <primitive key={i} object={m} />)}{light && <pointLight position={to} intensity={140 * on} distance={60} color="#e4e9ff" />}</group>;
};

const Sky: React.FC<{ flash: number }> = ({ flash }) => {
  const { gl, scene } = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as any).environmentIntensity = 0.35;
  }, [gl, scene]);
  const tex = useMemo(() => canvasTex(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#262a31"); g.addColorStop(0.45, "#4b5059"); g.addColorStop(0.62, "#6c727a"); g.addColorStop(1, "#6c727a");
    c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    const r = rng(77);
    for (let i = 0; i < 260; i++) {
      const x = r() * 1024, y = 40 + r() * 230, rad = 30 + r() * 90, v = r() < 0.5 ? 30 : 110;
      const gr = c.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${v},${v + 4},${v + 10},${0.18 + r() * 0.2})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, rad * 1.8, rad * 0.6, 0, 0, Math.PI * 2); c.fill();
    }
  }), []);
  const fc = new THREE.Color("#5e646c").lerp(new THREE.Color("#c8d0e0"), flash);
  scene.fog = new THREE.Fog(fc, 18, 75);
  return <mesh scale={[-1, 1, 1]}><sphereGeometry args={[90, 32, 16]} /><meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} color={new THREE.Color(1, 1, 1).lerp(new THREE.Color(2.2, 2.3, 2.6), flash)} /></mesh>;
};

// 水たまり：形はふぞろい、ふちはぼかし、水面は空の色。雨つぶの輪が広がる
const puddleTex = (seed: number) => canvasTex(256, 256, (c) => {
  const r = rng(seed); const ph = Array.from({ length: 4 }, () => r() * 6.28), am = [0.13, 0.09, 0.06, 0.05];
  const blob = (R: number) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * Math.PI * 2; let k = 1; for (let j = 0; j < 4; j++) k += am[j] * Math.sin((j + 2) * a + ph[j]); c.lineTo(128 + Math.cos(a) * R * k, 128 + Math.sin(a) * R * k); } c.closePath(); };
  c.clearRect(0, 0, 256, 256);
  // 影の輪や模様をつけると石に見える。空の色を映した、平らで明るい灰色だけにする
  c.filter = "blur(14px)"; c.fillStyle = "rgba(60,61,62,0.22)"; blob(96); c.fill();
  c.filter = "blur(2px)"; c.fillStyle = "rgba(176,181,187,0.6)"; blob(84); c.fill();
  c.filter = "none";
});
const PUDDLES: { p: [number, number]; ry: number; a: number; b: number }[] = [
  // 水は縁石のそばの低い所にたまる
  { p: onPath(0.3, 0.6), ry: PATH_RY, a: 1.15, b: 0.38 }, { p: onPath(6.2, -0.58), ry: PATH_RY, a: 1.3, b: 0.4 },
  { p: onPath(-6.8, -0.6), ry: PATH_RY, a: 1.2, b: 0.38 }, { p: onPath(-13.6, 0.6), ry: PATH_RY, a: 1.4, b: 0.4 },
  { p: [-9.42, 7.4], ry: 0, a: 1.9, b: 0.32 }, { p: [-9.45, -3.4], ry: 0, a: 1.6, b: 0.3 },
];
const Puddles: React.FC<{ t: number; flash: number; far?: boolean }> = ({ t, flash, far }) => {
  const tx = useMemo(() => [5, 23, 61].map(puddleTex), []);
  const lit = (far ? 0.47 : 0.56) + flash * 0.9;
  return <group>{PUDDLES.map((q, i) => (
    <group key={i} position={[q.p[0], 0.036, q.p[1]]} rotation={[0, q.ry, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[q.b * 2.9, q.a * 2.9, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={tx[i % 3]} transparent depthWrite={false} color={new THREE.Color(lit, lit, lit)} /></mesh>
      {Array.from({ length: far ? 4 : 7 }, (_, j) => {
        const u = t * 1.9 + j * 0.377 + i * 0.21, n = Math.floor(u), k = u - n; const hs = (v: number) => { const q = Math.sin(v) * 43758.5453; return q - Math.floor(q); }; const a = hs(n * 12.99 + j * 78.23 + i * 37.72 + 1.3) * Math.PI * 2, d = Math.sqrt(hs(n * 39.35 + j * 11.14 + i * 83.16 + 4.7)) * 0.68;
        return <mesh key={j} rotation={[-Math.PI / 2, 0, 0]} position={[Math.cos(a) * d * q.b, 0.004, Math.sin(a) * d * q.a]} scale={0.02 + k * (far ? 0.17 : 0.11)}><ringGeometry args={[far ? 0.74 : 0.84, 1, 24]} /><meshBasicMaterial color="#dfe6ee" transparent opacity={(far ? 0.95 : 0.6) * (1 - k)} depthWrite={false} /></mesh>;
      })}
    </group>))}</group>;
};
const flat = (x: number, z: number, y: number, ry: number, w: number, d: number, mat: React.ReactNode, key: string) => <mesh key={key} position={[x, y, z]} rotation={[-Math.PI / 2, 0, ry]} receiveShadow><planeGeometry args={[w, d]} />{mat}</mesh>;
const Ground: React.FC<{ t: number; flash: number; far?: boolean }> = ({ t, flash, far }) => {
  const tex = useMemo(() => { const t = grassTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t; }, []);
  const soil = useMemo(() => { const x = canvasTex(256, 256, (c) => { const r = rng(9); c.fillStyle = "#6d5c48"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { const v = r() * 60 - 30; c.fillStyle = `rgba(${105 + v},${88 + v},${68 + v},0.5)`; c.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); } }); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(3, 3); return x; }, []);
  const pave = <meshStandardMaterial color="#6b675f" roughness={0.3} metalness={0.15} />;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial map={tex} roughness={0.4} metalness={0.08} color="#a9b498" /></mesh>
      {/* 遊歩道 */}
      {flat(...onPath(-2), 0.03, PATH_RY, 2.2, 84, <meshStandardMaterial color="#5a5752" roughness={0.18} metalness={0.25} />, "path")}
      {/* 枝道（つなぎ目は丸） */}
      {LANES.map((l, i) => <group key={i}>{l.pts.map((q, j) => {
        const n = l.pts[j + 1]; const y = 0.02 + i * 0.001;
        return <group key={j}>
          {j > 0 && n && <mesh position={[q[0], y, q[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[l.w / 2, 32]} />{pave}</mesh>}
          {n && flat((q[0] + n[0]) / 2, (q[1] + n[1]) / 2, y, Math.atan2(n[0] - q[0], n[1] - q[1]), l.w, Math.hypot(n[0] - q[0], n[1] - q[1]), pave, "l")}
        </group>;
      })}</group>)}
      {/* 広場と木のふち */}
      {PADS.map((q, i) => <group key={"p" + i} position={[q.p[0], 0, q.p[1]]} rotation={[0, q.ry, 0]}>
        {flat(0, 0, 0.028, 0, q.w, q.d, q.soil ? <meshStandardMaterial map={soil} roughness={0.55} /> : pave, "f")}
        {q.soil && ([[q.w, 0.1, 0, q.d / 2], [q.w, 0.1, 0, -q.d / 2], [0.1, q.d, q.w / 2, 0], [0.1, q.d, -q.w / 2, 0]] as number[][]).map(([w, d, x, z], j) => <mesh key={j} position={[x, 0.02, z]} receiveShadow><boxGeometry args={[w, 0.05, d]} /><meshStandardMaterial color="#5a4634" roughness={0.7} /></mesh>)}
      </group>)}
      <Puddles t={t} flash={flash} far={far} />
    </group>
  );
};


// ===== 公園のまわり（すべてコードで作る） =====
export const M = (c: string, r = 0.6, m = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const box = (g: THREE.Group, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
export const cyl = (g: THREE.Group, mat: THREE.Material, r1: number, r2: number, h: number, x: number, y: number, z: number, seg = 12) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
export const Obj: React.FC<{ make: () => THREE.Object3D; p?: [number, number, number]; ry?: number }> = ({ make, p = [0, 0, 0], ry = 0 }) => {
  const o = useMemo(make, []); return <primitive object={o} position={p} rotation={[0, ry, 0]} />;
};

// ベンチ（木の板＋鉄の脚）
const makeBench = () => {
  const g = new THREE.Group(); const wood = M("#7a5a3c", 0.55, 0.05), iron = M("#2b2d30", 0.45, 0.6);
  for (let i = 0; i < 4; i++) box(g, wood, 1.8, 0.035, 0.09, 0, 0.45, -0.18 + i * 0.12);
  for (let i = 0; i < 3; i++) { const b = box(g, wood, 1.8, 0.09, 0.03, 0, 0.62 + i * 0.12, -0.26); b.rotation.x = -0.15; }
  for (const x of [-0.75, 0.75]) { box(g, iron, 0.05, 0.45, 0.05, x, 0.225, 0.15); box(g, iron, 0.05, 0.85, 0.05, x, 0.42, -0.25); box(g, iron, 0.05, 0.05, 0.45, x, 0.43, -0.05); }
  return g;
};
// 街灯
const makeLamp = () => {
  const g = new THREE.Group(); const p = M("#3a3d42", 0.4, 0.7);
  cyl(g, p, 0.05, 0.07, 4, 0, 2, 0); cyl(g, p, 0.12, 0.14, 0.25, 0, 0.12, 0);
  const arm = box(g, p, 0.6, 0.05, 0.05, 0.28, 4.0, 0);
  const head = box(g, p, 0.45, 0.08, 0.22, 0.55, 3.98, 0);
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: "#fff6dd", emissive: "#ffe9b8", emissiveIntensity: 1.2 })); lens.position.set(0.55, 3.93, 0); g.add(lens);
  void arm; void head; return g;
};
// 電柱（コンクリート柱＋腕木＋がいし）
const makePole = () => {
  const g = new THREE.Group(); const c = M("#9a9790", 0.8, 0.0), dark = M("#3c3c3c", 0.5, 0.3), ins = M("#e6e3dc", 0.3, 0.0);
  cyl(g, c, 0.13, 0.2, 12, 0, 6, 0, 16);
  for (const y of [10.6, 11.4]) { box(g, dark, 1.6, 0.08, 0.08, 0, y, 0); for (const x of [-0.65, 0, 0.65]) cyl(g, ins, 0.04, 0.05, 0.12, x, y + 0.1, 0, 8); }
  const tr = cyl(g, M("#7f8a8c", 0.5, 0.4), 0.25, 0.25, 0.8, 0.35, 8.6, 0, 14); void tr;
  // 足場のくい
  for (let i = 0; i < 8; i++) { const b = box(g, dark, 0.25, 0.025, 0.025, 0.12 * (i % 2 ? 1 : -1), 2.4 + i * 0.4, 0); b.rotation.y = i % 2 ? 0 : Math.PI; }
  return g;
};
// 電線（2本の電柱のあいだをたるませる）
const Wires: React.FC<{ a: [number, number, number]; b: [number, number, number] }> = ({ a, b }) => {
  const o = useMemo(() => {
    const g = new THREE.Group(); const mat = new THREE.LineBasicMaterial({ color: "#1c1c1c" });
    for (const y of [10.7, 11.5]) for (const x of [-0.65, 0, 0.65]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(new THREE.Vector3(a[0] + x + (b[0] - a[0]) * k, y - 0.9 * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k)); }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    }
    return g;
  }, []);
  return <primitive object={o} />;
};
// すべり台
const makeSlide = () => {
  const g = new THREE.Group(); const red = M("#b8382f", 0.45, 0.2), st = M("#c9ccd0", 0.3, 0.8), yel = M("#d9a92b", 0.5, 0.1);
  for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) cyl(g, yel, 0.04, 0.04, 2.0, x, 1.0, z, 8);
  box(g, red, 0.95, 0.06, 0.95, 0, 1.5, 0);
  const sl = box(g, st, 0.55, 0.04, 2.8, 0, 0.82, 1.65); sl.rotation.x = 0.55;
  for (const x of [-0.29, 0.29]) { const r = box(g, red, 0.04, 0.18, 2.8, x, 0.9, 1.65); r.rotation.x = 0.55; }
  for (const x of [-0.26, 0.26]) { const q = box(g, st, 0.04, 1.62, 0.05, x, 0.77, -0.76); q.rotation.x = 0.31; }
  for (let i = 0; i < 6; i++) box(g, st, 0.5, 0.03, 0.08, 0, 0.25 * i + 0.2, -1.0 + i * 0.08);
  return g;
};
// ブランコ
const makeSwing = () => {
  const g = new THREE.Group(); const fr = M("#2f6f8f", 0.45, 0.4), ch = M("#8b8f94", 0.35, 0.8), seat = M("#222", 0.6, 0.1);
  for (const x of [-1.6, 1.6]) for (const s of [-1, 1]) { const l = cyl(g, fr, 0.05, 0.05, 2.7, x, 1.24, s * 0.55, 8); l.rotation.x = -s * 0.41; }
  const top = cyl(g, fr, 0.05, 0.05, 3.3, 0, 2.48, 0, 8); top.rotation.z = Math.PI / 2;
  for (const x of [-0.7, 0.7]) { for (const dx of [-0.2, 0.2]) cyl(g, ch, 0.014, 0.014, 2.0, x + dx, 1.45, 0, 4); box(g, seat, 0.48, 0.04, 0.18, x, 0.44, 0); }
  return g;
};
// 公衆トイレ（コンクリートの小さな建物）
const makeRestroom = () => {
  const g = new THREE.Group(); const wall = M("#c8c2b6", 0.85, 0), roof = M("#5d5f63", 0.6, 0.2), door = M("#6b7480", 0.5, 0.3), tile = M("#a89f90", 0.8, 0);
  box(g, wall, 4.2, 2.8, 3.2, 0, 1.4, 0); box(g, roof, 4.8, 0.2, 3.8, 0, 2.9, 0); box(g, tile, 4.22, 0.6, 3.22, 0, 0.3, 0);
  for (const x of [-1.0, 1.0]) box(g, door, 0.85, 2.0, 0.05, x, 1.0, 1.61);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4), new THREE.MeshStandardMaterial({ map: canvasTex(280, 80, (c) => { c.fillStyle = "#1f4f8a"; c.fillRect(0, 0, 280, 80); c.fillStyle = "#fff"; c.font = "bold 44px sans-serif"; c.textAlign = "center"; c.fillText("WC", 140, 58); }) }));
  sign.position.set(0, 2.45, 1.62); g.add(sign);
  for (const x of [-1.9, 1.9]) box(g, M("#9ca3a8", 0.3, 0.2), 0.5, 0.4, 0.05, x, 2.2, 1.61);
  return g;
};
// ゴミ箱・看板
const makeBin = () => { const g = new THREE.Group(); cyl(g, M("#3d5a3d", 0.5, 0.4), 0.26, 0.24, 0.85, 0, 0.43, 0, 16); cyl(g, M("#2b2b2b", 0.4, 0.5), 0.28, 0.28, 0.06, 0, 0.88, 0, 16); return g; };
const makeSign = () => {
  const g = new THREE.Group(); const post = M("#5b4a3a", 0.7, 0);
  for (const x of [-0.45, 0.45]) box(g, post, 0.08, 1.02, 0.08, x, 0.51, 0);
  const t = canvasTex(512, 256, (c) => { c.fillStyle = "#f1ede2"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#5b4a3a"; c.lineWidth = 14; c.strokeRect(0, 0, 512, 256); c.fillStyle = "#2c3a2c"; c.font = "bold 76px 'Noto Sans JP', sans-serif"; c.textAlign = "center"; c.fillText("みどり公園", 256, 150); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.06), [M("#5b4a3a"), M("#5b4a3a"), M("#5b4a3a"), M("#5b4a3a"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })]);
  b.position.set(0, 1.35, 0); b.castShadow = true; g.add(b); return g;
};
// 低い鉄のさく
const makeFence = (len: number, gaps: [number, number][] = []) => {
  const g = new THREE.Group(); const m = M("#4a4f55", 0.4, 0.6);
  const inGap = (z: number) => gaps.some(([a, b]) => z > a - 0.05 && z < b + 0.05);
  for (let z = -len / 2; z <= len / 2; z += 2) if (!inGap(z)) cyl(g, m, 0.03, 0.03, 0.9, 0, 0.45, z, 6);
  const cuts = [-len / 2, ...gaps.flat(), len / 2];
  for (let i = 0; i < cuts.length; i += 2) {
    const a = cuts[i], b = cuts[i + 1]; if (b - a < 0.01) continue;
    if (i > 0) cyl(g, m, 0.04, 0.04, 0.95, 0, 0.47, a, 6);
    if (i + 2 < cuts.length) cyl(g, m, 0.04, 0.04, 0.95, 0, 0.47, b, 6);
    for (const y of [0.3, 0.85]) { const r = cyl(g, m, 0.025, 0.025, b - a, 0, y, (a + b) / 2, 6); r.rotation.x = Math.PI / 2; }
  }
  return g;
};
// 生け垣（箱の中に葉の板をつめる）
export const Hedge: React.FC<{ p: [number, number, number]; size: [number, number, number]; seed?: number }> = ({ p, size, seed = 31 }) => {
  const o = useMemo(() => {
    const r = rng(seed); const leafM = new THREE.MeshStandardMaterial({ map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, color: "#8aa070" });
    const n = Math.floor(size[0] * size[1] * size[2] * 90) + 40;
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 0.55), leafM, n); const Mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); Mx.compose(new THREE.Vector3((r() - 0.5) * size[0], r() * size[1], (r() - 0.5) * size[2]), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, Mx); }
    im.castShadow = true; im.receiveShadow = true;
    const g = new THREE.Group(); g.add(im);
    const core = new THREE.Mesh(new THREE.BoxGeometry(size[0] * 0.85, size[1] * 0.85, size[2] * 0.85), M("#22301a", 1, 0)); core.position.y = size[1] * 0.45; g.add(core);
    return g;
  }, []);
  return <primitive object={o} position={p} />;
};
// 遠くの建物（窓の模様）
export const makeBuilding = (w: number, h: number, d: number, seed: number, col: string) => {
  const r = rng(seed); const floors = Math.max(2, Math.round(h / 3)); const cols = Math.max(2, Math.round(w / 2.2));
  const t = canvasTex(256, 512, (c) => {
    c.fillStyle = col; c.fillRect(0, 0, 256, 512);
    const fw = 256 / cols, fh = 512 / floors;
    for (let i = 0; i < floors; i++) for (let j = 0; j < cols; j++) {
      const lit = r() < 0.35; const x = j * fw + fw * 0.2, y = i * fh + fh * 0.22, ww = fw * 0.6, hh = fh * 0.5;
      c.fillStyle = "#e8e6e0"; c.fillRect(x - 3, y - 3, ww + 6, hh + 6);
      c.fillStyle = lit ? "#e9d9a8" : "#3a4048"; c.fillRect(x, y, ww, hh);
      if (!lit) { c.fillStyle = "rgba(160,175,190,0.25)"; c.fillRect(x, y, ww * 0.45, hh); }
      if (lit && r() < 0.6) { c.fillStyle = "rgba(120,90,60,0.5)"; c.fillRect(x, y, ww * 0.3, hh); }
      c.fillStyle = "#e8e6e0"; c.fillRect(x + ww / 2 - 1.5, y, 3, hh);
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(x - 4, y + hh + 3, ww + 8, 4);
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.08 });
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = h / 2; g.add(b);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.4, d + 0.3), M("#55585c", 0.8)); roof.position.y = h + 0.2; g.add(roof);
  const slabM = M("#cfcac0", 0.7), railM = new THREE.MeshStandardMaterial({ color: "#5d6670", roughness: 0.3, metalness: 0.4, transparent: true, opacity: 0.75 });
  for (let i = 1; i < floors; i++) {
    const y = (h / floors) * i;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.14, d + 1.6), slabM); slab.position.y = y; slab.castShadow = true; g.add(slab);
    for (const [bw, bd, px, pz] of [[w + 1.6, 0.06, 0, (d + 1.6) / 2], [w + 1.6, 0.06, 0, -(d + 1.6) / 2], [0.06, d + 1.6, (w + 1.6) / 2, 0], [0.06, d + 1.6, -(w + 1.6) / 2, 0]] as number[][]) {
      const rl = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.95, bd), railM); rl.position.set(px, y + 0.55, pz); g.add(rl);
    }
  }
  return g;
};
const Road: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-12.5, 0.015, 0]} receiveShadow><planeGeometry args={[7, 200]} /><meshStandardMaterial color="#3d3f43" roughness={0.22} metalness={0.2} /></mesh>
    {Array.from({ length: 40 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-12.5, 0.02, -100 + i * 5]}><planeGeometry args={[0.12, 2.5]} /><meshStandardMaterial color="#d8d8d0" /></mesh>)}
    {/* 向こう側：敷地と低い塀（建物の前は入口） */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-32.2, 0.012, 0]} receiveShadow><planeGeometry args={[30, 200]} /><meshStandardMaterial color="#6f6c66" roughness={0.5} /></mesh>
    {([[-60, -10], [-6, 10.4], [14, 60]] as [number, number][]).map(([a, b], i) => <group key={"w" + i}><mesh position={[-17.5, 0.55, (a + b) / 2]} castShadow receiveShadow><boxGeometry args={[0.18, 1.1, b - a]} /><meshStandardMaterial color="#a8a196" roughness={0.85} /></mesh><mesh position={[-17.5, 1.13, (a + b) / 2]}><boxGeometry args={[0.28, 0.08, b - a]} /><meshStandardMaterial color="#8d877d" roughness={0.8} /></mesh></group>)}
    {/* 歩道と縁石 */}
    <mesh position={[-8.4, 0.08, 0]} receiveShadow castShadow><boxGeometry args={[1.2, 0.16, 200]} /><meshStandardMaterial color="#8d8a84" roughness={0.5} /></mesh>
    <mesh position={[-16.6, 0.08, 0]} receiveShadow><boxGeometry args={[1.2, 0.16, 200]} /><meshStandardMaterial color="#8d8a84" roughness={0.5} /></mesh>
  </group>
);
// 遊歩道のふち石
const Curbs: React.FC = () => {
  const o = useMemo(() => {
    const g = new THREE.Group(); const m = M("#9a968e", 0.7);
    for (const [side, gaps] of [[-1.15, CURB_L], [1.15, CURB_R]] as [number, [number, number][]][]) {
      const cut = [-44, ...gaps.slice().sort((a, b) => a[0] - b[0]).flatMap(([c, h]) => [c - h, c + h]), 40];
      for (let i = 0; i < cut.length; i += 2) { const L = cut[i + 1] - cut[i]; const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, L), m); b.position.set(side, 0.04, (cut[i] + cut[i + 1]) / 2); b.castShadow = true; b.receiveShadow = true; g.add(b); }
    }
    return g;
  }, []);
  return <primitive object={o} position={[6.57, 0, 4.7]} rotation={[0, 0.35, 0]} />;
};

const POLE_X = -8.76;
const Surroundings: React.FC<{ glassy?: boolean; noSign?: boolean }> = ({ glassy, noSign }) => (
  <group>
    <Road />
    <Curbs />
    <Car url="tk/cars__NormalCar2.glb" p={[-10.15, 0, 1.5]} ry={0} color="#8c1f24" glass={glassy ? 0.42 : 0.18} tint={glassy ? "#a9c2da" : undefined} />
    <Car url="tk/cars__SUV.glb" p={[-10.15, 0, -9]} ry={0} color="#2d3a4a" />
    {/* ベンチ・ごみ箱・街灯は遊歩道にそって、道のほうを向ける */}
    {[-3.0, -6.3].map((al) => { const [x, z] = onPath(al, 1.75); return <Obj key={al} make={makeBench} p={[x, 0, z]} ry={-Math.PI / 2 + PATH_RY} />; })}
    <Obj make={makeBin} p={[onPath(-4.65, 1.75)[0], 0, onPath(-4.65, 1.75)[1]]} />
    {[-12.7, 14, -24].map((al) => { const [x, z] = onPath(al, 1.5); return <Obj key={al} make={makeLamp} p={[x, 0, z]} ry={Math.PI + PATH_RY} />; })}
    {/* 電柱は歩道の車道がわのはし。人の通る所をあける */}
    {[6, -24, 36].map((z) => <Obj key={z} make={makePole} p={[POLE_X, 0, z]} />)}
    <Wires a={[POLE_X, 0, 6]} b={[POLE_X, 0, -24]} />
    <Wires a={[POLE_X, 0, 36]} b={[POLE_X, 0, 6]} />
    <Obj make={() => makeFence(60, [[0.9, 2.7], [3.6, 5.4]])} p={[-7.6, 0, 0]} />
    <Hedge p={[-6.9, 0, -6]} size={[1.0, 1.0, 9]} seed={33} />
    <Hedge p={[-6.9, 0, 14]} size={[1.0, 1.0, 10]} seed={35} />
    <Obj make={makeSlide} p={[-3.5, 0, -10]} ry={0.4} />
    <Obj make={makeSwing} p={[8.4, 0, -14.6]} ry={0.1} />
    <Obj make={makeRestroom} p={[14, 0, -10]} ry={-0.5} />
    <Hedge p={[17.6, 0, -8.2]} size={[1.0, 0.9, 3.4]} seed={37} />
    {/* 公園のはしの生け垣と、その外の建物 */}
    <Hedge p={[12, 0, -31]} size={[29, 1.3, 1.0]} seed={51} />
    <Hedge p={[27, 0, -4]} size={[1.0, 1.3, 53]} seed={53} />
    <Hedge p={[2.6, 0, 22.5]} size={[17.8, 1.3, 1.0]} seed={59} />
    <Hedge p={[20.9, 0, 22.5]} size={[12.6, 1.3, 1.0]} seed={61} />
    <Obj make={() => makeBuilding(16, 12, 10, 63, "#b4ab9d")} p={[24, 0, 36]} />
    <Obj make={() => makeBuilding(13, 15, 10, 65, "#a3aab0")} p={[5, 0, 40]} />
    <Obj make={() => makeBuilding(12, 9, 10, 67, "#bdb3a2")} p={[45, 0, 30]} />
    <Obj make={() => makeBuilding(12, 9, 14, 55, "#b7ad9c")} p={[42, 0, -6]} />
    <Obj make={() => makeBuilding(12, 12, 12, 57, "#aab0b4")} p={[45, 0, 13]} />
    {!noSign && <Obj make={makeSign} p={[-6.9, 0, 3.06]} ry={Math.PI / 2} />}
    <Obj make={() => makeBuilding(14, 18, 10, 41, "#b9b3a8")} p={[-27, 0, -8]} />
    <Obj make={() => makeBuilding(10, 24, 10, 43, "#a7acb2")} p={[-26, 0, 12]} />
    <Obj make={() => makeBuilding(18, 14, 10, 45, "#c3bba9")} p={[-6, 0, -58]} />
    <Obj make={() => makeBuilding(12, 30, 12, 47, "#9fa6ad")} p={[18, 0, -62]} />
    <Obj make={() => makeBuilding(16, 12, 10, 49, "#b8b0a2")} p={[38, 0, -40]} />
  </group>
);


// セミ（アブラゼミ風）。+y が頭、+z が背中（外側）
const makeCicada = () => {
  const g = new THREE.Group();
  const body = new THREE.MeshPhysicalMaterial({ color: "#2b1e15", roughness: 0.35, clearcoat: 0.6 });
  const thx = new THREE.MeshPhysicalMaterial({ color: "#26301f", roughness: 0.4, clearcoat: 0.5 });
  const eye = new THREE.MeshPhysicalMaterial({ color: "#5a3a22", roughness: 0.15, clearcoat: 1 });
  const ab = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.022, 6, 12), body); ab.position.set(0, -0.012, 0.004); ab.scale.set(1, 1, 0.8); g.add(ab);
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0104 - i * 0.0006, 0.0009, 4, 16), body); r.rotation.x = Math.PI / 2; r.position.set(0, -0.004 - i * 0.0055, 0.004); r.scale.set(1, 0.8, 1); g.add(r); }
  const th = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 16, 12), thx); th.position.set(0, 0.014, 0.004); th.scale.set(1.05, 0.95, 0.75); g.add(th);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), thx); hd.position.set(0, 0.029, 0.004); hd.scale.set(1.45, 0.6, 0.8); g.add(hd);
  for (const x of [-0.0125, 0.0125]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 12, 10), eye); e.position.set(x, 0.029, 0.006); g.add(e); }
  const wt = canvasTex(128, 256, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(70,48,30,0.95)"); gr.addColorStop(1, "rgba(110,80,50,0.85)"); c.fillStyle = gr;
    c.beginPath(); c.moveTo(20, 0); c.quadraticCurveTo(128, 60, 100, 256); c.quadraticCurveTo(40, 220, 10, 30); c.closePath(); c.fill(); c.clip();
    c.strokeStyle = "rgba(30,20,12,0.9)"; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(18, 10); c.quadraticCurveTo(60 + i * 8, 120, 30 + i * 13, 250); c.stroke(); }
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(15, 60 + i * 40); c.lineTo(110, 70 + i * 40); c.stroke(); }
  });
  const wm = new THREE.MeshPhysicalMaterial({ map: wt, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.3, clearcoat: 0.8 });
  for (const sd of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.024, 0.056), wm);
    w.position.set(sd * 0.0062, -0.016, 0.0145); w.rotation.set(0.04, sd * 0.32, sd * 0.09); if (sd > 0) w.scale.x = -1; g.add(w);
  }
  const lm = new THREE.MeshStandardMaterial({ color: "#3a2a1c", roughness: 0.5 });
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0008, 0.02, 5), lm);
    l.position.set(sd * 0.0165, 0.016 - i * 0.008, 0.003); l.rotation.set(0.35, 0, sd * (1.1 - i * 0.25)); g.add(l);
  }
  g.traverse((m: any) => { if (m.isMesh) m.castShadow = true; });
  return g;
};
export const SEMI_N = new THREE.Vector3(0.6, 0, 0.8).normalize();
const semiPos = () => {
  const tr = TRUNK[5]; if (!tr) return new THREE.Vector3(0.1, 1.7, 0.25);
  let a = tr[0], b = tr[1]; for (let i = 0; i < tr.length - 1; i++) if (tr[i].y <= 1.7 && tr[i + 1].y >= 1.7) { a = tr[i]; b = tr[i + 1]; }
  const c = a.clone().lerp(b, (1.7 - a.y) / Math.max(0.001, b.y - a.y));
  return c.addScaledVector(SEMI_N, 0.245);
};
const Cicada: React.FC = () => {
  const o = useMemo(() => makeCicada(), []);
  const p = semiPos();
  return <primitive object={o} position={p} rotation={[0, Math.atan2(SEMI_N.x, SEMI_N.z), 0]} scale={1.4} />;
};
// 地面の目印：木のまわりの「2m」の輪、電柱の「4m」と45度の範囲
const TreeRing: React.FC = () => {
  const r = (CANOPY[5] ?? 4) + 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><ringGeometry args={[0, CANOPY[5] ?? 4, 64]} /><meshBasicMaterial color="#ff2a1f" transparent opacity={0.42} depthWrite={false} toneMapped={false} /></mesh>
      {Array.from({ length: 48 }, (_, i) => i % 2 ? null : <mesh key={i} rotation={[-Math.PI / 2, 0, -(i / 48) * Math.PI * 2]} position={[0, 0.05, 0]}><ringGeometry args={[r - 0.07, r + 0.07, 8, 1, 0, (Math.PI * 2) / 48]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>)}
    </group>
  );
};
export const POLE = new THREE.Vector3(POLE_X, 0, 6), POLE_H = 11.4, DK_C = new THREE.Vector3(-3.4, 0, 7);
const PoleZone: React.FC = () => {
  const d = DK_C.clone().sub(POLE).normalize(); const gnd = POLE.clone().addScaledVector(d, POLE_H);
  const line = useMemo(() => {
    const pts = [new THREE.Vector3(POLE.x, POLE_H, POLE.z), new THREE.Vector3(gnd.x, 0.05, gnd.z)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: "#ffe14a", dashSize: 0.5, gapSize: 0.3, toneMapped: false } as any)); l.computeLineDistances(); return l;
  }, []);
  const tube = useMemo(() => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(POLE.x, POLE_H, POLE.z), new THREE.Vector3(gnd.x, 0.05, gnd.z)), 1, 0.05, 6), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POLE.x, 0.045, POLE.z]}><ringGeometry args={[0, 4, 64]} /><meshBasicMaterial color="#ff2a1f" transparent opacity={0.5} depthWrite={false} toneMapped={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POLE.x, 0.045, POLE.z]}><ringGeometry args={[4, POLE_H, 64]} /><meshBasicMaterial color="#3ddc6a" transparent opacity={0.4} depthWrite={false} toneMapped={false} /></mesh>
      <mesh geometry={tube}><meshBasicMaterial color="#ffe14a" toneMapped={false} /></mesh>
      <primitive object={line} />
    </group>
  );
};
// 電田計の位置と動き（場面ごと）
const DK_SHOTS = ["dkFace", "dkFace2", "dkWalk", "dkWalk2", "carDoor", "carIn", "dkAway", "dkAwayLow", "pole45", "poleUp", "dkCrouch", "dkHands", "dkCrouch2", "dkGo", "cmpR", "cmpR2", "dkSideT"];
const walkAt = (a: THREE.Vector3, b: THREE.Vector3, t: number, v = 1.3) => { const L = a.distanceTo(b); return a.clone().lerp(b, Math.min(1, (t * v) / L)); };
const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.PI + Math.atan2(to.x - from.x, to.z - from.z);
const dkFor = (shot: string, t: number): { clip: string; p: THREE.Vector3; ry: number; s?: number; pose?: string } | null => {
  const F = new THREE.Vector3(2.2, 0, 3.2);
  if (shot === "dkFace" || shot === "dkFace2") return { clip: "Idle_Talking_Loop", p: F, ry: faceTo(F, new THREE.Vector3(3.0, 0, 6.0)) };
  if (shot === "dkWalk" || shot === "dkWalk2") { if (shot === "dkWalk2") t += 1.03; const a = new THREE.Vector3(-5.0, 0, 1.5), b = new THREE.Vector3(-8.2, 0, 1.8); return { clip: "Walk_Loop", p: walkAt(a, b, t), ry: faceTo(a, b) }; }
  if (shot === "carIn" || shot === "carDoor" || shot === "cmpR" || shot === "cmpR2") return { clip: "Driving_Loop", p: new THREE.Vector3(-10.57, 0.05, 1.7), ry: Math.PI, s: 0.78 };
  if (shot === "dkAway" || shot === "dkAwayLow") { const a = new THREE.Vector3(-1.2, 0, 2.6); const tt = shot === "dkAwayLow" ? t + 1.9 : t; return { clip: "Walk_Loop", p: walkAt(a, DK_C, tt), ry: faceTo(a, DK_C) }; }
  if (["pole45", "poleUp", "dkCrouch", "dkHands", "dkCrouch2", "dkSideT"].includes(shot)) return { clip: "Idle_Loop", pose: "squat", p: DK_C, ry: faceTo(DK_C, new THREE.Vector3(-1.4, 0, 9.6)) };
  if (shot === "dkGo") { const b = new THREE.Vector3(-8.0, 0, 4.6); return { clip: "Walk_Loop", p: walkAt(DK_C, b, t), ry: faceTo(DK_C, b) }; }
  return null;
};

const SHOTS: Record<string, { pos: [number, number, number]; look: [number, number, number]; fov: number }> = {
  wide: { pos: [7, 1.7, 14], look: [0, 2.5, 0], fov: 50 },
  park: { pos: [12, 4.5, 16], look: [-2, 1.5, -4], fov: 55 },
  back: { pos: [-2, 3.2, 10], look: [6.4, 1.2, -8], fov: 55 },
  strike: { pos: [3.2, 0.9, 8.5], look: [-0.6, 7.5, 0], fov: 62 },
  under: { pos: [1.3, 1.45, 3.7], look: [0.55, 1.4, 1.2], fov: 36 },
  bust: { pos: [1.0, 1.62, 2.3], look: [0.55, 1.5, 1.2], fov: 28 },
  run: { pos: [5.5, 1.3, 8.8], look: [3.6, 1.0, 2.2], fov: 42 },
  strikeTop: { pos: [2.2, 3.0, 6.0], look: [-0.2, 7.0, 0], fov: 50 },
  strikeMan: { pos: [-6.2, 0.9, 3.9], look: [0.3, 3.3, 0.5], fov: 66 },
  strikeClose: { pos: [-2.34, 1.4, 1.94], look: [0.32, 1.7, 0.55], fov: 52 },
  shelter: { pos: [3.0, 1.2, 2.6], look: [0.3, 1.5, 0.6], fov: 46 },
  afterRoot: { pos: [3.05, 1.42, 1.12], look: [0.9, 0.15, 2.22], fov: 50 },
  after: { pos: [-6.2, 0.9, 3.9], look: [0.3, 3.3, 0.5], fov: 66 },
  upface: { pos: [1.15, 1.45, 2.6], look: [0.55, 1.5, 1.2], fov: 40 },
  dkFace: { pos: [3.0, 1.95, 6.0], look: [2.2, 1.75, 3.2], fov: 36 },
  dkFace2: { pos: [0.6, 0.9, 5.4], look: [2.2, 1.9, 3.2], fov: 46 },
  dkWalk: { pos: [-15.5, 2.6, 4.3], look: [-6.0, 1.0, 2.15], fov: 39 },
  dkWalk2: { pos: [-14.6, 4.4, 1.6], look: [-7.6, 1.0, 2.22], fov: 45 },
  carDoor: { pos: [-10.55, 1.95, 4.2], look: [-10.57, 1.25, 1.6], fov: 52 },
  carIn: { pos: [-11.25, 1.9, 5.6], look: [-10.55, 1.0, 1.7], fov: 40 },
  cmpR: { pos: [-11.55, 2.0, 4.7], look: [-10.55, 0.95, 1.7], fov: 44 },
  dkAway: { pos: [5.5, 8.5, 12], look: [-1.2, 0.3, 3.6], fov: 52 },
  dkAwayLow: { pos: [-4.3, 1.4, 11.8], look: [-2.9, 1.35, 6.2], fov: 48 },
  pole45: { pos: [2.5, 8.5, 19.5], look: [-5.0, 0.8, 6.8], fov: 68 },
  poleUp: { pos: [-0.9, 1.1, 8.0], look: [-8.76, 8.5, 6.0], fov: 62 },
  dkCrouch: { pos: [-1.4, 1.2, 9.75], look: [-3.5, 0.56, 7.0], fov: 50 },
  dkHands: { pos: [-1.85, 1.2, 10.1], look: [-3.6, 0.55, 7.05], fov: 46 },
  dkSideT: { pos: [-0.4, 0.5, 6.0], look: [-3.4, 0.5, 7.0], fov: 40 },
  dkCrouch2: { pos: [-2.0, 1.4, 10.4], look: [-3.66, 0.45, 7.0], fov: 47 },
  dkGo: { pos: [-9.2, 1.25, 3.1], look: [-4.6, 1.05, 6.3], fov: 46 },
  cmpL: { pos: [3.0, 1.2, 2.6], look: [0.3, 1.5, 0.6], fov: 46 },
  cmpL2: { pos: [3.75, 1.5, 0.66], look: [0.62, 0.75, 1.42], fov: 49 },
  cmpR2: { pos: [-11.55, 1.75, 4.7], look: [-10.55, 1.3, 1.7], fov: 21 },
};

// たたんだ傘（長さ約85cm。x の向きに寝かせる。ひだ・とめひも・石づき・曲がった持ち手）
const makeUmb = () => {
  const g = new THREE.Group(); const cloth = new THREE.MeshStandardMaterial({ color: "#24479c", roughness: 0.55, flatShading: true }), band = M("#16306e", 0.6, 0), metal = M("#c8ccd2", 0.3, 0.8), wood = M("#6b4327", 0.45, 0.05);
  const rod = (m: THREE.Material, r1: number, r2: number, h: number, x: number, seg = 10) => { const q = cyl(g, m, r1, r2, h, x, 0, 0, seg); q.rotation.z = -Math.PI / 2; return q; };
  rod(metal, 0.008, 0.008, 0.8, 0.02); rod(cloth, 0.016, 0.05, 0.54, 0.1, 9); rod(cloth, 0.05, 0.028, 0.06, -0.2, 9); rod(band, 0.047, 0.05, 0.03, -0.1, 12); rod(metal, 0.005, 0.009, 0.07, 0.42);
  rod(wood, 0.014, 0.014, 0.14, -0.33); const h = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 10, 20, Math.PI), wood); h.rotation.set(-Math.PI / 2, 0, Math.PI / 2); h.position.set(-0.4, 0, 0.045); h.castShadow = true; g.add(h);
  return g;
};
// 男が木へ走る道すじ
const RUN_A = new THREE.Vector3(7.8, 0, 3.6), RUN_B = new THREE.Vector3(0.42, 0, 0.78);
export const runPos = (t: number) => { const L = RUN_A.distanceTo(RUN_B); const k = Math.min(1, (t * 3.4) / L); return RUN_A.clone().lerp(RUN_B, k); };
const faint = (o: THREE.Object3D, B: Record<string, THREE.Bone>) => { for (const [n, a] of [["neck_01", 0.3], ["Head", 0.75]] as [string, number][]) { const b = B[n]; if (!b) continue; const q0: THREE.Quaternion = (b.userData.q0 ??= b.quaternion.clone()); if (b.userData.q1 && b.quaternion.angleTo(b.userData.q1) < 1e-4) b.quaternion.copy(q0); else b.userData.q0 = b.quaternion.clone(); b.rotateY(FAINT * a); b.userData.q1 = b.quaternion.clone(); } };
const FAINT = 1;
// 雨の中を急ぐ：背中を前へたおし、首をすくめる
const hurry = (o: THREE.Object3D, B: Record<string, THREE.Bone>) => { for (const [n, a] of [["spine_01", 0.16], ["spine_02", 0.14], ["neck_01", 0.12]] as [string, number][]) { const b = B[n]; if (!b) continue; const q0: THREE.Quaternion = (b.userData.h0 ??= b.quaternion.clone()); if (b.userData.h1 && b.quaternion.angleTo(b.userData.h1) < 1e-4) b.quaternion.copy(q0); else b.userData.h0 = b.quaternion.clone(); b.rotateX(a); b.userData.h1 = b.quaternion.clone(); } };
const RUN_RY = Math.atan2(RUN_B.x - RUN_A.x, RUN_B.z - RUN_A.z);

export const ParkScene: React.FC<{ shot: string; f: number; bolt?: number; flash?: number; runT0?: number; width?: number; height?: number }> = ({ shot, f, bolt = 0, flash = 0, runT0 = 0, width = 1080, height = 1920 }) => {
  const t = f / 30;
  const dk = dkFor(shot, t); const noMan = DK_SHOTS.includes(shot) || shot.startsWith("semi");
  const toTree = shot === "runFace";
  const mp = toTree ? RUN_B.clone().addScaledVector(RUN_B.clone().sub(RUN_A).normalize(), -Math.max(0, 2.8 - 1.65 * t)) : runPos(t + runT0);
  const arrived = !toTree && shot.startsWith("run") && (f / 30 + runT0) * 3.4 >= RUN_A.distanceTo(RUN_B) + 0.15;
  const running = shot.startsWith("run") && !arrived;
    let S = SHOTS[shot] ?? SHOTS.wide;
  if (shot === "runFace") S = { pos: [-1.7, 1.3, 6.1], look: [1.36, 1.2, 1.4], fov: 58 };
  if (shot === "run") S = { pos: [5.5, 1.3, 8.8], look: [mp.x, 1.0, mp.z], fov: 42 };
  if (shot === "semi" || shot === "semiWide") { const c = semiPos(); const far = shot === "semi" ? 0.42 * (1 - 0.06 * t) : 1.15 * (1 - 0.05 * t); const side = new THREE.Vector3(-SEMI_N.z, 0, SEMI_N.x); const cp = c.clone().addScaledVector(SEMI_N, far * 0.85).addScaledVector(side, far * 0.5).add(new THREE.Vector3(0, shot === "semi" ? 0.04 : 0.2, 0)); S = { pos: cp.toArray() as any, look: [c.x, c.y + (shot === "semi" ? 0.005 : -0.1), c.z], fov: shot === "semi" ? 26 : 40 }; }
  // 動く物が少ないカットは、ゆっくり寄せて止まって見えないようにする
  if (shot === "cmpL2") { const k = 0.0022 * Math.max(0, f - 48); S = { ...S, pos: S.pos.map((v, i) => v + (S.look[i] - v) * k) as [number, number, number] }; }
  if (shot === "afterRoot" || shot === "after") { const k = (shot === "after" ? 0.035 : 0.05) * t; S = { ...S, pos: S.pos.map((v, i) => v + (S.look[i] - v) * k) as [number, number, number] }; }
  return (
    <ThreeCanvas width={width} height={height} shadows linear={false} dpr={(getInputProps() as any).q ?? 0.7}>
      <Sky flash={Math.max(flash, bolt * 0.6)} />
      <Cam {...S} />
      <hemisphereLight args={["#aeb6c2", "#3a4230", 0.8 + flash * 2]} />
      <directionalLight position={[-8, 14, 6]} intensity={0.9} color="#d7dde6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <Ground t={t} flash={Math.max(flash, bolt)} far={shot === "park"} />
      <GrassBlades />
      <Tree p={[0, 0, 0]} seed={5} h={9} />
      <Surroundings glassy={shot === "cmpR2" || shot === "carIn" || shot === "cmpR"} noSign={false} />
      {shot === "carDoor" && <mesh position={[-10.57, 0.98, 2.12]} rotation={[-0.45, 0, 0]}><torusGeometry args={[0.17, 0.025, 12, 40]} /><meshStandardMaterial color="#1b1b1b" roughness={0.5} /></mesh>}
      <Tree p={[-5, 0, -17]} seed={8} h={10} far />
      <Tree p={[14, 0, -24]} seed={13} h={11} far />
      <Tree p={[16, 0, 4]} seed={17} h={9} far />
      <Tree p={[22, 0, -10]} seed={19} h={10} far />
      <Tree p={[-3, 0, 18]} seed={23} h={8} far />
      <Tree p={[9, 0, 20]} seed={29} h={9} far />
      <Bolt from={[9, 62, 7]} to={[0.3, 8.6, 0.25]} seed={17} rad={0.018} depth={2} on={bolt} />
      <Bolt from={[0, 0, 0]} to={[0, 0, 0]} path={TRUNK[5] ? [new THREE.Vector3(0.3, 8.6, 0.25), ...TRUNK[5].slice().reverse().map((v) => v.clone().add(new THREE.Vector3(-0.22, 0, 0.12)))] : undefined} seed={6} depth={0} rad={shot === "strikeClose" ? 0.004 : 0.009} wig={0.5} light={false} on={(shot.startsWith("strike") || shot.startsWith("cmpL")) && TRUNK[5] ? bolt : 0} />
      {!running && (shot === "strikeMan" || shot === "strikeClose" || shot.startsWith("cmpL")) && <Bolt from={TRUNK[5] ? (TRUNK[5][8].toArray().map((v, i) => v + [-0.1, 0, 0.12][i]) as [number, number, number]) : [0.28, 2.5, 0.35]} to={[0.4, 1.7, 0.72]} seed={9} depth={0} rad={shot === "strikeClose" ? 0.0028 : 0.006} wig={0.9} on={bolt} />}
      <Cicada />
      {shot.startsWith("semi") && <pointLight position={semiPos().clone().addScaledVector(SEMI_N, 0.6).add(new THREE.Vector3(0, 0.3, 0)).toArray() as any} intensity={1.2} distance={3} color="#dfe6f0" />}
      {(shot === "dkAway" || shot === "dkAwayLow") && <TreeRing />}
      {["pole45", "poleUp"].includes(shot) && <PoleZone />}
      {shot === "carIn" && <Bolt from={[-55, 75, -18]} to={[-46, 0, -9]} seed={21} rad={0.07} depth={2} on={bolt} />}
      {["pole45", "poleUp", "dkCrouch", "dkHands", "dkCrouch2", "dkSideT"].includes(shot) && <Obj make={makeUmb} p={[-4.05, 0.085, 7.25]} ry={-0.4} />}
      {dk && <Dentakei cuff clip={dk.clip} t={t} p={dk.p.toArray() as any} ry={dk.ry} s={dk.s ?? 1} pose={dk.pose} />}
      {noMan ? null : running ? (
        <Person url="tk/char/Superhero_Male_FullBody.gltf" clip={toTree ? "Walk_Loop" : "Jog_Fwd_Loop"} t={toTree ? t * 1.3 : t} post={toTree ? hurry : undefined} p={[mp.x, 0, mp.z]} ry={RUN_RY} hair="#1d1a18" hairUrl="tk/hair/Hair_SimpleParted.fbx" outfit={SUIT} slim />
      ) : shot.startsWith("after") || (shot.startsWith("cmpL") && f >= 48) ? (
        <Person url="tk/char/Superhero_Male_FullBody.gltf" clip="Death01" t={shot.startsWith("cmpL") ? 0.9 + Math.max(0, f - 48) * 0.036 : 99} post={faint} p={[0.52, 0, 1.06]} ry={0.35 + Math.PI} hair="#1d1a18" hairUrl="tk/hair/Hair_SimpleParted.fbx" outfit={SUIT} slim />
      ) : (
        <Person url="tk/char/Superhero_Male_FullBody.gltf" clip="Idle_Loop" t={t} p={[0.42, 0, 0.78]} ry={0.35} look={shot === "bust" ? 0 : shot === "shelter" ? 0.9 : arrived ? 0.5 : 1.1} hair="#1d1a18" hairUrl="tk/hair/Hair_SimpleParted.fbx" outfit={SUIT} slim />
      )}
      <Rain t={t} c={S.pos} />
    </ThreeCanvas>
  );
};

export const TkPark: React.FC<{ shot: string }> = ({ shot }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill><ParkScene shot={shot} f={f} bolt={shot.startsWith("strike") || shot === "cmpL" ? 1 : 0} /></AbsoluteFill>;
};
