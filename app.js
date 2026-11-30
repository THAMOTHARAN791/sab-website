const BLENDS = [
  { test: (c) => c.cardamom && c.pepper && c.cloves && c.cinnamon, name: "The whole shop", line: "All four, in one bowl. This is the garam-masala mood before anyone measures." },
  { test: (c) => c.cardamom >= 3 && c.pepper === 0, name: "Payasam weather", line: "Cardamom took the microphone. The mortar smells like a wedding sweet counter." },
  { test: (c) => c.pepper >= 4, name: "Rasam emergency", line: "Pepper is doing most of the talking. Your nose has been notified." },
  { test: (c) => c.cloves >= 3 && c.cinnamon >= 2, name: "Biryani whisper", line: "Clove and cinnamon, the pair that shows up whenever rice gets serious." },
  { test: (c) => c.cardamom && c.cinnamon && !c.pepper, name: "Evening tea", line: "Soft, sweet, a little floral. This one belongs in a steel tumbler." },
  { test: (c) => c.pepper && c.cloves && !c.cardamom, name: "Weeknight gravy", line: "Heat first, sweetness second. A pot would be happy with this." },
  { test: (c) => totalCount(c) >= 10, name: "Festival pinch", line: "That is a lot of spice for one mortar. The neighbours can smell your ambition." },
  { test: (c) => kinds(c) === 1, name: "Single-minded", line: "One spice, on purpose. Sometimes that is the whole recipe." },
  { test: () => true, name: "A small masala", line: "Not a recipe yet. Just a bowl that smells like somebody is about to cook." }
];

const MAX_PINCH = 8;
const STORE_KEY = "guhan-spices-order";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sources = new Set();
let codeUnlocked = false;
let grinding = false;
let quizStep = 0;
const quizScore = { cardamom: 0, pepper: 0, cloves: 0, cinnamon: 0 };

const RECIPES = [
  {
    id: "biryani",
    name: "Biryani",
    line: "All four belong in the pot. A tin is many Sundays, not one handful.",
    packs: [
      { id: "cardamom", size: "g50", qty: 1, use: "a few pods" },
      { id: "pepper", size: "g50", qty: 1, use: "a crack at the end" },
      { id: "cloves", size: "g50", qty: 1, use: "two or three" },
      { id: "cinnamon", size: "g50", qty: 1, use: "one short stick" }
    ]
  },
  {
    id: "garam",
    name: "Garam masala",
    line: "This is the blend the shop is built for. Grind a spoon of each when you need it.",
    packs: [
      { id: "cardamom", size: "g50", qty: 1, use: "the loud one" },
      { id: "pepper", size: "g100", qty: 1, use: "the heat" },
      { id: "cloves", size: "g50", qty: 1, use: "a little, it carries" },
      { id: "cinnamon", size: "g50", qty: 1, use: "the warm wood" }
    ]
  },
  {
    id: "chai",
    name: "Chai",
    line: "Cardamom leads. Clove and cinnamon sit in the back. Pepper stays in the tin.",
    packs: [
      { id: "cardamom", size: "g50", qty: 1, use: "two pods a cup" },
      { id: "cloves", size: "g50", qty: 1, use: "one, if you like it" },
      { id: "cinnamon", size: "g50", qty: 1, use: "a small piece" }
    ]
  },
  {
    id: "rasam",
    name: "Rasam",
    line: "This one is pepper. The other three would only get in the way.",
    packs: [{ id: "pepper", size: "g100", qty: 1, use: "crushed at the end" }]
  },
  {
    id: "payasam",
    name: "Payasam",
    line: "Cardamom, and maybe one clove if the house is celebrating.",
    packs: [
      { id: "cardamom", size: "g50", qty: 1, use: "crushed pods" },
      { id: "cloves", size: "g50", qty: 1, use: "one clove, optional" }
    ]
  },
  {
    id: "sambar",
    name: "Sambar",
    line: "Of these four, sambar only wants pepper. The rest of the podi is a different shop.",
    packs: [{ id: "pepper", size: "g50", qty: 1, use: "a pinch in the tadka" }]
  }
];

