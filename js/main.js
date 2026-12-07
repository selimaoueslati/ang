import * as THREE from 'three';
import { seatAt, TABLE_C } from './kit.js';
import { buildTunis } from './tunis.js';
import { buildBerlin } from './berlin.js';
import { buildTable, updateTableProjections } from './table.js';
import { makePerson, animate, holoUniforms } from './people.js';

const $ = s => document.querySelector(s), canvas = $('canvas'), status = $('#status');
const say = t => { status.textContent = t; status.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => status.style.opacity = 0, 5000); };
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor');
const camera = new THREE.PerspectiveCamera(70, 1, .05, 600), rig = new THREE.Group(); rig.add(camera);
const fade = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false })); fade.renderOrder = 999; camera.add(fade);

/* Six seats around the table, including the player’s spot in Tunis. */
const SEAT = { lina: seatAt(0), mom: seatAt(60), sami: seatAt(120), visitor: seatAt(180), nanna: seatAt(240), dad: seatAt(300) };
const worlds = { tunis: buildTunis(), berlin: buildBerlin() };
const { visitor, ...familySeats } = SEAT;
const tableProjections = {
  tunis: buildTable(worlds.tunis.scene, 'tunis', SEAT),
  berlin: buildTable(worlds.berlin.scene, 'berlin', familySeats)
};
const cast = { tunis: [], berlin: [] };
for (const k of ['mom', 'sami', 'nanna', 'dad']) cast.tunis.push(makePerson(k, SEAT[k], worlds.tunis.scene));
cast.tunis.push(makePerson('lina', SEAT.lina, worlds.tunis.scene, { hologram: true, startRevealed: false }));
for (const k of ['mom', 'sami', 'nanna', 'dad']) cast.berlin.push(makePerson(k, SEAT[k], worlds.berlin.scene, { hologram: true, startRevealed: false }));
cast.tunis.find(p => p.key === 'mom').canWave = true;
for (const w of Object.values(worlds)) w.scene.add(rig);
$('#loading').style.opacity = 0; setTimeout(() => $('#loading').remove(), 900);

/* ---------- state ---------- */
let active = 'tunis', seated = false, yaw = 0, pitch = -.04, trans = null, doorState = { doorOpen: false }, linaShown = false;
const pos = new THREE.Vector3(0, 0, 8.2), keys = new Set(), guide = $('#guide'), R = .24;
const seatKey = () => active === 'tunis' ? 'visitor' : 'lina';
const isVR = () => renderer.xr.isPresenting;
function faceCentre(s) { return Math.atan2(TABLE_C.x - s.x, -(TABLE_C.z - s.z)); }
function place(x, z, y) { pos.set(x, 0, z); yaw = y; rig.rotation.y = -yaw; rig.position.set(x, 0, z);
  if (isVR()) { rig.updateMatrixWorld(true); const h = camera.getWorldPosition(new THREE.Vector3()); rig.position.x += x - h.x; rig.position.z += z - h.z; pos.set(x, 0, z); } }
function sit() { const s = SEAT[seatKey()], c = { x: s.x + (TABLE_C.x - s.x) * .06, z: s.z + (TABLE_C.z - s.z) * .06 }; seated = true; pitch = -.1; place(c.x, c.z, faceCentre(s)); }
function stand() { const s = SEAT[seatKey()], dx = s.x - TABLE_C.x, dz = s.z - TABLE_C.z, l = Math.hypot(dx, dz); seated = false; place(s.x + dx / l * .7, s.z + dz / l * .7, faceCentre(s)); }
function switchTo(key) {
  if (trans || key === active) return; trans = { t: 0, key };
}
function doSwitch(key) {
  active = key; $('#location').textContent = (key === 'tunis' ? 'Tunis, Tunisia' : 'Berlin, Germany') + ' · 2050';
  $('#tunis').setAttribute('aria-pressed', String(key === 'tunis')); $('#berlin').setAttribute('aria-pressed', String(key === 'berlin'));
  sit();
  if (key === 'berlin') { say(linaShown ? 'Your family is projected around your table in Berlin' : 'Lina is in Berlin. The holographic call has not started.'); }
  else { doorState.doorOpen = true; say(linaShown ? 'Lina joins from Berlin' : 'Lina’s seat is waiting'); }
}
function triggerLina() { const l = cast.tunis.find(p => p.key === 'lina'); if (l.revealing) return; linaShown = true; l.revealing = true;
  for (const relative of cast.berlin) relative.revealing = true;
  say('Lina accepted and is joining from Berlin…');
  setTimeout(() => { for (const p of cast.tunis) if (p.key !== 'lina') { p.gaze.forced = l.root.localToWorld(new THREE.Vector3(0, 1.2, 0)); p.gaze.next = 1e9; if (p.key === 'mom') { p.wave = 3; p.waveMax = 3; } if (p.key === 'dad') p.nod = 1.4; }
    setTimeout(() => { for (const p of cast.tunis) { p.gaze.forced = null; p.gaze.next = 0; } }, 4200); }, 900); }
