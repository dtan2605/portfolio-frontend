/* Lụa Pet Spa — prototype interactions. No data leaves the browser. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Mobile navigation
  var toggle = $('.nav-toggle'), nav = $('#site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { toggle.click(); toggle.focus(); }
    });
  }

  // Dates: no past booking dates
  $$('input[type="date"][data-min-today]').forEach(function (d) { d.min = new Date().toISOString().slice(0, 10); });

  // Prefill booking from quick-book / service pages (?species=meo&service=tam-say)
  var params = new URLSearchParams(location.search);
  ['species', 'service'].forEach(function (name) {
    var v = params.get(name);
    var el = v && $('input[name="' + name + '"][value="' + CSS.escape(v) + '"]');
    if (el) el.checked = true;
  });

  // Live booking summary
  var summary = $('[data-booking-summary]');
  function textOf(form, name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el instanceof RadioNodeList) {
      var c = $$('input[name="' + name + '"]', form).filter(function (i) { return i.checked; })[0];
      return c ? c.dataset.label || c.value : '';
    }
    if (el.tagName === 'SELECT') return el.value ? el.options[el.selectedIndex].text : '';
    if (el.type === 'checkbox') return el.checked ? 'Có (cần xác nhận)' : 'Không';
    return el.value;
  }
  function renderSummary() {
    var form = summary.closest('main').querySelector('form');
    $$('[data-sum]', summary).forEach(function (cell) { cell.textContent = textOf(form, cell.dataset.sum) || '—'; });
  }
  if (summary) { renderSummary(); document.addEventListener('input', renderSummary); document.addEventListener('change', renderSummary); }

  // Prototype forms: real validation, honest "not sent" status, never a fake success
  $$('form[data-proto]').forEach(function (form) {
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null, seen = {};
      $$('.field-error', form).forEach(function (m) { m.classList.remove('is-visible'); m.textContent = ''; });
      $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      $$('input, select, textarea', form).forEach(function (el) {
        if (!el.willValidate || el.checkValidity()) return;
        var key = el.type === 'radio' ? el.name : el.id;
        if (seen[key]) return; seen[key] = true;
        el.setAttribute('aria-invalid', 'true');
        var msg = document.getElementById(key + '-error');
        if (msg) { msg.textContent = el.dataset.error || el.validationMessage; msg.classList.add('is-visible'); }
        firstBad = firstBad || el;
      });
      var status = $('[data-proto-status]', form);
      if (firstBad) { if (status) status.hidden = true; firstBad.focus(); return; }
      if (status) { status.hidden = false; status.focus(); }
    });
  });

  // Shop: search, species, category, sort — filters the static sample list
  var grid = $('[data-products]');
  if (grid) {
    var items = $$('.product', grid), count = $('[data-count]'), empty = $('[data-empty]');
    var q = $('#q'), cat = $('#category'), sort = $('#sort');
    var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase(); };
    function apply() {
      var sp = ($('input[name="loai"]:checked') || {}).value || 'all';
      var term = norm(q.value.trim()), shown = 0;
      items.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name, 'vi') * (sort.value === 'za' ? -1 : 1); })
        .forEach(function (li) {
          var ok = (sp === 'all' || li.dataset.species.indexOf(sp) > -1) &&
                   (!cat.value || li.dataset.category === cat.value) &&
                   (!term || norm(li.dataset.name).indexOf(term) > -1);
          li.hidden = !ok; if (ok) shown++;
          grid.appendChild(li);
        });
      count.textContent = shown + ' sản phẩm';
      empty.hidden = shown > 0;
    }
    $$('input, select', $('.filters')).forEach(function (el) { el.addEventListener('input', apply); el.addEventListener('change', apply); });
    $('[data-reset]').addEventListener('click', function () { $('.filters').reset(); apply(); q.focus(); });
    $('.filters').addEventListener('submit', function (e) { e.preventDefault(); apply(); });
    apply();
  }

  // Quantity steppers
  $$('.qty').forEach(function (box) {
    var input = $('input', box);
    $$('button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = Math.min(+input.max || 99, Math.max(+input.min || 1, (+input.value || 1) + (+b.dataset.step)));
        input.value = v; input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });

  // Cart: remove rows, keep header count in sync (not persisted between pages)
  var cart = $('[data-cart]');
  function syncCount() {
    var n = $$('[data-cart] .qty input').reduce(function (s, i) { return s + (+i.value || 0); }, 0);
    $$('.cart-count').forEach(function (c) { c.textContent = n; });
    var label = $('.cart-link'); if (label) label.setAttribute('aria-label', 'Giỏ hàng: ' + n + ' sản phẩm');
    $('[data-cart-empty]').hidden = n > 0;
    $$('[data-cart-filled]').forEach(function (el) { el.hidden = n === 0; });
  }
  if (cart) {
    cart.addEventListener('change', syncCount);
    $$('[data-remove]', cart).forEach(function (b) {
      b.addEventListener('click', function () {
        b.closest('tr').remove(); syncCount();
        var live = $('[data-cart-live]'); if (live) live.textContent = 'Đã xóa sản phẩm khỏi giỏ.';
      });
    });
    syncCount();
  }
})();
