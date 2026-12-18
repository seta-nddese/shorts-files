// 縦ショート「電田計」3D版：1〜2秒ごとにカメラが切りかわる。上に❌✅ラベル、真ん中に大きい字幕。
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, interpolate, spring } from "remotion";
import * as THREE from "three";
import { Kei, Man, Town, DayLight, Cam, RB, Ball, useFontReady, V3, PoseName, ease, Room, Office, NightLight, warrantTex, Look, SnowCar, SnowLight } from "./Toy";
import { Label, Fx } from "../Dk";
import { stroke } from "../Nc";
import dk2 from "../../public/dk_dk2.json";
import nk1 from "../../public/dk_nk1.json";
import yk1 from "../../public/dk_yk1.json";

export const DK3: Record<string, any> = { dk2, nk1, yk1 };
const W = 1080, HH = 1920, RS = 1; // 3Dは 1080x1920 でそのまま描く（画質を上げた 2026-12-18）

type Shot = { pos: V3; look: V3; fov: number };
const shot = (name: string, hy: number): Shot => {
  switch (name) {
    case "close": return hy > 1.7 ? { pos: [0.15, hy - 0.02, 1.95], look: [0, hy - 0.22, 0], fov: 40 } : { pos: [0.12, hy + 0.02, 1.45], look: [0, hy - 0.12, 0], fov: 40 };
    case "full": return { pos: [0.7, 1.15, 4.4], look: [0, 0.95, 0], fov: 40 };
    case "low": return { pos: [0.45, 0.3, 2.3], look: [0, 1.25, 0], fov: 50 };
    case "side": return { pos: [-1.9, 1.25, 2.2], look: [0, hy - 0.6, 0], fov: 46 };
    case "kfull": return { pos: [0.6, 1.25, 4.8], look: [0, 1.5, 0], fov: 42 };
    case "orz": return { pos: [-2.55, 1.5, 2.3], look: [0, 0.4, 0.3], fov: 50 };
    case "high": return { pos: [1.2, 3.0, 3.4], look: [0, 0.85, 0], fov: 45 };
    case "orz2": return { pos: [0.45, 1.05, 2.8], look: [0.1, 0.45, 0.3], fov: 46 };
    case "sign": return { pos: [0.5, 1.5, 0.7], look: [0.42, 1.5, -1.17], fov: 22 };
    case "back": return { pos: [0.55, 1.6, 3.0], look: [0, 1.05, -1.5], fov: 42 };
    case "sclose": return { pos: [0.25, hy + 0.3, 2.2], look: [0, hy + 0.02, 0], fov: 40 };
    case "topcut": return { pos: [1.7, 5.2, 1.5], look: [0.2, 0.8, -0.75], fov: 40 };
    case "dashbtn": return { pos: [-0.25, 1.5, 0.2], look: [0.45, 1.03, 0.7], fov: 36 };
    case "carwide": return { pos: [3.4, 2.5, 4.4], look: [-0.4, 0.8, -0.7], fov: 42 };
    case "carside": return { pos: [1.55, hy + 0.3, 2.0], look: [0.1, hy - 0.05, 0.1], fov: 38 };
    case "digback": return { pos: [-2.6, 1.7, -6.0], look: [-0.4, 0.75, -3.0], fov: 44 };
    case "rear": return { pos: [1.7, 1.4, -5.6], look: [-0.5, 0.5, -2.2], fov: 42 };
    case "muffler": return { pos: [0.5, 1.5, -4.9], look: [-0.9, 0.3, -2.6], fov: 36 };
    case "inside": return { pos: [-0.78, 1.28, 0.32], look: [0.0, hy - 0.05, 0.05], fov: 58 };
    case "dig": return { pos: [-3.4, 2.3, -7.4], look: [-0.4, 0.8, -3.0], fov: 42 };
    case "digclose": return { pos: [-2.6, 1.6, -5.9], look: [-0.4, 0.75, -2.9], fov: 40 };
    case "kfront": return { pos: [-0.3, hy + 0.35, 2.3], look: [0, hy + 0.02, 0], fov: 42 };
    case "gasside": return { pos: [2.4, 2.0, 1.7], look: [-0.1, 1.15, -0.5], fov: 44 };
    case "winout": return { pos: [2.0, 1.75, 1.1], look: [0.35, 1.45, -0.45], fov: 30 };
    case "wingap": return { pos: [-1.0, hy + 0.4, 2.4], look: [0.4, hy - 0.1, -0.1], fov: 50 };
    case "digface": return { pos: [-2.5, 1.65, -2.9], look: [0.05, 1.25, -3.2], fov: 38 };
    case "window": return { pos: [2.1, 1.55, 0.4], look: [0.2, 1.42, -0.35], fov: 34 };
    default: return { pos: [0.35, hy - 0.2, 3.0], look: [0, hy - 0.55, 0], fov: 42 };
  }
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const signTex = () => {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 160; const g = cv.getContext("2d")!;
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 512, 160); g.fillStyle = "#1B2B5A"; g.font = "900 96px Black"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("交番", 256, 70); g.font = "900 32px Black"; g.fillStyle = "#2F6FD6"; g.fillText("KOBAN", 256, 138);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Koban: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const tx = useMemo(signTex, []);
  return (
    <group position={p}>
      <RB p={[0, 1.6, 0]} s={[3.6, 3.2, 3]} c="#EDE7DA" rad={0.05} rough={0.85} />
      <RB p={[0, 3.3, 0.1]} s={[4.0, 0.25, 3.4]} c="#3E4450" rad={0.04} />
      <RB p={[0, 1.15, 1.52]} s={[1.5, 2.3, 0.05]} c="#9FC2DC" rad={0.02} rough={0.15} />
      <RB p={[0, 1.15, 1.55]} s={[0.06, 2.3, 0.04]} c="#555" rad={0.01} />
      <mesh position={[0, 2.75, 1.53]}><planeGeometry args={[1.9, 0.6]} /><meshStandardMaterial map={tx} emissiveMap={tx} emissive="#fff" emissiveIntensity={0.3} /></mesh>
      <Ball p={[1.25, 2.75, 1.6]} rad={0.2} c="#FF3B30" e="#FF3B30" ei={1.2 + 0.6 * Math.sin(t * 5)} />
    </group>
  );
};

