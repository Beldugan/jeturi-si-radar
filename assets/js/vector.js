/* Secțiunea 2 – Virajul: jetul înclinat (thrust vectoring), virajul pe cerc și rotirea (cuplul). */
(function (JR) {
  'use strict';
  var E = JR.E, t = function (k, v) { return JR.t(k, v); };
  var G = 9.8, M = 1, H0 = 3.5;

  JR.addStrings({
    ro: {
      vcTilt: '↗️ Jetul înclinat', vcCircle: '🔄 Virajul pe cerc', vcTorque: '🌀 Rotirea (cuplul)',
      vcAngle: 'Unghiul jetului față de verticală', vcDir: 'Direcția (încotro împinge)', vcKeep: 'Menține înălțimea (mai mult gaz)', vcStop: '⏹ Oprește mingea',
      vcKeys: 'Poți folosi și săgețile de pe tastatură.',
      vcRadius: 'Raza cercului', vcSpeed: 'Viteza mingii', vcCut: '✂️ Oprește forța spre centru!', vcResume: '↻ Reia virajul',
      vcNoz: 'Unghiul duzei din coadă', vcCenter: '⏺ Duza drept', vcSpin: 'Viteza de rotire',
      vcT1: '<b>Jetul se împarte în două.</b> Când înclini jetul, o parte din împingere ține mingea sus (albastru), iar cealaltă o împinge lateral (mov). Cu cât unghiul e mai mare, cu atât partea laterală crește și partea verticală scade.',
      vcT2: '<b>De ce trebuie mai mult gaz?</b> Partea verticală trebuie să rămână egală cu greutatea. La 60° împingerea totală trebuie să fie de două ori mai mare! Debifează „Menține înălțimea” și vezi ce se întâmplă.',
      vcTF: 'vertical = T · cos α · lateral = T · sin α',
      vcC1: '<b>Forța spre centru.</b> Ca să meargă pe cerc, mingea are nevoie de o forță care o trage mereu spre mijlocul cercului. Jetul înclinat spre interior i-o dă.',
      vcC2: '<b>Inerția.</b> Apasă „Oprește forța spre centru”: mingea pleacă drept înainte, pe direcția vitezei (săgeata albastru-deschis). Fără forță, nimic nu o mai întoarce.',
      vcC3: '<b>Mai repede = mai greu de virat.</b> Dublează viteza: forța necesară devine de 4 ori mai mare și jetul se înclină mult mai tare.',
      vcCF: 'forța spre centru = m · v² ÷ r',
      vcQ1: '<b>Rotirea.</b> Dacă jetul nu trece prin mijlocul obiectului (centrul de greutate), îl face să se rotească. Așa își întorc avioanele cu jet orientabil botul foarte repede.',
      vcQ2: '<b>Brațul pârghiei.</b> Duza e departe de mijloc, deci chiar o împingere laterală mică produce o rotire mare – ca la o ușă împinsă de lângă clanță.',
      vcQF: 'cuplu = forța laterală × distanța până la mijloc',
      vcStand: 'avionul e prins pe un suport la mijloc'
    },
    en: {
      vcTilt: '↗️ Tilted jet', vcCircle: '🔄 Turning in a circle', vcTorque: '🌀 Spinning (torque)',
      vcAngle: 'Jet angle from vertical', vcDir: 'Direction (where it pushes)', vcKeep: 'Keep the height (more throttle)', vcStop: '⏹ Stop the ball',
      vcKeys: 'You can also use the arrow keys.',
      vcRadius: 'Circle radius', vcSpeed: 'Ball speed', vcCut: '✂️ Switch off the force to the centre!', vcResume: '↻ Turn again',
      vcNoz: 'Tail nozzle angle', vcCenter: '⏺ Nozzle straight', vcSpin: 'Spin speed',
      vcT1: '<b>The jet splits in two.</b> When you tilt the jet, part of the thrust holds the ball up (blue) and the other part pushes it sideways (purple). The bigger the angle, the bigger the sideways part and the smaller the vertical part.',
      vcT2: '<b>Why more throttle?</b> The vertical part must stay equal to the weight. At 60° the total thrust must be twice as big! Untick “Keep the height” and see what happens.',
      vcTF: 'vertical = T · cos α · sideways = T · sin α',
      vcC1: '<b>Force to the centre.</b> To move in a circle the ball needs a force that always pulls it towards the middle of the circle. The jet tilted inwards provides it.',
      vcC2: '<b>Inertia.</b> Press “Switch off the force to the centre”: the ball flies off straight ahead, along its velocity (light-blue arrow). With no force, nothing turns it any more.',
      vcC3: '<b>Faster = harder to turn.</b> Double the speed: the force needed becomes 4 times bigger and the jet tilts much more.',
      vcCF: 'force to the centre = m · v² ÷ r',
      vcQ1: '<b>Spinning.</b> If the jet does not pass through the middle of the object (its centre of gravity), it makes it spin. That is how jets with thrust vectoring swing their nose round so quickly.',
      vcQ2: '<b>Lever arm.</b> The nozzle is far from the middle, so even a small sideways push gives a big spin – like pushing a door near the handle.',
      vcQF: 'torque = sideways force × distance to the middle',
      vcStand: 'the plane sits on a stand at its middle'
    }
  });

  JR.Vector = {
    subs: function () { return [{ id: 'tilt', title: t('vcTilt') }, { id: 'circle', title: t('vcCircle') }, { id: 'torque', title: t('vcTorque') }]; },

    init: function (app, sub) {
      var self = this;
      this.app = app; this.sub = sub || 'tilt';
      var w = E.makeWorld({ fogNear: 40, fogFar: 110, shadowSize: 22 });
      this.scene = w.scene; this.camera = w.camera;
      this.scene.add(E.gridFloor(80));
      this.keys = {};
      this.onKey = function (e) {
        if (/Arrow/.test(e.key)) { self.keys[e.key] = e.type === 'keydown'; e.preventDefault(); }
      };
      window.addEventListener('keydown', this.onKey); window.addEventListener('keyup', this.onKey);
      this.time = 0;
      if (this.sub === 'torque') this.initTorque(); else this.initBall();
      this.buildHud(); this.buildPanel();
    },

    initBall: function () {
      var self = this;
      this.camera.position.set(0, 11, 17);
      this.craft = E.makeCraft(0.6); this.scene.add(this.craft);
      this.jet = E.Jet(900, { life: 0.6 }); this.scene.add(this.jet);
      var LS = { labelScale: 1.15 };
      this.aT = new E.Arrow(E.COL.thrust, '', LS); this.aV = new E.Arrow(E.COL.vert, '', { dashed: true, radius: 0.05, labelScale: 1.15 });
      this.aH = new E.Arrow(E.COL.horiz, '', { dashed: true, radius: 0.05, labelScale: 1.15 }); this.aW = new E.Arrow(E.COL.weight, '', LS);
      this.aVel = new E.Arrow(E.COL.vel, '', { radius: 0.045, labelScale: 1.15 });
      [this.aT, this.aV, this.aH, this.aW, this.aVel].forEach(function (a) { self.scene.add(a); });
      this.trailPts = []; this.trailMax = 400;
      this.trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffcf4a, transparent: true, opacity: 0.7 }));
      this.trail.frustumCulled = false; this.scene.add(this.trail);
      this.pos = new THREE.Vector3(0, H0, 0); this.vel = new THREE.Vector3();
      this.alpha = 20; this.phi = 0; this.keep = true; this.Tfix = M * G / Math.cos(20 * Math.PI / 180);
      this.r = 6; this.speed = 4; this.cut = false; this.ang = 0;
      if (this.sub === 'circle') {
        var ring = new THREE.Mesh(new THREE.RingGeometry(5.95, 6.05, 96), new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; this.scene.add(ring); this.ring = ring;
        var cm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, H0, 8), new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.4 }));
        cm.position.y = H0 / 2; this.scene.add(cm);
        this.camera.position.set(0, 10, 14);
      }
      this.controls = E.orbit(this.camera, this.app.canvas, new THREE.Vector3(0, 2.5, 0));
    },

    initTorque: function () {
      var self = this;
      this.camera.position.set(0, 9, 9);
      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 2.5, 16), new THREE.MeshStandardMaterial({ color: 0x8a96aa, metalness: 0.6, roughness: 0.4 }));
      stand.position.y = 1.25; stand.castShadow = true; this.scene.add(stand);
      var lab = E.label(t('vcStand'), '#9fb0cc', 0.8); lab.position.set(0, 0.6, 1.6); this.scene.add(lab);
      var plane = new THREE.Group(); plane.position.y = 2.6; this.scene.add(plane); this.plane = plane;
      var body = new THREE.MeshStandardMaterial({ color: 0xdfe6f2, roughness: 0.4, metalness: 0.3 });
      var fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 4.2, 8, 20), body); fus.rotation.x = Math.PI / 2; fus.castShadow = true; plane.add(fus);
      var nose = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0xff5d5d })); nose.rotation.x = Math.PI / 2; nose.position.z = 2.9; plane.add(nose);
      var wing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.2), body); wing.position.z = 0.2; wing.castShadow = true; plane.add(wing);
      var tail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.6), body); tail.position.z = -2.0; plane.add(tail);
      var fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.6), body); fin.position.set(0, 0.4, -2.0); plane.add(fin);
      var cg = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffcf4a })); cg.position.y = 0.4; plane.add(cg);
      // duza în coadă
      this.noz = new THREE.Group(); this.noz.position.z = -2.55; plane.add(this.noz);
      var nm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0x6d7890, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }));
      nm.rotation.x = Math.PI / 2; nm.position.z = -0.25; this.noz.add(nm);
      this.nozTip = new THREE.Object3D(); this.nozTip.position.z = -0.5; this.noz.add(this.nozTip);
      this.jet = E.Jet(700, { life: 0.5 }); this.scene.add(this.jet);
      this.aT = new E.Arrow(E.COL.thrust, ''); this.aH = new E.Arrow(E.COL.horiz, '', { dashed: true, radius: 0.05 });
      this.scene.add(this.aT); this.scene.add(this.aH);
      // săgeată curbată pentru rotire
      this.arcGrp = new THREE.Group(); this.arcGrp.position.y = 3.4; this.scene.add(this.arcGrp);
      this.arcMat = new THREE.MeshStandardMaterial({ color: E.COL.torque, emissive: E.COL.torque, emissiveIntensity: 0.4 });
      this.arc = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 8, 40, Math.PI * 1.2), this.arcMat);
      this.arc.rotation.x = Math.PI / 2; this.arcGrp.add(this.arc);
      this.arcHead = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 14), this.arcMat); this.arcGrp.add(this.arcHead);
      this.beta = 0; this.yaw = 0; this.omega = 0;
      this.controls = E.orbit(this.camera, this.app.canvas, new THREE.Vector3(0, 2.4, 0));
    },

    buildHud: function () {
      var h = this.app.hud;
      this.hudInfo = E.html(h, 'card tl', '');
      var leg = this.sub === 'torque'
        ? [['#4be08a', 'thrust'], ['#c38bff', 'horiz'], ['#ff9a3c', 'torque']]
        : this.sub === 'circle'
          ? [['#4be08a', 'thrust'], ['#5ec8ff', 'vert'], ['#c38bff', 'centri'], ['#ff5d5d', 'weight'], ['#9fe6ff', 'velocity']]
          : [['#4be08a', 'thrust'], ['#5ec8ff', 'vert'], ['#c38bff', 'horiz'], ['#ff5d5d', 'weight'], ['#9fe6ff', 'velocity']];
      E.html(h, 'card bl legend', leg.map(function (l) { return '<div><span class="sw" style="background:' + l[0] + '"></span>' + t(l[1]) + '</div>'; }).join(''));
      E.html(h, 'card br', '<small>' + t('dragHint') + '</small>');
    },

    buildPanel: function () {
      var self = this, p = this.app.panel, html = '';
      if (this.sub === 'tilt') {
        html = '<div class="controls">' +
          '<label>' + t('vcAngle') + ' <input type="range" id="vA" min="0" max="60" step="1" value="20"> <span class="num" id="vAv"></span></label>' +
          '<label>' + t('vcDir') + ' <input type="range" id="vD" min="0" max="359" step="1" value="0"> <span class="num" id="vDv"></span></label>' +
          '<label><input type="checkbox" id="vK" checked> ' + t('vcKeep') + '</label>' +
          '<button class="btn" id="vS">' + t('vcStop') + '</button> <small>' + t('vcKeys') + '</small></div>' +
          '<div class="explain"><div>' + t('vcT1') + '<br><span class="formula">' + t('vcTF') + '</span></div><div>' + t('vcT2') + '</div></div>';
      } else if (this.sub === 'circle') {
        html = '<div class="controls">' +
          '<label>' + t('vcRadius') + ' <input type="range" id="vR" min="3" max="10" step="0.5" value="6"> <span class="num" id="vRv"></span></label>' +
          '<label>' + t('vcSpeed') + ' <input type="range" id="vV" min="1" max="9" step="0.5" value="4"> <span class="num" id="vVv"></span></label>' +
          '<button class="btn" id="vC">' + t('vcCut') + '</button></div>' +
          '<div class="explain"><div>' + t('vcC1') + '<br><span class="formula">' + t('vcCF') + '</span></div><div>' + t('vcC2') + '</div><div>' + t('vcC3') + '</div></div>';
      } else {
        html = '<div class="controls">' +
          '<label>' + t('vcNoz') + ' <input type="range" id="vB" min="-30" max="30" step="1" value="0"> <span class="num" id="vBv"></span></label>' +
          '<button class="btn" id="vZ">' + t('vcCenter') + '</button></div>' +
          '<div class="explain"><div>' + t('vcQ1') + '</div><div>' + t('vcQ2') + '<br><span class="formula">' + t('vcQF') + '</span></div></div>';
      }
      p.innerHTML = html;
      function bind(id, fn) { var el = p.querySelector('#' + id); if (el) { el.oninput = function () { fn(+el.value); }; fn(+el.value); } return el; }
      if (this.sub === 'tilt') {
        this.sA = bind('vA', function (v) { self.alpha = v; p.querySelector('#vAv').textContent = v + '°'; });
        this.sD = bind('vD', function (v) { self.phi = v; p.querySelector('#vDv').textContent = v + '°'; });
        p.querySelector('#vK').onchange = function (e) { self.keep = e.target.checked; self.Tfix = M * G / Math.cos(self.alpha * Math.PI / 180); };
        p.querySelector('#vS').onclick = function () { self.pos.set(0, H0, 0); self.vel.set(0, 0, 0); self.trailPts = []; };
      } else if (this.sub === 'circle') {
        bind('vR', function (v) { self.r = v; p.querySelector('#vRv').textContent = JR.num(v, 1) + ' m'; if (self.ring) { self.ring.geometry.dispose(); self.ring.geometry = new THREE.RingGeometry(v - 0.05, v + 0.05, 96); } });
        bind('vV', function (v) { self.speed = v; p.querySelector('#vVv').textContent = JR.num(v, 1) + ' m/s'; });
        var cb = p.querySelector('#vC');
        cb.onclick = function () {
          self.cut = !self.cut;
          if (self.cut) { self.vel.set(-Math.sin(self.ang), 0, Math.cos(self.ang)).multiplyScalar(self.speed); }
          else { self.trailPts = []; }
          cb.textContent = self.cut ? t('vcResume') : t('vcCut');
        };
      } else {
        this.sB = bind('vB', function (v) { self.beta = v; p.querySelector('#vBv').textContent = v + '°'; });
        p.querySelector('#vZ').onclick = function () { self.beta = 0; self.sB.value = 0; p.querySelector('#vBv').textContent = '0°'; };
      }
    },

    update: function (dt) {
      this.time += dt;
      if (this.sub === 'torque') this.updTorque(dt); else this.updBall(dt);
      this.controls.update();
    },

    drawForces: function (T, thrustDir, extraVel) {
      var c = this.pos, k = 0.22;
      var Tv = thrustDir.clone().multiplyScalar(T);
      var vert = new THREE.Vector3(0, Tv.y, 0), hor = new THREE.Vector3(Tv.x, 0, Tv.z);
      this.aT.set(c, Tv, k); this.aV.set(c, vert, k); this.aH.set(c, hor, k);
      this.aW.set(c, new THREE.Vector3(0, -M * G, 0), k);
      this.aVel.set(c.clone().add(new THREE.Vector3(0, 0.9, 0)), extraVel, 0.35);
      this.aT.setText(t('thrust') + ' ' + JR.num(T, 1) + ' N');
      this.aV.setText(JR.num(vert.length(), 1) + ' N');
      this.aH.setText(JR.num(hor.length(), 1) + ' N');
      this.aW.setText(JR.num(M * G, 1) + ' N');
      this.aVel.setText(JR.num(extraVel.length(), 1) + ' m/s');
      return { vert: vert.length(), hor: hor.length() };
    },

    jetAndTrail: function (T, thrustDir, dt) {
      this.craft.position.copy(this.pos);
      var ex = thrustDir.clone().negate();
      this.craft.aimExhaust(ex);
      var nz = this.craft.nozzleWorld(new THREE.Vector3());
      this.jet.emit(nz, ex, T * 22, 3 + T * 0.5, dt);
      this.jet.update(dt, 0.02);
      JR.jetLevel(T / 22);
      this.trailPts.push(new THREE.Vector3(this.pos.x, 0.05, this.pos.z));
      if (this.trailPts.length > this.trailMax) this.trailPts.shift();
      this.trail.geometry.setFromPoints(this.trailPts);
    },

    updBall: function (dt) {
      var T, dir, f;
      if (this.sub === 'tilt') {
        // săgețile de pe tastatură schimbă unghiul și direcția
        var kx = (this.keys.ArrowRight ? 1 : 0) - (this.keys.ArrowLeft ? 1 : 0), kz = (this.keys.ArrowDown ? 1 : 0) - (this.keys.ArrowUp ? 1 : 0);
        if (kx || kz) {
          this.alpha = 30; this.phi = (Math.atan2(kz, kx) * 180 / Math.PI + 360) % 360;
          this.sA.value = this.alpha; this.sD.value = Math.round(this.phi);
          this.app.panel.querySelector('#vAv').textContent = this.alpha + '°'; this.app.panel.querySelector('#vDv').textContent = Math.round(this.phi) + '°';
        }
        var a = this.alpha * Math.PI / 180, ph = this.phi * Math.PI / 180;
        dir = new THREE.Vector3(Math.sin(a) * Math.cos(ph), Math.cos(a), Math.sin(a) * Math.sin(ph));
        T = this.keep ? M * G / Math.cos(a) : this.Tfix;
        var acc = dir.clone().multiplyScalar(T / M); acc.y -= G;
        acc.addScaledVector(this.vel, -0.5);
        this.vel.addScaledVector(acc, dt); this.pos.addScaledVector(this.vel, dt);
        if (this.pos.y < 1.2) { this.pos.y = 1.2; if (this.vel.y < 0) this.vel.y = 0; }
        if (this.pos.y > 12) { this.pos.y = 12; if (this.vel.y > 0) this.vel.y = 0; }
        ['x', 'z'].forEach(function (ax) { if (Math.abs(this.pos[ax]) > 22) { this.pos[ax] = Math.sign(this.pos[ax]) * 22; this.vel[ax] *= -0.5; } }, this);
        f = this.drawForces(T, dir, this.vel.clone());
        // camera urmărește mingea
        var dx = this.pos.x - this.controls.target.x, dz = this.pos.z - this.controls.target.z;
        var mv = new THREE.Vector3(dx, 0, dz).multiplyScalar(Math.min(1, dt * 2.5));
        this.controls.target.add(mv); this.camera.position.add(mv);
        this.hudInfo.innerHTML = '<h4>' + t('vcTilt') + '</h4>' +
          '<div>α = <span class="num">' + this.alpha + '°</span> · ' + t('thrust') + ': <span class="num" style="color:#4be08a">' + JR.num(T, 1) + ' N</span></div>' +
          '<div>' + t('vert') + ': <span class="num" style="color:#5ec8ff">' + JR.num(f.vert, 1) + ' N</span> (' + t('weight').toLowerCase() + ' ' + JR.num(M * G, 1) + ' N)</div>' +
          '<div>' + t('horiz') + ': <span class="num" style="color:#c38bff">' + JR.num(f.hor, 1) + ' N</span></div>';
      } else {
        var r = this.r, v = this.speed;
        if (!this.cut) {
          this.ang += v / r * dt;
          this.pos.set(r * Math.cos(this.ang), H0, r * Math.sin(this.ang));
          this.vel.set(-Math.sin(this.ang), 0, Math.cos(this.ang)).multiplyScalar(v);
          var Fc = M * v * v / r;
          var toC = new THREE.Vector3(-Math.cos(this.ang), 0, -Math.sin(this.ang));
          var tv = toC.clone().multiplyScalar(Fc); tv.y = M * G;
          T = tv.length(); dir = tv.normalize();
        } else {
          T = M * G; dir = new THREE.Vector3(0, 1, 0);
          this.vel.multiplyScalar(1 - 0.05 * dt);
          this.pos.addScaledVector(this.vel, dt);
          if (this.pos.length() > 30) { this.cut = false; this.trailPts = []; this.app.panel.querySelector('#vC').textContent = t('vcCut'); }
        }
        f = this.drawForces(T, dir, this.vel.clone());
        this.aH.setText(t('centri') + ' ' + JR.num(f.hor, 1) + ' N');
        var tilt = Math.atan2(f.hor, f.vert) * 180 / Math.PI;
        this.hudInfo.innerHTML = '<h4>' + t('vcCircle') + '</h4>' +
          '<div>' + t('centri') + ' = ' + M + ' · ' + JR.num(v, 1) + '² ÷ ' + JR.num(r, 1) + ' = <span class="num" style="color:#c38bff">' + JR.num(this.cut ? 0 : f.hor, 1) + ' N</span></div>' +
          '<div>' + t('thrust') + ': <span class="num" style="color:#4be08a">' + JR.num(T, 1) + ' N</span> · ' + (JR.lang === 'ro' ? 'jet înclinat cu ' : 'jet tilted by ') + '<span class="num">' + Math.round(tilt) + '°</span></div>';
      }
      this.jetAndTrail(T, dir, dt);
      this.craft.rotation.y = 0;
    },

    updTorque: function (dt) {
      var T = 8, L = 2.55, b = this.beta * Math.PI / 180, Y = new THREE.Vector3(0, 1, 0);
      this.plane.rotation.y = this.yaw;
      this.noz.rotation.y = -b;
      // jetul iese din coadă spre spate; împingerea e opusă jetului
      var ex = new THREE.Vector3(0, 0, -1).applyAxisAngle(Y, this.yaw - b);
      var thr = ex.clone().negate().multiplyScalar(T);
      var rArm = new THREE.Vector3(0, 0, -L).applyAxisAngle(Y, this.yaw);
      var torque = rArm.z * thr.x - rArm.x * thr.z; // componenta verticală a produsului r × F
      var axis = new THREE.Vector3(0, 0, 1).applyAxisAngle(Y, this.yaw);
      var lateral = thr.clone().addScaledVector(axis, -thr.dot(axis));
      var side = lateral.length();
      this.omega += (torque / 6 - 0.6 * this.omega) * dt; // moment de inerție ≈ 6, cu frecare în suport
      this.yaw += this.omega * dt;
      var tip = this.nozTip.getWorldPosition(new THREE.Vector3());
      this.jet.emit(tip, ex, 160, 7, dt, 0.08); this.jet.update(dt);
      JR.jetLevel(0.35);
      var tail = rArm.clone(); tail.y = 3.15;
      this.aT.set(tail, thr, 0.25); this.aH.set(tail, lateral, 0.25);
      this.aT.setText(t('thrust') + ' ' + T + ' N'); this.aH.setText(JR.num(side, 1) + ' N');
      var mag = Math.min(1, Math.abs(torque) / 10);
      this.arcGrp.visible = mag > 0.02;
      this.arcGrp.scale.set(1, 1, torque > 0 ? -1 : 1);
      var span = Math.PI * (0.3 + 1.2 * mag);
      this.arc.geometry.dispose();
      this.arc.geometry = new THREE.TorusGeometry(1.4, 0.06, 8, 40, span);
      this.arcHead.position.set(1.4 * Math.cos(span), 0, 1.4 * Math.sin(span));
      this.arcHead.quaternion.setFromUnitVectors(Y, new THREE.Vector3(-Math.sin(span), 0, Math.cos(span)));
      this.hudInfo.innerHTML = '<h4>' + t('vcTorque') + '</h4>' +
        '<div>' + t('horiz') + ': <span class="num" style="color:#c38bff">' + JR.num(side, 1) + ' N</span> × ' + JR.num(L, 2) + ' m</div>' +
        '<div>' + t('torque') + ': <span class="num" style="color:#ff9a3c">' + JR.num(Math.abs(torque), 1) + ' N·m</span></div>' +
        '<div>' + t('vcSpin') + ': <span class="num">' + JR.num(Math.abs(this.omega) * 180 / Math.PI, 0) + ' °/s</span></div>';
    },

    render: function (r) { r.render(this.scene, this.camera); },
    dispose: function () {
      window.removeEventListener('keydown', this.onKey); window.removeEventListener('keyup', this.onKey);
      this.controls.dispose(); JR.jetLevel(0); E.disposeScene(this.scene);
    }
  };
})(window.JR);
