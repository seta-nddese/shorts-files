// 3Dのおもちゃフィギュア風キット：電田計・人・住宅街
import React, { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { delayRender, continueRender, staticFile } from "remotion";

export type V3 = [number, number, number];

// ---------- フォント（キャンバスの文字用） ----------
export const useFontReady = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("toy-font"));
  useEffect(() => {
    const f = new FontFace("Black", `url(${staticFile("Noto_Sans_JP_wght_900.ttf")})`, { weight: "900" });
    f.load().then((ff) => { (document as any).fonts.add(ff); setOk(true); continueRender(h); });
  }, [h]);
  return ok;
};

// ---------- 形 ----------
const M: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; map?: THREE.Texture }> = ({ c, r = 0.65, m = 0, e, ei = 0, map }) =>
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} map={map ?? null} />;

const rbCache = new Map<string, THREE.BufferGeometry>();
const rbGeo = (w: number, h: number, d: number, rad: number) => {
  const k = `${w}|${h}|${d}|${rad}`;
  if (!rbCache.has(k)) rbCache.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2, h / 2, d / 2) * 0.999));
  return rbCache.get(k)!;
};
export const RB: React.FC<{ p?: V3; s: V3; c: string; rad?: number; r?: V3; rough?: number; e?: string; ei?: number; cast?: boolean }> = ({ p = [0, 0, 0], s, c, rad = 0.05, r = [0, 0, 0], rough, e, ei, cast = true }) => (
  <mesh position={p} rotation={r} geometry={rbGeo(s[0], s[1], s[2], rad)} castShadow={cast} receiveShadow><M c={c} r={rough} e={e} ei={ei} /></mesh>
);
export const Ball: React.FC<{ p?: V3; rad: number; c: string; s?: V3; rough?: number; e?: string; ei?: number }> = ({ p = [0, 0, 0], rad, c, s = [1, 1, 1], rough, e, ei }) => (
  <mesh position={p} scale={s} castShadow receiveShadow><sphereGeometry args={[rad, 24, 16]} /><M c={c} r={rough} e={e} ei={ei} /></mesh>
);
const UP = new THREE.Vector3(0, 1, 0);
export const Seg: React.FC<{ a: V3; b: V3; rad: number; c: string }> = ({ a, b, rad, c }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A); const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const mid = A.clone().add(B).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} castShadow receiveShadow><capsuleGeometry args={[rad, len, 8, 16]} /><M c={c} /></mesh>;
};

// ---------- ポーズ ----------
export type PoseName = "stand" | "walk" | "run" | "phone" | "point" | "thumbs" | "read" | "panic" | "search" | "sad" | "shock" | "lie" | "pat" | "kneel" | "write" | "hunt" | "land" | "vcall" | "present" | "dogeza" | "hang" | "sit" | "sitsleep" | "sitphone" | "sitcold" | "sitthumbs" | "sitpoint" | "shovel";
type J = { eL: V3; hL: V3; eR: V3; hR: V3; kL: V3; fL: V3; kR: V3; fR: V3; tilt: number; head: number; headY: number; bob: number; drop: number };
const JK = ["eL", "hL", "eR", "hR", "kL", "fL", "kR", "fR"] as const;
const NK = ["tilt", "head", "headY", "bob", "drop"] as const;
// 2つのポーズをなめらかにまぜる（k=0でa、1でb）
export const ease = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
const lerpJ = (a: J, b: J, k: number): J => {
  const o: any = {};
  for (const n of JK) o[n] = [0, 1, 2].map((i) => a[n][i] + (b[n][i] - a[n][i]) * k);
  for (const n of NK) o[n] = a[n] + (b[n] - a[n]) * k;
  return o;
};
export type PoseMix = { from?: PoseName; k?: number };
const poseMix = (pose: PoseName, m: PoseMix | undefined, t: number, sx: number, sy: number, hx: number, hy: number) =>
  m?.from && m.from !== pose && (m.k ?? 1) < 1 ? lerpJ(poseJ(m.from, t, sx, sy, hx, hy), poseJ(pose, t, sx, sy, hx, hy), ease(m.k ?? 1)) : poseJ(pose, t, sx, sy, hx, hy);
