// Prototype interactions only: mobile nav, booking form validation (no data is sent), blog filter.
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        toggle.focus();
      }
    });
  }

  const form = document.getElementById('booking-form');
  if (form) {
    const rules = {
      name: (v) => v.trim().length >= 2 || 'Vui lòng nhập họ và tên.',
      phone: (v) => /^(\+?84|0)\d{9,10}$/.test(v.replace(/[\s.]/g, '')) || 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).',
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      for (const [id, check] of Object.entries(rules)) {
        const input = form.elements[id];
        const result = check(input.value);
        const error = document.getElementById(`${id}-error`);
        const ok = result === true;
        input.setAttribute('aria-invalid', String(!ok));
        error.textContent = ok ? '' : result;
        if (!ok && !firstInvalid) firstInvalid = input;
      }
      const status = document.getElementById('form-status');
      if (firstInvalid) { status.hidden = true; firstInvalid.focus(); return; }
      status.hidden = false;
      status.focus();
      form.reset();
    });
  }

  const chips = document.querySelectorAll('.chip[data-filter]');
  if (chips.length) {
    const cards = document.querySelectorAll('.post-card');
    const empty = document.getElementById('empty-state');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      const f = chip.dataset.filter;
      let shown = 0;
      cards.forEach((card) => {
        const match = f === 'all' || card.dataset.category === f;
        card.hidden = !match;
        if (match) shown++;
      });
      empty.hidden = shown > 0;
    }));
  }
});
