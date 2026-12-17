import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useKFonts } from "./Karada";

// ===== 色（明るさ3段＋黒い太い線） =====
export const K = {
  ink: "#1C1616", // 線・髪（いちばん暗い）
  bg: "#F4E9DC", // 背景（うすいクリーム）
  cavity: "#F7EEE3", // 空気の通るところ（うすいクリーム。もちの白と分ける）
  tissue: "#DB9F90", // 肉（くすんだ中くらいのピンク）
  tongue: "#A92F3C", // 舌だけ濃い赤
  skin: "#FFE6D6",
  navy: "#1F2D52",
};
const NS = { vectorEffect: "non-scaling-stroke" as const };

// ===== 横顔の断面（ワールド 1080×1900） =====
const HEAD =
  "M620 110 C800 110 960 220 970 420 C980 560 930 680 890 760 L885 1900 L430 1900 L425 1085 C380 1045 330 1022 300 1004 C240 972 207 944 205 905 C202 872 214 848 194 832 C182 818 196 802 210 792 C192 778 180 754 190 738 C200 720 214 705 212 694 C182 684 142 664 145 642 C150 616 212 562 240 522 C252 482 240 452 256 402 C282 252 430 110 620 110 Z";
const NASAL = "M232 585 C300 556 450 566 560 604 L600 640 L600 690 C480 668 360 672 250 660 C238 640 228 610 232 585 Z";
const PHAR = "M560 604 C620 610 650 640 655 700 L662 1070 L468 1070 L468 1000 C500 990 548 984 566 966 C590 930 598 880 596 840 C598 780 592 720 585 690 Z";
const MOUTH = "M210 760 C300 730 440 722 530 736 C570 744 596 780 604 830 L604 900 C560 850 480 808 400 800 C320 796 260 808 212 822 Z";
const AIRROAD = "M468 1062 L558 1062 L552 1900 L474 1900 Z";
const FOODROAD = "M580 1062 L662 1062 L660 1900 L586 1900 Z";
const TONGUE = "M210 828 C270 796 360 782 440 786 C520 790 580 830 596 884 C604 926 590 958 560 966 C520 976 470 972 430 958 C370 940 300 920 262 902 C226 884 210 860 210 828 Z";
const EPI = "M448 1066 C446 1030 458 994 488 968 C500 980 488 1030 474 1066 Z";

export const Head3: React.FC<{ lw?: number }> = ({ lw = 9 }) => (
  <g>
    <path d={HEAD} fill={K.tissue} stroke={K.ink} strokeWidth={lw + 2} strokeLinejoin="round" {...NS} />
    {[NASAL, PHAR, MOUTH, AIRROAD, FOODROAD].map((d, i) => <path key={i} d={d} fill="none" stroke={K.ink} strokeWidth={lw * 1.6} strokeLinejoin="round" {...NS} />)}
    {[NASAL, PHAR, MOUTH, AIRROAD, FOODROAD].map((d, i) => <path key={i} d={d} fill={K.cavity} />)}
    {[1180, 1300, 1420, 1540, 1660].map((y) => <path key={y} d={`M482 ${y} Q513 ${y + 16} 546 ${y}`} fill="none" stroke="#C9C2BE" strokeWidth={lw * 0.7} strokeLinecap="round" {...NS} />)}
    <path d={TONGUE} fill={K.tongue} stroke={K.ink} strokeWidth={lw} strokeLinejoin="round" {...NS} />
    <path d="M530 750 C570 760 596 792 602 838 C603 860 588 866 580 850 C574 820 560 790 530 770 Z" fill={K.tissue} stroke={K.ink} strokeWidth={lw * 0.8} strokeLinejoin="round" {...NS} />
    <rect x={200} y={760} width={26} height={34} rx={8} fill="#fff" stroke={K.ink} strokeWidth={lw * 0.7} transform="rotate(-8 213 777)" {...NS} />
    <rect x={204} y={826} width={24} height={30} rx={8} fill="#fff" stroke={K.ink} strokeWidth={lw * 0.7} transform="rotate(8 216 841)" {...NS} />
  </g>
);
export const Epi3: React.FC<{ lw?: number }> = ({ lw = 9 }) => <path d={EPI} fill={K.tissue} stroke={K.ink} strokeWidth={lw * 0.9} strokeLinejoin="round" {...NS} />;
export const cam3 = (cx: number, cy: number, s: number, sy = 1080) => `translate(${540 + cx * s},${sy - cy * s}) scale(${-s},${s})`;