const invitation = $('#invite'), inviteYes = $('#invite-yes'), inviteWait = $('#invite-wait');
let deferred = false;
const signCanvas = document.createElement('canvas');
signCanvas.width = 640; signCanvas.height = 192;
const signTexture = new THREE.CanvasTexture(signCanvas);
signTexture.colorSpace = THREE.SRGBColorSpace;
const chairSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTexture, transparent: true }));
chairSign.position.set(SEAT.lina.x, 1.19, SEAT.lina.z);
chairSign.scale.set(1.06, .32, 1);
chairSign.visible = false;
worlds.tunis.scene.add(chairSign);

function drawInvitationSign() {
  const ctx = signCanvas.getContext('2d');
  ctx.clearRect(0, 0, 640, 192);
  ctx.fillStyle = '#132c36';
  ctx.beginPath(); ctx.roundRect(5, 5, 630, 182, 24); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#6ad7e9'; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbf2df'; ctx.font = 'bold 44px system-ui';
  ctx.fillText(deferred ? 'Whenever Lina is ready' : 'Ask Lina to join?', 320, 83);
  ctx.fillStyle = '#9ce8ef'; ctx.font = '26px system-ui';
  ctx.fillText(isVR() ? (deferred ? 'Trigger · ask again' : 'Trigger · invite     Grip · wait') : 'Choose below', 320, 138);
  signTexture.needsUpdate = true;
}
function canInvite() {
  return active === 'tunis' && !trans && !linaShown && !guide.open &&
    Math.hypot(pos.x - SEAT.lina.x, pos.z - SEAT.lina.z) < 3.55;
}
let lastSign = '';
function updateInvitation() {
  const available = canInvite();
  invitation.hidden = !available || isVR();
  chairSign.visible = available;
  const key = `${deferred}:${isVR()}`;
  if (available && key !== lastSign) { drawInvitationSign(); lastSign = key; }
}
inviteYes.onclick = () => {
  if (!canInvite()) return;
  triggerLina();
  updateInvitation();
};
inviteWait.onclick = () => {
  if (!canInvite() || deferred) return;
  deferred = true;
  $('#invite-question').textContent = 'Lina’s seat is still open.';
  inviteYes.textContent = 'Invite Lina now';
  inviteWait.hidden = true;
  say('Lina’s seat stays open');
  updateInvitation();
};
$('#tunis').onclick = () => switchTo('tunis'); $('#berlin').onclick = () => switchTo('berlin');
const toggleSeat = () => { if (seated) stand(); else { const s = SEAT[seatKey()]; if (Math.hypot(pos.x - s.x, pos.z - s.z) < 1.7) sit(); else say('Walk closer to the empty chair to sit'); } };
const swap = () => switchTo(active === 'tunis' ? 'berlin' : 'tunis');
guide.querySelector('.close').onclick = () => guide.close();
addEventListener('keydown', e => { if (guide.open || e.altKey || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'z', 'q', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { e.preventDefault(); keys.add(k); }
  if (!e.repeat && k === 'e') toggleSeat(); if (!e.repeat && k === 'v') swap(); if (!e.repeat && k === 'i') { keys.clear(); guide.showModal(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
canvas.onpointerdown = e => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = e => { if (!canvas.hasPointerCapture(e.pointerId)) return; yaw += e.movementX * .005; pitch = Math.max(-.9, Math.min(.8, pitch - e.movementY * .004)); };

/* ---------- collisions ---------- */
function free(x, z) { const w = worlds[active];
  for (const c of w.colliders) if (x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R) return false;
  for (const c of w.circles) if (Math.hypot(x - c.x, z - c.z) < c.r + R) return false;
  for (const p of cast[active]) if (p.root.visible && Math.hypot(x - p.seat.x, z - p.seat.z) < .42) return false;
  return true; }
function step(dx, dz) { if (free(pos.x + dx, pos.z)) pos.x += dx; if (free(pos.x, pos.z + dz)) pos.z += dz; }
function walk(dt) { const dn = (...n) => n.some(k => keys.has(k)), f = +dn('w', 'z', 'arrowup') - +dn('s', 'arrowdown'), r = +dn('d') - +dn('q', 'a');
  yaw += (+dn('arrowright') - +dn('arrowleft')) * dt * 1.6; if (!f && !r) return; if (seated) stand();
  const sp = dt * 2.0 / Math.max(1, Math.hypot(f, r)); step((Math.sin(yaw) * f + Math.cos(yaw) * r) * sp, (-Math.cos(yaw) * f + Math.sin(yaw) * r) * sp); }

/* ---------- VR ---------- */
const vrBtn = $('#vr'), marker = new THREE.Mesh(new THREE.RingGeometry(.18, .25, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4fe0ff', transparent: true, opacity: .8 })); marker.visible = false; marker.position.y = .02;
const ctrls = [0, 1].map(i => { const c = renderer.xr.getController(i); c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1.5)]), new THREE.LineBasicMaterial({ color: '#8fe8ff' }))); rig.add(c); return c; });
const prev = {}; let aiming = null;
function vrInput() { const s = renderer.xr.getSession(); if (!s) return; let any = false;
  s.inputSources.forEach((src, i) => { const g = src.gamepad; if (!g) return; const id = src.handedness + i, b = g.buttons, ax = g.axes, st = prev[id] || (prev[id] = {});
    if (b[0]?.pressed && !st.t) { if (canInvite()) inviteYes.click(); else toggleSeat(); } if (b[1]?.pressed && !st.g) { if (canInvite() && !deferred) inviteWait.click(); else swap(); } st.t = b[0]?.pressed; st.g = b[1]?.pressed;
    const up = (ax[3] ?? 0) < -.6; const c = ctrls[i]; if (up && c) { aiming = c; any = true; const o = c.getWorldPosition(new THREE.Vector3()), d = new THREE.Vector3(0, 0, -1).applyQuaternion(c.getWorldQuaternion(new THREE.Quaternion()));
      if (d.y < -.04) { const t = Math.min(8, -o.y / d.y); marker.position.set(o.x + d.x * t, .02, o.z + d.z * t); marker.visible = true; marker.material.color.set(free(marker.position.x, marker.position.z) ? '#4fe0ff' : '#ff6a5a'); } }
    if (!up && st.up && marker.visible) { if (free(marker.position.x, marker.position.z)) { const h = camera.getWorldPosition(new THREE.Vector3()); rig.position.x += marker.position.x - h.x; rig.position.z += marker.position.z - h.z; seated = false; pos.set(marker.position.x, 0, marker.position.z); } marker.visible = false; }
    st.up = up; });
  if (!any) marker.visible = false; if (isVR()) { const h = camera.getWorldPosition(new THREE.Vector3()); pos.set(h.x, 0, h.z); } }
for (const w of Object.values(worlds)) w.scene.add(marker);
if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) vrBtn.hidden = false; }).catch(() => {});
vrBtn.onclick = async () => { try { const cur = renderer.xr.getSession(); if (cur) return cur.end(); const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] }); await renderer.xr.setSession(s); vrBtn.textContent = 'Exit VR'; s.addEventListener('end', () => vrBtn.textContent = 'Enter VR', { once: true }); } catch (e) { say('VR session unavailable on this device.'); } };

