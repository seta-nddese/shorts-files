import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { useKFonts } from "./Karada";
import { K, Chibi, Caption, Label, Head3, Epi3, Mochi3, cam3, K3Proto, K3P_TOTAL, K3_EXT } from "./K3";
import { Room, Kotatsu, Neko, Cam, Maru, GrampaSide, HahaSide, Arm, SKIN, GRAMPA, MAGO, HAHA } from "./KSoto";
import { KM_META } from "./kmMeta";

const L = K.ink;
const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type Ctx = { lf: number; F: number; tk: boolean; d: number };
type Shot = (c: Ctx) => React.ReactNode;

// ===== 体の中 =====
const TGX = { hair: "spiky" as const, hairColor: K.ink, shirt: "#F2B33D", apron: "#fff" };
const EPX = { hair: "short" as const, hairColor: "#6B4128", shirt: K.navy, pants: K.navy, cap: "station" as const };
const LUNG = { hair: "short" as const, hairColor: "#2B4C7E", shirt: "#5DB0E8", pants: "#2B4C7E" };
const EPC = cam3(495, 1040, 5.0, 1150);
const BAN = cam3(565, 935, 4.6, 1150);
const TGC = cam3(640, 880, 6.0, 1100);
const WIDE = cam3(520, 900, 1.35, 1080);
type CP = { face?: any; pose?: any; look?: number; lookY?: number; sweat?: boolean; flip?: boolean; tk?: boolean };
const Inner: React.FC<{ cam: string; t: number; tg?: CP; ep?: CP; mochi?: { x: number; y: number; s?: number; sq?: number } | null; shake?: number }> = ({ cam, t, tg, ep, mochi = { x: 514, y: 1080 }, shake = 0 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", transform: `translateX(${shake}px)` }}>
    <g transform={cam}>
      <Head3 inner={<>
        {ep && <Chibi x={525} y={1040} s={0.2} flip={ep.flip ?? true} {...EPX} face={ep.face ?? "panic"} pose={ep.pose ?? "panic"} t={t} talk={ep.tk} look={ep.look ?? -1} lookY={ep.lookY ?? 0} sweat={ep.sweat} />}
        {tg && <g transform="rotate(40 585 905)"><Chibi x={585} y={880} s={0.24} flip={tg.flip ?? true} {...TGX} face={tg.face ?? "worry"} pose={tg.pose ?? "normal"} t={t} talk={tg.tk} look={tg.look ?? 1} lookY={tg.lookY ?? 0} sweat={tg.sweat} /></g>}
      </>} />
      {mochi && <Mochi3 x={mochi.x} y={mochi.y} s={mochi.s ?? 0.3} sq={mochi.sq ?? 0} />}
      <Epi3 />
    </g>
  </svg>
);
const hitShake = (lf: number, hits: number[]) => {
  const h = hits.filter((x) => lf >= x && lf < x + 8);
  return h.length ? Math.sin((lf - h[0]) * 3) * 12 : 0;
};

// 肺の断面（肺の係）
const Lungs: React.FC<{ t: number; inf: number; face: any; pose?: any; tk: boolean; sweat?: boolean; air?: boolean }> = ({ t, inf, face, pose = "normal", tk, sweat, air }) => {
  const lung = (side: number) => {
    const cx = 540 + side * 250, cy = 1200;
    return (
      <g transform={`translate(${cx},${cy}) scale(${inf * (side > 0 ? -1 : 1)},${inf})`}>
        <path d="M60 -440 C-40 -440 -200 -300 -210 -40 C-220 200 -150 330 -20 330 C60 330 110 300 120 240 C130 100 120 -200 110 -380 C108 -420 90 -440 60 -440 Z" fill="#E98F95" stroke={L} strokeWidth={10} strokeLinejoin="round" />
        {[[-90, -150], [-40, 60], [-120, 160], [20, -260], [40, 180]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="#F3B5B8" />)}
        <path d="M100 -360 C60 -260 30 -160 -20 -80 M40 -200 C-20 -150 -60 -90 -90 -40 M0 -40 C-10 40 0 120 -40 200" fill="none" stroke="#C96A72" strokeWidth={9} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <rect width={1080} height={1920} fill="#F2C9B8" />
      {/* 背骨とろっ骨 */}
      {Array.from({ length: 12 }).map((_, i) => <rect key={"v" + i} x={500} y={700 + i * 82} width={80} height={70} rx={14} fill="#EFD9A8" stroke={L} strokeWidth={6} />)}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={"r" + i}>
          <path d={`M500 ${730 + i * 90} C380 ${690 + i * 90} 120 ${720 + i * 95} 70 ${860 + i * 100}`} fill="none" stroke="#EFD9A8" strokeWidth={26} strokeLinecap="round" />
          <path d={`M580 ${730 + i * 90} C700 ${690 + i * 90} 960 ${720 + i * 95} 1010 ${860 + i * 100}`} fill="none" stroke="#EFD9A8" strokeWidth={26} strokeLinecap="round" />
        </g>
      ))}
      {/* 横隔膜（下） */}
      <path d="M0 1640 C200 1520 400 1500 540 1560 C680 1500 880 1520 1080 1640 L1080 1920 L0 1920 Z" fill="#D9837E" stroke={L} strokeWidth={10} />
      {lung(-1)}{lung(1)}
      {/* 気管 */}
      <path d="M490 0 L490 700 C470 740 420 760 380 790 M590 0 L590 700 C610 740 660 760 700 790" fill="none" stroke={L} strokeWidth={10} />
      <path d="M496 0 L584 0 L584 700 C600 740 650 760 694 786 L640 830 C600 800 560 770 540 760 C520 770 480 800 440 830 L386 786 C430 760 480 740 496 700 Z" fill="#F7EEE3" />
      {[100, 180, 260, 340, 420, 500, 580, 660].map((y) => <line key={y} x1={496} y1={y} x2={584} y2={y} stroke="#DDBBA9" strokeWidth={9} />)}
      {/* 入口のもち（上でふさいでいる） */}
      <path d="M470 60 C460 -20 620 -20 610 60 C606 110 474 110 470 60 Z" fill="#fff" stroke={L} strokeWidth={8} />
      {air && [0, 1, 2].map((i) => {
        const y = ((t * 14 + i * 160) % 520) + 140;
        return <path key={i} d={`M540 ${y} l0 60 m-26 -26 l26 26 l26 -26`} fill="none" stroke="#3E9BE0" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />;
      })}
      <Chibi x={540} y={1530} s={1.1} {...LUNG} face={face} pose={pose} t={t} talk={tk} sweat={sweat} />
    </svg>
  );
};

