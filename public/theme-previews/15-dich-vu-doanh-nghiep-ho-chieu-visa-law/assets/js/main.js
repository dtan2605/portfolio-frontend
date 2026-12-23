/* Hải Vân Visa — main.js: ngôn ngữ, hộp & form đặt lịch, tab, checklist, ước tính nhanh, tra tiến độ (bản mẫu), menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'haivan-lang';
  var relang = [];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function money(n, l) { return Math.round(n).toLocaleString(l === 'en' ? 'en-US' : 'vi-VN') + '₫'; }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (el.tagName === 'OPTION') el.textContent = v; else el.innerHTML = v;
    });
    $$('[data-alt-vi]').forEach(function (el) { el.alt = el.getAttribute('data-alt-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    relang.forEach(function (fn) { fn(l); });
  }

  // ---- tab: chọn loại giấy tờ ----
  function initTabs() {
    var box = $('[data-keys]'); if (!box) return;
    var keys = $$('[role=tab]', box);
    function show(i, focus) {
      keys.forEach(function (k, j) {
        var on = i === j;
        k.setAttribute('aria-selected', String(on)); k.tabIndex = on ? 0 : -1;
        $('#' + k.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) keys[i].focus();
    }
    keys.forEach(function (k, i) {
      k.addEventListener('click', function () { show(i); });
      k.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (n) { e.preventDefault(); show((i + n + keys.length) % keys.length, true); }
      });
    });
  }

  // ---- checklist: đếm mục đã sẵn sàng ----
  function initChecklist() {
    $$('.cl').forEach(function (cl) {
      var boxes = $$('input[type=checkbox]', cl), out = $('.cl__p b', cl), bar = $('.cl__bar i', cl);
      function upd() {
        var n = boxes.filter(function (b) { return b.checked; }).length;
        out.textContent = n; bar.style.width = (n / boxes.length * 100) + '%';
      }
      boxes.forEach(function (b) { b.addEventListener('change', upd); });
      upd();
    });
  }

  // ---- form đặt lịch: dùng chung cho hộp và trang liên hệ ----
  function initForm(form) {
    var date = form.elements.ngay, d = new Date();
    date.min = iso(d); d.setDate(d.getDate() + 1); date.value = iso(d);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, msg = $('.formmsg', form), l = lang();
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.name === 'dt' && f.value.replace(/\D/g, '').length < 8);
        f.classList.toggle('is-err', bad); if (bad) ok = false;
      });
      var m = form.elements.mail, badM = !!m.value && !/^\S+@\S+\.\S+$/.test(m.value);
      m.classList.toggle('is-err', badM); if (badM) ok = false;
      msg.classList.toggle('is-err', !ok);
      msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  // ---- ước tính nhanh (bản mẫu): phí x số người, từ người thứ hai giảm 10% ----
  function initEstimate() {
    var f = $('[data-est]'); if (!f) return;
    var out = $('.est__out', f), shown = false;
    function render(l) {
      var opt = f.elements.loai.selectedOptions[0], n = +f.elements.n.value, fee = +opt.getAttribute('data-fee');
      $('[data-out=fee]', f).textContent = money(fee * (1 + 0.9 * (n - 1)), l);
      $('[data-out=time]', f).textContent = opt.getAttribute('data-time-' + l);
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); shown = true; render(lang()); out.hidden = false; });
    ['loai', 'n'].forEach(function (k) { f.elements[k].addEventListener('change', function () { if (shown) render(lang()); }); });
    relang.push(function (l) { if (shown) render(l); });
  }

  // ---- tra tiến độ (bản mẫu): 3 mã có sẵn ----
  var FILES = {
    'HV-2026-0142': { type: ['Giấy phép lao động mới', 'New work permit'], who: 'J. ANDERSEN', at: 2, eta: ['Dự kiến có kết quả ngày 12/11/2026', 'Result expected on 12 Nov 2026'], note: ['Hồ sơ đã nộp tại Sở Nội vụ; chúng tôi nhắn ngay khi có kết quả.', 'Filed with the Department of Home Affairs; we will message you the moment it clears.'] },
    'HV-2026-0150': { type: ['Thẻ tạm trú 2 năm', 'Residence card, 2 years'], who: 'M. KOWALSKA', at: 3, eta: ['Nhận thẻ ngày 05/11/2026', 'Card ready on 5 Nov 2026'], note: ['Thẻ đã được duyệt và đang chờ in.', 'The card is approved and waiting to be printed.'] },
    'HV-2026-0163': { type: ['Gia hạn visa doanh nghiệp', 'Business visa extension'], who: 'T. NAKAMURA', at: 4, eta: ['Đã giao ngày 28/10/2026', 'Delivered on 28 Oct 2026'], note: ['Visa đã gia hạn đến 28/01/2027 và được giao tới khách sạn.', 'Visa extended to 28 Jan 2027 and delivered to your hotel.'] }
  };
  function initTrack() {
    var f = $('[data-track]'); if (!f) return;
    var out = $('.trk__out', f), err = $('.trk__err', f), cur = null;
    function render(l) {
      var i = l === 'en' ? 1 : 0;
      if (!cur) return;
      $('[data-out=type]', f).textContent = cur.type[i];
      $('[data-out=holder]', f).textContent = cur.who;
      $('[data-out=eta]', f).textContent = cur.eta[i];
      $('[data-out=note]', f).textContent = cur.note[i];
      $$('.trk__steps li', f).forEach(function (li, k) {
        li.classList.toggle('done', k < cur.at); li.classList.toggle('now', k === cur.at);
        if (k === cur.at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    }
    function look() {
      var code = f.elements.code.value.trim().toUpperCase(), l = lang();
      cur = FILES[code] || null;
      err.hidden = !!cur; out.hidden = !cur;
      f.elements.code.classList.toggle('is-err', !cur);
      if (!cur) err.textContent = l === 'en' ? 'We cannot find that code. Try HV-2026-0142.' : 'Không tìm thấy mã này. Thử HV-2026-0142.';
      else render(l);
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); look(); });
    var q = /[?&]code=([\w-]+)/.exec(location.search);
    if (q) { f.elements.code.value = q[1]; look(); }
    $$('[data-fill]', f).forEach(function (b) { b.addEventListener('click', function () { f.elements.code.value = b.getAttribute('data-fill'); look(); }); });
    relang.push(function (l) { if (cur) render(l); else if (!err.hidden) err.textContent = l === 'en' ? 'We cannot find that code. Try HV-2026-0142.' : 'Không tìm thấy mã này. Thử HV-2026-0142.'; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var dlg = $('.book');
    $$('form:not([data-est]):not([data-track])').forEach(initForm);
    $$('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
        dlg.querySelector('input').focus();
      });
    });
    $('.book__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    initTabs(); initChecklist(); initEstimate(); initTrack();
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.stk, .stamp, .fee, .idc, .facts li, .cl li');
    rv.forEach(function (el) { el.classList.add('rv'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
