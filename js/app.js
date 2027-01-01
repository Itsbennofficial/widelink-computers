/* Widelink Computers storefront */

// ---- Shop details ----
const CONFIG = {
  phone: "0721 827 209",
  whatsapp: "254721827209",           // international format, digits only
  email: "widelinkcomputers.store@gmail.com",
  address: "Dominion House, 1st Floor, Shop F1, Tom Mboya Street (near Odeon), Nairobi",
  addressShort: "Dominion House, Tom Mboya St",
  map: "https://www.google.com/maps/search/?api=1&query=Dominion+House+Tom+Mboya+Street+Nairobi",
  hours: "Mon – Sat, 8:30am – 6:30pm"
};

const USE_LABEL = { business: "Business", everyday: "Everyday", student: "Student", gaming: "Gaming", premium: "Premium" };
const fmt = n => "KES " + n.toLocaleString("en-KE");
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brandName = id => (BRANDS.find(b => b.id === id) || {}).name || id;
// versions of one model (say an X280 with 8 GB or 16 GB) share the photos of the item named in `photo`
const PHOTO_OF = Object.fromEntries(REFURB.filter(p => p.photo).map(p => [p.id, p.photo]));
const photoKey = id => PHOTO_OF[id] || id;
const photoCount = id => (typeof PHOTOS !== "undefined" && PHOTOS[photoKey(id)]) || 0;
const photoSrc = (id, n = 0) => `img/products/${photoKey(id)}-${n}.webp`;
const img = (id, n, alt, cls = "") => `<img class="${cls}" src="${photoSrc(id, n)}" alt="${esc(alt)}" loading="lazy" decoding="async" width="1000" height="750">`;
const CAMERA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const NEEDS = [
  { id: "business", title: "Business", text: "Secure, durable, all-day battery", photo: "need-business" },
  { id: "student",  title: "Students", text: "Reliable machines on a budget",   photo: "need-student" },
  { id: "gaming",   title: "Gaming",   text: "RTX graphics, high refresh rates", photo: "need-gaming" },
  { id: "premium",  title: "Premium",  text: "OLED screens, thin and light",    photo: "need-premium" },
  { id: "everyday", title: "Everyday", text: "Browsing, streaming, schoolwork", photo: "need-everyday" }
];

// ---------------------------------------------------------------- artwork
const LOOKS = {
  business: { body: "#2b3240", deck: "#3a4356", s1: "#0a2a6e", s2: "#1d5be0" },
  everyday: { body: "#a9b4c6", deck: "#c3ccda", s1: "#1559e6", s2: "#7fb0ff" },
  student:  { body: "#4a5670", deck: "#5d6a86", s1: "#0b4fd6", s2: "#49c2ff" },
  gaming:   { body: "#161b26", deck: "#222a3a", s1: "#050b1f", s2: "#0b4fd6" },
  premium:  { body: "#cfd6e2", deck: "#e2e7ef", s1: "#0a1f44", s2: "#4f8bff" },
  apple:    { body: "#c9cfd9", deck: "#dde2ea", s1: "#0e2a66", s2: "#6aa7ff" }
};
let svgUid = 0;
function laptopSVG(p) {
  const L = p.brand === "apple" ? LOOKS.apple : LOOKS[p.use];
  const u = "g" + (++svgUid);
  const gaming = p.use === "gaming";
  return `<svg viewBox="0 0 320 200" role="img" aria-label="${esc(p.name)}">
    <defs>
      <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L.s1}"/><stop offset="1" stop-color="${L.s2}"/></linearGradient>
      <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.deck}"/><stop offset="1" stop-color="${L.body}"/></linearGradient>
    </defs>
    <rect x="42" y="8" width="236" height="154" rx="10" fill="${L.body}"/>
    <rect x="50" y="16" width="220" height="138" rx="4" fill="url(#${u}s)"/>
    <path d="M50 120c40-26 80 6 120-14s70-22 100-10v58H50z" fill="#fff" opacity=".10"/>
    <path d="M50 136c50-18 90 8 140-6s56-14 80-8v32H50z" fill="#fff" opacity=".12"/>
    ${gaming ? `<path d="M120 58l20-14 40 0 20 14-20 14h-40z" fill="none" stroke="#5ee1ff" stroke-width="2.5" opacity=".9"/><circle cx="160" cy="58" r="6" fill="#5ee1ff" opacity=".9"/>`
             : `<circle cx="226" cy="52" r="26" fill="#fff" opacity=".10"/><circle cx="104" cy="74" r="14" fill="#fff" opacity=".08"/>`}
    ${p.brand === "apple" ? `<rect x="150" y="16" width="20" height="6" rx="3" fill="${L.body}"/>` : `<circle cx="160" cy="12" r="1.6" fill="#0a0f1a" opacity=".6"/>`}
    <path d="M14 166h292l-8 18a8 8 0 0 1-7.3 4.7H29.3A8 8 0 0 1 22 184z" fill="url(#${u}b)"/>
    <rect x="138" y="166" width="44" height="5" rx="2.5" fill="#000" opacity=".14"/>
    ${gaming ? `<rect x="30" y="182" width="260" height="2" rx="1" fill="#2f7bff"/>` : ""}
  </svg>`;
}

const ACC_ICON = {
  monitor: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="52" height="34" rx="4"/><path d="M24 56h16M32 44v12"/></svg>`,
  webcam: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="26" r="16"/><circle cx="32" cy="26" r="6"/><path d="M22 52h20M32 42v10"/></svg>`,
  mouse: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="8" width="28" height="48" rx="14"/><path d="M32 8v16M18 24h28"/><rect x="30" y="14" width="4" height="7" rx="2" fill="currentColor" stroke="none"/></svg>`,
  keyboard: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="18" width="56" height="30" rx="5"/><path d="M12 27h2M20 27h2M28 27h2M36 27h2M44 27h2M52 27h0M12 34h2M20 34h2M28 34h2M36 34h2M44 34h6M18 41h28"/></svg>`,
  headset: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 38V32a22 22 0 0 1 44 0v6"/><rect x="6" y="36" width="12" height="18" rx="5"/><rect x="46" y="36" width="12" height="18" rx="5"/><path d="M52 54c0 4-6 6-14 6"/></svg>`,
  bag: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20a16 14 0 0 1 32 0v32a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z"/><path d="M26 10a6 6 0 0 1 12 0"/><rect x="22" y="36" width="20" height="14" rx="3"/><path d="M22 42h20"/></svg>`,
  storage: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="6" width="36" height="52" rx="6"/><circle cx="32" cy="26" r="9"/><circle cx="32" cy="26" r="2" fill="currentColor"/><path d="M22 46h20M22 51h12"/></svg>`,
  cctv: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22l34-10 6 18-34 10z"/><circle cx="34" cy="24" r="4"/><path d="M48 24l8-2M20 38l4 12H10M10 44v12"/></svg>`,
  power: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="18" width="30" height="34" rx="6"/><path d="M22 18V8M32 18V8"/><path d="M29 27l-5 9h7l-5 9"/><path d="M42 36h8a4 4 0 0 1 4 4v14"/></svg>`
};

const SPEC_ICON = {
  cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>`,
  ram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 11h2M11 11h2M16 11h2M5 17v3M19 17v3"/></svg>`,
  storage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h4"/><circle cx="17" cy="15" r="1" fill="currentColor"/></svg>`,
  display: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
  gpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="9" cy="12" r="3"/><path d="M15 10h3M15 14h3"/></svg>`,
  battery: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><rect x="5" y="10" width="8" height="4" rx=".5" fill="currentColor" stroke="none"/></svg>`
};

