/* Bậc IELTS — demo interactions. Nothing is sent. Motion: none beyond state changes (Q09 "Tối thiểu"). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Band planner: course steps needed from current band to target */
  var COURSE = {
    'nen-tang': { name: 'Nền tảng', exit: 4.5, weeks: 12, fee: 6900000 },
    'ielts-5-5': { name: 'IELTS 5.5', exit: 5.5, weeks: 12, fee: 8400000 },
    'ielts-6-5': { name: 'IELTS 6.5', exit: 6.5, weeks: 14, fee: 10900000 },
    'ielts-7-plus': { name: 'IELTS 7.0+', exit: 7.0, weeks: 10, fee: 12500000 }
  };
  var plan = function (cur, tgt) {
    var steps = [];
    if (cur < 4.0) { steps.push('nen-tang'); cur = 4.5; }
    if (cur < 5.5) { steps.push('ielts-5-5'); cur = 5.5; }
    if (tgt >= 6.5 && cur < 6.5) { steps.push('ielts-6-5'); cur = 6.5; }
    if (tgt >= 7.0 && cur < 7.0) { steps.push('ielts-7-plus'); }
    return steps;
  };
  var vnd = function (n) { return n.toLocaleString('vi-VN') + ' đ'; };
  $$('[data-planner]').forEach(function (form) {
    var out = $('[data-plan]', form), stairs = form.parentNode.querySelector('[data-stairs]');
    var update = function () {
      var cur = parseFloat(form.elements.cur.value), tgt = parseFloat(form.elements.tgt.value), steps = plan(cur, tgt);
      $$('li', stairs).forEach(function (li) { li.classList.toggle('in-path', steps.indexOf(li.dataset.course) > -1); });
      if (!steps.length) { out.innerHTML = 'Bạn đã đạt mục tiêu này — cân nhắc <b>Luyện đề cấp tốc</b> hoặc <b>1 kèm 1</b> trước ngày thi.'; return; }
      var w = 0, f = 0; steps.forEach(function (s) { w += COURSE[s].weeks; f += COURSE[s].fee; });
      var base = location.pathname.indexOf('/pages/') > -1 ? '' : 'pages/';
      out.innerHTML = 'Cần học <b>' + steps.length + ' bậc</b>: ' + steps.map(function (s) { return COURSE[s].name; }).join(' → ') +
        '. Khoảng <b>' + w + ' tuần</b>, học phí mẫu <b>' + vnd(f) + '</b>. <a href="' + base + 'lich-khai-giang.html?khoa=' + steps[0] + '">Xem lớp ' + COURSE[steps[0]].name + '</a>' +
        '<br><span class="muted">Ước tính khi học đều 3 buổi/tuần; kết quả phụ thuộc chuyên cần và bài kiểm tra đầu vào.</span>';
    };
    form.addEventListener('change', update); form.addEventListener('submit', function (e) { e.preventDefault(); }); update();
  });

  var params = new URLSearchParams(location.search);

  /* Schedule filters */
  var filt = $('[data-filters]');
  if (filt) {
    var rows = $$('[data-rows] tr');
    ['khoa', 'gio', 'coso'].forEach(function (k) { var v = params.get(k), s = filt.elements[k]; if (v && $('option[value="' + v + '"]', s)) s.value = v; });
    var apply = function () {
      var k = filt.elements.khoa.value, g = filt.elements.gio.value, c = filt.elements.coso.value, cho = +filt.elements.cho.value || 0, n = 0;
      rows.forEach(function (r) {
        var seats = parseInt($('.seats', r).textContent.replace(/\D/g, ''), 10);
        var ok = (!k || r.dataset.course === k) && (!g || r.dataset.slot === g) && (!c || r.dataset.branch === c) && seats >= cho;
        r.hidden = !ok; if (ok) n++;
      });
      $('[data-count]').textContent = n + ' lớp phù hợp';
      $('[data-empty]').hidden = n > 0;
    };
    filt.addEventListener('change', apply); filt.addEventListener('submit', function (e) { e.preventDefault(); }); apply();
  }

  /* Registration */
  var form = $('[data-register]');
  if (form) {
    var lop = params.get('lop'); if (lop && $('#r-lop option[value="' + lop + '"]')) $('#r-lop').value = lop;
    var who = $('#r-who'), parent = $('[data-parent]');
    var syncParent = function () { parent.hidden = who.value !== 'thpt'; };
    who.addEventListener('change', syncParent); syncParent();
    var setErr = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; return !msg; };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [], name = $('#r-name'), phone = $('#r-phone'), mail = $('#r-mail');
      if (!setErr(name, '#e-name', name.value.trim().length < 2 ? 'Nhập họ tên.' : '')) bad.push(name);
      if (!setErr(phone, '#e-phone', phone.value.replace(/\D/g, '').length < 9 ? 'Số điện thoại cần ít nhất 9 chữ số.' : '')) bad.push(phone);
      if (!setErr(mail, '#e-mail', !mail.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()) ? '' : 'Email chưa đúng định dạng.')) bad.push(mail);
      if (!setErr(who, '#e-who', who.value ? '' : 'Chọn bạn là học sinh, sinh viên hay người đi làm.')) bad.push(who);
      var st = $('[data-status]');
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      var sel = $('#r-lop'), cls = sel.value ? sel.options[sel.selectedIndex].text.split(' · ').slice(0, 2).join(' · ') : 'chưa chọn lớp — trung tâm sẽ tư vấn';
      st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b></p><p>Lớp: ' + cls + '. Khi vận hành thật, biểu mẫu cần nối với Zalo OA, email hoặc phần mềm quản lý học viên, kèm điều khoản xử lý dữ liệu cá nhân.</p>';
      st.hidden = false; st.focus();
    });
  }
})();
