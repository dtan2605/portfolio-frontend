/* VỮNG Steel — prototype interactions. Nothing is sent anywhere. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  var mt = $('.menu-toggle'), mn = $('#mobile-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); mn.classList.toggle('is-open', o); if (o) $('a', mn).focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mn.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Count-up once for Vietnamese-formatted integers (12.345) */
  function countUp(el) {
    var txt = el.textContent, target = parseInt(txt.replace(/\./g, ''), 10); if (!target) return;
    var t0 = null, step = function (ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1000);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); if (p < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  }
  if (!reduce) $$('[data-count]').forEach(countUp);

  /* Reveal (visible without JS) */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });

  /* Project filter (?loai=xuong|kho|nong) */
  var list = $('[data-plist]');
  if (list) {
    var apply = function (v) {
      var n = 0;
      $$('.pcard', list).forEach(function (c) { var ok = v === 'all' || c.dataset.type === v; c.hidden = !ok; if (ok) { n++; c.classList.add('is-in'); } });
      $('[data-count-label]').textContent = n + ' dự án'; $('[data-empty]').hidden = n > 0;
      history.replaceState(null, '', v === 'all' ? location.pathname : '?loai=' + v);
    };
    $$('input[name="loai"]').forEach(function (r) { r.addEventListener('change', function () { apply(r.value); }); });
    var q = new URLSearchParams(location.search).get('loai'), r0 = q && $('input[name="loai"][value="' + q + '"]');
    if (r0) { r0.checked = true; apply(q); }
  }

  /* Consultation form: validation + honest status */
  var f = $('[data-consult]');
  if (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var first = null;
      $$('.err', f).forEach(function (m) { m.classList.remove('on'); m.textContent = ''; });
      $$('[aria-invalid]', f).forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
      $$('input, select, textarea', f).forEach(function (el) {
        if (!el.willValidate || el.checkValidity()) return;
        el.setAttribute('aria-invalid', 'true');
        var m = document.getElementById(el.id + '-err'); if (m) { m.textContent = el.dataset.error || el.validationMessage; m.classList.add('on'); el.setAttribute('aria-describedby', m.id); }
        first = first || el;
      });
      var st = $('[data-status]', f);
      if (first) { st.hidden = true; first.focus(); return; }
      st.innerHTML = '<h3>Bản mẫu: yêu cầu chưa được gửi</h3><p></p>';
      $('p', st).textContent = 'Website chưa kết nối máy chủ nên chưa ai nhận được yêu cầu ' + $('#c-type').value.toLowerCase() + ' ' + $('#c-area').value + ' m² tại ' + $('#c-prov').value + '. Vui lòng gọi hoặc nhắn Zalo để được tư vấn thật.';
      st.hidden = false; st.focus();
    });
  }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