// ---------------------------------------------------------------- state
const state = { brand: "all", use: "all", ram: "all", price: "all", sort: "featured", q: "", acc: "all" };
let cart = loadCart();

// ---------------------------------------------------------------- laptops
function ramGB(p) { return parseInt(p.ram, 10) || 0; }
function matchesQuery(text) {
  if (!state.q) return true;
  const hay = text.toLowerCase();
  return state.q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w));
}
function filteredLaptops() {
  let list = LAPTOPS.filter(p => {
    if (state.brand !== "all" && p.brand !== state.brand) return false;
    if (state.use !== "all" && p.use !== state.use) return false;
    if (state.ram !== "all") {
      const r = ramGB(p), want = +state.ram;
      if (want === 24 ? r < 24 : r !== want) return false;
    }
    if (state.price !== "all") {
      const [lo, hi] = state.price.split("-").map(Number);
      if (p.price < lo || p.price > hi) return false;
    }
    return matchesQuery([p.name, brandName(p.brand), p.cpu, p.ram, p.storage, p.display, p.gpu, p.os, USE_LABEL[p.use], p.extras].join(" "));
  });
  const s = state.sort;
  if (s === "price-asc") list.sort((a, b) => a.price - b.price);
  if (s === "price-desc") list.sort((a, b) => b.price - a.price);
  if (s === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

const isRefurb = id => id.startsWith("rf-");
const findLaptop = id => LAPTOPS.find(x => x.id === id) || REFURB.find(x => x.id === id);
const REFURB_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15"/><path d="M4 20v-5h5"/></svg>`;

// short forms for the compact phone card
const shortCpu = c => c.replace(/\s*\([^)]*\)/g, "").replace(/^(Intel Core|Intel|AMD|Apple)\s+/, "").replace(/,\s*\d+ cores.*$/, "").replace(/,\s*(\d+th Gen)/, " · $1").trim();
const shortRam = r => r.replace(/\s*\([^)]*\)/g, "").replace(/\s*(LPDDR\w*|DDR\w*|unified memory)/i, "").trim() + " RAM";
function shortDisp(d) {
  const size = (d.match(/^[\d.]+"/) || [""])[0], rest = d.slice(size.length).trim();
  let res = rest.split(/[(,]/)[0].replace(/\b(IPS|touchscreen|touch|Flow)\b/g, "").replace(/\s+/g, " ").trim();
  if (!res) res = (rest.match(/\(([^)]*)\)/) || ["", ""])[1];
  const parts = [size, res];
  if (/OLED/.test(d) && !/OLED/.test(res)) parts.push("OLED");
  const hz = d.match(/(\d{3}) Hz/); if (hz) parts.push(hz[1] + " Hz");
  if (/(?<!non-)touch/i.test(d)) parts.push("touch");
  return parts.filter(Boolean).join(" ");
}
function laptopCard(p) {
  const save = p.was ? p.was - p.price : 0, rf = isRefurb(p.id);
  return `<article class="card">
    <div class="card__media card__media--photo" data-open="${p.id}">
      <div class="card__badges">${rf ? `<span class="pill pill--refurb">${REFURB_ICON}Refurbished</span>${JUST_IN.includes(p.id) ? `<span class="pill pill--new">Just in</span>` : `<span class="pill">${esc(p.grade)}</span>`}` : `<span class="pill pill--blue">${USE_LABEL[p.use]}</span>`}${save ? `<span class="pill pill--sale">Save ${fmt(save)}</span>` : (p.stock <= 3 ? `<span class="pill">Only ${p.stock} left</span>` : "")}</div>
      ${photoCount(p.id) ? img(p.id, 0, p.name, "ph ph--a") + img(p.id, 1, p.name + ", another view", "ph ph--b") + `<span class="photo-count">${CAMERA}${photoCount(p.id)} photos</span>` : laptopSVG(p)}
    </div>
    <div class="card__body">
      <div>
        <div class="card__brand">${esc(brandName(p.brand))}${rf ? " · Ex-UK" : ""}</div>
        <h4 class="card__title" data-open="${p.id}">${esc(p.name)}</h4>
      </div>
      <ul class="kspecs" aria-hidden="true">
        <li>${SPEC_ICON.cpu}<span>${esc(shortCpu(p.cpu))}</span></li>
        <li>${SPEC_ICON.ram}<span>${esc(shortRam(p.ram))} · ${esc(p.storage.replace(/NVMe\s*/, ""))}</span></li>
        <li>${SPEC_ICON.display}<span>${esc(shortDisp(p.display))}</span></li>
      </ul>
      <ul class="specs">
        <li>${SPEC_ICON.cpu}<b>Processor</b><span>${esc(p.cpu)}</span></li>
        <li>${SPEC_ICON.ram}<b>Memory</b><span>${esc(p.ram)}</span></li>
        <li>${SPEC_ICON.storage}<b>Storage</b><span>${esc(p.storage)}</span></li>
        <li>${SPEC_ICON.display}<b>Display</b><span>${esc(p.display)}</span></li>
        <li>${SPEC_ICON.gpu}<b>Graphics</b><span>${esc(p.gpu)}</span></li>
        <li>${SPEC_ICON.battery}<b>Battery</b><span>${esc(p.battery)}</span></li>
      </ul>
      <div class="card__foot">
        <div class="price">${p.was ? `<s>${fmt(p.was)}</s>` : ""}<strong>${fmt(p.price)}</strong><small>${esc(p.os)} · ${esc(p.warranty)} warranty</small></div>
      </div>
      <div class="card__actions">
        <button class="btn btn--outline btn--sm" data-open="${p.id}" style="flex:1">Full specs</button>
        <button class="btn btn--primary btn--sm" data-add="${p.id}" style="flex:1">Add to cart</button>
      </div>
    </div>
  </article>`;
}

function renderLaptops() {
  const list = filteredLaptops();
  $("#resultCount").textContent = `Showing ${list.length} of ${LAPTOPS.length} laptops`;
  const brands = state.brand === "all" ? BRANDS : BRANDS.filter(b => b.id === state.brand);
  const html = brands.map(b => {
    const items = list.filter(p => p.brand === b.id);
    if (!items.length) return "";
    const from = Math.min(...items.map(p => p.price));
    return `<section class="brand-group" id="brand-${b.id}">
      <div class="brand-group__head">
        <h3>${esc(b.name)} laptops <span class="pill">${items.length} ${items.length === 1 ? "model" : "models"}</span></h3>
        <p>${esc(b.tagline)} · from ${fmt(from)}</p>
      </div>
      <div class="grid">${items.map(laptopCard).join("")}</div>
      ${items.length > 6 ? `<button class="btn btn--ghost show-all" data-showall="${b.id}">Show all ${items.length} ${esc(b.name)} laptops</button>` : ""}
    </section>`;
  }).join("");
  requestAnimationFrame(() => observeReveal($("#laptopGroups")));
  $("#laptopGroups").innerHTML = html || `<div class="empty"><strong>No laptops match those filters</strong>Try a different budget or memory size, or <button class="btn btn--text" data-reset>reset all filters</button>.</div>`;
}

// ---------------------------------------------------------------- refurbished (ex-UK)
const rstate = { brand: "all", sort: "new" };
// newest arrivals first, then the client's stock list in its own order, then anything else
const stockRank = p => JUST_IN.includes(p.id) ? -1 : (STOCK_ORDER.indexOf(p.id) + 1 || 999);
function renderRefurb() {
  const brands = BRANDS.filter(b => REFURB.some(p => p.brand === b.id));
  const tabs = [{ id: "all", name: "All", n: REFURB.length }].concat(brands.map(b => ({ id: b.id, name: b.name, n: REFURB.filter(p => p.brand === b.id).length })));
  $("#refurbTabs").innerHTML = tabs.map(t =>
    `<button class="tab" role="tab" aria-selected="${rstate.brand === t.id}" data-rbrand="${t.id}">${esc(t.name)}<span class="n">${t.n}</span></button>`).join("");
  let list = REFURB.filter(p => (rstate.brand === "all" || p.brand === rstate.brand) &&
    matchesQuery(["refurbished ex-uk", p.name, brandName(p.brand), p.cpu, p.ram, p.storage, p.display, p.gpu, p.os, USE_LABEL[p.use], p.extras].join(" ")));
  if (rstate.sort === "new") list.sort((a, b) => stockRank(a) - stockRank(b));
  if (rstate.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (rstate.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  $("#refurbFrom").textContent = fmt(Math.min(...REFURB.map(p => p.price)));
  $("#refurbCount").textContent = REFURB.length;
  $("#refurbGroup").classList.remove("open");
  $("#refurbGroup").innerHTML = list.length
    ? `<div class="grid">${list.map(laptopCard).join("")}</div>${list.length > 6 ? `<button class="btn btn--ghost show-all" data-showall="refurb">Show all ${list.length} refurbished laptops</button>` : ""}`
    : `<div class="empty"><strong>No refurbished laptops match your search</strong>Try another word or clear the search box.</div>`;
  requestAnimationFrame(() => observeReveal($("#refurbGroup")));
}

function renderSpotlight() {
  const list = SPOTLIGHT.map(findLaptop).filter(Boolean);
  $("#justInGrid").innerHTML = list.map(laptopCard).join("");
  $("#justInFrom").textContent = fmt(Math.min(...STOCK_ORDER.map(id => findLaptop(id).price)));
  $("#justInCount").textContent = STOCK_ORDER.length;
}

function renderBrandTabs() {
  const tabs = [{ id: "all", name: "All brands", n: LAPTOPS.length }].concat(
    BRANDS.map(b => ({ id: b.id, name: b.name, n: LAPTOPS.filter(p => p.brand === b.id).length })));
  $("#brandTabs").innerHTML = tabs.map(t =>
    `<button class="tab" role="tab" aria-selected="${state.brand === t.id}" data-brand="${t.id}">${esc(t.name)}<span class="n">${t.n}</span></button>`).join("");
}

function renderBrandCards() {
  $("#brandCards").innerHTML = BRANDS.map(b => {
    const items = LAPTOPS.filter(p => p.brand === b.id);
    return `<button class="brand-card" data-brand-jump="${b.id}"><span class="brand-card__img">${img(items[0].id, 0, items[0].name)}</span><strong>${esc(b.name)}</strong><span>${items.length} models</span><em>From ${fmt(Math.min(...items.map(p => p.price)))}</em></button>`;
  }).join("");
}

// ---------------------------------------------------------------- shop by category (second screen)
const CAT_LAPTOPS = [
  { k: "gaming",   title: "Gaming",   text: "RTX graphics and high refresh screens", photo: "need-gaming",   big: true, use: "gaming" },
  { k: "business", title: "Business", text: "Secure, tough, all-day battery",        photo: "need-business", use: "business" },
  { k: "premium",  title: "Premium",  text: "OLED, thin and light",                  photo: "need-premium",  use: "premium" },
  { k: "student",  title: "Students", text: "Reliable on a budget",                  photo: "need-student",  use: "student" },
  { k: "everyday", title: "Everyday", text: "Browsing, streaming, schoolwork",       photo: "need-everyday", use: "everyday" },
  { k: "budget",   title: "Under KES 60,000", text: "Brand-new laptops that keep the budget happy", budget: "0-60000" },
  { k: "all",      title: "Every new laptop", text: "All eight brands in one place", all: true },
  { k: "refurb",   title: "Refurbished, ex-UK", text: "Tested ThinkPads, EliteBooks, Latitudes and MacBooks", wide: true, refurb: true }
];
const CAT_ACC_LAYOUT = { monitor: "wide mwide", bag: "wide mwide", storage: "wide" };
let catMode = "laptops";

function catTile(t, i) {
  const items = t.items, n = items.length, from = Math.min(...items.map(p => p.price));
  const fanItems = [...items].sort((a, b) => b.price - a.price).slice(0, 3);
  const cls = ["cat", `cat--${t.k}`, t.big && "cat--big", t.wide && "cat--wide", t.mwide && "cat--mwide"].filter(Boolean).join(" ");
  return `<button class="${cls}" ${t.attr} style="--d:${i * 60}ms">
    ${t.photo ? `<img class="cat__bg" src="img/lifestyle/${t.photo}.webp" alt="" loading="lazy" width="900" height="600">` : ""}
    <span class="cat__fan" aria-hidden="true">${fanItems.map((p, j) => `<img src="${photoSrc(p.id, 0)}" alt="" loading="lazy" style="--j:${j}">`).join("")}</span>
    <span class="cat__body">
      <span class="cat__icon" aria-hidden="true">${t.icon || ""}</span>
      <strong>${esc(t.title)}</strong>
      ${t.text ? `<span class="cat__text">${esc(t.text)}</span>` : ""}
      ${t.chips || ""}
      <span class="cat__meta"><span class="cat__n">${n} ${t.unit} · </span>from ${fmt(from)}</span>
    </span>
    <span class="cat__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
  </button>`;
}
function catTiles(mode) {
  if (mode === "laptops") return CAT_LAPTOPS.map(c => {
    const items = c.refurb ? REFURB : c.use ? LAPTOPS.filter(p => p.use === c.use) : c.budget ? LAPTOPS.filter(p => p.price < 60000) : LAPTOPS;
    const attr = c.refurb ? "data-refurb-jump" : c.use ? `data-need="${c.use}"` : c.budget ? `data-budget="${c.budget}"` : "data-all-laptops";
    const chips = c.refurb ? `<span class="cat__chips">${["ThinkPad", "EliteBook", "Latitude", "MacBook", "Chromebook"].map(b => `<i>${b}</i>`).join("")}</span>` : "";
    return { ...c, items, attr, chips, unit: "laptops", mwide: c.big || c.wide, icon: c.k === "budget" ? "KES" : c.refurb ? REFURB_ICON : "" };
  });
  return ACCESSORY_CATEGORIES.map(c => {
    const lay = CAT_ACC_LAYOUT[c.id] || "";
    return { k: c.id, title: c.name, photo: `acc-${c.id}`, items: ACCESSORIES.filter(a => a.cat === c.id), unit: "products",
      attr: `data-acc="${c.id}" data-acc-jump`, wide: lay.includes("wide"), mwide: lay.includes("mwide"), icon: ACC_ICON[c.id] || "" };
  }).concat([{ k: "cctv", title: "CCTV cameras & kits", photo: "acc-cctv", items: CCTV, unit: "products", attr: 'data-cctv="all" data-cctv-jump', mwide: true, icon: ACC_ICON.cctv }]);
}
function renderCats(animate) {
  const grid = $("#catGrid");
  const paint = () => {
    grid.className = `bento bento--${catMode}`;
    grid.innerHTML = catTiles(catMode).map(catTile).join("");
    if (animate) { grid.classList.add("swap-in"); setTimeout(() => grid.classList.remove("swap-in"), 1200); }
  };
  document.querySelectorAll("[data-cat-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.catTab === catMode));
  movePill();
  if (animate && !REDUCED) { grid.classList.add("swap-out"); setTimeout(paint, 220); } else paint();
}
function movePill() {
  const on = document.querySelector('[data-cat-tab][aria-selected="true"]'), pill = document.querySelector(".cat-switch__pill");
  if (!on || !pill) return;
  pill.style.width = `${on.offsetWidth}px`; pill.style.transform = `translateX(${on.offsetLeft - 4}px)`;
}

function renderAccCats() {
  $("#accCats").innerHTML = ACCESSORY_CATEGORIES.map(c => {
    const n = ACCESSORIES.filter(a => a.cat === c.id).length;
    return `<button class="acc-cat" data-acc="${c.id}" data-acc-jump>
      <img src="img/lifestyle/acc-${c.id}.webp" alt="" loading="lazy" width="900" height="600">
      <span><strong>${esc(c.name)}</strong><em>${n} products</em></span>
    </button>`;
  }).join("");
}

// ---------------------------------------------------------------- accessories
function renderAccTabs() {
  const tabs = [{ id: "all", name: "All accessories", n: ACCESSORIES.length }].concat(
    ACCESSORY_CATEGORIES.map(c => ({ id: c.id, name: c.name, n: ACCESSORIES.filter(a => a.cat === c.id).length })));
  $("#accTabs").innerHTML = tabs.map(t =>
    `<button class="tab" role="tab" aria-selected="${state.acc === t.id}" data-acc="${t.id}">${esc(t.name)}<span class="n">${t.n}</span></button>`).join("");
}
function renderAccessories() {
  requestAnimationFrame(() => observeReveal($("#accGrid")));
  const catName = id => ACCESSORY_CATEGORIES.find(c => c.id === id).name;
  const list = ACCESSORIES.filter(a => (state.acc === "all" || a.cat === state.acc) && matchesQuery([a.name, catName(a.cat), a.specs.join(" ")].join(" ")));
  $("#accGrid").innerHTML = list.length ? list.map(a => `<article class="acc">
      <div class="acc__media card__media--photo" data-acc-open="${a.id}">${photoCount(a.id) ? img(a.id, 0, a.name, "ph ph--a") + img(a.id, 1, a.name + ", another view", "ph ph--b") + `<span class="photo-count">${CAMERA}${photoCount(a.id)}</span>` : ACC_ICON[a.cat]}</div>
      <div><div class="acc__cat">${esc(catName(a.cat))}</div><h3 class="acc__title" data-acc-open="${a.id}">${esc(a.name)}</h3></div>
      <ul>${a.specs.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <div class="acc__foot"><strong>${fmt(a.price)}</strong><button class="btn btn--primary btn--sm" data-add="${a.id}">Add to cart</button></div>
    </article>`).join("")
    : `<div class="empty" style="grid-column:1/-1"><strong>No accessories match your search</strong>Try another word or pick a different category.</div>`;
}

// ---------------------------------------------------------------- CCTV shop
let cctvKind = "all";
const cctvKindName = id => (CCTV_KINDS.find(k => k.id === id) || {}).name || "CCTV";
function renderCctv() {
  const tabs = [{ id: "all", name: "All CCTV", n: CCTV.length }].concat(CCTV_KINDS.map(k => ({ id: k.id, name: k.name, n: CCTV.filter(c => c.kind === k.id).length })));
  $("#cctvTabs").innerHTML = tabs.map(t =>
    `<button class="tab" role="tab" aria-selected="${cctvKind === t.id}" data-cctv="${t.id}">${esc(t.name)}<span class="n">${t.n}</span></button>`).join("");
  const list = CCTV.filter(c => (cctvKind === "all" || c.kind === cctvKind) && matchesQuery([c.name, "cctv camera security", cctvKindName(c.kind), c.specs.join(" ")].join(" ")));
  requestAnimationFrame(() => observeReveal($("#cctvGrid")));
  $("#cctvGrid").innerHTML = list.length ? list.map(a => `<article class="acc">
      <div class="acc__media card__media--photo" data-acc-open="${a.id}">${img(a.id, 0, a.name, "ph ph--a") + img(a.id, 1, a.name + ", another view", "ph ph--b") + `<span class="photo-count">${CAMERA}${photoCount(a.id)}</span>`}</div>
      <div><div class="acc__cat">${esc(cctvKindName(a.kind))}</div><h3 class="acc__title" data-acc-open="${a.id}">${esc(a.name)}</h3></div>
      <ul>${a.specs.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <div class="acc__foot"><strong>${fmt(a.price)}</strong><button class="btn btn--primary btn--sm" data-add="${a.id}">Add to cart</button></div>
    </article>`).join("")
    : `<div class="empty" style="grid-column:1/-1"><strong>No CCTV products match your search</strong>Try another word or pick a different group.</div>`;
}

// ---------------------------------------------------------------- detail modal
function gallery(id, name) {
  const n = photoCount(id);
  if (!n) return "";
  return `<div class="gallery" data-gallery="${id}" data-i="0">
      <div class="gallery__main">
        <img src="${photoSrc(id, 0)}" alt="${esc(name)}, photo 1 of ${n}" width="1000" height="750" id="galleryMain">
        <button class="gallery__nav gallery__nav--prev" data-gnav="-1" aria-label="Previous photo">‹</button>
        <button class="gallery__nav gallery__nav--next" data-gnav="1" aria-label="Next photo">›</button>
        <span class="gallery__count" id="galleryCount">1 / ${n}</span>
      </div>
      <div class="gallery__thumbs">${Array.from({ length: n }, (_, i) =>
        `<button class="gallery__thumb" data-gto="${i}" aria-label="Show photo ${i + 1}" aria-current="${i === 0}"><img src="${photoSrc(id, i)}" alt="" loading="lazy" width="1000" height="750"></button>`).join("")}</div>
    </div>`;
}
function showPhoto(i) {
  const g = document.querySelector("#modal .gallery");
  if (!g) return;
  const id = g.dataset.gallery, n = photoCount(id);
  i = (i + n) % n;
  g.dataset.i = i;
  const m = $("#galleryMain");
  m.src = photoSrc(id, i);
  m.alt = m.alt.replace(/photo \d+ of/, `photo ${i + 1} of`);
  $("#galleryCount").textContent = `${i + 1} / ${n}`;
  g.querySelectorAll(".gallery__thumb").forEach((t, k) => t.setAttribute("aria-current", k === i));
}
function showModal(html) {
  $("#modalBody").innerHTML = html;
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
  $("#modal .modal__panel").scrollTop = 0;
  $("#modal .modal__close").focus();
}
const PERKS = w => `<ul class="detail__perks">
        <li>Brand new, sealed in box</li>
        <li>${esc(w)} warranty</li>
        <li>Free delivery within Nairobi</li>
        <li>Free setup and data transfer</li>
      </ul>`;

const REFURB_PERKS = w => `<ul class="detail__perks">
        <li>Ex-UK, refurbished, Grade A</li>
        <li>Tested, cleaned and freshly installed</li>
        <li>${esc(w)} warranty</li>
        <li>Free delivery within Nairobi</li>
      </ul>`;

function openDetail(id) {
  const p = findLaptop(id);
  if (!p) return;
  const rf = isRefurb(id);
  const rows = [
    ...(rf ? [["Condition", `Refurbished (ex-UK), ${p.grade}`]] : []),
    ["Processor", p.cpu], ["Memory (RAM)", p.ram], ["Storage", p.storage], ["Display", p.display],
    ["Graphics", p.gpu], ["Battery life", p.battery], ["Operating system", p.os], ["Weight", p.weight],
    ["Ports", p.ports], ["Features", p.extras], ["Warranty", p.warranty],
    ["Availability", p.stock <= 3 ? `In stock, only ${p.stock} left` : "In stock"]
  ];
  showModal(`
    <div class="detail__media">
      ${gallery(p.id, p.name) || laptopSVG(p)}
      ${rf ? REFURB_PERKS(p.warranty) : PERKS(p.warranty)}
    </div>
    <div class="detail__info">
      ${rf ? `<span class="pill pill--refurb">${REFURB_ICON}Refurbished · ${esc(p.grade)}</span>` : `<span class="pill pill--blue">${USE_LABEL[p.use]}</span>`}
      <div class="card__brand" style="margin-top:14px">${esc(brandName(p.brand))}</div>
      <h2 id="modalTitle">${esc(p.name)}</h2>
      <div class="detail__price"><strong>${fmt(p.price)}</strong>${p.was ? `<s>${fmt(p.was)}</s>` : ""}</div>
      <table class="spec-table"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table>
      <div class="detail__actions">
        <button class="btn btn--primary" data-add="${p.id}">Add to cart</button>
        <a class="btn btn--outline" target="_blank" rel="noopener" href="${waLink(`Hello Widelink Computers, is the ${p.name}${rf ? " (refurbished)" : ""} (${fmt(p.price)}) available?`)}">Ask on WhatsApp</a>
      </div>
      ${rf ? `<p class="detail__note">${esc(REFURB_NOTE)} Battery life on a refurbished laptop depends on the battery's health: ask us for the reading on the unit you want.</p>` : ""}
    </div>`);
}

function openAccDetail(id) {
  const a = ACCESSORIES.find(x => x.id === id) || CCTV.find(x => x.id === id);
  if (!a) return;
  const cat = a.kind ? `CCTV · ${cctvKindName(a.kind)}` : ACCESSORY_CATEGORIES.find(c => c.id === a.cat).name;
  showModal(`
    <div class="detail__media">${gallery(a.id, a.name)}</div>
    <div class="detail__info">
      <span class="pill pill--blue">${esc(cat)}</span>
      <h2 id="modalTitle" style="margin-top:14px">${esc(a.name)}</h2>
      <div class="detail__price"><strong>${fmt(a.price)}</strong></div>
      <table class="spec-table"><tbody>${a.specs.map((s, i) => `<tr><th scope="row">${i === 0 ? "Key features" : ""}</th><td>${esc(s)}</td></tr>`).join("")}
        <tr><th scope="row">Condition</th><td>Brand new, sealed</td></tr>
        <tr><th scope="row">Warranty</th><td>Manufacturer's warranty</td></tr></tbody></table>
      <div class="detail__actions">
        <button class="btn btn--primary" data-add="${a.id}">Add to cart</button>
        <a class="btn btn--outline" target="_blank" rel="noopener" href="${waLink(`Hello Widelink Computers, is the ${a.name} (${fmt(a.price)}) available?`)}">Ask on WhatsApp</a>
      </div>
    </div>`);
}
function closeDetail() { $("#modal").hidden = true; document.body.style.overflow = ""; }

// ---------------------------------------------------------------- cart
function loadCart() { try { return JSON.parse(localStorage.getItem("bentech-cart")) || []; } catch { return []; } }
function saveCart() { localStorage.setItem("bentech-cart", JSON.stringify(cart)); renderCart(); }
function findItem(id) {
  const l = LAPTOPS.find(p => p.id === id);
  if (l) return { ...l, kind: "laptop" };
  const r = REFURB.find(p => p.id === id);
  if (r) return { ...r, kind: "laptop", name: `${r.name} (Refurbished)` };
  const a = ACCESSORIES.find(p => p.id === id) || CCTV.find(p => p.id === id);
  return a ? { ...a, kind: "acc" } : null;
}
function addToCart(id) {
  const item = findItem(id);
  if (!item) return;
  const line = cart.find(l => l.id === id);
  if (line) line.qty++; else cart.push({ id, qty: 1 });
  saveCart();
  toast(`${item.name} added to cart`);
}
function changeQty(id, d) {
  const line = cart.find(l => l.id === id);
  if (!line) return;
  line.qty += d;
  if (line.qty <= 0) cart = cart.filter(l => l.id !== id);
  saveCart();
}
function renderCart() {
  cart = cart.filter(l => findItem(l.id));
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const total = cart.reduce((n, l) => n + findItem(l.id).price * l.qty, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = fmt(total);
  $("#checkout").disabled = !count;
  $("#cartItems").innerHTML = count ? cart.map(l => {
    const it = findItem(l.id);
    return `<div class="line">
      <div class="line__thumb">${photoCount(it.id) ? `<img src="${photoSrc(it.id, 0)}" alt="" width="1000" height="750">` : (it.kind === "laptop" ? laptopSVG(it) : ACC_ICON[it.cat])}</div>
      <div><div class="line__name">${esc(it.name)}</div><div class="line__price">${fmt(it.price)} each</div>
        <div class="qty"><button data-qty="-1" data-id="${it.id}" aria-label="Decrease quantity">−</button><span>${l.qty}</span><button data-qty="1" data-id="${it.id}" aria-label="Increase quantity">+</button></div></div>
      <button class="line__remove" data-remove="${it.id}">Remove</button>
    </div>`;
  }).join("") : `<div class="cart-empty">Your cart is empty.<br><a class="btn btn--text" href="#laptops" data-close-cart>Browse laptops</a></div>`;
}
function openCart() { $("#drawer").hidden = false; document.body.style.overflow = "hidden"; }
function closeCart() { $("#drawer").hidden = true; document.body.style.overflow = ""; }
function waLink(text) { return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; }
function checkout() {
  if (!cart.length) return;
  const lines = cart.map(l => { const it = findItem(l.id); return `• ${l.qty} × ${it.name} — ${fmt(it.price * l.qty)}`; });
  const total = cart.reduce((n, l) => n + findItem(l.id).price * l.qty, 0);
  window.open(waLink(`Hello Widelink Computers, I would like to order:\n${lines.join("\n")}\n\nTotal: ${fmt(total)}`), "_blank", "noopener");
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

// ---------------------------------------------------------------- wiring
function resetFilters() {
  Object.assign(state, { brand: "all", use: "all", ram: "all", price: "all", sort: "featured", q: "" });
  $("#useFilter").value = "all"; $("#ramFilter").value = "all"; $("#priceFilter").value = "all"; $("#sortSelect").value = "featured"; $("#search").value = "";
  renderBrandTabs(); renderLaptops(); renderRefurb(); renderAccessories(); renderCctv();
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-rbrand],[data-refurb-jump],[data-cat-tab],[data-budget],[data-all-laptops],[data-showall],[data-deals],[data-gnav],[data-gto],[data-need],[data-acc-open],[data-open],[data-add],[data-brand],[data-brand-jump],[data-acc],[data-cctv],[data-close],[data-close-cart],[data-qty],[data-remove],[data-reset]");
  if (!t) return;
  if (t.dataset.catTab) { if (t.dataset.catTab !== catMode) { catMode = t.dataset.catTab; renderCats(true); } return; }
  if (t.dataset.budget) {
    resetFilters(); state.price = t.dataset.budget; $("#priceFilter").value = state.price; renderLaptops();
    goTo("laptops");
    return;
  }
  if ("allLaptops" in t.dataset) { resetFilters(); goTo("laptops"); return; }
  if (t.dataset.rbrand) { rstate.brand = t.dataset.rbrand; renderRefurb(); return; }
  if ("refurbJump" in t.dataset) { rstate.brand = "all"; renderRefurb(); goTo("refurbished"); return; }
  if (t.dataset.showall === "refurb") { const g = $("#refurbGroup"); g.classList.add("open"); observeReveal(g); return; }
  if (t.dataset.showall) { const g = $(`#brand-${t.dataset.showall}`); g.classList.add("open"); observeReveal(g); return; }
  if (t.dataset.deals) { scrollDeals(+t.dataset.deals); return; }
  if (t.dataset.gnav) { showPhoto(+$("#modal .gallery").dataset.i + +t.dataset.gnav); return; }
  if (t.dataset.gto) { showPhoto(+t.dataset.gto); return; }
  if (t.dataset.add) { addToCart(t.dataset.add); flyToCart(t, t.dataset.add); return; }
  if (t.dataset.accOpen) { openAccDetail(t.dataset.accOpen); return; }
  if (t.dataset.need) {
    resetFilters(); state.use = t.dataset.need; $("#useFilter").value = state.use;
    renderLaptops();
    goTo("laptops");
    return;
  }
  if (t.dataset.open) { openDetail(t.dataset.open); return; }
  if (t.dataset.brand) { state.brand = t.dataset.brand; renderBrandTabs(); renderLaptops(); return; }
  if (t.dataset.brandJump) {
    state.brand = t.dataset.brandJump; renderBrandTabs(); renderLaptops();
    goTo("laptops");
    return;
  }
  if (t.dataset.acc) {
    state.acc = t.dataset.acc; renderAccTabs(); renderAccessories();
    if ("accJump" in t.dataset) goTo("accTabs");
    return;
  }
  if (t.dataset.cctv) {
    cctvKind = t.dataset.cctv; renderCctv();
    if ("cctvJump" in t.dataset) goTo("cctvShop");
    return;
  }
  if (t.dataset.qty) { changeQty(t.dataset.id, +t.dataset.qty); return; }
  if (t.dataset.remove) { changeQty(t.dataset.remove, -Infinity); return; }
  if ("reset" in t.dataset) { resetFilters(); return; }
  if ("close" in t.dataset) { closeDetail(); return; }
  if ("closeCart" in t.dataset) { closeCart(); }
});

[["#useFilter", "use"], ["#ramFilter", "ram"], ["#priceFilter", "price"], ["#sortSelect", "sort"]].forEach(([sel, key]) =>
  $(sel).addEventListener("change", e => { state[key] = e.target.value; renderLaptops(); }));

$("#refurbSort").addEventListener("change", e => { rstate.sort = e.target.value; renderRefurb(); });

let searchTimer;
// Shorter search hint where the full one would be cut off
{
  const sInput = $("#search"), full = sInput.placeholder, mq = matchMedia("(max-width: 420px), (min-width: 761px) and (max-width: 1440px)");
  const fit = () => { sInput.placeholder = mq.matches ? "Search i7, RTX, MacBook…" : full; };
  fit(); mq.addEventListener("change", fit);
}
$("#search").addEventListener("input", e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { state.q = e.target.value.trim(); renderLaptops(); renderRefurb(); renderAccessories(); renderCctv(); if (state.q) searchView(); }, 180);
});
$("#search").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    state.q = e.target.value.trim(); renderLaptops(); renderRefurb(); renderAccessories(); renderCctv();
    const target = filteredLaptops().length ? "#laptops" : document.querySelector("#refurbGroup .card") ? "#refurbished" : document.querySelector("#accGrid .acc") ? "#accessories" : document.querySelector("#cctvGrid .acc") ? "#cctvShop" : "#laptops";
    goTo(target.slice(1));
  }
});
$("#resetFilters").addEventListener("click", resetFilters);
$("#cartOpen").addEventListener("click", openCart);
$("#checkout").addEventListener("click", checkout);
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeDetail(); closeCart(); }
  if (!$("#modal").hidden && $("#modal .gallery") && (e.key === "ArrowLeft" || e.key === "ArrowRight"))
    showPhoto(+$("#modal .gallery").dataset.i + (e.key === "ArrowRight" ? 1 : -1));
});
// swipe through gallery photos on touch screens
let touchX = null;
document.addEventListener("touchstart", e => { touchX = e.target.closest(".gallery__main") ? e.touches[0].clientX : null; }, { passive: true });
document.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) showPhoto(+$("#modal .gallery").dataset.i + (dx < 0 ? 1 : -1));
  touchX = null;
});

