// 田中の手本に近づけるための試作（無料のCC0モデルを使う）
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { addOutfit, addTie, addCuffs, Outfit } from "./outfit";

const fcache: Record<string, Promise<THREE.Group>> = {};
const loadFbx = (url: string) => (fcache[url] ??= new FBXLoader().loadAsync(staticFile(url)));
const useFbx = (url?: string) => {
  const [g, setG] = useState<THREE.Group | null>(null);
  const [h] = useState(() => (url ? delayRender("fbx " + url, { timeoutInMilliseconds: 400000 }) : null));
  useEffect(() => { if (url) loadFbx(url).then((x) => { setG(x); continueRender(h!); }); }, [url, h]);
  return g;
};

type G = { scene: THREE.Group; animations: THREE.AnimationClip[] };
const cache: Record<string, Promise<G>> = {};
const load = (url: string) => (cache[url] ??= new GLTFLoader().loadAsync(staticFile(url)) as any);

export const useGltf = (url: string) => {
  const [g, setG] = useState<G | null>(null);
  const [h] = useState(() => delayRender("gltf " + url, { timeoutInMilliseconds: 400000 }));
  useEffect(() => { load(url).then((x) => { setG(x); continueRender(h); }); }, [url, h]);
  return g;
};

export const Look: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.background = new THREE.Color("#8d9299");
    scene.fog = new THREE.Fog("#8d9299", 25, 90);
  }, [gl, scene]);
  return null;
};

export const Cam: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov: number }> = ({ pos, look, fov }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos); c.fov = fov; c.lookAt(...look); c.updateProjectionMatrix();
  return null;
};

export const Car: React.FC<{ url: string; p: [number, number, number]; ry?: number; color?: string; glass?: number; tint?: string }> = ({ url, p, ry = 0, color, glass, tint }) => {
  const g = useGltf(url);
  const obj = useMemo(() => {
    if (!g) return null;
    const o = g.scene.clone(true);
    o.traverse((m: any) => {
      if (m.isMesh) {
        m.castShadow = true; m.receiveShadow = true;
        m.material = m.material.clone();
        const n = m.material.name;
        if (color && /Blue|White|Body|Paint/i.test(n)) m.material.color = new THREE.Color(color);
        if (/Window/i.test(n)) { m.material.color = new THREE.Color(tint ?? "#2b3440"); m.material.metalness = tint ? 0.7 : 0.2; m.material.roughness = tint ? 0.03 : 0.08; if (glass !== undefined) { m.material.transparent = true; m.material.opacity = glass; m.material.depthWrite = false; m.castShadow = false; if (glass === 0) m.visible = false; } }
        if (!/Window/i.test(n)) { m.material.roughness = Math.min(m.material.roughness ?? 1, 0.45); m.material.metalness = 0.35; }
      }
    });
    const b = new THREE.Box3().setFromObject(o); const sz = b.getSize(new THREE.Vector3());
    const k = 4.6 / Math.max(sz.x, sz.z); o.scale.setScalar(k);
    const b2 = new THREE.Box3().setFromObject(o); const c2 = b2.getCenter(new THREE.Vector3());
    o.position.set(o.position.x - c2.x, o.position.y - b2.min.y, o.position.z - c2.z);
    const b3 = new THREE.Box3().setFromObject(o);
    console.log("CARBOX", url, JSON.stringify(b3.min), JSON.stringify(b3.max));
    o.traverse((m: any) => { if (m.isMesh && /Window/i.test(m.material.name)) { const bb = new THREE.Box3().setFromObject(m); console.log("WIN", m.name, JSON.stringify(bb.min), JSON.stringify(bb.max)); } });
    const w = new THREE.Group(); w.add(o);
    return w;
  }, [g, color, glass, tint]);
  return obj ? <primitive object={obj} position={p} rotation={[0, ry, 0]} /> : null;
};

