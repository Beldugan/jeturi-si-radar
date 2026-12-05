/* Piese 3D comune: randare, săgeți pentru forțe, etichete, particule de jet, mingea cu duză. */
(function (JR) {
  'use strict';
  var E = JR.E = {};

  E.COL = { thrust: 0x4be08a, weight: 0xff5d5d, net: 0xffcf4a, vert: 0x5ec8ff, horiz: 0xc38bff, centri: 0xc38bff, vel: 0x9fe6ff, torque: 0xff9a3c };
  E.css = function (hex) { return '#' + ('000000' + hex.toString(16)).slice(-6); };

  E.createRenderer = function (canvas) {
    var r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputEncoding = THREE.sRGBEncoding;
    return r;
  };

  /* scenă cu cer, lumini și podea */
  E.makeWorld = function (opts) {
    opts = opts || {};
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(opts.sky || 0x0d1a33);
    if (opts.fog !== false) scene.fog = new THREE.Fog(opts.sky || 0x0d1a33, opts.fogNear || 40, opts.fogFar || 120);
    scene.add(new THREE.HemisphereLight(0xbfdcff, 0x1a2238, 0.75));
    var sun = new THREE.DirectionalLight(0xffffff, 0.9);
    sun.position.set(12, 25, 10); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var s = opts.shadowSize || 20;
    sun.shadow.camera.left = -s; sun.shadow.camera.right = s; sun.shadow.camera.top = s; sun.shadow.camera.bottom = -s;
    sun.shadow.camera.far = 80;
    scene.add(sun); scene.add(sun.target);
    var camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 500);
    return { scene: scene, camera: camera, sun: sun };
  };

  E.gridFloor = function (size, color) {
    var g = new THREE.Group();
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size),
      new THREE.MeshStandardMaterial({ color: color || 0x1b2a45, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
    var grid = new THREE.GridHelper(size, size, 0x3a5288, 0x26375a);
    grid.position.y = 0.01; g.add(grid);
    return g;
  };

  /* etichetă text care stă mereu cu fața spre cameră */
  E.label = function (text, color, scale) {
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    var tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.renderOrder = 10;
    var k = scale || 1; sp.scale.set(2.4 * k, 0.6 * k, 1);
    sp.setText = function (t, c) {
      if (t === sp._t && c === sp._c) return;
      sp._t = t; sp._c = c;
      var g = cv.getContext('2d'); g.clearRect(0, 0, 512, 128);
      g.font = 'bold 54px Segoe UI, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(t, 256, 64);
      g.fillStyle = c || '#fff'; g.fillText(t, 256, 64); tex.needsUpdate = true;
    };
    sp.setText(text, color);
    return sp;
  };

  /* săgeată groasă pentru o forță: set(origine, vector, scară) */
  E.Arrow = function (color, text, opts) {
    opts = opts || {};
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.35, roughness: 0.4, transparent: !!opts.dashed, opacity: opts.dashed ? 0.75 : 1 });
    var r = opts.radius || 0.07;
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), mat);
    var head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 16), mat);
    g.add(shaft); g.add(head);
    g.renderOrder = 5;
    var lab = text === null ? null : E.label(text || ' ', E.css(color), opts.labelScale || 0.8);
    if (lab) g.add(lab);
    var up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
    g.set = function (origin, vec, scale) {
      var len = vec.length() * (scale || 1);
      if (len < 0.05) { g.visible = false; return; }
      g.visible = true;
      g.position.copy(origin);
      tmp.copy(vec).normalize();
      g.quaternion.setFromUnitVectors(up, tmp);
      var hl = Math.min(r * 6, len * 0.45);
      shaft.scale.set(1, Math.max(0.001, len - hl), 1); shaft.position.y = (len - hl) / 2;
      head.scale.set(hl / (r * 6), hl / (r * 6), hl / (r * 6)); head.position.y = len - hl / 2;
      if (lab) { lab.position.set(0, len + 0.35, 0); }
    };
    g.setText = function (t) { if (lab) lab.setText(t, E.css(color)); };
    g.mat = mat;
    return g;
  };

  /* textură rotundă pentru particule */
  var dotTex = null;
  function dot() {
    if (dotTex) return dotTex;
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    dotTex = new THREE.CanvasTexture(cv); return dotTex;
  }
  E.dotTexture = dot;

  /* particule de jet: emit(punct, direcție, câte pe secundă, viteză) */
  E.Jet = function (max, opts) {
    opts = opts || {};
    var pos = new Float32Array(max * 3), col = new Float32Array(max * 3);
    var vel = new Float32Array(max * 3), life = new Float32Array(max), age = new Float32Array(max);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var mat = new THREE.PointsMaterial({ size: opts.size || 0.35, map: dot(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    var pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
    var next = 0, acc = 0;
    var hot = new THREE.Color(opts.hot || 0xffe2a0), cold = new THREE.Color(opts.cold || 0x4aa8ff);
    for (var i = 0; i < max; i++) { life[i] = 0; pos[i * 3 + 1] = -999; }
    pts.emit = function (p, d, rate, speed, dt, spread) {
      acc += rate * dt;
      spread = spread === undefined ? 0.18 : spread;
      while (acc >= 1) {
        acc -= 1;
        var k = next; next = (next + 1) % max;
        pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z;
        var sv = speed * (0.8 + Math.random() * 0.4);
        vel[k * 3] = (d.x + (Math.random() - 0.5) * spread * 2) * sv;
        vel[k * 3 + 1] = (d.y + (Math.random() - 0.5) * spread * 2) * sv;
        vel[k * 3 + 2] = (d.z + (Math.random() - 0.5) * spread * 2) * sv;
        life[k] = opts.life || 0.6; age[k] = 0;
      }
    };
    pts.update = function (dt, floorY) {
      for (var i = 0; i < max; i++) {
        if (life[i] <= 0) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; continue; }
        age[i] += dt;
        var t = age[i] / life[i];
        if (t >= 1) { life[i] = 0; pos[i * 3 + 1] = -999; continue; }
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (floorY !== undefined && pos[i * 3 + 1] < floorY) { // jetul se lovește de podea și se împrăștie
          pos[i * 3 + 1] = floorY; var h = Math.hypot(vel[i * 3], vel[i * 3 + 2]) + 0.001, sp = Math.abs(vel[i * 3 + 1]) * 0.6;
          vel[i * 3] += vel[i * 3] / h * sp + (Math.random() - 0.5) * sp; vel[i * 3 + 2] += vel[i * 3 + 2] / h * sp + (Math.random() - 0.5) * sp; vel[i * 3 + 1] = 0;
        }
        var f = 1 - t;
        col[i * 3] = (hot.r * f + cold.r * t) * f; col[i * 3 + 1] = (hot.g * f + cold.g * t) * f; col[i * 3 + 2] = (hot.b * f + cold.b * t) * f;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    };
    return pts;
  };

  /* mingea cu jet: o sferă cu o duză care se poate înclina (thrust vectoring) */
  E.makeCraft = function (radius) {
    var R = radius || 0.6;
    var g = new THREE.Group();
    var ball = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28),
      new THREE.MeshStandardMaterial({ color: 0xffc23a, roughness: 0.35, metalness: 0.2 }));
    ball.castShadow = true; g.add(ball);
    var band = new THREE.Mesh(new THREE.TorusGeometry(R * 1.01, R * 0.08, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0x2b4f8f, roughness: 0.5, metalness: 0.4 }));
    band.rotation.x = Math.PI / 2; g.add(band);
    // ochi prietenoși
    var eyeM = new THREE.MeshStandardMaterial({ color: 0xffffff }), pupM = new THREE.MeshStandardMaterial({ color: 0x111111 });
    [-1, 1].forEach(function (s) {
      var e = new THREE.Mesh(new THREE.SphereGeometry(R * 0.18, 16, 12), eyeM);
      e.position.set(s * R * 0.32, R * 0.3, R * 0.85); g.add(e);
      var p = new THREE.Mesh(new THREE.SphereGeometry(R * 0.09, 12, 8), pupM);
      p.position.set(s * R * 0.32, R * 0.3, R * 1.0); g.add(p);
    });
    // duza pe o articulație sub minge
    var gimbal = new THREE.Group(); gimbal.position.y = -R * 0.75; g.add(gimbal);
    var nozM = new THREE.MeshStandardMaterial({ color: 0x8a96aa, roughness: 0.3, metalness: 0.8 });
    var noz = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.22, R * 0.36, R * 0.55, 20, 1, true), nozM);
    noz.position.y = -R * 0.27; noz.castShadow = true; gimbal.add(noz);
    var glow = new THREE.Mesh(new THREE.CircleGeometry(R * 0.33, 20), new THREE.MeshBasicMaterial({ color: 0xffb347 }));
    glow.rotation.x = Math.PI / 2; glow.position.y = -R * 0.55; gimbal.add(glow);
    g.gimbal = gimbal; g.R = R; g.glow = glow;
    var q = new THREE.Quaternion(), down = new THREE.Vector3(0, -1, 0), tmp = new THREE.Vector3();
    /* îndreaptă duza așa încât jetul să iasă în direcția „dir” (vector unitate, în coordonatele lumii) */
    g.aimExhaust = function (dir) {
      tmp.copy(dir).normalize();
      q.setFromUnitVectors(down, tmp);
      gimbal.quaternion.copy(g.quaternion).invert().multiply(q);
    };
    g.nozzleWorld = function (out) {
      out = out || new THREE.Vector3();
      return glow.getWorldPosition(out);
    };
    return g;
  };

  /* aplicație: OrbitControls pe canvas */
  E.orbit = function (camera, dom, target) {
    var c = new THREE.OrbitControls(camera, dom);
    c.enableDamping = true; c.dampingFactor = 0.08;
    if (target) c.target.copy(target);
    c.maxPolarAngle = Math.PI * 0.49;
    c.minDistance = 4; c.maxDistance = 60;
    return c;
  };

  E.disposeScene = function (scene) {
    scene.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        var ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
  };

  /* bucată de HTML din scenă */
  E.html = function (hud, cls, inner) {
    var d = document.createElement('div'); d.className = cls; d.innerHTML = inner || '';
    hud.appendChild(d); return d;
  };
})(window.JR);