$("#enquiryForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  window.open(waLink(`Hello Widelink Computers, my name is ${f.get("name")} (${f.get("phone")}).\n\n${f.get("message")}`), "_blank", "noopener");
});


// ---------------------------------------------------------------- deals, gaming, ticker
function dealCard(p) {
  const save = p.was - p.price, pct = Math.round(save / p.was * 100);
  const isLaptop = !!p.brand;
  return `<article class="deal" data-tilt>
    <span class="deal__pct">-${pct}%</span>
    <div class="deal__img" ${isLaptop ? `data-open="${p.id}"` : `data-acc-open="${p.id}"`}>${img(p.id, 0, p.name)}</div>
    <div class="deal__body">
      <div class="card__brand">${esc(isLaptop ? brandName(p.brand) : "Accessory")}</div>
      <h3 ${isLaptop ? `data-open="${p.id}"` : `data-acc-open="${p.id}"`}>${esc(p.name)}</h3>
      ${isLaptop ? `<p class="deal__spec">${esc(p.cpu.split(" (")[0])} · ${esc(p.ram.split(" ")[0])} GB · ${esc(p.storage.replace(" NVMe SSD", " SSD"))}</p>` : ""}
      <div class="deal__price"><strong>${fmt(p.price)}</strong><s>${fmt(p.was)}</s></div>
      <button class="btn btn--primary btn--sm btn--block" data-add="${p.id}">Add to cart</button>
    </div>
  </article>`;
}
function renderDeals() {
  const deals = LAPTOPS.filter(p => p.was).concat(ACCESSORIES.filter(a => a.was));
  $("#dealsTrack").innerHTML = deals.map(dealCard).join("");
}
function scrollDeals(dir) {
  const t = $("#dealsTrack"), card = t.querySelector(".deal");
  if (!card) return;
  const step = (card.offsetWidth + 20) * (window.innerWidth < 760 ? 1 : 2);
  const atEnd = t.scrollLeft + t.clientWidth >= t.scrollWidth - 8;
  if (dir > 0 && atEnd) t.scrollTo({ left: 0, behavior: "smooth" });
  else t.scrollBy({ left: dir * step, behavior: "smooth" });
}
function renderGaming() {
  const ids = ["asus-rog-zephyrus-g14", "dell-alienware-m16-r2", "hp-omen-16", "lenovo-legion-5i"];
  $("#gamingGrid").innerHTML = ids.map(id => LAPTOPS.find(p => p.id === id)).filter(Boolean).map(p => `
    <article class="gcard" data-tilt data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}, ${fmt(p.price)}">
      <div class="gcard__img">${img(p.id, 0, p.name)}</div>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.gpu.replace("NVIDIA GeForce ", ""))} · ${esc(p.display.split(",").slice(-1)[0].trim())}</p>
      <strong>${fmt(p.price)}</strong>
    </article>`).join("");
}
function renderMarquee() {
  const names = BRANDS.map(b => b.name).concat(["Logitech", "Samsung", "JBL", "Sony", "HyperX", "Razer", "SanDisk", "Kingston", "Seagate", "LG"]);
  const row = names.map(n => `<span>${esc(n)}</span><i aria-hidden="true">✦</i>`).join("");
  $("#marquee").innerHTML = row + row;   // doubled so the loop is seamless
}

