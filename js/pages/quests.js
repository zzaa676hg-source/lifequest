/* Quests page: create, filter, complete and delete quests */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store, $ = ui.$, $$ = ui.$$;
  ui.init("quests");

  var form = $("#quest-form"), title = $("#q-title"), due = $("#q-due"), time = $("#q-time"), notes = $("#q-notes");
  var view = { filter: "active", cat: "", sort: "new", q: "" };
  due.min = store.dayKey();

  /* ---------- validation ---------- */
  function setError(fieldId, msg) {
    var f = $("#f-" + fieldId), e = $("#e-" + fieldId);
    f.classList.toggle("invalid", !!msg);
    e.textContent = msg || "";
    var input = f.querySelector("input, textarea, select");
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  function validateTitle() {
    var v = title.value.trim();
    if (!v) return setError("title", "Give your quest a name.");
    if (v.length < 3) return setError("title", "The title needs at least 3 characters.");
    if (v.length > 60) return setError("title", "Keep it under 60 characters.");
    if (!/[a-z0-9؀-ۿ]/i.test(v)) return setError("title", "Use some letters or numbers in the title.");
    var dup = store.state.quests.some(function (q) { return !q.completed && q.title.toLowerCase() === v.toLowerCase(); });
    if (dup) return setError("title", "You already have an active quest with this name.");
    return setError("title", "");
  }
  function radioValue(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function validateRadio(name, list) {
    var v = radioValue(name);
    return setError(name, list[v] ? "" : "Please choose a " + name + ".");
  }
  function validateDue() {
    if (!due.value) return setError("due", "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(due.value)) return setError("due", "That date doesn't look right.");
    if (due.value < store.dayKey()) return setError("due", "The due date can't be in the past.");
    return setError("due", "");
  }
  function validateTime() {
    if (!time.value) return setError("time", "");
    if (!/^\d{2}:\d{2}$/.test(time.value)) return setError("time", "Use a time like 18:30.");
    var day = due.value || store.dayKey();
    if (new Date(day + "T" + time.value + ":00").getTime() <= Date.now()) return setError("time", "That time has already passed. Pick a later time or another date.");
    return setError("time", "");
  }

  title.addEventListener("input", function () { if ($("#f-title").classList.contains("invalid")) validateTitle(); });
  title.addEventListener("blur", function () { if (title.value) validateTitle(); });
  due.addEventListener("change", function () { validateDue(); if (time.value) validateTime(); });
  time.addEventListener("change", validateTime);
  notes.addEventListener("input", function () { $("#notes-count").textContent = notes.value.length + " / 140"; });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = [validateTitle(), validateRadio("category", LQ.CATEGORIES), validateRadio("difficulty", LQ.DIFFICULTIES), validateDue(), validateTime()].every(Boolean);
    if (!ok) {
      ui.sound("error");
      var bad = form.querySelector(".invalid input, .invalid textarea"); if (bad) bad.focus();
      return;
    }
    var res = store.addQuest({ title: title.value, category: radioValue("category"), difficulty: radioValue("difficulty"), due: due.value, time: time.value, notes: notes.value });
    ui.toast({ kind: "unlock", title: "Quest added!", text: res.quest.title, icon: "scroll", timeout: 2500 });
    res.achievements.forEach(function (a) { ui.sound("achievement"); ui.toast({ kind: "ach", title: "Achievement unlocked!", text: a.name, icon: a.icon }); });
    title.value = ""; notes.value = ""; due.value = ""; time.value = ""; $("#notes-count").textContent = "0 / 140";
    title.focus();
    if (view.filter === "done") setFilter("active");
    render();
  });
  form.addEventListener("reset", function () {
    ["title", "category", "difficulty", "due", "time"].forEach(function (f) { setError(f, ""); });
    $("#notes-count").textContent = "0 / 140";
  });

  /* ---------- list ---------- */
  function setFilter(f) {
    view.filter = f;
    $$("[data-filter]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filter === f); });
  }
  $$("[data-filter]").forEach(function (b) { b.addEventListener("click", function () { setFilter(b.dataset.filter); render(); }); });
  $("#q-cat").addEventListener("change", function (e) { view.cat = e.target.value; render(); });
  $("#q-sort").addEventListener("change", function (e) { view.sort = e.target.value; render(); });
  $("#q-search").addEventListener("input", function (e) { view.q = e.target.value.trim().toLowerCase(); render(); });

  function sorted(list) {
    var by = {
      new: function (a, b) { return b.created - a.created; },
      xp: function (a, b) { return LQ.DIFFICULTIES[b.difficulty].xp - LQ.DIFFICULTIES[a.difficulty].xp; },
      due: function (a, b) { return (store.deadline(a) || Infinity) - (store.deadline(b) || Infinity) || 0; },
      az: function (a, b) { return a.title.localeCompare(b.title); }
    };
    return list.slice().sort(by[view.sort]);
  }

  function render() {
    var all = store.state.quests, ul = $("#quest-list");
    var list = all.filter(function (q) {
      if (view.filter === "active" && q.completed) return false;
      if (view.filter === "done" && !q.completed) return false;
      if (view.cat && q.category !== view.cat) return false;
      if (view.q && q.title.toLowerCase().indexOf(view.q) < 0 && (q.notes || "").toLowerCase().indexOf(view.q) < 0) return false;
      return true;
    });
    ul.innerHTML = "";
    if (!list.length) {
      var msg = all.length === 0 ? "Your quest log is empty. Craft your first quest on the left!" :
        view.q || view.cat ? "No quests match your search." :
        view.filter === "active" ? "All quests complete — nice work! Add a new one." : "No completed quests yet.";
      ul.innerHTML = '<li class="empty">' + ui.iconHTML("chest", 48) + "<br>" + msg + "</li>";
    }
    sorted(list).forEach(function (q) { ul.appendChild(ui.questRow(q)); });
    var active = all.filter(function (q) { return !q.completed; }).length;
    $("#quest-count").textContent = all.length + " quest" + (all.length === 1 ? "" : "s");
    $("#list-summary").textContent = active + " active · " + (all.length - active) + " done";
    $("#clear-done").disabled = all.length === active;
  }

  $("#quest-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var li = b.closest(".quest"), id = li.dataset.id;
    if (b.dataset.act === "complete") {
      li.classList.add("completing");
      var res = store.completeQuest(id);
      ui.handleRewards(res, b);
      setTimeout(render, 600);
    } else if (b.dataset.act === "delete") {
      li.classList.add("removing"); ui.sound("delete");
      setTimeout(function () {
        var removed = store.deleteQuest(id); render();
        if (removed) ui.toast({ title: "Quest deleted", text: removed.quest.title, icon: "cross", timeout: 5000,
          action: { label: "Undo", fn: function () { store.restoreQuest(removed.quest, removed.index); render(); } } });
      }, 300);
    }
  });

  $("#clear-done").addEventListener("click", function () {
    ui.confirm({ title: "Clear completed quests?", text: "Completed quests will be removed from the list. Your XP and achievements are kept.", ok: "Clear", danger: true })
      .then(function (yes) { if (yes) { var n = store.clearCompleted(); render(); ui.toast({ title: "Cleaned up", text: n + " completed quest(s) removed", icon: "check" }); } });
  });

  render();
  // keep countdowns and late penalties live
  setInterval(function () { if (!document.hidden && !$(".quest.completing, .quest.removing")) render(); }, 30000);
})();
