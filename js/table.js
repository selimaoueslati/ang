import * as THREE from 'three';
import { B, Cy, Sp, Lathe, Tor, Bar, M, T, rnd, TABLE_C, TABLE_Y } from './kit.js';

function projectDish(group, source) {
  const surfaces = new Set();
  const converted = new Map();
  group.traverse(mesh => {
    if (!mesh.isMesh) return;
    const original = mesh.material;
    if (!converted.has(original)) {
      const glass = original.opacity < 1;
      const surface = new THREE.MeshStandardMaterial({
        color: glass ? '#9ae8ef' : '#7bd1e6',
        emissive: '#258fa8',
        emissiveIntensity: .48,
        roughness: .42,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      converted.set(original, { surface, opacity: glass ? .32 : .76 });
      surfaces.add(converted.get(original));
    }
    mesh.material = converted.get(original).surface;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
  });
  group.visible = false;
  return { group, source, surfaces };
}

export function updateTableProjections(projections, cast) {
  for (const { group, source, surfaces } of projections) {
    const reveal = cast.find(person => person.key === source)?.reveal ?? 0;
    group.visible = reveal > .001;
    for (const { surface, opacity } of surfaces) surface.opacity = opacity * reveal;
  }
}

function addLinaPortion(place) {
  const portion = new THREE.Group();
  portion.name = 'lina-couscous-portion';
  place.add(portion);

  Sp(portion, .091, M('#dcb46b', .92), 0, .027, 0, 1, .40, 1);
  const grains = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 5, 4), M('#e8bd74', .91), 210
  );
  const grain = new THREE.Object3D();
  for (let i = 0; i < grains.count; i++) {
    const angle = i * 2.399963;
    const radius = .085 * Math.sqrt(i / grains.count);
    const height = .028 + .034 * Math.sqrt(1 - (radius / .091) ** 2);
    grain.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    grain.scale.set(.005, .0035, .004);
    grain.rotation.y = angle;
    grain.updateMatrix();
    grains.setMatrixAt(i, grain.matrix);
  }
  portion.add(grains);

  const carrot = Cy(portion, .009, .014, .061, M('#d8752d', .69), -.027, .069, .018, 12);
  carrot.rotation.set(Math.PI / 2, 0, -.65);
  const courgette = Cy(portion, .014, .015, .042, M('#728d49', .7), .044, .061, -.021, 12);
  courgette.rotation.set(Math.PI / 2, 0, .62);
  const chickpea = M('#e4c48c', .8);
  for (const [x, z] of [[.006, .048], [.022, .039], [.009, -.030]]) {
    Sp(portion, .010, chickpea, x, .060, z, 1, .88, 1);
  }
}