// ---------------------------------------------------------------- motion
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealer = "IntersectionObserver" in window && !REDUCED ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); revealer.unobserve(en.target); } });
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
function observeReveal(root = document) {
  const els = root.querySelectorAll("[data-reveal]:not(.in), [data-stagger] > *:not(.in), .card:not(.in), .acc:not(.in), .deal:not(.in), .gcard:not(.in), .need:not(.in), .brand-card:not(.in), .acc-cat:not(.in)");
  els.forEach((el, i) => {
    if (!revealer) { el.classList.add("in"); return; }
    el.classList.add("rv");
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty("--d", `${Math.min(sib % 6, 5) * 70}ms`);
    revealer.observe(el);
  });
}

function countUp(el, to) {
  if (REDUCED) { el.textContent = to; return; }
  const start = performance.now(), dur = 1400;
  const tick = now => {
    const t = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(to * e);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function startRotator() {
  const words = document.querySelectorAll(".rotator__word");
  if (REDUCED || words.length < 2) return;
  let i = 0;
  setInterval(() => {
    words[i].classList.remove("is-on"); words[i].classList.add("is-off");
    const prev = words[i];
    setTimeout(() => prev.classList.remove("is-off"), 600);
    i = (i + 1) % words.length;
    words[i].classList.add("is-on");
  }, 2600);
}

// Hero particle field: drifting dots joined by faint lines, paused when off screen.
function startHeroFx() {
  const c = $("#heroFx");
  if (!c || REDUCED) return;
  const ctx = c.getContext("2d");
  let w, h, dpr, pts = [], running = true, mouse = { x: -9999, y: -9999 };
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.offsetWidth; h = c.offsetHeight;
    c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, w * h / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 }));
  };
  resize(); window.addEventListener("resize", resize);
  c.parentElement.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  c.parentElement.addEventListener("pointerleave", () => { mouse = { x: -9999, y: -9999 }; });
  new IntersectionObserver(([en]) => { running = en.isIntersecting; if (running) requestAnimationFrame(frame); }).observe(c);
  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, dm = dx * dx + dy * dy;
      if (dm < 14000) { p.x += dx * .012; p.y += dy * .012; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < 12000) { ctx.strokeStyle = `rgba(140,185,255,${.22 * (1 - d / 12000)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = "rgba(190,215,255,.75)"; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// 3D tilt + light sweep on cards that follow the pointer (mouse only).
function startTilt() {
  if (REDUCED || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let active = null;
  document.addEventListener("pointermove", e => {
    const el = e.target.closest("[data-tilt], .card, .acc, .cat, .brand-card");
    if (active && active !== el) { active.style.transform = ""; active.style.removeProperty("--mx"); active = null; }
    if (!el) return;
    active = el;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const max = el.classList.contains("cat") ? 5 : 4;
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${x * 100}%`); el.style.setProperty("--my", `${y * 100}%`);
  });
  // hero cards drift gently with the pointer
  const hero = document.querySelector(".hero");
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    document.querySelectorAll(".hero-card").forEach((c, i) => { const k = [10, 22, 16][i] || 12; c.style.transform = `translate(${x * k}px, ${y * k}px)`; });
  });
}

