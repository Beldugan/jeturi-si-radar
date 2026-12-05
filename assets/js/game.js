/* Secțiunea 5 – Joacă: mingiuța care plutește pe un jet și e condusă prin înclinarea jetului, prin 8 labirinturi. */
(function (JR) {
  'use strict';
  var E = JR.E, t = function (k, v) { return JR.t(k, v); };
  var S = 4, WALL_H = 2.2, TH = 0.4, BALL_R = 0.6, HOVER_Y = 1.25, G = 9.8, MAX_TILT = 32 * Math.PI / 180, WIND = 3.4;

  JR.addStrings({
    ro: {
      gmLevel: 'Nivelul {n} din 8', gmTime: 'Timp', gmFuel: 'Combustibil', gmStart: '▶ Pornește', gmNext: 'Nivelul următor →', gmAgain: '↻ Din nou',
      gmMap: '🗺️ Harta', gmWin: 'Ai ajuns la portal!', gmAll: '🏆 Ai terminat toate cele 8 labirinturi!', gmEmpty: 'Rezervorul s-a golit!',
      gmEmptyTxt: 'Fără combustibil, jetul se oprește și greutatea trage mingea jos. Mai încearcă și adună canistrele.',
      gmZap: '⚡ Laser! Înapoi puțin.', gmFuelUp: '⛽ +40 combustibil', gmWindT: '🌬️ Vânt! Înclină jetul împotriva lui.',
      gmLevels: 'Alege labirintul', gmLocked: '🔒', gmPar: 'Pentru 3 stele: sub {s} s',
      gmHow: '<b>Cum se joacă:</b> <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> sau <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> înclină jetul · <kbd>M</kbd> harta · <kbd>R</kbd> de la capăt. Pe tabletă folosește butoanele din colț.',
      gmPhys1: '<b>De ce plutește?</b> Jetul împinge în sus exact cât cântărește mingea (săgeata verde = săgeata roșie). Când înclini jetul, o parte din împingere (mov) trage mingea lateral.',
      gmPhys2: '<b>De ce nu se oprește singură?</b> Din cauza inerției! Mingea vrea să-și păstreze viteza. Doar aerul o frânează puțin. Ca să oprești, înclină jetul în sens opus.',
      gmPhys3: '<b>Vântul și combustibilul.</b> Vântul este o forță în plus care te împinge. Combustibilul este energia jetului: fără el nu mai există împingere.',
      gmGoal: 'portal', gmStartL: 'start'
    },
    en: {
      gmLevel: 'Level {n} of 8', gmTime: 'Time', gmFuel: 'Fuel', gmStart: '▶ Start', gmNext: 'Next level →', gmAgain: '↻ Again',
      gmMap: '🗺️ Map', gmWin: 'You reached the portal!', gmAll: '🏆 You finished all 8 mazes!', gmEmpty: 'The tank is empty!',
      gmEmptyTxt: 'With no fuel the jet stops and the weight pulls the ball down. Try again and collect the cans.',
      gmZap: '⚡ Laser! Back a little.', gmFuelUp: '⛽ +40 fuel', gmWindT: '🌬️ Wind! Tilt the jet against it.',
      gmLevels: 'Choose a maze', gmLocked: '🔒', gmPar: 'For 3 stars: under {s} s',
      gmHow: '<b>How to play:</b> <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> or <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> tilt the jet · <kbd>M</kbd> map · <kbd>R</kbd> restart. On a tablet use the buttons in the corner.',
      gmPhys1: '<b>Why does it hover?</b> The jet pushes up exactly as much as the ball weighs (green arrow = red arrow). When you tilt the jet, part of the thrust (purple) pulls the ball sideways.',
      gmPhys2: '<b>Why doesn’t it stop by itself?</b> Inertia! The ball wants to keep its speed. Only the air slows it a little. To stop, tilt the jet the opposite way.',
      gmPhys3: '<b>Wind and fuel.</b> Wind is an extra force pushing you. Fuel is the jet’s energy: without it there is no thrust.',
      gmGoal: 'portal', gmStartL: 'start'
    }
  });

  function loadProg() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem('jr_maze') || 'null'); } catch (e) {}
    return p || { unlocked: 1, stars: [0, 0, 0, 0, 0, 0, 0, 0] };
  }
  function saveProg(p) { try { localStorage.setItem('jr_maze', JSON.stringify(p)); } catch (e) {} }

  var PALETTE = [0x4a7bd1, 0x3fa58f, 0x8a6ad6, 0x3b8fc4, 0x5a6fa8, 0xc0803a, 0xb3475a, 0x7c8aa6];

  JR.Game = {
    init: function (app, level) {
      var self = this;
      this.app = app;
      this.prog = loadProg();
      this.level = Math.min(level || 0, this.prog.unlocked - 1);
      this.keys = {}; this.pad = { x: 0, z: 0 };
      this.onKey = function (e) {
        var k = e.key.toLowerCase(), down = e.type === 'keydown';
        var map = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' };
        if (map[k]) { self.keys[map[k]] = down; e.preventDefault(); }
        if (down && k === 'm') self.mapView = !self.mapView;
        if (down && k === 'r') self.load(self.level);
        if (down && (k === 'enter' || k === ' ') && self.state === 'intro') { self.start(); e.preventDefault(); }
      };
      window.addEventListener('keydown', this.onKey); window.addEventListener('keyup', this.onKey);
      this.load(this.level);
    },

    /* ---------- construirea nivelului ---------- */
    load: function (i) {
      var self = this;
      if (this.scene) E.disposeScene(this.scene);
      this.level = i;
      this.lv = JR.buildLevel(i);
      var m = this.lv.maze, W = m.w * S, H = m.h * S;
      this.ox = -W / 2; this.oz = -H / 2;
      var w = E.makeWorld({ sky: 0x0a1226, fogNear: 50, fogFar: 140, shadowSize: Math.max(W, H) * 0.7 });
      this.scene = w.scene; this.camera = w.camera; this.sun = w.sun;
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(W + 6, H + 6), new THREE.MeshStandardMaterial({ color: 0x18233b, roughness: 0.9 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; this.scene.add(floor);
      var grid = new THREE.GridHelper(Math.max(W, H) + 6, (Math.max(W, H) + 6) / 2, 0x2a3a60, 0x1f2c4a); grid.position.y = 0.01; this.scene.add(grid);

      // pereții, ca dreptunghiuri (folosite și la ciocniri)
      var walls = [];
      for (var z = 0; z < m.h; z++) for (var x = 0; x < m.w; x++) {
        var c = m.cells[z][x], cx = this.cx(x), cz = this.cz(z);
        if (c.N) walls.push({ x: cx, z: cz - S / 2, hx: S / 2 + TH / 2, hz: TH / 2 });
        if (c.W) walls.push({ x: cx - S / 2, z: cz, hx: TH / 2, hz: S / 2 + TH / 2 });
        if (z === m.h - 1 && c.S) walls.push({ x: cx, z: cz + S / 2, hx: S / 2 + TH / 2, hz: TH / 2 });
        if (x === m.w - 1 && c.E) walls.push({ x: cx + S / 2, z: cz, hx: TH / 2, hz: S / 2 + TH / 2 });
      }
      this.walls = walls;
      var wm = new THREE.MeshStandardMaterial({ color: PALETTE[i], roughness: 0.45, metalness: 0.15, emissive: PALETTE[i], emissiveIntensity: 0.12 });
      var inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wm, walls.length);
      var mtx = new THREE.Matrix4();
      walls.forEach(function (b, k) { mtx.compose(new THREE.Vector3(b.x, WALL_H / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.hx * 2, WALL_H, b.hz * 2)); inst.setMatrixAt(k, mtx); });
      inst.castShadow = true; inst.receiveShadow = true; this.scene.add(inst);
      var capM = new THREE.MeshBasicMaterial({ color: 0xbfe6ff });
      var caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), capM, walls.length);
      walls.forEach(function (b, k) { mtx.compose(new THREE.Vector3(b.x, WALL_H + 0.02, b.z), new THREE.Quaternion(), new THREE.Vector3(b.hx * 2 + 0.02, 0.05, b.hz * 2 + 0.02)); caps.setMatrixAt(k, mtx); });
      this.scene.add(caps);

      // start și portalul de sosire
      var sp = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 32), new THREE.MeshStandardMaterial({ color: 0x2f9e6a, emissive: 0x2f9e6a, emissiveIntensity: 0.3 }));
      sp.position.set(this.cx(0), 0.04, this.cz(0)); this.scene.add(sp);
      var gx = this.cx(m.w - 1), gz = this.cz(m.h - 1);
      this.goal = new THREE.Group(); this.goal.position.set(gx, 1.4, gz); this.scene.add(this.goal);
      var tor = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.14, 12, 48), new THREE.MeshStandardMaterial({ color: 0xffcf4a, emissive: 0xffaa00, emissiveIntensity: 0.8 }));
      this.goal.add(tor);
      var disc = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
      this.goal.add(disc);
      var gl = new THREE.PointLight(0xffc040, 1.4, 12); gl.position.set(gx, 2, gz); this.scene.add(gl);
      var gLab = E.label('🏁 ' + t('gmGoal'), '#ffcf4a', 0.9); gLab.position.set(gx, 3.4, gz); this.scene.add(gLab);

      // vânt
      this.windTex = this.makeArrowTex();
      this.winds = this.lv.wind.map(function (wd) {
        var tex = self.windTex.clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        var tile = new THREE.Mesh(new THREE.PlaneGeometry(S - TH, S - TH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false }));
        tile.rotation.x = -Math.PI / 2;
        tile.rotation.z = Math.atan2(-wd.dz, wd.dx); // săgețile texturii arată spre +x
        tile.position.set(self.cx(wd.x), 0.03, self.cz(wd.z)); self.scene.add(tile);
        return { x: self.cx(wd.x), z: self.cz(wd.z), dx: wd.dx, dz: wd.dz, tex: tex };
      });
      this.windParts = E.Jet(400, { life: 1.0, size: 0.25, hot: 0xcff3ff, cold: 0x5ec8ff }); this.scene.add(this.windParts);

      // lasere
      this.lasers = this.lv.lasers.map(function (L) {
        var ax = self.cx(L.a[0]), az = self.cz(L.a[1]), bx = self.cx(L.b[0]), bz = self.cz(L.b[1]);
        var mx = (ax + bx) / 2, mz = (az + bz) / 2, horiz = L.a[1] === L.b[1]; // trecere est-vest => laserul e pe direcția z
        var g = new THREE.Group(); g.position.set(mx, 0, mz); self.scene.add(g);
        var postM = new THREE.MeshStandardMaterial({ color: 0x40485c, metalness: 0.6, roughness: 0.4 });
        [-1, 1].forEach(function (s) { var p = new THREE.Mesh(new THREE.BoxGeometry(0.3, WALL_H, 0.3), postM); p.position.set(horiz ? 0 : s * (S / 2 - 0.2), WALL_H / 2, horiz ? s * (S / 2 - 0.2) : 0); g.add(p); });
        var bm = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.9 });
        var beams = [];
        [0.6, 1.25, 1.9].forEach(function (y) {
          var b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, S - 0.4, 8), bm);
          b.position.y = y; if (horiz) b.rotation.x = Math.PI / 2; else b.rotation.z = Math.PI / 2; g.add(b); beams.push(b);
        });
        return { x: mx, z: mz, horiz: horiz, mat: bm, phase: L.phase, back: L.back, on: false };
      });

      // canistre
      this.cans = this.lv.cans.map(function (c) {
        var g = new THREE.Group(); g.position.set(self.cx(c.x), 0.9, self.cz(c.z)); self.scene.add(g);
        var body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.4), new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xff6a00, emissiveIntensity: 0.35, roughness: 0.4 }));
        g.add(body);
        var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0x333333 })); cap.position.set(0.18, 0.55, 0); g.add(cap);
        return { g: g, taken: false };
      });

      // mingea, jetul, săgețile
      this.craft = E.makeCraft(BALL_R); this.scene.add(this.craft);
      this.jet = E.Jet(700, { life: 0.45, size: 0.3 }); this.scene.add(this.jet);
      this.aT = new E.Arrow(E.COL.thrust, null, { radius: 0.06 }); this.aW = new E.Arrow(E.COL.weight, null, { radius: 0.06 });
      this.aH = new E.Arrow(E.COL.horiz, null, { radius: 0.05, dashed: true }); this.aWind = new E.Arrow(0x5ec8ff, null, { radius: 0.05 });
      [this.aT, this.aW, this.aH, this.aWind].forEach(function (a) { self.scene.add(a); });

      this.pos = new THREE.Vector3(this.cx(0), HOVER_Y, this.cz(0)); this.vel = new THREE.Vector3();
      this.fuel = 100; this.time = 0; this.clock = 0; this.state = 'intro'; this.mapView = true; this.windShown = false; this.hoverOn = true;
      this.par = Math.round(this.lv.path.length * S / 2.6);
      this.camPos = new THREE.Vector3(0, Math.max(W, H) * 1.45, H * 0.28);
      this.camera.position.copy(this.camPos); this.camLook = new THREE.Vector3(0, 0, 0);
      this.buildHud(); this.buildPanel(); this.showIntro();
      this.app.resize();
    },

    cx: function (x) { return this.ox + x * S + S / 2; },
    cz: function (z) { return this.oz + z * S + S / 2; },

    makeArrowTex: function () {
      var cv = document.createElement('canvas'); cv.width = cv.height = 128;
      var g = cv.getContext('2d');
      g.fillStyle = 'rgba(94,200,255,0.18)'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(160,230,255,0.9)';
      [[20, 34], [74, 34], [20, 94], [74, 94]].forEach(function (p) {
        g.beginPath(); g.moveTo(p[0], p[1] - 9); g.lineTo(p[0] + 22, p[1] - 9); g.lineTo(p[0] + 22, p[1] - 18); g.lineTo(p[0] + 40, p[1]);
        g.lineTo(p[0] + 22, p[1] + 18); g.lineTo(p[0] + 22, p[1] + 9); g.lineTo(p[0], p[1] + 9); g.closePath(); g.fill();
      });
      var tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; return tex;
    },

    /* ---------- interfața ---------- */
    buildHud: function () {
      var self = this, h = this.app.hud; h.innerHTML = '';
      this.hInfo = E.html(h, 'card tl', '');
      E.html(h, 'card tr legend',
        '<div><span class="sw" style="background:#4be08a"></span>' + t('thrust') + '</div>' +
        '<div><span class="sw" style="background:#ff5d5d"></span>' + t('weight') + '</div>' +
        '<div><span class="sw" style="background:#c38bff"></span>' + t('horiz') + '</div>' +
        (this.winds.length ? '<div><span class="sw" style="background:#5ec8ff"></span>' + (JR.lang === 'ro' ? 'Vânt' : 'Wind') + '</div>' : ''));
      var mb = E.html(h, 'interactive', '<button class="btn">' + t('gmMap') + '</button>');
      mb.style.cssText = 'position:absolute;left:10px;bottom:10px';
      mb.querySelector('button').onclick = function () { self.mapView = !self.mapView; };
      var pad = E.html(h, 'pad interactive', '<span></span><button data-d="u">▲</button><span></span><button data-d="l">◀</button><span></span><button data-d="r">▶</button><span></span><button data-d="d">▼</button><span></span>');
      pad.querySelectorAll('button').forEach(function (b) {
        var d = b.getAttribute('data-d');
        var on = function (e) { e.preventDefault(); self.keys['p' + d] = true; b.classList.add('down'); };
        var off = function (e) { e.preventDefault(); self.keys['p' + d] = false; b.classList.remove('down'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
      });
      this.toastEl = E.html(h, 'toast', ''); this.toastEl.style.opacity = 0;
      this.overlay = null;
    },

    toast: function (txt) {
      var el = this.toastEl; el.textContent = txt; el.style.opacity = 1;
      clearTimeout(this.toastT); this.toastT = setTimeout(function () { el.style.opacity = 0; }, 1800);
    },

    dialog: function (html) {
      if (this.overlay) this.overlay.remove();
      this.overlay = E.html(this.app.hud, 'overlay', '<div class="dialog">' + html + '</div>');
      return this.overlay;
    },
    closeDialog: function () { if (this.overlay) { this.overlay.remove(); this.overlay = null; } },

    showIntro: function () {
      var self = this, L = this.lv.def;
      var o = this.dialog('<h2>' + t('gmLevel', { n: this.level + 1 }) + ' · ' + L.name[JR.lang] + '</h2><p>' + L.tip[JR.lang] + '</p><p><small>' + t('gmPar', { s: this.par }) + '</small></p><div class="row"><button class="btn on" id="gGo">' + t('gmStart') + '</button></div>');
      o.querySelector('#gGo').onclick = function () { self.start(); };
    },
    start: function () { this.closeDialog(); this.state = 'play'; this.mapView = false; },

    buildPanel: function () {
      var self = this, p = this.app.panel;
      p.innerHTML = '<h3>' + t('gmLevels') + '</h3><div class="levels">' + JR.LEVELS.map(function (L, i) {
        var locked = i >= self.prog.unlocked, st = self.prog.stars[i] || 0;
        return '<button class="lvl ' + (i === self.level ? 'cur ' : '') + (locked ? 'locked' : '') + '" data-l="' + i + '">' + (locked ? t('gmLocked') + ' ' : '') + (i + 1) + '. ' + L.name[JR.lang] +
          '<small>' + '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st) + '</small></button>';
      }).join('') + '</div>' +
        '<p>' + t('gmHow') + '</p>' +
        '<div class="explain"><div>' + t('gmPhys1') + '</div><div>' + t('gmPhys2') + '</div><div>' + t('gmPhys3') + '</div></div>';
      p.querySelectorAll('[data-l]').forEach(function (b) {
        b.onclick = function () { var i = +b.getAttribute('data-l'); if (i < self.prog.unlocked) self.load(i); };
      });
    },

    /* ---------- fizica ---------- */
    input: function () {
      var k = this.keys, x = 0, z = 0;
      if (k.l || k.pl) x -= 1; if (k.r || k.pr) x += 1; if (k.u || k.pu) z -= 1; if (k.d || k.pd) z += 1;
      var l = Math.hypot(x, z); if (l > 0) { x /= l; z /= l; }
      return { x: x, z: z, m: l > 0 ? 1 : 0 };
    },

    collide: function () {
      var p = this.pos, v = this.vel, r = BALL_R, hit = 0;
      for (var i = 0; i < this.walls.length; i++) {
        var b = this.walls[i];
        if (Math.abs(p.x - b.x) > b.hx + r || Math.abs(p.z - b.z) > b.hz + r) continue;
        var qx = Math.max(b.x - b.hx, Math.min(p.x, b.x + b.hx)), qz = Math.max(b.z - b.hz, Math.min(p.z, b.z + b.hz));
        var dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
        if (d >= r) continue;
        var nx, nz;
        if (d < 1e-6) { // centrul a intrat în perete: împinge pe axa cea mai scurtă
          var ox = b.hx - Math.abs(p.x - b.x), oz = b.hz - Math.abs(p.z - b.z);
          if (ox < oz) { nx = Math.sign(p.x - b.x) || 1; nz = 0; d = -ox; } else { nx = 0; nz = Math.sign(p.z - b.z) || 1; d = -oz; }
        } else { nx = dx / d; nz = dz / d; }
        p.x += nx * (r - d); p.z += nz * (r - d);
        var vn = v.x * nx + v.z * nz;
        if (vn < 0) { v.x -= 1.4 * vn * nx; v.z -= 1.4 * vn * nz; hit = Math.max(hit, -vn); }
      }
      if (hit > 1.2) JR.sfx.bump(hit);
    },

    update: function (dt) {
      var self = this, L = this.lv.def;
      this.clock += dt;
      var inp = this.state === 'play' ? this.input() : { x: 0, z: 0, m: 0 };
      var alpha = MAX_TILT * inp.m;
      var thrustDir = new THREE.Vector3(Math.sin(alpha) * inp.x, Math.cos(alpha), Math.sin(alpha) * inp.z);
      var T = this.hoverOn ? G / Math.cos(alpha) : 0; // pe kg: partea verticală ține mereu mingea sus
      var acc = new THREE.Vector3(thrustDir.x * T, 0, thrustDir.z * T);
      // vânt
      var windAcc = new THREE.Vector3();
      for (var i = 0; i < this.winds.length; i++) {
        var w = this.winds[i];
        w.tex.offset.x -= dt * 0.8;
        if (Math.abs(this.pos.x - w.x) < S / 2 && Math.abs(this.pos.z - w.z) < S / 2) {
          windAcc.set(w.dx * WIND, 0, w.dz * WIND);
          if (!this.windShown && this.state === 'play') { this.windShown = true; this.toast(t('gmWindT')); }
        }
        if (Math.random() < dt * 8) this.windParts.emit(new THREE.Vector3(w.x - w.dx * 1.6 + (Math.random() - 0.5) * 3 * Math.abs(w.dz), 0.4 + Math.random() * 1.6, w.z - w.dz * 1.6 + (Math.random() - 0.5) * 3 * Math.abs(w.dx)), new THREE.Vector3(w.dx, 0, w.dz), 60, 3.2, dt, 0.02);
      }
      this.windParts.update(dt);
      if (this.state === 'play' || this.state === 'empty') {
        acc.add(windAcc);
        acc.addScaledVector(this.vel, -L.drag * (this.hoverOn ? 1 : 3));
        // combustibil
        if (L.fuel && this.state === 'play') {
          this.fuel = Math.max(0, this.fuel - dt * (2.2 + 4 * inp.m));
          if (this.fuel <= 0) { this.hoverOn = false; this.state = 'empty'; this.emptyAt = this.clock; }
        }
        var steps = 4, h = dt / steps;
        for (var s = 0; s < steps; s++) {
          this.vel.x += acc.x * h; this.vel.z += acc.z * h;
          this.pos.x += this.vel.x * h; this.pos.z += this.vel.z * h;
          this.collide();
        }
        if (this.state === 'play') this.time += dt;
      }
      // înălțimea: plutește cu o mică legănare sau cade când nu mai are combustibil
      var targetY = this.hoverOn ? HOVER_Y + Math.sin(this.clock * 2.2) * 0.08 : BALL_R;
      this.pos.y += (targetY - this.pos.y) * Math.min(1, dt * (this.hoverOn ? 6 : 3));
      if (this.state === 'empty' && this.clock - this.emptyAt > 1.2 && !this.overlay) this.showEmpty();

      // lasere
      this.lasers.forEach(function (Lz) {
        var ph = (self.clock + Lz.phase) % 3.2, on = ph < 1.6, warn = ph > 2.9;
        Lz.on = on;
        Lz.mat.opacity = on ? 0.95 : warn ? (Math.sin(self.clock * 40) > 0 ? 0.5 : 0.05) : 0.06;
        if (on && self.state === 'play') {
          var dAlong = Lz.horiz ? Math.abs(self.pos.x - Lz.x) : Math.abs(self.pos.z - Lz.z);
          var dSide = Lz.horiz ? Math.abs(self.pos.z - Lz.z) : Math.abs(self.pos.x - Lz.x);
          if (dAlong < BALL_R + 0.05 && dSide < S / 2) {
            JR.sfx.zap(); self.toast(t('gmZap'));
            self.pos.set(self.cx(Lz.back[0]), HOVER_Y, self.cz(Lz.back[1])); self.vel.set(0, 0, 0);
          }
        }
      });
      // canistre
      this.cans.forEach(function (c) {
        if (c.taken) return;
        c.g.rotation.y += dt * 1.5; c.g.position.y = 0.9 + Math.sin(self.clock * 3) * 0.12;
        if (Math.hypot(self.pos.x - c.g.position.x, self.pos.z - c.g.position.z) < 1.1 && self.state === 'play') {
          c.taken = true; c.g.visible = false; self.fuel = Math.min(100, self.fuel + 40); JR.sfx.pickup(); self.toast(t('gmFuelUp'));
        }
      });
      // portalul
      this.goal.rotation.y += dt * 1.2;
      if (this.state === 'play' && Math.hypot(this.pos.x - this.goal.position.x, this.pos.z - this.goal.position.z) < 1.3) this.win();

      // mingea, jetul, săgețile
      this.craft.position.copy(this.pos);
      var sp = Math.hypot(this.vel.x, this.vel.z);
      if (sp > 0.3) { var tgt = Math.atan2(this.vel.x, this.vel.z); var dy = ((tgt - this.craft.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; this.craft.rotation.y += dy * Math.min(1, dt * 5); }
      var ex = thrustDir.clone().negate();
      this.craft.aimExhaust(ex);
      if (this.hoverOn) {
        this.jet.emit(this.craft.nozzleWorld(new THREE.Vector3()), ex, 160 + 120 * inp.m, 5, dt);
        JR.jetLevel(0.25 + 0.35 * inp.m);
      } else JR.jetLevel(0);
      this.jet.update(dt, 0.02);
      var c = this.pos, k = 0.13;
      if (this.hoverOn) {
        this.aT.set(c, thrustDir.clone().multiplyScalar(T), k);
        this.aH.set(c, new THREE.Vector3(thrustDir.x * T, 0, thrustDir.z * T), k);
      } else { this.aT.visible = false; this.aH.visible = false; }
      this.aW.set(c, new THREE.Vector3(0, -G, 0), k);
      this.aWind.set(new THREE.Vector3(c.x, c.y + 0.9, c.z), windAcc, 0.35);

      // camera
      var W = this.lv.maze.w * S, H = this.lv.maze.h * S;
      var want, look;
      if (this.mapView) { want = new THREE.Vector3(0, Math.max(W, H) * 1.45, H * 0.28); look = new THREE.Vector3(0, 0, 0); }
      else { want = new THREE.Vector3(c.x, c.y + 13, c.z + 8.5); look = c.clone(); }
      this.camPos.lerp(want, Math.min(1, dt * 3)); this.camLook.lerp(look, Math.min(1, dt * 4));
      this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
      this.sun.position.set(c.x + 12, 25, c.z + 10); this.sun.target.position.set(c.x, 0, c.z);

      // HUD
      var info = '<h4>' + t('gmLevel', { n: this.level + 1 }) + ' · ' + L.name[JR.lang] + '</h4>' +
        '<div>' + t('gmTime') + ': <span class="num">' + JR.num(this.time, 1) + ' s</span> <small>(★★★ &lt; ' + this.par + ' s)</small></div>';
      if (L.fuel) info += '<div>' + t('gmFuel') + '</div><div class="bar"><i style="width:' + this.fuel + '%"></i></div>';
      this.hInfo.innerHTML = info;
    },

    win: function () {
      var self = this;
      this.state = 'won'; this.vel.set(0, 0, 0); JR.sfx.win();
      var st = this.time <= this.par ? 3 : this.time <= this.par * 1.5 ? 2 : 1;
      this.prog.stars[this.level] = Math.max(this.prog.stars[this.level] || 0, st);
      this.prog.unlocked = Math.max(this.prog.unlocked, Math.min(8, this.level + 2));
      saveProg(this.prog);
      var last = this.level === 7;
      var o = this.dialog('<h2>' + (last ? t('gmAll') : t('gmWin')) + '</h2><div class="stars">' + '★★★'.slice(0, st) + '<span style="opacity:.3">' + '★★★'.slice(0, 3 - st) + '</span></div>' +
        '<p>' + t('gmTime') + ': <b>' + JR.num(this.time, 1) + ' s</b></p><div class="row">' +
        '<button class="btn" id="gA">' + t('gmAgain') + '</button>' + (last ? '' : '<button class="btn on" id="gN">' + t('gmNext') + '</button>') + '</div>');
      o.querySelector('#gA').onclick = function () { self.load(self.level); };
      if (!last) o.querySelector('#gN').onclick = function () { self.load(self.level + 1); };
      this.buildPanel();
    },

    showEmpty: function () {
      var self = this;
      var o = this.dialog('<h2>' + t('gmEmpty') + '</h2><p>' + t('gmEmptyTxt') + '</p><div class="row"><button class="btn on" id="gA">' + t('gmAgain') + '</button></div>');
      o.querySelector('#gA').onclick = function () { self.load(self.level); };
    },

    render: function (r) { r.render(this.scene, this.camera); },
    dispose: function () {
      window.removeEventListener('keydown', this.onKey); window.removeEventListener('keyup', this.onKey);
      JR.jetLevel(0); if (this.scene) E.disposeScene(this.scene);
    }
  };
})(window.JR);
