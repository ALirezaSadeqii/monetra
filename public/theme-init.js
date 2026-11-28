(function () {
  var BASES = {
    dark:  { '--bg-base': ['#080c14', 8], '--bg-surface': ['#0d1526', 10], '--bg-card': ['#111827', 10], '--bg-card-hover': ['#162033', 14], '--bg-elevated': ['#1a2540', 18], '--border': ['#1e2d4a', 22], '--border-light': ['#243355', 28] },
    light: { '--bg-base': ['#f3f5fb', 6], '--bg-surface': ['#ffffff', 3], '--bg-card': ['#ffffff', 3], '--bg-card-hover': ['#f1f4fb', 9], '--bg-elevated': ['#eaeefa', 14], '--border': ['#dde3f0', 20], '--border-light': ['#c9d2e6', 26] }
  };
  function mix(a, p, b) { return 'color-mix(in srgb, ' + a + ' ' + p + '%, ' + b + ')'; }
  window.__applyTheme = function () {
    var d = document.documentElement, t = 'dark', pal = null;
    try { t = localStorage.getItem('theme') === 'light' ? 'light' : 'dark'; pal = JSON.parse(localStorage.getItem('palette') || 'null'); } catch (e) {}
    d.dataset.theme = t;
    var all = ['--accent-blue', '--accent-blue-light', '--accent-blue-dim', '--accent-navy'].concat(Object.keys(BASES.dark));
    all.forEach(function (k) { d.style.removeProperty(k); });
    if (!pal) return;
    if (pal.primary) {
      d.style.setProperty('--accent-blue', pal.primary);
      d.style.setProperty('--accent-blue-light', t === 'light' ? pal.primary : mix(pal.primary, 70, '#ffffff'));
      d.style.setProperty('--accent-blue-dim', mix(pal.primary, t === 'light' ? 18 : 28, t === 'light' ? '#ffffff' : '#111827'));
    }
    if (pal.secondary) {
      var b = BASES[t];
      Object.keys(b).forEach(function (k) { d.style.setProperty(k, mix(pal.secondary, b[k][1], b[k][0])); });
      d.style.setProperty('--accent-navy', mix(pal.secondary, 30, b['--bg-base'][0]));
    }
  };
  window.__applyTheme();
})();
