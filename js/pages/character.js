/* Wardrobe page: customise the character with unlocked items */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store, $ = ui.$, $$ = ui.$$;
  ui.init("character");

  var scale = window.innerWidth < 560 ? 9 : 12;
  var hero = new LQ.Character($("#wardrobe-character"), { scale: scale, look: store.state.look, lookAt: true });
  LQ.page.character = hero;
  $("#hero-name").textContent = store.state.player.name;

  var currentTab = "body";
  try { currentTab = localStorage.getItem("lifequest.tab") || "body"; } catch (e) {}

  function isNew(slot, it) { return it.unlock && store.isUnlocked(it) && store.state.seen.indexOf(slot + ":" + it.id) < 0; }
  function tabHasNew(tab) {
    return LQ.SLOTS.some(function (s) { return s.tab === tab && LQ.ITEMS[s.id].some(function (it) { return isNew(s.id, it); }); });
  }

  /* ---------- tabs ---------- */
  function renderTabs() {
    var box = $("#tabs"); box.innerHTML = "";
    LQ.TABS.forEach(function (t) {
      var b = document.createElement("button");
      b.className = "tab"; b.type = "button"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", t.id === currentTab);
      b.innerHTML = ui.iconHTML(t.icon, 18) + t.label + (tabHasNew(t.id) && t.id !== currentTab ? ' <span class="tag tag-new">NEW</span>' : "");
      b.addEventListener("click", function () { currentTab = t.id; try { localStorage.setItem("lifequest.tab", t.id); } catch (e) {} renderTabs(); renderSlots(); });
      box.appendChild(b);
    });
  }

  /* ---------- item buttons ---------- */
  function itemButton(slot, it) {
    var unlocked = store.isUnlocked(it), selected = store.state.look[slot] === it.id;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "slot-btn" + (unlocked ? "" : " locked");
    b.setAttribute("aria-pressed", selected);
    b.title = unlocked ? it.name : it.name + " — " + store.unlockText(it);
    var visual;
    if (it.color && slot !== "armor") visual = '<span class="swatch" style="background:' + it.color + '"></span>';
    else visual = "<canvas></canvas>";
    b.innerHTML = visual + '<span class="nm">' + ui.esc(it.name) + "</span>" +
      (unlocked ? "" : '<span class="lock">' + ui.iconHTML("lock", 16, "Locked") + '</span><span class="req">' + (it.unlock.level ? "LV " + it.unlock.level : "Badge") + "</span>") +
      (isNew(slot, it) ? '<span class="tag tag-new">NEW</span>' : "");
    var c = b.querySelector("canvas"); if (c) LQ.itemPreview(c, slot, it);
    b.addEventListener("click", function () {
      if (!unlocked) {
        ui.sound("error");
        ui.toast({ kind: "error", title: "Locked", text: it.name + ": " + store.unlockText(it), icon: "lock", timeout: 2600 });
        return;
      }
      var res = store.setLook(slot, it.id);
      if (slot === "bodyType" && it.id === "female" && ["short", "buzz", "bald"].indexOf(store.state.look.hairStyle) >= 0) store.setLook("hairStyle", "ponytail");
      hero.setLook(store.state.look);
      if (res) res.achievements.forEach(function (a) { ui.sound("achievement"); ui.toast({ kind: "ach", title: "Achievement unlocked!", text: a.name, icon: a.icon }); });
      renderSlots();
    });
    return b;
  }

  function renderSlots() {
    var box = $("#slot-groups"); box.innerHTML = "";
    var seenNow = [];
    LQ.SLOTS.filter(function (s) { return s.tab === currentTab; }).forEach(function (s) {
      var items = LQ.ITEMS[s.id], have = items.filter(store.isUnlocked).length;
      var g = document.createElement("div"); g.className = "slot-group";
      g.innerHTML = "<h3>" + s.label + " <small>" + have + " / " + items.length + " unlocked</small></h3>";
      var grid = document.createElement("div"); grid.className = "item-grid";
      items.forEach(function (it) { grid.appendChild(itemButton(s.id, it)); if (isNew(s.id, it)) seenNow.push(s.id + ":" + it.id); });
      g.appendChild(grid); box.appendChild(g);
    });
    if (currentTab === "armor") {
      var p = document.createElement("p"); p.className = "muted"; p.style.fontSize = "15px";
      p.textContent = "Tip: equip “Armor Helmet” in the Gear tab to wear a matching helmet.";
      box.appendChild(p);
    }
    // mark the NEW items in this tab as seen (tags stay visible until next render)
    if (seenNow.length) setTimeout(function () { store.markSeen(seenNow); }, 50);
    renderSummary();
  }

  function renderSummary() {
    var total = 0, have = 0;
    Object.keys(LQ.ITEMS).forEach(function (k) { LQ.ITEMS[k].forEach(function (it) { total++; if (store.isUnlocked(it)) have++; }); });
    $("#unlock-bar").style.width = Math.round(have / total * 100) + "%";
    $("#unlock-text").textContent = have + " / " + total + " items";
  }

  /* ---------- preview controls ---------- */
  $("#rot-left").addEventListener("click", function () { hero.setRotation((hero.ry || 0) - 45); });
  $("#rot-right").addEventListener("click", function () { hero.setRotation((hero.ry || 0) + 45); });
  $("#rot-front").addEventListener("click", function () { hero.setRotation(0); });
  $("#anim-toggle").addEventListener("click", function (e) {
    var walk = hero.anim !== "walk"; hero.setAnim(walk ? "walk" : "idle");
    e.currentTarget.setAttribute("aria-pressed", walk); e.currentTarget.textContent = walk ? "Stop" : "Walk";
  });
  $("#randomize").addEventListener("click", function () {
    var look = {};
    LQ.SLOTS.forEach(function (s) {
      var pool = LQ.ITEMS[s.id].filter(store.isUnlocked);
      look[s.id] = pool[Math.floor(Math.random() * pool.length)].id;
    });
    var res = store.setLookAll(look); hero.setLook(store.state.look); hero.celebrate(); renderSlots();
    res.achievements.forEach(function (a) { ui.sound("achievement"); ui.toast({ kind: "ach", title: "Achievement unlocked!", text: a.name, icon: a.icon }); });
  });
  $("#reset-look").addEventListener("click", function () {
    ui.confirm({ title: "Reset your look?", text: "Your character goes back to the starter outfit. Unlocked items stay unlocked.", ok: "Reset" })
      .then(function (yes) { if (yes) { store.setLookAll(LQ.DEFAULT_LOOK); hero.setLook(store.state.look); renderSlots(); } });
  });

  renderTabs(); renderSlots();
})();
