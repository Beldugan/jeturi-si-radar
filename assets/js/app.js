/* Meniul, comutarea între secțiuni și bucla de animație. */
(function (JR) {
  'use strict';
  var App = JR.App = {};
  var MODES = { hover: 'Hover', vector: 'Vector', radar: 'Radar', hist: 'History', play: 'Game' };

  App.init = function () {
    var self = this;
    this.canvas = document.getElementById('c');
    this.stage = document.getElementById('stage');
    this.hud = document.getElementById('hud');
    this.panel = document.getElementById('panel');
    this.subnav = document.getElementById('subnav');
    this.renderer = JR.E.createRenderer(this.canvas);
    this.clock = new THREE.Clock();
    this.subs = {};
    JR.applyI18n();

    document.querySelectorAll('.tabs [data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { self.open(b.getAttribute('data-tab')); });
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () { JR.setLang(b.getAttribute('data-lang')); self.open(self.current, self.subs[self.current]); });
    });
    var mute = document.getElementById('muteBtn');
    var paint = function () { mute.textContent = JR.isMuted() ? '🔇' : '🔊'; };
    mute.addEventListener('click', function () { JR.setMuted(!JR.isMuted()); paint(); }); paint();
    window.addEventListener('resize', function () { self.resize(); });

    var q = /[?&]tab=(\w+)/.exec(location.search);
    this.open(q && MODES[q[1]] ? q[1] : 'hover');
    this.loop();
  };

  App.resize = function () {
    var r = this.stage.getBoundingClientRect();
    if (!r.width) return;
    this.renderer.setSize(r.width, r.height, false);
    if (this.mode && this.mode.camera) { this.mode.camera.aspect = r.width / r.height; this.mode.camera.updateProjectionMatrix(); }
  };

  App.open = function (tab, sub) {
    var self = this, M = JR[MODES[tab]];
    this.current = tab;
    document.body.setAttribute('data-mode', tab);
    document.querySelectorAll('.tabs [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === tab ? 'true' : 'false'); });
    this.subnav.innerHTML = '';
    if (M.subs) {
      var list = M.subs(); sub = sub || list[0].id; this.subs[tab] = sub;
      list.forEach(function (it) {
        var b = document.createElement('button'); b.innerHTML = it.title;
        b.setAttribute('aria-selected', it.id === sub ? 'true' : 'false');
        b.onclick = function () { self.open(tab, it.id); };
        self.subnav.appendChild(b);
      });
    }
    if (this.mode && this.mode.dispose) this.mode.dispose();
    this.hud.innerHTML = ''; this.panel.innerHTML = '';
    this.mode = Object.create(M);
    this.mode.init(this, tab === 'play' ? this.gameLevel : sub);
    this.resize();
    setTimeout(function () { self.resize(); }, 50);
  };

  App.loop = function () {
    var self = this;
    requestAnimationFrame(function () { self.loop(); });
    var dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.mode) return;
    try { this.mode.update(dt); this.mode.render(this.renderer); }
    catch (e) { console.error(e); this.mode = null; }
  };

  window.addEventListener('DOMContentLoaded', function () { App.init(); });
})(window.JR);
