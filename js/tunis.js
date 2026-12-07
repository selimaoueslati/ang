import * as THREE from 'three';
import { B, Cy, Sp, Lathe, Tor, Bar, wall, archFrame, sky, plant, M, T, rnd, TABLE_C } from './kit.js';

const COBALT = '#1b4fa6';

export function buildTunis() {
  const scene = new THREE.Scene();
  sky(scene, '#3f86d4', '#a9d4ee', '#dfe8ec');
  const lime = M('#ffffff', .95, 0, { map: T.plaster('#f6f3ea') });
  const limeStreet = M('#ffffff', .95, 0, { map: T.plaster('#f8f6ee', .25, .25) });
  const blue = M(COBALT, .45), blueDeep = M('#123a80', .5), brass = M('#c79a45', .3, .85), iron = M('#1d1f22', .5, .6);
  const stone = M('#efe9db', .8), ink = M('#25201a', .9);
  const colliders = [], circles = [{ x: TABLE_C.x, z: TABLE_C.z, r: 1.12 }];
  const col = (x0, x1, z0, z1) => colliders.push({ x0, x1, z0, z1 });

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight('#bcd6ff', '#d7bd98', .75));
  const sun = new THREE.DirectionalLight('#ffe0ac', 3.4); sun.position.set(9, 8.2, 3.4); sun.target.position.set(0, 0, -1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 45 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(sun, sun.target);
  const warm = new THREE.PointLight('#ffcf94', 14, 9, 2); warm.position.set(0, 2.5, .3); scene.add(warm);
  const lampLight = new THREE.PointLight('#ffc27a', 9, 6, 2); lampLight.position.set(0, 2.35, TABLE_C.z); scene.add(lampLight);

  /* ---------- ground ---------- */
  const street = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 17), new THREE.MeshStandardMaterial({ map: T.cobble(3, 8), roughness: .95 }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 11.7); street.receiveShadow = true; scene.add(street);
  const floorTex = T.checker('#eadfc8', '#b9684a', 6, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 6), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .55 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, .002, -1.6); floor.receiveShadow = true; scene.add(floor);
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), new THREE.MeshStandardMaterial({ map: T.checker('#f1efe6', COBALT, 3, 4.4), roughness: .45 }));
  hall.rotation.x = -Math.PI / 2; hall.position.set(0, .002, 2.45); hall.receiveShadow = true; scene.add(hall);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M('#cfc5b0', 1)); out.rotation.x = -Math.PI / 2; out.position.set(0, -.02, 0); out.receiveShadow = true; scene.add(out);

  /* ---------- facade with the cobalt door ---------- */
  wall(scene, { len: 16, h: 4.8, t: .35, mat: limeStreet, x: 0, z: 3.5, holes: [
    { x: 0, w: 1.2, y0: 0, y1: 1.9, arch: true },
    { x: -1.9, w: .7, y0: 1.5, y1: 2.5 }, { x: 1.9, w: .7, y0: 1.5, y1: 2.5 },
    { x: 0, w: .6, y0: 3.3, y1: 3.9, arch: true }] });
  col(-8, -.62, 3.3, 3.7); col(.62, 8, 3.3, 3.7);
  archFrame(scene, { w: 1.2, y1: 1.9, thick: .07, depth: .5, mat: blueDeep, x: 0, z: 3.5 });
  archFrame(scene, { w: 1.34, y1: 1.9, thick: .17, depth: .42, mat: stone, x: 0, z: 3.5 });
  archFrame(scene, { w: 1.2, y1: 1.9, thick: .07, depth: .5, mat: blueDeep, x: 0, z: 3.5, ry: 0 });
  B(scene, 1.7, .14, .55, stone, 0, .07, 3.9); B(scene, 1.9, .07, .7, stone, 0, .02, 4.1);
  for (const sx of [-1.9, 1.9]) {
    B(scene, .86, .07, .12, stone, sx, 1.47, 3.72);
    for (let i = -3; i <= 3; i++) B(scene, .018, 1.0, .018, iron, sx + i * .1, 2.0, 3.69, false);
    B(scene, .74, 1.02, .02, M('#201a14', 1), sx, 2.0, 3.45, false);
    for (const s of [-1, 1]) B(scene, .36, 1.0, .04, blue, sx + s * .55, 2.0, 3.7);
  }
  B(scene, .8, .06, .12, stone, 0, 3.27, 3.72); for (const s of [-1, 1]) B(scene, .28, .6, .04, blue, s * .45, 3.6, 3.7);
  const door = new THREE.Group(); door.position.set(-.6, 0, 3.5); scene.add(door);
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.2, 0); s.lineTo(1.2, 1.9); s.absarc(.6, 1.9, .6, 0, Math.PI, false); s.lineTo(0, 0);
    const wm = T.wood('#1b4fa6', '#0c2a66', 1, 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 20 }); g.translate(0, 0, -.035);
    const leaf = new THREE.Mesh(g, M('#ffffff', .42, 0, { map: wm, bumpMap: wm, bumpScale: 1 })); leaf.castShadow = leaf.receiveShadow = true; door.add(leaf);
    for (const px of [.3, .9]) for (const [py, ph] of [[.5, .6], [1.25, .6], [1.9, .5]]) { if (py > 1.7 && px) {} B(door, .46, ph, .03, M('#164290', .5), px, py, .05, false); B(door, .38, ph - .1, .02, blue, px, py, .07, false); }
    const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 8, 6), brass, 180), d = new THREE.Object3D(); let n = 0;
    for (let i = 0; i < 9; i++) for (const y of [.14, .86, 1.58]) { d.position.set(.12 + i * .12, y, .085); d.updateMatrix(); studs.setMatrixAt(n++, d.matrix); }
    for (let j = 0; j < 11; j++) for (const x of [.04, 1.16]) { d.position.set(x, .14 + j * .14, .085); d.updateMatrix(); studs.setMatrixAt(n++, d.matrix); }
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; d.position.set(.6 + Math.sin(a) * .22, 1.0 + Math.cos(a) * .22, .088); d.updateMatrix(); studs.setMatrixAt(n++, d.matrix); }
    studs.count = n; studs.castShadow = true; door.add(studs);
    Tor(door, .075, .012, brass, .9, 1.05, .11, 0); B(door, .1, .1, .02, brass, .9, 1.15, .09); Sp(door, .04, brass, .6, 1.0, .1, 1, 1, .5);
    for (const y of [.4, 1.5]) B(door, .55, .07, .018, iron, .3, y, .085);
    B(door, .03, .12, .03, brass, 1.12, 1.0, .1);
  }

  /* ---------- street ---------- */
  for (const sx of [-1, 1]) {
    wall(scene, { len: 15.6, h: 5, t: .3, mat: limeStreet, x: sx * 2.95, z: 11.3, ry: -Math.PI / 2 });
    col(sx > 0 ? 2.75 : -3.15, sx > 0 ? 3.15 : -2.75, 3.5, 19.1);
    for (let i = 0; i < 4; i++) { const z = 6.4 + i * 3.2; if (i % 2 === sx * .5 + .5) {
      B(scene, .08, 2.15, 1.0, blue, sx * 2.77, 1.1, z); B(scene, .06, 1.9, .08, blueDeep, sx * 2.76, 1.1, z + .5); B(scene, .06, .08, 1.2, stone, sx * 2.78, 2.2, z);
      for (let k = 0; k < 7; k++) Sp(scene, .028, brass, sx * 2.72, .5 + (k % 4) * .4, z - .3 + (k % 3) * .3);
    } else {
      B(scene, .08, 1.0, .8, blue, sx * 2.77, 2.3, z); for (let k = -3; k <= 3; k++) B(scene, .02, .9, .018, iron, sx * 2.72, 2.3, z + k * .1, false);
      B(scene, .14, .06, 1.0, stone, sx * 2.74, 1.76, z); }
    }
    for (let k = 0; k < 5; k++) { const z = 5.5 + k * 3, bx = sx * 2.45;
      Lathe(scene, [[0, 0], [.15, 0], [.2, .3], [.21, .4], [.17, .4], [.13, .36], [0, .36]], M(k % 2 ? '#c7704a' : '#e8e2d4', .7), bx, 0, z);
      for (let i = 0; i < 14; i++) Sp(scene, .1 + rnd() * .05, M(rnd() > .3 ? '#c0307a' : '#2f6a3c', .8), bx + sx * .15 * rnd(), .5 + rnd() * 1.6, z + (rnd() - .5) * .8, 1, 1, .8, false);
    }
    Cy(scene, .06, .06, 2.5, iron, sx * 2.6, 3.2, 8.0 + sx * .5, 8); B(scene, .14, .26, .14, M('#ffcc88', .4, 0, { emissive: new THREE.Color('#ffb96a'), emissiveIntensity: .8 }), sx * 2.6, 2.1, 8 + sx * .5, false);
  }
  B(scene, 5.8, 5, .3, limeStreet, 0, 2.5, 19.2); B(scene, 1.3, 2.4, .1, blue, 0, 1.2, 19.0); B(scene, 1.6, .12, .3, stone, 0, 2.45, 19.0);
  col(-3.2, 3.2, 18.9, 19.5);
  B(scene, .42, .46, 1.7, stone, -2.4, .23, 5.2); B(scene, .1, .9, 1.7, stone, -2.62, .7, 5.2);

  /* ---------- passage (cool, dim) ---------- */
  for (const sx of [-1, 1]) {
    wall(scene, { len: 2.3, h: 2.9, t: .25, mat: lime, x: sx * .875, z: 2.45, ry: -Math.PI / 2 }); col(sx > 0 ? .75 : -1.0, sx > 0 ? 1.0 : -.75, 1.3, 3.55);
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.2), new THREE.MeshStandardMaterial({ map: T.zellige(2.6, 1.5), roughness: .35 })); tl.position.set(sx * .745, .6, 2.45); tl.rotation.y = -sx * Math.PI / 2; tl.receiveShadow = true; scene.add(tl);
    B(scene, .03, .05, 2.1, brass, sx * .74, 1.2, 2.45, false);
  }
  B(scene, 2.0, .25, 2.4, lime, 0, 2.95, 2.45);
  { const rib = archFrame; for (const z of [1.7, 2.5]) { const m = rib(scene, { w: 1.5, y1: 1.65, thick: .1, depth: .12, mat: stone, x: 0, z }); } }
  Cy(scene, .06, .1, .3, brass, 0, 2.45, 2.5, 12, false);
  const ps = new THREE.PointLight('#8fb3ff', 1.2, 4, 2); ps.position.set(0, 2.0, 3.0); scene.add(ps);

  /* ---------- dining room ---------- */
  wall(scene, { len: 7.4, h: 3.2, t: .25, mat: lime, x: 0, z: 1.4, holes: [{ x: 0, w: 1.5, y0: 0, y1: 2.0, arch: true }] });
  col(-3.7, -.75, 1.25, 1.55); col(.75, 3.7, 1.25, 1.55);
  archFrame(scene, { w: 1.5, y1: 2.0, thick: .14, depth: .4, mat: stone, x: 0, z: 1.4 });
  wall(scene, { len: 7.4, h: 3.2, t: .25, mat: lime, x: 0, z: -4.6, holes: [{ x: 1.6, w: 1.0, y0: .95, y1: 2.0, arch: true }] }); col(-3.7, 3.7, -4.75, -4.45);
  wall(scene, { len: 6.2, h: 3.2, t: .25, mat: lime, x: -3.6, z: -1.6, ry: -Math.PI / 2 }); col(-3.75, -3.45, -4.7, 1.5);
  wall(scene, { len: 6.2, h: 3.2, t: .25, mat: lime, x: 3.6, z: -1.6, ry: -Math.PI / 2, holes: [{ x: 1.8, w: 1.3, y0: .9, y1: 1.9, arch: true }] }); col(3.45, 3.75, -4.7, 1.5);
  B(scene, 7.8, .28, 6.6, lime, 0, 3.34, -1.6);
  for (let i = 0; i < 6; i++) B(scene, 7.2, .14, .16, M('#4b2d18', .6, 0, { map: T.wood('#5a3a22', '#2a160a', 4, 1) }), 0, 3.14, -4.2 + i * 1.1);
  /* tiled dado */
  const dado = (x, z, ry, len, gaps = []) => { let s = -len / 2; const segs = []; for (const [a, b] of gaps) { segs.push([s, a]); s = b; } segs.push([s, len / 2]);
    for (const [a, b] of segs) { if (b - a < .05) continue; const w = b - a, m = new THREE.Mesh(new THREE.PlaneGeometry(w, .85), new THREE.MeshStandardMaterial({ map: T.zellige(w / .8, 1.06), roughness: .35 })); m.receiveShadow = true;
      const g = new THREE.Group(); g.position.set(x, .425, z); g.rotation.y = ry; scene.add(g); m.position.x = (a + b) / 2; g.add(m); B(g, w, .04, .03, brass, (a + b) / 2, .43, .01, false); } };
  dado(0, -4.465, 0, 7.2); dado(0, 1.265, Math.PI, 7.2, [[-.75, .75]]); dado(-3.465, -1.6, Math.PI / 2, 5.9); dado(3.465, -1.6, -Math.PI / 2, 5.9);
  B(scene, 7.2, .1, .06, M('#fff', .6), 0, .08, -4.45, false);

  /* east window: grille + shutters + courtyard glimpse */
  { const wx = 3.6, wz = .2; for (let i = -6; i <= 6; i++) B(scene, .02, 1.0, .02, iron, wx - .02, 1.4, wz + i * .1, false);
    B(scene, .03, .03, 1.3, iron, wx - .02, 1.05, wz, false); B(scene, .03, .03, 1.3, iron, wx - .02, 1.85, wz, false);
    for (const s of [-1, 1]) { const sh = B(scene, .05, 1.0, .64, blue, wx - .3, 1.4, wz + s * .74); sh.rotation.y = s * .9; }
    B(scene, .5, .06, 1.5, stone, wx - .1, .9, wz, false);
    plant(scene, 3.2, 1.0, M('#e9e3d4', .5), .8);
    for (let i = 0; i < 4; i++) Lathe(scene, [[0, 0], [.04, 0], [.06, .06], [.05, .12], [.03, .13], [0, .1]], M(['#2b6cb0', '#d6a64c', '#a9421f', '#e9e3d4'][i], .35), wx - .1, .93, wz - .4 + i * .27, 18); }
  { const wx = 1.6, wz = -4.6; for (let i = -4; i <= 4; i++) B(scene, .02, 1.05, .02, iron, wx + i * .1, 1.45, wz + .08, false);
    for (const s of [-1, 1]) { const sh = B(scene, .5, 1.5, .04, blue, wx + s * .72, 1.7, wz + .35); sh.rotation.y = -s * .7; }
    B(scene, 1.3, .06, .4, stone, wx, .93, wz + .1, false);
    for (let i = 0; i < 3; i++) Lathe(scene, [[0, 0], [.05, 0], [.07, .09], [.05, .17], [.025, .2], [0, .17]], M(['#e1b24f', '#2b6cb0', '#c2462c'][i], .35), wx - .3 + i * .3, .96, wz + .12, 18); }

  /* lived-in details */
  { /* shelves of mismatched ceramics */
    for (const y of [1.3, 1.75]) B(scene, .28, .04, 2.2, M('#5b351c', .6, 0, { map: T.wood('#6a4026', '#2a160a', 1, 3) }), -3.42, y, -2.5);
    const cs = ['#2b6cb0', '#e1b24f', '#b9472a', '#efe9db', '#2e8a8f', '#6a8f3c'];
    for (let i = 0; i < 12; i++) { const y = i < 6 ? 1.32 : 1.77, z = -3.4 + (i % 6) * .38, c = M(cs[i % 6], .32);
      const h = .1 + rnd() * .14; Lathe(scene, [[0, 0], [.05, 0], [.07 + rnd() * .02, h * .5], [.05, h], [.03, h + .03], [0, h]], c, -3.42, y + .02, z, 20); if (i % 3 === 0) Tor(scene, .07, .008, brass, -3.42, y + .035 + h * .5, z, Math.PI / 2); }
    Cy(scene, .17, .17, .03, brass, -3.5, 2.35, -1.2, 24); Cy(scene, .12, .12, .03, M('#b3412a', .4), -3.5, 2.35, -1.2, 24); Cy(scene, .09, .09, .03, brass, -3.5, 2.35, -1.2, 24);
    for (const [z, y, r] of [[-2.0, 2.4, .22], [-2.5, 2.1, .16], [-3.0, 2.45, .2]]) { const p = Cy(scene, r, r, .025, M('#2b6cb0', .35), -3.5, y, z, 28); p.rotation.z = Math.PI / 2; Tor(scene, r * .8, .01, brass, -3.49, y, z, 0).rotation.y = Math.PI / 2; }
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshStandardMaterial({ map: T.kilim(3, 3), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .012, TABLE_C.z); rug.receiveShadow = true; scene.add(rug);
    const hang = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: T.kilim(1, 1.4), roughness: 1, side: THREE.DoubleSide })); hang.position.set(-1.3, 1.95, -4.44); scene.add(hang); Cy(scene, .015, .015, 1.2, M('#3a2412'), -1.3, 2.72, -4.42, 8).rotation.z = Math.PI / 2;
    for (const [x, z, h] of [[-3.1, -4.1, .8], [-2.55, -4.2, .62]]) Lathe(scene, [[0, 0], [.14, 0], [.26, h * .45], [.2, h * .85], [.11, h], [.14, h + .05], [.1, h + .05], [.08, h * .9], [0, h * .9]], M('#b0623f', .75), x, 0, z, 28);
    plant(scene, 3.15, -4.0, M('#d9d2c2', .6), 1.1); plant(scene, -3.1, .95, M('#2b6cb0', .4), .9);
    /* tea corner */
    Cy(scene, .3, .3, .03, M('#5b351c', .6), 2.9, .42, -3.2, 28); for (const a of [0, 2.1, 4.2]) Cy(scene, .02, .02, .42, ink, 2.9 + Math.sin(a) * .2, .21, -3.2 + Math.cos(a) * .2, 6);
    Cy(scene, .24, .24, .015, brass, 2.9, .45, -3.2, 28);
    Lathe(scene, [[0, 0], [.06, 0], [.08, .06], [.05, .13], [.02, .15], [0, .15]], brass, 2.9, .46, -3.2, 20); for (let i = 0; i < 3; i++) Lathe(scene, [[0, 0], [.02, 0], [.028, .06], [.024, .06], [.016, .004]], new THREE.MeshPhysicalMaterial({ color: '#f0d7a0', transparent: true, opacity: .6, roughness: .1 }), 2.9 + Math.sin(i * 2.1) * .13, .46, -3.2 + Math.cos(i * 2.1) * .13, 12, false);
  }
  /* hanging brass lantern */
  { Bar(scene, iron, [0, 3.2, TABLE_C.z], [0, 2.62, TABLE_C.z], .008);
    Cy(scene, .05, .16, .3, brass, 0, 2.45, TABLE_C.z, 8); Cy(scene, .15, .15, .02, brass, 0, 2.29, TABLE_C.z, 8);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; B(scene, .012, .24, .012, brass, Math.sin(a) * .1, 2.45, TABLE_C.z + Math.cos(a) * .1, false); }
    Sp(scene, .08, new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), 0, 2.42, TABLE_C.z, 1, 1.2, 1, false); }

  return { scene, colliders, circles, door, sun, warm, lampLight,
    update(dt, player, state) {
      if (player.z < 6.4) state.doorOpen = true;
      const target = state.doorOpen ? 1.75 : 0; door.rotation.y += (target - door.rotation.y) * Math.min(1, dt * 1.6);
    } };
}