// 右手 = +x 側（画面の左右は気にしない）。体の前 = +z
const poseJ = (pose0: PoseName, t: number, sx: number, sy: number, hx: number, hy: number): J => {
  const sit = pose0.startsWith("sit");
  const pose = (sit ? (pose0.slice(3) || "wheel") : pose0) as string;
  const j: J = {
    eL: [-sx - 0.04, sy - 0.27, 0.02], hL: [-sx - 0.05, sy - 0.52, 0.06], eR: [sx + 0.04, sy - 0.27, 0.02], hR: [sx + 0.05, sy - 0.52, 0.06],
    kL: [-hx, hy * 0.53, 0.03], fL: [-hx, 0.09, 0], kR: [hx, hy * 0.53, 0.03], fR: [hx, 0.09, 0], tilt: 0, head: 0, headY: 0, bob: Math.sin(t * 2.2) * 0.004, drop: 0,
  };
  if (pose === "walk" || pose === "run" || pose === "hunt") {
    const sp = pose === "run" ? 11 : 7.5, A = pose === "run" ? 0.38 : 0.24;
    const s = Math.sin(t * sp), c = Math.cos(t * sp);
    j.fL = [-hx, 0.09 + Math.max(0, c) * 0.08, s * A]; j.fR = [hx, 0.09 + Math.max(0, -c) * 0.08, -s * A];
    j.kL = [-hx, hy * 0.53, s * A * 0.5 + 0.08]; j.kR = [hx, hy * 0.53, -s * A * 0.5 + 0.08];
    j.eL = [-sx - 0.05, sy - 0.27, -s * A * 0.6]; j.hL = [-sx - 0.06, sy - 0.5, -s * A * 1.1 + 0.05];
    j.eR = [sx + 0.05, sy - 0.27, s * A * 0.6]; j.hR = [sx + 0.06, sy - 0.5, s * A * 1.1 + 0.05];
    j.bob = Math.abs(Math.sin(t * sp)) * (pose === "run" ? 0.05 : 0.025); j.tilt = pose === "run" ? 0.18 : 0.04;
    if (pose === "hunt") { j.tilt = 0.22; j.head = 0.3; j.headY = Math.sin(t * 2.3) * 0.7; j.hL = [-sx + 0.02, sy - 0.45, 0.2]; j.hR = [sx + 0.12, sy - 0.3, 0.3 + s * 0.05]; j.eR = [sx + 0.1, sy - 0.22, 0.12]; }
  }
  if (pose === "pat") { // ポケットをバタバタたたく
    const a = Math.sin(t * 13), b = Math.sin(t * 13 + 2);
    j.eL = [-sx - 0.12, sy - 0.22, -0.02]; j.hL = [-sx - 0.06, hy + 0.06 + a * 0.06, -0.1 + a * 0.03];
    j.eR = [sx + 0.12, sy - 0.22, 0.02]; j.hR = [sx + 0.06, hy + 0.1 + b * 0.06, 0.12];
    j.head = 0.35; j.headY = Math.sin(t * 5) * 0.35; j.tilt = 0.08;
  }
  if (pose === "kneel") { // orz：ひざから崩れ落ちる
    j.drop = 0.45; j.tilt = 0.95; j.head = 0.25;
    j.kL = [-hx, hy * 0.6, 0.27]; j.kR = [hx, hy * 0.6, 0.27]; j.fL = [-hx, hy * 0.6 - 0.02, -0.12]; j.fR = [hx, hy * 0.6 - 0.02, -0.12];
    j.eL = [-sx - 0.04, sy - 0.24, 0.18]; j.hL = [-sx, hy + 0.02, 0.44]; j.eR = [sx + 0.04, sy - 0.24, 0.18]; j.hR = [sx, hy + 0.02, 0.44];
  }
  if (pose === "write") { // 左手にメモ、右手でペンを動かす
    j.eL = [-sx + 0.02, sy - 0.25, 0.16]; j.hL = [-0.06, sy - 0.2, 0.36];
    j.eR = [sx + 0.02, sy - 0.25, 0.18]; j.hR = [0.05 + Math.sin(t * 9) * 0.04, sy - 0.14 + Math.sin(t * 4.5) * 0.015, 0.4]; j.head = 0.3;
  }
  if (pose === "vcall") { // スマホを顔の前に持ってビデオ通話
    j.eR = [sx + 0.08, sy - 0.3, 0.16]; j.hR = [0.06, sy - 0.08, 0.34]; j.head = 0.12;
    j.eL = [-sx - 0.04, sy - 0.27, 0.04]; j.hL = [-sx + 0.02, sy - 0.5, 0.12];
  }
  if (pose === "hang") { // スマホを顔から離して、通話を切る
    j.eR = [sx + 0.16, sy - 0.2, 0.18]; j.hR = [sx + 0.3, sy - 0.1, 0.42]; j.head = 0.05; j.headY = -0.35;
    j.eL = [-sx - 0.04, sy - 0.27, 0.04]; j.hL = [-sx + 0.02, sy - 0.5, 0.12];
  }
  if (pose === "present") { // 逮捕状をかかげる（印籠のように）
    j.eR = [sx + 0.14, sy - 0.12, 0.2]; j.hR = [sx + 0.16, sy - 0.06, 0.46];
    j.eL = [-sx - 0.14, sy - 0.25, -0.02]; j.hL = [-sx - 0.06, hy + 0.1, 0.0]; j.head = -0.08;
  }
  if (pose === "dogeza") { // 土下座
    j.drop = 0.5; j.tilt = 1.38; j.head = -0.3;
    j.kL = [-hx, hy * 0.58 + 0.04, 0.34]; j.kR = [hx, hy * 0.58 + 0.04, 0.34]; j.fL = [-hx, hy * 0.58, -0.06]; j.fR = [hx, hy * 0.58, -0.06];
    j.eL = [-sx - 0.12, sy - 0.2, 0.12]; j.hL = [-sx - 0.06, hy - 0.02, 0.5]; j.eR = [sx + 0.12, sy - 0.2, 0.12]; j.hR = [sx + 0.06, hy - 0.02, 0.5];
  }
  if (pose === "land") { // スーパーヒーロー着地
    j.drop = 0.3; j.tilt = 0.35; j.head = -0.25;
    j.kL = [-hx - 0.08, hy * 0.6, 0.32]; j.fL = [-hx - 0.1, 0.09 + 0.3, 0.1]; j.kR = [hx + 0.08, hy * 0.5, -0.05]; j.fR = [hx + 0.08, 0.39, -0.35];
    j.eR = [sx + 0.12, sy - 0.25, 0.15]; j.hR = [sx - 0.05, hy - 0.35, 0.45]; j.eL = [-sx - 0.2, sy - 0.1, -0.05]; j.hL = [-sx - 0.4, sy + 0.05, -0.1];
  }
  if (pose === "phone") { j.eR = [sx + 0.12, sy - 0.2, 0.14]; j.hR = [sx - 0.02, sy + 0.25, 0.06]; }
  if (pose === "point") { j.eR = [sx + 0.16, sy + 0.06, 0.16]; j.hR = [sx + 0.32, sy + 0.2, 0.34]; }
  if (pose === "thumbs") { j.eR = [sx + 0.14, sy - 0.22, 0.14]; j.hR = [sx + 0.08, sy + 0.08, 0.28]; }
  if (pose === "read") { j.eL = [-sx + 0.01, sy - 0.25, 0.16]; j.hL = [-0.12, sy - 0.18, 0.34]; j.eR = [sx - 0.01, sy - 0.25, 0.16]; j.hR = [0.12, sy - 0.18, 0.34]; j.head = 0.25; }
  if (pose === "panic") { const w = Math.sin(t * 16) * 0.015; j.eL = [-sx - 0.2, sy + 0.2, 0.02]; j.hL = [-0.16, sy + 0.38 + w, 0.02]; j.eR = [sx + 0.2, sy + 0.2, 0.02]; j.hR = [0.16, sy + 0.38 - w, 0.02]; }
  if (pose === "shock") { j.eL = [-sx - 0.18, sy - 0.1, 0.12]; j.hL = [-sx - 0.22, sy + 0.12, 0.2]; j.eR = [sx + 0.18, sy - 0.1, 0.12]; j.hR = [sx + 0.22, sy + 0.12, 0.2]; j.head = -0.12; }
  if (pose === "search") { j.tilt = 0.45; j.head = 0.35; j.hL = [-sx + 0.05, sy - 0.45, 0.25]; j.hR = [sx - 0.05, sy - 0.45, 0.25]; j.eL = [-sx - 0.04, sy - 0.25, 0.12]; j.eR = [sx + 0.04, sy - 0.25, 0.12]; j.headY = Math.sin(t * 1.6) * 0.5; }
  if (pose === "sad") { j.tilt = 0.12; j.head = 0.45; j.hL = [-sx + 0.02, sy - 0.5, 0.1]; j.hR = [sx - 0.02, sy - 0.5, 0.1]; }
  if (pose === "wheel") { j.eL = [-sx - 0.06, sy - 0.3, 0.16]; j.hL = [-0.17, hy + 0.2, 0.42]; j.eR = [sx + 0.06, sy - 0.3, 0.16]; j.hR = [0.17, hy + 0.2, 0.42]; }
  if (pose === "sleep") { j.head = 0.42; j.headY = 0.3; j.tilt = -0.12; j.eL = [-sx - 0.02, sy - 0.3, 0.1]; j.hL = [-0.12, hy + 0.08, 0.3]; j.eR = [sx + 0.02, sy - 0.3, 0.1]; j.hR = [0.12, hy + 0.08, 0.3]; }
  if (pose === "cold") { const w = Math.sin(t * 40) * 0.006; j.eL = [-sx - 0.08, sy - 0.25, 0.12]; j.hL = [sx - 0.02 + w, sy - 0.12, 0.16]; j.eR = [sx + 0.08, sy - 0.25, 0.12]; j.hR = [-sx + 0.02 - w, sy - 0.12, 0.16]; j.head = 0.2; j.bob += w; }
  if (pose === "shovel") { const ph = Math.sin(t * 6); j.tilt = 0.38 + 0.1 * ph; j.head = -0.1;
    j.eL = [-sx - 0.02, sy - 0.24, 0.2]; j.hL = [-0.04, sy - 0.32 + 0.08 * ph, 0.36]; j.eR = [sx + 0.04, sy - 0.3, 0.22]; j.hR = [0.08, sy - 0.62 + 0.1 * ph, 0.46];
    j.kL = [-hx, hy * 0.5, 0.12]; j.kR = [hx, hy * 0.53, -0.02]; j.fL = [-hx, 0.09, 0.18]; j.fR = [hx, 0.09, -0.2]; }
  if (sit) { j.drop = hy - 0.5; j.bob *= 0.3; const fy = 0.12 + hy - 0.5;
    j.kL = [-hx - 0.02, hy + 0.02, 0.44]; j.kR = [hx + 0.02, hy + 0.02, 0.44]; j.fL = [-hx - 0.02, fy, 0.5]; j.fR = [hx + 0.02, fy, 0.5]; }
  return j;
};