export function buildTable(scene, style, seats) {
  const projections = [];
  const tunis = style === 'tunis';
  const g = new THREE.Group(); g.position.set(TABLE_C.x, 0, TABLE_C.z); scene.add(g);
  const woodMap = tunis ? T.wood('#7a4a2b', '#3d2210', 1.5, 1.5) : T.wood('#c9a577', '#8a6338', 1.5, 1.5);
  const wood = M('#ffffff', .52, 0, { map: woodMap, bumpMap: woodMap, bumpScale: .025 });
  const woodDark = M(tunis ? '#6a3f24' : '#b8956a', .6, 0, { map: woodMap });
  Cy(g, 1.1, 1.1, .05, wood, 0, TABLE_Y - .025, 0, 72);
  Tor(g, 1.1, .03, woodDark, 0, TABLE_Y - .035);
  Cy(g, .95, .95, .09, woodDark, 0, TABLE_Y - .1, 0, 48);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; Bar(g, woodDark, [Math.sin(a) * .62, .02, Math.cos(a) * .62], [Math.sin(a) * .74, TABLE_Y - .1, Math.cos(a) * .74], .05); }
  Cy(g, .06, .09, .55, woodDark, 0, .3, 0, 20);

  /* chairs */
  const seat = M(tunis ? '#2c5da6' : '#6b7468', .8), frame = tunis ? M('#1f4fa0', .55) : M('#b08a5e', .6, 0, { map: woodMap });
  for (const s of Object.values(seats)) {
    const c = new THREE.Group(); c.position.set(s.x, 0, s.z); c.rotation.y = s.yaw; scene.add(c);
    B(c, .46, .05, .44, frame, 0, .42, 0); B(c, .42, .06, .4, seat, 0, .465, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bar(c, frame, [sx * .2, .02, sz * .19], [sx * .19, .42, sz * .18], .022);
    for (const sx of [-1, 1]) Bar(c, frame, [sx * .2, .44, -.19], [sx * .21, 1.0, -.22], .022);
    B(c, .46, .05, .03, frame, 0, .98, -.225); B(c, .4, .03, .03, frame, 0, .84, -.215);
    for (let i = -1; i <= 1; i++) B(c, .03, .2, .02, frame, i * .12, .9, -.215);
  }

  /* place settings */
  const ceramic = M(tunis ? '#e9eef2' : '#efe9dc', .28), blue = M('#1f4fa0', .3), steel = M('#c8ccd0', .25, .85);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#dff0f5', roughness: .05, transmission: .0, transparent: true, opacity: .42, metalness: 0 });
  for (const [key, s] of Object.entries(seats)) {
    const a = Math.atan2(s.x - TABLE_C.x, -(s.z - TABLE_C.z)); // seat angle
    const f = new THREE.Group(); f.position.set(Math.sin(a) * .74, TABLE_Y, -Math.cos(a) * .74); f.rotation.y = Math.PI - a; f.name = `place-${key}`; g.add(f);
    Lathe(f, [[0, 0], [.08, 0], [.12, .012], [.125, .02], [.105, .014], [0, .014]], ceramic, 0, 0, 0, 32);
    Lathe(f, [[.118, .018], [.125, .022], [.13, .022], [.122, .016]], blue, 0, 0, 0, 32);
    Lathe(f, [[0, 0], [.024, 0], [.03, .004], [.04, .1], [.034, .1], [.028, .01], [0, .006]], glassM, .2, 0, .02, 16, false);
    B(f, .014, .002, .17, steel, -.17, .002, 0); B(f, .02, .002, .15, steel, .17, .002, 0);
    B(f, .014, .003, .05, steel, .17, .003, -.1);
    B(f, .13, .006, .1, tunis ? M('#2b5fa8', .9) : M('#d9d4c7', .9), 0, .004, .16);
    if (key === 'lina') addLinaPortion(f);
    if (tunis ? key === 'lina' : key !== 'lina') projections.push(projectDish(f, key));
  }

  /* couscous in a proper serving dish */
  const dish = new THREE.Group(); dish.name = 'shared-couscous'; dish.position.y = TABLE_Y; g.add(dish);
  Lathe(dish, [[0, 0], [.17, 0], [.26, .02], [.34, .075], [.36, .085], [.345, .09], [.3, .055], [.2, .038], [0, .036]], M('#244f9c', .3, 0, { roughness: .28 }), 0, 0, 0, 56);
  Tor(dish, .352, .008, M('#f1efe6', .3), 0, .086);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; B(dish, .03, .004, .012, M('#f1efe6', .4), Math.sin(a) * .29, .06 + .0, Math.cos(a) * .29, false).rotation.y = a; }
  const N = 2400, grains = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 5, 4), M('#ffffff', .9), N), d = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * .27, hgt = .12 * Math.sqrt(Math.max(0, 1 - (r / .275) ** 2));
    d.position.set(Math.sin(a) * r, .04 + hgt * (.9 + rnd() * .2), Math.cos(a) * r); d.scale.set(.007, .005, .009); d.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); d.updateMatrix(); grains.setMatrixAt(i, d.matrix);
    grains.setColorAt(i, col.setHSL(.1 + rnd() * .025, .5 + rnd() * .2, .55 + rnd() * .15));
  }
  grains.castShadow = grains.receiveShadow = true; dish.add(grains);
  const veg = [['#d9731f', .026, .09], ['#e8c870', .04, .05], ['#6d8a3c', .02, .1], ['#9b5a2c', .04, .05]], vm = veg.map(v => M(v[0], .65));
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4 + .5, r = .06 + (i % 5) * .045, hgt = .04 + .125 * Math.sqrt(Math.max(0, 1 - (r / .275) ** 2)), k = i % 4, v = veg[k];
    const o = k === 0 ? Cy(dish, .004, v[1], v[2], vm[k], Math.sin(a) * r, hgt + .01, Math.cos(a) * r, 10) : k === 1 ? Sp(dish, v[1], vm[k], Math.sin(a) * r, hgt + .01, Math.cos(a) * r, 1, .8, .85) : k === 2 ? Cy(dish, v[1], v[1], v[2], vm[k], Math.sin(a) * r, hgt + .01, Math.cos(a) * r, 10) : Sp(dish, v[1], vm[k], Math.sin(a) * r, hgt + .015, Math.cos(a) * r, 1.2, .8, 1);
    o.rotation.set(1.2 + rnd() * .6, a, rnd());
  }
  const chick = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), M('#d8b36a', .8), 120);
  for (let i = 0; i < 120; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * .25, hgt = .12 * Math.sqrt(Math.max(0, 1 - (r / .275) ** 2)); d.position.set(Math.sin(a) * r, .05 + hgt, Math.cos(a) * r); d.scale.setScalar(.011); d.updateMatrix(); chick.setMatrixAt(i, d.matrix); }
  dish.add(chick);
  Sp(dish, .035, M('#a8341d', .6), 0, .175, 0, 1, .7, 1);

  /* extras: jug, bread, bowl */
  const sides = new THREE.Group(); sides.name = 'shared-sides'; g.add(sides);
  Lathe(sides, [[0, 0], [.07, 0], [.09, .08], [.06, .2], [.04, .26], [.06, .3], [.04, .29], [.03, .24], [0, .2]].map(a => [a[0], a[1]]), M(tunis ? '#2f6fb0' : '#d8d2c2', .3), .55, TABLE_Y, .5, 28);
  Lathe(sides, [[0, 0], [.09, 0], [.13, .06], [.12, .065], [.08, .02], [0, .01]], M(tunis ? '#cf9a52' : '#a98462', .5), -.55, TABLE_Y, .55, 24);
  for (let i = 0; i < 4; i++) Sp(sides, .06, M('#c98a45', .8), -.55 + Math.sin(i * 1.7) * .05, TABLE_Y + .04, .55 + Math.cos(i * 1.7) * .04, 1.3, .6, 1);
  Lathe(sides, [[0, 0], [.05, 0], [.07, .04], [.065, .045], [.04, .015], [0, .01]], M('#6b8f4a', .35), .45, TABLE_Y, -.55, 20);
  for (let i = 0; i < 5; i++) Sp(sides, .014, M('#3f4a22', .4), .45 + Math.sin(i * 2) * .02, TABLE_Y + .03, -.55 + Math.cos(i * 2) * .02);
  if (!tunis) {
    projections.push(projectDish(dish, 'mom'), projectDish(sides, 'mom'));
  }
  return projections;
}
