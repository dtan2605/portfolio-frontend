/* SƯƠNG atelier — prototype interactions. Saved looks live in localStorage; nothing is sent anywhere. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DATA = window.SUONG_DATA || { looks: [] };
  var BY = {}; DATA.looks.forEach(function (l) { BY[l.slug] = l; });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem('suong-saved') || '[]').filter(function (s) { return BY[s]; }); } catch (e) { return []; } },
    set: function (v) { try { localStorage.setItem('suong-saved', JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- Mobile menu (Esc closes, focus returns) ---------- */
  var toggle = $('.menu-toggle'), menu = $('#mobile-nav');
  if (toggle && menu) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open)); menu.classList.toggle('is-open', open);
      if (open) $('a', menu).focus();
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
  }

  /* ---------- Saved looks ---------- */
  function paintSaved() {
    var saved = store.get();
    $$('[data-save]').forEach(function (b) {
      var on = saved.indexOf(b.dataset.save) > -1, l = $('.lbl', b);
      b.setAttribute('aria-pressed', String(on));
      if (l) l.textContent = on ? 'Đã lưu' : (b.classList.contains('save--inline') ? 'Lưu mẫu' : 'Lưu');
    });
    $$('[data-saved-count]').forEach(function (c) { c.textContent = saved.length ? '(' + saved.length + ')' : ''; c.dataset.zero = String(!saved.length); });
    var list = $('[data-saved-list]');
    if (list) {
      $$('.look', list).forEach(function (a) { a.hidden = saved.indexOf(a.dataset.slug) < 0; });
      $('[data-saved-empty]').hidden = saved.length > 0;
      $('[data-saved-actions]').hidden = saved.length === 0;
      $('[data-book-saved]').href = 'dat-lich.html?looks=' + saved.join(',');
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-save]'); if (!b) return;
    e.preventDefault();
    var saved = store.get(), i = saved.indexOf(b.dataset.save), name = BY[b.dataset.save].name;
    if (i > -1) saved.splice(i, 1); else saved.push(b.dataset.save);
    store.set(saved); paintSaved();
    var note = $('[data-saved-note="' + b.dataset.save + '"]');
    if (note) note.textContent = i > -1 ? 'Đã bỏ ' + name + ' khỏi danh sách.' : 'Đã lưu ' + name + '. Xem trong “Đã lưu” ở đầu trang.';
  });
  paintSaved();

  /* ---------- Reveal on scroll (content visible without JS) ---------- */
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    // safety net for anchor jumps / fast scroll
    var sweep = function () { reveals.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in'); }); };
    addEventListener('load', sweep); addEventListener('hashchange', sweep);
  } else reveals.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- Collection filters (state mirrored in URL) ---------- */
  var grid = $('[data-looks]');
  if (grid) {
    var cards = $$('.look', grid), form = $('#filters'), sort = $('#sort'), chips = $('[data-chips]'), tbtn = $('.filters-toggle');
    var params = new URLSearchParams(location.search);
    ['sil', 'mat', 'way'].forEach(function (k) { (params.get(k) || '').split(',').forEach(function (v) { var c = v && $('input[name="' + k + '"][value="' + v + '"]', form); if (c) c.checked = true; }); });
    var apply = function () {
      var sel = {}; $$('input:checked', form).forEach(function (i) { (sel[i.name] = sel[i.name] || []).push(i.value); });
      var band = (sel.price || ['all'])[0], n = 0;
      cards.forEach(function (c) {
        var d = c.dataset, ok = true;
        if (sel.sil && sel.sil.indexOf(d.sil) < 0) ok = false;
        ['mat', 'way'].forEach(function (k) { if (sel[k] && !sel[k].some(function (v) { return d[k].split(' ').indexOf(v) > -1; })) ok = false; });
        if (band !== 'all') { var r = band.split('-'), p = +d.price; if (p < +r[0] || (r[1] && p > +r[1])) ok = false; }
        c.hidden = !ok; if (ok) n++;
      });
      var key = { no: function (c) { return +c.dataset.no; }, 'price-asc': function (c) { return +c.dataset.price; }, 'price-desc': function (c) { return -c.dataset.price; } }[sort.value];
      cards.slice().sort(function (a, b) { return key(a) - key(b); }).forEach(function (c) { grid.appendChild(c); });
      $('[data-count]').textContent = n + ' thiết kế';
      $('[data-empty]').hidden = n > 0;
      chips.innerHTML = '';
      var active = $$('input:checked', form).filter(function (i) { return i.value !== 'all'; });
      active.forEach(function (i) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = i.dataset.label + ' ';
        var x = document.createElement('span'); x.setAttribute('aria-hidden', 'true'); x.textContent = '×'; b.appendChild(x);
        b.setAttribute('aria-label', 'Bỏ lọc ' + i.dataset.label);
        b.addEventListener('click', function () { if (i.type === 'radio') $('input[name="price"][value="all"]', form).checked = true; else i.checked = false; apply(); });
        chips.appendChild(b);
      });
      if (tbtn) $('[data-n]', tbtn).textContent = active.length ? ' (' + active.length + ')' : '';
      var p = new URLSearchParams(); ['sil', 'mat', 'way'].forEach(function (k) { if (sel[k]) p.set(k, sel[k].join(',')); });
      history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
      cards.forEach(function (c) { var f = $('[data-reveal]', c); if (f) f.classList.add('is-in'); }); // re-ordered cards must not stay hidden
    };
    form.addEventListener('change', apply); sort.addEventListener('change', apply);
    $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { form.reset(); apply(); }); });
    if (tbtn) tbtn.addEventListener('click', function () { var o = tbtn.getAttribute('aria-expanded') !== 'true'; tbtn.setAttribute('aria-expanded', String(o)); form.hidden = !o; });
    if (location.search) apply(); else $('[data-count]').textContent = cards.length + ' thiết kế';
  }

  /* ---------- Booking ---------- */
  var bk = $('[data-booking]');
  if (bk) {
    var DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    var days = $('[data-days]'), q = new URLSearchParams(location.search);
    var fmt = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    var label = function (d) { return ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
    var start = new Date(); start.setHours(0, 0, 0, 0);
    for (var i = 1; i <= 21; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var closed = d.getDay() === 1;
      var lab = document.createElement('label'); lab.className = 'tile day';
      lab.innerHTML = '<input type="radio" name="date"><span class="tile__box"><span class="dow"></span><span class="dnum"></span><span class="mon"></span></span>';
      var inp = $('input', lab); inp.value = fmt(d); inp.dataset.label = label(d); inp.disabled = closed;
      inp.setAttribute('aria-label', label(d) + (closed ? ' — nghỉ' : ''));
      $('.dow', lab).textContent = DOW[d.getDay()]; $('.dnum', lab).textContent = d.getDate(); $('.mon', lab).textContent = closed ? 'Nghỉ' : 'Th' + (d.getMonth() + 1);
      days.appendChild(lab);
    }
    // Demo availability: deterministic per date so reloading shows the same slots
    var slotInputs = $$('input[name="time"]', bk);
    var paintSlots = function () {
      var day = $('input[name="date"]:checked', bk);
      slotInputs.forEach(function (s, j) {
        var full = day ? ((+day.value.slice(-2) + j * 3) % 5 === 0) : false;
        s.disabled = !day || full;
        if (full && s.checked) s.checked = false;
        $('[data-slot-state]', s.parentNode).textContent = !day ? '—' : full ? 'Đã kín' : 'Còn trống';
      });
      $('[data-slot-hint]').hidden = !!day;
    };
    paintSlots();
    // Prefill looks from URL (?looks=a,b) or saved list
    var pre = (q.get('looks') || '').split(',').filter(Boolean);
    if (!pre.length) pre = store.get();
    pre.forEach(function (s) { var c = $('input[name="looks"][value="' + s + '"]', bk); if (c) c.checked = true; });
    if (q.get('type')) { var t = $('input[name="type"][value="' + q.get('type') + '"]', bk); if (t) t.checked = true; }
    var TYPES = { ready: 'Thử váy may sẵn', bespoke: 'Tư vấn may đo', final: 'Thử lần cuối' };
    var summary = function () {
      var t = $('input[name="type"]:checked', bk), d = $('input[name="date"]:checked', bk), h = $('input[name="time"]:checked', bk);
      var looks = $$('input[name="looks"]:checked', bk).map(function (c) { return BY[c.value].name; });
      $('[data-sum="type"]').textContent = TYPES[t.value];
      $('[data-sum="date"]').textContent = d ? d.dataset.label : 'Chưa chọn';
      $('[data-sum="time"]').textContent = h ? h.value : 'Chưa chọn';
      $('[data-sum="looks"]').textContent = looks.length ? looks.join(', ') : 'Chuyên viên gợi ý';
    };
    bk.addEventListener('change', function (e) { if (e.target.name === 'date') paintSlots(); summary(); });
    summary();
    bk.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      $$('.err', bk).forEach(function (m) { m.classList.remove('on'); m.textContent = ''; });
      $$('[aria-invalid]', bk).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      var need = function (name, msg) {
        if ($('input[name="' + name + '"]:checked', bk)) return;
        var m = $('#' + name + '-err'); m.textContent = msg; m.classList.add('on');
        first = first || $('input[name="' + name + '"]:not(:disabled)', bk) || m;
      };
      need('date', 'Vui lòng chọn ngày đến showroom.');
      need('time', 'Vui lòng chọn khung giờ còn trống.');
      $$('#b-name, #b-phone', bk).forEach(function (el) {
        if (el.checkValidity()) return;
        el.setAttribute('aria-invalid', 'true');
        var m = $('#' + el.id + '-err'); m.textContent = el.dataset.error; m.classList.add('on'); el.setAttribute('aria-describedby', m.id);
        first = first || el;
      });
      var status = $('[data-status]', bk);
      if (first) { status.hidden = true; first.focus(); return; }
      var d = $('input[name="date"]:checked', bk), h = $('input[name="time"]:checked', bk);
      status.innerHTML = '<h3>Bản mẫu: yêu cầu chưa được gửi</h3><p>Website chưa kết nối hệ thống đặt lịch, nên lịch hẹn dưới đây <b>chưa được giữ chỗ</b>. Vui lòng gọi hoặc nhắn Zalo để đặt thật.</p><ul></ul>';
      [['Buổi hẹn', $('[data-sum="type"]').textContent], ['Thời gian', h.value + ' · ' + d.dataset.label], ['Mẫu thử', $('[data-sum="looks"]').textContent]].forEach(function (r) {
        var li = document.createElement('li'); li.textContent = r[0] + ': ' + r[1]; $('ul', status).appendChild(li);
      });
      status.hidden = false; status.focus();
    });
  }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
