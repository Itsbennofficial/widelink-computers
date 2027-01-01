/* Widelink poster maker: fills a form from the shop's catalogue (../js/data.js) and draws a social poster on a canvas.
   Light studio layout designed on a 1080-wide canvas; the laptop takes the height left over (see layout()). */
"use strict";
const $ = s => document.querySelector(s);
const cv = $("#poster"), ctx = cv.getContext("2d");
const W = 1080;
let H = 1080;
const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';
const SHOP = { addr1: "Dominion House, 1st Floor, Shop F1,", addr2: "Tom Mboya Street, Nairobi CBD", phone: "0721 827 209", tagline: "Laptops | Ex-UK Laptops | Accessories | CCTV" };
const FIELDS = ["title", "highlight", "brand", "chip", "cpuTop", "cpuMain", "ramV", "ramL", "stoV", "stoL", "gpuV", "gpuL", "dispV", "dispL", "bullets", "price", "was", "headline", "addr1", "addr2", "phone", "tagline"];
const val = id => $("#" + id).value.trim();

// ------------------------------------------------------------------ catalogue
const ALL = [...REFURB, ...LAPTOPS];
const brandName = id => (BRANDS.find(b => b.id === id) || { name: id }).name;
const photoKey = p => p.photo || p.id;
const photoN = p => (typeof PHOTOS !== "undefined" && PHOTOS[photoKey(p)]) || 0;
const ordered = [...STOCK_ORDER.map(id => REFURB.find(p => p.id === id)), ...REFURB.filter(p => !STOCK_ORDER.includes(p.id)), ...LAPTOPS].filter(Boolean);
function fillPick() {
  const q = $("#find").value.toLowerCase().split(/\s+/).filter(Boolean);
  const ok = p => q.every(w => (p.name + " " + p.cpu + " " + brandName(p.brand)).toLowerCase().includes(w));
  const group = (label, list) => list.length ? `<optgroup label="${label}">${list.map(p => `<option value="${p.id}">${p.name} · KSh ${p.price.toLocaleString("en-KE")}</option>`).join("")}</optgroup>` : "";
  $("#pick").innerHTML = group("Ex-UK stock", ordered.filter(p => REFURB.includes(p) && ok(p))) + group("Brand new", ordered.filter(p => LAPTOPS.includes(p) && ok(p)));
}