export type Post = (o: THREE.Object3D, B: Record<string, THREE.Bone>) => void;
export const Person: React.FC<{ url: string; clip: string; t: number; p: [number, number, number]; ry?: number; s?: number; hair?: string; hairUrl?: string; outfit?: Outfit; slim?: boolean; look?: number; post?: Post }> = ({ url, clip, t, p, ry = 0, s = 1, hair, hairUrl, outfit, slim, look = 0, post }) => {
  const g = useGltf(url);
  const anim = useGltf("tk/ual.glb");
  const hf = useFbx(hairUrl);
  const st = useMemo(() => {
    if (!g || !anim || (hairUrl && !hf)) return null;
    const o = SkeletonUtils.clone(g.scene) as THREE.Object3D;
    o.traverse((m: any) => {
      if (m.isMesh) {
        m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        if (hair && /Hair/i.test(m.material.name)) { m.material = m.material.clone(); m.material.color = new THREE.Color(hair); }
      }
    });
    if (outfit) { addOutfit(o, outfit); if (outfit.tie) addTie(o, outfit.tie); addCuffs(o, outfit.shirt); }
    if (hf) {
      const hc = hf.clone(true);
      const hb = new THREE.Box3().setFromObject(hc);
      console.log('hair', JSON.stringify(hb.min), JSON.stringify(hb.max), hc.children.map((c: any) => c.type + ':' + c.name).join(','));
      let head: any = null; o.traverse((m: any) => { if (m.isBone && m.name === 'Head') head = m; });
      o.updateMatrixWorld(true);
      const hp = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld);
      console.log('headpos', JSON.stringify(hp));
      hc.scale.multiplyScalar(0.01); hc.updateMatrixWorld(true);
      hc.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; const old = m.material; m.material = new THREE.MeshStandardMaterial({ color: hair ?? '#1b1714', roughness: 0.55, map: old.map ?? null, normalMap: old.normalMap ?? null }); } });
      const inv = new THREE.Matrix4().copy(head.matrixWorld).invert();
      hc.applyMatrix4(inv); head.add(hc);
      // 体についていた元の髪（短いもの）は消す
      o.traverse((m: any) => { if (m.isMesh && /Hair/i.test(m.material?.name ?? '') && !hc.getObjectById(m.id)) m.visible = false; });
    }
    const b = new THREE.Box3().setFromObject(o); const hh = b.max.y - b.min.y;
    const k = 1.75 / hh; console.log('person h', hh);
    const w = new THREE.Group(); o.scale.multiplyScalar(k); w.add(o);
    const mixer = new THREE.AnimationMixer(o);
    const c = anim.animations.find((a) => a.name === clip)!;
    const act = mixer.clipAction(c); act.play();
    const bones: Record<string, THREE.Bone> = {};
    o.traverse((m: any) => { if (m.isBone) bones[m.name] = m; });
    // 骨の長さの向き（子の骨のある方向）
    const axis: Record<string, number> = {};
    for (const [nm, bn] of Object.entries(bones)) {
      const ch = bn.children.find((x: any) => x.isBone) as THREE.Bone | undefined;
      if (!ch) continue; const v = ch.position; const a = [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)];
      axis[nm] = a.indexOf(Math.max(...a));
    }
    console.log('AXIS', JSON.stringify(axis)); return { o: w, mixer, dur: c.duration, bones, axis };
  }, [g, anim, clip, hair, hf, outfit]);
  if (st) {
    st.mixer.setTime(clip.startsWith('Death') ? Math.min(t, st.dur - 0.001) : t % st.dur);
    const B = st.bones;
    const thin = (nm: string, f: number) => { const b = B[nm]; if (!b) return; const ax = st.axis[nm] ?? 1; const v = [f, f, f]; v[ax] = 1; b.scale.set(v[0], v[1], v[2]); };
    const back = (nm: string, f: number) => { const b = B[nm]; if (!b) return; b.scale.setScalar(1 / f); };
    if (slim) {
      for (const sd of ['l', 'r']) { thin('upperarm_' + sd, 0.78); back('hand_' + sd, 0.78); thin('thigh_' + sd, 0.86); back('foot_' + sd, 0.86); }
      thin('spine_03', 0.88); back('neck_01', 0.88); thin('clavicle_l', 1); thin('clavicle_r', 1);
    }
    if (B['Head']) B['Head'].scale.setScalar(1.12);
    if (look) { B['neck_01']?.rotateX(-look * 0.45); B['Head']?.rotateX(-look * 0.55); }
    if (clip === 'Driving_Loop') { st.o.updateMatrixWorld(true); const v = new THREE.Vector3(); for (const n of ['pelvis', 'Head', 'hand_l', 'hand_r', 'foot_l']) { B[n]?.getWorldPosition(v); console.log('BONE', n, v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2)); } }
  }
  if (st && post) { st.o.position.set(...p); st.o.rotation.set(0, ry, 0); st.o.scale.setScalar(s); st.o.updateMatrixWorld(true); post(st.o, st.bones); }
  return st ? <primitive object={st.o} position={p} rotation={[0, ry, 0]} scale={s} /> : null;
};