// ===== 外（家） =====
const Soto: React.FC<{ cx: number; cy: number; z: number; sepia?: boolean; amb?: number; kot?: any; noKot?: boolean; children?: React.ReactNode; front?: React.ReactNode }> = ({ cx, cy, z, sepia, amb, kot, noKot, children, front }) => (
  <AbsoluteFill style={{ filter: sepia ? "sepia(0.55) saturate(0.9)" : undefined }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <Cam cx={cx} cy={cy} z={z}>
        <Room amb={amb} />
        {children}
        {!noKot && <Kotatsu teaX={470} plateX={640} {...kot} />}
        {front}
      </Cam>
    </svg>
  </AbsoluteFill>
);
const Ago: React.FC = () => <div style={{ position: "absolute", left: 40, top: 70, background: "#fff", border: `6px solid ${L}`, borderRadius: 12, padding: "2px 18px", fontFamily: "KBlack", fontSize: 54, color: L }}>少し前</div>;
const Gochi: React.FC<{ t: number; tk?: boolean; face?: any; pose?: any; chop?: any; pale?: boolean; sweat?: boolean; rot?: number }> = ({ t, tk, face = "smile", pose = "normal", chop, pale, sweat, rot = 0 }) => (
  <g transform={`rotate(${rot} 640 1120)`}><Chibi x={640} y={990} s={0.95} {...GRAMPA} face={face} pose={pose} chop={chop} t={t} talk={tk} pale={pale} sweat={sweat} /></g>
);
const Mago: React.FC<{ t: number; tk?: boolean; face?: any; pose?: any; x?: number; look?: number }> = ({ t, tk, face = "worry", pose = "normal", x = 330, look = 1 }) => (
  <Chibi x={x} y={1040} s={0.8} {...MAGO} face={face} pose={pose} t={t} talk={tk} look={look} />
);

// 背中をたたく（横から）。phase: ready=手をふりかぶる / hit=たたく / cough=せきでもちが出る
const Side: React.FC<{ lf: number; phase: "ready" | "hit" | "cough"; hits?: number[] }> = ({ lf, phase, hits = [] }) => {
  // いちばん近い過去のたたき：当たって4フレーム → 5フレームでふり上げにもどる
  const past = hits.filter((x) => lf >= x);
  const dt = past.length ? lf - past[past.length - 1] : 99;
  const on = phase === "hit" && dt < 4;
  const pre = hits.length && lf < hits[0] ? interpolate(lf, [hits[0] - 4, hits[0]], [1, 0], CL) : 1;
  const back = phase === "hit" ? (on ? 0 : past.length ? Math.min(1, (dt - 4) / 5) : pre) : phase === "ready" ? 1 : 0.6;
  // 手は背中の外向き(0.94,-0.342)へはなれ、上にふり上がる
  const hx = 488 + back * 80, hy = 1222 - back * 90;
  const mt = interpolate(lf, [0, 18], [0, 1], CL);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <Cam cx={540} cy={900} z={1.3}><Room /></Cam>
      <rect x={0} y={1420} width={1080} height={500} fill="#D9CB8E" />
      <line x1={0} y1={1420} x2={1080} y2={1420} stroke={L} strokeWidth={6} />
      {/* 胸を支える腕：おじいちゃんの向こう側を通って、胸の前に手が出る */}
      <Arm d="M520 1250 C440 1254 340 1262 262 1266" c="#E9A0A8" />
      <g transform={`translate(430,1500) scale(1.2) rotate(${phase === "cough" ? -26 : -20})`}><GrampaSide /></g>
      <g transform="translate(710,1500) scale(1.2)"><HahaSide /></g>
      <path d="M300 1272 L270 1268" stroke={L} strokeWidth={46} strokeLinecap="round" />
      <path d="M300 1272 L270 1268" stroke="#E9A0A8" strokeWidth={28} strokeLinecap="round" />
      {/* 胸を支える腕：おじいちゃんの胸の下にまわす */}
      {/* 手のひらを胸に当てる */}
      <g transform="translate(236,1262) rotate(-110)">
        <path d="M-30 6 C-36 -40 -30 -96 -8 -104 C16 -108 30 -94 30 -50 L34 6 C24 26 -20 26 -30 6 Z" fill={SKIN} stroke={L} strokeWidth={8} strokeLinejoin="round" />
      </g>
      <Arm d={`M660 1150 C620 1110 ${hx + 60} ${hy - 40} ${hx + 34} ${hy - 6}`} c="#E9A0A8" />
      <g transform={`translate(${hx},${hy}) rotate(${-20 - back * 25}) scale(1.35)`}>
        <path d="M-30 6 C-36 -50 -30 -120 -8 -130 C16 -134 30 -118 30 -60 L34 6 C24 26 -20 26 -30 6 Z" fill={SKIN} stroke={L} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-14 -112 L-14 -76 M2 -118 L2 -76 M18 -112 L18 -76" stroke={L} strokeWidth={5} strokeLinecap="round" />
      </g>
      {on && [[420, 1150, 370, 1120], [450, 1110, 425, 1060], [490, 1095, 492, 1040]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#E8323C" strokeWidth={10} strokeLinecap="round" />)}
      {phase !== "cough" && <Maru x={478} y={1215} r={72} />}
      {on && <text x={330} y={830} fontFamily="KBlack" fontSize={130} fill="#fff" stroke={L} strokeWidth={14} paintOrder="stroke" transform="rotate(-8 330 830)">ドン！</text>}
      {phase === "cough" && (
        <g>
          <path d={`M${135 - mt * 150} ${1150 - mt * 260} C${125 - mt * 150} ${1080 - mt * 260} ${225 - mt * 150} ${1080 - mt * 260} ${215 - mt * 150} ${1150 - mt * 260} C${210 - mt * 150} ${1190 - mt * 260} ${140 - mt * 150} ${1190 - mt * 260} ${135 - mt * 150} ${1150 - mt * 260} Z`} fill="#fff" stroke={L} strokeWidth={9} />
          <text x={260} y={820} fontFamily="KBlack" fontSize={120} fill="#fff" stroke={L} strokeWidth={14} paintOrder="stroke" transform="rotate(-10 260 820)">ゲホッ！</text>
        </g>
      )}
    </svg>
  );
};

// ===== 図の札 =====
const Card: React.FC<{ k: number; children: React.ReactNode; bg?: string }> = ({ k, children, bg = "#FFF7EA" }) => (
  <AbsoluteFill style={{ background: bg }}>
    <AbsoluteFill style={{ transform: `scale(${0.85 + 0.15 * k})`, opacity: k }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);
const HandCard: React.FC<{ k: number }> = ({ k }) => (
  <Card k={k}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <g transform="translate(540,1180)">
        {[-150, -60, 30, 115].map((x, i) => <rect key={i} x={x - 40} y={[-560, -620, -600, -520][i]} width={84} height={380} rx={42} fill={SKIN} stroke={L} strokeWidth={12} />)}
        <rect x={-300} y={-260} width={84} height={300} rx={42} fill={SKIN} stroke={L} strokeWidth={12} transform="rotate(-40 -258 -110)" />
        <path d="M-200 -260 L170 -260 C190 -100 190 120 120 220 C60 280 -100 290 -170 220 C-230 140 -230 -100 -200 -260 Z" fill={SKIN} stroke={L} strokeWidth={12} strokeLinejoin="round" />
        <path d="M-150 -170 L140 -170" stroke="#E3A98A" strokeWidth={10} strokeLinecap="round" />
        <circle cx={-20} cy={150} r={110} fill="#E8323C" opacity={0.2} />
        <circle cx={-20} cy={150} r={110} fill="none" stroke="#E8323C" strokeWidth={16} />
      </g>
    </svg>
    <Label x={540} y={1560} text="手のひらの付け根" size={84} />
  </Card>
);
const BackCard: React.FC<{ k: number }> = ({ k }) => (
  <Card k={k}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <path d="M160 1700 C150 1200 260 980 540 960 C820 980 930 1200 920 1700 Z" fill="#7A5A44" stroke={L} strokeWidth={14} strokeLinejoin="round" />
      <circle cx={540} cy={760} r={210} fill={SKIN} stroke={L} strokeWidth={14} />
      <path d="M330 740 C300 700 310 640 340 620 M750 740 C780 700 770 640 740 620" fill="none" stroke={L} strokeWidth={10} />
      <path d="M340 760 C320 680 330 610 360 590 C380 650 370 700 360 790 Z M740 760 C760 680 750 610 720 590 C700 650 710 700 720 790 Z" fill="#E9E9E9" stroke={L} strokeWidth={9} />
      {/* 肩甲骨 */}
      <path d="M300 1110 L470 1080 L430 1360 Z" fill="none" stroke="#C9A98E" strokeWidth={14} strokeLinejoin="round" />
      <path d="M780 1110 L610 1080 L650 1360 Z" fill="none" stroke="#C9A98E" strokeWidth={14} strokeLinejoin="round" />
      <line x1={540} y1={1000} x2={540} y2={1650} stroke="#6A4C38" strokeWidth={8} strokeDasharray="22 18" />
      <circle cx={540} cy={1200} r={110} fill="#E8323C" opacity={0.2} />
      <circle cx={540} cy={1200} r={110} fill="none" stroke="#E8323C" strokeWidth={16} />
    </svg>
    <Label x={540} y={1460} text="肩甲骨のあいだ" size={76} />
  </Card>
);
const NumCard: React.FC<{ k: number }> = ({ k }) => (
  <Card k={k} bg={K.navy}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: "KBlack", color: "#fff", lineHeight: 1.2 }}>
      <div style={{ fontSize: 62 }}>もち・団子などで</div>
      <div style={{ fontSize: 80 }}>5年間で</div>
      <div style={{ fontSize: 250, color: "#FFE48A", lineHeight: 1.05 }}>338<span style={{ fontSize: 120 }}>人</span></div>
      <div style={{ fontSize: 76 }}>が救急搬送</div>
      <div style={{ marginTop: 40, fontSize: 70, background: "#E8323C", display: "inline-block", padding: "6px 30px", borderRadius: 16 }}>65歳以上が約9割</div>
      <div style={{ marginTop: 40, fontSize: 40, color: "#D5DCEB" }}>東京消防庁管内・2020〜2024年</div>
    </div>
  </Card>
);
const TokyoCard: React.FC<{ k: number }> = ({ k }) => (
  <Card k={k}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      {/* 救急車 */}
      <g transform="translate(540,1080)">
        <rect x={-300} y={-140} width={600} height={280} rx={40} fill="#fff" stroke={L} strokeWidth={14} />
        <rect x={-300} y={-10} width={600} height={44} fill="#E8323C" />
        <rect x={120} y={-110} width={150} height={100} rx={14} fill="#BFD9EE" stroke={L} strokeWidth={10} />
        <rect x={-50} y={-200} width={100} height={60} rx={14} fill="#FF3B3B" stroke={L} strokeWidth={10} />
        <path d="M-150 -90 L-150 -20 M-185 -55 L-115 -55" stroke="#E8323C" strokeWidth={22} strokeLinecap="round" />
        <circle cx={-170} cy={150} r={58} fill="#333" stroke={L} strokeWidth={10} />
        <circle cx={170} cy={150} r={58} fill="#333" stroke={L} strokeWidth={10} />
      </g>
    </svg>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}><Chibi x={880} y={1720} s={0.6} {...EPX} face="worry" pose="point" flip t={0} /></svg>
    <Label x={470} y={1440} text="東京消防庁の管内" sub="（東京都の大部分）" size={70} />
  </Card>
);
const TeaCard: React.FC<{ k: number }> = ({ k }) => (
  <Card k={k}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <g transform="translate(330,1100) scale(3.2)">
        <path d="M-40 -40 L40 -40 L32 40 L-32 40 Z" fill="#6FA57A" stroke={L} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={0} cy={-40} rx={40} ry={10} fill="#C9E0B0" stroke={L} strokeWidth={3} />
        <path d="M-10 -56 C-20 -76 0 -86 -8 -106 M12 -56 C2 -76 22 -86 14 -106" fill="none" stroke="#9AA" strokeWidth={4} strokeLinecap="round" />
      </g>
      <g transform="translate(760,1120) scale(3)">
        <path d="M-62 -30 C-60 30 60 30 62 -30 Z" fill="#A8322D" stroke={L} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={0} cy={-30} rx={62} ry={14} fill="#F3E2B8" stroke={L} strokeWidth={3} />
        <path d="M-10 -50 C-20 -70 0 -80 -8 -100 M14 -50 C4 -70 24 -80 16 -100" fill="none" stroke="#9AA" strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}><Chibi x={540} y={1720} s={0.6} {...LUNG} face="smile" pose="wave" t={0} /></svg>
    <Label x={540} y={1400} text="食べる前に、のどをしめらせる" size={62} />
  </Card>
);
const pop = (lf: number) => interpolate(lf, [0, 6], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
const at = (lf: number, x: number, k = 0) => interpolate(lf, [x, x + 6], [0, 1], CL) + k * 0;

// ===== セリフと絵 =====
type Line = { id: string; text: string; shots: Shot[]; split?: number[]; hold?: number; sfx?: { f: string; at: number; v: number }[] };
const LN: Line[] = [
  // 外：少し前（セピア）
  { id: "b01", text: "おもちは、\n大きいのが一番じゃ！", split: [0.5], sfx: [{ f: "whoosh-medium-soft", at: -4, v: 0.5 }], shots: [
    ({ F, tk }) => <><Soto cx={500} cy={1000} z={1.55} sepia kot={{ mochi: 2 }}><Mago t={F} /><Gochi t={F} tk={tk} pose="eat" chop /><Maru x={470} y={1150} r={78} /></Soto><Ago /></>,
    ({ F, tk }) => <><Soto cx={660} cy={880} z={2.6} sepia kot={{ mochi: 2 }}><Gochi t={F} tk={tk} pose="eat" chop /></Soto><Ago /></>,
  ] },
  { id: "b02", text: "おじいちゃん、\nお茶は？", shots: [
    ({ F, tk }) => <><Soto cx={420} cy={1000} z={2.0} sepia kot={{ mochi: 2 }}><Mago t={F} tk={tk} face="worry" /><Gochi t={F} pose="eat" chop /><Maru x={470} y={1150} r={78} /></Soto><Ago /></>,
  ] },
  { id: "b03", text: "あとじゃよ、あと！", split: [0.6], shots: [
    ({ F, tk }) => <><Soto cx={640} cy={920} z={2.2} sepia kot={{ mochi: 2 }}><Gochi t={F} tk={tk} pose="eat" chop /></Soto><Ago /></>,
    ({ F, lf }) => <><Soto cx={640} cy={900} z={2.6} sepia kot={{ mochi: 1 }}><Gochi t={F} face="smile" pose="eat" chop={lf < 5 ? true : "empty"} /></Soto><Ago /><Burst text="ぱくっ" lf={lf} x={40} y={1000} /></>,
  ] },
  // 中：肺
  { id: "b04", text: "空気が来ない！", shots: [({ F, tk }) => <><Lungs t={F} inf={0.92} face="panic" pose="panic" tk={tk} /><Label x={540} y={1800} text="肺の係" size={64} /></>] },
  // 外：今
  { id: "b06", text: "喉をつかんでる…\nつまったサインだ！", split: [0.45], sfx: [{ f: "impact-heavy-soft", at: 0, v: 0.6 }], shots: [
    ({ F, tk }) => <Soto cx={540} cy={980} z={1.85} kot={{ mochi: 1 }}><Mago t={F} tk={tk} face="surprise" pose="panic" x={360} /><Gochi t={F} face="strain" pose="choke" pale sweat /><Maru x={640} y={950} r={66} /><Neko x={720} y={1440} up /></Soto>,
    ({ F }) => <Soto cx={640} cy={900} z={2.9} kot={{ mochi: 1 }}><Gochi t={F} face="strain" pose="choke" pale sweat /><Maru x={640} y={950} r={66} /></Soto>,
  ] },
  { id: "b06b", text: "気づいて！早く！", shots: [({ F, tk }) => <Inner cam={EPC} t={F} ep={{ tk, face: "panic", pose: "panic", look: -1, lookY: -1, sweat: true }} />] },
  { id: "b07", text: "お母さん！", shots: [({ F, tk }) => <Soto cx={420} cy={960} z={2.1} kot={{ mochi: 1 }}><Mago t={F} tk={tk} face="panic" pose="wave" look={1} x={360} /><Gochi t={F} face="strain" pose="choke" pale /></Soto>] },
  { id: "b08", text: "119番して！", shots: [({ F, tk }) => <Soto cx={860} cy={960} z={2.0} noKot><Chibi x={880} y={1040} s={0.95} {...HAHA} face="angry" pose="point" flip t={F} talk={tk} look={-1} /></Soto>] },
  { id: "b09", text: "もちが、\nつまりました！", sfx: [{ f: "phone-keypad", at: -6, v: 0.5 }], shots: [({ F, tk }) => <Soto cx={360} cy={960} z={2.1} kot={{ mochi: 1 }}><Mago t={F} tk={tk} face="panic" pose="phone" x={360} look={0} /></Soto>] },
  { id: "b09b", text: "息が、もたない…！", shots: [({ F, tk }) => <Lungs t={F} inf={0.8} face="strain" pose="pray" tk={tk} sweat />] },
  { id: "b10", text: "せき、できる？", hold: 24, shots: [
    ({ F, tk, lf, d }) => <Soto cx={720} cy={980} z={1.7} kot={{ mochi: 1 }}><Gochi t={F} face="strain" pose="choke" pale sweat rot={lf > d ? Math.sin((lf - d) * 0.8) * 9 : 0} /><Chibi x={900} y={1000} s={0.95} {...HAHA} face="worry" pose="normal" flip t={F} talk={tk} look={-1} /></Soto>,
  ] },
  { id: "b11", text: "うっ…動かない！", shots: [({ F, tk, lf }) => <Inner cam={EPC} t={F} ep={{ tk, face: "strain", pose: "lift", flip: true }} mochi={{ x: 514, y: 1080, sq: Math.sin(lf * 0.8) * 0.3 }} />] },
  { id: "b12", text: "せきを出す\n空気もないよ！", shots: [({ F, tk }) => <Lungs t={F} inf={0.72} face="panic" pose="panic" tk={tk} sweat />] },
  // 背中をたたく
  { id: "c01", text: "背中、たたくよ！", shots: [({ lf }) => <Side lf={lf} phase="ready" />] },
  { id: "c02", text: "手のひらの、\n付け根で", shots: [({ lf }) => <HandCard k={pop(lf)} />], sfx: [{ f: "pop-medium-out", at: 0, v: 0.5 }] },
  { id: "c02b", text: "背中から！？", shots: [({ F, tk }) => <Inner cam={TGC} t={F} tg={{ tk, face: "surprise", look: -1, lookY: 0 }} />] },
  { id: "c03", text: "肩甲骨の、\nあいだを", shots: [({ lf }) => <BackCard k={pop(lf)} />], sfx: [{ f: "pop-medium-out", at: 0, v: 0.5 }] },
  { id: "c03b", text: "そこ、そこ！", shots: [({ F, tk }) => <Inner cam={TGC} t={F} tg={{ tk, face: "smile", pose: "point", look: -1 }} />] },
  { id: "c04", text: "強く、何度も！", split: [0.55], sfx: [{ f: "impact-medium-firm", at: 2, v: 0.7 }, { f: "impact-medium-firm", at: 14, v: 0.7 }, { f: "impact-medium-firm", at: 26, v: 0.7 }], shots: [
    ({ lf }) => <Side lf={lf} phase="hit" hits={[2, 14]} />,
    ({ F, lf }) => <Inner cam={BAN} t={F} tg={{ face: "surprise", sweat: true }} ep={{ face: "surprise", pose: "panic" }} shake={hitShake(lf, [26])} mochi={{ x: 514, y: 1080, sq: lf >= 26 && lf < 34 ? 0.6 : 0 }} />,
  ] },
  { id: "c05", text: "背中から来た！", shots: [({ F, tk, lf }) => <Inner cam={EPC} t={F} ep={{ tk, face: "surprise", pose: "panic", lookY: -1 }} mochi={{ x: 514, y: interpolate(lf, [0, 8], [1080, 1062], CL) }} />] },
  { id: "c06", text: "取れるまで、\n続けるよ！", sfx: [{ f: "impact-medium-firm", at: 4, v: 0.7 }, { f: "impact-medium-firm", at: 18, v: 0.7 }, { f: "impact-medium-firm", at: 32, v: 0.7 }], shots: [
    ({ lf }) => <><Side lf={lf} phase="hit" hits={[4, 18, 32]} /><Label x={540} y={1690} text="取れるまで続ける" sub="反応がなくなったら 心肺蘇生・AED" size={66} /></>,
  ] },
  { id: "c07", text: "強っ！\nでも効いてる！", sfx: [{ f: "impact-medium-firm", at: 10, v: 0.6 }], shots: [({ F, tk, lf }) => <Inner cam={TGC} t={F} tg={{ tk, face: "surprise", sweat: true }} shake={hitShake(lf, [10])} mochi={{ x: 514, y: lf >= 10 ? 1050 : 1062 }} />] },
  { id: "c08", text: "ゲホッ、ゴホッ！", shots: [({ lf }) => <Side lf={lf} phase="cough" />] },
  { id: "c09", text: "とれたー！", sfx: [{ f: "pop-large-out", at: -4, v: 0.7 }], hold: 6, shots: [({ F, tk, lf }) => {
    const p = interpolate(lf, [-2, 14], [0, 1], CL);
    return <><Inner cam={WIDE} t={F} ep={{ tk, face: "smile", pose: "panic" }} mochi={{ x: interpolate(p, [0, 0.5, 1], [514, 600, 120]), y: interpolate(p, [0, 0.5, 1], [1060, 880, 760]), s: 0.3 }} /><Burst text="スポーン！" lf={lf} x={60} y={1250} /></>;
  }] },
  { id: "c10", text: "空気が、\n来たぞー！", shots: [({ F, tk, lf }) => <Lungs t={F} inf={interpolate(lf, [0, 12], [0.75, 1.06], CL)} face="smile" pose="wave" tk={tk} air />] },
  { id: "c11", text: "ふう…\n死ぬかと思ったわい", split: [0.5], shots: [
    ({ F, tk }) => <Soto cx={640} cy={880} z={2.7} kot={{ mochi: 0 }}><Gochi t={F} tk={tk} face="worry" sweat /></Soto>,
    ({ F, tk }) => <Soto cx={640} cy={980} z={1.45} kot={{ mochi: 0 }}><Mago t={F} face="smile" x={360} /><Gochi t={F} tk={tk} face="smile" /><Chibi x={900} y={1000} s={0.95} {...HAHA} face="smile" flip t={F} /><Neko x={720} y={1440} /></Soto>,
  ] },
  { id: "c12", text: "取れても、\n救急隊に見てもらおう", split: [0.5], shots: [
    ({ F, tk }) => <Soto cx={880} cy={900} z={2.4} kot={{ mochi: 0 }}><Chibi x={900} y={1000} s={0.95} {...HAHA} face="worry" pose="normal" flip t={F} talk={tk} look={-1} /></Soto>,
    ({ F }) => <Soto cx={280} cy={640} z={2.2} noKot amb={F}><g /></Soto>,
  ] },
  // 数字
  { id: "d01", text: "おもちなどで\n運ばれた人、\n東京だけで…", split: [0.4], shots: [
    ({ F, tk }) => <Inner cam={EPC} t={F} ep={{ tk, face: "worry", pose: "normal", look: 1 }} mochi={null} />,
    ({ lf }) => <TokyoCard k={pop(lf)} />,
  ] },
  { id: "d01a", text: "5年で338人！", sfx: [{ f: "appear-poof", at: 0, v: 0.25 }], shots: [({ lf }) => <NumCard k={pop(lf)} />] },
  { id: "d01b", text: "そんなに！？", shots: [({ F, tk }) => <Inner cam={TGC} t={F} tg={{ tk, face: "panic", pose: "panic", look: 0 }} mochi={null} />] },
  { id: "d02", text: "小さく切って\nくれれば楽なのに…", shots: [({ F, tk }) => <Inner cam={TGC} t={F} tg={{ tk, face: "worry", pose: "normal", look: 0, lookY: 0.6 }} mochi={null} />] },
  { id: "d03", text: "あんたも、\nよくかみなさい！", shots: [({ F, tk }) => <Inner cam={BAN} t={F} tg={{ face: "surprise", sweat: true }} ep={{ tk, face: "angry", pose: "point", flip: false, look: 1, lookY: -0.8 }} mochi={null} />] },
  { id: "d04", text: "お茶や、汁物で、\n喉をしめらせて", split: [0.45], shots: [
    ({ F, tk }) => <Lungs t={F} inf={1} face="smile" pose="point" tk={tk} />,
    ({ lf }) => <TeaCard k={pop(lf)} />,
  ] },
  { id: "d05", text: "食べるときは、\n見守ってあげて…", split: [0.5], shots: [
    ({ F }) => <><Soto cx={640} cy={980} z={1.6} kot={{ mochi: 3 }}><Gochi t={F} face="smile" pose="eat" chop="empty" /></Soto><Atag /></>,
    ({ F, tk }) => <Inner cam={EPC} t={F} ep={{ tk, face: "worry", pose: "pray", look: 1, lookY: -0.6 }} mochi={null} />,
  ] },
];
const Atag: React.FC = () => <div style={{ position: "absolute", left: 40, top: 70, background: "#fff", border: `6px solid ${L}`, borderRadius: 12, padding: "2px 18px", fontFamily: "KBlack", fontSize: 54, color: L }}>後日</div>;
const Burst: React.FC<{ text: string; lf: number; x: number; y: number }> = ({ text, lf, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: "KBlack", fontSize: 130, color: "#fff", transform: `rotate(-8deg) scale(${pop(lf)})`, WebkitTextStroke: `16px ${L}`, paintOrder: "stroke fill" as any }}>{text}</div>
);

