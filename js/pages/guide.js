/* Guide page */
(function () {
  "use strict";
  var ui = LQ.ui, store = LQ.store;
  ui.init("guide");
  var rows = "", li = store.levelInfo();
  for (var l = 1; l <= 12; l++) {
    rows += "<tr" + (l === li.level ? ' style="background:rgba(91,191,58,.35)"' : "") + "><td>" + l + (l === li.level ? " (you)" : "") + "</td><td>" + LQ.xpForNext(l) + " XP</td><td>" + store.xpAtLevel(l).toLocaleString() + " XP</td></tr>";
  }
  ui.$("#level-table").innerHTML = rows;
})();
