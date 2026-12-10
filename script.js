(() => {
  // Weekly class schedule data
  const CLASSES = [
    { day: 'Mon', time: '06:30 AM', title: 'Barbell Strength Foundations', coach: 'Priyanka Sharma', category: 'Strength', spots: '4 spots left' },
    { day: 'Mon', time: '06:00 PM', title: 'Ignite Metabolic HIIT', coach: 'Aarav Verma', category: 'HIIT', spots: '6 spots left' },
    { day: 'Tue', time: '07:00 AM', title: 'Core & Hip Mobility Flow', coach: 'Maya Gurung', category: 'Mobility', spots: '8 spots left' },
    { day: 'Tue', time: '05:30 PM', title: 'Lower Body Hypertrophy', coach: 'Priyanka Sharma', category: 'Strength', spots: '3 spots left' },
    { day: 'Wed', time: '06:30 AM', title: 'Assault Bike & Sled Burn', coach: 'Aarav Verma', category: 'HIIT', spots: '5 spots left' },
    { day: 'Wed', time: '07:00 PM', title: 'Olympic Lift Technique', coach: 'Priyanka Sharma', category: 'Strength', spots: '5 spots left' },
    { day: 'Thu', time: '07:00 AM', title: 'Athletic Spine & Shoulder Reset', coach: 'Maya Gurung', category: 'Mobility', spots: '9 spots left' },
    { day: 'Thu', time: '06:30 PM', title: 'Kettlebell Conditioning', coach: 'Aarav Verma', category: 'HIIT', spots: '4 spots left' },
    { day: 'Fri', time: '06:30 AM', title: 'Full-Body Power Circuit', coach: 'Priyanka Sharma', category: 'Strength', spots: '6 spots left' },
    { day: 'Fri', time: '06:00 PM', title: 'Friday Night Sweat 45', coach: 'Aarav Verma', category: 'HIIT', spots: '2 spots left' },
    { day: 'Sat', time: '08:00 AM', title: 'Team Turf & Carry Challenge', coach: 'Priyanka & Aarav', category: 'HIIT', spots: '7 spots left' },
    { day: 'Sat', time: '10:00 AM', title: 'Deep Stretch & Recovery', coach: 'Maya Gurung', category: 'Mobility', spots: '10 spots left' }
  ];

  // Pricing table (monthly base prices; annual gives 20% off)
  const PRICING = {
    USD: { symbol: '$', essential: 39, pro: 69, apex: 129 },
    INR: { symbol: '₹', essential: 1999, pro: 3499, apex: 6499 },
    NPR: { symbol: 'Rs. ', essential: 2800, pro: 4800, apex: 8900 }
  };

  let activeDay = 'all';
  let activeCategory = 'all';
  let billingMode = 'monthly';
  let activeCurrency = 'USD';

  // DOM References
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const scheduleGrid = document.getElementById('scheduleGrid');
  const dayButtons = document.querySelectorAll('[data-day]');
  const catButtons = document.querySelectorAll('[data-cat]');
  const billingButtons = document.querySelectorAll('[data-billing]');
  const currencyButtons = document.querySelectorAll('[data-currency]');
  const priceNodes = document.querySelectorAll('[data-plan]');

  const calcForm = document.getElementById('fitnessCalcForm');
  const trialForm = document.getElementById('trialForm');
  const modal = document.getElementById('bookingModal');
  const closeModalBtn = document.getElementById('closeModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalSelection = document.getElementById('modalSelection');
  const modalForm = document.getElementById('modalForm');
  const toastEl = document.getElementById('toast');

  // Set current year
  const yearNode = document.getElementById('currentYear');
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  // Mobile Menu Toggle
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileDrawer.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Toast Notification
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 4200);
  }

  // Render Schedule Cards
  function renderSchedule() {
    if (!scheduleGrid) return;
    const filtered = CLASSES.filter((cls) => {
      const dayMatch = activeDay === 'all' || cls.day === activeDay;
      const catMatch = activeCategory === 'all' || cls.category === activeCategory;
      return dayMatch && catMatch;
    });

    if (filtered.length === 0) {
      scheduleGrid.innerHTML =
        '<div class="class-empty">No sessions match this filter. Try selecting All Days or All Styles.</div>';
      return;
    }

    scheduleGrid.innerHTML = filtered
      .map(
        (cls) => `
        <article class="class-card">
          <div class="class-top">
            <span class="class-day">${cls.day} • ${cls.time}</span>
            <span class="class-badge">${cls.category}</span>
          </div>
          <h3>${cls.title}</h3>
          <div class="class-meta">
            <span>Coach: ${cls.coach}</span>
            <span>${cls.spots}</span>
          </div>
          <button
            type="button"
            class="btn btn-outline btn-sm"
            data-open-modal="${cls.title} (${cls.day} ${cls.time})"
          >
            Reserve Spot
          </button>
        </article>
      `
      )
      .join('');
  }

  dayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDay = btn.dataset.day || 'all';
      dayButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderSchedule();
    });
  });

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat || 'all';
      catButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderSchedule();
    });
  });

  // Update Membership Prices
  function renderPrices() {
    const table = PRICING[activeCurrency];
    const discount = billingMode === 'annual' ? 0.8 : 1;

    priceNodes.forEach((node) => {
      const planKey = node.dataset.plan;
      const base = table[planKey];
      const finalValue = Math.round(base * discount);
      node.textContent = `${table.symbol}${finalValue.toLocaleString('en-US')}`;
    });
  }

  billingButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      billingMode = btn.dataset.billing || 'monthly';
      billingButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderPrices();
    });
  });

  currencyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCurrency = btn.dataset.currency || 'USD';
      currencyButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderPrices();
    });
  });

  // Interactive BMI & Calorie Calculator
  function updateFitnessCalc() {
    const heightCm = parseFloat(document.getElementById('calcHeight')?.value || '170');
    const weightKg = parseFloat(document.getElementById('calcWeight')?.value || '70');
    const age = parseFloat(document.getElementById('calcAge')?.value || '26');
    const activity = parseFloat(document.getElementById('calcActivity')?.value || '1.55');
    const goal = document.getElementById('calcGoal')?.value || 'maintain';

    if (!(heightCm > 0 && weightKg > 0 && age > 0)) return;

    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);

    let bmiCat = 'Healthy Weight';
    if (bmi < 18.5) bmiCat = 'Underweight';
    else if (bmi >= 25 && bmi < 30) bmiCat = 'Overweight';
    else if (bmi >= 30) bmiCat = 'High BMI Range';

    // Mifflin-St Jeor neutral baseline
    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 40;
    let calories = bmr * activity;
    let track = 'Strength + Conditioning';
    let proteinMultiplier = 1.8;

    if (goal === 'cut') {
      calories -= 400;
      track = 'Ignite HIIT + Strength';
      proteinMultiplier = 2.0;
    } else if (goal === 'bulk') {
      calories += 300;
      track = 'Strength & Hypertrophy';
      proteinMultiplier = 2.0;
    }

    const protein = Math.round(weightKg * proteinMultiplier);
    const roundedCalories = Math.max(1200, Math.round(calories / 10) * 10);

    document.getElementById('resBmi').textContent = bmi.toFixed(1);
    document.getElementById('resBmiCat').textContent = bmiCat;
    document.getElementById('resCalories').textContent = roundedCalories.toLocaleString('en-US');
    document.getElementById('resProtein').textContent = `${protein}g`;
    document.getElementById('resTrack').textContent = `Recommended: ${track}`;
  }

  if (calcForm) {
    calcForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateFitnessCalc();
      showToast('Updated your daily BMI, calorie, and protein targets.');
    });
  }

  // Modal Reservation Handling (Event Delegation covers dynamic schedule buttons)
  function openModal(selectionLabel) {
    if (!modal) return;
    modalSelection.value = selectionLabel;
    modalTitle.textContent = selectionLabel;
    modalSubtitle.textContent = `Lock in "${selectionLabel}" at Priyanka Gym. Our coaching desk will confirm shortly.`;
    modal.hidden = false;
    document.getElementById('modalName')?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-modal]');
    if (trigger) {
      openModal(trigger.getAttribute('data-open-modal') || '7-Day Free Trial');
    }
  });

  closeModalBtn?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  modalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('modalName')?.value.trim() || 'Athlete';
    const item = modalSelection?.value || 'Free Trial';
    closeModal();
    modalForm.reset();
    showToast(`Confirmed, ${name}! Your request for ${item} is booked.`);
  });

  trialForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('trialName')?.value.trim() || 'Athlete';
    const focus = document.getElementById('trialFocus')?.value || 'Training';
    trialForm.reset();
    showToast(`Welcome to Priyanka Gym, ${name}! Your 7-day ${focus} pass is reserved.`);
  });

  // Scroll Reveal Observer
  const revealNodes = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('visible'));
  }

  // Initial Renders
  renderSchedule();
  renderPrices();
  updateFitnessCalc();
})();
