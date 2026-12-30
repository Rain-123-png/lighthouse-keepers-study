// The Lighthouse Keeper's Study — game logic, interaction, poses for screenshots.
import * as THREE from 'three';
import { buildRoom, setClockHands } from './room.js';
import { ITEMS, SAFE_CODE, CLOCK_TARGET, LEVER_ORDER, stageFor } from './puzzles.js';
import { renderInventory, renderNotebook } from './inventory.js';
import { initAudio, setMuted, isMuted, sfx, startAmbience } from './audio.js';

const $ = (id) => document.getElementById(id);
const pose = new URLSearchParams(location.search).get('pose');

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x06181d);
scene.fog = new THREE.Fog(0x06181d, 16, 30);
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 60);
camera.position.set(0, 2.85, 5.3);

scene.add(new THREE.HemisphereLight(0x9fd4dc, 0x3a2410, 0.85));
const lampLight = new THREE.PointLight(0xffb84d, 90, 22, 1.7);
lampLight.position.set(0.15, 3.1, -2.2);
scene.add(lampLight);
const windowLight = new THREE.DirectionalLight(0x7fd4d8, 0.9);
windowLight.position.set(-6, 5, 1);
scene.add(windowLight);
const fillLight = new THREE.PointLight(0xffd9a0, 26, 18, 1.8);
fillLight.position.set(0, 4.6, 3.4);
scene.add(fillLight);
const deskLight = new THREE.PointLight(0xffc46a, 0, 7, 1.8);
deskLight.position.set(-1.4, 1.9, -0.6);
scene.add(deskLight);

const refs = buildRoom(scene);
setClockHands(refs, 3, 33);
refs.pendulum.rotation.z = 0.16;

// ---------- state ----------
const flags = {
  hasBrassKey: false, drawerOpen: false, lampLit: false, clockOpen: false,
  hasAssembly: false, lensAwake: false, safeOpen: false, powerOn: false,
  padlockOpen: false, boltOpen: false, keyOpen: false, escaped: false,
};
let inventory = [];
let selected = null;
let clues = [];
let clueKeys = new Set();
let mode = 'title'; // title | playing | paused | won
let elapsed = 0;
let hintsUsed = 0;
let hintStep = 0;
let lastStageId = '';
let leverProgress = [];
let keypadEntry = '';
let clockSet = { hour: 3, minute: 33 };
let beamSpeed = 0.22;
let pendulumSwing = 0;

function addClue(key, html) {
  if (clueKeys.has(key)) return;
  clueKeys.add(key);
  clues.push(html);
  renderNotebook($('clue-list'), clues);
}
function give(id) {
  if (!inventory.includes(id)) inventory.push(id);
  refreshInventory();
}
function take(id) {
  inventory = inventory.filter((i) => i !== id);
  if (selected === id) selected = null;
  refreshInventory();
}
function has(id) { return inventory.includes(id); }
function refreshInventory() {
  renderInventory($('inventory'), inventory, selected, ITEMS, pickItem);
}
function locksOpen() {
  return (flags.padlockOpen ? 1 : 0) + (flags.boltOpen ? 1 : 0) + (flags.keyOpen ? 1 : 0);
}
function score() {
  return Math.max(100, 1000 - hintsUsed * 25 - Math.floor(elapsed / 6));
}
function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
}
function refreshHud() {
  const stage = stageFor(flags);
  if (stage.id !== lastStageId) { lastStageId = stage.id; hintStep = 0; }
  $('objective-text').textContent = stage.objective;
  $('timer').textContent = fmtTime(elapsed);
  $('score').textContent = score();
  $('locks').textContent = locksOpen() + ' / 3';
}

// ---------- toast / hint ----------
let toastTimer = null;
function toast(msg, ms = 3400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
let hintTimer = null;
function showHint() {
  if (mode !== 'playing') return;
  const stage = stageFor(flags);
  const text = stage.hints[Math.min(hintStep, stage.hints.length - 1)];
  hintStep++; hintsUsed++;
  const el = $('hint-bar');
  el.textContent = 'Hint: ' + text + '  (−25)';
  el.classList.add('show');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => el.classList.remove('show'), 5200);
  sfx.click();
  refreshHud();
}

