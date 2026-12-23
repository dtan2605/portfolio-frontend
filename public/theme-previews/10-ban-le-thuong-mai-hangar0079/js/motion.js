/* HANGAR 0079 — home motion. Spec: design/motion-spec.md (MOT-H1/H2/H3/H6)
   GSAP + ScrollTrigger, native scroll, one short pin. Page is complete without this file. */
(function () {
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mm = gsap.matchMedia();
  var fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 600); })]) : Promise.resolve();

  // MOT-H1 — hero unit name words + photo settle (all viewports)
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var title = $('.hero__unit [data-split]'), words = [];
    if (title) {
      title.textContent.trim().split(/\s+/).forEach(function (t, i) {
        if (i) title.appendChild(document.createTextNode(' '));
        var s = document.createElement('span'); s.className = 'w'; s.textContent = t; words.push(s);
      });
      title.textContent = '';
      words.forEach(function (w, i) { if (i) title.appendChild(document.createTextNode(' ')); title.appendChild(w); });
    }
    fonts.then(function () {
      gsap.from(words, { y: 40, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power4.out' });
      gsap.from('.hero__photo img', { scale: 1.08, duration: 1.6, ease: 'power2.out' });
    });
    // MOT-H6 — image reveal on entry (outside the pinned hall)
    $$('[data-reveal]').forEach(function (el) {
      gsap.from(el, { clipPath: 'inset(12% 0% 12% 0%)', scale: 1.06, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
  });

  // Desktop-only scroll scenes
  mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', function () {
    var cleanups = [];

    // MOT-H2 — inspection loupe magnifying the real photo
    var inspect = $('.inspect'), photo = inspect && $('.inspect__photo', inspect), loupe = photo && $('.loupe', photo);
    if (loupe) {
      inspect.classList.add('is-live');
      loupe.hidden = false;
      var lens = $('.loupe__lens', loupe), label = $('.loupe__label', loupe);
      var spots = $$('.spot', photo), cards = $$('.spots li', inspect);
      var img = $('img', photo), Z = parseFloat(photo.dataset.zoom) || 2.4;
      lens.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
      var L, W, H, pts, current = -1;
      var measure = function () {
        L = loupe.offsetWidth; W = photo.clientWidth; H = photo.clientHeight;
        lens.style.backgroundSize = (W * Z) + 'px ' + (H * Z) + 'px';
        pts = spots.map(function (s) { return { x: parseFloat(s.dataset.x) / 100 * W - L / 2, y: parseFloat(s.dataset.y) / 100 * H - L / 2 }; });
      };
      var paint = function () {
        var x = gsap.getProperty(loupe, 'x'), y = gsap.getProperty(loupe, 'y'), s = gsap.getProperty(loupe, 'scale');
        var cx = x + L / 2, cy = y + L / 2;
        lens.style.backgroundPosition = (L / 2 - cx * Z) + 'px ' + (L / 2 - cy * Z) + 'px';
        gsap.set(label, { scale: 1 / s });
        var best = 0;
        pts.forEach(function (p, i) { if (Math.hypot(p.x - x, p.y - y) < Math.hypot(pts[best].x - x, pts[best].y - y)) best = i; });
        if (best !== current) {
          current = best;
          label.textContent = spots[best].dataset.label;
          cards.forEach(function (c, i) { c.classList.toggle('is-active', i === best); });
        }
      };
      measure();
      gsap.set(loupe, { x: pts[0].x, y: pts[0].y, scale: 1, transformOrigin: '50% 50%' });
      var tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
      tl.to({}, { duration: 0.6 });
      for (var i = 1; i < pts.length; i++) {
        (function (a, b) {
          tl.to(loupe, { x: function () { return (pts[a].x + pts[b].x) / 2; }, y: function () { return (pts[a].y + pts[b].y) / 2; }, scale: 0.78, duration: 0.5, ease: 'power2.in' })
            .to(loupe, { x: function () { return pts[b].x; }, y: function () { return pts[b].y; }, scale: 1, duration: 0.5, ease: 'power2.out' })
            .to({}, { duration: 0.6 });
        })(i - 1, i);
      }
      var st = ScrollTrigger.create({ trigger: inspect, start: 'top top', end: 'bottom bottom', scrub: true, animation: tl, onUpdate: paint, onRefresh: function () { measure(); tl.invalidate(); paint(); } });
      paint();
      cleanups.push(function () { st.kill(); tl.kill(); loupe.hidden = true; inspect.classList.remove('is-live'); gsap.set(loupe, { clearProps: 'all' }); cards.forEach(function (c) { c.classList.remove('is-active'); }); });
    }

    // MOT-H3 — pinned horizontal series hall
    var hall = $('.hall'), track = hall && $('.hall__track', hall);
    if (track) {
      hall.classList.add('is-pinned');
      var dist = function () { return Math.max(0, track.scrollWidth - document.documentElement.clientWidth); };
      var tw = gsap.to(track, { x: function () { return -dist(); }, ease: 'none' });
      var pin = ScrollTrigger.create({ trigger: hall, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, animation: tw, invalidateOnRefresh: true, anticipatePin: 1 });
      // keyboard: scroll so the focused frame is inside the viewport of the pinned track
      var onFocus = function (e) {
        var unit = e.target.closest('.unit');
        if (!unit) return;
        // the browser scrolls the overflow:hidden .hall sideways to reveal focus; undo it so only
        // the scroll-driven translate positions the track, then scroll the page to that frame
        hall.scrollLeft = 0;
        requestAnimationFrame(function () { hall.scrollLeft = 0; });
        window.scrollTo(0, pin.start + Math.min(dist(), Math.max(0, unit.offsetLeft - 48)));
      };
      track.addEventListener('focusin', onFocus);
      cleanups.push(function () { track.removeEventListener('focusin', onFocus); pin.kill(); tw.kill(); gsap.set(track, { clearProps: 'all' }); hall.classList.remove('is-pinned'); });
    }
    ScrollTrigger.refresh();
    return function () { cleanups.forEach(function (f) { f(); }); };
  });
})();