// ---------- 電田計 ----------
const lcdTex = (screen: string, mood: string) => {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#C9EDB4"); gr.addColorStop(1, "#A9D995");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(30,60,26,0.07)"; g.font = "900 150px Black"; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText("8888", 492, 138);
  g.fillStyle = "#1E3A1A"; g.strokeStyle = "#1E3A1A"; g.lineCap = "round";
  if (screen) {
    let fs = 170; g.font = `900 ${fs}px Black`;
    while (g.measureText(screen).width > 470 && fs > 30) { fs -= 4; g.font = `900 ${fs}px Black`; }
    g.fillText(screen, 492, 138);
  } else {
    // 顔：きりっとした眉と目
    g.lineWidth = 24;
    const happy = mood === "happy";
    g.beginPath(); g.moveTo(110, happy ? 78 : 66); g.lineTo(220, happy ? 78 : 100); g.stroke();
    g.beginPath(); g.moveTo(402, happy ? 78 : 66); g.lineTo(292, happy ? 78 : 100); g.stroke();
    if (happy) { g.lineWidth = 22; g.beginPath(); g.arc(170, 170, 34, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(342, 170, 34, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else { g.fillRect(140, 135, 66, 40); g.fillRect(306, 135, 66, 40); }
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  return tx;
};

export const Kei: React.FC<{ p?: V3; ry?: number; pose?: PoseName; mix?: PoseMix; t: number; screen?: string; mood?: string; glint?: number; blanket?: boolean }> = ({ p = [0, 0, 0], ry = 0, pose: pose0 = "stand", mix, t, screen = "", mood = "", glint = -1, blanket }) => {
  const pose = pose0.replace(/^sit/, "") as PoseName;
  const SY = 1.3, SX = 0.25, HX = 0.11, HY = 0.84;
  const j = poseMix(pose0, mix, t, SX, SY, HX, HY);
  const tex = useMemo(() => lcdTex(screen, mood), [screen, mood]);
  const suit = "#F2B33D", glove = "#FAFAFA";  // 明るい黄色（紺のニセ警官と区別）
  const arm = (e: V3, h: V3, s: number) => (<>
    <Seg a={[s * SX, SY, 0]} b={e} rad={0.068} c={suit} /><Seg a={e} b={h} rad={0.062} c={suit} />
    <Ball p={h} rad={0.078} c={glove} rough={0.5} />
  </>);
  return (
    <group position={[p[0], p[1] + j.bob - j.drop, p[2]]} rotation={[0, ry, 0]}>
      {/* 脚 */}
      <Seg a={[-HX, HY, 0]} b={j.kL} rad={0.078} c={suit} /><Seg a={j.kL} b={j.fL} rad={0.072} c={suit} />
      <Seg a={[HX, HY, 0]} b={j.kR} rad={0.078} c={suit} /><Seg a={j.kR} b={j.fR} rad={0.072} c={suit} />
      <RB p={[j.fL[0], j.fL[1] - 0.05, j.fL[2] + 0.05]} s={[0.15, 0.1, 0.28]} rad={0.045} c="#1A1A1E" rough={0.35} />
      <RB p={[j.fR[0], j.fR[1] - 0.05, j.fR[2] + 0.05]} s={[0.15, 0.1, 0.28]} rad={0.045} c="#1A1A1E" rough={0.35} />
      <group position={[0, HY, 0]} rotation={[j.tilt, 0, 0]}>
        <group position={[0, -HY, 0]}>
          {/* 胴（スーツ） */}
          <RB p={[0, 1.08, 0]} s={[0.5, 0.56, 0.28]} rad={0.11} c={suit} />
          <mesh position={[0, 1.2, 0.141]} castShadow><circleGeometry args={[0.09, 3, -Math.PI / 2]} /><M c="#FFFFFF" /></mesh>
          <RB p={[0, 1.13, 0.15]} s={[0.07, 0.2, 0.03]} rad={0.012} c="#1B2B5A" />
          {arm(j.eL, j.hL, -1)}{arm(j.eR, j.hR, 1)}
          {pose === "thumbs" ? <Seg a={[j.hR[0], j.hR[1] + 0.04, j.hR[2]]} b={[j.hR[0], j.hR[1] + 0.13, j.hR[2]]} rad={0.03} c={glove} /> : null}
          {pose === "phone" ? <RB p={[j.hR[0] - 0.02, j.hR[1] + 0.04, j.hR[2] + 0.02]} s={[0.04, 0.16, 0.08]} rad={0.012} c="#222" /> : null}
          {pose === "vcall" || pose === "hang" ? <group position={[j.hR[0], j.hR[1] + 0.08, j.hR[2]]} rotation={[-0.35, pose === "hang" ? -0.6 : 0, 0]}>
            <RB s={[0.09, 0.17, 0.015]} rad={0.012} c="#1A1A1E" /><mesh position={[0, 0, -0.009]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.08, 0.155]} /><meshBasicMaterial color={pose === "hang" ? "#E0463C" : "#9FD0FF"} /></mesh>
          </group> : null}
          {pose === "shovel" ? (() => { const d = [j.hR[0] - j.hL[0], j.hR[1] - j.hL[1], j.hR[2] - j.hL[2]] as V3; const tip: V3 = [j.hL[0] + d[0] * 2.6, j.hL[1] + d[1] * 2.6, j.hL[2] + d[2] * 2.6];
            return <><Seg a={j.hL} b={tip} rad={0.022} c="#8A5A32" /><RB p={tip} s={[0.26, 0.04, 0.3]} r={[0.5, 0, 0]} rad={0.02} c="#D23B30" /></>; })() : null}
          {blanket ? <RB p={[0, HY + 0.14, 0.26]} s={[0.66, 0.36, 0.5]} rad={0.1} c="#3F7FB6" rough={0.95} /> : null}
          {pose === "read" ? <RB p={[0, SY - 0.12, 0.37]} s={[0.3, 0.2, 0.01]} r={[-0.5, 0, 0]} rad={0.003} c="#FFFDF2" /> : null}
          {pose === "write" ? <>
            <RB p={[j.hL[0] + 0.07, j.hL[1] + 0.02, j.hL[2] + 0.02]} s={[0.22, 0.28, 0.012]} r={[-0.9, 0, 0]} rad={0.004} c="#FFFDF2" />
            <Seg a={[j.hR[0], j.hR[1], j.hR[2]]} b={[j.hR[0] + 0.02, j.hR[1] + 0.12, j.hR[2] - 0.04]} rad={0.012} c="#2F6FD6" />
          </> : null}
          {/* 首と頭（電卓） */}
          <Seg a={[0, 1.36, 0]} b={[0, 1.42, 0]} rad={0.05} c="#DDD" />
          <group position={[0, 1.4, 0]} rotation={[j.head, j.headY, 0]}>
            <RB p={[0, 0.29, 0]} s={[0.46, 0.6, 0.24]} rad={0.07} c="#3B3F46" rough={0.45} />
            <RB p={[0.06, 0.545, 0.115]} s={[0.26, 0.05, 0.02]} rad={0.008} c="#4A2F3A" rough={0.2} />
            {[0, 1, 2, 3].map((i) => <RB key={i} p={[-0.045 + i * 0.065, 0.545, 0.126]} s={[0.003, 0.04, 0.004]} rad={0.001} c="#6E5060" cast={false} />)}
            <RB p={[-0.135, 0.545, 0.118]} s={[0.09, 0.03, 0.01]} rad={0.004} c="#C9CDD4" cast={false} />
            <RB p={[0, 0.405, 0.115]} s={[0.39, 0.2, 0.03]} rad={0.02} c="#1C1E22" />
            <mesh position={[0, 0.405, 0.132]}><planeGeometry args={[0.35, 0.165]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.45} roughness={0.3} /></mesh>
            {glint >= 0 && glint <= 1 ? <mesh position={[-0.22 + glint * 0.44, 0.405, 0.135]} rotation={[0, 0, -0.5]}><planeGeometry args={[0.05, 0.3]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85 * Math.sin(glint * Math.PI)} depthWrite={false} /></mesh> : null}
            {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
              <RB key={`${r}${c}`} p={[-0.135 + c * 0.09, 0.23 - r * 0.075, 0.125]} s={[0.07, 0.055, 0.04]} rad={0.015} c={c === 3 ? "#F08A3C" : r === 2 && c === 0 ? "#E0463C" : "#ECECEC"} rough={0.4} />
            )))}
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- 人（失敗役） ----------
export type Look = { skin: string; hair: string; top: string; pants: string; shoe?: string };
export const MAN: Look = { skin: "#EDC3A0", hair: "#3A2C22", top: "#C9A46A", pants: "#5C6B80", shoe: "#3A2E28" };
export const Man: React.FC<{ p?: V3; ry?: number; pose?: PoseName; mix?: PoseMix; t: number; face?: "normal" | "shock" | "sad" | "tired"; look?: Look; sweat?: boolean; eyePop?: number; cop?: boolean; warrant?: THREE.Texture | null }> = ({ p = [0, 0, 0], ry = 0, pose: pose0 = "stand", mix, t, face = "normal", look = MAN, sweat, eyePop = 0, cop, warrant }) => {
  const SY = 1.36, SX = 0.21, HX = 0.1, HY = 0.86, L = look;
  const pose = pose0.replace(/^sit/, "") as PoseName;
  const j = poseMix(pose0, mix, t, SX, SY, HX, HY);
  // まばたき：約3秒ごとに一瞬とじる（おどろいている時はしない）
  const bl = face === "shock" ? 1 : (t % 3.1 < 0.1 ? 0.12 : 1);
  const ep = 1 + eyePop;
  const arm = (e: V3, h: V3, s: number) => (<>
    <Seg a={[s * SX, SY, 0]} b={e} rad={0.058} c={L.top} /><Seg a={e} b={h} rad={0.052} c={L.top} />
    <Ball p={h} rad={0.06} s={[1, 1.1, 0.85]} c={L.skin} />
  </>);
  const eyeW = face === "shock" ? 0.036 : 0.03, pup = face === "shock" ? 0.012 : 0.017;
  const lidY = face === "tired" ? 0.012 : 0;
  return (
    <group position={[p[0], p[1] + j.bob - j.drop, p[2]]} rotation={[0, ry, 0]}>
      <Seg a={[-HX, HY, 0]} b={j.kL} rad={0.07} c={L.pants} /><Seg a={j.kL} b={j.fL} rad={0.064} c={L.pants} />
      <Seg a={[HX, HY, 0]} b={j.kR} rad={0.07} c={L.pants} /><Seg a={j.kR} b={j.fR} rad={0.064} c={L.pants} />
      <RB p={[j.fL[0], j.fL[1] - 0.05, j.fL[2] + 0.05]} s={[0.13, 0.09, 0.26]} rad={0.04} c={L.shoe ?? "#333"} />
      <RB p={[j.fR[0], j.fR[1] - 0.05, j.fR[2] + 0.05]} s={[0.13, 0.09, 0.26]} rad={0.04} c={L.shoe ?? "#333"} />
      <group position={[0, HY, 0]} rotation={[j.tilt, 0, 0]}>
        <group position={[0, -HY, 0]}>
          <RB p={[0, 1.12, 0]} s={[0.42, 0.56, 0.27]} rad={0.13} c={L.top} />
          {[-1, 1].map((k) => <Ball key={"sh" + k} p={[k * 0.19, 1.33, 0]} rad={0.075} s={[1, 0.8, 1]} c={L.top} />)}
          <mesh position={[0, 1.39, 0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.075, 0.028, 10, 24]} /><M c={L.top} /></mesh>
          <RB p={[0, 1.12, 0.122]} s={[0.03, 0.5, 0.01]} rad={0.004} c="#8A6E3E" />
          {arm(j.eL, j.hL, -1)}{arm(j.eR, j.hR, 1)}
          {pose === "phone" ? <RB p={[j.hR[0] - 0.03, j.hR[1] + 0.03, j.hR[2] + 0.03]} s={[0.04, 0.15, 0.08]} rad={0.012} c="#222" e="#6FB8FF" ei={0.2} /> : null}
          {pose === "vcall" || pose === "hang" ? <group position={[j.hR[0], j.hR[1] + 0.07, j.hR[2]]} rotation={[-0.35, 0, 0]}>
            <RB s={[0.085, 0.16, 0.015]} rad={0.012} c="#1A1A1E" /><mesh position={[0, 0, -0.009]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.075, 0.145]} /><meshBasicMaterial color="#9FD0FF" /></mesh>
            <pointLight position={[0, 0, -0.15]} intensity={0.18} distance={0.6} color="#9FD0FF" />
          </group> : null}
          {pose === "present" && warrant ? <group position={[j.hR[0] + 0.08, j.hR[1] + 0.12, j.hR[2] + 0.04]}>
            <mesh castShadow><planeGeometry args={[0.32, 0.44]} /><meshStandardMaterial map={warrant} side={THREE.DoubleSide} emissiveMap={warrant} emissive="#ffffff" emissiveIntensity={0.25} /></mesh>
          </group> : null}
          {cop ? <><RB p={[0, 1.33, 0.13]} s={[0.07, 0.07, 0.02]} rad={0.01} c="#E8C35A" /><RB p={[0, 0.88, 0]} s={[0.44, 0.06, 0.27]} rad={0.02} c="#1A1A1A" /></> : null}
          <Seg a={[0, 1.38, 0]} b={[0, 1.46, 0]} rad={0.055} c={L.skin} />
          <group position={[0, 1.46, 0]} rotation={[j.head, j.headY, 0]}>
            <Ball p={[0, 0.15, 0]} rad={0.15} s={[1, 1.12, 1]} c={L.skin} rough={0.6} />
            <Ball p={[0, 0.06, 0.035]} rad={0.11} s={[1, 0.8, 1]} c={L.skin} rough={0.6} />
            {[-1, 1].map((k) => <Ball key={"ck" + k} p={[k * 0.085, 0.09, 0.105]} rad={0.028} s={[1, 0.7, 0.5]} c="#F0A79A" rough={0.8} />)}
            <Ball p={[-0.15, 0.14, 0]} rad={0.035} c={L.skin} /><Ball p={[0.15, 0.14, 0]} rad={0.035} c={L.skin} />
            <Ball p={[0, 0.2, -0.018]} rad={0.154} s={[1.0, 0.82, 1.0]} c={L.hair} rough={0.85} />
            <Ball p={[0.03, 0.27, 0.075]} rad={0.1} s={[1.25, 0.38, 0.8]} c={L.hair} rough={0.85} />
            {/* 目 */}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.055, 0.15, 0.135]} scale={[ep, ep * bl, ep]}>
                <Ball rad={eyeW} s={[1, 1.15, 0.5]} c="#FFFFFF" rough={0.3} />
                <Ball p={[0, -lidY, 0.016]} rad={pup} c="#1A1410" rough={0.2} />
                <Ball p={[0.006, 0.008 - lidY, 0.03]} rad={pup * 0.32} c="#FFFFFF" e="#FFFFFF" ei={0.6} />
                <RB p={[0, face === "shock" ? 0.075 : 0.058, 0.01]} r={[0, 0, face === "sad" ? -s * 0.35 : face === "shock" ? s * 0.15 : -s * 0.08]} s={[0.065, 0.016, 0.02]} rad={0.007} c={L.hair} />
                {face === "tired" ? <RB p={[0, 0.02, 0.018]} s={[0.07, 0.022, 0.01]} rad={0.006} c={L.skin} /> : null}
              </group>
            ))}
            <Ball p={[0, 0.1, 0.15]} rad={0.022} s={[1, 1, 0.9]} c="#E2B08C" />
            {face === "shock" ? <Ball p={[0, 0.04, 0.135]} rad={0.02} s={[1, 1.35, 0.45]} c="#5A2222" />
              : face === "sad" ? <RB p={[0, 0.04, 0.138]} r={[0, 0, 0]} s={[0.06, 0.012, 0.01]} rad={0.005} c="#7A3A3A" />
              : <RB p={[0, 0.045, 0.138]} s={[0.055, 0.012, 0.01]} rad={0.005} c="#8A4A3A" />}
            {cop ? <>
              <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.165, 0.155, 0.11, 24]} /><M c="#1F2A44" /></mesh>
              <mesh position={[0, 0.36, 0]} castShadow><cylinderGeometry args={[0.18, 0.165, 0.03, 24]} /><M c="#1F2A44" /></mesh>
              <RB p={[0, 0.245, 0.12]} s={[0.24, 0.02, 0.12]} rad={0.008} c="#111" />
              <RB p={[0, 0.31, 0.162]} s={[0.05, 0.05, 0.01]} rad={0.008} c="#E8C35A" />
              {[-1, 1].map((k) => <RB key={k} p={[k * 0.058, 0.155, 0.152]} s={[0.075, 0.05, 0.015]} rad={0.012} c="#0B0B0B" rough={0.15} />)}
              <RB p={[0, 0.155, 0.155]} s={[0.05, 0.01, 0.01]} rad={0.003} c="#0B0B0B" />
              <RB p={[0, 0.075, 0.145]} s={[0.1, 0.025, 0.02]} rad={0.01} c="#2A1E16" />
            </> : null}
            {sweat ? <Ball p={[-0.15, 0.24 - ((t * 0.5 + 0.07) % 0.15), 0.07]} rad={0.018} s={[1, 1.4, 1]} c="#9FDCFF" e="#9FDCFF" ei={0.4} /> : null}
            {sweat ? <Ball p={[0.15, 0.22 - ((t * 0.4) % 0.15), 0.07]} rad={0.022} s={[1, 1.4, 1]} c="#9FDCFF" e="#9FDCFF" ei={0.4} /> : null}
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- 住宅街 ----------
const stripeTex = () => {
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256; const g = cv.getContext("2d")!;
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#1A1A1A" : "#F2C230"; g.beginPath(); g.moveTo(0, i * 32); g.lineTo(64, i * 32 - 20); g.lineTo(64, i * 32 + 12); g.lineTo(0, i * 32 + 32); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const blockTex = () => {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const g = cv.getContext("2d")!;
  g.fillStyle = "#C4BFB4"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#A39E92"; g.lineWidth = 3;
  for (let y = 0; y <= 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { const xx = x * 64 + (y % 2 ? 32 : 0); g.beginPath(); g.moveTo(xx, y * 32); g.lineTo(xx, y * 32 + 32); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

const Pole: React.FC<{ p: V3; tex: THREE.Texture }> = ({ p, tex }) => (
  <group position={p}>
    <mesh position={[0, 4.5, 0]} castShadow><cylinderGeometry args={[0.13, 0.17, 9, 20]} /><M c="#B9B6AE" r={0.8} /></mesh>
    <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.18, 0.18, 1.8, 20]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
    <RB p={[0, 7.8, 0]} s={[1.6, 0.1, 0.1]} c="#7A7A7A" rad={0.02} />
    <mesh position={[0.5, 7.2, 0]} castShadow><cylinderGeometry args={[0.22, 0.22, 0.6, 14]} /><M c="#8C8C8C" /></mesh>
  </group>
);

const House: React.FC<{ p: V3; c: string; roof: string; ry?: number; w?: number }> = ({ p, c, roof, ry = 0, w = 6 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <RB p={[0, 3, 0]} s={[w, 6, 6]} c={c} rad={0.04} rough={0.85} />
    <mesh position={[0, 6.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.15 * w / 6, 1, 1.15]} castShadow><coneGeometry args={[4.6, 1.9, 4]} /><M c={roof} r={0.7} /></mesh>
    {[[-1.5, 4.3], [1.5, 4.3], [-1.5, 1.6], [1.6, 1.6]].map(([x, y], i) => (
      <group key={i} position={[x * w / 6, y, 3.01]}>
        <RB s={[1.3, 1.1, 0.08]} c="#F4F4F0" rad={0.02} />
        <RB p={[0, 0, 0.03]} s={[1.1, 0.92, 0.04]} c="#5E7C99" rad={0.01} rough={0.15} />
      </group>
    ))}
    <RB p={[0, 5.15, 3.2]} s={[w * 0.9, 0.08, 0.5]} c="#8A8A8A" rad={0.02} />
  </group>
);

export const Town: React.FC<{ len?: number }> = ({ len = 90 }) => {
  const st = useMemo(stripeTex, []);
  const bt = useMemo(() => { const t = blockTex(); t.repeat.set(len / 2.4, 1); return t; }, [len]);
  const houses = ["#F1ECE2", "#E6DCCB", "#D9DDE0", "#EFE3D0", "#E9E9E9", "#D8CFC0"];
  const roofs = ["#4A4E57", "#5A4A42", "#3F4752", "#6A5848"];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -len / 2 + 10]} receiveShadow><planeGeometry args={[60, len]} /><M c="#6E6F73" r={0.95} /></mesh>
      {[-1.9, 1.9].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, -len / 2 + 10]} receiveShadow><planeGeometry args={[0.15, len]} /><M c="#EDEDED" r={0.9} /></mesh>)}
      {[-2.6, 2.6].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.7, -len / 2 + 10]} castShadow receiveShadow><boxGeometry args={[0.2, 1.4, len]} /><meshStandardMaterial map={bt} roughness={0.9} /></mesh>
          <RB p={[x, 1.43, -len / 2 + 10]} s={[0.26, 0.07, len]} c="#B3AEA3" rad={0.02} />
        </group>
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <React.Fragment key={i}>
          <House p={[-6.2, 0, 6 - i * 9]} c={houses[i % 6]} roof={roofs[i % 4]} ry={Math.PI / 2} />
          <House p={[6.2, 0, 2 - i * 9]} c={houses[(i + 3) % 6]} roof={roofs[(i + 1) % 4]} ry={-Math.PI / 2} />
        </React.Fragment>
      ))}
      {Array.from({ length: 6 }).map((_, i) => <Pole key={i} p={[2.3, 0, 4 - i * 14]} tex={st} />)}
      {[7.3, 7.0].map((y, k) => <mesh key={k} position={[2.3 + 0.6 * k, y, -30]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 90, 6]} /><M c="#222" /></mesh>)}
      {/* 自販機 */}
      <group position={[-2.1, 0, -3]} rotation={[0, Math.PI / 2, 0]}>
        <RB p={[0, 0.9, 0]} s={[0.95, 1.8, 0.7]} c="#D9332B" rad={0.04} />
        <RB p={[0, 1.2, 0.36]} s={[0.8, 0.8, 0.02]} c="#EAF4FF" rad={0.01} e="#DDEEFF" ei={0.5} />
      </group>
      {/* 木 */}
      {[[-3.6, 0, -12], [3.7, 0, -20], [-3.6, 0, -28]].map((q, i) => (
        <group key={i} position={q as V3}>
          <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.12, 0.16, 3, 10]} /><M c="#6B4A32" /></mesh>
          <Ball p={[0, 3.4, 0]} rad={1.3} c={["#D9822B", "#C9612A", "#E0A23A"][i]} rough={0.9} />
          <Ball p={[0.6, 2.9, 0.4]} rad={0.9} c={["#E39A3A", "#D47335", "#C9822B"][i]} rough={0.9} />
        </group>
      ))}
    </group>
  );
};