// ---------- tiny tween system ----------
const tweens = [];
function tween(dur, update, done) {
  tweens.push({ t: 0, dur, update, done });
}
function stepTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur);
    tw.update(k * k * (3 - 2 * k));
    if (k >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
  }
}

// ---------- inventory picking / combining ----------
function pickItem(id) {
  initAudio();
  if (selected && selected !== id) {
    const pair = [selected, id].sort().join('+');
    if (pair === 'crank+gear') {
      take('gear'); take('crank'); selected = null;
      give('crankAssembly');
      flags.hasAssembly = true;
      sfx.combine();
      toast('Gear married to crank. The assembly clicks together like it was always one thing.');
      addClue('assembly', '<b>Crank assembly</b> — gear + crank, ready for a socket.');
      refreshHud();
      return;
    }
    toast(ITEMS[selected].name + ' and ' + ITEMS[id].name + ' refuse to become anything together.');
    sfx.locked();
  }
  selected = selected === id ? null : id;
  if (selected) toast(ITEMS[id].name + ' — ' + ITEMS[id].blurb + ' Now click where to use it.', 2600);
  sfx.click();
  refreshInventory();
}

// ---------- puzzle actions ----------
function openDrawer() {
  flags.drawerOpen = true;
  sfx.drawer();
  const z0 = refs.drawer.position.z;
  tween(0.8, (k) => { refs.drawer.position.z = z0 + k * 0.55; });
  give('logPage'); give('matches');
  addClue('drawer', '<b>Logbook page</b> — torn out, ink faded to ghosts. It needs warm light.');
  addClue('matches', '<b>Storm matches</b> — dry, in a tin, in the drawer.');
  toast('The drawer sighs open: a torn logbook page and a tin of storm matches.');
  refreshHud();
}
function lightLamp() {
  flags.lampLit = true;
  sfx.match();
  refs.flame.visible = true;
  tween(0.9, (k) => {
    refs.lampGlow.material.opacity = k * 0.85;
    deskLight.intensity = k * 14;
  });
  addClue('time', '<b>By lamplight the page reads:</b> “Lamp lit at <b>11:47</b>. '
    + 'I hid the gear where time sleeps. — E.M.”');
  toast('Lamplight wakes the faded ink: “Lamp lit at 11:47. I hid the gear where time sleeps.”', 5200);
  refreshHud();
}
function openClock() {
  flags.clockOpen = true;
  sfx.chime();
  pendulumSwing = 1;
  const door = refs.compartmentDoor;
  const y0 = door.position.y;
  tween(0.7, (k) => { door.position.y = y0 - k * 0.42; door.rotation.x = k * 0.7; });
  give('gear'); give('padlockKey');
  addClue('clock', '<b>Clock compartment</b> — a brass gear and a small padlock key slept inside.');
  toast('Inside the clock: a brass gear and a small padlock key. Time was keeping them safe.');
  refreshHud();
}
function wakeLens() {
  flags.lensAwake = true;
  take('crankAssembly');
  refs.assembly.visible = true;
  sfx.gear();
  let spin = 0;
  tween(2.2, (k) => {
    refs.assembly.rotation.z = -k * Math.PI * 6;
    refs.projection.material.opacity = Math.max(0, k - 0.35) * 1.5;
    lampLight.intensity = 90 + k * 55;
    spin = k;
  }, () => { beamSpeed = 0.85; });
  addClue('code', '<b>The lens projects:</b> <b>2 7 4 9</b> — burned bright on the wall.');
  toast('The lens turns, gathers its light — and projects 2 7 4 9 on the wall!', 5200);
  refreshHud();
}
function openSafe() {
  flags.safeOpen = true;
  sfx.unlock();
  tween(1.1, (k) => {
    refs.safeDoor.rotation.y = -k * 1.85;
    refs.safeGlowIn.material.opacity = k * 0.8;
  });
  give('ironKey'); give('fuse');
  addClue('safe', '<b>Inside the safe:</b> a heavy iron key and a glass fuse.');
  toast('The safe swings open: a heavy iron key and a glass fuse, side by side.');
  refreshHud();
}
function restorePower() {
  flags.powerOn = true;
  take('fuse');
  sfx.power();
  refs.fuseSlot.material = new THREE.MeshStandardMaterial({
    color: 0xbfe6e1, emissive: 0x2e8a8c, emissiveIntensity: 1.2, transparent: true, opacity: 0.8,
  });
  refs.fuseLamp.material = new THREE.MeshStandardMaterial({
    color: 0x7dffb0, emissive: 0x1fae54, emissiveIntensity: 1.6,
  });
  tween(0.8, (k) => { fillLight.intensity = 26 + k * 22; });
  addClue('power', '<b>Power restored</b> — the signal levers hum, waiting for their order.');
  toast('The fuse seats with a click. Somewhere, relays wake. The levers are live.');
  refreshHud();
}
function throwLever(id) {
  if (!flags.powerOn) {
    sfx.locked();
    toast('The ' + id.toUpperCase() + ' lever is dead. No current runs to it — yet.');
    return;
  }
  if (flags.boltOpen) { toast('The bolt is already drawn. The levers rest.'); return; }
  const pivot = refs.levers[id];
  sfx.lever();
  tween(0.35, (k) => { pivot.rotation.x = -0.42 + k * 0.84; });
  leverProgress.push(id);
  const expected = LEVER_ORDER[leverProgress.length - 1];
  if (id !== expected) {
    sfx.error();
    toast('A clunk, a buzz — wrong order. The levers spring back. Check the chart.');
    setTimeout(() => {
      for (const key of Object.keys(refs.levers)) {
        const p = refs.levers[key];
        tween(0.4, (k) => { p.rotation.x = 0.42 - k * 0.84; });
      }
      leverProgress = [];
    }, 650);
    return;
  }
  if (leverProgress.length === LEVER_ORDER.length) {
    flags.boltOpen = true;
    setTimeout(() => {
      sfx.bolt();
      const x0 = refs.bolt.position.x;
      tween(0.9, (k) => { refs.bolt.position.x = x0 - k * 0.78; });
      toast('SEA, LAMP, DANGER — the great bolt slides home. One lock down!', 4600);
      refreshHud();
    }, 400);
  } else {
    toast(id.toUpperCase() + ' lever thrown. ' + (LEVER_ORDER.length - leverProgress.length) + ' to go.');
  }
}
function openPadlock() {
  flags.padlockOpen = true;
  sfx.unlock();
  const p = refs.padlock;
  const y0 = p.position.y;
  tween(0.9, (k) => {
    p.position.y = y0 - k * 1.95;
    p.rotation.z = k * 2.4;
    p.position.z = 0.16 + k * 0.35;
  });
  toast('The little gull key turns. The padlock clatters to the floorboards.');
  refreshHud();
}
function openKeyhole() {
  flags.keyOpen = true;
  sfx.unlock();
  toast('The iron key turns like it is arguing, then gives. The keyhole lock is open.');
  refreshHud();
}
function escape() {
  if (flags.escaped) return;
  flags.escaped = true;
  mode = 'won';
  sfx.doorCreak();
  setTimeout(() => sfx.escape(), 700);
  const camFrom = camera.position.clone();
  tween(3.2, (k) => {
    refs.door.rotation.y = -k * 1.85;
    refs.dawn.material.opacity = k;
    refs.dawnGlow.material.opacity = k * 0.9;
    camera.position.lerpVectors(camFrom, new THREE.Vector3(4.6, 2.3, 0.6), k * 0.75);
    yaw = -0.62 * k; pitch = -0.02;
  }, showVictory);
  refreshHud();
}
function grade() {
  const s = score();
  return s >= 880 ? 'S — Keeper of the Light' : s >= 760 ? 'A — Steady Hand'
    : s >= 620 ? 'B — Storm Survivor' : 'C — Out at Last';
}
function showVictory() {
  $('victory-stats').innerHTML =
    '<div class="vstat"><label>TIME</label><strong>' + fmtTime(elapsed) + '</strong></div>'
    + '<div class="vstat"><label>SCORE</label><strong>' + score() + '</strong></div>'
    + '<div class="vstat"><label>GRADE</label><strong>' + grade().split(' ')[0] + '</strong></div>';
  $('victory-line').textContent = grade() + '. Hints used: ' + hintsUsed
    + '. The lamp turns on, patient as ever — you step into the washed, gold morning.';
  $('victory-card').classList.remove('hidden');
}