// The product photo flies from the button to the cart.
function flyToCart(fromEl, id) {
  const cartBtn = $("#cartOpen");
  if (REDUCED || !fromEl || !photoCount(id)) { bumpCart(); return; }
  const src = fromEl.closest(".card, .acc, .deal, .modal__panel, .gcard")?.querySelector("img");
  const from = (src || fromEl).getBoundingClientRect(), to = cartBtn.getBoundingClientRect();
  const fly = document.createElement("img");
  fly.src = photoSrc(id, 0); fly.className = "fly"; fly.alt = "";
  const size = Math.min(from.width, 160);
  Object.assign(fly.style, { left: `${from.left + from.width / 2 - size / 2}px`, top: `${from.top + from.height / 2 - size * .375}px`, width: `${size}px` });
  document.body.appendChild(fly);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  fly.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy * .5 - 80}px) scale(.6)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: .4 }
  ], { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => { fly.remove(); bumpCart(); };
}
function bumpCart() {
  const b = $("#cartOpen");
  b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}

function startScrollFx() {
  const bar = $("#progress"), top = $("#toTop"), banner = document.querySelector(".setup-banner"), gaming = document.querySelector(".gaming");
  let ticking = false;
  const update = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    top.classList.toggle("show", scrollY > innerHeight * 1.2);
    if (!REDUCED) {
      for (const el of [banner, gaming]) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) el.style.setProperty("--py", `${((r.top + r.height / 2) - innerHeight / 2) * -0.15}px`);
      }
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }));
  update();
}

