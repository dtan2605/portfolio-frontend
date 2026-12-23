/* Lò Vàng — main.js (tĩnh, không framework; đơn chỉ giữ trong trang) */
(function () {
  'use strict';
  var KEY = 'lovang-lang', bag = {};
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    render();
  }

  function toast(t) {
    var el = document.querySelector('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }

  function render() {
    var ids = Object.keys(bag), n = 0, sum = 0, list = document.querySelector('.bag__list');
    ids.forEach(function (id) { n += bag[id].qty; sum += bag[id].qty * bag[id].price; });
    $$('.cartcount').forEach(function (b) { b.textContent = n; b.classList.toggle('is-on', n > 0); });
    if (!list) return;
    list.innerHTML = ids.map(function (id) {
      var b = bag[id];
      return '<li><span>' + b.name + '</span><span class="qty"><button type="button" data-dec="' + id + '" aria-label="−">−</button><b>' + b.qty +
        '</b><button type="button" data-inc="' + id + '" aria-label="+">+</button></span><b>' + vnd(b.qty * b.price) + '</b></li>';
    }).join('');
    document.querySelector('.bag__empty').hidden = n > 0;
    document.querySelector('.bag__total').textContent = vnd(sum);
  }

  document.addEventListener('DOMContentLoaded', function () {
    apply(lang());
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    });

    var burger = document.querySelector('.burger'), drawer = document.querySelector('.drawer');
    burger.addEventListener('click', function () {
      var open = drawer.hidden; drawer.hidden = !open; burger.setAttribute('aria-expanded', String(open));
    });

    /* panel đặt món */
    var panel = document.querySelector('.panel'), form = panel.querySelector('form');
    function setMode(m) {
      form.querySelector('input[value="' + m + '"]').checked = true;
      $$('.ship-only', form).forEach(function (el) { el.hidden = m !== 'ship'; el.querySelector('input').required = m === 'ship'; });
      $$('.pick-only', form).forEach(function (el) { el.hidden = m !== 'pick'; });
    }
    $$('input[name="mode"]', form).forEach(function (r) { r.addEventListener('change', function () { setMode(r.value); }); });
    $$('[data-order]').forEach(function (b) {
      b.addEventListener('click', function () {
        drawer.hidden = true;
        if (b.dataset.store) { setMode('pick'); form.querySelector('select[name="store"]').value = b.dataset.store; }
        panel.showModal();
      });
    });
    panel.querySelector('.panel__close').addEventListener('click', function () { panel.close(); });
    panel.addEventListener('click', function (e) {
      if (e.target === panel) { panel.close(); return; }
      var id = e.target.dataset.inc || e.target.dataset.dec;
      if (id) { bag[id].qty += e.target.dataset.inc ? 1 : -1; if (!bag[id].qty) delete bag[id]; render(); }
    });
    $$('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.add;
        bag[id] = bag[id] || { name: b.dataset.name, price: +b.dataset.price, qty: 0 };
        bag[id].qty++; render();
        toast((lang() === 'en' ? 'Added: ' : 'Đã thêm: ') + b.dataset.name);
      });
    });

    /* lọc cửa hàng theo khu vực */
    var fbtns = $$('[data-filter]');
    function filter(k) {
      fbtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === k)); });
      $$('.slist li, .smap__pin').forEach(function (el) { el.classList.toggle('is-off', k !== 'all' && el.dataset.area !== k); });
    }
    fbtns.forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.filter); }); });
    if (fbtns.length && location.hash && document.querySelector('[data-filter="' + location.hash.slice(1) + '"]')) filter(location.hash.slice(1));

    /* hiện dần khi cuộn + đếm số */
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function count(el) {
      var to = +el.dataset.count, sep = el.dataset.sep, t0 = null;
      function step(t) {
        t0 = t0 || t; var p = Math.min(1, (t - t0) / 900), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = sep ? v.toLocaleString('vi-VN') : v; if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    /* scroll check (not IntersectionObserver): a jump past an element via anchor link still reveals it */
    if (!reduce) {
      document.documentElement.classList.add('js-reveal');
      var pending = $$('[data-reveal], [data-count]'), ticking = false;
      function check() {
        ticking = false;
        pending = pending.filter(function (el) {
          if (el.getBoundingClientRect().top > innerHeight * 0.9) return true;
          el.classList.add('is-in'); if (el.dataset.count) count(el);
          return false;
        });
        if (!pending.length) removeEventListener('scroll', onScroll);
      }
      function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(check); } }
      addEventListener('scroll', onScroll, { passive: true });
      check();
    }

    /* form (demo, không gửi dữ liệu) */
    $$('form.order-form').forEach(function (f) {
      var msg = f.querySelector('.formmsg');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select, textarea', f).forEach(function (x) {
          var bad = x.required && !x.closest('[hidden]') && (x.type === 'checkbox' ? !x.checked : !x.value.trim());
          x.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        f.reset(); toast(msg.textContent);
        if (f === form) { bag = {}; render(); setMode('ship'); setTimeout(function () { panel.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