// タイミング：声の長さから自動で決める（セリフの間は5フレーム）
const GAP = 5;
const START = K3P_TOTAL + K3_EXT;
const TL = (() => {
  let f = START;
  return LN.map((l) => {
    const d = Math.ceil(KM_META[l.id].dur * 30);
    const s = f;
    f = s + d + (l.hold ?? 0) + GAP;
    return { ...l, s, d, e: f };
  });
})();
const END_CARD = 30;
export const KM_TOTAL = TL[TL.length - 1].e + END_CARD;

export const KMochi: React.FC = () => {
  useKFonts();
  const F = useCurrentFrame();
  const gains = ["a01", "a02", "a03", "a04", "a05", "a06"].map((id) => KM_META[id].gain);
  let body: React.ReactNode = null;
  let cap: React.ReactNode = null;
  if (F < START) {
    body = <K3Proto full gains={gains} />;
  } else {
    const cur = TL.find((l) => F >= l.s && F < l.e) ?? TL[TL.length - 1];
    const lf = F - cur.s;
    const total = cur.e - cur.s;
    const cuts = cur.split ?? [];
    let i = 0;
    cuts.forEach((c, j) => { if (lf >= Math.round(cur.d * c)) i = j + 1; });
    const shotStart = i === 0 ? 0 : Math.round(cur.d * cuts[i - 1]);
    const ctx: Ctx = { lf: lf - shotStart, F, tk: lf < cur.d, d: cur.d - shotStart };
    // b10 の首ふりは shot 内の lf で判定するので d はセリフの長さ
    body = <AbsoluteFill style={{ background: K.bg }}>{cur.shots[i](ctx)}</AbsoluteFill>;
    if (F < TL[TL.length - 1].e && lf < cur.d + 3) cap = <Caption text={cur.text.replace("肩甲骨", "肩甲骨")} k={interpolate(lf, [0, 4], [0, 1], CL)} />;
    void total;
  }
  const endK = interpolate(F, [KM_TOTAL - END_CARD, KM_TOTAL - END_CARD + 8], [0, 1], CL);
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      {body}
      {cap}
      {F >= KM_TOTAL - END_CARD && (
        <AbsoluteFill style={{ background: K.navy, opacity: Math.min(1, endK * 1.5), justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontFamily: "KBlack", fontSize: 76, color: "#fff", marginBottom: 60, textAlign: "center", lineHeight: 1.3 }}>体の中で起きること<br /><span style={{ color: "#FFE48A" }}>次は何がおきる？</span></div>
          <div style={{ transform: `scale(${pop(F - (KM_TOTAL - END_CARD) - 4)})`, background: "#FF0033", color: "#fff", fontFamily: "KBlack", fontSize: 110, borderRadius: 90, padding: "28px 80px", boxShadow: "0 14px 0 #9A001F", border: "8px solid #fff" }}>チャンネル登録</div>
        </AbsoluteFill>
      )}
      {TL.map((l) => (
        <React.Fragment key={l.id}>
          <Sequence from={l.s}><Audio src={staticFile(`km/${l.id}.wav`)} volume={KM_META[l.id].gain} /></Sequence>
          {(l.sfx ?? []).map((x, j) => <Sequence key={j} from={l.s + x.at}><Audio src={staticFile(`km/${x.f}.wav`)} volume={x.v * 2} /></Sequence>)}
        </React.Fragment>
      ))}
      <Sequence from={KM_TOTAL - END_CARD}><Audio src={staticFile("km/pop-medium-out.wav")} volume={0.8} /></Sequence>
    </AbsoluteFill>
  );
};
export const KM_STARTS = TL.map((l) => ({ id: l.id, s: l.s, d: l.d, split: l.split ?? [] }));

// ===== サムネ（縦）：文字3行・人物1人・赤い丸1つ =====
export const KMThumb: React.FC = () => {
  useKFonts();
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Soto cx={640} cy={824} z={2.3} kot={{ mochi: 1 }}><Gochi t={0} face="strain" pose="choke" pale sweat /></Soto>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, background: K.navy, borderBottom: `12px solid ${L}`, padding: "110px 20px 44px", textAlign: "center", fontFamily: "KBlack", lineHeight: 1.12 }}>
        <div style={{ fontSize: 150, color: "#FFE48A" }}>おもちが</div>
        <div style={{ fontSize: 132, color: "#fff", whiteSpace: "nowrap" }}>喉につまった！</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center" }}>
        <span style={{ fontFamily: "KBlack", fontSize: 110, color: "#fff", background: "#E8323C", border: `10px solid ${L}`, borderRadius: 24, padding: "10px 40px" }}>どこをたたく？</span>
      </div>
    </AbsoluteFill>
  );
};
