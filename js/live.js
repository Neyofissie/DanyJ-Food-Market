/* DanyJ Food Market — live order layer shared by the shop, the store tablet app and the driver app.
 *
 * A customer order is split into one "job" per partner store. A job moves through:
 *   new → accepted (store has the goods, packing) → ready (packed, finding a driver)
 *       → assigned (a driver accepted) → picked (on its way) → delivered
 *   or new → declined (store can't do it).
 * When a store marks a job ready, it is offered to the nearest online driver who isn't
 * busy. They have OFFER_SECONDS to accept; a decline or timeout passes it to the next nearest.
 *
 * PREVIEW: everything is kept in this browser's localStorage and synced between tabs, so
 * the shop, store and driver apps can be tried side by side on one computer. For real
 * stores and drivers on their own devices, js/config.js points at the Supabase database and
 * the second half of this file swaps the storage for it (same API, so the apps don't change).
 */
(function () {
  "use strict";
  const D = window.DANYJ;
  const OFFER_SECONDS = 60;     // how long a driver has to accept
  const RESPOND_MINUTES = 5;    // how long a store has to accept or decline
  const ONLINE_WINDOW = 90e3;   // a driver app must check in within this to count as online
  const PICKUP_FEE = 3.5, PER_MILE = 0.75; // driver pay (business case)

  /* ---------- Storage + live sync between tabs ---------- */
  const read = (k, fb) => { try { const v = localStorage.getItem("danyj:" + k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  const listeners = new Set();
  const emit = (k) => listeners.forEach((fn) => { try { fn(k); } catch (e) { /* listener error */ } });
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("danyj-live") : null;
  if (bc) bc.onmessage = (e) => emit(e.data);
  window.addEventListener("storage", (e) => { if (e.key && e.key.startsWith("danyj:")) emit(e.key.slice(6)); });
  const write = (k, v) => { try { localStorage.setItem("danyj:" + k, JSON.stringify(v)); } catch (e) { /* storage full */ } emit(k); if (bc) bc.postMessage(k); };
  const on = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

  /* ---------- Data (cleaned on read: it is untrusted browser storage) ---------- */
  const storeById = Object.fromEntries(D.stores.map((s) => [s.id, s]));
  const STATUSES = ["new", "accepted", "ready", "assigned", "picked", "delivered", "declined"];
  const str = (v, n = 200) => (v == null ? "" : String(v).slice(0, n));
  const num = (v) => (isFinite(Number(v)) ? Number(v) : 0);
  const cleanJob = (j) => ({
    id: str(j.id, 60).replace(/[^a-z0-9-]/gi, ""), orderId: str(j.orderId, 20).replace(/[^A-Za-z0-9]/g, ""),
    storeId: storeById[j.storeId] ? j.storeId : null, status: STATUSES.includes(j.status) ? j.status : "new",
    items: Object.fromEntries(Object.entries(j.items || {}).map(([id, q]) => [D.safeId(id), Math.max(0, parseInt(q, 10) || 0)]).filter(([, q]) => q)),
    out: Array.isArray(j.out) ? j.out.map(D.safeId) : [], picked: Array.isArray(j.picked) ? j.picked.map(D.safeId) : [],
    created: num(j.created), acceptedAt: num(j.acceptedAt), prepMins: num(j.prepMins), readyAt: num(j.readyAt), pickedAt: num(j.pickedAt), deliveredAt: num(j.deliveredAt),
    declineReason: str(j.declineReason, 80), driverId: str(j.driverId, 40) || null, tried: Array.isArray(j.tried) ? j.tried.map((t) => str(t, 40)) : [],
    offer: j.offer && j.offer.driverId ? { driverId: str(j.offer.driverId, 40), expires: num(j.offer.expires) } : null, lastTry: num(j.lastTry),
    customer: str(j.customer, 80), phone: str(j.phone, 30), address: str(j.address, 160), slot: str(j.slot, 80), subs: str(j.subs, 10), noSwap: Array.isArray(j.noSwap) ? j.noSwap.map(D.safeId) : [],
    notes: str(j.notes, 200), safePlace: str(j.safePlace, 60), tip: num(j.tip),
  });
  const jobs = () => read("jobs", []).filter((j) => j && typeof j === "object").map(cleanJob).filter((j) => j.id && j.storeId);
  const saveJobs = (list) => write("jobs", list);
  const updateJob = (id, fn) => { const list = jobs(); const j = list.find((x) => x.id === id); if (!j) return null; fn(j); saveJobs(list); return j; };

  // Demo drivers until real driver accounts exist. Names are placeholders.
  const DEMO_DRIVERS = [
    { id: "d1", name: "Driver 1", vehicle: "Car" }, { id: "d2", name: "Driver 2", vehicle: "Car" },
    { id: "d3", name: "Driver 3", vehicle: "Van" }, { id: "d4", name: "Driver 4", vehicle: "Car" },
  ];
  const drivers = () => {
    const saved = read("drivers", null);
    const list = Array.isArray(saved) && saved.length ? saved : DEMO_DRIVERS.map((d) => ({ ...d, online: false }));
    return list.filter((d) => d && typeof d === "object").map((d) => ({ id: str(d.id, 40).replace(/[^a-z0-9-]/gi, ""), name: str(d.name, 40) || "Driver", vehicle: str(d.vehicle, 20),
      online: !!d.online, lat: d.lat == null ? null : num(d.lat), lng: d.lng == null ? null : num(d.lng), seen: num(d.seen) })).filter((d) => d.id);
  };
  const saveDrivers = (list) => write("drivers", list);
  const updateDriver = (id, patch) => { const list = drivers(); const d = list.find((x) => x.id === id); if (d) Object.assign(d, patch); saveDrivers(list); };
  const isOnline = (d) => d.online && Date.now() - d.seen < ONLINE_WINDOW && d.lat != null;
  const busyDriver = (id, list = jobs()) => list.some((j) => j.driverId === id && (j.status === "assigned" || j.status === "picked"));

  /* ---------- Distance ---------- */
  const km = (a, b) => {
    const R = 6371, r = (x) => (x * Math.PI) / 180;
    const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  const fmtKm = (k) => (k < 1 ? `${Math.round(k * 1000)} m` : `${k.toFixed(1)} km`);

  /* ---------- Creating jobs from a shop order ---------- */
  const byId = Object.fromEntries(D.products.map((p) => [p.id, p]));
  const createJobs = (order) => {
    const groups = {};
    Object.entries(order.items).forEach(([id, q]) => { const p = byId[id]; if (!p) return; (groups[p.store] = groups[p.store] || {})[id] = q; });
    const now = Date.now();
    const fresh = Object.entries(groups).map(([storeId, items], i) => cleanJob({
      id: `j-${order.id}-${storeId}`, orderId: order.id, storeId, status: "new", items, created: now,
      customer: (order.customer || "").split(" ")[0] + ((order.customer || "").split(" ")[1] ? " " + order.customer.split(" ")[1][0] + "." : ""),
      phone: order.phone, address: order.addressLine, safePlace: order.safePlace, notes: order.notes,
      slot: `${new Date(order.slotDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${order.slotTime}`,
      subs: order.subs, noSwap: order.noSwap, tip: i === 0 ? order.tip : 0, // the tip goes to the first driver
    }));
    saveJobs([...fresh, ...jobs()]);
    return fresh;
  };

  /* ---------- Dispatch: nearest available driver ---------- */
  const candidates = (job, list = jobs()) => {
    const s = storeById[job.storeId];
    return drivers().filter((d) => isOnline(d) && !busyDriver(d.id, list) && !job.tried.includes(d.id)
      && !list.some((o) => o.id !== job.id && o.offer && o.offer.driverId === d.id && o.offer.expires > Date.now()))
      .map((d) => ({ ...d, km: km(d, s) })).sort((a, b) => a.km - b.km);
  };
  const offerNext = (job, list) => {
    const next = candidates(job, list)[0];
    job.offer = next ? { driverId: next.id, expires: Date.now() + OFFER_SECONDS * 1000 } : null;
    job.lastTry = Date.now();
  };
  // Run by every open store and driver app: expire offers, retry jobs with no driver yet.
  const tick = () => {
    const list = jobs(); let changed = false;
    list.forEach((j) => {
      if (j.status !== "ready") return;
      if (j.offer && j.offer.expires <= Date.now()) { j.tried.push(j.offer.driverId); offerNext(j, list); changed = true; }
      else if (!j.offer && Date.now() - j.lastTry > 15e3) {
        if (j.tried.length && !candidates(j, list).length) j.tried = []; // everyone said no: ask again from the nearest
        offerNext(j, list); changed = true;
      }
    });
    if (changed) saveJobs(list);
  };

  /* ---------- Actions ---------- */
  const act = {
    accept(id, prepMins, out) { updateJob(id, (j) => { j.status = "accepted"; j.acceptedAt = Date.now(); j.prepMins = prepMins; j.out = out; }); },
    decline(id, reason) { updateJob(id, (j) => { j.status = "declined"; j.declineReason = reason; }); },
    togglePicked(id, itemId) { updateJob(id, (j) => { j.picked = j.picked.includes(itemId) ? j.picked.filter((x) => x !== itemId) : [...j.picked, itemId]; }); },
    ready(id) { const list = jobs(); const j = list.find((x) => x.id === id); if (!j) return; j.status = "ready"; j.readyAt = Date.now(); j.tried = []; offerNext(j, list); saveJobs(list); },
    driverAccept(id, driverId) {
      const list = jobs(); const j = list.find((x) => x.id === id);
      if (!j || j.status !== "ready" || !j.offer || j.offer.driverId !== driverId || j.offer.expires < Date.now() || busyDriver(driverId, list)) return false;
      j.status = "assigned"; j.driverId = driverId; j.offer = null; saveJobs(list); return true;
    },
    driverDecline(id, driverId) { const list = jobs(); const j = list.find((x) => x.id === id); if (!j || !j.offer || j.offer.driverId !== driverId) return; j.tried.push(driverId); offerNext(j, list); saveJobs(list); },
    pickedUp(id, driverId) { updateJob(id, (j) => { if (j.driverId === driverId) { j.status = "picked"; j.pickedAt = Date.now(); } }); },
    delivered(id, driverId) { updateJob(id, (j) => { if (j.driverId === driverId) { j.status = "delivered"; j.deliveredAt = Date.now(); } }); },
  };

  /* ---------- What the customer sees ---------- */
  // 0 placed · 1 being packed · 2 dispatched · 3 delivered · -1 cancelled (every store declined); null = no jobs
  const orderStage = (orderId) => {
    const js = jobs().filter((j) => j.orderId === orderId);
    if (!js.length) return null;
    const live = js.filter((j) => j.status !== "declined");
    if (!live.length) return -1;
    if (live.every((j) => j.status === "delivered")) return 3;
    if (live.some((j) => j.status === "picked" || j.status === "delivered")) return 2;
    if (live.some((j) => j.status !== "new")) return 1;
    return 0;
  };
  const orderJobs = (orderId) => jobs().filter((j) => j.orderId === orderId);

  window.LIVE = { remote: false, ready: Promise.resolve(), auth: null, _emit: emit, on, read, write, jobs, drivers, updateDriver, storeById, cleanJob, isOnline, busyDriver, km, fmtKm, candidates,
    createJobs, tick, act, orderStage, orderJobs, OFFER_SECONDS, RESPOND_MINUTES, PICKUP_FEE, PER_MILE };
})();

/* ---------- Live database (Supabase) ----------
 * When js/config.js names a Supabase project, the same LIVE API is served from the database:
 * reads come from a local copy kept fresh by Realtime, and every action is a server function
 * (see supabase/migrations) that checks who is calling. Prices and dispatch run on the server.
 */
(function () {
  "use strict";
  const C = window.DANYJ_CONFIG || {}, L = window.LIVE;
  if (!C.supabaseUrl || !window.supabase) return; // stay in one-browser preview mode
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "danyj-auth" } });
  let user = null, role = { store: null, driver: null, admin: false }, jobsCache = [], driversCache = [], channel = null;
  let mine = null; // this driver's own online status and position, which this device is the source of
  const emit = L._emit;
  const t = (v) => (v ? Date.parse(v) : 0);

  const toJob = (r) => L.cleanJob({
    id: r.id, orderId: String(r.order_id), storeId: r.store_id, status: r.status, items: r.items, out: r.out_items, picked: r.picked,
    created: t(r.created_at), acceptedAt: t(r.accepted_at), prepMins: r.prep_mins, readyAt: t(r.ready_at), pickedAt: t(r.picked_at), deliveredAt: t(r.delivered_at),
    declineReason: r.decline_reason, driverId: r.driver_id, tried: r.tried, lastTry: t(r.last_try),
    offer: r.offer_driver ? { driverId: r.offer_driver, expires: t(r.offer_expires) } : null,
    customer: r.customer, phone: r.phone, address: r.address, slot: r.slot, subs: r.subs, noSwap: r.no_swap, notes: r.notes, safePlace: r.safe_place, tip: Number(r.tip) || 0,
  });
  const toDriver = (r) => ({ id: String(r.id), name: String(r.name || "Driver").slice(0, 40), vehicle: String(r.vehicle || "").slice(0, 20), approved: !!r.approved,
    online: !!r.online, lat: r.lat == null ? null : Number(r.lat), lng: r.lng == null ? null : Number(r.lng), seen: t(r.seen) });

  const fail = (msg) => { L.lastError = msg; emit("error"); };
  const fetchAll = async () => {
    if (!user) { jobsCache = []; driversCache = []; emit("jobs"); emit("drivers"); return; }
    const [j, d] = await Promise.all([sb.from("jobs").select("*").order("created_at", { ascending: false }).limit(300), sb.from("drivers").select("*")]);
    if (!j.error) jobsCache = j.data.map(toJob).filter((x) => x.id && x.storeId);
    if (!d.error) driversCache = d.data.map(toDriver).map((x) => (mine && user && x.id === user.id ? { ...x, ...mine } : x)); // keep our latest position over the stored one
    emit("jobs"); emit("drivers");
  };
  let timer = null;
  const refetch = () => { clearTimeout(timer); timer = setTimeout(fetchAll, 200); };
  const subscribe = () => {
    if (channel) { sb.removeChannel(channel); channel = null; }
    if (!user) return;
    channel = sb.channel("danyj-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "jobs" }, refetch)
      .on("postgres_changes", { event: "*", schema: "public", table: "drivers" }, refetch)
      .subscribe();
  };
  setInterval(() => { if (user && document.visibilityState === "visible") fetchAll(); }, 20000); // safety net if Realtime drops

  const loadRole = async () => {
    role = { store: null, driver: null, admin: false };
    if (!user) return;
    const [s, d, a, st] = await Promise.all([
      sb.from("store_staff").select("store_id").eq("user_id", user.id).maybeSingle(),
      sb.from("drivers").select("*").eq("id", user.id).maybeSingle(),
      sb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle(),
      sb.from("stores").select("*"),
    ]);
    role.store = s.data ? s.data.store_id : null;
    role.admin = !!a.data;
    if (st.data) st.data.forEach((r) => { L.storeById[r.id] = { id: r.id, name: r.name, area: r.area, lat: Number(r.lat), lng: Number(r.lng) }; });
    role.driver = d.data ? toDriver(d.data) : null;
    // A driver who signed up (and confirmed their email) is registered on first sign-in.
    const meta = user.user_metadata || {};
    if (!role.driver && meta.app === "driver") {
      const r = await sb.rpc("register_driver", { p_name: meta.name || "", p_vehicle: meta.vehicle || "" });
      if (!r.error) { const again = await sb.from("drivers").select("*").eq("id", user.id).maybeSingle(); role.driver = again.data ? toDriver(again.data) : null; }
    }
  };
  const setUser = async (u) => { user = u; mine = null; await loadRole(); await fetchAll(); subscribe(); emit("auth"); };
  const ready = sb.auth.getSession().then(({ data }) => setUser(data.session ? data.session.user : null));
  sb.auth.onAuthStateChange((ev, session) => { const nu = session ? session.user : null; if ((nu && nu.id) !== (user && user.id)) setUser(nu); });

  const rpc = async (fn, args, okMsg) => { const r = await sb.rpc(fn, args); if (r.error) { fail(r.error.message); } await fetchAll(); return r.error ? null : (r.data == null ? okMsg : r.data); };

  // Driver location/online status: sent at most every 8 seconds unless going on/offline.
  let lastSent = 0, sendTimer = null;
  const sendDriver = () => { if (!mine) return; lastSent = Date.now();
    sb.rpc("driver_update", { p_online: mine.online, p_lat: mine.lat, p_lng: mine.lng }).then((r) => { if (r.error) fail(r.error.message); }); };

  const busy = (id) => jobsCache.some((j) => j.driverId === id && (j.status === "assigned" || j.status === "picked"));
  Object.assign(L, {
    remote: true, sb, ready,
    jobs: () => jobsCache,
    drivers: () => driversCache,
    busyDriver: busy,
    isOnline: (d) => d.online && d.approved !== false && Date.now() - d.seen < 90e3 && d.lat != null,
    updateDriver(id, patch) {
      const me = driversCache.find((x) => x.id === id); if (!me || !user || id !== user.id) return;
      if (!mine) mine = { online: me.online, lat: me.lat, lng: me.lng };
      const toggled = "online" in patch && patch.online !== mine.online;
      ["online", "lat", "lng"].forEach((k) => { if (k in patch) mine[k] = patch[k]; });
      Object.assign(me, mine, { seen: Date.now() }); emit("drivers");
      clearTimeout(sendTimer);
      if (toggled || Date.now() - lastSent > 8000) sendDriver(); else { sendTimer = setTimeout(sendDriver, 8000 - (Date.now() - lastSent)); }
    },
    tick: (() => { let last = 0; return () => { if (user && (role.store || role.driver) && Date.now() - last > 5000) { last = Date.now(); sb.rpc("dispatch_tick").then(() => {}); } }; })(),
    act: {
      accept: (id, prep, out) => rpc("store_accept", { p_job: id, p_prep: prep, p_out: out }),
      decline: (id, reason) => rpc("store_decline", { p_job: id, p_reason: reason }),
      togglePicked: (id, item) => rpc("store_toggle_pick", { p_job: id, p_item: item }),
      ready: (id) => rpc("store_ready", { p_job: id }),
      driverAccept(id) { rpc("driver_accept", { p_job: id }).then((ok) => { if (ok === false) fail("Sorry, that delivery has gone to another driver."); }); return true; },
      driverDecline: (id) => rpc("driver_decline", { p_job: id }),
      pickedUp: (id) => rpc("driver_picked", { p_job: id }),
      delivered: (id) => rpc("driver_delivered", { p_job: id }),
    },
    // Customer checkout: the server prices the order and creates the store jobs. Returns the order number.
    async createJobs(order) {
      if (!user) throw new Error("Please sign in again to place your order.");
      const d = new Date(order.slotDate), localDay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; // the customer's calendar day, not UTC
      const r = await sb.rpc("place_order", { p: { items: order.items, slot_date: localDay, slot_time: order.slotTime, tip: String(order.tip || 0),
        customer_name: order.customer, phone: order.phone, address: order.addressLine, safe_place: order.safePlace, notes: order.notes, subs: order.subs, no_swap: order.noSwap } });
      if (r.error) throw new Error(r.error.message);
      await fetchAll();
      return String(r.data);
    },
    orderJobs: (orderId) => jobsCache.filter((j) => j.orderId === String(orderId)),
    orderStage(orderId) {
      const js = jobsCache.filter((j) => j.orderId === String(orderId));
      if (!js.length) return null;
      const live = js.filter((j) => j.status !== "declined");
      if (!live.length) return -1;
      if (live.every((j) => j.status === "delivered")) return 3;
      if (live.some((j) => j.status === "picked" || j.status === "delivered")) return 2;
      if (live.some((j) => j.status !== "new")) return 1;
      return 0;
    },
    auth: {
      user: () => user,
      role: () => role,
      async signIn(email, password) { const r = await sb.auth.signInWithPassword({ email, password }); if (r.error) throw new Error(r.error.message); await setUser(r.data.user); return r.data.user; },
      async signUp(email, password, meta) {
        const r = await sb.auth.signUp({ email, password, options: { data: meta, emailRedirectTo: location.href.split("#")[0] } });
        if (r.error) throw new Error(r.error.message);
        if (r.data.session) await setUser(r.data.user);
        return { needsConfirm: !r.data.session };
      },
      async signOut() { await sb.auth.signOut(); await setUser(null); },
    },
  });
})();
