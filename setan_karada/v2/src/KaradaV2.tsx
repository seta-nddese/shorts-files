import React from "react";
import { AbsoluteFill, interpolate, Easing, useCurrentFrame } from "remotion";
import { useKFonts, stroke, LINE, Face, Mood, Sweat, Tag, Tag2, Mochi, Kuuki, Impact } from "./Karada";
import { Head, cam } from "./Head";

const cl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (f: number, a: number, b: number, x: number, y: number, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [x, y], { ...cl, easing: e });

// ---------- 体の中の住人（ちび人間） ----------
const Juunin: React.FC<{ x: number; y: number; s?: number; color: string; dark: string; mood: Mood; t: number; lid?: boolean; band?: string; arms?: "up" | "down" | "wave" }> = ({ x, y, s = 1, color, dark, mood, t, lid, band = "#fff", arms = "down" }) => {
  const w = Math.sin(t * 0.8) * 12;
  const armPath = (d: number) =>
    arms === "up" ? `M${d * 62} 10 Q${d * 110} ${-40 + d * w} ${d * 100} ${-90 + d * w}` : arms === "wave" ? `M${d * 62} 10 Q${d * 110} ${d > 0 ? -30 + w : 40} ${d * 100} ${d > 0 ? -80 + w : 90}` : `M${d * 62} 10 Q${d * 92} 50 ${d * 82} 92`;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={140} rx={80} ry={14} fill="#000" opacity={0.12} />
      <rect x={-42} y={80} width={28} height={58} rx={13} fill={dark} stroke={LINE} strokeWidth={7} />
      <rect x={14} y={80} width={28} height={58} rx={13} fill={dark} stroke={LINE} strokeWidth={7} />
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={armPath(d)} fill="none" stroke={LINE} strokeWidth={28} strokeLinecap="round" />
          <path d={armPath(d)} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" />
        </g>
      ))}
      <rect x={-75} y={-62} width={150} height={158} rx={72} fill={color} stroke={LINE} strokeWidth={8} />
      {lid ? (
        <>
          <path d="M-95 -54 Q-90 -128 0 -138 Q90 -128 95 -54 Z" fill={dark} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
          <rect x={-102} y={-62} width={204} height={20} rx={10} fill={dark} stroke={LINE} strokeWidth={7} />
        </>
      ) : (
        <>
          <rect x={-74} y={-54} width={148} height={26} rx={12} fill={band} stroke={LINE} strokeWidth={6} />
          <path d="M70 -44 l34 -18 l-6 34 Z" fill={band} stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
        </>
      )}
      <Face x={0} y={14} s={0.78} mood={mood} t={t} />
    </g>
  );
};

// ---------- ふきだし ----------
const Bubble: React.FC<{ text: string; f: number; at: number; until?: number; tailX: number; top?: number; think?: boolean }> = ({ text, f, at, until = 99999, tailX, top = 340, think }) => {
  if (f < at || f >= until) return null;
  const pop = interpolate(f, [at, at + 6], [0.5, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
  const size = Math.min(96, Math.floor(900 / text.length));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, transform: `scale(${pop})`, transformOrigin: `${(tailX / 1080) * 100}% 100%` }}>
      <div style={{ background: "#fff", border: `8px ${think ? "dashed" : "solid"} ${LINE}`, borderRadius: 60, padding: "24px 10px", textAlign: "center", fontFamily: "KBlack", fontSize: size, color: LINE, lineHeight: 1.15, whiteSpace: "nowrap" }}>{text}</div>
      <svg width={120} height={140} style={{ position: "absolute", left: tailX - 100, top: size * 1.15 + 46 }} viewBox="0 0 120 140">
        <path d="M10 0 L70 0 L40 130 Z" fill="#fff" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
        <rect x={14} y={0} width={52} height={12} fill="#fff" />
      </svg>
    </div>
  );
};

const Title: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: "KBlack", lineHeight: 1.1 }}>
    <div style={{ display: "inline-block", background: "#FF6B6B", borderRadius: 24, padding: "10px 34px", border: `7px solid ${LINE}` }}>
      <span style={{ fontSize: 60, color: "#fff" }}>もちが喉につまると</span>
      <br />
      <span style={{ fontSize: 60, color: "#FFF3B0" }}>体の中では…</span>
    </div>
  </div>
);