/* ---------- loop ---------- */
place(0, 8.2, 0); say('Walk toward the blue door');
let last = performance.now(), W = 0, H = 0; const head = new THREE.Vector3();
renderer.setAnimationLoop(now => {
  const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now; holoUniforms.uTime.value = t;
  if (trans) { trans.t += dt; const a = Math.min(1, trans.t / .45); fade.material.opacity = trans.t < .45 ? a : Math.max(0, 1 - (trans.t - .45) / .45);
    if (trans.t >= .45 && trans.key) { doSwitch(trans.key); trans.key = null; } if (trans.t > .9) { trans = null; fade.material.opacity = 0; } }
  if (!isVR()) { const w = canvas.clientWidth, h = canvas.clientHeight; if (w && (w !== W || h !== H)) { W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    if (!trans) walk(dt); rig.position.set(pos.x, 0, pos.z); rig.rotation.y = -yaw; camera.position.set(0, seated ? 1.2 : 1.64, 0); camera.rotation.set(pitch, 0, 0); }
  else { vrInput(); }
  const w = worlds[active]; w.update(dt, pos, doorState); renderer.toneMappingExposure = active === 'berlin' ? 1.45 : 1.05;
  updateInvitation();
  camera.getWorldPosition(head); head.y = 1.5;
  for (const p of cast[active]) { const targets = cast[active].filter(q => q !== p && q.root.visible).map(q => q.root.localToWorld(new THREE.Vector3(0, 1.2, 0))); targets.push(head.clone(), head.clone()); animate(p, t, dt, targets); }
  updateTableProjections(tableProjections[active], cast[active]);
  renderer.render(w.scene, camera);
});
window.__game = { get active() { return active; }, pos, cast, worlds, doorState, switchTo, toggleSeat, get seated() { return seated; }, setYaw: v => yaw = v, place };
