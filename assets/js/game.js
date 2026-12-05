/* Secțiunea 5 – Joacă: zbori DIN mingiuță (FPV) prin 8 labirinturi. Jetul se înclină ca să mergi înainte,
   iar împingerea mai mare sau mai mică te ridică sau te coboară peste ziduri, pe sub grinzi și prin ferestre. */
(function (JR) {
  'use strict';
  var E = JR.E, t = function (k, v) { return JR.t(k, v); };
  var S = 4, WALL_H = 4, TH = 0.4, BALL_R = 0.6, START_Y = 1.2, MIN_Y = 0.75, MAX_Y = 3.3;
  var G = 9.8, MAX_TILT = 30 * Math.PI / 180, WIND = 3.4, CLIMB = 4.5, TURN = 1.9;
  // obstacole pe verticală: bucăți [jos, sus] ocupate în coridor
  var OB = { low: [[0, 1.3]], beam: [[2.2, WALL_H]], win: [[0, 0.9], [2.9, WALL_H]] };
  var OBCOL = { low: 0xff9a3c, beam: 0x5ec8ff, win: 0xc38bff };

  JR.addStrings({
    ro: {
      gmLevel: 'Nivelul {n} din 8', gmTime: 'Timp', gmFuel: 'Combustibil', gmHeight: 'Înălțime', gmStart: '▶ Pornește', gmNext: 'Nivelul următor →', gmAgain: '↻ Din nou',
      gmMap: '🗺️ Harta', gmCam: '🎥 Camera', gmFpv: 'din minge (FPV)', gmChase: 'din spate', gmWin: 'Ai ajuns la portal!', gmAll: '🏆 Ai terminat toate cele 8 labirinturi!', gmEmpty: 'Rezervorul s-a golit!',
      gmEmptyTxt: 'Fără combustibil, jetul se oprește și greutatea trage mingea jos. Mai încearcă și adună canistrele.',
      gmZap: '⚡ Laser! Înapoi puțin.', gmFuelUp: '⛽ +50 combustibil', gmWindT: '🌬️ Vânt! Înclină jetul împotriva lui.',
      gmBump_low: '🧱 Zid jos – urcă cu W!', gmBump_beam: '🪵 Grindă – coboară cu S!', gmBump_win: '🪟 Fereastră – treci prin mijloc!',
      gmLevels: 'Alege labirintul', gmLocked: '🔒', gmPar: 'Pentru 3 stele: sub {s} s', gmForces: 'Forțele (văzute din lateral)',
      gmHow: '<b>Cum se joacă:</b> <kbd>↑</kbd><kbd>↓</kbd> înainte / înapoi · <kbd>←</kbd><kbd>→</kbd> te rotești · <kbd>A</kbd><kbd>D</kbd> mergi lateral · <kbd>W</kbd> sau <kbd>Spațiu</kbd> urci · <kbd>S</kbd> sau <kbd>Shift</kbd> cobori · <kbd>C</kbd> schimbi camera · <kbd>M</kbd> harta mare · <kbd>R</kbd> de la capăt. Pe tabletă folosește butoanele din colț.',
      gmObs: '<b>Obstacolele:</b> <span style="color:#ff9a3c">■ zid jos</span> – treci pe deasupra · <span style="color:#5ec8ff">■ grindă</span> – treci pe dedesubt · <span style="color:#c38bff">■ fereastră</span> – treci prin mijloc · <span style="color:#ff5d5d">■ laser</span> – așteaptă să se stingă.',
      gmPhys1: '<b>Cum urci și cobori?</b> Când împingerea în sus e mai mare decât greutatea, mingea urcă. Când e mai mică, coboară. Când sunt egale, plutește la aceeași înălțime.',
      gmPhys2: '<b>De ce nu se oprește singură?</b> Din cauza inerției! Mingea vrea să-și păstreze viteza – și când o rotești, continuă să alunece în direcția veche. Ca să oprești, înclină jetul în sens opus.',
      gmPhys3: '<b>Vântul și combustibilul.</b> Vântul este o forță în plus care te împinge. Combustibilul este energia jetului: urcatul și înclinatul jetului consumă mai mult.',
      gmGoal: 'portal'
    },
    en: {
      gmLevel: 'Level {n} of 8', gmTime: 'Time', gmFuel: 'Fuel', gmHeight: 'Height', gmStart: '▶ Start', gmNext: 'Next level →', gmAgain: '↻ Again',
      gmMap: '🗺️ Map', gmCam: '🎥 Camera', gmFpv: 'from the ball (FPV)', gmChase: 'from behind', gmWin: 'You reached the portal!', gmAll: '🏆 You finished all 8 mazes!', gmEmpty: 'The tank is empty!',
      gmEmptyTxt: 'With no fuel the jet stops and the weight pulls the ball down. Try again and collect the cans.',
      gmZap: '⚡ Laser! Back a little.', gmFuelUp: '⛽ +50 fuel', gmWindT: '🌬️ Wind! Tilt the jet against it.',
      gmBump_low: '🧱 Low wall – climb with W!', gmBump_beam: '🪵 Beam – go down with S!', gmBump_win: '🪟 Window – go through the middle!',
      gmLevels: 'Choose a maze', gmLocked: '🔒', gmPar: 'For 3 stars: under {s} s', gmForces: 'Forces (seen from the side)',
      gmHow: '<b>How to play:</b> <kbd>↑</kbd><kbd>↓</kbd> forward / back · <kbd>←</kbd><kbd>→</kbd> turn · <kbd>A</kbd><kbd>D</kbd> slide sideways · <kbd>W</kbd> or <kbd>Space</kbd> climb · <kbd>S</kbd> or <kbd>Shift</kbd> go down · <kbd>C</kbd> change camera · <kbd>M</kbd> big map · <kbd>R</kbd> restart. On a tablet use the buttons in the corner.',
      gmObs: '<b>Obstacles:</b> <span style="color:#ff9a3c">■ low wall</span> – go over it · <span style="color:#5ec8ff">■ beam</span> – go under it · <span style="color:#c38bff">■ window</span> – go through the middle · <span style="color:#ff5d5d">■ laser</span> – wait until it switches off.',
      gmPhys1: '<b>How do you climb and go down?</b> When the upward thrust is bigger than the weight, the ball climbs. When it is smaller, the ball sinks. When they are equal, it hovers at the same height.',
      gmPhys2: '<b>Why doesn’t it stop by itself?</b> Inertia! The ball wants to keep its speed – even when you turn it, it keeps sliding the old way. To stop, tilt the jet the opposite way.',
      gmPhys3: '<b>Wind and fuel.</b> Wind is an extra force pushing you. Fuel is the jet’s energy: climbing and tilting the jet burn more.',
      gmGoal: 'portal'
    }
  });

  function loadProg() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem('jr_maze') || 'null'); } catch (e) {}
    return p || { unlocked: 1, stars: [0, 0, 0, 0, 0, 0, 0, 0] };
  }
  function saveProg(p) { try { localStorage.setItem('jr_maze', JSON.stringify(p)); } catch (e) {} }

  var PALETTE = [0x5d6f94, 0x4c7f6a, 0x6f6a8a, 0x5a7686, 0x6a6a7e, 0x77805a, 0x7e5c6c, 0x5c6878]; // culori stinse: obstacolele colorate ies în evidență

  /* textură cu dungi pentru pereți: în FPV ajută la simțul vitezei */
  function wallTexture() {
    var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(0,0,0,0.13)';
    for (var i = 0; i < 4; i++) g.fillRect(i * 32, 0, 3, 128);
    g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, 60, 128, 4);
    var tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  }

  /* dungi de avertizare (culoare + negru) pentru obstacole */
  var hazardCache = {};
  function hazardTexture(hex) {
    if (hazardCache[hex]) return hazardCache[hex];
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var g = cv.getContext('2d');
    g.fillStyle = E.css(hex); g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(20,20,30,0.85)';
    for (var i = -64; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 14, 0); g.lineTo(i + 14 - 64, 64); g.lineTo(i - 64, 64); g.closePath(); g.fill(); }
    var tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 1);
    return (hazardCache[hex] = tx);
  }

  JR.Game = {
    init: function (app, level) {
      var self = this;
      this.app = app;
      this.prog = loadProg();
      this.level = Math.min(level || 0, this.prog.unlocked - 1);
      this.keys = {};
      this.view = 'fpv';
      this.onKey = function (e) {
        var k = e.key.toLowerCase(), down = e.type === 'keydown';
        var map = { arrowup: 'f', arrowdown: 'b', arrowleft: 'tl', arrowright: 'tr', a: 'sl', d: 'sr', w: 'up', ' ': 'up', s: 'dn', shift: 'dn' };
        if (k === ' ' && self.state === 'intro') { if (down) self.start(); e.preventDefault(); return; }
        if (map[k]) { self.keys[map[k]] = down; e.preventDefault(); }
        if (!down) return;
        if (k === 'm') self.mapView = !self.mapView;
        if (k === 'c') self.toggleView();
        if (k === 'r') self.load(self.level);
        if (k === 'enter' && self.state === 'intro') self.start();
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
      var w = E.makeWorld({ sky: 0x0a1226, fogNear: 14, fogFar: 60, shadowSize: Math.max(W, H) * 0.7 });
      this.scene = w.scene; this.camera = w.camera; this.sun = w.sun;
      this.camera.near = 0.05; this.camera.updateProjectionMatrix();
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(W + 6, H + 6), new THREE.MeshStandardMaterial({ color: 0x18233b, roughness: 0.9 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; this.scene.add(floor);
      var grid = new THREE.GridHelper(Math.max(W, H) + 6, (Math.max(W, H) + 6) / 2, 0x2f4472, 0x22325a); grid.position.y = 0.01; this.scene.add(grid);
      // tavan transparent ca să nu ieși din labirint pe deasupra
      var ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
      ceil.rotation.x = Math.PI / 2; ceil.position.y = WALL_H; this.scene.add(ceil);

      // pereții labirintului (folosiți și la ciocniri)
      var walls = [];
      for (var z = 0; z < m.h; z++) for (var x = 0; x < m.w; x++) {
        var c = m.cells[z][x], cx = this.cx(x), cz = this.cz(z);
        if (c.N) walls.push({ x: cx, z: cz - S / 2, hx: S / 2 + TH / 2, hz: TH / 2 });
        if (c.W) walls.push({ x: cx - S / 2, z: cz, hx: TH / 2, hz: S / 2 + TH / 2 });
        if (z === m.h - 1 && c.S) walls.push({ x: cx, z: cz + S / 2, hx: S / 2 + TH / 2, hz: TH / 2 });
        if (x === m.w - 1 && c.E) walls.push({ x: cx + S / 2, z: cz, hx: TH / 2, hz: S / 2 + TH / 2 });
      }
      this.walls = walls;
      var wm = new THREE.MeshStandardMaterial({ color: PALETTE[i], map: wallTexture(), roughness: 0.55, metalness: 0.1, emissive: PALETTE[i], emissiveIntensity: 0.05 });
      var inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wm, walls.length);
      var mtx = new THREE.Matrix4(), col = new THREE.Color();
      walls.forEach(function (b, k) {
        mtx.compose(new THREE.Vector3(b.x, WALL_H / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.hx * 2, WALL_H, b.hz * 2)); inst.setMatrixAt(k, mtx);
        var v = 0.82 + ((k * 37) % 19) / 19 * 0.3; inst.setColorAt(k, col.setRGB(v, v, v)); // nuanțe ușor diferite: te orientezi mai ușor
      });
      inst.castShadow = true; inst.receiveShadow = true; this.scene.add(inst);
      var caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xbfe6ff }), walls.length);
      walls.forEach(function (b, k) { mtx.compose(new THREE.Vector3(b.x, WALL_H + 0.02, b.z), new THREE.Quaternion(), new THREE.Vector3(b.hx * 2 + 0.02, 0.05, b.hz * 2 + 0.02)); caps.setMatrixAt(k, mtx); });
      this.scene.add(caps);

      // start și portalul de sosire
      var sp = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 32), new THREE.MeshStandardMaterial({ color: 0x2f9e6a, emissive: 0x2f9e6a, emissiveIntensity: 0.3 }));
      sp.position.set(this.cx(0), 0.04, this.cz(0)); this.scene.add(sp);
      var gx = this.cx(m.w - 1), gz = this.cz(m.h - 1);
      this.goal = new THREE.Group(); this.goal.position.set(gx, 1.8, gz); this.scene.add(this.goal);
      this.goal.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.15, 12, 48), new THREE.MeshStandardMaterial({ color: 0xffcf4a, emissive: 0xffaa00, emissiveIntensity: 0.9 })));
      this.goal.add(new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.35, side: THREE.DoubleSide })));
      var gl = new THREE.PointLight(0xffc040, 1.6, 14); gl.position.set(gx, 2, gz); this.scene.add(gl);
      var gLab = E.label('🏁 ' + t('gmGoal'), '#ffcf4a', 0.9); gLab.position.set(gx, 3.5, gz); this.scene.add(gLab);

      // obstacolele sus-jos (zid jos, grindă, fereastră) — cutii 3D
      this.obBoxes = [];
      this.obst = this.lv.obst.map(function (o) {
        var p = self.passage(o.a, o.b);
        var grp = new THREE.Group(); self.scene.add(grp);
        hazardCache = {};
        var mat = new THREE.MeshStandardMaterial({ map: hazardTexture(OBCOL[o.type]), emissive: OBCOL[o.type], emissiveIntensity: 0.35, roughness: 0.5 });
        var stripe = new THREE.MeshBasicMaterial({ color: 0x111111 });
        OB[o.type].forEach(function (seg) {
          var y0 = seg[0], y1 = seg[1], hy = (y1 - y0) / 2;
          var bx = p.horiz ? 0.25 : (S - TH) / 2, bz = p.horiz ? (S - TH) / 2 : 0.25;
          var mesh = new THREE.Mesh(new THREE.BoxGeometry(bx * 2, y1 - y0, bz * 2), mat);
          mesh.position.set(p.x, y0 + hy, p.z); mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
          // dungă neagră pe muchia liberă: se vede bine de unde începe golul
          var edgeY = y0 === 0 ? y1 - 0.06 : y0 + 0.06;
          var ed = new THREE.Mesh(new THREE.BoxGeometry(bx * 2 + 0.02, 0.1, bz * 2 + 0.02), stripe); ed.position.set(p.x, edgeY, p.z); grp.add(ed);
          self.obBoxes.push({ x: p.x, z: p.z, hx: bx, hz: bz, y0: y0, y1: y1, type: o.type });
        });
        return { x: p.x, z: p.z, horiz: p.horiz, type: o.type };
      });

      // vânt
      var arrowTex = this.makeArrowTex();
      this.winds = this.lv.wind.map(function (wd) {
        var tex = arrowTex.clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        var tile = new THREE.Mesh(new THREE.PlaneGeometry(S - TH, S - TH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false }));
        tile.rotation.x = -Math.PI / 2; tile.rotation.z = Math.atan2(-wd.dz, wd.dx);
        tile.position.set(self.cx(wd.x), 0.03, self.cz(wd.z)); self.scene.add(tile);
        return { x: self.cx(wd.x), z: self.cz(wd.z), dx: wd.dx, dz: wd.dz, tex: tex };
      });
      this.windParts = E.Jet(400, { life: 1.0, size: 0.25, hot: 0xcff3ff, cold: 0x5ec8ff }); this.scene.add(this.windParts);

      // lasere: acoperă tot coridorul, de jos până sus
      this.lasers = this.lv.lasers.map(function (L) {
        var p = self.passage(L.a, L.b);
        var g = new THREE.Group(); g.position.set(p.x, 0, p.z); self.scene.add(g);
        var postM = new THREE.MeshStandardMaterial({ color: 0x40485c, metalness: 0.6, roughness: 0.4 });
        [-1, 1].forEach(function (s) { var q = new THREE.Mesh(new THREE.BoxGeometry(0.3, WALL_H, 0.3), postM); q.position.set(p.horiz ? 0 : s * (S / 2 - 0.2), WALL_H / 2, p.horiz ? s * (S / 2 - 0.2) : 0); g.add(q); });
        var bm = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.9 });
        [0.5, 1.2, 1.9, 2.6, 3.3].forEach(function (y) {
          var b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, S - 0.4, 8), bm);
          b.position.y = y; if (p.horiz) b.rotation.x = Math.PI / 2; else b.rotation.z = Math.PI / 2; g.add(b);
        });
        return { x: p.x, z: p.z, horiz: p.horiz, mat: bm, phase: L.phase, back: L.back, on: false };
      });

      // canistre (unele plutesc sus)
      this.cans = this.lv.cans.map(function (c) {
        var y = c.high ? 2.8 : 0.9;
        var g = new THREE.Group(); g.position.set(self.cx(c.x), y, self.cz(c.z)); self.scene.add(g);
        g.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.4), new THREE.MeshStandardMaterial({ color: 0xff8a1f, emissive: 0xff6a00, emissiveIntensity: 0.4, roughness: 0.4 })));
        var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0x333333 })); cap.position.set(0.18, 0.55, 0); g.add(cap);
        return { g: g, y: y, taken: false };
      });

      // mingea, jetul, săgețile (se văd în camera „din spate”)
      this.craft = E.makeCraft(BALL_R); this.scene.add(this.craft);
      this.jet = E.Jet(700, { life: 0.45, size: 0.3 }); this.scene.add(this.jet);
      this.aT = new E.Arrow(E.COL.thrust, null, { radius: 0.06 }); this.aW = new E.Arrow(E.COL.weight, null, { radius: 0.06 });
      this.aH = new E.Arrow(E.COL.horiz, null, { radius: 0.05, dashed: true }); this.aWind = new E.Arrow(0x5ec8ff, null, { radius: 0.05 });
      [this.aT, this.aW, this.aH, this.aWind].forEach(function (a) { self.scene.add(a); });

      // poziția și direcția de start: cu fața spre prima celulă a drumului
      this.pos = new THREE.Vector3(this.cx(0), START_Y, this.cz(0)); this.vel = new THREE.Vector3();
      var p1 = this.lv.path[1]; this.yaw = Math.atan2(-(p1[0] - 0), -(p1[1] - 0));
      this.fuel = 100; this.time = 0; this.clock = 0; this.state = 'intro'; this.mapView = false; this.windShown = false; this.hoverOn = true; this.lastBump = 0;
      this.par = Math.round(this.lv.path.length * S / 2.3) + this.obst.length * 2 + this.lasers.length * 4;
      this.camPos = new THREE.Vector3(0, Math.max(W, H) * 1.45, H * 0.28); this.camLook = new THREE.Vector3();
      this.camera.position.copy(this.camPos); this.camera.lookAt(0, 0, 0);
      this.buildHud(); this.buildPanel(); this.buildMinimap(); this.showIntro();
      this.app.resize();
    },

    cx: function (x) { return this.ox + x * S + S / 2; },
    cz: function (z) { return this.oz + z * S + S / 2; },
    passage: function (a, b) { return { x: (this.cx(a[0]) + this.cx(b[0])) / 2, z: (this.cz(a[1]) + this.cz(b[1])) / 2, horiz: a[1] === b[1] }; },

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

    toggleView: function () {
      this.view = this.view === 'fpv' ? 'chase' : 'fpv';
      if (this.camBtn) this.camBtn.textContent = t('gmCam') + ': ' + (this.view === 'fpv' ? t('gmFpv') : t('gmChase'));
      this.fpvDeco.style.display = this.view === 'fpv' ? '' : 'none';
    },

    /* ---------- interfața ---------- */
    buildHud: function () {
      var self = this, h = this.app.hud; h.innerHTML = '';
      // ramă de „cabină” și țintă în centru pentru FPV
      this.fpvDeco = E.html(h, '', '<div style="position:absolute;inset:0;box-shadow:inset 0 0 90px 30px rgba(255,194,58,.22);border-radius:12px"></div>' +
        '<div style="position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid rgba(255,255,255,.55);border-radius:50%"></div>' +
        '<div style="position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;background:#fff;border-radius:50%"></div>');
      this.fpvDeco.style.display = this.view === 'fpv' ? '' : 'none';
      this.hInfo = E.html(h, 'card tl', '');
      this.mini = E.html(h, 'card tr', '<canvas width="200" height="200" style="width:clamp(110px,14vw,190px);height:auto;display:block"></canvas>');
      this.miniCtx = this.mini.querySelector('canvas').getContext('2d');
      this.forceCard = E.html(h, 'card bl', '<div style="font-size:.8em;color:#9fb0cc">' + t('gmForces') + '</div><canvas width="230" height="150" style="width:clamp(130px,16vw,215px);height:auto;display:block"></canvas>');
      this.forceCtx = this.forceCard.querySelector('canvas').getContext('2d');
      this.forceCard.style.bottom = '54px';
      var bar = E.html(h, 'interactive', '<button class="btn" id="gMap">' + t('gmMap') + '</button> <button class="btn" id="gCam"></button>');
      bar.style.cssText = 'position:absolute;left:10px;bottom:10px';
      bar.querySelector('#gMap').onclick = function () { self.mapView = !self.mapView; };
      this.camBtn = bar.querySelector('#gCam');
      this.camBtn.textContent = t('gmCam') + ': ' + (this.view === 'fpv' ? t('gmFpv') : t('gmChase'));
      this.camBtn.onclick = function () { self.toggleView(); };
      var pad = E.html(h, 'pad interactive',
        '<button data-d="tl" title="←">⟲</button><button data-d="f" title="↑">▲</button><button data-d="tr" title="→">⟳</button><button data-d="up" title="W" style="color:#4be08a">⤒</button>' +
        '<button data-d="sl" title="A">◀</button><button data-d="b" title="↓">▼</button><button data-d="sr" title="D">▶</button><button data-d="dn" title="S" style="color:#ff9a3c">⤓</button>');
      pad.style.gridTemplateColumns = 'repeat(4, 52px)'; pad.style.gridTemplateRows = 'repeat(2, 52px)';
      pad.querySelectorAll('button').forEach(function (b) {
        var d = b.getAttribute('data-d');
        var on = function (e) { e.preventDefault(); self.keys['p' + d] = true; b.classList.add('down'); };
        var off = function (e) { e.preventDefault(); self.keys['p' + d] = false; b.classList.remove('down'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
      });
      this.toastEl = E.html(h, 'toast', ''); this.toastEl.style.opacity = 0;
      this.overlay = null;
    },

    /* harta mică: pereții se desenează o singură dată */
    buildMinimap: function () {
      var m = this.lv.maze, W = m.w * S, H = m.h * S, sc = 184 / Math.max(W, H), self = this;
      this.mmScale = sc; this.mmOff = { x: (200 - W * sc) / 2, y: (200 - H * sc) / 2 };
      var cv = document.createElement('canvas'); cv.width = cv.height = 200;
      var g = cv.getContext('2d');
      g.fillStyle = '#0b1428'; g.fillRect(0, 0, 200, 200);
      var P = function (x, z) { return [self.mmOff.x + (x - self.ox) * sc, self.mmOff.y + (z - self.oz) * sc]; };
      g.fillStyle = 'rgba(94,200,255,0.25)';
      this.winds.forEach(function (w) { var a = P(w.x - S / 2, w.z - S / 2); g.fillRect(a[0], a[1], S * sc, S * sc); });
      g.fillStyle = '#9db4e0';
      this.walls.forEach(function (b) { var a = P(b.x - b.hx, b.z - b.hz); g.fillRect(a[0], a[1], b.hx * 2 * sc, b.hz * 2 * sc); });
      this.obst.forEach(function (o) {
        g.fillStyle = E.css(OBCOL[o.type]);
        var hx = o.horiz ? 0.35 : S / 2 - 0.3, hz = o.horiz ? S / 2 - 0.3 : 0.35, a = P(o.x - hx, o.z - hz);
        g.fillRect(a[0], a[1], hx * 2 * sc, hz * 2 * sc);
      });
      var gp = P(this.goal.position.x, this.goal.position.z);
      g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(gp[0], gp[1], 5, 0, Math.PI * 2); g.fill();
      var st = P(this.cx(0), this.cz(0)); g.strokeStyle = '#2f9e6a'; g.lineWidth = 2; g.beginPath(); g.arc(st[0], st[1], 5, 0, Math.PI * 2); g.stroke();
      this.mmBase = cv; this.mmP = P;
    },

    drawMinimap: function () {
      var g = this.miniCtx, P = this.mmP, self = this;
      g.drawImage(this.mmBase, 0, 0);
      this.lasers.forEach(function (L) { if (!L.on) return; var a = P(L.x, L.z); g.fillStyle = '#ff3b3b'; g.fillRect(a[0] - 3, a[1] - 3, 6, 6); });
      this.cans.forEach(function (c) { if (c.taken) return; var a = P(c.g.position.x, c.g.position.z); g.fillStyle = '#ff8a1f'; g.fillRect(a[0] - 2.5, a[1] - 2.5, 5, 5); });
      var b = P(this.pos.x, this.pos.z), f = this.fwd();
      g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(b[0], b[1], 4.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + f.x * 12, b[1] + f.z * 12); g.stroke();
      // conul de vedere
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(b[0], b[1]);
      var a1 = this.yaw + 0.5, a2 = this.yaw - 0.5;
      g.lineTo(b[0] - Math.sin(a1) * 26, b[1] - Math.cos(a1) * 26); g.lineTo(b[0] - Math.sin(a2) * 26, b[1] - Math.cos(a2) * 26); g.closePath(); g.fill();
    },

    /* forțele văzute din lateral: împingerea (verde), partea înainte (mov), greutatea (roșu) + bara de înălțime */
    drawForces: function (fwdT, Tv) {
      var g = this.forceCtx, cx = 80, cy = 78, k = 3.4;
      g.clearRect(0, 0, 230, 150);
      var arrow = function (x0, y0, x1, y1, c, w) {
        var a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
        g.strokeStyle = g.fillStyle = c; g.lineWidth = w || 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * 8, y1 - Math.sin(a) * 8); g.stroke();
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.45) * 12, y1 - Math.sin(a - 0.45) * 12); g.lineTo(x1 - Math.cos(a + 0.45) * 12, y1 - Math.sin(a + 0.45) * 12); g.closePath(); g.fill();
      };
      g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(cx, cy, 13, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#9fb0cc'; g.font = '10px sans-serif'; g.fillText(JR.lang === 'ro' ? 'înainte →' : 'forward →', 108, 145);
      if (this.hoverOn) {
        arrow(cx, cy, cx + fwdT * k, cy, '#c38bff', 3);
        arrow(cx, cy, cx + fwdT * k, cy - Tv * k, '#4be08a', 4);
      }
      arrow(cx, cy, cx, cy + G * k * 0.75, '#ff5d5d', 4);
      // bara de înălțime 0–4 m
      var bx = 190, top = 10, bot = 140, hpx = function (y) { return bot - y / WALL_H * (bot - top); };
      g.fillStyle = '#16213a'; g.fillRect(bx, top, 22, bot - top);
      g.strokeStyle = '#3a5288'; g.lineWidth = 1; g.strokeRect(bx, top, 22, bot - top);
      // zonele unde treci de obstacolul cel mai apropiat
      var near = this.nearObst;
      if (near) {
        var segs = OB[near.type], free = [], y = 0;
        segs.forEach(function (s) { if (s[0] > y) free.push([y, s[0]]); y = Math.max(y, s[1]); });
        if (y < WALL_H) free.push([y, WALL_H]);
        g.fillStyle = 'rgba(75,224,138,0.35)';
        free.forEach(function (f) { var y0 = f[0] + BALL_R, y1 = f[1] - BALL_R; if (y1 > y0) g.fillRect(bx + 1, hpx(y1), 20, hpx(y0) - hpx(y1)); });
      }
      g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(bx + 11, hpx(this.pos.y), 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#cfe0ff'; g.font = '10px sans-serif'; g.fillText('4 m', bx - 22, top + 8); g.fillText('0', bx - 10, bot);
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
        '<p>' + t('gmHow') + '</p><p>' + t('gmObs') + '</p>' +
        '<div class="explain"><div>' + t('gmPhys1') + '</div><div>' + t('gmPhys2') + '</div><div>' + t('gmPhys3') + '</div></div>';
      p.querySelectorAll('[data-l]').forEach(function (b) {
        b.onclick = function () { var i = +b.getAttribute('data-l'); if (i < self.prog.unlocked) self.load(i); };
      });
    },

    /* ---------- fizica ---------- */
    inWall: function (x, z) {
      for (var i = 0; i < this.walls.length; i++) { var b = this.walls[i]; if (Math.abs(x - b.x) < b.hx && Math.abs(z - b.z) < b.hz) return true; }
      return false;
    },
    fwd: function () { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); },
    right: function () { return new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); },

    input: function () {
      var k = this.keys, on = function (n) { return k[n] || k['p' + n]; };
      var f = (on('f') ? 1 : 0) - (on('b') ? 1 : 0), s = (on('sr') ? 1 : 0) - (on('sl') ? 1 : 0);
      var turn = (on('tl') ? 1 : 0) - (on('tr') ? 1 : 0), up = (on('up') ? 1 : 0) - (on('dn') ? 1 : 0);
      var d = this.fwd().multiplyScalar(f).add(this.right().multiplyScalar(s));
      var m = d.length(); if (m > 0) d.divideScalar(m);
      return { dir: d, m: m > 0 ? 1 : 0, turn: turn, up: up, f: f };
    },

    collide: function () {
      var p = this.pos, v = this.vel, r = BALL_R, hit = 0, i, b;
      // pereții labirintului: pe toată înălțimea (2D)
      for (i = 0; i < this.walls.length; i++) {
        b = this.walls[i];
        if (Math.abs(p.x - b.x) > b.hx + r || Math.abs(p.z - b.z) > b.hz + r) continue;
        var qx = Math.max(b.x - b.hx, Math.min(p.x, b.x + b.hx)), qz = Math.max(b.z - b.hz, Math.min(p.z, b.z + b.hz));
        var dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz), nx, nz;
        if (d >= r) continue;
        if (d < 1e-6) {
          var ox = b.hx - Math.abs(p.x - b.x), oz = b.hz - Math.abs(p.z - b.z);
          if (ox < oz) { nx = Math.sign(p.x - b.x) || 1; nz = 0; d = -ox; } else { nx = 0; nz = Math.sign(p.z - b.z) || 1; d = -oz; }
        } else { nx = dx / d; nz = dz / d; }
        p.x += nx * (r - d); p.z += nz * (r - d);
        var vn = v.x * nx + v.z * nz;
        if (vn < 0) { v.x -= 1.4 * vn * nx; v.z -= 1.4 * vn * nz; hit = Math.max(hit, -vn); }
      }
      // obstacolele sus-jos: sferă contra cutie, în 3D
      for (i = 0; i < this.obBoxes.length; i++) {
        b = this.obBoxes[i];
        if (Math.abs(p.x - b.x) > b.hx + r || Math.abs(p.z - b.z) > b.hz + r || p.y + r < b.y0 || p.y - r > b.y1) continue;
        var q = new THREE.Vector3(Math.max(b.x - b.hx, Math.min(p.x, b.x + b.hx)), Math.max(b.y0, Math.min(p.y, b.y1)), Math.max(b.z - b.hz, Math.min(p.z, b.z + b.hz)));
        var n = p.clone().sub(q), dd = n.length();
        if (dd >= r) continue;
        if (dd < 1e-6) n.set(0, p.y > (b.y0 + b.y1) / 2 ? 1 : -1, 0), dd = 0; else n.divideScalar(dd);
        p.addScaledVector(n, r - dd);
        var vn3 = v.dot(n);
        if (vn3 < 0) { v.addScaledVector(n, -1.4 * vn3); hit = Math.max(hit, -vn3); }
        if (this.clock - this.lastBump > 2.5 && Math.abs(n.y) < 0.7) { this.lastBump = this.clock; this.toast(t('gmBump_' + b.type)); }
      }
      if (hit > 1.2) JR.sfx.bump(hit);
    },

    update: function (dt) {
      var self = this, L = this.lv.def;
      this.clock += dt;
      var play = this.state === 'play';
      var inp = play ? this.input() : { dir: new THREE.Vector3(), m: 0, turn: 0, up: 0, f: 0 };
      this.yaw += inp.turn * TURN * dt;
      // jetul: partea orizontală (din înclinare) + partea verticală (greutate ± urcare/coborâre)
      var alpha = MAX_TILT * inp.m;
      var Th = this.hoverOn ? G * Math.tan(alpha) : 0;
      var Tv = this.hoverOn ? Math.max(0, G + CLIMB * inp.up - 2.5 * this.vel.y) : 0;
      if (this.hoverOn && (this.pos.y >= MAX_Y && inp.up > 0)) Tv = G - 2.5 * this.vel.y;
      var acc = new THREE.Vector3(inp.dir.x * Th, Tv - G, inp.dir.z * Th);
      var thrust = new THREE.Vector3(inp.dir.x * Th, Tv, inp.dir.z * Th), T = thrust.length();
      // vânt
      var windAcc = new THREE.Vector3();
      for (var i = 0; i < this.winds.length; i++) {
        var w = this.winds[i];
        w.tex.offset.x -= dt * 0.8;
        if (Math.abs(this.pos.x - w.x) < S / 2 && Math.abs(this.pos.z - w.z) < S / 2) {
          windAcc.set(w.dx * WIND, 0, w.dz * WIND);
          if (!this.windShown && play) { this.windShown = true; this.toast(t('gmWindT')); }
        }
        if (Math.random() < dt * 8) this.windParts.emit(new THREE.Vector3(w.x - w.dx * 1.6 + (Math.random() - 0.5) * 3 * Math.abs(w.dz), 0.4 + Math.random() * 3, w.z - w.dz * 1.6 + (Math.random() - 0.5) * 3 * Math.abs(w.dx)), new THREE.Vector3(w.dx, 0, w.dz), 60, 3.2, dt, 0.02);
      }
      this.windParts.update(dt);
      if (play || this.state === 'empty') {
        acc.add(windAcc);
        acc.x -= L.drag * this.vel.x; acc.z -= L.drag * this.vel.z;
        if (!this.hoverOn) { acc.x -= 2 * this.vel.x; acc.z -= 2 * this.vel.z; }
        if (L.fuel && play) {
          this.fuel = Math.max(0, this.fuel - dt * (1.25 * T / G + 0.6 * inp.m));
          if (this.fuel <= 0) { this.hoverOn = false; this.state = 'empty'; this.emptyAt = this.clock; }
        }
        var steps = 4, h = dt / steps;
        for (var s = 0; s < steps; s++) {
          this.vel.addScaledVector(acc, h);
          this.pos.addScaledVector(this.vel, h);
          if (this.pos.y < MIN_Y) { this.pos.y = MIN_Y; if (this.vel.y < 0) this.vel.y = 0; }
          if (this.pos.y > MAX_Y) { this.pos.y = MAX_Y; if (this.vel.y > 0) this.vel.y = 0; }
          this.collide();
        }
        if (play) this.time += dt;
      }
      if (this.state === 'empty' && this.clock - this.emptyAt > 1.5 && !this.overlay) this.showEmpty();

      // obstacolul cel mai apropiat din față (pentru bara de înălțime)
      var best = null, bd = 9;
      this.obst.forEach(function (o) { var d = Math.hypot(o.x - self.pos.x, o.z - self.pos.z); if (d < bd) { bd = d; best = o; } });
      this.nearObst = best;

      // lasere
      this.lasers.forEach(function (Lz) {
        var ph = (self.clock + Lz.phase) % 3.6, on = ph < 1.4, warn = ph > 3.0; // 1,4 s aprins, 2,2 s stins (ultimele 0,6 s clipește de avertizare)
        Lz.on = on;
        Lz.mat.opacity = on ? 0.95 : warn ? (Math.sin(self.clock * 40) > 0 ? 0.5 : 0.05) : 0.06;
        if (on && play) {
          var dAlong = Lz.horiz ? Math.abs(self.pos.x - Lz.x) : Math.abs(self.pos.z - Lz.z);
          var dSide = Lz.horiz ? Math.abs(self.pos.z - Lz.z) : Math.abs(self.pos.x - Lz.x);
          if (dAlong < BALL_R + 0.05 && dSide < S / 2) {
            JR.sfx.zap(); self.toast(t('gmZap'));
            self.pos.set(self.cx(Lz.back[0]), self.pos.y, self.cz(Lz.back[1])); self.vel.set(0, 0, 0);
          }
        }
      });
      // canistre
      this.cans.forEach(function (c) {
        if (c.taken) return;
        c.g.rotation.y += dt * 1.5; c.g.position.y = c.y + Math.sin(self.clock * 3) * 0.12;
        if (play && Math.hypot(self.pos.x - c.g.position.x, self.pos.z - c.g.position.z) < 1.1 && Math.abs(self.pos.y - c.y) < 0.95) {
          c.taken = true; c.g.visible = false; self.fuel = Math.min(100, self.fuel + 50); JR.sfx.pickup(); self.toast(t('gmFuelUp'));
        }
      });
      // portalul
      this.goal.rotation.y += dt * 1.2;
      if (play && Math.hypot(this.pos.x - this.goal.position.x, this.pos.z - this.goal.position.z) < 1.4) this.win();

      // mingea și jetul
      this.craft.position.copy(this.pos);
      this.craft.rotation.y = this.yaw + Math.PI; // ochii mingii privesc înainte
      var ex = thrust.lengthSq() > 0.01 ? thrust.clone().normalize().negate() : new THREE.Vector3(0, -1, 0);
      this.craft.aimExhaust(ex);
      if (this.hoverOn) {
        this.jet.emit(this.craft.nozzleWorld(new THREE.Vector3()), ex, 140 + 120 * inp.m + 80 * Math.max(0, inp.up), 5, dt);
        JR.jetLevel(0.22 + 0.3 * inp.m + 0.25 * Math.max(0, inp.up));
      } else JR.jetLevel(0);
      this.jet.update(dt, 0.02);
      var c = this.pos, k = 0.13;
      if (this.hoverOn) { this.aT.set(c, thrust, k); this.aH.set(c, new THREE.Vector3(thrust.x, 0, thrust.z), k); }
      else { this.aT.visible = false; this.aH.visible = false; }
      this.aW.set(c, new THREE.Vector3(0, -G, 0), k);
      this.aWind.set(new THREE.Vector3(c.x, c.y + 0.9, c.z), windAcc, 0.35);

      // camera
      var W = this.lv.maze.w * S, H = this.lv.maze.h * S, f = this.fwd();
      var fpv = this.view === 'fpv' && !this.mapView && this.state !== 'intro';
      this.craft.visible = !fpv;
      [this.aT, this.aH, this.aW, this.aWind].forEach(function (a) { if (fpv) a.visible = false; });
      this.scene.fog.far = (this.mapView || this.state === 'intro') ? 250 : (fpv ? 60 : 90);
      this.scene.fog.near = (this.mapView || this.state === 'intro') ? 150 : 14;
      if (this.mapView || this.state === 'intro') {
        this.camPos.lerp(new THREE.Vector3(0, Math.max(W, H) * 1.45, H * 0.28), Math.min(1, dt * 3));
        this.camLook.lerp(new THREE.Vector3(0, 0, 0), Math.min(1, dt * 4));
        this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
      } else if (fpv) {
        this.camPos.copy(c).y += 0.12; this.camLook.copy(c).addScaledVector(f, 4);
        this.camera.position.copy(this.camPos);
        this.camera.rotation.set(-0.06 - this.vel.y * 0.02, this.yaw, 0, 'YXZ');
      } else {
        // camera stă în spatele mingii, dar nu intră în pereți
        var back = 0.3;
        while (back < 3.2 && !this.inWall(c.x - f.x * (back + 0.25), c.z - f.z * (back + 0.25))) back += 0.1;
        var want = c.clone().addScaledVector(f, -back); want.y = Math.min(WALL_H - 0.3, c.y + 0.4 + back * 0.35);
        this.camPos.lerp(want, Math.min(1, dt * 5)); this.camLook.lerp(c.clone().addScaledVector(f, 2), Math.min(1, dt * 6));
        this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
      }
      this.sun.position.set(c.x + 12, 25, c.z + 10); this.sun.target.position.set(c.x, 0, c.z);

      // HUD
      var info = '<h4>' + t('gmLevel', { n: this.level + 1 }) + ' · ' + L.name[JR.lang] + '</h4>' +
        '<div>' + t('gmTime') + ': <span class="num">' + JR.num(this.time, 1) + ' s</span> <small>(★★★ &lt; ' + this.par + ' s)</small></div>' +
        '<div>' + t('gmHeight') + ': <span class="num">' + JR.num(this.pos.y, 1) + ' m</span></div>';
      if (L.fuel) info += '<div>' + t('gmFuel') + '</div><div class="bar"><i style="width:' + this.fuel + '%"></i></div>';
      this.hInfo.innerHTML = info;
      this.drawMinimap();
      this.drawForces(new THREE.Vector3(thrust.x, 0, thrust.z).dot(f), Tv);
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
