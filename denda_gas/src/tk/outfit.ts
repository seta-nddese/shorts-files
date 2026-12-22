// 人のモデルに服（シャツ・ズボン・靴・ネクタイ）を足す
// 体の形を少しふくらませたコピーを、部位ごとに切り出して作る。
// 体と同じ骨（skeleton）にくっつけるので、動いてもずれない。
import * as THREE from "three";

export type Outfit = {
  shirt: string; // シャツの色
  pants: string; // ズボンの色
  shoes: string; // 靴の色
  tie?: string; // ネクタイの色（なしなら付けない）
  sleeve?: "long" | "none"; // none = タンクトップ（腕は肌のまま）
  shorts?: boolean; // 半ズボン（ひざ下は肌）
};

// 骨の名前 → 部位（0=肌 1=シャツ 2=ズボン 3=靴）
const partOf = (name: string, o: Outfit): number => {
  if (/neck/i.test(name)) return 1;
  if (/hand|thumb|index|middle|ring|pinky|Head/i.test(name)) return 0;
  if (/foot|ball/i.test(name)) return 3;
  if (/calf/i.test(name)) return o.shorts ? 0 : 2;
  if (/pelvis|thigh/i.test(name)) return 2;
  if (/upperarm|lowerarm/i.test(name)) return o.sleeve === "none" ? 0 : 1;
  if (/spine|clavicle/i.test(name)) return 1;
  return 0;
};

const findBody = (root: THREE.Object3D) => {
  let body: THREE.SkinnedMesh | null = null;
  root.traverse((m: any) => { if (m.isSkinnedMesh && /Superhero/i.test(m.material?.name ?? "")) body = m; });
  return body as THREE.SkinnedMesh | null;
};

