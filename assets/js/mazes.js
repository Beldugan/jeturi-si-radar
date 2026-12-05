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

  /* ob: obstacole pe verticală — low = zid jos (treci pe deasupra), beam = grindă (treci pe dedesubt), win = fereastră (treci prin mijloc) */
  JR.LEVELS = [
    { w: 4, h: 4, seed: 7, loops: 0, drag: 1.3, ob: ['low'], name: { ro: 'Primul zbor', en: 'First flight' },
      tip: { ro: 'Acum vezi totul din mingiuță! ↑ ↓ o duc înainte și înapoi, ← → o rotesc. Pe drum e un zid jos portocaliu: ține apăsat W (sau Spațiu) ca să urci peste el, apoi S ca să cobori. Mingea nu are frână – ca să oprești, împinge în sens opus.', en: 'Now you see everything from inside the ball! ↑ ↓ move it forward and back, ← → turn it. There is a low orange wall on the way: hold W (or Space) to climb over it, then S to come down. The ball has no brakes – to stop, push the opposite way.' } },
    { w: 5, h: 5, seed: 1, loops: 1, drag: 1.2, ob: ['beam', 'low', 'beam'], name: { ro: 'Sus și jos', en: 'Up and down' },
      tip: { ro: 'Apar grinzile albastre agățate de tavan: ca să treci pe sub ele, coboară cu S. Peste zidurile portocalii urci cu W. Urmărește înălțimea pe bara din stânga jos.', en: 'Blue beams hang from the ceiling: go down with S to pass under them. Climb over the orange walls with W. Watch your height on the bar at the bottom left.' } },
    { w: 6, h: 6, seed: 3, loops: 1, drag: 0.75, ob: ['low', 'beam', 'win', 'low'], name: { ro: 'Aer subțire', en: 'Thin air' },
      tip: { ro: 'Aerul frânează mai puțin, deci mingea alunecă mai mult (inerție!). Nou: fereastra mov – treci exact prin mijloc, nici prea sus, nici prea jos.', en: 'The air slows you less, so the ball slides further (inertia!). New: the purple window – go right through the middle, not too high and not too low.' } },
    { w: 6, h: 6, seed: 16, loops: 1, drag: 1.0, wind: 3, ob: ['beam', 'low', 'win'], name: { ro: 'Vântul', en: 'The wind' },
      tip: { ro: 'Pe pătratele albastre cu săgeți bate vântul și te împinge. Înclină jetul împotriva vântului. Obstacolele sus-jos rămân!', en: 'On the blue arrow tiles the wind pushes you. Tilt the jet against the wind. The up-and-down obstacles are still there!' } },
    { w: 7, h: 7, seed: 2, loops: 2, drag: 0.85, wind: 5, ob: ['low', 'win', 'beam', 'low', 'win'], name: { ro: 'Furtuna', en: 'The storm' },
      tip: { ro: 'Vânt din mai multe direcții, aer alunecos și multe obstacole. Mergi încet și corectează mereu înălțimea.', en: 'Wind from several directions, slippery air and lots of obstacles. Go slowly and keep correcting your height.' } },
    { w: 7, h: 7, seed: 5, loops: 2, drag: 1.0, wind: 2, fuel: true, ob: ['low', 'beam', 'low', 'win'], name: { ro: 'Rezervorul', en: 'The fuel tank' },
      tip: { ro: 'Jetul consumă combustibil tot timpul; când urci sau înclini jetul, consumă mai mult. Unele canistre portocalii plutesc sus – urcă după ele!', en: 'The jet burns fuel all the time; climbing or tilting burns more. Some orange cans float up high – climb to get them!' } },
    { w: 8, h: 8, seed: 2, loops: 3, drag: 0.95, wind: 3, lasers: 3, ob: ['win', 'low', 'beam', 'win', 'low'], name: { ro: 'Laserele', en: 'The lasers' },
      tip: { ro: 'Barierele roșii clipesc și acoperă tot coridorul, de jos până sus. Așteaptă să se stingă și treci repede! Dacă te ating, ești trimis puțin înapoi.', en: 'The red barriers blink and fill the whole corridor, bottom to top. Wait until they switch off and go through quickly! If they touch you, you are sent back a little.' } },
    { w: 9, h: 9, seed: 5, loops: 3, drag: 0.8, wind: 4, lasers: 4, fuel: true, ob: ['low', 'win', 'beam', 'low', 'win', 'beam', 'win'], name: { ro: 'Marele test', en: 'The grand test' },
      tip: { ro: 'Totul deodată: ziduri, grinzi, ferestre, vânt, lasere și combustibil. Arată tot ce ai învățat!', en: 'Everything at once: walls, beams, windows, wind, lasers and fuel. Show everything you have learned!' } }
  ];

  /* construiește un nivel complet: labirint + drum + obstacole */
  JR.buildLevel = function (i) {
    var L = JR.LEVELS[i], m = generate(L.w, L.h, L.seed, L.loops), R = m.rand;
    var path = solve(m);
    var lv = { def: L, maze: m, path: path, wind: [], lasers: [], cans: [], obst: [] };
    var n = path.length, usedPass = {}, k, j;
    function freePass(j0) { // caută o trecere liberă pornind de la j0
      for (var d = 0; d < n; d++) {
        var c1 = j0 + d, c2 = j0 - d;
        if (c1 >= 1 && c1 <= n - 3 && !usedPass[c1] && !usedPass[c1 - 1] && !usedPass[c1 + 1]) return c1;
        if (c2 >= 1 && c2 <= n - 3 && !usedPass[c2] && !usedPass[c2 - 1] && !usedPass[c2 + 1]) return c2;
      }
      return -1;
    }
    // obstacole sus-jos pe trecerile dintre celulele drumului
    var ob = L.ob || [];
    for (k = 0; k < ob.length; k++) {
      j = freePass(1 + Math.floor((k + 0.5) / ob.length * (n - 3)));
      if (j < 0) break;
      usedPass[j] = 1;
      lv.obst.push({ a: path[j], b: path[j + 1], type: ob[k] });
    }
    // lasere pe trecerile rămase libere
    if (L.lasers) {
      for (k = 0; k < L.lasers; k++) {
        j = freePass(2 + Math.floor((k + 0.3) / L.lasers * (n - 4)));
        if (j < 0) break;
        usedPass[j] = 1;
        lv.lasers.push({ a: path[j], b: path[j + 1], back: path[Math.max(0, j - 1)], phase: R() * 3 });
      }
    }
    // vânt pe celule de pe drum, departe de lasere și obstacole (nu chiar la start sau la final)
    if (L.wind) {
      var used = {};
      var nearPass = function (idx) { for (var q = idx - 2; q <= idx + 1; q++) if (usedPass[q]) return true; return false; };
      for (k = 0; k < L.wind; k++) {
        var idx = 2 + Math.floor((k + 0.5) / L.wind * (n - 4)), tries = 0;
        while ((used[idx] || nearPass(idx)) && tries < n) { idx = 2 + ((idx - 2 + 1) % (n - 4)); tries++; }
        if (tries >= n) continue;
        used[idx] = 1;
        var c = path[idx], d = DIRS[Math.floor(R() * 4)];
        lv.wind.push({ x: c[0], z: c[1], dx: d.dx, dz: d.dz });
      }
    }
    // canistre de combustibil: din 5 în 5 celule pe drum (una jos, una sus) + câteva în fundături
    if (L.fuel) {
      var hi = false;
      for (k = 4; k < n - 1; k += 5) { lv.cans.push({ x: path[k][0], z: path[k][1], high: hi }); hi = !hi; }
      deadEnds(m).slice(0, 3).forEach(function (c) { lv.cans.push({ x: c[0], z: c[1], high: false }); });
    }
    return lv;
  };
})(window.JR);
