import * as T from 'three';
import { box, cone, oval, mesh, group, vec, tube, batch, tree } from './models';

function gift(
  p: T.Object3D,
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  col: string,
  ribbon: string,
  yaw: number,
) {
  const g = group(p, x, 0, z);
  g.rotation.y = yaw;
  box(g, col, 0, h / 2, 0, w, h, d);
  box(g, col, 0, h, 0, w + 0.035, 0.08, d + 0.035);
  box(g, ribbon, 0, h * 0.515, 0, w * 0.15, h * 1.04, d + 0.047);
  box(g, ribbon, 0, h * 0.52, 0, w + 0.05, h * 1.045, d * 0.13);
  for (const s of [-1, 1])
    tube(
      g,
      ribbon,
      [
        vec(0, h + 0.075, 0),
        vec(s * w * 0.19, h + 0.22, -0.03),
        vec(s * w * 0.22, h + 0.1, 0.075),
        vec(0, h + 0.075, 0),
      ],
      0.034,
    );
}
function fireplace(p: T.Group) {
  const g = group(p, -3.95, 0, -2.62);
  const stone = '#c29c77',
    trim = '#e1bb8f',
    bricks = ['#ac6950', '#94523e', '#9f5d46'];
  box(g, stone, 0, 0.2, 0.26, 3.8, 0.4, 1.51);
  box(g, '#5e3a32', 0, 1.15, 0, 3.24, 2.1, 1.02);
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 6; col++) {
      const x = (col - 2.5) * 0.51 + (row % 2) * 0.1;
      if (Math.abs(x) < 0.96 && row < 5) continue;
      box(g, bricks[(row + col) % 3]!, x, 0.52 + row * 0.256, 0.53, 0.49, 0.236, 0.13);
    }
  for (const s of [-1, 1]) {
    box(g, stone, s * 1.55, 1.28, 0.53, 0.41, 1.98, 0.44);
    box(g, trim, s * 1.55, 0.47, 0.54, 0.56, 0.27, 0.54);
  }
  box(g, stone, 0, 2.44, 0.18, 3.62, 0.31, 1.35);
  box(g, trim, 0, 2.65, 0.18, 3.96, 0.14, 1.48);
  box(g, '#332b29', 0, 0.98, 0.505, 1.97, 1.13, 0.09);
  for (let i = 0; i < 4; i++) {
    const log = box(g, '#613c2c', -0.51 + i * 0.34, 0.5, 0.75, 0.19, 0.19, 0.88);
    log.rotation.y = (i - 1.5) * 0.38;
  }
  const flames = group(g, 0, 0.54, 0.77);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.173,
      h = 0.4 + (1 - Math.abs(i - 4) / 5) * 0.59 + 0.14 * Math.cos(i * 13);
    const tongue = group(flames, x, 0, 0);
    const f = mesh(
      tongue,
      new T.ConeGeometry(0.19, h, 6),
      i % 2 ? '#ff8b38' : '#ffc35b',
      0,
      h * 0.5,
      0,
      true,
    );
    f.rotation.z = Math.sin(i) * 0.21;
    mesh(tongue, new T.ConeGeometry(0.125, h * 0.59, 6), '#ffdf83', 0, h * 0.27, 0.1, true);
  }
  for (const x of [-1.17, -0.41, 0.4]) {
    const sock = group(g, x, 2.42, 0.97);
    sock.rotation.z = -0.13;
    box(sock, '#f1dbb2', 0, 0, 0, 0.34, 0.15, 0.13);
    box(sock, '#a64338', 0, -0.27, 0, 0.27, 0.43, 0.12);
    oval(sock, '#b64f42', -0.095, -0.47, 0.005, 0.23, 0.121, 0.087);
  }
  for (const x of [-1.34, -1.03, 1.25]) {
    const h = 0.26 + (x + 1.4) * 0.06;
    box(g, '#f1d7a1', x, 2.73 + h / 2, 0.27, 0.14, h, 0.14);
    oval(g, '#ffd98a', x, 2.78 + h, 0.27, 0.045, 0.086, 0.045, true);
  }
  for (let i = 0; i < 34; i++) {
    const x = -1.85 + i * 0.112,
      y = 2.69 - 0.12 * Math.sin((i / 33) * Math.PI);
    oval(g, i % 2 ? '#335e47' : '#497351', x, y, 0.9, 0.13, 0.084, 0.085);
    if (i % 4 === 0) oval(g, '#aa4031', x, y - 0.035, 0.989, 0.052, 0.045, 0.046);
  }
  return flames;
}
function windowScene(p: T.Group) {
  const g = group(p, 0.05, 3.64, -3.97),
    w = 3.35,
    h = 2.62;
  box(g, '#253e53', 0, 0, 0, w, h, 0.14);
  oval(g, '#f9d79c', -0.83, 0.65, 0.082, 0.226, 0.226, 0.028, true);
  for (let i = 0; i < 40; i++) {
    const x = Math.sin(i * 37.69) * 1.57,
      y = Math.sin(i * 14.23 + 0.6) * 1.19;
    oval(g, '#d7e4dc', x, y, 0.082, 0.012 + (i % 3) * 0.008, 0.015 + (i % 3) * 0.008, 0.013, true);
  }
  for (let i = 0; i < 12; i++) {
    const x = -1.5 + i * 0.27,
      h = 0.44 + (Math.sin(i * 61) + 1) * 0.39;
    cone(g, '#53717a', x, -1.21 + h / 2, 0.11, 0.29, h, 3);
    const cap = cone(g, '#a2b7b2', x, -1.2 + h * 0.78, 0.14, 0.133, h * 0.43, 3);
    cap.rotation.y = 0.08;
  }
  for (const s of [-1, 1]) {
    box(g, '#aa8155', s * (w / 2 + 0.065), 0, 0.185, 0.16, h + 0.31, 0.27);
    box(g, '#bb9567', 0, s * (h / 2 + 0.055), 0.19, w + 0.33, 0.15, 0.28);
  }
  box(g, '#bf996b', 0, 0, 0.22, 0.094, h, 0.14);
  box(g, '#bf996b', 0, 0.03, 0.22, w, 0.085, 0.14);
  box(g, '#d4b28b', 0, -h / 2 - 0.14, 0.3, w + 0.52, 0.16, 0.53);
}
function rug(p: T.Group) {
  const g = group(p, 0.0, 0.035, 1.12),
    w = 7.65,
    d = 4.18;
  box(g, '#ba7456', 0, 0, 0, w, 0.035, d);
  box(g, '#883f39', 0, 0.021, 0, w - 0.12, 0.015, d - 0.12);
  for (const s of [-1, 1]) {
    for (const j of [0, 0.16, 0.27]) {
      box(
        g,
        j === 0.16 ? '#d89d72' : '#d7a986',
        0,
        0.036,
        s * (d / 2 - 0.12 - j),
        w - 0.24 - j * 2,
        0.012,
        j === 0.16 ? 0.066 : 0.029,
      );
      box(g, '#cf9976', s * (w / 2 - 0.12 - j), 0.036, 0, 0.035, 0.012, d - 0.24 - j * 2);
    }
    for (let i = 0; i < 44; i++)
      box(g, '#dfbf92', s * (w / 2 + 0.07), 0.0, -d / 2 + (i * d) / 43, 0.16, 0.023, 0.032);
  }
  for (let i = -5; i <= 5; i++)
    for (let j = -2; j <= 2; j++) {
      const x = i * 0.57 + (j % 2) * 0.25,
        z = j * 0.59;
      const diamond = box(g, '#ac6153', x, 0.04, z, 0.18, 0.01, 0.18);
      diamond.rotation.y = Math.PI / 4;
      if ((i + j) % 2 === 0) {
        const mid = box(g, '#d19870', x, 0.05, z, 0.07, 0.008, 0.07);
        mid.rotation.y = Math.PI / 4;
      }
    }
}
function armchair(p: T.Group) {
  const g = group(p, -6.45, 0, -0.55);
  g.rotation.y = 0.4;
  for (const x of [-0.65, 0.65])
    for (const z of [-0.51, 0.51]) {
      const foot = box(g, '#674b39', x, 0.23, z, 0.16, 0.46, 0.17);
      foot.rotation.z = -x * 0.09;
    }
  box(g, '#884139', 0, 0.52, 0, 1.66, 0.47, 1.42);
  oval(g, '#b2604d', 0, 0.77, 0.13, 0.83, 0.21, 0.76);
  const back = oval(g, '#9b4e43', 0, 1.19, -0.49, 0.95, 0.94, 0.33);
  back.rotation.x = -0.14;
  for (const x of [-0.79, 0.79]) {
    oval(g, '#ac5849', x, 0.96, 0.06, 0.24, 0.28, 0.8);
    oval(g, '#b96955', x, 1.06, 0.51, 0.25, 0.25, 0.24);
  }
  const cushion = box(g, '#d5a56f', 0.03, 1.15, -0.11, 0.82, 0.64, 0.24);
  cushion.rotation.z = -0.1;
  cushion.rotation.x = -0.17;
  for (const x of [-0.18, 0.18]) {
    const a = box(g, '#b27954', x, 1.15, 0.023, 0.065, 0.51, 0.015);
    a.rotation.z = -0.1;
  }
}
function picture(p: T.Group) {
  const g = group(p, -4, 4.14, -3.86);
  box(g, '#76563c', 0, 0, 0, 1.84, 1.66, 0.14);
  box(g, '#d4ae69', 0, 0, 0.075, 1.75, 1.57, 0.06);
  box(g, '#dcc598', 0, 0, 0.114, 1.56, 1.38, 0.05);
  box(g, '#59756d', 0, 0, 0.146, 1.38, 1.19, 0.025);
  oval(g, '#eed0a3', 0.31, 0.27, 0.174, 0.15, 0.15, 0.013);
  for (let i = 0; i < 5; i++) {
    const h = 0.37 + (i % 3) * 0.16;
    cone(g, i % 2 ? '#2d5347' : '#436556', -0.46 + i * 0.23, -0.52 + h / 2, 0.181, 0.22, h, 3);
  }
}
export function room(scene: T.Scene) {
  const fixtures = group(scene),
    f = fixtures;
  box(f, '#426556', 0, 4, -4.18, 30, 8.5, 0.3);
  for (let x = -13; x < 14; x += 0.5) {
    box(f, '#486c5c', x, 4.45, -4.018, 0.021, 5.4, 0.009);
    for (let j = 0; j < 7; j++) {
      const v = box(f, '#577461', x + 0.247, 1.98 + j * 0.69, -4.004, 0.065, 0.09, 0.015);
      v.rotation.z = 0.785;
    }
  }
  box(f, '#355647', 0, 0.8, -3.98, 30, 1.6, 0.15);
  box(f, '#769078', 0, 1.62, -3.89, 30, 0.11, 0.21);
  box(f, '#a58461', 0, 0.14, -3.87, 30, 0.25, 0.22);
  for (let x = -13; x < 13; x += 1.25) {
    for (const s of [-1, 1]) box(f, '#52715c', x + s * 0.49, 0.88, -3.87, 0.045, 1.12, 0.06);
    for (const y of [0.34, 1.41]) box(f, '#52715c', x, y, -3.87, 1.02, 0.04, 0.06);
  }
  box(f, '#745440', 0, -0.12, 3, 35, 0.18, 16);
  const wood = ['#b98359', '#c18b60', '#c7966c', '#b98460', '#c58f66'];
  for (let j = 0; j < 17; j++)
    for (let i = -4; i < 5; i++)
      box(
        f,
        wood[Math.abs(i * 11 + j * 7) % wood.length]!,
        i * 3.1 + (j % 2) * 1.55,
        -0.043,
        -3.69 + j * 0.62,
        3.08,
        0.08,
        0.605,
      );
  box(f, '#456654', -8.5, 4, 4, 0.28, 8.5, 16.5);
  box(f, '#345646', -8.32, 0.81, 4, 0.12, 1.6, 16.5);
  box(f, '#739078', -8.24, 1.62, 4, 0.15, 0.11, 16.5);
  box(f, '#a58461', -8.24, 0.14, 4, 0.15, 0.24, 16.5);
  windowScene(f);
  picture(f);
  const flames = fireplace(f);
  scene.attach(flames);
  armchair(f);
  rug(f);
  tree(f);
  gift(f, 2.79, 0.74, 0.91, 0.7, 0.72, '#b74937', '#edc887', -0.22);
  gift(f, 3.38, 0.16, 0.8, 1.06, 0.75, '#e5b97c', '#9e4838', 0.22);
  gift(f, 2.8, 1.56, 0.74, 0.41, 0.62, '#759880', '#f0c283', 0.09);
  gift(f, 0.82, -0.62, 0.83, 0.44, 0.7, '#c38f61', '#813d37', 0.27);
  const table = group(f, 4.85, 0, -2.44);
  box(table, '#a37750', 0, 1.21, 0, 1.38, 0.16, 1.01);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) box(table, '#8e6245', a * 0.54, 0.59, b * 0.36, 0.12, 1.18, 0.12);
  oval(table, '#bd9863', 0, 1.34, 0, 0.25, 0.07, 0.25);
  box(table, '#987746', 0, 1.7, 0, 0.085, 0.75, 0.085);
  mesh(table, new T.CylinderGeometry(0.31, 0.53, 0.62, 14), '#f4cd8a', 0, 2.27, 0, true);
  for (let i = 0; i < 3; i++) {
    const book = group(f, 3.54, 0.065 + i * 0.12, -2.16);
    book.rotation.y = i * 0.11;
    box(book, ['#844639', '#46665b', '#ae8657'][i]!, 0, 0, 0, 0.62, 0.107, 0.52);
    box(book, '#d4bc98', 0, 0, 0.017, 0.583, 0.069, 0.51);
  }
  batch(fixtures);
  const fire = new T.PointLight(0xff9a42, 11, 7, 2);
  fire.position.set(-4, 1.04, -0.96);
  scene.add(fire);
  const embers = Array.from({ length: 10 }, (_, i) =>
    oval(flames, i % 2 ? '#ffbd59' : '#ff963d', 0, 0, 0, 0.023, 0.042, 0.023, true),
  );
  const tongues = flames.children.filter((child) => child instanceof T.Group);
  return (time: number) => {
    tongues.forEach((tongue, i) => {
      const pulse = Math.sin(time * 5.2 + i * 1.6);
      tongue.scale.y = 0.91 + 0.24 * pulse + 0.13 * Math.sin(time * 8.3 + i);
      tongue.scale.x = 1.05 - 0.13 * pulse;
      tongue.rotation.z = 0.19 * Math.sin(time * 3.9 + i * 0.7);
    });
    embers.forEach((ember, i) => {
      const rise = (time * (0.54 + (i % 3) * 0.11) + i * 0.37) % 1;
      ember.position.set(
        Math.sin(i * 3.3) * 0.61 + Math.sin(time * 2 + i) * rise * 0.14,
        0.33 + rise * 1.03,
        0.07,
      );
      const size = 0.034 * Math.sin(rise * Math.PI);
      ember.scale.set(size, size * 1.6, size);
    });
    fire.intensity = 10 + Math.sin(time * 8) * 1.2 + Math.cos(time * 13) * 0.7;
  };
}
