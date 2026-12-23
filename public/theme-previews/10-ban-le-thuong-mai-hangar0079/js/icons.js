/* HANGAR 0079 functional icons — self-drawn, 24 grid, stroke 1.5, square caps (square stance). Decorative icons: none. */
(function () {
  var I = {
    search: '<path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20"/>',
    cart: '<path d="M3 4h2.5l2 11h11l2-8H6.5"/><path d="M9 19h1M17 19h1"/>',
    user: '<path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20c1-3.5 4-5 7.5-5s6.5 1.5 7.5 5"/>',
    bookmark: '<path d="M6 3.5h12v17l-6-4.5-6 4.5z"/>',
    compare: '<path d="M4 5h6v14H4zM14 5h6v14h-6zM7 9v6M17 9v6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M4 12h15M14 7l5 5-5 5"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/>'
  };
  var s = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">';
  for (var k in I) s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + I[k] + '</symbol>';
  document.body.insertAdjacentHTML('afterbegin', s + '</svg>');
})();