export function addOutfit(root: THREE.Object3D, o: Outfit) {
  const b = findBody(root);
  if (!b) return;
  const geo = b.geometry as THREE.BufferGeometry;
  const si = geo.getAttribute("skinIndex"), sw = geo.getAttribute("skinWeight");
  const pos = geo.getAttribute("position");
  const n = pos.count;
  const bones = b.skeleton.bones;

  // 1) 同じ位置の頂点をまとめる（つなぎ目で穴が開かないように）
  const rep = new Int32Array(n);
  const key = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    const r = key.get(k);
    if (r === undefined) { key.set(k, i); rep[i] = i; } else rep[i] = r;
  }

  // 2) 部位を決める（骨ごとの重みの合計で）
  const part = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const w = [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) w[partOf(bones[si.getComponent(i, k)]?.name ?? "", o)] += sw.getComponent(i, k);
    if (w[3] > 0.25) part[i] = 3; // 足首まで靴
    else if (w[0] > 0.5) part[i] = 0;
    else part[i] = w[1] >= w[2] ? 1 : 2;
  }
  for (let i = 0; i < n; i++) part[i] = part[rep[i]];

  const idx = geo.index ? Array.from(geo.index.array as ArrayLike<number>) : Array.from({ length: n }, (_, i) => i);
  const lists: number[][] = [[], [], [], []];
  for (let t = 0; t < idx.length; t += 3) {
    const ps = [part[idx[t]], part[idx[t + 1]], part[idx[t + 2]]];
    const cloth = ps.filter((x) => x > 0);
    if (cloth.length < 2) continue; // ほとんど肌の三角形は肌のまま
    lists[Math.max(...cloth)].push(idx[t], idx[t + 1], idx[t + 2]);
  }

  const off = [0, 0.012, 0.016, 0.014];
  const colors = [null, o.shirt, o.pants, o.shoes];
  const rough = [1, 0.85, 0.8, 0.45];

  for (const c of [1, 2, 3]) {
    const L = lists[c];
    if (!L.length) continue;
    // まとめた頂点でのつながり
    const nb = new Map<number, Set<number>>();
    const add = (a: number, x: number) => { if (!nb.has(a)) nb.set(a, new Set()); nb.get(a)!.add(x); };
    for (let t = 0; t < L.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = rep[L[t + k]];
      add(a, rep[L[t + (k + 1) % 3]]); add(a, rep[L[t + (k + 2) % 3]]);
    }
    // 境目（ほかの部位にも使われている頂点）は動かさない
    const border = new Set<number>();
    for (let t = 0; t < idx.length; t += 3) {
      const tri = [idx[t], idx[t + 1], idx[t + 2]];
      const inThis = tri.every((v) => nb.has(rep[v]));
      if (!inThis) for (const v of tri) if (nb.has(rep[v])) border.add(rep[v]);
    }
    const P = new Map<number, THREE.Vector3>();
    for (const r of nb.keys()) P.set(r, new THREE.Vector3(pos.getX(r), pos.getY(r), pos.getZ(r)));
    // なめらかに（弱め）
    for (let it = 0; it < 3; it++) {
      const next = new Map<number, THREE.Vector3>();
      for (const [r, s] of nb) {
        const p = P.get(r)!;
        if (border.has(r)) { next.set(r, p.clone()); continue; }
        const avg = new THREE.Vector3(); for (const j of s) avg.add(P.get(j)!); avg.multiplyScalar(1 / s.size);
        next.set(r, p.clone().lerp(avg, 0.5));
      }
      for (const [r, v] of next) P.set(r, v);
    }
    // 法線（まとめた頂点で計算）
    const N = new Map<number, THREE.Vector3>();
    for (const r of nb.keys()) N.set(r, new THREE.Vector3());
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3();
    for (let t = 0; t < L.length; t += 3) {
      const a = P.get(rep[L[t]])!, bb = P.get(rep[L[t + 1]])!, cc = P.get(rep[L[t + 2]])!;
      e1.subVectors(bb, a); e2.subVectors(cc, a); fn.crossVectors(e1, e2);
      N.get(rep[L[t]])!.add(fn); N.get(rep[L[t + 1]])!.add(fn); N.get(rep[L[t + 2]])!.add(fn);
    }
    for (const v of N.values()) v.normalize();
    // 外へふくらませる（元の体より内側に入らないように）
    const F = new Map<number, THREE.Vector3>();
    for (const [r, p] of P) {
      const nn = N.get(r)!;
      const orig = new THREE.Vector3(pos.getX(r), pos.getY(r), pos.getZ(r));
      const inside = Math.max(0, orig.clone().sub(p).dot(nn));
      F.set(r, p.clone().addScaledVector(nn, inside + off[c]));
    }
    const p2 = new Float32Array(n * 3), n2 = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const f = F.get(rep[i]); const nn = N.get(rep[i]);
      if (f) { p2[i * 3] = f.x; p2[i * 3 + 1] = f.y; p2[i * 3 + 2] = f.z; }
      if (nn) { n2[i * 3] = nn.x; n2[i * 3 + 1] = nn.y; n2[i * 3 + 2] = nn.z; }
    }
    const g2 = new THREE.BufferGeometry();
    g2.setAttribute("position", new THREE.BufferAttribute(p2, 3));
    g2.setAttribute("normal", new THREE.BufferAttribute(n2, 3));
    g2.setAttribute("skinIndex", si.clone());
    g2.setAttribute("skinWeight", sw.clone());
    g2.setIndex(L);
    const mat = new THREE.MeshStandardMaterial({ color: colors[c]!, roughness: rough[c], metalness: 0 });
    const sm = new THREE.SkinnedMesh(g2, mat);
    sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
    sm.position.copy(b.position); sm.quaternion.copy(b.quaternion); sm.scale.copy(b.scale);
    b.parent!.add(sm);
    sm.bind(b.skeleton, b.bindMatrix);
  }
}