// ---- 演出のタイミング（dk2.py が フレーム数で入れる） ----
// acts: [[開始フレーム, ポーズ, 顔]]  ev: [[フレーム, 種類]]
const actAt = (s: any, lf: number) => {
  const acts: any[] = s.acts ?? [[0, s.pose, s.face]];
  let i = 0; acts.forEach((a, j) => { if (lf >= a[0]) i = j; });
  const a = acts[i], prev = i > 0 ? acts[i - 1] : null;
  return { pose: a[1] as PoseName, face: a[2] ?? s.face, from: prev ? (prev[1] as PoseName) : undefined, k: prev ? (lf - a[0]) / 6 : 1, since: lf - a[0], idx: i };
};
const evs = (s: any, kind: string): number[] => (s.ev ?? []).filter((e: any) => e[1] === kind).map((e: any) => e[0]);
// 「ドン」の瞬間：画面ゆれ（すぐ消える）と、ズームイン（そのまま保つ）
const hitFx = (s: any, lf: number) => {
  let shake = 0, punch = 0, lines = 0;
  for (const h of evs(s, "hit")) {
    if (lf < h) continue;
    const d = lf - h;
    shake += Math.exp(-d / 4) * (d < 14 ? 1 : 0);
    punch = Math.max(punch, spring({ frame: d, fps: 30, config: { damping: 14, stiffness: 260 } }));
    lines = Math.max(lines, d < 16 ? 1 - d / 16 : 0);
  }
  return { shake: Math.min(1.5, shake), punch, lines };
};

const COP: Look = { skin: "#E3B48E", hair: "#1A1A1A", top: "#1F2A44", pants: "#1F2A44", shoe: "#111" };

