import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const palette = new Map<string, T.MeshStandardMaterial>();
export function paint(color: string, glow = false) {
  const key = color + glow;
  if (!palette.has(key))
    palette.set(
      key,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.82,
        flatShading: true,
        emissive: glow ? color : 0,
        emissiveIntensity: glow ? 0.78 : 0,
      }),
    );
  return palette.get(key)!;
}
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 16, 12),
  gem = new T.IcosahedronGeometry(1, 0);
export function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  color: string,
  x: number,
  y: number,
  z: number,
  glow = false,
) {
  const m = new T.Mesh(geometry, paint(color, glow));
  m.position.set(x, y, z);
  m.castShadow = !glow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function box(
  p: T.Object3D,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = mesh(p, cube, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function oval(
  p: T.Object3D,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  glow = false,
) {
  const m = mesh(p, ball, c, x, y, z, glow);
  m.scale.set(w, h, d);
  return m;
}
export function tube(p: T.Object3D, c: string, points: T.Vector3[], r: number, glow = false) {
  return mesh(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), Math.max(6, points.length * 2), r, 6, false),
    c,
    0,
    0,
    0,
    glow,
  );
}
export function cone(
  p: T.Object3D,
  c: string,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  s = 12,
) {
  return mesh(p, new T.ConeGeometry(r, h, s), c, x, y, z);
}
export function group(p: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
export function batch(root: T.Group) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const buckets = new Map<T.Material, { geos: T.BufferGeometry[]; shadow: boolean }>();
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    if (!g.attributes.uv)
      g.setAttribute(
        'uv',
        new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2),
      );
    g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
    const b = buckets.get(o.material) ?? { geos: [], shadow: o.castShadow };
    b.geos.push(g);
    buckets.set(o.material, b);
  });
  root.clear();
  for (const [mat, b] of buckets) {
    const m = new T.Mesh(mergeGeometries(b.geos)!, mat);
    m.castShadow = b.shadow;
    m.receiveShadow = true;
    root.add(m);
    b.geos.forEach((g) => g.dispose());
  }
}
export const treeX = 1.35;
const spruce = ['#1b6453', '#287563', '#235d4c', '#367f65', '#398b74'];
export function tree(p: T.Group) {
  const root = group(p, treeX, 0, -0.2);
  box(root, '#8e5a36', 0, 0.52, 0, 0.38, 1, 0.38);
  // Overlapping skirts curve inward between boughs and hang lower at their tips.
  for (let tier = 0; tier < 8; tier++) {
    const r = 1.77 - tier * 0.201,
      y = 0.72 + tier * 0.55,
      lobes = 14 - tier,
      n = lobes * 4,
      positions: number[] = [],
      colors: number[] = [];
    const vertex = (i: number, ring: number) => {
      const a = (i / n) * 2 * Math.PI + tier * 0.48,
        lobe = (1 + Math.cos((i * Math.PI) / 2)) / 2;
      const radius = r * [0.79, 0.83 + 0.17 * lobe, 0.72 + 0.09 * lobe, 0.42, 0.045][ring]!;
      const height = [0.06 - 0.18 * lobe, 0.14 - 0.23 * lobe, 0.44 - 0.14 * lobe, 0.77, 1.15][ring]!;
      return vec(Math.cos(a) * radius, y + height * (1 - tier * 0.042), Math.sin(a) * radius);
    };
    for (let i = 0; i < n; i++)
      for (let ring = 0; ring < 4; ring++) {
        const vs = [
          vertex(i, ring),
          vertex(i, ring + 1),
          vertex(i + 1, ring),
          vertex(i + 1, ring),
          vertex(i, ring + 1),
          vertex(i + 1, ring + 1),
        ];
        const color = new T.Color(spruce[(tier + Math.floor(i / 4)) % spruce.length]!).multiplyScalar(
          ring === 0 ? 0.73 : 1,
        );
        vs.forEach((v) => {
          positions.push(v.x, v.y, v.z);
          colors.push(color.r, color.g, color.b);
        });
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
    );
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  }
  const spiral = [];
  for (let i = 0; i <= 225; i++) {
    const t = i / 225,
      a = t * Math.PI * 2 * 5.7 + 0.7,
      r = 1.67 * (1 - t) + 0.115;
    const y = 0.9 + t * 4.18 + 0.115 * Math.cos(a * 2);
    const v = vec(Math.cos(a) * r, y, Math.sin(a) * r);
    spiral.push(v);
    if (i % 2 === 0) {
      const bulb = mesh(root, gem, i % 6 === 0 ? '#fff0aa' : '#ffd373', v.x, y - 0.026, v.z, true);
      bulb.scale.setScalar(i % 4 === 0 ? 0.055 : 0.043);
    }
  }
  tube(root, '#b68c49', spiral, 0.016);
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.185 : 0.42;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    if (i === 0) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  star.closePath();
  const topper = mesh(
    root,
    new T.ExtrudeGeometry(star, {
      depth: 0.115,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.038,
      bevelThickness: 0.05,
    }),
    '#ffc661',
    0,
    5.48,
    0,
    true,
  );
  topper.rotation.y = 0.18;
}
export function cat(parent: T.Object3D) {
  const root = group(parent),
    body = group(root),
    head = group(body, 0, 1.24, 0.34),
    ginger = '#d68443',
    light = '#f3c081',
    cream = '#ffdfae',
    stripe = '#a45230',
    pink = '#d98476';
  oval(body, ginger, 0, 0.7, -0.12, 0.47, 0.59, 0.65);
  oval(body, light, 0, 0.74, 0.27, 0.39, 0.5, 0.32);
  for (const s of [-1, 1]) {
    oval(body, ginger, s * 0.34, 0.43, -0.29, 0.25, 0.37, 0.38);
    oval(body, light, s * 0.34, 0.18, -0.15, 0.22, 0.15, 0.25);
    for (let j = 0; j < 3; j++) {
      const a = oval(body, stripe, s * (0.432 + j * 0.008), 0.76, -0.38 + j * 0.22, 0.032, 0.17, 0.054);
      a.rotation.x = -0.37;
    }
  }
  const paws = [-1, 1].map((s) => {
    const leg = group(body, s * 0.235, 0.8, 0.33);
    oval(leg, light, 0, -0.25, 0, 0.135, 0.32, 0.14);
    oval(leg, cream, 0, -0.51, 0.05, 0.15, 0.12, 0.19);
    return leg;
  });
  oval(head, ginger, 0, 0, 0, 0.52, 0.45, 0.43);
  for (const s of [-1, 1]) {
    const ear = cone(head, ginger, s * 0.34, 0.36, -0.045, 0.257, 0.6, 3);
    ear.rotation.z = -s * 0.22;
    ear.rotation.y = 0.02;
    const inside = cone(head, pink, s * 0.345, 0.4, 0.059, 0.15, 0.35, 3);
    inside.rotation.z = -s * 0.22;
    oval(head, cream, s * 0.187, -0.1, 0.327, 0.215, 0.158, 0.15);
    oval(head, '#e1c38a', s * 0.224, 0.075, 0.348, 0.113, 0.132, 0.066);
    oval(head, '#253b30', s * 0.224, 0.08, 0.398, 0.083, 0.101, 0.052);
    oval(head, '#fff5cd', s * 0.225 - 0.021, 0.118, 0.444, 0.023, 0.025, 0.014, true);
    for (let i = 0; i < 3; i++)
      tube(
        head,
        '#dfba8b',
        [
          vec(s * 0.22, -0.13 - i * 0.034, 0.45),
          vec(s * 0.43, -0.12 - i * 0.047, 0.455),
          vec(s * (0.58 + i * 0.025), -0.08 - i * 0.07, 0.39),
        ],
        0.009,
      );
    for (let j = 0; j < 2; j++) {
      const mark = oval(head, stripe, s * 0.433, -0.025 + j * 0.09, 0.18, 0.07, 0.032, 0.135);
      mark.rotation.z = s * 0.2;
    }
  }
  for (const s of [-1, 0, 1]) {
    const m = oval(head, stripe, s * 0.115, 0.292, 0.238, 0.035, 0.119, 0.078);
    m.rotation.x = -0.58;
    m.rotation.z = -s * 0.2;
  }
  oval(head, '#a85e50', 0, -0.065, 0.47, 0.079, 0.049, 0.043);
  tube(head, '#79503b', [vec(0, -0.1, 0.469), vec(0, -0.15, 0.467), vec(-0.049, -0.17, 0.462)], 0.012);
  tube(head, '#79503b', [vec(0, -0.15, 0.467), vec(0.024, -0.168, 0.465), vec(0.052, -0.166, 0.46)], 0.012);
  const tail = group(body, 0, 0.54, -0.58);
  const curve = new T.CatmullRomCurve3([
    vec(0, 0, 0),
    vec(-0.13, 0.14, -0.38),
    vec(-0.28, 0.49, -0.63),
    vec(-0.26, 0.84, -0.73),
    vec(-0.38, 1.04, -0.66),
    vec(-0.51, 1.02, -0.58),
  ]);
  for (let i = 0; i < 26; i++) {
    const v = curve.getPoint(i / 25),
      r = 0.137 - i * 0.0018;
    oval(tail, i > 22 ? cream : Math.floor(i / 4) % 2 ? stripe : ginger, v.x, v.y, v.z, r, r, r);
  }
  return { root, body, head, paws, tail };
}