// 雷のときのしゃがみ方：足をそろえ、かかとを上げ、頭を低くし、手で耳（頭の横）をふさぐ
// pose="squat"：両手で頭の横をおさえる／"squatHold"：右手で傘を低く横に持つ
const V3 = THREE.Vector3;
const poseDk = (o: THREE.Object3D, B: Record<string, THREE.Bone>, pose: string, base: number, umb?: THREE.Object3D) => {
  o.position.y = base; o.updateMatrixWorld(true);
  const L = (n: string) => o.worldToLocal(B[n].getWorldPosition(new V3()));
  const fwd = L('ball_l').sub(L('foot_l')); fwd.y = 0; fwd.normalize();
  const lft = L('thigh_l').sub(L('thigh_r')); lft.y = 0; lft.normalize();
  const U = new V3(0, 1, 0);
  const D = (f: number, u: number, l: number) => fwd.clone().multiplyScalar(f).addScaledVector(U, u).addScaledVector(lft, l).normalize();
  const aim = (nm: string, ch: string, dir: THREE.Vector3) => {
    o.updateMatrixWorld(true); const b = B[nm], c = B[ch]; if (!b || !c) return;
    const cur = c.getWorldPosition(new V3()).sub(b.getWorldPosition(new V3())).normalize();
    const tgt = dir.clone().transformDirection(o.matrixWorld);
    const dq = new THREE.Quaternion().setFromUnitVectors(cur, tgt);
    const bw = b.getWorldQuaternion(new THREE.Quaternion()); const pw = b.parent!.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pw.invert().multiply(dq).multiply(bw));
  };
  aim('spine_01', 'spine_02', D(0.45, 0.89, 0)); aim('spine_02', 'spine_03', D(0.6, 0.8, 0)); aim('spine_03', 'neck_01', D(0.7, 0.72, 0)); aim('neck_01', 'Head', D(0.75, 0.66, 0));
  for (const [sd, k] of [['l', 1], ['r', -1]] as const) {
    aim('thigh_' + sd, 'calf_' + sd, D(0.95, 0.22, 0.12 * k)); aim('calf_' + sd, 'foot_' + sd, D(-0.78, -0.62, 0.0)); aim('foot_' + sd, 'ball_' + sd, D(0.7, -0.7, 0));
  }
  // 手：頭（電卓）の左右の面に、手のひら（白い手袋）をぴったりつける。腕は2本の骨の角度を逆算（ひじは下・前・外）
  o.updateMatrixWorld(true);
  const hb = B['Head']; const hm = hb.children.find((c: any) => c.name === 'dentakei_head') as THREE.Mesh | undefined;
  const glOf = (sd: string) => [...B['hand_' + sd].children, ...B['lowerarm_' + sd].children].find((c: any) => /glove/.test(c.name)) as THREE.Mesh | undefined;
  const gl = glOf('l'); const onArm = gl?.parent === B['lowerarm_l'];
  if (hm && gl) {
    hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox!.clone().applyMatrix4(hm.matrix);
    gl.geometry.computeBoundingBox(); const gs = gl.geometry.boundingBox!.getSize(new V3()).multiply(gl.scale);
    const grad = Math.min(gs.x, gs.z) * 0.42; const cy = bb.min.y + (bb.max.y - bb.min.y) * 0.42, cz = (bb.min.z + bb.max.z) / 2;
    const sides = [new V3(bb.max.x + grad, cy, cz), new V3(bb.min.x - grad, cy, cz)].map((v) => hb.localToWorld(v));
    const W = (n: string) => B[n].getWorldPosition(new V3());
    const toW = (v: THREE.Vector3) => v.clone().transformDirection(o.matrixWorld);
    const aimW = (nm: string, ch: string, dirW: THREE.Vector3, pt?: () => THREE.Vector3) => {
      o.updateMatrixWorld(true); const b = B[nm];
      const cur = (pt ? pt() : W(ch)).sub(W(nm)).normalize(); const dq = new THREE.Quaternion().setFromUnitVectors(cur, dirW.clone().normalize());
      const bw = b.getWorldQuaternion(new THREE.Quaternion()); const pw = b.parent!.getWorldQuaternion(new THREE.Quaternion());
      b.quaternion.copy(pw.invert().multiply(dq).multiply(bw));
    };
    for (const [sd, k] of [['l', 1], ['r', -1]] as const) {
      if (pose === 'squatHold' && sd === 'r') { aim('upperarm_r', 'lowerarm_r', D(0.55, -0.75, -0.35)); aim('lowerarm_r', 'hand_r', D(0.85, -0.2, 0.45)); continue; }
      o.updateMatrixWorld(true);
      const S = W('upperarm_' + sd); const T = sides.slice().sort((a, b) => a.distanceTo(W('clavicle_' + sd)) - b.distanceTo(W('clavicle_' + sd)))[0];
      const L1 = W('lowerarm_' + sd).distanceTo(S), gW = gl.position.length() * B['hand_' + sd].getWorldScale(new V3()).y; const gp = () => glOf(sd)!.getWorldPosition(new V3()); const L2 = onArm ? gp().distanceTo(W('lowerarm_' + sd)) : W('hand_' + sd).distanceTo(W('lowerarm_' + sd)) + gW;
      const dv = T.clone().sub(S); const d = Math.min(dv.length(), (L1 + L2) * 0.995); const dir = dv.normalize();
      const P = toW(D(0.35, -0.85, 0.4 * k)); const pp = P.sub(dir.clone().multiplyScalar(P.dot(dir))).normalize();
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const E = S.clone().addScaledVector(dir, a).addScaledVector(pp, h);
      aimW('upperarm_' + sd, 'lowerarm_' + sd, E.clone().sub(S)); aimW('lowerarm_' + sd, 'hand_' + sd, T.clone().sub(W('lowerarm_' + sd)), onArm ? gp : undefined);
    }
  }
  // 骨で曲げたあとの体の一番下を、地面（親の y=0）にそろえる
  if (umb) o.remove(umb);
  const box = new THREE.Box3().setFromObject(o, true);
  if (umb) o.add(umb);
  const par = o.parent; const pw0 = par ? par.getWorldPosition(new V3()) : new V3(); const ps = par ? par.getWorldScale(new V3()).y : 1;
  o.position.y = base - (box.min.y - pw0.y) / ps + 0.005;
  if (umb) {
    o.updateMatrixWorld(true);
    umb.visible = pose === 'squatHold';
    const h = L('hand_r'); umb.position.copy(h);
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), lft.clone().addScaledVector(fwd, 0.35).addScaledVector(U, -0.05).normalize()); umb.quaternion.copy(q);
    umb.scale.setScalar(L('thigh_l').distanceTo(L('calf_l')));
  }
};
// たたんだ傘（長さは太ももの長さを1とした大きさ。+y 方向にのびる）
const makeUmbrella = () => {
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: "#1f3f8f", roughness: 0.6 });
  const metal = new THREE.MeshStandardMaterial({ color: "#c8ccd2", metalness: 0.8, roughness: 0.3 });
  const handle = new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 0.5 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.0, 8), metal); shaft.position.y = 1.0; g.add(shaft);
  const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 1.3, 10), cloth); fold.position.y = 1.15; fold.rotation.z = Math.PI; g.add(fold);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.15, 8), metal); tip.position.y = 2.05; g.add(tip);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 16, Math.PI), handle); hook.position.set(-0.1, -0.05, 0); hook.rotation.z = Math.PI; g.add(hook);
  g.position.y = 0; g.traverse((m: any) => { if (m.isMesh) m.castShadow = true; });
  const w = new THREE.Group(); g.position.y = -0.15; w.add(g); return w;
};
// 靴をズボンのすそに合わせる。もとの形は、すそが靴底より7.4cm下まで突き抜け、横にも3.4cmずれている
// すそを靴の中に収まる長さに詰め、靴をすその真ん中へ動かし、足首には靴と同じ色の丸い詰め物を入れて、曲げたときのすき間をふさぐ
const HEM = { y0: -0.0745, y1: 0.16, lo: 0.07, x: 0.148, z: 0.092 };
const fitShoes = (o: THREE.Object3D, B: Record<string, THREE.Bone>) => {
  let sk: THREE.SkinnedMesh | undefined; o.traverse((m: any) => { if (m.isSkinnedMesh) sk = m; }); if (!sk) return;
  const ix = (n: string) => sk!.skeleton.bones.findIndex((b) => b.name === n);
  const g = sk.geometry.clone(); const P = g.attributes.position, J = g.attributes.skinIndex as THREE.BufferAttribute, W = g.attributes.skinWeight as THREE.BufferAttribute;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i); if (y > HEM.y1) continue;
    const sd = P.getX(i) < 0 ? "l" : "r", cx = HEM.x * (sd === "l" ? -1 : 1), k = (y - HEM.y0) / (HEM.y1 - HEM.y0), sh = 0.88 + 0.12 * k;
    P.setXYZ(i, cx + (P.getX(i) - cx) * sh, HEM.lo + (HEM.y1 - HEM.lo) * k, HEM.z + (P.getZ(i) - HEM.z) * sh);
    J.setXYZW(i, ix("calf_" + sd), ix("foot_" + sd), 0, 0); W.setXYZW(i, 1 - 0.5 * (1 - k), 0.5 * (1 - k), 0, 0);
  }
  sk.geometry = g;
  for (const [sd, k] of [["l", -1], ["r", 1]] as const) {
    const sh = B["foot_" + sd].children.find((c: any) => /shoe/.test(c.name)) as THREE.Mesh | undefined; if (!sh) continue;
    const inv = sk.skeleton.boneInverses[ix("foot_" + sd)]; const fw = inv.clone().invert();
    sh.geometry.computeBoundingBox(); const z = sh.geometry.boundingBox!.getSize(new THREE.Vector3()).toArray(); const mn = z.indexOf(Math.min(...z)), mx = z.indexOf(Math.max(...z)), md = 3 - mn - mx;
    const c = sh.position.clone().applyMatrix4(fw); c.x = HEM.x * k; c.y += z[mn] * 0.075; sh.position.copy(c.applyMatrix4(inv));
    const sc = sh.scale.toArray() as number[]; sc[mn] *= 1.15; sc[md] *= 1.1; sh.scale.set(sc[0], sc[1], sc[2]);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), sh.material); ball.position.set(HEM.x * k, 0.086, HEM.z).applyMatrix4(inv); ball.castShadow = true; ball.name = "ankle"; B["foot_" + sd].add(ball);
  }
};
export const Dentakei: React.FC<{ clip: string; t: number; p: [number, number, number]; ry?: number; s?: number; pose?: string; post?: Post; cuff?: boolean }> = ({ clip, t, p, ry = 0, s = 1, pose, post, cuff }) => {
  const g = useGltf("tk/dentakei.glb");
  const st = useMemo(() => {
    if (!g) return null;
    const o = SkeletonUtils.clone(g.scene) as THREE.Object3D;
    o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(o);
    const c = g.animations.find((a: any) => a.name === clip) ?? g.animations[0];
    mixer.clipAction(c).play();
    mixer.setTime(0); o.updateMatrixWorld(true);
    const bones: Record<string, THREE.Bone> = {}; o.traverse((m: any) => { if (m.isBone) bones[m.name] = m; });
    // cuff：手袋を袖口の真ん中に付ける。袖は前腕の骨から横に7.65cmずれているので、骨にそって付けると手がずれる。前腕と一緒に動かす
    if (cuff) for (const [sd, k] of [["l", -1], ["r", 1]] as const) {
      const gl = bones["hand_" + sd].children.find((c: any) => /glove/.test(c.name)); if (!gl) continue;
      bones["lowerarm_" + sd].add(gl); gl.position.set(0.0765 * k, 0.385, -0.012); gl.quaternion.identity(); gl.scale.set(0.96, 1, 0.96);
    }
    if (cuff) fitShoes(o, bones);
    const umb = makeUmbrella(); umb.visible = false; o.add(umb);
    const w = new THREE.Group(); w.add(o);
    return { o, w, mixer, dur: c.duration, bones, base: o.position.y, umb };
  }, [g, clip, cuff]);
  if (st) { st.mixer.setTime(pose ? 0 : t % st.dur); if (pose) poseDk(st.o, st.bones, pose, st.base, st.umb); else { st.o.position.y = st.base; st.umb.visible = false; } }
  if (st && post) { st.w.position.set(...p); st.w.rotation.set(0, ry, 0); st.w.scale.setScalar(s); st.w.updateMatrixWorld(true); post(st.w, st.bones); }
  return st ? <primitive object={st.w} position={p} rotation={[0, ry, 0]} scale={s} /> : null;
};

