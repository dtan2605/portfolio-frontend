/* TRỤC Precision — prototype interactions (VI/EN). Nothing is uploaded or sent. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = document.documentElement.lang === 'en';
  var T = function (vi, en) { return EN ? en : vi; };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  var mt = $('.menu-toggle'), mn = $('#mobile-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); mn.classList.toggle('is-open', o); if (o) $('a', mn).focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mn.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Count-up once: keeps the original formatting (thousands/decimal separators, ± sign) */
  function countUp(el) {
    var txt = el.textContent, m = txt.match(/^([±]?)([\d.,]+)$/); if (!m) return;
    var sep = EN ? ',' : '.', dec = EN ? '.' : ',';
    var raw = m[2], isTol = m[1] === '±' || /^0[.,]/.test(raw); if (isTol) return; // tolerances stay exact
    var decimals = (raw.split(dec)[1] || '').length;
    var target = parseFloat(raw.split(sep).join('').replace(dec, '.'));
    var fmt = function (v) { var s = v.toFixed(decimals).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep); return m[1] + s.join(dec); };
    var t0 = null, dur = 900;
    var step = function (ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur); el.textContent = fmt(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  }

  /* Reveal (content visible without JS) */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('is-in'); $$('[data-count]', e.target).forEach(countUp); io.unobserve(e.target); }); }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });

  /* RFQ form: file type/size checks, validation, honest status */
  var f = $('[data-rfq]');
  if (f) {
    var files = $('#r-files'), list = $('[data-files]'), OK = /\.(pdf|dwg|dxf|step|stp|igs|iges|x_t)$/i, MAX = (+files.dataset.maxMb || 20) * 1048576;
    var d = $('#r-date'); if (d) d.min = new Date().toISOString().slice(0, 10);
    files.addEventListener('change', function () {
      list.innerHTML = ''; var bad = '';
      Array.prototype.forEach.call(files.files, function (x) {
        var li = document.createElement('li'); li.textContent = x.name + ' — ' + (x.size / 1048576).toFixed(1) + ' MB';
        if (!OK.test(x.name)) bad = T('Định dạng chưa hỗ trợ: ', 'Unsupported format: ') + x.name;
        else if (x.size > MAX) bad = T('Tệp lớn hơn 20 MB: ', 'File larger than 20 MB: ') + x.name;
        list.appendChild(li);
      });
      files.setCustomValidity(bad); files.dataset.error = bad || T('Thêm ít nhất một tệp bản vẽ hợp lệ.', 'Add at least one valid drawing file.');
    });
    f.noValidate = true;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var first = null;
      $$('.err', f).forEach(function (m) { m.classList.remove('on'); m.textContent = ''; });
      $$('[aria-invalid]', f).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      $$('input, select, textarea', f).forEach(function (el) {
        if (!el.willValidate || el.checkValidity()) return;
        el.setAttribute('aria-invalid', 'true');
        var m = document.getElementById(el.id + '-err'); if (m) { m.textContent = el.dataset.error || el.validationMessage; m.classList.add('on'); el.setAttribute('aria-describedby', m.id); }
        first = first || el;
      });
      var st = $('[data-status]', f);
      if (first) { st.hidden = true; first.focus(); return; }
      st.innerHTML = '<h3></h3><p></p>';
      $('h3', st).textContent = T('Bản mẫu: yêu cầu chưa được gửi', 'Prototype: request not sent');
      $('p', st).textContent = T('Website chưa kết nối máy chủ, nên ' + files.files.length + ' tệp bản vẽ chưa được tải lên và chưa ai nhận được yêu cầu. Vui lòng gửi email kèm bản vẽ tới rfq@truc-precision.example.',
        'The website is not connected to a server, so your ' + files.files.length + ' drawing file(s) were not uploaded and nobody received this request. Please email the drawings to rfq@truc-precision.example.');
      st.hidden = false; st.focus();
    });
  }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
