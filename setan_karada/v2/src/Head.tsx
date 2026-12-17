import React from "react";
import { LINE } from "./Karada";

// 横顔（左向き）の頭と首の断面。ワールド座標 1080×1900
export const C = {
  tissue: "#F6A9AF",
  tissueDark: "#E98993",
  air: "#FFF4EE",
  tongue: "#FF7E91",
  airRoad: "#D7F0FF",
  foodRoad: "#FFE2C2",
  bone: "#FFE9BE",
  skin: "#FFD9C7",
};

const NASAL = "M232 585 C300 556 450 566 560 604 L600 640 L600 690 C480 668 360 672 250 660 C238 640 228 610 232 585 Z";
const PHAR = "M560 604 C620 610 650 640 655 700 L662 1080 L578 1080 C580 1000 588 930 596 880 C604 830 596 760 585 690 Z";
const MOUTH = "M210 760 C300 730 440 722 530 736 C570 744 596 780 604 830 L604 900 C560 850 480 808 400 800 C320 796 260 808 212 822 Z";
const AIRROAD = "M478 1056 L574 1056 L566 1900 L482 1900 Z";
const FOODROAD = "M582 1070 L662 1070 L660 1900 L588 1900 Z";
const HEAD =
  "M620 110 C800 110 960 220 970 420 C980 560 930 680 890 760 L885 1900 L430 1900 L425 1085 C380 1045 330 1022 300 1004 C240 972 207 944 205 905 C202 872 214 848 194 832 C182 818 196 802 210 792 C192 778 180 754 190 738 C200 720 214 705 212 694 C182 684 142 664 145 642 C150 616 212 562 240 522 C252 482 240 452 256 402 C282 252 430 110 620 110 Z";

export const Head: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* 頭のかたち（切り口） */}
    <path d={HEAD} fill={C.tissue} stroke={LINE} strokeWidth={9} strokeLinejoin="round" />
    {/* 脳のあたり（うすく） */}
    <path d="M300 420 C320 260 450 170 610 170 C770 170 900 260 905 420 C905 500 860 540 780 545 L360 545 C320 540 296 500 300 420 Z" fill="#FFC9CC" opacity={0.55} />
    {/* 空気・食べ物の通り道：先に線だけ描き、あとで中身を重ねて内側の線を消す */}
    {[NASAL, PHAR, MOUTH, AIRROAD, FOODROAD].map((d, i) => <path key={i} d={d} fill="none" stroke={LINE} strokeWidth={14} strokeLinejoin="round" />)}
    {[NASAL, PHAR, MOUTH].map((d, i) => <path key={i} d={d} fill={C.air} />)}
    <path d={AIRROAD} fill={C.airRoad} />
    <path d={FOODROAD} fill={C.foodRoad} />
    <path d="M604 1090 L602 1900" stroke="#FFF3E2" strokeWidth={14} strokeLinecap="round" />
    <path d="M640 1090 L640 1900" stroke="#F3C99A" strokeWidth={8} strokeLinecap="round" />
    {[1180, 1290, 1400, 1510, 1620, 1730].map((y) => (
      <path key={y} d={`M486 ${y} Q524 ${y + 18} 562 ${y}`} fill="none" stroke="#8CCBEA" strokeWidth={8} strokeLinecap="round" />
    ))}
    {/* 舌 */}
    <path d="M210 828 C270 796 360 782 440 786 C520 790 580 830 596 892 C608 950 594 1010 566 1050 L486 1050 C462 1006 404 968 330 944 C268 924 222 896 206 842 Z" fill={C.tongue} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M270 860 C340 836 430 832 500 850" fill="none" stroke="#FFB3BE" strokeWidth={10} strokeLinecap="round" />
    {/* 上あご（やわらかいところ＝のどちんこ） */}
    <path d="M530 750 C570 760 596 792 602 838 C603 860 588 866 580 850 C574 820 560 790 530 770 Z" fill={C.tissueDark} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
    {/* 歯 */}
    <rect x={200} y={760} width={26} height={34} rx={8} fill="#fff" stroke={LINE} strokeWidth={5} transform="rotate(-8 213 777)" />
    <rect x={204} y={826} width={24} height={30} rx={8} fill="#fff" stroke={LINE} strokeWidth={5} transform="rotate(8 216 841)" />
    {/* 喉頭蓋（空気の道のふた） */}
    <path d="M572 1066 C566 1030 572 990 596 962 C604 976 602 1020 592 1066 Z" fill="#FF9AAB" stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

// カメラ：ワールドの (cx,cy) を画面の (540, sy) に、倍率 s で
export const cam = (cx: number, cy: number, s: number, sy = 1050) => `translate(${540 - cx * s},${sy - cy * s}) scale(${s})`;