// ---------- hotspot dispatch ----------
function useHotspot(id) {
  if (mode !== 'playing') return;
  initAudio();
  const sel = selected;
  switch (id) {
    case 'teapot':
      if (flags.hasBrassKey) { toast('Only tea now. It has gone quite cold.'); break; }
      flags.hasBrassKey = true;
      sfx.pickup();
      tween(0.7, (k) => {
        refs.teapot.position.y = 1.11 + Math.sin(k * Math.PI) * 0.34;
        refs.teapot.position.x = -1.15 - k * 0.42;
        refs.teapot.rotation.z = k * 0.22;
      });
      give('brassKey');
      addClue('teapot', '<b>Under the teapot:</b> a brass key, kept warm.');
      toast('Beneath the teapot: a brass key, kept warm all night.');
      break;
    case 'drawer':
      if (flags.drawerOpen) { toast('The drawer is open and empty now.'); break; }
      if (has('brassKey')) { sfx.unlock(); take('brassKey'); setTimeout(openDrawer, 320); }
      else { sfx.locked(); toast('Locked. The keyhole is brass, and somewhere a brass key is hiding.'); }
      break;
    case 'oillamp':
      if (flags.lampLit) { toast('The oil lamp burns steady and kind.'); break; }
      if (has('matches')) { take('matches'); lightLamp(); }
      else toast('An unlit oil lamp. It wants a match.');
      break;
    case 'logbook':
      toast(flags.lampLit
        ? '“Lamp lit at 11:47. I hid the gear where time sleeps.”'
        : 'The logbook\u2019s last page is torn out. The rest is weather and gulls.');
      sfx.click();
      break;
    case 'boot':
      if (has('crank') || flags.hasAssembly || flags.lensAwake) {
        toast('One boot, smelling of salt and leather. Nothing else.');
      } else {
        refs.bootCrank.visible = false;
        give('crank');
        sfx.pickup();
        addClue('boot', '<b>In the keeper\u2019s boot:</b> a crank handle, stored like a secret.');
        toast('Inside the boot: a crank handle. The keeper stored everything oddly.');
      }
      break;
    case 'clock':
      if (flags.clockOpen) { toast('The clock ticks again, pleased with itself. 11:47 and counting.'); break; }
      $('clock-panel').classList.remove('hidden');
      updateClockPanel();
      sfx.click();
      break;
    case 'mechanism':
      if (flags.lensAwake) { toast('The mechanism turns smoothly now. The lens remembers 2 7 4 9.'); break; }
      if (has('crankAssembly')) wakeLens();
      else if (has('gear') || has('crank')) toast('An empty socket, gear-shaped. Half a solution is in your pocket — combine gear and crank.');
      else toast('A beautiful mechanism with an empty, gear-shaped socket.');
      break;
    case 'lens':
      toast(flags.lensAwake
        ? 'The great lens turns, projecting 2 7 4 9 through the storm-dark.'
        : 'The great lens, asleep. Its mechanism below is missing something.');
      sfx.click();
      break;
    case 'safe':
      if (flags.safeOpen) { toast('The safe stands open and empty.'); break; }
      $('keypad').classList.remove('hidden');
      sfx.click();
      break;
    case 'fusebox':
      if (flags.powerOn) { toast('The fuse glows faintly. Power hums through the walls.'); break; }
      if (has('fuse')) restorePower();
      else { sfx.locked(); toast('One fuse is missing — the glass kind. Safes keep such things.'); }
      break;
    case 'lever-sea': throwLever('sea'); break;
    case 'lever-lamp': throwLever('lamp'); break;
    case 'lever-danger': throwLever('danger'); break;
    case 'padlock':
      if (flags.padlockOpen) { toast('The padlock lies defeated on the floor.'); break; }
      if (has('padlockKey')) { take('padlockKey'); openPadlock(); }
      else { sfx.locked(); toast('A stout padlock. Its key is small, cold, and shaped like a gull.'); }
      break;
    case 'bolt':
      toast(flags.boltOpen
        ? 'The bolt is drawn. The signal levers did their work.'
        : 'A bolt with no handle — it answers to the signal levers, once power returns.');
      sfx.click();
      break;
    case 'keyhole':
      if (flags.keyOpen) { toast('The keyhole lock stands open.'); break; }
      if (has('ironKey')) { take('ironKey'); openKeyhole(); }
      else { sfx.locked(); toast('A heavy keyhole. It wants a heavy iron key.'); }
      break;
    case 'door': {
      const left = 3 - locksOpen();
      if (left === 0) escape();
      else {
        sfx.locked();
        const d = refs.door;
        tween(0.45, (k) => { d.rotation.y = Math.sin(k * Math.PI * 4) * 0.012 * (1 - k); });
        toast('The door holds fast. ' + left + ' lock' + (left > 1 ? 's' : '') + ' still to open: '
          + [!flags.padlockOpen && 'padlock', !flags.boltOpen && 'bolt', !flags.keyOpen && 'keyhole']
            .filter(Boolean).join(', ') + '.');
      }
      break;
    }
    case 'window':
      toast('Storm over Gull Rock. The sea is doing its impression of the sky.');
      sfx.thunder();
      break;
    case 'portrait':
      toast('Keeper E. Marlow, 1897. He looks like a man who hid keys under teapots.');
      sfx.click();
      break;
    case 'books':
      toast('Tides, wrecks, signal codes — and one romance novel, well thumbed.');
      sfx.click();
      break;
    case 'cat':
      toast('Mackerel opens one eye, judges you, and goes back to sleep.');
      sfx.click();
      break;
    case 'chart':
      addClue('chart', '<b>Signal chart:</b> SEA first, LAMP second, DANGER last.');
      toast('“Signal order, when the current returns: SEA first, LAMP second, DANGER last.”', 4600);
      sfx.click();
      break;
    case 'seachart':
      toast('Gull Rock and the reef that sings. The X is where the mail boat waits.');
      sfx.click();
      break;
    case 'coat':
      toast('The oilskin is still dripping. Pockets: one button, three shells, no key.');
      sfx.click();
      break;
    default:
      if (sel) toast(ITEMS[sel].name + ' does nothing here.');
  }
  refreshHud();
}

