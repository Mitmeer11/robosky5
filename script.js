(function() {
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  const modal = qs('#contact-modal');
  const overlay = qs('.modal__overlay', modal);
  const dialog = qs('.modal__dialog', modal);
  const closeEls = qsa('[data-close]', modal);
  const form = qs('#contact-form', modal);
  const inputName = qs('#contact-name', modal);
  const inputPhone = qs('#contact-phone', modal);

  function openModal() {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => inputName && inputName.focus(), 0);
    document.addEventListener('keydown', onKeyDown);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') closeModal();
  }

  // Attach to every .button except those inside the modal
  qsa('.button').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (btn.closest('.modal')) return; // ignore modal internal buttons
      const tag = btn.tagName.toLowerCase();
      if (tag === 'a' || tag === 'button') {
        e.preventDefault();
      }
      openModal();
    });
  });

  // Close handlers
  if (overlay) overlay.addEventListener('click', closeModal);
  closeEls.forEach((el) => el.addEventListener('click', closeModal));

  // Helpers
  function setFieldError(input, message) {
    const wrapper = input.closest('.input');
    const errorEl = wrapper && wrapper.querySelector('.input__error');
    if (!wrapper || !errorEl) return;
    if (message) {
      wrapper.classList.add('input--invalid');
      errorEl.textContent = message;
    } else {
      wrapper.classList.remove('input--invalid');
      errorEl.textContent = '';
    }
  }

  function isValidName(value) {
    // Letters (Latin/Cyrillic), spaces, hyphens, at least 2 chars
    return /^[A-Za-zА-Яа-яЁё\-\s]{2,}$/.test(value.trim());
  }

  function normalizePhone(value) {
    return value.replace(/\D+/g, '');
  }

  function isValidRuPhoneDigits(digits) {
    // Accept 11 digits starting with 7 or 8
    return /^([78])\d{10}$/.test(digits);
  }

  function formatRuPhone(digits) {
    // Convert to +7 (XXX) XXX-XX-XX when possible
    if (digits.length < 11) return digits;
    const d = digits.slice(-11); // last 11 digits
    const rest = d.slice(1);
    return `+7 (${rest.slice(0,3)}) ${rest.slice(3,6)}-${rest.slice(6,8)}-${rest.slice(8,10)}`;
  }

  // Live formatting for phone
  if (inputPhone) {
    inputPhone.addEventListener('input', () => {
      const digits = normalizePhone(inputPhone.value);
      if (digits.length <= 11) {
        if (digits.length >= 1) {
          inputPhone.value = formatRuPhone(digits);
        }
      }
      setFieldError(inputPhone, '');
    });
    inputPhone.addEventListener('blur', () => {
      const digits = normalizePhone(inputPhone.value);
      if (!isValidRuPhoneDigits(digits)) {
        setFieldError(inputPhone, 'Введите корректный телефон (+7XXXXXXXXXX)');
      }
    });
  }

  if (inputName) {
    inputName.addEventListener('input', () => setFieldError(inputName, ''));
    inputName.addEventListener('blur', () => {
      if (!isValidName(inputName.value)) {
        setFieldError(inputName, 'Укажите имя (минимум 2 буквы)');
      }
    });
  }

  // Submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameOk = isValidName(inputName.value);
      const phoneDigits = normalizePhone(inputPhone.value);
      const phoneOk = isValidRuPhoneDigits(phoneDigits);

      setFieldError(inputName, nameOk ? '' : 'Укажите имя (минимум 2 буквы)');
      setFieldError(inputPhone, phoneOk ? '' : 'Введите корректный телефон (+7XXXXXXXXXX)');

      if (!nameOk || !phoneOk) return;

      // Simulate success (no backend). You can integrate fetch() here.
      form.reset();
      closeModal();
      alert('Спасибо! Мы свяжемся с вами в ближайшее время.');
    });
  }
})();
