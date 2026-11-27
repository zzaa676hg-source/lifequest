/* =========================================================================
   LifeQuest — shared UI: pixel icons, HUD, navigation, sound, toasts,
   modals and the reward celebration sequence. Loaded on every page.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- pixel icon sprites (8x8) ---------- */
  var PAL = {
    K: "#1d1d1d", W: "#f5f5f5", R: "#d8322f", r: "#ff8a80", D: "#7a1717", G: "#5bbf3a", g: "#2f7a1f",
    L: "#a8f07a", Y: "#f7d33c", y: "#b8860b", O: "#f08a24", B: "#8b5a2b", b: "#5c3a1a", S: "#b0b0b0",
    s: "#5e5e5e", C: "#6ff0ea", c: "#1a9c9c", P: "#a24bdf", p: "#5e2391", U: "#3a78d8", u: "#1f3f8a", T: "#e8d3a2"
  };
  var ICONS = {
    grass:   ["GGGGGGGG", "GLGGGLGG", "gGgBgGgB", "BBbBBBbB", "BbBBbBBB", "BBBBBBbB", "BbBBBBBB", "BBBbBBBB"],
    scroll:  ["BTTTTTTB", ".TTTTTT.", ".TKKKKT.", ".TTTTTT.", ".TKKKTT.", ".TTTTTT.", ".TKKKKT.", "BTTTTTTB"],
    shirt:   [".UU..UU.","UUUWWUUU", "UUUUUUUU", ".UUUUUU.", "..UUUU..", "..UUUU..", "..UUUU..", "..uuuu.."],
    trophy:  ["YYYYYYYY", "YWYYYYyY", ".YWYYyY.", "..YYYy..", "...Yy...", "...Yy...", "..yyyy..", ".bbbbbb."],
    chart:   ["........", "......G.", "......G.", "...U..G.", "...U..G.", "R..U..G.", "R..U..G.", "KKKKKKKK"],
    gear:    ["...SS...", ".S.SS.S.", "..SSSS..", "SSS..SSS", "SSS..SSS", "..SSSS..", ".S.SS.S.", "...SS..."],
    question:["..YYYY..", ".YY..YY.", "....YY..", "...YY...", "...YY...", "........", "...YY...", "........"],
    book:    ["KKKKKKK.", "KUUUUUUK", "KUWWWWUK", "KUUUUUUK", "KUWWWUUK", "KUUUUUUK", "KuuuuuuK", "KWWWWWWK"],
    apple:   ["....g...", "...g....", ".RRgRR..", "RrRRRRR.", "RrRRRRR.", "RRRRRRR.", ".RRRRR..", "..R.R..."],
    house:   ["...KK...", "..KRRK..", ".KRRRRK.", "KRRRRRRK", ".TTTTTT.", ".TbbTWT.", ".TbbTTT.", ".TbbTTT."],
    pickaxe: [".SSSS...", "S..SSS..", "....bSS.", "...b..S.", "..b...S.", ".b......", "b.......", "........"],
    note:    ["....KKK.", "....KKKK", "....K..K", "....K...", "..KKK...", ".KPPK...", ".KPPK...", "..KK...."],
    bubble:  [".WWWWWW.", "WWWWWWWW", "WKWKWKWW", "WWWWWWWW", ".WWWWWW.", "..WW....", ".W......", "........"],
    orb:     ["..LLLL..", ".LGGGGL.", "LGYLLGGL", "LGLGGGGL", "LGGGGGGL", "LGGGGGgL", ".LGGGgL.", "..LLLL.."],
    gem:     ["..CCCC..", ".CWCCcC.", "CWCCCCcC", "CCCCCCcc", ".cCCCcc.", "..cCcc..", "...cc...", "........"],
    lock:    ["..SSSS..", ".S....S.", ".S....S.", "YYYYYYYY", "YyyKKyyY", "YyyKKyyY", "YyyyyyyY", "YYYYYYYY"],
    fire:    ["...O....", "..OO..O.", ".OOYO.O.", ".OYYOOO.", "OOYWYYOO", "OYYWWYYO", "OYWWWWYO", ".OYYYYO."],
    check:   ["........", ".......G", "......GG", "G....GG.", "GG..GG..", ".GGGG...", "..GG....", "........"],
    cross:   ["R......R", "RR....RR", ".RR..RR.", "..RRRR..", "..RRRR..", ".RR..RR.", "RR....RR", "R......R"],
    crown:   ["Y..YY..Y", "YY.YY.YY", "YYYYYYYY", "YRYYCYRY", "YYYYYYYY", "yyyyyyyy", "........", "........"],
    chest:   ["bbbbbbbb", "bBBBBBBb", "bBBBBBBb", "KKKSSKKK", "bBBSSBBb", "bBBBBBBb", "bBBBBBBb", "bbbbbbbb"],
    sword:   ["......SW", ".....SWS", "....SWS.", "b..SWS..", ".bSWS...", "..bS....", ".b.bb...", "b......."],
    clock:   [".KKKKKK.", ".KTTTTK.", "..KTTK..", "...KK...", "...KK...", "..KYYK..", ".KYYYYK.", ".KKKKKK."],
    star:    ["...YY...", "...YY...", "YYYYYYYY", ".YYYYYY.", "..YYYY..", ".YY..YY.", ".Y....Y.", "........"],
    moon:    ["..YYYY..", ".YYY....", "YYY.....", "YYY.....", "YYY.....", "YYY.....", ".YYY....", "..YYYY.."],
    calendar:["RRRRRRRR", "RWRRRRWR", "WWWWWWWW", "WKWKWKWW", "WWWWWWWW", "WKWKWKWW", "WWWWWWWW", "WWWWWWWW"],
    heart:   [".RR..RR.", "RrRRRRRR", "RrRRRRRR", "RRRRRRRR", ".RRRRRR.", "..RRRR..", "...RR...", "........"],
    shield:  ["SSSSSSSS", "SUUUUUUS", "SUWUUUUS", "SUUUUUUS", "SUUUUUUS", ".SUUUUS.", "..SUUS..", "...SS..."],
    sound:   ["....W...", "...WW.W.", "WWWWW..W", "WWWWW.W.", "WWWWW.W.", "WWWWW..W", "...WW.W.", "....W..."],
    mute:    ["....W...", "...WW...", "WWWWWR.R", "WWWWW.R.", "WWWWWR.R", "WWWWW...", "...WW...", "....W..."],
    music:   ["...WWWWW", "...W...W", "...W...W", "...W...W", ".WWW.WWW", "WWWWWWWW", "WWW..WWW", "........"],
    paw:     [".B.BB.B.", ".B.BB.B.", "........", "..BBBB..", ".BBBBBB.", ".BBBBBB.", "..B..B..", "........"],
    plus:    ["........", "...GG...", "...GG...", ".GGGGGG.", ".GGGGGG.", "...GG...", "...GG...", "........"]
  };
  var iconCache = {};
  function iconURL(name) {
    if (iconCache[name]) return iconCache[name];
    var rows = ICONS[name] || ICONS.question, c = document.createElement("canvas");
    c.width = 8; c.height = 8; var ctx = c.getContext("2d");
    rows.forEach(function (row, y) { for (var x = 0; x < 8; x++) { var ch = row[x]; if (ch && ch !== "." && PAL[ch]) { ctx.fillStyle = PAL[ch]; ctx.fillRect(x, y, 1, 1); } } });
    return (iconCache[name] = c.toDataURL());
  }
  function icon(name, size, alt) {
    var img = new Image(); img.src = iconURL(name); img.className = "px-icon";
    img.width = size || 24; img.height = size || 24; img.alt = alt || ""; img.decoding = "async";
    return img;
  }
  function iconHTML(name, size, alt) {
    return '<img class="px-icon" src="' + iconURL(name) + '" width="' + (size || 24) + '" height="' + (size || 24) + '" alt="' + (alt || "") + '">';
  }

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function timeAgo(t) {
    var s = Math.round((Date.now() - t) / 1000);
    if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago"; var d = Math.floor(s / 86400); return d === 1 ? "yesterday" : d + " days ago";
  }
  function fmtDate(str) {
    if (!str) return ""; var d = new Date(str + "T12:00:00");
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  function duration(min) {
    if (min < 60) return min + " min";
    var h = Math.floor(min / 60), m = min % 60;
    if (h < 24) return h + "h" + (m ? " " + m + "m" : "");
    return Math.floor(h / 24) + "d " + (h % 24) + "h";
  }
  function when(ms, withTime) {
    var d = new Date(ms), today = LQ.store.dayKey(), k = LQ.store.dayKey(d), tm = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    var t = new Date(); t.setDate(t.getDate() + 1);
    var day = k === today ? "Today" : k === LQ.store.dayKey(t) ? "Tomorrow" : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
    return "Due " + day + (withTime ? " " + tm : "");
  }

  /* ---------- sound ---------- */
  function sound(name) {
    if (!LQ.store.state.settings.sound) return;
    var a = document.getElementById("sfx-" + name);
    if (!a) return;
    try { var n = a.cloneNode(); n.volume = name === "click" ? 0.35 : 0.6; var p = n.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function music(on) {
    var a = document.getElementById("sfx-ambient"); if (!a) return;
    a.volume = 0.35;
    if (on) { var p = a.play(); if (p && p.catch) p.catch(function () {}); } else a.pause();
  }

  /* ---------- toasts ---------- */
  function toastArea() {
    var a = $("#toasts");
    if (!a) { a = document.createElement("div"); a.id = "toasts"; a.className = "toasts"; a.setAttribute("aria-live", "polite"); document.body.appendChild(a); }
    return a;
  }
  function toast(o) {
    var el = document.createElement("div");
    el.className = "toast toast-" + (o.kind || "info");
    el.innerHTML = '<div class="toast-icon"></div><div class="toast-body"><strong>' + esc(o.title || "") + "</strong><span>" + esc(o.text || "") + "</span></div>";
    el.querySelector(".toast-icon").appendChild(icon(o.icon || "star", 32));
    if (o.action) {
      var b = document.createElement("button"); b.className = "btn btn-sm"; b.type = "button"; b.textContent = o.action.label;
      b.addEventListener("click", function () { o.action.fn(); close(); }); el.appendChild(b);
    }
    toastArea().appendChild(el);
    function close() { el.classList.add("toast-out"); setTimeout(function () { el.remove(); }, 350); }
    setTimeout(close, o.timeout || 4200);
    return el;
  }

  /* ---------- modal + confirm ---------- */
  function modal(html, opts) {
    opts = opts || {};
    var wrap = document.createElement("div"); wrap.className = "modal-backdrop";
    wrap.innerHTML = '<div class="modal panel ' + (opts.cls || "") + '" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add("open"); });
    function close() { wrap.classList.remove("open"); setTimeout(function () { wrap.remove(); }, 250); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    $$("[data-close]", wrap).forEach(function (b) { b.addEventListener("click", close); });
    var first = $("[data-close], button, a, input", wrap); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
    return { el: wrap, close: close };
  }
  function confirmBox(o) {
    return new Promise(function (resolve) {
      var m = modal('<h2 class="modal-title">' + esc(o.title) + '</h2><p>' + esc(o.text) + '</p><div class="modal-actions"><button class="btn" data-close type="button">Cancel</button><button class="btn ' + (o.danger ? "btn-danger" : "btn-green") + '" id="confirm-ok" type="button">' + esc(o.ok || "OK") + "</button></div>");
      var done = false;
      $("#confirm-ok", m.el).addEventListener("click", function () { done = true; resolve(true); m.close(); });
      m.el.addEventListener("transitionend", function () { if (!m.el.isConnected && !done) resolve(false); });
      $$("[data-close]", m.el).forEach(function (b) { b.addEventListener("click", function () { if (!done) resolve(false); }); });
    });
  }

  /* ---------- "+XP" text floats up from the button ---------- */
  function floatXP(origin, xp) {
    if (!origin) return;
    var r = origin.getBoundingClientRect();
    var f = document.createElement("div"); f.className = "float-xp"; f.textContent = "+" + xp + " XP";
    f.style.left = r.left + r.width / 2 + "px"; f.style.top = r.top + "px"; document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 1200);
    var bar = $("#hud-xp");
    if (bar) { bar.classList.remove("pulse"); void bar.offsetWidth; bar.classList.add("pulse"); }
  }

  function slotLabel(slot) {
    if (slot === "theme") return "World theme";
    var s = LQ.SLOTS.filter(function (x) { return x.id === slot; })[0]; return s ? s.label : slot;
  }

  /* ---------- the full reward sequence ---------- */
  function handleRewards(res, origin) {
    if (!res) return;
    sound("xp");
    floatXP(origin, res.xp);
    if (res.penalty) toast({ kind: "error", title: "Late by " + duration(res.lateMin), text: "−" + res.penalty + "% XP: you got " + res.xp + " of " + res.base + " XP", icon: "clock", timeout: 4500 });
    refreshHUD();
    var delay = 500;
    res.achievements.forEach(function (a) {
      setTimeout(function () {
        sound("achievement");
        toast({ kind: "ach", title: "Achievement unlocked!", text: a.name, icon: a.icon, timeout: 5000 });
      }, delay); delay += 900;
    });
    if (res.levelAfter > res.levelBefore) {
      setTimeout(function () { levelUpModal(res); }, delay);
    } else if (res.items.length) {
      res.items.forEach(function (e) {
        setTimeout(function () { sound("unlock"); toast({ kind: "unlock", title: "New item unlocked!", text: e.item.name + " · " + slotLabel(e.slot), icon: "chest", action: { label: "Wear", fn: function () { location.href = "character.html"; } } }); }, delay);
        delay += 700;
      });
    }
  }

  function levelUpModal(res) {
    sound("levelup");
    var items = res.items.map(function (e) {
      return '<li><span class="slot">' + iconHTML(e.slot === "theme" ? "grass" : "chest", 28) + "</span><span><strong>" + esc(e.item.name) + "</strong><small>" + esc(slotLabel(e.slot)) + "</small></span></li>";
    }).join("");
    var html = '<p class="lvl-kicker">Level up!</p><div class="lvl-number">' + res.levelAfter + "</div>" +
      '<p class="lvl-sub">You reached level ' + res.levelAfter + ". Keep questing!</p>" +
      (items ? '<h3 class="lvl-loot-title">New loot unlocked</h3><ul class="lvl-loot">' + items + "</ul>" : '<p class="muted">No new items this level — bigger rewards are coming.</p>') +
      '<div class="modal-actions">' + (items ? '<a class="btn btn-green" href="character.html">Open wardrobe</a>' : "") + '<button class="btn" type="button" data-close>Continue</button></div>';
    modal(html, { cls: "modal-level" });
    if (LQ.page && LQ.page.character) LQ.page.character.celebrate();
  }

  /* ---------- HUD + nav ---------- */
  function refreshHUD() {
    var s = LQ.store.state, li = LQ.store.levelInfo();
    var name = $("#hud-name"); if (name) name.textContent = s.player.name;
    var lv = $("#hud-level"); if (lv) lv.textContent = li.level;
    var fill = $("#hud-xp-fill"); if (fill) fill.style.width = li.pct + "%";
    var txt = $("#hud-xp-text"); if (txt) txt.textContent = li.into + " / " + li.need + " XP";
    var bar = $("#hud-xp"); if (bar) { bar.setAttribute("aria-valuenow", li.pct); }
    var st = $("#hud-streak"); if (st) st.textContent = LQ.store.currentStreak();
    var av = $("#hud-avatar"); if (av) LQ.paintHeadIcon(av, s.look);
    document.documentElement.setAttribute("data-theme", s.settings.theme);
    document.documentElement.classList.toggle("reduce-motion", !s.settings.motion);
    var sb = $("#btn-sound"); if (sb) { sb.innerHTML = iconHTML(s.settings.sound ? "sound" : "mute", 20, ""); sb.setAttribute("aria-pressed", s.settings.sound); sb.title = s.settings.sound ? "Sound effects on" : "Sound effects off"; }
    var mb = $("#btn-music"); if (mb) { mb.innerHTML = iconHTML("music", 20, ""); mb.setAttribute("aria-pressed", s.settings.music); mb.classList.toggle("off", !s.settings.music); mb.title = s.settings.music ? "Music on" : "Music off"; }
  }

  function init(pageName) {
    LQ.page = LQ.page || {};
    $$("[data-icon]").forEach(function (el) { el.appendChild(icon(el.getAttribute("data-icon"), +el.getAttribute("data-size") || 20)); });
    $$(".main-nav a").forEach(function (a) { if (a.getAttribute("data-page") === pageName) { a.classList.add("active"); a.setAttribute("aria-current", "page"); } });
    var toggle = $(".nav-toggle"), nav = $(".main-nav");
    if (toggle) toggle.addEventListener("click", function () { var o = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", o); });
    var sb = $("#btn-sound"); if (sb) sb.addEventListener("click", function () { LQ.store.setSetting("sound", !LQ.store.state.settings.sound); sound("click"); });
    var mb = $("#btn-music"); if (mb) mb.addEventListener("click", function () { var on = !LQ.store.state.settings.music; LQ.store.setSetting("music", on); music(on); });
    if (LQ.store.state.settings.music) {
      var start = function () { music(true); document.removeEventListener("pointerdown", start); };
      document.addEventListener("pointerdown", start);
    }
    document.addEventListener("click", function (e) { if (e.target.closest(".btn, .slot-btn, .tab")) sound("click"); }, true);
    LQ.store.on(refreshHUD);
    refreshHUD();
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    // reveal-on-scroll for panels
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.08 });
      $$(".reveal").forEach(function (el) { io.observe(el); });
    } else $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  LQ.ui = {
    init: init, icon: icon, iconHTML: iconHTML, iconURL: iconURL, esc: esc, $: $, $$: $$, timeAgo: timeAgo, fmtDate: fmtDate,
    duration: duration, when: when, sound: sound, music: music, toast: toast, modal: modal, confirm: confirmBox, handleRewards: handleRewards, refreshHUD: refreshHUD, slotLabel: slotLabel
  };
})();

/* ---------- shared quest row (Dashboard + Quests page) ---------- */
(function () {
  "use strict";
  LQ.ui.questRow = function (q, opts) {
    opts = opts || {};
    var ui = LQ.ui, cat = LQ.CATEGORIES[q.category], d = LQ.DIFFICULTIES[q.difficulty];
    var li = document.createElement("li");
    li.className = "quest" + (q.completed ? " done" : "");
    li.dataset.id = q.id;
    var worth = LQ.store.xpFor(q), dl = worth.deadline, dueTag = "", xpTag;
    if (q.completed) {
      var got = q.earned !== undefined ? q.earned : d.xp;
      xpTag = '<span class="tag tag-xp">' + (got < d.xp ? '<span class="xp-old">' + d.xp + "</span>" : "") + "+" + got + " XP</span>";
      if (q.lateMin > 0) dueTag = '<span class="tag tag-late">Finished ' + LQ.ui.duration(q.lateMin) + " late</span>";
      else if (dl) dueTag = '<span class="tag tag-done">' + ui.iconHTML("clock", 12) + "On time</span>";
    } else {
      xpTag = '<span class="tag tag-xp">' + (worth.penalty ? '<span class="xp-old">' + d.xp + "</span>" : "") + "+" + worth.xp + " XP</span>";
      if (dl) {
        var left = Math.round((dl - Date.now()) / 60000);
        if (worth.lateMin > 0) dueTag = '<span class="tag tag-late">' + ui.iconHTML("clock", 12) + "Late " + LQ.ui.duration(worth.lateMin) + " · −" + worth.penalty + "% XP</span>";
        else dueTag = '<span class="tag' + (left <= 60 ? " tag-warn" : "") + '">' + ui.iconHTML("clock", 12) + LQ.ui.when(dl, !!q.time) + (left <= 60 ? " · " + left + " min left" : "") + "</span>";
      }
    }
    li.innerHTML =
      '<span class="slot">' + ui.iconHTML(cat.icon, 30, cat.label) + "</span>" +
      '<div><div class="quest-title">' + ui.esc(q.title) + "</div>" +
      '<div class="quest-meta"><span class="tag diff"><i class="dot" style="background:' + d.color + ';width:10px;height:10px"></i>' + d.label + "</span>" +
      xpTag + '<span>' + cat.label + "</span>" + dueTag +
      (q.completed ? '<span class="tag tag-done">Done ' + ui.timeAgo(q.completedAt) + "</span>" : "") + "</div>" +
      (q.notes && !opts.compact ? '<div class="quest-notes">' + ui.esc(q.notes) + "</div>" : "") + "</div>" +
      '<div class="quest-actions">' +
      (q.completed ? "" : '<button class="btn btn-green btn-icon" type="button" data-act="complete" aria-label="Complete ' + ui.esc(q.title) + '" title="Complete quest">' + ui.iconHTML("check", 22) + "</button>") +
      (opts.compact ? "" : '<button class="btn btn-danger btn-icon" type="button" data-act="delete" aria-label="Delete ' + ui.esc(q.title) + '" title="Delete quest">' + ui.iconHTML("cross", 22) + "</button>") +
      "</div>";
    return li;
  };
})();
