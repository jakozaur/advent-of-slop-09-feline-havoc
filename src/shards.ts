import * as T from 'three';

// A thin, uneven chip with a pale cut edge. All debris shares one draw call.
function glassChip() {
  const shape = new T.Shape();
  shape.moveTo(-0.74, -0.5);
  shape.lineTo(0.35, -0.61);
  shape.lineTo(0.83, 0.18);
  shape.lineTo(-0.25, 0.76);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: false });
  const normals = geometry.getAttribute('normal');
  const tones = [];
  for (let i = 0; i < normals.count; i++) {
    const tone = Math.abs(normals.getZ(i)) > 0.9 ? 0.85 : 1;
    tones.push(tone, tone, tone);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(tones, 3));
  return geometry;
}

const chipsPerBall = 16;

export class Shards {
  private chips: { pose: T.Object3D; velocity: T.Vector3; spin: T.Vector3; settled: boolean }[] = [];
  private mesh: T.InstancedMesh;
  constructor(scene: T.Scene, ornamentCount: number) {
    this.mesh = new T.InstancedMesh(
      glassChip(),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.26,
        metalness: 0.32,
        side: T.DoubleSide,
      }),
      ornamentCount * chipsPerBall,
    );
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }
  reset() {
    this.chips.length = 0;
    this.mesh.count = 0;
  }
  burst(position: T.Vector3, color: string) {
    for (let i = 0; i < chipsPerBall; i++) {
      const angle = ((i + Math.random() * 0.65) / chipsPerBall) * Math.PI * 2;
      const speed = 0.75 + Math.random() * 1.65;
      const pose = new T.Object3D();
      pose.position.copy(position);
      pose.rotation.set(Math.random() * 3, angle, Math.random() * 3);
      pose.scale.setScalar(0.065 + Math.random() * 0.082);
      const index = this.chips.length;
      this.mesh.setColorAt(index, new T.Color(i % 5 === 0 ? '#ffdc9c' : color));
      this.chips.push({
        pose,
        velocity: new T.Vector3(Math.cos(angle) * speed, 1.5 + Math.random() * 2, Math.sin(angle) * speed),
        spin: new T.Vector3(4 + Math.random() * 11, 3, 5 + Math.random() * 8),
        settled: false,
      });
    }
    this.mesh.count = this.chips.length;
    this.mesh.instanceColor!.needsUpdate = true;
  }
  update(dt: number) {
    let moved = false;
    for (const [i, chip] of this.chips.entries()) {
      if (chip.settled) continue;
      const { pose, velocity, spin } = chip;
      velocity.y -= 9.8 * dt;
      pose.position.addScaledVector(velocity, dt);
      pose.rotation.x += spin.x * dt;
      pose.rotation.y += spin.y * dt;
      pose.rotation.z += spin.z * dt;
      if (pose.position.y <= 0.115 && velocity.y < 0) {
        pose.position.y = 0.115;
        velocity.y *= -0.32;
        velocity.x *= 0.54;
        velocity.z *= 0.54;
        if (velocity.y < 0.52) {
          chip.settled = true;
          pose.rotation.set(-Math.PI / 2, 0, pose.rotation.z);
        }
      }
      pose.updateMatrix();
      this.mesh.setMatrixAt(i, pose.matrix);
      moved = true;
    }
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
  }
}