const World: React.FC<{ s: any; lf: number; dur: number; t: number; ok: boolean; who?: string; camName?: string; camK?: number }> = ({ s, lf, dur, t, ok, who, camName, camK }) => {
  const w = who ?? s.who;
  const isKei = w === "kei";
  const snowSet = s.set === "snow";
  const hy = snowSet && !s.out ? (isKei ? 1.42 : 1.3) : isKei ? 1.72 : 1.62;
  const wt = useMemo(warrantTex, []);
  const speed = isKei ? 1.1 : 0.5;
  const walking = !!s.walk && w === s.who;
  const ry = walking ? Math.PI : snowSet ? (s.out ? -Math.PI / 2 : 0) : isKei ? 0.15 : 0.2;
  const C: V3 = [0.6, 0, -(s.z ?? 0) * 1 - (walking ? speed * lf / 30 : 0)];
  C[2] = (s.z ?? 0) - (walking ? speed * lf / 30 : 0);
  // カメラ：場面を cams の数で等分
  const cams: string[] = s.cams;
  const n = cams.length, seg = dur / n, ci = Math.max(0, Math.min(n - 1, Math.floor(lf / seg)));
  const k = camK ?? (lf - ci * seg) / seg;
  const cn0 = camName ?? cams[ci]; const S = shot(snowSet && cn0 === "close" ? "sclose" : cn0, hy);
  const pos = add(lerp(S.pos, S.look, 0.1 * k), snowSet ? [0.16 * (k - 0.5) * (ci % 2 ? -1 : 1), 0.05 * (k - 0.5), 0] : [0, 0, 0]);
  const A = actAt(s, lf);
  const mine = w === s.who;
  const pose: PoseName = mine ? A.pose : (s.splitPose?.[w] ?? (w === "kei" ? "phone" : "kneel"));
  const scr: string = (() => { if (!mine) return s.splitScreen ?? "停止"; let v = s.screen ?? ""; for (const x of s.screens ?? []) if (lf >= x[0]) v = x[1]; return v; })();
  const H = hitFx(s, lf);
  const sh: V3 = [Math.sin(lf * 2.7) * 0.05 * H.shake, Math.sin(lf * 3.9 + 1) * 0.05 * H.shake, 0];
  const warm = s.warm0 !== undefined ? s.warm0 + (s.warm - s.warm0) * ease(lf / dur) : s.warm ?? 0;
  // 空から落ちてきて着地（電田計の登場）
  const dropY = s.drop && mine ? Math.max(0, 4.5 * (1 - Math.pow(Math.min(1, lf / 8), 2))) : 0;
  const land = s.drop && mine ? lf - 8 : -1;
  const roll = (s.roll ?? 0) * Math.min(1, lf / 8);
  return (
    <>
      <Cam pos={add(add(C, pos), sh)} look={add(add(C, S.look), sh)} fov={S.fov * (1 - 0.2 * H.punch)} roll={roll} />
      {snowSet ? <><SnowLight /><SnowCar p={C} t={t} cut={cn0 === "topcut"} noglass={["close", "sclose", "kfront", "carside"].includes(cn0)} snow={s.snow0 !== undefined ? s.snow0 + (s.snow - s.snow0) * ease(lf / dur) : s.snow ?? 0.3}
          gas={s.gas0 !== undefined ? s.gas0 + (s.gas - s.gas0) * ease(lf / dur) : s.gas ?? 0} engine={!!s.engine} clear={!!s.clear} win={s.win ?? 0} mark={!!s.mark} tall={s.who === "kei"} /></>
        : s.set === "room" ? <><NightLight /><Room p={[C[0], 0, C[2]]} /></>
        : s.set === "office" ? <><NightLight cool /><Office p={[C[0], 0, C[2]]} /></>
        : <><DayLight warm={warm} /><Town /></>}
      {s.koban ? <group scale={[0.8, 0.8, 0.8]} position={[-1.7, 0, (s.z ?? 0) - 3.2]}><Koban p={[0, 0, 0]} t={t} /></group> : null}
      {land >= 0 && land < 20 ? <mesh position={[C[0], 0.03, C[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5 + land * 0.12, 0.5 + land * 0.12, 1]}>
        <ringGeometry args={[0.8, 1.0, 40]} /><meshBasicMaterial color="#F4EFE6" transparent opacity={0.8 * (1 - land / 20)} depthWrite={false} />
      </mesh> : null}
      {isKei
        ? (ok ? <Kei blanket={!!s.blanket} p={s.out ? [C[0] + 0.05, 0, C[2] - 3.2] : [C[0], C[1] + dropY, C[2]]} ry={ry} pose={pose} mix={{ from: A.from, k: A.k }} t={walking ? lf / 30 : t}
            screen={mine ? (s.type ? (s.screen as string).slice(0, Math.max(0, Math.floor((lf - 4) / 3) + 1)) : scr) : scr}
            mood={mine ? A.face ?? s.mood ?? "" : ""} glint={s.glint !== undefined && mine ? (lf - s.glint) / 12 : -1} /> : null)
        : <Man p={C} ry={w === "cop" ? 0 : ry} pose={pose} mix={{ from: A.from, k: A.k }} t={t} face={mine ? A.face : "sad"} sweat={s.sweat}
            cop={w === "cop"} look={w === "cop" ? COP : undefined} warrant={wt}
            eyePop={mine && A.face === "shock" && A.idx > 0 ? 0.6 * Math.exp(-A.since / 10) * spring({ frame: A.since, fps: 30, config: { damping: 8 } }) : 0} />}
    </>
  );
};

const BigMark: React.FC<{ ok: boolean; lf: number; x: number; y: number; size: number }> = ({ ok, lf, x, y, size }) => {
  const a = spring({ frame: lf, fps: 30, config: { damping: 9 } });
  return <svg style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${a})` }} width={size} height={size} viewBox="-50 -50 100 100">
    {ok ? <circle r={36} fill="none" stroke="#fff" strokeWidth={22} /> : <path d="M-36,-36 L36,36 M36,-36 L-36,36" stroke="#fff" strokeWidth={24} strokeLinecap="round" />}
    {ok ? <circle r={36} fill="none" stroke="#2FB45A" strokeWidth={14} /> : <path d="M-36,-36 L36,36 M36,-36 L-36,36" stroke="#E0231B" strokeWidth={15} strokeLinecap="round" />}
  </svg>;
};

// 集中線（アニメの「ドン！」）
const Speed: React.FC<{ a: number; f: number; color?: string }> = ({ a, f, color = "#fff" }) => {
  if (a <= 0) return null;
  const r = (n: number) => { const x = Math.sin(n * 127.1 + f * 311.7) * 43758.5453; return x - Math.floor(x); };
  return <svg style={{ position: "absolute", left: 0, top: 0, opacity: a }} width={W} height={HH} viewBox={`0 0 ${W} ${HH}`}>
    {Array.from({ length: 56 }).map((_, i) => {
      const ang = (i / 56) * Math.PI * 2 + r(i) * 0.1, r0 = 520 + r(i + 9) * 260, w = 6 + r(i + 3) * 16;
      const cx = 540, cy = 860, x0 = cx + Math.cos(ang) * r0, y0 = cy + Math.sin(ang) * r0 * 1.5, x1 = cx + Math.cos(ang) * 1500, y1 = cy + Math.sin(ang) * 2200;
      const nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w;
      return <path key={i} d={`M${x0},${y0} L${x1 + nx},${y1 + ny} L${x1 - nx},${y1 - ny} Z`} fill={color} />;
    })}
  </svg>;
};
// 「停止」のハンコ：カードにドンと押す
const Stamp: React.FC<{ lf: number; at: number }> = ({ lf, at }) => {
  const cin = spring({ frame: lf, fps: 30, config: { damping: 12 } });
  const d = lf - at, k = d < 0 ? 0 : Math.min(1, d / 4);
  const sc = 2.6 - 1.6 * k;
  return <div style={{ position: "absolute", top: 760, left: 0, width: W, display: "flex", justifyContent: "center", transform: `scale(${cin}) rotate(-4deg)` }}>
    <div style={{ position: "relative", width: 620, height: 390, borderRadius: 34, background: "linear-gradient(135deg,#2D4C8C,#16264D)", border: "6px solid #fff", boxShadow: "0 16px 0 rgba(0,0,0,0.35)", filter: d >= 0 ? "grayscale(0.7)" : "none" }}>
      <div style={{ position: "absolute", left: 60, top: 140, width: 100, height: 76, borderRadius: 12, background: "linear-gradient(135deg,#F7D774,#C99A2E)" }} />
      <div style={{ position: "absolute", left: 60, top: 270, fontFamily: "Black", fontSize: 44, color: "#fff", letterSpacing: 6 }}>**** **** **** 1234</div>
      {d >= 0 ? <div style={{ position: "absolute", left: 130, top: 40, width: 360, height: 300, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sc}) rotate(-14deg)`, opacity: k,
        border: "16px solid #E0231B", borderRadius: 40, color: "#E0231B", fontFamily: "Black", fontSize: 150, background: "rgba(255,255,255,0.75)" }}>停止</div> : null}
    </div>
  </div>;
};
// お札がふっとんでいく
const Bills: React.FC<{ lf: number; at: number }> = ({ lf, at }) => {
  const d = lf - at; if (d < 0) return null;
  return <>{Array.from({ length: 14 }).map((_, i) => {
    const r = (n: number) => { const x = Math.sin((i + 1) * n * 91.7) * 9999; return x - Math.floor(x); };
    const tt = Math.max(0, d - i * 1.5) / 30; if (tt <= 0) return null;
    const x = 540 + (r(1) - 0.5) * 300 + (r(2) - 0.5) * 1400 * tt, y = 1000 - 1500 * tt + 900 * tt * tt * r(3);
    return <div key={i} style={{ position: "absolute", left: x - 150, top: y - 75, width: 300, height: 150, background: "#E9DDB8", border: "5px solid #8C7A4E", borderRadius: 8,
      transform: `rotate(${(r(4) - 0.5) * 720 * tt}deg) scaleX(${Math.cos(tt * 9 + i)})`, fontFamily: "Black", fontSize: 60, color: "#6B5A33", display: "flex", alignItems: "center", justifyContent: "center" }}>10000</div>;
  })}</>;
};
// キラッ（星）
const Sparkle: React.FC<{ lf: number; at: number }> = ({ lf, at }) => {
  const d = lf - at; if (d < 0 || d > 30) return null;
  return <>{[[300, 520, 0], [800, 600, 5], [700, 380, 10], [380, 760, 14]].map(([x, y, dl], i) => {
    const k = Math.max(0, Math.sin(Math.min(1, Math.max(0, (d - dl) / 14)) * Math.PI));
    return <svg key={i} style={{ position: "absolute", left: x - 60, top: y - 60, transform: `scale(${k}) rotate(${d * 4}deg)` }} width={120} height={120} viewBox="-50 -50 100 100">
      <path d="M0,-48 Q6,-6 48,0 Q6,6 0,48 Q-6,6 -48,0 Q-6,-6 0,-48Z" fill="#FFF7C2" stroke="#FFD93B" strokeWidth={4} />
    </svg>;
  })}</>;
};