// ===== もち（顔なし・本物らしく） =====
export const Mochi3: React.FC<{ x: number; y: number; s?: number; sq?: number }> = ({ x, y, s = 1, sq = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s * (1 + sq * 0.15)},${s * (1 - sq * 0.15)})`}>
    <path d="M-170 50 C-180 -50 -100 -110 0 -112 C100 -110 180 -50 170 50 C165 100 100 112 0 112 C-100 112 -165 100 -170 50 Z" fill="#FFFFFF" stroke={K.ink} strokeWidth={10} />
    <path d="M-110 -70 C-70 -96 -20 -100 20 -98" fill="none" stroke="#E2B36A" strokeWidth={16} strokeLinecap="round" />
    <ellipse cx={80} cy={-78} rx={36} ry={12} fill="#EBC283" />
    <path d="M-166 50 C-150 96 -90 108 0 108 C90 108 150 96 166 50 C120 80 60 86 0 86 C-60 86 -120 80 -166 50 Z" fill="#C9C1B8" />
    <ellipse cx={-100} cy={-30} rx={18} ry={34} fill="#fff" transform="rotate(20 -100 -30)" />
  </g>
);

// ===== ちびの人間（大きい頭・白目のあるまる目・黒い太い線） =====
type Hair = "spiky" | "bob" | "short" | "bald" | "pony";
type Pose = "normal" | "panic" | "wave" | "choke" | "point";
type FaceT = "smile" | "panic" | "worry" | "surprise" | "strain";
export const Chibi: React.FC<{
  x: number; y: number; s?: number; hair: Hair; hairColor: string; shirt: string; pants?: string; face: FaceT; pose?: Pose; t?: number;
  cap?: "station" | "none"; apron?: string; old?: boolean; flag?: boolean; flip?: boolean;
}> = ({ x, y, s = 1, hair, hairColor, shirt, pants = "#3A3F55", face, pose = "normal", t = 0, cap = "none", apron, old, flag, flip }) => {
  const L = K.ink;
  const w = Math.sin(t * 0.7) * 10;
  // 腕
  const arm = (d: number) => {
    if (pose === "panic") return `M${d * 52} -10 Q${d * 100} ${-50 + d * w} ${d * 92} ${-110 + d * w}`;
    if (pose === "wave") return d > 0 ? `M52 -10 Q100 ${-50 + w} 92 ${-110 + w}` : `M-52 -10 Q-80 30 -70 70`;
    if (pose === "point") return d > 0 ? `M52 -10 Q110 -20 150 -40` : `M-52 -10 Q-80 30 -70 70`;
    if (pose === "choke") return `M${d * 52} -10 Q${d * 70} -60 ${d * 34} -78`;
    return `M${d * 52} -10 Q${d * 80} 30 ${d * 70} 70`;
  };
  const hand = (d: number) => {
    if (pose === "panic") return [d * 92, -112 + d * w];
    if (pose === "wave") return d > 0 ? [92, -112 + w] : [-70, 72];
    if (pose === "point") return d > 0 ? [152, -42] : [-70, 72];
    if (pose === "choke") return [d * 30, -80];
    return [d * 70, 72];
  };
  const eyeR = face === "surprise" || face === "panic" || face === "strain" ? 1.2 : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={140} rx={90} ry={14} fill="#000" opacity={0.12} />
      {/* 足 */}
      <rect x={-40} y={70} width={32} height={66} rx={14} fill={pants} stroke={L} strokeWidth={9} />
      <rect x={8} y={70} width={32} height={66} rx={14} fill={pants} stroke={L} strokeWidth={9} />
      {/* 腕（体のうしろ側） */}
      {[-1, 1].map((d) => <path key={d} d={arm(d)} fill="none" stroke={L} strokeWidth={34} strokeLinecap="round" />)}
      {[-1, 1].map((d) => <path key={d} d={arm(d)} fill="none" stroke={shirt} strokeWidth={18} strokeLinecap="round" />)}
      {/* 体 */}
      <path d="M-62 90 C-66 10 -50 -40 0 -42 C50 -40 66 10 62 90 Z" fill={shirt} stroke={L} strokeWidth={10} strokeLinejoin="round" />
      {apron && <path d="M-40 -10 L40 -10 L46 88 L-46 88 Z" fill={apron} stroke={L} strokeWidth={8} strokeLinejoin="round" />}
      {/* 頭 */}
      <ellipse cx={0} cy={-140} rx={112} ry={104} fill={K.skin} stroke={L} strokeWidth={10} />
      {/* 髪 */}
      {hair === "spiky" && <path d="M-112 -150 C-120 -230 -60 -262 0 -258 C70 -262 124 -226 112 -150 L92 -186 L70 -158 L48 -196 L18 -164 L-8 -200 L-34 -164 L-62 -196 L-86 -160 Z" fill={hairColor} stroke={L} strokeWidth={9} strokeLinejoin="round" />}
      {hair === "short" && <path d="M-114 -128 C-126 -226 -60 -258 0 -256 C66 -258 126 -226 114 -128 C96 -170 60 -196 0 -196 C-60 -196 -96 -170 -114 -128 Z" fill={hairColor} stroke={L} strokeWidth={9} strokeLinejoin="round" />}
      {hair === "bob" && <path d="M-122 -60 C-140 -220 -60 -262 0 -260 C60 -262 140 -220 122 -60 L96 -60 C100 -120 80 -170 30 -186 C10 -160 -50 -150 -96 -140 C-100 -110 -100 -80 -96 -60 Z" fill={hairColor} stroke={L} strokeWidth={9} strokeLinejoin="round" />}
      {hair === "pony" && <><circle cx={96} cy={-230} r={40} fill={hairColor} stroke={L} strokeWidth={9} /><path d="M-118 -110 C-130 -226 -60 -260 0 -258 C66 -260 130 -226 118 -110 C100 -168 60 -196 0 -192 C-50 -170 -90 -150 -118 -110 Z" fill={hairColor} stroke={L} strokeWidth={9} strokeLinejoin="round" /></>}
      {hair === "bald" && (
        <>
          <path d="M-112 -120 C-130 -160 -120 -190 -100 -200 C-96 -170 -100 -140 -96 -110 Z" fill="#E9E9E9" stroke={L} strokeWidth={8} />
          <path d="M112 -120 C130 -160 120 -190 100 -200 C96 -170 100 -140 96 -110 Z" fill="#E9E9E9" stroke={L} strokeWidth={8} />
          <ellipse cx={-40} cy={-214} rx={30} ry={12} fill="#fff" opacity={0.8} />
        </>
      )}
      {cap === "station" && (
        <g>
          <path d="M-104 -196 C-100 -262 100 -262 104 -196 Z" fill={K.navy} stroke={L} strokeWidth={9} strokeLinejoin="round" />
          <path d="M-60 -196 L118 -196 C120 -180 60 -174 -60 -184 Z" fill={K.ink} />
          <circle cx={0} cy={-226} r={14} fill="#FFD84D" stroke={L} strokeWidth={5} />
        </g>
      )}
      {/* 顔 */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 42},-130)`}>
          {face === "smile" ? (
            <path d="M-16 6 Q0 -14 16 6" fill="none" stroke={L} strokeWidth={9} strokeLinecap="round" />
          ) : face === "strain" ? (
            <path d={d < 0 ? "M-16 -10 L14 0 L-16 10" : "M16 -10 L-14 0 L16 10"} fill="none" stroke={L} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <>
              <ellipse cx={0} cy={0} rx={17 * eyeR} ry={21 * eyeR} fill="#fff" stroke={L} strokeWidth={6} />
              <circle cx={d * -2} cy={face === "worry" ? 4 : 2} r={face === "surprise" || face === "panic" ? 7 : 10} fill={L} />
              <circle cx={d * -2 - 3} cy={-3} r={3} fill="#fff" />
            </>
          )}
        </g>
      ))}
      {old && [-1, 1].map((d) => <circle key={d} cx={d * 42} cy={-130} r={30} fill="none" stroke={L} strokeWidth={6} />)}
      {old && <line x1={-12} y1={-132} x2={12} y2={-132} stroke={L} strokeWidth={6} />}
      {(face === "worry" || face === "panic") && [-1, 1].map((d) => <path key={d} d={`M${d * 24} -168 L${d * 60} -158`} stroke={L} strokeWidth={8} strokeLinecap="round" />)}
      <ellipse cx={-72} cy={-98} rx={16} ry={9} fill="#FF9AA8" opacity={face === "strain" ? 0 : 0.7} />
      <ellipse cx={72} cy={-98} rx={16} ry={9} fill="#FF9AA8" opacity={face === "strain" ? 0 : 0.7} />
      {old && <path d="M-40 -96 Q-20 -112 0 -100 Q20 -112 40 -96 Q20 -86 0 -92 Q-20 -86 -40 -96 Z" fill="#EDEDED" stroke={L} strokeWidth={5} />}
      {face === "smile" && <path d="M-20 -84 Q0 -64 20 -84 Z" fill="#B23A48" stroke={L} strokeWidth={6} strokeLinejoin="round" />}
      {face === "panic" && <ellipse cx={0} cy={-76} rx={16} ry={20} fill="#B23A48" stroke={L} strokeWidth={6} />}
      {face === "surprise" && <ellipse cx={0} cy={-80} rx={12} ry={14} fill="#B23A48" stroke={L} strokeWidth={6} />}
      {face === "worry" && <path d="M-16 -78 Q0 -90 16 -78" fill="none" stroke={L} strokeWidth={7} strokeLinecap="round" />}
      {face === "strain" && <path d="M-20 -76 L-10 -84 L0 -76 L10 -84 L20 -76" fill="none" stroke={L} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
      {/* 青ざめ線 */}
      {face === "strain" && [-30, -10, 10, 30].map((xx) => <line key={xx} x1={xx} y1={-226} x2={xx} y2={-186} stroke="#3F5FAF" strokeWidth={7} strokeLinecap="round" />)}
      {/* 手 */}
      {[-1, 1].map((d) => {
        const [hx, hy] = hand(d);
        return <circle key={d} cx={hx} cy={hy} r={18} fill={K.skin} stroke={L} strokeWidth={8} />;
      })}
      {flag && (
        <g transform={`translate(${hand(1)[0]},${hand(1)[1]})`}>
          <line x1={0} y1={10} x2={0} y2={-110} stroke={L} strokeWidth={8} strokeLinecap="round" />
          <path d="M0 -110 L74 -90 L0 -66 Z" fill="#E8323C" stroke={L} strokeWidth={7} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

// 名札（白い箱・大きい字・1画面に1個）
export const Label: React.FC<{ x: number; y: number; text: string; sub?: string; size?: number }> = ({ x, y, text, sub, size = 56 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", background: "#fff", border: `7px solid ${K.ink}`, borderRadius: 16, padding: "4px 22px", fontFamily: "KBlack", fontSize: size, color: K.ink, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.15 }}>{text}{sub ? <div style={{ fontSize: size * 0.62 }}>{sub}</div> : null}</div>
);

export const Title3: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: "KBlack", lineHeight: 1.12 }}>
    <div style={{ display: "inline-block", background: K.navy, borderRadius: 22, padding: "12px 36px", border: `6px solid ${K.ink}` }}>
      <span style={{ fontSize: 62, color: "#fff" }}>もちが喉につまると</span>
      <br />
      <span style={{ fontSize: 62, color: "#FFE48A" }}>体の中では…</span>
    </div>
  </div>
);

export const Live3: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 36, top: 62, display: "flex", alignItems: "center", gap: 12, background: "#E8323C", borderRadius: 10, padding: "4px 16px", border: `4px solid ${K.ink}` }}>
    <div style={{ width: 18, height: 18, borderRadius: 9, background: "#fff" }} />
    <div style={{ fontFamily: "KBlack", fontSize: 34, color: "#fff" }}>{text}</div>
  </div>
);