// ---------- keypad & clock panels ----------
function updateKeypad() {
  const shown = (keypadEntry + '····').slice(0, 4).split('').join(' ');
  $('keypad-display').textContent = shown;
}
function buildKeypad() {
  const grid = $('keypad-grid');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((key) => {
    const b = document.createElement('button');
    b.textContent = key;
    b.addEventListener('click', () => {
      initAudio();
      if (key === 'C') keypadEntry = '';
      else if (key === '⌫') keypadEntry = keypadEntry.slice(0, -1);
      else if (keypadEntry.length < 4) {
        keypadEntry += key;
        sfx.keypad(Number(key));
        refs.keypadButtons.forEach((btn, i) => {
          btn.material.emissiveIntensity = i === Number(key) - 1 ? 2.2 : 0.55;
        });
      }
      updateKeypad();
      if (keypadEntry.length === 4) {
        if (keypadEntry === SAFE_CODE) {
          $('keypad').classList.add('hidden');
          keypadEntry = ''; updateKeypad();
          openSafe();
        } else {
          sfx.error();
          toast('A buzz. Wrong number — the lens projected something else.');
          setTimeout(() => { keypadEntry = ''; updateKeypad(); }, 550);
        }
      }
    });
    grid.appendChild(b);
  });
  updateKeypad();
}
function updateClockPanel() {
  $('clock-readout').textContent =
    String(clockSet.hour).padStart(2, '0') + ':' + String(clockSet.minute).padStart(2, '0');
  setClockHands(refs, clockSet.hour, clockSet.minute);
}
function bindClockPanel() {
  const adj = (dh, dm) => () => {
    initAudio(); sfx.clockTick();
    clockSet.hour = ((clockSet.hour + dh + 11) % 12) + 1;
    clockSet.minute = (clockSet.minute + dm + 60) % 60;
    updateClockPanel();
  };
  $('hour-plus').addEventListener('click', adj(1, 0));
  $('hour-minus').addEventListener('click', adj(-1, 0));
  $('min-plus').addEventListener('click', adj(0, 1));
  $('min-minus').addEventListener('click', adj(0, -1));
  $('clock-confirm').addEventListener('click', () => {
    initAudio();
    if (clockSet.hour === CLOCK_TARGET.hour && clockSet.minute === CLOCK_TARGET.minute) {
      $('clock-panel').classList.add('hidden');
      openClock();
    } else {
      sfx.error();
      toast('The clock shudders and refuses. That is not the keeper\u2019s time.');
    }
  });
}

