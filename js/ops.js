/* DanyJ Food Market — helpers shared by the store tablet app and the driver app. */
(function () {
  "use strict";
  const D = window.DANYJ;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0);
  const byId = Object.fromEntries(D.allProducts.map((p) => [p.id, p]));
  const ICONS = {
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19l7-7"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    off: '<path d="M6 8a6 6 0 0 1 9.3-5"/><path d="M18 8c0 7 3 9 3 9H9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
    nav: '<path d="m3 11 19-9-9 19-2-8-8-2z"/>', bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    swap: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>', store: '<path d="m2 7 4.4-4.4A2 2 0 0 1 7.8 2h8.4a2 2 0 0 1 1.4.6L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2 2 0 0 1-2-2Z"/>',
  };
  const icon = (n, s = 20) => `<svg class="icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const hhmm = (t) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const isToday = (t) => new Date(t).toDateString() === new Date().toDateString();

  // Alert sound: a two-tone chime made with Web Audio (browsers only allow sound after a tap,
  // so each app has a "Start" button that unlocks it).
  let ctx = null;
  const unlockSound = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch (e) { ctx = null; } };
  const chime = () => {
    if (!ctx) return;
    [[880, 0], [1175, 0.18], [880, 0.5], [1175, 0.68]].forEach(([f, t]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + t;
      o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.35, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
      o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.18);
    });
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  };

  // Keep the screen on while the app is open (where the browser supports it).
  let lock = null;
  const keepAwake = async () => { try { if ("wakeLock" in navigator && document.visibilityState === "visible") lock = await navigator.wakeLock.request("screen"); } catch (e) { lock = null; } };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && lock !== null) keepAwake(); });

  // Which store/driver this device is. Kept per tab too, so several can be tried side by side in one browser.
  const device = {
    get(k) { try { const v = sessionStorage.getItem("danyj:" + k); if (v) return JSON.parse(v); } catch (e) { /* blocked */ } return window.LIVE.read(k, null); },
    set(k, v) { try { sessionStorage.setItem("danyj:" + k, JSON.stringify(v)); } catch (e) { /* blocked */ } window.LIVE.write(k, v); },
  };
  // Sign-in (and, for drivers, sign-up) screen used when the live database is connected.
  const authView = ({ title, iconName, intro, signup, mode = "signin", msg = "" }) => `
    <main class="ops-start">
      <span class="ops-logo">${icon(iconName, 30)}</span>
      <h1>${esc(title)}</h1>
      <p>${esc(intro)}</p>
      ${signup ? `<div class="auth-switch"><button class="${mode === "signin" ? "on" : ""}" data-auth-mode="signin">Sign in</button><button class="${mode === "signup" ? "on" : ""}" data-auth-mode="signup">New driver</button></div>` : ""}
      <form class="ops-form" id="ops-auth" novalidate>
        ${mode === "signup" ? `<label>Your name<input name="name" autocomplete="name" required maxlength="40"></label>
        <label>Vehicle<select name="vehicle"><option>Car</option><option>Van</option><option>Motorbike</option><option>Bicycle</option></select></label>` : ""}
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Password<input name="password" type="password" autocomplete="${mode === "signup" ? "new-password" : "current-password"}" minlength="8" required></label>
        <p class="ops-msg" role="alert">${esc(msg)}</p>
        <button class="btn btn-primary big-btn" type="submit">${mode === "signup" ? "Create driver account" : "Sign in"}</button>
      </form>
    </main>`;
  // Reads the form, signs in or up, and reports back. onDone(result) re-renders.
  const bindAuth = (root, { mode, meta, onDone }) => {
    const form = root.querySelector("#ops-auth"); if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form), out = form.querySelector(".ops-msg"), btn = form.querySelector("button[type=submit]");
      const email = String(f.get("email") || "").trim(), password = String(f.get("password") || "");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return (out.textContent = "Enter a valid email address.");
      if (password.length < 8) return (out.textContent = "Passwords need at least 8 characters.");
      btn.disabled = true; out.textContent = "";
      try {
        if (mode === "signup") {
          const name = String(f.get("name") || "").trim();
          if (!name) { btn.disabled = false; return (out.textContent = "Enter your name."); }
          const r = await window.LIVE.auth.signUp(email, password, { ...meta, name, vehicle: f.get("vehicle") });
          onDone(r.needsConfirm ? "Check your email and tap the link to confirm, then sign in here." : "");
        } else { await window.LIVE.auth.signIn(email, password); onDone(""); }
      } catch (er) { btn.disabled = false; out.textContent = /invalid login/i.test(er.message) ? "That email and password don't match." : er.message; }
    });
  };
  const mapsTo = (dest) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;

  window.OPS = { authView, bindAuth, device, $, esc, money, byId, icon, mmss, hhmm, isToday, unlockSound, chime, keepAwake, mapsTo };
})();
