/* Đúng Hạn — main.js: ngôn ngữ, hộp & phiếu đặt lịch, lịch tháng và hạn sắp tới, bộ lọc lịch thuế, ước tính phí, tiền chậm nộp, mở / đóng hỏi đáp, menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'dunghan-lang';
  var WD = { vi: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] };
  var MON = { vi: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
              en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  var TY = { gtgt: ['GTGT', 'VAT'], tndn: ['TNDN', 'CIT'], tncn: ['TNCN', 'PIT'], bhxh: ['BHXH', 'Social ins.'], hq: ['Hải quan', 'Customs'], khac: ['Khác', 'Other'] };
  var USD = 25000;
  var DL = [], state = { who: 'thang', type: 'all' };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function money(n, l) { return n.toLocaleString(l === 'en' ? 'en-US' : 'de-DE') + '₫'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- hạn nộp: tính ngày thật từ quy tắc, dời sang ngày làm việc nếu rơi vào cuối tuần ----
  function due(r, y, m) {
    var d = r.d < 0 ? new Date(y, m + 1, 0).getDate() : r.d, dt = new Date(y, m, d), moved = false;
    while (dt.getDay() === 0 || dt.getDay() === 6) { dt.setDate(dt.getDate() + 1); moved = true; }
    return { date: dt, moved: moved };
  }
  function ok(r, who, type) { return (who === 'all' || r.w === 'all' || r.w === who) && (type === 'all' || r.t === type); }
  function today() { var n = new Date(); n.setHours(0, 0, 0, 0); return n; }
  function upcoming(who, type, n) {
    var now = today(), res = [];
    for (var k = 0; k < 14; k++) {
      var y = now.getFullYear() + Math.floor((now.getMonth() + k) / 12), m = (now.getMonth() + k) % 12;
      DL.forEach(function (r) {
        if (r.m.indexOf(m + 1) < 0 || !ok(r, who, type)) return;
        var o = due(r, y, m);
        if (o.date >= now) res.push({ r: r, date: o.date, moved: o.moved });
      });
    }
    res.sort(function (a, b) { return a.date - b.date; });
    return res.slice(0, n);
  }
  function left(date, l) {
    var n = Math.round((date - today()) / 864e5);
    if (n === 0) return l === 'en' ? 'Today' : 'Hôm nay';
    if (n === 1) return l === 'en' ? 'Tomorrow' : 'Ngày mai';
    return l === 'en' ? 'In ' + n + ' days' : 'Còn ' + n + ' ngày';
  }
  function list(ol, items, l) {
    if (!items.length) { ol.innerHTML = '<li class="up up--none">' + (l === 'en' ? 'No upcoming deadline.' : 'Chưa có hạn sắp tới.') + '</li>'; return; }
    ol.innerHTML = items.map(function (it) {
      var n = Math.round((it.date - today()) / 864e5), mo = it.date.getMonth();
      return '<li class="up' + (n <= 7 ? ' up--soon' : '') + '"><span class="up__d"><b>' + it.date.getDate() + '</b>' + (l === 'en' ? MON.en[mo].slice(0, 3) : 'Th' + (mo + 1)) + '</span>' +
        '<span class="up__n">' + esc(l === 'en' ? it.r.en : it.r.vi) + (it.moved ? ' <em>' + (l === 'en' ? '(moved to a weekday)' : '(dời sang ngày làm việc)') + '</em>' : '') + '</span>' +
        '<span class="up__l">' + left(it.date, l) + '</span></li>';
    }).join('');
  }

  // ---- lịch tháng ở trang chủ ----
  function renderCal() {
    var box = $('#cal'); if (!box || !DL.length) return;
    var l = lang(), now = today(), y = now.getFullYear(), m = now.getMonth(), marks = {};
    DL.forEach(function (r) { if (r.m.indexOf(m + 1) >= 0 && ok(r, state.who, 'all')) { var o = due(r, y, m); marks[o.date.getDate()] = (marks[o.date.getDate()] || 0) + 1; } });
    $('#cal-m').textContent = MON[l][m]; $('#cal-y').textContent = y;
    var first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), h = '<thead><tr>';
    WD[l].forEach(function (w) { h += '<th scope="col">' + w + '</th>'; });
    h += '</tr></thead><tbody><tr>';
    for (var i = 0; i < first; i++) h += '<td class="x"></td>';
    for (var d = 1; d <= days; d++) {
      if ((first + d - 1) % 7 === 0 && d > 1) h += '</tr><tr>';
      var c = (marks[d] ? ' due' : '') + (d === now.getDate() ? ' now' : '');
      h += '<td class="' + c.trim() + '"' + (marks[d] ? ' title="' + (l === 'en' ? 'Deadline' : 'Hạn nộp') + '"' : '') + '>' + d + '</td>';
    }
    for (var p = (7 - (first + days) % 7) % 7; p > 0; p--) h += '<td class="x"></td>';
    $('#cal-grid').innerHTML = h + '</tr></tbody>';
    list($('#cal-list'), upcoming(state.who, 'all', 3), l);
  }
  function initCal() {
    var box = $('#cal'); if (!box) return;
    $$('.seg button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        state.who = b.getAttribute('data-who');
        $$('.seg button', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        renderCal();
      });
    });
  }

  // ---- lịch thuế: lọc theo kỳ khai và loại thuế ----
  function renderLich() {
    var box = $('#lich'); if (!box) return;
    $$('.dl', box).forEach(function (li) {
      var w = li.getAttribute('data-w'), t = li.getAttribute('data-t');
      li.hidden = !((state.who === 'all' || w === 'all' || w === state.who) && (state.type === 'all' || t === state.type));
    });
    $$('.mo', box).forEach(function (mo) {
      var any = $$('.dl', mo).some(function (li) { return !li.hidden; });
      $('.mo__e', mo).hidden = any; mo.classList.toggle('mo--empty', !any);
    });
    list($('#next-list'), upcoming(state.who, state.type, 3), lang());
  }
  function initLich() {
    if (!$('#lich')) return;
    state.who = 'all';
    $$('.ctl .seg').forEach(function (seg) {
      $$('button', seg).forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.hasAttribute('data-who')) state.who = b.getAttribute('data-who'); else state.type = b.getAttribute('data-ty');
          $$('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          renderLich();
        });
      });
    });
    var p = $('[data-print]'); if (p) p.addEventListener('click', function () { window.print(); });
  }

  // ---- ước tính phí hằng tháng ----
  var PK = [[30, 1200000, 'Gói Gọn', 'Gon plan'], [120, 2500000, 'Gói Đều', 'Deu plan'], [300, 4500000, 'Gói Vững', 'Vung plan']];
  function renderFee() {
    var n = $('#fee-n'); if (!n) return;
    var l = lang(), v = +n.value, q = $('input[name=fee-k]:checked').value === 'quy', hq = $('#fee-hq').checked, pk = null;
    $('#fee-nv').textContent = v;
    for (var i = 0; i < PK.length; i++) if (v <= PK[i][0]) { pk = PK[i]; break; }
    if (!pk) {
      $('#fee-pk').textContent = l === 'en' ? 'Custom quote' : 'Báo giá riêng';
      $('#fee-p').textContent = l === 'en' ? 'Over 300 invoices a month' : 'Trên 300 hoá đơn mỗi tháng';
      $('#fee-u').textContent = l === 'en' ? 'We quote after the first session.' : 'Chúng tôi báo giá sau buổi đầu.';
      return;
    }
    var fee = (pk[1] + (hq ? 800000 : 0)) * (q ? 2 : 1);
    $('#fee-pk').textContent = l === 'en' ? pk[3] : pk[2];
    $('#fee-p').textContent = money(fee, l) + (q ? (l === 'en' ? ' / quarter' : ' / quý') : (l === 'en' ? ' / month' : ' / tháng'));
    $('#fee-u').textContent = l === 'en' ? 'About US$' + Math.round(fee / USD) + ' at 25,000₫ per US$' : 'Khoảng ' + Math.round(fee / USD) + ' USD, tỷ giá tham khảo 25.000₫';
  }
  function initFee() {
    var b = $('#fee'); if (!b) return;
    $$('input', b).forEach(function (i) { i.addEventListener('input', renderFee); i.addEventListener('change', renderFee); });
    renderFee();
  }

  // ---- tiền chậm nộp 0,03% mỗi ngày ----
  function renderLate() {
    var a = $('#late-a'); if (!a) return;
    var l = lang(), amt = Math.max(0, +a.value || 0), d = Math.max(0, Math.min(365, +$('#late-d').value || 0));
    $('#late-p').textContent = money(Math.round(amt * 0.0003 * d), l);
  }
  function initLate() {
    var b = $('#late'); if (!b) return;
    $$('input', b).forEach(function (i) { i.addEventListener('input', renderLate); });
    renderLate();
  }

  // ---- mở / đóng tất cả hỏi đáp ----
  function initFaq() {
    var btn = $('[data-all]'); if (!btn) return;
    var ds = $$('.q');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-pressed') !== 'true';
      ds.forEach(function (d) { d.open = open; });
      btn.setAttribute('aria-pressed', String(open));
    });
    ds.forEach(function (d) {
      d.addEventListener('toggle', function () { btn.setAttribute('aria-pressed', String(ds.every(function (x) { return x.open; }))); });
    });
  }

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
    renderCal(); renderLich(); renderFee(); renderLate();
  }

  // ---- form: dùng chung cho hộp và trang liên hệ ----
  function initForm(form) {
    var date = form.elements.ngay, d = new Date();
    date.min = iso(d); d.setDate(d.getDate() + 1); date.value = iso(d);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var good = true, msg = $('.formmsg', form), l = lang();
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.name === 'dt' && f.value.replace(/\D/g, '').length < 8);
        f.classList.toggle('is-err', bad); if (bad) good = false;
      });
      var m = form.elements.mail, badM = !/^\S+@\S+\.\S+$/.test(m.value);
      m.classList.toggle('is-err', badM); if (badM) good = false;
      msg.classList.toggle('is-err', !good);
      msg.textContent = msg.getAttribute(good ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var dlg = $('.book'), data = $('#dl-data');
    if (data) { try { DL = JSON.parse(data.textContent); } catch (e) { DL = []; } }
    $$('form').forEach(initForm);
    $$('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
        dlg.querySelector('input').focus();
      });
    });
    $('.book__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    initCal(); initLich(); initFee(); initLate(); initFaq();
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.ledger li, .pk, .mo, .tm, .ms li, .hm__c');
    rv.forEach(function (el) { el.classList.add('rv'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