// ---------- look controls & picking ----------
let yaw = 0, pitch = -0.04;
let dragging = false, dragMoved = 0, lastX = 0, lastY = 0;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-2, -2);
let hovered = null;
const canvas = $('scene');

function pickAt(clientX, clientY) {
  pointer.x = (clientX / innerWidth) * 2 - 1;
  pointer.y = -(clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(refs.hotspots, false);
  return hits.length ? hits[0].object : null;
}
canvas.addEventListener('pointerdown', (e) => {
  dragging = true; dragMoved = 0; lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (dragging) {
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (mode === 'playing') {
      yaw = THREE.MathUtils.clamp(yaw - dx * 0.0022, -0.85, 0.85);
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.002, -0.42, 0.38);
    }
    lastX = e.clientX; lastY = e.clientY;
  }
  const label = $('hover-label');
  label.style.left = e.clientX + 'px';
  label.style.top = e.clientY + 'px';
  if (mode === 'playing' && !dragging) {
    hovered = pickAt(e.clientX, e.clientY);
    if (hovered) {
      label.textContent = hovered.userData.label;
      label.style.opacity = 1;
      canvas.style.cursor = 'pointer';
    } else {
      label.style.opacity = 0;
      canvas.style.cursor = 'grab';
    }
  }
});
window.addEventListener('pointerup', (e) => {
  if (dragging && dragMoved < 7 && mode === 'playing' && e.target === canvas) {
    const hit = pickAt(e.clientX, e.clientY);
    if (hit) useHotspot(hit.userData.id);
  }
  dragging = false;
});
const keysDown = new Set();
window.addEventListener('keydown', (e) => {
  keysDown.add(e.key.toLowerCase());
  if (e.key === 'Escape' || e.key.toLowerCase() === 'p') togglePause();
  if (mode !== 'playing' && mode !== 'won') return;
  const k = e.key.toLowerCase();
  if (k === 'h') showHint();
  if (k === 'n') $('notebook').classList.toggle('hidden');
  if (k === 'm') toggleMute();
  if (k === 'r') location.reload();
  const num = Number(e.key);
  if (num >= 1 && num <= inventory.length) pickItem(inventory[num - 1]);
});
window.addEventListener('keyup', (e) => keysDown.delete(e.key.toLowerCase()));

