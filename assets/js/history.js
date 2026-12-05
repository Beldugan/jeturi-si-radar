/* Secțiunea 4 – Din istorie: cine a descoperit jetul orientabil și radarul (și ce a făcut NASA). */
(function (JR) {
  'use strict';
  var E = JR.E, t = function (k, v) { return JR.t(k, v); };

  var EV = [
    { y: '1687', k: 'jet', ro: ['Isaac Newton', 'Scrie legea acțiunii și reacțiunii: dacă împingi ceva, te împinge și el înapoi. Pe ea se bazează orice jet.'], en: ['Isaac Newton', 'Writes down the law of action and reaction: if you push something, it pushes you back. Every jet works because of it.'] },
    { y: '1886–1888', k: 'radar', ro: ['Heinrich Hertz', 'Arată că undele radio există și că se reflectă pe obiecte metalice, ca lumina într-o oglindă.'], en: ['Heinrich Hertz', 'Shows that radio waves exist and bounce off metal objects, like light off a mirror.'] },
    { y: '1904', k: 'radar', ro: ['Christian Hülsmeyer', 'Construiește „telemobiloscopul”, care sună când un vapor apare în ceață în fața lui. Este strămoșul radarului.'], en: ['Christian Hülsmeyer', 'Builds the “telemobiloscope”, which rings when a ship appears in the fog in front of it – the ancestor of radar.'] },
    { y: '1935', k: 'radar', ro: ['Robert Watson-Watt', 'În Anglia arată că un avion poate fi „văzut” cu unde radio. Urmează un lanț de radare pe coasta Angliei.'], en: ['Robert Watson-Watt', 'In England he shows that a plane can be “seen” with radio waves. A chain of radar stations along the English coast follows.'] },
    { y: '1940', k: 'radar', ro: ['Marina SUA', 'Dă aparatului numele RADAR: RAdio Detection And Ranging.'], en: ['US Navy', 'Gives the device the name RADAR: RAdio Detection And Ranging.'] },
    { y: 'anii 1940|1940s', k: 'jet', ro: ['Racheta V-2', 'Palete de grafit puse chiar în jetul rachetei îl abat și o conduc – un prim jet orientabil.'], en: ['The V-2 rocket', 'Graphite vanes placed right in the rocket’s jet deflect it and steer the rocket – an early thrust vectoring.'] },
    { y: '1960', k: 'jet', ro: ['Hawker P.1127 → Harrier', 'Primul avion cu reacție care decolează vertical: patru duze se rotesc în jos. Ideea duzelor rotative a venit de la inginerul francez Michel Wibault.'], en: ['Hawker P.1127 → Harrier', 'The first jet plane to take off vertically: four nozzles swivel downwards. The idea of swivelling nozzles came from French engineer Michel Wibault.'] },
    { y: '1964', k: 'jet', ro: ['NASA – LLRV, „patul zburător”', 'Un aparat cu un motor cu jet îndreptat în jos, care anula o parte din greutate, ca piloții Apollo să exerseze aterizarea pe Lună.'], en: ['NASA – LLRV, the “flying bedstead”', 'A machine with a jet engine pointing down that cancelled part of its weight, so Apollo pilots could practise landing on the Moon.'] },
    { y: '1987–1996', k: 'jet', ro: ['NASA – F-18 HARV', 'Avion de cercetare cu palete care orientau jetul. Primul zbor cu jetul orientabil: iulie 1991. A zburat controlat cu botul foarte ridicat.'], en: ['NASA – F-18 HARV', 'A research plane with paddles that steered the jet. First flight with thrust vectoring: July 1991. It flew under control with its nose pointed very high.'] },
    { y: '1990–1994', k: 'radar', ro: ['NASA – sonda Magellan', 'Face cu radarul harta planetei Venus, ascunsă mereu sub nori groși.'], en: ['NASA – Magellan probe', 'Uses radar to map the planet Venus, which is always hidden under thick clouds.'] },
    { y: '2000', k: 'radar', ro: ['NASA – naveta Endeavour (SRTM)', 'Măsoară cu radarul înălțimea munților și văilor de pe aproape tot Pământul.'], en: ['NASA – Space Shuttle Endeavour (SRTM)', 'Uses radar to measure the height of mountains and valleys over almost the whole Earth.'] },
    { y: 'azi|today', k: 'jet', ro: ['Rachete, drone, costume cu jet', 'Motoarele rachetelor se înclină ca să le țină drepte, unele rachete aterizează în picioare, iar costumele cu jet (din 2017) poartă un om prin aer.'], en: ['Rockets, drones, jet suits', 'Rocket engines tilt to keep rockets upright, some rockets land standing up, and jet suits (since 2017) carry a person through the air.'] }
  ];

  JR.addStrings({
    ro: {
      hiTitle: 'Cine a descoperit? A fost NASA?',
      hiMyth: '<b>Nu chiar!</b> Nici jetul orientabil, nici radarul nu au fost inventate de NASA (NASA a apărut abia în 1958). Ideile au crescut pas cu pas, în mai multe țări. NASA a făcut însă experimente foarte importante cu jetul orientabil (LLRV, F-18 HARV, X-31) și folosește radarul ca să facă hărți ale planetelor.',
      hiJet: '🚀 jet orientabil', hiRadar: '📡 radar', hiClick: 'Apasă pe o carte ca s-o vezi în scenă.'
    },
    en: {
      hiTitle: 'Who discovered it? Was it NASA?',
      hiMyth: '<b>Not quite!</b> Neither thrust vectoring nor radar was invented by NASA (NASA was only founded in 1958). The ideas grew step by step, in several countries. But NASA ran very important experiments with thrust vectoring (LLRV, F-18 HARV, X-31) and uses radar to map planets.',
      hiJet: '🚀 thrust vectoring', hiRadar: '📡 radar', hiClick: 'Tap a card to show it on the stage.'
    }
  });

  function yr(e) { var p = e.y.split('|'); return JR.lang === 'en' && p[1] ? p[1] : p[0]; }

  JR.History = {
    init: function (app) {
      var self = this;
      this.app = app;
      var w = E.makeWorld({ fogNear: 25, fogFar: 70 });
      this.scene = w.scene; this.camera = w.camera; this.camera.position.set(0, 4.5, 11);
      this.scene.add(E.gridFloor(60));
      var ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.6, 32), new THREE.MeshStandardMaterial({ color: 0x33415e }));
      ped.position.set(-3, 0.3, 0); this.scene.add(ped);
      this.craft = E.makeCraft(0.7); this.scene.add(this.craft);
      this.jet = E.Jet(500, { life: 0.5 }); this.scene.add(this.jet);
      // radar mic
      var base = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 1.6, 16), new THREE.MeshStandardMaterial({ color: 0x5d6b85 }));
      base.position.set(3.5, 0.8, 0); this.scene.add(base);
      this.dish = new THREE.Group(); this.dish.position.set(3.5, 1.9, 0); this.scene.add(this.dish);
      var d = new THREE.Mesh(new THREE.SphereGeometry(1.1, 28, 12, 0, Math.PI * 2, 0, 0.9), new THREE.MeshStandardMaterial({ color: 0xcfd8e6, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.3 }));
      d.rotation.z = Math.PI / 2; d.position.x = 0.8; this.dish.add(d);
      this.controls = E.orbit(this.camera, app.canvas, new THREE.Vector3(0, 1.8, 0));
      this.card = E.html(app.hud, 'card tc', '');
      this.card.style.maxWidth = '70%';
      this.time = 0;
      var p = app.panel;
      p.innerHTML = '<h3>' + t('hiTitle') + '</h3><div class="myth">' + t('hiMyth') + '</div>' +
        '<p><span style="color:#5ec8ff">■</span> ' + t('hiJet') + ' &nbsp; <span style="color:#ff5d5d">■</span> ' + t('hiRadar') + ' &nbsp; <small>' + t('hiClick') + '</small></p>' +
        '<div class="timeline">' + EV.map(function (e, i) {
          var L = e[JR.lang];
          return '<div class="tcard ' + (e.k === 'radar' ? 'radar' : '') + '" data-i="' + i + '"><div class="yr">' + yr(e) + '</div><b>' + L[0] + '</b><div>' + L[1] + '</div></div>';
        }).join('') + '</div>';
      p.querySelectorAll('.tcard').forEach(function (c) { c.onclick = function () { self.show(+c.getAttribute('data-i')); }; });
      this.show(8);
    },
    show: function (i) {
      var e = EV[i], L = e[JR.lang];
      this.card.innerHTML = '<h4>' + (e.k === 'radar' ? '📡 ' : '🚀 ') + yr(e) + ' · ' + L[0] + '</h4><div>' + L[1] + '</div>';
      this.app.panel.querySelectorAll('.tcard').forEach(function (c) { c.classList.toggle('sel', +c.getAttribute('data-i') === i); });
      this.focus = e.k;
    },
    update: function (dt) {
      this.time += dt;
      var y = 2.2 + Math.sin(this.time * 1.5) * 0.25;
      this.craft.position.set(-3, y, 0); this.craft.rotation.y = this.time * 0.4;
      this.craft.aimExhaust(new THREE.Vector3(0, -1, 0));
      this.jet.emit(this.craft.nozzleWorld(new THREE.Vector3()), new THREE.Vector3(0, -1, 0), 220, 6, dt);
      this.jet.update(dt, 0.62);
      this.dish.rotation.y = this.time * 0.9;
      var tx = this.focus === 'radar' ? 2.5 : -2; this.controls.target.x += (tx - this.controls.target.x) * dt * 2;
      this.controls.update();
    },
    render: function (r) { r.render(this.scene, this.camera); },
    dispose: function () { this.controls.dispose(); E.disposeScene(this.scene); }
  };
})(window.JR);
