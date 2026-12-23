/**
 * Hạt Nắng Reggio Emilia Preschool - Interactive Script
 * Handles Bilingual VI/EN toggle, Interactive Tuition Calculator,
 * Atelier 100 Languages tab switcher, FAQ accordion, Mobile drawer,
 * and Unified Tour Booking Modal.
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  // --- 1. LANGUAGE SWITCHER (VI / EN) ---
  const currentLang = localStorage.getItem('hatnang_lang') || 'vi';

  function setLanguage(lang) {
    localStorage.setItem('hatnang_lang', lang);
    document.documentElement.lang = lang;

    // Toggle active state on language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      if (btn.dataset.lang === lang) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
      }
    });

    // Translate all elements with data-vi and data-en
    document.querySelectorAll('[data-vi][data-en]').forEach(el => {
      const translation = el.getAttribute('data-' + lang);
      if (translation !== null) {
        el.innerHTML = translation;
      }
    });

    // Translate inputs/textareas with data-vi-placeholder and data-en-placeholder
    document.querySelectorAll('[data-vi-placeholder][data-en-placeholder]').forEach(input => {
      const ph = input.getAttribute('data-' + lang + '-placeholder');
      if (ph) {
        input.placeholder = ph;
      }
    });

    // Re-run Tuition Calculator update to format currency according to language
    if (typeof updateCalculator === 'function') {
      updateCalculator();
    }
  }

  // Bind language buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const lang = this.dataset.lang;
      setLanguage(lang);
    });
  });

  // Initialize language
  setLanguage(currentLang);

  // --- 2. MOBILE DRAWER TOGGLE ---
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', function () {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close drawer when clicking a link inside
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- 3. ATELIER TABS (100 LANGUAGES OF CHILDREN) ---
  const atelierTabBtns = document.querySelectorAll('.atelier-tab-btn');
  const atelierPanels = document.querySelectorAll('.atelier-panel');

  if (atelierTabBtns.length > 0) {
    atelierTabBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const targetId = this.dataset.atelier;

        atelierTabBtns.forEach(b => b.classList.remove('active'));
        atelierPanels.forEach(p => p.classList.remove('active'));

        this.classList.add('active');
        const targetPanel = document.getElementById('panel-' + targetId);
        if (targetPanel) {
          targetPanel.classList.add('active');
        }
      });
    });
  }

  // --- 4. FAQ ACCORDION ---
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', function () {
        const isOpen = item.classList.contains('open');
        // Close others
        faqItems.forEach(other => other.classList.remove('open'));
        if (!isOpen) {
          item.classList.add('open');
        }
      });
    }
  });

  // --- 5. INTERACTIVE TUITION CALCULATOR ---
  const calcForm = document.getElementById('tuitionCalculator');
  if (calcForm) {
    const studioRadios = calcForm.querySelectorAll('input[name="studio"]');
    const mealCheckbox = calcForm.querySelector('input[name="meal"]');
    const busRadios = calcForm.querySelectorAll('input[name="bus"]');
    const clubCheckbox = calcForm.querySelector('input[name="club"]');
    const termRadios = calcForm.querySelectorAll('input[name="term"]');
    const siblingCheckbox = calcForm.querySelector('input[name="sibling"]');

    // UI summary outputs
    const sumStudioFee = document.getElementById('sumStudioFee');
    const sumMealFee = document.getElementById('sumMealFee');
    const sumBusFee = document.getElementById('sumBusFee');
    const sumClubFee = document.getElementById('sumClubFee');
    const sumDiscount = document.getElementById('sumDiscount');
    const sumDiscountRow = document.getElementById('sumDiscountRow');
    const sumTotalFee = document.getElementById('sumTotalFee');
    const sumPeriodLabel = document.getElementById('sumPeriodLabel');
    const calcBookBtn = document.getElementById('calcBookBtn');

    // Studio pricing definition
    const studioPrices = {
      nido: { vi: 'Nido (12–24 tháng)', en: 'Nido (12–24 months)', price: 13500000 },
      discovery: { vi: 'Discovery (24–36 tháng)', en: 'Discovery (24–36 months)', price: 14800000 },
      connection: { vi: 'Connection (3–4 tuổi)', en: 'Connection (3–4 years)', price: 16200000 },
      innovation: { vi: 'Innovation & Forest (4–6 tuổi)', en: 'Innovation & Forest (4–6 years)', price: 17500000 }
    };

    const busPrices = {
      none: 0,
      under5km: 2200000,
      from5to10km: 3500000
    };

    function formatVND(amount) {
      return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
    }

    function updateCalculator() {
      const activeLang = localStorage.getItem('hatnang_lang') || 'vi';

      // 1. Studio selection
      let selectedStudioKey = 'nido';
      studioRadios.forEach(r => {
        if (r.checked) selectedStudioKey = r.value;
        const card = r.closest('.calc-option-card');
        if (card) {
          card.classList.toggle('selected', r.checked);
        }
      });
      const studioInfo = studioPrices[selectedStudioKey] || studioPrices.nido;
      const baseMonthlyTuition = studioInfo.price;

      // 2. Meal selection
      const hasMeal = mealCheckbox ? mealCheckbox.checked : true;
      const monthlyMealFee = hasMeal ? 3200000 : 0;
      if (mealCheckbox) {
        const card = mealCheckbox.closest('.calc-checkbox-card');
        if (card) card.classList.toggle('selected', hasMeal);
      }

      // 3. Bus selection
      let selectedBusKey = 'none';
      busRadios.forEach(r => {
        if (r.checked) selectedBusKey = r.value;
        const card = r.closest('.calc-option-card');
        if (card) {
          card.classList.toggle('selected', r.checked);
        }
      });
      const monthlyBusFee = busPrices[selectedBusKey] || 0;

      // 4. Extracurricular club
      const hasClub = clubCheckbox ? clubCheckbox.checked : false;
      const monthlyClubFee = hasClub ? 1500000 : 0;
      if (clubCheckbox) {
        const card = clubCheckbox.closest('.calc-checkbox-card');
        if (card) card.classList.toggle('selected', hasClub);
      }

      // 5. Payment Term & Sibling Discount
      let termMonths = 1;
      let termDiscountRate = 0; // on base tuition only
      termRadios.forEach(r => {
        if (r.checked) {
          if (r.value === 'term') {
            termMonths = 5;
            termDiscountRate = 0.05; // -5%
          } else if (r.value === 'year') {
            termMonths = 10;
            termDiscountRate = 0.10; // -10%
          } else {
            termMonths = 1;
            termDiscountRate = 0;
          }
        }
        const card = r.closest('.calc-option-card');
        if (card) {
          card.classList.toggle('selected', r.checked);
        }
      });

      const hasSibling = siblingCheckbox ? siblingCheckbox.checked : false;
      const siblingDiscountRate = hasSibling ? 0.10 : 0; // -10% additional on base tuition
      if (siblingCheckbox) {
        const card = siblingCheckbox.closest('.calc-checkbox-card');
        if (card) card.classList.toggle('selected', hasSibling);
      }

      // Calculation logic:
      // Total Tuition for period = baseMonthlyTuition * termMonths
      // Discount = Total Tuition * (termDiscountRate + siblingDiscountRate)
      // Total Meals = monthlyMealFee * termMonths
      // Total Bus = monthlyBusFee * termMonths
      // Total Club = monthlyClubFee * termMonths
      // Net Total = Total Tuition - Discount + Total Meals + Total Bus + Total Club

      const totalTuitionRaw = baseMonthlyTuition * termMonths;
      const totalDiscount = Math.round(totalTuitionRaw * (termDiscountRate + siblingDiscountRate));
      const totalMeals = monthlyMealFee * termMonths;
      const totalBus = monthlyBusFee * termMonths;
      const totalClub = monthlyClubFee * termMonths;
      const finalGrandTotal = (totalTuitionRaw - totalDiscount) + totalMeals + totalBus + totalClub;

      // Update UI texts
      if (sumStudioFee) sumStudioFee.textContent = formatVND(totalTuitionRaw);
      if (sumMealFee) sumMealFee.textContent = formatVND(totalMeals);
      if (sumBusFee) sumBusFee.textContent = formatVND(totalBus);
      if (sumClubFee) sumClubFee.textContent = formatVND(totalClub);

      if (sumDiscountRow && sumDiscount) {
        if (totalDiscount > 0) {
          sumDiscountRow.style.display = 'flex';
          sumDiscount.textContent = '-' + formatVND(totalDiscount);
        } else {
          sumDiscountRow.style.display = 'none';
        }
      }

      if (sumTotalFee) {
        sumTotalFee.textContent = formatVND(finalGrandTotal);
      }

      if (sumPeriodLabel) {
        if (termMonths === 1) {
          sumPeriodLabel.textContent = activeLang === 'vi' ? 'Tổng chi phí dự kiến / tháng' : 'Estimated Total / Month';
        } else if (termMonths === 5) {
          sumPeriodLabel.textContent = activeLang === 'vi' ? 'Tổng chi phí dự kiến / Học kỳ (5 tháng)' : 'Estimated Total / Semester (5 months)';
        } else {
          sumPeriodLabel.textContent = activeLang === 'vi' ? 'Tổng chi phí dự kiến / Năm học (10 tháng)' : 'Estimated Total / School Year (10 months)';
        }
      }

      // Store selected studio name for Tour Modal prefill
      if (calcBookBtn) {
        calcBookBtn.dataset.studio = selectedStudioKey;
      }
    }

    // Attach change listeners to all form controls
    calcForm.querySelectorAll('input').forEach(input => {
      input.addEventListener('change', updateCalculator);
    });

    // Run initial calculation
    updateCalculator();

    // Hook book button from calculator to prefill modal
    if (calcBookBtn) {
      calcBookBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const studioKey = this.dataset.studio || 'nido';
        openTourModal(studioKey);
      });
    }
  }

  // --- 6. UNIFIED TOUR BOOKING MODAL ---
  const tourModal = document.getElementById('tourBookingModal');
  const modalCloseBtn = document.getElementById('closeTourModal');
  const tourForm = document.getElementById('tourForm');
  const tourConfirmAlert = document.getElementById('tourConfirmAlert');
  const tourSummaryBox = document.getElementById('tourSummaryBox');

  function openTourModal(prefillStudio = '') {
    if (!tourModal) return;
    tourModal.classList.add('open');
    tourModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // If prefill studio provided, select it in the select box
    if (prefillStudio && tourForm) {
      const studioSelect = tourForm.querySelector('select[name="studio"]');
      if (studioSelect) {
        studioSelect.value = prefillStudio;
      }
    }

    // Reset confirmation alert if previously shown
    if (tourForm && tourConfirmAlert) {
      tourForm.style.display = 'block';
      tourConfirmAlert.style.display = 'none';
    }

    // Set focus on first input
    const firstInput = tourModal.querySelector('input, select');
    if (firstInput) firstInput.focus();
  }

  function closeTourModal() {
    if (!tourModal) return;
    tourModal.classList.remove('open');
    tourModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Bind all buttons with data-open-modal="tour" or .btn-book-tour
  document.querySelectorAll('[data-open-modal="tour"], .btn-book-tour').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const studio = this.dataset.studio || '';
      openTourModal(studio);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeTourModal);
  }

  if (tourModal) {
    tourModal.addEventListener('click', function (e) {
      if (e.target === tourModal) {
        closeTourModal();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && tourModal.classList.contains('open')) {
        closeTourModal();
      }
    });
  }

  // Handle Form Submission (Demo Validation & Mock Confirmation)
  if (tourForm) {
    tourForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const lang = localStorage.getItem('hatnang_lang') || 'vi';
      const name = tourForm.querySelector('input[name="parent_name"]').value.trim();
      const phone = tourForm.querySelector('input[name="phone"]').value.trim();
      const email = tourForm.querySelector('input[name="email"]').value.trim();
      const childAge = tourForm.querySelector('select[name="child_age"]').value;
      const studio = tourForm.querySelector('select[name="studio"]').value;
      const campus = tourForm.querySelector('select[name="campus"]').value;
      const tourDate = tourForm.querySelector('input[name="tour_date"]').value;
      const tourTime = tourForm.querySelector('select[name="tour_time"]').value;
      const note = tourForm.querySelector('textarea[name="note"]').value.trim();

      if (!name || !phone || !email || !tourDate) {
        alert(lang === 'vi' ? 'Vui lòng điền đầy đủ các thông tin bắt buộc (*)' : 'Please fill in all required fields (*)');
        return;
      }

      // Generate polite summary
      if (tourSummaryBox) {
        const isVi = lang === 'vi';
        tourSummaryBox.innerHTML = `
          <p><strong>${isVi ? 'Phụ huynh:' : 'Parent:'}</strong> ${name} &nbsp;·&nbsp; <strong>${isVi ? 'SĐT:' : 'Phone:'}</strong> ${phone}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>${isVi ? 'Độ tuổi của bé:' : "Child's Age:"}</strong> ${childAge} &nbsp;·&nbsp; <strong>${isVi ? 'Lớp dự kiến:' : 'Intended Studio:'}</strong> ${studio}</p>
          <p><strong>${isVi ? 'Cơ sở tham quan:' : 'Campus:'}</strong> ${campus}</p>
          <p><strong>${isVi ? 'Thời gian hẹn:' : 'Appointment:'}</strong> ${tourDate} (${tourTime})</p>
          ${note ? `<p><strong>${isVi ? 'Ghi chú:' : 'Note:'}</strong> ${note}</p>` : ''}
        `;
      }

      // Hide form, show alert
      tourForm.style.display = 'none';
      if (tourConfirmAlert) {
        tourConfirmAlert.style.display = 'block';
      }
    });
  }
});
