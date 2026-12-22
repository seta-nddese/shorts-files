// 電田計④「ガスくさくても、換気扇のスイッチにさわるな」全体の組み立て
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { useFontReady } from "../dk3/Toy";
import { Caption, Fail, Check, stroke, FONT } from "../tk/Thunder";
import { KitchenScene, Quality, swXY } from "./Kitchen";
import { GD } from "./data";

const Title: React.FC = () => (
  <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.16 }}>
    <div style={{ fontSize: 96, color: "#fff", ...stroke(16) }}>ガスくさくても</div>
    <div style={{ fontSize: 104, color: "#ff3b2f", ...stroke(18, "#fff"), filter: "drop-shadow(0 6px 0 #000)" }}>換気扇のスイッチに<br />さわるな</div>
  </div>
);
// 空気100のうちガス約4（10×10のます）
const Card4: React.FC<{ f: number }> = ({ f }) => {
  const c = 60, x0 = 540 - c * 5, y0 = 670;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#17324a,#0d1c2b)" }}>
      <div style={{ position: "absolute", top: 210, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", ...stroke(12) }}>空気100のうち、ガスが</div>
      <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 210, lineHeight: 1.1, color: "#ff3b2f", ...stroke(24, "#fff"), transform: `scale(${interpolate(f, [2, 10], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>約4％</div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 100 }, (_, i) => { const gx = i % 10, gy = Math.floor(i / 10); const on = gy === 9 && gx < 4; const k = on ? interpolate(f, [6 + gx * 3, 10 + gx * 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
          return <g key={i}><rect x={x0 + gx * c + 4} y={y0 + gy * c + 4} width={c - 8} height={c - 8} rx={12} fill="#7fb7dc" opacity={0.55} />{on && <rect x={x0 + gx * c + 4 - 5 * k} y={y0 + gy * c + 4 - 5 * k} width={c - 8 + 10 * k} height={c - 8 + 10 * k} rx={12} fill="#d6f02a" stroke="#fff" strokeWidth={5} opacity={k} />}</g>; })}
      </svg>
      <div style={{ position: "absolute", top: 540, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 78, color: "#fff", ...stroke(10) }}>プロパンなら <span style={{ color: "#ffe14a" }}>約2％</span></div>
    </AbsoluteFill>
  );
};
const Tag: React.FC<{ t: string; c: string; x: number; y: number; s?: number }> = ({ t, c, x, y, s = 150 }) => <div style={{ position: "absolute", left: x, top: y, fontFamily: FONT, fontWeight: 900, fontSize: s, color: c, ...stroke(20, "#000") }}>{t}</div>;
// ✕の印（さわらない・使わない）
const Batsu: React.FC<{ x: number; y: number; r: number; f: number; w?: number }> = ({ x, y, r, f, w: ww = 1 }) => { const k = interpolate(f, [0, 5], [0.4, 1], { extrapolateRight: "clamp" }); return <svg width={1080} height={1920} style={{ position: "absolute" }}><g transform={`translate(${x},${y}) scale(${k})`} strokeLinecap="round">{[["#fff", 56], ["#ff2a1f", 34]].map(([c, w]) => <path key={c as string} d={`M${-r},${-r} L${r},${r} M${r},${-r} L${-r},${r}`} stroke={c as string} strokeWidth={(w as number) * ww} />)}</g></svg>; };

const Scene: React.FC<{ sc: any }> = ({ sc }) => {
  const f = useCurrentFrame(); const n = sc.cams.length; const cut: number[] = sc.cut ?? Array.from({ length: n - 1 }, (_, i) => Math.round(((i + 1) / n) * sc.dur));
  const st = [0, ...cut, sc.dur]; let ci = 0; while (ci < n - 1 && f >= st[ci + 1]) ci++;
  const cam = sc.cams[ci], g = f - st[ci], len = st[ci + 1] - st[ci];
  const cap = sc.lines.flatMap((l: any) => l.caps).find((c: any) => f >= c.a && f < c.b + 4);
  const boomy = cam === "boom" || (cam === "boomCard" && g > 22) || cam === "hook" || cam === "hook2"; const sh = boomy ? Math.sin(f * 7) * 22 * Math.max(0, 1 - (cam === "boomCard" ? g - 22 : g) / 22) : 0;
  const zoom = cam === "dkNo2" ? 1 + 0.07 * (g / len) : cam === "after" ? 1 + 0.05 * (g / len) : cam === "after2" ? 1 + 0.1 * (g / len) : 1; // 動く物が少ないカットは、ゆっくり寄る（止まって見えないように）
  const flash = sc.fail || cam === "boom" ? (cam === "boom" ? interpolate(g, [0, 1, 5], [1, 0.75, 0], { extrapolateRight: "clamp" }) : 0) : 0;
  const black = sc.fail && cam === "boom" ? interpolate(g, [len - 10, len - 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {sc.cmp ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", width: 1080, height: 960, overflow: "hidden" }}>{f < 10 ? <KitchenScene shot="press" mode="hold" f={f} width={1080} height={960} /> : f < 40 ? <KitchenScene shot="hook" f={f - 10} width={1080} height={960} /> : <KitchenScene shot="after2" f={f} width={1080} height={960} />}</div>
          <div style={{ position: "absolute", top: 960, width: 1080, height: 960, overflow: "hidden" }}><KitchenScene shot="phone2" f={f} width={1080} height={960} /></div>
          <div style={{ position: "absolute", top: 954, width: 1080, height: 12, background: "#fff" }} />
          <div style={{ position: "absolute", left: 40, top: 200, fontFamily: FONT, fontWeight: 900, fontSize: 72, color: "#fff", ...stroke(14) }}><span style={{ color: "#ff3b2f" }}>✕</span> スイッチ</div>
          <div style={{ position: "absolute", left: 40, top: 1000, fontFamily: FONT, fontWeight: 900, fontSize: 72, color: "#fff", ...stroke(14) }}><span style={{ color: "#3ddc6a" }}>○</span> 外で電話</div>
        </AbsoluteFill>
      ) : cam === "card4" ? <Card4 f={g} /> : (
        <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.6}px) scale(${boomy ? 1.05 : zoom})` }}><KitchenScene shot={cam} f={g} len={len} mode={sc.fail && cam === "press" ? "spark" : sc.onoff ? "low" : ""} /></AbsoluteFill>
      )}
      {sc.title && <Title />}
      {sc.onoff && (cam === "swOn" || cam === "swOff") && <Tag t={cam === "swOn" ? "入" : "切"} c={cam === "swOn" ? "#ff3b2f" : "#7fd0ff"} x={70} y={120} s={210} />}
      {cam === "leak" && <><Tag t="つまみが開いたまま" c="#ffe14a" x={60} y={300} s={92} /><svg width={1080} height={1920} style={{ position: "absolute" }}>{[["#000", 30], ["#ffe14a", 18]].map(([c, w]) => <circle key={c as string} cx={687} cy={1379} r={135 + 60 * Math.max(0, 1 - g / 8)} fill="none" stroke={c as string} strokeWidth={w as number} />)}</svg></>}
      {cam === "stove" && <Batsu x={430} y={820} r={150} f={g} />}
      {cam.startsWith("dkNo") && <Batsu x={540 + (swXY(cam)[0] - 540) * zoom} y={960 + (swXY(cam)[1] - 960) * zoom} r={cam === "dkNo" ? 90 : 200} w={cam === "dkNo" ? 0.6 : 1.15} f={cam === "dkNo2" && cap ? f - Math.max(cap.a, st[ci]) : g} />}
      {cam.startsWith("after") && <AbsoluteFill style={{ background: "rgba(0,0,10,0.18)" }} />}
      {sc.fail && black < 1 && <Fail text={sc.fail} />}
      {sc.check && <Check text={sc.check} f={f} />}
      {sc.weak && <div style={{ position: "absolute", top: 388, width: "100%", display: "flex", justifyContent: "center" }}><div style={{ background: "#ffe14a", color: "#111", borderRadius: 14, padding: "4px 26px", fontFamily: FONT, fontWeight: 900, fontSize: 54 }}>においが弱いとき</div></div>}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff3d0", opacity: flash }} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000", opacity: black }} />}
      {/* 「空」「切」「火」は縁取りのとがりが飛び出して黒い点になるので、角の丸い縁取りにする */}
      {cap && (/^(空気に|入れて|切って|切らな|火も)/.test(cap.text) ? <svg width={1080} height={1920} style={{ position: "absolute" }}><text x={540} y={1411} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill={cap.red ? "#ff3b2f" : "#ffe14a"} stroke="#000" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke">{cap.text.replace(/[、。！]$/, "")}</text></svg> : <Caption text={cap.text} red={cap.red} top={1300} />)}
      {sc.lines.map((l: any, i: number) => <Sequence key={i} from={l.at}><Audio src={staticFile("tk/kt/" + l.wav)} /></Sequence>)}
    </AbsoluteFill>
  );
};
export const Gas: React.FC<{ q?: number }> = ({ q }) => { useFontReady(); return <Quality.Provider value={q ?? 0.8}><AbsoluteFill style={{ background: "#000" }}>{(GD as any).map((sc: any, i: number) => <Sequence key={i} from={sc.start} durationInFrames={sc.dur}><Scene sc={sc} /></Sequence>)}</AbsoluteFill></Quality.Provider>; };
