/* Cele 8 labirinturi: generare (mereu aceleași, din „sămânță”), drumul corect și obstacolele. */
(function (JR) {
  'use strict';

  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var DIRS = [{ k: 'N', dx: 0, dz: -1, o: 'S' }, { k: 'S', dx: 0, dz: 1, o: 'N' }, { k: 'E', dx: 1, dz: 0, o: 'W' }, { k: 'W', dx: -1, dz: 0, o: 'E' }];

  /* labirint perfect (un singur drum între oricare două celule), cu algoritmul „backtracker” */
  function generate(w, h, seed, loops) {
    var R = rng(seed), cells = [];
    for (var z = 0; z < h; z++) { cells.push([]); for (var x = 0; x < w; x++) cells[z].push({ N: true, S: true, E: true, W: true, seen: false }); }
    var stack = [[0, 0]]; cells[0][0].seen = true;
    while (stack.length) {
      var cur = stack[stack.length - 1], cx = cur[0], cz = cur[1];
      var opts = DIRS.filter(function (d) { var nx = cx + d.dx, nz = cz + d.dz; return nx >= 0 && nz >= 0 && nx < w && nz < h && !cells[nz][nx].seen; });
      if (!opts.length) { stack.pop(); continue; }
      var d = opts[Math.floor(R() * opts.length)], nx = cx + d.dx, nz = cz + d.dz;
      cells[cz][cx][d.k] = false; cells[nz][nx][d.o] = false; cells[nz][nx].seen = true;
      stack.push([nx, nz]);
    }
    // câteva „scurtături” fac labirintul mai prietenos
    for (var i = 0; i < (loops || 0); i++) {
      var x2 = 1 + Math.floor(R() * (w - 2)), z2 = 1 + Math.floor(R() * (h - 2)), dd = DIRS[Math.floor(R() * 4)];
      cells[z2][x2][dd.k] = false; cells[z2 + dd.dz][x2 + dd.dx][dd.o] = false;
    }
    return { w: w, h: h, cells: cells, rand: R };
  }

  function solve(m) {
    var prev = {}, q = [[0, 0]], key = function (x, z) { return x + ',' + z; };
    prev[key(0, 0)] = null;
    while (q.length) {
      var c = q.shift();
      if (c[0] === m.w - 1 && c[1] === m.h - 1) break;
      DIRS.forEach(function (d) {
        if (m.cells[c[1]][c[0]][d.k]) return;
        var n = [c[0] + d.dx, c[1] + d.dz], k = key(n[0], n[1]);
        if (k in prev) return;
        prev[k] = c; q.push(n);
      });
    }
    var path = [], p = [m.w - 1, m.h - 1];
    while (p) { path.unshift(p); p = prev[key(p[0], p[1])]; }
    return path;
  }

  function deadEnds(m) {
    var out = [];
    for (var z = 0; z < m.h; z++) for (var x = 0; x < m.w; x++) {
      var c = m.cells[z][x], open = (!c.N) + (!c.S) + (!c.E) + (!c.W);
      if (open === 1 && !(x === 0 && z === 0) && !(x === m.w - 1 && z === m.h - 1)) out.push([x, z]);
    }
    return out;
  }

  JR.LEVELS = [
    { w: 4, h: 4, seed: 7, loops: 0, drag: 1.3, name: { ro: 'Primul zbor', en: 'First flight' },
      tip: { ro: 'Folosește săgețile (sau W A S D). Jetul se înclină și mingea pornește în direcția aleasă. Atenție: mingea nu are frână! Ca să oprești, împinge în sens opus.', en: 'Use the arrow keys (or W A S D). The jet tilts and the ball sets off in that direction. Careful: the ball has no brakes! To stop, push the opposite way.' } },
    { w: 5, h: 5, seed: 1, loops: 1, drag: 1.2, name: { ro: 'Coridoare', en: 'Corridors' },
      tip: { ro: 'Labirint mai mare. Ia curbele încet: cu cât mergi mai repede, cu atât îți trebuie mai multă forță ca să virezi.', en: 'A bigger maze. Take the corners slowly: the faster you go, the more force you need to turn.' } },
    { w: 6, h: 6, seed: 3, loops: 1, drag: 0.75, name: { ro: 'Aer subțire', en: 'Thin air' },
      tip: { ro: 'Aici aerul frânează mai puțin, așa că mingea alunecă mai mult (inerție!). Frânează din timp, înainte de curbe.', en: 'Here the air slows you down less, so the ball slides further (inertia!). Brake early, before the corners.' } },
    { w: 6, h: 6, seed: 16, loops: 1, drag: 1.0, wind: 3, name: { ro: 'Vântul', en: 'The wind' },
      tip: { ro: 'Pe zonele albastre cu săgeți bate vântul și te împinge. Înclină jetul împotriva vântului ca să-l învingi.', en: 'On the blue arrow tiles the wind blows and pushes you. Tilt the jet against the wind to beat it.' } },
    { w: 7, h: 7, seed: 2, loops: 2, drag: 0.85, wind: 6, name: { ro: 'Furtuna', en: 'The storm' },
      tip: { ro: 'Mai mult vânt, din mai multe direcții, și aer mai alunecos. Mergi încet și corectează mereu.', en: 'More wind from more directions, and slippier air. Go slowly and keep correcting.' } },
    { w: 7, h: 7, seed: 5, loops: 2, drag: 1.0, wind: 2, fuel: true, name: { ro: 'Rezervorul', en: 'The fuel tank' },
      tip: { ro: 'Jetul consumă combustibil chiar și când doar plutești. Cu cât îl înclini mai tare, cu atât consumă mai mult. Adună canistrele portocalii!', en: 'The jet burns fuel even when you only hover. The more you tilt it, the more it burns. Collect the orange cans!' } },
    { w: 8, h: 8, seed: 2, loops: 3, drag: 0.95, wind: 3, lasers: 4, name: { ro: 'Laserele', en: 'The lasers' },
      tip: { ro: 'Barierele roșii clipesc. Așteaptă să se stingă și treci repede! Dacă te atinge una, ești trimis puțin înapoi.', en: 'The red barriers blink. Wait until they switch off, then go through quickly! If one touches you, you are sent back a little.' } },
    { w: 9, h: 9, seed: 5, loops: 3, drag: 0.8, wind: 5, lasers: 5, fuel: true, name: { ro: 'Marele test', en: 'The grand test' },
      tip: { ro: 'Totul deodată: vânt, lasere, combustibil și aer alunecos. Arată tot ce ai învățat!', en: 'Everything at once: wind, lasers, fuel and slippery air. Show everything you have learned!' } }
  ];

  /* construiește un nivel complet: labirint + drum + obstacole */
  JR.buildLevel = function (i) {
    var L = JR.LEVELS[i], m = generate(L.w, L.h, L.seed, L.loops), R = m.rand;
    var path = solve(m);
    var lv = { def: L, maze: m, path: path, wind: [], lasers: [], cans: [] };
    var n = path.length;
    // vânt pe celule de pe drum (nu chiar la start sau la final)
    if (L.wind) {
      var used = {};
      for (var k = 0; k < L.wind; k++) {
        var idx = 2 + Math.floor((k + 0.5) / L.wind * (n - 4));
        if (used[idx]) continue; used[idx] = 1;
        var c = path[idx], d = DIRS[Math.floor(R() * 4)];
        lv.wind.push({ x: c[0], z: c[1], dx: d.dx, dz: d.dz });
      }
    }
    // lasere pe trecerile dintre două celule ale drumului
    if (L.lasers) {
      for (k = 0; k < L.lasers; k++) {
        var j = 2 + Math.floor((k + 0.6) / L.lasers * (n - 4));
        var a = path[j], b = path[j + 1];
        if (!b) continue;
        if (lv.wind.some(function (w) { return (w.x === a[0] && w.z === a[1]) || (w.x === b[0] && w.z === b[1]); })) j++;
        a = path[j]; b = path[j + 1]; if (!b) continue;
        lv.lasers.push({ a: a, b: b, back: path[Math.max(0, j - 1)], phase: R() * 3 });
      }
    }
    // canistre de combustibil: din 5 în 5 celule pe drum + câteva în fundături
    if (L.fuel) {
      for (k = 4; k < n - 1; k += 5) lv.cans.push({ x: path[k][0], z: path[k][1] });
      deadEnds(m).slice(0, 3).forEach(function (c) { lv.cans.push({ x: c[0], z: c[1] }); });
    }
    return lv;
  };
})(window.JR);
