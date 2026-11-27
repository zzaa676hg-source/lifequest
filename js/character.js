/* =========================================================================
   LifeQuest — blocky 3D character renderer
   Builds the character out of CSS-3D cuboids. Every face is a tiny
   <canvas> painted pixel-by-pixel from the player's "look", then scaled up
   with image-rendering: pixelated for the voxel vibe.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- colour helpers ---------- */
  function rgb(hex) { hex = hex.replace("#", ""); return [parseInt(hex.substr(0, 2), 16), parseInt(hex.substr(2, 2), 16), parseInt(hex.substr(4, 2), 16)]; }
  function toHex(c) { return "#" + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function shade(hex, f) { return toHex(rgb(hex).map(function (v) { return v * f; })); }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return toHex(A.map(function (v, i) { return v + (B[i] - v) * t; })); }
  function hash(x, y, s) { var h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

  function item(slot, id) { return (LQ.ITEMS[slot] || []).filter(function (i) { return i.id === id; })[0] || LQ.ITEMS[slot][0]; }

  /* A texture is a w*h array of colours (null = transparent) */
  function Tex(w, h, fill) { this.w = w; this.h = h; this.p = new Array(w * h).fill(fill || null); }
  Tex.prototype.set = function (x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; };
  Tex.prototype.get = function (x, y) { return this.p[y * this.w + x]; };
  Tex.prototype.each = function (fn) { for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) fn(x, y); };

  var FACE_LIGHT = { front: 1, back: 0.8, right: 0.9, left: 0.86, top: 1.12, bottom: 0.68 };

  /* how far a pixel on a side face is from the front of the cuboid */
  function fd(face, x, d) { return face === "right" ? x : face === "left" ? d - 1 - x : face === "front" ? 0 : d; }

  /* ---------- material palettes for armor and tools ---------- */
  var MAT = {
    wood:     ["#c89a5e", "#9a6a35", "#5c3a1a"],
    stone:    ["#b4b4b4", "#8a8a8a", "#5a5a5a"],
    iron:     ["#ffffff", "#d4d4d4", "#8f8f8f"],
    diamond:  ["#c8fffb", "#4be0d8", "#1b8f8a"],
    leather:  ["#a9733f", "#8b5a2b", "#5e3b1b"],
    chain:    ["#c9ced3", "#9aa0a6", "#5f656b"],
    gold:     ["#fff1a0", "#f4cf3a", "#b8891a"],
    obsidian: ["#6b4f96", "#3b2a55", "#1d1430"]
  };

  /* ======================================================================
     PAINTERS — each paints one face of one body part
     ====================================================================== */
  function colours(look) {
    var top = item("top", look.top);
    return {
      skin: item("skin", look.skin).color,
      eye: item("eyes", look.eyes).color,
      hair: item("hairColor", look.hairColor).color,
      top: top.id === "heart" ? "#2e2e36" : top.id === "tux" ? "#1f1f26" : item("topColor", look.topColor).color,
      pants: item("pantsColor", look.pantsColor).color,
      shoes: item("shoes", look.shoes).color
    };
  }

  function hairMask(style, face, x, y, d) {
    var f = fd(face, x, d), side = face === "left" || face === "right";
    switch (style) {
      case "short":
        if (face === "top") return true;
        if (face === "front") return y <= 1;
        if (side) return y <= 2 || (f >= 4 && y <= 5);
        if (face === "back") return y <= 5;
        return false;
      case "ponytail":
        if (face === "top") return true;
        if (face === "front") return y <= 1;
        if (side) return y <= 2 || (f >= 3 && y <= 4);
        if (face === "back") return y <= 6;
        return false;
      case "buzz":
        if (face === "top") return true;
        if (face === "front") return y === 0;
        if (side) return y <= 1;
        if (face === "back") return y <= 2;
        return false;
      case "long":
        if (face === "top") return true;
        if (face === "front") return y <= 1 || x === 0 || x === 7;
        if (side) return !(f === 0 && y >= 2 && y <= 3) || y <= 1 || f >= 1;
        if (face === "back") return true;
        return false;
      case "bob":
        if (face === "top") return true;
        if (face === "front") return y <= 1 || ((x === 0 || x === 7) && y <= 5);
        if (side) return y <= 5;
        if (face === "back") return y <= 6;
        return false;
      case "mohawk":
        if (face === "top") return x === 3 || x === 4;
        if (face === "front") return y === 0 && (x === 3 || x === 4);
        if (face === "back") return (x === 3 || x === 4) && y <= 5;
        return false;
    }
    return false;
  }

  function paintHead(face, t, look, C) {
    var d = 8;
    t.each(function (x, y) { t.set(x, y, C.skin); });
    if (face === "front" && look.bodyType === "female") {
      var lash = "#2a1a14";
      t.set(1, 3, lash); t.set(2, 3, mix(C.skin, lash, 0.35)); t.set(5, 3, mix(C.skin, lash, 0.35)); t.set(6, 3, lash);
      t.set(1, 4, "#f4f4f4"); t.set(2, 4, C.eye); t.set(5, 4, C.eye); t.set(6, 4, "#f4f4f4");
      t.set(0, 4, lash); t.set(7, 4, lash);
      t.set(1, 5, mix(C.skin, "#ff7d8f", 0.35)); t.set(6, 5, mix(C.skin, "#ff7d8f", 0.35));
      t.set(3, 5, shade(C.skin, 0.92)); t.set(4, 5, shade(C.skin, 0.92));
      t.set(3, 6, mix(C.skin, "#c8475e", 0.7)); t.set(4, 6, mix(C.skin, "#c8475e", 0.7));
    } else if (face === "front") {
      var brow = look.hairStyle === "bald" ? shade(C.skin, 0.75) : shade(C.hair, 1.05);
      [1, 2, 5, 6].forEach(function (x) { t.set(x, 3, mix(C.skin, brow, 0.55)); });
      t.set(1, 4, "#f4f4f4"); t.set(2, 4, C.eye); t.set(5, 4, C.eye); t.set(6, 4, "#f4f4f4");
      t.set(3, 5, shade(C.skin, 0.88)); t.set(4, 5, shade(C.skin, 0.88));
      t.set(2, 6, shade(C.skin, 0.8)); t.set(3, 6, shade(C.skin, 0.58)); t.set(4, 6, shade(C.skin, 0.58)); t.set(5, 6, shade(C.skin, 0.8));
    }
    if (face !== "bottom") {
      t.each(function (x, y) {
        if (hairMask(look.hairStyle, face, x, y, d)) t.set(x, y, (x + y) % 3 === 0 ? shade(C.hair, 0.86) : C.hair);
      });
    }
    paintHeadwear(face, t, look, C);
  }

  function paintHeadwear(face, t, look, C) {
    var d = 8, side = face === "left" || face === "right";
    switch (look.head) {
      case "headband":
        if (face !== "top" && face !== "bottom") for (var x = 0; x < 8; x++) t.set(x, 2, x % 2 ? "#e0453e" : "#c8342f");
        break;
      case "beanie":
        var b = "#2f6f9e", band = "#e8e8e8";
        t.each(function (x, y) {
          if (face === "top") t.set(x, y, (x + y) % 2 ? b : shade(b, 0.9));
          else if (face !== "bottom" && y <= 1) t.set(x, y, (x % 2) ? b : shade(b, 0.88));
          else if (face !== "bottom" && y === 2) t.set(x, y, band);
        });
        break;
      case "glasses":
      case "shades":
        var frame = "#1e1e22";
        if (face === "front") {
          [1, 2, 5, 6].forEach(function (x) { t.set(x, 3, frame); });
          t.set(0, 4, frame); t.set(3, 4, frame); t.set(4, 4, frame); t.set(7, 4, frame);
          if (look.head === "shades") { t.set(1, 4, "#3a3a44"); t.set(2, 4, "#121216"); t.set(5, 4, "#3a3a44"); t.set(6, 4, "#121216"); }
          else { t.set(1, 4, mix("#f4f4f4", "#9fd3ff", 0.4)); t.set(2, 4, mix(C.eye, "#9fd3ff", 0.3)); t.set(5, 4, mix(C.eye, "#9fd3ff", 0.3)); t.set(6, 4, mix("#f4f4f4", "#9fd3ff", 0.4)); }
        }
        if (side) for (var xx = 0; xx < 8; xx++) if (fd(face, xx, d) <= 3) t.set(xx, 4, frame);
        break;
      case "helmet":
        var m = MAT[look.armor === "none" ? "iron" : look.armor];
        t.each(function (x, y) {
          var on = face === "top" || (face === "front" && (y <= 1 || ((x === 0 || x === 7) && y <= 3))) ||
                   (side && y <= 4) || (face === "back" && y <= 5);
          if (!on) return;
          if (look.armor === "chain" && (x + y) % 2) return;
          var edge = (face === "front" && y === 1) || (side && y === 4) || (face === "back" && y === 5);
          t.set(x, y, edge ? m[2] : (hash(x, y, 9) > 0.8 ? m[0] : m[1]));
        });
        break;
    }
  }

  function paintTorso(face, t, look, C) {
    var top = look.top, c = C.top;
    t.each(function (x, y) { t.set(x, y, c); });
    if (face === "front" || face === "back") {
      t.each(function (x, y) {
        if (y === 11) t.set(x, y, shade(c, 0.82));
        if (top === "striped" && y % 3 === 0) t.set(x, y, "#efefef");
      });
    }
    if (face === "front") {
      if (top === "tee" || top === "striped") { t.set(3, 0, C.skin); t.set(4, 0, C.skin); }
      if (top === "hoodie") {
        for (var x = 0; x < 8; x++) t.set(x, 0, shade(c, 0.8));
        [1, 2, 3].forEach(function (y) { t.set(2, y, "#eeeeee"); t.set(5, y, "#eeeeee"); });
        for (var px = 2; px <= 5; px++) for (var py = 7; py <= 9; py++) t.set(px, py, shade(c, 0.84));
      }
      if (top === "jacket") {
        for (var y = 0; y < 12; y++) { t.set(3, y, "#ececec"); t.set(4, y, "#ececec"); }
        for (var ly = 0; ly < 5; ly++) { t.set(2, ly, shade(c, 0.75)); t.set(5, ly, shade(c, 0.75)); }
        t.set(1, 8, shade(c, 0.7)); t.set(6, 8, shade(c, 0.7));
      }
      if (top === "heart") {
        var H = ["..R..R..", ".RRRRRR.", ".RRRRRR.", "..RRRR..", "...RR..."];
        H.forEach(function (row, ry) { for (var rx = 0; rx < 8; rx++) if (row[rx] === "R") t.set(rx, ry + 3, (rx === 2 && ry === 1) ? "#ff9ab8" : "#e8344f"); });
        [1, 2].forEach(function (y) { t.set(2, y, "#bbbbbb"); t.set(5, y, "#bbbbbb"); });
      }
      if (top === "tux") {
        for (var ty = 0; ty < 12; ty++) { t.set(3, ty, "#f2f2f2"); t.set(4, ty, "#f2f2f2"); }
        t.set(2, 1, "#c8342f"); t.set(3, 1, "#8f1f1c"); t.set(4, 1, "#8f1f1c"); t.set(5, 1, "#c8342f");
        t.set(3, 5, "#222"); t.set(4, 8, "#222");
        for (var lap = 1; lap < 6; lap++) { t.set(2, lap + 1, "#101014"); t.set(5, lap + 1, "#101014"); }
      }
    }
    if (face === "back" && (top === "hoodie" || top === "heart")) {
      for (var hx = 1; hx < 7; hx++) for (var hy = 0; hy < 3; hy++) t.set(hx, hy, shade(c, 0.78));
    }
    if (face === "back" && look.hairStyle === "long" && look.head !== "pumpkin") {
      for (var lx = 1; lx < 7; lx++) for (var ly2 = 0; ly2 < 3; ly2++) t.set(lx, ly2, (lx + ly2) % 3 === 0 ? shade(C.hair, 0.86) : C.hair);
    }
    paintArmor("torso", face, t, look);
  }

  function longSleeves(top) { return top === "hoodie" || top === "jacket" || top === "heart" || top === "tux"; }

  function paintArm(face, t, look, C) {
    var long = longSleeves(look.top);
    t.each(function (x, y) {
      var c;
      if (face === "top") c = C.top;
      else if (face === "bottom") c = C.skin;
      else if (long) c = y <= 10 ? (y === 10 ? (look.top === "tux" ? "#f2f2f2" : shade(C.top, 0.8)) : C.top) : C.skin;
      else c = y <= 3 ? ((look.top === "striped" && y % 3 === 0) ? "#efefef" : (y === 3 ? shade(C.top, 0.85) : C.top)) : C.skin;
      t.set(x, y, c);
    });
    paintArmor("arm", face, t, look);
  }

  function paintLeg(face, t, look, C) {
    var shorts = look.pants === "shorts";
    t.each(function (x, y) {
      var c;
      if (face === "top") c = C.pants;
      else if (face === "bottom") c = shade(C.shoes, 0.7);
      else if (y >= 10) c = y === 11 ? shade(C.shoes, 0.8) : C.shoes;
      else if (shorts && y >= 5) c = y === 9 ? "#f0f0f0" : C.skin;
      else c = y === 0 ? shade(C.pants, 0.72) : (shorts && y === 4 ? shade(C.pants, 0.85) : C.pants);
      t.set(x, y, c);
    });
    paintArmor("leg", face, t, look);
  }

  function paintArmor(part, face, t, look) {
    if (look.armor === "none") return;
    var m = MAT[look.armor], chain = look.armor === "chain", obs = look.armor === "obsidian";
    t.each(function (x, y) {
      var on = false, edge = false;
      if (part === "torso") { on = true; edge = (face === "front" || face === "back") && (x === 0 || x === t.w - 1 || y === 0 || y === 11); }
      if (part === "arm") { on = face === "top" || y <= 4; edge = y === 4; }
      if (part === "leg") { on = face === "top" || face === "bottom" || y <= 7 || y >= 9; edge = y === 7 || y === 9; }
      if (!on) return;
      if (chain && (x + y) % 2 && !edge) return;
      var c = m[1];
      if (edge) c = m[2];
      else if (hash(x, y, part.length + 3) > 0.82) c = m[0];
      if (obs && hash(x, y, 77) > 0.9) c = "#b98cff";
      t.set(x, y, c);
    });
  }

  function paintCape(face, t, look) {
    var id = look.cape;
    var base = { red: "#b3202a", blue: "#2846a8", sunset: "#e8613c", void: "#1c0f33", legend: "#7a1020" }[id];
    t.each(function (x, y) {
      var c = base;
      if (id === "sunset") c = mix(mix("#ffb03a", "#ff5a7a", Math.min(1, y / 8)), "#7a3fc0", Math.max(0, (y - 8) / 8));
      if (face === "back") {
        if (id === "red" && y >= 14) c = "#f2c230";
        if (id === "blue" && (x === 0 || x === 9 || y === 15)) c = "#f2c230";
        if (id === "blue" && ((x === 4 || x === 5) && y >= 5 && y <= 8)) c = "#f2c230";
        if (id === "void" && hash(x, y, 5) > 0.86) c = hash(x, y, 6) > 0.5 ? "#ffffff" : "#b58cff";
        if (id === "legend") {
          if (x === 0 || x === 9 || y === 0 || y === 15) c = "#f2c230";
          var crown = ["Y..YY..Y", "YYYYYYYY", "YRYYYYRY", "YYYYYYYY"];
          if (y >= 5 && y <= 8 && x >= 1 && x <= 8 && crown[y - 5][x - 1] !== ".") c = crown[y - 5][x - 1] === "R" ? "#4be0d8" : "#f2c230";
        }
      } else if (face === "front") c = shade(c, 0.6);
      t.set(x, y, c);
    });
  }

  function paintCrown(face, t) {
    t.each(function (x, y) {
      if (face === "top" || face === "bottom") return;
      var on = y === 2 || (y === 1 && x !== 2 && x !== 5) || (y === 0 && (x === 0 || x === 7 || x === 3 || x === 4));
      if (!on) return;
      var c = hash(x, y, 4) > 0.7 ? "#fff1a0" : "#f4cf3a";
      if (y === 2 && (x === 3 || x === 4) && face === "front") c = "#e0262b";
      if (y === 2 && (x === 1 || x === 6)) c = "#4be0d8";
      t.set(x, y, c);
    });
  }

  function paintPumpkin(face, t) {
    t.each(function (x, y) {
      var c = x % 3 === 0 ? "#b85c0e" : (hash(x, y, 2) > 0.7 ? "#f39a2e" : "#e07b1a");
      if (face === "top") c = (x === 4 && y === 4) ? "#4a7a1e" : (x === 4 || y === 4 ? "#c76a12" : "#d9741a");
      t.set(x, y, c);
    });
    if (face === "front") {
      var F = [".........", ".........", ".........", ".EE...EE.", ".EE...EE.", ".........", ".MMMMMMM.", ".M.MMM.M.", "........."];
      F.forEach(function (row, y) { for (var x = 0; x < 9; x++) if (row[x] !== ".") t.set(x, y, (y === 4 || y === 6) ? "#ffcf3a" : "#3a1a05"); });
    }
  }

  /* ---------- held items: 16x16 sprites built algorithmically ---------- */
  function heldSprite(id, noOutline) {
    var t = new Tex(16, 16), m;
    function outline() {
      var src = t.p.slice();
      t.each(function (x, y) {
        if (src[y * 16 + x]) return;
        var n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (o) { var X = x + o[0], Y = y + o[1]; return X >= 0 && Y >= 0 && X < 16 && Y < 16 && src[Y * 16 + X]; });
        if (n) t.set(x, y, "#1b1b1f");
      });
    }
    if (/sword/.test(id)) {
      m = MAT[id === "wsword" ? "wood" : id === "isword" ? "iron" : "diamond"];
      for (var k = 0; k <= 9; k++) { var cx = 5 + k, cy = 10 - k; t.set(cx, cy, m[0]); t.set(cx + 1, cy, m[1]); t.set(cx, cy - 1, m[1]); }
      t.set(15, 0, m[0]);
      [[2, 9], [3, 10], [4, 11], [5, 12], [6, 13]].forEach(function (p) { t.set(p[0], p[1], "#4a2e14"); });
      [[3, 12], [2, 13], [1, 14]].forEach(function (p) { t.set(p[0], p[1], "#8b5a2b"); });
      t.set(0, 15, "#4a2e14");
    } else if (/pick/.test(id)) {
      m = MAT[id === "spick" ? "stone" : "diamond"];
      for (var i = 0; i < 11; i++) t.set(1 + i, 14 - i, i % 2 ? "#6b4421" : "#8b5a2b");
      [[5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 2], [11, 2], [12, 3], [13, 4], [13, 5], [14, 6], [14, 7], [14, 8], [14, 9]].forEach(function (p, j) { t.set(p[0], p[1], j % 3 ? m[1] : m[0]); });
      [[6, 2], [7, 2], [8, 2], [9, 2], [12, 4], [12, 5], [13, 6], [13, 7], [13, 8]].forEach(function (p) { t.set(p[0], p[1], m[2]); });
    } else if (id === "torch") {
      for (var y = 6; y < 16; y++) { t.set(7, y, "#8b5a2b"); t.set(8, y, "#6b4421"); }
      t.set(7, 5, "#ffd23a"); t.set(8, 5, "#ffb020"); t.set(7, 4, "#fff3a0"); t.set(8, 4, "#ffd23a");
      t.set(7, 3, "#ff8a1a"); t.set(8, 3, "#fff3a0"); t.set(8, 2, "#ff8a1a");
    } else if (id === "book") {
      for (var bx = 3; bx <= 12; bx++) for (var by = 3; by <= 13; by++) t.set(bx, by, bx === 12 ? "#f2ead8" : (by === 3 || by === 13 ? "#5a2f14" : "#7a3f1c"));
      for (var gy = 5; gy <= 11; gy++) t.set(5, gy, "#f2c230");
      t.set(8, 7, "#f2c230"); t.set(9, 7, "#f2c230"); t.set(8, 8, "#4be0d8"); t.set(9, 8, "#4be0d8");
    }
    if (!noOutline) outline();
    return t;
  }

  /* ---------- draw a texture into a canvas with lighting and grain ---------- */
  function draw(canvas, t, face, seed, lightOn) {
    canvas.width = t.w; canvas.height = t.h;
    var ctx = canvas.getContext("2d"), img = ctx.createImageData(t.w, t.h), L = lightOn === false ? 1 : FACE_LIGHT[face] || 1;
    t.each(function (x, y) {
      var c = t.get(x, y), i = (y * t.w + x) * 4;
      if (!c) { img.data[i + 3] = 0; return; }
      var n = 0.95 + hash(x, y, seed) * 0.09, v = rgb(c);
      img.data[i] = Math.min(255, v[0] * L * n); img.data[i + 1] = Math.min(255, v[1] * L * n); img.data[i + 2] = Math.min(255, v[2] * L * n); img.data[i + 3] = 255;
    });
    ctx.putImageData(img, 0, 0);
  }

  /* ======================================================================
     3D construction
     ====================================================================== */
  var FACES = ["front", "back", "left", "right", "top", "bottom"];

  function cuboid(w, h, d, P, cls) {
    var el = document.createElement("div");
    el.className = "mc-cub " + (cls || "");
    el.style.width = w * P + "px"; el.style.height = h * P + "px";
    var faces = {};
    FACES.forEach(function (f) {
      var c = document.createElement("canvas"), fw = w, fh = h, left = 0, top = 0, tr;
      if (f === "left" || f === "right") { fw = d; left = (w - d) / 2; }
      if (f === "top" || f === "bottom") { fh = d; top = (h - d) / 2; }
      switch (f) {
        case "front":  tr = "translateZ(" + d * P / 2 + "px)"; break;
        case "back":   tr = "rotateY(180deg) translateZ(" + d * P / 2 + "px)"; break;
        case "right":  tr = "rotateY(90deg) translateZ(" + w * P / 2 + "px)"; break;
        case "left":   tr = "rotateY(-90deg) translateZ(" + w * P / 2 + "px)"; break;
        case "top":    tr = "rotateX(90deg) translateZ(" + h * P / 2 + "px)"; break;
        case "bottom": tr = "rotateX(-90deg) translateZ(" + h * P / 2 + "px)"; break;
      }
      c.className = "mc-face mc-" + f;
      c.style.cssText = "width:" + (fw * P + 0.6) + "px;height:" + (fh * P + 0.6) + "px;left:" + (left * P - 0.3) + "px;top:" + (top * P - 0.3) + "px;transform:" + tr;
      el.appendChild(c); faces[f] = c;
    });
    return { el: el, faces: faces, w: w, h: h, d: d };
  }

  function part(cls, x, y, P) {
    var el = document.createElement("div");
    el.className = "mc-part " + cls;
    el.style.left = x * P + "px"; el.style.top = y * P + "px";
    return el;
  }

  /* ---------- the Character component ---------- */
  function Character(container, opts) {
    opts = opts || {};
    this.P = opts.scale || 10;
    this.look = Object.assign({}, LQ.DEFAULT_LOOK, opts.look || {});
    this.container = container;
    this.build();
    this.setLook(this.look);
    if (opts.drag !== false) this.enableDrag();
    if (opts.lookAt) this.enableLookAt();
    this.setAnim(opts.anim || "idle");
  }

  Character.prototype.build = function () {
    var P = this.P, self = this;
    this.container.innerHTML = "";
    this.container.classList.add("mc-stage");
    this.container.style.setProperty("--P", P + "px");
    var turn = document.createElement("div"); turn.className = "mc-turn";
    var fig = document.createElement("div"); fig.className = "mc-figure";
    fig.style.width = 16 * P + "px"; fig.style.height = 32 * P + "px";
    turn.appendChild(fig);
    var shadow = document.createElement("div"); shadow.className = "mc-shadow";
    shadow.style.width = 14 * P + "px"; shadow.style.height = 7 * P + "px";
    shadow.style.left = P + "px"; shadow.style.top = (32 * P - 3.5 * P) + "px";
    fig.appendChild(shadow);

    this.parts = {};
    function add(name, cls, x, y, w, h, d, parent) {
      var wrap = part(cls, x, y, P); wrap.style.width = w * P + "px"; wrap.style.height = h * P + "px";
      var cub = cuboid(w, h, d, P);
      wrap.appendChild(cub.el); (parent || fig).appendChild(wrap);
      self.parts[name] = { wrap: wrap, cub: cub };
      return wrap;
    }
    var aw = this.look.bodyType === "female" ? 3 : 4;   // slim arms for the female model
    this.builtBody = this.look.bodyType;
    var head = add("head", "mc-head", 4, 0, 8, 8, 8);
    add("body", "mc-body", 4, 8, 8, 12, 4);
    var armR = add("armR", "mc-arm mc-arm-r", 4 - aw, 8, aw, 12, 4);
    add("armL", "mc-arm mc-arm-l", 12, 8, aw, 12, 4);
    add("legR", "mc-leg mc-leg-r", 4, 20, 4, 12, 4);
    add("legL", "mc-leg mc-leg-l", 8, 20, 4, 12, 4);

    // accessories (inside the head so they move with it)
    var crown = add("crown", "mc-crown", 0, -3, 8, 3, 8, head);
    crown.querySelector(".mc-cub").classList.add("mc-open");
    add("pumpkin", "mc-pumpkin", -0.5, -0.5, 9, 9, 9, head);
    var tail = add("ponytail", "mc-ponytail", 3, 2, 2, 7, 2, head);
    tail.style.transform = "translateZ(" + (-4.8 * P) + "px) rotateX(-18deg)";

    // cape hangs from the shoulders behind the body
    var cape = add("cape", "mc-cape", 3, 8, 10, 16, 1);
    cape.style.transform = "translateZ(" + (-2.6 * P) + "px)";

    // held item: the 16x16 sprite is extruded into a solid by stacking layers
    var held = document.createElement("div"); held.className = "mc-held";
    held.style.width = 10 * P + "px"; held.style.height = 10 * P + "px";
    held.style.left = (aw / 2 * P - 5 * P) + "px"; held.style.top = (11 * P - 8.6 * P) + "px";
    this.heldLayers = [];
    var LAYERS = 12;
    for (var i = 0; i < LAYERS; i++) {
      var c = document.createElement("canvas"); c.className = "mc-held-layer" + (i > 0 && i < LAYERS - 1 ? " inner" : " outer");
      c.style.transform = "translateZ(" + ((i - (LAYERS - 1) / 2) * 0.085 * P) + "px)";
      held.appendChild(c); this.heldLayers.push(c);
    }
    armR.appendChild(held); this.held = held;

    // pet companion stands beside the hero
    this.pet = document.createElement("div"); this.pet.className = "mc-pet";
    this.pet.style.left = 21 * P + "px"; this.pet.style.top = 32 * P + "px";
    fig.appendChild(this.pet); this.builtPet = null;

    this.fig = fig; this.turn = turn;
    this.container.appendChild(turn);
  };

  Character.prototype.setLook = function (look) {
    this.look = Object.assign({}, this.look, look);
    if (this.builtBody !== undefined && this.builtBody !== this.look.bodyType) {
      var ry = this.ry; this.build(); if (ry !== undefined) this.setRotation(ry);
    }
    var L = this.look, C = colours(L), self = this;
    function paint(name, painter, seed) {
      var cub = self.parts[name].cub;
      FACES.forEach(function (f) {
        var w = (f === "left" || f === "right") ? cub.d : cub.w, h = (f === "top" || f === "bottom") ? cub.d : cub.h;
        var t = new Tex(w, h); painter(f, t, L, C);
        draw(cub.faces[f], t, f, seed + f.length);
      });
    }
    paint("head", paintHead, 1);
    paint("body", paintTorso, 2);
    paint("armR", paintArm, 3); paint("armL", paintArm, 4);
    paint("legR", paintLeg, 5); paint("legL", paintLeg, 6);
    this.parts.crown.wrap.style.display = L.head === "crown" ? "" : "none";
    if (L.head === "crown") paint("crown", function (f, t) { paintCrown(f, t); }, 7);
    this.parts.pumpkin.wrap.style.display = L.head === "pumpkin" ? "" : "none";
    if (L.head === "pumpkin") paint("pumpkin", function (f, t) { paintPumpkin(f, t); }, 8);
    this.parts.cape.wrap.style.display = L.cape === "none" ? "none" : "";
    if (L.cape !== "none") paint("cape", paintCape, 9);
    this.parts.ponytail.wrap.style.display = (L.hairStyle === "ponytail" && L.head !== "pumpkin") ? "" : "none";
    if (L.hairStyle === "ponytail") paint("ponytail", function (f, t) { t.each(function (x, y) { t.set(x, y, (x + y) % 3 === 0 ? shade(C.hair, 0.82) : (y === 0 && L.head !== "headband" ? "#c8342f" : C.hair)); }); }, 11);
    this.held.style.display = L.held === "none" ? "none" : "";
    if (L.held !== "none") {
      var spr = heldSprite(L.held), core = heldSprite(L.held, true);
      this.heldLayers.forEach(function (c) { draw(c, c.classList.contains("inner") ? core : spr, "front", 10, false); });
    }
    if (this.builtPet !== L.pet) { buildPet(this.pet, L.pet || "none", this.P); this.builtPet = L.pet; }
    this.container.classList.toggle("mc-has-pet", !!L.pet && L.pet !== "none");
    this.container.classList.toggle("mc-holding", L.held !== "none");
  };

  Character.prototype.setAnim = function (name) {
    this.container.classList.remove("mc-anim-idle", "mc-anim-walk", "mc-anim-none");
    this.container.classList.add("mc-anim-" + name);
    this.anim = name;
  };

  Character.prototype.celebrate = function () {
    var c = this.container; c.classList.remove("mc-jump"); void c.offsetWidth; c.classList.add("mc-jump");
    setTimeout(function () { c.classList.remove("mc-jump"); }, 1300);
  };

  Character.prototype.setRotation = function (deg) { this.turn.style.setProperty("--ry", deg + "deg"); this.ry = deg; };

  Character.prototype.enableDrag = function () {
    var self = this, startX = 0, startR = 0, dragging = false;
    this.ry = 25; this.setRotation(25);
    this.container.addEventListener("pointerdown", function (e) {
      dragging = true; startX = e.clientX; startR = self.ry;
      self.container.classList.add("mc-dragging");
      try { self.container.setPointerCapture(e.pointerId); } catch (err) {}
    });
    this.container.addEventListener("pointermove", function (e) {
      if (!dragging) return; self.setRotation(startR + (e.clientX - startX) * 0.6);
    });
    function stop() { dragging = false; self.container.classList.remove("mc-dragging"); }
    this.container.addEventListener("pointerup", stop);
    this.container.addEventListener("pointercancel", stop);
  };

  Character.prototype.enableLookAt = function () {
    var self = this;
    window.addEventListener("pointermove", function (e) {
      var head = self.parts.head.wrap;
      if (self.container.classList.contains("mc-dragging")) return;
      var r = self.container.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth, dy = (e.clientY - (r.top + r.height * 0.2)) / window.innerHeight;
      head.style.setProperty("--hy", Math.max(-35, Math.min(35, dx * 70)) + "deg");
      head.style.setProperty("--hx", Math.max(-20, Math.min(20, -dy * 50)) + "deg");
    });
  };

  /* ======================================================================
     PETS — small blocky companions. Each part: centre x, top y (negative
     = above the ground), centre z (positive = forward), size w/h/d,
     a base colour, optional face details and an animation class.
     ====================================================================== */
  function eyes(t, y, x1, x2, iris, pupil) {
    t.set(x1, y, iris); t.set(x2, y, iris);
    if (pupil) { t.set(x1, y + 1, pupil); t.set(x2, y + 1, pupil); }
  }
  var PETS = {
    pup: [
      { n: "body",  x: 0, y: -7, z: 0,    w: 4, h: 4, d: 8, c: "#c8945a", det: function (f, t) { if (f === "left" || f === "right") { t.set(3, 1, "#7a4a24"); t.set(4, 1, "#7a4a24"); t.set(4, 2, "#7a4a24"); } if (f === "bottom") t.each(function (x, y) { t.set(x, y, "#e8c9a0"); }); } },
      { n: "collar", x: 0, y: -7.6, z: 3.6, w: 4.4, h: 1, d: 1, c: "#c8342f", det: function (f, t) { if (f === "front") t.set(2, 0, "#f4cf3a"); } },
      { n: "head",  x: 0, y: -11, z: 5,   w: 5, h: 5, d: 5, c: "#c8945a", cls: "pet-head", det: function (f, t) { if (f === "front") { t.set(1, 1, "#1d1d1d"); t.set(3, 1, "#1d1d1d"); t.set(1, 0, "#ffffff"); t.set(3, 0, "#ffffff"); } } },
      { n: "snout", x: 0, y: -8.6, z: 8.4, w: 3, h: 2, d: 2, c: "#e8c9a0", cls: "pet-head", det: function (f, t) { if (f === "front") { t.set(1, 0, "#1d1d1d"); t.set(1, 1, "#d8667a"); } } },
      { n: "earL",  x: -2.9, y: -11, z: 5, w: 1, h: 3.5, d: 2, c: "#7a4a24", cls: "pet-head" },
      { n: "earR",  x: 2.9, y: -11, z: 5, w: 1, h: 3.5, d: 2, c: "#7a4a24", cls: "pet-head" },
      { n: "legFL", x: -1.2, y: -3, z: 2.8, w: 1.5, h: 3, d: 1.5, c: "#c8945a", cls: "pet-leg-a", paw: "#f0e0c8" },
      { n: "legFR", x: 1.2, y: -3, z: 2.8, w: 1.5, h: 3, d: 1.5, c: "#c8945a", cls: "pet-leg-b", paw: "#f0e0c8" },
      { n: "legBL", x: -1.2, y: -3, z: -2.8, w: 1.5, h: 3, d: 1.5, c: "#c8945a", cls: "pet-leg-b", paw: "#f0e0c8" },
      { n: "legBR", x: 1.2, y: -3, z: -2.8, w: 1.5, h: 3, d: 1.5, c: "#c8945a", cls: "pet-leg-a", paw: "#f0e0c8" },
      { n: "tail",  x: 0, y: -8, z: -5.5, w: 1, h: 1, d: 3.5, c: "#a87442", cls: "pet-tail", ox: "front" }
    ],
    cat: [
      { n: "body",  x: 0, y: -6, z: 0,    w: 3.5, h: 3.5, d: 7, c: "#8f8f99", det: function (f, t) { t.each(function (x, y) { if ((f === "top" && y % 2 === 0) || ((f === "left" || f === "right") && x % 2 === 0 && y < 2)) t.set(x, y, "#5d5d66"); }); } },
      { n: "head",  x: 0, y: -9.5, z: 4.4, w: 4.5, h: 4, d: 4, c: "#8f8f99", cls: "pet-head", det: function (f, t) { if (f === "front") { t.set(1, 1, "#6ddb3a"); t.set(3, 1, "#6ddb3a"); t.set(1, 2, "#1d1d1d"); t.set(3, 2, "#1d1d1d"); t.set(2, 3, "#ff8fa8"); } if (f === "top") { t.set(1, 1, "#5d5d66"); t.set(3, 1, "#5d5d66"); } } },
      { n: "earL",  x: -1.5, y: -10.6, z: 4.4, w: 1, h: 1.2, d: 1, c: "#5d5d66", cls: "pet-head" },
      { n: "earR",  x: 1.5, y: -10.6, z: 4.4, w: 1, h: 1.2, d: 1, c: "#5d5d66", cls: "pet-head" },
      { n: "legFL", x: -1, y: -2.5, z: 2.4, w: 1.2, h: 2.5, d: 1.2, c: "#8f8f99", cls: "pet-leg-a", paw: "#e6e6ea" },
      { n: "legFR", x: 1, y: -2.5, z: 2.4, w: 1.2, h: 2.5, d: 1.2, c: "#8f8f99", cls: "pet-leg-b", paw: "#e6e6ea" },
      { n: "legBL", x: -1, y: -2.5, z: -2.4, w: 1.2, h: 2.5, d: 1.2, c: "#8f8f99", cls: "pet-leg-b", paw: "#e6e6ea" },
      { n: "legBR", x: 1, y: -2.5, z: -2.4, w: 1.2, h: 2.5, d: 1.2, c: "#8f8f99", cls: "pet-leg-a", paw: "#e6e6ea" },
      { n: "tail",  x: 0, y: -12, z: -3.6, w: 1, h: 6.5, d: 1, c: "#8f8f99", cls: "pet-tail-up", oy: "bottom", det: function (f, t) { t.each(function (x, y) { if (y % 2 === 0) t.set(x, y, "#5d5d66"); }); } }
    ],
    fox: [
      { n: "body",  x: 0, y: -6.5, z: 0,  w: 4, h: 3.5, d: 7.5, c: "#e2762c", det: function (f, t) { if (f === "bottom") t.each(function (x, y) { t.set(x, y, "#f3efe6"); }); } },
      { n: "chest", x: 0, y: -6.8, z: 3.5, w: 3, h: 2.6, d: 1.2, c: "#f3efe6" },
      { n: "head",  x: 0, y: -10, z: 4.8, w: 4.6, h: 4, d: 4, c: "#e2762c", cls: "pet-head", det: function (f, t) { if (f === "front") { t.set(1, 1, "#1d1d1d"); t.set(3, 1, "#1d1d1d"); t.each(function (x, y) { if (y >= 2 && (x === 0 || x === 4)) t.set(x, y, "#f3efe6"); }); } } },
      { n: "snout", x: 0, y: -7.8, z: 7.6, w: 2.4, h: 1.6, d: 2.4, c: "#f3efe6", cls: "pet-head", det: function (f, t) { if (f === "front") t.set(1, 0, "#1d1d1d"); } },
      { n: "earL",  x: -1.6, y: -11.8, z: 4.6, w: 1.4, h: 1.8, d: 1, c: "#e2762c", cls: "pet-head", det: function (f, t) { t.each(function (x, y) { if (y === 0) t.set(x, y, "#2a1f1a"); }); } },
      { n: "earR",  x: 1.6, y: -11.8, z: 4.6, w: 1.4, h: 1.8, d: 1, c: "#e2762c", cls: "pet-head", det: function (f, t) { t.each(function (x, y) { if (y === 0) t.set(x, y, "#2a1f1a"); }); } },
      { n: "legFL", x: -1.2, y: -3, z: 2.6, w: 1.2, h: 3, d: 1.2, c: "#3a2a22", cls: "pet-leg-a" },
      { n: "legFR", x: 1.2, y: -3, z: 2.6, w: 1.2, h: 3, d: 1.2, c: "#3a2a22", cls: "pet-leg-b" },
      { n: "legBL", x: -1.2, y: -3, z: -2.6, w: 1.2, h: 3, d: 1.2, c: "#3a2a22", cls: "pet-leg-b" },
      { n: "legBR", x: 1.2, y: -3, z: -2.6, w: 1.2, h: 3, d: 1.2, c: "#3a2a22", cls: "pet-leg-a" },
      { n: "tail",  x: 0, y: -7.2, z: -6.6, w: 2.6, h: 2.6, d: 5.5, c: "#e2762c", cls: "pet-tail", ox: "front", det: function (f, t) { if (f === "back") t.each(function (x, y) { t.set(x, y, "#f3efe6"); }); if (f === "left" || f === "right") t.each(function (x, y) { if (x >= t.w - 2) t.set(x, y, "#f3efe6"); }); } }
    ],
    dragon: [
      { n: "body",  x: 0, y: -8, z: 0,    w: 4.5, h: 4.5, d: 8, c: "#6a3fb5", det: function (f, t) { if (f === "bottom") t.each(function (x, y) { t.set(x, y, y % 2 ? "#e8c35a" : "#d4ad45"); }); if (f === "top") t.each(function (x, y) { if (x === 2 && y % 2 === 0) t.set(x, y, "#f3e6c0"); }); } },
      { n: "head",  x: 0, y: -12.5, z: 5.2, w: 4.5, h: 4, d: 5, c: "#6a3fb5", cls: "pet-head", det: function (f, t) { if (f === "front") { t.set(1, 1, "#ffd23a"); t.set(3, 1, "#ffd23a"); t.set(1, 2, "#3a1a05"); t.set(3, 2, "#3a1a05"); } } },
      { n: "snout", x: 0, y: -10.4, z: 8.6, w: 3, h: 2, d: 2.6, c: "#7d52c7", cls: "pet-head", det: function (f, t) { if (f === "front") { t.set(0, 0, "#2a1450"); t.set(2, 0, "#2a1450"); } } },
      { n: "hornL", x: -1.3, y: -14.6, z: 4.4, w: 1, h: 2.2, d: 1, c: "#f3e6c0", cls: "pet-head" },
      { n: "hornR", x: 1.3, y: -14.6, z: 4.4, w: 1, h: 2.2, d: 1, c: "#f3e6c0", cls: "pet-head" },
      { n: "wingL", x: -5.2, y: -9.5, z: -0.5, w: 6, h: 0.6, d: 5, c: "#9b6be0", cls: "pet-wing-l", ox: "right", det: function (f, t) { if (f === "top" || f === "bottom") t.each(function (x, y) { if (x % 2 === 0) t.set(x, y, "#6a3fb5"); }); } },
      { n: "wingR", x: 5.2, y: -9.5, z: -0.5, w: 6, h: 0.6, d: 5, c: "#9b6be0", cls: "pet-wing-r", ox: "left", det: function (f, t) { if (f === "top" || f === "bottom") t.each(function (x, y) { if (x % 2 === 0) t.set(x, y, "#6a3fb5"); }); } },
      { n: "legFL", x: -1.4, y: -3.5, z: 2.6, w: 1.6, h: 3.5, d: 1.6, c: "#5a3399", cls: "pet-leg-a", paw: "#f3e6c0" },
      { n: "legFR", x: 1.4, y: -3.5, z: 2.6, w: 1.6, h: 3.5, d: 1.6, c: "#5a3399", cls: "pet-leg-b", paw: "#f3e6c0" },
      { n: "legBL", x: -1.4, y: -3.5, z: -2.6, w: 1.6, h: 3.5, d: 1.6, c: "#5a3399", cls: "pet-leg-b", paw: "#f3e6c0" },
      { n: "legBR", x: 1.4, y: -3.5, z: -2.6, w: 1.6, h: 3.5, d: 1.6, c: "#5a3399", cls: "pet-leg-a", paw: "#f3e6c0" },
      { n: "tail",  x: 0, y: -7, z: -6.8, w: 2, h: 2, d: 5.5, c: "#6a3fb5", cls: "pet-tail", ox: "front" },
      { n: "tip",   x: 0, y: -6.5, z: -10.2, w: 1.2, h: 1.2, d: 2.5, c: "#e8c35a", cls: "pet-tail", ox: "front", oz: 6.8 }
    ]
  };

  function buildPet(host, id, P) {
    host.innerHTML = "";
    var model = PETS[id];
    if (!model) return;
    host.dataset.pet = id;
    var sh = document.createElement("div"); sh.className = "mc-shadow";
    sh.style.width = 12 * P + "px"; sh.style.height = 14 * P + "px"; sh.style.left = -6 * P + "px"; sh.style.top = -7 * P + "px";
    host.appendChild(sh);
    var bob = document.createElement("div"); bob.className = "pet-bob"; host.appendChild(bob);
    model.forEach(function (m, i) {
      var pos = document.createElement("div"); pos.className = "mc-part";
      pos.style.left = (m.x - m.w / 2) * P + "px"; pos.style.top = m.y * P + "px";
      pos.style.width = m.w * P + "px"; pos.style.height = m.h * P + "px";
      pos.style.transform = "translateZ(" + m.z * P + "px)";
      var anim = document.createElement("div"); anim.className = "mc-part " + (m.cls || "");
      anim.style.width = "100%"; anim.style.height = "100%"; anim.style.left = "0"; anim.style.top = "0";
      var oz = m.ox === "front" ? (m.oz !== undefined ? m.oz - m.z : m.d / 2) : 0;
      if (m.cls === "pet-head") oz = 0;
      if (/pet-leg/.test(m.cls || "")) { anim.style.transformOrigin = "50% 0% 0px"; } else
      anim.style.transformOrigin = (m.ox === "right" ? "100%" : m.ox === "left" ? "0%" : "50%") + " " + (m.oy === "bottom" ? "100%" : "50%") + " " + oz * P + "px";
      var cub = cuboid(m.w, m.h, m.d, P);
      FACES.forEach(function (f) {
        var w = Math.max(1, Math.round((f === "left" || f === "right") ? m.d : m.w)), h = Math.max(1, Math.round((f === "top" || f === "bottom") ? m.d : m.h));
        var t = new Tex(w, h);
        t.each(function (x, y) { t.set(x, y, m.c); });
        if (m.paw && f !== "top") t.each(function (x, y) { if (f === "bottom" || y === h - 1) t.set(x, y, m.paw); });
        if (m.det) m.det(f, t);
        draw(cub.faces[f], t, f, 20 + i);
      });
      anim.appendChild(cub.el); pos.appendChild(anim); bob.appendChild(pos);
    });
  }

  function petIcon(id) {
    var model = PETS[id]; if (!model) return new Tex(8, 8);
    var head = model.filter(function (m) { return m.n === "head"; })[0];
    var t = new Tex(Math.round(head.w), Math.round(head.h));
    t.each(function (x, y) { t.set(x, y, head.c); });
    head.det("front", t);
    return t;
  }

  /* ---------- flat 2D head icon for the HUD ---------- */
  function paintHeadIcon(canvas, look) {
    look = Object.assign({}, LQ.DEFAULT_LOOK, look);
    var C = colours(look), t;
    if (look.head === "pumpkin") { t = new Tex(9, 9); paintPumpkin("front", t); }
    else { t = new Tex(8, 8); paintHead("front", t, look, C); }
    draw(canvas, t, "front", 1, false);
    if (look.head === "crown") {   // add a tiny crown band on top row
      var ctx = canvas.getContext("2d"); ctx.fillStyle = "#f4cf3a"; ctx.fillRect(0, 0, 8, 1); ctx.fillStyle = "#e0262b"; ctx.fillRect(3, 0, 2, 1);
    }
  }

  /* preview swatch for an item (used by the wardrobe) */
  function itemPreview(canvas, slot, it) {
    var t;
    if (slot === "held") { t = it.id === "none" ? new Tex(16, 16) : heldSprite(it.id); }
    else if (slot === "pet") { t = petIcon(it.id); }
    else if (slot === "bodyType") { var lb = Object.assign({}, LQ.DEFAULT_LOOK, LQ.store ? LQ.store.state.look : {}, { bodyType: it.id, head: "none" }); t = new Tex(8, 8); paintHead("front", t, lb, colours(lb)); }
    else if (slot === "hairStyle") { var lk = Object.assign({}, LQ.DEFAULT_LOOK, LQ.store ? LQ.store.state.look : {}, { hairStyle: it.id, head: "none" }); t = new Tex(8, 8); paintHead("front", t, lk, colours(lk)); }
    else if (slot === "head") { var lk2 = Object.assign({}, LQ.DEFAULT_LOOK, LQ.store ? LQ.store.state.look : {}, { head: it.id }); if (it.id === "pumpkin") { t = new Tex(9, 9); paintPumpkin("front", t); } else { t = new Tex(8, 8); paintHead("front", t, lk2, colours(lk2)); if (it.id === "crown") for (var x = 0; x < 8; x++) t.set(x, 0, x === 3 || x === 4 ? "#e0262b" : "#f4cf3a"); } }
    else if (slot === "cape") { t = new Tex(10, 16); if (it.id !== "none") paintCape("back", t, { cape: it.id }); }
    else if (slot === "armor") { var lk3 = Object.assign({}, LQ.DEFAULT_LOOK, { armor: it.id }); t = new Tex(8, 12); paintTorso("front", t, lk3, colours(lk3)); }
    else if (slot === "top") { var lk4 = Object.assign({}, LQ.DEFAULT_LOOK, LQ.store ? LQ.store.state.look : {}, { top: it.id, armor: "none", hairStyle: "bald" }); t = new Tex(8, 12); paintTorso("front", t, lk4, colours(lk4)); }
    else if (slot === "pants") { var lk5 = Object.assign({}, LQ.DEFAULT_LOOK, LQ.store ? LQ.store.state.look : {}, { pants: it.id, armor: "none" }); t = new Tex(4, 12); paintLeg("front", t, lk5, colours(lk5)); }
    if (t) draw(canvas, t, "front", 3, false);
  }

  LQ.Character = Character;
  LQ.paintHeadIcon = paintHeadIcon;
  LQ.itemPreview = itemPreview;
  LQ.color = { shade: shade, mix: mix };
})();
