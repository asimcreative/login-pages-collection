// Gallery: theme switch (shared with every design) and type filter.
(function () {
  AuthKit.initThemeToggles();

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
