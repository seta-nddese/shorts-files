import React from "react";
import { Composition } from "remotion";
import { WalkTest } from "./WalkTest";
import { Main } from "./Main";
import { Main3 } from "./Main3";
import timeline3 from "../public/timeline3.json";
import { Thumb, ThumbB, ThumbC, Thumb3, Thumb3b, ChIcon, ChBanner } from "./Thumb";
import { Short3, SHORT3_TOTAL } from "./Short3";
import { Sheet, Walk } from "./Sheet";
import { Ninjo, NJ } from "./Ninjo";
import { NjIcon, NjBanner } from "./NjBrand";
import { VoxTest } from "./vox/VoxTest";
import { Moshi, MS } from "./vox/Moshi";
import { Nc, NC } from "./Nc";
import { Dk, DK } from "./Dk";
import { Dk3Look } from "./dk3/Look";
import { TkProto } from "./tk/Proto";
import { TkPark } from "./tk/Park";
import { GasShot } from "./gas/Kitchen";
import { Gas } from "./gas/Gas";
import { GD_LEN } from "./gas/data";
import { TkThunder } from "./tk/Thunder";
import { KT_LEN } from "./tk/ktData";
import { Dk3, DK3 } from "./dk3/Dk3";
import { Char } from "./Char";
import { NcThumb1, CvThumb1, CpThumb1, KvThumb1, HnThumb1, HnThumb2, KvThumb2, TkThumb1 } from "./NcThumb";
import { Cv, CV } from "./Cv";
import { Moshi2, MS2 } from "./vox/Moshi2";
import timeline from "../public/timeline.json";
import { KaradaSample, KaradaSheet } from "./karada/Karada";
import { HeadTest } from "./karada/HeadTest";
import { KSoto } from "./karada/KSoto";
import { KMochi, KM_TOTAL, KMThumb } from "./karada/KMochi";
import { K3Sheet, K3Wide, K3Close, K3Proto, K3P_TOTAL } from "./karada/K3";
import { KaradaV2, KARADA2_TOTAL } from "./karada/KaradaV2";
export const Root: React.FC = () => (
  <>
  <Composition id="WalkTest" component={WalkTest} durationInFrames={120} fps={30} width={1920} height={1080} />
  <Composition id="Ep" component={Main} durationInFrames={(timeline as any).total} fps={30} width={1920} height={1080} />
  <Composition id="Ep3" component={Main3} durationInFrames={(timeline3 as any).total} fps={30} width={1920} height={1080} />
  <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="ThumbC" component={ThumbC} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Short3" component={Short3} durationInFrames={SHORT3_TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="ChIcon" component={ChIcon} durationInFrames={1} fps={30} width={800} height={800} />
  <Composition id="ChBanner" component={ChBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
  <Composition id="Thumb3" component={Thumb3} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Thumb3b" component={Thumb3b} durationInFrames={1} fps={30} width={1920} height={1080} />
  {Object.keys(NJ).map((k) => <React.Fragment key={k}><Composition id={`Nj-${k}`} component={Ninjo} defaultProps={{ id: k }} durationInFrames={NJ[k].total} fps={30} width={1080} height={1920} /></React.Fragment>)}
  <Composition id="Char" component={Char} defaultProps={{ pose: "stand", face: "normal" }} durationInFrames={1} fps={30} width={1920} height={1080} />
  {Object.keys(DK).map((k) => <React.Fragment key={k}><Composition id={`Dk-${k}`} component={Dk} defaultProps={{ id: k }} durationInFrames={DK[k].total} fps={30} width={1080} height={1920} /></React.Fragment>)}
  {Object.keys(DK3).map((k) => <React.Fragment key={k}><Composition id={`Dk3-${k}`} component={Dk3} defaultProps={{ id: k }} durationInFrames={DK3[k].total} fps={30} width={1080} height={1920} /></React.Fragment>)}
  <Composition id="TkThunder" component={TkThunder} durationInFrames={KT_LEN} fps={30} width={1080} height={1920} />
      <Composition id="Gas" component={Gas} durationInFrames={GD_LEN} fps={30} width={1080} height={1920} />
      <Composition id="GasShot" component={GasShot} defaultProps={{ shot: "room" } as any} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="TkPark" component={TkPark} defaultProps={{ shot: "wide" }} durationInFrames={60} fps={30} width={1080} height={1920} />
      <Composition id="TkProto" component={TkProto} defaultProps={{ shot: "side" }} durationInFrames={60} fps={30} width={1080} height={1920} />
  <Composition id="Dk3Look" component={Dk3Look} defaultProps={{ shot: "two" }} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="KvThumb2" component={KvThumb2} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="TkThumb1" component={TkThumb1} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="HnThumb2" component={HnThumb2} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="HnThumb1" component={HnThumb1} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="KvThumb1" component={KvThumb1} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="CpThumb1" component={CpThumb1} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="NcThumb1" component={NcThumb1} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="CvThumb1" component={CvThumb1} durationInFrames={1} fps={30} width={1280} height={720} />
  {Object.keys(CV).map((k) => <React.Fragment key={k}><Composition id={`Cv-${k}`} component={Cv} defaultProps={{ id: k }} durationInFrames={CV[k].total} fps={30} width={1920} height={1080} /></React.Fragment>)}
  {Object.keys(NC).map((k) => <React.Fragment key={k}><Composition id={`Nc-${k}`} component={Nc} defaultProps={{ id: k }} durationInFrames={NC[k].total} fps={30} width={1920} height={1080} /></React.Fragment>)}
  {Object.keys(MS2).map((k) => <React.Fragment key={k}><Composition id={`Ms-${k}`} component={Moshi2} defaultProps={{ id: k }} durationInFrames={MS2[k].total} fps={30} width={1080} height={1920} /></React.Fragment>)}
  {Object.keys(MS).map((k) => <React.Fragment key={k}><Composition id={`Ms-${k}`} component={Moshi} defaultProps={{ id: k }} durationInFrames={MS[k].total} fps={30} width={1080} height={1920} /></React.Fragment>)}
  <Composition id="VoxTest" component={VoxTest} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="NjIcon" component={NjIcon} durationInFrames={1} fps={30} width={800} height={800} />
  <Composition id="NjBanner" component={NjBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
  <Composition id="KaradaSample" component={KaradaSample} durationInFrames={60} fps={30} width={1080} height={1920} />
  <Composition id="KaradaV2" component={KaradaV2} durationInFrames={KARADA2_TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="KMochi" component={KMochi} durationInFrames={KM_TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="KMThumb" component={KMThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="KSoto" component={KSoto} durationInFrames={3} fps={30} width={1080} height={1920} />
  <Composition id="K3Proto" component={K3Proto} durationInFrames={K3P_TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="K3Sheet" component={K3Sheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="K3Wide" component={K3Wide} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="K3Close" component={K3Close} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="HeadTest" component={HeadTest} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="KaradaSheet" component={KaradaSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Walk" component={Walk} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
