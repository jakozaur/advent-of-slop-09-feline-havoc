import * as T from 'three';
import { cat, group, mesh, oval, treeX, vec } from './models';
import { room } from './room';
import { Shards } from './shards';

export const shots = ['Living room', 'Rug level', 'Ornament watch'];
const startingTreats = 3;
export const voiceSpeed = 0.35;
const placements = [
  [-1.17, 1.08],
  [-0.42, 1.13],
  [0.43, 1.02],
  [1.16, 1.21],
  [-1.22, 2.01],
  [-0.28, 1.95],
  [0.81, 1.98],
  [-0.91, 2.82],
  [0.14, 2.9],
  [1.12, 2.91],
  [-0.55, 3.8],
  [0.63, 3.86],
] as const;
const colors = [
  '#d04b3d',
  '#f3ad50',
  '#9abcb2',
  '#d35f43',
  '#d99c44',
  '#a83636',
  '#eee0b9',
  '#d56041',
  '#e3b364',
  '#9ac5b9',
  '#c74139',
  '#dca655',
];
const phaseSeconds = {
  stalk: 2.6,
  crouch: 1.55,
  jump: 0.62,
  land: 0.44,
  retreat: 1.15,
  dodge: 1.75,
  flee: 3.2,
  snack: 5,
};
type Phase = keyof typeof phaseSeconds;
export class Simulation {
  readonly renderer: T.WebGLRenderer;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(36, 1, 0.1, 80);
  private kitty = cat(this.scene);
  private animateFire = room(this.scene);
  private shards = new Shards(this.scene, placements.length);
  private swats = 0;
  private branchShake = 0;
  private balls = placements.map(([angle, y], i) => {
    const g = group(this.scene);
    const r = 1.79 - (y - 0.75) * 0.316;
    g.position.set(treeX + Math.sin(angle) * r, y, -0.2 + Math.cos(angle) * r);
    const size = 0.139 + (i % 3) * 0.016;
    oval(g, colors[i]!, 0, 0, 0, size, size * 1.08, size);
    const ring = mesh(g, new T.TorusGeometry(size * 0.984, 0.012, 5, 24), '#f2cd88', 0, -0.013, 0);
    ring.rotation.x = Math.PI / 2;
    mesh(g, new T.CylinderGeometry(0.047, 0.054, 0.072, 9), '#d9b670', 0, size * 1.08 + 0.012, 0);
    mesh(g, new T.CylinderGeometry(0.008, 0.008, 0.18, 4), '#aa986b', 0, size * 1.08 + 0.12, 0);
    return { g, home: g.position.clone(), hanging: true, fall: 0, duration: 1, dx: 0, color: colors[i]! };
  });
  private snack = group(this.scene);
  private snackFrom = vec(0, 0, 0);
  private snackEnd = vec(0, 0, 0);
  private from = vec(0, 0, 0);
  private to = vec(0, 0, 0);
  private launch = vec(0, 0, 0);
  private target = 0;
  private phase: Phase = 'stalk';
  private progress = 0;
  private age = 0;
  private shotTimer = 0;
  shot = 0;
  private raycaster = new T.Raycaster();
  private firstTap = new T.Vector2();
  running = false;
  left = 60;
  treats = startingTreats;
  intact = 12;
  event = '';
  constructor(private view: HTMLElement) {
    this.renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.scene.background = new T.Color('#507263');
    this.scene.add(new T.HemisphereLight(0xffedcd, 0xc0ad99, 1.75));
    const key = new T.DirectionalLight(0xffe6c6, 2.15);
    key.position.set(-4.3, 9.8, 5.6);
    key.castShadow = true;
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, far: 28 });
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.normalBias = 0.021;
    key.shadow.bias = -0.0002;
    this.scene.add(key, new T.AmbientLight(0xffecd4, 0.27));
    const rim = new T.DirectionalLight(0xa6cde8, 0.85);
    rim.position.set(1, 5, -3);
    this.scene.add(rim);
    this.kitty.root.scale.setScalar(1.17);
    for (let i = 0; i < 3; i++) {
      const kibble = mesh(
        this.snack,
        new T.IcosahedronGeometry(0.081, 0),
        '#944c2c',
        i * 0.102,
        0,
        Math.sin(i * 3) * 0.11,
      );
      kibble.scale.y = 0.68;
    }
    this.snack.visible = false;
    this.view.append(this.renderer.domElement);
    this.kitty.root.position.set(-1.22, 0.06, 1.38);
    this.kitty.root.rotation.y = 0.72;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(view);
  }
  private resize() {
    const w = this.view.clientWidth,
      h = this.view.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.frameCamera();
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
  }
  private frameCamera() {
    const narrow = Math.max(0, Math.min(1, (1.9 - this.camera.aspect) / 0.95));
    const target = [vec(-0.15, 2.68, -0.17), vec(0.28, 1.86, 0.24), vec(0.73, 2.18, 0.18)][this.shot]!;
    const eye = [vec(2.4, 4.14, 11.25), vec(-4.75, 2.05, 8.15), vec(5.65, 5.35, 7.88)][this.shot]!;
    target.x += narrow * 0.42;
    this.camera.position.copy(eye);
    this.camera.lookAt(target);
    this.camera.fov = [33.8, 37, 37][this.shot]! + narrow * 6;
    this.camera.updateProjectionMatrix();
  }
  private cycleCamera() {
    this.shot = (this.shot + 1) % shots.length;
    this.shotTimer = 0;
    this.frameCamera();
  }
  start() {
    this.running = true;
    this.left = 60;
    this.treats = startingTreats;
    this.intact = 12;
    this.snack.visible = false;
    this.event = '';
    this.shotTimer = 0;
    this.shards.reset();
    this.swats = 0;
    this.branchShake = 0;
    for (const b of this.balls) {
      b.hanging = true;
      b.fall = 0;
      b.g.visible = true;
      b.g.position.copy(b.home);
      b.g.rotation.set(0, 0, 0);
    }
    this.kitty.root.position.set(-1.22, 0.06, 1.38);
    this.kitty.root.rotation.y = 0.85;
    this.kitty.body.rotation.set(0, 0, 0);
    this.beginStalk();
  }
  private enter(p: Phase) {
    this.phase = p;
    this.progress = 0;
    this.from.copy(this.kitty.root.position);
  }
  private beginStalk() {
    const options = this.balls.map((b, i) => (b.hanging ? i : -1)).filter((i) => i >= 0);
    if (!options.length) return;
    const different = options.filter((i) => i !== this.target);
    const candidates = different.length ? different : options;
    this.target = candidates[T.MathUtils.randInt(0, candidates.length - 1)]!;
    const home = this.balls[this.target]!.home;
    this.launch.set(home.x * 0.87 + 0.13, 0.06, home.z + 0.82);
    this.to.copy(this.launch);
    this.enter('stalk');
  }
  private away() {
    const x = this.kitty.root.position.x > treeX ? -0.66 : -1.4;
    this.to.set(x + Math.random() * 0.8, 0.06, 1.55 + Math.random() * 0.52);
    this.enter('retreat');
  }
  get dodging() {
    return this.running && this.phase === 'dodge';
  }
  tapCat(clientX: number, clientY: number) {
    if (!this.running || this.left <= 0) return;
    if (this.phase !== 'stalk' && this.phase !== 'crouch' && !this.dodging) return;
    // The second tap only counts after the cat has reached a different spot.
    if (this.dodging && this.progress < 0.6) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const pointer = new T.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((clientY - rect.top) / rect.height) * 2,
    );
    if (this.dodging && pointer.distanceToSquared(this.firstTap) < 0.045 ** 2) return;
    this.raycaster.setFromCamera(pointer, this.camera);
    if (!this.raycaster.intersectObject(this.kitty.root, true).length) return;
    const fleeing = this.dodging;
    if (!fleeing) this.firstTap.copy(pointer);
    const spots = [
      vec(-1.45, 0.06, 1.53),
      vec(-0.65, 0.06, 2.45),
      vec(0.75, 0.06, 2.22),
      vec(2.15, 0.06, 2.1),
    ];
    const projectedSpots = spots.map((spot) => {
      const screen = spot
        .clone()
        .add(vec(0, 1, 0))
        .project(this.camera);
      return {
        spot,
        visible: Math.abs(screen.x) < 0.83 && Math.abs(screen.y) < 0.8,
        lateralGap: Math.abs(screen.x - pointer.x) * this.camera.aspect,
      };
    });
    const visible = projectedSpots.filter((candidate) => candidate.visible);
    const pool = visible.length ? visible : projectedSpots;
    const separated = pool.filter((candidate) => candidate.lateralGap > 0.38);
    const destination = separated.length
      ? separated[T.MathUtils.randInt(0, separated.length - 1)]!
      : pool.reduce((a, b) => (a.lateralGap > b.lateralGap ? a : b));
    this.to.copy(destination.spot);
    this.enter(fleeing ? 'flee' : 'dodge');
    this.event = fleeing
      ? 'Shoo! The cat is staying away for a moment.'
      : 'The cat dodged. Tap him in his new spot!';
  }
  treat() {
    if (!this.running || this.left <= 0 || this.treats <= 0 || this.phase === 'snack') return false;
    this.treats--;
    this.enter('snack');
    this.snackEnd.set(-1.39 + Math.random() * 0.64, 0.12, 2.2);
    this.snackFrom.copy(this.snackEnd).add(vec(-0.8, 2.8, 1.4));
    this.snack.visible = true;
    this.to.copy(this.snackEnd).add(vec(0.31, -0.06, -0.26));
    this.event = 'Snack break. Five seconds of peace.';
    return true;
  }
  get eating() {
    return this.phase === 'snack' && this.running;
  }
  get warning() {
    return this.phase === 'crouch' && this.running && this.left > 0;
  }
  private face(point: T.Vector3, dt: number) {
    const p = this.kitty.root.position,
      yaw = Math.atan2(point.x - p.x, point.z - p.z);
    const delta = yaw - this.kitty.root.rotation.y;
    this.kitty.root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 9);
  }
  private dislodge(index: number, delay: number) {
    const ball = this.balls[index]!;
    ball.hanging = false;
    ball.fall = -delay;
    ball.duration = 1.18 + ball.home.y * 0.11;
    ball.dx = (ball.home.x > treeX ? 1 : -1) * (0.32 + Math.random() * 0.6);
  }
  private swat() {
    this.dislodge(this.target, 0);
    this.branchShake = 1;
    this.swats++;
    if (this.swats % 3 === 0) {
      const home = this.balls[this.target]!.home;
      const neighbor = this.balls
        .filter((b) => b.hanging)
        .sort((a, b) => a.home.distanceToSquared(home) - b.home.distanceToSquared(home))[0];
      if (neighbor) {
        this.dislodge(this.balls.indexOf(neighbor), 0.48);
        this.event = 'Double swat! Two ornaments are coming down.';
        return;
      }
    }
    this.event = 'Loose ornament! Catch it before it hits the floor.';
  }
  private get nextCatch() {
    let next;
    for (const ball of this.balls) {
      if (ball.hanging || !ball.g.visible || ball.fall < 0) continue;
      if (!next || ball.duration - ball.fall < next.duration - next.fall) next = ball;
    }
    return next;
  }
  catchMarker() {
    const ball = this.nextCatch;
    if (!this.running || !ball) return;
    const pos = ball.g.position.clone().project(this.camera);
    return { x: (1 + pos.x) * 50, y: (1 - pos.y) * 50 };
  }
  catchOrnament() {
    const ball = this.nextCatch;
    if (!this.running || !ball) return;
    ball.hanging = true;
    ball.fall = 0;
    ball.g.position.copy(ball.home);
    ball.g.rotation.set(0, 0, 0);
    this.event = 'Caught! Back on the tree.';
  }
  private step(dt: number, slow: boolean) {
    this.age += dt;
    const k = this.kitty;
    k.tail.rotation.z = Math.sin(this.age * 2.7) * 0.18;
    k.tail.rotation.y = Math.sin(this.age * 2.1) * 0.19;
    k.head.rotation.z = Math.sin(this.age * 1.8) * 0.047;
    this.animateFire(this.age);
    k.paws.forEach((p) => (p.rotation.x = 0));
    if (this.running && this.left > 0) {
      this.left = Math.max(0, this.left - dt);
      const step = slow && !this.eating ? dt * voiceSpeed : dt;
      this.progress += step;
      const t = Math.min(1, this.progress / phaseSeconds[this.phase]);
      const ease = t * t * (3 - 2 * t),
        home = this.balls[this.target]!.home;
      k.body.rotation.x = 0;
      k.body.position.y = 0;
      k.head.rotation.x = 0;
      if (this.phase === 'stalk' || this.phase === 'retreat') {
        this.face(this.to, step);
        k.root.position.lerpVectors(this.from, this.to, ease);
        k.body.position.y = 0.045 * Math.abs(Math.sin(t * Math.PI * 7));
        k.paws.forEach((p, i) => (p.rotation.x = Math.sin(t * Math.PI * 8 + i * Math.PI) * 0.34));
        if (t === 1) {
          if (this.phase === 'stalk') this.enter('crouch');
          else this.beginStalk();
        }
      } else if (this.phase === 'dodge' || this.phase === 'flee') {
        const travel = Math.min(1, this.progress / (this.dodging ? 0.6 : 0.85));
        if (travel < 1) this.face(this.to, step);
        k.root.position.lerpVectors(this.from, this.to, travel * travel * (3 - 2 * travel));
        k.body.position.y = Math.abs(Math.sin(travel * Math.PI * 3)) * 0.14;
        k.paws.forEach((paw, i) => (paw.rotation.x = Math.sin(travel * Math.PI * 6 + i * Math.PI) * 0.5));
        if (travel === 1) this.face(home, step);
        if (t === 1) {
          if (this.dodging) {
            this.launch.copy(k.root.position);
            this.enter('jump');
          } else this.beginStalk();
        }
      } else if (this.phase === 'crouch') {
        this.face(home, step);
        k.body.position.y = -0.12 * t;
        k.body.rotation.x = 0.1 * t;
        k.head.rotation.x = -0.19;
        if (t === 1) this.enter('jump');
      } else if (this.phase === 'jump') {
        const reach = vec(home.x, Math.max(0.15, home.y - 1.05), home.z + 0.24);
        k.root.position.lerpVectors(this.from, reach, ease);
        k.root.position.y += Math.sin(t * Math.PI) * 0.46;
        k.body.rotation.x = -0.34 * Math.sin((t * Math.PI) / 2);
        k.paws[0]!.rotation.x = -2.3 * t;
        if (t === 1) {
          this.swat();
          this.enter('land');
        }
      } else if (this.phase === 'land') {
        k.root.position.lerpVectors(this.from, this.launch, t * t);
        k.paws[0]!.rotation.x = -2.3 * (1 - t);
        if (t === 1) this.away();
      } else {
        const travel = Math.min(1, this.progress / 1.1);
        this.face(this.snackEnd, dt);
        k.root.position.lerpVectors(this.from, this.to, travel);
        const toss = Math.min(1, this.progress / 0.53);
        this.snack.position.lerpVectors(this.snackFrom, this.snackEnd, toss);
        this.snack.position.y += Math.sin(toss * Math.PI) * 0.6;
        if (travel === 1) {
          k.head.rotation.x = 0.52 + Math.sin(this.age * 9) * 0.11;
          k.body.rotation.x = 0.15;
        }
        if (t === 1) {
          this.snack.visible = false;
          this.beginStalk();
        }
      }
      this.shotTimer += dt;
      if (
        !this.dodging &&
        this.shotTimer > 8 &&
        this.phase !== 'jump' &&
        this.phase !== 'crouch' &&
        !this.nextCatch
      ) {
        this.cycleCamera();
      }
    } else {
      k.head.rotation.y = Math.sin(this.age * 0.67) * 0.14;
      k.body.position.y = 0.012 * Math.sin(this.age * 2);
    }
    this.branchShake *= Math.exp(-dt * 2.8);
    for (const b of this.balls) {
      if (!b.g.visible) continue;
      if (b.hanging) {
        const swing = this.branchShake * Math.sin(this.age * 19 + b.home.x);
        b.g.position.x = b.home.x + swing * 0.12;
        b.g.rotation.z = Math.sin(this.age * 1.8 + b.home.y) * 0.025 + swing * 0.36;
        continue;
      }
      b.fall += dt;
      const t = Math.max(0, Math.min(1, b.fall / b.duration));
      b.g.position.set(
        b.home.x + b.dx * t,
        b.home.y * (1 - t) + 0.14 * t + 4 * t * (1 - t) * 0.78,
        b.home.z + 1.5 * t,
      );
      b.g.rotation.set(2.2 * t, 0, 5.7 * t);
      if (t === 1) {
        b.g.visible = false;
        this.shards.burst(b.g.position, b.color);
        this.intact--;
        this.event = 'Shattered! One ornament lost.';
      }
    }
    this.shards.update(dt);
    if (
      this.running &&
      (this.left <= 0 || !this.intact) &&
      !this.balls.some((b) => !b.hanging && b.g.visible)
    ) {
      this.running = false;
      this.snack.visible = false;
    }
  }
  update(elapsed: number, slow: boolean) {
    let remaining = elapsed;
    while (remaining > 0) {
      const dt = Math.min(0.08, remaining);
      this.step(dt, slow);
      remaining -= dt;
    }
    this.renderer.render(this.scene, this.camera);
  }
}
