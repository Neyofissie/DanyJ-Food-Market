/* DanyJ Driver — the phone app drivers use to take deliveries.
 * Going online shares the phone's location. When a store marks an order ready, the nearest
 * free driver gets an offer with a countdown: accept it, or it passes to the next nearest.
 * An accepted job walks through: go to the store → collected → go to the customer → delivered.
 */
(function () {
  "use strict";
  const D = window.DANYJ, L = window.LIVE, { authView, bindAuth, device, $, esc, money, byId, icon, mmss, hhmm, isToday, unlockSound, chime, keepAwake, mapsTo } = window.OPS;
  const root = $("#app");

  // Which driver uses this phone. PREVIEW: a real version signs drivers in with their own account.
  let me = device.get("deviceDriver");
  if (!L.drivers().some((d) => d.id === me)) me = null;
  let locMode = device.get("driverLoc") || "gps"; // "gps", or a store id to pretend to be near it (for testing)
  let watch = null, gpsError = "";
  let lastOffer = null;

  const self = () => L.drivers().find((d) => d.id === me);
  const myOffer = () => L.jobs().find((j) => j.status === "ready" && j.offer && j.offer.driverId === me && j.offer.expires > Date.now());
  const myJob = () => L.jobs().find((j) => j.driverId === me && (j.status === "assigned" || j.status === "picked"));
  const items = (j) => Object.entries(j.items).filter(([id]) => byId[id] && !j.out.includes(id)).reduce((s, [, q]) => s + q, 0);
  const postcodeArea = (addr) => { const m = String(addr).match(/([A-Z]{1,2}\d[A-Z\d]?)\s*\d[A-Z]{2}\s*$/i); return m ? m[1].toUpperCase() : "Customer"; };

  /* ---------- Location ---------- */
  const setPos = (lat, lng) => L.updateDriver(me, { lat, lng, seen: Date.now() });
  const startLocation = () => {
    stopLocation();
    if (locMode !== "gps") { const s = L.storeById[locMode]; setPos(s.lat + 0.004, s.lng + 0.006); return; } // about 500 m from that store
    if (!navigator.geolocation) { gpsError = "This phone can't share its location."; return; }
    watch = navigator.geolocation.watchPosition((p) => { gpsError = ""; setPos(p.coords.latitude, p.coords.longitude); },
      () => { gpsError = "Location is off. Allow location for this app so stores can find you."; render(); }, { enableHighAccuracy: true, maximumAge: 15000 });
  };
  const stopLocation = () => { if (watch != null && navigator.geolocation) navigator.geolocation.clearWatch(watch); watch = null; };
  setInterval(() => { const d = self(); if (d && d.online) L.updateDriver(me, { seen: Date.now() }); }, 15000); // heartbeat

  /* ---------- Screens ---------- */
  const pickDriver = () => {
    root.innerHTML = `
      <main class="ops-start">
        <span class="ops-logo">${icon("truck", 30)}</span>
        <h1>DanyJ Driver</h1>
        <p>Who's driving?</p>
        <div class="store-pick">${L.drivers().map((d) => `<button data-driver="${d.id}"><b>${esc(d.name)}</b><span>${esc(d.vehicle)}</span></button>`).join("")}</div>
        <p class="ops-hint">Preview: each driver will sign in with their own account once the live system is connected.</p>
      </main>`;
  };

  const offerView = (j) => {
    const s = L.storeById[j.storeId], d = self();
    const dist = d && d.lat != null ? L.km(d, s) : null;
    return `<main class="offer" role="alertdialog" aria-labelledby="offer-h">
      <div class="offer-ring"><span data-due="${j.offer.expires}">${mmss(j.offer.expires - Date.now())}</span></div>
      <h1 id="offer-h">New delivery</h1>
      <div class="offer-card">
        <div class="leg">${icon("store", 20)}<div><b>${esc(s.name)}</b><span>${esc(s.area)}${dist != null ? ` · ${L.fmtKm(dist)} from you` : ""}</span></div></div>
        <div class="leg">${icon("pin", 20)}<div><b>Deliver to ${esc(postcodeArea(j.address))}</b><span>${items(j)} items · ${esc(j.slot)}</span></div></div>
        <div class="pay"><b>${money(L.PICKUP_FEE + j.tip)}</b><span>+ ${money(L.PER_MILE)} a mile${j.tip ? ` · includes ${money(j.tip)} tip` : ""}</span></div>
      </div>
      <div class="offer-actions"><button class="btn btn-ghost big-btn" data-decline>Decline</button><button class="btn btn-primary big-btn" data-accept>${icon("check", 22)} Accept</button></div>
    </main>`;
  };

  const jobView = (j) => {
    const s = L.storeById[j.storeId], picked = j.status === "picked";
    const ready = true; // stores only offer a job once it's packed
    return `<main class="job">
      <ol class="job-steps"><li class="${picked ? "done" : "now"}">Collect</li><li class="${picked ? "now" : ""}">Deliver</li></ol>
      ${!picked ? `
      <section class="job-card">
        <span class="job-kicker">${icon("store", 16)} Collect from</span>
        <h2>${esc(s.name)}</h2><p>${esc(s.area)}</p>
        <p class="job-note">${icon("bag", 16)} Order #${esc(j.orderId)} · ${items(j)} items ${ready ? "· packed and ready" : ""}</p>
        <a class="btn btn-ghost btn-block" href="${mapsTo(s.lat + "," + s.lng)}" target="_blank" rel="noopener">${icon("nav", 18)} Navigate to store</a>
        <button class="btn btn-primary btn-block big-btn" data-picked>${icon("check", 20)} I've collected it</button>
      </section>` : `
      <section class="job-card">
        <span class="job-kicker">${icon("pin", 16)} Deliver to</span>
        <h2>${esc(j.customer || "Customer")}</h2><p>${esc(j.address)}</p>
        ${j.safePlace ? `<p class="job-note">If they're out: <b>${esc(j.safePlace)}</b></p>` : ""}
        ${j.notes ? `<p class="job-note">Note: ${esc(j.notes)}</p>` : ""}
        <div class="job-row"><a class="btn btn-ghost" href="${mapsTo(j.address)}" target="_blank" rel="noopener">${icon("nav", 18)} Navigate</a>
          ${j.phone ? `<a class="btn btn-ghost" href="tel:${esc(j.phone.replace(/\s/g, ""))}">${icon("phone", 18)} Call</a>` : ""}</div>
        <button class="btn btn-primary btn-block big-btn" data-delivered>${icon("check", 20)} Delivered</button>
      </section>`}
    </main>`;
  };

  const homeView = () => {
    const d = self();
    const done = L.jobs().filter((j) => j.driverId === me && j.status === "delivered" && isToday(j.deliveredAt));
    return `<main class="drv-home">
      <button class="go-btn ${d.online ? "on" : ""}" data-online>${icon("power", 26)}<b>${d.online ? "You're online" : "Go online"}</b><span>${d.online ? "Waiting for deliveries near you" : "Start receiving delivery offers"}</span></button>
      ${d.online && gpsError ? `<p class="ops-warn">${esc(gpsError)}</p>` : ""}
      <label class="loc-pick">Location <select data-loc>
        <option value="gps" ${locMode === "gps" ? "selected" : ""}>This phone's GPS</option>
        ${D.stores.map((s) => `<option value="${s.id}" ${locMode === s.id ? "selected" : ""}>Testing: near ${esc(s.name)}</option>`).join("")}
      </select></label>
      <section class="earn"><h2>Today</h2>
        <div class="earn-row"><div><b>${done.length}</b><span>deliveries</span></div><div><b>${money(done.reduce((s, j) => s + L.PICKUP_FEE + j.tip, 0))}</b><span>pickup fees and tips</span></div></div>
        <p class="ops-hint">Mileage (${money(L.PER_MILE)} a mile) is added from each route. Paid weekly.</p>
        ${done.length ? `<ul class="earn-list">${done.map((j) => `<li><span>${hhmm(j.deliveredAt)} · ${esc(L.storeById[j.storeId].name)}</span><b>${money(L.PICKUP_FEE + j.tip)}</b></li>`).join("")}</ul>` : ""}
      </section>
    </main>`;
  };

  // Live database: drivers sign up or in; DanyJ approves new drivers before they get offers.
  let authMode = "signin", authMsg = "";
  const liveGate = () => {
    const u = L.auth.user();
    if (!u) {
      me = null;
      root.innerHTML = authView({ title: "DanyJ Driver", iconName: "truck", intro: "Deliver for DanyJ: sign in, or create your driver account.", signup: true, mode: authMode, msg: authMsg });
      root.querySelectorAll("[data-auth-mode]").forEach((b) => b.addEventListener("click", () => { authMode = b.dataset.authMode; authMsg = ""; render(); }));
      bindAuth(root, { mode: authMode, meta: { app: "driver" }, onDone: (m) => { authMsg = m; if (m) authMode = "signin"; render(); } });
      return true;
    }
    const row = L.drivers().find((x) => x.id === u.id) || L.auth.role().driver;
    if (!row || !row.approved) {
      root.innerHTML = `<main class="ops-start"><span class="ops-logo">${icon("truck", 30)}</span><h1>${row ? "Thanks, " + esc(row.name) : "Almost there"}</h1>
        <p class="ops-note">${row ? "Your driver account is waiting for DanyJ to check your licence and insurance and approve you. This page will update by itself once you're approved." : "Your account is signed in but isn't a driver account. Create one with the New driver tab, or ask DanyJ for help."}</p>
        <button class="link-btn" data-switch>Sign out</button></main>`;
      return true;
    }
    if (me !== u.id) { me = u.id; if (self() && self().online) startLocation(); }
    return false;
  };
  const render = () => {
    if (L.remote && liveGate()) return;
    if (!me) return pickDriver();
    const d = self(), offer = d.online ? myOffer() : null, job = myJob();
    root.innerHTML = `
      <header class="ops-top drv-top"><div class="ops-brand"><span class="ops-logo sm">${icon("truck", 18)}</span><div><b>${esc(d.name)}</b><small>${d.online ? "Online" : "Offline"}</small></div></div>
        <button class="link-btn light" data-switch>${L.remote ? "Sign out" : "Switch"}</button></header>
      ${job ? jobView(job) : offer ? offerView(offer) : homeView()}`;
    if (offer && offer.id !== lastOffer) { lastOffer = offer.id; chime(); }
  };

  setInterval(() => {
    document.querySelectorAll("[data-due]").forEach((el) => { el.textContent = mmss(+el.dataset.due - Date.now()); });
    if (me) L.tick();
    const d = me && self();
    if (d && d.online && myOffer()) chime(); // keep chiming until they answer
    if ($(".offer") && !myOffer()) render(); // offer expired or was taken
    else if (!$(".offer") && !$(".job") && d && d.online && myOffer()) render();
  }, 3000);
  setInterval(() => document.querySelectorAll("[data-due]").forEach((el) => { el.textContent = mmss(+el.dataset.due - Date.now()); }), 1000);
  L.on((k) => {
    if (k === "jobs" || k === "auth" || (k === "drivers" && (!me || L.remote))) render();
    if (k === "error") { const el = document.createElement("div"); el.className = "ops-error"; el.textContent = L.lastError; document.body.appendChild(el); setTimeout(() => el.remove(), 5000); }
  });

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const dd = t.dataset;
    if (dd.driver) { me = dd.driver; device.set("deviceDriver", me); render(); }
    else if ("switch" in dd) { if (me && self()) L.updateDriver(me, { online: false }); stopLocation(); me = null; device.set("deviceDriver", null); if (L.remote) L.auth.signOut(); else render(); }
    else if ("online" in dd) {
      const on = !self().online; unlockSound();
      L.updateDriver(me, { online: on, seen: Date.now() });
      if (on) { keepAwake(); startLocation(); } else stopLocation();
      render();
    }
    else if ("accept" in dd) { const j = myOffer(); if (j && !L.act.driverAccept(j.id, me)) alert("Sorry, that offer has gone."); render(); }
    else if ("decline" in dd) { const j = myOffer(); if (j) L.act.driverDecline(j.id, me); render(); }
    else if ("picked" in dd) { const j = myJob(); if (j) L.act.pickedUp(j.id, me); render(); }
    else if ("delivered" in dd) { const j = myJob(); if (j) L.act.delivered(j.id, me); render(); }
  });
  root.addEventListener("change", (e) => {
    if (e.target.dataset.loc != null) { locMode = e.target.value; device.set("driverLoc", locMode); if (self().online) startLocation(); render(); }
  });

  // Resume where we left off after a reload.
  if (L.remote) root.innerHTML = `<main class="ops-start"><span class="ops-logo">${icon("truck", 30)}</span><p>Connecting…</p></main>`;
  L.ready.then(() => { if (!L.remote && me && self() && self().online) startLocation(); render(); });
})();
