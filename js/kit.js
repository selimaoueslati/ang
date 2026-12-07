import * as THREE from 'three';

export const TABLE_C = { x: 0, z: -1.6 }, SEAT_R = 1.5, TABLE_Y = 0.74;
export const seatAt = deg => { const a = deg * Math.PI / 180; return { x: TABLE_C.x + SEAT_R * Math.sin(a), z: TABLE_C.z - SEAT_R * Math.cos(a), yaw: -a }; };

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function tex(size, paint, rx = 1, ry = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  paint(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export const M = (color, rough = .8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

/* ---------- procedural surface textures ---------- */
export const T = {
  plaster: (base = '#f4f1e8', rx = .5, ry = .5) => tex(512, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) { const x = rnd() * s, y = rnd() * s, r = 30 + rnd() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); const v = rnd() > .5 ? '255,255,255' : '150,140,120'; gr.addColorStop(0, `rgba(${v},${.05 + rnd() * .07})`); gr.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(110,100,85,${rnd() * .05})`; g.fillRect(rnd() * s, rnd() * s, 2, 2); }
  }, rx, ry),
  zellige: (rx = 1, ry = 1) => tex(512, (g, s) => {
    const n = 4, c = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.save(); g.translate(i * c + c / 2, j * c + c / 2);
      g.fillStyle = '#f3f1ea'; g.fillRect(-c / 2, -c / 2, c, c);
      for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? '#1c4ea0' : '#2b86b3'; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(26, 16, 22, 40, 0, 56); g.bezierCurveTo(-22, 40, -26, 16, 0, 6); g.fill(); }
      g.fillStyle = '#e1b050'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
      g.fillStyle = '#1c4ea0'; g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill();
      g.restore(); g.strokeStyle = '#b8c0cc'; g.lineWidth = 2; g.strokeRect(i * c + 1, j * c + 1, c - 2, c - 2);
    }
  }, rx, ry),
  checker: (a = '#f1efe6', b = '#2b5fa8', rx = 4, ry = 4) => tex(256, (g, s) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = '#8c97a6'; g.lineWidth = 2; g.strokeRect(i * 64, j * 64, 64, 64); g.fillStyle = (i + j) % 2 ? a : b; g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 14, 0, 7); g.fill(); }
  }, rx, ry),
  wood: (base, dark, rx = 1, ry = 1) => tex(256, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) { g.strokeStyle = dark; g.globalAlpha = .08 + rnd() * .18; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(70, y + Math.sin(y * .3) * 6, 170, y - 5 + rnd() * 10, s, y + rnd() * 4); g.stroke(); }
    g.globalAlpha = 1;
  }, rx, ry),
  parquet: (rx = 3, ry = 3) => tex(512, (g, s) => {
    const cols = ['#b88a5e', '#c19468', '#ad7f55', '#c79c70'];
    for (let bx = 0; bx < 4; bx++) for (let by = 0; by < 4; by++) for (let k = 0; k < 4; k++) {
      g.fillStyle = cols[(rnd() * 4) | 0]; const hor = (bx + by) % 2;
      const x = bx * 128 + (hor ? 0 : k * 32), y = by * 128 + (hor ? k * 32 : 0);
      g.fillRect(x + 1, y + 1, hor ? 126 : 30, hor ? 30 : 126);
      g.strokeStyle = 'rgba(60,35,15,.25)'; for (let l = 0; l < 4; l++) { g.beginPath(); g.moveTo(x + 4, y + 6 + l * 7); g.lineTo(x + (hor ? 120 : 26), y + 6 + l * 7 + rnd() * 3); g.stroke(); }
    }
  }, rx, ry),
  cobble: (rx = 3, ry = 6) => tex(256, (g, s) => {
    g.fillStyle = '#9a8f7e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) { const l = 120 + rnd() * 70; g.fillStyle = `rgb(${l + 30},${l + 18},${l - 6})`; g.beginPath(); g.roundRect((i % 9) * 29 + rnd() * 4, ((i / 9) | 0) * 25 + rnd() * 4, 25, 21, 6); g.fill(); }
  }, rx, ry),
  kilim: (rx = 1, ry = 1) => tex(256, (g, s) => {
    g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, s, s);
    const bands = ['#a63a2c', '#1f3f78', '#d19a3b', '#2c6f7d'];
    for (let r = 0; r < 8; r++) { g.fillStyle = bands[r % 4]; g.fillRect(0, r * 32 + 3, s, 8); for (let x = 0; x < s; x += 32) { g.beginPath(); g.moveTo(x, r * 32 + 20); g.lineTo(x + 16, r * 32 + 8); g.lineTo(x + 32, r * 32 + 20); g.lineTo(x + 16, r * 32 + 32); g.closePath(); g.fillStyle = bands[(r + 1) % 4]; g.fill(); } }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .06})`; g.fillRect(rnd() * s, rnd() * s, 2, 1); }
  }, rx, ry),
  grey: (rx = 1, ry = 1) => tex(128, (g, s) => { g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, s, s); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '60,60,60'},${rnd() * .12})`; g.fillRect(rnd() * s, rnd() * s, 1.5, 1.5); } }, rx, ry)
};

/* ---------- geometry helpers ---------- */
function put(parent, mesh, x, y, z, cast = true, rec = true) { mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = rec; parent.add(mesh); return mesh; }
export const B = (p, w, h, d, m, x, y, z, cast = true) => put(p, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, cast);
export const Cy = (p, rt, rb, h, m, x, y, z, seg = 28, cast = true) => put(p, new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z, cast);
export const Sp = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1, cast = true) => { const o = put(p, new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m), x, y, z, cast); o.scale.set(sx, sy, sz); return o; };
export const Lathe = (p, pts, m, x, y, z, seg = 40, cast = true) => put(p, new THREE.Mesh(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), seg), m), x, y, z, cast);
export const Tor = (p, r, t, m, x, y, z, rx = Math.PI / 2) => { const o = put(p, new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 40), m), x, y, z); o.rotation.x = rx; return o; };
export function Bar(p, m, a, b, r) {
  const s = new THREE.Vector3(...a), e = new THREE.Vector3(...b), mid = s.clone().lerp(e, .5);
  const o = Cy(p, r, r, s.distanceTo(e), m, mid.x, mid.y, mid.z, 8); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.sub(s).normalize()); return o;
}
/** wall slab in local XY (x = along wall, y = up) with optional rect/arched holes */
export function wall(p, { len, h, t = .25, holes = [], mat, x, z, ry = 0, y = 0 }) {
  const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, h); s.lineTo(-len / 2, h); s.closePath();
  for (const o of holes) {
    const q = new THREE.Path(), x0 = o.x - o.w / 2, x1 = o.x + o.w / 2;
    q.moveTo(x0, o.y0); q.lineTo(x1, o.y0); q.lineTo(x1, o.y1);
    if (o.arch) q.absarc(o.x, o.y1, o.w / 2, 0, Math.PI, false); else q.lineTo(x0, o.y1);
    q.lineTo(x0, o.y0); s.holes.push(q);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -t / 2);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
/** arched frame (stone surround) around an opening */
export function archFrame(p, { w, y1, thick = .16, depth = .2, mat, x, y = 0, z, ry = 0 }) {
  const s = new THREE.Shape(), ow = w / 2 + thick;
  s.moveTo(-ow, y); s.lineTo(ow, y); s.lineTo(ow, y1); s.absarc(0, y1, ow, 0, Math.PI, false); s.lineTo(-ow, y);
  const h = new THREE.Path(); h.moveTo(-w / 2, y); h.lineTo(w / 2, y); h.lineTo(w / 2, y1); h.absarc(0, y1, w / 2, 0, Math.PI, false); h.lineTo(-w / 2, y); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 20 }); g.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; p.add(m); return m;
}

/* ---------- shared props ---------- */
export function sky(scene, top, mid, bottom) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: new THREE.Color(top) }, m: { value: new THREE.Color(mid) }, b: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform vec3 t,m,b;void main(){float h=v.y;vec3 c=h>0.?mix(m,t,pow(h,.55)):mix(m,b,min(1.,-h*3.));gl_FragColor=vec4(c,1.);}' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), m); s.renderOrder = -1; scene.add(s); return s;
}
export function plant(p, x, z, pot, s = 1) {
  const leaf = M('#3d6a45', .7), leaf2 = M('#2f5a3a', .7);
  Lathe(p, [[0, 0], [.15, 0], [.24, .3], [.26, .42], [.22, .42], [.2, .38], [0, .38]].map(a => [a[0] * s, a[1] * s]), pot, x, 0, z);
  Cy(p, .21 * s, .21 * s, .03, M('#2b231c', 1), x, .39 * s, z, 16, false);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399, r = (.08 + (i % 5) * .05) * s, y = (.55 + i * .05) * s, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    Bar(p, leaf2, [x, .4 * s, z], [px, y, pz], .01 * s);
    const l = Sp(p, .1 * s, i % 2 ? leaf : leaf2, px, y, pz, 1, 2.2, .3); l.rotation.set(Math.sin(a) * .8, a, Math.cos(a) * .8);
  }
}
export function books(p, x, y, z, n, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const cols = ['#a65a3f', '#3f5f66', '#c8b48a', '#7a4f5a', '#e1d8c3', '#4e6b52'];
  let o = 0; for (let i = 0; i < n; i++) { const w = .03 + rnd() * .03, h = .2 + rnd() * .1; B(g, w, h, .2, M(cols[i % 6], .8), o + w / 2, h / 2, 0); o += w + .003; } return g;
}
