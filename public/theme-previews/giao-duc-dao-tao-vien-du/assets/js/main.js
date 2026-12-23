/* Viễn Du — demo interactions, bilingual. Nothing is sent. Motion: moderate reveal (Q09), respects prefers-reduced-motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = document.documentElement.lang === 'en';
  var T = EN ? {
    name: 'Please enter your name.', phone: 'Phone needs at least 9 digits.', email: 'Check the email format.', date: 'Choose a date.', past: 'Choose a date from tomorrow.',
    sunday: 'The office is closed on Sundays — pick another day or choose online.', slot: 'Choose a time.', consent: 'Please agree to the data notice.',
    quick: function (p) { return '<p><b>Sample — not sent.</b> In production an adviser would call ' + p + ' during office hours.</p>'; },
    pick: 'Pick a date and time to see your appointment.', office: 'at the District 3 office', online: 'online', checked: function (a, b) { return a + ' / ' + b + ' documents ready'; },
    sent: '<p><b>Sample — your request was not sent.</b></p><p>In production this form would connect to a CRM or Zalo OA, with consent stored under personal-data rules.</p>'
  } : {
    name: 'Nhập họ tên.', phone: 'Số điện thoại cần ít nhất 9 chữ số.', email: 'Kiểm tra lại định dạng email.', date: 'Chọn ngày tư vấn.', past: 'Chọn ngày từ ngày mai trở đi.',
    sunday: 'Văn phòng nghỉ Chủ nhật — chọn ngày khác hoặc hình thức trực tuyến.', slot: 'Chọn giờ tư vấn.', consent: 'Vui lòng đồng ý với thông báo xử lý dữ liệu.',
    quick: function (p) { return '<p><b>Bản mẫu — chưa gửi đi.</b> Khi vận hành thật, tư vấn viên sẽ gọi lại số ' + p + ' trong giờ làm việc.</p>'; },
    pick: 'Chọn ngày và giờ để xem lịch hẹn.', office: 'tại văn phòng Quận 3', online: 'trực tuyến', checked: function (a, b) { return 'Đã có ' + a + ' / ' + b + ' giấy tờ'; },
    sent: '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b></p><p>Khi vận hành thật, form cần nối với CRM hoặc Zalo OA và lưu xác nhận đồng ý theo quy định bảo vệ dữ liệu cá nhân.</p>'
  };
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  var phoneOk = function (v) { return v.replace(/\D/g, '').length >= 9; };
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* Menu */
  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Reveal on scroll */
  var rv = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* Boarding pass quick form */
  var quick = $('[data-quick]');
  if (quick) {
    var dest = $('[data-dest]'), code = $('[data-code]');
    dest.addEventListener('change', function () { code.textContent = dest.value || '···'; });
    quick.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('#qk-name'), p = $('#qk-phone'), bad = [];
      var mark = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; if (msg) bad.push(el); };
      mark(n, '#qe-name', n.value.trim().length < 2 ? T.name : '');
      mark(p, '#qe-phone', phoneOk(p.value) ? '' : T.phone);
      var st = $('[data-quick-status]');
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      st.innerHTML = T.quick(esc(p.value.trim())); st.hidden = false; st.focus();
    });
  }

  /* Cost estimator (million VND) */
  $$('[data-est]').forEach(function (box) {
    var D = JSON.parse($('[data-est-data]', box).textContent), f = $('form', box);
    var fmt = function (n) {
      if (EN) return n >= 1000 ? 'VND ' + (n / 1000).toFixed(2).replace(/\.?0+$/, '') + 'bn' : 'VND ' + n + 'm';
      return n >= 1000 ? (n / 1000).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' tỷ đ' : n + ' triệu đ';
    };
    var fill = function () {
      var c = D[f.elements.c.value];
      f.elements.l.innerHTML = c.levels.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('');
      f.elements.y.value = String(c.levels[0][4]);
    };
    var calc = function () {
      var c = D[f.elements.c.value], l = c.levels.filter(function (x) { return x[0] === f.elements.l.value; })[0], y = +f.elements.y.value;
      var lo = (l[2] + c.living[0]) * y + c.oneoff[0], hi = (l[3] + c.living[1]) * y + c.oneoff[1];
      $('[data-year-out]', box).textContent = fmt(l[2] + c.living[0]) + ' – ' + fmt(l[3] + c.living[1]);
      $('[data-total-out]', box).textContent = fmt(lo) + ' – ' + fmt(hi);
      var tu = (l[2] + l[3]) / 2 * y, li = (c.living[0] + c.living[1]) / 2 * y, on = (c.oneoff[0] + c.oneoff[1]) / 2, s = tu + li + on;
      var b = $$('[data-bar] span', box); [tu, li, on].forEach(function (v, i) { b[i].style.flexBasis = (v / s * 100).toFixed(1) + '%'; });
    };
    var q = new URLSearchParams(location.search).get('nuoc'); if (q && D[q]) f.elements.c.value = q;
    f.elements.c.addEventListener('change', function () { fill(); calc(); });
    f.elements.l.addEventListener('change', function () { var c = D[f.elements.c.value]; f.elements.y.value = String(c.levels.filter(function (x) { return x[0] === f.elements.l.value; })[0][4]); calc(); });
    f.elements.y.addEventListener('change', calc);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    fill(); calc();
  });

  /* Document checklist */
  $$('[data-checklist]').forEach(function (fs) {
    var boxes = $$('input', fs), out = $('[data-check-count]', fs);
    var upd = function () { out.textContent = T.checked(boxes.filter(function (b) { return b.checked; }).length, boxes.length); };
    fs.addEventListener('change', upd); upd();
  });

  /* Booking form */
  var book = $('[data-book]');
  if (!book) return;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var tm = new Date(); tm.setDate(tm.getDate() + 1);
  var minDate = tm.getFullYear() + '-' + pad(tm.getMonth() + 1) + '-' + pad(tm.getDate());
  var date = $('#b-date'), slot = $('#b-slot'), sum = $('[data-summary]');
  date.min = minDate;
  var pre = new URLSearchParams(location.search).get('nuoc');
  $$('input[name="nuoc"]', book).forEach(function (c) { if (c.value === pre) c.checked = true; });
  var fmtOn = function () { return book.elements.format.value === 'online'; };
  var dayOf = function (v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var summary = function () {
    if (!date.value || !slot.value) { sum.textContent = T.pick; return; }
    var d = dayOf(date.value);
    sum.textContent = d.toLocaleDateString(EN ? 'en-GB' : 'vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) + ' · ' + slot.value + ' · ' + (fmtOn() ? T.online : T.office);
  };
  book.addEventListener('change', summary); summary();
  book.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [], n = $('#b-name'), p = $('#b-phone'), em = $('#b-email'), cs = $('#b-consent');
    var mark = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; if (msg) bad.push(el); };
    mark(n, '#be-name', n.value.trim().length < 2 ? T.name : '');
    mark(p, '#be-phone', phoneOk(p.value) ? '' : T.phone);
    mark(em, '#be-email', !em.value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value) ? '' : T.email);
    var dm = !date.value ? T.date : date.value < minDate ? T.past : (!fmtOn() && dayOf(date.value).getDay() === 0) ? T.sunday : '';
    mark(date, '#be-date', dm);
    mark(slot, '#be-slot', slot.value ? '' : T.slot);
    mark(cs, '#be-consent', cs.checked ? '' : T.consent);
    var st = $('[data-status]');
    if (bad.length) { st.hidden = true; bad[0].focus(); return; }
    st.innerHTML = T.sent; st.hidden = false; st.focus();
  });
})();
