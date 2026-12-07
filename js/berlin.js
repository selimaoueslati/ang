import * as THREE from 'three';
import { B, Cy, Sp, Lathe, Tor, Bar, wall, sky, plant, books, M, T, rnd, TABLE_C } from './kit.js';

export function buildBerlin() {
  const scene = new THREE.Scene();
  sky(scene, '#8ea5bf', '#d9e1e8', '#c9d1d8');
  const plaster = M('#ffffff', .95, 0, { map: T.plaster('#f1eee7', .4, .4) });
  const white = M('#f4f2ec', .5), woodMap = T.wood('#c9a577', '#8a6338', 1, 1);
  const oak = M('#ffffff', .55, 0, { map: woodMap }), brass = M('#b8975a', .3, .8), dark = M('#2b2d2e', .6);
  const colliders = [], circles = [{ x: TABLE_C.x, z: TABLE_C.z, r: 1.12 }];
  const col = (x0, x1, z0, z1) => colliders.push({ x0, x1, z0, z1 });
  const exterior = new THREE.Group(); scene.add(exterior);

  /* ---------- light: cool daylight outside, warm lamp inside ---------- */
  scene.add(new THREE.HemisphereLight('#dbe8ff', '#8f8478', 1.0));
  const sun = new THREE.DirectionalLight('#dce8ff', 2.2); sun.position.set(-4, 10, 18); sun.target.position.set(0, 0, -1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
  const warm = new THREE.PointLight('#ffcd92', 16, 9, 2); warm.position.set(0, 2.1, TABLE_C.z); scene.add(warm);
  const lamp2 = new THREE.PointLight('#ffc98a', 5, 5, 2); lamp2.position.set(-3.1, 1.5, -4.0); scene.add(lamp2);

  /* ---------- shell ---------- */
  const floorTex = T.parquet(3.2, 2.9);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 7), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .5 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1.1); floor.receiveShadow = true; scene.add(floor);
  const win = (x, w = 1.15) => ({ x, w, y0: .55, y1: 2.85 });
  wall(scene, { len: 7.8, h: 3.5, t: .3, mat: plaster, x: 0, z: 2.55, holes: [win(-2.4), win(0), win(2.4)] }); col(-3.9, 3.9, 2.3, 2.8);
  wall(scene, { len: 7.8, h: 3.5, t: .3, mat: plaster, x: 0, z: -4.6 }); col(-3.9, 3.9, -4.8, -4.45);
  wall(scene, { len: 7.4, h: 3.5, t: .3, mat: plaster, x: -3.8, z: -1.1, ry: -Math.PI / 2, holes: [win(-1.4), win(1.2)] }); col(-3.95, -3.65, -4.7, 2.4);
  wall(scene, { len: 7.4, h: 3.5, t: .3, mat: plaster, x: 3.8, z: -1.1, ry: -Math.PI / 2 }); col(3.65, 3.95, -4.7, 2.4);
  B(scene, 8.2, .3, 7.8, plaster, 0, 3.6, -1.1);
  for (const [w, d, x, z] of [[7.6, .1, 0, 2.38], [7.6, .1, 0, -4.48], [.1, 7.0, -3.68, -1.1], [.1, 7.0, 3.68, -1.1]]) { B(scene, w, .16, d, white, x, 3.4, z, false); B(scene, w, .14, d, white, x, .07, z, false); }
  /* windows: frames, transom, sill, radiator */
  const winFrame = (cx, cz, ry) => { const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g);
    B(g, .06, 2.3, .1, white, -.575, 1.7, 0); B(g, .06, 2.3, .1, white, .575, 1.7, 0); B(g, 1.15, .06, .1, white, 0, 2.85, 0); B(g, 1.15, .06, .1, white, 0, .55, 0);
    B(g, .04, 2.3, .08, white, 0, 1.7, 0); B(g, 1.15, .04, .08, white, 0, 2.2, 0); B(g, 1.4, .05, .3, new THREE.MeshStandardMaterial({ color: '#e8e5dc', roughness: .3 }), 0, .53, -.12);
    B(g, .9, .46, .07, white, 0, .3, -.08); for (let i = -6; i <= 6; i++) B(g, .02, .44, .075, M('#e5e2d8', .6), i * .065, .3, -.085, false); B(g, .9, .03, .08, white, 0, .55, -.08, false); Tor(g, .014, .008, brass, .0, .12, -.1, 0);
    return g; };
  for (const x of [-2.4, 0, 2.4]) winFrame(x, 2.42, Math.PI);
  winFrame(-3.67, -1.1 - 1.4, Math.PI / 2); winFrame(-3.67, -1.1 + 1.2, Math.PI / 2);
  { const g = new THREE.Group(); g.position.set(-1.9, 0, -4.48); scene.add(g); /* double door */
    B(g, 1.5, 2.3, .06, white, 0, 1.15, 0); for (const s of [-1, 1]) for (const y of [.6, 1.7]) { B(g, .55, .8, .03, M('#ebe8df', .5), s * .36, y, .03, false); B(g, .46, .68, .02, white, s * .36, y, .045, false); }
    for (const s of [-1, 1]) B(g, .03, .14, .04, brass, s * .06, 1.05, .06, false); }

  /* ---------- the neighbourhood: 3D facades, roofs, trees ---------- */
  { const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M('#8a8c8e', 1)); ground.rotation.x = -Math.PI / 2; ground.position.y = -10; exterior.add(ground);
    const tram = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 400), M('#5f6264', 1)); tram.rotation.x = -Math.PI / 2; tram.position.set(0, -9.98, 0); tram.rotation.z = Math.PI / 2; exterior.add(tram);
    const cols = ['#dccfb2', '#c9a66b', '#aeb7a8', '#d8b9a3', '#e4dfd1', '#c8b79a', '#b9c3c8'], roofM = M('#555d66', .8), brick = M('#8d5a47', .9);
    const glass = new THREE.MeshBasicMaterial({ color: '#ffffff' }), frameM = new THREE.MeshBasicMaterial({ color: '#f1efe8' });
    let bi = 0;
    for (let x = -36; x <= 36; x += 9) {
      const h = 19 + (bi % 3) * 2.5, top = -10 + h, z = 12 + (bi % 2) * .7, mat = M(cols[bi % cols.length], .95);
      const b = new THREE.Mesh(new THREE.BoxGeometry(9, h, 10), mat); b.position.set(x, -10 + h / 2, z + 5); exterior.add(b);
      const nW = 4, rows = Math.floor(h / 3), n = nW * rows, gl = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 1.8, .1), glass, n), fr = new THREE.InstancedMesh(new THREE.BoxGeometry(1.25, 2.05, .08), frameM, n), d = new THREE.Object3D(); let k = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < nW; c++) { d.position.set(x - 3.3 + c * 2.2, -8.2 + r * 3, z - .02); d.updateMatrix(); gl.setMatrixAt(k, d.matrix); gl.setColorAt(k, new THREE.Color(rnd() > .82 ? '#ffd9a0' : rnd() > .5 ? '#58656f' : '#3d4851')); d.position.z = z - .005; d.updateMatrix(); fr.setMatrixAt(k, d.matrix); k++; }
      exterior.add(gl, fr);
      for (let r = 0; r < rows; r++) { const cn = new THREE.Mesh(new THREE.BoxGeometry(9.2, .22, .3), M('#efe9da', .8)); cn.position.set(x, -9.5 + r * 3, z - .1); exterior.add(cn); }
      const cn = new THREE.Mesh(new THREE.BoxGeometry(9.4, .5, .6), M('#efe9da', .8)); cn.position.set(x, top, z - .1); exterior.add(cn);
      const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(10, 0); tri.lineTo(5, 3.2 + (bi % 3)); tri.closePath();
      const rg = new THREE.ExtrudeGeometry(tri, { depth: 9.2, bevelEnabled: false }); rg.translate(-5, 0, -4.6); const roof = new THREE.Mesh(rg, roofM); roof.rotation.y = Math.PI / 2; roof.position.set(x, top + .25, z + 5); exterior.add(roof);
      for (const cx of [-2.5, 2.2]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(.8, 2.2, .8), brick); ch.position.set(x + cx, top + 3.2, z + 6); exterior.add(ch); const cp = new THREE.Mesh(new THREE.BoxGeometry(1, .15, 1), M('#444', 1)); cp.position.set(x + cx, top + 4.35, z + 6); exterior.add(cp); }
      bi++;
    }
    /* second row of roofs further away */
    for (let x = -50; x <= 50; x += 11) { const h = 28 + rnd() * 10, b = new THREE.Mesh(new THREE.BoxGeometry(10.5, h, 12), M(cols[(x / 11 + 9 | 0) % cols.length], 1)); b.position.set(x, -10 + h / 2, 48); exterior.add(b);
      const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(12, 0); tri.lineTo(6, 4); tri.closePath(); const rg = new THREE.ExtrudeGeometry(tri, { depth: 10.5, bevelEnabled: false }); rg.translate(-6, 0, -5.25); const roof = new THREE.Mesh(rg, roofM); roof.rotation.y = Math.PI / 2; roof.position.set(x, -10 + h, 48); exterior.add(roof); }
    for (const [tx, tz] of [[-6, 7], [-1, 7.5], [5, 7], [11, 7.2], [-12, 7.1]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 7.5, 8), M('#4a3b2e', 1)); t.position.set(tx, -6.2, tz); exterior.add(t);
      for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.5 + rnd() * .6, 10, 8), M(['#c18a2f', '#9e9a3a', '#b46a2a', '#7e8c3c'][i % 4], 1)); c.position.set(tx + (rnd() - .5) * 2.4, -2.2 + (rnd() - .3) * 2.2, tz + (rnd() - .5) * 2.4); exterior.add(c); } }
    const car = new THREE.Mesh(new THREE.BoxGeometry(1.8, .9, 4.2), M('#6a3b3b', .5)); car.position.set(3.5, -9.5, 7.4 + 1.0); exterior.add(car);
  }

  /* ---------- furniture & life ---------- */
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshStandardMaterial({ map: T.grey(2, 2), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .01, TABLE_C.z); rug.receiveShadow = true; scene.add(rug);
    Bar(scene, dark, [0, 3.45, TABLE_C.z], [0, 2.3, TABLE_C.z], .007); Cy(scene, .15, .22, .12, white, 0, 2.28, TABLE_C.z, 32); Sp(scene, .17, new THREE.MeshBasicMaterial({ color: '#fff0d4' }), 0, 2.16, TABLE_C.z, 1, .9, 1, false);
    /* sideboard */
    const sb = new THREE.Group(); sb.position.set(2.3, 0, -4.2); scene.add(sb); B(sb, 2.0, .75, .45, oak, 0, .45, 0); for (const x of [-.82, .82]) Bar(sb, oak, [x, 0, 0], [x * 1.02, .1, 0], .025);
    for (const x of [-.5, .5]) { B(sb, .94, .6, .02, M('#e4d8c2', .6, 0, { map: woodMap }), x, .45, .235, false); Tor(sb, .018, .005, brass, x + (x > 0 ? -.4 : .4), .55, .245, 0); }
    Lathe(sb, [[0, 0], [.07, 0], [.11, .12], [.05, .24], [.04, .3], [.06, .34], [.045, .34], [.03, .3], [0, .24]], M('#e8e2d3', .3), -.6, .83, 0, 24);
    for (const [i, c] of ['#a6523b', '#3c5560'].entries()) B(sb, .22, .03, .16, M(c, .8), .4, .86 + i * .03, 0, false); Cy(sb, .09, .09, .02, M('#1d1d1d', .5), .4, .93, 0, 24); Cy(sb, .12, .12, .006, M('#f3f0e6', .5), .4, .945, 0, 28);
    const cl = Cy(scene, .22, .22, .05, M('#f6f3ea', .4), 2.3, 2.1, -4.44, 40); cl.rotation.x = Math.PI / 2; Tor(scene, .22, .02, dark, 2.3, 2.1, -4.42, 0); B(scene, .012, .15, .01, dark, 2.3, 2.15, -4.4, false); B(scene, .1, .012, .01, dark, 2.33, 2.1, -4.4, false);
    /* bookshelf on east wall */
    const bs = new THREE.Group(); bs.position.set(3.5, 0, -2.8); bs.rotation.y = -Math.PI / 2; scene.add(bs); B(bs, .03, 2.3, .34, oak, -.9, 1.15, 0); B(bs, .03, 2.3, .34, oak, .9, 1.15, 0); for (let i = 0; i < 6; i++) { B(bs, 1.8, .03, .34, oak, 0, .08 + i * .44, 0); if (i < 5) books(bs, -.82 + rnd() * .1, .1 + i * .44, 0, 15 + (i % 3) * 3); }
    plant(scene, 3.0, 1.7, M('#e6e2d6', .45), 1.5); plant(scene, -3.1, -4.1, M('#3a3f40', .5), 1.0);
    /* floor lamp */
    Cy(scene, .12, .14, .03, dark, -3.1, .02, -3.5, 20); Cy(scene, .01, .01, 1.5, dark, -3.1, .75, -3.5, 8); const sh = Cy(scene, .16, .22, .26, new THREE.MeshStandardMaterial({ color: '#f1e3c8', emissive: '#ffc888', emissiveIntensity: .9, side: THREE.DoubleSide }), -3.1, 1.6, -3.5, 24, false); lamp2.position.set(-3.1, 1.5, -3.5);
    /* low chest + ceramics near window */
    B(scene, 1.0, .35, .35, oak, -3.45, .2, 1.4).rotation.y = Math.PI / 2; Lathe(scene, [[0, 0], [.08, 0], [.1, .1], [.05, .2], [.03, .26], [0, .24]], M('#c9c3b4', .3), -3.45, .38, 1.3, 20);
  }

  return { scene, colliders, circles, sun, warm, update() {} };
}