const Road: React.FC = () => {
  const lines = [];
  for (let i = -20; i < 20; i++) lines.push(<mesh key={i} position={[i * 4, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2, 0.15]} /><meshStandardMaterial color="#e8e8e8" /></mesh>);
  const posts = [];
  for (let i = -20; i < 20; i++) posts.push(<mesh key={"p" + i} position={[i * 2, 0.45, -4.2]} castShadow><boxGeometry args={[0.1, 0.9, 0.1]} /><meshStandardMaterial color="#b9bcc0" metalness={0.6} roughness={0.35} /></mesh>);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#5c6b3e" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[200, 7.5]} /><meshStandardMaterial color="#4a4d52" roughness={0.35} metalness={0.1} /></mesh>
      {lines}
      {posts}
      <mesh position={[0, 0.75, -4.2]} castShadow><boxGeometry args={[80, 0.3, 0.06]} /><meshStandardMaterial color="#cfd2d6" metalness={0.7} roughness={0.3} /></mesh>
    </group>
  );
};

export const SUIT: Outfit = { shirt: "#f2f2ef", pants: "#5d6168", shoes: "#1c1c1f", tie: "#26345e" };

const SHOTS: Record<string, { pos: [number, number, number]; look: [number, number, number]; fov: number }> = {
  side: { pos: [2.2, 1.6, 8.5], look: [0.3, 1.0, 0], fov: 40 },
  face: { pos: [2.1, 1.55, 3.6], look: [1.5, 1.3, 1.6], fov: 34 },
  cabin: { pos: [-2.25, 2.0, 1.35], look: [-0.4, 0.95, 0.05], fov: 42 },
  cabinWide: { pos: [-3.6, 1.5, 2.4], look: [-0.3, 0.9, 0], fov: 40 },
};

