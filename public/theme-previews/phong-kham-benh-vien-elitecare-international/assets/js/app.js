/**
 * EliteCare International - Core Application JavaScript
 * Strict adherence to WAI-ARIA, i18n contract, zero-network booking demo, and a11y standards.
 */
(function () {
  'use strict';

  // Helper selectors
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  // Current language state
  let currentLang = 'vi';
  try {
    const saved = localStorage.getItem('lasa_lang');
    if (saved === 'vi' || saved === 'en') {
      currentLang = saved;
    }
  } catch (e) {
    // LocalStorage might be restricted; continue gracefully
  }

  // Local date in YYYY-MM-DD
  const getLocalDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Translation lookup
  const t = (key) => {
    if (!window.LASA_I18N) return key;
    const dict = window.LASA_I18N[currentLang] || window.LASA_I18N.vi;
    return dict[key] !== undefined ? dict[key] : key;
  };

  // Update DOM translations synchronously
  const applyTranslations = () => {
    document.documentElement.lang = currentLang;

    // Title & Meta Description based on page
    const pageId = document.body.dataset.page || 'home';
    const titleKey = `meta.title.${pageId}`;
    const descKey = `meta.desc.${pageId}`;

    document.title = t(titleKey);
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t(descKey));
    }

    // Leaf text nodes [data-i18n]
    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    });

    // Attributes
    const attrs = [
      { hook: 'data-i18n-placeholder', attr: 'placeholder' },
      { hook: 'data-i18n-alt', attr: 'alt' },
      { hook: 'data-i18n-aria-label', attr: 'aria-label' },
      { hook: 'data-i18n-title', attr: 'title' },
      { hook: 'data-i18n-content', attr: 'content' }
    ];

    attrs.forEach(({ hook, attr }) => {
      $$(`[${hook}]`).forEach((el) => {
        const key = el.getAttribute(hook);
        if (key) {
          el.setAttribute(attr, t(key));
        }
      });
    });

    // Language switcher buttons state
    $$('[data-lang]').forEach((btn) => {
      const lang = btn.getAttribute('data-lang');
      const active = lang === currentLang;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('active', active);
    });

    // Re-render form validation errors if present
    updateFormValidationErrors();
  };

  // Set Language Function
  const setLanguage = (lang) => {
    if (lang !== 'vi' && lang !== 'en') return;
    currentLang = lang;
    try {
      localStorage.setItem('lasa_lang', lang);
    } catch (e) {
      // LocalStorage error ignored
    }
    applyTranslations();
  };

  // Expose i18n contract for QA runner
  window.lasaI18n = {
    setLanguage,
    t
  };

  // --- Header Scroll Effect ---
  const header = $('.site-header');
  const handleScroll = () => {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // --- Mobile Drawer Menu ---
  const menuToggle = $('[data-menu-toggle]');
  const mobileMenu = $('[data-mobile-menu]');

  const openMobileMenu = () => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
  };

  const closeMobileMenu = () => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isHidden = mobileMenu.hidden;
      if (isHidden) {
        openMobileMenu();
      } else {
        closeMobileMenu();
      }
    });

    // Close on navigation link click
    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && !mobileMenu.hidden) {
      closeMobileMenu();
      if (menuToggle) menuToggle.focus();
    }
  });

  // --- Language Switcher Listeners ---
  document.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-lang]');
    if (langBtn) {
      const targetLang = langBtn.getAttribute('data-lang');
      setLanguage(targetLang);
    }
  });

  // --- Booking Modal & Form Handling ---
  const bookingModal = $('[data-booking-modal]');
  const bookingForm = $('[data-booking-form]');
  const bookingStatus = $('[data-booking-status]');
  let lastFocusedTrigger = null;
  let formSubmittedDemo = false;

  const openBookingModal = (specialtyId = null) => {
    if (!bookingModal) return;
    lastFocusedTrigger = document.activeElement;

    // Reset errors and status
    clearFormErrors();
    if (bookingStatus) {
      bookingStatus.textContent = '';
      bookingStatus.className = 'demo-status';
    }
    formSubmittedDemo = false;

    // Ensure min date is today
    const dateInput = $('[name="date"]', bookingForm);
    if (dateInput) {
      dateInput.min = getLocalDateString();
    }

    // Preselect specialty if passed
    if (specialtyId && bookingForm) {
      const serviceSelect = $('select[name="service"]', bookingForm);
      if (serviceSelect) {
        const option = $(`option[value="${specialtyId}"]`, serviceSelect);
        if (option) {
          serviceSelect.value = specialtyId;
        }
      }
    }

    if (typeof bookingModal.showModal === 'function') {
      bookingModal.showModal();
    } else {
      bookingModal.setAttribute('open', '');
    }
    bookingModal.classList.add('is-open');
    document.body.classList.add('no-scroll');

    // Focus first interactive field
    const firstInput = $('input[name="name"]', bookingForm);
    if (firstInput) {
      firstInput.focus();
    }
  };

  const closeBookingModal = () => {
    if (!bookingModal) return;
    if (typeof bookingModal.close === 'function') {
      bookingModal.close();
    } else {
      bookingModal.removeAttribute('open');
    }
    bookingModal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  // Booking Open Triggers
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-booking-open]');
    if (trigger) {
      e.preventDefault();
      const spec = trigger.getAttribute('data-specialty');
      openBookingModal(spec);
    }

    // Modal Close Trigger
    const closeBtn = e.target.closest('[data-booking-close]');
    if (closeBtn) {
      e.preventDefault();
      closeBookingModal();
    }
  });

  // Close modal when pressing Escape or clicking backdrop
  if (bookingModal) {
    bookingModal.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeBookingModal();
    });

    bookingModal.addEventListener('click', (e) => {
      // Backdrop click on <dialog>
      const rect = bookingModal.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        closeBookingModal();
      }
    });
  }

  // --- Form Validation Logic ---
  const formFieldErrors = new Map();

  const clearFormErrors = () => {
    formFieldErrors.clear();
    if (!bookingForm) return;
    $$('.field-error', bookingForm).forEach((el) => {
      el.textContent = '';
      el.hidden = true;
    });
    $$('[aria-invalid]', bookingForm).forEach((el) => {
      el.removeAttribute('aria-invalid');
      el.setCustomValidity('');
    });
  };

  const setFieldError = (fieldName, errorKey) => {
    formFieldErrors.set(fieldName, errorKey);
    const fieldInput = $(`[name="${fieldName}"]`, bookingForm);
    const errorEl = $(`#error-${fieldName}`, bookingForm);
    if (fieldInput) {
      fieldInput.setAttribute('aria-invalid', 'true');
      fieldInput.setCustomValidity(t(errorKey));
    }
    if (errorEl) {
      errorEl.textContent = t(errorKey);
      errorEl.hidden = false;
    }
  };

  const clearSingleFieldError = (fieldName) => {
    formFieldErrors.delete(fieldName);
    const fieldInput = $(`[name="${fieldName}"]`, bookingForm);
    const errorEl = $(`#error-${fieldName}`, bookingForm);
    if (fieldInput) {
      fieldInput.removeAttribute('aria-invalid');
      fieldInput.setCustomValidity('');
    }
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  };

  const updateFormValidationErrors = () => {
    if (!bookingForm) return;
    formFieldErrors.forEach((errorKey, fieldName) => {
      const errorEl = $(`#error-${fieldName}`, bookingForm);
      if (errorEl) {
        errorEl.textContent = t(errorKey);
      }
      const fieldInput = $(`[name="${fieldName}"]`, bookingForm);
      if (fieldInput) {
        fieldInput.setCustomValidity(t(errorKey));
      }
    });
    if (formSubmittedDemo && bookingStatus) {
      bookingStatus.textContent = t('booking.demo');
    }
  };

  const validateField = (name) => {
    if (!bookingForm) return true;
    const form = bookingForm;
    const today = getLocalDateString();

    if (name === 'name') {
      const val = (form.elements.name?.value || '').trim();
      if (!val) {
        setFieldError('name', 'err.name.required');
        return false;
      }
      clearSingleFieldError('name');
      return true;
    }

    if (name === 'phone') {
      const phoneInput = form.elements.phone;
      if (!phoneInput) return true;
      const val = phoneInput.value.trim();
      const digits = val.replace(/[\s()+.-]/g, '');
      if (!val) {
        setFieldError('phone', 'err.contact.required');
        return false;
      }
      const isValid = /^\+?[\d\s().-]+$/.test(val) && digits.length >= 9 && digits.length <= 15;
      if (!isValid) {
        setFieldError('phone', 'err.phone.invalid');
        return false;
      }
      clearSingleFieldError('phone');
      return true;
    }

    if (name === 'email') {
      const emailInput = form.elements.email;
      if (!emailInput) return true;
      const val = emailInput.value.trim();
      if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        setFieldError('email', 'err.email.invalid');
        return false;
      }
      clearSingleFieldError('email');
      return true;
    }

    if (name === 'service') {
      const val = form.elements.service?.value || '';
      if (!val) {
        setFieldError('service', 'err.service.required');
        return false;
      }
      clearSingleFieldError('service');
      return true;
    }

    if (name === 'date') {
      const dateEl = form.elements.date;
      const val = dateEl?.value || '';
      if (!val) {
        setFieldError('date', 'err.date.required');
        return false;
      }
      if (val < today || dateEl.validity.rangeUnderflow) {
        setFieldError('date', 'err.date.past');
        return false;
      }
      clearSingleFieldError('date');
      return true;
    }

    if (name === 'time') {
      const val = form.elements.time?.value || '';
      if (!val || (val !== 'morning' && val !== 'afternoon')) {
        setFieldError('time', 'err.time.required');
        return false;
      }
      clearSingleFieldError('time');
      return true;
    }

    if (name === 'consent') {
      const checked = form.elements.consent?.checked;
      if (!checked) {
        setFieldError('consent', 'err.consent.required');
        return false;
      }
      clearSingleFieldError('consent');
      return true;
    }

    return true;
  };

  // Real-time revalidation on input / change
  if (bookingForm) {
    const fieldsToValidate = ['name', 'phone', 'email', 'service', 'date', 'time', 'consent'];

    fieldsToValidate.forEach((name) => {
      const control = bookingForm.elements[name];
      if (control) {
        control.addEventListener('input', () => {
          if (formFieldErrors.has(name)) {
            validateField(name);
          }
        });
        control.addEventListener('change', () => {
          if (formFieldErrors.has(name)) {
            validateField(name);
          }
        });
      }
    });

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let hasErrors = false;
      let firstErrorField = null;

      fieldsToValidate.forEach((name) => {
        const valid = validateField(name);
        if (!valid) {
          hasErrors = true;
          if (!firstErrorField) {
            firstErrorField = bookingForm.elements[name];
          }
        }
      });

      if (hasErrors) {
        if (bookingStatus) {
          bookingStatus.textContent = '';
          bookingStatus.className = 'demo-status';
        }
        if (firstErrorField && typeof firstErrorField.focus === 'function') {
          firstErrorField.focus();
        }
        return;
      }

      // Valid Demo Submission:
      // ZERO external network calls, ZERO personal data stored.
      formSubmittedDemo = true;
      if (bookingStatus) {
        bookingStatus.textContent = t('booking.demo');
        bookingStatus.className = 'demo-status demo-status--success';
        bookingStatus.setAttribute('role', 'status');
        bookingStatus.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      // Clear contact and identifying fields strictly as required by contract
      if (bookingForm.elements.name) bookingForm.elements.name.value = '';
      if (bookingForm.elements.phone) bookingForm.elements.phone.value = '';
      if (bookingForm.elements.email) bookingForm.elements.email.value = '';
      clearFormErrors();
    });
  }

  // --- Services Filter & Search (services.html) ---
  const servicesRoot = $('[data-services-section]');
  if (servicesRoot) {
    const filterButtons = $$('[data-service-filter]');
    const serviceCards = $$('[data-service-card]');
    const searchInput = $('[data-service-search]');
    const emptyState = $('[data-services-empty]');
    const resetSearchBtn = $('[data-service-reset]');

    let activeCategory = 'all';
    let searchQuery = '';

    const normalizeText = (str) => {
      return (str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .trim();
    };

    const applyServiceFilters = () => {
      let visibleCount = 0;
      const normalizedQuery = normalizeText(searchQuery);

      serviceCards.forEach((card) => {
        const category = card.getAttribute('data-service-category');
        const matchesCategory = activeCategory === 'all' || category === activeCategory;

        // Search text matching in Vietnamese & English title and desc
        const cardText = normalizeText(card.textContent);
        const matchesSearch = !normalizedQuery || cardText.includes(normalizedQuery);

        const visible = matchesCategory && matchesSearch;
        card.hidden = !visible;
        if (visible) visibleCount++;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-service-filter');
        activeCategory = category;

        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });

        applyServiceFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        applyServiceFilters();
      });
    }

    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', () => {
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        activeCategory = 'all';
        filterButtons.forEach((b) => {
          const isAll = b.getAttribute('data-service-filter') === 'all';
          b.classList.toggle('active', isAll);
          b.setAttribute('aria-pressed', String(isAll));
        });
        applyServiceFilters();
      });
    }
  }

  // --- Patient Guide Tabs (patient-guide.html) ---
  const guideTabButtons = $$('[data-guide-tab]');
  const guideTabPanels = $$('[data-guide-panel]');
  if (guideTabButtons.length && guideTabPanels.length) {
    guideTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetPanelId = btn.getAttribute('data-guide-tab');

        guideTabButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        guideTabPanels.forEach((panel) => {
          const isMatch = panel.getAttribute('data-guide-panel') === targetPanelId;
          panel.hidden = !isMatch;
          panel.classList.toggle('active', isMatch);
        });
      });
    });
  }

  // --- FAQ Accordion (patient-guide.html / home) ---
  const faqToggles = $$('[data-faq-toggle]');
  faqToggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      const targetId = toggle.getAttribute('aria-controls');
      const content = $(`#${targetId}`);

      // Close other items in the same group if desired, or toggle
      toggle.setAttribute('aria-expanded', String(!isExpanded));
      if (content) {
        content.hidden = isExpanded;
      }
    });
  });

  // --- Initial Translation Run ---
  applyTranslations();

  // Set min date initially on all date inputs
  $$('input[name="date"]').forEach((input) => {
    input.min = getLocalDateString();
  });
})();
