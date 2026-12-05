/* Sunete simple cu WebAudio: zgomotul jetului, ping-ul radarului, bufnituri, victorie. */
(function (JR) {
  'use strict';
  var ctx = null, muted = false, jetGain = null, jetFilter = null;
  try { muted = localStorage.getItem('jr_muted') === '1'; } catch (e) {}

  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  window.addEventListener('pointerdown', ac, { once: true });
  window.addEventListener('keydown', ac, { once: true });

  JR.isMuted = function () { return muted; };
  JR.setMuted = function (m) {
    muted = m;
    try { localStorage.setItem('jr_muted', m ? '1' : '0'); } catch (e) {}
    if (m) JR.jetLevel(0);
  };

  /* zgomot continuu pentru jet; nivel 0..1 */
  JR.jetLevel = function (lvl) {
    var a = ctx; if (!a) return;
    if (!jetGain) {
      var len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      jetFilter = a.createBiquadFilter(); jetFilter.type = 'lowpass'; jetFilter.frequency.value = 400;
      jetGain = a.createGain(); jetGain.gain.value = 0;
      src.connect(jetFilter); jetFilter.connect(jetGain); jetGain.connect(a.destination); src.start();
    }
    var v = muted ? 0 : Math.max(0, Math.min(1, lvl)) * 0.12;
    jetGain.gain.setTargetAtTime(v, a.currentTime, 0.08);
    jetFilter.frequency.setTargetAtTime(300 + lvl * 900, a.currentTime, 0.1);
  };

  function tone(f, dur, type, vol, f2) {
    var a = ac(); if (!a || muted) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.15, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + dur + 0.02);
  }
  JR.sfx = {
    ping: function () { tone(1400, 0.25, 'sine', 0.12, 900); },
    echo: function () { tone(900, 0.2, 'sine', 0.06, 700); },
    bump: function (s) { tone(140, 0.12, 'triangle', Math.min(0.25, 0.05 + s * 0.03)); },
    pickup: function () { tone(660, 0.1, 'square', 0.08); setTimeout(function () { tone(990, 0.15, 'square', 0.08); }, 90); },
    zap: function () { tone(500, 0.35, 'sawtooth', 0.12, 80); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { tone(f, 0.25, 'triangle', 0.14); }, i * 130); }); }
  };
})(window.JR);
