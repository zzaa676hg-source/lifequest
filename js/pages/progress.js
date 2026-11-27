/* Progress page: stats, canvas chart, breakdowns, reward road, activity log */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store, $ = ui.$, $$ = ui.$$;
  ui.init("progress");
  var range = 7;

  function stats() {
    var s = store.state, li = store.levelInfo();
    var real = s.history.filter(function (h) { return h.source !== "demo"; });
    var total = s.quests.length, done = s.quests.filter(function (q) { return q.completed; }).length;
    $("#pg-level").textContent = li.level;
    $("#pg-rate").textContent = total ? Math.round(done / total * 100) + "%" : "–";
    $("#pg-streak").textContent = store.currentStreak();
    $("#pg-best").textContent = store.bestStreak();
    var days = {}; real.forEach(function (h) { days[store.dayKey(h.t)] = 1; });
    $("#pg-days").textContent = Object.keys(days).length;
  }

  /* ---------- canvas bar chart ---------- */
  function chart() {
    var c = $("#xp-chart"), box = c.parentNode, dpr = window.devicePixelRatio || 1;
    var W = box.clientWidth, H = box.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    var ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var data = [], d = new Date(); d.setDate(d.getDate() - (range - 1));
    for (var i = 0; i < range; i++) {
      var k = store.dayKey(d);
      data.push({ key: k, label: range <= 14 ? d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2) + " " + d.getDate() : String(d.getDate()), xp: 0 });
      d.setDate(d.getDate() + 1);
    }
    store.state.history.forEach(function (h) {
      var k = store.dayKey(h.t); data.forEach(function (x) { if (x.key === k) x.xp += h.xp; });
    });
    var max = Math.max(50, Math.max.apply(null, data.map(function (x) { return x.xp; })));
    var step = Math.pow(10, Math.floor(Math.log10(max))) / 2; max = Math.ceil(max / step) * step;
    var padL = 44, padB = 30, padT = 14, cw = W - padL - 8, ch = H - padB - padT;
    ctx.font = "13px 'Pixelify Sans', sans-serif"; ctx.fillStyle = "#444"; ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var y = padT + ch - ch * g / 4; ctx.beginPath(); ctx.moveTo(padL, Math.round(y) + 0.5); ctx.lineTo(W - 8, Math.round(y) + 0.5); ctx.stroke();
      ctx.textAlign = "right"; ctx.fillText(Math.round(max * g / 4), padL - 6, y + 4);
    }
    var bw = cw / range, today = store.dayKey();
    data.forEach(function (x, i) {
      var h = Math.round(ch * x.xp / max), bx = Math.round(padL + i * bw + bw * 0.15), w = Math.max(4, Math.round(bw * 0.7)), by = padT + ch - h;
      if (h > 0) {
        ctx.fillStyle = "#000"; ctx.fillRect(bx - 2, by - 2, w + 4, h + 2);
        ctx.fillStyle = x.key === today ? "#f4cf3a" : "#5bbf3a"; ctx.fillRect(bx, by, w, h);
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(bx, by, w, Math.min(4, h));
        ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(bx + w - 4, by, 4, h);
        if (range <= 14) { ctx.fillStyle = "#222"; ctx.textAlign = "center"; ctx.fillText(x.xp, bx + w / 2, by - 6); }
      }
      if (range <= 14 || i % 3 === 0) { ctx.fillStyle = x.key === today ? "#000" : "#555"; ctx.textAlign = "center"; ctx.fillText(x.label, bx + w / 2, H - 10); }
    });
    c.setAttribute("aria-label", "XP per day for the last " + range + " days. Total " + data.reduce(function (a, x) { return a + x.xp; }, 0) + " XP.");
  }
  $$("[data-range]").forEach(function (b) {
    b.addEventListener("click", function () {
      range = +b.dataset.range;
      $$("[data-range]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      chart();
    });
  });
  var rT; window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(chart, 150); });

  /* ---------- breakdown bars ---------- */
  function bars(el, groups, colorOf, iconOf, labelOf) {
    var hist = store.state.history.filter(function (h) { return h.source !== "demo"; });
    var counts = {}; Object.keys(groups).forEach(function (k) { counts[k] = 0; });
    hist.forEach(function (h) { if (h[el.key] in counts) counts[h[el.key]]++; });
    var max = Math.max(1, Math.max.apply(null, Object.values(counts)));
    var box = $(el.sel); box.innerHTML = "";
    Object.keys(groups).forEach(function (k) {
      var row = document.createElement("div"); row.className = "bar-row";
      row.innerHTML = '<span class="label">' + (iconOf ? ui.iconHTML(iconOf(k), 18) : "") + labelOf(k) + '</span><div class="bar-track"><i style="background:' + colorOf(k) + '"></i></div><strong>' + counts[k] + "</strong>";
      box.appendChild(row);
      requestAnimationFrame(function () { setTimeout(function () { row.querySelector("i").style.width = (counts[k] / max * 100) + "%"; }, 80); });
    });
  }
  var catColors = { study: "#3a78d8", health: "#d8322f", personal: "#e8a33c", work: "#8a8a8a", creative: "#a24bdf", social: "#36b39a" };

  /* ---------- reward road ---------- */
  function road() {
    var li = store.levelInfo(), ol = document.createElement("ol");
    for (var l = 1; l <= LQ.MAX_LEVEL_SHOWN; l++) {
      var loot = store.allItems().filter(function (e) { return e.item.unlock && e.item.unlock.level === l; });
      var item = document.createElement("li");
      item.className = (l <= li.level ? "reached" : "") + (l === li.level ? " current" : "");
      item.innerHTML = '<div class="node">' + l + "</div><div class=\"loot\">" +
        (loot.length ? loot.map(function (e) { return "<span>" + ui.esc(e.item.name) + "</span>"; }).join("") : '<span class="none">' + (l === 1 ? "Starter kit" : "—") + "</span>") + "</div>";
      ol.appendChild(item);
    }
    var r = $("#road"); r.innerHTML = ""; r.appendChild(ol);
    var cur = r.querySelector(".current"); if (cur) r.scrollLeft = Math.max(0, cur.offsetLeft - r.clientWidth / 2 + 75);
    $("#road-next").textContent = (li.need - li.into) + " XP to level " + (li.level + 1);
  }

  /* ---------- activity table ---------- */
  function log() {
    var body = $("#log-body"), hist = store.state.history.slice(-15).reverse();
    if (!hist.length) { body.innerHTML = '<tr><td colspan="5" class="empty">No activity yet. Complete a quest to see it here.</td></tr>'; return; }
    body.innerHTML = hist.map(function (h) {
      var c = LQ.CATEGORIES[h.category] || { label: h.category }, d = LQ.DIFFICULTIES[h.difficulty] || { label: "" };
      return "<tr><td>" + ui.timeAgo(h.t) + "</td><td>" + ui.esc(h.title) + (h.source === "daily" ? ' <span class="tag">Daily</span>' : "") + "</td><td>" + c.label + "</td><td>" + d.label + '</td><td><span class="tag tag-xp">+' + h.xp + "</span></td></tr>";
    }).join("");
  }

  stats(); chart(); road(); log();
  bars({ sel: "#cat-bars", key: "category" }, LQ.CATEGORIES, function (k) { return catColors[k]; }, function (k) { return LQ.CATEGORIES[k].icon; }, function (k) { return LQ.CATEGORIES[k].label; });
  bars({ sel: "#diff-bars", key: "difficulty" }, LQ.DIFFICULTIES, function (k) { return LQ.DIFFICULTIES[k].color; }, null, function (k) { return LQ.DIFFICULTIES[k].label; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(chart);
})();