const QUIZ = [
  {
    prompt: "Your ideal Sunday morning?",
    options: [
      { label: "Tea on the step, unhurried", spice: "cardamom" },
      { label: "Pepper rasam and the paper", spice: "pepper" },
      { label: "Something sweet already on the stove", spice: "cinnamon" },
      { label: "A loud lunch that started at breakfast", spice: "cloves" }
    ]
  },
  {
    prompt: "How do you take your tea?",
    options: [
      { label: "Cardamom, or it isn’t tea", spice: "cardamom" },
      { label: "Plain, with one clove if I’m feeling it", spice: "cloves" },
      { label: "A piece of cinnamon in the kettle", spice: "cinnamon" },
      { label: "I don’t. I drink rasam", spice: "pepper" }
    ]
  },
  {
    prompt: "How much heat can you handle?",
    options: [
      { label: "Floral, please", spice: "cardamom" },
      { label: "A warm hug", spice: "cinnamon" },
      { label: "A little drama", spice: "cloves" },
      { label: "Enough to make me sneeze", spice: "pepper" }
    ]
  },
  {
    prompt: "What are you cooking this week?",
    options: [
      { label: "Payasam", spice: "cardamom" },
      { label: "Biryani", spice: "cloves" },
      { label: "Rasam", spice: "pepper" },
      { label: "Morning tea for the house", spice: "cinnamon" }
    ]
  }
];

const RIDDLES = [
  { line: "I look like a tiny nail.", answer: "cloves", miss: "That is not a nail. Nails do not smell like a wedding." },
  { line: "Payasam can smell me from the next room.", answer: "cardamom", miss: "Too quiet. This one announces itself." },
  { line: "Leave me whole until the rasam is almost done.", answer: "pepper", miss: "Rasam would like a word with you." },
  { line: "I am bark, and I still think I am dessert.", answer: "cinnamon", miss: "Bark. Not a berry, not a bud." }
];
let riddleStep = 0;

const PERSONAS = {
  cardamom: "You’re Cardamom: bright, a little show-off, and the first thing people notice.",
  pepper: "You’re Black Pepper: sharp, and you don’t whisper.",
  cloves: "You’re Cloves: one of you is already a festival.",
  cinnamon: "You’re Cinnamon: you sat down and stayed for tea."
};
const mortarCounts = { cardamom: 0, pepper: 0, cloves: 0, cinnamon: 0 };

function blankCart() {
  const next = {};
  SPICES.forEach((spice) => {
    next[spice.id] = {};
    SIZES.forEach((size) => { next[spice.id][size.id] = 0; });
  });
  return next;
}

const cart = blankCart();

let soundOn = false;
let audioCtx = null;
let toastTimer = 0;
let lastFocus = null;

const $ = (id) => document.getElementById(id);
const rupee = (n) => "₹" + n.toLocaleString("en-IN");
const spiceById = (id) => SPICES.find((s) => s.id === id);
const totalCount = (c) => Object.values(c).reduce((a, b) => a + b, 0);
const kinds = (c) => Object.values(c).filter(Boolean).length;

function icons(id) {
  const common = `viewBox="0 0 64 64" aria-hidden="true"`;
  if (id === "cardamom") {
    return `<svg ${common}><ellipse cx="24" cy="34" rx="10" ry="16" fill="#8ea85a" transform="rotate(-18 24 34)"/><ellipse cx="38" cy="30" rx="9" ry="15" fill="#6d8a42" transform="rotate(16 38 30)"/><ellipse cx="32" cy="40" rx="8" ry="13" fill="#b7c97a" transform="rotate(4 32 40)"/></svg>`;
  }
  if (id === "pepper") {
    return `<svg ${common}><circle cx="24" cy="28" r="8" fill="#1c1612"/><circle cx="38" cy="26" r="7" fill="#2b221c"/><circle cx="30" cy="40" r="8" fill="#120e0c"/><circle cx="42" cy="38" r="5" fill="#3a2e26"/></svg>`;
  }
  if (id === "cloves") {
    return `<svg ${common}><g fill="#6b3a22"><path d="M22 18c4 6 4 12 0 20c6-4 10-4 16 0c-4-8-4-14 0-20c-6 4-10 4-16 0z"/><rect x="28" y="34" width="4" height="16" rx="2"/><path d="M40 22c3 5 3 9 0 15c4-3 7-3 11 0c-3-6-3-10 0-15c-4 3-7 3-11 0z"/><rect x="44" y="34" width="3" height="12" rx="1.5"/></g></svg>`;
  }
  return `<svg ${common}><path d="M16 40c8-16 16-16 24 0c4 8 2 16-4 16c-6-8-10-8-16 0c-6 0-8-8-4-16z" fill="#c47a45"/><path d="M28 22c6-8 12-8 18 2c2 6 0 12-4 14c-4-8-8-8-12 0c-4-2-6-8-2-16z" fill="#a85d30"/></svg>`;
}

