/* Nhà Gỗ Montessori — main.js: ngôn ngữ, hộp đăng ký tham quan / học thử, bảng tính học phí, menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'nhago-lang';
  // học phí tháng cho 5 ngày/tuần; 3 ngày = 65%
  var FEES = { toddler: { half: 9200000, full: 13800000 }, casa: { half: 8600000, full: 12900000 } };
  var THREE_DAYS = 0.65, LATE = 2200000, BUS = 2500000, SIBLING = 0.05;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function rnd(n) { return Math.round(n / 10000) * 10000; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (el.tagName === 'OPTION') el.textContent = v; else el.innerHTML = v;
    });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    calc();
  }

  // ---- bảng tính học phí ----
  var cf = $('[data-calc]');
  function calc() {
    if (!cf) return;
    var l = lang(), el = cf.elements;
    var prog = el.prog.value, time = el.time.value, days = +el.days.value;
    var tuition = FEES[prog][time] * (days === 3 ? THREE_DAYS : 1);
    tuition = rnd(tuition);
    var lines = [(l === 'en' ? 'Tuition ' : 'Học phí ') + vnd(tuition)];
    var total = tuition;
    if (el.sib.checked) { var off = rnd(tuition * SIBLING); total -= off; lines.push((l === 'en' ? 'Sibling −5% ' : 'Anh chị em −5% ') + '−' + vnd(off)); }
    if (el.late.checked) { var lt = rnd(LATE * (days === 3 ? THREE_DAYS : 1)); total += lt; lines.push((l === 'en' ? 'Late pick-up ' : 'Đón muộn ') + vnd(lt)); }
    if (el.bus.checked) { var bs = rnd(BUS * (days === 3 ? THREE_DAYS : 1)); total += bs; lines.push((l === 'en' ? 'School bus ' : 'Xe đưa đón ') + vnd(bs)); }
    $('[data-total]').textContent = vnd(total);
    $('[data-lines]').textContent = lines.join('\n');
  }

  // ---- hộp đăng ký ----
  var dlg = $('.book'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }
  function setKind(k) {
    $$('input[name="kind"]', form).forEach(function (r) { r.checked = r.value === k; });
    $('[data-trial]', form).hidden = k !== 'trial';
  }
  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var d = new Date(); d.setDate(d.getDate() + 2);
    f('date').min = iso(new Date());
    if (!f('date').value) f('date').value = iso(d);
    setKind(o.kind || 'visit');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('child').focus();
  }
  function initBook() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) { b.addEventListener('click', function () { openBook({ kind: b.dataset.kind }); }); });
    $('.book__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    $$('input[name="kind"]', form).forEach(function (r) { r.addEventListener('change', function () { setKind(r.value); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, l = lang(), msg = $('.formmsg', form);
      ['child', 'date', 'name', 'phone', 'email'].forEach(function (n) {
        var bad = !f(n).value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(f(n).value));
        f(n).classList.toggle('is-err', bad); if (bad) ok = false;
      });
      if (!f('consent').checked) ok = false;
      msg.classList.toggle('is-err', !ok);
      msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBook();
    if (cf) cf.addEventListener('change', calc);
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