// keep anchor jumps clear of the pinned header, whatever its height on this screen
function syncMastHeight() { document.documentElement.style.setProperty("--mast-h", `${$("#masthead").offsetHeight + 12}px`); }
addEventListener("resize", () => { syncMastHeight(); movePill(); }); syncMastHeight();

// ---------------------------------------------------------------- init
function fillContacts() {
  document.querySelectorAll('[data-contact="tel"]').forEach(a => { a.textContent = CONFIG.phone; a.href = "tel:+" + CONFIG.whatsapp; });
  document.querySelectorAll('[data-contact="wa"], [data-contact="wa-float"]').forEach(a => { if (!a.textContent.trim() && !a.querySelector("svg")) a.textContent = "Chat with us"; a.href = waLink("Hello Widelink Computers"); });
  document.querySelectorAll('[data-contact="email"]').forEach(a => { a.textContent = CONFIG.email; a.href = "mailto:" + CONFIG.email; });
  document.querySelectorAll('[data-contact="address"]').forEach(a => { a.textContent = CONFIG.address; if (a.tagName === "A") a.href = CONFIG.map; });
  document.querySelectorAll('[data-contact="address-short"]').forEach(a => { a.textContent = CONFIG.addressShort; if (a.tagName === "A") a.href = CONFIG.map; });
  document.querySelectorAll('[data-contact="hours"]').forEach(s => s.textContent = CONFIG.hours);
  document.querySelectorAll("[data-sec]").forEach(a => { a.href = waLink(`Hello Widelink Computers, I would like ${a.dataset.sec} installation (KES 28,000). My location is: `); });
}
function renderHero() {
  const main = findLaptop("rf-hp-elitebook-830-g8");
  const side = [findLaptop("rf-apple-macbook-pro-16-2019"), findLaptop("rf-hp-elitebook-x360-1030-g4")];
  $("#heroArt").innerHTML = `
    <button class="hero-card hero-card--main" data-open="${main.id}">
      <span class="hero-card__head"><span class="hero-card__tag">Just in</span><strong>${esc(main.name)}</strong><span>${fmt(main.price)}</span></span>
      <img src="${photoSrc(main.id, 0)}" alt="${esc(main.name)}" width="1000" height="750" fetchpriority="high">
    </button>
    ${side.map((p, i) => `<button class="hero-card hero-card--float hero-card--f${i}" data-open="${p.id}">
      <img src="${photoSrc(p.id, 0)}" alt="${esc(p.name)}" width="1000" height="750">
      <span class="hero-card__meta"><strong>${esc(p.name)}</strong><span>${fmt(p.price)}</span></span>
    </button>`).join("")}`;
}

