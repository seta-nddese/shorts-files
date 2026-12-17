import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useKFonts } from "./Karada";
import { K, Chibi, Caption, Label } from "./K3";

const L = K.ink;
// ===== 家の茶の間（こたつ・お正月） =====
export const Room: React.FC<{ amb?: number }> = ({ amb }) => (
  <g>
    {/* かべ */}
    <rect x={0} y={0} width={1080} height={1360} fill="#F3E2CC" />
    <rect x={0} y={1080} width={1080} height={280} fill="#E7CFB2" />
    <line x1={0} y1={1080} x2={1080} y2={1080} stroke={L} strokeWidth={6} />
    {[40, 1040].map((x) => <rect key={x} x={x - 22} y={0} width={44} height={1360} fill="#B98955" stroke={L} strokeWidth={6} />)}
    <rect x={0} y={150} width={1080} height={34} fill="#B98955" stroke={L} strokeWidth={6} />
    {/* まど（外は雪） */}
    <rect x={90} y={430} width={380} height={400} rx={8} fill="#BFD9EE" stroke={L} strokeWidth={10} />
    <rect x={90} y={720} width={380} height={110} fill="#F7FBFF" />
    <path d="M90 720 C180 690 300 700 470 716" fill="none" stroke="#DCE8F2" strokeWidth={10} />
    {[[140, 480], [230, 540], [330, 470], [410, 560], [180, 620], [300, 640], [420, 660], [120, 700]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#fff" />)}
    {amb !== undefined && (
      <g>
        {/* 窓の外の救急車（赤い光が点滅） */}
        <rect x={150} y={700} width={210} height={100} rx={14} fill="#fff" stroke={L} strokeWidth={7} />
        <rect x={150} y={746} width={210} height={16} fill="#E8323C" />
        <rect x={300} y={712} width={46} height={34} rx={6} fill="#BFD9EE" stroke={L} strokeWidth={5} />
        <circle cx={190} cy={806} r={20} fill="#333" /><circle cx={320} cy={806} r={20} fill="#333" />
        <rect x={236} y={682} width={40} height={20} rx={6} fill={Math.floor(amb / 6) % 2 ? "#FF3B3B" : "#7A1E1E"} stroke={L} strokeWidth={5} />
        <rect x={90} y={430} width={380} height={400} fill="#FF3B3B" opacity={Math.floor(amb / 6) % 2 ? 0.22 : 0.04} />
      </g>
    )}
    <line x1={280} y1={430} x2={280} y2={830} stroke={L} strokeWidth={8} />
    <line x1={90} y1={630} x2={470} y2={630} stroke={L} strokeWidth={8} />
    <path d="M70 410 C120 540 110 720 70 860 L40 860 L40 410 Z" fill="#E98B6D" stroke={L} strokeWidth={7} strokeLinejoin="round" />
    <path d="M490 410 C440 540 450 720 490 860 L520 860 L520 410 Z" fill="#E98B6D" stroke={L} strokeWidth={7} strokeLinejoin="round" />
    <rect x={60} y={398} width={440} height={20} rx={8} fill="#8B5A2B" stroke={L} strokeWidth={6} />
    {/* かけ時計 */}
    <circle cx={820} cy={330} r={70} fill="#fff" stroke={L} strokeWidth={9} />
    <line x1={820} y1={330} x2={820} y2={282} stroke={L} strokeWidth={8} strokeLinecap="round" />
    <line x1={820} y1={330} x2={856} y2={344} stroke={L} strokeWidth={8} strokeLinecap="round" />
    {/* たな：鏡もち・みかん・植木 */}
    <rect x={620} y={720} width={400} height={26} fill="#B98955" stroke={L} strokeWidth={7} />
    <rect x={650} y={746} width={18} height={60} fill="#8B5A2B" />
    <rect x={970} y={746} width={18} height={60} fill="#8B5A2B" />
    <path d="M690 720 L690 690 L800 690 L800 720 Z" fill="#C9A16B" stroke={L} strokeWidth={6} />
    <ellipse cx={745} cy={668} rx={60} ry={28} fill="#fff" stroke={L} strokeWidth={7} />
    <ellipse cx={745} cy={630} rx={44} ry={22} fill="#fff" stroke={L} strokeWidth={7} />
    <circle cx={745} cy={598} r={20} fill="#F5A623" stroke={L} strokeWidth={6} />
    <path d="M745 578 L758 566" stroke="#3E8E5A" strokeWidth={7} strokeLinecap="round" />
    <path d="M900 720 L885 650 L955 650 L940 720 Z" fill="#C56A3A" stroke={L} strokeWidth={6} strokeLinejoin="round" />
    {[[-40, -70], [0, -95], [40, -70], [-20, -110], [25, -120]].map(([dx, dy], i) => <ellipse key={i} cx={920 + dx} cy={650 + dy} rx={22} ry={34} fill="#5BA86B" stroke={L} strokeWidth={5} transform={`rotate(${dx} ${920 + dx} ${650 + dy})`} />)}
    {/* たたみ */}
    <rect x={0} y={1360} width={1080} height={560} fill="#D9CB8E" />
    <line x1={0} y1={1360} x2={1080} y2={1360} stroke={L} strokeWidth={6} />
    {[1500, 1660, 1820].map((y) => <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#BFAE6C" strokeWidth={5} />)}
    <line x1={540} y1={1360} x2={540} y2={1920} stroke="#BFAE6C" strokeWidth={5} />
  </g>
);

// こたつ（人の下半身をかくす）。机に正月料理を並べる
export const Kotatsu: React.FC<{ tea?: boolean; mochi?: number; teaX?: number; plateX?: number }> = ({ tea = true, mochi = 3, teaX = 800, plateX = 540 }) => (
  <g>
    <path d="M70 1250 L1010 1250 C1040 1450 1050 1600 1060 1700 L20 1700 C30 1600 40 1450 70 1250 Z" fill="#C8463F" stroke={L} strokeWidth={10} strokeLinejoin="round" />
    {[[200, 1420], [420, 1500], [650, 1430], [880, 1520], [300, 1610], [760, 1620]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <circle r={26} fill="none" stroke="#F4D3A8" strokeWidth={7} />
        <circle r={8} fill="#F4D3A8" />
      </g>
    ))}
    <rect x={60} y={1200} width={960} height={70} rx={10} fill="#B9844F" stroke={L} strokeWidth={10} />
    {/* 重箱（おせち） */}
    <g transform="translate(150,1150)">
      <rect x={-80} y={-60} width={160} height={110} rx={8} fill="#2B2B2B" stroke={L} strokeWidth={8} />
      <rect x={-80} y={-60} width={160} height={22} fill="#C8463F" stroke={L} strokeWidth={6} />
      <circle cx={-40} cy={-74} r={16} fill="#F5C542" stroke={L} strokeWidth={5} />
      <circle cx={0} cy={-80} r={16} fill="#E8708A" stroke={L} strokeWidth={5} />
      <circle cx={40} cy={-74} r={16} fill="#7BB661" stroke={L} strokeWidth={5} />
    </g>
    {/* 雑煮のおわん */}
    <g transform="translate(320,1170)">
      <path d="M-62 -30 C-60 30 60 30 62 -30 Z" fill="#A8322D" stroke={L} strokeWidth={8} strokeLinejoin="round" />
      <ellipse cx={0} cy={-30} rx={62} ry={14} fill="#F3E2B8" stroke={L} strokeWidth={6} />
      <path d="M-10 -50 C-20 -70 0 -80 -8 -100" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </g>
    {/* 皿ともち */}
    <ellipse cx={plateX} cy={1196} rx={130} ry={28} fill="#fff" stroke={L} strokeWidth={8} />
    {Array.from({ length: mochi }).map((_, i) => (
      <g key={i} transform={`translate(${plateX - 50 + i * 70},${1176 - (i % 2) * 14})`}>
        <path d="M-40 10 C-44 -20 -20 -32 0 -32 C20 -32 44 -20 40 10 C30 22 -30 22 -40 10 Z" fill="#fff" stroke={L} strokeWidth={7} />
        <path d="M-24 -20 C-10 -28 8 -28 20 -22" fill="none" stroke="#E2B36A" strokeWidth={7} strokeLinecap="round" />
      </g>
    ))}
    {/* 湯のみ */}
    {tea && (
      <g transform={`translate(${teaX},1150)`}>
        <path d="M-40 -40 L40 -40 L32 40 L-32 40 Z" fill="#6FA57A" stroke={L} strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={0} cy={-40} rx={40} ry={10} fill="#C9E0B0" stroke={L} strokeWidth={6} />
        <path d="M-10 -60 C-20 -80 0 -90 -8 -110 M12 -60 C2 -80 22 -90 14 -110" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
      </g>
    )}
    {/* みかん */}
    {[[860, 1172], [910, 1178]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} fill="#F39A2B" stroke={L} strokeWidth={7} />)}
  </g>
);

// ねこ（こたつの前で寝ている）
export const Neko: React.FC<{ x: number; y: number; up?: boolean }> = ({ x, y, up }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-110 40 C-120 -20 -60 -50 0 -50 C70 -50 120 -20 110 40 Z" fill="#F2F2F2" stroke={L} strokeWidth={8} />
    <path d="M-40 -48 C-30 -70 0 -76 20 -50" fill="#8A8A8A" />
    <circle cx={-80} cy={-30} r={46} fill="#F2F2F2" stroke={L} strokeWidth={8} />
    <path d="M-118 -56 L-110 -100 L-86 -72 Z M-74 -74 L-52 -104 L-48 -62 Z" fill="#F2F2F2" stroke={L} strokeWidth={7} strokeLinejoin="round" />
    {up ? (
      <>
        <circle cx={-98} cy={-34} r={8} fill={L} />
        <circle cx={-64} cy={-34} r={8} fill={L} />
      </>
    ) : (
      <path d="M-106 -32 Q-98 -26 -90 -32 M-72 -32 Q-64 -26 -56 -32" fill="none" stroke={L} strokeWidth={5} strokeLinecap="round" />
    )}
    <path d="M110 30 C150 20 160 -20 140 -40" fill="none" stroke={L} strokeWidth={8} strokeLinecap="round" />
  </g>
);

// カメラ：(cx,cy) を中心に z 倍で寄る（見本のように人物を大きく）
export const Cam: React.FC<{ cx: number; cy: number; z: number; children: React.ReactNode }> = ({ cx, cy, z, children }) => (
  <g transform={`translate(540,${cy}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>
);

// ===== 横向きの人（背中をたたく場面だけで使う） =====
export const SKIN = K.skin;
// おじいちゃん：左向き・正座・前かがみ（原点＝ひざの下）
export const GrampaSide: React.FC = () => (
  <g>
    {/* 正座の足 */}
    <path d="M-150 0 C-160 -70 120 -80 130 -20 C134 10 -150 20 -150 0 Z" fill="#5A4636" stroke={L} strokeWidth={10} strokeLinejoin="round" />
    {/* 体（背中は右） */}
    <path d="M-100 -40 C-120 -160 -80 -270 -20 -290 C60 -300 120 -240 118 -40 Z" fill="#7A5A44" stroke={L} strokeWidth={10} strokeLinejoin="round" />
    {/* 頭 */}
    <circle cx={-40} cy={-410} r={128} fill="#DCE3EF" stroke={L} strokeWidth={10} />
    <path d="M70 -440 C96 -420 96 -370 74 -340 C60 -370 60 -410 70 -440 Z" fill="#E9E9E9" stroke={L} strokeWidth={8} />
    <ellipse cx={20} cy={-400} rx={22} ry={30} fill="#DCE3EF" stroke={L} strokeWidth={8} />
    {/* 顔（左向き）：つらい目・めがね・開いた口 */}
    <path d="M-118 -430 L-88 -418 L-118 -406" fill="none" stroke={L} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={-104} cy={-418} r={32} fill="none" stroke={L} strokeWidth={6} />
    <line x1={-72} y1={-420} x2={0} y2={-408} stroke={L} strokeWidth={6} />
    <ellipse cx={-138} cy={-340} rx={16} ry={20} fill="#B23A48" stroke={L} strokeWidth={6} />
    {[-90, -60, -30].map((xx) => <line key={xx} x1={xx} y1={-520} x2={xx + 6} y2={-480} stroke="#3F5FAF" strokeWidth={7} strokeLinecap="round" />)}
  </g>
);
// 母：左向き・ひざ立ち（原点＝ひざの下）。腕は別に描く
export const HahaSide: React.FC = () => (
  <g>
    <path d="M-120 0 C-130 -60 110 -70 120 -10 C120 12 -120 16 -120 0 Z" fill="#3A3F55" stroke={L} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-80 -20 C-96 -200 -60 -330 0 -340 C70 -340 96 -220 90 -20 Z" fill="#E9A0A8" stroke={L} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-80 -40 C-90 -160 -70 -260 -40 -280 L-20 -40 Z" fill="#F7F2E8" stroke={L} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={-10} cy={-460} r={120} fill={SKIN} stroke={L} strokeWidth={10} />
    {/* ボブの髪（後ろ側） */}
    <path d="M-60 -570 C20 -610 140 -560 130 -420 C126 -380 110 -360 100 -350 L60 -350 C80 -420 60 -470 10 -500 C-20 -520 -60 -540 -60 -570 Z" fill="#5A3A28" stroke={L} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-120 -470 C-110 -560 -40 -590 -10 -580 L-30 -500 C-60 -500 -100 -490 -120 -470 Z" fill="#5A3A28" stroke={L} strokeWidth={9} strokeLinejoin="round" />
    {/* 真剣な目と口 */}
    <path d="M-110 -500 L-56 -484" stroke={L} strokeWidth={11} strokeLinecap="round" />
    <ellipse cx={-80} cy={-458} rx={16} ry={20} fill="#fff" stroke={L} strokeWidth={6} />
    <circle cx={-88} cy={-456} r={9} fill={L} />
    <path d="M-126 -396 Q-110 -412 -94 -396 Z" fill="#B23A48" stroke={L} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={-40} cy={-420} rx={18} ry={10} fill="#FF9AA8" opacity={0.7} />
  </g>
);
export const Arm: React.FC<{ d: string; c: string }> = ({ d, c }) => (
  <g>
    <path d={d} fill="none" stroke={L} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const Maru: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 80 }) => <circle cx={x} cy={y} r={r} fill="none" stroke="#E8323C" strokeWidth={12} />;

export const GRAMPA = { hair: "bald" as const, hairColor: "#fff", shirt: "#7A5A44", pants: "#5A4636", old: true };
export const MAGO = { hair: "pony" as const, hairColor: "#3B2418", shirt: "#3E8E5A" };
export const HAHA = { hair: "bob" as const, hairColor: "#5A3A28", shirt: "#E9A0A8", apron: "#F7F2E8" };

export const KSoto: React.FC = () => {
  useKFonts();
  const f = useCurrentFrame();
  if (f === 0) {
    // 少し前：大きいもちを箸で持ち上げる。お茶は飲んでいない
    return (
      <AbsoluteFill style={{ background: K.bg, filter: "sepia(0.55) saturate(0.9)" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
          <Cam cx={500} cy={1000} z={1.55}>
          <Room />
          <Chibi x={330} y={1040} s={0.8} {...MAGO} face="worry" look={1} />
          <Chibi x={640} y={990} s={0.95} {...GRAMPA} face="smile" pose="eat" chop />
          <Kotatsu mochi={2} teaX={470} plateX={640} />
          <Maru x={470} y={1150} r={78} />
          <Neko x={720} y={1440} />
          </Cam>
        </svg>
        <div style={{ position: "absolute", left: 40, top: 70, background: "#fff", border: `6px solid ${L}`, borderRadius: 12, padding: "2px 18px", fontFamily: "KBlack", fontSize: 44, color: L }}>少し前</div>
        <Caption text={"もちは、大きいのが\n一番じゃ！"} k={1} />
      </AbsoluteFill>
    );
  }
  if (f === 1) {
    // 今：喉をつかむ。孫が気づく
    return (
      <AbsoluteFill style={{ background: K.bg }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
          <Cam cx={540} cy={980} z={1.85}>
          <Room />
          <Chibi x={360} y={1040} s={0.8} {...MAGO} face="surprise" pose="panic" look={1} t={3} />
          <Chibi x={640} y={990} s={0.95} {...GRAMPA} face="strain" pose="choke" pale sweat />
          <Kotatsu mochi={1} teaX={470} plateX={640} />
          <Maru x={640} y={950} r={66} />
          <Neko x={720} y={1440} up />
          </Cam>
        </svg>
        <Caption text={"喉をつかんでる…\nつまったサインだ！"} k={1} />
      </AbsoluteFill>
    );
  }
  // 背中をたたく：おじいちゃんは後ろ向き、母が横から
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Cam cx={540} cy={900} z={1.3}><Room /></Cam>
        <rect x={0} y={1420} width={1080} height={500} fill="#D9CB8E" />
        <line x1={0} y1={1420} x2={1080} y2={1420} stroke={L} strokeWidth={6} />
        {/* 母の、胸を支える腕（おじいちゃんの向こう側を通る） */}
        <Arm d="M740 1170 C600 1250 400 1340 250 1335" c="#E9A0A8" />
        <g transform="translate(430,1500) scale(1.2) rotate(-20)"><GrampaSide /></g>
        <path d="M300 1350 L262 1338" stroke={L} strokeWidth={46} strokeLinecap="round" />
        <path d="M300 1350 L262 1338" stroke="#E9A0A8" strokeWidth={28} strokeLinecap="round" />
        <circle cx={246} cy={1336} r={36} fill={SKIN} stroke={L} strokeWidth={9} />
        <g transform="translate(770,1500) scale(1.2)"><HahaSide /></g>
        {/* たたく腕：手のひらを開き、付け根を肩甲骨のあいだに当てる */}
        <Arm d="M716 1150 C650 1130 580 1180 522 1216" c="#E9A0A8" />
        <g transform="translate(488,1222) rotate(-20)">
          <path d="M-30 6 C-36 -50 -30 -120 -8 -130 C16 -134 30 -118 30 -60 L34 6 C24 26 -20 26 -30 6 Z" fill={SKIN} stroke={L} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-14 -112 L-14 -76 M2 -118 L2 -76 M18 -112 L18 -76" stroke={L} strokeWidth={5} strokeLinecap="round" />
        </g>
        {[[420, 1150, 370, 1120], [450, 1110, 425, 1060], [490, 1095, 492, 1040]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#E8323C" strokeWidth={10} strokeLinecap="round" />)}
        <Maru x={478} y={1215} r={72} />
        <text x={330} y={830} fontFamily="KBlack" fontSize={120} fill="#fff" stroke={L} strokeWidth={14} paintOrder="stroke" transform="rotate(-8 330 830)">ドン！</text>
      </svg>
      <Caption text={"肩甲骨の、あいだを"} k={1} />
      <Label x={540} y={1680} text="手のひらの付け根で、強く何度も" size={62} />
    </AbsoluteFill>
  );
};