// ---------- HUD buttons ----------
function togglePause() {
  if (mode === 'playing') { mode = 'paused'; $('pause-card').classList.remove('hidden'); }
  else if (mode === 'paused') { mode = 'playing'; $('pause-card').classList.add('hidden'); }
}
function toggleMute() {
  initAudio();
  const m = setMuted(!isMuted());
  $('btn-mute').textContent = m ? 'Muted' : 'Sound';
  toast(m ? 'Sound off. The storm mimes.' : 'Sound on.', 1600);
}
$('btn-hint').addEventListener('click', showHint);
$('btn-notebook').addEventListener('click', () => { initAudio(); sfx.click(); $('notebook').classList.toggle('hidden'); });
$('btn-pause').addEventListener('click', togglePause);
$('btn-mute').addEventListener('click', toggleMute);
$('btn-resume').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => location.reload());
$('btn-again').addEventListener('click', () => location.reload());
document.querySelectorAll('[data-close]').forEach((b) =>
  b.addEventListener('click', () => $(b.dataset.close).classList.add('hidden')));
$('btn-start').addEventListener('click', () => {
  initAudio(); startAmbience(); sfx.chime();
  $('title-card').classList.add('hidden');
  mode = 'playing';
  toast('The door is locked from outside. Search the study — start with what looks ordinary.', 4600);
});

