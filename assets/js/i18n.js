/* Limba RO / EN. Fiecare modul își adaugă textele cu JR.addStrings({ro:{...}, en:{...}}). */
window.JR = window.JR || {};
(function (JR) {
  'use strict';
  var store = { ro: {}, en: {} };
  var listeners = [];
  var saved = null;
  try { saved = localStorage.getItem('jr_lang'); } catch (e) {}
  var q = /[?&]lang=(ro|en)/.exec(location.search);
  JR.lang = q ? q[1] : (saved === 'en' ? 'en' : 'ro');

  JR.addStrings = function (obj) {
    ['ro', 'en'].forEach(function (l) {
      if (!obj[l]) return;
      for (var k in obj[l]) store[l][k] = obj[l][k];
    });
  };

  JR.t = function (key, vars) {
    var s = store[JR.lang][key];
    if (s === undefined) s = store.ro[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, v) { return vars[v] !== undefined ? vars[v] : m; });
    return s;
  };

  /* număr cu virgulă în română, cu punct în engleză */
  JR.num = function (x, dec) {
    var s = Number(x).toFixed(dec === undefined ? 1 : dec);
    return JR.lang === 'ro' ? s.replace('.', ',') : s;
  };

  JR.applyI18n = function (root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(function (el) {
      el.innerHTML = JR.t(el.getAttribute('data-i18n'));
    });
    (root || document).querySelectorAll('[data-i18n-title]').forEach(function (el) {
      el.title = JR.t(el.getAttribute('data-i18n-title'));
    });
    document.documentElement.lang = JR.lang;
  };

  JR.setLang = function (l) {
    JR.lang = l;
    try { localStorage.setItem('jr_lang', l); } catch (e) {}
    JR.applyI18n();
    listeners.forEach(function (f) { try { f(l); } catch (e) { console.error(e); } });
  };
  JR.onLang = function (f) { listeners.push(f); };

  JR.addStrings({
    ro: {
      appTitle: '🚀 Jeturi și radar',
      appSub: 'Cum plutește și virează un obiect împins de jeturi și cum „vede” radarul fără ochi',
      tabHover: '🎈 1. Plutirea',
      tabVector: '↗️ 2. Virajul',
      tabRadar: '📡 3. Radarul',
      tabHist: '📜 4. Din istorie',
      tabPlay: '🕹️ 5. Joacă',
      thrust: 'Împingere', weight: 'Greutate', net: 'Forța rezultantă', vert: 'Partea verticală', horiz: 'Partea laterală',
      centri: 'Forța spre centru', velocity: 'Viteza', torque: 'Rotire (cuplu)',
      dragHint: 'Trage cu mouse-ul ca să rotești camera · rotița = zoom',
      reset: '↻ De la capăt'
    },
    en: {
      appTitle: '🚀 Jets and Radar',
      appSub: 'How jets make things hover and turn, and how radar “sees” without eyes',
      tabHover: '🎈 1. Hovering',
      tabVector: '↗️ 2. Turning',
      tabRadar: '📡 3. Radar',
      tabHist: '📜 4. From history',
      tabPlay: '🕹️ 5. Play',
      thrust: 'Thrust', weight: 'Weight', net: 'Net force', vert: 'Vertical part', horiz: 'Sideways part',
      centri: 'Force to the centre', velocity: 'Velocity', torque: 'Turning (torque)',
      dragHint: 'Drag with the mouse to rotate the camera · wheel = zoom',
      reset: '↻ Start again'
    }
  });
})(window.JR);
