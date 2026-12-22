// 電田計「雷が鳴っても、木の下に逃げるな」の試し動画
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Loop } from "remotion";
import { rng, ParkScene } from "./Park";
import { useFontReady } from "../dk3/Toy";
import { KT } from "./ktData";

export const FONT = "Black, sans-serif";
export const stroke = (w: number, c = "#000") => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });

const Title: React.FC = () => (
  <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.15 }}>
    <div style={{ fontSize: 100, color: "#fff", ...stroke(16) }}>雷が鳴っても</div>
    <div style={{ fontSize: 108, color: "#ff3b2f", ...stroke(16, "#fff"), filter: "drop-shadow(0 6px 0 #000)" }}>木の下に逃げるな</div>
  </div>
);
export const Caption: React.FC<{ text: string; red: boolean; top?: number }> = ({ text, red, top = 1300 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 96, color: red ? "#ff3b2f" : "#ffe14a", ...stroke(16) }}>{text.replace(/[、。！]$/, "")}</div>
);
const Card15: React.FC<{ f: number }> = ({ f }) => {
  const k = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const r = 400 * k; const cx = 540, cy = 860;
  const rr = rng(7); const blocks: React.ReactElement[] = [];
  for (let gx = 0; gx < 14; gx++) for (let gy = 0; gy < 22; gy++) {
    const x = gx * 80 - 20 + (Math.floor(gx / 3)) * 18, y = gy * 90 - 20 + Math.floor(gy / 4) * 18;
    const park = rr() < 0.07;
    blocks.push(<rect key={gx + "_" + gy} x={x} y={y} width={68} height={76} rx={park ? 18 : 4} fill={park ? "#4f7a46" : rr() < 0.5 ? "#cfc8bb" : "#bdb6a8"} />);
  }
  return (
    <AbsoluteFill style={{ background: "#f2efe8" }}>
      <svg width={1080} height={1920}>
        {blocks}
        <path d="M-40,300 L1120,980" stroke="#f6d77a" strokeWidth={26} />
        <path d="M300,-40 L420,1960" stroke="#f6d77a" strokeWidth={22} />
        <rect x={0} y={0} width={1080} height={1920} fill="rgba(20,24,32,0.35)" />
        <path d="M-20,1250 C200,1150 380,1320 600,1210 S900,1100 1100,1180" stroke="#6fa6d6" strokeWidth={70} fill="none" />
        <circle cx={cx} cy={cy} r={r} fill="rgba(255,59,47,0.20)" stroke="#ff3b2f" strokeWidth={12} strokeDasharray="34 20" />
        <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#fff" strokeWidth={9} />
        <g transform={`translate(${cx + 400 * 0.72},${cy - 400 * 0.72}) scale(${k})`}>
          <ellipse cx={-40} cy={10} rx={70} ry={48} fill="#555b66" stroke="#000" strokeWidth={6} />
          <ellipse cx={30} cy={-12} rx={80} ry={62} fill="#626874" stroke="#000" strokeWidth={6} />
          <ellipse cx={70} cy={22} rx={60} ry={40} fill="#555b66" stroke="#000" strokeWidth={6} />
          <path d="M10,40 L-14,96 L10,96 L-10,150 L44,80 L18,80 L36,40 Z" fill="#ffe14a" stroke="#000" strokeWidth={5} />
        </g>
        <circle cx={cx} cy={cy} r={30} fill="#ff3b2f" stroke="#fff" strokeWidth={8} />
      </svg>
      <div style={{ position: "absolute", top: cy - 150, left: cx + 70, fontFamily: FONT, fontWeight: 900, fontSize: 130, color: "#fff", opacity: k, ...stroke(16) }}>15km</div>
      <div style={{ position: "absolute", top: cy + 40, left: cx - 260, width: 520, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", ...stroke(10) }}>いまいる場所</div>
      <div style={{ position: "absolute", top: 280, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#ffe14a", ...stroke(14) }}>ゴロゴロが聞こえる範囲</div>
    </AbsoluteFill>
  );
};
const Arrow: React.FC<{ f: number }> = ({ f }) => {
  const k = interpolate(f, [4, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x1 = 380, y1 = 1000, x2 = 380 + 270 * k, y2 = 1000 + 150 * k;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      <defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#ffe14a" stroke="#000" strokeWidth="0.6" /></marker></defs>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000" strokeWidth={30} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffe14a" strokeWidth={18} strokeLinecap="round" markerEnd={k > 0.95 ? "url(#ah)" : undefined} />
    </svg>
  );
};
export const Fail: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 220, width: "100%", display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(0,0,0,0.75)", border: "8px solid #ff3b2f", borderRadius: 24, padding: "16px 36px", fontFamily: FONT, fontWeight: 900, fontSize: text.length > 10 ? 66 : 80, color: "#fff", whiteSpace: "nowrap" }}>
      <span style={{ color: "#ff3b2f" }}>✕ </span>{text}
    </div>
  </div>
);

export const Check: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const k = interpolate(f, [0, 6], [0.6, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 220, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${k})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(0,0,0,0.75)", border: "8px solid #3ddc6a", borderRadius: 24, padding: "14px 30px", fontFamily: FONT, fontWeight: 900, fontSize: text.length > 12 ? 54 : text.length > 9 ? 64 : 76, color: "#fff", whiteSpace: "nowrap" }}>
        <svg width={70} height={70} viewBox="0 0 70 70"><rect x={3} y={3} width={64} height={64} rx={12} fill="#3ddc6a" /><path d="M16,36 L30,50 L55,20" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {text}
      </div>
    </div>
  );
};
const Timer: React.FC<{ f: number }> = ({ f }) => {
  const m = Math.min(20, Math.floor(interpolate(f, [4, 34], [0, 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <div style={{ position: "absolute", top: 1085, left: 205, width: "100%", textAlign: "center" }}>
      <span style={{ display: "inline-block", background: "#101418", border: "6px solid #9fd8ff", borderRadius: 20, padding: "2px 30px", fontFamily: "monospace", fontWeight: 900, fontSize: 96, color: m >= 20 ? "#3ddc6a" : "#9fd8ff" }}>{String(m).padStart(2, "0")}:00</span>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, lineHeight: 1.15, color: "#fff", ...stroke(10) }}>雷がやんでから</div>
    </div>
  );
};
const NoTouch: React.FC<{ f: number }> = ({ f }) => {
  const k = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 40, top: 980, width: 410, height: 310, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "left center", opacity: k, background: "#2b3746", border: "12px solid #fff", borderRadius: 28, overflow: "hidden", boxShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
      <svg width="386" height="286" viewBox="0 0 446 356" preserveAspectRatio="none">
        <path d="M10 356 L10 120 Q20 30 130 24 L436 24 L436 356 Z" fill="#b3202a" stroke="#5a0d12" strokeWidth="6" />
        <path d="M40 150 Q50 56 140 50 L410 50 L410 150 Z" fill="#9fc3e0" stroke="#1d2a36" strokeWidth="8" />
        <rect x="290" y="206" width="110" height="28" rx="14" fill="#d9d9d9" stroke="#333" strokeWidth="5" />
        <g transform="translate(-60 0)"><rect x="186" y="236" width="84" height="130" rx="20" fill="#e0a21c" stroke="#7a5408" strokeWidth="5" />
        <g fill="#fff" stroke="#333" strokeWidth="5" strokeLinejoin="round">
          <rect x="166" y="82" width="26" height="80" rx="13" />
          <rect x="196" y="66" width="26" height="92" rx="13" />
          <rect x="226" y="70" width="26" height="88" rx="13" />
          <rect x="256" y="86" width="24" height="74" rx="12" />
          <rect x="130" y="150" width="70" height="26" rx="13" transform="rotate(-35 165 163)" />
          <rect x="166" y="134" width="114" height="110" rx="34" />
        </g>
        <g stroke="#ffe14a" strokeWidth="7" strokeLinecap="round"><path d="M150 60 L132 40 M210 44 L210 18 M268 52 L290 30 M296 96 L322 90" /></g></g>
        <g strokeLinecap="round"><path d="M70 40 L376 330 M376 40 L70 330" stroke="#fff" strokeWidth="40" /><path d="M70 40 L376 330 M376 40 L70 330" stroke="#ff2a1f" strokeWidth="24" /></g>
      </svg>
    </div>
  );
};
const Rumble: React.FC<{ f: number }> = ({ f }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width="1080" height="1920">
    {[0, 1, 2].map((i) => { const t = ((f + i * 10) % 30) / 30; const r = 60 + t * 220; return <circle key={i} cx="780" cy="330" r={r} fill="none" stroke="#fff" strokeWidth={22 * (1 - t) + 4} opacity={0.9 * (1 - t)} strokeDasharray="60 40" />; })}
    <text x="780" y="350" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize="96" fill="#fff" stroke="#000" strokeWidth="16" paintOrder="stroke">ゴロゴロ</text>
  </svg>
);
const Scene: React.FC<{ sc: any }> = ({ sc }) => {
  const f = useCurrentFrame();
  const n = sc.cams.length; const ci = Math.min(n - 1, Math.floor((f / sc.dur) * n)); const cam = sc.cams[ci];
  const camStart = Math.round((ci * sc.dur) / n);
  const bolt = (sc.bolt ?? []).some(([a, b]: number[]) => f >= a && f <= b) ? 1 : 0;
  const fl = sc.flashAt != null ? interpolate(f, [sc.flashAt, sc.flashAt + 1, sc.flashAt + 4, sc.flashAt + 14], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const allCaps = sc.lines.flatMap((l: any) => l.caps);
  const cap = sc.cams[0] === "after" ? allCaps.filter((c: any) => f >= c.a).pop() : allCaps.find((c: any) => f >= c.a && f < c.b + 4);
  const shake = bolt || fl > 0.5 ? Math.sin(f * 7) * 14 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {sc.cmp && f >= 48 && (
        <AbsoluteFill style={{ flexDirection: "column" }}>
          <div style={{ width: 1080, height: 960, overflow: "hidden", position: "relative" }}><ParkScene shot="cmpL2" f={f} width={1080} height={960} flash={[1, 1, 0.6, 0.3, 0.12][f - 48] ?? 0} /><div style={{ position: "absolute", inset: 0, background: "#eef2ff", opacity: [0.6, 0.4, 0.2, 0.08][f - 48] ?? 0 }} /></div>
          <div style={{ width: 1080, height: 960, overflow: "hidden", position: "relative" }}><ParkScene shot="cmpR2" f={f} width={1080} height={960} /></div>
          <div style={{ position: "absolute", left: 0, top: 954, width: 1080, height: 12, background: "#fff" }} />
          <div style={{ position: "absolute", left: 40, top: 40, fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#fff", ...stroke(14) }}><span style={{ color: "#ff3b2f" }}>✕</span> 木の下</div>
          <div style={{ position: "absolute", left: 40, top: 1000, fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#fff", ...stroke(14) }}><span style={{ color: "#3ddc6a" }}>○</span> 車の中</div>
        </AbsoluteFill>
      )}
      {sc.cmp && f < 48 && (
        <AbsoluteFill style={{ flexDirection: "row" }}>
          <div style={{ width: 540, height: 1920, overflow: "hidden", position: "relative" }}><ParkScene shot="cmpL" f={f} width={540} bolt={bolt} flash={bolt} /></div>
          <div style={{ width: 540, height: 1920, overflow: "hidden", position: "relative" }}><ParkScene shot="cmpR" f={f} width={540} /></div>
          <div style={{ position: "absolute", left: 534, top: 0, width: 12, height: 1920, background: "#fff" }} />
          <div style={{ position: "absolute", left: 0, top: 260, width: 540, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", ...stroke(12) }}><span style={{ color: "#ff3b2f" }}>✕</span> 木の下</div>
          <div style={{ position: "absolute", left: 540, top: 260, width: 540, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", ...stroke(12) }}><span style={{ color: "#3ddc6a" }}>○</span> 車の中</div>
        </AbsoluteFill>
      )}
      {!sc.cmp && cam !== "black" && cam !== "map" && (
        <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px) scale(1.03)` }}>
          <ParkScene shot={cam} f={f - camStart + (cam.startsWith("run") ? 0 : 0)} runT0={cam === "runFace" ? camStart / 30 : 0} bolt={bolt} flash={fl > 0.3 ? 1 : 0} />
        </AbsoluteFill>
      )}
      {sc.title && <Title />}
      {cam === "map" && <Card15 f={f - camStart} />}
      {cam === "carDoor" && <NoTouch f={f - camStart} />}
      {(cam === "park" || cam === "back") && <Rumble f={f} />}
      {cam.startsWith("after") && <AbsoluteFill style={{ background: "rgba(0,0,10,0.45)" }} />}
      {sc.arrow && cam === "strikeMan" && <Arrow f={f} />}
      {sc.fail && <Fail text={sc.fail} />}
      {sc.check && (cam === "dkHands" ? <Check text="持ち物は 頭より上に出さない" f={f - camStart} /> : <Check text={sc.check} f={f} />)}
      {sc.timer && ci === 0 && <Timer f={f} />}
      {fl > 0 && <AbsoluteFill style={{ background: "#fff", opacity: fl }} />}
      {sc.flashAt != null && f > sc.flashAt + 14 && <AbsoluteFill style={{ background: "#000" }} />}
      {cap && <Caption text={cap.text} red={cap.red} top={sc.cmp ? 375 : 1300} />}
      {sc.lines.map((l: any, i: number) => <Sequence key={i} from={l.at}><Audio src={staticFile("tk/kt/" + l.wav)} /></Sequence>)}
      {sc.sfx.map(([a, k]: [number, string], i: number) => <Sequence key={"s" + i} from={a}><Audio src={staticFile("tk/kt/" + k + ".wav")} volume={0.9} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const TkThunder: React.FC = () => { useFontReady(); return (
  <AbsoluteFill style={{ background: "#000" }}>
    <Loop durationInFrames={300}><Audio src={staticFile("tk/kt/rain.wav")} volume={0.12} /></Loop>
    {KT.map((sc: any, i: number) => <Sequence key={i} from={sc.start} durationInFrames={sc.dur}><Scene sc={sc} /></Sequence>)}
  </AbsoluteFill>
); };