// ---------- 部屋（夜）とニセ警察の事務所 ----------
const nightTex = () => {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#0B1230"); gr.addColorStop(1, "#27305A"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) { const x = i * 30 - 5, h = 60 + ((i * 53) % 90); g.fillStyle = "#151A33"; g.fillRect(x, 256 - h, 26, h);
    for (let y = 256 - h + 6; y < 250; y += 12) for (let xx = x + 4; xx < x + 22; xx += 8) if ((xx * 7 + y * 3) % 5 < 2) { g.fillStyle = "#FFD98A"; g.fillRect(xx, y, 4, 5); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const signTex2 = (txt: string) => {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 192; const g = cv.getContext("2d")!;
  g.fillStyle = "#F4F1E8"; g.fillRect(0, 0, 512, 192); g.strokeStyle = "#1B2B5A"; g.lineWidth = 10; g.strokeRect(8, 8, 496, 176);
  g.fillStyle = "#1B2B5A"; g.font = "900 118px Black"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 290, 100);
  g.fillStyle = "#E8C35A"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 22 : 50; g.lineTo(80 + Math.cos(a) * r, 96 + Math.sin(a) * r); } g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const Room: React.FC<{ p: V3; wall?: string }> = ({ p, wall = "#D9CBB4" }) => {
  const nt = useMemo(nightTex, []);
  return (
    <group position={p}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><M c="#9A7452" r={0.7} /></mesh>
      {Array.from({ length: 10 }).map((_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-4 + i * 0.8, 0.002, 0]}><planeGeometry args={[0.01, 8]} /><M c="#7C5A3E" /></mesh>)}
      <mesh position={[0, 1.6, -1.6]} receiveShadow><planeGeometry args={[8, 3.2]} /><M c={wall} r={0.9} /></mesh>
      <mesh position={[-2.4, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[8, 3.2]} /><M c={wall} r={0.9} /></mesh>
      <mesh position={[2.4, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[8, 3.2]} /><M c={wall} r={0.9} /></mesh>
      {/* 窓（夜の町） */}
      <RB p={[0.9, 1.7, -1.58]} s={[1.5, 1.1, 0.05]} c="#EDEDED" rad={0.02} />
      <mesh position={[0.9, 1.7, -1.55]}><planeGeometry args={[1.36, 0.96]} /><meshBasicMaterial map={nt} /></mesh>
      <RB p={[0.9, 1.7, -1.54]} s={[0.04, 0.96, 0.02]} c="#EDEDED" rad={0.01} />
      {/* ベッド */}
      <group position={[-1.5, 0, -0.6]}>
        <RB p={[0, 0.22, 0]} s={[1.0, 0.44, 1.9]} c="#6B5440" rad={0.05} />
        <RB p={[0, 0.5, 0.05]} s={[0.94, 0.14, 1.8]} c="#EEF1F5" rad={0.06} />
        <RB p={[0, 0.6, 0.25]} s={[0.96, 0.1, 1.3]} c="#5C7FB5" rad={0.05} />
        <RB p={[0, 0.63, -0.68]} s={[0.6, 0.14, 0.32]} c="#FFFFFF" rad={0.07} />
      </group>
      {/* 机とランプ */}
      <group position={[1.6, 0, -1.1]}>
        <RB p={[0, 0.72, 0]} s={[1.1, 0.06, 0.6]} c="#C9A27A" rad={0.02} />
        {[[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].map(([x, z], i) => <RB key={i} p={[x, 0.36, z]} s={[0.05, 0.72, 0.05]} c="#8E6E50" rad={0.01} />)}
        <mesh position={[-0.3, 0.98, 0]}><coneGeometry args={[0.14, 0.18, 20, 1, true]} /><M c="#F2D9A0" e="#FFD58A" ei={0.8} /></mesh>
        <pointLight position={[-0.3, 0.95, 0.05]} intensity={2.2} distance={5} decay={1.6} color="#FFC97A" castShadow={false} />
      </group>
      <RB p={[-0.6, 1.9, -1.58]} s={[0.6, 0.8, 0.02]} c="#E46A4E" rad={0.01} />
    </group>
  );
};
export const Office: React.FC<{ p: V3; sign?: string }> = ({ p, sign = "警祭" }) => {
  const st = useMemo(() => signTex2(sign), [sign]);
  return (
    <group position={p}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><M c="#5E6168" r={0.9} /></mesh>
      <mesh position={[0, 1.6, -1.2]} receiveShadow><planeGeometry args={[8, 3.2]} /><M c="#B9BEC4" r={0.9} /></mesh>
      <mesh position={[0.42, 1.5, -1.17]}><planeGeometry args={[0.8, 0.3]} /><meshStandardMaterial map={st} emissiveMap={st} emissive="#fff" emissiveIntensity={0.2} /></mesh>
      {/* ブラインド */}
      {Array.from({ length: 12 }).map((_, i) => <RB key={i} p={[1.55, 1.2 + i * 0.07, -1.16]} s={[0.9, 0.035, 0.02]} c="#DCDCD6" rad={0.005} />)}
      {Array.from({ length: 12 }).map((_, i) => <RB key={"b" + i} p={[-1.55, 1.2 + i * 0.07, -1.16]} s={[0.9, 0.035, 0.02]} c="#DCDCD6" rad={0.005} />)}
      <RB p={[0, 0.74, 0.55]} s={[1.6, 0.06, 0.7]} c="#4A3A2E" rad={0.02} />
      <RB p={[0, 0.37, 0.55]} s={[1.5, 0.7, 0.6]} c="#3A2E24" rad={0.02} />
      <mesh position={[0, 3.0, 0.5]}><boxGeometry args={[1.2, 0.04, 0.2]} /><M c="#fff" e="#E8F0FF" ei={1.2} /></mesh>
    </group>
  );
};
export const NightLight: React.FC<{ cool?: boolean }> = ({ cool }) => (<>
  <hemisphereLight args={[cool ? "#C9D6F0" : "#7484B4", cool ? "#5A5A60" : "#3A3040", cool ? 0.9 : 0.8]} />
  <directionalLight position={[2, 5, 4]} intensity={cool ? 1.6 : 1.0} color={cool ? "#F2F6FF" : "#AFC0FF"} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0004} shadow-normalBias={0.02} />
  <ambientLight intensity={0.18} />
  <color attach="background" args={[cool ? "#8A9099" : "#1A1D2E"]} />
</>);
export const warrantTex = () => {
  const cv = document.createElement("canvas"); cv.width = 320; cv.height = 440; const g = cv.getContext("2d")!;
  g.fillStyle = "#FFFDF2"; g.fillRect(0, 0, 320, 440); g.strokeStyle = "#8C1C1C"; g.lineWidth = 8; g.strokeRect(10, 10, 300, 420);
  g.fillStyle = "#111"; g.font = "900 74px Black"; g.textAlign = "center"; g.fillText("逮捕状", 160, 100);
  g.fillStyle = "#777"; for (let y = 140; y < 360; y += 26) g.fillRect(40, y, 240 - ((y * 7) % 60), 8);
  g.fillStyle = "#D42A2A"; g.beginPath(); g.arc(240, 380, 30, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------- 光とカメラ ----------
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
export const DayLight: React.FC<{ warm?: number }> = ({ warm = 0 }) => (<>
  <hemisphereLight args={[mix("#DCEBFF", "#FFC9A0", warm), mix("#8A7F70", "#6A4E52", warm), 1.1 - 0.35 * warm]} />
  <directionalLight position={[-8, 14 - 9 * warm, 9]} intensity={2.6 - 0.6 * warm} color={mix("#FFF1DC", "#FF9A55", warm)} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0004} shadow-normalBias={0.02} />
  <ambientLight intensity={0.25} />
  <fog attach="fog" args={[mix("#D6E4EE", "#E8A888", warm), 18, 75]} />
  <color attach="background" args={[mix("#BFD8EC", "#F0A07A", warm)]} />
</>);

export const Cam: React.FC<{ pos: V3; look: V3; fov?: number; roll?: number }> = ({ pos, look, fov = 40, roll = 0 }) => {
  const { camera, gl } = useThree();
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  camera.position.set(...pos);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.lookAt(...look);
  if (roll) camera.rotateZ(roll);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

// ---------- 雪の夜道と車（電田計③） ----------
const SnowLook: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as any).environmentIntensity = 0.35;
  }, [gl, scene]);
  return null;
};
let haloTexC: THREE.Texture | null = null;
const haloTex = () => {
  if (haloTexC) return haloTexC;
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); haloTexC = new THREE.CanvasTexture(cv); return haloTexC;
};
// 光のにじみ（街灯・ライトのまわり）
export const Halo: React.FC<{ p: V3; s: number; c: string; o?: number }> = ({ p, s, c, o = 0.8 }) => (
  <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={haloTex()} color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
);
export const SnowLight: React.FC = () => (<>
  <SnowLook />
  <hemisphereLight args={["#AFC3EE", "#E9EEF6", 1.0]} />
  <directionalLight position={[3, 7, 4]} intensity={1.3} color="#DCE6FF" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} shadow-normalBias={0.02} />
  <ambientLight intensity={0.22} />
  <fog attach="fog" args={["#3B4868", 7, 30]} />
  <color attach="background" args={["#2B3655"]} />
