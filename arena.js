// Arena profile. XP comes from active playtime: 10 XP per minute you're actually playing.
// Saved in this browser, and synced to the shared leaderboard when the site is live.
(function () {
  // Page tag + desktop stylesheet, so every page gets the wide layout from one file.
  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  document.documentElement.classList.add("pg-" + (page === "index" ? "hub" : page));
  if (!document.querySelector('link[href="wide.css"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "wide.css"; document.head.appendChild(l); }
  // ---- Music: one ElevenLabs track per screen. Browsers block autoplay, so it starts on the first tap or key. ----
  const TRACK = { index: "menu", clash: "clash", warden: "warden", floor: "floor" }[page];
  if (TRACK) {
    const MKEY = "arena.music", LEVEL = TRACK === "menu" ? 0.32 : 0.26;
    let on = true; try { on = localStorage.getItem(MKEY) !== "off"; } catch {}
    const audio = new Audio(); audio.loop = true; audio.preload = "auto";
    // Volume control: iPhones ignore audio.volume, so use a Web Audio gain there instead.
    let gain = null, actx = null;
    const fixedVolume = (() => { const v = audio.volume; audio.volume = 0.5; const ro = audio.volume !== 0.5; audio.volume = v; return ro; })();
    if (fixedVolume) audio.crossOrigin = "anonymous";
    audio.src = "/api/music?n=" + TRACK;
    const setVol = v => { v = Math.max(0, Math.min(1, v)); if (gain) gain.gain.value = v; else audio.volume = v; };
    const getVol = () => (gain ? gain.gain.value : audio.volume);
    let fadeT = null;
    const fadeTo = (to, then) => {
      clearInterval(fadeT);
      fadeT = setInterval(() => {
        const v = getVol(), step = 0.02 * Math.sign(to - v);
        if (Math.abs(to - v) <= 0.02) { setVol(to); clearInterval(fadeT); if (then) then(); } else setVol(v + step);
      }, 40);
    };
    const play = () => {
      if (!on || document.visibilityState !== "visible") return;
      try {
        if (fixedVolume && !actx && (window.AudioContext || window.webkitAudioContext)) {
          actx = new (window.AudioContext || window.webkitAudioContext)();
          gain = actx.createGain(); gain.gain.value = 0;
          actx.createMediaElementSource(audio).connect(gain).connect(actx.destination);
        }
        if (actx && actx.state === "suspended") actx.resume();
      } catch {}
      if (!gain) audio.volume = audio.paused ? 0 : audio.volume;
      const p = audio.play(); if (p && p.catch) p.catch(() => {});
      fadeTo(LEVEL);
    };
    const stop = () => fadeTo(0, () => audio.pause());
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "music-btn";
    const label = () => { btn.innerHTML = `♪ <span class="mt">Music </span>${on ? "on" : "off"}`; btn.setAttribute("aria-pressed", String(on)); btn.title = on ? "Turn the music off" : "Turn the music on"; };
    label();
    btn.addEventListener("click", e => { e.stopPropagation(); on = !on; try { localStorage.setItem(MKEY, on ? "on" : "off"); } catch {} label(); if (on) play(); else stop(); btn.blur(); });
    const first = e => { if (e.target === btn) return; ["pointerdown", "keydown"].forEach(t => removeEventListener(t, first, true)); play(); };
    ["pointerdown", "keydown"].forEach(t => addEventListener(t, first, true));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (!audio.paused || getVol() > 0) play(); } else audio.pause(); });
    const mount = () => {
      const ref = document.querySelector(".ref");
      if (ref) ref.prepend(btn);
      else { const top = document.querySelector(".top"); if (top) top.insertBefore(btn, top.lastElementChild); }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  }

  const KEY = "arena.profile.v2";
  const RANKS = [
    { name: "Bronze", xp: 0 }, { name: "Silver", xp: 100 }, { name: "Gold", xp: 300 },
    { name: "Platinum", xp: 600 }, { name: "Diamond", xp: 1000 }, { name: "Champion", xp: 1600 },
  ];
  const SECS_PER_XP = 6;      // 10 XP per active minute
  const IDLE_AFTER = 20;      // seconds without input before the clock pauses
  const API = "/api/leaderboard";
  const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 24);
  const blank = () => ({ id: newId(), name: "Player", xp: 0, secs: 0, w: 0, l: 0, d: 0, history: [] });

  // Only the head-to-head duels keep a win/loss record. One More Floor is a solo run:
  // getting caught isn't a loss to anyone, so it is logged as "played".
  const ranked = game => /clash|warden/i.test(String(game || ""));

  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY));
      if (p && typeof p.xp === "number") {
        if (!p.id) p.id = newId();
        if (typeof p.secs !== "number") p.secs = 0;
        if (!Array.isArray(p.history)) p.history = [];
        // Undo any win/loss/draw that an older version counted for a solo game.
        if (!p.soloFix) {
          p.history.forEach(h => {
            if (ranked(h.game)) return;
            if (h.result === "win" && p.w > 0) p.w--;
            else if (h.result === "loss" && p.l > 0) p.l--;
            else if (h.result === "draw" && p.d > 0) p.d--;
            if (h.result === "win" || h.result === "loss" || h.result === "draw") h.result = "played";
          });
          p.soloFix = true;
        }
        return p;
      }
    } catch {}
    return Object.assign(blank(), { soloFix: true });
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; } }
  function rankOf(xp) {
    let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
    const next = RANKS[i + 1] || null;
    return { name: RANKS[i].name, floor: RANKS[i].xp, next: next ? next.name : null, nextXp: next ? next.xp : null };
  }
  function fmtTime(s) {
    const m = Math.floor(s / 60), h = Math.floor(m / 60);
    return h ? `${h}h ${m % 60}m` : m ? `${m}m` : `${Math.floor(s)}s`;
  }
  function toast(text) {
    let t = document.getElementById("arenaToast");
    if (!t) {
      t = document.createElement("div"); t.id = "arenaToast";
      t.style.cssText = "position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#000;color:#fff;padding:12px 18px;font:600 15px/1.2 Archivo,system-ui,sans-serif;z-index:99;max-width:90vw;text-align:center;transition:opacity .3s;pointer-events:none";
      document.body.appendChild(t);
    }
    t.textContent = text; t.style.opacity = "1";
    clearTimeout(t._h); t._h = setTimeout(() => (t.style.opacity = "0"), 2600);
  }

  // ---- Playtime clock ----
  const clock = { game: null, lastInput: 0, pending: 0, matchXp: 0, timer: null };
  function bank(force) {
    // Turn pending active seconds into XP. Whole XP only; the remainder carries over.
    const gained = Math.floor(clock.pending / SECS_PER_XP);
    if (!gained && !force) return 0;
    const p = load(), before = rankOf(p.xp).name;
    p.xp += gained; p.secs += gained * SECS_PER_XP;
    clock.pending -= gained * SECS_PER_XP; clock.matchXp += gained;
    save(p);
    const after = rankOf(p.xp).name;
    if (after !== before) toast(`Ranked up to ${after}`);
    if (gained) { if (p.named) sync(); else if (!clock.nagged) { clock.nagged = true; setTimeout(() => toast("Pick a name on the home page to join the leaderboard"), 2700); } }
    return gained;
  }
  function track(game) {
    clock.game = game;
    const poke = () => { clock.lastInput = Date.now(); };
    ["keydown", "pointerdown", "touchstart"].forEach(e => addEventListener(e, poke, { passive: true }));
    clearInterval(clock.timer);
    clock.timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - clock.lastInput > IDLE_AFTER * 1000) return;
      clock.pending++;
      if (clock.pending >= 60) bank(); // bank every active minute
    }, 1000);
    addEventListener("pagehide", () => bank(true));
    // Alt-tab while holding a key means the game never hears the key go up. Release them all.
    addEventListener("blur", () => ["a", "d", "w", "s", "j", "k", "l", "x", "z", "c", " ", "Shift", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]
      .forEach(key => dispatchEvent(new KeyboardEvent("keyup", { key }))));
    // Phones: fast taps or two thumbs on the touch pad must not zoom the page.
    // Pointer events still reach the pad; only the browser's own gestures are stopped.
    const onPad = e => e.target && e.target.closest && e.target.closest(".pad");
    document.addEventListener("touchstart", e => { if (onPad(e) && e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener("touchmove", e => { if (onPad(e) && e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener("touchend", e => {
      const pad = onPad(e);
      if (!pad || !e.cancelable) return;
      e.preventDefault();
      // Buttons that act on click (not on press) lose their click once the touch is cancelled, so fire it here
      const b = e.target.closest("button[data-k='use'],button[data-k='drop']");
      if (b) b.click();
    }, { passive: false });
    ["gesturestart", "gesturechange"].forEach(ev => document.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
    document.addEventListener("contextmenu", e => { if (onPad(e)) e.preventDefault(); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") bank(true); });
  }
  function isActive() { return !!clock.game && Date.now() - clock.lastInput <= IDLE_AFTER * 1000; }

  // A match ended. XP already came from playtime; this logs the result and what the match earned.
  // result: "win" | "loss" | "draw" | "played". Only CLASH and WARDEN change the win/loss record.
  function award(game, result, _ignored, label) {
    bank(true);
    const p = load(), xp = clock.matchXp;
    clock.matchXp = 0;
    const counted = ranked(game) ? result : "played";
    if (counted === "win") p.w++; else if (counted === "loss") p.l++; else if (counted === "draw") p.d++;
    p.history.unshift({ game, result: counted, xp, label: label || "", at: Date.now() }); p.history = p.history.slice(0, 10);
    const saved = save(p);
    toast(saved ? `+${xp} XP from playtime · ${rankOf(p.xp).name}` : "Profile can't be saved in this browser");
  }

  // ---- Leaderboard ----
  let syncing = null, again = false;
  async function sync() {
    if (location.protocol === "file:" || !load().named) return null;
    if (syncing) { again = true; return syncing; }
    const p = load();
    syncing = fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: p.id, name: p.name, xp: p.xp, secs: p.secs }), keepalive: true })
      .then(r => r.ok ? r.json() : null).catch(() => null)
      .finally(() => { syncing = null; if (again) { again = false; sync(); } });
    return syncing;
  }
  async function board() {
    if (location.protocol === "file:") return null;
    try { const r = await fetch(`${API}?id=${encodeURIComponent(load().id)}`, { cache: "no-store" }); return r.ok ? await r.json() : null; } catch { return null; }
  }

  function setName(n) {
    const name = String(n || "").replace(/[^\p{L}\p{N} _.\-]/gu, "").trim().slice(0, 20);
    if (name.length < 2) return false;
    const p = load(); p.name = name; p.named = true; save(p); sync(); return true;
  }
  window.Arena = { setName, load, save, rankOf, award, track, isActive, sync, board, fmtTime, RANKS, SECS_PER_XP };
})();