// ---------- poses for screenshots ----------
function applyPose(name) {
  $('title-card').classList.add('hidden');
  mode = 'playing';
  const setCam = (x, y, z, lookX, lookY, fov) => {
    camera.position.set(x, y, z);
    camera.fov = fov; camera.updateProjectionMatrix();
    yaw = Math.atan2(-(lookX - x), 10);
    pitch = Math.atan2(lookY - y, 10);
  };
  const litLamp = () => {
    flags.lampLit = true; refs.flame.visible = true;
    refs.lampGlow.material.opacity = 0.85; deskLight.intensity = 14;
  };
  if (name === 'cover') {
    flags.hasBrassKey = true; flags.drawerOpen = true;
    refs.drawer.position.z += 0.55;
    refs.teapot.position.x -= 0.42; refs.teapot.rotation.z = 0.22;
    litLamp();
    inventory = ['logPage', 'matches', 'crank', 'gear', 'padlockKey'];
    elapsed = 277; hintsUsed = 1;
    addClue('time', '<b>By lamplight the page reads:</b> “Lamp lit at <b>11:47</b>.”');
    refs.bootCrank.visible = false;
    setCam(1.3, 3.15, 5.95, 0.1, 2.3, 64);
    toast('Beneath the teapot: a brass key. The drawer gave up its secrets.', 60000);
  } else if (name === 'keypad') {
    flags.hasBrassKey = true; flags.drawerOpen = true; flags.clockOpen = true;
    flags.hasAssembly = true; flags.lensAwake = true;
    refs.drawer.position.z += 0.55;
    litLamp(); pendulumSwing = 1;
    setClockHands(refs, 11, 47);
    refs.assembly.visible = true;
    refs.projection.material.opacity = 1;
    beamSpeed = 0.85;
    inventory = ['logPage', 'padlockKey'];
    elapsed = 512; hintsUsed = 2;
    addClue('time', '<b>Logbook:</b> “Lamp lit at <b>11:47</b>. I hid the gear where time sleeps.”');
    addClue('code', '<b>The lens projects:</b> <b>2 7 4 9</b> — burned bright on the wall.');
    addClue('chart', '<b>Signal chart:</b> SEA first, LAMP second, DANGER last.');
    keypadEntry = '27'; updateKeypad();
    $('keypad').classList.remove('hidden');
    $('notebook').classList.remove('hidden');
    $('notebook').style.right = '348px';
    setCam(0.55, 2.35, 3.85, 4.0, 1.0, 58);
    toast('The lens projected 2 7 4 9. The safe is listening.', 60000);
  } else if (name === 'clock') {
    flags.hasBrassKey = true; flags.drawerOpen = true; flags.clockOpen = true;
    flags.hasAssembly = true; flags.lensAwake = true;
    refs.drawer.position.z += 0.55;
    litLamp(); pendulumSwing = 1;
    setClockHands(refs, 11, 47);
    refs.compartmentDoor.position.y -= 0.42;
    refs.compartmentDoor.rotation.x = 0.7;
    refs.assembly.visible = true;
    refs.projection.material.opacity = 1;
    beamSpeed = 0.85;
    inventory = ['gear', 'crank', 'padlockKey', 'logPage'];
    elapsed = 388; hintsUsed = 1;
    addClue('clock', '<b>Clock compartment</b> — a brass gear and a padlock key slept inside.');
    setCam(0.55, 3.15, 2.7, -1.15, 3.35, 60);
    toast('11:47 — the clock opens. The lens throws 2 7 4 9 on the wall.', 60000);
  } else if (name === 'escape') {
    flags.hasBrassKey = true; flags.drawerOpen = true; flags.clockOpen = true;
    flags.hasAssembly = true; flags.lensAwake = true; flags.safeOpen = true;
    flags.powerOn = true; flags.padlockOpen = true; flags.boltOpen = true;
    flags.keyOpen = true; flags.escaped = true;
    refs.drawer.position.z += 0.55;
    litLamp(); pendulumSwing = 1;
    setClockHands(refs, 11, 47);
    refs.assembly.visible = true;
    refs.projection.material.opacity = 0.9;
    refs.safeDoor.rotation.y = -1.85;
    refs.safeGlowIn.material.opacity = 0.8;
    refs.bolt.position.x -= 0.78;
    refs.padlock.position.y -= 1.95; refs.padlock.rotation.z = 2.4;
    for (const key of Object.keys(refs.levers)) refs.levers[key].rotation.x = 0.42;
    refs.door.rotation.y = -1.55;
    refs.dawn.material.opacity = 1;
    refs.dawnGlow.material.opacity = 0.9;
    inventory = ['logPage'];
    elapsed = 743; hintsUsed = 2;
    mode = 'won';
    setCam(1.45, 2.65, 3.7, 8.1, 2.05, 60);
    showVictory();
  }
  refreshInventory();
  refreshHud();
}