export const Bubble3: React.FC<{ text: string; tailX: number; top?: number; think?: boolean }> = ({ text, tailX, top = 330, think }) => {
  const size = Math.min(92, Math.floor(880 / text.length));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top }}>
      <div style={{ background: "#fff", border: `8px ${think ? "dashed" : "solid"} ${K.ink}`, borderRadius: 56, padding: "22px 10px", textAlign: "center", fontFamily: "KBlack", fontSize: size, color: K.ink, whiteSpace: "nowrap" }}>{text}</div>
      <svg width={120} height={130} style={{ position: "absolute", left: tailX - 100, top: size * 1.4 + 40 }} viewBox="0 0 120 130">
        <path d="M10 0 L70 0 L40 120 Z" fill="#fff" stroke={K.ink} strokeWidth={8} strokeLinejoin="round" />
        <rect x={14} y={0} width={52} height={12} fill="#fff" />
      </svg>
    </div>
  );
};

// ===== キャラ表（肉の色の上に置いて見やすさを確かめる） =====
export const K3Sheet: React.FC = () => {
  useKFonts();
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <rect x={0} y={560} width={1920} height={520} fill={K.tissue} />
        <Chibi x={260} y={330} s={0.95} hair="spiky" hairColor={K.ink} shirt="#F2B33D" apron="#fff" face="smile" pose="wave" />
        <Chibi x={680} y={330} s={0.95} hair="short" hairColor="#4A2E1E" shirt={K.navy} pants={K.navy} face="panic" pose="panic" cap="station" flag />
        <Mochi3 x={1090} y={400} s={0.7} />
        <Chibi x={1460} y={330} s={0.95} hair="bald" hairColor="#fff" shirt="#7A5A44" pants="#5A4636" face="strain" pose="choke" old />
        <Chibi x={1760} y={330} s={0.9} hair="pony" hairColor="#3B2418" shirt="#3E8E5A" face="surprise" pose="normal" />
        {/* 肉の色の上での見え方 */}
        <Chibi x={300} y={860} s={0.75} hair="spiky" hairColor={K.ink} shirt="#F2B33D" apron="#fff" face="panic" pose="panic" />
        <Chibi x={700} y={860} s={0.75} hair="short" hairColor="#4A2E1E" shirt={K.navy} pants={K.navy} face="worry" pose="point" cap="station" />
        <Mochi3 x={1090} y={900} s={0.55} />
      </svg>
      {[
        [260, "舌の係", 495],
        [680, "喉頭蓋の係", 495],
        [1090, "もち", 495],
        [1460, "おじいちゃん", 495],
        [1760, "孫", 495],
      ].map(([x, t, y]) => (
        <div key={t as string} style={{ position: "absolute", left: (x as number) - 160, width: 320, top: y as number, textAlign: "center", fontFamily: "KBlack", fontSize: 40, color: K.ink }}>{t}</div>
      ))}
      <div style={{ position: "absolute", left: 1300, top: 800, width: 560, fontFamily: "KBlack", fontSize: 36, color: "#fff", lineHeight: 1.4 }}>← 体の中の色の上でも<br />　 はっきり見えるか確認</div>
    </AbsoluteFill>
  );
};