const DRV: { p: [number, number, number] } = { p: [-0.42, 0.0, 0.2] };

const RoundedBox: React.FC<{ args: [number, number, number]; radius: number; position?: [number, number, number]; rotation?: [number, number, number]; children?: React.ReactNode }> = ({ args, radius, position, rotation, children }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(args[0], args[1], args[2], 3, radius), [args[0], args[1], args[2], radius]);
  return <mesh geometry={geo} position={position} rotation={rotation} castShadow receiveShadow>{children}</mesh>;
};

// 車の中：座席・ハンドル・ダッシュボード（前は +z）
const Cabin: React.FC = () => {
  const seat = "#2a2b2e";
  return (
    <group>
      {[DRV.p[0], 0.42].map((x, i) => (
        <group key={i} position={[x, 0, DRV.p[2] - 0.35]}>
          <RoundedBox args={[0.5, 0.12, 0.52]} radius={0.04} position={[0, 0.42, 0.12]}><meshStandardMaterial color={seat} roughness={0.85} /></RoundedBox>
          <RoundedBox args={[0.5, 0.72, 0.12]} radius={0.05} position={[0, 0.82, -0.16]} rotation={[-0.18, 0, 0]}><meshStandardMaterial color={seat} roughness={0.85} /></RoundedBox>
          <RoundedBox args={[0.28, 0.18, 0.1]} radius={0.04} position={[0, 1.28, -0.24]}><meshStandardMaterial color={seat} roughness={0.85} /></RoundedBox>
        </group>
      ))}
      <RoundedBox args={[1.75, 0.3, 0.45]} radius={0.08} position={[0, 0.86, 0.72]}><meshStandardMaterial color="#1f2023" roughness={0.6} /></RoundedBox>
      <group position={[DRV.p[0], 0.88, 0.2]} rotation={[0.42, 0, 0]}>
        <mesh><torusGeometry args={[0.18, 0.022, 12, 40]} /><meshStandardMaterial color="#121214" roughness={0.5} /></mesh>
        <mesh><cylinderGeometry args={[0.05, 0.05, 0.04, 20]} /><meshStandardMaterial color="#121214" /></mesh>
      </group>
      <mesh position={[DRV.p[0], 0.88 - 0.41 * 0.17, 0.2 + 0.91 * 0.17]} rotation={[0.42 + Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.3, 10]} /><meshStandardMaterial color="#121214" /></mesh>
    </group>
  );
};

