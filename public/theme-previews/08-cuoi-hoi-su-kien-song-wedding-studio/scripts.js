// Prototype interactions only: mobile nav, booking validation (no data sent), journal filter.
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const setOpen = (open) => { toggle.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); toggle.textContent = open ? 'Đóng' : 'Menu'; };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });

  const form = document.getElementById('booking-form');
  if (form) {
    const rules = {
      names: (v) => v.trim().length >= 2 || 'Vui lòng cho chúng tôi biết tên hai bạn.',
      phone: (v) => /^(\+?84|0)\d{9,10}$/.test(v.replace(/[\s.]/g, '')) || 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).',
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      for (const [id, check] of Object.entries(rules)) {
        const input = form.elements[id];
        const result = check(input.value);
        const ok = result === true;
        input.setAttribute('aria-invalid', String(!ok));
        document.getElementById(`${id}-error`).textContent = ok ? '' : result;
        if (!ok && !first) first = input;
      }
      const status = document.getElementById('form-status');
      if (first) { status.hidden = true; first.focus(); return; }
      status.hidden = false;
      status.focus();
      form.reset();
    });
  }

  const chips = document.querySelectorAll('.chip[data-filter]');
  if (chips.length) {
    const items = document.querySelectorAll('.article');
    const empty = document.getElementById('empty-state');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      items.forEach((item) => {
        const match = chip.dataset.filter === 'all' || item.dataset.topic === chip.dataset.filter;
        item.hidden = !match;
        if (match) shown++;
      });
      empty.hidden = shown > 0;
    }));
  }
});
