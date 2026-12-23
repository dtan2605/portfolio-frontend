// Prototype interactions only: mobile index menu, active section in rail,
// capability row image preview, quote form validation (no data is sent).
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.rail__toggle');
  const panel = document.getElementById('rail-panel');
  const setOpen = (open) => { toggle.setAttribute('aria-expanded', String(open)); panel.classList.toggle('is-open', open); };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });

  // Highlight the rail link of the section currently in view
  const links = [...document.querySelectorAll('.rail__nav a')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${entry.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = document.querySelector(a.hash); if (s) observer.observe(s); });

  // Capability schedule: swap preview image on row hover
  const img = document.getElementById('schedule-img');
  const cap = document.getElementById('schedule-cap');
  document.querySelectorAll('.schedule tbody tr').forEach((row, i, rows) => {
    if (i === 0) row.classList.add('is-active');
    row.addEventListener('mouseenter', () => {
      rows.forEach((r) => r.classList.toggle('is-active', r === row));
      img.src = `https://images.unsplash.com/photo-${row.dataset.img}?w=700&q=75&auto=format&fit=crop`;
      cap.textContent = `${row.cells[0].textContent} · ${row.cells[1].textContent}`;
    });
  });

  // Quote form validation
  const form = document.getElementById('quote-form');
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Vui lòng nhập tên người liên hệ.',
    phone: (v) => /^(\+?84|0)\d{9,10}$/.test(v.replace(/[\s.]/g, '')) || 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).',
    email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Email chưa đúng định dạng.',
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    for (const [id, check] of Object.entries(rules)) {
      const input = form.elements[id];
      const result = check(input.value);
      const ok = result === true;
      input.setAttribute('aria-invalid', String(!ok));
      document.getElementById(`${id}-error`).textContent = ok ? '' : result;
      if (!ok && !firstInvalid) firstInvalid = input;
    }
    const status = document.getElementById('form-status');
    if (firstInvalid) { status.hidden = true; firstInvalid.focus(); return; }
    status.hidden = false;
    status.focus();
    form.reset();
  });
});
