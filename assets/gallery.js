// Gallery: light/dark switch and type filter. The switch uses the same
// localStorage key as the designs ("lpc-theme"), so a local copy shares it.
(function () {
  var THEME_KEY = 'lpc-theme';
  var html = document.documentElement;
  var toggles = document.querySelectorAll('[data-theme-toggle]');

  function currentTheme() {
    var chosen = html.getAttribute('data-theme');
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function syncToggles() {
    var dark = currentTheme() === 'dark';
    Array.prototype.forEach.call(toggles, function (button) {
      button.setAttribute('aria-pressed', String(dark));
    });
  }

  Array.prototype.forEach.call(toggles, function (button) {
    button.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode */ }
      syncToggles();
    });
  });
  if (window.matchMedia) {
    var query = window.matchMedia('(prefers-color-scheme: dark)');
    if (query.addEventListener) query.addEventListener('change', syncToggles);
  }
  syncToggles();

  var buttons = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('.grid > .card');
  var count = document.getElementById('count');

  function applyFilter(filter) {
    var shown = 0;
    Array.prototype.forEach.call(cards, function (card) {
      var types = card.getAttribute('data-type').split(' ');
      var match = filter === 'all' || types.indexOf(filter) !== -1;
      card.hidden = !match;
      if (match) shown++;
    });
    Array.prototype.forEach.call(buttons, function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-filter') === filter));
    });
    count.textContent = filter === 'all'
      ? 'Showing all ' + cards.length + ' designs'
      : 'Showing ' + shown + ' of ' + cards.length + ' designs';
  }

  Array.prototype.forEach.call(buttons, function (button) {
    button.addEventListener('click', function () {
      applyFilter(button.getAttribute('data-filter'));
    });
  });
})();