function playTone(freq, dur, type) {
  if (!soundOn) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur + 0.02);
}

function toast(text) {
  const el = $("toast");
  el.hidden = false;
  el.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

function mortarPoint() {
  const bowl = document.querySelector(".bowl-fill");
  const r = bowl.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function flyBit(id, from) {
  if (reduceMotion) return;
  const bit = document.createElement("span");
  bit.className = "bit bit-" + id;
  bit.style.left = from.x + "px";
  bit.style.top = from.y + "px";
  document.body.appendChild(bit);
  const end = mortarPoint();
  const dx = end.x - from.x;
  const dy = end.y - from.y;
  const anim = bit.animate([
    { transform: "translate(-50%, -50%) scale(1)" },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.35 - 40}px) rotate(40deg) scale(1.1)` },
    { transform: `translate(${dx}px, ${dy}px) rotate(120deg) scale(0.6)`, opacity: 0.2 }
  ], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" });
  anim.onfinish = () => bit.remove();
}

function paintBowl() {
  const fill = $("bowl-fill");
  fill.querySelectorAll(".speck, .dust").forEach((n) => n.remove());
  const total = totalCount(mortarCounts);
  if (total) {
    const dust = document.createElement("span");
    dust.className = "dust";
    const mix = SPICES.filter((s) => mortarCounts[s.id]).map((s) => s.color);
    dust.style.background = `radial-gradient(circle at 50% 40%, ${mix[0]} 0%, ${mix[1] || mix[0]} 55%, transparent 72%)`;
    dust.style.opacity = String(Math.min(0.85, 0.35 + total * 0.06));
    fill.appendChild(dust);
  }
  SPICES.forEach((spice) => {
    const n = Math.min(mortarCounts[spice.id], 5);
    for (let i = 0; i < n; i += 1) {
      const speck = document.createElement("span");
      speck.className = "speck speck-" + spice.id;
      const angle = (i * 47 + spice.name.length * 13) % 360;
      const rad = 6 + ((i * 13) % 28);
      speck.style.left = `calc(50% + ${Math.cos(angle) * rad}%)`;
      speck.style.top = `calc(52% + ${Math.sin(angle) * rad * 0.55}%)`;
      speck.style.width = spice.id === "cinnamon" ? "18px" : "11px";
      speck.style.height = spice.id === "cloves" ? "16px" : "10px";
      speck.style.transform = `rotate(${angle}deg)`;
      fill.appendChild(speck);
    }
  });
  const face = $("face");
  face.className = "face " + (total === 0 ? "mood-empty" : total > 9 ? "mood-wild" : mortarCounts.pepper > 3 ? "mood-spicy" : "mood-happy");
}

function paintAroma() {
  const score = { floral: 0, heat: 0, sweet: 0, woody: 0 };
  SPICES.forEach((spice) => {
    const n = mortarCounts[spice.id];
    Object.keys(score).forEach((k) => { score[k] += spice.aroma[k] * n; });
  });
  const max = Math.max(1, ...Object.values(score));
  document.querySelectorAll("[data-aroma]").forEach((bar) => {
    bar.style.width = (score[bar.dataset.aroma] / max) * 100 + "%";
  });
}

function currentBlend() {
  if (!totalCount(mortarCounts)) return null;
  return BLENDS.find((b) => b.test(mortarCounts));
}

function paintBlend() {
  const box = $("blend");
  const blend = currentBlend();
  if (!blend) {
    box.hidden = true;
    updatePackButton();
    return;
  }
  box.hidden = false;
  $("blend-name").textContent = blend.name;
  $("blend-line").textContent = blend.line;
  const present = SPICES.filter((s) => mortarCounts[s.id]);
  $("blend-wants").textContent = "Good near " + present.map((s) => s.uses.split(",")[0].trim().toLowerCase()).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(", ") + ".";
  updatePackButton();
}

function renderTray() {
  $("tray").innerHTML = SPICES.map((s) => `
    <div class="spice">
      ${icons(s.id)}
      <div>
        <strong>${s.name}</strong>
        <small>${s.note}</small>
      </div>
      <div class="count">
        <span>${mortarCounts[s.id] ? mortarCounts[s.id] + " in the bowl" : "Not in yet"}</span>
        <button class="mini" type="button" data-add="${s.id}" aria-label="Add ${s.name}">+</button>
      </div>
    </div>`).join("");
}

function addSpice(id, fromEl) {
  if (mortarCounts[id] >= MAX_PINCH) {
    toast(spiceById(id).name + " is already loud enough.");
    playTone(180, 0.12, "square");
    return;
  }
  mortarCounts[id] += 1;
  const spice = spiceById(id);
  const rect = fromEl ? fromEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 120, width: 0, height: 0 };
  flyBit(id, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  playTone(220 + SPICES.findIndex((s) => s.id === id) * 70 + mortarCounts[id] * 12, 0.18);
  const quips = spice.quips;
  $("quip").textContent = quips[(mortarCounts[id] - 1) % quips.length];
  renderTray();
  paintBowl();
  paintAroma();
  paintBlend();
}

function burst(word) {
  if (reduceMotion) {
    if (word) toast(word);
    return;
  }
  const bowl = document.querySelector(".bowl");
  const r = bowl.getBoundingClientRect();
  const colors = ["#e7c56a", "#f4efe4", "#8ea85a", "#c47a45", "#6b3a22"];
  for (let i = 0; i < 8; i += 1) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.style.left = (r.left + r.width / 2) + "px";
    bit.style.top = (r.top + r.height * 0.45) + "px";
    bit.style.background = colors[i % colors.length];
    bit.style.transform = `rotate(${i * 20}deg)`;
    document.body.appendChild(bit);
    const angle = (Math.PI * 2 * i) / 8;
    bit.animate([
      { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
      { transform: `translate(${Math.cos(angle) * 90}px, ${Math.sin(angle) * 70 - 20}px) rotate(180deg)`, opacity: 0 }
    ], { duration: 700, easing: "ease-out" }).onfinish = () => bit.remove();
  }
  if (word) toast(word);
}

function grind() {
  if (grinding) return;
  if (!totalCount(mortarCounts)) {
    $("quip").textContent = "Nothing to grind. The pestle looks offended.";
    return;
  }
  grinding = true;
  $("grind").disabled = true;
  const mortar = $("mortar");
  const sneezing = mortarCounts.pepper >= 4;
  mortar.classList.add("is-grinding");
  if (sneezing) mortar.classList.add("is-shaking");
  $("quip").textContent = sneezing
    ? "Achoo. That was more pepper than the mortar agreed to."
    : "Grinding. Stay with it.";
  if (!reduceMotion) {
    playTone(140, 0.2, "sawtooth");
    setTimeout(() => playTone(90, 0.25, "triangle"), 180);
  }
  window.setTimeout(finishGrind, reduceMotion ? 0 : 2800);
}

function finishGrind() {
  $("mortar").classList.remove("is-grinding", "is-shaking");
  grinding = false;
  $("grind").disabled = false;
  const firstFind = !codeUnlocked;
  if (firstFind) {
    codeUnlocked = true;
    sources.add("grind");
    $("code-card").hidden = false;
    renderCart();
  }
  const blend = currentBlend();
  if (mortarCounts.pepper < 4) {
    $("quip").textContent = blend ? blend.name + ". " + blend.line : "Ground.";
  }
  burst(firstFind ? "GRIND10. Say it on WhatsApp." : "Freshly ground. The kitchen knows.");
}

function shake() {
  if (!totalCount(mortarCounts)) {
    $("quip").textContent = "Shaking an empty mortar is a hobby. Not a useful one.";
    return;
  }
  $("mortar").classList.add("is-shaking");
  setTimeout(() => $("mortar").classList.remove("is-shaking"), 450);
  playTone(320, 0.08);
  playTone(240, 0.1);
  $("quip").textContent = "Everything in there just changed seats.";
  paintBowl();
}

function chaos() {
  const picks = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < picks; i += 1) {
    const spice = SPICES[Math.floor(Math.random() * SPICES.length)];
    if (mortarCounts[spice.id] < MAX_PINCH) mortarCounts[spice.id] += 1;
  }
  renderTray();
  paintBowl();
  paintAroma();
  paintBlend();
  const blend = currentBlend();
  $("quip").textContent = blend ? "A surprise pinch. " + blend.line : "A surprise pinch landed.";
  playTone(400, 0.12);
  playTone(520, 0.16);
  burst();
}

function resetMortar() {
  Object.keys(mortarCounts).forEach((k) => { mortarCounts[k] = 0; });
  renderTray();
  paintBowl();
  paintAroma();
  paintBlend();
  $("quip").textContent = "Empty again. The mortar is pretending it never happened.";
}

function orderItems() {
  const items = [];
  SPICES.forEach((spice) => {
    SIZES.forEach((size) => {
      const qty = cart[spice.id][size.id];
      if (qty) items.push({ spice, size, qty, price: spice.prices[size.id] });
    });
  });
  return items;
}

function cartTotal() {
  return orderItems().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function cartCount() {
  return orderItems().reduce((sum, item) => sum + item.qty, 0);
}

function saveOrder() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      cart,
      name: $("who").value,
      sources: [...sources],
      code: codeUnlocked
    }));
  } catch (error) {
    /* private mode can block storage; the order still works for this visit */
  }
}

function loadOrder() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (!saved || !saved.cart) return;
    SPICES.forEach((spice) => {
      SIZES.forEach((size) => {
        const qty = saved.cart[spice.id] && saved.cart[spice.id][size.id];
        if (Number.isFinite(qty)) cart[spice.id][size.id] = Math.max(0, Math.min(20, qty));
      });
    });
    if (saved.name) $("who").value = String(saved.name).slice(0, 40);
    if (Array.isArray(saved.sources)) saved.sources.forEach((source) => sources.add(source));
    if (saved.code) {
      codeUnlocked = true;
      $("code-card").hidden = false;
    }
  } catch (error) {
    localStorage.removeItem(STORE_KEY);
  }
}

function clearOrder() {
  SPICES.forEach((spice) => {
    SIZES.forEach((size) => { cart[spice.id][size.id] = 0; });
  });
  renderPrices();
  renderCart();
}

function setQty(id, size, next) {
  cart[id][size] = Math.max(0, Math.min(20, next));
  if (next > 0) sources.add("price list");
  renderPrices();
  renderCart();
}

function addPacks(packs, source) {
  packs.forEach((pack) => {
    cart[pack.id][pack.size] = Math.min(20, cart[pack.id][pack.size] + pack.qty);
  });
  sources.add(source);
  renderPrices();
  renderCart();
  openCart();
}

function packPrice(packs) {
  return packs.reduce((sum, pack) => sum + spiceById(pack.id).prices[pack.size] * pack.qty, 0);
}

function shippingCopy(total) {
  if (!total) return { pct: 0, text: "Add a pack to start an order." };
  if (total >= SHOP.freeDelivery) {
    return { pct: 100, text: "Free delivery is on. You are " + rupee(total - SHOP.freeDelivery) + " past the line." };
  }
  return { pct: Math.round((total / SHOP.freeDelivery) * 100), text: "Add " + rupee(SHOP.freeDelivery - total) + " more for free delivery." };
}

function whatsAppLink(message) {
  return "https://wa.me/" + SHOP.phone + "?text=" + encodeURIComponent(message);
}

function orderMessage() {
  const items = orderItems();
  const total = cartTotal();
  const name = $("who").value.trim();
  const rows = items.map((item) => item.spice.name + " — " + item.size.label + " × " + item.qty + " — " + rupee(item.price * item.qty));
  return [
    "Hi Guhan Spices, I would like to order:",
    "",
    ...(rows.length ? rows : ["(no packs picked yet)"]),
    "",
    "Grand total: " + rupee(total),
    codeUnlocked
      ? "Code: GRIND10 — please treat delivery as free."
      : (total >= SHOP.freeDelivery ? "This is above ₹499, so I am hoping for free delivery." : "Please tell me the delivery charge."),
    "Name: " + name,
    sources.size ? "Source: " + [...sources].join(", ") : ""
  ].filter(Boolean).join("\n");
}

function updatePackButton() {
  const present = SPICES.filter((spice) => mortarCounts[spice.id]);
  const price = present.reduce((sum, spice) => sum + spice.prices.g50, 0);
  $("pack").textContent = present.length
    ? "Add a 50 g pack of each spice in the mortar · " + rupee(price)
    : "Add a 50 g pack of each spice in the mortar";
}

function renderPrices() {
  $("price-head").innerHTML = "<th>Product</th>" + SIZES.map((size) => "<th>" + size.label + "</th>").join("");
  $("price-rows").innerHTML = SPICES.map((spice) => `
    <tr>
      <td>${spice.name}<br><span class="row-tamil">${spice.tamil}</span></td>
      ${SIZES.map((size) => `<td data-label="${size.label}">${rupee(spice.prices[size.id])}</td>`).join("")}
    </tr>`).join("");

  $("price-cards").innerHTML = SPICES.map((spice) => `
    <article class="card">
      <div class="card-top">
        ${icons(spice.id)}
        <div>
          <h3>${spice.name}</h3>
          <p class="tamil">${spice.tamil} · ${spice.spoken}</p>
        </div>
      </div>
      <p class="detail"><strong>Best in</strong> ${spice.uses}.</p>
      <p class="detail"><strong>Keep it</strong> ${spice.store}</p>
      <p class="detail"><strong>Shelf life</strong> ${spice.shelf}</p>
      <div class="weights">
        ${SIZES.map((size) => `
          <div class="weight">
            <div>
              <b>${size.label}</b>
              <span>${rupee(spice.prices[size.id])}</span>
            </div>
            <div class="stepper">
              <button type="button" data-dec="${spice.id}:${size.id}" aria-label="Remove one ${spice.name} ${size.grams} pack">−</button>
              <output>${cart[spice.id][size.id]}</output>
              <button type="button" data-inc="${spice.id}:${size.id}" aria-label="Add one ${spice.name} ${size.grams} pack">+</button>
            </div>
          </div>`).join("")}
      </div>
    </article>`).join("");

  const count = cartCount();
  const total = cartTotal();
  const ship = shippingCopy(total);
  $("ship-fill").style.width = ship.pct + "%";
  $("ship-copy").textContent = count
    ? count + (count === 1 ? " pack" : " packs") + " · " + rupee(total) + ". " + ship.text
    : ship.text;
}

function renderCart() {
  const items = orderItems();
  const total = cartTotal();
  const count = cartCount();
  const ship = shippingCopy(total);
  $("cart-lines").innerHTML = items.length
    ? items.map((item) => `
      <div class="line">
        <div>
          <strong>${item.spice.name}</strong>
          <p>${item.size.label}</p>
        </div>
        <div class="line-edit">
          <div class="stepper">
            <button type="button" data-dec="${item.spice.id}:${item.size.id}" aria-label="Remove one ${item.spice.name} ${item.size.grams} pack">−</button>
            <output>${item.qty}</output>
            <button type="button" data-inc="${item.spice.id}:${item.size.id}" aria-label="Add one ${item.spice.name} ${item.size.grams} pack">+</button>
          </div>
          <strong>${rupee(item.price * item.qty)}</strong>
        </div>
      </div>`).join("")
    : `<p class="empty-order">Nothing packed yet. Pick a weight on the price list, or drop spices in the mortar and pack 50 g of each.</p>`;

  $("cart-total").textContent = rupee(total);
  $("cart-ship-fill").style.width = ship.pct + "%";
  $("cart-ship-copy").textContent = ship.text;
  const itemWord = count === 1 ? "item" : "items";
  $("bag-label").textContent = count ? count + " " + itemWord + " · " + rupee(total) : "Order";
  $("open-cart").setAttribute("aria-label", count ? "Open order, " + count + " " + itemWord + ", " + rupee(total) : "Open order");

  const link = whatsAppLink(orderMessage());
  $("send-order").href = link;
  $("hero-wa").href = count ? link : whatsAppLink("Hi Guhan Spices, I would like to order.");
  $("footer-wa").href = $("hero-wa").href;

  const sticky = $("sticky-bar");
  sticky.hidden = count === 0;
  document.body.classList.toggle("has-sticky", count > 0);
  $("sticky-copy").textContent = count ? count + " " + itemWord + " · " + rupee(total) : "";
  saveOrder();
}

function openCart() {
  lastFocus = document.activeElement;
  $("cart").hidden = false;
  document.body.style.overflow = "hidden";
  $("close-cart").focus();
}

function closeCart() {
  $("cart").hidden = true;
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}

function packFromMortar() {
  const present = SPICES.filter((s) => mortarCounts[s.id]);
  if (!present.length) {
    toast("The mortar is empty. Drop a spice first.");
    return;
  }
  present.forEach((s) => { cart[s.id].g50 = Math.min(20, cart[s.id].g50 + 1); });
  renderPrices();
  renderCart();
  toast("Packed " + present.map((s) => s.name.toLowerCase()).join(", ") + " — 50 g each.");
  openCart();
}

function renderStories() {
  $("story-grid").innerHTML = SPICES.map((spice) => `
    <article class="story">
      ${icons(spice.id)}
      <h3>${spice.name}</h3>
      <p class="detail">${spice.tamil} · ${spice.spoken}</p>
      <p>${spice.story}</p>
      <p class="detail"><strong>Best in</strong> ${spice.uses}.</p>
      <p class="detail"><strong>Keep it</strong> ${spice.store}</p>
      <p class="detail"><strong>Shelf life</strong> ${spice.shelf}</p>
      <p class="price-note">${rupee(spice.prices.g50)} / 50 g · ${rupee(spice.prices.kg)} / kg</p>
    </article>`).join("");
}

function renderMarquee() {
  const bits = SPICES.map((spice) => spice.name + " " + rupee(spice.prices.g50) + " / 50 g")
    .concat(["Free delivery above " + rupee(SHOP.freeDelivery), SHOP.service, "WhatsApp " + SHOP.phoneDisplay]);
  $("marquee").innerHTML = bits.concat(bits).map((text) => "<span>" + text + "</span>").join("");
}

function renderRiddle() {
  const body = $("riddle-body");
  if (riddleStep >= RIDDLES.length) {
    body.innerHTML = `
      <p class="riddle-line">You know the tins. Cloves really do look like nails.</p>
      <div class="play-actions">
        <button class="btn btn-gold" type="button" id="riddle-pack">Add 50 g of each · ${rupee(SPICES.reduce((sum, spice) => sum + spice.prices.g50, 0))}</button>
      </div>`;
    $("riddle-pack").addEventListener("click", () => {
      addPacks(SPICES.map((spice) => ({ id: spice.id, size: "g50", qty: 1 })), "riddle");
      toast("All four tins. The nails included.");
    });
    return;
  }
  const riddle = RIDDLES[riddleStep];
  body.innerHTML = `
    <p class="riddle-line">${riddle.line}</p>
    <p class="riddle-miss" id="riddle-miss"></p>
    <div class="quiz-options">
      ${SPICES.map((spice) => `<button class="chip" type="button" data-riddle="${spice.id}">${spice.name}</button>`).join("")}
    </div>`;
}

function answerRiddle(id) {
  const riddle = RIDDLES[riddleStep];
  if (id !== riddle.answer) {
    $("riddle-miss").textContent = riddle.miss;
    return;
  }
  riddleStep += 1;
  renderRiddle();
}

function renderRecipes() {
  $("dishes").innerHTML = RECIPES.map((recipe) => `
    <button class="chip" type="button" data-dish="${recipe.id}">${recipe.name}</button>`).join("");
}

function showRecipe(id) {
  const recipe = RECIPES.find((item) => item.id === id);
  document.querySelectorAll("[data-dish]").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.dish === id);
  });
  const box = $("dish-result");
  box.hidden = false;
  box.className = "dish-result";
  box.innerHTML = `
    <p>${recipe.line}</p>
    <ul>
      ${recipe.packs.map((pack) => {
        const spice = spiceById(pack.id);
        return `<li>${spice.name} ${spice.tamil} — ${pack.use}. We’d pack ${SIZES.find((size) => size.id === pack.size).label} · ${rupee(spice.prices[pack.size])}</li>`;
      }).join("")}
    </ul>
    <div class="play-actions">
      <button class="btn btn-gold" type="button" id="add-recipe">Add to my order · ${rupee(packPrice(recipe.packs))}</button>
    </div>`;
  $("add-recipe").addEventListener("click", () => {
    addPacks(recipe.packs, "recipe");
    toast(recipe.name + " is in the order.");
  });
}

function winningSpice() {
  return SPICES.slice().sort((a, b) => quizScore[b.id] - quizScore[a.id] || 0)[0];
}

function renderQuiz() {
  const body = $("quiz-body");
  if (quizStep >= QUIZ.length) {
    const spice = winningSpice();
    const shareText = "The Guhan Spices quiz says I'm " + spice.name + ". " + PERSONAS[spice.id];
    body.innerHTML = `
      <div class="quiz-result">
        <h3>${spice.name}</h3>
        <p>${spice.tamil}. ${PERSONAS[spice.id]}</p>
        <div class="play-actions">
          <button class="btn btn-gold" type="button" id="add-quiz">Add a 50 g pack · ${rupee(spice.prices.g50)}</button>
          <a class="btn btn-line" id="share-quiz" href="${whatsAppLink(shareText)}" target="_blank" rel="noopener">Send this to a friend</a>
        </div>
      </div>`;
    $("add-quiz").addEventListener("click", () => {
      addPacks([{ id: spice.id, size: "g50", qty: 1 }], "quiz");
      toast(spice.name + " is in the order.");
    });
    return;
  }
  const question = QUIZ[quizStep];
  body.innerHTML = `
    <p class="quiz-step">Question ${quizStep + 1} of ${QUIZ.length}</p>
    <h3>${question.prompt}</h3>
    <div class="quiz-options">
      ${question.options.map((option, index) => `
        <button class="chip" type="button" data-quiz="${index}">${option.label}</button>`).join("")}
    </div>`;
}

function boot() {
  $("year").textContent = String(new Date().getFullYear());
  loadOrder();
  renderTray();
  paintBowl();
  paintAroma();
  paintBlend();
  renderPrices();
  renderCart();
  renderStories();
  renderMarquee();
  renderRecipes();
  renderQuiz();
  renderRiddle();

  document.body.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    const inc = event.target.closest("[data-inc]");
    const dec = event.target.closest("[data-dec]");
    const dish = event.target.closest("[data-dish]");
    const answer = event.target.closest("[data-quiz]");
    const guess = event.target.closest("[data-riddle]");
    if (add) addSpice(add.dataset.add, add);
    if (dish) showRecipe(dish.dataset.dish);
    if (guess) answerRiddle(guess.dataset.riddle);
    if (answer) {
      const spice = QUIZ[quizStep].options[Number(answer.dataset.quiz)].spice;
      quizScore[spice] += 1;
      quizStep += 1;
      renderQuiz();
    }
    if (inc || dec) {
      const [id, size] = (inc || dec).dataset[inc ? "inc" : "dec"].split(":");
      setQty(id, size, cart[id][size] + (inc ? 1 : -1));
    }
    if (event.target.closest(".nav-links a")) {
      $("nav-links").classList.remove("is-open");
      $("nav-toggle").setAttribute("aria-expanded", "false");
    }
  });

  $("grind").addEventListener("click", grind);
  $("shake").addEventListener("click", shake);
  $("chaos").addEventListener("click", chaos);
  $("reset").addEventListener("click", resetMortar);
  $("pack").addEventListener("click", packFromMortar);
  $("open-cart").addEventListener("click", openCart);
  $("close-cart").addEventListener("click", closeCart);
  $("cart").addEventListener("click", (event) => { if (event.target.id === "cart") closeCart(); });
  $("who").addEventListener("input", renderCart);
  $("clear-cart").addEventListener("click", clearOrder);
  $("sticky-bar").addEventListener("click", openCart);
  const ticker = $("marquee-wrap");
  ticker.addEventListener("pointerdown", () => ticker.classList.add("is-paused"));
  ticker.addEventListener("pointerup", () => ticker.classList.remove("is-paused"));
  ticker.addEventListener("pointercancel", () => ticker.classList.remove("is-paused"));
  ticker.addEventListener("pointerleave", () => ticker.classList.remove("is-paused"));
  $("sound").addEventListener("click", () => {
    soundOn = !soundOn;
    $("sound").setAttribute("aria-pressed", String(soundOn));
    $("sound").textContent = soundOn ? "Sounds on" : "Sounds off";
    if (soundOn) playTone(523, 0.12);
  });
  $("nav-toggle").addEventListener("click", () => {
    const open = $("nav-links").classList.toggle("is-open");
    $("nav-toggle").setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("cart").hidden) closeCart();
    if (event.target.closest("input, textarea, select, [contenteditable='true']")) return;
    const map = { "1": "cardamom", "2": "pepper", "3": "cloves", "4": "cinnamon" };
    if (map[event.key]) {
      const btn = document.querySelector(`[data-add="${map[event.key]}"]`);
      addSpice(map[event.key], btn);
    }
  });

  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-stuck", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

boot();