const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
function intelGen(cpu) {
  const g = cpu.match(/(\d+)(?:st|nd|rd|th) Gen/); if (g) return +g[1];
  const m = cpu.match(/i\d-(\d{4,5})/); if (!m) return 0;
  const d = m[1]; // 10th gen and later have two-digit generations: i5-10310U, i5-1135G7, i7-1355U
  return d.length === 5 || /^1[0-4]/.test(d) ? +d.slice(0, 2) : +d[0];
}
function cpuParts(cpu) {
  let m;
  if ((m = cpu.match(/Ryzen (\d)/))) return { chip: `AMD Ryzen ${m[1]}`, top: "AMD", main: `RYZEN ${m[1]}` };
  if ((m = cpu.match(/Apple (M\d(?: (?:Pro|Max|Ultra))?)/))) return { chip: `Apple ${m[1]} chip`, top: "APPLE", main: `${m[1].toUpperCase()} CHIP` };
  if ((m = cpu.match(/Core Ultra (\d)/))) return { chip: `Intel Core Ultra ${m[1]}`, top: "INTEL CORE", main: `ULTRA ${m[1]}` };
  if ((m = cpu.match(/Core (i\d)/))) {
    const g = intelGen(cpu);
    return { chip: `Intel Core ${m[1]}${g ? " · " + ord(g) + " Gen" : ""}`, top: "INTEL CORE", main: `${m[1]}${g ? " " + ord(g) + " GEN" : ""}` };
  }
  if ((m = cpu.match(/(Celeron|Pentium)/))) return { chip: `Intel ${m[1]}`, top: "INTEL", main: m[1].toUpperCase() };
  return { chip: cpu.split("(")[0].trim(), top: "", main: cpu.split("(")[0].trim().toUpperCase() };
}
function fromProduct(p) {
  const year = (p.name.match(/\((\d{4})/) || [])[1];
  let title = p.name.replace(/\s*\([^)]*\)/g, "").replace(/^Apple\s+/, "").replace(/\s+/g, " ").trim();
  if (year && !title.includes(year)) title += " " + year;
  const words = title.split(" "), i = words.findIndex((w, k) => k > 0 && /\d/.test(w));
  const c = cpuParts(p.cpu);
  const ram = (p.ram.match(/(\d+)\s*GB/) || [])[1];
  const sto = p.storage.match(/(\d+)\s*(GB|TB)/);
  const stoKind = /hard drive|HDD/i.test(p.storage) ? "HDD" : /eMMC/i.test(p.storage) ? "eMMC" : "SSD";
  const dGb = (p.gpu.match(/(\d+)\s*GB/) || [])[1], rtx = (p.gpu.match(/(RTX|GTX)\s*\d{4}\w*/) || [])[0];
  const gpuShort = p.gpu.replace(/\([^)]*\)/g, "").replace(/plus.*$/i, "").replace(/\bGraphics\b/g, "").replace(/^(Intel|AMD|Apple|NVIDIA GeForce)\s+/, "").replace(/\s+/g, " ").trim();
  const size = (p.display.match(/^([\d.]+)"/) || [])[1];
  const touch = /(?<!non-)touch/i.test(p.display), flip = /360/.test(p.display);
  const pts = ["Fast & reliable performance"];
  if (touch) pts.push(flip ? "Touchscreen, folds 360°" : "Touchscreen display");
  if (dGb && !/Apple/.test(p.gpu)) pts.push(`Dedicated ${dGb}GB graphics`);
  if (/backlit/i.test(p.extras)) pts.push("Backlit keyboard");
  if (REFURB.includes(p)) pts.push(`Tested & cleaned, ${p.warranty} warranty`);
  pts.push(p.use === "gaming" ? "Built for gaming & creative work" : p.use === "premium" ? "Slim, light & premium build" : "Ideal for office, study & everyday use");
  const f = {
    title, highlight: i > 0 ? words.slice(i).join(" ") : "", brand: brandName(p.brand), chip: c.chip, cpuTop: c.top, cpuMain: c.main,
    ramV: ram ? ram + "GB" : p.ram, ramL: "RAM", stoV: sto ? sto[1] + sto[2] : p.storage, stoL: stoKind,
    gpuV: rtx || (dGb && !/Apple/.test(p.gpu) ? dGb + "GB" : gpuShort), gpuL: rtx && dGb ? dGb + "GB Graphics" : dGb && !rtx && !/Apple/.test(p.gpu) ? "Graphics Card" : "Graphics",
    dispV: size ? size + "-inch" : "", dispL: touch ? "Touch Display" : "Display",
    bullets: [...new Set(pts)].slice(0, 4).join("\n"), price: String(p.price), was: p.was ? String(p.was) : "",
    headline: JUST_IN.includes(p.id) ? "JUST IN!" : "NOW AVAILABLE!"
  };
  Object.entries(f).forEach(([k, v]) => $("#" + k).value = v);
  setPhotos(p);
}

// ------------------------------------------------------------------ photos
let mainImg = null, backImg = null, current = null;
const cache = new Map();
function loadImage(src) {
  if (cache.has(src)) return cache.get(src);
  const pr = new Promise((res, rej) => { const im = new Image(); im.photoId = (src.match(/products\/([^/?]+)\.webp/) || [])[1]; im.onload = () => res(im); im.onerror = rej; im.src = src; });
  cache.set(src, pr); return pr;
}
// make near-white pixels connected to the border transparent, with a soft edge.
// Returns null for photos that aren't on a plain background (a laptop on a desk): those are shown whole, in a frame.
const knocked = new Map();
// Shop photos checked by eye (2026-12-14) where Auto's cut isn't clean: these use a different setting under Auto
const PHOTO_FIX = {
  "rf-apple-macbook-pro-16-2019-0": "strong", "rf-lenovo-thinkpad-x250-1": "strong", "rf-lenovo-thinkpad-x250-2": "strong",
  "rf-lenovo-thinkpad-x250-3": "strong", "rf-lenovo-thinkpad-x1-carbon-g7-1": "off"
};
// the box around everything that isn't pure white padding, and whether it is a rectangular photo
// (its edges are mostly filled) rather than a cut-out laptop (which touches its box only at a few points)
const boxes = new Map();
function photoBox(im) {
  if (boxes.has(im)) return boxes.get(im);
  const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
  const ink = i => Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) < 250;
  let t = h, l = w, r = -1, b = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (ink(j * w + i)) { if (j < t) t = j; if (j > b) b = j; if (i < l) l = i; if (i > r) r = i; }
  let filled = 0, n = 0;
  if (r > l && b > t) {
    for (let i = l; i <= r; i += 2) { n += 2; filled += ink(t * w + i) + ink(b * w + i); }
    for (let j = t; j <= b; j += 2) { n += 2; filled += ink(j * w + l) + ink(j * w + r); }
  }
  const box = r > l && b > t ? { l, t, w: r - l + 1, h: b - t + 1, rect: filled / n > .55 } : { l: 0, t: 0, w, h, rect: false };
  boxes.set(im, box); return box;
}
const isPadded = im => photoBox(im).rect;
function knockout(im, mode = "auto") {
  if (!knocked.has(im)) knocked.set(im, {});
  const memo = knocked.get(im);
  if (mode in memo) return memo[mode];
  const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), px = d.data, w = c.width, h = c.height;
  const seen = new Uint8Array(w * h), stack = [];
  // how white is this photo's background? Measure the border: pure white backgrounds get a strict level so silver
  // lids survive, speckled light-grey backgrounds get a looser one so they still clear.
  const edge = [];
  for (let i = 0; i < w; i += 3) edge.push(i, (h - 1) * w + i);
  for (let j = 0; j < h; j += 3) edge.push(j * w, j * w + w - 1);
  const mins = edge.map(i => Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])).sort((a, b) => a - b);
  const p5 = mins[Math.floor(mins.length * .05)];
  const autoKT = Math.max(218, Math.min(246, p5 - 8));
  const KT = window.KO_T || (mode === "strong" ? Math.min(autoKT, 226) : autoKT), white = i => { const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]; return Math.min(r, g, b) > KT && Math.max(r, g, b) - Math.min(r, g, b) < 22; };
  if (mode === "auto" && (edge.filter(white).length / edge.length < .9 || isPadded(im))) return (memo[mode] = null);
  for (let i = 0; i < w; i++) stack.push(i, (h - 1) * w + i);
  for (let j = 0; j < h; j++) stack.push(j * w, j * w + w - 1);
  while (stack.length) {
    const i = stack.pop(); if (seen[i] || !white(i)) continue;
    seen[i] = 1; const xx = i % w;
    if (xx > 0) stack.push(i - 1); if (xx < w - 1) stack.push(i + 1); if (i >= w) stack.push(i - w); if (i < w * (h - 1)) stack.push(i + w);
  }
  for (let i = 0; i < w * h; i++) if (seen[i]) px[i * 4 + 3] = 0;
  // soften the laptop's outline: light pixels touching the cleared area become partly see-through
  for (let i = 0; i < w * h; i++) {
    if (seen[i]) continue;
    const xx = i % w;
    if (!((xx > 0 && seen[i - 1]) || (xx < w - 1 && seen[i + 1]) || (i >= w && seen[i - w]) || (i < w * (h - 1) && seen[i + w]))) continue;
    const m = Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    px[i * 4 + 3] = Math.min(255, (255 - m) * 3 + 40);
  }
  x.putImageData(d, 0, 0);
  // trim to the laptop so it can be sized properly
  let t = h, l = w, r = 0, bt = 0;
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (px[(j * w + i) * 4 + 3] > 40) { if (j < t) t = j; if (j > bt) bt = j; if (i < l) l = i; if (i > r) r = i; }
  const out = document.createElement("canvas");
  if (r <= l || bt <= t) return (memo[mode] = c);
  out.width = r - l + 1; out.height = bt - t + 1; out.getContext("2d").drawImage(c, -l, -t);
  return (memo[mode] = out);
}
function thumbRow(el, p, which) {
  const n = p ? photoN(p) : 0, key = p ? photoKey(p) : "";
  const btns = which === "back" ? [`<button data-n="-1" aria-pressed="true">None</button>`] : [];
  for (let i = 0; i < n; i++) btns.push(`<button data-n="${i}" aria-pressed="${which === "main" && i === 0}" style="background-image:url('../img/products/${key}-${i}.webp')" aria-label="Photo ${i + 1}"></button>`);
  el.innerHTML = btns.join("") || `<span class="hint" style="margin:0">Pick a laptop above or upload a photo.</span>`;
}
function setPhotos(p) {
  current = p; thumbRow($("#thumbsMain"), p, "main"); thumbRow($("#thumbsBack"), p, "back");
  mainImg = backImg = null;
  draw();
  if (p && photoN(p)) loadImage(`../img/products/${photoKey(p)}-0.webp`).then(im => { mainImg = im; draw(); }).catch(() => toast("Couldn't load that photo"));
}
function pickThumb(e, which) {
  const b = e.target.closest("button[data-n]"); if (!b) return;
  e.currentTarget.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
  const n = +b.dataset.n;
  if (n < 0) { backImg = null; draw(); save(); return; }
  loadImage(`../img/products/${photoKey(current)}-${n}.webp`).then(im => { if (which === "main") mainImg = im; else backImg = im; draw(); });
}

