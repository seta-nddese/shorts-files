import React from "react";
import { AbsoluteFill, useCurrentFrame, Audio, Sequence, staticFile, interpolate, Easing } from "remotion";
import { useKFonts } from "./Karada";

// ===== 色（明るさ3段＋黒い太い線） =====
export const K = {
  ink: "#1C1616", // 線・髪（いちばん暗い）
  bg: "#F4E9DC", // 背景（うすいクリーム）
  cavity: "#F7EEE3", // 空気の通るところ（うすいクリーム。もちの白と分ける）
  tissue: "#DC8E8E", // 肉（くすんだ中くらいのピンク）
  tongue: "#A92F3C", // 舌だけ濃い赤
  skin: "#FFE6D6",
  navy: "#1F2D52",
};
const NS = { vectorEffect: "non-scaling-stroke" as const };

// ===== 横顔の断面（ワールド 1080×1900） =====
const HEAD =
  "M620 110 C800 110 960 220 970 420 C980 560 930 680 890 760 L885 1900 L430 1900 L425 1085 C380 1045 330 1022 300 1004 C240 972 207 944 205 905 C202 872 214 848 194 832 C182 818 196 802 210 792 C192 778 180 754 190 738 C200 720 214 705 212 694 C182 684 142 664 145 642 C150 616 212 562 240 522 C252 482 240 452 256 402 C282 252 430 110 620 110 Z";
const NASAL = "M232 585 C300 556 450 566 560 604 L600 640 L600 690 C480 668 360 672 250 660 C238 640 228 610 232 585 Z";
const PHAR = "M560 604 C630 610 666 640 670 700 L676 1070 L468 1070 L468 1000 C500 990 548 984 566 966 C590 930 598 880 596 840 C598 780 592 720 585 690 Z";
const MOUTH = "M210 760 C300 730 440 722 530 736 C570 744 596 780 604 830 L604 900 C560 850 480 808 400 800 C320 796 260 808 212 822 Z";
const AIRROAD = "M468 1062 L558 1062 L552 1900 L474 1900 Z";
const FOODROAD = "M590 1062 L676 1062 L672 1900 L596 1900 Z";
const TONGUE = "M210 828 C270 796 360 782 440 786 C520 790 580 830 596 884 C604 926 590 958 560 966 C520 976 470 972 430 958 C370 940 300 920 262 902 C226 884 210 860 210 828 Z";
const EPI = "M448 1066 C446 1030 458 994 488 968 C500 980 488 1030 474 1066 Z";

