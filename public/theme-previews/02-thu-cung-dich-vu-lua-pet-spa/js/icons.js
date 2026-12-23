/* Self-drawn icon family for Lụa Pet Spa (AI proposal, original artwork).
   Grid 24x24, stroke 1.75 currentColor, round caps/joins. Inlined as a sprite so
   <use href="#i-name"> works when pages are opened directly from disk (file://). */
(function () {
  var I = {
    comb: '<path d="M3 8h18v4H3z"/><path d="M5 12v5M8 12v5M11 12v5M14 12v5M17 12v5M20 12v3"/>',
    scissors: '<circle cx="6" cy="18" r="2.8"/><circle cx="18" cy="18" r="2.8"/><path d="M8 16 19 3M16 16 5 3"/>',
    bath: '<path d="M3 12h18v1.5A5.5 5.5 0 0 1 15.5 19h-7A5.5 5.5 0 0 1 3 13.5z"/><path d="M6 12V6.5a2.5 2.5 0 0 1 5 0"/><path d="m7 19-1 2M17 19l1 2"/><circle cx="15" cy="7" r="1.6"/><circle cx="18.5" cy="9.5" r="1"/>',
    brush: '<rect x="3" y="4" width="18" height="7" rx="3.5"/><path d="M6.5 11v3M10 11v3M14 11v3M17.5 11v3M12 14v6"/>',
    dog: '<path d="M7 5 3.5 4 3 9.5l3 1.5M17 5l3.5-1 .5 5.5-3 1.5"/><path d="M7 5c1.4-1 3-1.5 5-1.5s3.6.5 5 1.5c1 2.2 1.4 5 1 8-.6 4.2-3 7-6 7s-5.4-2.8-6-7c-.4-3 0-5.8 1-8z"/><path d="M10.8 15h2.4L12 16.4z"/><circle cx="9.5" cy="11" r=".4"/><circle cx="14.5" cy="11" r=".4"/>',
    cat: '<path d="M5 19.5c-1.2-3-1.2-6 0-8.5V4l4 3h6l4-3v7c1.2 2.5 1.2 5.5 0 8.5z"/><path d="M10.8 14.5h2.4L12 16z"/><circle cx="9.5" cy="11.5" r=".4"/><circle cx="14.5" cy="11.5" r=".4"/>',
    bag: '<path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    cart: '<path d="M3 4h2.2l2.4 11h10.2L20 8H6.4"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    phone: '<path d="M5 4h3.5l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5L15 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    chat: '<path d="M4 5h16v11H10l-6 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    car: '<path d="M3 16.5V12l2-5h14l2 5v4.5z"/><path d="M3 12h18"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    silk: '<path d="M1 9c4-4.5 7 4.5 11 0s7 4.5 11 0M1 15c4-4.5 7 4.5 11 0s7 4.5 11 0"/>'
  };
  var s = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">';
  for (var k in I) s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + I[k] + '</symbol>';
  document.body.insertAdjacentHTML('afterbegin', s + '</svg>');
})();
