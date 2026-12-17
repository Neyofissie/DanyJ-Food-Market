/* DanyJ Store — the tablet app partner stores use to take orders.
 * New orders arrive with a chime. Staff mark each item in stock or out, accept with a prep
 * time (or decline), tick items off while packing, then press "Ready for pickup", which
 * offers the order to the nearest available driver (see js/live.js).
 */
(function () {
  "use strict";
  const D = window.DANYJ, L = window.LIVE, { authView, bindAuth, device, $, esc, money, byId, icon, mmss, hhmm, isToday, unlockSound, chime, keepAwake } = window.OPS;
  const root = $("#app");
  const PREP = [10, 15, 20, 30, 45];
  const DECLINE = ["Too busy right now", "Items out of stock", "Closing soon", "Other reason"];

  // Which store this tablet belongs to. PREVIEW: a real version signs the store in with its own account.
  let storeId = device.get("deviceStore");
  if (!L.storeById[storeId]) storeId = null;
  let started = false, sound = L.read("storeSound", true), tab = "new";
  const draft = {}; // per new job: { out: Set, prep: minutes, declining: bool }
  const seen = new Set();

  const myJobs = () => L.jobs().filter((j) => j.storeId === storeId);
  const lines = (j) => Object.entries(j.items).filter(([id]) => byId[id]);
  const goods = (j, skipOut = true) => lines(j).reduce((s, [id, q]) => s + (skipOut && j.out.includes(id) ? 0 : byId[id].price * q), 0);
  const subsText = (j) => ({ similar: "Swap for something similar", refund: "Refund missing items", call: "Call the customer first" }[j.subs] || "");
  const TABS = [
    ["new", "New", (j) => j.status === "new"],
    ["packing", "Packing", (j) => j.status === "accepted"],
    ["ready", "Ready / driver", (j) => j.status === "ready" || j.status === "assigned"],
    ["out", "Out for delivery", (j) => j.status === "picked"],
    ["done", "Done today", (j) => (j.status === "delivered" && isToday(j.deliveredAt)) || (j.status === "declined" && isToday(j.created))],
  ];

  /* ---------- Screens ---------- */
  const pickStore = () => {
    root.innerHTML = `
      <main class="ops-start">
        <span class="ops-logo">${icon("leaf", 30)}</span>
        <h1>DanyJ Store</h1>
        <p>Which store is this tablet for?</p>
        <div class="store-pick">${D.stores.map((s) => `<button data-store="${s.id}"><b>${esc(s.name)}</b><span>${esc(s.area)}</span></button>`).join("")}</div>
        <p class="ops-hint">Preview: each store will sign in with its own account once the live system is connected.</p>
      </main>`;
  };
  const startScreen = () => {
    const s = L.storeById[storeId];
    root.innerHTML = `
      <main class="ops-start">
        <span class="ops-logo">${icon("store", 30)}</span>
        <h1>${esc(s.name)}</h1>
        <p>${esc(s.area)}</p>
        <button class="btn btn-primary big-btn" data-start>${icon("bell", 22)} Start taking orders</button>
        <p class="ops-hint">Keep this tablet plugged in with the sound up. New orders chime until someone opens them.</p>
        <button class="link-btn" data-switch>${L.remote ? "Sign out" : "Not this store?"}</button>
      </main>`;
  };

  const header = (list) => {
    const s = L.storeById[storeId];
    const online = L.drivers().filter(L.isOnline).length;
    return `
      <header class="ops-top">
        <div class="ops-brand"><span class="ops-logo sm">${icon("leaf", 18)}</span><div><b>${esc(s.name)}</b><small>${esc(s.area)}</small></div></div>
        <div class="ops-status"><span class="dot on"></span> Receiving orders <span class="sep">·</span> ${icon("truck", 16)} ${online} driver${online === 1 ? "" : "s"} online</div>
        <div class="ops-tools"><span class="ops-clock" data-clock>${hhmm(Date.now())}</span>
          <button class="icon-pill ${sound ? "" : "muted"}" data-sound aria-label="${sound ? "Mute alerts" : "Turn alerts on"}">${icon(sound ? "bell" : "off", 18)}</button>
          <button class="icon-pill" data-switch aria-label="${L.remote ? "Sign out" : "Change store"}">${icon("store", 18)}</button></div>
      </header>
      <nav class="ops-tabs" role="tablist">${TABS.map(([id, label, f]) => { const n = list.filter(f).length; return `<button role="tab" aria-selected="${tab === id}" class="${tab === id ? "active" : ""} ${id === "new" && n ? "alert" : ""}" data-tab="${id}">${label}${n ? ` <em>${n}</em>` : ""}</button>`; }).join("")}</nav>`;
  };

  /* ---------- Cards ---------- */
  const cardHead = (j, right = "") => `<header class="oc-head"><div><b>#${esc(j.orderId)}</b><span>${lines(j).reduce((s, [, q]) => s + q, 0)} items · ${money(goods(j))}</span></div>${right}</header>
    <div class="oc-meta"><span>${icon("clock", 15)} Delivery ${esc(j.slot)}</span><span>${esc(j.customer || "Customer")}</span></div>`;

  const newCard = (j) => {
    const dr = draft[j.id] = draft[j.id] || { out: new Set(), prep: 20, declining: false };
    const allOut = lines(j).every(([id]) => dr.out.has(id));
    return `<article class="ocard is-new" data-job="${j.id}">
      ${cardHead(j, `<span class="oc-timer" data-due="${j.created + L.RESPOND_MINUTES * 6e4}">Reply in ${mmss(j.created + L.RESPOND_MINUTES * 6e4 - Date.now())}</span>`)}
      <p class="oc-subs">${icon("swap", 15)} If something's out: <b>${esc(subsText(j))}</b>${j.subs === "call" && j.phone ? ` · <a href="tel:${esc(j.phone.replace(/\s/g, ""))}">${esc(j.phone)}</a>` : ""}</p>
      <ul class="oc-lines">${lines(j).map(([id, q]) => { const out = dr.out.has(id); return `
        <li class="${out ? "out" : ""}"><span class="q">${q}×</span><span class="nm">${esc(byId[id].name)}${j.noSwap.includes(id) ? `<small>No swaps</small>` : ""}</span>
          <button class="stock-btn ${out ? "out" : "in"}" data-out="${id}" aria-pressed="${out}">${out ? `${icon("x", 16)} Out of stock` : `${icon("check", 16)} In stock`}</button></li>`; }).join("")}</ul>
      ${dr.declining ? `
      <div class="oc-decline"><p>Why can't you take it?</p><div>${DECLINE.map((r) => `<button class="chip-btn" data-decline-reason="${esc(r)}">${esc(r)}</button>`).join("")}</div><button class="link-btn" data-decline-cancel>Back</button></div>` : `
      <div class="oc-prep"><span>Ready in</span>${PREP.map((m) => `<button class="chip-btn ${dr.prep === m ? "on" : ""}" data-prep="${m}">${m} min</button>`).join("")}</div>
      <footer class="oc-actions"><button class="btn btn-ghost" data-decline>Decline</button>
        <button class="btn btn-primary" data-accept ${allOut ? "disabled" : ""}>${icon("check", 18)} Accept${dr.out.size ? ` (${dr.out.size} out)` : ""}</button></footer>`}
    </article>`;
  };

  const packCard = (j) => {
    const due = j.acceptedAt + j.prepMins * 6e4;
    const todo = lines(j).filter(([id]) => !j.out.includes(id));
    const left = todo.filter(([id]) => !j.picked.includes(id)).length;
    return `<article class="ocard" data-job="${j.id}">
      ${cardHead(j, `<span class="oc-timer" data-due="${due}" data-label="Ready by ${hhmm(due)}">Ready by ${hhmm(due)}</span>`)}
      <ul class="oc-lines pick">${todo.map(([id, q]) => { const done = j.picked.includes(id); return `
        <li class="${done ? "done" : ""}"><button class="tick" data-pick="${id}" aria-pressed="${done}">${done ? icon("check", 18) : ""}</button><span class="q">${q}×</span><span class="nm">${esc(byId[id].name)}</span></li>`; }).join("")}
        ${j.out.map((id) => byId[id] ? `<li class="out"><span class="tick"></span><span class="q">${j.items[id]}×</span><span class="nm">${esc(byId[id].name)}<small>Out of stock · refunded</small></span></li>` : "").join("")}</ul>
      <footer class="oc-actions"><span class="oc-left">${left ? `${left} still to pack` : `${icon("check", 16)} All packed`}</span>
        <button class="btn btn-primary" data-ready>${icon("bag", 18)} Ready for pickup</button></footer>
    </article>`;
  };

  const driverBox = (j) => {
    const s = L.storeById[j.storeId];
    const d = L.drivers().find((x) => x.id === (j.driverId || (j.offer && j.offer.driverId)));
    const dist = d && d.lat != null ? ` · ${L.fmtKm(L.km(d, s))} away` : "";
    if (j.status === "assigned") return `<div class="drv ok">${icon("truck", 20)}<div><b>${esc(d ? d.name : "Driver")} is on the way${dist}</b><span>Hand the bag to them when they arrive.</span></div></div>`;
    if (j.offer && d) return `<div class="drv wait">${icon("truck", 20)}<div><b>Offered to ${esc(d.name)}${dist}</b><span>Waiting for them to accept · <span data-due="${j.offer.expires}" data-plain>${mmss(j.offer.expires - Date.now())}</span></span></div></div>`;
    const online = L.drivers().filter(L.isOnline).length;
    return `<div class="drv none">${icon("truck", 20)}<div><b>Finding a driver…</b><span>${online ? "All nearby drivers are busy. Trying again shortly." : "No drivers online yet. We'll keep trying."}</span></div></div>`;
  };
  const readyCard = (j) => `<article class="ocard" data-job="${j.id}">${cardHead(j, `<span class="oc-badge">Packed ${hhmm(j.readyAt)}</span>`)}${driverBox(j)}</article>`;
  const outCard = (j) => { const d = L.drivers().find((x) => x.id === j.driverId);
    return `<article class="ocard" data-job="${j.id}">${cardHead(j, `<span class="oc-badge">Collected ${hhmm(j.pickedAt)}</span>`)}<div class="drv ok">${icon("truck", 20)}<div><b>${esc(d ? d.name : "Driver")} is delivering it</b><span>${esc(j.customer)}</span></div></div></article>`; };
  const doneCard = (j) => `<article class="ocard done" data-job="${j.id}">${cardHead(j, j.status === "declined" ? `<span class="oc-badge warn">Declined</span>` : `<span class="oc-badge ok">Delivered ${hhmm(j.deliveredAt)}</span>`)}${j.status === "declined" ? `<p class="oc-subs">${esc(j.declineReason)}</p>` : ""}</article>`;

  /* ---------- Render ---------- */
  // Live database: staff sign in, and their account says which store they work at.
  let authMsg = "";
  const liveGate = () => {
    const u = L.auth.user();
    if (!u) { root.innerHTML = authView({ title: "DanyJ Store", iconName: "store", intro: "Sign in with your store account.", msg: authMsg }); bindAuth(root, { mode: "signin", onDone: (m) => { authMsg = m; render(); } }); return true; }
    const st = L.auth.role().store;
    if (!st) {
      root.innerHTML = `<main class="ops-start"><span class="ops-logo">${icon("store", 30)}</span><h1>Nearly there</h1>
        <p class="ops-note">You're signed in as <b>${esc(u.email)}</b>, but this account isn't linked to a store yet. Ask DanyJ to link it to your store, then reopen this app.</p>
        <button class="link-btn" data-signout>Sign out</button></main>`;
      return true;
    }
    storeId = st;
    return false;
  };
  const render = () => {
    if (L.remote && liveGate()) return;
    if (!storeId) return pickStore();
    if (!started) return startScreen();
    const list = myJobs();
    const [, , f] = TABS.find(([id]) => id === tab);
    const shown = list.filter(f).sort((a, b) => (tab === "done" ? b.created - a.created : a.created - b.created));
    const card = { new: newCard, packing: packCard, ready: readyCard, out: outCard, done: doneCard }[tab];
    const doneToday = list.filter((j) => j.status === "delivered" && isToday(j.deliveredAt));
    root.innerHTML = header(list) + `
      <main class="ops-main">
        ${shown.length ? `<div class="ocards">${shown.map(card).join("")}</div>` : `<div class="ops-empty">${icon(tab === "new" ? "bell" : "bag", 34)}<b>${tab === "new" ? "No new orders" : "Nothing here"}</b><span>${tab === "new" ? "New orders appear here with a chime." : ""}</span></div>`}
        ${tab === "done" && doneToday.length ? `<p class="ops-total">Today: ${doneToday.length} orders delivered · goods ${money(doneToday.reduce((s, j) => s + goods(j), 0))}</p>` : ""}
      </main>`;
    document.title = (list.filter((j) => j.status === "new").length ? `(${list.filter((j) => j.status === "new").length}) ` : "") + "DanyJ Store";
  };

  // Timers update every second without redrawing the cards.
  setInterval(() => {
    if (!started) return;
    const clock = $("[data-clock]"); if (clock) clock.textContent = hhmm(Date.now());
    document.querySelectorAll("[data-due]").forEach((el) => {
      const left = +el.dataset.due - Date.now();
      if ("plain" in el.dataset) el.textContent = mmss(left);
      else if (el.dataset.label) { el.textContent = left > 0 ? `${el.dataset.label} · ${Math.ceil(left / 6e4)} min` : `${el.dataset.label} · late`; el.classList.toggle("late", left <= 0); }
      else { el.textContent = left > 0 ? `Reply in ${mmss(left)}` : "Reply now"; el.classList.toggle("late", left <= 0); }
    });
  }, 1000);

  // Chime while new orders wait, and dispatch upkeep (expired driver offers etc.).
  setInterval(() => {
    if (!started) return;
    L.tick();
    const fresh = myJobs().filter((j) => j.status === "new");
    if (fresh.length && sound) chime();
    fresh.forEach((j) => { if (!seen.has(j.id)) { seen.add(j.id); if (tab !== "new") { tab = "new"; render(); } } });
  }, 4000);

  L.on((k) => {
    if (k === "jobs" || k === "drivers" || k === "auth") render();
    if (k === "error") { const el = document.createElement("div"); el.className = "ops-error"; el.textContent = L.lastError; document.body.appendChild(el); setTimeout(() => el.remove(), 5000); }
  });

  /* ---------- Actions ---------- */
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const d = t.dataset, card = t.closest("[data-job]"), jid = card && card.dataset.job;
    if (d.store) { storeId = d.store; device.set("deviceStore", storeId); render(); }
    else if ("start" in d) { unlockSound(); keepAwake(); started = true; myJobs().forEach((j) => seen.add(j.id)); render(); if (myJobs().some((j) => j.status === "new") && sound) chime(); }
    else if ("switch" in d || "signout" in d) { storeId = null; started = false; device.set("deviceStore", null); if (L.remote) L.auth.signOut(); else render(); }
    else if ("sound" in d) { sound = !sound; L.write("storeSound", sound); render(); }
    else if (d.tab) { tab = d.tab; render(); }
    else if (d.out) { const s = draft[jid].out; s.has(d.out) ? s.delete(d.out) : s.add(d.out); render(); }
    else if (d.prep) { draft[jid].prep = +d.prep; render(); }
    else if ("accept" in d) { L.act.accept(jid, draft[jid].prep, [...draft[jid].out]); delete draft[jid]; tab = "packing"; render(); }
    else if ("decline" in d) { draft[jid].declining = true; render(); }
    else if ("declineCancel" in d) { draft[jid].declining = false; render(); }
    else if (d.declineReason) { L.act.decline(jid, d.declineReason); delete draft[jid]; render(); }
    else if (d.pick) L.act.togglePicked(jid, d.pick);
    else if ("ready" in d) { L.act.ready(jid); tab = "ready"; render(); }
  });

  if (L.remote) root.innerHTML = `<main class="ops-start"><span class="ops-logo">${icon("store", 30)}</span><p>Connecting…</p></main>`;
  L.ready.then(render);
})();