const Fx: React.FC<{ text: string; f: number; at: number; x: number; y: number; color?: string }> = ({ text, f, at, x, y, color = "#fff" }) => {
  if (f < at || f > at + 18) return null;
  const k = (f - at) / 18;
  return (
    <div style={{ position: "absolute", left: x, top: y - k * 30, fontFamily: "KBlack", fontSize: 110, color, opacity: k < 0.7 ? 1 : (1 - k) / 0.3, transform: `rotate(-8deg) scale(${0.7 + 0.3 * Math.min(1, k * 4)})`, ...stroke(14, "#E8505B") }}>{text}</div>
  );
};

const LiveBadge: React.FC<{ f: number; text: string }> = ({ f, text }) => (
  <div style={{ position: "absolute", left: 36, top: 36, display: "flex", alignItems: "center", gap: 14, background: "#E8323C", borderRadius: 12, padding: "6px 20px", boxShadow: "0 4px 0 #9E1C25" }}>
    <div style={{ width: 22, height: 22, borderRadius: 11, background: "#fff", opacity: Math.floor(f / 15) % 2 ? 1 : 0.35 }} />
    <div style={{ fontFamily: "KBlack", fontSize: 42, color: "#fff" }}>{text}</div>
  </div>
);

// ---------- 外：お正月のこたつ ----------
const Room: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#FFF3DF" />
    <g transform="translate(560,380)">
      <rect x={0} y={0} width={420} height={560} fill="#FFFDF6" stroke="#B88B5A" strokeWidth={16} />
      {[1, 2].map((i) => <line key={i} x1={i * 140} y1={0} x2={i * 140} y2={560} stroke="#B88B5A" strokeWidth={8} />)}
      {[1, 2, 3].map((i) => <line key={i} x1={0} y1={i * 140} x2={420} y2={i * 140} stroke="#B88B5A" strokeWidth={8} />)}
    </g>
    <rect x={0} y={1080} width={1080} height={840} fill="#D9E3A6" />
    {[1300, 1560].map((y) => <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#BFCB86" strokeWidth={8} />)}
    {/* 鏡もち（左のすみ） */}
    <g transform="translate(110,1010) scale(0.75)">
      <rect x={-130} y={60} width={260} height={30} rx={6} fill="#B88B5A" stroke={LINE} strokeWidth={6} />
      <path d="M-90 40 L90 40 L70 64 L-70 64 Z" fill="#F4F0E6" stroke={LINE} strokeWidth={6} />
      <ellipse cx={0} cy={20} rx={95} ry={34} fill="#FFFDF7" stroke={LINE} strokeWidth={7} />
      <ellipse cx={0} cy={-18} rx={72} ry={28} fill="#FFFDF7" stroke={LINE} strokeWidth={7} />
      <circle cx={0} cy={-56} r={24} fill="#FFA62B" stroke={LINE} strokeWidth={6} />
      <path d="M0 -80 l10 -16" stroke="#3C9A4B" strokeWidth={8} strokeLinecap="round" />
    </g>
  </g>
);

const Kotatsu: React.FC = () => (
  <g>
    <path d="M60 1300 L1020 1300 L1060 1720 L20 1720 Z" fill="#FF9F43" stroke={LINE} strokeWidth={9} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${120 + i * 210} 1330 l40 360`} stroke="#F5822A" strokeWidth={10} opacity={0.6} />)}
    <rect x={30} y={1240} width={1020} height={70} rx={14} fill="#A8744A" stroke={LINE} strokeWidth={9} />
    <g transform="translate(640,1230)">
      <path d="M-110 -40 L110 -40 Q100 30 0 34 Q-100 30 -110 -40 Z" fill="#D2463F" stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={0} cy={-40} rx={110} ry={22} fill="#F9E7C8" stroke={LINE} strokeWidth={7} />
      <rect x={-40} y={-58} width={70} height={30} rx={12} fill="#fff" stroke={LINE} strokeWidth={5} />
      <circle cx={52} cy={-44} r={10} fill="#4CAF50" />
    </g>
  </g>
);

// おじいちゃん（胸から上）
const Ojii: React.FC<{ x: number; y: number; s?: number; choke: number; t: number }> = ({ x, y, s = 1, choke, t }) => {
  const sh = choke ? Math.sin(t * 2.2) * 5 : 0;
  return (
    <g transform={`translate(${x + sh},${y}) scale(${s})`}>
      <path d="M-210 420 C-210 250 -150 190 0 190 C150 190 210 250 210 420 Z" fill="#8B6A4E" stroke={LINE} strokeWidth={9} />
      <path d="M-50 196 L0 300 L50 196" fill="#F1E3C8" stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      <rect x={-50} y={140} width={100} height={80} fill="#FFD9C7" stroke={LINE} strokeWidth={7} />
      <circle cx={-170} cy={20} r={34} fill="#FFD0BC" stroke={LINE} strokeWidth={7} />
      <circle cx={170} cy={20} r={34} fill="#FFD0BC" stroke={LINE} strokeWidth={7} />
      <ellipse cx={0} cy={0} rx={170} ry={165} fill="#FFD9C7" stroke={LINE} strokeWidth={9} />
      <ellipse cx={-60} cy={-110} rx={46} ry={20} fill="#fff" opacity={0.7} transform="rotate(-20 -60 -110)" />
      <path d="M-168 -40 C-190 -10 -180 40 -150 56 C-150 20 -140 -10 -130 -30 Z" fill="#F4F4F4" stroke={LINE} strokeWidth={6} />
      <path d="M168 -40 C190 -10 180 40 150 56 C150 20 140 -10 130 -30 Z" fill="#F4F4F4" stroke={LINE} strokeWidth={6} />
      {/* 顔色が青ざめる */}
      {choke ? [-36, -12, 12, 36].map((x) => <line key={x} x1={x} y1={-150} x2={x} y2={-95} stroke="#4E6FB5" strokeWidth={9} strokeLinecap="round" />) : null}
      {[-1, 1].map((d) => <path key={d} d={choke ? `M${d * 30} -62 L${d * 92} -42` : `M${d * 34} -50 Q${d * 64} -66 ${d * 94} -50`} stroke="#E8E8E8" strokeWidth={16} strokeLinecap="round" fill="none" />)}
      {[-1, 1].map((d) => <circle key={d} cx={d * 62} cy={-8} r={44} fill="#fff" fillOpacity={0.35} stroke={LINE} strokeWidth={7} />)}
      <line x1={-18} y1={-10} x2={18} y2={-10} stroke={LINE} strokeWidth={7} />
      {choke
        ? [-1, 1].map((d) => (
            <g key={d}>
              <circle cx={d * 62} cy={-8} r={22} fill="#fff" stroke={LINE} strokeWidth={4} />
              <circle cx={d * 62} cy={-8} r={8} fill={LINE} />
            </g>
          ))
        : [-1, 1].map((d) => <path key={d} d={`M${d * 62 - 18} -4 Q${d * 62} -22 ${d * 62 + 18} -4`} stroke={LINE} strokeWidth={7} fill="none" strokeLinecap="round" />)}
      {!choke && [-1, 1].map((d) => <ellipse key={d} cx={d * 100} cy={50} rx={22} ry={12} fill="#FF8FA3" opacity={0.6} />)}
      <path d="M-56 70 Q-28 50 0 66 Q28 50 56 70 Q28 84 0 76 Q-28 84 -56 70 Z" fill="#F4F4F4" stroke={LINE} strokeWidth={5} />
      {choke ? <ellipse cx={0} cy={106} rx={20} ry={14} fill="#7A4A9A" stroke={LINE} strokeWidth={6} /> : <path d="M-24 96 Q0 116 24 96" stroke={LINE} strokeWidth={7} fill="#8E2B3A" strokeLinecap="round" />}
      {choke ? (
        <>
          {/* 両手でのどをつかむ（チョークサイン） */}
          {[-1, 1].map((d) => (
            <g key={d}>
              <path d={`M${d * 190} 400 Q${d * 190} 260 ${d * 96} 200`} fill="none" stroke={LINE} strokeWidth={56} strokeLinecap="round" />
              <path d={`M${d * 190} 400 Q${d * 190} 260 ${d * 96} 200`} fill="none" stroke="#8B6A4E" strokeWidth={42} strokeLinecap="round" />
              <g transform={`translate(${d * 66},188)`}>
                {/* 首を横からつかむ手：指を首の方へのばす */}
                {[0, 1, 2, 3].map((i) => <rect key={i} x={d > 0 ? -44 : 4} y={-30 + i * 16} width={40} height={14} rx={7} fill="#FFD9C7" stroke={LINE} strokeWidth={5} />)}
                <ellipse cx={d * 8} cy={0} rx={26} ry={40} fill="#FFD9C7" stroke={LINE} strokeWidth={7} />
              </g>
            </g>
          ))}
          {/* 苦しいマーク */}
          <path d="M-210 -150 l-30 -30 M-180 -170 l-10 -42 M210 -150 l30 -30 M180 -170 l10 -42" stroke="#E8323C" strokeWidth={12} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M150 380 Q200 300 150 210" fill="none" stroke={LINE} strokeWidth={52} strokeLinecap="round" />
          <path d="M150 380 Q200 300 150 210" fill="none" stroke="#8B6A4E" strokeWidth={38} strokeLinecap="round" />
          <circle cx={146} cy={200} r={30} fill="#FFD9C7" stroke={LINE} strokeWidth={7} />
          <line x1={150} y1={196} x2={60} y2={96} stroke="#8A5A2B" strokeWidth={10} strokeLinecap="round" />
          <line x1={160} y1={186} x2={74} y2={84} stroke="#8A5A2B" strokeWidth={10} strokeLinecap="round" />
          <path d="M30 86 C30 60 100 56 104 84 C108 110 40 116 30 86 Z" fill="#FFFDF7" stroke={LINE} strokeWidth={6} />
        </>
      )}
    </g>
  );
};

const Mago: React.FC<{ x: number; y: number; s?: number; t: number; mood: Mood }> = ({ x, y, s = 1, t, mood }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-170 380 C-170 230 -120 180 0 180 C120 180 170 230 170 380 Z" fill="#E8505B" stroke={LINE} strokeWidth={9} />
    <rect x={-38} y={140} width={76} height={50} fill="#FFD9C7" stroke={LINE} strokeWidth={7} />
    <path d="M-150 30 C-170 -120 -70 -170 0 -170 C70 -170 170 -120 150 30 L150 110 L-150 110 Z" fill="#6B4430" stroke={LINE} strokeWidth={8} />
    <ellipse cx={0} cy={10} rx={128} ry={132} fill="#FFD9C7" stroke={LINE} strokeWidth={8} />
    <path d="M-128 -10 C-120 -120 120 -120 128 -10 C80 -60 30 -70 -10 -50 C-50 -70 -100 -50 -128 -10 Z" fill="#6B4430" stroke={LINE} strokeWidth={7} />
    <Face x={0} y={30} s={1} mood={mood} t={t} />
  </g>
);

// 中継のワイプ（外のようす）
const Wipe: React.FC<{ f: number }> = ({ f }) => {
  if (f < 104) return null;
  const k = interpolate(f, [104, 112], [0.7, 1], cl);
  const op = interpolate(f, [104, 110], [0, 1], cl);
  return (
    <div style={{ position: "absolute", left: 40, top: 1080, width: 330, height: 330, borderRadius: 30, overflow: "hidden", border: `8px solid ${LINE}`, background: "#FFF3DF", transform: `scale(${k})`, opacity: op, transformOrigin: "0% 100%" }}>
      <svg width={330} height={330} viewBox="0 0 330 330">
        <rect width={330} height={330} fill="#FFF3DF" />
        <Ojii x={165} y={150} s={0.6} choke={1} t={f} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "rgba(58,36,36,0.85)", color: "#fff", fontFamily: "KBlack", fontSize: 34, textAlign: "center", padding: "4px 0" }}>そのころ外では</div>
    </div>
  );
};

const hit = (f: number, land: number) => f > land && f < land + 8;

// ---------- 見本（3場面） ----------
export const KARADA2_TOTAL = 240;
export const KaradaV2: React.FC = () => {
  useKFonts();
  const f = useCurrentFrame();
  const inside = f < 150;
  // カメラ：口のアップ → 口から首まで見える大きさ
  const cx = lerp(f, 66, 86, 370, 500);
  const cy = lerp(f, 66, 86, 790, 930);
  const cs = lerp(f, 66, 86, 2.1, 1.5);
  const GULP = 50, LAND = 96;
  let mx = 360, my = 760;
  const ms = f < 70 ? 0.3 : lerp(f, 70, 86, 0.3, 0.4);
  if (f >= GULP && f < 70) { mx = lerp(f, GULP, 70, 360, 600); my = lerp(f, GULP, 70, 760, 840); }
  if (f >= 70) { mx = lerp(f, 70, LAND, 600, 528, Easing.in(Easing.quad)); my = lerp(f, 70, LAND, 840, 1016, Easing.in(Easing.quad)); }
  const sq = f < LAND ? 0 : Math.max(0, Math.sin((f - LAND) * 0.6) * Math.exp(-(f - LAND) * 0.15)) * 1.6;
  const shake = f > LAND && f < LAND + 12 ? Math.sin(f * 3) * 10 : 0;
  return (
    <AbsoluteFill style={{ background: "#FFF1E8" }}>
      {inside ? (
        <>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", transform: `translateX(${shake}px)` }}>
            <rect width={1080} height={1920} fill="#FFF1E8" />
            <g transform={cam(cx, cy, cs, 1080)}>
              <Head t={f} />
              {f >= LAND && <g transform="translate(528,1040) scale(0.6) translate(-528,-1040)"><Impact x={528} y={1040} k={(f - LAND) / 12} /></g>}
              {/* 舌の住人（黄色いはちまき） */}
              {f < 80 && <Juunin x={455} y={735} s={0.3} color="#FF5C75" dark="#D93F5A" band="#FFD84D" mood={f < GULP ? "smile" : "panic"} t={f} arms={f < GULP ? "wave" : "up"} />}
              {f < 80 && <Tag x={455} y={802} text="舌" size={22} />}
              {/* 喉頭蓋の住人：ふた（喉頭蓋）の上に立つ。ふたの形の帽子 */}
              {f >= 86 && <Juunin x={596} y={890} s={0.4} color="#FFB3C6" dark="#E5657A" mood="panic" t={f} lid arms="up" />}
              {f >= 86 && <Tag2 x={330} y={880} text="喉頭蓋" sub="こうとうがい" size={28} />}
              {f >= 86 && <path d="M420 890 L555 900" stroke={LINE} strokeWidth={4} strokeDasharray="8 6" />}
              {/* 空気くん（名札つき） */}
              {f >= 70 && <Kuuki x={625} y={hit(f, LAND) ? 790 : 765} s={0.45} t={f} mood={f > LAND ? "panic" : "worry"} />}
              {f >= 86 && <Tag x={625} y={700} text="空気" size={26} />}
              {/* 道の名札と「本当はこっち」 */}
              {f >= 86 && <Tag x={525} y={1290} text="空気の道" size={26} />}
              {f >= 86 && <Tag x={660} y={1195} text="食べ物の道" size={24} />}
              {f >= 86 && <path d="M655 860 C700 930 700 1040 640 1095" fill="none" stroke="#E07A2A" strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" />}
              {f >= 86 && <path d="M622 1080 l18 22 l14 -26" fill="none" stroke="#E07A2A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
              {f >= 86 && <Tag x={665} y={1095} text="本当はこっち" size={22} />}
              <Mochi x={mx} y={my} s={ms} sq={sq} mood={f < GULP ? "smile" : "sorry"} t={f} />
            </g>
          </svg>
          <LiveBadge f={f} text="中継中　のどの中" />
          <Title />
          <Wipe f={f} />
          <Bubble text="おもち、来たぁ！" f={f} at={20} until={66} tailX={640} />
          <Fx text="ゴクン" f={f} at={GULP} x={560} y={1350} />
          <Bubble text="空気の道がふさがった！" f={f} at={100} tailX={620} />
        </>
      ) : (
        <>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
            <Room />
            <Ojii x={380} y={900} s={1.05} choke={1} t={f} />
            <Mago x={780} y={1010} s={0.8} t={f} mood={f < 172 ? "worry" : "panic"} />
            <Kotatsu />
            <Sweat x={160} y={760} t={f} s={1.4} />
            <Sweat x={600} y={780} t={f + 10} s={1.2} />
          </svg>
          <LiveBadge f={f} text="外のようす" />
          <Title />
          <Bubble text="（……声が出ない！）" f={f} at={152} until={176} tailX={380} think />
          <Bubble text="おじいちゃん！？" f={f} at={176} tailX={770} />
        </>
      )}
    </AbsoluteFill>
  );
};