// ---- スマホの画面（2D） ----
const PhoneBox: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; rot?: number }> = ({ x, y, w, h, children, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 48, background: "#111", padding: 16, boxShadow: "0 18px 0 rgba(0,0,0,0.35)", transform: `rotate(${rot}deg)` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", position: "relative", fontFamily: "Black" }}>{children}</div>
  </div>
);
// 着信：警察署の番号が出る
const Ring: React.FC<{ lf: number }> = ({ lf }) => {
  const sh = Math.sin(lf * 2.2) * (Math.floor(lf / 10) % 2 === 0 ? 3 : 0);
  return <PhoneBox x={600} y={1360} w={380} h={500} rot={sh}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1C3B6E,#0D1B33)", color: "#fff", textAlign: "center" }}>
      <div style={{ marginTop: 40, fontSize: 34, opacity: 0.8 }}>着信</div>
      <div style={{ marginTop: 14, fontSize: 54 }}>〇〇警察署</div>
      <div style={{ marginTop: 10, fontSize: 32, opacity: 0.85 }}>03-XXXX-0110</div>
      <div style={{ position: "absolute", bottom: 40, left: 40, width: 100, height: 100, borderRadius: 50, background: "#E0463C" }} />
      <div style={{ position: "absolute", bottom: 40, right: 40, width: 100, height: 100, borderRadius: 50, background: "#2FB45A", transform: `scale(${1 + 0.08 * Math.sin(lf * 0.6)})` }} />
    </div>
  </PhoneBox>;
};
// 家族に電話する
const Fam: React.FC<{ lf: number }> = ({ lf }) => {
  const a = spring({ frame: lf, fps: 30, config: { damping: 12 } });
  return <div style={{ position: "absolute", top: 0, left: 0, width: W, transform: `translateY(${(1 - a) * 400}px)`, opacity: a }}>
    <PhoneBox x={600} y={560} w={420} h={520}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1F7A4D,#0E3B26)", color: "#fff", textAlign: "center" }}>
        <div style={{ marginTop: 50, fontSize: 36, opacity: 0.85 }}>{"発信中" + ".".repeat(Math.floor(lf / 8) % 4)}</div>
        <div style={{ marginTop: 20, fontSize: 96 }}>家族</div>
        <div style={{ position: "absolute", bottom: 50, left: 160, width: 100, height: 100, borderRadius: 50, background: "#E0463C" }} />
      </div>
    </PhoneBox>
  </div>;
};
// 被害額のカウントアップ
const BigNum: React.FC<{ lf: number }> = ({ lf }) => {
  const k = Math.min(1, lf / 22), v = Math.round(1005 * (1 - Math.pow(1 - k, 3)));
  const a = spring({ frame: lf, fps: 30, config: { damping: 12 } }), b = spring({ frame: lf - 26, fps: 30, config: { damping: 10 } });
  return <AbsoluteFill style={{ background: `rgba(10,10,20,${0.55 * a})` }}>
    <div style={{ position: "absolute", top: 430, width: W, textAlign: "center", fontFamily: "Black", transform: `scale(${0.6 + 0.4 * a})` }}>
      <div style={{ fontSize: 64, color: "#fff", ...stroke(12) }}>ニセ警察詐欺の被害</div>
      <div style={{ fontSize: 210, color: "#FF4A3D", lineHeight: 1.1, ...stroke(26) }}>{v}<span style={{ fontSize: 120 }}>億円</span></div>
      <div style={{ fontSize: 44, color: "#ddd", ...stroke(8) }}>2025年・1年間</div>
    </div>
    <div style={{ position: "absolute", top: 860, width: W, display: "flex", justifyContent: "center", transform: `scale(${b}) rotate(-4deg)` }}>
      <div style={{ background: "#FFD93B", color: "#111", fontFamily: "Black", fontSize: 76, padding: "10px 40px", borderRadius: 20, border: "6px solid #111" }}>特殊詐欺の 約4割！</div>
    </div>
    <div style={{ position: "absolute", top: 1840, width: W - 40, textAlign: "right", fontFamily: "Black", fontSize: 30, color: "#fff", opacity: 0.85 }}>出典：警察庁の統計（2025年）</div>
  </AbsoluteFill>;
};
const NumCard: React.FC<{ lf: number; d: any }> = ({ lf, d }) => {
  const k = Math.min(1, lf / 22), v = Math.round(d.n * (1 - Math.pow(1 - k, 3)));
  const a = spring({ frame: lf, fps: 30, config: { damping: 12 } }), b = spring({ frame: lf - 26, fps: 30, config: { damping: 10 } });
  return <AbsoluteFill style={{ background: `rgba(10,10,20,${0.55 * a})` }}>
    <div style={{ position: "absolute", top: 430, width: W, textAlign: "center", fontFamily: "Black", transform: `scale(${0.6 + 0.4 * a})` }}>
      <div style={{ fontSize: 60, color: "#fff", ...stroke(12) }}>{d.top}</div>
      <div style={{ fontSize: 230, color: "#FF4A3D", lineHeight: 1.1, ...stroke(26) }}>{d.pre ?? ""}{v}<span style={{ fontSize: 130 }}>{d.unit}</span></div>
      <div style={{ fontSize: 48, color: "#ddd", ...stroke(8) }}>{d.sub}</div>
    </div>
    <div style={{ position: "absolute", top: 880, width: W, display: "flex", justifyContent: "center", transform: `scale(${b}) rotate(-4deg)` }}>
      <div style={{ background: "#FFD93B", color: "#111", fontFamily: "Black", fontSize: 72, padding: "10px 40px", borderRadius: 20, border: "6px solid #111" }}>{d.tag}</div>
    </div>
    <div style={{ position: "absolute", top: 1840, width: W - 40, textAlign: "right", fontFamily: "Black", fontSize: 30, color: "#fff", opacity: 0.85 }}>{d.src}</div>
  </AbsoluteFill>;
};
// ビデオ通話の画面のふち
const CallFrame: React.FC<{ lf: number }> = ({ lf }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ border: "26px solid #111", borderRadius: 60 }} />
    <div style={{ position: "absolute", top: 300, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(0,0,0,0.6)", color: "#fff", fontFamily: "Black", fontSize: 42, padding: "8px 30px", borderRadius: 40 }}>
        <span style={{ color: "#FF4A3D" }}>●</span> ビデオ通話　〇〇警察署　0:{String(12 + Math.floor(lf / 30)).padStart(2, "0")}
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 90, left: W / 2 - 70, width: 140, height: 140, borderRadius: 70, background: "#E0463C", border: "6px solid #fff" }} />
  </AbsoluteFill>
);
// 銀行アプリ：残高がへっていく
const Bank: React.FC<{ lf: number; at: number }> = ({ lf, at }) => {
  const a = spring({ frame: lf, fps: 30, config: { damping: 12 } });
  const k = Math.max(0, Math.min(1, (lf - at) / 30)), v = Math.round(3000000 * (1 - k));
  const done = lf >= at + 32;
  return <div style={{ position: "absolute", top: 0, left: 0, width: W, transform: `translateY(${(1 - a) * 400}px)`, opacity: a }}>
    <PhoneBox x={240} y={400} w={600} h={720}>
      <div style={{ position: "absolute", inset: 0, background: "#F4F6FA", textAlign: "center" }}>
        <div style={{ background: "#1F6FD6", color: "#fff", fontSize: 40, padding: "26px 0" }}>〇〇銀行　送金</div>
        <div style={{ marginTop: 60, fontSize: 40, color: "#555" }}>残高</div>
        <div style={{ fontSize: 104, color: done ? "#E0231B" : "#111" }}>¥{v.toLocaleString()}</div>
        <div style={{ margin: "50px auto 0", width: 420, padding: "18px 0", borderRadius: 20, background: lf >= at ? "#999" : "#1F6FD6", color: "#fff", fontSize: 48 }}>送金する</div>
        {done ? <div style={{ position: "absolute", top: 380, left: 90, transform: `rotate(-12deg) scale(${spring({ frame: lf - at - 32, fps: 30, config: { damping: 9 } })})`, border: "10px solid #E0231B", borderRadius: 24, color: "#E0231B", fontSize: 96, padding: "4px 24px", background: "rgba(255,255,255,0.8)" }}>送金完了</div> : null}
      </div>
    </PhoneBox>
  </div>;
};
// 通話終了
const Ended: React.FC<{ lf: number; at: number }> = ({ lf, at }) => {
  if (lf < at) return null;
  const a = spring({ frame: lf - at, fps: 30, config: { damping: 10 } });
  return <div style={{ position: "absolute", top: 900, width: W, display: "flex", justifyContent: "center", transform: `scale(${a})` }}>
    <div style={{ background: "rgba(20,20,24,0.9)", color: "#fff", fontFamily: "Black", fontSize: 90, padding: "24px 60px", borderRadius: 30, border: "6px solid #E0463C" }}>通話終了</div>
  </div>;
};
// 自分で110番
const Dial: React.FC<{ lf: number }> = ({ lf }) => {
  const a = spring({ frame: lf, fps: 30, config: { damping: 12 } });
  const n = Math.min(3, Math.max(0, Math.floor((lf - 6) / 5) + 1));
  return <div style={{ position: "absolute", top: 0, left: 0, width: W, transform: `translateY(${(1 - a) * 400}px)`, opacity: a }}>
    <PhoneBox x={590} y={560} w={440} h={620}>
      <div style={{ position: "absolute", inset: 0, background: "#0E1422", color: "#fff", textAlign: "center" }}>
        <div style={{ marginTop: 50, fontSize: 130, letterSpacing: 10 }}>{"110".slice(0, n) || " "}</div>
        <div style={{ fontSize: 36, opacity: 0.8, height: 50 }}>{n >= 3 ? "自分でかける" : ""}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 100px)", gap: 22, justifyContent: "center", marginTop: 30 }}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((d) => <div key={d} style={{ width: 100, height: 100, borderRadius: 50, background: (d === "1" && n >= 1 && n < 3) || (d === "0" && n >= 3) ? "#2F6FD6" : "#2A3245", fontSize: 50, lineHeight: "100px" }}>{d}</div>)}
        </div>
      </div>
    </PhoneBox>
  </div>;
};

