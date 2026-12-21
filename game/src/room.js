// The keeper's study: one circular-feeling room built from primitives and
// canvas textures. The great Fresnel lens is the bright signature centerpiece;
// door with three locks, clock, safe keypad and chart all read in one frame.
import * as THREE from 'three';
import {
  woodTexture, floorTexture, wallTexture, rugTexture, stormWindowTexture,
  clockFaceTexture, chartTexture, seaChartTexture, portraitTexture,
  projectionTexture, glowTexture,
} from './textures.js';

const std = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.05, ...opts });
const MAT = {
  brass: std(0xc9973f, { roughness: 0.32, metalness: 0.85 }),
  brassBright: std(0xf6c453, { roughness: 0.22, metalness: 0.9, emissive: 0x5a3405, emissiveIntensity: 0.35 }),
  iron: std(0x3c464e, { roughness: 0.45, metalness: 0.8 }),
  ironDark: std(0x222a30, { roughness: 0.55, metalness: 0.7 }),
  woodDark: std(0x4a3018),
  woodMid: std(0x6b4423),
  cream: std(0xf4e8c8),
  teal: std(0x14505a),
  red: std(0xc23b2e, { roughness: 0.5 }),
  amber: std(0xe8a83c, { roughness: 0.5 }),
  sea: std(0x1f8a8c, { roughness: 0.5 }),
  black: std(0x14181c, { roughness: 0.95 }),
};