const CAVS = [NASAL, PHAR, MOUTH, AIRROAD, FOODROAD];
export const Head3: React.FC<{ lw?: number; inner?: React.ReactNode }> = ({ lw = 9, inner }) => (
  <g>
    <defs>
      <clipPath id="cav3">{CAVS.map((d, i) => <path key={i} d={d} />)}</clipPath>
    </defs>
    <path d={HEAD} fill={K.tissue} stroke={K.ink} strokeWidth={lw + 2} strokeLinejoin="round" {...NS} />
    {/* 色の濃淡：頭の上は明るく、首の後ろは暗く */}
    <path d="M300 430 C320 260 450 170 610 170 C770 170 900 260 905 430 C905 520 850 560 760 566 L380 566 C320 556 296 510 300 430 Z" fill="#E9ABA8" />
    <path d="M790 700 L888 760 L885 1900 L790 1900 Z" fill="#C27274" />
    {/* 背骨（骨の色・椎間板・後ろのでっぱり） */}
    {Array.from({ length: 11 }).map((_, i) => {
      const y = 700 + i * 112;
      return (
        <g key={i}>
          <path d={`M782 ${y + 20} L838 ${y + 6} L842 ${y + 34} L782 ${y + 62} Z`} fill="#E6CB92" stroke={K.ink} strokeWidth={lw * 0.6} strokeLinejoin="round" {...NS} />
          <rect x={700} y={y} width={88} height={86} rx={18} fill="#EED9A8" stroke={K.ink} strokeWidth={lw * 0.7} {...NS} />
          <rect x={714} y={y + 12} width={60} height={46} rx={12} fill="#F4E4BE" />
          {[[724, 22], [752, 30], [740, 46], [764, 18]].map(([dx, dy], j) => <circle key={j} cx={dx} cy={y + dy} r={4} fill="#D9BC82" />)}
          <path d={`M712 ${y + 66} L776 ${y + 66}`} stroke="#D4B577" strokeWidth={lw * 1.4} strokeLinecap="round" {...NS} />
          <rect x={706} y={y + 90} width={76} height={18} rx={8} fill="#B07A6C" />
        </g>
      );
    })}
    {/* 粘膜の帯（空洞のふちを少し濃く） */}
    {CAVS.map((d, i) => <path key={i} d={d} fill="none" stroke="#B8585E" strokeWidth={lw * 7} strokeLinejoin="round" {...NS} />)}
    {CAVS.map((d, i) => <path key={i} d={d} fill="none" stroke={K.ink} strokeWidth={lw * 1.6} strokeLinejoin="round" {...NS} />)}
    {CAVS.map((d, i) => <path key={i} d={d} fill={K.cavity} />)}
    <g clipPath="url(#cav3)">
      {CAVS.map((d, i) => <path key={i} d={d} fill="none" stroke="#E6C3B3" strokeWidth={40} strokeLinejoin="round" />)}
      {[1110, 1180, 1250, 1320, 1390, 1460, 1530, 1600, 1670, 1740].map((y) => <path key={y} d={`M474 ${y} Q513 ${y + 22} 552 ${y}`} fill="none" stroke="#DDBBA9" strokeWidth={9} strokeLinecap="round" />)}
      {[615, 633, 651].map((x) => <path key={x} d={`M${x} 1100 C${x - 8} 1300 ${x + 8} 1500 ${x} 1900`} fill="none" stroke="#E6CBBB" strokeWidth={6} strokeLinecap="round" />)}
    </g>
    {inner && <g clipPath="url(#cav3)">{inner}</g>}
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
type Pose = "normal" | "panic" | "wave" | "choke" | "point" | "down" | "lift" | "pray" | "eat" | "hit" | "hold" | "phone";
type FaceT = "smile" | "panic" | "worry" | "surprise" | "strain" | "angry";
export const Chibi: React.FC<{
  x: number; y: number; s?: number; hair: Hair; hairColor: string; shirt: string; pants?: string; face: FaceT; pose?: Pose; t?: number;
  cap?: "station" | "none"; apron?: string; old?: boolean; flag?: boolean; flip?: boolean; talk?: boolean; look?: number; lookY?: number; sweat?: boolean; back?: boolean; pale?: boolean; chop?: boolean | "empty";
}> = ({ x, y, s = 1, hair, hairColor, shirt, pants = "#3A3F55", face: face0, pose = "normal", t = 0, cap = "none", apron, old, flag, flip, talk, look = 0, lookY = 0, sweat, back, pale, chop }) => {
  const face: FaceT = face0;
  const mo = !!talk && Math.floor(t / 4) % 2 === 0;
  const L = K.ink;
  const w = Math.sin(t * 0.7) * 10;
  // 腕
  const arm = (d: number) => {
    if (pose === "panic") return `M${d * 52} -10 Q${d * 100} ${-50 + d * w} ${d * 92} ${-110 + d * w}`;
    if (pose === "wave") return d > 0 ? `M52 -10 Q100 ${-50 + w} 92 ${-110 + w}` : `M-52 -10 Q-80 30 -70 70`;
    if (pose === "point") return d > 0 ? `M52 -10 Q110 -20 150 -40` : `M-52 -10 Q-80 30 -70 70`;
    if (pose === "lift") return `M${d * 52} -10 Q${d * 90} 0 ${d * 84} 14`;
    if (pose === "pray") return `M${d * 52} -10 Q${d * 50} 30 ${d * 12} 6`;
    if (pose === "down") return d > 0 ? `M52 -10 Q120 10 150 72` : `M-52 -10 Q-80 30 -70 70`;
    if (pose === "choke") return `M${d * 52} -10 Q${d * 96} -24 ${d * 50} -42`;
    if (pose === "eat") return d > 0 ? `M52 -10 Q110 -20 96 -60` : `M-52 -10 Q-80 30 -70 70`;
    if (pose === "hit") return d > 0 ? `M52 -10 Q120 -60 100 -130` : `M-52 -10 Q-110 0 -150 10`;
    if (pose === "hold") return d > 0 ? `M52 -10 Q90 20 70 60` : `M-52 -10 Q-110 0 -150 10`;
    if (pose === "phone") return d > 0 ? `M52 -10 Q130 -40 104 -118` : `M-52 -10 Q-80 30 -70 70`;
    return `M${d * 52} -10 Q${d * 80} 30 ${d * 70} 70`;
  };
  const hand = (d: number) => {
    if (pose === "panic") return [d * 92, -112 + d * w];
    if (pose === "wave") return d > 0 ? [92, -112 + w] : [-70, 72];
    if (pose === "point") return d > 0 ? [152, -42] : [-70, 72];
    if (pose === "lift") return [d * 84, 16];
    if (pose === "pray") return [d * 12, 4];
    if (pose === "down") return d > 0 ? [152, 76] : [-70, 72];
    if (pose === "choke") return [d * 46, -42];
    if (pose === "eat") return d > 0 ? [96, -62] : [-70, 72];
    if (pose === "hit") return d > 0 ? [100, -132] : [-152, 10];
    if (pose === "hold") return d > 0 ? [70, 62] : [-152, 10];
    if (pose === "phone") return d > 0 ? [104, -120] : [-70, 72];
    return [d * 70, 72];
  };
  const eyeR = face === "surprise" || face === "panic" || face === "strain" || face === "angry" ? 1.2 : 1;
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
      {pose === "choke" && [-1, 1].map((d) => (
        <g key={"c" + d}>
          <path d={`M${d * 56} 10 Q${d * 100} -20 ${d * 50} -42`} fill="none" stroke={L} strokeWidth={34} strokeLinecap="round" />
          <path d={`M${d * 56} 10 Q${d * 100} -20 ${d * 50} -42`} fill="none" stroke={shirt} strokeWidth={18} strokeLinecap="round" />
        </g>
      ))}
      {apron && <path d="M-40 -10 L40 -10 L46 88 L-46 88 Z" fill={apron} stroke={L} strokeWidth={8} strokeLinejoin="round" />}
      {/* 頭 */}
      <ellipse cx={0} cy={-140} rx={112} ry={104} fill={pale ? "#DCE3EF" : K.skin} stroke={L} strokeWidth={10} />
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
      {!back && (<>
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
              <circle cx={d * -2 + look * 7} cy={(face === "worry" ? 4 : 2) + lookY * 8} r={face === "surprise" || face === "panic" ? 7 : 10} fill={L} />
              <circle cx={d * -2 - 3 + look * 7} cy={-3 + lookY * 8} r={3} fill="#fff" />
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
      {!mo && face === "smile" && <path d="M-20 -84 Q0 -64 20 -84 Z" fill="#B23A48" stroke={L} strokeWidth={6} strokeLinejoin="round" />}
      {face === "angry" && [-1, 1].map((d) => <path key={"a" + d} d={`M${d * 14} -158 L${d * 66} -176`} stroke={L} strokeWidth={11} strokeLinecap="round" />)}
      {!mo && face === "angry" && <path d="M-22 -70 Q0 -96 22 -70 Z" fill="#B23A48" stroke={L} strokeWidth={6} strokeLinejoin="round" />}
      {sweat && <path d="M96 -200 C80 -170 84 -150 100 -150 C116 -150 118 -172 96 -200 Z" fill="#9FD3F5" stroke={L} strokeWidth={6} />}
      {!mo && face === "panic" && <ellipse cx={0} cy={-76} rx={16} ry={20} fill="#B23A48" stroke={L} strokeWidth={6} />}
      {!mo && face === "surprise" && <ellipse cx={0} cy={-80} rx={12} ry={14} fill="#B23A48" stroke={L} strokeWidth={6} />}
      {!mo && face === "worry" && <path d="M-16 -78 Q0 -90 16 -78" fill="none" stroke={L} strokeWidth={7} strokeLinecap="round" />}
      {!mo && face === "strain" && <path d="M-20 -76 L-10 -84 L0 -76 L10 -84 L20 -76" fill="none" stroke={L} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
      {mo && <ellipse cx={0} cy={-78} rx={15} ry={19} fill="#B23A48" stroke={L} strokeWidth={6} />}
      </>)}
      {/* 青ざめ線 */}
      {!back && (face === "strain" || pale) && [-30, -10, 10, 30].map((xx) => <line key={xx} x1={xx} y1={-226} x2={xx} y2={-186} stroke="#3F5FAF" strokeWidth={7} strokeLinecap="round" />)}
      {/* 手 */}
      {[-1, 1].map((d) => {
        const [hx, hy] = hand(d);
        return <circle key={d} cx={hx} cy={hy} r={pose === "choke" ? 26 : 18} fill={K.skin} stroke={L} strokeWidth={8} />;
      })}
      {pose === "phone" && <rect x={96} y={-210} width={46} height={84} rx={10} fill="#2D3340" stroke={L} strokeWidth={7} transform="rotate(12 119 -168)" />}
      {chop && (
        <g transform={`translate(${hand(1)[0]},${hand(1)[1]})`}>
          <line x1={-6} y1={0} x2={50} y2={-120} stroke="#8B5A2B" strokeWidth={9} strokeLinecap="round" />
          <line x1={6} y1={4} x2={70} y2={-116} stroke="#8B5A2B" strokeWidth={9} strokeLinecap="round" />
          {chop !== "empty" && <>
          {/* 大きいもち（丸く厚い・焼き目・下にのびる） */}
          <path d="M10 -100 C0 -60 20 -20 14 24" fill="none" stroke={L} strokeWidth={20} strokeLinecap="round" />
          <path d="M10 -100 C0 -60 20 -20 14 24" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={14} cy={-150} rx={64} ry={56} fill="#fff" stroke={L} strokeWidth={8} />
          <path d="M-20 -178 C0 -192 30 -192 48 -180" fill="none" stroke="#C98A3C" strokeWidth={9} strokeLinecap="round" />
          <ellipse cx={-10} cy={-150} rx={14} ry={8} fill="#E8D9C0" /></>}
        </g>
      )}
      {flag && (
        <g transform={`translate(${hand(1)[0]},${hand(1)[1]})`}>
          <line x1={0} y1={10} x2={0} y2={-170} stroke={L} strokeWidth={10} strokeLinecap="round" />
          <path d="M0 -170 L130 -136 L0 -96 Z" fill="#E8323C" stroke={L} strokeWidth={7} strokeLinejoin="round" />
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
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", fontFamily: "KBlack", lineHeight: 1.1 }}>
    <div style={{ background: K.navy, padding: "130px 20px 26px", borderBottom: `8px solid ${K.ink}` }}>
      <span style={{ fontSize: 96, color: "#FFE48A" }}>おもちが喉に</span>
      <br />
      <span style={{ fontSize: 96, color: "#fff" }}>つまったら…</span>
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

// ===== 5秒の試作（動き＋声） =====
const C2 = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const LINES = [
  { id: "l1", at: 4, end: 48, text: "あ、おもちが来たぞ！", who: "tg" },
  { id: "l2", at: 50, end: 66, text: "…でっか！", who: "tg" },
  { id: "l3", at: 98, end: 133, text: "ちょ、待って！", who: "ep" },
  { id: "l4", at: 137, end: 172, text: "入口がふさがった！", who: "ep" },
  { id: "l5", at: 176, end: 218, text: "よくかまずに\n通したでしょ！", who: "ep" },
  { id: "l6", at: 222, end: 258, text: "ご、ごめーん！", who: "tg" },
];
const SFX = [
  { f: "impact-medium-soft", at: 10, v: 0.8 },
  { f: "pop-large-out", at: 68, v: 0.55 },
  { f: "impact-deep-soft", at: 92, v: 0.8 },
];
export const Caption: React.FC<{ text: string; k: number; top?: number }> = ({ text, k, top = 330 }) => {
  const longest = Math.max(...text.split("\n").map((t) => t.length));
  const size = Math.min(120, Math.floor(1000 / longest));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: "KBlack", fontSize: size, lineHeight: 1.15, color: "#fff", transform: `scale(${0.8 + 0.2 * k})`, WebkitTextStroke: `22px ${K.ink}`, paintOrder: "stroke fill" as any, whiteSpace: "pre" }}>{text}</div>
  );
};
// もちの通り道（口 → 舌の奥 → のど → 空気の道の入口にはまる）
const MP = { f: [68, 74, 82, 88, 92], x: [330, 520, 628, 600, 514], y: [770, 800, 880, 1000, 1080], s: [0.22, 0.24, 0.26, 0.28, 0.3] };
export const K3P_TOTAL = 262;
// full=true：本編用。「…で、でっか！」を長くするため、カット1を EXT フレームのばす。声は km/ の本番の声
export const K3_EXT = 22;
const KM_A = ["a01", "a02", "a03", "a04", "a05", "a06"];
export const K3Proto: React.FC<{ full?: boolean; gains?: number[] }> = ({ full, gains }) => {
  useKFonts();
  const F = useCurrentFrame();
  const ext = full ? K3_EXT : 0;
  const f = F < 66 ? F : F < 66 + ext ? 65 : F - ext;
  const LN = LINES.map((l, i) => full ? { ...l, at: l.at >= 66 ? l.at + ext : l.at, end: i === 1 ? 86 : l.end >= 66 ? l.end + ext : l.end, text: i === 1 ? "…で、でっか！" : l.text } : l);
  const line = LN.find((l) => F >= l.at && F < l.end);
  const talk = (who: string) => line?.who === who;
  const k = line ? interpolate(F, [line.at, line.at + 4], [0, 1], C2) : 0;
  let mx = 330, my = 770, ms = 0.22;
  if (f < 10) mx = interpolate(f, [0, 10], [150, 330], { ...C2, easing: Easing.out(Easing.quad) });
  if (f >= 68) { mx = interpolate(f, MP.f, MP.x, C2); my = interpolate(f, MP.f, MP.y, C2); ms = interpolate(f, MP.f, MP.s, C2); }
  const sqBase = f >= 92 ? Math.max(0, Math.sin((f - 92) * 0.6) * Math.exp(-(f - 92) * 0.15)) * 1.5 : f >= 10 && f < 30 ? Math.max(0, Math.sin((f - 10) * 0.6) * Math.exp(-(f - 10) * 0.2)) : 0;
  const squeeze = f >= 78 && f < 90 ? -1.6 : 0; // のどを通るとき細くなる
  const sq = sqBase + squeeze;
  const shake = (f >= 92 && f < 102) || (f >= 10 && f < 16) ? Math.sin(f * 3) * 9 : 0;
  // カット：口 → 口の寄り → 引き(場所) → のどを落ちる → のど → 入口の大寄り → 舌の係の顔
  const cut = f < 40 ? 0 : f < 66 ? 1 : f < 78 ? 2 : f < 94 ? 3 : f < 135 ? 4 : f < 174 ? 5 : f < 220 ? 6 : 7;
  const shot = [
    cam3(380, 800, 2.4, 1150),
    cam3(400, 780, 3.6, 1150),
    cam3(520, 900, 1.35, 1080),
    cam3(600, 900, 2.6, 1100),
    cam3(550, 1000, 3.6, 1150),
    cam3(495, 1040, 5.0, 1150),
    cam3(565, 935, 4.6, 1150),
    cam3(640, 880, 6.0, 1100),
  ][cut];
  // 舌の係：最初は舌の上から、後半は舌の奥から顔を出す（下半身は舌の中）
  const tg = cut < 2
    ? <Chibi x={470} y={792} s={0.22} flip hair="spiky" hairColor={K.ink} shirt="#F2B33D" apron="#fff" face={cut === 0 ? "smile" : "surprise"} pose={cut === 0 ? "wave" : "panic"} t={F} talk={talk("tg")} look={cut === 0 ? 0 : 1} />
    : <g transform="rotate(40 585 905)"><Chibi x={585} y={880} s={0.24} flip hair="spiky" hairColor={K.ink} shirt="#F2B33D" apron="#fff" face={cut === 7 ? "strain" : cut === 6 ? "surprise" : "worry"} pose={cut === 7 ? "pray" : "normal"} t={F} talk={talk("tg")} look={cut === 6 ? 0.1 : 1} lookY={cut === 6 ? 1 : 0} sweat={cut >= 6} /></g>;
  // 喉頭蓋の係：ふた（喉頭蓋）のすぐ横、空気の道の入口から顔を出す
  const ep = <Chibi x={525} y={1040} s={0.2} flip={cut !== 6} hair="short" hairColor="#6B4128" shirt={K.navy} pants={K.navy} face={cut === 5 ? "strain" : cut === 6 ? "angry" : "panic"} pose={cut === 5 ? "lift" : cut === 6 ? "point" : "panic"} cap="station" flag={cut === 4} t={F} talk={talk("ep")} look={cut === 6 ? 1 : -1} lookY={cut === 6 ? -0.8 : 0} />;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", transform: `translateX(${shake}px)` }}>
        <g transform={shot}>
          <Head3 inner={<>{cut >= 4 && cut !== 7 && ep}{cut !== 5 && tg}</>} />
          <Mochi3 x={mx} y={my} s={ms} sq={sq} />
          <Epi3 />
        </g>
      </svg>
      {f < 38 && <Title3 />}
      {line && <Caption text={line.text} k={k} top={f < 38 ? 440 : 330} />}
      {f >= 68 && f < 92 && (
        <svg width={1080} height={1920} style={{ position: "absolute" }} viewBox="0 0 1080 1920">
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.3;
            const cx = 760, cy = 620;
            return <path key={i} d={`M${cx + Math.cos(a) * 230} ${cy + Math.sin(a) * 130} L${cx + Math.cos(a) * 330} ${cy + Math.sin(a) * 190}`} stroke="#FFD23F" strokeWidth={18} strokeLinecap="round" />;
          })}
        </svg>
      )}
      {f >= 68 && f < 92 && (
        <div style={{ position: "absolute", left: 560, top: 540, fontFamily: "KBlack", fontSize: 130, color: "#fff", transform: "rotate(-8deg)", WebkitTextStroke: `16px ${K.ink}`, paintOrder: "stroke fill" as any }}>ゴクン</div>
      )}
      {cut === 0 && f >= 14 && <Label x={300} y={1240} text="舌の係" size={52} />}
      {cut === 4 && <Label x={300} y={1340} text="喉頭蓋の係" sub="こうとうがい" size={46} />}
      {cut === 5 && <Label x={570} y={1720} text="空気の道" size={56} />}
      {LN.map((l, i) => <Sequence key={l.id} from={l.at}><Audio src={staticFile(full ? `km/${KM_A[i]}.wav` : `k3p/${l.id}.wav`)} volume={full ? (gains ? gains[i] : 1) : l.id === "l5" ? 1.6 : 1} /></Sequence>)}
      {SFX.map((x, i) => <Sequence key={i} from={x.at >= 66 ? x.at + ext : x.at}><Audio src={staticFile(`k3p/${x.f}.wav`)} volume={full ? x.v * 2 : x.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