// ---------------------------------------------------------------- tabs: one section group on screen at a time
const VIEWS = [...document.querySelectorAll(".view")].map(v => v.dataset.view);
let curView = "home";
const viewOf = el => (el && el.closest(".view") ? el.closest(".view").dataset.view : "home");
function moveInk() {
  const t = document.querySelector(`.vtab[data-view-tab="${curView}"]`), ink = document.querySelector(".vtabs__ink");
  if (!t || !ink) return;
  ink.style.width = t.offsetWidth + "px"; ink.style.transform = `translateX(${t.offsetLeft}px)`;
  // keep the active tab in sight on a narrow screen
  const bar = $("#vtabs"); if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2, behavior: REDUCED ? "auto" : "smooth" });
}
function showView(name, { scroll = true, push = true } = {}) {
  if (!VIEWS.includes(name)) name = "home";
  const changed = name !== curView;
  curView = name;
  document.querySelectorAll(".view").forEach(v => {
    const on = v.dataset.view === name;
    if (on && v.hidden) { v.hidden = false; v.classList.remove("view--in"); void v.offsetWidth; v.classList.add("view--in"); }
    if (!on) v.hidden = true;
  });
  document.querySelectorAll(".vtab").forEach(t => t.setAttribute("aria-selected", t.dataset.viewTab === name));
  moveInk();
  if (push && changed) history.pushState({ view: name }, "", name === "home" ? location.pathname : "#" + name);
  if (scroll) scrollTo({ top: 0, behavior: "instant" });
  if (changed) { requestAnimationFrame(() => observeReveal($("#view-" + name))); syncMastHeight(); }
}
// open the tab that holds an element, then bring the element into view
function goTo(id) {
  const el = document.getElementById(id); if (!el) return;
  const v = viewOf(el), first = $("#view-" + v).firstElementChild;
  showView(v, { scroll: false });
  if (el === first) scrollTo({ top: 0, behavior: "instant" });
  else requestAnimationFrame(() => el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }));
}
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
  const id = a.getAttribute("href").slice(1);
  if (id === "top") { e.preventDefault(); showView("home"); return; }
  if (VIEWS.includes(id)) { e.preventDefault(); showView(id); return; }
  if (id && document.getElementById(id) && document.getElementById(id).closest(".view")) { e.preventDefault(); goTo(id); }
});
addEventListener("popstate", () => {
  const h = location.hash.slice(1);
  if (VIEWS.includes(h)) return showView(h, { push: false });
  if (deepLink(location.hash)) return;
  const el = h && document.getElementById(h);
  if (el) { showView(viewOf(el), { push: false, scroll: false }); el.scrollIntoView({ block: "start" }); } else showView("home", { push: false });
});
addEventListener("resize", () => requestAnimationFrame(moveInk));
// counts on the tabs
function tabCounts() {
  const n = { laptops: LAPTOPS.length, refurbished: REFURB.length, accessories: ACCESSORIES.length, security: CCTV.length };
  document.querySelectorAll("[data-vcount]").forEach(b => { const v = n[b.dataset.vcount]; b.textContent = v || ""; b.hidden = !v; });
}
// typing a search jumps to the tab that has matches, unless the current one already has some
function searchView() {
  const has = { laptops: !!document.querySelector("#laptopGroups .card"), refurbished: !!document.querySelector("#refurbGroup .card"),
    accessories: !!document.querySelector("#accGrid .acc"), security: !!document.querySelector("#cctvGrid .acc") };
  if (has[curView]) return;
  const v = ["laptops", "refurbished", "accessories", "security"].find(k => has[k]);
  if (v) showView(v);
}
function init() {
  fillContacts();
  countUp($("#statLaptops"), LAPTOPS.length + REFURB.length);
  countUp($("#statBrands"), BRANDS.length);
  countUp($("#statAcc"), REFURB.length);
  $("#year").textContent = new Date().getFullYear();
  renderHero();
  $("#footerBrands").innerHTML = BRANDS.map(b => `<li><a href="#laptops" data-brand-jump="${b.id}">${esc(b.name)}</a></li>`).join("") + `<li><a href="#refurbished">Refurbished (ex-UK)</a></li>`;
  $("#footerAcc").innerHTML = ACCESSORY_CATEGORIES.map(c => `<li><a href="#accessories" data-acc="${c.id}">${esc(c.name)}</a></li>`).join("");
  renderSpotlight(); renderBrandCards(); renderCats(); $("#catCountL").textContent = LAPTOPS.length; $("#catCountA").textContent = ACCESSORIES.length; renderAccCats(); renderMarquee(); renderDeals(); renderGaming(); renderBrandTabs(); renderLaptops(); renderRefurb(); renderAccTabs(); renderAccessories(); renderCctv(); renderCart();
}
init();
tabCounts();
{ const h = location.hash.slice(1); if (VIEWS.includes(h)) showView(h, { push: false }); else if (h && document.getElementById(h)) { showView(viewOf(document.getElementById(h)), { push: false, scroll: false }); } else moveInk(); }
// deep links from the 3D landing page: #acc-mouse opens that accessory tab, #use-gaming filters laptops
function deepLink(hash) {
  const h = decodeURIComponent(hash.slice(1));
  let m, el = null;
  if ((m = h.match(/^acc-([a-z]+)$/)) && ACCESSORY_CATEGORIES.some(c => c.id === m[1])) {
    state.acc = m[1]; renderAccTabs(); renderAccessories(); el = document.getElementById("accTabs");
  } else if (/^brand-[a-z]+$/.test(h) && document.getElementById(h)) {
    el = document.getElementById(h);
  } else if ((m = h.match(/^use-([a-z]+)$/)) && LAPTOPS.some(l => l.use === m[1])) {
    state.use = m[1]; $("#useFilter").value = m[1]; renderLaptops(); el = document.getElementById("laptops");
  }
  if (!el) return false;
  // jump now, then again once images have loaded and moved things, unless the visitor already scrolled
  let touched = false;
  ["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, () => touched = true, { once: true, passive: true }));
  showView(viewOf(el), { scroll: false, push: false });
  const go = () => { if (!touched) el.scrollIntoView({ block: "start", behavior: "instant" }); };
  requestAnimationFrame(go);
  const later = () => { go(); setTimeout(go, 500); };
  if (document.readyState === "complete") setTimeout(later, 100); else addEventListener("load", later, { once: true });
  return true;
}
deepLink(location.hash);
observeReveal(); startRotator(); startHeroFx(); startTilt(); startScrollFx();
// gaming cards open on Enter too
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches(".gcard")) openDetail(e.target.dataset.open); });
// slide the deals on their own until someone touches them
if (!REDUCED) { let paused = false; const tr = $("#dealsTrack"); ['pointerenter','touchstart','focusin'].forEach(ev => tr.addEventListener(ev, () => paused = true, { passive: true })); tr.addEventListener('pointerleave', () => paused = false); setInterval(() => { if (!paused && !document.hidden) scrollDeals(1); }, 4500); }