const Scene: React.FC<{ s: any; f: number; i: number; ok: boolean }> = ({ s, f, i, ok }) => {
  const lf = f - s.start, dur = s.end - s.start, t = f / 30;
  const ch: any[] = s.chunks;
  let cur: any = null;
  for (const c of ch) if (f >= c[0]) cur = c;
  if (!cur && ch.length) cur = ch[0];
  const pop = spring({ frame: Math.max(0, cur ? f - cur[0] : 0), fps: 30, config: { damping: 11, stiffness: 220 } });
  const col = cur ? ({ w: "#fff", y: "#FFD93B", r: "#FF4A3D" } as any)[cur[2]] : "#fff";
  const fsz = cur ? Math.min(124, 960 / Math.max(1, cur[1].length)) : 120;
  // カメラが切りかわる瞬間に軽いフラッシュ
  const n = s.cams.length, seg = dur / n, ci = Math.max(0, Math.floor(lf / seg)), lc = lf - ci * seg;
  const flash = (i === 0 && ci === 0) || s.loop ? 0 : interpolate(lc, [0, 3], [ci === 0 ? 0.5 : 0.25, 0], { extrapolateRight: "clamp" });
  const H = hitFx(s, lf);
  const gray = s.gray ? Math.min(1, lf / 10) : 0;
  const press = evs(s, "press")[0];
  const pressed = press !== undefined && lf >= press;
  return (
    <AbsoluteFill style={{ background: "#BFD8EC" }}>
      {s.split ? (
        <>
          {(["man", "kei"] as const).map((w, k) => (
            <div key={w} style={{ position: "absolute", left: k * 540, top: 0, width: 540, height: HH, overflow: "hidden" }}>
              <ThreeCanvas width={540} height={HH} dpr={RS} shadows linear={false}>
                <World s={s} lf={lf} dur={dur} t={t} ok={ok} who={w} camName="med" camK={lf / dur} />
              </ThreeCanvas>
            </div>
          ))}
          <div style={{ position: "absolute", left: 534, top: 0, width: 12, height: HH, background: "#fff" }} />
          <BigMark ok={false} lf={lf} x={270} y={1560} size={280} />
          <BigMark ok lf={lf - 10} x={810} y={1560} size={280} />
        </>
      ) : (
        <AbsoluteFill style={{ filter: gray ? `grayscale(${gray}) brightness(${1 + 0.15 * gray})` : undefined }}>
          <ThreeCanvas width={W} height={HH} dpr={RS} shadows linear={false}>
            <World s={s} lf={lf} dur={dur} t={t} ok={ok} />
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      {s.set === "snow" ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,14,30,0.42) 100%)" }} /> : null}
      {gray ? <AbsoluteFill style={{ opacity: gray, background: "radial-gradient(ellipse 55% 34% at 50% 52%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.6) 100%)" }} /> : null}
      <Speed a={Math.max(H.lines, s.lines ? interpolate(lf, [0, 6, 26], [0, 1, 0], { extrapolateRight: "clamp" }) : 0)} f={f} color={s.who === "kei" ? "#FFF6C8" : "#fff"} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.25) 100%)" }} />
      {s.call ? <CallFrame lf={lf} /> : null}
      {s.fx && s.fx !== "xmark" ? <Fx fx={s.fx} lf={lf} /> : null}
      {s.ring ? <Ring lf={lf} /> : null}
      {s.num ? (typeof s.num === "object" ? <NumCard lf={lf} d={s.num} /> : <BigNum lf={lf} />) : null}
      {evs(s, "bank").map((a) => <Bank key="bk" lf={lf} at={a} />)}
      {evs(s, "end").map((a) => <Ended key="en" lf={lf} at={a} />)}
      {s.dial ? <Dial lf={lf} /> : null}
      {s.fam ? <Fam lf={lf} /> : null}
      {evs(s, "stamp").map((a) => <Stamp key="st" lf={lf} at={a} />)}
      {evs(s, "bills").map((a) => <Bills key="bl" lf={lf} at={a} />)}
      {evs(s, "sparkle").map((a) => <Sparkle key={a} lf={lf} at={a} />)}
      {s.fx === "xmark" ? <BigMark ok={false} lf={lf - 14} x={280} y={500} size={360} /> : null}
      {s.title ? <div style={{ position: "absolute", top: 170, width: W, textAlign: "center", fontFamily: "Black", lineHeight: 1.12 }}>
        <div style={{ fontSize: 96, color: "#fff", ...stroke(18) }}>{s.title[0]}</div>
        <div style={{ fontSize: Math.min(112, 1000 / s.title[1].length), color: s.who === "man" ? "#FF4A3D" : "#FFD93B", ...stroke(20) }}>{s.title[1]}</div>
      </div> : null}
      {s.label && lf >= (s.labelAt ?? 0) ? <Label text={s.label} lf={lf - (s.labelAt ?? 0)} /> : null}
      {cur ? <div style={{ position: "absolute", top: 1180, width: W, textAlign: "center", fontFamily: "Black", fontSize: fsz, color: col, transform: `scale(${0.85 + 0.15 * pop})`, whiteSpace: "nowrap", ...stroke(Math.round(fsz * 0.16)), textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{cur[1]}</div> : null}
      {s.sub_card ? <div style={{ position: "absolute", top: 1420, width: W, display: "flex", justifyContent: "center", transform: `scale(${spring({ frame: lf - 10, fps: 30, config: { damping: 10 } })})` }}>
        <div style={{ position: "relative", background: pressed ? "#6B6B6B" : "#E0231B", color: "#fff", fontFamily: "Black", fontSize: 78, padding: "18px 60px", borderRadius: 24, border: "6px solid #fff",
          boxShadow: pressed ? "0 3px 0 rgba(0,0,0,0.4)" : "0 10px 0 rgba(0,0,0,0.4)", transform: `translateY(${pressed ? 7 : 0}px) scale(${press !== undefined ? interpolate(lf - press, [-2, 0, 3], [1, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1})` }}>
          {pressed ? "登録済み ✓" : "チャンネル登録"}
          {press !== undefined ? <div style={{ position: "absolute", left: "72%", top: 40 + Math.max(0, press - lf) * 14, width: 70, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.9)", border: "6px solid #222",
            opacity: interpolate(lf - press, [-14, -8, 10, 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} /> : null}
          {pressed ? <div style={{ position: "absolute", left: "72%", top: 40, marginLeft: -((lf - press) * 10) + 35, marginTop: -((lf - press) * 10) + 35, width: (lf - press) * 20, height: (lf - press) * 20, borderRadius: "50%", border: "6px solid #fff", opacity: Math.max(0, 1 - (lf - press) / 12) }} /> : null}
        </div>
      </div> : null}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

export const Dk3: React.FC<{ id: string }> = ({ id }) => {
  const ok = useFontReady();
  const f = useCurrentFrame();
  const D = DK3[id];
  let s = D.scenes[0], i = 0;
  D.scenes.forEach((x: any, j: number) => { if (f >= x.start) { s = x; i = j; } });
  return <Scene s={s} f={f} i={i} ok={ok} />;
};
