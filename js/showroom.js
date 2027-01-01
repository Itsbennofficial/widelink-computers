/* Widelink Computers showroom page.
   Photoreal renders (made with ElevenLabs image and video models, files in img/showroom/)
   replace the old three.js model. Scroll position cross-fades one render per section,
   the mouse tilts the active render for depth, and dragging the intro video scrubs it. */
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

// labels that sit on the gaming render
$('#powerChips').innerHTML = [
  backlitN ? [`${backlitN} laptops with backlit keyboards`, 'k'] : null,
  rtx ? [`Up to RTX ${rtx} graphics`, 's'] : null,
  [`Up to ${maxRam} GB RAM and ${stoLabel} storage`, 'b']
].filter(Boolean).map(([t, c], i) => `<span class="chip chip--${c}" style="--i:${i}"><i></i>${esc(t)}</span>`).join('');

// ------------------------------------------------------------------ loader
const bar = $('#loaderBar');
let started = false;
function begin() {
  if (started) return; started = true;
  bar.style.width = '100%';
  setTimeout(() => {
    $('#loader').classList.add('done');
    sections[0].classList.add('in');
    sections.slice(1).forEach(s => io.observe(s));
  }, 250);
}
{
  const hero = new Image();
  hero.onload = hero.onerror = begin;
  hero.src = $('[data-l="0"] .rs__media').getAttribute('poster') || $('[data-l="0"] .rs__media').src;
  bar.style.width = '45%';
  setTimeout(begin, 5000); // never keep people waiting on a slow connection
}

// ------------------------------------------------------------------ render stage
const layers = [...document.querySelectorAll('.rs__layer')];
const vids = layers.map(l => l.querySelector('video'));
const dots = [...document.querySelectorAll('#dots a')];
const bgDark = $('#bgDark');
const chat = $('#chat');
let mx = 0, my = 0, tx = 0, ty = 0, pos = 0, activeDot = -1;

// position of the viewport centre between section centres: 0 = intro, 1 = brands ...
function scrollPos() {
  const mid = scrollY + innerHeight / 2;
  const c = sections.map(s => s.offsetTop + s.offsetHeight / 2);
  if (mid <= c[0]) return 0;
  for (let i = 0; i < c.length - 1; i++) if (mid <= c[i + 1]) return i + (mid - c[i]) / (c[i + 1] - c[i]);
  return c.length - 1;
}

// type the WhatsApp order into the phone card once the order section shows
let typed = false;
function typeChat() {
  if (typed) return; typed = true;
  const el = $('#chatText'), msg = `Hi Widelink, I'd like the ${orderPick.name} (${fmt(orderPick.price)}). Can you deliver today?`;
  if (REDUCED) { el.textContent = msg; chat.classList.add('sent'); return; }
  let i = 0;
  const step = () => { el.textContent = msg.slice(0, ++i); if (i < msg.length) setTimeout(step, 28); else setTimeout(() => chat.classList.add('sent'), 400); };
  step();
}

function frame() {
  pos = scrollPos();
  tx += (mx - tx) * .06; ty += (my - ty) * .06;
  layers.forEach((l, i) => {
    const d = pos - i, vis = clamp(1 - Math.abs(d) * 1.7);
    l.style.opacity = vis.toFixed(3);
    l.classList.toggle('is-on', vis > .02);
    if (REDUCED) return;
    // depth: the render drifts up as you scroll past and tilts towards the pointer
    const s = 1.04 + (1 - vis) * .05;
    l.style.transform = `perspective(1400px) translate3d(${(-tx * 14).toFixed(2)}px, ${(-d * 60 - ty * 10).toFixed(2)}px, 0) rotateY(${(tx * 2.2).toFixed(3)}deg) rotateX(${(-ty * 1.6).toFixed(3)}deg) scale(${s.toFixed(4)})`;
    const v = vids[i];
    if (v && !dragging) { if (vis > .05 && v.paused) v.play().catch(() => {}); else if (vis <= .05 && !v.paused) v.pause(); }
  });
  bgDark.style.opacity = clamp(1 - Math.abs(pos - 2) * 1.7).toFixed(3);
  document.documentElement.classList.toggle('dark', Math.abs(pos - 2) < .5);
  const ad = Math.round(pos);
  if (ad !== activeDot) { activeDot = ad; dots.forEach((d, k) => d.classList.toggle('on', k === ad)); }
  if (pos > 3.6) typeChat();
  requestAnimationFrame(frame);
}

// drag the intro render to turn the laptop (scrubs the video)
let dragging = false, lastX = 0;
const intro = vids[0], stage = $('#rs');
stage.addEventListener('pointerdown', e => {
  if (!intro || pos > .6 || !intro.duration) return;
  dragging = true; lastX = e.clientX; intro.pause(); stage.classList.add('drag'); stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX;
  const d = intro.duration, t = (intro.currentTime + dx / innerWidth * d * 1.4) % d;
  intro.currentTime = t < 0 ? t + d : t;
});
const stopDrag = () => { if (!dragging) return; dragging = false; stage.classList.remove('drag'); if (!REDUCED) intro.play().catch(() => {}); };
stage.addEventListener('pointerup', stopDrag); stage.addEventListener('pointercancel', stopDrag);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
if (REDUCED) vids.forEach(v => v && v.removeAttribute('autoplay'));
requestAnimationFrame(frame);
