/* =========================================================================
   LifeQuest — state, persistence (localStorage) and game rules
   ========================================================================= */
(function () {
  "use strict";
  var KEY = "lifequest.save.v1";
  var listeners = [];

  /* ---------- helpers ---------- */
  function dayKey(d) {
    d = d ? new Date(d) : new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function uid() { return "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function defaults() {
    return {
      version: 1,
      player: { name: "Adventurer" },
      xp: 0,
      quests: [],
      history: [],            // {t, xp, title, category, difficulty, source}
      achievements: {},       // id -> timestamp
      daily: { date: dayKey(), done: [] },
      dailyAllDays: 0,
      created: 0,
      lookChanges: 0,
      look: clone(LQ.DEFAULT_LOOK),
      seen: [],               // item keys the player has already seen (for NEW tags)
      settings: { theme: "meadow", sound: true, music: false, motion: true },
      startedAt: Date.now()
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      var s = JSON.parse(raw), d = defaults();
      // merge, so old saves get any new fields
      for (var k in d) if (!(k in s)) s[k] = d[k];
      for (var k2 in d.look) if (!(k2 in s.look)) s.look[k2] = d.look[k2];
      for (var k3 in d.settings) if (!(k3 in s.settings)) s.settings[k3] = d.settings[k3];
      return s;
    } catch (e) { return defaults(); }
  }

  var state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked */ }
    listeners.forEach(function (fn) { try { fn(state); } catch (e) { console.error(e); } });
  }

  /* ---------- level maths ---------- */
  function levelInfo(xp) {
    var level = 1, need = LQ.xpForNext(1), rest = xp;
    while (rest >= need) { rest -= need; level++; need = LQ.xpForNext(level); }
    return { level: level, into: rest, need: need, pct: Math.round(rest / need * 100), total: xp };
  }
  function xpAtLevel(level) {
    var t = 0; for (var l = 1; l < level; l++) t += LQ.xpForNext(l); return t;
  }

  /* ---------- streaks ---------- */
  function activeDays() {
    var set = {};
    state.history.forEach(function (h) { set[dayKey(h.t)] = true; });
    return set;
  }
  function currentStreak() {
    var days = activeDays(), d = new Date(), n = 0;
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);   // streak still alive if you did something yesterday
    while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function bestStreak() {
    var keys = Object.keys(activeDays()).sort(), best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      var t = new Date(k + "T12:00:00");
      if (prev && Math.round((t - prev) / 864e5) === 1) run++; else run = 1;
      if (run > best) best = run; prev = t;
    });
    return best;
  }

  /* ---------- deadlines and the late penalty ---------- */
  // A quest's deadline: its due date (or the day it was created) at its time (or 23:59)
  function deadline(q) {
    if (!q.due && !q.time) return null;
    var day = q.due || dayKey(q.created);
    return new Date(day + "T" + (q.time || "23:59") + ":00").getTime();
  }
  // XP the quest is worth right now: full XP on time, -10% per started hour late, never below 30%
  function xpFor(q, now) {
    var base = LQ.DIFFICULTIES[q.difficulty].xp, dl = deadline(q);
    now = now || Date.now();
    if (!dl || now <= dl) return { xp: base, base: base, lateMin: 0, penalty: 0, deadline: dl };
    var lateMin = Math.ceil((now - dl) / 60000), hours = Math.ceil(lateMin / 60);
    var penalty = Math.min(1 - LQ.LATE_FLOOR, hours * LQ.LATE_PENALTY);
    return { xp: Math.max(1, Math.round(base * (1 - penalty))), base: base, lateMin: lateMin, penalty: Math.round(penalty * 100), deadline: dl };
  }

  /* ---------- metrics used by achievements ---------- */
  function completedCount(filter) {
    return state.history.filter(function (h) { return !filter || filter(h); }).length;
  }
  LQ.metrics = {
    completed:   function () { return completedCount(); },
    created:     function () { return state.created; },
    dailyAll:    function () { return state.dailyAllDays; },
    bestStreak:  function () { return Math.max(bestStreak(), currentStreak()); },
    cat_study:   function () { return completedCount(function (h) { return h.category === "study"; }); },
    cat_health:  function () { return completedCount(function (h) { return h.category === "health"; }); },
    epic:        function () { return completedCount(function (h) { return h.difficulty === "epic"; }); },
    night:       function () { return completedCount(function (h) { var hr = new Date(h.t).getHours(); return hr >= 22 || hr < 4; }); },
    lookChanges: function () { return state.lookChanges; },
    onTime:      function () { return completedCount(function (h) { return h.onTime; }); },
    xp:          function () { return state.xp; },
    level:       function () { return levelInfo(state.xp).level; }
  };

  function achProgress(a) {
    var v = LQ.metrics[a.metric]();
    return { value: Math.min(v, a.goal), goal: a.goal, pct: Math.min(100, Math.round(v / a.goal * 100)), done: !!state.achievements[a.id] };
  }

  function checkAchievements() {
    var fresh = [];
    LQ.ACHIEVEMENTS.forEach(function (a) {
      if (!state.achievements[a.id] && LQ.metrics[a.metric]() >= a.goal) {
        state.achievements[a.id] = Date.now();
        fresh.push(a);
      }
    });
    return fresh;
  }

  /* ---------- unlocks ---------- */
  function isUnlocked(item) {
    if (!item || !item.unlock) return true;
    if (item.unlock.level) return levelInfo(state.xp).level >= item.unlock.level;
    if (item.unlock.ach) return !!state.achievements[item.unlock.ach];
    return true;
  }
  function unlockText(item) {
    if (!item.unlock) return "Unlocked";
    if (item.unlock.level) return "Reach level " + item.unlock.level;
    var a = LQ.ACHIEVEMENTS.filter(function (x) { return x.id === item.unlock.ach; })[0];
    return "Achievement: " + (a ? a.name : item.unlock.ach);
  }
  function allItems() {
    var out = [];
    Object.keys(LQ.ITEMS).forEach(function (slot) {
      LQ.ITEMS[slot].forEach(function (it) { out.push({ slot: slot, item: it, key: slot + ":" + it.id }); });
    });
    LQ.THEMES.forEach(function (t) { out.push({ slot: "theme", item: t, key: "theme:" + t.id }); });
    return out;
  }
  function unlockedKeys() {
    return allItems().filter(function (e) { return isUnlocked(e.item); }).map(function (e) { return e.key; });
  }
  function findItem(slot, id) {
    var list = slot === "theme" ? LQ.THEMES : LQ.ITEMS[slot];
    return (list || []).filter(function (i) { return i.id === id; })[0];
  }

  /* ---------- the core reward routine ---------- */
  function award(xp, entry) {
    var before = levelInfo(state.xp).level;
    var keysBefore = unlockedKeys();
    state.xp += xp;
    entry.t = entry.t || Date.now();
    entry.xp = xp;
    state.history.push(entry);
    var newAch = checkAchievements();
    newAch = newAch.concat(checkAchievements()); // level achievements can chain
    var after = levelInfo(state.xp).level;
    var keysAfter = unlockedKeys();
    var newItems = keysAfter.filter(function (k) { return keysBefore.indexOf(k) < 0; }).map(function (k) {
      var p = k.split(":"); return { slot: p[0], item: findItem(p[0], p[1]), key: k };
    });
    save();
    return { xp: xp, levelBefore: before, levelAfter: after, achievements: newAch, items: newItems };
  }

  /* ---------- daily quests ---------- */
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function todaysDaily() {
    if (state.daily.date !== dayKey()) { state.daily = { date: dayKey(), done: [] }; save(); }
    var pool = LQ.DAILY_POOL.slice(), seed = hashStr(dayKey()), picks = [];
    while (picks.length < 3) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      picks.push(pool.splice(seed % pool.length, 1)[0]);
    }
    return picks.map(function (q) {
      var d = LQ.DIFFICULTIES[q.difficulty];
      return Object.assign({}, q, { xp: d.xp + LQ.DAILY_BONUS, done: state.daily.done.indexOf(q.id) >= 0 });
    });
  }

  /* ---------- public API ---------- */
  LQ.store = {
    get state() { return state; },
    dayKey: dayKey,
    levelInfo: function () { return levelInfo(state.xp); },
    levelFor: levelInfo,
    deadline: deadline,
    xpFor: xpFor,
    xpAtLevel: xpAtLevel,
    currentStreak: currentStreak,
    bestStreak: bestStreak,
    achProgress: achProgress,
    isUnlocked: isUnlocked,
    unlockText: unlockText,
    findItem: findItem,
    allItems: allItems,
    on: function (fn) { listeners.push(fn); },
    save: save,

    addQuest: function (data) {
      var q = {
        id: uid(), title: data.title.trim(), category: data.category, difficulty: data.difficulty,
        notes: (data.notes || "").trim(), due: data.due || "", time: data.time || "", created: Date.now(), completed: false, completedAt: null
      };
      state.quests.unshift(q);
      state.created++;
      var ach = checkAchievements();
      save();
      return { quest: q, achievements: ach };
    },
    completeQuest: function (id) {
      var q = state.quests.filter(function (x) { return x.id === id; })[0];
      if (!q || q.completed) return null;
      var worth = xpFor(q);
      q.completed = true; q.completedAt = Date.now(); q.earned = worth.xp; q.lateMin = worth.lateMin;
      var res = award(worth.xp, { title: q.title, category: q.category, difficulty: q.difficulty, source: "quest",
        onTime: !!worth.deadline && worth.lateMin === 0, lateMin: worth.lateMin, penalty: worth.penalty });
      res.base = worth.base; res.penalty = worth.penalty; res.lateMin = worth.lateMin;
      return res;
    },
    deleteQuest: function (id) {
      var i = -1;
      state.quests.forEach(function (x, idx) { if (x.id === id) i = idx; });
      if (i < 0) return null;
      var removed = state.quests.splice(i, 1)[0];
      save();
      return { quest: removed, index: i };
    },
    restoreQuest: function (q, index) {
      state.quests.splice(Math.min(index, state.quests.length), 0, q); save();
    },
    clearCompleted: function () {
      var n = state.quests.length;
      state.quests = state.quests.filter(function (q) { return !q.completed; });
      save(); return n - state.quests.length;
    },
    todaysDaily: todaysDaily,
    completeDaily: function (id) {
      var list = todaysDaily(), q = list.filter(function (x) { return x.id === id; })[0];
      if (!q || q.done) return null;
      state.daily.done.push(id);
      if (state.daily.done.length === 3) state.dailyAllDays++;
      return award(q.xp, { title: q.title, category: q.category, difficulty: q.difficulty, source: "daily" });
    },
    setLook: function (slot, id) {
      var item = findItem(slot, id);
      if (!item || !isUnlocked(item) || state.look[slot] === id) return null;
      state.look[slot] = id;
      state.lookChanges++;
      var ach = checkAchievements();
      save();
      return { achievements: ach };
    },
    setLookAll: function (look) {
      state.look = Object.assign({}, state.look, look); state.lookChanges++;
      var ach = checkAchievements(); save(); return { achievements: ach };
    },
    markSeen: function (keys) {
      keys.forEach(function (k) { if (state.seen.indexOf(k) < 0) state.seen.push(k); }); save();
    },
    setSetting: function (k, v) { state.settings[k] = v; save(); },
    setName: function (n) { state.player.name = n; save(); },
    /* presentation helper on the Settings page */
    grantXp: function (n) { return award(n, { title: "Creative-mode XP boost", category: "personal", difficulty: "easy", source: "demo" }); },
    exportData: function () { return JSON.stringify(state, null, 2); },
    importData: function (text) {
      var s = JSON.parse(text);
      if (typeof s !== "object" || !Array.isArray(s.quests) || typeof s.xp !== "number") throw new Error("This file is not a LifeQuest save.");
      localStorage.setItem(KEY, JSON.stringify(s)); state = load(); save();
    },
    reset: function () { state = defaults(); save(); }
  };
})();
