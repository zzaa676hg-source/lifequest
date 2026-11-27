/* Dashboard page */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store, $ = ui.$;
  ui.init("index");

  var host = $("#hero-character");
  var scale = window.innerWidth < 560 ? 9 : 11;
  var hero = new LQ.Character(host, { scale: scale, look: store.state.look, lookAt: true });
  LQ.page.character = hero;

  /* next unlock preview */
  function nextReward(level) {
    for (var l = level + 1; l <= 25; l++) {
      var items = store.allItems().filter(function (e) { return e.item.unlock && e.item.unlock.level === l; });
      if (items.length) return { level: l, items: items };
    }
    return null;
  }

  function renderHero() {
    var s = store.state, li = store.levelInfo();
    $("#welcome-name").textContent = s.player.name;
    $("#hero-name").textContent = s.player.name;
    $("#dash-level").textContent = li.level;
    $("#dash-xp-fill").style.width = li.pct + "%";
    $("#dash-xp-text").textContent = li.into + " / " + li.need + " XP";
    $("#dash-xp-next").textContent = (li.need - li.into) + " XP until level " + (li.level + 1);
    var done = s.history.length;
    $("#hero-msg").textContent = done === 0
      ? "Your adventure starts now. Complete a daily quest below or craft your own to earn your first XP!"
      : "You've completed " + done + " quest" + (done === 1 ? "" : "s") + " so far. Every quest earns XP, levels you up and unlocks new gear.";
    var nr = nextReward(li.level), box = $("#next-reward");
    if (nr) {
      box.innerHTML = '<span class="slot">' + ui.iconHTML("chest", 30) + "</span><p>Next loot at <strong>level " + nr.level + "</strong>: " +
        nr.items.map(function (e) { return ui.esc(e.item.name); }).join(", ") + "</p>";
    } else box.innerHTML = '<span class="slot">' + ui.iconHTML("crown", 30) + "</span><p><strong>Every level reward collected!</strong> Chase the remaining achievements.</p>";
  }

  function renderStats() {
    var s = store.state;
    $("#st-done").textContent = s.history.filter(function (h) { return h.source !== "demo"; }).length;
    $("#st-active").textContent = s.quests.filter(function (q) { return !q.completed; }).length;
    $("#st-xp").textContent = s.xp.toLocaleString();
    $("#st-ach").textContent = Object.keys(s.achievements).length + " / " + LQ.ACHIEVEMENTS.length;
  }

  function renderDaily() {
    var list = store.todaysDaily(), box = $("#daily-list");
    box.innerHTML = "";
    list.forEach(function (q) {
      var cat = LQ.CATEGORIES[q.category], d = LQ.DIFFICULTIES[q.difficulty];
      var row = document.createElement("div");
      row.className = "daily-item" + (q.done ? " done" : "");
      row.innerHTML = '<span class="slot">' + ui.iconHTML(cat.icon, 28, cat.label) + "</span>" +
        '<div><div class="daily-title">' + ui.esc(q.title) + '</div><div class="quest-meta"><span class="tag">' + d.label + '</span><span class="tag tag-xp">+' + q.xp + " XP</span><span>" + cat.label + "</span></div></div>" +
        (q.done ? '<span class="tag tag-done">Done</span>' : '<button class="btn btn-green btn-sm" type="button" data-daily="' + q.id + '">Complete</button>');
      box.appendChild(row);
    });
  }
  $("#daily-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-daily]"); if (!b) return;
    var res = store.completeDaily(b.dataset.daily);
    ui.handleRewards(res, b);
    renderAll();
  });

  function renderActive() {
    var ul = $("#active-preview"), act = store.state.quests.filter(function (q) { return !q.completed; }).slice(0, 4);
    ul.innerHTML = "";
    if (!act.length) {
      ul.innerHTML = '<li class="empty">' + ui.iconHTML("scroll", 40) + '<br>No active quests. <a href="quests.html" style="color:#2f7a1f">Craft one now</a>!</li>';
      return;
    }
    act.forEach(function (q) { ul.appendChild(ui.questRow(q, { compact: true })); });
  }
  $("#active-preview").addEventListener("click", function (e) {
    var b = e.target.closest('[data-act="complete"]'); if (!b) return;
    var id = b.closest(".quest").dataset.id, res = store.completeQuest(id);
    ui.handleRewards(res, b); renderAll();
  });

  function renderRecentAch() {
    var s = store.state, box = $("#recent-ach");
    var got = LQ.ACHIEVEMENTS.filter(function (a) { return s.achievements[a.id]; })
      .sort(function (a, b) { return s.achievements[b.id] - s.achievements[a.id]; }).slice(0, 3);
    if (!got.length) {
      var nextA = LQ.ACHIEVEMENTS[0];
      box.innerHTML = '<p class="muted">No badges yet. Your first one is <strong>' + nextA.name + "</strong>: " + nextA.desc + "</p>";
      return;
    }
    box.innerHTML = '<div style="display:grid;gap:10px">' + got.map(function (a) {
      return '<div style="display:flex;gap:12px;align-items:center"><span class="slot">' + ui.iconHTML(a.icon, 30) + '</span><div><strong style="color:#222">' + a.name + '</strong><br><small class="muted">' + ui.timeAgo(s.achievements[a.id]) + "</small></div></div>";
    }).join("") + "</div>";
  }

  /* daily reset countdown */
  function tick() {
    var now = new Date(), next = new Date(now); next.setHours(24, 0, 0, 0);
    var s = Math.floor((next - now) / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    $("#countdown").textContent = "New in " + h + "h " + (m < 10 ? "0" : "") + m + "m " + (sec < 10 ? "0" : "") + sec + "s";
    if (s <= 1) setTimeout(renderDaily, 1500);
  }
  setInterval(tick, 1000); tick();

  $("#tip").textContent = LQ.TIPS[new Date().getDate() % LQ.TIPS.length];

  function renderAll() { renderHero(); renderStats(); renderDaily(); renderActive(); renderRecentAch(); hero.setLook(store.state.look); }
  renderAll();
  setInterval(function () { if (!document.hidden) renderActive(); }, 30000);
})();
