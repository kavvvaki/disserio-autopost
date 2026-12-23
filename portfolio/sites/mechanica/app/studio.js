// Lights and look shared by the live laboratory and the still renders (tools/mechanica/renders.mjs).
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function studio(gl, scene) {
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1;
  const pm = new T.PMREMGenerator(gl), room = new RoomEnvironment(); scene.environment = pm.fromScene(room, 0.03).texture; scene.environmentIntensity = 0.5; room.dispose(); pm.dispose();
  for (const [c, i, ...p] of [['#ffffff', 2.4, 30, 50, 40], ['#7cc4ff', 3.2, -40, 20, -25], ['#ff9a4d', 1.1, 40, -10, -20]]) { const l = new T.DirectionalLight(c, i); l.position.set(...p); scene.add(l); }
}
// Highlights one part; keeps the original material so it can be put back.
export function paint(group, on) {
  group?.traverse((o) => { if (!o.isMesh || o.userData.skip || o.userData.front) return;
    if (!on) { if (o.userData.m0) { [o.material].flat().forEach((x) => x.dispose()); o.material = o.userData.m0; delete o.userData.m0; } return; }
    if (o.userData.m0) return; o.userData.m0 = o.material; const lit = (x) => { const c = x.clone(); if (c.emissive) { c.color.lerp(new T.Color('#ff7a1a'), 0.6); c.emissive.set('#ff5a00'); c.emissiveIntensity = 0.16; } return c; }; o.material = Array.isArray(o.material) ? o.material.map(lit) : lit(o.material); });
}