// ------------------------------------------------------------------ drawing helpers
// Light "studio" poster (modelled on a reference the owner sent, recoloured to Widelink's blue). Designed on a 1080-wide
// canvas; the square and story formats scale the fixed blocks (S) and the laptop takes whatever height is left.
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function slant(x, y, w, h, s) { ctx.beginPath(); ctx.moveTo(x + s, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - s, y + h); ctx.lineTo(x, y + h); ctx.closePath(); }
function font(weight, size, italic) { return `${italic ? "italic " : ""}${weight} ${size}px ${FONT}`; }
function fit(text, weight, size, maxW, italic, min = 12) {
  let s = size; ctx.font = font(weight, s, italic);
  while (s > min && ctx.measureText(text).width > maxW) { s -= 1; ctx.font = font(weight, s, italic); }
  return s;
}
function shadow(blur, oy, color = "rgba(20,45,100,.28)") { ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = oy; }
function noShadow() { ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
function vgrad(y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
const BLUE = "#0b4fd6", NAVY = "#0a1f44", MUTED = "#4a5878", RULE = "#cdd6e8";
let ICON_C = "#fff";
// small line icons in ICON_C
function icon(kind, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 40, s / 40);
  ctx.strokeStyle = ICON_C; ctx.fillStyle = ICON_C; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (kind === "cpu") { rr(-12, -12, 24, 24, 3.5); ctx.stroke(); rr(-5.5, -5.5, 11, 11, 1.5); ctx.stroke(); for (const p of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(p, -12); ctx.lineTo(p, -18); ctx.moveTo(p, 12); ctx.lineTo(p, 18); ctx.moveTo(-12, p); ctx.lineTo(-18, p); ctx.moveTo(12, p); ctx.lineTo(18, p); ctx.stroke(); } }
  if (kind === "ram") { rr(-19, -9, 38, 16, 2.5); ctx.stroke(); for (let i = -13; i <= 11; i += 8) { ctx.fillRect(i, -5, 4, 7); } for (let i = -16; i <= 14; i += 5) { ctx.beginPath(); ctx.moveTo(i, 7); ctx.lineTo(i, 11); ctx.stroke(); } }
  if (kind === "ssd") { rr(-19, -12, 38, 24, 4); ctx.stroke(); ctx.font = font(800, 11, false); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("SSD", 0, 1); }
  if (kind === "gpu") { rr(-19, -11, 38, 20, 3); ctx.stroke(); ctx.beginPath(); ctx.arc(6, -1, 6.5, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(6, -1, 1.8, 0, 7); ctx.fill(); for (let i = -14; i <= -6; i += 4) { ctx.beginPath(); ctx.moveTo(i, -6); ctx.lineTo(i, 4); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-15, 9); ctx.lineTo(-15, 13); ctx.lineTo(0, 13); ctx.stroke(); }
  if (kind === "disp") { rr(-15, -13, 30, 20, 2.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, 12); ctx.lineTo(20, 12); ctx.stroke(); }
  if (kind === "pin") { ctx.beginPath(); ctx.moveTo(0, 15); ctx.bezierCurveTo(-14, 0, -11, -15, 0, -15); ctx.bezierCurveTo(11, -15, 14, 0, 0, 15); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, -5, 4.5, 0, 7); ctx.fill(); }
  if (kind === "chat") { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -1, 14, .9, Math.PI * 2 + .55); ctx.lineTo(-11, 15); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, -7); ctx.quadraticCurveTo(-7, 5, 6, 6); ctx.lineWidth = 3.6; ctx.stroke(); }
  if (kind === "check") { ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-3, 7); ctx.lineTo(10, -8); ctx.stroke(); }
  ctx.restore();
}
function logoMark(x, y, s) {
  rr(x, y, s, s, s * .24); ctx.fillStyle = vgrad(y, y + s, [[0, "#1f63f0"], [1, "#0a43b5"]]); ctx.fill();
  ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.scale(s / 32, s / 32); ctx.translate(-16, -16);
  ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  rr(5, 8, 22, 13, 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(3, 24.5); ctx.lineTo(29, 24.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 11.5); ctx.lineTo(17, 11.5); ctx.arc(17, 14.5, 3, -Math.PI / 2, Math.PI / 2); ctx.lineTo(12, 17.5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
const spaced = (px, fn) => { ctx.letterSpacing = px + "px"; fn(); ctx.letterSpacing = "0px"; };

// ------------------------------------------------------------------ the poster
let L = null;
function layout() {
  const S = H < 1200 ? .78 : H > 1600 ? 1.15 : 1, b = n => H - n * S;
  return {
    S, rowY: 34 * S, brandY: 172 * S, capY: 236 * S, titleY: 330 * S, subY: 382 * S, lapTop: 402 * S, lapBot: b(486),
    pillY: b(466), ribY: b(412), specY: b(298), bulY: b(138), divY: b(104), footY: b(58)
  };
}
function background() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f7f9fd"); g.addColorStop(.55, "#eef3fb"); g.addColorStop(1, "#e6edf8");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // soft blue ribbons of light, like the swooshes on the reference
  const wave = (pts, wd, c0, c1) => {
    const [a, b1, b2, c] = pts, gr = ctx.createLinearGradient(a[0], a[1], c[0], c[1]); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.bezierCurveTo(b1[0], b1[1], b2[0], b2[1], c[0], c[1]);
    ctx.lineTo(c[0], c[1] + wd); ctx.bezierCurveTo(b2[0], b2[1] + wd * .5, b1[0], b1[1] + wd * .4, a[0], a[1] + wd * 1.6); ctx.closePath(); ctx.fillStyle = gr; ctx.fill();
  };
  wave([[-40, H * .02], [260, H * .0], [420, H * .11], [660, H * .05]], 70, "rgba(11,79,214,.20)", "rgba(11,79,214,0)");
  wave([[-40, H * .08], [200, H * .04], [380, H * .13], [560, H * .09]], 36, "rgba(80,150,255,.20)", "rgba(80,150,255,0)");
  wave([[1120, H * .43], [900, H * .38], [820, H * .5], [560, H * .47]], 80, "rgba(11,79,214,.17)", "rgba(11,79,214,0)");
  wave([[-40, H * .56], [160, H * .52], [260, H * .62], [520, H * .6]], 60, "rgba(80,150,255,.18)", "rgba(80,150,255,0)");
  wave([[1120, H * .93], [900, H * .88], [780, H * 1.0], [520, H * .96]], 80, "rgba(11,79,214,.16)", "rgba(11,79,214,0)");
  // bright stage behind the laptop
  const cy = (L.lapTop + L.lapBot) / 2, r = ctx.createRadialGradient(W / 2, cy, 20, W / 2, cy, 560);
  r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = r; ctx.fillRect(0, L.lapTop - 120, W, L.lapBot - L.lapTop + 240);
}
function header() {
  const S = L.S, y = L.rowY, h = 76 * S;
  // headline pill, top left
  const head = val("headline");
  if (head) {
    ctx.font = font(800, 26 * S, false); spaced(1, () => {
      const w = ctx.measureText(head.toUpperCase()).width + 64 * S;
      shadow(14, 6, "rgba(20,45,100,.22)"); rr(44, y + 8 * S, w, 58 * S, 29 * S); ctx.fillStyle = vgrad(y, y + h, [[0, "#f3f5fa"], [1, "#d9e0ee"]]); ctx.fill(); noShadow();
      ctx.fillStyle = NAVY; ctx.textBaseline = "middle"; ctx.fillText(head.toUpperCase(), 44 + 32 * S, y + 37 * S + 1);
    }); ctx.textBaseline = "alphabetic";
  }
  // Widelink mark, top right
  const m = 74 * S, mx = W - 44 - m;
  logoMark(mx, y, m);
  ctx.textAlign = "right"; ctx.fillStyle = NAVY; ctx.font = font(800, 40 * S, false); ctx.letterSpacing = "-1px"; ctx.fillText("Widelink", mx - 14, y + 38 * S); ctx.letterSpacing = "0px";
  ctx.fillStyle = BLUE; ctx.font = font(800, 16 * S, false); spaced(5 * S, () => ctx.fillText("COMPUTERS", mx - 14 + 5 * S, y + 64 * S)); ctx.textAlign = "left";
  // brand name between two rules (text, not the brand's logo)
  const b = val("brand"); if (!b) return;
  const cy = L.brandY; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const s = fit(b, 800, 60 * S, 320, false, 24); ctx.fillStyle = BLUE; ctx.fillText(b, W / 2, cy);
  const tw = ctx.measureText(b).width / 2 + 30; ctx.fillStyle = RULE;
  ctx.fillRect(110, cy - 1, W / 2 - tw - 110, 2); ctx.fillRect(W / 2 + tw, cy - 1, W / 2 - tw - 110, 2);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}
function titleBlock() {
  const S = L.S, t = val("title") || "Your laptop name", hl = val("highlight"), tag = val("tagline") || SHOP.tagline;
  ctx.textAlign = "center";
  ctx.fillStyle = NAVY; spaced(4 * S, () => { fit(tag.toUpperCase(), 700, 20 * S, W - 140, false, 12); ctx.fillText(tag.toUpperCase(), W / 2 + 2 * S, L.capY); });
  const pre = hl && t.endsWith(hl) ? t.slice(0, t.length - hl.length) : t, post = hl && t.endsWith(hl) ? hl : "";
  const s = fit(t, 800, 96 * S, W - 100, false, 30); ctx.font = font(800, s, false);
  const tw = ctx.measureText(t).width, x0 = (W - tw) / 2; ctx.textAlign = "left";
  ctx.fillStyle = NAVY; ctx.fillText(pre, x0, L.titleY);
  if (post) { ctx.fillStyle = BLUE; ctx.fillText(post, x0 + ctx.measureText(pre).width, L.titleY); }
  const chip = val("chip");
  if (chip) { ctx.textAlign = "center"; ctx.fillStyle = "#2b3a5c"; fit(chip, 600, 40 * S, W - 140, false, 20); ctx.fillText(chip, W / 2, L.subY); ctx.textAlign = "left"; }
}
function laptop() {
  const left = 40, right = W - 40, top = L.lapTop, bot = L.lapBot;
  const mode = $("#bgMode").value;
  const place = (im, x0, x1, y0, y1, alignBottom) => {
    const m = mode === "auto" ? PHOTO_FIX[im.photoId] || "auto" : mode;
    const cut = m === "off" ? null : knockout(im, m);
    if (!cut) { // a photo with a real background: show it whole, in a white rounded frame
      const bx = photoBox(im), iw = bx.w, ih = bx.h, pad = 10;
      const sc = Math.min((x1 - x0 - 30 - pad * 2) / iw, (y1 - y0 - 20 - pad * 2) / ih), w = iw * sc + pad * 2, h = ih * sc + pad * 2;
      const x = x0 + (x1 - x0 - w) / 2, y = alignBottom ? y1 - h - 10 : y0 + (y1 - y0 - h) / 2;
      shadow(36, 18, "rgba(20,45,100,.32)"); rr(x, y, w, h, 28); ctx.fillStyle = "#fff"; ctx.fill(); noShadow();
      ctx.save(); rr(x + pad, y + pad, w - pad * 2, h - pad * 2, 20); ctx.clip(); ctx.drawImage(im, bx.l, bx.t, bx.w, bx.h, x + pad, y + pad, w - pad * 2, h - pad * 2); ctx.restore();
      return { x, y, w, h };
    }
    const iw = cut.width, ih = cut.height;
    const sc = Math.min((x1 - x0) / iw, (y1 - y0) / ih), w = iw * sc, h = ih * sc;
    const x = x0 + (x1 - x0 - w) / 2, y = alignBottom ? y1 - h : y0 + (y1 - y0 - h) / 2;
    shadow(34, 20, "rgba(20,45,100,.34)"); ctx.drawImage(cut, x, y, w, h); noShadow();
    return { x, y, w, h };
  };
  const span = right - left, ab = bot - top < 700; // tall story format: centre the laptop in the spare height
  if (mainImg && backImg) { place(mainImg, left, left + span * .62, top, bot, ab); place(backImg, left + span * .6, right, top + (bot - top) * .1, bot - (bot - top) * .02, ab); }
  else if (mainImg) place(mainImg, left, right, top, bot, ab);
  else {
    ctx.fillStyle = "rgba(10,31,68,.35)"; ctx.textAlign = "center"; ctx.font = font(700, 30, false);
    ctx.fillText("Pick or upload a laptop photo", W / 2, (top + bot) / 2); ctx.textAlign = "left";
  }
}
function offer() {
  const S = L.S, price = +val("price").replace(/[^\d]/g, ""), was = +val("was").replace(/[^\d]/g, "");
  // pill between two rules: the saving when there's an old price, otherwise where to find it
  const txt = (was && price && was > price ? `WAS KSh ${was.toLocaleString("en-KE")}  ·  SAVE KSh ${(was - price).toLocaleString("en-KE")}` : "IN STOCK AT OUR NAIROBI CBD SHOP");
  const py = L.pillY, ph = 42 * S;
  ctx.font = font(800, 21 * S, false); let pw;
  spaced(1.5, () => { fit(txt, 800, 21 * S, W - 300, false, 12); pw = ctx.measureText(txt).width + 70 * S; });
  ctx.fillStyle = RULE; ctx.fillRect(44, py + ph / 2 - 1, (W - pw) / 2 - 44 - 18, 2); ctx.fillRect((W + pw) / 2 + 18, py + ph / 2 - 1, (W - pw) / 2 - 44 - 18, 2);
  shadow(12, 5, "rgba(20,45,100,.2)"); rr((W - pw) / 2, py, pw, ph, ph / 2); ctx.fillStyle = vgrad(py, py + ph, [[0, "#fff"], [1, "#e4eaf5"]]); ctx.fill(); noShadow();
  ctx.fillStyle = NAVY; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  spaced(1.5, () => ctx.fillText(txt, W / 2 + .75, py + ph / 2 + 1)); ctx.textBaseline = "alphabetic";
  if (!price) { ctx.textAlign = "left"; return; }
  // price ribbon
  const rh = 92 * S, rw = 560 * S, rx = (W - rw) / 2, ry = L.ribY;
  shadow(22, 10, "rgba(8,40,120,.4)"); slant(rx, ry, rw, rh, 30 * S);
  const rg = ctx.createLinearGradient(rx, 0, rx + rw, 0); rg.addColorStop(0, "#0a2c8a"); rg.addColorStop(.6, "#0b4fd6"); rg.addColorStop(1, "#2f86ff");
  ctx.fillStyle = rg; ctx.fill(); noShadow();
  const t = "KSh " + price.toLocaleString("en-KE");
  const s = fit(t, 800, rh * .7, rw - 100, true, 28);
  ctx.fillStyle = "#fff"; shadow(6, 3, "rgba(0,0,0,.35)"); ctx.fillText(t, W / 2, ry + rh / 2 + s * .35); noShadow(); ctx.textAlign = "left";
}
function specs() {
  const S = L.S, y = L.specY, h = 124 * S;
  const all = [["cpu", "cpuMain", "cpuTop"], ["ram", "ramV", "ramL"], ["ssd", "stoV", "stoL"], ["gpu", "gpuV", "gpuL"], ["disp", "dispV", "dispL"]].filter(([, v]) => val(v));
  if (!all.length) return;
  const x0 = 44, cw = (W - 88) / all.length; ctx.textAlign = "center";
  all.forEach(([ic, v, l], i) => {
    const cx = x0 + cw * i + cw / 2;
    if (i) { ctx.fillStyle = RULE; ctx.fillRect(x0 + cw * i - 1, y + 8 * S, 2, h - 16 * S); }
    // icon in a ring
    ICON_C = BLUE; icon(ic, cx, y + 22 * S, 44 * S);
    ctx.fillStyle = NAVY; fit(val(v), 800, 32 * S, cw - 22, false, 15); ctx.fillText(val(v), cx, y + 78 * S);
    if (val(l)) { ctx.fillStyle = MUTED; fit(val(l), 600, 21 * S, cw - 22, false, 12); ctx.fillText(val(l), cx, y + 107 * S); }
  });
  ctx.textAlign = "left"; ICON_C = "#fff";
}
function bullets() {
  const S = L.S, pts = val("bullets").split("\n").map(s => s.trim()).filter(Boolean).slice(0, 4);
  if (!pts.length) return;
  let fs = 23 * S, gap = 30 * S, widths;
  const measure = () => { ctx.font = font(700, fs, false); widths = pts.map(p => ctx.measureText(p).width + fs * 1.5); return widths.reduce((a, b) => a + b, 0) + gap * (pts.length - 1); };
  while (measure() > W - 88 && fs > 12) { fs -= 1; gap = Math.max(12, gap - .5); }
  let x = (W - measure()) / 2; const cy = L.bulY;
  pts.forEach((p, i) => {
    const r = fs * .5; ctx.beginPath(); ctx.arc(x + r, cy, r, 0, 7); ctx.fillStyle = "#1fa855"; ctx.fill(); ICON_C = "#fff"; icon("check", x + r, cy, r * 1.5);
    ctx.fillStyle = NAVY; ctx.font = font(700, fs, false); ctx.textBaseline = "middle"; ctx.fillText(p, x + fs * 1.5, cy + 1); ctx.textBaseline = "alphabetic";
    x += widths[i] + gap;
  });
}
function footer() {
  const S = L.S, cy = L.footY;
  ctx.fillStyle = RULE; ctx.fillRect(44, L.divY, W - 88, 2);
  // phone, left
  const r = 26 * S; ctx.beginPath(); ctx.arc(60 + r, cy, r, 0, 7); ctx.fillStyle = vgrad(cy - r, cy + r, [[0, "#34c96b"], [1, "#16964a"]]); ctx.fill();
  ICON_C = "#fff"; icon("chat", 60 + r, cy, r * 1.15);
  const ph1 = val("phone") || SHOP.phone, tx = 60 + r * 2 + 16; ctx.fillStyle = NAVY; ctx.textBaseline = "middle";
  const s = fit("Call/WhatsApp: " + ph1, 800, 28 * S, 440 - r * 2, false, 14); ctx.fillText("Call/WhatsApp: " + ph1, tx, cy + 1);
  // address, right
  ctx.fillStyle = RULE; ctx.fillRect(W / 2 + 10, cy - 28 * S, 2, 56 * S);
  const a1 = val("addr1") || SHOP.addr1, a2 = val("addr2") || SHOP.addr2, ax = W / 2 + 40 + 20 * S;
  ICON_C = BLUE; icon("pin", W / 2 + 36 + 8 * S, cy, 38 * S);
  ctx.fillStyle = NAVY; fit(a1, 700, 21 * S, W - 44 - ax, false, 12); ctx.fillText(a1, ax, cy - 14 * S); fit(a2, 700, 21 * S, W - 44 - ax, false, 12); ctx.fillText(a2, ax, cy + 14 * S);
  ctx.textBaseline = "alphabetic"; ICON_C = "#fff";
}
function draw() {
  cv.height = H; L = layout();
  ctx.clearRect(0, 0, W, H); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  background(); header(); titleBlock(); laptop(); offer(); specs(); bullets(); footer();
  caption();
}

// ------------------------------------------------------------------ caption, export
function caption() {
  const p = +val("price").replace(/[^\d]/g, ""), w = +val("was").replace(/[^\d]/g, "");
  const specs = [[val("ramV"), val("ramL")], [val("stoV"), val("stoL")], [val("gpuV"), val("gpuL")], [val("dispV"), val("dispL")]].filter(([a]) => a).map(([a, b]) => `✅ ${a} ${b}`.trim());
  const lines = [`💻 ${val("title")}${val("chip") ? " | " + val("chip") : ""}`, "", ...specs, ...val("bullets").split("\n").map(s => s.trim()).filter(Boolean).map(s => `✔️ ${s}`), "",
    p ? `💰 KSh ${p.toLocaleString("en-KE")}${w ? ` (was KSh ${w.toLocaleString("en-KE")})` : ""}` : "", `📍 ${(val("addr1") || SHOP.addr1)} ${(val("addr2") || SHOP.addr2)}`, `📞 Call or WhatsApp ${val("phone") || SHOP.phone}`, "",
    "#WidelinkComputers #LaptopsNairobi #ExUKLaptops #Nairobi"];
  $("#caption").value = lines.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
}
const slug = () => (val("title") || "poster").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fname = () => `widelink-${slug()}-${H === 1080 ? "square" : H === 1350 ? "portrait" : "story"}.png`;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200); }
$("#download").addEventListener("click", () => cv.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Poster downloaded"); }, "image/png"));
$("#share").addEventListener("click", () => cv.toBlob(async b => {
  const file = new File([b], fname(), { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: $("#caption").value }); } catch (e) { /* closed the share sheet */ }
  } else { $("#download").click(); toast("Sharing works from a phone. Downloaded instead."); }
}, "image/png"));
$("#copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#caption").value); toast("Caption copied"); } catch (e) { $("#caption").select(); document.execCommand("copy"); toast("Caption copied"); } });

