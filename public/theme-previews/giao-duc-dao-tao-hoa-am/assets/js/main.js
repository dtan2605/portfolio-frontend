/* Hoà Âm — demo interactions. Nothing is sent; no audio plays (Q14: no auto-playing music). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add('js');
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* Mobile menu */
  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Subject tabs (WAI-ARIA tabs; without JS every panel stays visible) */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    var show = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (n) { e.preventDefault(); show(tabs[(i + n + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); show(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); show(tabs[tabs.length - 1], true); }
      });
    });
    show(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
  });

  /* "Nghe thử" mock: visual playing state only, one at a time, stops after 8 s */
  var timer = null;
  var stopAll = function () {
    $$('[data-listen]').forEach(function (l) {
      l.classList.remove('playing'); var b = $('button', l); b.setAttribute('aria-pressed', 'false'); $('span', b).textContent = 'Nghe thử';
    });
    clearTimeout(timer);
  };
  $$('[data-listen]').forEach(function (l) {
    var b = $('button', l), note = document.getElementById(b.getAttribute('aria-describedby'));
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      stopAll();
      if (!on) { note.textContent = 'Đã dừng. Bản mẫu: chưa gắn file thu âm của giáo viên.'; return; }
      l.classList.add('playing'); b.setAttribute('aria-pressed', 'true'); $('span', b).textContent = 'Dừng';
      note.textContent = 'Đang mô phỏng phát — bản mẫu chưa có âm thanh. Gắn file MP3 của giáo viên khi có.';
      timer = setTimeout(function () { stopAll(); note.textContent = 'Bản mẫu: chưa gắn file thu âm của giáo viên.'; }, 8000);
    });
  });

  var params = new URLSearchParams(location.search);

  /* Timetable filters */
  var filt = $('[data-filters]');
  if (filt) {
    var rows = $$('[data-rows] tr'), map = { mon: 'subj', coso: 'branch', gio: 'slot', cap: 'level' };
    ['mon', 'coso', 'gio', 'cap'].forEach(function (k) { var v = params.get(k), s = filt.elements[k]; if (v && $('option[value="' + v + '"]', s)) s.value = v; });
    var apply = function () {
      var n = 0;
      rows.forEach(function (r) {
        var ok = Object.keys(map).every(function (k) { var v = filt.elements[k].value; return !v || r.dataset[map[k]] === v; });
        r.hidden = !ok; if (ok) n++;
      });
      $('[data-count]').textContent = n + ' lớp phù hợp';
      $('[data-empty]').hidden = n > 0;
    };
    filt.addEventListener('change', apply); filt.addEventListener('submit', function (e) { e.preventDefault(); }); apply();
  }

  /* Level self-check */
  var quiz = $('[data-quiz]'), level = '';
  if (quiz) {
    quiz.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = $('[data-quiz-result]'), names = ['q1', 'q2', 'q3', 'q4'], sum = 0, missing = 0;
      names.forEach(function (n) { var c = $('input[name="' + n + '"]:checked', quiz); if (c) sum += +c.value; else missing++; });
      if (missing) { out.textContent = 'Bạn còn ' + missing + ' câu chưa chọn.'; out.hidden = false; out.focus(); return; }
      level = sum <= 2 ? 'Cơ bản' : sum <= 5 ? 'Trung cấp' : 'Nâng cao';
      var tip = { 'Cơ bản': 'Bắt đầu từ cấp 1 — buổi thử tập trung vào tư thế và một đoạn bài bạn thích.', 'Trung cấp': 'Có thể vào thẳng cấp 2 — giáo viên sẽ nghe bạn chơi/hát để xác nhận.', 'Nâng cao': 'Hợp với cấp 3 hoặc lớp 1 kèm 1 theo mục tiêu biểu diễn, luyện thi.' }[level];
      out.innerHTML = '<b>Gợi ý: ' + level + '.</b> ' + tip + (form ? ' Đã ghi vào đăng ký học thử.' : '');
      out.hidden = false; out.focus();
      var hidden = $('#t-level'); if (hidden) hidden.value = level;
    });
  }

  /* Trial form */
  var form = $('[data-trial]');
  if (form) {
    var s = params.get('mon'); if (s && $('#t-subj option[value="' + s + '"]')) $('#t-subj').value = s;
    var lop = params.get('lop'); if (lop) $('#t-class').value = lop;
    var setErr = function (el, id, msg) { if (el) el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; return !msg; };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [], name = $('#t-name'), phone = $('#t-phone'), subj = $('#t-subj'), slots = $$('input[name="gio"]:checked', form);
      if (!setErr(name, '#e-name', name.value.trim().length < 2 ? 'Nhập họ tên.' : '')) bad.push(name);
      if (!setErr(phone, '#e-phone', phone.value.replace(/\D/g, '').length < 9 ? 'Số điện thoại cần ít nhất 9 chữ số.' : '')) bad.push(phone);
      if (!setErr(subj, '#e-subj', subj.value ? '' : 'Chọn môn muốn học thử.')) bad.push(subj);
      if (!setErr(null, '#e-slot', slots.length ? '' : 'Chọn ít nhất một khung giờ.')) bad.push($('input[name="gio"]', form));
      var st = $('[data-status]');
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      var br = $('input[name="coso"]:checked', form);
      st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b></p><p>Học thử ' + subj.options[subj.selectedIndex].text + ' tại ' + br.parentNode.textContent.trim() +
        (level ? ', trình độ gợi ý: ' + level : '') + '. Khi vận hành thật, biểu mẫu cần nối với Zalo OA, email hoặc phần mềm quản lý học viên.</p>';
      st.hidden = false; st.focus();
    });
  }
})();