// ネクタイ：胸の形に沿った1枚の板を作り、胸の骨（spine_03）にくっつける
export function addTie(root: THREE.Object3D, color: string) {
  root.updateMatrixWorld(true);
  const bone = (nm: string) => { let x: any = null; root.traverse((m: any) => { if (m.isBone && m.name === nm) x = m; }); return x as THREE.Bone | null; };
  const chest = bone("spine_03"), neck = bone("neck_01"), sp1 = bone("spine_01");
  const body = findBody(root);
  if (!chest || !neck || !sp1 || !body) return;
  // ほかの服（シャツ）にも当てて、表面を探す
  const targets: THREE.Object3D[] = [];
  body.parent!.traverse((m: any) => { if (m.isMesh) targets.push(m); });
  const Nw = new THREE.Vector3().setFromMatrixPosition(neck.matrixWorld);
  const Pw = new THREE.Vector3().setFromMatrixPosition(sp1.matrixWorld);
  const ray = new THREE.Raycaster();
  const front = (x: number, y: number) => {
    ray.set(new THREE.Vector3(x, y, Nw.z + 5), new THREE.Vector3(0, 0, -1));
    const h = ray.intersectObjects(targets, false)[0];
    return h ? h.point.z : Nw.z + 0.12;
  };
  const top = Nw.y + 0.005, bot = Pw.y - 0.01;
  const rows = 20;
  const verts: number[] = [], index: number[] = [];
  const cols = 5;
  for (let i = 0; i <= rows; i++) {
    const f = i / rows;
    const y = top - (top - bot) * f;
    const w = f < 0.09 ? 0.026 - 0.05 * f : 0.02 + 0.03 * f; // 上は結び目（台形）、下へ広がる
    for (let j = 0; j < cols; j++) {
      const u = j / (cols - 1) * 2 - 1;
      let yy = y;
      if (i === rows) yy = y - 0.035 * (1 - Math.abs(u)); // とがった先
      const x = Nw.x + u * w;
      verts.push(x, yy, front(x, yy) + 0.01 + 0.012 * f + (f < 0.09 ? 0.012 : 0) + 0.004 * (1 - u * u));
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols - 1; j++) {
    const a = i * cols + j, b2 = a + 1, c = a + cols, d = c + 1;
    index.push(a, c, b2, b2, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  g.setIndex(index); g.computeVertexNormals();
  // 体と同じ骨で動かす（上は胸、下へ行くほどおなか・腰の骨）
  const bi = (nm: string) => body.skeleton.bones.findIndex((b) => b.name === nm);
  const i3 = bi("spine_03"), i2 = bi("spine_02"), i1 = bi("spine_01");
  const sIdx: number[] = [], sW: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const f = i / rows; const a = Math.min(1, Math.max(0, (f - 0.35) / 0.4)); const b3 = Math.min(1, Math.max(0, (f - 0.8) / 0.2));
    for (let j = 0; j < cols; j++) { sIdx.push(i3, i2, i1, 0); sW.push(1 - a, a * (1 - b3), a * b3, 0); }
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(sIdx, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sW, 4));
  g.applyMatrix4(new THREE.Matrix4().copy(body.matrixWorld).invert());
  const m = new THREE.SkinnedMesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color('#8090c0'), side: THREE.DoubleSide }));
  m.castShadow = true; m.frustumCulled = false;
  m.position.copy(body.position); m.quaternion.copy(body.quaternion); m.scale.copy(body.scale);
  body.parent!.add(m);
  m.bind(body.skeleton, body.bindMatrix);
}

// 襟と袖口：骨にリングを付けて、服の端のギザギザをかくす
export function addCuffs(root: THREE.Object3D, color: string, belt = '#1b1714') {
  const bones: Record<string, THREE.Bone> = {};
  root.traverse((m: any) => { if (m.isBone) bones[m.name] = m; });
  let mat = new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide });
  const ring = (parent: THREE.Bone | undefined, at: THREE.Vector3, axis: THREE.Vector3, r1: number, r2: number, h: number) => {
    if (!parent) return;
    const g = new THREE.CylinderGeometry(r1, r2, h, 28, 1, true);
    const m = new THREE.Mesh(g, mat); m.castShadow = true;
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
    m.position.copy(at);
    // 骨の大きさ（cm→m の倍率など）を打ち消す
    const ws = new THREE.Vector3(); parent.updateWorldMatrix(true, false); parent.getWorldScale(ws);
    const rs = new THREE.Vector3(); root.getWorldScale(rs);
    m.scale.setScalar(rs.x / ws.x);
    parent.add(m);
  };
  const neck = bones['neck_01'], head = bones['Head'];
  if (neck && head) ring(neck, head.position.clone().multiplyScalar(0.92), head.position.clone(), 0.074, 0.082, 0.085);
  // 首の後ろ側：骨より少し後ろに、もう1つ輪を足す
  if (neck && head) {
    const bq = neck.getWorldQuaternion(new THREE.Quaternion()).invert(), rq = root.getWorldQuaternion(new THREE.Quaternion());
    const ws = neck.getWorldScale(new THREE.Vector3()).x, rs = root.getWorldScale(new THREE.Vector3()).x;
    const back = new THREE.Vector3(0, 0, -1).applyQuaternion(rq).applyQuaternion(bq).multiplyScalar((0.022 * rs) / ws);
    ring(neck, head.position.clone().multiplyScalar(0.85).add(back), head.position.clone(), 0.076, 0.088, 0.1);
  }
  const pel = bones['pelvis'], sp1 = bones['spine_01'];
  if (pel && sp1) {
    const bm = new THREE.MeshStandardMaterial({ color: belt, roughness: 0.4, metalness: 0.1, side: THREE.DoubleSide });
    const keep = mat; mat = bm;
    const sp2 = bones['spine_02']; ring(sp1, sp2 ? sp2.position.clone().multiplyScalar(0.35) : new THREE.Vector3(), sp2 ? sp2.position.clone() : new THREE.Vector3(0, 1, 0), 0.148, 0.15, 0.05);
    mat = keep;
  }
  for (const sd of ['l', 'r']) {
    const la = bones['lowerarm_' + sd], h = bones['hand_' + sd];
    if (la && h) ring(la, h.position.clone().multiplyScalar(0.98), h.position.clone().negate(), 0.05, 0.053, 0.1);
  }
}
