/* TINH Machining — prototype interactions. Nothing is uploaded or sent. No scroll-triggered reveals (M13). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = document.documentElement.lang === 'en';
  var T = function (vi, en) { return EN ? en : vi; };

  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  var form = $('[data-form]');
  if (!form) return;
  var q = new URLSearchParams(location.search);
  [['dich-vu', '#f-svc'], ['nganh', '#f-ind']].forEach(function (p) { var v = q.get(p[0]); if (v && $(p[1] + ' option[value="' + v + '"]')) $(p[1]).value = v; });

  /* Incoterms only matter for export */
  var ctry = $('[data-country]'), inco = $('[data-incoterm]');
  var syncInco = function () { inco.hidden = ctry.value === 'VN'; };
  ctry.addEventListener('change', syncInco); syncInco();

  /* Show chosen files */
  var fileIn = $('#f-file'), list = $('[data-filelist]');
  fileIn.addEventListener('change', function () {
    list.innerHTML = '';
    Array.prototype.forEach.call(fileIn.files, function (f) { var li = document.createElement('li'); li.textContent = f.name + ' (' + Math.max(1, Math.round(f.size / 1024)) + ' KB)'; list.appendChild(li); });
  });

  var setErr = function (el, errId, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(errId).textContent = msg || ''; return !msg; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    var name = $('#f-name'), mail = $('#f-mail'), qty = $('#f-qty'), desc = $('#f-desc');
    if (!setErr(name, '#e-name', name.value.trim().length < 2 ? T('Nhập họ tên.', 'Enter your name.') : '')) bad.push(name);
    if (!setErr(mail, '#e-mail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()) ? '' : T('Nhập email hợp lệ để nhận báo giá.', 'Enter a valid email to receive the quote.'))) bad.push(mail);
    if (!setErr(qty, '#e-qty', /\d/.test(qty.value) ? '' : T('Nhập số lượng, ví dụ 10 hoặc 10 / 500.', 'Enter a quantity, e.g. 10 or 10 / 500.'))) bad.push(qty);
    var hasInput = fileIn.files.length > 0 || desc.value.trim().length >= 15;
    if (!setErr(fileIn, '#e-file', hasInput ? '' : T('Đính kèm ít nhất một file bản vẽ hoặc viết mô tả (từ 15 ký tự).', 'Attach at least one drawing or write a description (15+ characters).'))) bad.unshift(fileIn);
    var st = $('[data-status]');
    if (bad.length) { st.hidden = true; bad[0].focus(); return; }
    var n = fileIn.files.length;
    st.innerHTML = '<p><b>' + T('Bản mẫu — yêu cầu chưa được gửi đi.', 'Prototype — the request was not sent.') + '</b></p><p>' +
      T('Dữ liệu hợp lệ. Khi vận hành thật, biểu mẫu cần nối với email/CRM và kho lưu file bảo mật. ', 'Data is valid. A live site must connect this form to email/CRM and secure file storage. ') +
      (n ? T(n + ' file đã chọn nhưng không được tải lên.', n + ' file(s) selected but not uploaded.') : '') + '</p>';
    st.hidden = false; st.focus();
  });
})();
