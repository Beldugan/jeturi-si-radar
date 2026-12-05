/* Secțiunea 3 – Radarul: ecoul, distanța, direcția și efectul Doppler. */
(function (JR) {
  'use strict';
  var E = JR.E, t = function (k, v) { return JR.t(k, v); };
  var C_KM = 300000; // km/s

  JR.addStrings({
    ro: {
      rdEcho: '📡 Ecoul și distanța', rdDoppler: '🚑 Viteza (efectul Doppler)',
      rdDist: 'Distanța până la avion', rdSlow: 'Viteza undelor în animație', rdClouds: 'Nori și ceață',
      rdScope: 'Ecranul radarului', rdLast: 'Ultimul ecou', rdT: 'timp dus-întors (în realitate)', rdCalc: 'distanța = 300 000 km/s × t ÷ 2',
      rdWait: 'Antena se rotește și caută…', rdUs: 'microsecunde',
      rdPulse: 'unda trimisă', rdEchoL: 'ecoul (mult mai slab)',
      rdE1: '<b>Strigăt și ecou.</b> Antena trimite un „strigăt” scurt de unde radio (albastru). Unda lovește avionul și o mică parte se întoarce (roșu) – ecoul.',
      rdE2: '<b>Distanța.</b> Undele radio merg cu 300 000 km pe secundă. Radarul măsoară timpul dus-întors și împarte la 2. În animație undele sunt încetinite de milioane de ori, ca să le poți vedea.',
      rdE3: '<b>Direcția.</b> Antena se rotește ca un far. Când vine ecoul, radarul știe încotro privea antena – și pune un punct pe ecran exact în acea direcție.',
      rdE4: '<b>Prin nori.</b> Undele radio trec prin nori, ceață și întuneric. De aceea aeroporturile pot vedea avioanele pe orice vreme.',
      rdSpeed: 'Viteza avionului', rdToward: 'spre radar', rdAway: 'se depărtează', rdStill: 'stă pe loc',
      rdSent: 'unde reflectate pe secundă', rdGot: 'unde primite de radar pe secundă',
      rdD1: '<b>Undele se înghesuie.</b> Când avionul vine spre radar, fiecare undă pornește puțin mai aproape decât cea dinainte. Undele din față ajung mai dese.',
      rdD2: '<b>Ca sirena ambulanței.</b> Sirena sună mai subțire când vine spre tine și mai groasă când pleacă. Radarul „aude” cât de dese sunt undele și calculează viteza – așa măsoară poliția viteza mașinilor.',
      rdD3: '<b>Încearcă:</b> pune viteza cu minus (avionul se depărtează). Undele care ajung la radar devin mai rare.'
    },
    en: {
      rdEcho: '📡 Echo and distance', rdDoppler: '🚑 Speed (Doppler effect)',
      rdDist: 'Distance to the plane', rdSlow: 'Wave speed in the animation', rdClouds: 'Clouds and fog',
      rdScope: 'Radar screen', rdLast: 'Last echo', rdT: 'round-trip time (in real life)', rdCalc: 'distance = 300,000 km/s × t ÷ 2',
      rdWait: 'The antenna turns and searches…', rdUs: 'microseconds',
      rdPulse: 'wave sent out', rdEchoL: 'echo (much weaker)',
      rdE1: '<b>Shout and echo.</b> The antenna sends a short “shout” of radio waves (blue). The wave hits the plane and a tiny part comes back (red) – the echo.',
      rdE2: '<b>Distance.</b> Radio waves travel at 300,000 km per second. The radar measures the round-trip time and divides by 2. In the animation the waves are slowed down millions of times so you can see them.',
      rdE3: '<b>Direction.</b> The antenna turns like a lighthouse. When the echo arrives, the radar knows where the antenna was pointing – and puts a dot on the screen in exactly that direction.',
      rdE4: '<b>Through clouds.</b> Radio waves pass through clouds, fog and darkness. That is why airports can see planes in any weather.',
      rdSpeed: 'Plane speed', rdToward: 'towards the radar', rdAway: 'moving away', rdStill: 'standing still',
      rdSent: 'waves reflected per second', rdGot: 'waves reaching the radar per second',
      rdD1: '<b>The waves bunch up.</b> When the plane flies towards the radar, each wave starts a little closer than the one before. The waves in front arrive closer together.',
      rdD2: '<b>Like an ambulance siren.</b> The siren sounds higher as it comes towards you and lower as it drives away. The radar “hears” how close together the waves are and works out the speed – that is how police measure car speeds.',
      rdD3: '<b>Try it:</b> set a minus speed (the plane moves away). The waves reaching the radar get further apart.'
    }
  });

  function makePlane() {
    var g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xe8edf5, roughness: 0.4, metalness: 0.3 });
    var f = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 3, 6, 16), m); f.rotation.z = Math.PI / 2; f.castShadow = true; g.add(f);
    var w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 4), m); w.castShadow = true; g.add(w);
    var tl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 1.4), m); tl.position.x = -1.6; g.add(tl);
    var fn = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.06), new THREE.MeshStandardMaterial({ color: 0xff5d5d })); fn.position.set(-1.6, 0.4, 0); g.add(fn);
    return g; // botul spre +x
  }
  function makeRadar(scene) {
    var g = new THREE.Group(); scene.add(g);
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 2.2, 20), new THREE.MeshStandardMaterial({ color: 0x5d6b85, roughness: 0.6 }));
    base.position.y = 1.1; base.castShadow = true; g.add(base);
    var head = new THREE.Group(); head.position.y = 2.6; g.add(head);
    var dish = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 16, 0, Math.PI * 2, 0, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xcfd8e6, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.3 }));
    dish.rotation.z = Math.PI / 2; dish.position.x = 1.2; dish.castShadow = true; head.add(dish); // deschiderea spre +x
    var feed = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x333333 }));
    feed.rotation.z = Math.PI / 2; feed.position.x = 0.7; head.add(feed);
    return head;
  }
  function ringMesh(color) {
    var m = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 160), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; return m;
  }

  JR.Radar = {
    subs: function () { return [{ id: 'echo', title: t('rdEcho') }, { id: 'doppler', title: t('rdDoppler') }]; },

    init: function (app, sub) {
      this.app = app; this.sub = sub || 'echo';
      var w = E.makeWorld({ sky: 0x0a1428, fogNear: 60, fogFar: 160, shadowSize: 40 });
      this.scene = w.scene; this.camera = w.camera;
      var fl = E.gridFloor(160, 0x14233d); this.scene.add(fl);
      this.rings = [];
      this.time = 0;
      if (this.sub === 'echo') this.initEcho(); else this.initDoppler();
      this.buildPanel();
    },

    /* ---------- ecoul ---------- */
    initEcho: function () {
      var self = this, h = this.app.hud;
      this.camera.position.set(-22, 26, 34);
      this.head = makeRadar(this.scene);
      this.beamAng = 0; this.dist = 25; this.wave = 14; this.planeAng = 0.8; this.blips = []; this.last = null;
      // fasciculul antenei
      var beamGeo = new THREE.CylinderGeometry(0.01, 6, 60, 24, 1, true); beamGeo.translate(0, 30, 0); beamGeo.rotateZ(-Math.PI / 2);
      this.beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
      this.beam.position.y = 2.6; this.scene.add(this.beam);
      this.plane = makePlane(); this.plane.scale.setScalar(2); this.plane.position.y = 6; this.scene.add(this.plane);
      this.planeLabel = E.label('', '#ffffff', 1.4); this.scene.add(this.planeLabel);
      // nori
      this.clouds = new THREE.Group(); this.scene.add(this.clouds);
      var cm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 1, depthWrite: false });
      for (var i = 0; i < 14; i++) {
        var a = Math.random() * Math.PI * 2, r = 10 + Math.random() * 28, cl = new THREE.Group();
        for (var j = 0; j < 5; j++) { var s = new THREE.Mesh(new THREE.SphereGeometry(0.9 + Math.random() * 1.1, 14, 10), cm); s.position.set((Math.random() - 0.5) * 4, Math.random() * 1.2, (Math.random() - 0.5) * 3); cl.add(s); }
        cl.position.set(Math.cos(a) * r, 4 + Math.random() * 4, Math.sin(a) * r); this.clouds.add(cl);
      }
      this.controls = E.orbit(this.camera, this.app.canvas, new THREE.Vector3(0, 3, 0));
      this.controls.maxDistance = 120;
      // HUD: ecranul radarului
      this.scopeCard = E.html(h, 'card tr', '<h4>' + t('rdScope') + '</h4><canvas width="220" height="220" style="width:clamp(130px,16vw,210px);height:auto;display:block"></canvas>');
      this.scope = this.scopeCard.querySelector('canvas').getContext('2d');
      this.info = E.html(h, 'card tl', '');
      E.html(h, 'card bl legend', '<div><span class="sw" style="background:#5ec8ff"></span>' + t('rdPulse') + '</div><div><span class="sw" style="background:#ff5d5d"></span>' + t('rdEchoL') + '</div>');
      E.html(h, 'card br', '<small>' + t('dragHint') + '</small>');
    },

    updEcho: function (dt) {
      var prev = this.beamAng;
      this.beamAng = (this.beamAng + dt * 0.9) % (Math.PI * 2);
      this.head.rotation.y = this.beamAng; this.beam.rotation.y = this.beamAng;
      this.planeAng += dt * 0.05;
      var px = Math.cos(this.planeAng) * this.dist, pz = -Math.sin(this.planeAng) * this.dist;
      this.plane.position.set(px, 6, pz);
      this.plane.rotation.y = this.planeAng + Math.PI / 2; // zboară pe cerc
      var bearing = ((this.planeAng % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      var crossed = (prev <= bearing && this.beamAng >= bearing) || (prev > this.beamAng && (bearing >= prev || bearing <= this.beamAng));
      if (crossed) { // fasciculul a trecut peste avion: pleacă o undă
        var r = ringMesh(0x5ec8ff); r.position.set(0, 2.6, 0); this.scene.add(r);
        this.rings.push({ m: r, r: 0.5, type: 'out', target: this.dist, ang: bearing, t0: this.time, cx: 0, cz: 0 });
        JR.sfx.ping();
      }
      for (var i = this.rings.length - 1; i >= 0; i--) {
        var R = this.rings[i];
        R.r += this.wave * dt;
        R.m.scale.set(R.r, R.r, R.r);
        R.m.material.opacity = Math.max(0, (R.type === 'out' ? 0.9 : 0.55) * (1 - R.r / 70));
        if (R.type === 'out' && !R.hit && R.r >= R.target) {
          R.hit = true;
          var e = ringMesh(0xff5d5d); e.position.set(Math.cos(R.ang) * R.target, 6, -Math.sin(R.ang) * R.target); this.scene.add(e);
          this.rings.push({ m: e, r: 0.3, type: 'back', target: R.target, ang: R.ang, t0: R.t0 });
          this.flash = 0.4;
        }
        if (R.type === 'back' && !R.hit && R.r >= R.target) {
          R.hit = true; JR.sfx.echo();
          this.blips.push({ ang: R.ang, d: R.target, age: 0 });
          this.last = { d: R.target, tReal: 2 * R.target / C_KM };
        }
        if (R.r > 70) { this.scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); this.rings.splice(i, 1); }
      }
      this.flash = Math.max(0, (this.flash || 0) - dt);
      this.plane.children[0].material.emissive.setRGB(this.flash * 2, this.flash * 0.5, 0);
      this.planeLabel.position.set(px, 8.2, pz); this.planeLabel.setText(Math.round(this.dist) + ' km', '#ffffff');
      this.drawScope(dt);
      var L = this.last;
      this.info.innerHTML = '<h4>' + t('rdLast') + '</h4>' + (L
        ? '<div>' + t('rdT') + ': <span class="num">' + JR.num(L.tReal * 1e6, 0) + ' ' + t('rdUs') + '</span></div>' +
          '<div class="formula">' + t('rdCalc') + '</div>' +
          '<div>= 300 000 × ' + JR.num(L.tReal, 6) + ' ÷ 2 = <span class="num" style="color:#ffcf4a">' + JR.num(L.d, 0) + ' km</span></div>'
        : '<div>' + t('rdWait') + '</div>');
    },

    drawScope: function (dt) {
      var g = this.scope, W = 220, c = W / 2, R = 100, maxD = 40;
      g.fillStyle = '#021208'; g.fillRect(0, 0, W, W);
      g.strokeStyle = 'rgba(80,255,140,0.35)'; g.lineWidth = 1;
      for (var k = 1; k <= 4; k++) { g.beginPath(); g.arc(c, c, R * k / 4, 0, Math.PI * 2); g.stroke(); }
      g.beginPath(); g.moveTo(c - R, c); g.lineTo(c + R, c); g.moveTo(c, c - R); g.lineTo(c, c + R); g.stroke();
      g.fillStyle = 'rgba(80,255,140,0.6)'; g.font = '10px sans-serif';
      for (k = 1; k <= 4; k++) g.fillText(k * 10 + ' km', c + 3, c - R * k / 4 + 11);
      // raza care se rotește, cu o „coadă”
      for (var s = 0; s < 24; s++) {
        var a = this.beamAng - s * 0.03;
        g.strokeStyle = 'rgba(80,255,140,' + (0.8 * (1 - s / 24)) + ')';
        g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * R, c - Math.sin(a) * R); g.stroke();
      }
      for (var i = this.blips.length - 1; i >= 0; i--) {
        var b = this.blips[i]; b.age += dt;
        var al = Math.max(0, 1 - b.age / 7); if (al <= 0) { this.blips.splice(i, 1); continue; }
        var rr = b.d / maxD * R;
        g.fillStyle = 'rgba(255,240,120,' + al + ')';
        g.beginPath(); g.arc(c + Math.cos(b.ang) * rr, c - Math.sin(b.ang) * rr, 5, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#5effa0'; g.beginPath(); g.arc(c, c, 3, 0, Math.PI * 2); g.fill();
    },

    /* ---------- Doppler ---------- */
    initDoppler: function () {
      var h = this.app.hud;
      this.camera.position.set(-6, 46, 36);
      this.head = makeRadar(this.scene); this.head.parent.position.x = -30;
      this.plane = makePlane(); this.plane.position.set(20, 3, 0); this.plane.rotation.y = Math.PI; this.scene.add(this.plane);
      this.vPlane = 4; this.wave = 10; this.emitT = 0; this.period = 0.4; this.arrivals = [];
      this.info = E.html(h, 'card tl', '');
      E.html(h, 'card br', '<small>' + t('dragHint') + '</small>');
      this.controls = E.orbit(this.camera, this.app.canvas, new THREE.Vector3(-7, 0, 0));
      this.controls.maxDistance = 120;
    },

    updDoppler: function (dt) {
      var P = this.plane.position;
      P.x -= this.vPlane * dt;
      if (P.x < -18) P.x = 28; if (P.x > 30) P.x = -16;
      this.plane.rotation.y = this.vPlane >= 0 ? Math.PI : 0;
      this.emitT += dt;
      if (this.emitT >= this.period) {
        this.emitT -= this.period;
        var r = ringMesh(0xff7b6b); r.position.set(P.x, 0.3, 0); this.scene.add(r);
        this.rings.push({ m: r, r: 0.2, cx: P.x, arrived: false });
      }
      var rx = -30;
      for (var i = this.rings.length - 1; i >= 0; i--) {
        var R = this.rings[i]; R.r += this.wave * dt;
        R.m.scale.set(R.r, R.r, R.r); R.m.material.opacity = Math.max(0, 0.9 * (1 - R.r / 60));
        if (!R.arrived && R.cx - R.r <= rx) { R.arrived = true; this.arrivals.push(this.time); JR.sfx.echo(); }
        if (R.r > 60) { this.scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); this.rings.splice(i, 1); }
      }
      var now = this.time;
      this.arrivals = this.arrivals.filter(function (x) { return now - x < 4; });
      var f0 = 1 / this.period, fTheory = f0 * this.wave / (this.wave - this.vPlane);
      var dir = this.vPlane > 0.05 ? t('rdToward') : this.vPlane < -0.05 ? t('rdAway') : t('rdStill');
      this.info.innerHTML = '<h4>' + t('rdDoppler') + '</h4>' +
        '<div>' + t('rdSpeed') + ': <span class="num">' + JR.num(Math.abs(this.vPlane), 1) + '</span> (' + dir + ')</div>' +
        '<div>' + t('rdSent') + ': <span class="num">' + JR.num(f0, 1) + '</span></div>' +
        '<div>' + t('rdGot') + ': <span class="num" style="color:#ffcf4a">' + JR.num(fTheory, 1) + '</span></div>';
    },

    buildPanel: function () {
      var self = this, p = this.app.panel;
      if (this.sub === 'echo') {
        p.innerHTML = '<div class="controls">' +
          '<label>' + t('rdDist') + ' <input type="range" id="rD" min="8" max="38" step="1" value="25"> <span class="num" id="rDv"></span></label>' +
          '<label>' + t('rdSlow') + ' <input type="range" id="rW" min="6" max="30" step="1" value="14"></label>' +
          '<label><input type="checkbox" id="rC" checked> ' + t('rdClouds') + '</label></div>' +
          '<div class="explain"><div>' + t('rdE1') + '</div><div>' + t('rdE2') + '</div><div>' + t('rdE3') + '</div><div>' + t('rdE4') + '</div></div>';
        var d = p.querySelector('#rD'); d.oninput = function () { self.dist = +d.value; p.querySelector('#rDv').textContent = d.value + ' km'; }; d.oninput();
        var w = p.querySelector('#rW'); w.oninput = function () { self.wave = +w.value; };
        p.querySelector('#rC').onchange = function (e) { self.clouds.visible = e.target.checked; };
      } else {
        p.innerHTML = '<div class="controls">' +
          '<label>' + t('rdSpeed') + ' <input type="range" id="rV" min="-6" max="7" step="0.5" value="4"> <span class="num" id="rVv"></span></label></div>' +
          '<div class="explain"><div>' + t('rdD1') + '</div><div>' + t('rdD2') + '</div><div>' + t('rdD3') + '</div></div>';
        var v = p.querySelector('#rV'); v.oninput = function () { self.vPlane = +v.value; p.querySelector('#rVv').textContent = JR.num(+v.value, 1); }; v.oninput();
      }
    },

    update: function (dt) {
      this.time += dt;
      if (this.sub === 'echo') this.updEcho(dt); else this.updDoppler(dt);
      this.controls.update();
    },
    render: function (r) { r.render(this.scene, this.camera); },
    dispose: function () { this.controls.dispose(); E.disposeScene(this.scene); }
  };
})(window.JR);