function box(parent, w, h, d, x, y, z, mat, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
function cyl(parent, r1, r2, h, x, y, z, mat, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
  m.position.set(x, y, z); parent.add(m); return m;
}
function ball(parent, r, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat);
  m.position.set(x, y, z); parent.add(m); return m;
}
function torus(parent, r, tube, x, y, z, mat, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 48), mat);
  m.position.set(x, y, z); m.rotation.x = rx; m.rotation.y = ry; parent.add(m); return m;
}
function plane(parent, w, h, x, y, z, mat, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.rotation.x = rx; parent.add(m); return m;
}
function glowSprite(parent, scale, x, y, z, opacity, color = 0xffc46a) {
  const mat = new THREE.SpriteMaterial({
    map: glowTexture(), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(scale, scale, 1); s.position.set(x, y, z); parent.add(s); return s;
}
function framedPicture(parent, w, h, x, y, z, tex) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  box(g, w + 0.16, h + 0.16, 0.07, 0, 0, -0.02, MAT.woodDark);
  box(g, w + 0.07, h + 0.07, 0.08, 0, 0, -0.01, MAT.brass);
  plane(g, w, h, 0, 0, 0.035, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  return g;
}

export function buildRoom(scene) {
  const refs = { hotspots: [] };
  const room = new THREE.Group(); scene.add(room);
  const hotspot = (id, label, w, h, d, x, y, z) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.userData = { id, label };
    room.add(m); refs.hotspots.push(m); return m;
  };

  // ----- shell: floor, stone walls, beams -----
  const floor = plane(room, 17, 13, 0, 0, 0.6,
    new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.9 }), 0, -Math.PI / 2);
  floor.material.map.repeat.set(3, 2.4); floor.material.map.wrapS = floor.material.map.wrapT = THREE.RepeatWrapping;
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTexture(), roughness: 0.95 });
  wallMat.map.repeat.set(3, 1.4); wallMat.map.wrapS = wallMat.map.wrapT = THREE.RepeatWrapping;
  plane(room, 17, 7.2, 0, 3.6, -4.05, wallMat);
  plane(room, 13, 7.2, -7.6, 3.6, 0.6, wallMat, Math.PI / 2);
  plane(room, 13, 7.2, 7.6, 3.6, 0.6, wallMat, -Math.PI / 2);
  plane(room, 17, 13, 0, 6.6, 0.6, std(0x2a1c0e), 0, Math.PI / 2);
  box(room, 17, 1.05, 0.14, 0, 0.52, -3.98, new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.85 }));
  box(room, 17, 0.16, 0.2, 0, 1.1, -3.96, MAT.woodDark);
  for (let i = -2; i <= 2; i++) box(room, 0.34, 0.4, 12.4, i * 3.1, 6.35, 0.6, MAT.woodDark);
  const rug = plane(room, 6.6, 4.4, -0.2, 0.02, 0.4,
    new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }), 0, -Math.PI / 2);
  rug.rotation.z = 0.02;

  // ----- round storm window (left) -----
  const win = new THREE.Group(); win.position.set(-5.25, 4.05, -3.98); room.add(win);
  const winGlass = new THREE.Mesh(new THREE.CircleGeometry(1.28, 48),
    new THREE.MeshBasicMaterial({ map: stormWindowTexture() }));
  win.add(winGlass);
  torus(win, 1.3, 0.13, 0, 0, 0.04, MAT.woodDark);
  torus(win, 1.16, 0.035, 0, 0, 0.05, MAT.brass);
  box(win, 0.07, 2.5, 0.05, 0, 0, 0.05, MAT.woodDark);
  box(win, 2.5, 0.07, 0.05, 0, 0, 0.05, MAT.woodDark);
  glowSprite(win, 3.4, 0, 0, 0.12, 0.16, 0x7fd4d8);
  hotspot('window', 'Round window — storm over Gull Rock', 2.6, 2.6, 0.5, -5.25, 4.05, -3.8);
  framedPicture(room, 1.55, 1.16, -5.25, 1.78, -3.95, seaChartTexture());
  hotspot('seachart', 'Sea chart of the reef', 1.7, 1.3, 0.4, -5.25, 1.78, -3.8);

  // Telescope aimed at the window.
  const scope = new THREE.Group(); scope.position.set(-4.35, 0, -2.1); scope.rotation.y = 0.5; room.add(scope);
  const tube = cyl(scope, 0.09, 0.13, 1.5, 0, 1.45, 0, MAT.brass);
  tube.rotation.z = 0.72;
  cyl(scope, 0.05, 0.05, 1.25, 0, 0.62, 0, MAT.woodDark);
  for (let i = 0; i < 3; i++) {
    const leg = cyl(scope, 0.035, 0.035, 1.25, Math.cos(i * 2.1) * 0.34, 0.55, Math.sin(i * 2.1) * 0.34, MAT.woodDark);
    leg.rotation.z = Math.cos(i * 2.1) * 0.42; leg.rotation.x = -Math.sin(i * 2.1) * 0.42;
  }

  // ----- bookshelf (far left, angled) -----
  const shelf = new THREE.Group(); shelf.position.set(-6.55, 0, -0.9); shelf.rotation.y = 0.62; room.add(shelf);
  box(shelf, 2.3, 4.5, 0.14, 0, 2.25, -0.3, MAT.woodDark);
  box(shelf, 0.14, 4.5, 0.72, -1.12, 2.25, 0, MAT.woodDark);
  box(shelf, 0.14, 4.5, 0.72, 1.12, 2.25, 0, MAT.woodDark);
  box(shelf, 2.4, 0.16, 0.8, 0, 4.56, 0, MAT.woodDark);
  const spineColors = [0xa33b2e, 0x1f6b6e, 0xc9973f, 0x35507a, 0x5e3a6e, 0x2e6b3a, 0xb05a28, 0x74324a];
  for (let row = 0; row < 4; row++) {
    const yBase = 0.35 + row * 1.06;
    box(shelf, 2.24, 0.09, 0.7, 0, yBase, 0, MAT.woodMid);
    let x = -1.0;
    while (x < 0.92) {
      const bw = 0.11 + Math.random() * 0.09;
      const bh = 0.68 + Math.random() * 0.26;
      const book = box(shelf, bw, bh, 0.5, x + bw / 2, yBase + 0.05 + bh / 2, 0.02,
        std(spineColors[Math.floor(Math.random() * spineColors.length)], { roughness: 0.75 }));
      if (Math.random() < 0.12) book.rotation.z = 0.1;
      box(shelf, bw * 0.8, 0.035, 0.02, x + bw / 2, yBase + bh - 0.08, 0.28, MAT.brassBright);
      x += bw + 0.018;
    }
  }
  // The keeper's cat, asleep on top.
  const cat = new THREE.Group(); cat.position.set(-4.05, 0.04, 1.75); cat.rotation.y = 0.7; cat.scale.setScalar(1.3); room.add(cat);
  const catBody = ball(cat, 0.3, 0, 0.1, 0, MAT.black); catBody.scale.set(1.35, 0.62, 0.95);
  ball(cat, 0.19, 0.36, 0.18, 0.05, MAT.black);
  const earL = cyl(cat, 0.001, 0.07, 0.16, 0.3, 0.36, -0.09, MAT.black, 4);
  const earR = cyl(cat, 0.001, 0.07, 0.16, 0.42, 0.36, 0.16, MAT.black, 4);
  earL.rotation.y = earR.rotation.y = 0.6;
  refs.catTail = torus(cat, 0.3, 0.045, -0.42, 0.1, 0.1, MAT.black, Math.PI / 2.4);
  hotspot('books', 'Bookshelf — tides, wrecks, and signal codes', 2.4, 4.4, 1.2, -6.4, 2.3, -0.8);
  hotspot('cat', 'Mackerel the cat, asleep', 1.2, 0.8, 1.0, -4.05, 0.35, 1.75);

  // ----- wall clock with pendulum compartment -----
  const clock = new THREE.Group(); clock.position.set(-3.35, 4.15, -3.92); room.add(clock);
  box(clock, 1.34, 2.5, 0.24, 0, -0.35, -0.08, MAT.woodDark);
  box(clock, 1.18, 2.34, 0.26, 0, -0.35, -0.06, MAT.woodMid);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.56, 48),
    new THREE.MeshStandardMaterial({ map: clockFaceTexture(), roughness: 0.7 }));
  face.position.set(0, 0.42, 0.09); clock.add(face);
  torus(clock, 0.58, 0.055, 0, 0.42, 0.09, MAT.brass);
  const hourHand = new THREE.Group(); hourHand.position.set(0, 0.42, 0.13); clock.add(hourHand);
  box(hourHand, 0.07, 0.34, 0.02, 0, 0.13, 0, MAT.black);
  const minHand = new THREE.Group(); minHand.position.set(0, 0.42, 0.15); clock.add(minHand);
  box(minHand, 0.045, 0.5, 0.02, 0, 0.2, 0, MAT.black);
  ball(clock, 0.055, 0, 0.42, 0.16, MAT.brassBright);
  // Glass pendulum door + pendulum.
  box(clock, 0.78, 1.25, 0.03, 0, -0.95, 0.09,
    new THREE.MeshStandardMaterial({ color: 0xbfe6e1, transparent: true, opacity: 0.16, roughness: 0.15 }));
  const pendulum = new THREE.Group(); pendulum.position.set(0, -0.42, 0.02); clock.add(pendulum);
  cyl(pendulum, 0.022, 0.022, 0.95, 0, -0.48, 0, MAT.brass);
  const bob = cyl(pendulum, 0.17, 0.17, 0.05, 0, -1.0, 0, MAT.brassBright);
  bob.rotation.x = Math.PI / 2;
  pendulum.rotation.z = 0.16;
  // Compartment that pops open below the pendulum.
  const compartment = new THREE.Group(); compartment.position.set(0, -1.78, 0.02); clock.add(compartment);
  box(compartment, 0.9, 0.34, 0.3, 0, 0, -0.12, MAT.ironDark);
  refs.compartmentDoor = box(compartment, 0.94, 0.38, 0.06, 0, 0, 0.06, MAT.woodDark);
  ball(compartment, 0.05, 0, 0, 0.12, MAT.brassBright);
  refs.hourHand = hourHand; refs.minHand = minHand; refs.pendulum = pendulum;
  hotspot('clock', 'Stopped wall clock', 1.5, 2.9, 0.6, -3.35, 3.8, -3.7);

  framedPicture(room, 0.98, 1.3, -1.8, 4.3, -3.95, portraitTexture());
  hotspot('portrait', 'Portrait of Keeper Marlow', 1.15, 1.45, 0.4, -1.8, 4.3, -3.8);

  // ----- THE GREAT LENS (signature centerpiece) -----
  const lampBase = new THREE.Group(); lampBase.position.set(0.15, 0, -2.75); room.add(lampBase);
  cyl(lampBase, 0.95, 1.15, 0.32, 0, 0.16, 0, MAT.ironDark, 36);
  cyl(lampBase, 0.34, 0.5, 1.5, 0, 1.05, 0, MAT.iron, 24);
  torus(lampBase, 0.46, 0.07, 0, 1.78, 0, MAT.brass, Math.PI / 2);
  const lens = new THREE.Group(); lens.position.set(0.15, 3.05, -2.75); room.add(lens);
  const core = ball(lens, 0.52, 0, 0, 0,
    new THREE.MeshBasicMaterial({ color: 0xfff3cf }));
  core.scale.set(1, 1.25, 1);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffb84d, emissive: 0xff9a2e, emissiveIntensity: 1.5,
    transparent: true, opacity: 0.82, roughness: 0.25, metalness: 0.1,
  });
  const drum = cyl(lens, 0.92, 0.92, 1.55, 0, 0, 0, glassMat, 36);
  drum.material.side = THREE.DoubleSide;
  for (let i = 0; i < 7; i++) {
    const y = -0.72 + i * 0.24;
    const r = 0.92 - Math.abs(i - 3) * 0.045;
    torus(lens, r, 0.045, 0, y, 0, i % 2 ? MAT.brassBright : MAT.brass, Math.PI / 2);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    box(lens, 0.07, 1.6, 0.07, Math.cos(a) * 0.93, 0, Math.sin(a) * 0.93, MAT.brass);
  }
  cyl(lens, 0.98, 0.8, 0.22, 0, 0.9, 0, MAT.ironDark, 36);
  const cap = cyl(lens, 0.08, 0.72, 0.55, 0, 1.28, 0, MAT.iron, 36);
  ball(lens, 0.13, 0, 1.62, 0, MAT.brassBright);
  cyl(lens, 0.8, 0.98, 0.22, 0, -0.9, 0, MAT.ironDark, 36);
  refs.lensGlow = glowSprite(lens, 5.6, 0, 0, 0.35, 0.85);
  refs.lens = lens;
  // Sweeping light beam.
  const beam = new THREE.Group(); beam.position.set(0.15, 3.05, -2.75); room.add(beam);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffc46a, transparent: true, opacity: 0.1,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.7, 7.5, 32, 1, true), beamMat);
  cone.rotation.z = Math.PI / 2; cone.position.x = 3.75; beam.add(cone);
  const cone2 = cone.clone(); cone2.rotation.z = -Math.PI / 2; cone2.position.x = -3.75; beam.add(cone2);
  refs.beam = beam;
  hotspot('lens', 'The great Fresnel lens', 2.1, 2.4, 1.6, 0.15, 3.05, -2.6);

  // Projected numbers on the wall right of the lens (revealed by puzzle 4).
  refs.projection = plane(room, 2.5, 1.25, 2.5, 2.42, -3.93,
    new THREE.MeshBasicMaterial({ map: projectionTexture(), transparent: true, opacity: 0, depthWrite: false }));
  framedPicture(room, 1.6, 1.2, 2.5, 4.35, -3.95, chartTexture());
  hotspot('chart', 'Signal order chart', 1.8, 1.4, 0.4, 2.5, 4.35, -3.8);

  // ----- desk with teapot, oil lamp, drawer -----
  const desk = new THREE.Group(); desk.position.set(-2.55, 0, -0.55); desk.rotation.y = 0.1; room.add(desk);
  const deskWood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.8 });
  box(desk, 3.3, 0.14, 1.45, 0, 1.04, 0, deskWood);
  [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]].forEach(([x, z]) =>
    box(desk, 0.16, 1.0, 0.16, x, 0.5, z, MAT.woodDark));
  box(desk, 3.1, 0.5, 1.25, 0, 0.72, -0.02, MAT.woodMid);
  const drawer = new THREE.Group(); drawer.position.set(0.15, 0.74, 0.62); desk.add(drawer);
  box(drawer, 1.5, 0.42, 0.08, 0, 0, 0.02, deskWood);
  box(drawer, 1.34, 0.3, 0.02, 0, 0, 0.07, MAT.woodDark);
  ball(drawer, 0.07, 0, 0, 0.12, MAT.brassBright);
  const keyhole = cyl(drawer, 0.045, 0.045, 0.03, 0.5, 0, 0.08, MAT.ironDark);
  keyhole.rotation.x = Math.PI / 2;
  box(drawer, 1.4, 0.06, 0.85, 0, -0.18, -0.42, MAT.woodMid);
  refs.drawer = drawer;
  // Teapot (brass key hides beneath).
  const teapot = new THREE.Group(); teapot.position.set(-1.15, 1.11, 0.12); desk.add(teapot);
  const potBody = ball(teapot, 0.3, 0, 0.24, 0, std(0x1f6b6e, { roughness: 0.35, metalness: 0.4 }));
  potBody.scale.y = 0.82;
  cyl(teapot, 0.13, 0.17, 0.09, 0, 0.47, 0, MAT.brass);
  ball(teapot, 0.06, 0, 0.55, 0, MAT.woodDark);
  const spout = cyl(teapot, 0.045, 0.09, 0.42, -0.36, 0.3, 0, std(0x1f6b6e, { roughness: 0.35, metalness: 0.4 }));
  spout.rotation.z = 0.85;
  torus(teapot, 0.17, 0.035, 0.34, 0.28, 0, MAT.woodDark, 0, 0);
  cyl(teapot, 0.36, 0.4, 0.035, 0, 0.02, 0, MAT.cream, 32);
  refs.teapot = teapot;
  // Oil lamp.
  const oilLamp = new THREE.Group(); oilLamp.position.set(1.15, 1.11, -0.18); desk.add(oilLamp);
  cyl(oilLamp, 0.2, 0.26, 0.1, 0, 0.05, 0, MAT.brass, 28);
  ball(oilLamp, 0.17, 0, 0.2, 0, MAT.brass).scale.y = 0.75;
  const chimney = cyl(oilLamp, 0.09, 0.13, 0.44, 0, 0.52, 0,
    new THREE.MeshStandardMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.3, roughness: 0.1 }), 24);
  chimney.material.side = THREE.DoubleSide;
  refs.flame = ball(oilLamp, 0.075, 0, 0.42, 0, new THREE.MeshBasicMaterial({ color: 0xffd98a }));
  refs.flame.scale.set(0.8, 1.7, 0.8); refs.flame.visible = false;
  refs.lampGlow = glowSprite(oilLamp, 1.5, 0, 0.46, 0.1, 0);
  torus(oilLamp, 0.14, 0.025, 0.24, 0.22, 0, MAT.brass);
  refs.oilLamp = oilLamp;
  // Open logbook, mug, papers, spectacles.
  const bookL = box(desk, 0.52, 0.045, 0.72, -0.28, 1.14, 0.18, MAT.cream); bookL.rotation.z = 0.06; bookL.rotation.y = -0.2;
  const bookR = box(desk, 0.52, 0.045, 0.72, 0.24, 1.14, 0.1, MAT.cream); bookR.rotation.z = -0.06; bookR.rotation.y = -0.2;
  box(desk, 1.08, 0.03, 0.78, -0.02, 1.11, 0.14, std(0x5e2233)).rotation.y = -0.2;
  cyl(desk, 0.11, 0.09, 0.2, 0.72, 1.21, 0.38, std(0xc23b2e, { roughness: 0.4 }), 20);
  torus(desk, 0.075, 0.02, 0.84, 1.21, 0.38, std(0xc23b2e, { roughness: 0.4 }));
  const paper = plane(desk, 0.55, 0.75, -0.75, 1.12, 0.42, MAT.cream, 0, -Math.PI / 2);
  paper.rotation.z = 0.4;
  hotspot('teapot', 'Teapot, still warm', 0.95, 0.85, 0.95, -3.72, 1.4, -0.42);
  hotspot('drawer', 'Desk drawer — locked', 1.7, 0.65, 0.7, -2.4, 0.76, 0.15);
  hotspot('oillamp', 'Oil lamp, unlit', 0.75, 0.95, 0.75, -1.38, 1.55, -0.75);
  hotspot('logbook', 'Keeper\u2019s logbook', 1.2, 0.4, 0.95, -2.55, 1.2, -0.4);
  // Chair.
  const chair = new THREE.Group(); chair.position.set(-2.4, 0, 0.85); chair.rotation.y = Math.PI + 0.25; room.add(chair);
  box(chair, 0.85, 0.09, 0.8, 0, 0.62, 0, MAT.woodMid);
  box(chair, 0.85, 1.05, 0.09, 0, 1.2, -0.36, MAT.woodMid);
  [[-0.36, -0.33], [0.36, -0.33], [-0.36, 0.33], [0.36, 0.33]].forEach(([x, z]) =>
    cyl(chair, 0.045, 0.045, 0.62, x, 0.31, z, MAT.woodDark));

  // Keeper's boot with the crank handle sticking out.
  const boot = new THREE.Group(); boot.position.set(-4.75, 0, 0.55); boot.rotation.y = 0.7; room.add(boot);
  box(boot, 0.42, 0.22, 0.95, 0, 0.11, 0.12, std(0x2e2015, { roughness: 0.6 }));
  cyl(boot, 0.21, 0.24, 0.85, 0, 0.6, -0.22, std(0x3a2817, { roughness: 0.6 }), 20);
  torus(boot, 0.22, 0.035, 0, 1.02, -0.22, MAT.woodDark, Math.PI / 2);
  refs.bootCrank = new THREE.Group(); refs.bootCrank.position.set(0.05, 1.0, -0.22); boot.add(refs.bootCrank);
  const bcArm = cyl(refs.bootCrank, 0.035, 0.035, 0.55, 0, 0.24, 0, MAT.iron);
  bcArm.rotation.z = -0.5;
  const bcGrip = cyl(refs.bootCrank, 0.055, 0.055, 0.34, 0.24, 0.52, 0, MAT.woodMid);
  bcGrip.rotation.z = Math.PI / 2.4;
  hotspot('boot', 'Keeper\u2019s boot', 0.85, 1.5, 1.15, -4.75, 0.75, 0.55);

  // ----- orrery / lens mechanism pedestal -----
  const mech = new THREE.Group(); mech.position.set(1.7, 0, -0.95); room.add(mech);
  cyl(mech, 0.62, 0.78, 0.24, 0, 0.12, 0, MAT.ironDark, 32);
  cyl(mech, 0.2, 0.34, 1.05, 0, 0.75, 0, MAT.iron, 24);
  cyl(mech, 0.72, 0.72, 0.1, 0, 1.32, 0, MAT.woodDark, 36);
  torus(mech, 0.72, 0.035, 0, 1.38, 0, MAT.brass, Math.PI / 2);
  const orrery = new THREE.Group(); orrery.position.set(0, 1.75, 0); mech.add(orrery);
  ball(orrery, 0.17, 0, 0, 0, new THREE.MeshBasicMaterial({ color: 0xffd98a }));
  glowSprite(orrery, 0.95, 0, 0, 0.08, 0.55);
  refs.orreryRings = [];
  [[0.34, 0.5, 0x7fd4d8], [0.52, -0.35, 0xf6c453], [0.68, 0.9, 0xc23b2e]].forEach(([r, tilt, color]) => {
    const ring = torus(orrery, r, 0.016, 0, 0, 0, MAT.brass, Math.PI / 2 + tilt * 0.4, tilt);
    ball(ring, 0.055, r, 0, 0, std(color, { roughness: 0.4 }));
    refs.orreryRings.push(ring);
  });
  cyl(mech, 0.03, 0.03, 0.4, 0, 1.55, 0, MAT.brass);
  // Empty socket + hidden fitted assembly.
  const socket = cyl(mech, 0.16, 0.16, 0.1, 0.52, 1.05, 0.34, MAT.ironDark, 24);
  socket.rotation.x = Math.PI / 2.6;
  refs.assembly = new THREE.Group(); refs.assembly.position.set(0.52, 1.05, 0.42); mech.add(refs.assembly);
  const gearDisc = cyl(refs.assembly, 0.21, 0.21, 0.07, 0, 0, 0, MAT.brassBright, 24);
  gearDisc.rotation.x = Math.PI / 2;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    box(refs.assembly, 0.07, 0.09, 0.07, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0, MAT.brassBright);
  }
  const crankArm = box(refs.assembly, 0.06, 0.44, 0.06, 0.16, -0.18, 0.1, MAT.iron);
  crankArm.rotation.z = 0.5;
  const crankGrip = cyl(refs.assembly, 0.05, 0.05, 0.3, 0.28, -0.36, 0.22, MAT.woodMid);
  crankGrip.rotation.x = Math.PI / 2;
  refs.assembly.visible = false;
  hotspot('mechanism', 'Lens mechanism — empty socket', 1.7, 2.1, 1.5, 1.7, 1.15, -0.85);

  // ----- iron safe with keypad -----
  const safe = new THREE.Group(); safe.position.set(3.75, 0, -0.55); safe.rotation.y = -0.16; room.add(safe);
  box(safe, 1.5, 0.22, 1.15, 0, 0.11, 0, MAT.woodDark);
  box(safe, 1.34, 1.5, 1.02, 0, 0.97, 0, std(0x274b52, { roughness: 0.42, metalness: 0.65 }));
  box(safe, 1.42, 0.1, 1.1, 0, 1.76, 0, MAT.woodMid);
  const safeDoor = new THREE.Group(); safeDoor.position.set(-0.6, 0.97, 0.52); safe.add(safeDoor);
  box(safeDoor, 1.2, 1.34, 0.09, 0.6, 0, 0, std(0x2e5a62, { roughness: 0.38, metalness: 0.7 }));
  torus(safeDoor, 0.3, 0.045, 0.42, 0.05, 0.1, MAT.brassBright);
  ball(safeDoor, 0.08, 0.42, 0.05, 0.12, MAT.brass);
  for (let i = 0; i < 3; i++) {
    const spoke = box(safeDoor, 0.56, 0.05, 0.04, 0.42, 0.05, 0.1, MAT.brass);
    spoke.rotation.z = (i / 3) * Math.PI;
  }
  // Keypad plate with nine glowing buttons.
  box(safeDoor, 0.42, 0.58, 0.05, 0.95, 0.18, 0.07, MAT.ironDark);
  refs.keypadButtons = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const b = cyl(safeDoor, 0.045, 0.045, 0.035, 0.83 + c * 0.12, 0.36 - r * 0.15, 0.11,
      std(0xffcf7d, { emissive: 0xcc7a1a, emissiveIntensity: 0.55, roughness: 0.4 }), 16);
    b.rotation.x = Math.PI / 2;
    refs.keypadButtons.push(b);
  }
  const safeGlow = glowSprite(safeDoor, 0.85, 0.95, 0.18, 0.22, 0.4);
  safeGlow.material.color.set(0xffb84d);
  refs.safeDoor = safeDoor;
  // Treasures inside, revealed when the door swings.
  refs.safeContents = new THREE.Group(); refs.safeContents.position.set(0, 0.97, 0.18); safe.add(refs.safeContents);
  box(refs.safeContents, 1.1, 1.24, 0.06, 0, 0, -0.28, std(0x0e2229));
  const glowIn = glowSprite(refs.safeContents, 1.5, 0, 0.1, 0.25, 0);
  refs.safeGlowIn = glowIn;
  torus(refs.safeContents, 0.13, 0.04, -0.28, 0.28, 0, MAT.iron);
  box(refs.safeContents, 0.5, 0.07, 0.07, 0.02, 0.28, 0, MAT.iron);
  box(refs.safeContents, 0.08, 0.2, 0.07, 0.2, 0.18, 0, MAT.iron);
  cyl(refs.safeContents, 0.09, 0.09, 0.34, 0.34, -0.3, 0,
    std(0xbfe6e1, { transparent: true, opacity: 0.55, emissive: 0x2e6b6e, emissiveIntensity: 0.6 }), 18);
  hotspot('safe', 'Iron safe — keypad lock', 1.65, 1.9, 1.3, 3.75, 1.0, -0.45);

  // ----- fuse box + signal levers -----
  const fuseBox = new THREE.Group(); fuseBox.position.set(3.6, 3.3, -3.92); room.add(fuseBox);
  box(fuseBox, 0.78, 1.0, 0.22, 0, 0, 0, MAT.ironDark);
  box(fuseBox, 0.66, 0.88, 0.05, 0, 0, 0.12, std(0x35505a, { roughness: 0.45, metalness: 0.6 }));
  refs.fuseSlot = cyl(fuseBox, 0.09, 0.09, 0.3, 0, 0.16, 0.18,
    std(0x10181c, { roughness: 0.6 }), 16);
  refs.fuseLamp = ball(fuseBox, 0.07, 0, -0.28, 0.16,
    std(0x552211, { emissive: 0x000000, roughness: 0.4 }));
  const boltSign = plane(fuseBox, 0.26, 0.26, 0, 0.62, 0.13,
    new THREE.MeshBasicMaterial({ color: 0xffcf7d, transparent: true, opacity: 0.9 }));
  boltSign.rotation.z = Math.PI / 4;
  hotspot('fusebox', 'Fuse box — one fuse missing', 1.0, 1.25, 0.5, 3.6, 3.3, -3.75);

  const leverPanel = new THREE.Group(); leverPanel.position.set(4.15, 1.72, -3.9); room.add(leverPanel);
  box(leverPanel, 1.15, 1.5, 0.18, 0, 0, 0, MAT.woodDark);
  box(leverPanel, 1.0, 1.34, 0.06, 0, 0, 0.1, std(0x274b52, { roughness: 0.5, metalness: 0.4 }));
  refs.levers = {};
  [['sea', MAT.sea, -0.32], ['lamp', MAT.amber, 0], ['danger', MAT.red, 0.32]].forEach(([id, mat, x]) => {
    box(leverPanel, 0.09, 0.72, 0.04, x, 0.08, 0.14, MAT.ironDark);
    const pivot = new THREE.Group(); pivot.position.set(x, -0.24, 0.16); leverPanel.add(pivot);
    cyl(pivot, 0.03, 0.03, 0.66, 0, 0.33, 0.05, MAT.iron);
    ball(pivot, 0.105, 0, 0.7, 0.08, mat);
    pivot.rotation.x = -0.42;
    refs.levers[id] = pivot;
    hotspot('lever-' + id, id.toUpperCase() + ' signal lever', 0.34, 1.15, 0.45, 4.15 + x, 1.95, -3.7);
  });

  // ----- the door with THREE locks -----
  const doorFrame = new THREE.Group(); doorFrame.position.set(5.75, 0, -3.95); room.add(doorFrame);
  box(doorFrame, 2.15, 4.05, 0.24, 0, 2.0, -0.06, MAT.woodDark);
  // Dawn waiting behind the door.
  refs.dawn = plane(doorFrame, 1.8, 3.75, 0, 1.88, 0.07,
    new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0 }));
  refs.dawnGlow = glowSprite(doorFrame, 4.6, 0, 2.0, 0.5, 0, 0xffbe6a);
  const door = new THREE.Group(); door.position.set(-0.88, 0, 0.1); doorFrame.add(door);
  const doorWood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.82 });
  box(door, 1.76, 3.72, 0.13, 0.88, 1.86, 0, doorWood);
  const arch = cyl(door, 0.88, 0.88, 0.13, 0.88, 3.72, 0, doorWood, 36);
  arch.rotation.x = Math.PI / 2;
  [0.55, 1.85, 3.1].forEach((y) => box(door, 1.8, 0.2, 0.05, 0.88, y, 0.09, MAT.ironDark));
  for (let i = 0; i < 5; i++) {
    ball(door, 0.045, 0.18 + i * 0.36, 1.85, 0.13, MAT.iron);
  }
  // Small round window in the door, dawn-coloured.
  const porthole = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32),
    new THREE.MeshBasicMaterial({ color: 0x9fd4dc }));
  porthole.position.set(0.88, 3.25, 0.08); door.add(porthole);
  torus(door, 0.28, 0.045, 0.88, 3.25, 0.09, MAT.brass);
  refs.door = door;
  // Lock 1: padlock on a hasp (left).
  refs.padlock = new THREE.Group(); refs.padlock.position.set(0.22, 2.32, 0.16); door.add(refs.padlock);
  box(refs.padlock, 0.34, 0.1, 0.05, -0.12, 0.22, -0.04, MAT.iron);
  const shackle = torus(refs.padlock, 0.13, 0.035, 0, 0.16, 0, MAT.iron);
  shackle.scale.y = 1.25;
  box(refs.padlock, 0.34, 0.4, 0.13, 0, -0.08, 0, MAT.brassBright);
  ball(refs.padlock, 0.055, 0, -0.04, 0.08, MAT.ironDark);
  box(refs.padlock, 0.05, 0.13, 0.03, 0, -0.15, 0.08, MAT.ironDark);
  hotspot('padlock', 'Padlock — first lock', 0.6, 0.85, 0.5, 5.09, 2.35, -3.72);
  // Lock 2: sliding bolt (middle).
  refs.bolt = new THREE.Group(); refs.bolt.position.set(0, 1.42, 0.14); door.add(refs.bolt);
  box(refs.bolt, 1.15, 0.17, 0.1, 0.75, 0, 0, MAT.iron);
  ball(refs.bolt, 0.09, 0.35, 0, 0.1, MAT.brassBright);
  box(door, 0.16, 0.34, 0.08, 0.25, 1.42, 0.12, MAT.ironDark);
  box(door, 0.16, 0.34, 0.08, 1.28, 1.42, 0.12, MAT.ironDark);
  hotspot('bolt', 'Iron bolt — second lock', 1.5, 0.55, 0.5, 5.6, 1.42, -3.72);
  // Lock 3: keyhole plate (right).
  const plate = cyl(door, 0.21, 0.21, 0.06, 1.45, 2.05, 0.1, MAT.brassBright, 28);
  plate.rotation.x = Math.PI / 2;
  ball(door, 0.07, 1.45, 2.12, 0.15, MAT.black);
  box(door, 0.07, 0.18, 0.04, 1.45, 1.95, 0.15, MAT.black);
  ball(door, 0.11, 1.45, 1.62, 0.16, MAT.brass);
  hotspot('keyhole', 'Keyhole plate — third lock', 0.62, 0.95, 0.5, 6.32, 1.95, -3.72);
  hotspot('door', 'The door — three locks hold it', 1.9, 3.9, 0.45, 5.75, 1.95, -3.78);

  // Coat stand, crates, rope — dressing.
  const stand = new THREE.Group(); stand.position.set(6.7, 0, 0.9); room.add(stand);
  cyl(stand, 0.05, 0.07, 2.5, 0, 1.25, 0, MAT.woodDark);
  cyl(stand, 0.42, 0.5, 0.1, 0, 0.05, 0, MAT.woodDark, 24);
  for (let i = 0; i < 4; i++) {
    const hook = cyl(stand, 0.03, 0.03, 0.5, Math.cos(i * 1.57) * 0.22, 2.32, Math.sin(i * 1.57) * 0.22, MAT.woodDark);
    hook.rotation.z = Math.cos(i * 1.57) * 0.9; hook.rotation.x = -Math.sin(i * 1.57) * 0.9;
  }
  const coat = cyl(stand, 0.16, 0.42, 1.25, 0.3, 1.55, 0.1, std(0xb05a28, { roughness: 0.9 }), 18);
  coat.rotation.z = 0.08;
  cyl(stand, 0.34, 0.36, 0.05, -0.28, 2.42, -0.05, std(0x8a5a2e), 24);
  cyl(stand, 0.2, 0.22, 0.2, -0.28, 2.53, -0.05, std(0x8a5a2e), 24);
  hotspot('coat', 'Oilskin coat, still dripping', 1.1, 2.5, 1.1, 6.7, 1.4, 0.9);
  box(room, 0.9, 0.9, 0.9, 6.95, 0.45, -1.1, MAT.woodMid, 0.2);
  box(room, 0.7, 0.7, 0.7, 6.9, 1.25, -1.15, MAT.woodDark, -0.15);
  torus(room, 0.42, 0.11, -6.3, 0.13, 1.9, std(0xa8895a, { roughness: 1 }), Math.PI / 2);
  torus(room, 0.3, 0.1, -6.3, 0.3, 1.9, std(0x96754a, { roughness: 1 }), Math.PI / 2);

  // Hanging lanterns.
  refs.lanterns = [];
  [[-4.6, 1.6], [4.8, 1.2]].forEach(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 6.5, z); room.add(g);
    cyl(g, 0.02, 0.02, 1.5, 0, -0.75, 0, MAT.ironDark);
    cyl(g, 0.3, 0.36, 0.12, 0, -1.55, 0, MAT.ironDark, 20);
    const bulb = ball(g, 0.21, 0, -1.85, 0, new THREE.MeshBasicMaterial({ color: 0xffdf9e }));
    bulb.scale.y = 1.2;
    cyl(g, 0.36, 0.3, 0.12, 0, -2.14, 0, MAT.ironDark, 20);
    glowSprite(g, 2.1, 0, -1.85, 0.1, 0.5);
    refs.lanterns.push(g);
  });

  // Hover ring that hugs the pointed-at object.
  refs.hoverRing = torus(room, 0.5, 0.03, 0, -10, 0,
    new THREE.MeshBasicMaterial({ color: 0x8fd8d2, transparent: true, opacity: 0.9 }));
  refs.hoverRing.visible = false;

  return refs;
}

export function setClockHands(refs, hour, minute) {
  refs.hourHand.rotation.z = -(((hour % 12) + minute / 60) / 12) * Math.PI * 2;
  refs.minHand.rotation.z = -(minute / 60) * Math.PI * 2;
}