// ---------- main loop ----------
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
buildKeypad();
bindClockPanel();
renderNotebook($('clue-list'), clues);
refreshInventory();
refreshHud();
if (pose) applyPose(pose);

let last = performance.now();
let frames = 0;
let thunderAt = 9;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  stepTweens(dt);

  if (mode === 'playing' && !pose) {
    elapsed += dt;
    if (keysDown.has('arrowleft')) yaw = Math.min(0.85, yaw + dt * 0.9);
    if (keysDown.has('arrowright')) yaw = Math.max(-0.85, yaw - dt * 0.9);
    if (keysDown.has('arrowup')) pitch = Math.min(0.38, pitch + dt * 0.7);
    if (keysDown.has('arrowdown')) pitch = Math.max(-0.42, pitch - dt * 0.7);
    refreshHud();
  }
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  // Living room: lens, beam, pendulum, flame, lanterns, cat.
  refs.lens.rotation.y += dt * (flags.lensAwake ? 0.9 : 0.25);
  refs.beam.rotation.y += dt * beamSpeed;
  refs.lensGlow.material.opacity = 0.78 + Math.sin(t * 2.1) * 0.1;
  lampLight.intensity = (flags.lensAwake ? 145 : 90) + Math.sin(t * 7.3) * 4;
  if (pendulumSwing > 0) refs.pendulum.rotation.z = Math.sin(t * 2.6) * 0.3 * pendulumSwing;
  if (refs.flame.visible) {
    refs.flame.scale.set(0.8 + Math.sin(t * 11) * 0.12, 1.7 + Math.sin(t * 13.7) * 0.25, 0.8);
    deskLight.intensity = 13 + Math.sin(t * 12.3) * 1.6;
  }
  refs.orreryRings.forEach((ring, i) => { ring.rotation.z += dt * (0.25 + i * 0.14); });
  refs.lanterns.forEach((g, i) => { g.rotation.z = Math.sin(t * 0.9 + i * 2) * 0.045; });
  refs.catTail.rotation.z = Math.sin(t * 1.4) * 0.14;
  if (flags.lensAwake) {
    refs.projection.material.opacity = 0.88 + Math.sin(t * 5.2) * 0.1;
  }
  // Distant lightning through the window.
  if (t > thunderAt) {
    thunderAt = t + 11 + Math.random() * 16;
    windowLight.intensity = 3.2;
    setTimeout(() => { windowLight.intensity = 0.9; }, 130);
    setTimeout(() => { windowLight.intensity = 2.2; }, 260);
    setTimeout(() => { windowLight.intensity = 0.9; }, 380);
  }
  // Hover ring.
  if (hovered && mode === 'playing') {
    const size = hovered.geometry.parameters;
    const r = Math.max(size.width, size.height) * 0.58;
    refs.hoverRing.visible = true;
    refs.hoverRing.position.copy(hovered.position);
    refs.hoverRing.position.z += size.depth / 2 + 0.06;
    refs.hoverRing.scale.setScalar(r / 0.5 * (1 + Math.sin(t * 5) * 0.03));
    refs.hoverRing.lookAt(camera.position);
  } else {
    refs.hoverRing.visible = false;
  }

  renderer.render(scene, camera);
  frames++;
  if (pose && frames === 4) window.__poseReady = true;
}
requestAnimationFrame(animate);

// Exposed for headless smoke tests.
window.__game = { flags, useHotspot, pickItem, get inventory() { return inventory; },
  get mode() { return mode; }, start: () => $('btn-start').click() };