</>);
const Flakes: React.FC<{ t: number; c: V3; n?: number; sz?: number; seed?: number }> = ({ t, c, n = 260, sz = 0.045, seed = 0 }) => {
  // 車の中と車の前（カメラと顔のあいだ）には雪を降らせない
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = (k: number) => { const x = Math.sin((i + seed * 1000) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    pos[i * 3] = c[0] + (r(1) - 0.5) * 9 + Math.sin(t * 0.9 + i) * 0.15;
    pos[i * 3 + 1] = 4.2 - ((r(2) * 4.2 + t * (0.55 + r(3) * 0.4)) % 4.2);
    pos[i * 3 + 2] = c[2] + (r(4) - 0.5) * 9 + t * 0.25 % 1;
    const lx = pos[i * 3] - c[0], lz = pos[i * 3 + 2] - c[2], ly = pos[i * 3 + 1];
    if (lx > -1.2 && lx < 2.4 && lz > -1.5 && lz < 4.0 && ly > 0.8 && ly < 2.6) pos[i * 3 + 1] = -5;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return <points geometry={geo}><pointsMaterial color="#FFFFFF" size={sz} sizeAttenuation transparent opacity={0.9} depthWrite={false} /></points>;
};
// ガスの通り道：マフラー → 車の下 → 車内（赤い線と矢じり）
const GasPath: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.5, 0.28, -2.15), new THREE.Vector3(-0.45, 0.16, -1.6), new THREE.Vector3(-0.2, 0.16, -0.6), new THREE.Vector3(0.05, 0.4, 0.05), new THREE.Vector3(0.15, 0.95, 0.25)]), 60, 0.025, 8), []);
  const k = 0.75 + 0.25 * Math.sin(t * 6);
  return <group>
    <mesh geometry={geo} renderOrder={11}><meshBasicMaterial color="#FF3B30" transparent opacity={0.85 * k} depthTest={false} /></mesh>
    <mesh position={[0.15, 1.0, 0.27]} rotation={[0.35, 0, 0]} renderOrder={11}><coneGeometry args={[0.07, 0.16, 16]} /><meshBasicMaterial color="#FF3B30" depthTest={false} transparent opacity={0.9 * k} /></mesh>
  </group>;
};
let snowGroundC: THREE.BufferGeometry | null = null;
const snowGround = () => {
  if (snowGroundC) return snowGroundC;
  const g = new THREE.PlaneGeometry(60, 60, 160, 160); const a = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), d = Math.abs(x);
    const road = Math.min(1, Math.max(0, (d - 1.6) / 1.5)); // 道の上は平ら、道の外ほどでこぼこ
    const h = (Math.sin(x * 1.3 + y * 0.7) * 0.5 + Math.sin(x * 0.45 - y * 1.1) * 0.6 + Math.sin(x * 2.9 + y * 2.3) * 0.15) * 0.09 * road;
    const track = d < 1.2 ? -0.025 * Math.exp(-Math.pow((d - 0.6) / 0.12, 2)) : 0; // タイヤのあと
    a.setZ(i, h + track);
  }
  g.computeVertexNormals(); snowGroundC = g; return g;
};
// p：運転席の人の位置。snow：雪の高さ 0〜1。gas：車内の排気ガス 0〜1。engine：エンジンON。clear：マフラーのまわりを除雪ずみ。win：窓のすきま 0〜1。mark：マフラーに赤い輪
export const SnowCar: React.FC<{ p: V3; t: number; snow?: number; gas?: number; engine?: boolean; clear?: boolean; win?: number; mark?: boolean; tall?: boolean; cut?: boolean; noglass?: boolean }> = ({ p, t, snow = 0.3, gas = 0, engine = false, clear = false, win = 0, mark = false, tall = false, cut = false, noglass = false }) => {
  const cx = p[0] - 0.4, cz = p[2] - 0.6;
  const R = tall ? 0.24 : 0; // 電田計は頭が大きいので屋根を上げる
  const h = 0.18 + 0.62 * snow, rearH = clear ? 0.1 : h;
  const glass = (q: V3, sz: V3) => noglass ? null : <mesh position={q}><boxGeometry args={sz} /><meshStandardMaterial color="#8FB3D9" transparent opacity={0.3} roughness={0.05} metalness={0.3} depthWrite={false} /></mesh>;
  const blocked = !clear && snow > 0.45;
  const puffs = engine ? Array.from({ length: blocked ? 14 : 7 }).map((_, i) => {
    const n = blocked ? 14 : 7, k = ((t * 0.45 + i / n) % 1);
    let q: V3, sc: number, op: number;
    if (blocked) { // マフラー → 車の下 → 車内へ
      const zs = -1.98 + Math.min(1, k / 0.55) * 1.5, ys = k < 0.55 ? 0.22 : 0.22 + (k - 0.55) / 0.45 * 0.95;
      q = [cx - 0.5 + (k > 0.55 ? (k - 0.55) * 1.6 : 0) + Math.sin(i * 7) * 0.12, ys, cz + zs + Math.cos(i * 3) * 0.15]; sc = 0.12 + k * 0.16; op = 0.6 * Math.min(1, gas * 2 + 0.3);
    } else { q = [cx - 0.5 + Math.sin(i * 2) * 0.1 * k, 0.3 + k * 0.5, cz - 2.0 - k * 1.2]; sc = 0.12 + k * 0.25; op = 0.35 * (1 - k); }
    const under = blocked && k < 0.55; // 雪の中・車の下を流れる煙は、雪をすかして見せる
    return <mesh key={i} position={q} scale={sc} renderOrder={under ? 9 : 0}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color={blocked ? "#6B5A8C" : "#8E949E"} transparent opacity={under ? 0.8 : op} depthWrite={false} depthTest={!under} /></mesh>;
  }) : null;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, cz]} receiveShadow geometry={snowGround()}><M c="#E9EEF5" r={0.9} /></mesh>
      {[-0.6, 0.6].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[cx + x, 0.004, cz + 6]} receiveShadow><planeGeometry args={[0.3, 16]} /><M c="#C7CFDB" r={0.95} /></mesh>)}
      {/* 雪の土手と、遠くの電柱・木 */}
      {[-3.2, 3.2].map((x) => <RB key={x} p={[cx + x, 0.35, cz]} s={[1.4, 0.7 + 0.5 * snow, 40]} rad={0.3} c="#F4F7FB" rough={0.95} />)}
      {[-12, -4, 4, 12].map((z, i) => <group key={z} position={[cx + (i % 2 ? 3.6 : -3.6), 0, cz + z]}>
        <RB p={[0, 2.2, 0]} s={[0.16, 4.4, 0.16]} c="#6B5B4E" rad={0.03} />
        <mesh position={[0, 4.0, 0]}><sphereGeometry args={[0.18, 12, 8]} /><meshStandardMaterial color="#FFE9B0" emissive="#FFD27A" emissiveIntensity={1.4} /></mesh>
        <Halo p={[0, 4.0, 0]} s={2.4} c="#FFC97A" o={0.55} />
      </group>)}
      {[-4, 4].map((z, i) => <pointLight key={"sl" + z} position={[cx + (i % 2 ? 3.6 : -3.6), 3.8, cz + z]} color="#FFD49A" intensity={6} distance={11} decay={1.6} />)}
      {[[-14, -26], [-5, -30], [6, -28], [16, -24], [-20, 10], [20, 6]].map(([x, z], i) => <mesh key={"mt" + i} position={[cx + x, 0, cz + z]}><coneGeometry args={[5 + (i % 3) * 1.5, 6 + (i % 2) * 3, 5]} /><meshStandardMaterial color="#5E6B8C" roughness={1} /></mesh>)}
      {Array.from({ length: 16 }).map((_, i) => { const x = (i % 2 ? 1 : -1) * (5.2 + (i * 1.7) % 3), z = -16 + i * 2.3; return <group key={"tr" + i} position={[cx + x, 0, cz + z]}>
        <mesh position={[0, 1.1, 0]}><coneGeometry args={[0.8, 2.2, 7]} /><meshStandardMaterial color="#2F4A44" roughness={0.9} /></mesh>
        <mesh position={[0, 1.55, 0]}><coneGeometry args={[0.62, 1.1, 7]} /><meshStandardMaterial color="#F2F5FA" roughness={0.95} /></mesh>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.1, 0.12, 0.4, 6]} /><meshStandardMaterial color="#4A3B30" /></mesh></group>; })}
      {[[0, 8.5], [0.1, -8.5], [0, 15]].map(([x, z], i) => <group key={"oc" + i} position={[cx + x, 0, cz + z]}>
        <RB p={[0, 0.62, 0]} s={[1.7, 0.62, 3.9]} rad={0.16} c={["#3D5A80", "#E8E8E8", "#2B2B2B"][i]} rough={0.35} />
        <RB p={[0, 1.25, -0.3]} s={[1.5, 0.6, 2.0]} rad={0.12} c="#5D7590" rough={0.2} />
        <RB p={[0, 1.62, -0.3]} s={[1.5, 0.18, 2.0]} rad={0.08} c="#F7F9FC" rough={0.95} />
        <RB p={[0, 0.3, 0]} s={[2.4, 0.6, 4.4]} rad={0.25} c="#F4F7FB" rough={0.95} />
        {[-0.55, 0.55].map((xx) => <RB key={xx} p={[xx, 0.78, -1.96]} s={[0.26, 0.14, 0.04]} rad={0.03} c="#C21E1E" e="#FF2A2A" ei={1.2} />)}
      </group>)}
      {/* 車 */}
      <group position={[cx, 0, cz]}>
        <RB p={[0, 0.62, 0]} s={[1.7, 0.62, 3.9]} rad={0.16} c="#C8323A" rough={0.22} />
        {cut ? null : <RB p={[0, 1.53 + R, -0.35]} s={[1.56, 0.12, 2.06]} rad={0.06} c="#B12C33" rough={0.3} />}
        {[[-0.72, 0.62], [0.72, 0.62], [-0.72, -1.32], [0.72, -1.32]].map(([x, z], i) => <RB key={i} p={[x, 1.22 + R / 2, z]} s={[0.11, 0.62 + R, 0.11]} rad={0.03} c="#B12C33" />)}
        {glass([0, 1.2 + R / 2, 0.64], [1.42, 0.56 + R, 0.02])}
        {glass([0, 1.2 + R / 2, -1.34], [1.42, 0.56 + R, 0.02])}
        {glass([-0.75, 1.2 + R / 2, -0.35], [0.02, 0.56 + R, 1.9])}
        {glass([0.75, 1.2 + R / 2 - 0.13 * win, -0.35 + 0.47], [0.02, 0.56 + R, 0.95])}
        {win > 0 ? <RB p={[0.75, 1.48 + R - 0.13 * win, -0.35 + 0.47]} s={[0.04, 0.03, 0.95]} rad={0.01} c="#111" /> : null}
        {win > 0 && gas > 0.2 ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const ph = (t * 0.35 + i / 7) % 1;
          return <mesh key={"wg" + i} position={[0.55 - 0.9 * ((i * 0.37) % 1), 0.75 + 0.35 * ph, -0.25 + 0.55 * ((i * 0.61) % 1)]} renderOrder={9}>
            <sphereGeometry args={[0.16 + 0.1 * ph, 14, 10]} /><meshBasicMaterial color="#6B5A8C" transparent opacity={0.55 * gas * (1 - ph * 0.6)} depthTest={false} depthWrite={false} /></mesh>;
        }) : null}
        {win > 0 ? (
          <group position={[1.3 + 0.08 * Math.sin(t * 8), 1.49 + R - 0.13 * win, 0.12]}>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[0.22, 0, 0]} renderOrder={10}><cylinderGeometry args={[0.045, 0.045, 0.4, 12]} /><meshBasicMaterial color="#FFD23F" depthTest={false} /></mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.06, 0, 0]} renderOrder={10}><coneGeometry args={[0.11, 0.2, 16]} /><meshBasicMaterial color="#FFD23F" depthTest={false} /></mesh>
          </group>
        ) : null}
        {glass([0.75, 1.2 + R / 2, -0.35 - 0.47], [0.02, 0.56 + R, 0.95])}
        {/* 席とハンドル */}
        <RB p={[0.4, 0.98, 0.18]} s={[0.52, 0.72, 0.14]} r={[-0.12, 0, 0]} rad={0.06} c="#3A3D44" />
        <RB p={[0.4, 0.5, 0.55]} s={[0.52, 0.14, 0.55]} rad={0.05} c="#3A3D44" />
        <RB p={[-0.4, 0.98, 0.18]} s={[0.52, 0.72, 0.14]} r={[-0.12, 0, 0]} rad={0.06} c="#3A3D44" />
        <mesh position={[0.4, 0.98, 1.22]} rotation={[-1.25, 0, 0]}><torusGeometry args={[0.14, 0.022, 8, 24]} /><M c="#222" /></mesh>
        <RB p={[0, 0.97, 1.2]} s={[1.5, 0.12, 0.4]} rad={0.04} c="#2E3036" />
        <RB p={[0.4, 1.06, 1.32]} s={[0.42, 0.1, 0.14]} r={[-0.3, 0, 0]} rad={0.03} c="#1E2026" />
        {[-0.09, 0.09].map((x) => <mesh key={"g" + x} position={[0.4 + x, 1.07, 1.255]} rotation={[-0.3, 0, 0]}><circleGeometry args={[0.04, 24]} /><meshBasicMaterial color={engine ? "#7FD3FF" : "#2A3A48"} /></mesh>)}
        <RB p={[0, 1.08, 1.3]} s={[0.24, 0.13, 0.03]} r={[-0.25, 0, 0]} rad={0.015} c="#111" e={engine ? "#3A6FA8" : "#0A0A0A"} ei={engine ? 0.8 : 0} />
        <RB p={[-0.04, 0.88, 1.0]} s={[0.22, 0.2, 0.5]} rad={0.04} c="#2A2C32" />
        <mesh position={[0.15, 1.04, 1.235]} rotation={[-0.25, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.02, 20]} /><meshStandardMaterial color={engine ? "#FF5A4A" : "#5A2A2A"} emissive={engine ? "#FF3A2A" : "#000"} emissiveIntensity={engine ? 1.2 : 0} /></mesh>
        {[[-0.86, 1.25], [0.86, 1.25], [-0.86, -1.25], [0.86, -1.25]].map(([x, z], i) => <mesh key={i} position={[x, 0.33, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.33, 0.33, 0.24, 20]} /><M c="#1C1C1E" /></mesh>)}
        {[-0.55, 0.55].map((x) => <RB key={x} p={[x, 0.75, 1.95]} s={[0.32, 0.14, 0.04]} rad={0.03} c="#FFF6D8" e="#FFF1C0" ei={engine ? 1.5 : 0.2} />)}
        {engine ? [-0.55, 0.55].map((x) => <Halo key={"hh" + x} p={[x, 0.75, 2.02]} s={0.9} c="#FFF1C0" o={0.7} />) : null}
        {engine ? [-0.62, 0.62].map((x) => <Halo key={"th" + x} p={[x, 0.78, -2.02]} s={0.6} c="#FF3A3A" o={0.6} />) : null}
        {engine ? <><pointLight position={[0, 0.8, 2.6]} color="#FFF1C0" intensity={2.2} distance={6} decay={2} /><pointLight position={[0, 0.8, -2.5]} color="#FF3A3A" intensity={1.0} distance={3} decay={2} /></> : null}
        {[-0.62, 0.62].map((x) => <RB key={x} p={[x, 0.78, -1.95]} s={[0.26, 0.14, 0.04]} rad={0.03} c="#C21E1E" e="#FF2A2A" ei={engine ? 1.2 : 0.2} />)}
        {/* 車らしさ：バンパー・グリル・ミラー・ドアの線・タイヤハウス・ナンバー・窓の下のふち */}
        <RB p={[0, 0.42, 1.98]} s={[1.74, 0.2, 0.12]} rad={0.06} c="#2B2D33" />
        <RB p={[0, 0.42, -1.98]} s={[1.74, 0.2, 0.12]} rad={0.06} c="#2B2D33" />
        <RB p={[0, 0.66, 1.96]} s={[0.62, 0.16, 0.03]} rad={0.03} c="#1E1F24" />
        <RB p={[0, 0.58, -2.04]} s={[0.36, 0.14, 0.02]} rad={0.01} c="#F2F2EA" />
        {[-1, 1].map((sx) => <group key={"m" + sx}><RB p={[sx * 0.93, 1.02, 0.55]} s={[0.16, 0.12, 0.1]} rad={0.04} c="#B12C33" /><RB p={[sx * 0.86, 1.0, 0.6]} s={[0.06, 0.04, 0.04]} c="#2B2D33" /></group>)}
        {[-1, 1].map((sx) => <RB key={"d" + sx} p={[sx * 0.852, 0.64, -0.2]} s={[0.01, 0.5, 0.012]} c="#7E1C22" />)}
        {[-1, 1].map((sx) => <RB key={"b" + sx} p={[sx * 0.79, 0.94, -0.35]} s={[0.12, 0.05, 2.05]} rad={0.02} c="#9E252C" />)}
        {[[-0.86, 1.25], [0.86, 1.25], [-0.86, -1.25], [0.86, -1.25]].map(([x, z], i) => <group key={"w" + i}>
          <mesh position={[x * 1.0, 0.36, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.39, 0.39, 0.06, 24, 1, true, 0, Math.PI]} /><M c="#141416" /></mesh>
          <mesh position={[x * 1.04, 0.33, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.2, 16]} /><M c="#9AA0A8" m={0.7} r={0.3} /></mesh>
        </group>)}
        {blocked && engine && gas > 0.3 ? <GasPath t={t} /> : null}
        {/* マフラー */}
        <mesh position={[-0.5, 0.28, -1.98]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.3, 16]} /><M c="#5C5F66" m={0.6} r={0.4} /></mesh>
        {mark ? <mesh renderOrder={10} position={[-0.5, 0.28, -2.16]}><torusGeometry args={[0.2 + 0.02 * Math.sin(t * 8), 0.03, 8, 32]} /><meshBasicMaterial color="#FF3B30" depthTest={false} transparent /></mesh> : null}
        {/* 車の上と横の雪 */}
        {cut ? null : <RB p={[0, 1.6 + R, -0.35]} s={[1.4, 0.06 + 0.16 * snow, 1.9]} rad={0.05} c="#F7F9FC" rough={0.95} />}
        <RB p={[0, 0.96, 1.5]} s={[1.5, 0.04 + 0.1 * snow, 0.8]} rad={0.04} c="#F7F9FC" rough={0.95} />
        {[-1.2, 1.2].map((x) => <RB key={x} p={[x, h / 2, 0]} s={[0.7, h, 4.4]} rad={0.2} c="#F4F7FB" rough={0.95} />)}
        <RB p={[0, rearH / 2, -2.45]} s={[2.4, rearH, 0.9]} rad={0.2} c="#F4F7FB" rough={0.95} />
        {clear ? <RB p={[-0.5, 0.06, -2.3]} s={[0.9, 0.08, 0.5]} rad={0.04} c="#DDE3EC" rough={0.95} /> : null}
        {/* 車内の排気ガス */}
        {gas > 0 ? <mesh position={[0, 1.15 + R / 2, -0.35]}><boxGeometry args={[1.38, 0.7 + R, 1.86]} /><meshBasicMaterial color="#7D6E93" transparent opacity={0.62 * gas} depthWrite={false} /></mesh> : null}
      </group>
      {puffs}
      {gas > 0.2 ? [0, 1, 2, 3].map((i) => <mesh key={"h" + i} position={[cx + 0.1 * Math.sin(t * 0.5 + i), 0.85 + i * 0.17 + R * 0.4, cz - 0.3 + 0.1 * Math.cos(t * 0.4 + i)]} scale={[0.66, 0.07, 0.9]}>
        <sphereGeometry args={[1, 20, 10]} /><meshBasicMaterial color="#7D6E93" transparent opacity={0.32 * Math.min(1, (gas - 0.2) * 2)} depthWrite={false} /></mesh>) : null}
      <Flakes t={t} c={[cx, 0, cz]} />
      <Flakes t={t} c={[cx, 0, cz]} n={140} sz={0.085} seed={1} />
    </group>
  );
};
