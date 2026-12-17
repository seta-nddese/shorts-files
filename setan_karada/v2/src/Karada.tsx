import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";

// ---------- フォント ----------
export const useKFonts = () => {
  const [h] = useState(() => delayRender("kfonts"));
  useEffect(() => {
    const list = [
      new FontFace("KBlack", `url(${staticFile("Noto_Sans_JP_wght_900.ttf")})`, { weight: "900" }),
      new FontFace("KRound", `url(${staticFile("M_PLUS_Rounded_1c_wght_800.ttf")})`, { weight: "800" }),
    ];
    Promise.all(list.map((f) => f.load().then((ff) => (document as any).fonts.add(ff)))).then(() => continueRender(h));
  }, [h]);
};
export const stroke = (w: number, c = "#2B1B1B") => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as any });
export const LINE = "#3A2424";

// ---------- 顔 ----------
export type Mood = "panic" | "smile" | "sorry" | "worry" | "calm";
export const Face: React.FC<{ x: number; y: number; s?: number; mood: Mood; t: number }> = ({ x, y, s = 1, mood, t }) => {
  const blink = (Math.floor(t) + 20) % 70 === 0 ? 0.15 : 1;
  const ey = mood === "panic" ? 1.25 : 1;
  const mouthOpen = mood === "panic" ? 0.7 + 0.3 * Math.abs(Math.sin(t * 0.9)) : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* 目 */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 34},0) scale(1,${blink * ey})`}>
          {mood === "smile" ? (
            <path d="M-14 4 Q0 -14 14 4" fill="none" stroke={LINE} strokeWidth={7} strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={0} cy={0} rx={12} ry={16} fill={LINE} />
              <circle cx={-4} cy={-6} r={5} fill="#fff" />
            </>
          )}
        </g>
      ))}
      {/* まゆ */}
      {(mood === "sorry" || mood === "worry" || mood === "panic") &&
        [-1, 1].map((d) => (
          <path key={d} d={`M${d * 18} ${mood === "panic" ? -44 : -34} L${d * 48} ${mood === "panic" ? -30 : -24}`} stroke={LINE} strokeWidth={6} strokeLinecap="round" />
        ))}
      {/* ほお */}
      <ellipse cx={-58} cy={22} rx={16} ry={9} fill="#FF8FA3" opacity={0.7} />
      <ellipse cx={58} cy={22} rx={16} ry={9} fill="#FF8FA3" opacity={0.7} />
      {/* 口 */}
      {mood === "panic" && <ellipse cx={0} cy={34} rx={16} ry={20 * mouthOpen} fill="#8E2B3A" stroke={LINE} strokeWidth={5} />}
      {mood === "smile" && <path d="M-18 24 Q0 46 18 24 Z" fill="#8E2B3A" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />}
      {mood === "sorry" && <path d="M-16 34 Q-8 26 0 34 Q8 42 16 34" fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" />}
      {mood === "worry" && <path d="M-14 38 Q0 26 14 38" fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" />}
      {mood === "calm" && <path d="M-12 30 Q0 38 12 30" fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};

export const Sweat: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const dy = (t * 2) % 30;
  return (
    <g transform={`translate(${x},${y + dy}) scale(${s})`} opacity={1 - dy / 40}>
      <path d="M0 -22 Q14 0 0 10 Q-14 0 0 -22 Z" fill="#8FD3FF" stroke={LINE} strokeWidth={4} />
    </g>
  );
};

// 名札（白い四角）
export const Tag: React.FC<{ x: number; y: number; text: string; size?: number }> = ({ x, y, text, size = 40 }) => {
  const w = text.length * size * 0.98 + 40;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.4} rx={14} fill="#fff" stroke={LINE} strokeWidth={5} />
      <text x={0} y={size * 0.3} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={size} fill={LINE}>{text}</text>
    </g>
  );
};

// ---------- キャラ ----------
// もち：白くて大きい。つぶれ（sq）で伸び縮み
export const Mochi: React.FC<{ x: number; y: number; s?: number; sq?: number; mood?: Mood; t: number }> = ({ x, y, s = 1, sq = 0, mood = "sorry", t }) => (
  <g transform={`translate(${x},${y}) scale(${s * (1 + sq * 0.18)},${s * (1 - sq * 0.18)})`}>
    <ellipse cx={0} cy={118} rx={190} ry={22} fill="#000" opacity={0.12} />
    <path d="M-190 60 C-200 -60 -110 -130 0 -130 C110 -130 200 -60 190 60 C185 110 120 125 0 125 C-120 125 -185 110 -190 60 Z" fill="#FFFDF7" stroke={LINE} strokeWidth={9} />
    {/* 焼き目 */}
    <path d="M-120 -88 C-90 -110 -40 -118 0 -116" fill="none" stroke="#E9B96E" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
    <ellipse cx={70} cy={-90} rx={34} ry={12} fill="#F2C98A" opacity={0.8} />
    {/* つや */}
    <ellipse cx={-110} cy={-40} rx={22} ry={40} fill="#fff" opacity={0.9} transform="rotate(20 -110 -40)" />
    <Face x={0} y={10} s={1.15} mood={mood} t={t} />
  </g>
);

// 門番（喉頭蓋）：ふたの形の帽子をかぶったピンクの住人
export const Monban: React.FC<{ x: number; y: number; s?: number; mood?: Mood; t: number; arms?: "up" | "down" }> = ({ x, y, s = 1, mood = "panic", t, arms = "up" }) => {
  const wave = arms === "up" ? Math.sin(t * 0.8) * 12 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={150} rx={90} ry={16} fill="#000" opacity={0.12} />
      {/* 足 */}
      <rect x={-46} y={90} width={30} height={60} rx={14} fill="#E5657A" stroke={LINE} strokeWidth={7} />
      <rect x={16} y={90} width={30} height={60} rx={14} fill="#E5657A" stroke={LINE} strokeWidth={7} />
      {/* 腕 */}
      {arms === "up" ? (
        <>
          <path d={`M-70 20 Q-120 ${-40 + wave} -110 ${-90 + wave}`} fill="none" stroke={LINE} strokeWidth={30} strokeLinecap="round" />
          <path d={`M-70 20 Q-120 ${-40 + wave} -110 ${-90 + wave}`} fill="none" stroke="#FF8BA0" strokeWidth={18} strokeLinecap="round" />
          <path d={`M70 20 Q120 ${-40 - wave} 110 ${-90 - wave}`} fill="none" stroke={LINE} strokeWidth={30} strokeLinecap="round" />
          <path d={`M70 20 Q120 ${-40 - wave} 110 ${-90 - wave}`} fill="none" stroke="#FF8BA0" strokeWidth={18} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-70 20 Q-100 60 -90 100" fill="none" stroke={LINE} strokeWidth={30} strokeLinecap="round" />
          <path d="M-70 20 Q-100 60 -90 100" fill="none" stroke="#FF8BA0" strokeWidth={18} strokeLinecap="round" />
          <path d="M70 20 Q100 60 90 100" fill="none" stroke={LINE} strokeWidth={30} strokeLinecap="round" />
          <path d="M70 20 Q100 60 90 100" fill="none" stroke="#FF8BA0" strokeWidth={18} strokeLinecap="round" />
        </>
      )}
      {/* 体 */}
      <rect x={-85} y={-70} width={170} height={175} rx={80} fill="#FF8BA0" stroke={LINE} strokeWidth={8} />
      {/* ふた帽子 */}
      <path d="M-105 -62 Q-100 -140 0 -150 Q100 -140 105 -62 Z" fill="#E5657A" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-112} y={-70} width={224} height={22} rx={11} fill="#C94A60" stroke={LINE} strokeWidth={7} />
      <circle cx={0} cy={-150} r={14} fill="#FFD84D" stroke={LINE} strokeWidth={6} />
      <Face x={0} y={8} s={0.85} mood={mood} t={t} />
    </g>
  );
};

// 空気くん：水色の雲
export const Kuuki: React.FC<{ x: number; y: number; s?: number; mood?: Mood; t: number; ph?: number }> = ({ x, y, s = 1, mood = "worry", t, ph = 0 }) => {
  const bob = Math.sin(t * 0.25 + ph) * 6;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      <path d="M-80 30 C-110 30 -110 -20 -75 -22 C-75 -60 -25 -70 -5 -45 C10 -75 70 -70 70 -28 C110 -28 110 30 75 30 Z" fill="#CDEFFF" stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      <Face x={0} y={0} s={0.55} mood={mood} t={t} />
    </g>
  );
};

// 肺の住人：2つのふくらみ
export const Hai: React.FC<{ x: number; y: number; s?: number; mood?: Mood; t: number }> = ({ x, y, s = 1, mood = "panic", t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={150} rx={150} ry={18} fill="#000" opacity={0.12} />
    <rect x={-14} y={-170} width={28} height={70} rx={12} fill="#F7D9DE" stroke={LINE} strokeWidth={7} />
    <path d="M-12 -95 C-60 -120 -150 -60 -150 40 C-150 120 -90 150 -40 140 C-10 132 -8 100 -8 60 Z" fill="#FF9EB0" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M12 -95 C60 -120 150 -60 150 40 C150 120 90 150 40 140 C10 132 8 100 8 60 Z" fill="#FF9EB0" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={34} rx={78} ry={58} fill="#FF9EB0" />
    <Face x={0} y={30} s={0.9} mood={mood} t={t} />
  </g>
);

// 名札（2行：上に読みがな）
export const Tag2: React.FC<{ x: number; y: number; text: string; sub: string; size?: number }> = ({ x, y, text, sub, size = 40 }) => {
  const w = Math.max(text.length * size, sub.length * size * 0.9) + 44;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 2.45} rx={14} fill="#fff" stroke={LINE} strokeWidth={5} />
      <text x={0} y={size * 0.22} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={size} fill={LINE}>{text}</text>
      <text x={0} y={size * 1.16} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={size * 0.9} fill="#7A5A5A">{sub}</text>
    </g>
  );
};

// 看板（2行）
const Sign: React.FC<{ x: number; y: number; text: string; sub: string; color: string }> = ({ x, y, text, sub, color }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-8} y={30} width={16} height={110} fill="#9B6A4A" stroke={LINE} strokeWidth={5} />
    <rect x={-120} y={-62} width={240} height={112} rx={16} fill={color} stroke={LINE} strokeWidth={6} />
    <text x={0} y={-12} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={40} fill="#fff">{text}</text>
    <text x={0} y={34} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={36} fill="#fff">{sub}</text>
  </g>
);

// ---------- 背景：喉の町（断面） ----------
// 上から「喉」の管が下りてきて、左下＝空気の道（気管・肺へ）、右下＝食べ物の道（食道・胃へ）に分かれる
const ThroatTown: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD3CC" />
        <stop offset="1" stopColor="#F59AA0" />
      </linearGradient>
      <linearGradient id="tube" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE9E2" stopOpacity="0" />
        <stop offset="0.18" stopColor="#FFE9E2" />
        <stop offset="1" stopColor="#FFDCD3" />
      </linearGradient>
      <linearGradient id="airRoad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E6F7FF" />
        <stop offset="1" stopColor="#B9E6FF" />
      </linearGradient>
      <linearGradient id="foodRoad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE6C7" />
        <stop offset="1" stopColor="#FFD19A" />
      </linearGradient>
      <pattern id="dots" width="60" height="60" patternUnits="userSpaceOnUse">
        <circle cx="10" cy="10" r="5" fill="#fff" opacity="0.25" />
        <circle cx="40" cy="40" r="3" fill="#fff" opacity="0.2" />
      </pattern>
    </defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#wall)" />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#dots)" />
    {/* 喉の管（上は口へつづく：上端は線を消してぼかす） */}
    <path d="M340 560 L340 1080 L760 1080 L760 560" fill="url(#tube)" stroke="none" />
    <path d="M340 640 L340 1080 M760 640 L760 1080" stroke={LINE} strokeWidth={10} strokeLinecap="round" />
    <path d="M340 560 L340 640 M760 560 L760 640" stroke={LINE} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 22" />
    <text x={550} y={690} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={36} fill="#A0565E">↑ 口・鼻へ</text>
    {/* 空気の道（左下） */}
    <path d="M300 1080 L560 1080 L500 1640 L200 1640 Z" fill="url(#airRoad)" stroke={LINE} strokeWidth={10} strokeLinejoin="round" />
    {[1260, 1380, 1500].map((yy, i) => {
      const k = (yy - 1080) / 560;
      const l = 300 - 100 * k, r = 560 - 60 * k;
      return <path key={i} d={`M${l + 10} ${yy} Q${(l + r) / 2} ${yy + 26} ${r - 10} ${yy}`} fill="none" stroke="#8CCBEA" strokeWidth={9} strokeLinecap="round" />;
    })}
    {/* 食べ物の道（右下） */}
    <path d="M590 1080 L780 1080 L830 1640 L640 1640 Z" fill="url(#foodRoad)" stroke={LINE} strokeWidth={10} strokeLinejoin="round" />
    {/* 管と道のつなぎ目を消す */}
    <rect x={345} y={1070} width={410} height={16} fill="#FFDCD3" />
    <path d="M560 1080 L590 1080" stroke={LINE} strokeWidth={10} strokeLinecap="round" />
  </g>
);

// 「ドン」の衝撃
export const Impact: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0 || k >= 1) return null;
  const r1 = 230 + 120 * k, o = k < 0.6 ? 1 : (1 - k) / 0.4;
  return (
    <g transform={`translate(${x},${y})`} opacity={o}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        const p = { x1: Math.cos(a) * r1 * 0.62, y1: Math.sin(a) * r1 * 0.42, x2: Math.cos(a) * r1, y2: Math.sin(a) * r1 * 0.68 };
        return <g key={i}><line {...p} stroke={LINE} strokeWidth={22} strokeLinecap="round" /><line {...p} stroke="#FFE14D" strokeWidth={12} strokeLinecap="round" /></g>;
      })}
    </g>
  );
};

// ---------- 見本の1場面 ----------
export const KaradaSample: React.FC = () => {
  useKFonts();
  const f = useCurrentFrame();
  const LAND = 9;
  const drop = interpolate(f, [0, LAND], [-540, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const sq = f < LAND ? 0 : Math.max(0, Math.sin((f - LAND) * 0.6) * Math.exp(-(f - LAND) * 0.15)) * 1.6;
  const shake = f > LAND && f < LAND + 12 ? Math.sin(f * 3) * 10 : 0;
  const pop = interpolate(f, [24, 30], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const titleK = interpolate(f, [18, 24], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bump = f > LAND ? Math.max(0, Math.sin((f - LAND) * 0.5)) * 10 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", transform: `translateX(${shake}px)` }}>
        <ThroatTown t={f} />
        <Sign x={150} y={1250} text="空気の道" sub="→ 肺へ" color="#4FA9E3" />
        <Sign x={730} y={1300} text="食べ物の道" sub="→ 胃へ" color="#EE8F2A" />
        {/* 空気くん：もちにぶつかって止まる */}
        <Kuuki x={510} y={890 - bump} s={0.9} t={f} ph={0} mood="panic" />
        <Kuuki x={640} y={820 - bump * 0.6} s={0.75} t={f} ph={1.5} mood="worry" />
        <Tag x={640} y={735} text="空気くん" size={34} />
        {/* もち：空気の道の入口にはまる */}
        {/* 門番：空気の道の入口のふた係。ふたを閉めきれずにあわてる */}
        <Monban x={235} y={935} s={0.8} mood="panic" t={f} />
        <Sweat x={115} y={850} s={0.8} t={f} />
        <Sweat x={335} y={870} s={0.7} t={f + 12} />
        <Tag2 x={215} y={730} text="門番" sub="喉頭蓋（こうとうがい）" size={34} />
        {/* もちはいちばん手前。名札は着地してから */}
        <Impact x={430} y={1080} k={(f - LAND) / 12} />
        <Mochi x={430} y={1070 + drop} s={0.95} sq={sq} mood="sorry" t={f} />
        {f >= LAND && <Tag x={430} y={1250} text="もち" size={42} />}
      </svg>
      {/* 上：中継中の札（ずっと）＋題名（最初の1.5秒だけ） */}
      <div style={{ position: "absolute", left: 36, top: 40, display: "flex", alignItems: "center", gap: 14, background: "#E8323C", borderRadius: 12, padding: "8px 20px", boxShadow: "0 4px 0 #9E1C25" }}>
        <div style={{ width: 20, height: 20, borderRadius: 10, background: "#fff", opacity: Math.floor(f / 15) % 2 ? 1 : 0.35 }} />
        <div style={{ fontFamily: "KBlack", fontSize: 34, color: "#fff" }}>中継中　喉の町</div>
        <div style={{ fontFamily: "KBlack", fontSize: 30, color: "#FFE0E0", marginLeft: 6 }}>12:03</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: "KBlack", fontSize: 84, opacity: titleK, ...stroke(12) }}>
        <span style={{ color: "#FFE14D" }}>おもち</span><span style={{ color: "#fff" }}>が喉につまったら…</span>
      </div>
      {/* セリフ：門番のふきだし（1行） */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 280, opacity: f < 24 ? 0 : 1, transform: `scale(${pop})`, transformOrigin: "20% 100%" }}>
        <div style={{ background: "#fff", border: `8px solid ${LINE}`, borderRadius: 60, padding: "26px 0", textAlign: "center", fontFamily: "KBlack", fontSize: 96, color: LINE, lineHeight: 1.1 }}>
          大きいのが来たぞ！
        </div>
        <svg width={120} height={150} style={{ position: "absolute", left: 90, top: 168 }} viewBox="0 0 120 150">
          <path d="M10 0 L70 0 L30 140 Z" fill="#fff" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
          <rect x={14} y={0} width={52} height={10} fill="#fff" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ---------- キャラ表 ----------
export const KaradaSheet: React.FC = () => {
  useKFonts();
  const t = 30;
  const moods: [Mood, string][] = [["panic", "あせり"], ["smile", "にっこり"], ["sorry", "ごめん"], ["worry", "こまり"], ["calm", "ふつう"]];
  return (
    <AbsoluteFill style={{ background: "#FFF4EC" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Mochi x={300} y={340} s={0.8} mood="sorry" t={t} />
        <Tag x={300} y={510} text="もち" size={44} />
        <Monban x={760} y={330} s={0.85} mood="panic" t={t} />
        <Tag2 x={760} y={530} text="門番" sub="喉頭蓋（こうとうがい）" size={40} />
        <Kuuki x={1170} y={350} s={1.1} mood="smile" t={t} />
        <Tag x={1170} y={510} text="空気くん" size={44} />
        <Hai x={1600} y={330} s={0.85} mood="calm" t={t} />
        <Tag x={1600} y={510} text="肺の住人" size={44} />
        {moods.map(([m, name], i) => (
          <g key={m}>
            <Mochi x={260 + i * 350} y={800} s={0.55} mood={m} t={t} />
            <text x={260 + i * 350} y={920} textAnchor="middle" fontFamily="KRound" fontWeight={800} fontSize={40} fill="#6A4A4A">{name}</text>
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: "KBlack", fontSize: 64, color: "#3A2424" }}>体の中の町 ― キャラ表（見本）</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: "KRound", fontSize: 38, color: "#6A4A4A" }}>表情は5つ（全員共通）。下はもちの例</div>
    </AbsoluteFill>
  );
};