export const TkProto: React.FC<{ shot: string }> = ({ shot }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const S = SHOTS[shot] ?? SHOTS.side;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1080} height={1920} shadows linear={false}>
        <Look />
        <Cam {...S} />
        <hemisphereLight args={["#c9d2dc", "#4b5236", 0.9]} />
        <directionalLight position={[6, 12, 8]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
        <Road />
        {shot.startsWith("cabin") ? (
          <group>
            <Car url="tk/cars__NormalCar2.glb" p={[0, 0, 0]} ry={0} color="#c5c9ce" glass={0} />
            <Cabin />
            <Person url="tk/char/Superhero_Male_FullBody.gltf" clip="Driving_Loop" t={t} p={DRV.p} ry={0} hair="#1d1a18" hairUrl="tk/hair/Hair_SimpleParted.fbx" outfit={SUIT} slim />
          </group>
        ) : (
          <group>
            <Car url="tk/cars__NormalCar2.glb" p={[-0.6, 0, 0.2]} ry={Math.PI / 2} color="#c5c9ce" />
            <Car url="tk/cars__SUV.glb" p={[-9, 0, -1.8]} ry={-Math.PI / 2} />
            <Person url="tk/char/Superhero_Male_FullBody.gltf" clip="Idle_Talking_Loop" t={t} p={[1.5, 0, 1.6]} ry={-0.5} hair="#1d1a18" hairUrl="tk/hair/Hair_SimpleParted.fbx" outfit={SUIT} slim />
            <Dentakei clip="Idle_Talking_Loop" t={t} p={[0.2, 0, 2.2]} ry={Math.PI + 0.4} />
          </group>
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
