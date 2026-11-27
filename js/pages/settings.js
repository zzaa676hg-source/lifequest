/* Settings page */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store, $ = ui.$, $$ = ui.$$;
  ui.init("settings");

  /* ---------- player name with validation ---------- */
  var nameIn = $("#p-name");
  nameIn.value = store.state.player.name;
  function validName() {
    var v = nameIn.value.trim(), f = $("#f-name"), e = $("#e-name"), msg = "";
    if (v.length < 2) msg = "Your name needs at least 2 characters.";
    else if (v.length > 16) msg = "Maximum 16 characters.";
    else if (!/^[A-Za-z0-9_ ؀-ۿ]+$/.test(v)) msg = "Only letters, numbers, spaces and _ are allowed.";
    f.classList.toggle("invalid", !!msg); e.textContent = msg; nameIn.setAttribute("aria-invalid", !!msg);
    return !msg;
  }
  nameIn.addEventListener("input", function () { if ($("#f-name").classList.contains("invalid")) validName(); });
  $("#name-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validName()) { ui.sound("error"); nameIn.focus(); return; }
    store.setName(nameIn.value.trim());
    ui.toast({ kind: "unlock", title: "Saved", text: "Hello, " + store.state.player.name + "!", icon: "heart", timeout: 2400 });
  });

  /* ---------- toggles ---------- */
  var s = store.state.settings;
  $("#set-sound").checked = s.sound; $("#set-music").checked = s.music; $("#set-motion").checked = s.motion;
  $("#set-sound").addEventListener("change", function (e) { store.setSetting("sound", e.target.checked); ui.sound("click"); });
  $("#set-music").addEventListener("change", function (e) { store.setSetting("music", e.target.checked); ui.music(e.target.checked); });
  $("#set-motion").addEventListener("change", function (e) { store.setSetting("motion", e.target.checked); });
  store.on(function (st) { $("#set-sound").checked = st.settings.sound; $("#set-music").checked = st.settings.music; });

  /* ---------- world themes ---------- */
  function renderThemes() {
    var grid = $("#theme-grid"); grid.innerHTML = "";
    LQ.THEMES.forEach(function (t) {
      var unlocked = store.isUnlocked(t), b = document.createElement("button");
      b.type = "button"; b.className = "theme-card" + (unlocked ? "" : " locked");
      b.setAttribute("aria-pressed", store.state.settings.theme === t.id);
      b.innerHTML = '<div class="sw" style="background-image:url(assets/img/' + t.tex + ')"></div><div class="tx"><b>' + t.name + "</b><small>" + t.desc + "</small></div>" +
        (unlocked ? "" : '<span class="lock">' + ui.iconHTML("lock", 12) + "LV " + t.unlock.level + "</span>");
      b.addEventListener("click", function () {
        if (!unlocked) { ui.sound("error"); ui.toast({ kind: "error", title: "Locked world", text: t.name + ": " + store.unlockText(t), icon: "lock", timeout: 2400 }); return; }
        store.setSetting("theme", t.id); renderThemes();
      });
      grid.appendChild(b);
    });
  }

  /* ---------- export / import ---------- */
  function info() {
    var bytes = new Blob([store.exportData()]).size;
    $("#save-info").textContent = "Save size: " + (bytes / 1024).toFixed(1) + " KB · started " + new Date(store.state.startedAt).toLocaleDateString();
  }
  $("#export-btn").addEventListener("click", function () {
    var blob = new Blob([store.exportData()], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "lifequest-save-" + store.dayKey() + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    ui.toast({ title: "Exported", text: "Your save file is downloading.", icon: "chest", timeout: 2400 });
  });
  $("#import-file").addEventListener("change", function (e) {
    var file = e.target.files[0]; if (!file) return;
    if (file.size > 2 * 1024 * 1024) { ui.toast({ kind: "error", title: "Import failed", text: "That file is too large.", icon: "cross" }); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try { store.importData(reader.result); ui.toast({ kind: "unlock", title: "Save loaded", text: "Welcome back, " + store.state.player.name + "!", icon: "chest" }); nameIn.value = store.state.player.name; renderThemes(); info(); }
      catch (err) { ui.sound("error"); ui.toast({ kind: "error", title: "Import failed", text: err.message || "Invalid file.", icon: "cross" }); }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  /* ---------- reset + demo XP ---------- */
  $("#reset-btn").addEventListener("click", function () {
    ui.confirm({ title: "Reset everything?", text: "This deletes all quests, XP, achievements and your character's look. It cannot be undone.", ok: "Yes, reset", danger: true })
      .then(function (yes) { if (!yes) return; store.reset(); nameIn.value = store.state.player.name; renderThemes(); info(); ui.toast({ title: "Fresh start", text: "Progress reset. A new adventure begins!", icon: "grass" }); });
  });
  $$("[data-grant]").forEach(function (b) {
    b.addEventListener("click", function () { ui.handleRewards(store.grantXp(+b.dataset.grant), b); renderThemes(); info(); });
  });

  renderThemes(); info();
})();
