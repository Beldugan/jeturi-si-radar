/* Secțiunea 1 – Plutirea: împingere, greutate, forța rezultantă și energia. */
(function (JR) {
  'use strict';
  var E = JR.E, t = function (k, v) { return JR.t(k, v); };

  JR.addStrings({
    ro: {
      hvTitle: 'Plutirea: împingere contra greutate',
      hvThrottle: 'Puterea jetului (împingere)', hvMass: 'Masa mingii', hvAuto: '🤖 Pilot automat: plutește la', hvRefill: '⛽ Umple rezervorul',
      hvDown: '⬇ Coboară', hvHover: '⏸ Plutește', hvUp: '⬆ Urcă', hvGround: '🛑 Stă pe podea', hvEmpty: '⛽ Rezervor gol!',
      hvHeight: 'Înălțime', hvSpeed: 'Viteză sus/jos',
      hvFuel: 'Combustibil', hvUsed: 'Energie consumată de motor', hvPot: 'Energie de înălțime a mingii',
      hvE1: '<b>Acțiune și reacțiune.</b> Jetul aruncă aerul în jos, iar aerul împinge mingea în sus. Cu cât jetul e mai puternic, cu atât împingerea e mai mare.',
      hvE2: '<b>Când plutește?</b> Când împingerea (verde) este egală cu greutatea (roșu). Atunci forța rezultantă (galben) e zero și mingea stă pe loc. Pentru 1 kg, greutatea este 9,8 N.',
      hvE3: '<b>Energia.</b> Mingea care plutește nu mai câștigă energie de înălțime, dar motorul consumă combustibil tot timpul: energia pleacă în aerul aruncat în jos. Urmărește cele două bare din dreapta.',
      hvE4: '<b>Încearcă:</b> pune masa 2 kg. Ce împingere îi trebuie ca să plutească? Apoi pornește pilotul automat și vezi cum „caută” singur împingerea potrivită.',
      hvF: 'rezultanta = împingere − greutate · greutate = m · g (g = 9,8 N/kg)'
    },
    en: {
      hvTitle: 'Hovering: thrust against weight',
      hvThrottle: 'Jet power (thrust)', hvMass: 'Ball mass', hvAuto: '🤖 Autopilot: hover at', hvRefill: '⛽ Fill the tank',
      hvDown: '⬇ Going down', hvHover: '⏸ Hovering', hvUp: '⬆ Going up', hvGround: '🛑 Resting on the floor', hvEmpty: '⛽ Tank empty!',
      hvHeight: 'Height', hvSpeed: 'Up/down speed',
      hvFuel: 'Fuel', hvUsed: 'Energy used by the engine', hvPot: 'Height energy of the ball',
      hvE1: '<b>Action and reaction.</b> The jet throws air downwards and the air pushes the ball upwards. The stronger the jet, the bigger the thrust.',
      hvE2: '<b>When does it hover?</b> When the thrust (green) equals the weight (red). Then the net force (yellow) is zero and the ball stays still. For 1 kg the weight is 9.8 N.',
      hvE3: '<b>Energy.</b> A hovering ball gains no more height energy, but the engine keeps burning fuel: the energy goes into the air thrown downwards. Watch the two bars on the right.',
      hvE4: '<b>Try it:</b> set the mass to 2 kg. How much thrust does it need to hover? Then switch on the autopilot and watch it “search” for the right thrust.',
      hvF: 'net force = thrust − weight · weight = m · g (g = 9.8 N/kg)'
    }
  });

  var G = 9.8, FLOOR = 1.2, CEIL = 9, TANK = 3000;

  JR.Hover = {
    init: function (app) {
      var self = this;
      this.app = app;
      var w = E.makeWorld({ fogNear: 30, fogFar: 90 });
      this.scene = w.scene; this.camera = w.camera;
      this.camera.position.set(7, 5.5, 10);
      this.scene.add(E.gridFloor(60));
      // stâlp cu metri
      var pole = new THREE.Mesh(new THREE.BoxGeometry(0.15, CEIL, 0.15), new THREE.MeshStandardMaterial({ color: 0x8aa0c8 }));
      pole.position.set(-2.4, CEIL / 2, 0); this.scene.add(pole);
      for (var m = 0; m <= 8; m++) {
        var tick = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        tick.position.set(-2.2, m, 0); this.scene.add(tick);
        var l = E.label(m + ' m', '#cfe0ff', 0.6); l.position.set(-3.1, m, 0); this.scene.add(l);
      }
      // platforma de lansare
      var pad = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.25, 40), new THREE.MeshStandardMaterial({ color: 0x33415e, roughness: 0.6 }));
      pad.position.y = 0.12; pad.receiveShadow = true; this.scene.add(pad);
      this.ghost = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 8, 48), new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.6 }));
      this.ghost.rotation.x = Math.PI / 2; this.scene.add(this.ghost);

      this.craft = E.makeCraft(0.6); this.scene.add(this.craft);
      this.jet = E.Jet(900, { life: 0.7 }); this.scene.add(this.jet);
      this.aT = new E.Arrow(E.COL.thrust, ''); this.aW = new E.Arrow(E.COL.weight, ''); this.aN = new E.Arrow(E.COL.net, '', { radius: 0.05 });
      [this.aT, this.aW, this.aN].forEach(function (a) { self.scene.add(a); });

      this.y = FLOOR; this.v = 0; this.T = 0; this.mass = 1; this.auto = false; this.target = 4;
      this.fuel = TANK; this.used = 0; this.integ = 0;

      this.controls = E.orbit(this.camera, app.canvas, new THREE.Vector3(0, 3.5, 0));
      this.buildHud(); this.buildPanel();
    },

    buildHud: function () {
      var h = this.app.hud;
      this.hudState = E.html(h, 'card tl', '');
      this.hudEnergy = E.html(h, 'card tr', '');
      E.html(h, 'card bl legend',
        '<div><span class="sw" style="background:#4be08a"></span>' + t('thrust') + '</div>' +
        '<div><span class="sw" style="background:#ff5d5d"></span>' + t('weight') + '</div>' +
        '<div><span class="sw" style="background:#ffcf4a"></span>' + t('net') + '</div>');
      E.html(h, 'card br', '<small>' + t('dragHint') + '</small>');
    },

    buildPanel: function () {
      var self = this, p = this.app.panel;
      p.innerHTML = '<h3>' + t('hvTitle') + '</h3>' +
        '<div class="controls">' +
        '<label>' + t('hvThrottle') + ' <input type="range" id="hvT" min="0" max="30" step="0.1" value="0"> <span class="num" id="hvTv"></span></label>' +
        '<label>' + t('hvMass') + ' <button class="btn on" data-m="1">1 kg</button><button class="btn" data-m="2">2 kg</button></label>' +
        '<label><button class="btn" id="hvAuto">' + t('hvAuto') + '</button> <input type="range" id="hvH" min="2" max="8" step="0.5" value="4"> <span class="num" id="hvHv"></span></label>' +
        '<button class="btn" id="hvFill">' + t('hvRefill') + '</button>' +
        '</div>' +
        '<div class="explain"><div>' + t('hvE1') + '</div><div>' + t('hvE2') + '<br><span class="formula">' + t('hvF') + '</span></div><div>' + t('hvE3') + '</div><div>' + t('hvE4') + '</div></div>';
      var sl = p.querySelector('#hvT'), hs = p.querySelector('#hvH'), ab = p.querySelector('#hvAuto');
      this.slider = sl;
      sl.oninput = function () { self.T = +sl.value; if (self.auto) { self.auto = false; ab.classList.remove('on'); } };
      hs.oninput = function () { self.target = +hs.value; p.querySelector('#hvHv').textContent = JR.num(self.target, 1) + ' m'; };
      hs.oninput();
      ab.onclick = function () { self.auto = !self.auto; self.integ = 0; ab.classList.toggle('on', self.auto); };
      p.querySelectorAll('[data-m]').forEach(function (b) {
        b.onclick = function () { self.mass = +b.getAttribute('data-m'); p.querySelectorAll('[data-m]').forEach(function (x) { x.classList.toggle('on', x === b); }); };
      });
      p.querySelector('#hvFill').onclick = function () { self.fuel = TANK; self.used = 0; };
    },

    update: function (dt) {
      var W = this.mass * G;
      if (this.auto) { // regulator simplu: împingere = greutate + corecție după înălțime și viteză
        var err = this.target - this.y;
        this.integ = Math.max(-5, Math.min(5, this.integ + err * dt));
        this.T = Math.max(0, Math.min(30, W + 6 * err - 5 * this.v + 1.5 * this.integ));
        this.slider.value = this.T;
      }
      var T = this.fuel > 0 ? this.T : 0;
      var power = T * 10; // W: aproximăm puterea jetului = împingere × (viteza jetului ÷ 2), cu jet de 20 m/s
      this.fuel = Math.max(0, this.fuel - power * dt); this.used += power * dt;
      var a = (T - W) / this.mass - 0.6 * this.v;
      this.v += a * dt; this.y += this.v * dt;
      var grounded = false;
      if (this.y <= FLOOR) { this.y = FLOOR; if (this.v < 0) this.v = 0; grounded = T < W; }
      if (this.y >= CEIL) { this.y = CEIL; if (this.v > 0) this.v = 0; }
      this.time = (this.time || 0) + dt;
      this.craft.position.set(0, this.y, 0);
      this.craft.rotation.y = Math.sin(this.time * 0.4) * 0.3;
      this.craft.aimExhaust(new THREE.Vector3(0, -1, 0));
      this.ghost.position.set(0, this.target, 0); this.ghost.visible = this.auto;

      var nz = this.craft.nozzleWorld(new THREE.Vector3());
      this.jet.emit(nz, new THREE.Vector3(0, -1, 0), T * 25, 3 + T * 0.6, dt);
      this.jet.update(dt, 0.26);
      this.craft.glow.material.color.setHSL(0.08, 1, 0.3 + Math.min(T, 25) / 50);
      JR.jetLevel(T / 25);

      var c = this.craft.position, k = 0.16;
      var net = grounded ? 0 : T - W;
      this.aT.set(new THREE.Vector3(0.75, c.y, 0), new THREE.Vector3(0, T, 0), k);
      this.aW.set(new THREE.Vector3(-0.75, c.y, 0), new THREE.Vector3(0, -W, 0), k);
      this.aN.set(new THREE.Vector3(0, c.y, 0.95), new THREE.Vector3(0, net, 0), k);
      this.aT.setText(t('thrust') + ' ' + JR.num(T, 1) + ' N');
      this.aW.setText(t('weight') + ' ' + JR.num(W, 1) + ' N');
      this.aN.setText(JR.num(net, 1) + ' N');

      var st, col;
      if (this.fuel <= 0) { st = t('hvEmpty'); col = '#ff5d5d'; }
      else if (grounded) { st = t('hvGround'); col = '#9fb0cc'; }
      else if (Math.abs(this.v) < 0.08 && Math.abs(T - W) < 0.6) { st = t('hvHover'); col = '#4be08a'; }
      else if (this.v > 0) { st = t('hvUp'); col = '#5ec8ff'; }
      else { st = t('hvDown'); col = '#ff9a3c'; }
      this.hudState.innerHTML = '<div class="big-state" style="color:' + col + '">' + st + '</div>' +
        '<div>' + t('thrust') + ': <span class="num" style="color:#4be08a">' + JR.num(T, 1) + ' N</span> · ' + t('weight') + ': <span class="num" style="color:#ff5d5d">' + JR.num(W, 1) + ' N</span></div>' +
        '<div>' + t('net') + ': <span class="num" style="color:#ffcf4a">' + JR.num(net, 1) + ' N</span></div>' +
        '<div>' + t('hvHeight') + ': <span class="num">' + JR.num(this.y - FLOOR, 1) + ' m</span> · ' + t('hvSpeed') + ': <span class="num">' + JR.num(this.v, 1) + ' m/s</span></div>';
      var pot = this.mass * G * (this.y - FLOOR);
      this.hudEnergy.innerHTML = '<div>' + t('hvFuel') + '</div><div class="bar"><i style="width:' + (this.fuel / TANK * 100) + '%"></i></div>' +
        '<div style="margin-top:6px">' + t('hvUsed') + ': <span class="num">' + Math.round(this.used) + ' J</span></div><div class="bar"><i style="width:' + Math.min(100, this.used / TANK * 100) + '%"></i></div>' +
        '<div style="margin-top:6px">' + t('hvPot') + ': <span class="num">' + Math.round(pot) + ' J</span></div><div class="bar green"><i style="width:' + Math.min(100, pot / 160 * 100) + '%"></i></div>';
      document.getElementById('hvTv').textContent = JR.num(this.T, 1) + ' N';
      this.controls.update();
    },

    render: function (r) { r.render(this.scene, this.camera); },
    dispose: function () { this.controls.dispose(); JR.jetLevel(0); E.disposeScene(this.scene); }
  };
})(window.JR);
