/* KHỚP Automation — prototype interactions. The form sends nothing anywhere. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = document.documentElement.lang === 'en';
  var T = function (vi, en) { return EN ? en : vi; };

  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* Mobile menu */
  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Hero light sweep — pausable (WCAG 2.2.2) */
  var pb = $('[data-pause]'), hero = $('[data-hero]');
  if (pb) pb.addEventListener('click', function () {
    var p = !hero.classList.contains('is-paused'); hero.classList.toggle('is-paused', p);
    pb.setAttribute('aria-pressed', String(p)); pb.textContent = p ? T('Chạy hiệu ứng', 'Play effect') : T('Tạm dừng hiệu ứng', 'Pause effect');
  });

  /* Project filter */
  var grid = $('[data-projects]');
  if (grid) {
    var btns = $$('[data-filter]'), status = $('[data-filter-status]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.filter, n = 0;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('.proj', grid).forEach(function (c) { var ok = f === 'all' || c.dataset.sol === f; c.hidden = !ok; if (ok) n++; });
        status.textContent = T(n + ' dự án', n + ' projects');
      });
    });
  }

  /* Project request form */
  var form = $('[data-form]');
  if (form) {
    var sol = new URLSearchParams(location.search).get('giai-phap');
    if (sol && $('#f-sol option[value="' + sol + '"]')) $('#f-sol').value = sol;
    var rules = [
      ['#f-name', function (v) { return v.length >= 2; }, T('Nhập họ tên.', 'Enter your name.'), '#e-name'],
      ['#f-co', function (v) { return v.length >= 2; }, T('Nhập tên công ty hoặc nhà máy.', 'Enter the company or plant name.'), '#e-co'],
      ['#f-phone', function (v) { return v.replace(/\D/g, '').length >= 9; }, T('Số điện thoại cần ít nhất 9 chữ số.', 'Phone number needs at least 9 digits.'), '#e-phone'],
      ['#f-mail', function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, T('Email chưa đúng định dạng.', 'Email format is not valid.'), '#e-mail'],
      ['#f-desc', function (v) { return v.length >= 20; }, T('Mô tả ít nhất 20 ký tự: sản phẩm, nhịp, sản lượng.', 'Describe in at least 20 characters: part, cycle, output.'), '#e-desc']
    ];
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      rules.forEach(function (r) {
        var el = $(r[0]), ok = r[1](el.value.trim());
        el.setAttribute('aria-invalid', String(!ok)); $(r[3]).textContent = ok ? '' : r[2];
        if (!ok && !first) first = el;
      });
      var st = $('[data-status]');
      if (first) { st.hidden = true; first.focus(); return; }
      var files = $('#f-file').files.length;
      st.innerHTML = '<p><b>' + T('Bản mẫu — yêu cầu chưa được gửi đi.', 'Prototype — the request was not sent.') + '</b></p><p>' +
        T('Dữ liệu hợp lệ. Khi vận hành thật, biểu mẫu này cần nối với email hoặc CRM của doanh nghiệp. ', 'Data is valid. A live site must connect this form to the company email or CRM. ') +
        (files ? T(files + ' tệp đã chọn nhưng không được tải lên.', files + ' file(s) selected but not uploaded.') : '') + '</p>';
      st.hidden = false; st.focus();
    });
  }
})();
