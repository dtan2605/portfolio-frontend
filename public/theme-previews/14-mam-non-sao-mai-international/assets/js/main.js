/* Sao Mai International — main.js: ngôn ngữ, hộp đăng ký tham quan, bảng tính học phí, menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'saomai-lang';
  // học phí năm học; đóng cả năm giảm 6%; CLB tính theo học kỳ (3 kỳ/năm)
  var FEES = { nursery: 168000000, prek: 186000000, kinder: 198000000 };
  var YEAR_OFF = 0.06, SIBLING = 0.05, CLUB_TERM = 4500000, TERMS = 3;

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

  // ---- bảng tính: cộng theo năm, rồi chia theo kỳ nếu đóng theo kỳ ----
  var cf = $('[data-calc]');
  function calc() {
    if (!cf) return;
    var l = lang(), el = cf.elements, en = l === 'en';
    var year = el.pay.value === 'year';
    var tuition = FEES[el.cls.value], lines = [];
    var t = tuition;
    if (el.sib.checked) { var s = rnd(tuition * SIBLING); t -= s; lines.push((en ? 'Sibling −5% ' : 'Anh chị em −5% ') + '−' + vnd(s)); }
    if (year) { var y = rnd(t * YEAR_OFF); t -= y; lines.push((en ? 'Full-year payment −6% ' : 'Đóng cả năm −6% ') + '−' + vnd(y)); }
    var total = t;
    var bus = +el.bus.value, clubs = +el.club.value;
    if (bus) { total += bus; lines.push((en ? 'School bus ' : 'Xe đưa đón ') + vnd(bus) + (en ? ' / year' : ' / năm')); }
    if (clubs) { var c = clubs * CLUB_TERM * TERMS; total += c; lines.push(clubs + (en ? ' club(s) ' : ' CLB ') + vnd(c) + (en ? ' / year' : ' / năm')); }
    lines.unshift((en ? 'Tuition ' : 'Học phí ') + vnd(tuition) + (en ? ' / year' : ' / năm'));
    $('[data-per]').textContent = year ? (en ? 'Per year' : 'Mỗi năm') : (en ? 'Per term' : 'Mỗi học kỳ');
    $('[data-total]').textContent = vnd(year ? total : rnd(total / TERMS));
    $('[data-lines]').textContent = lines.join('\n');
    $('[data-year-total]').textContent = (en ? 'Year total ' : 'Cả năm ') + vnd(total);
  }

  // ---- hộp đăng ký ----
  var dlg = $('.book'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }
  function openBook() {
    if (!dlg) return;
    var d = new Date(); d.setDate(d.getDate() + 2);
    f('date').min = iso(new Date());
    if (!f('date').value) f('date').value = iso(d);
    if (cf) f('cls').value = cf.elements.cls.value;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('cls').focus();
  }
  function initBook() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) { b.addEventListener('click', openBook); });
    $('.book__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, l = lang(), msg = $('.formmsg', form);
      ['date', 'name', 'phone', 'email'].forEach(function (n) {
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