// ===== 1場面：引き =====
export const K3Wide: React.FC = () => {
  useKFonts();
  useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={cam3(500, 890, 1.35, 1080)}>
          <Head3 />
          <Mochi3 x={514} y={1044} s={0.3} />
          <Epi3 />
        </g>
      </svg>
      <Live3 text="中継中　のどの中" />
      <Title3 />
      <Label x={760} y={1560} text="空気の道" />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <path d="M690 1525 L535 1455" stroke={K.ink} strokeWidth={8} strokeLinecap="round" />
        <path d="M560 1446 l-26 9 l18 22" fill="none" stroke={K.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ===== 1場面：寄り =====
export const K3Close: React.FC = () => {
  useKFonts();
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={cam3(520, 1000, 2.6, 1150)}>
          <Head3 />
          <Mochi3 x={514} y={1044} s={0.3} />
          <Epi3 />
          <Chibi x={486} y={930} flip s={0.28} hair="short" hairColor="#4A2E1E" shirt={K.navy} pants={K.navy} face="panic" pose="panic" cap="station" flag t={t} />
        </g>
      </svg>
      <Live3 text="中継中　のどの中" />
      <Title3 />
      <Bubble3 top={350} text="空気の道がふさがった！" tailX={560} />
      <Label x={300} y={930} text="喉頭蓋の係" sub="こうとうがい" size={48} />
    </AbsoluteFill>
  );
};