// ------------------------------------------------------------------ wiring
const STORE = "widelink-poster-v1";
function save() { try { localStorage.setItem(STORE, JSON.stringify({ f: Object.fromEntries(FIELDS.map(k => [k, $("#" + k).value])), id: current && current.id, H })); } catch (e) {} }
let timer;
document.querySelector(".form").addEventListener("input", e => {
  if (e.target.id === "find") { fillPick(); return; }
  if (e.target.id === "upload" || e.target.id === "pick") return;
  clearTimeout(timer); timer = setTimeout(() => { draw(); save(); }, 60);
});
$("#bgMode").addEventListener("change", draw);
$("#pick").addEventListener("change", e => { const p = ALL.find(x => x.id === e.target.value); if (p) { fromProduct(p); save(); } });
$("#thumbsMain").addEventListener("click", e => pickThumb(e, "main"));
$("#thumbsBack").addEventListener("click", e => pickThumb(e, "back"));
$("#upload").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  const url = URL.createObjectURL(f);
  loadImage(url).then(im => { mainImg = im; $("#thumbsMain").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false")); draw(); toast("Photo added"); }).catch(() => toast("That file isn't a photo the browser can read"));
});
$("#formats").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $("#formats").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
  H = +b.dataset.h; draw(); save();
});
$("#reset").addEventListener("click", () => { FIELDS.forEach(k => $("#" + k).value = ""); ["addr1", "addr2", "phone", "tagline"].forEach(k => $("#" + k).value = SHOP[k]); $("#pick").value = ""; setPhotos(null); save(); });

(async function start() {
  fillPick();
  ["addr1", "addr2", "phone", "tagline"].forEach(k => $("#" + k).value = SHOP[k]);
  let saved = null; try { saved = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
  await Promise.all(["800 40px", "italic 800 40px", "700 40px"].map(f => document.fonts.load(`${f} "Plus Jakarta Sans"`))).catch(() => {});
  if (saved && saved.f) {
    H = saved.H || 1080; $("#formats").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", +x.dataset.h === H));
    Object.entries(saved.f).forEach(([k, v]) => { if ($("#" + k)) $("#" + k).value = v; });
    const p = ALL.find(x => x.id === saved.id); if (p) { $("#pick").value = p.id; setPhotos(p); } else draw();
  } else {
    const p = REFURB.find(x => x.id === "rf-hp-elitebook-745-g6") || ordered[0];
    $("#pick").value = p.id; fromProduct(p);
  }
})();
