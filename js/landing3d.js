/* Widelink Computers 3D landing page.
   A laptop and five accessories are modelled in three.js (no model files to download).
   Scroll position drives the choreography between the five sections; the laptop screen
   is a live canvas that shows the catalogue from js/data.js. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const $ = s => document.querySelector(s);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '254721827209';
const fmt = n => 'KES ' + n.toLocaleString('en-KE');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeBack = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ------------------------------------------------------------------ catalogue facts
const num = (s, re) => { const m = String(s).match(re); return m ? parseFloat(m[1]) : 0; };
const brandInfo = BRANDS.map(b => {
  const ls = LAPTOPS.filter(l => l.brand === b.id);
  return { ...b, n: ls.length, from: Math.min(...ls.map(l => l.price)), hero: ls.slice().sort((a, c) => c.price - a.price)[0] };
}).filter(b => b.n);
const maxRam = Math.max(...LAPTOPS.map(l => num(l.ram, /(\d+)\s*GB/i)));
const rtx = Math.max(...LAPTOPS.map(l => num(l.gpu, /RTX\s*(\d{4})/i)));
const oledN = LAPTOPS.filter(l => /OLED/i.test(l.display)).length;
const gamingN = LAPTOPS.filter(l => l.use === 'gaming').length;
const backlitN = LAPTOPS.filter(l => /backlit/i.test(l.extras || '')).length;
const tbN = LAPTOPS.filter(l => /thunderbolt/i.test(l.ports || '')).length;
const maxSto = Math.max(...LAPTOPS.map(l => /(\d+)\s*TB/i.test(l.storage) ? num(l.storage, /(\d+)\s*TB/i) * 1000 : num(l.storage, /(\d+)\s*GB/i)));
const stoLabel = maxSto >= 1000 ? `${maxSto / 1000} TB` : `${maxSto} GB`;
const accCats = ACCESSORY_CATEGORIES.map(c => {
  const items = ACCESSORIES.filter(a => a.cat === c.id);
  return { ...c, n: items.length, from: Math.min(...items.map(a => a.price)), top: items.slice().sort((a, b) => b.price - a.price)[0] };
}).filter(c => c.n);
const orderPick = LAPTOPS.find(l => l.id === 'dell-xps-13-9340') || brandInfo[0].hero;

// ------------------------------------------------------------------ page text
document.querySelectorAll('[data-n="laptops"]').forEach(e => e.textContent = LAPTOPS.length);
document.querySelectorAll('[data-n="brands"]').forEach(e => e.textContent = brandInfo.length);
document.querySelectorAll('[data-n="acc"]').forEach(e => e.textContent = ACCESSORIES.length);
document.querySelectorAll('[data-n="refurb"]').forEach(e => e.textContent = typeof REFURB === 'undefined' ? 0 : REFURB.length);
$('#year').textContent = new Date().getFullYear();
$('#brandChips').innerHTML = brandInfo.map(b =>
  `<a href="index.html#brand-${b.id}"><strong>${esc(b.name)}</strong><em>${b.n} models<span class="from"> · from ${fmt(b.from)}</span></em></a>`).join('');
$('#powerStats').innerHTML = [
  [maxRam, 'GB', 'RAM, at the top end'],
  rtx ? [rtx, '', 'RTX graphics, up to', 'RTX '] : null,
  [oledN, '', 'laptops with OLED screens'],
  [gamingN, '', 'gaming laptops in the range']
].filter(Boolean).map(([n, unit, label, pre = '']) =>
  `<div class="stat"><b>${pre}<span data-count="${pre ? 0 : n}">${pre ? n : 0}</span>${unit ? `<small>${unit}</small>` : ''}</b><span>${label}</span></div>`).join('');
$('#accCats').innerHTML = accCats.map(c =>
  `<a href="index.html#acc-${c.id}"><img src="img/lifestyle/acc-${c.id}.webp" alt="" width="46" height="46" loading="lazy"><span><strong>${esc(c.name)}</strong><em>${c.n} items · from ${fmt(c.from)}</em></span></a>`).join('');
$('#waBtn').href = `https://wa.me/${WA}?text=${encodeURIComponent("Hi Widelink Computers, I've just seen your 3D showroom. Please help me choose a laptop.")}`;

// split headings into words for the reveal
document.querySelectorAll('.words').forEach(h => {
  let k = 0;
  const parts = [];
  h.childNodes.forEach(n => {
    if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(w => parts.push(w.trim() ? `<span class="w"><span style="--k:${k++}">${esc(w)}</span></span>` : w));
    else parts.push(`<span class="w"><span style="--k:${k++}">${n.outerHTML}</span></span>`);
  });
  h.innerHTML = parts.join('');
});

const sections = [...document.querySelectorAll('.sc')];
const countUp = el => el.querySelectorAll('[data-count]').forEach(s => {
  const to = +s.dataset.count; if (!to) return;
  const t0 = performance.now();
  const step = now => { const k = clamp((now - t0) / 1400); s.textContent = Math.round(to * easeOut(k)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
});
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && !e.target.classList.contains('in')) { e.target.classList.add('in'); countUp(e.target); }
}), { threshold: .22 });

// ------------------------------------------------------------------ loader
let loaded = 0, toLoad = 1;
const bar = $('#loaderBar');
const tick = () => { loaded++; bar.style.width = Math.min(100, loaded / toLoad * 100) + '%'; };
function loadImg(src) {
  toLoad++;
  return new Promise(res => { const i = new Image(); i.onload = () => { tick(); res(i); }; i.onerror = () => { tick(); res(null); }; i.src = src; });
}
let started = false, introStart = 0;
function begin() {
  if (started) return; started = true;
  bar.style.width = '100%';
  setTimeout(() => {
    $('#loader').classList.add('done');
    introStart = performance.now();
    sections[0].classList.add('in');
    sections.slice(1).forEach(s => io.observe(s));
  }, 250);
}
setTimeout(begin, 6000); // never keep people waiting on a slow image

// ------------------------------------------------------------------ renderer
let renderer;
const canvas = $('#stage');
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
if (!renderer) {
  document.documentElement.classList.add('no-webgl');
  sections.forEach(s => io.observe(s));
  begin();
  const dots = [...document.querySelectorAll('#dots a')];
  const onScroll = () => {
    const mid = scrollY + innerHeight / 2;
    const k = sections.reduce((best, s, i) => Math.abs(s.offsetTop + s.offsetHeight / 2 - mid) < Math.abs(sections[best].offsetTop + sections[best].offsetHeight / 2 - mid) ? i : best, 0);
    dots.forEach((d, i) => d.classList.toggle('on', i === k));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
} else {
  start();
}

function start() {
  const narrowQ = matchMedia('(max-width: 860px) and (min-height: 501px), (max-width: 860px) and (orientation: portrait)');
  renderer.setPixelRatio(Math.min(devicePixelRatio, narrowQ.matches ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .95;
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9cdf5, .7));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(3, 7, 5); scene.add(key);
  const rim = new THREE.PointLight(0x3d8bff, 40, 24); rim.position.set(-4, 3, -4); scene.add(rim);
  const rim2 = new THREE.PointLight(0x4fd1ff, 0, 18); rim2.position.set(4, 2, -3); scene.add(rim2);

  // ---------------------------------------------------------------- textures
  const tex = (draw, w = 256, h = w) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const radial = stops => tex((x, w) => {
    const gr = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    stops.forEach(([o, c]) => gr.addColorStop(o, c)); x.fillStyle = gr; x.fillRect(0, 0, w, w);
  });
  const shadowTex = radial([[0, 'rgba(10,31,68,.55)'], [.45, 'rgba(10,31,68,.22)'], [1, 'rgba(10,31,68,0)']]);
  const dotTex = radial([[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]);
  const logoPaths = x => {
    x.lineWidth = 2.6; x.lineCap = 'round';
    x.beginPath(); x.roundRect(3, 6, 26, 16, 2.5); x.stroke();
    x.beginPath(); x.moveTo(1, 25); x.lineTo(31, 25); x.stroke();
    x.fill(new Path2D('M11 11h6.5a2.5 2.5 0 0 1 0 5H11z'));
  };
  const logoTex = tex((x, w) => { x.scale(w / 32, w / 32); x.strokeStyle = x.fillStyle = '#fff'; logoPaths(x); }, 512);

  // ---------------------------------------------------------------- materials
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xdfe6f2, metalness: .9, roughness: .3, clearcoat: .45, clearcoatRoughness: .3 });
  const aluDark = new THREE.MeshPhysicalMaterial({ color: 0xc3cee0, metalness: .75, roughness: .18 });
  const black = new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: .22, metalness: .4 });
  const matte = new THREE.MeshStandardMaterial({ color: 0x0e1730, roughness: .85 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x16213d, roughness: .55, metalness: .2, emissive: 0x1d5cff, emissiveIntensity: 0 });
  const neon = new THREE.MeshBasicMaterial({ color: 0x4fd1ff, toneMapped: false });
  const blueGloss = new THREE.MeshPhysicalMaterial({ color: 0x1d5fe6, metalness: .7, roughness: .26, clearcoat: .6 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f7fc, roughness: .3, clearcoat: 1, clearcoatRoughness: .2 });
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x15244a, roughness: .38, metalness: .45, clearcoat: .5 });
  const soft = new THREE.MeshStandardMaterial({ color: 0x1b2333, roughness: .95 });

  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const rbox = (w, h, d, r, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);

  // ---------------------------------------------------------------- laptop
  const W = 3.2, D = 2.15, BH = .11, LH = .07;
  const rig = new THREE.Group(); scene.add(rig);
  const body = new THREE.Group(); rig.add(body);
  body.add(at(new THREE.Mesh(rbox(W, BH, D, .05, 4), alu), 0, BH / 2, 0));
  const flat = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
  body.add(flat(new THREE.PlaneGeometry(W * .88, 1.0), matte, 0, BH + .0012, -.33));
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x2f8cff, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  body.add(flat(new THREE.PlaneGeometry(W * .86, .96), glowMat, 0, BH + .0025, -.33));

  // keyboard: 6 rows x 14 keys with a long space bar
  const COLS = 14, ROWS = 6, PX = (W * .84) / COLS, PZ = .158;
  const kx = c => -W * .42 + PX * (c + .5), kz = r => -.33 - 2.5 * PZ + r * PZ;
  const keySlots = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!(r === ROWS - 1 && c >= 4 && c <= 9)) keySlots.push([r, c]);
  const keys = new THREE.InstancedMesh(rbox(.165, .026, .135, .012, 2), keyMat, keySlots.length);
  const dummy = new THREE.Object3D();
  const setKeys = (t, amt) => {
    keySlots.forEach(([r, c], i) => {
      const wave = amt > .01 ? Math.max(0, Math.sin(t * 5 - c * .55 - r * .35)) * .009 * amt : 0;
      dummy.position.set(kx(c), BH + .002 - wave, kz(r)); dummy.updateMatrix(); keys.setMatrixAt(i, dummy.matrix);
    });
    keys.instanceMatrix.needsUpdate = true;
  };
  setKeys(0, 0); body.add(keys);
  const space = new THREE.Mesh(rbox(PX * 6 - .027, .026, .135, .012, 2), keyMat);
  space.position.set((kx(4) + kx(9)) / 2, BH + .002, kz(ROWS - 1)); body.add(space);
  const pad = new THREE.Mesh(rbox(1.15, .008, .7, .003, 2), aluDark); pad.position.set(0, BH + .001, .6); body.add(pad);
  const led = new THREE.Mesh(new THREE.BoxGeometry(.07, .012, .006), neon); led.position.set(1.05, .06, D / 2 + .002); body.add(led);
  [[-.6, .13], [-.38, .13], [-.12, .2]].forEach(([z, l]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(.012, .032, l), black); p.position.set(-W / 2 - .002, BH * .5, z); body.add(p); });
  [[-.5, .13], [-.25, .17]].forEach(([z, l]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(.012, .032, l), black); p.position.set(W / 2 + .002, BH * .5, z); body.add(p); });

  // lid on a hinge at the back edge; rotation.x = 0 is closed, negative opens it
  const hinge = new THREE.Group(); hinge.position.set(0, BH + .017, -D / 2 + .04); body.add(hinge);
  const LD = D - .02, lidZ = LD / 2 - .04;
  hinge.add(at(new THREE.Mesh(rbox(W, LH, LD, .03, 4), alu), 0, LH / 2, lidZ));
  const under = (geo, mat, z, y) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = Math.PI / 2; m.position.set(0, y, z); return m; };
  hinge.add(under(new THREE.PlaneGeometry(W - .07, LD - .07), black, lidZ, -.0015));
  const SW = 1024, SH = 640;
  const scr = document.createElement('canvas'); scr.width = SW; scr.height = SH;
  const g = scr.getContext('2d');
  const screenTex = new THREE.CanvasTexture(scr); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: 0x000000 });
  const SCW = 2.96, SCH = SCW * SH / SW;
  hinge.add(under(new THREE.PlaneGeometry(SCW, SCH), screenMat, .13 + SCH / 2, -.003));
  hinge.add(under(new THREE.CircleGeometry(.016, 20), new THREE.MeshBasicMaterial({ color: 0x1a2234 }), .13 + SCH + .055, -.003));
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, color: 0x6fa8ff, toneMapped: false, depthWrite: false }));
  logo.rotation.x = -Math.PI / 2; logo.position.set(0, LH + .0015, lidZ); hinge.add(logo);

  // ground: soft shadow plus two glowing rings
  const shadow = flat(new THREE.PlaneGeometry(5.4, 3.9), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), 0, .001, 0);
  rig.add(shadow);
  const deskShadow = flat(new THREE.PlaneGeometry(9, 6.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 }), 0, -.002, .3);
  rig.add(deskShadow);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x2f74ff, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const ring = flat(new THREE.RingGeometry(2.05, 2.11, 128), ringMat, 0, .003, 0); rig.add(ring);
  const pulseMat = ringMat.clone();
  const pulse = flat(new THREE.RingGeometry(2.05, 2.09, 128), pulseMat, 0, .003, 0); rig.add(pulse);

  // hotspot anchors
  const anchors = [
    { obj: hinge, at: new THREE.Vector3(W * .3, -.01, 1.72), text: oledN ? `${oledN} laptops with OLED screens` : 'Full HD screens and up' },
    { obj: body, at: new THREE.Vector3(.95, BH + .02, -.62), text: `${backlitN} with backlit keyboards` },
    { obj: body, at: new THREE.Vector3(.9, BH, .75), text: rtx ? `Up to RTX ${rtx} graphics` : `Up to ${maxRam} GB RAM` },
    { obj: body, at: new THREE.Vector3(W / 2, BH * .5, -.37), text: tbN ? `${tbN} with Thunderbolt ports` : 'USB-C on every model' }
  ];
  const hsBox = $('#hotspots');
  anchors.forEach(a => { a.el = document.createElement('div'); a.el.className = 'hs'; a.el.innerHTML = `<i></i><span>${esc(a.text)}</span>`; hsBox.appendChild(a.el); });

  // ---------------------------------------------------------------- accessories
  function makeMouse() {
    const m = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), white); dome.scale.set(.62, .44, 1); dome.position.y = .025; m.add(dome);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(.5, .48, .03, 48), soft); sole.scale.set(.62, 1, 1); sole.position.y = .012; m.add(sole);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.505, .505, .018, 48, 1, true), neon); band.scale.set(.62, 1, 1); band.position.y = .032; m.add(band);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .045, 24), blueGloss); wheel.rotation.z = Math.PI / 2; wheel.position.set(0, .21, -.2); m.add(wheel);
    return m;
  }
  function makeKeyboard() {
    const k = new THREE.Group();
    k.add(at(new THREE.Mesh(rbox(2.5, .07, .86, .03), white), 0, .035, 0));
    const slots = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 16; c++) if (!(r === 4 && c >= 5 && c <= 10)) slots.push([r, c]);
    const kk = new THREE.InstancedMesh(rbox(.124, .03, .124, .012, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }), slots.length);
    const col = new THREE.Color();
    slots.forEach(([r, c], i) => {
      dummy.position.set(-1.08 + c * .144, .075, -.29 + r * .145); dummy.updateMatrix(); kk.setMatrixAt(i, dummy.matrix);
      kk.setColorAt(i, col.set((r === 0 && c === 0) || (r === 2 && c === 15) ? 0x2f74ff : 0xdfe6f1));
    });
    k.add(kk);
    const sp = new THREE.Mesh(rbox(.144 * 6 - .02, .03, .124, .012, 2), new THREE.MeshStandardMaterial({ color: 0xdfe6f1, roughness: .5 }));
    sp.position.set(-1.08 + 7.5 * .144, .075, -.29 + 4 * .145); k.add(sp);
    return k;
  }
  function makeHeadset() {
    const h = new THREE.Group(), inner = new THREE.Group(); inner.position.y = .37; h.add(inner);
    inner.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .045, 16, 64, Math.PI), navy));
    const cushionTop = new THREE.Mesh(new THREE.TorusGeometry(.555, .035, 12, 32, Math.PI * .5), soft); cushionTop.rotation.z = Math.PI * .25; inner.add(cushionTop);
    [-1, 1].forEach(s => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .13, 40), navy); cup.rotation.z = Math.PI / 2; cup.position.set(s * .63, -.12, 0); inner.add(cup);
      const pad = new THREE.Mesh(new THREE.TorusGeometry(.16, .065, 16, 40), soft); pad.rotation.y = Math.PI / 2; pad.position.set(s * .54, -.12, 0); inner.add(pad);
      const glowRing = new THREE.Mesh(new THREE.TorusGeometry(.2, .016, 8, 48), neon); glowRing.rotation.y = Math.PI / 2; glowRing.position.set(s * .7, -.12, 0); inner.add(glowRing);
    });
    return h;
  }
  function makeSSD() {
    const s = new THREE.Group();
    s.add(at(new THREE.Mesh(rbox(.56, .11, .86, .045), blueGloss), 0, .055, 0));
    s.add(flat(new THREE.PlaneGeometry(.3, .05), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, .1105, .25));
    const port = new THREE.Mesh(new THREE.BoxGeometry(.16, .03, .01), black); port.position.set(0, .055, -.432); s.add(port);
    return s;
  }
  function makeHub() {
    const h = new THREE.Group();
    h.add(at(new THREE.Mesh(rbox(.34, .09, .95, .04), alu), 0, .045, 0));
    [-.25, -.05, .15, .32].forEach(z => { const p = new THREE.Mesh(new THREE.BoxGeometry(.012, .03, .12), black); p.position.set(.172, .045, z); h.add(p); });
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .045, -.47), new THREE.Vector3(0, .045, -.72), new THREE.Vector3(.25, .04, -.98), new THREE.Vector3(.62, .03, -1.05)]);
    h.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .024, 10), white));
    const plug = new THREE.Mesh(rbox(.2, .07, .1, .03), alu); plug.position.set(.7, .035, -1.05); plug.rotation.y = -.2; h.add(plug);
    return h;
  }
  const accs = [
    { obj: makeMouse(), desk: [2.4, 0, .55, -.25] },
    { obj: makeHeadset(), desk: [-2.55, 0, -.2, .55] },
    { obj: makeKeyboard(), desk: [0, 0, 2.1, 0] },
    { obj: makeSSD(), desk: [2.35, 0, -.75, .45] },
    { obj: makeHub(), desk: [-2.25, 0, 1.15, -.5] }
  ];
  accs.forEach(a => { a.obj.scale.setScalar(.001); a.obj.visible = false; rig.add(a.obj); });

  // floating dust
  const PN = narrowQ.matches ? 160 : 340;
  const pPos = new Float32Array(PN * 3), pSpd = new Float32Array(PN);
  for (let i = 0; i < PN; i++) { pPos[i * 3] = (Math.random() - .5) * 20; pPos[i * 3 + 1] = Math.random() * 10 - 3; pPos[i * 3 + 2] = Math.random() * -11 + 3; pSpd[i] = .1 + Math.random() * .3; }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ size: .07, map: dotTex, transparent: true, depthWrite: false, color: 0x2f74ff, opacity: .5 });
  const dust = new THREE.Points(pGeo, pMat); scene.add(dust);

  // ---------------------------------------------------------------- screen content
  const imgs = {};
  Promise.all([
    ...brandInfo.map(b => loadImg(`img/products/${b.hero.id}-1.webp`).then(i => imgs[b.hero.id] = i)),
    ...accCats.slice(0, 6).map(c => loadImg(`img/products/${c.top.id}-1.webp`).then(i => imgs[c.top.id] = i)),
    loadImg(`img/products/${orderPick.id}-1.webp`).then(i => imgs[orderPick.id] = i),
    document.fonts.ready.then(tick)
  ]).then(begin);

  const F = (w, s) => `${w} ${s}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const contain = (im, x, y, w, h) => { if (!im) return; const k = Math.min(w / im.width, h / im.height); g.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); };
  const ellipsis = (t, w) => { if (g.measureText(t).width <= w) return t; while (t.length && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
  const wrapText = (t, x, y, w, lh, max) => {
    const words = t.split(' '); let line = '', n = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(test).width > w && line) { g.fillText(n === max - 1 ? ellipsis(line + ' ' + words.slice(i).join(' '), w) : line, x, y + n * lh); n++; line = words[i]; if (n >= max) return n; }
      else line = test;
    }
    if (line) { g.fillText(line, x, y + n * lh); n++; }
    return n;
  };
  const drawLogo = (x, y, s, color) => { g.save(); g.translate(x, y); g.scale(s / 32, s / 32); g.strokeStyle = g.fillStyle = color; logoPaths(g); g.restore(); };

  function scSplash(t) {
    const gr = g.createLinearGradient(0, 0, SW, SH); gr.addColorStop(0, '#0a1f44'); gr.addColorStop(1, '#0b4fd6'); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      for (let x = 0; x <= SW; x += 16) g.lineTo(x, SH * .7 + Math.sin(x * .006 + t * (1 + k * .3) + k) * 28 * (1 + k * .4) + k * 24);
      g.strokeStyle = `rgba(130,190,255,${.3 - k * .06})`; g.lineWidth = 3; g.stroke();
    }
    const sx = ((t * .35) % 1.6 - .3) * SW;
    const sh = g.createLinearGradient(sx - 160, 0, sx + 160, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.08)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.fillRect(0, 0, SW, SH);
    rr(SW / 2 - 62, 150, 124, 124, 30); g.fillStyle = '#0b4fd6'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.stroke();
    drawLogo(SW / 2 - 40, 172, 80, '#fff');
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = F(800, 60); g.fillText('Widelink Computers', SW / 2, 360);
    g.fillStyle = '#a9c8ff'; g.font = F(600, 24); g.fillText('Laptops  ·  Accessories  ·  Nairobi', SW / 2, 405);
    g.textAlign = 'left';
  }
  function scBrands(t) {
    g.fillStyle = '#f5f9ff'; g.fillRect(0, 0, SW, SH);
    g.fillStyle = '#0a1f44'; g.fillRect(0, 0, SW, 64);
    drawLogo(28, 14, 36, '#fff'); g.fillStyle = '#fff'; g.font = F(800, 24); g.fillText('Widelink', 76, 41);
    g.fillStyle = '#a9c8ff'; g.font = F(600, 18); g.textAlign = 'right'; g.fillText('Shop by brand', SW - 28, 40); g.textAlign = 'left';
    const per = 2.8, n = brandInfo.length, i = Math.floor(Math.max(0, t) / per) % n, f = (t % per) / per;
    const slide = (b, off) => {
      g.save(); g.translate(off, 0);
      g.fillStyle = '#0b4fd6'; g.font = F(800, 20); g.fillText(`${b.n} MODELS`, 56, 150);
      g.fillStyle = '#0a1f44'; g.font = F(800, 84); g.fillText(b.name, 52, 236);
      g.fillStyle = '#5a6a85'; g.font = F(600, 24); wrapText(b.hero.name, 56, 290, 380, 32, 2);
      g.fillStyle = '#5a6a85'; g.font = F(600, 20); g.fillText('From', 56, 400);
      g.fillStyle = '#0b4fd6'; g.font = F(800, 46); g.fillText(fmt(b.from), 56, 450);
      const cx = 480, cy = 104;
      rr(cx, cy, 500, 400, 28); g.fillStyle = '#fff'; g.fill();
      contain(imgs[b.hero.id], cx + 20, cy + 20, 460, 360);
      g.restore();
    };
    const tr = clamp((f - .82) / .18), e = smooth(tr);
    slide(brandInfo[i], -e * SW);
    if (tr > 0) slide(brandInfo[(i + 1) % n], (1 - e) * SW);
    brandInfo.forEach((_, k) => { rr(56 + k * 34, 560, k === i ? 26 : 14, 10, 5); g.fillStyle = k === i ? '#0b4fd6' : '#c8d8f3'; g.fill(); });
  }
  function scSpecs(t) {
    g.fillStyle = '#061433'; g.fillRect(0, 0, SW, SH);
    g.strokeStyle = 'rgba(79,140,255,.08)'; g.lineWidth = 1;
    for (let x = 0; x < SW; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, SH); g.stroke(); }
    for (let y = 0; y < SH; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(SW, y); g.stroke(); }
    g.fillStyle = '#4fd1ff'; g.font = F(800, 20); g.fillText('PERFORMANCE', 52, 70);
    const rows = [['Graphics', rtx ? `up to RTX ${rtx}` : 'integrated', .92], ['Memory', `up to ${maxRam} GB`, .78], ['Storage', `up to ${stoLabel} SSD`, .7], ['Screens', `${oledN} OLED options`, .86]];
    rows.forEach(([a, b, v], i) => {
      const y = 140 + i * 104;
      g.fillStyle = '#fff'; g.font = F(800, 28); g.fillText(a, 52, y);
      g.fillStyle = '#7fdcff'; g.font = F(700, 21); g.textAlign = 'right'; g.fillText(b, 560, y); g.textAlign = 'left';
      rr(52, y + 22, 508, 16, 8); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill();
      const w = 508 * v * (.86 + .14 * Math.sin(t * 2.2 + i * 1.3));
      const gr = g.createLinearGradient(52, 0, 52 + w, 0); gr.addColorStop(0, '#2f74ff'); gr.addColorStop(1, '#4fd1ff');
      rr(52, y + 22, w, 16, 8); g.fillStyle = gr; g.fill();
    });
    const cx = 800, cy = 330, R = 140;
    g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 22; g.stroke();
    const sweep = .6 + .3 * (.5 + .5 * Math.sin(t * .9));
    g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sweep); g.strokeStyle = '#4fd1ff'; g.shadowColor = '#4fd1ff'; g.shadowBlur = 24; g.stroke(); g.shadowBlur = 0;
    g.setLineDash([4, 14]); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R + 34, t * .6, t * .6 + Math.PI * 2); g.strokeStyle = 'rgba(127,220,255,.5)'; g.stroke(); g.setLineDash([]);
    g.lineCap = 'butt';
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = F(800, 76); g.fillText(gamingN, cx, cy + 18);
    g.fillStyle = '#a9bde3'; g.font = F(600, 22); g.fillText('gaming laptops', cx, cy + 56); g.textAlign = 'left';
  }
  function scAcc(t) {
    g.fillStyle = '#f5f9ff'; g.fillRect(0, 0, SW, SH);
    g.fillStyle = '#0a1f44'; g.font = F(800, 36); g.fillText('Complete the setup', 40, 66);
    g.fillStyle = '#0b4fd6'; g.font = F(700, 20); g.textAlign = 'right'; g.fillText(`${ACCESSORIES.length} accessories`, SW - 40, 62); g.textAlign = 'left';
    const list = accCats.slice(0, 6), cw = (SW - 80 - 40) / 3, ch = 245, hi = Math.floor(t / 1.1) % list.length;
    list.forEach((c, i) => {
      const x = 40 + (i % 3) * (cw + 20), y = 96 + Math.floor(i / 3) * (ch + 18);
      rr(x, y, cw, ch, 22); g.fillStyle = '#fff'; g.fill();
      if (i === hi) { g.lineWidth = 5; g.strokeStyle = '#0b4fd6'; g.stroke(); }
      contain(imgs[c.top.id], x + 16, y + 12, cw - 32, 150);
      g.fillStyle = '#0a1f44'; g.font = F(700, 19); g.fillText(ellipsis(c.name, cw - 32), x + 16, y + 192);
      g.fillStyle = '#0b4fd6'; g.font = F(800, 20); g.fillText('from ' + fmt(c.from), x + 16, y + 222);
    });
  }
  function scOrder(t) {
    g.fillStyle = '#eef4ff'; g.fillRect(0, 0, SW, SH);
    g.fillStyle = 'rgba(11,79,214,.06)';
    for (let y = 120; y < SH - 100; y += 36) for (let x = (y / 36 % 2) * 18; x < SW; x += 36) { g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#1fa855'; g.fillRect(0, 0, SW, 96);
    g.beginPath(); g.arc(70, 48, 30, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    drawLogo(52, 30, 36, '#0b4fd6');
    g.fillStyle = '#fff'; g.font = F(800, 28); g.fillText('Widelink Computers', 118, 44);
    g.fillStyle = '#d7ffe6'; g.font = F(600, 19); g.fillText('0721 827 209', 118, 72);
    const msg = `Hi Widelink, I'd like to order the ${orderPick.name} (${fmt(orderPick.price)}). Can you deliver it this week?`;
    const cycle = msg.length + 70, shown = Math.min(msg.length, Math.floor((t * 24) % cycle));
    const bw = 600, bx = SW - 44 - bw;
    g.font = F(600, 25);
    // measure lines first so the bubble fits the typed text
    const words = msg.slice(0, shown).split(' '); const lines = []; let line = '';
    words.forEach(w => { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > bw - 48 && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line);
    const bh = Math.max(1, lines.length) * 34 + 56;
    rr(bx, 130, bw, bh, 22); g.fillStyle = '#d9fdd3'; g.fill();
    g.fillStyle = '#0f1b33'; lines.forEach((l, i) => g.fillText(l, bx + 24, 172 + i * 34));
    if (shown === msg.length) { g.fillStyle = '#34b7f1'; g.font = F(800, 20); g.textAlign = 'right'; g.fillText('✓✓', bx + bw - 22, 130 + bh - 16); g.textAlign = 'left'; }
    else if (Math.floor(t * 3) % 2) { const lw = g.measureText(lines[lines.length - 1] || '').width; g.fillRect(bx + 26 + lw, 150 + (lines.length - 1) * 34, 3, 28); }
    contain(imgs[orderPick.id], 44, 140, 300, 225);
    rr(40, SH - 92, SW - 160, 62, 31); g.fillStyle = '#fff'; g.fill();
    g.fillStyle = '#8a98b3'; g.font = F(600, 22); g.fillText('Type a message', 76, SH - 52);
    g.beginPath(); g.arc(SW - 72, SH - 61, 31, 0, Math.PI * 2); g.fillStyle = '#1fa855'; g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(SW - 84, SH - 76); g.lineTo(SW - 56, SH - 61); g.lineTo(SW - 84, SH - 46); g.lineTo(SW - 80, SH - 61); g.closePath(); g.fill();
  }
  const modes = [scSplash, scBrands, scSpecs, scAcc, scOrder];
  let mode = 0, prevMode = 0, modeAt = -9;

  // ---------------------------------------------------------------- scroll + choreography
  // x/y/rx/ry place the laptop, lid is the hinge angle, cy/cz place the camera,
  // acc: 0 hidden, 1 orbiting, 2 laid out on the desk. glow lights the keyboard.
  const S = [
    { x: 1.5, y: -.1, rx: .2, ry: -.62, lid: 1.25, cy: 2.1, cz: 7.6, acc: 0, glow: .12, nz: 1 },
    { x: -1.55, y: .05, rx: .08, ry: .5, lid: 1.86, cy: 1.5, cz: 7.0, acc: 0, glow: .08, nz: 1 },
    { x: 1.4, y: -.3, rx: .55, ry: -.42, lid: 1.95, cy: 2.6, cz: 6.6, acc: 0, glow: 1, nz: 1.16 },
    { x: 1.75, y: -.15, rx: .3, ry: .3, lid: 1.86, cy: 2.9, cz: 10.8, acc: 1, glow: .25, nz: 1 },
    { x: 2.0, y: -.55, rx: .42, ry: -.3, lid: 1.86, cy: 3.8, cz: 11.2, acc: 2, glow: .25, nz: 1 }
  ];
  const KEYS = Object.keys(S[0]);
  const cur = { ...S[0] }, tgt = { ...S[0] };
  let anchorsY = [];
  const measure = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    // phones: stop where the section's card sits at the bottom of the screen, laptop above it
    anchorsY = sections.map(s => {
      const pnl = s.querySelector('.panel');
      return clamp(narrow ? s.offsetTop + pnl.offsetTop + pnl.offsetHeight + 14 - innerHeight : s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, 0, max);
    });
    anchorsY[0] = 0;
    for (let i = 1; i < anchorsY.length; i++) if (anchorsY[i] <= anchorsY[i - 1]) anchorsY[i] = anchorsY[i - 1] + 1;
  };
  const progress = () => {
    const y = scrollY;
    for (let i = 0; i < anchorsY.length - 1; i++) if (y < anchorsY[i + 1]) return i + clamp((y - anchorsY[i]) / (anchorsY[i + 1] - anchorsY[i]));
    return anchorsY.length - 1;
  };

  let W0 = 0, H0 = 0, narrow = false, short = false;
  function resize() {
    W0 = innerWidth; H0 = innerHeight; narrow = narrowQ.matches;
    short = !narrow && H0 <= 500 && W0 / H0 > 1.6; // phone held sideways: smaller laptop, pushed clear of the text
    renderer.setSize(W0, H0, false);
    camera.aspect = W0 / H0;
    if (narrow) camera.setViewOffset(W0, H0, 0, H0 * .24, W0, H0); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    anchors.forEach(a => { a.w = a.el.offsetWidth; a.h = a.el.offsetHeight; });
    measure();
  }
  addEventListener('resize', resize);
  addEventListener('load', resize);
  resize();

  // drag to spin, with momentum that settles back into the choreography
  let dragging = false, lastX = 0, yaw = 0, yawV = 0, mx = 0, my = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; yawV = 0; canvas.classList.add('drag'); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; yaw += dx * .009; yawV = dx * .009 * 60; });
  const stopDrag = () => { dragging = false; canvas.classList.remove('drag'); };
  canvas.addEventListener('pointerup', stopDrag); canvas.addEventListener('pointercancel', stopDrag);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });

  const dots = [...document.querySelectorAll('#dots a')];
  const hint = $('.hint');
  const bgDark = $('#bgDark');
  const v = new THREE.Vector3();
  const cDust = new THREE.Color(), cLight = new THREE.Color(0x2f74ff), cNeon = new THREE.Color(0x7fdcff);
  let last = performance.now(), time = 0, frameN = 0, activeDot = -1, darkOn = false;

  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, .05); last = now; time += REDUCED ? dt * .25 : dt; frameN++;
    const p = progress();
    const i = Math.min(S.length - 2, Math.floor(p)), f = p - i;
    const e = smooth(clamp((f - .12) / .76));
    KEYS.forEach(k => tgt[k] = lerp(S[i][k], S[i + 1][k], e));
    const ks = 1 - Math.exp(-dt * 5);
    KEYS.forEach(k => cur[k] += (tgt[k] - cur[k]) * ks);

    // intro: rise, turn in and open the lid
    const it = started && introStart ? clamp((now - introStart) / 2200) : 0;
    const rise = easeOut(clamp(it / .7));
    const lidK = easeBack(clamp((it - .3) / .7));

    if (!dragging) { yaw += yawV * dt; yawV *= Math.pow(.04, dt); yaw *= 1 - Math.min(1, dt * .9); }
    const idle = REDUCED ? 0 : Math.sin(time * .45) * .07;
    const float = REDUCED ? 0 : Math.sin(time * 1.1) * .05;
    rig.position.set(narrow ? 0 : cur.x * (short ? (cur.x < 0 ? 2.3 : 1.5) : 1), cur.y + float - 1.4 * (1 - rise), 0);
    rig.rotation.set(cur.rx + (narrow ? 0 : my * .05), cur.ry + yaw + idle + (narrow ? 0 : mx * .14) - 1.1 * (1 - rise), 0);
    const lid = cur.lid * lidK;
    hinge.rotation.x = -lid;
    screenMat.color.setScalar(clamp((lid - .35) / .7));
    logo.material.opacity = .55 + .35 * Math.sin(time * 2);

    const kd = narrow ? clamp(.95 / camera.aspect, 1.05, 2.4) : short ? 1.32 : camera.aspect < 1.3 ? 1.2 : 1;
    camera.position.set(narrow ? 0 : mx * .25, cur.cy + (narrow ? 0 : -my * .15), cur.cz * kd * (narrow ? cur.nz : 1));
    camera.lookAt(0, .45, 0);

    // keyboard glow and key wave
    keyMat.emissiveIntensity = cur.glow * (.28 + .1 * Math.sin(time * 3));
    glowMat.opacity = .12 + cur.glow * .6;
    if (cur.glow > .3 || frameN % 30 === 0) setKeys(time, clamp((cur.glow - .3) / .7));

    // dark section
    const dark = clamp(1 - Math.abs(p - 2) * 1.5);
    bgDark.style.opacity = dark.toFixed(3);
    if ((dark > .5) !== darkOn) { darkOn = dark > .5; document.body.classList.toggle('on-dark', darkOn); }
    rim2.intensity = dark * 45;
    cDust.copy(cLight).lerp(cNeon, dark); pMat.color.copy(cDust); pMat.opacity = .45 + dark * .4;
    ringMat.opacity = (.35 + .15 * Math.sin(time * 2)) * rise * (1 - clamp(cur.acc - 1) * .6);
    const pt = (time % 2.6) / 2.6; pulse.scale.setScalar(1 + pt * .9); pulseMat.opacity = (1 - pt) * .45 * rise * (1 - clamp(cur.acc - 1));
    shadow.material.opacity = .9 * rise;
    deskShadow.material.opacity = clamp(cur.acc - 1) * .7;

    // accessories: hidden -> orbit -> desk
    const R = narrow ? 2.3 : 2.5;
    accs.forEach((a, k) => {
      const o = a.obj;
      const show = clamp((cur.acc - k * .07) / .65), toDesk = clamp(cur.acc - 1);
      o.visible = show > .002;
      if (!o.visible) return;
      const ang = k / accs.length * Math.PI * 2 + time * .32;
      const ox = Math.cos(ang) * R, oz = Math.sin(ang) * R * .7, oy = .95 + Math.sin(time * 1.3 + k) * .16;
      const hx = ox * 1.8, hy = oy + 2.4, hz = oz * 1.8;
      const ds = narrow ? .78 : 1, [dx, dy, dz, dry] = a.desk;
      const ex = easeOut(show), dd = smooth(toDesk);
      o.position.set(lerp(lerp(hx, ox, ex), dx * ds, dd), lerp(lerp(hy, oy, ex), dy, dd), lerp(lerp(hz, oz, ex), dz * ds, dd));
      o.rotation.set(lerp(Math.sin(time + k) * .35, 0, dd), lerp(time * .6 + k * 1.7, dry, dd), lerp(Math.cos(time * .8 + k) * .2, 0, dd));
      o.scale.setScalar(Math.max(.001, ex) * (narrow ? .85 : 1));
    });

    // dust drift
    const pa = pGeo.attributes.position;
    for (let n = 0; n < PN; n++) { let y = pa.array[n * 3 + 1] + pSpd[n] * dt * .35; if (y > 7) y = -3; pa.array[n * 3 + 1] = y; }
    pa.needsUpdate = true; dust.rotation.y = time * .02;

    // screen
    const m = Math.round(clamp(p, 0, modes.length - 1));
    if (m !== mode) { prevMode = mode; mode = m; modeAt = now / 1000; }
    if (!narrow || frameN % 2 === 0) {
      const fk = clamp((now / 1000 - modeAt) / .5);
      modes[prevMode !== mode && fk < 1 ? prevMode : mode](time);
      if (fk < 1 && prevMode !== mode) { g.save(); g.globalAlpha = fk; modes[mode](time); g.restore(); }
      screenTex.needsUpdate = true;
    }

    renderer.render(scene, camera);

    // hotspots follow the laptop during the performance section
    const hsW = started ? clamp(1 - Math.abs(p - 2) * 2.4) : 0;
    rig.updateMatrixWorld();
    anchors.forEach((a, k) => {
      const op = clamp(hsW * 1.4 - k * .12);
      if (op <= 0) { if (a.el.style.opacity !== '0') a.el.style.opacity = 0; return; }
      v.copy(a.at); a.obj.localToWorld(v); v.project(camera);
      const sx = (v.x * .5 + .5) * W0, sy = (-v.y * .5 + .5) * H0;
      const left = sx + a.w > W0 - 56;
      a.el.classList.toggle('hs--l', left);
      let x = left ? sx - a.w + 7 : sx - 7;
      x = clamp(x, 8, W0 - a.w - (narrow ? 8 : 48));
      a.el.style.opacity = op.toFixed(3);
      a.el.style.transform = `translate(${x.toFixed(1)}px, ${(sy - a.h / 2).toFixed(1)}px)`;
    });

    const ad = Math.round(p);
    if (ad !== activeDot) { activeDot = ad; dots.forEach((d, k) => d.classList.toggle('on', k === ad)); }
    if (hint) hint.style.opacity = clamp(1 - scrollY / 200);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
