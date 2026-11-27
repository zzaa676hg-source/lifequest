/* Achievements page */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store, $ = ui.$, $$ = ui.$$;
  ui.init("achievements");
  var filter = "all";

  /* which wardrobe/theme item does an achievement unlock? */
  function rewardFor(a) {
    var hit = store.allItems().filter(function (e) { return e.item.unlock && e.item.unlock.ach === a.id; })[0];
    return hit ? hit.item.name : "";
  }

  function render() {
    var s = store.state, grid = $("#ach-grid"), n = 0;
    grid.innerHTML = "";
    LQ.ACHIEVEMENTS.forEach(function (a, i) {
      var p = store.achProgress(a); if (p.done) n++;
      if (filter === "unlocked" && !p.done) return;
      if (filter === "locked" && p.done) return;
      var reward = rewardFor(a);
      var card = document.createElement("article");
      card.className = "panel ach " + (p.done ? "unlocked" : "locked");
      card.style.animation = "pop-in .4s " + (i * 0.03) + "s both";
      card.innerHTML =
        '<div class="frame">' + ui.iconHTML(p.done ? a.icon : "lock", 36, "") + "</div>" +
        "<div><h3>" + ui.esc(a.name) + "</h3><p>" + ui.esc(a.desc) + "</p>" +
        '<div class="progress-mini" role="progressbar" aria-label="' + ui.esc(a.name) + ' progress" aria-valuenow="' + p.pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p.pct + '%"></i></div>' +
        '<div class="meta"><span>' + p.value.toLocaleString() + " / " + p.goal.toLocaleString() + "</span>" +
        (p.done ? '<span class="tag tag-done">' + new Date(s.achievements[a.id]).toLocaleDateString() + "</span>" : "<span>" + p.pct + "%</span>") + "</div>" +
        (reward ? '<div class="reward">' + ui.iconHTML("chest", 16) + "Reward: " + ui.esc(reward) + "</div>" : "") +
        "</div>";
      grid.appendChild(card);
    });
    if (!grid.children.length) grid.innerHTML = '<div class="panel empty" style="grid-column:1/-1">' + ui.iconHTML("trophy", 48) + "<br>" +
      (filter === "unlocked" ? "No badges yet — complete a quest to earn your first one!" : "You unlocked everything. Legendary!") + "</div>";
    $("#ach-count").textContent = n + " / " + LQ.ACHIEVEMENTS.length;
    $("#ach-bar").style.width = Math.round(n / LQ.ACHIEVEMENTS.length * 100) + "%";
  }

  $$("[data-af]").forEach(function (b) {
    b.addEventListener("click", function () {
      filter = b.dataset.af;
      $$("[data-af]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      render();
    });
  });
  render();
})();
