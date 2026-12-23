/* Thợ — demo interactions. Nothing is sent. Motion: none (Q09 "Tối thiểu"). */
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

  var params = new URLSearchParams(location.search);

  /* Schedule filters */
  var filt = $('[data-filters]');
  if (filt) {
    var rows = $$('[data-rows] tr');
    var n0 = params.get('nghe'); if (n0 && $('option[value="' + n0 + '"]', filt.elements.nghe)) filt.elements.nghe.value = n0;
    var apply = function () {
      var ng = filt.elements.nghe.value, ca = filt.elements.ca.value, ktx = filt.elements.ktx.value, n = 0;
      rows.forEach(function (r) {
        var ok = (!ng || r.dataset.trade === ng) && (!ca || r.dataset.slot === ca) && (!ktx || r.dataset.dorm === '1');
        r.hidden = !ok; if (ok) n++;
      });
      $('[data-count]').textContent = n + ' lớp phù hợp';
      $('[data-empty]').hidden = n > 0;
    };
    filt.addEventListener('change', apply); filt.addEventListener('submit', function (e) { e.preventDefault(); }); apply();
  }

  /* Quick consultation form (hero) */
  var quick = $('[data-quick]');
  if (quick) {
    quick.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#qk-name'), phone = $('#qk-phone'), bad = [];
      var mark = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; if (msg) bad.push(el); };
      mark(name, '#qe-name', name.value.trim().length < 2 ? 'Nhập họ tên.' : '');
      mark(phone, '#qe-phone', phone.value.replace(/\D/g, '').length < 9 ? 'Số điện thoại cần ít nhất 9 chữ số.' : '');
      var st = $('[data-quick-status]');
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      st.innerHTML = '<p><b>Bản mẫu — chưa gửi đi.</b> Khi vận hành thật, cán bộ tuyển sinh sẽ gọi lại số ' + phone.value.trim() + '.</p>';
      st.hidden = false; st.focus();
    });
  }

  /* Registration */
  var form = $('[data-register]');
  if (!form) return;
  var lop = params.get('lop'), nghe = params.get('nghe');
  if (lop && $('#r-lop option[value="' + lop + '"]')) $('#r-lop').value = lop;
  var CLASS_TRADE = { H: 'nghe-han', C: 'nghe-cnc', D: 'nghe-co-dien-tu', T: 'nghe-han' };
  var syncTrade = function () { var v = $('#r-lop').value; if (v) $('#r-nghe').value = CLASS_TRADE[v.charAt(0)]; };
  if (nghe && $('#r-nghe option[value="' + nghe + '"]')) $('#r-nghe').value = nghe;
  syncTrade(); $('#r-lop').addEventListener('change', syncTrade);

  var EXTRA = {
    thcs: 'Thêm: bằng tốt nghiệp THCS — để xét miễn học phí hệ trung cấp theo quy định hiện hành.',
    tctn: 'Thêm: quyết định hưởng trợ cấp thất nghiệp — trường hướng dẫn thủ tục hỗ trợ học nghề.',
    'bo-doi': 'Thêm: thẻ học nghề / quyết định xuất ngũ — trường kiểm tra điều kiện sử dụng.',
    'cong-nhan': 'Thêm: xác nhận của công ty nếu học để thi nâng bậc (không bắt buộc).'
  };
  var who = $('#r-who'), extra = $('[data-extra-docs]');
  who.addEventListener('change', function () { extra.textContent = EXTRA[who.value] || ''; });

  var setErr = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; return !msg; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [], name = $('#r-name'), phone = $('#r-phone'), year = $('#r-year'), tr = $('#r-nghe');
    var y = parseInt(year.value, 10), age = new Date().getFullYear() - y;
    if (!setErr(name, '#e-name', name.value.trim().length < 2 ? 'Nhập họ tên.' : '')) bad.push(name);
    if (!setErr(phone, '#e-phone', phone.value.replace(/\D/g, '').length < 9 ? 'Số điện thoại cần ít nhất 9 chữ số.' : '')) bad.push(phone);
    if (!setErr(year, '#e-year', !y || y < 1950 ? 'Nhập năm sinh 4 chữ số.' : age < 15 ? 'Học viên cần từ 15 tuổi trở lên.' : '')) bad.push(year);
    if (!setErr(tr, '#e-nghe', tr.value ? '' : 'Chọn nghề muốn học.')) bad.push(tr);
    if (!setErr(who, '#e-who', who.value ? '' : 'Chọn đối tượng để trường hướng dẫn hồ sơ.')) bad.push(who);
    var st = $('[data-status]');
    if (bad.length) { st.hidden = true; bad[0].focus(); return; }
    st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b></p><p>Nghề: ' + tr.options[tr.selectedIndex].text + (form.elements.ktx.checked ? ' · cần ký túc xá' : '') +
      '. Khi vận hành thật, biểu mẫu cần nối với Zalo OA hoặc phần mềm tuyển sinh, kèm điều khoản xử lý dữ liệu cá nhân.</p>';
    st.hidden = false; st.focus();
  });
})();
